// Le grand écran : il tient la partie, l'affiche et répond aux GSM.
import { Partie, nettoieNom, themeDe } from './partie.js';
import { EQUIPES, NIVEAUX, PARCOURS, FOLIES, DEFIS, REACTIONS, MAX_JOUEURS, BONUS_FOLIE } from './config.js';
import { THEMES } from './mots.js';
import { Central, LOCAL } from './reseau.js';
import { Croquis, Toile, vignette } from './croquis.js';
import { Monde } from './monde.js';
import { portrait } from './avatar/studio.js';
import { valider } from './avatar/catalogue.js';
import { h, $, ico, bouton, pastille, feuillet, confirmer, avis, attendre, interrupteur, choix, curseur, Sablier, minutes, pluriel } from './ui.js';
import { boutonSon } from './reglages.js';
import { jouer, lancerMusique, fondMusical, parler, taire, reveiller, son, regler, SON_REACTION } from './son.js';
import { confettis, balayer, reaction, tacheSvg, ajuster, secouer } from './effets.js';
import { lancerTuto } from './tuto.js';
import qrcode from 'qrcode';

const CLE = 'cg-partie', scene = $('#scene'), barre = $('#barre');
const monde = new Monde($('#monde'), $('#calque'));
let partie = null, central = null, ecran = null, vue = null, tourVu = -1, enRoute = false, galerie = [], croquis = {}, toiles = [], resultatA = 0, animTour = 0;

const eqStyle = (id) => ({ '--c': EQUIPES[id].couleur, '--f': EQUIPES[id].fonce, '--e': EQUIPES[id].encre });
const equipe = (id) => partie.e.equipes[id];
const photo = (pid, o) => { const j = partie.joueur(pid); return h('img', { src: portrait(j ? j.avatar : 'crayon', o), alt: '' }); };
const alea = (l) => l[Math.floor(Math.random() * l.length)];
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch { return null; } };

// ---------- le crayon commente ----------
let bulleT = 0;
function dire(texte, { muet = false } = {}) {
  clearTimeout(bulleT); monde.oter('bulle'); if (!texte) return;
  const e = h('div.et.et-b', { class: monde.P?.sens < 0 && monde.lieu === 'plateau' ? 'droite' : '' }, h('div.bulle', {}, texte));
  monde.label('bulle', e, monde.crayon.objet, 2.3 * monde.crayon.objet.scale.y);
  const fin = () => { monde.crayon.parle(false); bulleT = setTimeout(() => monde.oter('bulle'), 2600); };
  if (muet) { monde.crayon.sauter(); fin(); } else parler(texte, { surDebut: () => monde.crayon.parle(true), surFin: fin });
}

// ---------- écran titre ----------
function titre() {
  ecran = 'titre'; vue = null; monde.salonVu = false; monde.accueil(); fondMusical(1);
  const s = lire(), frais = s && Date.now() - s.date < 12 * 3600e3 && s.etat.phase !== 'podium' && s.etat.ordre.length;
  scene.replaceChildren(h('section.titre', {},
    h('h1', {}, h('span', {}, 'Ça'), h('span', {}, 'gribouille !')),
    h('div', { html: '<svg class="gribouillis" viewBox="0 0 420 46" aria-hidden="true"><path pathLength="1" d="M6 30C40 4 52 6 48 24s22 14 40-6 34-6 26 8 24 8 44-8 32 2 28 12 30 0 52-14 30 0 26 10 36 2 58-10 38-6 82-10"/></svg>' }),
    h('p', {}, 'Dessine avec le doigt, fais deviner ton équipe et file jusqu’au trophée. De 2 à 12 joueurs, un GSM chacun.'),
    h('div.rang', {}, bouton('Créer une partie', () => { nouvelle(); balayer('#FF7DA8', () => maj()); }, { classe: 'gomme grand principal', son: 'bouton' }), bouton('Comment on joue', () => tuto(), { icone: 'aide', classe: 'grand' })),
    h('div.rang', { style: { 'margin-top': '1.1rem' } }, frais && bouton(`Reprendre la partie ${s.etat.code}`, () => reprendre(s.etat), { classe: 'discret' }), bouton('Rejoindre avec un code', () => { location.href = lienJoueur(''); }, { classe: 'discret' })),
    h('div.conseil-grand', {}, 'Crée la partie sur un ordinateur relié à une télé ou à un projecteur. Ton GSM, lui, sert à rejoindre et à dessiner.')));
  majBarre();
}
function tuto() { reveiller(); lancerMusique(); ecran = 'tuto'; monde.salonVu = false; lancerTuto({ scene, monde, fin: () => { taire(); if (partie) { ecran = null; vue = null; rendre(); } else titre(); } }); majBarre(); }

// ---------- partie : ouverture, sauvegarde, réseau ----------
function lienJoueur(code) { const u = new URL('joueur.html', location.href); u.search = ''; const r = new URLSearchParams(location.search).get('reseau'); if (r) u.searchParams.set('reseau', r); if (code) u.hash = code; return u.href; }
function nouvelle(etat) {
  reveiller(); lancerMusique(); partie = etat ? Partie.restaurer(etat) : new Partie(); galerie = []; croquis = {}; tourVu = -1; vue = null; ecran = null;
  central?.fermer(); central = new Central(partie.e.code, { surMessage: recevoir, surPresence: presence, surEtat: etatReseau });
  veille(); window.partie = LOCAL ? partie : undefined;
  setTimeout(() => { if (!etatR.pret) avis('La connexion tarde. Vérifie que cet ordinateur est bien relié à Internet.', { icone: 'gsm', duree: 7 }); }, 12000);
}
function reprendre(etat) { nouvelle(etat); balayer('#FFC31F', () => maj()); }
let etatR = {};
function etatReseau(e) { etatR = e; $('.voyant')?.replaceChildren(...voyant()); }
const voyant = () => [etatR.pret ? 'Les GSM peuvent se connecter.' : 'Ouverture de la salle…'];
let ecranAllume = null;
async function veille() { try { ecranAllume = await navigator.wakeLock?.request('screen'); } catch { /* refusé */ } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && partie) veille(); });

