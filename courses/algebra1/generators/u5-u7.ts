/**
 * Algebra 1 Domain C generators:
 * - Unit 5 (`U5.S1`–`U5.S7`): Polynomials & Factoring
 * - Unit 6 (`U6.S1`–`U6.S5`): Quadratic Functions & Graphs
 * - Unit 7 (`U7.S1`–`U7.S6`): Solving Quadratic Equations
 */
import type { Surface, WordScaffold } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import {
  addPhrase,
  fmtLead,
  fmtSubstituted,
  fmtTail,
  paren,
  buildChoices,
  fmtCoeffVar,
  fmtFactorLatex,
  fmtQuadCanon,
  fmtQuadLatex,
  fmtRadicalCanon,
  fmtRadicalLatex,
  fmtShift,
  fmtSigned,
  fracCanon,
  fracLatex,
  gcd,
  pickInt,
  sampleCurve,
  simplifySqrtParts,
  fracWork,
  undoPhrase,
  type RawDraft,
  type SkillGenerator,
  type StepSpec
} from "./helpers.ts";

const r = String.raw;

// ---------- UNIT 5: Polynomials & Factoring ----------

// ---------- Worked-solution helpers ----------

/** `$6x + 6x = 12x$`, written with the question's own middle terms. */
function sumOfTerms(p: number, q: number): string {
  return `$${fmtCoeffVar(p, "x", true)} ${fmtCoeffVar(q, "x")} = ${p + q === 0 ? "0" : fmtCoeffVar(p + q, "x", true)}$`;
}

/** The four products of (ax + b)(cx + d). */
function foilNote(a: number, b: number, c: number, d: number): string {
  const [ax, cx] = [fmtCoeffVar(a, "x", true), fmtCoeffVar(c, "x", true)];
  return `$${ax} \\cdot ${cx} = ${fmtCoeffVar(a * c, "x^2", true)}$, $${ax} \\cdot ${paren(d)} = ${fmtCoeffVar(a * d, "x", true)}$, $${b} \\cdot ${cx} = ${fmtCoeffVar(b * c, "x", true)}$ and $${b} \\cdot ${paren(d)} = ${b * d}$.`;
}

/** Tries factor pairs of `product` in order until the sum is right. */
function pairSearch(product: number, sum: number): string {
  const size = Math.abs(product);
  const s = sum < 0 ? -1 : 1;
  const tries: string[] = [];
  for (let small = 1; small * small <= size; small++) {
    if (size % small) continue;
    const [p, q] = [(product > 0 ? s : -s) * small, (s * size) / small];
    tries.push(`$${p} + ${paren(q)} = ${p + q}$`);
    if (p + q === sum) break;
  }
  const signs = product > 0 ? `The product is positive, so both numbers have the same sign. The sum is ${sum < 0 ? "negative, so both are negative" : "positive, so both are positive"}.` : `The product is negative, so the signs are different. ${sum === 0 ? "The sum is 0, so the numbers are opposites" : `The sum is ${sum < 0 ? "negative" : "positive"}, so the number with the larger size is ${sum < 0 ? "negative" : "positive"}`}.`;
  return `${signs} Test the sum of each pair: ${tries.join(", ")}.`;
}

/** Factors ax² + sx + tx + c by grouping. */
function groupingSteps(a: number, s: number, t: number, c: number): StepSpec[] {
  const first = gcd(a, s);
  const [m, p] = [a / first, s / first];
  const second = t / m;
  const inner = `(${fmtCoeffVar(m, "x", true)} ${fmtSigned(p)})`;
  const firstLead = fmtCoeffVar(first, "x", true);
  return [
    { latex: `${a}x^2 ${fmtCoeffVar(s, "x")} ${fmtCoeffVar(t, "x")} ${fmtSigned(c)}`, annotation: `Rewrite the middle term using that pair: ${sumOfTerms(s, t)}.` },
    { latex: `${firstLead}${inner} ${second < 0 ? "-" : "+"} ${fmtLead(Math.abs(second))}${inner}`, annotation: `Factor $${firstLead}$ from the first pair and $${second}$ from the second pair. Both leave $${inner}$.` },
    { latex: `${inner}(${firstLead} ${fmtSigned(second)})`, annotation: `Factor out the shared binomial $${inner}$.` }
  ];
}

/** Coefficients of a printed quadratic such as `6x^2 + 11x - 10`. */
function readQuadratic(expr: string): [a: number, b: number, c: number] {
  const m = /^(-?\d*)x\^2(?: ([+-]) (\d*)x)?(?: ([+-]) (\d+))?/.exec(expr)!;
  const coeff = (sign: string | undefined, digits: string | undefined) => (digits === undefined ? 0 : (sign === "-" ? -1 : 1) * Number(digits || 1));
  return [m[1] === "" ? 1 : m[1] === "-" ? -1 : Number(m[1]), coeff(m[2], m[3]), coeff(m[4], m[5])];
}

/** The two whole numbers with this sum and product. */
function pairFor(sum: number, product: number): [number, number] {
  const gap = Math.round(Math.sqrt(sum * sum - 4 * product));
  return [(sum + gap) / 2, (sum - gap) / 2];
}

function factoringSteps(picked: StrategyCase<FactorMethod>): StepSpec[] {
  const [a, b, c] = readQuadratic(picked.expr);
  if (picked.best === "Difference of Squares") {
    const [m, k] = [Math.sqrt(a), Math.sqrt(-c)];
    return [
      { latex: picked.expr, annotation: picked.why },
      { latex: `(${m}x)^2 - ${k}^2`, annotation: `Write each term as a square: $${a} = ${m} \\cdot ${m}$ and $${-c} = ${k} \\cdot ${k}$.` },
      { latex: `(${m}x - ${k})(${m}x + ${k})`, annotation: "One factor subtracts and the other adds. No other strategy is needed." }
    ];
  }
  if (picked.best === "AC Method / Grouping") {
    const [p, q] = pairFor(b, a * c);
    return [
      { latex: picked.expr, annotation: picked.why },
      { latex: `${a} \\cdot ${paren(c)} = ${a * c}`, annotation: `Multiply $a$ and $c$. Then find two integers that multiply to $${a * c}$ and add to $${b}$.` },
      { latex: `${p} \\cdot ${paren(q)} = ${a * c}, \\quad ${p} + ${paren(q)} = ${b}`, annotation: `The integers are $${p}$ and $${q}$.` },
      ...groupingSteps(a, p, q, c)
    ];
  }
  const g = picked.best === "Factor Out GCF First" ? a : 1;
  const [p, q] = pairFor(b / g, c / g);
  const factors = `${fmtLead(g)}(${fmtShift("x", p)})(${fmtShift("x", q)})`;
  return [
    { latex: picked.expr, annotation: picked.why },
    ...(g === 1 ? [] : [{ latex: `${g}(${fmtQuadLatex(1, b / g, c / g)})`, annotation: `Divide every term by ${g}, and write ${g} outside the parentheses.` }]),
    { latex: `${p} \\cdot ${paren(q)} = ${c / g}, \\quad ${p} + ${paren(q)} = ${b / g}`, annotation: `Find two numbers that multiply to $${c / g}$ and add to $${b / g}$. They are $${p}$ and $${q}$.` },
    { latex: factors, annotation: g === 1 ? "Write one factor for each number." : `Write one factor for each number. Taking out ${g} first kept the numbers small.` }
  ];
}

function quadraticSteps(picked: StrategyCase<QuadraticMethod>): StepSpec[] {
  const start: StepSpec = { latex: picked.expr, annotation: picked.why };
  if (picked.best === "Square-Root Property") {
    const m = /^(\d+)\((x [+-] \d+)\)\^2 - (\d+) = 0$/.exec(picked.expr)!;
    const [a, total] = [Number(m[1]), Number(m[3])];
    const h = -Number(m[2]!.slice(2).replace(" ", ""));
    const root = Math.sqrt(total / a);
    return [
      start,
      { latex: `${a}(${m[2]})^2 = ${total}`, annotation: `Add ${total} to both sides.` },
      { latex: `(${m[2]})^2 = \\frac{${total}}{${a}} = ${root * root}`, annotation: `Divide both sides by ${a}. The square is alone now.` },
      { latex: `${m[2]} = \\pm ${root}`, annotation: "Take the square root of both sides with $\\pm$." },
      { latex: `x = ${root} ${fmtSigned(h)} = ${root + h}, \\quad x = -${root} ${fmtSigned(h)} = ${h - root}`, annotation: `${addPhrase(h)} ${h < 0 ? "from" : "to"} both $${root}$ and $-${root}$.` }
    ];
  }
  const [a, b, c] = readQuadratic(picked.expr);
  if (picked.best === "Factoring (Zero-Product)") {
    const [p, q] = pairFor(b, c);
    return [
      start,
      { latex: `${p} \\cdot ${paren(q)} = ${c}, \\quad ${p} + ${paren(q)} = ${b}`, annotation: `The numbers $${p}$ and $${q}$ multiply to $${c}$ and add to $${b}$.` },
      { latex: `(${fmtShift("x", p)})(${fmtShift("x", q)}) = 0`, annotation: "Factor the left side. The right side is already 0." },
      { latex: `x = ${-p}, \\quad x = ${-q}`, annotation: "Set each factor equal to 0 and solve." }
    ];
  }
  if (picked.best === "Completing the Square") {
    const rhs = Number(picked.expr.split(" = ")[1]);
    const half = b / 2;
    return [
      start,
      { latex: `x^2 ${fmtCoeffVar(b, "x")} + ${half * half} = ${rhs} + ${half * half}`, annotation: `Take half of $${b}$, which is $${half}$, and square it to get ${half * half}. Add ${half * half} to both sides.` },
      { latex: `(${fmtShift("x", half)})^2 = ${rhs + half * half}`, annotation: "The left side is a perfect square now." },
      { latex: `${fmtShift("x", half)} = \\pm \\sqrt{${rhs + half * half}}`, annotation: `Take the square root of both sides with $\\pm$. ${rhs + half * half} is not a perfect square, so factoring over the integers would not work.` },
      { latex: `x = ${-half} \\pm \\sqrt{${rhs + half * half}}`, annotation: undoPhrase(half) }
    ];
  }
  const disc = b * b - 4 * a * c;
  const below = Math.floor(Math.sqrt(disc));
  return [
    start,
    { latex: `\\Delta = (${b})^2 - 4(${a})(${c}) = ${b * b} ${fmtSigned(-4 * a * c)} = ${disc}`, annotation: `Compute the discriminant with $a = ${a}$, $b = ${b}$ and $c = ${c}$.` },
    { latex: `${below}^2 = ${below * below}, \\quad ${below + 1}^2 = ${(below + 1) ** 2}`, annotation: `${disc} is between these two neighboring squares, so it is not a perfect square. The equation cannot be factored over the integers.` },
    { latex: `x = \\frac{${-b} \\pm \\sqrt{${disc}}}{${2 * a}}`, annotation: `Use the Quadratic Formula. The denominator is $2 \\cdot ${a} = ${2 * a}$.` }
  ];
}

function zerosNote(r1: number, r2: number): string {
  const factor = (z: number) => (z === 0 ? "The factor $x$" : `The factor $(x ${fmtSigned(-z)})$`);
  return `Find the $x$-intercepts. ${factor(r1)} equals 0 when $x$ is $${r1}$. ${factor(r2)} equals 0 when $x$ is $${r2}$.`;
}

/** Moves mx + k to the left side of x² + bx + c = mx + k. */
function moveNote(b: number, c: number, m: number, k: number): string {
  const x = b === 0 ? "" : ` The $x$-terms give ${sumOfTerms(b, -m)}.`;
  const constant = c === 0 ? "" : ` The constants give $${c} ${fmtSigned(-k)} = ${c - k}$.`;
  return `Move all terms to the left side.${x}${constant}`;
}

