/** Unit 4 generators: functions, inverses, graph reading, exponential models, asymptotes and piecewise rules, logarithms. */
import { pickDistinct, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, polyTex, readItem, textDraft } from "./build.ts";
import { derangement, exact, frac, lin, nonzero, num, sgn, xm } from "./util.ts";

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
            { why: "rev", tag: "composition_order_reversed", trace: "Applied $g$ first and then $f$." },
            { why: "fk", tag: "answered_intermediate_value", trace: "Stopped after evaluating the inner function $f$.", recipe: "stop-early" },
            { why: "gk", tag: "wrong_target_quantity", trace: "Applied only $g$ to the input and skipped $f$.", recipe: "read-input" },
            { why: "prod", tag: "wrong_target_quantity", trace: "Multiplied $f$ and $g$ instead of composing them.", recipe: "wrong-operation" },
            { why: "noSq", tag: "answered_intermediate_value", trace: "Added the constant of $g$ without squaring $f$ of the input.", recipe: "not-powered" },
            { why: "negC", tag: "composition_order_reversed", trace: "Subtracted the constant of $g$ instead of adding it.", recipe: "sign-slip" },
            { why: "sqSum", tag: "composition_order_reversed", trace: "Squared the sum of $f$ of the input and the constant.", recipe: "wrong-base" }
          ],
          stem: `The functions $f$ and $g$ are defined by $f(x) = ${lin(q.a, q.b)}$ and $g(x) = ${polyTex([1, 0, q.c])}$. What is the value of $g(f(${q.k}))$?`,
          solution: [
            { latex: `f(${q.k}) = ${q.a * q.k + q.b}`, annotation: "Work from the inside out: evaluate $f$ first." },
            { latex: `g(${q.a * q.k + q.b}) = (${q.a * q.k + q.b})^2 ${sgn(q.c)} ${Math.abs(q.c)} = ${key}`, annotation: "Use that value as the input of $g$." }
          ],
          hints: ["In $g(f(k))$, the inner function $f$ is evaluated first."]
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
            { why: "fk", tag: "answered_intermediate_value", trace: "Stopped after reading $f$ and never applied $g$.", recipe: "stop-early" },
            { why: "gk", tag: "composition_order_reversed", trace: "Read $g$ at the original input and skipped $f$." },
            { why: "sum", tag: "wrong_target_quantity", trace: "Added $f$ and $g$ at the input instead of composing.", recipe: "wrong-operation" },
            { why: "prod", tag: "wrong_target_quantity", trace: "Multiplied $f$ and $g$ at the input.", recipe: "wrong-base" },
            { why: "next", tag: "answered_intermediate_value", trace: "Read $g$ one row below the value $f$ gave.", recipe: "off-by-one" }
          ],
          stem: `Some values of the functions $f$ and $g$ are $${q.f.map((v: number, i: number) => `f(${i + 1}) = ${v}`).join(",\\ ")}$ and $${q.g.map((v: number, i: number) => `g(${i + 1}) = ${v}`).join(",\\ ")}$. What is the value of $g(f(${q.k}))$?`,
          solution: [
            { latex: `f(${q.k}) = ${fk}`, annotation: "Find the inner value first." },
            { latex: `g(${fk}) = ${key}`, annotation: "Use that value as the input of $g$." }
          ],
          hints: ["Find $f$ at the input, then look up $g$ at that result."]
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
            { why: "neg", tag: "domain_exclusion_forgotten", trace: "Used the opposite of the value that makes the denominator zero.", recipe: "sign-slip" },
            { why: "zero", tag: "domain_exclusion_forgotten", trace: "Assumed zero is the only excluded value.", recipe: "overgeneralize" },
            { why: "numZero", tag: "wrong_target_quantity", trace: "Gave the value that makes the numerator zero.", recipe: "wrong-side" },
            { why: "numConst", tag: "wrong_target_quantity", trace: "Reported the constant in the numerator.", recipe: "read-input" }
          ],
          stem: `What value of $x$ is not in the domain of the function $f(x) = ${frac(num, xm(q.a))}$?`,
          solution: [
            { latex: `${xm(q.a)} = 0`, annotation: "A fraction is undefined when its denominator is zero." },
            { latex: `x = ${q.a}`, annotation: "Solve for $x$." }
          ],
          hints: ["Set the denominator equal to zero."]
        });
      }, { p: 2, r: 3, a: -2 });
    }
    return attempt(() => ({ a: rng.int(1, 4), b: nonzero(-6, 6, rng), c: nonzero(-9, 9, rng), k: rng.int(1, 4) }), (q) => {
      const key = q.a * q.k * q.k - q.b * q.k + q.c;
      return numDraft({
        variant: "negInput", level: 2, steps: 2, closer: "value", key, params: q, errs: s1Neg,
        specs: [
          { why: "pos", tag: "answered_intermediate_value", trace: "Evaluated $f$ at the positive input.", recipe: "read-input" },
          { why: "negSq", tag: "answered_intermediate_value", trace: "Read $(-k)^2$ as $-k^2$.", recipe: "sign-slip" },
          { why: "negAll", tag: "answered_intermediate_value", trace: "Evaluated at the positive input and negated the result.", recipe: "wrong-operation" },
          { why: "times2", tag: "answered_intermediate_value", trace: "Replaced $x^2$ with $2x$ in the first term.", recipe: "not-powered" },
          { why: "negC", tag: "answered_intermediate_value", trace: "Subtracted the constant term.", recipe: "wrong-base" },
          { why: "dropC", tag: "answered_intermediate_value", trace: "Left off the constant term.", recipe: "missing-term" }
        ],
        stem: `The function $f$ is defined by $f(x) = ${polyTex([q.a, q.b, q.c])}$. What is the value of $f(-${q.k})$?`,
        solution: [
          { latex: `f(-${q.k}) = ${q.a}(-${q.k})^2 ${sgn(q.b)} ${Math.abs(q.b)}(-${q.k}) ${sgn(q.c)} ${Math.abs(q.c)}`, annotation: "Substitute the negative input, keeping the parentheses." },
          { latex: `= ${q.a * q.k * q.k} ${sgn(-q.b * q.k)} ${Math.abs(q.b * q.k)} ${sgn(q.c)} ${Math.abs(q.c)} = ${key}`, annotation: "A negative number squared is positive." }
        ],
        hints: ["Put the negative input in parentheses before squaring."]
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
            { why: "applyF", tag: "inverse_swap_missed", trace: "Evaluated $f$ at the number instead of finding the input that gives it." },
            { why: "plusB", tag: "inverse_swap_missed", trace: "Added $b$ instead of subtracting it when undoing the function.", recipe: "sign-slip" },
            { why: "noDiv", tag: "answered_intermediate_value", trace: "Subtracted $b$ and forgot to divide by $a$.", recipe: "stop-early" },
            { why: "divFirst", tag: "composition_order_reversed", trace: "Divided first and subtracted second, the wrong order for undoing $ax + b$." }
          ],
          stem: `The function $f$ is defined by $f(x) = ${lin(q.a, q.b)}$. What is the value of $f^{-1}(${q.k})$?`,
          solution: [
            { latex: `${lin(q.a, q.b)} = ${q.k}`, annotation: "$f^{-1}(k)$ is the input that $f$ sends to $k$." },
            { latex: `x = ${q.x0}`, annotation: "Solve for $x$." }
          ],
          hints: ["Find the $x$ with $f(x) = k$."]
        });
      }, { a: 3, b: 2, x0: 4 });
    }
    if (which === 1) {
      return attempt(() => ({ f: derangement(rng, 5), x0: rng.int(1, 5) }), (q) => {
        const v = q.f[q.x0 - 1];
        return numDraft({
          variant: "table", level: 2, steps: 1, closer: "value", key: q.x0, params: q, errs: s2Tab,
          specs: [
            { why: "fv", tag: "inverse_swap_missed", trace: "Applied $f$ to the given number instead of finding which input gives it." },
            { why: "v", tag: "wrong_target_quantity", trace: "Reported the number given in the question.", recipe: "read-input" },
            { why: "up", tag: "answered_intermediate_value", trace: "Read the input one row below the correct one.", recipe: "off-by-one" },
            { why: "down", tag: "answered_intermediate_value", trace: "Read the input one row above the correct one.", recipe: "wrong-side" }
          ],
          stem: `The function $f$ has an inverse. Its values are $${q.f.map((w: number, i: number) => `f(${i + 1}) = ${w}`).join(",\\ ")}$. What is the value of $f^{-1}(${v})$?`,
          solution: [
            { latex: `f(${q.x0}) = ${v}`, annotation: "Find the row whose output is the given number." },
            { latex: `f^{-1}(${v}) = ${q.x0}`, annotation: "The inverse sends that output back to its input." }
          ],
          hints: ["Look for the output in the table, then read its input."]
        });
      }, { f: [3, 5, 1, 2, 4], x0: 2 });
    }
    return attempt(() => ({ a: rng.int(2, 5), b: nonzero(-9, 9, rng) }), (q) => {
    const key = invText(q.b, q.a);
    return textDraft({
      variant: "form", level: 3, steps: 2, closer: "which", kind: "latex", keyText: key, params: q, errs: s2Form,
      specs: [
        { why: "signB", tag: "inverse_swap_missed", trace: "Used the wrong sign on the constant when undoing it.", recipe: "sign-slip" },
        { why: "recip", tag: "inverse_swap_missed", trace: "Took the reciprocal of $f(x)$.", recipe: "inverted" },
        { why: "bOut", tag: "composition_order_reversed", trace: "Divided only the $x$ and subtracted the constant afterward, the wrong order." },
        { why: "mult", tag: "inverse_swap_missed", trace: "Used the inverse operation on the constant but kept multiplying by $a$.", recipe: "wrong-operation" },
        { why: "negKey", tag: "inverse_swap_missed", trace: "Negated the inverse.", recipe: "wrong-base" }
      ],
      stem: `Which of the following is the inverse function of $f(x) = ${lin(q.a, q.b)}$?`,
      solution: [
        { latex: `y = ${lin(q.a, q.b)}`, annotation: "Swap $x$ and $y$." },
        { latex: `x = ${lin(q.a, q.b, "y")}`, annotation: "Solve for $y$: subtract the constant, then divide." },
        { latex: `f^{-1}(x) = ${key}`, annotation: "This undoes both steps in reverse order." }
      ],
      hints: ["Undo the operations in the reverse order."]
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
            { why: "diff", tag: "rate_of_change_vs_value", trace: "Found the change in $f$ and never divided by the change in $x$.", recipe: "stop-early" },
            { why: "endVal", tag: "rate_of_change_vs_value", trace: "Reported the value of $f$ at the right endpoint.", recipe: "read-input" },
            { why: "neg", tag: "rate_of_change_vs_value", trace: "Subtracted the endpoints in the wrong order for one of the two changes.", recipe: "sign-slip" },
            { why: "avgVal", tag: "rate_of_change_vs_value", trace: "Averaged the two function values instead of finding a rate.", recipe: "wrong-operation" },
            { why: "slope0", tag: "rate_of_change_vs_value", trace: "Found the rate from $x = 0$ rather than from the left endpoint.", recipe: "wrong-base" },
            { why: "diffX", tag: "rate_of_change_vs_value", trace: "Used the difference of the endpoints where the sum belongs after simplifying.", recipe: "rule-almost-right" },
            { why: "noLin", tag: "rate_of_change_vs_value", trace: "Dropped the linear term's contribution to the rate.", recipe: "missing-term" }
          ],
          stem: `The function $f$ is defined by $f(x) = ${polyTex([q.a, q.b, q.c])}$. What is the average rate of change of $f$ over the interval from $x = ${q.m}$ to $x = ${q.n}$?`,
          solution: [
            { latex: `f(${q.n}) - f(${q.m}) = ${f2(q, q.n)} - (${f2(q, q.m)}) = ${f2(q, q.n) - f2(q, q.m)}`, annotation: "Find the change in $f$." },
            { latex: `\\frac{${f2(q, q.n) - f2(q, q.m)}}{${q.n - q.m}} = ${key}`, annotation: "Divide by the change in $x$." }
          ],
          hints: ["Average rate of change is the change in $f$ divided by the change in $x$."]
        });
      }, { a: 1, b: 2, c: 1, m: 1, n: 4 });
    }
    if (which === 1) {
      return attempt(() => ({ even: rng.int(0, 1) === 1, a: rng.int(2, 9), v: nonzero(-9, 9, rng) }), (q) => {
        const key = q.even ? q.v : -q.v;
        return numDraft({
          variant: "parity", level: 2, steps: 1, closer: "value", key, params: q, errs: s3Sym,
          specs: [
            { why: "opp", tag: "transformation_direction_flip", trace: `Used the rule for ${q.even ? "an odd" : "an even"} function.`, recipe: "rule-almost-right" },
            { why: "zero", tag: "rate_of_change_vs_value", trace: "Assumed the two values cancel.", recipe: "overgeneralize" },
            { why: "input", tag: "wrong_target_quantity", trace: "Reported the input instead of the output.", recipe: "read-input" },
            { why: "twice", tag: "rate_of_change_vs_value", trace: "Added the two matching values.", recipe: "wrong-operation" }
          ],
          stem: `The function $f$ is ${q.even ? "even" : "odd"}. If $f(${q.a}) = ${q.v}$, what is the value of $f(-${q.a})$?`,
          solution: [{ annotation: q.even ? "An even function satisfies $f(-x) = f(x)$." : "An odd function satisfies $f(-x) = -f(x)$." }, { latex: `f(-${q.a}) = ${key}`, annotation: "Apply the symmetry rule." }],
          hints: ["Even: $f(-x) = f(x)$. Odd: $f(-x) = -f(x)$."]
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
            { why: "sum", tag: "transformation_direction_flip", trace: "Used the odd function's value at $-a$ without flipping its sign.", recipe: "sign-slip" },
            { why: "swap", tag: "transformation_direction_flip", trace: "Flipped the even function's value instead of the odd one's.", recipe: "wrong-side" },
            { why: "negBoth", tag: "transformation_direction_flip", trace: "Flipped both values.", recipe: "wrong-operation" },
            { why: "evenOnly", tag: "answered_intermediate_value", trace: "Found only the even function's value.", recipe: "stop-early" },
            { why: "oddOnly", tag: "answered_intermediate_value", trace: "Found only the odd function's value.", recipe: "read-input" },
            { why: "zero", tag: "rate_of_change_vs_value", trace: "Assumed the symmetric values cancel.", recipe: "overgeneralize" }
          ],
          stem: `The function $f$ is even and the function $g$ is odd. If $f(-${q.a}) = ${q.v}$ and $g(-${q.a}) = ${q.w}$, what is the value of $f(${q.a}) + g(${q.a})$?`,
          solution: [
            { latex: `f(${q.a}) = f(-${q.a}) = ${q.v}`, annotation: "An even function takes the same value at $a$ and $-a$." },
            { latex: `g(${q.a}) = -g(-${q.a}) = ${-q.w}`, annotation: "An odd function changes sign." },
            { latex: `${q.v} + (${-q.w}) = ${key}`, annotation: "Add the two values." }
          ],
          hints: ["Apply the even rule to $f$ and the odd rule to $g$."]
        });
      }, { a: 4, v: 6, w: 2 });
    }
    return attempt(() => ({ p: nonzero(-6, 6, rng), q: nonzero(-6, 6, rng), h: nonzero(-5, 5, rng), k: nonzero(-5, 5, rng) }), (q) => {
      const key = q.p + q.h + q.q + q.k;
      return numDraft({
        variant: "shift", level: 4, steps: 2, closer: "what", key, params: q, errs: s3Shift,
        specs: [
          { why: "xFlip", tag: "transformation_direction_flip", trace: "Moved the point the wrong way horizontally.", recipe: "sign-slip" },
          { why: "yFlip", tag: "transformation_direction_flip", trace: "Moved the point the wrong way vertically.", recipe: "wrong-side" },
          { why: "both", tag: "transformation_direction_flip", trace: "Moved the point the wrong way in both directions.", recipe: "inverted" },
          { why: "none", tag: "answered_intermediate_value", trace: "Gave the coordinate sum of the original point.", recipe: "stop-early" },
          { why: "xOnly", tag: "answered_intermediate_value", trace: "Applied the horizontal shift and skipped the vertical one.", recipe: "missing-term" },
          { why: "yOnly", tag: "answered_intermediate_value", trace: "Applied the vertical shift and skipped the horizontal one.", recipe: "read-input" }
        ],
        stem: `The point $(${q.p}, ${q.q})$ is on the graph of $y = f(x)$. The function $g$ is defined by $g(x) = f(x ${shiftTxt(q.h)}) ${shiftTxt(-q.k)}$. What is the sum of the coordinates of the corresponding point on the graph of $y = g(x)$?`,
        solution: [
          { latex: `x ${shiftTxt(q.h)}`, annotation: `Inside the function, $x ${shiftTxt(q.h)}$ moves the graph ${q.h > 0 ? "right" : "left"} by ${Math.abs(q.h)}: the new $x$ is ${q.p + q.h}.` },
          { latex: `${q.p + q.h} + ${q.q + q.k < 0 ? `(${q.q + q.k})` : q.q + q.k} = ${key}`, annotation: `Outside, the ${q.k < 0 ? "minus" : "plus"} ${Math.abs(q.k)} moves it ${q.k > 0 ? "up" : "down"}: the new $y$ is ${q.q + q.k}.` }
        ],
        hints: ["A change inside the parentheses works opposite to the sign; a change outside works with the sign."]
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
            { why: "mult", tag: "exponent_period_mult_vs_div", trace: "Multiplied the time by the period when finding the exponent.", recipe: "inverted" },
            { why: "noPeriod", tag: "exponent_period_mult_vs_div", trace: "Used the number of hours as the exponent and ignored the period.", recipe: "scale-unit" },
            { why: "times", tag: "growth_factor_vs_rate", trace: "Multiplied by the number of periods instead of raising to that power.", recipe: "not-powered" },
            { why: "oneLess", tag: "growth_factor_vs_rate", trace: "Counted one fewer growth period.", recipe: "off-by-one" },
            { why: "newOnly", tag: "growth_factor_vs_rate", trace: "Reported only the amount of growth, not the total.", recipe: "stop-early" },
            { why: "oneMore", tag: "growth_factor_vs_rate", trace: "Counted one extra growth period.", recipe: "wrong-side" }
          ],
          stem: `A culture contains ${q.P} bacteria at the start of an experiment, and the number of bacteria ${word} every ${q.k} hours. How many bacteria are in the culture after ${q.t} hours?`,
          solution: [
            { latex: `${q.t} \\div ${q.k} = ${q.n}`, annotation: `The number of bacteria ${word} ${q.n} times in ${q.t} hours.` },
            { latex: `${q.P}(${q.b})^{${q.n}}`, annotation: "Each period multiplies the amount by the growth factor." },
            { latex: `${q.P} \\cdot ${q.b ** q.n} = ${key}`, annotation: "Evaluate." }
          ],
          hints: ["Divide the total time by the length of one period to count the periods."],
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
            { why: "oneYear", tag: "growth_factor_vs_rate", trace: "Applied the yearly change only once.", recipe: "stop-early" },
            { why: "linear", tag: "growth_factor_vs_rate", trace: `Took ${r}% of the starting value for each year instead of compounding.`, recipe: "wrong-operation" },
            { why: "rateFactor", tag: "growth_factor_vs_rate", trace: "Used the percent rate itself as the yearly factor.", recipe: "wrong-base" },
            { why: "wrongDir", tag: "growth_factor_vs_rate", trace: `Used the factor for a ${q.up ? "decrease" : "increase"} instead.`, recipe: "sign-slip" },
            { why: "times", tag: "exponent_period_mult_vs_div", trace: "Multiplied by the number of years instead of raising to that power.", recipe: "not-powered" }
          ],
          stem: `The value of a piece of equipment is \\$${q.V} today. Each year its value ${what} by ${r}% of its value the year before. What is the value of the equipment, in dollars, after ${q.t} years?`,
          solution: [
            { latex: `1 ${q.up ? "+" : "-"} ${num(r / 100)} = ${num(q.p / q.q)}`, annotation: "Write the yearly change as a factor." },
            { latex: `${q.V}(${num(q.p / q.q)})^{${q.t}}`, annotation: "Apply the factor once for each year." },
            { latex: `${q.V} \\cdot ${num((q.p / q.q) ** q.t)} = ${key}`, annotation: "Evaluate." }
          ],
          hints: ["The yearly factor is $1 + r$ for growth and $1 - r$ for decay, with $r$ as a decimal."],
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
          { why: "ratio", tag: "exponent_period_mult_vs_div", trace: "Divided the two values and stopped, giving $b^2$.", recipe: "stop-early" },
          { why: "halfRatio", tag: "exponent_period_mult_vs_div", trace: "Divided the exponent difference into the ratio instead of taking a root.", recipe: "inverted" },
          { why: "start", tag: "answered_intermediate_value", trace: "Reported the starting value $a$.", recipe: "read-input" },
          { why: "first", tag: "growth_factor_vs_rate", trace: "Reported the first table value.", recipe: "wrong-base" },
          { why: "rate", tag: "growth_factor_vs_rate", trace: "Reported the growth rate $b - 1$ instead of the factor.", recipe: "wrong-operation" }
        ],
        stem: `The function $f$ is defined by $f(x) = a \\cdot b^x$, where $a$ and $b$ are positive constants. If $f(1) = ${v1}$ and $f(3) = ${v3}$, what is the value of $b$?`,
        solution: [
          { latex: `\\frac{f(3)}{f(1)} = \\frac{${v3}}{${v1}} = ${q.b * q.b} = b^2`, annotation: "Divide to cancel $a$; the exponents differ by 2." },
          { latex: `b = \\sqrt{${q.b * q.b}} = ${q.b}`, annotation: "Take the positive square root." }
        ],
        hints: ["Divide $f(3)$ by $f(1)$ so that $a$ cancels."]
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
            { why: "hole", tag: "asymptote_vs_hole", trace: "Chose the factor that cancels, which gives a hole rather than an asymptote." },
            { why: "neg", tag: "domain_exclusion_forgotten", trace: "Used the opposite of the value that makes the factor zero.", recipe: "sign-slip" },
            { why: "zero", tag: "wrong_target_quantity", trace: "Gave a zero of the function instead of an asymptote.", recipe: "stop-early" },
            { why: "horiz", tag: "wrong_target_quantity", trace: "Gave the horizontal asymptote.", recipe: "wrong-side" }
          ],
          stem: `Which of the following is the equation of the vertical asymptote of the graph of $f(x) = ${frac(`(${xm(z.h)})(${xm(z.p)})`, `(${xm(z.h)})(${xm(z.a)})`)}$?`,
          solution: [
            { latex: `f(x) = ${frac(xm(z.p), xm(z.a))}, \\ x \\ne ${z.h}`, annotation: `The factor $(${xm(z.h)})$ cancels, which leaves a hole at $x = ${z.h}$.` },
            { latex: `${xm(z.a)} = 0`, annotation: "A factor that stays in the denominator gives a vertical asymptote." },
            { latex: `x = ${z.a}`, annotation: "Solve for $x$." }
          ],
          hints: ["Cancel common factors first; a canceled factor leaves a hole."]
        });
      }, { h: 2, p: -3, a: 4 });
    }
    if (which === 1) {
      return attempt(() => ({ r: rng.int(2, 4), m: nonzero(-5, 5, rng), q: nonzero(-9, 9, rng), t: nonzero(-5, 5, rng), s: 0 }), (z0) => {
        const z = { ...z0, s: z0.r * z0.t };
        return numDraft({
          variant: "horizontal", level: 2, steps: 2, closer: "value", key: z.m, params: z, errs: s5H,
          specs: [
            { why: "lead", tag: "answered_intermediate_value", trace: "Reported the numerator's coefficient without dividing.", recipe: "stop-early" },
            { why: "vert", tag: "asymptote_vs_hole", trace: "Gave the vertical asymptote's $x$-value.", recipe: "wrong-side" },
            { why: "neg", tag: "asymptote_vs_hole", trace: "Used the opposite sign for the ratio of leading coefficients.", recipe: "sign-slip" },
            { why: "den", tag: "wrong_target_quantity", trace: "Reported the denominator's leading coefficient.", recipe: "read-input" },
            { why: "consts", tag: "asymptote_vs_hole", trace: "Divided the constant terms instead of the leading coefficients.", recipe: "wrong-base" }
          ],
          stem: `The graph of $f(x) = ${frac(lin(z.r * z.m, z.q), lin(z.r, z.s))}$ has the horizontal asymptote $y = c$. What is the value of $c$?`,
          solution: [
            { annotation: "For large $|x|$, only the highest-power terms matter." },
            { latex: `c = ${frac(String(z.r * z.m), String(z.r))} = ${z.m}`, annotation: "Divide the leading coefficients." }
          ],
          hints: ["Compare the highest-power terms in the numerator and denominator."]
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
            { why: "wrongBoundary", tag: "domain_exclusion_forgotten", trace: "Used the other rule at the boundary value." },
            { why: "otherRule", tag: "domain_exclusion_forgotten", trace: "Used one rule for both inputs, the one that does not apply to the boundary.", recipe: "overgeneralize" },
            { why: "swapped", tag: "domain_exclusion_forgotten", trace: "Used each rule for the wrong input.", recipe: "wrong-side" },
            { why: "second", tag: "answered_intermediate_value", trace: "Found only the value at the larger input.", recipe: "stop-early" }
          ],
          stem: `The function $f$ is defined by $f(x) = ${first}$ for $x ${q.strict ? "<" : "\\le"} ${q.a}$ and $f(x) = ${second}$ for $x ${q.strict ? "\\ge" : ">"} ${q.a}$. What is the value of $f(${x1}) + f(${x1 + 1})$?`,
          solution: [
            { latex: `f(${x1}) = ${r1(q, x1)}`, annotation: `$x = ${x1}$ is in the first piece, ${q.strict ? "less than" : "at most"} ${q.a}.` },
            { latex: `f(${x1 + 1}) = ${r2(q, x1 + 1)}`, annotation: `$x = ${x1 + 1}$ is in the second piece${q.strict ? ", since the boundary belongs to it" : ", greater than " + q.a}.` },
            { latex: `${r1(q, x1)} + ${neg(r2(q, x1 + 1))} = ${key}`, annotation: "Add." }
          ],
          hints: ["Check which inequality includes the boundary value."]
        });
      }, { a: 2, m1: 1, c1: 3, m2: 4, c2: -1, strict: true });
    }
    return attempt(() => ({ base: rng.int(2, 6), extra: rng.int(1, 4), min: 0 }), (q0) => {
      const hrs = rng.int(2, 6);
      const q = { ...q0, min: hrs * 60 + rng.pick([10, 15, 20, 25, 40, 45, 50]) };
      const key = q.base + q.extra * (Math.ceil(q.min / 60) - 1);
      return numDraft({
        variant: "step", level: 4, steps: 2, closer: "howmany", modeling: true, key, params: q, errs: s5S,
        specs: [
          { why: "floor", tag: "domain_exclusion_forgotten", trace: "Counted only the full hours.", recipe: "off-by-one" },
          { why: "nearest", tag: "domain_exclusion_forgotten", trace: "Rounded to the nearest hour instead of up.", recipe: "rule-almost-right" },
          { why: "noBase", tag: "fixed_vs_rate_swapped", trace: "Charged every hour at the additional-hour rate.", recipe: "missing-term" },
          { why: "allBase", tag: "fixed_vs_rate_swapped", trace: "Charged every hour at the first-hour rate.", recipe: "wrong-base" },
          { why: "oneMore", tag: "fixed_vs_rate_swapped", trace: "Charged the first hour at the additional-hour rate as well.", recipe: "scale-unit" }
        ],
        stem: `A parking garage charges \\$${q.base} for the first hour or any part of the first hour, and \\$${q.extra} for each additional hour or any part of an additional hour. How many dollars does it cost to park for ${Math.floor(q.min / 60)} hours and ${q.min % 60} minutes?`,
        solution: [
          { latex: `${Math.floor(q.min / 60)} \\text{ h } ${q.min % 60} \\text{ min} \\to ${Math.ceil(q.min / 60)} \\text{ hours charged}`, annotation: "Any part of an hour is charged as a full hour." },
          { latex: `${q.base} + ${q.extra}(${Math.ceil(q.min / 60) - 1}) = ${key}`, annotation: "Charge the first hour, then each additional hour." }
        ],
        hints: ["Round the time up to the next whole hour."]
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
            { why: "prod", tag: "log_rule_misapplied", trace: "Multiplied the base and the logarithm.", recipe: "wrong-operation" },
            { why: "flip", tag: "log_rule_misapplied", trace: "Swapped the base and the exponent.", recipe: "wrong-side" },
            { why: "sum", tag: "log_rule_misapplied", trace: "Added the base and the logarithm.", recipe: "wrong-base" },
            { why: "expOnly", tag: "answered_intermediate_value", trace: "Reported the logarithm itself.", recipe: "read-input" },
            { why: "up1", tag: "log_rule_misapplied", trace: "Raised the base to one power too many.", recipe: "off-by-one" }
          ],
          stem: `If $\\log_{${q.b}} x = ${q.y}$, what is the value of $x$?`,
          solution: [{ latex: `x = ${q.b}^{${q.y}} = ${key}`, annotation: "A logarithm is an exponent: $\\log_b x = y$ means $b^y = x$." }],
          hints: ["Rewrite the equation in exponent form."]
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
            { why: "prod", tag: "log_rule_misapplied", trace: "Multiplied the two logarithms instead of adding them." },
            { why: "argProd", tag: "log_rule_misapplied", trace: "Reported the product of the two numbers rather than its logarithm.", recipe: "stop-early" },
            { why: "argSum", tag: "log_rule_misapplied", trace: "Added the two numbers inside the logarithms.", recipe: "wrong-base" },
            { why: "diff", tag: "log_rule_misapplied", trace: "Subtracted the logarithms.", recipe: "sign-slip" },
            { why: "first", tag: "answered_intermediate_value", trace: "Evaluated only the first logarithm.", recipe: "stop-early" },
            { why: "second", tag: "answered_intermediate_value", trace: "Evaluated only the second logarithm.", recipe: "read-input" }
          ],
          stem: `What is the value of $\\log_{${q.b}} ${q.b ** q.i} + \\log_{${q.b}} ${q.b ** q.j}$?`,
          solution: [
            { latex: `\\log_{${q.b}} ${q.b ** q.i} = ${q.i}, \\quad \\log_{${q.b}} ${q.b ** q.j} = ${q.j}`, annotation: "Evaluate each logarithm as an exponent." },
            { latex: `${q.i} + ${q.j} = ${key}`, annotation: "Add the two values." }
          ],
          hints: ["Ask: what power of the base gives each number?"]
        });
      }, { b: 2, i: 2, j: 3 });
    }
    return attempt(() => ({ b: rng.int(2, 4), d: rng.int(2, 3), c: nonzero(-6, 6, rng) }), (q) => {
      const key = q.b ** q.d - q.c;
      if (key <= 0 || key > 200) return null;
      return numDraft({
        variant: "solve", level: 3, steps: 2, closer: "value", key, params: q, errs: s6Solve,
        specs: [
          { why: "prod", tag: "log_rule_misapplied", trace: "Multiplied the base and the right side to undo the logarithm." },
          { why: "plusC", tag: "log_rule_misapplied", trace: "Added the constant instead of subtracting it.", recipe: "sign-slip" },
          { why: "noC", tag: "answered_intermediate_value", trace: "Stopped after finding the argument and never removed the constant.", recipe: "stop-early" },
          { why: "dMinusC", tag: "log_rule_misapplied", trace: "Subtracted the constant from the right side without using the base.", recipe: "wrong-base" }
        ],
        stem: `What is the value of $x$ that satisfies $\\log_{${q.b}} (x ${sgn(q.c)} ${Math.abs(q.c)}) = ${q.d}$?`,
        solution: [
          { latex: `x ${sgn(q.c)} ${Math.abs(q.c)} = ${q.b}^{${q.d}} = ${q.b ** q.d}`, annotation: "Rewrite in exponent form." },
          { latex: `x = ${key}`, annotation: "Solve for $x$. The value must make the argument positive." }
        ],
        hints: ["Rewrite the logarithm as an exponent first."]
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

