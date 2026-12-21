/**
 * Pure, environment-agnostic Service Worker routing policy (unit-tested in `tests/sw-policy.test.ts`).
 *
 * - `/api/*` and every cross-origin host (Desmos, Turnstile, Cloudflare) are network-only: never cached.
 * - Content-hashed `/assets/*` and version-pinned `/vendor/*` are cache-first (immutable URLs).
 * - Navigations are network-first with the cached app shell (`/`) as the offline fallback.
 */
export type SwStrategy = "network-only" | "cache-first" | "network-first-shell" | "stale-while-revalidate";

export const CACHE_PREFIX = "vdm-v2-";
export const RUNTIME_CACHE = `${CACHE_PREFIX}runtime`;

export interface SwRequestInfo {
  url: string;
  method: string;
  mode?: string;
}

export function strategyFor(req: SwRequestInfo, selfOrigin: string): SwStrategy {
  if (req.method.toUpperCase() !== "GET") return "network-only";
  let url: URL;
  try {
    url = new URL(req.url);
  } catch {
    return "network-only";
  }
  if (url.origin !== selfOrigin) return "network-only";
  if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return "network-only";
  if (url.pathname === "/sw.js") return "network-only";
  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/vendor/")) return "cache-first";
  if (req.mode === "navigate") return "network-first-shell";
  return "stale-while-revalidate";
}

/** FNV-1a 32-bit hex digest of the precache list, so the cache name changes whenever any hashed file does. */
export function precacheVersion(manifest: readonly string[]): string {
  let h = 2166136261 >>> 0;
  const str = manifest.join("\n");
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function precacheCacheName(manifest: readonly string[]): string {
  return `${CACHE_PREFIX}precache-${precacheVersion(manifest)}`;
}

/** Holds the course chunks cached on first open; versioned with the precache list so a new build drops it. */
export function coursesCacheName(manifest: readonly string[]): string {
  return `${CACHE_PREFIX}courses-${precacheVersion(manifest)}`;
}

/** Caches owned by this app that are stale for the current precache list. */
export function staleCaches(existing: readonly string[], manifest: readonly string[]): string[] {
  const keep = new Set([precacheCacheName(manifest), coursesCacheName(manifest), RUNTIME_CACHE]);
  return existing.filter((name) => name.startsWith(CACHE_PREFIX) && !keep.has(name));
}
