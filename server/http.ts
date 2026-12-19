import type { AuthResult, Env } from "./env.ts";

export const VALID_COURSE_ID = /^[a-z0-9][a-z0-9_-]{0,63}$/;

export function buildCsp(env: Env | null): string {
  const hasTurnstile = Boolean(env && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY);
  const frameSrc = hasTurnstile ? "https://www.desmos.com https://challenges.cloudflare.com" : "https://www.desmos.com";
  const scriptSrc = hasTurnstile ? "'self' 'unsafe-inline' https://challenges.cloudflare.com" : "'self' 'unsafe-inline'";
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

export function jsonResponse(body: unknown, status = 200, env: Env | null = null, extraHeaders: Record<string, string | null | undefined> = {}): Response {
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

export function renewHeaders(auth: AuthResult): Record<string, string> {
  return auth.renewCookie ? { "Set-Cookie": auth.renewCookie } : {};
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function isObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** v1 semantics (`v && typeof v === "object"`): arrays count, matching `server/worker.js` exactly. */
export function isObjectLike(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object";
}

export function safeJsonParse<T>(raw: unknown, fallback: T): T {
  try {
    const parsed = JSON.parse(String(raw));
    return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

export function decodePathParam(raw: string | undefined): string | null {
  try {
    return decodeURIComponent(String(raw || ""));
  } catch {
    return null;
  }
}

export function validOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function invalidOrigin(env: Env): Response {
  return jsonResponse({ error: "Invalid request origin." }, 403, env);
}

/** v1 private-path guard, kept for the `[assets]` rollback path (v2 static traffic never reaches the Worker). */
export function isPrivatePath(pathname: string): boolean {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  const lower = decoded.toLowerCase();
  const prefixes = ["/server", "/pages-bridge", "/docs", "/migrations", "/reference", "/packages", "/tests", "/node_modules"];
  if (prefixes.some((p) => lower === p || lower.startsWith(`${p}/`))) return true;
  if (
    [
      "/wrangler.toml",
      "/wrangler.example.toml",
      "/core/test-core.js",
      "/.dev.vars",
      "/.assetsignore",
      "/_worker.js",
      "/_routes.json",
      "/package.json",
      "/package-lock.json"
    ].includes(lower)
  ) {
    return true;
  }
  const segments = lower.split("/");
  for (let i = 1; i < segments.length; i++) {
    if ((segments[i] as string).startsWith(".")) return true;
  }
  return false;
}

/** Flattens a Zod error into one readable line without echoing the payload. */
export function zodMessage(error: { issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }> }): string {
  const first = error.issues[0];
  if (!first) return "Invalid request.";
  const path = first.path.map(String).join(".");
  return path ? `${path}: ${first.message}` : first.message;
}
