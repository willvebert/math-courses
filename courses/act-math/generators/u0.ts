/** Unit 0 generators: test craft (attempt plan, back-solving, word set-ups, calculator decisions). */
import { Rational } from "@vdm/math-kernel";
import { config } from "../config.ts";
import { decKey, enough, enoughRecipes, faded, metaOf, numKey, redraw, scaffold, textKey, tracesMatch, wrongsOf, type Draft, type SkillGen, type ValText } from "./kit.ts";
import { at, undo } from "./util.ts";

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
      return redraw(rng, (rng) => {
        const scale = rng.int(18, 32);
        const r = rawFor(scale);
        const a100 = rng.pick([75, 80, 85, 90]);
        const k = ceilDiv(attemptCount(r, a100));
        if (k < 10 || k > 40) return null;
        const q = { scale, r, a100, k, guess: 41 - k};
        const choices = { key: numKey(41 - k), wrong: wrongsOf(q, s1Plan, [
          { why: "attempts", tag: "wrong_target_quantity", trace: "This is how many questions she should attempt. The question asks how many are left to guess on." },
          { why: "noCredit", tag: "blank_left_no_penalty", trace: "This plans as if no guess is ever right. About 1 guess in 4 earns a point." },
          { why: "perfect", tag: "answered_intermediate_value", trace: `This is $41 - ${r}$. It assumes that every question she attempts is right, but she expects only ${a100}%.`, recipe: "read-input" },
          { why: "floor", tag: "answered_intermediate_value", trace: `This rounds the number of attempts down, so the plan falls just short of ${r} correct answers.`, recipe: "off-by-one" },
          { why: "scaleAsRaw", tag: "answered_intermediate_value", trace: `This treats the scale score, ${scale}, as the number of correct answers. She needs ${r} correct answers.`, recipe: "scale-unit" },
          { why: "guessOnly", tag: "blank_left_no_penalty", trace: `This divides by 0.${a100} alone. Each question she attempts also gives up a guess worth 0.25, so the rate is $0.${a100} - 0.25$.`, recipe: "missing-term" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        return {
          stem: `Priya wants a scale score of at least ${scale} on the ACT Math test, which has 41 scored questions. That takes ${r} correct answers. She expects to answer ${a100}% of the questions she attempts correctly and to guess on the rest, and a blind guess is right 1 time in 4. How many questions should she plan to guess on?`,
          variant: "plan", level: 4, steps: 3, closer: "howmany", mode: "numeric", modeling: true, answer: String(41 - k), choices,
          solution: [
              { latex: `0.${a100}k + 0.25(41 - k) \\ge ${r}`, annotation: `Attempted questions give $0.${a100}k$ correct answers, and the $41 - k$ guesses give 1 in 4.` },
              { latex: `${(a100 - 25) / 100}k + 10.25 \\ge ${r}`, annotation: "Multiply out and combine the $k$ terms." },
              { latex: `k \\ge \\frac{${r - 10.25}}{${(a100 - 25) / 100}} \\approx ${(attemptCount(r, a100).toNumber()).toFixed(2)}`, annotation: `Subtract 10.25 and divide by ${(a100 - 25) / 100}. Round up: she must attempt ${k}.` },
              { latex: `41 - ${k} = ${41 - k}`, annotation: "She guesses on the rest." }
            ],
          hints: ["Count the expected correct answers from both the attempted and the guessed questions.", `If she attempts $k$ questions, she guesses on $41 - k$. The attempted ones give about $0.${a100}k$ correct answers. How many do the guesses give?`], params: { variant: "plan", ...q }
        };
      });
    }
    return redraw(rng, (rng) => {
      const c = rng.pick([15, 30, 40] as const);
      const t = PACE[c];
      const X = t + rng.int(2, 9);
      const q = { c, t, X};
      const choices = { key: numKey(X - t), wrong: wrongsOf(q, s1Pace, [
        { why: "raw", tag: "answered_intermediate_value", trace: "This is the time on Jon's clock, not how far he is behind the plan." },
        { why: "otherCheckpoint", tag: "wrong_target_quantity", trace: `This compares Jon's time with the plan for question ${c === 40 ? 30 : 40}. He is at question ${c}.`, recipe: "wrong-base" },
        { why: "reversed", tag: "less_than_order_reversed", trace: `This is $${t} - ${X}$, the plan minus the actual time. Jon is late, so subtract the other way.` },
        { why: "added", tag: "time_sink_early_question", trace: `This adds ${X} and ${t}. To find how far apart two times are, subtract.`, recipe: "wrong-operation" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      return {
        stem: `The pace plan for the 50-minute ACT Math test says to reach question ${c} by minute ${t}. Jon reaches question ${c} at minute ${X}. By how many minutes is Jon behind the pace plan?`,
        variant: "pace", level: 1, steps: 1, closer: "howmany", mode: "numeric", answer: String(X - t), choices,
        solution: [
              { latex: `${X} > ${t}`, annotation: `Find the two times for question ${c}. The plan says minute ${t}, and Jon gets there at minute ${X}, which is later.` },
              { latex: `${X} - ${t} = ${X - t}`, annotation: "Subtract the planned time from the actual time." }
            ],
        hints: ["Behind pace means the clock reads more than the plan.", `The plan says minute ${t} for question ${c}, and Jon's clock reads ${X}. Which number do you subtract?`], params: { variant: "pace", ...q }
      };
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
      return redraw(rng, (rng) => {
        const x = rng.int(-6, 12);
        const a = rng.int(3, 9);
        const c = rng.int(1, a - 1);
        const b = rng.int(-9, 9);
        const d = (a - c) * x + b;
        const q = { x, a, b, c, d};
        const choices = { key: numKey(x), wrong: wrongsOf(q, s2Solve, [
          { why: "sign", tag: "distribute_negative_dropped", trace: `This moves the ${b} from the left side to the right side without changing its sign.` },
          { why: "reversed", tag: "less_than_order_reversed", trace: "This has the wrong sign. The constants were subtracted in the wrong order." },
          { why: "noDivide", tag: "answered_intermediate_value", trace: `This is the value of $${polyText(a - c, 'x', 0)}$, not $x$. One more division is needed.` },
          { why: "addCoef", tag: "distribute_negative_dropped", trace: `This adds the $x$ coefficients, ${a} and ${c}. The terms are on opposite sides, so subtract to combine them.`, recipe: "wrong-operation" },
          { why: "oneSide", tag: "answered_intermediate_value", trace: `This leaves out the ${b} on the left side.`, recipe: "missing-term" },
          { why: "ignoreC", tag: "wrong_target_quantity", trace: `This leaves out the $${polyText(c, 'x', 0)}$ on the right side.`, recipe: "read-input" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        return {
          stem: `Which of the following values of $x$ satisfies the equation $${polyText(a, "x", b)} = ${polyText(c, "x", d)}$?`,
          variant: "backsolve", level: 2, steps: 2, closer: "which", mode: "numeric", answer: String(x), choices,
          solution: [
              { latex: `${polyText(a - c, 'x', b)} = ${d}`, annotation: `Subtract $${polyText(c, 'x', 0)}$ from both sides.` },
              ...(b === 0 ? [] : [{ latex: `${polyText(a - c, "x", 0)} = ${d - b}`, annotation: undo(b) }]),
              ...(a - c === 1 ? [] : [{ latex: `x = ${x}`, annotation: `Divide both sides by ${a - c}.` }]),
              { latex: `${at([a, b], x)} = ${a * x + b}, \\quad ${at([c, d], x)} = ${c * x + d}`, annotation: `Check $x = ${x}$ in the first equation. Back-solving does this test with a middle choice first.` }
            ],
          hints: ["Start with a middle choice, not the first one.", `Put a middle choice in for $x$ on both sides, $${polyText(a, "x", b)}$ and $${polyText(c, "x", d)}$. If they don't match, which side is greater?`], params: { variant: "backsolve", ...q }
        };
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
        { why: "zero", tag: "freshman_square", trace: `This squares $${v}$ and ${a} separately. The square $(${v} - ${a})^2$ also has a middle term, $-${2 * a}${v}$.` },
        { why: "signDropped", tag: "distribute_negative_dropped", trace: `This subtracts only the first term of $(${v} - ${a})^2$. The minus sign applies to all three terms.` },
        { why: "half", tag: "freshman_square", trace: `${tpl === 'diff' ? `This counts the middle term once. Both squares have one, and subtracting makes them add.` : `This drops the constants. They don't cancel, because both are subtracted: $-${a * a} - ${a * a}$.`}` },
        { why: "sum", tag: "distribute_negative_dropped", trace: `${tpl === 'diff' ? `This adds the two squares. The expression subtracts the second one.` : `This has the wrong sign on the constant. Both constants are subtracted: $-${a * a} - ${a * a}$.`}`, recipe: "wrong-operation" }
      ]) },
      solution: [
              { latex: tpl === "diff" ? `(${v} + ${a})^2 = ${v}^2 + ${2 * a}${v} + ${a * a}` : `(${v} + ${a})(${v} - ${a}) = ${v}^2 - ${a * a}`, annotation: "Expand the first part." },
              { latex: `(${v} - ${a})^2 = ${v}^2 - ${2 * a}${v} + ${a * a}`, annotation: "Expand the square that is subtracted." },
              { latex: `${key}`, annotation: `Subtract every term of the second part. The $${v}^2$ terms cancel.` },
              { latex: `${tpl === 'diff' ? `(2 + ${a})^2 - (2 - ${a})^2` : `(2 + ${a})(2 - ${a}) - (2 - ${a})^2`} = ${f(a, 2)}`, annotation: `Check with $${v} = 2$. The original expression and this answer both equal ${f(a, 2)}.` }
            ],
      hints: ["Use 2, 3 or 5. Zero and one make different expressions look equal.", `Try $${v} = 2$. What does the original expression equal, and which choices give the same number?`], params: { variant: `pick-${tpl}`, ...q }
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
      const steps = [
              { latex: `${m}${v}`, annotation: `Write ${m} times the number ${n2} has.` },
              { latex: `${key}`, annotation: `${n1} has ${k} fewer than that, so subtract ${k}.` },
              { latex: `${m}(10) - ${k} = ${m * 10 - k}`, annotation: `Check with a number. If ${n2} has 10 cards, ${n1} has ${k} fewer than ${m * 10}.` }
            ];
      return {
        stem: `${n1} has ${k} fewer baseball cards than ${m} times the number ${n2} has. Let $${v}$ be the number of cards ${n2} has. Which of the following expressions represents the number of cards ${n1} has?`,
        variant: "less", level: 2, steps: 2, closer: "which", mode: "expression", modeling: true, answer: key,
        choices: { key: textKey("latex", key), wrong: wrongsOf(q, s3Younger, [
          { why: "reversed", tag: "less_than_order_reversed", trace: `This starts with ${k} and takes ${n2}'s part away. "${k} fewer than" means to subtract ${k} from the other amount.` },
          { why: "inside", tag: "less_than_order_reversed", trace: `This takes ${k} away before multiplying by ${m}, so it subtracts ${m * k} cards instead of ${k}.`, recipe: "rule-almost-right" },
          { why: "older", tag: "wrong_target_quantity", trace: `This gives ${n1} ${k} more cards. The question says ${k} fewer.`, recipe: "sign-slip" },
          { why: "wrongFactor", tag: "fixed_vs_rate_swapped", trace: `This multiplies the ${k} by ${m}. The ${m} goes with the number of cards ${n2} has.`, recipe: "wrong-operation" }
        ]) },
        solution: steps, fadedSteps: faded(steps),
        hints: ["\"A less than B\" means B - A.", `Suppose ${n2} has 10 cards. What is ${m} times 10, and what is ${k} fewer than that? Now do the same with $${v}$.`],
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
        { why: "swapped", tag: "fixed_vs_rate_swapped", trace: `This repeats the ${money(F)} fee for each ${noun[1]} and charges the ${money(r)} only once.` },
        { why: "combined", tag: "fixed_vs_rate_swapped", trace: `This charges the one-time fee again for every ${noun[1]}. Only the ${money(r)} repeats.`, recipe: "missing-term" },
        { why: "allAdded", tag: "setup_only_solved_anyway", trace: `This adds ${r} and $${v}$. A charge of ${money(r)} for each ${noun[1]} means to multiply them.`, recipe: "read-input" },
        { why: "product", tag: "unit_mismatch_in_setup", trace: "This multiplies everything together. The fee is a separate amount to add.", recipe: "rule-almost-right" }
      ]);
      const steps = [
              { latex: `${F}`, annotation: "The fee is paid once, so it is just a number." },
              { latex: `${r}${v}`, annotation: `The ${money(r)} is paid $${v}$ times, so multiply.` },
              { latex: `${key}`, annotation: "Add the two parts." },
              { latex: `${F} + ${r}(2) = ${F + 2 * r}`, annotation: `Check with 2 ${noun[2]}: the fee once and ${money(r)} twice.` }
            ];
      return {
        stem: `A ${noun[0]} charges a one-time membership fee of ${money(F)} plus ${money(r)} for each ${noun[1]}. Let $${v}$ be the number of ${noun[2]} a member uses. Without solving anything, which of the following expressions gives the member's total cost, in dollars?`,
        variant: "fee", level: 2, steps: 2, closer: "which", mode: "expression", modeling: true, answer: key,
        choices: { key: textKey("latex", key), wrong }, solution: steps, fadedSteps: faded(steps),
        hints: ["Split the story into the part that happens once and the part that repeats.", `Try 2 ${noun[2]}. The ${money(F)} fee is paid once. How many times is the ${money(r)} paid?`],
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
    return redraw(rng, (rng) => {
      const a = rng.pick([2, 3, 4, 5]);
      const x = rng.int(2, 9);
      const b = rng.int(-4, 7);
      if (b === 0) return null;
      const c = a * x + b;
      const m = rng.pick([2, 3, 4]);
      const q = { a, b, c, x, m};
      const shown = polyText(m * a, "x", m * b);
      const choices = { key: numKey(m * c), wrong: wrongsOf(q, TARGETS, [
        { why: "a", tag: "wrong_target_quantity", trace: `This is the value of $x$. The question asks for the value of $${shown}$.` },
        { why: "given", tag: "answered_intermediate_value", trace: `This is the value of $${polyText(a, 'x', b)}$, which the question already gives.`, recipe: "read-input" },
        { why: "scaled", tag: "wrong_target_quantity", trace: `This is ${m} times $x$. Multiply the whole expression, $${polyText(a, 'x', b)}$, by ${m}.`, recipe: "wrong-base" },
        { why: "added", tag: "answered_intermediate_value", trace: `This adds ${m} to ${c}. The new expression is ${m} times the old one, so multiply.`, recipe: "wrong-operation" },
        { why: "twice", tag: "answered_intermediate_value", trace: `This multiplies by ${m} twice. Once is enough.`, recipe: "not-powered" },
        { why: "constAgain", tag: "distribute_negative_dropped", trace: `This multiplies ${c} by ${m} and then ${b < 0 ? 'subtracts' : 'adds'} ${Math.abs(b)} again. The constant is already part of ${c}.`, recipe: "missing-term" },
        { why: "varOnly", tag: "distribute_negative_dropped", trace: `This multiplies only the $x$ term by ${m}. The constant, ${b}, is multiplied by ${m} too.`, recipe: "rule-almost-right" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      return {
        stem: `If $${polyText(a, "x", b)} = ${c}$, what is the value of $${shown}$?`,
        variant: "target", level: 2, steps: 1, closer: "value", mode: "numeric", answer: String(m * c), choices,
        solution: [
              { latex: `${shown} = ${m}(${polyText(a, 'x', b)})`, annotation: `The expression is ${m} times the one you are given.` },
              { latex: `${m}(${c}) = ${m * c}`, annotation: `Replace $${polyText(a, 'x', b)}$ with ${c}. You don't need to find $x$.` }
            ],
        hints: ["Compare the two expressions before you solve for x.", `Compare the $x$ terms, $${a}x$ and $${m * a}x$. What do you multiply $${polyText(a, 'x', b)}$ by to get $${shown}$?`], params: { variant: "target", ...q }
      };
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
          { why: "name", tag: "disabled_function_assumed", trace: `This uses the $\\${fn}$ key, which is turned off.` },
          { why: "otherRecip", tag: "sohcahtoa_wrong_side", trace: `This is 1 over $\\${OTHER_RECIP[fn]}$, which equals $\\${fn === 'csc' ? 'sec' : 'csc'}$, not $\\${fn}$.`, recipe: "wrong-side" },
          { why: "inverse", tag: "disabled_function_assumed", trace: `$\\${FNS[fn].base}^{-1}$ finds an angle. It does not mean 1 over $\\${FNS[fn].base}$.`, recipe: "rule-almost-right" },
          { why: "plain", tag: "answered_intermediate_value", trace: `This is $\\${FNS[fn].base} ${deg(t)}$. You still need to take 1 over it.`, recipe: "missing-term" }
        ]) },
        solution: [
              { latex: `\\${fn} \\theta = \\frac{1}{\\${FNS[fn].base} \\theta}`, annotation: `$\\${fn}$ is the reciprocal of $\\${FNS[fn].base}$.` },
              { latex: `\\${fn} ${deg(t)} = ${keyFixed}`, annotation: `Put in ${t}°. The $\\${FNS[fn].base}$ key still works.` }
            ],
        hints: ["secant, cosecant and cotangent are reciprocals of cosine, sine and tangent.", `Write $\\${fn} ${deg(t)}$ as 1 over a sine, a cosine or a tangent. Which of the three is it?`], params: { variant: "disabled", ...q }
      };
    }
    if (rng.int(0, 3) < 3) {
      return redraw(rng, (rng) => {
        const f = rng.pick(["sin", "cos"] as const);
        const t = rng.pick([20, 30, 40, 45, 60, 70, 120]);
        const val = f === "sin" ? Math.sin(t) : Math.cos(t);
        const q = { f, t };
        const key = dec3(val);
        const choices = { key: decKey(key.latex, key.value), wrong: wrongsOf(q, s4Rad, [
          { why: "degValue", tag: "deg_rad_mode_mismatch", trace: `This is $\\${f} ${t}^\\circ$, the value in degree mode. The calculator is in radian mode.` },
          { why: "signFlip", tag: "deg_rad_mode_mismatch", trace: `This has the wrong sign. Check which part of the circle ${t} radians lands in.`, recipe: "sign-slip" },
          { why: "otherFn", tag: "sohcahtoa_wrong_side", trace: `This is $\\${f === 'sin' ? 'cos' : 'sin'}(${t})$ in radian mode. The student typed $\\${f}(${t})$.`, recipe: "wrong-side" },
          { why: "absVal", tag: "answered_intermediate_value", trace: "This leaves off the negative sign that the calculator shows.", recipe: "missing-term" }
        ]) };
        if (!enoughRecipes(choices)) return null;
        return {
          stem: `A student's calculator was left in radian mode. The student types $\\${f}(${t})$, meaning ${t} degrees. What value, rounded to three decimal places, does the calculator display?`,
          variant: "mode-rad", level: 2, steps: 2, closer: "what", mode: "numeric", answer: key.latex, choices,
          solution: [
              { latex: `${t} - ${Math.floor(t / (2 * Math.PI))}(2\\pi) \\approx ${(t % (2 * Math.PI)).toFixed(3)}`, annotation: `The calculator reads ${t} as radians. Take away the full turns of $2\\pi$.` },
              { latex: `\\${f}(${t}\\text{ radians}) \\approx ${key.latex}`, annotation: `The display is the ${f === 'sin' ? 'sine' : 'cosine'} of that many radians, not of ${t} degrees.` }
            ],
          hints: ["Look at the mode setting before you type an angle.", `In radian mode, ${t} means ${t} radians, and one full turn is $2\\pi \\approx 6.28$ radians. Where does that angle land?`], params: { variant: "mode-rad", ...q }
        };
      });
    }
    return redraw(rng, (rng) => {
      const f = rng.pick(["sin", "tan"] as const);
      const n = rng.pick([3, 4, 6]);
      const val = f === "sin" ? Math.sin(RAD(Math.PI / n)) : Math.tan(RAD(Math.PI / n));
      const q = { f, n };
      const key = dec3(val);
      const choices = { key: decKey(key.latex, key.value), wrong: wrongsOf(q, s4Mode, [
        { why: "radian", tag: "deg_rad_mode_mismatch", trace: "This is the value in radian mode. The calculator is in degree mode." },
        { why: "angle", tag: "answered_intermediate_value", trace: `This is $\\frac{\\pi}{${n}}$ itself. The calculator still takes its ${f === 'sin' ? 'sine' : 'tangent'}.` },
        { why: "cos", tag: "sohcahtoa_wrong_side", trace: `This is the cosine of the small angle. The student typed $\\${f}$.`, recipe: "wrong-side" },
        { why: "twice", tag: "deg_rad_mode_mismatch", trace: "This changes degrees to radians twice.", recipe: "not-powered" }
      ]) };
      if (!enoughRecipes(choices)) return null;
      return {
        stem: `A student types $\\${f}\\left(\\frac{\\pi}{${n}}\\right)$ into an ACT calculator that is in degree mode. What value, rounded to three decimal places, does the calculator display?`,
        variant: "mode", level: 2, steps: 2, closer: "what", mode: "numeric", answer: key.latex, choices,
        solution: [
              { latex: `\\frac{\\pi}{${n}} \\approx ${(Math.PI / n).toFixed(3)}`, annotation: "Work out the number the calculator receives." },
              { latex: `\\${f}(${(Math.PI / n).toFixed(3)}^\\circ) \\approx ${key.latex}`, annotation: `In degree mode, that is a very small angle in degrees, so its ${f === 'sin' ? 'sine' : 'tangent'} is close to 0.` }
            ],
        hints: ["The ACT calculator starts in degrees. π/6 degrees is a very small angle.", `Divide: $\\pi \\div ${n} \\approx ${(Math.PI / n).toFixed(3)}$. In degree mode, that is the number of degrees. Is it a large or a small angle?`], params: { variant: "mode", ...q }
      };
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
