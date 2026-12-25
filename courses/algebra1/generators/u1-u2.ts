/**
 * Algebra 1 Domain A generators:
 * - Unit 1 (`U1.S1`–`U1.S7`): Linear Models, Forms & Literal Equations
 * - Unit 2 (`U2.S1`–`U2.S6`): Systems of Equations & Inequalities
 */
import type { Surface, WordScaffold } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import {
  addPhrase,
  buildChoices,
  fmtCoeffVar,
  fmtFracCoeffVar,
  fmtLinearCanon,
  fmtLead,
  fmtLinearLatex,
  fmtShift,
  fmtSigned,
  fmtSubstituted,
  fmtTail,
  fracCanon,
  fracLatex,
  fracWork,
  gcd,
  paren,
  pickInt,
  reduceFrac,
  sampleCurve,
  solveLinear,
  undoPhrase,
  wrapNeg,
  type RawDraft,
  type SkillGenerator,
  type StepSpec
} from "./helpers.ts";
import { LITERAL_FAMILIES, type FormulaItem } from "./literal-bank.ts";

const r = String.raw;

const SLOPES: readonly [number, number][] = [
  [2, 1], [-2, 1], [3, 1], [-3, 1],
  [1, 2], [-1, 2], [2, 3], [-2, 3], [3, 4], [-3, 4]
];

function fmtPoint(x: number, y: number): string {
  return `(${x}, ${y})`;
}

/** Slope and a point to slope-intercept form, with every product and sum shown. */
function pointSlopeSteps(mNum: number, mDen: number, x1: number, y1: number): StepSpec[] {
  const mLat = fracLatex(mNum, mDen);
  const shift = (-x1 * mNum) / mDen;
  const line = `y = ${fmtLinearLatex(mNum, mDen, shift + y1)}`;
  const slopeTerm = fmtLinearLatex(mNum, mDen, 0);
  return [
    { latex: `${fmtShift("y", -y1)} = ${mLat}(${fmtShift("x", -x1)})`, annotation: `Substitute $m = ${mLat}$ and $(x_1, y_1) = ${fmtPoint(x1, y1)}$ into point-slope form.` },
    { latex: `${fmtShift("y", -y1)} = ${slopeTerm} ${fmtSigned(shift)}`, annotation: `Distribute the slope: $${mLat} \\cdot ${paren(-x1)} = ${shift}$.${y1 === 0 ? " Because $y_1 = 0$, this is already slope-intercept form." : ""}` },
    ...(y1 === 0 ? [] : [{ latex: line, annotation: `${addPhrase(y1)} ${y1 < 0 ? "from" : "to"} both sides: $${shift} ${fmtSigned(y1)} = ${shift + y1}$.` }]),
    { latex: `${mLat}(${x1})${fmtTail(shift + y1)} = ${y1}`, annotation: `Check: put $x = ${x1}$ into the line. It gives $y = ${y1}$, which matches the point.` }
  ];
}

/** One branch of an absolute-value equation: solves bx + c = value on one line. */
function branchWork(b: number, c: number, value: number): string {
  const moved = `${value} ${fmtSigned(-c)} = ${value - c}`;
  return b === 1 ? `x = ${moved}` : `${b}x = ${moved}, \\quad x = \\frac{${value - c}}{${b}} = ${(value - c) / b}`;
}

/** Solves y = mx + b with ax + ky = c by substitution. */
function substitutionSteps(a: number, k: number, m: number, b: number, c: number, x: number, y: number): StepSpec[] {
  const total = a + k * m;
  return [
    { latex: `${a}x ${k}(${fmtLinearLatex(m, 1, b)}) = ${c}`, annotation: "Replace $y$ with the expression from equation 1 inside parentheses." },
    { latex: `${a}x ${fmtCoeffVar(k * m, "x")}${fmtTail(k * b)} = ${c}`, annotation: `Distribute $${k}$: $${k} \\cdot ${paren(m)} = ${k * m}$${b === 0 ? "" : ` and $${k} \\cdot ${paren(b)} = ${k * b}$`}.` },
    { latex: `${fmtCoeffVar(total, "x", true)}${fmtTail(k * b)} = ${c}`, annotation: `Combine the $x$-terms: $${a}x ${fmtCoeffVar(k * m, "x")} = ${fmtCoeffVar(total, "x", true)}$.` },
    ...solveLinear("x", total, k * b, c),
    { latex: `y = ${m}(${x})${fmtTail(b)} = ${y}`, annotation: `Substitute $x = ${x}$ back into equation 1 to find $y$.` },
    { latex: `${a}(${x}) - ${-k}(${y}) = ${a * x} ${fmtSigned(k * y)} = ${c}`, annotation: `Check the pair in equation 2. The solution is $(${x}, ${y})$.` }
  ];
}

type Row = readonly [a: number, b: number, c: number];
const rowLeft = ([a, b]: Row): string => (a === 0 ? fmtCoeffVar(b, "y", true) : `${fmtCoeffVar(a, "x", true)}${b === 0 ? "" : ` ${fmtCoeffVar(b, "y")}`}`);
const rowLatex = (row: Row): string => `${rowLeft(row)} = ${row[2]}`;

/** Lines up the y-terms, then adds or subtracts the equations. */
function eliminateY(e1: Row, e2: Row): { steps: StepSpec[]; coeff: number; total: number } {
  const size = (Math.abs(e1[1]) * Math.abs(e2[1])) / gcd(e1[1], e2[1]);
  const scale = (row: Row): { by: number; row: Row } => {
    const by = size / Math.abs(row[1]);
    return { by, row: [row[0] * by, row[1] * by, row[2] * by] };
  };
  const [s1, s2] = [scale(e1), scale(e2)];
  const add = s1.row[1] === -s2.row[1];
  const sign = add ? 1 : -1;
  const [coeff, total] = [s1.row[0] + sign * s2.row[0], s1.row[2] + sign * s2.row[2]];
  const yTerm = (row: Row) => `$${fmtCoeffVar(row[1], "y", true)}$`;
  return {
    coeff,
    total,
    steps: [
      ...[s1, s2].flatMap((s, i) => (s.by === 1 ? [] : [{ latex: rowLatex(s.row), annotation: `Multiply every term of equation ${i + 1} by ${s.by}, so the $y$-terms match in size.` }])),
      {
        latex: `(${rowLeft(s1.row)}) ${add ? "+" : "-"} (${rowLeft(s2.row)}) = ${s1.row[2]} ${add ? "+" : "-"} ${paren(s2.row[2])}`,
        annotation: add ? `The $y$-terms ${yTerm(s1.row)} and ${yTerm(s2.row)} are opposites. Add the equations to eliminate $y$.` : `Both equations have the $y$-term ${yTerm(s1.row)}. Subtract the equations to eliminate $y$.`
      },
      { latex: `${fmtCoeffVar(coeff, "x", true)} = ${total}`, annotation: `Combine like terms: $${fmtCoeffVar(s1.row[0], "x", true)} ${fmtCoeffVar(sign * s2.row[0], "x")} = ${fmtCoeffVar(coeff, "x", true)}$.` }
    ]
  };
}

function eliminationSteps(e1: Row, e2: Row, x: number, y: number): StepSpec[] {
  const first = e2[1] === 0 ? { steps: [{ latex: rowLatex(e2), annotation: "Start with the second equation, where $y$ is already eliminated." }], coeff: e2[0], total: e2[2] } : eliminateY(e1, e2);
  const [a, b, c] = e1;
  return [
    ...first.steps,
    ...solveLinear("x", first.coeff, 0, first.total),
    { latex: `${fmtSubstituted(a, x)} ${fmtCoeffVar(b, "y")} = ${c}`, annotation: `Back-substitute $x = ${x}$ into equation 1.` },
    { latex: `${fmtCoeffVar(b, "y", true)} = ${c} ${fmtSigned(-a * x)} = ${c - a * x}`, annotation: `${undoPhrase(a * x)}` },
    ...solveLinear("y", b, 0, c - a * x),
    { latex: `${fmtSubstituted(e2[0], x)}${e2[1] === 0 ? "" : ` ${e2[1] < 0 ? "-" : "+"} ${Math.abs(e2[1]) === 1 ? paren(y) : `${Math.abs(e2[1])}(${y})`}`} = ${e2[2]}`, annotation: `Check the pair in equation 2. The solution is $(${x}, ${y})$.` }
  ];
}

function genU1S1(rng: Rng): RawDraft {
  // Point-Slope Form & Writing Linear Equations (forbid m = +-1; >=50% negative coords; clean integer y-int)
  const [mNum, mDen] = rng.pick(SLOPES);
  const k = rng.pick([-3, -2, -1, 1, 2, 3]);
  const x1 = k * mDen;
  const b = pickInt(rng, -7, 7, [0]);
  const y1 = k * mNum + b;
  const clampedY1 = Math.abs(y1) <= 9 ? y1 : b;
  const useX1 = Math.abs(y1) <= 9 ? x1 : 0;
  // Ensure non-zero x1 when possible and >=50% negative coords
  const finalX1 = useX1 === 0 ? -mDen : useX1;
  const finalY1 = (finalX1 / mDen) * mNum + b;

  const subVariant = rng.int(0, 1);
  const mLat = fracLatex(mNum, mDen);
  const eqLat = `y = ${fmtLinearLatex(mNum, mDen, b)}`;
  const eqCanon = `y = ${fmtLinearCanon(mNum, mDen, b)}`;
  const xMinus = finalX1 >= 0 ? `x - ${finalX1}` : `x + ${-finalX1}`;
  const yMinus = fmtShift("y", -finalY1);

  if (subVariant === 0) {
    return {
      answerType: "linear_eq_2var",
      canonical: eqCanon,
      answerLatex: eqLat,
      variables: ["x", "y"],
      answerMeta: { requiredForm: "slope_intercept" },
      promptText: `Write the equation of the line with slope $${mLat}$ passing through $${fmtPoint(finalX1, finalY1)}$ in slope-intercept form ($y = mx + b$).`,
      hints: [
        r`Start with point-slope form: $y - y_1 = m(x - x_1)$.`,
        `Watch double negatives: subtracting ${finalX1} gives $(${xMinus})$.`,
        `Distribute $${mLat}$ and isolate $y$.`
      ],
      steps: pointSlopeSteps(mNum, mDen, finalX1, finalY1),
      misconceptions: [
        { tag: "sign_flip_point_slope", match: `y = ${fmtLinearCanon(mNum, mDen, finalY1 + (finalX1 / mDen) * mNum)}`, feedback: r`Check the sign in $x - x_1$: subtracting a negative becomes addition.` }
      ]
    };
  }

  // Two-point variant
  const step2 = finalX1 < 0 ? 1 : -1;
  const x2 = finalX1 + step2 * mDen;
  const y2 = (x2 / mDen) * mNum + b;
  return {
    answerType: "linear_eq_2var",
    canonical: eqCanon,
    answerLatex: eqLat,
    variables: ["x", "y"],
    answerMeta: { requiredForm: "slope_intercept" },
    promptText: `Write the equation of the line passing through $${fmtPoint(finalX1, finalY1)}$ and $${fmtPoint(x2, y2)}$ in slope-intercept form ($y = mx + b$).`,
    hints: [
      r`First find the slope $m = \frac{y_2 - y_1}{x_2 - x_1}$.`,
      `Substitute $m$ and either point into $y - y_1 = m(x - x_1)$.`,
      `Distribute and solve for $y$.`
    ],
    steps: [
      { latex: `m = \\frac{${y2} - ${paren(finalY1)}}{${x2} - ${paren(finalX1)}} = ${fracWork(y2 - finalY1, x2 - finalX1)}`, annotation: "Compute the slope using rise over run." },
      ...pointSlopeSteps(mNum, mDen, finalX1, finalY1)
    ],
    misconceptions: [
      { tag: "sign_flip_point_slope", match: `y = ${fmtLinearCanon(mNum, mDen, finalY1 + (finalX1 / mDen) * mNum)}`, feedback: r`Watch signs when substituting negative coordinates into $y - y_1 = m(x - x_1)$.` }
    ]
  };
}

