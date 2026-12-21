/**
 * Session auth — a line-for-line typed port of the v1 worker (tag `v1.3.2-pre-v2`; Practice Site parity):
 * `__Host-vdm_session` (`vdm_session` on local http) cookie `v1.<b64 payload>.<HMAC-SHA256 sig>`,
 * `sessions.token_hash = sha256(sid)`, `effectiveRole`, 90-day student inactivity, silent renewal,
 * 5-failure / 15-minute login throttle, `validOrigin` CSRF, optional Turnstile, and a bounded 60s per-isolate cache
 * for read-only learner GETs.
 */
import { b64, decoder, derivePassword, encoder, hmacSign, HASH_ITERATIONS, randomId, safeCompare, sha256, unb64 } from "./crypto.ts";
import type { AuthResult, AuthUser, Env, Row } from "./env.ts";
import { invalidOrigin, isObjectLike, jsonResponse, readJsonBody, validOrigin } from "./http.ts";

export const SESSION_TTL_DEFAULT_SEC = 24 * 60 * 60;
export const SESSION_TTL_REMEMBER_SEC = 7 * 24 * 60 * 60;
const RENEW_WINDOW_DEFAULT_MS = 6 * 60 * 60 * 1000;
const RENEW_WINDOW_REMEMBER_MS = 24 * 60 * 60 * 1000;
export const INACTIVE_STUDENT_MS = 90 * 24 * 60 * 60 * 1000;
const LOGIN_LOCK_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
export const PRACTICE_CHANGE_PW_URL = "https://practice.vebertdoesmath.com/change-password";

const AUTH_CACHE_TTL_MS = 60 * 1000;
const AUTH_CACHE_MAX_ENTRIES = 512;
const authCache = new Map<string, { user: AuthUser; until: number }>();

const VALID_USERNAME = /^[a-z][a-z0-9._-]{2,31}$/;
const VALID_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UNAUTHENTICATED: AuthResult = { authenticated: false, user: null, sid: null, renewCookie: null };

export function clearAuthCache(): void {
  authCache.clear();
}

function cacheAuth(tokenHash: string, user: AuthUser, until: number): void {
  if (authCache.size >= AUTH_CACHE_MAX_ENTRIES) {
    const now = Date.now();
    for (const [k, item] of authCache) if (item.until <= now) authCache.delete(k);
    if (authCache.size >= AUTH_CACHE_MAX_ENTRIES) {
      const first = authCache.keys().next().value;
      if (first !== undefined) authCache.delete(first);
    }
  }
  authCache.set(tokenHash, { user, until });
}

export function effectiveRole(row: Row | null | undefined): AuthUser["role"] {
  if (!row) return "student";
  return row.staff_role === "tutor" ? "tutor" : (row.role as AuthUser["role"]);
}

export function isStaff(user: AuthUser | null): boolean {
  return !!user && !user.mustChangePassword && (user.role === "admin" || user.role === "tutor");
}

export function isAdmin(user: AuthUser | null): boolean {
  return !!user && !user.mustChangePassword && user.role === "admin";
}

export function inactiveStudent(row: Row | null | undefined, now = Date.now()): boolean {
  if (!row) return true;
  if (row.role !== "student" || row.staff_role === "tutor") return false;
  const lastActivity = Number(row.last_login_at ?? row.activityAt ?? row.created_at ?? 0);
  if (!Number.isFinite(lastActivity) || lastActivity <= 0) return false;
  return now - lastActivity >= INACTIVE_STUDENT_MS;
}

function isLocalHttp(request: Request): boolean {
  try {
    const u = new URL(request.url);
    return u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}

function cookieNameForRequest(request: Request): string {
  return isLocalHttp(request) ? "vdm_session" : "__Host-vdm_session";
}

function parseCookies(request: Request): Record<string, string> {
  const raw = request.headers.get("cookie") || "";
  const map: Record<string, string> = {};
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) map[k] = v;
  }
  return map;
}

function getSessionToken(request: Request): string | null {
  const cookies = parseCookies(request);
  if (cookies["__Host-vdm_session"]) return cookies["__Host-vdm_session"];
  if (isLocalHttp(request) && cookies["vdm_session"]) return cookies["vdm_session"];
  return null;
}

