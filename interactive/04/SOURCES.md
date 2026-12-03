# Données et actifs vérifiés — Le calcaire vote-t-il à gauche ?

Recherche et vérification : 3 décembre 2026. Cette notice décrit la provenance des données publiées dans la maquette et les traitements appliqués pour leur affichage.

## Carte électorale

Source : Alabama Secretary of State, résultats définitifs certifiés le 26 novembre 2024, présidentielle du 5 novembre 2024, pages PDF 5 et 6 (pages imprimées 1 et 2).
https://www.sos.alabama.gov/sites/default/files/election-2024/State%20Certification%20of%202024%20General%20Election.pdf

67 comtés. Extraction du PDF, corrections des erreurs de reconnaissance sur Hale, Jefferson, Talladega, Tallapoosa, Tuscaloosa, Walker, Wilcox et Winston. Vérification visuelle de la page 6 et rapprochement exact des sommes des 67 comtés avec les six totaux officiels : Harris 772412 ; Trump 1462616 ; Kennedy 12075 ; Stein 4319 ; Oliver 4930 ; write-in 8738. Total 2265090.

Les pourcentages utilisent TOUS les suffrages présidentiels, y compris les write-ins ; aucune restriction au duel Harris–Trump. Trump Alabama : 64,5721 % ; Harris Dallas : 65,8391 % (arrondir dynamiquement).

Fichier publié : `data/elections-2024.csv` ; résultats également intégrés à `data/alabama.js`. Résultats officiels factuels, données réutilisables avec attribution à leur producteur ; pas de reprise de photo ou logo.

## Contours géographiques

US Census Bureau, cartographic boundary files 2024, counties, résolution 1:5 000 000.
https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_county_5m.zip
Présentation : https://www.census.gov/geographies/mapping-files/2024/geo/carto-boundary-file.html

Extraction STATEFP=01 (67 comtés Alabama) ; simplification supplémentaire 0,0015 degré pour un affichage sur téléphone. Réservé à la carte thématique à petite échelle. Projection d'affichage : Albers équivalente, méridien -86,75°, parallèles 30°/35°. Géométries d'origine NAD83. Données produites par agence fédérale américaine, attribution U.S. Census Bureau.

Fichier publié : `data/alabama-counties.geojson`. La limite de l’État et les chemins SVG des comtés sont intégrés à `data/alabama.js`, avec les résultats, la population, les dates et les sources.

## Population

Source officielle : US Census Bureau, Population Division, CC-EST2024-ALLDATA-01, Vintage 2024, publié juin 2025.
https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/counties/asrh/cc-est2024-alldata-01.csv
Documentation : https://www2.census.gov/programs-surveys/popest/technical-documentation/file-layouts/2020-2024/CC-EST2024-ALLDATA.pdf

Sélection YEAR=6 (population estimée au 1er juillet 2024), AGEGRP=0 (tous âges), 67 comtés. Formule : (BA_MALE + BA_FEMALE) / TOT_POP × 100. Catégorie statistique exacte : « Black or African American alone », incluant les personnes hispaniques classées dans cette catégorie. Ce sont des estimations de résidents, PAS des électeurs, ni des comportements individuels. La carte indique son millésime et propose une définition dépliable. Elle ne représente ni le recensement de 2020 ni la composition de l’électorat.

Fichier publié : `data/population-2024.csv` ; données également intégrées à `data/alabama.js`. Exemple Dallas : 25157 / 35545 = 70,7751 %.

## Image satellite NASA

Article primaire : https://science.nasa.gov/earth/earth-observatory/black-belt-prairie-92321/
Image : https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/92000/92321/blackbelt_tmo_2015-2018_lrg.jpg?fit=clip&w=1400
Fichier publié : `assets/blackbelt-nasa.jpg` (1400 px, 293 ko).

Crédit : NASA Earth Observatory / Joshua Stevens ; données MODIS, LAADS et LANCE ; mosaïque de prises de vue 2015–2018. Publiée le 21 juin 2018. La bande claire visible représente un paysage cultivé, PAS une carte directe du sous-sol ni la paléocôte au Crétacé. L’image est présentée séparément des cartes vectorielles ; aucune superposition n’est effectuée.

Conditions NASA : usage éducatif/informatif permis avec attribution, ne pas suggérer soutien de NASA ; pas de copyright tiers identifié sur cette image. https://www.nasa.gov/nasa-brand-center/images-and-media/

## Géologie et histoire : sources fiables

USGS Geolex, Selma Group, âge Crétacé supérieur : https://ngmdb.usgs.gov/Geolex/Units/Selma_3765.html
NASA (article ci-dessus), origine des dépôts de craie dans l'accumulation de carbonate de calcium d'organismes marins.
Alabama Cooperative Extension : https://www.aces.edu/blog/topics/healthy-soils/alabama-soils-blackland-prairie/
National Park Service sur Lowndes et droits civiques : https://www.nps.gov/semo/learn/historyculture/lowndes-interpretive-center.htm

L'Encyclopedia of Alabama donne du contexte social utile, mais sa page Black Belt comporte une erreur d'âge (Tertiaire pour Selma) et ne doit pas servir de référence géologique.

## Géologie vectorielle — obtenue via le Geological Survey of Alabama

Source primaire : service public OneGeology du Geological Survey of Alabama, couche US-AL_GSA_EN_250k_SLS (ID3).
https://map.ogb.state.al.us/arcgis/rest/services/OneGeology/GSA_EN_SURFICIAL_GEOLOGY/MapServer/3

Source indiquée par chaque objet : Geological Survey of Alabama, 2006, Geologic map of Alabama, digital version 1.0: Alabama Geological Survey Special Map 220A. Échelle source 1:250000. Les métadonnées indiquent que les coordonnées ont été converties de NAD1927 vers WGS84 par ESRI.

Requête : ORIG_LABEL IN ('Kd','Km','Kpb') ; géométrie GeoJSON en EPSG4326. 167 polygones reçus et nombre contrôlé par returnCountOnly (167). Répartition : Km / Mooreville Chalk 89 ; Kd / Demopolis Chalk 40 ; Kpb / Prairie Bluff Chalk 38. Généralisation de service 0,0015 degré pour la maquette, correction topologique make_valid, reprojection sur la même grille Albers que les comtés, fusion par formation et simplification 150m pour l'affichage.

Les chemins SVG préparés sont publiés dans `data/alabama.js`, tableau `geology` de trois éléments, avec le code de chaque formation, son âge et le nombre de polygones d’origine. La requête et les traitements décrits ci-dessus permettent de retrouver leur provenance.

La couche est présentée comme une sélection de formations crayeuses du Crétacé supérieur. Cette sélection de trois formations n'est PAS l'ensemble du groupe Selma, ni une carte des sols fertiles, ni une reconstitution du littoral crétacé. La région historique Black Belt, les sols et les affleurements ne coïncident pas exactement.

Crédit de données : Geological Survey of Alabama. Service public avec capacité de requête GeoJSON et copyrightText GSA. Aucune licence CC0 n’est attribuée à ces données : la mention observée sur un autre produit USGS/GSA ne s’applique pas au jeu utilisé ici. L’attribution, l’URL du producteur et la note de généralisation sont conservées.

