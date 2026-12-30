// L'atelier de cartes : créer, modifier, importer et exporter ses paquets de mots.
import { h, $, ico, bouton, pastille, feuillet, confirmer, avis, choix, interrupteur } from './ui.js';
import { THEMES, langue, tr, trn, txt } from './langue.js';
import { NIVEAUX } from './config.js';
import { CATEGORIES, ICONES_PERSO } from './themes.js';
import { lesPaquets, paquetDe, enregistrer, supprimer, nouvelId, etiquetteDe, categoriesPerso } from './paquets.js';
import { MAX_MOTS, MAX_MOT, MAX_INDICE, MIN_JOUABLE, norme, propre, lireListe, texteEnLignes, enLignes, enTexte, decoder } from './listes.js';
import { lireXlsx, ecrireXlsx, estZip, estAncienExcel } from './tableur.js';
import { AGES, NIVEAUX_LANGUE, LANGUES_MOTS, MODELES, nomLangue, prompt, titreModele } from './prompts.js';
import { jouer } from './son.js';

export const GROUPES = { perso: txt('Mes paquets'), vie: txt('Vocabulaire de tous les jours'), enfants: txt('Avec les enfants'), stars: txt('Stars, films et musique'), monde: txt('Geek, web et culture') };
const vide = () => ({ mot: '', indices: ['', '', ''], niveau: 'm' });
const copie = (p) => JSON.parse(JSON.stringify(p));
const colonnes = () => ({ paquet: tr('Paquet'), categorie: tr('Catégorie'), mot: tr('Mot'), indice: tr('Indice'), niveau: tr('Niveau'), f: tr(NIVEAUX.f.nom), m: tr(NIVEAUX.m.nom), d: tr(NIVEAUX.d.nom) });
const pleins = (p) => p.mots.filter((x) => propre(x.mot));
const avecIndices = (l) => l.filter((x) => x.indices.some((i) => propre(i))).length;

