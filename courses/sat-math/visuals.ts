/**
 * SAT-specific declarative visuals (`05` §2). Each renderer maps validated-by-coercion `data` to a `CustomVisual`
 * (an `SvgNode` tree). Core renders it through a tag/attribute allowlist, so there are no event handlers, no
 * external links and no hex colors: paint is `tone` or `var(--svg-*)` / `var(--text-*)` / `var(--bg-card)`.
 * Pure and deterministic (no randomness), so the same output serves Study, Print and the workbench.
 *
 * Renderers: `sat-graph` (plain numbered graph for questions, readable at 390 px), `sat-desmos-sim`, `sat-angle-tri`, `sat-circle-geo`, `sat-solid-3d`, `sat-ref-card`, plus
 * `sat-stats-plot` (dot / box / histogram / scatter; core ships no stats renderer, so the SAT cartridge owns it).
 */
import type { CustomVisual, CustomVisualRenderer, SvgNode } from "@vdm/contracts";
import { shape } from "../../packages/core/visuals/shape.ts";
import { angleTri, circleGeo, solid3d } from "../../packages/core/visuals/plane-solid.ts";
import { MUTED, PAPER, r1, rad, num, str, arr, rec, tone, nums, line, dashed, circle, dot, TONE_FILL, text, frame, type Data } from "../../packages/core/visuals/svg-kit.ts";

/* ------------------------------ sat-ref-card ------------------------------ */
export const REF_TILES: ReadonlyArray<{ title: string; lines: string[] }> = [
  { title: "Circle", lines: ["A = πr²", "C = 2πr"] },
  { title: "Rectangle", lines: ["A = ℓw"] },
  { title: "Triangle", lines: ["A = ½bh"] },
  { title: "Pythagorean", lines: ["a² + b² = c²"] },
  { title: "30°-60°-90°", lines: ["sides x, x√3, 2x"] },
  { title: "45°-45°-90°", lines: ["sides s, s, s√2"] },
  { title: "Rectangular solid", lines: ["V = ℓwh"] },
  { title: "Cylinder", lines: ["V = πr²h"] },
  { title: "Sphere", lines: ["V = (4/3)πr³"] },
  { title: "Cone", lines: ["V = (1/3)πr²h"] },
  { title: "Pyramid", lines: ["V = (1/3)ℓwh"] },
  { title: "Facts", lines: ["360° in a circle", "2π radians = 360°", "180° in a triangle"] }
];
const refCard: CustomVisualRenderer = (d) => {
  const cols = 4;
  const tw = 156;
  const th = 82;
  const nodes: SvgNode[] = [text(320, 18, str(d.title, "Reference Sheet"), { weight: 700, size: 14 })];
  REF_TILES.forEach((t, i) => {
    const x = 6 + (i % cols) * (tw + 4);
    const y = 30 + Math.floor(i / cols) * (th + 4);
    nodes.push({ tag: "rect", tone: "grid", attrs: { x, y, width: tw, height: th, rx: 6, fill: PAPER, "stroke-width": 1.5 } });
    nodes.push(text(x + tw / 2, y + 22, t.title, { weight: 700, size: 12 }));
    t.lines.forEach((ln, j) => nodes.push(text(x + tw / 2, y + 44 + j * 16, ln, { size: 12 })));
  });
  return frame("0 0 640 296", "Digital SAT Math reference sheet: area, volume and special-triangle formulas", nodes);
};