function genU5S1(rng: Rng): RawDraft {
  // Adding & Subtracting Polynomials (>=60% subtraction with negative terms inside second parenthesis)
  const isSub = rng.int(1, 10) <= 7;
  const a1 = pickInt(rng, -5, 6, [0]);
  const b1 = pickInt(rng, -7, 7, [0]);
  const c1 = pickInt(rng, -8, 8, [0]);
  const a2 = pickInt(rng, -4, 5, [0, isSub ? a1 : -a1]);
  const b2 = -rng.int(2, 7); // negative term inside second parens to test sign distribution
  const c2 = -rng.int(1, 8);

  const p1 = fmtQuadLatex(a1, b1, c1);
  const p2 = fmtQuadLatex(a2, b2, c2);
  const ra = isSub ? a1 - a2 : a1 + a2;
  const rb = isSub ? b1 - b2 : b1 + b2;
  const rc = isSub ? c1 - c2 : c1 + c2;
  const ansLat = fmtQuadLatex(ra, rb, rc);

  return {
    answerType: "expression",
    canonical: fmtQuadCanon(ra, rb, rc),
    answerLatex: ansLat,
    variables: ["x"],
    promptText: `Simplify and write the result in standard descending form:`,
    promptLatex: `(${p1}) ${isSub ? "-" : "+"} (${p2})`,
    hints: [
      isSub ? "Distribute the minus sign to EVERY term inside the second set of parentheses before combining." : "Combine coefficients of matching powers of $x$.",
      "Keep exponents unchanged when adding or subtracting like terms."
    ],
    steps: [
      { latex: isSub ? `${p1} ${fmtCoeffVar(-a2, "x^2")} ${fmtCoeffVar(-b2, "x")} ${fmtSigned(-c2)}` : `${p1} ${fmtCoeffVar(a2, "x^2")} ${fmtCoeffVar(b2, "x")} ${fmtSigned(c2)}`, annotation: isSub ? "Flip the sign of every term in the second polynomial." : "Remove parentheses." },
      { latex: `(${a1} ${isSub ? "-" : "+"} ${a2 < 0 ? `(${a2})` : a2})x^2 + (${b1} ${isSub ? "-" : "+"} (${b2}))x + (${c1} ${isSub ? "-" : "+"} (${c2}))`, annotation: "Group like terms by degree." },
      { latex: ansLat, annotation: `Combine each group: ${[[a1, a2], [b1, b2], [c1, c2]].map(([p, q]) => `$${p} ${isSub ? "-" : "+"} ${paren(q!)} = ${isSub ? p! - q! : p! + q!}$`).join(", ").replace(/, ([^,]*)$/, " and $1")}. Simplify into descending standard form.` }
    ],
    misconceptions: isSub
      ? [{ tag: "sign_flip_point_slope", match: fmtQuadCanon(a1 - a2, b1 + b2, c1 + c2), feedback: "Remember to distribute the minus sign to the $x$-term and constant term in the second polynomial too." }]
      : []
  };
}

function genU5S2(rng: Rng): RawDraft {
  // Multiplying Polynomials & Special Products ((ax +- b)^2 Freshman's Dream, difference of squares, binomial x binomial)
  const kind = rng.int(0, 2);
  if (kind === 0) {
    // Square of a binomial (ax +- b)^2
    const a = rng.pick([1, 2, 3]);
    const b = pickInt(rng, -6, 6, [0]);
    const expanded = fmtQuadLatex(a * a, 2 * a * b, b * b);
    const binom = fmtFactorLatex(a, b);
    return {
      answerType: "expression",
      canonical: fmtQuadCanon(a * a, 2 * a * b, b * b),
      answerLatex: expanded,
      variables: ["x"],
      promptText: `Expand and simplify the special product:`,
      promptLatex: `${binom}^2`,
      hints: [
        `Write $${binom}^2$ as $${binom}${binom}$ — never square each term separately!`,
        `The middle term is $2(${a === 1 ? "" : a}x)(${b}) = ${2 * a * b}x$.`
      ],
      steps: [
        { latex: `${binom}${binom}`, annotation: "Write out both identical binomial factors." },
        { latex: `${fmtCoeffVar(a * a, "x^2", true)} ${fmtCoeffVar(a * b, "x")} ${fmtCoeffVar(a * b, "x")} + ${b * b}`, annotation: `Multiply all four pairs (FOIL / area model). ${foilNote(a, b, a, b)}` },
        { latex: expanded, annotation: `Combine the two identical middle terms: ${sumOfTerms(a * b, a * b)}.` }
      ],
      misconceptions: [
        { tag: "freshman_dream", match: fmtQuadCanon(a * a, 0, b * b), feedback: r`Freshman's Dream trap! $(ax + b)^2$ always includes the middle term $2abx = ${2 * a * b}x$.` }
      ]
    };
  }
  if (kind === 1) {
    // Difference of squares (ax + b)(ax - b)
    const a = rng.pick([2, 3, 4]);
    const b = rng.int(2, 7);
    const expanded = fmtQuadLatex(a * a, 0, -b * b);
    return {
      answerType: "expression",
      canonical: fmtQuadCanon(a * a, 0, -b * b),
      answerLatex: expanded,
      variables: ["x"],
      promptText: `Multiply and simplify:`,
      promptLatex: `(${a}x + ${b})(${a}x - ${b})`,
      hints: ["The outer and inner products are exact opposites and cancel.",
        `The two middle products are $-${a * b}x$ and $+${a * b}x$. That leaves the first terms, $(${a}x)(${a}x)$, and the last terms, $(${b})(-${b})$.`],
      steps: [
        { latex: `${a * a}x^2 - ${a * b}x + ${a * b}x - ${b * b}`, annotation: `Expand the conjugate pair. ${foilNote(a, b, a, -b)}` },
        { latex: expanded, annotation: `Cancel the middle terms, because ${sumOfTerms(-a * b, a * b)}. This leaves a difference of squares.` }
      ]
    };
  }

  // General binomial x binomial
  const a = rng.pick([1, 2, 3]);
  const c = rng.pick([1, 2]);
  const b = pickInt(rng, -6, 6, [0]);
  const d = pickInt(rng, -6, 6, [0, -b]);
  const expanded = fmtQuadLatex(a * c, a * d + b * c, b * d);
  return {
    answerType: "expression",
    canonical: fmtQuadCanon(a * c, a * d + b * c, b * d),
    answerLatex: expanded,
    variables: ["x"],
    promptText: `Multiply and write in standard form:`,
    promptLatex: `${fmtFactorLatex(a, b)}${fmtFactorLatex(c, d)}`,
    hints: ["Multiply each term in the first binomial by every term in the second, then combine $x$-terms.",
        `The four products are $(${fmtCoeffVar(a, "x", true)})(${fmtCoeffVar(c, "x", true)})$, $(${fmtCoeffVar(a, "x", true)})(${d})$, $(${b})(${fmtCoeffVar(c, "x", true)})$ and $(${b})(${d})$. The two in the middle both have $x$, so add them.`],
    steps: [
      { latex: `${fmtCoeffVar(a * c, "x^2", true)} ${fmtCoeffVar(a * d, "x")} ${fmtCoeffVar(b * c, "x")} ${fmtSigned(b * d)}`, annotation: `Multiply all four pairs. ${foilNote(a, b, c, d)}` },
      { latex: expanded, annotation: `Combine like middle terms: ${sumOfTerms(a * d, b * c)}.` }
    ]
  };
}

function genU5S3(rng: Rng): RawDraft {
  // Factoring Out the GCF & Factoring by Grouping (requiredForm: "factored_gcf")
  const isGrouping = (rng.int(0, 1) === 1);
  if (!isGrouping) {
    const g = rng.pick([2, 3, 4, 5, 6]);
    const p = rng.pick([2, 3, 5]);
    const q = rng.pick([-7, -5, -4, -3, 3, 4, 7].filter((v) => gcd(Math.abs(v), p) === 1));
    const polyLat = `${g * p}x^2 ${fmtCoeffVar(g * q, "x")}`;
    const ansLat = `${g}x(${p}x ${fmtSigned(q)})`;
    return {
      answerType: "expression",
      canonical: `${g}x(${p}x ${fmtSigned(q)})`,
      answerLatex: ansLat,
      variables: ["x"],
      answerMeta: { requiredForm: "factored_gcf" },
      promptText: `Factor out the greatest common factor (GCF) completely:`,
      promptLatex: polyLat,
      hints: [
        `Find the largest integer dividing both $${g * p}$ and $${Math.abs(g * q)}$ (it is $${g}$).`,
        `Both terms also share $x$, so the full GCF is $${g}x$.`
      ],
      steps: [
        { latex: `\\gcd(${g * p}, ${Math.abs(g * q)}) = ${g}`, annotation: `Find the greatest number that divides both coefficients. Here $${g * p} = ${g} \\cdot ${p}$ and $${Math.abs(g * q)} = ${g} \\cdot ${Math.abs(q)}$.` },
        { latex: `\\text{GCF} = ${g}x`, annotation: "Both terms also have at least one $x$, so include the lowest shared power of $x$." },
        { latex: `\\frac{${g * p}x^2}{${g}x} = ${p}x, \\quad \\frac{${g * q}x}{${g}x} = ${q}`, annotation: "Divide each original term by the GCF to build the inside factor." },
        { latex: ansLat, annotation: "Write the GCF outside and the two quotients inside the parentheses." }
      ]
    };
  }

  // 4-term grouping with negative pull-out on second pair: (ax + b)(x^2 - c) or (x + p)(x^2 - q)? Keep linear x linear in x and y!
  // Clean single-var cubic grouping: (x^2 + k)(m x + p) where k > 0 (irreducible!) and second pair pulls out negative!
  const k = rng.pick([2, 3, 5]);
  const m = rng.pick([2, 3]);
  const p = -rng.pick([2, 3, 5, 7].filter((v) => gcd(v, m) === 1)); // negative so second group requires negative pull-out!
  // Wait: (m x + p)(x^2 + k) = m x^3 + p x^2 + m k x + p k -> pair 1: x^2(mx + p), pair 2: k(mx + p).
  // To force negative pull-out on second pair: (x^2 - k) or better yet use 2 vars: a x + a y - b x - b y -> (a - b)(x + y)
  // Better: x^3 + p x^2 - k x - p k where k is non-square (2, 3, 5, 7) so x^2 - k is irreducible over Q!
  const pPos = rng.pick([2, 3, 4, 5]);
  const polyLat = `x^3 + ${pPos}x^2 - ${k}x - ${pPos * k}`;
  const ansLat = `(x + ${pPos})(x^2 - ${k})`;
  return {
    answerType: "expression",
    canonical: `(x + ${pPos})(x^2 - ${k})`,
    answerLatex: ansLat,
    variables: ["x"],
    answerMeta: { requiredForm: "factored_gcf" },
    promptText: `Factor the four-term polynomial by grouping:`,
    promptLatex: polyLat,
    hints: [
      `Group the first two terms and the last two terms: $(x^3 + ${pPos}x^2) + (-${k}x - ${pPos * k})$.`,
      `Pull out $-${k}$ from the second pair so both pairs share $(x + ${pPos})$.`
    ],
    steps: [
      { latex: `(x^3 + ${pPos}x^2) + (-${k}x - ${pPos * k})`, annotation: "Group the first two terms and the last two terms." },
      { latex: `x^2(x + ${pPos}) - ${k}(x + ${pPos})`, annotation: `Factor $x^2$ from the first pair and $-${k}$ from the second pair. The second pair works because $-${k} \\cdot ${pPos} = -${pPos * k}$.` },
      { latex: ansLat, annotation: `Both parts contain $(x + ${pPos})$. Factor out the shared binomial $(x + ${pPos})$.` }
    ]
  };
}

