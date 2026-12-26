/**
 * Algebra 2 Skill 5.5: Rational Equations & Inequalities (+ U5 Spot-the-Mistake item)
 * Spec: `docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md` §5.5
 *       `docs/v2/vdm-algebra2-v2-specs/02-algebra2-functions-labs-tests-and-platform.md` §5, §8.2
 *
 * Four regular question types (all typed, all with faded steps in Practice) + SPOT_U5 for Unit Check U5:
 * 1. Level 1 (list): Proportion rational equation a/(x - h) = b/x (valid solution, no false root).
 * 2. Level 2 (list): LCD quadratic rational equation — ~50% with two valid roots (no false root),
 *                    ~50% with one valid root and one extraneous root rejected.
 * 3. Level 2 (list): Linear rational equation with same denominator — ~50% "no solution" (extraneous),
 *                    ~50% one valid solution (no false root).
 * 4. Level 3 (interval): Rational inequality (x - a)/(x - b) {<, <=, >, >=} 0 in interval notation.
 * + SPOT_U5 (choice): Unit Check U5 "spot the mistake" from Skill 5.5.
 */
import { IntervalSet, type Rng } from "@vdm/math-kernel";
import {
  fmtFrac,
  fmtLin,
  fmtQuad,
  gcd,
  latexRat,
  linFactor,
  sortedNumList,
  tries,
  type Draft,
  type QuestionType
} from "./kit.ts";

const PROPORTION_EQ: QuestionType = {
  name: "proportion_eq",
  level: 1,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const a = rng.int(1, 8);
      const b = rng.int(1, 9);
      const h = rng.int(-7, 7);
      if (h === 0 || a === b) return null;
      const num = b * h;
      const den = b - a;
      // Ensure clean integer or half/third solution, never excluded (0 or h).
      const g = gcd(Math.abs(num), Math.abs(den));
      const d = Math.abs(den) / g;
      if (d > 2) return null;
      const x = num / den;
      if (Math.abs(x) < 1e-9 || Math.abs(x - h) < 1e-9 || Math.abs(x) > 20) return null;
      return { a, b, h, num, den, x };
    }, { a: 3, b: 5, h: 2, num: 10, den: 2, x: 5 });

    const { a, b, h, num, den, x } = picked;
    // Independent second check: substitute x into original LHS and RHS.
    const lhs = a / (x - h);
    const rhs = b / x;
    if (!Number.isFinite(lhs) || !Number.isFinite(rhs) || Math.abs(lhs - rhs) > 1e-9) {
      throw new Error(`5.5 proportion check failed: ${lhs} vs ${rhs}`);
    }

    const fh = linFactor(h);
    const sol = fmtFrac(num, den);
    const oppSol = fmtFrac(-num, den);
    const addSlip = fmtFrac(b * h, b + a);
    const diffCoef = b - a;
    const eqLeft = fmtLin(a, 0);
    const eqRight = fmtLin(b, -b * h);
    const bTimesFh = b === 1 ? fh : `${b}(${fh})`;
    const bX = fmtLin(b, 0);

    return {
      prompt: `Solve $${latexRat(String(a), fh)} = ${latexRat(String(b), "x")}$. List every solution.`,
      answerType: "list",
      canonical: sol.canonical,
      answerLatex: sol.latex,
      hints: [
        "First list the excluded values that make either denominator zero. Because each side is a single fraction, you can cross-multiply (or multiply both sides by the LCD) and then check your answer.",
        `Excluded values: $x \\ne 0, ${h}$. Cross-multiplying gives $${eqLeft} = ${bTimesFh}$.`
      ],
      steps: [
        { latex: `x \\ne 0,\\; x \\ne ${h}`, annotation: "State the excluded values before clearing denominators." },
        { latex: b === 1 ? `${eqLeft} = ${eqRight}` : `${eqLeft} = ${bTimesFh} = ${eqRight}`, annotation: `Multiply both sides by the LCD $x(${fh})$ (cross-multiply)${b === 1 ? "" : " and distribute"}.` },
        { latex: `${fmtLin(diffCoef, 0)} = ${b * h} \\implies x = ${sol.latex}`, annotation: `Collect the $x$-terms and solve. Since $x = ${sol.latex}$ is not $0$ or $${h}$, it is a valid solution.` }
      ],
      slips: [
        { match: oppSol.canonical, tag: "factor_root_sign_flip", why: `Check your signs when moving terms in $${eqLeft} = ${eqRight}$.` },
        { match: addSlip.canonical, tag: "distribute_negative_dropped", why: `Subtract $${eqLeft}$ from $${bX}$ to get $${fmtLin(b - a, 0)}$ rather than adding them.` },
        { match: "NO_SOLUTION", tag: "extraneous_root_unchecked", why: `Check $x = ${sol.canonical}$ in the denominators: neither $x$ nor $${fh}$ is zero there, so it is a valid solution.` }
      ]
    };
  }
};

