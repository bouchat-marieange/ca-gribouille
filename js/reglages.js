// Le haut-parleur (volumes et choix de la musique) et la langue, communs au grand écran et au GSM.
import { h, feuillet, choix, avis, curseur, interrupteur, ico, pastille } from './ui.js';
import { LANGUES, langue, changerLangue, retenir, tr } from './langue.js';
import { dessinDrapeau } from './drapeaux.js';
import { son, regler, jouer, PISTES, lancerMusique, voixDisponible } from './son.js';

const pct = (v) => (v ? `${v} %` : tr('Coupé'));
export function panneauSon({ musique = true } = {}) {
  const lignes = [];
  const muet = interrupteur(tr('Tout couper'), son.muet, (v) => { regler({ muet: v }); majBoutonsSon(); });
  if (musique) lignes.push(h('div.ligne', {}, h('h3', {}, ico('note'), tr('Musique de fond')), curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.musique * 100), nom: tr('Volume de la musique'), format: pct, change: (v) => { regler({ musique: v / 100 }); majBoutonsSon(); } })));
  lignes.push(h('div.ligne', {}, h('h3', {}, ico('son'), tr('Bruitages')), curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.bruitages * 100), nom: tr('Volume des bruitages'), format: pct, change: (v) => { regler({ bruitages: v / 100 }); majBoutonsSon(); }, fini: () => jouer('boing') })));
  if (musique) {
    const liste = h('div.pistes', { role: 'radiogroup', 'aria-label': tr('Musique de fond') });
    const maj = () => [...liste.children].forEach((b) => b.setAttribute('aria-checked', String(b.dataset.p === son.piste)));
    for (const [id, p] of Object.entries(PISTES)) liste.append(h('button.piste', { type: 'button', role: 'radio', 'data-p': id, onclick: () => { regler({ piste: id }); lancerMusique(); maj(); } }, h('span.disque', {}, h('i')), h('span', {}, h('b', {}, tr(p.nom)), h('small', {}, tr(p.ambiance)))));
    maj(); lignes.push(h('div.ligne', {}, h('h3', {}, ico('casque'), tr('Choisir la musique')), liste));
    lignes.push(interrupteur(tr('Le crayon parle à voix haute'), son.voix, (v) => regler({ voix: v }), voixDisponible() ? null : tr('Aucune voix dans cette langue sur cet appareil : il babille et ses bulles suffisent.')));
  }
  lignes.push(muet);
  return feuillet(tr('Son et musique'), lignes, { classe: 'son' });
}
const boutons = new Set();
export function boutonSon(opts) { const b = pastille('son', tr('Son et musique'), () => panneauSon(opts)); boutons.add(b); majBoutonsSon(); return b; }
function majBoutonsSon() { const coupe = son.muet || (!son.musique && !son.bruitages); boutons.forEach((b) => b.replaceChildren(ico(coupe ? 'muet' : 'son'))); }

// ---------- langue ----------
// « suivi » : sur le GSM, null veut dire « comme le grand écran ».
async function prendre(l, suite, suivi) {
  try { if (!(await changerLangue(l || suivi))) return; retenir(l); jouer('coucou'); suite?.(l); } catch { avis(tr('Impossible de charger cette langue. Vérifie la connexion.'), { icone: 'globe' }); }
}
const drapeau = (l) => h('span.drapeau', { html: dessinDrapeau(l) });
export const choixLangue = (suite) => { const e = choix(Object.entries(LANGUES).map(([v, x]) => ({ v, t: x.nom, image: drapeau(v) })), langue, (l) => prendre(l, suite), { nom: tr('Langue') }); e.classList.add('langues'); return e; };
export function boutonLangue(suite, { suivi = null, retenu = langue } = {}) {
  return pastille('globe', tr('Langue'), () => {
    const actif = suivi && !retenu ? null : langue, un = (l, nom, salut) => h('button.piste.langue', { type: 'button', role: 'radio', 'aria-checked': String(l === actif), lang: l, onclick: () => { f.fermer(); setTimeout(() => prendre(l, suite, suivi), 180); } }, drapeau(l || suivi), h('span', {}, h('b', {}, nom), h('small', {}, salut)));
    const f = feuillet(tr('Langue'), h('div.pistes', { role: 'radiogroup', 'aria-label': tr('Langue') }, suivi && un(null, tr('Comme le grand écran'), LANGUES[suivi].nom), Object.entries(LANGUES).map(([l, x]) => un(l, x.nom, x.salut))), { classe: 'petit' });
  });
}
