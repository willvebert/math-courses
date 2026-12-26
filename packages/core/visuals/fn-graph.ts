/**
 * Shared function-graph renderer (`packages/core/visuals/fn-graph.ts`): supports rational curves with clean
 * breaks across vertical asymptotes, open-circle holes, dashed vertical/horizontal asymptotes, solid points,
 * labeled scales, and giveaway-free screen-reader descriptions.
 *
 * Pure and deterministic; every stroke/fill uses `tone` or CSS custom properties (zero hex colors).
 */
import type { CustomVisualRenderer, SvgNode } from "@vdm/contracts";
import { PAPER, TONE_FILL, arr, circle, dot, frame, line, num, nums, r1, rec, str, text, tone, type Data } from "./svg-kit.ts";

type Win = { x0: number; x1: number; y0: number; y1: number };
const minus = (n: number): string => String(Math.round(n * 1000) / 1000).replace("-", "−");

/** Evaluates a polynomial with coefficients from highest degree to constant: `[a_n, ..., a_0]`. */
export function evalPoly(coeffs: readonly number[], x: number): number {
  let acc = 0;
  for (const c of coeffs) acc = acc * x + c;
  return acc;
}

/** Evaluates `num(x) / den(x)`; returns `NaN` when the denominator is zero. */
export function evalRational(numCoeffs: readonly number[], denCoeffs: readonly number[], x: number): number {
  const d = evalPoly(denCoeffs, x);
  if (Math.abs(d) < 1e-9) return NaN;
  return evalPoly(numCoeffs, x) / d;
}

/** Multiples of `step` from `lo` to `hi`. */
function marks(lo: number, hi: number, step: number): number[] {
  const s = step > 0 ? step : 1;
  const first = Math.ceil(lo / s - 1e-9);
  const count = Math.max(0, Math.min(200, Math.floor(hi / s + 1e-9) - first + 1));
  return Array.from({ length: count }, (_, i) => Math.round((first + i) * s * 1e6) / 1e6);
}

/** Liang–Barsky clip of segment `a → b` against the plot window. */
function clipSegment(a: [number, number], b: [number, number], w: Win): Array<[number, number]> {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [[-dx, a[0] - w.x0], [dx, w.x1 - a[0]], [-dy, a[1] - w.y0], [dy, w.y1 - a[1]]] as const) {
    if (p === 0) {
      if (q < 0) return [];
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
  }
  return t0 < t1 ? [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]] : [];
}

/**
 * Samples a rational function `num(x)/den(x)` on `[w.x0, w.x1]`, splitting cleanly at every vertical break
 * (explicit `breaks` plus any detected denominator sign change) so no false vertical spike connects branches.
 */
function sampleRational(numCoeffs: readonly number[], denCoeffs: readonly number[], explicitBreaks: readonly number[], w: Win): Array<Array<[number, number]>> {
  // Detect any denominator zeros inside the window in addition to explicit breaks.
  const breaks = [...explicitBreaks.filter((b) => b > w.x0 + 1e-7 && b < w.x1 - 1e-7)];
  const scanN = 240;
  for (let i = 0; i < scanN; i++) {
    const xa = w.x0 + ((w.x1 - w.x0) * i) / scanN;
    const xb = w.x0 + ((w.x1 - w.x0) * (i + 1)) / scanN;
    const da = evalPoly(denCoeffs, xa);
    const db = evalPoly(denCoeffs, xb);
    if (da * db <= 0 && (Math.abs(da) > 1e-12 || Math.abs(db) > 1e-12)) {
      // Bisect to locate root accurately.
      let lo = xa;
      let hi = xb;
      let dlo = da;
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        const dm = evalPoly(denCoeffs, mid);
        if (dlo * dm <= 0) hi = mid;
        else {
          lo = mid;
          dlo = dm;
        }
      }
      const root = (lo + hi) / 2;
      // Only treat as a vertical asymptote break when numerator is non-zero at the root.
      if (Math.abs(evalPoly(numCoeffs, root)) > 1e-4 && !breaks.some((b) => Math.abs(b - root) < 1e-3)) {
        breaks.push(root);
      }
    }
  }
  breaks.sort((a, b) => a - b);

  const edges = [w.x0, ...breaks, w.x1];
  const branches: Array<Array<[number, number]>> = [];
  const eps = (w.x1 - w.x0) * 1e-4;
  const ySpan = w.y1 - w.y0 || 1;
  const yPad = ySpan * 4;

  for (let bi = 0; bi < edges.length - 1; bi++) {
    const leftBreak = bi > 0;
    const rightBreak = bi < edges.length - 2;
    const lo = edges[bi]! + (leftBreak ? eps : 0);
    const hi = edges[bi + 1]! - (rightBreak ? eps : 0);
    if (hi <= lo) continue;

    // Dense sampling near any asymptote edge plus uniform sampling across the interval.
    const xs = new Set<number>();
    const uniformN = 90;
    for (let i = 0; i <= uniformN; i++) xs.add(lo + ((hi - lo) * i) / uniformN);
    const span = hi - lo;
    for (const frac of [0.0005, 0.001, 0.002, 0.004, 0.008, 0.015, 0.03, 0.06, 0.1]) {
      if (leftBreak) xs.add(lo + span * frac);
      if (rightBreak) xs.add(hi - span * frac);
    }
    const sorted = [...xs].sort((a, b) => a - b);
    let cur: Array<[number, number]> = [];
    for (const x of sorted) {
      const y = evalRational(numCoeffs, denCoeffs, x);
      if (!Number.isFinite(y) || y < w.y0 - yPad || y > w.y1 + yPad) {
        if (cur.length >= 2) branches.push(cur);
        cur = [];
      } else {
        cur.push([x, y]);
      }
    }
    if (cur.length >= 2) branches.push(cur);
  }
  return branches;
}

