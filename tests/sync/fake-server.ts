/** In-memory stand-in for the learning API (revision + 409 semantics match `server/routes/learning.ts`). */
import type { FetchLike } from "../../packages/core/sync/api.ts";

export interface Call {
  method: string;
  path: string;
  body: Record<string, unknown> | null;
}

export class FakeServer {
  calls: Call[] = [];
  revision = 0;
  state: Record<string, unknown> = {};
  meta: Record<string, unknown> = {};
  attempts = new Map<string, unknown>();
  events: unknown[] = [];
  offline = false;
  failNext: number | null = null;
  user: Record<string, unknown> | null = { id: "u1", username: "stu", displayName: "Stu Dent", role: "student", mustChangePassword: false };
  password = "pw";
  extraBootstrap: Record<string, unknown> = {};
  /** Extra routes (staff/admin) tried before the built-in ones; return null to fall through. */
  custom: ((method: string, url: URL, body: Record<string, unknown> | null) => Response | null) | null = null;

  fetch: FetchLike = async (input, init) => {
    if (this.offline) throw new TypeError("Failed to fetch");
    const url = new URL(input, "https://learning.test");
    const method = init?.method ?? "GET";
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;
    this.calls.push({ method, path: url.pathname, body });
    if (this.failNext !== null) {
      const status = this.failNext;
      this.failNext = null;
      return json(status, { error: "fail" });
    }
    return this.route(method, url, body);
  };

  private route(method: string, url: URL, body: Record<string, unknown> | null): Response {
    const p = url.pathname;
    const extra = this.custom?.(method, url, body);
    if (extra) return extra;
    if (p === "/api/auth/me") return json(200, this.user ? { authenticated: true, user: this.user } : { authenticated: false, turnstileSiteKey: null });
    if (p === "/api/auth/login") {
      if (body?.password === this.password && this.user) return json(200, { authenticated: true, user: this.user });
      return json(401, { error: "Incorrect email or password." });
    }
    if (p === "/api/auth/logout") return json(200, { ok: true });
    if (p === "/api/learning/bootstrap")
      return json(200, {
        user: this.user,
        courseId: url.searchParams.get("course"),
        state: this.state,
        meta: this.meta,
        revision: this.revision,
        updatedAt: 1000,
        unitOverrides: [],
        conceptMastery: [],
        usedChallenges: [],
        recentAttempts: [],
        mentorNote: null,
        ...this.extraBootstrap
      });
    if (p === "/api/learning/events" && method === "POST") {
      this.events.push(...((body?.events as unknown[]) ?? []));
      return json(200, { ok: true, accepted: (body?.events as unknown[]).length });
    }
    if (p === "/api/learning/state" && method === "PUT") {
      if (Number(body?.baseRevision) !== this.revision) return json(409, { error: "conflict", revision: this.revision, state: this.state, meta: this.meta });
      this.revision += 1;
      this.state = body?.state as Record<string, unknown>;
      this.meta = body?.meta as Record<string, unknown>;
      return json(200, { ok: true, revision: this.revision, updatedAt: 5000 });
    }
    if (p === "/api/learning/attempts" && method === "POST") {
      const id = String(body?.id);
      const dup = this.attempts.has(id);
      this.attempts.set(id, body);
      return json(dup ? 200 : 201, { ok: true, id, pct: 0.5, createdAt: 1 });
    }
    if (p.startsWith("/api/learning/attempts/") && method === "PATCH") return json(200, { ok: true });
    if (p === "/api/learning/reports") return json(201, { ok: true });
    if (/^\/api\/learning\/notes\/[^/]+\/dismiss$/.test(p) && method === "POST") return json(200, { ok: true });
    return json(404, { error: "not found" });
  }
}

export function json(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}
