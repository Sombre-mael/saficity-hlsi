# SafiCity — frontend V2

Prototype du challenge Halisi pour signaler un dépôt à Lubumbashi. Cette version modifie uniquement la branche `saficity-frontend`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

## Parcours de démonstration

- Accueil : un appel principal « Signaler un dépôt ». La barre de navigation regroupe accueil, carte, suivi et signalement (menu repliable sur mobile). « Voir comment ça marche » mène au récit sur l’accueil ; la démo interactive se charge à part.
- Signalement : photo, description, GPS ou point sur la carte ; coordonnées manuelles en secours. Un repère de quartier peut compléter la description.
- Suivi : référence affichée à la fin et réutilisable dans le même navigateur (un exemple : `SC-DEMO1`).
- Carte : uniquement les signalements validés, en cours ou résolus ; liste disponible même si les tuiles OpenStreetMap ne chargent pas.
- Espace agent (lien en pied de page) : qualification des dépôts, affectation fictive à une agence, suivi de la preuve et clôture locale après contrôle. Ce parcours de démonstration n’est pas authentifié.
- Espace agence : file de missions attribuées à l’agence fictive choisie, démarrage de la collecte, photo et note de terrain, puis retour à l’agent pour contrôle. Le mode connecté annonce clairement que les comptes et les affectations réels ne sont pas encore disponibles.
- Le plan éditorial SVG est une illustration, pas une source de données géographiques. La section d’explication anime ce plan selon le défilement et respecte la préférence de réduction des animations.

Le prototype stocke la démo dans le navigateur ; il ne contacte ni la ville, ni Neon, ni Halisi. Au raccordement, les routes FastAPI deviennent la source des signalements. Le repère facultatif peut être joint à la description si le contrat multipart ne change pas. La visibilité et la clôture vérifiée doivent être contrôlées côté serveur.

Le parcours Agent → Agence → Agent est décrit dans [OPERATIONS.md](OPERATIONS.md). Halisi n’est pas connecté ; aucun contrôle biométrique n’est simulé comme une vérification réelle.

## Parcours visuel V3

L’accueil et le récit utilisent la même scène illustrative (image générée, non documentaire). Le récit montre successivement la photo, le lieu sur un schéma non navigable et l’état d’un exemple fictif. Le défilement fait évoluer les visuels ; les boutons Photo / Lieu / Suivi permettent de changer d’étape sans dépendre de l’animation. Les mouvements sont désactivés avec la préférence de réduction des animations. Le bouton principal, le formulaire et la carte réelle n’ont pas changé.

## Parcours d’utilisation V4

Le formulaire affiche les trois éléments validés, distingue l’appareil photo de la galerie et ramène au premier champ manquant. La confirmation montre la référence, la photo et le statut initial. Le suivi explique le statut et permet d’essayer un exemple sans déposer de photo. Le même repère anime la transition de la photo vers le plan du récit. Aucun contrat backend ni stockage démo n’a changé.

### V5 : vérification du lieu et résultat
- GPS, choix sur carte ou quartier et repère écrit. Un lieu sans coordonnées reste consultable par sa référence et ne devient pas un point sur la carte.
- Le rapprochement démo compare uniquement les signalements publics actifs, à environ 200 m ou, sans coordonnées comparables, sur un repère textuel précis identique. Aucun regroupement automatique ; l’utilisateur peut continuer.
- Cas illustratif de nettoyage : `#suivi/SC-DEMO3`. Exemple de rapprochement : « Ruashi, près du marché » ou latitude `-11.658`, longitude `27.485`.

