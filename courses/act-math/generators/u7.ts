/** Unit 7 generators: statistics, models, sampling, probability, counting and expected value (word scaffold + faded steps on U7.S4). */
import { Rational } from "@vdm/math-kernel";
import { tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, money, numDraft, readItem, textDraft } from "./build.ts";
import { exact, nonzero, num, par, sgn } from "./util.ts";

const choose = (n: number, k: number): number => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
const perm = (n: number, k: number): number => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
const sum = (a: readonly number[]): number => a.reduce((x, y) => x + y, 0);

/* ---------- U7.S1 · averages, center, spread, the normal curve ---------- */

const s1Tgt = {
  total: (q: any) => q.t * (q.n + 1),
  extra: (q: any) => (q.n + 2) * q.t - q.n * q.m,
  target: (q: any) => q.t,
  noPlus: (q: any) => q.n * (q.t - q.m),
  avg: (q: any) => exact(q.m + q.t, 2),
  diff: (q: any) => q.t - q.m
};
const s1Sd = { shifted: (q: any) => q.k * q.s + q.c, same: (q: any) => q.s, squared: (q: any) => q.k * q.k * q.s, plusC: (q: any) => q.s + q.c };
const s1Mean = { minusShift: (q: any) => q.k * q.a - q.c, doubleShift: (q: any) => q.k * q.a + 2 * q.c, noShift: (q: any) => q.k * q.a, noScale: (q: any) => q.a + q.c, scaledShift: (q: any) => q.k * (q.a + q.c), same: (q: any) => q.a };
const PCT: Record<string, number> = { p16: 16, p34: 34, p68: 68, p84: 84, p32: 32, p50: 50 };
/** The part of a normal distribution that each percent describes. */
const PART: Record<string, string> = {
  p16: "more than 1 standard deviation above the mean", p34: "between the mean and 1 standard deviation above it", p68: "within 1 standard deviation of the mean, on both sides",
  p84: "below 1 standard deviation above the mean", p32: "more than 1 standard deviation from the mean, on both sides together", p50: "above the mean"
};
const pctErr = (name: string) => (q: any) => (PCT[name] === q.pct ? null : exact(q.N * PCT[name]!, 100));
const s1Emp = Object.fromEntries(Object.keys(PCT).map((k) => [k, pctErr(k)]));
const s1Rep = {
  plusT: (q: any) => sum(q.v) / 5 + q.t,
  overFour: (q: any) => exact(sum(q.v) + q.t, 4),
  same: (q: any) => sum(q.v) / 5,
  median: (q: any) => q.v[2],
  newMax: (q: any) => q.v[4] + q.t,
  added: (q: any) => exact(sum(q.v) + q.v[4] + q.t, 6)
};

