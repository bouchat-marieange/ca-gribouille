// Mots en néerlandais (de Belgique). Même principe que fr.js : f = facile, m = moyen, d = difficile.

export const THEMES = [
  {
    id: 'metier', nom: 'Beroep', icone: 'mallette',
    f: ['Brandweerman', 'Bakker', 'Dokter', 'Kapster', 'Politieagent', 'Postbode', 'Tuinier', 'Schilder', 'Tandarts', 'Kok', 'Boerin', 'Visser', 'Clown', 'Astronaut', 'Metselaar', 'Serveerster', 'Dierenarts', 'Fotografe'],
    m: ['Loodgieter', 'Vuilnisman', 'Vroedvrouw', 'Rechter', 'Goochelaar', 'Journalist', 'Piloot', 'Architect', 'Imker', 'Bibliothecaris', 'Elektricien', 'Buschauffeur', 'Leerkracht', 'Nachtverpleger', 'Redder aan zee', 'Dj', 'Kinesist', 'Bloemist'],
    d: ['Maatschappelijk werker', 'Communitymanager', 'Notaris', 'Datawetenschapper', 'Veilingmeester', 'Buikspreker', 'Stemacteur', 'Sommelier', 'Geluidstechnicus', 'Geheim agent', 'Vertaalster', 'Matrassentester', 'Influencer', 'Rioolwerker', 'Stuntman', 'Psycholoog', 'Dierenopzetter', 'Parfumeur'],
  },
  {
    id: 'chanteur', nom: 'Zanger of zangeres', icone: 'micro',
    f: ['Michael Jackson', 'Elvis Presley', 'Stromae', 'Madonna', 'Beyoncé', 'Lady Gaga', 'Bob Marley', 'Freddie Mercury', 'Billie Eilish', 'Ed Sheeran', 'Shakira', 'Daft Punk', 'Rihanna', 'Elton John', 'K3', 'Taylor Swift'],
    m: ['Angèle', 'Clouseau', 'David Bowie', 'Céline Dion', 'Jacques Brel', 'Dua Lipa', 'Bruno Mars', 'Ariana Grande', 'Harry Styles', 'Amy Winehouse', 'Prince', 'Eminem', 'André Hazes', 'Helmut Lotti', 'Adele', 'Tina Turner'],
    d: ['Arno', 'Selah Sue', 'Björk', 'Nina Simone', 'Pommelien Thijs', 'The Weeknd', 'Bart Peeters', 'Kurt Cobain', 'Natalia', 'Bad Bunny', 'Eddy Wally', 'Will Tura', 'Bazart', 'Rosalía', 'Raymond van het Groenewoud', 'Golden Earring'],
  },
  {
    id: 'acteur', nom: 'Acteur of actrice', icone: 'clap',
    f: ['Charlie Chaplin', 'Marilyn Monroe', 'Leonardo DiCaprio', 'Johnny Depp', 'Jackie Chan', 'Dwayne Johnson', 'Arnold Schwarzenegger', 'Daniel Radcliffe', 'Jean-Claude Van Damme', 'Will Smith', 'Emma Watson', 'Tom Holland', 'Rowan Atkinson', 'Sylvester Stallone', 'Zendaya', 'Bruce Lee'],
    m: ['Brad Pitt', 'Angelina Jolie', 'Scarlett Johansson', 'Morgan Freeman', 'Margot Robbie', 'Keanu Reeves', 'Jim Carrey', 'Matthias Schoenaerts', 'Robert Downey Jr.', 'Timothée Chalamet', 'Jenna Ortega', 'Julia Roberts', 'Pedro Pascal', 'Audrey Hepburn', 'Tom Cruise', 'Jan Decleir'],
    d: ['Cate Blanchett', 'Marion Cotillard', 'Al Pacino', 'Meryl Streep', 'Samuel L. Jackson', 'Natalie Portman', 'Cillian Murphy', 'Anthony Hopkins', 'Veerle Baetens', 'Carice van Houten', 'Rutger Hauer', 'Koen De Bouw', 'Famke Janssen', 'Whoopi Goldberg', 'Stany Crets', 'Adil El Arbi'],
  },
  {
    id: 'science', nom: 'Wetenschapper', icone: 'fiole',
    f: ['Albert Einstein', 'Isaac Newton', 'Marie Curie', 'Galileo Galilei', 'Thomas Edison', 'Leonardo da Vinci', 'Archimedes', 'Charles Darwin', 'Louis Pasteur', 'Nikola Tesla', 'Stephen Hawking', 'Pythagoras', 'Dirk Frimout', 'Benjamin Franklin', 'Graham Bell', 'De gebroeders Wright', 'Samuel Morse'],
    m: ['Copernicus', 'Georges Lemaître', 'Alan Turing', 'Sigmund Freud', 'Ada Lovelace', 'Jane Goodall', 'Alexander Fleming', 'Blaise Pascal', 'Adolphe Sax', 'Hippocrates', 'Antoni van Leeuwenhoek', 'Christiaan Huygens', 'Louis Braille', 'Rosalind Franklin', 'Ivan Pavlov', 'Alfred Nobel'],
    d: ['Gerardus Mercator', 'Andreas Vesalius', 'Simon Stevin', 'Erwin Schrödinger', 'Dmitri Mendelejev', 'Niels Bohr', 'Gregor Mendel', 'Katherine Johnson', 'Max Planck', 'Ernest Solvay', 'Leo Baekeland', 'Carl Linnaeus', 'Ingrid Daubechies', 'Robert Oppenheimer', 'Rembert Dodoens', 'Peter Piot'],
  },
  {
    id: 'sport', nom: 'Sporter', icone: 'medaille',
    f: ['Lionel Messi', 'Cristiano Ronaldo', 'Kylian Mbappé', 'Usain Bolt', 'Michael Jordan', 'Eddy Merckx', 'Rafael Nadal', 'Serena Williams', 'Eden Hazard', 'Mohamed Ali', 'Tony Hawk', 'Michael Phelps', 'Roger Federer', 'LeBron James', 'Johan Cruijff', 'Max Verstappen'],
    m: ['Nafissatou Thiam', 'Romelu Lukaku', 'Kevin De Bruyne', 'Kim Clijsters', 'Thibaut Courtois', 'Tom Boonen', 'Lewis Hamilton', 'Simone Biles', 'Remco Evenepoel', 'Stephen Curry', 'Tiger Woods', 'Jacky Ickx', 'Wout van Aert', 'Justine Henin', 'Mathieu van der Poel', 'Sven Nys'],
    d: ['Nina Derwael', 'Novak Djokovic', 'Emma Meesseman', 'Björn Borg', 'Carl Lewis', 'Philippe Gilbert', 'Garry Kasparov', 'Naomi Osaka', 'Nadia Comăneci', 'Bashir Abdi', 'Tia Hellebaut', 'Tessa Wullaert', 'Lotte Kopecky', 'Ulla Werbrouck', 'Sifan Hassan', 'Epke Zonderland'],
  },
  {
    id: 'marque', nom: 'Merkmascotte', icone: 'etiquette',
    f: ['Het Michelinmannetje', 'Ronald McDonald', 'Mr. Proper', 'De M&M’s', 'Het Duracell-konijn', 'Het Nesquik-konijn', 'Tony de tijger', 'Super Mario', 'De Groene Reus', 'La vache qui rit', 'De Duolingo-uil', 'Sonic', 'De Android-robot', 'Mister Pringles', 'De Milka-koe', 'De gouden Haribo-beer'],
    m: ['Colonel Sanders van KFC', 'De Lacoste-krokodil', 'Kapitein Iglo', 'Chester van Cheetos', 'De Starbucks-zeemeermin', 'Coco de aap', 'De Robijn-beer', 'Crazy Frog', 'Geoffrey de giraf', 'De stier van Red Bull', 'De olifant van Côte d’Or', 'De haan van Corn Flakes', 'Felix de kat', 'Miss Chiquita', 'Het Lego-mannetje', 'Bumba'],
    d: ['Clippy van Microsoft', 'Fido Dido van 7UP', 'Tux de Linux-pinguïn', 'Octocat van GitHub', 'Snoo van Reddit', 'Kool-Aid Man', 'De toekan van Froot Loops', 'Het melkmeisje', 'Kabouter Plop', 'Loeki de Leeuw', 'De Rabbids', 'Mr. Peanut', 'Pac-Man', 'Langnek van de Efteling', 'Holle Bolle Gijs', 'De Leonidas-krijger'],
  },
  {
    id: 'perso_film', nom: 'Filmpersonage', icone: 'bobine',
    f: ['Darth Vader', 'Harry Potter', 'Spider-Man', 'Batman', 'Indiana Jones', 'King Kong', 'E.T.', 'Jack Sparrow', 'James Bond', 'Superman', 'Yoda', 'Chewbacca', 'Godzilla', 'Terminator', 'Barbie', 'Wonder Woman'],
    m: ['Gollem', 'Forrest Gump', 'Edward Scissorhands', 'Rocky Balboa', 'Hermelien Griffel', 'Neo uit The Matrix', 'Willy Wonka', 'Katniss Everdeen', 'The Joker', 'Iron Man', 'Mary Poppins', 'Beetlejuice', 'R2-D2', 'Wednesday Addams', 'Freddy Krueger', 'Chucky', 'Dobby'],
    d: ['Amélie Poulain', 'Vito Corleone', 'Hannibal Lecter', 'Tyler Durden', 'Furiosa', 'Bridget Jones', 'Marty McFly', 'Norman Bates', 'Dorothea Omber', 'Borat', 'Léon de huurmoordenaar', 'The Dude', 'Wilson de volleybal', 'Elle Woods', 'Neytiri', 'Daens'],
  },
  {
    id: 'perso_livre', nom: 'Personage uit boek of strip', icone: 'livre',
    f: ['De Kleine Prins', 'Pinokkio', 'Roodkapje', 'Dracula', 'Sherlock Holmes', 'Alice in Wonderland', 'Robin Hood', 'Peter Pan', 'Assepoester', 'Kuifje', 'Asterix', 'Zorro', 'Goudlokje', 'De Gelaarsde Kat', 'Frankenstein', 'Klein Duimpje', 'Lucky Luke'],
    m: ['Quasimodo', 'Kapitein Nemo', 'Robinson Crusoe', 'Don Quichot', 'Suske en Wiske', 'Bilbo de Hobbit', 'Jommeke', 'Lambik', 'Mowgli', 'Moby Dick', 'Matilda', 'Kapitein Haddock', 'Tom Sawyer', 'Guust Flater', 'De Gekke Hoedenmaker', 'Pippi Langkous', 'Nijntje'],
    d: ['Hercule Poirot', 'Dik Trom', 'Reinaert de Vos', 'Dorian Gray', 'De Rode Ridder', 'Commissaris Maigret', 'Dokter Jekyll en mister Hyde', 'Gregor Samsa', 'Big Brother', 'Tijl Uilenspiegel', 'Nero', 'Lady Macbeth', 'Nils Holgersson', 'Daenerys Targaryen', 'Kiekeboe', 'Professor Barabas'],
  },
  {
    id: 'anime', nom: 'Teken- of animefiguur', icone: 'etincelle',
    f: ['Pikachu', 'SpongeBob', 'Shrek', 'Nemo', 'Elsa', 'Simba', 'Totoro', 'Son Goku', 'Naruto', 'Mickey Mouse', 'De Minions', 'Homer Simpson', 'Olaf', 'Maya de Bij', 'De Smurfen', 'Woody', 'Stitch', 'Luffy'],
    m: ['Remy uit Ratatouille', 'Buzz Lightyear', 'WALL-E', 'Vaiana', 'Mulan', 'Rapunzel', 'Tandloos', 'Po de panda', 'Sailor Moon', 'Doraemon', 'Scooby-Doo', 'Wickie de Viking', 'Hello Kitty', 'Maleficent', 'Cruella De Vil', 'Tom en Jerry', 'Mike Wazowski'],
    d: ['Levi Ackerman', 'Light Yagami', 'Prinses Mononoke', 'Bing Bong', 'Nezuko', 'Kiki de heks', 'Megamind', 'Chihiro', 'Edward Elric', 'Miles Morales', 'Alfred Jodocus Kwak', 'Gojo Satoru', 'Sid de luiaard', 'Ponyo', 'Saitama', 'Gru'],
  },
  {
    id: 'film', nom: 'Filmtitel', icone: 'ticket',
    f: ['Titanic', 'De Leeuwenkoning', 'Star Wars', 'Jurassic Park', 'Jaws', 'Frozen', 'Ghostbusters', 'Cars', 'Jungle Book', 'Avatar', 'De Aristokatten', 'Ratatouille', 'It', 'Home Alone', '101 Dalmatiërs', 'Belle en het Beest'],
    m: ['The Matrix', 'Gladiator', 'Back to the Future', 'The Lord of the Rings', 'Charlie and the Chocolate Factory', 'The Silence of the Lambs', 'La La Land', 'Pirates of the Caribbean', 'Alien', 'Planet of the Apes', 'Mission: Impossible', 'Top Gun', 'Mamma Mia!', 'The Fifth Element', 'Loft', 'Grease'],
    d: ['Inception', 'Pulp Fiction', 'A Clockwork Orange', 'Parasite', 'Interstellar', 'Dead Poets Society', 'Fight Club', 'Groundhog Day', 'De helaasheid der dingen', 'Rundskop', 'The Shining', 'The Truman Show', 'De zaak Alzheimer', 'Zwartboek', 'Turks fruit', 'The Broken Circle Breakdown'],
  },
  {
    id: 'mythe', nom: 'Mythisch wezen', icone: 'trident',
    f: ['Eenhoorn', 'Draak', 'Zeemeermin', 'Vampier', 'Kerstman', 'Weerwolf', 'Zeus', 'Cupido', 'Spook', 'Zombie', 'Medusa', 'Poseidon', 'Geest uit de lamp', 'Cycloop', 'De tandenfee', 'Het monster van Loch Ness', 'Yeti', 'Mummie'],
    m: ['Minotaurus', 'Centaur', 'Feniks', 'Thor', 'Pegasus', 'Hercules', 'Sfinx', 'Anubis', 'Cerberus', 'Bigfoot', 'Kraken', 'Hades', 'Het paard van Troje', 'Icarus', 'Aphrodite', 'Koning Arthur', 'Merlijn de tovenaar'],
    d: ['Sisyphus', 'Narcissus', 'De draad van Ariadne', 'Chimaera', 'Athena', 'Loki', 'Quetzalcoatl', 'De doos van Pandora', 'Baba Jaga', 'De achilleshiel', 'Prometheus', 'Kabouter', 'Oedipus', 'Orpheus en Eurydice', 'Golem', 'Het Ros Beiaard', 'Lange Wapper'],
  },
  {
    id: 'genz', nom: 'Gen Z', icone: 'gsm',
    f: ['Selfie', 'Skibidi toilet', 'Een AirPod kwijt zijn', 'Croptop', 'Bubbeltea', 'Airfryer', 'Elektrische step', 'Ringlamp', 'Naar links swipen', 'Labubu', 'Crocs', 'Stanley-drinkbeker', 'Dubaichocolade', 'Instagramstory', 'TikTokdansje', 'Fatbike'],
    m: ['Iemand ghosten', 'Red flag', 'Crush', 'Salty zijn', 'Six-seven', 'Glow-up', 'POV', 'Doomscrollen', 'Skincareroutine', 'Unboxing', 'Tinderdate', 'Je ex stalken', 'BeReal', 'GOAT', 'Photo dump', 'Een serie bingewatchen'],
    d: ['Rizz', 'Delulu', 'Slay', 'NPC', 'Aura farming', 'Brainrot', 'Cringe', 'Bed rotting', 'Situationship', 'Boomer', 'No cap', 'Goofy', 'Bestie', 'Touch grass', 'De ick krijgen', 'FOMO', 'Main character'],
  },
  {
    id: 'meme', nom: 'Meme', icone: 'rire',
    f: ['Nyan Cat', 'Grumpy Cat', 'Doge', 'Trollface', 'De hond “This is fine”', 'Among Us', 'De banaan aan de muur', 'De huilende kat', 'De dansende baby', 'De haai van Ikea', 'De relaxte capibara', 'Keyboard Cat', 'De dab', 'Ice Bucket Challenge', 'Bongo Cat'],
    m: ['Stonks', 'De afgeleide vriend', 'Drake ja, Drake nee', 'De vrouw die naar de kat roept', 'Harlem Shake', 'Gangnam Style', 'Success Kid', 'Rickroll', 'De twee knoppen', 'Salt Bae', 'De blauwe of gouden jurk', 'Bernie Sanders met wanten', 'Mannequin Challenge', 'Dramatic Chipmunk', 'Coffin Dance'],
    d: ['Hide the Pain Harold', 'Disaster Girl', 'DiCaprio heft het glas', 'Bad Luck Brian', 'Je wandelt Mordor niet zomaar binnen', 'Roll Safe', 'Philosoraptor', 'Kermit drinkt thee', 'Sad Keanu', 'Spider-Man wijst naar Spider-Man', 'De vrouw met de formules', 'First World Problems', 'De blik van Chloe', 'Is this a pigeon?', 'Expanding Brain'],
  },
  {
    id: 'animal', nom: 'Dier', icone: 'patte',
    f: ['Olifant', 'Giraf', 'Kat', 'Slang', 'Slak', 'Vlinder', 'Haai', 'Varken', 'Schildpad', 'Konijn', 'Pinguïn', 'Spin', 'Walvis', 'Haan', 'Octopus', 'Krokodil', 'Zebra', 'Egel'],
    m: ['Luiaard', 'Flamingo', 'Kangoeroe', 'Kameleon', 'Zeepaardje', 'Bever', 'Vleermuis', 'Wasbeer', 'Kreeft', 'Koala', 'Struisvogel', 'Schaap', 'Pauw', 'Nijlpaard', 'Mug', 'Mol', 'Dromedaris', 'Postduif'],
    d: ['Vogelbekdier', 'Axolotl', 'Stokstaartje', 'Schubdier', 'Narwal', 'Gordeldier', 'Bidsprinkhaan', 'Capibara', 'Blobvis', 'Mestkever', 'Fennek', 'Zeekoe', 'Okapi', 'Wandelende tak', 'Otter', 'Tasmaanse duivel', 'Beerdiertje', 'Anemoonvis'],
  },
  {
    id: 'chanson_fr', nom: 'Nederlandstalig lied', icone: 'note',
    f: ['Vader Jacob', 'Zie de maan schijnt door de bomen', 'Alle eendjes zwemmen in het water', 'Hoedje van papier', 'Slaap, kindje, slaap', 'De wielen van de bus', 'Klein klein kleutertje', 'Zie ginds komt de stoomboot', 'Laat de zon in je hart', 'Lang zal ze leven', 'In de maneschijn', 'Schipper, mag ik overvaren'],
    m: ['Laat me nu toch niet alleen', 'Daar gaat ze', 'Alle kleuren', 'Mia', 'Het is een nacht', 'Oya lélé', 'Suzanne', 'Dansen aan zee', 'Ik hou van u', 'Heyah mama', 'De vogeltjesdans', 'Dag vreemde man'],
    d: ['Zij gelooft in mij', 'Iedereen is van de wereld', 'Vlaanderen boven', 'Eenzaam zonder jou', 'Mijn vlakke land', 'Zo mooi, zo blond en zo alleen', 'Pastorale', 'Testament', 'Goud', 'Lieve kleine piranha', 'Tuintje in mijn hart', 'Bloed, zweet en tranen'],
  },
  {
    id: 'chanson_en', nom: 'Engelstalig lied', icone: 'casque',
    f: ['Yellow Submarine', 'Umbrella', 'Thriller', 'Barbie Girl', 'Baby Shark', 'Eye of the Tiger', 'Jingle Bells', 'Happy', 'Firework', 'Flowers', 'Who Let the Dogs Out', 'Singin’ in the Rain', 'Rocket Man', 'Dynamite', 'Ice Ice Baby', 'Diamonds'],
    m: ['Wrecking Ball', 'Rolling in the Deep', 'Imagine', 'Billie Jean', 'Hotel California', 'Highway to Hell', 'Stairway to Heaven', 'Wannabe', 'Purple Rain', 'I Will Survive', 'Poker Face', 'We Are the Champions', 'Walking on Sunshine', 'Espresso', 'Another Brick in the Wall', 'Bad Guy'],
    d: ['Bohemian Rhapsody', 'Sweet Dreams', 'Wonderwall', 'Somebody That I Used to Know', 'Viva la Vida', 'Blinding Lights', 'Don’t Stop Me Now', 'Levitating', 'Anti-Hero', 'Losing My Religion', 'Creep', 'As It Was', 'Under Pressure', 'Take On Me', 'Let It Be', 'Seven Nation Army'],
  },
  {
    id: 'expression', nom: 'Uitdrukking', icone: 'bulle',
    f: ['Het regent pijpenstelen', 'Een kikker in de keel hebben', 'Met je hoofd in de wolken', 'Een hart van goud', 'Op eieren lopen', 'Ogen groter dan je maag', 'Vlinders in je buik', 'Door de mand vallen', 'De kat uit de boom kijken', 'Een olifant in een porseleinkast', 'Zo ziek als een hond', 'Twee handen op één buik'],
    m: ['De handen uit de mouwen steken', 'Spijkers op laag water zoeken', 'Met de deur in huis vallen', 'De kers op de taart', 'De koe bij de hoorns vatten', 'Iemand een appeltje schillen', 'Van een mug een olifant maken', 'Met je neus in de boter vallen', 'Lange tenen hebben', 'Een blauwtje lopen', 'Een kat in een zak kopen', 'Het ijs breken'],
    d: ['Als de kalveren op het ijs dansen', 'Twee vliegen in één klap', 'Rond de pot draaien', 'De kool en de geit sparen', 'De druppel die de emmer doet overlopen', 'Water naar de zee dragen', 'Het warm water uitvinden', 'De mosterd na de maaltijd', 'Iets onder de mat vegen', 'Andere katten te geselen hebben', 'Met spek schieten', 'De hond in de pot vinden'],
  },
  {
    id: 'belge', nom: 'Typisch Belgisch', icone: 'frites',
    f: ['Een puntzak friet', 'Manneken Pis', 'Het Atomium', 'Een wafel', 'Mosselen met friet', 'De Leeuw van Waterloo', 'Een paraplu in juli', 'Een praline', 'De Noordzee', 'De Grote Markt', 'Speculaas', 'Sinterklaas'],
    m: ['Een frietkot', 'Een pintje', 'Een gocart op de dijk', 'De Gilles van Binche', 'Een boterkoek', 'De Rode Duivels', 'Filet americain', 'De kusttram', 'Witloof in de oven', 'De Ronde van Vlaanderen', 'Waterzooi', 'Aalst Carnaval'],
    d: ['Een schilderij van Magritte', 'Het surrealisme', 'Een regeringsvorming', 'De Zinneke Parade', 'Op kot gaan', 'Een Belgisch compromis', 'Een baksteen in de maag', 'De Gentse Feesten', 'Het Lam Gods', 'Lintbebouwing', 'Een cantus', 'File op de Brusselse ring'],
  },
];

