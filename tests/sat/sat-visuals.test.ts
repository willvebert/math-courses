import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CustomVisualSchemaGuard } from "./visual-guard.ts";
import { REF_TILES, fiveNumber, visuals } from "../../courses/sat-math/visuals.ts";

const ROOT = new URL("../../courses/sat-math/", import.meta.url);
const read = (rel: string) => readFileSync(new URL(rel, ROOT), "utf8");
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const SAMPLES: Record<string, Array<Record<string, unknown>>> = {
  "sat-angle-tri": [
    { kind: "parallel", labels: { a: "x°", b: "110°", c: "70°", d: "y°" }, notToScale: true },
    { kind: "triangle", sides: { AB: "8", BC: "x", CA: "10" }, ticks: { AB: 1, CA: 1 } },
    { kind: "triangle", rightAt: "A", sides: { AB: "6", CA: "8" }, vertices: { A: "P", B: "Q", C: "R" } },
    { kind: "altitude", labels: { h: "h" }, notToScale: true },
    { kind: "inscribed", sides: 6, labels: { center: "O" } },
    { kind: "inscribed", sides: 99 },
    {}
  ],
  "sat-circle-geo": [
    { kind: "angles", central: 80, labels: { central: "80°", inscribed: "x°" } },
    { kind: "angles", central: 999 },
    { kind: "sector", angle: 70, labels: { angle: "70°", radius: "r = 6", center: "O" } },
    { kind: "sector", angle: 270 },
    { kind: "tangent", at: 40, labels: { point: "T" } },
    { kind: "grid", h: 3, k: -2, r: 5, labels: { top: "A", bottom: "B" } },
    { kind: "grid", h: -4, k: 6, r: 0.2 },
    {}
  ],
  "sat-solid-3d": ["prism", "cylinder", "cone", "sphere", "pyramid", "composite"].map((solid) => ({ solid, labels: { l: "8", w: "5", h: "h", r: "r", s: "6" }, notToScale: true })),
  "sat-ref-card": [{}, { title: "Reference" }],
  "sat-desmos-sim": [
    { lines: [{ text: "y=2x+3" }, { text: "bad", flag: "error" }], curves: [{ kind: "line", m: 2, b: 3 }, { kind: "parabola", a: 1, h: 2, k: -3 }, { kind: "circle", h: 1, k: 1, r: 3 }, { kind: "exp", a: 2, b: 2, c: 0 }, { kind: "abs", a: 1, h: 0, k: 0 }, { kind: "vline", x: 2 }, { kind: "hline", y: 1 }, { kind: "poly", pts: [[0, 0], [1, 2], [2, 1]] }], points: [{ x: 1, y: 1, gray: true, label: "(1, 1)" }, { x: 100, y: 100 }], readout: ["a = 2"], fractionToggle: true },
    { window: { x: [-3, 3], y: [-2, 2] } },
    {}
  ],
  "sat-graph": [
    { window: [-6, 6, -30, 30], grid: [1, 5], numbers: [2, 10], curves: [{ kind: "line", m: 2, b: 5 }, { kind: "cubic", zeros: [-2, 1, 4] }], points: [[0, 5]], alt: "A line and a cubic" },
    { window: [-7, 7, -7, 7], region: [{ m: 1, b: -1, side: "above" }, { m: -1, b: 3, side: "below" }], curves: [{ kind: "line", m: 1, b: -1, dashed: true }] },
    { window: [0, 10, 0, 140], grid: [1, 10], numbers: [2, 20], xTitle: "Weeks", yTitle: "Units", points: [[1, 20]] },
    {}
  ],
  "sat-stats-plot": [
    { kind: "boxes", sets: [{ name: "A", five: [1, 2, 3, 4, 5] }], min: 0, max: 10, step: 5, title: "Minutes" },
    { kind: "dot", values: [1, 2, 2, 3, 5] },
    { kind: "box", values: [1, 3, 4, 6, 8, 9, 12] },
    { kind: "hist", bins: [3, 5, 8, 4], min: 0, max: 40 },
    { kind: "scatter", points: [[1, 2], [2, 4], [3, 5]], line: { m: 1.5, b: 0.5 }, residuals: true },
    { kind: "dot", values: [] }
  ],
  "lesson-graph": [
    { window: [-2, 6, -2, 8], grid: [1, 1], numbers: [2, 2], curves: [{ kind: "line", m: 1, b: 2 }], points: [[0, 2]], open: [[3, 5]], labels: [[0, 2, "(0, 2)", 10, 4, "start"], [3, 5, "open", 0, -12]], alt: "A line with a closed dot and an open dot" }
  ],
  "lesson-shape": [
    { w: 400, h: 200, alt: "One of each part", parts: [
      { k: "poly", pts: [[20, 180], [120, 180], [20, 80]], dash: true }, { k: "poly", pts: [[30, 170], [60, 170], [30, 140]], hole: true }, { k: "curve", pts: [[150, 20], [170, 60], [190, 20]] },
      { k: "line", a: [150, 90], b: [250, 90], arrow: "both" }, { k: "circle", at: [300, 60], r: 40 }, { k: "oval", at: [200, 150], rx: 40, ry: 10 }, { k: "oval", at: [300, 150], rx: 40, ry: 10, half: "front" }, { k: "oval", at: [300, 150], rx: 40, ry: 10, half: "back" },
      { k: "arc", at: [300, 60], r: 20, from: 0, to: 270, slice: true }, { k: "dot", at: [300, 60], open: true }, { k: "square", at: [20, 180], u: [1, 0], v: [0, -1] }, { k: "text", at: [70, 196], s: "4" }
    ] }
  ]
};

