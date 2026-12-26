/**
 * The Geometry figure tool. A figure is real points (y up, any unit) plus parts: polygons, segments, lines, circles, tick
 * marks, angle arcs, right-angle squares, parallel arrows and labels. It can be turned and flipped; letters stay upright.
 *
 * The tool places every label itself, clear of the lines at phone text size, and refuses a figure that cannot exist or
 * whose marks are not true of its points (`checkFigure`). Its description lists marks and labels, never a conclusion.
 * Pure and deterministic. Register it on a course as `"geo-figure": geoFigure`.
 */
import type { CustomVisual, CustomVisualRenderer, SvgNode, VisualSpec } from "@vdm/contracts";
import { MUTED, TONE_FILL, dot, frame, line, path, poly, r1, text, type Tone } from "./svg-kit.ts";

export type Pt = readonly [number, number];
export type GeoPart =
  | { k: "polygon"; at: string[]; tone?: Tone }
  | { k: "segment"; ends: [string, string]; dash?: boolean; tone?: Tone }
  /** A line through two points that runs `past` units beyond both. `name` is its letter; `arrows` marks parallel lines. */
  | { k: "line"; through: [string, string]; past?: number; name?: string; arrows?: number; dash?: boolean; tone?: Tone }
  /** Marks or a label on a side or segment that another part draws. */
  | { k: "side"; ends: [string, string]; ticks?: number; arrows?: number; label?: string }
  /** The angle at the middle point. `label` is a measure ("64°"); `name` is a number that names the angle ("1"). */
  | { k: "angle"; at: [string, string, string]; arcs?: number; right?: boolean; label?: string; name?: string }
  | { k: "circle"; center: string; through: string };

export interface GeoFigureData {
  points: Record<string, Pt>;
  parts: GeoPart[];
  /** Degrees counterclockwise, after any flip. */
  turn?: number;
  /** Mirror image, left to right. */
  flip?: boolean;
  /** Points drawn with a dot. */
  dots?: string[];
  /** Points whose letter is left off. Points with longer names ("m1") are helpers and never show a letter. */
  unnamed?: string[];
  /** Required when a drawn angle, side or number does not match its real size. Marks must always be true. */
  notToScale?: boolean;
  /** Description for screen readers, when the one the tool writes is not enough. */
  alt?: string;
}