function genU5S4(rng: Rng): RawDraft {
  // Factoring Monic Quadratics (x^2 + bx + c), roots p,q in [-12,12]\{0}, all 4 sign combos, requiredForm: "factored_complete"
  const p = pickInt(rng, -9, 9, [0]);
  const q = pickInt(rng, -9, 9, [0, -p]);
  const b = p + q;
  const c = p * q;
  const polyLat = fmtQuadLatex(1, b, c);
  const ansLat = p === q ? `(x ${fmtSigned(p)})^2` : `(x ${fmtSigned(p)})(x ${fmtSigned(q)})`;
  return {
    answerType: "expression",
    canonical: `(x ${fmtSigned(p)})(x ${fmtSigned(q)})`,
    answerLatex: ansLat,
    variables: ["x"],
    answerMeta: { requiredForm: "factored_complete" },
    promptText: `Factor the quadratic completely:`,
    promptLatex: polyLat,
    hints: [
      `Find two integers $p$ and $q$ with product $pq = ${c}$ and sum $p + q = ${b}$.`,
      c > 0 ? "Positive product means both numbers share the SAME sign as $b$." : "Negative product means the two numbers have OPPOSITE signs."
    ],
    steps: [
      { annotation: `Find two numbers that multiply to $${c}$ and add to $${b}$. ${pairSearch(c, b)}` },
      { latex: `p \\cdot q = ${p} \\cdot ${paren(q)} = ${c}, \\quad p + q = ${p} + ${paren(q)} = ${b} \\Rightarrow (${p}, ${q})`, annotation: "This pair has the right product and the right sum." },
      { latex: ansLat, annotation: "Write the factored binomials." },
      { latex: `x^2 ${fmtCoeffVar(q, "x")} ${fmtCoeffVar(p, "x")} ${fmtSigned(c)} = ${polyLat}`, annotation: "Check by multiplying back." }
    ]
  };
}

function genU5S5(rng: Rng): RawDraft {
  // Factoring General Quadratics (ax^2 + bx + c): strictly a in {2,3,4,5,6}, gcd(a,b,c) = 1, requiredForm: "factored_complete"
  const leadSplits: readonly [number, number][] = [[2, 1], [3, 1], [2, 2], [5, 1], [3, 2], [4, 1]];
  let m = 2, n = 1, p = 3, q = -2;
  for (let attempt = 0; attempt < 100; attempt++) {
    [m, n] = rng.pick(leadSplits);
    p = pickInt(rng, -7, 7, [0]);
    q = pickInt(rng, -7, 7, [0]);
    const a = m * n;
    const b = m * q + n * p;
    const c = p * q;
    if (a >= 2 && a <= 6 && b !== 0 && gcd(m, Math.abs(p)) === 1 && gcd(n, Math.abs(q)) === 1 && gcd(gcd(a, Math.abs(b)), Math.abs(c)) === 1) {
      break;
    }
  }
  const a = m * n;
  const b = m * q + n * p;
  const c = p * q;
  const polyLat = fmtQuadLatex(a, b, c);
  const ansLat = `${fmtFactorLatex(m, p)}${fmtFactorLatex(n, q)}`;
  return {
    answerType: "expression",
    canonical: ansLat,
    answerLatex: ansLat,
    variables: ["x"],
    answerMeta: { requiredForm: "factored_complete" },
    promptText: `Factor the quadratic completely:`,
    promptLatex: polyLat,
    hints: [
      `Use the AC method: compute $ac = ${a}(${c}) = ${a * c}$.`,
      `Split $${fmtCoeffVar(b, "x", true)}$ into $${fmtCoeffVar(m * q, "x", true)} ${fmtCoeffVar(n * p, "x")}$ and factor by grouping.`
    ],
    steps: [
      { latex: `ac = ${a} \\cdot ${paren(c)} = ${a * c}`, annotation: "Multiply the leading coefficient by the constant term." },
      { latex: `${n * p} \\cdot ${paren(m * q)} = ${a * c}, \\quad ${n * p} + ${paren(m * q)} = ${b}`, annotation: `Find two integers that multiply to $${a * c}$ and add to $${b}$. ${pairSearch(a * c, b)}` },
      ...groupingSteps(a, n * p, m * q, c)
    ]
  };
}

function genU5S6(rng: Rng): RawDraft {
  // Special Patterns & Complete Multi-Step Factoring (Diff of squares, perfect square, GCF-first 2-step, 15% PRIME)
  const roll = rng.int(1, 20);
  if (roll <= 3) {
    // 15% irreducible sum of squares (PRIME)
    const a = rng.pick([1, 2, 3]);
    const b = rng.pick([2, 3, 4, 5, 7].filter((v) => gcd(a, v) === 1));
    const polyLat = fmtQuadLatex(a * a, 0, b * b);
    return {
      answerType: "expression",
      canonical: "PRIME",
      answerLatex: r`\text{Prime}`,
      variables: ["x"],
      answerMeta: { requiredForm: "factored_complete" },
      promptText: `Factor completely over the integers (enter \`PRIME\` if irreducible):`,
      promptLatex: polyLat,
      hints: [
        "Check for a numeric GCF first (here GCF = 1).",
        "A SUM of two squares $A^2 + B^2$ cannot be factored over the real numbers."
      ],
      steps: [
        { latex: `\\gcd(${a * a}, ${b * b}) = 1`, annotation: "There is no common factor greater than 1." },
        { annotation: `Try binomials that start with $${fmtCoeffVar(a, "x", true)}$ and end with $${b}$. $${fmtFactorLatex(a, b)}^2$ also has a middle term, $${2 * a * b}x$. $${fmtFactorLatex(a, b)}${fmtFactorLatex(a, -b)}$ ends in $-${b * b}$, not $+${b * b}$.` },
        { latex: r`\text{Prime}`, annotation: "A sum of squares with no GCF is prime (irreducible) over the integers." }
      ]
    };
  }
  if (roll <= 11) {
    // Mandatory GCF-first 2-step difference of squares: g(x^2 - k^2) = g(x-k)(x+k)
    const g = rng.pick([2, 3, 4, 5]);
    const k = rng.pick([2, 3, 4, 5, 6]);
    const polyLat = `${g}x^2 - ${g * k * k}`;
    const ansLat = `${g}(x - ${k})(x + ${k})`;
    return {
      answerType: "expression",
      canonical: ansLat,
      answerLatex: ansLat,
      variables: ["x"],
      answerMeta: { requiredForm: "factored_complete" },
      promptText: `Factor completely:`,
      promptLatex: polyLat,
      hints: [
        `Always pull out the GCF ($${g}$) FIRST.`,
        `Then factor the remaining difference of squares $x^2 - ${k * k}$.`
      ],
      steps: [
        { latex: `${g * k * k} = ${g} \\cdot ${k * k}`, annotation: `$${g}$ divides both coefficients, $${g}$ and $${g * k * k}$, so the GCF is $${g}$.` },
        { latex: `${g}(x^2 - ${k * k})`, annotation: `Factor out the GCF $${g}$.` },
        { latex: `${g}(x^2 - ${k}^2)`, annotation: `Write ${k * k} as a square: $${k * k} = ${k} \\cdot ${k}$.` },
        { latex: ansLat, annotation: `Apply difference of squares $A^2 - B^2 = (A - B)(A + B)$ with $A = x$ and $B = ${k}$.` }
      ],
      misconceptions: [
        { tag: "unfactored_gcf", match: `${g}(x^2 - ${k * k})`, feedback: "Keep going! $x^2 - " + k * k + "$ still factors as a difference of squares." }
      ]
    };
  }

  // Perfect square trinomial or a^2x^2 - b^2
  if ((rng.int(0, 1) === 1)) {
    const a = rng.pick([2, 3, 4, 5]);
    const b = rng.pick([3, 5, 7].filter((v) => gcd(a, v) === 1));
    const polyLat = `${a * a}x^2 - ${b * b}`;
    const ansLat = `(${a}x - ${b})(${a}x + ${b})`;
    return {
      answerType: "expression",
      canonical: ansLat,
      answerLatex: ansLat,
      variables: ["x"],
      answerMeta: { requiredForm: "factored_complete" },
      promptText: `Factor completely:`,
      promptLatex: polyLat,
      hints: [`Spot the difference of squares: $(${a}x)^2 - ${b}^2$.`,
        `The pattern is $A^2 - B^2 = (A - B)(A + B)$. Here $A$ is $${a}x$. What is $B$?`],
      steps: [
        { latex: `(${a}x)^2 - (${b})^2`, annotation: `Both terms are perfect squares: $${a * a} = ${a} \\cdot ${a}$ and $${b * b} = ${b} \\cdot ${b}$. So $A = ${a}x$ and $B = ${b}$.` },
        { latex: ansLat, annotation: "Apply $(A - B)(A + B)$." },
        { latex: `${a * a}x^2 + ${a * b}x - ${a * b}x - ${b * b} = ${polyLat}`, annotation: "Check by multiplying back. The middle terms cancel." }
      ]
    };
  }

  const a = rng.pick([2, 3]);
  const b = pickInt(rng, -5, 5, [0]);
  const bSafe = gcd(a, Math.abs(b)) === 1 ? b : (b > 0 ? 5 : -5);
  const polyLat = fmtQuadLatex(a * a, 2 * a * bSafe, bSafe * bSafe);
  const ansLat = `${fmtFactorLatex(a, bSafe)}^2`;
  return {
    answerType: "expression",
    canonical: ansLat,
    answerLatex: ansLat,
    variables: ["x"],
    answerMeta: { requiredForm: "factored_complete" },
    promptText: `Factor completely:`,
    promptLatex: polyLat,
    hints: [`Check whether this is a perfect-square trinomial $(Ax \\pm B)^2$.`,
        `The first term is $(${a}x)^2$, and the last term is $${Math.abs(bSafe)}^2$. Is the middle term $2(${a}x)(${Math.abs(bSafe)})$, with a plus or a minus sign? That sign goes inside the parentheses.`],
    steps: [
      { latex: `${a * a}x^2 = (${a}x)^2, \\quad ${bSafe * bSafe} = (${bSafe})^2`, annotation: `The first and last terms are perfect squares.${bSafe < 0 ? " Use $" + bSafe + "$ because the middle term is negative." : ""}` },
      { latex: `(${a}x)^2 ${fmtSigned(2 * a * bSafe)}x + (${bSafe})^2`, annotation: `Verify the middle term equals $2(${a}x)(${bSafe}) = ${2 * a * bSafe}x$.` },
      { latex: ansLat, annotation: "All three terms fit $A^2 + 2AB + B^2$, so write as a squared binomial." }
    ]
  };
}

interface StrategyCase<M extends string> {
  best: M;
  expr: string;
  why: string;
}
type FactorMethod = "Factor Out GCF First" | "Monic Trinomial" | "Difference of Squares" | "AC Method / Grouping";

const FIRST_FACTORING: readonly StrategyCase<FactorMethod>[] = [
  { best: "Factor Out GCF First", expr: "3x^2 - 12x - 36", why: "Every term is divisible by 3; pulling out the GCF immediately turns it into a simpler monic quadratic." },
  { best: "Monic Trinomial", expr: "x^2 - 7x + 12", why: "The leading coefficient is $a = 1$ with no GCF, so finding two numbers multiplying to 12 and adding to -7 finishes in one step." },
  { best: "Difference of Squares", expr: "16x^2 - 49", why: "Two perfect-square terms separated by subtraction factor directly as $(4x - 7)(4x + 7)$." },
  { best: "AC Method / Grouping", expr: "6x^2 + 11x - 10", why: "There is no common factor and $a = 6 \\neq 1$, so splitting the middle term via $ac = -60$ is the direct method." }
];

