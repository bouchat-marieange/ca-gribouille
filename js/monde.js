// La table d'atelier en 3D : décor, plateau, pions, scène des personnages et podium.
import { THREE, geo, maille, fuseau, relief, etoile, toileTexture, souder, jeter, lisse } from './avatar/outils.js';
import { creerRendu, eclairer } from './avatar/studio.js';
import { Perso } from './avatar/perso.js';
import { Crayon } from './avatar/crayon.js';
import { STYLES } from './avatar/catalogue.js';
import { EQUIPES } from './config.js';
import { tracesIcone } from './icones.js';
import { jouer } from './son.js';
import { calme, attendre } from './ui.js';

const SCENE = new THREE.Vector3(0, 0, 110), PODIUM = new THREE.Vector3(0, 0, 230);
const RANGS = 3.3, LARGE = 16;
const TYPES = {
  depart: { c: '#1E9E4A', i: 'lecture' }, classique: { c: '#FFC31F', i: 'crayon' }, folie: { c: '#FF7DA8', i: 'etincelle' },
  defi: { c: '#E8212E', i: 'epees', clair: true }, tremplin: { c: '#2F3FD0', i: 'tremplin', clair: true }, arrivee: { c: '#FFFFFF', i: 'coupe' },
};
const std = (color, roughness = 0.6, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
const brillant = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3, ...o });
const alea = (a, b) => a + Math.random() * (b - a);

// ---------- matériel de dessin ----------
function crayonCouche(c, L = 7) {
  const g = new THREE.Group(), r = 0.36;
  const hexagone = new THREE.CylinderGeometry(r, r, L, 6), m = brillant(c); m.flatShading = true;
  g.add(new THREE.Mesh(hexagone, m), new THREE.Mesh(new THREE.CylinderGeometry(r, 0.12, 0.85, 14), std('#EFC58F', 0.8)), new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.015, 0.32, 12), std(c, 0.5)), new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.5, 20), brillant('#FF7DA8')), new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.4, 20), std('#CFD5E4', 0.3, { metalness: 0.8 })));
  g.children[1].position.y = -L / 2 - 0.42; g.children[2].position.y = -L / 2 - 1.0; g.children[4].position.y = L / 2 + 0.15; g.children[3].position.y = L / 2 + 0.55;
  g.children.forEach((x) => { x.castShadow = true; });
  g.rotation.z = Math.PI / 2; const o = new THREE.Group(); o.add(g); g.position.y = r * 0.9; return o;
}
function gommeBloc() {
  const g = new THREE.Group();
  g.add(maille(geo.bloc(2.6, 0.75, 1.25, 0.16), brillant('#FF7DA8', { roughness: 0.75, clearcoat: 0.05 }), { p: [0, 0.38, 0] }), maille(geo.bloc(1.5, 0.82, 1.32, 0.04), std('#2F3FD0', 0.7), { p: [0.5, 0.4, 0] }), maille(geo.bloc(0.14, 0.83, 1.33, 0.02), std('#FDFDFF', 0.7), { p: [0.1, 0.4, 0] }));
  return g;
}
function pot(c) {
  const g = new THREE.Group();
  g.add(maille(geo.cyl(1, 0.92, 32), brillant('#F4F6FC'), { p: [0, 0.55, 0], s: [0.85, 1.1, 0.85] }), maille(geo.cyl(1, 1, 32), std(c, 0.18), { p: [0, 1.06, 0], s: [0.74, 0.12, 0.74] }), maille(geo.tore(0.09), brillant('#F4F6FC'), { p: [0, 1.1, 0], r: [Math.PI / 2, 0, 0], s: 0.8 }), maille(geo.cyl(1, 0.98, 32), std(c, 0.4), { p: [0, 0.5, 0], s: [0.87, 0.5, 0.87] }));
  for (let i = 0; i < 3; i++) { const a = alea(0, 6.3), l = alea(0.25, 0.7); g.add(maille(geo.capsule(0.08, l), std(c, 0.18), { p: [Math.cos(a) * 0.86, 1.05 - l / 2, Math.sin(a) * 0.86] })); }
  return g;
}
function pinceauCouche(c, L = 6) {
  const g = new THREE.Group(), b = brillant('#C9382E'), y = 0.18;
  g.add(maille(fuseau([[-L / 2, y, 0], [0, y + 0.03, 0.1], [L / 2, y, 0]], 0.09, 0.2), b), maille(geo.cyl(1, 1, 18), std('#CFD5E4', 0.3, { metalness: 0.8 }), { p: [L / 2 + 0.35, y, 0], r: [0, 0, Math.PI / 2], s: [0.21, 0.8, 0.21] }), maille(fuseau([[L / 2 + 0.7, y, 0], [L / 2 + 1.2, y, 0], [L / 2 + 1.75, y - 0.12, 0.05]], 0.26, 0.02), std(c, 0.35)));
  return g;
}
function flaque(c, r) {
  const n = 40, a0 = alea(0, 6), s = new THREE.Shape();
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, q = r * (0.75 + 0.22 * Math.sin(a * 3 + a0) + 0.13 * Math.sin(a * 7 + a0 * 2)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), std(c, 0.16)); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true; return m;
}
function regle() {
  const t = toileTexture(1024, 96, (c, w, h) => { c.fillStyle = '#F7D774'; c.fillRect(0, 0, w, h); c.fillStyle = '#24222E'; c.font = '700 30px Bricolage, sans-serif'; for (let i = 0; i <= 100; i++) { const x = 12 + i * 10; c.fillRect(x, 0, 2, i % 10 ? (i % 5 ? 16 : 26) : 40); if (i % 10 === 0 && i < 100) c.fillText(i / 10, x + 5, 66); } });
  const m = [0, 1, 2, 3, 4, 5].map((i) => std(i === 2 ? '#fff' : '#E9BE4C', 0.45, i === 2 ? { map: t } : {}));
  const b = new THREE.Mesh(new THREE.BoxGeometry(11, 0.14, 1.05), m); b.position.y = 0.07; b.castShadow = b.receiveShadow = true; const g = new THREE.Group(); g.add(b); return g;
}
function boulette(r = 0.5) {
  const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 0.8 + 0.22 * Math.abs(Math.sin(v.x * 9 + v.y * 5)) * Math.abs(Math.cos(v.z * 8 - v.y * 6)) + 0.05 * Math.sin(v.x * 21); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); const m = std('#FDFDFF', 0.9); m.flatShading = true; const o = maille(g, m, { p: [0, r * 0.75, 0] }); const q = new THREE.Group(); q.add(o); return q;
}
function scotch() { const g = new THREE.Group(); g.add(maille(new THREE.TorusGeometry(0.75, 0.3, 4, 40), std('#F6D98A', 0.45), { p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }), maille(geo.cyl(1, 1, 36, true), std('#C98A3C', 0.8, { side: THREE.DoubleSide }), { p: [0, 0.3, 0], s: [0.52, 0.56, 0.52] })); return g; }

