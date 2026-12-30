// Icônes dessinées au trait, toutes sur une grille de 24.
const roue = (() => {
  let d = ''; const n = 8;
  for (let i = 0; i < n; i++) for (const [q, r] of [[-0.3, 7], [-0.2, 9.8], [0.2, 9.8], [0.3, 7]]) { const a = ((i + q) / n) * Math.PI * 2; d += `${d ? 'L' : 'M'}${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`; }
  return `<path d="${d}z"/><circle cx="12" cy="12" r="3"/>`;
})();
const P = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.600 2.600 4 5.600 4 9s-1.400 6.400-4 9c-2.600-2.600-4-5.600-4-9s1.400-6.400 4-9z"/>',
  // thèmes
  mallette: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18M12 12v3"/>',
  micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  clap: '<path d="M4 10h16v10H4zM4 10 3 6l16-4 1 4zM8 4.8l3 3.5M13.5 3.4l3 3.5"/>',
  fiole: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10"/>',
  medaille: '<circle cx="12" cy="15" r="6"/><path d="M9 9.5 6 3h4l2 4 2-4h4l-3 6.5M12.3 12.5v5M11 13.5l1.3-1"/>',
  etiquette: '<path d="M3 4v8l9 9 9-9-9-9H4a1 1 0 0 0-1 1z"/><circle cx="8" cy="8" r="1.5"/>',
  bobine: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="7.5" r="1.8"/><circle cx="16" cy="13.8" r="1.8"/><circle cx="8" cy="13.8" r="1.8"/><path d="M12 21h9"/>',
  livre: '<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>',
  etincelle: '<path d="M10.5 3c.6 5 2.4 6.9 7.5 7.5-5.1.6-6.9 2.5-7.5 7.5-.6-5-2.4-6.9-7.5-7.5 5.1-.6 6.9-2.5 7.5-7.5zM19 15.5v5.5M16.2 18.2h5.6"/>',
  ticket: '<path d="M3 7h18v3.2a2 2 0 0 0 0 3.6V17H3v-3.2a2 2 0 0 0 0-3.6zM14 7v2M14 11v2M14 15v2"/>',
  trident: '<path d="M12 3v18M5 4v5a7 4 0 0 0 14 0V4M3.5 5.5 5 4l1.5 1.5M10.5 4.5 12 3l1.5 1.5M17.5 5.5 19 4l1.5 1.5M9 17h6"/>',
  gsm: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  rire: '<circle cx="12" cy="12" r="9"/><path d="M7 13h10a5 5 0 0 1-10 0zM7.3 9.5 8.8 8l1.5 1.5M13.7 9.5 15.2 8l1.5 1.5"/>',
  patte: '<ellipse cx="6" cy="10.5" rx="1.8" ry="2.5"/><ellipse cx="10" cy="6.5" rx="1.8" ry="2.6"/><ellipse cx="14.5" cy="6.5" rx="1.8" ry="2.6"/><ellipse cx="18.3" cy="10.5" rx="1.8" ry="2.5"/><path d="M12.2 12c-2.5 0-5 3-5 5.5 0 3 3 2.5 5 2.5s5 .5 5-2.5c0-2.5-2.5-5.5-5-5.5z"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  casque: '<path d="M5 15v-3a7 7 0 0 1 14 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/>',
  bulle: '<path d="M4 4h16v12h-9l-5 5v-5H4zM8 8.5h8M8 12h5"/>',
  frites: '<path d="m5 11 2 10h10l2-10zM7 11V5h2.5v6M9.5 11V3H12v8M12 11V4.5h2.5V11M14.5 11V6H17v5"/>',
  // folies et défis
  miroir: '<path d="M12 3v3M12 9v3M12 15v3M12 20.5v.5M9 7 3 18h6zM15 7l6 11h-6z"/>',
  oeil: '<path d="M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7zM4 4l16 16"/><circle cx="12" cy="12" r="3"/>',
  fantome: '<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.3-2-2.4 2-2.3-2-2.3 2-2.4-2zM9.5 10.5V12M14.5 10.5V12"/>',
  manege: '<path d="M12.5 12c0-1.5 2.3-1.3 2.3.6 0 2.2-3.3 3.4-5.3 1.2C7 11 9 7 13 7s7 4 5 8.5S10 21 6 17.5 2.5 8.5 6 5"/>',
  envers: '<path d="M7 4v14M3.5 14.5 7 18l3.5-3.5M17 20V6M13.5 9.5 17 6l3.5 3.5"/>',
  lampe: '<path d="M8 3h8v4l-2 3v11h-4V10L8 7zM8 7h8M12 13v2.5"/>',
  rouleau: '<rect x="3" y="3" width="15" height="6" rx="1.5"/><path d="M18 6h3v5h-9v3"/><rect x="10.5" y="14" width="3" height="7" rx="1"/>',
  troistraits: '<path d="M4 6c4-3 5 3 9 0s5-2 7-1M4 12c4-3 5 3 9 0s5-2 7-1M4 18c4-3 5 3 9 0s5-2 7-1"/>',
  kaleido: '<path d="M12 12V3l6.4 2.6zM12 12h9l-2.6 6.4zM12 12v9l-6.4-2.6zM12 12H3l2.6-6.4z"/>',
  seisme: '<path d="M2 12h4l2-6 3 13 3-15 3 12 2-4h3"/>',
  disco: '<circle cx="12" cy="13" r="7.5"/><path d="M12 2v3.5M4.7 13h14.6M12 5.5c-4 4-4 11 0 15M12 5.5c4 4 4 11 0 15"/>',
  pixel: '<path d="M4 4h5.3v5.3H4zM9.3 9.3h5.4v5.4H9.3zM14.7 4H20v5.3h-5.3zM4 14.7h5.3V20H4zM14.7 14.7H20V20h-5.3z"/>',
  gomzilla: '<path d="M4 20V8a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v12M4 14l2.7 3 2.6-3 2.7 3 2.7-3 2.6 3 2.7-3M9 8v1.5M15 8v1.5"/>',
  main: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5v-5a1.5 1.5 0 0 1 3 0V14c0 4-2 7-5.5 7-3 0-4.5-1.5-6-4.5L3.8 13a1.5 1.5 0 0 1 2.6-1.5L8 14"/>',
  robot: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M9.5 4h5M8.5 12.5V14M15.5 12.5V14M9 17h6M1.8 12v4M22.2 12v4"/>',
  flamant: '<path d="M13 21v-7M10 21h3M13 14c-4 .8-8.5-1-9-4.5 3.5.8 6-1 9-1 3.2 0 4.5 1.5 4.5 3s-2 2.1-4.5 2.5zM17 10.5c3.5-2 2.5-4.5.5-4.5s-2.5-3.5 0-3.5 2.7 2 4 3.5"/>',
  duo: '<circle cx="8" cy="8" r="3.2"/><circle cx="16.5" cy="8" r="3.2"/><path d="M2.5 20c0-4 2.5-6.5 5.5-6.5 2 0 3.5 1 4.3 2.5.8-1.5 2.3-2.5 4.2-2.5 3 0 5 2.5 5 6.5"/>',
  pingouin: '<path d="M12 3c-4 0-5 3-5 6 0 2-2 4-2 7 0 3 3 5 7 5s7-2 7-5c0-3-2-5-2-7 0-3-1-6-5-6zM12 21c-2.5 0-4-2-4-5s2-4 4-5.5c2 1.5 4 2.5 4 5.5s-1.5 5-4 5zM10 7v.5M14 7v.5"/>',
  epees: '<path d="m4 3 11 12.5M4 3v3l9 10M20 3 9 15.5M20 3v3l-9 10M6 14l4.5 4.5M18 14l-4.5 4.5M7.5 16.5 4 20M16.5 16.5 20 20"/>',
  tache: '<path fill="currentColor" d="M11 4c2-1.5 4.5 0 4.5 2.3 0 1.2 1.3 1.2 2.5 1.2 3.5 0 4 4 1.5 5.2-1.5.7-1 1.8-.3 3 1.5 2.8-2 5-4.2 2.8-1.2-1.2-2.2-.6-2.8.8-1.2 2.7-5.2 2-4.7-1.3.2-1.5-.6-1.9-2-1.8-3.5.2-3.8-4.2-.8-5 1.5-.4 1.6-1.2 1-2.5C4.5 6 8 4.2 9.6 5.2c.6.3 1-.900 1.4-1.2z"/>',
  eclair: '<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>',
  pinceau: '<path d="M20.5 3c-4.5 2-8.5 6-10.5 9l2.5 2.5c3-2 7-6.5 8-11.5zM9.5 12.5c-3 0-4 2-4 4s-1 3-2.5 3.5c4 1.5 9.5.5 9.5-4.5"/>',
  tremplin: '<path d="M4 20h16M6 20l12-4M18 16 6 12.5M6 12.5 18 9M12 7V2M9.5 4.5 12 2l2.5 2.5"/>',
  // interface
  roue,
  son: '<path d="M4 9v6h4l5 4.5v-15L8 9zM16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
  muet: '<path d="M4 9v6h4l5 4.5v-15L8 9zM17 9.5l5 5M22 9.5l-5 5"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', lecture: '<path d="M7 4.5 19 12 7 19.5z"/>',
  plein: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', aide: '<path d="M8.5 8.5C8.5 6 10 4.5 12.2 4.5S16 6 16 8c0 3-3.9 3.3-3.9 6.5M12 19v.3"/>',
  fermer: '<path d="M5 5l14 14M19 5 5 19"/>', coche: '<path d="m4 13 5.5 5.5L20 6"/>',
  crayon: '<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4M5 15l4 4"/>', gomme: '<path d="m3.5 14.5 9-10a2 2 0 0 1 2.9 0l4.6 4.3a2 2 0 0 1 .1 2.9L13 20H8.5zM8 9.5l7.5 7.2M8 20h12"/>',
  annuler: '<path d="M8 4 4 8l4 4M4 8h10a6 6 0 0 1 0 12H8"/>', corbeille: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  de: '<rect x="4" y="4" width="16" height="16" rx="3"/><path stroke-width="2.8" d="M8.5 8.5v.01M15.5 8.5v.01M12 12v.01M8.5 15.5v.01M15.5 15.5v.01"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM20 14v2.5M17.5 20H20M14 20v-.5M20 18.5V20"/>',
  passer: '<path d="M5 5l9 7-9 7zM18.5 5v14"/>', melanger: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18.5 4.5 21 7l-2.5 2.5M18.5 14.5 21 17l-2.5 2.5"/>',
  sablier: '<path d="M6 3h12M6 21h12M7.5 3v3.5c0 2.5 4.5 3.5 4.5 5.5s-4.5 3-4.5 5.5V21M16.5 3v3.5c0 2.5-4.5 3.5-4.5 5.5s4.5 3 4.5 5.5V21"/>',
  coupe: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 5.5H3.5c0 3.5 1.5 5 3.8 5M17 5.5h3.5c0 3.5-1.5 5-3.8 5M12 15v3M8 21h8M9.5 21c0-2 1-3 2.5-3s2.5 1 2.5 3"/>',
  sortie: '<path d="M14 4H5v16h9M10 12h11M17.5 8 21 12l-3.5 4"/>', plus: '<path d="M12 5v14M5 12h14"/>', moins: '<path d="M5 12h14"/>',
  corps: '<path d="M12 3c-4 0-6 3-6 8s2 9 6 9 6-4 6-9-2-8-6-8zM9.5 10v.5M14.5 10v.5M9.5 14c1.5 1.5 3.5 1.5 5 0"/>',
  chapeau: '<path d="M7 16V6c3-2 7-2 10 0v10M3 16c5 3 13 3 18 0M7 12.5c3 1.3 7 1.3 10 0"/>', lunettes: '<circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 12.5c.6-.7 1.4-.7 2 0M3 12l1.5-5M21 12l-1.5-5"/>',
  cheveux: '<path d="M5 14c-1-7 2-11 7-11s8 4 7 11M5 14c2-1 3-3 3.5-5.5C11 11 15 11.5 19 14M7 14v2a5 5 0 0 0 10 0v-2"/>', tenue: '<path d="m8 4-5 3.5 2 4 2.5-1V20h9v-9.5l2.5 1 2-4L16 4c-1 2-7 2-8 0z"/>',
};
export const icone = (nom, classe = '') => `<svg class="ico ${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[nom] || P.etincelle}</svg>`;
export const tracesIcone = (nom) => P[nom] || P.etincelle;
export const icones = Object.keys(P);
