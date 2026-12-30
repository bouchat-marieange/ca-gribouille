// Réglages, équipes, plateau, cartes Folie et défis.

export const NOM_DU_JEU = 'Krobar';
export const MAX_JOUEURS = 12;

export const EQUIPES = [
  { id: 0, nom: 'Les Tomates', couleur: '#EE3E32', fonce: '#A81F1A', encre: '#FFFFFF' },
  { id: 1, nom: 'Les Myrtilles', couleur: '#3358F4', fonce: '#1D35AB', encre: '#FFFFFF' },
  { id: 2, nom: 'Les Mandarines', couleur: '#FF8A1F', fonce: '#B95500', encre: '#24222E' },
  { id: 3, nom: 'Les Aubergines', couleur: '#8B42E3', fonce: '#58229B', encre: '#FFFFFF' },
  { id: 4, nom: 'Les Pistaches', couleur: '#A3D92B', fonce: '#5F8609', encre: '#24222E' },
  { id: 5, nom: 'Les Lagons', couleur: '#1FC4E8', fonce: '#0A7F9A', encre: '#24222E' },
];

export const NIVEAUX = {
  f: { id: 'f', nom: 'Facile', points: 2, couleur: '#A3D92B', encre: '#24222E' },
  m: { id: 'm', nom: 'Moyen', points: 3, couleur: '#FFC31F', encre: '#24222E' },
  d: { id: 'd', nom: 'Difficile', points: 5, couleur: '#EE3E32', encre: '#FFFFFF' },
};

export const PARCOURS = {
  express: { nom: 'Express', cases: 18, duree: '± 30 min' },
  classique: { nom: 'Classique', cases: 30, duree: '± 1 h' },
  marathon: { nom: 'Marathon', cases: 42, duree: 'la soirée' },
};

export const REGLAGES = {
  mode: 'gsm',              // 'gsm' ou 'ardoise'
  duree: 180,               // sablier en secondes
  parcours: 'classique',
  nbEquipes: 2,
  themes: null,             // null = tous les thèmes
  folies: true,
  defis: true,
  langue: 'fr',             // langue des mots, choisie sur le grand écran
  montrerTheme: false,      // afficher la catégorie sur le grand écran dès le début du sablier
  indices: false,           // révéler des indices écrits pendant le sablier
  nbIndices: 2,             // 1, 2 ou 3 indices par mot
};

export const BONUS_FOLIE = 1;
// Plus on trouve vite, plus on gagne : le bonus fond à chaque quart de sablier écoulé.
export const BONUS_VITESSE = [3, 2, 1, 0];
export function bonusVitesse(reste, duree) {
  const quart = Math.min(3, Math.max(0, Math.floor((1 - reste / duree) * 4 + 1e-6)));
  return BONUS_VITESSE[quart];
}
// Les indices sont répartis sur le sablier : un seul à la moitié, deux aux tiers, trois aux quarts. Chacun coûte un point.
export const MALUS_INDICE = 1;
export const quandIndice = (k, n, duree) => (duree * k) / (n + 1); // secondes écoulées quand le k-ième indice sort
export const indicesSortis = (reste, duree, n) => (n ? Math.min(n, Math.max(0, Math.floor((1 - reste / duree) * (n + 1) + 1e-6))) : 0);
// Ce que rapporte le mot maintenant : jamais moins d'un point.
export const pointsEnJeu = (base, reste, duree, n = 0) => Math.max(1, base + bonusVitesse(reste, duree) - indicesSortis(reste, duree, n) * MALUS_INDICE);
export const SAUT_TREMPLIN = 2;

// Motif des cases : c = classique, f = folie, d = défi, t = tremplin
const MOTIF = ['c', 'c', 'f', 'c', 'd', 'c', 'f', 't', 'c', 'd', 'f', 'c'];

export function plateau(parcours) {
  const n = PARCOURS[parcours].cases;
  const cases = [];
  for (let i = 0; i <= n; i++) {
    if (i === 0) cases.push('depart');
    else if (i === n) cases.push('arrivee');
    else cases.push({ c: 'classique', f: 'folie', d: 'defi', t: 'tremplin' }[MOTIF[i % MOTIF.length]]);
  }
  return cases;
}

