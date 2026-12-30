// Les paquets de cartes créés ou importés par l'utilisateur. Ils restent dans le navigateur du grand écran.
//   { id, nom, categorie: { id } ou { nom, icone }, mots: [{ mot, indices: [a, b, c], niveau }], remplace: 'fr/metier' ou null, date }
import { THEMES, langue } from './langue.js';
import { MIN_JOUABLE, norme } from './listes.js';

const CLE = 'cg-paquets', stock = globalThis.localStorage;
function lire() { try { const l = JSON.parse(stock?.getItem(CLE) || '[]'); return Array.isArray(l) ? l.filter((p) => p?.id && Array.isArray(p.mots)) : []; } catch { return []; } }
let paquets = lire();
globalThis.addEventListener?.('storage', (e) => { if (e.key === CLE) paquets = lire(); });

export const lesPaquets = () => paquets;
export const paquetDe = (id) => paquets.find((p) => p.id === id);
export const nouvelId = () => `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
function garder(l) { try { stock?.setItem(CLE, JSON.stringify(l)); } catch { return false; } paquets = l; return true; }
// Rend faux si le navigateur refuse (plus de place, navigation privée) : rien n'est alors changé.
export const enregistrer = (p) => { const i = paquets.findIndex((x) => x.id === p.id), l = [...paquets], q = { ...p, date: Date.now() }; if (i < 0) l.push(q); else l[i] = q; return garder(l); };
export const supprimer = (id) => garder(paquets.filter((p) => p.id !== id));

// ---------- les catégories ----------
export const jouable = (p) => p.mots.length >= MIN_JOUABLE;
export const etiquetteDe = (p) => { const t = p.categorie?.id && THEMES.find((x) => x.id === p.categorie.id); return t ? { id: t.id, nom: t.nom, icone: t.icone } : { nom: p.categorie?.nom || p.nom, icone: p.categorie?.icone || 'etoile' }; };
// Les catégories inventées par l'utilisateur, une seule fois chacune
export const categoriesPerso = () => { const m = new Map(); for (const p of paquets) if (p.categorie?.nom) m.set(norme(p.categorie.nom), p.categorie); return [...m.values()]; };

const faits = new WeakMap();
function lots(p) {
  if (!faits.has(p)) { const t = { f: [], m: [], d: [], indices: new Map() }; for (const x of p.mots) { (t[x.niveau] || t.m).push(x.mot); if (x.indices?.some(Boolean)) t.indices.set(x.mot, x.indices); } faits.set(p, t); }
  return faits.get(p);
}
const enTheme = (p) => ({ id: p.id, nom: p.nom, icone: etiquetteDe(p).icone, groupe: 'perso', etiquette: etiquetteDe(p), ...lots(p) });

// Tout ce qu'on peut jouer : les catégories du jeu, sauf celles qu'un paquet remplace, puis les paquets.
export function themes() {
  const p = paquets.filter(jouable), caches = new Set(p.map((x) => x.remplace).filter(Boolean));
  return [...THEMES.filter((t) => !caches.has(`${langue}/${t.id}`)), ...p.map(enTheme)];
}
export const themeDe = (id) => THEMES.find((t) => t.id === id) || (paquetDe(id) && enTheme(paquetDe(id)));
// Ce qu'on montre aux joueurs quand la catégorie est annoncée : un identifiant que chaque GSM traduit, ou un nom tel quel.
export const etiquette = (id) => { const t = themeDe(id); return !t ? null : t.etiquette ? t.etiquette.id || t.etiquette : t.id; };
