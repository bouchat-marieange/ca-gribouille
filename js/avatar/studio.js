// Éclairage commun, vue 3D interactive et portraits « photo » des personnages.
import { THREE } from './outils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Perso } from './perso.js';
import { Crayon } from './crayon.js';

export function creerRendu(canvas, { ombres = true, alpha = true, conserver = false, ratio = 2 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: conserver, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(ratio, devicePixelRatio || 1));
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = ombres; r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}
export function eclairer(scene, rendu, { taille = 6, carte = 1024, env = 0.5, cle = 2.6 } = {}) {
  const pm = new THREE.PMREMGenerator(rendu); const e = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environment = e; scene.environmentIntensity = env;
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#8FC9BB', 0.45));
  const l = new THREE.DirectionalLight('#FFF4E0', cle); l.position.set(3.2, 7, 5); l.castShadow = rendu.shadowMap.enabled;
  l.shadow.mapSize.set(carte, carte); l.shadow.radius = 5; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03;
  Object.assign(l.shadow.camera, { left: -taille, right: taille, top: taille, bottom: -taille, near: 0.5, far: 30 });
  scene.add(l, l.target);
  const c = new THREE.DirectionalLight('#9CC4FF', 0.9); c.position.set(-4, 3, -4); scene.add(c);
  return l;
}

// Vue 3D d'un seul personnage : éditeur du GSM. On le fait tourner du doigt.
export class Vitrine {
  constructor(canvas) {
    this.canvas = canvas; this.rendu = creerRendu(canvas, { ratio: 2 });
    this.scene = new THREE.Scene(); eclairer(this.scene, this.rendu, { taille: 3, carte: 512 });
    this.cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    const sol = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.ShadowMaterial({ opacity: 0.28 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; this.scene.add(sol);
    this.pivot = new THREE.Group(); this.scene.add(this.pivot);
    this.angle = 0; this.vAngle = 0; this.cible = 0; let x0 = null, bouge = 0;
    canvas.addEventListener('pointerdown', (e) => { x0 = e.clientX; bouge = 0; try { canvas.setPointerCapture(e.pointerId); } catch { /* */ } });
    canvas.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = e.clientX; bouge += Math.abs(d); this.angle += d * 0.012; this.vAngle = d * 0.4; this.perso?.def.torsion.pousser(d * 0.12); });
    const fin = () => { if (x0 !== null && bouge < 6) { this.perso?.surprise(); this.surTape?.(); } x0 = null; };
    canvas.addEventListener('pointerup', fin); canvas.addEventListener('pointercancel', () => { x0 = null; });
    let avant = performance.now();
    const boucle = (t) => { if (this.fini) return; this.raf = requestAnimationFrame(boucle); const dt = Math.max(0, Math.min(0.05, (t - avant) / 1000)); avant = t; this.image(dt); };
    this.raf = requestAnimationFrame(boucle);
  }
  montrer(fiche) {
    const ancien = this.perso; this.perso = new Perso(fiche); this.pivot.add(this.perso.objet);
    if (ancien) { this.perso.t = ancien.t; ancien.detruire(); this.perso.def.etire.v = 0.7; this.perso.def.choc(0.5); }
  }
  image(dt) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || !this.perso) return;
    if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.rendu.setSize(w, h, false); this.cam.aspect = w / h; }
    this.vAngle *= Math.exp(-dt * 4); this.angle += this.vAngle * dt; this.pivot.rotation.y = this.angle;
    const H = this.perso.hauteur + 0.75, dist = Math.max(H / 2, (1.5 / this.cam.aspect)) / Math.tan((14 * Math.PI) / 180) * 1.06;
    this.dist = this.dist ? this.dist + (dist - this.dist) * Math.min(1, dt * 6) : dist;
    this.cam.position.set(0, H * 0.52 + 0.35, this.dist); this.cam.lookAt(0, H * 0.47, 0); this.cam.updateProjectionMatrix();
    this.perso.tic(dt); this.rendu.render(this.scene, this.cam);
  }
  detruire() { this.fini = true; cancelAnimationFrame(this.raf); this.perso?.detruire(); this.rendu.dispose(); this.rendu.forceContextLoss?.(); }
}

// Portraits : une petite photo PNG par personnage, réutilisée partout dans l'interface.
let photo = null; const cache = new Map();
function appareil() {
  if (photo) return photo;
  const canvas = document.createElement('canvas'), rendu = creerRendu(canvas, { ombres: false, conserver: true, ratio: 1 });
  const scene = new THREE.Scene(); eclairer(scene, rendu, { taille: 3 });
  return (photo = { canvas, rendu, scene, cam: new THREE.PerspectiveCamera(24, 1, 0.1, 50) });
}
export function portrait(fiche, { taille = 256, cadre = 'buste', pose = null, angle = -0.22 } = {}) {
  const cle = JSON.stringify([fiche, taille, cadre, pose, angle]);
  if (cache.has(cle)) return cache.get(cle);
  const a = appareil(), p = fiche === 'crayon' ? new Crayon() : new Perso(fiche);
  p.objet.rotation.y = angle; a.scene.add(p.objet);
  if (pose) { p.pose = pose; }
  p.regardFixe = true; for (let i = 0; i < 40; i++) p.tic(0.03); p.clin = 2; p.tic(0.001);
  const H = fiche === 'crayon' ? 3.1 : p.hauteur;
  const [cy, demi] = cadre === 'buste' ? [H * 0.74, H * 0.5] : cadre === 'tete' ? [H * 0.82, H * 0.42] : [H * 0.6, H * 0.8];
  a.rendu.setSize(taille, taille, false);
  a.cam.position.set(0, cy + 0.25, demi / Math.tan((12 * Math.PI) / 180)); a.cam.lookAt(0, cy, 0); a.cam.updateProjectionMatrix();
  a.rendu.render(a.scene, a.cam);
  const url = a.canvas.toDataURL('image/png'); p.detruire();
  if (cache.size > 260) cache.delete(cache.keys().next().value);
  cache.set(cle, url); return url;
}
