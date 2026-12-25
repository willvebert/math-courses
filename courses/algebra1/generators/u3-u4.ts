/**
 * Algebra 1 Domain B generators:
 * - Unit 3 (`U3.S1`–`U3.S6`): Functions, Graphs & Sequences
 * - Unit 4 (`U4.S1`–`U4.S5`): Exponential Functions & Rational Exponents
 */
import type { Surface, WordScaffold } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import {
  fmtLead,
  fmtSubstituted,
  fmtTail,
  paren,
  buildChoices,
  fmtCoeffVar,
  fmtLinearLatex,
  fmtQuadLatex,
  fmtSigned,
  fracCanon,
  fracLatex,
  pickInt,
  reduceFrac,
  sampleCurve,
  fracWork,
  solveLinear,
  wrapNeg,
  type RawDraft,
  type SkillGenerator
} from "./helpers.ts";

const r = String.raw;

// ---------- UNIT 3: Functions, Graphs & Sequences ----------

function genU3S1(rng: Rng): RawDraft {
  // Contrast f(a) (evaluate) vs f(x) = a (solve for input) with negative inputs and quadratic/linear f(x)
  const mode = rng.int(0, 2);
  if (mode === 0) {
    // Evaluate quadratic with negative input
    const a = rng.pick([1, 2, -1, -2]);
    const b = pickInt(rng, -5, 5, [0]);
    const c = pickInt(rng, -6, 6, [0]);
    const xVal = -rng.int(2, 5);
    const ans = a * xVal * xVal + b * xVal + c;
    const fLat = fmtQuadLatex(a, b, c);
    return {
      answerType: "integer",
      canonical: String(ans),
      answerLatex: String(ans),
      promptText: `Given $f(x) = ${fLat}$, evaluate $f(${xVal})$.`,
      hints: [
        `Replace every $x$ with $(${xVal})$ inside parentheses.`,
        `Remember: $(${xVal})^2 = ${xVal * xVal}$ is positive.`
      ],
      steps: [
        { latex: `f(${xVal}) = ${a === 1 ? "" : a === -1 ? "-" : a}(${xVal})^2 ${b >= 0 ? "+" : "-"} ${fmtLead(Math.abs(b))}(${xVal}) ${fmtSigned(c)}`, annotation: `Substitute $x = ${xVal}$ with parentheses.` },
        { latex: `(${xVal})^2 = (${xVal})(${xVal}) = ${xVal * xVal}`, annotation: "Square first. A negative times a negative is positive." },
        { latex: `f(${xVal}) = ${a * xVal * xVal} ${fmtSigned(b * xVal)} ${fmtSigned(c)}`, annotation: `Then multiply. ${Math.abs(a) === 1 ? "" : `$${a} \\cdot ${xVal * xVal} = ${a * xVal * xVal}$ and `}$${b} \\cdot (${xVal}) = ${b * xVal}$.` },
        { latex: `f(${xVal}) = ${a * xVal * xVal + b * xVal} ${fmtSigned(c)} = ${ans}`, annotation: "Combine from left to right." }
      ],
      misconceptions: [
        { tag: "function_input_vs_output", match: String(-a * xVal * xVal + b * xVal + c), feedback: `Wrap negative inputs in parentheses: $(${xVal})^2 = ${xVal * xVal}$, not $-${xVal * xVal}$.` }
      ]
    };
  }
  if (mode === 1) {
    // Solve f(x) = target for x (contrasting f(a) vs f(x) = a)
    const m = rng.pick([-4, -3, -2, 2, 3, 4]);
    const xSol = pickInt(rng, -6, 6, [0]);
    const b = pickInt(rng, -8, 8, [0]);
    const target = m * xSol + b;
    const fLat = fmtLinearLatex(m, 1, b);
    const trapEval = m * target + b;
    return {
      answerType: "integer",
      canonical: String(xSol),
      answerLatex: String(xSol),
      promptText: `Let $f(x) = ${fLat}$. Find the value of $x$ such that $f(x) = ${target}$.`,
      hints: [
        `$f(x) = ${target}$ gives the OUTPUT — set $${fLat} = ${target}$ and solve for $x$.`,
        `Do not plug $${target}$ in for $x$.`
      ],
      steps: [
        { latex: `${fLat} = ${target}`, annotation: `$${target}$ is an output, so set the expression equal to $${target}$.` },
        ...solveLinear("x", m, b, target),
        { latex: `f(${xSol}) = ${m}(${xSol}) ${fmtSigned(b)} = ${target}`, annotation: `Check: the input $${xSol}$ gives the output $${target}$.` }
      ],
      misconceptions: [
        { tag: "function_input_vs_output", match: String(trapEval), feedback: `$f(x) = ${target}$ gives the output, not the input! Set $${fLat} = ${target}$ and solve for $x$.` }
      ]
    };
  }

  // f(x + c) linear substitution
  const m = rng.pick([-3, -2, 2, 3, 4]);
  const b = pickInt(rng, -6, 6, [0]);
  const h = pickInt(rng, -4, 4, [0]);
  const newB = m * h + b;
  const fLat = fmtLinearLatex(m, 1, b);
  const ansLat = fmtLinearLatex(m, 1, newB);
  return {
    answerType: "expression",
    canonical: ansLat,
    answerLatex: ansLat,
    variables: ["x"],
    promptText: `Given $f(x) = ${fLat}$, simplify the expression $f(x ${fmtSigned(h)})$.`,
    hints: [`Replace $x$ with $(x ${fmtSigned(h)})$ and distribute $${m}$.`,
        `Multiply $${m}$ by $x$, and multiply $${m}$ by $${h}$. The second product is a plain number, so combine it with $${b}$.`],
    steps: [
      { latex: `f(x ${fmtSigned(h)}) = ${m}(x ${fmtSigned(h)}) ${fmtSigned(b)}`, annotation: `Substitute $(x ${fmtSigned(h)})$ everywhere $x$ appears.` },
      { latex: `${m}x ${fmtSigned(m * h)} ${fmtSigned(b)}`, annotation: `Distribute $${m}$: $${m} \\cdot ${paren(h)} = ${m * h}$.` },
      { latex: `${m}x ${fmtSigned(m * h)} ${fmtSigned(b)} = ${ansLat}`, annotation: `Combine the constants: $${m * h} ${fmtSigned(b)} = ${newB}$.` }
    ],
    misconceptions: [
      { tag: "function_input_vs_output", match: `${m}x ${fmtSigned(b + h)}`, feedback: `Multiply $${m}$ by BOTH $x$ and $${h}$: $f(x ${fmtSigned(h)}) \\neq f(x) ${fmtSigned(h)}$.` }
    ]
  };
}

