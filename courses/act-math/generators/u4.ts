/** Unit 4 generators: functions, inverses, graph reading, exponential models, asymptotes and piecewise rules, logarithms. */
import { pickDistinct, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, polyTex, readItem, textDraft } from "./build.ts";
import { at, derangement, exact, frac, lin, nonzero, num, par, sgn, sumTex, undo, xm } from "./util.ts";

/* ---------- U4.S1 · function notation, tables, composition, domain ---------- */

const s1Comp = {
  rev: (q: any) => q.a * (q.k * q.k + q.c) + q.b,
  fk: (q: any) => q.a * q.k + q.b,
  gk: (q: any) => q.k * q.k + q.c,
  prod: (q: any) => (q.a * q.k + q.b) * (q.k * q.k + q.c),
  noSq: (q: any) => q.a * q.k + q.b + q.c,
  negC: (q: any) => (q.a * q.k + q.b) ** 2 - q.c,
  sqSum: (q: any) => (q.a * q.k + q.b + q.c) ** 2
};
const s1Tab = {
  fk: (q: any) => q.f[q.k - 1],
  gk: (q: any) => q.g[q.k - 1],
  sum: (q: any) => q.f[q.k - 1] + q.g[q.k - 1],
  prod: (q: any) => q.f[q.k - 1] * q.g[q.k - 1],
  next: (q: any) => (q.f[q.k - 1] < 4 ? q.g[q.f[q.k - 1]] : null)
};
const s1Dom = {
  neg: (q: any) => -q.a,
  zero: () => 0,
  numZero: (q: any) => q.r,
  numConst: (q: any) => -q.p * q.r
};
const s1Neg = {
  pos: (q: any) => q.a * q.k * q.k + q.b * q.k + q.c,
  negSq: (q: any) => -q.a * q.k * q.k - q.b * q.k + q.c,
  negAll: (q: any) => -(q.a * q.k * q.k + q.b * q.k + q.c),
  times2: (q: any) => -2 * q.a * q.k - q.b * q.k + q.c,
  negC: (q: any) => q.a * q.k * q.k - q.b * q.k - q.c,
  dropC: (q: any) => q.a * q.k * q.k - q.b * q.k
};

export const u4s1: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ a: nonzero(-4, 5, rng), b: nonzero(-6, 6, rng), c: nonzero(-5, 5, rng), k: nonzero(-3, 4, rng) }), (q) => {
        const key = (q.a * q.k + q.b) ** 2 + q.c;
        if (Math.abs(key) > 400) return null;
        return numDraft({
          variant: "compose", level: 3, steps: 2, closer: "value", key, params: q, errs: s1Comp,
          specs: [
            { why: "rev", tag: "composition_order_reversed", trace: `This is $f(g(${q.k}))$. The question asks for $g(f(${q.k}))$, so use $f$ first.` },
            { why: "fk", tag: "answered_intermediate_value", trace: `This is $f(${q.k})$. Put it into $g$ to finish.`, recipe: "stop-early" },
            { why: "gk", tag: "wrong_target_quantity", trace: `This is $g(${q.k})$. The input of $g$ is $f(${q.k})$, not ${q.k}.`, recipe: "read-input" },
            { why: "prod", tag: "wrong_target_quantity", trace: `This multiplies $f(${q.k})$ by $g(${q.k})$. The notation $g(f(${q.k}))$ means to put one result into the other function.`, recipe: "wrong-operation" },
            { why: "noSq", tag: "answered_intermediate_value", trace: `This does not square $f(${q.k})$. The rule for $g$ squares its input first.`, recipe: "not-powered" },
            { why: "negC", tag: "composition_order_reversed", trace: `This has the wrong sign on ${Math.abs(q.c)}. The rule is $g(x) = ${polyTex([1, 0, q.c])}$.`, recipe: "sign-slip" },
            { why: "sqSum", tag: "composition_order_reversed", trace: `This combines $f(${q.k})$ with the ${Math.abs(q.c)} before squaring. The rule for $g$ squares only its input.`, recipe: "wrong-base" }
          ],
          stem: `The functions $f$ and $g$ are defined by $f(x) = ${lin(q.a, q.b)}$ and $g(x) = ${polyTex([1, 0, q.c])}$. What is the value of $g(f(${q.k}))$?`,
          solution: [
              { latex: `f(${q.k}) = ${at([q.a, q.b], q.k)} = ${q.a * q.k + q.b}`, annotation: `Work from the inside out. Put ${q.k} into $f$ first.` },
              { latex: `g(${q.a * q.k + q.b}) = (${q.a * q.k + q.b})^2 ${sgn(q.c)} ${Math.abs(q.c)}`, annotation: "Use that value as the input of $g$." },
              { latex: `${(q.a * q.k + q.b) ** 2} ${sgn(q.c)} ${Math.abs(q.c)} = ${key}`, annotation: "Square first, and then finish." }
            ],
          hints: ["In $g(f(k))$, the inner function $f$ is evaluated first.", `Start inside: $f(${q.k}) = ${at([q.a, q.b], q.k)}$. Then put that result into $g$.`]
        });
      }, { a: 2, b: 1, c: 3, k: 2 });
    }
    if (which === 1) {
      return attempt(() => ({ f: Array.from({ length: 4 }, () => rng.int(1, 4)), g: pickDistinct(rng, 5, 25, 4), k: rng.int(1, 4) }), (q) => {
        const fk = q.f[q.k - 1] as number;
        if (fk === q.k) return null;
        const key = q.g[fk - 1] as number;
        return numDraft({
          variant: "table", level: 2, steps: 2, closer: "value", key, params: q, errs: s1Tab,
          specs: [
            { why: "fk", tag: "answered_intermediate_value", trace: `This is $f(${q.k})$. Now find $g$ of that number.`, recipe: "stop-early" },
            { why: "gk", tag: "composition_order_reversed", trace: `This is $g(${q.k})$. The input of $g$ is $f(${q.k})$, not ${q.k}.` },
            { why: "sum", tag: "wrong_target_quantity", trace: `This adds $f(${q.k})$ and $g(${q.k})$. The notation $g(f(${q.k}))$ means to put one result into the other function.`, recipe: "wrong-operation" },
            { why: "prod", tag: "wrong_target_quantity", trace: `This multiplies $f(${q.k})$ and $g(${q.k})$. The notation $g(f(${q.k}))$ means to put one result into the other function.`, recipe: "wrong-base" },
            { why: "next", tag: "answered_intermediate_value", trace: `This is $g(${fk + 1})$. The value of $f(${q.k})$ is ${fk}, so read $g(${fk})$.`, recipe: "off-by-one" }
          ],
          stem: `Some values of the functions $f$ and $g$ are $${q.f.map((v: number, i: number) => `f(${i + 1}) = ${v}`).join(",\\ ")}$ and $${q.g.map((v: number, i: number) => `g(${i + 1}) = ${v}`).join(",\\ ")}$. What is the value of $g(f(${q.k}))$?`,
          solution: [
              { latex: `f(${q.k}) = ${fk}`, annotation: `Start inside: read $f(${q.k})$.` },
              { latex: `g(${fk}) = ${key}`, annotation: `So $g(f(${q.k}))$ is $g(${fk})$.` }
            ],
          hints: ["Find $f$ at the input, then look up $g$ at that result.", `Find $f(${q.k})$ first. Then use that number as the input of $g$.`]
        });
      }, { f: [3, 1, 4, 2], g: [7, 12, 9, 15], k: 1 });
    }
    if (which === 2) {
      return attempt(() => ({ p: rng.int(1, 3), r: nonzero(-6, 6, rng), a: nonzero(-7, 7, rng) }), (q) => {
        if (q.r === q.a) return null;
        const num = polyTex([q.p, -q.p * q.r]);
        return numDraft({
          variant: "domain", level: 2, steps: 2, closer: "what", key: q.a, params: q, errs: s1Dom,
          specs: [
            { why: "neg", tag: "domain_exclusion_forgotten", trace: `This has the wrong sign. At $x = ${-q.a}$, the denominator is ${-2 * q.a}, not 0.`, recipe: "sign-slip" },
            { why: "zero", tag: "domain_exclusion_forgotten", trace: `At $x = 0$, the denominator is ${-q.a}. That is allowed.`, recipe: "overgeneralize" },
            { why: "numZero", tag: "wrong_target_quantity", trace: "This makes the numerator 0. The function equals 0 there, which is allowed.", recipe: "wrong-side" },
            { why: "numConst", tag: "wrong_target_quantity", trace: "This is the constant in the numerator. Only the denominator limits the domain.", recipe: "read-input" }
          ],
          stem: `What value of $x$ is not in the domain of the function $f(x) = ${frac(num, xm(q.a))}$?`,
          solution: [
              { latex: `${xm(q.a)} = 0`, annotation: "A fraction is undefined when its denominator is 0." },
              { latex: `x = ${q.a}`, annotation: `${undo(-q.a)}` },
              { annotation: "The numerator does not matter here. It can be any number, even 0." }
            ],
          hints: ["Set the denominator equal to zero.", `Set the denominator equal to 0: $${xm(q.a)} = 0$. Which value of $x$ makes that true?`]
        });
      }, { p: 2, r: 3, a: -2 });
    }
    return attempt(() => ({ a: rng.int(1, 4), b: nonzero(-6, 6, rng), c: nonzero(-9, 9, rng), k: rng.int(1, 4) }), (q) => {
      const key = q.a * q.k * q.k - q.b * q.k + q.c;
      return numDraft({
        variant: "negInput", level: 2, steps: 2, closer: "value", key, params: q, errs: s1Neg,
        specs: [
          { why: "pos", tag: "answered_intermediate_value", trace: `This is $f(${q.k})$. The input is $-${q.k}$.`, recipe: "read-input" },
          { why: "negSq", tag: "answered_intermediate_value", trace: `This uses $-${q.k * q.k}$ for $(-${q.k})^2$. Squaring a negative number gives a positive number.`, recipe: "sign-slip" },
          { why: "negAll", tag: "answered_intermediate_value", trace: `This is the opposite of $f(${q.k})$. Put $-${q.k}$ into the rule instead.`, recipe: "wrong-operation" },
          { why: "times2", tag: "answered_intermediate_value", trace: `This uses $2(-${q.k})$ for $(-${q.k})^2$. Squaring means multiplying the number by itself.`, recipe: "not-powered" },
          { why: "negC", tag: "answered_intermediate_value", trace: `This has the wrong sign on the constant, ${q.c}. The constant does not change with the input.`, recipe: "wrong-base" },
          { why: "dropC", tag: "answered_intermediate_value", trace: `This leaves out the constant, ${q.c}.`, recipe: "missing-term" }
        ],
        stem: `The function $f$ is defined by $f(x) = ${polyTex([q.a, q.b, q.c])}$. What is the value of $f(-${q.k})$?`,
        solution: [
              { latex: `f(-${q.k}) = ${sumTex([[q.a, `(-${q.k})^2`], [q.b, `(-${q.k})`], [q.c, '']])}`, annotation: `Put $-${q.k}$ in for $x$, and keep the parentheses.` },
              { latex: `(-${q.k})^2 = ${q.k * q.k}`, annotation: "Square first. A negative number squared is positive." },
              { latex: `${sumTex([[q.a * q.k * q.k, ''], [-q.b * q.k, ''], [q.c, '']])} = ${key}`, annotation: "Work out each term, and then combine." }
            ],
        hints: ["Put the negative input in parentheses before squaring.", `Put $-${q.k}$ in parentheses: $${sumTex([[q.a, `(-${q.k})^2`], [q.b, `(-${q.k})`], [q.c, '']])}$. What is $(-${q.k})^2$?`]
      });
    }, { a: 2, b: -3, c: 5, k: 2 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "compose") return key === (q.a * q.k + q.b) ** 2 + q.c && tracesMatch(p, s1Comp);
    if (variant === "table") return key === q.g[q.f[q.k - 1] - 1] && tracesMatch(p, s1Tab);
    if (variant === "domain") return key === q.a && q.r !== q.a && tracesMatch(p, s1Dom);
    return key === q.a * (-q.k) ** 2 + q.b * -q.k + q.c && tracesMatch(p, s1Neg);
  }
};

