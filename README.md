# Un Wassmas en apprenant — calendrier de l'Avent 2026

Site public : https://renauddpub-tech.github.io/calendrier-avent/

Le site affiche 24 cases du 1er au 24 décembre. Le script `scripts/build.sh` n'ajoute les fiches du jour que lorsque leur date est arrivée selon le fuseau **Europe/Paris** ; les fiches classiques restent dans `content/NN.enc`. Les fiches interactives ont priorité sur les archives correspondantes et sont publiées depuis `interactive/NN/`.

## Fiches interactives publiées

- **4 décembre — Le calcaire vote-t-il à gauche ?** : `interactive/04/` ; cartographie, résultats électoraux, géologie.
- **5 décembre — Eurovision et Révolution des œillets** : `interactive/05/` ; poste de radio interactif, documents d'archives datés.
- **6 décembre — Le persan sans « il » ni « elle »** : `interactive/06/` ; expérience interactive de traduction, bibliothèque persane, pages enluminées et jeu de contexte. Cette version est rétablie en remplacement de la fiche Scanlon.
- **8 décembre — Et si c’était Wass qui faisait éternuer Toma ?** : `interactive/08/` ; jeu d’enquête original arc-en-ciel, cinq suspects, microscope, archives vétérinaires, piège du test positif et tribunal final. Publication automatique le 8 décembre à l’heure de Paris.
- **9 décembre — The Great Goat Show / Monty Hall** : `interactive/09/` ; jeu télévisé psychédélique avec 3 portes, simulation de 100 manches, finale de 100 portes et comparaison des règles de l’animateur. **Déblocage programmé le 9 décembre à 00 h 00 (Europe/Paris)** ; remplace la fiche chiffrée préexistante `content/09.enc` lors de la publication.

Chaque fiche possède un `fiche.json` (`format: "interactive"`) et un lien de retour vers la case correspondante. Le calendrier récupère `days/index.json` après le déploiement.

## Nouveaux mini-jeux en laboratoire

- **Le goût du match / GOLDEN** : `site/maquettes/golden-match/`, maquette jouable de rencontres fictives entre huit golden retrievers masculins, sur les goûts, l'habitus, le capital culturel et la distinction. Interface de swipe, trois préférences, matchs réciproques fictifs, révélations sociologiques et expérience sur la légitimation du goût. **Non affectée à une date**. Illustrations originales SVG et tests dans `tests/test_golden_match.py`.
- **The Great Goat Show / Monty Hall** : `site/maquettes/monty-hall/`, maquette jouable conservée pour les tests ; son édition principale est affectée à la case du 9 décembre. Jeu télévisé psychédélique 1970, choix de portes, gagnants révélés, duel statistique de 100 manches, finale de 100 portes et variante de l'animateur ignorant. Moteur mathématique isolé dans `math.js`, tests et documentation dans `tests/test_monty_show.py` et `SOURCES.md`.

## Maquettes conservées

- `site/maquettes/scanlon/` : **version enrichie complète** de l’animation Scanlon et de sa DA inspirée de *The Good Place*, hors calendrier, conservée pour une autre date.
- `site/maquettes/persan/` : maquette de la bibliothèque persane, également publiée dans la case 6.
- `site/maquettes/radio-oeillets/` : redirection vers la case 5, qui est l'édition publiée.
- `site/maquettes/calcaire/` : redirection vers la case 4.

L'index du laboratoire se trouve dans `site/maquettes/index.html`.

## Sources et droits

Voir les fichiers `SOURCES.md` propres à chaque expérience. Dans la maquette Scanlon, les GIF GIPHY et l’extrait officiel YouTube de *The Good Place* sont intégrés via les lecteurs des plateformes **uniquement après un clic**. Leur lecture automatique n’est pas garantie, contrairement à l’expérience persane qui n’en dépend pas. Aucune vidéo ni GIF historique n'est réhébergé. Les photographies portugaises et les assets de la bibliothèque persane conservent leurs crédits.

## Tests et déploiement

Exécuter :

```sh
python3 -B -m unittest discover -s tests -p 'test_*.py' -v
```

Les tests construisent un site temporaire avec une clé fictive aux 3, 4, 5, 6, 7, 8 et 9 décembre et contrôlent les assets de chaque fiche et les URL de retour. La GitHub Action `Publier le calendrier` teste puis construit et déploie sur GitHub Pages depuis `main`.

Le code source du dépôt GitHub est public ; le mécanisme de date contraint uniquement les pages publiées, pas la lecture du code source.