function presence(pid, oui) {
  if (!partie.enLigne(pid, oui)) return;
  const j = partie.joueur(pid); if (!oui && partie.phase !== 'salon') avis(`${j.nom} a perdu la connexion.`, { icone: 'gsm' }); maj();
}
function maj() {
  try { localStorage.setItem(CLE, JSON.stringify({ date: Date.now(), etat: partie.sauvegarde() })); } catch { /* stockage plein */ }
  for (const pid of partie.e.ordre) central.envoyer(pid, { t: 'vue', v: partie.vue(pid) });
  rendre();
}
const emotes = {};
const entier = (n) => (Number.isInteger(n) && n >= 0 && n < 6 ? n : -1);
function recevoir(pid, m) {
  const j = partie.joueur(pid), t = partie.tour;
  switch (m.t) {
    case 'bonjour': {
      const nom = nettoieNom(m.nom) || 'Anonyme', r = partie.rejoindre(pid, { nom, avatar: valider(m.avatar) });
      if (!r.ok) { central.envoyer(pid, { t: 'refus', raison: r.raison }); return; }
      if (!r.retour) { jouer('arrive'); if (partie.phase !== 'salon') avis(`${nom} rejoint ${equipe(partie.joueur(pid).equipe).nom}.`, { icone: 'joueurs' }); }
      maj(); const c = croquisDe(pid); if (cleDessin(pid) !== null) central.envoyer(pid, { t: 'dessin', traits: c && !c.vide() ? c.copie() : null }); return;
    }
    case 'equipe': if (partie.changerEquipe(pid, entier(m.eq))) { jouer('pop'); maj(); } return;
    case 'emote': if (j && partie.phase === 'salon' && ecran === 'salon' && Date.now() - (emotes[pid] || 0) > 300) { emotes[pid] = Date.now(); monde.emote(pid, m.q); } return;
    case 'ouvrir': if (partie.ouvrirCartes(pid)) { jouer('carte'); maj(); } return;
    case 'choisir': if (partie.choisir(pid, entier(m.i))) { jouer('depart'); maj(); } return;
    case 'theme': if (partie.montrerTheme(pid)) { jouer('bravo'); maj(); } return;
    case 'trouve': { if (!j || Date.now() - (j.dernierTrouve || 0) < 700) return; const eq = partie.equipeDessinee(pid), r = t?.rafale?.[eq]; if (partie.trouve(pid)) { j.dernierTrouve = Date.now(); jouer('bouton'); if (r && partie.phase === 'defi') { motTrouve(eq, r.trouves[r.trouves.length - 1]); croquis[eq] = null; } maj(); } return; }
    case 'passer': { const eq = partie.equipeDessinee(pid); if (partie.passerMot(pid)) { croquis[eq] = null; maj(); } return; }
    case 'abandon': if (partie.abandonner(pid)) maj(); return;
    case 'annuler': if (t?.dessinateur === pid && !enRoute && partie.annulerTrouve()) { avis('Fausse alerte, le sablier repart.', { icone: 'annuler' }); maj(); } return;
    case 'suite': if (j && Date.now() - resultatA > 1500 && (partie.phase === 'resultat') && (t.genre === 'defi' ? partie.equipeDessinee(pid) !== null : t.dessinateur === pid)) continuer(); return;
    case 'pret': if (partie.pret(pid)) { jouer('pop'); if (partie.phase === 'defi') top(); maj(); } return;
    case 'vote': if (partie.voter(pid, entier(m.eq))) { jouer('plop'); maj(); } return;
    case 'tache': { const eq = entier(m.eq); if (partie.lancerTache(pid, eq)) { eclabousser(eq, j); maj(); } return; }
    case 'reac': { const r = REACTIONS.find((x) => x.id === m.id); if (!j || !r || Date.now() - (j.derniereReac || 0) < 350) return; j.derniereReac = Date.now(); j.stats.reactions++; reaction(r.e, j.nom); jouer(SON_REACTION[r.id]); if (ecran === 'dessin' && t) monde.reagir(t.dessinateur, r.id === 'tomate' ? 'surprise' : r.id === 'rire' ? 'rigoler' : 'coucou'); return; }
    case 'd': dessiner(pid, m.o); return;
    default:
  }
}

// ---------- dessin en direct ----------
function cleDessin(pid) { const t = partie.tour; if (!t) return null; if (partie.phase === 'dessin') return t.dessinateur === pid ? 'solo' : null; if (partie.phase === 'defi' || partie.phase === 'vote') { const eq = partie.equipeDessinee(pid); return eq === null ? null : eq; } return null; }
const croquisDe = (pid) => { const k = cleDessin(pid); return k === null ? null : croquis[k] || null; };
function dessiner(pid, ops) {
  const k = cleDessin(pid); if (k === null || partie.phase === 'vote' || partie.tour.pause || partie.e.reglages.mode !== 'gsm' || !Array.isArray(ops)) return;
  const c = croquis[k] || nouveauCroquis(k), avant = c.encre;
  for (const o of ops.slice(0, 200)) if (Array.isArray(o) && o.length < 900 && !String(o[1]).startsWith('z')) c.appliquer(o);
  partie.joueur(pid).stats.encre += c.encre - avant; const a = $('.attente', c.zone || scene); if (a && !c.vide()) a.remove();
}
function nouveauCroquis(k) { const c = (croquis[k] = new Croquis()); const t = toiles.find((x) => x.k === k); if (t) { t.toile.croquis = c; t.toile.fait = []; t.toile.version = -1; c.refaire = true; c.zone = t.zone; } return c; }
function poserToile(k, zone, effet) { const cv = h('canvas'); zone.append(cv); const c = croquis[k] || (croquis[k] = new Croquis()); c.refaire = true; c.zone = zone; const toile = new Toile(cv, c, effet); toiles.push({ k, toile, zone }); return toile; }

// ---------- rendu selon la phase ----------
const cleVue = () => { const e = partie.e, t = e.tour; return ['salon', 'podium'].includes(e.phase) ? e.phase : `${e.phase}/${t.n}/${t.genre}/${t.dessinateur}`; };
function rendre() {
  if (enRoute || ecran === 'tuto') return;
  const p = partie.phase, cle = cleVue(), change = cle !== vue; vue = cle;
  if (partie.tour && partie.tour.n !== tourVu) { tourVu = partie.tour.n; croquis = {}; }
  if (change) { toiles = []; document.querySelectorAll('.cri').forEach((x) => x.remove()); }
  ({ salon, plateau, choix: plateau, dessin, defi, vote, resultat, podium })[p](change); if (change) majBarre();
}