/* ------------------------------ sat-desmos-sim ------------------------------ */
type Win = { x0: number; x1: number; y0: number; y1: number };
/** Samples a curve spec into polylines in data space (deterministic; no `eval`). */
function sampleCurve(c: Data, w: Win): Array<Array<[number, number]>> {
  const kind = str(c.kind);
  const out: Array<Array<[number, number]>> = [];
  const N = 120;
  const xs = Array.from({ length: N + 1 }, (_, i) => w.x0 + ((w.x1 - w.x0) * i) / N);
  if (kind === "line") {
    const m = num(c.m, 1);
    const b = num(c.b, 0);
    out.push([[w.x0, m * w.x0 + b], [w.x1, m * w.x1 + b]]);
  } else if (kind === "vline") {
    out.push([[num(c.x, 0), w.y0], [num(c.x, 0), w.y1]]);
  } else if (kind === "hline") {
    out.push([[w.x0, num(c.y, 0)], [w.x1, num(c.y, 0)]]);
  } else if (kind === "parabola") {
    const a = num(c.a, 1);
    const h = num(c.h, 0);
    const k = num(c.k, 0);
    out.push(xs.map((x): [number, number] => [x, a * (x - h) ** 2 + k]));
  } else if (kind === "abs") {
    out.push(xs.map((x): [number, number] => [x, num(c.a, 1) * Math.abs(x - num(c.h, 0)) + num(c.k, 0)]));
  } else if (kind === "circle") {
    const h = num(c.h, 0);
    const k = num(c.k, 0);
    const r = num(c.r, 1);
    out.push(Array.from({ length: 73 }, (_, i): [number, number] => [h + r * Math.cos(rad(i * 5)), k + r * Math.sin(rad(i * 5))]));
  } else if (kind === "exp") {
    out.push(xs.map((x): [number, number] => [x, num(c.a, 1) * num(c.b, 2) ** x + num(c.c, 0)]));
  } else if (kind === "cubic") {
    const z = nums(c.zeros);
    out.push(Array.from({ length: 481 }, (_, i) => w.x0 + ((w.x1 - w.x0) * i) / 480).map((x): [number, number] => [x, z.reduce((v, r) => v * (x - r), 1)]));
  } else if (kind === "poly") {
    out.push(arr(c.pts).map((p): [number, number] => [num(arr(p)[0], 0), num(arr(p)[1], 0)]));
  }
  return out;
}
/** The part of segment a→b inside the window (Liang–Barsky), or nothing when it never enters. */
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
function niceStep(span: number, targetTicks: number): number {
  const raw = Math.max(1e-6, span / Math.max(1, targetTicks));
  const pow = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / pow;
  const mult = norm <= 1.2 ? 1 : norm <= 2.5 ? 2 : norm <= 5.5 ? 5 : 10;
  return mult * pow;
}

