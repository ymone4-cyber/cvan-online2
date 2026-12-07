// Session enseignant : jeton signé HMAC-SHA256 (Web Crypto, compatible Cloudflare Workers).
export const SESSION_COOKIE = "cvan_teacher_session";
export const SESSION_MAX_AGE = 2 * 60 * 60 * 1000;

const enc = new TextEncoder();

function b64urlEncode(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
  const pad = "=".repeat((4 - (text.length % 4)) % 4);
  const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function hmacKey(secret, usage) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [usage]);
}

export async function createSession(secret) {
  const expires = String(Date.now() + SESSION_MAX_AGE);
  const nonce = b64urlEncode(crypto.getRandomValues(new Uint8Array(24)));
  const payload = `${expires}.${nonce}`;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret, "sign"), enc.encode(payload));
  return `${payload}.${b64urlEncode(sig)}`;
}

export function cookieValue(request, name) {
  const cookie = request.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return "";
}

export async function validTeacherSession(request, secret) {
  if (!secret) return false;
  const parts = cookieValue(request, SESSION_COOKIE).split(".");
  if (parts.length !== 3 || !/^\d{13}$/.test(parts[0]) || !/^[A-Za-z0-9_-]{20,80}$/.test(parts[1])) return false;
  const expires = Number(parts[0]);
  if (expires <= Date.now() || expires > Date.now() + SESSION_MAX_AGE + 30_000) return false;
  let signature;
  try { signature = b64urlDecode(parts[2]); } catch { return false; }
  if (!signature) return false;
  // crypto.subtle.verify compare en temps constant.
  return crypto.subtle.verify("HMAC", await hmacKey(secret, "verify"), signature, enc.encode(parts[0] + "." + parts[1]));
}

// Comparaison de mots de passe en temps constant (on compare des empreintes de même longueur).
export async function equalSecret(candidate, expected) {
  const a = String(candidate || ""), b = String(expected || "");
  if (!a || !b) return false;
  const [ha, hb] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export function sameOriginOk(request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return false;
  return request.headers.get("sec-fetch-site") !== "cross-site";
}

export function sessionCookie(request, value, maxAgeSeconds) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}