export const u7s1: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ n: rng.int(3, 6), m: rng.int(68, 88), t: 0 }), (q0) => {
        const q = { ...q0, t: q0.t || q0.m + rng.int(2, 6) };
        const key = (q.n + 1) * q.t - q.n * q.m;
        if (key > 100) return null;
        return numDraft({
          variant: "target", level: 4, steps: 2, closer: "what", key, params: q, errs: s1Tgt,
          specs: [
            { why: "target", tag: "answered_intermediate_value", trace: `A score of ${q.t} is not enough. The first ${q.n} tests are below that mean, so the next score must be higher.`, recipe: "read-input" },
            { why: "noPlus", tag: "answered_intermediate_value", trace: `This is only what it takes to raise the first ${q.n} scores to ${q.t}. The next test must also reach ${q.t} itself.`, recipe: "off-by-one" },
            { why: "avg", tag: "wrong_target_quantity", trace: "This averages the old mean and the new one. The old mean counts more, because it covers more tests.", recipe: "wrong-operation" },
            { why: "diff", tag: "answered_intermediate_value", trace: "This is how much the mean goes up, not a test score.", recipe: "stop-early" },
            { why: "total", tag: "answered_intermediate_value", trace: `This is the total needed on all ${q.n + 1} tests. Subtract the points Jordan already has.`, recipe: "wrong-base" },
            { why: "extra", tag: "answered_intermediate_value", trace: `This uses the total for ${q.n + 2} tests. There are only ${q.n + 1}.`, recipe: "scale-unit" }
          ],
          stem: `Jordan's mean score on ${q.n} tests is ${q.m}. What is the score on the next test that would give Jordan a mean of ${q.t} on all ${q.n + 1} tests?`,
          solution: [
              { latex: `${q.t} \\cdot ${q.n + 1} = ${q.t * (q.n + 1)}`, annotation: `Find the total needed on all ${q.n + 1} tests.` },
              { latex: `${q.m} \\cdot ${q.n} = ${q.m * q.n}`, annotation: `Find the total on the first ${q.n} tests.` },
              { latex: `${q.t * (q.n + 1)} - ${q.m * q.n} = ${key}`, annotation: "Subtract. The next score has to make up the difference." }
            ],
          hints: ["Mean = total ÷ number of tests, so total = mean × number of tests.", `For a mean of ${q.t} on ${q.n + 1} tests, the scores must add to $${q.t} \\times ${q.n + 1}$. How many of those points does Jordan already have?`]
        });
      }, { n: 4, m: 80, t: 82 });
    }
    if (which === 1) {
      return attempt(() => ({ k: rng.int(2, 5), c: nonzero(-9, 9, rng), a: rng.int(10, 40), s: rng.int(2, 9), ask: rng.int(0, 1) }), (q) => {
        const key = q.ask === 0 ? q.k * q.s : q.k * q.a + q.c;
        if (key <= 0) return null;
        const errs = q.ask === 0 ? s1Sd : s1Mean;
        return numDraft({
          variant: q.ask === 0 ? "transformSd" : "transformMean", level: 3, steps: 2, closer: "what", key, params: q, errs,
          specs: q.ask === 0 ? [
            { why: "shifted", tag: "mean_median_shift_effect", trace: `This also ${q.c < 0 ? 'subtracts' : 'adds'} ${Math.abs(q.c)}. Moving every value the same amount does not change how spread out they are.`, recipe: "wrong-operation" },
            { why: "same", tag: "mean_median_shift_effect", trace: `This is the original standard deviation. Multiplying by ${q.k} spreads the values farther apart.`, recipe: "missing-term" },
            { why: "squared", tag: "mean_median_shift_effect", trace: `This multiplies by ${q.k} twice. The standard deviation is multiplied by ${q.k} only once.`, recipe: "not-powered" },
            { why: "plusC", tag: "mean_median_shift_effect", trace: `This only ${q.c < 0 ? 'subtracts' : 'adds'} ${Math.abs(q.c)}. The multiplying changes the spread, and the ${q.c < 0 ? 'subtracting' : 'adding'} does not.`, recipe: "rule-almost-right" }
          ] : [
            { why: "noShift", tag: "mean_median_shift_effect", trace: `This stops after multiplying by ${q.k}. ${q.c < 0 ? 'Subtract' : 'Add'} ${Math.abs(q.c)} too.`, recipe: "missing-term" },
            { why: "noScale", tag: "mean_median_shift_effect", trace: `This leaves out multiplying by ${q.k}.`, recipe: "wrong-base" },
            { why: "scaledShift", tag: "mean_median_shift_effect", trace: `This ${q.c < 0 ? 'subtracts' : 'adds'} ${Math.abs(q.c)} before multiplying. Multiply by ${q.k} first.`, recipe: "wrong-side" },
            { why: "same", tag: "mean_median_shift_effect", trace: "This is the original mean. The mean changes when every value changes.", recipe: "overgeneralize" },
            { why: "minusShift", tag: "mean_median_shift_effect", trace: `This ${q.c < 0 ? 'adds' : 'subtracts'} ${Math.abs(q.c)}. The values were ${q.c < 0 ? 'decreased' : 'increased'}.`, recipe: "sign-slip" },
            { why: "doubleShift", tag: "mean_median_shift_effect", trace: `This ${q.c < 0 ? 'subtracts' : 'adds'} ${Math.abs(q.c)} twice. The values change by that amount only once.`, recipe: "scale-unit" }
          ],
          stem: `Each value in a data set is multiplied by ${q.k} and then ${q.c < 0 ? `decreased by ${-q.c}` : `increased by ${q.c}`} to make a new data set. The original data set has a mean of ${q.a} and a standard deviation of ${q.s}. What is the ${q.ask === 0 ? "standard deviation" : "mean"} of the new data set?`,
          solution: q.ask === 0
            ? [{ latex: `\\text{standard deviation} = ${q.s}`, annotation: `${q.c < 0 ? 'Subtracting' : 'Adding'} ${Math.abs(q.c)} moves every value the same amount, so the spread does not change.` },
              { latex: `${q.k} \\cdot ${q.s} = ${key}`, annotation: `Multiplying by ${q.k} makes every distance between values ${q.k} times as large.` }]
            : [{ latex: `${q.k} \\cdot ${q.a} = ${q.k * q.a}`, annotation: "The mean goes through the same steps as every value. Multiply first." },
              { latex: `${q.k * q.a} ${sgn(q.c)} ${Math.abs(q.c)} = ${key}`, annotation: `Then ${q.c < 0 ? 'subtract' : 'add'} ${Math.abs(q.c)}.` }],
          hints: q.ask === 0
            ? ["Does adding a constant change how spread out the values are?", `The standard deviation starts at ${q.s}. Which changes the spread: multiplying by ${q.k}, or ${q.c < 0 ? 'subtracting' : 'adding'} ${Math.abs(q.c)}?`]
            : ["Apply the same operations to the mean, in the same order.", `The mean is ${q.a}. What is ${q.k} times that? What is done after multiplying?`]
        });
      }, { k: 3, c: 2, a: 10, s: 4, ask: 0 });
    }
    if (which === 2) {
      return attempt(() => ({ N: rng.int(1, 6) * 100, mu: rng.int(55, 85), sd: rng.int(3, 9), kind: rng.int(0, 2) }), (z) => {
        const pct = [16, 34, 68][z.kind]!;
        const q = { ...z, pct };
        const key = (q.N * pct) / 100;
        const phrase = z.kind === 0 ? `scored above ${q.mu + q.sd}` : z.kind === 1 ? `scored between ${q.mu} and ${q.mu + q.sd}` : `scored between ${q.mu - q.sd} and ${q.mu + q.sd}`;
        const names = Object.keys(PCT);
        return numDraft({
          variant: "empirical", level: 4, steps: 2, closer: "howmany", key, params: q, errs: s1Emp,
          specs: names.map((nm) => ({
            why: nm, tag: "empirical_rule_wrong_tail",
            trace: `This is ${PCT[nm]}% of the students, the part of the scores ${PART[nm]}.`,
            recipe: ({ p16: "wrong-side", p34: "wrong-base", p68: "rule-almost-right", p84: "sign-slip", p32: "wrong-operation", p50: "overgeneralize" } as const)[nm as "p16"]
          })),
          stem: `The scores on a test are approximately normally distributed with a mean of ${q.mu} and a standard deviation of ${q.sd}. Of the ${q.N} students who took the test, approximately how many ${phrase}?`,
          solution: [
              { latex: `${z.kind === 2 ? `${q.mu} - ${q.sd} = ${q.mu - q.sd}, \\quad ` : ''}${q.mu} + ${q.sd} = ${q.mu + q.sd}`, annotation: `Compare the scores with the mean, ${q.mu}. ${z.kind === 2 ? 'Both are' : `${q.mu + q.sd} is`} 1 standard deviation away.` },
              ...(z.kind === 0 ? [
              { latex: "100 - 68 = 32, \\quad 32 \\div 2 = 16", annotation: "About 68% of the scores are within 1 standard deviation of the mean. Half of the rest is above, so that is 16%." }
            ] : z.kind === 1 ? [
              { latex: "68 \\div 2 = 34", annotation: "About 68% of the scores are within 1 standard deviation of the mean. Half of them are above the mean, so that is 34%." }
            ] : [
              { annotation: "By the empirical rule, about 68% of the scores are within 1 standard deviation of the mean." }
            ]),
              { latex: `${pct / 100} \\cdot ${q.N} = ${key}`, annotation: `Find ${pct}% of the ${q.N} students.` }
            ],
          hints: ["The empirical rule: about 68%, 95% and 99.7% of values lie within 1, 2 and 3 standard deviations of the mean.", `${z.kind === 0 ? `${q.mu + q.sd} is 1 standard deviation above ${q.mu}. About 68% of the scores are within 1 standard deviation of the mean. How much of the rest is above?` : z.kind === 1 ? `${q.mu + q.sd} is 1 standard deviation above ${q.mu}. About 68% of the scores are within 1 standard deviation on both sides. How much of that is on one side?` : `${q.mu - q.sd} and ${q.mu + q.sd} are each 1 standard deviation from ${q.mu}. What percent of the scores is that close to the mean?`}`]
        });
      }, { N: 200, mu: 70, sd: 8, kind: 0 });
    }
    return attempt(() => ({ v: [rng.int(2, 9), rng.int(10, 20), rng.int(21, 30), rng.int(31, 40), rng.int(41, 55)], t: rng.pick([10, 15, 20, 25, 30, 35]) }), (q) => {
      if (sum(q.v) % 5 !== 0) return null;
      const key = (sum(q.v) + q.t) / 5;
      return numDraft({
        variant: "replace", level: 3, steps: 2, closer: "what", key, params: q, errs: s1Rep,
        specs: [
          { why: "same", tag: "mean_median_shift_effect", trace: "This is the original mean. The total went up, so the mean goes up too.", recipe: "overgeneralize" },
          { why: "median", tag: "mean_median_shift_effect", trace: "This is the median, the middle value. The question asks for the mean.", recipe: "read-input" },
          { why: "newMax", tag: "wrong_target_quantity", trace: "This is the new greatest value, not the mean.", recipe: "stop-early" },
          { why: "added", tag: "mean_median_shift_effect", trace: "This treats the new value as a sixth value. It takes the place of the old one, so there are still five.", recipe: "wrong-base" },
          { why: "plusT", tag: "mean_median_shift_effect", trace: `This adds all of ${q.t} to the mean. The increase is shared by five values.`, recipe: "wrong-operation" },
          { why: "overFour", tag: "mean_median_shift_effect", trace: "This divides the new total by 4. There are five values.", recipe: "scale-unit" }
        ],
        stem: `A data set has the five values ${q.v.join(", ")}. The greatest value is increased by ${q.t}, and the other four values stay the same. What is the mean of the new data set?`,
        solution: [
              { latex: `${q.v.join(' + ')} = ${sum(q.v)}`, annotation: "Add the original values." },
              { latex: `${sum(q.v)} + ${q.t} = ${sum(q.v) + q.t}`, annotation: `One value goes up by ${q.t}, so the total goes up by ${q.t}.` },
              { latex: `${sum(q.v) + q.t} \\div 5 = ${key}`, annotation: "There are still five values. Divide by 5." }
            ],
        hints: ["The number of values does not change.", `The five values add to ${sum(q.v)}. The greatest one goes up by ${q.t}. What is the new total, and how many values are there?`]
      });
    }, { v: [4, 12, 25, 33, 41], t: 20 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "target") return key + q.n * q.m === q.t * (q.n + 1) && tracesMatch(p, s1Tgt);
    if (variant === "transformSd") return key === q.k * q.s && tracesMatch(p, s1Sd);
    if (variant === "transformMean") return key === q.k * q.a + q.c && tracesMatch(p, s1Mean);
    if (variant === "empirical") return key * 100 === q.N * q.pct && [[16, 0], [34, 1], [68, 2]].some(([pc, k]) => pc === q.pct && k === q.kind) && tracesMatch(p, s1Emp);
    return key * 5 === sum(q.v) + q.t && tracesMatch(p, s1Rep);
  }
};

/* ---------- U7.S2 · scatterplots, linear models, residuals, correlation ---------- */