export function buildSessionCookie(request: Request, tokenValue: string, maxAgeSec: number): string {
  const name = cookieNameForRequest(request);
  const securePart = isLocalHttp(request) ? "" : "; Secure";
  return `${name}=${tokenValue}; Path=/; HttpOnly${securePart}; SameSite=Strict; Max-Age=${maxAgeSec}`;
}

export interface SessionPayload {
  v: 1;
  sid: string;
  id: string;
  username: string;
  displayName: string;
  role: AuthUser["role"];
  mustChangePassword: boolean;
  activityAt: number;
  iat: number;
  exp: number;
  rememberMe?: true;
}

export async function signSessionToken(secret: string, payload: SessionPayload): Promise<string> {
  const encoded = b64(encoder.encode(JSON.stringify(payload)));
  const sig = await hmacSign(secret, `v1.${encoded}`);
  return `v1.${encoded}.${sig}`;
}

export async function verifySessionToken(secret: string, token: string | null): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return null;
  const [, encoded, sig] = parts as [string, string, string];
  if (!encoded || !sig) return null;
  const expected = await hmacSign(secret, `v1.${encoded}`);
  if (!safeCompare(sig, expected)) return null;
  try {
    const payload = JSON.parse(decoder.decode(unb64(encoded))) as SessionPayload;
    if (!payload || payload.v !== 1 || !payload.sid || !payload.id) return null;
    if (typeof payload.exp !== "number" || payload.exp <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function authenticateRequest(request: Request, env: Env, options: { verifyDatabase?: boolean } = {}): Promise<AuthResult> {
  const verifyDatabase = Boolean(options.verifyDatabase);
  if (!env || !env.SESSION_SIGNING_KEY || !env.DB) return UNAUTHENTICATED;
  const token = getSessionToken(request);
  if (!token) return UNAUTHENTICATED;
  const payload = await verifySessionToken(env.SESSION_SIGNING_KEY, token);
  if (!payload) return UNAUTHENTICATED;

  const now = Date.now();
  const rememberMe = Boolean(payload.rememberMe);
  const renewWindowMs = rememberMe ? RENEW_WINDOW_REMEMBER_MS : RENEW_WINDOW_DEFAULT_MS;
  const needsRenewal = Number(payload.exp) - now < renewWindowMs;
  const tokenHash = await sha256(payload.sid);

  if (!verifyDatabase && !needsRenewal) {
    const cached = authCache.get(tokenHash);
    if (
      cached &&
      cached.until > now &&
      cached.user.id === payload.id &&
      cached.user.role === payload.role &&
      cached.user.mustChangePassword === Boolean(payload.mustChangePassword)
    ) {
      return { authenticated: true, user: cached.user, sid: payload.sid, renewCookie: null };
    }
    if (cached) authCache.delete(tokenHash);
  }

  const row = await env.DB.prepare(
    `SELECT s.token_hash, s.user_id, s.expires_at,
            u.id, u.username, u.display_name, u.role, u.staff_role,
            u.must_change_password, u.disabled, u.created_at, u.last_login_at,
            u.login_email, u.activated_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?
     LIMIT 1`
  )
    .bind(tokenHash)
    .first<Row>();

  if (!row || Number(row.expires_at) <= now || row.user_id !== payload.id || Number(row.disabled) === 1 || inactiveStudent(row, now)) {
    authCache.delete(tokenHash);
    return UNAUTHENTICATED;
  }
  if (row.login_email && row.activated_at === null) {
    authCache.delete(tokenHash);
    return UNAUTHENTICATED;
  }

  const user: AuthUser = {
    id: String(row.id),
    username: String(row.username),
    displayName: String(row.display_name),
    role: effectiveRole(row),
    mustChangePassword: Number(row.must_change_password) === 1
  };

  let renewCookie: string | null = null;
  const remainingMs = Number(row.expires_at) - now;
  let effectiveExp = Number(row.expires_at);
  if (remainingMs < renewWindowMs) {
    const ttlSec = rememberMe ? SESSION_TTL_REMEMBER_SEC : SESSION_TTL_DEFAULT_SEC;
    const newExp = now + ttlSec * 1000;
    effectiveExp = newExp;
    await env.DB.prepare("UPDATE sessions SET expires_at = ? WHERE token_hash = ?").bind(newExp, tokenHash).run();
    const renewed: SessionPayload = {
      v: 1,
      sid: payload.sid,
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
      activityAt: Number(row.last_login_at ?? row.created_at ?? now),
      iat: now,
      exp: newExp,
      ...(rememberMe ? { rememberMe: true as const } : {})
    };
    renewCookie = buildSessionCookie(request, await signSessionToken(env.SESSION_SIGNING_KEY, renewed), ttlSec);
  }

  cacheAuth(tokenHash, user, Math.min(now + AUTH_CACHE_TTL_MS, effectiveExp));
  return { authenticated: true, user, sid: payload.sid, renewCookie };
}

async function verifyTurnstile(env: Env, token: unknown, remoteIp: string): Promise<boolean> {
  if (!env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) return true;
  if (!token || typeof token !== "string") return false;
  const form = new URLSearchParams();
  form.set("secret", env.TURNSTILE_SECRET_KEY);
  form.set("response", token);
  if (remoteIp) form.set("remoteip", remoteIp);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) {
      console.warn("Turnstile verification HTTP error:", res.status);
      return false;
    }
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data && data.success);
  } catch (err) {
    console.warn("Turnstile verification failed:", err instanceof Error ? err.message : "Network error");
    return false;
  }
}

