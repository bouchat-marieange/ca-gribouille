import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../js/langue.js';
import { CATEGORIES, ICONES_PERSO } from '../js/themes.js';
import { lireBanque, lireListe, texteEnLignes, enLignes, enTexte, decoder, norme, MAX_MOTS } from '../js/listes.js';
import { lireXlsx, ecrireXlsx } from '../js/tableur.js';
import { Partie } from '../js/partie.js';
import { enregistrer, supprimer, themes, themeDe, etiquette, lesPaquets } from '../js/paquets.js';
import { prompt, MODELES, titreModele } from '../js/prompts.js';
import { cahier } from './cahier.mjs';

const N = ['f', 'm', 'd'], lire = (t, o) => lireListe(texteEnLignes(t, o)), T = { paquet: 'Paquet', categorie: 'Catégorie', mot: 'Mot', indice: 'Indice', niveau: 'Niveau', f: 'Facile', m: 'Moyen', d: 'Difficile' };

// ---------- les mots du jeu ----------
const NOUVELLES = ['quotidien', 'corps', 'verbe', 'fruit', 'plat', 'vetement', 'ville', 'emotion', 'geek', 'popculture', 'kid_dessin', 'kid_jouet', 'kid_ecole'];
for (const l of Object.keys(L.LANGUES)) test(`mots (${l}) : toutes les catégories, trois niveaux, trois indices par mot, aucun doublon`, async () => {
  const { default: texte, SUJETS_ABSURDES } = await import(`../js/mots/${l}.js`), banque = lireBanque(texte), vus = new Map();
  assert.deepEqual(Object.keys(banque), CATEGORIES.map((c) => c.id));
  for (const [id, t] of Object.entries(banque)) for (const n of N) {
    assert.ok(t[n].length >= 12, `${id}/${n} : ${t[n].length}`); if (NOUVELLES.includes(id)) assert.equal(t[n].length, 14, `${id}/${n}`);
    for (const m of t[n]) {
      const k = m.toLowerCase(), ind = t.indices.get(m); assert.ok(!vus.has(k), `doublon « ${m} » dans ${id} et ${vus.get(k)}`); vus.set(k, id);
      assert.ok(ind?.length === 3 && ind.every(Boolean) && new Set(ind.map(norme)).size === 3, `indices de « ${m} » (${id})`);
      for (const x of [m, ...ind]) assert.ok(x.length <= 64 && !x.includes("'") && !x.includes('"'), `à corriger : « ${x} »`);
      assert.ok(m.length < 4 || !ind.some((x) => ` ${norme(x).replace(/[^\p{L}\p{N}]+/gu, ' ')} `.includes(` ${norme(m)} `)), `l’indice dit le mot : « ${m} »`);
    }
  }
  assert.ok(vus.size > 1400, String(vus.size));
  assert.equal(new Set(SUJETS_ABSURDES).size, SUJETS_ABSURDES.length); assert.ok(SUJETS_ABSURDES.length >= 20);
});
test('catégories : un nom unique et une icône qui existe, dans chaque langue', () => {
  const icones = readFileSync(new URL('../js/icones.js', import.meta.url), 'utf8'), a = (i) => new RegExp(`(^|[\\s,{])${i}: ['"\`]`, 'm').test(icones);
  for (const l of Object.keys(L.LANGUES)) assert.equal(new Set(CATEGORIES.map((c) => norme(c.noms[l]))).size, CATEGORIES.length, l);
  for (const i of [...CATEGORIES.map((c) => c.icone), ...ICONES_PERSO]) assert.ok(a(i), `icône ${i}`);
});

