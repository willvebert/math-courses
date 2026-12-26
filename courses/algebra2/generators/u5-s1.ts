/**
 * Algebra 2 Skill 5.1: Simplifying Rational Expressions & Excluded Values
 * Spec: `docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md` §5.1
 *
 * Four question types:
 * 1. Level 1 (list): List every value of x that is excluded from a rational expression.
 * 2. Level 2 (expression): Simplify a rational expression with quadratic/GCF common factors to lowest terms.
 * 3. Level 2 (choice): Identify the value excluded from the original expression but not the simplified one.
 * 4. Level 3 (expression): Simplify a rational expression with opposite factors (e.g. c - x and x - c).
 */
import type { Rng } from "@vdm/math-kernel";
import {
  canonRat,
  fmtLin,
  fmtQuad,
  fmtQuadAsc,
  latexRat,
  linFactor,
  paren,
  revFactor,
  sortedNumList,
  tries,
  type Draft,
  type QuestionType
} from "./kit.ts";

/** Independent numeric verification of two rational functions away from poles. */
function verifyRationalEq(f: (x: number) => number, g: (x: number) => number, label: string): void {
  for (const x of [0.37, -1.73, 2.41, -4.19, 6.83]) {
    const a = f(x);
    const b = g(x);
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(a))) {
      throw new Error(`5.1 verification failed (${label}) at x=${x}: ${a} vs ${b}`);
    }
  }
}

const EXCLUDED_VALUES: QuestionType = {
  name: "excluded_values",
  level: 1,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const mode = rng.int(0, 2); // 0: general quadratic, 1: diff of squares, 2: GCF x(x - r)
      let r1: number;
      let r2: number;
      if (mode === 0) {
        r1 = rng.int(-7, 7);
        r2 = rng.int(-7, 7);
        if (r1 === 0 || r2 === 0 || r1 === r2 || r1 === -r2) return null;
      } else if (mode === 1) {
        const k = rng.int(2, 8);
        r1 = -k;
        r2 = k;
      } else {
        r1 = 0;
        r2 = rng.int(-8, 8);
        if (r2 === 0) return null;
      }
      const nConst = rng.int(-7, 7);
      if (nConst === 0) return null;
      return { r1, r2, nConst, mode };
    }, { r1: -2, r2: 3, nConst: 5, mode: 0 });

    const { r1, r2, nConst } = picked;
    const b = -(r1 + r2);
    const c = r1 * r2;
    const numStr = fmtLin(1, nConst);
    const denStr = fmtQuad(1, b, c);
    const f1 = linFactor(r1);
    const f2 = linFactor(r2);
    const factoredDen = r1 === 0 ? `x(${f2})` : r2 === 0 ? `x(${f1})` : `(${f1})(${f2})`;

    // Second check: evaluate denominator at both roots.
    for (const r of [r1, r2]) {
      if (r * r + b * r + c !== 0) throw new Error(`5.1 excluded_values root check failed for ${r}`);
    }

    const ansList = sortedNumList([r1, r2]);
    const oppList = sortedNumList([-r1, -r2]);
    const withNum = sortedNumList([r1, r2, -nConst]);

    return {
      prompt: `List every value of $x$ that is excluded from $${latexRat(numStr, denStr)}$.`,
      answerType: "list",
      canonical: ansList,
      answerLatex: ansList,
      hints: [
        "Excluded values are the values of $x$ that make the denominator equal to $0$. Factor the denominator and set each factor equal to $0$.",
        `Set $${denStr} = 0$ and factor it as $${factoredDen} = 0$.`
      ],
      steps: [
        { latex: `${denStr} = 0`, annotation: "A rational expression is undefined where its denominator is zero." },
        { latex: `${factoredDen} = 0`, annotation: "Factor the denominator completely." },
        { latex: `${f1} = 0 \\text{ or } ${f2} = 0`, annotation: "Use the Zero-Product Property to set each factor equal to zero." },
        { latex: `x = ${ansList}`, annotation: `The excluded values are $${ansList}$ (you may also write $x \\ne ${r1}$ and $x \\ne ${r2}$).` }
      ],
      slips: [
        { match: oppList, tag: "factor_root_sign_flip", why: "Check the sign when solving each factor equal to zero: $(x - r) = 0$ gives $x = r$, not $x = -r$." },
        { match: withNum, tag: "domain_exclusion_forgotten", why: "Only zeros of the denominator are excluded. A zero of the numerator makes the fraction $0$, which is defined." },
        { match: String(Math.abs(r1 * r2)), tag: "factor_root_sign_flip", why: "Factor the denominator instead of setting $x$ equal to the constant term." },
        { match: String(r1), tag: "domain_exclusion_forgotten", why: "List every zero of the denominator — there are two distinct excluded values here." },
        { match: String(r2), tag: "domain_exclusion_forgotten", why: "List every zero of the denominator — there are two distinct excluded values here." }
      ]
    };
  }
};

