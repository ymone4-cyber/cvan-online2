// Test du backend Cloudflare sans réseau : D1 simulé avec node:sqlite, R2 simulé en mémoire.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { onRequest as api } from "../src/cvan-api.js";
import { onRequest as auth } from "../src/cvan-auth.js";

const sqlite = new DatabaseSync(":memory:");
sqlite.exec(readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8"));
const stmt = (sql, args = []) => ({
  bind: (...a) => stmt(sql, a),
  first: async () => sqlite.prepare(sql).get(...args) ?? null,
  all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
  run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
});
const DB = { prepare: (sql) => stmt(sql), batch: async (list) => { for (const s of list) await s.run(); } };
const store = new Map();
const FILES = {
  put: async (k, v) => void store.set(k, new Uint8Array(v)),
  get: async (k) => store.has(k) ? { arrayBuffer: async () => store.get(k).buffer.slice(0) } : null,
  delete: async (k) => { for (const x of [].concat(k)) store.delete(x); },
  list: async () => ({ objects: [...store.keys()].map((key) => ({ key })), truncated: false }),
};
const env = { DB, FILES, CVAN_TEACHER_PASSWORD: "mot-de-passe-test" };
const ORIGIN = "https://cvan.pages.dev";
let failed = 0;
const ok = (n, v) => { console.log((v ? "OK   " : "ÉCHEC") + " " + n); if (!v) failed = 1; };

const post = (fn, path, body, { cookie = "", origin = ORIGIN, ip = "1.1.1.1" } = {}) =>
  fn({ env, request: new Request(ORIGIN + path, { method: "POST", headers: { "content-type": "application/json", origin, "cf-connecting-ip": ip, ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) }) });
const call = async (body, opts) => { const r = await post(api, "/api/cvan-api", body, opts); return { status: r.status, body: await r.json() }; };

// Connexion
const bad = await post(auth, "/api/cvan-auth", { action: "login", password: "faux" });
ok("mauvais mot de passe refusé (401)", bad.status === 401);
const cross = await post(auth, "/api/cvan-auth", { action: "login", password: env.CVAN_TEACHER_PASSWORD }, { origin: "https://evil.example" });
ok("origine étrangère refusée (403)", cross.status === 403);
const good = await post(auth, "/api/cvan-auth", { action: "login", password: env.CVAN_TEACHER_PASSWORD }, { ip: "2.2.2.2" });
const setCookie = good.headers.get("set-cookie") || "";
ok("connexion réussie + cookie HttpOnly/Secure/SameSite=Strict", good.status === 200 && /HttpOnly/.test(setCookie) && /Secure/.test(setCookie) && /SameSite=Strict/.test(setCookie));
const cookie = setCookie.split(";")[0];

// Limitation de débit : 5 tentatives / minute / IP
let last; for (let i = 0; i < 7; i++) last = await post(auth, "/api/cvan-auth", { action: "login", password: "x" }, { ip: "3.3.3.3" });
ok("limitation de débit de connexion (429)", last.status === 429);

// Accès non authentifié
ok("« all » sans session refusé (401)", (await call({ action: "all", store: "attempts" })).status === 401);
ok("session falsifiée refusée", (await call({ action: "all", store: "attempts" }, { cookie: "cvan_teacher_session=1999999999999.aaaaaaaaaaaaaaaaaaaaaaaa.AAAA" })).status === 401);

// Évaluation
const aid = "eval-0001-test";
const assessment = { id: aid, title: "Test", description: "d", questions: [{ q: "1+1 ?", answer: "2" }], createdAt: 1, exerciseChunks: 1, correctionChunks: 1 };
ok("enseignant enregistre une évaluation", (await call({ action: "put", store: "assessments", value: assessment }, { cookie })).status === 200);
ok("évaluation inactive invisible au public (404)", (await call({ action: "get", store: "assessments", key: aid })).status === 404);
ok("activation", (await call({ action: "set-active", id: aid }, { cookie })).body.id === aid);
const pub = await call({ action: "active-public" });
ok("public voit l'évaluation active", pub.body.id === aid && pub.body.assessment.title === "Test");
ok("public ne voit pas les champs privés", !("exerciseChunks" in pub.body.assessment) && !JSON.stringify(pub.body).includes("correctionChunks"));

// PDF (R2) : aller-retour binaire
const bytes = Uint8Array.from({ length: 5000 }, (_, i) => (i * 7) % 256);
const b64 = Buffer.from(bytes).toString("base64");
ok("file-put", (await call({ action: "file-put", id: aid, kind: "correction", chunk: 0, data: b64 }, { cookie })).status === 200);
ok("file-get sans session refusé", (await call({ action: "file-get", id: aid, kind: "correction", chunk: 0 })).status === 401);
const back = await call({ action: "file-get", id: aid, kind: "correction", chunk: 0 }, { cookie });
ok("PDF restitué à l'identique", back.body.data === b64);

// Copies
const attempt = { id: "copie-0001-test", assessmentId: aid, cipher: "abc", wrappedKey: "def", n: 1 };
ok("soumission anonyme acceptée", (await call({ action: "submit-attempt", record: attempt })).body.saved === true);
const dup = await call({ action: "submit-attempt", record: { ...attempt, n: 2 } });
ok("renvoi = doublon, sans écrasement", dup.body.duplicate === true);
const list = await call({ action: "all", store: "attempts" }, { cookie });
ok("copie conservée, version d'origine", list.body.values.length === 1 && list.body.values[0].n === 1);
ok("copie sur mauvaise évaluation refusée (409)", (await call({ action: "submit-attempt", record: { ...attempt, id: "copie-0002-test", assessmentId: "autre-eval-01" } })).status === 409);

// Réglages
ok("clé publique enseignant lisible sans fuite de la clé privée", (await call({ action: "put", store: "settings", value: { key: "teacher-auth", publicKey: "PUB", wrapped: "SECRET" } }, { cookie })).status === 200
  && JSON.stringify((await call({ action: "get", store: "settings", key: "teacher-auth" })).body) === '{"value":{"publicKey":"PUB"}}');
ok("thème œil enregistré", (await call({ action: "put", store: "settings", value: { key: "eye-theme", theme: "goku" } }, { cookie })).status === 200);

// Suppression en cascade
ok("suppression évaluation", (await call({ action: "delete", store: "assessments", key: aid }, { cookie })).body.deleted === true);
ok("… copies supprimées", (await call({ action: "all", store: "attempts" }, { cookie })).body.values.length === 0);
ok("… PDF supprimés de R2", store.size === 0);
ok("… évaluation active désactivée", (await call({ action: "active-public" })).body.id === "");

// Effacement total
await call({ action: "put", store: "assessments", value: assessment }, { cookie });
await call({ action: "file-put", id: aid, kind: "exercise", chunk: 0, data: b64 }, { cookie });
ok("clear", (await call({ action: "clear" }, { cookie })).body.cleared === true && store.size === 0 && (await call({ action: "all", store: "assessments" }, { cookie })).body.values.length === 0);

// Liaisons manquantes
const r = await api({ env: {}, request: new Request(ORIGIN + "/api/cvan-api", { method: "POST", body: "{}" }) });
ok("message clair si D1/R2 non liés (503)", r.status === 503);
ok("GET refusé (405)", (await api({ env, request: new Request(ORIGIN + "/api/cvan-api") })).status === 405);
process.exit(failed);
