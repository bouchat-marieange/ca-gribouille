// Des joueurs robots pour essayer le jeu tout seul (labo.html). Ils passent par le même réseau que de vrais GSM.
import { Liaison } from './reseau.js';
import { STYLES } from './avatar/catalogue.js';
import { REACTIONS } from './config.js';

const NOMS = ['Zoé', 'Bilal', 'Margaux', 'Tom', 'Inès', 'Lucas', 'Yasmine', 'Jef', 'Chloé', 'Karim', 'Emma', 'Noah'];
const alea = (a, b) => a + Math.random() * (b - a), un = (l) => l[Math.floor(Math.random() * l.length)];
const rond = (x, y, r, a0 = 0, a1 = 6.4, n = 26, ey = 1) => Array.from({ length: n }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (n - 1); return [x + Math.cos(a) * r, y + Math.sin(a) * r * ey]; });
const DESSINS = [
  // un chat
  [['#24222E', rond(500, 560, 230)], ['#24222E', [[320, 415], [300, 230], [440, 340]]], ['#24222E', [[560, 340], [700, 230], [680, 415]]], ['#1E9E4A', rond(420, 520, 32)], ['#1E9E4A', rond(580, 520, 32)], ['#FF7DA8', [[470, 610], [530, 610], [500, 640], [470, 610]]], ['#24222E', [[500, 640], [460, 690], [410, 670]]], ['#24222E', [[500, 640], [540, 690], [590, 670]]], ['#24222E', [[330, 610], [160, 580]]], ['#24222E', [[330, 640], [160, 670]]], ['#24222E', [[670, 610], [840, 580]]], ['#24222E', [[670, 640], [840, 670]]]],
  // une maison au soleil
  [['#E8212E', [[250, 480], [500, 260], [750, 480]]], ['#24222E', [[290, 480], [290, 800], [710, 800], [710, 480], [290, 480]]], ['#8A5430', [[450, 800], [450, 620], [560, 620], [560, 800]]], ['#2F46E0', [[340, 540], [420, 540], [420, 610], [340, 610], [340, 540]]], ['#FFC31F', rond(820, 180, 80)], ['#FFC31F', [[820, 60], [820, 20]]], ['#FFC31F', [[700, 180], [660, 180]]], ['#FFC31F', [[735, 95], [705, 65]]], ['#1E9E4A', [[60, 805], [250, 800], [500, 812], [940, 800]]]],
  // une étoile de scène avec micro
  [['#24222E', rond(500, 300, 130)], ['#24222E', [[500, 430], [500, 700]]], ['#24222E', [[500, 500], [660, 440]]], ['#24222E', [[500, 500], [350, 580]]], ['#24222E', [[500, 700], [400, 880]]], ['#24222E', [[500, 700], [600, 880]]], ['#8B42E3', rond(700, 410, 42)], ['#8B42E3', [[690, 455], [660, 560]]], ['#E8212E', rond(500, 330, 60, 0.3, 2.8, 14)], ['#24222E', rond(455, 280, 10)], ['#24222E', rond(545, 280, 10)], ['#1FC4E8', [[780, 250], [780, 130], [850, 110], [850, 230]]]],
];

export class Robot {
  constructor(code, i, { vitesse = 1 } = {}) {
    this.i = i; this.v = vitesse; this.nom = NOMS[i % 12]; this.cle = ''; this.minuteurs = [];
    this.l = new Liaison(code, `robot${String(i).padStart(3, '0')}xyz`, { surEtat: (e) => { if (e === 'ok') this.l.envoyer({ t: 'bonjour', nom: this.nom, avatar: STYLES[i % STYLES.length].a }); }, surMessage: (m) => { if (m.t === 'vue') this.voir(m.v); } });
  }
  dans(s, f) { this.minuteurs.push(setTimeout(f, (s * 1000) / this.v)); }
  dire(m) { this.l.envoyer(m); }
  voir(v) {
    const cle = [v.phase, v.tour?.n, v.role, v.tour?.defi, v.iMot].join(); if (cle === this.cle) return; this.cle = cle; this.minuteurs.forEach(clearTimeout); this.minuteurs = [];
    if (v.phase === 'salon') return this.dans(alea(2, 14), () => this.dire({ t: 'emote', q: un(['saut', 'coucou', 'tourne', 'danse', 'rire', 'surprise']) }));
    const art = v.role === 'artiste';
    if (v.phase === 'plateau' && art) this.dans(alea(3.5, 6), () => this.dire({ t: v.tour.genre === 'defi' ? 'pret' : 'ouvrir' }));
    if (v.phase === 'choix' && art) this.dans(alea(2.5, 4), () => this.dire({ t: 'choisir', i: Math.floor(Math.random() * 3) }));
    if (['dessin', 'defi'].includes(v.phase) && art) {
      if (v.mode === 'gsm') this.dessiner(); if (v.phase === 'dessin') this.dans(5, () => this.dire({ t: 'theme' }));
      const rafale = v.nTrouves !== undefined; if (v.tour.defi !== 'concours') this.dans(rafale ? alea(5, 12) : alea(11, 26), () => this.dire({ t: Math.random() < 0.85 || !rafale ? 'trouve' : 'passer' }));
    }
    if (['dessin', 'defi'].includes(v.phase) && !art) { this.dans(alea(4, 15), () => this.dire({ t: 'reac', id: un(REACTIONS).id })); if (v.taches) this.dans(alea(5, 13), () => this.dire({ t: 'tache', eq: un(v.adversaires) })); }
    if (v.phase === 'vote') this.dans(alea(1, 5), () => this.dire({ t: 'vote', eq: un(v.adversaires) }));
    if (v.phase === 'resultat' && art) this.dans(6.5, () => this.dire({ t: 'suite' }));
  }
  dessiner() {
    const base = 'r' + Math.random().toString(36).slice(2, 5); let t = 0.8;
    un(DESSINS).forEach(([c, p], k) => {
      const id = base + k + '.0', q = []; for (let i = 0; i < p.length - 1; i++) { const n = Math.max(1, Math.round(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 26)); for (let j = 1; j <= n; j++) q.push(Math.round(p[i][0] + ((p[i + 1][0] - p[i][0]) * j) / n + alea(-3, 3)), Math.round(p[i][1] + ((p[i + 1][1] - p[i][1]) * j) / n + alea(-3, 3))); }
      this.dans(t, () => this.dire({ t: 'd', o: [['b', id, c, 14, Math.round(p[0][0]), Math.round(p[0][1])]] }));
      for (let i = 0; i < q.length; i += 6) { t += 0.05; const m = ['m', id, ...q.slice(i, i + 6)]; this.dans(t, () => this.dire({ t: 'd', o: [m] })); }
      t += 0.25;
    });
  }
  fermer() { this.minuteurs.forEach(clearTimeout); this.l.fermer(); }
}
export const robots = (code, n, o) => Array.from({ length: n }, (_, i) => new Robot(code, i, o));
