// Le GSM : rejoindre, créer son personnage, choisir sa carte, dessiner, réagir.
import { EQUIPES, NIVEAUX, FOLIES, DEFIS, REACTIONS, pointsEnJeu, NOM_DU_JEU, PRIX } from './config.js';
import { Liaison, LOCAL } from './reseau.js';
import { Ardoise, COULEURS, TAILLES } from './croquis.js';
import { nettoieNom } from './partie.js';
import { themeDe, langue, changerLangue, choixRetenu, LANGUES, tr, trn, txt, enPhrase, nomEquipe } from './langue.js';
import { Vitrine, portrait } from './avatar/studio.js';
import { ONGLETS, TITRES, OPTIONS, PEAUX, TEINTES, STYLES, DEFAUT, auHasard, valider } from './avatar/catalogue.js';
import { h, $, ico, bouton, pastille, feuillet, confirmer, avis, Digital } from './ui.js';
import { boutonSon, boutonLangue } from './reglages.js';
import { jouer, reveiller, SON_REACTION } from './son.js';

const app = $('#app'), params = new URLSearchParams(location.search), NS = params.get('moi') ? `${params.get('moi').replace(/\W/g, '')}-` : '';
const lire = (k) => { try { return JSON.parse(localStorage.getItem(`cg-${NS}${k}`)); } catch { return null; } };
const ecrire = (k, v) => { try { localStorage.setItem(`cg-${NS}${k}`, JSON.stringify(v)); } catch { /* navigation privée */ } };
let pid = lire('pid'); if (!/^[a-z0-9]{8,24}$/.test(pid || '')) { pid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => (x % 36).toString(36)).join(''); ecrire('pid', pid); }

let moi = lire('moi') || { nom: '', avatar: null }; moi.avatar = moi.avatar ? valider(moi.avatar) : { ...DEFAUT, ...STYLES[Math.floor(Math.random() * STYLES.length)].a };
let code = null, lien = null, etat = 'connexion', v = null, cle = '', vRecue = 0, ardoise = null, vitrine = null, traitsRecus = null, inscrit = false, digital = null, ptsEl = null, tic = -1, enEdition = false, brouillon = null;

const styleEq = (id) => ({ '--c': EQUIPES[id].couleur, '--f': EQUIPES[id].fonce, '--ff': EQUIPES[id].fonce, '--e': EQUIPES[id].encre });
const nomEq = (id) => nomEquipe(v.equipes.find((q) => q.id === id));
const envoyer = (m) => { if (!lien?.envoyer(m)) avis(tr('Pas de connexion pour le moment.'), { icone: 'gsm' }); };
const vibrer = (p) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p); } catch { /* */ } };
// Une catégorie du jeu arrive par son identifiant, une catégorie créée sur le grand écran avec son nom et son icône.
const cat = (x) => { const t = typeof x === 'string' ? themeDe(x) : x; return t && h('span.cat', {}, ico(t.icone), t.nom); };

// ---------- barre du haut ----------
function haut({ carte = true } = {}) {
  const eq = v?.moi?.equipe;
  return h('header.haut', {}, carte ? h('div.moi', { style: v?.moi ? styleEq(eq) : {} }, h('img', { src: portrait(moi.avatar, { taille: 160 }), alt: '' }), h('span', {}, moi.nom, v?.moi && h('small', {}, nomEq(eq)))) : h('span', { style: { 'margin-right': 'auto' } }), !v && boutonL(), boutonSon({ musique: false }), pastille('roue', tr('Réglages'), reglages));
}
// Le GSM suit la langue du grand écran, sauf si son propriétaire en choisit une autre.
const langueDuJeu = () => v?.langue || params.get('l');
function boutonL({ long = false, avant } = {}) {
  const suivi = Object.hasOwn(LANGUES, langueDuJeu()) ? langueDuJeu() : null, b = boutonLangue(traduire, { suivi, retenu: choixRetenu() });
  return long ? bouton(tr('Langue'), () => { avant?.(); setTimeout(() => b.click(), 180); }, { icone: 'globe', classe: 'papier' }) : b;
}
function traduire() {
  document.title = `${tr('Mon GSM')}, ${NOM_DU_JEU}`;
  if (enEdition) { editeur(brouillon()); return; }
  if (v?.moi && inscrit) { if (ardoise && !ardoise.croquis.vide()) traitsRecus = ardoise.croquis.copie(); cle = ''; rendre(); }
  else if (cle === 'accueil') accueil(); else if (cle === 'attente') attente();
}
function reglages() {
  let f; const puis = (fn) => () => { f.fermer(); setTimeout(fn, 180); }, occupe = v && ['dessin', 'defi'].includes(v.phase) && v.role === 'artiste';
  f = feuillet(tr('Réglages'), [
    !occupe && boutonL({ long: true, avant: () => f.fermer() }),
    inscrit && !occupe && bouton(tr('Modifier mon personnage'), puis(() => editeur()), { icone: 'corps', classe: 'papier' }),
    bouton(tr('Comment on joue'), puis(regles), { icone: 'aide', classe: 'papier' }),
    lien && bouton(tr('Relancer la connexion'), () => { lien.relancer(); avis(tr('Nouvelle tentative de connexion…'), { icone: 'gsm' }); f.fermer(); }, { icone: 'gsm', classe: 'papier' }),
    lien && bouton(tr('Quitter la partie'), puis(async () => { if (await confirmer(tr('Quitter la partie ?'), tr('Tu pourras revenir en scannant à nouveau le code.'), tr('Quitter'))) quitter(); }), { icone: 'sortie', classe: 'papier' }),
  ].filter(Boolean), { classe: 'petit' });
}
const regles = () => feuillet(tr('Comment on joue'), h('div.ligne', {}, [
  ['corps', txt('Chacun crée son personnage et choisit son équipe.')], ['crayon', txt('À ton tour, choisis une carte parmi trois, puis dessine pour ton équipe. Ni lettres, ni chiffres, ni paroles.')],
  ['coche', txt('Dès que ton équipe a trouvé, appuie sur le gros bouton rouge.')], ['sablier', txt('Un mot facile vaut 2 points, un moyen 3, un difficile 5. Trouvé vite, il rapporte jusqu’à 3 points de plus.')],
  ['indice', txt('Avec l’option « Indices à l’écran », des pistes apparaissent sur le grand écran. Chacune coûte un point.')],
  ['epees', txt('Cases roses : une contrainte loufoque. Cases rouges : toutes les équipes dessinent en même temps.')],
].map(([i, t]) => h('p', { style: { display: 'flex', gap: '.7rem', 'align-items': 'center' } }, ico(i), h('span', {}, tr(t))))), { classe: 'petit' });