/* ---------- U4.S2 · inverse functions ---------- */

const s2Eval = {
  applyF: (q: any) => q.a * q.k + q.b,
  plusB: (q: any) => exact(q.k + q.b, q.a),
  noDiv: (q: any) => q.k - q.b,
  divFirst: (q: any) => { const d = exact(q.k, q.a); return d === null ? null : d - q.b; }
};
const s2Tab = {
  fv: (q: any) => q.f[q.f[q.x0 - 1] - 1],
  v: (q: any) => q.f[q.x0 - 1],
  up: (q: any) => (q.x0 < 5 ? q.x0 + 1 : null),
  down: (q: any) => (q.x0 > 1 ? q.x0 - 1 : null)
};
const invText = (b: number, a: number): string => frac(`x ${b < 0 ? "+" : "-"} ${Math.abs(b)}`, String(a));
const s2Form = {
  signB: (q: any) => invText(-q.b, q.a),
  recip: (q: any) => frac("1", lin(q.a, q.b)),
  bOut: (q: any) => `${frac("x", String(q.a))} ${sgn(-q.b)} ${Math.abs(q.b)}`,
  mult: (q: any) => lin(q.a, -q.b),
  negKey: (q: any) => `-${invText(q.b, q.a)}`
};

export const u4s2: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ a: rng.int(2, 5), b: nonzero(-8, 8, rng), x0: nonzero(-5, 7, rng) }), (q0) => {
        const q = { ...q0, k: q0.a * q0.x0 + q0.b };
        return numDraft({
          variant: "eval", level: 3, steps: 2, closer: "value", key: q.x0, params: q, errs: s2Eval,
          specs: [
            { why: "applyF", tag: "inverse_swap_missed", trace: `This is $f(${q.k})$. The inverse asks which input gives an output of ${q.k}.` },
            { why: "plusB", tag: "inverse_swap_missed", trace: `This does not undo the ${q.b < 0 ? `subtraction of ${-q.b}` : `addition of ${q.b}`}. ${undo(q.b)}`, recipe: "sign-slip" },
            { why: "noDiv", tag: "answered_intermediate_value", trace: `This stops too soon. Divide by ${q.a} as well.`, recipe: "stop-early" },
            { why: "divFirst", tag: "composition_order_reversed", trace: `This divides by ${q.a} first. Undo the ${Math.abs(q.b)} first, and then divide.` }
          ],
          stem: `The function $f$ is defined by $f(x) = ${lin(q.a, q.b)}$. What is the value of $f^{-1}(${q.k})$?`,
          solution: [
              { latex: `${lin(q.a, q.b)} = ${q.k}`, annotation: `$f^{-1}(${q.k})$ is the input that $f$ turns into ${q.k}.` },
              { latex: `${q.a}x = ${q.k - q.b}`, annotation: `${undo(q.b)}` },
              { latex: `x = ${q.k - q.b} \\div ${q.a} = ${q.x0}`, annotation: `Divide both sides by ${q.a}.` }
            ],
          hints: ["Find the $x$ with $f(x) = k$.", `Set $${lin(q.a, q.b)}$ equal to ${q.k}. ${undo(q.b)} What comes next?`]
        });
      }, { a: 4, b: 8, x0: 5 });
    }
    if (which === 1) {
      return attempt(() => ({ f: derangement(rng, 5), x0: rng.int(1, 5) }), (q) => {
        const v = q.f[q.x0 - 1];
        return numDraft({
          variant: "table", level: 2, steps: 1, closer: "value", key: q.x0, params: q, errs: s2Tab,
          specs: [
            { why: "fv", tag: "inverse_swap_missed", trace: `This is $f(${v})$. The inverse works backward, from the output ${v} to its input.` },
            { why: "v", tag: "wrong_target_quantity", trace: "This is the output given in the question. Find the input that goes with it.", recipe: "read-input" },
            { why: "up", tag: "answered_intermediate_value", trace: `This input gives $f(${q.x0 + 1}) = ${q.f[q.x0] ?? ''}$, not ${v}.`, recipe: "off-by-one" },
            { why: "down", tag: "answered_intermediate_value", trace: `This input gives $f(${q.x0 - 1}) = ${q.f[q.x0 - 2] ?? ''}$, not ${v}.`, recipe: "wrong-side" }
          ],
          stem: `The function $f$ has an inverse. Its values are $${q.f.map((w: number, i: number) => `f(${i + 1}) = ${w}`).join(",\\ ")}$. What is the value of $f^{-1}(${v})$?`,
          solution: [
              { latex: `f(${q.x0}) = ${v}`, annotation: `$f^{-1}(${v})$ is the input that gives an output of ${v}. Find ${v} among the outputs.` },
              { latex: `f^{-1}(${v}) = ${q.x0}`, annotation: "The inverse turns that output back into its input." }
            ],
          hints: ["Look for the output in the table, then read its input.", `Look at the outputs of $f$. Which input gives the output ${v}?`]
        });
      }, { f: [3, 5, 1, 2, 4], x0: 2 });
    }
    return attempt(() => ({ a: rng.int(2, 5), b: nonzero(-9, 9, rng) }), (q) => {
    const key = invText(q.b, q.a);
    return textDraft({
      variant: "form", level: 3, steps: 2, closer: "which", kind: "latex", keyText: key, params: q, errs: s2Form,
      specs: [
        { why: "signB", tag: "inverse_swap_missed", trace: `This does not undo the ${q.b < 0 ? `subtraction of ${-q.b}` : `addition of ${q.b}`}. ${undo(q.b)}`, recipe: "sign-slip" },
        { why: "recip", tag: "inverse_swap_missed", trace: "This is 1 divided by $f(x)$. An inverse function undoes $f$. It is not a reciprocal.", recipe: "inverted" },
        { why: "bOut", tag: "composition_order_reversed", trace: `This divides only the $x$ by ${q.a}. Undo the ${Math.abs(q.b)} first, and then divide everything by ${q.a}.` },
        { why: "mult", tag: "inverse_swap_missed", trace: `This still multiplies by ${q.a}. To undo multiplying by ${q.a}, divide.`, recipe: "wrong-operation" },
        { why: "negKey", tag: "inverse_swap_missed", trace: "This is the opposite of the inverse. No step changes every sign.", recipe: "wrong-base" }
      ],
      stem: `Which of the following is the inverse function of $f(x) = ${lin(q.a, q.b)}$?`,
      solution: [
              { latex: `y = ${lin(q.a, q.b)} \\to x = ${lin(q.a, q.b, 'y')}`, annotation: "Write $y$ for $f(x)$, and then switch $x$ and $y$." },
              { latex: `x ${sgn(-q.b)} ${Math.abs(q.b)} = ${q.a}y`, annotation: `${undo(q.b)}` },
              { latex: `y = ${key}`, annotation: `Divide both sides by ${q.a}. This gives the inverse.` }
            ],
      hints: ["Undo the operations in the reverse order.", `The function multiplies by ${q.a}, and then ${q.b < 0 ? 'subtracts' : 'adds'} ${Math.abs(q.b)}. Which step do you undo first?`]
    });
    }, { a: 3, b: 5 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "eval") return key === q.x0 && q.a * q.x0 + q.b === q.k && tracesMatch(p, s2Eval);
    if (variant === "table") return key === q.x0 && q.f[key - 1] !== undefined && tracesMatch(p, s2Tab);
    return keyText === invText(q.b, q.a) && [-3, 0, 4, 10].every((t) => Math.abs(q.a * ((t - q.b) / q.a) + q.b - t) < 1e-9) && tracesMatch(p, s2Form);
  }
};

