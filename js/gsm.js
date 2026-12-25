// Le GSM : rejoindre, créer son personnage, choisir sa carte, dessiner, réagir.
import { EQUIPES, NIVEAUX, FOLIES, DEFIS, REACTIONS, bonusVitesse, NOM_DU_JEU } from './config.js';
import { Liaison, LOCAL } from './reseau.js';
import { Ardoise, COULEURS, TAILLES } from './croquis.js';
import { nettoieNom, themeDe } from './partie.js';
import { Vitrine, portrait } from './avatar/studio.js';
import { ONGLETS, TITRES, OPTIONS, PEAUX, TEINTES, STYLES, DEFAUT, auHasard, valider } from './avatar/catalogue.js';
import { h, $, ico, bouton, pastille, feuillet, confirmer, avis, Digital, pluriel } from './ui.js';
import { boutonSon } from './reglages.js';
import { jouer, reveiller, SON_REACTION } from './son.js';

const app = $('#app'), params = new URLSearchParams(location.search), NS = params.get('moi') ? `${params.get('moi').replace(/\W/g, '')}-` : '';
const lire = (k) => { try { return JSON.parse(localStorage.getItem(`cg-${NS}${k}`)); } catch { return null; } };
const ecrire = (k, v) => { try { localStorage.setItem(`cg-${NS}${k}`, JSON.stringify(v)); } catch { /* navigation privée */ } };
let pid = lire('pid'); if (!/^[a-z0-9]{8,24}$/.test(pid || '')) { pid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => (x % 36).toString(36)).join(''); ecrire('pid', pid); }

let moi = lire('moi') || { nom: '', avatar: null }; moi.avatar = moi.avatar ? valider(moi.avatar) : { ...DEFAUT, ...STYLES[Math.floor(Math.random() * STYLES.length)].a };
let code = null, lien = null, etat = 'connexion', v = null, cle = '', vRecue = 0, ardoise = null, vitrine = null, traitsRecus = null, inscrit = false, digital = null, ptsEl = null, tic = -1, enEdition = false;

const styleEq = (id) => ({ '--c': EQUIPES[id].couleur, '--f': EQUIPES[id].fonce, '--ff': EQUIPES[id].fonce, '--e': EQUIPES[id].encre });
const nomEq = (id) => v.equipes.find((q) => q.id === id)?.nom || '';
const envoyer = (m) => { if (!lien?.envoyer(m)) avis('Pas de connexion pour le moment.', { icone: 'gsm' }); };
const vibrer = (p) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p); } catch { /* */ } };
const cat = (id) => { const t = themeDe(id); return t && h('span.cat', {}, ico(t.icone), t.nom); };

// ---------- barre du haut ----------
function haut({ carte = true } = {}) {
  const eq = v?.moi?.equipe;
  return h('header.haut', {}, carte ? h('div.moi', { style: v?.moi ? styleEq(eq) : {} }, h('img', { src: portrait(moi.avatar, { taille: 160 }), alt: '' }), h('span', {}, moi.nom, v?.moi && h('small', {}, nomEq(eq)))) : h('span', { style: { 'margin-right': 'auto' } }), boutonSon({ musique: false }), pastille('roue', 'Réglages', reglages));
}
function reglages() {
  let f; const puis = (fn) => () => { f.fermer(); setTimeout(fn, 180); }, occupe = v && ['dessin', 'defi'].includes(v.phase) && v.role === 'artiste';
  f = feuillet('Réglages', [
    inscrit && !occupe && bouton('Modifier mon personnage', puis(() => editeur()), { icone: 'corps', classe: 'papier' }),
    bouton('Comment on joue', puis(regles), { icone: 'aide', classe: 'papier' }),
    lien && bouton('Relancer la connexion', () => { lien.relancer(); avis('Nouvelle tentative de connexion…', { icone: 'gsm' }); f.fermer(); }, { icone: 'gsm', classe: 'papier' }),
    lien && bouton('Quitter la partie', puis(async () => { if (await confirmer('Quitter la partie ?', 'Tu pourras revenir en scannant à nouveau le code.', 'Quitter')) quitter(); }), { icone: 'sortie', classe: 'papier' }),
  ].filter(Boolean), { classe: 'petit' });
}
const regles = () => feuillet('Comment on joue', h('div.ligne', {}, [
  ['corps', 'Chacun crée son personnage et choisit son équipe.'], ['crayon', 'À ton tour, choisis une carte parmi trois, puis dessine pour ton équipe. Ni lettres, ni chiffres, ni paroles.'],
  ['coche', 'Dès que ton équipe a trouvé, appuie sur le gros bouton rouge.'], ['sablier', 'Un mot facile vaut 2 points, un moyen 3, un difficile 5. Trouvé vite, il rapporte jusqu’à 3 points de plus.'],
  ['epees', 'Cases roses : une contrainte loufoque. Cases rouges : toutes les équipes dessinent en même temps.'],
].map(([i, t]) => h('p', { style: { display: 'flex', gap: '.7rem', 'align-items': 'center' } }, ico(i), h('span', {}, t)))), { classe: 'petit' });

