/**
 * Offline Service Worker suite: runs the real `installServiceWorker()` in a fake Service Worker environment
 * (in-memory CacheStorage, scripted fetch) and checks precache, the offline app shell, network-only `/api`
 * and cross-origin requests, cache-first hashed assets, redirect cleaning and stale-cache cleanup.
 */
import { describe, expect, it } from "vitest";
import { RUNTIME_CACHE, precacheCacheName } from "../../packages/core/sw/policy.ts";
import { installServiceWorker, type CacheLike, type CacheStorageLike, type ExtendableEventLike, type FetchEventLike, type SwScopeLike } from "../../packages/core/sw/runtime.ts";

const ORIGIN = "https://learning.vebertdoesmath.com";
const MANIFEST = ["/", "/assets/main-abc.js", "/assets/CourseShell-def.js", "/assets/index-123.css"];

const keyOf = (r: Request | string) => new URL(typeof r === "string" ? r : r.url, ORIGIN).href;

class FakeCache implements CacheLike {
  store = new Map<string, Response>();
  async match(r: Request | string) {
    return this.store.get(keyOf(r))?.clone();
  }
  async put(r: Request | string, res: Response) {
    this.store.set(keyOf(r), res);
  }
}

class FakeCaches implements CacheStorageLike {
  map = new Map<string, FakeCache>();
  async open(name: string) {
    let c = this.map.get(name);
    if (!c) this.map.set(name, (c = new FakeCache()));
    return c;
  }
  async keys() {
    return [...this.map.keys()];
  }
  async delete(name: string) {
    return this.map.delete(name);
  }
  async match(r: Request | string) {
    for (const c of this.map.values()) {
      const hit = await c.match(r);
      if (hit) return hit;
    }
    return undefined;
  }
}

function env(opts: { manifest?: string[] } = {}) {
  const handlers: Record<string, (e: never) => void> = {};
  const calls: string[] = [];
  let online = true;
  const lifecycle = { skipWaiting: 0, claim: 0 };
  const caches = new FakeCaches();
  const scope: SwScopeLike = {
    location: { origin: ORIGIN },
    skipWaiting: async () => void lifecycle.skipWaiting++,
    clients: { claim: async () => void lifecycle.claim++ },
    addEventListener: (type: string, h: (e: never) => void) => {
      handlers[type] = h;
    }
  } as SwScopeLike;
  const fetchImpl = async (r: Request | string) => {
    const url = keyOf(r);
    calls.push(url);
    if (!online) throw new TypeError("Failed to fetch");
    return new Response(`body:${new URL(url).pathname}`, { status: 200, headers: { "Content-Type": "text/plain" } });
  };
  installServiceWorker(scope, { manifest: opts.manifest ?? MANIFEST, caches, fetch: fetchImpl });

  const extendable = () => {
    const waits: Promise<unknown>[] = [];
    return { waits, event: { waitUntil: (p: Promise<unknown>) => void waits.push(p) } as ExtendableEventLike };
  };

  return {
    caches,
    calls,
    lifecycle,
    setOnline: (v: boolean) => void (online = v),
    async lifecycleEvent(type: "install" | "activate") {
      const { waits, event } = extendable();
      handlers[type]!(event as never);
      await Promise.all(waits);
    },
    /** Returns the response, or null when the worker let the request fall through to the network. */
    async request(url: string, init: { method?: string; mode?: string } = {}): Promise<Response | null> {
      const { waits, event } = extendable();
      const box: { r: Promise<Response> | Response | null } = { r: null };
      const request = new Request(new URL(url, ORIGIN).href, { method: init.method ?? "GET" });
      if (init.mode) Object.defineProperty(request, "mode", { value: init.mode });
      const fe: FetchEventLike = { ...event, request, respondWith: (r) => void (box.r = r) };
      handlers.fetch!(fe as never);
      const res = box.r === null ? null : await box.r;
      await Promise.all(waits);
      return res;
    }
  };
}