/* ---------- U4.S3 · reading graphs and rules: rate of change, symmetry, shifts ---------- */

const f2 = (q: any, x: number): number => q.a * x * x + q.b * x + q.c;
const s3Rate = {
  diff: (q: any) => f2(q, q.n) - f2(q, q.m),
  endVal: (q: any) => f2(q, q.n),
  neg: (q: any) => -(q.a * (q.m + q.n) + q.b),
  avgVal: (q: any) => exact(f2(q, q.m) + f2(q, q.n), 2),
  slope0: (q: any) => exact(f2(q, q.n), q.n),
  diffX: (q: any) => q.a * (q.n - q.m) + q.b,
  noLin: (q: any) => q.a * (q.m + q.n)
};
const s3Sym = { opp: (q: any) => (q.even ? -q.v : q.v), zero: () => 0, input: (q: any) => q.a, twice: (q: any) => 2 * q.v };
const s3Both = { evenOnly: (q: any) => q.v, oddOnly: (q: any) => -q.w, sum: (q: any) => q.v + q.w, swap: (q: any) => q.w - q.v, negBoth: (q: any) => -q.v - q.w, zero: () => 0 };
const s3Shift = {
  xFlip: (q: any) => q.p - q.h + q.q + q.k,
  yFlip: (q: any) => q.p + q.h + q.q - q.k,
  both: (q: any) => q.p - q.h + q.q - q.k,
  none: (q: any) => q.p + q.q,
  xOnly: (q: any) => q.p + q.h + q.q,
  yOnly: (q: any) => q.p + q.q + q.k
};
const shiftTxt = (v: number): string => `${v < 0 ? "+" : "-"} ${Math.abs(v)}`;

