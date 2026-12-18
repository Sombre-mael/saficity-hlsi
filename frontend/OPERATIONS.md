# Espaces Agent et Agence

## Parcours disponible

En `?mode=demo#gestion`, l’agent qualifie un signalement, le valide, l’attribue à une agence fictive et démarre l’intervention. En `?mode=demo#agence`, cette agence voit uniquement ses missions fictives, démarre la collecte, ajoute une photo après intervention et une note. L’agent peut demander une correction ou clôturer après avoir contrôlé la preuve. Les données de cette démo restent dans le stockage local du navigateur.

En mode connecté, les fonctions de modération existantes restent disponibles pour les agents authentifiés. L’espace Agence affiche un état d’attente : aucun compte Agence, aucune affectation et aucune preuve réelle ne sont actuellement fournis par l’API SafiCity.

## Branchement Halisi à préparer avec sa documentation

Halisi doit confirmer l’identité de l’agent avant un relais réel à une agence. Le frontend n’a ni clé, ni endpoint, ni réponse contractuelle Halisi. Il affiche donc « à connecter » et ne prétend jamais avoir vérifié l’agent.

Le raccordement attendu se fera côté serveur : associer une identité vérifiée à la session agent, refuser une affectation non autorisée, enregistrer la décision et son horodatage, puis retourner un état exploitable par l’interface. Les comptes Agence et la visibilité de leurs seules missions doivent également être contrôlés par le serveur. Les photos de preuve et la clôture doivent rester liées au même dossier et être confirmées par l’API avant d’apparaître dans le suivi citoyen. Aucun gabarit biométrique, secret Halisi ou résultat de vérification stocké par le navigateur n’est prévu.

Quand la documentation Halisi et le contrat de l’API SafiCity seront disponibles, remplacer les transitions locales de `operations-model.js` par des appels serveur et adapter les états de `agency.jsx` et `agent.jsx`. Les transitions locales sont réservées au mode démo.