/** An expression that factors over the integers and whose form points to exactly one first move. */
function makeFactoring(rng: Rng, best: FactorMethod): StrategyCase<FactorMethod> {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (best === "Difference of Squares") {
      const [a, b] = [rng.int(2, 9), rng.int(1, 12)];
      if (gcd(a, b) !== 1) continue;
      return { best, expr: `${a * a}x^2 - ${b * b}`, why: `Two perfect-square terms separated by subtraction factor directly as $(${a}x - ${b})(${a}x + ${b})$.` };
    }
    const [p, q] = [pickInt(rng, -9, 9, [0]), pickInt(rng, -9, 9, [0])];
    if (best === "AC Method / Grouping") {
      const [m, n] = rng.pick([[2, 2], [2, 3], [2, 4], [3, 3], [2, 5], [3, 4], [2, 6]] as const);
      const [a, b, c] = [m * n, m * q + n * p, p * q];
      if (b === 0 || gcd(gcd(a, b), c) !== 1 || b * b === 4 * a * c || Math.abs(b) > 25 || Math.abs(c) > 30) continue;
      return { best, expr: fmtQuadLatex(a, b, c), why: `There is no common factor and $a = ${a} \\neq 1$, so splitting the middle term via $ac = ${a * c}$ is the direct method.` };
    }
    const [b, c] = [p + q, p * q];
    if (b === 0 || p === q || Math.abs(c) > 48) continue;
    if (best === "Monic Trinomial") {
      return { best, expr: fmtQuadLatex(1, b, c), why: `The leading coefficient is $a = 1$ with no GCF, so finding two numbers multiplying to ${c} and adding to ${b} finishes in one step.` };
    }
    const g = rng.int(2, 6);
    return { best, expr: fmtQuadLatex(g, g * b, g * c), why: `Every term is divisible by ${g}; pulling out the GCF immediately turns it into a simpler monic quadratic.` };
  }
  return FIRST_FACTORING.find((c) => c.best === best)!;
}

function genU5S7(rng: Rng): RawDraft {
  // Choosing the Smartest Factoring Strategy (4 tiles)
  const picked = rng.int(1, 12) === 1 ? rng.pick(FIRST_FACTORING) : makeFactoring(rng, rng.pick(FIRST_FACTORING).best);
  const tiles = ["Factor Out GCF First", "Monic Trinomial", "Difference of Squares", "AC Method / Grouping"] as const;
  const choices = buildChoices(
    rng,
    tiles.map((t) => ({
      label: t,
      latex: null,
      isCorrect: t === picked.best,
      misconceptionTag: t === picked.best ? null : "unfactored_gcf",
      feedback: t === picked.best ? `Correct! ${picked.why}` : `${picked.best} is the best first move here: ${picked.why}`
    }))
  );

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    promptText: `Which factoring strategy is the smartest FIRST move for this expression?`,
    promptLatex: picked.expr,
    hints: ["Always check GCF first, then count terms (2 terms = difference of squares, 3 terms with $a=1$ = monic, $a>1$ = AC/grouping).",
        `Look at $${picked.expr}$. Does one number bigger than 1 divide every term? If not, count the terms. With three terms, look at the number in front of $x^2$.`],
    steps: factoringSteps(picked)
  };
}

// ---------- UNIT 6: Quadratic Functions & Graphs ----------

function genU6S1(rng: Rng): RawDraft {
  // Parabola Key Features & Standard Form (a in {+-1, +-2}, clean integer axis h in [-5,5], vertex in [-9,9]^2)
  const a = rng.pick([-2, -1, 1, 2]);
  const h = pickInt(rng, -5, 5, [0]);
  const k = pickInt(rng, -6, 6, [0]);
  const b = -2 * a * h;
  const c = a * h * h + k;
  const fLat = fmtQuadLatex(a, b, c);
  return {
    answerType: "ordered_pair",
    canonical: `(${h}, ${k})`,
    answerLatex: `(${h}, ${k})`,
    promptText: `Find the vertex $(h, k)$ of the parabola $f(x) = ${fLat}$:`,
    hints: [
      r`Use the axis of symmetry formula $x = -\frac{b}{2a}$ to find $h$.`,
      `Plug $x = h$ back into $f(x)$ to find $k$.`
    ],
    steps: [
      { latex: `h = -\\frac{${b}}{2(${a})} = -\\frac{${b}}{${2 * a}} = ${h}`, annotation: `Compute the $x$-coordinate of the vertex with $h = -\\frac{b}{2a}$. Here $a = ${a}$ and $b = ${b}$.` },
      { latex: `k = f(${h}) = ${fmtLead(a)}(${h})^2 ${fmtSigned(b)}(${h})${fmtTail(c)}`, annotation: `Evaluate $f(${h})$ to find the $y$-coordinate.` },
      { latex: `k = ${a * h * h} ${fmtSigned(b * h)}${fmtTail(c)} = ${k}`, annotation: `Square first: $(${h})^2 = ${h * h}$. Then multiply and combine.` },
      { latex: `(${h}, ${k})`, annotation: "Write the vertex as an ordered pair." }
    ]
  };
}

function genU6S2(rng: Rng): RawDraft {
  // Vertex Form & Quadratic Transformations: f(x) = a(x - h)^2 + k
  const a = rng.pick([-2, -1, 1, 2]);
  const h = pickInt(rng, -6, 6, [0]);
  const k = pickInt(rng, -6, 6, [0]);
  const aStr = a === 1 ? "" : a === -1 ? "-" : String(a);
  const fLat = `${aStr}(x ${fmtSigned(-h)})^2 ${fmtSigned(k)}`;
  const askVertex = (rng.int(0, 1) === 1);
  if (askVertex) {
    return {
      answerType: "ordered_pair",
      canonical: `(${h}, ${k})`,
      answerLatex: `(${h}, ${k})`,
      promptText: `Identify the vertex $(h, k)$ of the parabola $f(x) = ${fLat}$:`,
      hints: [
        r`Compare directly with $f(x) = a(x - h)^2 + k$.`,
        `Watch the sign inside $(x - h)^2$: $(x ${fmtSigned(-h)})$ gives $h = ${h}$.`
      ],
      steps: [
        h > 0
          ? { annotation: `Compare the inside of the parentheses with $x - h$. The inside is $x - ${h}$, which already has a minus sign, so $h$ is $${h}$.` }
          : { latex: `x + ${-h} = x - (${h})`, annotation: `Compare the inside of the parentheses with $x - h$. Rewrite the plus sign as subtracting a negative, so $h$ is $${h}$.` },
        { latex: `h = ${h}, \\quad k = ${k}`, annotation: "Read $h$ (opposite sign inside parentheses) and $k$ (same sign outside)." },
        { latex: `(${h}, ${k})`, annotation: "Write the vertex as an ordered pair." }
      ],
      misconceptions: [
        { tag: "sign_flip_point_slope", match: `(${-h}, ${k})`, feedback: `Inside $(x - h)^2$, the sign flips: $x ${fmtSigned(-h)} = 0 \\Rightarrow h = ${h}$.` }
      ]
    };
  }
  const yInt = a * h * h + k;
  return {
    answerType: "integer",
    canonical: String(yInt),
    answerLatex: String(yInt),
    promptText: `Find the $y$-intercept value $f(0)$ of the quadratic $f(x) = ${fLat}$:`,
    hints: [`Plug $x = 0$ into $f(x)$ — do NOT just read $k = ${k}$!`,
        `The parentheses become $(0 ${fmtSigned(-h)})^2$. Square first${a === 1 ? "" : a === -1 ? ", then put the negative sign in front" : `, then multiply by $${a}$`}${k === 0 ? "" : `, then ${k > 0 ? "add" : "subtract"} $${Math.abs(k)}$`}.`],
    steps: [
      { latex: `f(0) = ${aStr}(0 ${fmtSigned(-h)})^2 ${fmtSigned(k)}`, annotation: "Substitute $x = 0$, because every point on the $y$-axis has $x = 0$." },
      { latex: `(${-h})^2 = ${h * h}`, annotation: "Simplify inside the parentheses, and square first." },
      { latex: `f(0) = ${Math.abs(a) === 1 ? a * h * h : `${a}(${h * h})`} ${fmtSigned(k)}`, annotation: `Put the square back${Math.abs(a) === 1 ? "" : `, and multiply it by $${a}$`}.` },
      { latex: `f(0) = ${a * h * h} ${fmtSigned(k)} = ${yInt}`, annotation: `${addPhrase(k)}.` }
    ],
    misconceptions: [
      { tag: "function_input_vs_output", match: String(k), feedback: `$k = ${k}$ is the vertex $y$-value, not the $y$-intercept! Plug in $x = 0$.` }
    ]
  };
}

function genU6S3(rng: Rng): RawDraft {
  // Factored Form & Connecting Zeros to Intercepts: f(x) = a(x - r)(x - s)
  const a = rng.pick([-2, -1, 1, 2]);
  const r1 = pickInt(rng, -6, 2, [0]);
  const r2 = r1 + rng.pick([2, 4, 6]); // even difference -> clean integer midpoint h
  const h = (r1 + r2) / 2;
  const k = a * (h - r1) * (h - r2);
  const aStr = a === 1 ? "" : a === -1 ? "-" : String(a);
  // A zero at the origin is written as the bare factor x, never (x + 0).
  const fLat = r2 === 0 ? `${aStr}x(x ${fmtSigned(-r1)})` : `${aStr}(x ${fmtSigned(-r1)})(x ${fmtSigned(-r2)})`;
  const askAxis = (rng.int(0, 1) === 1);

  if (askAxis) {
    return {
      answerType: "integer",
      canonical: String(h),
      answerLatex: String(h),
      promptText: `For $f(x) = ${fLat}$, find the $x$-coordinate of the vertex (the axis of symmetry):`,
      hints: [
        `Read the two zeros $r = ${r1}$ and $s = ${r2}$ ${r2 === 0 ? `(the factor $x$ by itself gives the zero $0$; flip the sign in $(x ${fmtSigned(-r1)})$)` : "(flip signs from the factors)"}.`,
        `By symmetry, the vertex sits halfway between them: $h = \\frac{r + s}{2}$.`
      ],
      steps: [
        { latex: `r = ${r1}, \\quad s = ${r2}`, annotation: zerosNote(r1, r2) },
        { latex: `h = \\frac{${r1} + ${r2 < 0 ? `(${r2})` : r2}}{2} = \\frac{${r1 + r2}}{2} = ${h}`, annotation: "Average the two zeros to locate the axis of symmetry. It is halfway between them." }
      ]
    };
  }

  return {
    answerType: "ordered_pair",
    canonical: `(${h}, ${k})`,
    answerLatex: `(${h}, ${k})`,
    promptText: `Find the vertex $(h, k)$ of the parabola $f(x) = ${fLat}$:`,
    hints: [
      `Find the zeros $${r1}$ and $${r2}$ and average them to get $h = ${h}$.`,
      `Plug $x = ${h}$ into $f(x)$ to find $k$.`
    ],
    steps: [
      { latex: `r = ${r1}, \\quad s = ${r2}`, annotation: zerosNote(r1, r2) },
      { latex: `h = \\frac{${r1} + ${r2 < 0 ? `(${r2})` : r2}}{2} = \\frac{${r1 + r2}}{2} = ${h}`, annotation: "Find the midpoint of the zeros." },
      { latex: `k = f(${h}) = ${fmtLead(a)}(${h - r1})(${h - r2}) = ${k}`, annotation: `Evaluate $f(${h})$. The factors are $${h} - ${paren(r1)} = ${h - r1}$ and $${h} - ${paren(r2)} = ${h - r2}$.` },
      { latex: `(${h}, ${k})`, annotation: "Write the vertex as an ordered pair." }
    ]
  };
}

const FORM_ASKS = {
  vertex: "the vertex $(h, k)$ directly without computing",
  zeros: "the $x$-intercepts (zeros) directly without factoring",
  yint: "the $y$-intercept directly as the standalone constant term"
} as const;

