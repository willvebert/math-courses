/**
 * The angle, triangle, circle and solid drawings shared by SAT Math, ACT Math and Geometry. Each course registers them
 * under its own names. A change here changes live SAT and ACT questions: `tests/sat/shared-figures.test.ts` must pass.
 */
import type { CustomVisualRenderer, SvgNode } from "@vdm/contracts";
import { r1, rad, num, str, arr, rec, line, dashed, poly, path, circle, dot, TONE_FILL, text, frame, NOT_TO_SCALE, unit, rightBox, ticks } from "./svg-kit.ts";

/* ------------------------------ angles and triangles ------------------------------ */
export const angleTri: CustomVisualRenderer = (d) => {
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

/* ------------------------------ circles ------------------------------ */
export const circleGeo: CustomVisualRenderer = (d) => {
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

/* ------------------------------ solids ------------------------------ */
export const solid3d: CustomVisualRenderer = (d) => {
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
