# Safi City

Le dépôt réunit le web, l’application mobile et l’API.

| Dossier | Contenu |
| --- | --- |
| [`frontend/`](frontend/) | Application web React/Vite et guide de démarrage |
| [`frontend/mobile/`](frontend/mobile/) | Application mobile React Native/Expo |
| [`backend/`](backend/) | API FastAPI, migrations Alembic, schéma PostgreSQL et tests |

## Développement local

- **Web :** `cd frontend`, puis `pnpm install --frozen-lockfile` et `pnpm dev`.
- **Mobile :** voir les instructions du [frontend](frontend/README.md) et le dossier [Expo](frontend/mobile/).
- **API :** suivre le [guide du backend](backend/BACKEND.md). Les secrets sont configurés localement ou sur le service d’hébergement ; ne versionnez ni fichiers `.env` ni clés d’accès.

Pour connecter le frontend à une API de test, utiliser les variables décrites dans le guide du frontend. Sans serveur configuré, le frontend reste utilisable en mode démonstration.