// ---------- rejoindre ----------
function accueil(message = '') {
  nettoyer(); v = null; cle = 'accueil';
  const i = h('input.code-saisie', { maxlength: 5, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': tr('Code de la partie'), placeholder: '•••••', oninput: () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ''); b.disabled = i.value.length !== 5; }, onkeydown: (e) => { if (e.key === 'Enter' && !b.disabled) b.click(); } });
  const b = bouton(tr('Entrer'), () => { reveiller(); ouvrir(i.value); }, { classe: 'gomme large' }); b.disabled = true;
  app.replaceChildren(haut({ carte: false }), h('div.page', {}, h('h1.titre-gsm', {}, NOM_DU_JEU), h('section.carton', {}, h('h2', {}, tr('Rejoins la partie')), h('p', {}, tr('Scanne le code QR du grand écran avec l’appareil photo, ou tape les cinq lettres affichées en dessous.')), i, h('p.erreur', { role: 'alert' }, message), b)));
}
function ouvrir(c) {
  code = c.toUpperCase(); history.replaceState(null, '', `${location.pathname}${location.search}#${code}`);
  const der = lire('partie'); inscrit = !!(der && der.code === code && Date.now() - der.date < 8 * 3600e3 && moi.nom);
  connecter(); if (inscrit) attente(); else editeur();
}
function connecter() {
  lien?.fermer(); etat = 'connexion';
  lien = new Liaison(code, pid, { surMessage: recevoir, surEtat: (e) => { etat = e; if (e === 'ok' && inscrit) bonjour(); bandeau(); } });
  const l = lien; setTimeout(() => { if (lien === l && etat !== 'ok' && !v && cle === 'attente') attente(true); }, 14000);
}
const bonjour = () => lien.envoyer({ t: 'bonjour', nom: moi.nom, avatar: moi.avatar });
function quitter() { inscrit = false; ecrire('partie', null); lien?.fermer(); lien = null; code = null; history.replaceState(null, '', location.pathname + location.search); accueil(); }
function attente(lent = false) {
  nettoyer(); cle = 'attente';
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', {}, h('img.gros', { src: portrait('crayon', { taille: 420, cadre: 'entier' }), alt: '' }), h('h2', {}, lent ? tr('Je ne trouve pas la partie') : tr('Connexion…')), h('p', {}, lent ? tr('Vérifie que le grand écran affiche bien le code {code} et que ton GSM a Internet. Je continue d’essayer.', { code }) : tr('Je cherche la partie {code}.', { code })), lent && bouton(tr('Changer de code'), quitter, { classe: 'papier' }))));
}
function bandeau() { $('.perdu')?.remove(); if (etat !== 'ok' && inscrit && v) $('.haut, .ligne-temps')?.after(h('div.perdu', { role: 'status' }, ico('roue'), tr('Connexion perdue, je la rétablis…'))); if (ardoise) ardoise.bloque = etat !== 'ok' || !!v?.sablier?.pause; }

let suivre = false, indicesVus = 0;
function recevoir(m) {
  if (m.t === 'refus') {
    const t = tr({ complet: txt('La partie est complète : douze joueurs, c’est le maximum.'), finie: txt('Cette partie est terminée.'), retire: txt('Tu as été retiré·e de la partie.') }[m.raison] || txt('Impossible de rejoindre cette partie.'));
    inscrit = false; ecrire('partie', null); lien?.fermer(); lien = null; accueil(t); return;
  }
  if (m.t === 'vue') {
    v = m.v; vRecue = performance.now(); if (v.langue && v.langue !== langue && !choixRetenu() && !suivre) { suivre = true; changerLangue(v.langue).then(() => { if (!enEdition) traduire(); }, () => {}).finally(() => { suivre = false; }); }
    if (v.moi && inscrit) { ecrire('partie', { code, date: Date.now() }); if (!enEdition) rendre(); } return;
  }
  if (m.t === 'dessin') {
    // Le grand écran a rechargé et perdu le dessin : on le lui renvoie.
    if (!m.traits) { if (ardoise && !ardoise.croquis.vide()) for (const x of ardoise.croquis.copie()) { const o = [['b', x.id, x.c, x.w, x.p[0], x.p[1]]]; for (let i = 2; i < x.p.length; i += 200) o.push(['m', x.id, ...x.p.slice(i, i + 200)]); lien.envoyer({ t: 'd', o }); } }
    else if (ardoise) ardoise.reprendre(m.traits); else traitsRecus = m.traits; return;
  }
  if (m.t === 'd') ardoise?.recevoir(m.o);
}

// ---------- atelier du personnage ----------
let filePortraits = 0;
function editeur(depart = moi) {
  nettoyer(); enEdition = true; cle = 'editeur'; let onglet = 'look', a = { ...depart.avatar }; brouillon = () => ({ nom: nom.value, avatar: a }); const c3d = h('canvas', { 'aria-label': tr('Ton personnage. Fais glisser pour le tourner, touche-le pour le surprendre.') });
  const nom = h('input.nom-perso', { value: depart.nom, maxlength: 14, placeholder: tr('Son nom ?'), autocomplete: 'off', spellcheck: 'false', 'aria-label': tr('Nom de ton personnage'), onkeydown: (e) => { if (e.key === 'Enter') nom.blur(); } });
  const casier = h('div.casier', { role: 'tabpanel' }), onglets = h('div.onglets', { role: 'tablist' }, ONGLETS.map((o) => h('button', { type: 'button', role: 'tab', 'data-o': o.id, onclick: (e) => { onglet = o.id; jouer('carte'); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); remplir(); } }, tr(o.nom))));
  const mettre = (modif, son = 'pop') => { a = valider({ ...a, ...modif }); vitrine.montrer(a); jouer(son); vibrer(12); };
  const cadre = { yeux: 'tete', bouche: 'tete', nez: 'tete', visage: 'tete', cheveux: 'tete', chapeau: 'buste', lunettes: 'tete', tenue: 'entier', cou: 'buste', main: 'entier', dos: 'entier', pieds: 'entier', forme: 'entier', motif: 'buste' };
  function remplir() {
    [...onglets.children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.o === onglet))); casier.replaceChildren(); casier.scrollTop = 0; const lot = ++filePortraits, faire = [], o = ONGLETS.find((x) => x.id === onglet);
    const vign = (nomV, actif, fiche, opt, clic) => { const im = h('span.im'), b = h('button', { type: 'button', 'aria-pressed': String(actif), onclick: () => { clic(); [...b.parentElement.children].forEach((x) => x.setAttribute('aria-pressed', String(x === b))); } }, im, nomV); if (fiche) faire.push([im, fiche, opt]); return b; };
    if (o.type === 'styles') casier.append(h('div.vignettes.styles', {}, STYLES.map((s) => vign(tr(s.nom), false, { ...DEFAUT, ...s.a }, { cadre: 'entier' }, () => mettre({ ...DEFAUT, ...s.a }, 'boing')))));
    else for (const k of o.champs) {
      casier.append(h('h3', {}, tr(TITRES[k])));
      if (k === 'peau' || k.endsWith('C')) { const l = k === 'peau' ? PEAUX : TEINTES, p = h('div.pots', {}, l.map((c, i) => h('button', { type: 'button', 'aria-label': tr('Couleur {n}', { n: i + 1 }), 'aria-pressed': String(a[k] === i), style: { '--p': c === 'arc' ? 'conic-gradient(#EE3E32,#FFC31F,#5BD636,#1FC4E8,#8B42E3,#EE3E32)' : c }, onclick: () => { mettre({ [k]: i }, 'plop'); [...p.children].forEach((x, n) => x.setAttribute('aria-pressed', String(n === i))); } }))); casier.append(p); }
      else casier.append(h('div.vignettes', {}, OPTIONS[k].map((x) => vign(tr(x.nom), a[k] === x.id, k === 'humeur' ? null : { ...a, [k]: x.id, ...(['yeux', 'bouche', 'nez', 'visage', 'cheveux'].includes(k) ? { chapeau: 'aucun', lunettes: 'aucun' } : {}), ...(k === 'dos' ? { main: 'aucun' } : {}) }, { cadre: cadre[k], angle: k === 'dos' ? 2.6 : -0.22 }, () => { mettre({ [k]: x.id }); if (k === 'humeur') vitrine.perso.danser(2.4); }))));
      if (k === 'humeur') casier.querySelectorAll('.im').forEach((x) => x.remove());
    }
    // Les vignettes se dessinent une à une pour garder l'atelier fluide.
    const suite = () => { if (lot !== filePortraits || !faire.length || !casier.isConnected) return; const [im, f, opt] = faire.shift(); im.append(h('img', { src: portrait(f, { taille: 150, ...opt }), alt: '' })); setTimeout(suite, 16); }; setTimeout(suite, 60);
  }
  const valide = () => {
    const n = nettoieNom(nom.value); if (!n) { nom.focus(); nom.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 120, iterations: 3 }); jouer('couac'); avis(tr('Donne d’abord un nom à ton personnage.'), { icone: 'corps' }); return; }
    moi = { nom: n, avatar: a }; ecrire('moi', moi); enEdition = false; reveiller(); jouer('arrive'); inscrit = true; if (etat === 'ok') bonjour(); nettoyer(); cle = ''; if (v?.moi) { v.moi = { ...v.moi, ...moi }; rendre(); } else attente();
  };
  app.replaceChildren(haut({ carte: false }), h('div.atelier', {}, h('div.scene3d', {}, c3d, bouton(tr('Au hasard'), () => { a = auHasard(); mettre({}, 'boing'); if (onglet !== 'look') remplir(); }, { icone: 'de', classe: 'papier', son: null })), nom, onglets, casier, bouton(v?.moi ? tr('Garder ce look') : tr('Rejoindre la partie'), valide, { classe: 'gomme large', son: null })));
  $('.haut', app).prepend(h('h2.titre-page', { style: { 'margin-right': 'auto', 'font-size': '1.45rem' } }, tr('Ton personnage'))); $('.haut > span', app)?.remove();
  vitrine = new Vitrine(c3d); vitrine.montrer(a); vitrine.surTape = () => { jouer('boing'); vibrer(20); }; remplir();
}