export const u4s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ a: rng.int(1, 3), b: nonzero(-6, 6, rng), c: nonzero(-8, 8, rng), m: rng.int(-3, 2), n: 0 }), (q0) => {
        const q = { ...q0, n: q0.m + rng.int(2, 5) };
        const key = q.a * (q.m + q.n) + q.b;
        return numDraft({
          variant: "formula", level: 4, steps: 3, closer: "what", key, params: q, errs: s3Rate,
          specs: [
            { why: "diff", tag: "rate_of_change_vs_value", trace: `This is the change in $f$. Divide it by the change in $x$, ${q.n - q.m}.`, recipe: "stop-early" },
            { why: "endVal", tag: "rate_of_change_vs_value", trace: `This is $f(${q.n})$, the value at one end. A rate of change compares both ends.`, recipe: "read-input" },
            { why: "neg", tag: "rate_of_change_vs_value", trace: "This has the wrong sign. Subtract in the same order on the top and the bottom.", recipe: "sign-slip" },
            { why: "avgVal", tag: "rate_of_change_vs_value", trace: "This is the average of the two function values. A rate of change uses their difference.", recipe: "wrong-operation" },
            { why: "slope0", tag: "rate_of_change_vs_value", trace: `This divides $f(${q.n})$ by ${q.n}. Use the change in $f$ and the change in $x$ from ${q.m} to ${q.n}.`, recipe: "wrong-base" },
            { why: "diffX", tag: "rate_of_change_vs_value", trace: `This does not match the change in $f$, ${f2(q, q.n) - f2(q, q.m)}, divided by the change in $x$, ${q.n - q.m}.`, recipe: "rule-almost-right" },
            { why: "noLin", tag: "rate_of_change_vs_value", trace: `This leaves out the $${sumTex([[q.b, 'x']])}$ term, which also changes from $x = ${q.m}$ to $x = ${q.n}$.`, recipe: "missing-term" }
          ],
          stem: `The function $f$ is defined by $f(x) = ${polyTex([q.a, q.b, q.c])}$. What is the average rate of change of $f$ over the interval from $x = ${q.m}$ to $x = ${q.n}$?`,
          solution: [
              { latex: `f(${q.m}) = ${at([q.a, q.b, q.c], q.m)} = ${f2(q, q.m)}`, annotation: `Put ${q.m} into the function.` },
              { latex: `f(${q.n}) = ${at([q.a, q.b, q.c], q.n)} = ${f2(q, q.n)}`, annotation: `Put ${q.n} into the function.` },
              { latex: `${f2(q, q.n)} - ${par(f2(q, q.m))} = ${f2(q, q.n) - f2(q, q.m)}`, annotation: "Find the change in $f$." },
              { latex: `\\frac{${f2(q, q.n) - f2(q, q.m)}}{${q.n} - ${par(q.m)}} = \\frac{${f2(q, q.n) - f2(q, q.m)}}{${q.n - q.m}} = ${key}`, annotation: "Divide by the change in $x$." }
            ],
          hints: ["Average rate of change is the change in $f$ divided by the change in $x$.", `Find $f(${q.m})$ and $f(${q.n})$. How much does $f$ change while $x$ goes from ${q.m} to ${q.n}?`]
        });
      }, { a: 1, b: 2, c: 1, m: 1, n: 4 });
    }
    if (which === 1) {
      return attempt(() => ({ even: rng.int(0, 1) === 1, a: rng.int(2, 9), v: nonzero(-9, 9, rng) }), (q) => {
        const key = q.even ? q.v : -q.v;
        return numDraft({
          variant: "parity", level: 2, steps: 1, closer: "value", key, params: q, errs: s3Sym,
          specs: [
            { why: "opp", tag: "transformation_direction_flip", trace: `This follows the rule for ${q.even ? 'an odd' : 'an even'} function. This function is ${q.even ? 'even' : 'odd'}.`, recipe: "rule-almost-right" },
            { why: "zero", tag: "rate_of_change_vs_value", trace: `This would be the ${q.even ? 'difference' : 'sum'} of the two outputs. The question asks for one output.`, recipe: "overgeneralize" },
            { why: "input", tag: "wrong_target_quantity", trace: `This is the input, ${q.a}. The question asks for an output.`, recipe: "read-input" },
            { why: "twice", tag: "rate_of_change_vs_value", trace: `This is 2 times $f(${q.a})$. The question asks for one output.`, recipe: "wrong-operation" }
          ],
          stem: `The function $f$ is ${q.even ? "even" : "odd"}. If $f(${q.a}) = ${q.v}$, what is the value of $f(-${q.a})$?`,
          solution: [
              { latex: `f(-x) = ${q.even ? '' : '-'}f(x)`, annotation: `${q.even ? 'An even function gives the same output for opposite inputs.' : 'An odd function gives opposite outputs for opposite inputs.'}` },
              { latex: `f(-${q.a}) = ${q.even ? '' : '-'}f(${q.a}) = ${q.even ? q.v : q.v < 0 ? `-(${q.v}) = ${-q.v}` : -q.v}`, annotation: `Use $x = ${q.a}$ and $f(${q.a}) = ${q.v}$.` }
            ],
          hints: ["Even: $f(-x) = f(x)$. Odd: $f(-x) = -f(x)$.", `You know the value at ${q.a} and need the value at $-${q.a}$. For an ${q.even ? 'even' : 'odd'} function, do opposite inputs give the same output or opposite outputs?`]
        });
      }, { even: true, a: 3, v: 7 });
    }
    if (which === 2) {
      return attempt(() => ({ a: rng.int(2, 8), v: nonzero(-9, 9, rng), w: nonzero(-9, 9, rng) }), (q) => {
        const key = q.v - q.w;
        if (q.v === q.w || q.v === -q.w) return null;
        return numDraft({
          variant: "both", level: 4, steps: 2, closer: "value", key, params: q, errs: s3Both,
          specs: [
            { why: "sum", tag: "transformation_direction_flip", trace: `This uses ${q.w} for $g(${q.a})$. Because $g$ is odd, $g(${q.a})$ is the opposite of $g(-${q.a})$.`, recipe: "sign-slip" },
            { why: "swap", tag: "transformation_direction_flip", trace: "This changes the sign of $f$ and keeps the sign of $g$. The even function keeps its sign, and the odd function changes.", recipe: "wrong-side" },
            { why: "negBoth", tag: "transformation_direction_flip", trace: "This changes both signs. Only the odd function, $g$, changes its sign.", recipe: "wrong-operation" },
            { why: "evenOnly", tag: "answered_intermediate_value", trace: `This is only $f(${q.a})$. Add $g(${q.a})$.`, recipe: "stop-early" },
            { why: "oddOnly", tag: "answered_intermediate_value", trace: `This is only $g(${q.a})$. Add $f(${q.a})$.`, recipe: "read-input" },
            { why: "zero", tag: "rate_of_change_vs_value", trace: "The two values do not cancel. They come from two different functions.", recipe: "overgeneralize" }
          ],
          stem: `The function $f$ is even and the function $g$ is odd. If $f(-${q.a}) = ${q.v}$ and $g(-${q.a}) = ${q.w}$, what is the value of $f(${q.a}) + g(${q.a})$?`,
          solution: [
              { latex: `f(${q.a}) = f(-${q.a}) = ${q.v}`, annotation: "An even function gives the same output for opposite inputs." },
              { latex: `g(${q.a}) = -g(-${q.a}) = ${-q.w}`, annotation: "An odd function gives opposite outputs for opposite inputs." },
              { latex: `${q.v} + ${par(-q.w)} = ${key}`, annotation: "Add the two values." }
            ],
          hints: ["Apply the even rule to $f$ and the odd rule to $g$.", `$f$ is even, so $f(${q.a})$ is the same as $f(-${q.a}) = ${q.v}$. $g$ is odd. How does $g(${q.a})$ compare with $g(-${q.a}) = ${q.w}$?`]
        });
      }, { a: 4, v: 6, w: 2 });
    }
    return attempt(() => ({ p: nonzero(-6, 6, rng), q: nonzero(-6, 6, rng), h: nonzero(-5, 5, rng), k: nonzero(-5, 5, rng) }), (q) => {
      const key = q.p + q.h + q.q + q.k;
      return numDraft({
        variant: "shift", level: 4, steps: 2, closer: "what", key, params: q, errs: s3Shift,
        specs: [
          { why: "xFlip", tag: "transformation_direction_flip", trace: `This moves the point ${q.h > 0 ? 'left' : 'right'}. Inside the parentheses, $x ${shiftTxt(q.h)}$ moves the graph ${q.h > 0 ? 'right' : 'left'}.`, recipe: "sign-slip" },
          { why: "yFlip", tag: "transformation_direction_flip", trace: `This moves the point ${q.k > 0 ? 'down' : 'up'}. Outside the parentheses, $${shiftTxt(-q.k)}$ moves the graph ${q.k > 0 ? 'up' : 'down'}.`, recipe: "wrong-side" },
          { why: "both", tag: "transformation_direction_flip", trace: "This moves the point the wrong way in both directions.", recipe: "inverted" },
          { why: "none", tag: "answered_intermediate_value", trace: `This adds the coordinates of the original point, $(${q.p}, ${q.q})$. Move the point first.`, recipe: "stop-early" },
          { why: "xOnly", tag: "answered_intermediate_value", trace: `This moves the point ${q.h > 0 ? 'right' : 'left'} but not ${q.k > 0 ? 'up' : 'down'}.`, recipe: "missing-term" },
          { why: "yOnly", tag: "answered_intermediate_value", trace: `This moves the point ${q.k > 0 ? 'up' : 'down'} but not ${q.h > 0 ? 'right' : 'left'}.`, recipe: "read-input" }
        ],
        stem: `The point $(${q.p}, ${q.q})$ is on the graph of $y = f(x)$. The function $g$ is defined by $g(x) = f(x ${shiftTxt(q.h)}) ${shiftTxt(-q.k)}$. What is the sum of the coordinates of the corresponding point on the graph of $y = g(x)$?`,
        solution: [
              { latex: `${q.p} ${sgn(q.h)} ${Math.abs(q.h)} = ${q.p + q.h}`, annotation: `Inside the parentheses, $x ${shiftTxt(q.h)}$ moves the graph ${q.h > 0 ? 'right' : 'left'} ${Math.abs(q.h)}. Find the new $x$-coordinate.` },
              { latex: `${q.q} ${sgn(q.k)} ${Math.abs(q.k)} = ${q.q + q.k}`, annotation: `Outside, $${shiftTxt(-q.k)}$ moves the graph ${q.k > 0 ? 'up' : 'down'} ${Math.abs(q.k)}. Find the new $y$-coordinate.` },
              { latex: `${q.p + q.h} + ${par(q.q + q.k)} = ${key}`, annotation: "Add the new coordinates." }
            ],
        hints: ["A change inside the parentheses works opposite to the sign; a change outside works with the sign.", `Inside, $x ${shiftTxt(q.h)}$ moves the graph ${Math.abs(q.h)} to the ${q.h > 0 ? 'right' : 'left'}. What does the $${shiftTxt(-q.k)}$ outside do to the $y$-coordinate?`]
      });
    }, { p: 2, q: 3, h: 4, k: -1 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "formula") return key === (f2(q, q.n) - f2(q, q.m)) / (q.n - q.m) && tracesMatch(p, s3Rate);
    if (variant === "parity") return key === (q.even ? q.v : -q.v) && tracesMatch(p, s3Sym);
    if (variant === "both") return key === q.v + -q.w && tracesMatch(p, s3Both);
    return key === q.p + q.h + (q.q + q.k) && tracesMatch(p, s3Shift);
  }
};

