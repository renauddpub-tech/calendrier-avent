# Tu me dois quoi ? — Le Bureau des dettes

**Prototype autonome** : `/maquettes/dette-graeber/` — non affecté à une case datée du calendrier.

## Pitch
Le joueur incarne l'agent stagiaire 0042 d'un ministère imaginaire chargé de transformer les relations humaines en comptes exigibles. Satire rétrofuturiste inspirée de la fiche du carnet « La dette selon David Graeber ».

## Parcours interactif (6–8 minutes)
1. Accueil et recrutement : mission et cadre humoristique.
2. Trois dossiers de services rendus : laisser l'obligation ouverte, convenir d'une contrepartie ou chiffrer une créance.
3. Imprimante de factures : montant, échéance, majoration et cession fictive de créance.
4. Archives : classer des documents comptables, les premières pièces et le récit du troc originel comme catégorie critique (pas comme événement daté).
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