describe("Service Worker runtime (fake SW environment)", () => {
  it("precaches the whole manifest on install, then skipWaiting; claims clients on activate", async () => {
    const sw = env();
    await sw.lifecycleEvent("install");
    const pre = sw.caches.map.get(precacheCacheName(MANIFEST))!;
    expect([...pre.store.keys()].sort()).toEqual(MANIFEST.map((p) => keyOf(p)).sort());
    expect(sw.lifecycle.skipWaiting).toBe(1);
    await sw.lifecycleEvent("activate");
    expect(sw.lifecycle.claim).toBe(1);
  });

  it("serves the cached app shell for navigations when offline", async () => {
    const sw = env();
    await sw.lifecycleEvent("install");
    sw.setOnline(false);
    const res = await sw.request("/c/fixture-algebra/study", { mode: "navigate" });
    expect(res?.status).toBe(200);
    expect(await res!.text()).toBe("body:/");
  });

  it("returns a plain 503 when offline with no cached shell", async () => {
    const sw = env({ manifest: [] });
    sw.setOnline(false);
    const res = await sw.request("/mentor", { mode: "navigate" });
    expect(res?.status).toBe(503);
  });

  it("never handles /api, writes, /sw.js or cross-origin requests (network-only, never cached)", async () => {
    const sw = env();
    await sw.lifecycleEvent("install");
    expect(await sw.request("/api/learning/bootstrap?course=x")).toBeNull();
    expect(await sw.request("/api/learning/attempts", { method: "POST" })).toBeNull();
    expect(await sw.request("/sw.js")).toBeNull();
    expect(await sw.request("https://www.desmos.com/testing/digital-act/graphing", { mode: "navigate" })).toBeNull();
    expect(await sw.request("https://challenges.cloudflare.com/turnstile/v0/api.js")).toBeNull();
    for (const c of sw.caches.map.values()) for (const k of c.store.keys()) expect(k).not.toMatch(/\/api\/|desmos|cloudflare\.com/);
  });

  it("serves hashed assets cache-first and runtime-caches lazily loaded chunks", async () => {
    const sw = env();
    await sw.lifecycleEvent("install");
    const before = sw.calls.length;
    const hit = await sw.request("/assets/CourseShell-def.js");
    expect(await hit!.text()).toBe("body:/assets/CourseShell-def.js");
    expect(sw.calls.length).toBe(before);
    // A course chunk that is not in the precache list is fetched once, then served offline from the runtime cache.
    await sw.request("/assets/fixture-testprep-999.js");
    sw.setOnline(false);
    const offline = await sw.request("/assets/fixture-testprep-999.js");
    expect(await offline!.text()).toBe("body:/assets/fixture-testprep-999.js");
    expect(sw.caches.map.get(RUNTIME_CACHE)!.store.has(keyOf("/assets/fixture-testprep-999.js"))).toBe(true);
  });

  it("deletes only this app's stale caches on activate", async () => {
    const old = env({ manifest: ["/", "/assets/main-OLD.js"] });
    await old.lifecycleEvent("install");
    const sw = env();
    for (const [name, cache] of old.caches.map) sw.caches.map.set(name, cache);
    sw.caches.map.set("vdm_queue_other", new FakeCache());
    sw.caches.map.set("someone-else", new FakeCache());
    await sw.caches.open(RUNTIME_CACHE);
    await sw.lifecycleEvent("install");
    await sw.lifecycleEvent("activate");
    expect((await sw.caches.keys()).sort()).toEqual([precacheCacheName(MANIFEST), RUNTIME_CACHE, "someone-else", "vdm_queue_other"].sort());
  });
});

describe("cleanResponse", () => {
  it("rebuilds redirected responses so Safari will serve them", async () => {
    const { cleanResponse } = await import("../../packages/core/sw/runtime.ts");
    const redirected = new Response("shell", { status: 200 });
    Object.defineProperty(redirected, "redirected", { value: true });
    const clean = await cleanResponse(redirected);
    expect(clean.redirected).toBe(false);
    expect(await clean.text()).toBe("shell");
    const plain = new Response("x");
    expect(await cleanResponse(plain)).toBe(plain);
  });
});
