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

## Deux maquettes interactives

La page `site/maquettes/index.html` rassemble deux expériences autonomes, publiées pour prévisualisation :

- `site/maquettes/radio-oeillets/` : **22 h 55 — Restez à l’écoute**, une radio d’archives et un récit en six étapes sur les deux signaux de la Révolution des œillets. La direction artistique évoque le Portugal des années 1970 : poste en bois, papier imprimé, vermillon et typographie d’affiche Archivo Black. Trois photographies d’archives sont intégrées avec leurs dates et crédits : un mural daté de 1974 selon son auteur, puis deux vues du Portugal en 1975 conservées au Nationaal Archief.
- `site/maquettes/persan/` : **La bibliothèque des mots**, cinq étapes pour explorer le pronom persan `او` et le rôle du contexte dans la traduction. L’ambiance de bibliothèque s’appuie sur un véritable frontispice du *Mantiq al-Tayr*, conservé au Metropolitan Museum of Art et diffusé sous CC0, avec une palette de papier, bleu profond et or. La police persane Vazirmatn est auto-hébergée sous licence SIL OFL 1.1.

Les parcours utilisent HTML, CSS et JavaScript sans dépendance, avec navigation au clavier, retours explicites, affichage mobile et respect de la préférence de réduction des animations. Les références sont présentées dans les pages et dans leurs fichiers `SOURCES.md`. Les archives sonores sont consultables sur les sites officiels, par liens externes.

Les photographies de 1975 documentent les lendemains de la révolution ; leurs légendes conservent cette datation. Le frontispice persan sert de référence aux arts du livre ; les phrases pédagogiques ne sont pas des citations du manuscrit. Les notices et licences complètes figurent dans [les crédits photographiques de la radio](site/maquettes/radio-oeillets/ARCHIVES.md) et [les crédits visuels et typographiques de la bibliothèque persane](site/maquettes/persan/ASSETS.md).

Ces maquettes n’ont pas encore de numéro de case. Pour une intégration ultérieure, leurs fichiers pourront être placés dans `interactive/NN/` avec une fiche de métadonnées et les liens adaptés. Le mécanisme de publication à la date prévue existe déjà pour la fiche 4.

## Publications des 5 et 6 décembre 2026

La fiche du **5 décembre** (« Une chanson de l’Eurovision et la Révolution des œillets ») se trouve dans `interactive/05/` ; celle du **6 décembre** (« Le persan sans « il » ni « elle » ») dans `interactive/06/`.

Les deux versions remplacent les archives des jours correspondants à la date de Paris, en appliquant le mécanisme de `scripts/build.sh` déjà utilisé pour le jour 4. Les anciennes URL de prévisualisation sont des redirections vers les cases 5 et 6, sans assets publics avant ouverture. Leurs sources et licences figurent dans les dossiers `interactive/05/` et `interactive/06/`. Ces sources restent consultables dans le dépôt GitHub public, même avant ouverture sur GitHub Pages.

La suite de tests vérifie le verrouillage les 3–4 décembre, la publication de la fiche 5 le 5 décembre et celle de la fiche 6 le 6 décembre. Elle est exécutée par GitHub Actions avant chaque déploiement nécessaire.

## Prototype Scanlon : le mensonge parfait

Une expérience indépendante est accessible à `site/maquettes/scanlon/`. Elle explore le contractualisme de T. M. Scanlon à travers une fiction sur la mémoire, avec des références explicites à *The Good Place*. Les GIF et l'extrait officiel sont chargés en iframe après clic ; aucun média tiers n'est réhébergé. Voir la [documentation du prototype](site/maquettes/scanlon/README.md).

Les tests incluent désormais `test_scanlon_prototype.py` ; ce prototype ne remplace aucune case du calendrier.
