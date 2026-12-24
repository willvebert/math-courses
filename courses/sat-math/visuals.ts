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

type Tone = NonNullable<SvgNode["tone"]>;
type Data = Record<string, unknown>;

const TEXT = "var(--text-primary)";
const MUTED = "var(--text-muted)";
const PAPER = "var(--bg-card)";
const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;

/* ------------------------------ coercion helpers ------------------------------ */
const num = (v: unknown, d: number): number => (typeof v === "number" && Number.isFinite(v) ? v : d);
const str = (v: unknown, d = ""): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const rec = (v: unknown): Data => (v && typeof v === "object" && !Array.isArray(v) ? (v as Data) : {});
const tone = (v: unknown, d: Tone): Tone => (v === "axis" || v === "grid" || v === "primary" || v === "secondary" || v === "error" ? v : d);
const nums = (v: unknown): number[] => arr(v).filter((x): x is number => typeof x === "number" && Number.isFinite(x));

/* ------------------------------ node builders ------------------------------ */
const line = (x1: number, y1: number, x2: number, y2: number, t: Tone = "axis", extra: Record<string, string | number> = {}): SvgNode => ({
  tag: "line",
  tone: t,
  attrs: { x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), "stroke-width": 2, ...extra }
});
const dashed = (x1: number, y1: number, x2: number, y2: number, t: Tone = "axis"): SvgNode => line(x1, y1, x2, y2, t, { "stroke-dasharray": "5,4", "stroke-width": 1.5 });
const poly = (pts: ReadonlyArray<readonly [number, number]>, t: Tone = "axis", fill = "none", opacity = 0.18): SvgNode => ({
  tag: "polygon",
  tone: t,
  attrs: { points: pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" "), fill, "fill-opacity": fill === "none" ? 0 : opacity, "stroke-width": 2, "stroke-linejoin": "round" }
});
const path = (d: string, t: Tone = "axis", extra: Record<string, string | number> = {}): SvgNode => ({
  tag: "path",
  tone: t,
  attrs: { d, fill: "none", "stroke-width": 2, ...extra }
});
const circle = (cx: number, cy: number, r: number, t: Tone = "axis", fill = "none", extra: Record<string, string | number> = {}): SvgNode => ({
  tag: "circle",
  tone: t,
  attrs: { cx: r1(cx), cy: r1(cy), r, fill, "stroke-width": 2, ...extra }
});
const dot = (x: number, y: number, t: Tone = "primary", r = 5, open = false): SvgNode => circle(x, y, r, t, open ? PAPER : TONE_FILL[t]);
const TONE_FILL: Record<Tone, string> = {
  axis: "var(--svg-axis)",
  grid: "var(--svg-grid)",
  primary: "var(--svg-curve-primary)",
  secondary: "var(--svg-curve-secondary)",
  error: "var(--svg-error)"
};
const text = (x: number, y: number, s: string, o: { size?: number; anchor?: "start" | "middle" | "end"; fill?: string; weight?: number; italic?: boolean } = {}): SvgNode => ({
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
const frame = (viewBox: string, ariaLabel: string, nodes: SvgNode[]): CustomVisual => ({ viewBox, ariaLabel, nodes });
const NOT_TO_SCALE = (d: Data, y: number, x = 200): SvgNode[] => (d.notToScale === true ? [text(x, y, "Note: Figure not drawn to scale.", { size: 11, fill: MUTED, italic: true })] : []);

/** Square corner marking a right angle at `p`, along unit directions `a` and `b`. */
function rightBox(p: readonly [number, number], a: readonly [number, number], b: readonly [number, number], s = 12): SvgNode {
  const [px, py] = p;
  const corners = [[a[0], a[1]], [a[0] + b[0], a[1] + b[1]], [b[0], b[1]]] as const;
  return { tag: "polyline", tone: "axis", attrs: { points: corners.map(([x, y]) => `${r1(px + x * s)},${r1(py + y * s)}`).join(" "), fill: "none", "stroke-width": 1.5 } };
}
const unit = (a: readonly [number, number], b: readonly [number, number]): [number, number] => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
};
/** Tick marks across the middle of segment a→b. */
function ticks(a: readonly [number, number], b: readonly [number, number], n: number): SvgNode[] {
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

/* ------------------------------ sat-angle-tri ------------------------------ */
const angleTri: CustomVisualRenderer = (d) => {
  const kind = str(d.kind, "triangle");
  const L = rec(d.labels);
  const nodes: SvgNode[] = [];
  if (kind === "parallel") {
    const y1 = 90;
    const y2 = 210;
    nodes.push(line(40, y1, 360, y1, "primary"), line(40, y2, 360, y2, "primary"));
    for (const y of [y1, y2]) nodes.push(path(`M 62 ${y - 7} L 72 ${y} L 62 ${y + 7}`, "primary", { "stroke-width": 1.8 }));
    nodes.push(line(130, 40, 270, 260, "secondary"));
    const ux = 161.8;
    const lx = 238.2;
    // Each label is anchored on the side away from the slanted line, so long labels grow outward.
    if (L.a !== undefined) nodes.push(text(ux - 26, y1 - 10, str(L.a), { weight: 700, anchor: "end" }));
    if (L.c !== undefined) nodes.push(text(ux + 28, y1 + 26, str(L.c), { weight: 700, anchor: "start" }));
    if (L.d !== undefined) nodes.push(text(lx - 28, y2 - 10, str(L.d), { weight: 700, anchor: "end" }));
    if (L.b !== undefined) nodes.push(text(lx + 28, y2 + 26, str(L.b), { weight: 700, anchor: "start" }));
    arr(d.lines).slice(0, 2).forEach((n, i) => nodes.push(text(376, (i ? y2 : y1) + 5, str(n), { italic: true })));
    nodes.push(...NOT_TO_SCALE(d, 288));
    return frame("0 0 400 300", "Two parallel lines cut by a transversal", nodes);
  }
  if (kind === "linear") {
    nodes.push(line(40, 200, 360, 200, "primary"), line(200, 200, 275, 60, "primary"), dot(200, 200, "primary", 3.5));
    if (L.wide !== undefined) nodes.push(text(182, 184, str(L.wide), { weight: 700, anchor: "end" }));
    if (L.narrow !== undefined) nodes.push(text(236, 184, str(L.narrow), { weight: 700, anchor: "start" }));
    nodes.push(...NOT_TO_SCALE(d, 240));
    return frame("0 0 400 250", "Two angles that form a linear pair", nodes);
  }
  if (kind === "pair") {
    let x = 46;
    const names = [["A", "B", "C"], ["D", "E", "F"]] as const;
    names.forEach(([a, b, c], i) => {
      const s = num(d.bigger, 1) === i + 1 ? 1 : 0.62;
      const [p0, p1, p2] = [[x, 215], [x + 150 * s, 215], [x + 45 * s, 215 - 130 * s]] as Array<[number, number]>;
      nodes.push(poly([p0!, p1!, p2!], "primary", TONE_FILL.primary, 0.08));
      nodes.push(text(p0![0] - 12, 231, a, { weight: 700 }), text(p1![0] + 12, 231, b, { weight: 700 }), text(p2![0], p2![1] - 9, c, { weight: 700 }));
      if (L[a + b] !== undefined) nodes.push(text((p0![0] + p1![0]) / 2, 237, str(L[a + b]), { weight: 700 }));
      if (L[a + c] !== undefined) nodes.push(text((p0![0] + p2![0]) / 2 - 10, (p0![1] + p2![1]) / 2, str(L[a + c]), { weight: 700, anchor: "end" }));
      x += 150 * s + 74;
    });
    nodes.push(...NOT_TO_SCALE(d, 270));
    return frame("0 0 400 280", "Two similar triangles", nodes);
  }
  if (kind === "trapezoid") {
    const [A, B, C, D] = [[50, 220], [120, 80], [280, 80], [350, 220]] as Array<[number, number]>;
    nodes.push(poly([A!, B!, C!, D!], "primary", TONE_FILL.primary, 0.08), ...ticks(A!, B!, 1), ...ticks(C!, D!, 1));
    for (const [n, p, dx, dy] of [["A", A, -12, 16], ["B", B, -10, -8], ["C", C, 10, -8], ["D", D, 12, 16]] as Array<[string, [number, number], number, number]>) nodes.push(text(p[0] + dx, p[1] + dy, n, { weight: 700 }));
    if (L.top !== undefined) nodes.push(text(200, 70, str(L.top), { weight: 700 }));
    if (L.bottom !== undefined) nodes.push(text(200, 242, str(L.bottom), { weight: 700 }));
    nodes.push(...NOT_TO_SCALE(d, 278));
    return frame("0 0 400 290", "Trapezoid with two equal sides", nodes);
  }
  if (kind === "inscribed") {
    const n = Math.max(3, Math.min(8, Math.round(num(d.sides, 5))));
    const cx = 200;
    const cy = 150;
    const R = 110;
    nodes.push(circle(cx, cy, R, "grid"));
    const pts = Array.from({ length: n }, (_, i): [number, number] => [cx + R * Math.cos(rad(90 + (360 * i) / n)), cy - R * Math.sin(rad(90 + (360 * i) / n))]);
    nodes.push(poly(pts, "primary", TONE_FILL.primary, 0.1));
    pts.forEach((p, i) => nodes.push(dot(p[0], p[1], "primary", 3.5)));
    if (L.center !== undefined) nodes.push(dot(cx, cy, "axis", 3), text(cx + 12, cy - 6, str(L.center), { size: 12 }));
    nodes.push(...NOT_TO_SCALE(d, 292));
    return frame("0 0 400 300", `Polygon with ${n} sides inscribed in a circle`, nodes);
  }
  const right = kind === "altitude" || d.rightAt !== undefined;
  const P: Record<string, [number, number]> = right ? { A: [60, 230], B: [d.equalLegs === true ? 240 : 340, 230], C: [60, 50] } : { A: [60, 230], B: [340, 230], C: [150, 50] };
  const names = rec(d.vertices);
  nodes.push(poly([P.A!, P.B!, P.C!], "primary", TONE_FILL.primary, 0.08));
  const side = rec(d.sides);
  const tk = rec(d.ticks);
  const segs: Array<[string, string, string]> = [["AB", "A", "B"], ["BC", "B", "C"], ["CA", "C", "A"]];
  for (const [id, a, b] of segs) {
    const pa = P[a]!;
    const pb = P[b]!;
    nodes.push(...ticks(pa, pb, Math.max(0, Math.min(3, Math.round(num(tk[id], 0))))));
    if (side[id] !== undefined) {
      const mx = (pa[0] + pb[0]) / 2;
      const my = (pa[1] + pb[1]) / 2;
      const at = id === "AB" ? [mx, my + 22, "middle"] as const : id === "CA" ? [mx - 10, my, "end"] as const : [mx + 12, my - 6, "start"] as const;
      nodes.push(text(at[0], at[1], str(side[id]), { weight: 700, size: 13, anchor: at[2] }));
    }
  }
  const labelAt: Record<string, [number, number]> = { A: [P.A![0] - 14, P.A![1] + 16], B: [P.B![0] + 14, P.B![1] + 16], C: [P.C![0] - (right ? 14 : 0), P.C![1] - 10] };
  if (d.hideNames !== true) for (const k of ["A", "B", "C"]) nodes.push(text(labelAt[k]![0], labelAt[k]![1], str(names[k], k), { size: 13, weight: 700 }));
  const angles = rec(d.angles);
  for (const [k, b, c] of [["A", "B", "C"], ["B", "A", "C"], ["C", "A", "B"]] as const) {
    if (angles[k] === undefined) continue;
    // Inside the corner, on the line that halves the angle, far enough in to clear both sides.
    const [u, v] = [unit(P[k]!, P[b]!), unit(P[k]!, P[c]!)];
    const mid = unit([0, 0], [u[0] + v[0], u[1] + v[1]]);
    const half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2;
    const far = Math.max(40, Math.min(90, 20 / Math.sin(half) + 5));
    nodes.push(text(P[k]![0] + mid[0] * far, P[k]![1] + mid[1] * far + 5, str(angles[k]), { weight: 700 }));
  }
  const ra = str(d.rightAt, right ? "A" : "");
  if (ra === "A") nodes.push(rightBox(P.A!, unit(P.A!, P.B!), unit(P.A!, P.C!)));
  if (ra === "B") nodes.push(rightBox(P.B!, unit(P.B!, P.A!), unit(P.B!, P.C!)));
  if (ra === "C") nodes.push(rightBox(P.C!, unit(P.C!, P.A!), unit(P.C!, P.B!)));
  if (kind === "altitude") {
    // Foot of the altitude from A onto hypotenuse BC.
    const [bx, by] = P.B!;
    const [cx2, cy2] = P.C!;
    const dx = cx2 - bx;
    const dy = cy2 - by;
    const t = ((P.A![0] - bx) * dx + (P.A![1] - by) * dy) / (dx * dx + dy * dy);
    const F: [number, number] = [bx + t * dx, by + t * dy];
    nodes.push(dashed(P.A![0], P.A![1], F[0], F[1], "secondary"), dot(F[0], F[1], "secondary", 3.5));
    nodes.push(rightBox(F, unit(F, P.A!), unit(F, P.B!), 10));
    const [ox, oy] = unit(P.A!, F);
    if (d.foot !== undefined) nodes.push(text(F[0] + ox * 18, F[1] + oy * 18 + 5, str(d.foot), { weight: 700 }));
    if (L.p !== undefined) nodes.push(text((P.C![0] + F[0]) / 2 + 8, (P.C![1] + F[1]) / 2 - 6, str(L.p), { weight: 700, anchor: "start" }));
    if (L.q !== undefined) nodes.push(text((F[0] + P.B![0]) / 2 + 12, (F[1] + P.B![1]) / 2 - 6, str(L.q), { weight: 700, anchor: "start" }));
    if (L.h !== undefined) nodes.push(text((P.A![0] + F[0]) / 2 + 12, (P.A![1] + F[1]) / 2 + 14, str(L.h), { weight: 700, fill: TONE_FILL.secondary }));
  }
  nodes.push(...NOT_TO_SCALE(d, 292));
  return frame("0 0 400 300", right ? "Right triangle" : "Triangle with marked sides", nodes);
};

/* ------------------------------ sat-circle-geo ------------------------------ */
const circleGeo: CustomVisualRenderer = (d) => {
  const kind = str(d.kind, "angles");
  const L = rec(d.labels);
  const cx = 200;
  const cy = 150;
  const R = 110;
  const P = (a: number, r = R): [number, number] => [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))];
  const nodes: SvgNode[] = [];
  if (kind === "grid") {
    const h = num(d.h, 2);
    const k = num(d.k, 1);
    const r = Math.max(0.5, num(d.r, 3));
    const lo = Math.min(h - r, -1) - 1;
    const hi = Math.max(h + r, 1) + 1;
    const vlo = Math.min(k - r, -1) - 1;
    const vhi = Math.max(k + r, 1) + 1;
    const sx = 360 / (hi - lo);
    const sy = 260 / (vhi - vlo);
    const s = Math.min(sx, sy);
    const X = (x: number) => 20 + (x - lo) * s;
    const Y = (y: number) => 280 - (y - vlo) * s;
    for (let gx = Math.ceil(lo); gx <= hi; gx++) nodes.push(line(X(gx), Y(vlo), X(gx), Y(vhi), "grid", { "stroke-width": 1 }));
    for (let gy = Math.ceil(vlo); gy <= vhi; gy++) nodes.push(line(X(lo), Y(gy), X(hi), Y(gy), "grid", { "stroke-width": 1 }));
    nodes.push(line(X(lo), Y(0), X(hi), Y(0), "axis"), line(X(0), Y(vlo), X(0), Y(vhi), "axis"));
    nodes.push(circle(X(h), Y(k), r * s, "primary"));
    nodes.push(dot(X(h), Y(k), "axis", 3.5));
    if (d.extrema !== false) {
      nodes.push(dot(X(h), Y(k + r), "secondary", 4.5), dot(X(h), Y(k - r), "secondary", 4.5));
      nodes.push(dashed(X(h), Y(k + r), X(h), Y(k - r), "secondary"));
      if (L.top !== undefined) nodes.push(text(X(h) + 10, Y(k + r) - 8, str(L.top), { size: 11, anchor: "start" }));
      if (L.bottom !== undefined) nodes.push(text(X(h) + 10, Y(k - r) + 16, str(L.bottom), { size: 11, anchor: "start" }));
    }
    return frame("0 0 400 300", "Circle on a coordinate grid", nodes);
  }
  if (kind === "inscribed-triangle") {
    nodes.push(circle(cx, cy, R, "primary"), poly([P(90), P(210), P(330)], "secondary", TONE_FILL.secondary, 0.1));
    return frame("0 0 400 300", "Equilateral triangle inscribed in a circle", nodes);
  }
  if (kind === "two-tangents") {
    // The circle's center is not drawn: finding the radii is the student's step.
    const [qx, qr, half] = [140, 90, 25];
    const px = qx + qr / Math.sin(rad(half));
    nodes.push(circle(qx, cy, qr, "primary"));
    for (const [s, name] of [[-1, "A"], [1, "B"]] as const) {
      const [tx, ty] = [qx + qr * Math.sin(rad(half)), cy + s * qr * Math.cos(rad(half))];
      const [ux, uy] = unit([px, cy], [tx, ty]);
      nodes.push(line(px - ux * 22, cy - uy * 22, tx + ux * 70, ty + uy * 70, "secondary"), dot(tx, ty, "secondary", 4), text(tx + 6, ty + (s < 0 ? -13 : 24), name, { weight: 700, anchor: "start" }));
    }
    nodes.push(dot(px, cy, "secondary", 4), text(px + 32, cy + 5, "P", { weight: 700 }));
    if (L.angle !== undefined) nodes.push(text(px - 62, cy + 5, str(L.angle), { weight: 700 }));
    return frame("0 0 400 300", "Two lines tangent to a circle from one point", [...nodes, ...NOT_TO_SCALE(d, 292)]);
  }
  nodes.push(circle(cx, cy, R, "primary"), dot(cx, cy, "axis", 3.5));
  if (L.center !== undefined) nodes.push(text(cx - 12, cy + 16, str(L.center), { size: 12 }));
  if (kind === "sector") {
    const th = Math.max(5, Math.min(355, num(d.angle, 70)));
    const a = P(0);
    const b = P(th);
    nodes.push(
      path(`M ${cx} ${cy} L ${r1(a[0])} ${r1(a[1])} A ${R} ${R} 0 ${th > 180 ? 1 : 0} 0 ${r1(b[0])} ${r1(b[1])} Z`, "secondary", { fill: d.arc === true ? "none" : TONE_FILL.secondary, "fill-opacity": 0.22 })
    );
    if (d.arc === true) nodes.push(path(`M ${r1(a[0])} ${r1(a[1])} A ${R} ${R} 0 ${th > 180 ? 1 : 0} 0 ${r1(b[0])} ${r1(b[1])}`, "secondary", { "stroke-width": 5 }));
    nodes.push(line(cx, cy, a[0], a[1], "axis"), line(cx, cy, b[0], b[1], "axis"));
    // A narrow angle needs its label farther out, where there is room between the two radii.
    const m = P(th / 2, th >= 120 ? 38 : Math.min(84, 20 / Math.sin(rad(th / 2)) + 8));
    nodes.push(text(m[0], m[1] + 4, str(L.angle, `${th}°`), { weight: 700, size: 13 }));
    if (L.radius !== undefined) {
      const rm = P(0, R / 2);
      nodes.push(text(rm[0], rm[1] + 20, str(L.radius), { size: 13, weight: 700 }));
    }
    return frame("0 0 400 300", `Circle with a shaded ${th}-degree sector`, nodes);
  }
  if (kind === "tangent") {
    const ta = num(d.at, 40);
    const T = P(ta);
    const [ux, uy] = [Math.cos(rad(ta)), -Math.sin(rad(ta))];
    const tx = -uy;
    const ty = ux;
    nodes.push(line(cx, cy, T[0], T[1], "axis"));
    nodes.push(line(T[0] - tx * 90, T[1] - ty * 90, T[0] + tx * 90, T[1] + ty * 90, "secondary"));
    nodes.push(rightBox(T, [-ux, -uy], [tx, ty], 11), dot(T[0], T[1], "secondary", 4));
    if (L.point !== undefined) nodes.push(text(T[0] + ux * 16, T[1] + uy * 16, str(L.point), { weight: 700 }));
    return frame("0 0 400 300", "Circle with a tangent line and perpendicular radius", nodes);
  }
  // angles: central angle with an inscribed angle on the same arc.
  const central = Math.max(20, Math.min(160, num(d.central, 80)));
  const a0 = 200;
  const A = P(a0);
  const B = P(a0 + central);
  const C = P(a0 + central / 2 + 180);
  nodes.push(line(cx, cy, A[0], A[1], "axis"), line(cx, cy, B[0], B[1], "axis"));
  nodes.push(line(C[0], C[1], A[0], A[1], "secondary"), line(C[0], C[1], B[0], B[1], "secondary"));
  nodes.push(path(`M ${r1(A[0])} ${r1(A[1])} A ${R} ${R} 0 0 0 ${r1(B[0])} ${r1(B[1])}`, "primary", { "stroke-width": 5 }));
  for (const p of [A, B, C]) nodes.push(dot(p[0], p[1], "primary", 4));
  if (d.names === true) {
    for (const [n, a] of [["A", a0], ["B", a0 + central], ["C", a0 + central / 2 + 180]] as const) nodes.push(text(P(a, R + 17)[0], P(a, R + 17)[1] + 5, n, { weight: 700 }));
    const o = P(a0 + central / 2 + 180, 17);
    nodes.push(text(o[0], o[1] + 5, "O", { weight: 700 }));
    return frame("0 0 400 300", "Circle with a central angle and an inscribed angle on the same arc", nodes);
  }
  const cm = P(a0 + central / 2, 36);
  nodes.push(text(cm[0], cm[1] + 4, str(L.central, `${central}°`), { size: 12, weight: 700 }));
  const im: [number, number] = [C[0] + (cx - C[0]) * 0.22, C[1] + (cy - C[1]) * 0.22];
  nodes.push(text(im[0], im[1] + 4, str(L.inscribed, "?"), { size: 12, weight: 700, fill: TONE_FILL.secondary }));
  return frame("0 0 400 300", "Circle with a central angle and an inscribed angle on the same arc", nodes);
};

