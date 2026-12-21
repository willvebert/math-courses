/** Unit 0 generators: playbook, SPR formatting, backsolving, core Desmos reads, 5-step word problems. */
import type { ProblemObject } from "@vdm/contracts";
import { Rational } from "@vdm/math-kernel";
import { SATGridVal } from "../sat-grid-val.ts";
import { R, choiceIntegrity, faded, finish, fits, gcd, lin, metaOf, numeric, pickDistinct, rs, sample, scaffold, tex, type Draft, type SkillGen } from "./kit.ts";

/* ---------- U0.S1 · adaptive pacing & choice elimination (strategy scenarios) ---------- */

const PACE_KEY: Record<string, string> = {
  stuck: "Pick your best guess, mark it for review, and move on.",
  eliminate: "Choose between the two remaining choices and move on.",
  routing: "Module 1, because it sets how hard Module 2 will be."
};

export const u0s1: SkillGen = {
  make(rng) {
    const variant = rng.pick(["stuck", "stuck", "eliminate", "routing"] as const);
    if (variant === "stuck") {
      const spent = rng.pick([2.5, 3, 3.5, 4]);
      const q = rng.int(4, 18);
      return {
        stem: `In Module 1 you have spent $${spent}$ minutes on question $${q}$ and still have no clear path. Several questions remain. What is the best move?`,
        variant,
        band: 2,
        answer: PACE_KEY.stuck as string,
        choices: {
          key: { label: PACE_KEY.stuck as string },
          wrong: [
            { label: "Keep working until you solve it, however long it takes.", tag: "desmos_time_sink_m1", fb: "A long stall costs you easier questions later in the module." },
            { label: "Leave it blank and never come back to it.", tag: null, fb: "There is no penalty for a wrong answer, so never leave a question blank." },
            { label: "Spend the rest of the module re-checking this question.", tag: "desmos_time_sink_m1", fb: "Bank the points you can reach first." },
            { label: "Restart the module from question 1 to save time.", tag: null, fb: "Restarting wastes the time you already spent." }
          ]
        },
        steps: [{ annotation: "Past about 2 minutes with no path, take a guess, mark it for review and return only if time allows." }],
        hints: ["What helps your score most: one hard question or the rest of the module?"],
        params: { variant, spent, q }
      };
    }
    if (variant === "eliminate") {
      const left = rng.pick([10, 15, 20, 25]);
      return {
        stem: `You have $${left}$ seconds left in the module on a question where you have already eliminated two choices. What should you do?`,
        variant,
        band: 1,
        answer: PACE_KEY.eliminate as string,
        choices: {
          key: { label: PACE_KEY.eliminate as string },
          wrong: [
            { label: "Leave it blank because you are not sure.", tag: null, fb: "A blank guarantees zero credit; a guess has a 50% chance." },
            { label: "Spend the remaining time trying to work out the full solution.", tag: "desmos_time_sink_m1", fb: "With that little time, a quick guess is the better use." },
            { label: "Change an earlier answer instead.", tag: null, fb: "Unchanged answers keep their credit; use the time on this one." },
            { label: "Click through the remaining questions without answering.", tag: null, fb: "Answer first, then move on." }
          ]
        },
        steps: [{ annotation: "Two eliminated choices turn a blank into a 50% guess." }],
        hints: ["A blank can never be right."],
        params: { variant, left }
      };
    }
    return {
      stem: "On the adaptive Digital SAT, which module should you protect with the most care and why?",
      variant,
      band: 1,
      answer: PACE_KEY.routing as string,
      choices: {
        key: { label: PACE_KEY.routing as string },
        wrong: [
          { label: "Module 2, because it is always worth more points.", tag: null, fb: "Module 2 difficulty depends on Module 1." },
          { label: "Both are identical, so pace them the same way.", tag: null, fb: "Module 1 routes you; accuracy there matters most." },
          { label: "Neither, because Desmos does the work.", tag: "desmos_time_sink_m1", fb: "Desmos helps only when you know what to type and read." },
          { label: "Module 2, because you cannot go back to Module 1.", tag: null, fb: "That is true, but it is why Module 1 accuracy matters." }
        ]
      },
      steps: [{ annotation: "Module 1 performance decides whether Module 2 is easier or harder." }],
      hints: ["Which module decides the next module?"],
      params: { variant }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const expected = PACE_KEY[m.params.variant as string];
    const key = p.choices?.find((c) => c.isCorrect);
    if (!expected || key?.label !== expected || !choiceIntegrity(p)) return false;
    if (m.params.variant === "stuck") return (m.params.spent as number) >= 2;
    return true;
  }
};

/* ---------- U0.S2 · Bluebook SPR formatting ---------- */

export const u0s2: SkillGen = {
  make(rng) {
    const variant = rng.pick(["mixed", "repeat", "dollars", "negative"] as const);
    if (variant === "mixed") {
      const ds = [2, 3, 4, 5, 6, 8];
      return sample<Draft>(
        () => {
          const d = rng.pick(ds);
          const n = rng.int(1, d - 1);
          const w = rng.int(1, 4);
          if (gcd(n, d) !== 1) return null;
          const imp = w * d + n;
          const canonical = `${imp}/${d}`;
          if (!fits(canonical)) return null;
          return {
            stem: `A student's work ends with the mixed number $${w}\\frac{${n}}{${d}}$. Enter the value so the Bluebook answer box accepts it.`,
            variant,
            band: 1,
            spr: true,
            answer: canonical,
            steps: [{ latex: `${w}\\cdot ${d}+${n}=${imp}`, annotation: `Convert to an improper fraction: ${canonical}.` }],
            hints: ["The box reads `3 1/2` as thirty-one halves."],
            traps: [{ tag: "sat_spr_no_mixed_number", match: `${w} ${n}/${d}`, feedback: "Never type a mixed number in the box; use an improper fraction or a decimal." }],
            params: { variant, w, n, d }
          };
        },
        () => ({ stem: "A student's work ends with the mixed number $2\\frac{1}{2}$. Enter the value so the Bluebook answer box accepts it.", variant, band: 1, spr: true, answer: "5/2", steps: [{ annotation: "2·2+1 = 5, so 5/2." }], hints: [], params: { variant, w: 2, n: 1, d: 2 } })
      );
    }
    if (variant === "repeat") {
      const d = rng.pick([3, 6, 7, 9]);
      const n = sample(() => {
        const v = rng.int(1, d - 1);
        return gcd(v, d) === 1 ? v : null;
      }, () => 1);
      return {
        stem: `Enter the exact value of $\\frac{${n}}{${d}}$ in the Bluebook answer box. A fraction is accepted; a decimal must fill the whole box.`,
        variant,
        band: 2,
        spr: true,
        answer: `${n}/${d}`,
        steps: [{ annotation: `Type ${n}/${d}, or a decimal that fills the box such as ${(Math.floor((n / d) * 10000) / 10000).toString().replace(/^0/, "")}.` }],
        hints: ["A short decimal like `.67` is scored wrong for a repeating value."],
        traps: [{ tag: "sat_spr_fill_box", match: (Math.round((n / d) * 100) / 100).toString().replace(/^0/, ""), feedback: "Fill the whole box for a non-terminating decimal, or enter the fraction." }],
        params: { variant, n, d }
      };
    }
    if (variant === "dollars") {
      const cents = rng.pick([25, 50, 75]);
      const dollars = rng.int(2, 99);
      const canonical = `${dollars}.${cents === 50 ? "5" : String(cents)}`;
      return {
        stem: `A problem's answer is $\\$${dollars}.${cents}$. Enter it in the Bluebook answer box.`,
        variant,
        band: 1,
        spr: true,
        answer: canonical,
        steps: [{ annotation: "Drop the dollar sign; type only digits and the decimal point." }],
        hints: ["The box accepts only digits, `.`, `/` and a leading `-`."],
        traps: [{ tag: "sat_spr_no_symbols", match: `$${dollars}.${cents}`, feedback: "Do not type $, % or commas." }],
        params: { variant, dollars, cents }
      };
    }
    const k = rng.pick([3, 7, 9, 11, 13]);
    const n = rng.pick([1, 2, 4, 5]);
    return {
      stem: `Enter $-\\frac{${n}}{${k}}$ as a decimal that fills the Bluebook box (a negative answer may use 6 characters).`,
      variant,
      band: 2,
      spr: true,
      answer: `-${n}/${k}`,
      steps: [{ annotation: "Either the exact fraction or a full 6-character decimal (leading minus plus 5 more) is accepted." }],
      hints: ["Count the minus sign as one of the six characters."],
      traps: [{ tag: "sat_spr_fill_box", match: `-.${String(Math.round((n / k) * 100)).padStart(2, "0")}`, feedback: "Fill the entire box: negatives get 6 characters." }],
      params: { variant, n, k }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const a = p.answer.canonical;
    if (!SATGridVal.isValid(a) || !SATGridVal.isCorrect(a, [a])) return false;
    const q = m.params;
    let want: Rational;
    if (m.variant === "mixed") want = Rational.of(q.w * q.d + q.n, q.d);
    else if (m.variant === "repeat") want = Rational.of(q.n, q.d);
    else if (m.variant === "dollars") want = Rational.parse(`${q.dollars}.${q.cents}`);
    else want = Rational.of(-q.n, q.k);
    if (!SATGridVal.isCorrect(rs(want), [a]) && !want.eq(Rational.parse(a))) return false;
    // Every trap entry must be rejected by the grader (never accidentally correct).
    return p.misconceptions.every((x) => !SATGridVal.isCorrect(x.match, [a]));
  }
};

/* ---------- U0.S3 · backsolving, plugging in & target-quantity traps ---------- */

export const u0s3: SkillGen = {
  make(rng) {
    const x = rng.int(2, 9);
    const a = rng.int(2, 6);
    const b = rng.int(-9, 9);
    const c = a * x + b;
    const twist = rng.next() < 0.5;
    const k = rng.int(2, 5);
    const m = rng.int(1, 7) * (rng.next() < 0.5 ? -1 : 1);
    const asked = twist ? k * x + m : x;
    return {
      stem: twist
        ? `If $${lin(a, b)} = ${c}$, what is the value of $${lin(k, m)}$?`
        : `If $${lin(a, b)} = ${c}$, what is the value of $x$?`,
      variant: twist ? "target" : "plain",
      band: twist ? 3 : 2,
      answer: String(asked),
      choices: numeric(R(asked), [
        [x, twist ? "wrong_target_quantity" : null, twist ? "That is $x$; the question asks for the expression." : "Substitute your choice back to check."],
        [asked + 1, null, "Check by substituting."],
        [asked - 2, null, "Check by substituting."],
        [asked + k, null, "Check by substituting."],
        [asked + 3, null, "Check by substituting."],
        [asked - 1, null, "Check by substituting."],
        [asked + 2, null, "Check by substituting."],
        [asked - 3, null, "Check by substituting."]
      ]),
      steps: [
        { latex: `x=${x}`, annotation: "Backsolve: test the middle choices first, or solve directly." },
        ...(twist ? [{ latex: `${lin(k, m)}=${asked}`, annotation: "Then evaluate the asked expression." }] : [])
      ],
      hints: ["Plug a clean choice in and see if it satisfies the equation."],
      params: { a, b, c, x, twist, k, m },
      refresherId: "REF.WORD_TRANSLATOR"
    };
  },
  verify(p) {
    const q = metaOf(p).params;
    // Brute-force the integer solution of a x + b = c, then evaluate the asked quantity.
    let sol: number | null = null;
    for (let t = -50; t <= 50; t++) if (q.a * t + q.b === q.c) sol = t;
    if (sol === null) return false;
    const asked = q.twist ? q.k * sol + q.m : sol;
    const key = p.choices?.find((c) => c.isCorrect);
    return key?.latex === String(asked) && choiceIntegrity(p);
  }
};

/* ---------- U0.S4 · core Desmos reads (H1–H4) ---------- */

export const u0s4: SkillGen = {
  make(rng) {
    const variant = rng.pick(["intersect", "intersect", "swap", "hole"] as const);
    if (variant === "intersect") {
      const [x0, y0] = [rng.int(-6, 8), rng.int(-6, 8)];
      const [a, c] = pickDistinct(rng, -4, 5, 2).filter((v) => v !== 0).length >= 2 ? (pickDistinct(rng, -4, 5, 2) as [number, number]) : ([1, -2] as [number, number]);
      const aa = a === c ? a + 1 : a;
      const b = y0 - aa * x0;
      const d = y0 - c * x0;
      const askX = rng.next() < 0.5;
      const key = askX ? x0 : y0;
      return {
        stem: `In Desmos you graph $y = ${lin(aa, b)}$ and $y = ${lin(c, d)}$. What is the ${askX ? "$x$" : "$y$"}-coordinate of their intersection point?`,
        variant,
        band: 1,
        answer: String(key),
        choices: numeric(R(key), [
          [askX ? y0 : x0, "wrong_coordinate_reported", askX ? "That is the $y$-coordinate." : "That is the $x$-coordinate."],
          [key + 1, null, "Click the gray dot and read both coordinates."],
          [key - 2, null, "Click the gray dot and read both coordinates."],
          [x0 + y0 === key ? key + 3 : x0 + y0, null, "That mixes the coordinates."],
          [key + 4, null, "Click the gray dot."]
        ]),
        steps: [{ latex: `(${x0}, ${y0})`, annotation: "Click the gray dot to read the intersection." }],
        hints: ["Which coordinate does the question ask for?"],
        params: { variant, x0, y0, a: aa, b, c, d, askX },
        refresherId: "REF.DESMOS_HACKS"
      };
    }
    if (variant === "swap") {
      const t0 = rng.int(-5, 9);
      const a = rng.int(2, 5);
      const h = rng.int(1, 6);
      const c = sample(() => {
        const v = rng.int(-3, 7);
        return v !== a && v !== 0 ? v : null;
      }, () => 1);
      const d = a * (t0 - h) - c * t0;
      const v = rng.pick(["p", "t", "n", "w"]);
      return {
        stem: `In Desmos you want to solve $${a}(${v} - ${h}) = ${lin(c, d, v)}$. Which value of $${v}$ does the intersection show?`,
        variant,
        band: 2,
        answer: String(t0),
        choices: numeric(R(t0), [
          [a * (t0 - h), "wrong_coordinate_reported", "That is the $y$-coordinate of the intersection."],
          [t0 + 1, null, "Replace the letter with $x$ and read the gray dot."],
          [t0 - 3, null, "Replace the letter with $x$ and read the gray dot."],
          [-t0 === t0 ? t0 + 5 : -t0, null, "Check the sign."],
          [t0 + 6, null, "Check by substituting."]
        ]),
        steps: [{ annotation: `Rename ${v} to $x$, graph both sides, and read the $x$-coordinate: ${t0}.` }],
        hints: ["Desmos asks for a slider on any letter other than $x$ — swap it."],
        params: { variant, a, h, c, d, t0 },
        refresherId: "REF.DESMOS_HACKS"
      };
    }
    const a = rng.int(2, 9);
    return {
      stem: `Desmos draws $y = \\frac{x^2 - ${a * a}}{x - ${a}}$ and $y = x + ${a}$ as the same line. For which value of $x$ are the two expressions NOT equal?`,
      variant,
      band: 4,
      answer: `x=${a}`,
      choices: {
        key: { label: `$x = ${a}$`, tag: null },
        wrong: [
          { label: "None: the graphs overlap exactly, so they are equal everywhere.", tag: "rational_hole_hidden_desmos", fb: "Desmos hides the removable hole; check excluded denominator values by hand." },
          { label: `$x = -${a}$`, tag: null, fb: "The denominator is zero at $x = a$, not $-a$." },
          { label: "$x = 0$", tag: null, fb: "Both expressions are defined at $0$." },
          { label: `$x = ${a * a}$`, tag: null, fb: "Check where the denominator is zero." }
        ]
      },
      steps: [{ annotation: `The left side is undefined at $x = ${a}$ (denominator $0$), so the graphs differ by a hole there.` }],
      hints: ["Which $x$ makes the denominator zero?"],
      params: { variant, a },
      refresherId: "REF.DESMOS_HACKS"
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "intersect") {
      // Substitute the point into both lines and read the asked coordinate.
      if (q.a * q.x0 + q.b !== q.y0 || q.c * q.x0 + q.d !== q.y0 || q.a === q.c) return false;
      return p.choices?.find((c) => c.isCorrect)?.latex === String(q.askX ? q.x0 : q.y0) && choiceIntegrity(p);
    }
    if (m.variant === "swap") {
      if (q.a * (q.t0 - q.h) !== q.c * q.t0 + q.d) return false;
      return p.choices?.find((c) => c.isCorrect)?.latex === String(q.t0) && choiceIntegrity(p);
    }
    // hole: denominator zero exactly at x = a, numerator also zero there.
    return q.a * q.a - q.a * q.a === 0 && q.a - q.a === 0 && p.choices?.find((c) => c.isCorrect)?.label === `$x = ${q.a}$` && choiceIntegrity(p);
  }
};

/* ---------- U0.S5 · 5-step word-problem deconstruction ---------- */

export const u0s5: SkillGen = {
  make(rng) {
    const variant = rng.pick(["solve", "atmost"] as const);
    const fee = rng.pick([10, 12, 15, 18, 20, 25, 30]);
    const rate = rng.pick([3, 4, 5, 6, 8]);
    const thing = rng.pick([
      { who: "A bike rental", unit: "hour", units: "hours" },
      { who: "A music streaming plan", unit: "month", units: "months" },
      { who: "A taxi ride", unit: "mile", units: "miles" }
    ]);
    if (variant === "solve") {
      const n = rng.int(3, 11);
      const total = fee + rate * n;
      const steps = [
        { latex: `${fee} + ${rate}n = ${total}`, annotation: "Translate: one-time fee plus rate times the number of units." },
        { latex: `${rate}n = ${total - fee}`, annotation: `Subtract the ${fee} fixed amount.` },
        { latex: `n = ${n}`, annotation: `Divide by ${rate}.` }
      ];
      return {
        stem: `${thing.who} costs $\\$${fee}$ to start plus $\\$${rate}$ per ${thing.unit}. The total bill is $\\$${total}$. For how many ${thing.units} was it used?`,
        variant,
        band: 3,
        answer: String(n),
        choices: numeric(R(n), [
          [Math.ceil(total / rate), "word_rate_vs_fixed_swap", "Take out the one-time amount before dividing by the rate."],
          [n + 1, null, "Check by substituting."],
          [n - 1, null, "Check by substituting."],
          [n + 4, null, "Check which amount repeats."],
          [n + 5, null, "Check by substituting."]
        ]),
        steps,
        fadedSteps: faded(steps),
        hints: ["Which amount is paid once and which repeats?"],
        wordScaffold: scaffold({
          target: `the number of ${thing.units}`,
          units: thing.units,
          noise: [],
          clues: [
            { text: `$\\$${fee}$ to start`, role: "start (once)", math: String(fee) },
            { text: `$\\$${rate}$ per ${thing.unit}`, role: "rate (repeats)", math: `${rate}n` },
            { text: `total $\\$${total}$`, role: "constraint", math: `= ${total}` }
          ],
          variable: { good: `$n$ = number of ${thing.units}`, bad: `$n$ = cost per ${thing.unit}` },
          anchor: { prompt: `What would 2 ${thing.units} cost?`, answer: String(fee + 2 * rate) },
          translation: [
            { english: "one-time amount", math: String(fee) },
            { english: `plus rate per ${thing.unit}`, math: `+ ${rate}n` },
            { english: "equals the total", math: `= ${total}` }
          ],
          model: { canonical: `${fee}+${rate}n=${total}`, latex: `${fee} + ${rate}n = ${total}` },
          sanity: { q: "Is the answer a whole number?", a: "yes" }
        }),
        params: { variant, fee, rate, total, n },
        refresherId: "REF.WORD_TRANSLATOR"
      };
    }
    const budget = fee + rate * rng.int(4, 12) + rng.int(0, rate - 1);
    const maxN = Math.floor((budget - fee) / rate);
    const steps = [
      { latex: `${fee} + ${rate}n \\le ${budget}`, annotation: "\"No more than\" means $\\le$." },
      { latex: `n \\le ${rs(Rational.of(budget - fee, rate))}`, annotation: "Subtract the fixed amount, then divide." },
      { latex: `n = ${maxN}`, annotation: "Round down to a whole number of units." }
    ];
    return {
      stem: `${thing.who} costs $\\$${fee}$ to start plus $\\$${rate}$ per ${thing.unit}. A budget allows no more than $\\$${budget}$. What is the greatest whole number of ${thing.units} possible?`,
      variant,
      band: 4,
      answer: String(maxN),
      choices: numeric(R(maxN), [
        [maxN + 1, "word_at_least_vs_at_most", "A ceiling means round down, not up."],
        [Math.floor(budget / rate), "word_rate_vs_fixed_swap", "Subtract the one-time amount first."],
        [maxN - 1, null, "Check the last whole unit that still fits."],
        [maxN + 2, null, "That is over budget."],
        [maxN - 2, null, "Check the last whole unit that still fits."]
      ]),
      steps,
      fadedSteps: faded(steps),
      hints: ["Does \"no more than\" set a floor or a ceiling?"],
      wordScaffold: scaffold({
        target: `the greatest whole number of ${thing.units}`,
        units: thing.units,
        clues: [
          { text: `$\\$${fee}$ to start`, role: "start (once)", math: String(fee) },
          { text: `$\\$${rate}$ per ${thing.unit}`, role: "rate (repeats)", math: `${rate}n` },
          { text: `no more than $\\$${budget}$`, role: "ceiling", math: `\\le ${budget}` }
        ],
        variable: { good: `$n$ = number of ${thing.units}`, bad: `$n$ = the budget` },
        anchor: { prompt: `What would ${maxN} ${thing.units} cost?`, answer: String(fee + rate * maxN) },
        translation: [
          { english: "one-time amount", math: String(fee) },
          { english: "plus rate per unit", math: `+ ${rate}n` },
          { english: "no more than the budget", math: `\\le ${budget}` }
        ],
        model: { canonical: `${fee}+${rate}n<=${budget}`, latex: `${fee} + ${rate}n \\le ${budget}` },
        sanity: { q: "Does your answer stay within the budget?", a: "yes" },
        unitTrap: "Round down: you cannot buy part of a unit."
      }),
      params: { variant, fee, rate, budget, maxN },
      refresherId: "REF.WORD_TRANSLATOR"
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    let ans = -1;
    if (m.variant === "solve") {
      for (let n = 0; n <= 200; n++) if (q.fee + q.rate * n === q.total) ans = n;
    } else {
      for (let n = 0; n <= 200; n++) if (q.fee + q.rate * n <= q.budget) ans = n;
    }
    return ans >= 0 && p.choices?.find((c) => c.isCorrect)?.latex === String(ans) && choiceIntegrity(p) && tex(R(ans)) === String(ans);
  }
};
