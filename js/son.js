// Sons, musiques et voix : tout est fabriqué en direct par le navigateur, aucun fichier audio.
import { langue, LANGUES } from './langue.js';
const CLE = 'cg-son';
export const son = { musique: 0.4, bruitages: 0.8, piste: 'atelier', muet: false, voix: true };
try { Object.assign(son, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch { /* navigation privée */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(son)); } catch { /* idem */ } };

let ctx, sortie, busFx, busMus, sourdine, reverb;
const douceur = (v) => v * v; // l'oreille n'entend pas le volume de façon linéaire

export function reveiller() {
  if (!ctx) {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!C) return;
    ctx = new C();
    sortie = ctx.createDynamicsCompressor(); sortie.threshold.value = -14; sortie.connect(ctx.destination);
    busFx = ctx.createGain(); busFx.connect(sortie);
    busMus = ctx.createGain(); sourdine = ctx.createGain(); busMus.connect(sourdine).connect(sortie);
    // Petite réverbération de pièce pour la musique
    const n = ctx.sampleRate * 2.4, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    reverb = ctx.createConvolver(); reverb.buffer = b; const rg = ctx.createGain(); rg.gain.value = 0.35; reverb.connect(rg).connect(busMus);
    appliquer();
  }
  if (ctx.state === 'suspended') ctx.resume();
}
function appliquer() {
  if (!ctx) return;
  const t = ctx.currentTime;
  busFx.gain.setTargetAtTime(son.muet ? 0 : douceur(son.bruitages) * 0.9, t, 0.04);
  busMus.gain.setTargetAtTime(son.muet ? 0 : douceur(son.musique) * 1.1, t, 0.08);
}
export function regler(modif) {
  const avant = { ...son };
  Object.assign(son, modif); garder(); appliquer();
  if (son.muet || (!son.voix && avant.voix)) taire();
  if (son.piste !== avant.piste && voulue) { stopPiste(); demarrerPiste(); }
}

// ---------- briques ----------
function note(f, t = 0, d = 0.15, { type = 'triangle', v = 0.3, vers = null, bus = busFx, att = 0.01 } = {}) {
  if (!ctx) return;
  const a = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, a); if (vers) o.frequency.exponentialRampToValueAtTime(vers, a + d);
  g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(v, a + att); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
  o.connect(g).connect(bus); o.start(a); o.stop(a + d + 0.02);
}
let blanc;
function bruit(t = 0, d = 0.2, { f = 1200, q = 1, v = 0.3, vers = null, type = 'bandpass', bus = busFx, abs = false } = {}) {
  if (!ctx) return;
  if (!blanc) { blanc = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const x = blanc.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const a = abs ? t : ctx.currentTime + t, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = blanc; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, a); if (vers) fl.frequency.exponentialRampToValueAtTime(vers, a + d);
  g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
  s.connect(fl).connect(g).connect(bus); s.start(a, Math.random()); s.stop(a + d + 0.02);
}
// Ressort de matelas : la note tremble de moins en moins
function boing(f = 170, d = 0.7, v = 0.4, t = 0) {
  if (!ctx) return;
  const a = ctx.currentTime + t, o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.9, a); o.frequency.exponentialRampToValueAtTime(f, a + 0.09);
  l.frequency.setValueAtTime(26, a); l.frequency.linearRampToValueAtTime(12, a + d); lg.gain.setValueAtTime(f * 0.7, a); lg.gain.exponentialRampToValueAtTime(1, a + d);
  l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
  o.connect(g).connect(busFx); o.start(a); l.start(a); o.stop(a + d); l.stop(a + d);
}
// Mini-voix : une scie filtrée par deux formants. [voyelle, hauteur, début, durée]
const VOY = { a: [800, 1250], o: [450, 850], i: [300, 2300], e: [480, 1900], u: [320, 750] };
function babil(sons, haut = 1, v = 0.5) {
  if (!ctx) return;
  for (const [voy, f, t, d, vers] of sons) {
    const a = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * haut, a); if (vers) o.frequency.exponentialRampToValueAtTime(vers * haut, a + d);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(v, a + 0.02); g.gain.setValueAtTime(v, a + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
    for (const fo of VOY[voy]) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fo * (0.8 + haut * 0.25); b.Q.value = 7; o.connect(b).connect(g); }
    g.connect(busFx); o.start(a); o.stop(a + d + 0.03);
  }
}
const gamme = (l, pas, opt) => l.forEach((f, i) => note(f, i * pas, 0.22, opt));
const alea = (l) => l[Math.floor(Math.random() * l.length)];