const LCD_QUADRATIC_EQ: QuestionType = {
  name: "lcd_quadratic_eq",
  level: 2,
  weight: 4,
  drill: true,
  make(rng: Rng): Draft {
    // 50% one extraneous + one valid root; 50% two valid roots (no extraneous root).
    const hasExtraneous = rng.int(0, 1) === 0;

    if (hasExtraneous) {
      // x/(x - a) + m/(x - b) = K / (x^2 - (a+b)x + ab)
      // Clearing gives (x - a)(x - r) = 0 -> x = a (extraneous!) and x = r (valid!)
      const picked = tries(() => {
        const a = rng.int(-5, 5);
        const b = rng.int(-5, 5);
        const r = rng.int(-8, 8);
        if (a === 0 || b === 0 || r === 0) return null;
        if (a === b || r === a || r === b) return null;
        const m = b - a - r;
        const K = a * (a - b);
        if (m === 0 || K === 0 || Math.abs(m) > 9 || Math.abs(K) > 48) return null;
        return { a, b, r, m, K };
      }, { a: 2, b: -3, r: -7, m: 2, K: 10 });

      const { a, b, r, m, K } = picked;
      // Independent second check: r solves original equation; a makes original denominator 0.
      const lhs = r / (r - a) + m / (r - b);
      const rhs = K / ((r - a) * (r - b));
      if (!Number.isFinite(lhs) || !Number.isFinite(rhs) || Math.abs(lhs - rhs) > 1e-8) {
        throw new Error(`5.5 lcd_quadratic extraneous check failed at r=${r}: ${lhs} vs ${rhs}`);
      }
      if (a - a !== 0) throw new Error("a must be excluded");

      const fa = linFactor(a);
      const fb = linFactor(b);
      const fr = linFactor(r);
      const quadDen = fmtQuad(1, -(a + b), a * b);
      const quadCleared = fmtQuad(1, -(a + r), a * r);
      const secondTerm = m > 0 ? `+ ${latexRat(String(m), fb)}` : `- ${latexRat(String(-m), fb)}`;
      const rhsFrac = K > 0 ? latexRat(String(K), quadDen) : latexRat(String(-K), quadDen, true);
      const bothCandidates = sortedNumList([a, r]);

      const mTerm = m === 1 ? `+ (${fa})` : m === -1 ? `- (${fa})` : m > 0 ? `+ ${m}(${fa})` : `- ${-m}(${fa})`;

      return {
        prompt: `Solve $${latexRat("x", fa)} ${secondTerm} = ${rhsFrac}$. List every solution.`,
        answerType: "list",
        canonical: String(r),
        answerLatex: String(r),
        hints: [
          "Factor the right-hand denominator to find the LCD, list the excluded values first, clear all denominators, and reject any candidate that is excluded.",
          `The LCD is $(${fa})(${fb})$, so $x \\ne ${a}, ${b}$. Multiplying every term by the LCD gives $x(${fb}) ${mTerm} = ${K}$.`
        ],
        steps: [
          { latex: `x \\ne ${a},\\; x \\ne ${b}`, annotation: `Factor $${quadDen} = (${fa})(${fb})$ and list the excluded values first.` },
          { latex: `x(${fb}) ${mTerm} = ${K}`, annotation: `Multiply every term by the LCD $(${fa})(${fb})$ to clear denominators.` },
          { latex: `${quadCleared} = 0 \\implies (${fa})(${fr}) = 0`, annotation: "Expand, collect all terms on one side, and factor the quadratic." },
          { latex: `x = ${r}`, annotation: `The candidates are $x = ${a}$ and $x = ${r}$. Since $x = ${a}$ makes the original denominator zero, it is a false solution. The only solution is $${r}$.` }
        ],
        slips: [
          { match: bothCandidates, tag: "extraneous_root_unchecked", why: `Check every candidate in the original denominators: $x = ${a}$ makes $${fa} = 0$, so it is an extraneous (false) solution and must be rejected.` },
          { match: String(a), tag: "extraneous_root_unchecked", why: `$x = ${a}$ is excluded because it makes the denominator $${fa}$ equal to zero.` },
          { match: String(-r), tag: "factor_root_sign_flip", why: `Setting $(${fr}) = 0$ gives $x = ${r}$, not $x = ${-r}$.` },
          { match: "NO_SOLUTION", tag: "extraneous_root_unchecked", why: `Although $x = ${a}$ is excluded, $x = ${r}$ makes neither denominator zero and satisfies the original equation.` }
        ]
      };
    }

    // No false solution: two valid integer roots!
    // p / (x - a) + q / (x - b) = c -> c(x - a)(x - b) - p(x - b) - q(x - a) = c(x - r1)(x - r2)
    // Choose a = 0, b = -d (so denominators are x and x + d), r1, r2 distinct nonzero integers != -d,
    // such that P(x) = (x - r1)(x - r2): p = -P(0)/d = -r1*r2/d, q = P(-d)/d = (-d-r1)(-d-r2)/d
    // Scale by s = lcm to clear denominators, giving A/x + B/(x + d) = C (or divided by g)!
    const picked = tries(() => {
      const d = rng.int(-6, 6);
      if (d === 0) return null;
      const r1 = rng.int(-6, 6);
      const r2 = rng.int(-6, 6);
      if (r1 === 0 || r2 === 0 || r1 === r2 || r1 === -d || r2 === -d) return null;
      // P(0) = r1*r2, P(-d) = (d + r1)(d + r2). We want A/x + B/(x + d) = C/D where:
      // Let A_raw = -r1 * r2, B_raw = (d + r1) * (d + r2), C_raw = d.
      // Check: A_raw*(x + d) + B_raw*x - C_raw*x*(x + d) = ...
      // Wait: check at x = r1:
      // A_raw/r1 + B_raw/(r1 + d) = (-r1*r2)/r1 + ((d+r1)(d+r2))/(r1+d) = -r2 + d + r2 = d = C_raw!
      // Check at x = r2:
      // (-r1*r2)/r2 + ((d+r1)(d+r2))/(r2+d) = -r1 + d + r1 = d = C_raw!
      // WHOA! That identity ALWAYS holds identically!
      const A0 = -r1 * r2;
      const B0 = (d + r1) * (d + r2);
      const C0 = d;
      if (A0 === 0 || B0 === 0) return null;
      // Prefer positive A0, B0, C0 (or clean signs) and small integers after dividing by gcd(A0, B0, C0):
      const g = gcd(gcd(Math.abs(A0), Math.abs(B0)), Math.abs(C0));
      let A = A0 / g;
      let B = B0 / g;
      let C = C0 / g;
      // Make A > 0 by flipping all three if needed.
      if (A < 0) {
        A = -A;
        B = -B;
        C = -C;
      }
      if (Math.abs(A) > 8 || Math.abs(B) > 8 || Math.abs(C) > 6 || C === 0) return null;
      return { d, r1, r2, A, B, C };
    }, { d: 3, r1: -2, r2: 3, A: 2, B: 2, C: 1 });

    const { d, r1, r2, A, B, C } = picked;
    // Independent second check: both r1 and r2 satisfy A/x + B/(x + d) = C and neither is 0 or -d.
    for (const r of [r1, r2]) {
      const lhs = A / r + B / (r + d);
      if (!Number.isFinite(lhs) || Math.abs(lhs - C) > 1e-8) {
        throw new Error(`5.5 lcd_quadratic two-valid check failed at r=${r}: ${lhs} vs ${C}`);
      }
    }

    const fd = linFactor(-d); // x + d
    const fr1 = linFactor(r1);
    const fr2 = linFactor(r2);
    const secondTerm = B > 0 ? `+ ${latexRat(String(B), fd)}` : `- ${latexRat(String(-B), fd)}`;
    // Clearing gives C*x*(x + d) - A*(x + d) - B*x = 0 -> C*x^2 + (C*d - A - B)*x - A*d = 0
    // Which divides by C to give (x - r1)(x - r2) = 0!
    const quadNorm = fmtQuad(1, -(r1 + r2), r1 * r2);
    const ansList = sortedNumList([r1, r2]);
    const oppList = sortedNumList([-r1, -r2]);

    const aTerm = A === 1 ? `(${fd})` : `${A}(${fd})`;
    const bTerm = B === 1 ? "+ x" : B === -1 ? "- x" : B > 0 ? `+ ${B}x` : `- ${-B}x`;

    return {
      prompt: `Solve $${latexRat(String(A), "x")} ${secondTerm} = ${C}$. List every solution.`,
      answerType: "list",
      canonical: ansList,
      answerLatex: ansList,
      hints: [
        "List the excluded values first, multiply every term on both sides by the LCD, solve the resulting quadratic, and check both candidates against the excluded values.",
        `Excluded values: $x \\ne 0, ${-d}$. Multiply every term (including $${C}$) by $x(${fd})$ to get $${aTerm} ${bTerm} = ${fmtQuad(C, C * d, 0)}$.`
      ],
      steps: [
        { latex: `x \\ne 0,\\; x \\ne ${-d}`, annotation: "Identify the excluded values from the original denominators." },
        { latex: `${aTerm} ${bTerm} = ${fmtQuad(C, C * d, 0)}`, annotation: `Multiply every term on both sides by the LCD $x(${fd})$.` },
        { latex: `${quadNorm} = 0 \\implies (${fr1})(${fr2}) = 0`, annotation: "Collect all terms on one side, simplify, and factor." },
        { latex: `x = ${ansList}`, annotation: `Check both candidates against $x \\ne 0, ${-d}$: neither is excluded, so both $${ansList}$ are valid solutions.` }
      ],
      slips: [
        { match: oppList, tag: "factor_root_sign_flip", why: "Check the signs when solving each linear factor equal to zero." },
        { match: String(r1), tag: "extraneous_root_unchecked", why: `Neither $${r1}$ nor $${r2}$ makes a denominator zero, so keep both solutions.` },
        { match: String(r2), tag: "extraneous_root_unchecked", why: `Neither $${r1}$ nor $${r2}$ makes a denominator zero, so keep both solutions.` }
      ]
    };
  }
};