// Cartes Folie. « gsm » : ce qui change sur le téléphone. « ecran » : ce qui change sur le grand écran.
// modes : où la carte peut sortir.
export const FOLIES = {
  miroir: { nom: 'Le miroir', icone: 'miroir', modes: ['gsm'], gsm: 'miroir', regle: 'Le trait apparaît de l’autre côté du doigt.', dessinateur: 'Ton trait part à l’opposé de ton doigt. Courage.' },
  aveugle: { nom: 'Dans le noir', icone: 'oeil', modes: ['gsm'], gsm: 'aveugle', regle: 'Son GSM n’affiche rien. L’équipe voit tout, sauf l’artiste.', dessinateur: 'Ton écran reste vide. Ne regarde pas le grand écran !' },
  fantome: { nom: 'L’encre fantôme', icone: 'fantome', modes: ['gsm'], gsm: 'fantome', ecran: 'fantome', regle: 'Chaque trait s’efface après quelques secondes.', dessinateur: 'Tes traits disparaissent vite. Redessine l’essentiel.' },
  manege: { nom: 'Le manège', icone: 'manege', modes: ['gsm'], ecran: 'manege', regle: 'Le dessin tourne, tourne, tourne.', dessinateur: 'Ton dessin tourne sur le grand écran. Fais simple.' },
  envers: { nom: 'La chauve-souris', icone: 'envers', modes: ['gsm'], ecran: 'envers', regle: 'Le dessin s’affiche la tête en bas.', dessinateur: 'Ton équipe voit ton dessin à l’envers.' },
  lampe: { nom: 'La lampe de poche', icone: 'lampe', modes: ['gsm'], ecran: 'lampe', regle: 'On ne voit que ce qui entoure le crayon.', dessinateur: 'Ton équipe ne voit qu’un petit rond autour de ton doigt.' },
  rouleau: { nom: 'Le rouleau de peintre', icone: 'rouleau', modes: ['gsm'], gsm: 'rouleau', regle: 'Une seule brosse, et elle est énorme.', dessinateur: 'Tu n’as qu’une brosse géante. Vise large.' },
  troistraits: { nom: 'Trois traits', icone: 'troistraits', modes: ['gsm', 'ardoise'], gsm: 'troistraits', regle: 'Trois traits, pas un de plus.', dessinateur: 'Tu as droit à trois traits. Choisis-les bien.' },
  kaleido: { nom: 'Le kaléidoscope', icone: 'kaleido', modes: ['gsm'], gsm: 'kaleido', regle: 'Chaque trait est copié quatre fois.', dessinateur: 'Tout ce que tu traces apparaît quatre fois.' },
  seisme: { nom: 'Le tremblement de terre', icone: 'seisme', modes: ['gsm'], ecran: 'seisme', regle: 'Le dessin a la tremblote.', dessinateur: 'Ton dessin tremble sur le grand écran.' },
  disco: { nom: 'La boule disco', icone: 'disco', modes: ['gsm'], gsm: 'disco', ecran: 'disco', regle: 'Les couleurs changent sans arrêt.', dessinateur: 'Impossible de choisir ta couleur : elle danse.' },
  pixel: { nom: 'Le vieux jeu vidéo', icone: 'pixel', modes: ['gsm'], ecran: 'pixel', regle: 'De gros pixels au début, de plus en plus net ensuite.', dessinateur: 'Ton équipe voit de gros pixels. Dessine grand.' },
  gomzilla: { nom: 'Gomzilla', icone: 'gomzilla', modes: ['gsm'], ecran: 'gomzilla', regle: 'Une gomme géante passe et mange le dessin.', dessinateur: 'Gomzilla va grignoter ton dessin. Répare au fur et à mesure.' },
  mainfaible: { nom: 'L’autre main', icone: 'main', modes: ['gsm', 'ardoise'], regle: 'On dessine avec la main dont on ne se sert jamais.', dessinateur: 'Change de main ! Les autres te surveillent.' },
  chante: { nom: 'La comédie musicale', icone: 'note', modes: ['gsm', 'ardoise'], regle: 'L’équipe doit chanter ses réponses.', dessinateur: 'Ton équipe doit chanter ses réponses, sinon ça ne compte pas.' },
  robot: { nom: 'Les robots', icone: 'robot', modes: ['gsm', 'ardoise'], regle: 'L’équipe répond avec une voix de robot.', dessinateur: 'Seules les réponses en voix de robot comptent.' },
  yeuxfermes: { nom: 'Les yeux fermés', icone: 'oeil', modes: ['ardoise'], regle: 'On dessine les yeux fermés, du premier au dernier trait.', dessinateur: 'Ferme les yeux et dessine. Et sans tricher !' },
  flamant: { nom: 'Le flamant rose', icone: 'flamant', modes: ['ardoise'], regle: 'On dessine sur une jambe.', dessinateur: 'Tiens-toi sur une jambe tant que tu dessines.' },
  duo: { nom: 'Le duo de choc', icone: 'duo', modes: ['ardoise'], regle: 'Une personne d’une autre équipe tient aussi le marqueur.', dessinateur: 'Quelqu’un d’une autre équipe tient le marqueur avec toi.' },
  coude: { nom: 'Le pingouin', icone: 'pingouin', modes: ['ardoise'], regle: 'On dessine les coudes collés au corps.', dessinateur: 'Garde les coudes collés au corps.' },
};