// ---------- bruitages ----------
export const sons = {
  clic: () => note(520, 0, 0.06, { v: 0.2, vers: 760 }),
  pop: () => note(300, 0, 0.12, { type: 'sine', v: 0.45, vers: 950 }),
  plop: () => { note(700, 0, 0.09, { type: 'sine', v: 0.5, vers: 180 }); note(260, 0.07, 0.08, { type: 'sine', v: 0.3, vers: 520 }); },
  boing: () => boing(140 + Math.random() * 80),
  saut: () => { boing(210 + Math.random() * 60, 0.35, 0.3); bruit(0.02, 0.05, { f: 400, v: 0.2 }); },
  atterrit: () => { bruit(0, 0.09, { f: 180, v: 0.7, type: 'lowpass' }); note(120, 0, 0.12, { type: 'sine', v: 0.4, vers: 60 }); },
  sifflet: () => { note(500, 0, 0.4, { type: 'sine', v: 0.25, vers: 1900 }); },
  siffletBas: () => { note(1700, 0, 0.7, { type: 'sine', v: 0.25, vers: 260 }); bruit(0.7, 0.1, { f: 160, v: 0.6, type: 'lowpass' }); },
  pouet: () => { [[330, 0], [262, 0.16]].forEach(([f, t]) => { note(f, t, 0.17, { type: 'sawtooth', v: 0.22 }); note(f * 1.01, t, 0.17, { type: 'square', v: 0.12 }); }); },
  couac: () => babil([['a', 420, 0, 0.11, 300], ['a', 400, 0.15, 0.14, 260]], 1, 0.7),
  youpi: (h = 1) => babil([['i', 330, 0, 0.09, 420], ['u', 420, 0.09, 0.07, 440], ['i', 560, 0.17, 0.32, 700]], h),
  oh: (h = 1) => babil([['o', 330, 0, 0.36, 230]], h),
  coucou: (h = 1) => babil([['u', 440, 0, 0.18, 430], ['u', 350, 0.24, 0.3, 330]], h),
  rire: (h = 1) => babil([0, 1, 2, 3, 4].map((i) => ['a', 420 - i * 24, i * 0.13, 0.09, 330 - i * 20]), h, 0.45),
  arrive: () => { boing(260, 0.4, 0.25); gamme([523, 659, 784], 0.07, { v: 0.25 }); },
  depart: () => { bruit(0, 0.35, { f: 500, vers: 3000, v: 0.2 }); gamme([392, 523, 659, 784], 0.08, { v: 0.3 }); },
  tic: () => note(1400, 0, 0.04, { type: 'square', v: 0.05 }),
  tac: () => note(1000, 0, 0.04, { type: 'square', v: 0.05 }),
  urgence: () => note(880, 0, 0.09, { type: 'square', v: 0.13 }),
  bouton: () => { bruit(0, 0.08, { f: 200, v: 0.8, type: 'lowpass' }); note(110, 0, 0.2, { type: 'square', v: 0.25, vers: 60 }); sons.pouet(); },
  gagne: () => {
    [[523, 0], [523, 0.12], [523, 0.24], [698, 0.36], [880, 0.52], [1047, 0.68]].forEach(([f, t]) => { note(f, t, 0.3, { type: 'sawtooth', v: 0.12 }); note(f / 2, t, 0.3, { v: 0.25 }); });
    babil([['a', 500, 0.7, 0.5, 620], ['a', 400, 0.72, 0.5, 500], ['e', 620, 0.74, 0.5, 740]], 1, 0.22); sons.bravo(0.7);
  },
  // Trombone « wah wah wah waaah »
  perdu: () => [[233, 0], [220, 0.32], [208, 0.64], [196, 0.96]].forEach(([f, t], i) => babil([[i % 2 ? 'o' : 'a', f, t, i === 3 ? 1 : 0.28, i === 3 ? 165 : f * 0.97]], 1, 0.6)),
  folie: () => { for (let i = 0; i < 14; i++) note(300 + ((i * 263) % 900), i * 0.055, 0.08, { type: 'square', v: 0.08 }); note(200, 0.8, 0.5, { type: 'sine', v: 0.3, vers: 1500 }); boing(150, 0.8, 0.4, 1.3); },
  defi: () => { [0, 0.18, 0.36].forEach((t) => { bruit(t, 0.14, { f: 140, v: 0.9, type: 'lowpass' }); note(98, t, 0.16, { v: 0.4 }); }); [392, 392, 587].forEach((f, i) => note(f, i * 0.18, i === 2 ? 0.6 : 0.16, { type: 'sawtooth', v: 0.14 })); },
  splash: () => { bruit(0, 0.25, { f: 900, vers: 200, v: 0.8, q: 0.7 }); note(180, 0, 0.18, { type: 'sine', v: 0.4, vers: 60 }); },
  gomme: () => { for (let i = 0; i < 9; i++) bruit(i * 0.13, 0.1, { f: 700 + (i % 2) * 500, v: 0.4, q: 3 }); babil([['o', 90, 0, 0.9, 70]], 1, 0.6); },
  tremplin: () => { boing(120, 0.5, 0.5); note(260, 0.05, 0.6, { type: 'sine', v: 0.35, vers: 1700 }); },
  carte: () => bruit(0, 0.12, { f: 2600, v: 0.25, vers: 900 }),
  bravo: (t0 = 0) => { for (let i = 0; i < 26; i++) bruit(t0 + Math.random() * 1.1, 0.03, { f: 1100 + Math.random() * 900, v: 0.22, q: 1.5 }); },
  harpe: () => [523, 587, 659, 784, 880, 1047, 1175].forEach((f, i) => note(f, i * 0.045, 0.4, { type: 'sine', v: 0.16 })),
  feu: () => { bruit(0, 0.5, { f: 300, vers: 2600, v: 0.4, q: 0.6 }); },
  suspense: () => [[156, 0], [156, 0.22], [117, 0.44]].forEach(([f, t], i) => { note(f, t, i === 2 ? 0.7 : 0.16, { type: 'sawtooth', v: 0.2 }); note(f * 1.41, t, i === 2 ? 0.7 : 0.16, { type: 'sawtooth', v: 0.12 }); }),
  roulement: (d = 1.6) => { for (let t = 0; t < d; t += 0.05) bruit(t, 0.05, { f: 260, v: 0.18 + 0.3 * (t / d), type: 'lowpass' }); },
  podium: () => { [[523, 0, 0.2], [659, 0.2, 0.2], [784, 0.4, 0.2], [1047, 0.6, 0.5], [784, 1.1, 0.2], [1047, 1.3, 1]].forEach(([f, t, d]) => { note(f, t, d, { type: 'sawtooth', v: 0.13 }); note(f * 1.26, t, d, { type: 'sawtooth', v: 0.07 }); note(f / 2, t, d, { v: 0.3 }); }); sons.bravo(1.2); sons.bravo(1.8); },
};
export const SON_REACTION = { rire: 'rire', coeur: 'harpe', feu: 'feu', choc: 'suspense', bravo: 'bravo', tomate: 'splash' };
export function jouer(nom, ...a) { if (!ctx || son.muet || !son.bruitages) return; try { sons[nom]?.(...a); } catch { /* audio indisponible */ } }