function genU6S4(rng: Rng): RawDraft {
  // Comparing All Three Quadratic Forms (which form directly displays vertex, y-int, or zeros without computing)
  const feature = rng.pick(["vertex", "zeros", "yint"] as const);
  const original = rng.int(1, 14) === 1;
  let [a, r1, r2] = { vertex: [2, 1, 5], zeros: [1, 4, -2], yint: [-1, 1, 5] }[feature] as [number, number, number];
  if (!original) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const [p, q] = [pickInt(rng, -7, 7, [0]), pickInt(rng, -7, 7, [0])];
      // A whole-number vertex, off the y-axis.
      if (p === q || p === -q || (p + q) % 2 !== 0) continue;
      [a, r1, r2] = [rng.pick([1, -1, 2, -2, 3]), p, q];
      break;
    }
  }
  const h = (r1 + r2) / 2;
  const k = a * (h - r1) * (h - r2);
  const c = a * r1 * r2;
  const f = (body: string) => `$f(x) = ${body}$`;
  const forms = {
    vertex: `Vertex form: ${f(`${fmtLead(a)}(${fmtShift("x", -h)})^2 ${fmtSigned(k)}`)}`,
    zeros: `Factored form: ${f(`${fmtLead(a)}(${fmtShift("x", -r1)})(${fmtShift("x", -r2)})`)}`,
    yint: `Standard form: ${f(fmtQuadLatex(a, -a * (r1 + r2), c))}`
  };
  // The fourth form must not show the asked feature, so it has no standalone constant when the y-intercept is asked for.
  const other =
    feature === "yint"
      ? `Grouped form: ${f(`${fmtCoeffVar(a, "x", true)}(${fmtShift("x", -r1)}) ${-a * r2 > 0 ? "+" : "-"} ${fmtLead(Math.abs(a * r2))}(${fmtShift("x", -r1)})`)}`
      : `Partly factored form: ${f(`${fmtCoeffVar(a, "x", true)}(${fmtShift("x", -2 * h)}) ${fmtSigned(c)}`)}`;

  // A point on the parabola that is not its vertex or an intercept. It tells one parabola from another.
  const at = [1, -1, 2, -2, 3, -3, 4].find((x) => x !== r1 && x !== r2 && x !== h)!;
  const which = original ? "" : `, which passes through $(${at}, ${a * (at - r1) * (at - r2)})$`;
  const ask = FORM_ASKS[feature];
  const correct = forms[feature];
  const wrong = (["yint", "vertex", "zeros"] as const).filter((x) => x !== feature);
  const choices = buildChoices(rng, [
    { label: correct, latex: null, isCorrect: true },
    { label: forms[wrong[0]!], latex: null, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: `Match the form to the feature: Standard shows $y$-intercept, Vertex shows $(h, k)$, Factored shows zeros.` },
    { label: forms[wrong[1]!], latex: null, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: `That form is equivalent, but it does not display ${ask}.` },
    { label: other, latex: null, isCorrect: false, misconceptionTag: "function_input_vs_output", feedback: "Look for one of the three canonical quadratic forms." }
  ]);

  return {
    answerType: "choice",
    canonical: choices.find((ch) => ch.isCorrect)!.id,
    choices,
    promptText: `All four choices describe the same parabola${which}. Which form displays **${ask}**?`,
    hints: ["Standard $ax^2+bx+c$ reveals $y$-intercept $c$; Vertex $a(x-h)^2+k$ reveals $(h,k)$; Factored $a(x-r)(x-s)$ reveals zeros $r,s$.",
        {
        vertex: "A vertex has two numbers. Which form shows one number inside a squared group and one number at the end?",
        zeros: "A zero makes $f(x)$ equal 0. Which form is only factors multiplied together, so that each factor can be 0?",
        yint: "Put 0 in for $x$. In which form does every term but one become 0?"
      }[feature]],
    steps: [
      {
        annotation: {
          vertex: "The vertex is $(h, k)$. Look for the form $a(x - h)^2 + k$, because both numbers are printed in it.",
          zeros: "The zeros are the $x$-values that make $f(x)$ equal 0. Look for a product of two factors, because each factor shows one zero.",
          yint: "The $y$-intercept is the output when $x$ is 0. Look for the form $ax^2 + bx + c$. Every term with $x$ becomes 0, so only $c$ is left."
        }[feature]
      },
      { annotation: `${correct} displays ${ask}.` },
      { annotation: { vertex: `Read it: the vertex is $(${h}, ${k})$. The sign inside the parentheses is the opposite of $h$.`, zeros: `Read it: the zeros are $${r1}$ and $${r2}$. Each one is the opposite of the sign inside its factor.`, yint: `Read it: the $y$-intercept is $${c}$. The other forms are equal to this one, but they need more work before they show it.` }[feature] }
    ]
  };
}

/** Launch settings for 6.5: how the question names the object first, and then again. */
const LAUNCHES = [
  ["A model rocket", "rocket"],
  ["A signal flare", "flare"],
  ["A firework shell", "shell"],
  ["A water-bottle rocket", "rocket"],
  ["A catapulted pumpkin", "pumpkin"],
  ["A launched T-shirt", "shirt"],
  ["A slingshot stone", "stone"]
] as const;
const THROWS = ["A ball is thrown", "A softball is thrown", "A tennis ball is hit", "A baseball is hit", "A volleyball is hit", "A basketball is thrown"] as const;

/** Fence settings for 6.5: who is fencing what. The second list has one side along something already there. */
const FULL_FENCES = [
  ["A gardener", "vegetable garden"],
  ["A farmer", "sheep pasture"],
  ["A dog owner", "dog run"],
  ["A park crew", "play area"],
  ["A festival crew", "food court"]
] as const;
const WALL_FENCES = [
  ["A farmer", "chicken yard", "a barn"],
  ["A builder", "storage yard", "a warehouse"],
  ["A family", "patio", "their house"],
  ["A school", "garden", "a gym wall"],
  ["A rancher", "horse pen", "a straight river"]
] as const;