function genU3S2(rng: Rng, surface: Surface): RawDraft {
  // Domain & Range (Inequality & Interval Notation). Study: interval free-response; Drill: choice.
  const askDomain = (rng.int(0, 1) === 1);
  const x1 = rng.int(-6, -1);
  const x2 = rng.int(1, 6);
  const y1 = rng.int(-5, 0);
  const y2 = rng.int(2, 6);
  const leftOpen = (rng.int(0, 1) === 1);
  const rightOpen = !leftOpen; // mix open/closed endpoints
  const lo = askDomain ? x1 : y1;
  const hi = askDomain ? x2 : y2;
  const loBr = leftOpen ? "(" : "[";
  const hiBr = rightOpen ? ")" : "]";
  const ivCanon = `${loBr}${lo}, ${hi}${hiBr}`;
  const ivLatex = `${loBr}${lo}, ${hi}${hiBr}`;

  const visual = {
    type: "coord-plane" as const,
    xRange: [-7, 7] as [number, number],
    yRange: [-7, 7] as [number, number],
    gridStep: 1,
    points: [
      { x: x1, y: y1, open: leftOpen },
      { x: x2, y: y2, open: rightOpen }
    ],
    curves: [{ points: [{ x: x1, y: y1 }, { x: x2, y: y2 }], tone: "primary" as const, dashed: false }],
    regions: []
  };

  if (surface === "drill") {
    const otherLo = askDomain ? y1 : x1;
    const otherHi = askDomain ? y2 : x2;
    const flippedBr = `${leftOpen ? "[" : "("}${lo}, ${hi}${rightOpen ? "]" : ")"}`;
    const bothClosed = `[${lo}, ${hi}]`;
    const swappedAxis = `${loBr}${otherLo}, ${otherHi}${hiBr}`;
    const fallbackDist = `(${lo}, ${hi})`;

    const choices = buildChoices(rng, [
      { label: ivLatex, latex: ivLatex, isCorrect: true },
      { label: flippedBr, latex: flippedBr, isCorrect: false, misconceptionTag: "inequality_flip_missed", feedback: "An open circle uses parentheses `(` or `)`; a filled dot uses brackets `[` or `]`." },
      { label: swappedAxis, latex: swappedAxis, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: askDomain ? "Domain reads left-to-right along the $x$-axis, not the $y$-axis." : "Range reads bottom-to-top along the $y$-axis, not the $x$-axis." },
      { label: bothClosed !== ivLatex ? bothClosed : fallbackDist, latex: bothClosed !== ivLatex ? bothClosed : fallbackDist, isCorrect: false, misconceptionTag: "inequality_flip_missed", feedback: "Check whether each endpoint dot is solid (included) or open (excluded)." }
    ]);
    return {
      answerType: "choice",
      canonical: choices.find((c) => c.isCorrect)!.id,
      choices,
      promptText: `A function segment connects ${leftOpen ? "an open" : "a closed"} endpoint at $(${x1}, ${y1})$ to ${rightOpen ? "an open" : "a closed"} endpoint at $(${x2}, ${y2})$. What is its **${askDomain ? "domain" : "range"}** in interval notation?`,
      visual,
      hints: [
        askDomain ? "Project the graph straight down onto the $x$-axis." : "Project the graph horizontally onto the $y$-axis.",
        "Write the smallest value first and the largest value second. Use a bracket for an endpoint that is closed (included) and a parenthesis for one that is open (not included)."
      ],
      steps: [
        { latex: `${lo} ${leftOpen ? "<" : "\\le"} ${askDomain ? "x" : "y"} ${rightOpen ? "<" : "\\le"} ${hi}`, annotation: `The ${askDomain ? "domain is the set of $x$-values" : "range is the set of $y$-values"}. Read from smallest to largest ${askDomain ? "$x$-value" : "$y$-value"}: from $${lo}$ to $${hi}$.` },
        { annotation: `The endpoint at $${lo}$ is ${leftOpen ? "open, so it is not included and takes a parenthesis" : "closed, so it is included and takes a bracket"}. The endpoint at $${hi}$ is ${rightOpen ? "open, so it is not included and takes a parenthesis" : "closed, so it is included and takes a bracket"}.` },
        { latex: ivLatex, annotation: "Write the two numbers in interval notation." }
      ]
    };
  }

  return {
    answerType: "interval",
    canonical: ivCanon,
    answerLatex: ivLatex,
    promptText: `Write the **${askDomain ? "domain" : "range"}** of the graphed segment from $(${x1}, ${y1})$ (${leftOpen ? "open" : "closed"} dot) to $(${x2}, ${y2})$ (${rightOpen ? "open" : "closed"} dot) in interval notation:`,
    visual,
    hints: [
      askDomain ? "Domain is the set of all $x$-values from left to right." : "Range is the set of all $y$-values from bottom to top.",
      "Use `[` or `]` for solid dots and `(` or `)` for open circles."
    ],
    steps: [
      { latex: `${lo} ${leftOpen ? "<" : "\\le"} ${askDomain ? "x" : "y"} ${rightOpen ? "<" : "\\le"} ${hi}`, annotation: `Identify the ${askDomain ? "left-to-right $x$" : "bottom-to-top $y$"} span.` },
      { latex: ivLatex, annotation: "Translate endpoints into interval notation." }
    ]
  };
}

function genU3S3(rng: Rng): RawDraft {
  // Key Features of Graphs: increasing/decreasing intervals (in x-values, NEVER y-values), max/min, intercepts
  const h = pickInt(rng, -3, 3, [0]);
  const k = pickInt(rng, 2, 6, [0]);
  const openDown = (rng.int(0, 1) === 1);
  const a = openDown ? -1 : 1;
  const f = (x: number) => a * (x - h) * (x - h) + k * (openDown ? 1 : -1);
  const vertexY = f(h);
  const askInc = (rng.int(0, 1) === 1);
  // If openDown (mountain): increasing on (-inf, h), decreasing on (h, inf).
  // If openUp (valley): decreasing on (-inf, h), increasing on (h, inf).
  const isLeft = openDown ? askInc : !askInc;
  const correctIv = isLeft ? `(-\\infty, ${h})` : `(${h}, \\infty)`;
  const wrongSide = isLeft ? `(${h}, \\infty)` : `(-\\infty, ${h})`;
  const yTrap1 = `(-\\infty, ${vertexY})`;
  const yTrap2 = `(${vertexY}, \\infty)`;

  const pts = sampleCurve(f, -6, 6, 49, [-7, 7]);
  const choices = buildChoices(rng, [
    { label: `$${correctIv}$`, latex: correctIv, isCorrect: true },
    { label: `$${wrongSide}$`, latex: wrongSide, isCorrect: false, misconceptionTag: "sign_flip_point_slope", feedback: `Read left to right: the graph goes ${askInc ? "up" : "down"} on $${correctIv}$.` },
    { label: `$${yTrap1}$`, latex: yTrap1, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: `Increasing/decreasing intervals ALWAYS use $x$-values (turning point $x = ${h}$), never $y$-values ($y = ${vertexY}$).` },
    { label: `$${yTrap2}$`, latex: yTrap2, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: `Do not use the vertex $y$-value ($${vertexY}$) as an interval endpoint — use $x = ${h}$.` }
  ]);

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    promptText: `The parabola shown has its vertex at $(${h}, ${vertexY})$. On which interval of $x$-values is the function **${askInc ? "increasing" : "decreasing"}**?`,
    visual: {
      type: "coord-plane",
      xRange: [-6, 6],
      yRange: [-7, 7],
      gridStep: 1,
      points: [{ x: h, y: vertexY, label: `(${h}, ${vertexY})` }],
      curves: [{ points: pts, tone: "primary", dashed: false }],
      regions: []
    },
    hints: [
      "Trace the curve from LEFT to RIGHT to see where $y$ rises or falls.",
      `Report the interval using $x$-values around the vertex $x = ${h}$ (never $y$-values).`
    ],
    steps: [
      { latex: `\\text{Vertex} = (${h}, ${vertexY})`, annotation: `Locate the turning point at $x = ${h}$.` },
      { latex: correctIv, annotation: `Moving left to right, $y$ ${askInc ? "increases" : "decreases"} on $${correctIv}$.` }
    ]
  };
}

