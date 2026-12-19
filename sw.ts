/// <reference lib="webworker" />
/**
 * Vebert Does Math v2 — single root Service Worker (`/sw.js`).
 *
 * Replaces v1's per-cartridge `service-worker.js` files. Vite injects the content-hashed precache list at
 * build time (see `vite.config.ts`). Routing rules live in `packages/core/sw/policy.ts`.
 * iOS Safari / Cloudflare safety: `skipWaiting()` + `clients.claim()`, and redirected responses are rebuilt
 * with `cleanResponse()` before they are cached or served.
 */
import { RUNTIME_CACHE, precacheCacheName, staleCaches, strategyFor } from "./packages/core/sw/policy.ts";

declare const self: ServiceWorkerGlobalScope;

const PRECACHE: string[] = "__VDM_PRECACHE_MANIFEST__" as unknown as string[];
const PRECACHE_NAME = precacheCacheName(Array.isArray(PRECACHE) ? PRECACHE : []);

/** Safari refuses to serve redirected responses from a Service Worker; rebuild them as plain 200s. */
async function cleanResponse(response: Response): Promise<Response> {
  if (!response.redirected) return response;
  const body = await response.blob();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

async function putIfOk(cacheName: string, request: Request | string, response: Response): Promise<void> {
  if (!response.ok || response.type === "opaque") return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE_NAME);
      const list = Array.isArray(PRECACHE) ? PRECACHE : [];
      await Promise.all(
        list.map(async (path) => {
          const res = await cleanResponse(await fetch(path, { cache: "reload" }));
          if (res.ok) await cache.put(path, res);
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(staleCaches(names, Array.isArray(PRECACHE) ? PRECACHE : []).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const strategy = strategyFor({ url: req.url, method: req.method, mode: req.mode }, self.location.origin);
  if (strategy === "network-only") return;

  if (strategy === "cache-first") {
    event.respondWith(
      (async () => {
        const hit = await caches.match(req);
        if (hit) return hit;
        const res = await cleanResponse(await fetch(req));
        event.waitUntil(putIfOk(RUNTIME_CACHE, req, res.clone()));
        return res;
      })()
    );
    return;
  }

  if (strategy === "network-first-shell") {
    event.respondWith(
      (async () => {
        try {
          const res = await cleanResponse(await fetch(req));
          if (res.ok) event.waitUntil(putIfOk(PRECACHE_NAME, "/", res.clone()));
          return res;
        } catch {
          const shell = await caches.match("/");
          return shell || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const hit = await caches.match(req);
      const network = fetch(req)
        .then(cleanResponse)
        .then((res) => {
          event.waitUntil(putIfOk(RUNTIME_CACHE, req, res.clone()));
          return res;
        });
      if (hit) {
        event.waitUntil(network.catch(() => undefined));
        return hit;
      }
      return network;
    })()
  );
});
