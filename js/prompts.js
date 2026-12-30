// Les consignes à donner à une IA pour fabriquer un paquet de cartes prêt à importer.
// Une consigne = un âge × une situation (langue maternelle ou langue apprise). PROMPTS.md contient les huit, en français.
import { THEMES, langue, tr, txt, enPhrase } from './langue.js';
import { NOM_DU_JEU, NIVEAUX } from './config.js';

export const AGES = {
  petits: { nom: txt('4 à 7 ans'), texte: txt('Des enfants de 4 à 7 ans, dont certains ne lisent pas encore. Des choses concrètes qu’ils connaissent bien, des mots courts, et des indices très simples qu’un adulte peut lire à voix haute.') },
  enfants: { nom: txt('8 à 11 ans'), texte: txt('Des enfants de 8 à 11 ans. Leur monde : l’école, les animaux, les jeux, la famille, les histoires. Des phrases simples et un peu d’humour.') },
  ados: { nom: txt('12 à 15 ans'), texte: txt('Des jeunes de 12 à 15 ans. Des références qui leur parlent, un ton complice, rien d’enfantin.') },
  adultes: { nom: txt('16 ans et plus'), texte: txt('Des adultes et des jeunes à partir de 16 ans. Des mots variés, quelques idées abstraites, des indices malins.') },
};
export const NIVEAUX_LANGUE = ['A1', 'A2', 'B1', 'B2'];
export const LANGUES_MOTS = ['fr', 'en', 'nl', 'de', 'es', 'it', 'pt', 'ar', 'tr', 'pl', 'ro', 'uk'];
export const nomLangue = (l) => { const n = new Intl.DisplayNames([langue], { type: 'language' }).of(l); return n.charAt(0).toUpperCase() + n.slice(1); };

export function prompt({ age = 'adultes', apprise = false, cible = langue, niveau = 'A2', theme = '', nombre = 30 } = {}) {
  const l = nomLangue(cible), N = (k) => tr(NIVEAUX[k].nom).toLowerCase(), th = THEMES.find((t) => t.id === 'quotidien'), mot = th?.f?.[0], ex = mot && th.indices.get(mot), P = (t) => `- ${t}`, dp = langue === 'fr' ? ' :' : ':';
  return [
    tr('Tu prépares un paquet de cartes pour « {jeu} », un jeu en équipes : une personne dessine un mot, son équipe le devine.', { jeu: NOM_DU_JEU }), '',
    `${tr('Thème')}${dp} ${theme.trim() || tr('[écris ton thème ici]')}`,
    `${tr('Nombre de mots')}${dp} ${nombre}`, '',
    `# ${tr('Pour qui')}`,
    P(tr(AGES[age].texte)),
    P(apprise ? tr('Ils apprennent cette langue : {langue}, niveau {niveau} du cadre européen (CECR).', { langue: l, niveau }) : tr('Ils jouent dans leur langue maternelle : {langue}.', { langue: l })),
    ...(apprise ? [
      P(tr('Écris les mots et les indices dans la langue apprise, avec du vocabulaire et des phrases de ce niveau, pas plus difficiles.')),
      P(tr('Choisis des mots utiles dans la vie de tous les jours. Les indices sont des phrases courtes et correctes, qui font réviser le vocabulaire de base.')),
    ] : [P(tr('Tu peux jouer avec les nuances et les expressions, à la portée de cet âge.'))]), '',
    `# ${tr('Les mots')}`,
    P(tr('Chaque mot doit pouvoir se dessiner, sans lettres ni chiffres.')),
    P(tr('Des mots précis et variés, sans doublon. Environ la moitié faciles à dessiner, un tiers moyens, le reste difficiles.')),
    P(tr('Rien de violent ni de blessant. N’invente rien : pour une personne, une œuvre ou un lieu, garde seulement ce dont tu es certain.')), '',
    `# ${tr('Les trois indices de chaque mot')}`,
    P(tr('Du moins révélateur au plus révélateur. Le premier est une piste large. Le deuxième resserre vraiment et se comprend tout seul, car il est parfois le seul affiché. Le troisième donne presque la réponse.')),
    P(tr('De 3 à 9 mots par indice. Jamais le mot à deviner, ni un mot de la même famille, ni sa traduction.')), '',
    `# ${tr('La catégorie')}`,
    tr('Prends la plus proche dans cette liste : {liste}. Si aucune ne convient, invente un nom de catégorie court.', { liste: THEMES.map((t) => t.nom).join(', ') }), '',
    `# ${tr('Le format de ta réponse')}`,
    tr('Réponds seulement avec la liste, en texte brut, sans introduction ni commentaire. Une ligne par mot, les colonnes séparées par des points-virgules. Aucun point-virgule ailleurs.'), '',
    `${tr('Paquet')}${dp} ${tr('un nom court')}`,
    `${tr('Catégorie')}${dp} ${tr('le nom choisi')}`,
    `${tr('Mot')} ; ${[1, 2, 3].map((i) => `${tr('Indice')} ${i}`).join(' ; ')} ; ${tr('Niveau')}`,
    ...(ex ? ['', `${tr('Exemple de ligne')}${dp}`, [mot, ...ex, N('f')].join(' ; ')] : []), '',
    tr('Niveau : {f}, {m} ou {d}. Pense au dessin, pas au mot lui-même.', { f: N('f'), m: N('m'), d: N('d') }),
  ].join('\n').replace(/\u00a0/g, ' ');
}
// Les huit consignes prêtes à l'emploi
export const MODELES = Object.keys(AGES).flatMap((age) => [{ age, apprise: false }, { age, apprise: true, niveau: { petits: 'A1', enfants: 'A1', ados: 'A2', adultes: 'B1' }[age] }]);
export const titreModele = (m) => `${tr(AGES[m.age].nom)}, ${enPhrase(tr(m.apprise ? 'Langue étrangère' : 'Langue maternelle'))}`;
export const SITUATIONS = [txt('Langue maternelle'), txt('Langue étrangère')];