function genU3S4(rng: Rng, surface: Surface): RawDraft {
  // Average Rate of Change over an interval: (f(b)-f(a))/(b-a) with Delta x != 1 (anti-triviality!)
  const a = pickInt(rng, -3, 2, []);
  const dx = rng.pick([2, 3, 4]); // strictly != 1
  const b = a + dx;
  const lead = rng.pick([1, -1, 2]);
  const c = pickInt(rng, -4, 5, [0]);
  const f = (x: number) => lead * x * x + c;
  const fa = f(a);
  const fb = f(b);
  const [rNum, rDen] = reduceFrac(fb - fa, b - a);
  const ansCanon = fracCanon(rNum, rDen);
  const ansLat = fracLatex(rNum, rDen);
  const isInt = rDen === 1;
  const fLat = fmtQuadLatex(lead, 0, c);

  const scaffold: WordScaffold = {
    targetPrompt: `Compute the average rate of change of $f(x) = ${fLat}$ on $[${a}, ${b}]$.`,
    targetQuantity: "average rate of change",
    targetUnits: "units of $y$ per unit of $x$",
    noisePhrases: [],
    cluePhrases: [
      { text: `Interval $[${a}, ${b}]$`, role: "endpoints $a$ and $b$", mathPiece: `b - a = ${dx}` },
      { text: `$f(x) = ${fLat}$`, role: "function rule", mathPiece: `f(${a})=${fa}, f(${b})=${fb}` }
    ],
    varPrompt: "Which formula gives the average rate of change on $[a, b]$?",
    varOptions: [
      { label: r`$\frac{f(b) - f(a)}{b - a}$`, correct: true },
      { label: r`$f(b) - f(a)$`, correct: false },
      { label: r`$\frac{b - a}{f(b) - f(a)}$`, correct: false }
    ],
    concreteCheck: { prompt: `What is the run $b - a$ for $[${a}, ${b}]$?`, answer: String(dx) },
    translationSteps: [{ english: "Change in output divided by change in input", mathLatex: `\\frac{f(${b}) - f(${a})}{${b} - ${paren(a)}}` }],
    modelCanonical: ansCanon,
    modelLatex: r`\frac{f(b) - f(a)}{b - a}`,
    unitLabel: "",
    sanityQuestion: `Did you divide by $\\Delta x = ${dx}$ instead of $1$?`,
    sanityAnswer: `Yes, $\\Delta x = ${b} - ${paren(a)} = ${dx}$.`,
    unitTrapCheck: "Check the sign of $f(b) - f(a)$."
  };

  const useTable = (rng.int(0, 1) === 1);
  const visual = useTable
    ? {
        type: "table" as const,
        caption: `Selected values of $f(x)$`,
        headers: ["$x$", "$f(x)$"],
        rows: [
          [String(a), String(fa)],
          [String(a + 1), String(f(a + 1))],
          [String(b), String(fb)]
        ]
      }
    : null;

  return {
    answerType: isInt ? "integer" : "fraction",
    canonical: ansCanon,
    answerLatex: ansLat,
    ...(isInt ? {} : { answerMeta: { requiredForm: "simplified_fraction" } }),
    promptText: useTable
      ? `Use the table to find the average rate of change of $f(x)$ over the interval $[${a}, ${b}]$.`
      : `Find the average rate of change of $f(x) = ${fLat}$ over the interval $[${a}, ${b}]$.`,
    visual,
    hints: [
      r`Use the secant slope formula: $\frac{f(b) - f(a)}{b - a}$.`,
      `Notice that $\\Delta x = ${b} - ${paren(a)} = ${dx} \\neq 1$.`
    ],
    steps: [
      { latex: `f(${a}) = ${fa}, \\quad f(${b}) = ${fb}`, annotation: "Evaluate $f(x)$ at both endpoints of the interval." },
      { latex: `\\frac{f(${b}) - f(${a})}{${b} - ${paren(a)}} = \\frac{${fb} - ${paren(fa)}}{${dx}}`, annotation: "Divide the change in outputs by the change in inputs." },
      { latex: ansLat, annotation: "Simplify the fraction." }
    ],
    misconceptions: [
      { tag: "sign_flip_point_slope", match: String(fb - fa), feedback: `Don't forget to divide by the interval width $b - a = ${dx}$!` }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

function genU3S5(rng: Rng): RawDraft {
  // Absolute-Value & Simple Piecewise Graphs
  const isPiecewise = (rng.int(0, 1) === 1);
  if (!isPiecewise) {
    const a = rng.pick([-2, -1, 1, 2, 3]);
    const h = pickInt(rng, -5, 5, [0]);
    const k = pickInt(rng, -6, 6, [0]);
    const aStr = a === 1 ? "" : a === -1 ? "-" : String(a);
    const expr = `${aStr}|x ${fmtSigned(-h)}| ${fmtSigned(k)}`;
    return {
      answerType: "ordered_pair",
      canonical: `(${h}, ${k})`,
      answerLatex: `(${h}, ${k})`,
      promptText: `Find the vertex $(h, k)$ of the absolute-value function $f(x) = ${expr}$:`,
      hints: [
        r`Compare with $f(x) = a|x - h| + k$.`,
        `Inside the bars, set $x ${fmtSigned(-h)} = 0$ to find $h = ${h}$ (opposite sign!).`
      ],
      steps: [
        { latex: `x ${fmtSigned(-h)} = 0 \\Rightarrow h = ${h}`, annotation: "Set the inside of the absolute-value bars to $0$ to find the horizontal shift $h$." },
        { latex: `k = ${k} \\Rightarrow (${h}, ${k})`, annotation: "Read the vertical shift $k$ directly with its own sign." }
      ],
      misconceptions: [
        { tag: "sign_flip_point_slope", match: `(${-h}, ${k})`, feedback: r`Remember $x - h$ flips the sign inside the bars: $|x ${fmtSigned(-h)}|$ has vertex at $x = ${h}$.` }
      ]
    };
  }

  // 2-branch linear piecewise evaluation (50% boundary point, 50% interior point)
  const cut = rng.int(-2, 3);
  const m1 = rng.pick([2, 3, -2]);
  const b1 = pickInt(rng, -4, 4, [0]);
  const m2 = rng.pick([-1, 1, 2, -3]);
  const b2 = pickInt(rng, -5, 5, [b1]);
  const atBoundary = (rng.int(0, 1) === 1);
  const xEval = atBoundary ? cut : ((rng.int(0, 1) === 1) ? cut - rng.int(1, 3) : cut + rng.int(1, 3));
  const useFirst = xEval <= cut;
  const ans = useFirst ? m1 * xEval + b1 : m2 * xEval + b2;
  const wrongBranch = useFirst ? m2 * xEval + b2 : m1 * xEval + b1;
  const pwLat = `f(x) = \\begin{cases} ${fmtLinearLatex(m1, 1, b1)}, & x \\le ${cut} \\\\ ${fmtLinearLatex(m2, 1, b2)}, & x > ${cut} \\end{cases}`;

  return {
    answerType: "integer",
    canonical: String(ans),
    answerLatex: String(ans),
    promptText: `Evaluate $f(${xEval})$ for the piecewise function:`,
    promptLatex: pwLat,
    hints: [
      `Check which condition $${xEval}$ satisfies: $x \\le ${cut}$ or $x > ${cut}$.`,
      atBoundary ? `Because $${cut} \\le ${cut}$ is TRUE, use the top branch at the boundary.` : `Plug $x = ${xEval}$ into only the matching branch.`
    ],
    steps: [
      { latex: useFirst ? `${xEval} \\le ${cut}` : `${xEval} > ${cut}`, annotation: `Select the ${useFirst ? "top" : "bottom"} branch based on the domain condition.` },
      { latex: `f(${xEval}) = ${fmtSubstituted(useFirst ? m1 : m2, xEval)}${fmtTail(useFirst ? b1 : b2)} = ${ans}`, annotation: "Substitute $x$ into the selected rule and simplify." }
    ],
    misconceptions: wrongBranch !== ans
      ? [{ tag: "function_input_vs_output", match: String(wrongBranch), feedback: `Check the boundary inequality: $x = ${xEval}$ belongs to the ${useFirst ? "$x \\le " + cut + "$" : "$x > " + cut + "$"} branch.` }]
      : []
  };
}

function genU3S6(rng: Rng, surface: Surface): RawDraft {
  // Arithmetic Sequences (d in [-9,9]\{0}; compute a_25 or write simplified explicit formula)
  const a1 = pickInt(rng, -12, 18, [0]);
  const d = pickInt(rng, -9, 9, [0]);
  const n = rng.pick([15, 20, 25, 30]);
  const an = a1 + (n - 1) * d;
  const seqStr = `${a1},\\ ${a1 + d},\\ ${a1 + 2 * d},\\ ${a1 + 3 * d},\\ \\dots`;

  const scaffold: WordScaffold = {
    targetPrompt: `Find the ${n}th term $a_{${n}}$ of the arithmetic sequence.`,
    targetQuantity: `$a_{${n}}$`,
    targetUnits: "",
    noisePhrases: [],
    cluePhrases: [
      { text: `First term $a_1 = ${a1}$`, role: "starting term", mathPiece: String(a1) },
      { text: `Common difference $d = ${d}$`, role: "constant step", mathPiece: `${d}(n - 1)` }
    ],
    varPrompt: "Why does the explicit formula multiply $d$ by $(n - 1)$ instead of $n$?",
    varOptions: [
      { label: "Because term 1 starts at $a_1$, so reaching term $n$ takes $n - 1$ steps", correct: true },
      { label: "Because arithmetic sequences always start at $n = 0$", correct: false }
    ],
    concreteCheck: { prompt: `How many steps of $d$ take you from $a_1$ to $a_4$?`, answer: "3" },
    translationSteps: [{ english: "Explicit formula $a_n = a_1 + (n - 1)d$", mathLatex: `a_{${n}} = ${a1} + (${n} - 1)(${d})` }],
    modelCanonical: String(an),
    modelLatex: "a_n = a_1 + (n - 1)d",
    unitLabel: "",
    sanityQuestion: `Since $d = ${d}$, should $a_{${n}}$ be ${d > 0 ? "greater" : "less"} than $a_1 = ${a1}$?`,
    sanityAnswer: `Yes. Each step ${d > 0 ? "adds" : "subtracts"} ${Math.abs(d)}, so every later term is ${d > 0 ? "greater" : "less"} than $a_1$.`,
    unitTrapCheck: "Use $(n - 1)$, not $n$, when starting from $a_1$."
  };

  return {
    answerType: "integer",
    canonical: String(an),
    answerLatex: String(an),
    promptText: `Find the ${n}th term ($a_{${n}}$) of the arithmetic sequence:`,
    promptLatex: seqStr,
    hints: [
      `Find the common difference $d = a_2 - a_1 = ${d}$.`,
      `Use $a_n = a_1 + (n - 1)d$ with $n = ${n}$.`
    ],
    steps: [
      { latex: `a_1 = ${a1}, \\quad d = ${a1 + d} - ${paren(a1)} = ${d}`, annotation: "Identify the first term and common difference." },
      { latex: `a_{${n}} = ${a1} + (${n} - 1)(${d}) = ${a1} ${fmtSigned((n - 1) * d)} = ${an}`, annotation: `Substitute $n = ${n}$ into $a_n = a_1 + (n - 1)d$.` }
    ],
    misconceptions: [
      { tag: "sign_flip_point_slope", match: String(a1 + n * d), feedback: `Use $(n - 1) = ${n - 1}$ steps from $a_1$, not $n = ${n}$.` }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

// ---------- UNIT 4: Exponential Functions & Rational Exponents ----------

const ROOT_NAMES = { 2: "square root", 3: "cube root", 4: "fourth root", 5: "fifth root" } as const;

/** [root, index, power]: the base is root^index, so the root is always a whole number a student can find by hand. */
const RATIONAL_POWERS: ReadonlyArray<readonly [root: number, den: 2 | 3 | 4 | 5, num: number]> = [
  [2, 2, 3], [3, 2, 3], [4, 2, 3], [5, 2, 3], [6, 2, 3], [10, 2, 3], [2, 2, 5],
  [2, 3, 2], [3, 3, 2], [4, 3, 2], [5, 3, 2], [6, 3, 2], [10, 3, 2], [2, 3, 4], [3, 3, 4], [2, 3, 5],
  [2, 4, 3], [3, 4, 3], [10, 4, 3], [2, 4, 5],
  [2, 5, 2], [3, 5, 2], [2, 5, 3], [2, 5, 4]
];

function genU4S1(rng: Rng): RawDraft {
  // Exponent Fluency & Rational Exponents (clean perfect powers like 8^(2/3) = 4, 16^(-3/4) = 1/8)
  const neg = rng.int(1, 10) <= 4;
  const [root, den, num] = rng.pick(RATIONAL_POWERS);
  const value = Math.pow(root, num);
  const p = { base: Math.pow(root, den), num, den, root, neg, isFrac: neg, ansCanon: neg ? `1/${value}` : String(value), ansLat: neg ? `\\frac{1}{${value}}` : String(value) };
  const expLat = p.neg ? `-\\frac{${p.num}}{${p.den}}` : `\\frac{${p.num}}{${p.den}}`;
  return {
    answerType: p.isFrac ? "fraction" : "integer",
    canonical: p.ansCanon,
    answerLatex: p.ansLat,
    ...(p.isFrac ? { answerMeta: { requiredForm: "simplified_fraction" } } : {}),
    promptText: `Evaluate the exact value (enter a reduced fraction if needed):`,
    promptLatex: `${p.base}^{${expLat}}`,
    hints: [
      `The denominator ${p.den} is the root index; the numerator ${p.num} is the power.`,
      p.neg ? `A negative exponent takes the reciprocal: $a^{-k} = \\frac{1}{a^k}$.` : `Take the ${ROOT_NAMES[p.den]} of ${p.base} first to keep numbers small.`
    ],
    steps: [
      { latex: `\\sqrt[${p.den}]{${p.base}} = ${p.root}`, annotation: `Take the denominator root first: $${p.root}^{${p.den}} = ${p.base}$.` },
      { latex: `${p.root}^{${p.num}} = ${Math.pow(p.root, p.num)}`, annotation: `Raise the root to the numerator power ${p.num}.` },
      { latex: p.ansLat, annotation: p.neg ? "Apply the negative exponent by taking the reciprocal." : "Simplify to the final exact value." }
    ]
  };
}

function genU4S2(rng: Rng): RawDraft {
  // Exponential Functions & Graphs: f(x) = a * b^x (tables with dx=1 and dx=2; y-int (0,a), asymptote y=0)
  const a = rng.int(2, 7);
  const bases: readonly [number, number][] = [[2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [1, 4]];
  const [bNum, bDen] = rng.pick(bases);
  const bVal = bNum / bDen;
  const bLat = fracLatex(bNum, bDen);
  const bCanon = fracCanon(bNum, bDen);
  const dx = (rng.int(0, 1) === 1) ? 1 : 2;
  const y0 = a;
  const y1 = a * Math.pow(bVal, dx);
  const y2 = a * Math.pow(bVal, 2 * dx);
  const fmtVal = (v: number) => (Number.isInteger(v) ? String(v) : fracLatex(Math.round(v * Math.pow(bDen, 2 * dx)), Math.pow(bDen, 2 * dx)));

  const askBase = (rng.int(0, 1) === 1);
  if (askBase) {
    return {
      answerType: bDen === 1 ? "integer" : "fraction",
      canonical: bCanon,
      answerLatex: bLat,
      ...(bDen > 1 ? { answerMeta: { requiredForm: "simplified_fraction" } } : {}),
      promptText: `The table shows values of an exponential function $f(x) = a \\cdot b^x$. Find the base multiplier $b$:`,
      visual: {
        type: "table",
        caption: `Exponential table ($\\Delta x = ${dx}$)`,
        headers: ["$x$", "$f(x)$"],
        rows: [
          ["0", String(y0)],
          [String(dx), `$${fmtVal(y1)}$`],
          [String(2 * dx), `$${fmtVal(y2)}$`]
        ]
      },
      hints: [
        dx === 1 ? `Divide consecutive outputs: $b = \\frac{f(1)}{f(0)}$.` : `Because $x$ jumps by ${dx}, the output ratio equals $b^${dx}$ — take the square root to get $b$!`,
        dx === 1
          ? `Find $${fmtVal(y1)} \\div ${y0}$. Use the next row to check that the same number takes you from $${fmtVal(y1)}$ to $${fmtVal(y2)}$.`
          : `Find $${fmtVal(y1)} \\div ${y0}$. That number is $b \\cdot b$. What positive number times itself makes it?`
      ],
      steps: [
        { latex: `\\frac{f(${dx})}{f(0)} = ${fmtVal(y1)} \\div ${y0} = ${dx === 1 ? bLat : fracLatex(bNum * bNum, bDen * bDen)}`, annotation: `Divide the output at $x = ${dx}$ by the starting output at $x = 0$.` },
        ...(dx === 1
          ? []
          : [{ latex: `b^2 = ${fracLatex(bNum * bNum, bDen * bDen)}`, annotation: "The table goes up by 2 in $x$, so this ratio is two factors of $b$." }]),
        { latex: `b = ${bLat}`, annotation: dx === 1 ? "The table goes up by 1 in $x$, so that ratio is the base $b$." : "Take the positive square root because $\\Delta x = 2$." },
        { latex: `${y0} \\cdot ${bDen === 1 ? bLat : `\\left(${bLat}\\right)`}${dx === 1 ? "" : "^2"} = ${fmtVal(y1)}`, annotation: `Check: start at $${y0}$ and multiply by the base ${dx === 1 ? "once" : "twice"}. This matches the table.` }
      ]
    };
  }

  const xEval = bDen === 1 ? rng.int(2, 3) : 2;
  const [eNum, eDen] = reduceFrac(a * Math.pow(bNum, xEval), Math.pow(bDen, xEval));
  const eCanon = fracCanon(eNum, eDen);
  const eLat = fracLatex(eNum, eDen);
  return {
    answerType: eDen === 1 ? "integer" : "fraction",
    canonical: eCanon,
    answerLatex: eLat,
    ...(eDen > 1 ? { answerMeta: { requiredForm: "simplified_fraction" } } : {}),
    promptText: `Evaluate $f(${xEval})$ for the exponential function $f(x) = ${a}\\left(${bLat}\\right)^x$:`,
    hints: [`Apply the exponent to $${bLat}$ BEFORE multiplying by $${a}$.`,
        `The exponent ${xEval} means $${Array(xEval).fill(bLat).join(" \\cdot ")}$. Work that out first, and then multiply the result by $${a}$.`],
    steps: [
      { latex: `f(${xEval}) = ${a} \\cdot \\left(${bLat}\\right)^{${xEval}}`, annotation: `Substitute $x = ${xEval}$.` },
      { latex: `\\left(${bLat}\\right)^{${xEval}} = ${Array(xEval).fill(bLat).join(" \\cdot ")} = ${fracLatex(Math.pow(bNum, xEval), Math.pow(bDen, xEval))}`, annotation: `Evaluate the power first. Use ${xEval} factors of $${bLat}$.` },
      { latex: `f(${xEval}) = ${a} \\cdot ${fracLatex(Math.pow(bNum, xEval), Math.pow(bDen, xEval))} = ${bDen === 1 ? eLat : fracWork(a, Math.pow(bDen, xEval))}`, annotation: `Then multiply by $a = ${a}$.` }
    ]
  };
}

function genU4S3(rng: Rng, surface: Surface): RawDraft {
  // Exponential Growth, Decay & Compound Multipliers
  // Multiplier-ID items: allowedTools: []; decimal rounding items: ["scientific", "reference-sheet"]
  const isCompound = (rng.int(0, 1) === 1) && surface !== "drill";
  if (!isCompound) {
    const isDecay = (rng.int(0, 1) === 1);
    const pct = rng.pick([4, 6, 8, 12, 15, 18, 20, 25, 35]);
    const mult = isDecay ? (100 - pct) / 100 : (100 + pct) / 100;
    const init = rng.pick([200, 400, 500, 800, 1200, 2500]);
    const multStr = mult.toFixed(2).replace(/0$/, "");

    const scaffold: WordScaffold = {
      targetPrompt: `Find the annual multiplier $b$ for a ${pct}% ${isDecay ? "decrease" : "increase"}.`,
      targetQuantity: "growth/decay factor $b$",
      targetUnits: "",
      noisePhrases: [],
      cluePhrases: [
        { text: `Starting value ${init}`, role: "initial amount $a$", mathPiece: String(init) },
        { text: `${pct}% ${isDecay ? "decrease" : "increase"} per year`, role: `rate $r = ${(pct / 100).toFixed(2)}$`, mathPiece: `b = 1 ${isDecay ? "-" : "+"} ${(pct / 100).toFixed(2)}` }
      ],
      varPrompt: "How do you convert a percent rate $r$ into the base multiplier $b$?",
      varOptions: [
        { label: isDecay ? "$b = 1 - r$" : "$b = 1 + r$", correct: true },
        { label: "$b = r$", correct: false },
        { label: isDecay ? "$b = 1 + r$" : "$b = 1 - r$", correct: false }
      ],
      concreteCheck: { prompt: `Is the multiplier ${isDecay ? "less" : "greater"} than 1?`, answer: "Yes" },
      translationSteps: [{ english: `Convert ${pct}% to decimal and ${isDecay ? "subtract from" : "add to"} 1`, mathLatex: `b = 1 ${isDecay ? "-" : "+"} ${pct / 100}` }],
      modelCanonical: multStr,
      modelLatex: `b = 1 ${isDecay ? "-" : "+"} r`,
      unitLabel: "",
      sanityQuestion: `For ${isDecay ? "decay" : "growth"}, should $b$ be ${isDecay ? "between 0 and 1" : "greater than 1"}?`,
      sanityAnswer: `Yes. If your $b$ is ${isDecay ? "not between 0 and 1" : "1 or less"}, check your steps.`,
      unitTrapCheck: "Never plug the raw rate $r$ in as the base $b$."
    };

    return {
      answerType: "decimal",
      canonical: multStr,
      answerLatex: multStr,
      studyTools: [],
      promptText: `A population starts at ${init} and **${isDecay ? "decreases" : "increases"} by ${pct}% each year**. In the model $f(t) = ${init} \\cdot b^t$, what is the exact decimal value of the base multiplier $b$?`,
      hints: [
        `Convert ${pct}% to the decimal $r = ${pct / 100}$.`,
        isDecay ? `For decay, compute $b = 1 - r$ (NOT $r$).` : `For growth, compute $b = 1 + r$.`
      ],
      steps: [
        { latex: `r = ${pct}\\% = \\frac{${pct}}{100} = ${pct / 100}`, annotation: "Write the percentage rate as a decimal." },
        { latex: `b = 1 ${isDecay ? "-" : "+"} ${pct / 100} = ${multStr}`, annotation: isDecay ? "Subtract $r$ from $1$ to get the remaining fraction each year." : "Add $r$ to $1$ to get the growth multiplier." },
        { latex: `${init} \\cdot ${multStr} = ${Math.round(init * mult * 100) / 100}`, annotation: `Check with one year. The population ${isDecay ? "falls below" : "rises above"} ${init}, as it should with ${isDecay ? "a decrease" : "an increase"} of ${pct}%.` }
      ],
      misconceptions: [
        { tag: "decay_rate_as_base", match: String(pct / 100), feedback: `The base is $1 ${isDecay ? "-" : "+"} r = ${multStr}$, not the rate $r = ${pct / 100}$ itself.` }
      ],
      wordScaffold: surface === "study" ? scaffold : null
    };
  }

  // Compound interest decimal rounding item (studyTools: ["scientific", "reference-sheet"])
  const P = rng.pick([1000, 1500, 2000, 2500, 3000]);
  const rPct = rng.pick([4, 6, 8]);
  const n = rng.pick([1, 4, 12]);
  const t = rng.int(2, 5);
  const amount = P * Math.pow(1 + (rPct / 100) / n, n * t);
  const rounded = Math.round(amount * 100) / 100;
  const nWord = n === 1 ? "annually" : n === 4 ? "quarterly" : "monthly";
  const period = n === 1 ? "year" : n === 4 ? "quarter" : "month";
  const earned = (P * rPct) / 100 / n;
  const about = Number.isInteger(earned) ? "" : "about ";
  const dollars = (v: number): string => `\\$${Number.isInteger(v) ? v : v.toFixed(2)}`;
  const model = `A = ${P}\\left(1 + \\frac{${rPct / 100}}{${n}}\\right)^{${n} \\cdot ${t}}`;
  const scaffold: WordScaffold = {
    targetPrompt: "Find the ending balance, not just the interest.",
    targetQuantity: "ending balance $A$",
    targetUnits: "dollars",
    noisePhrases: [],
    cluePhrases: [
      { text: `An investment of \\$${P}`, role: "starting amount", mathPiece: `P = ${P}` },
      { text: `${rPct}% annual interest`, role: "yearly rate", mathPiece: `r = ${rPct / 100}` },
      { text: `compounded ${nWord}`, role: "times per year", mathPiece: `n = ${n}` },
      { text: `for ${t} years`, role: "time", mathPiece: `t = ${t}` }
    ],
    varPrompt: "What does $A$ stand for?",
    varOptions: [
      { label: "The ending balance, in dollars", correct: true },
      { label: "The interest earned, in dollars", correct: false }
    ],
    concreteCheck: { prompt: `What is the balance after one ${period}?`, answer: `The interest is ${about}${dollars(earned)}, so the balance is ${about}${dollars(P + earned)}.` },
    translationSteps: [
      { english: `Growth in one ${period}`, mathLatex: `1 + \\frac{${rPct / 100}}{${n}}` },
      { english: `Number of ${period}s in ${t} years`, mathLatex: `${n} \\cdot ${t}` }
    ],
    modelCanonical: rounded.toFixed(2),
    modelLatex: model,
    unitLabel: "dollars",
    sanityQuestion: `Without compounding, the balance would be \\$${P + (P * rPct * t) / 100}. Is yours a little more?`,
    sanityAnswer: "It should be. With compounding, the interest earns interest too.",
    unitTrapCheck: `Write ${rPct}% as ${rPct / 100} before you put it into the formula.`
  };

  return {
    answerType: "decimal",
    canonical: rounded.toFixed(2),
    answerLatex: rounded.toFixed(2),
    tolerance: 0.02,
    studyTools: ["scientific", "reference-sheet"],
    promptText: `An investment of \\$${P} earns ${rPct}% annual interest compounded **${nWord}** ($n = ${n}$) for ${t} years. Using $A = P\\left(1 + \\frac{r}{n}\\right)^{nt}$, find the ending balance rounded to the nearest cent.`,
    hints: [
      `Plug $P = ${P}$, $r = ${rPct / 100}$, $n = ${n}$, and $t = ${t}$ into $A = P(1 + r/n)^{nt}$.`,
      `Evaluate the exponent $nt = ${n * t}$ cleanly.`
    ],
    steps: [
      { latex: `A = ${P}\\left(1 + \\frac{${rPct / 100}}{${n}}\\right)^{${n} \\cdot ${t}}`, annotation: `Substitute all values into the compound interest formula. Write ${rPct}% as $${rPct / 100}$.` },
      { latex: n === 1 ? `1 + ${rPct / 100} = ${1 + rPct / 100}` : `${n} \\cdot ${t} = ${n * t}`, annotation: n === 1 ? `Interest is added once a year, so dividing by 1 changes nothing. Add inside the parentheses. The exponent is ${t}.` : `Multiply in the exponent. Interest is added ${n * t} times.` },
      { latex: n === 1 ? `(${1 + rPct / 100})^{${t}} \\approx ${Math.pow(1 + rPct / 100, t).toFixed(6)}` : `\\left(1 + \\frac{${rPct / 100}}{${n}}\\right)^{${n * t}} \\approx ${Math.pow(1 + rPct / 100 / n, n * t).toFixed(6)}`, annotation: "Evaluate the power with a calculator. Keep every digit on the calculator, and do not round yet." },
      { latex: `A \\approx ${rounded.toFixed(2)}`, annotation: `Multiply the unrounded power by ${P}. Then round to two decimal places (nearest cent).` }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

function genU4S4(rng: Rng): RawDraft {
  // Geometric Sequences (forbid a_1 = r to prevent index confusion)
  const ratios: readonly [number, number][] = [[2, 1], [-2, 1], [3, 1], [-3, 1], [1, 2], [-1, 2], [1, 3]];
  const [rNum, rDen] = rng.pick(ratios);
  const a1Pool = rDen === 1 ? [-7, -6, -5, -4, 4, 5, 6, 7] : [16, 24, 27, 32, 40, 48, 54, 56, 81, 108].filter((v) => v % Math.pow(rDen, 3) === 0);
  const a1 = rng.pick(a1Pool.filter((v) => v !== rNum / rDen));
  const n = 4;
  const [ansN, ansD] = reduceFrac(a1 * Math.pow(rNum, n - 1), Math.pow(rDen, n - 1));
  const ansCanon = fracCanon(ansN, ansD);
  const ansLat = fracLatex(ansN, ansD);
  const rLat = fracLatex(rNum, rDen);
  const t2 = fracLatex(a1 * rNum, rDen);
  const t3 = fracLatex(a1 * rNum * rNum, rDen * rDen);

  return {
    answerType: ansD === 1 ? "integer" : "fraction",
    canonical: ansCanon,
    answerLatex: ansLat,
    ...(ansD > 1 ? { answerMeta: { requiredForm: "simplified_fraction" } } : {}),
    promptText: `Find the 4th term ($a_4$) of the geometric sequence:`,
    promptLatex: `${a1},\\ ${t2},\\ ${t3},\\ \\dots`,
    hints: [
      `Find the common ratio $r = \\frac{a_2}{a_1} = ${rLat}$.`,
      `Use $a_n = a_1 \\cdot r^{n - 1}$ with $n = 4$ (exponent is $4 - 1 = 3$).`
    ],
    steps: [
      { latex: `r = \\frac{${t2}}{${a1}} = ${rLat}`, annotation: `Divide the second term by the first term to find the common ratio $r$. Every term is the one before it times $${rLat}$.` },
      { latex: `a_4 = ${a1} \\cdot \\left(${rLat}\\right)^{3}`, annotation: "The 4th term is $4 - 1 = 3$ steps after $a_1$, so multiply $a_1$ by $r$ three times." },
      { latex: `${rDen === 1 && rNum > 0 ? rLat : `\\left(${rLat}\\right)`}^{3} = ${fracLatex(Math.pow(rNum, 3), Math.pow(rDen, 3))}`, annotation: `Raise $r$ to the 3rd power.${rNum < 0 ? " Three negative factors give a negative result." : ""}` },
      { latex: `a_4 = ${a1} \\cdot ${wrapNeg(fracLatex(Math.pow(rNum, 3), Math.pow(rDen, 3)))} = ${ansLat}`, annotation: "Multiply by $a_1$." }
    ]
  };
}

/** Settings for 4.5. None of them says how the amount grows, so only the table can. */
const GROWTH_SETTINGS: ReadonlyArray<readonly [quantity: string, units: readonly string[]]> = [
  ["the number of members in a hiking club", ["weeks", "months", "years"]],
  ["the number of followers of an art account", ["days", "weeks", "months"]],
  ["the number of water lilies on a pond", ["days", "weeks", "months"]],
  ["the number of shops a bakery owns", ["months", "years"]],
  ["the number of downloads of a game, in thousands", ["days", "weeks", "months"]],
  ["the number of rabbits in a field", ["weeks", "months", "years"]],
  ["the number of cells in a sample, in thousands", ["hours", "days"]],
  ["the amount in a savings account, in dollars", ["weeks", "months", "years"]],
  ["the number of videos on a cooking channel", ["days", "weeks", "months"]],
  ["the number of users of a new app, in hundreds", ["days", "weeks", "months"]],
  ["the height of a vine, in centimeters", ["days", "weeks", "months"]],
  ["the number of bikes in a rental program", ["weeks", "months", "years"]],
  ["the value of a card collection, in dollars", ["months", "years"]],
  ["the number of players in an online league", ["days", "weeks", "months"]],
  ["the number of trees in a new orchard", ["months", "years"]],
  ["the number of recipes on a shared website", ["days", "weeks", "months"]]
];

function genU4S5(rng: Rng, surface: Surface): RawDraft {
  // Linear vs. Exponential Growth Models (constant first differences vs constant ratios)
  const isExp = (rng.int(0, 1) === 1);
  const x0 = 0;
  // One in six keeps the original wording and its smaller set of tables.
  const original = rng.int(1, 6) === 1;
  const start = original ? rng.int(2, 6) : rng.int(2, 9);
  const step = rng.pick([2, 3]);
  const diff = original ? step * 3 : rng.int(4, 12);
  const [quantity, units] = rng.pick(GROWTH_SETTINGS);
  const setting = original ? "" : `The table shows ${quantity}, $f(x)$, after $x$ ${rng.pick(units)}. `;
  const rows = isExp
    ? [0, 1, 2, 3].map((i) => [String(x0 + i), String(start * Math.pow(step, i))])
    : [0, 1, 2, 3].map((i) => [String(x0 + i), String(start + i * diff)]);

  // The usual mistake is to test only the first pair of outputs.
  const firstDiff = original ? step : start * (step - 1);
  const firstRatio = !original && diff % start === 0 ? diff / start + 1 : diff;

  const choices = buildChoices(rng, [
    {
      label: isExp
        ? `Exponential — consecutive outputs multiply by a constant ratio of $${step}$.`
        : `Linear — consecutive outputs increase by a constant difference of $${diff}$.`,
      latex: null,
      isCorrect: true
    },
    {
      label: isExp
        ? `Linear — consecutive outputs increase by a constant difference of $${firstDiff}$.`
        : `Exponential — consecutive outputs multiply by a constant ratio of $${firstRatio}$.`,
      latex: null,
      isCorrect: false,
      misconceptionTag: "decay_rate_as_base",
      feedback: isExp ? "Check the differences: they grow each step, whereas the ratios stay constant." : "Check the ratios: they change each step, whereas the differences stay constant."
    },
    {
      label: "Quadratic — second differences are constant while first differences and ratios vary.",
      latex: null,
      isCorrect: false,
      misconceptionTag: "function_input_vs_output",
      feedback: "Check first differences and consecutive ratios before jumping to a quadratic model."
    },
    {
      label: "Neither linear nor exponential — outputs follow no consistent additive or multiplicative pattern.",
      latex: null,
      isCorrect: false,
      misconceptionTag: "function_input_vs_output",
      feedback: "Every equal step in $x$ produces an exact constant rule here."
    }
  ]);

  const scaffold: WordScaffold = {
    targetPrompt: "Classify the table as linear or exponential.",
    targetQuantity: "model type",
    targetUnits: "",
    noisePhrases: [],
    cluePhrases: [
      { text: "Equal $x$-steps ($\\Delta x = 1$)", role: "uniform spacing", mathPiece: "x = 0, 1, 2, 3" },
      { text: `Outputs: ${rows.map((row) => row[1]).join(", ")}`, role: "test differences vs. ratios", mathPiece: "" }
    ],
    varPrompt: "How do you distinguish linear from exponential data in an evenly spaced table?",
    varOptions: [
      { label: "Linear has constant differences; exponential has constant ratios", correct: true },
      { label: "Linear has constant ratios; exponential has constant differences", correct: false }
    ],
    concreteCheck: { prompt: `What is $f(1) - f(0)$?`, answer: String(Number(rows[1]![1]) - Number(rows[0]![1])) },
    translationSteps: [
      { english: "If consecutive differences are equal, the model is linear", mathLatex: "f(x) = mx + b" },
      { english: "If consecutive ratios are equal, the model is exponential", mathLatex: r`f(x) = a \cdot b^x` }
    ],
    modelCanonical: choices.find((c) => c.isCorrect)!.id,
    modelLatex: r`f(x) = mx + b \quad \text{or} \quad f(x) = a \cdot b^x`,
    unitLabel: "",
    sanityQuestion: "Over the long run, which grows faster: an exponential function with $b > 1$ or any linear function?",
    sanityAnswer: "Exponential growth eventually overtakes every linear function.",
    unitTrapCheck: "Verify that $x$-values are evenly spaced before comparing consecutive $y$-values."
  };

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    studyTools: ["scientific"],
    promptText: `${setting}Which model best describes the function${original ? " shown in the table" : ""}?`,
    visual: {
      type: "table",
      caption: "Values of $f(x)$",
      headers: ["$x$", "$f(x)$"],
      rows
    },
    hints: [
      "First compute consecutive differences ($y_2 - y_1$, $y_3 - y_2$).",
      "Then compute consecutive ratios ($y_2 / y_1$, $y_3 / y_2$)."
    ],
    steps: isExp
      ? [
          { latex: `${rows[1]![1]} - ${rows[0]![1]} = ${Number(rows[1]![1]) - Number(rows[0]![1])}, \\quad ${rows[2]![1]} - ${rows[1]![1]} = ${Number(rows[2]![1]) - Number(rows[1]![1])}`, annotation: "The $x$-values go up by 1 each time, so compare neighboring outputs. The differences are not equal, so the function is not linear." },
          { latex: `\\frac{${rows[1]![1]}}{${rows[0]![1]}} = \\frac{${rows[2]![1]}}{${rows[1]![1]}} = \\frac{${rows[3]![1]}}{${rows[2]![1]}} = ${step}`, annotation: "Consecutive ratios are constant, so the function is exponential." },
          { latex: `f(3) = ${start} \\cdot ${step}^{3} = ${rows[3]![1]}`, annotation: `Check with the last row. Start at ${start} and multiply by ${step} three times.` }
        ]
      : [
          { latex: `${rows[1]![1]} - ${rows[0]![1]} = ${rows[2]![1]} - ${rows[1]![1]} = ${rows[3]![1]} - ${rows[2]![1]} = ${diff}`, annotation: "The $x$-values go up by 1 each time, so compare neighboring outputs. Consecutive differences are constant, so the function is linear." },
          { latex: `f(3) = ${start} + ${diff} \\cdot 3 = ${rows[3]![1]}`, annotation: `Check with the last row. Start at ${start} and add ${diff} three times.` }
        ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

export const U3_U4_GENERATORS: Record<string, SkillGenerator> = {
  "U3.S1": (rng) => genU3S1(rng),
  "U3.S2": (rng, surface) => genU3S2(rng, surface),
  "U3.S3": (rng) => genU3S3(rng),
  "U3.S4": (rng, surface) => genU3S4(rng, surface),
  "U3.S5": (rng) => genU3S5(rng),
  "U3.S6": (rng, surface) => genU3S6(rng, surface),
  "U4.S1": (rng) => genU4S1(rng),
  "U4.S2": (rng) => genU4S2(rng),
  "U4.S3": (rng, surface) => genU4S3(rng, surface),
  "U4.S4": (rng) => genU4S4(rng),
  "U4.S5": (rng, surface) => genU4S5(rng, surface)
};
