// Les listes de mots : un seul format pour les mots du jeu, les fichiers .txt et les feuilles Excel.
//   mot ; indice 1 ; indice 2 ; indice 3 ; niveau
// Seul le mot est obligatoire. Rien ici ne touche à l'écran : testé par tests/listes.test.mjs.

export const MAX_MOTS = 500, MAX_MOT = 60, MAX_INDICE = 90, MIN_JOUABLE = 3;
export const norme = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
// Une case propre : une seule ligne, sans caractère de contrôle ni point-virgule (il sépare les colonnes).
export const propre = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b\ufeff]+/g, ' ').replace(/;/g, ',').replace(/\s+/g, ' ').trim();

// ---------- les mots du jeu (js/mots/xx.js) ----------
export function lireBanque(texte) {
  const banque = {}; let theme = null, niveau = 'f';
  for (const brut of texte.split('\n')) {
    const l = brut.trim(); let m;
    if (!l) continue;
    if ((m = l.match(/^# (\w+)$/))) { theme = banque[m[1]] = { f: [], m: [], d: [], indices: new Map() }; continue; }
    if ((m = l.match(/^## ([fmd])$/))) { niveau = m[1]; continue; }
    const [mot, ...ind] = l.split(';').map((x) => x.trim());
    theme[niveau].push(mot); if (ind.some(Boolean)) theme.indices.set(mot, ind);
  }
  return banque;
}

// ---------- quels indices montrer ? ----------
// Un seul : le deuxième. Deux : le premier et le deuxième. Trois : tous. S'il en manque, on prend ceux qui existent.
export function choisirIndices(liste, n) {
  if (!liste || !n) return [];
  const l = { 1: [1], 2: [0, 1], 3: [0, 1, 2] }[n].map((i) => liste[i]).filter(Boolean);
  return l.length ? l : liste.filter(Boolean).slice(0, n);
}

// ---------- mots-clés reconnus, dans les cinq langues ----------
const NOMS = ['paquet', 'nom du paquet', 'pack', 'deck', 'deck name', 'set', 'kaartenset', 'naam', 'kartenset', 'name', 'mazo', 'nom'];
const CATS = ['categorie', 'category', 'kategorie', 'categoria'];
const MOTS = ['mot', 'mots', 'mot a deviner', 'word', 'words', 'word to guess', 'woord', 'woorden', 'te raden woord', 'wort', 'worter', 'gesuchtes wort', 'palabra', 'palabras', 'palabra secreta'];
const INDICE = /^(indices?|hints?|clues?|tips?|hinweise?|pistas?|aanwijzing(?:en)?)\b\D*([123])?/;
const NIVEAU = /^(niveau|difficulte|level|difficulty|moeilijkheid|stufe|schwierigkeit|nivel|dificultad)\b/;
const NIVEAUX = {
  f: ['facile', 'easy', 'makkelijk', 'gemakkelijk', 'leicht', 'einfach', 'facil', 'f'],
  m: ['moyen', 'moyenne', 'medium', 'gemiddeld', 'middel', 'mittel', 'medio', 'media', 'intermedio', 'm'],
  d: ['difficile', 'hard', 'difficult', 'moeilijk', 'schwer', 'schwierig', 'dificil', 'd'],
};
export const niveauDe = (s) => { const n = norme(s); return Object.keys(NIVEAUX).find((k) => NIVEAUX[k].includes(n)) || null; };

// ---------- du texte aux cases ----------
function decouper(ligne, sep) {
  if (!ligne.includes('"')) return ligne.split(sep);
  const l = []; let c = '', dans = false;
  for (let i = 0; i < ligne.length; i++) {
    const x = ligne[i];
    if (x === '"' && (dans || !c.trim())) { if (dans && ligne[i + 1] === '"') { c += '"'; i++; } else dans = !dans; } else if (x === sep && !dans) { l.push(c); c = ''; } else c += x;
  }
  l.push(c); return l;
}
// Accepte aussi ce qu'une IA ajoute parfois : puces, numéros, tableau, blocs de code.
export function texteEnLignes(texte, { csv = false } = {}) {
  const lignes = String(texte).replace(/^\ufeff/, '').split(/\r\n|\r|\n/), virgules = csv && !lignes.some((l) => l.includes(';') || l.includes('\t'));
  const cases = [];
  for (let l of lignes) {
    l = l.trim().replace(/^[-*•]\s+/, '').replace(/^\d{1,3}[.)]\s+/, '').replace(/\*\*/g, '');
    if (!l || l.startsWith('```') || /^\|?[\s:|-]+$/.test(l)) continue;
    if (l.startsWith('#')) { l = l.replace(/^#+\s*/, ''); if (!meta([l])) continue; }
    if (l.startsWith('|')) l = l.replace(/^\||\|$/g, '');
    const sep = l.includes('\t') ? '\t' : l.includes(';') ? ';' : virgules ? ',' : l.includes('|') ? '|' : null;
    cases.push(sep ? decouper(l, sep) : [l]);
  }
  return cases;
}
// « Paquet : Les fruits » ou deux cases « Paquet » | « Les fruits »
function meta(l) {
  const c = l.map((x) => String(x ?? '').trim()), pleines = c.filter(Boolean); if (!pleines.length || pleines.length > 2) return null;
  let [cle, val] = pleines; const m = cle.match(/^([^:]{2,20}?)\s*:\s*(.*)$/); if (m) { cle = m[1]; val = m[2] || val; } else if (pleines.length === 1) return null;
  const k = norme(cle); return NOMS.includes(k) ? ['nom', propre(val)] : CATS.includes(k) ? ['categorie', propre(val)] : null;
}

// ---------- des cases au paquet ----------
export function lireListe(lignes) {
  const r = { nom: '', categorie: '', mots: [], doublons: 0, coupes: 0, trop: 0 }, vus = new Set(); let col = null, debut = true;
  for (const brute of lignes) {
    const l = brute.map(propre); if (!l.some(Boolean)) continue;
    if (debut) {
      const m = meta(brute); if (m && !r[m[0]]) { r[m[0]] = m[1].slice(0, 40); continue; }
      const i = l.findIndex((x) => MOTS.includes(norme(x)));
      if (i >= 0 && (l.filter(Boolean).length > 1 || i === 0)) {
        col = { mot: i, ind: [], niveau: -1 }; let suivant = 0;
        l.forEach((x, k) => { const n = norme(x), t = n.match(INDICE); if (k === i) return; if (t) { const no = t[2] ? t[2] - 1 : suivant; col.ind[no] = k; suivant = no + 1; } else if (NIVEAU.test(n)) col.niveau = k; });
        if (i === 0 && [0, 1, 2].every((k) => col.ind[k] === k + 1) && [-1, 4].includes(col.niveau)) col = null; // ordre habituel
        debut = false; continue;
      }
    }
    debut = false;
    let mot, ind, niveau = null;
    if (col) { mot = l[col.mot]; ind = [0, 1, 2].map((i) => l[col.ind[i]] || ''); niveau = niveauDe(l[col.niveau]); }
    else {
      mot = l[0]; const reste = l.slice(1); while (reste.length && !reste[reste.length - 1]) reste.pop();
      // Le niveau est la cinquième case, ou la dernière si des indices manquent (« Vache ; facile »).
      const fin = reste[reste.length - 1]; if (reste.length > 3) niveau = niveauDe(reste[3]); else if (fin?.length > 1 && niveauDe(fin)) niveau = niveauDe(reste.pop());
      ind = [0, 1, 2].map((i) => reste[i] || '');
    }
    if (!mot) continue;
    const k = norme(mot); if (vus.has(k)) { r.doublons++; continue; }
    if (r.mots.length >= MAX_MOTS) { r.trop++; continue; }
    vus.add(k); if (mot.length > MAX_MOT || ind.some((x) => x.length > MAX_INDICE)) r.coupes++;
    r.mots.push({ mot: mot.slice(0, MAX_MOT), indices: ind.map((x) => x.slice(0, MAX_INDICE)), niveau: niveau || 'm' });
  }
  return r;
}

// ---------- du paquet au fichier ----------
// T donne les mots de la langue choisie : { paquet, categorie, mot, indice, niveau, f, m, d }
export function enLignes(p, T) {
  return [[T.paquet, p.nom], [T.categorie, p.categorie], [T.mot, `${T.indice} 1`, `${T.indice} 2`, `${T.indice} 3`, T.niveau], ...p.mots.map((x) => [x.mot, ...[0, 1, 2].map((i) => x.indices[i] || ''), T[x.niveau]])];
}
export function enTexte(p, T) {
  const [nom, cat, titres, ...mots] = enLignes(p, T);
  return [`${nom[0]} : ${propre(nom[1])}`, `${cat[0]} : ${propre(cat[1])}`, '', titres.join(' ; '), ...mots.map((l) => l.map(propre).join(' ; '))].join('\r\n') + '\r\n';
}

// ---------- lire les octets d'un fichier texte ----------
// Bloc-notes et Excel n'écrivent pas tous de la même façon : UTF-8, UTF-16 ou l'ancien codage de Windows.
export function decoder(octets) {
  const o = new Uint8Array(octets);
  if (o[0] === 0xff && o[1] === 0xfe) return new TextDecoder('utf-16le').decode(o);
  if (o[0] === 0xfe && o[1] === 0xff) return new TextDecoder('utf-16be').decode(o);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(o); } catch { return new TextDecoder('windows-1252').decode(o); }
}
