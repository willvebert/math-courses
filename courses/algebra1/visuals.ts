/**
 * Algebra 1 declarative CSS-tokenized custom visuals (`SvgNode` trees rendered through
 * `packages/core/visuals/Visual.tsx` allowlists — zero hardcoded hex colors, print-safe).
 * Built-in `number-line`, `coord-plane`, and `table` specs handle Units 1–8 and U9.S3.
 */
import type { CustomVisual, CustomVisualRenderer, SvgNode } from "@vdm/contracts";
import { shape } from "../../packages/core/visuals/shape.ts";
import { visuals as sat } from "../sat-math/visuals.ts";

const num = (v: unknown, fallback = 0): number => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || fallback);
const numArr = (v: unknown): number[] => (Array.isArray(v) ? v.map((x) => Number(x)).filter((x) => Number.isFinite(x)) : []);
const str = (v: unknown, fallback = ""): string => (v === undefined || v === null ? fallback : String(v));
const r1 = (n: number): number => Math.round(n * 10) / 10;

function niceStep(span: number, targetTicks = 6): number {
  const raw = Math.max(1e-6, span / targetTicks);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / pow;
  const mult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return mult * pow;
}

/** Liang-Barsky segment clip against `[xMin, xMax] × [yMin, yMax]` so trend lines never poke outside plot frames. */
function clipLineToBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number
): [number, number, number, number] | null {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - xMin, xMax - x1, y1 - yMin, yMax - y1];
  for (let i = 0; i < 4; i++) {
    const pi = p[i]!;
    const qi = q[i]!;
    if (pi === 0) {
      if (qi < 0) return null;
    } else {
      const t = qi / pi;
      if (pi < 0) {
        if (t > t1) return null;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return null;
        if (t < t1) t1 = t;
      }
    }
  }
  return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
}

function renderBoxPlot(data: Record<string, unknown>): CustomVisual {
  const min = num(data.min, 0);
  const q1 = num(data.q1, 4);
  const median = num(data.median, 7);
  const q3 = num(data.q3, 11);
  const max = num(data.max, 15);
  const outliers = numArr(data.outliers);
  const title = str(data.title, "Box Plot");

  const allVals = [min, q1, median, q3, max, ...outliers];
  const lo = Math.floor(Math.min(...allVals) - 2);
  const hi = Math.ceil(Math.max(...allVals) + 2);
  const span = Math.max(1, hi - lo);
  const X = (v: number) => r1(40 + ((v - lo) / span) * 440);

  const step = niceStep(span, 9);
  const nodes: SvgNode[] = [
    { tag: "text", attrs: { x: 260, y: 20, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: title }
  ];

  // Subtle vertical tick gridlines + number line ticks
  const startTick = Math.ceil(lo / step) * step;
  for (let v = startTick; v <= hi + 1e-9; v += step) {
    const xv = X(v);
    nodes.push({ tag: "line", attrs: { x1: xv, y1: 36, x2: xv, y2: 112, stroke: "var(--svg-grid)", "stroke-width": 1 } });
    nodes.push({ tag: "line", attrs: { x1: xv, y1: 107, x2: xv, y2: 117, stroke: "var(--svg-axis)", "stroke-width": 1.3 } });
    nodes.push({ tag: "text", attrs: { x: xv, y: 132, "text-anchor": "middle", "font-size": 10, fill: "var(--text-muted)" }, text: String(Math.round(v * 100) / 100) });
  }

  // Number line axis
  nodes.push({ tag: "line", attrs: { x1: 32, y1: 112, x2: 488, y2: 112, stroke: "var(--svg-axis)", "stroke-width": 1.8 } });

  // Whiskers
  nodes.push({ tag: "line", attrs: { x1: X(min), y1: 68, x2: X(q1), y2: 68, stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 } });
  nodes.push({ tag: "line", attrs: { x1: X(q3), y1: 68, x2: X(max), y2: 68, stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 } });
  nodes.push({ tag: "line", attrs: { x1: X(min), y1: 54, x2: X(min), y2: 82, stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 } });
  nodes.push({ tag: "line", attrs: { x1: X(max), y1: 54, x2: X(max), y2: 82, stroke: "var(--svg-curve-primary)", "stroke-width": 2.4 } });

  // Box Q1..Q3
  nodes.push({
    tag: "rect",
    attrs: {
      x: X(q1),
      y: 48,
      width: Math.max(4, r1(X(q3) - X(q1))),
      height: 40,
      rx: 2,
      fill: "var(--svg-curve-primary)",
      "fill-opacity": 0.16,
      stroke: "var(--svg-curve-primary)",
      "stroke-width": 2.4
    }
  });
  // Median line
  nodes.push({ tag: "line", attrs: { x1: X(median), y1: 48, x2: X(median), y2: 88, stroke: "var(--svg-curve-secondary)", "stroke-width": 3.2 } });

  // Outliers
  for (const o of outliers) {
    nodes.push({ tag: "circle", attrs: { cx: X(o), cy: 68, r: 4.5, fill: "var(--svg-error)", stroke: "var(--bg-card)", "stroke-width": 1.2 } });
  }

  return {
    viewBox: "0 0 520 148",
    ariaLabel: `${title}: min ${min}, Q1 ${q1}, median ${median}, Q3 ${q3}, max ${max}${outliers.length ? `, outliers ${outliers.join(", ")}` : ""}`,
    nodes
  };
}

const minus = (v: number) => String(v).replace("-", "−");

/** "13 has 1 dot, 18 has 3 dots": the plot in words, for students who cannot see it. */
function dotsInWords(vals: readonly number[]): string {
  const counts = new Map<number, number>();
  for (const v of [...vals].sort((a, b) => a - b)) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts].map(([v, n]) => `${minus(v)} has ${n} dot${n === 1 ? "" : "s"}`).join(", ");
}

