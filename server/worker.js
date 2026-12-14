/**
 * Vebert Does Math — Learning Platform Cloudflare Worker (`server/worker.js`)
 * Version: 4.4 (Free-Tier Optimized + Admin Cloudflare Usage Tracking)
 *
 * - Strictly blocks private repository paths (/server/*, /docs/*, /migrations/*,
 *   /reference/*, /wrangler*, /core/test-core.js, /.dev.vars, /.assetsignore, dotfiles) with 404.
 * - Reads/writes existing `vebert-practice-auth` D1 tables (`users`, `sessions`,
 *   `login_attempts`) without altering their schema.
 * - Serves `/api/auth/*`, `/api/learning/*`, staff-gated `/api/staff/learning/*`,
 *   and admin-only `/api/admin/usage`.
 * - Free-tier optimizations: single-JOIN session auth + bounded per-isolate authCache,
 *   combined `POST /api/learning/sync` endpoint, no-op D1 write skipping, batched D1 reads,
 *   and 10-minute UTC-day-aware server cache for Cloudflare Analytics.
 * - Falls through to `env.ASSETS.fetch(request)` for public static assets.
 */

import { getUsageAnalytics, FREE_LIMITS } from "./analytics.js";

const HASH_ITERATIONS = 100_000;
const SESSION_TTL_DEFAULT_SEC = 24 * 60 * 60;         // 24 hours
const SESSION_TTL_REMEMBER_SEC = 7 * 24 * 60 * 60;    // 7 days
const RENEW_WINDOW_DEFAULT_MS = 6 * 60 * 60 * 1000;   // 6 hours
const RENEW_WINDOW_REMEMBER_MS = 24 * 60 * 60 * 1000; // 24 hours
const INACTIVE_STUDENT_MS = 90 * 24 * 60 * 60 * 1000; // 90 days
const LOGIN_LOCK_WINDOW_MS = 15 * 60 * 1000;          // 15 minutes
const LOGIN_MAX_FAILURES = 5;
const MAX_STATE_BYTES = 1_500_000;
const MAX_EVENTS_BATCH = 200;
const PRACTICE_CHANGE_PW_URL = "https://practice.vebertdoesmath.com/change-password";

// Bounded per-isolate authorization cache for routine read-only learner endpoints.
// Sensitive routes (/api/auth/me, /api/staff/*, /api/admin/*) and write endpoints always verify D1.
const AUTH_CACHE_TTL_MS = 60 * 1000;
const AUTH_CACHE_MAX_ENTRIES = 512;
const authCache = new Map();
const MAX_EVENT_META_BYTES = 4096;
const VALID_REVIEW_LINK = /^(\?review=[^\s<>"]+)?$/;

function decodePathParam(raw) {
  try {
    return decodeURIComponent(String(raw || ""));
  } catch {
    return null;
  }
}

async function assertTargetStudent(env, targetUserId, actorRole) {
  const row = await env.DB.prepare(
    "SELECT id, role, staff_role FROM users WHERE id = ? LIMIT 1"
  ).bind(targetUserId).first();
  if (!row) {
    return { ok: false, status: 404, error: "Student not found." };
  }
  const targetRole = effectiveRole(row);
  if (targetRole !== "student" && actorRole !== "admin") {
    return { ok: false, status: 403, error: "Cannot access or modify non-student accounts." };
  }
  return { ok: true, row, targetRole };
}

// 10-minute per-isolate cache for admin active-student / snapshot counts.
const ADMIN_COUNTS_CACHE_MS = 10 * 60 * 1000;
let adminCountsCache = null;

function cacheAuth(tokenHash, user, until) {
  if (authCache.size >= AUTH_CACHE_MAX_ENTRIES) {
    const now = Date.now();
    for (const [k, item] of authCache) {
      if (item.until <= now) authCache.delete(k);
    }
    if (authCache.size >= AUTH_CACHE_MAX_ENTRIES) {
      authCache.delete(authCache.keys().next().value);
    }
  }
  authCache.set(tokenHash, { user, until });
}

const VALID_COURSE_ID = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const VALID_USERNAME = /^[a-z][a-z0-9._-]{2,31}$/;
const VALID_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_EVENT_TYPES = new Set(["Lesson", "Practice", "Drill", "Pin", "Test"]);
const VALID_DEVICES = new Set(["Desktop", "Phone"]);

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// ---------------------------------------------------------------------------
// Base64URL, Crypto & Constant-Time Comparison (Practice Site Parity)
// ---------------------------------------------------------------------------

function b64(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function unb64(str) {
  const norm = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 === 0 ? "" : "=".repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(String(value)));
  return b64(new Uint8Array(digest));
}

async function derivePassword(password, saltB64, iterations = HASH_ITERATIONS) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(String(password)),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: unb64(saltB64),
      iterations: Number(iterations) || HASH_ITERATIONS
    },
    key,
    256
  );
  return b64(new Uint8Array(bits));
}

function safeCompare(a, b) {
  const ab = encoder.encode(String(a ?? ""));
  const bb = encoder.encode(String(b ?? ""));
  const maxLen = Math.max(ab.length, bb.length);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (ab[i] || 0) ^ (bb[i] || 0);
  }
  return diff === 0;
}

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(String(secret)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(String(data)));
  return b64(new Uint8Array(sig));
}

function randomId(byteLen = 32) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return b64(bytes);
}

// ---------------------------------------------------------------------------
// Roles, Inactivity, Origin CSRF & Private Path Guard
// ---------------------------------------------------------------------------

function effectiveRole(row) {
  if (!row) return "student";
  return row.staff_role === "tutor" ? "tutor" : row.role;
}

function isStaff(user) {
  return !!user && !user.mustChangePassword && (user.role === "admin" || user.role === "tutor");
}

function isAdmin(user) {
  return !!user && !user.mustChangePassword && user.role === "admin";
}

function inactiveStudent(row, now = Date.now()) {
  if (!row) return true;
  if (row.role !== "student" || row.staff_role === "tutor") return false;
  const lastActivity = Number(row.last_login_at ?? row.activityAt ?? row.created_at ?? 0);
  if (!Number.isFinite(lastActivity) || lastActivity <= 0) return false;
  return now - lastActivity >= INACTIVE_STUDENT_MS;
}

function validOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function isPrivatePath(pathname) {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  const lower = decoded.toLowerCase();
  if (
    lower === "/server" || lower.startsWith("/server/") ||
    lower === "/pages-bridge" || lower.startsWith("/pages-bridge/") ||
    lower === "/docs" || lower.startsWith("/docs/") ||
    lower === "/migrations" || lower.startsWith("/migrations/") ||
    lower === "/reference" || lower.startsWith("/reference/") ||
    lower === "/wrangler.toml" ||
    lower === "/wrangler.example.toml" ||
    lower === "/core/test-core.js" ||
    lower === "/.dev.vars" ||
    lower === "/.assetsignore" ||
    lower === "/_worker.js" ||
    lower === "/_routes.json"
  ) {
    return true;
  }
  // Block any dotfile segment (e.g. /.git, /.gitignore, /.env)
  const segments = lower.split("/");
  for (let i = 1; i < segments.length; i++) {
    if (segments[i].startsWith(".")) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Cookies & Signed Session Tokens (`__Host-vdm_session`)
// ---------------------------------------------------------------------------

function isLocalHttp(request) {
  try {
    const u = new URL(request.url);
    return u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}

function cookieNameForRequest(request) {
  return isLocalHttp(request) ? "vdm_session" : "__Host-vdm_session";
}

function parseCookies(request) {
  const raw = request.headers.get("cookie") || "";
  const map = {};
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) map[k] = v;
  }
  return map;
}

function getSessionToken(request) {
  const cookies = parseCookies(request);
  if (cookies["__Host-vdm_session"]) return cookies["__Host-vdm_session"];
  if (isLocalHttp(request) && cookies["vdm_session"]) return cookies["vdm_session"];
  return null;
}

function buildSessionCookie(request, tokenValue, maxAgeSec) {
  const name = cookieNameForRequest(request);
  const securePart = isLocalHttp(request) ? "" : "; Secure";
  return `${name}=${tokenValue}; Path=/; HttpOnly${securePart}; SameSite=Strict; Max-Age=${maxAgeSec}`;
}

async function signSessionToken(secret, payload) {
  const encoded = b64(encoder.encode(JSON.stringify(payload)));
  const sig = await hmacSign(secret, `v1.${encoded}`);
  return `v1.${encoded}.${sig}`;
}

async function verifySessionToken(secret, token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return null;
  const [, encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expected = await hmacSign(secret, `v1.${encoded}`);
  if (!safeCompare(sig, expected)) return null;
  try {
    const json = decoder.decode(unb64(encoded));
    const payload = JSON.parse(json);
    if (!payload || payload.v !== 1 || !payload.sid || !payload.id) return null;
    if (typeof payload.exp !== "number" || payload.exp <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Response & Security Headers
// ---------------------------------------------------------------------------

function buildCsp(env) {
  const hasTurnstile = Boolean(env && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY);
  const frameSrc = hasTurnstile
    ? "https://www.desmos.com https://challenges.cloudflare.com"
    : "https://www.desmos.com";
  const scriptSrc = hasTurnstile
    ? "'self' 'unsafe-inline' https://challenges.cloudflare.com"
    : "'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    `frame-src ${frameSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'"
  ].join("; ");
}

function jsonResponse(body, status = 200, env = null, extraHeaders = {}) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy": buildCsp(env)
  });
  for (const [k, v] of Object.entries(extraHeaders)) {
    if (v !== undefined && v !== null) headers.set(k, v);
  }
  return new Response(JSON.stringify(body), { status, headers });
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function safeJsonParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

// ---------------------------------------------------------------------------
// Session Verification & Silent Renewal
// ---------------------------------------------------------------------------

async function authenticateRequest(request, env, options = {}) {
  const verifyDatabase = Boolean(options && options.verifyDatabase);
  if (!env || !env.SESSION_SIGNING_KEY || !env.DB) {
    return { authenticated: false, user: null, sid: null, renewCookie: null };
  }
  const token = getSessionToken(request);
  if (!token) return { authenticated: false, user: null, sid: null, renewCookie: null };

  const payload = await verifySessionToken(env.SESSION_SIGNING_KEY, token);
  if (!payload) return { authenticated: false, user: null, sid: null, renewCookie: null };

  const now = Date.now();
  const rememberMe = Boolean(payload.rememberMe);
  const renewWindowMs = rememberMe ? RENEW_WINDOW_REMEMBER_MS : RENEW_WINDOW_DEFAULT_MS;
  const needsRenewal = (Number(payload.exp) - now) < renewWindowMs;
  const tokenHash = await sha256(payload.sid);

  // Fast path: reuse verified isolate cache on routine learner endpoints when
  // session is not due for silent renewal (0 D1 reads).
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

  // Single JOIN query (1 D1 round-trip instead of 2).
  const row = await env.DB.prepare(
    `SELECT s.token_hash, s.user_id, s.expires_at,
            u.id, u.username, u.display_name, u.role, u.staff_role,
            u.must_change_password, u.disabled, u.created_at, u.last_login_at,
            u.login_email, u.activated_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?
     LIMIT 1`
  ).bind(tokenHash).first();

  if (
    !row ||
    Number(row.expires_at) <= now ||
    row.user_id !== payload.id ||
    Number(row.disabled) === 1 ||
    inactiveStudent(row, now)
  ) {
    authCache.delete(tokenHash);
    return { authenticated: false, user: null, sid: null, renewCookie: null };
  }
  if (row.login_email && row.activated_at === null) {
    authCache.delete(tokenHash);
    return { authenticated: false, user: null, sid: null, renewCookie: null };
  }

  const role = effectiveRole(row);
  const user = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role,
    mustChangePassword: Number(row.must_change_password) === 1
  };

  let renewCookie = null;
  const remainingMs = Number(row.expires_at) - now;
  let effectiveExp = Number(row.expires_at);

  if (remainingMs < renewWindowMs) {
    const ttlSec = rememberMe ? SESSION_TTL_REMEMBER_SEC : SESSION_TTL_DEFAULT_SEC;
    const newExp = now + ttlSec * 1000;
    effectiveExp = newExp;
    await env.DB.prepare("UPDATE sessions SET expires_at = ? WHERE token_hash = ?")
      .bind(newExp, tokenHash)
      .run();
    const renewedPayload = {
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
      ...(rememberMe ? { rememberMe: true } : {})
    };
    const renewedToken = await signSessionToken(env.SESSION_SIGNING_KEY, renewedPayload);
    renewCookie = buildSessionCookie(request, renewedToken, ttlSec);
  }

  cacheAuth(tokenHash, user, Math.min(now + AUTH_CACHE_TTL_MS, effectiveExp));
  return { authenticated: true, user, sid: payload.sid, renewCookie };
}

async function verifyTurnstile(env, token, remoteIp) {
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
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined
    });
    if (!res.ok) {
      console.warn("Turnstile verification HTTP error:", res.status);
      return false;
    }
    const data = await res.json();
    return Boolean(data && data.success);
  } catch (err) {
    console.warn("Turnstile verification failed:", err && err.message ? err.message : "Network error");
    return false;
  }
}

// ---------------------------------------------------------------------------
// Auth Route Handlers
// ---------------------------------------------------------------------------

async function handleAuthMe(request, env) {
  const auth = await authenticateRequest(request, env, { verifyDatabase: true });
  const turnstileSiteKey = (env && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY)
    ? env.TURNSTILE_SITE_KEY
    : null;
  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  if (!auth.authenticated) {
    return jsonResponse({ authenticated: false, turnstileSiteKey }, 200, env, headers);
  }
  return jsonResponse({ authenticated: true, user: auth.user, turnstileSiteKey }, 200, env, headers);
}

