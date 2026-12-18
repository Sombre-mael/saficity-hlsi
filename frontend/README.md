# SafiCity

SafiCity aide les habitants de Lubumbashi à signaler un dépôt de déchets, à le situer sur une carte et à suivre sa prise en charge. Le projet comprend un site React et une application React Native utilisable avec Expo Go.

## Démarrage rapide

Prérequis : Node.js, pnpm et, pour l’application mobile, [Expo Go](https://expo.dev/go) sur un téléphone compatible avec le SDK Expo 58.

| Application | Installation | Démarrage |
| --- | --- | --- |
| Site web | `pnpm install --frozen-lockfile` à la racine | `pnpm run dev` |
| Mobile Expo Go | `cd mobile` puis `npm install` | `pnpm run dev` depuis `mobile/` |

Depuis la racine, `pnpm run dev:mobile` démarre aussi Expo. Scannez le QR code affiché par Expo avec le téléphone sur le même réseau que l’ordinateur. Si ce réseau empêche la connexion, lancez `pnpm run dev --tunnel` depuis `mobile/`.

## Parcours disponibles

- **Citoyen** : photo du dépôt, description, point GPS ou choix sur la carte, référence de suivi et carte des dossiers publics.
- **Agent** : qualification et validation des signalements, puis coordination de l’intervention. Le mode connecté prévoit une connexion et les routes de modération existantes.
- **Agence** : file des missions attribuées, photo après collecte et note de terrain, puis contrôle du résultat par l’agent.

Le mode **démo** permet de parcourir ces étapes sans serveur. Ses dossiers et agences préchargés sont fictifs ; les changements sont conservés localement sur l’appareil. Le site et l’application mobile utilisent par défaut le [backend SafiCity](https://github.com/GildasTshibanda/saficity-backend) déployé à `https://saficity-backend.vercel.app`. Les comptes Agence, l’affectation réelle, la preuve de collecte côté serveur et Halisi attendent encore leurs routes d’API. La caméra frontale sert uniquement à montrer un contrôle facial simulé ; elle ne vérifie pas l’identité.

## Configuration d’une API

Le site lit `VITE_SAFICITY_API_URL`. L’application mobile lit `EXPO_PUBLIC_SAFICITY_API_URL` depuis `mobile/.env.local` (voir [`mobile/.env.example`](mobile/.env.example)). Ces variables facultatives remplacent l’URL du backend par défaut. Sur téléphone, utilisez une origine HTTPS joignable depuis l’appareil. Les variables `VITE_` et `EXPO_PUBLIC_` sont intégrées aux clients : n’y placez ni clé secrète, ni mot de passe, ni donnée Halisi.

Le contrat client actuel comprend `POST /api/reports`, `GET /api/reports`, `GET /api/reports/:id`, `POST /api/admin/login` (corps JSON `login`, `password`), `GET /api/admin/reports`, `GET /api/admin/stats` et `PATCH /api/admin/reports/:id/status`. Les détails d’un dossier en attente ou rejeté ne sont pas exposés dans le suivi public.

Pour que le site web puisse appeler l’API, le backend doit autoriser son origine dans `CORS_ORIGINS` (notamment `https://saficity-lushi.vercel.app`, et `http://localhost:5173` pour Vite local). Le backend a aussi besoin de ses variables privées `S3_ENDPOINT_URL`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` et `S3_SECRET_ACCESS_KEY` pour créer et lister les signalements avec photos. Ces valeurs appartiennent au déploiement backend et ne doivent jamais être copiées dans le frontend.

## Organisation

| Emplacement | Contenu |
| --- | --- |
| Racine | Site React/Vite et styles |
| [`mobile/`](mobile/) | Application React Native/Expo, dépendances et instructions mobiles |
| [`OPERATIONS.md`](OPERATIONS.md) | Rôles Agent et Agence et raccordement Halisi prévu |
| [`FRONTEND.md`](FRONTEND.md) | Historique et détails du prototype web |

## Vérification

```sh
pnpm run test
pnpm run build
cd mobile
pnpm run dev
```

Les tests vérifient notamment les transitions de dossiers et la confidentialité du suivi. Un export Expo Android et iOS permet de contrôler le bundle ; le test final des permissions photo et GPS doit se faire sur un téléphone.
