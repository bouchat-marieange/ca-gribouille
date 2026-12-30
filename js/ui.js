// Petits outils d'interface partagés par le grand écran et le GSM.
import { icone } from './icones.js';
import { jouer } from './son.js';
import { pointsEnJeu } from './config.js';
import { tr, trn } from './langue.js';

export const $ = (s, r = document) => r.querySelector(s);
export function h(tag, attrs, ...enfants) {
  const [nom, ...classes] = tag.split('.');
  const e = document.createElement(nom || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'html') e.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className += ` ${v}`;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of enfants.flat(3)) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
export const ico = (nom, classe) => { const s = h('span.i'); s.innerHTML = icone(nom, classe); return s; };
export function bouton(texte, action, { icone: i, classe = '', son = 'clic', titre, ...reste } = {}) {
  return h('button.btn', { type: 'button', class: classe, 'aria-label': texte ? null : titre, title: titre, ...reste, onclick: (e) => { if (son) jouer(son); action?.(e); } }, i && ico(i), texte && h('span', {}, texte));
}
export const pastille = (nomIcone, titre, action, classe = '') => h('button.pastille', { type: 'button', class: classe, 'aria-label': titre, title: titre, onclick: (e) => { jouer('clic'); action(e); } }, ico(nomIcone));
export const attendre = (s) => new Promise((r) => setTimeout(r, s * 1000));
export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ---------- interrupteur, choix, curseur ----------
export function interrupteur(texte, valeur, change, aide) {
  const texteAide = h('small', { hidden: !aide }, aide), e = h('button.inter', { type: 'button', role: 'switch', 'aria-checked': String(!!valeur), onclick: () => { valeur = !valeur; e.setAttribute('aria-checked', String(valeur)); jouer(valeur ? 'pop' : 'plop'); change(valeur); } },
    h('span.inter-t', {}, texte, texteAide), h('span.inter-b', {}, h('i')));
  e.definir = (v, a = aide) => { valeur = v; e.setAttribute('aria-checked', String(!!v)); texteAide.textContent = a; texteAide.hidden = !a; };
  return e;
}
export function choix(options, valeur, change, { nom = '' } = {}) {
  const e = h('div.choix', { role: 'radiogroup', 'aria-label': nom });
  const maj = () => [...e.children].forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === String(valeur))));
  for (const o of options) e.append(h('button', { type: 'button', role: 'radio', 'data-v': o.v, title: o.titre, onclick: () => { valeur = o.v; maj(); jouer('clic'); change(o.v); } }, o.image || (o.i && ico(o.i)), h('span', {}, o.t), o.s && h('small', {}, o.s)));
  maj(); e.definir = (v) => { valeur = v; maj(); };
  return e;
}
export function curseur({ min, max, pas = 1, valeur, nom, format = (v) => v, change, fini }) {
  const s = h('output.cur-v', {}, format(valeur));
  const peindre = () => i.style.setProperty('--k', `${((i.value - min) / (max - min)) * 100}%`);
  const i = h('input', { type: 'range', min, max, step: pas, value: valeur, 'aria-label': nom, oninput: () => { s.textContent = format(+i.value); i.setAttribute('aria-valuetext', format(+i.value)); peindre(); change?.(+i.value); }, onchange: () => fini?.(+i.value) });
  peindre();
  const e = h('div.curseur', {}, i, s); e.definir = (v) => { i.value = v; s.textContent = format(v); peindre(); };
  return e;
}

// ---------- fenêtre en papier ----------
export function feuillet(titre, contenu, { surFermer, classe = '' } = {}) {
  const avant = document.activeElement;
  const d = h('dialog.feuillet', { class: classe, 'aria-label': titre });
  const fermer = () => { if (!d.isConnected) return; d.classList.add('part'); setTimeout(() => { d.close(); d.remove(); avant?.focus?.(); surFermer?.(); }, 160); };
  d.append(h('div.feuille', {}, h('header', {}, h('h2', {}, titre), pastille('fermer', tr('Fermer'), fermer, 'plate')), h('div.feuillet-c', {}, contenu)));
  d.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });
  d.addEventListener('pointerdown', (e) => { if (e.target === d) fermer(); });
  document.body.append(d); d.showModal(); jouer('carte');
  d.fermer = fermer; return d;
}
export function confirmer(titre, texte, oui, non = tr('Annuler')) {
  return new Promise((r) => {
    let rep = false;
    const f = feuillet(titre, [h('p', {}, texte), h('div.rang', {}, bouton(non, () => f.fermer(), { classe: 'papier' }), bouton(oui, () => { rep = true; f.fermer(); }, { classe: 'rouge' }))], { classe: 'petit', surFermer: () => r(rep) });
  });
}
let zone;
export function avis(texte, { icone: i = 'bulle', duree = 3.4 } = {}) {
  // Une fenêtre ouverte passe devant toute la page : le message se glisse dedans pour rester visible.
  zone ||= h('div.avis-zone', { 'aria-live': 'polite' }); const hote = [...document.querySelectorAll('dialog[open]:not(.part)')].pop() || document.body; if (zone.parentNode !== hote) hote.append(zone);
  if (zone.children.length > 3) zone.firstChild.remove();
  const e = h('div.avis', {}, ico(i), h('span', {}, texte)); zone.append(e);
  setTimeout(() => { e.classList.add('part'); setTimeout(() => e.remove(), 300); }, duree * 1000);
}

