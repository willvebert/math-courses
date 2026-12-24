/** Unit 0 generators: test craft (attempt plan, back-solving, word set-ups, calculator decisions). */
import { Rational } from "@vdm/math-kernel";
import { config } from "../config.ts";
import { decKey, enough, enoughRecipes, faded, metaOf, numKey, sample, scaffold, textKey, tracesMatch, wrongsOf, type Draft, type SkillGen, type ValText } from "./kit.ts";
import { sumTex } from "./util.ts";

const TABLE = (config.scoring as NonNullable<typeof config.scoring>).rawToScaleDefault;
/** Smallest raw score whose default scale score reaches `scale`. */
const rawFor = (scale: number): number => {
  for (let r = 0; r <= 41; r++) if ((TABLE[String(r)] as number) >= scale) return r;
  return 41;
};
const ceilDiv = (r: Rational): number => Number((r.n + r.d - 1n) / r.d);
const floorDiv = (r: Rational): number => Number(r.n / r.d);
const money = (n: number): string => `\\$${n}`;

/* ---------- U0.S1 · target score, attempt plan & triage ---------- */

const attemptCount = (r: number, a100: number): Rational => Rational.of(r).sub(Rational.of(41, 4)).div(Rational.of(a100, 100).sub(Rational.of(1, 4)));
const s1Plan = {
  attempts: (q: any) => ceilDiv(attemptCount(q.r, q.a100)),
  noCredit: (q: any) => 41 - ceilDiv(Rational.of(q.r).div(Rational.of(q.a100, 100))),
  perfect: (q: any) => 41 - q.r,
  floor: (q: any) => 41 - floorDiv(attemptCount(q.r, q.a100)),
  scaleAsRaw: (q: any) => 41 - q.scale,
  guessOnly: (q: any) => 41 - ceilDiv(Rational.of(q.r).sub(Rational.of(41, 4)).div(Rational.of(q.a100, 100)))
};
const PACE = { 15: 12, 30: 30, 40: 43 } as const;
const s1Pace = {
  raw: (q: any) => q.X,
  otherCheckpoint: (q: any) => q.X - (q.c === 40 ? PACE[30] : PACE[40]),
  reversed: (q: any) => q.t - q.X,
  added: (q: any) => q.X + q.t
};