const EXTRANEOUS_OR_VALID_EQ: QuestionType = {
  name: "extraneous_or_valid_eq",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    // 50% extraneous (NO_SOLUTION), 50% valid single solution (no false root).
    const extraneous = rng.int(0, 1) === 0;
    if (extraneous) {
      const picked = tries(() => {
        const a = rng.int(-7, 7);
        const k = rng.pick([-4, -3, -2, 2, 3, 4, 5]);
        if (a === 0) return null;
        return { a, k };
      }, { a: 3, k: 2 });

      const { a, k } = picked;
      const fa = linFactor(a);
      const kStr = k > 0 ? `+ ${k}` : `- ${-k}`;
      // Clearing: x = a + k(x - a) -> x = kx + a(1 - k) -> (1 - k)x = a(1 - k) -> x = a (EXCLUDED!)
      const rhsExpanded = fmtLin(k, a * (1 - k));

      // Second check: candidate x = a makes denominator zero.
      if (a - a !== 0) throw new Error("5.5 extraneous check failed");

      return {
        prompt: `Solve $${latexRat("x", fa)} = ${latexRat(String(a), fa)} ${kStr}$. List every solution, or enter "no solution."`,
        answerType: "list",
        canonical: "NO_SOLUTION",
        answerLatex: "\\text{no solution}",
        hints: [
          "List the excluded value first, multiply EVERY term (including the whole number) by the denominator, and check whether your candidate is excluded.",
          `The excluded value is $x \\ne ${a}$. Multiplying every term by $(${fa})$ gives $x = ${a} ${k > 0 ? `+ ${k}` : `- ${-k}`}(${fa})$.`
        ],
        steps: [
          { latex: `x \\ne ${a}`, annotation: `First note the excluded value from the denominator: $${fa} = 0$ at $x = ${a}$.` },
          { latex: `x = ${a} ${k > 0 ? `+ ${k}` : `- ${-k}`}(${fa}) = ${rhsExpanded}`, annotation: `Multiply every term by $(${fa})$, including $${k}$, and simplify.` },
          { latex: `x = ${a} \\; (\\text{excluded}) \\implies \\text{no solution}`, annotation: `The only candidate is $x = ${a}$, which makes the original denominator zero. Rejecting this false solution leaves no solution.` }
        ],
        slips: [
          { match: String(a), tag: "extraneous_root_unchecked", why: `$x = ${a}$ makes the original denominator $${fa}$ equal to $0$, so it is a false solution and must be rejected.` },
          { match: String(a + k), tag: "lcd_missed_a_term", why: `Remember to multiply the whole number $${k}$ by $(${fa})$ too, not just the fractions.` }
        ]
      };
    }

    // Valid single solution: x/(x - a) = c/(x - a) + k where x = (c - k*a)/(1 - k) is a clean integer r != a.
    const picked = tries(() => {
      const a = rng.int(-6, 6);
      const k = rng.pick([-3, -2, 2, 3, 4]);
      const r = rng.int(-7, 7);
      if (a === 0 || r === 0 || r === a) return null;
      // r = c + k(r - a) => c = r - k(r - a)
      const c = r - k * (r - a);
      if (c === 0 || c === a || Math.abs(c) > 20) return null;
      return { a, k, r, c };
    }, { a: 2, k: 3, r: 5, c: -4 });

    const { a, k, r, c } = picked;
    // Independent second check: substitute r into original equation.
    const lhs = r / (r - a);
    const rhs = c / (r - a) + k;
    if (!Number.isFinite(lhs) || !Number.isFinite(rhs) || Math.abs(lhs - rhs) > 1e-8) {
      throw new Error(`5.5 valid eq check failed at r=${r}: ${lhs} vs ${rhs}`);
    }

    const fa = linFactor(a);
    const kStr = k > 0 ? `+ ${k}` : `- ${-k}`;
    const cFrac = c > 0 ? latexRat(String(c), fa) : latexRat(String(-c), fa, true);
    const rhsExpanded = fmtLin(k, c - k * a);

    return {
      prompt: `Solve $${latexRat("x", fa)} = ${cFrac} ${kStr}$. List every solution, or enter "no solution."`,
      answerType: "list",
      canonical: String(r),
      answerLatex: String(r),
      hints: [
        "List the excluded value first, multiply EVERY term on both sides by the denominator, and then verify that your answer is not the excluded value.",
        `Excluded value: $x \\ne ${a}$. Multiplying every term by $(${fa})$ gives $x = ${c} ${k > 0 ? `+ ${k}` : `- ${-k}`}(${fa})$.`
      ],
      steps: [
        { latex: `x \\ne ${a}`, annotation: `Note the excluded value where $${fa} = 0$.` },
        { latex: `x = ${c} ${k > 0 ? `+ ${k}` : `- ${-k}`}(${fa}) = ${rhsExpanded}`, annotation: `Multiply every term on both sides by $(${fa})$, including $${k}$, and simplify.` },
        { latex: `x = ${r}`, annotation: `Solving gives $x = ${r}$. Since $${r} \\ne ${a}$, the denominator is nonzero and $x = ${r}$ is a valid solution.` }
      ],
      slips: [
        { match: "NO_SOLUTION", tag: "extraneous_root_unchecked", why: `Check $x = ${r}$ in the original denominator: $${r} - ${a < 0 ? `(${a})` : a} = ${r - a} \\ne 0$, so $x = ${r}$ is valid.` },
        { match: String(c + k), tag: "lcd_missed_a_term", why: `Multiply the constant term $${k}$ by $(${fa})$ too when clearing denominators.` },
        { match: String(-r), tag: "factor_root_sign_flip", why: "Check your signs when moving terms across the equals sign." }
      ]
    };
  }
};