export async function handleAuthMe(request: Request, env: Env): Promise<Response> {
  const auth = await authenticateRequest(request, env, { verifyDatabase: true });
  const turnstileSiteKey = env && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY ? env.TURNSTILE_SITE_KEY : null;
  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  if (!auth.authenticated) return jsonResponse({ authenticated: false, turnstileSiteKey }, 200, env, headers);
  return jsonResponse({ authenticated: true, user: auth.user, turnstileSiteKey }, 200, env, headers);
}

export async function handleAuthLogin(request: Request, env: Env): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  if (!env || !env.DB || !env.SESSION_SIGNING_KEY) return jsonResponse({ error: "Server authentication is not configured." }, 500, env);
  const body = await readJsonBody(request);
  if (!isObjectLike(body)) return jsonResponse({ error: "Invalid JSON payload." }, 400, env);

  const rawId = String(body.identifier ?? body.email ?? body.username ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const rememberMe = Boolean(body.rememberMe);
  const turnstileToken = body.turnstileToken || "";

  if (!rawId || !password) return jsonResponse({ error: "Please enter both your email/username and password." }, 400, env);
  if (!VALID_EMAIL.test(rawId) && !VALID_USERNAME.test(rawId)) return jsonResponse({ error: "Invalid username or email format." }, 400, env);

  const clientIp = request.headers.get("CF-Connecting-IP") || "local";
  const turnstileOk = await verifyTurnstile(env, turnstileToken, clientIp === "local" ? "" : clientIp);
  if (!turnstileOk) return jsonResponse({ error: "Verification check failed. Please try again." }, 403, env);

  const now = Date.now();
  const throttleKey = await sha256(`login:${clientIp}:${rawId}`);
  const attemptRow = await env.DB.prepare(
    "SELECT throttle_key, failures, last_failure_at, locked_until FROM login_attempts WHERE throttle_key = ? LIMIT 1"
  )
    .bind(throttleKey)
    .first<Row>();

  if (attemptRow && Number(attemptRow.locked_until) > now) {
    const retryAfterSec = Math.max(1, Math.ceil((Number(attemptRow.locked_until) - now) / 1000));
    return jsonResponse(
      { error: "Too many failed sign-in attempts. Please wait 15 minutes and try again.", retryAfterSec },
      429,
      env,
      { "Retry-After": String(retryAfterSec) }
    );
  }

  const userRow = await env.DB.prepare("SELECT * FROM users WHERE login_email = ? OR (login_email IS NULL AND username = ?) LIMIT 1")
    .bind(rawId, rawId)
    .first<Row>();

  let passwordValid = false;
  if (userRow && userRow.password_salt && userRow.password_hash) {
    const iters = Number(userRow.password_iterations) || HASH_ITERATIONS;
    const derived = await derivePassword(password, String(userRow.password_salt), iters);
    passwordValid = safeCompare(derived, userRow.password_hash);
  } else {
    await derivePassword(password, b64(encoder.encode("vdm_dummy_salt_01")), HASH_ITERATIONS);
  }

  if (!userRow || !passwordValid) {
    const prevFailures = attemptRow && now - Number(attemptRow.last_failure_at) <= LOGIN_LOCK_WINDOW_MS ? Number(attemptRow.failures) : 0;
    const nextFailures = prevFailures + 1;
    const lockedUntil = nextFailures >= LOGIN_MAX_FAILURES ? now + LOGIN_LOCK_WINDOW_MS : 0;
    await env.DB.prepare(
      `INSERT INTO login_attempts (throttle_key, failures, last_failure_at, locked_until)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(throttle_key) DO UPDATE SET
         failures = excluded.failures,
         last_failure_at = excluded.last_failure_at,
         locked_until = excluded.locked_until`
    )
      .bind(throttleKey, nextFailures, now, lockedUntil)
      .run();
    if (lockedUntil > 0) {
      return jsonResponse(
        { error: "Too many failed sign-in attempts. Account temporarily locked for 15 minutes." },
        429,
        env,
        { "Retry-After": String(Math.ceil(LOGIN_LOCK_WINDOW_MS / 1000)) }
      );
    }
    return jsonResponse({ error: "Invalid email/username or password." }, 401, env);
  }

  if (userRow.login_email && userRow.activated_at === null) {
    return jsonResponse({ error: "Your account invitation is still pending activation. Please check your invitation email." }, 403, env);
  }
  if (Number(userRow.disabled) === 1 || inactiveStudent(userRow, now)) {
    return jsonResponse({ error: "This account is inactive or disabled. Please contact your tutor for assistance." }, 403, env);
  }
  if (Number(userRow.must_change_password) === 1) {
    return jsonResponse(
      {
        error: "You must update your temporary password on the Practice Site before signing in here.",
        mustChangePassword: true,
        changePasswordUrl: PRACTICE_CHANGE_PW_URL
      },
      403,
      env
    );
  }

  const role = effectiveRole(userRow);
  const sid = randomId(32);
  const tokenHash = await sha256(sid);
  const ttlSec = rememberMe ? SESSION_TTL_REMEMBER_SEC : SESSION_TTL_DEFAULT_SEC;
  const exp = now + ttlSec * 1000;

  await env.DB.batch([
    env.DB.prepare("DELETE FROM login_attempts WHERE throttle_key = ?").bind(throttleKey),
    env.DB.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").bind(now, userRow.id),
    env.DB.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(tokenHash, userRow.id, now, exp)
  ]);

  const user: AuthUser = {
    id: String(userRow.id),
    username: String(userRow.username),
    displayName: String(userRow.display_name),
    role,
    mustChangePassword: false
  };
  const payload: SessionPayload = {
    v: 1,
    sid,
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    mustChangePassword: false,
    activityAt: now,
    iat: now,
    exp,
    ...(rememberMe ? { rememberMe: true as const } : {})
  };
  const setCookie = buildSessionCookie(request, await signSessionToken(env.SESSION_SIGNING_KEY, payload), ttlSec);
  return jsonResponse({ authenticated: true, user }, 200, env, { "Set-Cookie": setCookie });
}

