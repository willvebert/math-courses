/**
 * Lines crossed by transversals: where each angle sits, how two angles are related, and the figure.
 *
 * Lines `hs` run across, top to bottom, and lines `ts` cross them, left to right. A spot names one of the four angles at
 * a crossing before the figure is turned. Every relationship below is worked out from the spots, so a question, its
 * feedback and its proof rules cannot disagree.
 */
import type { VisualSpec } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import { geoSpec, movePoint, type GeoPart, type Pt } from "../../../packages/core/visuals/geo-figure.ts";

export type Quad = "UL" | "UR" | "LL" | "LR";
export interface Spot { h: number; t: number; q: Quad }
export const spot = (h: number, t: number, q: Quad): Spot => ({ h, t, q });
export type PairKind = "vertical" | "linear" | "corresponding" | "altInt" | "altExt" | "sameInt" | "sameExt";
/** `lines` are the two lines the pair compares, and `across` is their transversal. */
export interface Pair { kind: PairKind; lines: [string, string]; across: string }

export const PAIR_NAME: Record<PairKind, string> = {
  vertical: "vertical angles",
  linear: "a linear pair",
  corresponding: "corresponding angles",
  altInt: "alternate interior angles",
  altExt: "alternate exterior angles",
  sameInt: "same-side interior angles",
  sameExt: "same-side exterior angles"
};
/** True for the pairs that are congruent when the lines are parallel. The same-side pairs are supplementary. */
export const isCongruentKind = (k: PairKind): boolean => k === "vertical" || k === "corresponding" || k === "altInt" || k === "altExt";

export interface Lines { hs: string[]; ts: string[] }
const opposite: Record<Quad, Quad> = { UL: "LR", LR: "UL", UR: "LL", LL: "UR" };

export function relate(l: Lines, a: Spot, b: Spot): Pair | null {
  if (a.h === b.h && a.t === b.t) {
    if (a.q === b.q) return null;
    return { kind: b.q === opposite[a.q] ? "vertical" : "linear", lines: [l.hs[a.h]!, l.ts[a.t]!], across: "" };
  }
  if (a.h !== b.h && a.t !== b.t) return null;
  const sameT = a.t === b.t;
  const [p, q] = (sameT ? a.h < b.h : a.t < b.t) ? [a, b] : [b, a];
  // For the first line, inside is below it (or to its right). For the second line it is the other way.
  const inside = (s: Spot, first: boolean): boolean => (sameT ? (s.q[0] === "L") === first : (s.q[1] === "R") === first);
  const side = (s: Spot): string => (sameT ? s.q[1]! : s.q[0]!);
  const [pi, qi, same] = [inside(p, true), inside(q, false), side(p) === side(q)];
  const kind: PairKind | null = pi !== qi ? (same ? "corresponding" : null) : pi ? (same ? "sameInt" : "altInt") : same ? "sameExt" : "altExt";
  if (!kind) return null;
  return { kind, lines: sameT ? [l.hs[p.h]!, l.hs[q.h]!] : [l.ts[p.t]!, l.ts[q.t]!], across: sameT ? l.ts[a.t]! : l.hs[a.h]! };
}

/** Angles 1 to 8 at the crossings of two lines with one transversal, numbered in one of four ways. */
const ORDER: ReadonlyArray<ReadonlyArray<readonly [number, Quad]>> = [
  [[0, "UL"], [0, "UR"], [0, "LL"], [0, "LR"], [1, "UL"], [1, "UR"], [1, "LL"], [1, "LR"]],
  [[0, "UL"], [0, "UR"], [0, "LR"], [0, "LL"], [1, "UL"], [1, "UR"], [1, "LR"], [1, "LL"]],
  [[0, "UL"], [0, "LL"], [1, "UL"], [1, "LL"], [0, "UR"], [0, "LR"], [1, "UR"], [1, "LR"]],
  [[1, "LL"], [1, "LR"], [1, "UL"], [1, "UR"], [0, "LL"], [0, "LR"], [0, "UL"], [0, "UR"]]
];
export const eight = (rng: Rng): Spot[] => rng.pick(ORDER).map(([h, q]) => spot(h, 0, q));

export const TWO_LINES: ReadonlyArray<readonly [string, string, string]> = [["m", "n", "t"], ["a", "b", "c"], ["j", "k", "t"], ["r", "s", "t"], ["p", "q", "t"], ["m", "n", "k"]];
/** Two lines and their transversal. */
export function twoLines(rng: Rng): Lines {
  const [a, b, c] = rng.pick(TWO_LINES);
  return { hs: [a, b], ts: [c] };
}

export interface MarkedAngle extends Spot { name?: string; label?: string; arcs?: number; right?: boolean }
export interface LinesFigure extends Lines {
  /** Direction of the transversals: the size of every UR and LL angle on a line that is not tilted. */
  slant: number;
  /** Degrees each `hs` line is tilted from level, for lines that are not parallel. */
  tilts?: number[];
  angles: MarkedAngle[];
  /** Marks the `hs` lines at these places, and the `ts` lines, as parallel. */
  marked?: number[];
  markedTs?: boolean;
  turn?: number;
  flip?: boolean;
  notToScale?: boolean;
}
const rad = Math.PI / 180;
const list = (xs: readonly string[]): string => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** The real size of an angle in the drawing. */
export function sizeAt(f: Pick<LinesFigure, "slant" | "tilts">, s: Spot): number {
  const ur = f.slant - (f.tilts?.[s.h] ?? 0);
  return s.q === "UR" || s.q === "LL" ? ur : 180 - ur;
}

