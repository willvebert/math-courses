/**
 * Bundle budget for the production build (`npm run build` → `dist/`; skipped when dist/ is absent).
 *
 * Baseline (v2-refactor, Prealgebra-only production build) and thresholds, raw / gzip bytes:
 *
 * | Measure                                   | Baseline        | Budget          |
 * | ----------------------------------------- | --------------- | --------------- |
 * | Initial route JS (index.html entry + its  | 38.7 KB / 14.7 KB | 60 KB / 24 KB |
 * |   static imports; the Hub / sign-in load) |                 |                 |
 * | Largest non-vendor chunk (RichMath: KaTeX | 300.7 KB / 85.9 KB | 380 KB / 110 KB |
 * |   + shared item rendering)                |                 |                 |
 * | MathLive (vendor, lazy)                   | 803 KB / 219 KB | 850 KB / 235 KB |
 * | Precache manifest (core shell, on install)| 34 files, 1.30 MB | 45 files, 1.6 MB |
 *
 * Also asserted: MathLive and the print chunks are reachable only through dynamic import(), every production course is its own lazy chunk in
 * the production build, and the precache holds no course, staff, print or MathLive chunks.
 * Raising a threshold is a deliberate decision: change it here with the reason.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";

const DIST = path.resolve(import.meta.dirname, "../../dist");
const built = fs.existsSync(path.join(DIST, "index.html"));

const BUDGET = {
  initialRouteJs: { raw: 60_000, gzip: 24_000 },
  nonVendorChunk: { raw: 380_000, gzip: 110_000 },
  mathlive: { raw: 850_000, gzip: 235_000 },
  precache: { files: 45, raw: 1_600_000 }
};

const read = (rel: string) => fs.readFileSync(path.join(DIST, rel.replace(/^\//, "")));
const gz = (b: Buffer) => zlib.gzipSync(b).length;
const VENDOR_CHUNK = /^assets\/mathlive\.min-/;

/** Static import edges of an ES chunk (`from"./x.js"` / `import"./x.js"`); dynamic `import()` is excluded. */
function staticImports(file: string): string[] {
  const src = read(file).toString("utf8");
  return [...src.matchAll(/(?:\bfrom|\bimport)\s*["']\.\/([^"']+\.js)["']/g)].map((m) => `assets/${m[1]}`);
}

function staticClosure(roots: string[]): Set<string> {
  const seen = new Set<string>();
  const stack = [...roots];
  while (stack.length) {
    const f = stack.pop()!;
    if (seen.has(f)) continue;
    seen.add(f);
    stack.push(...staticImports(f));
  }
  return seen;
}

describe.skipIf(!built)("production bundle budget", () => {
  const html = built ? fs.readFileSync(path.join(DIST, "index.html"), "utf8") : "";
  const entryRoots = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map((m) => m[1]!);
  const jsFiles = built ? fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).map((f) => `assets/${f}`) : [];
  const shell = jsFiles.filter((f) => /^assets\/CourseShell-/.test(f));

  it("keeps the initial route's JS small", () => {
    const initial = staticClosure(entryRoots);
    const raw = [...initial].reduce((n, f) => n + read(f).length, 0);
    const gzip = [...initial].reduce((n, f) => n + gz(read(f)), 0);
    expect(initial.size).toBeGreaterThan(0);
    expect(raw, `initial JS raw ${raw}`).toBeLessThanOrEqual(BUDGET.initialRouteJs.raw);
    expect(gzip, `initial JS gzip ${gzip}`).toBeLessThanOrEqual(BUDGET.initialRouteJs.gzip);
  });

  it("keeps every non-vendor chunk under the single-chunk budget, and MathLive under its own", () => {
    for (const f of jsFiles) {
      const buf = read(f);
      const limit = VENDOR_CHUNK.test(f) ? BUDGET.mathlive : BUDGET.nonVendorChunk;
      expect(buf.length, `${f} raw`).toBeLessThanOrEqual(limit.raw);
      expect(gz(buf), `${f} gzip`).toBeLessThanOrEqual(limit.gzip);
    }
  });

  it("loads MathLive and the print chunks only through dynamic import()", () => {
    const eager = staticClosure([...entryRoots, ...shell]);
    expect(jsFiles.some((f) => VENDOR_CHUNK.test(f))).toBe(true);
    expect(jsFiles.some((f) => /^assets\/(PrintPreview|StudyPrintDoc|MentorPrintDoc)-/.test(f))).toBe(true);
    expect([...eager].filter((f) => VENDOR_CHUNK.test(f) || /^assets\/(PrintPreview|StudyPrintDoc|MentorPrintDoc|PrintSheets)-/.test(f))).toEqual([]);
  });

  it("keeps the precache manifest within budget and free of course, staff, print and MathLive chunks", () => {
    const sw = read("sw.js").toString("utf8");
    const listed = JSON.parse(/(\[\s*"\/"[^\]]*\])/.exec(sw)![1]!) as string[];
    const raw = listed.reduce((n, p) => n + read(p === "/" ? "index.html" : p).length, 0);
    expect(listed.length, `precache files ${listed.length}`).toBeLessThanOrEqual(BUDGET.precache.files);
    expect(raw, `precache raw ${raw}`).toBeLessThanOrEqual(BUDGET.precache.raw);
    expect(listed.filter((p) => /\/(StaffShell|prealgebra|algebra1|sat-math|act-math|mathlive|Print|StudyPrintDoc|MentorPrintDoc|u\d)/.test(p))).toEqual([]);
    expect(listed.filter((p) => p.startsWith("/vendor/mathlive/"))).toEqual([]);
  });

  it("ships exactly the production courses, each as its own lazy chunk", () => {
    const plan = JSON.parse(read("precache-manifest.json").toString("utf8")) as { courses: Record<string, string[]> };
    expect(Object.keys(plan.courses).sort()).toEqual(["act-math", "algebra1", "prealgebra", "sat-math"]);
    for (const id of ["prealgebra", "algebra1", "sat-math", "act-math"]) expect(jsFiles.some((f) => f.startsWith(`assets/${id}-`)), id).toBe(true);
  });
});

describe.skipIf(!built)("Service Worker script", () => {
  it("is a self-contained classic script: no static or dynamic import/export (it is registered without type: module)", () => {
    const sw = read("sw.js").toString("utf8");
    expect(sw).not.toMatch(/(^|[;}\s])import\s*[\w{*"'`(]/);
    expect(sw).not.toMatch(/(^|[;}\s])export\s*[\w{*]/);
    expect(sw).not.toMatch(/\bimport\s*\(/);
  });
});
