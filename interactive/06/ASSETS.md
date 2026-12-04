# Images et typographie — bibliothèque persane

Les fichiers ci-dessous sont auto-hébergés. Les deux images sont des reproductions de véritables objets conservés au Metropolitan Museum of Art. Elles servent de références visuelles aux arts du livre ; les phrases pédagogiques de la maquette ne sont pas des citations de ces manuscrits.

## Frontispice retenu pour l'ouverture

- **Fichier :** `assets/mantiq-al-tayr-frontispice.jpg` — JPEG, 445 × 624 pixels, 143 105 octets.
- **Œuvre :** *Illuminated Frontispiece of a Manuscript of the Mantiq al-Tayr (Language of the Birds)*, poème de Farid al-Din ‘Attar.
- **Calligraphie :** Sultan ‘Ali al-Mashhadi ; **enluminure :** Zain al-‘Abidin al-Tabrizi, selon la notice du musée.
- **Date et lieux :** texte daté de 892 de l'hégire / 1487, copié à Hérat (aujourd'hui en Afghanistan) ; enluminure vers 1600, à Ispahan (Iran).
- **Technique :** encre, aquarelle opaque, argent et or sur papier.
- **Collection :** The Metropolitan Museum of Art, numéro **63.210.1**, Fletcher Fund, 1963.
- **Notice :** <https://www.metmuseum.org/art/collection/search/455250>
- **Image téléchargée :** <https://images.metmuseum.org/CRDImages/is/web-large/DP234076.jpg>
- **Droits :** domaine public ; diffusion dans le programme Open Access du Met sous **CC0**.

Légende proposée : « Frontispice du *Mantiq al-Tayr* (Le Langage des oiseaux), texte copié à Hérat en 1487, enluminure à Ispahan vers 1600. The Metropolitan Museum of Art, 63.210.1 — domaine public. »

Texte alternatif proposé : « Page enluminée du Langage des oiseaux, ornée de motifs floraux bleus et dorés. »

Le visuel montre une page de poésie calligraphiée encadrée de cartouches, rinceaux et ornements dorés et bleus. Garder la page entière lorsque l'espace le permet. Si le cadrage CSS n'en montre qu'une partie, ajouter « détail » à la légende. Ne pas traiter les mots manuscrits comme une traduction des exercices.

Contexte du manuscrit : [article de Yumiko Kamada, The Met, 2010](https://www.metmuseum.org/essays/the-mantiq-al-tayr-of-1487). L'œuvre d'‘Attar est en persan ; voir également la [notice d'un feuillet du même poème, Walters Art Museum](https://mobile.thedigitalwalters.org/Data/WaltersManuscripts/html/W678/description.html), qui donne explicitement le persan comme langue principale.

## Reliure complémentaire

- **Fichier :** `assets/reliure-iran-xvie.jpg` — JPEG, 599 × 457 pixels, 97 314 octets.
- **Œuvre :** *Bookbinding (Jild-i kitab)* ; artisan non identifié dans la notice.
- **Date et lieu :** début du XVIe siècle, Iran.
- **Technique :** cuir, papier-mâché et or.
- **Collection :** The Metropolitan Museum of Art, numéro **64.1.2**, Rogers Fund, 1964.
- **Notice :** <https://www.metmuseum.org/art/collection/search/451736>
- **Image téléchargée :** <https://images.metmuseum.org/CRDImages/is/web-large/sf64-1-2a.jpg>
- **Droits :** domaine public ; diffusion dans le programme Open Access du Met sous **CC0**.

Légende proposée : « Reliure iranienne, début du XVIe siècle. Cuir, papier-mâché et or. The Metropolitan Museum of Art, 64.1.2 — domaine public. »

Texte alternatif proposé : « Deux plats de reliure sombre, avec des médaillons dorés et des angles ornés de motifs rouges et or. »

Les JPEG fournis sont les versions « web-large » du musée, téléchargées sans retouche ni recompression. La photographie de la reliure est une seconde référence disponible, sans obligation de l'afficher dans l'interface.

## Licence des images

La notice de chaque objet porte la mention **Public Domain** et l'API du musée retourne `isPublicDomain: true`. Le programme [Open Access du Met](https://www.metmuseum.org/hubs/open-access) place les images d'œuvres du domaine public à disposition sous [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Les références de collection sont conservées pour la traçabilité, même si CC0 n'impose pas d'attribution.

## Police persane

- **Famille :** Vazirmatn, regular, graisse **400**.
- **Fichier :** `assets/Vazirmatn-Regular.woff2` — 50 684 octets, fichier original non modifié.
- **Projet officiel :** <https://github.com/rastikerdar/vazirmatn>
- **Téléchargement :** <https://raw.githubusercontent.com/rastikerdar/vazirmatn/master/fonts/webfonts/Vazirmatn-Regular.woff2>
- **Copyright :** 2015 The Vazirmatn Project Authors.
- **Licence :** SIL Open Font License **1.1**, copie intégrale dans `assets/OFL-Vazirmatn.txt`.
- **Licence source :** <https://raw.githubusercontent.com/rastikerdar/vazirmatn/master/OFL.txt>

Cette police est conçue pour le persan et l'arabe. Elle est servie localement, sans requête vers Google Fonts.

```css
@font-face {
  font-family: "Vazirmatn";
  src: url("assets/Vazirmatn-Regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

[lang="fa"], .persian {
  font-family: "Vazirmatn", Tahoma, sans-serif;
  font-weight: 400;
  letter-spacing: normal;
}
```

Indiquer `lang="fa"` et `dir="rtl"` sur les fragments persans ; utiliser un élément `bdi` lorsque le fragment se trouve dans une ligne française. Ne pas espacer les lettres persanes avec `letter-spacing` : l'écriture se lie. Le fichier livré est une fonte de graisse 400, pas une fonte variable.

## Intitulé de la bibliothèque

**کتابخانه** signifie « bibliothèque » ; translittération française de travail : *ketâbkhâne*. La traduction est vérifiée dans le [New Persian-English Dictionary, entrée کتابخانه](https://persiandict.com/lexemeen/c49d6fb2b3634e6bb95d58c8.html). Ce mot peut servir d'intitulé bilingue réel, sans ajout de fausse citation décorative.

Sources et téléchargements vérifiés le 4 décembre 2026.