// Défis : toutes les équipes jouent en même temps.
export const DEFIS = {
  bataille: { nom: 'La bataille générale', icone: 'epees', regle: 'Tout le monde dessine le même mot. La première équipe qui trouve prend les points.', type: 'course' },
  encre: { nom: 'La guerre d’encre', icone: 'tache', regle: 'Même mot pour tous. Les autres joueurs lancent des taches sur les dessins adverses.', type: 'course', encre: true, modes: ['gsm'] },
  noir: { nom: 'Le grand noir', icone: 'oeil', regle: 'Même mot pour tous, mais les artistes dessinent sans voir leur trait.', regleArdoise: 'Même mot pour tous, et les artistes ferment les yeux.', type: 'course', gsm: 'aveugle' },
  economie: { nom: 'Les radins du trait', icone: 'troistraits', regle: 'Même mot pour tous, avec quatre traits maximum par dessin.', type: 'course', gsm: 'quatretraits' },
  rafale: { nom: 'La rafale', icone: 'eclair', regle: 'Un maximum de mots faciles en 75 secondes. Un mot trouvé vaut un point.', type: 'rafale', duree: 75 },
  concours: { nom: 'Le concours d’art', icone: 'pinceau', regle: 'Un sujet absurde, 90 secondes, puis tout le monde vote pour son dessin préféré.', type: 'concours', duree: 90, minEquipes: 3 },
};

export const POINTS_CONCOURS = [4, 2];
export const MAX_RAFALE = 5;
export const TACHES_PAR_JOUEUR = 3;

// Remise des prix : phrase au singulier, phrase au pluriel ({n} est le nombre atteint).
export const PRIX = {
  picasso: { titre: 'Pinceau d’or', un: '{n} mot deviné grâce à ses dessins', plus: '{n} mots devinés grâce à ses dessins' },
  eclair: { titre: 'Main éclair', un: 'Un mot trouvé en {n} seconde', plus: 'Un mot trouvé en {n} secondes' },
  brule: { titre: 'Tête brûlée', un: '{n} mot difficile réussi', plus: '{n} mots difficiles réussis' },
  musee: { titre: 'Coqueluche du public', un: '{n} vote au concours d’art', plus: '{n} votes au concours d’art' },
  encre: { titre: 'Lanceur de taches', un: '{n} tache d’encre envoyée', plus: '{n} taches d’encre envoyées' },
  gribouille: { titre: 'Gribouillis sans fin', un: '{n} mètre de trait', plus: '{n} mètres de trait' },
  public: { titre: 'Public en folie', un: '{n} réaction envoyée', plus: '{n} réactions envoyées' },
  courage: { titre: 'Prix du courage', un: 'Des chefs-d’œuvre incompris', plus: 'Des chefs-d’œuvre incompris' },
};

export const REACTIONS = [
  { id: 'rire', e: '😂' }, { id: 'coeur', e: '😍' }, { id: 'feu', e: '🔥' },
  { id: 'choc', e: '😱' }, { id: 'bravo', e: '👏' }, { id: 'tomate', e: '🍅' },
];