/* ---------- U4.S4 · exponential growth, decay and models (word scaffold + faded steps) ---------- */

const s4Dbl = {
  mult: (q: any) => (q.P * q.b ** (q.t * q.k) <= 5e6 ? q.P * q.b ** (q.t * q.k) : null),
  noPeriod: (q: any) => (q.P * q.b ** q.t <= 5e6 ? q.P * q.b ** q.t : null),
  times: (q: any) => q.P * q.b * q.n,
  oneLess: (q: any) => q.P * q.b ** (q.n - 1),
  newOnly: (q: any) => q.P * (q.b ** q.n - 1),
  oneMore: (q: any) => q.P * q.b ** (q.n + 1)
};
const FACTORS: Record<string, { p: number; q: number }[]> = {
  up: [{ p: 6, q: 5 }, { p: 5, q: 4 }, { p: 3, q: 2 }, { p: 11, q: 10 }],
  down: [{ p: 4, q: 5 }, { p: 3, q: 4 }, { p: 1, q: 2 }, { p: 9, q: 10 }, { p: 3, q: 5 }]
};
const RATE_OF = (f: { p: number; q: number }, up: boolean): number => (up ? ((f.p - f.q) * 100) / f.q : ((f.q - f.p) * 100) / f.q);
const s4Rate = {
  oneYear: (q: any) => exact(q.V * q.p, q.q),
  linear: (q: any) => exact(q.V * (q.up ? 100 + q.r * q.t : 100 - q.r * q.t), 100),
  rateFactor: (q: any) => exact(q.V * q.r ** q.t, 100 ** q.t),
  wrongDir: (q: any) => exact(q.V * (q.up ? 100 - q.r : 100 + q.r) ** q.t, 100 ** q.t),
  times: (q: any) => exact(q.V * q.p * q.t, q.q)
};
const s4Solve = {
  ratio: (q: any) => q.b * q.b,
  halfRatio: (q: any) => exact(q.b * q.b, 2),
  start: (q: any) => q.a,
  first: (q: any) => q.a * q.b,
  rate: (q: any) => q.b - 1
};

export const u4s4: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ b: rng.int(2, 3), P: rng.pick([10, 20, 25, 40, 50, 100]), k: rng.int(2, 3), n: rng.int(2, 4), t: 0 }), (q0) => {
        const q = { ...q0, t: q0.k * q0.n };
        const key = q.P * q.b ** q.n;
        const word = q.b === 2 ? "doubles" : "triples";
        return numDraft({
          variant: "double", level: 4, steps: 3, closer: "howmany", modeling: true, key, params: q, errs: s4Dbl, fade: true,
          specs: [
            { why: "mult", tag: "exponent_period_mult_vs_div", trace: `This multiplies ${q.t} by ${q.k} to get the exponent. Divide, because each ${q.b === 2 ? 'doubling' : 'tripling'} takes ${q.k} hours.`, recipe: "inverted" },
            { why: "noPeriod", tag: "exponent_period_mult_vs_div", trace: `This ${q.b === 2 ? 'doubles' : 'triples'} the number every hour. It happens only every ${q.k} hours.`, recipe: "scale-unit" },
            { why: "times", tag: "growth_factor_vs_rate", trace: `This multiplies by $${q.b} \\times ${q.n}$. The number is multiplied by ${q.b} again each time, which is $${q.b}^${q.n}$.`, recipe: "not-powered" },
            { why: "oneLess", tag: "growth_factor_vs_rate", trace: `This ${word} the number ${q.n - 1} ${q.n - 1 === 1 ? 'time' : 'times'}. It happens ${q.n} times in ${q.t} hours.`, recipe: "off-by-one" },
            { why: "newOnly", tag: "growth_factor_vs_rate", trace: `This is only the number of new bacteria. The total includes the ${q.P} at the start.`, recipe: "stop-early" },
            { why: "oneMore", tag: "growth_factor_vs_rate", trace: `This ${word} the number ${q.n + 1} times. It happens ${q.n} times in ${q.t} hours.`, recipe: "wrong-side" }
          ],
          stem: `A culture contains ${q.P} bacteria at the start of an experiment, and the number of bacteria ${word} every ${q.k} hours. How many bacteria are in the culture after ${q.t} hours?`,
          solution: [
              { latex: `${q.t} \\div ${q.k} = ${q.n}`, annotation: `Find how many times the number of bacteria ${word}.` },
              { latex: `${q.P} \\cdot ${q.b}^${q.n}`, annotation: `Each time, the number is multiplied by ${q.b}.` },
              { latex: `${q.P} \\cdot ${q.b ** q.n} = ${key}`, annotation: "Work out the power, and then multiply." }
            ],
          hints: ["Divide the total time by the length of one period to count the periods.", `How many times does the number ${q.b === 2 ? 'double' : 'triple'} in ${q.t} hours, if it happens every ${q.k} hours?`],
          scaffold: {
            target: "the number of bacteria after the given time", units: "bacteria",
            clues: [{ text: `${q.P} bacteria at the start`, role: "starting amount", math: String(q.P) }, { text: `${word} every ${q.k} hours`, role: "growth factor and period", math: `${q.b}^{t/${q.k}}` }, { text: `after ${q.t} hours`, role: "time", math: String(q.t) }],
            variable: { good: "$n$ = number of growth periods", bad: "$n$ = number of hours" },
            anchor: { prompt: `How many bacteria are there after ${q.k} hours?`, answer: String(q.P * q.b) },
            translation: [{ english: "start", math: String(q.P) }, { english: `${word} each period`, math: `\\times ${q.b}` }, { english: "number of periods", math: `${q.t}/${q.k}` }],
            model: { canonical: `${q.P}*${q.b}^${q.n}`, latex: `${q.P}(${q.b})^{${q.n}}` }, sanity: { q: "Should the number be much larger than the start?", a: "yes" }
          }
        });
      }, { b: 2, P: 50, k: 3, n: 3, t: 9 });
    }
    if (which === 1) {
      return attempt(() => ({ up: rng.int(0, 1) === 1, fi: rng.int(0, 4), t: rng.int(2, 3), m: rng.int(1, 3) }), (q0) => {
        const list = FACTORS[q0.up ? "up" : "down"]!;
        const fac = list[q0.fi];
        if (!fac) return null;
        const r = RATE_OF(fac, q0.up);
        if (!Number.isInteger(r)) return null;
        const q = { up: q0.up, p: fac.p, q: fac.q, r, t: q0.t, V: q0.m * fac.q ** q0.t };
        const key = q0.m * fac.p ** q0.t;
        const what = q.up ? "increases" : "decreases";
        return numDraft({
          variant: "rate", level: 4, steps: 3, closer: "value", modeling: true, key, params: q, errs: s4Rate, fade: true,
          specs: [
            { why: "oneYear", tag: "growth_factor_vs_rate", trace: `This is the value after 1 year. The question asks for ${q.t} years.`, recipe: "stop-early" },
            { why: "linear", tag: "growth_factor_vs_rate", trace: `This takes ${r}% of \\$${q.V} every year. Each year's change is ${r}% of the value the year before.`, recipe: "wrong-operation" },
            { why: "rateFactor", tag: "growth_factor_vs_rate", trace: `This multiplies by ${num(r / 100)} each year, which keeps only ${r}% of the value.`, recipe: "wrong-base" },
            { why: "wrongDir", tag: "growth_factor_vs_rate", trace: `This ${q.up ? 'decreases' : 'increases'} the value by ${r}% each year. The value ${what}.`, recipe: "sign-slip" },
            { why: "times", tag: "exponent_period_mult_vs_div", trace: `This finds the value after 1 year and multiplies it by ${q.t}. Multiply by ${num(q.p / q.q)} once for each year instead.`, recipe: "not-powered" }
          ],
          stem: `The value of a piece of equipment is \\$${q.V} today. Each year its value ${what} by ${r}% of its value the year before. What is the value of the equipment, in dollars, after ${q.t} years?`,
          solution: [
              { latex: `1 ${q.up ? '+' : '-'} ${num(r / 100)} = ${num(q.p / q.q)}`, annotation: "Write one year's change as a number to multiply by." },
              { latex: `${q.V}(${num(q.p / q.q)})^${q.t}`, annotation: `Multiply by it once for each of the ${q.t} years.` },
              { latex: `${q.V} \\cdot ${num((q.p / q.q) ** q.t)} = ${key}`, annotation: "Work out the power, and then multiply." }
            ],
          hints: ["The yearly factor is $1 + r$ for growth and $1 - r$ for decay, with $r$ as a decimal.", `After each year, the value is ${100 + (q.up ? r : -r)}% of what it was. What decimal do you multiply by, and how many times?`],
          scaffold: {
            target: "the value of the equipment after the given years", units: "dollars",
            clues: [{ text: `\\$${q.V} today`, role: "starting value", math: String(q.V) }, { text: `${what} by ${r}% each year`, role: "yearly factor", math: `${q.up ? "1 + " : "1 - "}${r / 100}` }, { text: `after ${q.t} years`, role: "time", math: String(q.t) }],
            variable: { good: "$V$ = value after $t$ years", bad: "$V$ = the yearly percent" },
            anchor: { prompt: "What is the value after 1 year?", answer: String((q.V * q.p) / q.q) },
            translation: [{ english: "starting value", math: String(q.V) }, { english: `${what} by ${r}% each year`, math: `\\times ${q.p / q.q}` }, { english: "after the years", math: `^{${q.t}}` }],
            model: { canonical: `${q.V}*(${q.p}/${q.q})^${q.t}`, latex: `${q.V}\\left(${q.p / q.q}\\right)^{${q.t}}` }, sanity: { q: `Should the value be ${q.up ? "larger" : "smaller"} than the start?`, a: q.up ? "larger" : "smaller" }
          }
        });
      }, { up: true, fi: 0, t: 2, m: 1 });
    }
    return attempt(() => ({ a: rng.int(1, 5), b: rng.int(2, 4) }), (q) => {
      const v1 = q.a * q.b;
      const v3 = q.a * q.b ** 3;
      return numDraft({
        variant: "solve", level: 5, steps: 3, closer: "value", key: q.b, params: q, errs: s4Solve, fade: true,
        specs: [
          { why: "ratio", tag: "exponent_period_mult_vs_div", trace: "This is $b^2$. Take the square root to get $b$.", recipe: "stop-early" },
          { why: "halfRatio", tag: "exponent_period_mult_vs_div", trace: "This divides $b^2$ by 2. To undo a square, take the square root.", recipe: "inverted" },
          { why: "start", tag: "answered_intermediate_value", trace: "This is the value of $a$. The question asks for $b$.", recipe: "read-input" },
          { why: "first", tag: "growth_factor_vs_rate", trace: "This is $f(1)$, which equals $ab$.", recipe: "wrong-base" },
          { why: "rate", tag: "growth_factor_vs_rate", trace: "This is $b - 1$, the growth rate. The question asks for $b$.", recipe: "wrong-operation" }
        ],
        stem: `The function $f$ is defined by $f(x) = a \\cdot b^x$, where $a$ and $b$ are positive constants. If $f(1) = ${v1}$ and $f(3) = ${v3}$, what is the value of $b$?`,
        solution: [
              { latex: `ab = ${v1}, \\quad ab^3 = ${v3}`, annotation: "Write both values with $a$ and $b$." },
              { latex: `\\frac{ab^3}{ab} = b^2 = \\frac{${v3}}{${v1}} = ${q.b * q.b}`, annotation: "Divide, so that $a$ cancels." },
              { latex: `b = \\sqrt{${q.b * q.b}} = ${q.b}`, annotation: "Take the positive square root, because $b$ is positive." }
            ],
        hints: ["Divide $f(3)$ by $f(1)$ so that $a$ cancels.", `From $f(1)$ to $f(3)$, the value is multiplied by $b$ twice. What is $${v3} \\div ${v1}$?`]
      });
    }, { a: 2, b: 3 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "double") return key === q.P * q.b ** (q.t / q.k) && q.t % q.k === 0 && tracesMatch(p, s4Dbl);
    if (variant === "rate") {
      let v = q.V;
      for (let i = 0; i < q.t; i++) v = (v * q.p) / q.q;
      return key === v && Number.isInteger(v) && q.r === RATE_OF({ p: q.p, q: q.q }, q.up) && tracesMatch(p, s4Rate);
    }
    return key === q.b && q.a * q.b ** 3 / (q.a * q.b) === q.b * q.b && tracesMatch(p, s4Solve);
  }
};