export const SUJETS_ABSURDES = [
  'Een eend die als directeur te laat is voor zijn vergadering', 'Een frietje dat verliefd wordt op een mossel', 'Een dinosaurus bij de tandarts', 'Een eenhoorn die vastzit in de tram', 'Een spook dat bang is in het donker', 'Een duif op sollicitatiegesprek', 'Een giraf die de limbo danst', 'Een vampier op het strand', 'Een breakdansende oma', 'Een cactus die wil knuffelen',
  'Een vegetarische haai op restaurant', 'Een alien die kaas ontdekt', 'Een slak die te snel rijdt', 'De Kerstman in juli', 'Een robot die een omelet laat mislukken', 'Een kat die lesgeeft aan muizen', 'Een koe die parachute springt', 'Een zeezieke piraat', 'Een schaap bij de kapper', 'Een octopus die drumt',
  'Een heel slecht verstopte ninja', 'Een krokodil met een beugel', 'Een sok op zoek naar de liefde', 'Een ijsbeer in de sauna', 'Een avocado op eerste date', 'Een mummie zonder wc-papier', 'Een pinguïn die ijsjes verkoopt in de woestijn', 'Een heks met een kapotte bezem', 'Een broodrooster die de wereld wil veroveren', 'Een hamster die gewichten heft',
];