// ---------- salon ----------
function salon(change) {
  const e = partie.e;
  if (change || ecran !== 'salon') {
    ecran = 'salon'; fondMusical(1); const lien = lienJoueur(e.code), local = /^(localhost|127\.|\[::1\])/.test(location.hostname) && !LOCAL;
    scene.replaceChildren(h('div.salon-titre', {}, 'Ça gribouille !'),
      h('section.volet.g.feuille.scotch', {}, h('h2', {}, 'Scanne pour jouer'), qr(lien), h('div', {}, h('div', {}, 'ou tape ce code'), h('div.code', {}, e.code)), h('div.adresse', {}, `sur ${lien.replace(/^https?:\/\//, '').replace(/#.*/, '')}`),
        local ? h('div.alerte', {}, 'Tu es sur l’adresse locale de cet ordinateur : les GSM ne la trouveront pas. Ouvre le jeu depuis sa page GitHub.') : h('small.voyant', {}, voyant())),
      h('section.volet.d.feuille.scotch', {}, h('h2', {}, 'La partie'), h('div.reglages'), h('div.avis-ligne'), bouton('Lancer la partie', demarrer, { classe: 'gomme grand principal', son: 'bouton' })));
    $('.reglages').append(...reglagesPartie());
  }
  monde.salon(e.equipes.map((q) => ({ id: q.id, membres: partie.membres(q.id) })), {
    equipe: (q) => h('div.et.et-e', { style: eqStyle(q.id) }, h('button', { type: 'button', title: 'Renommer l’équipe', onclick: () => renommer(q.id) }, equipe(q.id).nom)),
    joueur: (j) => h('div.et.et-j', { class: j.enLigne ? '' : 'absent' }, h('button', { type: 'button', title: `Déplacer ou retirer ${j.nom}`, onclick: () => gererJoueur(j.id) }, j.nom)),
  });
  const ok = partie.peutDemarrer(), b = $('.volet.d > .btn'), n = e.ordre.length; b.disabled = !ok.ok;
  $('.avis-ligne').textContent = n === 0 ? 'Les personnages arriveront ici dès que quelqu’un scanne le code.' : ok.ok ? ok.avis || `${pluriel(n, 'joueur')} sur ${MAX_JOUEURS}. Tout est prêt !` : ok.raison;
}
function qr(texte) {
  const q = qrcode(0, 'M'); q.addData(texte); q.make(); const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
  return h('div.qr', { role: 'img', 'aria-label': 'Code QR pour rejoindre la partie', html: `<svg viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 4}v${n + 4}H0z"/><path fill="#24222E" d="${d}"/></svg>` });
}
function reglagesPartie() {
  const r = partie.e.reglages, R = (m) => { partie.regler(m); maj(); }, bl = (t, x) => h('div.ligne', {}, h('h3', {}, t), x);
  const nbT = () => (r.themes ? pluriel(r.themes.length, 'catégorie') : 'Toutes les catégories');
  const bt = bouton(nbT(), () => choisirThemes(() => { bt.querySelector('span:last-child').textContent = nbT(); }), { classe: 'papier', icone: 'etiquette' });
  return [
    bl('Nombre d’équipes', choix([2, 3, 4, 5, 6].map((v) => ({ v, t: v })), r.nbEquipes, (v) => R({ nbEquipes: v }), { nom: 'Nombre d’équipes' })),
    bouton('Mélanger les équipes', () => { partie.melangerEquipes(); jouer('sifflet'); maj(); }, { classe: 'papier', icone: 'melanger', son: null }),
    bl('On dessine', choix([{ v: 'gsm', t: 'Sur GSM', i: 'gsm' }, { v: 'ardoise', t: 'Sur tableau blanc', i: 'pinceau' }], r.mode, (v) => R({ mode: v }), { nom: 'Support de dessin' })),
    bl('Durée du sablier', curseur({ min: 30, max: 300, pas: 15, valeur: r.duree, nom: 'Durée du sablier', format: (v) => `${minutes(v)} min`, fini: (v) => R({ duree: v }) })),
    bl('Longueur du parcours', choix(Object.entries(PARCOURS).map(([v, p]) => ({ v, t: p.nom, s: p.duree.replace('environ ', '± ').replace('toute la soirée', 'la soirée') })), r.parcours, (v) => R({ parcours: v }), { nom: 'Longueur du parcours' })),
    bl('Catégories de mots', bt),
    interrupteur('Cartes folie', r.folies, (v) => R({ folies: v }), 'Des contraintes surprises, un point en plus'),
    interrupteur('Défis toutes équipes', r.defis, (v) => R({ defis: v }), 'Tout le monde dessine en même temps'),
    interrupteur('Annoncer la catégorie', r.montrerTheme, (v) => R({ montrerTheme: v }), 'Sinon, l’artiste décide quand la dévoiler'),
  ];
}
function choisirThemes(fini) {
  const r = partie.e.reglages, actifs = new Set(r.themes || THEMES.map((t) => t.id));
  const g = h('div.themes', {}, THEMES.map((t) => { const b = h('button.theme', { type: 'button', 'aria-pressed': String(actifs.has(t.id)), onclick: () => { if (actifs.has(t.id)) { if (actifs.size <= 3) { avis('Garde au moins trois catégories.'); jouer('couac'); return; } actifs.delete(t.id); jouer('plop'); } else { actifs.add(t.id); jouer('pop'); } b.setAttribute('aria-pressed', String(actifs.has(t.id))); } }, ico(t.icone), t.nom); b.dataset.t = t.id; return b; }));
  const f = feuillet('Catégories de mots', [h('p', {}, 'Touche une catégorie pour l’enlever ou la remettre.'), g, h('div.rang.fin', {}, bouton('Tout remettre', () => { THEMES.forEach((t) => actifs.add(t.id)); [...g.children].forEach((b) => b.setAttribute('aria-pressed', 'true')); }, { classe: 'papier' }), bouton('Garder ce choix', () => f.fermer()))], { classe: 'large', surFermer: () => { partie.regler({ themes: actifs.size === THEMES.length ? null : [...actifs] }); fini(); maj(); } });
}
function renommer(id) {
  const i = h('input.champ', { value: equipe(id).nom, maxlength: 22, 'aria-label': 'Nom de l’équipe', onkeydown: (e) => { if (e.key === 'Enter') ok(); } });
  const ok = () => { partie.nommerEquipe(id, i.value); f.fermer(); maj(); }; const f = feuillet('Nom de l’équipe', [i, h('div.rang.fin', {}, bouton('Renommer', ok))], { classe: 'petit' }); i.select();
}
function gererJoueur(pid) {
  const j = partie.joueur(pid); if (!j) return;
  const f = feuillet(j.nom, [partie.phase === 'salon' && h('div.ligne', {}, h('h3', {}, 'Changer d’équipe'), h('div.rang', {}, partie.e.equipes.map((q) => h('button.btn', { type: 'button', style: { '--f': EQUIPES[q.id].couleur, '--o': EQUIPES[q.id].fonce, '--e': EQUIPES[q.id].encre }, disabled: q.id === j.equipe, onclick: () => { partie.changerEquipe(pid, q.id); jouer('pop'); f.fermer(); maj(); } }, q.nom)))),
    h('div.rang', {}, bouton('Retirer de la partie', async () => { f.fermer(); if (await confirmer(`Retirer ${j.nom} ?`, 'Son personnage quitte la partie. Son GSM pourra scanner le code à nouveau.', 'Retirer')) { central.envoyer(pid, { t: 'refus', raison: 'retire' }); partie.retirer(pid); maj(); } }, { classe: 'papier', icone: 'sortie' }))], { classe: 'petit' });
}
function demarrer() { if (!partie.demarrer()) return; monde.pions.clear(); jouer('depart'); balayer('#FF7DA8', () => maj()); }

