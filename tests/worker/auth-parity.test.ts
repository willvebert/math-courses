/**
 * Auth parity: every case runs against BOTH v1 `server/worker.js` and v2 `server/worker.ts` and must produce the
 * same status codes, messages and cookie behavior (Practice Site session parity).
 */
import { env } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { signSessionToken, type SessionPayload } from "../../server/auth.ts";
import { sha256 } from "../../server/crypto.ts";
import { call, freshIp, IDS, json, login, PASSWORD, resetCaches, seedStandardUsers, seedUser, WORKERS } from "./helpers.ts";

beforeAll(async () => {
  await seedStandardUsers();
  await seedUser({ id: "u_pending", username: "pending.user", loginEmail: "pending@example.test", activatedAt: null });
  await seedUser({ id: "u_mustchange", username: "temp.pass", mustChangePassword: true });
  await seedUser({ id: "u_disabled", username: "off.user", disabled: true });
  await seedUser({ id: "u_inactive", username: "old.user", lastLoginAt: Date.now() - 91 * 86_400_000 });
  await seedUser({ id: "u_inactive_tutor", username: "old.tutor", staffRole: "tutor", lastLoginAt: Date.now() - 200 * 86_400_000 });
});
beforeEach(() => resetCaches());

describe.each(WORKERS)("%s", (_name, worker) => {
  it("GET /api/auth/me without a cookie is unauthenticated (200)", async () => {
    const res = await call(worker, "/api/auth/me");
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ authenticated: false, turnstileSiteKey: null });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("Content-Security-Policy")).toContain("frame-src https://www.desmos.com");
  });

  it("logs in by username and sets a __Host- HttpOnly Strict cookie with a 24h TTL", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "Ava.Student", password: PASSWORD }, ip: freshIp() });
    expect(res.status).toBe(200);
    const body = await json<{ user: { id: string; role: string } }>(res);
    expect(body.user).toMatchObject({ id: IDS.student, role: "student", mustChangePassword: false });
    const cookie = res.headers.get("Set-Cookie") ?? "";
    expect(cookie).toMatch(/^__Host-vdm_session=v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+; Path=\/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400$/);
  });

  it("remember-me extends the cookie to 7 days", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "ava.student", password: PASSWORD, rememberMe: true }, ip: freshIp() });
    expect(res.headers.get("Set-Cookie")).toContain("Max-Age=604800");
  });

  it("logs in by login email and stores sha256(sid) in sessions", async () => {
    const before = await env.DB.prepare("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?").bind(IDS.student2).first<{ n: number }>();
    const cookie = await login(worker, "ben@example.test");
    const after = await env.DB.prepare("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?").bind(IDS.student2).first<{ n: number }>();
    expect(Number(after?.n)).toBe(Number(before?.n) + 1);
    const me = await json<{ authenticated: boolean; user: { id: string } }>(await call(worker, "/api/auth/me", { cookie }));
    expect(me.authenticated).toBe(true);
    expect(me.user.id).toBe(IDS.student2);
  });

  it("a username cannot sign in an account that has a login email", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "ben.student", password: PASSWORD }, ip: freshIp() });
    expect(res.status).toBe(401);
    expect(await json(res)).toEqual({ error: "Invalid email/username or password." });
  });

  it("tutors (staff_role = 'tutor') get the effective role 'tutor'", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "tess.tutor", password: PASSWORD }, ip: freshIp() });
    expect((await json<{ user: { role: string } }>(res)).user.role).toBe("tutor");
  });

  it("rejects a missing Origin with 403", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "ava.student", password: PASSWORD }, origin: null });
    expect(res.status).toBe(403);
    expect(await json(res)).toEqual({ error: "Invalid request origin." });
  });

  it("rejects a cross-site Origin with 403", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "ava.student", password: PASSWORD }, origin: "https://evil.test" });
    expect(res.status).toBe(403);
  });

  it("validates identifier format and required fields", async () => {
    const empty = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "", password: "" }, ip: freshIp() });
    expect(empty.status).toBe(400);
    expect(await json(empty)).toEqual({ error: "Please enter both your email/username and password." });
    const bad = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "a b", password: "x" }, ip: freshIp() });
    expect(await json(bad)).toEqual({ error: "Invalid username or email format." });
  });

  it("pending-activation accounts are refused with 403", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "pending@example.test", password: PASSWORD }, ip: freshIp() });
    expect(res.status).toBe(403);
    expect((await json<{ error: string }>(res)).error).toContain("pending activation");
  });

  it("must-change-password accounts get 403 with the Practice Site change URL", async () => {
    const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "temp.pass", password: PASSWORD }, ip: freshIp() });
    expect(res.status).toBe(403);
    expect(await json(res)).toMatchObject({ mustChangePassword: true, changePasswordUrl: "https://practice.vebertdoesmath.com/change-password" });
  });

  it("disabled accounts and students inactive for 90 days are refused; inactive tutors are not", async () => {
    for (const id of ["off.user", "old.user"]) {
      const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: id, password: PASSWORD }, ip: freshIp() });
      expect(res.status).toBe(403);
      expect((await json<{ error: string }>(res)).error).toContain("inactive or disabled");
    }
    const tutor = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "old.tutor", password: PASSWORD }, ip: freshIp() });
    expect(tutor.status).toBe(200);
  });

  it("locks the identifier for 15 minutes after 5 failures from one IP", async () => {
    const ip = freshIp();
    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) {
      const res = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "ava.student", password: "wrong" }, ip });
      statuses.push(res.status);
    }
    expect(statuses).toEqual([401, 401, 401, 401, 429]);
    const locked = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "ava.student", password: PASSWORD }, ip });
    expect(locked.status).toBe(429);
    expect(Number(locked.headers.get("Retry-After"))).toBeGreaterThan(0);
    // A different IP is not affected.
    const other = await call(worker, "/api/auth/login", { method: "POST", body: { identifier: "ava.student", password: PASSWORD }, ip: freshIp() });
    expect(other.status).toBe(200);
  });

  it("a tampered cookie signature is unauthenticated", async () => {
    const cookie = await login(worker, "ava.student");
    const tampered = cookie.slice(0, -3) + (cookie.endsWith("AAA") ? "BBB" : "AAA");
    const res = await call(worker, "/api/learning/state?course=sat-math", { cookie: tampered });
    expect(res.status).toBe(401);
    expect(await json(res)).toEqual({ error: "Authentication required." });
  });

  it("logout deletes the D1 session and clears the cookie", async () => {
    const cookie = await login(worker, "ava.student");
    const out = await call(worker, "/api/auth/logout", { method: "POST", cookie });
    expect(out.status).toBe(200);
    expect(out.headers.get("Set-Cookie")).toContain("Max-Age=0");
    const res = await call(worker, "/api/learning/state?course=sat-math", { cookie, method: "PUT", body: { courseId: "sat-math", baseRevision: 0 } });
    expect(res.status).toBe(401);
  });

  it("silently renews a session inside the 6h renewal window (cookie + D1 row)", async () => {
    const cookie = await login(worker, "ava.student");
    const value = cookie.split("=")[1] as string;
    const payload = JSON.parse(atob((value.split(".")[1] as string).replace(/-/g, "+").replace(/_/g, "/"))) as SessionPayload;
    const tokenHash = await sha256(payload.sid);
    const soon = Date.now() + 60 * 60 * 1000;
    await env.DB.prepare("UPDATE sessions SET expires_at = ? WHERE token_hash = ?").bind(soon, tokenHash).run();
    const nearExpiry = await signSessionToken(env.SESSION_SIGNING_KEY, { ...payload, exp: soon });
    const me = await call(worker, "/api/auth/me", { cookie: `__Host-vdm_session=${nearExpiry}` });
    expect(me.status).toBe(200);
    expect(me.headers.get("Set-Cookie")).toMatch(/^__Host-vdm_session=v1\..+Max-Age=86400$/);
    const row = await env.DB.prepare("SELECT expires_at FROM sessions WHERE token_hash = ?").bind(tokenHash).first<{ expires_at: number }>();
    expect(Number(row?.expires_at)).toBeGreaterThan(Date.now() + 23 * 60 * 60 * 1000);
  });

  it("unknown API routes return JSON 404 and private paths return plain 404", async () => {
    const cookie = await login(worker, "ava.student");
    const res = await call(worker, "/api/nope", { cookie });
    expect(res.status).toBe(404);
    expect(await json(res)).toEqual({ error: "API route not found." });
    for (const p of ["/server/worker.js", "/migrations/0019_learning_platform.sql", "/.dev.vars", "/wrangler.toml", "/core/test-core.js"]) {
      const priv = await call(worker, p);
      expect(priv.status, p).toBe(404);
      expect(await priv.text()).toBe("Not Found");
    }
  });
});