// ---------- afficheur digital à sept segments ----------
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const FORMES = { a: '4,2 22,2 18,7 8,7', b: '24,4 24,23 19,19.500 19,9', c: '24,27 24,46 19,41 19,30.500', d: '4,48 8,43 18,43 22,48', e: '2,27 7,30.500 7,41 2,46', f: '2,4 7,9 7,19.500 2,23', g: '4,25 8,22.200 18,22.200 22,25 18,27.800 8,27.800' };
export class Digital {
  constructor() {
    let x = 0; const morceaux = [], chiffre = () => { morceaux.push(`<g transform="translate(${x} 0)">${Object.entries(FORMES).map(([k, p]) => `<polygon class="seg" data-s="${k}" points="${p}"/>`).join('')}</g>`); x += 31; };
    chiffre(); morceaux.push(`<g class="deux"><rect class="seg on" x="${x}" y="14" width="5.500" height="6"/><rect class="seg on" x="${x}" y="31" width="5.500" height="6"/></g>`); x += 12; chiffre(); chiffre();
    this.el = h('div.digital', { role: 'timer', 'aria-label': tr('Temps restant') });
    this.el.innerHTML = `<svg viewBox="-3 -2 ${x} 54" aria-hidden="true">${morceaux.join('')}</svg>`;
    this.gr = [...this.el.querySelectorAll('g:not(.deux)')];
  }
  montrer(s) {
    const t = minutes(Math.min(599, Math.ceil(s))); if (t === this.t) return; this.t = t;
    [t[0], t[2], t[3]].forEach((c, i) => { for (const p of this.gr[i].children) p.classList.toggle('on', SEG[c].includes(p.dataset.s)); });
    this.el.setAttribute('aria-label', `${tr('Temps restant')} ${t}`);
  }
}

// ---------- le sablier : sable, compteur digital et points en jeu ----------
// Les graduations du verre montrent quand le bonus de vitesse fond.
let nSablier = 0;
const VERRE = 'M42 26 H158 C158 84 146 108 113 133 Q108 138 108 146 Q108 154 113 159 C146 184 158 208 158 266 H42 C42 208 54 184 87 159 Q92 154 92 146 Q92 138 87 133 C54 108 42 84 42 26 Z';
export class Sablier {
  constructor({ points = true } = {}) {
    const n = ++nSablier; this.digital = new Digital();
    this.el = h('div.sablier');
    const grad = [[0.75, '+3'], [0.5, '+2'], [0.25, '+1']].map(([k, t]) => { const y = 128 - k * 90; return `<g class="grad"><path d="M136 ${y}h14"/><text x="166" y="${y - 11 + 4}" >${points ? t : ''}</text></g>`; }).join('');
    const cadre = h('div.sab-corps', { html: `<svg viewBox="0 0 200 292" aria-hidden="true"><defs><clipPath id="v${n}"><path d="${VERRE}"/></clipPath></defs>
      <path d="${VERRE}" class="verre"/><g clip-path="url(#v${n})"><rect class="sable haut" x="30" width="140" height="120"/><path class="creux" d="M30 0 H170 Q100 26 30 0Z"/><rect class="filet" x="98.500" y="126" width="3" height="142"/><path class="sable tas" d="M20 290 Q100 200 180 290Z"/><path class="grumeaux" d="M99 150v4M101 172v4M99 196v4M101 220v4M99 244v4"/></g>
      <path class="reflet" d="M58 42c2 34 8 52 24 68M60 250c1-22 5-38 15-52"/><path d="${VERRE}" class="contour"/>${points ? grad : ''}
      <rect class="bois" x="24" y="8" width="152" height="20" rx="7"/><rect class="bois" x="24" y="264" width="152" height="20" rx="7"/></svg>` });
    this.pts = h('b', {}, '0'); this.mot = h('span', {}, tr('points'));
    this.points = h('div.sab-points', {}, this.pts, this.mot);
    this.el.append(h('div.sab-cadre', {}, cadre, this.digital.el)); if (points) this.el.append(this.points);
    this.haut = cadre.querySelector('.haut'); this.creux = cadre.querySelector('.creux'); this.tas = cadre.querySelector('.tas'); this.avecPoints = points;
  }
  // reste et durée en secondes ; base = points du mot (et de la folie) hors vitesse ; nIndices = indices prévus pour ce mot
  montrer(reste, duree, base, pause = false, nIndices = 0) {
    const k = Math.max(0, Math.min(1, reste / duree)), y = 128 - k * 90;
    this.digital.montrer(reste);
    this.haut.setAttribute('y', y); this.creux.setAttribute('transform', `translate(0 ${y - 0.5})`); this.creux.style.opacity = k > 0.06 ? 1 : 0;
    this.tas.setAttribute('d', `M10 290 Q100 ${270 - (1 - k) * 175} 190 290Z`);
    this.el.classList.toggle('coule', k > 0 && !pause); this.el.classList.toggle('presse', reste <= 10 && reste > 0); this.el.classList.toggle('bientot', reste <= 30); this.el.classList.toggle('arret', pause);
    if (!this.avecPoints) return;
    this.points.hidden = base === null || base === undefined;
    if (this.points.hidden) return;
    const v = pointsEnJeu(base, reste, duree, nIndices);
    if (v !== this.v) { if (this.v !== undefined && v < this.v) { this.points.classList.remove('fond'); void this.points.offsetWidth; this.points.classList.add('fond'); this.surFonte?.(v); } this.v = v; this.pts.textContent = v; this.mot.textContent = trn(v, 'point en jeu', 'points en jeu'); }
  }
}