// ---------- plateau et choix des cartes ----------
const pionsDe = () => partie.e.equipes.map((q) => { const t = partie.tour, pid = t?.genre === 'defi' && t.dessinateurs[q.id] ? t.dessinateurs[q.id] : t && q.id === t.equipe ? t.dessinateur : partie.prochainDessinateur(q.id); return { id: q.id, score: q.score, pid, fiche: pid ? partie.joueur(pid).avatar : null }; });
function scores() {
  const actif = partie.tour?.genre === 'defi' ? -1 : partie.tour?.equipe;
  return h('div.scores', {}, pionsDe().map((q) => h('div.score', { class: q.id === actif ? 'actif' : '', 'data-eq': q.id, style: eqStyle(q.id) }, q.pid ? photo(q.pid, { taille: 160 }) : h('span'), h('b', {}, equipe(q.id).nom), h('strong', {}, q.score), h('span.jauge', {}, h('i', { style: { width: `${Math.min(100, (q.score / partie.arrivee) * 100)}%` } })))));
}
function installerPlateau(sec = true) { monde.batirPlateau(partie.cases); monde.plateau({}, sec); monde.placerPions(pionsDe()); }
function plateau(change) {
  const t = partie.tour, p = partie.phase;
  if (change || ecran !== 'plateau') {
    if (ecran !== 'plateau' || monde.lieu !== 'plateau') installerPlateau(); else { monde.placerPions(pionsDe()); monde.recadrer(); }
    ecran = 'plateau'; fondMusical(1);
    scene.replaceChildren(scores(), t.genre === 'defi' ? carteDefi() : p === 'choix' ? carteChoix() : carteTour());
    if (p === 'plateau') annoncer(t);
    return;
  }
  if (t.genre === 'defi') { const c = $('.prets'); if (c) c.replaceWith(prets()); return; }
  // Le GSM de l'artiste vient de se perdre ou de revenir : la carte suit.
  const c = $('.carte-tour'); if (c && c.dataset.ligne !== String(partie.joueur(t.dessinateur).enLigne)) { const n = p === 'choix' ? carteChoix() : carteTour(); n.style.animation = 'none'; c.replaceWith(n); }
}
const PERDU = 'Son GSM est déconnecté. Il suffit de scanner à nouveau le code.', boutonPasser = () => bouton('Passer ce tour', passer, { classe: 'papier' });
const bandeEffet = (d, plus) => h('div.effet', {}, ico(d.icone), h('b', {}, d.nom), h('span', {}, d.regle), plus && h('span.plus', {}, plus));
function carteTour() {
  const t = partie.tour, j = partie.joueur(t.dessinateur), q = equipe(t.equipe), f = t.folie && FOLIES[t.folie];
  return h('section.carte-tour.feuille.scotch', { style: eqStyle(t.equipe), 'data-ligne': String(j.enLigne) }, h('div.polaroid', {}, photo(t.dessinateur, { taille: 420, pose: { gA: 2.3, gP: 0.5, dA: 1.2, dP: 0.9 } })), h('h2', {}, `${j.nom} dessine`), h('p.de', {}, `pour ${q.nom}`),
    f && bandeEffet(f, `Case folie : ${BONUS_FOLIE} point en plus si c’est trouvé.`), h('p', {}, j.enLigne ? 'Tes trois cartes t’attendent sur ton GSM.' : PERDU),
    !j.enLigne && boutonPasser());
}
function carteChoix() {
  const t = partie.tour, j = partie.joueur(t.dessinateur);
  return h('section.carte-tour.feuille.scotch', { style: eqStyle(t.equipe), 'data-ligne': String(j.enLigne) }, h('h2', {}, `${j.nom} choisit en secret`), h('div.dos-cartes', {}, ['f', 'm', 'd'].map((n, i) => h('div.dos-carte', { style: { '--c': NIVEAUX[n].couleur, '--e': NIVEAUX[n].encre, '--d': `${i * 0.28}s` } }, NIVEAUX[n].points, h('small', {}, 'points')))),
    j.enLigne ? [h('p', {}, 'Facile, moyen ou difficile : le sablier démarre dès que la carte est choisie.'), h('p', {}, 'Plus c’est trouvé vite, plus ça rapporte : jusqu’à 3 points de bonus.')] : [h('p', {}, PERDU), boutonPasser()], t.folie && bandeEffet(FOLIES[t.folie]));
}
function carteDefi() {
  const t = partie.tour, d = DEFIS[t.defi], ard = partie.e.reglages.mode === 'ardoise';
  return h('section.carte-tour.defi.feuille.scotch', {}, h('div.gros-ico', {}, ico(d.icone)), h('h2', {}, d.nom), h('p', {}, (ard && d.regleArdoise) || d.regle), prets(), bouton('Commencer sans attendre', () => { if (partie.demarrerDefi()) { top(); maj(); } }, { classe: 'papier' }));
}
const prets = () => h('div.prets', {}, Object.entries(partie.tour.dessinateurs).map(([eq, pid]) => h('div.pret', { class: partie.tour.prets[eq] ? 'oui' : '', style: eqStyle(eq) }, photo(pid, { taille: 160, cadre: 'tete' }), h('span', {}, partie.joueur(pid)?.nom), ico('coche'))));
function annoncer(t) {
  const moi = ++animTour, j = partie.joueur(t.dessinateur), q = equipe(t.equipe); if (!j) return;
  if (t.genre === 'defi') { jouer('defi'); secouer(scene); monde.crayon.surprise(); }
  else if (t.genre === 'folie') { jouer('folie'); monde.crayon.pirouette(); }
  monde.pions.get(t.equipe)?.perso?.coucou();
  const der = partie.derniereManche(), texte = t.genre === 'defi' ? `${DEFIS[t.defi].nom} ! Une personne par équipe prend son GSM.`
    : t.genre === 'folie' ? `Case folie ! ${j.nom}, voici ${FOLIES[t.folie].nom.toLowerCase()}. Un point en plus si ton équipe trouve.`
      : der ? `Dernière manche ! ${j.nom}, tout se joue maintenant.`
        : t.n === 0 ? `${j.nom} ouvre le bal pour ${q.nom}. Choisis bien ta carte !` : alea([`${j.nom}, à toi de dessiner pour ${q.nom} !`, `${q.nom}, réveillez-vous : ${j.nom} prend le crayon.`, `Au tour de ${j.nom}. Taille ta mine !`, `${j.nom}, montre-nous tes plus beaux gribouillis.`]);
  setTimeout(() => { if (moi === animTour && ecran === 'plateau' && !enRoute) dire(texte); }, 900);
}

