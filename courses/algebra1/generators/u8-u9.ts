/**
 * Algebra 1 Domain D generators:
 * - Unit 8 (`U8.S1`–`U8.S5`): Radical Expressions & Equations
 * - Unit 9 (`U9.S1`–`U9.S5`): Data Analysis & Regression
 */
import type { Surface, WordScaffold } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import {
  fmtTail,
  paren,
  buildChoices,
  fmtLinearLatex,
  fmtRadicalCanon,
  fmtRadicalLatex,
  fmtSigned,
  fracCanon,
  fracLatex,
  pickInt,
  reduceFrac,
  simplifySqrtParts,
  type RawDraft,
  type SkillGenerator
} from "./helpers.ts";

const r = String.raw;

// ---------- UNIT 8: Radical Expressions & Equations ----------

function genU8S1(rng: Rng): RawDraft {
  // Simplifying Square Roots & Variable Radicals (assume x >= 0; double-square traps sqrt(72), sqrt(96), sqrt(108) & odd/even var powers)
  const useVar = (rng.int(0, 1) === 1);
  if (!useVar) {
    const traps = [72, 96, 108, 128, 144 + 18, 180, 200, 48, 50, 75, 98, 147];
    const n = rng.pick(traps.filter((v) => !Number.isInteger(Math.sqrt(v))));
    const { out, inside } = simplifySqrtParts(n);
    const ansCanon = fmtRadicalCanon(out, inside);
    const ansLat = fmtRadicalLatex(out, inside);
    return {
      answerType: "radical",
      canonical: ansCanon,
      answerLatex: ansLat,
      answerMeta: { requiredForm: "simplified_radical" },
      promptText: `Simplify the square root completely:`,
      promptLatex: `\\sqrt{${n}}`,
      hints: [
        `Find the LARGEST perfect square factor of ${n} (here ${out * out}).`,
        `Check that the leftover radicand (${inside}) has no square factors like 4, 9, 16, or 25.`
      ],
      steps: [
        { latex: `\\sqrt{${n}} = \\sqrt{${out * out} \\cdot ${inside}}`, annotation: `Split ${n} using its largest perfect square factor ${out * out}.` },
        { latex: ansLat, annotation: `Take $\\sqrt{${out * out}} = ${out}$ outside the radical.` }
      ]
    };
  }

  // Variable radical: sqrt(k^2 * m * x^p) with x >= 0
  const outNum = rng.pick([2, 3, 4, 5, 6]);
  const inNum = rng.pick([2, 3, 5, 6, 7]);
  const exp = rng.pick([3, 4, 5, 6, 7]);
  const outPow = Math.floor(exp / 2);
  const inPow = exp % 2;
  const radicandNum = outNum * outNum * inNum;
  const outVarLat = outPow === 1 ? "x" : `x^${outPow}`;
  const inVarLat = inPow === 1 ? "x" : "";
  const ansLat = `${outNum}${outVarLat}\\sqrt{${inNum}${inVarLat}}`;
  const ansCanon = `${outNum}*x^${outPow}*sqrt(${inNum}${inPow === 1 ? "*x" : ""})`;
  return {
    answerType: "radical",
    canonical: ansCanon,
    answerLatex: ansLat,
    variables: ["x"],
    answerMeta: { requiredForm: "simplified_radical" },
    promptText: `Simplify completely (assume $x \\ge 0$):`,
    promptLatex: `\\sqrt{${radicandNum}x^${exp}}`,
    hints: [
      `Pull out the largest square from ${radicandNum} (${outNum * outNum}) AND the largest even power of $x$ ($x^{${2 * outPow}}$).`,
      inPow === 1 ? `Because ${exp} is odd, one factor of $x$ stays inside the radical.` : `Because ${exp} is even, no $x$ remains inside.`
    ],
    steps: [
      { latex: `\\sqrt{${outNum * outNum} \\cdot ${inNum} \\cdot x^{${2 * outPow}}${inPow === 1 ? " \\cdot x" : ""}}`, annotation: "Separate perfect-square numeric and variable factors." },
      { latex: ansLat, annotation: `Take $\\sqrt{${outNum * outNum}x^{${2 * outPow}}} = ${outNum}${outVarLat}$ outside.` }
    ]
  };
}

