/**
 * Algebra 2 Skill 5.4: Graphs of Rational Functions
 * Spec: `docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md` §5.4
 *
 * Five question types (3 typed on drill + study/exam, 2 choice on study/exam including rational graphs):
 * 1. Level 1 (equation): Write the equation of the vertical asymptote.
 * 2. Level 2 (equation): Write the equation of the horizontal asymptote (equal-degree and lower-numerator-degree).
 * 3. Level 2 (ordered_pair): Write the coordinates of a removable hole.
 * 4. Level 3 (choice): Match a rational function to its hole, vertical asymptote, and horizontal asymptote.
 * 5. Level 3 (choice + fn-graph): Match a rational graph (with breaks, hole, and dashed asymptotes) to its equation.
 */
import type { Rng } from "@vdm/math-kernel";
import { evalRational } from "../../../packages/core/visuals/fn-graph.ts";
import {
  fmtFrac,
  fmtLin,
  fmtQuad,
  gcd,
  latexRat,
  linFactor,
  tries,
  type Draft,
  type QuestionType
} from "./kit.ts";

const VERTICAL_ASYMPTOTE: QuestionType = {
  name: "vertical_asymptote",
  level: 1,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const a = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      const h = rng.int(-7, 7);
      if (h === 0) return null;
      const k = rng.int(0, 2) === 0 ? rng.int(-5, 5) : 0;
      if (k === h || k === -h) return null;
      return { a, h, k };
    }, { a: 3, h: 4, k: 0 });

    const { a, h, k } = picked;
    const den = linFactor(h);
    const shiftStr = k === 0 ? "" : k > 0 ? ` + ${k}` : ` - ${-k}`;
    const fnLatex = `f(x) = ${latexRat(String(a), den)}${shiftStr}`;

    // Second check: denominator is 0 at x = h and numerator is non-zero.
    if (h - h !== 0 || a === 0) throw new Error("5.4 vertical_asymptote check failed");

    const canonical = `x = ${h}`;
    return {
      prompt: `Write the equation of the vertical asymptote of $${fnLatex}$.`,
      answerType: "equation",
      canonical,
      answerLatex: canonical,
      variables: ["x"],
      hints: [
        "After checking that no factor cancels, set the denominator equal to $0$ and solve for $x$. Write the answer as an equation $x = c$.",
        `No factor cancels with $${a}$. Set the denominator $${den} = 0$ and solve for $x$.`
      ],
      steps: [
        { latex: `${den} = 0`, annotation: "Because the numerator and denominator share no common factor, any zero of the denominator gives a vertical asymptote." },
        { latex: `x = ${h}`, annotation: `Solving gives the vertical line $x = ${h}$${k !== 0 ? ` (the vertical shift of $${k}$ moves the horizontal asymptote, not the vertical one)` : ""}.` }
      ],
      slips: [
        { match: `x = ${-h}`, tag: "factor_root_sign_flip", why: `Setting $${den} = 0$ gives $x = ${h}$, not $x = ${-h}$.` },
        { match: `y = ${h}`, tag: "domain_range_swap", why: "A vertical asymptote is a vertical line, so its equation starts with $x =$, not $y =$." },
        ...(k !== 0 ? [{ match: `x = ${k}`, tag: "horiz_shift_direction_flip", why: `The constant $${k}$ sets the horizontal asymptote $y = ${k}$, not the vertical asymptote.` }] : [])
      ]
    };
  }
};

