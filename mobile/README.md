# SafiCity mobile — Expo Go

Application React Native native dans `mobile/`. Le site Vite reste à la racine du dépôt.

```sh
cd mobile
npm install
pnpm run dev
```

Installer Expo Go sur le téléphone et scanner le QR code affiché par `pnpm run dev`. Le téléphone et l’ordinateur doivent pouvoir se joindre sur le même réseau ; si le réseau bloque la connexion locale, lancer `pnpm run dev --tunnel`. Depuis la racine, `pnpm run dev:mobile` démarre le même serveur Expo ; `pnpm run dev` reste le site web.

Le mode démo fonctionne sans backend : signalement avec photo et point sur la carte, suivi par référence, carte publique, coordination Agent et collecte Agence. Les données sont conservées localement sur le téléphone. Les dossiers et agences préchargés sont fictifs.

Pour utiliser l’API citoyenne et l’authentification Agent existantes, copier `.env.example` vers `.env.local` et renseigner `EXPO_PUBLIC_SAFICITY_API_URL` avec l’origine HTTPS du serveur. Une variable `EXPO_PUBLIC_` est visible dans l’application ; n’y placer aucun secret. Les comptes Agence, l’affectation réelle et Halisi restent indisponibles jusqu’au contrat serveur correspondant. La vérification biométrique ne s’effectue pas dans Expo Go.
