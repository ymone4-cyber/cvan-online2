import { sameOriginOk, validTeacherSession } from "./session.js";

class ApiError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" },
});

const validId = (v) => typeof v === "string" && /^[a-zA-Z0-9_-]{8,80}$/.test(v);
const MAX_ROW = 1_500_000; // D1 : 2 Mo max par ligne
const fileKey = (id, kind, chunk) => `${id}-${kind}-${chunk}`;

function publicAssessment(r) {
  return { id: r.id, title: r.title, description: r.description || "", questions: r.questions, createdAt: r.createdAt };
}

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function fromBase64(text) {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// --- Accès aux données (D1) ---
async function getSetting(env, key) {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first();
  return row ? row.value : null;
}
async function getJsonSetting(env, key) {
  const raw = await getSetting(env, key);
  return raw === null ? null : JSON.parse(raw);
}
const setSetting = (env, key, value) =>
  env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(key, value).run();

async function getAssessment(env, id) {
  const row = await env.DB.prepare("SELECT data FROM assessments WHERE id = ?").bind(id).first();
  return row ? JSON.parse(row.data) : null;
}
async function getAttempt(env, id) {
  const row = await env.DB.prepare("SELECT data FROM attempts WHERE id = ?").bind(id).first();
  return row ? JSON.parse(row.data) : null;
}
async function listAll(env, table) {
  const { results } = await env.DB.prepare(`SELECT data FROM ${table === "attempts" ? "attempts" : "assessments"} ORDER BY created_at`).all();
  return results.map((r) => JSON.parse(r.data));
}
async function activeId(env) {
  return (await getSetting(env, "active-assessment")) || "";
}

// --- Fichiers PDF (R2) ---
async function removeAssessmentFiles(env, record) {
  if (!record) return;
  const jobs = [];
  for (const kind of ["exercise", "correction"]) {
    const count = Math.min(16, Math.max(0, Number(record[kind + "Chunks"]) || 0));
    for (let c = 0; c < count; c++) jobs.push(env.FILES.delete(fileKey(record.id, kind, c)));
  }
  await Promise.all(jobs);
}
async function deleteAllFiles(env) {
  let cursor;
  do {
    const page = await env.FILES.list({ cursor, limit: 1000 });
    if (page.objects.length) await env.FILES.delete(page.objects.map((o) => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
}

// --- Contrôle enseignant ---
async function requireTeacher(request, env) {
  if (!env.CVAN_TEACHER_PASSWORD) throw new ApiError("Configurez le secret CVAN_TEACHER_PASSWORD dans Cloudflare avec le même mot de passe enseignant.", 503);
  if (!sameOriginOk(request)) throw new ApiError("Requête refusée.", 403);
  if (!(await validTeacherSession(request, env.CVAN_TEACHER_PASSWORD))) throw new ApiError("Session expirée. Déverrouillez de nouveau l’espace enseignant.", 401);
}

async function handle(request, env, body) {
  const action = body.action;

  if (action === "ping") return json({ shared: true });

  if (action === "active-public") {
    const id = await activeId(env);
    const record = id ? await getAssessment(env, id) : null;
    return json({ id: record ? id : "", assessment: record ? publicAssessment(record) : null });
  }

  if (action === "teacher-config") {
    await requireTeacher(request, env);
    return json({ value: await getJsonSetting(env, "teacher-auth") });
  }

  if (action === "get") {
    const { store, key } = body;
    if (store === "settings" && key === "teacher-auth") {
      const config = await getJsonSetting(env, "teacher-auth");
      return json({ value: config ? { publicKey: config.publicKey } : null });
    }
    if (store === "settings" && key === "eye-theme") {
      await requireTeacher(request, env);
      return json({ value: await getJsonSetting(env, "eye-theme") });
    }
    if (store === "settings" && key === "season-theme") {
      const saved = await getJsonSetting(env, "season-theme");
      const allowed = ["none", "christmas", "new-year", "spring", "summer", "autumn", "halloween"];
      return json({ value: saved && allowed.includes(saved.theme) ? { theme: saved.theme } : null });
    }
    if (store === "assessments" && validId(key)) {
      const active = await activeId(env);
      const record = await getAssessment(env, key);
      if (!record) return json({ value: null });
      if (await validTeacherSession(request, env.CVAN_TEACHER_PASSWORD)) {
        if (!sameOriginOk(request)) throw new ApiError("Requête refusée.", 403);
        return json({ value: record });
      }
      if (key !== active) return json({ error: "Évaluation indisponible." }, 404);
      return json({ value: publicAssessment(record) });
    }
    await requireTeacher(request, env);
    if (store === "attempts" && validId(key)) return json({ value: await getAttempt(env, key) });
    throw new ApiError("Lecture non autorisée.", 403);
  }

  if (action === "all") {
    await requireTeacher(request, env);
    if (body.store === "assessments") return json({ values: await listAll(env, "assessments") });
    if (body.store === "attempts") return json({ values: await listAll(env, "attempts") });
    throw new ApiError("Collection inconnue.");
  }

  if (action === "put") {
    await requireTeacher(request, env);
    const value = body.value;
    const text = JSON.stringify(value);
    if (text && text.length > MAX_ROW) throw new ApiError("Enregistrement trop volumineux.", 413);
    if (body.store === "settings" && value && value.key === "teacher-auth") {
      await setSetting(env, "teacher-auth", text);
      return json({ value });
    }
    if (body.store === "settings" && value && value.key === "eye-theme" && ["goku", "naruto", "minato", "kyubi"].includes(value.theme)) {
      await setSetting(env, "eye-theme", text);
      return json({ value });
    }
    if (body.store === "settings" && value && value.key === "season-theme" && ["none", "christmas", "new-year", "spring", "summer", "autumn", "halloween"].includes(value.theme)) {
      await setSetting(env, "season-theme", text);
      return json({ value });
    }
    if (body.store === "assessments" && value && validId(value.id) && Array.isArray(value.questions) && value.questions.length <= 300) {
      await env.DB.prepare("INSERT INTO assessments (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data").bind(value.id, text).run();
      return json({ value });
    }
    if (body.store === "attempts" && value && validId(value.id) && validId(value.assessmentId)) {
      await env.DB.prepare("INSERT INTO attempts (id, assessment_id, data) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, assessment_id = excluded.assessment_id").bind(value.id, value.assessmentId, text).run();
      return json({ value });
    }
    throw new ApiError("Enregistrement invalide.");
  }

  if (action === "submit-attempt") {
    const record = body.record;
    if (!record || !validId(record.id) || !validId(record.assessmentId)) throw new ApiError("Copie invalide.");
    const active = await activeId(env);
    if (!active || record.assessmentId !== active) throw new ApiError("Aucune évaluation active ne correspond à cette copie.", 409);
    const text = JSON.stringify(record);
    if (text.length > 900_000 || !record.cipher || !record.wrappedKey) throw new ApiError("Copie trop volumineuse ou incomplète.", 413);
    // Une copie déjà enregistrée n'est jamais écrasée : INSERT OR IGNORE.
    const res = await env.DB.prepare("INSERT OR IGNORE INTO attempts (id, assessment_id, data) VALUES (?, ?, ?)").bind(record.id, record.assessmentId, text).run();
    return json(res.meta && res.meta.changes === 0 ? { saved: true, duplicate: true } : { saved: true });
  }

  if (action === "set-active") {
    await requireTeacher(request, env);
    const id = body.id || "";
    if (id && (!validId(id) || !(await getAssessment(env, id)))) throw new ApiError("Évaluation introuvable.", 404);
    await setSetting(env, "active-assessment", id);
    return json({ id });
  }

  if (action === "file-put") {
    await requireTeacher(request, env);
    const { id, kind, chunk, data } = body;
    if (!validId(id) || !["exercise", "correction"].includes(kind) || !Number.isInteger(chunk) || chunk < 0 || chunk > 15 || typeof data !== "string" || data.length > 2_900_000 || !/^[A-Za-z0-9+/]*={0,2}$/.test(data)) throw new ApiError("Fragment PDF invalide.", 413);
    await env.FILES.put(fileKey(id, kind, chunk), fromBase64(data));
    return json({ saved: true });
  }

  if (action === "file-get") {
    await requireTeacher(request, env);
    const { id, kind, chunk } = body;
    if (!validId(id) || !["exercise", "correction"].includes(kind) || !Number.isInteger(chunk) || chunk < 0 || chunk > 15) throw new ApiError("Document introuvable.", 404);
    const object = await env.FILES.get(fileKey(id, kind, chunk));
    if (!object) throw new ApiError("Fragment PDF introuvable.", 404);
    return json({ data: toBase64(await object.arrayBuffer()) });
  }

  if (action === "delete") {
    await requireTeacher(request, env);
    if (body.store === "assessments" && validId(body.key)) {
      await removeAssessmentFiles(env, await getAssessment(env, body.key));
      await env.DB.batch([
        env.DB.prepare("DELETE FROM attempts WHERE assessment_id = ?").bind(body.key),
        env.DB.prepare("DELETE FROM assessments WHERE id = ?").bind(body.key),
        env.DB.prepare("UPDATE settings SET value = '' WHERE key = 'active-assessment' AND value = ?").bind(body.key),
      ]);
      return json({ deleted: true });
    }
    if (body.store === "attempts" && validId(body.key)) {
      await env.DB.prepare("DELETE FROM attempts WHERE id = ?").bind(body.key).run();
      return json({ deleted: true });
    }
    throw new ApiError("Suppression non autorisée.", 403);
  }

  if (action === "clear") {
    await requireTeacher(request, env);
    await deleteAllFiles(env);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM assessments"),
      env.DB.prepare("DELETE FROM attempts"),
      env.DB.prepare("DELETE FROM settings"),
    ]);
    return json({ cleared: true });
  }

  throw new ApiError("Action inconnue.", 404);
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
  if (!env.DB || !env.FILES) return json({ error: "Liaisons Cloudflare manquantes : ajoutez la base D1 (DB) et le bucket R2 (FILES) au Worker." }, 503);
  try {
    const raw = await request.text();
    if (raw.length > 5_500_000) throw new ApiError("Requête trop volumineuse.", 413);
    return await handle(request, env, JSON.parse(raw));
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    return json({ error: status === 500 ? "Erreur serveur." : error.message }, status);
  }
}
