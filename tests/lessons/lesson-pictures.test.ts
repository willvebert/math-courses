/** Lesson pictures in every course: each one draws, says what it shows, uses its lesson's own numbers and stays readable on a phone. */
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CustomVisualRenderer, Lesson, SvgNode, VisualSpec } from "@vdm/contracts";
import { VisualSpecSchema } from "@vdm/contracts";
import { visuals as act } from "../../courses/act-math/visuals.ts";
import { visuals as algebra1 } from "../../courses/algebra1/visuals.ts";
import { visuals as algebra2 } from "../../courses/algebra2/visuals.ts";
import { visuals as geometry } from "../../courses/geometry/visuals.ts";
import { visuals as prealgebra } from "../../courses/prealgebra/visuals.ts";
import { visuals as sat } from "../../courses/sat-math/visuals.ts";
import { PICTURES as actPictures } from "../../courses/act-math/lessons/pictures.ts";
import { PICTURES as algebraPictures } from "../../courses/algebra1/lessons/pictures.ts";
import { PICTURES as algebra2Pictures } from "../../courses/algebra2/lessons/pictures.ts";
import { PICTURES as geometryPictures } from "../../courses/geometry/lessons/pictures.ts";
import { PICTURES as prealgebraPictures } from "../../courses/prealgebra/lessons/pictures.ts";
import { PICTURES as satPictures } from "../../courses/sat-math/lessons/pictures.ts";
import { evalRational } from "../../packages/core/visuals/fn-graph.ts";
import { CustomVisualSchemaGuard } from "../sat/visual-guard.ts";

type Data = Record<string, any>;
type Course = { pictures: Readonly<Record<string, VisualSpec>>; visuals: Record<string, CustomVisualRenderer>; files: string[]; count: number };
const unitFiles = (id: string): string[] => {
  const dir = new URL(`../../courses/${id}/lessons/`, import.meta.url);
  return readdirSync(dir).filter((f) => /^u\d+\.ts$/.test(f)).map((f) => new URL(f, dir).href);
};
const COURSES: Record<string, Course> = {
  prealgebra: { pictures: prealgebraPictures, visuals: prealgebra, files: unitFiles("prealgebra"), count: 23 },
  algebra1: { pictures: algebraPictures, visuals: algebra1, files: unitFiles("algebra1"), count: 32 },
  geometry: { pictures: geometryPictures, visuals: geometry, files: unitFiles("geometry"), count: 5 },
  algebra2: { pictures: algebra2Pictures, visuals: algebra2, files: unitFiles("algebra2"), count: 6 },
  "sat-math": { pictures: satPictures, visuals: sat, files: unitFiles("sat-math"), count: 28 },
  "act-math": { pictures: actPictures, visuals: act, files: unitFiles("act-math"), count: 25 }
};
const lessonsOf = async (c: Course): Promise<Map<string, Lesson>> => {
  const found = new Map<string, Lesson>();
  // A unit file exports its lessons keyed by skill, or as a list or call that carries the skill id.
  const walk = (v: unknown, key = ""): void => {
    if (!v || typeof v !== "object") return;
    const l = v as Lesson;
    if (Array.isArray(l.examples)) found.set(/^U\d+\.S\d+$/.test(key) ? key : l.id, l);
    else Object.entries(v).forEach(([k, x]) => walk(x, k));
  };
  for (const file of c.files) walk({ ...((await import(/* @vite-ignore */ file)) as object) });
  return found;
};
const PICTURES = Object.entries(COURSES).flatMap(([id, c]) => Object.entries(c.pictures).map(([skill, spec]) => ({ key: `${id} ${skill}`, spec, c })));
const DRAWN = PICTURES.filter((p) => p.spec.type !== "table");
const dataOf = (key: string): Data => { const p = PICTURES.find((q) => q.key === key)!; return "data" in p.spec ? (p.spec.data as Data) : (p.spec as Data); };

