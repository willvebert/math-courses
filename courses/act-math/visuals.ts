/**
 * ACT figures (`07` §2, §7). Graphs, circles, solids and dot plots reuse the SAT drawing tools; `act-graph` adds open
 * dots, point labels and two curves, and `act-shape` draws labeled plane figures. Pure and deterministic: every paint is
 * a `tone` or a CSS custom property, and labels stay readable at 390 px (checked by `tests/act/act-figures.test.ts`).
 */
import type { CustomVisualRenderer, SvgNode } from "@vdm/contracts";
import { visuals as sat } from "../sat-math/visuals.ts";

type Data = Record<string, any>;
type P = readonly [number, number];
const PRIMARY = "var(--svg-curve-primary)";
const PAPER = "var(--bg-card)";
const r1 = (n: number): number => Math.round(n * 10) / 10;
const label = (x: number, y: number, s: string, anchor = "middle", italic = false): SvgNode => ({
  tag: "text", text: s, attrs: { x: r1(x), y: r1(y), "font-size": 13, "text-anchor": anchor, "font-weight": 700, fill: "var(--text-primary)", ...(italic ? { "font-style": "italic" } : {}) }
});
const span = (lo: number, hi: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n);

/** Curves the shared graph does not know, sampled as points: a scaled cubic with a double zero, and a sine wave. */
function curve(c: Data, x0: number, x1: number): Data {
  if (c.kind === "touch") return { ...c, kind: "poly", pts: span(x0, x1, 240).map((x) => [x, c.a * (x - c.r) ** 2 * (x - c.s)]) };
  if (c.kind === "wave") return { ...c, kind: "poly", pts: span(x0, x1, 240).map((x) => [x, c.A * Math.sin((2 * Math.PI * x) / c.P) + c.D]) };
  return c;
}

/** The shared graph plus `open` dots and `labels` ([x, y, text, dx, dy, anchor?]) placed in graph units. */
const graph: CustomVisualRenderer = (d: Data) => {
  const [x0, x1, y0, y1] = d.window as [number, number, number, number];
  const base = sat["sat-graph"]!({ ...d, curves: (d.curves ?? []).map((c: Data) => curve(c, x0, x1)) });
  const X = (x: number): number => 44 + ((x - x0) / (x1 - x0)) * 336;
  const Y = (y: number): number => 296 - ((y - y0) / (y1 - y0)) * 274;
  const open: SvgNode[] = (d.open ?? []).map(([x, y]: P): SvgNode => ({ tag: "circle", tone: "primary", attrs: { cx: r1(X(x)), cy: r1(Y(y)), r: 4.5, fill: PAPER, "stroke-width": 2 } }));
  const names: SvgNode[] = (d.labels ?? []).map(([x, y, s, dx, dy, anchor]: [number, number, string, number, number, string?]) => label(X(x) + dx, Y(y) + dy, s, anchor));
  return { ...base, nodes: [...base.nodes, ...open, ...names] };
};

/** Plane figures from parts: `poly`, `line`, `circle`, `dot`, `square` (a right-angle mark) and `text`. */
const shape: CustomVisualRenderer = (d: Data) => {
  const nodes: SvgNode[] = (d.parts as Data[]).map((p): SvgNode => {
    switch (p.k) {
      case "poly": return { tag: "polygon", tone: "primary", attrs: { points: p.pts.map(([x, y]: P) => `${r1(x)},${r1(y)}`).join(" "), fill: p.hole ? PAPER : PRIMARY, "fill-opacity": p.hole ? 1 : 0.1, "stroke-width": 2, "stroke-linejoin": "round" } };
      case "line": return { tag: "line", tone: p.tone ?? "primary", attrs: { x1: r1(p.a[0]), y1: r1(p.a[1]), x2: r1(p.b[0]), y2: r1(p.b[1]), "stroke-width": 2, ...(p.dash ? { "stroke-dasharray": "5,4" } : {}) } };
      case "circle": return { tag: "circle", tone: "primary", attrs: { cx: p.at[0], cy: p.at[1], r: p.r, fill: PRIMARY, "fill-opacity": 0.1, "stroke-width": 2 } };
      case "dot": return { tag: "circle", tone: "primary", attrs: { cx: r1(p.at[0]), cy: r1(p.at[1]), r: 3.5, fill: PRIMARY, "stroke-width": 1 } };
      case "square": {
        const [[x, y], [ax, ay], [bx, by]] = [p.at, p.u, p.v] as [P, P, P];
        return { tag: "polyline", tone: "axis", attrs: { points: [[ax, ay], [ax + bx, ay + by], [bx, by]].map(([u, v]) => `${r1(x + u! * 11)},${r1(y + v! * 11)}`).join(" "), fill: "none", "stroke-width": 1.5 } };
      }
      default: return label(p.at[0], p.at[1], p.s, p.anchor, p.italic);
    }
  });
  return { viewBox: `0 0 ${d.w} ${d.h}`, ariaLabel: String(d.alt), nodes };
};

const described = (draw: CustomVisualRenderer): CustomVisualRenderer => (d) => ({ ...draw(d), ariaLabel: String((d as Data).alt) });
/** Registered on the ACT `CourseModule.visuals`. */
export const visuals: Record<string, CustomVisualRenderer> = {
  "act-graph": described(graph),
  "act-shape": shape,
  "act-circle": sat["sat-circle-geo"]!,
  "act-solid": sat["sat-solid-3d"]!,
  "act-dots": sat["sat-stats-plot"]!
};
