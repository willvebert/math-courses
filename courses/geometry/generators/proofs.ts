/**
 * Proofs about lines and angles: 13 families, and the logic that checks them.
 *
 * A family gives only a figure, the givens and one route. `supports` works out every way a reason can show a fact from
 * the figure itself, so the proof builder accepts every valid order and route, and a wrong choice is never secretly right.
 */
import type { Proof, VisualSpec } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import { PAIR_NAME, anySlant, linesFigure, relate, smallTurn, spot, type Lines, type PairKind, type Quad, type Spot } from "./lines.ts";

export type Fact = { k: "cong" | "supp"; a: number; b: number } | { k: "par" | "perp"; a: string; b: string };
export type ReasonId = "given" | "vertical" | "linear" | "corr" | "corrConv" | "aia" | "aiaConv" | "aea" | "aeaConv" | "ssi" | "ssiConv" | "trans" | "subst" | "congSupp" | "transPar" | "perpT" | "twoPerp";

/** In the order a list of reasons shows them: each theorem is beside its converse. */
export const REASON: Record<ReasonId, string> = {
  given: "Given",
  vertical: "Vertical Angles Theorem",
  linear: "Linear Pair Theorem",
  corr: "Corresponding Angles Theorem",
  corrConv: "Converse of the Corresponding Angles Theorem",
  aia: "Alternate Interior Angles Theorem",
  aiaConv: "Converse of the Alternate Interior Angles Theorem",
  aea: "Alternate Exterior Angles Theorem",
  aeaConv: "Converse of the Alternate Exterior Angles Theorem",
  ssi: "Same-Side Interior Angles Theorem",
  ssiConv: "Converse of the Same-Side Interior Angles Theorem",
  trans: "Transitive Property of Congruence",
  subst: "Substitution Property",
  congSupp: "Congruent Supplements Theorem",
  transPar: "Transitive Property of Parallel Lines",
  perpT: "Perpendicular Transversal Theorem",
  twoPerp: "Lines Perpendicular to the Same Line Theorem"
};
const ALL_REASONS = Object.keys(REASON) as ReasonId[];
/** The pair of angles each theorem, and its converse, is about. */
export const PAIR_OF: Partial<Record<ReasonId, PairKind>> = { vertical: "vertical", linear: "linear", corr: "corresponding", corrConv: "corresponding", aia: "altInt", aiaConv: "altInt", aea: "altExt", aeaConv: "altExt", ssi: "sameInt", ssiConv: "sameInt" };
export const CONVERSE: Partial<Record<ReasonId, ReasonId>> = { corr: "corrConv", corrConv: "corr", aia: "aiaConv", aiaConv: "aia", aea: "aeaConv", aeaConv: "aea", ssi: "ssiConv", ssiConv: "ssi" };
const THEOREMS: ReasonId[] = ["corr", "aia", "aea", "ssi"];
const CONVERSES: ReasonId[] = ["corrConv", "aiaConv", "aeaConv", "ssiConv"];

export const cong = (a: number, b: number): Fact => ({ k: "cong", a: Math.min(a, b), b: Math.max(a, b) });
export const supp = (a: number, b: number): Fact => ({ k: "supp", a: Math.min(a, b), b: Math.max(a, b) });
/** `m ∥ n`, always written in the figure's own order. */
export const par = (l: Lines, a: string, b: string): Fact => { const all = [...l.hs, ...l.ts]; return all.indexOf(a) < all.indexOf(b) ? { k: "par", a, b } : { k: "par", a: b, b: a }; };
export const perp = (a: string, b: string): Fact => ({ k: "perp", a, b });
const isLines = (f: Fact): f is Extract<Fact, { a: string }> => f.k === "par" || f.k === "perp";
export const key = (f: Fact): string => `${f.k}:${f.a}:${f.b}`;
export function say(f: Fact): string {
  if (f.k === "cong") return `$\\angle ${f.a} \\cong \\angle ${f.b}$`;
  if (f.k === "supp") return `$\\angle ${f.a}$ and $\\angle ${f.b}$ are supplementary`;
  return `$${f.a} ${f.k === "par" ? "\\parallel" : "\\perp"} ${f.b}$`;
}

