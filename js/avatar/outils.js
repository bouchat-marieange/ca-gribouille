// Petite boîte à outils 3D partagée par les avatars, le crayon et le décor.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const memo = new Map();
const G = (cle, f) => { if (!memo.has(cle)) { const g = f(); g.userData.partage = true; memo.set(cle, g); } return memo.get(cle); };
export const geo = {
  boule: (d = 24) => G('b' + d, () => new THREE.SphereGeometry(1, d, Math.round(d * 0.7))),
  dome: (d = 28) => G('d' + d, () => new THREE.SphereGeometry(1, d, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
  cyl: (rh = 1, rb = 1, d = 28, ouvert = false) => G(`c${rh},${rb},${d},${ouvert}`, () => new THREE.CylinderGeometry(rh, rb, 1, d, 1, ouvert)),
  cone: (d = 20) => G('k' + d, () => new THREE.ConeGeometry(1, 1, d)),
  tore: (t = 0.2, arc = Math.PI * 2, d = 36) => G(`t${t},${arc},${d}`, () => new THREE.TorusGeometry(1, t, 12, d, arc)),
  capsule: (r, l) => G(`p${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 6, 16)),
  boite: (r = 0.12) => G('x' + r, () => new RoundedBoxGeometry(1, 1, 1, 3, r)),
  bloc: (w, h, d, r) => G(`X${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 4, r)),
};

export function maille(g, m, { p, r, s, ombre = true } = {}) {
  const x = new THREE.Mesh(g, m);
  if (p) x.position.set(...p);
  if (r) x.rotation.set(...r);
  if (s !== undefined) Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s);
  x.castShadow = ombre; x.receiveShadow = false;
  return x;
}

// Tube qui s'affine : cornes, tentacules, moustaches, mèches.
export function fuseau(points, r0, r1, { seg = 18, cotes = 10, milieu = null } = {}) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const f = c.computeFrenetFrames(seg, false);
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, P = c.getPointAt(t);
    const r = milieu === null ? r0 + (r1 - r0) * t : t < 0.5 ? r0 + (milieu - r0) * Math.sin(t * Math.PI) : r1 + (milieu - r1) * Math.sin(t * Math.PI);
    for (let j = 0; j <= cotes; j++) {
      const a = (j / cotes) * Math.PI * 2;
      const n = f.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a));
      pos.push(P.x + n.x * r, P.y + n.y * r, P.z + n.z * r); uv.push(j / cotes, t);
      if (i < seg && j < cotes) { const q = i * (cotes + 1) + j; idx.push(q, q + cotes + 1, q + 1, q + 1, q + cotes + 1, q + cotes + 2); }
    }
  }
  const bouts = [[0, 1], [seg, -1]];
  for (const [i] of bouts) {
    const P = c.getPointAt(i / seg), k = pos.length / 3; pos.push(P.x, P.y, P.z); uv.push(0.5, 0.5);
    for (let j = 0; j < cotes; j++) { const q = i * (cotes + 1) + j; i ? idx.push(k, q + 1, q) : idx.push(k, q, q + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // Le sens des faces dépend du repère de la courbe : on vérifie et on retourne si besoin.
  const n = g.attributes.normal, p0 = c.getPointAt(0.5), k = Math.floor(seg / 2) * (cotes + 1);
  const v = new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]).sub(p0);
  if (v.dot(new THREE.Vector3(n.getX(k), n.getY(k), n.getZ(k))) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}

export function forme(points) { const s = new THREE.Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
export function etoile(n = 5, r1 = 1, r2 = 0.46) { return forme(Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? r2 : r1; return [Math.cos(a) * r, Math.sin(a) * r]; })); }
export function coeur() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.95); s.bezierCurveTo(-0.35, -0.55, -1.1, -0.15, -1.05, 0.4); s.bezierCurveTo(-1, 0.95, -0.25, 1.02, 0, 0.45);
  s.bezierCurveTo(0.25, 1.02, 1, 0.95, 1.05, 0.4); s.bezierCurveTo(1.1, -0.15, 0.35, -0.55, 0, -0.95); return s;
}
export const eclairForme = () => forme([[0.15, 1], [-0.55, -0.12], [-0.05, -0.12], [-0.25, -1], [0.6, 0.22], [0.08, 0.22], [0.42, 1]]);
export const croixForme = () => { const e = 0.28, L = 0.95; const p = [[-e, L], [e, L], [e, e], [L, e], [L, -e], [e, -e], [e, -L], [-e, -L], [-e, -e], [-L, -e], [-L, e], [-e, e]]; const c = Math.SQRT1_2; return forme(p.map(([x, y]) => [x * c - y * c, x * c + y * c])); };
export function relief(shape, ep = 0.3, biseau = 0.08) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: ep, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -ep / 2); return g;
}

export function toileTexture(w, h, dessiner, { repete = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dessiner(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repete); }
  return t;
}

// Regroupe les mailles sœurs de même matière : bien moins d'appels de dessin.
export function souder(racine) {
  const groupes = [];
  racine.traverse((o) => { if (o.children.length > 1) groupes.push(o); });
  for (const o of groupes) {
    const par = new Map();
    for (const c of o.children) {
      if (!c.isMesh || c.isInstancedMesh || c.children.length || c.userData.libre || c.material.transparent) continue;
      const k = c.material.uuid + c.castShadow;
      if (!par.has(k)) par.set(k, []); par.get(k).push(c);
    }
    for (const l of par.values()) {
      if (l.length < 2) continue;
      const gs = l.map((m) => {
        m.updateMatrix();
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
        g.applyMatrix4(m.matrix);
        if (m.matrix.determinant() < 0) { const p = g.attributes; for (const a of Object.values(p)) { const n = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let q = 0; q < n; q++) { const u = a.array[i * n + q]; a.array[i * n + q] = a.array[(i + 1) * n + q]; a.array[(i + 1) * n + q] = u; } } }
        return g;
      });
      const g = mergeGeometries(gs);
      if (!g) continue;
      const m = new THREE.Mesh(g, l[0].material); m.castShadow = l[0].castShadow;
      l.forEach((x) => { o.remove(x); if (!x.geometry.userData.partage) x.geometry.dispose(); });
      gs.forEach((x) => x.dispose());
      o.add(m);
    }
  }
}

export function jeter(racine) {
  racine.traverse((o) => {
    if (o.geometry && !o.geometry.userData.partage) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach((m) => { if (m.userData.partage) return; m.map?.dispose(); m.dispose(); });
  });
  racine.removeFromParent();
}

export const ondule = (t, v = 1, d = 0) => Math.sin(t * v + d);
export const lisse = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
export { THREE };
