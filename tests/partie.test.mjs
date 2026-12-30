import test from 'node:test';
import assert from 'node:assert/strict';
import { Partie } from '../js/partie.js';
import * as L from '../js/langue.js';
import TEXTES from '../js/textes.js';
import { DRAPEAUX } from '../js/drapeaux.js';
import { cles } from './cles.mjs';
import { choisirIndices } from '../js/listes.js';
import { FOLIES, DEFIS, plateau, PARCOURS } from '../js/config.js';

let t0 = 0;
const horloge = () => t0;
function graine(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function partie(n = 4, reglages = {}, s = 42) {
  t0 = 1000;
  const p = new Partie({ reglages: { nbEquipes: 2, ...reglages }, rng: graine(s), horloge });
  for (let i = 0; i < n; i++) p.rejoindre('p' + i, { nom: 'Joueur ' + i, avatar: {} });
  return p;
}
const jouer = (p, i = 0) => { const d = p.tour.dessinateur; assert.ok(p.ouvrirCartes(d)); assert.ok(p.choisir(d, i)); return d; };

test('langue : chacune a son drapeau', () => assert.deepEqual(Object.keys(DRAPEAUX), Object.keys(L.LANGUES)));

test('textes : tout ce qui s’affiche est traduit dans les quatre autres langues', () => {
  const c = cles(), trous = (s) => (s.match(/\{\w+\}/g) || []).filter((x) => x !== '{ord}').sort().join();
  assert.ok(c.size > 600, String(c.size));
  assert.deepEqual([...c].filter((s) => !Object.hasOwn(TEXTES, s)), [], 'textes sans traduction');
  assert.deepEqual(Object.keys(TEXTES).filter((s) => !c.has(s)), [], 'traductions devenues inutiles');
  for (const [s, l] of Object.entries(TEXTES)) { assert.equal(l.length, L.COLONNES.length, s); for (const x of l) { assert.ok(x, s); assert.equal(trous(x), trous(s), `${s} → ${x}`); } }
});

test('langue : pluriels, noms d’équipe et mots suivent le choix, sans toucher aux noms personnalisés', async () => {
  const p = partie(4), mots = (themes) => new Set(themes.flatMap((t) => [...t.f, ...t.m, ...t.d]));
  assert.equal(L.trn(0, '{n} point', '{n} points'), '0 point');
  assert.equal(L.nomEquipe(p.e.equipes[0]), 'Les Tomates');
  p.nommerEquipe(1, 'Les Zouaves');
  try {
    for (const l of ['de', 'en', 'nl', 'es']) {
      await L.changerLangue(l); p.parler(l);
      assert.equal(p.vue('p0').langue, l);
      assert.notEqual(L.nomEquipe(p.e.equipes[0]), 'Les Tomates'); assert.equal(L.nomEquipe(p.e.equipes[1]), 'Les Zouaves');
      const q = partie(4); q.demarrer(); q.ouvrirCartes(q.tour.dessinateur);
      const banque = mots(L.THEMES); for (const c of q.tour.cartes) assert.ok(banque.has(c.mot), c.mot);
    }
    await L.changerLangue('en'); assert.equal(L.trn(0, '{n} point', '{n} points'), '0 points');
    await L.changerLangue('xx'); assert.equal(L.langue, 'fr');
    // Deux clics rapides : seule la dernière langue demandée s'applique.
    assert.deepEqual(await Promise.all([L.changerLangue('de'), L.changerLangue('es')]), [false, true]); assert.equal(L.langue, 'es');
  } finally { await L.changerLangue('fr'); }
});

test('salon : 12 joueurs maximum, équipes équilibrées', () => {
  const p = partie(12, { nbEquipes: 4 });
  assert.equal(p.rejoindre('p12', { nom: 'Trop', avatar: {} }).raison, 'complet');
  for (const q of p.e.equipes) assert.equal(p.membres(q.id).length, 3);
  assert.ok(p.rejoindre('p3', { nom: 'Retour', avatar: {} }).retour);
  p.regler({ nbEquipes: 2 });
  assert.ok(p.e.ordre.every((id) => p.joueur(id).equipe < 2));
});

test('choix : trois niveaux et trois thèmes différents, choix définitif, sablier lancé au choix', () => {
  const p = partie(); p.demarrer();
  const d = p.tour.dessinateur;
  assert.ok(!p.ouvrirCartes('p1'));
  p.ouvrirCartes(d);
  assert.deepEqual(p.tour.cartes.map((c) => c.niveau), ['f', 'm', 'd']);
  assert.equal(new Set(p.tour.cartes.map((c) => c.theme)).size, 3);
  assert.equal(p.tour.fin, null);
  assert.ok(!p.choisir('p1', 0));
  assert.ok(p.choisir(d, 2));
  assert.equal(p.reste(), 180);
  assert.ok(!p.choisir(d, 0));
  assert.equal(p.tour.niveau, 'd');
});

test('secret : seul le GSM de l’artiste reçoit les cartes et le mot', () => {
  const p = partie(); p.demarrer();
  const d = p.tour.dessinateur;
  p.ouvrirCartes(d);
  for (const id of p.e.ordre) assert.equal(!!p.vue(id).cartes, id === d);
  p.choisir(d, 1);
  for (const id of p.e.ordre) {
    assert.equal(JSON.stringify(p.vue(id)).includes(JSON.stringify(p.tour.mot)), id === d);
    assert.equal(p.vue(id).theme !== undefined, id === d);
  }
  p.trouve(d);
  assert.ok(p.e.ordre.every((id) => p.vue(id).mot === p.tour.mot));
});

test('points : plus c’est difficile, plus ça rapporte', () => {
  const gains = [0, 1, 2].map((i) => { const p = partie(); p.demarrer(); const d = jouer(p, i); t0 += 170e3; p.trouve(d); return p.tour.resultat.gains[0]; });
  assert.deepEqual(gains, [2, 3, 5]);
});

test('points : plus on trouve vite, plus on gagne', () => {
  const apres = (s) => { const p = partie(); p.demarrer(); const d = jouer(p, 0); t0 += s * 1000; const enJeu = p.enJeu(); p.trouve(d); assert.equal(p.tour.resultat.gains[0], enJeu); return enJeu; };
  assert.deepEqual([0, 44, 46, 91, 136, 179].map(apres), [5, 5, 4, 3, 2, 2]);
});

test('indices : répartis sur le sablier, un point de moins à chaque fois, jamais moins d’un point', () => {
  const enJeu = (nbIndices, s, i = 2) => { const p = partie(4, { indices: true, nbIndices, folies: false }); p.demarrer(); const d = jouer(p, i); assert.equal(p.tour.indices.length, nbIndices); t0 += s * 1000; const r = [p.nIndices(), p.enJeu()]; p.trouve(d); assert.equal(p.tour.resultat.gains[0], r[1]); return r; };
  // Mot difficile : 5 points, plus 3, 2, 1 ou 0 selon le quart du sablier (180 s).
  assert.deepEqual([0, 89, 90, 179].map((s) => enJeu(1, s)), [[0, 8], [0, 7], [1, 5], [1, 4]]);
  assert.deepEqual([59, 60, 119, 120].map((s) => enJeu(2, s)), [[0, 7], [1, 6], [1, 5], [2, 4]]);
  assert.deepEqual([44, 45, 90, 135, 179].map((s) => enJeu(3, s)), [[0, 8], [1, 6], [2, 4], [3, 2], [3, 2]]);
  assert.deepEqual(enJeu(3, 179, 0), [3, 1]);
});

test('indices : chacun reste secret jusqu’à son heure, la pause les retient aussi', () => {
  const p = partie(4, { indices: true, nbIndices: 3 }); p.demarrer(); const d = jouer(p, 1), [a, b, c] = p.tour.indices, spect = p.e.ordre.find((x) => x !== d);
  const vus = () => { for (const id of p.e.ordre) { const s = JSON.stringify(p.vue(id)); [a, b, c].forEach((x, i) => assert.equal(s.includes(JSON.stringify(x)), i < p.nIndices(), `${id} ${x}`)); } return p.vue(spect).indices?.length || 0; };
  assert.equal(vus(), 0); t0 += 46e3; assert.equal(vus(), 1); p.pause(true); t0 += 600e3; assert.equal(vus(), 1); p.pause(false); t0 += 45e3; assert.equal(vus(), 2);
  p.trouve(d); assert.ok(p.annulerTrouve()); assert.equal(vus(), 2);
});

test('indices : éteints par défaut, choisis selon le nombre voulu', () => {
  const p = partie(); p.demarrer(); jouer(p); assert.deepEqual(p.tour.indices, []); t0 += 170e3; assert.equal(p.nIndices(), 0);
  const l = ['un', 'deux', 'trois'];
  assert.deepEqual([0, 1, 2, 3].map((n) => choisirIndices(l, n)), [[], ['deux'], ['un', 'deux'], l]);
  assert.deepEqual([1, 2, 3].map((n) => choisirIndices(['un', '', ''], n)), [['un'], ['un'], ['un']]);
  assert.deepEqual(choisirIndices(['', '', 'trois'], 2), ['trois']); assert.deepEqual(choisirIndices(undefined, 3), []);
});

test('indices : aussi dans les défis où tout le monde dessine le même mot, pas dans la rafale', () => {
  for (const [defi, n] of [['bataille', 2], ['rafale', 0]]) { const p = partie(4, { indices: true }); p.demarrer(); p.e.pile.defis = [defi]; p.lancerDefi(); p.demarrerDefi(); assert.equal(p.tour.indices?.length || 0, n); assert.equal(p.vue('p0').sablier.indices, n); }
});

test('annuler un « Trouvé » pressé trop tôt rend le temps et retire les points', () => {
  const p = partie(); p.demarrer(); const d = jouer(p, 0); t0 += 10e3; p.trouve(d);
  assert.ok(p.annulerTrouve());
  assert.equal(p.e.equipes[0].score, 0);
  assert.equal(Math.round(p.reste()), 170);
  assert.equal(p.joueur(d).stats.trouves, 0);
  t0 += 50e3; assert.equal(p.enJeu(), 4);
});

test('sablier : pause, reprise, temps écoulé', () => {
  const p = partie(4, { duree: 60 }); p.demarrer(); jouer(p);
  t0 += 20e3; p.pause(true); t0 += 500e3;
  assert.equal(p.reste(), 40); assert.equal(p.battement(), false);
  p.pause(false); t0 += 39e3; assert.equal(p.battement(), false);
  t0 += 2e3; assert.ok(p.battement());
  assert.equal(p.tour.resultat.genre, 'temps'); assert.equal(p.e.equipes[0].score, 0);
});

test('rotation : chaque joueur dessine à son tour', () => {
  const p = partie(4, { folies: false, defis: false }); p.demarrer();
  const vus = [];
  for (let i = 0; i < 4; i++) { vus.push(p.tour.dessinateur); jouer(p); p.abandonner(p.tour.dessinateur); p.suite(); }
  assert.equal(new Set(vus).size, 4);
});

test('défi : tout le monde dessine le même mot, la première équipe gagne', () => {
  const p = partie(6, { nbEquipes: 3 }); p.demarrer();
  p.e.pile.defis = ['bataille']; p.lancerDefi();
  const ds = Object.values(p.tour.dessinateurs);
  assert.equal(ds.length, 3);
  ds.forEach((d) => p.pret(d));
  assert.equal(p.phase, 'defi');
  assert.equal(new Set(ds.map((d) => p.vue(d).mot)).size, 1);
  const autre = p.e.ordre.find((x) => !ds.includes(x));
  assert.equal(p.vue(autre).mot, undefined);
  p.trouve(ds[2]);
  assert.equal(p.tour.resultat.gagnante, 2);
  assert.ok(p.e.equipes[2].score >= 2 && p.e.equipes[0].score === 0);
});

test('défi rafale : un point par mot, plafonné', () => {
  const p = partie(); p.demarrer(); p.e.pile.defis = ['rafale']; p.lancerDefi(); p.demarrerDefi();
  const [a, b] = Object.values(p.tour.dessinateurs);
  for (let i = 0; i < 7; i++) p.trouve(a);
  p.passerMot(b); p.trouve(b);
  t0 += 76e3; p.battement();
  assert.deepEqual(p.tour.resultat.gains, { 0: 5, 1: 1 });
});

test('concours d’art : réservé à 3 équipes, pas de vote pour soi', () => {
  assert.ok(!partie(4).defisPossibles().includes('concours'));
  const p = partie(6, { nbEquipes: 3 }); p.demarrer(); p.e.pile.defis = ['concours']; p.lancerDefi(); p.demarrerDefi();
  t0 += 91e3; p.battement(); assert.equal(p.phase, 'vote');
  assert.ok(!p.voter('p0', 0));
  for (const [id, v] of [['p0', 1], ['p1', 2], ['p2', 1], ['p3', 1 + 1], ['p4', 0], ['p5', 1]]) p.voter(id, v);
  assert.equal(p.phase, 'resultat');
  assert.deepEqual(p.tour.resultat.gains, { 1: 4, 2: 2 });
});

test('guerre d’encre : trois taches par joueur, jamais sur sa propre équipe', () => {
  const p = partie(); p.demarrer(); p.e.pile.defis = ['encre']; p.lancerDefi(); p.demarrerDefi();
  const s = p.e.ordre.find((x) => p.equipeDessinee(x) === null);
  const eq = p.joueur(s).equipe;
  assert.ok(!p.lancerTache(s, eq));
  for (let i = 0; i < 3; i++) assert.ok(p.lancerTache(s, 1 - eq));
  assert.ok(!p.lancerTache(s, 1 - eq));
});

test('déconnexion : l’artiste absent est remplacé, le retrait ne bloque pas la partie', () => {
  const p = partie(); p.enLigne('p0', false); p.demarrer();
  assert.equal(p.tour.dessinateur, 'p2');
  jouer(p); p.retirer('p2');
  assert.equal(p.phase, 'plateau'); assert.equal(p.tour.dessinateur, 'p0');
  p.retirer('p0');
  assert.equal(p.tour.equipe, 1);
});

test('reprise après rechargement', () => {
  const p = partie(); p.demarrer(); const d = jouer(p, 1); t0 += 90e3; p.trouve(d); p.suite(); jouer(p);
  const r = Partie.restaurer(p.sauvegarde(), { rng: graine(3), horloge });
  assert.equal(r.phase, 'plateau'); assert.equal(r.e.equipes[0].score, p.e.equipes[0].score); assert.equal(r.tour.equipe, 1);
});

test('plateau : départ, arrivée et cases spéciales', () => {
  for (const k of Object.keys(PARCOURS)) { const c = plateau(k); assert.equal(c.length, PARCOURS[k].cases + 1); for (const x of ['depart', 'arrivee', 'folie', 'defi', 'tremplin']) assert.ok(c.includes(x)); }
});

test('200 parties complètes au hasard vont jusqu’au podium', () => {
  const foliesVues = new Set(); const defisVus = new Set();
  for (let s = 1; s <= 200; s++) {
    const r = graine(s * 7919);
    const nbEquipes = 2 + (s % 5);
    const p = partie(Math.min(12, nbEquipes * 2), { nbEquipes, mode: s % 2 ? 'gsm' : 'ardoise', parcours: ['express', 'classique', 'marathon'][s % 3], indices: s % 3 === 0, nbIndices: 1 + (s % 4) % 3 }, s + 5);
    assert.ok(p.demarrer());
    let garde = 0;
    while (p.phase !== 'podium') {
      assert.ok(++garde < 5000);
      for (const id of p.e.ordre) p.vue(id);
      const t = p.tour;
      if (p.phase === 'plateau') { if (t.genre === 'defi') { defisVus.add(t.defi); p.demarrerDefi(); } else { if (t.folie) foliesVues.add(t.folie); p.ouvrirCartes(t.dessinateur); } }
      else if (p.phase === 'choix') p.choisir(t.dessinateur, Math.floor(r() * 3));
      else if (p.phase === 'dessin') { t0 += r() * 100e3; if (r() < .6) p.trouve(t.dessinateur); else { t0 += 300e3; p.battement(); } }
      else if (p.phase === 'defi') { t0 += r() * 40e3; const ds = Object.values(t.dessinateurs); if (r() < .5) p.trouve(ds[Math.floor(r() * ds.length)]); p.battement(); }
      else if (p.phase === 'vote') { p.votants().forEach((id, i) => p.voter(id, (p.joueur(id).equipe + 1 + (i % (nbEquipes - 1))) % nbEquipes)); p.cloreVote(); }
      else if (p.phase === 'resultat') p.suite();
    }
    const c = p.e.podium.classement;
    assert.equal(c[0].rang, 1); assert.ok(c[0].score >= p.arrivee);
    assert.equal(p.e.nTour % nbEquipes, 0);
    assert.equal(new Set(p.e.podium.prix.map((x) => x.joueur)).size, p.e.podium.prix.length);
  }
  assert.equal(foliesVues.size, Object.keys(FOLIES).length);
  assert.equal(defisVus.size, Object.keys(DEFIS).length);
});

test('la vue envoyée à un GSM ne contient jamais l’identifiant secret des autres', () => {
  const p = partie(6), verifier = () => { for (const a of p.e.ordre) { const s = JSON.stringify(p.vue(a)); for (const b of p.e.ordre) if (a !== b) assert.ok(!s.includes(`"${b}"`), `${p.e.phase} : ${a} voit ${b}`); } };
  verifier(); p.demarrer(); p.tour.genre = 'classique'; p.tour.folie = p.tour.defi = null; verifier();
  const d = jouer(p); verifier(); p.trouve(d); assert.equal(p.e.phase, 'resultat'); verifier();
  p.suite(); assert.ok(p.lancerDefi('concours')); verifier(); p.demarrerDefi(); verifier(); p.terminer(); assert.equal(p.e.phase, 'podium'); verifier();
});