/* ------------------------------ sat-solid-3d ------------------------------ */
const solid3d: CustomVisualRenderer = (d) => {
  const kind = str(d.solid, "prism");
  const L = rec(d.labels);
  const nodes: SvgNode[] = [];
  const lab = (k: string, x: number, y: number, anchor: "start" | "middle" | "end" = "middle") => (L[k] !== undefined ? [text(x, y, str(L[k]), { weight: 700, size: 13, anchor })] : []);
  if (kind === "prism") {
    const x0 = 90;
    const y0 = 110;
    const w = 170;
    const h = 120;
    const ox = 70;
    const oy = 45;
    // front face, top face, right face
    nodes.push(poly([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], "primary", TONE_FILL.primary, 0.06));
    nodes.push(poly([[x0, y0], [x0 + ox, y0 - oy], [x0 + w + ox, y0 - oy], [x0 + w, y0]], "primary", TONE_FILL.primary, 0.12));
    nodes.push(poly([[x0 + w, y0], [x0 + w + ox, y0 - oy], [x0 + w + ox, y0 + h - oy], [x0 + w, y0 + h]], "primary", TONE_FILL.primary, 0.18));
    nodes.push(dashed(x0, y0 + h, x0 + ox, y0 + h - oy), dashed(x0 + ox, y0 + h - oy, x0 + ox, y0 - oy), dashed(x0 + ox, y0 + h - oy, x0 + w + ox, y0 + h - oy));
    nodes.push(...lab("l", x0 + w / 2, y0 + h + 22), ...lab("h", x0 - 12, y0 + h / 2 + 4, "end"), ...lab("w", x0 + w + ox / 2 + 18, y0 - oy / 2 - 8, "start"));
    return frame("0 0 400 300", "Rectangular prism with dashed hidden edges", [...nodes, ...NOT_TO_SCALE(d, 290)]);
  }
  if (kind === "cylinder" || kind === "composite") {
    const cx = 200;
    const rx = 80;
    const ry = 22;
    const top = 80;
    const bot = 230;
    nodes.push(line(cx - rx, top, cx - rx, bot, "primary"), line(cx + rx, top, cx + rx, bot, "primary"));
    nodes.push(path(`M ${cx - rx} ${bot} A ${rx} ${ry} 0 0 0 ${cx + rx} ${bot}`, "primary"));
    nodes.push(path(`M ${cx - rx} ${bot} A ${rx} ${ry} 0 0 1 ${cx + rx} ${bot}`, "primary", { "stroke-dasharray": "5,4", "stroke-width": 1.5 }));
    if (kind === "cylinder") {
      nodes.push({ tag: "ellipse", tone: "primary", attrs: { cx, cy: top, rx, ry, fill: TONE_FILL.primary, "fill-opacity": 0.1, "stroke-width": 2 } });
      nodes.push(dashed(L.d !== undefined ? cx - rx : cx, top, cx + rx, top, "secondary"), ...lab("d", cx, top - ry - 8), dashed(cx + rx + 18, top, cx + rx + 18, bot, "secondary"));
      nodes.push(...lab("r", cx + rx / 2, top - 6), ...lab("h", cx + rx + 28, (top + bot) / 2 + 4, "start"));
    } else {
      nodes.push(path(`M ${cx - rx} ${top} A ${rx} ${rx} 0 0 1 ${cx + rx} ${top}`, "primary"));
      nodes.push(path(`M ${cx - rx} ${top} A ${rx} ${ry} 0 0 0 ${cx + rx} ${top}`, "primary", { "stroke-dasharray": "5,4", "stroke-width": 1.5 }));
      nodes.push(...lab("r", cx, top + 18), ...lab("h", cx + rx + 12, (top + bot) / 2 + 4, "start"));
    }
    return frame("0 0 400 300", kind === "cylinder" ? "Right cylinder" : "Cylinder capped with a hemisphere", [...nodes, ...NOT_TO_SCALE(d, 290)]);
  }
  if (kind === "cone") {
    const cx = 200;
    const rx = 90;
    const ry = 24;
    const apex = 50;
    const bot = 230;
    nodes.push(line(cx - rx, bot, cx, apex, "primary"), line(cx + rx, bot, cx, apex, "primary"));
    nodes.push(path(`M ${cx - rx} ${bot} A ${rx} ${ry} 0 0 0 ${cx + rx} ${bot}`, "primary"));
    nodes.push(path(`M ${cx - rx} ${bot} A ${rx} ${ry} 0 0 1 ${cx + rx} ${bot}`, "primary", { "stroke-dasharray": "5,4", "stroke-width": 1.5 }));
    nodes.push(dashed(cx, apex, cx, bot, "secondary"), dashed(cx, bot, cx + rx, bot, "secondary"), rightBox([cx, bot], [1, 0], [0, -1], 10));
    nodes.push(...lab("h", cx - 10, (apex + bot) / 2, "end"), ...lab("r", cx + rx / 2, bot + 40), ...lab("l", cx + rx / 2 + 14, (apex + bot) / 2 - 6, "start"));
    return frame("0 0 400 300", "Right circular cone with height and slant height", [...nodes, ...NOT_TO_SCALE(d, 290)]);
  }
  if (kind === "sphere") {
    const cx = 200;
    const cy = 150;
    const R = 100;
    nodes.push(circle(cx, cy, R, "primary", TONE_FILL.primary, { "fill-opacity": 0.08 }));
    nodes.push(path(`M ${cx - R} ${cy} A ${R} 26 0 0 0 ${cx + R} ${cy}`, "primary"));
    nodes.push(path(`M ${cx - R} ${cy} A ${R} 26 0 0 1 ${cx + R} ${cy}`, "primary", { "stroke-dasharray": "5,4", "stroke-width": 1.5 }));
    nodes.push(dashed(cx, cy, cx + R, cy, "secondary"), dot(cx, cy, "secondary", 3));
    nodes.push(...lab("r", cx + R / 2, cy - 8));
    return frame("0 0 400 300", "Sphere with radius", [...nodes, ...NOT_TO_SCALE(d, 290)]);
  }
  // pyramid: right square pyramid, oblique base.
  const bx = 110;
  const by = 220;
  const bw = 170;
  const ox = 70;
  const oy = 40;
  const base: Array<[number, number]> = [[bx, by], [bx + bw, by], [bx + bw + ox, by - oy], [bx + ox, by - oy]];
  const cx = (base[0]![0] + base[2]![0]) / 2;
  const cy = (base[0]![1] + base[2]![1]) / 2;
  const apex: [number, number] = [cx, 40];
  nodes.push(poly([base[0]!, base[1]!, apex], "primary", TONE_FILL.primary, 0.08), poly([base[1]!, base[2]!, apex], "primary", TONE_FILL.primary, 0.16));
  nodes.push(dashed(base[0]![0], base[0]![1], base[3]![0], base[3]![1]), dashed(base[3]![0], base[3]![1], base[2]![0], base[2]![1]), dashed(base[3]![0], base[3]![1], apex[0], apex[1]));
  const mid: [number, number] = [(base[0]![0] + base[1]![0]) / 2, by];
  nodes.push(dashed(apex[0], apex[1], cx, cy, "secondary"), line(apex[0], apex[1], mid[0], mid[1], "secondary"), dashed(cx, cy, mid[0], mid[1], "secondary"));
  nodes.push(rightBox([cx, cy], [0, -1], [-0.89, 0.45], 9));
  nodes.push(...lab("h", cx + 8, (apex[1] + cy) / 2, "start"), ...lab("l", mid[0] - 22, (apex[1] + mid[1]) / 2 + 16, "end"), ...lab("s", bx + bw / 2, by + 22));
  return frame("0 0 400 300", "Right square pyramid with height and slant height", [...nodes, ...NOT_TO_SCALE(d, 290)]);
};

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
