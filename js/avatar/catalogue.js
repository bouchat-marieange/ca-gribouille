// Tout ce qu'on peut choisir pour son personnage.
export const PEAUX = ['#FFD9B8', '#F2B98A', '#C98A5B', '#8C5A3C', '#5A3825', '#FFC31F', '#FF8A1F', '#EE3E32', '#FF7DA8', '#F3B6FF', '#8B42E3', '#3358F4', '#1FC4E8', '#2BB673', '#A3D92B', '#FDFDFF', '#9AA0B5', '#3A3748'];
export const TEINTES = ['#24222E', '#5A3825', '#A5632A', '#F2C14E', '#E8532F', '#FDFDFF', '#FF5FA2', '#EE3E32', '#FF8A1F', '#5BD636', '#19C9B7', '#3358F4', '#8B42E3', 'arc'];

const o = (s) => s.split('|').map((x) => { const [id, nom] = x.split(':'); return { id, nom }; });

export const OPTIONS = {
  forme: o('haricot:Haricot|boule:Boule|cube:Chamallow|poire:Poire|costaud:Costaud|perche:Grande perche'),
  motif: o('uni:Uni|ventre:Ventre clair|rayures:Rayures|pois:Pois|leopard:Léopard|coeurs:Cœurs|eclairs:Éclairs|damier:Damier|camouflage:Camouflage|galaxie:Galaxie|degrade:Dégradé|vache:Vache'),
  yeux: o('ronds:Ronds|mignons:Tout mignons|endormis:Endormis|cils:Diva|coleres:Fâchés|loucheur:Loucheur|cyclope:Cyclope|triple:Trois yeux|etoiles:Étoiles|coeurs:Amoureux|spirales:Hypnotisés|robot:Robot|croix:K.-O.|chat:Félins'),
  bouche: o('sourire:Sourire|rire:Éclat de rire|langue:Langue tirée|chat:Moue de chat|vampire:Vampire|lapin:Dents de lapin|dorees:Dents en or|bisou:Bisou|oh:Oh !|zigzag:Gêné|boude:Boudeur|appareil:Appareil dentaire'),
  cheveux: o('aucun:Rien du tout|crete:Crête punk|pics:Pics|afro:Afro|palmier:Palmier|couettes:Couettes|macarons:Macarons|mulet:Mulet|dreads:Dreadlocks|carre:Carré|boucles:Bouclettes|queue:Queue-de-cheval|houppe:Houppe|moine:Moine|flamme:En feu|nouilles:Nouilles'),
  chapeau: o('aucun:Rien du tout|frites:Cornet de frites|helice:Casquette à hélice|couronne:Couronne|canard:Canard|hautdeforme:Haut-de-forme|bonnet:Bonnet|viking:Viking|sorciere:Sorcière|toque:Toque|melon:Chapeau melon|cowboy:Cow-boy|chat:Oreilles de chat|licorne:Licorne|diable:Cornes|aureole:Auréole|antennes:Antennes|pizza:Pizza|gateau:Gâteau|champignon:Champignon|oeuf:Œuf au plat|cactus:Cactus|pieuvre:Pieuvre|parapluie:Parapluie|casque:Casque audio'),
  lunettes: o('aucun:Rien du tout|rondes:Rondes|coeur:Cœurs|etoile:Étoiles|pixel:Pixels|trois_d:3D|ski:Masque de ski|laser:Visière laser|monocle:Monocle|pirate:Cache-œil|star:Star de ciné'),
  nez: o('aucun:Rien du tout|bouton:Petit bouton|clown:Clown|groin:Groin|bec:Bec|carotte:Carotte|trompe:Trompe|pomme:Pomme de Magritte'),
  visage: o('aucun:Rien du tout|joues:Joues roses|taches:Taches de rousseur|piercings:Piercings|dali:Moustache Dalí|broussaille:Grosse moustache|barbe:Barbe|guerre:Peinture de guerre|sparadrap:Sparadrap|eclair:Éclair glam|larmes:Maquillage gothique|coeur:Cœur tatoué'),
  tenue: o('aucun:Rien du tout|mariniere:Marinière|salopette:Salopette|perfecto:Perfecto clouté|smoking:Smoking|tutu:Tutu|kilt:Kilt|hawaii:Chemise hawaïenne|noel:Pull moche|sport:Maillot 10|astronaute:Astronaute|squelette:Squelette'),
  cou: o('aucun:Rien du tout|noeud:Nœud papillon|cravate:Cravate|echarpe:Écharpe|clous:Collier à pointes|chaine:Chaîne en or|fraise:Fraise royale|fleurs:Collier de fleurs|bandana:Bandana|grelot:Grelot'),
  dos: o('aucun:Rien du tout|ange:Ailes d’ange|dragon:Ailes de dragon|papillon:Ailes de papillon|cape:Cape|jetpack:Jetpack|tortue:Carapace|requin:Aileron|guitare:Guitare|ballons:Ballons'),
  main: o('aucun:Rien du tout|pinceau:Pinceau|micro:Micro|sabre:Sabre laser|baguette:Baguette magique|glace:Glace|gaufre:Gaufre|poulet:Poulet en plastique|sucette:Sucette|epee:Épée-crayon|pancarte:Pancarte|gant:Main en mousse'),
  pieds: o('nus:Pieds nus|baskets:Baskets|punk:Rangers|bottes:Bottes de pluie|lapin:Chaussons lapin|palmes:Palmes|rollers:Rollers|sabots:Sabots'),
  humeur: o('mignon:Mignon|punk:Punk|dejante:Déjanté|zen:Zen|diva:Diva|timide:Timide|robot:Robot|disco:Disco'),
};

