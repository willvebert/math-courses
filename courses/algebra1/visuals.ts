/**
 * Algebra 1 declarative CSS-tokenized custom visuals (`SvgNode` trees rendered through
 * `packages/core/visuals/Visual.tsx` allowlists — zero hardcoded hex colors, print-safe).
 * Built-in `number-line`, `coord-plane`, and `table` specs handle Units 1–8 and U9.S3.
 */
import type { CustomVisual, CustomVisualRenderer, SvgNode } from "@vdm/contracts";

const num = (v: unknown, fallback = 0): number => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || fallback);
const numArr = (v: unknown): number[] => (Array.isArray(v) ? v.map((x) => Number(x)).filter((x) => Number.isFinite(x)) : []);
const str = (v: unknown, fallback = ""): string => (v === undefined || v === null ? fallback : String(v));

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
  const X = (v: number) => Math.round((40 + ((v - lo) / span) * 440) * 10) / 10;

  const step = span <= 14 ? 1 : span <= 30 ? 2 : span <= 60 ? 5 : 10;
  const nodes: SvgNode[] = [
    { tag: "text", attrs: { x: 260, y: 20, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: title },
    // Number line axis
    { tag: "line", attrs: { x1: 32, y1: 112, x2: 488, y2: 112, stroke: "var(--svg-axis)", "stroke-width": 1.8 } }
  ];

  const startTick = Math.ceil(lo / step) * step;
  for (let v = startTick; v <= hi; v += step) {
    const xv = X(v);
    nodes.push({ tag: "line", attrs: { x1: xv, y1: 107, x2: xv, y2: 117, stroke: "var(--svg-axis)", "stroke-width": 1.2 } });
    nodes.push({ tag: "text", attrs: { x: xv, y: 132, "text-anchor": "middle", "font-size": 10, fill: "var(--text-muted)" }, text: String(v) });
  }

  // Whiskers
  nodes.push({ tag: "line", attrs: { x1: X(min), y1: 68, x2: X(q1), y2: 68, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 } });
  nodes.push({ tag: "line", attrs: { x1: X(q3), y1: 68, x2: X(max), y2: 68, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 } });
  nodes.push({ tag: "line", attrs: { x1: X(min), y1: 54, x2: X(min), y2: 82, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 } });
  nodes.push({ tag: "line", attrs: { x1: X(max), y1: 54, x2: X(max), y2: 82, stroke: "var(--svg-curve-primary)", "stroke-width": 2.2 } });

  // Box Q1..Q3
  nodes.push({
    tag: "rect",
    attrs: {
      x: X(q1),
      y: 48,
      width: Math.max(4, X(q3) - X(q1)),
      height: 40,
      fill: "var(--svg-curve-primary)",
      "fill-opacity": 0.16,
      stroke: "var(--svg-curve-primary)",
      "stroke-width": 2.2
    }
  });
  // Median line
  nodes.push({ tag: "line", attrs: { x1: X(median), y1: 48, x2: X(median), y2: 88, stroke: "var(--svg-curve-secondary)", "stroke-width": 3 } });

  // Outliers
  for (const o of outliers) {
    nodes.push({ tag: "circle", attrs: { cx: X(o), cy: 68, r: 4.5, fill: "var(--svg-error)", stroke: "var(--svg-error)", "stroke-width": 1.5 } });
  }

  return {
    viewBox: "0 0 520 146",
    ariaLabel: `${title}: min ${min}, Q1 ${q1}, median ${median}, Q3 ${q3}, max ${max}${outliers.length ? `, outliers ${outliers.join(", ")}` : ""}`,
    nodes
  };
}

