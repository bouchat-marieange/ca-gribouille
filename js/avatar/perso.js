// Construit et anime un personnage à partir de sa fiche (voir catalogue.js).
import { THREE, geo, maille, fuseau, etoile, coeur, eclairForme, croixForme, relief, toileTexture, souder, jeter, lisse } from './outils.js';
import { Deformeur, Boudin, Ballant, Ressort } from './elastique.js';
import { PEAUX, TEINTES, valider } from './catalogue.js';

const FORMES = {
  haricot: { H: 1.85, A: 0.64, D: 0.92, m: 3.2, n: 2, k: -0.1 },
  boule: { H: 1.55, A: 0.86, D: 0.95, m: 2.15, n: 2, k: 0 },
  cube: { H: 1.5, A: 0.77, D: 0.88, m: 6, n: 4.5, k: 0 },
  poire: { H: 1.8, A: 0.78, D: 0.93, m: 2.7, n: 2, k: -0.3 },
  costaud: { H: 1.75, A: 0.72, D: 0.86, m: 3.4, n: 2.5, k: 0.28 },
  perche: { H: 2.3, A: 0.5, D: 0.95, m: 4.5, n: 2, k: 0 },
};
const JAMBE = 0.4;
const NOIR = '#24222E', BLANC = '#FFFFFF';
const arc = (t) => `hsl(${(((t % 1) + 1) % 1) * 360} 90% 58%)`;
const teinte = (i, t = 0) => (TEINTES[i] === 'arc' ? arc(t) : TEINTES[i]);
const nuance = (c, k) => { const x = new THREE.Color(c); const h = {}; x.getHSL(h); return '#' + x.setHSL(h.h, h.s, Math.min(0.97, Math.max(0.03, h.l * k))).getHexString(); };
const clair = (c) => { const x = new THREE.Color(c); return x.r * 0.3 + x.g * 0.55 + x.b * 0.15 > 0.42; };