// Onglets de l'éditeur, dans l'ordre où on construit un personnage.
export const ONGLETS = [
  { id: 'look', nom: 'Styles', type: 'styles' },
  { id: 'corps', nom: 'Corps', champs: ['forme', 'peau', 'motif', 'motifC'] },
  { id: 'tete', nom: 'Visage', champs: ['yeux', 'bouche', 'nez', 'visage'] },
  { id: 'cheveux', nom: 'Cheveux', champs: ['cheveuxC', 'cheveux'] },
  { id: 'chapeau', nom: 'Chapeau', champs: ['chapeau'] },
  { id: 'lunettes', nom: 'Lunettes', champs: ['lunettes'] },
  { id: 'tenue', nom: 'Tenue', champs: ['tenueC', 'tenue', 'cou'] },
  { id: 'accessoires', nom: 'Bazar', champs: ['main', 'dos', 'pieds'] },
  { id: 'humeur', nom: 'Caractère', champs: ['humeur'] },
];
export const TITRES = { forme: 'Forme', peau: 'Couleur', motif: 'Motif', motifC: 'Couleur du motif', yeux: 'Yeux', bouche: 'Bouche', nez: 'Nez', visage: 'Détails', cheveuxC: 'Couleur', cheveux: 'Coupe', chapeau: 'Chapeau', lunettes: 'Lunettes', tenueC: 'Couleur', tenue: 'Vêtement', cou: 'Autour du cou', main: 'Dans la main', dos: 'Dans le dos', pieds: 'Aux pieds', humeur: 'Sa façon de bouger' };

export const DEFAUT = { forme: 'haricot', peau: 5, motif: 'uni', motifC: 7, yeux: 'ronds', bouche: 'sourire', nez: 'aucun', visage: 'aucun', cheveux: 'aucun', cheveuxC: 0, chapeau: 'aucun', lunettes: 'aucun', tenue: 'aucun', tenueC: 11, cou: 'aucun', dos: 'aucun', main: 'aucun', pieds: 'baskets', humeur: 'mignon' };

