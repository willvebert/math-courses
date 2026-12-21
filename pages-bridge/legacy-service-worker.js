/**
 * Retirement worker for v1's per-course Service Workers.
 * Served at the old script URLs (`/courses/<slug>/service-worker.js`, scope `/courses/<slug>/`). An already
 * registered v1 worker re-fetches that URL on its next in-scope navigation, sees this different script, installs
 * it, and this one deletes the v1 caches, unregisters itself and reloads open tabs so they follow the
 * `_redirects` rule into v2. It has no `fetch` handler, so it can never serve a stale v1 asset.
 * It only touches v1 cache names (`vdm-<course>-v*`); v2 caches are `vdm-v2-*`.
 */
const V1_CACHE = /^vdm-(prealgebra|act-math|sat-math)-/;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => V1_CACHE.test(k)).map((k) => caches.delete(k)));
      } catch {
        // Cache storage unavailable: still unregister.
      }
      try {
        await self.registration.unregister();
      } catch {
        // Ignore.
      }
      try {
        const clients = await self.clients.matchAll({ type: "window" });
        for (const c of clients) c.navigate(c.url).catch(() => {});
      } catch {
        // Ignore.
      }
    })()
  );
});
