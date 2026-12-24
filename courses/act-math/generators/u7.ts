/** Unit 7 generators: statistics, models, sampling, probability, counting and expected value (word scaffold + faded steps on U7.S4). */
import { Rational } from "@vdm/math-kernel";
import { tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, money, numDraft, readItem, textDraft, told } from "./build.ts";
import { exact, nonzero, par } from "./util.ts";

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
        const q = { ...q0, t: q0.m + rng.int(2, 6) };
        const key = (q.n + 1) * q.t - q.n * q.m;
        if (key > 100) return null;
        return numDraft({
          variant: "target", level: 4, steps: 2, closer: "what", key, params: q, errs: s1Tgt,
          specs: [
            { why: "target", tag: "answered_intermediate_value", trace: "Reported the target mean as the score needed.", recipe: "read-input" },
            { why: "noPlus", tag: "answered_intermediate_value", trace: "Used the number of tests so far instead of counting the new test.", recipe: "off-by-one" },
            { why: "avg", tag: "wrong_target_quantity", trace: "Averaged the current mean and the target mean.", recipe: "wrong-operation" },
            { why: "diff", tag: "answered_intermediate_value", trace: "Reported the increase in the mean.", recipe: "stop-early" },
            { why: "total", tag: "answered_intermediate_value", trace: "Reported the total points needed over all the tests.", recipe: "wrong-base" },
            { why: "extra", tag: "answered_intermediate_value", trace: "Counted one extra test.", recipe: "scale-unit" }
          ],
          stem: `Jordan's mean score on ${q.n} tests is ${q.m}. What is the score on the next test that would give Jordan a mean of ${q.t} on all ${q.n + 1} tests?`,
          solution: [
            { latex: `${q.t}(${q.n + 1}) = ${q.t * (q.n + 1)}`, annotation: "Find the total points needed over all the tests." },
            { latex: `${q.m}(${q.n}) = ${q.m * q.n}`, annotation: "Find the total points already earned." },
            { latex: `${q.t * (q.n + 1)} - ${q.m * q.n} = ${key}`, annotation: "The difference is the score needed." }
          ],
          hints: ["Mean = total ÷ number of tests, so total = mean × number of tests."]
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
            { why: "shifted", tag: "mean_median_shift_effect", trace: "Applied the added constant to the standard deviation.", recipe: "wrong-operation" },
            { why: "same", tag: "mean_median_shift_effect", trace: "Ignored the multiplication when finding the standard deviation.", recipe: "missing-term" },
            { why: "squared", tag: "mean_median_shift_effect", trace: "Multiplied the standard deviation by the square of the factor.", recipe: "not-powered" },
            { why: "plusC", tag: "mean_median_shift_effect", trace: "Added the constant to the original standard deviation.", recipe: "rule-almost-right" }
          ] : [
            { why: "noShift", tag: "mean_median_shift_effect", trace: "Multiplied the mean and forgot to add the constant.", recipe: "missing-term" },
            { why: "noScale", tag: "mean_median_shift_effect", trace: "Added the constant and forgot to multiply the mean.", recipe: "wrong-base" },
            { why: "scaledShift", tag: "mean_median_shift_effect", trace: "Added the constant before multiplying.", recipe: "wrong-side" },
            { why: "same", tag: "mean_median_shift_effect", trace: "Assumed the mean does not change.", recipe: "overgeneralize" },
            { why: "minusShift", tag: "mean_median_shift_effect", trace: "Used the opposite sign for the constant.", recipe: "sign-slip" },
            { why: "doubleShift", tag: "mean_median_shift_effect", trace: "Added the constant twice.", recipe: "scale-unit" }
          ],
          stem: `Each value in a data set is multiplied by ${q.k} and then ${q.c < 0 ? `decreased by ${-q.c}` : `increased by ${q.c}`} to make a new data set. The original data set has a mean of ${q.a} and a standard deviation of ${q.s}. What is the ${q.ask === 0 ? "standard deviation" : "mean"} of the new data set?`,
          solution: q.ask === 0
            ? [{ latex: `${q.k} \\cdot ${q.s} = ${key}`, annotation: "Multiplying scales the spread; adding a constant slides every value the same way and does not change the spread." }]
            : [{ latex: `${q.k}(${q.a}) ${q.c < 0 ? "-" : "+"} ${Math.abs(q.c)} = ${key}`, annotation: "The mean goes through the same steps as every value: multiply, then add." }],
          hints: q.ask === 0 ? ["Does adding a constant change how spread out the values are?"] : ["Apply the same operations to the mean, in the same order."]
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
            trace: `Used ${PCT[nm]}% for this part of the distribution.`,
            recipe: ({ p16: "wrong-side", p34: "wrong-base", p68: "rule-almost-right", p84: "sign-slip", p32: "wrong-operation", p50: "overgeneralize" } as const)[nm as "p16"]
          })),
          stem: `The scores on a test are approximately normally distributed with a mean of ${q.mu} and a standard deviation of ${q.sd}. Of the ${q.N} students who took the test, approximately how many ${phrase}?`,
          solution: [
            { annotation: z.kind === 0 ? `${q.mu + q.sd} is one standard deviation above the mean. By the empirical rule, about 16% of scores are more than one standard deviation above the mean.` : z.kind === 1 ? "By the empirical rule, about 34% of scores lie between the mean and one standard deviation above it." : "By the empirical rule, about 68% of scores lie within one standard deviation of the mean." },
            { latex: `${pct / 100}(${q.N}) = ${key}`, annotation: "Take that percent of the students." }
          ],
          hints: ["The empirical rule: about 68%, 95% and 99.7% of values lie within 1, 2 and 3 standard deviations of the mean."]
        });
      }, { N: 200, mu: 70, sd: 8, kind: 0 });
    }
    return attempt(() => ({ v: [rng.int(2, 9), rng.int(10, 20), rng.int(21, 30), rng.int(31, 40), rng.int(41, 55)], t: rng.pick([10, 15, 20, 25, 30, 35]) }), (q) => {
      if (sum(q.v) % 5 !== 0) return null;
      const key = (sum(q.v) + q.t) / 5;
      return numDraft({
        variant: "replace", level: 3, steps: 2, closer: "what", key, params: q, errs: s1Rep,
        specs: [
          { why: "same", tag: "mean_median_shift_effect", trace: "Assumed the mean stays the same.", recipe: "overgeneralize" },
          { why: "median", tag: "mean_median_shift_effect", trace: "Reported the median, which does not change.", recipe: "read-input" },
          { why: "newMax", tag: "wrong_target_quantity", trace: "Reported the new greatest value.", recipe: "stop-early" },
          { why: "added", tag: "mean_median_shift_effect", trace: "Treated the new value as an extra data point instead of a replacement.", recipe: "wrong-base" },
          { why: "plusT", tag: "mean_median_shift_effect", trace: "Added the whole increase to the mean instead of sharing it among the values.", recipe: "wrong-operation" },
          { why: "overFour", tag: "mean_median_shift_effect", trace: "Divided the new total by 4.", recipe: "scale-unit" }
        ],
        stem: `A data set has the five values ${q.v.join(", ")}. The greatest value is increased by ${q.t}, and the other four values stay the same. What is the mean of the new data set?`,
        solution: [
          { latex: `${q.v.join(" + ")} + ${q.t} = ${sum(q.v) + q.t}`, annotation: "The total goes up by the amount of the increase." },
          { latex: `${sum(q.v) + q.t} \\div 5 = ${key}`, annotation: "There are still five values." }
        ],
        hints: ["The number of values does not change."]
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
            { why: "neg", tag: "residual_sign_reversed", trace: "Subtracted in the wrong order: predicted minus actual." },
            { why: "pred", tag: "answered_intermediate_value", trace: "Reported the predicted value.", recipe: "stop-early" },
            { why: "actual", tag: "wrong_target_quantity", trace: "Reported the actual value.", recipe: "read-input" },
            { why: "noInt", tag: "residual_sign_reversed", trace: "Left the intercept out of the predicted value.", recipe: "missing-term" },
            { why: "sum", tag: "residual_sign_reversed", trace: "Added the actual and predicted values.", recipe: "wrong-operation" },
            { why: "abs", tag: "residual_sign_reversed", trace: "Gave the size of the difference and dropped its sign.", recipe: "rule-almost-right" },
            { why: "twice", tag: "residual_sign_reversed", trace: "Doubled the difference.", recipe: "scale-unit" }
          ],
          stem: `A line of best fit for a data set is $\\hat{y} = ${q.m}x ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b)}$. For the data point $(${q.x}, ${q.y})$, what is the residual?`,
          solution: [
            { latex: `\\hat{y} = ${q.m}(${q.x}) ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b)} = ${pred}`, annotation: "Find the predicted value." },
            { latex: `${q.y} - ${par(pred)} = ${key}`, annotation: "Residual = actual value minus predicted value." }
          ],
          hints: ["Residual = actual − predicted."]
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
            { why: "noInt", tag: "answered_intermediate_value", trace: "Left out the intercept.", recipe: "missing-term" },
            { why: "only", tag: "wrong_target_quantity", trace: "Reported the intercept.", recipe: "read-input" },
            { why: "oneUnit", tag: "wrong_target_quantity", trace: "Predicted for one unit of the explanatory variable.", recipe: "stop-early" },
            { why: "swap", tag: "residual_sign_reversed", trace: "Multiplied the intercept and added the slope.", recipe: "wrong-side" },
            { why: "scaled", tag: "residual_sign_reversed", trace: "Multiplied the sum of the intercept and slope by the input.", recipe: "wrong-operation" }
          ],
          stem: `A model for a data set predicts the ${yn} $\\hat{y}$ from the ${xn} $x$ by the equation $\\hat{y} = ${q.a} ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b) === 1 ? "" : Math.abs(q.b)}x$. What is the value that the model predicts for $\\hat{y}$ when $x = ${q.n}$?`,
          solution: [{ latex: `${q.a} ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b)}(${q.n}) = ${key}`, annotation: "Substitute the value of $x$ into the equation." }],
          hints: ["The intercept is added once; the slope multiplies $x$."]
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
            { why: "slope", tag: "correlation_vs_causation", trace: "Reported the change for one unit only.", recipe: "stop-early" },
            { why: "withInt", tag: "residual_sign_reversed", trace: "Added the intercept to the change.", recipe: "wrong-operation" },
            { why: "steps", tag: "wrong_target_quantity", trace: "Reported the size of the increase in $x$.", recipe: "read-input" },
            { why: "inter", tag: "wrong_target_quantity", trace: "Reported the intercept.", recipe: "wrong-base" },
            { why: "sq", tag: "residual_sign_reversed", trace: "Multiplied the slope by the square of the increase.", recipe: "not-powered" }
          ],
          stem: `A linear model predicts the ${yn} $\\hat{y}$ from the ${xn} $x$ by $\\hat{y} = ${q.a} ${q.b < 0 ? "-" : "+"} ${Math.abs(q.b) === 1 ? "" : Math.abs(q.b)}x$. What is the change in the predicted ${yn} when $x$ increases by ${q.k}?`,
          solution: [{ latex: `${q.b}(${q.k}) = ${key}`, annotation: "The slope is the change in the prediction for each unit of $x$; multiply it by the increase." }],
          hints: ["The slope tells you the change in $\\hat{y}$ for each 1-unit change in $x$."]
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
            { why: "sum", tag: "residual_sign_reversed", trace: "Added the residuals without squaring them.", recipe: "not-powered" },
            { why: "abs", tag: "residual_sign_reversed", trace: "Added the absolute values of the residuals.", recipe: "wrong-operation" },
            { why: "sqSum", tag: "residual_sign_reversed", trace: "Squared the sum of the residuals.", recipe: "wrong-base" },
            { why: "mean", tag: "answered_intermediate_value", trace: "Found the mean of the squared residuals.", recipe: "stop-early" },
            { why: "maxSq", tag: "residual_sign_reversed", trace: "Reported only the largest squared residual.", recipe: "read-input" },
            { why: "firstTwo", tag: "residual_sign_reversed", trace: "Added the squares of only the first two residuals.", recipe: "missing-term" }
          ],
          stem: `The residuals for four data points are $${q.r.join(",\\ ")}$. What is the sum of the squares of the residuals?`,
          solution: [{ latex: `${q.r.map((v: number) => `(${v})^2`).join(" + ")} = ${key}`, annotation: "Square each residual so that negatives do not cancel positives, then add." }],
          hints: ["Square each residual first."]
        });
      }, { r: [2, -3, 1, -4] });
    }
    return attempt(() => ({ r: rng.pick([0.82, 0.88, 0.93, 0.97, -0.81, -0.86, -0.91, -0.96]) }), (q) => {
      const st = rStatement(q.r);
      return textDraft({
        variant: "interpret", level: 2, steps: 1, closer: "which", kind: "label", keyText: st.key, params: q, errs: s2RErrs,
        specs: [
          { why: "sign", tag: "residual_sign_reversed", trace: "Read the sign of the correlation backwards.", recipe: "sign-slip" },
          { why: "cause", tag: "correlation_vs_causation", trace: "Treated a correlation as proof of cause and effect.", recipe: "overgeneralize" },
          { why: "none", tag: "correlation_vs_causation", trace: "Read a strong correlation as no relationship.", recipe: "rule-almost-right" }
        ],
        stem: `For a set of data, the correlation coefficient between two variables is $r = ${q.r}$. Which of the following statements is best supported by this value?`,
        solution: [{ annotation: `The sign of $r$ gives the direction and its size, near ${q.r > 0 ? "1" : "-1"}, gives the strength. Correlation alone does not show that one variable causes the other.` }],
        hints: ["$r$ close to 1 or -1 means a strong linear association; it does not prove cause."]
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

const POPS: ReadonlyArray<{ pop: string; goal: string; conv: string; vol: string; sub: string; key: string }> = [
  { pop: "the 1,200 students at a high school", goal: "the proportion of students who want a later start time", key: "Select students at random from the school's full roster.", conv: "Survey the first 40 students who arrive at school on a given morning.", vol: "Post an online poll and use the students who choose to respond.", sub: "Survey every student in one homeroom class." },
  { pop: "the 8,000 residents of a town", goal: "the proportion of residents who support a new park", key: "Select residents at random from the town's list of registered addresses.", conv: "Survey people leaving the town library on one afternoon.", vol: "Ask residents to mail in a survey printed in the town newsletter.", sub: "Survey every resident of one street." },
  { pop: "the 600 employees of a company", goal: "the proportion of employees who prefer a four-day work week", key: "Select employees at random from the payroll list.", conv: "Survey the employees who sit closest to the break room.", vol: "Send an email survey and use the employees who reply.", sub: "Survey every employee in the sales department." },
  { pop: "the 2,500 members of a gym", goal: "the proportion of members who want longer weekend hours", key: "Select members at random from the membership database.", conv: "Survey the members who come in for the early morning class.", vol: "Leave a sign-up sheet at the front desk for members who want to answer.", sub: "Survey every member who owns a personal locker." }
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

export const u7s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      return attempt(() => ({ i: rng.int(0, POPS.length - 1) }), (q) => textDraft({
        variant: "plan", level: 2, steps: 1, closer: "which", kind: "label", keyText: POPS[q.i]!.key, params: q, errs: s3Plan,
        specs: [
          { why: "conv", tag: "sample_vs_population_bias", trace: "Chose a convenient group instead of a random one.", recipe: "rule-almost-right" },
          { why: "vol", tag: "sample_vs_population_bias", trace: "Chose people who volunteer, who are not typical.", recipe: "overgeneralize" },
          { why: "sub", tag: "sample_vs_population_bias", trace: "Chose one group that may differ from the whole population.", recipe: "wrong-base" }
        ],
        stem: `A researcher wants to estimate ${POPS[q.i]!.goal} among ${POPS[q.i]!.pop}. Which of the following sampling plans is least likely to produce a biased result?`,
        solution: [{ annotation: "A random selection from the full list gives every member the same chance of being chosen. The other plans reach only a particular kind of person." }],
        hints: ["Ask whether every member of the population has an equal chance of being picked."]
      }), { i: 0 });
    }
    if (which === 1) {
      return attempt(() => ({ c: rng.int(0, CITIES.length - 1), p: rng.int(35, 65), n: rng.pick([200, 400, 600, 800]) }), (q) => textDraft({
        variant: "conclusion", level: 2, steps: 1, closer: "which", kind: "label", keyText: concKey(q), params: q, errs: s3Conc,
        specs: [
          { why: "exact", tag: "inference_overreach", trace: "Treated a sample percent as the exact population percent.", recipe: "overgeneralize" },
          { why: "nation", tag: "sample_vs_population_bias", trace: "Applied the result to a larger population than the one sampled.", recipe: "wrong-base" },
          { why: "sure", tag: "inference_overreach", trace: "Treated a survey result as a guaranteed outcome.", recipe: "rule-almost-right" }
        ],
        stem: `A polling company selects ${q.n} registered voters in ${CITIES[q.c]} at random. Of those selected, ${q.p}% say they support a ballot measure. Which of the following conclusions is best supported by the poll?`,
        solution: [{ annotation: "A random sample supports an estimate for the population it was drawn from, with some sampling error. It does not give an exact value and does not extend to other populations." }],
        hints: ["A sample estimate is close to the population value but not exactly equal to it."]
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
        specs: names.map((nm) => ({ why: nm, tag: "inference_overreach", trace: nm === "proves" ? "Treated unlikely evidence as proof." : nm === "moreHeads" ? "Ignored natural variation by comparing heads to tails only." : "Reversed the conclusion about how unusual the result is.", recipe: recipeOf[nm]! })),
        stem: `A coin is flipped ${q.n} times and lands heads ${q.k} times. For a fair coin the number of heads is typically within about ${Math.round(Math.sqrt(q.n))} of ${q.n / 2}, and results more than ${Math.round(Math.sqrt(q.n))} away are unusual. Which of the following statements is the best conclusion?`,
        solution: [{ annotation: `${q.k} is ${Math.abs(q.k - q.n / 2)} away from ${q.n / 2}, which is ${kind === "convincing" ? "more" : "less"} than ${Math.round(Math.sqrt(q.n))}, so this result is ${kind === "convincing" ? "unusual" : "ordinary"} for a fair coin.` }],
        hints: ["Compare how far the result is from 50% with how far a fair coin usually strays."]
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
            { why: "reversed", tag: "conditional_wrong_denominator", trace: "Divided by the number of seniors instead of the number of athletes." },
            { why: "joint", tag: "conditional_wrong_denominator", trace: "Divided by all of the students.", recipe: "wrong-base" },
            { why: "rate", tag: "conditional_wrong_denominator", trace: "Found the probability that a student plays a sport.", recipe: "wrong-side" },
            { why: "share", tag: "wrong_target_quantity", trace: "Found the probability that a student is a senior.", recipe: "read-input" },
            { why: "seniorsAthletes", tag: "conditional_wrong_denominator", trace: "Divided the seniors who play by the juniors who play.", recipe: "inverted" }
          ],
          stem: `A school has ${q.S} seniors and ${q.J} juniors. Of the seniors, ${q.a} play a sport, and of the juniors, ${q.b} play a sport. A student who plays a sport is chosen at random. What is the probability that the student is a senior?`,
          solution: [
            { latex: `${q.a} + ${q.b} = ${q.a + q.b}`, annotation: "Only students who play a sport can be chosen, so they are the whole group." },
            { latex: `\\frac{${q.a}}{${q.a + q.b}} = ${tex(key)}`, annotation: "Seniors who play a sport, out of everyone who plays a sport." }
          ],
          hints: ["With 'given that' the denominator shrinks to the group you are told about."]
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
            { why: "other", tag: "with_vs_without_replacement", trace: `Used the rule for drawing ${q.repl ? "without" : "with"} replacement.` },
            { why: "one", tag: "answered_intermediate_value", trace: "Found the probability of the first draw only.", recipe: "stop-early" },
            { why: "mixed", tag: "with_vs_without_replacement", trace: "Reduced the numerator but not the denominator.", recipe: "wrong-base" },
            { why: "added", tag: "with_vs_without_replacement", trace: "Added the two probabilities instead of multiplying them.", recipe: "wrong-operation" },
            { why: "blue", tag: "wrong_target_quantity", trace: "Found the probability that both marbles are blue.", recipe: "read-input" }
          ],
          stem: `A bag contains ${q.r} red marbles and ${q.n - q.r} blue marbles. Two marbles are drawn at random, ${q.repl ? "with replacement: the first marble is put back before the second is drawn" : "without replacement: the first marble is not put back"}. What is the probability that both marbles are red?`,
          solution: q.repl
            ? [{ latex: `\\frac{${q.r}}{${q.n}} \\cdot \\frac{${q.r}}{${q.n}} = ${tex(key)}`, annotation: "The bag is the same for both draws, so the probabilities are equal; multiply." }]
            : [{ latex: `\\frac{${q.r}}{${q.n}} \\cdot \\frac{${q.r - 1}}{${q.n - 1}} = ${tex(key)}`, annotation: "After a red marble is removed, both the number of red marbles and the total go down by one; multiply." }],
          hints: ["Does the bag change between the two draws?"]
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
            { why: "sum", tag: "conditional_wrong_denominator", trace: "Added the two probabilities without subtracting the overlap.", recipe: "missing-term" },
            { why: "prod", tag: "answered_intermediate_value", trace: "Found the probability that both events happen.", recipe: "stop-early" },
            { why: "neither", tag: "wrong_target_quantity", trace: "Found the probability that neither event happens.", recipe: "wrong-side" },
            { why: "oneMinus", tag: "conditional_wrong_denominator", trace: "Subtracted the probability of both events from 1.", recipe: "wrong-base" },
            { why: "pA", tag: "wrong_target_quantity", trace: "Reported the probability of $A$ only.", recipe: "read-input" },
            { why: "pB", tag: "wrong_target_quantity", trace: "Reported the probability of $B$ only.", recipe: "missing-term" }
          ],
          stem: `Events $A$ and $B$ are independent. The probability of $A$ is $${tex(Rational.of(q.a, 10))}$ and the probability of $B$ is $${tex(Rational.of(q.b, 10))}$. What is the probability that at least one of $A$ and $B$ occurs?`,
          solution: [
            { latex: `P(A \\text{ and } B) = ${tex(Rational.of(q.a, 10))} \\cdot ${tex(Rational.of(q.b, 10))} = ${tex(Rational.of(q.a * q.b, 100))}`, annotation: "For independent events, multiply." },
            { latex: `${tex(Rational.of(q.a, 10))} + ${tex(Rational.of(q.b, 10))} - ${tex(Rational.of(q.a * q.b, 100))} = ${tex(keyR)}`, annotation: "Add, then subtract the overlap that was counted twice." }
          ],
          hints: ["P(A or B) = P(A) + P(B) − P(A and B)."]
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
          { why: "neither", tag: "conditional_wrong_denominator", trace: "Reported the number who take at least one language.", recipe: "wrong-side" },
          { why: "noOverlap", tag: "conditional_wrong_denominator", trace: "Did not add back the students counted twice.", recipe: "missing-term" },
          { why: "minus", tag: "conditional_wrong_denominator", trace: "Subtracted the overlap as well.", recipe: "sign-slip" },
          { why: "onlyEither", tag: "wrong_target_quantity", trace: "Reported the number who take both.", recipe: "read-input" },
          { why: "notFrench", tag: "conditional_wrong_denominator", trace: "Subtracted only the French students.", recipe: "missing-term" },
          { why: "notSpanish", tag: "conditional_wrong_denominator", trace: "Subtracted only the Spanish students.", recipe: "wrong-base" }
        ],
        stem: `Of ${q.T} students, ${q.F} take French, ${q.S} take Spanish, and ${q.B} take both French and Spanish. How many of the ${q.T} students take neither language?`,
        solution: [
          { latex: `${q.F} + ${q.S} - ${q.B} = ${either}`, annotation: "Add the two groups and subtract the students counted twice." },
          { latex: `${q.T} - ${either} = ${key}`, annotation: "Everyone else takes neither." }
        ],
        hints: ["Students taking both are counted in each group."]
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
          specs: told([
            { why: "noNone", tag: "order_matters_confusion", trace: `Left out the choice of having no ${O.part}.`, recipe: "missing-term" },
            { why: "oneNone", tag: "order_matters_confusion", trace: `Counted having no ${O.part} as only one extra result overall.`, recipe: "off-by-one" },
            { why: "added", tag: "order_matters_confusion", trace: "Added the choices instead of multiplying them.", recipe: "wrong-operation" },
            { why: "halfAdded", tag: "order_matters_confusion", trace: "Multiplied two of the choices and added the third.", recipe: "rule-almost-right" },
            { why: "doubled", tag: "order_matters_confusion", trace: `Doubled the count for having a ${O.part} or not, but having no ${O.part} is just one more choice.`, recipe: "wrong-base" },
            { why: "noneTwice", tag: "order_matters_confusion", trace: `Counted having no ${O.part} twice.`, recipe: "overgeneralize" },
            { why: "allNone", tag: "order_matters_confusion", trace: `Allowed "none" for every part, but only the ${O.part} is optional.`, recipe: "read-input" }
          ]),
          stem: O.stem(q.a, q.b, q.c),
          solution: [
            { latex: `${q.c} + 1 = ${q.c + 1}`, annotation: `Having no ${O.part} is also a choice, so the last part has one more choice.` },
            { latex: `${q.a} \\cdot ${q.b} \\cdot ${q.c + 1} = ${key}`, annotation: "Multiply the number of choices for each part." }
          ],
          hints: ["Multiply the number of choices for each part.", `How many choices are there for the ${O.part}, counting having none?`]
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
            { why: "plain", tag: "answered_intermediate_value", trace: "Averaged the three prize amounts without using the probabilities.", recipe: "wrong-operation" },
            { why: "noLoss", tag: "order_matters_confusion", trace: "Left out the outcome with the loss.", recipe: "missing-term" },
            { why: "sumVals", tag: "order_matters_confusion", trace: "Added the three amounts.", recipe: "wrong-base" },
            { why: "noWeights", tag: "answered_intermediate_value", trace: "Added the probabilities.", recipe: "read-input" },
            { why: "maxPrize", tag: "wrong_target_quantity", trace: "Reported the largest prize.", recipe: "stop-early" },
            { why: "noSign", tag: "order_matters_confusion", trace: "Treated the loss as a win.", recipe: "sign-slip" },
            { why: "lossOnly", tag: "order_matters_confusion", trace: "Found only the loss term.", recipe: "missing-term" },
            { why: "perOutcome", tag: "answered_intermediate_value", trace: "Divided the expected value by the number of outcomes.", recipe: "scale-unit" }
          ],
          stem: `In a game, a player wins ${money(q.v1)} with probability ${q.p1 / 100}, wins ${money(q.v2)} with probability ${q.p2 / 100}, and ${q.v3 < 0 ? `loses ${money(-q.v3)}` : `wins ${money(q.v3)}`} with probability ${q.p3 / 100}. What is the expected value, in dollars, of one play of the game?`,
          solution: [{ latex: `${q.p1 / 100}(${q.v1}) + ${q.p2 / 100}(${q.v2}) + ${q.p3 / 100}(${q.v3}) = ${key}`, annotation: "Multiply each amount by its probability and add." }],
          hints: ["A loss counts as a negative amount."]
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
            { why: "comb", tag: "order_matters_confusion", trace: "Counted groups and ignored which person holds which office." },
            { why: "pow", tag: "order_matters_confusion", trace: "Allowed the same person to hold more than one office.", recipe: "overgeneralize" },
            { why: "prod", tag: "order_matters_confusion", trace: "Multiplied the number of members by the number of offices.", recipe: "wrong-base" },
            { why: "kfact", tag: "order_matters_confusion", trace: "Doubled the number of arrangements.", recipe: "wrong-operation" },
          { why: "n", tag: "wrong_target_quantity", trace: "Reported the number of members.", recipe: "read-input" },
          { why: "plus", tag: "order_matters_confusion", trace: "Filled one extra office.", recipe: "off-by-one" }
          ],
          stem: `A club has ${q.n} members. In how many different ways can ${role} be selected from the members of the club, if no member can hold more than one office?`,
          solution: [{ latex: Array.from({ length: q.k }, (_, i) => String(q.n - i)).join(" \\cdot ") + ` = ${key}`, annotation: "Each office is filled in turn, and there is one fewer member to choose from each time." }],
          hints: ["Because the offices are different, the order of selection matters."]
        });
      }, { n: 8, k: 3 });
    }
    return attempt(() => ({ n: rng.int(6, 12), k: rng.int(2, 4) }), (q) => {
      const key = choose(q.n, q.k);
      if (key > 600) return null;
      return numDraft({
        variant: "choose", level: 4, steps: 2, closer: "howmany", key, params: q, errs: s5Comb,
        specs: [
          { why: "perm", tag: "order_matters_confusion", trace: "Counted ordered selections, so each committee was counted several times." },
          { why: "pow", tag: "order_matters_confusion", trace: "Allowed repeats and counted order.", recipe: "overgeneralize" },
          { why: "prod", tag: "order_matters_confusion", trace: "Multiplied the number of members by the committee size.", recipe: "wrong-base" },
          { why: "half", tag: "order_matters_confusion", trace: "Divided by 4 instead of by the factorial of the committee size.", recipe: "wrong-operation" },
          { why: "dbl", tag: "order_matters_confusion", trace: "Counted each committee twice.", recipe: "scale-unit" },
          { why: "next", tag: "order_matters_confusion", trace: "Chose one more member than the committee needs.", recipe: "off-by-one" },
          { why: "k", tag: "wrong_target_quantity", trace: "Reported the size of the committee.", recipe: "read-input" },
          { why: "nMinusK", tag: "wrong_target_quantity", trace: "Reported the number of members left out.", recipe: "stop-early" }
        ],
        stem: `A club has ${q.n} members. How many different committees of ${q.k} members can be formed from the club?`,
        solution: [{ latex: `\\binom{${q.n}}{${q.k}} = ${key}`, annotation: "The order in which members are chosen does not matter, so divide the ordered count by the number of ways to order the committee." }],
        hints: ["Is a committee of Ana and Ben different from a committee of Ben and Ana?"]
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