function genU8S2(rng: Rng): RawDraft {
  // Adding & Subtracting Radical Expressions (unlike radicands until simplified; 20% mixed-radicand answers)
  const mixed = rng.int(1, 5) === 1;
  if (!mixed) {
    const base = rng.pick([2, 3, 5]);
    const k1 = rng.pick([3, 4, 5]);
    const k2 = rng.pick([2, 3].filter((v) => v !== k1));
    const c2 = rng.pick([2, 3]);
    const k3 = 2;
    const total = k1 + c2 * k2 - k3;
    const exprLat = `\\sqrt{${k1 * k1 * base}} + ${c2}\\sqrt{${k2 * k2 * base}} - \\sqrt{${k3 * k3 * base}}`;
    const ansLat = fmtRadicalLatex(total, base);
    const ansCanon = fmtRadicalCanon(total, base);
    return {
      answerType: "radical",
      canonical: ansCanon,
      answerLatex: ansLat,
      answerMeta: { requiredForm: "simplified_radical" },
      promptText: `Simplify and combine like radicals:`,
      promptLatex: exprLat,
      hints: [
        `Simplify each square root separately to expose the common radicand $\\sqrt{${base}}$.`,
        "Only combine coefficients once the radicands match."
      ],
      steps: [
        { latex: `${k1}\\sqrt{${base}} + ${c2}(${k2}\\sqrt{${base}}) - ${k3}\\sqrt{${base}}`, annotation: `Simplify each radical into multiples of $\\sqrt{${base}}$.` },
        { latex: `(${k1} + ${c2 * k2} - ${k3})\\sqrt{${base}}`, annotation: "Combine the coefficients of the like radicals." },
        { latex: ansLat, annotation: "Simplify the final coefficient." }
      ]
    };
  }

  // 20% mixed radicands (e.g. 5sqrt(3) + 2sqrt(2))
  const a1 = rng.pick([2, 3]);
  const a2 = rng.pick([2, 3]);
  const b1 = rng.pick([2, 4]);
  const sum3 = a1 + a2;
  const exprLat = `\\sqrt{${a1 * a1 * 3}} + \\sqrt{${b1 * b1 * 2}} + \\sqrt{${a2 * a2 * 3}}`;
  const ansLat = `${sum3}\\sqrt{3} + ${b1}\\sqrt{2}`;
  const ansCanon = `${sum3}*sqrt(3) + ${b1}*sqrt(2)`;
  return {
    answerType: "radical",
    canonical: ansCanon,
    answerLatex: ansLat,
    answerMeta: { requiredForm: "simplified_radical" },
    promptText: `Simplify completely (leave unlike radicals separate):`,
    promptLatex: exprLat,
    hints: ["Simplify each radical first, then combine only terms with the same radicand."],
    steps: [
      { latex: `${a1}\\sqrt{3} + ${b1}\\sqrt{2} + ${a2}\\sqrt{3}`, annotation: "Pull out all perfect square factors." },
      { latex: ansLat, annotation: "Combine the $\\sqrt{3}$ terms and keep $\\sqrt{2}$ separate." }
    ]
  };
}

function genU8S3(rng: Rng): RawDraft {
  // Multiplying Radicals & Rationalizing Denominators (binomial products, conjugates, monomial rationalization)
  const mode = rng.int(0, 2);
  if (mode === 0) {
    // Monomial rationalization: k / sqrt(d)
    const d = rng.pick([2, 3, 5, 6, 7]);
    const mult = rng.int(2, 5);
    const num = d * mult;
    const ansLat = fmtRadicalLatex(mult, d);
    const ansCanon = fmtRadicalCanon(mult, d);
    return {
      answerType: "radical",
      canonical: ansCanon,
      answerLatex: ansLat,
      answerMeta: { requiredForm: "simplified_radical" },
      promptText: `Rationalize the denominator and simplify completely:`,
      promptLatex: `\\frac{${num}}{\\sqrt{${d}}}`,
      hints: [`Multiply top and bottom by $\\sqrt{${d}}$, then reduce the fraction $\\frac{${num}}{${d}}$.`],
      steps: [
        { latex: `\\frac{${num}}{\\sqrt{${d}}} \\cdot \\frac{\\sqrt{${d}}}{\\sqrt{${d}}} = \\frac{${num}\\sqrt{${d}}}{${d}}`, annotation: `Multiply by $\\frac{\\sqrt{${d}}}{\\sqrt{${d}}}$ to clear the radical from the denominator.` },
        { latex: ansLat, annotation: `Divide ${num} by ${d} to finish.` }
      ]
    };
  }
  if (mode === 1) {
    // Conjugate product (a + sqrt(b))(a - sqrt(b)) = a^2 - b
    const a = rng.int(3, 7);
    const b = rng.pick([2, 3, 5, 6, 7]);
    const ans = a * a - b;
    return {
      answerType: "integer",
      canonical: String(ans),
      answerLatex: String(ans),
      promptText: `Multiply and simplify the conjugate pair:`,
      promptLatex: `(${a} + \\sqrt{${b}})(${a} - \\sqrt{${b}})`,
      hints: [`Use $(A + B)(A - B) = A^2 - B^2$, remembering $(\\sqrt{${b}})^2 = ${b}$.`],
      steps: [
        { latex: `${a}^2 - (\\sqrt{${b}})^2 = ${a * a} - ${b}`, annotation: "Square the first term and subtract the square of the radical." },
        { latex: String(ans), annotation: "Simplify to an integer." }
      ]
    };
  }

  // Binomial radical product (a + sqrt(d))(b - sqrt(d)) = (ab - d) + (b - a)sqrt(d)
  const d = rng.pick([2, 3, 5]);
  const a = rng.int(2, 5);
  const b = rng.pick([2, 3, 4, 5, 6].filter((v) => v !== a));
  const intPart = a * b - d;
  const radCoeff = b - a;
  const ansLat = `${intPart} ${radCoeff >= 0 ? "+" : "-"} ${Math.abs(radCoeff) === 1 ? "" : Math.abs(radCoeff)}\\sqrt{${d}}`;
  const ansCanon = `${intPart} ${radCoeff >= 0 ? "+" : "-"} ${Math.abs(radCoeff)}*sqrt(${d})`;
  return {
    answerType: "radical",
    canonical: ansCanon,
    answerLatex: ansLat,
    answerMeta: { requiredForm: "simplified_radical" },
    promptText: `Multiply and simplify:`,
    promptLatex: `(${a} + \\sqrt{${d}})(${b} - \\sqrt{${d}})`,
    hints: [`FOIL all four products, simplify $(\\sqrt{${d}})^2 = ${d}$, and combine integers and $\\sqrt{${d}}$ terms separately.`],
    steps: [
      { latex: `${a * b} - ${a}\\sqrt{${d}} + ${b}\\sqrt{${d}} - ${d}`, annotation: "Multiply all four pairs and simplify $(\\sqrt{" + d + "})^2 = " + d + "$." },
      { latex: ansLat, annotation: "Combine the integer terms and the like radical terms." }
    ]
  };
}

