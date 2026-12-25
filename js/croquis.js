// Le dessin : modèle partagé (coordonnées 0..1000), rendu à l'écran, saisie au doigt ou au stylet.
export const COTE = 1000;
export const PAPIER = '#FDFDFF';
export const COULEURS = ['#24222E', '#E8212E', '#2F46E0', '#1E9E4A', '#FFC31F', '#FF8A1F', '#FF7DA8', '#8B42E3', '#1FC4E8', '#8A5430'];
export const TAILLES = [9, 20, 46];

// Un dessin de 3 minutes en kaléidoscope reste loin de ces limites : elles protègent le grand écran d'un GSM bricolé.
export const MAX_TRAITS = 3000, MAX_POINTS = 80000;
const borne = (v) => Math.max(-COTE, Math.min(2 * COTE, v));

export class Croquis {
  constructor() { this.traits = []; this.points = 0; this.version = 0; this.encre = 0; this.pointe = null; }
  // op : ['b',id,couleur,taille,x,y] début · ['m',id,x,y,...] suite · ['u'] annuler · ['x'] effacer
  appliquer(op) {
    if (!Array.isArray(op)) return;
    const [k, id] = op;
    if ((k === 'b' || k === 'm') && (this.points >= MAX_POINTS || String(id).length > 40)) return;
    if (k === 'b') {
      const [, , c, w, x, y] = op;
      if (![w, x, y].every(Number.isFinite) || this.traits.length >= MAX_TRAITS) return;
      const couleur = c === 'g' ? PAPIER : /^#[0-9a-f]{6}$/i.test(c) ? c : COULEURS[0];
      this.traits.push({ id, c: couleur, w: Math.min(200, Math.max(2, w)), p: [borne(x), borne(y)], t: [performance.now()], gomme: c === 'g' });
      this.points++; this.pointe = [borne(x), borne(y)];
    } else if (k === 'm') {
      let s = null;
      for (let i = this.traits.length - 1; i >= 0; i--) if (this.traits[i].id === id) { s = this.traits[i]; break; }
      if (!s) return;
      const t = performance.now();
      for (let i = 2; i + 1 < op.length; i += 2) {
        if (!Number.isFinite(op[i]) || !Number.isFinite(op[i + 1])) continue;
        if (this.points >= MAX_POINTS) break;
        const x = borne(op[i]), y = borne(op[i + 1]);
        this.encre += Math.hypot(x - s.p[s.p.length - 2], y - s.p[s.p.length - 1]);
        s.p.push(x, y); s.t.push(t); this.points++;
        this.pointe = [x, y];
      }
    } else if (k === 'u') {
      // Un trait en kaléidoscope compte pour un seul geste.
      const dernier = [...this.traits].reverse().find((s) => !String(s.id).startsWith('z'));
      if (dernier) { const g = String(dernier.id).split('.')[0]; this.traits = this.traits.filter((s) => String(s.id).split('.')[0] !== g); this.compter(); this.refaire = true; }
    } else if (k === 'x') { this.traits = []; this.points = 0; this.refaire = true; }
    this.version++;
  }
  compter() { this.points = this.traits.reduce((n, s) => n + s.p.length / 2, 0); }
  vide() { return !this.traits.length; }
  copie() { return this.traits.map((s) => ({ c: s.c, w: s.w, p: s.p.map(Math.round), id: s.id })); }
  charger(traits) { this.traits = traits.map((s) => ({ ...s, p: [...s.p], t: new Array(s.p.length / 2).fill(performance.now()) })); this.compter(); this.version++; this.refaire = true; }
}

