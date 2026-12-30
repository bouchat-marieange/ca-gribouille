// La langue du jeu. Dans le code, tous les textes sont écrits en français ; tr() en donne la traduction.
//   js/textes.js    : les textes de l'interface, une ligne par phrase, avec ses traductions.
//   js/themes.js    : les catégories et leurs noms.
//   js/mots/xx.js   : les mots à dessiner de chaque langue, avec leurs indices (chargés par le grand écran seulement).
import { EQUIPES } from './config.js';
import { CATEGORIES } from './themes.js';
import { lireBanque } from './listes.js';
import TEXTES from './textes.js';

export const LANGUES = {
  fr: { nom: 'Français', salut: 'Bonjour !', voix: 'fr-BE' },
  en: { nom: 'English', salut: 'Hello!', voix: 'en-GB' },
  nl: { nom: 'Nederlands', salut: 'Hallo!', voix: 'nl-BE' },
  de: { nom: 'Deutsch', salut: 'Guten Tag!', voix: 'de-DE' },
  es: { nom: 'Español', salut: '¡Hola!', voix: 'es-ES' },
};
export const COLONNES = ['en', 'nl', 'de', 'es']; // ordre des traductions dans textes.js

const doc = globalThis.document, GSM = !!doc?.body?.classList.contains('gsm');

// Ces trois valeurs suivent la langue choisie : les modules qui les importent voient toujours la bonne.
export let langue = 'fr', THEMES = [], SUJETS_ABSURDES = [];

// Seule la dernière langue demandée compte, même si une autre finit de se charger après elle. Rend vrai si la langue est appliquée.
let demande = 0;
export async function changerLangue(l) {
  if (!Object.hasOwn(LANGUES, l)) l = 'fr';
  const n = ++demande, mots = GSM ? null : await import(`./mots/${l}.js`);
  if (n !== demande) return false;
  const banque = mots ? lireBanque(mots.default) : {}; SUJETS_ABSURDES = mots?.SUJETS_ABSURDES || [];
  THEMES = CATEGORIES.map((c) => ({ id: c.id, groupe: c.groupe, icone: c.icone, nom: c.noms[l], ...banque[c.id] })); langue = l;
  if (globalThis.document) document.documentElement.lang = l;
  return true;
}

const remplir = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : s);
// En français, la ponctuation double reste collée à son mot, même en fin de ligne.
const insecables = (s) => (langue === 'fr' ? s.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1') : s);
export const tr = (s, v) => insecables(remplir((langue !== 'fr' && TEXTES[s]?.[COLONNES.indexOf(langue)]) || s, v));
// Singulier ou pluriel : zéro est singulier en français, pluriel ailleurs.
export const trn = (n, un, plusieurs, v) => tr((langue === 'fr' ? n > 1 : n !== 1) ? plusieurs : un, { n, ...v });
export const txt = (s) => s; // marque un texte rangé dans une liste et traduit plus tard
// Au milieu d'une phrase, on enlève la majuscule, sauf en allemand où les noms la gardent.
export const enPhrase = (s) => (langue === 'de' ? s : s.charAt(0).toLowerCase() + s.slice(1));
export const liste = (l) => new Intl.ListFormat(langue, { type: 'conjunction' }).format(l);
// Une équipe qui n'a pas été renommée porte un nom traduit.
export const nomEquipe = (q) => (q ? (!q.nom || q.nom === EQUIPES[q.id].nom ? tr(EQUIPES[q.id].nom) : q.nom) : '');
// Pour les petites étiquettes : « Tomates » au lieu de « Les Tomates », « Tomate » au lieu de « Team Tomate ».
export const nomCourt = (q) => (q.nom === EQUIPES[q.id].nom ? nomEquipe(q).replace(/^\S+ /, '') : q.nom);
export const themeDe = (id) => THEMES.find((x) => x.id === id);

// ---------- langue de départ et choix retenu ----------
// Grand écran : adresse (?l=nl), dernier choix, puis langue du navigateur.
// GSM : son propre choix d'abord, sinon il suit le grand écran.
const params = new URLSearchParams(doc ? location.search : '');
const CLE = GSM ? `cg-${(params.get('moi') || '').replace(/\W/g, '')}-langue-gsm` : 'cg-langue';
export function choixRetenu() { try { const l = localStorage.getItem(CLE); return Object.hasOwn(LANGUES, l) ? l : null; } catch { return null; } }
export function retenir(l) {
  try { if (l) localStorage.setItem(CLE, l); else localStorage.removeItem(CLE); } catch { /* navigation privée */ }
  if (!GSM && params.has('l')) { params.delete('l'); const q = params.toString(); history.replaceState(null, '', location.pathname + (q ? `?${q}` : '') + location.hash); }
}
function depart() {
  if (!doc) return 'fr';
  const url = params.get('l'), nav = (navigator.languages || []).map((x) => x.slice(0, 2).toLowerCase()).find((x) => Object.hasOwn(LANGUES, x));
  const l = GSM ? [choixRetenu(), url, nav] : [url, choixRetenu(), nav];
  return l.find((x) => x && Object.hasOwn(LANGUES, x)) || 'fr';
}
try { await changerLangue(depart()); } catch { await changerLangue('fr'); }
