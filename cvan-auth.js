import { createSession, equalSecret, sameOriginOk, sessionCookie, SESSION_MAX_AGE } from "./session.js";

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache", ...headers },
});

// 5 tentatives de connexion par minute et par adresse IP, comptées dans D1.
async function tooManyAttempts(env, request) {
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const key = "login:" + ip;
  const now = Date.now();
  const row = await env.DB.prepare("SELECT count, reset_at FROM rate_limits WHERE key = ?").bind(key).first();
  if (!row || row.reset_at <= now) {
    await env.DB.prepare("INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at").bind(key, now + 60_000).run();
    return false;
  }
  if (row.count >= 5) return true;
  await env.DB.prepare("UPDATE rate_limits SET count = count + 1 WHERE key = ?").bind(key).run();
  return false;
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
  if (!sameOriginOk(request)) return json({ error: "Requête refusée." }, 403);
  try {
    const raw = await request.text();
    if (raw.length > 4_000) return json({ error: "Requête invalide." }, 413);
    const body = JSON.parse(raw || "{}");

    if (body.action === "logout") return json({ authenticated: false }, 200, { "Set-Cookie": sessionCookie(request, "", 0) });
    if (body.action !== "login") return json({ error: "Action inconnue." }, 404);

    const expected = env.CVAN_TEACHER_PASSWORD;
    if (!expected) return json({ error: "Configurez le secret CVAN_TEACHER_PASSWORD dans Cloudflare (Settings > Variables and Secrets du Worker)." }, 503);
    if (await tooManyAttempts(env, request)) return json({ error: "Trop de tentatives. Réessayez dans une minute." }, 429);
    if (!(await equalSecret(body.password, expected))) return json({ error: "Mot de passe incorrect." }, 401);

    const session = await createSession(expected);
    return json({ authenticated: true }, 200, { "Set-Cookie": sessionCookie(request, session, Math.floor(SESSION_MAX_AGE / 1000)) });
  } catch {
    return json({ error: "Requête invalide." }, 400);
  }
}