/* ---------- U4.S5 · asymptotes, piecewise and step functions ---------- */

const s5V = {
  hole: (q: any) => `x = ${q.h}`,
  neg: (q: any) => `x = ${-q.a}`,
  zero: (q: any) => `x = ${q.p}`,
  horiz: () => "y = 1"
};
const s5H = {
  lead: (q: any) => q.r * q.m,
  vert: (q: any) => -q.t,
  neg: (q: any) => -q.m,
  den: (q: any) => q.r,
  consts: (q: any) => exact(q.q, q.s)
};
const r1 = (q: any, x: number): number => q.m1 * x * x + q.c1;
const r2 = (q: any, x: number): number => q.m2 * x + q.c2;
/** The pair of inputs: the first uses the first rule and the second uses the second rule. */
const x1Of = (q: any): number => (q.strict ? q.a - 1 : q.a);
const s5P = {
  wrongBoundary: (q: any) => (q.strict ? r1(q, x1Of(q)) + r1(q, x1Of(q) + 1) : r2(q, x1Of(q)) + r2(q, x1Of(q) + 1)),
  otherRule: (q: any) => (q.strict ? r2(q, x1Of(q)) + r2(q, x1Of(q) + 1) : r1(q, x1Of(q)) + r1(q, x1Of(q) + 1)),
  swapped: (q: any) => r2(q, x1Of(q)) + r1(q, x1Of(q) + 1),
  second: (q: any) => r2(q, x1Of(q) + 1)
};
const s5S = {
  floor: (q: any) => q.base + q.extra * (Math.floor(q.min / 60) - 1),
  nearest: (q: any) => q.base + q.extra * (Math.round(q.min / 60) - 1),
  noBase: (q: any) => q.extra * Math.ceil(q.min / 60),
  allBase: (q: any) => q.base * Math.ceil(q.min / 60),
  oneMore: (q: any) => q.base + q.extra * Math.ceil(q.min / 60)
};