// ---------- dessin ----------
let sablier = null, tictac = -1;
function dessin(change) {
  const t = partie.tour, j = partie.joueur(t.dessinateur), q = equipe(t.equipe), ard = partie.e.reglages.mode === 'ardoise';
  if (change || ecran !== 'dessin') {
    ecran = 'dessin'; animTour++; taire(); monde.oter('bulle'); fondMusical(0.5); tictac = -1; sablier = new Sablier(); sablier.surFonte = () => jouer('siffletBas');
    const effet = t.folie && FOLIES[t.folie].ecran, zone = h('div.feuille-dessin', { class: effet ? `f-${effet}` : '' });
    const fiche = h('section.fiche-artiste.feuille.scotch', { style: eqStyle(t.equipe) }, h('h2', {}, `${j.nom} dessine`), h('span.eq', {}, q.nom), h('div.zone-cat'), t.folie && bandeEffet(FOLIES[t.folie]));
    scene.replaceChildren(h('section.dessin', {}, fiche, ard ? h('div.ardoise-plein', {}, h('h2', {}, 'Tous les yeux sur le tableau !'), sablier.el) : h('div.chevalet', {}, zone), h('div.col-sablier', {}, !ard && sablier.el)));
    if (!ard) { poserToile('solo', zone, ['fantome', 'seisme', 'disco', 'pixel'].includes(effet) ? effet : null); if (croquis.solo.vide()) zone.append(h('div.attente', {}, ico('crayon'), 'La mine se pose sur la feuille…')); if (effet === 'lampe') zone.append(h('div.lampe')); if (effet === 'gomzilla') gomzilla(zone, t.n); }
    monde.artiste(t.dessinateur, j.avatar); if (ard) Object.assign(monde.vise, { d: 0.74 });
  }
  const zc = $('.zone-cat'); if (t.themeVisible && !zc.firstChild) { const th = themeDe(t.theme); zc.append(h('div.categorie', {}, ico(th.icone), th.nom)); }
  const box = $('.chevalet') || $('.ardoise-plein'); $('.pause-voile')?.remove(); if (t.pause) box.append(h('div.pause-voile', {}, 'Pause', bouton('Reprendre', () => { partie.pause(false); maj(); }, { icone: 'lecture', classe: 'principal' })));
}
// Une gomme géante traverse la feuille en grignotant tout sur son passage.
function gomzilla(zone, n) {
  const e = h('div.gomzilla', { html: '<svg viewBox="0 0 120 110"><path d="M8 100V40Q8 6 42 6h36q34 0 34 34v60l-13-15-13 15-13-15-13 15-13-15-13 15-13-15z" fill="#FF7DA8" stroke="#24222E" stroke-width="5" stroke-linejoin="round"/><path d="M8 42h104v20H8z" fill="#2F3FD0" stroke="#24222E" stroke-width="5"/><circle cx="42" cy="32" r="14" fill="#fff" stroke="#24222E" stroke-width="4"/><circle cx="78" cy="32" r="14" fill="#fff" stroke="#24222E" stroke-width="4"/><circle cx="46" cy="34" r="6" fill="#24222E"/><circle cx="74" cy="34" r="6" fill="#24222E"/><path d="m26 14 22 9M94 14l-22 9" stroke="#24222E" stroke-width="6" stroke-linecap="round"/></svg>', hidden: true }); zone.append(e);
  let k = 0; const vivant = () => partie?.phase === 'dessin' && partie.tour.n === n && zone.isConnected;
  const attaque = async () => {
    await attendre(k ? 21 : 16); if (!vivant()) return; if (partie.tour.pause) return attaque();
    k++; e.hidden = false; jouer('gomme'); secouer(zone); const sens = k % 2 ? 1 : -1, y0 = 180 + Math.random() * 640, id = `z${k}`, d = 5200, t0 = performance.now(); let lot = [], premier = true, dernier = 0;
    await new Promise((fin) => { const pas = (t) => { if (!vivant()) return fin(); const u = Math.min(1, (t - t0) / d), x = sens > 0 ? -150 + u * 1300 : 1150 - u * 1300, y = y0 + Math.sin(u * 13) * 95; e.style.transform = `translate(${(x / 1000) * zone.clientWidth - e.clientWidth / 2}px, ${(y / 1000) * zone.clientHeight - e.clientHeight * 0.6}px)`; if (t - dernier > 60) { dernier = t; const o = premier ? ['b', id, 'g', 175, Math.round(x), Math.round(y)] : ['m', id, Math.round(x), Math.round(y)]; premier = false; const c = croquis.solo, pt = c.pointe; c.appliquer(o); c.pointe = pt; lot.push(o); if (lot.length > 5) { central.envoyer(partie.tour.dessinateur, { t: 'd', o: lot }); lot = []; } } if (u < 1) requestAnimationFrame(pas); else fin(); }; requestAnimationFrame(pas); });
    if (lot.length) central.envoyer(partie.tour?.dessinateur, { t: 'd', o: lot }); e.hidden = true; if (vivant()) attaque();
  };
  attaque();
}

// ---------- défis en écran partagé ----------
function top() { document.querySelectorAll('.cri').forEach((x) => x.remove()); setTimeout(() => { const c = h('div.cri', { 'aria-hidden': 'true' }, 'À vos mines !'); document.body.append(c); jouer('depart'); setTimeout(() => c.remove(), 1400); }, 30); }
function defi(change) {
  const t = partie.tour, d = DEFIS[t.defi], ard = partie.e.reglages.mode === 'ardoise', eqs = Object.keys(t.dessinateurs);
  if (change || ecran !== 'defi') {
    ecran = 'defi'; animTour++; taire(); fondMusical(0.8); tictac = -1; monde.montrerLieu(null); monde.oterLabels(); sablier = new Sablier({ points: d.type === 'course' }); sablier.surFonte = () => jouer('siffletBas');
    const milieu = h('div.milieu', {}, d.type === 'concours' && h('div.sujet', {}, t.mot), sablier.el);
    scene.replaceChildren(h('section.defi-ecran', { 'data-n': eqs.length }, h('h2', {}, d.type === 'concours' ? 'Le concours d’art' : d.nom), milieu, eqs.map((eq) => cadreEquipe(eq, ard))));
    eqs.forEach((eq) => { const z = $(`.cadre-eq[data-eq="${eq}"] .papier-d`); if (!ard) poserToile(+eq, z, null); });
  }
  if (t.rafale) for (const eq of eqs) { const n = $(`.cadre-eq[data-eq="${eq}"] .nb`); n.textContent = t.rafale[eq].trouves.length; }
  $('.pause-voile')?.remove(); if (t.pause) $('.defi-ecran').append(h('div.pause-voile', {}, 'Pause', bouton('Reprendre', () => { partie.pause(false); maj(); }, { icone: 'lecture', classe: 'principal' })));
}
function cadreEquipe(eq, ard) { const pid = partie.tour.dessinateurs[eq]; return h('div.cadre-eq', { 'data-eq': eq, style: eqStyle(eq) }, h('header', {}, photo(pid, { taille: 160 }), h('span', {}, `${partie.joueur(pid)?.nom}, ${equipe(eq).nom}`), h('b.nb')), h('div.feuille-dessin', {}, ard ? h('img.img-grande', { src: portrait(partie.joueur(pid).avatar, { taille: 420, cadre: 'entier' }), alt: '' }) : h('div.papier-d'))); }
function eclabousser(eq, j) {
  const z = $(`.cadre-eq[data-eq="${eq}"] .papier-d`); if (!z) return; const e = h('div.eclat', { style: { left: `${18 + Math.random() * 64}%`, top: `${18 + Math.random() * 54}%` }, html: tacheSvg(EQUIPES[j.equipe].couleur) }); z.append(e); jouer('splash'); secouer(z.parentElement.parentElement); setTimeout(() => e.remove(), 7000);
}
function motTrouve(eq, mot) { const z = $(`.cadre-eq[data-eq="${eq}"]`); if (!z) return; $('.mot-pop', z)?.remove(); const e = h('div.mot-pop', {}, mot); z.append(e); jouer('bravo'); setTimeout(() => e.remove(), 2400); }
function vote(change) {
  const t = partie.tour, eqs = Object.keys(t.dessinateurs);
  if (change || ecran !== 'vote') {
    ecran = 'vote'; fondMusical(1); jouer('suspense');
    scene.replaceChildren(h('section.defi-ecran', { 'data-n': eqs.length }, h('h2', {}, 'Votez pour votre dessin préféré'), h('div.milieu', {}, h('div.sujet', {}, t.mot), h('div.sujet.compte'), bouton('Clore le vote', () => { partie.cloreVote(); maj(); }, { classe: 'papier principal' })), eqs.map((eq) => cadreEquipe(eq, partie.e.reglages.mode === 'ardoise'))));
    if (partie.e.reglages.mode !== 'ardoise') eqs.forEach((eq) => poserToile(+eq, $(`.cadre-eq[data-eq="${eq}"] .papier-d`), null));
  }
  $('.compte').textContent = `${pluriel(Object.keys(t.votes).length, 'vote')} sur ${partie.votants().length}`;
}