const s2Res = {
  abs: (q: any) => Math.abs(q.y - (q.m * q.x + q.b)),
  twice: (q: any) => 2 * (q.y - (q.m * q.x + q.b)),
  neg: (q: any) => q.m * q.x + q.b - q.y,
  pred: (q: any) => q.m * q.x + q.b,
  actual: (q: any) => q.y,
  noInt: (q: any) => q.y - q.m * q.x,
  sum: (q: any) => q.m * q.x + q.b + q.y
};
const s2Pred = { noInt: (q: any) => q.b * q.n, only: (q: any) => q.a, oneUnit: (q: any) => q.a + q.b, swap: (q: any) => q.a * q.n + q.b, scaled: (q: any) => (q.a + q.b) * q.n };
const s2Chg = { slope: (q: any) => q.b, withInt: (q: any) => q.a + q.b * q.k, steps: (q: any) => q.k, inter: (q: any) => q.a, sq: (q: any) => q.b * q.k * q.k };
const s2Ssr = { maxSq: (q: any) => Math.max(...q.r.map((v: number) => v * v)), firstTwo: (q: any) => q.r[0] ** 2 + q.r[1] ** 2, sum: (q: any) => sum(q.r), abs: (q: any) => sum(q.r.map(Math.abs)), sqSum: (q: any) => sum(q.r) ** 2, mean: (q: any) => exact(sum(q.r.map((v: number) => v * v)), q.r.length) };
const CTX: ReadonlyArray<readonly [string, string, string]> = [
  ["hours studied", "test score", "points"], ["outdoor temperature in degrees", "number of cups of cocoa sold", "cups"],
  ["number of players", "points scored", "points"], ["weeks of training", "distance run in minutes", "minutes"]
];
const rStatement = (r: number): { key: string; wrong: Record<string, string> } => {
  const pos = r > 0;
  const stmts = {
    posStrong: "There is a strong positive linear association between the two variables.",
    negStrong: "There is a strong negative linear association between the two variables.",
    cause: pos ? "An increase in the first variable causes an increase in the second variable." : "An increase in the first variable causes a decrease in the second variable.",
    none: "There is no relationship of any kind between the two variables."
  };
  return { key: pos ? stmts.posStrong : stmts.negStrong, wrong: { sign: pos ? stmts.negStrong : stmts.posStrong, cause: stmts.cause, none: stmts.none } };
};
const s2RErrs = { sign: (q: any) => rStatement(q.r).wrong.sign!, cause: (q: any) => rStatement(q.r).wrong.cause!, none: (q: any) => rStatement(q.r).wrong.none! };

export const u7s2: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ m: rng.int(2, 8), b: nonzero(-12, 20, rng), x: rng.int(2, 12), y: 0 }), (q0) => {
        const pred = q0.m * q0.x + q0.b;
        const q = { ...q0, y: pred + nonzero(-9, 9, rng) };
        if (q.y < 0) return null;
        const key = q.y - pred;
        return numDraft({
          variant: "residual", level: 3, steps: 2, closer: "what", key, params: q, errs: s2Res,
          specs: [
            { why: "neg", tag: "residual_sign_reversed", trace: "This is the predicted value minus the actual value. Subtract in the other order." },
            { why: "pred", tag: "answered_intermediate_value", trace: "This is the predicted value. Subtract it from the actual value.", recipe: "stop-early" },
            { why: "actual", tag: "wrong_target_quantity", trace: `This is the actual value, from the point $(${q.x}, ${q.y})$.`, recipe: "read-input" },
            { why: "noInt", tag: "residual_sign_reversed", trace: `This leaves the ${sgn(q.b) === '-' ? `$- ${-q.b}$` : `$+ ${q.b}$`} out of the predicted value.`, recipe: "missing-term" },
            { why: "sum", tag: "residual_sign_reversed", trace: "This adds the actual and predicted values. A residual is a difference.", recipe: "wrong-operation" },
            { why: "abs", tag: "residual_sign_reversed", trace: "This drops the negative sign. The actual value is below the predicted value, so the residual is negative.", recipe: "rule-almost-right" },
            { why: "twice", tag: "residual_sign_reversed", trace: "This is twice the difference between the actual and predicted values.", recipe: "scale-unit" }
          ],
          stem: `A line of best fit for a data set is $\\hat{y} = ${q.m}x ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b)}$. For the data point $(${q.x}, ${q.y})$, what is the residual?`,
          solution: [
              { latex: `\\hat{y} = ${q.m} \\cdot ${q.x} ${sgn(q.b)} ${Math.abs(q.b)} = ${pred}`, annotation: `Find the predicted value at $x = ${q.x}$.` },
              { latex: `${q.y} - ${par(pred)} = ${key}`, annotation: "The residual is the actual value minus the predicted value." }
            ],
          hints: ["Residual = actual − predicted.", `Put $x = ${q.x}$ into the equation to find the predicted value. How does the actual value, ${q.y}, compare with it?`]
        });
      }, { m: 3, b: 4, x: 5, y: 22 });
    }
    if (which === 1) {
      return attempt(() => ({ a: rng.int(5, 40), b: nonzero(-6, 9, rng), n: rng.int(2, 12), c: rng.int(0, 3) }), (q) => {
        const key = q.a + q.b * q.n;
        if (key <= 0) return null;
        const [xn, yn] = CTX[q.c]!;
        return numDraft({
          variant: "predict", level: 2, steps: 2, closer: "what", key, params: q, errs: s2Pred,
          specs: [
            { why: "noInt", tag: "answered_intermediate_value", trace: `This is only the $x$ part. The equation also starts with ${q.a}.`, recipe: "missing-term" },
            { why: "only", tag: "wrong_target_quantity", trace: `This is the predicted value when $x = 0$. Use $x = ${q.n}$.`, recipe: "read-input" },
            { why: "oneUnit", tag: "wrong_target_quantity", trace: `This is the predicted value when $x = 1$. Use $x = ${q.n}$.`, recipe: "stop-early" },
            { why: "swap", tag: "residual_sign_reversed", trace: `This multiplies ${q.a} by ${q.n}. The number next to $x$ is ${q.b}.`, recipe: "wrong-side" },
            { why: "scaled", tag: "residual_sign_reversed", trace: `This combines ${q.a} and ${q.b} before multiplying. Multiply ${q.b} by ${q.n} first.`, recipe: "wrong-operation" }
          ],
          stem: `A model for a data set predicts the ${yn} $\\hat{y}$ from the ${xn} $x$ by the equation $\\hat{y} = ${q.a} ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b) === 1 ? "" : Math.abs(q.b)}x$. What is the value that the model predicts for $\\hat{y}$ when $x = ${q.n}$?`,
          solution: [
              { latex: `\\hat{y} = ${q.a} ${sgn(q.b)} ${Math.abs(q.b)} \\cdot ${q.n}`, annotation: `Put ${q.n} in for $x$.` },
              { latex: `${q.a} ${sgn(q.b)} ${Math.abs(q.b * q.n)} = ${key}`, annotation: `Multiply first, and then ${q.b < 0 ? 'subtract' : 'add'}.` }
            ],
          hints: ["The intercept is added once; the slope multiplies $x$.", `Put ${q.n} in for $x$: $${q.a} ${sgn(q.b)} ${Math.abs(q.b)} \\cdot ${q.n}$. Which operation comes first?`]
        });
      }, { a: 20, b: 3, n: 5, c: 0 });
    }
    if (which === 2) {
      return attempt(() => ({ a: rng.int(5, 40), b: nonzero(-6, 9, rng), k: rng.int(2, 9), c: rng.int(0, 3) }), (q) => {
        const key = q.b * q.k;
        const [xn, yn] = CTX[q.c]!;
        return numDraft({
          variant: "change", level: 2, steps: 2, closer: "what", key, params: q, errs: s2Chg,
          specs: [
            { why: "slope", tag: "correlation_vs_causation", trace: `This is the change when $x$ goes up by 1. Here $x$ goes up by ${q.k}.`, recipe: "stop-early" },
            { why: "withInt", tag: "residual_sign_reversed", trace: `This is the prediction when $x = ${q.k}$, not the change.`, recipe: "wrong-operation" },
            { why: "steps", tag: "wrong_target_quantity", trace: "This is the change in $x$. The question asks for the change in the prediction.", recipe: "read-input" },
            { why: "inter", tag: "wrong_target_quantity", trace: "This is the prediction when $x = 0$. It does not affect the change.", recipe: "wrong-base" },
            { why: "sq", tag: "residual_sign_reversed", trace: `This multiplies by ${q.k} twice.`, recipe: "not-powered" }
          ],
          stem: `A linear model predicts the ${yn} $\\hat{y}$ from the ${xn} $x$ by $\\hat{y} = ${q.a} ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b) === 1 ? "" : Math.abs(q.b)}x$. What is the change in the predicted ${yn} when $x$ increases by ${q.k}?`,
          solution: [
              { latex: `\\text{slope} = ${q.b}`, annotation: "The slope is the change in the prediction each time $x$ goes up by 1." },
              { latex: `${q.b} \\cdot ${q.k} = ${key}`, annotation: `Here $x$ goes up by ${q.k}, so multiply.` }
            ],
          hints: ["The slope tells you the change in $\\hat{y}$ for each 1-unit change in $x$.", `When $x$ goes up by 1, the prediction changes by ${q.b}. How much does it change when $x$ goes up by ${q.k}?`]
        });
      }, { a: 12, b: 4, k: 3, c: 0 });
    }
    if (which === 3) {
      return attempt(() => ({ r: Array.from({ length: 4 }, () => nonzero(-6, 6, rng)) }), (q) => {
        const key = sum(q.r.map((v: number) => v * v));
        if (new Set(q.r.map(Math.abs)).size < 3) return null;
        return numDraft({
          variant: "ssr", level: 3, steps: 2, closer: "what", key, params: q, errs: s2Ssr,
          specs: [
            { why: "sum", tag: "residual_sign_reversed", trace: "This adds the residuals without squaring them.", recipe: "not-powered" },
            { why: "abs", tag: "residual_sign_reversed", trace: "This drops the signs but does not square the residuals.", recipe: "wrong-operation" },
            { why: "sqSum", tag: "residual_sign_reversed", trace: "This adds the residuals first and then squares. Square each one first.", recipe: "wrong-base" },
            { why: "mean", tag: "answered_intermediate_value", trace: "This is the average of the squares. The question asks for their sum.", recipe: "stop-early" },
            { why: "maxSq", tag: "residual_sign_reversed", trace: "This is only the largest square. Add all four.", recipe: "read-input" },
            { why: "firstTwo", tag: "residual_sign_reversed", trace: "This adds only the first two squares. There are four residuals.", recipe: "missing-term" }
          ],
          stem: `The residuals for four data points are $${q.r.join(",\\ ")}$. What is the sum of the squares of the residuals?`,
          solution: [
              { latex: `${q.r.map((v: number) => `(${v})^2 = ${v * v}`).join(', \\quad ')}`, annotation: "Square each residual. Every square is positive." },
              { latex: `${q.r.map((v: number) => v * v).join(' + ')} = ${key}`, annotation: "Add the squares." }
            ],
          hints: ["Square each residual first.", `Square each one first: $(${q.r[0]})^2 = ${q.r[0]! ** 2}$. What are the other three squares?`]
        });
      }, { r: [2, -3, 1, -4] });
    }
    return attempt(() => ({ r: rng.pick([0.82, 0.88, 0.93, 0.97, -0.81, -0.86, -0.91, -0.96]) }), (q) => {
      const st = rStatement(q.r);
      return textDraft({
        variant: "interpret", level: 2, steps: 1, closer: "which", kind: "label", keyText: st.key, params: q, errs: s2RErrs,
        specs: [
          { why: "sign", tag: "residual_sign_reversed", trace: `This has the wrong direction. The sign of $r$ is ${q.r > 0 ? 'positive' : 'negative'}.`, recipe: "sign-slip" },
          { why: "cause", tag: "correlation_vs_causation", trace: "The value of $r$ shows that the variables are related. It does not show that one causes the other.", recipe: "overgeneralize" },
          { why: "none", tag: "correlation_vs_causation", trace: `With no relationship, $r$ would be close to 0. Here it is ${q.r}.`, recipe: "rule-almost-right" }
        ],
        stem: `For a set of data, the correlation coefficient between two variables is $r = ${q.r}$. Which of the following statements is best supported by this value?`,
        solution: [
              { latex: `${q.r} ${q.r > 0 ? '>' : '<'} 0`, annotation: `$r = ${q.r}$ is ${q.r > 0 ? 'positive, so the two variables rise together' : 'negative, so one variable falls as the other rises'}.` },
              { latex: q.r > 0 ? `1 - ${q.r} = ${num(1 - q.r)}` : `${q.r} - (-1) = ${num(1 + q.r)}`, annotation: `It is close to ${q.r > 0 ? '1' : '$-1$'}, so the points lie close to a line. The association is strong.` },
              { annotation: "The value of $r$ does not show that one variable causes the other." }
            ],
        hints: ["$r$ close to 1 or -1 means a strong linear association; it does not prove cause.", `Look at $r = ${q.r}$. What does its sign tell you? How close is it to ${q.r > 0 ? '1' : '$-1$'}?`]
      });
    }, { r: 0.9 });
  },
  verify(p) {
    const { q, variant, key, keyText } = readItem(p);
    if (variant === "residual") return key === q.y - (q.m * q.x + q.b) && tracesMatch(p, s2Res);
    if (variant === "predict") return key === q.a + q.b * q.n && tracesMatch(p, s2Pred);
    if (variant === "change") return key === q.b * q.k && tracesMatch(p, s2Chg);
    if (variant === "ssr") return key === sum(q.r.map((v: number) => v * v)) && tracesMatch(p, s2Ssr);
    return keyText === rStatement(q.r).key && tracesMatch(p, s2RErrs);
  }
};