export const u4s5: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ h: nonzero(-6, 6, rng), p: nonzero(-6, 6, rng), a: nonzero(-6, 6, rng) }), (z) => {
        if (new Set([z.h, z.p, z.a, -z.a]).size < 4) return null;
        return textDraft({
          variant: "vertical", level: 4, steps: 2, closer: "which", kind: "latex", keyText: `x = ${z.a}`, params: z, errs: s5V,
          specs: [
            { why: "hole", tag: "asymptote_vs_hole", trace: `The factor $(${xm(z.h)})$ cancels, so the graph has a hole here, not an asymptote.` },
            { why: "neg", tag: "domain_exclusion_forgotten", trace: `This has the wrong sign. The factor $(${xm(z.a)})$ is not 0 when $x = ${-z.a}$.`, recipe: "sign-slip" },
            { why: "zero", tag: "wrong_target_quantity", trace: "This makes the numerator 0, so the graph crosses the $x$-axis here.", recipe: "stop-early" },
            { why: "horiz", tag: "wrong_target_quantity", trace: "This is the horizontal asymptote. The question asks for the vertical one.", recipe: "wrong-side" }
          ],
          stem: `Which of the following is the equation of the vertical asymptote of the graph of $f(x) = ${frac(`(${xm(z.h)})(${xm(z.p)})`, `(${xm(z.h)})(${xm(z.a)})`)}$?`,
          solution: [
              { latex: `f(x) = ${frac(xm(z.p), xm(z.a))}, \\quad x \\ne ${z.h}`, annotation: `The factor $(${xm(z.h)})$ cancels, which leaves a hole at $x = ${z.h}$.` },
              { latex: `${xm(z.a)} = 0`, annotation: "The factor still in the denominator gives the vertical asymptote. Set it equal to 0." },
              { latex: `x = ${z.a}`, annotation: `${undo(-z.a)}` }
            ],
          hints: ["Cancel common factors first; a canceled factor leaves a hole.", `The factor $(${xm(z.h)})$ is on the top and the bottom, so it cancels. What makes the factor that is left in the denominator equal to 0?`]
        });
      }, { h: 2, p: -3, a: 4 });
    }
    if (which === 1) {
      return attempt(() => ({ r: rng.int(2, 4), m: nonzero(-5, 5, rng), q: nonzero(-9, 9, rng), t: nonzero(-5, 5, rng), s: 0 }), (z0) => {
        const z = { ...z0, s: z0.r * z0.t };
        return numDraft({
          variant: "horizontal", level: 2, steps: 2, closer: "value", key: z.m, params: z, errs: s5H,
          specs: [
            { why: "lead", tag: "answered_intermediate_value", trace: `This is the number multiplied by $x$ on the top. Divide it by ${z.r}.`, recipe: "stop-early" },
            { why: "vert", tag: "asymptote_vs_hole", trace: "This makes the denominator 0, so it gives the vertical asymptote.", recipe: "wrong-side" },
            { why: "neg", tag: "asymptote_vs_hole", trace: `This has the wrong sign. Divide ${z.r * z.m} by ${z.r}.`, recipe: "sign-slip" },
            { why: "den", tag: "wrong_target_quantity", trace: "This is the number multiplied by $x$ on the bottom. Divide the top number by it.", recipe: "read-input" },
            { why: "consts", tag: "asymptote_vs_hole", trace: "This divides the constants. For large values of $x$, the $x$ terms decide the height.", recipe: "wrong-base" }
          ],
          stem: `The graph of $f(x) = ${frac(lin(z.r * z.m, z.q), lin(z.r, z.s))}$ has the horizontal asymptote $y = c$. What is the value of $c$?`,
          solution: [
              { latex: `f(x) \\approx \\frac{${lin(z.r * z.m, 0)}}{${lin(z.r, 0)}}`, annotation: "For very large values of $x$, the constants hardly matter. Compare the $x$ terms." },
              { latex: `c = ${frac(String(z.r * z.m), String(z.r))} = ${z.m}`, annotation: "Divide the numbers multiplied by $x$." }
            ],
          hints: ["Compare the highest-power terms in the numerator and denominator.", `When $x$ is very large, $${lin(z.r * z.m, 0)}$ and $${lin(z.r, 0)}$ matter much more than the constants. What is $${lin(z.r * z.m, 0)} \\div ${lin(z.r, 0)}$?`]
        });
      }, { r: 2, m: 3, q: 5, t: 1, s: 2 });
    }
    if (which === 2) {
      return attempt(() => ({ a: rng.int(1, 4), m1: nonzero(-3, 3, rng), c1: nonzero(-6, 6, rng), m2: nonzero(-5, 5, rng), c2: nonzero(-8, 8, rng), strict: rng.int(0, 1) === 1 }), (q) => {
        const x1 = x1Of(q);
        const key = r1(q, x1) + r2(q, x1 + 1);
        const first = polyTex([q.m1, 0, q.c1]);
        const second = lin(q.m2, q.c2);
        const neg = (v: number): string => (v < 0 ? `(${v})` : String(v));
        return numDraft({
          variant: "piece", level: 4, steps: 3, closer: "value", key, params: q, errs: s5P,
          specs: [
            { why: "wrongBoundary", tag: "domain_exclusion_forgotten", trace: `This uses the ${q.strict ? 'first' : 'second'} rule at $x = ${q.a}$. The ${q.strict ? 'second' : 'first'} rule is the one that includes ${q.a}.` },
            { why: "otherRule", tag: "domain_exclusion_forgotten", trace: `This uses the ${q.strict ? 'second' : 'first'} rule for both inputs. The two inputs need different rules.`, recipe: "overgeneralize" },
            { why: "swapped", tag: "domain_exclusion_forgotten", trace: "This uses each rule for the wrong input. Check which inequality each input fits.", recipe: "wrong-side" },
            { why: "second", tag: "answered_intermediate_value", trace: `This is only $f(${x1 + 1})$. Add $f(${x1})$.`, recipe: "stop-early" }
          ],
          stem: `The function $f$ is defined by $f(x) = ${first}$ for $x ${q.strict ? "<" : "\\le"} ${q.a}$ and $f(x) = ${second}$ for $x ${q.strict ? "\\ge" : ">"} ${q.a}$. What is the value of $f(${x1}) + f(${x1 + 1})$?`,
          solution: [
              { latex: `f(${x1}) = ${at([q.m1, 0, q.c1], x1)} = ${r1(q, x1)}`, annotation: `${x1} is ${q.strict ? `less than ${q.a}` : `equal to ${q.a}, and the first rule includes ${q.a}`}. Use the first rule.` },
              { latex: `f(${x1 + 1}) = ${at([q.m2, q.c2], x1 + 1)} = ${r2(q, x1 + 1)}`, annotation: `${x1 + 1} is ${q.strict ? `equal to ${q.a}, and the second rule includes ${q.a}` : `greater than ${q.a}`}. Use the second rule.` },
              { latex: `${r1(q, x1)} + ${neg(r2(q, x1 + 1))} = ${key}`, annotation: "Add the two values." }
            ],
          hints: ["Check which inequality includes the boundary value.", `The rule changes at $x = ${q.a}$. Is ${x1} ${q.strict ? 'less than' : 'less than or equal to'} ${q.a}? Is ${x1 + 1}? Pick a rule for each input.`]
        });
      }, { a: 4, m1: 3, c1: 6, m2: -2, c2: 7, strict: false });
    }
    return attempt(() => ({ base: rng.int(2, 6), extra: rng.int(1, 4), min: 0 }), (q0) => {
      const hrs = rng.int(2, 6);
      const q = { ...q0, min: hrs * 60 + rng.pick([10, 15, 20, 25, 40, 45, 50]) };
      const key = q.base + q.extra * (Math.ceil(q.min / 60) - 1);
      return numDraft({
        variant: "step", level: 4, steps: 2, closer: "howmany", modeling: true, key, params: q, errs: s5S,
        specs: [
          { why: "floor", tag: "domain_exclusion_forgotten", trace: `This leaves out the last ${q.min % 60} minutes. Part of an hour is charged as a full hour.`, recipe: "off-by-one" },
          { why: "nearest", tag: "domain_exclusion_forgotten", trace: `This rounds the ${q.min % 60} minutes down. Part of an hour is always rounded up.`, recipe: "rule-almost-right" },
          { why: "noBase", tag: "fixed_vs_rate_swapped", trace: `This charges \\$${q.extra} for every hour. The first hour costs \\$${q.base}.`, recipe: "missing-term" },
          { why: "allBase", tag: "fixed_vs_rate_swapped", trace: `This charges \\$${q.base} for every hour. Only the first hour costs that much.`, recipe: "wrong-base" },
          { why: "oneMore", tag: "fixed_vs_rate_swapped", trace: `This charges for ${Math.ceil(q.min / 60)} additional hours. The first hour is not an additional hour.`, recipe: "scale-unit" }
        ],
        stem: `A parking garage charges \\$${q.base} for the first hour or any part of the first hour, and \\$${q.extra} for each additional hour or any part of an additional hour. How many dollars does it cost to park for ${Math.floor(q.min / 60)} hours and ${q.min % 60} minutes?`,
        solution: [
              { latex: `${Math.floor(q.min / 60)} + 1 = ${Math.ceil(q.min / 60)}`, annotation: `Any part of an hour costs as much as a full hour, so the ${q.min % 60} minutes count as 1 more hour.` },
              { latex: `${Math.ceil(q.min / 60)} - 1 = ${Math.ceil(q.min / 60) - 1}`, annotation: "The first hour has its own price. Count the additional hours." },
              { latex: `${q.base} + ${q.extra} \\cdot ${Math.ceil(q.min / 60) - 1} = ${key}`, annotation: "Add the cost of the first hour and the cost of the additional hours." }
            ],
        hints: ["Round the time up to the next whole hour.", `The extra ${q.min % 60} minutes count as a full hour. How many hours are charged? How many of them are additional hours?`]
      });
    }, { base: 3, extra: 2, min: 200 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "vertical") return keyText === `x = ${q.a}` && new Set([q.h, q.p, q.a]).size === 3 && tracesMatch(p, s5V);
    if (variant === "horizontal") return key === q.m && q.r * q.m / q.r === q.m && tracesMatch(p, s5H);
    if (variant === "piece") return key === r1(q, x1Of(q)) + r2(q, x1Of(q) + 1) && (q.strict ? x1Of(q) < q.a : x1Of(q) <= q.a) && tracesMatch(p, s5P);
    return key === q.base + q.extra * (Math.ceil(q.min / 60) - 1) && tracesMatch(p, s5S);
  }
};

