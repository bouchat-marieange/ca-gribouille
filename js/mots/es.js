// Mots en espagnol. Même principe que fr.js : f = facile, m = moyen, d = difficile.

export const THEMES = [
  {
    id: 'metier', nom: 'Profesión', icone: 'mallette',
    f: ['Bombero', 'Panadera', 'Médica', 'Peluquera', 'Policía', 'Cartero', 'Jardinero', 'Pintor', 'Dentista', 'Cocinero', 'Granjera', 'Pescador', 'Payaso', 'Astronauta', 'Albañil', 'Camarera', 'Veterinaria', 'Fotógrafo'],
    m: ['Fontanero', 'Basurera', 'Comadrona', 'Jueza', 'Mago', 'Periodista', 'Piloto de avión', 'Arquitecta', 'Apicultora', 'Bibliotecario', 'Electricista', 'Conductor de autobús', 'Educadora', 'Enfermero de noche', 'Socorrista', 'DJ', 'Fisioterapeuta', 'Florista'],
    d: ['Trabajadora social', 'Community manager', 'Notario', 'Científica de datos', 'Subastador', 'Ventrílocuo', 'Actor de doblaje', 'Sumiller', 'Técnica de sonido', 'Agente secreto', 'Traductora', 'Probador de colchones', 'Influencer', 'Pocero', 'Doble de acción', 'Psicóloga', 'Taxidermista', 'Perfumista'],
  },
  {
    id: 'chanteur', nom: 'Cantante', icone: 'micro',
    f: ['Michael Jackson', 'Elvis Presley', 'Madonna', 'Beyoncé', 'Lady Gaga', 'Bob Marley', 'Freddie Mercury', 'Billie Eilish', 'Ed Sheeran', 'Shakira', 'Daft Punk', 'Rihanna', 'Elton John', 'Julio Iglesias', 'Rosalía', 'Bad Bunny'],
    m: ['Alejandro Sanz', 'Taylor Swift', 'David Bowie', 'Céline Dion', 'Dua Lipa', 'Bruno Mars', 'Ariana Grande', 'Harry Styles', 'Amy Winehouse', 'Prince', 'Eminem', 'Enrique Iglesias', 'David Bisbal', 'Karol G', 'Raphael', 'Ricky Martin'],
    d: ['Lola Flores', 'Camarón de la Isla', 'Björk', 'Nina Simone', 'Manu Chao', 'The Weeknd', 'Rocío Jurado', 'Kurt Cobain', 'C. Tangana', 'Celia Cruz', 'Mecano', 'Estopa', 'Juanes', 'Aitana', 'Quevedo', 'Stromae'],
  },
  {
    id: 'acteur', nom: 'Actor o actriz', icone: 'clap',
    f: ['Charlie Chaplin', 'Marilyn Monroe', 'Leonardo DiCaprio', 'Johnny Depp', 'Jackie Chan', 'Dwayne Johnson', 'Arnold Schwarzenegger', 'Daniel Radcliffe', 'Antonio Banderas', 'Will Smith', 'Emma Watson', 'Tom Holland', 'Rowan Atkinson', 'Sylvester Stallone', 'Zendaya', 'Penélope Cruz'],
    m: ['Brad Pitt', 'Angelina Jolie', 'Scarlett Johansson', 'Morgan Freeman', 'Margot Robbie', 'Keanu Reeves', 'Jim Carrey', 'Javier Bardem', 'Robert Downey Jr.', 'Timothée Chalamet', 'Jenna Ortega', 'Julia Roberts', 'Pedro Pascal', 'Santiago Segura', 'Salma Hayek', 'Cantinflas'],
    d: ['Cate Blanchett', 'Marion Cotillard', 'Al Pacino', 'Meryl Streep', 'Samuel L. Jackson', 'Natalie Portman', 'Cillian Murphy', 'Anthony Hopkins', 'Carmen Maura', 'Rossy de Palma', 'Ricardo Darín', 'Úrsula Corberó', 'Ana de Armas', 'Luis Tosar', 'Álvaro Morte', 'Paco Martínez Soria'],
  },
  {
    id: 'science', nom: 'Científico o científica', icone: 'fiole',
    f: ['Albert Einstein', 'Isaac Newton', 'Marie Curie', 'Galileo Galilei', 'Thomas Edison', 'Leonardo da Vinci', 'Arquímedes', 'Charles Darwin', 'Louis Pasteur', 'Nikola Tesla', 'Stephen Hawking', 'Pitágoras', 'Pedro Duque', 'Benjamin Franklin', 'Graham Bell', 'Los hermanos Wright', 'Samuel Morse'],
    m: ['Copérnico', 'Georges Lemaître', 'Alan Turing', 'Sigmund Freud', 'Ada Lovelace', 'Jane Goodall', 'Alexander Fleming', 'Blaise Pascal', 'Adolphe Sax', 'Hipócrates', 'Santiago Ramón y Cajal', 'Severo Ochoa', 'Louis Braille', 'Rosalind Franklin', 'Iván Pávlov', 'Alfred Nobel'],
    d: ['Gerardus Mercator', 'Andrés Vesalio', 'Hipatia de Alejandría', 'Erwin Schrödinger', 'Dmitri Mendeléyev', 'Niels Bohr', 'Gregor Mendel', 'Katherine Johnson', 'Max Planck', 'Isaac Peral', 'Margarita Salas', 'Carlos Linneo', 'Juan de la Cierva', 'Robert Oppenheimer', 'Miguel Servet', 'Rachel Carson'],
  },
  {
    id: 'sport', nom: 'Deportista', icone: 'medaille',
    f: ['Lionel Messi', 'Cristiano Ronaldo', 'Kylian Mbappé', 'Usain Bolt', 'Michael Jordan', 'Fernando Alonso', 'Rafael Nadal', 'Serena Williams', 'Andrés Iniesta', 'Muhammad Ali', 'Tony Hawk', 'Michael Phelps', 'Roger Federer', 'LeBron James', 'Diego Maradona', 'Carlos Alcaraz'],
    m: ['Pau Gasol', 'Iker Casillas', 'Lewis Hamilton', 'Simone Biles', 'Miguel Induráin', 'Stephen Curry', 'Tiger Woods', 'Marc Márquez', 'Alexia Putellas', 'Max Verstappen', 'Zinédine Zidane', 'Eddy Merckx', 'Lamine Yamal', 'Carolina Marín', 'Mireia Belmonte', 'Aitana Bonmatí'],
    d: ['Nafissatou Thiam', 'Novak Djokovic', 'Björn Borg', 'Carl Lewis', 'Garri Kaspárov', 'Naomi Osaka', 'Nadia Comăneci', 'Severiano Ballesteros', 'Garbiñe Muguruza', 'Saúl Craviotto', 'Ona Carbonell', 'Javier Fernández', 'Carlos Sainz', 'Ángel Nieto', 'Teresa Perales', 'Gervasio Deferr'],
  },
  {
    id: 'marque', nom: 'Mascota de marca', icone: 'etiquette',
    f: ['El muñeco Michelin', 'Ronald McDonald', 'Don Limpio', 'Los M&M’s', 'El conejito Duracell', 'El conejo de Nesquik', 'El tigre Tony', 'Super Mario', 'El Gigante Verde', 'La vaca que ríe', 'El búho de Duolingo', 'Sonic', 'El robot de Android', 'Mister Pringles', 'La vaca de Milka', 'El osito de Haribo'],
    m: ['El coronel Sanders de KFC', 'El cocodrilo de Lacoste', 'El Capitán Pescanova', 'Chester de Cheetos', 'La sirena de Starbucks', 'El mono de Coco Pops', 'El osito Mimosín', 'Crazy Frog', 'La jirafa Geoffrey', 'El toro de Red Bull', 'El gallo de Corn Flakes', 'El gato Félix', 'El toro de Osborne', 'El osito Bimbo', 'Naranjito', 'El muñeco de Lego'],
    d: ['Clippy de Microsoft', 'Fido Dido de 7UP', 'Tux, el pingüino de Linux', 'Octocat de GitHub', 'Snoo de Reddit', 'Kool-Aid Man', 'El tucán Sam', 'La Lechera', 'Cobi', 'Curro de la Expo 92', 'Los Rabbids', 'Pac-Man', 'Mr. Peanut', 'Miss Chiquita', 'Las muñecas de Famosa', 'El lobo del turrón'],
  },
  {
    id: 'perso_film', nom: 'Personaje de cine', icone: 'bobine',
    f: ['Darth Vader', 'Harry Potter', 'Spider-Man', 'Batman', 'Indiana Jones', 'King Kong', 'E.T.', 'Jack Sparrow', 'James Bond', 'Superman', 'Yoda', 'Chewbacca', 'Godzilla', 'Terminator', 'Barbie', 'Wonder Woman'],
    m: ['Gollum', 'Forrest Gump', 'Eduardo Manostijeras', 'Rocky Balboa', 'Hermione Granger', 'Neo de Matrix', 'Willy Wonka', 'Katniss Everdeen', 'El Joker', 'Iron Man', 'Mary Poppins', 'Bitelchús', 'R2-D2', 'Miércoles Addams', 'Freddy Krueger', 'Chucky', 'Dobby'],
    d: ['Amélie', 'Vito Corleone', 'Hannibal Lecter', 'Tyler Durden', 'Furiosa', 'Bridget Jones', 'Marty McFly', 'Norman Bates', 'Dolores Umbridge', 'Torrente', 'La niña de REC', 'El Nota', 'Wilson, el balón', 'Elle Woods', 'Neytiri', 'El Fauno'],
  },
  {
    id: 'perso_livre', nom: 'Personaje de libro o cómic', icone: 'livre',
    f: ['El Principito', 'Pinocho', 'Caperucita Roja', 'Drácula', 'Sherlock Holmes', 'Alicia en el país de las maravillas', 'Robin Hood', 'Peter Pan', 'Cenicienta', 'Tintín', 'Astérix', 'El Zorro', 'Ricitos de Oro', 'El Gato con Botas', 'Frankenstein', 'Don Quijote', 'Pulgarcito'],
    m: ['Quasimodo', 'El capitán Nemo', 'Robinson Crusoe', 'Sancho Panza', 'D’Artagnan', 'Bilbo el Hobbit', 'Mortadelo y Filemón', 'Mafalda', 'Mowgli', 'Moby Dick', 'Matilda', 'El capitán Haddock', 'Tom Sawyer', 'Zipi y Zape', 'El Sombrerero Loco', 'Phileas Fogg', 'Lucky Luke'],
    d: ['Hércules Poirot', 'Don Juan Tenorio', 'El Cid Campeador', 'Dorian Gray', 'El Lazarillo de Tormes', 'El comisario Maigret', 'El doctor Jekyll y el señor Hyde', 'Gregorio Samsa', 'El Gran Hermano', 'La Celestina', 'El Capitán Alatriste', 'Lady Macbeth', 'Manolito Gafotas', 'Daenerys Targaryen', 'Platero', 'Rocinante'],
  },
  {
    id: 'anime', nom: 'Personaje de animación', icone: 'etincelle',
    f: ['Pikachu', 'Bob Esponja', 'Shrek', 'Nemo', 'Elsa', 'Simba', 'Totoro', 'Son Goku', 'Naruto', 'Mickey Mouse', 'Los Minions', 'Homer Simpson', 'Olaf', 'La abeja Maya', 'Los Pitufos', 'Woody', 'Stitch', 'Luffy'],
    m: ['Remy de Ratatouille', 'Buzz Lightyear', 'WALL-E', 'Vaiana', 'Mulán', 'Rapunzel', 'Desdentao', 'Po, el panda', 'Sailor Moon', 'Doraemon', 'Scooby-Doo', 'Vicky el vikingo', 'Hello Kitty', 'Maléfica', 'Cruella de Vil', 'Heidi', 'Mike Wazowski'],
    d: ['Levi Ackerman', 'Light Yagami', 'La princesa Mononoke', 'Ansiedad de Del revés', 'Nezuko', 'Nicky, la aprendiz de bruja', 'Megamind', 'Chihiro', 'Edward Elric', 'Miles Morales', 'David el gnomo', 'Gojo Satoru', 'Sid el perezoso', 'Ponyo', 'Saitama', 'Gru'],
  },
  {
    id: 'film', nom: 'Título de película', icone: 'ticket',
    f: ['Titanic', 'El rey león', 'La guerra de las galaxias', 'Parque Jurásico', 'Tiburón', 'Frozen', 'Cazafantasmas', 'Cars', 'El libro de la selva', 'Avatar', 'Los aristogatos', 'Ratatouille', 'It', 'Solo en casa', '101 dálmatas', 'La Bella y la Bestia'],
    m: ['Matrix', 'Gladiator', 'Regreso al futuro', 'El señor de los anillos', 'Charlie y la fábrica de chocolate', 'El silencio de los corderos', 'La La Land', 'Piratas del Caribe', 'Alien', 'El planeta de los simios', 'Misión imposible', 'Top Gun', 'Mamma Mia!', 'El quinto elemento', 'Ocho apellidos vascos', 'Grease'],
    d: ['Origen', 'Pulp Fiction', 'La naranja mecánica', 'Parásitos', 'Interstellar', 'El club de los poetas muertos', 'El club de la lucha', 'Atrapado en el tiempo', 'La vida es bella', 'El resplandor', 'El show de Truman', 'El laberinto del fauno', 'Mujeres al borde de un ataque de nervios', 'Los otros', 'Campeones', 'Mar adentro'],
  },
  {
    id: 'mythe', nom: 'Personaje mítico', icone: 'trident',
    f: ['Unicornio', 'Dragón', 'Sirena', 'Vampiro', 'Papá Noel', 'Hombre lobo', 'Zeus', 'Cupido', 'Fantasma', 'Zombi', 'Medusa', 'Poseidón', 'El genio de la lámpara', 'Cíclope', 'El Ratoncito Pérez', 'El monstruo del lago Ness', 'Yeti', 'Momia'],
    m: ['Minotauro', 'Centauro', 'Fénix', 'Thor', 'Pegaso', 'Hércules', 'Esfinge', 'Anubis', 'Cerbero', 'Bigfoot', 'Kraken', 'Hades', 'El caballo de Troya', 'Ícaro', 'Los Reyes Magos', 'El rey Arturo', 'El mago Merlín'],
    d: ['Sísifo', 'Narciso', 'El hilo de Ariadna', 'Quimera', 'Atenea', 'Loki', 'Quetzalcóatl', 'La caja de Pandora', 'Baba Yaga', 'El talón de Aquiles', 'Prometeo', 'El Hombre del Saco', 'Edipo', 'Orfeo y Eurídice', 'Gólem', 'El chupacabras', 'La Llorona'],
  },
  {
    id: 'genz', nom: 'Generación Z', icone: 'gsm',
    f: ['Selfi', 'Skibidi toilet', 'Perder un AirPod', 'Crop top', 'Bubble tea', 'Freidora de aire', 'Patinete eléctrico', 'Aro de luz', 'Deslizar a la izquierda', 'Labubu', 'Crocs', 'El vaso Stanley', 'Chocolate de Dubái', 'Historia de Instagram', 'Baile de TikTok', 'Tostada de aguacate'],
    m: ['Hacer ghosting', 'Red flag', 'Crush', 'Estar rayado', 'Six-seven', 'Glow up', 'POV', 'Doomscrolling', 'Rutina de skincare', 'Unboxing', 'Cita de Tinder', 'Stalkear a tu ex', 'BeReal', 'GOAT', 'Photo dump', 'Maratón de series'],
    d: ['Rizz', 'Delulu', 'Slay', 'NPC', 'Farmear aura', 'Brainrot', 'Dar cringe', 'Bed rotting', 'Casi algo', 'Boomer', 'No cap', 'En plan', 'Ser un bro', 'Tocar hierba', 'Que te dé el ick', 'FOMO', 'Protagonista de la película'],
  },
  {
    id: 'meme', nom: 'Meme', icone: 'rire',
    f: ['Nyan Cat', 'Grumpy Cat', 'Doge', 'Trollface', 'El perro de «This is fine»', 'Among Us', 'El plátano pegado a la pared', 'El gato que llora', 'El bebé que baila', 'El tiburón de Ikea', 'La capibara tranquila', 'Keyboard Cat', 'El dab', 'Ice Bucket Challenge', 'Bongo Cat'],
    m: ['Stonks', 'El novio distraído', 'Drake sí, Drake no', 'La mujer que grita al gato', 'Harlem Shake', 'Gangnam Style', 'Success Kid', 'Rickroll', 'Los dos botones', 'Salt Bae', 'El vestido azul o dorado', 'Bernie Sanders con manoplas', 'Mannequin Challenge', 'Dramatic Chipmunk', 'El baile del ataúd'],
    d: ['Hide the Pain Harold', 'Disaster Girl', 'DiCaprio alza su copa', 'Bad Luck Brian', 'Uno no entra en Mordor así como así', 'Roll Safe', 'Philosoraptor', 'Kermit bebiendo té', 'Sad Keanu', 'Spider-Man señala a Spider-Man', 'La señora de las ecuaciones', 'First World Problems', 'La mirada de Chloe', 'Is this a pigeon?', 'El Ecce Homo de Borja'],
  },
  {
    id: 'animal', nom: 'Animal', icone: 'patte',
    f: ['Elefante', 'Jirafa', 'Gato', 'Serpiente', 'Caracol', 'Mariposa', 'Tiburón blanco', 'Cerdo', 'Tortuga', 'Conejo', 'Pingüino', 'Araña', 'Ballena', 'Gallo', 'Pulpo', 'Cocodrilo', 'Cebra', 'Erizo'],
    m: ['Perezoso', 'Flamenco', 'Canguro', 'Camaleón', 'Caballito de mar', 'Castor', 'Murciélago', 'Mapache', 'Langosta', 'Koala', 'Avestruz', 'Oveja', 'Pavo real', 'Hipopótamo', 'Mosquito', 'Topo', 'Camello', 'Paloma mensajera'],
    d: ['Ornitorrinco', 'Ajolote', 'Suricata', 'Pangolín', 'Narval', 'Armadillo', 'Mantis religiosa', 'Carpincho', 'Pez borrón', 'Escarabajo pelotero', 'Zorro del desierto', 'Manatí', 'Okapi', 'Insecto palo', 'Nutria', 'Demonio de Tasmania', 'Tardígrado', 'Pez payaso'],
  },
  {
    id: 'chanson_fr', nom: 'Canción en español', icone: 'note',
    f: ['Los pollitos dicen', 'Feliz Navidad', 'La cucaracha', 'Un elefante se balanceaba', 'Cinco lobitos', 'Estrellita, ¿dónde estás?', 'Despacito', 'Macarena', 'El patio de mi casa', 'La bamba', 'Que llueva, que llueva', 'Cumpleaños feliz', 'Tengo una vaca lechera', 'Campana sobre campana'],
    m: ['Bailando', 'Aserejé', 'La camisa negra', 'La bicicleta', 'Cielito lindo', 'Corazón partío', 'Eres tú', 'Guantanamera', 'Mi gran noche', 'Un beso y una flor', 'Me gustas tú', 'Ojos así', 'Bamboleo'],
    d: ['Mediterráneo', 'Bésame mucho', 'La flaca', 'Hijo de la Luna', 'Malamente', 'Clandestino', 'Como una ola', 'Volver', 'Zapatillas', '19 días y 500 noches', 'Entre dos tierras', 'SloMo', 'Libre'],
  },
  {
    id: 'chanson_en', nom: 'Canción en inglés', icone: 'casque',
    f: ['Yellow Submarine', 'Umbrella', 'Thriller', 'Barbie Girl', 'Baby Shark', 'Eye of the Tiger', 'Jingle Bells', 'Happy', 'Firework', 'Flowers', 'Who Let the Dogs Out', 'Singin’ in the Rain', 'Rocket Man', 'Dynamite', 'Ice Ice Baby', 'Diamonds'],
    m: ['Wrecking Ball', 'Rolling in the Deep', 'Imagine', 'Billie Jean', 'Hotel California', 'Highway to Hell', 'Stairway to Heaven', 'Wannabe', 'Purple Rain', 'I Will Survive', 'Poker Face', 'We Are the Champions', 'Walking on Sunshine', 'Espresso', 'Another Brick in the Wall', 'Bad Guy'],
    d: ['Bohemian Rhapsody', 'Sweet Dreams', 'Wonderwall', 'Somebody That I Used to Know', 'Viva la Vida', 'Blinding Lights', 'Don’t Stop Me Now', 'Levitating', 'Anti-Hero', 'Losing My Religion', 'Creep', 'As It Was', 'Under Pressure', 'Take On Me', 'Let It Be', 'Seven Nation Army'],
  },
  {
    id: 'expression', nom: 'Expresión', icone: 'bulle',
    f: ['Llover a cántaros', 'Estar en las nubes', 'Tener un corazón de oro', 'Mariposas en el estómago', '¿Te ha comido la lengua el gato?', 'Ser pan comido', 'Dar calabazas', 'Estar como una cabra', 'Ponerse como un tomate', 'Comer con los ojos', 'Dormir como un tronco', 'Tener pájaros en la cabeza', 'Echar una mano'],
    m: ['Meter la pata', 'Coger el toro por los cuernos', 'Buscar una aguja en un pajar', 'La guinda del pastel', 'Romper el hielo', 'Buscarle tres pies al gato', 'Tirar la casa por la ventana', 'Tomar el pelo', 'Matar dos pájaros de un tiro', 'Quedarse de piedra', 'Dar gato por liebre', 'Empezar la casa por el tejado', 'Estar entre la espada y la pared'],
    d: ['Cuando las ranas críen pelo', 'Irse por las ramas', 'Marear la perdiz', 'La gota que colma el vaso', 'No tener pelos en la lengua', 'Irse por los cerros de Úbeda', 'Poner los puntos sobre las íes', 'A buenas horas, mangas verdes', 'Ahogarse en un vaso de agua', 'Echar leña al fuego', 'Nadar y guardar la ropa', 'Ser la oveja negra'],
  },
  {
    id: 'belge', nom: 'Muy belga', icone: 'frites',
    f: ['Un cucurucho de patatas fritas', 'Manneken Pis', 'El Atomium', 'Un gofre', 'Mejillones con patatas', 'El León de Waterloo', 'Un paraguas en julio', 'Un bombón', 'El mar del Norte', 'La Grand-Place de Bruselas', 'Una galleta speculoos', 'San Nicolás'],
    m: ['Un puesto de patatas fritas', 'Una cerveza belga', 'Un coche de pedales en la playa', 'El carnaval de Binche', 'Coles de Bruselas', 'Los Diablos Rojos', 'Tomorrowland', 'Los canales de Brujas', 'El tranvía de la costa', 'Diamantes de Amberes', 'Un saxofón', 'El Tour de Flandes'],
    d: ['Un cuadro de Magritte', 'El surrealismo', 'Formar un gobierno', 'La Zinneke Parade', 'Un piso de estudiantes', 'El compromiso a la belga', 'Tres idiomas oficiales', 'El Parlamento Europeo', 'Una casa modernista', 'El retablo de Gante', 'Una llovizna eterna', 'Un atasco en Bruselas'],
  },
];