export interface Scene extends Lines {
  /** `spots[0]` is angle 1. */
  spots: Spot[];
}
const pairOf = (s: Scene, a: number, b: number) => relate(s, s.spots[a - 1]!, s.spots[b - 1]!);

/** Every set of earlier facts from which `reason` shows `f` in this figure. An empty set means the figure alone is enough. */
export function supports(s: Scene, reason: ReasonId, f: Fact): Fact[][] {
  const n = s.spots.length;
  const angles = Array.from({ length: n }, (_, i) => i + 1);
  const others = [...s.hs, ...s.ts];
  const kind = PAIR_OF[reason];
  if (!isLines(f)) {
    const p = pairOf(s, f.a, f.b);
    if (reason === "vertical") return f.k === "cong" && p?.kind === "vertical" ? [[]] : [];
    if (reason === "linear") return f.k === "supp" && p?.kind === "linear" ? [[]] : [];
    if (THEOREMS.includes(reason)) return p?.kind === kind && f.k === (reason === "ssi" ? "supp" : "cong") ? [[par(s, ...p!.lines)]] : [];
    const rest = angles.filter((c) => c !== f.a && c !== f.b);
    if (reason === "trans" && f.k === "cong") return rest.map((c) => [cong(f.a, c), cong(c, f.b)]);
    if (reason === "subst" && f.k === "supp") return rest.flatMap((c) => [[supp(c, f.b), cong(f.a, c)], [supp(f.a, c), cong(c, f.b)]]);
    if (reason === "congSupp" && f.k === "cong") return [...rest.map((c) => [supp(f.a, c), supp(f.b, c)]), ...rest.flatMap((c) => rest.filter((d) => d !== c).map((d) => [supp(f.a, c), supp(f.b, d), cong(c, d)]))];
    return [];
  }
  if (f.k === "par") {
    if (CONVERSES.includes(reason)) {
      return angles.flatMap((a) => angles.filter((b) => b > a).flatMap((b) => {
        const p = pairOf(s, a, b);
        return p?.kind === kind && key(par(s, ...p!.lines)) === key(f) ? [[reason === "ssiConv" ? supp(a, b) : cong(a, b)]] : [];
      }));
    }
    const rest = others.filter((x) => x !== f.a && x !== f.b);
    if (reason === "transPar") return rest.map((c) => [par(s, f.a, c), par(s, c, f.b)]);
    if (reason === "twoPerp") return rest.map((c) => [perp(c, f.a), perp(c, f.b)]);
    return [];
  }
  if (reason === "perpT") return s.hs.filter((x) => x !== f.b).map((x) => [perp(f.a, x), par(s, x, f.b)]);
  return [];
}
/** The facts a line uses, when `reason` shows `f` from the facts above it; otherwise null. */
export function backing(s: Scene, reason: ReasonId, f: Fact, above: readonly Fact[]): Fact[] | null {
  const have = new Set(above.map(key));
  return supports(s, reason, f).find((needs) => needs.every((x) => have.has(key(x)))) ?? null;
}

export interface Line { fact: Fact; reason: ReasonId }
export interface Family {
  id: string;
  scene: Scene;
  givens: Fact[];
  prove: Fact;
  path: Line[];
  /** Reasons that never appear, such as the theorem the proof is about. */
  hidden: ReasonId[];
  /** Hint 1: what to aim for. */
  plan: string;
}
interface Template {
  id: string;
  hs: 2 | 3;
  ts: 1 | 2;
  spots: ReadonlyArray<readonly [number, number, Quad]>;
  build(l: Lines, L: (h: number) => string, T: (t: number) => string): { path: Line[]; hidden?: ReasonId[]; plan: string };
}
const g = (fact: Fact): Line => ({ fact, reason: "given" });
const by = (fact: Fact, reason: ReasonId): Line => ({ fact, reason });