// ---------- rejoindre ----------
function accueil(message = '') {
  nettoyer(); v = null; cle = 'accueil';
  const i = h('input.code-saisie', { maxlength: 5, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Code de la partie', placeholder: '•••••', oninput: () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ''); b.disabled = i.value.length !== 5; }, onkeydown: (e) => { if (e.key === 'Enter' && !b.disabled) b.click(); } });
  const b = bouton('Entrer', () => { reveiller(); ouvrir(i.value); }, { classe: 'gomme large' }); b.disabled = true;
  app.replaceChildren(haut({ carte: false }), h('div.page', {}, h('h1.titre-gsm', {}, NOM_DU_JEU), h('section.carton', {}, h('h2', {}, 'Rejoins la partie'), h('p', {}, 'Scanne le code QR du grand écran avec l’appareil photo, ou tape les cinq lettres affichées en dessous.'), i, h('p.erreur', { role: 'alert' }, message), b)));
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
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', {}, h('img.gros', { src: portrait('crayon', { taille: 420, cadre: 'entier' }), alt: '' }), h('h2', {}, lent ? 'Je ne trouve pas la partie' : 'Connexion…'), h('p', {}, lent ? `Vérifie que le grand écran affiche bien le code ${code} et que ton GSM a Internet. Je continue d’essayer.` : `Je cherche la partie ${code}.`), lent && bouton('Changer de code', quitter, { classe: 'papier' }))));
}
function bandeau() { $('.perdu')?.remove(); if (etat !== 'ok' && inscrit && v) $('.haut, .ligne-temps')?.after(h('div.perdu', { role: 'status' }, ico('roue'), 'Connexion perdue, je la rétablis…')); if (ardoise) ardoise.bloque = etat !== 'ok' || !!v?.sablier?.pause; }

function recevoir(m) {
  if (m.t === 'refus') {
    const t = { complet: 'La partie est complète : douze joueurs, c’est le maximum.', finie: 'Cette partie est terminée.', retire: 'Tu as été retiré·e de la partie.' }[m.raison] || 'Impossible de rejoindre cette partie.';
    inscrit = false; ecrire('partie', null); lien?.fermer(); lien = null; accueil(t); return;
  }
  if (m.t === 'vue') { v = m.v; vRecue = performance.now(); if (v.moi && inscrit) { ecrire('partie', { code, date: Date.now() }); if (!enEdition) rendre(); } return; }
  if (m.t === 'dessin') {
    // Le grand écran a rechargé et perdu le dessin : on le lui renvoie.
    if (!m.traits) { if (ardoise && !ardoise.croquis.vide()) for (const x of ardoise.croquis.copie()) { const o = [['b', x.id, x.c, x.w, x.p[0], x.p[1]]]; for (let i = 2; i < x.p.length; i += 200) o.push(['m', x.id, ...x.p.slice(i, i + 200)]); lien.envoyer({ t: 'd', o }); } }
    else if (ardoise) ardoise.reprendre(m.traits); else traitsRecus = m.traits; return;
  }
  if (m.t === 'd') ardoise?.recevoir(m.o);
}

// ---------- atelier du personnage ----------
let filePortraits = 0;
function editeur() {
  nettoyer(); enEdition = true; cle = 'editeur'; let onglet = 'look', a = { ...moi.avatar }; const c3d = h('canvas', { 'aria-label': 'Ton personnage. Fais glisser pour le tourner, touche-le pour le surprendre.' });
  const nom = h('input.nom-perso', { value: moi.nom, maxlength: 14, placeholder: 'Son nom ?', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Nom de ton personnage', onkeydown: (e) => { if (e.key === 'Enter') nom.blur(); } });
  const casier = h('div.casier', { role: 'tabpanel' }), onglets = h('div.onglets', { role: 'tablist' }, ONGLETS.map((o) => h('button', { type: 'button', role: 'tab', 'data-o': o.id, onclick: (e) => { onglet = o.id; jouer('carte'); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); remplir(); } }, o.nom)));
  const mettre = (modif, son = 'pop') => { a = valider({ ...a, ...modif }); vitrine.montrer(a); jouer(son); vibrer(12); };
  const cadre = { yeux: 'tete', bouche: 'tete', nez: 'tete', visage: 'tete', cheveux: 'tete', chapeau: 'buste', lunettes: 'tete', tenue: 'entier', cou: 'buste', main: 'entier', dos: 'entier', pieds: 'entier', forme: 'entier', motif: 'buste' };
  function remplir() {
    [...onglets.children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.o === onglet))); casier.replaceChildren(); casier.scrollTop = 0; const lot = ++filePortraits, faire = [], o = ONGLETS.find((x) => x.id === onglet);
    const vign = (nomV, actif, fiche, opt, clic) => { const im = h('span.im'), b = h('button', { type: 'button', 'aria-pressed': String(actif), onclick: () => { clic(); [...b.parentElement.children].forEach((x) => x.setAttribute('aria-pressed', String(x === b))); } }, im, nomV); if (fiche) faire.push([im, fiche, opt]); return b; };
    if (o.type === 'styles') casier.append(h('div.vignettes.styles', {}, STYLES.map((s) => vign(s.nom, false, { ...DEFAUT, ...s.a }, { cadre: 'entier' }, () => mettre({ ...DEFAUT, ...s.a }, 'boing')))));
    else for (const k of o.champs) {
      casier.append(h('h3', {}, TITRES[k]));
      if (k === 'peau' || k.endsWith('C')) { const l = k === 'peau' ? PEAUX : TEINTES, p = h('div.pots', {}, l.map((c, i) => h('button', { type: 'button', 'aria-label': `Couleur ${i + 1}`, 'aria-pressed': String(a[k] === i), style: { '--p': c === 'arc' ? 'conic-gradient(#EE3E32,#FFC31F,#5BD636,#1FC4E8,#8B42E3,#EE3E32)' : c }, onclick: () => { mettre({ [k]: i }, 'plop'); [...p.children].forEach((x, n) => x.setAttribute('aria-pressed', String(n === i))); } }))); casier.append(p); }
      else casier.append(h('div.vignettes', {}, OPTIONS[k].map((x) => vign(x.nom, a[k] === x.id, k === 'humeur' ? null : { ...a, [k]: x.id, ...(['yeux', 'bouche', 'nez', 'visage', 'cheveux'].includes(k) ? { chapeau: 'aucun', lunettes: 'aucun' } : {}), ...(k === 'dos' ? { main: 'aucun' } : {}) }, { cadre: cadre[k], angle: k === 'dos' ? 2.6 : -0.22 }, () => { mettre({ [k]: x.id }); if (k === 'humeur') vitrine.perso.danser(2.4); }))));
      if (k === 'humeur') casier.querySelectorAll('.im').forEach((x) => x.remove());
    }
    // Les vignettes se dessinent une à une pour garder l'atelier fluide.
    const suite = () => { if (lot !== filePortraits || !faire.length || !casier.isConnected) return; const [im, f, opt] = faire.shift(); im.append(h('img', { src: portrait(f, { taille: 150, ...opt }), alt: '' })); setTimeout(suite, 16); }; setTimeout(suite, 60);
  }
  const valide = () => {
    const n = nettoieNom(nom.value); if (!n) { nom.focus(); nom.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 120, iterations: 3 }); jouer('couac'); avis('Donne d’abord un nom à ton personnage.', { icone: 'corps' }); return; }
    moi = { nom: n, avatar: a }; ecrire('moi', moi); enEdition = false; reveiller(); jouer('arrive'); inscrit = true; if (etat === 'ok') bonjour(); nettoyer(); cle = ''; if (v?.moi) { v.moi = { ...v.moi, ...moi }; rendre(); } else attente();
  };
  app.replaceChildren(haut({ carte: false }), h('div.atelier', {}, h('div.scene3d', {}, c3d, bouton('Au hasard', () => { a = auHasard(); mettre({}, 'boing'); if (onglet !== 'look') remplir(); }, { icone: 'de', classe: 'papier', son: null })), nom, onglets, casier, bouton(v?.moi ? 'Garder ce look' : 'Rejoindre la partie', valide, { classe: 'gomme large', son: null })));
  $('.haut', app).prepend(h('h2.titre-page', { style: { 'margin-right': 'auto', 'font-size': '1.45rem' } }, 'Ton personnage')); $('.haut > span', app)?.remove();
  vitrine = new Vitrine(c3d); vitrine.montrer(a); vitrine.surTape = () => { jouer('boing'); vibrer(20); }; remplir();
}