### Raccordement à FastAPI (contrat V2)
- Démarrer Vite avec `VITE_SAFICITY_API_URL=https://<origine-de-test>` (exemple fictif) ou `http://localhost:8000` en local. L’API doit autoriser l’origine du frontend via CORS. Aucune clé, URL Neon, valeur Halisi ni mot de passe dans Vite.
- Sans URL, le mode normal n’effectue ni dépôt ni action de gestion. `?mode=demo` ouvre séparément le prototype local ; aucun élément de cette démo ne part au serveur.
- Le dépôt attend une référence UUID et un statut `pending` confirmés. Le multipart V2 porte photo, description, latitude et longitude. Le repère écrit n’est envoyé qu’en mode V3 confirmé. Un repère sans point reste disponible dans la démo locale seulement.
- Vérifier contre le Swagger effectif : `POST /api/admin/login` en JSON (`login`, `password`, réponse `access_token`), formats des listes publiques et agent, compteurs et noms des catégories. Les noms de catégories du client sont une convention de raccordement, pas une spécification du serveur. Le backend actuellement déployé ne fournit pas de route de clôture.
- Le jeton agent reste en mémoire pour la durée de l’écran. Hors démo, aucune priorité ni note locale n’est simulée comme enregistrée : le contrat disponible ne les décrit pas.
- La clôture réelle est verrouillée tant que le serveur ne fournit pas la preuve et le verrou Halisi décrits ci-dessous. Le client ne collecte aucune donnée biométrique, ne tente jamais un repli vers une clôture V2 sans preuve et ne marque pas un dossier résolu localement en mode connecté.
- `pnpm test` couvre notamment dépôt, visibilité avant validation, login, validation, intervention et refus ou confirmation de clôture avec réponses de test. Ces tests ne sont pas une preuve de raccordement à Gildas ni de vérification Halisi réelle.


### Photos d’intervention et correction du point (extension V3 à valider avec Gildas)
- En démonstration locale : un dossier prévoyant seulement un repère écrit doit recevoir des coordonnées valides avant sa validation ; aucun dossier sans coordonnées ne figure dans la liste publique de la carte. En cours, l’agent ajoute la photo après et une note, puis clôture localement. L’avant/après affiche uniquement les photos liées à ce dossier. Le dossier exemple du récit reste explicitement illustratif.
- Nouveau `PATCH /api/admin/reports/{id}/location` : corps JSON `latitude`, `longitude`. Vérifier le rôle, la transition et les bornes ; conserver l’ancien point dans l’historique si applicable. Refuser la validation d’un dossier non géolocalisé côté serveur également.
- Nouveau champ facultatif `landmark` (120 caractères max) dans le multipart de création et la lecture autorisée du dossier. Les coordonnées sont toujours nécessaires en mode connecté.
- Étendre `POST /api/admin/reports/{id}/resolve` en multipart avec `after_photo` : fichier JPEG réencodé. Le serveur stocke une version privée, vérifie l’identité de l’agent selon la procédure officielle Halisi, et confirme dans une même transaction `resolved`, la référence de la preuve et l’événement de clôture. En cas de refus ou d’échec, aucun statut ni lien public ne change ; gérer les répétitions sans double clôture et supprimer les fichiers temporaires inutilisés. Aucun fichier biométrique ni secret n’est transmis par cette interface. Halisi vérifie la personne, pas l’authenticité du nettoyage.
- Réponse attendue de clôture : dossier avec le même UUID, `status: resolved` et `after_image_url` (ou enveloppe `report` contenant ces champs). Fournir un lien signé à durée courte pour `after_image_url` dans le suivi public uniquement à l’état résolu, zéro contenu non approuvé. Le réel ne doit pas se fermer si le serveur refuse ou ne renvoie pas la preuve.
- Activer `VITE_SAFICITY_EVIDENCE_V3=true` seulement après validation des nouveaux contrats avec le serveur. N’activer `VITE_SAFICITY_RESOLVE_SERVER_MANAGED=true` qu’après avoir vérifié la procédure et son succès/refus réels. Ce document précise le travail à coordonner, ne certifie pas que Gildas l’a déployé.

### Navigation et accueil
- Barre fixe, indicateur actif sur ordinateur, menu compact sur mobile. Les transitions respectent la réduction des animations.
- L’accueil présente le signalement et charge la démo séparément à la demande.

### Accueil : récit illustratif de la Ruashi
La scène de l’accueil réagit à la position des quatre chapitres réels, sans espace réservé artificiel : photo, repère, traitement, résultat. Référence fictive SC-DEMO3, suivie d’un lien vers son dossier et le comparateur avant/après. L’aide et le pied de page donnent un accès direct aux parcours utiles. Avec la préférence de mouvement réduit ou une fenêtre de faible hauteur, le récit est statique et toutes les actions restent accessibles.
