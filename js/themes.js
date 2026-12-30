// Les catégories du jeu : identifiant, groupe, icône, puis le nom en français, anglais, néerlandais, allemand et espagnol.
// Les mots eux-mêmes sont dans js/mots/xx.js. Pour ajouter une catégorie : une ligne ici, et un bloc « # identifiant » dans chaque langue.
const L = [
  // le vocabulaire de tous les jours
  ['quotidien', 'vie', 'cle', 'Objet du quotidien', 'Everyday object', 'Alledaags voorwerp', 'Alltagsgegenstand', 'Objeto cotidiano'],
  ['corps', 'vie', 'corps', 'Partie du corps', 'Part of the body', 'Lichaamsdeel', 'Körperteil', 'Parte del cuerpo'],
  ['verbe', 'vie', 'courir', 'Verbe d’action', 'Action verb', 'Actiewerkwoord', 'Tätigkeit', 'Verbo de acción'],
  ['metier', 'vie', 'mallette', 'Métier', 'Job', 'Beroep', 'Beruf', 'Profesión'],
  ['fruit', 'vie', 'pomme', 'Fruit ou légume', 'Fruit or vegetable', 'Fruit of groente', 'Obst oder Gemüse', 'Fruta o verdura'],
  ['plat', 'vie', 'assiette', 'Plat', 'Dish', 'Gerecht', 'Gericht', 'Plato'],
  ['vetement', 'vie', 'tenue', 'Vêtement ou accessoire', 'Clothes or accessory', 'Kleding of accessoire', 'Kleidung oder Accessoire', 'Ropa o accesorio'],
  ['ville', 'vie', 'bus', 'En ville et en voyage', 'In town and travelling', 'In de stad en op reis', 'In der Stadt und auf Reisen', 'En la ciudad y de viaje'],
  ['emotion', 'vie', 'coeur', 'Émotion ou sensation', 'Emotion or feeling', 'Emotie of gevoel', 'Gefühl oder Empfindung', 'Emoción o sensación'],
  ['animal', 'vie', 'patte', 'Animal', 'Animal', 'Dier', 'Tier', 'Animal'],
  // avec les enfants : tout y est facile à dessiner
  ['kid_dessin', 'enfants', 'soleil', 'Premiers dessins', 'First drawings', 'Eerste tekeningen', 'Erste Zeichnungen', 'Primeros dibujos'],
  ['kid_jouet', 'enfants', 'toupie', 'Jouets et jeux', 'Toys and games', 'Speelgoed en spelletjes', 'Spielzeug und Spiele', 'Juguetes y juegos'],
  ['kid_ecole', 'enfants', 'cartable', 'À l’école', 'At school', 'Op school', 'In der Schule', 'En el cole'],
  // stars, films et musique
  ['chanteur', 'stars', 'micro', 'Chanteur ou chanteuse', 'Singer', 'Zanger of zangeres', 'Sänger oder Sängerin', 'Cantante'],
  ['acteur', 'stars', 'clap', 'Acteur ou actrice', 'Actor or actress', 'Acteur of actrice', 'Schauspieler oder Schauspielerin', 'Actor o actriz'],
  ['sport', 'stars', 'medaille', 'Sportif ou sportive', 'Sports star', 'Sporter', 'Sportstar', 'Deportista'],
  ['perso_film', 'stars', 'bobine', 'Personnage de film', 'Film character', 'Filmpersonage', 'Filmfigur', 'Personaje de cine'],
  ['perso_livre', 'stars', 'livre', 'Personnage de livre ou de BD', 'Book or comic character', 'Personage uit boek of strip', 'Buch- oder Comicfigur', 'Personaje de libro o cómic'],
  ['anime', 'stars', 'etincelle', 'Personnage d’animé ou d’animation', 'Cartoon or anime character', 'Teken- of animefiguur', 'Zeichentrick- oder Animefigur', 'Personaje de animación'],
  ['film', 'stars', 'ticket', 'Titre de film', 'Film title', 'Filmtitel', 'Filmtitel', 'Título de película'],
  ['chanson_fr', 'stars', 'note', 'Chanson en français', 'Nursery rhyme or carol', 'Nederlandstalig lied', 'Deutsches Lied', 'Canción en español'],
  ['chanson_en', 'stars', 'casque', 'Chanson en anglais', 'Hit song', 'Engelstalig lied', 'Englisches Lied', 'Canción en inglés'],
  ['popculture', 'stars', 'etoile', 'Pop culture', 'Pop culture', 'Popcultuur', 'Popkultur', 'Cultura pop'],
  // geek, web et culture
  ['geek', 'monde', 'manette', 'Geek', 'Geek', 'Geek', 'Geek', 'Friki'],
  ['genz', 'monde', 'gsm', 'Référence Gen Z', 'Gen Z reference', 'Gen Z', 'Gen Z', 'Generación Z'],
  ['meme', 'monde', 'rire', 'Mème', 'Meme', 'Meme', 'Meme', 'Meme'],
  ['marque', 'monde', 'etiquette', 'Mascotte de marque', 'Brand mascot', 'Merkmascotte', 'Markenmaskottchen', 'Mascota de marca'],
  ['science', 'monde', 'fiole', 'Scientifique', 'Scientist', 'Wetenschapper', 'Wissenschaftler', 'Científico o científica'],
  ['mythe', 'monde', 'trident', 'Personnage mythique', 'Mythical being', 'Mythisch wezen', 'Fabelwesen und Mythen', 'Personaje mítico'],
  ['expression', 'monde', 'bulle', 'Expression', 'Saying', 'Uitdrukking', 'Redewendung', 'Expresión'],
  ['belge', 'monde', 'frites', 'Belgitude', 'Very Belgian', 'Typisch Belgisch', 'Typisch belgisch', 'Muy belga'],
];
export const CATEGORIES = L.map(([id, groupe, icone, fr, en, nl, de, es]) => ({ id, groupe, icone, noms: { fr, en, nl, de, es } }));
// Icônes proposées pour une catégorie créée par l'utilisateur
export const ICONES_PERSO = ['etoile', 'coeur', 'cle', 'pomme', 'assiette', 'tenue', 'bus', 'courir', 'patte', 'soleil', 'toupie', 'cartable', 'manette', 'globe', 'livre', 'note', 'fiole', 'medaille', 'mallette', 'bulle', 'clap', 'etiquette', 'trident', 'rire'];
