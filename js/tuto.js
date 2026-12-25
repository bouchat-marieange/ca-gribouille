// Le tutoriel : Mine de Rien, le crayon, explique le jeu à voix haute et en bulles.
import { h, bouton, Sablier, calme } from './ui.js';
import { parler, taire, jouer } from './son.js';
import { NIVEAUX, EQUIPES } from './config.js';
import { tracesIcone } from './icones.js';
import { portrait } from './avatar/studio.js';
import { STYLES } from './avatar/catalogue.js';

const N = '#24222E', R = '#EE3E32', B = '#3358F4', J = '#FFC31F', G = '#FF7DA8', V = '#1E9E4A';
const svg = (c) => h('div', { style: { display: 'contents' }, html: `<svg viewBox="0 0 640 360" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${c}</svg>` });
const T = (x, y, t, s, f = N, a = 'middle', p = 'Bagel') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}" font-family="${p}, sans-serif" ${p === 'Bagel' ? '' : 'font-weight="700"'}>${t}</text>`;
const gsm = (x, y, l, H, c = '', ombre = N) => `<g transform="translate(${x} ${y})"><rect width="${l}" height="${H}" rx="${l * 0.13}" fill="${ombre}"/><rect x="${l * 0.06}" y="${l * 0.06}" width="${l * 0.88}" height="${H - l * 0.12}" rx="${l * 0.08}" fill="#0C6A5B"/>${c}</g>`;
const icone = (nom, x, y, t, c = N) => `<svg x="${x - t / 2}" y="${y - t / 2}" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2">${tracesIcone(nom)}</svg>`;
const perso = (i, x, y, t, d = 0) => `<image class="t-saute" style="animation-delay:${d}s" href="${portrait(STYLES[i].a, { taille: 256, cadre: 'entier' })}" x="${x}" y="${y}" width="${t}" height="${t}"/>`;
const chat = (d = '') => `<g fill="none" stroke="${N}" stroke-width="7" ${d}><path class="t-trace" pathLength="1" d="M60 118a62 62 0 1 1 124 0a62 62 0 1 1 -124 0"/><path class="t-trace" pathLength="1" style="animation-delay:.7s" d="M72 78 62 26 104 58M140 58l42-32-10 52"/><path class="t-trace" pathLength="1" style="animation-delay:1.2s" stroke="${V}" d="M98 108v8M146 108v8"/><path class="t-trace" pathLength="1" style="animation-delay:1.5s" d="M104 146q9 12 18 0q9 12 18 0M52 126 8 118M52 140 10 150M192 126l44-8M192 140l42 10"/></g>`;
const carte = (n, x, r, mot, cat, d) => { const k = NIVEAUX[n]; return `<g class="t-pose" style="animation-delay:${d}s"><g transform="translate(${x} 70) rotate(${r} 85 120)"><rect width="170" height="236" rx="14" fill="#fff" stroke="${N}" stroke-width="4"/><path d="M2 14A12 12 0 0 1 14 2h142a12 12 0 0 1 12 12v84H2z" fill="${k.couleur}"/>${T(85, 74, k.points, 74, k.encre)}${T(85, 94, k.nom, 0, k.encre)}${T(85, 146, mot[0], 23)}${mot[1] ? T(85, 172, mot[1], 23) : ''}${T(85, 212, cat, 15, N, 'middle', 'Bricolage')}</g></g>`; };

