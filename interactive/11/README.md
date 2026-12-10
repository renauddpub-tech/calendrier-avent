# Jour 11 — Tu me dois quoi ? / Le Bureau des dettes

**Date de déblocage : vendredi 11 décembre 2026, Europe/Paris**. Le jeu est publié par la construction automatique déclenchée à partir de cette date (première exécution supplémentaire programmée pour 00 h 00, avec éventuel délai de GitHub Actions).

## Publication et antériorité
L'édition principale est dans `interactive/11/` et remplace la fiche chiffrée antérieure `content/11.enc` à partir du 11 décembre, via la priorité prévue dans `scripts/build.sh`. Le 10 décembre 2026, aucun fichier `days/11` n'est servi et la case 11 est verrouillée. À partir du 11 décembre, la fiche `fiche.json` de format `interactive` inscrit cette case au calendrier et ouvre directement le jeu.

Une version de laboratoire demeure disponible dans `site/maquettes/dette-graeber/`, comme pour les autres maquettes du projet. Elle ne modifie pas le déblocage de la **case** 11.

## Contenu
Jeu en 7 scènes sur la dette, l'entraide, les comptes mésopotamiens, la conversion des obligations en créances et les catégories morales selon David Graeber. Esthétique de poste de contrôle administratif, visuels HTML/CSS originaux, sons facultatifs désactivés par défaut. `inspection.css` reste distinct de `style.css`, `logic.js` et `app.js` conservent leurs mécaniques existantes.

La couverture `assets/cover.svg` est une création vectorielle originale (guichet, registre, cachet de créance).

## Tests
`tests/test_interactive_build.py` : blocage le 10 décembre, ouverture le 11, priorité sur l'archive antérieure et présence de tous les éléments du jeu. `tests/test_dette_graeber.py` : structure, syntaxe et moteur de jeu.