// ---------- vues de jeu ----------
function nettoyer() { ardoise?.detruire(); ardoise = null; vitrine?.detruire(); vitrine = null; filePortraits++; enEdition = false; digital = null; ptsEl = null; }
function rendre() {
  const t = v.tour, k = [v.phase, t?.n, t?.genre, v.role, v.mode, v.phase === 'defi' && v.nTrouves !== undefined ? v.iMot : ''].join('/');
  if (k === cle) { maj(); return; }
  nettoyer(); cle = k; document.querySelectorAll('dialog.feuillet').forEach((d) => d.fermer?.()); traitsRecus = v.phase === 'dessin' || v.phase === 'defi' ? traitsRecus : null;
  ({ salon, plateau, choix: v.role === 'artiste' ? cartes : plateau, dessin: v.role === 'artiste' ? dessin : public_, defi: v.role === 'artiste' ? dessin : public_, vote, resultat, podium })[v.phase]?.(); maj(); bandeau();
}
function maj() {
  if (v.phase === 'salon') { const g = $('.equipes-g'); if (g) g.replaceChildren(...boutonsEquipes()); const b = $('.haut .moi'); if (b) b.replaceWith(haut().firstChild); }
  if (v.role === 'artiste' && ['dessin', 'defi'].includes(v.phase)) {
    const p = !!v.sablier?.pause; if (ardoise) ardoise.bloque = p || etat !== 'ok'; const z = $('.toile'); if (z) { $('.voile.p', z)?.remove(); if (p) z.append(h('div.voile.p', {}, 'Pause')); }
    const c = $('.b-theme'); if (c && v.themeVisible) c.replaceWith(h('span.note-g', {}, 'Catégorie annoncée'));
  }
  const tb = $('.taches-n'); if (tb) { tb.textContent = v.taches ? `Encore ${pluriel(v.taches, 'tache')} à lancer` : 'Plus d’encre ! Encourage ton équipe.'; document.querySelectorAll('.taches .btn').forEach((b) => { b.disabled = !v.taches; }); }
  const pr = $('.b-pret'); if (pr && v.pret) { pr.disabled = true; pr.querySelector('span:last-child').textContent = 'On attend les autres…'; }
  document.querySelectorAll('.b-vote').forEach((b) => { b.disabled = v.monVote !== null && v.monVote !== undefined; if (+b.dataset.eq === v.monVote) b.querySelector('span:last-child').textContent = `Voté : ${nomEq(v.monVote)}`; });
  battre();
}
function temps() { digital = new Digital(); ptsEl = h('div.sab-points', {}, h('b'), h('span')); ptsEl.v = undefined; }
function battre() {
  if (!digital || !v?.sablier) return; const s = v.sablier, r = Math.max(0, s.pause ? s.reste : s.reste - (performance.now() - vRecue) / 1000); digital.montrer(r); digital.el.classList.toggle('presse', r <= 10); digital.el.classList.toggle('bientot', r <= 30);
  ptsEl.hidden = s.base === null; if (s.base !== null) { const n = s.base + bonusVitesse(r, s.duree); if (n !== ptsEl.v) { if (ptsEl.v !== undefined && n < ptsEl.v) { ptsEl.classList.remove('fond'); void ptsEl.offsetWidth; ptsEl.classList.add('fond'); } ptsEl.v = n; ptsEl.firstChild.textContent = n; ptsEl.lastChild.textContent = n > 1 ? 'points' : 'point'; } }
  const c = Math.ceil(r); if (c !== tic) { tic = c; if (!s.pause && c <= 10 && c > 0 && v.role === 'artiste') { jouer(c % 2 ? 'tic' : 'tac'); if (c <= 5) vibrer(25); } }
}
setInterval(battre, 200);

