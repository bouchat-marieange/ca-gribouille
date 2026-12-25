// Liaison grand écran <-> GSM, sans serveur à soi (compatible GitHub Pages).
//   1. WebRTC direct via PeerJS : rapide, le dessin passe d'un appareil à l'autre.
//   2. Relais MQTT chiffré : secours quand le wifi de l'école bloque le WebRTC.
//   3. BroadcastChannel : mode labo, tout dans le même navigateur (?reseau=local).
const PREFIXE = 'cagribouille-v1-';
const RELAIS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const params = new URLSearchParams(location.search);
export const LOCAL = params.get('reseau') === 'local';
const FORCE_RELAIS = params.get('reseau') === 'relais';

// ---------- petit client MQTT 3.1.1 (QoS 0) ----------
class Mqtt {
  constructor(url, sujets, surMessage, surEtat) {
    Object.assign(this, { url, sujets, surMessage, surEtat, ouvert: false, arrete: false, attente: 1500 });
    this.enc = new TextEncoder(); this.dec = new TextDecoder();
    this.connecter();
  }
  connecter() {
    if (this.arrete) return;
    let ws;
    try { ws = new WebSocket(this.url, 'mqtt'); } catch { return; }
    this.ws = ws; ws.binaryType = 'arraybuffer';
    let tampon = new Uint8Array(0);
    ws.onopen = () => {
      const id = 'cg' + Math.random().toString(36).slice(2, 12);
      ws.send(this.paquet(0x10, [this.chaine('MQTT'), new Uint8Array([4, 2, 0, 30]), this.chaine(id)]));
    };
    ws.onmessage = (ev) => {
      const n = new Uint8Array(ev.data);
      const t = new Uint8Array(tampon.length + n.length); t.set(tampon); t.set(n, tampon.length);
      tampon = t;
      for (;;) {
        if (tampon.length < 2) return;
        let len = 0, mult = 1, i = 1, o;
        do { if (i >= tampon.length) return; o = tampon[i++]; len += (o & 127) * mult; mult *= 128; } while (o & 128);
        if (tampon.length < i + len) return;
        this.lire(tampon[0], tampon.subarray(i, i + len));
        tampon = tampon.slice(i + len);
      }
    };
    ws.onclose = () => {
      clearInterval(this.ping);
      if (this.ouvert) { this.ouvert = false; this.surEtat?.(false); }
      if (!this.arrete) { setTimeout(() => this.connecter(), this.attente); this.attente = Math.min(20000, this.attente * 2); }
    };
  }
  lire(type, corps) {
    const genre = type >> 4;
    if (genre === 2 && corps[1] === 0) {
      this.sujets.forEach((s, i) => this.ws.send(this.paquet(0x82, [new Uint8Array([0, i + 1]), this.chaine(s), new Uint8Array([0])])));
      this.ping = setInterval(() => this.ws.readyState === 1 && this.ws.send(new Uint8Array([0xc0, 0])), 20000);
    } else if (genre === 9) {
      if (!this.ouvert) { this.ouvert = true; this.attente = 1500; this.surEtat?.(true); }
    } else if (genre === 3) {
      const l = (corps[0] << 8) | corps[1];
      this.surMessage(this.dec.decode(corps.subarray(2, 2 + l)), corps.slice(2 + l));
    }
  }
  chaine(s) { const b = this.enc.encode(s); const r = new Uint8Array(b.length + 2); r[0] = b.length >> 8; r[1] = b.length & 255; r.set(b, 2); return r; }
  paquet(type, morceaux) {
    let len = morceaux.reduce((a, m) => a + m.length, 0);
    const tete = [type];
    let l = len;
    do { let o = l % 128; l = Math.floor(l / 128); if (l) o |= 128; tete.push(o); } while (l);
    const r = new Uint8Array(tete.length + len); r.set(tete);
    let p = tete.length; for (const m of morceaux) { r.set(m, p); p += m.length; }
    return r;
  }
  publier(sujet, charge) { if (this.ouvert && this.ws.readyState === 1) this.ws.send(this.paquet(0x30, [this.chaine(sujet), charge])); }
  fermer() { this.arrete = true; clearInterval(this.ping); this.ws?.close(); }
}

