/**
 * Auth session (Practice Site parity): `GET /api/auth/me`, login, logout. The HttpOnly cookie is the only
 * credential; the browser keeps just a non-sensitive identity snapshot (7-day TTL) for offline PWA boot.
 */
import type { SessionUser } from "@vdm/contracts";
import type { Api } from "./api.ts";
import { clearAccountKeys, LAST_SESSION_KEY, readJson, writeJson, type KeyValueStorage } from "./storage.ts";

const OFFLINE_IDENTITY_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionInfo {
  authenticated: boolean;
  user: SessionUser | null;
  offline: boolean;
  turnstileSiteKey: string | null;
}

export interface LoginResult {
  ok: boolean;
  user?: SessionUser;
  error?: string;
  mustChangePassword?: boolean;
  changePasswordUrl?: string;
  retryAfterSec?: number;
}

export function isStaffUser(u: SessionUser | null): boolean {
  return !!u && !u.mustChangePassword && (u.role === "admin" || u.role === "tutor");
}
export function isAdminUser(u: SessionUser | null): boolean {
  return !!u && !u.mustChangePassword && u.role === "admin";
}

export class Session {
  user: SessionUser | null = null;
  turnstileSiteKey: string | null = null;
  private listeners = new Set<(u: SessionUser | null) => void>();

  constructor(
    private api: Api,
    private store: KeyValueStorage,
    private now: () => number = Date.now
  ) {}

  onChange(fn: (u: SessionUser | null) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private set(user: SessionUser | null): void {
    this.user = user;
    if (user) writeJson(this.store, LAST_SESSION_KEY, { ...user, _cachedAt: this.now() });
    else this.store.removeItem(LAST_SESSION_KEY);
    for (const fn of this.listeners) fn(user);
  }

  private cachedIdentity(): SessionUser | null {
    const cached = readJson<(SessionUser & { _cachedAt?: number }) | null>(this.store, LAST_SESSION_KEY, null);
    if (!cached || !cached.id) return null;
    if (cached._cachedAt && this.now() - cached._cachedAt >= OFFLINE_IDENTITY_TTL_MS) return null;
    const { _cachedAt: _drop, ...user } = cached;
    return user;
  }

  async init(): Promise<SessionInfo> {
    try {
      const res = await this.api<{ authenticated: boolean; user?: SessionUser; turnstileSiteKey?: string | null }>("/api/auth/me");
      if (res.ok && res.data) {
        this.turnstileSiteKey = res.data.turnstileSiteKey ?? null;
        this.set(res.data.authenticated && res.data.user ? res.data.user : null);
        return { authenticated: !!this.user, user: this.user, offline: false, turnstileSiteKey: this.turnstileSiteKey };
      }
      if (res.status >= 500) return this.offlineFallback();
      this.set(null);
      return { authenticated: false, user: null, offline: false, turnstileSiteKey: this.turnstileSiteKey };
    } catch {
      return this.offlineFallback();
    }
  }

  private offlineFallback(): SessionInfo {
    const cached = this.cachedIdentity();
    this.user = cached;
    for (const fn of this.listeners) fn(cached);
    return { authenticated: !!cached, user: cached, offline: true, turnstileSiteKey: this.turnstileSiteKey };
  }

  async login(input: { identifier: string; password: string; rememberMe?: boolean; turnstileToken?: string }): Promise<LoginResult> {
    try {
      const res = await this.api<{ authenticated?: boolean; user?: SessionUser; error?: string; mustChangePassword?: boolean; changePasswordUrl?: string; retryAfterSec?: number }>(
        "/api/auth/login",
        { method: "POST", body: { identifier: input.identifier, password: input.password, rememberMe: !!input.rememberMe, turnstileToken: input.turnstileToken ?? "" } }
      );
      if (res.ok && res.data?.authenticated && res.data.user) {
        this.set(res.data.user);
        return { ok: true, user: res.data.user };
      }
      return {
        ok: false,
        error: res.data?.error ?? "Sign-in failed.",
        ...(res.data?.mustChangePassword ? { mustChangePassword: true } : {}),
        ...(res.data?.changePasswordUrl ? { changePasswordUrl: res.data.changePasswordUrl } : {}),
        ...(res.data?.retryAfterSec ? { retryAfterSec: res.data.retryAfterSec } : {})
      };
    } catch {
      return { ok: false, error: "You appear to be offline. Connect to the internet to sign in." };
    }
  }

  /** Signs out and removes this account's local data from the device. */
  async logout(): Promise<void> {
    const prev = this.user?.id ?? null;
    try {
      await this.api("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear locally even when offline.
    }
    if (prev) clearAccountKeys(this.store, prev);
    this.set(null);
  }
}
