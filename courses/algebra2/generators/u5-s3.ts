/**
 * Algebra 2 Skill 5.3: Adding & Subtracting; Complex Fractions
 * Spec: `docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md` §5.3
 *
 * Four question types (all typed, all with faded steps in Practice):
 * 1. Level 1 (expression): Add or subtract two rational expressions with a common denominator.
 * 2. Level 2 (expression): Add two rational expressions with unlike linear denominators.
 * 3. Level 2 (expression): Subtract with a factored LCD (including both canceling and sign-distribution cases).
 * 4. Level 3 (expression): Simplify a complex fraction to one fraction in lowest terms.
 */
import type { Rng } from "@vdm/math-kernel";
import {
  canonRat,
  fmtLin,
  fmtQuad,
  gcd,
  latexRat,
  linFactor,
  tries,
  type Draft,
  type QuestionType
} from "./kit.ts";

function verifyEq(f: (x: number) => number, g: (x: number) => number, label: string): void {
  for (const x of [0.37, -1.73, 2.41, -4.19, 6.83]) {
    const a = f(x);
    const b = g(x);
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(a))) {
      throw new Error(`5.3 verification failed (${label}) at x=${x}: ${a} vs ${b}`);
    }
  }
}

const SAME_DENOM_ADD: QuestionType = {
  name: "same_denom_add",
  level: 1,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const sub = rng.int(0, 1) === 1;
      const d = rng.int(-7, 7);
      if (d === 0) return null;
      const a1 = rng.int(1, 5);
      const b1 = rng.int(-7, 7);
      const a2 = rng.int(1, 5);
      const b2 = rng.int(-7, 7);
      if (b1 === 0 || b2 === 0) return null;
      const na = sub ? a1 - a2 : a1 + a2;
      const nb = sub ? b1 - b2 : b1 + b2;
      if (na === 0 || nb === 0) return null;
      if (na < 0) return null;
      // Ensure denominator x - d does not divide na*x + nb and no integer GCF > 1 across na, nb, 1.
      if (na * d + nb === 0) return null;
      return { sub, d, a1, b1, a2, b2, na, nb };
    }, { sub: false, d: 3, a1: 2, b1: 1, a2: 3, b2: 4, na: 5, nb: 5 });

    const { sub, d, a1, b1, a2, b2, na, nb } = picked;
    const n1 = fmtLin(a1, b1);
    const n2 = fmtLin(a2, b2);
    const den = linFactor(d);
    const numAns = fmtLin(na, nb);
    const op = sub ? "-" : "+";

    verifyEq(
      (x) => (sub ? (a1 * x + b1) / (x - d) - (a2 * x + b2) / (x - d) : (a1 * x + b1) / (x - d) + (a2 * x + b2) / (x - d)),
      (x) => (na * x + nb) / (x - d),
      `same_denom ${a1},${b1},${a2},${b2},${d}`
    );

    const canonical = canonRat(numAns, den);
    const ansLatex = latexRat(numAns, den);
    const addedDen = canonRat(numAns, fmtLin(2, -2 * d));
    const droppedNeg = sub ? canonRat(fmtLin(na, b1 + b2), den) : canonRat(fmtLin(na, -nb), den);

    return {
      prompt: `${sub ? "Subtract" : "Add"}: $${latexRat(n1, den)} ${op} ${latexRat(n2, den)}$. Write the answer as one fraction in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        `The denominators are already the same ($${den}$). Keep that denominator and ${sub ? "subtract the entire second numerator (use parentheses around it)" : "add the numerators"}.`,
        sub
          ? `Write $${latexRat(`(${n1}) - (${n2})`, den)}$ and distribute the minus sign to both terms of $${n2}$.`
          : `Write $${latexRat(`(${n1}) + (${n2})`, den)}$ and combine the like terms in the numerator.`
      ],
      steps: [
        {
          latex: latexRat(`(${n1}) ${op} (${n2})`, den),
          annotation: `Keep the common denominator $${den}$ and ${sub ? "subtract" : "add"} the numerators.`
        },
        {
          latex: ansLatex,
          annotation: sub ? "Distribute the negative sign, combine like terms, and check that no common factor remains." : "Combine like terms and check that no common factor remains."
        }
      ],
      slips: [
        { match: addedDen, tag: "denominators_added", why: `Keep the common denominator $${den}$; do not add the denominators together.` },
        { match: droppedNeg, tag: "distribute_negative_dropped", why: sub ? `Distribute the minus sign to both terms of $(${n2})$, not just the first term.` : "Check the sign of the constant term when combining." },
        { match: numAns, tag: "expression_cleared_like_equation", why: "This is an expression, not an equation, so you cannot drop the denominator." }
      ]
    };
  }
};

const UNLIKE_DENOM_ADD: QuestionType = {
  name: "unlike_denom_add",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const p = rng.int(1, 6);
      const q = rng.int(1, 6);
      const a = rng.int(-6, 6);
      const b = rng.int(-6, 6);
      if (a === 0 || b === 0 || a === b) return null;
      const na = p + q;
      const nb = -(p * b + q * a);
      if (nb === 0) return null;
      if (gcd(na, Math.abs(nb)) > 1) return null;
      return { p, q, a, b, na, nb };
    }, { p: 2, q: 3, a: -1, b: 1, na: 5, nb: 1 });

    const { p, q, a, b, na, nb } = picked;
    const fa = linFactor(a);
    const fb = linFactor(b);
    const numAns = fmtLin(na, nb);
    const denFac = `(${fa})(${fb})`;

    verifyEq(
      (x) => p / (x - a) + q / (x - b),
      (x) => (na * x + nb) / ((x - a) * (x - b)),
      `unlike_denom_add ${p},${q},${a},${b}`
    );

    const canonical = canonRat(numAns, denFac);
    const ansLatex = latexRat(numAns, denFac);
    const pTerm = fmtLin(p, -p * b);
    const qTerm = fmtLin(q, -q * a);
    const pScaled = p === 1 ? `(${fb})` : `${p}(${fb})`;
    const qScaled = q === 1 ? `(${fa})` : `${q}(${fa})`;
    const addedDen = canonRat(String(p + q), fmtLin(2, -(a + b)));
    const unscaled = canonRat(String(p + q), denFac);

    return {
      prompt: `Add: $${latexRat(String(p), fa)} + ${latexRat(String(q), fb)}$. Write the answer as one fraction in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Find the least common denominator (LCD), scale each numerator by the missing factor, and then add the numerators.",
        `The LCD is $${denFac}$. Rewrite the sum as $${latexRat(`${pScaled} + ${qScaled}`, denFac)}$ and simplify the numerator.`
      ],
      steps: [
        {
          latex: `${latexRat(pScaled, denFac)} + ${latexRat(qScaled, denFac)}`,
          annotation: `Rewrite each fraction with the least common denominator $${denFac}$.`
        },
        {
          latex: latexRat(`(${pTerm}) + (${qTerm})`, denFac),
          annotation: "Distribute in each numerator and combine over the common denominator."
        },
        {
          latex: ansLatex,
          annotation: "Combine like terms in the numerator. No common factor cancels with the denominator."
        }
      ],
      slips: [
        { match: addedDen, tag: "denominators_added", why: "Find a common denominator instead of adding the numerators and adding the denominators." },
        { match: unscaled, tag: "numerator_not_scaled", why: "When you multiply a denominator by a missing factor, you must multiply its numerator by the same factor." },
        { match: numAns, tag: "expression_cleared_like_equation", why: "Keep the common denominator — you can only clear denominators in an equation, not an expression." },
        { match: canonRat(fmtLin(na, -nb), denFac), tag: "distribute_negative_dropped", why: "Check the signs when distributing into each binomial in the numerator." }
      ]
    };
  }
};

