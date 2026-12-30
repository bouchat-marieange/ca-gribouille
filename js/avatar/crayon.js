// Mine de Rien : le crayon jaune à gomme rose qui présente le jeu.
import { THREE, geo, maille, fuseau, toileTexture, souder, jeter } from './outils.js';
import { Deformeur, Boudin, Ballant, Ressort } from './elastique.js';
import { Perso } from './perso.js';

const R = 0.44, HC = 0.78, HB = 2.35, NOIR = '#24222E';
// Section hexagonale aux arêtes adoucies, une face plate devant
const hexa = (u) => { const a = ((((u * 6 + 0.5) % 1) + 1) % 1 - 0.5) * (Math.PI / 3); return Math.min((R * Math.cos(Math.PI / 6)) / Math.cos(a), R * 0.955); };
const conique = (y) => 0.035 + (y / HC) * (R * 0.97);

function tour(prof, h0, h1, nv, nu = 72) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, y = h0 + (h1 - h0) * v, a = Math.PI * 1.5 - u * Math.PI * 2, r = prof(u, y, v);
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(u, v);
    if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export class Crayon {
  constructor() {
    this.objet = new THREE.Group(); this.racine = new THREE.Group(); this.corps = new THREE.Group();
    this.objet.add(this.racine); this.racine.add(this.corps);
    this.programme = []; this.yeux = []; this.ballants = []; this.t = 0; this.f = { humeur: 'crayon' }; this.mats = [];
    const m = (c, o = {}) => { const x = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3, ...o }); this.mats.push(x); return x; };
    const C = this.corps;

    // Corps, bois taillé et mine : une seule peau, avec les festons d'un vrai crayon taillé
    const W = 1024, Q = 1024, img = document.createElement('canvas'); img.width = W; img.height = Q;
    const x = img.getContext('2d'), d = x.createImageData(W, Q);
    const jaune = [255, 190, 18], bois = [240, 196, 142], mine = [44, 42, 56];
    for (let i = 0; i < W; i++) { const u = (i + 0.5) / W, rh = hexa(u); for (let j = 0; j < Q; j++) { const y = (1 - (j + 0.5) / Q) * HB, k = conique(y); let c = rh < k ? jaune : bois; let l = 1; if (c === bois) l = 0.95 + 0.07 * Math.sin(u * 220 + Math.sin(y * 9) * 2); else if (k - rh < 0.012) l = 0.86; if (y < 0.24 + 0.012 * Math.sin(u * 38)) { c = mine; l = 1; } const q = (j * W + i) * 4; d.data[q] = Math.min(255, c[0] * l); d.data[q + 1] = Math.min(255, c[1] * l); d.data[q + 2] = Math.min(255, c[2] * l); d.data[q + 3] = 255; } }
    x.putImageData(d, 0, 0);
    // L'inscription dorée, dans le dos comme sur les vrais
    x.save(); x.translate(W * 0.085, Q * 0.34); x.rotate(-Math.PI / 2); x.fillStyle = '#8A4B00'; x.font = '700 62px "Bagel Fat One", Impact, sans-serif'; x.textAlign = 'center'; x.fillText('MINE DE RIEN  HB', 0, 20); x.restore();
    const map = new THREE.CanvasTexture(img); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    C.add(maille(tour((u, y) => Math.min(hexa(u), conique(y)), 0, HB, 60), m('#fff', { map })));
    // Virole en métal cannelé, puis gomme rose
    const metal = new THREE.MeshStandardMaterial({ color: '#D3D8E6', metalness: 0.9, roughness: 0.26 }); this.mats.push(metal);
    C.add(maille(tour((u, y, v) => R * 1.0 + 0.022 * Math.sin(v * Math.PI * 9) ** 2 + (v < 0.06 || v > 0.94 ? -0.01 : 0), HB - 0.02, HB + 0.3, 40, 48), metal));
    const g = new THREE.Group(); g.position.y = HB + 0.28; C.add(g);
    g.add(maille(tour((u, y, v) => R * 0.98 * Math.min(1, Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.55) / 0.45) ** 2.6))) + 0.0001, 0, 0.46, 26, 48), m('#FF7DA8', { roughness: 0.75, clearcoat: 0.08 })));
    this.gomme = new Ballant(g, { raideur: 150, amorti: 6, force: 0.35 }); this.ballants.push(this.gomme);

    // Yeux
    const blanc = m('#fff', { roughness: 0.12 }), noir = m(NOIR, { roughness: 0.06 }), lum = new THREE.MeshBasicMaterial({ color: '#fff' }), iris = m('#2F6BFF', { roughness: 0.15 }); this.mats.push(lum);
    const ye = 1.86, r = 0.215;
    [-1, 1].forEach((s) => {
      const o = new THREE.Group(); o.position.set(s * 0.2, ye, 0.33); o.rotation.y = s * 0.16; C.add(o);
      o.add(maille(geo.boule(28), blanc, { s: [r, r * 1.22, r * 0.52], ombre: false }));
      const reg = new THREE.Group(); o.add(reg);
      reg.add(maille(geo.boule(24), iris, { p: [-s * 0.02, 0, r * 0.3], s: [r * 0.62, r * 0.68, r * 0.27], ombre: false }), maille(geo.boule(20), noir, { p: [-s * 0.02, 0, r * 0.38], s: [r * 0.42, r * 0.48, r * 0.24], ombre: false }), maille(geo.boule(10), lum, { p: [r * 0.16, r * 0.26, r * 0.58], s: r * 0.16, ombre: false }));
      this.yeux.push({ g: o, regard: reg, r });
    });
    this.sourcils = [-1, 1].map((s) => { const b = new THREE.Group(); b.position.set(s * 0.2, ye + 0.34, 0.4); b.add(maille(fuseau([[-0.12, -0.02, 0], [0, 0.03, 0.02], [0.12, -0.02, 0]], 0.02, 0.02, { milieu: 0.045, cotes: 8 }), noir, { ombre: false })); C.add(b); return b; });
    // Joues
    const joue = new THREE.MeshBasicMaterial({ color: '#FF6F91', transparent: true, opacity: 0.55, depthWrite: false }); this.mats.push(joue);
    [-1, 1].forEach((s) => C.add(maille(geo.boule(14), joue, { p: [s * 0.335, 1.55, 0.21], s: [0.075, 0.055, 0.03], r: [0, s * 1.0, 0], ombre: false })));
    // Bouches : fermée, entrouverte, ouverte, O, grand sourire
    const bouche = (f) => toileTexture(256, 192, (c, w, h) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = NOIR; c.lineWidth = 11; f(c, w, h); });
    const gueule = (o, l = 0.32) => (c, w, h) => { const b = new Path2D(); b.moveTo(w * (0.5 - l), h * 0.26); b.quadraticCurveTo(w / 2, h * 0.34, w * (0.5 + l), h * 0.26); b.bezierCurveTo(w * (0.5 + l * 0.95), h * (0.3 + o), w * (0.5 - l * 0.95), h * (0.3 + o), w * (0.5 - l), h * 0.26); b.closePath(); c.fillStyle = '#6B1226'; c.fill(b); c.save(); c.clip(b); c.fillStyle = '#FF6B8B'; c.beginPath(); c.ellipse(w / 2, h * (0.32 + o * 0.85), w * 0.2, h * o * 0.35, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h * (0.31 + o * 0.12)); c.restore(); c.stroke(b); };
    this.bouches = [
      bouche((c, w, h) => { c.beginPath(); c.moveTo(w * 0.2, h * 0.3); c.quadraticCurveTo(w / 2, h * 0.78, w * 0.8, h * 0.3); c.stroke(); }),
      bouche(gueule(0.32)), bouche(gueule(0.72)),
      bouche((c, w, h) => { c.beginPath(); c.ellipse(w / 2, h * 0.5, w * 0.12, h * 0.27, 0, 0, 7); c.fillStyle = '#6B1226'; c.fill(); c.stroke(); }),
      bouche(gueule(0.86, 0.38)),
    ];
    this.matBouche = new THREE.MeshStandardMaterial({ map: this.bouches[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.5 }); this.mats.push(this.matBouche);
    this.mBouche = maille(new THREE.PlaneGeometry(0.5, 0.375, 10, 8), this.matBouche, { p: [0, 1.44, 0.395], ombre: false }); this.mBouche.userData.libre = true; C.add(this.mBouche);

    // Bras en caoutchouc et gants blancs
    const caoutchouc = m(NOIR, { roughness: 0.3 }), gant = m('#fff', { roughness: 0.6, clearcoat: 0.1 });
    this.bras = [-1, 1].map((s) => {
      const b = new Boudin(caoutchouc, { long: 0.95, r0: 0.062, r1: 0.055, seg: 18 });
      const att = new THREE.Group(); att.position.set(s * 0.36, 1.32, 0); att.scale.x = s; att.add(b.groupe); C.add(att);
      const h = b.bout;
      h.add(maille(geo.tore(0.42), gant, { p: [0, -0.03, 0], r: [Math.PI / 2, 0, 0], s: 0.085 }), maille(geo.boule(18), gant, { p: [0, -0.16, 0], s: [0.15, 0.15, 0.1] }));
      [-0.095, 0, 0.095].forEach((q, i) => h.add(maille(geo.capsule(0.048, 0.1), gant, { p: [q, -0.32 + Math.abs(i - 1) * 0.025, 0], r: [0, 0, q * 2.2] })));
      h.add(maille(geo.capsule(0.046, 0.08), gant, { p: [-0.17, -0.16, 0.02], r: [0, 0, -1.0] }));
      return b;
    });
    [this.brasG, this.brasD] = this.bras;
    this.matsPropres = this.mats;
    souder(this.racine);
    this.def = new Deformeur(this.racine, HB + 0.74); this.def.habiller(this.racine);
    this.def.pliX.k = this.def.pliZ.k = 90; this.def.pliX.c = this.def.pliZ.c = 5.5;
    this.oeil = new Ressort(1, 260, 9); this.bouche = new Ressort(1, 260, 9); this.regardX = new Ressort(0, 120, 13); this.regardY = new Ressort(0, 120, 13); this.sourcil = new Ressort(0, 200, 10);
    this.clin = 2; this.vit = new THREE.Vector3(); this.danseDebut = this.danseFin = 0; this.prochainGeste = 0; this.visage = 0;
    this.tic(0.001);
  }
  parle(oui) { this.parlant = oui; if (oui) this.prochainGeste = 0; else { this.pose = null; } }
  montrer(cote = 1) { this.def.pliX.cible = cote * 0.35; this.plan([[0, () => { this.pose = cote > 0 ? { gA: 0.5, gP: 0.5, dA: 1.75, dP: 0.1 } : { gA: 1.75, gP: 0.1, dA: 0.5, dP: 0.5 }; this.regarder(cote * 1.2, 0); this.regardFixe = true; }], [2.2, () => { this.pose = null; this.regardFixe = false; }]]); }
  bravo() { this.plan(Array.from({ length: 12 }, (_, i) => [i * 0.13, () => { this.pose = i % 2 ? { gA: 1.35, gP: -1.7, dA: 1.35, dP: -1.7 } : { gA: 1.7, gP: -0.7, dA: 1.7, dP: -0.7 }; this.def.etire.pousser(i % 2 ? -2 : 2.5); }]).concat([[1.7, () => { this.pose = null; }]])); }
  tic(dt) {
    this.t += dt; const t = this.t, d = this.def;
    if (this.programme.length) { const dus = this.programme.filter((p) => p.t <= t); if (dus.length) { this.programme = this.programme.filter((p) => p.t > t); dus.forEach((p) => p.f()); } }
    const danse = t < this.danseFin;
    const p = { gA: 0.55 + 0.1 * Math.sin(t * 2), gP: 0.5, dA: 0.55 + 0.1 * Math.sin(t * 2 + 1), dP: 0.5 };
    let dy = 0;
    if (!this.programme.length && !this.vol) {
      let px = 0.12 * Math.sin(t * 1.6), pz = 0.05 * Math.sin(t * 1.1), e = 1 + 0.03 * Math.sin(t * 3.2), to = 0.12 * Math.sin(t * 0.9);
      if (this.parlant) {
        // Il parle avec tout son corps : hochements, étirements, grands gestes
        e = 1 + 0.07 * Math.sin(t * 9) * Math.sin(t * 2.3); px = 0.26 * Math.sin(t * 2.1); pz = 0.16 * Math.sin(t * 4.3); to = 0.3 * Math.sin(t * 1.3);
        if (t > this.prochainGeste) { this.prochainGeste = t + 0.7 + Math.random() * 1.1; const q = Math.random(); this.pose = q < 0.25 ? { gA: 2.3, gP: 0.5, dA: 0.6, dP: 0.7 } : q < 0.5 ? { gA: 0.6, gP: 0.7, dA: 2.3, dP: 0.5 } : q < 0.75 ? { gA: 1.5, gP: 0.7, dA: 1.5, dP: 0.7 } : { gA: 1.0, gP: -1.7, dA: 1.3, dP: 0.8 }; this.sourcil.cible = Math.random() * 0.9 - 0.2; d.etire.pousser(2.2); }
      } else this.sourcil.cible = 0;
      if (danse) { const b = (t - this.danseDebut) * 7; px = 0.6 * Math.sin(b); e = 1 + 0.16 * Math.cos(b * 2); to = 0.6 * Math.sin(b / 2); dy = 0.25 * Math.abs(Math.sin(b)); p.gA = 1.7 + Math.sin(b); p.dA = 1.7 - Math.sin(b); }
      d.etire.cible = e; d.pliX.cible = px; d.pliZ.cible = pz; d.torsion.cible = to; this.oeil.cible = 1; this.bouche.cible = 1;
    }
    if (this.pose) { Object.assign(p, this.pose); if (this.pose.agite) { p.gA += 0.5 * Math.sin(t * 13); p.gP = 0.6 * Math.cos(t * 13); } }
    if (this.vol) { const k = (t - this.vol.t0) / this.vol.d; if (k >= 1) this.vol = null; else dy = 4 * this.vol.h * k * (1 - k); }
    this.racine.position.y = dy;
    if (this.spin) { const k = (t - this.spin.t0) / this.spin.d; this.racine.rotation.y = k >= 1 ? 0 : k * k * (3 - 2 * k) * Math.PI * 2; if (k >= 1) this.spin = null; }
    this.brasG.viser(p.gA, p.gP, 0); this.brasD.viser(p.dA, p.dP, 0);
    const w = this.objet.getWorldPosition(new THREE.Vector3()); w.y += dy;
    if (this.avantPos && dt > 0.0005) {
      const v = w.clone().sub(this.avantPos).divideScalar(dt); if (v.length() > 40) v.set(0, 0, 0);
      const dv = v.clone().sub(this.vit).clampLength(0, 9); this.vit.copy(v);
      dv.applyQuaternion(this.objet.getWorldQuaternion(new THREE.Quaternion()).invert());
      d.pliX.pousser(-dv.x * 1.1); d.pliZ.pousser(-dv.z * 1.1); this.gomme.secouer(dv.x, dv.y, dv.z);
      this.brasG.angle.pousser(-dv.y * 0.6); this.brasD.angle.pousser(-dv.y * 0.6);
    }
    this.avantPos = w;
    if (Math.random() < dt * 0.5 && !this.regardFixe) this.regarder((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.7);
    this.clin -= dt; const cl = this.clin < 0 ? Math.max(0.08, Math.abs(this.clin + 0.07) / 0.07) : 1; if (this.clin < -0.14) this.clin = 1.4 + Math.random() * 3.6;
    const o = this.oeil.tic(dt), rx = this.regardX.tic(dt), ry = this.regardY.tic(dt), b = this.bouche.tic(dt), so = this.sourcil.tic(dt);
    for (const y of this.yeux) { y.g.scale.set(0.45 + o * 0.55, Math.max(0.06, o * cl), 1); y.regard.position.set(rx * y.r * 0.3, ry * y.r * 0.3, 0); }
    this.sourcils.forEach((s, i) => { s.position.y = 2.2 + so * 0.1 + (o - 1) * 0.25 + (i ? 0.03 * Math.sin(t * 2) : 0); s.rotation.z = (i ? -1 : 1) * (0.12 + so * 0.2); });
    if (this.parlant) { const k = Math.floor(t * 11); if (k !== this.k) { this.k = k; this.visage = [1, 2, 3, 1, 4, 2, 0, 1][Math.floor(Math.random() * 8)]; } } else this.visage = this.enAction ? 4 : 0;
    if (this.matBouche.map !== this.bouches[this.visage]) this.matBouche.map = this.bouches[this.visage];
    this.mBouche.scale.set(0.6 + b * 0.4, b, 1);
    for (const z of [...this.bras, ...this.ballants]) z.tic(dt);
    d.tic(dt);
  }
  get enAction() { return this.programme.length > 0 || !!this.vol || this.t < this.danseFin; }
  detruire() { this.def.detruire(); jeter(this.objet); this.bouches.forEach((b) => b.dispose()); }
}
// Le crayon partage les acrobaties des personnages.
for (const k of ['plan', 'bondir', 'lever', 'relacher', 'sauter', 'coucou', 'surprise', 'pirouette', 'rigoler', 'danser', 'regarder', 'feter']) Crayon.prototype[k] = Perso.prototype[k];
