# THE GREAT GOAT SHOW — prototype Monty Hall

**Adresse :** `/maquettes/monty-hall/`.

Version jouable autonome de la fiche 17 (« Monty Hall », mathématiques et probabilités) du carnet pédagogique Wassmas. **Édition principale affectée au 9 décembre 2026** : le jeu de la case se trouve dans `interactive/09/` et sera déverrouillé au changement de date selon le fuseau Europe/Paris. Cette URL conserve la prévisualisation hors calendrier.

## Parcours (5 à 7 minutes)
1. **Choisir une porte** : voiture tirée uniformément au hasard.
2. **L'animateur sait** : il révèle systématiquement une chèvre et propose de rester ou changer.
3. **Révélation** : résultat de la manche, contre-factuel, historique et parties libres.
4. **Duel des stratégies** : 100 manches identiques pour les deux stratégies, simulations animées, graphiques et résultats calculés à chaque lancement.
5. **Finale 100 portes** : choisir parmi 100 portes, 98 éliminations, choix final, probabilités de 1 % et 99 %.
6. **Coulisses** : trois règles du jeu, commutateur animateur informé/au hasard, simulation conditionnelle de 1 000 manches, bonus historiques.

## Art direction et interactivité
Télévision psychédélique des années 1970 : orange, rose, turquoise, prune, portes cintrées, stars, rayons, costumes et éclairages. Tous les décors sont dessinés en HTML, CSS et SVG originaux. Effets audio originaux générés via Web Audio, **off par défaut**. Aucun fichier externe nécessaire à l'expérience, à l'exception de liens documentaires ouverts à la demande.

Le jeu est contrôlable au clavier et sur mobile. Les utilisateurs préférant les animations réduites obtiennent les résultats immédiatement. Les animations longues incluent un bouton « passer ». Aucun compte, aucun cookie propre au jeu, aucune mesure d'audience ni stockage des choix.

## Structure
- `index.html` : six actes et sources ;
- `style.css` : direction artistique, transitions et variantes responsive ;
- `math.js` : fonctions pures du tirage et des simulations, testables par Node ;
- `app.js` : interactions, navigation, machine à statistiques, sons Web Audio ;
- `SOURCES.md` : hypothèses, limites et bibliographie.

## Contrôles
```sh
python3 -B -m unittest discover -s tests -p 'test_monty_show.py' -v
node --check site/maquettes/monty-hall/app.js
node --check site/maquettes/monty-hall/math.js
```

Les tests couvrent les 3, 5 et 100 portes exhaustivement (emplacement de la voiture et première porte), la conservation de la voiture, les deux stratégies complémentaires, une simulation reproductible de 100 000 manches et l'exactitude du mode animateur aléatoire sous condition de dévoiler une chèvre.

La vérification du rendu réel sur plusieurs navigateurs demeure utile ; les contrôles de publication testent également le verrouillage au 8 décembre et l’ouverture au 9 décembre.
