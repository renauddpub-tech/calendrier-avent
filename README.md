# Un Wassmas en apprenant, le calendrier de l’avent version monsieur du CDI

Calendrier de l’Avent : une fiche par jour, du 1er au 24 décembre 2026.

Le workflow `Publier le calendrier` construit le site à partir des journées arrivées, en utilisant la date de Paris. Les archives classiques se trouvent dans `content/` et sont déchiffrées uniquement lors de leur publication.

## Fiche interactive du 4 décembre

La fiche **« Le calcaire vote-t-il à gauche ? »** remplace le contenu de la case 4. Ses sources sont dans `interactive/04/`, hors du dossier public `site/`. Le build les copie dans `_site/days/04/` à partir du 4 décembre 2026 ; l’ancienne archive du jour 4 n’est alors pas utilisée.

Le calendrier lit `format: "interactive"` dans l’index et ouvre l’enquête en pleine page. Le lien de retour retrouve la case 4. Le lien de l’ancienne maquette redirige vers cette même case et respecte sa disponibilité.

Les fichiers interactifs sont visibles dans ce dépôt public, mais leur présence sur GitHub Pages reste conditionnée à la date de publication. Les autres fiches restent dans leurs archives chiffrées.

## Vérification de la publication

```sh
python3 -B -m unittest discover -s tests -p 'test_interactive_build.py' -v
```

Ces tests construisent un site temporaire aux dates des 3, 4 et 5 décembre, avec des archives fictives et une clé de test. Ils vérifient la date d’ouverture, le remplacement effectif de la fiche 4 et le fonctionnement des journées classiques.

Voir [la documentation de la fiche 4](interactive/04/README.md) et [ses sources](interactive/04/SOURCES.md).
