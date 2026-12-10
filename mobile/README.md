# SafiCity mobile — Expo Go

Application React Native native dans `mobile/`. Le site Vite reste à la racine du dépôt.

```sh
cd mobile
npm install
pnpm run dev
```

Installer Expo Go sur le téléphone et scanner le QR code affiché par `pnpm run dev`. Le téléphone et l’ordinateur doivent pouvoir se joindre sur le même réseau ; si le réseau bloque la connexion locale, lancer `pnpm run dev --tunnel`. Depuis la racine, `pnpm run dev:mobile` démarre le même serveur Expo ; `pnpm run dev` reste le site web.

Le mode démo fonctionne sans backend : signalement avec photo et point sur la carte, suivi par référence, carte publique, coordination Agent et collecte Agence. Les données sont conservées localement sur le téléphone. Les dossiers et agences préchargés sont fictifs.

L’application démarre en mode serveur avec `https://saficity-backend.vercel.app`. Le sélecteur « Source des données » sur l’accueil permet de revenir à la démo locale. Pour viser un autre serveur, copier `.env.example` vers `.env.local` et renseigner `EXPO_PUBLIC_SAFICITY_API_URL` avec son origine HTTPS. Une variable `EXPO_PUBLIC_` est visible dans l’application ; n’y placer aucun secret.

Le serveur expose les routes du signalement citoyen, du suivi, de la carte publique et de la connexion/modération Agent. Leur fonctionnement dépend de la configuration du déploiement backend. Le champ de repère textuel reste réservé à la démo car l’API ne le stocke pas. Les comptes Agence, l’affectation réelle et Halisi attendent leurs routes serveur. Le parcours facial ouvre la caméra frontale et affiche un résultat simulé, sans prise de photo ni analyse du visage.