describe("SAT declarative visuals", () => {
  it("registers the five spec renderers plus the stats plot, the question graph and the two lesson-picture tools", () => {
    expect(Object.keys(visuals).sort()).toEqual(["lesson-graph", "lesson-shape", "sat-angle-tri", "sat-circle-geo", "sat-desmos-sim", "sat-graph", "sat-ref-card", "sat-solid-3d", "sat-stats-plot"]);
    expect(Object.keys(SAMPLES).sort()).toEqual(Object.keys(visuals).sort());
  });

  for (const [type, samples] of Object.entries(SAMPLES)) {
    it(`${type}: every sample yields a safe, finite, deterministic SvgNode tree`, () => {
      samples.forEach((data) => {
        const v = visuals[type]!(data);
        expect(v.ariaLabel.length).toBeGreaterThan(5);
        expect(v.viewBox).toMatch(/^0 0 \d+ \d+$/);
        expect(v.nodes.length).toBeGreaterThan(0);
        expect(CustomVisualSchemaGuard(v.nodes)).toEqual([]);
        expect(JSON.stringify(v)).not.toMatch(/NaN|Infinity|undefined|null/);
        expect(JSON.stringify(visuals[type]!(data))).toBe(JSON.stringify(v));
      });
    });
  }

  it("adds the italic 'not drawn to scale' note only when asked", () => {
    const withNote = JSON.stringify(visuals["sat-angle-tri"]!({ kind: "triangle", notToScale: true }));
    const without = JSON.stringify(visuals["sat-angle-tri"]!({ kind: "triangle" }));
    expect(withNote).toContain("Note: Figure not drawn to scale.");
    expect(withNote).toContain("italic");
    expect(without).not.toContain("not drawn to scale");
  });

  it("the reference sheet carries every Digital SAT formula group and the three facts", () => {
    const text = JSON.stringify(visuals["sat-ref-card"]!({}));
    for (const k of ["Circle", "Rectangle", "Triangle", "Pythagorean", "30°-60°-90°", "45°-45°-90°", "Rectangular solid", "Cylinder", "Sphere", "Cone", "Pyramid", "360°", "2π radians", "180°"]) expect(text).toContain(k);
    expect(REF_TILES).toHaveLength(12);
  });

  it("a pyramid labels the perpendicular height and the slant height separately", () => {
    const s = JSON.stringify(visuals["sat-solid-3d"]!({ solid: "pyramid", labels: { h: "h", l: "ℓ" } }));
    expect(s).toContain('"h"');
    expect(s).toContain("ℓ");
  });

  it("fiveNumber matches the textbook quartiles", () => {
    expect(fiveNumber([1, 3, 4, 6, 8, 9, 12])).toEqual([1, 3, 6, 9, 12]);
    expect(fiveNumber([2, 4, 6, 8])).toEqual([2, 3, 5, 7, 8]);
  });
});

describe("SAT Micro-Lab and visual source hygiene", () => {
  const files = ["visuals.ts", ...readdirSync(new URL("microlabs/", ROOT)).map((f) => `microlabs/${f}`)];
  const sources = files.map((f) => [f, stripComments(read(f))] as const);

  it("ships the shared kit plus exactly one chunk per unit", () => {
    expect(files.filter((f) => f.startsWith("microlabs/")).sort()).toEqual(["microlabs/kit.tsx", ...Array.from({ length: 10 }, (_, i) => `microlabs/u${i}.tsx`)]);
  });

  it("uses no hardcoded colors, randomness, eval or drag handlers", () => {
    for (const [f, src] of sources) {
      expect(src, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(src, f).not.toMatch(/\brgba?\(|\bhsla?\(/);
      expect(src, f).not.toMatch(/Math\.random|\beval\(|new Function|\bFunction\(/);
      expect(src, f).not.toMatch(/draggable|onDrag|onPointerDown|onMouseDown|ondragstart/i);
      expect(src, f).not.toMatch(/dangerouslySetInnerHTML|innerHTML/);
    }
  });

  it("keeps Micro-Labs out of Drill: only dynamic import()s reach microlabs/*", () => {
    const course = ["index.ts", "config.ts", "engine.ts", "assemble.ts", "plan.ts", "hacks.ts", "visuals.ts", ...readdirSync(new URL("generators/", ROOT)).map((f) => `generators/${f}`)];
    for (const f of course) expect(stripComments(read(f)), f).not.toMatch(/from\s+["']\.{1,2}\/(microlabs|\.\.\/microlabs)/);
    const idx = stripComments(read("index.ts"));
    expect(idx.match(/import\("\.\/microlabs\/u\d\.tsx"\)/g)).toHaveLength(10);
    expect(idx).not.toMatch(/^import .*microlabs/m);
  });
});