// ---------- fichiers ----------
function telecharger(nom, contenu, type) {
  const a = h('a', { href: URL.createObjectURL(new Blob([contenu], { type })), download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
function exporter(p, type) {
  const T = colonnes(), q = { nom: propre(p.nom) || tr('Mon paquet'), categorie: etiquetteDe(p).nom, mots: pleins(p) }, base = q.nom.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'krobar';
  if (type === 'txt') telecharger(`${base}.txt`, `\ufeff${enTexte(q, T)}`, 'text/plain;charset=utf-8');
  else telecharger(`${base}.xlsx`, ecrireXlsx(enLignes(q, T), { feuille: q.nom, titres: 3, largeurs: [28, 38, 38, 38, 13], choix: [T.f, T.m, T.d] }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
// Le fichier modèle : quelques mots du jeu, dont un sans indice.
const modele = () => { const t = THEMES.find((x) => x.id === 'fruit'); return { nom: tr('Mon paquet'), categorie: { id: 'fruit' }, mots: [...['f', 'm', 'd'].flatMap((n) => t[n].slice(0, 2).map((mot) => ({ mot, indices: t.indices.get(mot) || ['', '', ''], niveau: n }))), { mot: t.d[2], indices: ['', '', ''], niveau: 'd' }] }; };
async function lireFichier(f) {
  if (f.size > 8e6) throw new Error(tr('Ce fichier est trop gros pour une liste de mots.'));
  const o = new Uint8Array(await f.arrayBuffer());
  if (estAncienExcel(o)) throw new Error(tr('Ce fichier Excel est trop ancien ou protégé par un mot de passe. Enregistre-le au format .xlsx, sans mot de passe.'));
  if (estZip(o)) { try { return lireListe(await lireXlsx(o)); } catch { throw new Error(tr('Je n’arrive pas à lire ce fichier. Il me faut un classeur .xlsx ou un fichier .txt.')); } }
  if (o.subarray(0, 2000).filter((x) => x === 0).length > 0 && ![0xff, 0xfe].includes(o[0])) throw new Error(tr('Je n’arrive pas à lire ce fichier. Il me faut un classeur .xlsx ou un fichier .txt.'));
  return lireListe(texteEnLignes(decoder(o), { csv: /\.csv$/i.test(f.name) }));
}
// Le nom écrit dans le fichier désigne une catégorie du jeu (dans n'importe quelle langue), une des miennes, ou une nouvelle.
function categorieNommee(nom) {
  if (!nom) return null; const n = norme(nom), c = CATEGORIES.find((x) => Object.values(x.noms).some((y) => norme(y) === n));
  return c ? { id: c.id } : categoriesPerso().find((x) => norme(x.nom) === n) || { nom, icone: 'etoile' };
}

// ---------- l'atelier ----------
// jouerAvec(id) : lance ou règle la partie avec ce seul paquet. surFermer(ids) : les paquets enregistrés pendant la visite.
export function ouvrirAtelier({ surFermer, jouerAvec } = {}) {
  let p = null, modifie = false, bilan = ''; const touches = new Set();
  const liste = h('div.fa-liste'), zone = h('section.fa-zone');
  const d = h('dialog.fabrique', { 'aria-label': tr('Mes cartes') }, h('div.fa-page', {},
    h('header.fa-haut', {}, h('h2', {}, tr('Mes cartes')), h('div.rang', {}, bouton(tr('Demander à une IA'), () => demander(), { classe: 'papier', icone: 'etincelle' }), bouton(tr('Importer'), () => importer(), { classe: 'papier', icone: 'importer' }), pastille('fermer', tr('Fermer'), () => quitter(), 'plate'))),
    h('aside.fa-cote', {}, bouton(tr('Nouveau paquet'), async () => { if (await libre()) nouveau(); }, { icone: 'plus' }), bouton(tr('Partir d’une liste du jeu'), async () => { if (await libre()) partir(); }, { classe: 'papier', icone: 'copier' }), liste), zone));
  const fermer = () => { removeEventListener('beforeunload', garde); d.close(); d.remove(); surFermer?.([...touches]); };
  const garde = (e) => { if (modifie) e.preventDefault(); };
  // Avant de quitter un paquet modifié, on demande.
  const libre = async () => !modifie || confirmer(tr('Laisser ces changements ?'), tr('Le paquet « {nom} » n’est pas enregistré. Si tu continues, les changements sont perdus.', { nom: propre(p.nom) || tr('Nouveau paquet') }), tr('Continuer sans enregistrer'), tr('Rester ici'));
  const quitter = async () => { if (await libre()) fermer(); };
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (e.target === d) quitter(); });
  addEventListener('beforeunload', garde); document.body.append(d); d.showModal(); jouer('carte');

  // ---------- à gauche : les paquets ----------
  function montrerListe() {
    const l = [...lesPaquets()].sort((a, b) => a.nom.localeCompare(b.nom, langue));
    liste.replaceChildren(...l.map((x) => h('button.fa-paquet', { type: 'button', 'aria-current': String(x.id === p?.id), onclick: async () => { if (x.id === p?.id || !(await libre())) return; jouer('carte'); ouvrir(copie(x)); } }, ico(etiquetteDe(x).icone), h('span', {}, h('b', {}, x.nom), h('small', {}, trn(x.mots.length, '{n} mot', '{n} mots'), avecIndices(x.mots) ? `, ${tr('avec indices')}` : '')))));
  }
  function ouvrir(q, { neuf = false, note = '' } = {}) { p = q; modifie = neuf; bilan = note; montrerListe(); editer(); }
  const nouveau = () => { ouvrir({ id: nouvelId(), nom: '', categorie: null, mots: Array.from({ length: 6 }, vide), remplace: null }); $('.fa-nom', d).focus(); };
  function partir() {
    const f = feuillet(tr('Partir d’une liste du jeu'), [h('p', {}, tr('Je copie la liste avec ses indices. Tu peux ensuite ajouter, corriger ou enlever des mots.')), ...Object.keys(GROUPES).filter((g) => g !== 'perso').map((g) => h('div.ligne', {}, h('h3', {}, tr(GROUPES[g])), h('div.themes', {}, THEMES.filter((t) => t.groupe === g).map((t) => h('button.theme', { type: 'button', onclick: () => {
      f.fermer(); ouvrir({ id: nouvelId(), nom: tr('{nom} (ma version)', { nom: t.nom }).slice(0, 40), categorie: { id: t.id }, remplace: `${langue}/${t.id}`, mots: ['f', 'm', 'd'].flatMap((n) => t[n].map((mot) => ({ mot, indices: [0, 1, 2].map((i) => t.indices.get(mot)?.[i] || ''), niveau: n }))) }, { neuf: true });
    } }, ico(t.icone), t.nom)))))], { classe: 'large' });
  }

  // ---------- à droite : le paquet ouvert ----------
  function accueil() {
    p = null; modifie = false; montrerListe();
    zone.replaceChildren(h('div.fa-accueil', {}, h('h3', {}, tr('Joue avec tes propres mots')), h('p', {}, tr('Une leçon de vocabulaire, les prénoms de la famille, les blagues du bureau : écris tes cartes, importe une liste ou demande à une IA de la préparer. Tes paquets restent dans ce navigateur ; exporte-les pour les garder ou les partager.'))));
  }
  let compte, corps, boutonJouer;
  function change() { modifie = true; compter(); }
  function compter() {
    const l = pleins(p), i = avecIndices(l); compte.textContent = `${trn(l.length, '{n} mot', '{n} mots')}. ${!l.length ? tr('Écris un mot par ligne ; les indices sont facultatifs.') : i ? trn(i, '{n} avec des indices.', '{n} avec des indices.') : tr('Sans indices, l’option « Indices à l’écran » restera grisée pour ce paquet.')}`;
    boutonJouer.disabled = l.length < MIN_JOUABLE; boutonJouer.title = l.length < MIN_JOUABLE ? tr('Il faut au moins {n} mots pour jouer.', { n: MIN_JOUABLE }) : '';
  }
  const titresI = () => [tr('Indice 1, le plus vague'), tr('Indice 2'), tr('Indice 3, le plus clair')];
  function rang(x) {
    const T = titresI(), suivre = (e) => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); let n = r.nextElementSibling; if (!n) { p.mots.push(vide()); n = rang(p.mots[p.mots.length - 1]); corps.append(n); } $('input', n).focus(); };
    const mot = h('input.fx.mot-x', { value: x.mot, maxlength: MAX_MOT, 'aria-label': tr('Mot à deviner'), placeholder: tr('Mot à deviner'), spellcheck: 'true', onkeydown: suivre, oninput: () => { x.mot = mot.value; mot.classList.remove('faux'); change(); }, onpaste: (e) => coller(e, x) });
    const ind = [0, 1, 2].map((i) => { const c = h('textarea.fx.ind-x', { rows: 1, maxlength: MAX_INDICE, 'aria-label': T[i], placeholder: T[i], spellcheck: 'true', onkeydown: suivre, oninput: () => { x.indices[i] = c.value; change(); } }); c.value = x.indices[i]; return c; });
    const niv = h('select.fx.niv', { 'aria-label': tr('Niveau de dessin'), onchange: () => { x.niveau = niv.value; niv.dataset.n = x.niveau; change(); } }, Object.keys(NIVEAUX).map((k) => h('option', { value: k, selected: k === x.niveau }, tr(NIVEAUX[k].nom)))); niv.dataset.n = x.niveau;
    const r = h('div.fa-rang', { role: 'row' }, mot, ...ind, niv, h('button.fa-moins', { type: 'button', 'aria-label': tr('Enlever cette ligne'), title: tr('Enlever cette ligne'), onclick: () => { p.mots.splice(p.mots.indexOf(x), 1); const n = r.nextElementSibling || r.previousElementSibling; r.remove(); jouer('plop'); change(); if (n) $('input', n).focus(); else ajouterLigne(); } }, ico('corbeille')));
    r.x = x; return r;
  }
  const ajouterLigne = () => { if (p.mots.length >= MAX_MOTS) { avis(tr('Un paquet contient au maximum {n} mots.', { n: MAX_MOTS })); return; } const x = vide(); p.mots.push(x); const r = rang(x); corps.append(r); $('input', r).focus(); r.scrollIntoView({ block: 'nearest' }); };
  // Coller plusieurs lignes (depuis Excel ou une IA) remplit autant de rangées.
  function coller(e, x) {
    const t = e.clipboardData?.getData('text') || ''; if (!/\n|\t/.test(t.trim())) return; const r = lireListe(texteEnLignes(t)); if (!r.mots.length) return;
    e.preventDefault(); const i = p.mots.indexOf(x), avant = new Set(p.mots.map((y) => norme(y.mot))), neufs = r.mots.filter((y) => !avant.has(norme(y.mot))).slice(0, MAX_MOTS - p.mots.length);
    p.mots.splice(propre(x.mot) ? i + 1 : i, propre(x.mot) ? 0 : 1, ...neufs); corps.replaceChildren(...p.mots.map(rang)); change(); avis(trn(neufs.length, '{n} mot ajouté.', '{n} mots ajoutés.'), { icone: 'coche' });
  }
  function choisirCategorie() {
    const boite = h('div.fa-cat'), miennes = categoriesPerso(); if (p.categorie?.nom && !miennes.some((c) => norme(c.nom) === norme(p.categorie.nom))) miennes.push(p.categorie);
    const valeur = () => (!p.categorie ? '' : p.categorie.id ? `j:${p.categorie.id}` : `m:${norme(p.categorie.nom)}`), O = (v, t) => h('option', { value: v, selected: v === valeur() }, t);
    const s = h('select.fx', { id: 'fa-cat', onchange: () => { const v = s.value; p.categorie = !v ? null : v === '+' ? { nom: '', icone: 'etoile' } : v.startsWith('j:') ? { id: v.slice(2) } : { ...miennes.find((c) => norme(c.nom) === v.slice(2)) }; change(); detail(v === '+'); } },
      O('', tr('Aucune : le nom du paquet s’affiche')), miennes.length && h('optgroup', { label: tr('Mes catégories') }, miennes.map((c) => O(`m:${norme(c.nom)}`, c.nom))),
      Object.keys(GROUPES).filter((g) => g !== 'perso').map((g) => h('optgroup', { label: tr(GROUPES[g]) }, THEMES.filter((t) => t.groupe === g).map((t) => O(`j:${t.id}`, t.nom)))), h('option', { value: '+' }, tr('Créer une catégorie…')));
    const plus = h('div.fa-plus');
    function detail(neuve) {
      if (!p.categorie || p.categorie.id) { plus.replaceChildren(); return; }
      const nom = neuve && h('input.fx', { maxlength: 40, placeholder: tr('Nom de la catégorie'), 'aria-label': tr('Nom de la catégorie'), oninput: () => { p.categorie.nom = nom.value; change(); } });
      const g = h('div.fa-icones', { role: 'group', 'aria-label': tr('Icône de la catégorie') }, ICONES_PERSO.map((n) => h('button', { type: 'button', 'aria-label': tr('Icône {n}', { n: ICONES_PERSO.indexOf(n) + 1 }), 'aria-pressed': String(n === p.categorie.icone), onclick: (e) => { p.categorie.icone = n; [...g.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); jouer('pop'); change(); } }, ico(n))));
      plus.replaceChildren(...[nom, g].filter(Boolean)); if (nom) nom.focus();
    }
    detail(false); boite.append(h('label.fa-champ', {}, h('span', {}, tr('Catégorie')), s), plus); return boite;
  }
  function editer() {
    const enPlace = p.remplace?.startsWith(`${langue}/`) && THEMES.find((t) => t.id === p.remplace.split('/')[1]), T = titresI(), connu = !!paquetDe(p.id);
    const nom = h('input.fx.fa-nom', { value: p.nom, maxlength: 40, placeholder: tr('Donne-lui un nom'), oninput: () => { p.nom = nom.value; nom.classList.remove('faux'); change(); } });
    compte = h('p.fa-compte', { 'aria-live': 'polite' }); corps = h('div.fa-corps', { role: 'rowgroup' }, p.mots.map(rang));
    boutonJouer = bouton(tr('Jouer avec ce paquet'), () => { if (modifie && !sauver()) return; const id = p.id; fermer(); jouerAvec?.(id); }, { classe: 'gomme' });
    zone.replaceChildren(
      bilan && h('div.fa-bilan', { role: 'status' }, ico('coche'), h('span', {}, bilan)) || '',
      h('div.fa-tete', {}, h('label.fa-champ', {}, h('span', {}, tr('Nom du paquet')), nom), choisirCategorie()),
      enPlace ? interrupteur(tr('Jouer cette liste à la place de l’originale'), true, (v) => { p.remplace = v ? `${langue}/${enPlace.id}` : null; change(); }, tr('La catégorie « {nom} » du jeu est alors masquée.', { nom: enPlace.nom })) : '',
      h('div.fa-table', { role: 'table', 'aria-label': tr('Les mots du paquet') }, h('div.fa-rang.fa-titres', { 'aria-hidden': 'true' }, [tr('Mot à deviner'), ...T, tr('Niveau'), ''].map((t) => h('span', {}, t))), corps, h('div.fa-ajout', {}, bouton(tr('Ajouter une ligne'), ajouterLigne, { classe: 'papier', icone: 'plus' }))),
      h('footer.fa-bas', {}, compte, h('div.rang', {},
        connu && bouton(tr('Supprimer'), async () => { if (await confirmer(tr('Supprimer « {nom} » ?', { nom: p.nom }), tr('Ce paquet disparaît de ce navigateur. Exporte-le d’abord si tu veux en garder une copie.'), tr('Supprimer'))) { supprimer(p.id); touches.delete(p.id); jouer('gomme'); accueil(); } }, { classe: 'discret' }),
        bouton(tr('Exporter en .txt'), () => exporter(p, 'txt'), { classe: 'papier', icone: 'exporter' }), bouton(tr('Exporter en Excel'), () => exporter(p, 'xlsx'), { classe: 'papier', icone: 'exporter' }),
        bouton(tr('Enregistrer'), () => sauver(), { icone: 'coche', son: null }), boutonJouer)));
    compter();
  }
  function sauver() {
    const faux = (e, message) => { e.classList.add('faux'); e.focus(); e.scrollIntoView({ block: 'center' }); jouer('couac'); avis(message, { icone: 'crayon' }); return false; };
    if (!propre(p.nom)) return faux($('.fa-nom', zone), tr('Donne un nom à ton paquet.'));
    const vus = new Set();
    for (const r of corps.children) {
      const m = propre(r.x.mot), k = norme(m), champ = $('.mot-x', r);
      if (!m) { if (r.x.indices.some((i) => propre(i))) return faux(champ, tr('Cette ligne a des indices, mais pas de mot.')); continue; }
      if (vus.has(k)) return faux(champ, tr('« {mot} » est écrit deux fois.', { mot: m })); vus.add(k);
    }
    if (!vus.size) return faux($('.mot-x', corps) || $('.fa-nom', zone), tr('Écris au moins un mot.'));
    const c = p.categorie, q = { ...p, nom: propre(p.nom), categorie: c?.id ? { id: c.id } : propre(c?.nom) ? { nom: propre(c.nom), icone: c.icone } : null, mots: pleins(p).map((x) => ({ mot: propre(x.mot), indices: x.indices.map(propre), niveau: x.niveau })) };
    if (!enregistrer(q)) { jouer('couac'); avis(tr('Ce navigateur refuse d’enregistrer. Exporte ton paquet en fichier pour ne pas le perdre.'), { icone: 'exporter', duree: 7 }); return false; }
    touches.add(q.id); jouer('bravo'); avis(tr('« {nom} » est enregistré.', { nom: q.nom }), { icone: 'coche' }); ouvrir(copie(q)); return true;
  }

  // ---------- importer ----------
  function importer() {
    const ajout = p && pleins(p).length > 0; let ou = 'neuf'; const erreur = h('p.fa-erreur', { role: 'alert' });
    const recevoir = async (r, fichier = '') => {
      if (!r.mots.length) { erreur.textContent = tr('Je n’ai trouvé aucun mot. Vérifie qu’il y a un mot par ligne.'); jouer('couac'); return; }
      const notes = [trn(r.mots.length, '{n} mot lu', '{n} mots lus') + (avecIndices(r.mots) ? `, ${trn(avecIndices(r.mots), '{n} avec des indices.', '{n} avec des indices.')}` : `, ${tr('sans indices.')}`)];
      if (ou === 'neuf' && !(await libre())) return;
      if (ou === 'ajout') { const avant = new Set(p.mots.map((x) => norme(x.mot))), neufs = r.mots.filter((x) => !avant.has(norme(x.mot))); r.doublons += r.mots.length - neufs.length; r.trop += Math.max(0, pleins(p).length + neufs.length - MAX_MOTS); r.mots = [...pleins(p), ...neufs].slice(0, MAX_MOTS); }
      if (r.doublons) notes.push(trn(r.doublons, '{n} doublon laissé de côté.', '{n} doublons laissés de côté.'));
      if (r.coupes) notes.push(trn(r.coupes, '{n} ligne trop longue raccourcie.', '{n} lignes trop longues raccourcies.'));
      if (r.trop) notes.push(trn(r.trop, '{n} mot au-delà de la limite de {max} laissé de côté.', '{n} mots au-delà de la limite de {max} laissés de côté.', { max: MAX_MOTS }));
      notes.push(tr('Relis la liste, puis enregistre.')); f.fermer(); jouer('bravo');
      ouvrir(ou === 'ajout' ? { ...p, mots: r.mots } : { id: nouvelId(), nom: r.nom || propre(fichier.replace(/\.\w+$/, '')).slice(0, 40).replace(/^./u, (c) => c.toUpperCase()) || tr('Mon paquet'), categorie: categorieNommee(r.categorie), remplace: null, mots: r.mots }, { neuf: true, note: notes.join(' ') });
    };
    const fichier = async (x) => { if (!x) return; erreur.textContent = ''; try { await recevoir(await lireFichier(x), x.name); } catch (e) { erreur.textContent = e.message; jouer('couac'); } entree.value = ''; };
    const entree = h('input', { type: 'file', accept: '.txt,.csv,.tsv,.xlsx,.xls,text/plain,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', hidden: true, onchange: () => fichier(entree.files[0]) });
    const depot = h('div.fa-depot', { ondragover: (e) => { e.preventDefault(); depot.classList.add('vise'); }, ondragleave: () => depot.classList.remove('vise'), ondrop: (e) => { e.preventDefault(); depot.classList.remove('vise'); fichier(e.dataTransfer.files[0]); } }, bouton(tr('Choisir un fichier'), () => entree.click(), { icone: 'importer' }), h('span', {}, tr('ou dépose-le ici : .txt, .csv ou Excel (.xlsx)')), entree);
    const texte = h('textarea.fx', { rows: 5, 'aria-label': tr('Coller une liste'), placeholder: tr('Ou colle ta liste ici, par exemple la réponse d’une IA.') }), m = modele(), T = colonnes();
    const f = feuillet(tr('Importer une liste'), [
      ajout && h('div.ligne', {}, h('h3', {}, tr('Où ranger ces mots ?')), choix([{ v: 'neuf', t: tr('Dans un nouveau paquet') }, { v: 'ajout', t: tr('Dans « {nom} »', { nom: propre(p.nom) || tr('Nouveau paquet') }) }], ou, (v) => { ou = v; }, { nom: tr('Où ranger ces mots ?') })),
      depot, texte, erreur, h('div.rang.fin', {}, bouton(tr('Importer ce texte'), () => { erreur.textContent = ''; recevoir(lireListe(texteEnLignes(texte.value))); }, { son: null })),
      h('details.fa-format', { open: true }, h('summary', {}, tr('Comment préparer mon fichier ?')),
        h('p', {}, tr('Une ligne par mot. Dans Excel, une colonne pour chaque élément. Dans un fichier .txt, sépare-les par des points-virgules.')),
        h('div.fa-exemple', {}, h('table', {}, h('thead', {}, h('tr', {}, [T.mot, `${T.indice} 1`, `${T.indice} 2`, `${T.indice} 3`, T.niveau].map((x) => h('th', {}, x)))), h('tbody', {}, m.mots.filter((_, i) => i < 2 || i === m.mots.length - 1).map((x) => h('tr', {}, [x.mot, ...x.indices, T[x.niveau]].map((c) => h('td', {}, c))))))),
        h('ul', {}, [tr('Seul le mot est obligatoire. Les indices et le niveau sont facultatifs ; sans niveau, le mot est « moyen ».'), tr('L’indice 1 en dit le moins, l’indice 3 en dit le plus. Si la partie n’en montre qu’un, ce sera l’indice 2.'), tr('Tout en haut, tu peux ajouter deux lignes : « {a} : » et « {b} : », suivies de leur nom.', { a: T.paquet, b: T.categorie })].map((x) => h('li', {}, x))),
        h('div.rang', {}, bouton(tr('Modèle Excel'), () => exporter(m, 'xlsx'), { classe: 'papier', icone: 'exporter' }), bouton(tr('Modèle .txt'), () => exporter(m, 'txt'), { classe: 'papier', icone: 'exporter' }))),
    ].filter(Boolean), { classe: 'large' });
  }

  // ---------- demander à une IA ----------
  function demander() {
    const o = { age: 'adultes', apprise: false, cible: langue, niveau: 'A2', theme: '', nombre: 30 }, autre = langue === 'nl' ? 'fr' : 'nl';
    const texte = h('textarea.fx.fa-prompt', { readonly: true, rows: 14, 'aria-label': tr('Le texte à donner à l’IA') }), maj = () => { texte.value = prompt(o); niv.hidden = !o.apprise; [...prets.children].forEach((b, i) => b.setAttribute('aria-pressed', String(MODELES[i].age === o.age && MODELES[i].apprise === o.apprise))); };
    const cible = h('select.fx', { onchange: () => { o.cible = cible.value; maj(); } }, LANGUES_MOTS.map((l) => h('option', { value: l, selected: l === o.cible }, nomLangue(l))));
    const cNiv = choix(NIVEAUX_LANGUE.map((v) => ({ v, t: v })), o.niveau, (v) => { o.niveau = v; maj(); }, { nom: tr('Niveau des joueurs') }), niv = h('div.fa-champ', {}, h('span', {}, tr('Niveau des joueurs')), cNiv);
    const prets = h('div.fa-prets', { role: 'group', 'aria-label': tr('Pour qui') }, MODELES.map((m) => h('button', { type: 'button', onclick: () => { Object.assign(o, m); if (m.apprise) cNiv.definir(o.niveau); if (m.apprise && o.cible === langue) cible.value = o.cible = autre; if (!m.apprise) cible.value = o.cible = langue; jouer('clic'); maj(); } }, h('b', {}, tr(AGES[m.age].nom)), h('small', {}, tr(m.apprise ? txt('Langue étrangère') : txt('Langue maternelle'))))));
    const copier = async () => { try { await navigator.clipboard.writeText(texte.value); } catch { texte.select(); document.execCommand('copy'); } jouer('pop'); avis(tr('Texte copié. Colle-le dans ton IA préférée.'), { icone: 'copier' }); };
    const f = feuillet(tr('Demander à une IA'), [
      h('p', {}, tr('Choisis ton public, écris ton thème, copie le texte et donne-le à une IA (Claude, ChatGPT, Copilot…). Ensuite, colle sa réponse dans « Importer ».')), prets,
      h('div.fa-reglages', {}, h('label.fa-champ.large', {}, h('span', {}, tr('Thème')), h('input.fx', { maxlength: 120, placeholder: tr('Par exemple : à la boulangerie, les volcans, notre voyage à Gand…'), oninput: (e) => { o.theme = e.target.value; maj(); } })),
        h('label.fa-champ', {}, h('span', {}, tr('Langue des mots')), cible), h('div.fa-champ', {}, h('span', {}, tr('Nombre de mots')), choix([20, 30, 50].map((v) => ({ v, t: v })), o.nombre, (v) => { o.nombre = v; maj(); }, { nom: tr('Nombre de mots') })), niv),
      texte, h('p', {}, h('small', {}, tr('Relis toujours la liste : une IA peut se tromper. N’écris pas de noms ni d’informations personnelles dans le thème.'))),
      h('div.rang.fin', {}, bouton(tr('Coller sa réponse'), () => { f.fermer(); setTimeout(importer, 180); }, { classe: 'papier', icone: 'importer' }), bouton(tr('Copier le texte'), copier, { icone: 'copier', son: null })),
    ], { classe: 'large' }); maj();
  }
  accueil(); return d;
}
export { titreModele };
