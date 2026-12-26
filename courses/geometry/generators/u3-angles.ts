/** Unit 3 angle questions: 3.1 Parallel Lines & Transversals, 3.2 Proving Lines Parallel. */
import type { Rng } from "@vdm/math-kernel";
import { clearFigure, degTex, degText, lin, solveEqual, tries, type Cand, type QuestionType, type Slip, type Step } from "./kit.ts";
import { PAIR_NAME, anySlant, eight, isCongruentKind, linesFigure, relate, smallTurn, spot, twoLines, type Lines, type PairKind, type Quad, type Spot } from "./lines.ts";
import { REASON, type ReasonId } from "./proofs.ts";

const ang = (n: number): string => `$\\angle ${n}$`;
const two = (a: number, b: number): string => `$\\angle ${a}$ and $\\angle ${b}$`;
const ms = (n: number): string => `m\\angle ${n}`;
const deg = (n: number): string => `${n}^\\circ`;
/** UR and LL angles have the size of the slant. The other two have the supplement. */
const steep = (q: Quad): boolean => q === "UR" || q === "LL";
const slantFor = (s: Spot, m: number): number => (steep(s.q) ? m : 180 - m);
const sameSize = (a: Spot, b: Spot): boolean => steep(a.q) === steep(b.q);
const linesOf = (l: Lines): string => `lines $${l.hs[0]}$ and $${l.hs[1]}$`;
/** An angle size that is not close to a right angle. */
const anySize = (rng: Rng, lo = 38, hi = 142): number => anySlant(rng, lo, hi);

