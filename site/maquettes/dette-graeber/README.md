# Tu me dois quoi ? — Le Bureau des dettes

**Prototype autonome** : `/maquettes/dette-graeber/` — non affecté à une case datée du calendrier.

## Pitch
Le joueur incarne l'agent stagiaire 0042 d'un ministère imaginaire chargé de transformer les relations humaines en comptes exigibles. Satire rétrofuturiste inspirée de la fiche du carnet « La dette selon David Graeber ».

## Parcours interactif (6–8 minutes)
1. Accueil et recrutement : mission et cadre humoristique.
2. Trois dossiers de services rendus : laisser l'obligation ouverte, convenir d'une contrepartie ou chiffrer une créance.
3. Imprimante de factures : montant, échéance, majoration et cession fictive de créance.
4. Archives : **contrôle documentaire corrigé** avec trois emplacements explicitement identifiés (source ancienne, source récente, récit non datable). Les pièces se sélectionnent par clic, peuvent être retirées d'un emplacement, réordonnées et vérifiées. Plus de classement impossible « du plus ancien au plus récent » pour le mythe du troc : le troisième emplacement demande d'identifier une affirmation non historiquement datable.
5. Dette céréalière mésopotamienne, fiction : délai, sanction ou remise de dette ; nuance sur les édits historiques *mišarum*.
6. Audit des logiques morales : entraide, hiérarchie, échange ; trois situations et explications.
7. Dossier final, accompagnement hospitalier : facturer, convenir d'une réciprocité ou ne rien réclamer. Rapport personnalisé et rejouabilité.

## Technique
HTML/CSS/JavaScript sans dépendances, 100 % statique et auto-hébergé. Desktop et mobile, interactions tactiles / clavier, animations réduites si demandées, Web Audio facultatif désactivé par défaut. Aucun serveur, stockage ou collecte d'informations.

- `index.html` : sept scènes, textes, sources et mises en scène.
- `style.css` : direction artistique bureaucratique originale, écrans et illustrations CSS.
- `logic.js` : modèle de décisions pur et vérifiable dans Node.
- `app.js` : états du jeu, écrans, factures et conditions de fin.
- `SOURCES.md` : références bibliographiques et limites historiques.

## Vérification
`python3 -B -m unittest discover -s tests -p 'test_dette_graeber.py' -v`

La maquette reste hors calendrier jusqu'à affectation explicite par l'utilisateur.

## Refonte visuelle (première passe)

Interface de contrôle administratif plus austère, influencée par l'esthétique du jeu *Papers, Please* sans reprendre ses illustrations, emblèmes ni disposition protégée : palette olive/gris, papier jauni, rouge cachet, contours rectilignes, contrastes documentaires, registre d'archives plus dense, bouton de contrôle explicite. Une refonte complète des illustrations et des dialogues reste possible ultérieurement.

## Correctif du contrôle des archives

- Les trois pièces ne sont plus présentées comme trois événements à dater.
- Les emplacements A/B/C précisent deux catégories de sources datables et une affirmation sans date historique.
- Le joueur peut retirer un document d'un emplacement ou réinitialiser sans recommencer toute la partie.
- Un classement incorrect explique précisément comment corriger la saisie ; le bouton de vérification reste utilisable.
- Le contrôle validé débloque la note pédagogique puis la scène suivante.
- Les tests couvrent les six ordres possibles des trois pièces et la nouvelle structure de l'interface.

## Refonte MRQ-42 — inspection administrative (décembre 2026)

La maquette emploie désormais une deuxième feuille CSS `inspection.css` chargée **après** `style.css`, afin de séparer la direction artistique du fonctionnement. Aucun changement dans `logic.js` ou `app.js` : les sept étapes, les choix et les compteurs restent identiques. Nouvelles surfaces : métal olive, formulaires jauni, cartons administratifs et cachets vermillon, contrastes documentaires, typographie condensée + monospace, faux éclairage de bureau et dossier « cas limite ». Réécriture des titres et libellés de navigation en style de guichet. La version s'inspire de l'ambiance des jeux de vérification documentaire (notamment *Papers, Please*) mais **ne copie aucun élément graphique ni interface de jeu existante**.
