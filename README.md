<a href="https://vin100zz.github.io/carriere/"><img src="docs/affiche.jpg" alt="Carrière" width="100%"></a>

# Carrière

Jeu de gestion pour téléphone : une carrière de footballeur, de 16 ans à la retraite. Pas de match à jouer : on choisit
ses clubs, son travail, ses réponses aux dilemmes, et l'on vit avec. Application web installable (PWA), jouable sans
réseau. Référence d'écran : Pixel 9 Pro XL.

69 nationalités, 1 011 clubs dans 53 pays. On débute dans un grand centre de formation, chez soi, tout en bas ou dans le pays
où sa famille est partie. Le talent est le même partout, pas les yeux posés dessus : un club ne recrute pas quatre étages
plus bas, et l'on n'apprend plus grand-chose dans un championnat trop petit pour soi. D'où des échelons (Pérou, Argentine,
Portugal, Angleterre), des filières (la Suède vend aux Pays-Bas, le Ghana au Danemark), et parfois un grand d'Europe qui
vient chercher un gamin de 18 ans. Rarement (une carrière sur vingt environ), un grand club tombe même amoureux d'un inconnu de
21 à 29 ans et l'emmène sans étape : son entraîneur lui donne une saison pour saisir sa chance.

## Jouer sur le PC

Double-cliquer sur `servir.bat` (Python 3 requis), puis ouvrir http://localhost:8020.

## Installer sur le téléphone

Ouvrir https://vin100zz.github.io/carriere/ dans Chrome, puis menu, « Ajouter à l'écran d'accueil », « Installer ».
GitHub Pages sert la branche `main` telle quelle : pousser dessus met le jeu à jour.

Sans passer par le web : téléphone en débogage USB, `servir.bat` lancé, puis `adb reverse tcp:8020 tcp:8020`. Ouvrir
http://localhost:8020 dans Chrome sur le téléphone et installer.

À la première ouverture, le jeu garde tout sur le téléphone (26 Mo). Attendre une minute avant de couper le réseau.
La partie et les carrières passées sont dans le stockage du navigateur : effacer les données du site les efface.

## Fichiers

| Fichier | Rôle |
|---|---|
| `js/engine.js` | Les règles : niveau, temps de jeu, saisons, offres, palmarès, score. Aucun affichage |
| `js/events.js` | Les dilemmes : textes, conditions, effets, suites des années plus tard |
| `js/legacy.js` | Points de départ, dons, entourage, défis, destins : ce qui change d'une vie à l'autre et ce qui en reste |
| `js/face.js`, `img/visage.png`, `img/contour.png` | Le visage choisi, posé sur chaque maillot, et son vieillissement ; le contour commun à toutes les images |
| `js/ui.js`, `app.css` | Les écrans |
| `charte.css` | La charte de Football Manager, copiée telle quelle |
| `data/world.json`, `data/packs/`, `data/selections/` | Clubs, concurrents, salaires ; tenues et écussons par division ; tenues des sélections, portées jusqu'au premier club |
| `sw.js` | Le jeu hors ligne |
| `tools/monde.py` | La carte du football : pays, divisions, filières, salaires, nationalités. C'est là qu'on ajoute un pays |
| `tools/build_data.py` | Refait `data/` depuis les CSV de fmastra : `python tools/build_data.py CHEMIN_DE_FMASTRA` (un quart d'heure ; `--selections` : dix secondes, sans les tenues des clubs ; `--sans-images` : quelques secondes) |
| `tools/build_face.py` | Refait le masque du visage à partir de `data/packs` : `python tools/build_face.py` (Pillow et numpy requis) |
| `tools/build_sw.mjs` | À lancer après tout changement (`node tools/build_sw.mjs`) : sans lui, un téléphone garde l'ancienne version |

## Vérifier

- `node tests/simulate.mjs 150 hasard` : 150 vies au hasard ; aucune ne se bloque, tous les dilemmes sortent.
- `node tests/simulate.mjs 150 sense` : les mêmes avec des choix réfléchis, qui doivent rapporter nettement plus.
- `node tests/simulate.mjs 60 sense 0 - PE bas --vies` : la même chose pour une nationalité et un départ, et le chemin de chaque vie, club par club.
- `node tests/mobile.cjs` vérifie les thèmes clair et sombre sur quatre formats tactiles, la navigation et la conservation de la partie (Playwright).
- `node tests/ecrans.cjs 448 865` : une vie jouée au doigt dans Chromium, puis une autre sans réseau (demande Playwright).
- `node tests/dilemmes.cjs 800` : chaque dilemme et chacune de ses issues tiennent à l'écran sans défiler.
- `node tests/reprise.mjs main` : une partie commencée avec la version en ligne se finit avec la nouvelle.
- `node tools/build_sw.mjs --verifie` : la liste des fichiers hors ligne est à jour.