export const SUJETS_ABSURDES = [
  'Un pato director que llega tarde a su reunión', 'Una patata frita que se enamora de un mejillón', 'Un dinosaurio en el dentista', 'Un unicornio atascado en el tranvía', 'Un fantasma que tiene miedo a la oscuridad', 'Una paloma en una entrevista de trabajo', 'Una jirafa bailando el limbo', 'Un vampiro en la playa', 'Una abuela campeona de breakdance', 'Un cactus que quiere abrazos',
  'Un tiburón vegetariano en un restaurante', 'Un extraterrestre que descubre el queso', 'Un caracol con exceso de velocidad', 'Papá Noel en julio', 'Un robot al que se le quema la tortilla', 'Un gato que da clase a unos ratones', 'Una vaca que salta en paracaídas', 'Un pirata mareado', 'Una oveja en la peluquería', 'Un pulpo tocando la batería',
  'Un ninja muy mal escondido', 'Un cocodrilo con brackets', 'Un calcetín que busca el amor', 'Un oso polar en una sauna', 'Un aguacate en su primera cita', 'Una momia sin papel higiénico', 'Un pingüino que vende helados en el desierto', 'Una bruja con la escoba averiada', 'Una tostadora que quiere dominar el mundo', 'Un hámster levantando pesas',
];
