// Les drapeaux des langues, dessinés comme des autocollants qui flottent.
// (Les drapeaux emoji ne s'affichent pas sous Windows.)
// Le tissu va de x = 4 à 44 et mesure 22 de haut ; bande(y, h) en trace une tranche qui suit l'ondulation.
const bande = (y, h, c) => `<path fill="${c}" d="${tranche(y, h)}"/>`;
const tranche = (y, h) => `M4 ${6 + y}c7-3.5 13-3.5 20 0s13 3.5 20 0v${h}c-7 3.5-13 3.5-20 0s-13-3.5-20 0z`;
const colonne = (x, l, c) => `<path fill="${c}" d="M${x} 0h${l}v34h-${l}z"/>`;
const croix = (c, l) => `<path stroke="${c}" stroke-width="${l}" d="M24 0v34M4 17c7-3.5 13-3.5 20 0s13 3.5 20 0"/>`;
const sautoir = (c, l) => `<path stroke="${c}" stroke-width="${l}" d="M2 5l44 24M46 5L2 29"/>`;

export const DRAPEAUX = {
  fr: colonne(0, 17.5, '#2B4BC4') + colonne(17.5, 13, '#fff') + colonne(30.5, 17.5, '#EE3E32'),
  en: `${bande(0, 22, '#22388F')}<g fill="none">${sautoir('#fff', 5.5)}${sautoir('#E5303A', 2)}${croix('#fff', 8.5)}${croix('#E5303A', 5)}</g>`,
  nl: bande(0, 22, '#fff') + bande(0, 7.4, '#D22F3D') + bande(14.6, 7.4, '#2B4BA8'),
  de: bande(0, 22, '#24222E') + bande(7.3, 14.7, '#E5262E') + bande(14.6, 7.4, '#FFC31F'),
  es: `${bande(0, 22, '#D3222F')}${bande(5.5, 11, '#FFC31F')}<path fill="#B0182A" d="M12.500 11h6v3.800a3 3 0 0 1-6 0zM12.500 8.200l1.500 1 1.500-1.700 1.500 1.700 1.500-1v2h-6z"/>`,
};

let n = 0;
export function dessinDrapeau(l) {
  const id = `drapeau-${++n}`, tissu = tranche(0, 22);
  return `<svg viewBox="0 0 48 34" aria-hidden="true"><clipPath id="${id}"><path d="${tissu}"/></clipPath>`
    + `<path d="${tissu}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>`
    + `<g clip-path="url(#${id})">${DRAPEAUX[l]}<path fill="#fff" opacity=".22" d="M9 0h6v34H9z"/><path fill="#24222E" opacity=".14" d="M25 0h9v34h-9z"/></g>`
    + `<path d="${tissu}" fill="none" stroke="#24222E" stroke-width="2.200" stroke-linejoin="round"/></svg>`;
}
