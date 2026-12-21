# Baddie Program 💅

Mon appli de suivi de séances de muscu : programme en 4 séances, charges, réglages machines,
cardio, mensurations. Design rose néo-brutaliste, mode sombre mauve, installable sur le téléphone
et utilisable hors connexion.

## Stack

- **Vite + React + TypeScript**
- **TanStack Router** pour la navigation
- **Tailwind CSS v4** : les couleurs du thème (clair et sombre) sont dans `src/styles.css`
- **vite-plugin-pwa** : appli installable et hors connexion
- **Dexie** (IndexedDB) : les données restent sur le téléphone, avec export / import JSON
- **Vitest**, **ESLint**, **Prettier**

## Commandes

```bash
npm install
npm run dev          # serveur de développement
npm run build        # build de production (dans dist/)
npm run preview      # tester le build en local
npm test             # tests
npm run lint         # ESLint
npm run format       # Prettier
```

## Organisation

```
src/
  data/program.ts    le programme : les 4 séances et leurs exercices
  db/db.ts           la base Dexie (séances, séries, réglages, mesures, Kore)
  db/backup.ts       export / import des données en JSON
  lib/               planning des séances, thème, messages, stockage persistant
  components/        composants UI (cartes, boutons, jauge, loader haltère, navigation)
  routes/            les écrans
```

## Données

Tout est stocké en local sur l'appareil. Pense à exporter une sauvegarde de temps en temps
(Réglages → Mes données). Une synchronisation en ligne (Supabase) pourra être ajoutée plus tard.

## Déploiement

Le fichier `vercel.json` redirige toutes les routes vers `index.html` : il suffit d'importer le
dépôt sur Vercel.
