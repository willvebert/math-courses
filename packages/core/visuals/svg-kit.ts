/**
 * Shared pieces for declarative figures: reading a figure's `data` safely, and building its lines, marks and labels.
 * SAT, ACT and Geometry figures are all drawn with these. Pure and deterministic; every paint is a `tone` or a CSS
 * custom property. `tests/sat/shared-figures.test.ts` holds the SAT and ACT drawings to an exact record.
 */
import type { CustomVisual, SvgNode } from "@vdm/contracts";

export type Tone = NonNullable<SvgNode["tone"]>;
export type Data = Record<string, unknown>;

export const TEXT = "var(--text-primary)";
export const MUTED = "var(--text-muted)";
export const PAPER = "var(--bg-card)";
export const r1 = (n: number) => Math.round(n * 10) / 10;
export const rad = (deg: number) => (deg * Math.PI) / 180;

/* ------------------------------ coercion helpers ------------------------------ */
export const num = (v: unknown, d: number): number => (typeof v === "number" && Number.isFinite(v) ? v : d);
export const str = (v: unknown, d = ""): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
export const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const rec = (v: unknown): Data => (v && typeof v === "object" && !Array.isArray(v) ? (v as Data) : {});
export const tone = (v: unknown, d: Tone): Tone => (v === "axis" || v === "grid" || v === "primary" || v === "secondary" || v === "error" ? v : d);
export const nums = (v: unknown): number[] => arr(v).filter((x): x is number => typeof x === "number" && Number.isFinite(x));

/* ------------------------------ node builders ------------------------------ */
export const line = (x1: number, y1: number, x2: number, y2: number, t: Tone = "axis", extra: Record<string, string | number> = {}): SvgNode => ({
  tag: "line",
  tone: t,
  attrs: { x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), "stroke-width": 2, ...extra }
});
export const dashed = (x1: number, y1: number, x2: number, y2: number, t: Tone = "axis"): SvgNode => line(x1, y1, x2, y2, t, { "stroke-dasharray": "5,4", "stroke-width": 1.5 });
export const poly = (pts: ReadonlyArray<readonly [number, number]>, t: Tone = "axis", fill = "none", opacity = 0.18): SvgNode => ({
  tag: "polygon",
  tone: t,
  attrs: { points: pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" "), fill, "fill-opacity": fill === "none" ? 0 : opacity, "stroke-width": 2, "stroke-linejoin": "round" }
});
export const path = (d: string, t: Tone = "axis", extra: Record<string, string | number> = {}): SvgNode => ({
  tag: "path",
  tone: t,
  attrs: { d, fill: "none", "stroke-width": 2, ...extra }
});
export const circle = (cx: number, cy: number, r: number, t: Tone = "axis", fill = "none", extra: Record<string, string | number> = {}): SvgNode => ({
  tag: "circle",
  tone: t,
  attrs: { cx: r1(cx), cy: r1(cy), r, fill, "stroke-width": 2, ...extra }
});
export const dot = (x: number, y: number, t: Tone = "primary", r = 5, open = false): SvgNode => circle(x, y, r, t, open ? PAPER : TONE_FILL[t]);
export const TONE_FILL: Record<Tone, string> = {
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)",
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)"
};
export const text = (x: number, y: number, s: string, o: { size?: number; anchor?: "start" | "middle" | "end"; fill?: string; weight?: number; italic?: boolean } = {}): SvgNode => ({
  tag: "text",
  text: s,
  attrs: {
    x: r1(x),
    y: r1(y),
    "font-size": o.size ?? 13,
    "text-anchor": o.anchor ?? "middle",
    fill: o.fill ?? TEXT,
    ...(o.weight ? { "font-weight": o.weight } : {}),
    ...(o.italic ? { "font-style": "italic" } : {})
  }
});
export const frame = (viewBox: string, ariaLabel: string, nodes: SvgNode[]): CustomVisual => ({ viewBox, ariaLabel, nodes });
export const NOT_TO_SCALE = (d: Data, y: number, x = 200): SvgNode[] => (d.notToScale === true ? [text(x, y, "Note: Figure not drawn to scale.", { size: 11, fill: MUTED, italic: true })] : []);

/** Square corner marking a right angle at `p`, along unit directions `a` and `b`. */
export function rightBox(p: readonly [number, number], a: readonly [number, number], b: readonly [number, number], s = 12): SvgNode {
  const [px, py] = p;
  const corners = [[a[0], a[1]], [a[0] + b[0], a[1] + b[1]], [b[0], b[1]]] as const;
  return { tag: "polyline", tone: "axis", attrs: { points: corners.map(([x, y]) => `${r1(px + x * s)},${r1(py + y * s)}`).join(" "), fill: "none", "stroke-width": 1.5 } };
}
export const unit = (a: readonly [number, number], b: readonly [number, number]): [number, number] => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
};
/** Tick marks across the middle of segment a→b. */
export function ticks(a: readonly [number, number], b: readonly [number, number], n: number): SvgNode[] {
  const [ux, uy] = unit(a, b);
  const nx = -uy;
  const ny = ux;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const out: SvgNode[] = [];
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 7;
    out.push(line(mx + ux * o - nx * 6, my + uy * o - ny * 6, mx + ux * o + nx * 6, my + uy * o + ny * 6, "axis", { "stroke-width": 2 }));
  }
  return out;
}
