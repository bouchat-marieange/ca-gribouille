// Mots en anglais. Même principe que fr.js : f = facile, m = moyen, d = difficile.

export const THEMES = [
  {
    id: 'metier', nom: 'Job', icone: 'mallette',
    f: ['Firefighter', 'Baker', 'Doctor', 'Hairdresser', 'Police officer', 'Postman', 'Gardener', 'Painter', 'Dentist', 'Cook', 'Farmer', 'Fisherman', 'Clown', 'Astronaut', 'Builder', 'Waitress', 'Vet', 'Photographer'],
    m: ['Plumber', 'Bin collector', 'Midwife', 'Judge', 'Magician', 'Journalist', 'Airline pilot', 'Architect', 'Beekeeper', 'Librarian', 'Electrician', 'Bus driver', 'Lifeguard', 'Night nurse', 'DJ', 'Physiotherapist', 'Florist', 'Lollipop lady'],
    d: ['Social worker', 'Community manager', 'Estate agent', 'Data scientist', 'Auctioneer', 'Ventriloquist', 'Voice actor', 'Wine waiter', 'Sound engineer', 'Secret agent', 'Translator', 'Mattress tester', 'Influencer', 'Sewer worker', 'Stunt double', 'Psychologist', 'Taxidermist', 'Perfume maker'],
  },
  {
    id: 'chanteur', nom: 'Singer', icone: 'micro',
    f: ['Michael Jackson', 'Elvis Presley', 'Madonna', 'Beyoncé', 'Lady Gaga', 'Bob Marley', 'Freddie Mercury', 'Billie Eilish', 'Ed Sheeran', 'Shakira', 'Daft Punk', 'Rihanna', 'Elton John', 'The Beatles', 'Dolly Parton', 'Taylor Swift'],
    m: ['Adele', 'David Bowie', 'Céline Dion', 'Dua Lipa', 'Bruno Mars', 'Ariana Grande', 'Harry Styles', 'Amy Winehouse', 'Prince', 'Eminem', 'Spice Girls', 'Tina Turner', 'Cher', 'Katy Perry', 'Mick Jagger', 'Stromae'],
    d: ['Björk', 'Nina Simone', 'The Weeknd', 'Kurt Cobain', 'Bad Bunny', 'Kate Bush', 'Johnny Cash', 'Aretha Franklin', 'Lana Del Rey', 'Bob Dylan', 'Sabrina Carpenter', 'Jimi Hendrix', 'Lizzo', 'Rosalía', 'Olivia Rodrigo', 'Stevie Wonder'],
  },
  {
    id: 'acteur', nom: 'Actor or actress', icone: 'clap',
    f: ['Charlie Chaplin', 'Marilyn Monroe', 'Leonardo DiCaprio', 'Johnny Depp', 'Jackie Chan', 'Dwayne Johnson', 'Arnold Schwarzenegger', 'Daniel Radcliffe', 'Will Smith', 'Emma Watson', 'Tom Holland', 'Rowan Atkinson', 'Sylvester Stallone', 'Zendaya', 'Bruce Lee', 'Tom Cruise'],
    m: ['Brad Pitt', 'Angelina Jolie', 'Scarlett Johansson', 'Morgan Freeman', 'Margot Robbie', 'Keanu Reeves', 'Jim Carrey', 'Robert Downey Jr.', 'Timothée Chalamet', 'Jenna Ortega', 'Julia Roberts', 'Pedro Pascal', 'Audrey Hepburn', 'Hugh Grant', 'Jean-Claude Van Damme', 'Ryan Gosling'],
    d: ['Cate Blanchett', 'Marion Cotillard', 'Al Pacino', 'Meryl Streep', 'Samuel L. Jackson', 'Natalie Portman', 'Cillian Murphy', 'Anthony Hopkins', 'Judi Dench', 'Olivia Colman', 'Idris Elba', 'Helena Bonham Carter', 'Viola Davis', 'Florence Pugh', 'Benedict Cumberbatch', 'Whoopi Goldberg'],
  },
  {
    id: 'science', nom: 'Scientist', icone: 'fiole',
    f: ['Albert Einstein', 'Isaac Newton', 'Marie Curie', 'Galileo', 'Thomas Edison', 'Leonardo da Vinci', 'Archimedes', 'Charles Darwin', 'Louis Pasteur', 'Nikola Tesla', 'Stephen Hawking', 'Pythagoras', 'Neil Armstrong', 'Benjamin Franklin', 'Alexander Graham Bell', 'The Wright brothers', 'Samuel Morse'],
    m: ['Copernicus', 'Georges Lemaître', 'Alan Turing', 'Sigmund Freud', 'Ada Lovelace', 'Jane Goodall', 'Alexander Fleming', 'Blaise Pascal', 'Adolphe Sax', 'Hippocrates', 'James Watt', 'Dian Fossey', 'Louis Braille', 'Rosalind Franklin', 'Ivan Pavlov', 'Alfred Nobel'],
    d: ['Gerardus Mercator', 'Andreas Vesalius', 'Hypatia of Alexandria', 'Erwin Schrödinger', 'Dmitri Mendeleev', 'Niels Bohr', 'Gregor Mendel', 'Katherine Johnson', 'Max Planck', 'Michael Faraday', 'Claude Shannon', 'Carl Linnaeus', 'Tim Berners-Lee', 'Robert Oppenheimer', 'Mary Anning', 'Rachel Carson'],
  },
  {
    id: 'sport', nom: 'Sports star', icone: 'medaille',
    f: ['Lionel Messi', 'Cristiano Ronaldo', 'Usain Bolt', 'Michael Jordan', 'David Beckham', 'Rafael Nadal', 'Serena Williams', 'Muhammad Ali', 'Tony Hawk', 'Michael Phelps', 'Roger Federer', 'LeBron James', 'Kylian Mbappé', 'Tiger Woods', 'Pelé', 'Diego Maradona'],
    m: ['Lewis Hamilton', 'Simone Biles', 'Stephen Curry', 'Andy Murray', 'Max Verstappen', 'Zinédine Zidane', 'Eddy Merckx', 'Mo Farah', 'Venus Williams', 'Erling Haaland', 'Wayne Rooney', 'Shaquille O’Neal', 'Kevin De Bruyne', 'Harry Kane', 'Jonah Lomu', 'Tom Daley'],
    d: ['Nafissatou Thiam', 'Novak Djokovic', 'Megan Rapinoe', 'Björn Borg', 'Carl Lewis', 'Garry Kasparov', 'Naomi Osaka', 'Nadia Comăneci', 'Jessica Ennis-Hill', 'Jesse Owens', 'Bradley Wiggins', 'Billie Jean King', 'Magnus Carlsen', 'Lindsey Vonn', 'Ronnie O’Sullivan', 'Lucy Bronze'],
  },
  {
    id: 'marque', nom: 'Brand mascot', icone: 'etiquette',
    f: ['The Michelin Man', 'Ronald McDonald', 'Mr. Clean', 'The M&M’s', 'The Duracell Bunny', 'The Nesquik Bunny', 'Tony the Tiger', 'Super Mario', 'The Jolly Green Giant', 'The Laughing Cow', 'The Duolingo owl', 'Sonic', 'The Android robot', 'Mr. Pringles', 'The Milka cow', 'The Haribo gold bear'],
    m: ['Colonel Sanders', 'The Lacoste crocodile', 'Captain Birdseye', 'Chester Cheetah', 'The Starbucks mermaid', 'Coco the Monkey', 'The Meerkats', 'The Pillsbury Doughboy', 'The Andrex Puppy', 'Crazy Frog', 'Geoffrey the Giraffe', 'The Red Bull bull', 'The Trix Rabbit', 'The Corn Flakes cockerel', 'Felix the Cat', 'Snap, Crackle and Pop'],
    d: ['Clippy from Microsoft', 'Fido Dido from 7UP', 'Tux the Linux penguin', 'GitHub’s Octocat', 'Reddit’s Snoo', 'The Kool-Aid Man', 'Toucan Sam', 'The Honey Monster', 'Mr. Peanut', 'Peperami', 'Cap’n Crunch', 'The Rabbids', 'Count Chocula', 'Churchill the dog', 'Bertie Bassett', 'The Honey Nut Cheerios bee'],
  },
  {
    id: 'perso_film', nom: 'Film character', icone: 'bobine',
    f: ['Darth Vader', 'Harry Potter', 'Spider-Man', 'Batman', 'Indiana Jones', 'King Kong', 'E.T.', 'Jack Sparrow', 'James Bond', 'Superman', 'Yoda', 'Chewbacca', 'Godzilla', 'The Terminator', 'Barbie', 'Wonder Woman'],
    m: ['Gollum', 'Forrest Gump', 'Edward Scissorhands', 'Rocky Balboa', 'Hermione Granger', 'Neo from The Matrix', 'Willy Wonka', 'Katniss Everdeen', 'The Joker', 'Iron Man', 'Mary Poppins', 'Beetlejuice', 'R2-D2', 'Wednesday Addams', 'Freddy Krueger', 'Chucky', 'Dobby'],
    d: ['Amélie', 'Vito Corleone', 'Hannibal Lecter', 'Tyler Durden', 'Furiosa', 'Bridget Jones', 'Marty McFly', 'Norman Bates', 'Dolores Umbridge', 'Borat', 'Ellen Ripley', 'The Dude', 'Wilson the volleyball', 'Elle Woods', 'Neytiri', 'Regina George'],
  },
  {
    id: 'perso_livre', nom: 'Book or comic character', icone: 'livre',
    f: ['The Little Prince', 'Pinocchio', 'Little Red Riding Hood', 'Dracula', 'Sherlock Holmes', 'Alice in Wonderland', 'Robin Hood', 'Peter Pan', 'Cinderella', 'Tintin', 'Asterix', 'Zorro', 'Goldilocks', 'Puss in Boots', 'Frankenstein', 'Winnie-the-Pooh', 'The Very Hungry Caterpillar'],
    m: ['Quasimodo', 'Captain Nemo', 'Robinson Crusoe', 'Don Quixote', 'D’Artagnan', 'Bilbo the Hobbit', 'The Gruffalo', 'Oliver Twist', 'Mowgli', 'Moby Dick', 'Matilda', 'Captain Haddock', 'Tom Sawyer', 'Paddington Bear', 'The Mad Hatter', 'Phileas Fogg', 'Captain Hook'],
    d: ['Hercule Poirot', 'Jean Valjean', 'Ebenezer Scrooge', 'Dorian Gray', 'Mr. Darcy', 'Miss Marple', 'Dr Jekyll and Mr Hyde', 'Gregor Samsa', 'Big Brother', 'Humpty Dumpty', 'Gulliver', 'Lady Macbeth', 'Jane Eyre', 'Miss Havisham', 'Daenerys Targaryen', 'Aslan'],
  },
  {
    id: 'anime', nom: 'Cartoon or anime character', icone: 'etincelle',
    f: ['Pikachu', 'SpongeBob SquarePants', 'Shrek', 'Nemo', 'Elsa', 'Simba', 'Totoro', 'Goku', 'Naruto', 'Mickey Mouse', 'The Minions', 'Homer Simpson', 'Olaf', 'Peppa Pig', 'The Smurfs', 'Woody', 'Stitch', 'Bluey'],
    m: ['Remy from Ratatouille', 'Buzz Lightyear', 'WALL-E', 'Moana', 'Mulan', 'Rapunzel', 'Toothless', 'Po the panda', 'Sailor Moon', 'Doraemon', 'Scooby-Doo', 'Wallace and Gromit', 'Hello Kitty', 'Maleficent', 'Cruella de Vil', 'No-Face', 'Mike Wazowski'],
    d: ['Levi Ackerman', 'Light Yagami', 'Princess Mononoke', 'Anxiety from Inside Out', 'Nezuko', 'Kiki the witch', 'Megamind', 'Chihiro', 'Edward Elric', 'Miles Morales', 'Danger Mouse', 'Gojo Satoru', 'Sid the sloth', 'Ponyo', 'Saitama', 'Gru'],
  },
  {
    id: 'film', nom: 'Film title', icone: 'ticket',
    f: ['Titanic', 'The Lion King', 'Star Wars', 'Jurassic Park', 'Jaws', 'Frozen', 'Ghostbusters', 'Cars', 'The Jungle Book', 'Avatar', 'The Aristocats', 'Ratatouille', 'It', 'Home Alone', '101 Dalmatians', 'Beauty and the Beast'],
    m: ['The Matrix', 'Gladiator', 'Back to the Future', 'The Lord of the Rings', 'Charlie and the Chocolate Factory', 'The Silence of the Lambs', 'La La Land', 'Pirates of the Caribbean', 'Alien', 'Planet of the Apes', 'Mission: Impossible', 'Top Gun', 'Mamma Mia!', 'Chicken Run', 'The Fifth Element', 'Grease'],
    d: ['Inception', 'Pulp Fiction', 'A Clockwork Orange', 'Parasite', 'Interstellar', 'Dead Poets Society', 'Fight Club', 'Groundhog Day', 'Life Is Beautiful', 'The Shining', 'The Truman Show', 'Love Actually', 'Trainspotting', 'The Full Monty', 'Get Out', 'Slumdog Millionaire'],
  },
  {
    id: 'mythe', nom: 'Mythical being', icone: 'trident',
    f: ['Unicorn', 'Dragon', 'Mermaid', 'Vampire', 'Father Christmas', 'Werewolf', 'Zeus', 'Cupid', 'Ghost', 'Zombie', 'Medusa', 'Poseidon', 'Genie of the lamp', 'Cyclops', 'The Tooth Fairy', 'The Loch Ness Monster', 'Yeti', 'Mummy'],
    m: ['Minotaur', 'Centaur', 'Phoenix', 'Thor', 'Pegasus', 'Hercules', 'Sphinx', 'Anubis', 'Cerberus', 'Bigfoot', 'Kraken', 'Hades', 'The Trojan Horse', 'Icarus', 'Leprechaun', 'King Arthur', 'Merlin the wizard'],
    d: ['Sisyphus', 'Narcissus', 'Ariadne’s thread', 'Chimera', 'Athena', 'Loki', 'Quetzalcoatl', 'Pandora’s box', 'Baba Yaga', 'Achilles’ heel', 'Prometheus', 'Banshee', 'Oedipus', 'Orpheus and Eurydice', 'Golem', 'The Lady of the Lake', 'Kitsune'],
  },
  {
    id: 'genz', nom: 'Gen Z reference', icone: 'gsm',
    f: ['Selfie', 'Skibidi toilet', 'Losing an AirPod', 'Crop top', 'Bubble tea', 'Air fryer', 'Electric scooter', 'Ring light', 'Swiping left', 'Labubu', 'Crocs', 'Stanley cup', 'Dubai chocolate', 'Instagram story', 'TikTok dance', 'Avocado toast'],
    m: ['Ghosting someone', 'Red flag', 'Crush', 'Being salty', 'Six-seven', 'Glow up', 'POV', 'Doomscrolling', 'Skincare routine', 'Unboxing', 'Tinder date', 'Stalking your ex', 'BeReal', 'GOAT', 'Photo dump', 'Binge-watching a series'],
    d: ['Rizz', 'Delulu', 'Slay', 'NPC', 'Aura farming', 'Brainrot', 'Cringe', 'Bed rotting', 'Situationship', 'Boomer', 'No cap', 'Living rent-free', 'Spill the tea', 'Touch grass', 'Getting the ick', 'FOMO', 'Main character'],
  },
  {
    id: 'meme', nom: 'Meme', icone: 'rire',
    f: ['Nyan Cat', 'Grumpy Cat', 'Doge', 'Trollface', 'The “This is fine” dog', 'Among Us', 'Banana taped to the wall', 'Crying cat', 'Dancing baby', 'The Ikea shark', 'Chilled capybara', 'Keyboard Cat', 'The Dab', 'Ice Bucket Challenge', 'Bongo Cat'],
    m: ['Stonks', 'Distracted boyfriend', 'Drake yes, Drake no', 'Woman yelling at a cat', 'Harlem Shake', 'Gangnam Style', 'Success Kid', 'Rickroll', 'The two buttons', 'Salt Bae', 'Blue or gold dress', 'Bernie Sanders and his mittens', 'Mannequin Challenge', 'Dramatic Chipmunk', 'Coffin Dance'],
    d: ['Hide the Pain Harold', 'Disaster Girl', 'DiCaprio raising his glass', 'Bad Luck Brian', 'One does not simply walk into Mordor', 'Roll Safe', 'Philosoraptor', 'Kermit sipping tea', 'Sad Keanu', 'Spider-Man pointing at Spider-Man', 'The lady doing maths', 'First World Problems', 'Side-eyeing Chloe', 'Is this a pigeon?', 'Expanding Brain'],
  },
  {
    id: 'animal', nom: 'Animal', icone: 'patte',
    f: ['Elephant', 'Giraffe', 'Cat', 'Snake', 'Snail', 'Butterfly', 'Shark', 'Pig', 'Tortoise', 'Rabbit', 'Penguin', 'Spider', 'Whale', 'Cockerel', 'Octopus', 'Crocodile', 'Zebra', 'Hedgehog'],
    m: ['Sloth', 'Flamingo', 'Kangaroo', 'Chameleon', 'Seahorse', 'Beaver', 'Bat', 'Raccoon', 'Lobster', 'Koala', 'Ostrich', 'Sheep', 'Peacock', 'Hippopotamus', 'Mosquito', 'Mole', 'Camel', 'Carrier pigeon'],
    d: ['Platypus', 'Axolotl', 'Meerkat', 'Pangolin', 'Narwhal', 'Armadillo', 'Praying mantis', 'Capybara', 'Blobfish', 'Dung beetle', 'Fennec fox', 'Manatee', 'Okapi', 'Stick insect', 'Otter', 'Tasmanian devil', 'Tardigrade', 'Clownfish'],
  },
  {
    id: 'chanson_fr', nom: 'Nursery rhyme or carol', icone: 'note',
    f: ['Twinkle, Twinkle, Little Star', 'Old MacDonald Had a Farm', 'Baa, Baa, Black Sheep', 'The Wheels on the Bus', 'Happy Birthday to You', 'Row, Row, Row Your Boat', 'London Bridge Is Falling Down', 'Incy Wincy Spider', 'Mary Had a Little Lamb', 'Rudolph the Red-Nosed Reindeer', 'Hickory Dickory Dock', 'Five Little Ducks', 'Silent Night', 'We Wish You a Merry Christmas'],
    m: ['Jack and Jill', 'Three Blind Mice', 'Hey Diddle Diddle', 'Head, Shoulders, Knees and Toes', 'If You’re Happy and You Know It', 'The Grand Old Duke of York', 'Frosty the Snowman', 'Rock-a-Bye Baby', 'This Little Piggy', 'Five Little Monkeys', 'Little Drummer Boy', 'Ten Green Bottles', 'I’m a Little Teapot'],
    d: ['Pop Goes the Weasel', 'Sing a Song of Sixpence', 'Ring a Ring o’ Roses', 'The Twelve Days of Christmas', 'Oranges and Lemons', 'Little Miss Muffet', 'Auld Lang Syne', 'Yankee Doodle', 'Pat-a-Cake', 'Deck the Halls', 'God Save the King', 'Away in a Manger', 'Polly Put the Kettle On'],
  },
  {
    id: 'chanson_en', nom: 'Hit song', icone: 'casque',
    f: ['Yellow Submarine', 'Umbrella', 'Thriller', 'Barbie Girl', 'Baby Shark', 'Eye of the Tiger', 'Jingle Bells', 'Happy', 'Firework', 'Flowers', 'Who Let the Dogs Out', 'Singin’ in the Rain', 'Rocket Man', 'Dynamite', 'Ice Ice Baby', 'Diamonds'],
    m: ['Wrecking Ball', 'Rolling in the Deep', 'Imagine', 'Billie Jean', 'Hotel California', 'Highway to Hell', 'Stairway to Heaven', 'Wannabe', 'Purple Rain', 'I Will Survive', 'Poker Face', 'We Are the Champions', 'Walking on Sunshine', 'Espresso', 'Another Brick in the Wall', 'Bad Guy'],
    d: ['Bohemian Rhapsody', 'Sweet Dreams', 'Wonderwall', 'Somebody That I Used to Know', 'Viva la Vida', 'Blinding Lights', 'Don’t Stop Me Now', 'Levitating', 'Anti-Hero', 'Losing My Religion', 'Creep', 'As It Was', 'Under Pressure', 'Take On Me', 'Let It Be', 'Seven Nation Army'],
  },
  {
    id: 'expression', nom: 'Saying', icone: 'bulle',
    f: ['It’s raining cats and dogs', 'A frog in your throat', 'Head in the clouds', 'A heart of gold', 'Walking on eggshells', 'Piece of cake', 'Butterflies in your stomach', 'The elephant in the room', 'Couch potato', 'When pigs fly', 'Cry over spilt milk', 'Hold your horses', 'Cold feet'],
    m: ['Spill the beans', 'Bull in a china shop', 'The icing on the cake', 'Take the bull by the horns', 'Break the ice', 'A bird in the hand', 'Needle in a haystack', 'Put your foot in it', 'Let the cat out of the bag', 'Kill two birds with one stone', 'Have a lie-in', 'Pull someone’s leg', 'Bite the bullet'],
    d: ['Beat around the bush', 'Burn the candle at both ends', 'Barking up the wrong tree', 'Bigger fish to fry', 'The straw that broke the camel’s back', 'Splitting hairs', 'Once in a blue moon', 'Jump on the bandwagon', 'Have your cake and eat it', 'Turn over a new leaf', 'Throw in the towel', 'Storm in a teacup', 'Dressed to the nines'],
  },
  {
    id: 'belge', nom: 'Very Belgian', icone: 'frites',
    f: ['A cone of fries', 'Manneken Pis', 'The Atomium', 'A Belgian waffle', 'Mussels and fries', 'The Lion of Waterloo', 'An umbrella in July', 'A box of pralines', 'The North Sea', 'The Grand-Place in Brussels', 'A speculoos biscuit', 'Saint Nicholas'],
    m: ['A chip stand', 'A Belgian beer', 'A pedal kart on the seafront', 'The Binche carnival', 'Brussels sprouts', 'The Red Devils', 'Tomorrowland', 'The canals of Bruges', 'The coastal tram', 'Antwerp diamonds', 'A saxophone', 'The Tour of Flanders'],
    d: ['A Magritte painting', 'Surrealism', 'Forming a government', 'The Zinneke Parade', 'A student room', 'The Belgian compromise', 'Three official languages', 'The European Parliament', 'An Art Nouveau house', 'The Ghent Altarpiece', 'Endless drizzle', 'A traffic jam on the ring road'],
  },
];

export const SUJETS_ABSURDES = [
  'A duck CEO late for a meeting', 'A chip falling in love with a mussel', 'A dinosaur at the dentist', 'A unicorn stuck on the tram', 'A ghost who is afraid of the dark', 'A pigeon at a job interview', 'A giraffe doing the limbo', 'A vampire at the beach', 'A breakdancing grandma', 'A cactus who wants a hug',
  'A vegetarian shark in a restaurant', 'An alien discovering cheese', 'A snail caught speeding', 'Father Christmas in July', 'A robot ruining an omelette', 'A cat teaching a class of mice', 'A cow skydiving', 'A seasick pirate', 'A sheep at the hairdresser’s', 'An octopus playing the drums',
  'A very badly hidden ninja', 'A crocodile with braces', 'A sock looking for love', 'A polar bear in a sauna', 'An avocado on a first date', 'A mummy running out of toilet paper', 'A penguin selling ice cream in the desert', 'A witch with a broken broom', 'A toaster trying to rule the world', 'A weightlifting hamster',
];