export async function handleAuthLogout(request: Request, env: Env): Promise<Response> {
  if (!validOrigin(request)) return invalidOrigin(env);
  const token = getSessionToken(request);
  if (token && env && env.SESSION_SIGNING_KEY && env.DB) {
    const payload = await verifySessionToken(env.SESSION_SIGNING_KEY, token);
    if (payload && payload.sid) {
      const tokenHash = await sha256(payload.sid);
      authCache.delete(tokenHash);
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    }
  }
  return jsonResponse({ ok: true }, 200, env, { "Set-Cookie": buildSessionCookie(request, "", 0) });
}

export async function assertTargetStudent(
  env: Env,
  targetUserId: string,
  actorRole: AuthUser["role"]
): Promise<{ ok: true; row: Row; targetRole: AuthUser["role"] } | { ok: false; status: 403 | 404; error: string }> {
  const row = await env.DB.prepare("SELECT id, role, staff_role FROM users WHERE id = ? LIMIT 1").bind(targetUserId).first<Row>();
  if (!row) return { ok: false, status: 404, error: "Student not found." };
  const targetRole = effectiveRole(row);
  if (targetRole !== "student" && actorRole !== "admin") {
    return { ok: false, status: 403, error: "Cannot access or modify non-student accounts." };
  }
  return { ok: true, row, targetRole };
}
