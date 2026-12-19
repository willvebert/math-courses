/** Shared fixtures for Worker + D1 integration tests (local Miniflare D1 only). */
import { env } from "cloudflare:test";
import v1Worker from "../../server/worker.js";
import v2Worker from "../../server/worker.ts";
import { clearAuthCache } from "../../server/auth.ts";
import { b64, derivePassword } from "../../server/crypto.ts";

export const ORIGIN = "https://learning.test";
export const PASSWORD = "correct horse battery staple";

type FetchWorker = { fetch(request: Request, env: unknown, ctx?: unknown): Promise<Response> | Response };
export const WORKERS: ReadonlyArray<readonly [string, FetchWorker]> = [
  ["v1 worker.js", v1Worker as unknown as FetchWorker],
  ["v2 worker.ts", v2Worker as unknown as FetchWorker]
];

export interface SeedUser {
  id: string;
  username: string;
  role?: "student" | "admin";
  staffRole?: "" | "tutor";
  loginEmail?: string | null;
  activatedAt?: number | null;
  mustChangePassword?: boolean;
  disabled?: boolean;
  lastLoginAt?: number | null;
}

let cachedHash: { salt: string; hash: string } | null = null;
async function passwordHash() {
  if (!cachedHash) {
    const salt = b64(new TextEncoder().encode("vdm-test-salt-16b"));
    cachedHash = { salt, hash: await derivePassword(PASSWORD, salt, 100_000) };
  }
  return cachedHash;
}

export async function seedUser(u: SeedUser): Promise<void> {
  const { salt, hash } = await passwordHash();
  const now = Date.now();
  await env.DB.prepare(
    `INSERT OR REPLACE INTO users (id, username, display_name, role, password_salt, password_hash, password_iterations,
       must_change_password, disabled, created_at, last_login_at, staff_role, login_email, activated_at)
     VALUES (?, ?, ?, ?, ?, ?, 100000, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      u.id,
      u.username,
      `Test ${u.username}`,
      u.role ?? "student",
      salt,
      hash,
      u.mustChangePassword ? 1 : 0,
      u.disabled ? 1 : 0,
      now,
      u.lastLoginAt === undefined ? now : u.lastLoginAt,
      u.staffRole ?? "",
      u.loginEmail ?? null,
      u.activatedAt === undefined ? (u.loginEmail ? now : null) : u.activatedAt
    )
    .run();
}

let ipCounter = 0;
/** Each call gets a fresh client IP so login throttling never leaks between tests. */
export function freshIp(): string {
  ipCounter += 1;
  return `203.0.113.${ipCounter % 250}`;
}

export function call(
  worker: FetchWorker,
  path: string,
  init: { method?: string; body?: unknown; cookie?: string | null; origin?: string | null; ip?: string } = {}
): Promise<Response> {
  const headers = new Headers();
  if (init.body !== undefined) headers.set("Content-Type", "application/json");
  if (init.cookie) headers.set("Cookie", init.cookie);
  if (init.origin !== null) headers.set("Origin", init.origin ?? ORIGIN);
  headers.set("CF-Connecting-IP", init.ip ?? "198.51.100.7");
  const req = new Request(`${ORIGIN}${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body)
  });
  return Promise.resolve(worker.fetch(req, env, {}));
}

/** Logs in and returns the `name=value` cookie pair. */
export async function login(worker: FetchWorker, identifier: string, opts: { rememberMe?: boolean } = {}): Promise<string> {
  const res = await call(worker, "/api/auth/login", {
    method: "POST",
    body: { identifier, password: PASSWORD, rememberMe: opts.rememberMe ?? false },
    ip: freshIp()
  });
  if (res.status !== 200) throw new Error(`login ${identifier} failed: ${res.status} ${await res.text()}`);
  const setCookie = res.headers.get("Set-Cookie") ?? "";
  return setCookie.split(";")[0] as string;
}

export async function json<T = Record<string, unknown>>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

export function resetCaches(): void {
  clearAuthCache();
}

export const IDS = {
  student: "u_student_1",
  student2: "u_student_2",
  tutor: "u_tutor_1",
  admin: "u_admin_1"
};

export async function seedStandardUsers(): Promise<void> {
  await seedUser({ id: IDS.student, username: "ava.student" });
  await seedUser({ id: IDS.student2, username: "ben.student", loginEmail: "ben@example.test" });
  await seedUser({ id: IDS.tutor, username: "tess.tutor", staffRole: "tutor" });
  await seedUser({ id: IDS.admin, username: "adam.admin", role: "admin" });
}
