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

Une case folie rapporte un point de plus. Un tremplin fait avancer de deux cases.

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

## Ajouter ou changer des mots

Chaque langue a son fichier dans le dossier `js/mots` : `fr.js`, `en.js`, `nl.js`, `de.js` et `es.js`. Chaque catégorie a trois listes : `f` (facile), `m` (moyen) et `d` (difficile). Ajoute tes mots en suivant le même format, puis remets le fichier en ligne.

Les durées, les points, les cartes folie et les défis se règlent dans `js/config.js`.

Pour corriger une traduction, ouvre `js/textes.js` : à gauche la phrase française, à droite l'anglais, le néerlandais, l'allemand puis l'espagnol. Ne change que le texte de droite et garde les mots entre accolades, comme `{nom}`.

## Essayer tout seul

`labo.html` ouvre dans une seule fenêtre le grand écran, un ou plusieurs GSM et des joueurs robots.

## Si les GSM ne se connectent pas

Le grand écran et les GSM ont tous besoin d'Internet, mais pas du même wifi. Le jeu essaie d'abord une liaison directe entre les appareils ; si le réseau la bloque, il passe après cinq secondes par un relais chiffré. Sur un réseau d'école très filtré, essaie la 4G/5G sur les GSM ou un partage de connexion pour l'ordinateur.

## Vie privée

- Le jeu n'a ni compte, ni publicité, ni statistiques. Il n'enregistre rien en ligne. Les réglages, le personnage et la partie en cours restent dans le navigateur de chaque appareil.
- Pour relier les appareils, il utilise des services publics gratuits : le serveur de mise en relation de [PeerJS](https://peerjs.com), et en secours les relais MQTT publics d'EMQX et de HiveMQ. Sur le relais, les messages sont chiffrés avec une clé propre à chaque GSM : les autres joueurs ne peuvent pas simplement les lire. Le code de la partie reste court et sert seulement de ticket d'entrée. Mieux vaut donc utiliser des pseudos et ne rien écrire de confidentiel.
- Les bibliothèques et les polices viennent du CDN jsDelivr.
- La voix du crayon est celle du navigateur. Selon l'appareil, elle peut passer par le service en ligne de son éditeur.

## Pour les personnes qui codent

JavaScript sans étape de compilation, avec three.js, PeerJS et qrcode-generator. Les règles du jeu sont dans `js/partie.js`, sans affichage ni réseau, et se testent avec Node :

```
node --test
```
