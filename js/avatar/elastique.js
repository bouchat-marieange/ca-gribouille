// Moteur « dessin animé » : écrasement, étirement, pliage, torsion et gelée.
// La déformation est faite dans la carte graphique, dans le repère du personnage :
// le corps, le chapeau, les lunettes et la cape se plient donc tous ensemble.
import { THREE } from './outils.js';

// Ressort amorti : dépasse sa cible puis revient, comme un élastique.
export class Ressort {
  constructor(v = 0, raideur = 170, amorti = 11) { this.v = v; this.cible = v; this.vit = 0; this.k = raideur; this.c = amorti; }
  tic(dt) {
    // Petits pas fixes : reste stable même si l'image saute.
    let reste = Math.min(dt, 0.1);
    while (reste > 0) { const h = Math.min(reste, 1 / 120); this.vit += ((this.cible - this.v) * this.k - this.vit * this.c) * h; this.v += this.vit * h; reste -= h; }
    return this.v;
  }
  pousser(i) { this.vit += i; return this; }
  poser(v) { this.v = this.cible = v; this.vit = 0; return this; }
}

const GLSL = /* glsl */ `
uniform mat4 uRacine; uniform mat4 uRacineInv; uniform vec4 uForme; uniform vec4 uPli; uniform vec2 uGelee;
vec3 deformer(vec3 p){
  float h = p.y / uForme.x;
  float k = clamp(h, 0.0, 1.3);
  // volume constant : plus c'est écrasé, plus c'est large
  float sy = uForme.y;
  float large = inversesqrt(max(sy, 0.12));
  float ventre = 1.0 + (large - 1.0) * (0.65 + 0.7 * sin(3.14159 * clamp(h, 0.0, 1.0)));
  ventre *= 1.0 + uGelee.x * sin(k * 9.0 - uGelee.y);
  p.xz *= max(ventre, 0.3);
  p.y *= sy;
  // torsion
  float a = uPli.w * k; float c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  // pliage en arc de cercle
  float angle = length(uPli.xy);
  if (angle > 0.0005) {
    vec2 d = uPli.xy / angle;
    float H = uForme.x * sy;
    float b = angle * clamp(p.y / H, -0.2, 1.6);
    float lat = dot(p.xz, d);
    vec2 perp = p.xz - d * lat;
    float R = H / angle;
    float y0 = p.y - b * R;
    p.xz = perp + d * (R - (R - lat) * cos(b) + y0 * sin(b));
    p.y = (R - lat) * sin(b) + y0 * cos(b);
  }
  return p;
}`;

const matiereOmbre = new WeakMap();

export class Deformeur {
  constructor(racine, hauteur) {
    this.racine = racine;
    this.u = {
      uRacine: { value: new THREE.Matrix4() }, uRacineInv: { value: new THREE.Matrix4() },
      uForme: { value: new THREE.Vector4(hauteur, 1, 0, 0) }, uPli: { value: new THREE.Vector4() }, uGelee: { value: new THREE.Vector2() },
    };
    this.etire = new Ressort(1, 230, 9);
    this.pliX = new Ressort(0, 120, 7);
    this.pliZ = new Ressort(0, 120, 7);
    this.torsion = new Ressort(0, 110, 7);
    this.gelee = 0; this.phase = 0;
    this.ombre = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    this.greffer(this.ombre);
  }
  greffer(m) {
    if (m.userData.elastique) return m;
    m.userData.elastique = true;
    const u = this.u;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n' + GLSL)
        .replace('#include <defaultnormal_vertex>', /* glsl */ `#include <defaultnormal_vertex>
          { mat4 versR = uRacineInv * modelMatrix;
            vec3 pR = (versR * vec4(position, 1.0)).xyz;
            vec3 nR = normalize((versR * vec4(objectNormal / max(vec3(dot(modelMatrix[0].xyz, modelMatrix[0].xyz), dot(modelMatrix[1].xyz, modelMatrix[1].xyz), dot(modelMatrix[2].xyz, modelMatrix[2].xyz)), vec3(1e-6)), 0.0)).xyz);
            vec3 t1 = normalize(abs(nR.y) > 0.9 ? cross(nR, vec3(1.0, 0.0, 0.0)) : cross(nR, vec3(0.0, 1.0, 0.0)));
            vec3 t2 = cross(nR, t1);
            vec3 q = deformer(pR);
            vec3 nD = cross(deformer(pR + t1 * 0.01) - q, deformer(pR + t2 * 0.01) - q);
            transformedNormal = normalize((viewMatrix * uRacine * vec4(nD, 0.0)).xyz);
            #ifdef FLIP_SIDED
              transformedNormal = -transformedNormal;
            #endif
          }`)
        .replace('#include <project_vertex>', /* glsl */ `
          vec4 mvPosition = viewMatrix * uRacine * vec4(deformer((uRacineInv * modelMatrix * vec4(transformed, 1.0)).xyz), 1.0);
          gl_Position = projectionMatrix * mvPosition;`);
    };
    m.customProgramCacheKey = () => 'elastique';
    return m;
  }
  habiller(objet) {
    objet.traverse((o) => {
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => this.greffer(m));
      o.customDepthMaterial = this.ombre;
      o.frustumCulled = false; // la forme réelle déborde de la boîte calculée
    });
  }
  // Un choc : le corps s'écrase, vibre et ondule
  choc(force = 1) { this.etire.pousser(-7 * force); this.gelee = Math.min(0.16, this.gelee + 0.07 * force); }
  elan(force = 1) { this.etire.pousser(8 * force); }
  pencher(x, z = 0) { this.pliX.pousser(x); this.pliZ.pousser(z); }
  tic(dt) {
    this.etire.tic(dt); this.pliX.tic(dt); this.pliZ.tic(dt); this.torsion.tic(dt);
    this.phase += dt * 24; this.gelee *= Math.exp(-dt * 3.2);
    const { u } = this;
    u.uForme.value.y = Math.min(1.75, Math.max(0.42, this.etire.v));
    u.uPli.value.set(limite(this.pliX.v, 1.5), limite(this.pliZ.v, 1.5), 0, limite(this.torsion.v, 2.4));
    u.uGelee.value.set(this.gelee, this.phase);
    this.racine.updateWorldMatrix(true, false);
    u.uRacine.value.copy(this.racine.matrixWorld);
    u.uRacineInv.value.copy(this.racine.matrixWorld).invert();
  }
  // Où se retrouve un point du corps après déformation (pour y accrocher une bulle, une étiquette)
  detruire() { this.ombre.dispose(); }
}
const limite = (x, m) => Math.max(-m, Math.min(m, x));