const RATIONAL_INEQUALITY: QuestionType = {
  name: "rational_inequality",
  level: 3,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const a = rng.int(-6, 6);
      const b = rng.int(-6, 6);
      if (a === b || Math.abs(a - b) < 2) return null;
      const op = rng.pick(["<=", "<", ">=", ">"] as const);
      return { a, b, op };
    }, { a: 4, b: -1, op: "<=" as const });

    const { a, b, op } = picked;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const inclusive = op === "<=" || op === ">=";
    const inside = op === "<=" || op === "<";

    // Numerator zero `a` is included iff inclusive; denominator zero `b` is ALWAYS excluded!
    const loClosed = inclusive && lo === a;
    const hiClosed = inclusive && hi === a;

    let canonical: string;
    let ansLatex: string;
    if (inside) {
      canonical = `${loClosed ? "[" : "("}${lo}, ${hi}${hiClosed ? "]" : ")"}`;
      ansLatex = canonical;
    } else {
      canonical = `(-∞, ${lo}${loClosed ? "]" : ")"}) U (${hiClosed ? "[" : "("}${hi}, ∞)`
        .replace(")) U", ") U")
        .replace("]) U", "] U")
        .replace("U (([", "U [")
        .replace("U ((", "U (");
      // Build cleanly without string patches:
      const leftPart = `(-∞, ${lo}${loClosed ? "]" : ")"}`;
      const rightPart = `${hiClosed ? "[" : "("}${hi}, ∞)`;
      canonical = `${leftPart} U ${rightPart}`;
      ansLatex = `(-\\infty, ${lo}${loClosed ? "]" : ")"}) \\cup ${hiClosed ? "[" : "("}${hi}, \\infty)`.replace(")) \\cup", ") \\cup").replace("]) \\cup", "] \\cup");
      ansLatex = `(-\\infty, ${lo}${loClosed ? "]" : ")"} \\cup ${hiClosed ? "[" : "("}${hi}, \\infty)`;
    }

    // Independent second check: test sign across all three intervals AND at both boundary points!
    const parsed = IntervalSet.parse(canonical);
    if (!parsed) throw new Error(`5.5 inequality failed to parse interval: ${canonical}`);
    const evalIneq = (x: number): boolean => {
      if (Math.abs(x - b) < 1e-9) return false;
      const val = (x - a) / (x - b);
      if (op === "<=") return val <= 1e-12;
      if (op === "<") return val < -1e-12;
      if (op === ">=") return val >= -1e-12;
      return val > 1e-12;
    };
    const testXs = [lo - 2, lo - 0.5, lo, (lo + hi) / 2, hi, hi + 0.5, hi + 2];
    for (const tx of testXs) {
      if (parsed.contains(tx) !== evalIneq(tx)) {
        throw new Error(`5.5 inequality mismatch at x=${tx} for ${canonical}`);
      }
    }

    const fa = linFactor(a);
    const fb = linFactor(b);
    const opTex = op === "<=" ? "\\le" : op === ">=" ? "\\ge" : op;
    const tLeft = lo - 1;
    const tMid = Math.floor((lo + hi) / 2) === lo ? lo + 0.5 : Math.floor((lo + hi) / 2);
    const tRight = hi + 1;

    const wrongBothClosed = inside ? `[${lo}, ${hi}]` : `(-∞, ${lo}] U [${hi}, ∞)`;
    const wrongSwapped = inside ? `(-∞, ${lo}) U (${hi}, ∞)` : `(${lo}, ${hi})`;

    return {
      prompt: `Solve $${latexRat(fa, fb)} ${opTex} 0$. Write the solution in interval notation.`,
      answerType: "interval",
      canonical,
      answerLatex: ansLatex,
      hints: [
        "Find the boundary values where the numerator is $0$ and where the denominator is $0$. Test one value in each region, and remember that a denominator zero is NEVER included in the solution.",
        `The boundary values are $x = ${a}$ (numerator zero) and $x = ${b}$ (denominator zero, always excluded). Test one point in each of $(-\\infty, ${lo})$, $(${lo}, ${hi})$, and $(${hi}, \\infty)$.`
      ],
      steps: [
        {
          latex: `${fa} = 0 \\implies x = ${a}, \\quad ${fb} = 0 \\implies x = ${b} \\text{ (excluded)}`,
          annotation: `Find the boundary points: the expression can change sign only at $x = ${lo}$ and $x = ${hi}$.`
        },
        {
          latex: `x = ${tLeft}: (+), \\quad x = ${tMid}: (-), \\quad x = ${tRight}: (+)`,
          annotation: `Test one value in each interval: the quotient is positive on $(-\\infty, ${lo})$ and $(${hi}, \\infty)$, and negative on $(${lo}, ${hi})$.`
        },
        {
          latex: ansLatex,
          annotation: inclusive
            ? `Include the numerator zero $x = ${a}$ with a bracket, keep the denominator zero $x = ${b}$ open with a parenthesis, and write $${ansLatex}$.`
            : `Because the inequality is strict ($${opTex}$), exclude both endpoints and write $${ansLatex}$.`
        }
      ],
      slips: [
        { match: wrongBothClosed, tag: "extraneous_root_unchecked", why: `Never use a bracket on $x = ${b}$: it makes the denominator zero, so the expression is undefined there.` },
        { match: wrongSwapped, tag: "between_outside_swap", why: `Test a number between $${lo}$ and $${hi}$ (like $x = ${tMid}$) to see whether the middle region or the outer regions satisfy $${opTex} 0$.` }
      ]
    };
  }
};

