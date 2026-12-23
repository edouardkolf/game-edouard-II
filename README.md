# Game Edouard II

Jeu d'aventure « point and click » avec Marion, dans un style d'album illustré. Prévu pour le téléphone, au doigt, sans texte à lire.

## Où trouver quoi

- `jeu/` : ce qui tourne dans le navigateur. Pour l'instant, une page d'essai de la marche.
- `jeu/marion/` : les images calculées de Marion (planches WebP) et leur index `marion.json`.
- `art/marion/` : la fabrique de Marion.
  - `marion.c` : le modèle 3D (volumes mathématiques), les poses, la lumière et le trait d'encre.
  - `visage.py` : le visage, dessiné à plat puis enroulé sur la tête.
  - `rendu.py` : calcule toutes les images.

- `art/marion-blender/` : la nouvelle Marion, reprise de zéro dans Blender, en aplats (cel shading, sans contour). Pas encore branchée dans `jeu/`.
  - `marion.blend` : le personnage avec squelette, regard, mimiques et l'action « Coucou ». Blender 5.3 conseillé.
  - `marion.py` : construit tout le personnage. Couleurs et ligne de cheveux se règlent en haut du fichier.
  - `rendu.py` : planches, comparaison avec contour, coucou animé et `marion.blend`.

Dans Blender, sélectionner le squelette « Marion » : regard, bouche, yeux et sourcils sont dans ses propriétés personnalisées.

```sh
pip install bpy pillow     # Python 3.13, ffmpeg pour la vidéo
python3 art/marion-blender/rendu.py /tmp/planches
```

## Refaire les images (première Marion)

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