function sablier() {
  const s = new Sablier(); s.el.style.fontSize = 'min(1.15rem, 1.9vh)'; const t0 = performance.now();
  const i = setInterval(() => { if (!s.el.isConnected && performance.now() - t0 > 1000) return clearInterval(i); const u = calme() ? 0.1 : ((performance.now() - t0) / 9000) % 1; s.montrer(180 * (1 - u), 180, 5); }, 60);
  const l = [['+3', 'dans le premier quart', J], ['+2', 'dans le deuxième', '#FF8A1F'], ['+1', 'dans le troisième', G], ['0', 'dans le dernier', '#C6CDE2']];
  return h('div.t-sab', {}, s.el, h('ul', {}, l.map(([a, b, c]) => h('li', {}, h('b', { style: { background: c } }, a), b))));
}
const ETAPES = [
  { titre: 'Salut, moi c’est Mine de Rien !', dit: 'Je suis le crayon de la maison. Ici, on dessine, on devine et on rigole. Je t’explique tout en deux minutes.', geste: 'coucou',
    image: () => svg(`<rect width="640" height="360" fill="${J}"/>${perso(1, 20, 130, 190)}${perso(2, 160, 150, 190, 0.25)}${perso(0, 310, 150, 190, 0.5)}${perso(5, 450, 125, 190, 0.75)}<g transform="rotate(-3 320 80)">${T(326, 102, 'Ça gribouille !', 74)}${T(320, 96, 'Ça gribouille !', 74, '#fff')}</g>`) },
  { titre: 'Un grand écran, un GSM chacun', dit: 'Scanne le code QR avec ton GSM, donne un nom à ton personnage et habille-le comme tu veux. On joue de deux à douze, par équipes.', geste: 'montre',
    image: () => svg(`<rect width="640" height="360" fill="#ECF0FB"/><rect x="40" y="56" width="330" height="206" rx="12" fill="${N}"/><rect x="52" y="68" width="306" height="182" rx="5" fill="#0C6A5B"/><path d="M160 262h90l14 40H146z" fill="${N}"/><g transform="translate(84 92)"><rect width="134" height="134" fill="#fff"/><path fill="${N}" d="M12 12h36v36H12zM86 12h36v36H86zM12 86h36v36H12zM60 14h12v12H60zM62 34h10v20H62zM14 60h22v10H14zM44 62h12v12H44zM68 66h20v10H68zM98 60h24v12H98zM60 88h14v12H60zM82 86h12v24H82zM102 82h20v12h-20zM62 110h12v12H62zM100 104h12v18h-12z"/><path fill="#fff" d="M20 20h20v20H20zM94 20h20v20H94zM20 94h20v20H20z"/></g>${T(292, 170, 'MIAOU', 34, '#fff')}<g class="t-glisse">${gsm(430, 70, 128, 246, `<rect x="24" y="66" width="80" height="80" fill="none" stroke="${J}" stroke-width="7" stroke-dasharray="26 28" stroke-dashoffset="13"/>`)}</g>${perso(7, 505, 190, 150, 0.4)}`) },
  { titre: 'Trois cartes, un seul choix', dit: 'Quand c’est ton tour, trois mots apparaissent, uniquement sur ton GSM : un facile, un moyen, un difficile. Plus c’est dur, plus ça rapporte. Ton choix est définitif !', geste: 'surprise',
    image: () => svg(`<rect width="640" height="360" fill="${B}"/>${carte('f', 40, -5, ['Girafe'], 'Animal', 0.1)}${carte('m', 235, 1, ['Plombier'], 'Métier', 0.3)}${carte('d', 430, 5, ['Le monstre', 'du Loch Ness'], 'Être mythique', 0.5)}`) },
  { titre: 'À toi de dessiner', dit: 'Dessine avec le doigt : tout apparaît en direct sur le grand écran. Pas de lettres, pas de chiffres, et on ne parle pas ! Tu préfères le tableau blanc ? C’est possible aussi.', geste: 'montre',
    image: () => svg(`<rect width="640" height="360" fill="${G}"/><rect x="250" y="34" width="350" height="256" rx="12" fill="${N}"/><rect x="262" y="46" width="326" height="232" fill="#fff"/><path d="M390 290h70l12 34h-94z" fill="${N}"/><g transform="translate(302 52) scale(1.05)">${chat()}</g>${gsm(60, 60, 138, 262, `<rect x="16" y="54" width="106" height="106" fill="#fff"/><g transform="translate(20 62) scale(.4)">${chat()}</g><rect x="16" y="178" width="106" height="40" rx="12" fill="#E8212E"/>`)}`) },
  { titre: 'Trouvé ? Tape sur le rouge !', dit: 'Dès que ton équipe a la bonne réponse, écrase le gros bouton rouge. Le mot s’affiche en géant et ton pion avance.', geste: 'bravo',
    image: () => svg(`<rect width="640" height="360" fill="#FDFDFF"/><path d="M0 60h640M0 105h640M0 150h640M0 195h640M0 240h640M0 285h640M0 330h640" stroke="#B9C4F2" stroke-width="2"/><g class="t-bouton"><ellipse cx="190" cy="222" rx="150" ry="86" fill="#97101A"/><g class="t-appuie"><ellipse cx="190" cy="180" rx="150" ry="86" fill="#E8212E"/><path d="M92 140q98-54 196 0" stroke="#fff" stroke-opacity=".4" stroke-width="13" fill="none"/>${T(190, 198, 'Trouvé !', 56, '#fff')}</g></g><g class="t-mot"><g transform="rotate(-4 480 180)"><rect x="352" y="112" width="262" height="132" fill="${V}"/>${T(483, 200, 'Girafe', 72, '#fff')}</g></g>`) },
  { titre: 'Plus vite, plus de points', dit: 'Le sablier affiche le temps qui reste et les points en jeu. Trouve dans le premier quart, et tu gagnes trois points de plus. Ensuite, le bonus fond !', geste: 'saut', image: sablier },
  { titre: 'Des cases pleines de surprises', dit: 'Sur une case rose, tu dessines avec une contrainte loufoque, comme une gomme géante qui mange ton dessin. Sur une case bleue, un tremplin te propulse plus loin.', geste: 'pirouette',
    image: () => { const c = [[J, 'crayon', 'À toi de dessiner', N], ['#FF7DA8', 'etincelle', 'Folie : contrainte loufoque', N], ['#EE3E32', 'epees', 'Défi : toutes les équipes', '#fff'], ['#3F55F0', 'tremplin', 'Tremplin : deux cases cadeau', '#fff']]; return svg(`<rect width="640" height="360" fill="#0F7A69"/>${c.map(([f, i, t, e], k) => `<g class="t-pose" style="animation-delay:${k * 0.18}s"><rect x="42" y="${22 + k * 82}" width="72" height="72" rx="12" fill="${f}" transform="rotate(${k % 2 ? 4 : -4} 78 ${58 + k * 82})"/>${icone(i, 78, 58 + k * 82, 46, e)}${T(140, 70 + k * 82, t, 31, '#fff', 'start')}</g>`).join('')}`); } },
  { titre: 'Les défis, tous en même temps', dit: 'Sur une case rouge, l’écran se partage : une personne par équipe dessine, et tout le monde voit tout. La première équipe qui trouve rafle les points.', geste: 'danse',
    image: () => svg(`<rect width="640" height="360" fill="${N}"/>${[0, 1, 2].map((k) => `<rect x="${22 + k * 204}" y="34" width="188" height="292" rx="10" fill="${EQUIPES[k].couleur}"/><rect x="${34 + k * 204}" y="110" width="164" height="164" fill="#fff"/><g transform="translate(${40 + k * 204} 122) scale(.62)" opacity="${1 - k * 0.0}">${chat(k ? `stroke-dasharray="${k * 30} 9"` : '')}</g>`).join('')}${perso(0, 60, 20, 105)}${perso(1, 264, 20, 105, 0.2)}${perso(2, 468, 20, 105, 0.4)}<g class="t-tache"><path d="M520 190c26-30 64-16 62 14 28 6 26 44-4 44-6 28-48 26-52 2-32 6-42-32-16-44-4-8 2-14 10-16z" fill="${B}"/></g>`) },
  { titre: 'Et le premier au trophée gagne !', dit: 'La première équipe au bout du plateau déclenche la dernière manche. Ensuite : podium, remise des prix et galerie de vos chefs-d’œuvre. À vos mines !', geste: 'bravo',
    image: () => svg(`<rect width="640" height="360" fill="#ECF0FB"/><rect x="60" y="232" width="172" height="128" fill="${B}"/><rect x="232" y="176" width="176" height="184" fill="${R}"/><rect x="408" y="268" width="172" height="92" fill="#FF8A1F"/>${T(146, 326, '2', 74, '#fff')}${T(320, 302, '1', 104, '#fff')}${T(494, 338, '3', 54)}${perso(7, 72, 88, 148, 0.2)}${perso(5, 236, 8, 172)}${perso(4, 420, 124, 148, 0.4)}`) },
];

