// Point d'entrée du Worker Cloudflare : /api/* est traité ici, le reste est servi depuis public/.
import { onRequest as api } from "./cvan-api.js";
import { onRequest as auth } from "./cvan-auth.js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/cvan-api") return api({ request, env });
    if (pathname === "/api/cvan-auth") return auth({ request, env });
    if (pathname.startsWith("/api/")) return Response.json({ error: "Introuvable." }, { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
