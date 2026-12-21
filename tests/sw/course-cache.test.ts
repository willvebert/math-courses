/**
 * Spec behavior: the core app shell is precached on install; each course's chunks are cached on first open
 * (page → worker "vdm-warm-course" message), so a course works fully offline after one visit. Also covers cache
 * versioning (a new build gets new cache names) and removal of every older cache on activate.
 */
import { describe, expect, it } from "vitest";
import { RUNTIME_CACHE, coursesCacheName, precacheCacheName, precacheVersion } from "../../packages/core/sw/policy.ts";
import { COURSE_MANIFEST_PATH, WARM_COURSE_MESSAGE, installServiceWorker, type CacheLike, type CacheStorageLike, type ExtendableEventLike, type FetchEventLike, type MessageEventLike, type SwScopeLike } from "../../packages/core/sw/runtime.ts";

const ORIGIN = "https://learning.vebertdoesmath.com";
const CORE = ["/", "/assets/main-a1.js", "/assets/CourseShell-a1.js", "/assets/main-a1.css", "/vendor/katex-0.16.27/katex.min.css"];
const SHARED = ["/assets/PrintPreview-a1.js", "/assets/mathlive.min-a1.js", "/vendor/mathlive/fonts/KaTeX_Main-Regular.woff2"];
const PREALGEBRA = ["/assets/prealgebra-a1.js", "/assets/u0-a1.js", "/assets/u1-a1.js"];
const OTHER = ["/assets/other-a1.js"];

const planFor = (core: string[]) => ({ version: precacheVersion(core), shared: SHARED, courses: { prealgebra: PREALGEBRA, other: OTHER } });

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

function env(opts: { core?: string[]; caches?: FakeCaches; planVersion?: string } = {}) {
  const core = opts.core ?? CORE;
  const handlers: Record<string, (e: never) => void> = {};
  const calls: string[] = [];
  let online = true;
  const caches = opts.caches ?? new FakeCaches();
  const scope = {
    location: { origin: ORIGIN },
    skipWaiting: async () => undefined,
    clients: { claim: async () => undefined },
    addEventListener: (type: string, h: (e: never) => void) => void (handlers[type] = h)
  } as SwScopeLike;
  installServiceWorker(scope, {
    manifest: core,
    caches,
    fetch: async (r) => {
      const url = new URL(keyOf(r));
      calls.push(url.pathname);
      if (!online) throw new TypeError("Failed to fetch");
      if (url.pathname === COURSE_MANIFEST_PATH) return new Response(JSON.stringify({ ...planFor(core), ...(opts.planVersion ? { version: opts.planVersion } : {}) }));
      return new Response(`body:${url.pathname}`, { status: 200 });
    }
  });
  const waits = () => {
    const list: Promise<unknown>[] = [];
    return { list, wait: { waitUntil: (p: Promise<unknown>) => void list.push(p) } as ExtendableEventLike };
  };
  return {
    caches,
    calls,
    core,
    setOnline: (v: boolean) => void (online = v),
    async lifecycle(type: "install" | "activate") {
      const { list, wait } = waits();
      handlers[type]!(wait as never);
      await Promise.all(list);
    },
    async post(data: unknown) {
      const { list, wait } = waits();
      const e: MessageEventLike = { ...wait, data };
      handlers.message!(e as never);
      await Promise.all(list);
    },
    async warm(courseId: string) {
      await this.post({ type: WARM_COURSE_MESSAGE, courseId });
    },
    async request(url: string, mode?: string): Promise<Response | null> {
      const { list, wait } = waits();
      const box: { r: Promise<Response> | Response | null } = { r: null };
      const request = new Request(new URL(url, ORIGIN).href);
      if (mode) Object.defineProperty(request, "mode", { value: mode });
      handlers.fetch!({ ...wait, request, respondWith: (r: Promise<Response> | Response) => void (box.r = r) } as FetchEventLike as never);
      const res = box.r === null ? null : await box.r;
      await Promise.all(list);
      return res;
    }
  };
}

const keys = (c: FakeCache | undefined) => [...(c?.store.keys() ?? [])].map((k) => new URL(k).pathname).sort();

