# Un Wassmas en apprenant — calendrier de l'Avent 2026

Site public : https://renauddpub-tech.github.io/calendrier-avent/

Le site affiche 24 cases du 1er au 24 décembre. Le script `scripts/build.sh` n'ajoute les fiches du jour que lorsque leur date est arrivée selon le fuseau **Europe/Paris** ; les fiches classiques restent dans `content/NN.enc`. Les fiches interactives ont priorité sur les archives correspondantes et sont publiées depuis `interactive/NN/`.

## Fiches interactives publiées

- **4 décembre — Le calcaire vote-t-il à gauche ?** : `interactive/04/` ; cartographie, résultats électoraux, géologie.
- **5 décembre — Eurovision et Révolution des œillets** : `interactive/05/` ; poste de radio interactif, documents d'archives datés.
- **6 décembre — Everything is fine. Vraiment ? / Scanlon** : `interactive/06/` ; dilemme sur l'effacement d'un souvenir douloureux, comparaison de principes, objections et liens vers les extraits officiels de *The Good Place*. Cette version remplace l'atelier persan précédemment affecté à la case 6.

Chaque fiche possède un `fiche.json` (`format: "interactive"`) et un lien de retour vers la case correspondante. Le calendrier récupère `days/index.json` après le déploiement.

## Maquettes conservées

- `site/maquettes/scanlon/` : prototype d'origine de l'animation Scanlon, conservé pour comparaison et évolution.
- `site/maquettes/persan/` : **bibliothèque persane complète**, désormais hors calendrier ; ses fichiers, images, polices et crédits sont préservés en vue d'une réaffectation.
- `site/maquettes/radio-oeillets/` : redirection vers la case 5, qui est l'édition publiée.
- `site/maquettes/calcaire/` : redirection vers la case 4.

L'index du laboratoire se trouve dans `site/maquettes/index.html`.

## Sources et droits

Voir les fichiers `SOURCES.md` propres à chaque expérience. Les GIF GIPHY et l'extrait officiel YouTube de *The Good Place* sont intégrés via les lecteurs des plateformes **uniquement après un clic**. Aucune vidéo ni GIF historique n'est réhébergé. Les photographies portugaises et les assets de la bibliothèque persane conservent leurs crédits.

## Tests et déploiement

Exécuter :

```sh
python3 -B -m unittest discover -s tests -p 'test_*.py' -v
```

Les tests construisent un site temporaire avec une clé fictive aux 3, 4, 5 et 6 décembre et contrôlent les assets de chaque fiche et les URL de retour. La GitHub Action `Publier le calendrier` teste puis construit et déploie sur GitHub Pages depuis `main`.

Le code source du dépôt GitHub est public ; le mécanisme de date contraint uniquement les pages publiées, pas la lecture du code source.