function genU1S2(rng: Rng): RawDraft {
  // Standard Form & Intercepts (Ax + By = C, A > 0, gcd(A,B,C)=1, integer intercepts in [-8,8])
  const pairs: readonly [number, number][] = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, -3], [3, -4], [3, -2], [4, -3], [5, -2]];
  const [A, B] = rng.pick(pairs);
  const k = rng.pick([-2, -1, 1, 2]);
  const C = A * B * k;
  const xInt = C / A;
  const yInt = C / B;
  // Normalize so gcd(A,B,C) = 1? Wait: if C = A*B*k, gcd(A,B)=1 so gcd(A,B,C)=1 always!
  const mode = rng.int(0, 1);

  if (mode === 0) {
    // Rewrite slope-intercept into Standard Form Ax + By = C with A > 0, integer coeffs
    const [mNum, mDen] = reduceFrac(-A, B);
    const stdLat = `${A}x ${fmtCoeffVar(B, "y")} = ${C}`;
    const stdCanon = `${A}x ${B >= 0 ? "+" : "-"} ${Math.abs(B)}y = ${C}`;
    const siLat = `y = ${fmtLinearLatex(mNum, mDen, yInt)}`;
    return {
      answerType: "linear_eq_2var",
      canonical: stdCanon,
      answerLatex: stdLat,
      variables: ["x", "y"],
      answerMeta: { requiredForm: "standard_form" },
      promptText: `Rewrite the equation $${siLat}$ in standard form $Ax + By = C$ with integer coefficients and $A > 0$.`,
      hints: [
        `Multiply every term by ${Math.abs(B)} to clear the fraction.`,
        `Move the $x$-term to the left side so $x$ and $y$ are together.`,
        `Make sure the coefficient of $x$ is positive.`
      ],
      steps: [
        { latex: `${Math.abs(B)}y = ${mNum}x ${fmtSigned(yInt * Math.abs(B))}`, annotation: `Multiply both sides by ${Math.abs(B)} to clear fractions.` },
        { latex: `${A}x ${fmtCoeffVar(B, "y")} = ${C}`, annotation: "Move both variable terms to the left side with $A > 0$." },
        { latex: stdLat, annotation: `Check $\\gcd(${A}, ${Math.abs(B)}, ${Math.abs(C)}) = ${gcd(gcd(A, Math.abs(B)), Math.abs(C))}$ and $A > 0$.` }
      ]
    };
  }

  // Find x- or y-intercept from Ax + By = C
  const askX = (rng.int(0, 1) === 1);
  const stdLat = `${A}x ${fmtCoeffVar(B, "y")} = ${C}`;
  const target = askX ? xInt : yInt;
  const zeroVar = askX ? "y" : "x";
  const solveVar = askX ? "x" : "y";
  const coeff = askX ? A : B;
  return {
    answerType: "ordered_pair",
    canonical: askX ? `(${xInt}, 0)` : `(0, ${yInt})`,
    answerLatex: askX ? `(${xInt}, 0)` : `(0, ${yInt})`,
    promptText: `Find the $${solveVar}$-intercept of the line $${stdLat}$ as an ordered pair.`,
    hints: [
      `To find the $${solveVar}$-intercept, set $${zeroVar} = 0$.`,
      `Solve $${coeff}${solveVar} = ${C}$.`,
      `Write your answer as an ordered pair $(x, y)$.`
    ],
    steps: [
      { latex: `${coeff}${solveVar} = ${C}`, annotation: `Substitute $${zeroVar} = 0$ into $${stdLat}$.` },
      { latex: `${solveVar} = \\frac{${C}}{${coeff}} = ${target}`, annotation: `Divide both sides by ${coeff}.` },
      { latex: askX ? `(${xInt}, 0)` : `(0, ${yInt})`, annotation: `Write the intercept as $(x, y)$.` }
    ]
  };
}

function genU1S3(rng: Rng): RawDraft {
  // Parallel & Perpendicular Lines (>=50% fractional slopes; forbid m = +-1; include horiz/vert pairs)
  const sub = rng.int(0, 4);
  if (sub === 0) {
    // Horizontal / vertical perpendicular pair
    const isHorizGiven = (rng.int(0, 1) === 1);
    const px = pickInt(rng, -6, 6, [0]);
    const py = pickInt(rng, -6, 6, [0]);
    const c = pickInt(rng, -5, 5, [isHorizGiven ? py : px]);
    const given = isHorizGiven ? `y = ${c}` : `x = ${c}`;
    const ans = isHorizGiven ? `x = ${px}` : `y = ${py}`;
    return {
      answerType: "linear_eq_2var",
      canonical: ans,
      answerLatex: ans,
      variables: ["x", "y"],
      promptText: `Write the equation of the line perpendicular to $${given}$ that passes through $${fmtPoint(px, py)}$.`,
      hints: [
        isHorizGiven ? `$${given}$ is horizontal (slope $0$), so a perpendicular line is vertical.` : `$${given}$ is vertical (undefined slope), so a perpendicular line is horizontal.`,
        isHorizGiven ? `Vertical lines have the form $x = c$.` : `Horizontal lines have the form $y = c$.`
      ],
      steps: [
        { latex: given, annotation: isHorizGiven ? "Identify this as a horizontal line ($m = 0$)." : "Identify this as a vertical line (undefined slope)." },
        { latex: ans, annotation: isHorizGiven ? `A perpendicular vertical line through $(${px}, ${py})$ keeps $x = ${px}$ constant.` : `A perpendicular horizontal line through $(${px}, ${py})$ keeps $y = ${py}$ constant.` }
      ]
    };
  }

  const isPerp = sub >= 2;
  const [gNum, gDen] = rng.pick(SLOPES);
  const [tNum, tDen] = isPerp ? reduceFrac(-gDen, gNum) : [gNum, gDen];
  const k = rng.pick([-2, -1, 1, 2]);
  const x1 = k * tDen;
  const bNew = pickInt(rng, -7, 7, [0]);
  const y1 = k * tNum + bNew;
  const bOld = pickInt(rng, -6, 6, [bNew]);
  const givenLat = `y = ${fmtLinearLatex(gNum, gDen, bOld)}`;
  const ansLat = `y = ${fmtLinearLatex(tNum, tDen, bNew)}`;
  const ansCanon = `y = ${fmtLinearCanon(tNum, tDen, bNew)}`;
  const tLat = fracLatex(tNum, tDen);

  return {
    answerType: "linear_eq_2var",
    canonical: ansCanon,
    answerLatex: ansLat,
    variables: ["x", "y"],
    answerMeta: { requiredForm: "slope_intercept" },
    promptText: `Write the equation of the line **${isPerp ? "perpendicular" : "parallel"}** to $${givenLat}$ passing through $${fmtPoint(x1, y1)}$ in slope-intercept form.`,
    hints: [
      isPerp ? r`Perpendicular lines have opposite-reciprocal slopes: flip $${fracLatex(gNum, gDen)}$ and negate it.` : `Parallel lines share the exact same slope: $m = ${fracLatex(gNum, gDen)}$.`,
      `Use point-slope form with $${fmtPoint(x1, y1)}$ and simplify to $y = mx + b$.`
    ],
    steps: [
      isPerp
        ? { latex: `${fracLatex(gNum, gDen)} \\cdot ${wrapNeg(tLat)} = -1`, annotation: `Take the opposite reciprocal of $${fracLatex(gNum, gDen)}$. Flip it and change its sign to get $m = ${tLat}$. The two slopes multiply to $-1$, so they are perpendicular.` }
        : { latex: `m = ${tLat}`, annotation: `Read the slope of the given line. Keep the same slope $m = ${tLat}$ for a parallel line.` },
      ...pointSlopeSteps(tNum, tDen, x1, y1)
    ],
    misconceptions: isPerp
      ? [
          {
            tag: "perp_reciprocal_sign",
            match: `y = ${fmtLinearCanon(-tNum, tDen, y1 - (-tNum / tDen) * x1)}`,
            feedback: "Remember to BOTH flip the fraction AND change its sign for a perpendicular slope."
          }
        ]
      : []
  };
}

/** What a 1.4 budget question buys: the first item (one, many) and the second item (one, many). */
const BUDGET_ITEMS = [
  ["notebook", "notebooks", "folder", "folders"],
  ["seed packet", "seed packets", "plant pot", "plant pots"],
  ["paintbrush", "paintbrushes", "canvas", "canvases"],
  ["muffin", "muffins", "smoothie", "smoothies"],
  ["bus ticket", "bus tickets", "museum pass", "museum passes"]
] as const;
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

