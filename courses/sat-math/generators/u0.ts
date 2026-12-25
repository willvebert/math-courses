/** Unit 0 generators: playbook, SPR formatting, backsolving, core Desmos reads, 5-step word problems. */
import type { ProblemObject } from "@vdm/contracts";
import { Rational, type Rng } from "@vdm/math-kernel";
import { SATGridVal } from "../sat-grid-val.ts";
import { R, choiceIntegrity, co, faded, finish, fits, gcd, lin, metaOf, numeric, pickDistinct, rs, sample, scaffold, tex, type Draft, type SkillGen } from "./kit.ts";
import { chain, div, sg, st, subAt, undo } from "./kit2.ts";
import { distinct, spread, type Wrong } from "./hard.ts";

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
            { label: "Leave it blank and never come back to it.", tag: "+blank_left_no_penalty", fb: "There is no penalty for a wrong answer, so never leave a question blank." },
            { label: "Spend the rest of the module re-checking this question.", tag: "desmos_time_sink_m1", fb: "Bank the points you can reach first." },
            { label: "Restart the module from question 1 to save time.", tag: "+unanswered_questions_first", fb: "Restarting wastes the time you already spent." }
          ]
        },
        steps: [
          st("Find the average time per question. A module gives 35 minutes for 22 questions.", `35 \\div 22 \\approx 1.6\\text{ minutes}`),
          st(`Compare. You have spent $${spent}$ minutes on question ${q}, which is past the average, and other questions still need time.`, `${spent} > 1.6`),
          st("A wrong answer costs nothing, so never leave a blank. Make your best guess, mark the question for review, and come back if time allows.")
        ],
        hints: ["What helps your score most: one hard question or the rest of the module?", `You have already spent ${spent} minutes on question ${q}. A module gives 35 minutes for 22 questions. How does that compare?`],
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
            { label: "Leave it blank because you are not sure.", tag: "+blank_left_no_penalty", fb: "A blank guarantees zero credit; a guess has a 50% chance." },
            { label: "Spend the remaining time trying to work out the full solution.", tag: "desmos_time_sink_m1", fb: "With that little time, a quick guess is the better use." },
            { label: "Change an earlier answer instead.", tag: "+unanswered_questions_first", fb: "Unchanged answers keep their credit; use the time on this one." },
            { label: "Click through the remaining questions without answering.", tag: "+blank_left_no_penalty", fb: "A blank never earns credit. Answer first, then move on." }
          ]
        },
        steps: [
          st("Count the choices that are left.", `4 - 2 = 2`),
          st("A guess between them is right half the time. A blank is never right.", `\\frac{1}{2} = 50\\%`),
          st(`In ${left} seconds you can choose one of the two, but you can't finish a full solution. Choose one and move on.`)
        ],
        hints: ["A blank can never be right.", `Two of the four choices are left, and you have ${left} seconds. How likely is a guess to be right?`],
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
          { label: "Module 2, because it is always worth more points.", tag: "+module_routing_missed", fb: "Module 2 difficulty depends on Module 1." },
          { label: "Both are identical, so pace them the same way.", tag: "+module_routing_missed", fb: "Module 1 routes you; accuracy there matters most." },
          { label: "Neither, because Desmos does the work.", tag: "desmos_time_sink_m1", fb: "Desmos helps only when you know what to type and read." },
          { label: "Module 2, because you cannot go back to Module 1.", tag: "+module_routing_missed", fb: "That is true, but it is why Module 1 accuracy matters." }
        ]
      },
      steps: [
        st("Module 1 mixes easy, medium and hard questions for every student."),
        st("The test uses your Module 1 results to choose an easier or a harder Module 2."),
        st("The highest scores need the harder Module 2, so careful work in Module 1 matters most.")
      ],
      hints: ["Which module decides the next module?", "Everyone starts with the same kind of first module. What does the test look at before it gives you the second one?"],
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
            steps: [
              st("Multiply the whole number by the denominator.", `${w}\\cdot ${d} = ${w * d}`),
              st("Add the numerator.", `${w * d} + ${n} = ${imp}`),
              st(`Keep the denominator, ${d}. Type ${canonical}.`, `${w}\\frac{${n}}{${d}} = \\frac{${imp}}{${d}}`)
            ],
            hints: ["The box reads `3 1/2` as thirty-one halves.", `Multiply the whole number by the denominator, $${w}\\cdot ${d}$, and then add the numerator, ${n}.`],
            traps: [{ tag: "sat_spr_no_mixed_number", match: `${w} ${n}/${d}`, feedback: "Never type a mixed number in the box; use an improper fraction or a decimal." }],
            params: { variant, w, n, d }
          };
        },
        () => ({ stem: "A student's work ends with the mixed number $2\\frac{1}{2}$. Enter the value so the Bluebook answer box accepts it.", variant, band: 1, spr: true, answer: "5/2", steps: [st("Multiply the whole number by the denominator, and add the numerator.", "2\\cdot 2 + 1 = 5"), st("Keep the denominator, 2. Type 5/2.", "2\\frac{1}{2} = \\frac{5}{2}")], hints: ["The box reads `3 1/2` as thirty-one halves.", "Multiply the whole number by the denominator, $2\\cdot 2$. Then add the numerator, 1."], params: { variant, w: 2, n: 1, d: 2 } })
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
        steps: [
          st("Divide to see whether the decimal ends.", `${n} \\div ${d} = ${(Math.floor((n / d) * 1e6) / 1e6).toFixed(6)}\\ldots`),
          st("The digits repeat without end, so a short decimal is not exact. The fraction is exact."),
          st(`Type ${n}/${d}, or a decimal that fills the box such as ${(Math.floor((n / d) * 10000) / 10000).toString().replace(/^0/, "")}.`)
        ],
        hints: ["A short decimal like `.67` is scored wrong for a repeating value.", `Divide: $${n} \\div ${d}$. Does the decimal end, or does it repeat?`],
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
        steps: [
          st("The box does not accept a dollar sign, so leave it out.", `\\$${dollars}.${cents} \\to ${dollars}.${cents}`),
          st(`Type ${dollars}.${cents}.${cents === 50 ? ` You can also leave off the final zero and type ${canonical}.` : ""} It fits the 5 spaces in the box.`)
        ],
        hints: ["The box accepts only digits, `.`, `/` and a leading `-`.", `Look at each character in $\\$${dollars}.${cents}$. Which one will the box not accept?`],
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
      steps: [
        st("Divide.", `${n} \\div ${k} = ${(Math.floor((n / k) * 1e6) / 1e6).toFixed(6)}\\ldots`),
        st("A negative answer may use 6 characters: the minus sign, the decimal point and 4 digits.", `-${(Math.floor((n / k) * (n > k ? 1e3 : 1e4)) / (n > k ? 1e3 : 1e4)).toFixed(n > k ? 3 : 4).replace(/^0/, "")}`),
        st(`The exact fraction, -${n}/${k}, is also accepted.`, `-\\frac{${n}}{${k}}`)
      ],
      hints: ["Count the minus sign as one of the six characters.", `Divide $${n} \\div ${k}$ and write down at least five digits. How many characters can you use after the minus sign?`],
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
        ...(twist
          ? ([
              [x, "wrong_target_quantity", "That is $x$; the question asks for the expression."],
              [c, "+wrong_target_quantity", `That is the value of $${lin(a, b)}$. The question asks for $${lin(k, m)}$.`],
              [k * x, "+substitution_slip", `That is $${k}x$. Now ${m < 0 ? `subtract ${-m}` : `add ${m}`}.`],
              [k * (x + m), "+substitution_slip", `Multiply $x$ by ${k} first. The ${Math.abs(m)} is not multiplied by ${k}.`],
              [k * x - m, "+equation_sign_slip", `The expression ${m < 0 ? `subtracts ${-m}` : `adds ${m}`}. This does the opposite.`],
              [k + x + m, "+substitution_slip", `$${k}x$ means ${k} times $x$, not ${k} plus $x$.`]
            ] as Array<[number, string, string]>)
          : ([
              [a * x, "+inverse_operation_mixup", `That is $${a}x$. Divide by ${a} to finish.`],
              [a * x - a, "+inverse_operation_mixup", `$x$ is multiplied by ${a}, so divide by ${a}. Do not subtract it.`],
              [a * x + a, "+inverse_operation_mixup", `$x$ is multiplied by ${a}, so divide by ${a}. Do not add it.`],
              [a * a * x, "+inverse_operation_mixup", `$x$ is multiplied by ${a}, so divide by ${a}. Do not multiply again.`],
              ...(b === 0 ? [] : [
                [-x, "+equation_sign_slip", `Check the signs. Substitute this into $${lin(a, b)}$ and see whether you get ${c}.`],
                [-a * x, "+equation_sign_slip", `The sign is reversed, and you still need to divide by ${a}.`],
                ...(b % a === 0 ? [[c / a - b, "+partial_term_operation", `When you divide by ${a}, divide every term, including the ${Math.abs(b)}.`]] : []),
                ...((2 * b) % a === 0 ? [[(c + b) / a, "+inverse_operation_mixup", `${undo(b)} first. This does the opposite.`]] : [])
              ])
            ] as Array<[number, string, string]>))
      ]),
      steps: [
        ...(b === 0 ? [] : [st(`${undo(b)}.`, `${a}x = ${c} ${sg(-b)} = ${a * x}`)]),
        ...div(a, a * x),
        st("Check it in the equation. Testing a choice works the same way.", `${a}(${x})${b === 0 ? "" : ` ${sg(b)}`} = ${c}`),
        ...(twist ? [st("The question asks for a different expression, so substitute again.", `${subAt([k, m], x)} = ${asked}`)] : [])
      ],
      hints: ["Plug a clean choice in and see if it satisfies the equation.", `${b === 0 ? `Divide both sides by ${a}.` : `To solve directly, ${undo(b).toLowerCase()}: $${a}x = ${c} ${sg(-b)}$.`}${twist ? ` Find $x$ first, and then use it in $${lin(k, m)}$.` : ""}`],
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
      type Slip = [number, string, string];
      /** The two lines through `(x0, y0)`, and the slips that lead to each wrong choice. */
      const draw = () => {
        const [x0, y0] = [rng.int(-6, 8), rng.int(-6, 8)];
        const [a, c] = pickDistinct(rng, -4, 5, 2).filter((v) => v !== 0).length >= 2 ? (pickDistinct(rng, -4, 5, 2) as [number, number]) : ([1, -2] as [number, number]);
        return lines(x0, y0, a === c ? a + 1 : a, c);
      };
      const lines = (x0: number, y0: number, aa: number, c: number) => {
        const [b, d] = [y0 - aa * x0, y0 - c * x0];
        const slips = (askX: boolean): Slip[] => {
          const key = askX ? x0 : y0;
          return [
            [askX ? y0 : x0, "wrong_coordinate_reported", askX ? "That is the $y$-coordinate." : "That is the $x$-coordinate."],
            [x0 + y0, "+wrong_coordinate_reported", "That adds the two coordinates."],
            [b, "+wrong_point_read", "That is where the first line crosses the $y$-axis. Click the dot where the two lines cross."],
            [d, "+wrong_point_read", "That is where the second line crosses the $y$-axis. Click the dot where the two lines cross."],
            ...(aa !== 0 && b % aa === 0 ? [[-b / aa, "+wrong_point_read", "That is where the first line crosses the $x$-axis. Click the dot where the two lines cross."] as [number, string, string]] : []),
            [aa, "+slope_vs_intercept_swap", "That is the slope of the first line, not a coordinate."],
            [c, "+slope_vs_intercept_swap", "That is the slope of the second line, not a coordinate."],
            [aa + b, "+wrong_point_read", "That is the height of the first line at $x = 1$. Click the dot where the two lines cross."],
            ...(key === 0 ? [] : [[-key, "+equation_sign_slip", "Check the sign of the coordinate."] as [number, string, string]])
          ];
        };
        return { x0, y0, aa, b, c, d, slips };
      };
      // On the y-axis, and with some small numbers, the usual misreadings repeat each other. Draw again there.
      const enough = (l: ReturnType<typeof lines>, askX: boolean) => new Set(l.slips(askX).map(([v]) => v).filter((v) => v !== (askX ? l.x0 : l.y0))).size >= 3;
      const { x0, y0, aa, b, c, d, slips } = sample(() => {
        const l = draw();
        return l.x0 !== 0 && enough(l, true) && enough(l, false) ? l : null;
      }, () => lines(2, 3, 1, -2));
      const askX = rng.next() < 0.5;
      const key = askX ? x0 : y0;
      return {
        stem: `In Desmos you graph $y = ${lin(aa, b)}$ and $y = ${lin(c, d)}$. What is the ${askX ? "$x$" : "$y$"}-coordinate of their intersection point?`,
        variant,
        band: 1,
        answer: String(key),
        choices: numeric(R(key), slips(askX)),
        steps: [
          st("The lines cross where the two expressions for $y$ are equal.", `${lin(aa, b)} = ${lin(c, d)}`),
          st("Collect the $x$ terms on one side and the numbers on the other.", `${co(aa - c)} = ${d - b}`),
          ...div(aa - c, d - b),
          st("Substitute into the first equation to find $y$.", `y = ${chain(subAt([aa, b], x0), y0)}`),
          st(`In Desmos, click the gray dot to read the same point. The question asks for the ${askX ? "$x$" : "$y$"}-coordinate.`, `(${x0}, ${y0}) \\Rightarrow ${askX ? `x = ${x0}` : `y = ${y0}`}`)
        ],
        hints: ["Which coordinate does the question ask for?", `Both equations give the same $y$ where the lines cross, so $${lin(aa, b)} = ${lin(c, d)}$.`],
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
          [h, "+wrong_point_read", "That is where the left side's graph crosses the $x$-axis. Read the dot where the two graphs cross."],
          [d, "+wrong_point_read", "That is where the right side's graph crosses the $y$-axis. Read the dot where the two graphs cross."],
          [-a * h, "+wrong_point_read", "That is where the left side's graph crosses the $y$-axis. Read the dot where the two graphs cross."],
          [t0 + a * (t0 - h), "+wrong_coordinate_reported", "That adds the two coordinates."],
          [a, "+slope_vs_intercept_swap", "That is the slope of the left side's graph, not a coordinate."],
          [c, "+slope_vs_intercept_swap", "That is the slope of the right side's graph, not a coordinate."]
        ]),
        steps: [
          st(`Replace $${v}$ with $x$ and graph each side of the equation.`, `y = ${a}(x - ${h}),\\quad y = ${lin(c, d)}`),
          st("Click the gray dot where the graphs cross.", `(${t0}, ${a * (t0 - h)})`),
          st(`The $x$-coordinate is the value of $${v}$.`, `${v} = ${t0}`),
          st("Check it in the original equation.", `${a}(${t0} - ${h}) = ${a * (t0 - h)},\\quad ${subAt([c, d], t0)} = ${a * (t0 - h)}`)
        ],
        hints: ["Desmos asks for a slider on any letter other than $x$ — swap it.", `Type $y = ${a}(x - ${h})$ and $y = ${lin(c, d)}$. Which coordinate of the crossing point is the value of $${v}$?`],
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
          { label: `$x = -${a}$`, tag: "+factor_root_sign_flip", fb: `The factor $x - ${a}$ is zero at $x = ${a}$, not at $x = -${a}$.` },
          { label: "$x = 0$", tag: "+rational_hole_hidden_desmos", fb: `Set the denominator equal to 0, not $x$. At $x = 0$ both expressions equal ${a}.` },
          { label: `$x = ${a * a}$`, tag: "+rational_hole_hidden_desmos", fb: `That number comes from the numerator. Set the denominator, $x - ${a}$, equal to 0.` }
        ]
      },
      steps: [
        st("Factor the numerator.", `\\frac{x^2 - ${a * a}}{x - ${a}} = \\frac{(x - ${a})(x + ${a})}{x - ${a}}`),
        st(`The factor $x - ${a}$ cancels, which is why the graphs look the same. The first expression has no value when that factor is 0.`, `x - ${a} = 0 \\Rightarrow x = ${a}`),
        st(`At $x = ${a}$ the first expression is $\\frac{0}{0}$, which is undefined, but the second has a value. The graph has a hole there that Desmos does not show.`, `x + ${a} = ${a} + ${a} = ${2 * a}`)
      ],
      hints: ["Which $x$ makes the denominator zero?", `Factor the numerator: $x^2 - ${a * a} = (x - ${a})(x + ${a})$. Which factor cancels, and when is that factor 0?`],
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

