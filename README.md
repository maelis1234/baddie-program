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

Tout est stocké en local sur l'appareil, et l'appli marche sans réseau.

**Synchronisation (facultative, Supabase)** : les appareils connectés au même compte se mettent à jour
à l'ouverture, et on peut revenir à une ancienne copie (Réglages → Mes appareils). Si deux appareils
ont changé chacun de leur côté, l'appli demande lequel garder : elle ne fusionne pas.

1. Exécuter `supabase/schema.sql` dans le SQL Editor de Supabase.
2. Créer son compte dans Authentication → Users.
3. Renseigner les variables de `.env.example` dans `.env.local` et dans Vercel, puis redéployer.

Sans ces variables, l'appli reste 100 % locale. L'export JSON (Réglages → Mes données) reste utile.

## Déploiement

Le fichier `vercel.json` redirige toutes les routes vers `index.html` : il suffit d'importer le
dépôt sur Vercel.
