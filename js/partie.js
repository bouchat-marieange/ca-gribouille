// Moteur du jeu : règles pures, sans affichage ni réseau. Testé par tests/partie.test.mjs.
import {
  EQUIPES, NIVEAUX, REGLAGES, PARCOURS, FOLIES, DEFIS, MAX_JOUEURS, plateau,
  BONUS_FOLIE, bonusVitesse, SAUT_TREMPLIN, POINTS_CONCOURS, MAX_RAFALE, TACHES_PAR_JOUEUR, MALUS_INDICE, indicesSortis,
} from './config.js';
import { SUJETS_ABSURDES, txt } from './langue.js';
import { themes, themeDe, etiquette } from './paquets.js';
import { choisirIndices } from './listes.js';

const ALPHABET = 'ACDEFGHJKLMNPRSTUVWXYZ'; // sans B, I, O, Q : trop proches d'un chiffre ou d'une autre lettre
export function nouveauCode(rng = Math.random) {
  let s = '';
  for (let i = 0; i < 5; i++) s += ALPHABET[Math.floor(rng() * ALPHABET.length)];
  return s;
}

const QUOI = { f: txt('Mot facile'), m: txt('Mot moyen'), d: txt('Mot difficile') };
const statsVides = () => ({ dessines: 0, trouves: 0, difficiles: 0, eclair: null, encre: 0, votes: 0, reactions: 0, taches: 0, rates: 0 });

export class Partie {
  constructor({ code, reglages = {}, rng = Math.random, horloge = Date.now, etat = null } = {}) {
    this.rng = rng;
    this.horloge = horloge;
    this.e = etat || {
      code: code || nouveauCode(rng),
      phase: 'salon',
      reglages: { ...REGLAGES, ...reglages },
      joueurs: {},
      ordre: [],
      equipes: [],
      tour: null,
      nTour: 0,
      utilises: [],
      forcerDefi: false,
      pile: { folies: [], defis: [] },
      podium: null,
    };
    if (!etat) this.creerEquipes();
  }