function genU1S4(rng: Rng, surface: Surface): RawDraft {
  // Linear Modeling & Word Problems (mix y = mx + b and Ax + By = C; drill = choice; study = wordScaffold + choice/FR)
  const isStandard = (rng.int(0, 1) === 1);
  if (!isStandard) {
    const rate = rng.pick([12, 15, 18, 22, 25, 30]);
    const fee = rng.pick([20, 25, 35, 40, 45, 50]);
    const hrs = rng.int(3, 8);
    const total = rate * hrs + fee;
    const eqLat = `y = ${rate}x + ${fee}`;
    const scaffold: WordScaffold = {
      targetPrompt: "Write the cost equation and find the total charge.",
      targetQuantity: "total rental cost $y$",
      targetUnits: "dollars",
      noisePhrases: [],
      cluePhrases: [
        { text: `\\$${fee} flat deposit`, role: "starting value (y-intercept b)", mathPiece: String(fee) },
        { text: `\\$${rate} per hour`, role: "constant rate (slope m)", mathPiece: `${rate}x` }
      ],
      varPrompt: "What does $x$ represent in the model?",
      varOptions: [
        { label: "The number of hours rented", correct: true },
        { label: "The flat deposit in dollars", correct: false },
        { label: "The total cost in dollars", correct: false }
      ],
      concreteCheck: { prompt: `How much does a 1-hour rental cost?`, answer: String(rate + fee) },
      translationSteps: [{ english: `Total = (rate per hour)(hours) + flat fee`, mathLatex: eqLat }],
      modelCanonical: `y = ${rate}x + ${fee}`,
      modelLatex: eqLat,
      unitLabel: "dollars",
      sanityQuestion: `For ${hrs} hours, should the total be greater than \\$${fee}?`,
      sanityAnswer: `Yes. The deposit alone is \\$${fee}, and every hour adds \\$${rate} more.`,
      unitTrapCheck: "Check that hourly rate multiplies hours, not the flat fee."
    };

    if (surface === "drill") {
      const choices = buildChoices(rng, [
        { label: `$${eqLat}$`, latex: eqLat, isCorrect: true },
        { label: `$y = ${fee}x + ${rate}$`, latex: `y = ${fee}x + ${rate}`, isCorrect: false, misconceptionTag: "sign_flip_point_slope", feedback: `\\$${rate} is the hourly rate (slope) and \\$${fee} is the one-time fee (intercept).` },
        { label: `$y = ${rate}x - ${fee}$`, latex: `y = ${rate}x - ${fee}`, isCorrect: false, misconceptionTag: "sign_flip_point_slope", feedback: "A flat deposit adds to the cost, so add it." },
        { label: `$y = ${rate + fee}x$`, latex: `y = ${rate + fee}x`, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: "The flat fee is charged once, not every hour." }
      ]);
      return {
        answerType: "choice",
        canonical: choices.find((c) => c.isCorrect)!.id,
        choices,
        promptText: `A kayak rental charges a \\$${fee} deposit plus \\$${rate} per hour. Which equation models the total cost $y$ for $x$ hours?`,
        hints: [
          "The total cost is the hourly charges plus the one-time deposit, so the model has the form $y = mx + b$.",
          "The per-hour rate multiplies the number of hours, so it is the slope $m$. The deposit is charged once, so it is $b$."
        ],
        steps: [
          { latex: `m = ${rate}, \\quad b = ${fee}`, annotation: "Identify the constant rate per hour and the starting fee." },
          { latex: eqLat, annotation: "Substitute into $y = mx + b$." }
        ]
      };
    }

    return {
      answerType: "integer",
      canonical: String(total),
      answerLatex: String(total),
      promptText: `A kayak rental charges a flat deposit of \\$${fee} plus \\$${rate} per hour. Write a linear model and find the total cost (in dollars) for ${hrs === 8 ? "an" : "a"} ${hrs}-hour rental.`,
      hints: [
        `Identify the slope $m = ${rate}$ and $y$-intercept $b = ${fee}$.`,
        `Build $y = ${rate}x + ${fee}$ and plug in $x = ${hrs}$.`
      ],
      steps: [
        { latex: eqLat, annotation: "Write the slope-intercept model using rate and flat fee." },
        { latex: `y = ${rate}(${hrs}) + ${fee} = ${rate * hrs} + ${fee} = ${total}`, annotation: `Substitute $x = ${hrs}$ and simplify.` }
      ],
      wordScaffold: scaffold
    };
  }

  // Dual-rate budget constraint Ax + By = C
  const pA = rng.pick([4, 5, 6, 8]);
  const pB = rng.pick([3, 7, 9, 10]);
  const qA = rng.int(3, 7);
  const qB = rng.int(2, 6);
  const budget = pA * qA + pB * qB;
  const eqLat = `${pA}x + ${pB}y = ${budget}`;
  const [one, many, other, others] = rng.pick(BUDGET_ITEMS);
  const scaffold: WordScaffold = {
    targetPrompt: `Model the \\$${budget} budget with $x$ ${many} and $y$ ${others}.`,
    targetQuantity: `number of ${others} $y$`,
    targetUnits: others,
    noisePhrases: [],
    cluePhrases: [
      { text: `\\$${pA} per ${one}`, role: `cost of $x$ ${many}`, mathPiece: `${pA}x` },
      { text: `\\$${pB} per ${other}`, role: `cost of $y$ ${others}`, mathPiece: `${pB}y` },
      { text: `total budget \\$${budget}`, role: "constant total $C$", mathPiece: String(budget) }
    ],
    varPrompt: "What do $x$ and $y$ stand for?",
    varOptions: [
      { label: `$x$ = number of ${many}, $y$ = number of ${others}`, correct: true },
      { label: `$x$ = price of one ${one}, $y$ = price of one ${other}`, correct: false },
      { label: `$x$ = dollars spent on ${many}, $y$ = dollars spent on ${others}`, correct: false }
    ],
    concreteCheck: { prompt: `If you buy ${qA} ${many}, how much money is spent on ${many}?`, answer: String(pA * qA) },
    translationSteps: [{ english: `Money for ${many} + money for ${others} = total budget`, mathLatex: eqLat }],
    modelCanonical: `${pA}x + ${pB}y = ${budget}`,
    modelLatex: eqLat,
    unitLabel: others,
    sanityQuestion: `Put $x = ${qA}$ and your value of $y$ into $${pA}x + ${pB}y$. Do you get ${budget}?`,
    sanityAnswer: "If you do, your answer is right. If not, check your steps.",
    unitTrapCheck: `Keep $x$ paired with ${many} and $y$ paired with ${others}.`
  };

  if (surface === "drill") {
    const choices = buildChoices(rng, [
      { label: eqLat, latex: eqLat, isCorrect: true },
      { label: `${pB}x + ${pA}y = ${budget}`, latex: `${pB}x + ${pA}y = ${budget}`, isCorrect: false, misconceptionTag: "sign_flip_point_slope", feedback: `Keep \\$${pA} attached to $x$ and \\$${pB} attached to $y$.` },
      { label: `${pA + pB}(x + y) = ${budget}`, latex: `${pA + pB}(x + y) = ${budget}`, isCorrect: false, misconceptionTag: "freshman_dream", feedback: "Each item has its own separate price." },
      { label: `x + y = ${budget}`, latex: `x + y = ${budget}`, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: "Multiply each count by its unit price before adding." }
    ]);
    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      promptText: `${capital(many)} cost \\$${pA} each ($x$) and ${others} cost \\$${pB} each ($y$). Which equation represents spending exactly \\$${budget}?`,
      hints: [
        `The money spent on ${many} plus the money spent on ${others} equals the total spent.`,
        `To find the money spent on one kind of item, multiply its price by how many you buy: $x$ for ${many} and $y$ for ${others}.`
      ],
      steps: [
        { latex: `${pA}x`, annotation: `Each ${one} costs \\$${pA}, so $x$ ${many} cost $${pA}x$ dollars.` },
        { latex: `${pB}y`, annotation: `Each ${other} costs \\$${pB}, so $y$ ${others} cost $${pB}y$ dollars.` },
        { latex: eqLat, annotation: `Set the sum of both item costs equal to the total budget, \\$${budget}.` }
      ]
    };
  }

  return {
    answerType: "integer",
    canonical: String(qB),
    answerLatex: String(qB),
    promptText: `${capital(many)} cost \\$${pA} each and ${others} cost \\$${pB} each. You have a budget of \\$${budget} and buy ${qA} ${many}. How many ${others} can you buy?`,
    hints: [
      `Write the standard-form budget equation $${eqLat}$.`,
      `Substitute $x = ${qA}$ and solve for $y$.`
    ],
    steps: [
      { latex: eqLat, annotation: "Model total spending with standard form." },
      { latex: `${pA}(${qA}) + ${pB}y = ${budget}`, annotation: `Substitute $x = ${qA}$ for the ${many}. They cost $${pA} \\cdot ${qA} = ${pA * qA}$ dollars.` },
      { latex: `${pB}y = ${budget} - ${pA * qA} = ${budget - pA * qA}`, annotation: `Subtract ${pA * qA} from both sides. This money is left for ${others}.` },
      { latex: `y = \\frac{${budget - pA * qA}}{${pB}} = ${qB}`, annotation: `Divide both sides by ${pB}.` }
    ],
    wordScaffold: scaffold
  };
}