const SIMPLIFY_QUAD: QuestionType = {
  name: "simplify_quad",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const c = rng.int(-6, 6);
      const a = rng.int(-7, 7);
      const b = rng.int(-7, 7);
      if (c === 0 || a === 0 || b === 0) return null;
      if (a === b || a === c || b === c) return null;
      // Avoid accidental opposite factors here (reserved for Level 3).
      if (a === -b && rng.int(0, 2) === 0) return null;
      const gcf = rng.int(0, 3) === 0 ? rng.pick([2, 3]) : 1;
      return { c, a, b, gcf };
    }, { c: -2, a: -3, b: 2, gcf: 1 });

    const { c, a, b, gcf } = picked;
    // Numerator: gcf * (x - c)(x - a), Denominator: gcf * (x - c)(x - b)
    const nA = gcf;
    const nB = gcf * -(c + a);
    const nC = gcf * c * a;
    const dA = gcf;
    const dB = gcf * -(c + b);
    const dC = gcf * c * b;

    const numExp = fmtQuad(nA, nB, nC);
    const denExp = fmtQuad(dA, dB, dC);
    const fc = linFactor(c);
    const fa = linFactor(a);
    const fb = linFactor(b);
    const facNum = gcf > 1 ? `${gcf}(${fc})(${fa})` : `(${fc})(${fa})`;
    const facDen = gcf > 1 ? `${gcf}(${fc})(${fb})` : `(${fc})(${fb})`;

    verifyRationalEq(
      (x) => (nA * x * x + nB * x + nC) / (dA * x * x + dB * x + dC),
      (x) => (x - a) / (x - b),
      `simplify_quad ${c},${a},${b}`
    );

    const canonical = canonRat(fa, fb);
    const ansLatex = latexRat(fa, fb);
    const cancelTermsMatch = nB !== 0 && dB !== 0 ? canonRat(fmtLin(nB, nC), fmtLin(dB, dC)) : canonRat(String(nC), String(dC));
    const signSlip = canonRat(linFactor(-a), fb);
    const swapped = canonRat(fb, fa);

    return {
      prompt: `Simplify $${latexRat(numExp, denExp)}$. Write the answer in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Factor both the numerator and the denominator completely before canceling. Never cancel terms connected by $+$ or $-$.",
        `Factor the numerator as $${facNum}$ and the denominator as $${facDen}$, then cancel the shared factor${gcf > 1 ? "s" : ""}.`
      ],
      steps: [
        { latex: latexRat(facNum, facDen), annotation: "Factor the numerator and denominator completely." },
        { latex: `${ansLatex} \\quad (x \\ne ${c},\\; x \\ne ${b})`, annotation: `Cancel the common factor${gcf > 1 ? `s $${gcf}$ and $(${fc})$` : ` $(${fc})$`}, noting the excluded values from the original denominator.` }
      ],
      slips: [
        { match: cancelTermsMatch, tag: "cancel_terms_not_factors", why: "You cannot cancel $x^2$ terms that are part of a sum or difference. Factor both polynomials first." },
        { match: signSlip, tag: "factor_root_sign_flip", why: "Check the signs when factoring the numerator: multiply your factors back out to verify the middle and constant terms." },
        { match: swapped, tag: "cancel_by_subtracting", why: "Keep the remaining numerator factor on top and the remaining denominator factor on the bottom." }
      ]
    };
  }
};

const EXCLUDED_AFTER_CANCEL: QuestionType = {
  name: "excluded_after_cancel",
  level: 2,
  weight: 2,
  drill: false,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const c = rng.int(-6, 6);
      const a = rng.int(-7, 7);
      const b = rng.int(-7, 7);
      if (c === 0 || a === 0 || b === 0) return null;
      if (new Set([c, -c, a, b]).size !== 4) return null;
      return { c, a, b };
    }, { c: 3, a: -2, b: -5 });

    const { c, a, b } = picked;
    const numExp = fmtQuad(1, -(c + a), c * a);
    const denExp = fmtQuad(1, -(c + b), c * b);
    const fc = linFactor(c);
    const fa = linFactor(a);
    const fb = linFactor(b);

    verifyRationalEq(
      (x) => (x * x - (c + a) * x + c * a) / (x * x - (c + b) * x + c * b),
      (x) => (x - a) / (x - b),
      `excluded_after_cancel ${c},${a},${b}`
    );

    return {
      prompt: `Which value is excluded from the original expression $${latexRat(numExp, denExp)}$ but not from the simplified one?`,
      answerType: "choice",
      canonical: "",
      choices: [
        { label: `$x = ${c}$`, latex: `x = ${c}`, right: true },
        {
          label: `$x = ${b}$`,
          latex: `x = ${b}`,
          tag: "domain_exclusion_forgotten",
          why: `$x = ${b}$ makes $(${fb}) = 0$ in both the original and simplified denominators, so it stays excluded.`
        },
        {
          label: `$x = ${a}$`,
          latex: `x = ${a}`,
          tag: "numerator_zero_excluded",
          why: `$x = ${a}$ makes the numerator zero, which gives $0$, not division by zero, so it is never excluded.`
        },
        {
          label: `$x = ${-c}$`,
          latex: `x = ${-c}`,
          tag: "factor_root_sign_flip",
          why: `The canceled factor is $(${fc})$, whose zero is $x = ${c}$, not $x = ${-c}$.`
        }
      ],
      hints: [
        "Factor both the numerator and denominator to see which factor cancels. The zero of the canceled factor disappears from the simplified denominator.",
        `Factor the numerator as $(${fc})(${fa})$ and the denominator as $(${fc})(${fb})$. Which value makes the shared factor equal to zero?`
      ],
      steps: [
        { latex: latexRat(`(${fc})(${fa})`, `(${fc})(${fb})`), annotation: "Factor the numerator and denominator to list every original excluded value." },
        { latex: `x \\ne ${c},\\; x \\ne ${b}`, annotation: `Both $x = ${c}$ and $x = ${b}$ make the original denominator zero.` },
        { latex: latexRat(fa, fb), annotation: `After canceling $(${fc})$, only $x = ${b}$ still makes the denominator zero, so $x = ${c}$ is excluded from the original expression only.` }
      ]
    };
  }
};

const SIMPLIFY_OPPOSITE: QuestionType = {
  name: "simplify_opposite",
  level: 3,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const c = rng.int(2, 6);
      const a = rng.int(1, 6);
      const b = rng.int(-6, 6);
      if (b === 0 || a === c || b === c || b === -a) return null;
      return { c, a, b };
    }, { c: 2, a: 3, b: -2 });

    const { c, a, b } = picked;
    // Numerator: (c - x)(x + a) = c*a + (c - a)x - x^2
    const numExp = fmtQuadAsc(c * a, c - a, -1);
    // Denominator: (x - c)(x - b) = x^2 - (c + b)x + c*b
    const denExp = fmtQuad(1, -(c + b), c * b);

    const revC = revFactor(c);
    const fc = linFactor(c);
    const fpa = linFactor(-a); // x + a
    const fb = linFactor(b);

    verifyRationalEq(
      (x) => (c * a + (c - a) * x - x * x) / (x * x - (c + b) * x + c * b),
      (x) => -(x + a) / (x - b),
      `simplify_opposite ${c},${a},${b}`
    );

    const canonical = canonRat(fpa, fb, true);
    const ansLatex = latexRat(fpa, fb, true);
    const forgotNeg = canonRat(fpa, fb, false);
    const signSlip = canonRat(linFactor(a), fb, true);
    const cancelTerms = canonRat(fmtLin(c - a, c * a), fmtLin(-(c + b), c * b));

    return {
      prompt: `Simplify $${latexRat(numExp, denExp)}$. Write the answer in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Factor out $-1$ from the numerator first (or factor with $(c - x)$) and watch for opposite factors like $(c - x)$ and $(x - c)$, whose ratio is $-1$.",
        `Factor the numerator as $(${revC})(${fpa}) = -(${fc})(${fpa})$ and the denominator as $(${fc})(${fb})$.`
      ],
      steps: [
        { latex: latexRat(`(${revC})(${fpa})`, `(${fc})(${fb})`), annotation: "Factor the numerator and the denominator." },
        { latex: latexRat(`-(${fc})(${fpa})`, `(${fc})(${fb})`), annotation: `Rewrite the opposite factor $${revC} = -(${fc})$.` },
        { latex: `${ansLatex} \\quad (x \\ne ${c},\\; x \\ne ${b})`, annotation: `Cancel the common factor $(${fc})$, keeping the negative sign in front.` }
      ],
      slips: [
        { match: forgotNeg, tag: "opposite_factor_missed", why: `Opposite factors $(${revC})$ and $(${fc})$ cancel to $-1$, not $+1$.` },
        { match: signSlip, tag: "factor_root_sign_flip", why: "Check the sign inside the remaining numerator factor by multiplying back out." },
        { match: cancelTerms, tag: "cancel_terms_not_factors", why: "Do not cancel $-x^2$ and $x^2$ across addition or subtraction. Factor first." }
      ]
    };
  }
};

export const S51: readonly QuestionType[] = [EXCLUDED_VALUES, SIMPLIFY_QUAD, EXCLUDED_AFTER_CANCEL, SIMPLIFY_OPPOSITE];