const desmosSim: CustomVisualRenderer = (d) => {
  const wd = rec(d.window);
  const w: Win = { x0: num(arr(wd.x)[0], -10), x1: num(arr(wd.x)[1], 10), y0: num(arr(wd.y)[0], -6), y1: num(arr(wd.y)[1], 6) };
  const PX = 266;
  const PW = 408;
  const PY = 8;
  const PH = 304;
  const X = (x: number) => PX + ((x - w.x0) / (w.x1 - w.x0)) * PW;
  const Y = (y: number) => PY + PH - ((y - w.y0) / (w.y1 - w.y0)) * PH;
  const clipY = (y: number) => Math.max(PY, Math.min(PY + PH, Y(y)));
  const nodes: SvgNode[] = [];
  // Expression list panel.
  nodes.push({ tag: "rect", tone: "grid", attrs: { x: 4, y: 4, width: 254, height: 312, rx: 6, fill: PAPER, "stroke-width": 1.5 } });
  nodes.push({ tag: "rect", tone: "grid", attrs: { x: 4, y: 4, width: 254, height: 26, rx: 6, fill: "var(--svg-grid)", "fill-opacity": 0.28, "stroke-width": 1 } });
  nodes.push(text(16, 21, "Desmos · Expressions", { size: 11, anchor: "start", fill: MUTED, weight: 700 }));
  const lines = arr(d.lines).map(rec);
  const visibleLines = lines.slice(0, 6);
  visibleLines.forEach((ln, i) => {
    const rowTop = 30 + i * 44;
    const y = rowTop + 20;
    const t = tone(ln.tone, "primary");
    const isErr = ln.flag === "error";
    nodes.push(line(4, rowTop + 44, 258, rowTop + 44, "grid", { "stroke-width": 1 }));
    nodes.push(text(16, y + 3, String(i + 1), { size: 11, fill: MUTED, weight: 700 }));
    const body = str(ln.text);
    if (body) {
      nodes.push(dot(34, y - 1, isErr ? "error" : t, 5));
      nodes.push(text(46, y + 3, body.length > 26 ? `${body.slice(0, 25)}…` : body, { size: 13, anchor: "start", weight: 600 }));
    } else {
      nodes.push(text(34, y + 3, i === 0 ? "Expression appears here…" : "", { size: 11.5, anchor: "start", fill: MUTED, italic: true }));
    }
    if (isErr) {
      nodes.push(text(246, y + 4, "!", { size: 15, weight: 700, anchor: "end", fill: TONE_FILL.error }));
      const hint = str(ln.hint, "Can't graph — use x and y");
      nodes.push(text(46, y + 18, hint.length > 31 ? `${hint.slice(0, 30)}…` : hint, { size: 10.5, anchor: "start", fill: TONE_FILL.error, weight: 600 }));
    } else if (ln.hint !== undefined) {
      const hint = str(ln.hint);
      nodes.push(text(46, y + 18, hint.length > 31 ? `${hint.slice(0, 30)}…` : hint, { size: 10.5, anchor: "start", fill: MUTED }));
    }
  });
  // Graph pane.
  nodes.push({ tag: "rect", tone: "grid", attrs: { x: PX, y: PY, width: PW, height: PH, rx: 4, fill: PAPER, "stroke-width": 1.5 } });
  const gx = niceStep(w.x1 - w.x0, 8);
  const gy = niceStep(w.y1 - w.y0, 6);
  const lx = niceStep(w.x1 - w.x0, 5);
  const ly = niceStep(w.y1 - w.y0, 4);
  for (let x = Math.ceil(w.x0 / gx) * gx; x <= w.x1 + 1e-9; x += gx) {
    const rx = Math.round(x * 1e6) / 1e6;
    if (rx > w.x0 && rx < w.x1) nodes.push(line(X(rx), PY, X(rx), PY + PH, "grid", { "stroke-width": 1 }));
  }
  for (let y = Math.ceil(w.y0 / gy) * gy; y <= w.y1 + 1e-9; y += gy) {
    const ry = Math.round(y * 1e6) / 1e6;
    if (ry > w.y0 && ry < w.y1) nodes.push(line(PX, clipY(ry), PX + PW, clipY(ry), "grid", { "stroke-width": 1 }));
  }
  const hasXAxis = w.y0 <= 0 && w.y1 >= 0;
  const hasYAxis = w.x0 <= 0 && w.x1 >= 0;
  if (hasXAxis) nodes.push(line(PX, Y(0), PX + PW, Y(0), "axis", { "stroke-width": 2 }));
  if (hasYAxis) nodes.push(line(X(0), PY, X(0), PY + PH, "axis", { "stroke-width": 2 }));
  // Axis tick labels.
  const xLabelY = hasXAxis ? Math.min(PY + PH - 6, Math.max(PY + 16, Y(0) + 14)) : PY + PH - 6;
  const yLabelX = hasYAxis ? Math.max(PX + 24, Math.min(PX + PW - 8, X(0) - 6)) : PX + 24;
  for (let x = Math.ceil(w.x0 / lx) * lx; x <= w.x1 + 1e-9; x += lx) {
    const rx = Math.round(x * 1e6) / 1e6;
    if (rx === 0) continue;
    const sx = X(rx);
    if (sx < PX + 16 || sx > PX + PW - 16) continue;
    nodes.push(text(sx, xLabelY, String(rx), { size: 10.5, fill: MUTED }));
  }
  for (let y = Math.ceil(w.y0 / ly) * ly; y <= w.y1 + 1e-9; y += ly) {
    const ry = Math.round(y * 1e6) / 1e6;
    if (ry === 0) continue;
    const sy = clipY(ry);
    if (sy < PY + 14 || sy > PY + PH - 14) continue;
    nodes.push(text(yLabelX, sy + 3.5, String(ry), { size: 10.5, anchor: "end", fill: MUTED }));
  }
  if (hasXAxis) nodes.push(text(PX + PW - 10, Math.max(PY + 14, Y(0) - 6), "x", { size: 11.5, fill: MUTED, weight: 700, italic: true }));
  if (hasYAxis) nodes.push(text(Math.min(PX + PW - 14, X(0) + 10), PY + 14, "y", { size: 11.5, fill: MUTED, weight: 700, italic: true }));
  arr(d.curves).map(rec).forEach((c, ci) => {
    const t = tone(c.tone, ci % 2 === 0 ? "primary" : "secondary");
    for (const seg of sampleCurve(c, w)) {
      // Clip to the window by splitting where points leave it.
      let cur: string[] = [];
      const flush = () => {
        if (cur.length >= 2) nodes.push({ tag: "polyline", tone: t, attrs: { points: cur.join(" "), fill: "none", "stroke-width": 2.5, ...(c.dashed === true ? { "stroke-dasharray": "6,4" } : {}) } });
        cur = [];
      };
      // A straight line is two points, often both outside the window: trim it to the window's edges instead of dropping it.
      const pts = seg.length === 2 ? clipSegment(seg[0]!, seg[1]!, w) : seg;
      for (const [x, y] of pts) {
        if (y < w.y0 - 0.001 || y > w.y1 + 0.001 || x < w.x0 - 0.001 || x > w.x1 + 0.001) flush();
        else cur.push(`${r1(X(x))},${r1(Y(y))}`);
      }
      flush();
    }
  });
  for (const p of arr(d.points).map(rec)) {
    const px = num(p.x, 0);
    const py = num(p.y, 0);
    if (px < w.x0 || px > w.x1 || py < w.y0 || py > w.y1) continue;
    nodes.push(circle(X(px), clipY(py), 6, p.gray === true ? "axis" : "error", p.open === true ? PAPER : p.gray === true ? "var(--svg-grid)" : TONE_FILL.error));
    if (p.label !== undefined && str(p.label) !== "") {
      const lxPos = X(px) + 10 > PX + PW - 64 ? X(px) - 10 : X(px) + 10;
      const anchor = lxPos < X(px) ? "end" : "start";
      nodes.push(text(lxPos, Math.max(PY + 16, clipY(py) - 9), str(p.label), { size: 11.5, anchor, weight: 700 }));
    }
  }
  const readout = arr(d.readout).map((r) => str(r));
  if (readout.length) {
    const maxLen = Math.max(...readout.map((r) => r.length));
    const boxW = Math.min(200, Math.max(146, maxLen * 7.2 + 22));
    nodes.push({ tag: "rect", tone: "axis", attrs: { x: PX + 8, y: PY + 8, width: r1(boxW), height: 14 + readout.length * 17, rx: 6, fill: PAPER, "stroke-width": 1.4 } });
    readout.forEach((r, i) => nodes.push(text(PX + 17, PY + 26 + i * 17, r, { size: 11.5, anchor: "start", weight: i === 0 ? 700 : 500 })));
  }
  if (d.fractionToggle === true) {
    nodes.push({ tag: "rect", tone: "secondary", attrs: { x: PX + PW - 76, y: PY + 8, width: 68, height: 24, rx: 12, fill: PAPER, "stroke-width": 1.4 } });
    nodes.push(text(PX + PW - 42, PY + 24, "≈ ⇄ a/b", { size: 11.5, anchor: "middle", weight: 700, fill: TONE_FILL.secondary }));
  }
  return frame("0 0 680 320", str(d.ariaLabel, "Offline Desmos-style graphing viewport with an expression list"), nodes);
};