const pointsInWords = (pts: ReadonlyArray<{ x: number; y: number }>) => pts.map((p) => `(${minus(p.x)}, ${minus(p.y)})`).join(", ");

function renderDotPlot(data: Record<string, unknown>): CustomVisual {
  const seriesA = numArr(data.values ?? data.seriesA);
  const seriesB = numArr(data.seriesB);
  const labelA = str(data.labelA, seriesB.length ? "Set A" : "Data");
  const labelB = str(data.labelB, "Set B");
  const all = [...seriesA, ...seriesB];
  const lo = all.length ? Math.floor(Math.min(...all)) : 0;
  const hi = all.length ? Math.ceil(Math.max(...all)) : 10;
  const span = Math.max(1, hi - lo);
  const X = (v: number) => r1(46 + ((v - lo) / span) * 432);

  const maxStack = (vals: number[]): number => {
    const counts = new Map<number, number>();
    let best = 1;
    for (const v of vals) {
      const next = (counts.get(v) ?? 0) + 1;
      counts.set(v, next);
      if (next > best) best = next;
    }
    return best;
  };

  const drawRow = (vals: number[], baseY: number, tone: string, label: string, topY: number): SvgNode[] => {
    const counts = new Map<number, number>();
    const rowNodes: SvgNode[] = [
      { tag: "text", attrs: { x: 46, y: topY, "text-anchor": "start", "font-size": 11, "font-weight": 700, fill: tone }, text: label },
      { tag: "line", attrs: { x1: 36, y1: baseY, x2: 490, y2: baseY, stroke: "var(--svg-axis)", "stroke-width": 1.6 } }
    ];
    for (const v of vals) {
      const idx = counts.get(v) ?? 0;
      counts.set(v, idx + 1);
      rowNodes.push({
        tag: "circle",
        attrs: { cx: X(v), cy: baseY - 10 - idx * 11, r: 4.2, fill: tone, stroke: "var(--bg-card)", "stroke-width": 0.9 }
      });
    }
    const step = niceStep(span, 10);
    const startTick = Math.ceil(lo / step) * step;
    for (let v = startTick; v <= hi + 1e-9; v += step) {
      rowNodes.push({ tag: "line", attrs: { x1: X(v), y1: baseY - 4, x2: X(v), y2: baseY + 4, stroke: "var(--svg-axis)", "stroke-width": 1.1 } });
      rowNodes.push({ tag: "text", attrs: { x: X(v), y: baseY + 17, "text-anchor": "middle", "font-size": 10, fill: "var(--text-muted)" }, text: String(Math.round(v * 100) / 100) });
    }
    return rowNodes;
  };

  if (seriesB.length > 0) {
    const hA = Math.max(52, maxStack(seriesA) * 11 + 26);
    const hB = Math.max(52, maxStack(seriesB) * 11 + 26);
    const baseA = 20 + hA;
    const baseB = baseA + 34 + hB;
    const nodes = [
      ...drawRow(seriesA, baseA, "var(--svg-curve-primary)", labelA, 18),
      ...drawRow(seriesB, baseB, "var(--svg-curve-secondary)", labelB, baseA + 34)
    ];
    return {
      viewBox: `0 0 520 ${baseB + 28}`,
      ariaLabel: `Two dot plots. ${labelA}: ${dotsInWords(seriesA)}. ${labelB}: ${dotsInWords(seriesB)}.`,
      nodes
    };
  }

  const hA = Math.max(58, maxStack(seriesA) * 11 + 28);
  const baseA = 20 + hA;
  return {
    viewBox: `0 0 520 ${baseA + 28}`,
    ariaLabel: `Dot plot. ${labelA}: ${dotsInWords(seriesA)}.`,
    nodes: drawRow(seriesA, baseA, "var(--svg-curve-primary)", labelA, 18)
  };
}