// Volume du corps : une « super-ellipse » dont on connaît la surface en tout point.
class Volume {
  constructor(f) { Object.assign(this, f); }
  phiDe(y) { const t = Math.max(-1, Math.min(1, (2 * y) / this.H - 1)); return Math.asin(Math.sign(t) * Math.abs(t) ** (this.m / 2)); }
  yDe(phi) { const s = Math.sin(phi); return (this.H / 2) * (1 + Math.sign(s) * Math.abs(s) ** (2 / this.m)); }
  a(y) { const t = Math.max(-1, Math.min(1, (2 * y) / this.H - 1)); return this.A * Math.max(0, 1 - Math.abs(t) ** this.m) ** (1 / this.m) * (1 + this.k * t); }
  // u : tour du corps, 0.5 = devant, 0.25 = gauche de l'image, 0.75 = droite
  P(u, y, off = 0) {
    const th = Math.PI * 1.5 - u * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), a = this.a(y), e = 2 / this.n;
    return new THREE.Vector3((a + off) * Math.sign(c) * Math.abs(c) ** e, y, (a * this.D + off) * Math.sign(s) * Math.abs(s) ** e);
  }
  N(u, y) {
    const y1 = Math.max(0.001, y - 0.01), y2 = Math.min(this.H - 0.001, y + 0.01);
    const du = this.P(u + 0.004, y).sub(this.P(u - 0.004, y)), dv = this.P(u, y2).sub(this.P(u, y1));
    const n = du.cross(dv); return n.lengthSq() < 1e-12 ? new THREE.Vector3(0, y > this.H / 2 ? 1 : -1, 0) : n.normalize();
  }
  z(x, y, off = 0) { const a = this.a(y) + off, r = Math.min(0.995, Math.abs(x) / a); return (this.a(y) * this.D + off) * (1 - r ** this.n) ** (1 / this.n); }
  NF(x, y) { const e = 0.01; return new THREE.Vector3(-(this.z(x + e, y) - this.z(x - e, y)) / (2 * e), -(this.z(x, y + e) - this.z(x, y - e)) / (2 * e), 1).normalize(); }
  // Peau (ou vêtement) entre deux hauteurs ; bas/haut peuvent dépendre de u
  peau(bas, haut, off = 0, nu = 44, nv = 26, uvHauteur = false) {
    const f = (x, u) => (typeof x === 'function' ? x(u) : x), pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, p0 = this.phiDe(f(bas, u)), p1 = this.phiDe(f(haut, u)), y = this.yDe(p0 + ((p1 - p0) * j) / nv);
      const o = typeof off === 'function' ? off(u, j / nv) : off;
      const bout = Math.abs((2 * y) / this.H - 1) ** 8, p = this.P(u, y, o * Math.sqrt(Math.max(0, 1 - bout)));
      pos.push(p.x, p.y + o * bout * Math.sign(y - this.H / 2), p.z); uv.push(u, uvHauteur ? (y - f(bas, u)) / (f(haut, u) - f(bas, u)) : j / nv);
      if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const n = g.attributes.normal; // couture invisible dans le dos
    for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  // Décalcomanie qui épouse le visage, centrée sur (cx, cy)
  decal(cx, cy, w, h, off) {
    const nx = 18, ny = 12, pos = [], nor = [], uv = [], idx = [], z0 = this.z(cx, cy, off);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = cx + (i / nx - 0.5) * w, y = cy + (j / ny - 0.5) * h, n = this.NF(x, y);
      pos.push(x - cx, y - cy, this.z(x, y, off) - z0); nor.push(n.x, n.y, n.z); uv.push(i / nx, j / ny);
      if (i < nx && j < ny) { const q = j * (nx + 1) + i; idx.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.userData.centre = [cx, cy, z0]; return g;
  }
}

const MOTIFS = {
  rayures: (c, W) => { for (let i = 0; i < 2; i++) c.fillRect(0, i * W / 2, W, W / 4); },
  pois: (c, W) => { [[0.25, 0.25], [0.75, 0.75]].forEach(([x, y]) => { c.beginPath(); c.arc(x * W, y * W, W * 0.15, 0, 7); c.fill(); }); },
  damier: (c, W) => { c.fillRect(0, 0, W / 2, W / 2); c.fillRect(W / 2, W / 2, W / 2, W / 2); },
  leopard: (c, W, fond) => { [[0.2, 0.2, 0.3], [0.65, 0.12, 1.4], [0.45, 0.5, 2.2], [0.85, 0.6, 4], [0.15, 0.75, 5], [0.6, 0.85, 0.9]].forEach(([x, y, r]) => { c.save(); c.translate(x * W, y * W); c.rotate(r); c.scale(1.25, 1); c.beginPath(); c.arc(0, 0, W * 0.1, 0, 7); c.fill(); c.fillStyle = nuance(fond, 0.8); c.beginPath(); c.arc(W * 0.012, 0, W * 0.055, 0, 7); c.fill(); c.fillStyle = fond; c.fillRect(W * 0.03, -W * 0.03, W * 0.1, W * 0.05); c.restore(); }); },
  coeurs: (c, W) => { [[0.27, 0.3], [0.75, 0.78]].forEach(([x, y]) => { c.save(); c.translate(x * W, y * W); c.scale(W * 0.16, W * 0.16); c.beginPath(); c.moveTo(0, 0.95); c.bezierCurveTo(-0.35, 0.55, -1.1, 0.15, -1.05, -0.4); c.bezierCurveTo(-1, -0.95, -0.25, -1.02, 0, -0.45); c.bezierCurveTo(0.25, -1.02, 1, -0.95, 1.05, -0.4); c.bezierCurveTo(1.1, 0.15, 0.35, 0.55, 0, 0.95); c.fill(); c.restore(); }); },
  eclairs: (c, W) => { [[0.27, 0.3], [0.75, 0.78]].forEach(([x, y]) => { c.save(); c.translate(x * W, y * W); c.scale(W * 0.2, -W * 0.2); c.beginPath(); [[0.15, 1], [-0.55, -0.12], [-0.05, -0.12], [-0.25, -1], [0.6, 0.22], [0.08, 0.22], [0.42, 1]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.fill(); c.restore(); }); },
  camouflage: (c, W, fond, enc) => { const s = [[0.1, 0.2, 0.17], [0.55, 0.12, 0.13], [0.8, 0.45, 0.18], [0.3, 0.6, 0.2], [0.7, 0.85, 0.15]]; s.forEach(([x, y, r], i) => { c.fillStyle = i % 2 ? nuance(fond, 0.62) : enc; for (const [dx, dy, k] of [[0, 0, 1], [0.12, 0.05, 0.7], [-0.09, 0.07, 0.75]]) { c.beginPath(); c.ellipse((x + dx) * W, (y + dy) * W, r * k * W, r * k * 0.7 * W, i, 0, 7); c.fill(); } }); },
  vache: (c, W, f, enc) => MOTIFS.camouflage(c, W, enc, enc),
  galaxie: (c, W) => { const g = c.createLinearGradient(0, 0, W, W); g.addColorStop(0, '#1B1464'); g.addColorStop(0.5, '#6C2BD9'); g.addColorStop(1, '#1B1464'); c.fillStyle = g; c.fillRect(0, 0, W, W); for (let i = 0; i < 46; i++) { c.fillStyle = ['#fff', '#FFC31F', '#FF7DA8', '#7DEBFF'][i % 4]; c.beginPath(); c.arc((i * 73.7) % W, (i * 41.3 + (i % 7) * 19) % W, 1 + (i % 4) * 1.1, 0, 7); c.fill(); } },
};

export class Perso {
  constructor(fiche, { hd = true } = {}) {
    this.f = valider(fiche); this.hd = hd;
    this.objet = new THREE.Group();     // placé par le décor
    this.racine = new THREE.Group();    // sauts et pirouettes ; repère de la déformation
    this.corps = new THREE.Group(); this.corps.position.y = JAMBE;
    this.objet.add(this.racine); this.racine.add(this.corps);
    this.mats = new Map(); this.yeux = []; this.ballants = []; this.tics = []; this.programme = [];
    this.V = new Volume(FORMES[this.f.forme]);
    this.hauteur = this.V.H + JAMBE;
    this.peauC = PEAUX[this.f.peau];
    this.batirCorps(); this.batirMembres(); this.batirTenue(); this.batirVisage(); this.batirTete(); this.batirDos(); this.batirMain(); this.batirPieds();
    souder(this.racine);
    this.def = new Deformeur(this.racine, this.hauteur); this.def.habiller(this.racine);
    this.oeil = new Ressort(1, 260, 9); this.bouche = new Ressort(1, 260, 9); this.regardX = new Ressort(0, 120, 13); this.regardY = new Ressort(0, 120, 13);
    this.t = Math.random() * 20; this.clin = 1 + Math.random() * 3; this.vol = null; this.danseDebut = this.danseFin = 0; this.humeurTriste = 0; this.avantPos = null; this.vit = new THREE.Vector3();
    this.tic(0.001);
  }
  mat(c, { rug = 0.42, metal = 0, map = null, lum = 0, trans = false, alphaTest = 0, double = false, op = 1, cle = '' } = {}) {
    const k = [c, rug, metal, lum, trans, alphaTest, double, op, cle].join();
    if (this.mats.has(k)) return this.mats.get(k);
    const o = { color: map ? '#fff' : c, roughness: rug, metalness: metal, map, transparent: trans || op < 1, opacity: op, alphaTest, side: double ? THREE.DoubleSide : THREE.FrontSide };
    if (lum) { o.emissive = new THREE.Color(c); o.emissiveIntensity = lum; if (map) { o.emissive = new THREE.Color('#fff'); o.emissiveMap = map; } }
    const m = this.hd && !metal && !trans ? new THREE.MeshPhysicalMaterial({ ...o, clearcoat: 0.55, clearcoatRoughness: 0.35 }) : new THREE.MeshStandardMaterial(o);
    if (trans) { m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; }
    this.mats.set(k, m); return m;
  }
  get or() { return this.mat('#FFC031', { metal: 0.85, rug: 0.25 }); }
  get acier() { return this.mat('#C9CEDC', { metal: 0.85, rug: 0.3 }); }
  // Pose un objet sur la peau, axe Z vers l'extérieur
  surFace(o, x, y, off = 0) { const n = this.V.NF(x, y); o.position.set(x, y, this.V.z(x, y)).addScaledVector(n, off); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); this.corps.add(o); return o; }
  // Idem, axe Y vers l'extérieur, n'importe où sur le corps
  dresser(o, u, y, off = 0, parent = this.corps) { const n = this.V.N(u, y); o.position.copy(this.V.P(u, y)).addScaledVector(n, off); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); parent.add(o); return o; }
  decal(cx, cy, w, h, dessiner, off = 0.008, res = 256) {
    const g = this.V.decal(cx, cy, w, h, off);
    const map = toileTexture(res, Math.round((res * h) / w), (c, W, H) => { c.lineCap = c.lineJoin = 'round'; dessiner(c, W, H); });
    const m = maille(g, this.mat('#fff', { map, trans: true, cle: 'd' + this.mats.size, rug: 0.5 }), { p: g.userData.centre, ombre: false });
    m.renderOrder = 2; this.corps.add(m); return m;
  }

  batirCorps() {
    const { V, f, peauC } = this, enc = teinte(f.motifC, 0.95);
    let map = null, mapM = null;
    if (f.motif === 'degrade') { const d = (c, W, H) => { const g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0.1, enc); g.addColorStop(0.75, peauC); c.fillStyle = g; c.fillRect(0, 0, W, H); }; map = toileTexture(8, 128, d); }
    else if (MOTIFS[f.motif]) { const d = (c, W) => { c.fillStyle = peauC; c.fillRect(0, 0, W, W); c.fillStyle = enc; MOTIFS[f.motif](c, W, peauC, enc); }; map = toileTexture(256, 256, d, { repete: [4, 2] }); mapM = toileTexture(128, 128, d, { repete: [1, 1.5] }); }
    this.matPeau = this.mat(peauC, { map, cle: 'peau' });
    this.matMembre = mapM ? this.mat(peauC, { map: mapM, cle: 'membre' }) : this.mat(f.motif === 'degrade' ? enc : peauC);
    this.matExtremite = this.mat(f.motif === 'degrade' ? enc : peauC);
    this.corps.add(maille(V.peau(0, V.H), this.matPeau));
    if (f.motif === 'ventre') this.decal(0, V.H * 0.3, V.a(V.H * 0.3) * 1.35, V.H * 0.46, (c, W, H) => { c.fillStyle = enc; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.46, H * 0.47, 0, 0, 7); c.fill(); }, 0.006);
  }
  batirMembres() {
    const { V, f } = this;
    const manches = { mariniere: 1, perfecto: 1, smoking: 1, noel: 1, astronaute: 1, squelette: 1 };
    let mBras = this.matMembre;
    if (manches[f.tenue]) {
      const c = f.tenue === 'astronaute' ? '#F4F6FF' : f.tenue === 'noel' ? '#C4202E' : f.tenue === 'mariniere' ? BLANC : f.tenue === 'smoking' || f.tenue === 'perfecto' ? teinte(f.tenueC, 0.6) : NOIR;
      const enc = teinte(f.tenueC, 0.6);
      const deco = f.tenue === 'mariniere' ? (x, W, H) => { x.fillStyle = BLANC; x.fillRect(0, 0, W, H); x.fillStyle = enc === BLANC ? NOIR : enc; for (let i = 0; i < 5; i++) x.fillRect(0, (i + 0.2) * H / 5, W, H / 11); } : f.tenue === 'squelette' ? (x, W, H) => { x.fillStyle = NOIR; x.fillRect(0, 0, W, H); x.fillStyle = BLANC; x.fillRect(0, H * 0.12, W, H * 0.3); x.fillRect(0, H * 0.55, W, H * 0.3); } : null;
      mBras = deco ? this.mat('#fff', { map: toileTexture(32, 128, deco), cle: 'manche' }) : this.mat(c, { rug: f.tenue === 'perfecto' ? 0.25 : 0.6 });
    }
    const y = V.H * 0.38 , rb = 0.095;
    this.bras = [-1, 1].map((s) => {
      const b = new Boudin(mBras, { long: 0.62, r0: rb * 1.1, r1: rb });
      const att = new THREE.Group(); att.position.set(s * (V.a(y) - 0.04), y, 0); att.scale.x = s; att.add(b.groupe); // miroir : même sens d'angles à gauche et à droite
      b.main = new THREE.Group(); b.bout.add(b.main);
      b.main.add(maille(geo.boule(18), this.matExtremite, { p: [0, -0.09, 0], s: [0.15, 0.15, 0.13] }), maille(geo.boule(10), this.matExtremite, { p: [-0.1, -0.03, 0.06], s: [0.055, 0.08, 0.055] }));
      this.corps.add(att); return b;
    });
    this.brasG = this.bras[0]; this.brasD = this.bras[1];
    this.jambes = [-1, 1].map((s) => {
      const b = new Boudin(f.tenue === 'squelette' ? this.mat(NOIR) : this.matMembre, { long: JAMBE + 0.12, r0: 0.13, r1: 0.11, seg: 8 });
      const att = new THREE.Group(); att.position.set(s * V.A * 0.42, JAMBE + 0.17, 0); att.scale.x = s; att.add(b.groupe); b.pli.poser(0.001); b.pli.k = 160; b.pli.c = 10;
      this.racine.add(att); return b;
    });
  }

  // ---------- visage ----------
  batirVisage() {
    const { V, f } = this, H = V.H, yo = H * 0.655, w = V.a(yo), e = w * 0.4, r = Math.min(w * 0.27, 0.2);
    this.yo = yo; this.eo = e; this.ro = r;
    const oeil = (x, y, k, { blanc = BLANC, pup = 0.56, iris = null, sy = 1.14, paupiere = 0, fache = 0, louche = 0, fente = false } = {}) => {
      const g = new THREE.Group(); this.surFace(g, x, y, -k * 0.12);
      g.add(maille(geo.boule(24), this.mat(blanc, { rug: 0.15 }), { s: [k, k * sy, k * 0.5], ombre: false }));
      const regard = new THREE.Group(); g.add(regard); regard.position.set(louche, 0, 0);
      if (iris) regard.add(maille(geo.boule(20), this.mat(iris, { rug: 0.2 }), { p: [0, 0, k * 0.27], s: [k * 0.68, k * 0.7, k * 0.28], ombre: false }));
      regard.add(maille(geo.boule(20), this.mat(NOIR, { rug: 0.08 }), { p: [0, 0, k * 0.34], s: fente ? [k * 0.17, k * 0.72, k * 0.26] : [k * pup, k * pup * 1.1, k * 0.24], ombre: false }));
      regard.add(maille(geo.boule(10), this.mat(BLANC, { lum: 0.6 }), { p: [k * 0.2, k * 0.26, k * 0.53], s: k * 0.17, ombre: false }));
      if (paupiere || fache) {
        const p = new THREE.Group(); g.add(p);
        p.add(maille(geo.dome(22), this.mat(nuance(this.peauC, 0.82)), { s: [k * 1.09, k * sy * 1.09, k * 0.62], ombre: false }));
        p.rotation.set(paupiere ? 0.12 : -0.35, 0, fache); p.position.y = fache ? k * 0.36 : k * 0.02;
      }
      this.yeux.push({ g, regard, r: k, x0: louche }); return g;
    };
    const plat = (shape, c, k, lum = 0.25) => [-1, 1].forEach((s) => { const g = new THREE.Group(); this.surFace(g, s * e, yo, k * 0.12); const m = maille(relief(shape(), 0.28, 0.1), this.mat(c, { rug: 0.2, lum }), { s: k, ombre: false }); g.add(m); this.yeux.push({ g, regard: null, r: k }); });
    const Y = {
      ronds: () => [-1, 1].forEach((s) => oeil(s * e, yo, r)),
      mignons: () => [-1, 1].forEach((s) => { const g = new THREE.Group(); this.surFace(g, s * e * 1.12, yo - H * 0.02, -r * 0.08); g.add(maille(geo.boule(24), this.mat(NOIR, { rug: 0.05 }), { s: [r * 0.92, r * 1.2, r * 0.42], ombre: false }), maille(geo.boule(12), this.mat(BLANC, { lum: 0.7 }), { p: [r * 0.26, r * 0.45, r * 0.34], s: [r * 0.3, r * 0.34, r * 0.1], ombre: false }), maille(geo.boule(12), this.mat(BLANC, { lum: 0.7 }), { p: [-r * 0.26, -r * 0.4, r * 0.35], s: r * 0.14, ombre: false })); this.yeux.push({ g, regard: null, r }); }),
      endormis: () => [-1, 1].forEach((s) => oeil(s * e, yo, r, { paupiere: 1 })),
      cils: () => [-1, 1].forEach((s) => { const g = oeil(s * e, yo, r, { iris: '#1FA97C', pup: 0.4 }); for (let i = 0; i < 4; i++) { const a = 0.35 + i * 0.32; g.add(maille(fuseau([[Math.cos(a) * r * s, Math.sin(a) * r * 1.1, r * 0.15], [Math.cos(a) * r * 1.35 * s, Math.sin(a) * r * 1.5, r * 0.3], [Math.cos(a) * r * 1.65 * s, Math.sin(a) * r * 1.95, r * 0.2]], r * 0.075, r * 0.015, { seg: 6, cotes: 6 }), this.mat(NOIR), { ombre: false })); } }),
      coleres: () => [-1, 1].forEach((s) => oeil(s * e, yo, r, { fache: -s * 0.42 })),
      loucheur: () => { oeil(-e, yo + r * 0.15, r * 1.25, { pup: 0.36, louche: r * 0.42 }); oeil(e * 1.05, yo - r * 0.1, r * 0.85, { pup: 0.4, louche: -r * 0.3 }); },
      cyclope: () => oeil(0, yo, r * 1.75, { iris: '#2F9BF0', pup: 0.36, sy: 1.02 }),
      triple: () => { oeil(-e * 1.05, yo - r * 0.25, r * 0.82, { iris: '#E8212E', pup: 0.4 }); oeil(e * 1.05, yo - r * 0.25, r * 0.82, { iris: '#E8212E', pup: 0.4 }); oeil(0, yo + r * 0.85, r * 0.82, { iris: '#E8212E', pup: 0.4 }); },
      etoiles: () => plat(() => etoile(5, 1, 0.5), [5, 6].includes(f.peau) ? '#EE3E32' : '#FFC31F', r * 1.15),
      coeurs: () => plat(coeur, '#EE2A4E', r * 1.05),
      croix: () => plat(croixForme, NOIR, r * 0.95, 0),
      spirales: () => [-1, 1].forEach((s) => { const g = new THREE.Group(); this.surFace(g, s * e, yo, r * 0.05); const map = toileTexture(128, 128, (c) => { c.fillStyle = BLANC; c.fillRect(0, 0, 128, 128); c.strokeStyle = NOIR; c.lineWidth = 9; c.beginPath(); for (let a = 0; a < 19; a += 0.15) { const q = a * 3.4; c.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q); } c.stroke(); }); const d = maille(geo.cyl(1, 1, 32), this.mat(BLANC, { map, cle: 'spi' }), { s: [r * 1.15, r * 0.3, r * 1.15], r: [Math.PI / 2, 0, 0], ombre: false }); const p = new THREE.Group(); p.add(d); g.add(p); this.tics.push((t) => { p.rotation.z = -s * t * 4; }); this.yeux.push({ g, regard: null, r }); }),
      robot: () => { const g = new THREE.Group(); this.surFace(g, 0, yo, 0.01); g.add(maille(geo.bloc(1, 1, 1, 0.12), this.mat(NOIR, { rug: 0.2 }), { s: [w * 1.5, r * 2.1, 0.13] })); this.yeux.push({ g, regard: null, r, robot: true }); [-1, 1].forEach((s) => { const l = maille(geo.bloc(1, 1, 1, 0.12), this.mat('#3DF5C4', { lum: 1.6 }), { p: [s * e, 0, 0.07], s: [r * 1.1, r * 1.1, 0.04], ombre: false }); l.userData.libre = true; g.add(l); this.tics.push((t) => { l.scale.y = r * (Math.sin(t * 1.7 + 1) > 0.93 ? 0.15 : 1.1 - 0.25 * Math.max(0, Math.sin(t * 3))); }); }); },
      chat: () => [-1, 1].forEach((s) => oeil(s * e, yo, r, { blanc: '#C6F03A', fente: true, fache: -s * 0.3 })),
    };
    Y[f.yeux]();

    const yb = H * 0.475, wb = V.a(yb) * 0.95, hb = wb * 0.62;
    const lang = '#FF6B8B', gorge = '#6B1226';
    const ouverte = (c, W, H, { l = 0.36, h = 0.7, haut = 0.16 } = {}) => { c.beginPath(); c.moveTo(W * (0.5 - l), H * haut); c.quadraticCurveTo(W * 0.5, H * (haut + 0.1), W * (0.5 + l), H * haut); c.bezierCurveTo(W * (0.5 + l), H * (haut + h * 1.1), W * (0.5 - l), H * (haut + h * 1.1), W * (0.5 - l), H * haut); c.closePath(); c.fillStyle = gorge; c.fill(); c.save(); c.clip(); c.fillStyle = lang; c.beginPath(); c.ellipse(W * 0.5, H * (haut + h * 0.95), W * l * 0.62, H * h * 0.36, 0, 0, 7); c.fill(); };
    const bord = (c, W) => { c.restore(); c.lineWidth = W * 0.028; c.strokeStyle = NOIR; c.stroke(); };
    const arcB = (c, W, H, l = 0.3, y = 0.3, d = 0.42) => { c.beginPath(); c.moveTo(W * (0.5 - l), H * y); c.quadraticCurveTo(W / 2, H * (y + d), W * (0.5 + l), H * y); };
    const trait = (c, W, k = 0.045) => { c.lineWidth = W * k; c.strokeStyle = NOIR; c.stroke(); };
    const B = {
      sourire: (c, W, H) => { arcB(c, W, H); trait(c, W); },
      rire: (c, W, H) => { ouverte(c, W, H); c.fillStyle = BLANC; c.fillRect(0, H * 0.1, W, H * 0.24); bord(c, W); ouverte(c, W, H); c.fillStyle = BLANC; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.9, 0); c.lineTo(W * 0.9, H * 0.3); c.quadraticCurveTo(W * 0.5, H * 0.46, W * 0.1, H * 0.3); c.fill(); bord(c, W); },
      langue: (c, W, H) => { arcB(c, W, H, 0.32, 0.16, 0.3); trait(c, W); c.beginPath(); c.moveTo(W * 0.44, H * 0.3); c.bezierCurveTo(W * 0.42, H * 1.02, W * 0.74, H * 1.02, W * 0.7, H * 0.24); c.closePath(); c.fillStyle = lang; c.fill(); trait(c, W, 0.028); c.beginPath(); c.moveTo(W * 0.575, H * 0.36); c.lineTo(W * 0.58, H * 0.62); trait(c, W, 0.02); },
      chat: (c, W, H) => { c.beginPath(); c.moveTo(W * 0.22, H * 0.28); c.bezierCurveTo(W * 0.24, H * 0.66, W * 0.47, H * 0.66, W * 0.5, H * 0.28); c.bezierCurveTo(W * 0.53, H * 0.66, W * 0.76, H * 0.66, W * 0.78, H * 0.28); trait(c, W); },
      vampire: (c, W, H) => { arcB(c, W, H, 0.32, 0.22, 0.34); trait(c, W); c.fillStyle = BLANC; [0.33, 0.67].forEach((x) => { c.beginPath(); c.moveTo(W * (x - 0.06), H * 0.33); c.lineTo(W * x, H * 0.72); c.lineTo(W * (x + 0.06), H * 0.33); c.closePath(); c.fill(); trait(c, W, 0.022); }); },
      lapin: (c, W, H) => { arcB(c, W, H, 0.32, 0.2, 0.34); trait(c, W); c.fillStyle = BLANC; [0.42, 0.51].forEach((x) => { c.beginPath(); c.roundRect(W * x, H * 0.36, W * 0.085, H * 0.32, W * 0.02); c.fill(); trait(c, W, 0.022); }); },
      dorees: (c, W, H) => { ouverte(c, W, H, { h: 0.58 }); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFE98A'); g.addColorStop(0.5, '#FFB000'); g.addColorStop(1, '#FFE98A'); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.44); c.strokeStyle = '#8A5A00'; c.lineWidth = W * 0.012; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(W * (0.1 + i * 0.09), 0); c.lineTo(W * (0.1 + i * 0.09), H * 0.44); c.stroke(); } bord(c, W); ouverte(c, W, H, { h: 0.58 }); bord(c, W); },
      bisou: (c, W, H) => { c.fillStyle = '#E0123F'; c.beginPath(); c.moveTo(W * 0.3, H * 0.42); c.bezierCurveTo(W * 0.38, H * 0.12, W * 0.47, H * 0.14, W * 0.5, H * 0.26); c.bezierCurveTo(W * 0.53, H * 0.14, W * 0.62, H * 0.12, W * 0.7, H * 0.42); c.bezierCurveTo(W * 0.62, H * 0.82, W * 0.38, H * 0.82, W * 0.3, H * 0.42); c.fill(); c.beginPath(); c.moveTo(W * 0.33, H * 0.42); c.quadraticCurveTo(W / 2, H * 0.52, W * 0.67, H * 0.42); c.strokeStyle = '#7D0A24'; c.lineWidth = W * 0.022; c.stroke(); },
      oh: (c, W, H) => { c.beginPath(); c.ellipse(W / 2, H * 0.48, W * 0.13, H * 0.32, 0, 0, 7); c.fillStyle = gorge; c.fill(); trait(c, W, 0.03); c.fillStyle = lang; c.beginPath(); c.ellipse(W / 2, H * 0.68, W * 0.08, H * 0.1, 0, 0, 7); c.fill(); },
      zigzag: (c, W, H) => { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(W * (0.2 + i * 0.1), H * (i % 2 ? 0.34 : 0.56)); trait(c, W); },
      boude: (c, W, H) => { arcB(c, W, H, 0.24, 0.62, -0.4); trait(c, W); },
      appareil: (c, W, H) => { ouverte(c, W, H, { h: 0.55 }); c.fillStyle = BLANC; c.fillRect(0, 0, W, H); c.strokeStyle = '#8D93A8'; c.lineWidth = W * 0.018; c.beginPath(); c.moveTo(0, H * 0.36); c.quadraticCurveTo(W / 2, H * 0.52, W, H * 0.36); c.stroke(); c.fillStyle = '#1FC4E8'; for (let i = 0; i < 7; i++) { const x = 0.2 + i * 0.1; c.fillRect(W * (x - 0.022), H * (0.41 - Math.abs(i - 3) * 0.012), W * 0.044, H * 0.1); } bord(c, W); ouverte(c, W, H, { h: 0.55 }); bord(c, W); },
    };
    this.mBouche = this.decal(0, yb, wb, hb, B[f.bouche], 0.012); this.mBouche.userData.libre = true;

    // Nez
    const yn = H * 0.575, nez = new THREE.Group(); let ballantNez = null;
    const N = {
      bouton: () => nez.add(maille(geo.boule(16), this.mat(nuance(this.peauC, 0.8)), { s: [0.075, 0.06, 0.06] })),
      clown: () => nez.add(maille(geo.boule(24), this.mat('#E8212E', { rug: 0.12 }), { p: [0, 0, 0.07], s: 0.14 })),
      groin: () => { nez.add(maille(geo.cyl(1, 1.1, 28), this.mat('#FF9DB8'), { p: [0, 0, 0.05], r: [Math.PI / 2, 0, 0], s: [0.16, 0.13, 0.12] })); [-1, 1].forEach((s) => nez.add(maille(geo.boule(10), this.mat('#A33A5C'), { p: [s * 0.058, 0, 0.115], s: [0.026, 0.042, 0.015], ombre: false }))); },
      bec: () => { nez.add(maille(geo.boule(20), this.mat('#FF9A1F', { rug: 0.3 }), { p: [0, -0.02, 0.1], s: [0.22, 0.055, 0.2] }), maille(geo.boule(20), this.mat('#E87A00', { rug: 0.3 }), { p: [0, -0.075, 0.07], s: [0.17, 0.045, 0.15] })); },
      carotte: () => nez.add(maille(fuseau([[0, 0, 0], [0.02, 0.01, 0.2], [0, 0.05, 0.42]], 0.075, 0.008), this.mat('#FF7A1A'))),
      trompe: () => { nez.add(maille(fuseau([[0, 0.05, -0.05], [0, 0, 0.2], [0, -0.22, 0.32], [0, -0.38, 0.45], [0, -0.3, 0.6]], 0.13, 0.065, { cotes: 14 }), this.matExtremite)); ballantNez = 1; },
      pomme: () => { nez.add(maille(geo.boule(24), this.mat('#6CC72B', { rug: 0.15 }), { p: [0, 0.02, 0.24], s: [0.2, 0.18, 0.2] }), maille(geo.cyl(), this.mat('#5A3825'), { p: [0, 0.22, 0.24], s: [0.012, 0.1, 0.012], r: [0, 0, 0.2] }), maille(geo.boule(12), this.mat('#2E8B2E'), { p: [0.08, 0.25, 0.24], s: [0.08, 0.015, 0.045], r: [0, 0, 0.4] })); ballantNez = 1; },
    };
    if (N[f.nez]) { N[f.nez](); this.surFace(nez, 0, yn, 0); nez.rotation.set(0, 0, 0); if (ballantNez) this.ballants.push(new Ballant(nez, { raideur: 70, amorti: 4 })); }

    // Détails
    const poil = this.mat(teinte(f.cheveuxC, 0.1), { rug: 0.7 });
    const D = {
      joues: () => [-1, 1].forEach((s) => this.decal(s * w * 0.68, H * 0.54, w * 0.36, w * 0.26, (c, W, Q) => { const g = c.createRadialGradient(W / 2, Q / 2, 0, W / 2, Q / 2, W * 0.45); g.addColorStop(0, 'rgba(255,70,110,.85)'); g.addColorStop(0.6, 'rgba(255,70,110,.6)'); g.addColorStop(1, 'rgba(255,70,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, Q); }, 0.01, 128)),
      taches: () => [-1, 1].forEach((s) => this.decal(s * w * 0.55, H * 0.55, w * 0.42, w * 0.24, (c, W, Q) => { c.fillStyle = nuance(this.peauC, 0.55); [[0.2, 0.3], [0.5, 0.2], [0.8, 0.35], [0.35, 0.7], [0.65, 0.75]].forEach(([x, y]) => { c.beginPath(); c.arc(x * W, y * Q, W * 0.055, 0, 7); c.fill(); }); }, 0.01, 128)),
      piercings: () => { const a = (x, y, k = 0.05, rz = 0) => { const g = new THREE.Group(); g.add(maille(geo.tore(0.24), this.acier, { s: k, r: [0, 0.5, rz], ombre: false })); this.surFace(g, x, y, 0.03); }; a(0, H * 0.555, 0.06); a(-wb * 0.3, yb - hb * 0.16, 0.045); a(w * 0.62, yo + r * 1.3, 0.045); [0, 1].forEach((i) => { const g = maille(geo.boule(10), this.acier, { s: 0.03, ombre: false }); this.surFace(g, -w * 0.6 - i * 0.02, yo + r * (1.15 + i * 0.4), 0.02); }); },
      dali: () => [-1, 1].forEach((s) => { const g = maille(fuseau([[0, 0, 0], [s * 0.12, -0.03, 0.05], [s * 0.27, 0.04, 0.06], [s * 0.33, 0.22, 0.05], [s * 0.27, 0.3, 0.05]], 0.032, 0.006, { milieu: 0.04 }), poil); this.surFace(g, s * 0.03, H * 0.525, 0.02); g.rotation.set(0, 0, 0); }),
      broussaille: () => { const g = new THREE.Group(); [-1, 1].forEach((s) => g.add(maille(fuseau([[0, 0.02, 0.03], [s * 0.14, 0, 0.06], [s * 0.3, -0.12, -0.02]], 0.05, 0.015, { milieu: 0.1 }), poil))); this.surFace(g, 0, H * 0.53, 0.02); g.rotation.set(0, 0, 0); },
      barbe: () => { this.corps.add(maille(V.peau((u) => H * (0.2 + 0.32 * lisse((Math.abs(u - 0.5) - 0.02) / 0.2)), (u) => H * (0.415 + 0.2 * lisse((Math.abs(u - 0.5) - 0.12) / 0.12)), (u, v) => 0.02 + 0.09 * Math.sin(v * Math.PI) * (1 + 0.25 * Math.sin(u * 160)), 88, 12), poil)); },
      guerre: () => [-1, 1].forEach((s) => this.decal(s * w * 0.6, H * 0.545, w * 0.45, w * 0.28, (c, W, Q) => { ['#EE3E32', '#24222E'].forEach((k, i) => { c.fillStyle = k; c.fillRect(W * 0.08, Q * (0.14 + i * 0.42), W * 0.84, Q * 0.28); }); }, 0.01, 128)),
      sparadrap: () => { const g = new THREE.Group(); g.add(maille(geo.bloc(0.3, 0.1, 0.025, 0.04), this.mat('#F0B98A', { rug: 0.8 })), maille(geo.bloc(0.1, 0.1, 0.03, 0.01), this.mat('#FFE6CF', { rug: 0.9 }), { p: [0, 0, 0.004] })); this.surFace(g, w * 0.6, H * 0.55, 0.015); g.rotateZ(0.6); },
      eclair: () => this.decal(-e, yo, w * 0.85, H * 0.42, (c, W, Q) => { const z = (k, col) => { c.save(); c.translate(W / 2, Q / 2); c.scale(W * 0.42 * k, -Q * 0.48 * k); c.beginPath(); [[0.15, 1], [-0.75, -0.12], [-0.05, -0.12], [-0.35, -1], [0.8, 0.22], [0.08, 0.22], [0.62, 1]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.fillStyle = col; c.fill(); c.restore(); }; z(1, '#2F6BFF'); z(0.82, '#EE2A3C'); }, 0.007),
      larmes: () => [-1, 1].forEach((s) => this.decal(s * e, yo - r * 1.1, r * 2.4, r * 3, (c, W, Q) => { c.fillStyle = '#24222E'; [[0.3, 0.72], [0.5, 0.95], [0.7, 0.66]].forEach(([x, y]) => { c.beginPath(); c.moveTo(W * (x - 0.07), 0); c.lineTo(W * (x + 0.07), 0); c.lineTo(W * x, Q * y); c.fill(); }); }, 0.007, 128)),
      coeur: () => { const g = maille(relief(coeur(), 0.1, 0.05), this.mat('#EE2A4E', { rug: 0.3 }), { s: 0.075, ombre: false }); this.surFace(g, w * 0.62, H * 0.53, 0.004); },
    };
    D[f.visage]?.();

    // Lunettes
    const L = new THREE.Group(), zl = Math.max(V.z(e, yo) + r * 0.42, V.z(0, yo) + 0.03), cadre = this.mat(NOIR, { rug: 0.2 });
    const branches = (m, x, ep = 0.035) => [-1, 1].forEach((s) => L.add(maille(fuseau([[s * (e + r * 1.25), 0.01, 0], [s * (V.P(0.62, yo).x + 0.03) * 1.0, 0.01, V.P(0.62, yo).z + 0.05 - zl], [s * (V.P(0.7, yo).x + 0.03), 0.01, V.P(0.7, yo).z - zl], [s * (V.a(yo) + 0.02), 0, -zl]], ep * 0.6, ep * 0.6, { cotes: 7, seg: 14 }), m)));
    const verre = (c, op = 0.55) => this.mat(c, { op, rug: 0.05 });
    const bx = Math.max(e + r * 1.25, V.a(yo) * 1.01);
    const LU = {
      rondes: () => { [-1, 1].forEach((s) => L.add(maille(geo.tore(0.12), this.or, { p: [s * e, 0, 0], s: r * 1.3 }), maille(geo.cyl(), verre('#DFF3FF', 0.22), { p: [s * e, 0, 0], r: [Math.PI / 2, 0, 0], s: [r * 1.25, 0.01, r * 1.25], ombre: false }))); L.add(maille(geo.cyl(), this.or, { r: [0, 0, Math.PI / 2], s: [0.016, Math.max(0.04, 2 * (e - r * 1.3)), 0.016] })); branches(this.or, bx, 0.02); },
      coeur: () => { [-1, 1].forEach((s) => { L.add(maille(relief(coeur(), 0.16, 0.16), this.mat('#FF3D74', { rug: 0.15 }), { p: [s * e * 1.06, 0, 0], s: r * 1.35 }), maille(relief(coeur(), 0.05, 0.02), this.mat('#5B0D2A', { rug: 0.05 }), { p: [s * e * 1.06, 0.01, r * 0.42], s: r * 1.08, ombre: false })); }); branches(this.mat('#FF3D74'), bx); },
      etoile: () => { [-1, 1].forEach((s) => { L.add(maille(relief(etoile(5, 1.15, 0.62), 0.14, 0.14), this.mat('#FFC31F', { rug: 0.15 }), { p: [s * e * 1.12, 0, 0], s: r * 1.4 }), maille(relief(etoile(5, 1.05, 0.55), 0.05, 0.02), this.mat('#1B2A8A', { rug: 0.05 }), { p: [s * e * 1.12, 0, r * 0.4], s: r * 1.1, ombre: false })); }); branches(this.mat('#FFC31F'), bx); },
      pixel: () => { const q = r * 0.42, b = (x, y, l, h, c = NOIR) => L.add(maille(new THREE.BoxGeometry(1, 1, 1), this.mat(c, { rug: 0.3 }), { p: [x, y, c === NOIR ? 0 : 0.015], s: [l * q, h * q, 0.07] })); const tot = Math.ceil((2 * bx) / q); b(0, q * 1.5, tot, 1); [-1, 1].forEach((s) => { b(s * e, q * 0.5, 4.6, 1); b(s * e, -q * 0.5, 4.6, 1); b(s * e, -q * 1.5, 2.6, 1); b(s * e - q * 1.4, q * 0.5, 1, 1, BLANC); b(s * e - q * 0.4, -q * 0.5, 1, 1, BLANC); }); branches(cadre, bx); },
      trois_d: () => { [['#EE2A3C', -1], ['#1FA8FF', 1]].forEach(([c, s]) => L.add(maille(geo.bloc(1, 1, 1, 0.12), this.mat(BLANC, { rug: 0.7 }), { p: [s * e, 0, 0], s: [r * 2.9, r * 2.3, 0.05] }), maille(geo.bloc(1, 1, 1, 0.12), this.mat(c, { rug: 0.08 }), { p: [s * e, 0, 0.02], s: [r * 2.1, r * 1.5, 0.04], ombre: false }))); branches(this.mat(BLANC, { rug: 0.7 }), bx, 0.03); },
      ski: () => { const y0 = yo - r * 1.45, y1 = yo + r * 1.45; const lim = (k) => [(u) => yo - r * k * Math.sqrt(Math.max(0, 1 - (Math.abs(u - 0.5) / 0.21) ** 4)) - 0.001, (u) => yo + r * k * Math.sqrt(Math.max(0, 1 - (Math.abs(u - 0.5) / 0.21) ** 4)) + 0.001]; this.corps.add(maille(V.peau(...lim(1.55), r * 0.52, 88, 8), this.mat('#FF8A1F')), maille(V.peau((u) => yo - r * 1.2 * Math.sqrt(Math.max(0, 1 - (Math.abs(u - 0.5) / 0.19) ** 4)), (u) => yo + r * 1.2 * Math.sqrt(Math.max(0, 1 - (Math.abs(u - 0.5) / 0.19) ** 4)), r * 0.6, 88, 8), this.mat('#3B2AB8', { metal: 0.7, rug: 0.08 })), maille(V.peau(yo - r * 0.35, yo + r * 0.35, 0.03, 44, 3), this.mat(NOIR))); void y0; void y1; },
      laser: () => { this.corps.add(maille(V.peau((u) => yo - r * 0.8 * (Math.abs(u - 0.5) < 0.24 ? 1 : 0.4), (u) => yo + r * 0.8 * (Math.abs(u - 0.5) < 0.24 ? 1 : 0.4), (u) => (Math.abs(u - 0.5) < 0.24 ? r * 0.55 : 0.03), 60, 6), this.mat('#D9A514', { metal: 0.8, rug: 0.25 }))); const m = maille(V.peau((u) => yo - r * 0.3 * (Math.abs(u - 0.5) < 0.2 ? 1 : 0), (u) => yo + r * 0.3 * (Math.abs(u - 0.5) < 0.2 ? 1 : 0.001), r * 0.62, 60, 4), this.mat('#FF1F3D', { lum: 2 }), { ombre: false }); this.corps.add(m); },
      monocle: () => { L.add(maille(geo.tore(0.11), this.or, { p: [e, 0, 0], s: r * 1.35 }), maille(geo.cyl(), verre('#DFF3FF', 0.25), { p: [e, 0, 0], r: [Math.PI / 2, 0, 0], s: [r * 1.3, 0.01, r * 1.3], ombre: false }), maille(fuseau([[e + r * 1.3, 0, 0], [e + r * 1.7, -r * 1.8, 0], [e + r * 1.3, -r * 3.4, -0.02]], 0.012, 0.012, { cotes: 6 }), this.or)); },
      pirate: () => { L.add(maille(geo.boule(20), cadre, { p: [e, 0, -r * 0.1], s: [r * 1.35, r * 1.35, r * 0.35] })); this.corps.add(maille(V.peau((u) => yo + (0.5 - u) * -r * 5 * (Math.abs(u - 0.5) < 0.25 ? 1 : 0) + (u < 0.25 ? -r * 1.25 : u > 0.75 ? r * 1.25 : 0) * (1 - Math.abs(Math.abs(u - 0.5) - 0.25) * 4) * -1 - 0.025, (u) => yo + (0.5 - u) * -r * 5 * (Math.abs(u - 0.5) < 0.25 ? 1 : 0) + (u < 0.25 ? -r * 1.25 : u > 0.75 ? r * 1.25 : 0) * (1 - Math.abs(Math.abs(u - 0.5) - 0.25) * 4) * -1 + 0.025, 0.02, 60, 1), cadre)); },
      star: () => { const m = this.mat(BLANC, { rug: 0.2 }); [-1, 1].forEach((s) => { L.add(maille(geo.tore(0.24), m, { p: [s * e * 1.05, 0, 0], s: [r * 1.45, r * 1.3, r * 1.2] }), maille(geo.boule(20), this.mat('#2A1538', { rug: 0.04 }), { p: [s * e * 1.05, 0, 0], s: [r * 1.4, r * 1.25, r * 0.18], ombre: false }), maille(fuseau([[s * (e + r * 1.1), r * 0.7, 0], [s * (e + r * 1.9), r * 1.7, -0.03]], r * 0.35, r * 0.05), m)); }); branches(m, bx); },
    };
    if (LU[f.lunettes]) { LU[f.lunettes](); L.position.set(0, yo, zl); this.corps.add(L); this.ballants.push(new Ballant(L, { raideur: 160, amorti: 8, force: 0.25 })); }
  }

  // ---------- cheveux et chapeaux ----------
  batirTete() {
    const { V, f } = this, H = V.H;
    let yh = H; const cible = V.a(H * 0.8) * 0.86;
    while (yh > H * 0.7 && V.a(yh) < cible) yh -= 0.01;
    const R = V.a(yh); this.sommet = H;
    const couvre = ['hautdeforme', 'helice', 'bonnet', 'viking', 'sorciere', 'toque', 'melon', 'cowboy', 'champignon', 'frites'].includes(f.chapeau);
    const poil = (t = 0) => this.mat(teinte(f.cheveuxC, t), { rug: 0.62 });
    const T = new THREE.Group(); this.corps.add(T);
    const cap = (devant, cote, dos, ep = 0.055, vague = 0) => {
      const l = (u) => { const d = Math.abs(u - 0.5); return H * (d < 0.13 ? devant : d < 0.22 ? devant + (cote - devant) * lisse((d - 0.13) / 0.09) : cote + (dos - cote) * lisse((d - 0.22) / 0.2)); };
      T.add(maille(V.peau((u) => l(u) + (vague ? Math.sin(u * Math.PI * 2 * vague) * 0.02 : 0), H, (u, v) => ep * lisse(v * 5 + 0.35), 66, 16), poil(0)));
    };
    // Points régulièrement espacés de l'avant vers l'arrière du crâne
    const raie = (y0, y1, n) => { const pts = []; for (let i = 0; i <= 60; i++) { const a = V.phiDe(y0), t = i / 60, tot = Math.PI / 2 - a + (Math.PI / 2 - V.phiDe(y1)), x = a + t * tot; const av = x <= Math.PI / 2; const y = V.yDe(av ? x : Math.PI - x); pts.push({ u: av ? 0.5 : 0, y, p: V.P(av ? 0.5 : 0, y) }); } const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].p.distanceTo(pts[i - 1].p)); return Array.from({ length: n }, (_, k) => { const c = (k / (n - 1)) * L[L.length - 1]; let i = 0; while (i < 60 && L[i] < c) i++; return pts[i]; }); };
    const souple = (parent, u, y, opt, droit = false) => { const g = new THREE.Group(); this.dresser(g, u, y, 0, parent); if (droit) g.quaternion.identity(); this.ballants.push(new Ballant(g, opt)); return g; };
    const C = {
      crete: () => { if (couvre) return cap(0.86, 0.75, 0.6, 0.03); const n = 9; raie(H * 0.86, H * 0.6, n).forEach((q, i) => { const k = 0.32 + 0.36 * Math.sin(((i + 1) / (n + 1)) * Math.PI); const g = souple(T, q.u, q.y, { raideur: 120, amorti: 5, force: 0.5 }); g.add(maille(geo.cone(12), poil(i / n), { p: [0, k * 0.44, 0], s: [0.075, k, 0.15] })); }); },
      pics: () => { cap(0.85, 0.72, 0.55); if (couvre) return; for (let j = 0; j < 3; j++) { const n = [11, 8, 4][j], y = H * [0.82, 0.92, 0.985][j]; for (let i = 0; i < n; i++) { const u = (i + (j % 2) * 0.5) / n, g = souple(T, u, y, { raideur: 150, amorti: 7, force: 0.35 }); g.add(maille(geo.cone(10), poil(u), { p: [0, 0.2, 0], s: [0.13, 0.5, 0.13] })); } } },
      afro: () => { const g = souple(T, 0, H * 0.999, { raideur: 60, amorti: 4, force: 0.35 }, true); const r = V.A * 1.25; const bosses = []; for (let i = 0; i < 46; i++) { const y = 1 - (i / 45) * 1.5, rr = Math.sqrt(1 - Math.min(1, y * y)), a = i * 2.4, z = Math.sin(a) * rr; if (z > 0.35 && y < 0.25) continue; bosses.push([Math.cos(a) * rr * r * 0.8, y * r * 0.68, z * r * 0.72 - 0.12]); } bosses.forEach(([x, y, z], i) => g.add(maille(geo.boule(14), poil(i / 46), { p: [x, y - (couvre ? 0.25 : 0), z], s: r * 0.42 }))); if (couvre) g.scale.set(1.05, 0.75, 1.05); },
      palmier: () => { cap(0.86, 0.76, 0.6, 0.04); if (couvre) return; const g = souple(T, 0, H * 0.999, { raideur: 60, amorti: 3.4, force: 0.7 }, true); g.add(maille(geo.tore(0.4), this.mat('#FF5FA2'), { p: [0, 0.1, 0], r: [Math.PI / 2, 0, 0], s: 0.09 }), maille(geo.cyl(0.8, 1), poil(0), { p: [0, 0.12, 0], s: [0.09, 0.26, 0.09] })); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, x = Math.cos(a), z = Math.sin(a); g.add(maille(fuseau([[0, 0.2, 0], [x * 0.14, 0.5, z * 0.14], [x * 0.4, 0.5, z * 0.4], [x * 0.52, 0.24, z * 0.52]], 0.06, 0.01, { seg: 10, cotes: 7, milieu: 0.075 }), poil(i / 9))); } },
      couettes: () => { cap(0.85, 0.7, 0.55); [-1, 1].forEach((s) => { const g = souple(T, s < 0 ? 0.25 : 0.75, H * 0.8, { raideur: 50, amorti: 3, force: 0.9 }, true); g.add(maille(geo.tore(0.4), this.mat('#FF5FA2'), { p: [s * 0.07, 0, 0], r: [0, Math.PI / 2, 0], s: 0.09 })); [[0.2, -0.02, 0.17], [0.32, -0.2, 0.18], [0.36, -0.42, 0.14], [0.34, -0.6, 0.08]].forEach(([x, y, r], i) => g.add(maille(geo.boule(16), poil(i / 5), { p: [s * x, y, 0], s: r }))); }); },
      macarons: () => { cap(0.86, 0.72, 0.56); if (couvre) return; [0.33, 0.67].forEach((u) => { const g = souple(T, u, H * 0.93, { raideur: 110, amorti: 5, force: 0.4 }); g.add(maille(geo.boule(20), poil(u), { p: [0, 0.16, 0], s: 0.23 }), maille(geo.tore(0.3), this.mat('#FFC31F'), { p: [0, 0.01, 0], r: [Math.PI / 2, 0, 0], s: 0.13 })); }); },
      mulet: () => { cap(0.86, 0.72, 0.4, 0.07); for (let i = 0; i < 9; i++) { const u = (0.78 + i * 0.055) % 1, g = souple(T, u, H * 0.52, { raideur: 60, amorti: 4, force: 0.5 }, true); const o = V.P(u, H * 0.52).setY(0).normalize(); g.add(maille(fuseau([[0, 0.25, 0], [o.x * 0.1, 0, o.z * 0.1], [o.x * 0.12, -0.3, o.z * 0.12], [o.x * 0.24, -0.5, o.z * 0.24]], 0.12, 0.02, { seg: 9, cotes: 8 }), poil(i / 9))); } if (!couvre) for (let i = 0; i < 5; i++) { const g = souple(T, 0.36 + i * 0.07, H * 0.93, { raideur: 150, amorti: 7, force: 0.3 }); g.add(maille(geo.cone(10), poil(i / 5), { p: [0, 0.14, 0], s: [0.12, 0.38, 0.12] })); } },
      dreads: () => { cap(0.86, 0.72, 0.5); for (let i = 0; i < 17; i++) { const u = (0.64 + (i / 16) * 0.72) % 1, L = 0.75 + 0.2 * Math.sin(i * 5.3), g = souple(T, u, H * 0.84, { raideur: 45, amorti: 3.2, force: 0.7 }, true); const o = V.P(u, H * 0.6).setY(0).normalize(); const d = V.a(H * 0.6) - V.a(H * 0.84) + 0.08; g.add(maille(fuseau([[0, 0.06, 0], [o.x * d, -0.16, o.z * d], [o.x * (d + 0.03), -L * 0.6, o.z * (d + 0.03)], [o.x * (d + 0.02), -L, o.z * (d + 0.02)]], 0.062, 0.045, { seg: 10, cotes: 7 }), poil(i / 17)), maille(geo.cyl(), this.or, { p: [o.x * (d + 0.03), -L * 0.7, o.z * (d + 0.03)], s: [0.066, 0.05, 0.066] })); } },
      carre: () => { cap(0.8, 0.42, 0.4, 0.1); },
      boucles: () => { cap(0.87, 0.66, 0.5, 0.05); for (let j = 0; j < 4; j++) { const n = [15, 13, 9, 4][j], y = H * [0.68, 0.82, 0.93, 0.99][j]; for (let i = 0; i < n; i++) { const u = (i + (j % 2) * 0.5) / n; if ((j === 0 && Math.abs(u - 0.5) < 0.2) || (j === 1 && Math.abs(u - 0.5) < 0.12) || (couvre && j > 1)) continue; const b = maille(geo.boule(12), poil(u), { s: 0.155 }); this.dresser(b, u, y, 0.06, T); } } },
      queue: () => { cap(0.87, 0.72, 0.6); const g = souple(T, 0, H * 0.9, { raideur: 40, amorti: 2.8, force: 1.1 }, true); g.add(maille(geo.tore(0.4), this.mat('#FFC31F'), { p: [0, 0.06, -0.06], r: [-0.7, 0, 0], s: 0.1 }), maille(fuseau([[0, 0, 0], [0, 0.26, -0.18], [0, 0.2, -0.5], [0, -0.3, -0.62], [0, -0.7, -0.5]], 0.09, 0.015, { milieu: 0.19, cotes: 14 }), poil(0.3))); },
      houppe: () => { cap(0.88, 0.8, 0.68, 0.03); if (couvre) return; const g = souple(T, 0.5, H * 0.95, { raideur: 90, amorti: 4, force: 0.7 }, true); [-0.13, 0, 0.13].forEach((x, i) => g.add(maille(fuseau([[x, -0.05, -0.1], [x, 0.25, 0.02], [x * 1.3, 0.42, 0.2], [x * 1.2, 0.28, 0.33]], 0.13, 0.02, { cotes: 9 }), poil(i / 3)))); },
      moine: () => { for (let i = 0; i < 26; i++) { const u = i / 26; if (Math.abs(u - 0.5) < 0.1) continue; this.dresser(maille(geo.boule(12), poil(u), { s: 0.12 }), u, H * 0.8, 0.02, T); } },
      flamme: () => { const cs = ['#FF3B1F', '#FF8A1F', '#FFD21F']; for (let j = 0; j < 3; j++) { const n = [9, 6, 3][j]; for (let i = 0; i < n; i++) { const u = (i + j * 0.3) / n; if (couvre && Math.abs(u - 0.5) < 0.2) continue; const y = H * (couvre ? 0.72 : [0.86, 0.95, 0.995][j]), g = new THREE.Group(); this.dresser(g, u, y, 0, T); const k = [0.42, 0.6, 0.75][j]; g.add(maille(fuseau([[0, -0.05, 0], [0.05, k * 0.4, 0], [-0.04, k * 0.75, 0], [0.02, k, 0]], 0.13, 0.01, { seg: 8, cotes: 8, milieu: 0.15 }), this.mat(cs[j], { lum: 0.9 }), { ombre: false })); g.quaternion.slerp(new THREE.Quaternion(), 0.6); this.tics.push((t) => { g.scale.y = 1 + 0.28 * Math.sin(t * 9 + i * 2.1 + j); g.scale.x = 1 - 0.1 * Math.sin(t * 9 + i * 2.1 + j); }); } } },
      nouilles: () => { const c = f.cheveuxC === 0 ? '#F7D774' : teinte(f.cheveuxC, 0.15); cap(0.88, 0.76, 0.62, 0.06); for (let i = 0; i < 20; i++) { const u = (i / 20 + 0.02) % 1, d = Math.abs(u - 0.5), L = d < 0.14 ? 0.18 : 0.5 + 0.25 * Math.sin(i * 7), g = souple(T, u, H * 0.9, { raideur: 40, amorti: 3, force: 0.7 }, true); const o = V.P(u, H * 0.6).setY(0).normalize(), e = V.a(H * 0.62) - V.a(H * 0.9) + 0.07; g.add(maille(fuseau([[0, 0.05, 0], [o.x * e, -0.12, o.z * e], [o.x * e + 0.05 * Math.sin(i), -L * 0.6, o.z * e + 0.04], [o.x * e - 0.05 * Math.sin(i), -L, o.z * e]], 0.035, 0.03, { seg: 12, cotes: 6 }), this.mat(c, { rug: 0.3 }))); } if (!couvre) { [0.25, -0.05].forEach((x) => T.add(maille(geo.cyl(1, 0.6), this.mat('#A3352B'), { p: [x + 0.1, H + 0.3, -0.05], r: [0, 0, -0.5 - x], s: [0.025, 0.9, 0.025] }))); T.add(maille(geo.boule(16), this.mat('#A5552A'), { p: [-0.12, H + 0.1, 0.1], s: 0.14 })); } },
    };
    C[f.cheveux]?.();

    // Chapeaux : dessinés pour une tête de rayon 1, puis mis à l'échelle
    const X = new THREE.Group(), B = new THREE.Group(); X.add(B);
    const k = R * (f.cheveux === 'aucun' || f.cheveux === 'moine' ? 1.04 : 1.13); X.scale.setScalar(k); X.position.set(0, yh, 0);
    const m = (c, o) => this.mat(c, o), a = (...l) => B.add(...l), dessus = (H - yh) / k;
    const S = {
      hautdeforme: () => { a(maille(geo.cyl(1, 1, 40), m(NOIR, { rug: 0.3 }), { s: [1.5, 0.08, 1.5] }), maille(geo.cyl(1.12, 0.98, 40), m(NOIR, { rug: 0.3 }), { p: [0, 0.75, 0], s: [1, 1.5, 1] }), maille(geo.cyl(1.02, 1, 40), m('#EE3E32'), { p: [0, 0.2, 0], s: [1.02, 0.28, 1.02] })); },
      helice: () => { ['#EE3E32', '#FFC31F', '#3358F4', '#5BC236'].forEach((c, i) => a(maille(new THREE.SphereGeometry(1.03, 12, 14, (i * Math.PI) / 2, Math.PI / 2, 0, Math.PI / 2), m(c)))); a(maille(geo.cyl(), m('#EE3E32'), { p: [0, 0.03, 0.85], s: [0.75, 0.07, 0.75] }), maille(geo.cyl(), this.acier, { p: [0, 1.2, 0], s: [0.05, 0.4, 0.05] })); const h = new THREE.Group(); h.position.y = 1.4; [0, 1].forEach((i) => h.add(maille(geo.boule(14), m(i ? '#FFC31F' : '#EE3E32'), { p: [i ? 0.45 : -0.45, 0, 0], s: [0.45, 0.05, 0.15], r: [i ? 0.4 : -0.4, 0, 0] }))); h.add(maille(geo.boule(12), this.or, { s: 0.11 })); h.userData.libre = true; a(h); this.helice = h; },
      couronne: () => { a(maille(geo.cyl(1.08, 1, 40, true), this.mat('#FFC031', { metal: 0.85, rug: 0.25, double: true }), { p: [0, 0.22 + dessus * 0.2, 0], s: [1, 0.5, 1] })); for (let i = 0; i < 7; i++) { const t = (i / 7) * 6.283; a(maille(geo.cone(4), this.or, { p: [Math.sin(t) * 1.06, 0.66 + dessus * 0.2, Math.cos(t) * 1.06], s: [0.26, 0.5, 0.12], r: [0, t, 0] }), maille(geo.boule(12), m(['#EE3E32', '#3358F4', '#2BB673'][i % 3], { rug: 0.08 }), { p: [Math.sin(t) * 1.06, 0.22 + dessus * 0.2, Math.cos(t) * 1.06], s: 0.11 }), maille(geo.boule(10), this.or, { p: [Math.sin(t) * 1.07, 0.95 + dessus * 0.2, Math.cos(t) * 1.07], s: 0.08 })); } },
      bonnet: () => { const c = '#1FA0C8'; a(maille(geo.dome(), m(c, { rug: 0.9 }), { s: [1.06, 1.25, 1.06] }), maille(geo.tore(0.2), m(BLANC, { rug: 0.95 }), { r: [Math.PI / 2, 0, 0], s: [1, 1, 1.1], p: [0, 0.08, 0] })); for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.283; a(maille(relief(etoile(6, 1, 0.5), 0.1, 0), m(BLANC, { rug: 0.9 }), { p: [Math.sin(t) * 0.99, 0.55, Math.cos(t) * 0.99], r: [-0.4, t, 0], s: 0.15, ombre: false })); } a(maille(geo.boule(16), m('#EE3E32', { rug: 1 }), { p: [0, 1.4, 0], s: 0.32 })); },
      frites: () => { a(maille(geo.cyl(1, 0.42, 32), m('#FDFDFF', { rug: 0.7, map: toileTexture(256, 128, (c, W, Q) => { ['#24222E', '#FFC31F', '#EE3E32'].forEach((q, i) => { for (let j = 0; j < 4; j++) { c.fillStyle = q; c.fillRect((j * 3 + i) * W / 12, 0, W / 12 + 1, Q); } }); }), cle: 'cornet' }), { p: [0, 0.62 + dessus * 0.4, 0], s: [0.9, 1.3, 0.9] })); for (let i = 0; i < 17; i++) { const t = i * 2.4, r = Math.sqrt(i / 17) * 0.72; a(maille(geo.bloc(1, 1, 1, 0.12), m(i % 3 ? '#FFD04A' : '#F2B32C', { rug: 0.6 }), { p: [Math.cos(t) * r, 1.45 + dessus * 0.4 + 0.18 * Math.sin(i * 5), Math.sin(t) * r], r: [Math.sin(t) * r * 0.5, t, -Math.cos(t) * r * 0.5], s: [0.17, 0.95, 0.17] })); } a(maille(geo.boule(18), m('#FFF6D6', { rug: 0.2 }), { p: [0.1, 1.85 + dessus * 0.4, 0.2], s: [0.42, 0.2, 0.36] })); },
      canard: () => { const j = m('#FFD21F', { rug: 0.2 }), y = dessus + 0.05; a(maille(geo.boule(), j, { p: [0, y + 0.42, -0.05], s: [0.72, 0.5, 0.88] }), maille(geo.boule(), j, { p: [0, y + 1.12, 0.38], s: 0.48 }), maille(geo.boule(16), m('#FF8A1F', { rug: 0.25 }), { p: [0, y + 1.02, 0.88], s: [0.27, 0.09, 0.26] }), maille(geo.cone(12), j, { p: [0, y + 0.72, -0.85], r: [-0.9, 0, 0], s: [0.25, 0.5, 0.2] })); [-1, 1].forEach((s) => a(maille(geo.boule(12), m(NOIR, { rug: 0.05 }), { p: [s * 0.22, y + 1.25, 0.78], s: 0.08 }), maille(geo.boule(14), m('#F5B800', { rug: 0.2 }), { p: [s * 0.66, y + 0.5, -0.1], s: [0.13, 0.3, 0.5], r: [0.3, 0, 0] }))); },
      viking: () => { a(maille(geo.dome(), this.acier, { s: [1.06, 1.12, 1.06] }), maille(geo.tore(0.12), this.or, { r: [Math.PI / 2, 0, 0], s: 1.03, p: [0, 0.06, 0] }), maille(geo.bloc(0.16, 1.1, 0.12, 0.03), this.or, { p: [0, 0.6, 0.8], r: [-0.85, 0, 0] })); [-1, 1].forEach((s) => a(maille(fuseau([[s * 0.9, 0.35, 0], [s * 1.4, 0.45, 0], [s * 1.75, 0.95, 0], [s * 1.62, 1.55, 0]], 0.27, 0.03, { cotes: 14 }), m('#FFF3DC', { rug: 0.5 })))); },
      sorciere: () => { const c = m('#3B2A5E', { rug: 0.75 }); a(maille(geo.cyl(1, 1, 40), c, { s: [1.75, 0.07, 1.75] }), maille(fuseau([[0, 0, 0], [0, 0.9, 0], [0.15, 1.6, -0.1], [0.62, 2.05, -0.15]], 1, 0.03, { cotes: 26, seg: 24 }), c), maille(geo.cyl(0.93, 1, 40), m('#FF8A1F'), { p: [0, 0.2, 0], s: [1.0, 0.24, 1.0] }), maille(geo.bloc(0.42, 0.36, 0.1, 0.04), this.or, { p: [0, 0.2, 0.98] })); },
      toque: () => { const c = m(BLANC, { rug: 0.85 }); a(maille(geo.cyl(1.02, 1, 40), c, { p: [0, 0.4, 0], s: [1.03, 0.85, 1.03] })); for (let i = 0; i < 9; i++) { const t = (i / 9) * 6.283; a(maille(geo.boule(18), c, { p: [Math.cos(t) * 0.75, 1.1, Math.sin(t) * 0.75], s: 0.58 })); } a(maille(geo.boule(20), c, { p: [0, 1.35, 0], s: 0.8 })); },
      melon: () => { const c = m('#2A2833', { rug: 0.55 }); a(maille(geo.dome(), c, { s: [1.05, 1.1, 1.05] }), maille(geo.cyl(1, 1, 40), c, { s: [1.42, 0.06, 1.35] }), maille(geo.tore(0.045), c, { r: [Math.PI / 2, 0, 0], s: [1.42, 1.35, 1.3], p: [0, 0.05, 0] }), maille(geo.cyl(0.99, 1, 40), m('#4B4860'), { p: [0, 0.16, 0], s: [1.05, 0.2, 1.05] })); },
      cowboy: () => { const c = m('#B06A34', { rug: 0.75 }); const g = new THREE.CylinderGeometry(1.8, 1.8, 0.07, 48, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.42 * (p.getX(i) / 1.8) ** 2 - 0.12 * (p.getZ(i) / 1.8) ** 2); g.computeVertexNormals(); a(maille(g, c), maille(geo.cyl(0.8, 1, 36), c, { p: [0, 0.6, 0], s: [1.02, 1.1, 1.02] }), maille(geo.boule(20), m('#8E5226', { rug: 0.8 }), { p: [0, 1.15, 0], s: [0.3, 0.1, 0.72] }), maille(geo.cyl(0.98, 1, 36), m('#EE3E32'), { p: [0, 0.2, 0], s: [1.03, 0.22, 1.03] }), maille(relief(etoile(), 0.1, 0.05), this.or, { p: [0, 0.35, 1.02], s: 0.24 })); },
      chat: () => [-1, 1].forEach((s) => { const g = new THREE.Group(); this.dresser(g, s < 0 ? 0.38 : 0.62, H * 0.9, 0); g.rotation.set(0.05, 0, -s * 0.32); g.add(maille(geo.cone(4), this.matExtremite, { p: [0, 0.18, 0], r: [0, Math.PI / 4, 0], s: [0.24, 0.55, 0.17] }), maille(geo.cone(4), m('#FF9DB8'), { p: [0, 0.14, 0.05], r: [0, Math.PI / 4, 0], s: [0.14, 0.38, 0.13], ombre: false })); this.ballants.push(new Ballant(g, { raideur: 170, amorti: 6, force: 0.6 })); }),
      licorne: () => { a(maille(fuseau([[0, dessus - 0.1, 0.35], [0, dessus + 0.7, 0.55], [0, dessus + 1.4, 0.75]], 0.24, 0.02, { cotes: 14 }), this.or)); for (let i = 0; i < 5; i++) a(maille(geo.tore(0.22), m('#FF7DA8'), { p: [0, dessus + 0.1 + i * 0.26, 0.4 + i * 0.075], r: [Math.PI / 2 + 0.25, 0.15, 0], s: 0.23 - i * 0.04 })); [-1, 1].forEach((s) => a(maille(geo.cone(12), this.matExtremite, { p: [s * 0.62, dessus + 0.1, 0.1], r: [0, 0, -s * 0.4], s: [0.22, 0.6, 0.12] }))); },
      diable: () => [-1, 1].forEach((s) => a(maille(fuseau([[s * 0.5, dessus - 0.25, 0.1], [s * 0.85, dessus + 0.25, 0.15], [s * 0.72, dessus + 0.85, 0.2]], 0.24, 0.02, { cotes: 14 }), m('#D3132B', { rug: 0.15 })))),
      aureole: () => { a(maille(geo.tore(0.12), m('#FFE36B', { lum: 1.1 }), { p: [0, dessus + 0.65, 0], r: [Math.PI / 2, 0, 0], s: 0.85, ombre: false })); this.tics.push((t) => { B.position.y = 0.08 * Math.sin(t * 2.4); }); },
      antennes: () => [-1, 1].forEach((s) => { const g = new THREE.Group(); this.dresser(g, s < 0 ? 0.36 : 0.64, H * 0.95, 0); g.quaternion.identity(); g.add(maille(fuseau([[0, -0.05, 0], [s * 0.05, 0.3, 0], [s * 0.18, 0.55, 0.04]], 0.028, 0.02, { cotes: 7 }), m(NOIR)), maille(geo.boule(18), m('#3DF5C4', { lum: 0.7 }), { p: [s * 0.2, 0.62, 0.05], s: 0.12 })); this.ballants.push(new Ballant(g, { raideur: 60, amorti: 2, force: 1.3 })); }),
      pizza: () => { const g = new THREE.Group(); a(g); g.position.set(0, dessus + 0.06, 0.1); g.rotation.set(0.12, 0.3, 0); const tri = new THREE.Shape(); tri.moveTo(0, 1.35); tri.lineTo(-0.95, -0.7); tri.quadraticCurveTo(0, -1.05, 0.95, -0.7); tri.closePath(); g.add(maille(relief(tri, 0.1, 0.05), m('#FFC94A', { rug: 0.35 }), { r: [-Math.PI / 2, 0, Math.PI] }), maille(fuseau([[-0.95, 0.03, -0.72], [0, 0.05, -1.0], [0.95, 0.03, -0.72]], 0.16, 0.16), m('#D08A3C', { rug: 0.8 }))); [[-0.35, -0.3], [0.38, -0.35], [0.02, 0.3], [0.05, -0.55]].forEach(([x, z]) => g.add(maille(geo.cyl(), m('#C9281E', { rug: 0.4 }), { p: [x, 0.12, z], s: [0.2, 0.06, 0.2] }))); g.add(maille(fuseau([[0.3, 0, 0.7], [0.33, -0.2, 0.85], [0.34, -0.5, 0.87]], 0.09, 0.06), m('#FFC94A', { rug: 0.35 }))); },
      gateau: () => { const y = dessus; a(maille(geo.cyl(), m('#F7B6CC'), { p: [0, y + 0.32, 0], s: [0.8, 0.7, 0.8] }), maille(geo.cyl(1, 1, 40), m(BLANC, { rug: 0.3 }), { p: [0, y + 0.7, 0], s: [0.86, 0.16, 0.86] })); for (let i = 0; i < 9; i++) { const t = (i / 9) * 6.283; a(maille(geo.boule(12), m(BLANC, { rug: 0.3 }), { p: [Math.cos(t) * 0.8, y + 0.6, Math.sin(t) * 0.8], s: [0.15, 0.18 + 0.1 * (i % 3), 0.15] }), maille(geo.boule(10), m('#E8212E', { rug: 0.1 }), { p: [Math.cos(t) * 0.62, y + 0.86, Math.sin(t) * 0.62], s: 0.1 })); } a(maille(geo.cyl(), m('#3358F4'), { p: [0, y + 1.05, 0], s: [0.07, 0.6, 0.07] })); const fl = maille(geo.boule(12), m('#FFB01F', { lum: 1.8 }), { p: [0, y + 1.47, 0], s: [0.08, 0.16, 0.08], ombre: false }); fl.userData.libre = true; a(fl); this.tics.push((t) => fl.scale.set(0.08, 0.16 + 0.03 * Math.sin(t * 17), 0.08)); },
      champignon: () => { a(maille(geo.dome(), m('#E8212E', { rug: 0.2 }), { s: [1.5, 1.15, 1.5] }), maille(geo.cyl(1, 0.8, 36), m('#FFF3E0', { rug: 0.8 }), { p: [0, -0.06, 0], s: [1.48, 0.14, 1.48] })); [[0, 0.95, 0.3], [1.1, 0.5, 0.8], [-1, 0.55, 0.75], [0.2, 0.45, 1.32], [1.15, 0.45, -0.7], [-1.1, 0.5, -0.65], [0, 0.6, -1.2]].forEach(([x, y, z], i) => a(maille(geo.boule(14), m(BLANC, { rug: 0.4 }), { p: [x, y + 0.08, z], s: i % 2 ? 0.2 : 0.27 }))); },
      oeuf: () => { const b = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const t = (i / 40) * 6.283, r = 1 + 0.13 * Math.sin(t * 5) + 0.09 * Math.cos(t * 3); i ? b.lineTo(Math.cos(t) * r, Math.sin(t) * r) : b.moveTo(Math.cos(t) * r, Math.sin(t) * r); } a(maille(relief(b, 0.05, 0.07), m('#FFFFFF', { rug: 0.18 }), { p: [0, dessus + 0.06, 0], r: [-Math.PI / 2 + 0.06, 0, 0], s: 0.98 }), maille(geo.dome(), m('#FFB400', { rug: 0.06 }), { p: [0.05, dessus + 0.1, 0.05], s: [0.42, 0.34, 0.42] })); },
      cactus: () => { const v = m('#3FA95A', { rug: 0.7 }), y = dessus; a(maille(geo.cyl(1, 0.75), m('#D2683A', { rug: 0.8 }), { p: [0, y + 0.2, 0], s: [0.55, 0.5, 0.55] }), maille(geo.cyl(), m('#D2683A', { rug: 0.8 }), { p: [0, y + 0.45, 0], s: [0.62, 0.13, 0.62] }), maille(geo.capsule(0.27, 0.6), v, { p: [0, y + 1.0, 0] }), maille(fuseau([[0.2, y + 0.9, 0], [0.55, y + 0.95, 0], [0.56, y + 1.35, 0]], 0.13, 0.12), v), maille(fuseau([[-0.2, y + 0.75, 0], [-0.5, y + 0.78, 0], [-0.52, y + 1.1, 0]], 0.12, 0.11), v), maille(relief(etoile(6, 1, 0.5), 0.3, 0.1), m('#FF5FA2'), { p: [0, y + 1.62, 0], r: [-Math.PI / 2, 0, 0], s: 0.2 })); },
      pieuvre: () => { const v = m('#B04BE0', { rug: 0.22 }), y = dessus; a(maille(geo.boule(), v, { p: [0, y + 0.6, 0], s: [0.72, 0.76, 0.72] })); [-1, 1].forEach((s) => a(maille(geo.boule(14), m(BLANC, { rug: 0.1 }), { p: [s * 0.26, y + 0.55, 0.62], s: 0.19 }), maille(geo.boule(12), m(NOIR, { rug: 0.05 }), { p: [s * 0.26, y + 0.55, 0.78], s: 0.09 }))); for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.283 + 0.39, c = Math.cos(t), s = Math.sin(t); a(maille(fuseau([[c * 0.4, y + 0.2, s * 0.4], [c * 0.9, y + 0.1, s * 0.9], [c * 1.14, y - 0.4, s * 1.14], [c * 1.35, y - 0.55, s * 1.35], [c * 1.4, y - 0.32, s * 1.4]], 0.2, 0.05, { cotes: 9 }), v)); } },
      parapluie: () => { ['#EE3E32', BLANC, '#EE3E32', BLANC, '#EE3E32', BLANC, '#EE3E32', BLANC].forEach((c, i) => a(maille(new THREE.SphereGeometry(1.9, 8, 10, (i * Math.PI) / 4, Math.PI / 4, 0, Math.PI * 0.36), this.mat(c, { double: true, rug: 0.5 }), { p: [0, dessus - 0.35, 0], s: [1, 0.9, 1] }))); a(maille(geo.cyl(), m(NOIR), { p: [0, dessus + 0.6, 0], s: [0.05, 1.6, 0.05] }), maille(geo.tore(0.1), m(NOIR), { r: [Math.PI / 2, 0, 0], p: [0, dessus * 0.1, 0], s: 1.02 })); },
      casque: () => { const rr = V.a(H * 0.66) + 0.04, g = new THREE.Group(); g.position.y = H * 0.66; const hh = H * 0.34 + 0.06; const pts = Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * Math.PI; return [-Math.cos(t) * rr, Math.sin(t) ** 0.7 * hh, 0]; }); g.add(maille(fuseau(pts, 0.05, 0.05, { seg: 28 }), m('#24222E', { rug: 0.3 }))); [-1, 1].forEach((s) => g.add(maille(geo.cyl(), m('#FF5FA2', { rug: 0.3 }), { p: [s * (rr + 0.05), 0, 0], r: [0, 0, Math.PI / 2], s: [0.23, 0.15, 0.23] }), maille(geo.cyl(), m('#24222E', { rug: 0.6 }), { p: [s * (rr - 0.02), 0, 0], r: [0, 0, Math.PI / 2], s: [0.26, 0.08, 0.26] }))); this.corps.add(g); },
    };
    if (S[f.chapeau]) { S[f.chapeau](); this.corps.add(X); X.rotation.z = ['hautdeforme', 'helice', 'melon', 'couronne', 'canard', 'gateau'].includes(f.chapeau) ? -0.09 : 0; this.ballants.push(new Ballant(X, { raideur: 75, amorti: 4, force: 0.45 })); }
  }

  // ---------- vêtements ----------
  batirTenue() {
    const { V, f } = this, H = V.H, tc = teinte(f.tenueC, 0.62), y1 = H * 0.365;
    const habit = (haut, dessiner, { off = 0.028, rug = 0.75, alpha = false } = {}) => { const map = toileTexture(1536, 256, (c, W, Q) => { c.lineCap = c.lineJoin = 'round'; dessiner(c, W, Q); }); this.corps.add(maille(V.peau(0, haut, off, 44, 18, true), this.mat('#fff', { map, rug, alphaTest: alpha ? 0.5 : 0, cle: 'habit' }))); };
    const fond = (c, W, Q, k) => { c.fillStyle = k; c.fillRect(0, 0, W, Q); };
    const V0 = (c, W, Q, l, b, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(W * (0.5 - l), 0); c.lineTo(W * (0.5 + l), 0); c.lineTo(W * 0.5, Q * b); c.closePath(); c.fill(); };
    const volant = (y, r, ondes, amp, m, chute = 0.1) => { const pos = [], uv = [], idx = [], nu = 120, nv = 5; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, k = j / nv, p = V.P(u, y, k * r); pos.push(p.x, y - chute * k * k + Math.sin(u * 6.2832 * ondes) * amp * k, p.z); uv.push(u * 6, k); if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); this.corps.add(maille(g, m)); };
    const ecossais = (c, W, Q, n) => { fond(c, W, Q, tc); for (let i = 0; i < n; i++) { const p = W / n; c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(i * p, 0, p * 0.36, Q); c.fillStyle = 'rgba(255,240,120,.85)'; c.fillRect((i + 0.62) * p, 0, p * 0.06, Q); } for (let j = 0; j < 4; j++) { const p = Q / 4; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, j * p, W, p * 0.36); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(0, (j + 0.62) * p, W, p * 0.07); } };
    const T = {
      mariniere: () => habit(y1, (c, W, Q) => { fond(c, W, Q, BLANC); c.fillStyle = tc === BLANC ? NOIR : tc; for (let i = 0; i < 6; i++) c.fillRect(0, Q * (0.06 + i * 0.155), W, Q * 0.07); }),
      salopette: () => habit(H * 0.42, (c, W, Q) => { c.clearRect(0, 0, W, Q); c.fillStyle = tc; c.fillRect(0, Q * 0.45, W, Q); c.fillRect(W * 0.41, Q * 0.16, W * 0.18, Q * 0.4); [0.425, 0.575].forEach((x) => c.fillRect(W * (x - 0.014), 0, W * 0.028, Q * 0.25)); [0.06, 0.94].forEach((x) => c.fillRect(W * (x - 0.014), 0, W * 0.028, Q * 0.5)); c.strokeStyle = 'rgba(255,255,255,.8)'; c.setLineDash([11, 8]); c.lineWidth = 4; c.strokeRect(W * 0.455, Q * 0.27, W * 0.09, Q * 0.2); c.beginPath(); c.moveTo(0, Q * 0.5); c.lineTo(W * 0.41, Q * 0.5); c.moveTo(W * 0.59, Q * 0.5); c.lineTo(W, Q * 0.5); c.stroke(); c.setLineDash([]); c.fillStyle = tc === '#FFC31F' ? '#EE3E32' : '#FFC31F'; [0.425, 0.575].forEach((x) => { c.beginPath(); c.arc(W * x, Q * 0.21, 15, 0, 7); c.fill(); }); }, { alpha: true }),
      perfecto: () => { habit(H * 0.39, (c, W, Q) => { fond(c, W, Q, tc); V0(c, W, Q, 0.055, 0.85, clair(tc) ? NOIR : '#F4F4FA'); c.strokeStyle = '#D5DAE8'; c.lineWidth = 8; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(W * 0.557, 0); c.lineTo(W * 0.5, Q * 0.85); c.lineTo(W * 0.5, Q); c.stroke(); c.setLineDash([]); c.fillStyle = nuance(tc, clair(tc) ? 0.7 : 1.9); [[-1, 0.445], [1, 0.555]].forEach(([k, x]) => { c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + k * 0.05), 0); c.lineTo(W * (x + k * 0.032), Q * 0.42); c.lineTo(W * (x - k * 0.022), Q * 0.42); c.fill(); }); c.fillStyle = nuance(tc, 0.6); c.fillRect(0, Q * 0.62, W, Q * 0.12); c.fillStyle = '#E6EAF5'; for (let q = 0; q < 40; q++) { c.beginPath(); c.arc((q + 0.5) * W / 40, Q * 0.68, 7, 0, 7); c.fill(); } c.fillRect(W * 0.485, Q * 0.6, W * 0.03, Q * 0.16); }, { rug: 0.22, off: 0.04 }); [0.3, 0.7].forEach((u) => [0, 1, 2].forEach((i) => this.dresser(maille(geo.cone(8), this.acier, { s: [0.035, 0.08, 0.035] }), u + (i - 1) * 0.035, H * 0.35, 0.06))); },
      smoking: () => habit(H * 0.39, (c, W, Q) => { fond(c, W, Q, tc); V0(c, W, Q, 0.055, 0.78, BLANC); c.fillStyle = nuance(tc, clair(tc) ? 0.75 : 1.9); [[-1, 0.445], [1, 0.555]].forEach(([k, x]) => { c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + k * 0.035), 0); c.lineTo(W * (x + k * 0.026), Q * 0.34); c.lineTo(W * 0.5, Q * 0.8); c.fill(); }); c.fillStyle = NOIR; [0.24, 0.46].forEach((y) => { c.beginPath(); c.arc(W / 2, Q * y, 7, 0, 7); c.fill(); }); c.fillStyle = '#EE3E32'; c.fillRect(W * 0.6, Q * 0.34, W * 0.03, Q * 0.08); }, { off: 0.035, rug: 0.5 }),
      tutu: () => { habit(y1, (c, W, Q) => { fond(c, W, Q, tc); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 137) % W, (i * 61) % Q, 5, 0, 7); c.fill(); } }, { rug: 0.35 }); const x = new THREE.Color(tc).lerp(new THREE.Color('#fff'), 0.35).getStyle(); [0, 1, 2].forEach((i) => volant(H * (0.13 + i * 0.035), 0.4 - i * 0.05, 14 + i, 0.045, this.mat(i % 2 ? tc : x, { double: true, rug: 0.8 }), 0.12)); },
      kilt: () => { habit(H * 0.27, (c, W, Q) => ecossais(c, W, Q, 16)); volant(H * 0.15, 0.13, 26, 0.004, this.mat('#fff', { map: toileTexture(256, 128, (c, W, Q) => ecossais(c, W, Q, 4), { repete: [1, 1] }), cle: 'kilt', double: true }), 0.22); this.corps.add(this.anneau(H * 0.27, 0.035, this.mat('#5A3825'), 0.02)); },
      hawaii: () => habit(H * 0.375, (c, W, Q) => { fond(c, W, Q, tc); const fl = ['#FFFFFF', '#FFC31F', '#FF7DA8', '#EE3E32']; for (let i = 0; i < 30; i++) { const x = (i * 211) % W, y = (i * 97) % Q; c.save(); c.translate(x, y); c.rotate(i); c.scale(1.35, 1.35); c.fillStyle = '#1E9E4A'; c.beginPath(); c.ellipse(34, 0, 34, 11, 0, 0, 7); c.fill(); c.fillStyle = fl[i % 4]; for (let p = 0; p < 5; p++) { c.rotate(1.2566); c.beginPath(); c.ellipse(15, 0, 15, 10, 0, 0, 7); c.fill(); } c.fillStyle = '#FFC31F'; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.restore(); } c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(W * 0.498, 0, W * 0.004, Q); c.fillStyle = BLANC; [0.2, 0.45, 0.7].forEach((y) => { c.beginPath(); c.arc(W * 0.5, Q * y, 8, 0, 7); c.fill(); }); }),
      noel: () => habit(H * 0.39, (c, W, Q) => { fond(c, W, Q, '#C4202E'); const p = 12, px = (x, y, k) => { c.fillStyle = k; c.fillRect(x * p, y * p, p + 0.5, p + 0.5); }; for (let x = 0; x < W / p; x++) { [1, 15].forEach((y) => { px(x, y, x % 2 ? BLANC : '#1E7A3C'); px(x, y + 1, x % 4 < 2 ? '#1E7A3C' : BLANC); }); } const cerf = ['1000001', '1010101', '0111110', '0011100', '0022200', '0011100', '0003000'], sapin = ['0003000', '0011100', '0111110', '0011100', '0111110', '1111111', '0001000']; for (let q = 0; q < 12; q++) { const l = q % 2 ? sapin : cerf, ox = Math.round(W / p / 2 - 3.5 + (q - 6) * 10.6); l.forEach((r, y) => [...r].forEach((v, x) => { if (v !== '0') px(ox + x, 5 + y, v === '3' ? '#FFC31F' : v === '2' ? NOIR : q % 2 ? '#2BB673' : '#FFE3B8'); })); } }, { off: 0.045, rug: 0.95 }),
      sport: () => habit(H * 0.375, (c, W, Q) => { fond(c, W, Q, tc); const k = clair(tc) ? NOIR : BLANC; c.fillStyle = k; c.fillRect(0, Q * 0.7, W, Q * 0.06); c.font = `900 ${Q * 0.62}px "Bagel Fat One", Impact, sans-serif`; c.textAlign = 'center'; c.fillText('10', W / 2, Q * 0.62); c.fillText('10', 0, Q * 0.62); c.fillText('10', W, Q * 0.62); c.fillStyle = clair(tc) ? '#3358F4' : NOIR; c.fillRect(0, Q * 0.76, W, Q); }, { rug: 0.5 }),
      astronaute: () => { habit(H * 0.39, (c, W, Q) => { fond(c, W, Q, '#F4F6FF'); c.strokeStyle = '#C3CADF'; c.lineWidth = 5; [0.25, 0.75].forEach((x) => { c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * x, Q); c.stroke(); }); c.fillStyle = '#5C6480'; c.beginPath(); c.roundRect(W * 0.42, Q * 0.3, W * 0.16, Q * 0.34, 14); c.fill(); [['#EE3E32', 0.445], ['#FFC31F', 0.48], ['#2BB673', 0.515]].forEach(([k, x]) => { c.fillStyle = k; c.beginPath(); c.arc(W * (x + 0.01), Q * 0.41, 9, 0, 7); c.fill(); }); c.fillStyle = '#3DF5C4'; c.fillRect(W * 0.44, Q * 0.49, W * 0.12, Q * 0.08); c.fillStyle = tc; c.fillRect(0, Q * 0.74, W, Q * 0.07); }, { off: 0.055, rug: 0.4 }); this.corps.add(this.anneau(H * 0.385, 0.06, this.acier, 0.03)); },
      squelette: () => habit(H * 0.385, (c, W, Q) => { fond(c, W, Q, NOIR); c.fillStyle = c.strokeStyle = BLANC; c.lineWidth = 17; for (let i = 0; i < 3; i++) { const y = Q * (0.12 + i * 0.17); [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(W * (0.5 + s * 0.014), y); c.quadraticCurveTo(W * (0.5 + s * (0.1 - i * 0.015)), y - 8, W * (0.5 + s * (0.1 - i * 0.015)), y + Q * 0.1); c.stroke(); }); } for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(W * 0.488, Q * (0.05 + i * 0.13), W * 0.024, Q * 0.1, 7); c.fill(); } c.beginPath(); c.ellipse(W * 0.465, Q * 0.77, W * 0.032, Q * 0.08, 0.5, 0, 7); c.ellipse(W * 0.535, Q * 0.77, W * 0.032, Q * 0.08, -0.5, 0, 7); c.fill(); }),
    };
    T[f.tenue]?.();

    const yc = H * 0.375, or = this.or;
    const pendre = (g, y, off = 0.05) => { this.surFace(g, 0, y, off); g.rotation.set(0, 0, 0); this.ballants.push(new Ballant(g, { raideur: 60, amorti: 3.5, force: 0.6 })); };
    const K = {
      noeud: () => { const g = new THREE.Group(), m = this.mat('#EE3E32', { rug: 0.4 }); [-1, 1].forEach((s) => g.add(maille(geo.cone(16), m, { p: [s * 0.13, 0, 0], r: [0, 0, s * Math.PI / 2], s: [0.13, 0.24, 0.07] }))); g.add(maille(geo.boule(14), m, { s: [0.06, 0.07, 0.06] })); pendre(g, yc, 0.06); },
      cravate: () => { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-0.045, 0); s.lineTo(0.045, 0); s.lineTo(0.09, -0.42); s.lineTo(0, -0.54); s.lineTo(-0.09, -0.42); s.closePath(); g.add(maille(relief(s, 0.02, 0.015), this.mat('#EE3E32', { rug: 0.5 })), maille(geo.bloc(0.13, 0.1, 0.07, 0.03), this.mat('#B5231A', { rug: 0.5 }))); pendre(g, yc, 0.06); g.rotation.x = 0; },
      echarpe: () => { const m = this.mat('#fff', { map: toileTexture(256, 32, (c, W, Q) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#FFC31F' : '#EE3E32'; c.fillRect((i * W) / 16, 0, W / 16 + 1, Q); } }), rug: 0.95, cle: 'echarpe' }); this.corps.add(this.anneau(yc, 0.095, m, 0.05)); const g = new THREE.Group(); g.add(maille(fuseau([[0, 0.03, 0], [0.02, -0.25, 0.06], [0.05, -0.52, 0.03]], 0.09, 0.1, { cotes: 10 }), this.mat('#EE3E32', { rug: 0.95 }))); this.surFace(g, V.a(yc) * 0.45, yc, 0.1); g.rotation.set(0, 0, 0); this.ballants.push(new Ballant(g, { raideur: 45, amorti: 3, force: 1 })); },
      clous: () => { this.corps.add(this.anneau(yc, 0.06, this.mat(NOIR, { rug: 0.25 }), 0.015)); for (let i = 0; i < 13; i++) this.dresser(maille(geo.cone(10), this.acier, { s: [0.042, 0.17, 0.042] }), i / 13, yc, 0.13); },
      chaine: () => { const n = 26; for (let i = 0; i < n; i++) { const u = i / n, y = yc - 0.17 * lisse(1 - Math.abs(u - 0.5) / 0.28), g = new THREE.Group(); this.dresser(g, u, y, 0.045); g.add(maille(geo.tore(0.3), or, { s: 0.055, r: i % 2 ? [Math.PI / 2, 0, 0] : [0, 0, 0] })); } const g = new THREE.Group(); g.add(maille(geo.cyl(1, 1, 32), or, { r: [Math.PI / 2, 0, 0], s: [0.14, 0.045, 0.14] }), maille(relief(etoile(), 0.1, 0.05), this.mat('#FFF1B8', { metal: 0.6, rug: 0.2 }), { p: [0, 0, 0.03], s: 0.075 })); pendre(g, yc - 0.27, 0.07); },
      fraise: () => { volant(yc, 0.34, 18, 0.06, this.mat(BLANC, { double: true, rug: 0.8 }), -0.02); volant(yc - 0.05, 0.31, 18, 0.06, this.mat('#EEF0FA', { double: true, rug: 0.8 }), 0.02); },
      fleurs: () => { const cs = ['#FF5FA2', '#FFC31F', '#FFFFFF', '#FF8A1F', '#8B42E3']; for (let i = 0; i < 18; i++) { const u = i / 18, y = yc - 0.1 * lisse(1 - Math.abs(u - 0.5) / 0.3), g = new THREE.Group(); this.dresser(g, u, y, 0.05); for (let p = 0; p < 5; p++) { const t = (p / 5) * 6.283; g.add(maille(geo.boule(8), this.mat(cs[i % 5], { rug: 0.7 }), { p: [Math.cos(t) * 0.055, 0.02, Math.sin(t) * 0.055], s: [0.05, 0.025, 0.05] })); } g.add(maille(geo.boule(8), this.mat('#FFD84D'), { p: [0, 0.04, 0], s: 0.032 })); } },
      bandana: () => { const m = this.mat('#fff', { map: toileTexture(128, 128, (c, W) => { c.fillStyle = '#EE3E32'; c.fillRect(0, 0, W, W); c.fillStyle = BLANC; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(((i % 4) + 0.5) * W / 4, (Math.floor(i / 4) + 0.5) * W / 4, W * 0.035, 0, 7); c.fill(); } }, { repete: [4, 1] }), rug: 0.85, cle: 'bandana' }); this.corps.add(maille(V.peau((u) => yc - 0.05 - 0.3 * lisse(1 - Math.abs(u - 0.5) / 0.14), yc + 0.05, 0.065, 66, 6), m)); },
      grelot: () => { this.corps.add(this.anneau(yc, 0.05, this.mat('#EE3E32', { rug: 0.4 }), 0.015)); const g = new THREE.Group(); g.add(maille(geo.boule(20), or, { p: [0, -0.1, 0.02], s: 0.115 }), maille(geo.boule(8), this.mat(NOIR), { p: [0, -0.14, 0.12], s: 0.025 }), maille(geo.bloc(0.15, 0.018, 0.02, 0.005), this.mat(NOIR), { p: [0, -0.11, 0.128] })); pendre(g, yc, 0.07); },
    };
    K[f.cou]?.();
  }
  anneau(y, r, m, off = 0) { const pts = Array.from({ length: 40 }, (_, i) => this.V.P(i / 40, y, off)); return maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, r, 9, true), m); }

  // ---------- dos, main, pieds ----------
  batirDos() {
    const { V, f } = this, y = V.H * 0.5, G = new THREE.Group(); G.position.set(0, y, -V.a(y) * V.D);
    const battre = (g, s, amp, v, base = 0.35) => this.tics.push((t) => { g.rotation.y = s * (base + amp * Math.sin(t * v * (1 + this.agite * 1.6))); });
    const paire = (dessin, mat, { ep = 0.04, amp = 0.3, v = 3, k = 1 } = {}) => [-1, 1].forEach((s) => { const g = new THREE.Group(); G.add(g); g.position.x = s * 0.08; const sh = new THREE.Shape(); dessin(sh); const m = maille(relief(sh, ep, 0.03), mat, { s: [s * k, k, k] }); if (s < 0) { m.scale.x = k; m.rotation.y = Math.PI; } g.add(m); battre(g, s, amp, v); });
    const D = {
      ange: () => { paire((s) => { s.moveTo(0, 0); s.bezierCurveTo(0.2, 0.5, 0.6, 0.75, 1.05, 0.7); s.bezierCurveTo(1.0, 0.5, 0.95, 0.42, 0.98, 0.34); s.bezierCurveTo(0.85, 0.3, 0.82, 0.2, 0.84, 0.08); s.bezierCurveTo(0.7, 0.06, 0.65, -0.05, 0.66, -0.16); s.bezierCurveTo(0.4, -0.12, 0.2, -0.2, 0, -0.2); }, this.mat('#FFFFFF', { rug: 0.8 }), { amp: 0.25, v: 3.5 }); },
      dragon: () => { paire((s) => { s.moveTo(0, 0); s.lineTo(0.35, 0.62); s.lineTo(1.15, 0.85); s.quadraticCurveTo(0.95, 0.5, 1.12, 0.2); s.quadraticCurveTo(0.82, 0.3, 0.72, -0.08); s.quadraticCurveTo(0.45, 0.12, 0.3, -0.2); s.quadraticCurveTo(0.15, -0.02, 0, -0.15); }, this.mat('#C9281E', { rug: 0.35 }), { amp: 0.35, v: 4 }); },
      papillon: () => { const map = toileTexture(256, 256, (c, W) => { const g = c.createLinearGradient(0, 0, W, W); g.addColorStop(0, '#1FC4E8'); g.addColorStop(0.5, '#FF5FA2'); g.addColorStop(1, '#FFC31F'); c.fillStyle = g; c.fillRect(0, 0, W, W); }, { repete: [0.8, 0.8] }); paire((s) => { s.moveTo(0, 0.05); s.bezierCurveTo(0.2, 0.9, 1.2, 1.05, 1.1, 0.45); s.bezierCurveTo(1.05, 0.15, 0.7, 0.08, 0.55, 0.05); s.bezierCurveTo(0.95, -0.05, 0.9, -0.62, 0.55, -0.58); s.bezierCurveTo(0.25, -0.55, 0.1, -0.2, 0, -0.05); }, this.mat('#fff', { map, cle: 'pap', rug: 0.3 }), { ep: 0.02, amp: 0.55, v: 5 }); },
      cape: () => { const H = V.H, g = V.peau((u) => H * 0.02, (u) => H * 0.4, (u, v) => 0.06 + 0.42 * (1 - v) ** 1.4 * Math.max(0, Math.cos((u < 0.5 ? u : 1 - u) * 6)), 60, 14); const idx = []; const I = g.index.array, nu = 60; for (let i = 0; i < I.length; i += 6) { const q = I[i] % (nu + 1); if (q / nu < 0.24 || q / nu >= 0.76) idx.push(...I.slice(i, i + 6)); } g.setIndex(idx); this.corps.add(maille(g, this.mat('#D3132B', { double: true, rug: 0.6 }))); this.corps.add(this.anneau(H * 0.4, 0.035, this.or, 0.04)); },
      jetpack: () => { [-1, 1].forEach((s) => { G.add(maille(geo.capsule(0.17, 0.45), this.mat('#E9ECF7', { rug: 0.3 }), { p: [s * 0.2, 0, -0.18] }), maille(geo.cone(16), this.mat('#EE3E32'), { p: [s * 0.2, 0.46, -0.18], s: [0.15, 0.2, 0.15] }), maille(geo.cyl(0.7, 1), this.mat('#5C6480', { metal: 0.6 }), { p: [s * 0.2, -0.42, -0.18], s: [0.13, 0.12, 0.13] })); const fl = maille(geo.cone(12), this.mat('#FFA21F', { lum: 1.8 }), { p: [s * 0.2, -0.65, -0.18], r: [Math.PI, 0, 0], s: [0.1, 0.35, 0.1], ombre: false }); fl.userData.libre = true; G.add(fl); this.tics.push((t) => { fl.scale.y = 0.2 + 0.06 * Math.sin(t * 31 + s) + this.agite * 0.5; fl.position.y = -0.48 - fl.scale.y / 2; }); }); },
      tortue: () => { const r = V.a(y) * 1.02; G.add(maille(geo.dome(), this.mat('#fff', { map: toileTexture(256, 256, (c, W) => { c.fillStyle = '#2E9E4F'; c.fillRect(0, 0, W, W); c.strokeStyle = '#BFE36B'; c.lineWidth = 9; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { c.beginPath(); for (let p = 0; p < 7; p++) { const a = (p / 6) * 6.283; c.lineTo((i + (j % 2) * 0.5) * W / 5 + Math.cos(a) * 28, j * W / 4 + 25 + Math.sin(a) * 34); } c.stroke(); } }), cle: 'tortue', rug: 0.3 }), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 0.12], s: [r, 0.6, r * 1.15] }), maille(geo.tore(0.12), this.mat('#F2D28A'), { p: [0, 0, 0.08], s: [r, r * 1.15, r] })); },
      requin: () => { const s = new THREE.Shape(); s.moveTo(0, -0.4); s.quadraticCurveTo(0.35, 0.35, 0.75, 0.42); s.quadraticCurveTo(0.42, 0, 0.55, -0.4); s.closePath(); G.add(maille(relief(s, 0.08, 0.04), this.mat('#7D8BA8', { rug: 0.4 }), { r: [0, Math.PI / 2, 0], p: [0, 0.1, 0.12] })); },
      guitare: () => { const g = new THREE.Group(), r = this.mat('#D3132B', { rug: 0.12 }), s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.5, -0.55, -0.45, -0.1, -0.28, 0); s.bezierCurveTo(-0.42, 0.15, -0.4, 0.4, -0.3, 0.42); s.lineTo(-0.1, 0.18); s.lineTo(0.1, 0.18); s.lineTo(0.3, 0.42); s.bezierCurveTo(0.4, 0.4, 0.42, 0.15, 0.28, 0); s.bezierCurveTo(0.45, -0.1, 0.5, -0.55, 0, -0.5); g.add(maille(relief(s, 0.08, 0.03), r), maille(geo.bloc(0.09, 1.1, 0.06, 0.02), this.mat('#5A3825'), { p: [0, 0.65, -0.06] }), maille(geo.bloc(0.16, 0.24, 0.05, 0.03), this.mat(NOIR), { p: [0, 1.25, -0.06] }), maille(geo.bloc(0.2, 0.06, 0.03, 0.01), this.acier, { p: [0, -0.18, -0.09] }), maille(geo.bloc(0.2, 0.06, 0.03, 0.01), this.acier, { p: [0, 0.02, -0.09] })); g.rotation.z = 0.7; g.position.set(0.1, 0, -0.08); G.add(g); },
      ballons: () => { const g = new THREE.Group(); G.add(g); [['#EE3E32', -0.45, 1.9, -0.2], ['#FFC31F', 0.4, 2.1, -0.3], ['#1FC4E8', 0, 2.45, -0.15]].forEach(([c, x, h, z]) => g.add(maille(geo.boule(20), this.mat(c, { rug: 0.08 }), { p: [x, h, z], s: [0.3, 0.36, 0.3] }), maille(geo.cone(8), this.mat(c), { p: [x, h - 0.38, z], s: [0.05, 0.07, 0.05] }), maille(fuseau([[0, 0, 0], [x * 0.4, h * 0.5, z], [x, h - 0.4, z]], 0.01, 0.01, { cotes: 5 }), this.mat(BLANC), { ombre: false }))); this.ballants.push(new Ballant(g, { raideur: 18, amorti: 1.6, force: 0.5 })); },
    };
    if (D[f.dos]) { D[f.dos](); this.corps.add(G); if (!['cape', 'ballons'].includes(f.dos)) this.ballants.push(new Ballant(G, { raideur: 110, amorti: 6, force: 0.25 })); }
  }
  batirMain() {
    const { f } = this, g = new THREE.Group(), m = (c, o) => this.mat(c, o); g.position.y = -0.1; this.tient = f.main !== 'aucun';
    // L'objet pointe vers +Y dans son propre repère, puis on le tourne dans la main.
    const a = (...l) => g.add(...l), manche = (c, l, r = 0.032, y = l / 2 - 0.12) => a(maille(geo.cyl(), m(c), { p: [0, y, 0], s: [r, l, r] }));
    const O = {
      pinceau: () => { manche('#D98C3F', 0.85, 0.04); a(maille(geo.cyl(), this.acier, { p: [0, 0.76, 0], s: [0.052, 0.16, 0.052] }), maille(geo.boule(16), m('#EE3E32', { rug: 0.15 }), { p: [0, 0.96, 0], s: [0.075, 0.2, 0.05] })); },
      micro: () => { manche(NOIR, 0.42, 0.055); a(maille(geo.boule(18), this.acier, { p: [0, 0.37, 0], s: 0.125 }), maille(geo.tore(0.2), this.or, { p: [0, 0.27, 0], r: [Math.PI / 2, 0, 0], s: 0.07 })); },
      sabre: () => { manche('#8F96AC', 0.32, 0.055); a(maille(geo.capsule(0.052, 1.05), m('#4DFF9A', { lum: 1.7 }), { p: [0, 0.78, 0], ombre: false })); },
      baguette: () => { manche('#FDFDFF', 0.75, 0.026); const e = maille(relief(etoile(), 0.18, 0.1), m('#FFC31F', { lum: 0.35, rug: 0.2 }), { p: [0, 0.74, 0], s: 0.19 }); a(e); },
      glace: () => { a(maille(geo.cone(20), m('#D9994E', { rug: 0.8 }), { p: [0, 0.14, 0], r: [Math.PI, 0, 0], s: [0.14, 0.42, 0.14] }), maille(geo.boule(18), m('#FF9DB8', { rug: 0.5 }), { p: [0, 0.42, 0], s: 0.17 }), maille(geo.boule(18), m('#A6E8CC', { rug: 0.5 }), { p: [0.03, 0.62, 0], s: 0.145 }), maille(geo.boule(18), m('#FFF3C9', { rug: 0.5 }), { p: [-0.01, 0.79, 0], s: 0.115 }), maille(geo.boule(10), m('#E8212E', { rug: 0.1 }), { p: [0, 0.92, 0], s: 0.05 })); },
      gaufre: () => { a(maille(geo.bloc(0.5, 0.66, 0.1, 0.04), m('#E0A04A', { rug: 0.7 }), { p: [0, 0.34, 0] })); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) a(maille(geo.bloc(0.1, 0.1, 0.03, 0.015), m('#A8672A', { rug: 0.8 }), { p: [(i - 1) * 0.145, 0.12 + j * 0.147, 0.045], ombre: false })); a(maille(geo.boule(16), m(BLANC, { rug: 0.4 }), { p: [0, 0.52, 0.09], s: [0.17, 0.13, 0.08] }), maille(geo.boule(12), m('#E8212E', { rug: 0.15 }), { p: [0, 0.6, 0.16], s: 0.06 })); },
      poulet: () => { const j = m('#FFD24A', { rug: 0.25 }); a(maille(fuseau([[0, -0.1, 0], [0.02, 0.2, 0], [-0.02, 0.45, 0], [0.04, 0.8, 0], [0.12, 0.98, 0]], 0.05, 0.075, { milieu: 0.19, cotes: 14 }), j), maille(geo.boule(16), j, { p: [0.12, 1.02, 0], s: 0.115 }), maille(geo.cone(10), m('#FF8A1F'), { p: [0.27, 1.02, 0], r: [0, 0, -Math.PI / 2], s: [0.05, 0.14, 0.05] })); [-1, 0, 1].forEach((i) => a(maille(geo.boule(10), m('#E8212E'), { p: [0.1 + i * 0.05, 1.14, 0], s: [0.04, 0.07, 0.03] }))); [-1, 1].forEach((s) => a(maille(geo.boule(8), m(NOIR), { p: [0.18, 1.06, s * 0.09], s: 0.022 }), maille(fuseau([[0, 0.42, s * 0.1], [-0.05, 0.3, s * 0.28], [-0.1, 0.15, s * 0.3]], 0.05, 0.02), j))); },
      sucette: () => { manche(BLANC, 0.6, 0.02); a(maille(geo.cyl(1, 1, 36), m('#fff', { map: toileTexture(128, 128, (c) => { const k = ['#EE3E32', '#FFF', '#FF7DA8', '#FFF']; for (let i = 0; i < 16; i++) { c.fillStyle = k[i % 4]; c.beginPath(); c.moveTo(64, 64); for (let r = 0; r <= 64; r += 4) { const t = (i / 16) * 6.283 + r * 0.045; c.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r); } for (let r = 64; r >= 0; r -= 4) { const t = ((i + 1.05) / 16) * 6.283 + r * 0.045; c.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r); } c.fill(); } }), cle: 'sucette', rug: 0.1 }), { p: [0, 0.68, 0], r: [Math.PI / 2, 0, 0], s: [0.26, 0.1, 0.26] })); },
      epee: () => { a(maille(geo.cyl(1, 1, 6), m('#FFC31F'), { p: [0, 0.62, 0], s: [0.075, 0.85, 0.075] }), maille(geo.cone(6), m('#F0C48E', { rug: 0.8 }), { p: [0, 1.15, 0], s: [0.075, 0.22, 0.075] }), maille(geo.cone(6), m(NOIR), { p: [0, 1.225, 0], s: [0.028, 0.08, 0.028] }), maille(geo.bloc(0.42, 0.08, 0.1, 0.03), this.or, { p: [0, 0.16, 0] }), maille(geo.cyl(), m('#5A3825'), { p: [0, 0, 0], s: [0.045, 0.26, 0.045] }), maille(geo.boule(12), m('#FF7DA8'), { p: [0, -0.15, 0], s: 0.07 })); },
      pancarte: () => { manche('#C98A4B', 0.95, 0.032); a(maille(geo.bloc(0.78, 0.5, 0.05, 0.03), m('#fff', { rug: 0.8 }), { p: [0, 0.95, 0] })); const map = toileTexture(256, 160, (c, W, Q) => { c.fillStyle = '#FDFDFF'; c.fillRect(0, 0, W, Q); c.fillStyle = '#EE3E32'; c.font = '700 62px "Bagel Fat One", Impact, sans-serif'; c.textAlign = 'center'; c.fillText('C’EST', W / 2, 68); c.fillText('MOI !', W / 2, 134); }); a(maille(new THREE.PlaneGeometry(0.72, 0.44), m('#fff', { map, cle: 'panc', rug: 0.8 }), { p: [0, 0.95, 0.027], ombre: false })); },
      gant: () => { const c = m('#3358F4', { rug: 0.75 }); a(maille(geo.bloc(0.36, 0.42, 0.16, 0.08), c, { p: [0, 0.3, 0] }), maille(geo.capsule(0.075, 0.5), c, { p: [0.03, 0.7, 0], s: [1, 1, 1] }), maille(geo.capsule(0.06, 0.16), c, { p: [-0.21, 0.4, 0], r: [0, 0, 0.7] })); const t = toileTexture(128, 128, (x, W) => { x.clearRect(0, 0, W, W); x.fillStyle = BLANC; x.font = '700 88px "Bagel Fat One", Impact, sans-serif'; x.textAlign = 'center'; x.fillText('N°1', W / 2, 92, 118); }); a(maille(new THREE.PlaneGeometry(0.3, 0.3), m('#fff', { map: t, trans: true, cle: 'gant' }), { p: [0, 0.28, 0.083], ombre: false })); },
    };
    if (O[f.main]) { O[f.main](); this.brasD.main.add(g); this.objetMain = g; }
  }
  batirPieds() {
    const { f } = this, m = (c, o) => this.mat(c, o);
    this.jambes.forEach((j, i) => {
      const s = i ? 1 : -1, g = new THREE.Group(), a = (...l) => g.add(...l), pc = teinte(f.motifC, 0.4);
      const P = {
        nus: () => { a(maille(geo.boule(18), this.matExtremite, { p: [0, 0.02, 0.07], s: [0.16, 0.1, 0.22] })); [-1, 0, 1].forEach((x) => a(maille(geo.boule(10), this.matExtremite, { p: [x * 0.075, 0.02, 0.27], s: 0.05 }))); },
        baskets: () => { a(maille(geo.boule(20), m('#EE3E32', { rug: 0.4 }), { p: [0, 0.07, 0.07], s: [0.17, 0.14, 0.25] }), maille(geo.bloc(0.33, 0.09, 0.52, 0.04), m(BLANC), { p: [0, -0.02, 0.07] }), maille(geo.boule(14), m(BLANC), { p: [0, 0.03, 0.25], s: [0.13, 0.08, 0.1] })); [0, 1].forEach((k) => a(maille(geo.bloc(0.16, 0.022, 0.03, 0.01), m(BLANC), { p: [0, 0.2 - k * 0.035, 0.06 + k * 0.08], r: [0.5, 0, 0] }))); },
        punk: () => { const n = m(NOIR, { rug: 0.18 }); a(maille(geo.cyl(1, 1.05), n, { p: [0, 0.2, -0.02], s: [0.165, 0.32, 0.165] }), maille(geo.boule(20), n, { p: [0, 0.07, 0.1], s: [0.18, 0.15, 0.24] }), maille(geo.bloc(0.38, 0.14, 0.56, 0.03), m('#3A3748', { rug: 0.7 }), { p: [0, -0.04, 0.07] })); [0, 1].forEach((k) => a(maille(geo.tore(0.12), this.acier, { p: [0, 0.14 + k * 0.13, -0.02], r: [Math.PI / 2, 0, 0], s: 0.172 }))); },
        bottes: () => { const j2 = m('#FFC31F', { rug: 0.12 }); a(maille(geo.cyl(1.12, 1), j2, { p: [0, 0.17, -0.01], s: [0.155, 0.34, 0.155] }), maille(geo.boule(20), j2, { p: [0, 0.03, 0.08], s: [0.17, 0.12, 0.24] }), maille(geo.tore(0.13), j2, { p: [0, 0.34, -0.01], r: [Math.PI / 2, 0, 0], s: 0.17 }), maille(geo.bloc(0.32, 0.05, 0.48, 0.02), m(NOIR), { p: [0, -0.06, 0.06] })); },
        lapin: () => { const b = m('#FFFFFF', { rug: 0.95 }); a(maille(geo.boule(20), b, { p: [0, 0.05, 0.08], s: [0.2, 0.15, 0.28] }), maille(geo.boule(10), m('#FF7DA8'), { p: [0, 0.09, 0.355], s: 0.03 })); [-1, 1].forEach((x) => a(maille(geo.capsule(0.045, 0.15), b, { p: [x * 0.08, 0.26, 0.12], r: [-0.3, 0, -x * 0.25] }), maille(geo.boule(8), m(NOIR, { rug: 0.05 }), { p: [x * 0.075, 0.13, 0.32], s: 0.022 }))); },
        palmes: () => { const sh = new THREE.Shape(); sh.moveTo(-0.13, 0); sh.lineTo(-0.27, 0.58); sh.quadraticCurveTo(0, 0.68, 0.27, 0.58); sh.lineTo(0.13, 0); sh.closePath(); a(maille(relief(sh, 0.05, 0.02), m('#19C9B7', { rug: 0.3 }), { r: [Math.PI / 2, 0, 0], p: [0, -0.02, -0.02] }), maille(geo.boule(16), m('#0E8F83', { rug: 0.3 }), { p: [0, 0.03, 0.04], s: [0.16, 0.12, 0.2] })); },
        rollers: () => { a(maille(geo.cyl(1, 1), m('#FF5FA2'), { p: [0, 0.2, -0.02], s: [0.16, 0.3, 0.16] }), maille(geo.boule(18), m('#FF5FA2'), { p: [0, 0.1, 0.08], s: [0.17, 0.13, 0.23] }), maille(geo.bloc(0.12, 0.08, 0.5, 0.02), m('#3A3748'), { p: [0, 0, 0.06] })); [-1, 1].forEach((x) => [-0.1, 0.22].forEach((z) => a(maille(geo.cyl(), m('#FFC31F'), { p: [x * 0.1, -0.05, z], r: [0, 0, Math.PI / 2], s: [0.075, 0.06, 0.075] })))); },
        sabots: () => { const b = m('#E3B06A', { rug: 0.6 }); a(maille(geo.boule(20), b, { p: [0, 0.03, 0.06], s: [0.18, 0.15, 0.26] }), maille(fuseau([[0, 0.02, 0.22], [0, 0.06, 0.38], [0, 0.2, 0.45]], 0.09, 0.02), b), maille(geo.boule(10), m('#EE3E32'), { p: [0, 0.15, 0.17], s: [0.05, 0.03, 0.05] })); },
      };
      P[f.pieds](); void pc; void s; g.position.y = 0.07; j.bout.add(g); j.pied = g; g.scale.x = 1;
    });
  }

  // ---------- animation ----------
  // Programme de dessin animé : [délai en secondes, action]
  plan(etapes, garder = false) { if (!garder) this.programme = []; for (const [d, f] of etapes) this.programme.push({ t: this.t + d, f }); return this; }
  bondir(h = 0.8, d = 0.5) { this.vol = { t0: this.t, h, d }; }
  lever(gA, gP, dA = gA, dP = gP) { this.pose = { gA, gP, dA, dP }; }
  relacher() { this.pose = null; }
  get enAction() { return this.programme.length > 0 || !!this.vol || this.t < this.danseFin; }
  // Anticipation, étirement, écrasement à l'atterrissage
  sauter({ h = 0.75, d = 0.5, surSol } = {}) {
    const e = this.def.etire;
    return this.plan([
      [0, () => { e.cible = 0.62; this.lever(-0.5, -0.6); this.oeil.cible = 0.8; }],
      [0.17, () => { e.cible = 1.3; this.def.elan(1.1); this.bondir(h, d); this.lever(2.5, 0.8); this.oeil.cible = 1.2; this.bouche.cible = 1.25; }],
      [0.17 + d * 0.55, () => { e.cible = 1.12; this.lever(2.1, 1.4); }],
      [0.17 + d, () => { e.cible = 1; this.def.choc(1.35); this.relacher(); this.oeil.cible = 1; this.bouche.cible = 1; surSol?.(); }],
    ]);
  }
  coucou() { const e = this.def; return this.plan([[0, () => { e.etire.cible = 1.08; e.pliX.cible = -0.22; this.pose = { gA: 2.6, gP: 0.5, dA: 0.5, dP: 0.5, agite: 1 }; this.bouche.cible = 1.2; }], [1.7, () => { e.etire.cible = 1; e.pliX.cible = 0; this.relacher(); this.bouche.cible = 1; }]]); }
  surprise() { const e = this.def; return this.plan([[0, () => { e.etire.cible = 0.55; this.oeil.cible = 0.25; this.lever(-0.3, 0.2); }], [0.2, () => { e.etire.cible = 1.38; e.elan(1.4); this.oeil.cible = 1.6; this.oeil.pousser(9); this.bouche.cible = 1.5; this.lever(2.7, -0.4); this.bondir(0.35, 0.3); }], [0.5, () => { e.choc(0.6); e.etire.cible = 1.15; }], [1.1, () => { e.etire.cible = 1; this.oeil.cible = 1; this.bouche.cible = 1; this.relacher(); }]]); }
  pirouette() { const e = this.def; return this.plan([[0, () => { e.torsion.cible = -0.9; e.etire.cible = 0.75; }], [0.25, () => { e.torsion.cible = 0.7; e.etire.cible = 1.2; this.lever(1.9, 0.2); this.bondir(0.55, 0.55); this.spin = { t0: this.t, d: 0.6 }; }], [0.8, () => { e.torsion.cible = 0; e.etire.cible = 1; e.choc(1.2); this.relacher(); }]]); }
  rigoler() { const l = []; for (let i = 0; i < 7; i++) l.push([i * 0.15, () => { this.def.etire.pousser(i % 2 ? 4 : -5); this.def.pliZ.cible = -0.25; this.oeil.cible = 0.35; this.bouche.cible = 1.4; }]); l.push([1.1, () => { this.def.pliZ.cible = 0; this.oeil.cible = 1; this.bouche.cible = 1; }]); return this.plan(l); }
  danser(d = 3) { this.danseFin = this.t + d; this.danseDebut = this.t; }
  triste(d = 3) { this.tristeFin = this.t + d; }
  feter() { const f = Math.random(); if (f < 0.4) this.pirouette(); else if (f < 0.8) this.sauter({ h: 0.9 }); else this.danser(1.6); }
  regarder(x, y) { this.regardX.cible = x; this.regardY.cible = y; }

  tic(dt) {
    this.t += dt; const t = this.t, d = this.def, h = this.f.humeur;
    // Étapes du programme arrivées à échéance
    if (this.programme.length) { const dus = this.programme.filter((p) => p.t <= t); if (dus.length) { this.programme = this.programme.filter((p) => p.t > t); dus.forEach((p) => p.f()); } }
    const danse = t < this.danseFin, triste = t < (this.tristeFin || 0);
    this.agite = danse || this.vol ? 1 : 0;
    const p = { gA: 0.42, gP: 0.35, dA: this.tient ? 1.15 : 0.42, dP: this.tient ? 0.9 : 0.35, avG: 0, avD: this.tient ? -0.35 : 0 };
    let ry = 0, dy = 0;
    if (!this.programme.length && !this.vol) {
      // Caractère au repos
      let e = 1 + 0.025 * Math.sin(t * 2.6), px = 0, pz = 0, to = 0;
      if (h === 'mignon') { px = 0.13 * Math.sin(t * 1.7); e = 1 + 0.04 * Math.sin(t * 3.4); p.gA += 0.12 * Math.sin(t * 3.4); }
      if (h === 'punk') { const b = Math.max(0, Math.sin(t * 7.5)); pz = 0.34 * b; e = 1 - 0.07 * b; p.gA = 0.7; }
      if (h === 'dejante') { px = 0.3 * Math.sin(t * 2.3) * Math.sin(t * 0.9); to = 0.6 * Math.sin(t * 1.9); e = 1 + 0.07 * Math.sin(t * 5.1); p.gA += 0.8 * Math.max(0, Math.sin(t * 1.3)); if (Math.random() < dt * 0.35) { d.pencher(Math.random() < 0.5 ? 5 : -5); d.gelee += 0.05; } }
      if (h === 'zen') { dy = 0.2 + 0.09 * Math.sin(t * 1.5); e = 1 + 0.04 * Math.sin(t * 1.5 + 1); p.gA = 1.0; p.gP = -1.2; }
      if (h === 'diva') { px = 0.2 * Math.sin(t * 1.9); to = 0.35 * Math.sin(t * 1.9 + 0.8); ry = 0.3 * Math.sin(t * 0.7); p.gA = 1.05; p.gP = -2.1; }
      if (h === 'timide') { e = 0.93 + 0.015 * Math.sin(t * 2.4); pz = 0.12; px = 0.07 * Math.sin(t * 1.2); p.gA = 0.12; p.gP = -0.7; ry = 0.25 * Math.sin(t * 0.5); }
      if (h === 'robot') { const q = Math.floor(t * 1.6); px = [0, 0.16, 0, -0.16][q % 4]; to = [0, 0.3, 0, -0.3][(q >> 1) % 4]; p.gA = [0.4, 1.4, 0.4, 0.9][q % 4]; p.gP = 0.02; }
      if (h === 'disco') { px = 0.2 * Math.sin(t * 5); e = 1 + 0.06 * Math.cos(t * 10); p.gA = 1.3 + 1.1 * Math.sin(t * 5); }
      if (danse) { const b = (t - this.danseDebut) * 7; px = 0.42 * Math.sin(b); e = 1 + 0.15 * Math.cos(b * 2); to = 0.45 * Math.sin(b / 2); dy = 0.13 * Math.abs(Math.sin(b)); p.gA = 1.7 + 1.0 * Math.sin(b); p.dA = 1.7 - 1.0 * Math.sin(b); p.gP = p.dP = 0.9 * Math.cos(b); }
      if (triste) { pz = 0.42; e = 0.8 + 0.02 * Math.sin(t * 2); px = 0.06 * Math.sin(t); p.gA = 0.05; p.dA = 0.1; p.gP = p.dP = -0.1; dy = 0; to = 0; }
      this.oeil.cible = triste ? 0.62 : danse ? 1.08 : 1; this.bouche.cible = danse ? 1.2 : 1;
      d.etire.cible = e; d.pliX.cible = px; d.pliZ.cible = pz; d.torsion.cible = to;
    }
    if (this.pose) { Object.assign(p, { gA: this.pose.gA, gP: this.pose.gP, dA: this.pose.dA, dP: this.pose.dP }); if (this.pose.agite) { p.gA += 0.5 * Math.sin(t * 13); p.gP = 0.6 * Math.cos(t * 13); } }
    // Vol : trajectoire de saut
    if (this.vol) { const k = (t - this.vol.t0) / this.vol.d; if (k >= 1) this.vol = null; else dy = 4 * this.vol.h * k * (1 - k); }
    this.racine.position.y += (dy - this.racine.position.y) * (this.vol || dy === 0 ? 1 : Math.min(1, dt * 10));
    if (this.spin) { const k = (t - this.spin.t0) / this.spin.d; this.racine.rotation.y = k >= 1 ? 0 : lisse(k) * Math.PI * 2; if (k >= 1) this.spin = null; } else this.racine.rotation.y = ry;
    const air = Math.min(1, this.racine.position.y * 3);
    this.brasG.viser(p.gA, p.gP, p.avG); this.brasD.viser(p.dA, p.dP, p.avD);
    this.jambes.forEach((j, i) => j.viser(0.05 + air * 0.25, -air * 0.7, air * (i ? 0.5 : -0.3)));
    // Inertie : tout ce qui bouge laisse le haut du corps et les accessoires en arrière
    const w = this.objet.getWorldPosition(new THREE.Vector3()); w.y += this.racine.position.y;
    if (this.avantPos && dt > 0.0005) {
      const v = w.clone().sub(this.avantPos).divideScalar(dt); if (v.length() > 40) v.set(0, 0, 0);
      const dv = v.clone().sub(this.vit); this.vit.copy(v); dv.clampLength(0, 9);
      const inv = this.objet.getWorldQuaternion(new THREE.Quaternion()).invert(); dv.applyQuaternion(inv);
      d.pliX.pousser(-dv.x * 0.9); d.pliZ.pousser(-dv.z * 0.9);
      this.ballants.forEach((b) => b.secouer(dv.x * 0.9, dv.y * 0.8, dv.z * 0.9));
      this.brasG.angle.pousser(-dv.y * 0.55); this.brasD.angle.pousser(-dv.y * 0.55);
    }
    this.avantPos = w;
    // Regard et clignements
    if (Math.random() < dt * 0.5 && !this.regardFixe) this.regarder((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.9);
    this.clin -= dt; const cl = this.clin < 0 ? Math.max(0.08, Math.abs(this.clin + 0.07) / 0.07) : 1; if (this.clin < -0.14) this.clin = 1.4 + Math.random() * 3.6;
    const o = this.oeil.tic(dt), rx = this.regardX.tic(dt), rry = this.regardY.tic(dt), b = this.bouche.tic(dt);
    for (const y of this.yeux) { y.g.scale.set(Math.max(0.5, 0.45 + o * 0.55), Math.max(0.06, o * (y.robot ? 1 : cl)), 1); if (y.regard) y.regard.position.set((y.x0 || 0) + rx * y.r * 0.3, rry * y.r * 0.3, 0); }
    if (this.mBouche) this.mBouche.scale.set(0.6 + b * 0.4, b, 1);
    if (this.helice) this.helice.rotation.y += dt * (3 + this.agite * 22 + Math.abs(this.vit.y) * 6);
    if (this.objetMain) this.objetMain.rotation.set(0.25, 0, -this.brasD.angle.v - this.brasD.pli.v - 0.15);
    for (const f2 of this.tics) f2(t, dt);
    for (const x of [...this.bras, ...this.jambes, ...this.ballants]) x.tic(dt);
    d.tic(dt);
  }
  detruire() { this.def.detruire(); jeter(this.objet); this.mats.forEach((m) => { m.map?.dispose(); m.dispose(); }); }
}