export const u0s1: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      return sample<Draft>(() => {
        const scale = rng.int(18, 32);
        const r = rawFor(scale);
        const a100 = rng.pick([75, 80, 85, 90]);
        const k = ceilDiv(attemptCount(r, a100));
        if (k < 10 || k > 40) return null;
        const q = { scale, r, a100, k, guess: 41 - k};
        const choices = { key: numKey(41 - k), wrong: wrongsOf(q, s1Plan, [
          { why: "attempts", tag: "wrong_target_quantity", trace: "Reported how many to attempt, not how many to guess." },
          { why: "noCredit", tag: "blank_left_no_penalty", trace: "Ignored the credit a guess earns, so planned too few guesses." },
          { why: "perfect", tag: "answered_intermediate_value", trace: "Assumed every attempted answer is correct.", recipe: "read-input" },
          { why: "floor", tag: "answered_intermediate_value", trace: "Rounded the attempt count down instead of up.", recipe: "off-by-one" },
          { why: "scaleAsRaw", tag: "answered_intermediate_value", trace: "Treated the target scale score as the number of correct answers needed.", recipe: "scale-unit" },
          { why: "guessOnly", tag: "blank_left_no_penalty", trace: "Forgot that each attempted question replaces a guess worth 1 in 4, so divided by the accuracy alone.", recipe: "missing-term" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        return {
          stem: `Priya wants a scale score of at least ${scale} on the ACT Math test, which has 41 scored questions. That takes ${r} correct answers. She expects to answer ${a100}% of the questions she attempts correctly and to guess on the rest, and a blind guess is right 1 time in 4. How many questions should she plan to guess on?`,
          variant: "plan", level: 4, steps: 3, closer: "howmany", mode: "numeric", modeling: true, answer: String(41 - k), choices,
          solution: [
            { latex: `0.${a100}k + 0.25(41 - k) \\ge ${r}`, annotation: "Correct answers come from attempted questions and from lucky guesses." },
            { latex: `k \\ge ${attemptCount(r, a100).n}/${attemptCount(r, a100).d}`, annotation: `Round up: attempt ${k}.` },
            { latex: `41 - ${k} = ${41 - k}`, annotation: "Guess on the rest." }
          ],
          hints: ["Count the expected correct answers from both the attempted and the guessed questions."], params: { variant: "plan", ...q }
        };
      }, () => {
        const q = { scale: 24, r: rawFor(24), a100: 85, k: ceilDiv(attemptCount(rawFor(24), 85)), guess: 41 - ceilDiv(attemptCount(rawFor(24), 85))};
        return { stem: `Priya wants a scale score of at least 24 on the ACT Math test, which has 41 scored questions. That takes ${q.r} correct answers. She expects to answer 85% of the questions she attempts correctly and to guess on the rest, and a blind guess is right 1 time in 4. How many questions should she plan to guess on?`,
          variant: "plan", level: 4, steps: 3, closer: "howmany", mode: "numeric", answer: String(q.guess),
          choices: { key: numKey(q.guess), wrong: wrongsOf(q, s1Plan, [{ why: "attempts", tag: "wrong_target_quantity", trace: "attempts" }, { why: "noCredit", tag: "blank_left_no_penalty", trace: "no credit" }, { why: "perfect", tag: "answered_intermediate_value", trace: "perfect", recipe: "read-input" }]) },
          solution: [{ annotation: "Solve for the attempt count, round up, subtract from 41." }], hints: [], params: { variant: "plan", ...q } };
      });
    }
    return sample<Draft>(() => {
      const c = rng.pick([15, 30, 40] as const);
      const t = PACE[c];
      const X = t + rng.int(2, 9);
      const q = { c, t, X};
      const choices = { key: numKey(X - t), wrong: wrongsOf(q, s1Pace, [
        { why: "raw", tag: "answered_intermediate_value", trace: "Reported the clock reading instead of the gap." },
        { why: "otherCheckpoint", tag: "wrong_target_quantity", trace: "Compared against a different checkpoint's target.", recipe: "wrong-base" },
        { why: "reversed", tag: "less_than_order_reversed", trace: "Subtracted in the wrong order." },
        { why: "added", tag: "time_sink_early_question", trace: "Added the two times.", recipe: "wrong-operation" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      return {
        stem: `The pace plan for the 50-minute ACT Math test says to reach question ${c} by minute ${t}. Jon reaches question ${c} at minute ${X}. By how many minutes is Jon behind the pace plan?`,
        variant: "pace", level: 1, steps: 1, closer: "howmany", mode: "numeric", answer: String(X - t), choices,
        solution: [{ latex: `${X} - ${t} = ${X - t}`, annotation: "Subtract the planned time from the actual time." }],
        hints: ["Behind pace means the clock reads more than the plan."], params: { variant: "pace", ...q }
      };
    }, () => {
      const q = { c: 15, t: 12, X: 15};
      return { stem: "The pace plan for the 50-minute ACT Math test says to reach question 15 by minute 12. Jon reaches question 15 at minute 15. By how many minutes is Jon behind the pace plan?", variant: "pace", level: 1, steps: 1, closer: "howmany", mode: "numeric", answer: "3",
        choices: { key: numKey(3), wrong: wrongsOf(q, s1Pace, [{ why: "raw", tag: "answered_intermediate_value", trace: "raw" }, { why: "reversed", tag: "less_than_order_reversed", trace: "reversed" }, { why: "added", tag: "time_sink_early_question", trace: "added", recipe: "wrong-operation" }]) },
        solution: [{ annotation: "15 - 12 = 3." }], hints: [], params: { variant: "pace", ...q } };
    });
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const key = Number(p.choices?.find((c) => c.isCorrect)?.latex);
    if (m.variant === "pace") return PACE[q.c as 15 | 30 | 40] === q.t && key === q.X - q.t && tracesMatch(p, s1Pace);
    // Independent: the smallest k whose expected score reaches r (integer arithmetic scaled by 400).
    const good = (k: number) => 4 * q.a100 * k + 100 * (41 - k) >= 400 * q.r;
    let k = 0;
    while (k <= 41 && !good(k)) k++;
    return k === q.k && key === 41 - k && (TABLE[String(q.r)] as number) >= q.scale && tracesMatch(p, s1Plan);
  }
};

/* ---------- U0.S2 · back-solving & picking numbers ---------- */

const imul = (r: Rational): Rational | null => (r.d === 1n ? r : null);
const s2Solve = {
  sign: (q: any) => imul(Rational.of(q.d + q.b, q.a - q.c)),
  reversed: (q: any) => imul(Rational.of(q.b - q.d, q.a - q.c)),
  noDivide: (q: any) => q.d - q.b,
  addCoef: (q: any) => imul(Rational.of(q.d - q.b, q.a + q.c)),
  oneSide: (q: any) => imul(Rational.of(q.d, q.a - q.c)),
  ignoreC: (q: any) => imul(Rational.of(q.d - q.b, q.a))
};
const polyText = (c: number, v: string, k: number): string => {
  const head = c === 0 ? "" : c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`;
  if (!head) return String(k);
  return k === 0 ? head : `${head} ${k < 0 ? "-" : "+"} ${Math.abs(k)}`;
};
const TEMPLATES = {
  diff: { name: "(v + a)^2 - (v - a)^2", f: (a: number, x: number) => (x + a) ** 2 - (x - a) ** 2 },
  mixed: { name: "(v + a)(v - a) - (v - a)^2", f: (a: number, x: number) => (x + a) * (x - a) - (x - a) ** 2 }
} as const;
const s2Pick = {
  zero: () => "0",
  signDropped: (q: any) => (q.tpl === "diff" ? polyText(0, q.v, 2 * q.a * q.a) : polyText(-2 * q.a, q.v, 0)),
  half: (q: any) => (q.tpl === "diff" ? polyText(2 * q.a, q.v, 0) : polyText(2 * q.a, q.v, 0) === polyText(2 * q.a, q.v, -2 * q.a * q.a) ? "0" : polyText(2 * q.a, q.v, 0)),
  sum: (q: any) => (q.tpl === "diff" ? `2${q.v}^2 + ${2 * q.a * q.a}` : polyText(2 * q.a, q.v, 2 * q.a * q.a))
};

export const u0s2: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      return sample<Draft>(() => {
        const x = rng.int(-6, 12);
        const a = rng.int(3, 9);
        const c = rng.int(1, a - 1);
        const b = rng.int(-9, 9);
        const d = (a - c) * x + b;
        const q = { x, a, b, c, d};
        const choices = { key: numKey(x), wrong: wrongsOf(q, s2Solve, [
          { why: "sign", tag: "distribute_negative_dropped", trace: "Added the constant on the left instead of subtracting it." },
          { why: "reversed", tag: "less_than_order_reversed", trace: "Subtracted the constants in the wrong order." },
          { why: "noDivide", tag: "answered_intermediate_value", trace: "Stopped before dividing by the coefficient." },
          { why: "addCoef", tag: "distribute_negative_dropped", trace: "Added the x-coefficients instead of subtracting them.", recipe: "wrong-operation" },
          { why: "oneSide", tag: "answered_intermediate_value", trace: "Ignored the constant on the left side.", recipe: "missing-term" },
          { why: "ignoreC", tag: "wrong_target_quantity", trace: "Left the x term on the right side out of the equation.", recipe: "read-input" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        return {
          stem: `Which of the following values of $x$ satisfies the equation $${polyText(a, "x", b)} = ${polyText(c, "x", d)}$?`,
          variant: "backsolve", level: 2, steps: 2, closer: "which", mode: "numeric", answer: String(x), choices,
          solution: [{ latex: `${sumTex([[a - c, "x"]])} = ${d - b}`, annotation: "Collect the x terms and constants." }, { ...(a - c === 1 ? {} : { latex: `x = ${x}` }), annotation: "Or back-solve: put a middle choice in and see which side is larger." }],
          hints: ["Start with a middle choice, not the first one."], params: { variant: "backsolve", ...q }
        };
      }, () => {
        const q = { x: 4, a: 5, b: -3, c: 2, d: 9};
        return { stem: "Which of the following values of $x$ satisfies the equation $5x - 3 = 2x + 9$?", variant: "backsolve", level: 2, steps: 2, closer: "which", mode: "numeric", answer: "4",
          choices: { key: numKey(4), wrong: wrongsOf(q, s2Solve, [{ why: "noDivide", tag: "answered_intermediate_value", trace: "stop" }, { why: "sign", tag: "distribute_negative_dropped", trace: "sign" }, { why: "addCoef", tag: "distribute_negative_dropped", trace: "coef", recipe: "wrong-operation" }, { why: "reversed", tag: "less_than_order_reversed", trace: "rev" }]) },
          solution: [{ annotation: "3x = 12." }], hints: [], params: { variant: "backsolve", ...q } };
      });
    }
    const tpl = rng.pick(["diff", "mixed"] as const);
    const a = rng.int(2, 9);
    const v = rng.pick(["x", "n", "t", "p"]);
    const q = { tpl, a, v };
    const f = TEMPLATES[tpl].f;
    const c = f(a, 1) - f(a, 0);
    const k = f(a, 0);
    const key = polyText(c, v, k);
    const shown = `(${v} + ${a})^2 - (${v} - ${a})^2`;
    const shown2 = `(${v} + ${a})(${v} - ${a}) - (${v} - ${a})^2`;
    return {
      stem: `For all values of $${v}$, which of the following expressions is equivalent to $${tpl === "diff" ? shown : shown2}$?`,
      variant: `pick-${tpl}`, level: 3, steps: 2, closer: "which", mode: "expression", answer: key,
      choices: { key: textKey("latex", key), wrong: wrongsOf(q, s2Pick, [
        { why: "zero", tag: "freshman_square", trace: "Squared each term separately, so the expansions cancel to 0." },
        { why: "signDropped", tag: "distribute_negative_dropped", trace: "Left the subtraction undistributed." },
        { why: "half", tag: "freshman_square", trace: "Kept only the cross term." },
        { why: "sum", tag: "distribute_negative_dropped", trace: "Added the second expansion instead of subtracting it.", recipe: "wrong-operation" }
      ]) },
      solution: [{ annotation: `Pick ${v} = 2: the original equals ${f(a, 2)}.` }, { latex: key, annotation: "Only this choice also gives that value; check a second value to be sure." }],
      hints: ["Use 2, 3 or 5. Zero and one make different expressions look equal."], params: { variant: `pick-${tpl}`, ...q }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const keyText = p.choices?.find((c) => c.isCorrect)?.latex as string;
    if (m.variant === "backsolve") {
      const key = Number(keyText);
      return q.a * key + q.b === q.c * key + q.d && tracesMatch(p, s2Solve);
    }
    const f = TEMPLATES[q.tpl as keyof typeof TEMPLATES].f;
    // Independent: the original is linear in the variable, so three probes fix it; the key must match all of them.
    const c = f(q.a, 3) - f(q.a, 2);
    const k = f(q.a, 2) - 2 * c;
    return f(q.a, 5) === 5 * c + k && f(q.a, -4) === -4 * c + k && keyText.replace(/\s/g, "") === polyText(c, q.v, k).replace(/\s/g, "") && tracesMatch(p, s2Pick);
  }
};

/* ---------- U0.S3 · Ask · Pull · Build · Check (word set-ups; scaffold + faded) ---------- */

const TARGETS = {
  a: (q: any) => q.x,
  given: (q: any) => q.c,
  scaled: (q: any) => q.m * q.x,
  added: (q: any) => q.c + q.m,
  twice: (q: any) => q.m * q.m * q.c,
  constAgain: (q: any) => q.m * q.c + q.b,
  varOnly: (q: any) => q.m * q.a * q.x + q.b
};
const s3Younger = {
  reversed: (q: any) => `${q.k} - ${q.m}${q.v}`,
  inside: (q: any) => `${q.m}(${q.v} - ${q.k})`,
  older: (q: any) => `${q.m}${q.v} + ${q.k}`,
  wrongFactor: (q: any) => `${q.v} - ${q.m * q.k}`
};
const s3Fee = {
  swapped: (q: any) => `${q.r} + ${q.F}${q.v}`,
  combined: (q: any) => `(${q.F} + ${q.r})${q.v}`,
  allAdded: (q: any) => `${q.F} + ${q.r} + ${q.v}`,
  product: (q: any) => `${q.F}${q.r}${q.v}`
};
const NAMES = ["Maya", "Jonas", "Priya", "Daniel", "Lena", "Omar", "Tessa", "Caleb"];

export const u0s3: SkillGen = {
  make(rng) {
    const which = rng.int(0, 2);
    if (which === 0) {
      const [n1, n2] = rng.shuffle(NAMES);
      const m = rng.int(2, 4);
      const k = rng.int(2, 9);
      const v = rng.pick(["s", "n", "a"]);
      const q = { m, k, v };
      const key = `${m}${v} - ${k}`;
      const steps = [{ annotation: `"${m} times" means multiply ${v} by ${m}.` }, { latex: `${m}${v}`, annotation: `Start from ${n2}'s amount, then apply "${k} less than".` }, { latex: key, annotation: `"${k} less than" means subtract ${k} from that amount, in that order.` }];
      return {
        stem: `${n1} has ${k} fewer baseball cards than ${m} times the number ${n2} has. Let $${v}$ be the number of cards ${n2} has. Which of the following expressions represents the number of cards ${n1} has?`,
        variant: "less", level: 2, steps: 2, closer: "which", mode: "expression", modeling: true, answer: key,
        choices: { key: textKey("latex", key), wrong: wrongsOf(q, s3Younger, [
          { why: "reversed", tag: "less_than_order_reversed", trace: "Wrote the numbers in the order they are read." },
          { why: "inside", tag: "less_than_order_reversed", trace: "Applied 'fewer' before multiplying.", recipe: "rule-almost-right" },
          { why: "older", tag: "wrong_target_quantity", trace: "Read 'fewer' as 'more'.", recipe: "sign-slip" },
          { why: "wrongFactor", tag: "fixed_vs_rate_swapped", trace: "Multiplied the amount subtracted instead of the quantity.", recipe: "wrong-operation" }
        ]) },
        solution: steps, fadedSteps: faded(steps),
        hints: ["\"A less than B\" means B - A."],
        wordScaffold: scaffold({
          target: `the number of cards ${n1} has`, units: "cards",
          clues: [{ text: `${k} fewer than`, role: "subtract", math: `- ${k}` }, { text: `${m} times the number ${n2} has`, role: "multiply", math: `${m}${v}` }],
          variable: { good: `$${v}$ = number of cards ${n2} has`, bad: `$${v}$ = number of cards ${n1} has` },
          anchor: { prompt: `If ${n2} has 10 cards, how many does ${n1} have?`, answer: String(m * 10 - k) },
          translation: [{ english: `${m} times ${n2}'s cards`, math: `${m}${v}` }, { english: `${k} fewer than that`, math: `${m}${v}-${k}` }],
          model: { canonical: key.replace(/\s/g, ""), latex: key }, sanity: { q: "Is the answer smaller than the multiplied amount?", a: "yes" }
        }),
        params: { variant: "less", n1, n2, ...q }
      };
    }
    if (which === 1) {
      const F = rng.pick([15, 20, 25, 30, 40, 45]);
      const r = rng.pick([4, 5, 6, 8, 9, 12]);
      const v = rng.pick(["v", "h", "n"]);
      const noun = rng.pick([["gym", "visit", "visits"], ["tutoring center", "session", "sessions"], ["print shop", "hour of use", "hours of use"]] as const);
      const q = { F, r, v };
      const key = `${F} + ${r}${v}`;
      const wrong = wrongsOf(q, s3Fee, [
        { why: "swapped", tag: "fixed_vs_rate_swapped", trace: "Put the one-time fee with the variable and the rate alone." },
        { why: "combined", tag: "fixed_vs_rate_swapped", trace: "Added the fee into the rate, so the fee repeats each time.", recipe: "missing-term" },
        { why: "allAdded", tag: "setup_only_solved_anyway", trace: "Added every number in the story.", recipe: "read-input" },
        { why: "product", tag: "unit_mismatch_in_setup", trace: "Multiplied every number in the story.", recipe: "rule-almost-right" }
      ]);
      const steps = [{ annotation: "The one-time fee does not repeat, so it has no variable." }, { latex: `${r}${v}`, annotation: "The per-use amount multiplies the variable." }, { latex: key, annotation: "Add the two parts." }];
      return {
        stem: `A ${noun[0]} charges a one-time membership fee of ${money(F)} plus ${money(r)} for each ${noun[1]}. Let $${v}$ be the number of ${noun[2]} a member uses. Without solving anything, which of the following expressions gives the member's total cost, in dollars?`,
        variant: "fee", level: 2, steps: 2, closer: "which", mode: "expression", modeling: true, answer: key,
        choices: { key: textKey("latex", key), wrong }, solution: steps, fadedSteps: faded(steps),
        hints: ["Split the story into the part that happens once and the part that repeats."],
        wordScaffold: scaffold({
          target: "the total cost", units: "dollars",
          clues: [{ text: `one-time fee of ${money(F)}`, role: "start (once)", math: String(F) }, { text: `${money(r)} for each ${noun[1]}`, role: "rate (repeats)", math: `${r}${v}` }],
          variable: { good: `$${v}$ = number of ${noun[2]}`, bad: `$${v}$ = total cost` },
          anchor: { prompt: `What would 2 ${noun[2]} cost?`, answer: String(F + 2 * r) },
          translation: [{ english: "one-time fee", math: String(F) }, { english: `plus ${r} per ${noun[1]}`, math: `+${r}${v}` }],
          model: { canonical: key.replace(/\s/g, ""), latex: key }, sanity: { q: "With zero uses, does the cost equal the fee?", a: "yes" }
        }),
        params: { variant: "fee", ...q }
      };
    }
    return sample<Draft>(() => {
      const a = rng.pick([2, 3, 4, 5]);
      const x = rng.int(2, 9);
      const b = rng.int(-4, 7);
      if (b === 0) return null;
      const c = a * x + b;
      const m = rng.pick([2, 3, 4]);
      const q = { a, b, c, x, m};
      const choices = { key: numKey(m * c), wrong: wrongsOf(q, TARGETS, [
        { why: "a", tag: "wrong_target_quantity", trace: "Reported x, the value the equation solves for." },
        { why: "given", tag: "answered_intermediate_value", trace: "Reported the value given for the original expression.", recipe: "read-input" },
        { why: "scaled", tag: "wrong_target_quantity", trace: "Multiplied x by the factor instead of the whole expression.", recipe: "wrong-base" },
        { why: "added", tag: "answered_intermediate_value", trace: "Added the factor instead of multiplying.", recipe: "wrong-operation" },
        { why: "twice", tag: "answered_intermediate_value", trace: "Applied the factor twice.", recipe: "not-powered" },
        { why: "constAgain", tag: "distribute_negative_dropped", trace: "Scaled the whole value, then added the constant term again.", recipe: "missing-term" },
        { why: "varOnly", tag: "distribute_negative_dropped", trace: "Scaled only the variable term and left the constant alone.", recipe: "rule-almost-right" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      const shown = polyText(m * a, "x", m * b);
      return {
        stem: `If $${polyText(a, "x", b)} = ${c}$, what is the value of $${shown}$?`,
        variant: "target", level: 2, steps: 1, closer: "value", mode: "numeric", answer: String(m * c), choices,
        solution: [{ latex: `${shown} = ${m}(${polyText(a, "x", b)}) = ${m}(${c}) = ${m * c}`, annotation: "The asked expression is a multiple of the given one. No need to find x." }],
        hints: ["Compare the two expressions before you solve for x."], params: { variant: "target", ...q }
      };
    }, () => {
      const q = { a: 3, b: 1, c: 22, x: 7, m: 2};
      return { stem: "If $3x + 1 = 22$, what is the value of $6x + 2$?", variant: "target", level: 2, steps: 1, closer: "value", mode: "numeric", answer: "44",
        choices: { key: numKey(44), wrong: wrongsOf(q, TARGETS, [{ why: "a", tag: "wrong_target_quantity", trace: "x" }, { why: "given", tag: "answered_intermediate_value", trace: "given", recipe: "read-input" }, { why: "added", tag: "answered_intermediate_value", trace: "added", recipe: "wrong-operation" }]) },
        solution: [{ annotation: "6x + 2 = 2(3x + 1) = 44." }], hints: [], params: { variant: "target", ...q } };
    });
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const keyText = p.choices?.find((c) => c.isCorrect)?.latex as string;
    if (m.variant === "target") {
      const x = (q.c - q.b) / q.a;
      return Number.isInteger(x) && Number(keyText) === q.m * q.a * x + q.m * q.b && tracesMatch(p, TARGETS);
    }
    if (m.variant === "less") {
      // Independent: evaluate the key as "m times s minus k" at a test value.
      return keyText.replace(/\s/g, "") === `${q.m}${q.v}-${q.k}` && tracesMatch(p, s3Younger);
    }
    return keyText.replace(/\s/g, "") === `${q.F}+${q.r}${q.v}` && tracesMatch(p, s3Fee);
  }
};

/* ---------- U0.S4 · calculator set-up & decision ---------- */

const FNS = { sec: { base: "cos", def: (t: number) => 1 / Math.cos(t) }, csc: { base: "sin", def: (t: number) => 1 / Math.sin(t) }, cot: { base: "tan", def: (t: number) => Math.cos(t) / Math.sin(t) } } as const;
const OTHER_RECIP = { sec: "sin", csc: "cos", cot: "sin" } as const;
const deg = (t: number) => `${t}^\\circ`;
const s4Fn = {
  name: (q: any) => `\\${q.fn} ${deg(q.t)}`,
  otherRecip: (q: any) => `\\frac{1}{\\${OTHER_RECIP[q.fn as keyof typeof OTHER_RECIP]} ${deg(q.t)}}`,
  inverse: (q: any) => `\\${FNS[q.fn as keyof typeof FNS].base}^{-1} ${deg(q.t)}`,
  plain: (q: any) => `\\${FNS[q.fn as keyof typeof FNS].base} ${deg(q.t)}`
};
const RAD = (t: number) => (t * Math.PI) / 180;
const dec3 = (v: number): ValText => ({ latex: v.toFixed(3), value: Rational.of(Math.round(v * 1000), 1000) });
const s4Mode = {
  radian: (q: any) => dec3(q.f === "sin" ? Math.sin(Math.PI / q.n) : Math.tan(Math.PI / q.n)),
  angle: (q: any) => dec3(Math.PI / q.n),
  cos: (q: any) => dec3(Math.cos(RAD(Math.PI / q.n))),
  twice: (q: any) => dec3(Math.sin(RAD(RAD(Math.PI / q.n))))
};
/** Radian-mode flavor: the student types a degree angle into a calculator left in radian mode. */
const s4Rad = {
  degValue: (q: any) => dec3(q.f === "sin" ? Math.sin(RAD(q.t)) : Math.cos(RAD(q.t))),
  signFlip: (q: any) => dec3(-(q.f === "sin" ? Math.sin(q.t) : Math.cos(q.t))),
  otherFn: (q: any) => dec3(q.f === "sin" ? Math.cos(q.t) : Math.sin(q.t)),
  absVal: (q: any) => dec3(Math.abs(q.f === "sin" ? Math.sin(q.t) : Math.cos(q.t)))
};

export const u0s4: SkillGen = {
  make(rng) {
    if (rng.int(0, 1) === 0) {
      const fn = rng.pick(["sec", "csc", "cot"] as const);
      const t = rng.pick([20, 25, 30, 35, 40, 50, 55, 65, 70]);
      const q = { fn, t };
      const key = `\\frac{1}{\\${FNS[fn].base} ${deg(t)}}`;
      const keyFixed = key;
      return {
        stem: `On the ACT calculator, the $\\${fn}$ key is turned off. The calculator is in degree mode. Which of the following entries gives the value of $\\${fn} ${deg(t)}$?`,
        variant: "disabled", level: 2, steps: 1, closer: "which", mode: "expression", answer: keyFixed,
        choices: { key: textKey("latex", keyFixed), wrong: wrongsOf(q, s4Fn, [
          { why: "name", tag: "disabled_function_assumed", trace: "Typed the switched-off function by name." },
          { why: "otherRecip", tag: "sohcahtoa_wrong_side", trace: "Took the reciprocal of the wrong function.", recipe: "wrong-side" },
          { why: "inverse", tag: "disabled_function_assumed", trace: "Used the inverse-function key, which finds an angle.", recipe: "rule-almost-right" },
          { why: "plain", tag: "answered_intermediate_value", trace: "Entered the base function and left out the reciprocal.", recipe: "missing-term" }
        ]) },
        solution: [{ latex: keyFixed, annotation: `$\\${fn}$ is the reciprocal of $\\${FNS[fn].base}$, and that key still works.` }],
        hints: ["secant, cosecant and cotangent are reciprocals of cosine, sine and tangent."], params: { variant: "disabled", ...q }
      };
    }
    if (rng.int(0, 3) < 3) {
      return sample<Draft>(() => {
        const f = rng.pick(["sin", "cos"] as const);
        const t = rng.pick([20, 30, 40, 45, 60, 70, 120]);
        const val = f === "sin" ? Math.sin(t) : Math.cos(t);
        const q = { f, t };
        const key = dec3(val);
        const choices = { key: decKey(key.latex, key.value), wrong: wrongsOf(q, s4Rad, [
          { why: "degValue", tag: "deg_rad_mode_mismatch", trace: "Gave the degree-mode value although the calculator is in radian mode." },
          { why: "signFlip", tag: "deg_rad_mode_mismatch", trace: "Got the sign of the radian-mode value backward.", recipe: "sign-slip" },
          { why: "otherFn", tag: "sohcahtoa_wrong_side", trace: "Read the other trig function.", recipe: "wrong-side" },
          { why: "absVal", tag: "answered_intermediate_value", trace: "Dropped the sign of the displayed value.", recipe: "missing-term" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        return {
          stem: `A student's calculator was left in radian mode. The student types $\\${f}(${t})$, meaning ${t} degrees. What value, rounded to three decimal places, does the calculator display?`,
          variant: "mode-rad", level: 2, steps: 2, closer: "what", mode: "numeric", answer: key.latex, choices,
          solution: [{ annotation: `In radian mode the input ${t} means ${t} radians, not ${t} degrees.` }, { annotation: `So the display is ${key.latex}. Check the mode before every trig problem.` }],
          hints: ["Look at the mode setting before you type an angle."], params: { variant: "mode-rad", ...q }
        };
      }, () => {
        const q = { f: "sin", t: 30 };
        const key = dec3(Math.sin(30));
        return { stem: "A student's calculator was left in radian mode. The student types $\\sin(30)$, meaning 30 degrees. What value, rounded to three decimal places, does the calculator display?", variant: "mode-rad", level: 2, steps: 2, closer: "what", mode: "numeric", answer: key.latex,
          choices: { key: decKey(key.latex, key.value), wrong: wrongsOf(q, s4Rad, [{ why: "degValue", tag: "deg_rad_mode_mismatch", trace: "deg" }, { why: "signFlip", tag: "deg_rad_mode_mismatch", trace: "sign", recipe: "sign-slip" }, { why: "otherFn", tag: "sohcahtoa_wrong_side", trace: "other", recipe: "wrong-side" }]) },
          solution: [{ annotation: "30 radians, not 30 degrees." }], hints: [], params: { variant: "mode-rad", ...q } };
      });
    }
    return sample<Draft>(() => {
      const f = rng.pick(["sin", "tan"] as const);
      const n = rng.pick([3, 4, 6]);
      const val = f === "sin" ? Math.sin(RAD(Math.PI / n)) : Math.tan(RAD(Math.PI / n));
      const q = { f, n };
      const key = dec3(val);
      const choices = { key: decKey(key.latex, key.value), wrong: wrongsOf(q, s4Mode, [
        { why: "radian", tag: "deg_rad_mode_mismatch", trace: "Gave the radian-mode value although the calculator is in degrees." },
        { why: "angle", tag: "answered_intermediate_value", trace: "Reported the angle's own value, π divided by n." },
        { why: "cos", tag: "sohcahtoa_wrong_side", trace: "Read the cosine of the tiny angle instead.", recipe: "wrong-side" },
        { why: "twice", tag: "deg_rad_mode_mismatch", trace: "Converted degrees to radians a second time.", recipe: "not-powered" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      return {
        stem: `A student types $\\${f}\\left(\\frac{\\pi}{${n}}\\right)$ into an ACT calculator that is in degree mode. What value, rounded to three decimal places, does the calculator display?`,
        variant: "mode", level: 2, steps: 2, closer: "what", mode: "numeric", answer: key.latex, choices,
        solution: [{ annotation: `In degree mode the input is read as $\\frac{\\pi}{${n}}$ degrees, a tiny angle of about ${(Math.PI / n).toFixed(2)} degrees.` }, { annotation: `So the display is ${key.latex}, not the radian value.` }],
        hints: ["The ACT calculator starts in degrees. π/6 degrees is a very small angle."], params: { variant: "mode", ...q }
      };
    }, () => {
      const q = { f: "sin", n: 6 };
      const key = dec3(Math.sin(RAD(Math.PI / 6)));
      return { stem: "A student types $\\sin\\left(\\frac{\\pi}{6}\\right)$ into an ACT calculator that is in degree mode. What value, rounded to three decimal places, does the calculator display?", variant: "mode", level: 2, steps: 2, closer: "what", mode: "numeric", answer: key.latex,
        choices: { key: decKey(key.latex, key.value), wrong: wrongsOf(q, s4Mode, [{ why: "radian", tag: "deg_rad_mode_mismatch", trace: "radian" }, { why: "angle", tag: "answered_intermediate_value", trace: "angle" }, { why: "cos", tag: "sohcahtoa_wrong_side", trace: "cos", recipe: "wrong-side" }]) },
        solution: [{ annotation: "Degree mode reads π/6 as about 0.52 degrees." }], hints: [], params: { variant: "mode", ...q } };
    });
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params as any;
    const keyText = p.choices?.find((c) => c.isCorrect)?.latex as string;
    if (m.variant === "disabled") {
      const fnDef = FNS[q.fn as keyof typeof FNS].def(RAD(q.t));
      const base = keyText.match(/\\frac\{1\}\{\\(cos|sin|tan) /)?.[1] as "cos" | "sin" | "tan" | undefined;
      if (!base) return false;
      const keyVal = 1 / Math[base](RAD(q.t));
      return Math.abs(keyVal - fnDef) < 1e-9 && tracesMatch(p, s4Fn);
    }
    if (m.variant === "mode-rad") return keyText === (q.f === "sin" ? Math.sin(q.t) : Math.cos(q.t)).toFixed(3) && tracesMatch(p, s4Rad);
    const expected = (q.f === "sin" ? Math.sin(RAD(Math.PI / q.n)) : Math.tan(RAD(Math.PI / q.n))).toFixed(3);
    return keyText === expected && tracesMatch(p, s4Mode);
  }
};