function genU1S5(rng: Rng, surface: Surface): RawDraft {
  // Literal Equations & Formula Rearrangement (real formulas + factoring out target variable ax + bx = c)
  const bank: FormulaItem[] = [
    {
      prompt: r`Solve the triangle area formula $A = \frac{1}{2}bh$ for $h$.`,
      formulaLatex: r`A = \frac{1}{2}bh`,
      target: "h",
      vars: ["A", "b", "h"],
      canon: "h = (2*A)/b",
      ansLatex: r`h = \frac{2A}{b}`,
      distractors: [
        { latex: r`h = \frac{A}{2b}`, feedback: r`Clearing $\frac{1}{2}$ multiplies both sides by $2$, rather than dividing by $2$.` },
        { latex: r`h = 2A - b`, feedback: r`$b$ multiplies $h$, so undo it by dividing by $b$, not subtracting.` },
        { latex: r`h = \frac{2b}{A}`, feedback: r`Divide $2A$ by $b$, not $2b$ by $A$.` }
      ],
      steps: [
        { latex: r`2A = bh`, annotation: r`Multiply both sides by $2$ to clear the fraction.` },
        { latex: r`h = \frac{2A}{b}`, annotation: r`Divide both sides by $b$ to isolate $h$.` }
      ]
    },
    {
      prompt: r`Solve the perimeter formula $P = 2l + 2w$ for $w$.`,
      formulaLatex: r`P = 2l + 2w`,
      target: "w",
      vars: ["P", "l", "w"],
      canon: "w = (P - 2*l)/2",
      ansLatex: r`w = \frac{P - 2l}{2}`,
      distractors: [
        { latex: r`w = \frac{P}{2} - 2l`, feedback: r`When dividing by $2$, divide BOTH $P$ and $-2l$ by $2$.` },
        { latex: r`w = \frac{P + 2l}{2}`, feedback: r`Subtract $2l$ from both sides rather than adding it.` },
        { latex: r`w = 2P - 2l`, feedback: r`Divide by $2$ instead of multiplying $P$ by $2$.` }
      ],
      steps: [
        { latex: r`P - 2l = 2w`, annotation: r`Subtract $2l$ from both sides.` },
        { latex: r`w = \frac{P - 2l}{2}`, annotation: r`Divide the entire left side by $2$.` }
      ]
    },
    {
      prompt: r`Solve the temperature formula $F = \frac{9}{5}C + 32$ for $C$.`,
      formulaLatex: r`F = \frac{9}{5}C + 32`,
      target: "C",
      vars: ["F", "C"],
      canon: "C = (5/9)*(F - 32)",
      ansLatex: r`C = \frac{5}{9}(F - 32)`,
      distractors: [
        { latex: r`C = \frac{5}{9}F - 32`, feedback: r`Subtract $32$ BEFORE multiplying by $\frac{5}{9}$ so parentheses wrap $(F - 32)$.` },
        { latex: r`C = \frac{9}{5}(F - 32)`, feedback: r`Multiply by the reciprocal $\frac{5}{9}$, not $\frac{9}{5}$.` },
        { latex: r`C = \frac{5}{9}(F + 32)`, feedback: r`Undo $+ 32$ by subtracting $32$.` }
      ],
      steps: [
        { latex: r`F - 32 = \frac{9}{5}C`, annotation: r`Subtract $32$ from both sides first.` },
        { latex: r`C = \frac{5}{9}(F - 32)`, annotation: r`Multiply the entire $(F - 32)$ quantity by the reciprocal $\frac{5}{9}$.` }
      ]
    },
    {
      prompt: r`Solve the literal equation $ax + bx = c$ for $x$ (assume $a + b \neq 0$).`,
      formulaLatex: r`ax + bx = c`,
      target: "x",
      vars: ["a", "b", "c", "x"],
      canon: "x = c/(a + b)",
      ansLatex: r`x = \frac{c}{a + b}`,
      distractors: [
        { latex: r`x = \frac{c}{a} + \frac{c}{b}`, feedback: r`Factor $x$ out first: $x(a + b) = c$, then divide by the whole sum $(a + b)$.` },
        { latex: r`x = c - a - b`, feedback: r`$(a + b)$ multiplies $x$, so divide by $(a + b)$ instead of subtracting.` },
        { latex: r`x = \frac{a + b}{c}`, feedback: r`Divide $c$ by $(a + b)$, not $(a + b)$ by $c$.` }
      ],
      steps: [
        { latex: r`x(a + b) = c`, annotation: r`Factor out the target variable $x$ from both terms.` },
        { latex: r`x = \frac{c}{a + b}`, annotation: r`Divide both sides by $(a + b)$.` }
      ]
    },
    {
      prompt: r`Solve $S = \frac{a}{1 - r}$ for $r$ (assume $S \neq 0$).`,
      formulaLatex: r`S = \frac{a}{1 - r}`,
      target: "r",
      vars: ["S", "a", "r"],
      canon: "r = 1 - a/S",
      ansLatex: r`r = 1 - \frac{a}{S}`,
      distractors: [
        { latex: r`r = \frac{a}{S} - 1`, feedback: r`Check the minus sign on $r$: $1 - r = \frac{a}{S} \Rightarrow r = 1 - \frac{a}{S}$.` },
        { latex: r`r = 1 - aS`, feedback: r`Divide $a$ by $S$, do not multiply.` },
        { latex: r`r = 1 + \frac{a}{S}`, feedback: r`Subtract $\frac{a}{S}$ from $1$, not add.` }
      ],
      steps: [
        { latex: r`S(1 - r) = a`, annotation: r`Multiply both sides by $(1 - r)$.` },
        { latex: r`1 - r = \frac{a}{S}`, annotation: r`Divide both sides by $S$.` },
        { latex: r`r = 1 - \frac{a}{S}`, annotation: r`Add $r$ and subtract $\frac{a}{S}$ to isolate $r$.` }
      ]
    },
    {
      prompt: r`Solve $Ax + By = C$ for $y$ (assume $B \neq 0$).`,
      formulaLatex: r`Ax + By = C`,
      target: "y",
      vars: ["A", "B", "C", "x", "y"],
      canon: "y = (C - A*x)/B",
      ansLatex: r`y = \frac{C - Ax}{B}`,
      distractors: [
        { latex: r`y = \frac{C + Ax}{B}`, feedback: r`Subtract $Ax$ from both sides when moving it across the equals sign.` },
        { latex: r`y = \frac{C}{B} - Ax`, feedback: r`Divide BOTH $C$ and $-Ax$ by $B$.` },
        { latex: r`y = \frac{Ax - C}{B}`, feedback: r`Keep $C$ positive and $Ax$ negative on the right side.` }
      ],
      steps: [
        { latex: r`By = C - Ax`, annotation: r`Subtract $Ax$ from both sides.` },
        { latex: r`y = \frac{C - Ax}{B}`, annotation: r`Divide the entire right side by $B$.` }
      ]
    }
  ];

  // The six originals, one per kind of rearranging, in the order of LITERAL_FAMILIES.
  const families = Object.values(LITERAL_FAMILIES).map((list, i) => [bank[i]!, ...list]);
  const pick = rng.pick(rng.pick(families));
  const scaffold: WordScaffold = {
    targetPrompt: pick.prompt,
    targetQuantity: `the variable $${pick.target}$`,
    targetUnits: "",
    noisePhrases: [],
    cluePhrases: [{ text: `Starting formula: $${pick.formulaLatex}$`, role: "given equation", mathPiece: pick.formulaLatex }],
    varPrompt: "Which variable must end up alone on the left side?",
    varOptions: [
      { label: `$${pick.target}$`, correct: true },
      { label: `$${pick.vars.find((v) => v !== pick.target) ?? "x"}$`, correct: false }
    ],
    concreteCheck: { prompt: `Should $${pick.target}$ appear anywhere on the right side of the final answer?`, answer: "No" },
    // The first move only: the last step is the answer.
    translationSteps: [
      pick.steps.length > 1
        ? { english: `First move: ${pick.steps[0]!.annotation.replace(/(?: first)?\.$/, "")}`, mathLatex: pick.steps[0]!.latex }
        : { english: `Isolate $${pick.target}$ using inverse operations`, mathLatex: pick.formulaLatex }
    ],
    modelCanonical: pick.canon,
    modelLatex: pick.formulaLatex,
    unitLabel: "",
    sanityQuestion: `Does every other variable stay on the right side?`,
    sanityAnswer: "Yes, only the target variable remains on the left.",
    unitTrapCheck: "If the target variable appears twice, factor it out first."
  };

  if (surface === "drill") {
    const choices = buildChoices(rng, [
      { label: pick.ansLatex, latex: pick.ansLatex, isCorrect: true },
      ...pick.distractors.map((d) => ({
        label: d.latex,
        latex: d.latex,
        isCorrect: false,
        misconceptionTag: "sign_flip_point_slope",
        feedback: d.feedback
      }))
    ]);
    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      promptText: pick.prompt,
      hints: [
        `Treat every variable except $${pick.target}$ like a known number and undo operations in reverse order.`,
        pick.steps.length > 1
          ? `Start with this move. ${pick.steps[0]!.annotation}`
          : `Look at how the other variables are joined to $${pick.target}$. Undo that with the opposite operation on both sides.`
      ],
      steps: pick.steps
    };
  }

  return {
    answerType: "equation",
    canonical: pick.canon,
    answerLatex: pick.ansLatex,
    variables: pick.vars,
    answerMeta: { requiredForm: "isolated", targetVar: pick.target },
    promptText: pick.prompt,
    hints: [
      `Move terms without $${pick.target}$ to the opposite side first.`,
      `If $${pick.target}$ appears in two terms, factor $${pick.target}$ out before dividing.`
    ],
    steps: pick.steps,
    wordScaffold: scaffold
  };
}

function genU1S6(rng: Rng): RawDraft {
  // Absolute-Value Equations: a|bx + c| + d = e (15% NO_SOLUTION, 15% single-root RHS=0, 70% two roots)
  const roll = rng.int(1, 20);
  const a = rng.pick([2, 3, 4]);
  const b = rng.pick([1, 2]);
  const c = pickInt(rng, -6, 6, [0]);
  const d = pickInt(rng, -7, 7, [0]);
  const inside = `${fmtCoeffVar(b, "x", true)} ${fmtSigned(c)}`;

  if (roll <= 3) {
    // 15% NO_SOLUTION (isolated RHS < 0)
    const negRhs = -rng.int(2, 6);
    const e = a * negRhs + d;
    return {
      answerType: "list",
      canonical: "NO_SOLUTION",
      answerLatex: r`\text{No solution}`,
      promptText: `Solve for $x$ (enter \`NO_SOLUTION\` if there is no real solution):`,
      promptLatex: `${a}|${inside}| ${fmtSigned(d)} = ${e}`,
      hints: [
        `Isolate the absolute-value bars BEFORE splitting into two cases.`,
        `Can an absolute value ever equal a negative number?`
      ],
      steps: [
        { latex: `${a}|${inside}| = ${e} ${fmtSigned(-d)} = ${e - d}`, annotation: undoPhrase(d) },
        { latex: `|${inside}| = \\frac{${e - d}}{${a}} = ${negRhs}`, annotation: `Divide both sides by ${a}.` },
        { latex: r`\text{No solution}`, annotation: `Absolute value is never negative, so $|${inside}| = ${negRhs}$ has no solution.` }
      ],
      misconceptions: [
        { tag: "abs_single_branch", match: String((negRhs - c) / b), feedback: "Stop after isolating: an absolute value cannot equal a negative number." }
      ]
    };
  }

  if (roll <= 6) {
    // 15% single root (isolated RHS = 0)
    const root = pickInt(rng, -6, 6, [0]);
    const cClean = -b * root;
    const insideClean = `${fmtCoeffVar(b, "x", true)} ${fmtSigned(cClean)}`;
    return {
      answerType: "integer",
      canonical: String(root),
      answerLatex: String(root),
      promptText: `Solve for $x$:`,
      promptLatex: `${a}|${insideClean}| ${fmtSigned(d)} = ${d}`,
      hints: [`Isolate $|${insideClean}|$ first.`, `When $|u| = 0$, there is only one branch: $u = 0$.`],
      steps: [
        { latex: `${a}|${insideClean}| = ${d} ${fmtSigned(-d)} = 0`, annotation: undoPhrase(d) },
        { latex: `|${insideClean}| = 0`, annotation: `Divide both sides by ${a}. Zero divided by ${a} is 0.` },
        { latex: `${insideClean} = 0`, annotation: "Only $0$ has distance $0$ from zero, so there is only one equation to solve." },
        ...solveLinear("x", b, cClean, 0)
      ]
    };
  }

  // 70% two clean integer solutions
  const center = pickInt(rng, -5, 5, [0]);
  const radius = rng.int(2, 6);
  const r1 = center - radius;
  const r2 = center + radius;
  const k = b * radius;
  const c2 = -b * center;
  const inside2 = `${fmtCoeffVar(b, "x", true)} ${fmtSigned(c2)}`;
  const e = a * k + d;

  return {
    answerType: "list",
    canonical: `${r1}, ${r2}`,
    answerLatex: `${r1}, ${r2}`,
    promptText: `Solve for $x$. Enter both solutions separated by a comma:`,
    promptLatex: `${a}|${inside2}| ${fmtSigned(d)} = ${e}`,
    hints: [
      `First isolate $|${inside2}|$ by undoing ${fmtSigned(d)} and dividing by ${a}.`,
      `Write BOTH branches: $${inside2} = ${k}$ and $${inside2} = -${k}$.`
    ],
    steps: [
      { latex: `${a}|${inside2}| = ${e} ${fmtSigned(-d)} = ${e - d}`, annotation: `Isolate the bars. ${undoPhrase(d)}` },
      { latex: `|${inside2}| = \\frac{${e - d}}{${a}} = ${k}`, annotation: `Divide both sides by ${a}.` },
      { latex: `${inside2} = ${k} \\quad \\text{or} \\quad ${inside2} = -${k}`, annotation: "Split into the positive and negative distance branches." },
      { latex: branchWork(b, c2, k), annotation: `Solve the positive branch. ${undoPhrase(c2)}${b === 1 ? "" : ` Then divide by ${b}.`}` },
      { latex: branchWork(b, c2, -k), annotation: "Solve the negative branch the same way." },
      { latex: `|${fmtSubstituted(b, r2)} ${fmtSigned(c2)}| = |${k}| = ${k}, \\quad |${fmtSubstituted(b, r1)} ${fmtSigned(c2)}| = |-${k}| = ${k}`, annotation: `Check: both $x = ${r2}$ and $x = ${r1}$ make the bars equal ${k}.` }
    ],
    misconceptions: [
      { tag: "abs_single_branch", match: String(r2), feedback: "Remember both branches of the absolute value — there are two solutions." }
    ]
  };
}