export interface Expr { a: number; b: number }
/** Two expressions with a whole-number x. They are equal, or they add to `total`. */
export interface Pairing { equal: boolean; x: number; one: Expr; two: Expr; m1: number; m2: number }
export function pairing(rng: Rng, kind: "equal" | "sum", total = 180): Pairing {
  return tries(() => {
    const x = rng.int(4, 24);
    const m1 = anySize(rng);
    const m2 = kind === "equal" ? m1 : total - m1;
    const [a1, a2] = [rng.int(2, 8), rng.int(2, 8)];
    const [b1, b2] = [m1 - a1 * x, m2 - a2 * x];
    if (a1 === a2 || b1 === 0 || b2 === 0 || Math.abs(b1) > 60 || Math.abs(b2) > 60 || x === m1 || x === m2) return null;
    // The commonest mistake must lead to a whole number too, so that it can be recognized and explained.
    const slip = kind === "equal" ? (180 - b1 - b2) / (a1 + a2) : (b2 - b1) / (a1 - a2);
    if (!Number.isInteger(slip) || slip === x || slip <= 0) return null;
    return { equal: kind === "equal", x, one: { a: a1, b: b1 }, two: { a: a2, b: b2 }, m1, m2 };
  }, kind === "equal" ? { equal: true, x: 15, one: { a: 5, b: -5 }, two: { a: 3, b: 25 }, m1: 70, m2: 70 } : { equal: false, x: 20, one: { a: 3, b: 10 }, two: { a: 5, b: 10 }, m1: 70, m2: 110 });
}
const at = (e: Expr, x: number): string => `${e.a}(${x}) ${e.b < 0 ? "-" : "+"} ${Math.abs(e.b)}`;
/** Solves the pairing one move at a time and checks it. */
export function solvePair(p: Pairing, why: string, total = 180): Step[] {
  if (p.equal) {
    const [big, small] = p.one.a > p.two.a ? [p.one, p.two] : [p.two, p.one];
    return solveEqual(big.a, big.b, small.a, small.b, why, `Check: $${at(big, p.x)} = ${p.m1}$ and $${at(small, p.x)} = ${p.m1}$.`);
  }
  const [a, b] = [p.one.a + p.two.a, p.one.b + p.two.b];
  const steps: Step[] = [
    { latex: `(${lin(p.one.a, p.one.b)}) + (${lin(p.two.a, p.two.b)}) = ${total}`, annotation: why },
    { latex: `${lin(a, b)} = ${total}`, annotation: "Combine like terms." }
  ];
  if (b !== 0) steps.push({ latex: `${lin(a, 0)} = ${total - b}`, annotation: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} ${b > 0 ? "from" : "to"} both sides.` });
  steps.push({ latex: `x = ${p.x}`, annotation: `Divide both sides by ${a}. Check: $${p.m1} + ${p.m2} = ${total}$.` });
  return steps;
}
const slipX = (p: Pairing): Slip => (p.equal
  ? { value: (180 - p.one.b - p.two.b) / (p.one.a + p.two.a), tag: "equal_pair_set_to_180", why: "You made the two angles add to 180°. This pair is congruent when the lines are parallel, so set the two expressions equal." }
  : { value: (p.two.b - p.one.b) / (p.one.a - p.two.a), tag: "same_side_set_equal", why: "You set the two angles equal. Same-side interior angles are supplementary when the lines are parallel, so they add to 180°." });

/** How to get from one angle to another, one fact at a time. */
function carry(l: Lines, from: Spot, to: Spot, a: number, b: number, m: number): Step[] {
  const direct = relate(l, from, to);
  const end = sameSize(from, to) ? m : 180 - m;
  const last = (how: string): Step => ({ latex: sameSize(from, to) ? `${ms(b)} = ${deg(m)}` : `${ms(b)} = ${deg(180)} - ${deg(m)} = ${deg(end)}`, annotation: how });
  if (direct && direct.kind !== "sameExt") {
    const word = isCongruentKind(direct.kind) ? "congruent" : "supplementary";
    const why = direct.kind === "vertical" || direct.kind === "linear" ? "" : ` Lines $${direct.lines[0]}$ and $${direct.lines[1]}$ are parallel, so the angles are ${word}.`;
    return [{ annotation: `${two(a, b)} are ${PAIR_NAME[direct.kind]}.${why || ` They are ${word}.`}` }, last(word === "congruent" ? "Congruent angles have equal measures." : "Supplementary angles add to 180°.")];
  }
  const steps: Step[] = [];
  let here = from;
  const move = (next: Spot, line: string, across: string) => {
    const done = next.h === to.h && next.t === to.t && next.q === to.q;
    steps.push({ annotation: done ? `Move along line $${across}$ to line $${line}$. ${ang(b)} is in the same position there, so the two are corresponding angles and are congruent.` : `Move along line $${across}$ to the angle in the same position at line $${line}$. The two are corresponding angles for parallel lines, so that angle also measures $${deg(m)}$.` });
    here = next;
  };
  if (here.h !== to.h) move(spot(to.h, here.t, here.q), l.hs[to.h]!, l.ts[here.t]!);
  if (here.t !== to.t) move(spot(to.h, to.t, here.q), l.ts[to.t]!, l.hs[to.h]!);
  const rest = relate(l, here, to);
  return [...steps, last(!rest ? "Congruent angles have equal measures." : rest.kind === "vertical" ? `That angle and ${ang(b)} are vertical angles, so they are congruent.` : `That angle and ${ang(b)} are a linear pair, so they add to 180°.`)];
}

/* ------------------------------ 3.1 ------------------------------ */
const ASKED: PairKind[] = ["corresponding", "altInt", "altExt", "sameInt"];
const WHERE: Record<PairKind, string> = {
  vertical: "Vertical angles are opposite each other at one crossing.",
  linear: "A linear pair is side by side at one crossing.",
  corresponding: "Corresponding angles are in the same position at the two crossings.",
  altInt: "Alternate interior angles are at different crossings, between the two lines, on opposite sides of the transversal.",
  altExt: "Alternate exterior angles are at different crossings, outside the two lines, on opposite sides of the transversal.",
  sameInt: "Same-side interior angles are at different crossings, between the two lines, on the same side of the transversal.",
  sameExt: "Same-side exterior angles are at different crossings, outside the two lines, on the same side of the transversal."
};
const allPairs = (l: Lines, s8: Spot[]) => s8.flatMap((a, i) => s8.slice(i + 1).flatMap((b, j) => { const p = relate(l, a, b); return p ? [{ a: i + 1, b: i + j + 2, kind: p.kind }] : []; }));

const pairName: QuestionType = {
  name: "pair_name", level: 1, weight: 2, drill: false,
  make(rng) {
    const [l, s8] = [twoLines(rng), eight(rng)];
    const ask = rng.pick(ASKED);
    const pairs = allPairs(l, s8);
    const one = (k: PairKind) => rng.pick(pairs.filter((p) => p.kind === k));
    const right = one(ask);
    const wrong = rng.shuffle((["corresponding", "altInt", "altExt", "sameInt", "vertical"] as PairKind[]).filter((k) => k !== ask)).slice(0, 3).map(one);
    const slant = anySlant(rng);
    return {
      prompt: `Line $${l.ts[0]}$ crosses ${linesOf(l)}. Which pair names ${PAIR_NAME[ask]}?`,
      visual: linesFigure({ ...l, slant, tilts: rng.int(0, 1) ? [0, rng.pick([-7, 7])] : [0, 0], angles: s8.map((s, i) => ({ ...s, name: String(i + 1) })), ...smallTurn(rng) }),
      answer: { k: "choice", choices: [{ text: two(right.a, right.b), right: true }, ...wrong.map((p): Cand => ({ text: two(p.a, p.b), tag: "pair_name_mixed", why: `${two(p.a, p.b)} are ${PAIR_NAME[p.kind]}. ${WHERE[p.kind]}` }))] },
      hints: [`"Interior" means between lines $${l.hs[0]}$ and $${l.hs[1]}$. "Exterior" means outside them.`, WHERE[ask]],
      steps: [
        { annotation: WHERE[ask] },
        { annotation: `Look at ${two(right.a, right.b)}. They fit every part of that description, so they are ${PAIR_NAME[ask]}.` }
      ]
    };
  }
};

const mustEqual: QuestionType = {
  name: "must_equal", level: 1, weight: 1, drill: false,
  make(rng) {
    const [l, s8] = [twoLines(rng), eight(rng)];
    const base = rng.int(1, 8);
    const from = s8[base - 1]!;
    const m = anySize(rng);
    const find = (k: PairKind) => s8.findIndex((s, i) => i !== base - 1 && relate(l, from, s)?.kind === k) + 1;
    const alt: PairKind = find("altInt") ? "altInt" : "altExt";
    const [v, c, a] = [find("vertical"), find("corresponding"), find(alt)];
    const side = rng.pick(s8.flatMap((s, i) => (relate(l, from, s)?.kind === "linear" ? [i + 1] : [])));
    const unsure = (n: number, k: PairKind): Cand => ({ text: ang(n), tag: "parallel_not_checked", why: `${two(base, n)} are ${PAIR_NAME[k]}. They are congruent only when the lines are parallel, and nothing says that $${l.hs[0]}$ and $${l.hs[1]}$ are.` });
    return {
      prompt: `Lines $${l.hs[0]}$ and $${l.hs[1]}$ are not marked parallel. If $${ms(base)} = ${deg(m)}$, which other angle must measure $${deg(m)}$?`,
      visual: linesFigure({ ...l, slant: slantFor(from, m), tilts: from.h === 0 ? [0, 6] : [6, 0], angles: s8.map((s, i) => ({ ...s, name: String(i + 1) })), ...smallTurn(rng) }),
      answer: { k: "choice", choices: [{ text: ang(v), right: true }, unsure(c, "corresponding"), unsure(a, alt), { text: ang(side), tag: "linear_pair_equal", why: `${two(base, side)} are a linear pair. They add to 180°, so ${ang(side)} measures $${deg(180 - m)}$.` }] },
      hints: ["Which angle facts are true even when two lines are not parallel?", `Look only at the crossing that has ${ang(base)}.`],
      steps: [
        { annotation: `The lines are not marked parallel, so facts about corresponding or alternate angles cannot be used.` },
        { latex: `${ms(v)} = ${ms(base)} = ${deg(m)}`, annotation: `${two(base, v)} are vertical angles. Vertical angles are always congruent.` }
      ]
    };
  }
};

/** Two spots that make the asked kind of pair, one at each line. */
function pairOfKind(rng: Rng, l: Lines, kinds: PairKind[]): { a: Spot; b: Spot; kind: PairKind } {
  const s8 = eight(rng);
  const kind = rng.pick(kinds);
  const p = rng.pick(allPairs(l, s8).filter((x) => x.kind === kind));
  const [a, b] = [s8[p.a - 1]!, s8[p.b - 1]!];
  return rng.int(0, 1) ? { a, b, kind } : { a: b, b: a, kind };
}
const pairWhy = (l: Lines, kind: PairKind): string => `The labeled angles are ${PAIR_NAME[kind]}, and lines $${l.hs[0]}$ and $${l.hs[1]}$ are parallel. So the angles are ${kind === "sameInt" ? "supplementary, and their measures add to 180°" : "congruent, and their measures are equal"}.`;

const solveX: QuestionType = {
  name: "solve_x", level: 2, weight: 3, drill: true,
  make(rng) {
    const l = twoLines(rng);
    const { a, b, kind } = pairOfKind(rng, l, ASKED);
    const equal = kind !== "sameInt";
    const p = pairing(rng, equal ? "equal" : "sum");
    return {
      prompt: `Lines $${l.hs[0]}$ and $${l.hs[1]}$ are parallel. The labeled angles measure $${degTex(p.one.a, p.one.b)}$ and $${degTex(p.two.a, p.two.b)}$. Find $x$.`,
      visual: clearFigure(() => linesFigure({ ...l, slant: slantFor(a, p.m1), marked: [0, 1], angles: [{ ...a, label: degText(p.one.a, p.one.b) }, { ...b, label: degText(p.two.a, p.two.b) }], ...smallTurn(rng) })),
      answer: { k: "number", value: p.x, slips: [slipX(p), { value: p.m1, tag: "angle_instead_of_x", why: `That is the measure of an angle. The question asks for $x$.` }] },
      hints: ["Name the pair first. Are the two angles between the lines or outside them? Are they on the same side of the transversal?", `These are ${PAIR_NAME[kind]}. For parallel lines, are they congruent or supplementary?`],
      steps: solvePair(p, pairWhy(l, kind))
    };
  }
};

const findAngle: QuestionType = {
  name: "find_angle", level: 2, weight: 3, drill: true,
  make(rng) {
    const l = twoLines(rng);
    const s8 = eight(rng);
    const show = { ...l, marked: [0, 1], angles: s8.map((s, i) => ({ ...s, name: String(i + 1) })), ...smallTurn(rng) };
    const head = `Lines $${l.hs[0]}$ and $${l.hs[1]}$ are parallel.`;
    if (rng.int(0, 1)) {
      const i = rng.int(1, 8);
      const from = s8[i - 1]!;
      const j = rng.pick(s8.flatMap((s, k) => (s.h !== from.h ? [k + 1] : [])));
      const to = s8[j - 1]!;
      const m = anySize(rng);
      const equal = sameSize(from, to);
      return {
        prompt: `${head} Angle ${i} measures ${m}°. Find the measure of angle ${j} in degrees.`,
        visual: linesFigure({ ...show, slant: slantFor(from, m) }),
        answer: { k: "number", value: equal ? m : 180 - m, slips: [equal ? { value: 180 - m, tag: "equal_pair_set_to_180", why: "You used angles that add to 180°. These two angles are congruent." } : { value: m, tag: "same_side_set_equal", why: "You made the two angles congruent. These two angles are supplementary, so they add to 180°." }] },
        hints: [`Find the angle at the other crossing that is in the same position as angle ${i}.`, `Corresponding angles are congruent when lines are parallel. Then compare that angle with angle ${j}.`],
        steps: carry(l, from, to, i, j, m)
      };
    }
    const kind = rng.pick(ASKED);
    const found = rng.pick(allPairs(l, s8).filter((x) => x.kind === kind));
    const [i, j] = rng.int(0, 1) ? [found.a, found.b] : [found.b, found.a];
    const equal = kind !== "sameInt";
    const p = pairing(rng, equal ? "equal" : "sum");
    const other = slipX(p);
    return {
      prompt: `${head} $${ms(i)} = ${degTex(p.one.a, p.one.b)}$ and $${ms(j)} = ${degTex(p.two.a, p.two.b)}$. Find the measure of angle ${i} in degrees.`,
      visual: linesFigure({ ...show, slant: slantFor(s8[i - 1]!, p.m1) }),
      answer: { k: "number", value: p.m1, slips: [{ value: p.x, tag: "stopped_at_x", why: `That is $x$. Put it back into $${lin(p.one.a, p.one.b)}$ to find the angle.` }, { ...other, value: p.one.a * other.value + p.one.b }, ...(equal ? [] : [{ value: p.m2, tag: "wrong_angle_reported", why: `That is the measure of angle ${j}. The question asks for angle ${i}.` }])] },
      hints: [`Name the pair made by angles ${i} and ${j}.`, `Angles ${i} and ${j} are ${PAIR_NAME[kind]}. Write an equation, solve for $x$, and then find the angle.`],
      steps: [...solvePair(p, `${two(i, j)} are ${PAIR_NAME[kind]}, and the lines are parallel. So they are ${equal ? "congruent" : "supplementary"}.`), { latex: `${ms(i)} = ${at(p.one, p.x)} = ${p.m1}`, annotation: `Put $x = ${p.x}$ into the expression for angle ${i}.` }]
    };
  }
};

const twoPairs: QuestionType = {
  name: "two_pairs", level: 3, weight: 2, drill: true,
  make(rng) {
    const l: Lines = { hs: [...rng.pick([["m", "n"], ["a", "b"], ["j", "k"]])], ts: [...rng.pick([["p", "q"], ["c", "d"], ["s", "t"]])] };
    const quads: Quad[] = ["UL", "UR", "LL", "LR"];
    const [h, t] = [rng.int(0, 1), rng.int(0, 1)];
    const goal = spot(1 - h, 1 - t, rng.pick(quads));
    const from = spot(h, t, rng.pick(quads));
    const head = `In the figure, $${l.hs[0]} \\parallel ${l.hs[1]}$ and $${l.ts[0]} \\parallel ${l.ts[1]}$.`;
    const base = { ...l, marked: [0, 1], markedTs: true, ...smallTurn(rng) };
    if (rng.int(0, 2) === 0) {
      const m = anySlant(rng, 55, 125);
      const equal = sameSize(from, goal);
      return {
        prompt: `${head} Angle 2 measures ${m}°. Find the measure of angle 1 in degrees.`,
        visual: linesFigure({ ...base, slant: slantFor(from, m), angles: [{ ...goal, name: "1" }, { ...from, name: "2" }] }),
        answer: { k: "number", value: equal ? m : 180 - m, slips: [equal ? { value: 180 - m, tag: "equal_pair_set_to_180", why: "You used a supplementary pair one time too many. Follow one pair of parallel lines at a time." } : { value: m, tag: "same_side_set_equal", why: "You treated angles 1 and 2 as congruent. Follow one pair of parallel lines at a time." }] },
        hints: ["Angles 1 and 2 are at crossings that share no line. Go through a third crossing.", `Start at angle 2. Move along line $${l.ts[from.t]}$ to line $${l.hs[goal.h]}$, and find the angle in the same position.`],
        steps: carry(l, from, goal, 2, 1, m)
      };
    }
    // Angles 2 and 3 share a line, and give x. Angle 1 is at the crossing across from angle 2.
    const mid = tries(() => { const s = rng.int(0, 1) ? spot(1 - h, t, rng.pick(quads)) : spot(h, 1 - t, rng.pick(quads)); const r = relate(l, from, s); return r && r.kind !== "sameExt" ? s : null; }, spot(1 - h, t, from.q));
    const kind = relate(l, from, mid)!.kind;
    const equal = isCongruentKind(kind);
    const p = tries(() => { const q = pairing(rng, equal ? "equal" : "sum"); return q.m1 >= 55 && q.m1 <= 125 ? q : null; }, equal ? { equal: true, x: 15, one: { a: 5, b: -5 }, two: { a: 3, b: 25 }, m1: 70, m2: 70 } : { equal: false, x: 20, one: { a: 3, b: 10 }, two: { a: 5, b: 10 }, m1: 70, m2: 110 });
    const value = sameSize(from, goal) ? p.m1 : 180 - p.m1;
    return {
      prompt: `${head} $${ms(2)} = ${degTex(p.one.a, p.one.b)}$ and $${ms(3)} = ${degTex(p.two.a, p.two.b)}$. Find the measure of angle 1 in degrees.`,
      visual: linesFigure({ ...base, slant: slantFor(from, p.m1), angles: [{ ...goal, name: "1" }, { ...from, name: "2" }, { ...mid, name: "3" }] }),
      answer: { k: "number", value, slips: [{ value: p.x, tag: "stopped_at_x", why: "That is $x$. Use it to find angle 2, and then angle 1." }, { value: 180 - value, tag: "same_side_set_equal", why: "Your $x$ may be right. Check whether angle 1 is congruent or supplementary to the angle you found." }] },
      hints: ["Use angles 2 and 3 first. Which pair of parallel lines do they compare?", `Angles 2 and 3 are ${PAIR_NAME[kind]}. Solve for $x$, find angle 2, and then use parallel lines to reach angle 1.`],
      steps: [...solvePair(p, `${two(2, 3)} are ${PAIR_NAME[kind]} for parallel lines, so they are ${equal ? "congruent" : "supplementary"}.`), { latex: `${ms(2)} = ${at(p.one, p.x)} = ${p.m1}`, annotation: `Put $x = ${p.x}$ into the expression for angle 2.` }, ...carry(l, from, goal, 2, 1, p.m1)]
    };
  }
};

/* ------------------------------ 3.2 ------------------------------ */
const CONV: Partial<Record<PairKind, ReasonId>> = { corresponding: "corrConv", altInt: "aiaConv", altExt: "aeaConv", sameInt: "ssiConv" };
const THM: Partial<Record<PairKind, ReasonId>> = { corresponding: "corr", altInt: "aia", altExt: "aea", sameInt: "ssi" };
const eq = (n: number, m: number): string => `$${ms(n)} = ${deg(m)}$`;
/** Whether "this angle measures v" proves the lines parallel, with a sentence that says why. */
function judge(l: Lines, from: Spot, i: number, to: Spot, j: number, m: number, v: number): { right: boolean; tag: string; why: string } {
  const p = relate(l, from, to);
  if (from.h === to.h) return { right: false, tag: "vertical_proves_parallel", why: `${two(i, j)} are ${PAIR_NAME[p!.kind]} at one crossing. ${p!.kind === "vertical" ? "Vertical angles are always congruent" : "A linear pair always adds to 180°"}, so this says nothing about line $${l.hs[1 - from.h]}$.` };
  // The callers use only named pairs at the other crossing.
  const same = isCongruentKind(p!.kind);
  const right = v === (same ? m : 180 - m);
  const name = `${two(i, j)} are ${PAIR_NAME[p!.kind]}`;
  if (right) return { right, tag: "", why: `${name}, and ${same ? "they are congruent" : `$${m} + ${v} = 180$, so they are supplementary`}. This proves that the lines are parallel.` };
  return { right, tag: same ? "equal_pair_set_to_180" : "same_side_set_equal", why: `${name}. They would have to be ${same ? "congruent" : "supplementary"} to prove that the lines are parallel, and these measures are not.` };
}
const crossed = (rng: Rng, l: Lines, s8: Spot[], from: Spot, m: number) => linesFigure({ ...l, slant: slantFor(from, m), tilts: from.h === 0 ? [0, rng.pick([-6, 6])] : [rng.pick([-6, 6]), 0], angles: s8.map((s, i) => ({ ...s, name: String(i + 1) })), notToScale: true, ...smallTurn(rng) });

const whichFact: QuestionType = {
  name: "which_fact", level: 1, weight: 2, drill: true,
  make(rng) {
    const [l, s8] = [twoLines(rng), eight(rng)];
    const i = rng.int(1, 8);
    const from = s8[i - 1]!;
    const m = anySize(rng);
    const facts = s8.flatMap((s, k) => (s.h !== from.h && relate(l, from, s) && relate(l, from, s)!.kind !== "sameExt" ? [k + 1] : []));
    const good = rng.pick(facts);
    const size = (j: number) => (sameSize(from, s8[j - 1]!) ? m : 180 - m);
    const bad = rng.pick(facts.filter((j) => j !== good));
    const near = (k: PairKind) => rng.pick(s8.flatMap((s, n) => (relate(l, from, s)?.kind === k ? [n + 1] : [])));
    const [v, side] = [near("vertical"), near("linear")];
    const pick = (j: number, val: number): Cand => { const r = judge(l, from, i, s8[j - 1]!, j, m, val); return { text: eq(j, val), right: r.right, tag: r.tag, why: r.why }; };
    return {
      prompt: `In the figure, $${ms(i)} = ${deg(m)}$. Which other fact proves that $${l.hs[0]} \\parallel ${l.hs[1]}$?`,
      visual: crossed(rng, l, s8, from, m),
      answer: { k: "choice", choices: [pick(good, size(good)), pick(bad, 180 - size(bad)), pick(v, m), pick(side, 180 - m)] },
      hints: [`The fact must tell you something about line $${l.hs[1 - from.h]}$, so look at the other crossing.`, "Name the pair. Corresponding and alternate pairs must be congruent. Same-side interior pairs must be supplementary."],
      steps: [
        { annotation: `Angle ${i} is at line $${l.hs[from.h]}$. A useful fact is about an angle at line $${l.hs[1 - from.h]}$.` },
        { annotation: judge(l, from, i, s8[good - 1]!, good, m, size(good)).why }
      ]
    };
  }
};

const whichReason: QuestionType = {
  name: "which_reason", level: 1, weight: 2, drill: true,
  make(rng) {
    const [l, s8] = [twoLines(rng), eight(rng)];
    const kind = rng.pick(ASKED);
    const p = rng.pick(allPairs(l, s8).filter((x) => x.kind === kind));
    const m = anySize(rng);
    const v = kind === "sameInt" ? 180 - m : m;
    const others = rng.shuffle(ASKED.filter((k) => k !== kind));
    const from = s8[p.a - 1]!;
    return {
      prompt: `In the figure, $${ms(p.a)} = ${deg(m)}$ and $${ms(p.b)} = ${deg(v)}$. Which reason proves that $${l.hs[0]} \\parallel ${l.hs[1]}$?`,
      visual: crossed(rng, l, s8, from, m),
      answer: { k: "choice", choices: [
        { text: REASON[CONV[kind]!], right: true },
        { text: REASON[THM[kind]!], tag: "theorem_converse_swap", why: "That theorem starts with parallel lines and ends with angles. Here you start with angles and end with parallel lines, so you need its converse." },
        ...others.slice(0, 2).map((k): Cand => ({ text: REASON[CONV[k]!], tag: "reason_mismatch", why: `${two(p.a, p.b)} are ${PAIR_NAME[kind]}, not ${PAIR_NAME[k]}.` }))
      ] },
      hints: ["What do you know first: that the lines are parallel, or how the angles compare?", `${WHERE[kind]} Check that this fits ${two(p.a, p.b)}.`],
      steps: [
        { annotation: `${two(p.a, p.b)} are ${PAIR_NAME[kind]}. They are ${kind === "sameInt" ? `supplementary, because $${m} + ${v} = 180$` : "congruent, because their measures are equal"}.` },
        { annotation: `You know about the angles and want to show that the lines are parallel. A theorem goes from parallel lines to angles. Its converse goes from angles to parallel lines, so the reason is the ${REASON[CONV[kind]!]}.` }
      ]
    };
  }
};

const xParallel: QuestionType = {
  name: "x_parallel", level: 2, weight: 3, drill: false,
  make(rng) {
    const l = twoLines(rng);
    const { a, b, kind } = pairOfKind(rng, l, ASKED);
    const equal = kind !== "sameInt";
    const p = pairing(rng, equal ? "equal" : "sum");
    return {
      prompt: `The labeled angles measure $${degTex(p.one.a, p.one.b)}$ and $${degTex(p.two.a, p.two.b)}$. For what value of $x$ must lines $${l.hs[0]}$ and $${l.hs[1]}$ be parallel?`,
      visual: clearFigure(() => linesFigure({ ...l, slant: slantFor(a, p.m1), tilts: a.h === 0 ? [0, 5] : [5, 0], angles: [{ ...a, label: degText(p.one.a, p.one.b) }, { ...b, label: degText(p.two.a, p.two.b) }], notToScale: true, ...smallTurn(rng) })),
      answer: { k: "number", value: p.x, slips: [{ ...slipX(p), why: equal ? "You made the two angles add to 180°. For this pair, congruent angles are what prove that the lines are parallel." : "You set the two angles equal. For same-side interior angles, a sum of 180° is what proves that the lines are parallel." }, { value: p.m1, tag: "angle_instead_of_x", why: "That is the measure of an angle. The question asks for $x$." }] },
      hints: ["What would have to be true about this pair of angles to prove that the lines are parallel?", `These are ${PAIR_NAME[kind]}. Use the converse of their theorem to write an equation.`],
      steps: solvePair(p, `The labeled angles are ${PAIR_NAME[kind]}. If they are ${equal ? "congruent" : "supplementary"}, the converse says that the lines are parallel.`)
    };
  }
};

const chooseAll: QuestionType = {
  name: "choose_all", level: 2, weight: 2, drill: false,
  make(rng) {
    const [l, s8] = [twoLines(rng), eight(rng)];
    const i = rng.int(1, 8);
    const from = s8[i - 1]!;
    const m = anySize(rng);
    const far = rng.shuffle(s8.flatMap((s, k) => { const r = relate(l, from, s); return s.h !== from.h && r && r.kind !== "sameExt" ? [k + 1] : []; }));
    const here = rng.shuffle(s8.flatMap((s, k) => (s.h === from.h && k !== i - 1 ? [k + 1] : [])));
    const size = (j: number) => (sameSize(from, s8[j - 1]!) ? m : 180 - m);
    const rights = Math.min(rng.int(2, 3), far.length);
    // Every named partner at the other crossing appears once. The other options are facts that cannot settle it.
    const cards = [...far.slice(0, rights).map((j) => ({ j, v: size(j) })), ...far.slice(rights, rights + 1).map((j) => ({ j, v: 180 - size(j) }))];
    for (const j of here) if (cards.length < 5) cards.push({ j, v: size(j) });
    const options = cards.sort((a, b) => a.j - b.j).map((c) => ({ ...c, r: judge(l, from, i, s8[c.j - 1]!, c.j, m, c.v) }));
    return {
      prompt: `In the figure, $${ms(i)} = ${deg(m)}$. Select every fact that would prove that lines $${l.hs[0]}$ and $${l.hs[1]}$ are parallel.`,
      visual: crossed(rng, l, s8, from, m),
      answer: { k: "all", options: options.map((o) => ({ text: eq(o.j, o.v), right: o.r.right })) },
      hints: [`A fact about the crossing that has angle ${i} is true for any lines. It cannot prove that two lines are parallel.`, "For each angle at the other crossing, name the pair. Then decide whether the angles should be congruent or supplementary."],
      steps: options.map((o) => ({ latex: `${ms(o.j)} = ${deg(o.v)}`, annotation: `${o.r.right ? "Yes." : "No."} ${o.r.why}` }))
    };
  }
};

const whichLines: QuestionType = {
  name: "which_lines", level: 3, weight: 2, drill: true,
  make(rng) {
    const hs = [...rng.pick([["a", "b", "c"], ["m", "n", "k"], ["j", "k", "n"], ["r", "s", "u"]])];
    const l: Lines = { hs, ts: ["t"] };
    const quads: Quad[] = ["UL", "UR", "LL", "LR"];
    const PAIRS = [[0, 1], [0, 2], [1, 2]] as const;
    const truth = rng.int(0, 3);
    const { spots, sizes } = tries(() => {
      const s = [0, 1, 2].map((h) => spot(h, 0, rng.pick(quads)));
      if (PAIRS.some(([a, b]) => !relate(l, s[a]!, s[b]!) || relate(l, s[a]!, s[b]!)!.kind === "sameExt")) return null;
      const u = anySlant(rng, 55, 125);
      // The third line's angle is a trap: it is off by a little, or it is the supplement.
      const off = rng.int(0, 1) ? 180 - u : u + rng.pick([-10, -5, 5, 10]);
      const slants = truth === 3 ? [u, off, rng.pick([u, off]) + rng.pick([-4, 4, 6, -6])] : [0, 1, 2].map((h) => ((PAIRS[truth] as readonly number[]).includes(h) ? u : off));
      if (new Set(slants).size !== (truth === 3 ? 3 : 2)) return null;
      const m = s.map((x, h) => (steep(x.q) ? slants[h]! : 180 - slants[h]!));
      // Two equal numbers alone must not give the pair away.
      if (truth !== 3 && rng.int(0, 1) && m[PAIRS[truth]![0]] === m[PAIRS[truth]![1]]) return null;
      return { spots: s, sizes: m };
    }, { spots: [spot(0, 0, "LR"), spot(1, 0, "UL"), spot(2, 0, "UL")], sizes: [[70, 70, 75], [70, 75, 70], [75, 70, 70], [70, 75, 80]][truth]! });
    const about = PAIRS.map(([a, b]) => {
      const k = relate(l, spots[a]!, spots[b]!)!.kind;
      const [x, y] = [sizes[a]!, sizes[b]!];
      const ok = isCongruentKind(k) ? x === y : x + y === 180;
      return { ok, line: `$${hs[a]}$ and $${hs[b]}$`, why: `For $${hs[a]}$ and $${hs[b]}$: ${two(a + 1, b + 1)} are ${PAIR_NAME[k]}. ${isCongruentKind(k) ? (ok ? `Both measure $${deg(x)}$, so the lines are parallel.` : `They measure $${deg(x)}$ and $${deg(y)}$. They are not congruent, so the lines are not parallel.`) : ok ? `$${x} + ${y} = 180$, so the lines are parallel.` : `$${x} + ${y} = ${x + y}$, not 180, so the lines are not parallel.`}` };
    });
    const right = about.findIndex((x) => x.ok);
    return {
      prompt: `In the figure, $${ms(1)} = ${deg(sizes[0]!)}$, $${ms(2)} = ${deg(sizes[1]!)}$ and $${ms(3)} = ${deg(sizes[2]!)}$. Which lines must be parallel?`,
      visual: linesFigure({ ...l, slant: anySlant(rng, 60, 120), tilts: rng.shuffle([0, 4, -4]), angles: spots.map((s, k) => ({ ...s, name: String(k + 1) })), notToScale: true, ...smallTurn(rng) }),
      answer: { k: "choice", ordered: true, choices: [
        ...about.map((x, k): Cand => ({ text: `$${hs[PAIRS[k]![0]]} \\parallel ${hs[PAIRS[k]![1]]}$ only`, right: x.ok, tag: "wrong_line_pair", why: x.why })),
        { text: "None of the lines", right: right < 0, tag: "no_pair_missed", why: right < 0 ? "" : `One pair does work. ${about[right]!.why}` }
      ] },
      hints: ["Test two lines at a time. There are three pairs to test.", "For each pair of lines, name the angle pair first. Equal measures prove parallel lines only for corresponding or alternate pairs."],
      steps: about.map((x) => ({ annotation: x.why }))
    };
  }
};

export const S31: readonly QuestionType[] = [pairName, mustEqual, solveX, findAngle, twoPairs];
export const S32: readonly QuestionType[] = [whichFact, whichReason, xParallel, chooseAll, whichLines];