async function handleAuthLogin(request, env) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  if (!env || !env.DB || !env.SESSION_SIGNING_KEY) {
    return jsonResponse({ error: "Server authentication is not configured." }, 500, env);
  }

  const body = await readJsonBody(request);
  if (!body || typeof body !== "object") {
    return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  }

  const rawId = String(body.identifier ?? body.email ?? body.username ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const rememberMe = Boolean(body.rememberMe);
  const turnstileToken = body.turnstileToken || "";

  if (!rawId || !password) {
    return jsonResponse({ error: "Please enter both your email/username and password." }, 400, env);
  }
  if (!VALID_EMAIL.test(rawId) && !VALID_USERNAME.test(rawId)) {
    return jsonResponse({ error: "Invalid username or email format." }, 400, env);
  }

  const clientIp = request.headers.get("CF-Connecting-IP") || "local";
  const turnstileOk = await verifyTurnstile(env, turnstileToken, clientIp === "local" ? "" : clientIp);
  if (!turnstileOk) {
    return jsonResponse({ error: "Verification check failed. Please try again." }, 403, env);
  }

  const now = Date.now();
  const throttleKey = await sha256(`login:${clientIp}:${rawId}`);

  const attemptRow = await env.DB.prepare(
    "SELECT throttle_key, failures, last_failure_at, locked_until FROM login_attempts WHERE throttle_key = ? LIMIT 1"
  ).bind(throttleKey).first();

  if (attemptRow && Number(attemptRow.locked_until) > now) {
    const retryAfterSec = Math.max(1, Math.ceil((Number(attemptRow.locked_until) - now) / 1000));
    return jsonResponse(
      { error: "Too many failed sign-in attempts. Please wait 15 minutes and try again.", retryAfterSec },
      429,
      env,
      { "Retry-After": String(retryAfterSec) }
    );
  }

  const userRow = await env.DB.prepare(
    "SELECT * FROM users WHERE login_email = ? OR (login_email IS NULL AND username = ?) LIMIT 1"
  ).bind(rawId, rawId).first();

  let passwordValid = false;
  if (userRow && userRow.password_salt && userRow.password_hash) {
    const iters = Number(userRow.password_iterations) || HASH_ITERATIONS;
    const derived = await derivePassword(password, userRow.password_salt, iters);
    passwordValid = safeCompare(derived, userRow.password_hash);
  } else {
    // Timing equalization dummy derivation when user is absent
    await derivePassword(password, b64(encoder.encode("vdm_dummy_salt_01")), HASH_ITERATIONS);
  }

  if (!userRow || !passwordValid) {
    const prevFailures = (attemptRow && now - Number(attemptRow.last_failure_at) <= LOGIN_LOCK_WINDOW_MS)
      ? Number(attemptRow.failures)
      : 0;
    const nextFailures = prevFailures + 1;
    const lockedUntil = nextFailures >= LOGIN_MAX_FAILURES ? now + LOGIN_LOCK_WINDOW_MS : 0;

    await env.DB.prepare(
      `INSERT INTO login_attempts (throttle_key, failures, last_failure_at, locked_until)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(throttle_key) DO UPDATE SET
         failures = excluded.failures,
         last_failure_at = excluded.last_failure_at,
         locked_until = excluded.locked_until`
    ).bind(throttleKey, nextFailures, now, lockedUntil).run();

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
    return jsonResponse(
      { error: "Your account invitation is still pending activation. Please check your invitation email." },
      403,
      env
    );
  }

  if (Number(userRow.disabled) === 1 || inactiveStudent(userRow, now)) {
    return jsonResponse(
      { error: "This account is inactive or disabled. Please contact your tutor for assistance." },
      403,
      env
    );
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

  // Clear login throttling, record last_login_at, and issue session
  const role = effectiveRole(userRow);
  const sid = randomId(32);
  const tokenHash = await sha256(sid);
  const ttlSec = rememberMe ? SESSION_TTL_REMEMBER_SEC : SESSION_TTL_DEFAULT_SEC;
  const exp = now + ttlSec * 1000;

  await env.DB.batch([
    env.DB.prepare("DELETE FROM login_attempts WHERE throttle_key = ?").bind(throttleKey),
    env.DB.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").bind(now, userRow.id),
    env.DB.prepare(
      "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)"
    ).bind(tokenHash, userRow.id, now, exp)
  ]);

  const user = {
    id: userRow.id,
    username: userRow.username,
    displayName: userRow.display_name,
    role,
    mustChangePassword: false
  };

  const payload = {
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
    ...(rememberMe ? { rememberMe: true } : {})
  };

  const signedToken = await signSessionToken(env.SESSION_SIGNING_KEY, payload);
  const setCookie = buildSessionCookie(request, signedToken, ttlSec);

  return jsonResponse({ authenticated: true, user }, 200, env, { "Set-Cookie": setCookie });
}

async function handleAuthLogout(request, env) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const token = getSessionToken(request);
  if (token && env && env.SESSION_SIGNING_KEY && env.DB) {
    const payload = await verifySessionToken(env.SESSION_SIGNING_KEY, token);
    if (payload && payload.sid) {
      const tokenHash = await sha256(payload.sid);
      authCache.delete(tokenHash);
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    }
  }
  const clearCookie = buildSessionCookie(request, "", 0);
  return jsonResponse({ ok: true }, 200, env, { "Set-Cookie": clearCookie });
}

// ---------------------------------------------------------------------------
// Learning State, Events & Mentor Notes Endpoints
// ---------------------------------------------------------------------------

async function handleGetLearningState(request, env, auth) {
  const url = new URL(request.url);
  const courseId = String(url.searchParams.get("course") || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) {
    return jsonResponse({ error: "Invalid or missing course parameter." }, 400, env);
  }

  // Single D1 batch round-trip for state + active mentor note
  const [stateRes, noteRes] = await env.DB.batch([
    env.DB.prepare(
      "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
    ).bind(auth.user.id, courseId),
    env.DB.prepare(
      `SELECT id, course_id, note_text, created_at
       FROM learning_mentor_notes
       WHERE user_id = ? AND (course_id = ? OR course_id = 'ALL') AND active = 1 AND dismissed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`
    ).bind(auth.user.id, courseId)
  ]);

  const row = stateRes && Array.isArray(stateRes.results) ? stateRes.results[0] : null;
  const noteRow = noteRes && Array.isArray(noteRes.results) ? noteRes.results[0] : null;

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  return jsonResponse({
    courseId,
    state: row ? safeJsonParse(row.state_json, {}) : {},
    meta: row ? safeJsonParse(row.meta_json, {}) : {},
    revision: row ? Number(row.revision) : 0,
    updatedAt: row ? Number(row.updated_at) : 0,
    mentorNote: noteRow
      ? {
          id: noteRow.id,
          course_id: noteRow.course_id,
          note_text: noteRow.note_text,
          created_at: Number(noteRow.created_at)
        }
      : null
  }, 200, env, headers);
}

async function handlePutLearningState(request, env, auth) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const body = await readJsonBody(request);
  if (!body || typeof body !== "object") {
    return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  }

  const courseId = String(body.courseId || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) {
    return jsonResponse({ error: "Invalid courseId." }, 400, env);
  }

  const baseRevision = Number(body.baseRevision);
  if (!Number.isInteger(baseRevision) || baseRevision < 0) {
    return jsonResponse({ error: "baseRevision must be a non-negative integer." }, 400, env);
  }

  const stateObj = body.state && typeof body.state === "object" ? body.state : {};
  const metaObj = body.meta && typeof body.meta === "object" ? body.meta : {};
  const stateJson = JSON.stringify(stateObj);
  const metaJson = JSON.stringify(metaObj);

  if (stateJson.length + metaJson.length > MAX_STATE_BYTES) {
    return jsonResponse({ error: "State snapshot exceeds maximum allowed size." }, 413, env);
  }

  const now = Date.now();
  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};

  const existing = await env.DB.prepare(
    "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
  ).bind(auth.user.id, courseId).first();

  if (!existing) {
    if (baseRevision !== 0) {
      return jsonResponse({
        conflict: true,
        revision: 0,
        updatedAt: 0,
        state: {},
        meta: {}
      }, 409, env, headers);
    }
    const insertRes = await env.DB.prepare(
      `INSERT OR IGNORE INTO learning_course_state (user_id, course_id, state_json, meta_json, revision, updated_at)
       VALUES (?, ?, ?, ?, 1, ?)`
    ).bind(auth.user.id, courseId, stateJson, metaJson, now).run();

    const changes = insertRes && insertRes.meta ? Number(insertRes.meta.changes) : 0;
    if (changes === 0) {
      const latest = await env.DB.prepare(
        "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
      ).bind(auth.user.id, courseId).first();
      return jsonResponse({
        conflict: true,
        revision: latest ? Number(latest.revision) : 1,
        updatedAt: latest ? Number(latest.updated_at) : now,
        state: latest ? safeJsonParse(latest.state_json, {}) : {},
        meta: latest ? safeJsonParse(latest.meta_json, {}) : {}
      }, 409, env, headers);
    }

    return jsonResponse({ ok: true, revision: 1, updatedAt: now }, 200, env, headers);
  }

  if (Number(existing.revision) !== baseRevision) {
    return jsonResponse({
      conflict: true,
      revision: Number(existing.revision),
      updatedAt: Number(existing.updated_at),
      state: safeJsonParse(existing.state_json, {}),
      meta: safeJsonParse(existing.meta_json, {})
    }, 409, env, headers);
  }

  // Skip no-op writes to conserve D1 daily row write allowance
  if (existing.state_json === stateJson && existing.meta_json === metaJson) {
    return jsonResponse({
      ok: true,
      unchanged: true,
      revision: Number(existing.revision),
      updatedAt: Number(existing.updated_at)
    }, 200, env, headers);
  }

  const nextRevision = baseRevision + 1;
  const results = await env.DB.batch([
    env.DB.prepare(
      `INSERT OR REPLACE INTO learning_course_state_backup (user_id, course_id, state_json, meta_json, revision, updated_at)
       SELECT user_id, course_id, state_json, meta_json, revision, updated_at
       FROM learning_course_state
       WHERE user_id = ? AND course_id = ? AND revision = ?`
    ).bind(auth.user.id, courseId, baseRevision),
    env.DB.prepare(
      `UPDATE learning_course_state
       SET state_json = ?, meta_json = ?, revision = ?, updated_at = ?
       WHERE user_id = ? AND course_id = ? AND revision = ?`
    ).bind(stateJson, metaJson, nextRevision, now, auth.user.id, courseId, baseRevision)
  ]);

  const updateChanges = results[1] && results[1].meta ? Number(results[1].meta.changes) : 0;
  if (updateChanges === 0) {
    const latest = await env.DB.prepare(
      "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
    ).bind(auth.user.id, courseId).first();
    return jsonResponse({
      conflict: true,
      revision: latest ? Number(latest.revision) : baseRevision,
      updatedAt: latest ? Number(latest.updated_at) : now,
      state: latest ? safeJsonParse(latest.state_json, {}) : {},
      meta: latest ? safeJsonParse(latest.meta_json, {}) : {}
    }, 409, env, headers);
  }

  return jsonResponse({ ok: true, revision: nextRevision, updatedAt: now }, 200, env, headers);
}