/* ---------- U7.S3 · sampling, bias, inference ---------- */

const POPS: ReadonlyArray<{ pop: string; goal: string; conv: string; vol: string; sub: string; key: string; why: { conv: string; vol: string; sub: string } }> = [
  { pop: "the 1,200 students at a high school", goal: "the proportion of students who want a later start time", key: "Select students at random from the school's full roster.", conv: "Survey the first 40 students who arrive at school on a given morning.", vol: "Post an online poll and use the students who choose to respond.", sub: "Survey every student in one homeroom class.", why: { conv: "This reaches only students who arrive early. They may feel differently about a later start time.", vol: "Only students who choose to respond are counted. They may have stronger opinions than the others.", sub: "This leaves out every student who is not in that homeroom." } },
  { pop: "the 8,000 residents of a town", goal: "the proportion of residents who support a new park", key: "Select residents at random from the town's list of registered addresses.", conv: "Survey people leaving the town library on one afternoon.", vol: "Ask residents to mail in a survey printed in the town newsletter.", sub: "Survey every resident of one street.", why: { conv: "This reaches only people who were at the library that afternoon.", vol: "Only residents who read the newsletter and choose to reply are counted.", sub: "This leaves out everyone who does not live on that street." } },
  { pop: "the 600 employees of a company", goal: "the proportion of employees who prefer a four-day work week", key: "Select employees at random from the payroll list.", conv: "Survey the employees who sit closest to the break room.", vol: "Send an email survey and use the employees who reply.", sub: "Survey every employee in the sales department.", why: { conv: "This reaches only the employees who sit near the break room.", vol: "Only employees who choose to reply are counted. They may have stronger opinions than the others.", sub: "This leaves out every other department. The work there may be different." } },
  { pop: "the 2,500 members of a gym", goal: "the proportion of members who want longer weekend hours", key: "Select members at random from the membership database.", conv: "Survey the members who come in for the early morning class.", vol: "Leave a sign-up sheet at the front desk for members who want to answer.", sub: "Survey every member who owns a personal locker.", why: { conv: "This reaches only members who come early in the morning. They may not use the gym on weekends.", vol: "Only members who stop at the desk and want to answer are counted.", sub: "This leaves out every member who does not own a locker." } }
];
const s3Plan = { conv: (q: any) => POPS[q.i]!.conv, vol: (q: any) => POPS[q.i]!.vol, sub: (q: any) => POPS[q.i]!.sub };
const CITIES = ["Riverton", "Oakdale", "Maple Falls", "Fairview", "Lakeside"];
const s3Conc = {
  exact: (q: any) => `Exactly ${q.p}% of all voters in ${CITIES[q.c]} support the measure.`,
  nation: (q: any) => `About ${q.p}% of all voters in the country support the measure.`,
  sure: (q: any) => `The measure will receive ${q.p}% of the votes in the next election.`
};
const concKey = (q: any): string => `The percent of all voters in ${CITIES[q.c]} who support the measure is likely close to ${q.p}%, but may differ.`;
const COIN = {
  convincing: { key: "A result this far from HEADS heads is unlikely for a fair coin, so it is evidence that the coin may be unfair.", wrong: { notEvidence: "A result like this is common for a fair coin, so it is not evidence that the coin is unfair.", proves: "The result proves that the coin is unfair.", moreHeads: "The coin must be unfair, because it landed on heads more often than tails." } },
  ordinary: { key: "A result this close to HEADS heads is common for a fair coin, so it is not convincing evidence that the coin is unfair.", wrong: { evidence: "A result this far from HEADS heads is unlikely for a fair coin, so it is evidence that the coin may be unfair.", proves: "The result proves that the coin is unfair.", moreHeads: "The coin must be unfair, because it landed on heads more often than tails." } }
};
/** A coin statement with the number of heads that is typical for this question. */
const coinText = (text: string, q: any): string => text.replace("HEADS", String(q.n / 2));
const coinKind = (q: any): "convincing" | "ordinary" => ((q.k - q.n / 2) / (Math.sqrt(q.n) / 2) >= 2 ? "convincing" : "ordinary");
const s3Coin: Record<string, (q: any) => string> = {
  notEvidence: (q) => coinText(COIN.convincing.wrong.notEvidence, q),
  evidence: (q) => coinText(COIN.ordinary.wrong.evidence, q),
  proves: () => COIN.convincing.wrong.proves,
  moreHeads: () => COIN.convincing.wrong.moreHeads
};