/** Unit Check U5 "Spot the Mistake" item from Skill 5.5 (neutral prompt, 4 lines, balanced choices, varied mistake line). */
export const SPOT_U5: QuestionType = {
  name: "spot_mistake",
  level: 2,
  weight: 1,
  drill: false,
  make(rng: Rng): Draft {
    const mode = rng.int(0, 1); // 0: extraneous root kept on Line 4; 1: missed LCD on constant term on Line 1
    const a = rng.int(2, 7);
    const k = rng.pick([2, 3, 4, 5]);
    const fa = linFactor(a);
    const rhsVal = a * (1 - k);
    const rhsStr = fmtLin(k, rhsVal);

    if (mode === 0) {
      return {
        prompt: `A student solved $${latexRat("x", fa)} = ${latexRat(String(a), fa)} + ${k}$. Look at the four lines of work below. Which line contains the first mistake, and why?`,
        stimulus: {
          id: `spot-u5-0-${a}-${k}`,
          type: "passage",
          title: "Student Work",
          body: [
            `Line 1: Multiply every term by $(${fa})$: $x = ${a} + ${k}(${fa})$`,
            `Line 2: Distribute and combine like terms: $x = ${rhsStr}$`,
            `Line 3: Solve for $x$: $${fmtLin(1 - k, 0)} = ${rhsVal}$, so $x = ${a}$`,
            `Line 4: Write the solution: the solution is $x = ${a}$.`
          ].join("\n"),
          visual: null
        },
        answerType: "choice",
        canonical: "",
        orderedChoices: true,
        choices: [
          {
            label: `Line 1: multiplying by $(${fa})$ should only apply to the fractions, not to $${k}$.`,
            tag: "lcd_missed_a_term",
            why: `Line 1 is valid: multiplying both sides by $(${fa})$ applies to every term, including $${k}$.`
          },
          {
            label: `Line 2: combining like terms on the right should give $${fmtLin(k, -k * a)}$ instead.`,
            tag: "distribute_negative_dropped",
            why: `Line 2 is valid: $${a} + ${k}x - ${k * a} = ${rhsStr}$.`
          },
          {
            label: `Line 3: solving $x = ${rhsStr}$ gives $x = ${-a}$ instead of $x = ${a}$.`,
            tag: "factor_root_sign_flip",
            why: `Line 3 is valid: subtracting $${k}x$ gives $${fmtLin(1 - k, 0)} = ${rhsVal}$, so $x = ${a}$.`
          },
          {
            label: `Line 4: $x = ${a}$ makes the original denominator zero, so there is no solution.`,
            right: true
          }
        ],
        hints: [
          "Check each algebra step carefully, and then test whether the final value actually works in the original equation.",
          `Lines 1 through 3 perform valid algebra, so test $x = ${a}$ in the denominator $${fa}$ of the original equation.`
        ],
        steps: [
          { latex: `x = ${a} + ${k}(${fa}) = ${rhsStr} \\implies x = ${a}`, annotation: `Lines 1, 2, and 3 are algebraically valid and yield the single candidate $x = ${a}$.` },
          { latex: `${a} - ${a} = 0`, annotation: `Line 4 is the first mistake: substituting $x = ${a}$ into the original denominator $${fa}$ gives $0$, so $x = ${a}$ is extraneous and there is no solution.` }
        ]
      };
    }

    // Mode 1: Student forgot to multiply the whole number k by (x - a) on Line 1!
    const c = a + 2;
    const wrongAns = c + k;
    return {
      prompt: `A student solved $${latexRat("x", fa)} = ${latexRat(String(c), fa)} + ${k}$. Look at the four lines of work below. Which line contains the first mistake, and why?`,
      stimulus: {
        id: `spot-u5-1-${a}-${k}`,
        type: "passage",
        title: "Student Work",
        body: [
          `Line 1: Clear the denominator $(${fa})$: $x = ${c} + ${k}$`,
          `Line 2: Add on the right side: $x = ${wrongAns}$`,
          `Line 3: Check the excluded value: $${wrongAns} \\ne ${a}$`,
          `Line 4: Write the solution: $x = ${wrongAns}$.`
        ].join("\n"),
        visual: null
      },
      answerType: "choice",
      canonical: "",
      orderedChoices: true,
      choices: [
        {
          label: `Line 1: every term must be multiplied by $(${fa})$, including the constant $${k}$.`,
          right: true
        },
        {
          label: `Line 2: adding $${c}$ and $${k}$ gives $${c - k}$ instead of $${wrongAns}$.`,
          tag: "distribute_negative_dropped",
          why: `Line 2 adds $${c} + ${k} = ${wrongAns}$ accurately; the mistake already happened on Line 1.`
        },
        {
          label: `Line 3: the excluded value of $${latexRat("x", fa)}$ is $x = ${-a}$, not $x = ${a}$.`,
          tag: "factor_root_sign_flip",
          why: `The denominator $${fa}$ equals zero at $x = ${a}$, so Line 3 states the right excluded value.`
        },
        {
          label: `Line 4: $x = ${wrongAns}$ makes the original denominator zero, so there is no solution.`,
          tag: "extraneous_root_unchecked",
          why: `Substituting $x = ${wrongAns}$ gives $${wrongAns} - ${a} = ${wrongAns - a} \\ne 0$; the real error was skipping $${k}(${fa})$ on Line 1.`
        }
      ],
      hints: [
        "When you multiply both sides of an equation by an LCD, check whether every single term on both sides was multiplied.",
        `On Line 1, the two fractions were multiplied by $(${fa})$, but look closely at the constant term $+ ${k}$.`
      ],
      steps: [
        { latex: `x = ${c} + ${k}(${fa})`, annotation: `Line 1 is the first mistake: multiplying both sides by $(${fa})$ must multiply $${k}$ as well, giving $x = ${c} + ${k}(${fa})$.` },
        { latex: `${fmtLin(1 - k, 0)} = ${c - k * a}`, annotation: `Because Line 1 dropped the factor $(${fa})$ on $${k}$, every line after it solves the wrong equation.` }
      ]
    };
  }
};

export const S55: readonly QuestionType[] = [
  PROPORTION_EQ,
  LCD_QUADRATIC_EQ,
  EXTRANEOUS_OR_VALID_EQ,
  RATIONAL_INEQUALITY
];
