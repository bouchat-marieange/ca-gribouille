// Le haut-parleur (volumes et choix de la musique), commun au grand écran et au GSM.
import { h, feuillet, curseur, interrupteur, ico, pastille } from './ui.js';
import { son, regler, jouer, PISTES, lancerMusique, voixDisponible } from './son.js';

const pct = (v) => (v ? `${v} %` : 'Coupé');
export function panneauSon({ musique = true } = {}) {
  const lignes = [];
  const muet = interrupteur('Tout couper', son.muet, (v) => { regler({ muet: v }); majBoutonsSon(); });
  if (musique) lignes.push(h('div.ligne', {}, h('h3', {}, ico('note'), 'Musique de fond'), curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.musique * 100), nom: 'Volume de la musique', format: pct, change: (v) => { regler({ musique: v / 100 }); majBoutonsSon(); } })));
  lignes.push(h('div.ligne', {}, h('h3', {}, ico('son'), 'Bruitages'), curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.bruitages * 100), nom: 'Volume des bruitages', format: pct, change: (v) => { regler({ bruitages: v / 100 }); majBoutonsSon(); }, fini: () => jouer('boing') })));
  if (musique) {
    const liste = h('div.pistes', { role: 'radiogroup', 'aria-label': 'Musique de fond' });
    const maj = () => [...liste.children].forEach((b) => b.setAttribute('aria-checked', String(b.dataset.p === son.piste)));
    for (const [id, p] of Object.entries(PISTES)) liste.append(h('button.piste', { type: 'button', role: 'radio', 'data-p': id, onclick: () => { regler({ piste: id }); lancerMusique(); maj(); } }, h('span.disque', {}, h('i')), h('span', {}, h('b', {}, p.nom), h('small', {}, p.ambiance))));
    maj(); lignes.push(h('div.ligne', {}, h('h3', {}, ico('casque'), 'Choisir la musique'), liste));
    lignes.push(interrupteur('Le crayon parle à voix haute', son.voix, (v) => regler({ voix: v }), voixDisponible() ? null : 'Aucune voix française sur cet appareil : il babille et ses bulles suffisent.'));
  }
  lignes.push(muet);
  return feuillet('Son et musique', lignes, { classe: 'son' });
}
const boutons = new Set();
export function boutonSon(opts) { const b = pastille('son', 'Son et musique', () => panneauSon(opts)); boutons.add(b); majBoutonsSon(); return b; }
function majBoutonsSon() { const coupe = son.muet || (!son.musique && !son.bruitages); boutons.forEach((b) => b.replaceChildren(ico(coupe ? 'muet' : 'son'))); }