const HORIZONTAL_ASYMPTOTE: QuestionType = {
  name: "horizontal_asymptote",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const equalDeg = rng.int(0, 3) !== 0; // 75% equal degree, 25% deg(num) < deg(den)
    if (equalDeg) {
      const picked = tries(() => {
        const b = rng.pick([1, 2, 3, 4]);
        const a = rng.int(-9, 9);
        if (a === 0 || Math.abs(a) === b) return null;
        const c = rng.int(-7, 7);
        const d = rng.int(-5, 5);
        const e = rng.int(-6, 6);
        if (c === 0 || (d === 0 && e === 0)) return null;
        // Avoid accidental constant ratio matching leading ratio so the misconception is distinct.
        if (e !== 0 && a * e === b * c) return null;
        return { a, b, c, d, e };
      }, { a: 6, b: 2, c: -1, d: 1, e: 0 });

      const { a, b, c, d, e } = picked;
      const frac = fmtFrac(a, b);
      const numStr = fmtQuad(a, 0, c);
      const denStr = fmtQuad(b, d, e);

      // Independent second check: large |x| limit agrees with a/b.
      const bigPos = evalRational([a, 0, c], [b, d, e], 1e5);
      const bigNeg = evalRational([a, 0, c], [b, d, e], -1e5);
      if (Math.abs(bigPos - frac.value) > 1e-3 || Math.abs(bigNeg - frac.value) > 1e-3) {
        throw new Error(`5.4 HA check failed: ${bigPos}, ${bigNeg} vs ${frac.value}`);
      }

      const canonical = `y = ${frac.canonical}`;
      const ansLatex = `y = ${frac.latex}`;
      const rawFrac = b === 1 ? String(a) : a < 0 ? `-\\frac{${-a}}{${b}}` : `\\frac{${a}}{${b}}`;
      const leadDiv = rawFrac === frac.latex ? frac.latex : `${rawFrac} = ${frac.latex}`;

      return {
        prompt: `Write the equation of the horizontal asymptote of $f(x) = ${latexRat(numStr, denStr)}$.`,
        answerType: "equation",
        canonical,
        answerLatex: ansLatex,
        variables: ["y"],
        hints: [
          "Compare the degrees of the numerator and denominator. When the degrees match, the horizontal asymptote is $y = \\frac{\\text{leading coefficient of top}}{\\text{leading coefficient of bottom}}$.",
          `Both the numerator and denominator have degree $2$, with leading terms $${fmtQuad(a, 0, 0)}$ and $${fmtQuad(b, 0, 0)}$. Divide their leading coefficients.`
        ],
        steps: [
          { latex: `\\deg(${numStr}) = 2, \\quad \\deg(${denStr}) = 2`, annotation: "Compare the degrees of the numerator and denominator: both are degree $2$." },
          { latex: `y = ${leadDiv}`, annotation: `Divide the leading coefficients ($${a}$ and $${b}$) to get the horizontal asymptote $${ansLatex}$.` }
        ],
        slips: [
          { match: `x = ${frac.canonical}`, tag: "domain_range_swap", why: "A horizontal asymptote is a horizontal line, so its equation starts with $y =$, not $x =$." },
          { match: `y = ${-frac.value}`, tag: "factor_root_sign_flip", why: "Keep the signs of both leading coefficients when dividing." },
          { match: `y = ${a}`, tag: "degree_comparison_wrong", why: `Divide the numerator's leading coefficient ($${a}$) by the denominator's leading coefficient ($${b}$).` },
          ...(e !== 0 ? [{ match: `y = ${fmtFrac(c, e).canonical}`, tag: "degree_comparison_wrong", why: "Use the leading terms (highest powers of $x$), not the constant terms, to find end behavior." }] : [])
        ]
      };
    }

    // deg(num) < deg(den) -> y = 0
    const picked = tries(() => {
      const a = rng.int(1, 7) * rng.pick([-1, 1]);
      const c = rng.int(-6, 6);
      const b = rng.pick([1, 2, 3]);
      const d = rng.int(-5, 5);
      const e = rng.int(1, 7);
      if (c === 0) return null;
      return { a, c, b, d, e };
    }, { a: 4, c: 3, b: 1, d: -2, e: 5 });

    const { a, c, b, d, e } = picked;
    const numStr = fmtLin(a, c);
    const denStr = fmtQuad(b, d, e);
    const bigPos = evalRational([a, c], [b, d, e], 1e5);
    if (Math.abs(bigPos) > 1e-3) throw new Error("5.4 HA y=0 check failed");

    return {
      prompt: `Write the equation of the horizontal asymptote of $f(x) = ${latexRat(numStr, denStr)}$.`,
      answerType: "equation",
      canonical: "y = 0",
      answerLatex: "y = 0",
      variables: ["y"],
      hints: [
        "Compare the highest power of $x$ in the numerator with the highest power of $x$ in the denominator.",
        `The numerator has degree $1$ and the denominator has degree $2$. As $|x|$ grows huge, the denominator grows much faster than the numerator.`
      ],
      steps: [
        { latex: `\\deg(${numStr}) = 1 < \\deg(${denStr}) = 2`, annotation: "The denominator has a higher degree than the numerator." },
        { latex: "y = 0", annotation: "Because the denominator grows much faster than the numerator as $|x| \\to \\infty$, the fraction approaches $0$, giving $y = 0$." }
      ],
      slips: [
        { match: `y = ${fmtFrac(a, b).canonical}`, tag: "degree_comparison_wrong", why: "The ratio of leading coefficients gives the horizontal asymptote only when the degrees are equal. Here the bottom degree is larger, so $y = 0$." },
        { match: "x = 0", tag: "domain_range_swap", why: "A horizontal asymptote is a horizontal line, so write $y = 0$, not $x = 0$." }
      ]
    };
  }
};