describe("first-open course caching", () => {
  it("precaches only the core shell on install, never course chunks", async () => {
    const sw = env();
    await sw.lifecycle("install");
    expect(keys(sw.caches.map.get(precacheCacheName(CORE)))).toEqual([...CORE].sort());
    expect(sw.caches.map.has(coursesCacheName(CORE))).toBe(false);
    expect(sw.calls.some((c) => c.includes("prealgebra") || c.includes("u0"))).toBe(false);
  });

  it("caches the shared lazy chunks and that course's chunks when it is opened, and nothing from other courses", async () => {
    const sw = env();
    await sw.lifecycle("install");
    await sw.warm("prealgebra");
    expect(keys(sw.caches.map.get(coursesCacheName(CORE)))).toEqual([...SHARED, ...PREALGEBRA].sort());
    expect(sw.calls).not.toContain("/assets/other-a1.js");
  });

  it("is idempotent: re-opening a cached course fetches nothing new except the plan", async () => {
    const sw = env();
    await sw.lifecycle("install");
    await sw.warm("prealgebra");
    const before = sw.calls.length;
    await sw.warm("prealgebra");
    expect(sw.calls.slice(before)).toEqual([COURSE_MANIFEST_PATH]);
  });

  it("works fully offline after one visit: shell, lazy chunks and every course chunk are served from cache", async () => {
    const sw = env();
    await sw.lifecycle("install");
    await sw.lifecycle("activate");
    await sw.warm("prealgebra");
    sw.setOnline(false);
    for (const path of [...CORE.filter((p) => p !== "/"), ...SHARED, ...PREALGEBRA]) {
      const res = await sw.request(path);
      expect(await res!.text(), path).toBe(`body:${path}`);
    }
    expect((await sw.request("/c/prealgebra/study", "navigate"))!.status).toBe(200);
  });

  it("ignores a plan from a different build and survives an offline or failing plan fetch", async () => {
    const mismatched = env({ planVersion: "deadbeef" });
    await mismatched.lifecycle("install");
    await mismatched.warm("prealgebra");
    expect(mismatched.caches.map.has(coursesCacheName(CORE))).toBe(false);

    const offline = env();
    await offline.lifecycle("install");
    offline.setOnline(false);
    await expect(offline.warm("prealgebra")).resolves.toBeUndefined();
  });

  it("ignores unrelated messages", async () => {
    const sw = env();
    await sw.lifecycle("install");
    const before = sw.calls.length;
    await sw.post({ type: "something-else", courseId: "prealgebra" });
    await sw.post({ type: WARM_COURSE_MESSAGE, courseId: 7 });
    await sw.post(null);
    expect(sw.calls.length).toBe(before);
  });
});

describe("cache versioning and cleanup", () => {
  it("names caches from the precache list, so every changed build gets fresh names", () => {
    const next = [...CORE, "/assets/new-b2.js"];
    expect(precacheCacheName(next)).not.toBe(precacheCacheName(CORE));
    expect(coursesCacheName(next)).not.toBe(coursesCacheName(CORE));
    expect(coursesCacheName(CORE)).toBe(`vdm-v2-courses-${precacheVersion(CORE)}`);
  });

  it("a new build deletes the old precache and old course cache on activate, keeping the runtime cache and foreign caches", async () => {
    const caches = new FakeCaches();
    const old = env({ caches });
    await old.lifecycle("install");
    await old.warm("prealgebra");
    await caches.open(RUNTIME_CACHE);
    await caches.open("vdm_queue_other");
    await caches.open("someone-else");

    const nextCore = CORE.map((p) => p.replace("-a1", "-b2"));
    const next = env({ core: nextCore, caches });
    await next.lifecycle("install");
    await next.lifecycle("activate");
    expect((await caches.keys()).sort()).toEqual([precacheCacheName(nextCore), RUNTIME_CACHE, "someone-else", "vdm_queue_other"].sort());
  });

  it("keeps the current build's course cache on activate", async () => {
    const sw = env();
    await sw.lifecycle("install");
    await sw.warm("prealgebra");
    await sw.lifecycle("activate");
    expect(await sw.caches.keys()).toContain(coursesCacheName(CORE));
  });
});

describe("page/worker message contract", () => {
  it("uses the same message type on both sides", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("../../packages/core/sw/warm.ts", import.meta.url), "utf8");
    expect(src).toContain(`const WARM_COURSE_MESSAGE = "${WARM_COURSE_MESSAGE}"`);
  });
});
