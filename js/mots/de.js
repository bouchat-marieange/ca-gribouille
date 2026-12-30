// Mots en allemand. Même principe que fr.js : f = facile, m = moyen, d = difficile.

export const THEMES = [
  {
    id: 'metier', nom: 'Beruf', icone: 'mallette',
    f: ['Feuerwehrmann', 'Bäckerin', 'Ärztin', 'Friseurin', 'Polizistin', 'Briefträger', 'Gärtner', 'Maler', 'Zahnarzt', 'Koch', 'Bäuerin', 'Fischer', 'Clown', 'Astronaut', 'Maurer', 'Kellnerin', 'Tierärztin', 'Fotograf'],
    m: ['Klempner', 'Müllfrau', 'Hebamme', 'Richter', 'Zauberer', 'Journalistin', 'Pilotin', 'Architekt', 'Imkerin', 'Bibliothekar', 'Elektriker', 'Busfahrer', 'Erzieherin', 'Nachtpfleger', 'Rettungsschwimmer', 'DJ', 'Physiotherapeut', 'Floristin'],
    d: ['Sozialarbeiterin', 'Community-Managerin', 'Notar', 'Datenanalyst', 'Auktionator', 'Bauchredner', 'Synchronsprecher', 'Sommelière', 'Tontechnikerin', 'Geheimagent', 'Übersetzerin', 'Matratzentester', 'Influencerin', 'Kanalarbeiter', 'Stuntman', 'Psychologe', 'Tierpräparator', 'Parfümeur'],
  },
  {
    id: 'chanteur', nom: 'Sänger oder Sängerin', icone: 'micro',
    f: ['Michael Jackson', 'Elvis Presley', 'Madonna', 'Beyoncé', 'Lady Gaga', 'Bob Marley', 'Freddie Mercury', 'Billie Eilish', 'Ed Sheeran', 'Shakira', 'Daft Punk', 'Rihanna', 'Elton John', 'Helene Fischer', 'Nena', 'Taylor Swift'],
    m: ['Udo Lindenberg', 'David Bowie', 'Céline Dion', 'Dua Lipa', 'Bruno Mars', 'Ariana Grande', 'Harry Styles', 'Amy Winehouse', 'Prince', 'Eminem', 'Falco', 'Herbert Grönemeyer', 'Heino', 'Tina Turner', 'Adele', 'Stromae'],
    d: ['Nina Hagen', 'Kraftwerk', 'Björk', 'Nina Simone', 'Peter Fox', 'The Weeknd', 'Mark Forster', 'Kurt Cobain', 'Shirin David', 'Bad Bunny', 'Die Toten Hosen', 'Scorpions', 'Peter Maffay', 'Rosalía', 'Tokio Hotel', 'Sarah Connor'],
  },
  {
    id: 'acteur', nom: 'Schauspieler oder Schauspielerin', icone: 'clap',
    f: ['Charlie Chaplin', 'Marilyn Monroe', 'Leonardo DiCaprio', 'Johnny Depp', 'Jackie Chan', 'Dwayne Johnson', 'Arnold Schwarzenegger', 'Daniel Radcliffe', 'Bud Spencer', 'Will Smith', 'Emma Watson', 'Tom Holland', 'Rowan Atkinson', 'Sylvester Stallone', 'Zendaya', 'Bruce Lee'],
    m: ['Brad Pitt', 'Angelina Jolie', 'Scarlett Johansson', 'Morgan Freeman', 'Margot Robbie', 'Keanu Reeves', 'Jim Carrey', 'Elyas M’Barek', 'Robert Downey Jr.', 'Timothée Chalamet', 'Jenna Ortega', 'Julia Roberts', 'Pedro Pascal', 'Christoph Waltz', 'Audrey Hepburn', 'Terence Hill'],
    d: ['Cate Blanchett', 'Marlene Dietrich', 'Al Pacino', 'Meryl Streep', 'Samuel L. Jackson', 'Natalie Portman', 'Cillian Murphy', 'Anthony Hopkins', 'Daniel Brühl', 'Diane Kruger', 'Romy Schneider', 'Loriot', 'Franka Potente', 'Sandra Hüller', 'Heinz Rühmann', 'Bully Herbig'],
  },
  {
    id: 'science', nom: 'Wissenschaftler', icone: 'fiole',
    f: ['Albert Einstein', 'Isaac Newton', 'Marie Curie', 'Galileo Galilei', 'Thomas Edison', 'Leonardo da Vinci', 'Archimedes', 'Charles Darwin', 'Louis Pasteur', 'Nikola Tesla', 'Stephen Hawking', 'Pythagoras', 'Alexander Gerst', 'Benjamin Franklin', 'Graham Bell', 'Die Brüder Wright', 'Samuel Morse'],
    m: ['Nikolaus Kopernikus', 'Georges Lemaître', 'Alan Turing', 'Sigmund Freud', 'Ada Lovelace', 'Jane Goodall', 'Alexander Fleming', 'Blaise Pascal', 'Adolphe Sax', 'Hippokrates', 'Wilhelm Conrad Röntgen', 'Otto Lilienthal', 'Louis Braille', 'Rosalind Franklin', 'Robert Koch', 'Alfred Nobel'],
    d: ['Gerhard Mercator', 'Alexander von Humboldt', 'Maria Sibylla Merian', 'Erwin Schrödinger', 'Dmitri Mendelejew', 'Niels Bohr', 'Gregor Mendel', 'Katherine Johnson', 'Max Planck', 'Carl Friedrich Gauß', 'Konrad Zuse', 'Carl von Linné', 'Lise Meitner', 'Robert Oppenheimer', 'Johannes Kepler', 'Emmy Noether'],
  },
  {
    id: 'sport', nom: 'Sportstar', icone: 'medaille',
    f: ['Lionel Messi', 'Cristiano Ronaldo', 'Kylian Mbappé', 'Usain Bolt', 'Michael Jordan', 'Michael Schumacher', 'Rafael Nadal', 'Serena Williams', 'Steffi Graf', 'Muhammad Ali', 'Tony Hawk', 'Michael Phelps', 'Roger Federer', 'LeBron James', 'Manuel Neuer', 'Thomas Müller'],
    m: ['Dirk Nowitzki', 'Sebastian Vettel', 'Lewis Hamilton', 'Simone Biles', 'Stephen Curry', 'Tiger Woods', 'Boris Becker', 'Franz Beckenbauer', 'Magdalena Neuner', 'Max Verstappen', 'Zinédine Zidane', 'Eddy Merckx', 'Jan Frodeno', 'Bastian Schweinsteiger', 'Toni Kroos', 'Florian Wirtz'],
    d: ['Nafissatou Thiam', 'Novak Djokovic', 'Björn Borg', 'Carl Lewis', 'Garry Kasparow', 'Naomi Osaka', 'Nadia Comăneci', 'Katarina Witt', 'Malaika Mihambo', 'Angelique Kerber', 'Timo Boll', 'Fabian Hambüchen', 'Birgit Prinz', 'Georg Hackl', 'Hermann Maier', 'Alexandra Popp'],
  },
  {
    id: 'marque', nom: 'Markenmaskottchen', icone: 'etiquette',
    f: ['Das Michelin-Männchen', 'Ronald McDonald', 'Meister Proper', 'Die M&M’s', 'Der Duracell-Hase', 'Der Nesquik-Hase', 'Tony der Tiger', 'Super Mario', 'Der Grüne Riese', 'Die lachende Kuh', 'Die Duolingo-Eule', 'Sonic', 'Der Android-Roboter', 'Mister Pringles', 'Die lila Kuh', 'Der Haribo-Goldbär'],
    m: ['Colonel Sanders von KFC', 'Das Lacoste-Krokodil', 'Käpt’n Iglo', 'Chester von Cheetos', 'Die Starbucks-Meerjungfrau', 'Der Bärenmarke-Bär', 'Crazy Frog', 'Geoffrey die Giraffe', 'Der Red-Bull-Stier', 'Lurchi von Salamander', 'Der Corn-Flakes-Hahn', 'Kater Felix', 'Das Lego-Männchen', 'Miss Chiquita', 'Die Mainzelmännchen', 'Der Playmobil-Ritter'],
    d: ['Karl Klammer von Microsoft', 'Fido Dido von 7UP', 'Tux, der Linux-Pinguin', 'Octocat von GitHub', 'Snoo von Reddit', 'Kool-Aid Man', 'Toucan Sam', 'Das Milchmädchen', 'Klementine von Ariel', 'Herr Kaiser', 'Tilly von Palmolive', 'Die Rabbids', 'Pac-Man', 'Mr. Peanut', 'Frau Antje', 'Der Bausparfuchs'],
  },
  {
    id: 'perso_film', nom: 'Filmfigur', icone: 'bobine',
    f: ['Darth Vader', 'Harry Potter', 'Spider-Man', 'Batman', 'Indiana Jones', 'King Kong', 'E.T.', 'Jack Sparrow', 'James Bond', 'Superman', 'Yoda', 'Chewbacca', 'Godzilla', 'Terminator', 'Barbie', 'Wonder Woman'],
    m: ['Gollum', 'Forrest Gump', 'Edward mit den Scherenhänden', 'Rocky Balboa', 'Hermine Granger', 'Neo aus Matrix', 'Willy Wonka', 'Katniss Everdeen', 'Der Joker', 'Iron Man', 'Mary Poppins', 'Beetlejuice', 'R2-D2', 'Wednesday Addams', 'Freddy Krueger', 'Chucky', 'Dobby'],
    d: ['Die fabelhafte Amélie', 'Vito Corleone', 'Hannibal Lecter', 'Tyler Durden', 'Furiosa', 'Bridget Jones', 'Marty McFly', 'Norman Bates', 'Dolores Umbridge', 'Abahachi', 'Léon der Profi', 'Der Dude', 'Wilson der Volleyball', 'Elle Woods', 'Neytiri', 'Nosferatu'],
  },
  {
    id: 'perso_livre', nom: 'Buch- oder Comicfigur', icone: 'livre',
    f: ['Der kleine Prinz', 'Pinocchio', 'Rotkäppchen', 'Dracula', 'Sherlock Holmes', 'Alice im Wunderland', 'Robin Hood', 'Peter Pan', 'Aschenputtel', 'Tim und Struppi', 'Asterix', 'Zorro', 'Goldlöckchen', 'Der gestiefelte Kater', 'Frankenstein', 'Rumpelstilzchen', 'Pippi Langstrumpf'],
    m: ['Quasimodo', 'Kapitän Nemo', 'Robinson Crusoe', 'Don Quijote', 'D’Artagnan', 'Bilbo der Hobbit', 'Max und Moritz', 'Winnetou', 'Mogli', 'Moby Dick', 'Matilda', 'Kapitän Haddock', 'Tom Sawyer', 'Baron Münchhausen', 'Der verrückte Hutmacher', 'Das Sams', 'Lucky Luke'],
    d: ['Hercule Poirot', 'Doktor Faust', 'Der Struwwelpeter', 'Dorian Gray', 'Effi Briest', 'Kommissar Maigret', 'Dr. Jekyll und Mr. Hyde', 'Gregor Samsa', 'Big Brother', 'Till Eulenspiegel', 'Momo', 'Lady Macbeth', 'Nils Holgersson', 'Daenerys Targaryen', 'Wilhelm Tell', 'Emil und die Detektive'],
  },
  {
    id: 'anime', nom: 'Zeichentrick- oder Animefigur', icone: 'etincelle',
    f: ['Pikachu', 'SpongeBob Schwammkopf', 'Shrek', 'Nemo', 'Elsa', 'Simba', 'Totoro', 'Son Goku', 'Naruto', 'Micky Maus', 'Die Minions', 'Homer Simpson', 'Olaf', 'Biene Maja', 'Die Schlümpfe', 'Woody', 'Stitch', 'Ruffy'],
    m: ['Remy aus Ratatouille', 'Buzz Lightyear', 'WALL-E', 'Vaiana', 'Mulan', 'Rapunzel', 'Ohnezahn', 'Po der Panda', 'Sailor Moon', 'Doraemon', 'Scooby-Doo', 'Wickie', 'Hello Kitty', 'Maleficent', 'Cruella de Vil', 'Heidi', 'Mike Glotzkowski'],
    d: ['Levi Ackerman', 'Light Yagami', 'Prinzessin Mononoke', 'Zweifel aus Alles steht Kopf', 'Nezuko', 'Kikis kleiner Lieferservice', 'Megamind', 'Chihiro', 'Edward Elric', 'Miles Morales', 'Käpt’n Blaubär', 'Gojo Satoru', 'Sid das Faultier', 'Ponyo', 'Saitama', 'Gru'],
  },
  {
    id: 'film', nom: 'Filmtitel', icone: 'ticket',
    f: ['Titanic', 'Der König der Löwen', 'Star Wars', 'Jurassic Park', 'Der weiße Hai', 'Die Eiskönigin', 'Ghostbusters', 'Cars', 'Das Dschungelbuch', 'Avatar', 'Aristocats', 'Ratatouille', 'Es', 'Kevin allein zu Haus', '101 Dalmatiner', 'Die Schöne und das Biest'],
    m: ['Matrix', 'Gladiator', 'Zurück in die Zukunft', 'Der Herr der Ringe', 'Charlie und die Schokoladenfabrik', 'Das Schweigen der Lämmer', 'La La Land', 'Fluch der Karibik', 'Alien', 'Planet der Affen', 'Mission: Impossible', 'Top Gun', 'Mamma Mia!', 'Das fünfte Element', 'Der Schuh des Manitu', 'Fack ju Göhte'],
    d: ['Inception', 'Pulp Fiction', 'Uhrwerk Orange', 'Parasite', 'Interstellar', 'Der Club der toten Dichter', 'Fight Club', 'Und täglich grüßt das Murmeltier', 'Das Leben ist schön', 'Shining', 'Die Truman Show', 'Good Bye, Lenin!', 'Lola rennt', 'Das Boot', 'Das Leben der Anderen', 'Die unendliche Geschichte'],
  },
  {
    id: 'mythe', nom: 'Fabelwesen und Mythen', icone: 'trident',
    f: ['Einhorn', 'Drache', 'Meerjungfrau', 'Vampir', 'Weihnachtsmann', 'Werwolf', 'Zeus', 'Amor', 'Gespenst', 'Zombie', 'Medusa', 'Poseidon', 'Flaschengeist', 'Zyklop', 'Die Zahnfee', 'Das Ungeheuer von Loch Ness', 'Yeti', 'Mumie'],
    m: ['Minotaurus', 'Zentaur', 'Phönix', 'Thor', 'Pegasus', 'Herkules', 'Sphinx', 'Anubis', 'Zerberus', 'Bigfoot', 'Krake der Tiefe', 'Hades', 'Das Trojanische Pferd', 'Ikarus', 'Frau Holle', 'König Artus', 'Merlin der Zauberer'],
    d: ['Sisyphos', 'Narziss', 'Der Ariadnefaden', 'Chimäre', 'Athene', 'Loki', 'Quetzalcoatl', 'Die Büchse der Pandora', 'Baba Jaga', 'Die Achillesferse', 'Prometheus', 'Die Loreley', 'Ödipus', 'Orpheus und Eurydike', 'Golem', 'Siegfried der Drachentöter', 'Der Klabautermann'],
  },
  {
    id: 'genz', nom: 'Gen Z', icone: 'gsm',
    f: ['Selfie', 'Skibidi toilet', 'Einen AirPod verlieren', 'Crop-Top', 'Bubble Tea', 'Heißluftfritteuse', 'E-Scooter', 'Ringlicht', 'Nach links wischen', 'Labubu', 'Crocs', 'Stanley Cup', 'Dubai-Schokolade', 'Instagram-Story', 'TikTok-Tanz', 'Döner am Abend'],
    m: ['Jemanden ghosten', 'Red Flag', 'Crush', 'Cringe', 'Six-seven', 'Glow-up', 'POV', 'Doomscrolling', 'Skincare-Routine', 'Unboxing', 'Tinder-Date', 'Den Ex stalken', 'BeReal', 'GOAT', 'Photo Dump', 'Eine Serie bingen'],
    d: ['Rizz', 'Delulu', 'Slay', 'NPC', 'Aura farmen', 'Brainrot', 'Ehrenmann', 'Bed Rotting', 'Situationship', 'Boomer', 'No cap', 'Goofy', 'Sheesh', 'Touch grass', 'Den Ick bekommen', 'FOMO', 'Hauptcharakter-Energie'],
  },
  {
    id: 'meme', nom: 'Meme', icone: 'rire',
    f: ['Nyan Cat', 'Grumpy Cat', 'Doge', 'Trollface', 'Der „This is fine“-Hund', 'Among Us', 'Die Banane an der Wand', 'Die weinende Katze', 'Das tanzende Baby', 'Der Ikea-Hai', 'Das entspannte Capybara', 'Keyboard Cat', 'Der Dab', 'Ice Bucket Challenge', 'Bongo Cat'],
    m: ['Stonks', 'Der abgelenkte Freund', 'Drake ja, Drake nein', 'Die Frau, die die Katze anschreit', 'Harlem Shake', 'Gangnam Style', 'Success Kid', 'Rickroll', 'Die zwei Knöpfe', 'Salt Bae', 'Das blaue oder goldene Kleid', 'Bernie Sanders mit Handschuhen', 'Mannequin Challenge', 'Dramatic Chipmunk', 'Coffin Dance'],
    d: ['Hide the Pain Harold', 'Disaster Girl', 'DiCaprio hebt sein Glas', 'Bad Luck Brian', 'Man spaziert nicht einfach nach Mordor', 'Roll Safe', 'Philosoraptor', 'Kermit trinkt Tee', 'Sad Keanu', 'Spider-Man zeigt auf Spider-Man', 'Die Frau mit den Formeln', 'First World Problems', 'Der Seitenblick von Chloe', 'Is this a pigeon?', 'Expanding Brain'],
  },
  {
    id: 'animal', nom: 'Tier', icone: 'patte',
    f: ['Elefant', 'Giraffe', 'Katze', 'Schlange', 'Schnecke', 'Schmetterling', 'Hai', 'Schwein', 'Schildkröte', 'Hase', 'Pinguin', 'Spinne', 'Wal', 'Hahn', 'Tintenfisch', 'Krokodil', 'Zebra', 'Igel'],
    m: ['Faultier', 'Flamingo', 'Känguru', 'Chamäleon', 'Seepferdchen', 'Biber', 'Fledermaus', 'Waschbär', 'Hummer', 'Koala', 'Strauß', 'Schaf', 'Pfau', 'Nilpferd', 'Mücke', 'Maulwurf', 'Kamel', 'Brieftaube'],
    d: ['Schnabeltier', 'Axolotl', 'Erdmännchen', 'Schuppentier', 'Narwal', 'Gürteltier', 'Gottesanbeterin', 'Wasserschwein', 'Blobfisch', 'Mistkäfer', 'Wüstenfuchs', 'Seekuh', 'Okapi', 'Stabheuschrecke', 'Otter', 'Tasmanischer Teufel', 'Bärtierchen', 'Clownfisch'],
  },
  {
    id: 'chanson_fr', nom: 'Deutsches Lied', icone: 'note',
    f: ['Alle meine Entchen', 'Hänschen klein', 'Bruder Jakob', 'O Tannenbaum', 'Stille Nacht', 'Fuchs, du hast die Gans gestohlen', 'Backe, backe Kuchen', '99 Luftballons', 'Der Mond ist aufgegangen', 'Schneeflöckchen, Weißröckchen', 'Auf der Mauer, auf der Lauer', 'Laterne, Laterne', 'Die Affen rasen durch den Wald', 'Zum Geburtstag viel Glück'],
    m: ['Atemlos durch die Nacht', 'Über den Wolken', 'Marmor, Stein und Eisen bricht', 'Major Tom', 'Griechischer Wein', 'Ein Bett im Kornfeld', 'Haus am See', 'Rock Me Amadeus', 'Cordula Grün', 'Er gehört zu mir', 'Theo, wir fahr’n nach Lodz', 'Ich war noch niemals in New York', 'Die Gedanken sind frei'],
    d: ['Auf uns', 'Männer', 'Westerland', 'Da Da Da', 'Dickes B', 'Das Modell', 'Tage wie diese', 'Nur noch kurz die Welt retten', 'Lieblingsmensch', 'Der Kommissar', 'Ein Kompliment', 'Verdammt, ich lieb dich', 'Hinterm Horizont'],
  },
  {
    id: 'chanson_en', nom: 'Englisches Lied', icone: 'casque',
    f: ['Yellow Submarine', 'Umbrella', 'Thriller', 'Barbie Girl', 'Baby Shark', 'Eye of the Tiger', 'Jingle Bells', 'Happy', 'Firework', 'Flowers', 'Who Let the Dogs Out', 'Singin’ in the Rain', 'Rocket Man', 'Dynamite', 'Ice Ice Baby', 'Diamonds'],
    m: ['Wrecking Ball', 'Rolling in the Deep', 'Imagine', 'Billie Jean', 'Hotel California', 'Highway to Hell', 'Stairway to Heaven', 'Wannabe', 'Purple Rain', 'I Will Survive', 'Poker Face', 'We Are the Champions', 'Walking on Sunshine', 'Espresso', 'Another Brick in the Wall', 'Bad Guy'],
    d: ['Bohemian Rhapsody', 'Sweet Dreams', 'Wonderwall', 'Somebody That I Used to Know', 'Viva la Vida', 'Blinding Lights', 'Don’t Stop Me Now', 'Levitating', 'Anti-Hero', 'Losing My Religion', 'Creep', 'As It Was', 'Under Pressure', 'Take On Me', 'Let It Be', 'Seven Nation Army'],
  },
  {
    id: 'expression', nom: 'Redewendung', icone: 'bulle',
    f: ['Es regnet Bindfäden', 'Einen Frosch im Hals haben', 'Mit dem Kopf in den Wolken', 'Ein Herz aus Gold', 'Wie auf Eiern laufen', 'Schmetterlinge im Bauch', 'Tomaten auf den Augen haben', 'Einen Vogel haben', 'Wie ein Elefant im Porzellanladen', 'Schwein gehabt', 'Da steppt der Bär', 'Die Augen sind größer als der Magen'],
    m: ['Die Katze im Sack kaufen', 'Den Nagel auf den Kopf treffen', 'Ins Fettnäpfchen treten', 'Das Eis brechen', 'Den Stier bei den Hörnern packen', 'Nur Bahnhof verstehen', 'Aus einer Mücke einen Elefanten machen', 'Das Sahnehäubchen', 'Jemanden auf den Arm nehmen', 'Die Nadel im Heuhaufen', 'Zwei Fliegen mit einer Klappe schlagen', 'Ein Brett vor dem Kopf haben', 'Das ist mir Wurst'],
    d: ['Um den heißen Brei herumreden', 'Eulen nach Athen tragen', 'Haare spalten', 'Die beleidigte Leberwurst spielen', 'Das Fass zum Überlaufen bringen', 'Seinen Senf dazugeben', 'Öl ins Feuer gießen', 'Wer im Glashaus sitzt', 'Alles in Butter', 'Das fünfte Rad am Wagen', 'Jemandem einen Bären aufbinden', 'Perlen vor die Säue werfen'],
  },
  {
    id: 'belge', nom: 'Typisch belgisch', icone: 'frites',
    f: ['Eine Tüte Pommes', 'Manneken Pis', 'Das Atomium', 'Eine belgische Waffel', 'Muscheln mit Pommes', 'Der Löwe von Waterloo', 'Ein Regenschirm im Juli', 'Eine Praline', 'Die Nordsee', 'Die Grand-Place in Brüssel', 'Spekulatius', 'Sankt Nikolaus'],
    m: ['Eine Frittenbude', 'Ein belgisches Bier', 'Ein Tretauto am Strand', 'Der Karneval von Eupen', 'Rosenkohl', 'Die Roten Teufel', 'Tomorrowland', 'Die Kanäle von Brügge', 'Die Küstenstraßenbahn', 'Diamanten aus Antwerpen', 'Ein Saxofon', 'Das Hohe Venn'],
    d: ['Ein Bild von Magritte', 'Der Surrealismus', 'Eine Regierungsbildung', 'Die Zinneke-Parade', 'Eine Studentenbude', 'Der belgische Kompromiss', 'Drei Amtssprachen', 'Das Europaparlament', 'Ein Jugendstilhaus', 'Der Genter Altar', 'Ewiger Nieselregen', 'Stau auf dem Brüsseler Ring'],
  },
];