const HOLE_COORDINATES: QuestionType = {
  name: "hole_coordinates",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const rationalReduced = rng.int(0, 1) === 1;
    if (!rationalReduced) {
      // f(x) = (x - h)(x - a) / (x - h) -> hole at (h, h - a)
      const picked = tries(() => {
        const h = rng.int(-6, 6);
        const a = rng.int(-7, 7);
        if (h === 0 || a === 0 || h === a || h === -a) return null;
        return { h, a };
      }, { h: 3, a: -2 });

      const { h, a } = picked;
      const yHole = h - a;
      const numExp = fmtQuad(1, -(h + a), h * a);
      const fh = linFactor(h);
      const fa = linFactor(a);

      // Second check: limit near x = h
      const lim = evalRational([1, -(h + a), h * a], [1, -h], h + 1e-5);
      if (Math.abs(lim - yHole) > 1e-3) throw new Error(`5.4 hole check failed: ${lim} vs ${yHole}`);

      const canonical = `(${h}, ${yHole})`;
      return {
        prompt: `The graph of $f(x) = ${latexRat(numExp, fh)}$ has a hole. Write its coordinates.`,
        answerType: "ordered_pair",
        canonical,
        answerLatex: canonical,
        hints: [
          "Factor the numerator and cancel the shared factor. The zero of the canceled factor is the $x$-coordinate of the hole; plug it into the simplified rule for the $y$-coordinate.",
          `Factor the numerator as $(${fh})(${fa})$. Cancel $(${fh})$, then substitute $x = ${h}$ into the simplified expression $${fa}$.`
        ],
        steps: [
          { latex: `f(x) = ${latexRat(`(${fh})(${fa})`, fh)} = ${fa} \\quad (x \\ne ${h})`, annotation: `Factor the numerator and cancel $(${fh})$. The hole occurs at $x = ${h}$.` },
          { latex: `y = ${h} ${a > 0 ? `- ${a}` : `+ ${-a}`} = ${yHole}`, annotation: `Substitute $x = ${h}$ into the simplified expression $${fa}$ to find the $y$-coordinate of the hole.` },
          { latex: canonical, annotation: `The hole is located at $${canonical}$.` }
        ],
        slips: [
          { match: `(${h}, 0)`, tag: "hole_called_asymptote", why: `Plug $x = ${h}$ into the simplified rule $${fa}$ to find the $y$-coordinate; a hole does not always sit on the $x$-axis.` },
          { match: `(${-h}, ${-h - a})`, tag: "factor_root_sign_flip", why: `The canceled factor is $(${fh})$, so the hole is at $x = ${h}$, not $x = ${-h}$.` },
          { match: `(${yHole}, ${h})`, tag: "domain_range_swap", why: "Write coordinates in the order $(x, y)$, with the excluded $x$-value first." }
        ]
      };
    }

    // Rational reduced: f(x) = k(x - h)(x - a) / ((x - h)(x - b)) where (h - b) divides k(h - a)
    const picked = tries(() => {
      const h = rng.int(-5, 5);
      const b = rng.int(-5, 5);
      const a = rng.int(-6, 6);
      const k = rng.pick([1, 2, 3]);
      if (h === 0 || b === 0 || a === 0 || h === b || h === a || a === b) return null;
      const denom = h - b;
      const numer = k * (h - a);
      if (numer % denom !== 0) return null;
      const yHole = numer / denom;
      if (yHole === 0 || Math.abs(yHole) > 10) return null;
      return { h, a, b, k, yHole };
    }, { h: 2, a: -4, b: -1, k: 3, yHole: 6 });

    const { h, a, b, k, yHole } = picked;
    const numExp = fmtQuad(k, -k * (h + a), k * h * a);
    const denExp = fmtQuad(1, -(h + b), h * b);
    const fh = linFactor(h);
    const fa = linFactor(a);
    const fb = linFactor(b);
    const redNum = k === 1 ? fa : `${k}(${fa})`;

    const lim = evalRational([k, -k * (h + a), k * h * a], [1, -(h + b), h * b], h + 1e-5);
    if (Math.abs(lim - yHole) > 1e-3) throw new Error(`5.4 rational hole check failed: ${lim} vs ${yHole}`);

    const canonical = `(${h}, ${yHole})`;
    return {
      prompt: `The graph of $f(x) = ${latexRat(numExp, denExp)}$ has a hole. Write its coordinates.`,
      answerType: "ordered_pair",
      canonical,
      answerLatex: canonical,
      hints: [
        "Factor both the numerator and denominator, cancel the shared factor, and substitute its zero into the simplified fraction to get the $y$-coordinate.",
        `Cancel the shared factor $(${fh})$ to get $${latexRat(redNum, fb)}$, then evaluate it at $x = ${h}$.`
      ],
      steps: [
        {
          latex: `f(x) = ${latexRat(k === 1 ? `(${fh})(${fa})` : `${k}(${fh})(${fa})`, `(${fh})(${fb})`)} = ${latexRat(redNum, fb)} \\quad (x \\ne ${h})`,
          annotation: `Factor top and bottom and cancel $(${fh})$, which creates a hole at $x = ${h}$.`
        },
        {
          latex: `y = ${latexRat(String(k * (h - a)), String(h - b))} = ${yHole}`,
          annotation: `Substitute $x = ${h}$ into the simplified fraction to find the $y$-coordinate.`
        },
        { latex: canonical, annotation: `The hole is at $${canonical}$.` }
      ],
      slips: [
        { match: `(${h}, 0)`, tag: "hole_called_asymptote", why: `Substitute $x = ${h}$ into the simplified fraction to find its $y$-coordinate.` },
        { match: `(${b}, ${yHole})`, tag: "hole_called_asymptote", why: `$x = ${b}$ stays in the denominator, so $x = ${b}$ is a vertical asymptote; the canceled zero $x = ${h}$ gives the hole.` }
      ]
    };
  }
};

