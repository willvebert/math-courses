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
  fmtCoeffVar,
  solveLinear,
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
        { latex: `\\sqrt{${out * out}} \\cdot \\sqrt{${inside}}`, annotation: "Write the square root of a product as a product of square roots." },
        { latex: ansLat, annotation: `Take $\\sqrt{${out * out}} = ${out}$ outside the radical. No perfect square other than 1 divides ${inside}, so this is finished.` }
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
      { latex: `\\sqrt{${outNum * outNum} \\cdot ${inNum} \\cdot x^{${2 * outPow}}${inPow === 1 ? " \\cdot x" : ""}}`, annotation: `Separate perfect-square numeric and variable factors: $${radicandNum} = ${outNum * outNum} \\cdot ${inNum}$${inPow === 1 ? ` and $x^{${exp}} = x^{${2 * outPow}} \\cdot x$` : ""}.` },
      { latex: `\\sqrt{${outNum * outNum}} = ${outNum}, \\quad \\sqrt{x^{${2 * outPow}}} = ${outVarLat}`, annotation: `Take the square root of each perfect-square factor. For $x$, halve the exponent: $${2 * outPow} \\div 2 = ${outPow}$.` },
      { latex: ansLat, annotation: `Write $${outNum}${outVarLat}$ outside, and leave $${inNum}${inVarLat}$ inside.` }
    ]
  };
}