// ---------- vues de jeu ----------
function nettoyer() { ardoise?.detruire(); ardoise = null; vitrine?.detruire(); vitrine = null; filePortraits++; enEdition = false; digital = null; ptsEl = null; }
function rendre() {
  const t = v.tour, k = [v.phase, t?.n, t?.genre, v.role, v.mode, v.phase === 'defi' && v.nTrouves !== undefined ? v.iMot : ''].join('/');
  if (k === cle) { maj(); return; }
  nettoyer(); cle = k; indicesVus = v.indices?.length || 0; document.querySelectorAll('dialog.feuillet').forEach((d) => d.fermer?.()); traitsRecus = v.phase === 'dessin' || v.phase === 'defi' ? traitsRecus : null;
  ({ salon, plateau, choix: v.role === 'artiste' ? cartes : plateau, dessin: v.role === 'artiste' ? dessin : public_, defi: v.role === 'artiste' ? dessin : public_, vote, resultat, podium })[v.phase]?.(); maj(); bandeau();
}
function maj() {
  if (v.phase === 'salon') { const g = $('.equipes-g'); if (g) g.replaceChildren(...boutonsEquipes()); const b = $('.haut .moi'); if (b) b.replaceWith(haut().firstChild); }
  if (v.role === 'artiste' && ['dessin', 'defi'].includes(v.phase)) {
    const p = !!v.sablier?.pause; if (ardoise) ardoise.bloque = p || etat !== 'ok'; const z = $('.toile'); if (z) { $('.voile.p', z)?.remove(); if (p) z.append(h('div.voile.p', {}, tr('Pause'))); }
    const c = $('.b-theme'); if (c && v.themeVisible) c.replaceWith(h('span.note-g', {}, tr('Catégorie annoncée')));
  }
  const tb = $('.taches-n'); if (tb) { tb.textContent = v.taches ? trn(v.taches, 'Encore {n} tache à lancer', 'Encore {n} taches à lancer') : tr('Plus d’encre ! Encourage ton équipe.'); document.querySelectorAll('.taches .btn').forEach((b) => { b.disabled = !v.taches; }); }
  const pr = $('.b-pret'); if (pr && v.pret) { pr.disabled = true; pr.querySelector('span:last-child').textContent = tr('On attend les autres…'); }
  document.querySelectorAll('.b-vote').forEach((b) => { b.disabled = v.monVote !== null && v.monVote !== undefined; if (+b.dataset.eq === v.monVote) b.querySelector('span:last-child').textContent = tr('Voté : {eq}', { eq: nomEq(v.monVote) }); });
  const zi = $('.indices-g'), n = v.indices?.length || 0; if (zi) zi.replaceChildren(...(v.indices || []).map((x) => h('li', {}, x)));
  if (n > indicesVus) { jouer('bravo'); if (v.role === 'artiste') { vibrer(30); avis(tr('Indice affiché : {indice}', { indice: v.indices[n - 1] }), { icone: 'indice', duree: 4 }); } } indicesVus = n;
  battre();
}
function temps() { digital = new Digital(); ptsEl = h('div.sab-points', {}, h('b'), h('span')); ptsEl.v = undefined; }
function battre() {
  if (!digital || !v?.sablier) return; const s = v.sablier, r = Math.max(0, s.pause ? s.reste : s.reste - (performance.now() - vRecue) / 1000); digital.montrer(r); digital.el.classList.toggle('presse', r <= 10); digital.el.classList.toggle('bientot', r <= 30);
  ptsEl.hidden = s.base === null; if (s.base !== null) { const n = pointsEnJeu(s.base, r, s.duree, s.indices); if (n !== ptsEl.v) { if (ptsEl.v !== undefined && n < ptsEl.v) { ptsEl.classList.remove('fond'); void ptsEl.offsetWidth; ptsEl.classList.add('fond'); } ptsEl.v = n; ptsEl.firstChild.textContent = n; ptsEl.lastChild.textContent = trn(n, 'point', 'points'); } }
  const c = Math.ceil(r); if (c !== tic) { tic = c; if (!s.pause && c <= 10 && c > 0 && v.role === 'artiste') { jouer(c % 2 ? 'tic' : 'tac'); if (c <= 5) vibrer(25); } }
}
setInterval(battre, 200);