export const TEMPLATES: readonly Template[] = [
  { id: "transversals", hs: 2, ts: 2, spots: [[0, 0, "UR"], [1, 0, "UR"], [1, 1, "LL"]],
    build: (l, L, T) => ({ path: [g(par(l, L(0), L(1))), by(cong(1, 2), "corr"), g(cong(1, 3)), by(cong(2, 3), "trans"), by(par(l, T(0), T(1)), "aiaConv")], plan: `Look for a pair of angles that lines $${T(0)}$ and $${T(1)}$ make with line $${L(1)}$. If that pair is congruent, a converse shows that the lines are parallel.` }) },
  { id: "across", hs: 2, ts: 2, spots: [[0, 0, "LL"], [0, 1, "LL"], [1, 1, "UR"]],
    build: (l, L, T) => ({ path: [g(par(l, T(0), T(1))), by(cong(1, 2), "corr"), g(cong(1, 3)), by(cong(2, 3), "trans"), by(par(l, L(0), L(1)), "aiaConv")], plan: `Look for a pair of angles that lines $${L(0)}$ and $${L(1)}$ make with line $${T(1)}$. If that pair is congruent, a converse shows that the lines are parallel.` }) },
  { id: "altExterior", hs: 2, ts: 1, spots: [[0, 0, "UL"], [1, 0, "UL"], [1, 0, "LR"]],
    build: (l, L) => ({ path: [g(par(l, L(0), L(1))), by(cong(1, 2), "corr"), by(cong(2, 3), "vertical"), by(cong(1, 3), "trans")], hidden: ["aea", "aeaConv"], plan: "Use $\\angle 2$ as a link. Show that it is congruent to $\\angle 1$ and also to $\\angle 3$." }) },
  { id: "altInterior", hs: 2, ts: 1, spots: [[0, 0, "LR"], [1, 0, "LR"], [1, 0, "UL"]],
    build: (l, L) => ({ path: [g(par(l, L(0), L(1))), by(cong(1, 2), "corr"), by(cong(2, 3), "vertical"), by(cong(1, 3), "trans")], hidden: ["aia", "aiaConv"], plan: "Use $\\angle 2$ as a link. Show that it is congruent to $\\angle 1$ and also to $\\angle 3$." }) },
  { id: "sameSide", hs: 2, ts: 1, spots: [[0, 0, "LR"], [1, 0, "UR"], [1, 0, "UL"]],
    build: (l, L) => ({ path: [g(par(l, L(0), L(1))), by(cong(1, 3), "aia"), by(supp(2, 3), "linear"), by(supp(1, 2), "subst")], hidden: ["ssi", "ssiConv"], plan: "Find an angle that is supplementary to $\\angle 2$ and congruent to $\\angle 1$. Then one can replace the other." }) },
  { id: "converseExterior", hs: 2, ts: 1, spots: [[0, 0, "UL"], [1, 0, "UL"], [1, 0, "LR"]],
    build: (l, L) => ({ path: [g(cong(1, 3)), by(cong(2, 3), "vertical"), by(cong(1, 2), "trans"), by(par(l, L(0), L(1)), "corrConv")], hidden: ["aea", "aeaConv"], plan: "Work backward. To show that the lines are parallel, first show that a pair of corresponding angles is congruent." }) },
  { id: "converseSameSide", hs: 2, ts: 1, spots: [[0, 0, "LR"], [1, 0, "UR"], [1, 0, "UL"]],
    build: (l, L) => ({ path: [g(supp(1, 2)), by(supp(2, 3), "linear"), by(cong(1, 3), "congSupp"), by(par(l, L(0), L(1)), "aiaConv")], hidden: ["ssi", "ssiConv"], plan: "Work backward. To show that the lines are parallel, first show that a pair of alternate interior angles is congruent." }) },
  { id: "gridCongruent", hs: 2, ts: 2, spots: [[0, 0, "UR"], [1, 0, "UR"], [1, 1, "UR"]],
    build: (l, L, T) => ({ path: [g(par(l, L(0), L(1))), by(cong(1, 2), "corr"), g(par(l, T(0), T(1))), by(cong(2, 3), "corr"), by(cong(1, 3), "trans")], plan: "Angles 1 and 3 are at different crossings of different lines. Use one pair of parallel lines to reach $\\angle 2$, and the other pair to go on to $\\angle 3$." }) },
  { id: "gridSupplementary", hs: 2, ts: 2, spots: [[0, 0, "LR"], [0, 1, "LR"], [1, 1, "UR"]],
    build: (l, L, T) => ({ path: [g(par(l, T(0), T(1))), by(cong(1, 2), "corr"), g(par(l, L(0), L(1))), by(supp(2, 3), "ssi"), by(supp(1, 3), "subst")], plan: "Angles 1 and 3 share no line that crosses both. Link each of them to $\\angle 2$, one pair of parallel lines at a time." }) },
  { id: "threeAngles", hs: 3, ts: 1, spots: [[0, 0, "UR"], [1, 0, "UR"], [2, 0, "LL"]],
    build: (l, L) => ({ path: [g(cong(1, 2)), g(cong(2, 3)), by(cong(1, 3), "trans"), by(par(l, L(0), L(2)), "aeaConv")], plan: `Look for a pair of angles at lines $${L(0)}$ and $${L(2)}$. Both of those angles are linked to $\\angle 2$.` }) },
  { id: "threeLines", hs: 3, ts: 1, spots: [[0, 0, "LR"], [1, 0, "UL"]],
    build: (l, L) => ({ path: [g(cong(1, 2)), by(par(l, L(0), L(1)), "aiaConv"), g(par(l, L(1), L(2))), by(par(l, L(0), L(2)), "transPar")], plan: `Line $${L(1)}$ is the link. Show that $${L(0)}$ is parallel to it, then use the parallel lines you are given.` }) },
  { id: "threeLinesAngles", hs: 3, ts: 1, spots: [[1, 0, "LR"], [2, 0, "UL"]],
    build: (l, L) => ({ path: [g(par(l, L(0), L(1))), g(par(l, L(0), L(2))), by(par(l, L(1), L(2)), "transPar"), by(cong(1, 2), "aia")], plan: `Angles 1 and 2 are at lines $${L(1)}$ and $${L(2)}$. What would you need to know about those two lines?` }) },
  { id: "perpendicular", hs: 3, ts: 1, spots: [],
    build: (l, L, T) => ({ path: [g(perp(T(0), L(0))), g(perp(T(0), L(1))), by(par(l, L(0), L(1)), "twoPerp"), g(par(l, L(1), L(2))), by(par(l, L(0), L(2)), "transPar")], plan: `Line $${T(0)}$ is perpendicular to two of the lines. Start with what that says about those two lines.` }) }
];

