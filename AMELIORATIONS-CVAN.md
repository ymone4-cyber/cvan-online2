# CVAN.ONLINE — audit, corrections et améliorations (10 novembre 2026)

## Audit
Le projet était sain : les 5 scripts et le module 3D ont une syntaxe valide, aucune variable inexistante, toutes les empreintes de la politique de sécurité (CSP) étaient correctes, les fonctions serveur sont bien conçues (session signée, comparaison à temps constant, même origine, limitation de débit, validation des identifiants, copies chiffrées). Le site se charge sans erreur JavaScript.

## Défaut fonctionnel corrigé
Les banques de questions « jamais deux fois la même » étaient trop petites : 18 à 30 questions par étape pour 6 posées. Un étudiant qui échouait quelques fois était **bloqué définitivement** (« Banque de questions épuisée »). Les banques logiques passent à **66 questions** (11 tentatives complètes au lieu de 5).
**Reste à faire (contenu)** : la banque de psychologie (étape 3) n'a que 18 questions = 3 tentatives. Il faut ajouter des questions dans `EXTRA_PSY`, ou décider d'autoriser des répétitions après épuisement.

## Sécurité
- EmailJS épinglé en `4.4.1` avec contrôle d'intégrité SRI (avant : `@4` flottant, sans contrôle).
- `submit-attempt` : une copie déjà enregistrée n'est plus jamais écrasée ; un renvoi réussit sans doublon.
- `public/_headers` (Cloudflare) : en-têtes `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `frame-ancestors 'none'`.

## Maintenance
- `npm run csp` : recalcule les empreintes CSP des scripts inline. **À lancer après toute modification d'un `<script>` inline**, sinon le navigateur le bloque.
- `npm run sync` : copie les sources de la racine vers `public/`, que le Worker Cloudflare sert avec le binding `ASSETS`. `npm run build:site` recalcule aussi les empreintes CSP.
- `npm test` (après `npm i -D jsdom`) : vérifie les empreintes CSP, l'identité racine/public, le chargement sans erreur, la validité de 15 banques et l'exactitude des suites L1 à L3.
- Balises Open Graph ajoutées (aperçu de partage).

## Déploiement
**Hébergement : Cloudflare Worker** (D1 + R2). Voir `DEPLOIEMENT-CLOUDFLARE.md`. Le secret `CVAN_TEACHER_PASSWORD` reste obligatoire.

## Non vérifié ici
Fonctions Cloudflare avec les vrais D1/R2 (testées ici avec des simulations), envoi réel des e-mails EmailJS, rendu du globe WebGL, affichage sur téléphone, chargement des images externes, attestation imprimée.

---

## Mise à jour — évaluation active, formations en cahiers, guide, design

**Évaluation activée par l'enseignant** : jusqu'ici, seul le navigateur de l'enseignant arrêtait son test intégré ; les étudiants déjà connectés gardaient les textes et tests de logique/psychologie jusqu'au rechargement. Désormais le site de chaque visiteur vérifie l'état toutes les 20 s (et au retour sur l'onglet) :
- classe `exam-live` : les textes des trois domaines (liste des domaines, légende « LOGIQUE DÉDUCTIVE… ») disparaissent ; l'en-tête et le bandeau annoncent « Évaluation en cours » ;
- le test intégré en cours s'arrête et l'étudiant passe sur l'évaluation par exercices ;
- à la désactivation, tout revient comme avant. Un étudiant en train de répondre à une évaluation n'est jamais interrompu par ce contrôle.
- Les cours Python/Algorithmique sont **suspendus** pendant l'évaluation (pour ne pas donner de corrigés). Le guide reste accessible. Pour autoriser les cours pendant une évaluation, retirer le test `exam-live` dans `cvan-learn.js` (fonction `learnView`).

**Formations** (onglet « Formations », gratuites, sans compte) : Python (3 cahiers) et Algorithmique (3 cahiers) : leçon, objectifs, exemples, exercice avec correction, mini-quiz corrigé, validation, progression en %, reprise au dernier cahier. Progression enregistrée dans le navigateur de l'étudiant (pas sur le serveur).
**Guide** (onglet « Guide ») : 7 pages, mêmes cahiers qui défilent horizontalement (touche/glissement, flèches ◀ ▶).
**Design** : finitions dans `cvan-polish.css` (ombres, transitions, focus, dégradé d'en-tête, respect de `prefers-reduced-motion`).

Nouveaux fichiers : `cvan-learn.js`, `cvan-polish.css` (copiés dans `public/` par `npm run sync`). `npm run build:site` après toute modification. Tests : `npm test`.
**Limites** : contenu des cours volontairement compact (3 cahiers par cours) ; rendu visuel non vérifié dans un vrai navigateur ; arrêt d'un test intégré en cours non testé de bout en bout (la fonction d'arrêt existante est appelée, sans erreur).
