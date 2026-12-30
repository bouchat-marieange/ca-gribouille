# Krobar

Un jeu de dessin en équipe, de 2 à 12 joueurs. Le plateau s'affiche sur un grand écran (ordinateur, télé, projecteur) et chacun joue avec son GSM : personnage 3D, cartes secrètes, dessin au doigt ou au stylet. Il se joue en français, anglais, néerlandais, allemand ou espagnol.

Le jeu est un site statique : pas d'installation, pas de serveur, pas de droits administrateur. GitHub Pages suffit.

## Mettre le jeu en ligne sur GitHub Pages

Tout se fait dans le navigateur, sans rien installer.

1. Crée un compte sur [github.com](https://github.com), puis un nouveau dépôt **public** (bouton « New repository »), par exemple `krobar`.
2. Dans le dépôt vide, clique sur « uploading an existing file » et glisse **le contenu** de ce dossier : `index.html`, `joueur.html`, `labo.html`, `icone.svg` et les dossiers `css` et `js`. Valide avec « Commit changes ».
3. Va dans **Settings**, puis **Pages**. Dans « Branch », choisis `main` et `/ (root)`, puis « Save ».
4. Après une ou deux minutes, le jeu est disponible à l'adresse `https://ton-nom.github.io/krobar/`.

Ouvrir `index.html` d'un double-clic ne marche pas : les navigateurs bloquent ce type de page. Il faut passer par l'adresse en ligne.

## Jouer

1. Ouvre l'adresse du jeu sur l'ordinateur relié au grand écran et clique sur **Créer une partie**. Un clic sur l'icône plein écran, et c'est parti.
2. Chaque joueur scanne le code QR, crée son personnage et choisit son équipe.
3. Règle la partie dans la feuille de droite, puis clique sur **Lancer la partie**.

| Mot | Points | Bonus de vitesse |
| --- | --- | --- |
| Facile | 2 | +3 dans le premier quart du sablier |
| Moyen | 3 | +2 dans le deuxième |
| Difficile | 5 | +1 dans le troisième, puis plus rien |

Une case folie rapporte un point de plus. Un indice affiché en coûte un. Un tremplin fait avancer de deux cases.

- **Dessiner au tableau blanc** : choisis « Sur tableau blanc ». Le GSM garde les cartes, le compte à rebours et le bouton rouge.
- **Animer la partie** : la roue crantée du grand écran permet de passer un tour, lancer un défi surprise, corriger les scores, retirer un joueur ou finir la partie. La barre d'espace actionne le bouton principal.
- **Son** : le haut-parleur règle séparément la musique et les bruitages, et propose cinq musiques de fond.
- **GSM déconnecté** : il se reconnecte seul. Sinon, il suffit de scanner à nouveau le code (l'icône QR reste affichée en haut du grand écran).
- **Ordinateur rechargé** : l'écran titre propose de reprendre la partie.

## Choisir la langue

Le jeu existe en français, anglais, néerlandais, allemand et espagnol, chacune avec son drapeau (dessiné dans `js/drapeaux.js`). La langue se choisit sur l'écran titre, avec le globe pendant que les joueurs arrivent, ou dans la roue crantée entre deux tours.

- La langue du grand écran est celle des mots à dessiner, du tutoriel et de la voix du crayon. Les listes de mots sont adaptées à chaque langue, avec ses propres chansons et expressions.
- Chaque GSM suit le grand écran. Avec le globe, chacun peut mettre les menus de son GSM dans une autre langue ; les mots à dessiner restent les mêmes pour toute la partie.
- Le crayon parle avec les voix installées sur l'ordinateur. S'il n'y en a pas pour la langue choisie, il babille et ses bulles suffisent.

## Choisir les catégories

31 catégories, réparties en quatre groupes : vocabulaire de tous les jours, avec les enfants, stars et musique, geek et culture. Dans les réglages de la partie, le bouton sous « Catégories de mots » permet d'en garder une seule, un groupe ou toutes.

## Montrer des indices

L'option **Indices à l'écran** révèle des pistes écrites pendant le sablier. Choisis combien par mot :

| Nombre | Indices montrés | Quand, avec un sablier de 3 minutes |
| --- | --- | --- |
| 1 | le 2e | à 1:30 |
| 2 | le 1er, puis le 2e | à 2:00 et 1:00 |
| 3 | les trois | à 2:15, 1:30 et 0:45 |

Chaque indice retire un point, en plus du bonus de vitesse qui fond. Un mot trouvé rapporte toujours au moins un point. Les indices servent aussi dans les défis où toutes les équipes dessinent le même mot. Si aucune des listes choisies n'a d'indices, l'option est grisée.

## Créer ses propres cartes

**Mes cartes**, sur l'écran titre ou dans le choix des catégories, ouvre l'atelier :

- **Nouveau paquet** : un nom, une catégorie du jeu ou une nouvelle, puis une ligne par mot avec ses trois indices et son niveau. La touche Entrée passe à la ligne suivante.
- **Partir d'une liste du jeu** : une copie à modifier. Elle peut remplacer l'originale pendant les parties.
- **Importer** : un fichier `.txt`, `.csv` ou Excel `.xlsx`, ou un texte collé.
- **Exporter** : en `.txt` ou en Excel, pour garder une copie ou la partager.
- **Demander à une IA** : un texte prêt à copier, selon l'âge des joueurs et la langue. Les huit modèles sont aussi dans [PROMPTS.md](PROMPTS.md).

Les paquets restent dans le navigateur du grand écran. Exporte-les avant de changer d'ordinateur ou de vider le navigateur. Il faut au moins trois mots pour jouer ; un paquet en contient au maximum 500.

### Le format d'un fichier

Une ligne par mot, les éléments séparés par des points-virgules :

```text
Paquet : À la boulangerie
Catégorie : Commerces

Mot ; Indice 1 ; Indice 2 ; Indice 3 ; Niveau
Croissant ; Il se mange au petit déjeuner ; Il a la forme de la lune ; Plein de beurre, il est feuilleté ; Facile
Four ; Il fait très chaud ; On y met la pâte ; Le pain y cuit ; Moyen
Levain
```

- Seul le mot est obligatoire. Une simple liste de mots, sans indices, s'importe aussi.
- L'indice 1 en dit le moins, l'indice 3 en dit le plus.
- Le niveau (facile, moyen ou difficile à dessiner) fixe les points. S'il manque, le mot est « moyen ».
- Les deux premières lignes et la ligne de titres sont facultatives. Si la catégorie porte le nom d'une catégorie du jeu, le paquet la rejoint ; sinon, elle est créée.
- Dans Excel, c'est la même chose avec une colonne par élément. Seule la première feuille remplie est lue.

L'atelier propose un modèle Excel et un modèle `.txt` à télécharger (**Importer**, puis « Comment préparer mon fichier ? »).

## Changer les mots du jeu lui-même

Chaque langue a son fichier dans le dossier `js/mots` : `fr.js`, `en.js`, `nl.js`, `de.js` et `es.js`. Le format est le même que ci-dessus, sans le niveau : `# metier` ouvre une catégorie, puis `## f`, `## m` et `## d` séparent les mots faciles, moyens et difficiles. Les noms des catégories sont dans `js/themes.js`.

Les durées, les points, les indices, les cartes folie et les défis se règlent dans `js/config.js`.

Pour corriger une traduction, ouvre `js/textes.js` : à gauche la phrase française, à droite l'anglais, le néerlandais, l'allemand puis l'espagnol. Ne change que le texte de droite et garde les mots entre accolades, comme `{nom}`.

## Essayer tout seul

`labo.html` ouvre dans une seule fenêtre le grand écran, un ou plusieurs GSM et des joueurs robots.

## Si les GSM ne se connectent pas

Le grand écran et les GSM ont tous besoin d'Internet, mais pas du même wifi. Le jeu essaie d'abord une liaison directe entre les appareils ; si le réseau la bloque, il passe après cinq secondes par un relais chiffré. Sur un réseau d'école très filtré, essaie la 4G/5G sur les GSM ou un partage de connexion pour l'ordinateur.

## Vie privée

- Le jeu n'a ni compte, ni publicité, ni statistiques. Il n'enregistre rien en ligne. Les réglages, le personnage, les paquets de cartes et la partie en cours restent dans le navigateur de chaque appareil.
- Pour relier les appareils, il utilise des services publics gratuits : le serveur de mise en relation de [PeerJS](https://peerjs.com), et en secours les relais MQTT publics d'EMQX et de HiveMQ. Sur le relais, les messages sont chiffrés avec une clé propre à chaque GSM : les autres joueurs ne peuvent pas simplement les lire. Le code de la partie reste court et sert seulement de ticket d'entrée. Mieux vaut donc utiliser des pseudos et ne rien écrire de confidentiel.
- Les bibliothèques et les polices viennent du CDN jsDelivr.
- La voix du crayon est celle du navigateur. Selon l'appareil, elle peut passer par le service en ligne de son éditeur.

## Pour les personnes qui codent

JavaScript sans étape de compilation, avec three.js, PeerJS et qrcode-generator. Les règles du jeu sont dans `js/partie.js`, sans affichage ni réseau, et se testent avec Node :

```
node --test
```
