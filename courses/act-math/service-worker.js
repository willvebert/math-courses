/**
 * Vebert Does Math — ACT Math Course-Scoped Service Worker
 * Cache-first for static cartridge + /core/ assets (optimizes Cloudflare Free Plan static edge requests).
 * Strictly network-only for /api/* and all cross-origin hosts (including www.desmos.com and Apps Script).
 */
const CACHE_NAME = "vdm-act-math-v1";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./drill.html",
  "./manifest-desktop.json",
  "./manifest-drill.json",
  "./course-config.js",
  "./engine.js",
  "./widgets-course.js",
  "./lessons-data.js",
  "./lessons-u0-u3.js",
  "./lessons-u4-u6.js",
  "./lessons-u7-u10.js",
  "../../site-config.js",
  "../../core/styles.css",
  "../../core/platform-sync.js",
  "../../core/widgets-core.js",
  "../../core/study-desk.js",
  "../../core/drill-app.js",
  "../../core/print-engine.js",
  "../../core/vendor/qr-svg.min.js",
  "../../core/assets/katex/katex.min.css",
  "../../core/assets/katex/katex.min.js",
  "../../core/assets/katex/contrib/mhchem.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("vdm-act-math-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Strictly bypass cache for cross-origin hosts (www.desmos.com, Apps Script, etc.) and /api/*
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).catch(() => caches.match("./index.html", { ignoreSearch: true }));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return resp;
      });
    })
  );
});