/* ------------------------------ plane geometry ------------------------------ */
const DEG = 180 / Math.PI;
const minus = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const size = (v: Pt): number => Math.hypot(v[0], v[1]);
const unit = (v: Pt): Pt => { const n = size(v) || 1; return [v[0] / n, v[1] / n]; };
const along = (a: Pt, v: Pt, d: number): Pt => [a[0] + v[0] * d, a[1] + v[1] * d];
const between = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const distance = (a: Pt, b: Pt): number => size(minus(a, b));
/** The angle at `v`, in degrees. */
export function angleAt(a: Pt, v: Pt, b: Pt): number {
  const [p, q] = [minus(a, v), minus(b, v)];
  return Math.abs(Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1])) * DEG;
}
const spin = (p: Pt, deg: number): Pt => { const [c, s] = [Math.cos(deg / DEG), Math.sin(deg / DEG)]; return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

/** A congruent copy: flipped left to right if asked, then turned, then slid. For the second triangle of a pair. */
export function movePoint(p: Pt, o: { flip?: boolean; turn?: number; by?: Pt }): Pt {
  const [x, y] = spin(o.flip ? [-p[0], p[1]] : p, o.turn ?? 0);
  return [x + (o.by?.[0] ?? 0), y + (o.by?.[1] ?? 0)];
}

/** Corners A, B, C of the triangle with these side lengths. Throws when no such triangle exists. */
export function triangleSSS(ab: number, bc: number, ca: number): [Pt, Pt, Pt] {
  if (!(ab > 0 && bc > 0 && ca > 0 && ab + bc > ca && bc + ca > ab && ca + ab > bc)) throw new Error(`No triangle has sides ${ab}, ${bc}, ${ca}`);
  const x = (ab * ab + ca * ca - bc * bc) / (2 * ab);
  return [[0, 0], [ab, 0], [x, Math.sqrt(ca * ca - x * x)]];
}
/** Corners A, B, C from side AB and the angles at A and B. Throws when no such triangle exists. */
export function triangleASA(angleA: number, ab: number, angleB: number): [Pt, Pt, Pt] {
  if (!(angleA > 0 && angleB > 0 && ab > 0 && angleA + angleB < 180)) throw new Error(`No triangle has angles ${angleA}° and ${angleB}°`);
  const ca = (ab * Math.sin(angleB / DEG)) / Math.sin((angleA + angleB) / DEG);
  return [[0, 0], [ab, 0], [ca * Math.cos(angleA / DEG), ca * Math.sin(angleA / DEG)]];
}

/* ------------------------------ checks ------------------------------ */
const isLetter = (name: string): boolean => /^[A-Z]'{0,2}$/.test(name);
const degrees = (label?: string): number | null => { const m = /^(\d+(?:\.\d+)?)°$/.exec(label ?? ""); return m ? Number(m[1]) : null; };
const length = (label?: string): number | null => (/^\d+(\.\d+)?$/.test(label ?? "") ? Number(label) : null);
const near = (a: number, b: number, tolerance = 1e-6): boolean => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
const arcsOf = (p: Extract<GeoPart, { k: "angle" }>): number => (p.right ? 0 : (p.arcs ?? (p.name ? 0 : 1)));
const pointsOf = (p: GeoPart): string[] => (p.k === "polygon" || p.k === "angle" ? [...p.at] : p.k === "line" ? [...p.through] : p.k === "circle" ? [p.center, p.through] : [...p.ends]);

/** Everything wrong with a figure, in words. Empty when it can exist and every mark on it is true. */
export function checkFigure(f: GeoFigureData): string[] {
  const out: string[] = [];
  const missing = [...new Set(f.parts.flatMap(pointsOf))].filter((n) => !f.points[n] || !f.points[n]!.every(Number.isFinite));
  if (missing.length > 0) return [`Unknown points: ${missing.join(", ")}`];
  if (f.parts.length === 0) return ["Nothing to draw"];
  const P = (n: string): Pt => f.points[n]!;
  const all = Object.values(f.points);
  const span = Math.max(...all.flatMap((a) => all.map((b) => distance(a, b))));
  for (const p of f.parts) {
    const names = pointsOf(p);
    names.forEach((a, i) => names.slice(i + 1).forEach((b) => { if (a !== b && distance(P(a), P(b)) < span * 1e-3) out.push(`${a} and ${b} are the same point`); }));
    if (p.k === "polygon") {
      if (new Set(p.at).size < 3) out.push("A polygon needs three corners");
      p.at.forEach((v, i) => { const [a, b] = [p.at[(i + p.at.length - 1) % p.at.length]!, p.at[(i + 1) % p.at.length]!]; const m = angleAt(P(a), P(v), P(b)); if (m < 1 || m > 179) out.push(`${p.at.join("")} is flat at ${v}`); });
    }
  }
  const angles = f.parts.filter((p) => p.k === "angle");
  const sides = f.parts.filter((p) => p.k === "side");
  const measure = (p: (typeof angles)[number]): number => angleAt(P(p.at[0]), P(p.at[1]), P(p.at[2]));
  const long = (p: { ends: [string, string] }): number => distance(P(p.ends[0]), P(p.ends[1]));
  for (const n of [1, 2, 3, 4]) {
    const ticked = sides.filter((s) => (s.ticks ?? 0) === n);
    if (ticked.some((s) => !near(long(s), long(ticked[0]!)))) out.push(`Sides with ${n} tick mark(s) are not equal`);
    // An arc beside a measure only points at the angle. An arc with no measure says "congruent".
    const arced = angles.filter((a) => arcsOf(a) === n);
    const plain = arced.filter((a) => a.label === undefined);
    if (plain.length > 0 && arced.some((a) => !near(measure(a), measure(plain[0]!)))) out.push(`Angles with ${n} arc(s) are not equal`);
    const runs = f.parts.flatMap((p) => (p.k === "line" && p.arrows === n ? [minus(P(p.through[1]), P(p.through[0]))] : p.k === "side" && p.arrows === n ? [minus(P(p.ends[1]), P(p.ends[0]))] : [])).map(unit);
    if (runs.length === 1) out.push("One line alone cannot be marked parallel");
    if (runs.some((v) => Math.abs(v[0] * runs[0]![1] - v[1] * runs[0]![0]) > 1e-6)) out.push(`Lines with ${n} arrow(s) are not parallel`);
  }
  for (const a of angles) {
    if (a.right && !near(measure(a), 90)) out.push(`Angle ${a.at.join("")} is marked right but is ${r1(measure(a))}°`);
    const said = degrees(a.label);
    if (said !== null && (said <= 0 || said >= 180)) out.push(`Angle ${a.at.join("")} cannot be ${said}°`);
    if (said !== null && !f.notToScale && Math.abs(said - measure(a)) > 0.5) out.push(`Angle ${a.at.join("")} says ${said}° but is drawn ${r1(measure(a))}°`);
  }
  const said = sides.flatMap((s) => { const n = length(s.label); return n === null ? [] : [{ s, n, unit: long(s) / n }]; });
  if (said.some((x) => x.n <= 0)) out.push("A length must be more than 0");
  if (!f.notToScale && said.some((x) => !near(x.unit, said[0]!.unit, 0.01))) out.push("Side labels do not match the drawing");
  // A triangle's numbers must be possible even in a figure that is not to scale.
  for (const p of f.parts) {
    if (p.k !== "polygon" || p.at.length !== 3) continue;
    const inside = angles.filter((a) => p.at.every((n) => a.at.includes(n))).flatMap((a) => (a.right ? [90] : (degrees(a.label) ?? [])));
    const sum = inside.reduce((x, y) => x + y, 0);
    if (inside.length === 3 ? Math.abs(sum - 180) > 0.5 : sum >= 180) out.push(`The angles of ${p.at.join("")} add to ${sum}°`);
    const three = said.filter((x) => x.s.ends.every((n) => p.at.includes(n))).map((x) => x.n).sort((x, y) => x - y);
    if (three.length === 3 && three[0]! + three[1]! <= three[2]!) out.push(`No triangle has sides ${three.join(", ")}`);
  }
  if (f.alt === undefined && angles.some((a) => a.name !== undefined || a.at.some((n) => !isLetter(n)))) out.push("Numbered angles need a written description");
  return out;
}

/* ------------------------------ description ------------------------------ */
const COUNT = ["no", "one", "two", "three", "four"];
const join = (xs: readonly string[]): string => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const POLYGON = ["", "", "", "Triangle", "Quadrilateral", "Pentagon", "Hexagon"];

/** What a sighted student can see: the shapes, the marks and the labels. It never says what they lead to. */
export function describeFigure(f: GeoFigureData): string {
  if (f.alt !== undefined) return `${f.alt}${f.notToScale && !/not drawn to scale/i.test(f.alt) ? " The figure is not drawn to scale." : ""}`;
  const out: string[] = [];
  const polygons = f.parts.filter((p) => p.k === "polygon");
  for (const n of [3, 4, 5, 6]) {
    const of = polygons.filter((p) => p.at.length === n).map((p) => p.at.join(""));
    if (of.length > 0) out.push(`${POLYGON[n]}${of.length > 1 ? "s" : ""} ${join(of)}.`);
  }
  for (const p of f.parts) {
    if (p.k === "segment") out.push(`${p.dash ? "Dashed segment" : "Segment"} ${p.ends.join("")}.`);
    if (p.k === "line") out.push(`${p.dash ? "Dashed line" : "Line"} ${p.name ?? p.through.join("")}.`);
    if (p.k === "circle") out.push(`Circle with center ${p.center} through ${p.through}.`);
  }
  const angles = f.parts.filter((p) => p.k === "angle");
  const sides = f.parts.filter((p) => p.k === "side");
  const angleName = (a: (typeof angles)[number]): string => (angles.filter((b) => b.at[1] === a.at[1]).length === 1 && polygons.filter((p) => p.at.includes(a.at[1])).length === 1 && !f.parts.some((p) => p.k === "segment" && p.ends.includes(a.at[1])) ? a.at[1] : a.at.join(""));
  for (const n of [1, 2, 3, 4]) {
    const marks = (list: string[], one: string, many: string, mark: string) => { if (list.length > 0) out.push(`${list.length > 1 ? many : one} ${join(list)} ${list.length > 1 ? "have" : "has"} ${COUNT[n]} ${mark}${n > 1 ? "s" : ""}${list.length > 1 ? " each" : ""}.`); };
    marks(sides.filter((s) => s.ticks === n).map((s) => s.ends.join("")), "Side", "Sides", "tick mark");
    marks(sides.filter((s) => s.arrows === n).map((s) => s.ends.join("")), "Side", "Sides", "parallel arrow");
    marks(f.parts.flatMap((p) => (p.k === "line" && p.arrows === n ? [p.name ?? p.through.join("")] : [])), "Line", "Lines", "parallel arrow");
    marks(angles.filter((a) => arcsOf(a) === n && (a.label === undefined || n > 1)).map(angleName), "Angle", "Angles", "arc");
  }
  const right = angles.filter((a) => a.right).map(angleName);
  if (right.length > 0) out.push(`${right.length > 1 ? "Angles" : "Angle"} ${join(right)} ${right.length > 1 ? "have" : "has"} a right-angle mark.`);
  for (const a of angles) if (a.label !== undefined) out.push(degrees(a.label) !== null ? `Angle ${angleName(a)} is ${degrees(a.label)} degrees.` : `Angle ${angleName(a)} is labeled ${a.label.replace("°", " degrees")}.`);
  for (const s of sides) if (s.label !== undefined) out.push(`Side ${s.ends.join("")} is labeled ${s.label}.`);
  if (f.notToScale) out.push("The figure is not drawn to scale.");
  return out.join(" ");
}

/* ------------------------------ drawing ------------------------------ */
type Box = readonly [number, number, number, number];
type Stroke = readonly [Pt, Pt];
/** Labels are 13 units on a computer and 20 on a phone (`phoneFontSize`), so they are placed at 20. */
const TYPE = 20;
const WIDTH = 400;
const EDGE = 38;
const boxAt = (c: Pt, s: string): Box => {
  const w = [...s].reduce((n, ch) => n + (/[ .()'°il]/.test(ch) ? 0.36 : /[mwMW+]/.test(ch) ? 0.86 : 0.64), 0) * TYPE;
  return [c[0] - w / 2, c[1] - 8.5, c[0] + w / 2, c[1] + (/[gjpqy()]/.test(s) ? 11 : 7.5)];
};
/** Length of the stroke that lies inside the box (0 when it misses). */
function insideBox([a, b]: Stroke, [x0, y0, x1, y1]: Box, pad: number): number {
  // Most lines are nowhere near the box, and this runs thousands of times for one figure.
  if (Math.max(a[0], b[0]) < x0 - pad || Math.min(a[0], b[0]) > x1 + pad || Math.max(a[1], b[1]) < y0 - pad || Math.min(a[1], b[1]) > y1 + pad) return 0;
  let [lo, hi] = [0, 1];
  for (const [p, d, min, max] of [[a[0], b[0] - a[0], x0 - pad, x1 + pad], [a[1], b[1] - a[1], y0 - pad, y1 + pad]] as const) {
    if (Math.abs(d) < 1e-9) {
      if (p < min || p > max) return 0;
      continue;
    }
    const [t0, t1] = [(min - p) / d, (max - p) / d].sort((x, y) => x - y) as [number, number];
    lo = Math.max(lo, t0);
    hi = Math.min(hi, t1);
  }
  return hi > lo ? (hi - lo) * distance(a, b) + 1 : 0;
}
const cross = (a: Pt, b: Pt, c: Pt): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const meet = ([a, b]: Stroke, [c, d]: Stroke): boolean => cross(a, b, c) * cross(a, b, d) < -1e-6 && cross(c, d, a) * cross(c, d, b) < -1e-6;

export interface GeoLayout {
  visual: CustomVisual;
  /** Where each label landed, for the tests that hold labels clear of lines, of each other and of the frame. */
  labels: Array<{ s: string; box: Box; clear: boolean }>;
}

/** Draws a figure, or throws with the reason when `checkFigure` refuses it. */
export function layoutFigure(f: GeoFigureData): GeoLayout {
  const wrong = checkFigure(f);
  if (wrong.length > 0) throw new Error(wrong.join("; "));
  const real = Object.fromEntries(Object.entries(f.points).map(([n, p]) => [n, movePoint(p, { flip: !!f.flip, turn: f.turn ?? 0 })]));
  const ends = new Map<GeoPart, readonly [Pt, Pt]>();
  for (const p of f.parts) if (p.k === "line") { const [a, b] = p.through.map((n) => real[n]!) as [Pt, Pt]; const u = unit(minus(b, a)); const past = p.past ?? distance(a, b) * 0.25; ends.set(p, [along(a, u, -past), along(b, u, past)]); }
  const used = [...new Set(f.parts.flatMap(pointsOf))].map((n) => real[n]!);
  const circles = f.parts.flatMap((p) => (p.k === "circle" ? [{ at: real[p.center]!, r: distance(real[p.center]!, real[p.through]!) }] : []));
  const extent = [...used, ...[...ends.values()].flat(), ...circles.flatMap(({ at, r }): Pt[] => [[at[0] - r, at[1] - r], [at[0] + r, at[1] + r]])];
  const [xs, ys] = [extent.map((p) => p[0]), extent.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((WIDTH - 2 * EDGE) / (x1 - x0 || 1e-9), 230 / (y1 - y0 || 1e-9));
  const height = Math.round((y1 - y0) * scale + 2 * EDGE);
  const left = (WIDTH - (x1 - x0) * scale) / 2;
  const S = (p: Pt): Pt => [left + (p[0] - x0) * scale, EDGE + (y1 - p[1]) * scale];
  const at = (n: string): Pt => S(real[n]!);

  const shapes: SvgNode[] = [];
  const marks: SvgNode[] = [];
  const words: SvgNode[] = [];
  const strokes: Stroke[] = [];
  const small: Stroke[] = [];
  const stroke = (a: Pt, b: Pt, tone: Tone, dash?: boolean) => { strokes.push([a, b]); shapes.push(line(a[0], a[1], b[0], b[1], tone, dash ? { "stroke-dasharray": "6,5", "stroke-width": 1.8 } : {})); };
  for (const p of f.parts) {
    if (p.k === "polygon") { const c = p.at.map(at); shapes.push(poly(c, p.tone ?? "primary", TONE_FILL[p.tone ?? "primary"], 0.08)); c.forEach((a, i) => strokes.push([a, c[(i + 1) % c.length]!])); }
    if (p.k === "segment") stroke(at(p.ends[0]), at(p.ends[1]), p.tone ?? "secondary", p.dash);
    if (p.k === "line") { const [a, b] = ends.get(p)!; stroke(S(a), S(b), p.tone ?? (p.dash ? "axis" : "primary"), p.dash); }
    if (p.k === "circle") {
      const [c, r] = [at(p.center), distance(real[p.center]!, real[p.through]!) * scale];
      shapes.push({ tag: "circle", tone: "primary", attrs: { cx: r1(c[0]), cy: r1(c[1]), r: r1(r), fill: "none", "stroke-width": 2 } });
      const ring = Array.from({ length: 73 }, (_, i): Pt => [c[0] + r * Math.cos((i * 5) / DEG), c[1] + r * Math.sin((i * 5) / DEG)]);
      ring.slice(1).forEach((q, i) => strokes.push([ring[i]!, q]));
    }
  }

  // Tick marks and arrows sit at the middle of their side, or beside it when another line crosses there.
  const onSide = (a: Pt, b: Pt, spots: readonly number[], build: (c: Pt) => Stroke[]): Stroke[] => {
    const tries = spots.map((t) => build(between(a, b, t)));
    const own = unit(minus(b, a));
    const hits = (set: Stroke[]) => set.reduce((n, s) => n + [...strokes, ...small].filter((o) => { const v = unit(minus(o[1], o[0])); return Math.abs(v[0] * own[1] - v[1] * own[0]) > 0.02 && distance(o[0], o[1]) > 0.01 && (meet(s, o) || insideBox(o, [Math.min(s[0][0], s[1][0]), Math.min(s[0][1], s[1][1]), Math.max(s[0][0], s[1][0]), Math.max(s[0][1], s[1][1])], 4) > 0); }).length, 0);
    return tries.reduce((best, t) => (hits(t) < hits(best) ? t : best));
  };
  const arrowWay = new Map<number, Pt>();
  const arrows = (a: Pt, b: Pt, n: number, spots: readonly number[]) => {
    let u = unit(minus(b, a));
    const way = arrowWay.get(n) ?? u;
    if (u[0] * way[0] + u[1] * way[1] < 0) u = [-u[0], -u[1]];
    arrowWay.set(n, u);
    const v: Pt = [-u[1], u[0]];
    const set = onSide(a, b, spots, (c) => Array.from({ length: n }, (_, i) => along(c, u, (i - (n - 1) / 2) * 8 + 4)).flatMap((tip): Stroke[] => [[along(along(tip, u, -8), v, 6), tip], [tip, along(along(tip, u, -8), v, -6)]]));
    for (let i = 0; i < set.length; i += 2) marks.push({ tag: "polyline", tone: "axis", attrs: { points: [set[i]![0], set[i]![1], set[i + 1]![1]].map(([x, y]) => `${r1(x)},${r1(y)}`).join(" "), fill: "none", "stroke-width": 2 } });
    small.push(...set);
  };
  for (const p of f.parts) {
    if (p.k === "side" && p.ticks) {
      const [a, b] = [at(p.ends[0]), at(p.ends[1])];
      const u = unit(minus(b, a));
      const v: Pt = [-u[1], u[0]];
      const set = onSide(a, b, p.arrows ? [0.36, 0.64] : [0.5, 0.42, 0.58, 0.34, 0.66], (c) => Array.from({ length: p.ticks! }, (_, i): Stroke => { const m = along(c, u, (i - (p.ticks! - 1) / 2) * 6); return [along(m, v, -7), along(m, v, 7)]; }));
      for (const [s, e] of set) marks.push(line(s[0], s[1], e[0], e[1], "axis"));
      small.push(...set);
    }
    if (p.k === "side" && p.arrows) arrows(at(p.ends[0]), at(p.ends[1]), p.arrows, [0.55, 0.45, 0.65, 0.35]);
    if (p.k === "line" && p.arrows) { const [a, b] = ends.get(p)!; arrows(S(a), S(b), p.arrows, [0.92, 0.08, 0.86, 0.14, 0.75, 0.25, 0.5]); }
  }
  const reach = new Map<GeoPart, number>();
  for (const p of f.parts) {
    if (p.k !== "angle") continue;
    const [a, v, b] = p.at.map(at) as [Pt, Pt, Pt];
    const [u, w] = [unit(minus(a, v)), unit(minus(b, v))];
    if (p.right) {
      const [c1, c2, c3] = [along(v, u, 12), along(along(v, u, 12), w, 12), along(v, w, 12)];
      marks.push({ tag: "polyline", tone: "axis", attrs: { points: [c1, c2, c3].map(([x, y]) => `${r1(x)},${r1(y)}`).join(" "), fill: "none", "stroke-width": 1.8 } });
      small.push([c1, c2], [c2, c3]);
      reach.set(p, 17);
      continue;
    }
    const first = Math.max(14, Math.min(24, Math.min(distance(a, v), distance(b, v)) * 0.3));
    const [from, turn] = [Math.atan2(u[1], u[0]), Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])];
    for (let i = 0; i < arcsOf(p); i++) {
      const r = first + i * 5;
      const on = (t: number): Pt => [v[0] + r * Math.cos(from + turn * t), v[1] + r * Math.sin(from + turn * t)];
      const [s, e] = [on(0), on(1)];
      marks.push(path(`M ${r1(s[0])} ${r1(s[1])} A ${r1(r)} ${r1(r)} 0 0 ${turn > 0 ? 1 : 0} ${r1(e[0])} ${r1(e[1])}`, "axis", { "stroke-width": 1.8 }));
      for (let k = 0; k < 8; k++) small.push([on(k / 8), on((k + 1) / 8)]);
    }
    reach.set(p, arcsOf(p) > 0 ? first + (arcsOf(p) - 1) * 5 : 6);
  }
  for (const n of f.dots ?? []) { const c = at(n); marks.push(dot(c[0], c[1], "primary", 3.5)); }

  // Labels: the first spot that touches no line, mark, other label or edge; if there is none, the spot that touches least.
  const labels: GeoLayout["labels"] = [];
  const place = (s: string, spots: Pt[], italic = false, allowed: (c: Pt) => boolean = () => true) => {
    let best: { c: Pt; box: Box; cost: number } | null = null;
    for (const c of spots) {
      const box = boxAt(c, s);
      const out = Math.max(0, 2 - box[0], 2 - box[1], box[2] - WIDTH + 2, box[3] - height + 2);
      const over = labels.reduce((n, l) => n + Math.max(0, Math.min(box[2], l.box[2]) - Math.max(box[0], l.box[0]) + 2) * Math.max(0, Math.min(box[3], l.box[3]) - Math.max(box[1], l.box[1]) + 2), 0);
      const cost = out * 20 + over * 2 + [...strokes, ...small].reduce((n, k) => n + insideBox(k, box, 1.5), 0) + (allowed(c) ? 0 : 500);
      if (!best || cost < best.cost) best = { c, box, cost };
      if (cost === 0) break;
    }
    labels.push({ s, box: best!.box, clear: best!.cost === 0 });
    words.push(text(best!.c[0], best!.c[1] + 6, s, { weight: 700, italic }));
  };
  for (const p of f.parts) {
    const s = p.k === "angle" ? (p.label ?? p.name) : undefined;
    if (p.k !== "angle" || s === undefined) continue;
    const [a, v, b] = p.at.map(at) as [Pt, Pt, Pt];
    const [u, w] = [unit(minus(a, v)), unit(minus(b, v))];
    const from = Math.atan2(u[1], u[0]);
    const turn = Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1]);
    const spots: Pt[] = [];
    for (let d = reach.get(p)! + 8; d < 130; d += 3) for (const t of [0.5, 0.4, 0.6, 0.3, 0.7]) spots.push([v[0] + d * Math.cos(from + turn * t), v[1] + d * Math.sin(from + turn * t)]);
    // The label stays inside its own angle: nothing may stand between it and the corner.
    place(s, spots, false, (c) => !strokes.some((k) => meet([along(v, unit(minus(c, v)), 1), c], k)));
  }
  const middle: Pt = (() => { const c = used.map(S); return [c.reduce((n, q) => n + q[0], 0) / c.length, c.reduce((n, q) => n + q[1], 0) / c.length]; })();
  for (const p of f.parts) {
    if (p.k !== "side" || p.label === undefined) continue;
    const [a, b] = [at(p.ends[0]), at(p.ends[1])];
    const u = unit(minus(b, a));
    const home = f.parts.find((q) => q.k === "polygon" && p.ends.every((n) => q.at.includes(n)));
    const inner: Pt = home?.k === "polygon" ? (() => { const c = home.at.map(at); return [c.reduce((n, q) => n + q[0], 0) / c.length, c.reduce((n, q) => n + q[1], 0) / c.length]; })() : middle;
    let out: Pt = [-u[1], u[0]];
    if ((between(a, b, 0.5)[0] - inner[0]) * out[0] + (between(a, b, 0.5)[1] - inner[1]) * out[1] < 0) out = [-out[0], -out[1]];
    const box = boxAt([0, 0], p.label);
    const clear = (Math.abs(out[0]) * (box[2] - box[0])) / 2 + Math.abs(out[1]) * 9;
    const spots = [1, -1].flatMap((way) => [4, 8, 12].flatMap((gap) => [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].map((t) => along(between(a, b, t), out, way * (clear + gap)))));
    place(p.label, spots);
  }
  for (const p of f.parts) {
    if (p.k !== "line" || !p.name) continue;
    const [a, b] = ends.get(p)!.map(S) as [Pt, Pt];
    const u = unit(minus(b, a));
    const v: Pt = [-u[1], u[0]];
    place(p.name, [12, 16, 20].flatMap((d) => [along(b, u, d), along(a, u, -d)]).concat([along(along(b, u, -10), v, 14), along(along(b, u, -10), v, -14), along(along(a, u, 10), v, 14), along(along(a, u, 10), v, -14)]), true);
  }
  for (const n of [...new Set(f.parts.flatMap(pointsOf))]) {
    if (!isLetter(n) || f.unnamed?.includes(n)) continue;
    const c = at(n);
    // Opposite to the lines that leave this point.
    const ways = strokes.flatMap(([a, b]): Pt[] => (distance(a, c) < 0.5 ? [unit(minus(b, c))] : distance(b, c) < 0.5 ? [unit(minus(a, c))] : insideBox([a, b], [c[0] - 0.5, c[1] - 0.5, c[0] + 0.5, c[1] + 0.5], 0) > 0 ? [unit(minus(a, c)), unit(minus(b, c))] : []));
    const pull: Pt = [ways.reduce((s, w) => s + w[0], 0), ways.reduce((s, w) => s + w[1], 0)];
    const start = size(pull) > 0.05 ? Math.atan2(-pull[1], -pull[0]) : -Math.PI / 2;
    const spots = [13, 16, 19, 23].flatMap((d) => Array.from({ length: 24 }, (_, i) => start + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * (Math.PI / 12)).map((t): Pt => [c[0] + d * Math.cos(t), c[1] + d * Math.sin(t)]));
    place(n, spots);
  }
  const total = height + (f.notToScale ? 20 : 0);
  if (f.notToScale) words.push(text(WIDTH / 2, total - 8, "Note: Figure not drawn to scale.", { size: 11, fill: MUTED, italic: true }));
  return { visual: frame(`0 0 ${WIDTH} ${total}`, describeFigure(f), [...shapes, ...marks, ...words]), labels };
}

export const geoFigure: CustomVisualRenderer = (d) => layoutFigure(d as unknown as GeoFigureData).visual;
/** A figure for a question or a lesson. Throws while the course is being built and tested if the figure cannot exist. */
export function geoSpec(f: GeoFigureData): VisualSpec {
  const wrong = checkFigure(f);
  if (wrong.length > 0) throw new Error(wrong.join("; "));
  return { type: "geo-figure", data: f as unknown as Record<string, unknown> };
}
