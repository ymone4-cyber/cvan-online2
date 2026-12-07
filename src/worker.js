// Point d'entrée du Worker Cloudflare : /api/* est traité ici, le reste est servi depuis public/.
import { onRequest as api } from "./cvan-api.js";
import { onRequest as auth } from "./cvan-auth.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === "http:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    const { pathname } = url;
    if (pathname === "/api/cvan-api") return api({ request, env });
    if (pathname === "/api/cvan-auth") return auth({ request, env });
    if (pathname.startsWith("/api/")) return Response.json({ error: "Introuvable." }, { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