  // ---------- outils ----------
  pioche(liste) { return liste[Math.floor(this.rng() * liste.length)]; }
  melange(liste) {
    const l = [...liste];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
  get phase() { return this.e.phase; }
  get tour() { return this.e.tour; }
  joueur(pid) { return this.e.joueurs[pid]; }
  membres(eq) { return this.e.ordre.map((p) => this.e.joueurs[p]).filter((j) => j.equipe === eq); }
  get cases() { return plateau(this.e.reglages.parcours); }
  get arrivee() { return PARCOURS[this.e.reglages.parcours].cases; }
  caseDe(eq) { return this.cases[Math.min(this.e.equipes[eq].score, this.arrivee)]; }

  creerEquipes() {
    const n = this.e.reglages.nbEquipes;
    this.e.equipes = EQUIPES.slice(0, n).map((q) => ({ id: q.id, nom: q.nom, score: 0, rang: 0, scoreDernierTour: null }));
    for (const pid of this.e.ordre) {
      const j = this.e.joueurs[pid];
      if (j.equipe >= n) j.equipe = this.equipeLaPlusVide(pid);
    }
  }
  equipeLaPlusVide(sauf = null) {
    const compte = this.e.equipes.map((q) => this.membres(q.id).filter((j) => j.id !== sauf).length);
    return compte.indexOf(Math.min(...compte));
  }

  // ---------- salon ----------
  regler(modif) {
    if (this.e.phase !== 'salon') return false;
    Object.assign(this.e.reglages, modif);
    if ('nbEquipes' in modif) this.creerEquipes();
    return true;
  }
  rejoindre(pid, { nom, avatar }) {
    const deja = this.e.joueurs[pid];
    if (deja) {
      if (nom) deja.nom = nettoieNom(nom);
      if (avatar) deja.avatar = avatar;
      deja.enLigne = true;
      return { ok: true, retour: true };
    }
    if (this.e.ordre.length >= MAX_JOUEURS) return { ok: false, raison: 'complet' };
    if (this.e.phase === 'podium') return { ok: false, raison: 'finie' };
    this.e.joueurs[pid] = { id: pid, nom: nettoieNom(nom), avatar, equipe: 0, enLigne: true, stats: statsVides() };
    this.e.joueurs[pid].equipe = this.equipeLaPlusVide(pid);
    this.e.ordre.push(pid);
    return { ok: true, retour: false };
  }
  enLigne(pid, oui) { const j = this.joueur(pid); if (j && j.enLigne !== oui) { j.enLigne = oui; return true; } return false; }
  retirer(pid) {
    if (!this.joueur(pid)) return false;
    const t = this.e.tour;
    delete this.e.joueurs[pid];
    this.e.ordre = this.e.ordre.filter((p) => p !== pid);
    if (t && t.dessinateur === pid && ['plateau', 'choix', 'dessin'].includes(this.e.phase)) {
      const autre = this.prochainDessinateur(t.equipe);
      if (autre) { t.dessinateur = autre; t.cartes = null; this.e.phase = 'plateau'; t.fin = null; }
      else this.passer();
    }
    if (t && t.dessinateurs) {
      for (const [eq, p] of Object.entries(t.dessinateurs)) if (p === pid) t.dessinateurs[eq] = this.prochainDessinateur(+eq);
    }
    return true;
  }
  changerEquipe(pid, eq) {
    const j = this.joueur(pid);
    if (!j || !this.e.equipes[eq] || this.e.phase !== 'salon') return false;
    j.equipe = eq;
    return true;
  }
  melangerEquipes() {
    if (this.e.phase !== 'salon') return false;
    this.melange(this.e.ordre).forEach((pid, i) => { this.e.joueurs[pid].equipe = i % this.e.equipes.length; });
    return true;
  }
  nommerEquipe(eq, nom) { if (this.e.equipes[eq]) this.e.equipes[eq].nom = nettoieNom(nom, 22) || EQUIPES[eq].nom; }
  peutDemarrer() {
    if (this.e.phase !== 'salon') return { ok: false, raison: txt('La partie a déjà commencé.') };
    const vides = this.e.equipes.filter((q) => this.membres(q.id).length === 0);
    if (this.e.ordre.length < 2) return { ok: false, raison: txt('Il faut au moins deux GSM connectés.') };
    if (vides.length) return { ok: false, raison: vides.length > 1 ? txt('Il reste des équipes vides.') : txt('Il manque quelqu’un chez {eq}.'), eq: vides[0].id };
    const seuls = this.e.equipes.filter((q) => this.membres(q.id).length === 1);
    return { ok: true, avis: seuls.length ? txt('Certaines équipes n’ont qu’un GSM : prévoyez quelqu’un à côté pour deviner.') : null };
  }
  demarrer() {
    if (!this.peutDemarrer().ok) return false;
    this.e.nTour = 0;
    this.e.utilises = [];
    for (const q of this.e.equipes) Object.assign(q, { score: 0, rang: 0, scoreDernierTour: null });
    for (const pid of this.e.ordre) this.e.joueurs[pid].stats = statsVides();
    this.preparerTour();
    return true;
  }

  // Change la langue des mots. Un défi pas encore commencé reçoit un nouveau mot, dans la nouvelle langue.
  parler(langue) {
    this.e.reglages.langue = langue;
    if (this.e.phase === 'plateau' && this.e.tour.genre === 'defi') this.preparerDefi(this.e.tour.defi);
  }

  // ---------- tours ----------
  prochainDessinateur(eq) {
    const m = this.membres(eq);
    if (!m.length) return null;
    const q = this.e.equipes[eq];
    for (let k = 0; k < m.length; k++) { const j = m[(q.rang + k) % m.length]; if (j.enLigne) return j.id; }
    return m[q.rang % m.length].id;
  }
  tirerFolie() {
    const { mode } = this.e.reglages;
    const possibles = Object.keys(FOLIES).filter((k) => FOLIES[k].modes.includes(mode));
    let pile = this.e.pile.folies.filter((k) => possibles.includes(k));
    if (!pile.length) pile = this.melange(possibles);
    const f = pile.pop();
    this.e.pile.folies = pile;
    return f;
  }
  defisPossibles() {
    const { mode } = this.e.reglages;
    const actives = this.e.equipes.filter((q) => this.membres(q.id).length).length;
    return Object.keys(DEFIS).filter((k) => (!DEFIS[k].modes || DEFIS[k].modes.includes(mode)) && actives >= (DEFIS[k].minEquipes || 2));
  }
  tirerDefi() {
    const possibles = this.defisPossibles();
    let pile = this.e.pile.defis.filter((k) => possibles.includes(k));
    if (!pile.length) pile = this.melange(possibles);
    const d = pile.pop();
    this.e.pile.defis = pile;
    return d;
  }
  equipeDuTour() { return this.e.nTour % this.e.equipes.length; }

  preparerTour() {
    const eq = this.equipeDuTour();
    const q = this.e.equipes[eq];
    const c = this.caseDe(eq);
    const aBouge = q.scoreDernierTour !== q.score;
    q.scoreDernierTour = q.score;
    let genre = 'classique';
    if (this.e.forcerDefi) genre = 'defi';
    else if (aBouge && c === 'defi' && this.e.reglages.defis) genre = 'defi';
    else if (aBouge && c === 'folie' && this.e.reglages.folies) genre = 'folie';
    this.e.forcerDefi = false;
    this.e.tour = {
      n: this.e.nTour, equipe: eq, dessinateur: this.prochainDessinateur(eq), genre,
      folie: genre === 'folie' ? this.tirerFolie() : null,
      defi: null, cartes: null, choix: null, mot: null, theme: null, niveau: null, points: 0, indices: [],
      themeVisible: false, duree: this.e.reglages.duree, fin: null, reste: null, pause: false, resultat: null,
    };
    this.e.phase = 'plateau';
    if (genre === 'defi') this.preparerDefi();
  }

  themesActifs() {
    const t = this.e.reglages.themes;
    const tous = themes(), l = t && t.length ? tous.filter((x) => t.includes(x.id)) : tous;
    return l.length ? l : tous;
  }
  // Une liste sans indices rend le réglage des indices inutile.
  indicesPossibles() { return this.themesActifs().some((t) => t.indices.size); }
  indicesDe(theme, mot) { const r = this.e.reglages; return r.indices ? choisirIndices(themeDe(theme)?.indices.get(mot), r.nbIndices) : []; }
  tirerMot(theme, niveau, sauf = []) {
    const tous = theme[niveau].filter((m) => !sauf.includes(m));
    let libres = tous.filter((m) => !this.e.utilises.includes(m));
    if (!libres.length) { this.e.utilises = this.e.utilises.filter((m) => !tous.includes(m)); libres = tous; }
    const m = this.pioche(libres);
    this.e.utilises.push(m);
    return m;
  }
  // Une carte du niveau voulu, si possible dans une catégorie absente de la main.
  // Un paquet importé n'a pas toujours les trois niveaux : on prend alors le plus proche, avec ses propres points.
  tirerCarte(voulu, main = []) {
    const pris = main.map((c) => c.mot), deja = (t) => main.some((c) => c.theme === t.id), l = this.melange(this.themesActifs()), ordre = [...l.filter((t) => !deja(t)), ...l.filter(deja)];
    for (const sauf of [pris, []]) for (const niveau of { f: 'fmd', m: 'mfd', d: 'dmf' }[voulu]) {
      const th = ordre.find((t) => t[niveau].some((m) => !sauf.includes(m)));
      if (th) return { niveau, theme: th.id, mot: this.tirerMot(th, niveau, sauf), points: NIVEAUX[niveau].points };
    }
    return null;
  }
  tirerCartes() { const main = []; for (const niveau of ['f', 'm', 'd']) main.push(this.tirerCarte(niveau, main)); return main; }

  // Le dessinateur demande ses trois cartes
  ouvrirCartes(pid) {
    const t = this.e.tour;
    if (this.e.phase !== 'plateau' || t.genre === 'defi' || (pid !== null && pid !== t.dessinateur)) return false;
    t.cartes = this.tirerCartes();
    this.e.phase = 'choix';
    return true;
  }
  // Choix définitif : le sablier part tout de suite
  choisir(pid, i) {
    const t = this.e.tour;
    if (this.e.phase !== 'choix' || pid !== t.dessinateur || !t.cartes?.[i]) return false;
    const c = t.cartes[i];
    Object.assign(t, { choix: i, mot: c.mot, theme: c.theme, niveau: c.niveau, points: c.points, indices: this.indicesDe(c.theme, c.mot), themeVisible: this.e.reglages.montrerTheme });
    this.e.phase = 'dessin';
    this.lancerSablier(this.e.reglages.duree);
    return true;
  }
  montrerTheme(pid) {
    const t = this.e.tour;
    if (this.e.phase !== 'dessin' || pid !== t.dessinateur || t.themeVisible) return false;
    t.themeVisible = true;
    return true;
  }
  trouve(pid) {
    const t = this.e.tour;
    if (this.e.phase === 'defi') return this.trouveDefi(pid);
    if (this.e.phase !== 'dessin' || pid !== t.dessinateur) return false;
    const reste = this.reste();
    const passe = t.duree - reste;
    const details = this.detailPoints();
    const s = this.joueur(pid).stats;
    t.avantTrouve = { reste, stats: { ...s } };
    s.dessines++; s.trouves++;
    if (t.niveau === 'd') s.difficiles++;
    if (s.eclair === null || passe < s.eclair) s.eclair = passe;
    this.finirTour({ genre: 'trouve', gagnante: t.equipe, temps: passe, details, gains: { [t.equipe]: somme(details) } });
    return true;
  }
  abandonner(pid) {
    const t = this.e.tour;
    if (this.e.phase !== 'dessin' || (pid !== null && pid !== t.dessinateur)) return false;
    this.rater('abandon');
    return true;
  }
  rater(pourquoi) {
    const t = this.e.tour;
    const j = this.joueur(t.dessinateur);
    if (j) { j.stats.dessines++; j.stats.rates++; }
    this.finirTour({ genre: pourquoi, gagnante: null, gains: {}, details: [] });
  }
  finirTour(resultat) {
    const t = this.e.tour;
    t.fin = null;
    t.pause = false;
    resultat.deplacements = [];
    for (const [eq, pts] of Object.entries(resultat.gains)) {
      if (!pts) continue;
      const q = this.e.equipes[eq];
      const de = q.score;
      let vers = de + pts;
      let saut = 0;
      if (vers < this.arrivee && this.cases[vers] === 'tremplin') { saut = SAUT_TREMPLIN; vers += saut; }
      q.score = vers;
      resultat.deplacements.push({ equipe: +eq, de, pas: pts, saut, vers });
    }
    t.resultat = resultat;
    this.e.phase = 'resultat';
  }
  // Bouton pressé trop vite : on reprend là où on en était
  annulerTrouve() {
    const t = this.e.tour;
    if (this.e.phase !== 'resultat' || t.resultat?.genre !== 'trouve' || !t.avantTrouve) return false;
    for (const d of t.resultat.deplacements) this.e.equipes[d.equipe].score = d.de;
    const j = this.joueur(t.dessinateur);
    if (j) j.stats = t.avantTrouve.stats;
    const reste = t.avantTrouve.reste;
    t.resultat = null; t.avantTrouve = null;
    this.e.phase = 'dessin';
    this.lancerSablier(reste, t.duree);
    return true;
  }
  suite() {
    if (this.e.phase !== 'resultat') return false;
    const t = this.e.tour;
    if (t.genre === 'defi') this.e.equipes.forEach((q) => { q.rang++; });
    else this.e.equipes[t.equipe].rang++;
    this.e.nTour++;
    const finDeManche = this.e.nTour % this.e.equipes.length === 0;
    if (finDeManche && this.e.equipes.some((q) => q.score >= this.arrivee)) this.terminer();
    else this.preparerTour();
    return true;
  }
  derniereManche() { return this.e.equipes.some((q) => q.score >= this.arrivee); }
  // Commande de l'animateur : saute le tour, quelle que soit la phase
  passer() {
    if (['salon', 'podium'].includes(this.e.phase)) return false;
    if (this.e.phase !== 'resultat') this.finirTour({ genre: 'passe', gagnante: null, gains: {}, details: [] });
    return this.suite();
  }
  corrigerScore(eq, delta) { const q = this.e.equipes[eq]; if (q) q.score = Math.max(0, q.score + delta); }

  // ---------- défis ----------
  lancerDefi(id = null) {
    if (!['plateau', 'resultat', 'choix'].includes(this.e.phase)) return false;
    if (this.e.phase === 'resultat') { this.e.forcerDefi = true; return true; }
    if (this.e.tour.genre === 'defi') return false;
    this.e.tour.genre = 'defi';
    this.e.tour.folie = null;
    this.e.tour.cartes = null;
    this.e.phase = 'plateau';
    this.preparerDefi(id);
    return true;
  }
  preparerDefi(id = null) {
    const t = this.e.tour;
    t.defi = this.defisPossibles().includes(id) ? id : this.tirerDefi();
    const d = DEFIS[t.defi];
    t.dessinateurs = {};
    for (const q of this.e.equipes) { const p = this.prochainDessinateur(q.id); if (p) t.dessinateurs[q.id] = p; }
    t.prets = {};
    t.duree = d.duree || this.e.reglages.duree;
    if (d.type === 'course') {
      const c = this.tirerCarte(this.pioche(['f', 'm', 'm', 'd']));
      Object.assign(t, c, { indices: this.indicesDe(c.theme, c.mot), themeVisible: this.e.reglages.montrerTheme });
      t.taches = {};
    } else if (d.type === 'rafale') {
      t.file = [];
      while (t.file.length < 25) { const { theme, mot } = this.tirerCarte('f', t.file.slice(-2)); t.file.push({ theme, mot }); }
      t.rafale = Object.fromEntries(Object.keys(t.dessinateurs).map((k) => [k, { i: 0, trouves: [] }]));
    } else {
      const libres = SUJETS_ABSURDES.filter((s) => !this.e.utilises.includes(s));
      t.mot = this.pioche(libres.length ? libres : SUJETS_ABSURDES);
      this.e.utilises.push(t.mot);
      t.votes = {};
    }
  }
  equipeDessinee(pid) {
    const d = this.e.tour?.dessinateurs;
    if (!d) return null;
    const k = Object.keys(d).find((eq) => d[eq] === pid);
    return k === undefined ? null : +k;
  }
  pret(pid) {
    const t = this.e.tour;
    const eq = this.equipeDessinee(pid);
    if (this.e.phase !== 'plateau' || t.genre !== 'defi' || eq === null) return false;
    t.prets[eq] = true;
    if (Object.keys(t.dessinateurs).every((k) => t.prets[k])) this.demarrerDefi();
    return true;
  }
  demarrerDefi() {
    const t = this.e.tour;
    if (this.e.phase !== 'plateau' || t.genre !== 'defi') return false;
    this.e.phase = 'defi';
    this.lancerSablier(t.duree);
    return true;
  }
  trouveDefi(pid) {
    const t = this.e.tour;
    const eq = this.equipeDessinee(pid);
    const type = DEFIS[t.defi].type;
    if (eq === null) return false;
    if (type === 'course') {
      const temps = t.duree - this.reste();
      const s = this.joueur(pid).stats;
      s.dessines++; s.trouves++;
      if (s.eclair === null || temps < s.eclair) s.eclair = temps;
      const details = this.detailPoints();
      this.finirTour({ genre: 'defi', gagnante: eq, temps, details, gains: { [eq]: somme(details) } });
      return true;
    }
    if (type === 'rafale') {
      const r = t.rafale[eq];
      r.trouves.push(t.file[r.i % t.file.length].mot);
      r.i++;
      this.joueur(pid).stats.trouves++;
      return true;
    }
    return false;
  }
  passerMot(pid) {
    const t = this.e.tour;
    const eq = this.equipeDessinee(pid);
    if (this.e.phase !== 'defi' || DEFIS[t.defi].type !== 'rafale' || eq === null) return false;
    t.rafale[eq].i++;
    return true;
  }
  lancerTache(pid, cible) {
    const t = this.e.tour;
    const j = this.joueur(pid);
    if (this.e.phase !== 'defi' || !DEFIS[t.defi].encre || !j || cible === j.equipe || !t.dessinateurs[cible]) return false;
    if (this.equipeDessinee(pid) !== null) return false;
    const n = t.taches[pid] || 0;
    if (n >= TACHES_PAR_JOUEUR) return false;
    t.taches[pid] = n + 1;
    j.stats.taches++;
    return true;
  }
  voter(pid, eq) {
    const t = this.e.tour;
    const j = this.joueur(pid);
    if (this.e.phase !== 'vote' || !j || j.equipe === eq || !t.dessinateurs[eq] || pid in t.votes) return false;
    t.votes[pid] = eq;
    if (this.votants().every((p) => p in t.votes)) this.cloreVote();
    return true;
  }
  votants() { return this.e.ordre.filter((p) => this.e.joueurs[p].enLigne); }
  cloreVote() {
    const t = this.e.tour;
    if (this.e.phase !== 'vote') return false;
    const compte = Object.fromEntries(Object.keys(t.dessinateurs).map((k) => [k, 0]));
    for (const eq of Object.values(t.votes)) compte[eq]++;
    const paliers = [...new Set(Object.values(compte))].filter((n) => n > 0).sort((a, b) => b - a);
    const gains = {};
    for (const [eq, n] of Object.entries(compte)) {
      const r = paliers.indexOf(n);
      if (n > 0 && r < POINTS_CONCOURS.length) gains[eq] = POINTS_CONCOURS[r];
      const j = this.joueur(t.dessinateurs[eq]);
      if (j) j.stats.votes += n;
    }
    const premiers = Object.keys(compte).filter((k) => compte[k] === paliers[0]);
    this.finirTour({ genre: 'concours', gagnante: premiers.length === 1 ? +premiers[0] : null, gains, votes: compte, details: [] });
    return true;
  }

  // ---------- sablier ----------
  // Ce que le mot rapporte s'il est trouvé maintenant
  detailPoints() {
    const t = this.e.tour;
    const l = [{ quoi: QUOI[t.niveau], pts: t.points }];
    const v = bonusVitesse(this.reste(), t.duree);
    if (v) l.push({ quoi: txt('Bonus vitesse'), pts: v });
    if (t.folie) l.push({ quoi: txt('Bonus folie'), pts: BONUS_FOLIE });
    const malus = Math.min(this.nIndices() * MALUS_INDICE, somme(l) - 1);
    if (malus > 0) l.push({ quoi: txt('Indices'), pts: -malus });
    return l;
  }
  // Combien d'indices sont déjà affichés
  nIndices() { const t = this.e.tour; return t?.indices?.length && ['dessin', 'defi'].includes(this.e.phase) ? indicesSortis(this.reste(), t.duree, t.indices.length) : 0; }
  enJeu() {
    const t = this.e.tour;
    return t && t.niveau && (this.e.phase === 'dessin' || (this.e.phase === 'defi' && DEFIS[t.defi].type === 'course')) ? somme(this.detailPoints()) : null;
  }
  lancerSablier(reste, duree = reste) {
    const t = this.e.tour;
    t.duree = duree;
    t.pause = false;
    t.reste = null;
    t.fin = this.horloge() + reste * 1000;
  }
  reste() {
    const t = this.e.tour;
    if (!t) return 0;
    if (t.pause) return t.reste;
    if (!t.fin) return 0;
    return Math.max(0, (t.fin - this.horloge()) / 1000);
  }
  pause(oui) {
    const t = this.e.tour;
    if (!['dessin', 'defi'].includes(this.e.phase) || t.pause === oui) return false;
    if (oui) { t.reste = this.reste(); t.pause = true; t.fin = null; }
    else this.lancerSablier(t.reste, t.duree);
    return true;
  }
  // À appeler régulièrement ; renvoie true si le temps vient d'expirer
  battement() {
    const t = this.e.tour;
    if (!['dessin', 'defi'].includes(this.e.phase) || t.pause || this.reste() > 0) return false;
    if (this.e.phase === 'dessin') { this.rater('temps'); return true; }
    const type = DEFIS[t.defi].type;
    if (type === 'rafale') {
      const gains = Object.fromEntries(Object.entries(t.rafale).map(([k, r]) => [k, Math.min(MAX_RAFALE, r.trouves.length)]));
      const max = Math.max(...Object.values(gains));
      const premiers = Object.keys(gains).filter((k) => gains[k] === max);
      this.finirTour({ genre: 'rafale', gagnante: max > 0 && premiers.length === 1 ? +premiers[0] : null, gains, details: [] });
    } else if (type === 'concours') { t.fin = null; this.e.phase = 'vote'; }
    else this.finirTour({ genre: 'temps', gagnante: null, gains: {}, details: [] });
    return true;
  }

  // ---------- fin ----------
  terminer() {
    const tri = [...this.e.equipes].sort((a, b) => b.score - a.score);
    let rang = 0;
    this.e.podium = {
      classement: tri.map((q, i) => { if (i === 0 || q.score < tri[i - 1].score) rang = i + 1; return { equipe: q.id, score: q.score, rang }; }),
      prix: this.prix(),
    };
    this.e.phase = 'podium';
    this.e.tour = null;
  }
  prix() {
    const js = this.e.ordre.map((p) => this.e.joueurs[p]);
    const pris = new Set();
    const liste = [];
    const donner = (id, val, min = false) => {
      const c = js.filter((j) => !pris.has(j.id) && val(j) !== null && val(j) > 0).sort((a, b) => (min ? val(a) - val(b) : val(b) - val(a)))[0];
      if (c) { pris.add(c.id); liste.push({ id, joueur: c.id, n: Math.max(1, Math.round(val(c))) }); }
    };
    donner('picasso', (j) => j.stats.trouves);
    donner('eclair', (j) => j.stats.eclair, true);
    donner('brule', (j) => j.stats.difficiles);
    donner('musee', (j) => j.stats.votes);
    donner('encre', (j) => j.stats.taches);
    donner('gribouille', (j) => Math.round(j.stats.encre / 1000));
    donner('public', (j) => j.stats.reactions);
    donner('courage', (j) => j.stats.rates);
    return liste;
  }
  rejouer() {
    this.e.phase = 'salon';
    this.e.tour = null;
    this.e.podium = null;
    this.e.nTour = 0;
    this.creerEquipes();
  }

  // ---------- ce que chaque GSM a le droit de voir ----------
  vue(pid) {
    const e = this.e;
    const j = e.joueurs[pid];
    const t = e.tour;
    const v = {
      phase: e.phase, langue: e.reglages.langue, mode: e.reglages.mode, arrivee: this.arrivee,
      moi: j ? { nom: j.nom, equipe: j.equipe, avatar: j.avatar } : null,
      equipes: e.equipes.map((q) => ({ id: q.id, nom: q.nom, score: q.score, membres: this.membres(q.id).map((m) => ({ nom: m.nom, enLigne: m.enLigne, moi: m.id === pid })) })),
      sablier: t && ['dessin', 'defi'].includes(e.phase) ? { reste: this.reste(), duree: t.duree, pause: t.pause, base: this.enJeu() === null ? null : t.points + (t.folie ? BONUS_FOLIE : 0), indices: t.indices?.length || 0 } : null,
      role: 'spectateur',
    };
    if (!j) return v;
    if (e.phase === 'podium') {
      v.podium = e.podium.classement;
      v.prix = e.podium.prix.filter((p) => p.joueur === pid);
      return v;
    }
    if (!t) return v;
    const dessineDefi = this.equipeDessinee(pid);
    v.role = t.genre === 'defi' ? (dessineDefi !== null ? 'artiste' : 'soutien')
      : pid === t.dessinateur ? 'artiste' : j.equipe === t.equipe ? 'devin' : 'spectateur';
    v.tour = { n: t.n, equipe: t.equipe, genre: t.genre, folie: t.folie, defi: t.defi, dessinateur: this.joueur(t.dessinateur)?.nom || '' };
    const artiste = v.role === 'artiste';
    // Les indices déjà affichés sur le grand écran, et seulement ceux-là
    if (this.nIndices()) v.indices = t.indices.slice(0, this.nIndices());
    if (e.phase === 'choix' && artiste) v.cartes = t.cartes.map((c) => ({ ...c, theme: etiquette(c.theme) }));
    if (e.phase === 'dessin' && artiste) Object.assign(v, { mot: t.mot, theme: etiquette(t.theme), niveau: t.niveau, points: t.points, themeVisible: t.themeVisible });
    if (t.genre === 'defi') {
      v.adversaires = Object.keys(t.dessinateurs).map(Number).filter((k) => k !== j.equipe);
      v.pret = dessineDefi !== null && !!t.prets[dessineDefi];
      if (e.phase === 'defi') {
        const type = DEFIS[t.defi].type;
        v.taches = DEFIS[t.defi].encre ? TACHES_PAR_JOUEUR - (t.taches[pid] || 0) : 0;
        if (artiste) {
          if (type === 'rafale') { const r = t.rafale[dessineDefi]; const c = t.file[r.i % t.file.length]; Object.assign(v, { mot: c.mot, theme: etiquette(c.theme), nTrouves: r.trouves.length, iMot: r.i }); }
          else Object.assign(v, { mot: t.mot, theme: etiquette(t.theme), niveau: t.niveau, points: t.points });
        }
        if (type === 'concours') v.mot = t.mot;
      }
      if (e.phase === 'vote') { v.mot = t.mot; v.monVote = t.votes[pid] ?? null; }
    }
    if (e.phase === 'resultat') {
      v.resultat = { ...t.resultat };
      v.mot = t.mot; v.theme = etiquette(t.theme); v.niveau = t.niveau;
      v.peutAnnuler = artiste && t.resultat.genre === 'trouve';
    }
    return v;
  }

  sauvegarde() { return JSON.parse(JSON.stringify(this.e)); }
  static restaurer(etat, opts = {}) {
    const e = JSON.parse(JSON.stringify(etat));
    for (const j of Object.values(e.joueurs)) j.enLigne = false;
    e.reglages = { ...REGLAGES, ...e.reglages };
    const p = new Partie({ ...opts, etat: e });
    // Un tour interrompu par un rechargement reprend au plateau, sans perdre les scores.
    if (['choix', 'dessin', 'defi', 'vote'].includes(e.phase)) { e.equipes[e.tour.equipe].scoreDernierTour = null; p.preparerTour(); }
    return p;
  }
}

const somme = (l) => l.reduce((a, d) => a + d.pts, 0);
export function nettoieNom(nom, max = 14) {
  return String(nom || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}