function tracer(ctx, s, e, depuis = 0) {
  const p = s.p, n = p.length / 2;
  ctx.strokeStyle = ctx.fillStyle = s.c;
  ctx.lineWidth = s.w * e; ctx.lineCap = ctx.lineJoin = 'round';
  if (n === 1 || depuis === 0) { ctx.beginPath(); ctx.arc(p[0] * e, p[1] * e, (s.w * e) / 2, 0, 7); ctx.fill(); if (n === 1) return; }
  ctx.beginPath();
  const X = (i) => p[i * 2] * e, Y = (i) => p[i * 2 + 1] * e;
  let i = Math.max(1, depuis);
  if (i <= 1) ctx.moveTo(X(0), Y(0)); else ctx.moveTo((X(i - 2) + X(i - 1)) / 2, (Y(i - 2) + Y(i - 1)) / 2);
  for (; i < n; i++) {
    if (i === 1) ctx.lineTo((X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2);
    else ctx.quadraticCurveTo(X(i - 1), Y(i - 1), (X(i - 1) + X(i)) / 2, (Y(i - 1) + Y(i)) / 2);
  }
  ctx.lineTo(X(n - 1), Y(n - 1));
  ctx.stroke();
}

const VIE = 5500, SECHE = 1800; // encre fantôme, en ms

export class Toile {
  constructor(canvas, croquis, effet = null) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.croquis = croquis; this.effet = effet; this.fait = []; this.version = -1; this.debut = performance.now(); this.transparent = false; }
  ajuster() {
    const r = this.canvas.clientWidth * Math.min(2, devicePixelRatio || 1);
    const px = Math.max(40, Math.round(r));
    if (px !== this.canvas.width) { this.canvas.width = this.canvas.height = px; this.fait = []; this.version = -1; this.croquis.refaire = true; }
    this.e = px / COTE;
  }
  fond() { const { ctx, canvas } = this; if (this.transparent) ctx.clearRect(0, 0, canvas.width, canvas.height); else { ctx.fillStyle = PAPIER; ctx.fillRect(0, 0, canvas.width, canvas.height); } }
  tout() { this.fond(); for (const s of this.croquis.traits) tracer(this.ctx, s, this.e); this.fait = this.croquis.traits.map((s) => s.p.length / 2); }
  image(t = performance.now()) {
    this.ajuster();
    const { ctx, e, croquis } = this;
    if (this.effet === 'fantome') {
      this.fond();
      for (const s of croquis.traits) {
        const n = s.p.length / 2;
        for (let i = 0; i < n; i++) {
          const age = t - s.t[i];
          if (age > VIE + SECHE) continue;
          const k = age < VIE ? 1 : 1 - (age - VIE) / SECHE;
          ctx.strokeStyle = s.c; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.01, s.w * e * k);
          ctx.beginPath(); ctx.moveTo(s.p[Math.max(0, i - 1) * 2] * e, s.p[Math.max(0, i - 1) * 2 + 1] * e); ctx.lineTo(s.p[i * 2] * e, s.p[i * 2 + 1] * e + 0.01); ctx.stroke();
        }
      }
      return;
    }
    if (this.effet === 'seisme') {
      const g = Math.floor(t / 90);
      const force = 9 + 9 * Math.max(0, Math.sin(t / 900));
      this.fond();
      croquis.traits.forEach((s, k) => {
        const p = s.p.map((v, i) => v + Math.sin(i * 12.9898 + g * 78.233 + k) * force);
        tracer(ctx, { ...s, p }, e);
      });
      return;
    }
    if (this.effet === 'disco') {
      this.fond();
      croquis.traits.forEach((s, k) => {
        if (s.gomme) return tracer(ctx, s, e);
        const n = s.p.length / 2;
        for (let i = 0; i < n; i += 4) {
          const bout = s.p.slice(Math.max(0, i - 1) * 2, (i + 5) * 2);
          tracer(ctx, { ...s, p: bout, c: `hsl(${(i * 9 + k * 50 + t / 8) % 360} 95% 52%)` }, e);
        }
      });
      return;
    }
    if (this.effet === 'pixel') {
      const cote = Math.round(14 + Math.min(1, (t - this.debut) / 75000) * 74);
      this.mini ||= document.createElement('canvas');
      this.mini.width = this.mini.height = cote;
      const c = this.mini.getContext('2d');
      c.fillStyle = PAPIER; c.fillRect(0, 0, cote, cote);
      for (const s of croquis.traits) tracer(c, { ...s, w: Math.max(s.w, 700 / cote) }, cote / COTE);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.mini, 0, 0, this.canvas.width, this.canvas.height);
      return;
    }
    // Rendu normal : on n'ajoute que les nouveaux segments.
    if (croquis.refaire) { this.tout(); croquis.refaire = false; this.version = croquis.version; return; }
    if (this.version === croquis.version) return;
    this.version = croquis.version;
    croquis.traits.forEach((s, i) => {
      const n = s.p.length / 2, d = this.fait[i] || 0;
      if (n > d) { tracer(ctx, s, e, d); this.fait[i] = n; }
    });
  }
}

// Dessine un croquis sauvegardé dans un petit canvas (galerie, résultat)
export function vignette(traits, px) {
  const c = document.createElement('canvas'); c.width = c.height = px;
  const x = c.getContext('2d'); x.fillStyle = PAPIER; x.fillRect(0, 0, px, px);
  for (const s of traits) tracer(x, s, px / COTE);
  return c;
}

