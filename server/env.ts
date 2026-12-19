/** Worker bindings and secrets (names unchanged from v1). Secrets live in the Dashboard / `.dev.vars`, never in git. */
export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  SESSION_SIGNING_KEY?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CLOUDFLARE_ANALYTICS_TOKEN?: string;
  CLOUDFLARE_WORKER_NAME?: string;
}

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: "student" | "tutor" | "admin";
  mustChangePassword: boolean;
}

export interface AuthResult {
  authenticated: boolean;
  user: AuthUser | null;
  sid: string | null;
  renewCookie: string | null;
}

export type Row = Record<string, unknown>;