const boutonsEquipes = () => v.equipes.map((q) => h('button.equipe-b', { type: 'button', style: styleEq(q.id), 'aria-pressed': String(q.id === v.moi.equipe), onclick: () => { if (q.id !== v.moi.equipe) { jouer('pop'); envoyer({ t: 'equipe', eq: q.id }); } } }, q.nom, h('small', {}, q.membres.map((m) => (m.moi ? 'toi' : m.nom)).join(', ') || 'Personne pour l’instant')));
function salon() {
  const E = [['saut', 'Sauter'], ['coucou', 'Coucou'], ['danse', 'Danser'], ['tourne', 'Pirouette'], ['rire', 'Rigoler'], ['surprise', 'Sursauter']];
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', {}, h('h2', {}, 'Choisis ton équipe'), h('div.equipes-g'), bouton('Modifier mon personnage', () => editeur(), { classe: 'papier', icone: 'corps' })),
    h('section.carton', {}, h('h2', { style: { 'font-size': '1.5rem' } }, 'Fais bouger ton personnage'), h('div.emotes', {}, E.map(([q, t]) => bouton(t, () => { envoyer({ t: 'emote', q }); vibrer(15); }, { classe: 'papier', son: 'boing' })))), h('p.note-g', {}, 'La partie se lance depuis le grand écran.')));
}
const consigne = () => { const t = v.tour, f = t.folie && FOLIES[t.folie]; return f && h('div.consigne', {}, ico(f.icone), f.dessinateur); };
function plateau() {
  const t = v.tour, art = v.role === 'artiste', defi = t.genre === 'defi' && DEFIS[t.defi];
  if (art) { jouer('defi'); vibrer([80, 60, 80, 60, 160]); }
  const ard = v.mode === 'ardoise', c = defi
    ? h('section.carton', {}, h('h2', {}, defi.nom), h('p', {}, (ard && defi.regleArdoise) || defi.regle), art ? [h('p', {}, h('strong', {}, ard ? 'Tu dessines pour ton équipe. Prends un marqueur !' : 'Tu dessines pour ton équipe.')), bouton('Je suis prêt·e', () => envoyer({ t: 'pret' }), { classe: 'gomme large b-pret', son: 'pop' })] : h('p', {}, defi.encre ? 'Prépare tes taches d’encre : tu vas pouvoir en lancer trois.' : 'Prépare-toi à crier tes réponses.'))
    : art ? h('section.carton', {}, h('img.gros', { src: portrait(moi.avatar, { taille: 420, cadre: 'entier', pose: { gA: 2.3, gP: 0.6, dA: 2.3, dP: 0.6 } }), alt: '' }), h('h2', {}, 'C’est à toi de dessiner !'), t.folie && consigne(), h('p', {}, 'Cache bien ton écran, puis retourne tes trois cartes.'), bouton('Voir mes cartes', () => { reveiller(); envoyer({ t: 'ouvrir' }); }, { classe: 'gomme large', son: 'carte' }))
      : h('section.carton', {}, h('h2', {}, v.phase === 'choix' ? `${t.dessinateur} choisit sa carte` : `Au tour de ${t.dessinateur}`), t.folie && h('div.consigne', {}, ico(FOLIES[t.folie].icone), FOLIES[t.folie].regle), h('p', {}, v.role === 'devin' ? 'C’est ton équipe qui joue. Regarde le grand écran et prépare-toi à deviner !' : 'Une autre équipe joue. Profites-en pour semer la zizanie.'));
  app.replaceChildren(haut(), h('div.page', {}, c, !art && reactions(), classement()));
}
const classement = () => h('ol.rangs', {}, [...v.equipes].sort((a, b) => b.score - a.score).map((q) => h('li', { style: styleEq(q.id) }, q.nom, h('b', {}, q.score))));
function cartes() {
  let sel = null; const b = bouton('Choisis une carte', () => { if (sel === null) return; b.disabled = true; vibrer(60); envoyer({ t: 'choisir', i: sel }); }, { classe: 'gomme large', son: 'depart' }); b.disabled = true;
  const zone = h('div.cartes', {}, v.cartes.map((c, i) => { const n = NIVEAUX[c.niveau]; return h('button.carte', { type: 'button', 'aria-pressed': 'false', style: { '--c': n.couleur, '--e': n.encre, '--i': i }, onclick: (e) => { sel = i; jouer('carte'); vibrer(15); [...zone.children].forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); zone.classList.add('choisi'); b.disabled = false; b.querySelector('span:last-child').textContent = 'Je prends cette carte'; } }, h('span.pts', {}, c.points, h('small', {}, 'points'), h('small', {}, n.nom)), h('span.txt', {}, cat(c.theme), h('b', {}, c.mot))); }));
  app.replaceChildren(haut(), h('div.page', {}, h('h2.titre-page', {}, 'Ton choix sera définitif'), v.tour.folie && consigne(), zone, h('p.note-g', {}, 'Le sablier démarre dès que tu valides. Plus c’est trouvé vite, plus ça rapporte.'), b));
}

