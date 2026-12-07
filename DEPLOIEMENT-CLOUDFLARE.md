# Configuration du Worker Cloudflare existant

Ce dépôt contient le code source du Worker `cvan-online`. Il ne crée pas un nouveau projet Pages ou un nouveau Worker.

## Liaisons existantes

- `ASSETS` sert les fichiers statiques depuis `public/`.
- `DB` doit rester lié à la base D1 existante `cvan-db`.
- `FILES` doit rester lié au bucket R2 existant `cvan-files`.
- `CVAN_TEACHER_PASSWORD` reste un secret configuré dans les paramètres du Worker.

`wrangler.toml` pointe vers l’UUID de la base `cvan-db` déjà liée au Worker de production. Ne créez pas une nouvelle base ni un nouveau bucket.

## Base D1

`migrations/0001_init.sql` décrit le schéma initial. Ne lancez pas `npm run db:init` sur la base de production : cette commande exécute le SQL à distance. Le thème saisonnier utilise la table `settings` déjà présente et ne demande aucune migration.

## Préparer le code

```sh
npm ci
npm run build:site
npm run dev
```

`npm run deploy` publie une nouvelle version du Worker existant. Un commit GitHub seul ne lance pas cette commande dans ce dépôt. Aucun déploiement ni changement de base n’est effectué pendant la préparation du dépôt.