function buildEventInsertStatements(env, userId, events, now) {
  const stmts = [];
  for (const ev of events) {
    if (!ev || typeof ev !== "object") continue;
    const courseId = String(ev.courseId || "").trim();
    const eventType = String(ev.eventType || "").trim();
    const device = VALID_DEVICES.has(ev.device) ? ev.device : "Desktop";
    if (!VALID_COURSE_ID.test(courseId) || !VALID_EVENT_TYPES.has(eventType)) continue;

    const id = (String(ev.eventId || ev.id || "").trim() || randomId(16)).slice(0, 128);
    const subSkill = String(ev.subSkill || "").slice(0, 128);
    const reps = Number.isFinite(Number(ev.reps)) ? Math.max(0, Math.floor(Number(ev.reps))) : 0;
    const rawAcc = (ev.accuracy === null || ev.accuracy === undefined || ev.accuracy === "")
      ? null
      : Number(ev.accuracy);
    const accuracy = (rawAcc !== null && Number.isFinite(rawAcc))
      ? Math.max(0, Math.min(1, rawAcc))
      : null;
    const topMisconception = String(ev.topMisconception || "").slice(0, 128);
    const rawReviewLink = String(ev.reviewLink || "").trim().slice(0, 512);
    const reviewLink = VALID_REVIEW_LINK.test(rawReviewLink) ? rawReviewLink : "";
    const elapsedMs = Number.isFinite(Number(ev.elapsedMs)) ? Math.max(0, Math.floor(Number(ev.elapsedMs))) : 0;
    let metaJson = JSON.stringify(ev.meta && typeof ev.meta === "object" ? ev.meta : {});
    if (metaJson.length > MAX_EVENT_META_BYTES) {
      metaJson = JSON.stringify({ truncated: true });
    }
    const createdAt = Number.isFinite(Number(ev.createdAt)) ? Math.floor(Number(ev.createdAt)) : now;

    stmts.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO learning_events
         (id, user_id, course_id, device, event_type, sub_skill, reps, accuracy, top_misconception, review_link, elapsed_ms, meta_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        userId,
        courseId,
        device,
        eventType,
        subSkill,
        reps,
        accuracy,
        topMisconception,
        reviewLink,
        elapsedMs,
        metaJson,
        createdAt
      )
    );
  }
  return stmts;
}

async function handlePostLearningEvents(request, env, auth) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const body = await readJsonBody(request);
  const events = body && Array.isArray(body.events) ? body.events : null;
  if (!events || events.length === 0) {
    return jsonResponse({ error: "events array is required." }, 400, env);
  }
  if (events.length > MAX_EVENTS_BATCH) {
    return jsonResponse({ error: `Batch exceeds limit of ${MAX_EVENTS_BATCH} events.` }, 400, env);
  }

  const now = Date.now();
  const stmts = buildEventInsertStatements(env, auth.user.id, events, now);

  if (stmts.length > 0) {
    await env.DB.batch(stmts);
  }

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  return jsonResponse({ ok: true, accepted: stmts.length }, 200, env, headers);
}

/**
 * Combined single-request sync endpoint (`POST /api/learning/sync`) designed
 * to minimize Cloudflare Workers free-tier invocations & D1 round-trips:
 * flushes queued events, conditionally pushes dirty state (skipping no-ops),
 * and returns any newer server state + active mentor note in one request.
 */
async function handleLearningSync(request, env, auth) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const body = await readJsonBody(request);
  if (!body || typeof body !== "object") {
    return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  }

  const courseId = String(body.courseId || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) {
    return jsonResponse({ error: "Invalid courseId." }, 400, env);
  }

  const events = Array.isArray(body.events) ? body.events : [];
  if (events.length > MAX_EVENTS_BATCH) {
    return jsonResponse({ error: `Batch exceeds limit of ${MAX_EVENTS_BATCH} events.` }, 400, env);
  }

  const dirty = Boolean(body.dirty);
  const baseRevision = Number(body.baseRevision ?? 0);
  if (!Number.isInteger(baseRevision) || baseRevision < 0) {
    return jsonResponse({ error: "baseRevision must be a non-negative integer." }, 400, env);
  }

  let stateJson = null;
  let metaJson = null;
  if (dirty) {
    const stateObj = body.state && typeof body.state === "object" ? body.state : {};
    const metaObj = body.meta && typeof body.meta === "object" ? body.meta : {};
    stateJson = JSON.stringify(stateObj);
    metaJson = JSON.stringify(metaObj);
    if (stateJson.length + metaJson.length > MAX_STATE_BYTES) {
      return jsonResponse({ error: "State snapshot exceeds maximum allowed size." }, 413, env);
    }
  }

  const now = Date.now();
  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};

  // Batch event inserts + current state read + active mentor note read in 1 D1 round-trip
  const eventStmts = buildEventInsertStatements(env, auth.user.id, events, now);
  const readStmts = [
    env.DB.prepare(
      "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
    ).bind(auth.user.id, courseId),
    env.DB.prepare(
      `SELECT id, course_id, note_text, created_at
       FROM learning_mentor_notes
       WHERE user_id = ? AND (course_id = ? OR course_id = 'ALL') AND active = 1 AND dismissed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`
    ).bind(auth.user.id, courseId)
  ];

  const batchResults = await env.DB.batch([...eventStmts, ...readStmts]);
  const stateRes = batchResults[eventStmts.length];
  const noteRes = batchResults[eventStmts.length + 1];
  const existing = stateRes && Array.isArray(stateRes.results) ? stateRes.results[0] : null;
  const noteRow = noteRes && Array.isArray(noteRes.results) ? noteRes.results[0] : null;
  const mentorNote = noteRow
    ? {
        id: noteRow.id,
        course_id: noteRow.course_id,
        note_text: noteRow.note_text,
        created_at: Number(noteRow.created_at)
      }
    : null;
  const eventsAccepted = eventStmts.length;

  // Pull-only path (client is not dirty)
  if (!dirty) {
    const serverRev = existing ? Number(existing.revision) : 0;
    const serverUpdatedAt = existing ? Number(existing.updated_at) : 0;
    if (serverRev === baseRevision) {
      return jsonResponse({
        ok: true,
        courseId,
        unchanged: true,
        revision: serverRev,
        updatedAt: serverUpdatedAt,
        eventsAccepted,
        mentorNote
      }, 200, env, headers);
    }
    return jsonResponse({
      ok: true,
      courseId,
      unchanged: false,
      revision: serverRev,
      updatedAt: serverUpdatedAt,
      state: existing ? safeJsonParse(existing.state_json, {}) : {},
      meta: existing ? safeJsonParse(existing.meta_json, {}) : {},
      eventsAccepted,
      mentorNote
    }, 200, env, headers);
  }

  // Push path (client is dirty)
  if (!existing) {
    if (baseRevision !== 0) {
      return jsonResponse({
        conflict: true,
        courseId,
        revision: 0,
        updatedAt: 0,
        state: {},
        meta: {},
        eventsAccepted,
        mentorNote
      }, 409, env, headers);
    }
    const insertRes = await env.DB.prepare(
      `INSERT OR IGNORE INTO learning_course_state (user_id, course_id, state_json, meta_json, revision, updated_at)
       VALUES (?, ?, ?, ?, 1, ?)`
    ).bind(auth.user.id, courseId, stateJson, metaJson, now).run();

    const changes = insertRes && insertRes.meta ? Number(insertRes.meta.changes) : 0;
    if (changes === 0) {
      const latest = await env.DB.prepare(
        "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
      ).bind(auth.user.id, courseId).first();
      return jsonResponse({
        conflict: true,
        courseId,
        revision: latest ? Number(latest.revision) : 1,
        updatedAt: latest ? Number(latest.updated_at) : now,
        state: latest ? safeJsonParse(latest.state_json, {}) : {},
        meta: latest ? safeJsonParse(latest.meta_json, {}) : {},
        eventsAccepted,
        mentorNote
      }, 409, env, headers);
    }

    return jsonResponse({
      ok: true,
      courseId,
      unchanged: false,
      pushed: true,
      revision: 1,
      updatedAt: now,
      eventsAccepted,
      mentorNote
    }, 200, env, headers);
  }

  if (Number(existing.revision) !== baseRevision) {
    return jsonResponse({
      conflict: true,
      courseId,
      revision: Number(existing.revision),
      updatedAt: Number(existing.updated_at),
      state: safeJsonParse(existing.state_json, {}),
      meta: safeJsonParse(existing.meta_json, {}),
      eventsAccepted,
      mentorNote
    }, 409, env, headers);
  }

  // Skip no-op write if snapshot is identical
  if (existing.state_json === stateJson && existing.meta_json === metaJson) {
    return jsonResponse({
      ok: true,
      courseId,
      unchanged: true,
      pushed: false,
      revision: Number(existing.revision),
      updatedAt: Number(existing.updated_at),
      eventsAccepted,
      mentorNote
    }, 200, env, headers);
  }

  const nextRevision = baseRevision + 1;
  const updateResults = await env.DB.batch([
    env.DB.prepare(
      `INSERT OR REPLACE INTO learning_course_state_backup (user_id, course_id, state_json, meta_json, revision, updated_at)
       SELECT user_id, course_id, state_json, meta_json, revision, updated_at
       FROM learning_course_state
       WHERE user_id = ? AND course_id = ? AND revision = ?`
    ).bind(auth.user.id, courseId, baseRevision),
    env.DB.prepare(
      `UPDATE learning_course_state
       SET state_json = ?, meta_json = ?, revision = ?, updated_at = ?
       WHERE user_id = ? AND course_id = ? AND revision = ?`
    ).bind(stateJson, metaJson, nextRevision, now, auth.user.id, courseId, baseRevision)
  ]);

  const updateChanges = updateResults[1] && updateResults[1].meta ? Number(updateResults[1].meta.changes) : 0;
  if (updateChanges === 0) {
    const latest = await env.DB.prepare(
      "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
    ).bind(auth.user.id, courseId).first();
    return jsonResponse({
      conflict: true,
      courseId,
      revision: latest ? Number(latest.revision) : baseRevision,
      updatedAt: latest ? Number(latest.updated_at) : now,
      state: latest ? safeJsonParse(latest.state_json, {}) : {},
      meta: latest ? safeJsonParse(latest.meta_json, {}) : {},
      eventsAccepted,
      mentorNote
    }, 409, env, headers);
  }

  return jsonResponse({
    ok: true,
    courseId,
    unchanged: false,
    pushed: true,
    revision: nextRevision,
    updatedAt: now,
    eventsAccepted,
    mentorNote
  }, 200, env, headers);
}