// Membre en caoutchouc, façon dessins animés des années 30 : un tuyau souple sans coude.
// Part de l'origine vers -Y, se courbe d'un angle total « pli » dans le plan XY local, longueur « long ».
export class Boudin {
  constructor(matiere, { long = 0.55, r0 = 0.1, r1 = 0.09, seg = 12, cotes = 10 } = {}) {
    Object.assign(this, { long, r0, r1, seg, cotes });
    const n = (seg + 1) * (cotes + 1);
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2), idx = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= cotes; j++) {
      const q = i * (cotes + 1) + j; uv[q * 2] = j / cotes; uv[q * 2 + 1] = i / seg;
      if (i < seg && j < cotes) idx.push(q, q + 1, q + cotes + 1, q + 1, q + cotes + 2, q + cotes + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.maille = new THREE.Mesh(g, matiere); this.maille.castShadow = true; this.maille.userData.libre = true;
    this.groupe = new THREE.Group(); this.groupe.add(this.maille);
    this.bout = new THREE.Group(); this.groupe.add(this.bout);
    this.angle = new Ressort(0, 130, 7.5);   // orientation à l'attache
    this.avant = new Ressort(0, 130, 9);     // vers l'avant / l'arrière
    this.pli = new Ressort(0.4, 95, 6);      // courbure : la plus molle, elle traîne derrière
    this.etire = new Ressort(1, 200, 9);
    this.former();
  }
  former() {
    const { seg, cotes, pos, nor } = this;
    const L = this.long * Math.max(0.4, this.etire.v), pli = this.pli.v || 1e-4;
    const fin = 1 / Math.sqrt(Math.max(0.4, this.etire.v));
    let q = 0, x = 0, y = 0;
    for (let i = 0; i <= seg; i++) {
      const s = i / seg, a = pli * s;
      const R = L / pli;
      x = R * (1 - Math.cos(a)); y = -R * Math.sin(a);
      const r = (this.r0 + (this.r1 - this.r0) * s) * fin;
      const cx = Math.cos(a), sx = Math.sin(a); // normale dans le plan de courbure
      for (let j = 0; j <= cotes; j++, q += 3) {
        const b = (j / cotes) * Math.PI * 2, u = Math.cos(b), w = Math.sin(b);
        nor[q] = cx * u; nor[q + 1] = sx * u; nor[q + 2] = w;
        pos[q] = x + nor[q] * r; pos[q + 1] = y + nor[q + 1] * r; pos[q + 2] = w * r;
      }
    }
    this.maille.geometry.attributes.position.needsUpdate = true;
    this.maille.geometry.attributes.normal.needsUpdate = true;
    this.bout.position.set(x, y, 0);
    this.bout.rotation.z = pli;
  }
  tic(dt) {
    this.angle.tic(dt); this.avant.tic(dt); this.pli.tic(dt); this.etire.tic(dt);
    this.groupe.rotation.set(this.avant.v, 0, this.angle.v);
    this.former();
  }
  viser(angle, pli = 0.3, avant = 0, etire = 1) { this.angle.cible = angle; this.pli.cible = pli; this.avant.cible = avant; this.etire.cible = etire; }
}

// Balance secondaire : chapeau, cheveux et ailes suivent avec du retard.
export class Ballant {
  constructor(objet, { raideur = 90, amorti = 5, force = 1 } = {}) {
    this.o = objet; this.f = force; this.x = new Ressort(0, raideur, amorti); this.z = new Ressort(0, raideur, amorti); this.y = new Ressort(0, raideur * 1.6, amorti * 1.3);
    this.rx = objet.rotation.x; this.rz = objet.rotation.z; this.py = objet.position.y;
  }
  secouer(ax, ay, az) { this.z.pousser(ax * this.f); this.x.pousser(-az * this.f); this.y.pousser(-ay * this.f * 0.35); }
  tic(dt) {
    this.o.rotation.x = this.rx + limite(this.x.tic(dt), 0.8);
    this.o.rotation.z = this.rz + limite(this.z.tic(dt), 0.8);
    this.o.position.y = this.py + Math.max(-0.03, Math.min(0.45, this.y.tic(dt)));
  }
}
