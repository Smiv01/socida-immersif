# SOCIDA Côte d'Ivoire : site immersif (prototype)

## Voir le site
- Double-cliquez sur `index.html`. Il faut une connexion internet, car les photos et les polices sont chargées en ligne.
- Ou, dans un terminal ouvert dans ce dossier : `node serve.mjs`, puis ouvrez http://localhost:5173

## Modifier le site
Le code source est dans `src/` :
- `src/template.html` : la structure de la page et les textes
- `src/style.css` : les couleurs et la mise en page (rouge SOCIDA : `--red`)
- `src/stage.js` : les photos du récit (Abidjan) et le catalogue des modèles (photos et liens officiels)
- `src/ui.js` : les services, les agences, les boutons et l'animation au défilement
- `src/catalog.js` : le catalogue par catégorie, la visionneuse 360° et la carte du siège

Après chaque modification, régénérez `index.html` avec : `node build.mjs`

## Les images (toutes réelles)
- **Abidjan** : photos de Wikimedia Commons sous licence libre. Les crédits s'affichent en bas du site.
  - « Le Plateau depuis le Pont ADO » et « Boulevard Jean-Baptiste Mockey », « Abidjan depuis le Liva Novotel » : Edison McCullen, CC BY 4.0
  - « Abidjan la nuit 4, 5, 6 » : Hermannkass, CC BY-SA 4.0
- **Véhicules** : photos officielles publiées sur suzuki-ci.com, geely.ci et renault-ci.com (sites des marques distribuées par SOCIDA). Pour une mise en ligne publique, faites valider leur usage par SOCIDA.
- Les images sont chargées directement depuis ces sites et ne sont pas copiées dans le dossier. Si un site change une adresse, l'image correspondante disparaîtra.

## Catalogue, 360° et carte
- Cartes « Véhicules légers » (34 modèles) et « Véhicules industriels » (10 modèles) : un clic ouvre le catalogue complet en photos, filtrable par marque.
- Badge 360° : 9 modèles Suzuki se tournent au doigt ou à la souris. Ce sont les rendus 360° officiels de suzuki-ci.com. La vue 360° de la Swift montre la génération précédente (c'est indiqué sous la vue).
- Section Agences : le bouton « Voir le siège sur la carte » affiche Google Maps sur le siège (Avenue Amadou Thiam, Zone 4).

## À savoir
- Le catalogue contient 16 modèles réellement proposés par SOCIDA (Suzuki, Geely, Renault). Aucune fiche technique n'a été inventée : le bouton « Site officiel » mène à la fiche du constructeur.
- Toyota n'est pas une marque SOCIDA. Le Suzuki Across est conçu avec Toyota.
- Le formulaire de rendez-vous n'envoie rien : il faut le brancher sur le système de SOCIDA.
