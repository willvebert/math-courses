/** Unit 2 generators: systems, word models, constants, feasible regions, strategy triage. */
import { Rational } from "@vdm/math-kernel";
import { R, choiceIntegrity, co, faded, fits, gcd, metaOf, numeric, par, rs, sample, scaffold, tex, type Draft, type Step, type SkillGen } from "./kit.ts";
import { div, pairAt, st } from "./kit2.ts";

/** `a x + b y` with clean signs. */
function eq2(a: number, b: number, x = "x", y = "y"): string {
  const t = (c: number, v: string, first: boolean) => {
    const mag = Math.abs(c) === 1 ? v : `${Math.abs(c)}${v}`;
    return first ? (c < 0 ? `-${mag}` : mag) : `${c < 0 ? "-" : "+"} ${mag}`;
  };
  if (a === 0) return t(b, y, true);
  if (b === 0) return t(a, x, true);
  return `${t(a, x, true)} ${t(b, y, false)}`;
}

/* ---------- U2.S1 · solving systems ---------- */

/** Elimination, written out: finds `x` (cancels `y`) or `y` (cancels `x`). Every coefficient is nonzero. */
export function eliminate(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number, find: "x" | "y"): { hint: string; steps: Step[] } {
  const [p, q] = find === "x" ? [b1, b2] : [a1, a2];
  const [keep1, keep2] = find === "x" ? [a1, a2] : [b1, b2];
  const g = gcd(p, q);
  const [m1, m2] = [Math.abs(q) / g, Math.abs(p) / g];
  const s = p * q < 0 ? 1 : -1;
  const gone = find === "x" ? "y" : "x";
  const by = (m: number, which: string) => `multiply the ${which} equation by ${m}`;
  const scale = [...(m1 > 1 ? [by(m1, "first")] : []), ...(m2 > 1 ? [by(m2, "second")] : [])].join(" and ");
  const matched = s > 0 ? `the $${gone}$ terms are opposites` : `the $${gone}$ terms are the same`;
  const combine = s > 0 ? "add the equations" : "subtract the second equation from the first";
  const k = keep1 * m1 + s * keep2 * m2;
  return {
    hint: scale ? `${scale}. Then ${combine}.` : `${matched}, so ${combine}.`,
    steps: [
      ...(scale ? [st(`To cancel $${gone}$, ${scale}.`, `${eq2(a1 * m1, b1 * m1)} = ${c1 * m1},\\quad ${eq2(a2 * m2, b2 * m2)} = ${c2 * m2}`)] : []),
      st(`${combine[0]!.toUpperCase()}${combine.slice(1)}. The $${gone}$ terms cancel.`, `${co(k, find)} = ${c1 * m1} ${s > 0 ? "+" : "-"} ${par(c2 * m2)} = ${c1 * m1 + s * c2 * m2}`),
      ...div(k, c1 * m1 + s * c2 * m2, find)
    ]
  };
}

