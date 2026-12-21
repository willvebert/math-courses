/**
 * Service Worker runtime, written against a minimal structural scope so the same code runs in the real worker
 * (`sw.ts`) and in the fake environment of `tests/sw/runtime.test.ts`.
 * iOS Safari / Cloudflare safety: `skipWaiting()` + `clients.claim()`, and redirected responses are rebuilt
 * with `cleanResponse()` before they are cached or served. Routing rules live in `policy.ts`.
 */
import { RUNTIME_CACHE, coursesCacheName, precacheCacheName, precacheVersion, staleCaches, strategyFor } from "./policy.ts";

/** Message the page posts when a course is opened, so the worker caches that course's chunks for offline use. */
export const WARM_COURSE_MESSAGE = "vdm-warm-course";
export const COURSE_MANIFEST_PATH = "/precache-manifest.json";

export interface CourseManifest {
  version: string;
  shared: string[];
  courses: Record<string, string[]>;
}

export interface CacheLike {
  match(request: Request | string): Promise<Response | undefined>;
  put(request: Request | string, response: Response): Promise<void>;
}

export interface CacheStorageLike {
  open(name: string): Promise<CacheLike>;
  keys(): Promise<string[]>;
  delete(name: string): Promise<boolean>;
  match(request: Request | string): Promise<Response | undefined>;
}

export interface ExtendableEventLike {
  waitUntil(p: Promise<unknown>): void;
}

export interface MessageEventLike extends ExtendableEventLike {
  data: unknown;
}

export interface FetchEventLike extends ExtendableEventLike {
  request: Request;
  respondWith(r: Promise<Response> | Response): void;
}

export interface SwScopeLike {
  location: { origin: string };
  skipWaiting(): Promise<void>;
  clients: { claim(): Promise<void> };
  addEventListener(type: "install" | "activate", handler: (e: ExtendableEventLike) => void): void;
  addEventListener(type: "fetch", handler: (e: FetchEventLike) => void): void;
  addEventListener(type: "message", handler: (e: MessageEventLike) => void): void;
}

export interface SwDeps {
  manifest: readonly string[];
  caches: CacheStorageLike;
  fetch: (request: Request | string, init?: RequestInit) => Promise<Response>;
}

/** Safari refuses to serve redirected responses from a Service Worker; rebuild them as plain responses. */
export async function cleanResponse(response: Response): Promise<Response> {
  if (!response.redirected) return response;
  const body = await response.blob();
  return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
}

export function installServiceWorker(scope: SwScopeLike, deps: SwDeps): void {
  const manifest = Array.isArray(deps.manifest) ? deps.manifest : [];
  const precacheName = precacheCacheName(manifest);
  const { caches } = deps;

  const putIfOk = async (cacheName: string, request: Request | string, response: Response) => {
    if (!response.ok || response.type === "opaque") return;
    const cache = await caches.open(cacheName);
    await cache.put(request, response);
  };

  scope.addEventListener("install", (event) => {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(precacheName);
        await Promise.all(
          manifest.map(async (path) => {
            const res = await cleanResponse(await deps.fetch(path, { cache: "reload" }));
            if (res.ok) await cache.put(path, res);
          })
        );
        await scope.skipWaiting();
      })()
    );
  });

  const coursesName = coursesCacheName(manifest);
  const warming = new Map<string, Promise<void>>();

  /** Caches the shared lazy chunks and one course's chunks (idempotent; files already cached are skipped). */
  const warmCourse = async (courseId: string) => {
    const res = await deps.fetch(COURSE_MANIFEST_PATH);
    if (!res.ok) return;
    const plan = (await res.json()) as CourseManifest;
    // A page from a different build than this worker would list files this worker's caches don't match.
    if (plan.version !== precacheVersion(manifest)) return;
    const files = [...(plan.shared ?? []), ...(plan.courses?.[courseId] ?? [])];
    const cache = await caches.open(coursesName);
    await Promise.all(
      files.map(async (path) => {
        if (await caches.match(path)) return;
        const r = await cleanResponse(await deps.fetch(path));
        if (r.ok) await cache.put(path, r);
      })
    );
  };

  scope.addEventListener("message", (event) => {
    const data = event.data as { type?: unknown; courseId?: unknown } | null;
    if (!data || data.type !== WARM_COURSE_MESSAGE || typeof data.courseId !== "string") return;
    const id = data.courseId;
    let job = warming.get(id);
    if (!job) {
      job = warmCourse(id)
        .catch(() => undefined)
        .finally(() => warming.delete(id));
      warming.set(id, job);
    }
    event.waitUntil(job);
  });

  scope.addEventListener("activate", (event) => {
    event.waitUntil(
      (async () => {
        const names = await caches.keys();
        await Promise.all(staleCaches(names, manifest).map((n) => caches.delete(n)));
        await scope.clients.claim();
      })()
    );
  });

  scope.addEventListener("fetch", (event) => {
    const req = event.request;
    const strategy = strategyFor({ url: req.url, method: req.method, mode: req.mode }, scope.location.origin);
    if (strategy === "network-only") return;

    if (strategy === "cache-first") {
      event.respondWith(
        (async () => {
          const hit = await caches.match(req);
          if (hit) return hit;
          const res = await cleanResponse(await deps.fetch(req));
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
            const res = await cleanResponse(await deps.fetch(req));
            if (res.ok) event.waitUntil(putIfOk(precacheName, "/", res.clone()));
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
        const network = deps
          .fetch(req)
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
}