// ---------- le mot apparaît en grand ----------
const catego = (id) => { const th = themeDe(id); return th && h('div.categorie', {}, ico(th.icone), th.nom); };
function cliche(k, pid) { const c = croquis[k]; if (!c || c.vide()) return null; return h('figure.cliche', {}, vignette(c.copie(), 640), h('figcaption', {}, partie.joueur(pid)?.nom)); }
function geant(etat, mot, theme, { fond = '#1E9E4A', enc = '#fff', dessin: d } = {}) {
  const m = h('div.mot', {}, mot); const b = h('div.bandeau', { class: d ? 'avec-dessin' : '' }, h('div.mot-geant', { style: { '--fond': fond, '--enc': enc } }, h('div.etat', {}, etat), h('div.mot-boite', {}, m), h('div.sous', {}, theme && catego(theme))), d);
  requestAnimationFrame(() => ajuster(m, { max: innerHeight * 0.27, lignes: mot.length > 22 ? 3 : 2 })); return b;
}
function resultat(change) {
  if (!change && ecran === 'resultat') return;
  ecran = 'resultat'; resultatA = Date.now(); fondMusical(1); taire(); const t = partie.tour, r = t.resultat, g = r.gagnante, eq = g === null ? null : EQUIPES[g], solo = t.genre !== 'defi', ard = partie.e.reglages.mode === 'ardoise';
  if (solo ? croquis.solo && !croquis.solo.vide() : !ard) (solo ? [['solo', t.dessinateur]] : Object.entries(t.dessinateurs)).forEach(([k, pid]) => { const c = croquis[k]; if (c && !c.vide() && t.defi !== 'rafale') galerie.push({ traits: c.copie(), mot: t.mot, nom: partie.joueur(pid)?.nom, equipe: solo ? t.equipe : +k, trouve: solo ? r.genre === 'trouve' : +k === g }); });
  if (galerie.length > 60) galerie.splice(0, galerie.length - 60);
  const equipeEntiere = (id) => partie.membres(id), artisteSeul = [partie.joueur(t.dessinateur)].filter(Boolean); let contenu, joueurs, gagne = true;
  if (r.genre === 'trouve' || r.genre === 'defi') {
    const pid = solo ? t.dessinateur : t.dessinateurs[g]; contenu = geant(solo ? alea(['Trouvé !', 'Bien vu !', 'Dans le mille !']) : `${equipe(g).nom} !`, t.mot, t.theme, { fond: eq.couleur, enc: eq.encre, dessin: ard ? null : cliche(solo ? 'solo' : g, pid) }); joueurs = equipeEntiere(g);
  } else if (['temps', 'abandon', 'passe'].includes(r.genre)) { contenu = geant({ temps: 'Temps écoulé, c’était', abandon: 'Mine cassée, c’était', passe: 'Tour passé' }[r.genre], t.mot || 'On continue', t.mot ? t.theme : null, { fond: '#24222E', dessin: solo && !ard ? cliche('solo', t.dessinateur) : null }); joueurs = solo ? artisteSeul : Object.values(t.dessinateurs).map((p) => partie.joueur(p)).filter(Boolean); gagne = false; }
  else if (r.genre === 'rafale') { contenu = h('div.bandeau', {}, h('div.listes', {}, Object.entries(t.rafale).map(([k, x], i) => h('div.liste', { style: { ...eqStyle(k), '--d': `${i * 0.12}s` } }, h('h2', {}, equipe(k).nom), h('div', {}, h('strong', {}, r.gains[k] || 0), ` ${(r.gains[k] || 0) > 1 ? 'points' : 'point'}`), x.trouves.length ? x.trouves.slice(-7).map((m) => h('span', {}, m)) : h('span', {}, 'Rien, mais avec panache.'))))); joueurs = g === null ? partie.e.ordre.map((p) => partie.joueur(p)) : equipeEntiere(g); }
  else { contenu = h('div.bandeau', {}, h('h2.sujet-grand', {}, t.mot), h('div.listes', {}, Object.keys(t.dessinateurs).map((k, i) => h('div.liste', { style: { ...eqStyle(k), '--d': `${i * 0.12}s` } }, h('h2', {}, equipe(k).nom), croquis[k] && !croquis[k].vide() && vignette(croquis[k].copie(), 400), h('div', {}, `${pluriel(r.votes[k] || 0, 'vote')}, `, h('strong', {}, `+${r.gains[k] || 0}`)))))); joueurs = g === null ? partie.e.ordre.map((p) => partie.joueur(p)) : equipeEntiere(g); }
  const total = r.details.reduce((a, x) => a + x.pts, 0);
  const add = total ? h('div.addition', {}, r.details.map((x, i) => h('span', { style: { '--d': `${0.5 + i * 0.3}s` } }, h('b', {}, `${i ? '+' : ''}${x.pts}`), x.quoi)), h('span.total', { style: { ...eqStyle(g), '--d': `${0.6 + r.details.length * 0.3}s` } }, h('b', {}, total), total > 1 ? 'points' : 'point')) : null;
  scene.replaceChildren(h('section.revelation', {}, contenu, h('div.gains', {}, add, r.genre === 'trouve' && bouton('Fausse alerte', () => { if (partie.annulerTrouve()) maj(); }, { classe: 'papier', icone: 'annuler' }), bouton('Continuer', continuer, { classe: 'gomme principal', son: 'bouton' }))));
  monde.fete(joueurs, gagne, { haut: 0.58 });
  if (gagne) { jouer('gagne'); const cs = eq ? [eq.couleur, eq.couleur, '#FFC31F', '#FFFFFF'] : undefined; confettis(cs, { x: 0.25 }); confettis(cs, { x: 0.75 }); if (r.genre === 'trouve' && r.temps < t.duree / 4) setTimeout(() => confettis(cs, { n: 220, y: 0.7, force: 1.2 }), 500); secouer(scene); } else jouer('perdu');
}
async function continuer() {
  if (enRoute || partie.phase !== 'resultat') return; enRoute = true; const t = partie.tour, dep = t.resultat.deplacements, coul = t.resultat.gagnante === null ? '#FFC31F' : EQUIPES[t.resultat.gagnante].couleur;
  try {
    await balayer(coul, () => { monde.batirPlateau(partie.cases); monde.plateau({ droite: dep.length ? 0.03 : 0.29 }, true); monde.placerPions(pionsDe().map((q) => { const d = dep.find((x) => x.equipe === q.id); return d ? { ...q, score: d.de } : q; })); ecran = 'plateau'; scene.replaceChildren(scores()); dep.forEach((d) => { const s = $(`.score[data-eq="${d.equipe}"]`); $('strong', s).textContent = d.de; $('i', s).style.width = `${Math.min(100, (d.de / partie.arrivee) * 100)}%`; }); });
    for (const d of dep) { await monde.avancer(d); const s = $(`.score[data-eq="${d.equipe}"]`); if (s) { s.classList.add('saute'); $('strong', s).textContent = d.vers; $('i', s).style.width = `${Math.min(100, (d.vers / partie.arrivee) * 100)}%`; } if (d.saut) dire(alea(['Boing ! Tremplin, deux cases cadeau.', 'Tremplin ! Accroche ta gomme.']), { muet: true }); if (d.vers >= partie.arrivee) { confettis(); dire(`${equipe(d.equipe).nom} touchent au but !`); await attendre(1.4); } await attendre(0.25); }
  } finally { enRoute = false; }
  partie.suite(); vue = null; if (partie.phase === 'podium') balayer('#FFC31F', () => maj()); else { ecran = 'plateau'; maj(); }
}

