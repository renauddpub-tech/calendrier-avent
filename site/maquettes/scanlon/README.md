# Everything is fine. Vraiment ? — Prototype Scanlon

Cette version test reste accessible à `/maquettes/scanlon/`. **La version publiée dans le calendrier est désormais la case du 6 décembre**, située dans `interactive/06/`. La bibliothèque persane, auparavant affectée à cette case, est préservée dans `site/maquettes/persan/`.

## Parcours pédagogique (6 séquences)

1. Bienvenue dans un paradis inspiré des codes comiques de *The Good Place*.
2. Le mensonge parfait : le lecteur choisit d'effacer le souvenir de Camille, de le laisser, ou de demander son consentement. **Ce dilemme est une fiction originale**, pas une intrigue tirée de la série.
3. Un faux calculateur de bonheur affiche des points **fictifs**, pour provoquer la réflexion sur les limites d'un score.
4. Trois objections sont examinées individuellement, sans confondre contractualisme et vote majoritaire.
5. L'extrait officiel de Chidi sur le contractualisme est proposé en lecteur YouTube intégré, puis le lecteur compare trois règles générales.
6. Un bilan rappelle les décisions, explique Scanlon et souligne que la réflexion ne fournit pas une note automatique.

Les séquences sont accessibles depuis les boutons latéraux après avoir été atteintes une première fois. Les étapes 2 et 5 nécessitent un choix pour continuer. Les réponses et le niveau de progression ne sont pas stockés en dehors de la page et s'effacent au rechargement. Tous les contrôles sont natifs et accessibles au clavier, avec une prise en charge de `prefers-reduced-motion`.

## Médias et droits

Trois lecteurs externes, affichés **uniquement après un clic** :
- [GIF « Everything Is Fine » — GIPHY / compte officiel @thegoodplace](https://giphy.com/gifs/thegoodplace-nbc-the-good-place-WocDy1iZ3AudkEcg8g)
- [GIF d'Eleanor — GIPHY / compte officiel @thegoodplace](https://giphy.com/gifs/thegoodplace-season-1-xUOxf60LnwVrh70jO8)
- [« Eleanor's Sexy Mailman and Contractualism » — chaîne officielle YouTube *The Good Place*](https://www.youtube.com/watch?v=5EnPCumxQqA)

Les contenus externes ne sont ni téléchargés, ni réhébergés, ni automatiquement chargés. Leur affichage, y compris les cookies éventuels, dépend des conditions et restrictions des plateformes ; les liens sources restent visibles en cas de blocage. **Citer NBCUniversal n'autorise pas la copie de ses images ou vidéos.** Les personnages de la série sont évoqués uniquement pour expliquer la référence, sans reproduire leurs dialogues.

## Œuvres et crédits

- T. M. Scanlon, *What We Owe to Each Other*, Harvard University Press, 1998.
- *The Good Place*, série créée par Michael Schur, NBC / Universal Television, 2016–2020.
- Saison 1, épisode 6, « What We Owe to Each Other », diffusé le 13 octobre 2016.
- Extrait YouTube officiel « Eleanor's Sexy Mailman and Contractualism » (publication le 31 mai 2026 selon la notice vérifiée pour la maquette).

L'interface et l'histoire de Camille sont des créations pédagogiques originales. La direction graphique (vert menthe, interfaces optimistes, tableau noir) fait référence à l'univers de la série sans utiliser son logo officiel ou des images sous forme de fichiers copiés.

## Vérification

Depuis la racine du dépôt :

```sh
python3 -B -m unittest discover -s tests -p 'test_scanlon_prototype.py' -v
node --check site/maquettes/scanlon/app.js
```

La navigation et le rendu sur de vrais appareils ne sont pas certifiés par les tests statiques. La version publique du 6 décembre conserve les interactions du prototype avec les liens de retour adaptés.