export function linesFigure(f: LinesFigure): VisualSpec {
  const move = { flip: !!f.flip, turn: f.turn ?? 0 };
  const dirT: Pt = [Math.cos(f.slant * rad), Math.sin(f.slant * rad)];
  const dirH = f.hs.map((_, i): Pt => { const d = (f.tilts?.[i] ?? 0) * rad; return [Math.cos(d), Math.sin(d)]; });
  const gap = f.hs.length > 2 ? 2.4 : 3;
  const wide = 4.4;
  const points: Record<string, Pt> = {};
  const parts: GeoPart[] = [];
  const crossing = (h: number, t: number): Pt => {
    // The first transversal meets each line at its own level; tilted lines turn about that point.
    const y = gap * (f.hs.length - 1 - h);
    const base: Pt = [y / Math.tan(f.slant * rad), y];
    if (t === 0) return base;
    const [u, v] = dirH[h]!;
    // Where base + s(u, v) meets the line through (wide · t, 0) with the transversals' direction.
    const s = ((wide * t - base[0]) * dirT[1] + base[1] * dirT[0]) / (u * dirT[1] - v * dirT[0]);
    return [base[0] + s * u, base[1] + s * v];
  };
  const put = (n: string, p: Pt): string => { points[n] = movePoint(p, move); return n; };
  f.hs.forEach((_, h) => f.ts.forEach((__, t) => {
    const c = crossing(h, t);
    const [u, v] = [dirH[h]!, dirT];
    const at = `x${h}${t}`;
    put(at, c);
    for (const [k, w, n] of [["r", u, 1.5], ["l", u, -1.5], ["u", v, 1.2], ["d", v, -1.2]] as const) put(`${at}${k}`, [c[0] + w[0] * n, c[1] + w[1] * n]);
  }));
  const [lastH, lastT] = [f.hs.length - 1, f.ts.length - 1];
  f.hs.forEach((name, h) => parts.push({ k: "line", through: [`x${h}0l`, `x${h}${lastT}r`], past: lastT === 0 ? 1.7 : 0.9, name, ...(f.marked?.includes(h) ? { arrows: 1 } : {}) }));
  f.ts.forEach((name, t) => parts.push({ k: "line", through: [`x${lastH}${t}d`, `x0${t}u`], past: 0.5, name, tone: "secondary", ...(f.markedTs ? { arrows: f.marked?.length ? 2 : 1 } : {}) }));
  const ends: Record<Quad, readonly [string, string]> = { UR: ["r", "u"], UL: ["u", "l"], LL: ["l", "d"], LR: ["d", "r"] };
  for (const a of f.angles) {
    const at = `x${a.h}${a.t}`;
    const [e1, e2] = ends[a.q];
    parts.push({ k: "angle", at: [at + e1, at, at + e2], ...(a.right ? { right: true } : {}), ...(a.label !== undefined ? { label: a.label } : {}), ...(a.name !== undefined ? { name: a.name } : {}), ...(a.arcs !== undefined ? { arcs: a.arcs } : {}) });
  }

  // The words say where each angle sits in the figure as it is drawn, after any turn or flip.
  const beside = (a: Spot, line: "h" | "t"): string => {
    const at = `x${a.h}${a.t}`;
    const [c, p, q] = [at, at + ends[a.q][0], at + ends[a.q][1]].map((n) => points[n]!) as [Pt, Pt, Pt];
    const away: Pt = [p[0] + q[0] - 2 * c[0], p[1] + q[1] - 2 * c[1]];
    const on = points[at + (line === "h" ? "r" : "u")]!;
    const [ux, uy] = [on[0] - c[0], on[1] - c[1]];
    const level = Math.abs(ux) >= Math.abs(uy);
    const n: Pt = (level ? ux > 0 : uy < 0) ? [-uy, ux] : [uy, -ux];
    const positive = away[0] * n[0] + away[1] * n[1] > 0;
    return level ? (positive ? "above" : "below") : positive ? "to the right of" : "to the left of";
  };
  const where = (a: Spot): string => `${beside(a, "h")} ${f.hs[a.h]} and ${beside(a, "t")} ${f.ts[a.t]}`;
  const alt = [
    `${f.ts.length > 1 ? "Lines" : "Line"} ${list(f.ts)} ${f.ts.length > 1 ? "cross" : "crosses"} ${f.hs.length > 1 ? "lines" : "line"} ${list(f.hs)}.`,
    f.marked?.length ? `Lines ${list(f.marked.map((i) => f.hs[i]!))} are marked parallel.` : "",
    f.markedTs ? `Lines ${list(f.ts)} are marked parallel.` : "",
    ...f.angles.map((a) => (a.right ? `The angle ${where(a)} has a right-angle mark.` : a.label !== undefined ? `The angle ${where(a)} is labeled ${a.label.replace("°", " degrees")}.` : `Angle ${a.name} is ${where(a)}.`))
  ].filter(Boolean).join(" ");
  return geoSpec({ points, parts, alt, ...(f.notToScale ? { notToScale: true } : {}) });
}
/** A small turn, so the lines are not always level but "above" and "left" still read naturally. */
export const smallTurn = (rng: Rng): { turn: number; flip: boolean } => ({ turn: rng.pick([-25, -15, 0, 0, 15, 25, 90, 75]), flip: rng.int(0, 1) === 1 });
/** A size for the slanted angles that is clearly not a right angle. */
export const anySlant = (rng: Rng, lo = 50, hi = 130): number => { const n = rng.int(lo, hi - 17); return n < 82 ? n : n + 17; };