const boutonsEquipes = () => v.equipes.map((q) => h('button.equipe-b', { type: 'button', style: styleEq(q.id), 'aria-pressed': String(q.id === v.moi.equipe), onclick: () => { if (q.id !== v.moi.equipe) { jouer('pop'); envoyer({ t: 'equipe', eq: q.id }); } } }, nomEquipe(q), h('small', {}, q.membres.map((m) => (m.moi ? tr('toi') : m.nom)).join(', ') || tr('Personne pour l’instant'))));
function salon() {
  const E = [['saut', tr('Sauter')], ['coucou', tr('Coucou')], ['danse', tr('Danser')], ['tourne', tr('Pirouette')], ['rire', tr('Rigoler')], ['surprise', tr('Sursauter')]];
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', {}, h('h2', {}, tr('Choisis ton équipe')), h('div.equipes-g'), bouton(tr('Modifier mon personnage'), () => editeur(), { classe: 'papier', icone: 'corps' })),
    h('section.carton', {}, h('h2', { style: { 'font-size': '1.5rem' } }, tr('Fais bouger ton personnage')), h('div.emotes', {}, E.map(([q, t]) => bouton(t, () => { envoyer({ t: 'emote', q }); vibrer(15); }, { classe: 'papier', son: 'boing' })))), h('p.note-g', {}, tr('La partie se lance depuis le grand écran.'))));
}
const consigne = () => { const t = v.tour, f = t.folie && FOLIES[t.folie]; return f && h('div.consigne', {}, ico(f.icone), tr(f.dessinateur)); };
function plateau() {
  const t = v.tour, art = v.role === 'artiste', defi = t.genre === 'defi' && DEFIS[t.defi];
  if (art) { jouer('defi'); vibrer([80, 60, 80, 60, 160]); }
  const ard = v.mode === 'ardoise', c = defi
    ? h('section.carton', {}, h('h2', {}, tr(defi.nom)), h('p', {}, tr((ard && defi.regleArdoise) || defi.regle)), art ? [h('p', {}, h('strong', {}, ard ? tr('Tu dessines pour ton équipe. Prends un marqueur !') : tr('Tu dessines pour ton équipe.'))), bouton(tr('Je suis prêt·e'), () => envoyer({ t: 'pret' }), { classe: 'gomme large b-pret', son: 'pop' })] : h('p', {}, defi.encre ? tr('Prépare tes taches d’encre : tu vas pouvoir en lancer trois.') : tr('Prépare-toi à crier tes réponses.')))
    : art ? h('section.carton', {}, h('img.gros', { src: portrait(moi.avatar, { taille: 420, cadre: 'entier', pose: { gA: 2.3, gP: 0.6, dA: 2.3, dP: 0.6 } }), alt: '' }), h('h2', {}, tr('C’est à toi de dessiner !')), t.folie && consigne(), h('p', {}, tr('Cache bien ton écran, puis retourne tes trois cartes.')), bouton(tr('Voir mes cartes'), () => { reveiller(); envoyer({ t: 'ouvrir' }); }, { classe: 'gomme large', son: 'carte' }))
      : h('section.carton', {}, h('h2', {}, tr(v.phase === 'choix' ? txt('{nom} choisit sa carte') : txt('Au tour de {nom}'), { nom: t.dessinateur })), t.folie && h('div.consigne', {}, ico(FOLIES[t.folie].icone), tr(FOLIES[t.folie].regle)), h('p', {}, v.role === 'devin' ? tr('C’est ton équipe qui joue. Regarde le grand écran et prépare-toi à deviner !') : tr('Une autre équipe joue. Profites-en pour semer la zizanie.')));
  app.replaceChildren(haut(), h('div.page', {}, c, !art && reactions(), classement()));
}
const classement = () => h('ol.rangs', {}, [...v.equipes].sort((a, b) => b.score - a.score).map((q) => h('li', { style: styleEq(q.id) }, nomEquipe(q), h('b', {}, q.score))));
function cartes() {
  let sel = null; const b = bouton(tr('Choisis une carte'), () => { if (sel === null) return; b.disabled = true; vibrer(60); envoyer({ t: 'choisir', i: sel }); }, { classe: 'gomme large', son: 'depart' }); b.disabled = true;
  const zone = h('div.cartes', {}, v.cartes.map((c, i) => { const n = NIVEAUX[c.niveau]; return h('button.carte', { type: 'button', 'aria-pressed': 'false', style: { '--c': n.couleur, '--e': n.encre, '--i': i }, onclick: (e) => { sel = i; jouer('carte'); vibrer(15); [...zone.children].forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); zone.classList.add('choisi'); b.disabled = false; b.querySelector('span:last-child').textContent = tr('Je prends cette carte'); } }, h('span.pts', {}, c.points, h('small', {}, tr('points')), h('small', {}, tr(n.nom))), h('span.txt', {}, cat(c.theme), h('b', {}, c.mot))); }));
  app.replaceChildren(haut(), h('div.page', {}, h('h2.titre-page', {}, tr('Ton choix sera définitif')), v.tour.folie && consigne(), zone, h('p.note-g', {}, tr('Le sablier démarre dès que tu valides. Plus c’est trouvé vite, plus ça rapporte.')), b));
}

