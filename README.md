# Game Edouard II

« Élodie et l'île endormie » : un point and click à l'aquarelle, prévu pour le téléphone, au doigt, sans texte à lire. Élodie, une petite peintre, échoue sur une île dessinée au crayon ; chaque lieu dont elle résout les énigmes prend sa couleur, s'anime et se met à chanter. Tout en haut du phare, quelqu'un dort encore.

## Jouer

https://edouardkolf.github.io/game-edouard-II/ : à ouvrir sur le téléphone, puis à installer (Android : « Installer l'application » ; iPhone, dans Safari : Partager, puis « Sur l'écran d'accueil »). Le jeu s'ouvre ensuite sans réseau.

## Essayer ses changements

```sh
cd jeu && python3 -m http.server
```

Puis ouvrir http://localhost:8000. Rien à compiler.

## Où trouver quoi

- `jeu/` : le jeu, en JavaScript, sans étape de construction.
  - `jeu.js` : déplacements, sac, énigmes, arrivée sur l'île, joueurs et parties gardées.
  - `accueil.js` : l'accueil, une dune face à l'île et un chevalet par joueur (`PLACES` : cinq). `papier.js` : boutons et feuilles en papier découpé.
  - `monde.js` : l'île (onze tableaux, liste `TABLEAUX`), son relief, ses chemins, ce qui y est posé.
  - `formes.js` : les formes dessinées (arbres, palmiers, rochers, fleurs, coquillages), de près et de loin. `bati.js` : maisons, moulins, ponts, toits.
  - `fille.js` : l'héroïne (la peintre au grand pinceau) et sa marche. `trajets.js` : par où elle passe.
  - `peinture.js` : la pâte (papier, crayon, aquarelle).
  - `ambiance.js` : la bande son (vagues, vent, oiseaux, ruisseaux), entièrement calculée.
  - `musique.js` : la musique de fond, un seul morceau (`musique-1.mp3`, « Sun Through the Window », créé avec l'IA générative de Google), très bas, avec une minute de silence entre deux passages.
  - `lieux.js`, `decors.js`, `epreuves.js`, `objets.js` : le décor des énigmes, les habitants et les objets du sac.
  - `fin.js` : la fin, une fois l'île entière réveillée : le vieux gardien du phare à qui Élodie rend ses couleurs, la barque qu'ils construisent, son départ, et Élodie qui reste veiller.
  - `lib/` : Three.js 0.187.0, minifié, et la police Pangolin (sa licence est à côté).
- `android/` : l'application Android. Le jeu entier est dedans, servi à un WebView ; elle ne demande aucune autorisation. `fabrique.sh` la fabrique et la signe. La clé de signature est dans les fichiers du projet Claude (`android/`), jamais dans le dépôt.
- `web/` : la version à installer depuis une adresse web, sur iPhone, Android ou ordinateur. `node web/fabrique.mjs dossier/` ajoute au jeu une icône, le plein écran et une copie gardée sur l'appareil : il s'ouvre ensuite sans réseau. `.github/workflows/page.yml` la refait et la met en ligne à chaque changement de `main` ; un jeu déjà installé prend la nouvelle version à l'ouverture suivante.
- `outils/enigmes.mjs` : le plan des 46 énigmes. `node outils/enigmes.mjs` vérifie qu'il n'y a pas d'impasse et estime la durée.

## Repères

- Aucune image à charger : tout est dessiné par le code. Un objet s'ajoute dans `objets.js`, une forme du décor dans `formes.js`.
- L'alpha du rendu porte la « vie » : 0 au crayon, 1 à l'aquarelle.
- Une cible doit répondre partout où elle se voit, pas seulement en son centre (`vise` et `eauA` dans `jeu.js`).
- Le son accompagne, il ne résout rien : une suite musicale se lit d'abord à l'œil (`P.tache` pose une tache de la couleur de chaque note), et l'indice est toujours « regarde ». Le bouton du haut-parleur règle à part la musique et les sons du jeu (clé `ile-au-crayon-volumes`) et coupe tout (clé `ile-au-crayon-silence`).
- Dans un lieu endormi, on n'entend que le vent et les vagues. Les bêtes, les feuilles et l'eau douce attendent que toutes ses énigmes soient résolues (tables `CHANTS`, `LITS` et `NU` d'`ambiance.js`). Les vagues restent lentes et discrètes : une toutes les douze secondes environ, sans claquer (`lame`). La musique, elle, y joue étouffée, comme derrière une fenêtre, et s'ouvre quand la couleur revient ; elle s'efface dès que le jeu joue des notes.
- Deux difficultés, avec les mêmes 46 énigmes. Petits : la bulle dessinée, le bouton de l'œil, et moins de choses à retenir. Leurs mélodies ont trois notes au lieu de cinq (deux, puis trois), leur ciel trois étoiles à trois hauteurs au lieu de cinq à quatre, leur chouette trois tailles de champignon au lieu de cinq. Grands : un « ? », puis elle mime si l'on insiste. On en change à tout moment sur la carte (`relance` et `regle` dans `jeu.js`) : les pierres levées gardent un état par difficulté (`etoiles#`, et `etoiles#3` chez les petits), et un ciel déjà trouvé reste celui qu'on a trouvé.
- Cinq joueurs au plus, chacun avec sa tête d'animal, sa partie et sa difficulté. Tout est gardé dans le navigateur (clé `ile-au-crayon-joueurs`) : une partie ne suit pas d'un appareil à l'autre.
- L'arrivée est réglée par une table de moments, `REVEIL` dans `jeu.js`. Elle se joue pour chaque nouveau joueur ; `self.essai.arrive()` la relance.
- La fin se joue d'elle-même après la dernière énigme, et à l'ouverture d'une partie finie avant qu'elle n'existe. Elle ne bloque jamais : là où le doigt peint ou choisit, Élodie continue seule si on ne touche à rien. Deux étapes sont gardées dans la partie : `gardien` (il est réveillé, on reprend à la barque) et `adieu` (tout est vu, on retrouve la dernière image). `self.essai.E.joue(n)` la relance, à partir de la barque (1), du départ (2) ou de la dernière image (3). Ses cadrages sont donnés en taille à montrer, `large` pour un écran couché.
- Pour un essai automatique, mettre `self.essaiFige = true` avant le chargement : la boucle s'arrête et `self.essai` pilote le jeu.
- Changer de musique : donner un nouveau nom au fichier (`musique-2.mp3`), car un appareil garde l'ancien tant que le nom ne change pas.
