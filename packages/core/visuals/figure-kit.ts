/**
 * Small helpers for writing lesson pictures (`courses/<id>/lessons/pictures.ts`). They only build declarative specs for the
 * `lesson-shape` tool, on a frame 400 wide. Pure and deterministic.
 */
import type { VisualSpec } from "@vdm/contracts";
import type { Part } from "./shape.ts";

export type P = readonly [number, number];
type LineLook = Omit<Extract<Part, { k: "line" }>, "k" | "a" | "b">;

/** A picture made of parts, with its text description. */
export const figure = (h: number, alt: string, ...parts: Array<Part | Part[]>): VisualSpec => ({ type: "lesson-shape", data: { w: 400, h, alt, parts: parts.flat() } });
/** A numbered graph (the shared SAT graph tool), with its text description. */
export const graph = (alt: string, data: Record<string, unknown>): VisualSpec => ({ type: "lesson-graph", data: { ...data, alt } });
export const text = (x: number, y: number, s: string, anchor: "start" | "middle" | "end" = "middle", plain = false): Part => ({ k: "text", at: [x, y], s, anchor, plain });
export const line = (a: P, b: P, look: LineLook = {}): Part => ({ k: "line", a, b, ...look });
export const dot = (at: P, open = false, tone: "primary" | "secondary" = "primary"): Part => ({ k: "dot", at, open, r: 6, tone });
export const rect = (x: number, y: number, w: number, h: number, look: Omit<Extract<Part, { k: "poly" }>, "k" | "pts"> = {}): Part => ({ k: "poly", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...look });
/** A length marked with an arrowhead at each end. */
export const span = (a: P, b: P): Part => line(a, b, { tone: "secondary", arrow: "both", w: 1.5 });

/** Turns a value into a position between `x0` and `x1`. */
export const scale = (lo: number, hi: number, x0 = 24, x1 = 376) => (v: number): number => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
export const minus = (v: number): string => String(v).replace("-", "−");
export const range = (lo: number, hi: number, step = 1): number[] => Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
/** A number line at height `y`: a tick at each of `ticks` and a number under each of `shown`. */
export const axis = (y: number, X: (v: number) => number, ticks: readonly number[], shown: readonly number[] = ticks, arrows = true): Part[] => {
  const [l, r] = [X(ticks[0]!) - 14, X(ticks[ticks.length - 1]!) + 14];
  return [
    line([l, y], [r, y], { tone: "axis", ...(arrows ? { arrow: "both" as const } : {}) }),
    ...ticks.map((v) => line([X(v), y - 5], [X(v), y + 5], { tone: "axis", w: 1.5 })),
    ...shown.map((v) => text(X(v), y + 25, minus(v), "middle", true))
  ];
};
/** `y = f(x)` for x from `lo` to `hi`, sampled as points. */
export const sample = (f: (x: number) => number, lo: number, hi: number, n = 48): P[] => range(0, n).map((i) => { const x = lo + ((hi - lo) * i) / n; return [x, f(x)] as const; });
/** The same points placed on the drawing: `at` is where (0, 0) goes, and `u` and `v` are the size of 1 across and 1 up. */
export const place = (pts: readonly P[], at: P, u: number, v = u): P[] => pts.map(([x, y]) => [at[0] + x * u, at[1] - y * v] as const);

/** Parallel lines cut by a transversal that rises at `acute` degrees, with all eight angles labeled. */
export function transversal(acute: number): Part[] {
  const [up, run] = [Math.sin((acute * Math.PI) / 180), Math.cos((acute * Math.PI) / 180)];
  const on = (y: number): number => 200 + ((150 - y) * run) / up;
  const parts: Part[] = [line([on(28), 28], [on(272), 272], { tone: "secondary" })];
  for (const y of [95, 205]) {
    const x = on(y);
    parts.push(line([30, y], [370, y], { arrow: "both" }));
    const [a, b] = [`${acute}°`, `${180 - acute}°`];
    parts.push(text(x + 24, y - 10, a, "start"), text(x - 8, y - 10, b, "end"), text(x - 24, y + 25, a, "end"), text(x + 8, y + 25, b, "start"));
  }
  return parts;
}
/** Three small sketches of a parabola and the x-axis: crossing, touching and missing. */
export function crossTouchMiss(rows: readonly [string, string][], other: "axis" | "line" = "axis"): Part[] {
  const [u, v] = [44, 60];
  const tilt = other === "line" ? 0.35 : 0;
  return [-0.6, 0, 0.5].flatMap((k, i): Part[] => {
    const at: P = [68 + 132 * i, 110];
    const roots = k < 0 ? [-Math.sqrt(-k), Math.sqrt(-k)] : k === 0 ? [0] : [];
    return [
      line([at[0] - 56, at[1] + (56 / u) * tilt * v], [at[0] + 56, at[1] - (56 / u) * tilt * v], { tone: "axis" }),
      { k: "curve", pts: place(sample((x) => x * x + k + tilt * x, -1.1, 1.1), at, u, v) },
      ...roots.map((r): Part => dot([at[0] + r * u, at[1] - tilt * r * v])),
      text(at[0], 190, rows[i]![0]),
      text(at[0], 214, rows[i]![1])
    ];
  });
}
/** Three small sketches of two lines: meeting once, parallel, and the same line. */
export function lineCases(): Part[] {
  const rows = [["cross once", "1 solution"], ["parallel", "0 solutions"], ["same line", "infinitely"]] as const;
  return rows.flatMap(([a, b], i): Part[] => {
    const x = 68 + 132 * i;
    const second: Part[] = i === 0 ? [line([x - 50, 40], [x + 50, 100], { tone: "secondary", dash: true }), dot([x, 70])] : i === 1 ? [line([x - 30, 125], [x + 50, 65], { tone: "secondary", dash: true })] : [line([x - 50, 107.5], [x + 50, 32.5], { tone: "axis", dash: true, w: 6 })];
    return [line([x - 50, 107.5], [x + 50, 32.5], { w: 2.5 }), ...second, text(x, 160, a), text(x, 184, b), ...(i === 2 ? [text(x, 208, "many")] : [])];
  });
}
