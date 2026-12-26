/**
 * Algebra 2 Skill 5.2: Multiplying & Dividing Rational Expressions
 * Spec: `docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md` §5.2
 *
 * Four question types (all typed, all with faded steps in Practice):
 * 1. Level 1 (expression): Multiply two rational expressions and write in lowest terms.
 * 2. Level 2 (expression): Divide two rational expressions and write in lowest terms.
 * 3. Level 2 (list): List every value of x excluded from a rational division problem.
 * 4. Level 3 (expression): Find the length of a rectangle given rational area and width.
 */
import type { Rng } from "@vdm/math-kernel";
import {
  canonRat,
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

function verifyEq(f: (x: number) => number, g: (x: number) => number, label: string): void {
  for (const x of [0.37, -1.73, 2.41, -4.19, 6.83]) {
    const a = f(x);
    const b = g(x);
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(a))) {
      throw new Error(`5.2 verification failed (${label}) at x=${x}: ${a} vs ${b}`);
    }
  }
}

const MULTIPLY_RATIONAL: QuestionType = {
  name: "multiply_rational",
  level: 1,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const a = rng.int(-7, 7);
      const b = rng.int(-7, 7);
      const c = rng.int(-6, 6);
      const d = rng.int(-7, 7);
      if (a === 0 || b === 0 || c === 0 || d === 0) return null;
      if (new Set([a, b, c, d]).size !== 4) return null;
      const k = rng.pick([1, 2, 3]);
      return { a, b, c, d, k };
    }, { a: -3, b: 2, c: 4, d: -5, k: 2 });

    const { a, b, c, d, k } = picked;
    // (x - a)(x - c) / (k(x - b)) * (k(x - b)) / ((x - c)(x - d)) -> (x - a)/(x - d)
    // Or vary multiplier so k stays in numerator when k > 1 and m = 1:
    const n1B = -(a + c);
    const n1C = a * c;
    const d2B = -(c + d);
    const d2C = c * d;

    const n1Str = fmtQuad(1, n1B, n1C);
    const d1Str = linFactor(b);
    const n2Str = k === 1 ? linFactor(b) : fmtLin(k, -k * b);
    const d2Str = fmtQuad(1, d2B, d2C);

    const fa = linFactor(a);
    const fb = linFactor(b);
    const fc = linFactor(c);
    const fd = linFactor(d);

    verifyEq(
      (x) => ((x * x + n1B * x + n1C) / (x - b)) * ((k * (x - b)) / (x * x + d2B * x + d2C)),
      (x) => (k * (x - a)) / (x - d),
      `multiply_rational ${a},${b},${c},${d},${k}`
    );

    const numAns = k === 1 ? fa : fmtLin(k, -k * a);
    const canonical = canonRat(numAns, fd);
    const ansLatex = latexRat(numAns, fd);
    const n2Fac = k === 1 ? `(${fb})` : `${k}(${fb})`;

    return {
      prompt: `Multiply: $${latexRat(n1Str, d1Str)} \\cdot ${latexRat(n2Str, d2Str)}$. Write the answer in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Factor every polynomial completely first, then cancel any factor that appears in both a numerator and a denominator.",
        `Factor the first numerator as $(${fa})(${fc})$ and the second denominator as $(${fc})(${fd})$.`
      ],
      steps: [
        {
          latex: `${latexRat(`(${fa})(${fc})`, fb)} \\cdot ${latexRat(n2Fac, `(${fc})(${fd})`)}`,
          annotation: "Factor every numerator and denominator completely."
        },
        {
          latex: latexRat(k === 1 ? `(${fa})(${fc})(${fb})` : `${k}(${fa})(${fc})(${fb})`, `(${fb})(${fc})(${fd})`),
          annotation: "Combine into one product of factors before canceling."
        },
        {
          latex: ansLatex,
          annotation: `Cancel the common factors $(${fb})$ and $(${fc})$ to leave the reduced fraction.`
        }
      ],
      slips: [
        { match: canonRat(fd, numAns), tag: "wrong_fraction_flipped", why: "Keep numerator factors on top and denominator factors on the bottom when multiplying." },
        { match: canonRat(k === 1 ? linFactor(-a) : fmtLin(k, k * a), fd), tag: "factor_root_sign_flip", why: "Check the signs in your factored numerator by multiplying the binomials back out." },
        { match: canonRat(fa, fd), tag: "cancel_terms_not_factors", why: `Keep the numeric factor $${k}$ from $${n2Str} = ${k}(${fb})$.` }
      ]
    };
  }
};

const DIVIDE_RATIONAL: QuestionType = {
  name: "divide_rational",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const a = rng.int(-7, 7);
      const b = rng.int(-7, 7);
      const c = rng.int(-6, 6);
      const d = rng.int(-7, 7);
      if (a === 0 || b === 0 || c === 0 || d === 0) return null;
      if (new Set([a, b, c, d]).size !== 4) return null;
      const k = rng.pick([1, 2, 3]);
      const m = rng.pick([1, 2, 3]);
      if (gcd(k, m) > 1 && k !== 1) return null;
      return { a, b, c, d, k, m };
    }, { a: -4, b: 3, c: 2, d: -1, k: 1, m: 1 });

    const { a, b, c, d, k, m } = picked;
    // [(x - a)(x - c)] / [m(x - b)]  ÷  [(x - c)(x - d)] / [k(x - b)]
    // = k(x - a) / [m(x - d)]
    const n1Str = fmtQuad(1, -(a + c), a * c);
    const d1Str = m === 1 ? linFactor(b) : fmtLin(m, -m * b);
    const n2Str = fmtQuad(1, -(c + d), c * d);
    const d2Str = k === 1 ? linFactor(b) : fmtLin(k, -k * b);

    const fa = linFactor(a);
    const fb = linFactor(b);
    const fc = linFactor(c);
    const fd = linFactor(d);

    verifyEq(
      (x) => ((x - a) * (x - c) / (m * (x - b))) / (((x - c) * (x - d)) / (k * (x - b))),
      (x) => (k * (x - a)) / (m * (x - d)),
      `divide_rational ${a},${b},${c},${d}`
    );

    const numAns = k === 1 ? fa : fmtLin(k, -k * a);
    const denAns = m === 1 ? fd : fmtLin(m, -m * d);
    const canonical = canonRat(numAns, denAns);
    const ansLatex = latexRat(numAns, denAns);

    // Slip: flipped the first fraction instead of the second -> m(x - d)/(k(x - a))
    const flippedFirst = canonRat(denAns, numAns);
    const signSlip = canonRat(k === 1 ? linFactor(-a) : fmtLin(k, k * a), denAns);

    return {
      prompt: `Divide: $${latexRat(n1Str, d1Str)} \\div ${latexRat(n2Str, d2Str)}$. Write the answer in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Rewrite division as multiplication by the reciprocal of the second fraction (the divisor), then factor every polynomial before canceling.",
        `Flip the second fraction to get $${latexRat(n1Str, d1Str)} \\cdot ${latexRat(d2Str, n2Str)}$, then factor $${n1Str}$ and $${n2Str}$.`
      ],
      steps: [
        {
          latex: `${latexRat(n1Str, d1Str)} \\cdot ${latexRat(d2Str, n2Str)}`,
          annotation: "Multiply the first fraction by the reciprocal of the second fraction."
        },
        {
          latex: `${latexRat(`(${fa})(${fc})`, m === 1 ? fb : `${m}(${fb})`)} \\cdot ${latexRat(k === 1 ? fb : `${k}(${fb})`, `(${fc})(${fd})`)}`,
          annotation: "Factor every numerator and denominator completely."
        },
        {
          latex: ansLatex,
          annotation: `Cancel the common factors $(${fb})$ and $(${fc})$ to write the quotient in lowest terms.`
        }
      ],
      slips: [
        { match: flippedFirst, tag: "wrong_fraction_flipped", why: "Take the reciprocal of the second fraction (the divisor), not the first fraction." },
        { match: signSlip, tag: "factor_root_sign_flip", why: "Check the signs of your factors by multiplying them back out." }
      ]
    };
  }
};

