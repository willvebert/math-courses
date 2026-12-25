/** Unit 2 generators: linear equations, lines, linear models, systems, sequences. */
import { Rational } from "@vdm/math-kernel";
import { gcd, metaOf, tracesMatch, type SkillGen } from "./kit.ts";
import { par, undo } from "./util.ts";
import { attempt, money, numDraft, polyTex, ratio, readItem, textDraft, whole } from "./build.ts";

const term = (c: number, v: string): string => (c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`);
const lin = (a: number, b: number, v = "x"): string => (b === 0 ? term(a, v) : `${term(a, v)} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`);
const flip = (op: string): string => (op === "<" ? ">" : op === "<=" ? ">=" : op === ">" ? "<" : "<=");
const sym = (op: string): string => (op === "<=" ? "\\le" : op === ">=" ? "\\ge" : op);
const ceilDiv = (n: number, d: number): number => Math.ceil(n / d);

/* ---------- U2.S1 · linear equations, inequalities, literal equations, expression targets ---------- */

/** ax + by = c is given; the question asks for K - m(ax + by). */
const s1Pair = {
  plus: (q: any) => q.K + q.m * q.c,
  stop: (q: any) => q.m * q.c,
  noFactor: (q: any) => q.K - q.c,
  reversed: (q: any) => q.m * q.c - q.K,
  bothSlips: (q: any) => q.K + q.c,
  oneExtra: (q: any) => q.K - (q.m + 1) * q.c,
  wrongTimes: (q: any) => q.m * q.K - q.c
};
const xy = (a: number, b: number): string => `${term(a, "x")} ${b < 0 ? "-" : "+"} ${term(Math.abs(b), "y")}`;
const s1Ineq = {
  noFlip: (q: any) => `x ${sym(q.op)} ${q.t}`,
  negVal: (q: any) => (q.t === 0 ? null : `x ${sym(flip(q.op))} ${-q.t}`),
  addB: (q: any) => { const v = ratio(q.c + q.b, q.a); return v === null || v === q.t ? null : `x ${sym(flip(q.op))} ${v}`; },
  noDivide: (q: any) => (q.c - q.b === q.t ? null : `x ${sym(flip(q.op))} ${q.c - q.b}`),
  noFlipNeg: (q: any) => (q.t === 0 ? null : `x ${sym(q.op)} ${-q.t}`)
};
const LIT_SETS = [["F", "m", "t", "d"], ["P", "r", "n", "c"], ["A", "k", "x", "h"], ["V", "a", "w", "b"], ["C", "p", "u", "e"]] as const;
/** `first` and `then` undo the operations on the unknown in order; `mid` is the equation between them. */
type LitT = { first: (L: readonly string[]) => string; then: (L: readonly string[]) => string; mid: (L: readonly string[]) => string; formula: (L: readonly string[]) => string; fwd: (t: number, m: number, d: number) => number; items: Record<string, { text: (L: readonly string[]) => string; fn: (F: number, m: number, d: number) => number }> };
const fr = (n: string, d: string): string => `\\frac{${n}}{${d}}`;
const LIT: Record<string, LitT> = {
  paren: {
    first: ([, m]) => `Divide both sides by $${m}$`, then: ([, , , d]) => `Subtract $${d}$ from both sides`, mid: ([F, m, t, d]) => `${fr(F!, m!)} = ${t} + ${d}`,
    formula: ([F, m, t, d]) => `${F} = ${m}(${t} + ${d})`, fwd: (t, m, d) => m * (t + d),
    items: {
      key: { text: ([F, m, t, d]) => `${t} = ${fr(F!, m!)} - ${d}`, fn: (F, m, d) => F / m - d },
      sign: { text: ([F, m, t, d]) => `${t} = ${fr(F!, m!)} + ${d}`, fn: (F, m, d) => F / m + d },
      subOnly: { text: ([F, m, t, d]) => `${t} = ${fr(`${F} - ${d}`, m!)}`, fn: (F, m, d) => (F - d) / m },
      mult: { text: ([F, m, t, d]) => `${t} = ${F}${m} - ${d}`, fn: (F, m, d) => F * m - d },
      inv: { text: ([F, m, t, d]) => `${t} = ${fr(m!, F!)} - ${d}`, fn: (F, m, d) => m / F - d },
      addIn: { text: ([F, m, t, d]) => `${t} = ${fr(`${F} + ${d}`, m!)}`, fn: (F, m, d) => (F + d) / m },
      dropD: { text: ([F, m, t]) => `${t} = ${fr(F!, m!)}`, fn: (F, m) => F / m }
    }
  },
  plain: {
    first: ([, , , d]) => `Subtract $${d}$ from both sides`, then: ([, m]) => `Divide both sides by $${m}$`, mid: ([F, m, t, d]) => `${F} - ${d} = ${m}${t}`,
    formula: ([F, m, t, d]) => `${F} = ${m}${t} + ${d}`, fwd: (t, m, d) => m * t + d,
    items: {
      key: { text: ([F, m, t, d]) => `${t} = ${fr(`${F} - ${d}`, m!)}`, fn: (F, m, d) => (F - d) / m },
      sign: { text: ([F, m, t, d]) => `${t} = ${fr(`${F} + ${d}`, m!)}`, fn: (F, m, d) => (F + d) / m },
      noDiv: { text: ([F, , t, d]) => `${t} = ${F} - ${d}`, fn: (F, _m, d) => F - d },
      subLate: { text: ([F, m, t, d]) => `${t} = ${fr(F!, m!)} - ${d}`, fn: (F, m, d) => F / m - d },
      inv: { text: ([F, m, t, d]) => `${t} = ${fr(m!, `${F} - ${d}`)}`, fn: (F, m, d) => m / (F - d) },
      mult: { text: ([F, m, t, d]) => `${t} = ${m}(${F} - ${d})`, fn: (F, m, d) => m * (F - d) },
      dropD: { text: ([F, m, t]) => `${t} = ${fr(F!, m!)}`, fn: (F, m) => F / m }
    }
  },
  frac: {
    first: ([, , , d]) => `Subtract $${d}$ from both sides`, then: ([, m]) => `Multiply both sides by $${m}$`, mid: ([F, m, t, d]) => `${F} - ${d} = ${fr(t!, m!)}`,
    formula: ([F, m, t, d]) => `${F} = ${fr(t!, m!)} + ${d}`, fwd: (t, m, d) => t / m + d,
    items: {
      key: { text: ([F, m, t, d]) => `${t} = ${m}(${F} - ${d})`, fn: (F, m, d) => m * (F - d) },
      divide: { text: ([F, m, t, d]) => `${t} = ${fr(`${F} - ${d}`, m!)}`, fn: (F, m, d) => (F - d) / m },
      lateMult: { text: ([F, m, t, d]) => `${t} = ${m}${F} - ${d}`, fn: (F, m, d) => m * F - d },
      sign: { text: ([F, m, t, d]) => `${t} = ${m}(${F} + ${d})`, fn: (F, m, d) => m * (F + d) },
      noM: { text: ([F, , t, d]) => `${t} = ${F} - ${d}`, fn: (F, _m, d) => F - d },
      dropD: { text: ([F, m, t]) => `${t} = ${m}${F}`, fn: (F, m) => m * F }
    }
  }
};
const LIT_TRACE: Record<string, (L: readonly string[]) => string> = {
  sign: ([, , , d]) => `This adds $${d}$. The formula already adds $${d}$, so subtract to undo it.`,
  subOnly: ([, m, , d]) => `This subtracts $${d}$ before dividing. The $${d}$ is inside the parentheses, so divide by $${m}$ first.`,
  mult: ([, m, t]) => `This multiplies by $${m}$. The formula already multiplies $${t}$ by $${m}$, so divide to undo it.`,
  inv: ([, m]) => `This fraction is upside down. Dividing by $${m}$ puts it in the denominator.`,
  addIn: ([, m, , d]) => `This adds $${d}$ and then divides. Divide by $${m}$ first, and then subtract $${d}$.`,
  dropD: ([, , , d]) => `This leaves out the $${d}$.`,
  noDiv: ([, m, t]) => `This equals $${m}${t}$, not $${t}$. Divide by $${m}$ as well.`,
  subLate: ([F, m, , d]) => `This divides only $${F}$ by $${m}$. All of $${F} - ${d}$ has to be divided.`,
  divide: ([, m, t]) => `This divides by $${m}$. The formula already divides $${t}$ by $${m}$, so multiply to undo it.`,
  lateMult: ([F, m, , d]) => `This multiplies only $${F}$ by $${m}$. All of $${F} - ${d}$ has to be multiplied.`,
  noM: ([, m, t]) => `This equals $${fr(t!, m!)}$, not $${t}$. Multiply by $${m}$ as well.`
};
const LIT_TAG: Record<string, [string, "stop-early" | "sign-slip" | "inverted" | "wrong-operation" | "missing-term" | "wrong-base" | "rule-almost-right" | "wrong-side" | "read-input"]> = {
  sign: ["distribute_negative_dropped", "sign-slip"], subOnly: ["factor_missed_gcf", "rule-almost-right"], mult: ["answered_intermediate_value", "inverted"],
  inv: ["wrong_target_quantity", "wrong-side"], addIn: ["distribute_negative_dropped", "wrong-operation"], dropD: ["answered_intermediate_value", "missing-term"],
  noDiv: ["answered_intermediate_value", "stop-early"], subLate: ["factor_missed_gcf", "rule-almost-right"], divide: ["answered_intermediate_value", "inverted"],
  lateMult: ["factor_missed_gcf", "wrong-base"], noM: ["wrong_target_quantity", "read-input"]
};
const litFor = (q: any): LitT => LIT[q.tpl] as LitT;
const s1Lit: Record<string, (q: any) => string | null> = Object.fromEntries(
  [...new Set(Object.values(LIT).flatMap((t) => Object.keys(t.items)))].filter((k) => k !== "key").map((k) => [k, (q: any) => litFor(q).items[k]?.text(q.v) ?? null])
);

export const u2s1: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(
        () => ({ a: rng.int(2, 7), b: rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]), c: rng.pick([-7, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9]), m: rng.int(2, 4), K: rng.int(8, 30) }),
        (q) => {
          const key = q.K - q.m * q.c, inner = q.m * q.c;
          if (key === 0) return null;
          return numDraft({
            variant: "pairTarget", level: 3, steps: 2, closer: "value", key, params: q, errs: s1Pair,
            specs: [
              { why: "plus", tag: "distribute_negative_dropped", trace: "Added the multiple instead of subtracting it.", recipe: "sign-slip" },
              { why: "stop", tag: "answered_intermediate_value", trace: "Found the value of the variable part and stopped.", recipe: "stop-early" },
              { why: "noFactor", tag: "wrong_target_quantity", trace: "Subtracted the given value without multiplying it.", recipe: "missing-term" },
              { why: "reversed", tag: "wrong_target_quantity", trace: "Subtracted in the wrong order.", recipe: "inverted" },
              { why: "bothSlips", tag: "distribute_negative_dropped", trace: "Added the given value and did not multiply it.", recipe: "wrong-operation" },
              { why: "oneExtra", tag: "answered_intermediate_value", trace: `Subtracted ${q.m + 1} times the given value instead of ${q.m} times.`, recipe: "off-by-one" },
              { why: "wrongTimes", tag: "wrong_target_quantity", trace: "Multiplied the constant instead of the given value.", recipe: "wrong-base" }
            ],
            stem: `If $${xy(q.a, q.b)} = ${q.c}$, what is the value of $${q.K} ${xy(-q.m * q.a, -q.m * q.b).replace("-", "- ")}$?`,
            solution: [
              { latex: `${xy(q.m * q.a, q.m * q.b)} = ${q.m}(${xy(q.a, q.b)}) = ${q.m}(${q.c}) = ${inner}`, annotation: `The variable terms are ${q.m} times the expression you are given, so you do not need $x$ or $y$.` },
              { latex: `${q.K} - ${inner < 0 ? `(${inner})` : inner} = ${key}`, annotation: "Both variable terms are subtracted, so subtract the whole multiple." }
            ],
            hints: ["You cannot solve for $x$ and $y$ from one equation. Compare the two expressions instead.", `Multiply $${xy(q.a, q.b)}$ by ${q.m}. Where does that appear in the new expression?`]
          });
        },
        { a: 5, b: -5, c: 3, m: 2, K: 30 }
      );
    }
    if (which === 1) {
      return attempt(
        () => ({ a: -rng.int(2, 5), b: rng.int(-9, 9), t: rng.int(-6, 6), op: rng.pick(["<", ">", "<=", ">="]) }),
        (q0) => {
          const q = { ...q0, c: q0.a * q0.t + q0.b };
          const key = `x ${sym(flip(q.op))} ${q.t}`;
          return textDraft({
            variant: "ineq", level: 2, steps: 2, closer: "which", kind: "latex", keyText: key, params: q, errs: s1Ineq,
            specs: [
              { why: "noFlip", tag: "inequality_flip_missed", trace: `The number is right, but dividing by ${q.a} must reverse the inequality sign.` },
              { why: "negVal", tag: "distribute_negative_dropped", trace: `This number has the wrong sign. Divide $${q.c - q.b}$ by $${q.a}$.`, recipe: "rule-almost-right" },
              { why: "addB", tag: "distribute_negative_dropped", trace: `This moves the ${q.b} to the other side without changing its sign.`, recipe: "wrong-operation" },
              { why: "noDivide", tag: "answered_intermediate_value", trace: `This stops too soon. Both sides still have to be divided by ${q.a}.`, recipe: "stop-early" },
              { why: "noFlipNeg", tag: "inequality_flip_missed", trace: `This changes the sign of the number and leaves the inequality sign alone. Dividing by ${q.a} reverses the inequality sign.`, recipe: "missing-term" }
            ],
            stem: `Which of the following inequalities is equivalent to $${lin(q.a, q.b)} ${sym(q.op)} ${q.c}$?`,
            solution: [
              ...(q.b === 0 ? [] : [{ latex: `${term(q.a, "x")} ${sym(q.op)} ${q.c - q.b}`, annotation: undo(q.b) }]),
              { latex: `x ${sym(flip(q.op))} \\frac{${q.c - q.b}}{${q.a}}`, annotation: `Divide both sides by ${q.a}. Dividing by a negative number reverses the inequality sign.` },
              { latex: `${key}`, annotation: "Simplify the fraction." }
            ],
            hints: ["Dividing both sides by a negative number reverses the inequality.", `${q.b === 0 ? '' : `${undo(q.b)} `}Then the $x$ term is divided by ${q.a}. What does dividing by a negative number do to the inequality sign?`]
          });
        },
        { a: -3, b: 5, t: -3, op: "<" }
      );
    }
    return attempt(
      () => ({ v: rng.pick(LIT_SETS) as readonly string[], tpl: rng.pick(["paren", "plain", "frac"]) }),
      (q) => {
        const T = litFor(q);
        const [F, m, t, d] = q.v as readonly string[];
        const wrongKeys = Object.keys(T.items).filter((k) => k !== "key");
        return textDraft({
          variant: "literal", level: 2, steps: 2, closer: "which", kind: "latex", keyText: (T.items.key as { text: (L: readonly string[]) => string }).text(q.v), params: q, errs: s1Lit,
          specs: wrongKeys.map((k) => ({ why: k, tag: (LIT_TAG[k] as [string, never])[0], recipe: (LIT_TAG[k] as [string, never])[1], trace: (LIT_TRACE[k] as (L: readonly string[]) => string)(q.v) })),
          stem: `The formula $${T.formula(q.v)}$ relates the quantities. Which of the following expresses $${t}$ in terms of $${F}$, $${m}$ and $${d}$?`,
          solution: [
              { latex: `${T.mid(q.v)}`, annotation: `Start with $${T.formula(q.v)}$. ${T.first(q.v)}.` },
              { latex: `${(T.items.key as { text: (L: readonly string[]) => string }).text(q.v)}`, annotation: `${T.then(q.v)}, so that $${t}$ is alone.` }
            ],
          hints: ["Undo the operations in reverse order.", `${T.first(q.v)}: $${T.mid(q.v)}$. What is still being done to $${t}$, and what undoes it?`]
        });
      },
      { v: LIT_SETS[0] as readonly string[], tpl: "paren" }
    );
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    const m = metaOf(p);
    if (variant === "pairTarget") {
      // Independent: pick several values of x, solve for y, and evaluate the new expression directly.
      const ok = [-3, 0, 5].every((x) => {
        const y = Rational.of(q.c - q.a * x, q.b);
        return Rational.of(q.K - q.m * q.a * x).sub(y.mul(q.m * q.b)).eq(Rational.of(key));
      });
      return ok && tracesMatch(p, s1Pair);
    }
    if (variant === "ineq") {
      const holds = (t: string): boolean => {
        const [, op, val] = t.replace(/\\le/g, "<=").replace(/\\ge/g, ">=").split(" ") as [string, string, string];
        const v = Number(val);
        // Test points on both sides of the boundary against the original inequality.
        const orig = (x: number): boolean => { const l = q.a * x + q.b; return q.op === "<" ? l < q.c : q.op === "<=" ? l <= q.c : q.op === ">" ? l > q.c : l >= q.c; };
        const cand = (x: number): boolean => (op === "<" ? x < v : op === "<=" ? x <= v : op === ">" ? x > v : x >= v);
        return [v - 3, v - 1, v, v + 1, v + 3].every((x) => orig(x) === cand(x));
      };
      const wrongs = (p.choices ?? []).filter((c) => !c.isCorrect).map((c) => c.latex ?? "");
      return holds(keyText) && wrongs.every((w) => !holds(w)) && tracesMatch(p, s1Ineq);
    }
    // literal: only the key text gives back the formula numerically.
    const T = litFor(q);
    const why = m.whys;
    const sat = (name: string): boolean => name in T.items && [[12, 3, 2], [20, 4, 3], [30, 5, 1]].every(([F, mm, d]) => Math.abs(T.fwd((T.items[name] as { fn: (a: number, b: number, c: number) => number }).fn(F!, mm!, d!), mm!, d!) - F!) < 1e-9);
    const keyOk = sat("key") && keyText === (T.items.key as { text: (L: readonly string[]) => string }).text(q.v);
    const wrongOk = (p.choices ?? []).filter((c) => !c.isCorrect).every((c) => { const name = why[c.id] as string; return name !== undefined && name in T.items && name !== "key" && !sat(name) && c.latex === (T.items[name] as { text: (L: readonly string[]) => string }).text(q.v); });
    return keyOk && wrongOk && tracesMatch(p, s1Lit);
  }
};

/* ---------- U2.S2 · lines: slope, intercepts, forms, parallel and perpendicular ---------- */

const s2Slope = {
  neg: (q: any) => -((q.y2 - q.y1) / (q.x2 - q.x1)),
  rise: (q: any) => q.y2 - q.y1,
  run: (q: any) => q.x2 - q.x1,
  yInt: (q: any) => q.y1 - ((q.y2 - q.y1) / (q.x2 - q.x1)) * q.x1,
  ySum: (q: any) => q.y1 + q.y2
};
const s2Perp = {
  par: (q: any) => q.y0 - q.p * q.p * q.t,
  recip: (q: any) => q.y0 - q.q * q.q * q.t,
  neg: (q: any) => q.y0 + q.p * q.p * q.t,
  y0: (q: any) => q.y0,
  b0: (q: any) => q.b0
};
const s2Std = {
  sign: (q: any) => q.a / q.b,
  negA: (q: any) => -q.a,
  cOverB: (q: any) => q.c / q.b,
  aOnly: (q: any) => q.a,
  bOnly: (q: any) => q.b
};
/** A slope in lowest terms. */
const slopeTex = (p0: number, q0: number): string => {
  const g = gcd(p0, q0) * Math.sign(q0), [p, q] = [p0 / g, q0 / g];
  return q === 1 ? String(p) : p < 0 ? `-\\frac{${-p}}{${q}}` : `\\frac{${p}}{${q}}`;
};
const stdTex = (a: number, b: number, c: number): string => `${term(a, "x")} + ${b === 1 ? "" : b}y = ${c}`;

export const u2s2: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(
        () => { const m = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]); const dx = rng.int(1, 4); const x1 = rng.int(-5, 3); const y1 = rng.int(-8, 8); return { x1, y1, x2: x1 + dx, y2: y1 + m * dx }; },
        (q) => {
          const m = (q.y2 - q.y1) / (q.x2 - q.x1);
          return numDraft({
            variant: "slope", level: 2, steps: 2, closer: "what", key: m, params: q, errs: s2Slope,
            specs: [
              { why: "neg", tag: "slope_perpendicular_sign", trace: "This has the wrong sign. Subtract the $x$-values and the $y$-values in the same order.", recipe: "sign-slip" },
              { why: "rise", tag: "wrong_target_quantity", trace: `This is the change in $y$. Divide it by the change in $x$, ${q.x2 - q.x1}.` },
              { why: "run", tag: "wrong_target_quantity", trace: "This is the change in $x$. Slope is the change in $y$ divided by the change in $x$.", recipe: "wrong-side" },
              { why: "yInt", tag: "rate_of_change_vs_value", trace: "This is where the line crosses the $y$-axis, not its slope.", recipe: "read-input" },
              { why: "ySum", tag: "answered_intermediate_value", trace: "This adds the two $y$-values. Slope uses their difference.", recipe: "wrong-operation" }
            ],
            stem: `A line in the standard $(x, y)$ coordinate plane passes through the points $(${q.x1}, ${q.y1})$ and $(${q.x2}, ${q.y2})$. What is the slope of the line?`,
            solution: [
              { latex: `${q.y2} - ${par(q.y1)} = ${q.y2 - q.y1}`, annotation: "Find the change in $y$." },
              { latex: `${q.x2} - ${par(q.x1)} = ${q.x2 - q.x1}`, annotation: "Find the change in $x$, subtracting in the same order." },
              { latex: `${q.y2 - q.y1} \\div ${q.x2 - q.x1} = ${m}`, annotation: "Divide the change in $y$ by the change in $x$." }
            ],
            hints: ["Slope is rise over run.", `From $(${q.x1}, ${q.y1})$ to $(${q.x2}, ${q.y2})$, how much does $y$ change? How much does $x$ change?`]
          });
        },
        { x1: 1, y1: 2, x2: 3, y2: 8 }
      );
    }
    if (which === 1) {
      return attempt(
        () => { const p = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]); const qq = rng.pick([1, 2, 3, 4]); return { p, q: qq, t: rng.pick([-2, -1, 1, 2]), y0: rng.int(-6, 6), b0: rng.int(-6, 6) }; },
        (q0) => {
          if (Math.abs(q0.p) === q0.q) return null;
          const x0 = q0.p * q0.q * q0.t;
          const q = { ...q0, x0 };
          const key = q.y0 + q.q * q.q * q.t;
          return numDraft({
            variant: "perp", level: 5, steps: 3, closer: "what", key, params: q, errs: s2Perp,
            specs: [
              { why: "par", tag: "slope_perpendicular_sign", trace: "This uses the slope of line $\\ell$, which gives a parallel line.", recipe: "rule-almost-right" },
              { why: "recip", tag: "slope_perpendicular_sign", trace: "This flips the slope but keeps its sign. A perpendicular slope also has the opposite sign.", recipe: "sign-slip" },
              { why: "neg", tag: "slope_perpendicular_sign", trace: "This changes the sign of the slope but does not flip the fraction.", recipe: "inverted" },
              { why: "y0", tag: "answered_intermediate_value", trace: "This is the $y$-coordinate of the given point. The question asks where the line crosses the $y$-axis.", recipe: "stop-early" },
              { why: "b0", tag: "rate_of_change_vs_value", trace: "This is where line $\\ell$ crosses the $y$-axis. The question asks about the second line.", recipe: "read-input" }
            ],
            stem: `In the standard $(x, y)$ coordinate plane, line $\\ell$ has the equation $y = ${slopeTex(q.p, q.q)}x${q.b0 === 0 ? "" : ` ${q.b0 < 0 ? "-" : "+"} ${Math.abs(q.b0)}`}$. A second line is perpendicular to $\\ell$ and passes through the point $(${x0}, ${q.y0})$. What is the $y$-coordinate of the point where the second line crosses the $y$-axis?`,
            solution: [
              { latex: `${slopeTex(q.p, q.q)} \\to ${slopeTex(-q.q, q.p)}`, annotation: "Perpendicular slopes are negative reciprocals: flip the fraction and change its sign." },
              { latex: `${q.y0} = ${slopeTex(-q.q, q.p)}(${x0}) + b`, annotation: `Put the slope and the point $(${x0}, ${q.y0})$ into $y = mx + b$.` },
              { latex: `${q.y0} = ${-q.q * q.q * q.t} + b`, annotation: "Multiply." },
              { latex: `b = ${q.y0} - ${par(-q.q * q.q * q.t)} = ${key}`, annotation: `${undo(-q.q * q.q * q.t)}` }
            ],
            hints: ["Find the perpendicular slope first.", `Line $\\ell$ has slope $${slopeTex(q.p, q.q)}$. Flip that fraction and change its sign. Then use the point $(${x0}, ${q.y0})$.`]
          });
        },
        { p: 2, q: 1, t: 1, y0: 3, b0: 1 }
      );
    }
    return attempt(
      () => ({ m: rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b: rng.int(2, 5), k: rng.int(-8, 8) }),
      (q0) => {
        const q = { a: -q0.m * q0.b, b: q0.b, c: q0.b * q0.k };
        const key = q0.m;
        return numDraft({
          variant: "standard", level: 3, steps: 2, closer: "what", key, params: q, errs: s2Std,
          specs: [
            { why: "sign", tag: "distribute_negative_dropped", trace: "This has the wrong sign. The $x$ term changes sign when it moves to the other side.", recipe: "sign-slip" },
            { why: "negA", tag: "answered_intermediate_value", trace: `This stops too soon. Every term still has to be divided by ${q.b}.`, recipe: "stop-early" },
            { why: "cOverB", tag: "rate_of_change_vs_value", trace: "This is the $y$-intercept, not the slope.", recipe: "read-input" },
            { why: "aOnly", tag: "wrong_target_quantity", trace: "This is the number multiplied by $x$ now. It is the slope only after $y$ is alone on one side.", recipe: "wrong-side" },
            { why: "bOnly", tag: "wrong_target_quantity", trace: "This is the number multiplied by $y$. Solve for $y$ first.", recipe: "wrong-base" }
          ],
          stem: `In the standard $(x, y)$ coordinate plane, a line is given by the equation $${stdTex(q.a, q.b, q.c)}$. What is the slope of the line?`,
          solution: [
              { latex: `${q.b}y = ${lin(-q.a, q.c)}`, annotation: `${q.a < 0 ? `Add $${term(-q.a, 'x')}$ to` : `Subtract $${term(q.a, 'x')}$ from`} both sides.` },
              { latex: `y = ${lin(key, q.c / q.b)}`, annotation: `Divide every term by ${q.b}.` },
              { latex: `m = ${key}`, annotation: "In $y = mx + b$, the slope is the number multiplied by $x$." }
            ],
          hints: ["Rewrite the equation as $y = mx + b$.", `Get the $y$ term alone: $${q.b}y = ${lin(-q.a, q.c)}$. What do you divide every term by?`]
        });
      },
      { m: 2, b: 3, k: 4 }
    );
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "slope") return (q.y2 - q.y1) === key * (q.x2 - q.x1) && tracesMatch(p, s2Slope);
    if (variant === "perp") {
      // Independent: the perpendicular line through (x0, y0) crosses at b; check it is perpendicular and passes through.
      const x0 = q.p * q.q * q.t;
      const slope = Rational.of(-q.q, q.p);
      const b = Rational.of(q.y0).sub(slope.mul(x0));
      return b.d === 1n && Number(b.n) === key && Rational.of(q.p, q.q).mul(slope).eq(Rational.of(-1)) && tracesMatch(p, s2Perp);
    }
    return q.a + key * q.b === 0 && q.c % q.b === 0 && tracesMatch(p, s2Std);
  }
};

/* ---------- U2.S3 · linear models and word set-ups (word scaffold + faded) ---------- */

const s3Weeks = {
  floor: (q: any) => Math.floor((q.G - q.S) / q.r),
  noStart: (q: any) => ceilDiv(q.G, q.r),
  plusStart: (q: any) => ceilDiv(q.G + q.S, q.r),
  swapped: (q: any) => ceilDiv(q.G - q.r, q.S),
  noDivide: (q: any) => q.G - q.S,
  startOver: (q: any) => ceilDiv(q.S, q.r)
};
const s3Tier = {
  flat: (q: any) => q.h * q.w,
  allOT: (q: any) => (3 * q.h * q.w) / 2,
  otOnly: (q: any) => ((q.h - 40) * 3 * q.w) / 2,
  double: (q: any) => 40 * q.w + (q.h - 40) * 2 * q.w,
  base40: (q: any) => 40 * q.w
};
const s3Cost = {
  noFee: (q: any) => ratio(q.f + q.r * q.h, q.r),
  addFee: (q: any) => ratio(q.f + q.r * q.h + q.f, q.r),
  stopSub: (q: any) => q.r * q.h,
  swapped: (q: any) => whole(ratio(q.f + q.r * q.h - q.r, q.f)),
  total: (q: any) => q.f + q.r * q.h,
  feeOverRate: (q: any) => q.f / q.r,
  overFee: (q: any) => ratio(q.r * q.h, q.f)
};

export const u2s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(
        () => ({ S: rng.int(4, 40) * 10, r: rng.int(3, 12) * 5, G: rng.int(40, 120) * 10 }),
        (q) => {
          if (q.G <= q.S || (q.G - q.S) % q.r === 0) return null;
          const key = ceilDiv(q.G - q.S, q.r);
          if (key < 3 || key > 25) return null;
          return numDraft({
            variant: "weeks", level: 3, steps: 3, closer: "what", modeling: true, key, params: q, errs: s3Weeks, fade: true,
            specs: [
              { why: "floor", tag: "fixed_vs_rate_swapped", trace: `After this many weeks, Dana has only ${money(q.S + q.r * Math.floor((q.G - q.S) / q.r))}. Round up to reach the goal.`, recipe: "off-by-one" },
              { why: "noStart", tag: "fixed_vs_rate_swapped", trace: `This leaves out the ${money(q.S)} Dana already has.`, recipe: "missing-term" },
              { why: "plusStart", tag: "fixed_vs_rate_swapped", trace: `This adds ${money(q.S)} to the goal. Money already saved makes the amount still needed smaller, so subtract.`, recipe: "sign-slip" },
              { why: "swapped", tag: "fixed_vs_rate_swapped", trace: `This starts with ${money(q.r)} and adds ${money(q.S)} each week. The two amounts are switched.`, recipe: "wrong-side" },
              { why: "noDivide", tag: "wrong_target_quantity", trace: `This is how many more dollars Dana needs. Divide by ${money(q.r)} a week to get weeks.`, recipe: "stop-early" },
              { why: "startOver", tag: "fixed_vs_rate_swapped", trace: `This is how long it takes to save ${money(q.S)}, which Dana already has.`, recipe: "read-input" }
            ],
            stem: `Dana has ${money(q.S)} saved and adds ${money(q.r)} to the savings each week. What is the least number of whole weeks after which Dana will have at least ${money(q.G)}?`,
            solution: [
              { latex: `${q.S} + ${q.r}w \\ge ${q.G}`, annotation: `After $w$ weeks, Dana has ${money(q.S)} plus ${money(q.r)} for each week.` },
              { latex: `${q.r}w \\ge ${q.G - q.S}`, annotation: `Subtract ${q.S} from both sides.` },
              { latex: `w \\ge \\frac{${q.G - q.S}}{${q.r}} \\approx ${((q.G - q.S) / q.r).toFixed(2)}`, annotation: `Divide both sides by ${q.r}.` },
              { latex: `w = ${key}`, annotation: `Round up, because ${key - 1} weeks is not enough.` }
            ],
            hints: ["Savings after $w$ weeks is the starting amount plus the weekly amount times $w$.", `Dana already has ${money(q.S)}. How many more dollars does Dana need to reach ${money(q.G)}? How many weeks of ${money(q.r)} is that?`],
            scaffold: {
              target: "the least number of whole weeks", units: "weeks",
              clues: [{ text: `${money(q.S)} saved`, role: "starting amount", math: String(q.S) }, { text: `${money(q.r)} each week`, role: "rate", math: `${q.r}w` }, { text: `at least ${money(q.G)}`, role: "goal", math: `\\ge ${q.G}` }],
              variable: { good: "$w$ = number of weeks", bad: "$w$ = total dollars saved" },
              anchor: { prompt: "How much will Dana have after 2 weeks?", answer: String(q.S + 2 * q.r) },
              translation: [{ english: "saved", math: String(q.S) }, { english: "adds each week", math: `+${q.r}w` }, { english: "at least", math: `\\ge ${q.G}` }],
              model: { canonical: `${q.S}+${q.r}*w>=${q.G}`, latex: `${q.S} + ${q.r}w \\ge ${q.G}` }, sanity: { q: "Does the answer have to be a whole number?", a: "yes, round up" }
            }
          });
        },
        { S: 120, r: 35, G: 500 }
      );
    }
    if (which === 1) {
      return attempt(
        () => ({ w: rng.pick([12, 14, 16, 18, 20, 22, 24]), h: rng.int(41, 52) }),
        (q) => {
          const key = 40 * q.w + ((q.h - 40) * 3 * q.w) / 2;
          return numDraft({
            variant: "tiered", level: 4, steps: 3, closer: "howmany", modeling: true, key, params: q, errs: s3Tier, fade: true,
            specs: [
              { why: "flat", tag: "fixed_vs_rate_swapped", trace: `This pays ${money(q.w)} for every hour. The hours after 40 pay 1.5 times as much.`, recipe: "missing-term" },
              { why: "allOT", tag: "fixed_vs_rate_swapped", trace: "This pays the higher rate for every hour. The first 40 hours pay the regular rate.", recipe: "wrong-base" },
              { why: "otOnly", tag: "wrong_target_quantity", trace: "This is only the pay for the hours after 40. Add the pay for the first 40 hours.", recipe: "stop-early" },
              { why: "double", tag: "answered_intermediate_value", trace: "This pays 2 times the regular rate after 40 hours. The question says 1.5 times.", recipe: "read-input" },
              { why: "base40", tag: "unit_mismatch_in_setup", trace: "This is only the pay for the first 40 hours. Add the pay for the extra hours.", recipe: "scale-unit" }
            ],
            stem: `A worker earns ${money(q.w)} per hour for the first 40 hours worked in a week and 1.5 times that rate for each hour after 40. How much does the worker earn in a week in which the worker works ${q.h} hours?`,
            solution: [
              { latex: `40(${q.w}) = ${40 * q.w}`, annotation: "Find the pay for the first 40 hours." },
              { latex: `${q.h} - 40 = ${q.h - 40}, \\quad 1.5(${q.w}) = ${1.5 * q.w}`, annotation: "Count the hours after 40, and find the pay for each of them." },
              { latex: `${q.h - 40} \\cdot ${1.5 * q.w} = ${((q.h - 40) * 3 * q.w) / 2}`, annotation: "Find the pay for those extra hours." },
              { latex: `${40 * q.w} + ${((q.h - 40) * 3 * q.w) / 2} = ${key}`, annotation: "Add the two amounts." }
            ],
            hints: ["Split the hours into the first 40 and the rest.", `How many of the ${q.h} hours come after the first 40? Each of those pays 1.5 times ${money(q.w)}.`],
            scaffold: {
              target: "the pay for the week", units: "dollars",
              clues: [{ text: `${money(q.w)} per hour`, role: "regular rate", math: String(q.w) }, { text: "1.5 times that rate after 40", role: "overtime rate", math: `1.5(${q.w})` }, { text: `${q.h} hours`, role: "hours worked", math: String(q.h) }],
              variable: { good: "$P$ = total pay in dollars", bad: "$P$ = pay per hour" },
              anchor: { prompt: "How many hours are paid at the overtime rate?", answer: String(q.h - 40) },
              translation: [{ english: "first 40 hours", math: `40(${q.w})` }, { english: "hours after 40", math: `${q.h - 40}(1.5\\cdot${q.w})` }],
              model: { canonical: `40*${q.w}+${q.h - 40}*1.5*${q.w}`, latex: `40(${q.w}) + ${q.h - 40}(1.5)(${q.w})` }, sanity: { q: "Should the pay be more than hours times the regular rate?", a: "yes" }
            }
          });
        },
        { w: 16, h: 46 }
      );
    }
    return attempt(
      () => ({ r: rng.pick([20, 25, 30, 40, 45, 50, 60]), j: rng.int(1, 4), h: rng.int(2, 9) }),
      (q0) => {
        const q = { f: q0.r * q0.j, r: q0.r, h: q0.h };
        const T = q.f + q.r * q.h;
        return numDraft({
          variant: "cost", level: 2, steps: 3, closer: "howmany", modeling: true, key: q.h, params: q, errs: s3Cost, fade: true,
          specs: [
            { why: "noFee", tag: "fixed_vs_rate_swapped", trace: `This divides the whole bill by ${q.r}. Take off the ${money(q.f)} fee first.`, recipe: "missing-term" },
            { why: "addFee", tag: "fixed_vs_rate_swapped", trace: `This adds the ${money(q.f)} fee to the bill. The bill already includes the fee, so subtract it.`, recipe: "sign-slip" },
            { why: "stopSub", tag: "wrong_target_quantity", trace: `This is the number of dollars charged for the work. Divide by ${q.r} to get hours.`, recipe: "stop-early" },
            { why: "swapped", tag: "fixed_vs_rate_swapped", trace: `This treats ${money(q.r)} as the fee and ${money(q.f)} as the hourly rate. They are switched.`, recipe: "wrong-side" },
            { why: "total", tag: "answered_intermediate_value", trace: "This is the total bill in dollars, not a number of hours.", recipe: "read-input" },
            { why: "feeOverRate", tag: "fixed_vs_rate_swapped", trace: "This divides the fee by the hourly rate. Use the part of the bill that is not the fee.", recipe: "inverted" },
            { why: "overFee", tag: "fixed_vs_rate_swapped", trace: `This divides by the fee, ${q.f}. The hourly rate is ${q.r}.`, recipe: "rule-almost-right" }
          ],
          stem: `A technician charges a ${money(q.f)} service fee plus ${money(q.r)} for each hour of work. A customer's total bill was ${money(T)}. For how many hours did the technician work?`,
          solution: [
              { latex: `${q.f} + ${q.r}h = ${T}`, annotation: `The bill is the fee plus ${money(q.r)} for each of $h$ hours.` },
              { latex: `${q.r}h = ${T} - ${q.f} = ${T - q.f}`, annotation: `Subtract the ${money(q.f)} fee.` },
              { latex: `h = ${T - q.f} \\div ${q.r} = ${q.h}`, annotation: `Divide by ${q.r}.` }
            ],
          hints: ["The fee is charged once; the hourly rate is charged every hour.", `Take the ${money(q.f)} fee off the bill first. How many hours at ${money(q.r)} each make up the rest?`],
          scaffold: {
            target: "the number of hours", units: "hours",
            clues: [{ text: `${money(q.f)} service fee`, role: "fixed fee", math: String(q.f) }, { text: `${money(q.r)} for each hour`, role: "rate", math: `${q.r}h` }, { text: `total bill ${money(T)}`, role: "total", math: String(T) }],
            variable: { good: "$h$ = hours worked", bad: "$h$ = total bill" },
            anchor: { prompt: "What is the bill for 1 hour of work?", answer: String(q.f + q.r) },
            translation: [{ english: "service fee", math: String(q.f) }, { english: "for each hour", math: `+${q.r}h` }, { english: "total", math: `= ${T}` }],
            model: { canonical: `${q.f}+${q.r}*h=${T}`, latex: `${q.f} + ${q.r}h = ${T}` }, sanity: { q: "Is the bill larger than the fee alone?", a: "yes" }
          }
        });
      },
      { r: 30, j: 2, h: 5 }
    );
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "weeks") {
      // Independent: smallest w whose savings reach the goal.
      let w = 0;
      while (q.S + q.r * w < q.G) w++;
      return w === key && tracesMatch(p, s3Weeks);
    }
    if (variant === "tiered") {
      let pay = 0;
      for (let hr = 1; hr <= q.h; hr++) pay += hr <= 40 ? q.w : 1.5 * q.w;
      return pay === key && tracesMatch(p, s3Tier);
    }
    return q.f + q.r * key === q.f + q.r * q.h && key === q.h && Number.isInteger(key) && tracesMatch(p, s3Cost);
  }
};