// Saisie au doigt / stylet sur le GSM
export class Ardoise {
  constructor(canvas, { envoyer, regle = null, surLimite }) {
    this.croquis = new Croquis();
    this.regle = regle;
    this.toile = new Toile(canvas, this.croquis, regle === 'fantome' ? 'fantome' : regle === 'disco' ? 'disco' : null);
    this.envoyer = envoyer; this.surLimite = surLimite;
    this.couleur = COULEURS[0]; this.taille = TAILLES[0]; this.gomme = false;
    this.n = 0; this.file = []; this.actif = null; this.bloque = false;
    this.max = regle === 'troistraits' ? 3 : regle === 'quatretraits' ? 4 : Infinity;
    this.base = `t${Math.random().toString(36).slice(2, 6)}-`; // jamais « z » : réservé à Gomzilla
    const pos = (ev) => { const r = canvas.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * COTE, ((ev.clientY - r.top) / r.height) * COTE]; };
    const bas = (ev) => {
      if (this.bloque || this.actif !== null || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      ev.preventDefault();
      if (this.n >= this.max) { this.surLimite?.(0); return; }
      try { canvas.setPointerCapture(ev.pointerId); } catch { /* pointeur synthétique */ }
      this.actif = ev.pointerId; this.id = this.base + this.n; this.n++;
      const [x, y] = pos(ev); this.dernier = [x, y];
      const w = this.regle === 'rouleau' ? 120 : this.gomme ? this.taille * 2.4 : this.taille;
      this.copies(x, y).forEach(([a, b], i) => this.op(['b', this.id + '.' + i, this.gomme ? 'g' : this.couleur, w, a, b]));
      this.surLimite?.(this.max - this.n);
    };
    const bouge = (ev) => {
      if (ev.pointerId !== this.actif) return;
      ev.preventDefault();
      const evs = ev.getCoalescedEvents?.() || [];
      const lots = [];
      for (const v of evs.length ? evs : [ev]) {
        const [x, y] = pos(v);
        if (Math.hypot(x - this.dernier[0], y - this.dernier[1]) < 3) continue;
        this.dernier = [x, y];
        this.copies(x, y).forEach(([a, b], i) => (lots[i] ||= ['m', this.id + '.' + i]).push(a, b));
      }
      lots.forEach((o) => this.op(o));
    };
    const haut = (ev) => { if (ev.pointerId === this.actif) { this.actif = null; this.vider(); } };
    canvas.addEventListener('pointerdown', bas);
    canvas.addEventListener('pointermove', bouge);
    canvas.addEventListener('pointerup', haut);
    canvas.addEventListener('pointercancel', haut);
    canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    this.minuteur = setInterval(() => this.vider(), 45);
    const boucle = (t) => { if (this.fini) return; if (this.regle !== 'aveugle') this.toile.image(t); this.raf = requestAnimationFrame(boucle); };
    boucle(performance.now());
  }
  copies(x, y) {
    const r = Math.round, L = COTE;
    if (this.regle === 'miroir') return [[r(L - x), r(y)]];
    if (this.regle === 'kaleido') return [[r(x), r(y)], [r(L - x), r(y)], [r(x), r(L - y)], [r(L - x), r(L - y)]];
    return [[r(x), r(y)]];
  }
  op(o) { this.croquis.appliquer(o); this.file.push(o); }
  vider() {
    if (!this.file.length) return;
    // On regroupe les suites d'un même trait pour alléger le réseau.
    const lot = [];
    for (const o of this.file) { const d = lot[lot.length - 1]; if (o[0] === 'm' && d && d[0] === 'm' && d[1] === o[1]) d.push(...o.slice(2)); else lot.push([...o]); }
    this.file = [];
    this.envoyer(lot);
  }
  annuler() { if (this.max !== Infinity) return; this.op(['u']); }
  effacer() { if (this.max !== Infinity) return; this.op(['x']); }
  recevoir(ops) { ops.forEach((o) => this.croquis.appliquer(o)); }
  reprendre(traits) { this.croquis.charger(traits); this.n = new Set(traits.map((s) => String(s.id).split('.')[0]).filter((g) => !g.startsWith('z'))).size; this.surLimite?.(this.max - this.n); }
  detruire() { this.vider(); this.fini = true; clearInterval(this.minuteur); cancelAnimationFrame(this.raf); }
}