// ---------- dessiner ----------
function dessin() {
  const t = v.tour, d = t.genre === 'defi' ? DEFIS[t.defi] : null, f = t.folie ? FOLIES[t.folie] : null, ard = v.mode === 'ardoise', rafale = d?.type === 'rafale', concours = d?.type === 'concours', regle = d ? d.gsm : f?.gsm, limite = ['troistraits', 'quatretraits'].includes(regle); temps(); tic = -1;
  let arme = 0; const trouve = (classe = '') => h('button.trouve', { type: 'button', class: classe, onclick: (e) => { const n = performance.now(); if (n - arme < 800) return; arme = n; vibrer([40, 30, 120]); jouer('bouton'); envoyer({ t: 'trouve' }); if (!rafale) { const b = e.currentTarget; b.disabled = true; setTimeout(() => { b.disabled = false; }, 1500); } } }, tr('Trouvé !'));
  const mot = h('div.mot-g', {}, h('b', {}, v.mot), v.theme && cat(v.theme), pastille('oeil', tr('Cacher ou montrer le mot'), () => mot.classList.toggle('cache'), 'plate'));
  const tete = h('div.ligne-temps', {}, digital.el, ptsEl, rafale && h('div.sab-points', {}, h('b', {}, v.nTrouves), trn(v.nTrouves, 'trouvé', 'trouvés')), rafale || concours ? h('span', { style: { 'margin-right': 'auto' } }) : null, boutonSon({ musique: false }), pastille('roue', tr('Réglages'), reglages));
  const abandon = !d && bouton(tr('Abandonner'), async () => { if (await confirmer(tr('Abandonner ce mot ?'), tr('Ton tour s’arrête et personne ne marque de points.'), tr('Abandonner'), tr('Continuer'))) envoyer({ t: 'abandon' }); }, { classe: 'discret' });
  const theme = !d && (v.themeVisible ? h('span.note-g', {}, tr('Catégorie annoncée')) : bouton(tr('Annoncer la catégorie'), () => envoyer({ t: 'theme' }), { classe: 'papier b-theme', icone: 'etiquette' }));
  const sous = !d && h('div.sous-actions', {}, theme, abandon);
  if (ard) {
    app.replaceChildren(h('div.dessin-g', {}, tete, mot, f && consigne(), h('div.page', {}, h('p.note-g', { style: { 'font-size': '1.15rem' } }, concours ? tr('Dessine au tableau. Le vote démarre à la fin du sablier.') : tr('Dessine au tableau et appuie dès que ton équipe a trouvé.')), !concours && trouve('geant')), rafale ? bouton(tr('Passer ce mot'), () => envoyer({ t: 'passer' }), { classe: 'papier large', icone: 'passer' }) : sous)); return;
  }
  const cv = h('canvas', { 'aria-label': tr('Zone de dessin') }), toile = h('div.toile', {}, cv, regle === 'aveugle' && h('div.voile.leger', {}, ico('oeil'), tr('Dessine à l’aveugle'), h('small', {}, tr('Ton doigt trace, mais toi, tu ne vois rien.'))));
  const presser = (g, b) => [...g.querySelectorAll('button[aria-pressed]')].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const couleurs = h('div.couleurs', {}, COULEURS.map((c, i) => h('button', { type: 'button', 'aria-label': tr('Couleur {n}', { n: i + 1 }), 'aria-pressed': String(!i), style: { '--p': c }, onclick: (e) => { ardoise.couleur = c; gommer(false); presser(couleurs, e.currentTarget); jouer('clic'); } })));
  const tailles = h('div.tailles', {}, TAILLES.map((x, i) => h('button', { type: 'button', 'aria-label': [tr('Trait fin'), tr('Trait moyen'), tr('Trait épais')][i], 'aria-pressed': String(!i), onclick: (e) => { ardoise.taille = x; presser(tailles, e.currentTarget); jouer('clic'); } }, h('i', { style: { '--t': `${0.35 + i * 0.4}rem` } }))));
  const g = h('button.outil', { type: 'button', 'aria-label': tr('Gomme'), 'aria-pressed': 'false', onclick: () => { gommer(!ardoise.gomme); jouer('clic'); } }, ico('gomme')), gommer = (o) => { ardoise.gomme = o; g.setAttribute('aria-pressed', String(o)); };
  const traits = limite && h('p.note-g', { style: { width: '100%' } }), outils = h('div.outils', {}, regle === 'disco' ? h('p.note-g', { style: { width: '100%' } }, tr('Le trait change de couleur tout seul.')) : couleurs, regle !== 'rouleau' && tailles, !limite && [g, h('button.outil', { type: 'button', 'aria-label': tr('Annuler le dernier trait'), onclick: () => { ardoise.annuler(); jouer('plop'); } }, ico('annuler')), h('button.outil', { type: 'button', 'aria-label': tr('Tout effacer'), onclick: () => { ardoise.effacer(); jouer('gomme'); } }, ico('corbeille'))], traits);
  app.replaceChildren(h('div.dessin-g', {}, tete, mot, (f || d?.gsm) && h('div.consigne', {}, ico((f || d).icone), f ? tr(f.dessinateur) : regle === 'aveugle' ? tr('Tu dessines sans voir ton trait.') : tr('Quatre traits maximum, choisis-les bien.')), h('div.toile-boite', {}, toile), outils,
    concours ? h('p.note-g', {}, tr('Fais-toi plaisir : le vote démarre à la fin du sablier.')) : rafale ? h('div.deux-b', {}, bouton(tr('Passer'), () => envoyer({ t: 'passer' }), { classe: 'papier' }), trouve()) : trouve(), sous));
  ardoise = new Ardoise(cv, { regle, envoyer: (o) => lien?.envoyer({ t: 'd', o }), surLimite: (n) => { if (!traits) return; traits.textContent = n > 0 ? trn(n, 'Il te reste {n} trait.', 'Il te reste {n} traits.') : tr('Plus de trait ! À ton équipe de jouer.'); if (n <= 0) vibrer(40); } });
  if (limite) ardoise.surLimite(ardoise.max); if (traitsRecus) { ardoise.reprendre(traitsRecus); traitsRecus = null; }
}