/* ------------------------------ sat-graph ------------------------------ */
/** The part of a polygon on one side of `y = mx + b`. */
function cutPolygon(pts: Array<[number, number]>, m: number, b: number, above: boolean): Array<[number, number]> {
  const gap = ([x, y]: [number, number]): number => (above ? 1 : -1) * (y - m * x - b);
  return pts.flatMap((p, i) => {
    const q = pts[(i + 1) % pts.length]!;
    const [g, h] = [gap(p), gap(q)];
    const t = g / (g - h);
    const cross: Array<[number, number]> = g * h < 0 ? [[p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]] : [];
    return g >= 0 ? [p, ...cross] : cross;
  });
}
/** Multiples of `step` from `lo` to `hi`. */
const marks = (lo: number, hi: number, step: number): number[] => {
  const s = step > 0 ? step : 1;
  const first = Math.ceil(lo / s - 1e-9);
  return Array.from({ length: Math.max(0, Math.min(200, Math.floor(hi / s + 1e-9) - first + 1)) }, (_, i) => Math.round((first + i) * s * 1e6) / 1e6);
};
/**
 * `window` [x0, x1, y0, y1]; `grid` and `numbers` are the [x, y] spacing of grid lines and printed numbers. `open` lists
 * open dots, and `labels` are [x, y, text, dx, dy, anchor?]: placed in graph units, then nudged in drawing units.
 */
