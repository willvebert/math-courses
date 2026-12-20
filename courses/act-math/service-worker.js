/**
 * Vebert Does Math — ACT Math Course-Scoped Service Worker
 * Safari-safe (zero redirected navigation responses) & Cloudflare Free Plan friendly.
 * - Immediately activates updates (skipWaiting + clients.claim) so phones never stay stuck on stale shells.
 * - Strips response.redirected before caching/serving so iOS Safari never throws
 *   "Response served by service worker has redirections".
 * - Network-first for navigations and mutable JS/CSS; cache-first for immutable KaTeX/vendor assets.
 * - Strictly network-only for /api/* and all cross-origin hosts (including www.desmos.com).
 */
const CACHE_NAME = "vdm-act-math-v5";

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
  "./lessons-u0-u3.js",
  "./lessons-u4-u6.js",
  "./lessons-u7-u10.js",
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

  // Strictly bypass cache for cross-origin hosts (www.desmos.com, etc.) and /api/*
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Navigations: Network-first so Cloudflare redirects & fresh HTML work natively on iOS Safari.
  // Only fall back to a non-redirected cached shell when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(async (resp) => {
        const safeResp = resp && resp.redirected ? await cleanResponse(resp) : resp;
        if (safeResp && safeResp.ok && safeResp.type === "basic") {
          const clone = safeResp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return safeResp;
      }).catch(async () => {
        const isDrill = url.pathname.endsWith("/drill.html");
        const cached = await caches.match(req, { ignoreSearch: true })
          || await caches.match(isDrill ? "./drill.html" : "./", { ignoreSearch: true });
        return cached ? cleanResponse(cached) : Response.error();
      })
    );
    return;
  }

  // Immutable vendor/KaTeX assets: Cache-first (zero repeat edge requests on Cloudflare Free Plan)
  if (isImmutable(url.pathname)) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then(async (resp) => {
          if (resp && resp.ok && resp.type === "basic") {
            const cleaned = await cleanResponse(resp.clone());
            caches.open(CACHE_NAME).then((cache) => cache.put(req, cleaned)).catch(() => {});
          }
          return resp;
        }).catch(() => Response.error());
      })
    );
    return;
  }

  // Mutable cartridge & /core/ JS/CSS: Network-first with clean offline fallback
  event.respondWith(
    fetch(req).then(async (resp) => {
      if (resp && resp.ok && resp.type === "basic") {
        const cleaned = await cleanResponse(resp.clone());
        caches.open(CACHE_NAME).then((cache) => cache.put(req, cleaned)).catch(() => {});
      }
      return resp;
    }).catch(async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      return cached ? cleanResponse(cached) : Response.error();
    })
  );
});