// ---------- musiques ----------
// Jouées en direct, avec un peu de hasard : la mélodie ne tourne jamais en boucle exacte.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function timbre(t, m, d, v, gp, { ondes = [[1, 1, 'sine']], att = 0.006, humide = 0.3, coupe = null, vib = 0 }) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let dest = g;
  if (coupe) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(coupe, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, coupe * 0.35), t + d); f.connect(g); dest = f; }
  for (const [mult, vol, type, vie = 1] of ondes) {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = type; o.frequency.value = hz(m) * mult;
    og.gain.setValueAtTime(vol, t); if (vie < 1) og.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.02, d * vie));
    if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5; lg.gain.value = hz(m) * vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); }
    o.connect(og).connect(dest); o.start(t); o.stop(t + d + 0.05);
  }
  g.connect(gp.sec); if (humide) { const h = ctx.createGain(); h.gain.value = humide; g.connect(h).connect(gp.mouille); }
}
const I = {
  rhodes: (t, m, d, v, gp) => timbre(t, m, d, v, gp, { ondes: [[1, 1, 'sine'], [2, 0.18, 'sine', 0.5], [7, 0.05, 'sine', 0.06]], humide: 0.35 }),
  marimba: (t, m, d, v, gp) => timbre(t, m, d, v, gp, { ondes: [[1, 1, 'sine'], [3.93, 0.22, 'sine', 0.18], [9.2, 0.06, 'sine', 0.05]], att: 0.003, humide: 0.4 }),
  boite: (t, m, d, v, gp) => timbre(t, m, d, v, gp, { ondes: [[1, 1, 'sine'], [2.01, 0.3, 'sine', 0.5], [5.4, 0.1, 'sine', 0.12]], att: 0.002, humide: 0.6 }),
  nylon: (t, m, d, v, gp) => timbre(t, m, d, v, gp, { ondes: [[1, 0.8, 'triangle'], [2, 0.2, 'sine', 0.3]], att: 0.004, humide: 0.22, coupe: 1700 }),
  flute: (t, m, d, v, gp) => timbre(t, m, d, v, gp, { ondes: [[1, 1, 'sine'], [2, 0.12, 'sine']], att: 0.09, humide: 0.6, vib: 0.005 }),
  nappe: (t, m, d, v, gp) => timbre(t, m, d, v, gp, { ondes: [[1, 0.5, 'sawtooth'], [1.004, 0.5, 'sawtooth'], [0.5, 0.4, 'sine']], att: d * 0.4, humide: 0.8, coupe: 620 }),
  basse: (t, m, d, v, gp) => timbre(t, m, d, v, gp, { ondes: [[1, 1, 'sine'], [2, 0.12, 'triangle']], att: 0.012, humide: 0 }),
  pied: (t, v, gp) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g).connect(gp.sec); o.start(t); o.stop(t + 0.22); },
  balai: (t, v, gp, f = 3200, d = 0.09) => bruit(t, d, { f, v, q: 0.6, bus: gp.sec, abs: true }),
};
const p = (x) => Math.random() < x;

