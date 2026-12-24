# Plan Général — 365 jours

Application Next.js (App Router, TypeScript, Tailwind CSS) pour suivre un programme personnel sur 365 jours : routine quotidienne, missions gamifiées (XP et niveaux), feuille de route, modèle de prospection et bilan hebdomadaire avec export/import JSON et synchronisation cloud Firebase.

## Démarrage rapide

```bash
npm install
npm run dev
```

Ouvre ensuite [http://localhost:3000](http://localhost:3000) dans ton navigateur.

## Build de production

```bash
npm run build
npm run start
```

## Stockage des données & Firebase

- **Mémoire locale instantanée** : toutes les données (missions cochées, XP, série, bilans hebdomadaires) sont enregistrées dans `localStorage` (`planGeneral365_v1`).
- **Synchronisation Cloud (Firebase Realtime Database + Auth Google)** : copie `.env.example` vers `.env.local` et renseigne les variables `NEXT_PUBLIC_FIREBASE_*`. Le SDK Firebase est chargé dynamiquement à la demande pour préserver les performances de chargement.
- **Sauvegarde manuelle** : utilise **Exporter mes données** et **Importer une sauvegarde** dans la section *Bilan hebdomadaire*.

## Déploiement sur Vercel

1. Pousse ce dépôt sur GitHub.
2. Importe le dépôt dans [Vercel](https://vercel.com/new).
3. Ajoute les variables d'environnement `NEXT_PUBLIC_FIREBASE_*` dans **Settings → Environment Variables**.
4. Dans la [Console Firebase](https://console.firebase.google.com/) → **Authentication → Settings → Authorized domains**, ajoute ton domaine `*.vercel.app` pour autoriser la connexion Google.
