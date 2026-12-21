/// <reference types="node" />
/**
 * Image paths in cartridge content: `./x.webp` is rewritten at runtime to the course's own folder, every image a
 * production course references must exist in `courses/<id>/images/`, and (after `npm run build`) in `dist/`.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ImageSpecSchema } from "@vdm/contracts";
import { listCourses } from "../../courses/registry.ts";
import { collectImageSrcs, courseAssetUrl } from "../../packages/core/visuals/image-path.ts";

const ROOT = path.resolve(import.meta.dirname, "../..");
const DIST = path.join(ROOT, "dist");
/** `PRODUCTION_COURSES` in vite.config.ts (read as text so this test stays free of the build toolchain). */
const PRODUCTION_COURSES = (/PRODUCTION_COURSES = \[([^\]]*)\]/.exec(fs.readFileSync(path.join(ROOT, "vite.config.ts"), "utf8"))![1]!).split(",").map((x) => x.trim().replace(/["']/g, "")).filter(Boolean);

/** Resolves a content `src` to its source file under the course folder (`./images/a.svg` → courses/<id>/images/a.svg). */
const sourceFile = (id: string, src: string) => path.join(ROOT, "courses", id, src.replace(/^\.\//, ""));

describe("course image paths", () => {
  it("rewrites ./ paths to the course folder and leaves absolute paths alone", () => {
    expect(courseAssetUrl("./images/a.webp", "prealgebra")).toBe("/courses/prealgebra/images/a.webp");
    expect(courseAssetUrl("/shared/a.svg", "prealgebra")).toBe("/shared/a.svg");
    expect(courseAssetUrl("./images/a.webp", null)).toBe("./images/a.webp");
  });

  it("rejects remote, traversal and non-image paths in the contract", () => {
    const ok = (src: string) => ImageSpecSchema.safeParse({ type: "image", src, alt: "x" }).success;
    expect(ok("./images/a.webp")).toBe(true);
    expect(ok("https://example.com/a.png")).toBe(false);
    expect(ok("./../secret/a.png")).toBe(false);
    expect(ok("./images/a.gif")).toBe(false);
  });

  it("collects image sources from nested content", () => {
    expect(collectImageSrcs({ a: [{ visual: { type: "image", src: "./images/a.png", alt: "x" } }], b: { type: "table" } })).toEqual(["./images/a.png"]);
  });

  it("builds production images for exactly the registry's production courses", () => {
    expect(listCourses({ dev: false }).map((c) => c.id).sort()).toEqual([...PRODUCTION_COURSES].sort());
  });

  it.each(PRODUCTION_COURSES)("every image %s lessons, items, labs and config reference resolves to a real file (and to dist after build)", async (id) => {
    const entry = listCourses({ dev: false }).find((c) => c.id === id)!;
    const mod = await entry.load();
    const srcs = new Set<string>(collectImageSrcs(mod.config));
    for (const unit of mod.config.units) {
      collectImageSrcs(await mod.lessons(unit.id)).forEach((s) => srcs.add(s));
      for (const skill of unit.skills) {
        for (const surface of ["study", "drill"] as const) {
          for (let seed = 1; seed <= 12; seed++) collectImageSrcs(mod.engine.generate(skill.id, seed, { surface })).forEach((s) => srcs.add(s));
        }
      }
    }
    // Static scan too: any image-looking literal in the cartridge source (visual specs built inside renderers/labs).
    const sourceRefs = new Set<string>();
    const scan = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) {
          if (e.name !== "assets" && e.name !== "images") scan(full);
        } else if (/\.(ts|tsx)$/.test(e.name)) {
          for (const m of fs.readFileSync(full, "utf8").matchAll(/["'`](\.\/[^"'`\s]*\.(?:webp|png|svg))["'`]/g)) {
            // Module imports (`./lessons/u0.ts`) never end in an image extension, so only content references match.
            sourceRefs.add(m[1]!);
          }
        }
      }
    };
    scan(path.join(ROOT, "courses", id));
    sourceRefs.forEach((s) => srcs.add(s));

    const missing = [...srcs].filter((s) => s.startsWith("./") && !fs.existsSync(sourceFile(id, s)));
    expect(missing, `images with no file in courses/${id}/`).toEqual([]);
    expect([...srcs].filter((s) => s.startsWith("./") && !s.startsWith("./images/")), "course images live in ./images/").toEqual([]);

    if (fs.existsSync(path.join(DIST, "index.html"))) {
      const notShipped = [...srcs].filter((s) => s.startsWith("./") && !fs.existsSync(path.join(DIST, courseAssetUrl(s, id))));
      expect(notShipped, "images missing from dist/").toEqual([]);
    }
  });
});