/** Whole-number choices, with the right answer equally likely in every place the mistakes allow. */
const evenly = (rng: Rng, key: number, wrong: Wrong) => {
  const usable = distinct(R(key), wrong.filter(([v]) => typeof v === "number" && v > 0));
  if (!usable) throw new Error("U0.S5 needs three different wrong answers");
  return numeric(R(key), spread(rng, R(key), usable));
};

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
        { latex: `${rate}n = ${total} - ${fee} = ${total - fee}`, annotation: `Subtract the ${fee} fixed amount.` },
        { latex: `n = \\frac{${total - fee}}{${rate}} = ${n}`, annotation: `Divide by ${rate}.` }
      ];
      return {
        stem: `${thing.who} costs $\\$${fee}$ to start plus $\\$${rate}$ per ${thing.unit}. The total bill is $\\$${total}$. For how many ${thing.units} was it used?`,
        variant,
        band: 3,
        answer: String(n),
        choices: evenly(rng, n, [
          [Math.ceil(total / rate), "word_rate_vs_fixed_swap", "Take out the one-time amount before dividing by the rate."],
          [rate * n, "+wrong_target_quantity", `That is the dollars left after the one-time amount. Divide by the $\\$${rate}$ rate.`],
          [n + 1, "+word_rate_vs_fixed_swap", `The $\\$${fee}$ is only the starting charge. It does not pay for a first ${thing.unit}.`],
          [Math.round((total + fee) / rate), "+word_rate_vs_fixed_swap", "Subtract the one-time amount from the total. This adds it."],
          [n - 1, "word_rate_vs_fixed_swap", `This takes out one $\\$${rate}$ charge along with the $\\$${fee}$. Only the $\\$${fee}$ is paid once.`],
          [Math.round((total - fee) / (fee + rate)), "word_rate_vs_fixed_swap", `The $\\$${fee}$ is already taken out. Divide what is left by $\\$${rate}$ only.`],
          [Math.round(total / (fee + rate)), "+word_rate_vs_fixed_swap", "The one-time amount is paid once, so do not add it to the rate."],
          [Math.round((total - rate) / fee), "+word_rate_vs_fixed_swap", `This trades the two amounts. The $\\$${rate}$ repeats, and the $\\$${fee}$ is paid once.`]
        ]),
        steps,
        fadedSteps: faded(steps),
        hints: ["Which amount is paid once and which repeats?", `Take the one-time $\\$${fee}$ out of the $\\$${total}$ total. What is left was charged at $\\$${rate}$ per ${thing.unit}.`],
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
      { latex: `${rate}n \\le ${budget} - ${fee} = ${budget - fee}`, annotation: "Subtract the fixed amount." },
      { latex: `n \\le \\frac{${budget - fee}}{${rate}}`, annotation: `Divide by ${rate}.` },
      { latex: `n = ${maxN}:\\ ${fee} + ${rate}(${maxN}) = ${fee + rate * maxN} \\le ${budget}`, annotation: "Take the greatest whole number that stays within the budget, and check it." }
    ];
    return {
      stem: `${thing.who} costs $\\$${fee}$ to start plus $\\$${rate}$ per ${thing.unit}. A budget allows no more than $\\$${budget}$. What is the greatest whole number of ${thing.units} possible?`,
      variant,
      band: 4,
      answer: String(maxN),
      choices: evenly(rng, maxN, [
        [maxN + 1, "word_at_least_vs_at_most", "A ceiling means round down, not up."],
        [Math.floor(budget / rate), "word_rate_vs_fixed_swap", "Subtract the one-time amount first."],
        [budget - fee, "+wrong_target_quantity", `That is the dollars left after the one-time amount. Divide by the $\\$${rate}$ rate.`],
        [Math.floor((budget + fee) / rate), "+word_rate_vs_fixed_swap", "Subtract the one-time amount from the budget. This adds it."],
        [maxN - 1, "word_rate_vs_fixed_swap", `This takes out one $\\$${rate}$ charge along with the $\\$${fee}$. Only the $\\$${fee}$ is paid once.`],
        [Math.floor((budget - fee) / (fee + rate)), "word_rate_vs_fixed_swap", `The $\\$${fee}$ is already taken out. Divide what is left by $\\$${rate}$ only.`],
        [Math.floor(budget / (fee + rate)), "+word_rate_vs_fixed_swap", "The one-time amount is paid once, so do not add it to the rate."],
        [Math.floor((budget - rate) / fee), "+word_rate_vs_fixed_swap", `This trades the two amounts. The $\\$${rate}$ repeats, and the $\\$${fee}$ is paid once.`]
      ]),
      steps,
      fadedSteps: faded(steps),
      hints: ["Does \"no more than\" set a floor or a ceiling?", `Write $${fee} + ${rate}n \\le ${budget}$. Then take the one-time amount out of the budget.`],
      wordScaffold: scaffold({
        target: `the greatest whole number of ${thing.units}`,
        units: thing.units,
        clues: [
          { text: `$\\$${fee}$ to start`, role: "start (once)", math: String(fee) },
          { text: `$\\$${rate}$ per ${thing.unit}`, role: "rate (repeats)", math: `${rate}n` },
          { text: `no more than $\\$${budget}$`, role: "ceiling", math: `\\le ${budget}` }
        ],
        variable: { good: `$n$ = number of ${thing.units}`, bad: `$n$ = the budget` },
        anchor: { prompt: `What would 2 ${thing.units} cost?`, answer: String(fee + 2 * rate) },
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
