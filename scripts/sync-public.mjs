// Le Worker Cloudflare sert les fichiers statiques depuis public/.
// Ce script garde les sources de la racine et public/ synchronisées : npm run sync.
import { copyFileSync } from "node:fs";
for (const f of ["index.html", "cvan-mars.js", "cvan-learn.js", "cvan-polish.css", "cvan-brand.css", "cvan-brand.js", "cvan-enhancements.js", "cvan-enhancements.css", "cvan-secure.js", "_headers", "cvan-logo.svg", "apple-touch-icon.png"]) { copyFileSync(f, `public/${f}`); console.log(`${f} -> public/${f}`); }