function sampleCurve(c: Data, w: Win): Array<Array<[number, number]>> {
  const kind = str(c.kind);
  if (kind === "rational") {
    return sampleRational(nums(c.num), nums(c.den), nums(c.breaks), w);
  }
  if (kind === "vline") return [[[num(c.x, 0), w.y0], [num(c.x, 0), w.y1]]];
  if (kind === "hline") return [[[w.x0, num(c.y, 0)], [w.x1, num(c.y, 0)]]];
  if (kind === "line") {
    const m = num(c.m, 1);
    const b = num(c.b, 0);
    return [[[w.x0, m * w.x0 + b], [w.x1, m * w.x1 + b]]];
  }
  if (kind === "poly") {
    return [arr(c.pts).map((p): [number, number] => [num(arr(p)[0], 0), num(arr(p)[1], 0)])];
  }
  return [];
}

/**
 * Plain-language description of a function graph for screen readers: states the window, dashed asymptotes,
 * holes (open points), and labeled solid points, never the equation.
 */
export function describeFnGraph(d: Data): string {
  const custom = str(d.alt);
  if (custom) return custom;
  const [x0 = -8, x1 = 8, y0 = -8, y1 = 8] = nums(d.window);
  const parts: string[] = [`Coordinate plane, x from ${minus(x0)} to ${minus(x1)}, y from ${minus(y0)} to ${minus(y1)}`];
  const curves = arr(d.curves).map(rec);
  const vAsym = curves.filter((c) => str(c.kind) === "vline" && c.dashed === true).map((c) => `x = ${minus(num(c.x, 0))}`);
  const hAsym = curves.filter((c) => str(c.kind) === "hline" && c.dashed === true).map((c) => `y = ${minus(num(c.y, 0))}`);
  const ratCount = curves.filter((c) => str(c.kind) === "rational").length;
  if (ratCount > 0) parts.push(`a curve with ${vAsym.length + 1} branch${vAsym.length === 0 ? "" : "es"}`);
  if (vAsym.length) parts.push(`dashed vertical asymptote${vAsym.length > 1 ? "s" : ""} at ${vAsym.join(" and ")}`);
  if (hAsym.length) parts.push(`dashed horizontal asymptote${hAsym.length > 1 ? "s" : ""} at ${hAsym.join(" and ")}`);
  for (const p of arr(d.open)) {
    parts.push(`open circle (hole) at (${minus(num(arr(p)[0], 0))}, ${minus(num(arr(p)[1], 0))})`);
  }
  for (const p of arr(d.points)) {
    parts.push(`solid point at (${minus(num(arr(p)[0], 0))}, ${minus(num(arr(p)[1], 0))})`);
  }
  return parts.join("; ");
}

