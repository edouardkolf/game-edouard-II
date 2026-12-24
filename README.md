# Game Edouard II

« L'île au crayon » : un point and click à l'aquarelle, prévu pour le téléphone, au doigt, sans texte à lire. Une petite peintre échoue sur une île dessinée au crayon ; chaque lieu dont elle résout les énigmes prend sa couleur et s'anime.

## Essayer

```sh
cd jeu && python3 -m http.server
```

Puis ouvrir http://localhost:8000. Rien à compiler.

## Où trouver quoi

- `jeu/` : le jeu, en JavaScript, sans étape de construction.
  - `jeu.js` : déplacements, sac, énigmes, partie gardée.
  - `monde.js` : l'île (onze tableaux, liste `TABLEAUX`), son relief, ses chemins, ce qui y est posé.
  - `formes.js` : les formes dessinées (arbres, palmiers, rochers, fleurs, coquillages), de près et de loin. `bati.js` : maisons, moulins, ponts, toits.
  - `fille.js` : l'héroïne (la peintre au grand pinceau) et sa marche. `trajets.js` : par où elle passe.
  - `peinture.js` : la pâte (papier, crayon, aquarelle).
  - `lieux.js`, `decors.js`, `objets.js` : le décor des énigmes, les habitants et les objets du sac.
  - `lib/` : Three.js 0.187.0, minifié.
- `outils/enigmes.mjs` : le plan des 46 énigmes. `node outils/enigmes.mjs` vérifie qu'il n'y a pas d'impasse et estime la durée.
- `art/marion/` : l'ancienne fabrique du personnage de Marion, en pause. Sa page d'essai et ses images ont laissé la place à l'île ; elles restent dans l'historique, au commit 55b1409.

## Repères

- Aucune image à charger : tout est dessiné par le code. Un objet s'ajoute dans `objets.js`, une forme du décor dans `formes.js`.
- L'alpha du rendu porte la « vie » : 0 au crayon, 1 à l'aquarelle.
- Une cible doit répondre partout où elle se voit, pas seulement en son centre (`vise` et `eauA` dans `jeu.js`).
- Pour un essai automatique, mettre `self.essaiFige = true` avant le chargement : la boucle s'arrête et `self.essai` pilote le jeu.