// ---------- lire une liste ----------
test('liste : le format complet, avec le nom, la catégorie et les titres', () => {
  const r = lire('\ufeffPaquet : Les fruits\r\nCatégorie : Fruits exotiques\r\n\r\nMot ; Indice 1 ; Indice 2 ; Indice 3 ; Niveau\r\nBanane ; Jaune ; Se pèle ; Les singes l’adorent ; Facile\r\nKiwi;Vert;Poilu;Aussi un oiseau;difficile\r\n');
  assert.equal(r.nom, 'Les fruits'); assert.equal(r.categorie, 'Fruits exotiques');
  assert.deepEqual(r.mots, [{ mot: 'Banane', indices: ['Jaune', 'Se pèle', 'Les singes l’adorent'], niveau: 'f' }, { mot: 'Kiwi', indices: ['Vert', 'Poilu', 'Aussi un oiseau'], niveau: 'd' }]);
});
test('liste : les mots seuls suffisent, les cases vides sont permises', () => {
  assert.deepEqual(lire('Chat\nChien\n\nchat\n').mots.map((x) => x.mot), ['Chat', 'Chien']); assert.equal(lire('Chat\nchat').doublons, 1);
  const r = lire('Vache ; facile\nLion ; Le roi ; ; ; 3\nTigre ; ; Rayé\nOurs ; Brun ; Poilu ; Dort ; hard').mots;
  assert.deepEqual(r.map((x) => [x.niveau, ...x.indices]), [['f', '', '', ''], ['m', 'Le roi', '', ''], ['m', '', 'Rayé', ''], ['d', 'Brun', 'Poilu', 'Dort']]);
});
test('liste : un mot du jeu qui ressemble à un titre reste un mot', () => {
  assert.deepEqual(lire('Pomme\nMot\nNiveau').mots.map((x) => x.mot), ['Pomme', 'Mot', 'Niveau']);
  assert.deepEqual(lire('Star Wars : un nouvel espoir\nAlien').mots.map((x) => x.mot), ['Star Wars : un nouvel espoir', 'Alien']);
});
test('liste : ce qu’une IA ajoute autour ne gêne pas', () => {
  const attendu = [['Four', 'Il chauffe'], ['Pain', 'On le coupe']], voir = (t) => lire(t).mots.map((x) => [x.mot, x.indices[0]]);
  assert.deepEqual(voir('```text\n1. **Four** ; Il chauffe\n2. **Pain** ; On le coupe\n```'), attendu);
  assert.deepEqual(voir('- Four ; Il chauffe\n- Pain ; On le coupe'), attendu);
  assert.deepEqual(voir('| Mot | Indice 1 |\n| --- | --- |\n| Four | Il chauffe |\n| Pain | On le coupe |'), attendu);
  assert.deepEqual(voir('Four\tIl chauffe\nPain\tOn le coupe'), attendu);
});
test('liste : colonnes dans un autre ordre, titres dans les cinq langues', () => {
  const r = lire('Level;Hint 3;Hint 1;Word\neasy;trois;un;Cat'); assert.deepEqual(r.mots, [{ mot: 'Cat', indices: ['un', '', 'trois'], niveau: 'f' }]);
  for (const t of ['Woord;Hint 1;Hint 2;Hint 3;Niveau', 'Wort;Hinweis 1;Hinweis 2;Hinweis 3;Stufe', 'Palabra;Pista 1;Pista 2;Pista 3;Nivel']) assert.deepEqual(lire(`${t}\nX;a;b;c;d`).mots, [{ mot: 'X', indices: ['a', 'b', 'c'], niveau: 'd' }]);
});
test('liste : csv avec virgules et guillemets, longueurs et nombre limités', () => {
  assert.deepEqual(lire('Mot,Indice 1\n"Bonjour, toi","Il dit ""salut"""', { csv: true }).mots[0], { mot: 'Bonjour, toi', indices: ['Il dit "salut"', '', ''], niveau: 'm' });
  const r = lire(Array.from({ length: MAX_MOTS + 7 }, (_, i) => `Mot numéro ${i}`).join('\n')); assert.equal(r.mots.length, MAX_MOTS); assert.equal(r.trop, 7);
  assert.equal(lire('a'.repeat(300)).coupes, 1); assert.equal(lire('   \n\n').mots.length, 0);
});
test('fichier texte : UTF-8, UTF-16 et ancien codage de Windows', () => {
  const s = 'Éléphant ; Très gros', u16 = new Uint8Array(2 + s.length * 2); u16.set([0xff, 0xfe]); [...s].forEach((c, i) => { u16[2 + i * 2] = c.charCodeAt(0); });
  for (const o of [new TextEncoder().encode(s), u16, Uint8Array.from(s, (c) => c.charCodeAt(0))]) assert.equal(lire(decoder(o)).mots[0].mot, 'Éléphant');
});

// ---------- aller et retour ----------
const paquet = { nom: 'L’été & <Cie>', categorie: 'Vacances', mots: [{ mot: 'Crème glacée', indices: ['Froid', 'Sucré ; ou pas', 'En cornet'], niveau: 'f' }, { mot: 'Coup de soleil "rouge"', indices: ['', '', ''], niveau: 'm' }, { mot: '2 + 2 = 4', indices: ['=1+1', '', '😀 é'], niveau: 'd' }] };
const propre = (p) => ({ ...p, mots: p.mots.map((x) => ({ ...x, indices: x.indices.map((i) => i.replace(/ ?;/g, ' ,').replace(' ,', ' ,')) })) });
test('export .txt puis import : rien ne se perd', () => { const r = lire(enTexte(paquet, T)); assert.equal(r.nom, paquet.nom); assert.equal(r.categorie, 'Vacances'); assert.deepEqual(r.mots, propre(paquet).mots); });
test('export Excel puis import : rien ne se perd', async () => {
  const r = lireListe(await lireXlsx(ecrireXlsx(enLignes(paquet, T), { titres: 3, feuille: 'L’été / [1]', choix: ['Facile', 'Moyen'] }))); assert.equal(r.nom, paquet.nom); assert.equal(r.categorie, 'Vacances'); assert.deepEqual(r.mots, propre(paquet).mots);
});
test('Excel : fichier illisible, ancien ou vide', async () => {
  await assert.rejects(lireXlsx(new Uint8Array([1, 2, 3])), { raison: 'illisible' }); await assert.rejects(lireXlsx(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0])), { raison: 'ancien' }); await assert.rejects(lireXlsx(new Uint8Array([0x50, 0x4b, 3, 4, 0, 0])), { raison: 'illisible' });
  assert.deepEqual(await lireXlsx(ecrireXlsx([['', '']])), []);
});

