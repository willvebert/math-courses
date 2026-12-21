/**
 * v1 -> v2 URL redirects and v1 Service Worker retirement. Reads the source files in pages-bridge/ (and the built
 * dist/ copies when present). Redirects are static Pages rules, so they never reach the Worker.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { parseRoute } from "../../packages/core/app/router.ts";

const ROOT = path.resolve(import.meta.dirname, "../..");
const DIST = path.join(ROOT, "dist");
const built = fs.existsSync(path.join(DIST, "index.html"));

interface Rule {
  from: string;
  to: string;
  status: number;
}
function parse(text: string): Rule[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const [from, to, status] = l.split(/\s+/);
      return { from: from!, to: to!, status: Number(status) };
    });
}
const rules = parse(fs.readFileSync(path.join(ROOT, "pages-bridge/_redirects"), "utf8"));
const map = new Map(rules.map((r) => [r.from, r]));

describe("v1 URL redirects", () => {
  it("sends every v1 public URL to its v2 route", () => {
    const expected: Record<string, string> = {
      "/courses/prealgebra/": "/c/prealgebra/study",
      "/courses/prealgebra": "/c/prealgebra/study",
      "/courses/prealgebra/index.html": "/c/prealgebra/study",
      "/courses/prealgebra/drill.html": "/c/prealgebra/drill",
      "/courses/sat-math/": "/c/sat-math/study",
      "/courses/sat-math/drill.html": "/c/sat-math/drill",
      "/courses/act-math/": "/c/act-math/study",
      "/courses/act-math/drill.html": "/c/act-math/drill",
      "/students.html": "/mentor",
      "/admin.html": "/admin",
      "/index.html": "/"
    };
    for (const [from, to] of Object.entries(expected)) expect(map.get(from)?.to, from).toBe(to);
  });

  it("uses temporary 302s so a Worker rollback is never pinned by a cached redirect", () => {
    expect(rules.length).toBeGreaterThan(0);
    expect(rules.filter((r) => r.status !== 302)).toEqual([]);
  });

  it("every target is a real v2 route", () => {
    for (const r of rules) {
      const route = parseRoute(r.to);
      expect(route.name, r.to).not.toBe("not-found");
    }
  });

  it("has no loops or chains: no target is itself a redirect source", () => {
    const sources = new Set(rules.map((r) => r.from));
    for (const r of rules) {
      expect(r.from, "self-redirect").not.toBe(r.to);
      expect(sources.has(r.to), `${r.from} -> ${r.to} chains`).toBe(false);
    }
    expect(new Set(rules.map((r) => r.from)).size).toBe(rules.length);
  });

  it("never touches /api/*, the service worker, assets or the retired SW script URLs", () => {
    for (const r of rules) {
      expect(r.from).not.toMatch(/^\/(api|sw\.js|assets|vendor|_)/);
      expect(r.from).not.toMatch(/service-worker\.js$/);
      expect(r.from).not.toContain("*");
      expect(r.to).not.toMatch(/^\/api/);
    }
  });

  it.skipIf(!built)("ships _redirects and the unchanged /api/*-only routes in dist/", () => {
    expect(fs.readFileSync(path.join(DIST, "_redirects"), "utf8")).toBe(fs.readFileSync(path.join(ROOT, "pages-bridge/_redirects"), "utf8"));
    expect(JSON.parse(fs.readFileSync(path.join(DIST, "_routes.json"), "utf8"))).toEqual({ version: 1, include: ["/api/*"], exclude: [] });
  });
});

describe("v1 Service Worker retirement", () => {
  const source = fs.readFileSync(path.join(ROOT, "pages-bridge/legacy-service-worker.js"), "utf8");

  function run(cacheNames: string[]) {
    const listeners: Record<string, (e: { waitUntil(p: Promise<unknown>): void }) => void> = {};
    const deleted: string[] = [];
    const navigated: string[] = [];
    let skipped = false;
    let unregistered = false;
    const scope = {
      addEventListener: (t: string, fn: never) => void (listeners[t] = fn),
      skipWaiting: () => void (skipped = true),
      registration: { unregister: async () => void (unregistered = true) },
      clients: { matchAll: async () => [{ url: "https://x.test/courses/prealgebra/", navigate: async (u: string) => void navigated.push(u) }] }
    };
    const caches = { keys: async () => cacheNames, delete: async (k: string) => void deleted.push(k) };
    vm.runInNewContext(source, { self: scope, caches });
    return { listeners, deleted, navigated, state: () => ({ skipped, unregistered }) };
  }

  it("takes over immediately, drops only v1 caches, unregisters itself, reloads tabs and never intercepts fetches", async () => {
    const r = run(["vdm-prealgebra-v1.0.3", "vdm-act-math-v4", "vdm-sat-math-v1.1.0", "vdm-v2-precache-abc", "vdm-v2-runtime", "other"]);
    expect(Object.keys(r.listeners).sort()).toEqual(["activate", "install"]);
    r.listeners.install!({ waitUntil() {} });
    expect(r.state().skipped).toBe(true);
    let p: Promise<unknown> = Promise.resolve();
    r.listeners.activate!({ waitUntil: (x) => void (p = x) });
    await p;
    expect(r.deleted.sort()).toEqual(["vdm-act-math-v4", "vdm-prealgebra-v1.0.3", "vdm-sat-math-v1.1.0"]);
    expect(r.state().unregistered).toBe(true);
    expect(r.navigated).toEqual(["https://x.test/courses/prealgebra/"]);
  });

  it.skipIf(!built)("is served at each v1 script URL and kept out of the v2 precache", () => {
    const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
    for (const slug of ["prealgebra", "act-math", "sat-math"]) {
      const f = path.join(DIST, `courses/${slug}/service-worker.js`);
      expect(fs.readFileSync(f, "utf8")).toBe(source);
      expect(sw).not.toContain(`courses/${slug}/service-worker.js`);
    }
    expect(sw).not.toContain("_redirects");
  });
});