function genU8S4(rng: Rng): RawDraft {
  // Solving Radical Equations & Extraneous Solutions (>=40% produce extraneous root; 15% NO_SOLUTION)
  const roll = rng.int(1, 20);
  if (roll <= 3) {
    // 15% NO_SOLUTION: sqrt(x + k) + d = e where e - d < 0
    const k = rng.int(2, 9);
    const d = rng.int(5, 9);
    const e = d - rng.int(2, 4);
    const trapVal = (e - d) * (e - d) - k;
    return {
      answerType: "integer",
      canonical: "NO_SOLUTION",
      answerLatex: r`\text{No real solution}`,
      promptText: `Solve for $x$ (check for extraneous solutions; enter \`NO_SOLUTION\` if none exist):`,
      promptLatex: `\\sqrt{x + ${k}} + ${d} = ${e}`,
      hints: [
        `Isolate $\\sqrt{x + ${k}}$ first.`,
        `Remember: principal square roots are always $\\ge 0$.`
      ],
      steps: [
        { latex: `\\sqrt{x + ${k}} = ${e - d}`, annotation: `Subtract ${d} from both sides.` },
        { latex: r`\text{No real solution}`, annotation: `A principal square root cannot equal the negative number ${e - d}; any squared candidate fails the check.` }
      ],
      misconceptions: [
        { tag: "extraneous_root_unchecked", match: String(trapVal), feedback: `Checking $x = ${trapVal}$ gives $\\sqrt{${trapVal + k}} + ${d} = ${Math.abs(e - d) + d} \\neq ${e}$ — it is extraneous!` }
      ]
    };
  }

  if (roll <= 12) {
    // 45% produces one valid root AND one extraneous root: sqrt(a*x + b) = x - shift
    // Pick valid root x1 > shift and extraneous root x2 < shift!
    // (x - shift)^2 = a x + b -> x^2 - (2*shift + a)x + (shift^2 - b) = 0 with roots x1, x2:
    // So x1 + x2 = 2*shift + a => a = x1 + x2 - 2*shift, and b = shift^2 - x1*x2.
    const shift = rng.int(2, 4);
    const x1 = shift + rng.int(2, 5); // valid: x1 - shift > 0
    const x2 = shift - rng.int(1, 3); // extraneous: x2 - shift < 0
    const a = x1 + x2 - 2 * shift;
    const b = shift * shift - x1 * x2;
    if (a > 0) {
      const radicand = `${a === 1 ? "" : a}x${fmtTail(b)}`;
      return {
        answerType: "integer",
        canonical: String(x1),
        answerLatex: String(x1),
        promptText: `Solve for $x$ and eliminate any extraneous solution:`,
        promptLatex: `\\sqrt{${radicand}} = x - ${shift}`,
        hints: [
          "Square both sides to form a quadratic equation and solve for both candidates.",
          `Plug BOTH candidates back into $\\sqrt{${radicand}} = x - ${shift}$ — one makes the right side negative!`
        ],
        steps: [
          { latex: `${radicand} = (x - ${shift})^2 = x^2 - ${2 * shift}x + ${shift * shift}`, annotation: "Square both sides (expand the binomial carefully)." },
          { latex: `${x2 === 0 ? `x(x - ${x1})` : `(x - ${x1})(x ${fmtSigned(-x2)})`} = 0 \\Rightarrow x = ${x1},\\ ${x2}`, annotation: "Move all terms to one side and factor." },
          { latex: `x = ${x1}`, annotation: `Check: $x = ${x2}$ gives RHS $= ${x2 - shift} < 0$ (extraneous), while $x = ${x1}$ checks out.` }
        ],
        misconceptions: [
          { tag: "extraneous_root_unchecked", match: `${x2}, ${x1}`, feedback: `Check $x = ${x2}$ in the original equation: the right side is $${x2 - shift} < 0$, so $x = ${x2}$ is extraneous!` }
        ]
      };
    }
  }

  // Clean 1-root isolated radical: sqrt(a x + b) - k = c
  const a = rng.pick([2, 3, 4]);
  const xSol = rng.int(2, 8);
  const rhs = rng.int(3, 7);
  const b = rhs * rhs - a * xSol;
  const k = rng.int(1, 5);
  return {
    answerType: "integer",
    canonical: String(xSol),
    answerLatex: String(xSol),
    promptText: `Solve for $x$:`,
    promptLatex: `\\sqrt{${a}x${fmtTail(b)}} + ${k} = ${rhs + k}`,
    hints: [
      `Subtract ${k} first to isolate the square root.`,
      `Square both sides, solve for $x$, and verify in the original equation.`
    ],
    steps: [
      { latex: `\\sqrt{${a}x${fmtTail(b)}} = ${rhs}`, annotation: `Subtract ${k} to isolate the radical.` },
      { latex: `${a}x${fmtTail(b)} = ${rhs * rhs}`, annotation: "Square both sides." },
      { latex: `x = ${xSol}`, annotation: `Solve the linear equation and verify $\\sqrt{${rhs * rhs}} + ${k} = ${rhs + k}$.` }
    ]
  };
}