async function handleDismissNote(request, env, auth, noteId) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const cleanId = String(noteId || "").trim();
  if (!cleanId) return jsonResponse({ error: "Missing note id." }, 400, env);

  const now = Date.now();
  await env.DB.prepare(
    "UPDATE learning_mentor_notes SET dismissed_at = ?, active = 0 WHERE id = ? AND user_id = ?"
  ).bind(now, cleanId, auth.user.id).run();

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  return jsonResponse({ ok: true }, 200, env, headers);
}

// ---------------------------------------------------------------------------
// Staff / Tutor Endpoints (`role === 'admin' || staff_role === 'tutor'`)
// ---------------------------------------------------------------------------

// Zero-D1-cost in-memory tune-up interval lookup (matches CourseConfig.features.spiral.intervalsDays max)
const COURSE_TUNEUP_DAYS = { "sat-math": 7, "act-math": 7 };

function computeRosterSummary(state, meta, nowMs, courseId) {
  const skills = state && state.skills && typeof state.skills === "object" ? state.skills : {};
  const pins = Array.isArray(state && state.pins) ? state.pins : [];
  const dailyLog = state && state.dailyLog && typeof state.dailyLog === "object" ? state.dailyLog : {};

  // 7-day active days count
  let activeDays7 = 0;
  for (let d = 0; d < 7; d++) {
    const dt = new Date(nowMs - d * 86400000);
    const key = dt.toISOString().slice(0, 10);
    const entry = dailyLog[key];
    if (entry && ((entry.reps || 0) > 0 || (entry.minutes || 0) > 0 || (entry.lessons || 0) > 0)) {
      activeDays7++;
    }
  }

  // Unresolved pins
  const unresolvedPins = pins.filter((p) => p && !p.resolved).length;

  // Most recently practiced skill + Tune-Up count (status === 3 and > 14 days since lastSeen)
  let currentSkill = "";
  let latestSeen = 0;
  let tuneUpCount = 0;
  let masteredCount = 0;
  const tuneUpThresholdMs = (COURSE_TUNEUP_DAYS[courseId] || 14) * 86400000;
  for (const [skillId, s] of Object.entries(skills)) {
    if (!s || typeof s !== "object") continue;
    if (s.status === 3) {
      masteredCount++;
      if (s.lastSeen && nowMs - Number(s.lastSeen) >= tuneUpThresholdMs) {
        tuneUpCount++;
      }
    }
    if (s.lastSeen && Number(s.lastSeen) > latestSeen) {
      latestSeen = Number(s.lastSeen);
      currentSkill = skillId;
    }
  }

  return {
    currentUnit: (meta && meta.currentUnit) || "",
    weeklyGoal: (meta && meta.weeklyGoal) || "",
    currentSkill,
    activeDays7,
    unresolvedPins,
    masteredCount,
    tuneUpCount
  };
}