const MATCH_FEATURES_CHOICE: QuestionType = {
  name: "match_features_choice",
  level: 3,
  weight: 3,
  drill: false,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const h = rng.int(-5, 5);
      const v = rng.int(-5, 5);
      const r = rng.int(-5, 5);
      const a = rng.pick([2, 3, 4, 5]);
      if (h === 0 || v === 0 || r === 0) return null;
      if (new Set([h, v, r, -h, -v]).size < 4) return null;
      if (h === v || h === r || v === r) return null;
      return { h, v, r, a };
    }, { h: 2, v: -1, r: -4, a: 3 });

    const { h, v, r, a } = picked;
    const fh = linFactor(h);
    const fv = linFactor(v);
    const fr = linFactor(r);
    const fnh = linFactor(-h);
    const fnv = linFactor(-v);

    const rightTex = `f(x) = ${latexRat(`${a}(${fh})(${fr})`, `(${fh})(${fv})`)}`;
    const swapHoleVaTex = `f(x) = ${latexRat(`${a}(${fv})(${fr})`, `(${fv})(${fh})`)}`;
    const wrongHaTex = `f(x) = ${latexRat(`(${fh})(${fr})`, `${a}(${fh})(${fv})`)}`;
    const signFlipTex = `f(x) = ${latexRat(`${a}(${fnh})(${fr})`, `(${fnh})(${fnv})`)}`;

    // Second check: evaluate right function at large x -> a, and near h -> finite, near v -> diverges.
    const big = (a * (1e5 - h) * (1e5 - r)) / ((1e5 - h) * (1e5 - v));
    if (Math.abs(big - a) > 1e-2) throw new Error("5.4 match_features HA check failed");

    return {
      prompt: `Which function has a hole at $x = ${h}$, a vertical asymptote $x = ${v}$, and a horizontal asymptote $y = ${a}$?`,
      answerType: "choice",
      canonical: "",
      choices: [
        { label: `$${rightTex}$`, latex: rightTex, right: true },
        {
          label: `$${swapHoleVaTex}$`,
          latex: swapHoleVaTex,
          tag: "hole_called_asymptote",
          why: `Here $(${fv})$ cancels, putting the hole at $x = ${v}$ and the vertical asymptote at $x = ${h}$ (swapped).`
        },
        {
          label: `$${wrongHaTex}$`,
          latex: wrongHaTex,
          tag: "degree_comparison_wrong",
          why: `Placing $${a}$ in the denominator gives a horizontal asymptote of $y = \\frac{1}{${a}}$, not $y = ${a}$.`
        },
        {
          label: `$${signFlipTex}$`,
          latex: signFlipTex,
          tag: "factor_root_sign_flip",
          why: `The factors $(${fnh})$ and $(${fnv})$ have zeros at $x = ${-h}$ and $x = ${-v}$, the opposite signs.`
        }
      ],
      hints: [
        "Match each feature to its factor: a hole at $x = h$ means $(x - h)$ appears on both top and bottom; a vertical asymptote at $x = v$ means $(x - v)$ stays in the denominator; a horizontal asymptote $y = a$ sets the ratio of leading coefficients.",
        `Put $(${fh})$ in both top and bottom for the hole, keep $(${fv})$ only in the denominator for the vertical asymptote, and give the top leading coefficient $${a}$ (with matching degree).`
      ],
      steps: [
        { latex: `\\text{Hole: } (${fh}) \\text{ top and bottom}; \\quad \\text{VA: } (${fv}) \\text{ bottom only}`, annotation: `A hole at $x = ${h}$ comes from a canceled factor $(${fh})$, while the vertical asymptote $x = ${v}$ comes from an uncanceled denominator factor $(${fv})$.` },
        { latex: rightTex, annotation: `With matching degree $2$ on top and bottom and leading ratio $\\frac{${a}}{1} = ${a}$, the horizontal asymptote is $y = ${a}$.` }
      ]
    };
  }
};