// ---------- regarder, réagir, lancer des taches, voter ----------
const reactions = () => h('div.reacs', {}, REACTIONS.map((r) => h('button', { type: 'button', 'aria-label': `${tr('Réaction')} ${r.e}`, onclick: () => { lien?.envoyer({ t: 'reac', id: r.id }); jouer(SON_REACTION[r.id]); vibrer(12); } }, r.e)));
function public_() {
  const t = v.tour, d = t.genre === 'defi' && DEFIS[t.defi]; temps(); const concours = d && d.type === 'concours';
  const titre = d ? (concours ? tr('Admire les artistes') : tr('Regarde le dessin de ton équipe')) : v.role === 'devin' ? tr('Devine à voix haute !') : tr('{nom} dessine', { nom: t.dessinateur });
  const texte = d ? (concours ? v.mot : tr('Crie ta réponse dès que tu sais. La première équipe qui trouve gagne.')) : v.role === 'devin' ? tr('Tous les yeux sur le grand écran. Dis tout ce qui te passe par la tête.') : tr('Ce n’est pas ton tour : chut, mais tu peux réagir.');
  app.replaceChildren(haut(), h('div.page', {}, h('div.temps-g', {}, digital.el, ptsEl), h('section.carton', {}, h('h2', {}, titre), h('p', {}, d?.type === 'rafale' ? tr('Un maximum de mots en 75 secondes. Crie tes réponses !') : texte), h('ol.indices-g')),
    d?.encre && h('section.carton', {}, h('h2', { style: { 'font-size': '1.5rem' } }, tr('Lance une tache')), h('p.taches-n'), h('div.taches', {}, v.adversaires.map((eq) => bouton(tr('Sur {eq}', { eq: nomEq(eq) }), () => { envoyer({ t: 'tache', eq }); vibrer(40); }, { classe: 'equipe', style: `--c:${EQUIPES[eq].couleur};--ff:${EQUIPES[eq].fonce};--e:${EQUIPES[eq].encre}`, icone: 'tache', son: 'splash' })))), reactions()));
}
function vote() {
  jouer('suspense'); vibrer([60, 40, 60]);
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', {}, h('h2', {}, tr('Ton dessin préféré ?')), h('p', {}, v.mot), h('div.taches', {}, v.adversaires.map((eq) => bouton(nomEq(eq), () => { envoyer({ t: 'vote', eq }); vibrer(40); }, { classe: 'equipe b-vote', style: `--c:${EQUIPES[eq].couleur};--ff:${EQUIPES[eq].fonce};--e:${EQUIPES[eq].encre}`, 'data-eq': eq, icone: 'coche', son: 'pop' }))), h('p', {}, h('small', {}, tr('On ne vote pas pour sa propre équipe.'))))));
}
function resultat() {
  const r = v.resultat, moiEq = v.moi.equipe, gain = r.gains?.[moiEq] || 0, art = v.role === 'artiste'; if (gain) { jouer('youpi'); vibrer([60, 40, 60, 40, 200]); }
  const titre = r.genre === 'rafale' ? tr('Fin de la rafale') : r.genre === 'concours' ? tr('Le public a parlé') : r.gagnante === null ? tr({ temps: txt('Temps écoulé'), abandon: txt('Mine cassée'), passe: txt('Tour passé') }[r.genre]) : r.gagnante === moiEq ? tr('Bien joué !') : tr('{eq} marquent', { eq: nomEq(r.gagnante) });
  const g = r.gagnante !== null && r.gagnante !== undefined ? r.gagnante : null, total = g !== null ? r.gains?.[g] || 0 : 0;
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', { class: g !== null ? 'moi' : '', style: g !== null ? styleEq(g) : {} }, h('h2', {}, titre), v.mot && h('div.mot-fin', {}, v.mot), (gain || total) > 0 && h('div.plus-pts', {}, `+${gain || total}`), r.details?.length > 0 && h('div.add', {}, r.details.map((x) => h('span', {}, h('b', {}, x.pts < 0 ? `−${-x.pts}` : x.pts), ` ${enPhrase(tr(x.quoi))}`)))),
    art && bouton(tr('Continuer'), () => envoyer({ t: 'suite' }), { classe: 'gomme large' }), v.peutAnnuler && bouton(tr('Oups, ce n’était pas trouvé'), () => envoyer({ t: 'annuler' }), { classe: 'papier', icone: 'annuler' }), !art && reactions()));
}
function podium() {
  const moiR = v.podium.find((c) => c.equipe === v.moi.equipe); jouer(moiR?.rang === 1 ? 'youpi' : 'bravo');
  app.replaceChildren(haut(), h('div.page.haute', {}, h('section.carton.moi', { style: styleEq(v.moi.equipe) }, h('img.gros', { src: portrait(moi.avatar, { taille: 420, cadre: 'entier', pose: { gA: 2.5, gP: 0.5, dA: 2.5, dP: 0.5 } }), alt: '' }), h('h2', {}, moiR?.rang === 1 ? tr('Victoire !') : tr('{n}e place', { n: moiR?.rang, ord: { 2: 'nd', 3: 'rd' }[moiR?.rang] || 'th' })), (v.prix || []).map((p) => h('p', {}, h('strong', {}, tr(PRIX[p.id].titre)), h('br'), trn(p.n, PRIX[p.id].un, PRIX[p.id].plus)))),
    h('ol.rangs', {}, v.podium.map((c) => h('li', { style: styleEq(c.equipe) }, h('b', {}, c.rang), nomEq(c.equipe), h('b', {}, c.score)))), reactions(), h('p.note-g', {}, tr('Pour rejouer, ça se passe sur le grand écran.'))));
}

// ---------- démarrage ----------
let veille = null; const garder = async () => { try { veille = await navigator.wakeLock?.request('screen'); } catch { /* refusé */ } };
addEventListener('pointerdown', () => { reveiller(); if (!veille || veille.released) garder(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') garder(); });
addEventListener('hashchange', () => { const c = location.hash.slice(1).toUpperCase(); if (/^[A-Z]{5}$/.test(c) && c !== code) ouvrir(c); });
document.title = `${tr('Mon GSM')}, ${NOM_DU_JEU}`; document.fonts?.load('40px Bagel').catch(() => {});
const h0 = location.hash.slice(1).toUpperCase(); if (/^[A-Z]{5}$/.test(h0)) ouvrir(h0); else accueil();
if (LOCAL) window.gsm = { get v() { return v; }, envoyer, get ardoise() { return ardoise; } };