async function handleStaffRoster(request, env, auth) {
  const url = new URL(request.url);
  const rawCourse = String(url.searchParams.get("course") || "").trim();
  const isAllCourses = !rawCourse || rawCourse.toLowerCase() === "all";
  if (!isAllCourses && !VALID_COURSE_ID.test(rawCourse)) {
    return jsonResponse({ error: "Invalid course parameter." }, 400, env);
  }
  const includeAll = isAllCourses || url.searchParams.get("includeAll") === "1";

  const now = Date.now();
  const disabledFilter = includeAll ? "" : " AND u.disabled = 0";
  let res;
  if (isAllCourses) {
    res = await env.DB.prepare(
      `SELECT u.id, u.username, u.display_name, u.login_email, u.disabled,
              u.activated_at, u.created_at, u.last_login_at,
              s.course_id AS active_course_id, s.state_json, s.meta_json, s.revision, s.updated_at
       FROM users u
       LEFT JOIN learning_course_state s
         ON s.user_id = u.id
        AND s.updated_at = (
          SELECT MAX(s2.updated_at) FROM learning_course_state s2 WHERE s2.user_id = u.id
        )
       WHERE u.role = 'student' AND COALESCE(u.staff_role, '') != 'tutor'${disabledFilter}
       ORDER BY COALESCE(s.updated_at, u.last_login_at, u.created_at, 0) DESC, u.display_name COLLATE NOCASE ASC
       LIMIT 250`
    ).all();
  } else {
    res = await env.DB.prepare(
      `SELECT u.id, u.username, u.display_name, u.login_email, u.disabled,
              u.activated_at, u.created_at, u.last_login_at,
              s.course_id AS active_course_id, s.state_json, s.meta_json, s.revision, s.updated_at
       FROM users u
       LEFT JOIN learning_course_state s
         ON s.user_id = u.id AND s.course_id = ?
       WHERE u.role = 'student' AND COALESCE(u.staff_role, '') != 'tutor'${disabledFilter}
       ORDER BY COALESCE(s.updated_at, u.last_login_at, u.created_at, 0) DESC, u.display_name COLLATE NOCASE ASC
       LIMIT 250`
    ).bind(rawCourse).all();
  }

  // Deduplicate by user id in case two courses share the exact same updated_at timestamp
  const rows = (res && Array.isArray(res.results)) ? res.results : [];
  const seenUsers = new Set();
  const students = [];
  for (const r of rows) {
    if (seenUsers.has(r.id)) continue;
    seenUsers.add(r.id);
    const state = r.state_json ? safeJsonParse(r.state_json, {}) : {};
    const meta = r.meta_json ? safeJsonParse(r.meta_json, {}) : {};
    const activeCid = r.active_course_id || (isAllCourses ? "" : rawCourse);
    const summary = computeRosterSummary(state, meta, now, activeCid);
    const lastLoginAt = r.last_login_at ? Number(r.last_login_at) : null;
    const lastSyncAt = r.updated_at ? Number(r.updated_at) : null;
    const lastActivityAt = Math.max(lastSyncAt || 0, lastLoginAt || 0) || null;
    const disabled = Number(r.disabled) === 1;
    const pendingActivation = Boolean(r.login_email && r.activated_at === null);
    const expired = inactiveStudent({ role: "student", staff_role: "", last_login_at: lastLoginAt, created_at: r.created_at }, now);
    students.push({
      userId: r.id,
      username: r.username,
      displayName: r.display_name,
      loginEmail: r.login_email || "",
      disabled,
      pendingActivation,
      expired,
      createdAt: r.created_at ? Number(r.created_at) : null,
      lastLoginAt,
      lastSyncAt,
      lastActivityAt,
      activeCourseId: r.active_course_id || (isAllCourses ? "" : rawCourse),
      revision: r.revision ? Number(r.revision) : 0,
      ...summary
    });
  }

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  return jsonResponse({
    user: auth.user,
    courseId: isAllCourses ? "all" : rawCourse,
    students
  }, 200, env, headers);
}

async function handleStaffStudentSnapshot(request, env, auth, targetUserId) {
  const url = new URL(request.url);
  const rawCourse = String(url.searchParams.get("course") || "").trim();
  if (rawCourse && !VALID_COURSE_ID.test(rawCourse)) {
    return jsonResponse({ error: "Invalid course parameter." }, 400, env);
  }

  // Batch 1: student profile + all synced courses for this student (ordered by most recent)
  const [studentBatch, coursesBatch] = await env.DB.batch([
    env.DB.prepare(
      `SELECT id, username, display_name, login_email, role, staff_role,
              disabled, activated_at, created_at, last_login_at
       FROM users WHERE id = ? LIMIT 1`
    ).bind(targetUserId),
    env.DB.prepare(
      `SELECT course_id, revision, updated_at
       FROM learning_course_state
       WHERE user_id = ?
       ORDER BY updated_at DESC`
    ).bind(targetUserId)
  ]);

  const studentRow = studentBatch && Array.isArray(studentBatch.results) ? studentBatch.results[0] : null;
  if (!studentRow) {
    return jsonResponse({ error: "Student not found." }, 404, env);
  }
  if (effectiveRole(studentRow) !== "student" && auth.user.role !== "admin") {
    return jsonResponse({ error: "Cannot access non-student accounts." }, 403, env);
  }

  const syncedCourses = (coursesBatch && Array.isArray(coursesBatch.results) ? coursesBatch.results : []).map((c) => ({
    courseId: c.course_id,
    revision: Number(c.revision) || 0,
    updatedAt: Number(c.updated_at) || 0
  }));

  const effectiveCourseId = rawCourse || (syncedCourses[0] ? syncedCourses[0].courseId : "");
  const now = Date.now();

  let stateRow = null;
  let events = [];
  let notes = [];

  if (effectiveCourseId) {
    const [stateBatch, eventsRes, notesRes] = await env.DB.batch([
      env.DB.prepare(
        "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
      ).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(
        `SELECT id, device, event_type, sub_skill, reps, accuracy, top_misconception, review_link, elapsed_ms, meta_json, created_at
         FROM learning_events
         WHERE user_id = ? AND course_id = ?
         ORDER BY created_at DESC LIMIT 50`
      ).bind(targetUserId, effectiveCourseId),
      env.DB.prepare(
        `SELECT id, course_id, note_text, active, dismissed_at, created_at
         FROM learning_mentor_notes
         WHERE user_id = ? AND (course_id = ? OR course_id = 'ALL')
         ORDER BY created_at DESC LIMIT 10`
      ).bind(targetUserId, effectiveCourseId)
    ]);
    stateRow = stateBatch && Array.isArray(stateBatch.results) ? stateBatch.results[0] : null;
    events = (eventsRes && Array.isArray(eventsRes.results) ? eventsRes.results : []).map((e) => ({
      ...e,
      meta: safeJsonParse(e.meta_json, {})
    }));
    notes = (notesRes && Array.isArray(notesRes.results)) ? notesRes.results : [];
  } else {
    const notesRes = await env.DB.prepare(
      `SELECT id, course_id, note_text, active, dismissed_at, created_at
       FROM learning_mentor_notes
       WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 10`
    ).bind(targetUserId).all();
    notes = (notesRes && Array.isArray(notesRes.results)) ? notesRes.results : [];
  }

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  return jsonResponse({
    courseId: effectiveCourseId,
    syncedCourses,
    student: {
      userId: studentRow.id,
      username: studentRow.username,
      displayName: studentRow.display_name,
      loginEmail: studentRow.login_email || "",
      disabled: Number(studentRow.disabled) === 1,
      pendingActivation: Boolean(studentRow.login_email && studentRow.activated_at === null),
      expired: inactiveStudent(studentRow, now),
      createdAt: studentRow.created_at ? Number(studentRow.created_at) : null,
      lastLoginAt: studentRow.last_login_at ? Number(studentRow.last_login_at) : null
    },
    state: stateRow ? safeJsonParse(stateRow.state_json, {}) : {},
    meta: stateRow ? safeJsonParse(stateRow.meta_json, {}) : {},
    revision: stateRow ? Number(stateRow.revision) : 0,
    updatedAt: stateRow ? Number(stateRow.updated_at) : 0,
    events,
    notes
  }, 200, env, headers);
}