function genU1S7(rng: Rng, surface: Surface): RawDraft {
  // Compound & Absolute-Value Inequalities (contrast AND vs OR, negative-division flips, number-line with intervals[])
  const isAnd = (rng.int(0, 1) === 1);
  const center = pickInt(rng, -4, 4, [0]);
  const radius = rng.int(2, 4);
  const lo = center - radius;
  const hi = center + radius;
  const closed = (rng.int(0, 1) === 1);
  const op = isAnd ? (closed ? "\\le" : "<") : (closed ? "\\ge" : ">");
  const opCanon = isAnd ? (closed ? "<=" : "<") : (closed ? ">=" : ">");
  const oppOpCanon = isAnd ? (closed ? ">=" : ">") : (closed ? "<=" : "<");
  const inside = `x ${fmtSigned(-center)}`;
  const promptLatex = `|${inside}| ${op} ${radius}`;

  const ansCanon = isAnd ? `${lo} ${opCanon} x ${opCanon} ${hi}` : `x ${oppOpCanon} ${lo} or x ${opCanon} ${hi}`;
  const ansLatex = isAnd
    ? `${lo} ${op} x ${op} ${hi}`
    : `x ${closed ? "\\le" : "<"} ${lo} \\text{ or } x ${closed ? "\\ge" : ">"} ${hi}`;

  const visual = {
    type: "number-line" as const,
    min: -10,
    max: 10,
    step: 2,
    labelEvery: 1,
    points: [],
    // Left empty on purpose: a shaded line would show the answer.
    intervals: []
  };

  if (surface === "drill") {
    const wrongFlip = isAnd
      ? `x ${closed ? "\\le" : "<"} ${lo} \\text{ or } x ${closed ? "\\ge" : ">"} ${hi}`
      : `${lo} ${closed ? "\\le" : "<"} x ${closed ? "\\le" : "<"} ${hi}`;
    const wrongStrict = isAnd
      ? `${lo} ${closed ? "<" : "\\le"} x ${closed ? "<" : "\\le"} ${hi}`
      : `x ${closed ? "<" : "\\le"} ${lo} \\text{ or } x ${closed ? ">" : "\\ge"} ${hi}`;
    const wrongShift = isAnd
      ? `${-hi} ${op} x ${op} ${-lo}`
      : `x ${closed ? "\\le" : "<"} ${-hi} \\text{ or } x ${closed ? "\\ge" : ">"} ${-lo}`;

    const choices = buildChoices(rng, [
      { label: ansLatex, latex: null, isCorrect: true },
      { label: `$${wrongFlip}$`, latex: null, isCorrect: false, misconceptionTag: "inequality_flip_missed", feedback: isAnd ? r`Less-than ($<, \le$) stays BETWEEN (AND), not outside (OR).` : r`Greater-than ($>, \ge$) goes OUTSIDE (OR), not between (AND).` },
      { label: `$${wrongStrict}$`, latex: null, isCorrect: false, misconceptionTag: "inequality_flip_missed", feedback: "Keep strict vs. inclusive boundary symbols unchanged." },
      { label: `$${wrongShift}$`, latex: null, isCorrect: false, misconceptionTag: "sign_flip_point_slope", feedback: `Undo ${fmtSigned(-center)} by ${center < 0 ? `subtracting ${-center} from` : `adding ${center} to`} both sides.` }
    ].map((c, idx) => (idx === 0 ? { ...c, label: `$${ansLatex}$` } : c)));

    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      promptText: `Which compound inequality matches the solution set of $${promptLatex}$?`,
      visual,
      hints: [
        isAnd ? r`$|u| < c$ means distance is LESS than $c$: stay between $-c$ and $c$ (AND).` : r`$|u| > c$ means distance is GREATER than $c$: go outside $-c$ or $c$ (OR).`,
        `Rewrite the inequality without the bars, using $-${radius}$ and $${radius}$. Then ${addPhrase(center).toLowerCase()} ${center < 0 ? "from" : "to"} ${isAnd ? "all three parts" : "both sides of each inequality"}.`
      ],
      steps: [
        { latex: isAnd ? `-${radius} ${op} ${inside} ${op} ${radius}` : `${inside} ${closed ? "\\le" : "<"} -${radius} \\text{ or } ${inside} ${op} ${radius}`, annotation: isAnd ? `The distance is ${closed ? "at most" : "less than"} ${radius}, so rewrite as a bounded AND inequality.` : `The distance is ${closed ? "at least" : "greater than"} ${radius}, so split into two outer OR inequalities.` },
        { latex: isAnd ? `-${radius} ${fmtSigned(center)} ${op} x ${op} ${radius} ${fmtSigned(center)}` : `x ${closed ? "\\le" : "<"} -${radius} ${fmtSigned(center)} \\text{ or } x ${op} ${radius} ${fmtSigned(center)}`, annotation: `${addPhrase(center)} ${center < 0 ? "from" : "to"} ${isAnd ? "all three parts" : "both sides of each inequality"} to isolate $x$.` },
        { latex: ansLatex, annotation: "Simplify the boundary numbers." }
      ]
    };
  }

  return {
    answerType: "inequality",
    canonical: ansCanon,
    answerLatex: ansLatex,
    variables: ["x"],
    promptText: `Solve the absolute-value inequality (write as a compound ${isAnd ? "AND" : "OR"} inequality):`,
    promptLatex,
    visual,
    hints: [
      isAnd ? `Rewrite as $-${radius} ${op} ${inside} ${op} ${radius}$.` : `Split into two OR branches: $${inside} ${closed ? "\\le" : "<"} -${radius}$ or $${inside} ${op} ${radius}$.`,
      isAnd ? `${addPhrase(center)} ${center < 0 ? "from" : "to"} all three parts.` : `${addPhrase(center)} ${center < 0 ? "from" : "to"} both sides of each inequality.`
    ],
    steps: [
      { latex: isAnd ? `-${radius} ${op} ${inside} ${op} ${radius}` : `${inside} ${closed ? "\\le" : "<"} -${radius} \\text{ or } ${inside} ${op} ${radius}`, annotation: "Remove the absolute-value bars using the AND/OR rule." },
      { latex: isAnd ? `-${radius} ${fmtSigned(center)} ${op} x ${op} ${radius} ${fmtSigned(center)}` : `x ${closed ? "\\le" : "<"} -${radius} ${fmtSigned(center)} \\text{ or } x ${op} ${radius} ${fmtSigned(center)}`, annotation: `${addPhrase(center)} ${center < 0 ? "from" : "to"} ${isAnd ? "all three parts" : "both sides of each inequality"} to isolate $x$.` },
      { latex: ansLatex, annotation: "Simplify the boundary numbers." }
    ]
  };
}

// ---------- UNIT 2: Systems of Equations & Inequalities ----------

function genU2S1(rng: Rng): RawDraft {
  // Solving Systems by Graphing (integer intersections in [-7,7]^2; >=50% convert 1 eq from Standard Form; 15% parallel)
  const isParallel = rng.int(1, 20) <= 3;
  if (isParallel) {
    const m = rng.pick([-2, -1, 2, 3]);
    const b1 = pickInt(rng, -4, 4, [0]);
    const b2 = pickInt(rng, -5, 5, [b1, 0]);
    const c1 = sampleCurve((x) => m * x + b1, -7, 7, 29, [-7, 7]);
    const c2 = sampleCurve((x) => m * x + b2, -7, 7, 29, [-7, 7]);
    return {
      answerType: "ordered_pair",
      canonical: "NO_SOLUTION",
      answerLatex: r`\text{No solution}`,
      promptText: `Solve the system shown on the graph (enter an ordered pair $(x, y)$ or \`NO_SOLUTION\`):`,
      promptLatex: `\\begin{cases} y = ${fmtLinearLatex(m, 1, b1)} \\\\ ${fmtCoeffVar(-m, "x", true)} + y = ${b2} \\end{cases}`,
      visual: {
        type: "coord-plane",
        xRange: [-7, 7],
        yRange: [-7, 7],
        gridStep: 1,
        points: [],
        curves: [
          { points: c1, tone: "primary", dashed: false },
          { points: c2, tone: "secondary", dashed: false }
        ],
        regions: []
      },
      hints: [`Rewrite the second equation in slope-intercept form to compare slopes.`,
        `${m > 0 ? "Add" : "Subtract"} $${fmtCoeffVar(Math.abs(m), "x", true)}$ ${m > 0 ? "to" : "from"} both sides of the second equation. What is the slope of each line, and where does each one cross the $y$-axis?`],
      steps: [
        { latex: `y = ${fmtLinearLatex(m, 1, b2)}`, annotation: `Solve the second equation for $y$. ${m > 0 ? "Add" : "Subtract"} $${fmtCoeffVar(Math.abs(m), "x", true)}$ ${m > 0 ? "to" : "from"} both sides.` },
        { annotation: `Compare the two lines. Both have slope $${m}$. The first crosses the $y$-axis at $${b1}$, and the second crosses at $${b2}$.` },
        { latex: r`\text{No solution}`, annotation: `Both lines have slope $m = ${m}$ and different $y$-intercepts, so they are parallel and never intersect.` }
      ]
    };
  }

  const xi = rng.int(-4, 4);
  const yi = rng.int(-4, 4);
  const m1 = rng.pick([1, 2, -1, -2]);
  const m2 = rng.pick([-3, -2, -1, 1, 2, 3].filter((v) => v !== m1));
  const b1 = yi - m1 * xi;
  const b2 = yi - m2 * xi;
  const stdSecond = (rng.int(0, 1) === 1);
  const eq2Lat = stdSecond ? `${fmtCoeffVar(-m2, "x", true)} + y = ${b2}` : `y = ${fmtLinearLatex(m2, 1, b2)}`;
  const c1 = sampleCurve((x) => m1 * x + b1, -7, 7, 29, [-7, 7]);
  const c2 = sampleCurve((x) => m2 * x + b2, -7, 7, 29, [-7, 7]);

  return {
    answerType: "ordered_pair",
    canonical: `(${xi}, ${yi})`,
    answerLatex: `(${xi}, ${yi})`,
    promptText: `Find the solution $(x, y)$ to the linear system shown on the graph:`,
    promptLatex: `\\begin{cases} y = ${fmtLinearLatex(m1, 1, b1)} \\\\ ${eq2Lat} \\end{cases}`,
    visual: {
      type: "coord-plane",
      xRange: [-7, 7],
      yRange: [-7, 7],
      gridStep: 1,
      points: [],
      curves: [
        { points: c1, tone: "primary", dashed: false },
        { points: c2, tone: "secondary", dashed: false }
      ],
      regions: []
    },
    hints: [
      `Locate the single grid point where both lines cross.`,
      `Verify by plugging $(x, y)$ into both equations.`
    ],
    steps: [
      ...(stdSecond ? [{ latex: `y = ${fmtLinearLatex(m2, 1, b2)}`, annotation: `Rewrite the second equation in slope-intercept form. ${m2 > 0 ? "Add" : "Subtract"} $${fmtCoeffVar(Math.abs(m2), "x", true)}$ ${m2 > 0 ? "to" : "from"} both sides.` }] : []),
      { latex: `y = ${fmtLinearLatex(m1, 1, b1)}, \\quad y = ${fmtLinearLatex(m2, 1, b2)}`, annotation: `Read the slope and $y$-intercept of both lines. The first has slope $${m1}$ and crosses the $y$-axis at $${b1}$. The second has slope $${m2}$ and crosses at $${b2}$.` },
      { latex: `(${xi}, ${yi})`, annotation: `The two lines intersect at $(${xi}, ${yi})$.` },
      { latex: `${fmtSubstituted(m1, xi)}${fmtTail(b1)} = ${yi}, \\quad ${fmtSubstituted(m2, xi)}${fmtTail(b2)} = ${yi}`, annotation: `Check: put $x = ${xi}$ into both equations. Both give $y = ${yi}$.` }
    ],
    misconceptions: [
      { tag: "system_half_solution", match: String(xi), feedback: "Enter the full ordered pair $(x, y)$, not just the $x$-coordinate." }
    ]
  };
}