/** The mistake behind each wrong conclusion about the coin. */
const COIN_NOTE: Record<string, (q: any) => string> = {
  notEvidence: (q) => `The count, ${q.k}, is ${Math.abs(q.k - q.n / 2)} away from ${q.n / 2}. That is more than ${Math.round(Math.sqrt(q.n))}, so this result is not common.`,
  evidence: (q) => `The count, ${q.k}, is only ${Math.abs(q.k - q.n / 2)} away from ${q.n / 2}. That is less than ${Math.round(Math.sqrt(q.n))}, so this result is common.`,
  proves: () => "A fair coin can still land this way by chance. A result can be evidence, but it is not proof.",
  moreHeads: (q) => `A fair coin often gives a few more heads than tails. What matters is how far the result is from ${q.n / 2}.`
};

export const u7s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ i: rng.int(0, POPS.length - 1) }), (q) => textDraft({
        variant: "plan", level: 2, steps: 1, closer: "which", kind: "label", keyText: POPS[q.i]!.key, params: q, errs: s3Plan,
        specs: [
          { why: "conv", tag: "sample_vs_population_bias", trace: POPS[q.i]!.why.conv, recipe: "rule-almost-right" },
          { why: "vol", tag: "sample_vs_population_bias", trace: POPS[q.i]!.why.vol, recipe: "overgeneralize" },
          { why: "sub", tag: "sample_vs_population_bias", trace: POPS[q.i]!.why.sub, recipe: "wrong-base" }
        ],
        stem: `A researcher wants to estimate ${POPS[q.i]!.goal} among ${POPS[q.i]!.pop}. Which of the following sampling plans is least likely to produce a biased result?`,
        solution: [
              { annotation: `A fair sample gives each of ${POPS[q.i]!.pop} the same chance of being chosen. A random selection from the full list does that.` },
              { annotation: "The other three plans leave people out. They reach only one place, one group, or the people who choose to answer." }
            ],
        hints: ["Ask whether every member of the population has an equal chance of being picked.", `Picture ${POPS[q.i]!.pop}. Under each plan, who could never be chosen?`]
      }), { i: 0 });
    }
    if (which === 1) {
      return attempt(() => ({ c: rng.int(0, CITIES.length - 1), p: rng.int(35, 65), n: rng.pick([200, 400, 600, 800]) }), (q) => textDraft({
        variant: "conclusion", level: 2, steps: 1, closer: "which", kind: "label", keyText: concKey(q), params: q, errs: s3Conc,
        specs: [
          { why: "exact", tag: "inference_overreach", trace: `The poll asked only ${q.n} voters. A sample gives an estimate, not an exact percent.`, recipe: "overgeneralize" },
          { why: "nation", tag: "sample_vs_population_bias", trace: `All ${q.n} voters were from ${CITIES[q.c]}. The poll does not describe the rest of the country.`, recipe: "wrong-base" },
          { why: "sure", tag: "inference_overreach", trace: "The poll shows what voters say now. It cannot promise what will happen in an election.", recipe: "rule-almost-right" }
        ],
        stem: `A polling company selects ${q.n} registered voters in ${CITIES[q.c]} at random. Of those selected, ${q.p}% say they support a ballot measure. Which of the following conclusions is best supported by the poll?`,
        solution: [
              { annotation: `The ${q.n} voters were chosen at random from ${CITIES[q.c]}, so the poll says something about all voters in ${CITIES[q.c]}. It says nothing about voters in other places.` },
              { annotation: `It is still only a sample. The percent for all voters is likely close to ${q.p}%, but it may be a little higher or lower.` }
            ],
        hints: ["A sample estimate is close to the population value but not exactly equal to it.", `The poll asked ${q.n} voters, all from ${CITIES[q.c]}. Which voters can it tell you about? How exact can it be?`]
      }), { c: 0, p: 50, n: 400 });
    }
    return attempt(() => ({ n: rng.pick([100, 200, 400]), z: rng.pick([0.5, 1, 1.5, 2.5, 3, 3.5]) }), (z0) => {
      const k = Math.round(z0.n / 2 + z0.z * (Math.sqrt(z0.n) / 2));
      const q = { n: z0.n, k };
      const kind = coinKind(q);
      const key = coinText(COIN[kind].key, q);
      const names = Object.keys(COIN[kind].wrong);
      const errs = Object.fromEntries(names.map((nm) => [nm, s3Coin[nm]!]));
      const recipeOf: Record<string, "rule-almost-right" | "overgeneralize" | "wrong-base"> = { notEvidence: "rule-almost-right", evidence: "rule-almost-right", proves: "overgeneralize", moreHeads: "wrong-base" };
      return textDraft({
        variant: "coin", level: 3, steps: 2, closer: "which", kind: "label", keyText: key, params: q, errs,
        specs: names.map((nm) => ({ why: nm, tag: "inference_overreach", trace: COIN_NOTE[nm]!(q), recipe: recipeOf[nm]! })),
        stem: `A coin is flipped ${q.n} times and lands heads ${q.k} times. For a fair coin the number of heads is typically within about ${Math.round(Math.sqrt(q.n))} of ${q.n / 2}, and results more than ${Math.round(Math.sqrt(q.n))} away are unusual. Which of the following statements is the best conclusion?`,
        solution: [
              { latex: `${q.k} - ${q.n / 2} = ${Math.abs(q.k - q.n / 2)}`, annotation: "Find how far the result is from the number of heads expected." },
              { latex: `${Math.abs(q.k - q.n / 2)} ${kind === 'convincing' ? '>' : '<'} ${Math.round(Math.sqrt(q.n))}`, annotation: `Compare that with ${Math.round(Math.sqrt(q.n))}. The result is ${kind === 'convincing' ? 'farther away than usual, so it is unlikely for a fair coin' : 'within the usual distance, so it is common for a fair coin'}.` },
              { annotation: `${kind === 'convincing' ? 'That is evidence that the coin may be unfair. It is not proof.' : 'That is not convincing evidence that the coin is unfair.'}` }
            ],
        hints: ["Compare how far the result is from 50% with how far a fair coin usually strays.", `How far is ${q.k} from ${q.n / 2}? Is that more or less than ${Math.round(Math.sqrt(q.n))}?`]
      });
    }, { n: 100, z: 3 });
  },
  verify(p) {
    const { q, variant, keyText } = readItem(p);
    if (variant === "plan") return keyText === POPS[q.i]!.key && tracesMatch(p, s3Plan);
    if (variant === "conclusion") return keyText === concKey(q) && tracesMatch(p, s3Conc);
    const kind = coinKind(q);
    const names = Object.keys(COIN[kind].wrong);
    return keyText === coinText(COIN[kind].key, q) && tracesMatch(p, Object.fromEntries(names.map((nm) => [nm, s3Coin[nm]!])));
  }
};

/* ---------- U7.S4 · probability: independent, dependent, conditional, two-way tables (word scaffold + faded steps) ---------- */

const s4Two = {
  seniorsAthletes: (q: any) => Rational.of(q.a, q.b),
  reversed: (q: any) => Rational.of(q.a, q.S),
  joint: (q: any) => Rational.of(q.a, q.S + q.J),
  rate: (q: any) => Rational.of(q.a + q.b, q.S + q.J),
  share: (q: any) => Rational.of(q.S, q.S + q.J)
};
const s4Bag = {
  blue: (q: any) => (q.repl ? Rational.of((q.n - q.r) ** 2, q.n * q.n) : Rational.of((q.n - q.r) * (q.n - q.r - 1), q.n * (q.n - 1))),
  other: (q: any) => (q.repl ? Rational.of(q.r * (q.r - 1), q.n * (q.n - 1)) : Rational.of(q.r * q.r, q.n * q.n)),
  one: (q: any) => Rational.of(q.r, q.n),
  mixed: (q: any) => Rational.of(q.r * (q.r - 1), q.n * q.n),
  added: (q: any) => (q.repl ? Rational.of(2 * q.r, q.n) : Rational.of(q.r, q.n).add(Rational.of(q.r - 1, q.n - 1)))
};
const s4Ind = {
  pA: (q: any) => Rational.of(q.a, 10),
  pB: (q: any) => Rational.of(q.b, 10),
  sum: (q: any) => Rational.of(q.a + q.b, 10),
  prod: (q: any) => Rational.of(q.a * q.b, 100),
  neither: (q: any) => Rational.of((10 - q.a) * (10 - q.b), 100),
  oneMinus: (q: any) => Rational.of(100 - q.a * q.b, 100)
};
const s4Uni = { neither: (q: any) => q.F + q.S - q.B, noOverlap: (q: any) => q.T - q.F - q.S, minus: (q: any) => q.T - q.F - q.S - q.B, onlyEither: (q: any) => q.T - (q.F + q.S - q.B) + q.B, both: (q: any) => q.B };