/** Greatest fenced area. The rule is in standard form, so it takes the same two steps as a launch: vertex input, then output. */
function genFencedArea(rng: Rng, surface: Surface): RawDraft {
  const wall = rng.int(0, 1) === 1;
  const a = wall ? -2 : -1;
  // The lesson's full-fence example peaks at 20, so that one is skipped.
  const xPeak = wall ? rng.int(8, 20) : pickInt(rng, 12, 25, [20]);
  const b = -2 * a * xPeak;
  const fence = wall ? b : 2 * b;
  const max = a * xPeak * xPeak + b * xPeak;
  const rule = `A(x) = ${fmtQuadLatex(a, b, 0)}`;
  const full = rng.pick(FULL_FENCES);
  const along = rng.pick(WALL_FENCES);
  const place = wall ? along[1] : full[1];
  const story = wall
    ? `${along[0]} has ${fence} feet of fence for three sides of a rectangular ${place}. The fourth side is along ${along[2]} and needs no fence. The two sides that meet ${along[2].replace(/^an? /, "the ")} are each $x$ feet long, so the area in square feet is $${rule}$.`
    : `${full[0]} has ${fence} feet of fence to go all the way around a rectangular ${place}. One side is $x$ feet long, so the area in square feet is $${rule}$.`;
  const vertex = `x = -\\frac{${b}}{2(${a})}`;
  const scaffold: WordScaffold = {
    targetPrompt: `Find the maximum area of the ${place}.`,
    targetQuantity: "maximum area $A(x_{\\text{peak}})$",
    targetUnits: "square feet",
    noisePhrases: [],
    cluePhrases: [{ text: `Area model $${rule}$`, role: `downward parabola ($a = ${a}$)`, mathPiece: vertex }],
    varPrompt: "Which part of the vertex $(x, A)$ gives the maximum area?",
    varOptions: [
      { label: "The $y$-value ($A$ coordinate) after plugging in $x_{\\text{peak}}$", correct: true },
      { label: "The $x$-value ($x_{\\text{peak}}$) alone", correct: false }
    ],
    concreteCheck: { prompt: "What is the area when $x = 1$ foot?", answer: `$A(1) = ${a} + ${b} = ${a + b}$ square feet. The maximum is greater.` },
    translationSteps: [
      { english: "Find the side length at the peak", mathLatex: r`x = -\frac{b}{2a}` },
      { english: "Put that length into the area model", mathLatex: rule }
    ],
    modelCanonical: String(max),
    modelLatex: rule,
    unitLabel: "square feet",
    sanityQuestion: "Should the maximum area be greater than the area when $x = 1$ foot?",
    sanityAnswer: "Yes. The parabola opens downward, so the area rises until the vertex.",
    unitTrapCheck: "Report the area in square feet, not the side length in feet."
  };
  return {
    answerType: "integer",
    canonical: String(max),
    answerLatex: String(max),
    studyTools: [],
    promptText: `${story} What is the **maximum area** (in square feet) of the ${place}?`,
    hints: [
      `Find the side length at the vertex using $x = -\\frac{b}{2a} = -\\frac{${b}}{2(${a})}$.`,
      `Plug $x = ${xPeak}$ back into $A(x)$ to find the maximum area.`
    ],
    steps: [
      { latex: `${vertex} = -\\frac{${b}}{${2 * a}} = ${xPeak}`, annotation: "The parabola opens downward, so the maximum is at the vertex. Compute the side length at the vertex." },
      { latex: `A(${xPeak}) = ${fmtLead(a)}(${xPeak})^2 + ${b}(${xPeak})`, annotation: "Evaluate $A(x)$ at that side length." },
      { latex: `A(${xPeak}) = ${a * xPeak * xPeak} + ${b * xPeak} = ${max}`, annotation: `Square first: $${xPeak}^2 = ${xPeak * xPeak}$. Then multiply and add. The maximum area is ${max} square feet.` }
    ],
    misconceptions: [
      { tag: "function_input_vs_output", match: String(xPeak), feedback: `${xPeak} feet is the SIDE LENGTH at the peak. Plug $x = ${xPeak}$ into $A(x)$ to get the AREA (${max} square feet).` }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

function genU6S5(rng: Rng, surface: Surface): RawDraft {
  // Projectile & Area Optimization Modeling
  // Clean integer peaks: allowedTools: []; applied decimal items: ["scientific", "desmos"] in Study Mode only!
  const isAppliedDecimal = (rng.int(0, 1) === 1) && surface !== "drill";
  if (!isAppliedDecimal) {
    if (rng.int(1, 4) === 1) return genFencedArea(rng, surface);
    // Clean integer peak projectile h(t) = -16t^2 + v0*t + h0 with v0 = 32*tPeak
    const tPeak = rng.pick([2, 3, 4]);
    const v0 = 32 * tPeak;
    const h0 = rng.pick([4, 8, 12, 16, 20]);
    const maxH = -16 * tPeak * tPeak + v0 * tPeak + h0;
    const [thing, it] = rng.pick(LAUNCHES);
    const eqLat = `h(t) = -16t^2 + ${v0}t + ${h0}`;
    const scaffold: WordScaffold = {
      targetPrompt: `Find the maximum height reached by the ${it}.`,
      targetQuantity: "maximum height $h(t_{\\text{peak}})$",
      targetUnits: "feet",
      noisePhrases: [],
      cluePhrases: [
        { text: `Height model $${eqLat}$`, role: "downward parabola ($a = -16$)", mathPiece: `t = -\\frac{${v0}}{2(-16)}` }
      ],
      varPrompt: "Which part of the vertex $(t, h)$ gives the maximum height?",
      varOptions: [
        { label: "The $y$-value ($h$ coordinate) after plugging in $t_{\\text{peak}}$", correct: true },
        { label: "The $x$-value ($t_{\\text{peak}}$) alone", correct: false }
      ],
      concreteCheck: { prompt: `How high is the ${it} after 1 second?`, answer: `$h(1) = -16 + ${v0} + ${h0} = ${v0 + h0 - 16}$ feet. It is still rising, so the maximum is greater.` },
      translationSteps: [
        { english: "Find the time of the peak", mathLatex: r`t = -\frac{b}{2a}` },
        { english: "Put that time into the height model", mathLatex: eqLat }
      ],
      modelCanonical: String(maxH),
      modelLatex: eqLat,
      unitLabel: "feet",
      sanityQuestion: `Should the maximum height exceed the launch height of ${h0} ft?`,
      sanityAnswer: `Yes. The ${it} rises from its launch height before it peaks.`,
      unitTrapCheck: "Report the height in feet, not the time in seconds."
    };

    return {
      answerType: "integer",
      canonical: String(maxH),
      answerLatex: String(maxH),
      studyTools: [],
      promptText: `${thing}'s height in feet after $t$ seconds is modeled by $${eqLat}$. What is the **maximum height** (in feet) reached by the ${it}?`,
      hints: [
        r`Find the peak time using $t = -\frac{b}{2a} = -\frac{${v0}}{2(-16)}$.`,
        `Plug $t = ${tPeak}$ back into $h(t)$ to find the maximum height.`
      ],
      steps: [
        { latex: `t = -\\frac{${v0}}{2(-16)} = -\\frac{${v0}}{-32} = ${tPeak}`, annotation: "The parabola opens downward, so the maximum is at the vertex. Compute the time at the vertex." },
        { latex: `h(${tPeak}) = -16(${tPeak})^2 + ${v0}(${tPeak}) + ${h0}`, annotation: "Evaluate $h(t)$ at the peak time." },
        { latex: `h(${tPeak}) = ${-16 * tPeak * tPeak} + ${v0 * tPeak} + ${h0} = ${maxH}`, annotation: `Square first: $${tPeak}^2 = ${tPeak * tPeak}$. Then multiply and add. The maximum height is ${maxH} feet.` }
      ],
      misconceptions: [
        { tag: "function_input_vs_output", match: String(tPeak), feedback: `${tPeak} seconds is the TIME of the peak — plug $t = ${tPeak}$ into $h(t)$ to get the HEIGHT (${maxH} ft).` }
      ],
      wordScaffold: surface === "study" ? scaffold : null
    };
  }

  // Applied decimal fencing / projectile item with Study Desmos + Scientific
  const v0 = rng.pick([44, 52, 60, 68]);
  const h0 = rng.pick([5, 7, 9]);
  const thrown = rng.pick(THROWS);
  const tPeak = v0 / 32;
  const maxH = -16 * tPeak * tPeak + v0 * tPeak + h0;
  const rounded = Math.round(maxH * 100) / 100;
  const scaffold: WordScaffold = {
    targetPrompt: "Find the greatest height, not the time when it happens.",
    targetQuantity: "maximum height",
    targetUnits: "feet",
    noisePhrases: [],
    cluePhrases: [
      { text: `$${h0}$`, role: "starting height", mathPiece: `h(0) = ${h0}` },
      { text: `$${v0}t$`, role: "the upward throw", mathPiece: `b = ${v0}` },
      { text: "$-16t^2$", role: "the pull of gravity", mathPiece: "a = -16" }
    ],
    varPrompt: "What does $h(t)$ stand for?",
    varOptions: [
      { label: "The height in feet after $t$ seconds", correct: true },
      { label: "The time in seconds", correct: false }
    ],
    concreteCheck: { prompt: "What is the height after 1 second?", answer: `$h(1) = -16 + ${v0} + ${h0} = ${v0 + h0 - 16}$ feet.` },
    translationSteps: [
      { english: "The time of the highest point", mathLatex: `t = -\\frac{${v0}}{2(-16)}` },
      { english: "Put that time into the height model", mathLatex: `h(t) = -16t^2 + ${v0}t + ${h0}` }
    ],
    modelCanonical: rounded.toFixed(2),
    modelLatex: `h\\left(-\\frac{b}{2a}\\right)`,
    unitLabel: "feet",
    sanityQuestion: `Is your height at least ${v0 + h0 - 16} feet, the height at 1 second?`,
    sanityAnswer: "It must be, because it is the greatest height.",
    unitTrapCheck: "Report the height in feet, not the time in seconds."
  };
  return {
    answerType: "decimal",
    canonical: rounded.toFixed(2),
    answerLatex: rounded.toFixed(2),
    tolerance: 0.05,
    studyTools: ["scientific", "desmos"],
    promptText: `${thrown} upward with height $h(t) = -16t^2 + ${v0}t + ${h0}$ feet. Find its maximum height (in feet), rounded to the nearest hundredth.`,
    hints: [
      `Find the vertex time $t = \\frac{${v0}}{32} = ${tPeak}$ and evaluate $h(${tPeak})$.`,
      "In Study Mode you can also graph $y = -16x^2 + " + v0 + "x + " + h0 + "$ in Desmos and click the vertex."
    ],
    steps: [
      { latex: `t = -\\frac{${v0}}{2(-16)} = \\frac{${v0}}{32} = ${tPeak}`, annotation: "The parabola opens downward, so the maximum is at the vertex. Find the time at the vertex." },
      { latex: `h(${tPeak}) = -16(${tPeak})^2 + ${v0}(${tPeak}) + ${h0}`, annotation: "Evaluate $h(t)$ at that time." },
      { latex: `h(${tPeak}) = ${-16 * tPeak * tPeak} + ${v0 * tPeak} + ${h0}`, annotation: `Square first: $${tPeak}^2 = ${tPeak * tPeak}$. Then multiply.` },
      { latex: `h(${tPeak}) = ${rounded.toFixed(2)}`, annotation: "Add, and write the height to the nearest hundredth." }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

// ---------- UNIT 7: Solving Quadratic Equations ----------

function genU7S1(rng: Rng): RawDraft {
  // Square-Root Property & Zero-Product Property (15% NO_SOLUTION, exact roots, rearrange = 0 before factoring)
  const roll = rng.int(1, 20);
  if (roll <= 3) {
    // 15% negative squared RHS -> NO_SOLUTION
    const a = rng.pick([2, 3]);
    const h = pickInt(rng, -5, 5, [0]);
    const k = rng.int(5, 12);
    const c = k - a * rng.int(2, 5);
    return {
      answerType: "list",
      canonical: "NO_SOLUTION",
      answerLatex: r`\text{No real solution}`,
      promptText: `Solve for all real values of $x$ (enter \`NO_SOLUTION\` if there are no real roots):`,
      promptLatex: `${a}(x ${fmtSigned(-h)})^2 + ${k} = ${c}`,
      hints: [
        `Isolate $(x ${fmtSigned(-h)})^2$ first.`,
        `Can a squared real expression equal a negative number?`
      ],
      steps: [
        { latex: `${a}(x ${fmtSigned(-h)})^2 = ${c} - ${k} = ${c - k}`, annotation: `Subtract ${k} from both sides.` },
        { latex: `(x ${fmtSigned(-h)})^2 = \\frac{${c - k}}{${a}} = ${(c - k) / a}`, annotation: `Divide both sides by ${a}. The right side is negative.` },
        { latex: r`\text{No real solution}`, annotation: "A square of a real number cannot be negative." }
      ]
    };
  }
  if (roll <= 11) {
    // Square-root property with clean integer roots
    const a = rng.pick([2, 3]);
    const h = pickInt(rng, -5, 5, [0]);
    const d = rng.pick([2, 3, 4, 5]);
    const k = pickInt(rng, -8, 8, [0]);
    const c = a * d * d + k;
    const r1 = h - d;
    const r2 = h + d;
    return {
      answerType: "list",
      canonical: `${r1}, ${r2}`,
      answerLatex: `${r1}, ${r2}`,
      promptText: `Solve using the Square-Root Property. Enter both solutions separated by a comma:`,
      promptLatex: `${a}(x ${fmtSigned(-h)})^2 ${fmtSigned(k)} = ${c}`,
      hints: [
        `Isolate $(x ${fmtSigned(-h)})^2$ first.`,
        `Remember BOTH signs when taking the square root: $\\pm ${d}$!`
      ],
      steps: [
        { latex: `${a}(x ${fmtSigned(-h)})^2 = ${c} ${fmtSigned(-k)} = ${c - k}`, annotation: undoPhrase(k) },
        { latex: `(x ${fmtSigned(-h)})^2 = \\frac{${c - k}}{${a}} = ${d * d}`, annotation: `Divide both sides by ${a}.` },
        { latex: `x ${fmtSigned(-h)} = \\pm ${d}`, annotation: `Take the square root of both sides with $\\pm$. Both $${d}$ and $-${d}$ have the square ${d * d}.` },
        { latex: `x = ${-d} ${fmtSigned(h)} = ${r1}, \\quad x = ${d} ${fmtSigned(h)} = ${r2}`, annotation: `${addPhrase(h)} ${h < 0 ? "from" : "to"} both $+${d}$ and $-${d}$.` }
      ],
      misconceptions: [
        { tag: "missing_plus_minus", match: String(r2), feedback: `Don't forget the negative square root! $x ${fmtSigned(-h)} = -${d}$ gives the second solution $x = ${r1}$.` }
      ]
    };
  }

  // Zero-Product Property requiring rearrangement to = 0 first
  const r1 = pickInt(rng, -7, 7, [0]);
  const r2 = pickInt(rng, -7, 7, [0, r1]);
  const b = -(r1 + r2);
  const c = r1 * r2;
  const shift = -c;
  return {
    answerType: "list",
    canonical: `${Math.min(r1, r2)}, ${Math.max(r1, r2)}`,
    answerLatex: `${Math.min(r1, r2)}, ${Math.max(r1, r2)}`,
    promptText: `Solve by factoring (enter both solutions separated by a comma):`,
    promptLatex: `${fmtQuadLatex(1, b, 0)} = ${shift}`,
    hints: [
      `Move all terms to one side so the equation equals $0$ BEFORE factoring.`,
      `Factor $${fmtQuadLatex(1, b, c)} = 0$ and set each factor to $0$.`
    ],
    steps: [
      { latex: `${fmtQuadLatex(1, b, c)} = 0`, annotation: `Set the quadratic equal to $0$ first. ${undoPhrase(shift)}` },
      { annotation: `Find two numbers that multiply to $${c}$ and add to $${b}$. They are $${-r1}$ and $${-r2}$, because $${-r1} \\cdot ${paren(-r2)} = ${c}$ and $${-r1} + ${paren(-r2)} = ${b}$.` },
      { latex: `(x ${fmtSigned(-r1)})(x ${fmtSigned(-r2)}) = 0`, annotation: b === 0 ? "Factor the difference of squares." : "Factor the monic trinomial." },
      { latex: `x ${fmtSigned(-r1)} = 0 \\Rightarrow x = ${r1}, \\quad x ${fmtSigned(-r2)} = 0 \\Rightarrow x = ${r2}`, annotation: "Apply the Zero-Product Property to each factor." }
    ],
    misconceptions: [
      { tag: "quadratic_missing_zero", match: `0, ${-b}`, feedback: "You can only apply the Zero-Product Property when one side equals $0$, not " + shift + "!" }
    ]
  };
}

function genU7S2(rng: Rng): RawDraft {
  // Completing the Square (a=1 with even b in {+-2..+-10}, plus 20% a=2 leading step; vertex conversion or clean roots)
  const evenB = rng.pick([-10, -8, -6, -4, -2, 2, 4, 6, 8, 10]);
  const half = evenB / 2;
  const halfSq = half * half;
  const d = rng.pick([2, 3, 4, 5]);
  const rhs = d * d - halfSq; // x^2 + evenB x = rhs -> (x + half)^2 = d^2
  const r1 = -half - d;
  const r2 = -half + d;
  const scale2 = rng.int(1, 5) === 1;
  const eqLat = scale2
    ? `2x^2 ${fmtCoeffVar(2 * evenB, "x")} = ${2 * rhs}`
    : `x^2 ${fmtCoeffVar(evenB, "x")} = ${rhs}`;

  return {
    answerType: "list",
    canonical: `${r1}, ${r2}`,
    answerLatex: `${r1}, ${r2}`,
    promptText: `Solve by completing the square. Enter both solutions separated by a comma:`,
    promptLatex: eqLat,
    hints: [
      ...(scale2 ? ["First divide every term by $2$ so the leading coefficient is $1$."] : []),
      `Take half of $${evenB}$ (which is $${half}$), square it ($${halfSq}$), and add $${halfSq}$ to BOTH sides.`,
      ...(scale2 ? [] : [`The left side is now $(x ${fmtSigned(half)})^2$. Find $${rhs} + ${halfSq}$ on the right. Then take the square root of both sides, and remember that there are two square roots.`])
    ],
    steps: [
      ...(scale2 ? [{ latex: `x^2 ${fmtCoeffVar(evenB, "x")} = ${rhs}`, annotation: "Divide every term by 2, so the leading coefficient is 1." }] : []),
      { latex: `\\frac{${evenB}}{2} = ${half}, \\quad ${half < 0 ? `(${half})` : half}^2 = ${halfSq}`, annotation: "Take half of the coefficient of $x$, and square it." },
      { latex: `x^2 ${fmtCoeffVar(evenB, "x")} + ${halfSq} = ${rhs} + ${halfSq}`, annotation: `Add ${halfSq} to both sides.` },
      { latex: `(x ${fmtSigned(half)})^2 = ${d * d}`, annotation: `Rewrite the left side as a perfect square. The right side is $${rhs} + ${halfSq} = ${d * d}$.` },
      { latex: `x ${fmtSigned(half)} = \\pm ${d}`, annotation: "Take the square root of both sides with $\\pm$." },
      { latex: `x = -${d} ${fmtSigned(-half)} = ${r1}, \\quad x = ${d} ${fmtSigned(-half)} = ${r2}`, annotation: `Solve for $x$ in both cases. ${undoPhrase(half)}` }
    ],
    misconceptions: [
      { tag: "missing_plus_minus", match: String(r2), feedback: "Include both the $+$ and $-$ branches when taking the square root." }
    ]
  };
}

function genU7S3(rng: Rng, surface: Surface): RawDraft {
  // The Quadratic Formula & Exact Radical Roots (exact simplified radicals: allowedTools: []; applied rounding: ["scientific", "reference-sheet"])
  const applied = (rng.int(0, 1) === 1) && surface !== "drill";
  if (!applied) {
    // Construct ax^2 + bx + c = 0 with clean integer roots or clean exact sum/list of roots
    const a = rng.pick([1, 2, 3]);
    const r1 = pickInt(rng, -5, 5, [0]);
    const r2Num = pickInt(rng, -5, 5, [0, r1 * a]);
    // Roots: r1 and r2Num/a -> a(x - r1)(x - r2Num/a) = (x - r1)(ax - r2Num) = a x^2 - (a r1 + r2Num)x + r1*r2Num
    const b = -(a * r1 + r2Num);
    const c = r1 * r2Num;
    const disc = b * b - 4 * a * c;
    const cShift = -c;
    const r2Str = fracCanon(r2Num, a);
    const r2Lat = fracLatex(r2Num, a);
    return {
      answerType: "list",
      canonical: `${r1}, ${r2Str}`,
      answerLatex: `${r1},\\ ${r2Lat}`,
      studyTools: [],
      promptText: `Solve using the Quadratic Formula (enter both exact solutions separated by a comma):`,
      promptLatex: `${fmtQuadLatex(a, b, 0)} = ${cShift}`,
      hints: [
        `First rewrite in standard form $= 0$: $${fmtQuadLatex(a, b, c)} = 0$.`,
        r`Compute the discriminant $\Delta = b^2 - 4ac = ${disc}$.`
      ],
      steps: [
        { latex: `${fmtQuadLatex(a, b, c)} = 0`, annotation: `Move $${cShift}$ to the left so $a = ${a}, b = ${b}, c = ${c}$.` },
        { latex: `\\Delta = (${b})^2 - 4(${a})(${c}) = ${b * b} ${fmtSigned(-4 * a * c)} = ${disc}`, annotation: "Compute the discriminant carefully with parentheses around $b$." },
        { latex: `x = \\frac{${-b} \\pm \\sqrt{${disc}}}{2(${a})} = \\frac{${-b} \\pm ${Math.round(Math.sqrt(disc))}}{${2 * a}}`, annotation: `Put the values into the Quadratic Formula. $\\sqrt{${disc}} = ${Math.round(Math.sqrt(disc))}$.` },
        ...[-1, 1].map((s) => {
          const root = Math.round(Math.sqrt(disc));
          return { latex: `x = \\frac{${-b} ${fmtSigned(s * root)}}{${2 * a}} = ${fracWork(-b + s * root, 2 * a)}`, annotation: s < 0 ? "Simplify the branch with the minus sign." : "Simplify the branch with the plus sign." };
        })
      ]
    };
  }

  // Applied hundredths rounding with Quadratic Formula (non-square discriminant -> positive physical time root)
  const v0 = rng.pick([28, 36, 44, 52]);
  const h0 = rng.pick([6, 10, 14, 18]);
  // -16t^2 + v0 t + h0 = 0 -> 16t^2 - v0 t - h0 = 0
  const disc = v0 * v0 + 64 * h0;
  const tLand = (v0 + Math.sqrt(disc)) / 32;
  const rounded = Math.round(tLand * 100) / 100;
  const scaffold: WordScaffold = {
    targetPrompt: "Find the time $t > 0$ when the object hits the ground ($h = 0$).",
    targetQuantity: "landing time $t$",
    targetUnits: "seconds",
    noisePhrases: [],
    cluePhrases: [
      { text: `Height $h(t) = -16t^2 + ${v0}t + ${h0}$`, role: "quadratic model", mathPiece: `-16t^2 + ${v0}t + ${h0} = 0` },
      { text: "hits the ground", role: "$h(t) = 0$", mathPiece: "h = 0" }
    ],
    varPrompt: "Which of the two Quadratic Formula roots makes physical sense here?",
    varOptions: [
      { label: "The positive time root ($t > 0$)", correct: true },
      { label: "The negative time root ($t < 0$)", correct: false }
    ],
    concreteCheck: { prompt: "What height value represents the ground?", answer: "0" },
    translationSteps: [{ english: "Set height to 0 and apply Quadratic Formula", mathLatex: `-16t^2 + ${v0}t + ${h0} = 0` }],
    modelCanonical: rounded.toFixed(2),
    modelLatex: r`t = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`,
    unitLabel: "seconds",
    sanityQuestion: "Must elapsed time after launch be positive?",
    sanityAnswer: "Yes. The clock starts at $t = 0$, so a negative root cannot be the landing time.",
    unitTrapCheck: "Round to the nearest hundredth (two decimal places)."
  };

  return {
    answerType: "decimal",
    canonical: rounded.toFixed(2),
    answerLatex: rounded.toFixed(2),
    tolerance: 0.02,
    studyTools: ["scientific", "reference-sheet"],
    promptText: `An object's height (in feet) after $t$ seconds is $h(t) = -16t^2 + ${v0}t + ${h0}$. Use the Quadratic Formula to find when it hits the ground ($h = 0$), rounded to the nearest hundredth of a second.`,
    hints: [
      `Set $-16t^2 + ${v0}t + ${h0} = 0$ with $a = -16$, $b = ${v0}$, $c = ${h0}$.`,
      `Discard the negative root because time $t > 0$.`
    ],
    steps: [
      { latex: `-16t^2 + ${v0}t + ${h0} = 0`, annotation: `Set height equal to $0$. Here $a = -16$, $b = ${v0}$ and $c = ${h0}$.` },
      { latex: `\\Delta = (${v0})^2 - 4(-16)(${h0}) = ${v0 * v0} + ${64 * h0} = ${disc}`, annotation: "Compute the discriminant (watch the double negative)." },
      { latex: `\\sqrt{${disc}} ${Number.isInteger(Math.sqrt(disc)) ? `= ${Math.sqrt(disc)}` : `\\approx ${Math.sqrt(disc).toFixed(4)}`}`, annotation: "Take the square root with a calculator." },
      { latex: `\\frac{-${v0} + \\sqrt{${disc}}}{2(-16)} \\approx ${((-v0 + Math.sqrt(disc)) / -32).toFixed(2)}`, annotation: "The branch with the plus sign gives a negative time. Reject it, because the clock starts at 0." },
      { latex: `t = \\frac{-${v0} - \\sqrt{${disc}}}{2(-16)} = \\frac{${v0} + \\sqrt{${disc}}}{32} \\approx ${rounded.toFixed(2)}`, annotation: "Keep the positive time root and round to two decimal places." }
    ],
    wordScaffold: surface === "study" ? scaffold : null
  };
}

function genU7S4(rng: Rng): RawDraft {
  // The Discriminant & Number of Real Solutions (negative a, c traps; classify 2 real, 1 tangent, 0 real)
  const target = rng.pick([2, 1, 0] as const);
  let a = 1, b = 4, c = 4;
  if (target === 1) {
    const m = rng.pick([1, 2, 3]);
    const k = rng.pick([-3, -2, 2, 3, 4]);
    a = m * m;
    b = 2 * m * k;
    c = k * k;
  } else if (target === 2) {
    a = rng.pick([-2, -1, 2, 3]);
    b = pickInt(rng, -5, 5, [0]);
    c = a > 0 ? -rng.int(1, 5) : rng.int(1, 5); // opposite signs guarantee -4ac > 0!
  } else {
    a = rng.pick([1, 2, 3]);
    b = rng.pick([-4, -2, 2, 4]);
    c = Math.floor((b * b) / (4 * a)) + rng.int(2, 5);
  }
  const disc = b * b - 4 * a * c;
  const eqLat = `${fmtQuadLatex(a, b, c)} = 0`;
  // All three classifications are written the same way, so no choice stands out.
  const TWO = r`2 distinct real solutions ($\Delta > 0$)`;
  const ONE = r`1 repeated real solution ($\Delta = 0$)`;
  const NONE = r`0 real solutions ($\Delta < 0$)`;
  const correctLabel = target === 2 ? TWO : target === 1 ? ONE : NONE;

  const choices = buildChoices(rng, [
    { label: correctLabel, latex: null, isCorrect: true },
    {
      label: target === 2 ? NONE : TWO,
      latex: null,
      isCorrect: false,
      misconceptionTag: "sign_flip_point_slope",
      feedback: `Check the sign of $-4ac$: $\\Delta = (${b})^2 - 4(${a})(${c}) = ${disc}$.`
    },
    {
      label: target === 1 ? NONE : ONE,
      latex: null,
      isCorrect: false,
      misconceptionTag: "quadratic_missing_zero",
      feedback: `$\\Delta = 0$ gives 1 repeated root; here $\\Delta = ${disc}$.`
    },
    {
      label: "Infinitely many real solutions",
      latex: null,
      isCorrect: false,
      misconceptionTag: "quadratic_missing_zero",
      feedback: "A non-zero quadratic equation has at most 2 real roots."
    }
  ]);

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    promptText: `Use the discriminant $\\Delta = b^2 - 4ac$ to classify the real solutions of $${eqLat}$:`,
    hints: [`Evaluate $(${b})^2 - 4(${a})(${c})$ carefully, keeping negative signs in parentheses.`,
        `$(${b})^2$ is $${b * b}$, and $-4(${a})(${c})$ is $${-4 * a * c > 0 ? "+" : ""}${-4 * a * c}$. Add them. Positive means two real solutions, zero means one, and negative means none.`],
    steps: [
      { latex: `\\Delta = (${b})^2 - 4(${a})(${c})`, annotation: `Read $a = ${a}$, $b = ${b}$ and $c = ${c}$ from the equation, and substitute.` },
      { latex: `\\Delta = ${b * b} ${fmtSigned(-4 * a * c)} = ${disc}`, annotation: `Compute the discriminant: $(${b})^2 = ${b * b}$ and $-4(${a})(${c}) = ${-4 * a * c}$.` },
      { latex: disc === 0 ? `\\sqrt{0} = 0` : `${disc} ${disc > 0 ? ">" : "<"} 0`, annotation: disc === 0 ? "Adding 0 and subtracting 0 in the Quadratic Formula give the same number." : disc > 0 ? `The square root of ${disc} is a positive number, so adding it and subtracting it give two different solutions.` : `No real number has the square $${disc}$, so the Quadratic Formula gives no real solution.` },
      { annotation: target === 1 ? `${correctLabel}. The parabola is tangent to the $x$-axis.` : `${correctLabel}. The parabola ${target === 2 ? "crosses the $x$-axis twice" : "never meets the $x$-axis"}.` }
    ]
  };
}

type QuadraticMethod = "Square-Root Property" | "Factoring (Zero-Product)" | "Completing the Square" | "Quadratic Formula";

const FIRST_QUADRATICS: readonly StrategyCase<QuadraticMethod>[] = [
    { best: "Square-Root Property", expr: "3(x - 4)^2 - 27 = 0", why: "There is only one squared binomial term and no lone linear $x$-term, so isolating the square and taking $\\pm\\sqrt{}$ is fastest." },
    { best: "Factoring (Zero-Product)", expr: "x^2 - 5x - 14 = 0", why: "Monic quadratic with clean integer factor pair $(-7, 2)$ factors immediately as $(x - 7)(x + 2) = 0$." },
    { best: "Completing the Square", expr: "x^2 + 6x = 5", why: "Leading coefficient $a = 1$ with even $b = 6$ and non-factorable integers makes adding $(6/2)^2 = 9$ effortless." },
    { best: "Quadratic Formula", expr: "3x^2 - 5x - 4 = 0", why: "Leading coefficient $a = 3$, odd $b = -5$, and non-square discriminant $\\Delta = 73$ make the Quadratic Formula the cleanest route." }
];

/** A quadratic equation with real solutions whose form points to exactly one method. */
function makeQuadratic(rng: Rng, best: QuadraticMethod): StrategyCase<QuadraticMethod> {
  const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));
  for (let attempt = 0; attempt < 100; attempt++) {
    if (best === "Square-Root Property") {
      const [a, h, root] = [rng.int(2, 5), pickInt(rng, -7, 7, [0]), rng.int(2, 6)];
      return { best, expr: `${a}(${fmtShift("x", -h)})^2 - ${a * root * root} = 0`, why: "There is only one squared binomial term and no lone linear $x$-term, so isolating the square and taking $\\pm\\sqrt{}$ is fastest." };
    }
    if (best === "Factoring (Zero-Product)") {
      const [p, q] = [pickInt(rng, -9, 9, [0]), pickInt(rng, -9, 9, [0])];
      // An odd middle coefficient keeps completing the square from being just as quick.
      if ((p + q) % 2 === 0 || Math.abs(p * q) > 45) continue;
      return { best, expr: `${fmtQuadLatex(1, p + q, p * q)} = 0`, why: `Monic quadratic with clean integer factor pair $(${p}, ${q})$ factors immediately as $(${fmtShift("x", p)})(${fmtShift("x", q)}) = 0$.` };
    }
    if (best === "Completing the Square") {
      const [half, c] = [pickInt(rng, -6, 6, [-1, 0, 1]), pickInt(rng, -9, 15, [0])];
      const total = half * half + c;
      if (total <= 1 || isSquare(total)) continue;
      return { best, expr: `x^2 ${fmtCoeffVar(2 * half, "x")} = ${c}`, why: `Leading coefficient $a = 1$ with even $b = ${2 * half}$ and non-factorable integers makes adding $(${2 * half}/2)^2 = ${half * half}$ effortless.` };
    }
    const [a, b, c] = [rng.int(2, 5), pickInt(rng, -9, 9, [-8, -6, -4, -2, 0, 2, 4, 6, 8]), pickInt(rng, -8, 8, [0])];
    const disc = b * b - 4 * a * c;
    if (disc <= 0 || isSquare(disc) || gcd(gcd(a, b), c) > 1) continue;
    return { best, expr: `${fmtQuadLatex(a, b, c)} = 0`, why: `Leading coefficient $a = ${a}$, odd $b = ${b}$, and non-square discriminant $\\Delta = ${disc}$ make the Quadratic Formula the cleanest route.` };
  }
  return FIRST_QUADRATICS.find((c) => c.best === best)!;
}

function genU7S5(rng: Rng): RawDraft {
  // Choosing the Smartest Quadratic Strategy (4 tiles)
  const picked = rng.int(1, 12) === 1 ? rng.pick(FIRST_QUADRATICS) : makeQuadratic(rng, rng.pick(FIRST_QUADRATICS).best);
  const tiles = ["Square-Root Property", "Factoring (Zero-Product)", "Completing the Square", "Quadratic Formula"] as const;
  const choices = buildChoices(
    rng,
    tiles.map((t) => ({
      label: t,
      latex: null,
      isCorrect: t === picked.best,
      misconceptionTag: t === picked.best ? null : "quadratic_missing_zero",
      feedback: t === picked.best ? `Correct! ${picked.why}` : `${picked.best} is the cleanest route here: ${picked.why}`
    }))
  );

  return {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    promptText: `Which method is the smartest first move to solve this quadratic equation?`,
    promptLatex: picked.expr,
    hints: ["Check in order: isolated square -> quick factoring -> $a=1$ even $b$ completing the square -> Quadratic Formula.",
        `Look at $${picked.expr}$. Is the only $x$ inside a squared group? If not, move everything to one side. Can you find two whole numbers that multiply to the last number and add to the number in front of $x$? If not, look at whether $x^2$ stands alone and the number in front of $x$ is even.`],
    steps: quadraticSteps(picked)
  };
}

function genU7S6(rng: Rng): RawDraft {
  // Linear-Quadratic Systems: 2 intersections, 1 tangent, or NO_SOLUTION (15%)
  const roll = rng.int(1, 20);
  if (roll <= 3) {
    // 15% NO_SOLUTION (parabola y = x^2 + c above line y = k with k < c)
    const c = rng.int(3, 6);
    const k = rng.int(-3, c - 2);
    return {
      answerType: "list",
      canonical: "NO_SOLUTION",
      answerLatex: r`\text{No real solution}`,
      promptText: `Find the $x$-coordinate(s) where the parabola and line intersect (enter \`NO_SOLUTION\` if they do not intersect):`,
      promptLatex: `\\begin{cases} y = x^2 + ${c} \\\\ y = ${k} \\end{cases}`,
      hints: [`Set $x^2 + ${c} = ${k}$ and solve for $x^2$.`,
        `Subtract $${c}$ from both sides. Can the square of a real number equal what is left?`],
      steps: [
        { latex: `x^2 + ${c} = ${k}`, annotation: "Set the two $y$-expressions equal." },
        { latex: `x^2 = ${k} - ${c} = ${k - c}`, annotation: `Subtract ${c} from both sides to isolate $x^2$.` },
        { latex: r`\text{No real solution}`, annotation: `Because $x^2 = ${k - c} < 0$, the line lies below the parabola's vertex.` }
      ]
    };
  }

  // Clean factorable intersection: x^2 + bx + c = m x + k -> (x - r1)(x - r2) = 0
  const r1 = pickInt(rng, -4, 4, [0]);
  const isTangent = roll <= 6;
  const r2 = isTangent ? r1 : pickInt(rng, -4, 5, [0, r1]);
  const m = rng.pick([-2, -1, 1, 2, 3]);
  const k = pickInt(rng, -4, 4, [0]);
  const b = m - (r1 + r2);
  const c = k + r1 * r2;
  const parabLat = fmtQuadLatex(1, b, c);
  const lineLat = `${fmtCoeffVar(m, "x", true)} ${fmtSigned(k)}`;

  if (isTangent) {
    const y1 = m * r1 + k;
    // Stretch the window when the tangent point sits near or past the usual -10 to 10 view, so the point is always drawn.
    const yLo = Math.min(-10, 2 * Math.floor((y1 - 4) / 2));
    const yHi = Math.max(10, 2 * Math.ceil((y1 + 4) / 2));
    const c1 = sampleCurve((x) => x * x + b * x + c, -6, 6, 49, [yLo - 2, yHi + 2]);
    const c2 = sampleCurve((x) => m * x + k, -6, 6, 25, [yLo - 2, yHi + 2]);
    return {
      answerType: "ordered_pair",
      canonical: `(${r1}, ${y1})`,
      answerLatex: `(${r1}, ${y1})`,
      promptText: `The line is tangent to the parabola at a single point. Find the intersection point $(x, y)$:`,
      promptLatex: `\\begin{cases} y = ${parabLat} \\\\ y = ${lineLat} \\end{cases}`,
      visual: {
        type: "coord-plane",
        xRange: [-6, 6],
        yRange: [yLo, yHi],
        gridStep: 2,
        points: [],
        curves: [
          { points: c1, tone: "primary", dashed: false },
          { points: c2, tone: "secondary", dashed: false }
        ],
        regions: []
      },
      hints: ["Set both $y$-expressions equal, move all terms to one side ($= 0$), and factor.",
        `You get $${fmtQuadLatex(1, -(r1 + r2), r1 * r2)} = 0$, which is a perfect square. Find $x$, and then put it into $y = ${lineLat}$.`],
      steps: [
        { latex: `${parabLat} = ${lineLat}`, annotation: "Substitute the linear expression for $y$." },
        { latex: `${fmtQuadLatex(1, -(r1 + r2), r1 * r2)} = 0`, annotation: moveNote(b, c, m, k) },
        { latex: `(x ${fmtSigned(-r1)})^2 = 0`, annotation: `Factor the perfect square. The number $${-r1}$ works because $${-r1} \\cdot ${paren(-r1)} = ${r1 * r1}$ and $${-r1} + ${paren(-r1)} = ${-2 * r1}$.` },
        { latex: `x = ${r1}`, annotation: undoPhrase(-r1) },
        { latex: `y = ${fmtSubstituted(m, r1)} ${fmtSigned(k)} = ${y1} \\Rightarrow (${r1}, ${y1})`, annotation: "Plug $x$ into the linear equation to get $y$." }
      ]
    };
  }

  return {
    answerType: "list",
    canonical: `${Math.min(r1, r2)}, ${Math.max(r1, r2)}`,
    answerLatex: `${Math.min(r1, r2)}, ${Math.max(r1, r2)}`,
    promptText: `Find both $x$-coordinates where the parabola and line intersect (separated by a comma):`,
    promptLatex: `\\begin{cases} y = ${parabLat} \\\\ y = ${lineLat} \\end{cases}`,
    hints: ["Set both equations equal, move everything to one side ($= 0$), and factor.",
        `You get $${fmtQuadLatex(1, -(r1 + r2), r1 * r2)} = 0$. Which two numbers multiply to $${r1 * r2}$ and add to $${-(r1 + r2)}$?`],
    steps: [
      { latex: `${parabLat} = ${lineLat}`, annotation: "Equate both expressions for $y$." },
      { latex: `${fmtQuadLatex(1, -(r1 + r2), r1 * r2)} = 0`, annotation: moveNote(b, c, m, k) },
      { latex: `(x ${fmtSigned(-r1)})(x ${fmtSigned(-r2)}) = 0`, annotation: `Factor. The numbers $${-r1}$ and $${-r2}$ work because $${-r1} \\cdot ${paren(-r2)} = ${r1 * r2}$ and $${-r1} + ${paren(-r2)} = ${-(r1 + r2)}$.` },
      { latex: `x = ${Math.min(r1, r2)},\\ ${Math.max(r1, r2)}`, annotation: "Set each factor equal to 0 and solve for both $x$-values." }
    ]
  };
}

// Keep unused imports clean (simplifySqrtParts/fmtRadical* used if needed, remove if unused via TS check)
void simplifySqrtParts;
void fmtRadicalCanon;
void fmtRadicalLatex;

export const U5_U7_GENERATORS: Record<string, SkillGenerator> = {
  "U5.S1": (rng) => genU5S1(rng),
  "U5.S2": (rng) => genU5S2(rng),
  "U5.S3": (rng) => genU5S3(rng),
  "U5.S4": (rng) => genU5S4(rng),
  "U5.S5": (rng) => genU5S5(rng),
  "U5.S6": (rng) => genU5S6(rng),
  "U5.S7": (rng) => genU5S7(rng),
  "U6.S1": (rng) => genU6S1(rng),
  "U6.S2": (rng) => genU6S2(rng),
  "U6.S3": (rng) => genU6S3(rng),
  "U6.S4": (rng) => genU6S4(rng),
  "U6.S5": (rng, surface) => genU6S5(rng, surface),
  "U7.S1": (rng) => genU7S1(rng),
  "U7.S2": (rng) => genU7S2(rng),
  "U7.S3": (rng, surface) => genU7S3(rng, surface),
  "U7.S4": (rng) => genU7S4(rng),
  "U7.S5": (rng) => genU7S5(rng),
  "U7.S6": (rng) => genU7S6(rng)
};
