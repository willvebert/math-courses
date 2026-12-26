/**
 * Labeled plane figures built from parts, for lesson pictures. Coordinates are drawing units (use a frame 400 wide so
 * labels stay readable at 390 px). Pure and deterministic; every paint is a `tone` or a CSS custom property.
 *
 * A `math` text uses the math font, whose symbols (∥, ≅, ∠) stay clear at small sizes.
 * Parts: `poly`, `curve`, `line`, `circle`, `oval`, `arc`, `dot`, `square` (a right-angle mark) and `text`.
 */
import type { CustomVisualRenderer, SvgNode } from "@vdm/contracts";

type P = readonly [number, number];
type Tone = NonNullable<SvgNode["tone"]>;
const FILL: Record<Tone, string> = {
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)",
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)"
};
const PAPER = "var(--bg-card)";

export type Part =
  | { k: "poly"; pts: P[]; tone?: Tone; shade?: number; hole?: boolean; dash?: boolean }
  /** `w` is the stroke width; `arrow` puts a head on the `b` end or on both ends. */
  | { k: "line"; a: P; b: P; tone?: Tone; w?: number; dash?: boolean; arrow?: "end" | "both" }
  | { k: "curve"; pts: P[]; tone?: Tone; w?: number; dash?: boolean }
  | { k: "circle"; at: P; r: number; tone?: Tone; shade?: number }
  /** A round rim seen at an angle: the whole rim, or only its `front` (solid) or `back` (dashed) half. */
  | { k: "oval"; at: P; rx: number; ry: number; half?: "front" | "back" }
  /** Part of a circle, counterclockwise from angle `from` to angle `to` in degrees; `slice` closes it to the center. */
  | { k: "arc"; at: P; r: number; from: number; to: number; tone?: Tone; w?: number; slice?: boolean }
  | { k: "dot"; at: P; tone?: Tone; open?: boolean; r?: number }
  | { k: "square"; at: P; u: P; v: P }
  | { k: "text"; at: P; s: string; anchor?: "start" | "middle" | "end"; italic?: boolean; plain?: boolean; math?: boolean };
export interface ShapeData {
  w: number;
  h: number;
  /** Text description for screen readers. */
  alt: string;
  parts: Part[];
}

const r1 = (n: number): number => Math.round(n * 10) / 10;
const join = (pts: readonly P[]): string => pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");
const DASH = { "stroke-dasharray": "5,4" };

function head(from: P, tip: P, tone: Tone): SvgNode {
  const d = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1;
  const [ux, uy] = [(tip[0] - from[0]) / d, (tip[1] - from[1]) / d];
  const back: P = [tip[0] - ux * 10, tip[1] - uy * 10];
  return { tag: "polygon", tone, attrs: { points: join([tip, [back[0] - uy * 5, back[1] + ux * 5], [back[0] + uy * 5, back[1] - ux * 5]]), fill: FILL[tone], "stroke-width": 1 } };
}