export const PISTES = {
  atelier: {
    nom: 'Atelier du dimanche', ambiance: 'lo-fi douce, piano électrique', pas: 60 / 74 / 4, swing: 0.16,
    accords: [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 57, 60, 64, 65], [36, 55, 59, 64, 67], [41, 57, 60, 64, 67], [43, 57, 59, 62, 67], [45, 55, 60, 64, 71], [45, 55, 60, 64, 67]],
    air: [67, 69, 72, 74, 76, 79],
    jouer(n, t, gp, e) {
      const s = n % 16, a = this.accords[Math.floor(n / 16) % 8];
      if (s === 0 || (s === 10 && p(0.6))) a.slice(1).forEach((m, i) => I.rhodes(t + i * 0.012, m, s ? 1.1 : 2.6, 0.075, gp));
      if (s === 0 || s === 7 || (s === 14 && p(0.4))) I.basse(t, a[0], 0.55, 0.2, gp);
      if (s === 0 || s === 10) I.pied(t, 0.26, gp);
      if (s === 4 || s === 12) I.balai(t, 0.05, gp, 1900, 0.13);
      if (s % 2 === 0) I.balai(t, s % 4 ? 0.02 : 0.012, gp, 7500, 0.04);
      if (s % 2 === 0 && Math.floor(n / 64) % 2 && p(0.26)) { e.i = Math.max(0, Math.min(5, (e.i ?? 2) + alea([-1, -1, 1, 1, 2, -2]))); I.rhodes(t, this.air[e.i], 1.4, 0.07, gp); }
    },
  },
  bambou: {
    nom: 'Jardin de bambou', ambiance: 'marimbas qui se répondent', pas: 60 / 96 / 2, swing: 0,
    gamme: [50, 57, 62, 64, 66, 69, 71, 74, 76, 78, 81],
    jouer(n, t, gp, e) {
      e.m ||= [2, 5, 3, 7, 5, 8, 6, 5]; e.b ||= [0, null, 1, null, 0, null, 1, 1];
      const s = n % 8;
      if (n % 16 === 0 && n) { const k = Math.floor(Math.random() * 8); e.m[k] = p(0.2) ? null : 2 + Math.floor(Math.random() * 8); }
      const dec = [0, 0, -2, -2, 5, 5, 0, 0][Math.floor(n / 32) % 8];
      if (e.m[s] !== null) I.marimba(t, this.gamme[e.m[s]] + dec, 0.9, s % 4 ? 0.09 : 0.13, gp);
      if (e.b[s] !== null) I.marimba(t, this.gamme[e.b[s]] + dec, 1.3, 0.14, gp);
      if (n % 64 > 31 && s % 4 === 2 && p(0.5)) I.marimba(t, this.gamme[alea([7, 8, 9, 10])] + dec, 1.1, 0.06, gp);
      if (s === 4) I.balai(t, 0.016, gp, 5200, 0.12);
    },
  },
  boite: {
    nom: 'Boîte à musique', ambiance: 'petite valse rêveuse', pas: 60 / 88, swing: 0,
    accords: [[48, 64, 67, 72], [45, 64, 69, 72], [41, 65, 69, 72], [43, 62, 67, 71], [40, 64, 67, 71], [45, 64, 69, 72], [38, 65, 69, 74], [43, 65, 67, 71]],
    jouer(n, t, gp, e) {
      const s = n % 3, a = this.accords[Math.floor(n / 3) % 8];
      if (s === 0) I.boite(t, a[0] + 12, 2.2, 0.12, gp); else a.slice(1, 3).forEach((m) => I.boite(t, m, 1, 0.045, gp));
      if (p(s === 0 ? 0.85 : 0.5)) { const c = alea(a.slice(1)) + 12; const m = e.d !== undefined && p(0.4) ? e.d + alea([-2, 2]) : c; e.d = c; I.boite(t, m, 1.8, 0.085, gp); if (p(0.25)) I.boite(t + this.pas / 2, c + (p(0.5) ? 0 : 12), 1.2, 0.045, gp); }
    },
  },
  bossa: {
    nom: 'Bossa du crayon', ambiance: 'guitare et flûte au soleil', pas: 60 / 116 / 2, swing: 0,
    accords: [[38, 53, 57, 60, 64], [43, 53, 57, 59, 64], [36, 52, 55, 59, 62], [45, 55, 58, 61, 65], [38, 53, 57, 60, 64], [43, 53, 56, 59, 64], [36, 52, 57, 59, 62], [36, 52, 57, 59, 62]],
    rythme: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0], air: [72, 74, 76, 79, 81, 83],
    jouer(n, t, gp, e) {
      const s = n % 16, k = Math.floor(n / 8) % 8, a = this.accords[k];
      if (this.rythme[s]) a.slice(1).forEach((m, i) => I.nylon(t + i * 0.006, m, 0.5, 0.085, gp));
      if (s % 8 === 0) I.basse(t, a[0], 0.5, 0.18, gp); if (s % 8 === 4) I.basse(t, a[0] + 7, 0.45, 0.13, gp);
      I.balai(t, s % 2 ? 0.011 : 0.02, gp, 6500, 0.045);
      if (Math.floor(n / 64) % 3 !== 0 && s % 2 === 0 && p(0.24)) { e.i = Math.max(0, Math.min(5, (e.i ?? 2) + alea([-2, -1, 1, 1]))); I.flute(t, this.air[e.i], alea([0.5, 0.9, 1.4]), 0.06, gp); }
    },
  },
  nuages: {
    nom: 'Tête dans les nuages', ambiance: 'nappes calmes, presque rien', pas: 0.5, swing: 0,
    accords: [[48, 55, 64, 71], [45, 52, 60, 67], [41, 57, 60, 64], [43, 55, 62, 69]], air: [72, 74, 76, 79, 83, 84, 88],
    jouer(n, t, gp) {
      const a = this.accords[Math.floor(n / 16) % 4];
      if (n % 16 === 0) a.forEach((m) => I.nappe(t, m, 10.5, 0.035, gp));
      if (p(0.17)) I.boite(t + Math.random() * 0.2, alea(this.air), 3.5, 0.045, gp);
      if (n % 8 === 4 && p(0.6)) I.rhodes(t, a[1] + 12, 4, 0.05, gp);
    },
  },
};
let voulue = false, piste = null;
function demarrerPiste() {
  if (!ctx || piste) return;
  const P = PISTES[son.piste] || PISTES.atelier;
  const g = ctx.createGain(), m = ctx.createGain(); g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.5);
  g.connect(busMus); m.connect(reverb); m.gain.value = 1;
  const gp = { sec: g, mouille: m }, e = {};
  let n = 0, t = ctx.currentTime + 0.1;
  const avancer = () => {
    if (ctx.state !== 'running') { t = ctx.currentTime + 0.1; return; }
    if (t < ctx.currentTime - 0.5) t = ctx.currentTime + 0.05; // onglet endormi : on ne rattrape pas
    while (t < ctx.currentTime + 1.3) { if (!son.muet && son.musique) P.jouer(n, t + (n % 2 ? P.pas * P.swing : 0), gp, e); n++; t += P.pas; }
  };
  avancer();
  piste = { gp, minuteur: setInterval(avancer, 200) };
}
function stopPiste() {
  if (!piste) return;
  const { gp, minuteur } = piste; piste = null; clearInterval(minuteur);
  const t = ctx.currentTime; for (const g of [gp.sec, gp.mouille]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.2); }
  setTimeout(() => { gp.sec.disconnect(); gp.mouille.disconnect(); }, 2500);
}
export function lancerMusique() { voulue = true; reveiller(); demarrerPiste(); }
export function arreterMusique() { voulue = false; stopPiste(); }
// Baisse la musique quand quelqu'un parle ou réfléchit
export function attenuer(k = 1) { if (ctx) sourdine.gain.setTargetAtTime(k, ctx.currentTime, 0.25); }