const SUBTRACT_FACTORED_LCD: QuestionType = {
  name: "subtract_factored_lcd",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    // Half reduce after subtracting (like x/(x-2) - 8/(x^2-4)), half subtract a binomial over the factored LCD.
    const canceling = rng.int(0, 1) === 0;
    if (canceling) {
      const picked = tries(() => {
        const a = rng.int(2, 6);
        const c = rng.int(-4, 4);
        if (c === -a) return null;
        const k = 2 * a * (a + c);
        if (k <= 0 || k > 72) return null;
        return { a, c, k };
      }, { a: 2, c: 0, k: 8 });

      const { a, c, k } = picked;
      // (x + c)/(x - a) - k/(x^2 - a^2) = ((x + c)(x + a) - 2a(a + c)) / ((x - a)(x + a))
      // = (x - a)(x + 2a + c) / ((x - a)(x + a)) = (x + 2a + c)/(x + a)
      const n1 = c === 0 ? "x" : fmtLin(1, c);
      const d1 = linFactor(a); // x - a
      const d2 = fmtQuad(1, 0, -a * a); // x^2 - a^2
      const fPlus = linFactor(-a); // x + a
      const expandedTop = fmtQuad(1, a + c, a * c - k);
      const ansNum = fmtLin(1, 2 * a + c);

      verifyEq(
        (x) => (x + c) / (x - a) - k / (x * x - a * a),
        (x) => (x + 2 * a + c) / (x + a),
        `subtract_factored_cancel ${a},${c},${k}`
      );

      const canonical = canonRat(ansNum, fPlus);
      const ansLatex = latexRat(ansNum, fPlus);
      const signSlip = canonRat(fmtLin(1, -(2 * a + c)), fPlus);

      return {
        prompt: `Subtract: $${latexRat(n1, d1)} - ${latexRat(String(k), d2)}$. Write the answer as one fraction in lowest terms.`,
        answerType: "expression",
        canonical,
        answerLatex: ansLatex,
        variables: ["x"],
        requiredForm: "simplified_rational",
        hints: [
          "Factor the difference of squares first to find the LCD, combine the numerators, and then factor the resulting numerator to check if anything cancels.",
          `Since $${d2} = (${d1})(${fPlus})$, multiply the first fraction by $${latexRat(fPlus, fPlus)}$ to get $${latexRat(`${c === 0 ? `x(${fPlus})` : `(${n1})(${fPlus})`} - ${k}`, `(${d1})(${fPlus})`)} $.`
        ],
        steps: [
          {
            latex: `${latexRat(n1, d1)} - ${latexRat(String(k), `(${d1})(${fPlus})`)}`,
            annotation: `Factor $${d2} = (${d1})(${fPlus})$ to see that the LCD is $(${d1})(${fPlus})$.`
          },
          {
            latex: latexRat(expandedTop, `(${d1})(${fPlus})`),
            annotation: `Scale the first fraction by $(${fPlus})$, expand, and subtract $${k}$.`
          },
          {
            latex: `${latexRat(`(${d1})(${ansNum})`, `(${d1})(${fPlus})`)} = ${ansLatex}`,
            annotation: `Factor the numerator and cancel the common factor $(${d1})$ to reach lowest terms.`
          }
        ],
        slips: [
          { match: canonRat(fmtLin(1, c - k), fmtQuad(-1, 1, a * a - a)), tag: "denominators_added", why: "Find a common denominator instead of subtracting the denominators." },
          { match: canonRat(fmtLin(1, c - k), `(${d1})(${fPlus})`), tag: "numerator_not_scaled", why: `Multiply the first numerator by the missing factor $(${fPlus})$ before subtracting.` },
          { match: signSlip, tag: "factor_root_sign_flip", why: "Check the signs when factoring the combined numerator." },
          { match: ansNum, tag: "expression_cleared_like_equation", why: "This is an expression, not an equation — keep the denominator." }
        ]
      };
    }

    // Non-canceling binomial subtraction testing negative distribution cleanly.
    const picked = tries(() => {
      const a = rng.int(2, 6);
      const p = rng.int(1, 5);
      const q = rng.int(1, 6);
      // p/(x - a) - (x + q)/(x^2 - a^2) = (p(x + a) - (x + q))/((x - a)(x + a)) = ((p - 1)x + (pa - q))/((x - a)(x + a))
      const na = p - 1;
      const nb = p * a - q;
      if (na <= 0 || nb === 0) return null;
      if (na * a + nb === 0 || na * -a + nb === 0) return null;
      if (gcd(na, Math.abs(nb)) > 1) return null;
      return { a, p, q, na, nb };
    }, { a: 3, p: 4, q: 5, na: 3, nb: 7 });

    const { a, p, q, na, nb } = picked;
    const d1 = linFactor(a);
    const fPlus = linFactor(-a);
    const d2 = fmtQuad(1, 0, -a * a);
    const subNum = fmtLin(1, q);
    const denFac = `(${d1})(${fPlus})`;
    const ansNum = fmtLin(na, nb);
    const badDist = fmtLin(na, p * a + q);

    verifyEq(
      (x) => p / (x - a) - (x + q) / (x * x - a * a),
      (x) => (na * x + nb) / ((x - a) * (x + a)),
      `subtract_factored_dist ${a},${p},${q}`
    );

    const canonical = canonRat(ansNum, denFac);
    const ansLatex = latexRat(ansNum, denFac);
    const pScaled = p === 1 ? `(${fPlus})` : `${p}(${fPlus})`;

    return {
      prompt: `Subtract: $${latexRat(String(p), d1)} - ${latexRat(subNum, d2)}$. Write the answer as one fraction in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Factor the second denominator to find the LCD, scale the first fraction, and distribute the minus sign to every term of the second numerator.",
        `The LCD is $${denFac}$. Rewrite as $${latexRat(`${pScaled} - (${subNum})`, denFac)}$.`
      ],
      steps: [
        {
          latex: `${latexRat(pScaled, denFac)} - ${latexRat(subNum, denFac)}`,
          annotation: `Factor $${d2} = ${denFac}$ and scale the first fraction by $(${fPlus})$.`
        },
        {
          latex: latexRat(`${fmtLin(p, p * a)} - x - ${q}`, denFac),
          annotation: `Distribute the minus sign to both $x$ and $${q}$ when subtracting $(${subNum})$.`
        },
        {
          latex: ansLatex,
          annotation: "Combine like terms in the numerator. No factor cancels with the denominator."
        }
      ],
      slips: [
        { match: canonRat(badDist, denFac), tag: "distribute_negative_dropped", why: `Remember to subtract the entire numerator $(${subNum})$: $- (${subNum}) = -x - ${q}$, not $-x + ${q}$.` },
        { match: canonRat(fmtLin(-1, p - q), denFac), tag: "numerator_not_scaled", why: `Multiply $${p}$ by $(${fPlus})$ before subtracting.` },
        { match: ansNum, tag: "expression_cleared_like_equation", why: "Keep the denominator when simplifying an expression." }
      ]
    };
  }
};

const COMPLEX_FRACTION: QuestionType = {
  name: "complex_fraction",
  level: 3,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const family = rng.int(0, 1);
    if (family === 0) {
      // (1 - a^2/x^2) / (1 + a/x) or (1 - a^2/x^2) / (1 - a/x)
      const a = rng.int(2, 9);
      const plusDen = rng.int(0, 1) === 0;
      const a2 = a * a;
      const numRaw = `1 - \\frac{${a2}}{x^2}`;
      const denRaw = `1 ${plusDen ? "+" : "-"} \\frac{${a}}{x}`;
      const ansNum = plusDen ? linFactor(a) : linFactor(-a);
      const cancelFac = plusDen ? linFactor(-a) : linFactor(a);

      verifyEq(
        (x) => (1 - a2 / (x * x)) / (1 + (plusDen ? a : -a) / x),
        (x) => (plusDen ? x - a : x + a) / x,
        `complex_diffsq ${a},${plusDen}`
      );

      const canonical = canonRat(ansNum, "x");
      const ansLatex = latexRat(ansNum, "x");

      return {
        prompt: `Simplify $${latexRat(numRaw, denRaw)}$. Write the answer as one fraction in lowest terms.`,
        answerType: "expression",
        canonical,
        answerLatex: ansLatex,
        variables: ["x"],
        requiredForm: "simplified_rational",
        hints: [
          "Multiply both the entire top and the entire bottom by the least common denominator of all inner fractions ($x^2$), then factor and cancel.",
          `Multiplying top and bottom by $x^2$ gives $${latexRat(`x^2 - ${a2}`, fmtQuad(1, plusDen ? a : -a, 0))}$. Factor both parts.`
        ],
        steps: [
          {
            latex: latexRat(`x^2 - ${a2}`, fmtQuad(1, plusDen ? a : -a, 0)),
            annotation: "Multiply the numerator and denominator by $x^2$, the LCD of all inner fractions."
          },
          {
            latex: latexRat(`(${linFactor(a)})(${linFactor(-a)})`, `x(${cancelFac})`),
            annotation: "Factor the difference of squares on top and the GCF $x$ on the bottom."
          },
          {
            latex: ansLatex,
            annotation: `Cancel the common factor $(${cancelFac})$ to leave one fraction in lowest terms.`
          }
        ],
        slips: [
          { match: canonRat(cancelFac, "x"), tag: "factor_root_sign_flip", why: `Cancel $(${cancelFac})$, which leaves $(${ansNum})$ on top.` },
          { match: ansNum, tag: "expression_cleared_like_equation", why: `Keep the factor $x$ in the denominator from $x(${cancelFac})$.` }
        ]
      };
    }

    // Family 1: (1 + (a+b)/x + ab/x^2) / (1 + a/x) -> (x + b)/x
    const picked = tries(() => {
      const a = rng.int(-6, 6);
      const b = rng.int(-6, 6);
      if (a === 0 || b === 0 || a === b || a === -b) return null;
      return { a, b };
    }, { a: 2, b: 3 });

    const { a, b } = picked;
    const s = a + b;
    const prod = a * b;
    const midTerm = s > 0 ? `+ \\frac{${s}}{x}` : `- \\frac{${-s}}{x}`;
    const lastTerm = prod > 0 ? `+ \\frac{${prod}}{x^2}` : `- \\frac{${-prod}}{x^2}`;
    const numRaw = `1 ${midTerm} ${lastTerm}`;
    const denRaw = `1 ${a > 0 ? "+" : "-"} \\frac{${Math.abs(a)}}{x}`;

    const topPoly = fmtQuad(1, s, prod);
    const botPoly = fmtQuad(1, a, 0);
    const fa = linFactor(-a); // x + a
    const fb = linFactor(-b); // x + b

    verifyEq(
      (x) => (1 + s / x + prod / (x * x)) / (1 + a / x),
      (x) => (x + b) / x,
      `complex_trin ${a},${b}`
    );

    const canonical = canonRat(fb, "x");
    const ansLatex = latexRat(fb, "x");

    return {
      prompt: `Simplify $${latexRat(numRaw, denRaw)}$. Write the answer as one fraction in lowest terms.`,
      answerType: "expression",
      canonical,
      answerLatex: ansLatex,
      variables: ["x"],
      requiredForm: "simplified_rational",
      hints: [
        "Clear every inner fraction by multiplying the entire numerator and the entire denominator by $x^2$, then factor and cancel.",
        `Multiplying top and bottom by $x^2$ gives $${latexRat(topPoly, botPoly)}$. Factor both polynomials.`
      ],
      steps: [
        {
          latex: latexRat(topPoly, botPoly),
          annotation: "Multiply the entire top and bottom by $x^2$, the LCD of all inner fractions."
        },
        {
          latex: latexRat(`(${fa})(${fb})`, `x(${fa})`),
          annotation: "Factor the trinomial numerator and factor out $x$ from the denominator."
        },
        {
          latex: ansLatex,
          annotation: `Cancel the common factor $(${fa})$ to write the simplified fraction.`
        }
      ],
      slips: [
        { match: canonRat(linFactor(b), "x"), tag: "factor_root_sign_flip", why: "Check the signs in your factored numerator by multiplying it back out." },
        { match: fb, tag: "expression_cleared_like_equation", why: "Do not drop the $x$ factor from the denominator." }
      ]
    };
  }
};

export const S53: readonly QuestionType[] = [SAME_DENOM_ADD, UNLIKE_DENOM_ADD, SUBTRACT_FACTORED_LCD, COMPLEX_FRACTION];