export const u2s1: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const x0 = rng.int(-6, 9);
        const y0 = rng.int(-6, 9);
        const [a1, b1, a2, b2] = [rng.nonZeroInt(-5, 6), rng.nonZeroInt(-5, 6), rng.nonZeroInt(-5, 6), rng.nonZeroInt(-5, 6)];
        if (a1 * b2 - a2 * b1 === 0) return null;
        const c1 = a1 * x0 + b1 * y0;
        const c2 = a2 * x0 + b2 * y0;
        const ask = rng.pick(["x", "y", "combo"] as const);
        const [p, q] = [rng.int(1, 4), rng.int(-3, 4)];
        const comboVal = p * x0 + q * y0;
        const value = ask === "x" ? x0 : ask === "y" ? y0 : comboVal;
        if (ask === "combo" && (q === 0 || !fits(String(value)))) return null;
        const label = ask === "combo" ? `$${eq2(p, q)}$` : `$${ask}$`;
        const E = eliminate(a1, b1, c1, a2, b2, c2, ask === "y" ? "y" : "x");
        return {
          stem: `$$\\begin{aligned} ${eq2(a1, b1)} &= ${c1} \\\\ ${eq2(a2, b2)} &= ${c2} \\end{aligned}$$ The system of equations above has solution $(x, y)$. What is the value of ${label}?`,
          variant: ask,
          band: ask === "combo" ? 3 : 2,
          spr: true,
          answer: String(value),
          steps: [
            ...E.steps,
            ...(ask === "combo" ? [st(`Substitute $x = ${x0}$ into the first equation to find $y$.`, `${pairAt(a1, x0, b1, "y")} = ${c1} \\Rightarrow y = ${y0}`), st("Substitute both values into the expression the question asks for.", `${pairAt(p, x0, q, y0)} = ${value}`)] : []),
            st("To check, graph both lines in Desmos and click the gray dot.", `(x, y) = (${x0}, ${y0})`)
          ],
          hints: ["Which quantity does the question ask for: $x$, $y$ or a combination?", `To find $${ask === "y" ? "y" : "x"}$, cancel $${ask === "y" ? "x" : "y"}$: ${E.hint}`],
          traps: ask === "combo" ? [{ tag: "wrong_coordinate_reported", match: String(x0), feedback: "That is $x$; the question asks for the combination." }].filter((t) => String(value) !== t.match) : [{ tag: "wrong_coordinate_reported", match: String(ask === "x" ? y0 : x0), feedback: ask === "x" ? "That is $y$." : "That is $x$." }].filter((t) => String(value) !== t.match),
          params: { ask, a1, b1, c1, a2, b2, c2, p, q },
          refresherId: "REF.DESMOS_HACKS"
        };
      },
      () => ({ stem: "$$\\begin{aligned} x + y &= 7 \\\\ x - y &= 1 \\end{aligned}$$ The system above has solution $(x, y)$. What is the value of $x$?", variant: "x", band: 1, spr: true, answer: "4", steps: [st("Add the equations. The $y$ terms cancel.", "2x = 7 + 1 = 8"), st("Divide both sides by 2.", "x = \\frac{8}{2} = 4")], hints: ["Which quantity does the question ask for: $x$, $y$ or a combination?", "The $y$ terms are opposites, so add the equations."], params: { ask: "x", a1: 1, b1: 1, c1: 7, a2: 1, b2: -1, c2: 1, p: 1, q: 1 } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const ans = Number(p.answer.canonical);
    // Brute-force the integer solution over a wide grid, then read the asked quantity.
    let sol: [number, number] | null = null;
    let count = 0;
    for (let x = -30; x <= 30; x++)
      for (let y = -30; y <= 30; y++)
        if (q.a1 * x + q.b1 * y === q.c1 && q.a2 * x + q.b2 * y === q.c2) {
          sol = [x, y];
          count++;
        }
    if (!sol || count !== 1) return false;
    const asked = q.ask === "x" ? sol[0] : q.ask === "y" ? sol[1] : q.p * sol[0] + q.q * sol[1];
    return asked === ans;
  }
};

/* ---------- U2.S2 · systems word problems ---------- */

const SETTINGS = [
  { a: "adult tickets", c: "child tickets", a1: "adult ticket", c1: "child ticket", pa: [12, 15, 18, 20], pc: [5, 6, 8, 9], thing: "A theater" },
  { a: "regular drinks", c: "large drinks", a1: "regular drink", c1: "large drink", pa: [3, 4, 5], pc: [6, 7, 8], thing: "A cafe" },
  { a: "student passes", c: "family passes", a1: "student pass", c1: "family pass", pa: [4, 5, 6], pc: [12, 14, 15], thing: "A museum" }
];

