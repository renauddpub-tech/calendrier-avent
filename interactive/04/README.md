# Le calcaire vote-t-il à gauche ?

## Fiche du 4 décembre

Cette enquête interactive adapte la fiche de Renaud en un parcours de datajournalisme conçu d’abord pour le téléphone. Elle remplace la fiche 4 du calendrier Wassmas 2026.

**Point d’entrée :** [case 4 du calendrier](https://renauddpub-tech.github.io/calendrier-avent/#jour-4).

Le contenu et les actifs sont rangés hors de `site/`. Le build les copie dans `days/04/` seulement à partir du **4 décembre 2026, heure de Paris**, à la place du contenu de l’ancienne archive `content/04.enc`. Avant cette date, la case reste verrouillée et la page interactive est absente du site publié. L’ancienne adresse `/maquettes/calcaire/` renvoie vers la case 4.

Le lecteur ouvre cette fiche en pleine page dans le même onglet. Le lien « Calendrier » revient à la case 4, sans rouvrir automatiquement l’enquête. Le jour suivant n’est proposé que s’il apparaît dans l’index des journées publiées. Les sources de cette édition interactive restent consultables dans le dépôt GitHub public.

## Le parcours

Durée visée : **7 à 9 minutes**, avec un défilement vertical libre, un sommaire et un retour permanent au calendrier.

| Étape | Intention et interaction |
| --- | --- |
| 1. L’énigme | Introduire le rapport inattendu entre les roches et le vote. |
| 2. Une bande bleue | Explorer les résultats de 67 comtés de l’Alabama et choisir une hypothèse. |
| 3. Le détour vendéen | Comparer habitat, propriété, pouvoir et tendances politiques dans l’interprétation de Siegfried. |
| 4. Avant les champs, la mer | Faire évoluer une coupe pédagogique : mer, craie, sols. |
| 5. L’histoire humaine | Relier économie cotonnière, esclavage, migrations, droits civiques et transformations politiques. |
| 6. Les couches du territoire | Comparer vote, population et formations crayeuses ; superposer la géologie aux deux premières cartes. |
| 7. Le piège des statistiques | Répartir 60 voix entre deux groupes fictifs de 60 et 40 personnes. |
| 8. Ce qu’on emporte | Retrouver son hypothèse, lire la conclusion et consulter les sources et la méthode. |

Les menus, boutons et sélecteurs complètent les cartes tactiles. La réduction des animations suit la préférence du navigateur. L’hypothèse et le chapitre consulté sont mémorisés dans ce navigateur seulement, avec une commande d’effacement.

## Fonctionnement et données

La page utilise du **HTML, du CSS et du JavaScript natifs**. Tous les actifs nécessaires sont servis depuis ce dossier. La consultation n’appelle aucune API de données, aucun service de tuiles cartographiques et aucun serveur applicatif. Aucun abonnement supplémentaire n’est nécessaire dans le cadre du GitHub Pages public déjà utilisé par le projet. Les liens de références ouvrent les sites des producteurs.

| Famille | Origine et périmètre | Limite de lecture |
| --- | --- | --- |
| Résultats électoraux | Alabama Secretary of State, présidentielle 2024, résultats certifiés le 26 novembre 2024. | Pourcentages calculés sur tous les suffrages, autres candidatures et votes écrits compris. La superficie des comtés ne représente pas leur nombre d’électeurs. |
| Population | U.S. Census Bureau, estimations au 1er juillet 2024, Vintage 2024. | Catégorie « Black or African American alone », tous âges. Ce sont des résidents, et non le corps électoral ou les votes individuels. |
| Géologie | Geological Survey of Alabama, Special Map 220A, 2006 : Mooreville, Demopolis et Prairie Bluff Chalk. | Trois formations sélectionnées ; ce n’est ni tout le groupe Selma, ni une carte des sols fertiles, ni le tracé d’un ancien littoral. |

Les contours des comtés proviennent du Census 2024 et sont simplifiés pour une comparaison régionale sur écran. Les couches vectorielles utilisent la même projection d’affichage. La photographie NASA est présentée séparément, sans superposition cartographique.

Les paysages vendéens, la coupe géologique et le simulateur sont explicitement présentés comme des schémas ou une expérience fictive. Les ressemblances entre cartes ne prouvent pas une causalité unique et ne permettent pas de déduire le bulletin de chaque habitant. Les tendances historiques décrites par Siegfried ne sont pas assimilées aux partis actuels.

Les références, crédits et opérations de préparation sont détaillés dans [SOURCES.md](SOURCES.md) et dans la rubrique « Sources et méthode » de la page.

## Fichiers

| Chemin | Rôle |
| --- | --- |
| `fiche.json` | Numéro 4, titre, discipline et format interactif pour l’index du calendrier. |
| `index.html` | Texte adapté, structure sémantique, schémas et références. |
| `styles.css` | Mise en page mobile et ordinateur, contrastes, animations et impression. |
| `app.js` | Navigation, mémoire locale, comparateurs, cartes et simulateur. |
| `data/alabama.js` | Données et chemins SVG précalculés, chargés localement. |
| `data/elections-2024.csv` | Résultats électoraux par comté, téléchargeables. |
| `data/population-2024.csv` | Effectifs et proportions démographiques, téléchargeables. |
| `data/alabama-counties.geojson` | Contours simplifiés des comtés. |
| `assets/blackbelt-nasa.jpg` | Mosaïque satellite NASA avec crédit dans la page. |
| `SOURCES.md` | Provenance, méthode et limites des données. |

## Publication

Le workflow « Publier le calendrier » se déclenche sur les mises à jour de `main` et vérifie régulièrement les journées à publier. `scripts/build.sh` conserve la date de Paris comme règle de publication. Quand le jour 4 est arrivé, `interactive/04/` prend la priorité sur `content/04.enc` ; les autres jours suivent leur traitement existant.

`days/index.json` indique `format: "interactive"` pour cette fiche. Le calendrier n’ouvre une fiche que lorsqu’elle est présente dans cet index. La publication anticipée n’est pas utilisée pour l’intégration.

Les tests isolés `tests/test_interactive_build.py` simulent les 3, 4 et 5 décembre avec une clé factice et des archives synthétiques. Ils ne nécessitent aucune clé du projet.

## Vérifications

Contrôles statiques effectués : syntaxe JavaScript valide ; huit sections ; absence d’ID dupliqués, d’ancres internes cassées, de sélecteurs d’ID manquants et de fichiers locaux référencés absents ; 67 comtés et FIPS uniques ; cohérence des totaux électoraux et des ratios démographiques ; présence des trois formations géologiques. Les sommes électorales correspondent aux totaux officiels : **772 412** voix Harris, **1 462 616** voix Trump, **30 062** autres suffrages, soit **2 265 090** au total. Le simulateur borne le groupe A entre 20 et 60 voix pour maintenir le groupe B entre 0 et 40 et le total à 60.

Contrôles dans Chromium : rendu ordinateur et cadres responsive de 320, 375, 390 et 430 px ; absence de débordement horizontal ; cibles des boutons visibles d’au moins 44 px ; choix d’un comté et d’une hypothèse ; menu ; ouverture de la bibliographie ; cartes de vote, population et géologie ; superposition et réglage d’opacité ; trois scénarios et réglage clavier du simulateur. La légende démographique utilise la même interpolation de couleurs que les comtés.

Les essais responsive utilisent des cadres de navigateur ; ils ne constituent pas une certification sur appareil. La compatibilité sur Safari iOS et Chrome Android réels, la restitution par lecteur d’écran et la préférence système de réduction des animations restent à confirmer par un essai dédié.

Contrôle d’intégration : les trois builds simulés (3, 4 et 5 décembre) passent. Dans Chromium, l’ouverture depuis la case 4, la transition depuis une fiche classique, le retour par le lien et par le bouton précédent du navigateur, la redirection de l’ancien lien avant publication et l’apparition du lien vers le jour 5 ont été vérifiés. Le bandeau d’intégration reste sans débordement à 320 et 390 px.