function genU2S2(rng: Rng): RawDraft {
  // Solving Systems by Substitution (isolated var or unit coeff; negative distribution trap)
  const x = pickInt(rng, -5, 5, [0]);
  const y = pickInt(rng, -5, 5, [0]);
  const m = rng.pick([-3, -2, 2, 3]);
  const b = y - m * x;
  const a = rng.pick([2, 3, 4]);
  const k = rng.pick([-4, -3, -2]); // negative coefficient forces negative distribution trap!
  const c = a * x + k * y;

  const eq1 = `y = ${fmtLinearLatex(m, 1, b)}`;
  const eq2 = `${a}x ${fmtCoeffVar(k, "y")} = ${c}`;
  const combinedCoeff = a + k * m;
  const rhs = c - k * b;

  if (combinedCoeff === 0) {
    // Deterministic fallback to avoid degeneracy
    const kSafe = k - 1;
    const cSafe = a * x + kSafe * y;
    const eq2Safe = `${a}x ${fmtCoeffVar(kSafe, "y")} = ${cSafe}`;
    return {
      answerType: "ordered_pair",
      canonical: `(${x}, ${y})`,
      answerLatex: `(${x}, ${y})`,
      promptText: `Solve the system by substitution and write your answer as an ordered pair $(x, y)$:`,
      promptLatex: `\\begin{cases} ${eq1} \\\\ ${eq2Safe} \\end{cases}`,
      hints: [`Substitute $(${fmtLinearLatex(m, 1, b)})$ for $y$ in parentheses.`, `Distribute $${kSafe}$ carefully to both terms.`],
      steps: substitutionSteps(a, kSafe, m, b, cSafe, x, y)
    };
  }

  return {
    answerType: "ordered_pair",
    canonical: `(${x}, ${y})`,
    answerLatex: `(${x}, ${y})`,
    promptText: `Solve the system by substitution and write your answer as an ordered pair $(x, y)$:`,
    promptLatex: `\\begin{cases} ${eq1} \\\\ ${eq2} \\end{cases}`,
    hints: [
      `Wrap $(${fmtLinearLatex(m, 1, b)})$ in parentheses when substituting for $y$.`,
      `Distribute the negative coefficient $${k}$ to BOTH terms inside the parentheses.`
    ],
    steps: substitutionSteps(a, k, m, b, c, x, y),
    misconceptions: [
      { tag: "system_half_solution", match: String(x), feedback: "Include both coordinates as $(x, y)$." }
    ]
  };
}

function genU2S3(rng: Rng): RawDraft {
  // Solving Systems by Elimination & Special Cases (15% NO_SOLUTION, 15% INFINITE, 70% Tiers 1-3)
  const roll = rng.int(1, 20);
  if (roll <= 3) {
    // NO_SOLUTION (parallel scaled)
    const a = rng.pick([2, 3, 4]);
    const b = rng.pick([-3, -2, 3, 5]);
    const c1 = rng.int(4, 12);
    const mult = rng.pick([2, 3]);
    const c2 = c1 * mult + rng.pick([-5, -3, 3, 5]);
    return {
      answerType: "ordered_pair",
      canonical: "NO_SOLUTION",
      answerLatex: r`\text{No solution}`,
      promptText: `Solve the system by elimination (enter $(x, y)$, \`NO_SOLUTION\`, or \`INFINITE\`):`,
      promptLatex: `\\begin{cases} ${a}x ${fmtCoeffVar(b, "y")} = ${c1} \\\\ ${a * mult}x ${fmtCoeffVar(b * mult, "y")} = ${c2} \\end{cases}`,
      hints: [`Multiply equation 1 by $-${mult}$ and add to equation 2.`,
        `Equation 1 becomes $${-a * mult}x ${fmtCoeffVar(-b * mult, "y")} = ${-c1 * mult}$. Add it to equation 2. What is left on each side, and can that statement be true?`],
      steps: [
        { latex: `${-a * mult}x ${fmtCoeffVar(-b * mult, "y")} = ${-c1 * mult}`, annotation: `Multiply every term of equation 1 by $-${mult}$.` },
        { latex: `0 = ${c2} - ${c1 * mult}`, annotation: `Add this to equation 2. The $x$-terms $${a * mult}x$ and $-${a * mult}x$ cancel, and the $y$-terms cancel too.` },
        { latex: `0 = ${c2 - c1 * mult}`, annotation: "Subtract. Both variables are gone, and the statement is false." },
        { latex: r`\text{No solution}`, annotation: "A false equation ($0 = k$) means the lines are parallel with no solution." }
      ]
    };
  }
  if (roll <= 6) {
    // INFINITE (coincident)
    const a = rng.pick([2, 3, 5]);
    const b = rng.pick([-4, -2, 3, 4]);
    const c1 = pickInt(rng, -9, 9, [0]);
    const mult = rng.pick([-2, 2, 3]);
    return {
      answerType: "ordered_pair",
      canonical: "INFINITE",
      answerLatex: r`\text{Infinitely many solutions}`,
      promptText: `Solve the system by elimination (enter $(x, y)$, \`NO_SOLUTION\`, or \`INFINITE\`):`,
      promptLatex: `\\begin{cases} ${a}x ${fmtCoeffVar(b, "y")} = ${c1} \\\\ ${a * mult}x ${fmtCoeffVar(b * mult, "y")} = ${c1 * mult} \\end{cases}`,
      hints: [`Check whether equation 2 is an exact multiple of equation 1.`,
        `Multiply $${a}x$, $${fmtCoeffVar(b, "y", true)}$ and $${c1}$ by $${mult}$. Compare each result with the matching part of equation 2.`],
      steps: [
        { latex: `${-a * mult}x ${fmtCoeffVar(-b * mult, "y")} = ${-c1 * mult}`, annotation: `Multiply every term of equation 1 by $${-mult}$.` },
        { latex: `0 = ${c1 * mult} ${fmtSigned(-c1 * mult)}`, annotation: "Add this to equation 2. Every $x$-term and $y$-term cancels." },
        { latex: `0 = 0`, annotation: "Simplify the right side. This statement is always true." },
        { latex: r`\text{Infinitely many solutions}`, annotation: "Both equations represent the exact same line." }
      ]
    };
  }

  const x = pickInt(rng, -5, 5, [0]);
  const y = pickInt(rng, -5, 5, [0]);
  const tier = rng.int(1, 3);
  let a1 = 2, b1 = 3, a2 = 4, b2 = -3;
  if (tier === 1) {
    a1 = rng.pick([2, 3, 4]);
    a2 = rng.pick([1, 2, 5].filter((v) => v !== a1));
    b1 = rng.pick([2, 3, 4, 5]);
    b2 = -b1;
  } else if (tier === 2) {
    a1 = rng.pick([2, 3]);
    b1 = rng.pick([1, 2, 3]);
    const s = rng.pick([2, 3]);
    a2 = a1 * s;
    b2 = b1 * s + rng.pick([-3, -2, 2, 3]);
  } else {
    a1 = 2; b1 = 3; a2 = 3; b2 = -2;
  }
  const c1 = a1 * x + b1 * y;
  const c2 = a2 * x + b2 * y;
  const eq1Left = `${fmtCoeffVar(a1, "x", true)} ${fmtCoeffVar(b1, "y")}`;
  const eq2Left = `${fmtCoeffVar(a2, "x", true)}${b2 === 0 ? "" : ` ${fmtCoeffVar(b2, "y")}`}`;

  return {
    answerType: "ordered_pair",
    canonical: `(${x}, ${y})`,
    answerLatex: `(${x}, ${y})`,
    promptText: `Solve the system by elimination and write your answer as an ordered pair $(x, y)$:`,
    promptLatex: `\\begin{cases} ${eq1Left} = ${c1} \\\\ ${eq2Left} = ${c2} \\end{cases}`,
    hints: [
      tier === 1 ? "Add the equations directly to cancel the opposite $y$-terms." : b2 === 0 ? "The second equation has no $y$-term, so $y$ is already eliminated there. Solve it for $x$ first." : "Multiply one or both equations so one variable has opposite coefficients.",
      "Substitute back into an original equation to find the second coordinate."
    ],
    steps: eliminationSteps([a1, b1, c1], [a2, b2, c2], x, y),
    misconceptions: [
      { tag: "system_half_solution", match: String(x), feedback: "Enter both coordinates as $(x, y)$." }
    ]
  };
}

type SystemMethod = "Graphing" | "Substitution" | "Elimination (Add/Sub)" | "Elimination (Multiply First)";
interface SystemCase {
  best: SystemMethod;
  sys: string;
  why: string;
}

const SMALL_SLOPES = "Both equations are already in slope-intercept form with small integer slopes and intercepts.";
const NO_MATCH = "Neither variable is isolated and no coefficients match yet, so scaling to match coefficients is cleanest.";
const isolatedWhy = (v: string) => `The variable $${v}$ is already isolated on one side, so direct substitution takes one step.`;
const oppositeWhy = (a: string, b: string) => `The $${a}$ and $${b}$ terms are already exact opposites and cancel immediately when added.`;

const FIRST_SYSTEMS: readonly SystemCase[] = [
  { best: "Graphing", sys: r`\begin{cases} y = 2x - 1 \\ y = -x + 5 \end{cases}`, why: SMALL_SLOPES },
  { best: "Substitution", sys: r`\begin{cases} x = 3y - 4 \\ 2x + 5y = 14 \end{cases}`, why: isolatedWhy("x") },
  { best: "Elimination (Add/Sub)", sys: r`\begin{cases} 4x + 3y = 19 \\ 2x - 3y = 5 \end{cases}`, why: oppositeWhy("+3y", "-3y") },
  { best: "Elimination (Multiply First)", sys: r`\begin{cases} 3x + 4y = 10 \\ 2x + 5y = 9 \end{cases}`, why: NO_MATCH }
];