// ---------- le chemin en serpentin ----------
function chemin(n) {
  const R = n <= 20 ? 3 : n <= 32 ? 4 : 5, pts = [], z0 = ((R - 1) * RANGS) / 2, bout = LARGE / 2;
  for (let r = 0; r < R; r++) {
    const s = r % 2 ? -1 : 1, z = z0 - r * RANGS;
    for (let i = 0; i <= 40; i++) pts.push(new THREE.Vector3(s * (-bout + (LARGE * i) / 40), 0, z));
    if (r < R - 1) for (let i = 1; i < 16; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 16; pts.push(new THREE.Vector3(s * (bout + Math.cos(a) * (RANGS / 2)), 0, z - RANGS / 2 - Math.sin(a) * (RANGS / 2))); }
  }
  const cumul = [0]; for (let i = 1; i < pts.length; i++) cumul.push(cumul[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = cumul[cumul.length - 1], cases = []; let j = 1;
  for (let i = 0; i <= n; i++) { const d = (L * i) / n; while (j < pts.length - 1 && cumul[j] < d) j++; const k = (d - cumul[j - 1]) / (cumul[j] - cumul[j - 1] || 1), p = pts[j - 1].clone().lerp(pts[j], k), t = pts[j].clone().sub(pts[j - 1]); cases.push({ p, a: Math.atan2(-t.z, t.x) }); }
  return { pts, cases, R, prof: (R - 1) * RANGS, sens: R % 2 ? 1 : -1, pas: L / n };
}
function route(pts, l) {
  const pos = [], idx = [], nor = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = b.clone().sub(a).normalize(), jx = 0.05 * Math.sin(i * 1.7); for (const s of [-1, 1]) { pos.push(p.x - t.z * s * (l + jx), 0.02, p.z + t.x * s * (l + jx)); nor.push(0, 1, 0); } if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
function decalque(nom, trait) {
  const t = toileTexture(128, 128, () => {}), img = new Image();
  img.onload = () => { t.image.getContext('2d').drawImage(img, 14, 14, 100, 100); t.needsUpdate = true; };
  img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="${trait}" color="${trait}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${tracesIcone(nom)}</svg>`)}`;
  return t;
}
function trophee() {
  const g = new THREE.Group(), or = std('#FFC531', 0.24, { metalness: 0.85 });
  const pr = [[0.02, 0], [0.62, 0], [0.62, 0.14], [0.2, 0.28], [0.13, 0.6], [0.3, 0.82], [0.62, 1.15], [0.74, 1.75], [0.66, 1.75], [0.52, 1.2], [0.02, 0.95]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(maille(new THREE.LatheGeometry(pr, 40), or)); [-1, 1].forEach((s) => g.add(maille(geo.tore(0.2, Math.PI * 1.15, 26), or, { p: [s * 0.72, 1.42, 0], r: [0, 0, s > 0 ? -1.75 : 1.4], s: 0.33 })));
  g.add(maille(relief(etoile(5, 0.24, 0.11), 0.06, 0.02), std('#FDFDFF', 0.3), { p: [0, 1.38, 0.68], r: [-0.18, 0, 0] }));
  ['#EE3E32', '#3358F4', '#A3D92B'].forEach((c, i) => { const q = new THREE.Group(); q.add(maille(geo.cyl(1, 1, 6), brillant(c), { p: [0, 0.5, 0], s: [0.1, 1.1, 0.1] }), maille(geo.cone(12), std('#EFC58F'), { p: [0, 1.17, 0], s: [0.1, 0.25, 0.1] }), maille(geo.cone(8), std(c), { p: [0, 1.27, 0], s: [0.035, 0.09, 0.035] })); q.position.set((i - 1) * 0.25, 1.25, 0); q.rotation.z = -(i - 1) * 0.3; g.add(q); });
  return g;
}

export class Monde {
  constructor(canvas, calque) {
    this.canvas = canvas; this.calque = calque; this.rendu = creerRendu(canvas, { alpha: false, ratio: 1.5 }); this.ratio = Math.min(1.5, devicePixelRatio || 1);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#0A5D50'); this.scene.fog = new THREE.Fog('#0A5D50', 60, 120);
    this.lum = eclairer(this.scene, this.rendu, { taille: 14, carte: 2048 }); this.lum.shadow.camera.far = 60;
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.5, 300);
    this.vise = { c: new THREE.Vector3(), l: 10, h: 6, tang: 0.4, lacet: 0, g: 0, d: 0, hb: 0, b: 0 }; this.etat = null;
    this.anims = new Set(); this.persos = new Map(); this.labels = new Map(); this.lieu = null; this.t = 0; this.lent = 0;
    this.tapis(); this.gScene = new THREE.Group(); this.gScene.position.copy(SCENE); this.gPlateau = new THREE.Group(); this.gPodium = new THREE.Group(); this.gPodium.position.copy(PODIUM);
    this.acteurs = new THREE.Group(); this.gScene.add(this.acteurs); this.decorScene(); this.scene.add(this.gScene, this.gPlateau, this.gPodium);
    this.crayon = new Crayon(); this.pions = new Map();
    let avant = performance.now();
    const boucle = (t) => { requestAnimationFrame(boucle); const dt = Math.max(0, Math.min(0.05, (t - avant) / 1000)), brut = t - avant; avant = t; if (this.cache) return; this.mesurer(brut); this.image(dt); };
    requestAnimationFrame(boucle);
  }
  // Machine lente : on baisse d'abord la finesse, puis on coupe les ombres.
  mesurer(ms) {
    if (document.hidden || this.lieu === null || this.qualiteFixe) return;
    this.lent = this.lent * 0.98 + (ms > 34 ? 1 : 0) * 0.02;
    if (this.lent > 0.6 && this.t > 6) { this.lent = 0; if (this.ratio > 0.8) this.ratio = Math.max(0.8, this.ratio * 0.75); else if (this.rendu.shadowMap.enabled) this.ombres(false); this.w = 0; }
  }
  ombres(oui) { this.rendu.shadowMap.enabled = oui; this.lum.castShadow = oui; this.scene.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.needsUpdate = true; }); }); }
  qualite(q) { this.qualiteFixe = q !== 'auto'; const l = q === 'legere'; this.ratio = l ? 0.8 : Math.min(1.5, devicePixelRatio || 1); if (this.rendu.shadowMap.enabled === l) this.ombres(!l); this.w = 0; }

  // ---------- animations ----------
  anim(d, f, retard = 0) { return new Promise((fin) => { let t = -retard; this.anims.add((dt, moi) => { t += dt; if (t < 0) return; const k = Math.min(1, t / d); f(k, dt); if (k >= 1) { this.anims.delete(moi); fin(); } }); }); }
  image(dt) {
    this.t += dt; if (this.lieu === null) return;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.rendu.setPixelRatio(this.ratio); this.rendu.setSize(w, h, false); }
    for (const a of [...this.anims]) a(dt, a);
    for (const p of [...this.persos.values()].map((x) => x.perso).concat(this.crayon, this.figurants || [])) { let o = p.objet, vu = !!o.parent; while (o && vu) { vu = o.visible; if (o === this.scene) break; o = o.parent; } if (vu && o) p.tic(dt); }
    this.cadrer(dt); this.rendu.render(this.scene, this.cam); this.poserLabels();
  }
  cadrer(dt) {
    const v = this.vise, asp = this.w / this.h, tf = Math.tan((15 * Math.PI) / 180), lw = Math.max(0.15, 1 - v.g - v.d), lh = Math.max(0.15, 1 - v.hb - v.b);
    const but = { x: v.c.x, y: v.c.y, z: v.c.z, r: Math.max(v.l / 2 / (tf * asp * lw), v.h / 2 / (tf * lh)), tang: v.tang, lacet: v.lacet, ox: (-(v.g - v.d) / 2), oy: (-(v.hb - v.b) / 2) };
    if (!this.etat || this.couper || calme()) { this.etat = { ...but }; this.couper = false; } else { const k = 1 - Math.exp(-dt * (v.vit || 3)); for (const q in but) this.etat[q] += (but[q] - this.etat[q]) * k; }
    const e = this.etat, bal = calme() ? 0 : 0.012, la = e.lacet + Math.sin(this.t * 0.3) * bal, c = new THREE.Vector3(e.x, e.y, e.z);
    this.cam.position.set(c.x + Math.sin(la) * Math.cos(e.tang) * e.r, c.y + Math.sin(e.tang) * e.r, c.z + Math.cos(la) * Math.cos(e.tang) * e.r);
    this.cam.aspect = asp; this.cam.setViewOffset(this.w, this.h, e.ox * this.w, e.oy * this.h, this.w, this.h); this.cam.lookAt(c); this.cam.updateProjectionMatrix();
    this.lum.target.position.copy(c); this.lum.position.set(c.x + 6, c.y + 15, c.z + 9);
  }
  viser(o, sec = false) { Object.assign(this.vise, { g: 0, d: 0, hb: 0, b: 0, lacet: 0, vit: 3 }, o); if (sec) this.couper = true; }
  // Étiquettes HTML accrochées à un objet 3D
  label(id, el, obj, dy = 0) { this.oter(id); if (!el) return; this.calque.append(el); this.labels.set(id, { el, obj, dy }); }
  oter(id) { const l = this.labels.get(id); if (l) { l.el.remove(); this.labels.delete(id); } }
  oterLabels(debut = '') { for (const id of [...this.labels.keys()]) if (id.startsWith(debut)) this.oter(id); }
  poserLabels() {
    const v = new THREE.Vector3();
    for (const { el, obj, dy } of this.labels.values()) { obj.getWorldPosition(v); v.y += dy; v.project(this.cam); el.style.transform = `translate(${(((v.x + 1) / 2) * this.w).toFixed(1)}px, ${(((1 - v.y) / 2) * this.h).toFixed(1)}px)`; }
  }
  montrerLieu(lieu) { this.lieu = lieu; this.decorGauche.visible = true; this.gScene.visible = lieu === 'scene'; this.gPlateau.visible = lieu === 'plateau'; this.gPodium.visible = lieu === 'podium'; this.canvas.style.visibility = lieu ? '' : 'hidden'; }

  // ---------- décor ----------
  tapis() {
    const t = toileTexture(512, 512, (c, w) => { c.fillStyle = '#0F7A69'; c.fillRect(0, 0, w, w); c.strokeStyle = '#1D8976'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { const x = (i * w) / 5; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, w); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); } c.strokeStyle = '#3BA08D'; c.lineWidth = 5; c.strokeRect(0, 0, w, w); }, { repete: [80, 80] });
    t.anisotropy = 8; const s = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std('#fff', 0.92, { map: t })); s.rotation.x = -Math.PI / 2; s.position.z = 100; s.receiveShadow = true; this.scene.add(s);
  }
  poser(g, l) { for (const [o, x, z, r = 0, e = 1] of l) { o.position.x = x; o.position.z = z; o.rotation.y = r; o.scale.setScalar(e); g.add(o); o.traverse((q) => { if (q.isMesh && !q.receiveShadow && q.material.type === 'MeshStandardMaterial') q.receiveShadow = true; }); souder(o); } }
  decorScene() {
    const g = new THREE.Group(), gg = (this.decorGauche = new THREE.Group()); this.gScene.add(g, gg);
    this.poser(gg, [[flaque('#FF7DA8', 2.2), -9, -7], [crayonCouche('#EE3E32', 9), -12, -9, 0.5], [pot('#FF7DA8'), -8.2, -9.5, 0, 1.4], [gommeBloc(), -13.5, -4.5, 0.6, 1.1], [boulette(0.6), -11, -2.5, 1]]);
    this.poser(g, [[flaque('#FFC31F', 1.6), 10.5, -8], [flaque('#1FC4E8', 1.4), 13, -3.5], [crayonCouche('#3358F4', 9), 12, -11, -0.35], [pot('#FFC31F'), 8.6, -10, 0, 1.5], [pot('#1FC4E8'), 11.4, -7, 0, 1.2], [regle(), 3, -13, 0.06, 1.3], [scotch(), 15.5, -6, 0, 1.3], [pinceauCouche('#8B42E3'), -3, -10.5, 0.2]]);
  }
  decorPlateau(P) {
    const bz = P.prof / 2 + 3.2, bx = LARGE / 2 + 4.6, s = P.sens;
    this.poser(this.gPlateau, [[flaque('#FF7DA8', 1.8), -bx - 1.5, bz - 1], [flaque('#FFC31F', 1.6), bx + 1.8, 1], [flaque('#8B42E3', 1.2), -bx - 2.6, -bz + 2.4], [crayonCouche('#EE3E32', 8), -s * 1.5, -bz - 1.4, 0.05], [crayonCouche('#3358F4', 7), 5.5, bz + 1.4, -0.1], [crayonCouche('#A3D92B', 6), -6, bz + 2.1, 0.12], [pot('#FF7DA8'), -bx - 1.2, bz - 0.6, 0, 1.1], [pot('#FFC31F'), bx + 1.4, 1.4, 0, 1.2], [pot('#1FC4E8'), bx + 1.8, -2.2, 0, 1], [gommeBloc(), bx + 0.8, bz - 0.4, 0.7, 1], [regle(), -bx - 0.7, -0.6, Math.PI / 2 + 0.06, 1], [scotch(), bx + 2.6, bz - 3.4, 0, 1], [boulette(0.5), -bx + 0.6, bz + 0.9, 1], [boulette(0.42), bx - 1.2, bz + 1.1, 2], [pinceauCouche('#FFC31F', 5), bx + 1.4, -bz + 1.6, 1.2]]);
  }

  // ---------- personnages ----------
  perso(pid, fiche) {
    const cle = JSON.stringify(fiche), a = this.persos.get(pid);
    if (a && a.cle === cle) return a.perso;
    const p = new Perso(fiche); p.pid = pid;
    if (a) { p.objet.position.copy(a.perso.objet.position); p.objet.rotation.copy(a.perso.objet.rotation); p.objet.scale.copy(a.perso.objet.scale); a.perso.objet.parent?.add(p.objet); for (const l of this.labels.values()) if (l.obj === a.perso.objet) l.obj = p.objet; a.perso.detruire(); p.def.choc(1); }
    this.persos.set(pid, { perso: p, cle }); return p;
  }
  oublier(pid) { const a = this.persos.get(pid); if (a) { a.perso.detruire(); this.persos.delete(pid); this.oter('j' + pid); } }
  // Arrivée en chute libre avec écrasement
  tomber(p, h = 7, retard = 0, son = 'atterrit') {
    const y = p.objet.position.y, mvt = (p.mvt = (p.mvt || 0) + 1); p.objet.position.y = y + h; p.objet.visible = false; p.def.etire.cible = 1.35; p.pose = { gA: 2.6, gP: 0.3, dA: 2.6, dP: 0.3 };
    return this.anim(0.5, (k) => { if (p.mvt !== mvt) return; p.objet.visible = true; p.objet.position.y = y + h * (1 - k * k); p.def.etire.cible = 1.35; if (k >= 1) { p.pose = null; p.def.etire.cible = 1; p.def.choc(1.7); if (son) jouer(son); } }, retard);
  }
  vider() { for (const c of [...this.acteurs.children]) this.acteurs.remove(c); (this.figurants || []).forEach((f) => f.detruire()); this.figurants = null; this.oterLabels(); }

  // ---------- écran titre ----------
  accueil() {
    this.vider(); this.montrerLieu('scene'); this.decorGauche.visible = false; const A = this.acteurs, c = this.crayon;
    c.objet.position.set(0, 0, 0.6); c.objet.scale.setScalar(1.28); c.objet.rotation.y = -0.12; A.add(c.objet);
    const places = [[-3.1, -0.9, 0.35], [3.2, -0.7, -0.35], [-5.2, -3, 0.45], [5.4, -2.8, -0.45], [-2.1, -3.4, 0.15], [2.4, -3.6, -0.15]], styles = [1, 0, 7, 5, 9, 2];
    this.figurants = places.map(([x, z, r], i) => { const p = new Perso(STYLES[styles[i]].a); p.objet.position.set(x, 0, z); p.objet.rotation.y = r; A.add(p.objet); this.tomber(p, 9, 0.5 + i * 0.16, null); return p; });
    this.viser({ c: SCENE.clone().add(new THREE.Vector3(0, 1.7, -1)), l: 12.6, h: 6.6, tang: 0.2, lacet: 0, g: innerWidth / innerHeight < 1.5 ? 0.42 : 0.36, d: 0.01, b: 0.04, hb: 0.08 }, true);
    const vie = () => { if (this.figurants?.[0]?.objet.parent !== A) return; const p = this.figurants[Math.floor(Math.random() * 6)]; [() => p.sauter(), () => p.coucou(), () => p.pirouette(), () => p.danser(2), () => p.surprise(), () => p.rigoler()][Math.floor(Math.random() * 6)](); this.anim(alea(0.8, 2), () => {}).then(vie); };
    this.anim(2.5, () => {}).then(vie);
  }

  // Le crayon seul en scène, à gauche, pour le tutoriel
  lecon() {
    this.vider(); this.montrerLieu('scene'); this.decorGauche.visible = false; const c = this.crayon; c.objet.position.set(0, 0, 0); c.objet.rotation.y = 0.22; c.objet.scale.setScalar(1.3); c.def.choc(1.6); this.acteurs.add(c.objet);
    this.viser({ c: SCENE.clone().add(new THREE.Vector3(0, 2.0, 0)), l: 5.4, h: 6.4, tang: 0.16, d: 0.58, b: 0.06, hb: 0.1 }, true);
  }

  // ---------- salon ----------
  salon(equipes, etiquette) {
    if (this.salonVu !== true) { this.vider(); this.montrerLieu('scene'); this.salonVu = true; this.ronds = new Map(); }
    const n = equipes.length, cols = n <= 4 ? 2 : 3, rangs = Math.ceil(n / cols), max = Math.max(2, ...equipes.map((q) => q.membres.length)), parRang = max <= 4 ? 2 : 3, lc = parRang * 1.95 + 0.7, pc = Math.max(2, Math.ceil(max / parRang)) * 1.9 + 0.7;
    for (const id of [...this.ronds.keys()]) if (id >= n) { jeter(this.ronds.get(id)); this.ronds.delete(id); this.oter('e' + id); }
    const vus = new Set();
    equipes.forEach((q, i) => {
      const x = ((i % cols) - (Math.min(cols, n - Math.floor(i / cols) * cols) - 1) / 2) * (lc + 0.7), z = -(rangs - 1 - Math.floor(i / cols)) * (pc + 1.5) + ((rangs - 1) * pc) / 2;
      let r = this.ronds.get(q.id);
      if (!r) { r = new THREE.Group(); const m = new THREE.Mesh(geo.bloc(1, 1, 1, 0.12), brillant(EQUIPES[q.id].couleur, { roughness: 0.7, clearcoat: 0.1 })); m.scale.set(1, 0.16, 1); m.receiveShadow = m.castShadow = true; r.add(m); r.plaque = m; r.ancre = new THREE.Group(); r.add(r.ancre); this.acteurs.add(r); this.ronds.set(q.id, r); }
      r.position.set(x, 0, z); r.plaque.scale.set(lc, 0.16, pc); r.ancre.position.set(0, 0, pc / 2 + 0.2);
      const el = etiquette.equipe(q); this.label('e' + q.id, el, r.ancre, 0);
      q.membres.forEach((j, k) => {
        vus.add(j.id); const neuf = !this.persos.has(j.id), p = this.perso(j.id, j.avatar), rg = Math.floor(k / parRang), dans = Math.min(parRang, q.membres.length - rg * parRang);
        const nb = Math.ceil(q.membres.length / parRang), px = x + ((k % parRang) - (dans - 1) / 2) * 1.95, pz = z + ((nb - 1) / 2 - rg) * 1.9;
        const d0 = p.objet.position.clone(), but = new THREE.Vector3(px, 0.08, pz); p.objet.scale.setScalar(0.92); p.objet.rotation.y = -px * 0.03;
        const deja = p.objet.parent === this.acteurs; this.acteurs.add(p.objet);
        if (neuf || !deja) { p.objet.position.copy(but); this.tomber(p, 8, neuf ? 0 : k * 0.08); } else if (d0.distanceTo(but) > 0.1) { const mvt = (p.mvt = (p.mvt || 0) + 1); p.sauter({ d: 0.42 }); this.anim(0.42, (u) => { if (p.mvt === mvt) p.objet.position.lerpVectors(d0, but, lisse(u)); }, 0.17); }
        this.label('j' + j.id, etiquette.joueur(j), p.objet, p.hauteur * 0.92 + 0.42);
      });
    });
    for (const pid of [...this.persos.keys()]) if (!vus.has(pid)) this.oublier(pid);
    const Lt = cols * (lc + 0.7), Pt = rangs * (pc + 1.5);
    this.viser({ c: SCENE.clone().add(new THREE.Vector3(0, 1.0, (rangs - 1) * -0.4)), l: Math.max(9, Lt + 0.3), h: Math.max(6, Pt * 0.68 + 2.2), tang: 0.62, g: 0.25, d: 0.27, hb: 0.12, b: 0.03 });
  }
  emote(pid, quoi) { const p = this.persos.get(pid)?.perso; if (!p) return; ({ saut: () => { p.sauter({ h: 1.1 }); jouer('saut'); }, coucou: () => p.coucou(), tourne: () => { p.pirouette(); jouer('sifflet'); }, danse: () => p.danser(2.6), rire: () => { p.rigoler(); jouer('rire'); }, surprise: () => { p.surprise(); jouer('oh'); } }[quoi] || (() => p.sauter()))(); }

  // ---------- plateau ----------
  batirPlateau(cases) {
    const cle = cases.join(); if (this.clePlateau === cle) return; this.clePlateau = cle;
    for (const c of [...this.gPlateau.children]) { if (c === this.crayon.objet || [...this.pions.values()].some((p) => p.g === c)) { this.gPlateau.remove(c); continue; } jeter(c); }
    const P = (this.P = chemin(cases.length - 1)), G = this.gPlateau, cote = Math.min(2.15, P.pas * 0.8); this.cote = cote;
    const r = new THREE.Mesh(route(P.pts, cote * 0.68), std('#FDFDFF', 0.95)); r.receiveShadow = true; G.add(r);
    this.tuiles = []; const M = new THREE.Object3D();
    for (const [type, d] of Object.entries(TYPES)) {
      const ici = cases.map((t, i) => (t === type ? i : -1)).filter((i) => i >= 0); if (!ici.length) continue;
      const bloc = new THREE.InstancedMesh(geo.bloc(1, 0.32, 1, 0.09), brillant(d.c), ici.length); bloc.castShadow = bloc.receiveShadow = true;
      const pl = new THREE.PlaneGeometry(0.74, 0.74); pl.rotateX(-Math.PI / 2);
      const dec = new THREE.InstancedMesh(pl, std('#fff', 0.6, { map: decalque(d.i, d.clair ? '#FFFFFF' : '#24222E'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), ici.length); dec.receiveShadow = true;
      ici.forEach((i, k) => { this.tuiles[i] = { bloc, dec, k, rot: P.cases[i].a + Math.sin(i * 7.3) * 0.07, e: i === cases.length - 1 ? 1.25 : 1 }; });
      G.add(bloc, dec);
    }
    this.poseTuile = (i, dy = 0, ey = 1) => { const u = this.tuiles[i], p = P.cases[i].p; M.position.set(p.x, 0.17 * ey + dy, p.z); M.rotation.set(0, u.rot, 0); M.scale.set(cote * u.e * (2 - ey) ** 0.5, ey, cote * u.e * (2 - ey) ** 0.5); M.updateMatrix(); u.bloc.setMatrixAt(u.k, M.matrix); M.position.y = 0.335 * ey + dy + 0.004; M.rotation.y = 0; M.scale.y = 1; M.updateMatrix(); u.dec.setMatrixAt(u.k, M.matrix); u.bloc.instanceMatrix.needsUpdate = u.dec.instanceMatrix.needsUpdate = true; };
    this.tuiles.forEach((_, i) => this.poseTuile(i)); this.tuiles.forEach((u) => { u.bloc.frustumCulled = u.dec.frustumCulled = false; });
    const fin = P.cases[P.cases.length - 1].p; this.troph = trophee(); this.troph.position.set(fin.x + P.sens * 2.0, 0.3, fin.z - 0.4); this.troph.scale.setScalar(1.25); G.add(this.troph, maille(geo.cyl(1, 1.15), brillant('#8B42E3'), { p: [fin.x + P.sens * 2.0, 0.15, fin.z - 0.4], s: [1.05, 0.3, 1.05] }));
    this.decorPlateau(P); this.montrerPlateauNeuf = true;
  }
  rebondCase(i) { if (!this.tuiles?.[i]) return; this.anim(0.5, (k) => { const e = Math.exp(-5 * k) * Math.cos(k * 16); this.poseTuile(i, 0, 1 - 0.55 * e * (1 - k)); }); }
  // Place les pions : chaque équipe est représentée par son artiste du moment
  placerPions(equipes) {
    const vus = new Set();
    for (const q of equipes) {
      vus.add(q.id); let p = this.pions.get(q.id);
      if (!p) { p = { g: new THREE.Group(), id: q.id }; const m = brillant(EQUIPES[q.id].couleur); p.g.add(maille(geo.cyl(1, 1.08), m, { p: [0, 0.09, 0], s: [0.62, 0.18, 0.62] }), maille(geo.tore(0.12), std('#FDFDFF', 0.4), { p: [0, 0.17, 0], r: [Math.PI / 2, 0, 0], s: 0.56 })); this.pions.set(q.id, p); }
      this.gPlateau.add(p.g);
      if (q.pid) { const a = this.perso(q.pid, q.fiche); if (p.perso !== a) { if (p.perso && p.perso.objet.parent === p.g) p.g.remove(p.perso.objet); p.perso = a; a.def.choc(1); } a.mvt = (a.mvt || 0) + 1; a.def.etire.cible = 1; a.objet.position.set(0, 0.16, 0); a.objet.rotation.set(0, 0, 0); a.objet.scale.setScalar(0.62); a.objet.visible = true; a.pose = null; p.g.add(a.objet); }
      p.case = q.score;
    }
    for (const [id, p] of this.pions) if (!vus.has(id)) { this.gPlateau.remove(p.g); this.pions.delete(id); }
    this.ranger(true);
  }
  // Plusieurs pions sur une case se serrent
  places() {
    const par = new Map(), n = this.P.cases.length - 1; for (const p of this.pions.values()) { const c = Math.min(n, p.case); if (!par.has(c)) par.set(c, []); par.get(c).push(p); }
    const r = new Map(); for (const [c, l] of par) l.forEach((p, i) => { const b = this.P.cases[c].p, k = l.length, a = (i / k) * Math.PI * 2 + 0.6, d = k === 1 ? 0 : k < 4 ? 0.55 : 0.8; r.set(p, new THREE.Vector3(b.x + Math.cos(a) * d * 1.15, 0.33, b.z + Math.sin(a) * d)); }); return r;
  }
  ranger(sec = false) { for (const [p, but] of this.places()) { const de = p.g.position.clone(); if (sec) p.g.position.copy(but); else if (de.distanceTo(but) > 0.05) this.anim(0.3, (k) => { p.g.position.lerpVectors(de, but, lisse(k)); p.g.position.y = 0.33 + 0.5 * 4 * k * (1 - k); }); } }
  plateau({ droite = 0.29, bas = 0.15 } = {}, sec = true) {
    this.salonVu = false; this.vider(); this.montrerLieu('plateau'); const P = this.P, c = this.crayon;
    c.objet.position.set(-P.sens * 6.3, 0, -P.prof / 2 - 2.7); c.objet.rotation.y = P.sens * 0.25; c.objet.scale.setScalar(1.05); this.gPlateau.add(c.objet);
    this.cadrePlateau = { c: new THREE.Vector3(0, 0.4, -0.9), l: LARGE + 8.4, h: (P.prof + 7) * 0.86 + 1.4, tang: 0.92, g: 0.01, d: droite, hb: 0.05, b: bas };
    this.viser(this.cadrePlateau, sec);
  }
  recadrer(droite = 0.29) { if (this.cadrePlateau) { this.cadrePlateau.d = droite; this.viser(this.cadrePlateau); } }
  async sauterVers(p, i, { grand = false } = {}) {
    const n = this.P.cases.length - 1, b = this.P.cases[Math.min(n, i)].p, de = p.g.position.clone(), but = new THREE.Vector3(b.x, 0.33, b.z), d = grand ? 0.75 : 0.34, H = grand ? 3.4 : 1.05, f = p.perso?.def;
    if (f) { f.etire.cible = 0.62; } await this.anim(grand ? 0.3 : 0.09, () => {});
    jouer(grand ? 'tremplin' : 'saut'); if (f) { f.etire.cible = grand ? 1.45 : 1.24; f.elan(0.8); } if (p.perso) p.perso.pose = { gA: 2.4, gP: 0.7, dA: 2.4, dP: 0.7 };
    await this.anim(d, (k) => { p.g.position.lerpVectors(de, but, k); p.g.position.y = 0.33 + H * 4 * k * (1 - k); if (grand) p.g.rotation.y = lisse(k) * Math.PI * 4; this.vise.c.lerpVectors(this.cadrePlateau.c, but, 0.32); });
    p.g.rotation.y = 0; if (f) { f.etire.cible = 1; f.choc(grand ? 2.2 : 1.25); } if (p.perso) p.perso.pose = null; jouer('atterrit'); this.rebondCase(Math.min(n, i));
  }
  // Avance case par case, avec ralentissement avant l'arrivée
  async avancer(dep) {
    const p = this.pions.get(dep.equipe); if (!p || !this.P) return; const n = this.P.cases.length - 1;
    if (calme()) { p.case = dep.vers; this.ranger(true); return; }
    this.viser({ ...this.cadrePlateau, c: this.cadrePlateau.c.clone(), l: this.cadrePlateau.l * 0.74, h: this.cadrePlateau.h * 0.74 });
    await attendre(0.35);
    for (let i = dep.de + 1; i <= Math.min(n, dep.de + dep.pas); i++) { await this.sauterVers(p, i); await attendre(0.05); }
    if (dep.saut) { await attendre(0.25); await this.sauterVers(p, dep.vers, { grand: true }); }
    p.case = dep.vers; this.ranger(); if (dep.vers >= n) { p.perso?.danser(3); this.troph && this.anim(1.4, (k) => { this.troph.rotation.y = lisse(k) * Math.PI * 4; this.troph.position.y = 0.3 + 1.2 * 4 * k * (1 - k); }); jouer('youpi'); }
    await attendre(0.55); this.viser(this.cadrePlateau);
  }

  // ---------- pendant le dessin : l'artiste dans son coin ----------
  artiste(pid, fiche) {
    this.salonVu = false; this.vider(); this.montrerLieu('scene'); const p = this.perso(pid, fiche); p.objet.position.set(0, 0, 0); p.objet.rotation.set(0, 0.3, 0); p.objet.scale.setScalar(1); p.objet.visible = true; p.pose = null; this.acteurs.add(p.objet); this.tomber(p, 6, 0.1, null);
    this.viser({ c: SCENE.clone().add(new THREE.Vector3(0, 1.35, 0)), l: 4.4, h: 7.2, tang: 0.2, g: 0.0, d: 0.74, b: 0.0, hb: 0.3 }, true);
  }
  // L'équipe entière fait la fête sous le mot trouvé, ou l'artiste fait la moue
  fete(joueurs, gagne, { haut = 0.56 } = {}) {
    this.salonVu = false; this.vider(); this.montrerLieu('scene'); const n = joueurs.length;
    joueurs.forEach((j, i) => { const p = this.perso(j.id, j.avatar); p.objet.position.set((i - (n - 1) / 2) * 2.2, 0, Math.abs(i - (n - 1) / 2) * -0.35); p.objet.rotation.set(0, -(i - (n - 1) / 2) * 0.07, 0); p.objet.scale.setScalar(1); p.objet.visible = true; p.pose = null; this.acteurs.add(p.objet); if (gagne) this.tomber(p, 6, i * 0.09); else { p.mvt = (p.mvt || 0) + 1; p.triste(60); } });
    if (gagne) { let k = 0; const suite = () => { if (this.lieu !== 'scene' || !joueurs.some((j) => this.persos.get(j.id)?.perso.objet.parent === this.acteurs) || k++ > 14) return; joueurs.forEach((j) => { const p = this.persos.get(j.id)?.perso; if (p && Math.random() < 0.7) p.feter(); }); this.anim(1.5, () => {}).then(suite); }; this.anim(1.0, () => {}).then(suite); } else joueurs.forEach((j) => { const p = this.persos.get(j.id).perso; p.danseFin = 0; });
    this.viser({ c: SCENE.clone().add(new THREE.Vector3(0, 1.3, 0)), l: Math.max(7, n * 2.3 + 1.5), h: 3.9, tang: 0.16, hb: haut, b: 0.03 }, true);
  }
  reagir(pid, quoi) { const p = this.persos.get(pid)?.perso; if (p) p[quoi]?.(); }

  // ---------- podium ----------
  async podium(classement, { membres, etiquette, surRang }) {
    this.salonVu = false; this.vider(); this.montrerLieu('podium'); for (const c of [...this.gPodium.children]) { if (c === this.crayon.objet || c.pid) this.gPodium.remove(c); else jeter(c); }
    for (const { perso } of this.persos.values()) { perso.objet.removeFromParent(); perso.pose = null; perso.tristeFin = 0; }
    const G = this.gPodium, tous = classement.map((c) => ({ ...c, js: membres(c.equipe) })), hauts = tous.filter((c) => c.rang <= 3).slice(0, 3), autres = tous.filter((c) => !hauts.includes(c));
    const cols = (n) => (n <= 3 ? Math.max(1, n) : Math.ceil(n / 2)), lb = (c) => Math.max(3, cols(c.js.length) * 1.6 + 0.6), ordre = [hauts[1], hauts[0], hauts[2]].filter(Boolean), total = ordre.reduce((a, c) => a + lb(c) + 0.15, 0); let x = -total / 2;
    const HB = { 1: 2.5, 2: 1.6, 3: 0.95 };
    for (const c of ordre) {
      const l = lb(c), h = HB[c.rang], g = new THREE.Group(); c.x = x + l / 2; x += l + 0.15; c.h = h; c.g = g; g.position.set(c.x, -h - 0.5, 0);
      const eq = EQUIPES[c.equipe], b = new THREE.Mesh(geo.bloc(1, 1, 1, 0.045), brillant(eq.couleur)); b.scale.set(l, h, 4); b.position.y = h / 2; b.castShadow = b.receiveShadow = true;
      const num = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, map: toileTexture(256, 256, (q) => { q.fillStyle = eq.encre; q.font = '230px Bagel, sans-serif'; q.textAlign = 'center'; q.fillText(c.rang, 128, 208); }) })); num.position.set(0, h / 2, 2.02); num.scale.setScalar(Math.min(1, h * 0.75)); g.add(b, num); G.add(g);
      const ancre = new THREE.Group(); ancre.position.set(0, 0, 2.1); g.add(ancre); c.ancre = ancre;
    }
    const garnir = (c, px, py, pz, ec) => c.js.map((j, i) => { const k = cols(c.js.length), r = Math.floor(i / k), dans = Math.min(k, c.js.length - r * k), p = this.perso(j.id, j.avatar); p.objet.scale.setScalar(0.95); p.objet.rotation.set(0, 0, 0); p.objet.pid = j.id; p.objet.position.set(px + ((i % k) - (dans - 1) / 2) * ec, py, pz + (c.js.length > k ? (r ? 0.95 : -0.85) : 0.2)); return p; });
    autres.forEach((c, i) => { const s = i % 2 ? 1 : -1, d = total / 2 + 1.9 + Math.floor(i / 2) * 3.2; garnir(c, s * d, 0, 1.6 + Math.floor(i / 2), 1.35).forEach((p, k) => { G.add(p.objet); p.objet.rotation.y = -s * 0.4; this.tomber(p, 7, 0.2 + k * 0.1); }); c.ancre = new THREE.Group(); c.ancre.position.set(s * d, 0, 3.6); G.add(c.ancre); });
    const cr = this.crayon; cr.objet.position.set(-total / 2 - (autres.length ? 5.2 : 2.6), 0, 1.4); cr.objet.rotation.y = 0.35; cr.objet.scale.setScalar(1.1); G.add(cr.objet); if (autres.length > 1) cr.objet.position.set(-total / 2 - 1.2, 0, -3);
    this.poser(G, [[flaque('#FF7DA8', 2.4), -9, 6], [flaque('#FFC31F', 2), 9.5, 5.5], [crayonCouche('#3358F4', 9), 9, -6, -0.2], [crayonCouche('#EE3E32', 9), -9, -6.5, 0.25], [pot('#1FC4E8'), 12, -4, 0, 1.5], [pot('#A3D92B'), -12.5, -4, 0, 1.5], [regle(), 0, -8, 0.03, 1.5]]);
    const large = Math.max(13, total + 5.4 + (autres.length ? 5.5 : 0) + (autres.length > 2 ? 5 : 0)), cadre = { c: PODIUM.clone().add(new THREE.Vector3(0, 2.6, 0)), l: large, h: 7.4, tang: 0.2, hb: 0.17, b: 0.12 };
    this.viser(cadre, true);
    autres.forEach((c) => this.label('p' + c.equipe, etiquette(c), c.ancre, 0));
    await attendre(1.2);
    for (const rang of [3, 2, 1]) {
      const l = hauts.filter((c) => c.rang === rang); if (!l.length) continue;
      surRang?.(rang, 'avant'); jouer('roulement'); if (rang === 1) this.viser({ ...cadre, c: PODIUM.clone().add(new THREE.Vector3(l[0].x, 3.4, 0)), l: 8, h: 6, vit: 1.4 }); await attendre(rang === 1 ? 2.4 : 1.4);
      await Promise.all(l.map((c) => this.anim(0.7, (k) => { const e = 1 - Math.exp(-6 * k) * Math.cos(k * 11) * (1 - k); c.g.position.y = (-c.h - 0.5) * (1 - e); if (k >= 1) c.g.position.y = 0; })));
      l.forEach((c) => { garnir(c, c.x, c.h, 0, 1.55).forEach((p, k) => { G.add(p.objet); this.tomber(p, 7, k * 0.12); }); this.label('p' + c.equipe, etiquette(c), c.ancre, 0); });
      surRang?.(rang, 'apres'); await attendre(rang === 1 ? 0.9 : 1.1);
    }
    const g1 = hauts.filter((c) => c.rang === 1), t = trophee(); t.position.set(g1[0].x, 12, -1.6); t.scale.setScalar(1.15); G.add(t);
    this.anim(0.9, (k) => { t.position.y = g1[0].h + 2.45 + 8 * (1 - k) ** 2; }).then(() => { const y = t.position.y; const tourne = () => this.anim(4, (k) => { t.rotation.y = k * Math.PI * 2; t.position.y = y + 0.25 * Math.sin(k * Math.PI * 2); }).then(() => { if (this.lieu === 'podium' && t.parent) tourne(); }); tourne(); });
    this.viser({ ...cadre, vit: 1.2 }); cr.bravo();
    const vie = () => { if (this.lieu !== 'podium') return; tous.forEach((c) => c.js.forEach((j) => { const p = this.persos.get(j.id)?.perso; if (!p) return; if (c.rang === 1) { if (Math.random() < 0.8) p.feter(); } else if (Math.random() < 0.35) [() => p.coucou(), () => p.sauter(), () => p.danser(1.8)][Math.floor(Math.random() * 3)](); })); if (Math.random() < 0.3) cr.pirouette?.(); this.anim(1.7, () => {}).then(vie); }; vie();
  }
}