// ---------- dessiner ----------
function dessin() {
  const t = v.tour, d = t.genre === 'defi' ? DEFIS[t.defi] : null, f = t.folie ? FOLIES[t.folie] : null, ard = v.mode === 'ardoise', rafale = d?.type === 'rafale', concours = d?.type === 'concours', regle = d ? d.gsm : f?.gsm, limite = ['troistraits', 'quatretraits'].includes(regle); temps(); tic = -1;
  let arme = 0; const trouve = (classe = '') => h('button.trouve', { type: 'button', class: classe, onclick: (e) => { const n = performance.now(); if (n - arme < 800) return; arme = n; vibrer([40, 30, 120]); jouer('bouton'); envoyer({ t: 'trouve' }); if (!rafale) { const b = e.currentTarget; b.disabled = true; setTimeout(() => { b.disabled = false; }, 1500); } } }, 'Trouvé !');
  const mot = h('div.mot-g', {}, h('b', {}, v.mot), v.theme && cat(v.theme), pastille('oeil', 'Cacher ou montrer le mot', () => mot.classList.toggle('cache'), 'plate'));
  const tete = h('div.ligne-temps', {}, digital.el, ptsEl, rafale && h('div.sab-points', {}, h('b', {}, v.nTrouves), v.nTrouves > 1 ? 'trouvés' : 'trouvé'), rafale || concours ? h('span', { style: { 'margin-right': 'auto' } }) : null, boutonSon({ musique: false }), pastille('roue', 'Réglages', reglages));
  const abandon = !d && bouton('Abandonner', async () => { if (await confirmer('Abandonner ce mot ?', 'Ton tour s’arrête et personne ne marque de points.', 'Abandonner', 'Continuer')) envoyer({ t: 'abandon' }); }, { classe: 'discret' });
  const theme = !d && (v.themeVisible ? h('span.note-g', {}, 'Catégorie annoncée') : bouton('Annoncer la catégorie', () => envoyer({ t: 'theme' }), { classe: 'papier b-theme', icone: 'etiquette' }));
  const sous = !d && h('div.sous-actions', {}, theme, abandon);
  if (ard) {
    app.replaceChildren(h('div.dessin-g', {}, tete, mot, f && consigne(), h('div.page', {}, h('p.note-g', { style: { 'font-size': '1.15rem' } }, concours ? 'Dessine au tableau. Le vote démarre à la fin du sablier.' : 'Dessine au tableau et appuie dès que ton équipe a trouvé.'), !concours && trouve('geant')), rafale ? bouton('Passer ce mot', () => envoyer({ t: 'passer' }), { classe: 'papier large', icone: 'passer' }) : sous)); return;
  }
  const cv = h('canvas', { 'aria-label': 'Zone de dessin' }), toile = h('div.toile', {}, cv, regle === 'aveugle' && h('div.voile.leger', {}, ico('oeil'), 'Dessine à l’aveugle', h('small', {}, 'Ton doigt trace, mais toi, tu ne vois rien.')));
  const presser = (g, b) => [...g.querySelectorAll('button[aria-pressed]')].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const couleurs = h('div.couleurs', {}, COULEURS.map((c, i) => h('button', { type: 'button', 'aria-label': `Couleur ${i + 1}`, 'aria-pressed': String(!i), style: { '--p': c }, onclick: (e) => { ardoise.couleur = c; gommer(false); presser(couleurs, e.currentTarget); jouer('clic'); } })));
  const tailles = h('div.tailles', {}, TAILLES.map((x, i) => h('button', { type: 'button', 'aria-label': ['Trait fin', 'Trait moyen', 'Trait épais'][i], 'aria-pressed': String(!i), onclick: (e) => { ardoise.taille = x; presser(tailles, e.currentTarget); jouer('clic'); } }, h('i', { style: { '--t': `${0.35 + i * 0.4}rem` } }))));
  const g = h('button.outil', { type: 'button', 'aria-label': 'Gomme', 'aria-pressed': 'false', onclick: () => { gommer(!ardoise.gomme); jouer('clic'); } }, ico('gomme')), gommer = (o) => { ardoise.gomme = o; g.setAttribute('aria-pressed', String(o)); };
  const traits = limite && h('p.note-g', { style: { width: '100%' } }), outils = h('div.outils', {}, regle === 'disco' ? h('p.note-g', { style: { width: '100%' } }, 'Le trait change de couleur tout seul.') : couleurs, regle !== 'rouleau' && tailles, !limite && [g, h('button.outil', { type: 'button', 'aria-label': 'Annuler le dernier trait', onclick: () => { ardoise.annuler(); jouer('plop'); } }, ico('annuler')), h('button.outil', { type: 'button', 'aria-label': 'Tout effacer', onclick: () => { ardoise.effacer(); jouer('gomme'); } }, ico('corbeille'))], traits);
  app.replaceChildren(h('div.dessin-g', {}, tete, mot, (f || d?.gsm) && h('div.consigne', {}, ico((f || d).icone), f ? f.dessinateur : regle === 'aveugle' ? 'Tu dessines sans voir ton trait.' : 'Quatre traits maximum, choisis-les bien.'), h('div.toile-boite', {}, toile), outils,
    concours ? h('p.note-g', {}, 'Fais-toi plaisir : le vote démarre à la fin du sablier.') : rafale ? h('div.deux-b', {}, bouton('Passer', () => envoyer({ t: 'passer' }), { classe: 'papier' }), trouve()) : trouve(), sous));
  ardoise = new Ardoise(cv, { regle, envoyer: (o) => lien?.envoyer({ t: 'd', o }), surLimite: (n) => { if (!traits) return; traits.textContent = n > 0 ? `Il te reste ${pluriel(n, 'trait')}.` : 'Plus de trait ! À ton équipe de jouer.'; if (n <= 0) vibrer(40); } });
  if (limite) ardoise.surLimite(ardoise.max); if (traitsRecus) { ardoise.reprendre(traitsRecus); traitsRecus = null; }
}

