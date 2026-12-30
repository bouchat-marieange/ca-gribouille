// Retrouve dans le code tous les textes qui doivent exister en plusieurs langues.
import { readdirSync, readFileSync } from 'node:fs';
import { EQUIPES, NIVEAUX, PARCOURS, FOLIES, DEFIS, PRIX } from '../js/config.js';
import { OPTIONS, ONGLETS, TITRES, STYLES } from '../js/avatar/catalogue.js';

export function cles() {
  const s = new Set(), dossier = new URL('../js/', import.meta.url), T = "'((?:[^'\\\\]|\\\\.)*)'";
  for (const f of readdirSync(dossier)) {
    if (!f.endsWith('.js') || f === 'textes.js') continue;
    const code = readFileSync(new URL(f, dossier), 'utf8');
    for (const m of code.matchAll(new RegExp(`\\b(?:tr|txt)\\(${T}`, 'g'))) s.add(m[1]);
    for (const m of code.matchAll(new RegExp(`${T}, ${T}`, 'g'))) if (code.slice(Math.max(0, m.index - 60), m.index).match(/\btrn\([^']*$/)) { s.add(m[1]); s.add(m[2]); }
    for (const m of code.matchAll(new RegExp(`nom: ${T}, ambiance: ${T}`, 'g'))) { s.add(m[1]); s.add(m[2]); }
  }
  for (const t of [EQUIPES, NIVEAUX, PARCOURS, FOLIES, DEFIS]) for (const x of Object.values(t)) for (const k of ['nom', 'duree', 'regle', 'regleArdoise', 'dessinateur']) if (typeof x[k] === 'string') s.add(x[k]);
  for (const x of Object.values(PRIX)) { s.add(x.titre); s.add(x.un); s.add(x.plus); }
  for (const l of Object.values(OPTIONS)) for (const x of l) s.add(x.nom);
  for (const x of [...ONGLETS, ...STYLES]) s.add(x.nom);
  for (const x of Object.values(TITRES)) s.add(x);
  return s;
}
if (process.argv[1]?.endsWith('cles.mjs')) console.log([...cles()].join('\n'));