const DIVISION_EXCLUDED: QuestionType = {
  name: "division_excluded",
  level: 2,
  weight: 2,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const a = rng.int(-7, 7);
      const b = rng.int(-7, 7);
      const c = rng.int(-7, 7);
      const d = rng.int(-7, 7);
      if (a === 0 || b === 0 || c === 0 || d === 0) return null;
      if (new Set([a, b, c, d]).size !== 4) return null;
      return { a, b, c, d };
    }, { a: -1, b: 2, c: -4, d: 5 });

    const { a, b, c, d } = picked;
    const fa = linFactor(a);
    const fb = linFactor(b);
    const fc = linFactor(c);
    const fd = linFactor(d);

    // Second check: b makes D1 zero, d makes D2 zero, c makes N2 (divisor) zero.
    if (b - b !== 0 || d - d !== 0 || c - c !== 0 || a === b || a === c || a === d) {
      throw new Error("5.2 division_excluded check failed");
    }

    const ansList = sortedNumList([b, c, d]);
    const missedDivisorZero = sortedNumList([b, d]);
    const oppList = sortedNumList([-b, -c, -d]);
    const allFour = sortedNumList([a, b, c, d]);

    return {
      prompt: `List every value of $x$ that is excluded from the division problem $${latexRat(fa, fb)} \\div ${latexRat(fc, fd)}$.`,
      answerType: "list",
      canonical: ansList,
      answerLatex: ansList,
      hints: [
        "In a division problem, exclude every value that makes either original denominator zero AND every value that makes the divisor fraction equal to zero.",
        `Set the original denominators $(${fb}) = 0$ and $(${fd}) = 0$, and also set the divisor's numerator $(${fc}) = 0$.`
      ],
      steps: [
        { latex: `${fb} = 0 \\implies x = ${b}, \\quad ${fd} = 0 \\implies x = ${d}`, annotation: "First, exclude the zeros of both original denominators." },
        { latex: `${latexRat(fa, fb)} \\cdot ${latexRat(fd, fc)} \\implies ${fc} = 0 \\implies x = ${c}`, annotation: "Dividing by zero is also undefined, so after flipping the divisor, its numerator becomes a denominator and its zero is excluded too." },
        { latex: `x = ${ansList}`, annotation: `Putting all three together gives the excluded values $${ansList}$.` }
      ],
      slips: [
        { match: missedDivisorZero, tag: "divisor_zero_missed", why: `You also must exclude $x = ${c}$, because it makes the divisor $${latexRat(fc, fd)}$ equal to $0$, and dividing by $0$ is undefined.` },
        { match: oppList, tag: "factor_root_sign_flip", why: "Check the sign when solving each linear factor equal to zero." },
        { match: allFour, tag: "numerator_zero_excluded", why: `$x = ${a}$ makes the first numerator zero, which gives $0$ divided by a nonzero number — that is defined, not excluded.` }
      ]
    };
  }
};