export const u2s2: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const s = rng.pick(SETTINGS);
        const pa = rng.pick(s.pa);
        const pc = rng.pick(s.pc);
        if (pa === pc) return null;
        const a0 = rng.int(8, 40);
        const c0 = rng.int(8, 40);
        if (a0 === c0) return null;
        const T = a0 + c0;
        const Rv = pa * a0 + pc * c0;
        const askFirst = rng.next() < 0.5;
        const key = askFirst ? a0 : c0;
        const steps = [
          { latex: `a + c = ${T}`, annotation: "Count equation." },
          { latex: `${pa}a + ${pc}c = ${Rv}`, annotation: "Value equation." },
          { latex: askFirst ? `${pa}a + ${pc}(${T} - a) = ${Rv}` : `${pa}(${T} - c) + ${pc}c = ${Rv}`, annotation: `Substitute $${askFirst ? "c" : "a"} = ${T} - ${askFirst ? "a" : "c"}$.` },
          { latex: askFirst ? `${pa}a + ${pc * T} - ${pc}a = ${Rv}` : `${pa * T} - ${pa}c + ${pc}c = ${Rv}`, annotation: "Distribute." },
        { latex: `${co(askFirst ? pa - pc : pc - pa, askFirst ? "a" : "c")} = ${Rv} - ${(askFirst ? pc : pa) * T} = ${Rv - (askFirst ? pc : pa) * T}`, annotation: "Collect like terms, and move the number to the other side." },
          ...div(askFirst ? pa - pc : pc - pa, Rv - (askFirst ? pc : pa) * T, askFirst ? "a" : "c")
        ];
        return {
          stem: `${s.thing} sold $${T}$ items in all, ${s.a} and ${s.c}, earning $\\$${Rv}$. Each ${s.a1} cost $\\$${pa}$ and each ${s.c1} cost $\\$${pc}$. How many ${askFirst ? s.a : s.c} were sold?`,
          variant: askFirst ? "first" : "second",
          band: 3,
          answer: String(key),
          choices: numeric(R(key), [
            [askFirst ? c0 : a0, "wrong_target_quantity", "That is the other quantity; re-read what the question asks."],
            [Math.round(T / 2), "+one_condition_only", `Equal counts would match the ${T} items, but not the $\\$${Rv}$.`],
            [Math.round(Rv / (pa + pc)), "+one_condition_only", `This assumes equal counts and uses only the $\\$${Rv}$. The counts must also add to ${T}.`],
            [Math.round(Rv / (askFirst ? pa : pc)), "+one_condition_only", `This treats all $\\$${Rv}$ as money from ${askFirst ? s.a : s.c}.`],
            [Math.abs(a0 - c0), "+wrong_target_quantity", "That is the difference between the two counts."]
          ]),
          steps,
          fadedSteps: faded(steps),
          hints: ["Write one equation for the count and one for the money.", `The count gives $a + c = ${T}$, so $${askFirst ? "c" : "a"} = ${T} - ${askFirst ? "a" : "c"}$. Put that into $${pa}a + ${pc}c = ${Rv}$.`],
          wordScaffold: scaffold({
            target: `the number of ${askFirst ? s.a : s.c}`,
            units: askFirst ? s.a : s.c,
            clues: [
              { text: `$${T}$ items in total`, role: "count constraint", math: `a + c = ${T}` },
              { text: `$\\$${pa}$ and $\\$${pc}$ each`, role: "rates (repeat)", math: `${pa}a + ${pc}c` },
              { text: `earning $\\$${Rv}$`, role: "value constraint", math: `= ${Rv}` }
            ],
            variable: { good: `$a$ = ${s.a}, $c$ = ${s.c}`, bad: "$a$ = total money, $c$ = total items" },
            anchor: { prompt: `If 5 were ${s.a}, how many would be ${s.c}?`, answer: String(T - 5) },
            translation: [
              { english: "total count", math: `a + c = ${T}` },
              { english: "total value", math: `${pa}a + ${pc}c = ${Rv}` }
            ],
            model: { canonical: `a+c=${T};${pa}a+${pc}c=${Rv}`, latex: `a + c = ${T},\\ ${pa}a + ${pc}c = ${Rv}` },
            sanity: { q: "Do your two counts add to the total?", a: "yes" }
          }),
          params: { T, Rv, pa, pc, askFirst, a0, c0 },
          refresherId: "REF.WORD_TRANSLATOR"
        };
      },
      () => ({
        stem: "A theater sold $40$ items in all, adult tickets and child tickets, earning $\\$368$. Each adult ticket cost $\\$12$ and each child ticket cost $\\$5$. How many adult tickets were sold?",
        variant: "first",
        band: 3,
        answer: "24",
        choices: numeric(R(24), [[16, "wrong_target_quantity", "That is the child count."], [20, "+one_condition_only", "Equal counts would match the 40 items, but not the $\\$368$."], [31, "+one_condition_only", "This treats all $\\$368$ as money from adult tickets."], [8, "+wrong_target_quantity", "That is the difference between the two counts."]]),
        steps: [
          st("Let $a$ be the adult tickets and $c$ the child tickets.", "a + c = 40,\\quad 12a + 5c = 368"),
          st("Multiply the first equation by 5, and subtract it from the second.", "12a - 5a = 368 - 5(40) \\Rightarrow 7a = 168"),
          st("Divide both sides by 7.", "a = \\frac{168}{7} = 24")
        ],
        hints: ["Write one equation for the count and one for the money.", "The equations are $a + c = 40$ and $12a + 5c = 368$. Cancel $c$."],
        params: { T: 40, Rv: 368, pa: 12, pc: 5, askFirst: true, a0: 24, c0: 16 }
      })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    let found: number[] | null = null;
    for (let a = 0; a <= q.T; a++) if (q.pa * a + q.pc * (q.T - a) === q.Rv) found = [a, q.T - a];
    if (!found) return false;
    const key = q.askFirst ? found[0] : found[1];
    return p.choices?.find((c) => c.isCorrect)?.latex === String(key) && choiceIntegrity(p);
  }
};