export const SUJETS_ABSURDES = [
  'Eine Ente als Chefin, die zu spät zur Sitzung kommt', 'Eine Pommes, die sich in eine Muschel verliebt', 'Ein Dinosaurier beim Zahnarzt', 'Ein Einhorn, das in der Straßenbahn feststeckt', 'Ein Gespenst, das Angst im Dunkeln hat', 'Eine Taube beim Vorstellungsgespräch', 'Eine Giraffe beim Limbo', 'Ein Vampir am Strand', 'Eine Breakdance-Oma', 'Ein Kaktus, der kuscheln will',
  'Ein vegetarischer Hai im Restaurant', 'Ein Alien, das Käse entdeckt', 'Eine Schnecke, die zu schnell fährt', 'Der Weihnachtsmann im Juli', 'Ein Roboter, dem das Omelett misslingt', 'Eine Katze, die Mäuse unterrichtet', 'Eine Kuh beim Fallschirmspringen', 'Ein seekranker Pirat', 'Ein Schaf beim Friseur', 'Ein Tintenfisch am Schlagzeug',
  'Ein sehr schlecht versteckter Ninja', 'Ein Krokodil mit Zahnspange', 'Eine Socke auf der Suche nach Liebe', 'Ein Eisbär in der Sauna', 'Eine Avocado beim ersten Date', 'Eine Mumie ohne Klopapier', 'Ein Pinguin, der in der Wüste Eis verkauft', 'Eine Hexe mit kaputtem Besen', 'Ein Toaster, der die Welt beherrschen will', 'Ein Hamster beim Gewichtheben',
];
