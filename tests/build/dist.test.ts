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
    const forbidden = /^(server|migrations|docs|pages-bridge|packages|tests|scripts|node_modules)\/|(^|\/)\.|wrangler\.toml$|test-core\.js$|package(-lock)?\.json$|\.sql$|\.ts$|\.map$/;
    expect(files.filter((f) => forbidden.test(f))).toEqual([]);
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

  it("precaches every shipped chunk and stylesheet, including lazily loaded course and staff chunks", () => {
    const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
    const listed = new Set<string>(JSON.parse(/(\[\s*"\/"[^\]]*\])/.exec(sw)![1]!) as string[]);
    const assets = files.filter((f) => f.startsWith("assets/") && /\.(js|css)$/.test(f));
    expect(assets.length).toBeGreaterThan(2);
    expect(assets.filter((f) => !listed.has(`/${f}`))).toEqual([]);
    expect(assets.some((f) => /^assets\/StaffShell-/.test(f))).toBe(true);
    expect(listed.has("/sw.js")).toBe(false);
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
