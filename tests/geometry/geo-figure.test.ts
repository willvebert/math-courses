/** The Geometry figure tool: true figures only, readable at every turn, described without giving the answer away. */
import { describe, expect, it } from "vitest";
import type { SvgNode } from "@vdm/contracts";
import { SAMPLE_FIGURES, twoTransversals } from "../../packages/core/dev/geometry-samples.ts";
import { angleAt, checkFigure, describeFigure, distance, geoFigure, geoSpec, layoutFigure, movePoint, triangleASA, triangleSSS, type GeoFigureData, type Pt } from "../../packages/core/visuals/geo-figure.ts";

const tri = (pts: [Pt, Pt, Pt], parts: GeoFigureData["parts"] = [], more: Partial<GeoFigureData> = {}): GeoFigureData => ({ points: { A: pts[0], B: pts[1], C: pts[2] }, parts: [{ k: "polygon", at: ["A", "B", "C"] }, ...parts], ...more });
const T345 = triangleSSS(4, 5, 3);
const sample = (i: number): GeoFigureData => (SAMPLE_FIGURES[i]!.spec as unknown as { data: GeoFigureData }).data;

describe("checkFigure", () => {
  it("builds real triangles and refuses impossible ones", () => {
    const [A, B, C] = triangleSSS(5, 6, 7);
    expect([distance(A, B), distance(B, C), distance(C, A)].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([5, 6, 7]);
    const [D, E, F] = triangleASA(40, 8, 65);
    expect(angleAt(E, D, F)).toBeCloseTo(40);
    expect(angleAt(D, E, F)).toBeCloseTo(65);
    expect(() => triangleSSS(1, 2, 3)).toThrow("No triangle");
    expect(() => triangleASA(100, 5, 80)).toThrow("No triangle");
  });

  it("refuses marks and numbers that are not true of the figure", () => {
    const wrong = (parts: GeoFigureData["parts"], more: Partial<GeoFigureData> = {}) => checkFigure(tri(T345, parts, more)).join("; ");
    expect(wrong([{ k: "angle", at: ["B", "A", "C"], right: true }])).toBe("");
    expect(wrong([{ k: "angle", at: ["A", "B", "C"], right: true }])).toContain("marked right");
    expect(wrong([{ k: "side", ends: ["A", "B"], ticks: 1 }, { k: "side", ends: ["B", "C"], ticks: 1 }])).toContain("not equal");
    expect(wrong([{ k: "angle", at: ["A", "B", "C"] }, { k: "angle", at: ["B", "C", "A"] }])).toContain("not equal");
    expect(wrong([{ k: "side", ends: ["A", "B"], arrows: 1 }, { k: "side", ends: ["B", "C"], arrows: 1 }])).toContain("not parallel");
    expect(wrong([{ k: "side", ends: ["A", "B"], arrows: 1 }])).toContain("One line alone");
    expect(wrong([{ k: "side", ends: ["A", "B"], label: "4" }, { k: "side", ends: ["B", "C"], label: "9" }])).toContain("Side labels");
    expect(wrong([{ k: "angle", at: ["A", "B", "C"], label: "70°" }])).toContain("is drawn");
    expect(wrong([{ k: "side", ends: ["A", "Z"], ticks: 1 }])).toContain("Unknown points: Z");
    expect(checkFigure(tri([[0, 0], [1, 0], [2, 0]])).join()).toContain("flat");
  });

  it("allows wrong sizes, but never an impossible triangle or a false mark, when not to scale", () => {
    const nts = (parts: GeoFigureData["parts"]) => checkFigure(tri(T345, parts, { notToScale: true })).join("; ");
    expect(nts([{ k: "angle", at: ["A", "B", "C"], label: "70°" }])).toBe("");
    expect(nts([{ k: "angle", at: ["A", "B", "C"], label: "100°" }, { k: "angle", at: ["B", "C", "A"], label: "90°" }])).toContain("add to 190");
    expect(nts([{ k: "side", ends: ["A", "B"], label: "2" }, { k: "side", ends: ["B", "C"], label: "3" }, { k: "side", ends: ["C", "A"], label: "9" }])).toContain("No triangle has sides");
    expect(nts([{ k: "side", ends: ["A", "B"], ticks: 1 }, { k: "side", ends: ["B", "C"], ticks: 1 }])).toContain("not equal");
  });

  it("geoSpec and the drawing both stop on a wrong figure", () => {
    const bad = tri(T345, [{ k: "angle", at: ["A", "B", "C"], right: true }]);
    expect(() => geoSpec(bad)).toThrow("marked right");
    expect(() => geoFigure(bad as unknown as Record<string, unknown>)).toThrow("marked right");
  });
});

describe("layout", () => {
  const figures: Array<[string, GeoFigureData]> = [
    ["two transversals", twoTransversals(65)],
    ["added line", sample(0)],
    ["triangle pair", sample(1)],
    ["not to scale", sample(2)],
    ["labeled 3-4-5", tri(T345, [{ k: "side", ends: ["A", "B"], label: "4" }, { k: "side", ends: ["B", "C"], label: "5" }, { k: "side", ends: ["C", "A"], label: "3" }, { k: "angle", at: ["B", "A", "C"], right: true }])]
  ];
  it("keeps every label clear of lines, marks, other labels and the edge, at phone size, however it is turned", () => {
    const crowded: string[] = [];
    let labels = 0;
    for (const [name, f] of figures) for (const flip of [false, true]) for (let turn = 0; turn < 360; turn += 15) {
      for (const l of layoutFigure({ ...f, flip, turn }).labels) {
        labels++;
        if (!l.clear) crowded.push(`${name} ${turn}${flip ? " flipped" : ""}: ${l.s}`);
      }
    }
    expect(labels).toBeGreaterThan(1000);
    expect(crowded).toEqual([]);
  });

  it("turning and flipping move the figure and leave the letters upright", () => {
    const flat = (n: SvgNode[]): SvgNode[] => n.flatMap((x) => [x, ...flat(x.children ?? [])]);
    const nodes = flat(layoutFigure({ ...sample(1), turn: 200, flip: true }).visual.nodes);
    expect(nodes.some((n) => "transform" in (n.attrs ?? {}))).toBe(false);
    const copy = T345.map((p) => movePoint(p, { flip: true, turn: 77, by: [3, 1] })) as [Pt, Pt, Pt];
    expect([distance(copy[0], copy[1]), distance(copy[1], copy[2]), distance(copy[2], copy[0])].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([4, 5, 3]);
  });

  it("is the same every time and uses theme colors only", () => {
    for (const [, f] of figures) {
      const once = JSON.stringify(layoutFigure(f).visual);
      expect(JSON.stringify(layoutFigure(f).visual)).toBe(once);
      expect(once).not.toMatch(/#[0-9a-f]{3,8}\b/i);
      expect(once).not.toMatch(/NaN|Infinity/);
    }
  });
});

describe("description", () => {
  it("names the shapes and marks, and never the conclusion", () => {
    expect(describeFigure(sample(1))).toBe("Triangles ABC and DEF. Sides AB and DE have one tick mark each. Angles B and E have one arc each. Sides BC and EF have two tick marks each.");
    expect(describeFigure(sample(2))).toBe("Triangle ABC. Sides AC and BC have one tick mark each. Angle A is 64 degrees. Angle B is labeled (3x + 1) degrees. The figure is not drawn to scale.");
    for (const f of [sample(0), sample(1), sample(2), twoTransversals(65)]) expect(describeFigure(f)).not.toMatch(/congruent|isosceles|equal|corresponding|alternate/i);
  });
  it("asks for a written description when angles are numbered", () => {
    const { alt: _alt, ...bare } = twoTransversals(65);
    expect(checkFigure(bare)).toEqual(["Numbered angles need a written description"]);
  });
});