/* ---------- what a drawing looks like at each text size ---------- */
type Box = { s: string; x0: number; x1: number; y0: number; y1: number };
const flat = (nodes: readonly SvgNode[]): SvgNode[] => nodes.flatMap((n) => [n, ...flat(n.children ?? [])]);
const SIZES = { computer: (n: number) => n, phone: (n: number) => Math.max(n * 1.2, Math.min(n * 1.65, 20)) };
const WIDE = /[mwMWQ∠%Δ−+=×θ]/;
const NARROW = /[ijltfrI.,:;()|/' 1]/;
const width = (s: string): number => [...s].reduce((n, ch) => n + (WIDE.test(ch) ? 0.72 : NARROW.test(ch) ? 0.36 : 0.56), 0);
function boxes(nodes: readonly SvgNode[], size: (n: number) => number): Box[] {
  return flat(nodes).filter((n) => n.tag === "text").map((n) => {
    const a = n.attrs as Record<string, number | string>;
    const [f, s] = [size(Number(a["font-size"])), n.text ?? ""];
    const w = width(s) * f;
    const x0 = Number(a.x) - (a["text-anchor"] === "middle" ? w / 2 : a["text-anchor"] === "end" ? w : 0);
    return { s, x0, x1: x0 + w, y0: Number(a.y) - f * 0.72, y1: Number(a.y) + f * 0.04 };
  });
}
/** Every drawn line as short points, except pale grid lines. */
function ink(nodes: readonly SvgNode[]): Array<[number, number]> {
  return flat(nodes).filter((n) => n.tone !== "grid").flatMap((n): Array<[number, number]> => {
    const a = n.attrs as Record<string, number | string>;
    const pts: Array<[number, number]> = n.tag === "line" ? [[Number(a.x1), Number(a.y1)], [Number(a.x2), Number(a.y2)]]
      : n.tag === "polyline" || n.tag === "polygon" ? String(a.points).trim().split(/\s+/).map((q) => q.split(",").map(Number) as [number, number]) : [];
    if (n.tag === "polygon") pts.push(pts[0]!);
    if (n.tag === "circle") return Array.from({ length: 72 }, (_, i) => [Number(a.cx) + Number(a.r) * Math.cos((i * Math.PI) / 36), Number(a.cy) + Number(a.r) * Math.sin((i * Math.PI) / 36)]);
    return pts.slice(1).flatMap((q, i) => Array.from({ length: 61 }, (_, k): [number, number] => [pts[i]![0] + ((q[0] - pts[i]![0]) * k) / 60, pts[i]![1] + ((q[1] - pts[i]![1]) * k) / 60]));
  });
}

/** True when (x, y) is on a curve, on one of a path's segments, or on a circle. */
function onCurve(c: Data, x: number, y: number): boolean {
  const near = (v: number): boolean => Math.abs(v - y) < 1e-6 * Math.max(1, Math.abs(y));
  switch (c.kind) {
    case "line": return near(c.m * x + c.b);
    case "hline": return near(c.y);
    case "parabola": return near(c.a * (x - c.h) ** 2 + c.k);
    case "abs": return near(c.a * Math.abs(x - c.h) + c.k);
    case "exp": return near(c.a * c.b ** x + (c.c ?? 0));
    case "circle": return Math.abs(Math.hypot(x - c.h, y - c.k) - c.r) < 1e-6;
    case "rational": return near(evalRational(c.num, c.den, x));
    case "poly": return (c.pts as number[][]).slice(1).some((q, i) => { const p = c.pts[i]; const [a, b, all] = [Math.hypot(x - p[0], y - p[1]), Math.hypot(x - q[0]!, y - q[1]!), Math.hypot(q[0]! - p[0], q[1]! - p[1])]; return a + b - all < 1e-3 * Math.max(1, all); });
    default: return false;
  }
}

describe("lesson pictures", () => {
  it("are shown by the 113 chosen lessons and no others", async () => {
    for (const [id, c] of Object.entries(COURSES)) {
      const lessons = await lessonsOf(c);
      expect(Object.keys(c.pictures), id).toHaveLength(c.count);
      const shown = [...lessons].filter(([, l]) => l.visual).map(([s]) => s);
      expect(shown.sort(), id).toEqual(Object.keys(c.pictures).sort());
      for (const [skill, spec] of Object.entries(c.pictures)) expect(lessons.get(skill)!.visual, `${id} ${skill}`).toEqual(spec);
    }
  });

  it("draw with allowed shapes and theme colors, and describe themselves in words", () => {
    for (const { key, spec, c } of PICTURES) {
      expect(VisualSpecSchema.safeParse(spec).success, key).toBe(true);
      expect(JSON.stringify(spec), key).not.toMatch(/#[0-9a-f]{3}/i);
      if (spec.type === "table") { expect((spec as Data).caption.length, key).toBeGreaterThan(20); continue; }
      const v = c.visuals[spec.type]!((spec as Data).data);
      expect(CustomVisualSchemaGuard(v.nodes), key).toEqual([]);
      expect(JSON.stringify(v), key).not.toMatch(/NaN|Infinity|undefined|null/);
      expect(v.ariaLabel.length, key).toBeGreaterThan(30);
      expect(v.nodes.length, key).toBeGreaterThan(2);
    }
  });

  it("keep labels inside the drawing, off each other and off the lines, on a phone and on a computer", () => {
    const problems: string[] = [];
    for (const { key, spec, c } of DRAWN) {
      const v = c.visuals[spec.type]!((spec as Data).data);
      const [, , w, h] = v.viewBox.split(" ").map(Number) as [number, number, number, number];
      const lines = ink(v.nodes);
      for (const [screen, size] of Object.entries(SIZES)) {
        const all = boxes(v.nodes, size);
        const mine = new Set(((spec as Data).data.labels ?? []).map((l: unknown[]) => l[2]));
        all.forEach((t, i) => {
          if (t.x0 < 0 || t.x1 > w || t.y0 < 0 || t.y1 > h) problems.push(`${key} ${screen}: "${t.s}" leaves the drawing`);
          for (const u of all.slice(i + 1)) if (t.x0 < u.x1 && u.x0 < t.x1 && t.y0 < u.y1 && u.y0 < t.y1) problems.push(`${key} ${screen}: "${t.s}" covers "${u.s}"`);
          if ((spec.type === "lesson-shape" || mine.has(t.s)) && lines.some(([x, y]) => x > t.x0 && x < t.x1 && y > t.y0 && y < t.y1)) problems.push(`${key} ${screen}: a line crosses "${t.s}"`);
        });
      }
    }
    expect(problems).toEqual([]);
  });

  it("use only numbers that their lesson uses or that follow from the drawing", async () => {
    // Worked out from the lesson's own rule, for example 30 + 18 = 48 dollars after 1 hour, or 60 ÷ 2 = 30 pens.
    const derived: Record<string, string[]> = { "prealgebra U1.S2": ["0"], "algebra1 U1.S4": ["48"], "algebra1 U2.S6": ["100"], "algebra1 U9.S1": ["0"], "sat-math U1.S5": ["30", "15"] };
    const odd: string[] = [];
    for (const [id, c] of Object.entries(COURSES)) {
      const lessons = await lessonsOf(c);
      for (const [skill, spec] of Object.entries(c.pictures)) {
        const text = JSON.stringify({ ...lessons.get(skill)!, visual: null }).replace(/(\d)(?:\{,\}|,)(?=\d{3})/g, "$1");
        const known = new Set(text.match(/\d+(?:\.\d+)?/g));
        const said = String((spec as Data).data?.alt ?? "").replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?/g) ?? [];
        for (const n of new Set(said)) if (!known.has(n) && !derived[`${id} ${skill}`]?.includes(n)) odd.push(`${id} ${skill}: ${n}`);
      }
    }
    expect(odd).toEqual([]);
  });

  it("place every graph label that names a point at that point, and every solid dot on a curve or marked path", () => {
    // These dots mark data or test points, which need not be on a line.
    const loose = new Set(["algebra1 U2.S5", "sat-math U2.S4", "algebra1 U9.S4", "sat-math U7.S3", "act-math U7.S2"]);
    let named = 0;
    for (const { key, spec } of DRAWN.filter((p) => p.spec.type === "lesson-graph")) {
      const d = (spec as Data).data;
      const dots: number[][] = [...(d.points ?? []), ...(d.open ?? [])];
      for (const [x, y, s] of d.labels ?? []) {
        const m = /\((−?\d+), (−?\d+)\)/.exec(s)?.slice(1).map((n) => Number(n.replace("−", "-")));
        if (!m || /misses|through/.test(s) || (key === "sat-math U1.S5")) continue;
        named++;
        expect([x, y], `${key} ${s}`).toEqual(m);
        expect(dots.some((p) => p[0] === x && p[1] === y) || key === "act-math U6.S4", `${key} ${s}`).toBe(true);
      }
      if (loose.has(key)) continue;
      for (const [x, y] of dots) expect((d.curves ?? []).some((c: Data) => onCurve(c, x!, y!)) || d.curves === undefined, `${key} dot (${x}, ${y})`).toBe(true);
    }
    expect(named).toBeGreaterThan(40);
  });

  it("have the right key values", () => {
    const curves = (key: string): Data[] => dataOf(key).curves;
    const at = (c: Data, x: number): number => (c.kind === "line" ? c.m * x + c.b : c.kind === "exp" ? c.a * c.b ** x + (c.c ?? 0) : c.kind === "abs" ? c.a * Math.abs(x - c.h) + c.k : c.a * (x - c.h) ** 2 + c.k);
    // Each lesson's own rule, worked out here again from its equation.
    const rules: Array<[string, number, (x: number) => number]> = [
      ["prealgebra U6.S1", 0, (x) => 15 * x], ["prealgebra U6.S1", 1, (x) => 15 * x + 10], ["prealgebra U8.S3", 0, (x) => (3 * x - 12) / 4], ["prealgebra U8.S4", 0, (x) => (-2 / 3) * x + 4], ["prealgebra U8.S5", 0, (x) => 3 * x + 3],
      ["algebra1 U1.S1", 0, (x) => (2 / 3) * (x + 3) + 5], ["algebra1 U1.S2", 0, (x) => (12 - 3 * x) / 4], ["algebra1 U1.S4", 0, (x) => 18 * x + 30], ["algebra1 U2.S1", 0, (x) => 2 * x - 1], ["algebra1 U2.S1", 1, (x) => 5 - x], ["algebra1 U2.S5", 0, (x) => 2 * x - 4], ["algebra1 U2.S6", 0, (x) => 12 * x + 40], ["algebra1 U2.S6", 1, (x) => 20 * x],
      ["algebra1 U3.S4", 0, (x) => x * x + 2], ["algebra1 U3.S5", 0, (x) => -2 * Math.abs(x + 4) + 3], ["algebra1 U4.S2", 0, (x) => 5 * 2 ** x], ["algebra1 U4.S2", 1, (x) => 80 / 2 ** x], ["algebra1 U6.S1", 0, (x) => x * x - 4 * x + 1], ["algebra1 U6.S2", 1, (x) => -2 * (x + 3) ** 2 + 5], ["algebra1 U6.S3", 0, (x) => (x - 1) * (x - 7)], ["algebra1 U6.S4", 0, (x) => 2 * (x - 1) * (x - 5)], ["algebra1 U6.S5", 0, (x) => -16 * x * x + 64 * x + 8], ["algebra1 U9.S4", 0, (x) => 3 * x + 12],
      ["sat-math U1.S3", 0, (x) => 40 + 12 * x], ["sat-math U1.S5", 0, (x) => (60 - 4 * x) / 2], ["sat-math U1.S6", 0, (x) => Math.abs(2 * x - 3)], ["sat-math U2.S1", 0, (x) => 7 - x], ["sat-math U2.S1", 1, (x) => 3 * x - 5], ["sat-math U2.S4", 0, (x) => 2 * x - 1], ["sat-math U2.S4", 1, (x) => 5 - x], ["sat-math U4.S2", 0, (x) => x * x - 6 * x + 5], ["sat-math U4.S5", 1, (x) => x + 6], ["sat-math U5.S2", 1, (x) => (x - 3) ** 2 - 2], ["sat-math U5.S3", 0, (x) => 4 * 1.05 ** x], ["sat-math U5.S3", 1, (x) => (4000 + 200 * x) / 1000], ["sat-math U5.S5", 0, (x) => 3 * 2 ** x - 5], ["sat-math U7.S3", 0, (x) => 2.5 * x + 10],
      ["act-math U2.S2", 0, (x) => (2 / 3) * x + 1], ["act-math U4.S2", 0, (x) => 3 * x - 5], ["act-math U4.S2", 1, (x) => (x + 5) / 3], ["act-math U4.S3", 0, (x) => x * x], ["act-math U4.S4", 0, (x) => 500 * 3 ** (x / 4)], ["act-math U7.S2", 0, (x) => 2.5 * x + 10]
    ];
    for (const [key, i, f] of rules) for (const x of [-3, -1, 0, 2, 5]) expect(at(curves(key)[i]!, x), `${key} curve ${i} at ${x}`).toBeCloseTo(f(x), 6);
    // Perpendicular and parallel slopes.
    for (const key of ["sat-math U1.S2", "act-math U2.S2"]) { const [a, b, c] = curves(key); expect(b!.m, key).toBe(a!.m); expect(a!.m * c!.m, key).toBeCloseTo(-1); }
    // Residuals: actual minus predicted.
    for (const [key, r] of [["algebra1 U9.S4", -3], ["sat-math U7.S3", 4], ["act-math U7.S2", 3]] as const) { const d = dataOf(key); expect(d.points[0][1] - at(d.curves[0], d.points[0][0]), key).toBe(r); expect(d.open[0], key).toEqual([d.points[0][0], at(d.curves[0], d.points[0][0])]); }
    // The points the inequality lessons test.
    const inside = dataOf("sat-math U2.S4").points.filter(([x, y]: number[]) => y! > 2 * x! - 1 && y! <= 5 - x!);
    expect(inside).toEqual([[1, 3]]);
    // Triangles drawn to scale: side lengths in the ratio of their labels.
    const sides = (key: string, i = 0): number[] => { const p = dataOf(key).parts.filter((q: Data) => q.k === "poly")[i].pts as number[][]; return p.map((a, j) => Math.hypot(a[0]! - p[(j + 1) % 3]![0]!, a[1]! - p[(j + 1) % 3]![1]!)); };
    const ratio = (key: string, want: number[], i = 0): void => { const got = sides(key, i).sort((a, b) => a - b); want.forEach((w, j) => expect(got[j]! / got[0]!, `${key} side ${w}`).toBeCloseTo(w / want[0]!, 1)); };
    ratio("prealgebra U9.S4", [3, 4, 5]);
    ratio("sat-math U8.S4", [3, 4, 5]);
    ratio("sat-math U9.S2", [5, 12, 13]);
    ratio("sat-math U8.S3", [1, 1, Math.SQRT2]);
    ratio("sat-math U8.S3", [1, Math.sqrt(3), 2], 1);
    ratio("sat-math U8.S2", [Math.sqrt(52), Math.sqrt(117), 13]);
    ratio("act-math U6.S2", [5, 7, 8]);
    expect(sides("act-math U5.S2", 1)[0]! / sides("act-math U5.S2")[0]!).toBeCloseTo(15 / 6);
    // Algebra 2 rational lesson graphs: verify U5.S4 and U5.S6 curve rules against their formulas.
    const u5s4Curve = curves("algebra2 U5.S4")[2]!;
    for (const x of [-4, 0, 2, 5]) expect(evalRational(u5s4Curve.num, u5s4Curve.den, x)).toBeCloseTo((3 * x + 12) / (x + 1), 6);
    const u5s6Curve = curves("algebra2 U5.S6")[1]!;
    for (const x of [50, 100, 200, 250]) expect(evalRational(u5s6Curve.num, u5s6Curve.den, x)).toBeCloseTo((500 + 8 * x) / x, 6);
    // Tables add up.
    for (const key of ["algebra1 U9.S3", "sat-math U7.S4", "act-math U7.S4"]) for (const row of dataOf(key).rows as string[][]) { const [a, b, sum] = row.slice(1).map((c) => Number(c.replace(/\*/g, ""))); expect(a! + b!, `${key} ${row[0]}`).toBe(sum); }
  });
});