function genU8S2(rng: Rng): RawDraft {
  // Adding & Subtracting Radical Expressions (unlike radicands until simplified; 20% mixed-radicand answers)
  const mixed = rng.int(1, 5) === 1;
  if (!mixed) {
    const base = rng.pick([2, 3, 5, 6, 7]);
    const k1 = rng.pick([3, 4, 5]);
    const k2 = rng.pick([2, 3].filter((v) => v !== k1));
    const c2 = rng.pick([2, 3]);
    const k3 = rng.pick([2, 3].filter((v) => v !== k1));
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
        ...([[k1, ""], [k2, c2], [k3, ""]] as const).map(([k, front], i) => ({ latex: `${front}\\sqrt{${k * k * base}} = ${front}\\sqrt{${k * k} \\cdot ${base}} = ${front === "" ? "" : `${front} \\cdot `}${k}\\sqrt{${base}}`, annotation: `Simplify the ${["first", "second", "third"][i]} radical. ${k * k} is a perfect square.` })),
        { latex: `${k1}\\sqrt{${base}} + ${c2 * k2}\\sqrt{${base}} - ${k3}\\sqrt{${base}}`, annotation: `Now every term is a multiple of $\\sqrt{${base}}$. The middle coefficient is $${c2} \\cdot ${k2} = ${c2 * k2}$.` },
        { latex: ansLat, annotation: `Combine the coefficients of the like radicals: $${k1} + ${c2 * k2} - ${k3} = ${total}$.` }
      ]
    };
  }

  // 20% mixed radicands (e.g. 5sqrt(3) + 2sqrt(2))
  const a1 = rng.pick([2, 3]);
  const a2 = rng.pick([2, 3]);
  const b1 = rng.pick([2, 4]);
  const [like, other] = rng.pick([[3, 2], [3, 2], [2, 3], [5, 2], [5, 3], [2, 5]] as const);
  const sum3 = a1 + a2;
  const exprLat = `\\sqrt{${a1 * a1 * like}} + \\sqrt{${b1 * b1 * other}} + \\sqrt{${a2 * a2 * like}}`;
  const ansLat = `${sum3}\\sqrt{${like}} + ${b1}\\sqrt{${other}}`;
  const ansCanon = `${sum3}*sqrt(${like}) + ${b1}*sqrt(${other})`;
  return {
    answerType: "radical",
    canonical: ansCanon,
    answerLatex: ansLat,
    answerMeta: { requiredForm: "simplified_radical" },
    promptText: `Simplify completely (leave unlike radicals separate):`,
    promptLatex: exprLat,
    hints: ["Simplify each radical first, then combine only terms with the same radicand.",
        `Start with $\\sqrt{${a1 * a1 * like}}$. The largest perfect square that divides ${a1 * a1 * like} is ${a1 * a1}, so this is $${a1}\\sqrt{${like}}$. Do the same for the other two.`],
    steps: [
      { latex: `\\sqrt{${a1 * a1 * like}} = \\sqrt{${a1 * a1} \\cdot ${like}} = ${a1}\\sqrt{${like}}`, annotation: "Pull the perfect square factor out of the first radical." },
      { latex: `\\sqrt{${b1 * b1 * other}} = \\sqrt{${b1 * b1} \\cdot ${other}} = ${b1}\\sqrt{${other}}`, annotation: "Do the same for the second radical." },
      { latex: `\\sqrt{${a2 * a2 * like}} = \\sqrt{${a2 * a2} \\cdot ${like}} = ${a2}\\sqrt{${like}}`, annotation: "Do the same for the third radical." },
      { latex: `${a1}\\sqrt{${like}} + ${b1}\\sqrt{${other}} + ${a2}\\sqrt{${like}}`, annotation: "Write the sum with the simplified radicals." },
      { latex: ansLat, annotation: `Combine the $\\sqrt{${like}}$ terms, $${a1} + ${a2} = ${sum3}$, and keep $\\sqrt{${other}}$ separate.` }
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
      hints: [`Multiply top and bottom by $\\sqrt{${d}}$, then reduce the fraction $\\frac{${num}}{${d}}$.`,
        `The bottom becomes $\\sqrt{${d}} \\cdot \\sqrt{${d}} = ${d}$, and the top becomes $${num}\\sqrt{${d}}$. What is $${num} \\div ${d}$?`],
      steps: [
        { latex: `\\frac{${num}}{\\sqrt{${d}}} \\cdot \\frac{\\sqrt{${d}}}{\\sqrt{${d}}} = \\frac{${num}\\sqrt{${d}}}{${d}}`, annotation: `Multiply by $\\frac{\\sqrt{${d}}}{\\sqrt{${d}}}$ to clear the radical from the denominator. It works because $\\sqrt{${d}} \\cdot \\sqrt{${d}} = ${d}$.` },
        { latex: ansLat, annotation: `Divide to finish: $${num} \\div ${d} = ${mult}$.` }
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
      hints: [`Use $(A + B)(A - B) = A^2 - B^2$, remembering $(\\sqrt{${b}})^2 = ${b}$.`,
        `Here $A$ is $${a}$. Square it, and then subtract $${b}$. No square root is left.`],
      steps: [
        { latex: `${a}^2 - (\\sqrt{${b}})^2`, annotation: `The factors are conjugates, so the middle terms $-${a}\\sqrt{${b}}$ and $+${a}\\sqrt{${b}}$ cancel.` },
        { latex: `${a}^2 - (\\sqrt{${b}})^2 = ${a * a} - ${b}`, annotation: "Square the first term and subtract the square of the radical." },
        { latex: String(ans), annotation: `Subtract: $${a * a} - ${b} = ${ans}$.` }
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
    hints: [`FOIL all four products, simplify $(\\sqrt{${d}})^2 = ${d}$, and combine integers and $\\sqrt{${d}}$ terms separately.`,
        `The four products are $${a} \\cdot ${b}$, $-${a}\\sqrt{${d}}$, $+${b}\\sqrt{${d}}$ and $-${d}$. Combine the two whole numbers, and then combine the two $\\sqrt{${d}}$ terms.`],
    steps: [
      { latex: `${a * b} - ${a}\\sqrt{${d}} + ${b}\\sqrt{${d}} - ${d}`, annotation: `Multiply all four pairs. First, $${a} \\cdot ${b} = ${a * b}$. Last, $(\\sqrt{${d}})^2 = ${d}$, with a minus sign.` },
      { latex: `(${a * b} - ${d}) + (${b} - ${a})\\sqrt{${d}}`, annotation: "Group the integer terms and the like radical terms." },
      { latex: ansLat, annotation: `Combine each group: $${a * b} - ${d} = ${intPart}$ and $${b} - ${a} = ${radCoeff}$.` }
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
        { latex: `\\sqrt{x + ${k}} = ${e} - ${d} = ${e - d}`, annotation: `Subtract ${d} from both sides.` },
        { annotation: `Squaring both sides would give the candidate $${trapVal}$. Test it: $\\sqrt{${trapVal} + ${k}} = \\sqrt{${(e - d) ** 2}} = ${d - e}$, which is not $${e - d}$. So $${trapVal}$ is extraneous.` },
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
          { latex: `0 = x^2 ${fmtCoeffVar(-(x1 + x2), "x")}${fmtTail(x1 * x2)}`, annotation: `Move all terms to one side. Subtract $${fmtCoeffVar(a, "x", true)}$ from both sides${b === 0 ? "" : `, and ${b > 0 ? `subtract $${b}$ from` : `add $${-b}$ to`} both sides`}.` },
          { latex: `${x2 === 0 ? `x(x - ${x1})` : `(x - ${x1})(x ${fmtSigned(-x2)})`} = 0 \\Rightarrow x = ${x1},\\ ${x2}`, annotation: "Factor, and set each factor equal to 0. These are only candidates." },
          { annotation: `Check $${x2}$ in the original equation. The left side is $\\sqrt{${a * x2 + b}} = ${shift - x2}$, but the right side is $${x2} - ${shift} = ${x2 - shift}$. They are not equal, so $${x2}$ is extraneous.` },
          { latex: `x = ${x1}`, annotation: `Check $${x1}$. The left side is $\\sqrt{${a * x1 + b}} = ${x1 - shift}$, and the right side is $${x1} - ${shift} = ${x1 - shift}$. They are equal.` }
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
      { latex: `\\sqrt{${a}x${fmtTail(b)}} = ${rhs + k} - ${k} = ${rhs}`, annotation: `Subtract ${k} from both sides to isolate the radical.` },
      { latex: `${a}x${fmtTail(b)} = ${rhs}^2 = ${rhs * rhs}`, annotation: "Square both sides." },
      ...solveLinear("x", a, b, rhs * rhs),
      { latex: `\\sqrt{${a}(${xSol})${fmtTail(b)}} + ${k} = \\sqrt{${rhs * rhs}} + ${k} = ${rhs + k}`, annotation: `Check $x = ${xSol}$ in the original equation. It works.` }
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
        { latex: `d = \\sqrt{(${x2} - ${paren(x1)})^2 + (${y2} - ${paren(y1)})^2} = \\sqrt{${dx}^2 + ${dy}^2}`, annotation: "Plug both points into the Distance Formula, and subtract." },
        { latex: `d = \\sqrt{${dx * dx} + ${dy * dy}} = \\sqrt{${dSq}}`, annotation: "Square each difference, and add the squares." },
        inside === 1
          ? { latex: `d = ${ansLat}`, annotation: `${dSq} is a perfect square: $${out} \\cdot ${out} = ${dSq}$.` }
          : out === 1
            ? { latex: `d = ${ansLat}`, annotation: `No perfect square other than 1 divides ${dSq}, so this is already simplified.` }
            : { latex: `d = \\sqrt{${out * out} \\cdot ${inside}} = ${ansLat}`, annotation: `Simplify the radical. The largest perfect square factor of ${dSq} is ${out * out}.` }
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
      hints: [r`Average the $x$-coordinates and average the $y$-coordinates: $\left(\frac{x_1+x_2}{2}, \frac{y_1+y_2}{2}\right)$.`,
        `For $x$, find $(${x1} + ${paren(x2)}) \\div 2$. For $y$, find $(${y1} + ${paren(y2)}) \\div 2$.${Math.min(x1, x2, y1, y2) < 0 ? " Keep the negative sign when you add." : ""}`],
      steps: [
        { latex: `\\frac{${x1} + ${paren(x2)}}{2} = \\frac{${x1 + x2}}{2} = ${mx}`, annotation: "Average the two $x$-coordinates." },
        { latex: `\\frac{${y1} + ${paren(y2)}}{2} = \\frac{${y1 + y2}}{2} = ${my}`, annotation: "Average the two $y$-coordinates." },
        { latex: `(${mx}, ${my})`, annotation: "Write the midpoint as an ordered pair." }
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
    noisePhrases: [],
    cluePhrases: [{ text: `Drop height $h = ${h}$ ft`, role: "input to radical formula", mathPiece: `t = \\sqrt{${h}/16}` }],
    varPrompt: "What order of operations computes $\\sqrt{h/16}$?",
    varOptions: [
      { label: "Divide $h$ by 16 first, then take the square root", correct: true },
      { label: "Take $\\sqrt{h}$ and divide by 16", correct: false }
    ],
    concreteCheck: { prompt: "If $h = 64$, what is $\\sqrt{64/16}$?", answer: "2" },
    translationSteps: [{ english: `Substitute $h = ${h}$`, mathLatex: `t = \\sqrt{\\frac{${h}}{16}}` }],
    modelCanonical: rounded.toFixed(2),
    modelLatex: r`t = \sqrt{\frac{h}{16}}`,
    unitLabel: "seconds",
    sanityQuestion: `Since ${h} > 16, should the fall time be greater than 1 second?`,
    sanityAnswer: `Yes. $\\frac{${h}}{16}$ is greater than 1, so its square root is too.`,
    unitTrapCheck: "Round to the nearest hundredth."
  };

  return {
    answerType: "decimal",
    canonical: rounded.toFixed(2),
    answerLatex: rounded.toFixed(2),
    tolerance: 0.02,
    studyTools: ["scientific", "reference-sheet"],
    promptText: `The time $t$ (in seconds) for a dropped object to fall $h$ feet is $t = \\sqrt{\\frac{h}{16}}$. How many seconds does it take an object to fall ${h} feet? Round to the nearest hundredth.`,
    hints: [`Substitute $h = ${h}$, divide by $16$, then take the square root.`,
        `Find $${h} \\div 16$ first. Then take the square root of that number, and round to two decimal places.`],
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
  // One math span per value, so the list can wrap on a phone and the last number is not cut off.
  const dataset = rng.shuffle(sorted).map((v) => `$${v}$`).join(", ");
  const askFence = (rng.int(0, 1) === 1);

  return {
    answerType: Number.isInteger(upperFence) || !askFence ? "integer" : "decimal",
    canonical: askFence ? String(upperFence) : String(iqr),
    answerLatex: askFence ? String(upperFence) : String(iqr),
    studyTools: ["scientific", "reference-sheet"],
    promptText: askFence
      ? `Find the **upper outlier fence** ($Q_3 + 1.5 \\cdot \\text{IQR}$) for the dataset: ${dataset}.`
      : `Find the **interquartile range (IQR)** for the dataset: ${dataset}.`,
    hints: [
      "Sort all 11 values from smallest to largest first.",
      `The median is the 6th value ($${med}$); $Q_1$ is the median of the lower 5 values ($${q1}$) and $Q_3$ is the median of the upper 5 values ($${q3}$).`
    ],
    steps: [
      { latex: `\\begin{gathered}\\text{Sorted:} \\\\ ${sorted.slice(0, 5).join(",\\ ")}, \\\\ ${sorted.slice(5).join(",\\ ")}\\end{gathered}`, annotation: "Order the 11 values from least to greatest." },
      { latex: `\\text{Med} = ${med}`, annotation: "The median is the 6th of the 11 values." },
      { latex: `Q_1 = ${q1},\\quad Q_3 = ${q3}`, annotation: "$Q_1$ is the median of the lower 5 values. $Q_3$ is the median of the upper 5 values." },
      { latex: `\\text{IQR} = ${q3} - ${q1} = ${iqr}`, annotation: "Subtract $Q_1$ from $Q_3$." },
      ...(askFence ? [{ latex: `${q3} + 1.5(${iqr}) = ${upperFence}`, annotation: "Use $Q_3 + 1.5 \\cdot \\text{IQR}$ to find the upper outlier fence." }] : [])
    ]
  };
}

/** Dot-plot settings for 9.2, written to fit "Set A and Set B show …". */
const DOT_PLOT_SETTINGS = [
  "quiz scores from two study groups",
  "minutes two students spent reading each day for a week",
  "daily high temperatures, in °C, in two towns",
  "points two players scored in seven games",
  "ages of the members of two chess teams",
  "minutes two buses were on the road each day for a week",
  "lengths, in centimeters, of fish from two ponds",
  "numbers of customers in two shops during seven hours"
] as const;
/** Distances from the mean. Each row adds to 0, so both sets always share the mean; every tight row stays within 2 and every wide row reaches 4 or more. */
const TIGHT = [[-1, -1, 0, 0, 0, 1, 1], [-1, 0, 0, 0, 0, 0, 1], [-2, -1, 0, 0, 0, 1, 2]] as const;
const WIDE = [[-5, -4, -3, 0, 3, 4, 5], [-5, -5, -2, 0, 2, 5, 5], [-4, -4, -3, 0, 3, 4, 4], [-6, -4, -2, 0, 2, 4, 6]] as const;
const SKEWED_SETTINGS = [
  "A neighborhood's home-price distribution is strongly right-skewed with two multimillion-dollar outliers.",
  "The commute times at an office are strongly right-skewed with two very long commutes as outliers.",
  "The salaries at a company are strongly right-skewed with three executive salaries as outliers.",
  "The scores on an easy quiz are strongly left-skewed with two very low scores as outliers.",
  "The numbers of followers of 50 musicians are strongly right-skewed with two worldwide stars as outliers.",
  "The hospital stays in one month are strongly right-skewed with three stays of over 60 days as outliers.",
  "The ages at a retirement party are strongly left-skewed with two small children as outliers.",
  "The donations to a food bank are strongly right-skewed with one very large gift as an outlier.",
  "The daily rainfall amounts for a desert town are strongly right-skewed with two major storms as outliers.",
  "The finishing times of a fun run are strongly right-skewed with three walkers as outliers.",
  "The repair bills at a garage are strongly right-skewed with two engine replacements as outliers.",
  "The battery lives of a set of phones are strongly left-skewed with two faulty phones as outliers."
] as const;
const SYMMETRIC_SETTINGS = [
  "A set of lab measurements is symmetric and bell-shaped with no outliers.",
  "The heights of 200 adult penguins are symmetric and bell-shaped with no outliers.",
  "The weights of apples from one orchard are symmetric and bell-shaped with no outliers.",
  "The reaction times of 80 drivers are symmetric and bell-shaped with no outliers.",
  "The widths of bolts from one machine are symmetric and bell-shaped with no outliers.",
  "The scores on a reading test are symmetric and bell-shaped with no outliers.",
  "The lengths of leaves from one tree are symmetric and bell-shaped with no outliers.",
  "The amounts of juice in 100 bottles are symmetric and bell-shaped with no outliers.",
  "The body temperatures of 150 healthy adults are symmetric and bell-shaped with no outliers.",
  "The baking times of 60 loaves of bread are symmetric and bell-shaped with no outliers.",
  "The wingspans of 90 butterflies are symmetric and bell-shaped with no outliers.",
  "The weights of cereal boxes from one factory are symmetric and bell-shaped with no outliers."
] as const;

/** "Set A: 5, 4, 3, 0, 3, 4, 5. The distances add to 24." */
function distanceNote(label: string, values: readonly number[], center: number): string {
  const far = values.map((v) => Math.abs(v - center));
  return `The distances in ${label} are ${far.join(", ")}. They add to ${far.reduce((sum, v) => sum + v, 0)}.`;
}

function genU9S2(rng: Rng): RawDraft {
  // Center, Spread & Standard Deviation (symmetric -> mean/SD vs skewed/outlier -> median/IQR; visual paired dot plot SD comparison)
  const isVisualSd = (rng.int(0, 1) === 1);
  if (isVisualSd) {
    const center = rng.int(12, 20);
    // One in six keeps the original wording and dots.
    const original = rng.int(1, 6) === 1;
    const tight = (original ? TIGHT[0] : rng.pick(TIGHT)).map((d) => center + d);
    const wide = (original ? WIDE[0] : rng.pick(WIDE)).map((d) => center + d);
    const setting = original ? "Both datasets shown have" : `Set A and Set B show ${rng.pick(DOT_PLOT_SETTINGS)}. Both sets have`;
    const aIsWider = (rng.int(0, 1) === 1);
    const seriesA = aIsWider ? wide : tight;
    const seriesB = aIsWider ? tight : wide;
    const widerLabel = aIsWider ? "Set A" : "Set B";
    const tighterLabel = aIsWider ? "Set B" : "Set A";

    const choices = buildChoices(rng, [
      { label: `${widerLabel} has the larger standard deviation because its values are spread farther from the mean ($${center}$).`, latex: null, isCorrect: true },
      { label: `${tighterLabel} has the larger standard deviation because more dots are stacked at the center.`, latex: null, isCorrect: false, misconceptionTag: "sd_not_spread", feedback: "Tightly clustered dots near the mean have a SMALLER standard deviation, not larger." },
      { label: "Both sets have the same standard deviation because both have the same mean and the same number of points.", latex: null, isCorrect: false, misconceptionTag: "sd_not_spread", feedback: "Standard deviation measures SPREAD around the mean, not the mean itself." },
      { label: "Standard deviation cannot be compared without computing the median first.", latex: null, isCorrect: false, misconceptionTag: "sd_not_spread", feedback: "Visual distance of points from the mean directly shows which set has greater standard deviation." }
    ]);

    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      studyTools: ["scientific"],
      promptText: `${setting} the same mean ($${center}$). Which statement about their standard deviations is true?`,
      visual: { type: "algebra-dot-plot", data: { seriesA, seriesB, labelA: "Set A", labelB: "Set B" } },
      hints: ["Standard deviation measures the typical distance of data points from the mean.",
        `Both means are $${center}$. In which set do the dots sit farther from $${center}$?`],
      steps: [
        { annotation: `Find how far each dot is from the mean, $${center}$. ${distanceNote("Set A", seriesA, center)}` },
        { annotation: distanceNote("Set B", seriesB, center) },
        { annotation: `${widerLabel} has points much farther from $${center}$, giving it the larger standard deviation. The mean and the number of dots are the same in both sets, so only the distances matter.` }
      ]
    };
  }

  const skewed = (rng.int(0, 1) === 1);
  const setting = rng.pick(skewed ? SKEWED_SETTINGS : SYMMETRIC_SETTINGS);
  // The same four plain choices every time: neither the length nor the list hints at the answer.
  const choices = buildChoices(rng, [
    { label: "Mean and standard deviation", latex: null, isCorrect: !skewed, misconceptionTag: "center_spread_mismatch", feedback: "Outliers and strong skew pull the mean and inflate the standard deviation." },
    { label: "Median and IQR", latex: null, isCorrect: skewed, misconceptionTag: "center_spread_mismatch", feedback: "The median and IQR are safe choices when there is skew. With a symmetric shape and no outliers, the standard pair uses every value." },
    { label: "Mean and IQR", latex: null, isCorrect: false, misconceptionTag: "center_spread_mismatch", feedback: "These two do not go together. The IQR is built from quartiles, so its partner is the median." },
    { label: "Median and standard deviation", latex: null, isCorrect: false, misconceptionTag: "center_spread_mismatch", feedback: "These two do not go together. Standard deviation measures distance from the mean, so its partner is the mean." }
  ]);

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    studyTools: ["scientific"],
    promptText: `${setting} Which pair best summarizes ${/ is /.test(setting) ? "its" : "their"} center and spread?`,
    hints: ["Symmetric with no outliers $\\to$ Mean & SD; skewed or outliers $\\to$ Median & IQR.",
        "Read the description again. Is the shape even on both sides, or does it stretch out one way? Does it mention an outlier?"],
    steps: skewed
      ? [
          { annotation: `Look at the shape. This one is strongly ${setting.includes("left") ? "left" : "right"}-skewed, and it has ${setting.includes("an outlier") ? "an outlier" : "outliers"}.` },
          { annotation: `Extreme values pull the mean toward them and make the standard deviation larger. Here the mean would be too ${setting.includes("left") ? "low" : "high"} to describe a typical value.` },
          { annotation: "Median and IQR. They resist skew and extreme outliers." }
        ]
      : [
          { annotation: "Look at the shape. This one is symmetric and bell-shaped, and it has no outliers." },
          { annotation: "With no extreme values, nothing pulls the mean away from the center, so the mean describes a typical value well." },
          { annotation: "Mean and standard deviation. They use every value, which is ideal for a symmetric shape with no outliers." }
        ]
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
      { text: askRowCond ? "given the student rode the Bus" : "given the student arrived On Time", role: "restricts denominator to one row/column", mathPiece: "" },
      { text: "Bus AND On Time cell", role: "numerator", mathPiece: "" }
    ],
    varPrompt: "Which total belongs in the denominator?",
    varOptions: [
      { label: askRowCond ? `Bus row total (${r1})` : `On Time column total (${c1})`, correct: true },
      { label: `Grand total (${total})`, correct: false },
      { label: askRowCond ? `On Time column total (${c1})` : `Bus row total (${r1})`, correct: false }
    ],
    concreteCheck: { prompt: `How many students are in the "${askRowCond ? "Bus" : "On Time"}" group?`, answer: String(den) },
    translationSteps: [{ english: "Intersection count divided by condition total", mathLatex: `\\frac{\\text{Bus and On Time}}{\\text{${askRowCond ? "Bus" : "On Time"} total}}` }],
    modelCanonical: ansCanon,
    modelLatex: r`\frac{\text{count in both}}{\text{condition total}}`,
    unitLabel: "",
    sanityQuestion: "Is a conditional probability always between 0 and 1?",
    sanityAnswer: "Yes. The part counted is never larger than its group.",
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
      { latex: `\\text{Condition total} = ${a} + ${askRowCond ? b : c} = ${den}`, annotation: askRowCond ? `The given condition is Bus, so restrict to the Bus row. Add its two counts.` : `The given condition is On Time, so restrict to the On Time column. Add its two counts.` },
      { latex: `\\frac{${num}}{${den}}`, annotation: `${num} of those ${den} students are in the Bus-and-On-Time cell. Divide that count by the condition total.` },
      num === rn
        ? { latex: ansLat, annotation: `The fraction is already reduced, because ${num} and ${den} have no common factor greater than 1.` }
        : { latex: `\\frac{${num} \\div ${num / rn}}{${den} \\div ${num / rn}} = ${ansLat}`, annotation: `Reduce. Divide the top and bottom by their greatest common factor, ${num / rn}.` }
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
      { text: `Line of best fit $${lineLat}$`, role: "predicted $\\hat{y}$", mathPiece: lineLat }
    ],
    varPrompt: "Which subtraction order defines a residual?",
    varOptions: [
      { label: "Actual minus Predicted ($y - \\hat{y}$)", correct: true },
      { label: "Predicted minus Actual ($\\hat{y} - y$)", correct: false }
    ],
    concreteCheck: { prompt: "What is the predicted value $\\hat{y}$ at $x = 1$?", answer: `$${m}(1) + ${b} = ${m + b}$` },
    translationSteps: [{ english: "Subtract predicted from actual", mathLatex: `e = ${yActual} - \\hat{y}` }],
    modelCanonical: String(resid),
    modelLatex: r`e = y - \hat{y}`,
    unitLabel: "",
    sanityQuestion: "Look at the graph. Is the actual point above or below the line, and does the sign of your residual match?",
    sanityAnswer: "A point above the line has a positive residual. A point below the line has a negative residual.",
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

/** Studies where a third variable drives both quantities. Each story is a different question, not only a different r. */
const STUDIES: ReadonlyArray<{ a: string; b: string; lurking: string; r: number }> = [
  { a: "daily ice cream sales", b: "sunburn cases", lurking: "hot sunny summer weather", r: 0.91 },
  { a: "number of firefighters at a blaze", b: "total property damage", lurking: "the size and severity of the fire", r: 0.91 },
  { a: "elementary student shoe size", b: "reading comprehension score", lurking: "the student's age and grade level", r: 0.91 },
  { a: "the number of lifeguards on duty", b: "the number of swimmers rescued", lurking: "how crowded the beach is", r: 0.88 },
  { a: "daily hot chocolate sales", b: "furnace repair calls", lurking: "cold winter weather", r: 0.86 },
  { a: "daily umbrella sales", b: "minor traffic accidents", lurking: "rainy weather", r: 0.84 },
  { a: "the number of libraries in a city", b: "the number of car accidents", lurking: "the city's population", r: 0.93 },
  { a: "daily visits to swimming pools", b: "household electricity use", lurking: "summer heat", r: 0.87 },
  { a: "a child's height", b: "the size of the child's vocabulary", lurking: "the child's age", r: 0.92 },
  { a: "monthly sunglasses sales", b: "monthly lawn mower sales", lurking: "sunny spring and summer weather", r: 0.85 },
  { a: "weekly snow shovel sales", b: "injuries from slipping", lurking: "snowy and icy weather", r: 0.89 },
  { a: "the number of cars a family owns", b: "the family's vacation spending", lurking: "the family's income", r: 0.83 },
  { a: "the number of dentists in a city", b: "the number of pet stores in the city", lurking: "the city's population", r: 0.94 },
  { a: "daily bottled water sales", b: "daily visitors to outdoor parks", lurking: "warm, dry weather", r: 0.86 },
  { a: "the trunk width of a tree", b: "the number of bird nests in the tree", lurking: "the age of the tree", r: 0.82 },
  { a: "the number of security guards at a concert", b: "the number of lost items reported", lurking: "the size of the crowd", r: 0.9 },
  { a: "weekly soup sales", b: "weekly flu cases", lurking: "the cold winter season", r: 0.88 },
  { a: "the number of teachers at a school", b: "the number of jackets left behind", lurking: "the number of students at the school", r: 0.87 },
  { a: "weekly pumpkin sales", b: "weekly sweater sales", lurking: "the arrival of fall", r: 0.85 },
  { a: "the number of delivery trucks on the road", b: "the number of packages returned", lurking: "the holiday shopping season", r: 0.92 },
  { a: "the number of teeth a toddler has", b: "the number of words the toddler knows", lurking: "the toddler's age", r: 0.95 },
  { a: "weekly frozen juice bar sales", b: "mosquito bites reported", lurking: "warm summer weather", r: 0.84 },
  { a: "weekly airport taxi rides", b: "weekly hotel bookings", lurking: "the number of tourists visiting", r: 0.93 },
  { a: "daily kite sales", b: "the number of fallen tree branches", lurking: "windy weather", r: 0.81 },
  { a: "weekly electric fan sales", b: "the number of grass fires", lurking: "hot, dry weather", r: 0.86 },
  { a: "weekly marshmallow sales", b: "weekly tent rentals", lurking: "the summer camping season", r: 0.89 }
];

/** What a line was fitted to. None of these tells the student whether the residuals will curve. */
const FITTED: ReadonlyArray<readonly [x: string, y: string]> = [
  ["hours of sunlight", "plant height"], ["years of experience", "hourly pay"], ["practice time", "typing speed"],
  ["engine size", "fuel use"], ["fertilizer used", "tomato harvest"], ["outside temperature", "cooling costs"],
  ["package weight", "shipping cost"], ["age of a laptop", "battery life"], ["advertising spending", "ticket sales"],
  ["floor area", "house price"], ["hours of sleep", "reaction time"], ["water depth", "water pressure"],
  ["trail length", "hiking time"], ["number of toppings", "baking time"], ["training weeks", "race time"],
  ["study time", "quiz score"], ["tree age", "trunk width"], ["number of guests", "food cost"],
  ["wind speed", "power from a turbine"], ["altitude", "air temperature"], ["car age", "resale value"],
  ["screen size", "screen price"]
];

const FIRST_CURVED = [4, 1, -2, -4, -3, -1, 2, 5];
const FIRST_RANDOM = [1.5, -2, 2.5, -1, 0.8, -2.2, 1.8, -1.4];

/** How much of the residuals' spread a parabola explains, from 0 (none) to 1 (all). */
function curveStrength(e: readonly number[]): number {
  const bend = e.map((_, i) => (i - 3.5) ** 2 - 5.25);
  const dot = (a: readonly number[], b: readonly number[]) => a.reduce((sum, v, i) => sum + v * b[i]!, 0);
  const mean = e.reduce((sum, v) => sum + v, 0) / e.length;
  const spread = e.reduce((sum, v) => sum + (v - mean) ** 2, 0);
  return dot(e, bend) ** 2 / (dot(bend, bend) * spread);
}

/** Subtracts the best-fit line, as real residuals must, and rounds to tenths. */
function asResiduals(raw: readonly number[]): number[] {
  const mean = raw.reduce((sum, v) => sum + v, 0) / raw.length;
  const slope = raw.reduce((sum, v, i) => sum + (i - 3.5) * v, 0) / 42;
  return raw.map((v, i) => Math.round((v - mean - slope * (i - 3.5)) * 10) / 10 + 0);
}

const signChanges = (e: readonly number[]) => e.slice(1).filter((v, i) => v * e[i]! < 0).length;

/** Eight residuals that either clearly curve (a U-shape or an arch) or clearly have no pattern. */
function residualPlot(rng: Rng): { curved: boolean; shape: string; points: Array<{ x: number; y: number }>; about: string } {
  const curved = rng.int(0, 1) === 1;
  const plot = (e: readonly number[], shape: string, about: string) => ({ curved, shape, points: e.map((y, i) => ({ x: i + 1, y })), about });
  if (rng.int(1, 12) === 1) return plot(curved ? FIRST_CURVED : FIRST_RANDOM, "U-shaped", "");
  const [x, y] = rng.pick(FITTED);
  const about = `A line was fitted to predict ${y} from ${x}. `;
  const arch = curved && rng.int(0, 1) === 1;
  for (let attempt = 0; attempt < 100; attempt++) {
    const noise = Array.from({ length: 8 }, () => rng.int(-30, 30) / 10);
    const size = rng.int(3, 6) / 10;
    const e = asResiduals(curved ? noise.map((n, i) => (arch ? -1 : 1) * size * (i - 3.5) ** 2 + n / 5) : noise);
    if (e.some((v) => v === 0)) continue;
    const positive = e.filter((v) => v > 0).length;
    const clear = curved ? curveStrength(e) > 0.9 && signChanges(e) === 2 : curveStrength(e) < 0.1 && signChanges(e) >= 4 && positive >= 3 && positive <= 5 && Math.max(...e.map(Math.abs)) >= 1.5;
    if (clear) return plot(e, arch ? "arch-shaped" : "U-shaped", about);
  }
  return plot(curved ? FIRST_CURVED : FIRST_RANDOM, "U-shaped", about);
}

function genU9S5(rng: Rng): RawDraft {
  // Residual Plots & Correlation vs. Causation (random band vs curved residual plot; reject lurking-variable causation)
  const isResidualPlot = (rng.int(0, 1) === 1);
  if (isResidualPlot) {
    const { curved, shape, points: pts, about } = residualPlot(rng);

    const choices = buildChoices(rng, [
      {
        label: curved
          ? `A linear model is NOT appropriate because the residual plot shows a clear ${shape} curve.`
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
      promptText: `${about}Inspect the residual plot below. What does it indicate about using a linear model for the original data?`,
      visual: {
        type: "algebra-scatter-residual",
        data: { mode: "residual", points: pts, caption: "Residual Plot (e vs. x)" }
      },
      hints: ["Random horizontal scatter around $0$ supports a linear fit; a curved U-shape or arch signals a nonlinear model is needed.",
        "Follow the dots from left to right. Do they jump above and below $0$ in no order, or do they bend in one smooth shape?"],
      steps: [
        { annotation: `Read the residuals from left to right: ${pts.map((p) => `$${p.y}$`).join(", ")}.` },
        { annotation: curved ? `Look for a pattern. The signs come in long runs: ${pts[0]!.y > 0 ? "positive, then negative, then positive" : "negative, then positive, then negative"} again. The points follow a ${shape} curve.` : `Look for a pattern. The sign changes ${signChanges(pts.map((p) => p.y))} times between neighboring points, and the points do not follow a curve.` },
        { annotation: curved ? `The ${shape} curve shows systematic error, so a linear model is inappropriate.` : "No pattern appears around $e = 0$, confirming a linear fit is appropriate." }
      ]
    };
  }

  // Correlation vs. Causation
  const sc = rng.pick(STUDIES);
  const choices = buildChoices(rng, [
    {
      label: `Strong positive correlation exists, but causation is NOT proven — a lurking variable (${sc.lurking}) likely drives both.`,
      latex: null,
      isCorrect: true
    },
    {
      label: `Because $r = ${sc.r}$ is close to $1$, increasing ${sc.a} directly causes ${sc.b} to rise.`,
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: `Even a very strong correlation ($r = ${sc.r}$) from observational data never proves causation.`
    },
    {
      label: `There is no association between ${sc.a} and ${sc.b}.`,
      latex: null,
      isCorrect: false,
      misconceptionTag: "correlation_as_causation",
      feedback: `$r = ${sc.r}$ indicates a strong positive association; it just does not prove cause and effect.`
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
    promptText: `An observational study finds a correlation of $r = ${sc.r}$ between ${sc.a} and ${sc.b}. Which conclusion is scientifically valid?`,
    hints: ["Check whether a third lurking variable could explain why both quantities rise together.",
        `What else could change both ${sc.a} and ${sc.b} at the same time? Did anyone control either one, or did they only watch?`],
    steps: [
      { annotation: `Read the correlation. $r = ${sc.r}$ is positive and close to 1, so ${sc.a} and ${sc.b} tend to rise together.` },
      { annotation: "Check the kind of study. It is observational. Nobody controlled either quantity, so the study cannot show that one causes the other." },
      { annotation: `Association ($r = ${sc.r}$) does not prove causation; ${sc.lurking} is a plausible lurking variable. It could affect both quantities.` }
    ]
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