// ---------- la voix du crayon ----------
let voix = null, niveauFond = 1;
function choisirVoix() {
  const l = globalThis.speechSynthesis?.getVoices?.().filter((v) => v.lang.toLowerCase().startsWith(langue)) || [], region = LANGUES[langue].voix.toLowerCase();
  const score = (v) => (/natural|neural|premium|enhanced/i.test(v.name) ? 8 : 0) + (/google/i.test(v.name) ? 4 : 0) + (v.lang.replace('_', '-').toLowerCase() === region ? 3 : 0) + (/henri|gerard|thomas|remy|paul|ryan|george|arthur|maarten|ruben|arnaud|conrad|killian|stefan|alvaro|jorge|pablo/i.test(v.name) ? 2 : 0);
  voix = l.sort((a, b) => score(b) - score(a))[0] || null;
}
if (globalThis.speechSynthesis) { choisirVoix(); speechSynthesis.addEventListener?.('voiceschanged', choisirVoix); }
export const voixDisponible = () => { choisirVoix(); return !!voix; };
export function fondMusical(k) { niveauFond = k; attenuer(k); }
let parole = 0;
export function taire() { parole++; globalThis.speechSynthesis?.cancel(); attenuer(niveauFond); }

// Parle et prévient quand ça commence et finit, pour animer la bouche du crayon.
export function parler(texte, { surDebut, surFin } = {}) {
  taire(); choisirVoix();
  const moi = ++parole;
  let clos = false;
  const fin = () => { if (clos) return; clos = true; if (moi === parole) { attenuer(niveauFond); surFin?.(); } };
  const duree = 900 + texte.length * 62;
  surDebut?.(); attenuer(niveauFond * 0.35);
  // Pas de voix dans cette langue, ou voix refusée par le navigateur : le crayon babille et la bulle fait le travail.
  const babiller = () => { if (son.voix && !son.muet && ctx) { const v = 'aoieu'; const k = Math.min(14, Math.ceil(texte.length / 7)); babil(Array.from({ length: k }, (_, i) => [v[(texte.charCodeAt(i) || 0) % 5], 300 + ((texte.charCodeAt(i * 3) || 7) % 9) * 22, i * 0.12, 0.1]), 1.2, 0.3); } setTimeout(fin, duree); };
  if (!son.voix || son.muet || !voix) { babiller(); return; }
  const u = new SpeechSynthesisUtterance(texte);
  u.voice = voix; u.lang = voix.lang; u.pitch = 1.45; u.rate = 1.08; u.volume = Math.min(1, 0.35 + son.bruitages * 0.7);
  let commence = false; u.onstart = () => { commence = true; };
  u.onend = () => { if (commence || moi !== parole) fin(); else babiller(); }; u.onerror = (e) => { if (moi !== parole || ['interrupted', 'canceled'].includes(e.error)) fin(); else babiller(); };
  setTimeout(() => { if (moi === parole) speechSynthesis.speak(u); }, 60);
  setTimeout(fin, duree * 2 + 3000); // certains navigateurs oublient « onend »
}