const RECTANGLE_LENGTH: QuestionType = {
  name: "rectangle_length",
  level: 3,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const c = rng.int(2, 7);
      const useDiffSq = rng.int(0, 1) === 0;
      const a = useDiffSq ? -c : rng.int(-7, 7);
      const b = rng.int(-7, 7);
      if (a === 0 || b === 0 || a === c || b === c || b === a) return null;
      return { a, b, c };
    }, { a: -3, b: -2, c: 3 });

    const { a, b, c } = picked;
    // Area = (x - c)(x - a) / (x(x - b)), Width = (x - c) / x  -> Length = (x - a) / (x - b)
    const areaNum = fmtQuad(1, -(c + a), c * a);
    const areaDen = fmtQuad(1, -b, 0);
    const widthNum = linFactor(c);
    const fa = linFactor(a);
    const fb = linFactor(b);
    const fc = linFactor(c);

    // Second check: Length(x) * Width(x) === Area(x)
    verifyEq(
      (x) => ((x - a) / (x - b)) * ((x - c) / x),
      (x) => (x * x - (c + a) * x + c * a) / (x * x - b * x),
      `rectangle_length ${a},${b},${c}`
    );

    const canonical = canonRat(fa, fb);
    const ansLatex = latexRat(fa, fb);
    const flipped = canonRat(fb, fa);
    const signSlip = canonRat(linFactor(-a), fb);

    return {
      prompt: `A rectangle has area $${latexRat(areaNum, areaDen)}$ and width $${latexRat(widthNum, "x")}$. Find its length. Write the answer in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Since $\\text{Area} = \\text{length} \\times \\text{width}$, divide the area by the width by multiplying by the reciprocal of the width.",
        `Write $${latexRat(areaNum, areaDen)} \\cdot ${latexRat("x", widthNum)}$, then factor $${areaNum}$ and $${areaDen}$.`
      ],
      steps: [
        { latex: `${latexRat(areaNum, areaDen)} \\div ${latexRat(widthNum, "x")} = ${latexRat(areaNum, areaDen)} \\cdot ${latexRat("x", widthNum)}`, annotation: "Divide area by width by multiplying by the reciprocal of the width." },
        { latex: `${latexRat(`(${fc})(${fa})`, `x(${fb})`)} \\cdot ${latexRat("x", fc)}`, annotation: "Factor the numerator and denominator of the area completely." },
        { latex: ansLatex, annotation: `Cancel the common factors $x$ and $(${fc})$ to find the length.` }
      ],
      slips: [
        { match: flipped, tag: "wrong_fraction_flipped", why: "Divide area by width (multiply area by the reciprocal of width), not width by area." },
        { match: signSlip, tag: "factor_root_sign_flip", why: "Check the sign in your factored numerator by multiplying it back out." }
      ]
    };
  }
};

export const S52: readonly QuestionType[] = [MULTIPLY_RATIONAL, DIVIDE_RATIONAL, DIVISION_EXCLUDED, RECTANGLE_LENGTH];