// ---------- regarder, réagir, lancer des taches, voter ----------
const reactions = () => h('div.reacs', {}, REACTIONS.map((r) => h('button', { type: 'button', 'aria-label': `Réaction ${r.id}`, onclick: () => { lien?.envoyer({ t: 'reac', id: r.id }); jouer(SON_REACTION[r.id]); vibrer(12); } }, r.e)));
function public_() {
  const t = v.tour, d = t.genre === 'defi' && DEFIS[t.defi]; temps(); const concours = d && d.type === 'concours';
  const titre = d ? (concours ? 'Admire les artistes' : 'Regarde le dessin de ton équipe') : v.role === 'devin' ? 'Devine à voix haute !' : `${t.dessinateur} dessine`;
  const texte = d ? (concours ? v.mot : 'Crie ta réponse dès que tu sais. La première équipe qui trouve gagne.') : v.role === 'devin' ? 'Tous les yeux sur le grand écran. Dis tout ce qui te passe par la tête.' : 'Ce n’est pas ton tour : chut, mais tu peux réagir.';
  app.replaceChildren(haut(), h('div.page', {}, h('div.temps-g', {}, digital.el, ptsEl), h('section.carton', {}, h('h2', {}, titre), h('p', {}, d?.type === 'rafale' ? 'Un maximum de mots en 75 secondes. Crie tes réponses !' : texte)),
    d?.encre && h('section.carton', {}, h('h2', { style: { 'font-size': '1.5rem' } }, 'Lance une tache'), h('p.taches-n'), h('div.taches', {}, v.adversaires.map((eq) => bouton(`Sur ${nomEq(eq)}`, () => { envoyer({ t: 'tache', eq }); vibrer(40); }, { classe: 'equipe', style: `--c:${EQUIPES[eq].couleur};--ff:${EQUIPES[eq].fonce};--e:${EQUIPES[eq].encre}`, icone: 'tache', son: 'splash' })))), reactions()));
}
function vote() {
  jouer('suspense'); vibrer([60, 40, 60]);
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', {}, h('h2', {}, 'Ton dessin préféré ?'), h('p', {}, v.mot), h('div.taches', {}, v.adversaires.map((eq) => bouton(nomEq(eq), () => { envoyer({ t: 'vote', eq }); vibrer(40); }, { classe: 'equipe b-vote', style: `--c:${EQUIPES[eq].couleur};--ff:${EQUIPES[eq].fonce};--e:${EQUIPES[eq].encre}`, 'data-eq': eq, icone: 'coche', son: 'pop' }))), h('p', {}, h('small', {}, 'On ne vote pas pour sa propre équipe.')))));
}
function resultat() {
  const r = v.resultat, moiEq = v.moi.equipe, gain = r.gains?.[moiEq] || 0, art = v.role === 'artiste'; if (gain) { jouer('youpi'); vibrer([60, 40, 60, 40, 200]); }
  const titre = r.genre === 'rafale' ? 'Fin de la rafale' : r.genre === 'concours' ? 'Le public a parlé' : r.gagnante === null ? { temps: 'Temps écoulé', abandon: 'Mine cassée', passe: 'Tour passé' }[r.genre] : r.gagnante === moiEq ? 'Bien joué !' : `${nomEq(r.gagnante)} marquent`;
  const g = r.gagnante !== null && r.gagnante !== undefined ? r.gagnante : null, total = g !== null ? r.gains?.[g] || 0 : 0;
  app.replaceChildren(haut(), h('div.page', {}, h('section.carton', { class: g !== null ? 'moi' : '', style: g !== null ? styleEq(g) : {} }, h('h2', {}, titre), v.mot && h('div.mot-fin', {}, v.mot), (gain || total) > 0 && h('div.plus-pts', {}, `+${gain || total}`), r.details?.length > 0 && h('div.add', {}, r.details.map((x) => h('span', {}, h('b', {}, x.pts), ` ${x.quoi.toLowerCase()}`)))),
    art && bouton('Continuer', () => envoyer({ t: 'suite' }), { classe: 'gomme large' }), v.peutAnnuler && bouton('Oups, ce n’était pas trouvé', () => envoyer({ t: 'annuler' }), { classe: 'papier', icone: 'annuler' }), !art && reactions()));
}
function podium() {
  const moiR = v.podium.find((c) => c.equipe === v.moi.equipe); jouer(moiR?.rang === 1 ? 'youpi' : 'bravo');
  app.replaceChildren(haut(), h('div.page.haute', {}, h('section.carton.moi', { style: styleEq(v.moi.equipe) }, h('img.gros', { src: portrait(moi.avatar, { taille: 420, cadre: 'entier', pose: { gA: 2.5, gP: 0.5, dA: 2.5, dP: 0.5 } }), alt: '' }), h('h2', {}, moiR?.rang === 1 ? 'Victoire !' : `${moiR?.rang}e place`), (v.prix || []).map((p) => h('p', {}, h('strong', {}, p.titre), h('br'), p.texte))),
    h('ol.rangs', {}, v.podium.map((c) => h('li', { style: styleEq(c.equipe) }, h('b', {}, c.rang), nomEq(c.equipe), h('b', {}, c.score)))), reactions(), h('p.note-g', {}, 'Pour rejouer, ça se passe sur le grand écran.')));
}

// ---------- démarrage ----------
let veille = null; const garder = async () => { try { veille = await navigator.wakeLock?.request('screen'); } catch { /* refusé */ } };
addEventListener('pointerdown', () => { reveiller(); if (!veille || veille.released) garder(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') garder(); });
addEventListener('hashchange', () => { const c = location.hash.slice(1).toUpperCase(); if (/^[A-Z]{5}$/.test(c) && c !== code) ouvrir(c); });
document.fonts?.load('40px Bagel').catch(() => {});
const h0 = location.hash.slice(1).toUpperCase(); if (/^[A-Z]{5}$/.test(h0)) ouvrir(h0); else accueil();
if (LOCAL) window.gsm = { get v() { return v; }, envoyer, get ardoise() { return ardoise; } };
