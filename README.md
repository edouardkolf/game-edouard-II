# Game Edouard II

Jeu d'aventure « point and click » avec Marion, dans un style d'album illustré. Prévu pour le téléphone, au doigt, sans texte à lire.

## Où trouver quoi

- `jeu/` : ce qui tourne dans le navigateur. Pour l'instant, une page d'essai de la marche.
- `jeu/ile/` : essai du nouveau jeu, « L'île au crayon ». Point and click sans texte ; l'île est un croquis que l'eau met en couleur à l'aquarelle.
  - `monde.js` : l'île (onze tableaux, liste `TABLEAUX`), son relief, ses chemins, ce qui y est posé. `formes.js` : les formes dessinées (arbres, palmiers, rochers, fleurs, coquillages), de près et de loin. `bati.js` : maisons, moulins, ponts, toits.
  - `fille.js` : l'héroïne (la peintre au grand pinceau) et sa marche. `trajets.js` : par où elle passe. `peinture.js` : la pâte (papier, crayon, aquarelle).
  - `jeu.js` : déplacements, sac, énigmes, partie gardée. `lieux.js`, `decors.js`, `objets.js` : le décor des énigmes, les habitants et les objets du sac.
  - `lib/` : Three.js 0.187.0, minifié.
- `jeu/marion/` : les images calculées de Marion (planches WebP) et leur index `marion.json`.
- `art/marion/` : la fabrique de Marion.
  - `marion.c` : le modèle 3D (volumes mathématiques), les poses, la lumière et le trait d'encre.
  - `visage.py` : le visage, dessiné à plat puis enroulé sur la tête.
  - `rendu.py` : calcule toutes les images.

## Refaire les images

```sh
pip install cairocffi numpy pillow
cd art/marion
gcc -O3 -march=native -ffast-math -fopenmp marion.c -o /tmp/marion-bin -lm
python3 rendu.py /tmp/marion-bin ../../jeu/marion               # tout, environ 20 min sur 2 coeurs
python3 rendu.py /tmp/marion-bin ../../jeu/marion /tmp/m coucou # une seule planche
```

## Essayer

```sh
cd jeu && python3 -m http.server
```

## Repères

- 8 directions, 0 = face à nous, puis de 45° en 45° vers la gauche de l'écran.
- Un cycle de marche = 16 images = 3,73 unités parcourues. Garder ce rapport, sinon les pieds glissent.
- Marion mesure environ 13 unités, semelles à z = 0.
- La lumière vient d'en haut à gauche : les décors doivent la respecter.