const graph: CustomVisualRenderer = (d) => {
  const [x0 = -10, x1 = 10, y0 = -10, y1 = 10] = nums(d.window);
  const [gx = 1, gy = 1] = nums(d.grid);
  const [nx = 2, ny = 2] = nums(d.numbers);
  const w: Win = { x0, x1, y0, y1 };
  const X = (x: number): number => 44 + ((x - x0) / (x1 - x0 || 1)) * 336;
  const Y = (y: number): number => 296 - ((y - y0) / (y1 - y0 || 1)) * 274;
  const nodes: SvgNode[] = [];
  for (const x of marks(x0, x1, gx)) nodes.push(line(X(x), 22, X(x), 296, "grid", { "stroke-width": 1 }));
  for (const y of marks(y0, y1, gy)) nodes.push(line(44, Y(y), 380, Y(y), "grid", { "stroke-width": 1 }));
  const halves = arr(d.region).map(rec);
  if (halves.length) {
    const inside = halves.reduce<Array<[number, number]>>((pts, h) => cutPolygon(pts, num(h.m, 1), num(h.b, 0), h.side === "above"), [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
    if (inside.length >= 3) nodes.push({ tag: "polygon", attrs: { points: inside.map(([x, y]) => `${r1(X(x))},${r1(Y(y))}`).join(" "), fill: TONE_FILL.secondary, "fill-opacity": 0.22, stroke: "none" } });
  }
  const ax = Math.max(x0, Math.min(x1, 0));
  const ay = Math.max(y0, Math.min(y1, 0));
  nodes.push(line(44, Y(ay), 380, Y(ay)), line(X(ax), 22, X(ax), 296));
  const [xt, yt] = [str(d.xTitle), str(d.yTitle)];
  nodes.push(xt ? text(212, 336, xt) : text(390, Y(ay) - 8, "x", { italic: true }), yt ? text(50, 16, yt, { anchor: "start" }) : text(X(ax) + 12, 17, "y", { italic: true }));
  for (const c of arr(d.curves).map(rec)) {
    for (const seg of sampleCurve(c, w)) {
      let cur: string[] = [];
      const flush = (): void => {
        if (cur.length >= 2) nodes.push({ tag: "polyline", tone: tone(c.tone, "primary"), attrs: { points: cur.join(" "), fill: "none", "stroke-width": 2.5, ...(c.dashed === true ? { "stroke-dasharray": "7,5" } : {}) } });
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
  // Numbers sit on a pale patch so a curve behind them never hides a digit.
  const patch = (x: number, y: number, s: string): SvgNode => ({ tag: "rect", attrs: { x: r1(x), y: r1(y), width: s.length * 9 + 3, height: 15, fill: PAPER, "fill-opacity": 0.8 } });
  const show = (n: number): string => String(n).replace("-", "−");
  for (const x of marks(x0, x1, nx)) if (x !== 0 || x0 === 0) nodes.push(patch(X(x) - (show(x).length * 9 + 3) / 2, Y(ay) + 7, show(x)), text(X(x), Y(ay) + 19, show(x)));
  for (const y of marks(y0, y1, ny)) if (y !== 0) nodes.push(patch(X(ax) - 5 - (show(y).length * 9 + 3), Y(y) - 8, show(y)), text(X(ax) - 7, Y(y) + 4, show(y), { anchor: "end" }));
  for (const p of arr(d.points)) nodes.push(dot(X(num(arr(p)[0], 0)), Y(num(arr(p)[1], 0)), "primary", 4.5));
  for (const p of arr(d.open)) nodes.push(circle(X(num(arr(p)[0], 0)), Y(num(arr(p)[1], 0)), 4.5, "primary", PAPER));
  for (const l of arr(d.labels).map(arr)) {
    const anchor = l[5] === "start" || l[5] === "end" ? l[5] : "middle";
    nodes.push(text(X(num(l[0], 0)) + num(l[3], 0), Y(num(l[1], 0)) + num(l[4], 0), str(l[2]), { weight: 700, anchor }));
  }
  return frame(`0 0 400 ${xt ? 342 : 330}`, "Graph in the xy-plane", nodes);
};

/* ------------------------------ sat-stats-plot ------------------------------ */
export function fiveNumber(values: readonly number[]): [number, number, number, number, number] {
  const v = [...values].sort((a, b) => a - b);
  const med = (a: number[]) => (a.length % 2 ? a[(a.length - 1) / 2]! : (a[a.length / 2 - 1]! + a[a.length / 2]!) / 2);
  const half = Math.floor(v.length / 2);
  const lower = v.slice(0, half);
  const upper = v.slice(v.length - half);
  return [v[0] ?? 0, med(lower.length ? lower : v), med(v.length ? v : [0]), med(upper.length ? upper : v), v[v.length - 1] ?? 0];
}
const statsPlot: CustomVisualRenderer = (d) => {
  const kind = str(d.kind, "dot");
  const nodes: SvgNode[] = [];
  if (kind === "scatter") {
    const pts = arr(d.points).map((p) => [num(arr(p)[0], 0), num(arr(p)[1], 0)] as const);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.min(0, ...xs);
    const x1 = Math.max(1, ...xs) + 1;
    const y0 = Math.min(0, ...ys);
    const y1 = Math.max(1, ...ys) + 1;
    const X = (x: number) => 40 + ((x - x0) / (x1 - x0)) * 340;
    const Y = (y: number) => 260 - ((y - y0) / (y1 - y0)) * 230;
    nodes.push(line(40, 260, 380, 260, "axis"), line(40, 30, 40, 260, "axis"));
    const ln = d.line === undefined ? null : rec(d.line);
    if (ln) nodes.push(line(X(x0), Y(num(ln.m, 1) * x0 + num(ln.b, 0)), X(x1), Y(num(ln.m, 1) * x1 + num(ln.b, 0)), "secondary", { "stroke-width": 2.5 }));
    for (const [x, y] of pts) {
      if (ln && d.residuals === true) nodes.push(dashed(X(x), Y(y), X(x), Y(num(ln.m, 1) * x + num(ln.b, 0)), "error"));
      nodes.push(dot(X(x), Y(y), "primary", 4.5));
    }
    return frame("0 0 400 290", "Scatterplot with a line of best fit", nodes);
  }
  const title = str(d.title);
  if (kind === "boxes") {
    const [min, max] = [num(d.min, 0), num(d.max, 10)];
    const X = (x: number): number => 40 + ((x - min) / (max - min || 1)) * 335;
    nodes.push(line(30, 190, 385, 190));
    for (const v of marks(min, max, num(d.step, 10))) nodes.push(line(X(v), 20, X(v), 190, "grid", { "stroke-width": 1 }), line(X(v), 190, X(v), 196), text(X(v), 214, String(v)));
    arr(d.sets).slice(0, 2).map(rec).forEach((s, i) => {
      const [mn = 0, q1 = 0, md = 0, q3 = 0, mx = 0] = nums(s.five);
      const y = 38 + i * 76;
      nodes.push(text(14, y + 26, str(s.name), { weight: 700 }));
      nodes.push({ tag: "rect", tone: "primary", attrs: { x: r1(X(q1)), y, width: r1(X(q3) - X(q1)), height: 42, fill: TONE_FILL.primary, "fill-opacity": 0.15, "stroke-width": 2 } });
      nodes.push(line(X(md), y, X(md), y + 42, "primary", { "stroke-width": 3 }), line(X(mn), y + 21, X(q1), y + 21, "primary"), line(X(q3), y + 21, X(mx), y + 21, "primary"));
      nodes.push(line(X(mn), y + 8, X(mn), y + 34, "primary"), line(X(mx), y + 8, X(mx), y + 34, "primary"));
    });
    if (title) nodes.push(text(208, 236, title));
    return frame("0 0 400 244", "Two box plots on one number line", nodes);
  }
  const values = nums(d.values);
  const lo = num(d.min, Math.min(0, ...values));
  const hi = num(d.max, Math.max(1, ...values) + 1);
  const X = (x: number) => 30 + ((x - lo) / (hi - lo || 1)) * 340;
  // A titled dot plot is only as tall as its tallest column.
  const tallest = Math.max(1, ...values.map((v) => values.filter((u) => u === v).length));
  const axisY = kind === "hist" ? 250 : kind === "dot" && title ? 26 + 13 * tallest : 150;
  nodes.push(line(30, axisY, 370, axisY, "axis"));
  const step = Math.max(1, Math.round((hi - lo) / 10));
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) nodes.push(line(X(t), axisY, X(t), axisY + 6, "axis"), text(X(t), axisY + 20, String(t), { size: 11 }));
  if (kind === "box") {
    const [mn, q1, md, q3, mx] = fiveNumber(values);
    nodes.push({ tag: "rect", tone: "primary", attrs: { x: r1(X(q1)), y: 90, width: r1(X(q3) - X(q1)), height: 50, fill: TONE_FILL.primary, "fill-opacity": 0.15, "stroke-width": 2 } });
    nodes.push(line(X(md), 90, X(md), 140, "primary", { "stroke-width": 3 }), line(X(mn), 115, X(q1), 115, "primary"), line(X(q3), 115, X(mx), 115, "primary"));
    nodes.push(line(X(mn), 102, X(mn), 128, "primary"), line(X(mx), 102, X(mx), 128, "primary"));
    return frame("0 0 400 190", `Box plot: min ${mn}, Q1 ${q1}, median ${md}, Q3 ${q3}, max ${mx}`, nodes);
  }
  if (kind === "hist") {
    const bins = nums(d.bins);
    const width = (hi - lo) / Math.max(1, bins.length);
    const top = Math.max(1, ...bins);
    bins.forEach((c, i) => {
      const x = X(lo + i * width);
      const h = (c / top) * 190;
      nodes.push({ tag: "rect", tone: "primary", attrs: { x: r1(x), y: r1(axisY - h), width: r1(X(lo + (i + 1) * width) - x), height: r1(h), fill: TONE_FILL.primary, "fill-opacity": 0.25, "stroke-width": 1.5 } });
      nodes.push(text(x + (X(lo + (i + 1) * width) - x) / 2, axisY - h - 5, String(c), { size: 11 }));
    });
    return frame("0 0 400 280", "Histogram with equal-width bins", nodes);
  }
  const stack = new Map<number, number>();
  for (const v of values) {
    const k = stack.get(v) ?? 0;
    stack.set(v, k + 1);
    nodes.push(dot(X(v), axisY - 12 - k * 13, "primary", 5));
  }
  if (title) nodes.push(text(200, axisY + 44, title));
  return frame(`0 0 400 ${title ? axisY + 54 : 190}`, "Dot plot", nodes);
};

/** Any figure may carry its own description (`alt`) for screen readers. */
const described = (draw: CustomVisualRenderer): CustomVisualRenderer => (d) => ({ ...draw(d), ...(str(d.alt) ? { ariaLabel: str(d.alt) } : {}) });
/** Registered on the SAT `CourseModule.visuals`. */
export const visuals: Record<string, CustomVisualRenderer> = {
  "sat-graph": described(graph),
  "sat-desmos-sim": desmosSim,
  "sat-angle-tri": described(angleTri),
  "sat-circle-geo": described(circleGeo),
  "sat-solid-3d": described(solid3d),
  "sat-ref-card": refCard,
  "sat-stats-plot": described(statsPlot),
  "lesson-graph": described(graph),
  "lesson-shape": shape
};

/** Reused by the Micro-Labs so a lab stage and a lesson figure are the same drawing. */
export { desmosSim, statsPlot };