const s4CountErrs = { neither: (z: any) => z.F + z.S - z.B, noOverlap: s4Uni.noOverlap, minus: s4Uni.minus, onlyEither: s4Uni.both, notFrench: (z: any) => z.T - z.F, notSpanish: (z: any) => z.T - z.S };

export const u7s4: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ S: rng.int(4, 12) * 10, J: rng.int(4, 12) * 10, a: 0, b: 0 }), (q0) => {
        const q = { ...q0, a: rng.int(10, Math.min(q0.S, 60)), b: rng.int(10, Math.min(q0.J, 60)) };
        if (q.S === q.J) return null;
        const key = Rational.of(q.a, q.a + q.b);
        return numDraft({
          variant: "twoWay", level: 4, steps: 3, closer: "what", modeling: true, key, params: q, errs: s4Two, fade: true,
          specs: [
            { why: "reversed", tag: "conditional_wrong_denominator", trace: `This divides by all ${q.S} seniors. The student was chosen from those who play a sport.` },
            { why: "joint", tag: "conditional_wrong_denominator", trace: `This divides by all ${q.S + q.J} students. The student was chosen from those who play a sport.`, recipe: "wrong-base" },
            { why: "rate", tag: "conditional_wrong_denominator", trace: "This is the probability that any student plays a sport. You already know this one does.", recipe: "wrong-side" },
            { why: "share", tag: "wrong_target_quantity", trace: "This is the probability that any student is a senior. It ignores the sport.", recipe: "read-input" },
            { why: "seniorsAthletes", tag: "conditional_wrong_denominator", trace: "This divides the seniors by the juniors. Divide by everyone who plays a sport.", recipe: "inverted" }
          ],
          stem: `A school has ${q.S} seniors and ${q.J} juniors. Of the seniors, ${q.a} play a sport, and of the juniors, ${q.b} play a sport. A student who plays a sport is chosen at random. What is the probability that the student is a senior?`,
          solution: [
              { latex: `${q.a} + ${q.b} = ${q.a + q.b}`, annotation: "Only students who play a sport can be chosen. Count them." },
              { latex: `\\frac{${q.a}}{${q.a + q.b}}${tex(key) === `\\frac{${q.a}}{${q.a + q.b}}` ? '' : ` = ${tex(key)}`}`, annotation: `Of those, ${q.a} are seniors.` }
            ],
          hints: ["With 'given that' the denominator shrinks to the group you are told about.", `You already know the student plays a sport. How many students play a sport, counting ${q.a} seniors and ${q.b} juniors?`]
        });
      }, { S: 80, J: 60, a: 32, b: 18 });
    }
    if (which === 1) {
      return attempt(() => ({ r: rng.int(2, 7), n: 0, repl: rng.int(0, 1) === 1 }), (q0) => {
        const q = { ...q0, n: q0.r + rng.int(2, 7) };
        const key = q.repl ? Rational.of(q.r * q.r, q.n * q.n) : Rational.of(q.r * (q.r - 1), q.n * (q.n - 1));
        return numDraft({
          variant: "draws", level: 4, steps: 3, closer: "what", modeling: true, key, params: q, errs: s4Bag, fade: true,
          specs: [
            { why: "other", tag: "with_vs_without_replacement", trace: `${q.repl ? 'This treats the first marble as if it stayed out of the bag. It was put back.' : 'This treats the first marble as if it were put back. It was not.'}` },
            { why: "one", tag: "answered_intermediate_value", trace: "This is the probability for the first marble only. Both marbles must be red.", recipe: "stop-early" },
            { why: "mixed", tag: "with_vs_without_replacement", trace: `${q.repl ? `This takes a red marble out of the count for the second draw, but the marble was put back.` : `This takes away a red marble but still divides by ${q.n}. Only ${q.n - 1} marbles are left.`}`, recipe: "wrong-base" },
            { why: "added", tag: "with_vs_without_replacement", trace: "This adds the two probabilities. For both to happen, multiply.", recipe: "wrong-operation" },
            { why: "blue", tag: "wrong_target_quantity", trace: "This is the probability that both marbles are blue. The question asks about red.", recipe: "read-input" }
          ],
          stem: `A bag contains ${q.r} red marbles and ${q.n - q.r} blue marbles. Two marbles are drawn at random, ${q.repl ? "with replacement: the first marble is put back before the second is drawn" : "without replacement: the first marble is not put back"}. What is the probability that both marbles are red?`,
          solution: [
            { latex: `\\frac{${q.r}}{${q.n}}`, annotation: "Find the probability that the first marble is red." },
            q.repl
              ? { latex: `\\frac{${q.r}}{${q.n}}`, annotation: "The first marble goes back in, so the second draw is the same." }
              : { latex: `\\frac{${q.r - 1}}{${q.n - 1}}`, annotation: `One red marble is gone. That leaves ${q.r - 1} red out of ${q.n - 1}.` },
            { latex: `\\frac{${q.r}}{${q.n}} \\cdot ${q.repl ? `\\frac{${q.r}}{${q.n}}` : `\\frac{${q.r - 1}}{${q.n - 1}}`} = ${tex(key)}`, annotation: "Both must happen, so multiply." }
          ],
          hints: ["Does the bag change between the two draws?", `The first marble is red with probability $\\frac{${q.r}}{${q.n}}$. ${q.repl ? 'After it is put back' : 'After it is taken out'}, how many red marbles are there, and how many in all?`]
        });
      }, { r: 4, n: 9, repl: false });
    }
    if (which === 2) {
      return attempt(() => ({ a: rng.int(2, 8), b: rng.int(2, 8) }), (q) => {
        if (q.a + q.b >= 10) return null;
        const keyR = Rational.of(10 * (q.a + q.b) - q.a * q.b, 100);
        return numDraft({
          variant: "union", level: 5, steps: 3, closer: "what", key: keyR, params: q, errs: s4Ind, fade: true,
          specs: [
            { why: "sum", tag: "conditional_wrong_denominator", trace: "This counts the times when both happen twice. Subtract that probability once.", recipe: "missing-term" },
            { why: "prod", tag: "answered_intermediate_value", trace: "This is the probability that both happen. At least one can happen in more ways.", recipe: "stop-early" },
            { why: "neither", tag: "wrong_target_quantity", trace: "This is the probability that neither one happens.", recipe: "wrong-side" },
            { why: "oneMinus", tag: "conditional_wrong_denominator", trace: "This is the probability that $A$ and $B$ do not both happen. That includes the times when neither happens.", recipe: "wrong-base" },
            { why: "pA", tag: "wrong_target_quantity", trace: "This is the probability of $A$ only. It leaves out the times when $B$ happens without $A$.", recipe: "read-input" },
            { why: "pB", tag: "wrong_target_quantity", trace: "This is the probability of $B$ only. It leaves out the times when $A$ happens without $B$.", recipe: "missing-term" }
          ],
          stem: `Events $A$ and $B$ are independent. The probability of $A$ is $${tex(Rational.of(q.a, 10))}$ and the probability of $B$ is $${tex(Rational.of(q.b, 10))}$. What is the probability that at least one of $A$ and $B$ occurs?`,
          solution: [
              { latex: `${tex(Rational.of(q.a, 10))} \\cdot ${tex(Rational.of(q.b, 10))} = ${tex(Rational.of(q.a * q.b, 100))}`, annotation: "The events are independent. Multiply to find the probability that both happen." },
              { latex: `${tex(Rational.of(q.a, 10))} + ${tex(Rational.of(q.b, 10))} = ${tex(Rational.of(q.a + q.b, 10))}`, annotation: "Add the two probabilities." },
              { latex: `${tex(Rational.of(q.a + q.b, 10))} - ${tex(Rational.of(q.a * q.b, 100))} = ${tex(keyR)}`, annotation: "That counts the overlap twice, so subtract it once." }
            ],
          hints: ["P(A or B) = P(A) + P(B) − P(A and B).", `Adding $${tex(Rational.of(q.a, 10))}$ and $${tex(Rational.of(q.b, 10))}$ counts the times when both happen twice. What is the probability that both happen?`]
        });
      }, { a: 3, b: 4 });
    }
    return attempt(() => ({ T: rng.int(8, 20) * 5, F: rng.int(10, 40), S: rng.int(10, 40), B: rng.int(3, 10) }), (q) => {
      const either = q.F + q.S - q.B;
      if (q.B >= q.F || q.B >= q.S || either >= q.T - 2) return null;
      const key = q.T - either;
      return numDraft({
        variant: "counts", level: 4, steps: 2, closer: "howmany", modeling: true, key, params: q, errs: s4CountErrs,
        specs: [
          { why: "neither", tag: "conditional_wrong_denominator", trace: "This is the number of students who take at least one language. Subtract it from the total.", recipe: "wrong-side" },
          { why: "noOverlap", tag: "conditional_wrong_denominator", trace: `This subtracts the ${q.B} students who take both two times, once in each group.`, recipe: "missing-term" },
          { why: "minus", tag: "conditional_wrong_denominator", trace: `This subtracts the ${q.B} students who take both three times. Subtract them once.`, recipe: "sign-slip" },
          { why: "onlyEither", tag: "wrong_target_quantity", trace: "This is the number of students who take both languages.", recipe: "read-input" },
          { why: "notFrench", tag: "conditional_wrong_denominator", trace: "This subtracts only the French students. Some of the others take Spanish.", recipe: "missing-term" },
          { why: "notSpanish", tag: "conditional_wrong_denominator", trace: "This subtracts only the Spanish students. Some of the others take French.", recipe: "wrong-base" }
        ],
        stem: `Of ${q.T} students, ${q.F} take French, ${q.S} take Spanish, and ${q.B} take both French and Spanish. How many of the ${q.T} students take neither language?`,
        solution: [
              { latex: `${q.F} + ${q.S} - ${q.B} = ${either}`, annotation: `Add the two groups, and subtract the ${q.B} students who were counted twice.` },
              { latex: `${q.T} - ${either} = ${key}`, annotation: `The rest of the ${q.T} students take neither.` }
            ],
        hints: ["Students taking both are counted in each group.", `$${q.F} + ${q.S}$ counts the ${q.B} students who take both twice. How many different students take at least one language?`]
      });
    }, { T: 60, F: 25, S: 20, B: 8 });
  },
  verify(p) {
    const { q, variant, key, keyText } = readItem(p);
    if (variant === "twoWay") return keyText === tex(Rational.of(q.a, q.a + q.b)) && tracesMatch(p, s4Two);
    if (variant === "draws") return keyText === tex(q.repl ? Rational.of(q.r * q.r, q.n * q.n) : Rational.of(q.r * (q.r - 1), q.n * (q.n - 1))) && tracesMatch(p, s4Bag);
    if (variant === "union") return keyText === tex(Rational.of(10 * (q.a + q.b) - q.a * q.b, 100)) && q.a + q.b < 10 && tracesMatch(p, s4Ind);
    return key === q.T - (q.F + q.S - q.B) && tracesMatch(p, s4CountErrs);
  }
};