/* ---------- U2.S3 · systems with constants k ---------- */

export const u2s3: SkillGen = {
  make(rng) {
    const variant = rng.pick(["nosol", "nosol", "inf"] as const);
    if (variant === "nosol") {
      return sample<Draft>(
        () => {
          const n = rng.pick([2, 3, 4, 5, 6]);
          const m = rng.int(2, 9);
          const b = rng.int(1, 9);
          if ((m * b) % n !== 0) return null;
          const k = (m * b) / n;
          const c1 = rng.int(-12, 20);
          let c2 = rng.int(-12, 20);
          if (c1 * n === c2 * b) c2 += 1;
          const swap = rng.next() < 0.5;
          const second = swap ? `${eq2(0, n)} ${m < 0 ? "-" : "+"} ${Math.abs(m)}x` : eq2(m, n);
          return {
            stem: `$$\\begin{aligned} kx + ${co(b, "y")} &= ${c1} \\\\ ${second} &= ${c2} \\end{aligned}$$ In the system of equations above, $k$ is a constant. The system has no solution. What is the value of $k$?`,
            variant,
            band: swap ? 6 : 5,
            spr: true,
            answer: String(k),
            steps: [
              ...(swap ? [st("Put the second equation in the same order as the first.", `${eq2(m, n)} = ${c2}`)] : []),
              st("No solution means the lines are parallel, so the ratios of the coefficients are equal.", `\\frac{k}{${m}} = \\frac{${b}}{${n}}`),
              st(`Multiply both sides by ${m}.`, `k = \\frac{${b}\\cdot ${m}}{${n}} = ${k}`),
              st("Check that the constants do not have the same ratio. If they did, the lines would be identical.", `\\frac{${c1}}{${c2}} \\ne \\frac{${b}}{${n}}`)
            ],
            hints: ["Line up both equations as $Ax + By = C$ before comparing ratios.", `Match $x$ with $x$ and $y$ with $y$: compare $\\frac{k}{${m}}$ with $\\frac{${b}}{${n}}$.`],
            traps: [{ tag: "system_ratio_order_flip", match: rs(Rational.of(n * b, m)), feedback: "Compare $x$-coefficient to $x$-coefficient, not across." }].filter((t) => fits(t.match) && t.match !== String(k)),
            params: { variant, m, n, b, k, c1, c2 }
          };
        },
        () => ({ stem: "$$\\begin{aligned} kx + 2y &= 5 \\\\ 6x + 4y &= 7 \\end{aligned}$$ In the system of equations above, $k$ is a constant. The system has no solution. What is the value of $k$?", variant: "nosol", band: 5, spr: true, answer: "3", steps: [st("No solution means parallel lines, so the coefficients have equal ratios.", "\\frac{k}{6} = \\frac{2}{4}"), st("Multiply both sides by 6.", "k = 6\\cdot\\frac{2}{4} = 3"), st("The constants have a different ratio, so the lines are not the same.", "\\frac{5}{7} \\ne \\frac{2}{4}")], hints: ["What is true of the slopes when two lines never meet?", "Set the ratios of the coefficients equal: $\\frac{k}{6} = \\frac{2}{4}$."], params: { variant: "nosol", m: 6, n: 4, b: 2, k: 3, c1: 5, c2: 7 } })
      );
    }
    const lam = rng.pick([2, 3, 4, -1, -2]);
    const [a, b] = [rng.int(1, 6), rng.int(1, 6)];
    const c = rng.int(-9, 12);
    const pv = lam * c;
    return {
      stem: `$$\\begin{aligned} ${eq2(a, b)} &= ${c} \\\\ ${eq2(lam * a, lam * b)} &= p \\end{aligned}$$ In the system of equations above, $p$ is a constant. The system has infinitely many solutions. What is the value of $p$?`,
      variant,
      band: 4,
      spr: true,
      answer: String(pv),
      steps: [
        st("Compare the $x$ terms to find the multiplier.", `${co(lam * a)} = ${par(lam)}\\cdot ${co(a)}`),
        st("The $y$ terms use the same multiplier.", `${co(lam * b, "y")} = ${par(lam)}\\cdot ${co(b, "y")}`),
        st("For infinitely many solutions, the constants must use it too.", `p = ${par(lam)}\\cdot ${par(c)} = ${pv}`)
      ],
      hints: ["Infinitely many solutions means the equations are multiples of each other.", `Compare the $x$ terms. What number times $${co(a)}$ gives $${co(lam * a)}$?`],
      traps: [{ tag: "inf_vs_no_sol_confusion", match: String(c), feedback: "Scale the constant by the same multiple as the coefficients." }].filter((t) => t.match !== String(pv)),
      params: { variant, a, b, c, lam, pv }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const ans = Number(p.answer.canonical);
    if (m.variant === "nosol") {
      // Determinant zero, and the constants are inconsistent.
      return ans * q.n - q.m * q.b === 0 && q.c1 * q.n - q.c2 * q.b !== 0;
    }
    // Identical lines: a*(lam b) == b*(lam a) and the constant scales by lam.
    return q.a * (q.lam * q.b) === q.b * (q.lam * q.a) && ans === q.lam * q.c;
  }
};

/* ---------- U2.S4 · systems of inequalities & feasible regions ---------- */

type Pt = { x: number; y: number };

export const u2s4: SkillGen = {
  make(rng) {
    const things = [
      { a: "notebooks", c: "calculators" },
      { a: "chairs", c: "tables" },
      { a: "plants", c: "pots" }
    ];
    const th = rng.pick(things);
    const [pa, pc] = [rng.pick([2, 3, 4]), rng.pick([5, 6, 7])];
    const B = rng.pick([60, 72, 84, 96]);
    const N = rng.int(6, 12);
    const grid: Pt[] = [];
    for (let x = 0; x <= 20; x++) for (let y = 0; y <= 20; y++) grid.push({ x, y });
    const okBudget = (t: Pt) => pa * t.x + pc * t.y <= B;
    const okCount = (t: Pt) => t.x + t.y > N;
    const keys = grid.filter((t) => okBudget(t) && okCount(t));
    const boundary = grid.filter((t) => okBudget(t) && t.x + t.y === N);
    const overBudget = grid.filter((t) => !okBudget(t) && okCount(t));
    const tooFew = grid.filter((t) => okBudget(t) && t.x + t.y < N - 2);
    const key = rng.pick(keys);
    const pt = (t: Pt) => `(${t.x}, ${t.y})`;
    const bd = rng.pick(boundary);
    const ob = rng.pick(overBudget);
    const tf = rng.pick(tooFew);
    const steps = [
      st("\"No more than\" allows the limit itself.", `${pa}x + ${pc}y \\le ${B}`),
      st("\"More than\" does not allow the limit itself.", `x + y > ${N}`),
      st(`Rule out $${pt(bd)}$. It has exactly ${N} items, not more than ${N}.`, `${bd.x} + ${bd.y} = ${N}`),
      st(`Test $${pt(key)}$. It passes both, and no other choice does.`, `${pa}(${key.x}) + ${pc}(${key.y}) = ${pa * key.x + pc * key.y} \\le ${B},\\quad ${key.x} + ${key.y} = ${key.x + key.y} > ${N}`)
    ];
    return {
      stem: `A school buys $x$ ${th.a} at $\\$${pa}$ each and $y$ ${th.c} at $\\$${pc}$ each. It spends no more than $\\$${B}$ and buys more than $${N}$ items in all. Which $(x, y)$ is a possible purchase?`,
      variant: "context",
      band: 4,
      answer: pt(key),
      choices: {
        key: { latex: pt(key) },
        wrong: [
          { latex: pt(bd), tag: "dashed_boundary_included", fb: `Exactly ${N} items is not "more than ${N}".` },
          { latex: pt(ob), tag: "word_at_least_vs_at_most", fb: `That spends more than $\\$${B}$.` },
          { latex: pt(tf), tag: "+one_condition_only", fb: "That stays within the budget, but it buys too few items." },
          { latex: pt(rng.pick(overBudget)), tag: "+one_condition_only", fb: "That buys enough items, but it goes over the budget." }
        ]
      },
      steps,
      fadedSteps: faded(steps),
      hints: ["Test every point in both inequalities; mind strict versus non-strict.", `For each choice, $${pa}x + ${pc}y$ must be ${B} or less, and $x + y$ must be greater than ${N}.`],
      wordScaffold: scaffold({
        target: "a point that satisfies both conditions",
        clues: [
          { text: `no more than $\\$${B}$`, role: "ceiling (non-strict)", math: `${pa}x + ${pc}y \\le ${B}` },
          { text: `more than $${N}$ items`, role: "floor (strict)", math: `x + y > ${N}` }
        ],
        variable: { good: `$x$ = number of ${th.a}, $y$ = number of ${th.c}`, bad: "$x$ = cost, $y$ = items" },
        anchor: { prompt: `What does ${pt(bd)} cost?`, answer: String(pa * bd.x + pc * bd.y) },
        translation: [
          { english: "spends no more than", math: `${pa}x + ${pc}y \\le ${B}` },
          { english: "more than the count", math: `x + y > ${N}` }
        ],
        model: { canonical: `${pa}x+${pc}y<=${B};x+y>${N}`, latex: `${pa}x + ${pc}y \\le ${B},\\ x + y > ${N}` },
        sanity: { q: "Does the point satisfy BOTH inequalities?", a: "yes" }
      }),
      params: { pa, pc, B, N, pts: [key, bd, ob, tf].map((t) => ({ x: t.x, y: t.y })) },
      refresherId: "REF.WORD_TRANSLATOR"
    };
  },
  verify(p) {
    const q = metaOf(p).params;
    const inside = (t: Pt) => q.pa * t.x + q.pc * t.y <= q.B && t.x + t.y > q.N;
    const parsed = (p.choices ?? []).map((c) => {
      const mt = /^\((\d+), (\d+)\)$/.exec(c.latex ?? "");
      return mt ? { c, t: { x: Number(mt[1]), y: Number(mt[2]) } } : null;
    });
    if (parsed.some((x) => x === null)) return false;
    const good = parsed.filter((x) => x && inside(x.t));
    return good.length === 1 && good[0]?.c.isCorrect === true && (p.choices ?? []).length === 4;
  }
};

/* ---------- U2.S5 · systems strategy triage ---------- */

const ADD = "Add the two equations, then divide by the shared coefficient.";
const GRAPH = "Graph both equations in Desmos and click the gray intersection dot.";
const BRACKET = "Use a bracket regression: [L1, L2] ~ [R1, R2].";
const RATIO = "Set the coefficient ratios equal: a1/a2 = b1/b2.";
const HAND = "Substitute and expand by hand, step by step.";

/** Fast-path rule: recomputed by `verify()` from the stored scenario features. */
function bestPath(f: { askSum: boolean; sumsMatch: boolean; unknownConstant: boolean; ugly: boolean }): string {
  if (f.unknownConstant) return RATIO;
  if (f.askSum && f.sumsMatch) return ADD;
  if (f.ugly) return BRACKET;
  return GRAPH;
}

export const u2s5: SkillGen = {
  make(rng) {
    const kind = rng.pick(["add", "ugly", "const", "clean"] as const);
    let stem: string;
    let f: { askSum: boolean; sumsMatch: boolean; unknownConstant: boolean; ugly: boolean };
    let look: string;
    let why: Step[];
    if (kind === "add") {
      const s = rng.int(2, 7);
      const [a, b] = [rng.int(1, 5), rng.int(1, 5)];
      const x0 = rng.int(1, 9);
      const y0 = rng.int(1, 9);
      // eq1: a x + b y, eq2: b x + a y  -> sums (a+b)x + (a+b)y
      stem = `$$\\begin{aligned} ${eq2(a, b)} &= ${a * x0 + b * y0} \\\\ ${eq2(b, a)} &= ${b * x0 + a * y0} \\end{aligned}$$ What is the value of $x + y$? Which approach is fastest?`.replace("x + y", `x + y`);
      f = { askSum: true, sumsMatch: a + b === b + a, unknownConstant: false, ugly: false };
      void s;
      look = `Compare the numbers in front of $x$ (${a} and ${b}) with the numbers in front of $y$ (${b} and ${a}). What happens if you add the equations?`;
      why = [
        st("Add the two equations. Both letters get the same number in front.", `${a + b}x + ${a + b}y = ${(a + b) * (x0 + y0)}`),
        st(`Divide by ${a + b}. This gives $x + y$ without finding $x$ or $y$.`, `x + y = ${x0 + y0}`)
      ];
    } else if (kind === "ugly") {
      const [a, b] = [rng.pick([0.37, 0.42, 1.25]), rng.pick([1.42, 2.15, 0.84])];
      stem = `$$\\begin{aligned} ${a}m + ${b}n &= 5.1 \\\\ ${b}m - ${a}n &= 2.3 \\end{aligned}$$ What is the value of $m$ to the nearest hundredth? Which approach is fastest?`;
      f = { askSum: false, sumsMatch: false, unknownConstant: false, ugly: true };
      const value = (a * 5.1 + b * 2.3) / (a * a + b * b);
      look = `The numbers in front of $m$ and $n$ are ${a} and ${b}, and the answer must be rounded. How much work would that be by hand?`;
      why = [
        st("By hand, canceling $n$ means multiplying and adding several decimals.", `m = \\frac{${a}(5.1) + ${b}(2.3)}{${a}^2 + ${b}^2} \\approx ${value.toFixed(2)}`),
        st("In Desmos, one line does the same work and shows $m$.", `[${a}m + ${b}n,\\ ${b}m - ${a}n] \\sim [5.1,\\ 2.3]`)
      ];
    } else if (kind === "const") {
      const [m, n, b] = [rng.pick([6, 8, 9]), rng.pick([2, 3, 4]), rng.pick([2, 4, 6])];
      stem = `$$\\begin{aligned} kx + ${b}y &= 12 \\\\ ${m}x + ${n}y &= 15 \\end{aligned}$$ For which value of $k$ does the system have no solution? Which approach is fastest?`;
      f = { askSum: false, sumsMatch: false, unknownConstant: true, ugly: false };
      look = `No solution means the lines are parallel. Look at $k$ and ${m} in front of $x$, and ${b} and ${n} in front of $y$. What must be true of them?`;
      why = [
        st("Parallel lines have matching ratios of coefficients.", `\\frac{k}{${m}} = \\frac{${b}}{${n}}`),
        st(`Multiply by ${m}. One short equation gives $k$.`, `k = \\frac{${b}\\cdot ${m}}{${n}} = ${tex(R(b * m, n))}`)
      ];
    } else {
      const [x0, y0] = [rng.int(-5, 8), rng.int(-5, 8)];
      const [a1, b1, a2, b2] = [3, 2, 2, -5];
      stem = `$$\\begin{aligned} ${eq2(a1, b1)} &= ${a1 * x0 + b1 * y0} \\\\ ${eq2(a2, b2)} &= ${a2 * x0 + b2 * y0} \\end{aligned}$$ What is the value of $x$? Which approach is fastest?`;
      f = { askSum: false, sumsMatch: false, unknownConstant: false, ugly: false };
      const [r1, r2] = [a1 * x0 + b1 * y0, a2 * x0 + b2 * y0];
      look = `The question asks for $x$ alone, and every other number is given. Compare the steps you would need to cancel $${co(b1, "y")}$ and $${co(b2, "y")}$ with the other choices.`;
      why = [
        st("By hand, canceling $y$ takes several steps: multiply the first equation by 5 and the second by 2, add, and divide.", `19x = ${5 * r1 + 2 * r2} \\Rightarrow x = ${x0}`),
        st("On a graph, the lines cross at one point, and its $x$-coordinate is the answer. You can type both equations as they are.", `(${x0}, ${y0})`)
      ];
    }
    const key = bestPath(f);
    const pool = [ADD, GRAPH, BRACKET, RATIO, HAND].filter((s) => s !== key);
    return {
      stem,
      variant: kind,
      band: 5,
      answer: key,
      choices: {
        key: { label: key },
        wrong: pool.map((label) => ({ label, tag: label === GRAPH && kind === "add" ? "desmos_time_sink_m1" : "+strategy_method_mismatch", fb: "A faster guaranteed path exists for this system." }))
      },
      steps: [
        ...why,
        st(`Fastest approach: ${key}`)
      ],
      hints: ["What is asked, and how ugly are the numbers?", look],
      params: { kind, ...f },
      refresherId: "REF.DESMOS_HACKS"
    };
  },
  verify(p) {
    const q = metaOf(p).params;
    const key = p.choices?.find((c) => c.isCorrect)?.label;
    return key === bestPath(q as { askSum: boolean; sumsMatch: boolean; unknownConstant: boolean; ugly: boolean }) && choiceIntegrity(p);
  }
};
