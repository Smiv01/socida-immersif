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
  - « Abidjan la nuit 5, 6 » : Hermannkass, CC BY-SA 4.0
- **Véhicules** : photos officielles publiées sur suzuki-ci.com, geely.ci et renault-ci.com (sites des marques distribuées par SOCIDA). Pour une mise en ligne publique, faites valider leur usage par SOCIDA.
- Les images sont chargées directement depuis ces sites et ne sont pas copiées dans le dossier. Si un site change une adresse, l'image correspondante disparaîtra.

## Catalogue, 360° et carte
- 36 véhicules légers et 16 véhicules industriels, avec filtres par marque et par type. Chaque fiche mène à un devis prérempli.
- Les caractéristiques affichées viennent de suzuki-ci.com et isuzu-cotedivoire.com. Les modèles sans chiffres publiés n'en affichent pas. Aucun prix n'est affiché.
- Badge 360° : 9 modèles Suzuki, rendus officiels de suzuki-ci.com. La vue de la Swift montre la génération précédente.
- Carte des 4 agences (3 à Abidjan, 1 à San-Pédro) : positions et services de la page Contacts de socida-ci.com, fond OpenStreetMap.

## À brancher avant une vraie mise en service (début de `src/ui.js`)
- `WHATSAPP` : numéro officiel de SOCIDA. Tant qu'il est vide, le bouton WhatsApp est masqué.
- `FORM_ENDPOINT` : adresse qui reçoit les demandes. Tant qu'elle est vide, le visiteur envoie lui-même un email déjà rédigé.
- Dans `src/template.html`, retirer la ligne `noindex` pour apparaître sur Google.

## Photos de fond
Les 5 photos d'Abidjan sont dans le dossier `photos/` (à garder à côté de `index.html`). Wikimedia Commons ne sert plus que de secours. Auteurs : Edison McCullen (CC BY 4.0) pour le Plateau, le boulevard Mockey et la vue du Liva Novotel ; Hermannkass (CC BY-SA 4.0) pour Abidjan la nuit 5 et 6. Leurs noms doivent rester affichés en bas du site.

## À faire confirmer par SOCIDA
- Forland : la marque et son logo figurent sur la page Atelier de socida-ci.com, mais les modèles vendus en Côte d'Ivoire n'y sont pas listés. Le T5 et le L7 affichés viennent du site officiel Forland Malaisie (photos avec volant à droite).
- La marque HELI (chariots élévateurs) : citée par l'annuaire Go Africa, absente du site officiel.
- Le taux du simulateur (9 %) est un exemple.
- L'usage des photos et logos des marques.
- Aucun témoignage client n'est affiché : il faut de vrais avis.
- Toyota n'est pas une marque SOCIDA. Le Suzuki Across est conçu avec Toyota.