/* ---------- U2.S4 · systems of equations (word scaffold + faded) ---------- */

const s4Combo = { xOnly: (q: any) => q.x, yOnly: (q: any) => q.y, sumC: (q: any) => q.c1 + q.c2, diff: (q: any) => q.x - q.y, prod: (q: any) => q.x * q.y };
const s4Tickets = {
  students: (q: any) => q.S,
  adultRev: (q: any) => q.a * q.A,
  studRev: (q: any) => q.s * q.S,
  total: (q: any) => q.T,
  half: (q: any) => ratio(q.A + q.S, 2),
  byPriceSum: (q: any) => ratio(q.T, q.a + q.s),
  avgPrice: (q: any) => ratio(q.T, q.A + q.S),
  priceGap: (q: any) => q.a - q.s,
  adultPrice: (q: any) => q.a
};
const COUNT_LABELS = { none: "No solution", one: "Exactly one solution", inf: "Infinitely many solutions", two: "Exactly two solutions" } as const;
const countLabel = (q: any, kind: keyof typeof COUNT_LABELS, sys: "linear" | "parab"): string | null => (q.sys !== sys || q.kind === kind ? null : COUNT_LABELS[kind]);
const s4Count = {
  wNone: (q: any) => countLabel(q, "none", "linear"),
  wOne: (q: any) => countLabel(q, "one", "linear"),
  wInf: (q: any) => countLabel(q, "inf", "linear"),
  wTwo: (q: any) => countLabel(q, "two", "linear"),
  qNone: (q: any) => countLabel(q, "none", "parab"),
  qOne: (q: any) => countLabel(q, "one", "parab"),
  qTwo: (q: any) => countLabel(q, "two", "parab"),
  qInf: (q: any) => countLabel(q, "inf", "parab")
};
const s4K = {
  addNot: (q: any) => q.a + (q.l - q.b),
  copy: (q: any) => q.a,
  l: (q: any) => q.l,
  inv: (q: any) => ratio(q.a * q.b, q.l),
  consts: (q: any) => ratio(q.d * q.a, q.c),
  negKey: (q: any) => -((q.l / q.b) * q.a)
};

