/**
 * `dist/` (what the Pages bridge serves) must contain no server code, migrations, docs, config or secrets, and
 * must route only /api/* to the Worker. Runs after `npm run build`; skipped when dist/ does not exist.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DIST = path.resolve(import.meta.dirname, "../../dist");
const built = fs.existsSync(path.join(DIST, "index.html"));

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.relative(DIST, path.join(dir, e.name))]));
}

describe.skipIf(!built)("dist/ contents", () => {
  const files = built ? walk(DIST) : [];

  it("contains no private repository paths", () => {
    const forbidden = /^(server|migrations|docs|pages-bridge|packages|tests|scripts|node_modules)\/|(^|\/)\.(?!assetsignore$)|wrangler\.toml$|package(-lock)?\.json$|\.sql$|\.ts$|\.map$/;
    expect(files.filter((f) => forbidden.test(f))).toEqual([]);
  });

  it("keeps the Pages bridge files out of the Worker's public static assets", () => {
    const ignore = fs.readFileSync(path.join(DIST, ".assetsignore"), "utf8").split("\n").map((l) => l.trim());
    expect(ignore).toContain("_worker.js");
    expect(ignore).toContain("_routes.json");
    expect(JSON.parse(fs.readFileSync(path.join(DIST, "precache-manifest.json"), "utf8")).version).toBeTruthy();
  });

  it("routes only /api/* to the Worker and ships the CSP headers", () => {
    expect(JSON.parse(fs.readFileSync(path.join(DIST, "_routes.json"), "utf8"))).toEqual({ version: 1, include: ["/api/*"], exclude: [] });
    const headers = fs.readFileSync(path.join(DIST, "_headers"), "utf8");
    expect(headers).toContain("Content-Security-Policy");
    expect(headers).not.toMatch(/https?:\/\/(cdn|unpkg|jsdelivr)/);
  });

  it("injects the precache manifest into sw.js", () => {
    const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
    expect(sw).not.toContain("__VDM_PRECACHE_MANIFEST__");
    expect(sw).toContain('"/"');
  });

  it("precaches the core shell only; every other chunk is listed for first-open caching or runtime caching", () => {
    const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
    const listed = new Set<string>(JSON.parse(/(\[\s*"\/"[^\]]*\])/.exec(sw)![1]!) as string[]);
    const plan = JSON.parse(fs.readFileSync(path.join(DIST, "precache-manifest.json"), "utf8")) as { shared: string[]; courses: Record<string, string[]> };
    const assets = files.filter((f) => f.startsWith("assets/") && /\.(js|css)$/.test(f));
    expect(assets.length).toBeGreaterThan(2);
    expect(listed.has("/sw.js")).toBe(false);
    expect([...listed].some((p) => /\/(StaffShell|prealgebra|algebra1|mathlive)/.test(p))).toBe(false);
    expect(Object.keys(plan.courses).sort()).toEqual(["act-math", "algebra1", "prealgebra", "sat-math"]);
    const covered = new Set([...listed, ...plan.shared, ...Object.values(plan.courses).flat()]);
    // Only the staff area (and its print preview) is outside every list (staff are online; it is cached at runtime on first use).
    expect(assets.filter((f) => !covered.has(`/${f}`)).every((f) => /^assets\/(StaffShell|MentorPrintDoc)-/.test(f))).toBe(true);
    for (const p of covered) expect(files.includes(p.replace(/^\//, "")) || p === "/", p).toBe(true);
  });

  it("ships no dev-only mock cartridges, fixtures or workbench code", () => {
    expect(files.filter((f) => /mock|workbench|fixtures|SkillBench/i.test(f))).toEqual([]);
    for (const f of files.filter((x) => x.startsWith("assets/") && x.endsWith(".js"))) {
      const src = fs.readFileSync(path.join(DIST, f), "utf8");
      expect(src, f).not.toMatch(/fixture-algebra|fixture-testprep|Skill Bench/);
    }
  });

  it("uses no eval / new Function and no external script CDNs in shipped JS", () => {
    for (const f of files.filter((x) => x.endsWith(".js") && !x.startsWith("vendor/"))) {
      const src = fs.readFileSync(path.join(DIST, f), "utf8");
      expect(src, f).not.toMatch(/\beval\s*\(|new\s+Function\s*\(/);
      expect(src, f).not.toMatch(/<script[^>]+src=["']https?:/);
    }
  });
});