export function lancerTuto({ scene, monde, fin }) {
  let i = -1, zone = h('section.tuto', { 'aria-live': 'polite' }), fini = false; const c = monde.crayon; monde.lecon();
  const gestes = { coucou: () => c.coucou?.(), montre: () => c.montrer(1), surprise: () => c.surprise?.(), bravo: () => c.bravo(), saut: () => c.sauter?.(), pirouette: () => c.pirouette?.(), danse: () => c.danser?.(3) };
  const quitter = () => { if (fini) return; fini = true; removeEventListener('keydown', touches); taire(); c.parle(false); fin(); };
  const aller = (n) => {
    if (n >= ETAPES.length) return quitter(); i = Math.max(0, n); const e = ETAPES[i], der = i === ETAPES.length - 1; c.parle(false); jouer(i ? 'carte' : 'coucou'); gestes[e.geste]?.();
    zone.replaceChildren(h('div.tuto-carte.feuille', {}, e.image()), h('div.tuto-bulle', {}, h('h2', {}, e.titre), h('p', {}, e.dit)),
      h('nav.tuto-nav', { 'aria-label': 'Étapes du tutoriel' }, i ? bouton('Précédent', () => aller(i - 1), { classe: 'papier' }) : bouton('Passer', quitter, { classe: 'papier' }), h('div.points-nav', { role: 'img', 'aria-label': `Étape ${i + 1} sur ${ETAPES.length}` }, ETAPES.map((_, k) => h('i', { class: k === i ? 'on' : '' }))), bouton(der ? 'On joue !' : 'Suivant', () => aller(i + 1), { classe: 'gomme principal' })));
    parler(`${e.titre} ${e.dit}`, { surDebut: () => c.parle(true), surFin: () => c.parle(false) });
  };
  const touches = (ev) => { if (document.querySelector('dialog[open]')) return; if (ev.key === 'Escape') quitter(); else if (ev.key === 'ArrowLeft') aller(i - 1); };
  addEventListener('keydown', touches); scene.replaceChildren(zone); aller(0);
}