// Styles tout faits : un clic, puis on bricole.
export const STYLES = [
  { nom: 'Mignon', a: { forme: 'boule', peau: 8, motif: 'ventre', motifC: 5, yeux: 'mignons', bouche: 'chat', visage: 'joues', chapeau: 'chat', cou: 'grelot', pieds: 'lapin', humeur: 'mignon' } },
  { nom: 'Punk', a: { forme: 'haricot', peau: 0, yeux: 'coleres', bouche: 'dorees', visage: 'piercings', cheveux: 'crete', cheveuxC: 9, tenue: 'perfecto', tenueC: 0, cou: 'clous', pieds: 'punk', main: 'micro', humeur: 'punk' } },
  { nom: 'Déjanté', a: { forme: 'costaud', peau: 14, motif: 'pois', motifC: 6, yeux: 'spirales', bouche: 'langue', cheveux: 'nouilles', cheveuxC: 3, chapeau: 'oeuf', cou: 'fraise', main: 'poulet', pieds: 'palmes', humeur: 'dejante' } },
  { nom: 'Rock star', a: { forme: 'perche', peau: 2, yeux: 'ronds', bouche: 'rire', cheveux: 'mulet', cheveuxC: 3, lunettes: 'star', visage: 'eclair', tenue: 'perfecto', tenueC: 12, dos: 'guitare', pieds: 'punk', humeur: 'disco' } },
  { nom: 'Belge', a: { forme: 'poire', peau: 1, yeux: 'ronds', bouche: 'sourire', nez: 'pomme', chapeau: 'melon', visage: 'joues', tenue: 'smoking', tenueC: 0, cou: 'cravate', main: 'gaufre', pieds: 'bottes', humeur: 'timide' } },
  { nom: 'Reine du drame', a: { forme: 'poire', peau: 3, yeux: 'cils', bouche: 'bisou', cheveux: 'afro', cheveuxC: 6, chapeau: 'couronne', tenue: 'tutu', tenueC: 6, cou: 'chaine', main: 'baguette', dos: 'papillon', pieds: 'baskets', humeur: 'diva' } },
  { nom: 'Monstre', a: { forme: 'cube', peau: 10, motif: 'leopard', motifC: 9, yeux: 'triple', bouche: 'vampire', chapeau: 'diable', dos: 'dragon', cheveux: 'aucun', pieds: 'nus', main: 'sucette', humeur: 'dejante' } },
  { nom: 'Vers l’infini', a: { forme: 'cube', peau: 15, yeux: 'robot', bouche: 'zigzag', chapeau: 'antennes', tenue: 'astronaute', tenueC: 8, dos: 'jetpack', main: 'sabre', pieds: 'bottes', humeur: 'robot' } },
  { nom: 'Vacances', a: { forme: 'boule', peau: 6, yeux: 'endormis', bouche: 'sourire', nez: 'bec', chapeau: 'parapluie', lunettes: 'coeur', tenue: 'hawaii', tenueC: 10, cou: 'fleurs', main: 'glace', pieds: 'palmes', humeur: 'zen' } },
  { nom: 'Gothique', a: { forme: 'perche', peau: 15, yeux: 'chat', bouche: 'boude', cheveux: 'carre', cheveuxC: 0, visage: 'larmes', chapeau: 'sorciere', tenue: 'squelette', tenueC: 0, cou: 'clous', dos: 'cape', pieds: 'punk', humeur: 'timide' } },
];

const hasard = (l) => l[Math.floor(Math.random() * l.length)];
export function auHasard() {
  const a = { ...DEFAUT };
  a.peau = Math.floor(Math.random() * PEAUX.length);
  a.motifC = Math.floor(Math.random() * TEINTES.length);
  a.cheveuxC = Math.floor(Math.random() * TEINTES.length);
  a.tenueC = Math.floor(Math.random() * (TEINTES.length - 1));
  // Tout empiler rend le personnage illisible : chaque accessoire a ses chances.
  const chances = { motif: 0.45, cheveux: 0.6, chapeau: 0.6, lunettes: 0.35, nez: 0.3, visage: 0.5, tenue: 0.7, cou: 0.45, dos: 0.4, main: 0.65 };
  for (const [k, l] of Object.entries(OPTIONS)) a[k] = k in chances ? (Math.random() < chances[k] ? hasard(l.slice(1)).id : l[0].id) : hasard(l).id;
  return a;
}
// Un GSM peut envoyer n'importe quoi : on ne garde que ce qui existe.
export function valider(a) {
  const r = { ...DEFAUT };
  if (!a || typeof a !== 'object') return r;
  for (const [k, l] of Object.entries(OPTIONS)) if (l.some((x) => x.id === a[k])) r[k] = a[k];
  if (Number.isInteger(a.peau) && PEAUX[a.peau]) r.peau = a.peau;
  for (const k of ['motifC', 'cheveuxC', 'tenueC']) if (Number.isInteger(a[k]) && TEINTES[a[k]]) r[k] = a[k];
  return r;
}