// ---------- chiffrement du relais ----------
// Deux couches. Le code de la partie donne le sujet et une clé commune : c'est le ticket d'entrée.
// À l'intérieur, chaque GSM convient d'une clé à lui avec le grand écran (ECDH) :
// connaître le code ne suffit donc ni à lire les messages des autres, ni à jouer à leur place.
const P256 = { name: 'ECDH', namedCurve: 'P-256' }, TAILLE_PUB = 65;
const coller = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
const hexa = (u) => [...u].map((x) => x.toString(16).padStart(2, '0')).join('');
const empreinte = async (u) => hexa(new Uint8Array(await crypto.subtle.digest('SHA-256', u)).slice(0, 12));
function serrure(cle) {
  return {
    async fermer(octets) { const iv = crypto.getRandomValues(new Uint8Array(12)); return coller(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, octets))); },
    async ouvrir(b) { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, cle, b.slice(12))); },
    ecrire(obj) { return this.fermer(new TextEncoder().encode(JSON.stringify(obj))); },
    async lire(b) { return JSON.parse(new TextDecoder().decode(await this.ouvrir(b))); },
  };
}
// Dérivation volontairement lente, pour décourager l'essai de tous les codes.
async function coffre(code) {
  if (!globalThis.crypto?.subtle) return null;
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-512', salt: enc.encode(PREFIXE + 'relais'), iterations: 200000 }, base, 512));
  return { sujet: PREFIXE + hexa(bits.slice(32, 44)), ...serrure(await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt'])) };
}
async function identite() {
  const { privateKey, publicKey } = await crypto.subtle.generateKey(P256, false, ['deriveKey']);
  return {
    pub: new Uint8Array(await crypto.subtle.exportKey('raw', publicKey)),
    accord: async (pub) => serrure(await crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', pub, P256, false, []) }, privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])),
  };
}
// Le chiffrement est asynchrone : une file garde les messages dans l'ordre.
function file() { let q = Promise.resolve(); return (f) => { q = q.then(f).catch(() => {}); }; }

// ---------- côté grand écran ----------
export class Central {
  constructor(code, { surMessage, surPresence, surEtat }) {
    Object.assign(this, { code, surMessage, surPresence, surEtat });
    this.routes = new Map(); // pid -> { envoyer, vu }
    this.etats = { direct: false, relais: false, local: false };
    this.arrets = [];
    if (LOCAL) this.ouvrirLocal(); else { if (!FORCE_RELAIS) this.ouvrirDirect(); this.ouvrirRelais(); }
    this.garde = setInterval(() => {
      const t = Date.now();
      for (const [pid, r] of this.routes) if (t - r.vu > 9000) { this.routes.delete(pid); this.surPresence(pid, false); }
    }, 1500);
    addEventListener('pagehide', () => this.fermer());
  }
  etat(quoi, oui) { this.etats[quoi] = oui; this.surEtat?.({ ...this.etats, pret: oui || Object.values(this.etats).some(Boolean) }); }
  recevoir(msg, envoyer) {
    if (!msg || typeof msg.pid !== 'string' || !/^[a-z0-9]{8,24}$/.test(msg.pid) || typeof msg.t !== 'string') return;
    const nouveau = !this.routes.has(msg.pid);
    if (msg.t === 'adieu') { this.routes.delete(msg.pid); this.surPresence(msg.pid, false); return; }
    this.routes.set(msg.pid, { envoyer, vu: Date.now() });
    if (msg.t === 'ping') envoyer({ t: 'pong' });
    if (nouveau) this.surPresence(msg.pid, true);
    if (msg.t !== 'ping') this.surMessage(msg.pid, msg);
  }
  envoyer(pid, msg) { const r = this.routes.get(pid); if (r) r.envoyer(msg); }
  tous(msg) { for (const r of this.routes.values()) r.envoyer(msg); }

  ouvrirLocal() {
    const c = new BroadcastChannel(PREFIXE + this.code);
    c.onmessage = ({ data }) => { if (data.a === 'central') this.recevoir(data.m, (m) => c.postMessage({ a: data.m.pid, m })); };
    this.arrets.push(() => c.close());
    this.etat('local', true);
  }
  ouvrirDirect() {
    if (!globalThis.Peer) return;
    let peer, arrete = false, essai;
    const demarrer = () => {
      if (arrete) return;
      peer = new Peer(PREFIXE + this.code, { debug: 0 });
      peer.on('open', () => this.etat('direct', true));
      peer.on('connection', (c) => c.on('data', (m) => this.recevoir(m, (r) => { if (c.open) c.send(r); })));
      peer.on('disconnected', () => { this.etat('direct', false); if (!arrete && !peer.destroyed) setTimeout(() => { if (!arrete && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000); });
      peer.on('error', (e) => {
        // Après un rechargement, l'ancien identifiant reste pris quelques secondes.
        if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
          this.etat('direct', false); clearTimeout(essai);
          essai = setTimeout(() => { peer.destroy(); demarrer(); }, 4000);
        }
      });
    };
    demarrer();
    this.arrets.push(() => { arrete = true; clearTimeout(essai); peer?.destroy(); });
  }
  async ouvrirRelais() {
    const k = await coffre(this.code);
    if (!k) return;
    const moi = await identite(), gsm = new Map(); let actifs = 0;
    const correspondant = async (pub) => {
      const id = await empreinte(pub);
      if (!gsm.has(id)) { if (gsm.size > 200) gsm.clear(); gsm.set(id, { cle: await moi.accord(pub), canal: `${k.sujet}/j/${id}` }); }
      return gsm.get(id);
    };
    for (const url of RELAIS) {
      const entree = file(), sortie = file();
      const m = new Mqtt(url, [k.sujet + '/c'], (_, charge) => entree(async () => {
        const o = await k.ouvrir(charge), c = await correspondant(o.slice(0, TAILLE_PUB));
        let msg = null; if (o.length > TAILLE_PUB) try { msg = await c.cle.lire(o.slice(TAILLE_PUB)); } catch { /* clé d'avant un rechargement */ }
        if (!msg) { m.publier(c.canal, await k.fermer(coller([1], moi.pub))); return; } // « voici ma clé »
        this.recevoir(msg, (r) => sortie(async () => m.publier(c.canal, await k.fermer(coller([0], await c.cle.ecrire(r))))));
      }), (oui) => { actifs += oui ? 1 : -1; this.etat('relais', actifs > 0); });
      this.arrets.push(() => m.fermer());
    }
  }
  fermer() { clearInterval(this.garde); this.arrets.forEach((f) => f()); this.arrets = []; }
}

// ---------- côté GSM ----------
export class Liaison {
  constructor(code, pid, { surMessage, surEtat }) {
    Object.assign(this, { code, pid, surMessage, surEtat });
    this.canal = null; this.vu = 0; this.fermee = false; this.arrets = []; this.generation = 0;
    this.changer('connexion');
    this.lancer();
    this.garde = setInterval(() => this.surveiller(), 2000);
    this.reveil = () => { if (document.visibilityState === 'visible') { this.vu = Math.min(this.vu, Date.now() - 5500); this.surveiller(); } };
    document.addEventListener('visibilitychange', this.reveil);
    this.adieu = () => this.envoyer({ t: 'adieu' });
    addEventListener('pagehide', this.adieu);
  }
  changer(e) { if (this.e !== e) { this.e = e; this.surEtat?.(e, this.via); } }
  surveiller() {
    if (this.canal) {
      this.canal.envoyer({ t: 'ping', pid: this.pid });
      if (Date.now() - this.vu > 9000) { this.changer('perdu'); this.relancer(); }
    } else if (Date.now() - this.depart > 16000) this.relancer();
  }
  relancer() { this.nettoyer(); this.lancer(); }
  nettoyer() { this.canal = null; this.arrets.forEach((f) => f()); this.arrets = []; this.generation++; }
  // Le premier canal qui obtient une réponse du grand écran l'emporte.
  adopter(gen, via, envoyer) {
    if (gen !== this.generation || this.canal || this.fermee) return;
    this.canal = { envoyer }; this.via = via; this.vu = Date.now();
    this.changer('ok');
  }
  recu(gen, via, m, envoyer) {
    if (gen !== this.generation) return;
    if (!this.canal) this.adopter(gen, via, envoyer);
    else if (via === 'direct' && this.via !== 'direct') { this.canal = { envoyer }; this.via = via; } // le lien direct est plus rapide
    this.vu = Date.now();
    if (m.t !== 'pong') this.surMessage(m);
  }
  envoyer(m) { if (this.canal) this.canal.envoyer({ ...m, pid: this.pid }); return !!this.canal; }
  lancer() {
    this.depart = Date.now();
    const gen = this.generation;
    if (LOCAL) {
      const c = new BroadcastChannel(PREFIXE + this.code);
      const env = (m) => { try { c.postMessage({ a: 'central', m }); } catch { /* fermé */ } };
      c.onmessage = ({ data }) => { if (data.a === this.pid) this.recu(gen, 'local', data.m, env); };
      const s = setInterval(() => { if (!this.canal) env({ t: 'ping', pid: this.pid }); }, 500);
      this.arrets.push(() => { clearInterval(s); c.close(); });
      env({ t: 'ping', pid: this.pid });
      return;
    }
    if (globalThis.Peer && !FORCE_RELAIS) {
      const peer = new Peer({ debug: 0 });
      peer.on('open', () => {
        const c = peer.connect(PREFIXE + this.code, { reliable: true });
        const env = (m) => { if (c.open) c.send(m); };
        c.on('open', () => env({ t: 'ping', pid: this.pid }));
        c.on('data', (m) => this.recu(gen, 'direct', m, env));
        c.on('close', () => { if (gen === this.generation && this.via === 'direct') { this.changer('perdu'); this.relancer(); } });
      });
      peer.on('error', () => {});
      this.arrets.push(() => peer.destroy());
    }
    // Le relais ne démarre que si le lien direct tarde.
    const attente = setTimeout(() => { if (!this.canal && gen === this.generation) this.ouvrirRelais(gen); }, globalThis.Peer && !FORCE_RELAIS ? 5000 : 0);
    this.arrets.push(() => clearTimeout(attente));
  }
  async ouvrirRelais(gen) {
    const k = await coffre(this.code);
    if (!k) return;
    const moi = await identite(), canal = `${k.sujet}/j/${await empreinte(moi.pub)}`;
    if (gen !== this.generation || this.canal) return;
    for (const url of RELAIS) {
      const entree = file(), sortie = file(); let cle = null, change = 0;
      // Tant que le grand écran n'a pas donné sa clé, on n'envoie que la nôtre.
      const env = (m) => sortie(async () => q.publier(k.sujet + '/c', await k.fermer(cle ? coller(moi.pub, await cle.ecrire(m)) : moi.pub)));
      const ping = () => env({ t: 'ping', pid: this.pid });
      const q = new Mqtt(url, [canal], (_, charge) => entree(async () => {
        const o = await k.ouvrir(charge);
        if (o[0] === 1) { if (Date.now() - change < 1500) return; cle = await moi.accord(o.slice(1)); change = Date.now(); ping(); return; }
        if (cle) this.recu(gen, url, await cle.lire(o.slice(1)), env);
      }), (oui) => { if (oui) ping(); });
      this.arrets.push(() => q.fermer());
    }
  }
  fermer() {
    this.fermee = true; clearInterval(this.garde);
    document.removeEventListener('visibilitychange', this.reveil); removeEventListener('pagehide', this.adieu);
    this.adieu(); setTimeout(() => this.nettoyer(), 200);
  }
}