export const u2s4: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(
        () => ({ x: rng.int(-6, 9), y: rng.int(-6, 9), a1: rng.int(1, 6), b1: rng.int(1, 6), k: rng.int(5, 9) }),
        (q0) => {
          if (q0.a1 === q0.b1 || q0.a1 >= q0.k || q0.b1 >= q0.k || q0.x === q0.y || q0.x + q0.y === q0.x || q0.x + q0.y === q0.y || q0.x * q0.y === q0.x + q0.y) return null;
          const q = { ...q0, c1: q0.a1 * q0.x + q0.b1 * q0.y, c2: (q0.k - q0.a1) * q0.x + (q0.k - q0.b1) * q0.y };
          const key = q.x + q.y;
          return numDraft({
            variant: "combo", level: 4, steps: 2, closer: "value", key, params: q, errs: s4Combo, fade: true,
            specs: [
              { why: "xOnly", tag: "system_target_combination_missed", trace: "This is the value of $x$. The question asks for $x + y$." },
              { why: "yOnly", tag: "system_target_combination_missed", trace: "This is the value of $y$. The question asks for $x + y$.", recipe: "wrong-side" },
              { why: "sumC", tag: "system_target_combination_missed", trace: `This is the value of $${q.k}x + ${q.k}y$. Divide by ${q.k}.`, recipe: "missing-term" },
              { why: "diff", tag: "wrong_target_quantity", trace: "This is the value of $x - y$. The question asks for $x + y$.", recipe: "wrong-operation" },
              { why: "prod", tag: "wrong_target_quantity", trace: "This is the value of $xy$. The question asks for $x + y$.", recipe: "wrong-base" }
            ],
            stem: `If $${xy(q.a1, q.b1)} = ${q.c1}$ and $${xy(q.k - q.a1, q.k - q.b1)} = ${q.c2}$, what is the value of $x + y$?`,
            solution: [
              { latex: `(${xy(q.a1, q.b1)}) + (${xy(q.k - q.a1, q.k - q.b1)}) = ${q.c1} + ${par(q.c2)}`, annotation: "Add the two equations." },
              { latex: `${q.k}x + ${q.k}y = ${q.c1 + q.c2}`, annotation: `Combine like terms. Both variables now have the coefficient ${q.k}.` },
              { latex: `x + y = ${q.c1 + q.c2} \\div ${q.k} = ${key}`, annotation: `Divide by ${q.k}. You don't need $x$ and $y$ separately.` }
            ],
            hints: ["Try adding the two equations.", `Add the $x$ terms, $${term(q.a1, 'x')} + ${term(q.k - q.a1, 'x')}$, and then the $y$ terms, $${term(q.b1, 'y')} + ${term(q.k - q.b1, 'y')}$. What do you notice?`]
          });
        },
        { x: 3, y: 4, a1: 2, b1: 5, k: 7 }
      );
    }
    if (which === 1) {
      return attempt(
        () => ({ a: rng.int(8, 15), d: rng.int(2, 6), A: rng.int(20, 80), S: rng.int(20, 80) }),
        (q0) => {
          if (q0.A === q0.S) return null;
          const q = { a: q0.a, s: q0.a - q0.d, A: q0.A, S: q0.S, T: q0.a * q0.A + (q0.a - q0.d) * q0.S };
          if (q.s < 3) return null;
          return numDraft({
            variant: "tickets", level: 4, steps: 3, closer: "howmany", modeling: true, key: q.A, params: q, errs: s4Tickets, fade: true,
            specs: [
              { why: "students", tag: "system_target_combination_missed", trace: "This is the number of student tickets. The question asks for adult tickets.", recipe: "wrong-side" },
              { why: "adultRev", tag: "wrong_target_quantity", trace: "This is the money from adult tickets, not the number of tickets.", recipe: "scale-unit" },
              { why: "studRev", tag: "wrong_target_quantity", trace: "This is the money from student tickets, not the number of adult tickets.", recipe: "read-input" },
              { why: "total", tag: "answered_intermediate_value", trace: "This is the total sales in dollars, not a number of tickets.", recipe: "stop-early" },
              { why: "half", tag: "setup_only_solved_anyway", trace: `This splits the ${q.A + q.S} tickets evenly. That would not bring in ${money(q.T)}.`, recipe: "overgeneralize" },
              { why: "byPriceSum", tag: "system_target_combination_missed", trace: `This divides the total by $${q.a} + ${q.s}$, which works only if equal numbers of each ticket were sold.`, recipe: "wrong-base" },
              { why: "avgPrice", tag: "answered_intermediate_value", trace: "This is the average price of a ticket, not a number of tickets.", recipe: "inverted" },
              { why: "priceGap", tag: "wrong_target_quantity", trace: "This is how much more an adult ticket costs than a student ticket.", recipe: "sign-slip" },
              { why: "adultPrice", tag: "wrong_target_quantity", trace: "This is the price of an adult ticket, not the number sold.", recipe: "read-input" }
            ],
            stem: `A theater sold ${q.A + q.S} tickets for a total of ${money(q.T)}. Adult tickets cost ${money(q.a)} each and student tickets cost ${money(q.s)} each. How many adult tickets did the theater sell?`,
            solution: [
              { latex: `A + S = ${q.A + q.S}, \\quad ${q.a}A + ${q.s}S = ${q.T}`, annotation: "Write one equation for the tickets and one for the money." },
              { latex: `${q.a}A + ${q.s}(${q.A + q.S} - A) = ${q.T}`, annotation: `Replace $S$ with $${q.A + q.S} - A$.` },
              { latex: `${q.a - q.s}A + ${q.s * (q.A + q.S)} = ${q.T}`, annotation: "Multiply out and combine the $A$ terms." },
              { latex: `A = ${q.T - q.s * (q.A + q.S)} \\div ${q.a - q.s} = ${q.A}`, annotation: `Subtract ${q.s * (q.A + q.S)}, and then divide by ${q.a - q.s}.` }
            ],
            hints: ["Use one unknown for each ticket type and write two equations.", `If $A$ of the ${q.A + q.S} tickets are adult tickets, then $${q.A + q.S} - A$ are student tickets. Write the total, ${money(q.T)}, using only $A$.`],
            scaffold: {
              target: "the number of adult tickets", units: "tickets",
              clues: [{ text: `${q.A + q.S} tickets`, role: "count", math: `A + S = ${q.A + q.S}` }, { text: `${money(q.a)} adult, ${money(q.s)} student`, role: "prices", math: `${q.a}A + ${q.s}S` }, { text: `total of ${money(q.T)}`, role: "total money", math: `= ${q.T}` }],
              variable: { good: "$A$ = number of adult tickets", bad: "$A$ = dollars from adult tickets" },
              anchor: { prompt: "What do 2 adult tickets cost?", answer: String(2 * q.a) },
              translation: [{ english: "tickets sold", math: `A + S = ${q.A + q.S}` }, { english: "total money", math: `${q.a}A + ${q.s}S = ${q.T}` }],
              model: { canonical: `A+S=${q.A + q.S}`, latex: `A + S = ${q.A + q.S}` }, sanity: { q: "Is A smaller than the total number of tickets?", a: "yes" }
            }
          });
        },
        { a: 12, d: 5, A: 40, S: 55 }
      );
    }
    if (which === 2 && rng.int(0, 1) === 1) {
      const kind = rng.pick(["none", "one", "two"] as const);
      return attempt(
        () => ({ m: rng.pick([-6, -4, -3, -2, 2, 3, 4, 6]), b: rng.int(-6, 6), j: rng.int(0, 3) }),
        (q0) => {
          const quarter = (q0.m * q0.m) / 4;
          const d = kind === "one" ? quarter : kind === "none" ? Math.ceil(quarter) + 1 + q0.j : Math.floor(quarter) - 1 - q0.j;
          if (!Number.isInteger(d) || (kind === "one" && !Number.isInteger(quarter))) return null;
          const q = { sys: "parab", kind, m: q0.m, b: q0.b, c: q0.b + d };
          const keyText = COUNT_LABELS[kind];
          return textDraft({
            variant: "count", level: 4, steps: 3, closer: "howmany", kind: "label", keyText, params: q, errs: s4Count, fade: true,
            specs: [
              { why: "qNone", tag: "no_solution_vs_infinite_swap", trace: `For no solution, the discriminant would have to be negative. Here it is ${q.m * q.m - 4 * (q.c - q.b)}.`, recipe: "rule-almost-right" },
              { why: "qOne", tag: "setup_only_solved_anyway", trace: `For exactly one solution, the discriminant would have to be 0. Here it is ${q.m * q.m - 4 * (q.c - q.b)}.`, recipe: "stop-early" },
              { why: "qTwo", tag: "must_be_true_single_example", trace: `For two solutions, the discriminant would have to be positive. Here it is ${q.m * q.m - 4 * (q.c - q.b)}.`, recipe: "overgeneralize" },
              { why: "qInf", tag: "no_solution_vs_infinite_swap", trace: "A line and a parabola are different curves, so they cannot match at every point.", recipe: "inverted" }
            ],
            stem: `How many solutions $(x, y)$ does the system of equations $y = ${polyTex([1, 0, q.c])}$ and $y = ${polyTex([q.m, q.b])}$ have?`,
            solution: [
              { latex: `${polyTex([1, 0, q.c])} = ${polyTex([q.m, q.b])}`, annotation: "Set the two expressions for $y$ equal." },
              { latex: `${polyTex([1, -q.m, q.c - q.b])} = 0`, annotation: "Move everything to one side." },
              { latex: `${par(-q.m)}^2 - 4(1)(${q.c - q.b}) = ${q.m * q.m - 4 * (q.c - q.b)}`, annotation: "Find the discriminant, $b^2 - 4ac$." },
              { annotation: `The discriminant is ${kind === 'none' ? 'negative, so no real $x$ works and the graphs never meet' : kind === 'one' ? '0, so exactly one $x$ works and the line touches the parabola once' : 'positive, so two values of $x$ work and the line crosses the parabola twice'}.` }
            ],
            hints: ["Set the right sides equal and check the discriminant.", `Set $${polyTex([1, 0, q.c])} = ${polyTex([q.m, q.b])}$ and move everything to one side. Then find $b^2 - 4ac$ for that equation. Is it positive, 0 or negative?`]
          });
        },
        { m: 2, b: 1, j: 0 }
      );
    }
    if (which === 2) {
      const kind = rng.pick(["none", "one", "inf"] as const);
      return attempt(
        () => ({ a: rng.pick([1, 2, 3, 4, 5]), b: rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]), c: rng.int(-8, 8), m: rng.pick([2, 3, -2, -3]), e: rng.int(1, 5) }),
        (q0) => {
          const c2 = q0.m * q0.c + (kind === "none" ? q0.e : 0);
          const q = { sys: "linear", kind, a: q0.a, b: q0.b, c: q0.c, a2: kind === "one" ? q0.m * q0.a + q0.e * (q0.b > 0 ? 1 : -1) : q0.m * q0.a, b2: q0.m * q0.b, c2: kind === "one" ? q0.m * q0.c : c2 };
          if (kind === "none" && q0.m * q0.c === c2) return null;
          if (kind === "one" && q.a2 * q.b === q.b2 * q.a) return null;
          const eq = (a: number, b: number, c: number): string => `${a === 0 ? term(b, "y") : xy(a, b)} = ${c}`;
          const keyText = COUNT_LABELS[kind];
          return textDraft({
            variant: "count", level: 3, steps: 2, closer: "howmany", kind: "label", keyText, params: q, errs: s4Count, fade: true,
            specs: [
              { why: "wNone", tag: "no_solution_vs_infinite_swap", trace: `${kind === 'one' ? 'Lines with no common point have the same slope. These slopes are different.' : 'Both equations describe the same line, so the lines share every point.'}`, recipe: "rule-almost-right" },
              { why: "wOne", tag: "setup_only_solved_anyway", trace: `${kind === 'none' ? 'Lines that cross once have different slopes. These lines are parallel.' : 'Lines that cross once have different slopes. These equations describe the same line.'}`, recipe: "stop-early" },
              { why: "wInf", tag: "no_solution_vs_infinite_swap", trace: `${kind === 'none' ? 'The left sides are multiples of each other, but the right sides do not fit the same pattern.' : 'The second equation is not a multiple of the first, so the lines are different.'}`, recipe: "inverted" },
              { why: "wTwo", tag: "must_be_true_single_example", trace: "Two different lines can cross at most once.", recipe: "overgeneralize" }
            ],
            stem: `How many solutions $(x, y)$ does the system of equations $${eq(q.a, q.b, q.c)}$ and $${eq(q.a2, q.b2, q.c2)}$ have?`,
            solution: [
              { latex: `${eq(q.a * (q.b2 / q.b), q.b2, q.c === 0 ? 0 : q.c * (q.b2 / q.b))}`, annotation: `Multiply the first equation by ${q.b2 / q.b}, so that the $y$ terms match.` },
              { latex: `${eq(q.a2, q.b2, q.c2)}`, annotation: "Compare it with the second equation." },
              { annotation: `${kind === 'one' ? 'The $x$ terms are different, so the lines have different slopes. They cross exactly once.' : kind === 'none' ? 'The left sides match, but the right sides do not. The lines are parallel, so they never meet.' : 'The two equations are the same. They describe the same line, so every point on it is a solution.'}` }
            ],
            hints: ["Compare the ratios of the coefficients and of the constants.", `Multiply every term of the first equation by ${q.b2 / q.b}. How does the result compare with the second equation?`]
          });
        },
        { a: 1, b: 2, c: 3, m: 2, e: 1 }
      );
    }
    return attempt(
      () => ({ a: rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), b: rng.pick([2, 3, 4, 5]), m: rng.pick([-3, -2, 2, 3, 4]), c: rng.int(2, 9), e: rng.int(1, 6) }),
      (q0) => {
        const l = q0.m * q0.b;
        const q = { a: q0.a, b: q0.b, c: q0.c, l, d: q0.m * q0.c + q0.e };
        const key = q0.m * q0.a;
        return numDraft({
          variant: "paramk", level: 4, steps: 2, closer: "what", key, params: q, errs: s4K, fade: true,
          specs: [
            { why: "addNot", tag: "no_solution_vs_infinite_swap", trace: "This adds the change in the $y$ coefficients. The coefficients have to be multiplied by the same number.", recipe: "wrong-operation" },
            { why: "copy", tag: "no_solution_vs_infinite_swap", trace: "This is the $x$ coefficient of the first equation. It has to be multiplied like the $y$ coefficient.", recipe: "read-input" },
            { why: "l", tag: "wrong_target_quantity", trace: "This is the $y$ coefficient of the second equation. The question asks for the $x$ coefficient.", recipe: "wrong-side" },
            { why: "inv", tag: "no_solution_vs_infinite_swap", trace: `This divides by ${q.l / q.b}. To get from the first equation to the second, multiply.`, recipe: "inverted" },
            { why: "consts", tag: "no_solution_vs_infinite_swap", trace: "This uses the ratio of the constants. Parallel lines have matching ratios of $x$ and $y$ coefficients.", recipe: "wrong-base" },
            { why: "negKey", tag: "slope_perpendicular_sign", trace: `This has the wrong sign. ${q.a} is multiplied by ${q.l / q.b}.`, recipe: "sign-slip" }
          ],
          stem: `In the system $${xy(q.a, q.b)} = ${q.c}$ and $kx ${q.l < 0 ? "-" : "+"} ${term(Math.abs(q.l), "y")} = ${q.d}$, $k$ is a constant. For what value of $k$ does the system have no solution?`,
          solution: [
              { latex: `${q.l} \\div ${q.b} = ${q.l / q.b}`, annotation: `No solution means the lines are parallel. Find the number that turns $${q.b}y$ into $${q.l}y$.` },
              { latex: `k = ${q.a} \\cdot ${par(q.l / q.b)} = ${key}`, annotation: "Multiply the $x$ coefficient by the same number." },
              { latex: `${q.c} \\cdot ${par(q.l / q.b)} = ${q.c * (q.l / q.b)} \\ne ${q.d}`, annotation: "Check that the constants do not match too. If they did, the lines would be the same." }
            ],
          hints: ["Parallel lines have the same slope but different intercepts.", `The $y$ coefficient changes from ${q.b} to ${q.l}. What was it multiplied by? For parallel lines, the $x$ coefficient is multiplied by the same number.`]
        });
      },
      { a: 2, b: 3, m: 2, c: 4, e: 1 }
    );
  },
  verify(p) {
    const { q, variant, key, keyText } = readItem(p);
    if (variant === "combo") return q.a1 * q.x + q.b1 * q.y === q.c1 && (q.k - q.a1) * q.x + (q.k - q.b1) * q.y === q.c2 && key === q.x + q.y && tracesMatch(p, s4Combo);
    if (variant === "tickets") {
      // Independent: brute force over adult tickets.
      const n = q.A + q.S;
      const hits: number[] = [];
      for (let a = 0; a <= n; a++) if (q.a * a + q.s * (n - a) === q.T) hits.push(a);
      return hits.length === 1 && hits[0] === key && tracesMatch(p, s4Tickets);
    }
    if (variant === "count" && q.sys === "parab") {
      const disc = q.m * q.m - 4 * (q.c - q.b);
      const actual = disc < 0 ? "none" : disc === 0 ? "one" : "two";
      return actual === q.kind && keyText === COUNT_LABELS[actual] && tracesMatch(p, s4Count);
    }
    if (variant === "count") {
      const det = q.a * q.b2 - q.b * q.a2;
      const parallelConsts = q.a * q.c2 - q.a2 * q.c;
      const actual = det !== 0 ? "one" : parallelConsts === 0 && q.b * q.c2 - q.b2 * q.c === 0 ? "inf" : "none";
      return actual === q.kind && keyText === COUNT_LABELS[actual] && tracesMatch(p, s4Count);
    }
    // paramk: parallel (no solution) needs proportional coefficients and a constant that breaks the proportion.
    const ok = q.a * q.l === key * q.b && key * q.c !== q.a * q.d;
    return ok && tracesMatch(p, s4K);
  }
};