function renderDotPlot(data: Record<string, unknown>): CustomVisual {
  const seriesA = numArr(data.values ?? data.seriesA);
  const seriesB = numArr(data.seriesB);
  const labelA = str(data.labelA, seriesB.length ? "Set A" : "Data");
  const labelB = str(data.labelB, "Set B");
  const all = [...seriesA, ...seriesB];
  const lo = all.length ? Math.floor(Math.min(...all)) : 0;
  const hi = all.length ? Math.ceil(Math.max(...all)) : 10;
  const span = Math.max(1, hi - lo);
  const X = (v: number) => Math.round((46 + ((v - lo) / span) * 432) * 10) / 10;

  const drawRow = (vals: number[], baseY: number, tone: string, label: string): SvgNode[] => {
    const counts = new Map<number, number>();
    const rowNodes: SvgNode[] = [
      { tag: "text", attrs: { x: 46, y: baseY - 56, "text-anchor": "start", "font-size": 11, "font-weight": 700, fill: tone }, text: label },
      { tag: "line", attrs: { x1: 36, y1: baseY, x2: 490, y2: baseY, stroke: "var(--svg-axis)", "stroke-width": 1.6 } }
    ];
    for (const v of vals) {
      const idx = counts.get(v) ?? 0;
      counts.set(v, idx + 1);
      rowNodes.push({
        tag: "circle",
        attrs: { cx: X(v), cy: baseY - 10 - idx * 11, r: 4.2, fill: tone }
      });
    }
    const step = span <= 12 ? 1 : span <= 25 ? 2 : 5;
    for (let v = lo; v <= hi; v += step) {
      rowNodes.push({ tag: "line", attrs: { x1: X(v), y1: baseY - 4, x2: X(v), y2: baseY + 4, stroke: "var(--svg-axis)", "stroke-width": 1 } });
      rowNodes.push({ tag: "text", attrs: { x: X(v), y: baseY + 17, "text-anchor": "middle", "font-size": 10, fill: "var(--text-muted)" }, text: String(v) });
    }
    return rowNodes;
  };

  if (seriesB.length > 0) {
    const nodes = [
      ...drawRow(seriesA, 82, "var(--svg-curve-primary)", labelA),
      ...drawRow(seriesB, 174, "var(--svg-curve-secondary)", labelB)
    ];
    return {
      viewBox: "0 0 520 198",
      ariaLabel: `Paired dot plot comparing ${labelA} and ${labelB}`,
      nodes
    };
  }

  return {
    viewBox: "0 0 520 124",
    ariaLabel: `Dot plot of ${labelA} with ${seriesA.length} values`,
    nodes: drawRow(seriesA, 96, "var(--svg-curve-primary)", labelA)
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

  if (mode === "residual") {
    const maxAbs = Math.max(2, ...ys.map((y) => Math.abs(y)));
    const X = (x: number) => Math.round((56 + ((x - xMin) / xSpan) * 420) * 10) / 10;
    const Y = (y: number) => Math.round((95 - (y / (maxAbs * 1.15)) * 62) * 10) / 10;
    const nodes: SvgNode[] = [
      { tag: "text", attrs: { x: 266, y: 18, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: caption },
      { tag: "rect", attrs: { x: 56, y: 28, width: 420, height: 134, fill: "none", stroke: "var(--svg-grid)", "stroke-width": 1 } },
      // Zero residual reference line
      { tag: "line", attrs: { x1: 56, y1: Y(0), x2: 476, y2: Y(0), stroke: "var(--svg-axis)", "stroke-width": 1.8, "stroke-dasharray": "5 3" } },
      { tag: "text", attrs: { x: 48, y: Y(0) + 4, "text-anchor": "end", "font-size": 10, fill: "var(--text-muted)" }, text: "0" },
      { tag: "text", attrs: { x: 18, y: 96, "text-anchor": "middle", "font-size": 10, fill: "var(--text-muted)" }, text: "e" }
    ];
    for (const p of pts) {
      nodes.push({ tag: "line", attrs: { x1: X(p.x), y1: Y(0), x2: X(p.x), y2: Y(p.y), stroke: "var(--svg-error)", "stroke-width": 1.5, "stroke-dasharray": "2 2" } });
      nodes.push({ tag: "circle", attrs: { cx: X(p.x), cy: Y(p.y), r: 4.5, fill: "var(--svg-curve-primary)" } });
    }
    return { viewBox: "0 0 510 182", ariaLabel: `${caption} with ${pts.length} residual points`, nodes };
  }

  const yMin = ys.length ? Math.floor(Math.min(...ys) - 2) : 0;
  const yMax = ys.length ? Math.ceil(Math.max(...ys) + 2) : 10;
  const ySpan = Math.max(1, yMax - yMin);
  const X = (x: number) => Math.round((56 + ((x - xMin) / xSpan) * 420) * 10) / 10;
  const Y = (y: number) => Math.round((168 - ((y - yMin) / ySpan) * 136) * 10) / 10;

  const nodes: SvgNode[] = [
    { tag: "text", attrs: { x: 266, y: 18, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "var(--text-primary)" }, text: caption },
    { tag: "line", attrs: { x1: 56, y1: 168, x2: 476, y2: 168, stroke: "var(--svg-axis)", "stroke-width": 1.8 } },
    { tag: "line", attrs: { x1: 56, y1: 30, x2: 56, y2: 168, stroke: "var(--svg-axis)", "stroke-width": 1.8 } }
  ];

  if (slope !== null && intercept !== null) {
    const y1 = slope * xMin + intercept;
    const y2 = slope * xMax + intercept;
    nodes.push({
      tag: "line",
      attrs: { x1: X(xMin), y1: Y(y1), x2: X(xMax), y2: Y(y2), stroke: "var(--svg-curve-secondary)", "stroke-width": 2.2 }
    });
  }

  for (const p of pts) {
    if (slope !== null && intercept !== null && mode === "both") {
      const yHat = slope * p.x + intercept;
      nodes.push({ tag: "line", attrs: { x1: X(p.x), y1: Y(p.y), x2: X(p.x), y2: Y(yHat), stroke: "var(--svg-error)", "stroke-width": 1.5, "stroke-dasharray": "3 2" } });
    }
    nodes.push({ tag: "circle", attrs: { cx: X(p.x), cy: Y(p.y), r: 4.5, fill: "var(--svg-curve-primary)" } });
  }

  return { viewBox: "0 0 510 192", ariaLabel: `${caption} showing ${pts.length} data points`, nodes };
}

export const visuals: Record<string, CustomVisualRenderer> = {
  "algebra-box-plot": renderBoxPlot,
  "algebra-dot-plot": renderDotPlot,
  "algebra-scatter-residual": renderScatterResidual
};