function renderScatterResidual(data: Record<string, unknown>): CustomVisual {
  const rawPts = Array.isArray(data.points) ? (data.points as Array<{ x: number; y: number }>) : [];
  const pts = rawPts.filter((p) => typeof p?.x === "number" && typeof p?.y === "number");
  const mode = str(data.mode, "scatter"); // "scatter" | "residual" | "both"
  const slope = typeof data.slope === "number" ? data.slope : null;
  const intercept = typeof data.intercept === "number" ? data.intercept : null;
  const caption = str(data.caption, mode === "residual" ? "Residual Plot" : "Scatter Plot");

  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const xMin = xs.length ? Math.floor(Math.min(...xs) - 1) : 0;
  const xMax = xs.length ? Math.ceil(Math.max(...xs) + 1) : 10;
  const xSpan = Math.max(1, xMax - xMin);
  const xStep = niceStep(xSpan, 7);

  if (mode === "residual") {
    const maxAbs = Math.max(2, Math.ceil(Math.max(...ys.map((y) => Math.abs(y))) * 1.15));
    const plotL = 56;
    const plotR = 476;
    const plotT = 30;
    const plotB = 158;
    const X = (x: number) => r1(plotL + ((x - xMin) / xSpan) * (plotR - plotL));
    const Y = (y: number) => r1((plotT + plotB) / 2 - (y / maxAbs) * ((plotB - plotT) / 2 - 8));
    const nodes: SvgNode[] = [
      { tag: "text", attrs: { x: 266, y: 18, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: caption },
      { tag: "rect", attrs: { x: plotL, y: plotT, width: plotR - plotL, height: plotB - plotT, fill: "var(--bg-card)", stroke: "var(--svg-grid)", "stroke-width": 1 } }
    ];
    // X gridlines + bottom ticks
    for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax + 1e-9; v += xStep) {
      const xv = X(v);
      nodes.push({ tag: "line", attrs: { x1: xv, y1: plotT, x2: xv, y2: plotB, stroke: "var(--svg-grid)", "stroke-width": 1 } });
      nodes.push({ tag: "text", attrs: { x: xv, y: plotB + 15, "text-anchor": "middle", "font-size": 10, fill: "var(--text-muted)" }, text: String(Math.round(v * 100) / 100) });
    }
    // Y reference labels (+maxAbs, 0, -maxAbs)
    for (const rv of [-maxAbs, 0, maxAbs]) {
      const yv = Y(rv);
      if (rv !== 0) nodes.push({ tag: "line", attrs: { x1: plotL, y1: yv, x2: plotR, y2: yv, stroke: "var(--svg-grid)", "stroke-width": 1 } });
      nodes.push({ tag: "text", attrs: { x: plotL - 8, y: yv + 3.5, "text-anchor": "end", "font-size": 10, fill: "var(--text-muted)" }, text: rv > 0 ? `+${rv}` : String(rv) });
    }
    // Zero residual reference line
    nodes.push({ tag: "line", attrs: { x1: plotL, y1: Y(0), x2: plotR, y2: Y(0), stroke: "var(--svg-axis)", "stroke-width": 1.8, "stroke-dasharray": "5 3" } });
    nodes.push({ tag: "text", attrs: { x: 18, y: (plotT + plotB) / 2 + 4, "text-anchor": "middle", "font-size": 11, "font-style": "italic", fill: "var(--text-muted)" }, text: "e" });
    nodes.push({ tag: "text", attrs: { x: plotR + 12, y: plotB + 15, "text-anchor": "start", "font-size": 11, "font-style": "italic", fill: "var(--text-muted)" }, text: "x" });

    for (const p of pts) {
      nodes.push({ tag: "line", attrs: { x1: X(p.x), y1: Y(0), x2: X(p.x), y2: Y(p.y), stroke: "var(--svg-error)", "stroke-width": 1.6, "stroke-dasharray": "2 2" } });
      nodes.push({ tag: "circle", attrs: { cx: X(p.x), cy: Y(p.y), r: 4.5, fill: "var(--svg-curve-primary)", stroke: "var(--bg-card)", "stroke-width": 1.2 } });
    }
    return { viewBox: "0 0 510 186", ariaLabel: `${caption}. Points: ${pointsInWords(pts)}. A dashed line marks zero.`, nodes };
  }

  const yMin = ys.length ? Math.floor(Math.min(...ys) - 2) : 0;
  const yMax = ys.length ? Math.ceil(Math.max(...ys) + 2) : 10;
  const ySpan = Math.max(1, yMax - yMin);
  const yStep = niceStep(ySpan, 5);
  const plotL = 56;
  const plotR = 476;
  const plotT = 30;
  const plotB = 166;
  const X = (x: number) => r1(plotL + ((x - xMin) / xSpan) * (plotR - plotL));
  const Y = (y: number) => r1(plotB - ((y - yMin) / ySpan) * (plotB - plotT));

  const nodes: SvgNode[] = [
    { tag: "text", attrs: { x: 266, y: 18, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: caption },
    { tag: "rect", attrs: { x: plotL, y: plotT, width: plotR - plotL, height: plotB - plotT, fill: "var(--bg-card)", stroke: "var(--svg-grid)", "stroke-width": 1 } }
  ];

  // Gridlines + tick numbers
  for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax + 1e-9; v += xStep) {
    const xv = X(v);
    nodes.push({ tag: "line", attrs: { x1: xv, y1: plotT, x2: xv, y2: plotB, stroke: "var(--svg-grid)", "stroke-width": 1 } });
    nodes.push({ tag: "text", attrs: { x: xv, y: plotB + 15, "text-anchor": "middle", "font-size": 10, fill: "var(--text-muted)" }, text: String(Math.round(v * 100) / 100) });
  }
  for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax + 1e-9; v += yStep) {
    const yv = Y(v);
    nodes.push({ tag: "line", attrs: { x1: plotL, y1: yv, x2: plotR, y2: yv, stroke: "var(--svg-grid)", "stroke-width": 1 } });
    nodes.push({ tag: "text", attrs: { x: plotL - 8, y: yv + 3.5, "text-anchor": "end", "font-size": 10, fill: "var(--text-muted)" }, text: String(Math.round(v * 100) / 100) });
  }

  // Axes & axis labels
  nodes.push({ tag: "line", attrs: { x1: plotL, y1: plotB, x2: plotR, y2: plotB, stroke: "var(--svg-axis)", "stroke-width": 1.8 } });
  nodes.push({ tag: "line", attrs: { x1: plotL, y1: plotT, x2: plotL, y2: plotB, stroke: "var(--svg-axis)", "stroke-width": 1.8 } });
  nodes.push({ tag: "text", attrs: { x: plotR + 12, y: plotB + 15, "text-anchor": "start", "font-size": 11, "font-style": "italic", fill: "var(--text-muted)" }, text: "x" });
  nodes.push({ tag: "text", attrs: { x: 18, y: (plotT + plotB) / 2 + 4, "text-anchor": "middle", "font-size": 11, "font-style": "italic", fill: "var(--text-muted)" }, text: "y" });

  // Trend line mathematically clipped to the plot box
  if (slope !== null && intercept !== null) {
    const clipped = clipLineToBox(xMin, slope * xMin + intercept, xMax, slope * xMax + intercept, xMin, xMax, yMin, yMax);
    if (clipped) {
      nodes.push({
        tag: "line",
        attrs: { x1: X(clipped[0]), y1: Y(clipped[1]), x2: X(clipped[2]), y2: Y(clipped[3]), stroke: "var(--svg-curve-secondary)", "stroke-width": 2.4 }
      });
    }
  }

  for (const p of pts) {
    if (slope !== null && intercept !== null && mode === "both") {
      const yHat = slope * p.x + intercept;
      const yClamped = Math.max(yMin, Math.min(yMax, yHat));
      nodes.push({ tag: "line", attrs: { x1: X(p.x), y1: Y(p.y), x2: X(p.x), y2: Y(yClamped), stroke: "var(--svg-error)", "stroke-width": 1.6, "stroke-dasharray": "3 2" } });
    }
    nodes.push({ tag: "circle", attrs: { cx: X(p.x), cy: Y(p.y), r: 4.5, fill: "var(--svg-curve-primary)", stroke: "var(--bg-card)", "stroke-width": 1.2 } });
  }

  return { viewBox: "0 0 510 194", ariaLabel: `${caption}. Points: ${pointsInWords(pts)}.${slope !== null && intercept !== null ? ` A straight line ${slope > 0 ? "rises" : slope < 0 ? "falls" : "runs level"} from left to right through the points.${mode === "both" ? " A dashed segment joins each point to the line." : ""}` : ""}`, nodes };
}

export const visuals: Record<string, CustomVisualRenderer> = {
  "algebra-box-plot": renderBoxPlot,
  "algebra-dot-plot": renderDotPlot,
  "algebra-scatter-residual": renderScatterResidual,
  // Lesson pictures use the shared graph and shape tools.
  "lesson-graph": sat["sat-graph"]!,
  "lesson-shape": shape
};