/* ---------- U7.S5 · counting and expected value ---------- */

const s5Opt = {
  noNone: (q: any) => q.a * q.b * q.c,
  oneNone: (q: any) => q.a * q.b * q.c + 1,
  added: (q: any) => q.a + q.b + q.c + 1,
  halfAdded: (q: any) => q.a * q.b + q.c,
  doubled: (q: any) => 2 * q.a * q.b * q.c,
  noneTwice: (q: any) => q.a * q.b * (q.c + 2),
  allNone: (q: any) => (q.a + 1) * (q.b + 1) * (q.c + 1)
};
const OPTIONS = [
  { stem: (a: number, b: number, c: number) => `A shop makes custom notebooks. Each notebook has 1 of ${a} cover colors, 1 of ${b} paper styles, and either 1 of ${c} bookmarks or no bookmark. How many different notebooks are possible?`, part: "bookmark" },
  { stem: (a: number, b: number, c: number) => `A customer building a bicycle picks 1 of ${a} frames, 1 of ${b} seats, and either 1 of ${c} baskets or no basket. How many different bicycles are possible?`, part: "basket" },
  { stem: (a: number, b: number, c: number) => `Each team uniform has 1 of ${a} shirts, 1 of ${b} pairs of shorts, and either 1 of ${c} hats or no hat. How many different uniforms are possible?`, part: "hat" }
] as const;
const s5Ev = { plain: (q: any) => exact(q.v1 + q.v2 + q.v3, 3), noLoss: (q: any) => exact(q.p1 * q.v1 + q.p2 * q.v2, 10), sumVals: (q: any) => q.v1 + q.v2 + q.v3, noWeights: (q: any) => exact(q.v1 * q.p1 + q.v2 * q.p2 + q.v3 * q.p3, 100) };
const s5EvErrs = { lossOnly: (w: any) => exact(w.p3 * w.v3, 100), perOutcome: (w: any) => exact(w.p1 * w.v1 + w.p2 * w.v2 + w.p3 * w.v3, 300), plain: s5Ev.plain, noLoss: (w: any) => exact(w.p1 * w.v1 + w.p2 * w.v2, 100), sumVals: s5Ev.sumVals, noWeights: (w: any) => exact(w.p1 + w.p2 + w.p3, 100), maxPrize: (w: any) => Math.max(w.v1, w.v2), noSign: (w: any) => exact(w.p1 * w.v1 + w.p2 * w.v2 + w.p3 * Math.abs(w.v3), 100) };
const s5Perm = { n: (q: any) => q.n, plus: (q: any) => perm(q.n, q.k + 1), comb: (q: any) => choose(q.n, q.k), pow: (q: any) => q.n ** q.k, prod: (q: any) => q.n * q.k, kfact: (q: any) => perm(q.n, q.k) * 2 };
const s5Comb = { k: (q: any) => q.k, nMinusK: (q: any) => q.n - q.k, dbl: (q: any) => 2 * choose(q.n, q.k), next: (q: any) => choose(q.n, q.k + 1), perm: (q: any) => perm(q.n, q.k), pow: (q: any) => q.n ** q.k, prod: (q: any) => q.n * q.k, half: (q: any) => exact(perm(q.n, q.k), 4) };