/** Shared declarative function graph renderer (supports rational curves, breaks, holes, and dashed asymptotes). */
export const fnGraph: CustomVisualRenderer = (d) => {
  const [x0 = -8, x1 = 8, y0 = -8, y1 = 8] = nums(d.window);
  const [gx = 1, gy = 1] = nums(d.grid);
  const [nx = 2, ny = 2] = nums(d.numbers);
  const w: Win = { x0, x1, y0, y1 };
  const X = (x: number): number => 44 + ((x - x0) / (x1 - x0 || 1)) * 336;
  const Y = (y: number): number => 296 - ((y - y0) / (y1 - y0 || 1)) * 274;
  const nodes: SvgNode[] = [];

  for (const x of marks(x0, x1, gx)) nodes.push(line(X(x), 22, X(x), 296, "grid", { "stroke-width": 1 }));
  for (const y of marks(y0, y1, gy)) nodes.push(line(44, Y(y), 380, Y(y), "grid", { "stroke-width": 1 }));

  const ax = Math.max(x0, Math.min(x1, 0));
  const ay = Math.max(y0, Math.min(y1, 0));
  nodes.push(line(44, Y(ay), 380, Y(ay)), line(X(ax), 22, X(ax), 296));
  const [xt, yt] = [str(d.xTitle), str(d.yTitle)];
  nodes.push(
    xt ? text(212, 336, xt) : text(390, Y(ay) - 8, "x", { italic: true }),
    yt ? text(50, 16, yt, { anchor: "start" }) : text(X(ax) + 12, 17, "y", { italic: true })
  );

  // Draw dashed lines (asymptotes) before solid curves so curves sit cleanly on top.
  const allCurves = arr(d.curves).map(rec);
  const ordered = [...allCurves.filter((c) => c.dashed === true), ...allCurves.filter((c) => c.dashed !== true)];
  for (const c of ordered) {
    const t = tone(c.tone, c.dashed === true ? "secondary" : "primary");
    for (const seg of sampleCurve(c, w)) {
      let cur: string[] = [];
      const flush = (): void => {
        if (cur.length >= 2) {
          nodes.push({
            tag: "polyline",
            tone: t,
            attrs: {
              points: cur.join(" "),
              fill: "none",
              "stroke-width": c.dashed === true ? 2 : 2.5,
              ...(c.dashed === true ? { "stroke-dasharray": "7,5" } : {})
            }
          });
        }
        cur = [];
      };
      seg.slice(1).forEach((b, i) => {
        const part = clipSegment(seg[i]!, b, w).map(([x, y]) => `${r1(X(x))},${r1(Y(y))}`);
        if (part.length < 2) return flush();
        if (cur[cur.length - 1] !== part[0]) flush();
        cur.push(...(cur.length ? part.slice(1) : part));
      });
      flush();
    }
  }

  // Axis tick labels sit on pale patches so curves behind them never obscure a digit.
  const patch = (x: number, y: number, s: string): SvgNode => ({
    tag: "rect",
    attrs: { x: r1(x), y: r1(y), width: s.length * 9 + 3, height: 15, fill: PAPER, "fill-opacity": 0.85 }
  });
  for (const x of marks(x0, x1, nx)) {
    if (x !== 0 || x0 === 0) {
      const s = minus(x);
      nodes.push(patch(X(x) - (s.length * 9 + 3) / 2, Y(ay) + 7, s), text(X(x), Y(ay) + 19, s));
    }
  }
  for (const y of marks(y0, y1, ny)) {
    if (y !== 0) {
      const s = minus(y);
      nodes.push(patch(X(ax) - 5 - (s.length * 9 + 3), Y(y) - 8, s), text(X(ax) - 7, Y(y) + 4, s, { anchor: "end" }));
    }
  }

  for (const p of arr(d.points)) nodes.push(dot(X(num(arr(p)[0], 0)), Y(num(arr(p)[1], 0)), "primary", 4.5));
  for (const p of arr(d.open)) nodes.push(circle(X(num(arr(p)[0], 0)), Y(num(arr(p)[1], 0)), 5, "primary", PAPER, { "stroke-width": 2.5 }));
  for (const l of arr(d.labels).map(arr)) {
    const anchor = l[5] === "start" || l[5] === "end" ? l[5] : "middle";
    nodes.push(text(X(num(l[0], 0)) + num(l[3], 0), Y(num(l[1], 0)) + num(l[4], 0), str(l[2]), { weight: 700, anchor }));
  }

  return frame(`0 0 400 ${xt ? 342 : 330}`, describeFnGraph(d), nodes);
};
