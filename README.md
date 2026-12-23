# Carrière

**Jouer : https://vin100zz.github.io/carriere/**

Jeu de gestion pour téléphone : une carrière de footballeur, de 16 ans à la retraite. Pas de match à jouer : on choisit
ses clubs, son travail, ses réponses aux dilemmes, et l'on vit avec. Application web installable (PWA), jouable sans
réseau. Référence d'écran : Pixel 9 Pro XL.

## Jouer sur le PC

Double-cliquer sur `servir.bat` (Python 3 requis), puis ouvrir http://localhost:8020.

## Installer sur le téléphone

Ouvrir https://vin100zz.github.io/carriere/ dans Chrome, puis menu, « Ajouter à l'écran d'accueil », « Installer ».
GitHub Pages sert la branche `main` telle quelle : pousser dessus met le jeu à jour.

Sans passer par le web : téléphone en débogage USB, `servir.bat` lancé, puis `adb reverse tcp:8020 tcp:8020`. Ouvrir
http://localhost:8020 dans Chrome sur le téléphone et installer.

À la première ouverture, le jeu garde tout sur le téléphone (16 Mo). Attendre une minute avant de couper le réseau.
La partie et les carrières passées sont dans le stockage du navigateur : effacer les données du site les efface.

## Fichiers

| Fichier | Rôle |
|---|---|
| `js/engine.js` | Les règles : niveau, temps de jeu, saisons, offres, palmarès, score. Aucun affichage |
| `js/events.js` | Les dilemmes : textes, conditions, effets, suites des années plus tard |
| `js/legacy.js` | Dons, entourage, défis, destins : ce qui change d'une vie à l'autre et ce qui en reste |
| `js/face.js`, `img/visage.png` | Le visage choisi, posé sur chaque maillot, et son vieillissement |
| `js/ui.js`, `app.css` | Les écrans |
| `charte.css` | La charte de Football Manager, copiée telle quelle |
| `data/world.json`, `data/packs/` | Clubs, concurrents, salaires ; tenues et écussons par division |
| `sw.js` | Le jeu hors ligne |
| `tools/build_data.py` | Refait `data/` depuis les CSV de fmastra : `python tools/build_data.py CHEMIN_DE_FMASTRA` |
| `tools/build_face.py` | Refait le masque du visage à partir de `data/packs` : `python tools/build_face.py` (Pillow et numpy requis) |
| `tools/build_sw.mjs` | À lancer après tout changement (`node tools/build_sw.mjs`) : sans lui, un téléphone garde l'ancienne version |

## Vérifier

- `node tests/simulate.mjs 150 hasard` : 150 vies au hasard ; aucune ne se bloque, tous les dilemmes sortent.
- `node tests/simulate.mjs 150 sense` : les mêmes avec des choix réfléchis, qui doivent rapporter nettement plus.
- `node tests/mobile.cjs` vérifie les thèmes clair et sombre sur quatre formats tactiles, la navigation et la conservation de la partie (Playwright).
- `node tests/ecrans.cjs 448 865` : une vie jouée au doigt dans Chromium, puis une autre sans réseau (demande Playwright).
- `node tests/dilemmes.cjs 800` : chaque dilemme et chacune de ses issues tiennent à l'écran sans défiler.
- `node tests/reprise.mjs main` : une partie commencée avec la version en ligne se finit avec la nouvelle.
- `node tools/build_sw.mjs --verifie` : la liste des fichiers hors ligne est à jour.
