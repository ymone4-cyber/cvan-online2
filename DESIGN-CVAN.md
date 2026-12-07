# Design CVAN.ONLINE — identité de la CVAN (site mère : cvan.online)

## Ce qui a été lu, et ce qui ne l'a pas été

| Élément | Statut |
|---|---|
| Violet `#932983` et vert `#02853f` | **Mesurés** pixel par pixel sur ton logo (médiane des pixels de chaque couleur). |
| Contenu et structure de cvan.online (sections, étapes, pied de page) | **Lus** (texte de la page). |
| CSS de cvan.online : palette exacte, polices, graisses, tailles, rayons, ombres, espacements, boutons | **Non lisible** avec l'outil de lecture (il ne renvoie que le texte de la page, pas ses feuilles de style). Rien n'a été deviné : ces valeurs sont celles du projet existant ou des choix neutres, signalés « CHOISI » dans `cvan-brand.css`. |
| `https://cvan.online/logo-cvan.svg` | **Non lisible** (format image refusé). Le logo utilisé est celui de ton image, redessiné en SVG vectoriel (`cvan-logo.svg`). |
| Mode sombre sur cvan.online | **Non vérifiable**. Le mode clair/sombre existait déjà sur ton site, il est conservé et recoloré. |

Pour aligner le site sur le modèle : ouvre cvan.online, inspecte un bouton et un titre (clic droit > Inspecter), puis change uniquement les valeurs en tête de `cvan-brand.css`. Tout le site suit.

## Variables de design (`cvan-brand.css`)

- **Marque** : `--cv-purple` #932983, `--cv-green` #02853f.
- **Échelles dérivées** : `--cv-purple-900/800/700/400/200/100/50`, `--cv-green-900/700/400/300/100`.
- **Neutres** : `--cv-white`, `--cv-black`, `--cv-night`, `--cv-night-2`, `--cv-white-rgb`, `--cv-black-rgb`, `--cv-shadow-rgb`, `--cv-glow-rgb`.
- **États** : `--cv-alarm`, `--cv-alarm-rgb`, `--cv-alarm-bg-1/2`, `--cv-watch-rgb`.
- **Hero** : `--cv-hero-1…4`, `--cv-hero-ink`, `--cv-hero-ink-soft`, `--cv-globe-1…4`, `--cv-fog-1…3`.
- **Rôles (thème clair / sombre)** : `--bg`, `--card`, `--ink`, `--mute`, `--line`, `--brand`, `--brand2`, `--accent`, `--accent-text`, `--ok`, `--ko`, `--gold`, `--on`, `--wa`, `--tint`.
- **Typographie** : `--font-body` (Plus Jakarta Sans), `--font-display` (Montserrat), `--fs-xs…2xl`, `--fw-regular/bold/black`.
- **Rayons** : `--r-sm` 8, `--r-md` 12, `--r-lg` 18, `--r-xl` 26, `--r-pill`.
- **Ombres** : `--sh-1`, `--sh-2`, `--sh-3`, `--sh-brand`.
- **Espacements** : `--sp-1…8` (4 → 72 px), `--gutter`, `--maxw`.
- **Mouvement** : `--ease`, `--ease-out`, `--t`.

Contrastes WCAG AA vérifiés : blanc sur violet 7,28 ; blanc sur vert 4,74 ; texte vert sur fond clair = `--cv-green-700` (7,33) ; en sombre, violet clair sur fond 7,75 et vert clair 9,56. Le vert de marque pur (#02853f) n'est utilisé qu'en fond avec texte blanc.

## Fichiers

**Nouveaux** : `cvan-brand.css` (variables + nouvelles sections), `cvan-brand.js` (onglets, compteurs, apparitions), `cvan-logo.svg`, `apple-touch-icon.png`, `DESIGN-CVAN.md`.
**Modifiés** : `index.html` (variables, en-tête avec logo, boutons du hero, sections d'accueil, pied de page en 4 colonnes, icônes, JSON-LD du site mère), `cvan-mars.js` (globe violet/vert, boutons du hero), `cvan-polish.css` (couleurs → variables), `scripts/sync-public.mjs` et `tests/smoke.cjs` (nouveaux fichiers).
Les copies dans `public/` sont synchronisées (`npm run build:site`).

## Site mère

cvan.online est affiché comme site mère : lien dans l'en-tête, bouton et colonne dans le pied de page, bouton dans l'appel à l'action final, et données structurées (`parentOrganization`) pour les moteurs de recherche. Aucune balise `canonical` : ce site garde sa propre identité dans les résultats.

## Chiffres affichés

Les compteurs de cvan.online (membres, projets, visites) viennent de sa base de données. Ce site n'a pas ces données : le bandeau affiche donc des chiffres réels de TON parcours (3 étapes, 6 questions, 4 bonnes réponses sur 6, 2 formations).

## Non vérifié

Images externes du hero (photos de scène, carte du globe) et polices Google : bloquées dans mon environnement de test, donc rendu final non vu. Teinte du globe : vérifiée avec la texture de secours (violette), pas avec ta texture d'origine.