async function handleStaffUpdateGoal(request, env, auth, targetUserId) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const body = await readJsonBody(request);
  if (!body || typeof body !== "object") {
    return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  }
  const courseId = String(body.courseId || "").trim();
  if (!VALID_COURSE_ID.test(courseId)) {
    return jsonResponse({ error: "Invalid courseId." }, 400, env);
  }

  const targetCheck = await assertTargetStudent(env, targetUserId, auth.user.role);
  if (!targetCheck.ok) {
    return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  }

  const now = Date.now();
  const row = await env.DB.prepare(
    "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
  ).bind(targetUserId, courseId).first();

  const currentRev = row ? Number(row.revision) : 0;
  if (body.baseRevision !== undefined && Number(body.baseRevision) !== currentRev) {
    return jsonResponse({
      conflict: true,
      revision: currentRev,
      state: row ? safeJsonParse(row.state_json, {}) : {},
      meta: row ? safeJsonParse(row.meta_json, {}) : {}
    }, 409, env);
  }

  const state = row ? safeJsonParse(row.state_json, {}) : {};
  const meta = row ? safeJsonParse(row.meta_json, {}) : {};

  if (body.weeklyGoal !== undefined) {
    meta.weeklyGoal = String(body.weeklyGoal).slice(0, 240);
    meta.weeklyGoalUpdatedAt = now;
  }
  if (body.resolvePinId && Array.isArray(state.pins)) {
    for (const pin of state.pins) {
      if (pin && String(pin.id) === String(body.resolvePinId)) {
        pin.resolved = true;
        pin.resolvedAt = now;
        pin.resolvedBy = auth.user.id;
      }
    }
  }

  const stateJson = JSON.stringify(state);
  const metaJson = JSON.stringify(meta);

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};

  if (!row) {
    const insRes = await env.DB.prepare(
      `INSERT OR IGNORE INTO learning_course_state (user_id, course_id, state_json, meta_json, revision, updated_at)
       VALUES (?, ?, ?, ?, 1, ?)`
    ).bind(targetUserId, courseId, stateJson, metaJson, now).run();
    const insChanges = insRes && insRes.meta ? Number(insRes.meta.changes) : 0;
    if (insChanges === 0) {
      return jsonResponse({ conflict: true }, 409, env, headers);
    }
    return jsonResponse({ ok: true, revision: 1, updatedAt: now, state, meta }, 200, env, headers);
  }

  const nextRev = currentRev + 1;
  const batchRes = await env.DB.batch([
    env.DB.prepare(
      `INSERT OR REPLACE INTO learning_course_state_backup (user_id, course_id, state_json, meta_json, revision, updated_at)
       SELECT user_id, course_id, state_json, meta_json, revision, updated_at
       FROM learning_course_state
       WHERE user_id = ? AND course_id = ? AND revision = ?`
    ).bind(targetUserId, courseId, currentRev),
    env.DB.prepare(
      `UPDATE learning_course_state
       SET state_json = ?, meta_json = ?, revision = ?, updated_at = ?
       WHERE user_id = ? AND course_id = ? AND revision = ?`
    ).bind(stateJson, metaJson, nextRev, now, targetUserId, courseId, currentRev)
  ]);

  const changes = batchRes[1] && batchRes[1].meta ? Number(batchRes[1].meta.changes) : 0;
  if (changes === 0) {
    return jsonResponse({ conflict: true }, 409, env, headers);
  }

  return jsonResponse({ ok: true, revision: nextRev, updatedAt: now, state, meta }, 200, env, headers);
}

async function handleStaffNotes(request, env, auth) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const body = await readJsonBody(request);
  if (!body || typeof body !== "object") {
    return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  }

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};

  if (body.action === "deactivate" && body.noteId) {
    const noteRow = await env.DB.prepare(
      "SELECT id, user_id, author_id FROM learning_mentor_notes WHERE id = ? LIMIT 1"
    ).bind(String(body.noteId)).first();
    if (!noteRow) {
      return jsonResponse({ error: "Note not found." }, 404, env, headers);
    }
    const targetCheck = await assertTargetStudent(env, noteRow.user_id, auth.user.role);
    if (!targetCheck.ok) {
      return jsonResponse({ error: targetCheck.error }, targetCheck.status, env, headers);
    }
    await env.DB.prepare(
      "UPDATE learning_mentor_notes SET active = 0 WHERE id = ?"
    ).bind(String(body.noteId)).run();
    return jsonResponse({ ok: true }, 200, env, headers);
  }

  const userId = String(body.userId || "").trim();
  const courseId = String(body.courseId || "ALL").trim();
  const noteText = String(body.noteText || "").trim().slice(0, 600);

  if (!userId || !noteText) {
    return jsonResponse({ error: "userId and noteText are required." }, 400, env);
  }
  if (courseId !== "ALL" && !VALID_COURSE_ID.test(courseId)) {
    return jsonResponse({ error: "Invalid courseId." }, 400, env);
  }
  const targetCheck = await assertTargetStudent(env, userId, auth.user.role);
  if (!targetCheck.ok) {
    return jsonResponse({ error: targetCheck.error }, targetCheck.status, env, headers);
  }

  const now = Date.now();
  const noteId = randomId(16);
  const stmts = [];
  if (body.replaceActive !== false) {
    stmts.push(
      env.DB.prepare(
        "UPDATE learning_mentor_notes SET active = 0 WHERE user_id = ? AND course_id = ? AND active = 1"
      ).bind(userId, courseId)
    );
  }
  stmts.push(
    env.DB.prepare(
      `INSERT INTO learning_mentor_notes (id, user_id, course_id, author_id, note_text, active, dismissed_at, created_at)
       VALUES (?, ?, ?, ?, ?, 1, NULL, ?)`
    ).bind(noteId, userId, courseId, auth.user.id, noteText, now)
  );
  await env.DB.batch(stmts);

  return jsonResponse({ ok: true, id: noteId, createdAt: now }, 200, env, headers);
}

async function handleStaffPortfolio(request, env, auth) {
  if (!validOrigin(request)) {
    return jsonResponse({ error: "Invalid request origin." }, 403, env);
  }
  const body = await readJsonBody(request);
  if (!body || typeof body !== "object") {
    return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
  }

  const userId = String(body.userId || "").trim();
  const courseId = String(body.courseId || "").trim();
  if (!userId || !VALID_COURSE_ID.test(courseId)) {
    return jsonResponse({ error: "userId and valid courseId are required." }, 400, env);
  }
  const targetCheck = await assertTargetStudent(env, userId, auth.user.role);
  if (!targetCheck.ok) {
    return jsonResponse({ error: targetCheck.error }, targetCheck.status, env);
  }

  const assessmentKey = String(body.assessmentKey || "FINAL-PORTFOLIO").slice(0, 64);
  const score = Number(body.score);
  const total = Number(body.total);
  const domains = body.domains && typeof body.domains === "object" ? body.domains : {};
  const notes = String(body.notes || "").slice(0, 500);

  if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0) {
    return jsonResponse({ error: "Valid score and total are required." }, 400, env);
  }

  const now = Date.now();
  const row = await env.DB.prepare(
    "SELECT state_json, meta_json, revision, updated_at FROM learning_course_state WHERE user_id = ? AND course_id = ? LIMIT 1"
  ).bind(userId, courseId).first();

  const state = row ? safeJsonParse(row.state_json, {}) : {};
  const meta = row ? safeJsonParse(row.meta_json, {}) : {};
  if (!state.tests || typeof state.tests !== "object") state.tests = {};

  const record = {
    assessmentKey,
    form: String(body.form || "PROCTORED").slice(0, 24),
    score,
    total,
    accuracy: Math.max(0, Math.min(1, score / total)),
    domains,
    notes,
    proctoredBy: auth.user.displayName,
    recordedAt: now
  };
  state.tests[assessmentKey] = record;

  const stateJson = JSON.stringify(state);
  const metaJson = JSON.stringify(meta);
  const eventId = randomId(16);

  const eventStmt = env.DB.prepare(
    `INSERT OR IGNORE INTO learning_events
     (id, user_id, course_id, device, event_type, sub_skill, reps, accuracy, top_misconception, review_link, elapsed_ms, meta_json, created_at)
     VALUES (?, ?, ?, 'Desktop', 'Test', ?, ?, ?, '', '', 0, ?, ?)`
  ).bind(
    eventId,
    userId,
    courseId,
    assessmentKey,
    Math.round(total),
    record.accuracy,
    JSON.stringify({ score, total, domains, proctored: true }),
    now
  );

  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  let nextRev = 1;
  if (!row) {
    const insRes = await env.DB.prepare(
      `INSERT OR IGNORE INTO learning_course_state (user_id, course_id, state_json, meta_json, revision, updated_at)
       VALUES (?, ?, ?, ?, 1, ?)`
    ).bind(userId, courseId, stateJson, metaJson, now).run();
    const insChanges = insRes && insRes.meta ? Number(insRes.meta.changes) : 0;
    if (insChanges === 0) {
      return jsonResponse({ conflict: true, error: "Concurrent update detected. Please retry." }, 409, env, headers);
    }
    await eventStmt.run();
  } else {
    const currentRev = Number(row.revision);
    nextRev = currentRev + 1;
    const batchRes = await env.DB.batch([
      env.DB.prepare(
        `INSERT OR REPLACE INTO learning_course_state_backup (user_id, course_id, state_json, meta_json, revision, updated_at)
         SELECT user_id, course_id, state_json, meta_json, revision, updated_at
         FROM learning_course_state
         WHERE user_id = ? AND course_id = ? AND revision = ?`
      ).bind(userId, courseId, currentRev),
      env.DB.prepare(
        `UPDATE learning_course_state
         SET state_json = ?, meta_json = ?, revision = ?, updated_at = ?
         WHERE user_id = ? AND course_id = ? AND revision = ?`
      ).bind(stateJson, metaJson, nextRev, now, userId, courseId, currentRev)
    ]);
    const changes = batchRes[1] && batchRes[1].meta ? Number(batchRes[1].meta.changes) : 0;
    if (changes === 0) {
      return jsonResponse({ conflict: true, error: "Concurrent update detected. Please retry." }, 409, env, headers);
    }
    await eventStmt.run();
  }

  return jsonResponse({ ok: true, revision: nextRev, record }, 200, env, headers);
}