function draw(p: Part): SvgNode[] {
  switch (p.k) {
    case "poly": {
      const tone = p.tone ?? "primary";
      return [{ tag: "polygon", tone, attrs: { points: join(p.pts), fill: p.hole ? PAPER : FILL[tone], "fill-opacity": p.hole ? 1 : (p.shade ?? 0.1), "stroke-width": 2, "stroke-linejoin": "round", ...(p.dash ? DASH : {}) } }];
    }
    case "line": {
      const tone = p.tone ?? "primary";
      // The stroke stops inside each arrowhead, so a thick line keeps a sharp tip.
      const d = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]) || 1;
      const inset = (from: P, tip: P): P => [tip[0] + ((from[0] - tip[0]) / d) * 8, tip[1] + ((from[1] - tip[1]) / d) * 8];
      const [a, b] = [p.arrow === "both" ? inset(p.b, p.a) : p.a, p.arrow ? inset(p.a, p.b) : p.b];
      const out: SvgNode[] = [{ tag: "line", tone, attrs: { x1: r1(a[0]), y1: r1(a[1]), x2: r1(b[0]), y2: r1(b[1]), "stroke-width": p.w ?? 2, ...(p.dash ? DASH : {}) } }];
      if (p.arrow) out.push(head(p.a, p.b, tone));
      if (p.arrow === "both") out.push(head(p.b, p.a, tone));
      return out;
    }
    case "curve":
      return [{ tag: "polyline", tone: p.tone ?? "primary", attrs: { points: join(p.pts), fill: "none", "stroke-width": p.w ?? 2.5, ...(p.dash ? DASH : {}) } }];
    case "oval": {
      if (!p.half) return [{ tag: "ellipse", tone: "primary", attrs: { cx: r1(p.at[0]), cy: r1(p.at[1]), rx: p.rx, ry: p.ry, fill: FILL.primary, "fill-opacity": 0.1, "stroke-width": 2 } }];
      const [l, r, y] = [r1(p.at[0] - p.rx), r1(p.at[0] + p.rx), r1(p.at[1])];
      return [{ tag: "path", tone: "primary", attrs: { d: `M ${l} ${y} A ${p.rx} ${p.ry} 0 0 ${p.half === "front" ? 0 : 1} ${r} ${y}`, fill: "none", "stroke-width": 2, ...(p.half === "back" ? DASH : {}) } }];
    }
    case "circle":
      return [{ tag: "circle", tone: p.tone ?? "primary", attrs: { cx: r1(p.at[0]), cy: r1(p.at[1]), r: r1(p.r), fill: FILL[p.tone ?? "primary"], "fill-opacity": p.shade ?? 0.1, "stroke-width": 2 } }];
    case "arc": {
      const on = (deg: number): P => [p.at[0] + p.r * Math.cos((deg * Math.PI) / 180), p.at[1] - p.r * Math.sin((deg * Math.PI) / 180)];
      const [a, b] = [on(p.from), on(p.to)];
      const tone = p.tone ?? "secondary";
      const curve = `${r1(a[0])} ${r1(a[1])} A ${r1(p.r)} ${r1(p.r)} 0 ${p.to - p.from > 180 ? 1 : 0} 0 ${r1(b[0])} ${r1(b[1])}`;
      const d = p.slice ? `M ${r1(p.at[0])} ${r1(p.at[1])} L ${curve} Z` : `M ${curve}`;
      return [{ tag: "path", tone, attrs: { d, fill: p.slice ? FILL[tone] : "none", "fill-opacity": p.slice ? 0.2 : 0, "stroke-width": p.w ?? 2 } }];
    }
    case "dot": {
      const tone = p.tone ?? "primary";
      return [{ tag: "circle", tone, attrs: { cx: r1(p.at[0]), cy: r1(p.at[1]), r: p.r ?? 5, fill: p.open ? PAPER : FILL[tone], "stroke-width": p.open ? 2.5 : 1 } }];
    }
    case "square": {
      const [x, y] = p.at;
      const corner = [p.u, [p.u[0] + p.v[0], p.u[1] + p.v[1]] as P, p.v].map(([u, v]): P => [x + u * 13, y + v * 13]);
      return [{ tag: "polyline", tone: "axis", attrs: { points: join(corner), fill: "none", "stroke-width": 1.5 } }];
    }
    case "text":
      return [{ tag: "text", text: p.s, attrs: { x: r1(p.at[0]), y: r1(p.at[1]), "font-size": 13, "text-anchor": p.anchor ?? "middle", "font-weight": p.plain || p.math ? 400 : 700, fill: "var(--text-primary)", ...(p.italic ? { "font-style": "italic" } : {}), ...(p.math ? { "font-size": 15, "font-family": "KaTeX_Main, serif" } : {}) } }];
  }
}

export const shape: CustomVisualRenderer = (data) => {
  const d = data as unknown as ShapeData;
  return { viewBox: `0 0 ${d.w} ${d.h}`, ariaLabel: d.alt, nodes: d.parts.flatMap(draw) };
};