// ---------- les paquets dans la partie ----------
let t0 = 0; const partie = (reglages, graine = 5) => { t0 = 1000; const p = new Partie({ reglages: { nbEquipes: 2, folies: false, defis: false, ...reglages }, horloge: () => t0, rng: () => { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; } }); for (let i = 0; i < 4; i++) p.rejoindre('p' + i, { nom: 'J' + i, avatar: {} }); return p; };
const mots = (n, x = {}) => Array.from({ length: n }, (_, i) => ({ mot: `Mot ${i}`, indices: ['', '', ''], niveau: 'm', ...x }));
test('paquet : trois mots suffisent pour jouer, avec les points de leur vrai niveau', () => {
  enregistrer({ id: 'p-a', nom: 'Petit', categorie: { nom: 'Ma famille', icone: 'coeur' }, mots: mots(3), remplace: null });
  try {
    const p = partie({ themes: ['p-a'], montrerTheme: true }); assert.equal(p.indicesPossibles(), false); p.regler({ indices: true }); p.demarrer(); const d = p.tour.dessinateur; p.ouvrirCartes(d);
    assert.equal(new Set(p.tour.cartes.map((c) => c.mot)).size, 3); assert.deepEqual(p.tour.cartes.map((c) => [c.niveau, c.points]), [['m', 3], ['m', 3], ['m', 3]]);
    assert.deepEqual(p.vue(d).cartes[0].theme, { nom: 'Ma famille', icone: 'coeur' }); p.choisir(d, 0); assert.deepEqual(p.tour.indices, []); assert.equal(p.nIndices(), 0);
    for (let i = 0; i < 12; i++) { p.trouve(p.tour.dessinateur); p.suite(); if (p.phase !== 'plateau') break; p.ouvrirCartes(p.tour.dessinateur); p.choisir(p.tour.dessinateur, 2); }
  } finally { supprimer('p-a'); }
});
test('paquet : trop court il reste à l’atelier, supprimé il n’arrête pas une partie', () => {
  enregistrer({ id: 'p-b', nom: 'Deux', categorie: null, mots: mots(2), remplace: null }); assert.ok(!themes().some((t) => t.id === 'p-b')); supprimer('p-b');
  enregistrer({ id: 'p-c', nom: 'Trois', categorie: { id: 'fruit' }, mots: mots(4, { indices: ['a', 'b', 'c'] }), remplace: null }); assert.equal(etiquette('p-c'), 'fruit'); assert.equal(themeDe('p-c').nom, 'Trois');
  const p = partie({ themes: ['p-c'], indices: true }); assert.ok(p.indicesPossibles()); p.demarrer(); p.ouvrirCartes(p.tour.dessinateur); p.choisir(p.tour.dessinateur, 1); assert.deepEqual(p.tour.indices, ['a', 'b']);
  supprimer('p-c'); for (const id of p.e.ordre) p.vue(id); p.trouve(p.tour.dessinateur); for (const id of p.e.ordre) p.vue(id); p.suite(); assert.ok(p.ouvrirCartes(p.tour.dessinateur)); assert.equal(lesPaquets().length, 0);
});
test('paquet : une liste modifiée prend la place de l’originale, dans sa langue seulement', async () => {
  enregistrer({ id: 'p-d', nom: 'Métiers (ma version)', categorie: { id: 'metier' }, mots: mots(5), remplace: 'fr/metier' });
  try { assert.ok(!themes().some((t) => t.id === 'metier')); await L.changerLangue('en'); assert.ok(themes().some((t) => t.id === 'metier')); } finally { await L.changerLangue('fr'); supprimer('p-d'); }
  assert.ok(themes().some((t) => t.id === 'metier'));
});

// ---------- les consignes pour une IA ----------
test('consignes : huit modèles, la liste des catégories du moment, un exemple qui s’importe', async () => {
  assert.equal(MODELES.length, 8); assert.equal(new Set(MODELES.map(titreModele)).size, 8);
  try { for (const l of Object.keys(L.LANGUES)) {
    await L.changerLangue(l);
    for (const m of MODELES) {
      const t = prompt({ ...m, theme: 'La mer', nombre: 20 }); assert.ok(t.includes('La mer') && !/undefined|\{\w+\}/.test(t), t); for (const c of L.THEMES) assert.ok(t.includes(c.nom), c.nom);
      const ex = lire(t.split('\n').filter((x) => x.split(' ; ').length === 5).join('\n')).mots; assert.equal(ex.length, 1, l); assert.equal(ex[0].niveau, 'f'); assert.ok(ex[0].indices.every(Boolean));
    }
  } } finally { await L.changerLangue('fr'); }
});
test('PROMPTS.md correspond au jeu', () => assert.equal(readFileSync(new URL('../PROMPTS.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), cahier(), 'à refaire avec : node tests/cahier.mjs'));