function genU8S5(rng: Rng, surface: Surface): RawDraft {
  // Distance, Midpoint & Radical Modeling (exact simplified radical distance: allowedTools: []; applied physics: ["scientific", "reference-sheet"])
  const mode = rng.int(0, 2);
  if (mode === 0) {
    // Exact simplified radical distance
    const x1 = rng.int(-5, 2);
    const y1 = rng.int(-5, 2);
    const dx = rng.pick([2, 3, 4, 6]);
    const dy = rng.pick([2, 4, 6]);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const dSq = dx * dx + dy * dy;
    const { out, inside } = simplifySqrtParts(dSq);
    const ansCanon = fmtRadicalCanon(out, inside);
    const ansLat = fmtRadicalLatex(out, inside);
    return {
      answerType: "radical",
      canonical: ansCanon,
      answerLatex: ansLat,
      answerMeta: { requiredForm: "simplified_radical" },
      studyTools: [],
      promptText: `Find the **exact simplified distance** between $(${x1}, ${y1})$ and $(${x2}, ${y2})$:`,
      hints: [
        r`Use $d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.`,
        `Simplify $\\sqrt{${dSq}}$ by pulling out the largest perfect square.`
      ],
      steps: [
        { latex: `d = \\sqrt{(${x2} - ${paren(x1)})^2 + (${y2} - ${paren(y1)})^2} = \\sqrt{${dx}^2 + ${dy}^2}`, annotation: "Plug both points into the Distance Formula." },
        { latex: `d = \\sqrt{${dSq}} = ${ansLat}`, annotation: "Add the squares and simplify the radical." }
      ]
    };
  }
  if (mode === 1) {
    // Midpoint (integer coordinates)
    const x1 = pickInt(rng, -6, 4, [0]);
    const y1 = pickInt(rng, -6, 4, [0]);
    const x2 = x1 + 2 * pickInt(rng, -4, 4, [0]);
    const y2 = y1 + 2 * pickInt(rng, -4, 4, [0]);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    return {
      answerType: "ordered_pair",
      canonical: `(${mx}, ${my})`,
      answerLatex: `(${mx}, ${my})`,
      studyTools: [],
      promptText: `Find the midpoint of the segment joining $(${x1}, ${y1})$ and $(${x2}, ${y2})$:`,
      hints: [r`Average the $x$-coordinates and average the $y$-coordinates: $\left(\frac{x_1+x_2}{2}, \frac{y_1+y_2}{2}\right)$.`],
      steps: [
        { latex: `\\left(\\frac{${x1} + ${paren(x2)}}{2},\\ \\frac{${y1} + ${paren(y2)}}{2}\\right) = (${mx}, ${my})`, annotation: "Average each coordinate pair." }
      ]
    };
  }

  // Applied radical physics t = sqrt(h / 16)
  const h = rng.pick([40, 56, 72, 88, 120, 150, 200]);
  const tVal = Math.sqrt(h / 16);
  const rounded = Math.round(tVal * 100) / 100;
  const scaffold: WordScaffold = {
    targetPrompt: `Find the fall time $t = \\sqrt{h/16}$ from $h = ${h}$ feet.`,
    targetQuantity: "fall time $t$",
    targetUnits: "seconds",
    noisePhrases: ["dropped from rest"],
    cluePhrases: [{ text: `Drop height $h = ${h}$ ft`, role: "input to radical formula", mathPiece: `t = \\sqrt{${h}/16}` }],
    varPrompt: "What order of operations computes $\\sqrt{h/16}$?",
    varOptions: [
      { label: "Divide $h$ by 16 first, then take the square root", correct: true },
      { label: "Take $\\sqrt{h}$ and divide by 16", correct: false }
    ],
    concreteCheck: { prompt: "If $h = 64$, what is $\\sqrt{64/16}$?", answer: "2" },
    translationSteps: [{ english: `Substitute $h = ${h}$`, mathLatex: `t = \\sqrt{\\frac{${h}}{16}} \\approx ${rounded.toFixed(2)}` }],
    modelCanonical: rounded.toFixed(2),
    modelLatex: rounded.toFixed(2),
    unitLabel: "seconds",
    sanityQuestion: `Since ${h} > 16, should the fall time be greater than 1 second?`,
    sanityAnswer: `Yes: ${rounded.toFixed(2)} s > 1 s.`,
    unitTrapCheck: "Round to the nearest hundredth."
  };

  return {
    answerType: "decimal",
    canonical: rounded.toFixed(2),
    answerLatex: rounded.toFixed(2),
    tolerance: 0.02,
    studyTools: ["scientific", "reference-sheet"],
    promptText: `The time $t$ (in seconds) for a dropped object to fall $h$ feet is $t = \\sqrt{\\frac{h}{16}}$. How many seconds does it take an object to fall ${h} feet? Round to the nearest hundredth.`,
    hints: [`Substitute $h = ${h}$, divide by $16$, then take the square root.`],
    steps: [
      { latex: `t = \\sqrt{\\frac{${h}}{16}} = \\sqrt{${h / 16}}`, annotation: `Divide ${h} by 16 inside the radical.` },
      { latex: `t \\approx ${rounded.toFixed(2)}`, annotation: "Take the square root and round to two decimal places." }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

// ---------- UNIT 9: Data Analysis & Regression ----------

function genU9S1(rng: Rng): RawDraft {
  // Dot Plots, Box Plots, IQR & Outliers (unsorted 9-11 value dataset; 5-number summary, IQR, 1.5*IQR fences; alg1-box-plot)
  const base = rng.int(10, 30);
  const spread = rng.pick([2, 3, 4]);
  // 11 sorted values: indices 0..10 -> Q1 = idx 2, med = idx 5, Q3 = idx 8
  const sorted = [
    base,
    base + spread,
    base + 2 * spread, // Q1
    base + 2 * spread + 1,
    base + 3 * spread,
    base + 4 * spread, // median
    base + 4 * spread + 1,
    base + 5 * spread,
    base + 6 * spread, // Q3
    base + 7 * spread,
    base + 8 * spread
  ];
  const q1 = sorted[2]!;
  const med = sorted[5]!;
  const q3 = sorted[8]!;
  const iqr = q3 - q1;
  const upperFence = q3 + 1.5 * iqr;
  const unsorted = rng.shuffle(sorted);
  const askFence = (rng.int(0, 1) === 1);

  return {
    answerType: Number.isInteger(upperFence) || !askFence ? "integer" : "decimal",
    canonical: askFence ? String(upperFence) : String(iqr),
    answerLatex: askFence ? String(upperFence) : String(iqr),
    studyTools: ["scientific", "reference-sheet"],
    promptText: askFence
      ? `Find the **upper outlier fence** ($Q_3 + 1.5 \\cdot \\text{IQR}$) for the dataset: $${unsorted.join(",\\ ")}$.`
      : `Find the **interquartile range (IQR)** for the dataset: $${unsorted.join(",\\ ")}$.`,
    visual: {
      type: "algebra-box-plot",
      data: { title: "Distribution Summary", min: sorted[0]!, q1, median: med, q3, max: sorted[10]!, outliers: [] }
    },
    hints: [
      "Sort all 11 values from smallest to largest first.",
      `The median is the 6th value ($${med}$); $Q_1$ is the median of the lower 5 values ($${q1}$) and $Q_3$ is the median of the upper 5 values ($${q3}$).`
    ],
    steps: [
      { latex: `\\text{Sorted: } ${sorted.join(",\\ ")}`, annotation: "Order the 11 values from least to greatest." },
      { latex: `Q_1 = ${q1},\\quad \\text{Med} = ${med},\\quad Q_3 = ${q3},\\quad \\text{IQR} = ${q3} - ${q1} = ${iqr}`, annotation: "Compute the 5-number summary and IQR." },
      ...(askFence ? [{ latex: `Q_3 + 1.5(\\text{IQR}) = ${q3} + 1.5(${iqr}) = ${upperFence}`, annotation: "Calculate the upper outlier fence." }] : [])
    ]
  };
}

function genU9S2(rng: Rng): RawDraft {
  // Center, Spread & Standard Deviation (symmetric -> mean/SD vs skewed/outlier -> median/IQR; visual paired dot plot SD comparison)
  const isVisualSd = (rng.int(0, 1) === 1);
  if (isVisualSd) {
    const center = rng.int(12, 20);
    const tight = [center - 1, center - 1, center, center, center, center + 1, center + 1];
    const wide = [center - 5, center - 4, center - 3, center, center + 3, center + 4, center + 5];
    const aIsWider = (rng.int(0, 1) === 1);
    const seriesA = aIsWider ? wide : tight;
    const seriesB = aIsWider ? tight : wide;
    const widerLabel = aIsWider ? "Set A" : "Set B";
    const tighterLabel = aIsWider ? "Set B" : "Set A";

    const choices = buildChoices(rng, [
      { label: `${widerLabel} has the larger standard deviation because its values are spread farther from the mean ($${center}$).`, latex: null, isCorrect: true },
      { label: `${tighterLabel} has the larger standard deviation because more dots are stacked at the center.`, latex: null, isCorrect: false, misconceptionTag: "correlation_as_causation", feedback: "Tightly clustered dots near the mean have a SMALLER standard deviation, not larger." },
      { label: "Both sets have the same standard deviation because both have the same mean and the same number of points.", latex: null, isCorrect: false, misconceptionTag: "correlation_as_causation", feedback: "Standard deviation measures SPREAD around the mean, not the mean itself." },
      { label: "Standard deviation cannot be compared without computing the median first.", latex: null, isCorrect: false, misconceptionTag: "correlation_as_causation", feedback: "Visual distance of points from the mean directly shows which set has greater standard deviation." }
    ]);

    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      studyTools: ["scientific"],
      promptText: `Both datasets shown have the same mean ($${center}$). Which statement about their standard deviations is true?`,
      visual: { type: "algebra-dot-plot", data: { seriesA, seriesB, labelA: "Set A", labelB: "Set B" } },
      hints: ["Standard deviation measures the typical distance of data points from the mean."],
      steps: [{ annotation: `${widerLabel} has points much farther from $${center}$, giving it the larger standard deviation.` }]
    };
  }

  const skewed = (rng.int(0, 1) === 1);
  const choices = buildChoices(rng, [
    {
      label: skewed ? "Median and IQR (resistant to skew and extreme outliers)" : "Mean and Standard Deviation (captures every value cleanly on a symmetric shape)",
      latex: null,
      isCorrect: true
    },
    {
      label: skewed ? "Mean and Standard Deviation" : "Median and Range only",
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: skewed ? "Extreme outliers and strong skew pull the mean and inflate SD — use Median and IQR." : "On a symmetric bell-shaped distribution with no outliers, Mean and SD are the standard pair."
    },
    {
      label: "Mode and Range",
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: "Range uses only two extremes and mode ignores spread."
    },
    {
      label: "Mean and IQR",
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: "Pair Mean with Standard Deviation, and pair Median with IQR."
    }
  ]);

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    studyTools: ["scientific"],
    promptText: skewed
      ? "A neighborhood's home-price distribution is strongly right-skewed with two multimillion-dollar outliers. Which pair best summarizes its center and spread?"
      : "A set of lab measurements is symmetric and bell-shaped with no outliers. Which pair best summarizes its center and spread?",
    hints: ["Symmetric with no outliers $\\to$ Mean & SD; skewed or outliers $\\to$ Median & IQR."],
    steps: [{ annotation: skewed ? "Median and IQR resist extreme outliers." : "Mean and standard deviation are ideal for symmetric distributions without outliers." }]
  };
}

function genU9S3(rng: Rng, surface: Surface): RawDraft {
  // Two-Way Frequency Tables & Conditional Frequencies (2x2 table, totals 50-200; contrast joint vs row-conditional vs col-conditional)
  const a = rng.int(18, 36);
  const b = rng.int(12, 28);
  const c = rng.int(14, 30);
  const d = rng.int(16, 34);
  const r1 = a + b;
  const r2 = c + d;
  const c1 = a + c;
  const c2 = b + d;
  const total = r1 + r2;

  const askRowCond = (rng.int(0, 1) === 1);
  const num = a;
  const den = askRowCond ? r1 : c1;
  const [rn, rd] = reduceFrac(num, den);
  const ansCanon = fracCanon(rn, rd);
  const ansLat = fracLatex(rn, rd);

  const visual = {
    type: "table" as const,
    caption: "Survey: Mode of Transport vs. On-Time Arrival",
    headers: ["", "On Time", "Late", "Total"],
    rows: [
      ["Bus", String(a), String(b), String(r1)],
      ["Walk", String(c), String(d), String(r2)],
      ["Total", String(c1), String(c2), String(total)]
    ]
  };

  const scaffold: WordScaffold = {
    targetPrompt: askRowCond ? "Find $P(\\text{On Time} \\mid \\text{Bus})$." : "Find $P(\\text{Bus} \\mid \\text{On Time})$.",
    targetQuantity: "conditional relative frequency (reduced fraction)",
    targetUnits: "",
    noisePhrases: [],
    cluePhrases: [
      { text: askRowCond ? "given the student rode the Bus" : "given the student arrived On Time", role: "restricts denominator to one row/column", mathPiece: `\\text{denom} = ${den}` },
      { text: "Bus AND On Time cell", role: "numerator", mathPiece: String(num) }
    ],
    varPrompt: "Which total belongs in the denominator?",
    varOptions: [
      { label: askRowCond ? `Bus row total (${r1})` : `On Time column total (${c1})`, correct: true },
      { label: `Grand total (${total})`, correct: false },
      { label: askRowCond ? `On Time column total (${c1})` : `Bus row total (${r1})`, correct: false }
    ],
    concreteCheck: { prompt: `How many students are in the "${askRowCond ? "Bus" : "On Time"}" group?`, answer: String(den) },
    translationSteps: [{ english: "Intersection count divided by condition total", mathLatex: num === rn ? ansLat : `\\frac{${num}}{${den}} = ${ansLat}` }],
    modelCanonical: ansCanon,
    modelLatex: ansLat,
    unitLabel: "",
    sanityQuestion: "Is a conditional probability always between 0 and 1?",
    sanityAnswer: `Yes: ${rn}/${rd} is between 0 and 1.`,
    unitTrapCheck: "Always identify the GIVEN condition first — that sets the denominator."
  };

  return {
    answerType: rd === 1 ? "integer" : "fraction",
    canonical: ansCanon,
    answerLatex: ansLat,
    ...(rd > 1 ? { answerMeta: { requiredForm: "simplified_fraction" } } : {}),
    studyTools: ["scientific"],
    promptText: askRowCond
      ? `Given that a surveyed student rode the **Bus**, what fraction arrived **On Time**? Enter a reduced fraction.`
      : `Given that a surveyed student arrived **On Time**, what fraction rode the **Bus**? Enter a reduced fraction.`,
    visual,
    hints: [
      `The phrase after "Given that..." determines the denominator (${den}), NOT the grand total (${total}).`,
      `Place the overlap count (${num}) in the numerator and reduce.`
    ],
    steps: [
      { latex: `\\text{Condition total} = ${den}`, annotation: askRowCond ? "Restrict to the Bus row total." : "Restrict to the On Time column total." },
      { latex: num === rn ? ansLat : `\\frac{${num}}{${den}} = ${ansLat}`, annotation: num === rn ? "Divide the Bus-and-On-Time count by the condition total. The fraction is already reduced." : "Divide the Bus-and-On-Time count by the condition total and reduce." }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

function genU9S4(rng: Rng, surface: Surface): RawDraft {
  // Scatter Plots, Line of Best Fit & Residuals (NO hand LSQR; compute exact residual e = y - y_hat; Desmos Study-only)
  const m = rng.pick([2, 3, 4, -2, -3]);
  const b = rng.int(10, 30);
  const xVal = rng.int(3, 8);
  const yHat = m * xVal + b;
  const resid = pickInt(rng, -6, 6, [0]);
  const yActual = yHat + resid;
  const lineLat = `\\hat{y} = ${fmtLinearLatex(m, 1, b)}`;

  const pts = [1, 2, 3, 4, 5, 6, 7, 8].map((x, idx) => ({
    x,
    y: x === xVal ? yActual : m * x + b + (idx % 2 === 0 ? 1 : -1)
  }));

  const yHatSub = yHat < 0 ? `(${yHat})` : String(yHat);
  const scaffold: WordScaffold = {
    targetPrompt: `Compute the residual $e = y - \\hat{y}$ at $x = ${xVal}$.`,
    targetQuantity: "residual $e$",
    targetUnits: "",
    noisePhrases: [],
    cluePhrases: [
      { text: `Actual point $(${xVal}, ${yActual})$`, role: "observed $y$", mathPiece: `y = ${yActual}` },
      { text: `Line of best fit $${lineLat}$`, role: "predicted $\\hat{y}$", mathPiece: `\\hat{y} = ${yHat}` }
    ],
    varPrompt: "Which subtraction order defines a residual?",
    varOptions: [
      { label: "Actual minus Predicted ($y - \\hat{y}$)", correct: true },
      { label: "Predicted minus Actual ($\\hat{y} - y$)", correct: false }
    ],
    concreteCheck: { prompt: `What is the predicted value $\\hat{y}$ at $x = ${xVal}$?`, answer: String(yHat) },
    translationSteps: [{ english: "Subtract predicted from actual", mathLatex: `e = ${yActual} - ${yHatSub} = ${resid}` }],
    modelCanonical: String(resid),
    modelLatex: String(resid),
    unitLabel: "",
    sanityQuestion: `Because the actual point is ${resid > 0 ? "above" : "below"} the line, should the residual be ${resid > 0 ? "positive" : "negative"}?`,
    sanityAnswer: `Yes, $e = ${resid}$.`,
    unitTrapCheck: "Always do Actual minus Predicted (A before P)."
  };

  return {
    answerType: "integer",
    canonical: String(resid),
    answerLatex: String(resid),
    studyTools: ["scientific", "desmos", "reference-sheet"],
    promptText: `A line of best fit is $${lineLat}$. For the observed data point $(${xVal}, ${yActual})$, calculate the exact **residual** ($e = y - \\hat{y}$).`,
    visual: {
      type: "algebra-scatter-residual",
      data: { mode: "both", points: pts, slope: m, intercept: b, caption: "Scatter Plot with Best-Fit Line" }
    },
    hints: [
      `First find the predicted value $\\hat{y}$ by plugging $x = ${xVal}$ into $${lineLat}$.`,
      `Then compute Residual = Actual $-$ Predicted ($${yActual} - ${yHatSub}$).`
    ],
    steps: [
      { latex: `\\hat{y} = ${m}(${xVal}) + ${b} = ${yHat}`, annotation: "Compute the predicted value on the line of best fit." },
      { latex: `e = y - \\hat{y} = ${yActual} - ${yHatSub} = ${resid}`, annotation: "Subtract Predicted from Actual." }
    ],
    misconceptions: [
      { tag: "residual_sign_flipped", match: String(-resid), feedback: `Check the subtraction order: Residual is ALWAYS Actual $-$ Predicted ($${yActual} - ${yHatSub} = ${resid}$), not Predicted $-$ Actual.` }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

function genU9S5(rng: Rng): RawDraft {
  // Residual Plots & Correlation vs. Causation (random band vs curved residual plot; reject lurking-variable causation)
  const isResidualPlot = (rng.int(0, 1) === 1);
  if (isResidualPlot) {
    const curved = (rng.int(0, 1) === 1);
    const pts = curved
      ? [
          { x: 1, y: 4 }, { x: 2, y: 1 }, { x: 3, y: -2 }, { x: 4, y: -4 },
          { x: 5, y: -3 }, { x: 6, y: -1 }, { x: 7, y: 2 }, { x: 8, y: 5 }
        ]
      : [
          { x: 1, y: 1.5 }, { x: 2, y: -2 }, { x: 3, y: 2.5 }, { x: 4, y: -1 },
          { x: 5, y: 0.8 }, { x: 6, y: -2.2 }, { x: 7, y: 1.8 }, { x: 8, y: -1.4 }
        ];

    const choices = buildChoices(rng, [
      {
        label: curved
          ? "A linear model is NOT appropriate because the residual plot shows a clear U-shaped curve."
          : "A linear model IS appropriate because the residuals scatter randomly in a horizontal band around $0$.",
        latex: null,
        isCorrect: true
      },
      {
        label: curved
          ? "A linear model IS appropriate because the residuals cross the $e = 0$ line twice."
          : "A linear model is NOT appropriate because some residuals are negative.",
        latex: null,
        isCorrect: false,
        misconceptionTag: "residual_sign_flipped",
        feedback: curved ? "A clear curved pattern in residuals means the underlying data is nonlinear." : "Good linear fits always have both positive and negative residuals balanced around $0$."
      },
      {
        label: "A linear model is appropriate only if every residual equals $0$.",
        latex: null,
        isCorrect: false,
        misconceptionTag: "residual_sign_flipped",
        feedback: "Real data has scatter; we look for random noise around $0$, not zero residuals."
      },
      {
        label: "A residual plot cannot be used to evaluate whether a linear model fits.",
        latex: null,
        isCorrect: false,
        misconceptionTag: "correlation_as_causation",
        feedback: "Residual plots are the primary diagnostic for checking linearity."
      }
    ]);

    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      studyTools: ["scientific", "desmos"],
      promptText: `Inspect the residual plot below. What does it indicate about using a linear model for the original data?`,
      visual: {
        type: "algebra-scatter-residual",
        data: { mode: "residual", points: pts, caption: "Residual Plot (e vs. x)" }
      },
      hints: ["Random horizontal scatter around $0$ supports a linear fit; a curved U-shape signals a nonlinear model is needed."],
      steps: [{ annotation: curved ? "The U-shaped curve shows systematic error, so a linear model is inappropriate." : "No pattern appears around $e = 0$, confirming a linear fit is appropriate." }]
    };
  }

  // Correlation vs. Causation
  const scenarios = [
    { a: "daily ice cream sales", b: "sunburn cases", lurking: "hot sunny summer weather" },
    { a: "number of firefighters at a blaze", b: "total property damage", lurking: "the size and severity of the fire" },
    { a: "elementary student shoe size", b: "reading comprehension score", lurking: "the student's age and grade level" }
  ] as const;
  const sc = rng.pick(scenarios);
  const choices = buildChoices(rng, [
    {
      label: `Strong positive correlation exists, but causation is NOT proven — a lurking variable (${sc.lurking}) likely drives both.`,
      latex: null,
      isCorrect: true
    },
    {
      label: `Because $r = 0.91$ is close to $1$, increasing ${sc.a} directly causes ${sc.b} to rise.`,
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: "Even a very strong correlation ($r = 0.91$) from observational data never proves causation."
    },
    {
      label: `There is no association between ${sc.a} and ${sc.b}.`,
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: "$r = 0.91$ indicates a strong positive association; it just does not prove cause and effect."
    },
    {
      label: `Reducing ${sc.a} is guaranteed to reduce ${sc.b}.`,
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: "Changing one correlated variable will not eliminate a third lurking variable."
    }
  ]);

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    studyTools: ["scientific", "desmos"],
    promptText: `An observational study finds a correlation of $r = 0.91$ between ${sc.a} and ${sc.b}. Which conclusion is scientifically valid?`,
    hints: ["Check whether a third lurking variable could explain why both quantities rise together."],
    steps: [{ annotation: `Association ($r = 0.91$) does not prove causation; ${sc.lurking} is a plausible lurking variable.` }]
  };
}

export const U8_U9_GENERATORS: Record<string, SkillGenerator> = {
  "U8.S1": (rng) => genU8S1(rng),
  "U8.S2": (rng) => genU8S2(rng),
  "U8.S3": (rng) => genU8S3(rng),
  "U8.S4": (rng) => genU8S4(rng),
  "U8.S5": (rng, surface) => genU8S5(rng, surface),
  "U9.S1": (rng) => genU9S1(rng),
  "U9.S2": (rng) => genU9S2(rng),
  "U9.S3": (rng, surface) => genU9S3(rng, surface),
  "U9.S4": (rng, surface) => genU9S4(rng, surface),
  "U9.S5": (rng) => genU9S5(rng)
};