const NAMES3 = [["m", "n", "k"], ["a", "b", "c"], ["r", "s", "u"], ["j", "k", "n"]] as const;
const NAMES2 = [["m", "n"], ["a", "b"], ["j", "k"], ["r", "s"]] as const;
const CROSS2 = [["p", "q"], ["c", "d"], ["x", "y"]] as const;
const flipQ = (q: Quad, ud: boolean, lr: boolean): Quad => `${ud ? (q[0] === "U" ? "L" : "U") : q[0]}${lr ? (q[1] === "L" ? "R" : "L") : q[1]}` as Quad;

/** One family with its own letters, figure and mirror image. Angle numbers follow the template, which the plan names. */
export function makeFamily(rng: Rng, t: Template): Family & { figure: VisualSpec } {
  const [ud, lr] = [rng.int(0, 1) === 1, rng.int(0, 1) === 1];
  const hs: string[] = [...(t.hs === 3 ? rng.pick(NAMES3) : rng.pick(NAMES2))];
  const ts: string[] = t.ts === 2 ? [...rng.pick(CROSS2)] : ["t"];
  const [L, T] = [(h: number) => hs[ud ? t.hs - 1 - h : h]!, (i: number) => ts[lr ? t.ts - 1 - i : i]!];
  // A mirror image keeps every relationship: lines, places and sides all swap together.
  const spots = t.spots.map(([h, i, q]) => spot(ud ? t.hs - 1 - h : h, lr ? t.ts - 1 - i : i, flipQ(q, ud, lr)));
  const raw = t.build({ hs, ts }, L, T);
  // Angle numbers are mixed too, so the same proof does not always end at angle 3.
  const order = rng.shuffle(spots.map((_, i) => i + 1));
  const num = (n: number): number => order[n - 1]!;
  const scene: Scene = { hs, ts, spots: spots.map((_, i) => spots[order.indexOf(i + 1)]!) };
  const swap = (f: Fact): Fact => (isLines(f) ? f : f.k === "cong" ? cong(num(f.a), num(f.b)) : supp(num(f.a), num(f.b)));
  const path = raw.path.map((x) => ({ ...x, fact: swap(x.fact) }));
  const hidden = raw.hidden ?? [];
  const plan = raw.plan.replace(/(\\angle |Angles )(\d)(?: and (\d))?/g, (_, word: string, a: string, b?: string) => `${word}${b ? [num(Number(a)), num(Number(b))].sort().join(" and ") : num(Number(a))}`);
  const givens = path.filter((x) => x.reason === "given").map((x) => x.fact);
  const parallel = givens.filter((f) => f.k === "par");
  const upright = t.id === "perpendicular";
  const marked = hs.flatMap((n, i) => (parallel.some((f) => f.a === n || f.b === n) ? [i] : []));
  const figure = linesFigure({
    hs, ts,
    slant: upright ? 90 : anySlant(rng, 55, 125),
    angles: upright ? [0, 1].map((h) => ({ h: hs.indexOf(L(h)), t: 0, q: "UR" as const, right: true })) : scene.spots.map((s, i) => ({ ...s, name: String(i + 1) })),
    ...(marked.length > 0 ? { marked } : {}),
    markedTs: parallel.some((f) => ts.includes(String(f.a))),
    ...smallTurn(rng)
  });
  return { id: t.id, scene, givens, prove: path[path.length - 1]!.fact, path, hidden, plan, figure };
}

