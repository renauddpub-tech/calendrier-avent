# Sources et conventions — THE GREAT GOAT SHOW

## Le modèle mathématique
Le jeu utilise explicitement le **protocole classique** :
1. Une voiture est placée de manière équiprobable derrière l'une des trois portes.
2. Le candidat choisit une porte.
3. L'animateur **connaît** la voiture ; il ouvre systématiquement une autre porte avec une chèvre. Si plusieurs portes perdantes sont disponibles, il en choisit une au hasard.
4. L'animateur propose **à chaque manche** de rester ou changer.

Sous ces règles, rester remporte **1/3** des manches et changer **2/3**. Le jeu de 100 portes généralise le protocole : 98 chèvres révélées, **1 %** de chances de gagner en restant et **99 %** en changeant. La simulation fait jouer les deux stratégies aux mêmes tirages et calcule les résultats effectivement obtenus, sans les maquiller.

Dans le mode alternatif, l'animateur choisit **uniformément au hasard** l'une des deux portes que le candidat n'a pas choisies, sans connaître la position de la voiture. Dans un tiers environ des manches, il ouvre accidentellement la voiture, et le tour se termine. Parmi les tours où il révèle une chèvre, les chances conditionnelles de gagner en restant et en changeant sont toutes deux **1/2**. Le jeu distingue ces manches du total simulé.

La réussite ou l'échec d'une manche ne prouve à lui seul aucune règle : une stratégie avantageuse peut perdre.

## Sources académiques et historiques
- Richard D. Gill, « The Monty Hall Problem is not a Probability Puzzle (It's a Challenge in Mathematical Modelling) », 2010. https://www.math.leidenuniv.nl/~gillrd/essential_MHP.pdf
- Richard D. Gill, « The Monty Hall Problem », étude de probabilités et de modélisation. https://www.math.leidenuniv.nl/~gillrd/mhp-statprob.pdf
- Steve Selvin, « A Problem in Probability (Letter to the Editor) », *The American Statistician*, 1975 (référence historique reprise dans l'analyse de Gill).
- Marilyn vos Savant, réponse à Craig F. Whitaker dans *Ask Marilyn*, *Parade*, 9 septembre 1990 (contexte et controverse présentés dans Gill).
- Walter T. Herbranson et Julia Schroeder, « Are birds smarter than mathematicians? Pigeons (Columba livia) perform optimally on a version of the Monty Hall Dilemma », *Journal of Comparative Psychology*, vol. 124, n° 1, 2010, p. 1–13. DOI : https://doi.org/10.1037/a0017703 ; notice https://pubmed.ncbi.nlm.nih.gov/20175592/

## Création et droits
- L'émission imaginaire **The Great Goat Show**, son animateur « Monsieur Monté », les chèvres disco, les dialogues, l'interface et les dessins SVG/CSS sont originaux.
- L'esthétique rappelle les jeux télévisés psychédéliques des années 1970, dont *Let's Make a Deal*, sans utiliser d'images, de logos, d'extraits sonores ou d'enregistrements appartenant à cette émission.
- Les effets sonores éventuels sont synthétisés en temps réel dans le navigateur ; ils sont désactivés par défaut.
- Aucune donnée de partie n'est transmise à un serveur et aucun stockage local n'est utilisé.
