// Cloudflare Pages publie le dossier public/. Ce script copie les sources de la racine vers public/
// pour qu'elles ne divergent jamais : npm run sync
import { copyFileSync } from "node:fs";
for (const f of ["index.html", "cvan-mars.js", "cvan-learn.js", "cvan-polish.css", "cvan-brand.css", "cvan-brand.js", "cvan-logo.svg", "apple-touch-icon.png"]) { copyFileSync(f, `public/${f}`); console.log(`${f} -> public/${f}`); }
