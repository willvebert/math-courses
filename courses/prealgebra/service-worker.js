/**
 * Vebert Does Math — Prealgebra Course-Scoped Service Worker
 * Safari-safe (zero redirected navigation responses) & Cloudflare Free Plan friendly.
 * - Immediately activates updates (skipWaiting + clients.claim).
 * - Strips response.redirected before caching/serving for iOS Safari compatibility.
 * - Network-first for navigations and mutable JS/CSS; cache-first for immutable KaTeX/vendor assets.
 * - Strictly network-only for /api/* and all cross-origin hosts.
 */
const CACHE_NAME = "vdm-prealgebra-v1.0.4";

const IMMUTABLE_PATHS = [
  "/core/assets/katex/",
  "/core/vendor/"
];

const PRECACHE_URLS = [
  "./",
  "./drill.html",
  "./manifest-desktop.json",
  "./manifest-drill.json",
  "./course-config.js",
  "./engine.js",
  "./widgets-course.js",
  "./lessons-data.js",
  "./lessons-u0-u2.js",
  "./lessons-u3-u5.js",
  "./lessons-u6-u9.js",
  "../../site-config.js",
  "../../core/styles.css?v=3",
  "../../core/platform-sync.js?v=3",
  "../../core/widgets-core.js?v=3",
  "../../core/study-desk.js?v=3",
  "../../core/drill-app.js?v=3",
  "../../core/print-engine.js?v=3",
  "../../core/vendor/qr-svg.min.js",
  "../../core/assets/katex/katex.min.css",
  "../../core/assets/katex/katex.min.js",
  "../../core/assets/katex/contrib/mhchem.min.js",
  "../../core/assets/katex/fonts/KaTeX_Main-Regular.woff2",
  "../../core/assets/katex/fonts/KaTeX_Main-Bold.woff2",
  "../../core/assets/katex/fonts/KaTeX_Main-Italic.woff2",
  "../../core/assets/katex/fonts/KaTeX_Math-Italic.woff2",
  "../../core/assets/katex/fonts/KaTeX_AMS-Regular.woff2",
  "../../core/assets/katex/fonts/KaTeX_Size1-Regular.woff2",
  "../../core/assets/katex/fonts/KaTeX_Size2-Regular.woff2",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

async function cleanResponse(resp) {
  if (!resp || !resp.redirected) return resp;
  const body = await resp.arrayBuffer();
  return new Response(body, {
    status: resp.status,
    statusText: resp.statusText,
    headers: new Headers(resp.headers)
  });
}

function isImmutable(pathname) {
  return IMMUTABLE_PATHS.some((prefix) => pathname.startsWith(prefix));
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map(async (u) => {
          try {
            const cacheMode = u.includes("/assets/katex/") || u.includes("/vendor/") ? "default" : "no-cache";
            const resp = await fetch(u, { cache: cacheMode });
            if (resp && resp.ok && resp.type === "basic") {
              const cleaned = await cleanResponse(resp);
              await cache.put(u, cleaned);
            }
          } catch (_) {
            // Skip individual precache failure without blocking install
          }
        })
      )
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("vdm-prealgebra-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (isImmutable(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then(async (resp) => {
          if (resp && resp.ok && resp.type === "basic") {
            const cleaned = await cleanResponse(resp);
            const cache = await caches.open(CACHE_NAME);
            cache.put(req, cleaned.clone());
            return cleaned;
          }
          return resp;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req, { cache: "no-cache" })
      .then(async (resp) => {
        if (resp && resp.ok && resp.type === "basic") {
          const cleaned = await cleanResponse(resp);
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, cleaned.clone());
          return cleaned;
        }
        return resp;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === "navigate") {
          return caches.match("./");
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});