/** A system with a whole-number solution whose form points to exactly one method. */
function makeSystem(rng: Rng, best: SystemMethod): SystemCase {
  const signed = (lo: number, hi: number) => rng.int(lo, hi) * rng.pick([1, -1]);
  const pair = (a: string, b: string) => r`\begin{cases} ${a} \\ ${b} \end{cases}`;
  const standard = (a: number, b: number, c: number) => `${fmtCoeffVar(a, "x", true)} ${fmtCoeffVar(b, "y")} = ${c}`;
  for (let attempt = 0; attempt < 100; attempt++) {
    const x = pickInt(rng, -4, 4, [0]);
    const y = pickInt(rng, -4, 4, [0]);
    if (best === "Graphing") {
      const [m1, m2] = [signed(1, 3), signed(1, 3)];
      const [b1, b2] = [y - m1 * x, y - m2 * x];
      if (m1 === m2 || b1 === 0 || b2 === 0 || Math.max(Math.abs(b1), Math.abs(b2)) > 6) continue;
      return { best, sys: pair(`y = ${fmtLinearLatex(m1, 1, b1)}`, `y = ${fmtLinearLatex(m2, 1, b2)}`), why: SMALL_SLOPES };
    }
    if (best === "Substitution") {
      const v = rng.pick(["x", "y"] as const);
      const [own, other] = v === "x" ? [x, y] : [y, x];
      const k = signed(2, 4);
      const c = own - k * other;
      const [a, b] = [rng.int(2, 5), signed(2, 5)];
      // Substituting must leave a variable, so the lines meet exactly once.
      if (c === 0 || Math.abs(c) > 9 || (v === "x" ? a * k + b : a + b * k) === 0) continue;
      return { best, sys: pair(`${v} = ${fmtLinearLatex(k, 1, c, v === "x" ? "y" : "x")}`, standard(a, b, a * x + b * y)), why: isolatedWhy(v) };
    }
    const [a1, a2, b1] = [rng.int(2, 6), rng.int(2, 6), signed(2, 6)];
    if (a1 === a2) continue;
    if (best === "Elimination (Add/Sub)") {
      if (a1 === Math.abs(b1) || a2 === Math.abs(b1)) continue;
      const name = (n: number) => fmtCoeffVar(n, "y").replace(" ", "");
      return { best, sys: pair(standard(a1, b1, a1 * x + b1 * y), standard(a2, -b1, a2 * x - b1 * y)), why: oppositeWhy(name(b1), name(-b1)) };
    }
    const b2 = signed(2, 6);
    if (Math.abs(b1) === Math.abs(b2) || a1 * b2 === a2 * b1) continue;
    const [c1, c2] = [a1 * x + b1 * y, a2 * x + b2 * y];
    // An equation with a common factor could be divided down first.
    if (gcd(gcd(a1, b1), c1) > 1 || gcd(gcd(a2, b2), c2) > 1) continue;
    return { best, sys: pair(standard(a1, b1, c1), standard(a2, b2, c2)), why: NO_MATCH };
  }
  return FIRST_SYSTEMS.find((c) => c.best === best)!;
}

/** Points out what the form of the system shows, then makes the first moves with that method. */
function methodSteps(picked: SystemCase): StepSpec[] {
  const [first, second] = picked.sys.replace(/\\(?:begin|end)\{cases\}/g, "").split("\\\\").map((s) => s.trim()) as [string, string];
  const start: StepSpec = { latex: picked.sys, annotation: picked.why };
  const coeff = (s: string | undefined) => (s === undefined ? 0 : Number(/\d/.test(s) ? s.replace(/\s/g, "") : `${s.replace(/\s/g, "")}1`));
  const standard = (s: string): Row => {
    const m = /^(-?\d*)x ([+-] \d*)y = (-?\d+)$/.exec(s)!;
    return [coeff(m[1]), coeff(m[2]), Number(m[3])];
  };
  /** `y = 2x - 1` as [slope, constant]. */
  const solved = (s: string): [number, number] => {
    const m = /^[xy] = (-?\d*)[xy](?: ([+-] \d+))?$/.exec(s)!;
    return [coeff(m[1]), m[2] ? coeff(m[2]) : 0];
  };
  if (picked.best === "Graphing") {
    const [[m1, b1], [m2, b2]] = [solved(first), solved(second)];
    const x = (b2 - b1) / (m1 - m2);
    const y = m1 * x + b1;
    return [
      start,
      { annotation: `You can draw both lines right away. The first starts at $(0, ${b1})$ with slope $${m1}$. The second starts at $(0, ${b2})$ with slope $${m2}$.` },
      { latex: `${fmtSubstituted(m1, x)}${fmtTail(b1)} = ${y}, \\quad ${fmtSubstituted(m2, x)}${fmtTail(b2)} = ${y}`, annotation: `The lines cross at the grid point $(${x}, ${y})$. Both equations give $y = ${y}$ when $x = ${x}$.` }
    ];
  }
  if (picked.best === "Substitution") {
    const v = first[0] as "x" | "y";
    const other = v === "x" ? "y" : "x";
    const [k, c] = solved(first);
    const [a, b, total] = standard(second);
    const [inFront, own] = v === "x" ? [a, b] : [b, a];
    const group = `(${fmtLinearLatex(k, 1, c, other)})`;
    const lead = fmtLead(Math.abs(inFront));
    const sum = own + inFront * k;
    return [
      start,
      { latex: v === "x" ? `${fmtLead(a)}${group} ${fmtCoeffVar(b, "y")} = ${total}` : `${fmtCoeffVar(a, "x", true)} ${b < 0 ? "-" : "+"} ${lead}${group} = ${total}`, annotation: `Put $${group}$ in place of $${v}$ in the second equation. Now $${other}$ is the only variable.` },
      { latex: `${fmtCoeffVar(sum, other, true)}${fmtTail(inFront * c)} = ${total}`, annotation: `Distribute and combine like terms. This one-variable equation is ready to solve.` }
    ];
  }
  const [e1, e2] = [standard(first), standard(second)];
  if (picked.best === "Elimination (Add/Sub)") {
    const { steps, coeff: k, total } = eliminateY(e1, e2);
    return [start, ...steps, ...solveLinear("x", k, 0, total)];
  }
  return [
    start,
    { annotation: `Compare the coefficients. The $x$-coefficients are $${e1[0]}$ and $${e2[0]}$, and the $y$-coefficients are $${e1[1]}$ and $${e2[1]}$. Neither pair is equal or opposite, so adding or subtracting now would not eliminate a variable.` },
    ...eliminateY(e1, e2).steps
  ];
}

function genU2S4(rng: Rng): RawDraft {
  // Choosing the Smartest System Strategy (4 tiles)
  const picked = rng.int(1, 12) === 1 ? rng.pick(FIRST_SYSTEMS) : makeSystem(rng, rng.pick(FIRST_SYSTEMS).best);
  const tiles = ["Graphing", "Substitution", "Elimination (Add/Sub)", "Elimination (Multiply First)"] as const;
  const choices = buildChoices(
    rng,
    tiles.map((t) => ({
      label: t,
      latex: null,
      isCorrect: t === picked.best,
      misconceptionTag: t === picked.best ? null : "system_half_solution",
      feedback: t === picked.best ? `Correct! ${picked.why}` : `${picked.best} is the cleanest first move here: ${picked.why}`
    }))
  );

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    promptText: `Which method is the smartest first move to solve this system?`,
    promptLatex: picked.sys,
    hints: ["Inspect whether a variable is isolated, whether coefficients already match/cancel, or if both lines are in $y = mx + b$.",
        "Ask these in order. Are both equations written as $y = \\ldots$? Is a letter alone on one side of just one equation? Does one letter have the same number, or opposite numbers, in front of it in both equations? If every answer is no, you must multiply first."],
    steps: methodSteps(picked)
  };
}