export const u7s5: SkillGen = {
  make(rng) {
    const which = rng.int(0, 3);
    if (which === 0) {
      return attempt(() => ({ a: rng.int(3, 7), b: rng.int(2, 6), c: rng.int(2, 5), w: rng.int(0, 2) }), (q) => {
        const key = q.a * q.b * (q.c + 1);
        const O = OPTIONS[q.w]!;
        return numDraft({
          variant: "optional", level: 3, steps: 2, closer: "howmany", key, params: q, errs: s5Opt,
          specs: [
            { why: "noNone", tag: "order_matters_confusion", trace: `This leaves out the choice of having no ${O.part}.`, recipe: "missing-term" },
            { why: "oneNone", tag: "order_matters_confusion", trace: `This adds only 1 for having no ${O.part}. That choice goes with every pair of the other two parts.`, recipe: "off-by-one" },
            { why: "added", tag: "order_matters_confusion", trace: "This adds the choices. Every choice goes with every other choice, so multiply.", recipe: "wrong-operation" },
            { why: "halfAdded", tag: "order_matters_confusion", trace: `This multiplies the first two parts and then adds ${q.c}. Multiply all three.`, recipe: "rule-almost-right" },
            { why: "doubled", tag: "order_matters_confusion", trace: `This doubles the count. Having no ${O.part} is just one more choice next to the ${q.c} ${O.part}s.`, recipe: "wrong-base" },
            { why: "noneTwice", tag: "order_matters_confusion", trace: `This counts having no ${O.part} two times.`, recipe: "overgeneralize" },
            { why: "allNone", tag: "order_matters_confusion", trace: `This lets every part be left out. Only the ${O.part} can be left out.`, recipe: "read-input" }
          ],
          stem: O.stem(q.a, q.b, q.c),
          solution: [
              { latex: `${q.c} + 1 = ${q.c + 1}`, annotation: `Having no ${O.part} is also a choice, so count one more.` },
              { latex: `${q.a} \\cdot ${q.b} \\cdot ${q.c + 1} = ${key}`, annotation: "Multiply the number of choices for each part." }
            ],
          hints: ["Multiply the number of choices for each part.", `There are ${q.c} ${O.part}s. How many choices is that when you also count having no ${O.part}?`]
        });
      }, { a: 4, b: 4, c: 2, w: 0 });
    }
    if (which === 1) {
      return attempt(() => ({ p1: rng.int(1, 6) * 10, p2: rng.int(1, 6) * 10, v1: rng.int(2, 15), v2: rng.int(2, 15), v3: -rng.int(1, 8), p3: 0 }), (z) => {
        const p3 = 100 - z.p1 - z.p2;
        if (p3 <= 0 || p3 % 10 !== 0) return null;
        const q = { ...z, p3 };
        const tot = q.p1 * q.v1 + q.p2 * q.v2 + q.p3 * q.v3;
        if (tot % 100 !== 0) return null;
        const key = tot / 100;
        if (key <= 0) return null;
        return numDraft({
          variant: "expected", level: 4, steps: 3, closer: "what", key, params: q, errs: s5EvErrs,
          specs: [
            { why: "plain", tag: "answered_intermediate_value", trace: "This averages the three amounts as if they were equally likely. Use the probabilities.", recipe: "wrong-operation" },
            { why: "noLoss", tag: "order_matters_confusion", trace: `This leaves out the ${money(-q.v3)} loss.`, recipe: "missing-term" },
            { why: "sumVals", tag: "order_matters_confusion", trace: "This adds the three amounts and does not use the probabilities.", recipe: "wrong-base" },
            { why: "noWeights", tag: "answered_intermediate_value", trace: "This adds the three probabilities, which always make 1.", recipe: "read-input" },
            { why: "maxPrize", tag: "wrong_target_quantity", trace: "This is the largest prize. The player does not win it every time.", recipe: "stop-early" },
            { why: "noSign", tag: "order_matters_confusion", trace: `This counts the ${money(-q.v3)} loss as a win.`, recipe: "sign-slip" },
            { why: "lossOnly", tag: "order_matters_confusion", trace: "This is only the part for the loss. Add the two winning parts.", recipe: "missing-term" },
            { why: "perOutcome", tag: "answered_intermediate_value", trace: "This divides by 3 at the end. The probabilities already do the averaging.", recipe: "scale-unit" }
          ],
          stem: `In a game, a player wins ${money(q.v1)} with probability ${q.p1 / 100}, wins ${money(q.v2)} with probability ${q.p2 / 100}, and ${q.v3 < 0 ? `loses ${money(-q.v3)}` : `wins ${money(q.v3)}`} with probability ${q.p3 / 100}. What is the expected value, in dollars, of one play of the game?`,
          solution: [
              { latex: `${q.p1 / 100}(${q.v1}) = ${num((q.p1 * q.v1) / 100)}, \\quad ${q.p2 / 100}(${q.v2}) = ${num((q.p2 * q.v2) / 100)}, \\quad ${q.p3 / 100}(${q.v3}) = ${num((q.p3 * q.v3) / 100)}`, annotation: "Multiply each amount by its probability. The loss is a negative amount." },
              { latex: `${num((q.p1 * q.v1) / 100)} + ${num((q.p2 * q.v2) / 100)} + ${par(Number(num((q.p3 * q.v3) / 100)))} = ${key}`, annotation: "Add the three parts." }
            ],
          hints: ["A loss counts as a negative amount.", `Count the loss as ${q.v3}. The first part is $${q.p1 / 100} \\times ${q.v1}$. Find the other two parts the same way.`]
        });
      }, { p1: 10, p2: 30, v1: 14, v2: 12, v3: -5, p3: 0 });
    }
    if (which === 2) {
      return attempt(() => ({ n: rng.int(6, 10), k: rng.int(2, 3) }), (q) => {
        const key = perm(q.n, q.k);
        const role = q.k === 2 ? "a president and a vice president" : "a president, a vice president and a treasurer";
        return numDraft({
          variant: "arrange", level: 3, steps: 2, closer: "howmany", key, params: q, errs: s5Perm,
          specs: [
            { why: "comb", tag: "order_matters_confusion", trace: "This counts each group of people once. The same people can hold the offices in different orders." },
            { why: "pow", tag: "order_matters_confusion", trace: "This lets one person hold more than one office.", recipe: "overgeneralize" },
            { why: "prod", tag: "order_matters_confusion", trace: `This multiplies ${q.n} members by ${q.k} offices. Multiply the number of choices for each office.`, recipe: "wrong-base" },
            { why: "kfact", tag: "order_matters_confusion", trace: "This counts every way twice.", recipe: "wrong-operation" },
          { why: "n", tag: "wrong_target_quantity", trace: "This is the number of members. It counts the choices for president only.", recipe: "read-input" },
          { why: "plus", tag: "order_matters_confusion", trace: `This fills ${q.k + 1} offices. There are ${q.k}.`, recipe: "off-by-one" }
          ],
          stem: `A club has ${q.n} members. In how many different ways can ${role} be selected from the members of the club, if no member can hold more than one office?`,
          solution: [
              { latex: `${Array.from({ length: q.k }, (_, i) => String(q.n - i)).join(', \\ ')}`, annotation: "No one can hold two offices, so each office has one fewer choice than the one before." },
              { latex: `${Array.from({ length: q.k }, (_, i) => String(q.n - i)).join(' \\cdot ')} = ${key}`, annotation: "Multiply the numbers of choices." }
            ],
          hints: ["Because the offices are different, the order of selection matters.", `There are ${q.n} choices for president. After that, how many members are left for vice president?`]
        });
      }, { n: 8, k: 3 });
    }
    return attempt(() => ({ n: rng.int(6, 12), k: rng.int(2, 4) }), (q) => {
      const key = choose(q.n, q.k);
      if (key > 600) return null;
      return numDraft({
        variant: "choose", level: 4, steps: 2, closer: "howmany", key, params: q, errs: s5Comb,
        specs: [
          { why: "perm", tag: "order_matters_confusion", trace: "This counts the same committee again for each order of its members." },
          { why: "pow", tag: "order_matters_confusion", trace: "This lets the same person be chosen more than once, and it counts order.", recipe: "overgeneralize" },
          { why: "prod", tag: "order_matters_confusion", trace: `This multiplies ${q.n} members by ${q.k} places. The number of choices goes down after each pick.`, recipe: "wrong-base" },
          { why: "half", tag: "order_matters_confusion", trace: `This divides by 4. The same ${q.k} people can be put in ${perm(q.k, q.k)} orders.`, recipe: "wrong-operation" },
          { why: "dbl", tag: "order_matters_confusion", trace: "This counts each committee twice.", recipe: "scale-unit" },
          { why: "next", tag: "order_matters_confusion", trace: `This counts committees of ${q.k + 1} members.`, recipe: "off-by-one" },
          { why: "k", tag: "wrong_target_quantity", trace: "This is the number of people on one committee, not the number of committees.", recipe: "read-input" },
          { why: "nMinusK", tag: "wrong_target_quantity", trace: "This is the number of members who are not on a committee.", recipe: "stop-early" }
        ],
        stem: `A club has ${q.n} members. How many different committees of ${q.k} members can be formed from the club?`,
        solution: [
              { latex: `${Array.from({ length: q.k }, (_, i) => String(q.n - i)).join(' \\cdot ')} = ${perm(q.n, q.k)}`, annotation: "Count the ways if the order mattered." },
              { latex: `${Array.from({ length: q.k }, (_, i) => String(q.k - i)).join(' \\cdot ')} = ${perm(q.k, q.k)}`, annotation: `The same ${q.k} people can be put in this many orders.` },
              { latex: `${perm(q.n, q.k)} \\div ${perm(q.k, q.k)} = ${key}`, annotation: "Each committee was counted that many times, so divide." }
            ],
        hints: ["Is a committee of Ana and Ben different from a committee of Ben and Ana?", `If the order mattered, there would be $${Array.from({ length: q.k }, (_, i) => String(q.n - i)).join(' \\cdot ')}$ ways. In how many orders can the same ${q.k} people be chosen?`]
      });
    }, { n: 8, k: 3 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "optional") {
      // Independent: list every combination; 0 stands for leaving the last part out.
      let n = 0;
      for (let i = 1; i <= q.a; i++) for (let j = 1; j <= q.b; j++) for (let k = 0; k <= q.c; k++) n++;
      return key === n && tracesMatch(p, s5Opt);
    }
    if (variant === "expected") return key * 100 === q.p1 * q.v1 + q.p2 * q.v2 + q.p3 * q.v3 && q.p1 + q.p2 + q.p3 === 100 && tracesMatch(p, s5EvErrs);
    if (variant === "arrange") return key === perm(q.n, q.k) && tracesMatch(p, s5Perm);
    return key === choose(q.n, q.k) && tracesMatch(p, s5Comb);
  }
};
