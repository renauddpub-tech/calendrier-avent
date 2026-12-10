# GOLDEN — Le goût du match

**URL du prototype :** `/maquettes/golden-match/`.

Une application fictive de rencontres **entre hommes**, représentés par huit **golden retrievers adultes masculins**. L'expérience interactive, inspirée de la sociologie du goût dans *La Distinction* de Pierre Bourdieu, utilise une satire animée originale en aplats de couleur, sans copier une série existante.

## Parcours (6–8 minutes)

1. Accueil GOLDEN et présentation du jeu.
2. Création d'un profil en choisissant une activité, une musique et un plaisir, sans hiérarchisation des goûts.
3. Huit cartes illustrées et swipes au geste / boutons accessibles.
4. Matchs réciproques fictifs calculés avec le moteur, conversation autour du jugement culturel.
5. Cartes de profils retournées : origine des goûts, pluralité des ressources, habitus et distinction.
6. Même karaoké décrit de deux façons : expérience sur la légitimation.
7. Conclusion nuancée : Bourdieu, Peterson & Kern, Lahire ; rejouabilité et galerie des personnages.

## Le casting masculin

Hector, Rox, Malo, Gaspard, Sandro, Billie, Nino et Alban. Tous sont fictifs, golden retrievers mâles et participants à une application de rencontres entre hommes. Les personnages ont des parcours culturels parfois contradictoires pour éviter les stéréotypes de classe sociale.

## Fichiers

- `index.html` : sept écrans, 8 illustrations, informations de sources et liens du laboratoire ;
- `assets/*.webp` : huit portraits originellement créés en PNG, convertis en WebP légers pour le site ; `assets/cover.webp` : collage des quatre personnages de la page d’accueil ;
- `style.css` : identité visuelle, interface téléphonique responsive ;
- `logic.js` : modèle de préférences, réciprocités fictives, calculs testables sans navigateur ;
- `app.js` : progression, gestion des swipes, défilement, profils retournés, mini-test, résultats ;
- `SOURCES.md` : bibliographie et précautions sociologiques.

L'interface se lance sans service tiers ; les images sont auto-hébergées. Aucun backend, compte, journal de swipes ou stockage local.

## Tests

```sh
python3 -B -m unittest discover -s tests -p 'test_golden_match.py' -v
node --check site/maquettes/golden-match/app.js
node --check site/maquettes/golden-match/logic.js
```

**Case du 10 décembre 2026** : cette maquette reste disponible dans le laboratoire. Une copie complète, avec les mêmes portraits WebP et les liens adaptés au calendrier, est publiée dans `interactive/10/` dès le 10 décembre à 00 h 00 (Europe/Paris).
