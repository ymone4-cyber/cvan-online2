# CVAN.ONLINE

Source du site CVAN.ONLINE servi par le Worker Cloudflare `cvan-online`.

## Structure

- `src/worker.js` route `/api/*` vers l’API et sert le site depuis `public/`.
- `src/cvan-api.js`, `src/cvan-auth.js` et `src/session.js` contiennent les fonctions du Worker.
- `public/` contient les fichiers statiques.
- `migrations/` conserve le schéma initial de D1.

Les bindings attendus sont `DB` (D1 `cvan-db`), `FILES` (R2 `cvan-files`) et `ASSETS`. Le thème saisonnier utilise une clé dans la table `settings` existante; aucune migration n’est nécessaire.

## Développement

```sh
npm ci
npm run build:site
npm run dev
```

Les dépendances locales et caches ne sont pas versionnés. `.dev.vars` et les fichiers `.env` sont ignorés; les secrets restent dans les paramètres Cloudflare.

`wrangler.toml` pointe vers l’UUID du binding D1 `cvan-db` déjà utilisé par le Worker de production. Ne créez pas une nouvelle base ou un nouveau bucket et ne lancez pas `npm run db:init` sur la production. Le commit GitHub ne déploie pas le Worker.
