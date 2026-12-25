/**
 * Words for a `coord-plane` picture: what a sighted student can see, for a student who cannot. A point that two
 * lines share is left out on purpose, because finding it is usually the question.
 */
import type { VisualSpec } from "@vdm/contracts";

type Plane = Extract<VisualSpec, { type: "coord-plane" }>;
type P = { x: number; y: number };

const fmt = (n: number) => String(Math.round(n * 1000) / 1000).replace("-", "−");
const at = (p: P) => `(${fmt(p.x)}, ${fmt(p.y)})`;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** The curve's height at `x`, between its drawn points. Null outside the curve. */
function heightAt(c: readonly P[], x: number): number | null {
  for (let i = 1; i < c.length; i++) {
    const [a, b] = [c[i - 1]!, c[i]!];
    if (x >= Math.min(a.x, b.x) - 1e-9 && x <= Math.max(a.x, b.x) + 1e-9 && !near(a.x, b.x)) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return null;
}

const isStraight = (c: readonly P[]): boolean => {
  const [a, b] = [c[0]!, c[c.length - 1]!];
  return c.every((p) => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) < 1e-2 * Math.max(1, Math.abs(b.x - a.x)));
};

/** Whole-number points on the curve, inside the picture and not shared with another curve. */
function gridPoints(s: Plane, index: number): P[] {
  const c = s.curves[index]!.points;
  const others = s.curves.filter((_, i) => i !== index).map((o) => o.points);
  const out: P[] = [];
  for (let x = Math.ceil(s.xRange[0]); x <= s.xRange[1]; x++) {
    // Curves are drawn through many points; only a drawn point is exact, except on a straight line.
    const y = isStraight(c) ? heightAt(c, x) : (c.find((p) => near(p.x, x))?.y ?? null);
    if (y === null || Math.abs(y - Math.round(y)) > 1e-2 || y < s.yRange[0] || y > s.yRange[1]) continue;
    if (others.some((o) => { const h = heightAt(o, x); return h !== null && Math.abs(h - y) < 0.05; })) continue;
    out.push({ x, y: Math.round(y) });
  }
  return out;
}

function describeCurve(s: Plane, index: number, name: string): string {
  const curve = s.curves[index]!;
  const c = curve.points;
  const [a, b] = [c[0]!, c[c.length - 1]!];
  const style = curve.dashed ? "dashed" : "solid";
  const list = gridPoints(s, index);
  if (isStraight(c)) {
    if (c.length === 2 && s.points.some((p) => near(p.x, a.x) && near(p.y, a.y)) && s.points.some((p) => near(p.x, b.x) && near(p.y, b.y))) {
      return `${name}: a ${style} segment from ${at(a)} to ${at(b)}`;
    }
    const slope = near(a.x, b.x) ? "goes straight up and down" : near(a.y, b.y) ? "is level" : (b.y - a.y) / (b.x - a.x) > 0 ? "rises from left to right" : "falls from left to right";
    const middle = [...list].sort((p, q) => Math.abs(p.x) + Math.abs(p.y) - Math.abs(q.x) - Math.abs(q.y)).slice(0, 2).sort((p, q) => p.x - q.x);
    return `${name}: a ${style} line that ${slope}${middle.length ? `, through ${middle.map(at).join(" and ")}` : ""}`;
  }
  const low = c.reduce((m, p) => (p.y < m.y ? p : m));
  const high = c.reduce((m, p) => (p.y > m.y ? p : m));
  const inside = (p: P) => p !== a && p !== b;
  const turn = inside(low) && !inside(high) ? { p: low, word: "lowest", shape: "opens up" } : inside(high) && !inside(low) ? { p: high, word: "highest", shape: "opens down" } : null;
  const exact = turn && list.some((p) => near(p.x, turn.p.x) && Math.abs(p.y - turn.p.y) < 1e-2);
  const some = list.filter((p) => !turn || !near(p.x, turn.p.x)).sort((p, q) => Math.abs(p.x - (turn?.p.x ?? 0)) - Math.abs(q.x - (turn?.p.x ?? 0))).slice(0, 4).sort((p, q) => p.x - q.x);
  return `${name}: a ${style} curve${turn ? ` that ${turn.shape}` : ""}${exact ? `, with its ${turn.word} point at ${at(turn.p)}` : ""}${some.length ? `, through ${some.map(at).join(", ")}` : ""}`;
}

function describeRegion(s: Plane, polygon: readonly P[]): string {
  const c = s.curves[0]?.points;
  if (s.curves.length !== 1 || !c) return "shaded region";
  const mid = polygon.reduce((m, p) => ({ x: m.x + p.x / polygon.length, y: m.y + p.y / polygon.length }), { x: 0, y: 0 });
  const [a, b] = [c[0]!, c[c.length - 1]!];
  if (near(a.x, b.x)) return `shaded to the ${mid.x > a.x ? "right" : "left"} of the line`;
  const line = a.y + ((b.y - a.y) * (mid.x - a.x)) / (b.x - a.x);
  return `shaded ${mid.y > line ? "above" : "below"} the line`;
}

export function describePlane(s: Plane): string {
  const names = s.curves.map((c) => (isStraight(c.points) ? "Line" : "Curve"));
  return [
    `Coordinate plane, x from ${fmt(s.xRange[0])} to ${fmt(s.xRange[1])}, y from ${fmt(s.yRange[0])} to ${fmt(s.yRange[1])}`,
    ...s.points.map((p) => `${p.open === undefined || !s.curves.length ? "" : p.open ? "open " : "closed "}point ${p.label && !p.label.startsWith("(") ? `${p.label} ` : ""}${at(p)}`),
    ...s.curves.map((_, i) => describeCurve(s, i, s.curves.length > 1 ? `${names[i]} ${i + 1}` : names[i]!)),
    ...s.regions.map((r) => describeRegion(s, r.polygon))
  ].join("; ");
}