/* ---------- U2.S5 · arithmetic and geometric sequences and sums ---------- */

const ord = (n: number): string => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
const s5Term = {
  plusOne: (q: any) => q.a1 + q.n * q.d,
  minusOne: (q: any) => q.a1 + (q.n - 2) * q.d,
  badD: (q: any) => q.A + (q.n - q.p) * (q.B - q.A),
  diffOnly: (q: any) => q.d,
  signSlip: (q: any) => q.B - (q.n - q.q) * q.d
};
const s5Sum = {
  last: (q: any) => q.a1 + (q.n - 1) * q.d,
  noHalf: (q: any) => q.n * (2 * q.a1 + (q.n - 1) * q.d),
  plusOne: (q: any) => ratio((q.n + 1) * (2 * q.a1 + q.n * q.d), 2),
  mean: (q: any) => ratio(2 * q.a1 + (q.n - 1) * q.d, 2),
  minusOne: (q: any) => ratio((q.n - 1) * (2 * q.a1 + (q.n - 2) * q.d), 2),
  nTimesLast: (q: any) => q.n * (q.a1 + (q.n - 1) * q.d)
};
const s5Geo = {
  arith: (q: any) => q.a + (q.n - 1) * q.r,
  plusOne: (q: any) => q.a * q.r ** q.n,
  powAll: (q: any) => (q.a * q.r) ** (q.n - 1),
  mulN: (q: any) => q.a * q.r * (q.n - 1),
  minusOne: (q: any) => q.a * q.r ** (q.n - 2)
};
const seqTex = (first: number, d: number, k = 3): string => Array.from({ length: k }, (_, i) => first + i * d).join(", ");

