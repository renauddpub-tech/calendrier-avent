# Le calcaire vote-t-il à gauche ?

## Objet de la maquette

Cette enquête interactive adapte la fiche de Renaud en un parcours de datajournalisme conçu d’abord pour le téléphone. Elle sert à valider la lecture, les interactions et la compréhension avant une éventuelle intégration au lecteur du Wassmas.

**Adresse GitHub Pages prévue :** [ouvrir la maquette](https://renauddpub-tech.github.io/calendrier-avent/maquettes/calcaire/).

Le dossier possède son propre HTML, ses styles, son JavaScript et ses données. Il ne modifie ni l’ouverture des cases, ni le lecteur du calendrier, ni les archives chiffrées. La prévisualisation est accessible directement par son adresse ; aucune case du calendrier ne pointe vers elle. Son contenu est public une fois le dossier publié. La balise `noindex, nofollow` demande aux moteurs de ne pas l’indexer ; elle ne constitue pas un contrôle d’accès.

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
| `index.html` | Texte adapté, structure sémantique, schémas et références. |
| `styles.css` | Mise en page mobile et ordinateur, contrastes, animations et impression. |
| `app.js` | Navigation, mémoire locale, comparateurs, cartes et simulateur. |
| `data/alabama.js` | Données et chemins SVG précalculés, chargés localement. |
| `data/elections-2024.csv` | Résultats électoraux par comté, téléchargeables. |
| `data/population-2024.csv` | Effectifs et proportions démographiques, téléchargeables. |
| `data/alabama-counties.geojson` | Contours simplifiés des comtés. |
| `assets/blackbelt-nasa.jpg` | Mosaïque satellite NASA avec crédit dans la page. |
| `SOURCES.md` | Provenance, méthode et limites des données. |

## Publication et intégration future

Le workflow existant « Publier le calendrier » se déclenche sur un push dans `main`. Son script `scripts/build.sh` copie déjà tout `site/` vers `_site/` : il publie donc ce sous-dossier à l’adresse indiquée sans changement de configuration. Une branche de travail seule ne produit pas une prévisualisation GitHub Pages. Aucun déclenchement anticipé des journées ni utilisation de `FORCE_ALL` n’est nécessaire.

Pour une intégration ultérieure, extraire les composants réutilisables et définir un format de fiche distinct dans le lecteur. Conserver les liens du calendrier, la gestion du focus et la navigation entre journées. Préparer séparément le contenu propre à la fiche et ses actifs, puis les inclure dans son archive selon la procédure existante. Ne pas remplacer les archives actuelles, copier leurs clés ou modifier le calendrier de publication pour valider cette maquette. La décision d’intégrer ce format aux cases reste une étape distincte.

## Vérifications

Contrôles statiques effectués : syntaxe JavaScript valide ; huit sections ; absence d’ID dupliqués, d’ancres internes cassées, de sélecteurs d’ID manquants et de fichiers locaux référencés absents ; 67 comtés et FIPS uniques ; cohérence des totaux électoraux et des ratios démographiques ; présence des trois formations géologiques. Les sommes électorales correspondent aux totaux officiels : **772 412** voix Harris, **1 462 616** voix Trump, **30 062** autres suffrages, soit **2 265 090** au total. Le simulateur borne le groupe A entre 20 et 60 voix pour maintenir le groupe B entre 0 et 40 et le total à 60.

Contrôles dans Chromium : rendu ordinateur et cadres responsive de 320, 375, 390 et 430 px ; absence de débordement horizontal ; cibles des boutons visibles d’au moins 44 px ; choix d’un comté et d’une hypothèse ; menu ; ouverture de la bibliographie ; cartes de vote, population et géologie ; superposition et réglage d’opacité ; trois scénarios et réglage clavier du simulateur. La légende démographique utilise la même interpolation de couleurs que les comtés.

Les essais responsive utilisent des cadres de navigateur ; ils ne constituent pas une certification sur appareil. La compatibilité sur Safari iOS et Chrome Android réels, la restitution par lecteur d’écran et la préférence système de réduction des animations restent à confirmer par un essai dédié.