/** The same proof in another order in which every line still follows from the lines above it. */
export function reorder(rng: Rng, f: Family): Line[] {
  const left = [...f.path];
  const out: Line[] = [];
  while (left.length > 0) {
    const ready = left.filter((x) => (left.length === 1 || key(x.fact) !== key(f.prove)) && (x.reason === "given" || backing(f.scene, x.reason, x.fact, out.map((o) => o.fact))));
    const next = rng.pick(ready);
    out.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return out;
}

const both = (f: Fact): string => `$\\angle ${f.a}$ and $\\angle ${f.b}$`;
const lines = (f: Fact): string => `$${f.a}$ and $${f.b}$`;

/** Why a supported line is right, in words. */
export function because(s: Scene, x: Line, above: readonly Fact[]): string {
  if (x.reason === "given") return `${say(x.fact)} is given.`;
  const used = backing(s, x.reason, x.fact, above) ?? [];
  const pair = isLines(x.fact) ? null : pairOf(s, x.fact.a, x.fact.b);
  const name = REASON[x.reason];
  switch (x.reason) {
    case "vertical": return `${both(x.fact)} are opposite each other where two lines cross, so they are vertical angles. By the ${name}, ${say(x.fact)}.`;
    case "linear": return `${both(x.fact)} are side by side and form a straight line, so they are a linear pair. By the ${name}, they are supplementary.`;
    case "corr": case "aia": case "aea": case "ssi": return `${both(x.fact)} are ${PAIR_NAME[pair!.kind]} where line $${pair!.across}$ crosses ${lines(used[0]!)}. Since ${say(used[0]!)}, the ${name} says that ${x.reason === "ssi" ? "they are supplementary" : say(x.fact)}.`;
    case "corrConv": case "aiaConv": case "aeaConv": case "ssiConv": { const p = pairOf(s, Number(used[0]!.a), Number(used[0]!.b))!; return `${both(used[0]!)} are ${PAIR_NAME[p.kind]} for lines ${lines(x.fact)}, and they are ${x.reason === "ssiConv" ? "supplementary" : "congruent"}. By the ${name.replace("Converse", "converse")}, ${say(x.fact)}.`; }
    case "trans": return `${say(used[0]!)} and ${say(used[1]!)}. Both angles are congruent to the same angle, so ${say(x.fact)} by the ${name}.`;
    case "subst": return `${say(used[0]!)}, so their measures add to $180^\\circ$. Since ${say(used[1]!)}, one measure can replace the other in that sum. So ${say(x.fact)}.`;
    case "congSupp": return `${say(used[0]!)}, and ${say(used[1]!)}. Two angles that are supplementary to the same angle are congruent, so ${say(x.fact)}.`;
    case "transPar": return `${say(used[0]!)} and ${say(used[1]!)}. Two lines parallel to the same line are parallel to each other, so ${say(x.fact)}.`;
    case "twoPerp": return `${say(used[0]!)} and ${say(used[1]!)}. In a plane, two lines perpendicular to the same line are parallel, so ${say(x.fact)}.`;
    default: return `${say(used[0]!)} and ${say(used[1]!)}. In a plane, a line perpendicular to one of two parallel lines is perpendicular to the other, so ${say(x.fact)}.`;
  }
}

/** The mistake in giving this reason for this fact, when the lines above do not support it. */
export function mismatch(f: Family, x: Line, above: readonly Fact[]): { tag: string; why: string } {
  const { scene: s } = f;
  const options = supports(s, x.reason, x.fact);
  const name = REASON[x.reason];
  if (x.reason === "given") return { tag: "reason_mismatch", why: `${say(x.fact)} is not one of the given facts. It has to be shown.` };
  if (options.length > 0) {
    if (options.every((n) => n.some((y) => key(y) === key(f.prove)))) return { tag: "circular_reasoning", why: `The ${name} would start from ${say(f.prove)}, and that is what the proof is trying to show.` };
    const have = new Set(above.map(key));
    const gap = options.map((n) => n.filter((y) => !have.has(key(y)))).sort((a, b) => a.length - b.length)[0]!;
    return { tag: "missing_line", why: `The ${name} would need ${gap.map(say).join(" and ")} on a line above, and no line above says that.` };
  }
  const other = CONVERSE[x.reason];
  if (isLines(x.fact)) {
    if (THEOREMS.includes(x.reason)) return { tag: "theorem_converse_swap", why: `The ${name} starts from parallel lines and ends with angles. This statement is about parallel lines, so it needs a converse.` };
    if (CONVERSES.includes(x.reason)) return { tag: "reason_mismatch", why: `That converse needs a pair of ${PAIR_NAME[PAIR_OF[x.reason]!]} for lines ${lines(x.fact)}. No such pair is numbered in this figure.` };
    if (x.reason === "trans") return { tag: "reason_mismatch", why: `The ${name} links congruent angles. This statement is about two lines.` };
    if (x.reason === "transPar") return { tag: "reason_mismatch", why: `The ${name} links parallel lines. This statement says that two lines are perpendicular.` };
    if (x.reason === "perpT") return { tag: "theorem_converse_swap", why: `The ${name} ends with perpendicular lines. This statement is about parallel lines.` };
    if (x.reason === "twoPerp") return { tag: "theorem_converse_swap", why: `The ${name} ends with parallel lines. This statement is about perpendicular lines.` };
    return { tag: "reason_mismatch", why: `The ${name} is about angles. This statement is about two lines.` };
  }
  if (CONVERSES.includes(x.reason)) return { tag: "theorem_converse_swap", why: `A converse ends with parallel lines. This statement is about ${both(x.fact)}, so it needs the ${REASON[other!]} or another reason that ends with angles.` };
  const p = pairOf(s, x.fact.a, x.fact.b);
  const what = p ? PAIR_NAME[p.kind] : null;
  if (THEOREMS.includes(x.reason) && p?.kind === PAIR_OF[x.reason]) return { tag: "same_side_set_equal", why: x.reason === "ssi" ? `The ${name} shows that angles are supplementary, not congruent.` : `The ${name} shows that angles are congruent, not supplementary.` };
  if (x.reason === "vertical") return { tag: "reason_mismatch", why: what === PAIR_NAME.vertical ? "Vertical angles are congruent. This statement says something else about them." : `Vertical angles share one vertex and are formed by the same two lines, opposite each other. ${both(x.fact)} are not placed that way.` };
  if (x.reason === "linear") return { tag: "reason_mismatch", why: what === PAIR_NAME.linear ? "A linear pair is supplementary. This statement says something else about the angles." : `A linear pair is two angles side by side that form a straight line. ${both(x.fact)} are not placed that way.` };
  if (THEOREMS.includes(x.reason)) return { tag: "reason_mismatch", why: `${both(x.fact)} are ${what ? (p!.kind === "linear" ? "a linear pair" : what) : "at different crossings of different lines"}. They are not ${PAIR_NAME[PAIR_OF[x.reason]!]}.` };
  if (x.reason === "subst") return { tag: "substitution_transitive", why: "Substitution replaces a measure inside a sum or an equation. This statement links two angles that are each congruent to a third angle." };
  if (x.reason === "trans") return { tag: "substitution_transitive", why: "The Transitive Property of Congruence can only show that angles are congruent. This statement says that angles are supplementary." };
  if (x.reason === "congSupp") return { tag: "reason_mismatch", why: "The Congruent Supplements Theorem shows that angles are congruent. This statement says that angles are supplementary." };
  return { tag: "reason_mismatch", why: `The ${name} is about lines. This statement is about two angles.` };
}

/** Reasons a family can offer. The hidden ones are left out, because they would make the proof one line long. */
export const reasonPool = (f: Family): ReasonId[] => {
  const about = (r: ReasonId): boolean => (r === "transPar" ? f.scene.hs.length > 2 : r === "perpT" || r === "twoPerp" ? f.scene.spots.length === 0 : f.scene.spots.length > 0 || CONVERSES.includes(r));
  return ALL_REASONS.filter((r) => r !== "given" && !f.hidden.includes(r) && (about(r) || f.path.some((x) => x.reason === r)));
};
/** Statements about this figure that could be chosen by mistake. */
export function statementPool(f: Family): Fact[] {
  const { scene: s } = f;
  const n = s.spots.length;
  const pairs = Array.from({ length: n }, (_, i) => i + 1).flatMap((a) => Array.from({ length: n - a }, (_, i) => a + i + 1).map((b) => [a, b] as const));
  const across = [s.hs, s.ts].flatMap((set) => set.flatMap((a, i) => set.slice(i + 1).map((b) => par(s, a, b))));
  return [...pairs.flatMap(([a, b]) => [cong(a, b), supp(a, b)]), ...across, ...(n === 0 ? s.hs.map((h) => perp(s.ts[0]!, h)) : n < 3 ? [par(s, s.hs[0]!, s.ts[0]!)] : [])];
}

/** The proof-builder question for a family: its statements, its reasons and every rule that is true in the figure. */
export function toProof(rng: Rng, f: Family): Proof {
  const own = f.path.map((x) => x.fact);
  const spare = rng.shuffle(statementPool(f).filter((x) => !own.some((o) => key(o) === key(x)))).slice(0, 2);
  const facts = rng.shuffle([...own, ...spare]);
  const used = new Set(f.path.map((x) => x.reason));
  // Every converse sits beside its theorem, and two more reasons do not belong.
  for (const r of [...used]) { const c = CONVERSE[r]; if (c && !f.hidden.includes(c)) used.add(c); }
  for (const r of rng.shuffle(reasonPool(f).filter((x) => !used.has(x) && !CONVERSE[x])).slice(0, 2)) used.add(r);
  if (used.size < 7) { const more = rng.shuffle(THEOREMS.filter((r) => !used.has(r) && !f.hidden.includes(r)))[0]; if (more) used.add(more).add(CONVERSE[more]!); }
  used.add("given");
  const reasons = ALL_REASONS.filter((r) => used.has(r));
  const S = new Map(facts.map((x, i) => [key(x), `s${i + 1}`]));
  const R = (r: ReasonId): string => `r${reasons.indexOf(r) + 1}`;
  const rules = reasons.filter((r) => r !== "given").flatMap((r) => facts.flatMap((x) => supports(f.scene, r, x).filter((n) => n.every((y) => S.has(key(y)))).map((n) => ({ reason: R(r), needs: n.map((y) => S.get(key(y))!), shows: S.get(key(x))! }))));
  const mistakes = reasons.filter((r) => r !== "given").flatMap((r) => own.filter((x) => supports(f.scene, r, x).length === 0).map((x) => { const m = mismatch(f, { fact: x, reason: r }, own); return { statement: S.get(key(x))!, reason: R(r), tag: m.tag, feedback: m.why }; }));
  return {
    statements: facts.map((x) => ({ id: S.get(key(x))!, text: say(x) })),
    reasons: reasons.map((r) => ({ id: R(r), text: REASON[r] })),
    givens: f.givens.map((x) => S.get(key(x))!),
    givenReason: R("given"),
    prove: S.get(key(f.prove))!,
    rules,
    mistakes,
    answer: f.path.map((x) => ({ statement: S.get(key(x.fact))!, reason: R(x.reason) }))
  };
}