export const u2s5: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(
        () => { const d = rng.pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]); const a1 = rng.int(-10, 15); const p = rng.int(2, 5); const q = p + rng.int(2, 4); return { a1, d, p, q, n: q + rng.int(3, 7) }; },
        (q0) => {
          const q = { ...q0, A: q0.a1 + (q0.p - 1) * q0.d, B: q0.a1 + (q0.q - 1) * q0.d };
          const key = q.a1 + (q.n - 1) * q.d;
          return numDraft({
            variant: "term", level: 4, steps: 3, closer: "what", key, params: q, errs: s5Term,
            specs: [
              { why: "plusOne", tag: "sequence_term_slip", trace: `This is the ${ord(q.n + 1)} term. It takes one step too many.` },
              { why: "minusOne", tag: "sequence_term_slip", trace: `This is the ${ord(q.n - 1)} term. It stops one step too soon.`, recipe: "stop-early" },
              { why: "badD", tag: "sequence_term_slip", trace: `This uses ${q.B - q.A} as the common difference. That change is spread over ${q.q - q.p} steps.`, recipe: "missing-term" },
              { why: "diffOnly", tag: "answered_intermediate_value", trace: `This is the common difference, not the ${ord(q.n)} term.`, recipe: "read-input" },
              { why: "signSlip", tag: "sequence_term_slip", trace: `This steps backward from the ${ord(q.q)} term. The ${ord(q.n)} term comes after it.`, recipe: "sign-slip" }
            ],
            stem: `In an arithmetic sequence, the ${ord(q.p)} term is ${q.A} and the ${ord(q.q)} term is ${q.B}. What is the ${ord(q.n)} term of the sequence?`,
            solution: [
              { latex: `d = \\frac{${q.B} - ${par(q.A)}}{${q.q} - ${q.p}} = \\frac{${q.B - q.A}}{${q.q - q.p}} = ${q.d}`, annotation: "Find the common difference: the change in value divided by the number of steps." },
              { latex: `${q.n} - ${q.q} = ${q.n - q.q}`, annotation: `Count the steps from the ${ord(q.q)} term to the ${ord(q.n)} term.` },
              { latex: `a_{${q.n}} = ${q.B} + ${q.n - q.q}(${q.d}) = ${key}`, annotation: `Start at ${q.B} and take ${q.n - q.q} steps of ${q.d}.` }
            ],
            hints: ["Find the common difference first.", `From the ${ord(q.p)} term to the ${ord(q.q)} term is $${q.q} - ${q.p}$ steps, and the value goes from ${q.A} to ${q.B}. How much is each step?`]
          });
        },
        { a1: 3, d: 4, p: 3, q: 6, n: 10 }
      );
    }
    if (which === 1) {
      return attempt(
        () => ({ a1: rng.int(1, 9), d: rng.pick([2, 3, 4, 5, 6]), n: rng.int(8, 20) }),
        (q) => {
          const key = (q.n * (2 * q.a1 + (q.n - 1) * q.d)) / 2;
          if (!Number.isInteger(key)) return null;
          return numDraft({
            variant: "sum", level: 4, steps: 3, closer: "what", key, params: q, errs: s5Sum,
            specs: [
              { why: "last", tag: "wrong_target_quantity", trace: `This is the ${ord(q.n)} term. The question asks for the sum of all ${q.n} terms.`, recipe: "stop-early" },
              { why: "noHalf", tag: "sequence_term_slip", trace: "This is twice the sum. The first and last terms have to be averaged, so divide by 2.", recipe: "missing-term" },
              { why: "plusOne", tag: "sequence_term_slip", trace: `This is the sum of ${q.n + 1} terms, one too many.`, recipe: "off-by-one" },
              { why: "mean", tag: "answered_intermediate_value", trace: `This is the average of the terms. Multiply it by ${q.n}.`, recipe: "wrong-base" },
              { why: "minusOne", tag: "sequence_term_slip", trace: `This is the sum of ${q.n - 1} terms, one too few.`, recipe: "sign-slip" },
              { why: "nTimesLast", tag: "sequence_term_slip", trace: "This counts every term as if it were as large as the last one.", recipe: "wrong-operation" }
            ],
            stem: `What is the sum of the first ${q.n} terms of the arithmetic sequence ${seqTex(q.a1, q.d)}, ...?`,
            solution: [
              { latex: `a_{${q.n}} = ${q.a1} + ${q.n - 1}(${q.d}) = ${q.a1 + (q.n - 1) * q.d}`, annotation: `Find the ${ord(q.n)} term, which is ${q.n - 1} steps of ${q.d} after the first.` },
              { latex: `${q.a1} + ${q.a1 + (q.n - 1) * q.d} = ${2 * q.a1 + (q.n - 1) * q.d}`, annotation: "Add the first and last terms." },
              { latex: `\\frac{${q.n}}{2}(${2 * q.a1 + (q.n - 1) * q.d}) = ${key}`, annotation: `Half of that is the average term. Multiply it by the ${q.n} terms.` }
            ],
            hints: ["The sum is the number of terms times the average of the first and last terms.", `The ${ord(q.n)} term is $${q.a1} + ${q.n - 1}(${q.d})$. Find it, and then average it with the first term, ${q.a1}.`]
          });
        },
        { a1: 3, d: 4, n: 10 }
      );
    }
    return attempt(
      () => ({ a: rng.int(1, 5), r: rng.pick([2, 3, -2, 4]), n: rng.int(4, 6) }),
      (q) => {
        const key = q.a * q.r ** (q.n - 1);
        return numDraft({
          variant: "geo", level: 3, steps: 2, closer: "what", key, params: q, errs: s5Geo,
          specs: [
            { why: "arith", tag: "sequence_term_slip", trace: `This adds ${q.r} each time. In a geometric sequence, each term is multiplied by ${q.r}.`, recipe: "rule-almost-right" },
            { why: "plusOne", tag: "sequence_term_slip", trace: `This multiplies by ${q.r} a total of ${q.n} times. The first term already counts as one term, so use ${q.n - 1}.`, recipe: "off-by-one" },
            { why: "powAll", tag: "sequence_term_slip", trace: `This raises the first term, ${q.a}, to the power too. Only the ratio is repeated.`, recipe: "wrong-base" },
            { why: "mulN", tag: "sequence_term_slip", trace: `This multiplies by ${q.r} once and then by ${q.n - 1}. Multiply by ${q.r} a total of ${q.n - 1} times.`, recipe: "not-powered" },
            { why: "minusOne", tag: "sequence_term_slip", trace: `This is the ${ord(q.n - 1)} term. It needs one more multiplication by ${q.r}.`, recipe: "stop-early" }
          ],
          stem: `A geometric sequence has first term ${q.a} and common ratio ${q.r}. What is the ${ord(q.n)} term of the sequence?`,
          solution: [
              { latex: `${q.n} - 1 = ${q.n - 1}`, annotation: `From the 1st term to the ${ord(q.n)}, you multiply by ${q.r} a total of ${q.n - 1} times.` },
              { latex: `(${q.r})^{${q.n - 1}} = ${q.r ** (q.n - 1)}`, annotation: "Raise the common ratio to that power." },
              { latex: `a_{${q.n}} = ${q.a} \\cdot ${par(q.r ** (q.n - 1))} = ${key}`, annotation: "Multiply by the first term." }
            ],
          hints: ["Each term is the previous term times the ratio.", `The first term is ${q.a}. How many times do you multiply by ${q.r} to get from the 1st term to the ${ord(q.n)}?`]
        });
      },
      { a: 2, r: 3, n: 5 }
    );
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "term") {
      const d = (q.B - q.A) / (q.q - q.p);
      const seq: number[] = [q.A - (q.p - 1) * d];
      for (let i = 1; i < q.n; i++) seq.push((seq[i - 1] as number) + d);
      return d === q.d && seq[q.n - 1] === key && seq[q.p - 1] === q.A && seq[q.q - 1] === q.B && tracesMatch(p, s5Term);
    }
    if (variant === "sum") {
      let t = q.a1; let s = 0;
      for (let i = 0; i < q.n; i++) { s += t; t += q.d; }
      return s === key && tracesMatch(p, s5Sum);
    }
    let t = q.a;
    for (let i = 1; i < q.n; i++) t *= q.r;
    return t === key && tracesMatch(p, s5Geo);
  }
};
