/**
 * Account-scoped browser storage (AGENTS.md §3.6): every key carries the account id, guests get separate
 * `vdm_guest_*` keys, and nothing is shared between accounts on a device.
 */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

export function createMemoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
    key: (i) => Array.from(map.keys())[i] ?? null,
    get length() {
      return map.size;
    }
  };
}

export function browserStorage(): KeyValueStorage {
  try {
    if (typeof localStorage !== "undefined") {
      const probe = "__vdm_probe__";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return localStorage;
    }
  } catch {
    // Private mode / disabled storage: fall back to memory.
  }
  return createMemoryStorage();
}

export type KeyKind = "state" | "meta" | "queue" | "outbox" | "concepts" | "boot" | "explain";

/** `vdm_<kind>_<course>_acct_<user>_v2`, or `vdm_guest_<kind>_<course>_v2` without an account. */
export function scopedKey(kind: KeyKind, courseId: string, userId: string | null): string {
  return userId ? `vdm_${kind}_${courseId}_acct_${userId}_v2` : `vdm_guest_${kind}_${courseId}_v2`;
}

/** The v1 state key (`core/platform-sync.js`), read once to migrate. */
export function v1StateKey(courseId: string, userId: string | null): string {
  return userId ? `vdm_state_${courseId}_acct_${userId}_v1` : `vdm_guest_state_${courseId}_v1`;
}

export const GLOBAL_KEY = "vdm_global_v2";
export const LAST_SESSION_KEY = "vdm_last_session_v2";

export function readJson<T>(store: KeyValueStorage, key: string, fallback: T): T {
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === "object" ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(store: KeyValueStorage, key: string, value: unknown): boolean {
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Removes every v1 and v2 key belonging to one account (shared-device safety on sign-out). */
export function clearAccountKeys(store: KeyValueStorage, userId: string): number {
  const suffixes = [`_acct_${userId}_v1`, `_acct_${userId}_v2`];
  const doomed: string[] = [];
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    if (k && k.startsWith("vdm_") && suffixes.some((s) => k.endsWith(s))) doomed.push(k);
  }
  for (const k of doomed) store.removeItem(k);
  return doomed.length;
}