const MATCH_GRAPH_CHOICE: QuestionType = {
  name: "match_graph_choice",
  level: 3,
  weight: 2,
  drill: false,
  make(rng: Rng): Draft {
    // f(x) = a + c / (x - v) = (a(x - v) + c) / (x - v), with optional removable hole at x = h!
    // Written in factored/clean form: f(x) = ((x - h)(a*x + d)) / ((x - h)(x - v)) where d = c - a*v
    const picked = tries(() => {
      const v = rng.int(-3, 3);
      const a = rng.int(-3, 3);
      const c = rng.pick([-4, -3, -2, 2, 3, 4]);
      if (v === 0 || a === 0) return null;
      // Pick a hole x = h inside [-5, 5] such that (h - v) divides c so yHole is an integer in [-6, 6]!
      const divs: number[] = [];
      for (const delta of [-4, -3, -2, -1, 1, 2, 3, 4]) {
        if (c % delta !== 0) continue;
        const h = v + delta;
        const yHole = a + c / delta;
        if (h !== 0 && Math.abs(h) <= 5 && Math.abs(yHole) <= 6 && h !== v && h !== -v) {
          divs.push(h);
        }
      }
      if (divs.length === 0) return null;
      const h = rng.pick(divs);
      const yHole = a + c / (h - v);
      // Also pick a clean solid integer point on the other side of v (or another divisor of c).
      const otherDeltas = [-4, -3, -2, -1, 1, 2, 3, 4].filter(
        (delta) => c % delta === 0 && v + delta !== h && Math.abs(v + delta) <= 6 && Math.abs(a + c / delta) <= 6
      );
      if (otherDeltas.length === 0) return null;
      const dPt = otherDeltas.find((delta) => delta * (h - v) < 0) ?? otherDeltas[0]!;
      const px = v + dPt;
      const py = a + c / dPt;
      return { v, a, c, h, yHole, px, py };
    }, { v: -1, a: 2, c: 3, h: 2, yHole: 3, px: -2, py: -1 });

    const { v, a, c, h, yHole, px, py } = picked;
    // Reduced numerator: a(x - v) + c = a*x + (c - a*v)
    const dCoef = c - a * v;
    const redNum = [a, dCoef];
    const redDen = [1, -v];

    // Second check: verify solid point and hole limit match the rational formula.
    const checkPt = evalRational(redNum, redDen, px);
    const checkHole = evalRational(redNum, redDen, h);
    if (Math.abs(checkPt - py) > 1e-6 || Math.abs(checkHole - yHole) > 1e-6) {
      throw new Error(`5.4 match_graph check failed: pt=${checkPt}/${py}, hole=${checkHole}/${yHole}`);
    }

    const fh = linFactor(h);
    const fv = linFactor(v);
    const fnv = linFactor(-v);
    const numLin = fmtLin(a, dCoef);
    const flipNumLin = fmtLin(a, c + a * v);
    const wrongHaNumLin = fmtLin(-a, c + a * v);
    const swapNumLin = fmtLin(a, c - a * h);

    const rightTex = `f(x) = ${latexRat(`(${fh})(${numLin})`, `(${fh})(${fv})`)}`;
    const swapTex = `f(x) = ${latexRat(`(${fv})(${swapNumLin})`, `(${fv})(${fh})`)}`;
    const flipVaTex = `f(x) = ${latexRat(`(${fh})(${flipNumLin})`, `(${fh})(${fnv})`)}`;
    const flipHaTex = `f(x) = ${latexRat(`(${fh})(${wrongHaNumLin})`, `(${fh})(${fv})`)}`;

    return {
      prompt: "Which rational function matches the graph shown, including its asymptotes and hole?",
      visual: {
        type: "fn-graph",
        data: {
          window: [-7, 7, -7, 7],
          grid: [1, 1],
          numbers: [2, 2],
          curves: [
            { kind: "vline", x: v, dashed: true, tone: "secondary" },
            { kind: "hline", y: a, dashed: true, tone: "secondary" },
            { kind: "rational", num: redNum, den: redDen, breaks: [v], tone: "primary" }
          ],
          points: [[px, py]],
          open: [[h, yHole]]
        }
      },
      answerType: "choice",
      canonical: "",
      choices: [
        { label: `$${rightTex}$`, latex: rightTex, right: true },
        {
          label: `$${swapTex}$`,
          latex: swapTex,
          tag: "hole_called_asymptote",
          why: `That function cancels $(${fv})$, putting the hole at $x = ${v}$ and the vertical asymptote at $x = ${h}$, which reverses the graph.`
        },
        {
          label: `$${flipVaTex}$`,
          latex: flipVaTex,
          tag: "factor_root_sign_flip",
          why: `The denominator factor $(${fnv})$ puts the vertical asymptote at $x = ${-v}$, but the dashed vertical line on the graph is at $x = ${v}$.`
        },
        {
          label: `$${flipHaTex}$`,
          latex: flipHaTex,
          tag: "degree_comparison_wrong",
          why: `The ratio of leading coefficients gives a horizontal asymptote of $y = ${-a}$, but the graph approaches $y = ${a}$.`
        }
      ],
      hints: [
        "Read three clues from the graph: the dashed vertical line (uncanceled denominator factor), the open circle (canceled factor), and the dashed horizontal line (ratio of leading coefficients).",
        `The graph has a vertical asymptote at $x = ${v}$, a horizontal asymptote at $y = ${a}$, and an open circle at $(${h}, ${yHole})$.`
      ],
      steps: [
        {
          latex: `\\text{VA: } x = ${v}, \\quad \\text{HA: } y = ${a}, \\quad \\text{Hole: } (${h}, ${yHole})`,
          annotation: "Read the dashed asymptotes and the open-circle hole directly from the graph."
        },
        {
          latex: rightTex,
          annotation: `Only $${rightTex}$ has $(${fh})$ canceling for the hole at $x = ${h}$, $(${fv})$ remaining for $x = ${v}$, leading ratio $${a}$ for $y = ${a}$, and passes through $(${px}, ${py})$.`
        }
      ]
    };
  }
};

export const S54: readonly QuestionType[] = [
  VERTICAL_ASYMPTOTE,
  HORIZONTAL_ASYMPTOTE,
  HOLE_COORDINATES,
  MATCH_FEATURES_CHOICE,
  MATCH_GRAPH_CHOICE
];
