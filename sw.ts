/// <reference lib="webworker" />
/**
 * Vebert Does Math v2 — single root Service Worker (`/sw.js`).
 *
 * Replaces v1's per-cartridge `service-worker.js` files. Vite injects the content-hashed precache list at
 * build time (see `vite.config.ts`). The worker logic lives in `packages/core/sw/runtime.ts` (tested in a
 * fake Service Worker environment) and the routing rules in `packages/core/sw/policy.ts`.
 */
import { installServiceWorker, type SwScopeLike } from "./packages/core/sw/runtime.ts";

declare const self: ServiceWorkerGlobalScope;

const PRECACHE: string[] = "__VDM_PRECACHE_MANIFEST__" as unknown as string[];

installServiceWorker(self as unknown as SwScopeLike, {
  manifest: Array.isArray(PRECACHE) ? PRECACHE : [],
  caches: self.caches,
  fetch: (request, init) => fetch(request, init)
});