function genU2S5(rng: Rng): RawDraft {
  // Two-Variable Linear Inequalities & Feasible Regions (50% negative y-coeff flip; solid vs dashed boundary tests)
  const negY = (rng.int(0, 1) === 1);
  const a = rng.pick([2, 3, 4]);
  const b = negY ? -rng.pick([1, 2]) : rng.pick([1, 2]);
  const c = b * rng.pick([-2, -1, 1, 2, 3]);
  const strict = (rng.int(0, 1) === 1);
  const rawGt = (rng.int(0, 1) === 1);
  const rawOp = rawGt ? (strict ? ">" : "\\ge") : (strict ? "<" : "\\le");
  // Equivalent y relation: if b < 0, sign flips
  const yGt = negY ? !rawGt : rawGt;
  const m = -a / b;
  const yInt = c / b;
  const ineqLat = `${a}x ${fmtCoeffVar(b, "y")} ${rawOp} ${c}`;

  // Test a point: 4 choices, only 1 is in the solution set (include a boundary point trap when strict!)
  const bx = 0;
  const by = yInt;
  const insidePt: [number, number] = [0, yInt + (yGt ? 3 : -3)];
  const outsidePt1: [number, number] = [0, yInt + (yGt ? -3 : 3)];
  const outsidePt2: [number, number] = [2, Math.round(m * 2 + yInt + (yGt ? -4 : 4))];
  const boundaryPt: [number, number] = [bx, by];

  const correctPt = strict ? insidePt : (rng.int(0, 1) === 1) ? boundaryPt : insidePt;
  const wrongPts: Array<{ pt: [number, number]; tag: string; fb: string }> = [
    { pt: outsidePt1, tag: "inequality_flip_missed", fb: negY ? "Dividing by a negative $y$-coefficient flips the inequality sign and shading side." : "Plug the point into the inequality — it fails the inequality test." },
    { pt: outsidePt2, tag: "inequality_flip_missed", fb: "Substituting this point makes the inequality false." },
    strict
      ? { pt: boundaryPt, tag: "inequality_flip_missed", fb: "A strict inequality ($<$ or $>$) has a dashed boundary, so boundary points are NOT included." }
      : { pt: [-2, Math.round(m * -2 + yInt + (yGt ? -4 : 4))], tag: "inequality_flip_missed", fb: "Check the sign after plugging this point into the left side." }
  ];

  const choices = buildChoices(rng, [
    { label: fmtPoint(correctPt[0], correctPt[1]), latex: fmtPoint(correctPt[0], correctPt[1]), isCorrect: true },
    ...wrongPts.map((w) => ({
      label: fmtPoint(w.pt[0], w.pt[1]),
      latex: fmtPoint(w.pt[0], w.pt[1]),
      isCorrect: false,
      misconceptionTag: w.tag,
      feedback: w.fb
    }))
  ]);

  const linePts = sampleCurve((x) => m * x + yInt, -7, 7, 29, [-7, 7]);
  const regionPoly = yGt
    ? [{ x: -7, y: m * -7 + yInt }, { x: 7, y: m * 7 + yInt }, { x: 7, y: 8 }, { x: -7, y: 8 }]
    : [{ x: -7, y: m * -7 + yInt }, { x: 7, y: m * 7 + yInt }, { x: 7, y: -8 }, { x: -7, y: -8 }];

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    promptText: `Which ordered pair is a solution to the two-variable linear inequality $${ineqLat}$?`,
    visual: {
      type: "coord-plane",
      xRange: [-7, 7],
      yRange: [-7, 7],
      gridStep: 1,
      points: [],
      curves: [{ points: linePts, tone: "primary", dashed: strict }],
      regions: [{ polygon: regionPoly, tone: "secondary" }]
    },
    hints: [
      negY ? `Remember: dividing by $${b}$ flips the inequality symbol.` : `Solve for $y$ or test each point directly in $${ineqLat}$.`,
      strict ? "Strict inequalities ($<, >$) exclude points lying directly on the dashed boundary line." : "Inclusive inequalities ($\\le, \\ge$) include points on the solid boundary line."
    ],
    steps: [
      { latex: `${fmtCoeffVar(b, "y", true)} ${rawOp} ${fmtLinearLatex(-a, 1, c)}`, annotation: `Subtract $${a}x$ from both sides.` },
      ...(b === 1 ? [] : [{ latex: `y ${yGt ? (strict ? ">" : "\\ge") : (strict ? "<" : "\\le")} ${fmtLinearLatex(-a, b, yInt)}`, annotation: negY ? `Solve for $y$, flipping the inequality sign when dividing by ${b}.` : `Solve for $y$. Divide every term by ${b}.` }]),
      { latex: `${a}(${correctPt[0]})${Math.abs(b) === 1 && correctPt[1] === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${Math.abs(b) === 1 ? paren(correctPt[1]) : `${Math.abs(b)}(${correctPt[1]})`}`} = ${a * correctPt[0] + b * correctPt[1]}`, annotation: `Test $${fmtPoint(correctPt[0], correctPt[1])}$ in the left side of $${ineqLat}$.` },
      { latex: `${a * correctPt[0] + b * correctPt[1]} ${rawOp} ${c}`, annotation: `This is true, so $${fmtPoint(correctPt[0], correctPt[1])}$ is a solution.${correctPt === boundaryPt ? " It is on the boundary line, which is solid because the symbol includes equality." : ""}` }
    ]
  };
}

/** The 2.6 stories. Each one counts two kinds of thing and gives the total number and the total money. */
interface CountStory {
  big: string;
  small: string;
  all: string;
  /** What happened to the things, as in "the number of trucks washed". */
  done: string;
  /** Who did it, as it appears in the question. */
  place: string;
  /** How the short phone version starts. */
  short: string;
  money: string;
  ask: (count: number, bigPrice: number, smallPrice: number, total: number) => string;
}
const COUNT_STORIES: readonly CountStory[] = [
  {
    big: "adult tickets", small: "child tickets", all: "tickets", done: "sold", place: "community theater", short: "A theater sold", money: "sales",
    ask: (n, a, b, t) => `A community theater sold ${n} tickets in total. Adult tickets cost \\$${a} and child tickets cost \\$${b}. If total ticket revenue was \\$${t}, how many adult tickets were sold?`
  },
  {
    big: "trucks", small: "cars", all: "vehicles", done: "washed", place: "car wash", short: "A car wash cleaned", money: "sales",
    ask: (n, a, b, t) => `A car wash cleaned ${n} vehicles in total. Trucks cost \\$${a} and cars cost \\$${b}. If the car wash collected \\$${t}, how many trucks were washed?`
  },
  {
    big: "large pizzas", small: "small pizzas", all: "pizzas", done: "sold", place: "pizza fundraiser", short: "A fundraiser sold", money: "sales",
    ask: (n, a, b, t) => `A pizza fundraiser sold ${n} pizzas in total. Large pizzas cost \\$${a} and small pizzas cost \\$${b}. If total sales were \\$${t}, how many large pizzas were sold?`
  },
  {
    big: "sweatshirts", small: "T-shirts", all: "items", done: "sold", place: "school store", short: "A school store sold", money: "sales",
    ask: (n, a, b, t) => `A school store sold ${n} items in total. Sweatshirts cost \\$${a} and T-shirts cost \\$${b}. If total sales were \\$${t}, how many sweatshirts were sold?`
  },
  {
    big: "adult bikes", small: "child bikes", all: "bikes", done: "rented", place: "shop", short: "A shop rented", money: "rentals",
    ask: (n, a, b, t) => `A shop rented ${n} bikes in total. Adult bikes cost \\$${a} and child bikes cost \\$${b}. If the shop collected \\$${t}, how many adult bikes were rented?`
  }
];

function genU2S6(rng: Rng, surface: Surface): RawDraft {
  // Systems Modeling & Constraint Word Problems (ticket/coin mixtures & break-even plans)
  const pAdult = rng.pick([10, 12, 14, 15]);
  const pChild = rng.pick([5, 6, 7, 8]);
  const adults = rng.int(4, 12);
  const children = rng.int(5, 14);
  const totalCount = adults + children;
  const totalSales = pAdult * adults + pChild * children;

  const story = rng.pick(COUNT_STORIES);
  const { big, small, all } = story;
  const sysLat = r`\begin{cases} x + y = ${totalCount} \\ ${pAdult}x + ${pChild}y = ${totalSales} \end{cases}`;
  const scaffold: WordScaffold = {
    targetPrompt: `Find the number of ${big} ($x$) ${story.done}.`,
    targetQuantity: `${big} $x$`,
    targetUnits: all,
    noisePhrases: [story.place],
    cluePhrases: [
      { text: `${totalCount} total ${all}`, role: "count equation", mathPiece: `x + y = ${totalCount}` },
      { text: `${capital(big)} \\$${pAdult}, ${small} \\$${pChild}, \\$${totalSales} total`, role: "value equation", mathPiece: `${pAdult}x + ${pChild}y = ${totalSales}` }
    ],
    varPrompt: "What do $x$ and $y$ stand for?",
    varOptions: [
      { label: `$x$ = ${big}, $y$ = ${small}`, correct: true },
      { label: `$x$ = total dollars, $y$ = total ${all}`, correct: false }
    ],
    concreteCheck: {
      prompt: `Try $x = 3$ and $y = ${totalCount - 3}$. Is $${pAdult}(3) + ${pChild}(${totalCount - 3})$ equal to ${totalSales}?`,
      answer: `No. $${pAdult * 3} + ${pChild * (totalCount - 3)} = ${pAdult * 3 + pChild * (totalCount - 3)}$, so $x$ is not 3.`
    },
    translationSteps: [
      { english: `Count equation: ${big} + ${small} = total ${all}`, mathLatex: `x + y = ${totalCount}` },
      { english: `Value equation: money from ${big} + money from ${small} = total money`, mathLatex: `${pAdult}x + ${pChild}y = ${totalSales}` }
    ],
    modelCanonical: `x + y = ${totalCount}`,
    modelLatex: sysLat,
    unitLabel: big,
    sanityQuestion: `Do your two counts add to ${totalCount}, and do they make $${pAdult}x + ${pChild}y$ equal ${totalSales}?`,
    sanityAnswer: "If both are true, your answer is right. If not, check your steps.",
    unitTrapCheck: `Check whether the question asks for ${big} ($x$) or ${small} ($y$).`
  };

  if (surface === "drill") {
    const choices = buildChoices(rng, [
      { label: `$x + y = ${totalCount}$ and $${pAdult}x + ${pChild}y = ${totalSales}$`, latex: null, isCorrect: true },
      { label: `$x + y = ${totalSales}$ and $${pAdult}x + ${pChild}y = ${totalCount}$`, latex: null, isCorrect: false, misconceptionTag: "system_half_solution", feedback: "Keep total count with $x + y$ and total dollars with the price equation." },
      { label: `$x + y = ${totalCount}$ and $${pChild}x + ${pAdult}y = ${totalSales}$`, latex: null, isCorrect: false, misconceptionTag: "sign_flip_point_slope", feedback: `${capital(big)} ($x$) cost \\$${pAdult} and ${small} ($y$) cost \\$${pChild}.` },
      { label: `$${pAdult}x - ${pChild}y = ${totalSales}$ and $x + y = ${totalCount}$`, latex: null, isCorrect: false, misconceptionTag: "sign_flip_point_slope", feedback: `The money from ${big} and the money from ${small} add together.` }
    ]);
    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      promptText: `${story.short} ${totalCount} ${all} total: ${big} ($x$) for \\$${pAdult} and ${small} ($y$) for \\$${pChild}, collecting \\$${totalSales}. Which system models the ${story.money}?`,
      hints: [
        "Write one count equation and one value equation.",
        `The count equation adds $x$ and $y$ to get the total number of ${all}. In the value equation, multiply each variable by its own price before you add.`
      ],
      steps: [
        { latex: `x + y = ${totalCount}`, annotation: `Count the ${all}. ${capital(big)} plus ${small} make ${totalCount} ${all}.` },
        { latex: `${pAdult}x + ${pChild}y = ${totalSales}`, annotation: `Count the money. The $x$ ${big} bring in $${pAdult}x$ dollars and the $y$ ${small} bring in $${pChild}y$ dollars, for \\$${totalSales} in total.` },
        { latex: sysLat, annotation: "Pair total count with $x+y$ and total money with the weighted prices." }
      ]
    };
  }

  return {
    answerType: "integer",
    canonical: String(adults),
    answerLatex: String(adults),
    promptText: story.ask(totalCount, pAdult, pChild, totalSales),
    hints: [
      `Set up $x + y = ${totalCount}$ and $${pAdult}x + ${pChild}y = ${totalSales}$.`,
      `Substitute $y = ${totalCount} - x$ into the value equation.`
    ],
    steps: [
      { latex: sysLat, annotation: "Write the count equation and value equation." },
      { latex: `${pAdult}x + ${pChild}(${totalCount} - x) = ${totalSales}`, annotation: `Solve the count equation for $y$, and substitute $y = ${totalCount} - x$.` },
      { latex: `${pAdult}x + ${pChild * totalCount} - ${pChild}x = ${totalSales}`, annotation: `Distribute ${pChild}: $${pChild} \\cdot ${totalCount} = ${pChild * totalCount}$.` },
      { latex: `${pAdult - pChild}x + ${pChild * totalCount} = ${totalSales}`, annotation: `Combine like terms: $${pAdult}x - ${pChild}x = ${pAdult - pChild}x$.` },
      ...solveLinear("x", pAdult - pChild, pChild * totalCount, totalSales),
      { latex: `${pAdult}(${adults}) + ${pChild}(${children}) = ${pAdult * adults} + ${pChild * children} = ${totalSales}`, annotation: `Check: ${adults} ${big} leave $${totalCount} - ${adults} = ${children}$ ${small}, and the money matches.` }
    ],
    misconceptions: [
      { tag: "system_half_solution", match: String(children), feedback: `That's the number of ${small} ($y$). The question asked for ${big} ($x = ${adults}$).` }
    ],
    wordScaffold: scaffold
  };
}

export const U1_U2_GENERATORS: Record<string, SkillGenerator> = {
  "U1.S1": (rng) => genU1S1(rng),
  "U1.S2": (rng) => genU1S2(rng),
  "U1.S3": (rng) => genU1S3(rng),
  "U1.S4": (rng, surface) => genU1S4(rng, surface),
  "U1.S5": (rng, surface) => genU1S5(rng, surface),
  "U1.S6": (rng) => genU1S6(rng),
  "U1.S7": (rng, surface) => genU1S7(rng, surface),
  "U2.S1": (rng) => genU2S1(rng),
  "U2.S2": (rng) => genU2S2(rng),
  "U2.S3": (rng) => genU2S3(rng),
  "U2.S4": (rng) => genU2S4(rng),
  "U2.S5": (rng) => genU2S5(rng),
  "U2.S6": (rng, surface) => genU2S6(rng, surface)
};