// ---------- podium ----------
function podium(change) {
  if (!change && ecran === 'podium') return; ecran = 'podium'; fondMusical(1); taire(); const p = partie.e.podium, g = p.classement.filter((c) => c.rang === 1);
  scene.replaceChildren(); const bas = h('div.podium-bas', { hidden: true }, bouton('Remise des prix', prix, { icone: 'coupe' }), galerie.length > 0 && bouton('Galerie de dessins', voirGalerie, { icone: 'pinceau' }), bouton('Rejouer', () => { partie.rejouer(); balayer('#FF7DA8', () => maj()); }, { classe: 'gomme principal', son: 'bouton' }));
  scene.append(bas); jouer('podium');
  monde.podium(p.classement, { membres: (eq) => partie.membres(eq), etiquette: (c) => h('div.et.et-p', { style: eqStyle(c.equipe) }, h('div', {}, equipe(c.equipe).nom, h('small', {}, pluriel(c.score, 'point')))),
    surRang: (rang, quand) => { if (quand === 'avant') return; jouer(rang === 1 ? 'youpi' : 'bravo'); if (rang === 1) { const cs = g.map((c) => EQUIPES[c.equipe].couleur).concat('#FFC31F', '#fff'); [0.2, 0.5, 0.8].forEach((x, i) => setTimeout(() => confettis(cs, { x, n: 180, y: 0.6 }), i * 350)); setTimeout(() => confettis(undefined, { n: 260, y: 0.8, force: 1.2 }), 1800); const nom = g.map((c) => equipe(c.equipe).nom).join(' et '); scene.append(h('h1.podium-titre', {}, g.length > 1 ? `Égalité : ${nom}` : `${nom} remportent la partie !`)); parler(`${nom} remportent la partie ! Bravo à toutes les équipes.`, { surDebut: () => monde.crayon.parle(true), surFin: () => monde.crayon.parle(false) }); bas.hidden = false; } } });
}
const prix = () => feuillet('Remise des prix', h('div.prix-liste', {}, partie.e.podium.prix.map((x) => { const j = partie.joueur(x.joueur); return j && h('div.prix', { style: eqStyle(j.equipe) }, photo(j.id, { taille: 256, pose: { gA: 2.5, gP: 0.5, dA: 2.3, dP: 0.5 } }), h('div', {}, h('b', {}, x.titre), h('span', {}, j.nom), h('small', {}, x.texte))); })), { classe: 'large' });
const voirGalerie = () => feuillet('Galerie de dessins', h('div.galerie', {}, galerie.map((d, i) => h('figure.cliche', { style: { '--r': `${((i * 37) % 5) - 2}deg` } }, vignette(d.traits, 360), h('figcaption', {}, d.mot, h('small', {}, `${d.nom}${d.trouve ? ', trouvé' : ', resté un mystère'}`))))), { classe: 'large' });