// ---------------------------------------------------------------------------
// Admin-Only Cloudflare Usage Tracking (`role === 'admin'`)
// ---------------------------------------------------------------------------

async function getAdminPlatformCounts(env, now = Date.now()) {
  if (adminCountsCache && adminCountsCache.until > now) {
    return adminCountsCache.data;
  }
  const cutoff = now - INACTIVE_STUDENT_MS;
  const [studentRes, stateRes] = await env.DB.batch([
    env.DB.prepare(
      `SELECT
         COUNT(*) AS total_students,
         SUM(CASE WHEN disabled = 0 AND (COALESCE(last_login_at, created_at, 0) = 0 OR COALESCE(last_login_at, created_at, 0) > ?) THEN 1 ELSE 0 END) AS active_students
       FROM users
       WHERE role = 'student' AND COALESCE(staff_role, '') != 'tutor'`
    ).bind(cutoff),
    env.DB.prepare(
      "SELECT COUNT(*) AS synced_snapshots, COUNT(DISTINCT user_id) AS synced_learners FROM learning_course_state"
    )
  ]);

  const sRow = (studentRes && Array.isArray(studentRes.results) && studentRes.results[0]) || {};
  const lRow = (stateRes && Array.isArray(stateRes.results) && stateRes.results[0]) || {};
  const data = {
    totalStudents: Number(sRow.total_students) || 0,
    activeStudents: Number(sRow.active_students) || 0,
    syncedSnapshots: Number(lRow.synced_snapshots) || 0,
    syncedLearners: Number(lRow.synced_learners) || 0
  };
  adminCountsCache = { until: now + ADMIN_COUNTS_CACHE_MS, data };
  return data;
}

async function handleAdminUsage(request, env, auth) {
  const headers = auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
  let counts = { totalStudents: 0, activeStudents: 0, syncedSnapshots: 0, syncedLearners: 0 };
  try {
    counts = await getAdminPlatformCounts(env);
  } catch (err) {
    console.warn("Admin platform counts unavailable:", err && err.message ? err.message : "Unknown error");
  }

  try {
    const metrics = await getUsageAnalytics(env);
    return jsonResponse({
      user: auth.user,
      ...counts,
      ...metrics
    }, 200, env, headers);
  } catch (cause) {
    // Analytics is optional. Failure must never disrupt the site or reveal
    // API tokens, account identifiers, or raw external error payloads.
    console.warn("Cloudflare Analytics unavailable:", cause && cause.message ? cause.message : "Unknown error");
    return jsonResponse({
      user: auth.user,
      ...counts,
      configured: true,
      available: false,
      limits: FREE_LIMITS,
      error: "Cloudflare usage metrics are temporarily unavailable. Verify the Analytics API token and account ID."
    }, 200, env, headers);
  }
}

// ---------------------------------------------------------------------------
// Main Cloudflare Worker Fetch Handler (Workers with Static Assets)
// ---------------------------------------------------------------------------

export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const { pathname } = url;
      const method = request.method.toUpperCase();

      // 1. Strictly block private repository paths
      if (isPrivatePath(pathname)) {
        return new Response("Not Found", {
          status: 404,
          headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" }
        });
      }

      // 2. Non-API static requests fall through to Cloudflare Static Assets
      if (!pathname.startsWith("/api/")) {
        if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
          return env.ASSETS.fetch(request);
        }
        return new Response("Not Found", { status: 404 });
      }

      // 3. Auth endpoints (unauthenticated allowed)
      if (pathname === "/api/auth/me" && method === "GET") {
        return await handleAuthMe(request, env);
      }
      if (pathname === "/api/auth/login" && method === "POST") {
        return await handleAuthLogin(request, env);
      }
      if (pathname === "/api/auth/logout" && method === "POST") {
        return await handleAuthLogout(request, env);
      }

      // 4. All remaining /api/* endpoints require a verified D1 session.
      // Staff/admin routes and write endpoints always verify against D1 directly;
      // read-only learner routes may reuse the 60s per-isolate authCache.
      const verifyDatabase = pathname.startsWith("/api/staff/")
        || pathname.startsWith("/api/admin/")
        || method !== "GET";
      const auth = await authenticateRequest(request, env, { verifyDatabase });
      if (!auth.authenticated || !auth.user) {
        return jsonResponse({ error: "Authentication required." }, 401, env);
      }
      if (auth.user.mustChangePassword) {
        return jsonResponse({
          error: "Password change required before accessing learning data.",
          mustChangePassword: true,
          changePasswordUrl: PRACTICE_CHANGE_PW_URL
        }, 403, env);
      }

      // 5. Learner endpoints
      if (pathname === "/api/learning/sync" && method === "POST") {
        return await handleLearningSync(request, env, auth);
      }
      if (pathname === "/api/learning/state" && method === "GET") {
        return await handleGetLearningState(request, env, auth);
      }
      if (pathname === "/api/learning/state" && method === "PUT") {
        return await handlePutLearningState(request, env, auth);
      }
      if (pathname === "/api/learning/events" && method === "POST") {
        return await handlePostLearningEvents(request, env, auth);
      }
      const dismissMatch = pathname.match(/^\/api\/learning\/notes\/([^/]+)\/dismiss$/);
      if (dismissMatch && method === "POST") {
        const noteId = decodePathParam(dismissMatch[1]);
        if (!noteId) return jsonResponse({ error: "Invalid note ID." }, 400, env);
        return await handleDismissNote(request, env, auth, noteId);
      }

      // 6. Admin-only endpoints (strictly 403 for students and tutors)
      if (pathname.startsWith("/api/admin/")) {
        if (!isAdmin(auth.user)) {
          return jsonResponse({ error: "Administrator access required." }, 403, env);
        }
        if (pathname === "/api/admin/usage" && method === "GET") {
          return await handleAdminUsage(request, env, auth);
        }
      }

      // 7. Staff / Tutor endpoints (strictly 403 for students)
      if (pathname.startsWith("/api/staff/")) {
        if (!isStaff(auth.user)) {
          return jsonResponse({ error: "Tutor or admin privileges required." }, 403, env);
        }

        if (pathname === "/api/staff/learning/roster" && method === "GET") {
          return await handleStaffRoster(request, env, auth);
        }
        const studentMatch = pathname.match(/^\/api\/staff\/learning\/student\/([^/]+)$/);
        if (studentMatch && method === "GET") {
          const targetId = decodePathParam(studentMatch[1]);
          if (!targetId) return jsonResponse({ error: "Invalid student ID." }, 400, env);
          return await handleStaffStudentSnapshot(request, env, auth, targetId);
        }
        const goalMatch = pathname.match(/^\/api\/staff\/learning\/student\/([^/]+)\/goal$/);
        if (goalMatch && method === "PUT") {
          const targetId = decodePathParam(goalMatch[1]);
          if (!targetId) return jsonResponse({ error: "Invalid student ID." }, 400, env);
          return await handleStaffUpdateGoal(request, env, auth, targetId);
        }
        if (pathname === "/api/staff/learning/notes" && method === "POST") {
          return await handleStaffNotes(request, env, auth);
        }
        if (pathname === "/api/staff/learning/portfolio" && method === "POST") {
          return await handleStaffPortfolio(request, env, auth);
        }
      }

      return jsonResponse({ error: "API route not found." }, 404, env);
    } catch (err) {
      console.error("Unhandled Worker error:", err && err.message ? err.message : "Unknown error");
      return jsonResponse({ error: "Internal server error." }, 500, env);
    }
  }
};