/* ---------- U4.S6 · logarithms ---------- */

const s6Conv = {
  prod: (q: any) => q.b * q.y,
  flip: (q: any) => q.y ** q.b,
  sum: (q: any) => q.b + q.y,
  expOnly: (q: any) => q.y,
  up1: (q: any) => q.b ** (q.y + 1)
};
const s6Law = {
  prod: (q: any) => q.i * q.j,
  argProd: (q: any) => q.b ** (q.i + q.j),
  argSum: (q: any) => q.b ** q.i + q.b ** q.j,
  diff: (q: any) => Math.abs(q.i - q.j) || null,
  first: (q: any) => q.i,
  second: (q: any) => q.j
};
const s6Solve = {
  prod: (q: any) => q.b * q.d - q.c,
  plusC: (q: any) => q.b ** q.d + q.c,
  noC: (q: any) => q.b ** q.d,
  dMinusC: (q: any) => q.d - q.c
};

export const u4s6: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ b: rng.int(2, 5), y: rng.int(2, 4) }), (q) => {
        const key = q.b ** q.y;
        if (key > 700) return null;
        return numDraft({
          variant: "convert", level: 2, steps: 1, closer: "value", key, params: q, errs: s6Conv,
          specs: [
            { why: "prod", tag: "log_rule_misapplied", trace: `This multiplies ${q.b} by ${q.y}. A logarithm is an exponent, so find $${q.b}^${q.y}$.`, recipe: "wrong-operation" },
            { why: "flip", tag: "log_rule_misapplied", trace: `This is $${q.y}^${q.b}$. The base is ${q.b}, and the exponent is ${q.y}.`, recipe: "wrong-side" },
            { why: "sum", tag: "log_rule_misapplied", trace: `This adds ${q.b} and ${q.y}. A logarithm is an exponent, so find $${q.b}^${q.y}$.`, recipe: "wrong-base" },
            { why: "expOnly", tag: "answered_intermediate_value", trace: "This is the exponent. The question asks for $x$, the result of the power.", recipe: "read-input" },
            { why: "up1", tag: "log_rule_misapplied", trace: `This is $${q.b}^${q.y + 1}$, one power too many.`, recipe: "off-by-one" }
          ],
          stem: `If $\\log_{${q.b}} x = ${q.y}$, what is the value of $x$?`,
          solution: [
              { latex: `\\log_{${q.b}} x = ${q.y} \\Rightarrow x = ${q.b}^${q.y}`, annotation: "A logarithm is an exponent. $\\log_b x = y$ means $b^y = x$." },
              { latex: `x = ${Array(q.y).fill(q.b).join(' \\cdot ')} = ${key}`, annotation: "Work out the power." }
            ],
          hints: ["Rewrite the equation in exponent form.", `$\\log_{${q.b}} x = ${q.y}$ says that ${q.y} is the exponent on ${q.b} that gives $x$. Write that as a power.`]
        });
      }, { b: 2, y: 5 });
    }
    if (which === 1) {
      return attempt(() => ({ b: rng.int(2, 3), i: rng.int(1, 4), j: rng.int(1, 4) }), (q) => {
        if (q.i === q.j) return null;
        const key = q.i + q.j;
        return numDraft({
          variant: "laws", level: 3, steps: 2, closer: "value", key, params: q, errs: s6Law,
          specs: [
            { why: "prod", tag: "log_rule_misapplied", trace: "This multiplies the two logarithms. The question asks for their sum." },
            { why: "argProd", tag: "log_rule_misapplied", trace: `This is $${q.b ** q.i} \\times ${q.b ** q.j}$. The logarithm of that product still has to be found.`, recipe: "stop-early" },
            { why: "argSum", tag: "log_rule_misapplied", trace: `This is $${q.b ** q.i} + ${q.b ** q.j}$. Find each logarithm first, and then add.`, recipe: "wrong-base" },
            { why: "diff", tag: "log_rule_misapplied", trace: "This subtracts the two logarithms. The question asks for their sum.", recipe: "sign-slip" },
            { why: "first", tag: "answered_intermediate_value", trace: `This is only $\\log_{${q.b}} ${q.b ** q.i}$. Add the other logarithm.`, recipe: "stop-early" },
            { why: "second", tag: "answered_intermediate_value", trace: `This is only $\\log_{${q.b}} ${q.b ** q.j}$. Add the other logarithm.`, recipe: "read-input" }
          ],
          stem: `What is the value of $\\log_{${q.b}} ${q.b ** q.i} + \\log_{${q.b}} ${q.b ** q.j}$?`,
          solution: [
              { latex: `${q.b}^${q.i} = ${q.b ** q.i} \\Rightarrow \\log_{${q.b}} ${q.b ** q.i} = ${q.i}`, annotation: "Each logarithm asks for an exponent. Find the first one." },
              { latex: `${q.b}^${q.j} = ${q.b ** q.j} \\Rightarrow \\log_{${q.b}} ${q.b ** q.j} = ${q.j}`, annotation: "Find the second one." },
              { latex: `${q.i} + ${q.j} = ${key}`, annotation: "Add the two values." }
            ],
          hints: ["Ask: what power of the base gives each number?", `What power of ${q.b} gives ${q.b ** q.i}? What power of ${q.b} gives ${q.b ** q.j}?`]
        });
      }, { b: 2, i: 2, j: 3 });
    }
    return attempt(() => ({ b: rng.int(2, 4), d: rng.int(2, 3), c: nonzero(-6, 6, rng) }), (q) => {
      const key = q.b ** q.d - q.c;
      if (key <= 0 || key > 200) return null;
      return numDraft({
        variant: "solve", level: 3, steps: 2, closer: "value", key, params: q, errs: s6Solve,
        specs: [
          { why: "prod", tag: "log_rule_misapplied", trace: `This uses $${q.b} \\times ${q.d}$. The logarithm means $${q.b}^${q.d}$.` },
          { why: "plusC", tag: "log_rule_misapplied", trace: `This moves the ${Math.abs(q.c)} without changing its sign. ${undo(q.c)}`, recipe: "sign-slip" },
          { why: "noC", tag: "answered_intermediate_value", trace: `This is the value of $${lin(1, q.c)}$, not $x$. ${undo(q.c)}`, recipe: "stop-early" },
          { why: "dMinusC", tag: "log_rule_misapplied", trace: `This treats $${lin(1, q.c)}$ as equal to ${q.d}. It equals $${q.b}^${q.d}$.`, recipe: "wrong-base" }
        ],
        stem: `What is the value of $x$ that satisfies $\\log_{${q.b}} (x ${sgn(q.c)} ${Math.abs(q.c)}) = ${q.d}$?`,
        solution: [
              { latex: `${lin(1, q.c)} = ${q.b}^${q.d}`, annotation: "Rewrite the logarithm as a power." },
              { latex: `${lin(1, q.c)} = ${q.b ** q.d}`, annotation: "Work out the power." },
              { latex: `x = ${q.b ** q.d} ${sgn(-q.c)} ${Math.abs(q.c)} = ${key}`, annotation: `${undo(q.c)}` }
            ],
        hints: ["Rewrite the logarithm as an exponent first.", `The logarithm says that $${lin(1, q.c)}$ is ${q.b} to the power ${q.d}. What is $${q.b}^${q.d}$?`]
      });
    }, { b: 2, d: 3, c: -2 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "convert") return key === q.b ** q.y && tracesMatch(p, s6Conv);
    if (variant === "laws") return key === q.i + q.j && tracesMatch(p, s6Law);
    return key === q.b ** q.d - q.c && key + q.c > 0 && tracesMatch(p, s6Solve);
  }
};