// ---------- commandes de l'animateur ----------
async function passer() { if (enRoute) return; partie.passer(); vue = null; if (partie.phase === 'podium') balayer('#FFC31F', () => maj()); else maj(); }
function majBarre() {
  const b = [], p = partie?.phase; if (partie && ecran !== 'titre' && ecran !== 'tuto') {
    if (['dessin', 'defi'].includes(p)) b.push(pastille(partie.tour.pause ? 'lecture' : 'pause', 'Pause ou reprise', () => { partie.pause(!partie.tour.pause); maj(); majBarre(); }));
    if (p !== 'salon' && p !== 'podium') {
      const voir = () => feuillet('Rejoindre la partie', h('div', { style: { display: 'grid', 'justify-items': 'center', gap: '1rem' } }, qr(lienJoueur(partie.e.code)), h('div.code', {}, partie.e.code)), { classe: 'petit' });
      b.push(['dessin', 'defi', 'vote'].includes(p) ? pastille('qr', 'Afficher le code QR', voir) : h('button.code-mini', { type: 'button', title: 'Afficher le code QR', onclick: () => { jouer('clic'); voir(); } }, ico('qr'), partie.e.code));
    }
  }
  b.push(boutonSon(), pastille('roue', 'Réglages', reglages), document.fullscreenEnabled && pastille('plein', 'Plein écran', pleinEcran)); barre.replaceChildren(...b.filter(Boolean));
}
function pleinEcran() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
let qual = 'auto'; try { qual = localStorage.getItem('cg-qualite') || 'auto'; } catch { /* */ } if (qual !== 'auto') monde.qualite(qual);
function reglages() {
  const p = partie?.phase, enJeu = partie && !['titre', 'tuto'].includes(ecran) && p !== 'salon' && p !== 'podium', l = []; let f; const puis = (fn) => () => { f.fermer(); setTimeout(fn, 180); };
  if (enJeu) {
    l.push(h('div.ligne', {}, h('h3', {}, 'La partie en cours'), h('div.commandes', {}, ['plateau', 'choix', 'resultat'].includes(p) && bouton('Défi surprise', puis(() => { if (partie.lancerDefi()) { if (p === 'resultat') avis('Le prochain tour sera un défi général.', { icone: 'epees' }); vue = null; maj(); } }), { classe: 'papier', icone: 'epees' }), bouton('Passer ce tour', puis(passer), { classe: 'papier', icone: 'passer' }), bouton('Finir maintenant', puis(async () => { if (enRoute) return; if (await confirmer('Finir la partie ?', 'On passe directement au podium avec les scores actuels.', 'Voir le podium')) { partie.terminer(); vue = null; balayer('#FFC31F', () => maj()); } }), { classe: 'papier', icone: 'coupe' }))));
    l.push(h('div.ligne', {}, h('h3', {}, 'Corriger les scores'), h('div.tab-eq', {}, partie.e.equipes.map((q) => { const v = h('b', {}, q.score), c = (d) => { partie.corrigerScore(q.id, d); v.textContent = q.score; const s = $(`.score[data-eq="${q.id}"] strong`); if (s && !enRoute) { s.textContent = q.score; const pi = monde.pions.get(q.id); if (pi && monde.lieu === 'plateau') { pi.case = q.score; monde.ranger(); } } maj(); }; return h('div', { style: eqStyle(q.id) }, h('span', {}, q.nom), pastille('moins', `Retirer un point à ${q.nom}`, () => c(-1)), v, pastille('plus', `Ajouter un point à ${q.nom}`, () => c(1))); }))));
    l.push(h('div.ligne', {}, h('h3', {}, 'Joueurs'), h('div.rang', {}, partie.e.ordre.map((pid) => bouton(partie.joueur(pid).nom, puis(() => gererJoueur(pid)), { classe: 'papier' })))));
  }
  l.push(h('div.ligne', {}, h('h3', {}, 'Qualité de l’image 3D'), choix([{ v: 'auto', t: 'Automatique' }, { v: 'belle', t: 'Belle' }, { v: 'legere', t: 'Légère' }], qual, (v) => { qual = v; monde.qualite(v); try { localStorage.setItem('cg-qualite', v); } catch { /* */ } }, { nom: 'Qualité' }), h('small', {}, 'Si l’animation saccade, choisis « Légère ».')));
  l.push(interrupteur('Le crayon parle à voix haute', son.voix, (v) => regler({ voix: v })));
  l.push(h('div.rang', {}, ecran !== 'tuto' && (!partie || p === 'salon') && bouton('Comment on joue', puis(tuto), { classe: 'papier', icone: 'aide' }), partie && ecran !== 'titre' && bouton('Quitter la partie', puis(async () => { if (await confirmer('Quitter la partie ?', 'Les GSM seront déconnectés. Tu pourras la reprendre depuis l’écran titre.', 'Quitter')) { central.fermer(); central = null; partie = null; ecran = null; taire(); balayer('#084C42', titre); } }), { classe: 'papier', icone: 'sortie' })));
  f = feuillet('Réglages', l);
}
// Espace, Entrée ou télécommande : le bouton principal de l'écran
addEventListener('keydown', (e) => { if (![' ', 'Enter', 'PageDown', 'ArrowRight'].includes(e.key) || document.querySelector('dialog[open]') || /^(BUTTON|INPUT)$/.test(document.activeElement?.tagName)) return; const b = $('.principal', scene); if (b && !b.disabled) { e.preventDefault(); b.click(); } });
addEventListener('resize', () => { const m = $('.mot'); if (m) ajuster(m, { max: innerHeight * 0.27 }); });
addEventListener('beforeunload', (e) => { if (partie && !LOCAL && !['salon', 'podium'].includes(partie.phase)) e.preventDefault(); });

// ---------- horloge ----------
setInterval(() => {
  if (!partie || !['dessin', 'defi'].includes(partie.phase) || enRoute) return;
  if (partie.battement()) { jouer('urgence'); maj(); return; }
  const t = partie.tour, r = partie.reste(); if (!sablier || !['dessin', 'defi'].includes(ecran)) return;
  sablier.montrer(r, t.duree, partie.enJeu() === null ? null : t.points + (t.folie ? BONUS_FOLIE : 0), t.pause);
  const s = Math.ceil(r); if (!t.pause && s !== tictac) { tictac = s; if (s <= 10 && s > 0) jouer(s % 2 ? 'tic' : 'tac'); else if (s === 30) jouer('suspense'); }
}, 100);
(function dessinerToiles(t) { requestAnimationFrame(dessinerToiles); for (const { toile, zone } of toiles) { if (!zone.isConnected) continue; toile.image(t); const l = zone.querySelector('.lampe'), p = toile.croquis.pointe; if (l && p) { l.style.setProperty('--x', `${p[0] / 10}%`); l.style.setProperty('--y', `${p[1] / 10}%`); } } })(performance.now());

addEventListener('pointerdown', () => { reveiller(); lancerMusique(); }, { once: true });
document.fonts?.load('40px Bagel').catch(() => {}); titre();
const auto = LOCAL && new URLSearchParams(location.search).has('auto'); if (auto) { nouvelle(); maj(); }
if (LOCAL) window.jeu = {
  // Banc d'essai : n robots à une vitesse donnée, puis un défi ou une folie au choix.
  async essai({ n = 9, equipes = 3, vitesse = 1, defi, folie, mode = 'gsm' } = {}) {
    const { robots } = await import('./robots.js'); partie.regler({ nbEquipes: equipes, mode }); this.robots = robots(partie.e.code, n, { vitesse });
    while (partie.e.ordre.length < n) await attendre(0.1); partie.demarrer(); if (defi) partie.lancerDefi(defi); if (folie) Object.assign(partie.tour, { genre: 'folie', folie }); maj();
  },
  phase: (p) => new Promise((r) => { const i = setInterval(() => { if (partie?.phase === p && !enRoute) { clearInterval(i); r(partie.tour?.genre); } }, 50); }), get partie() { return partie; }, monde, maj, continuer, passer, get ecran() { return ecran; } };
