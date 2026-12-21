/**
 * Mock Algebra: a small, dev/test-only cartridge that exercises every Study / Drill path without a real course.
 * Three linear units (U1 → U2 → U3) with free-response, choice, multi-select, SAT-style SPR and word-problem skills,
 * one written lesson, and a Form A gate per unit. Deterministic: every number comes from `createRng(seed)`.
 * Never listed in production (`devOnly` in `courses/registry.ts`).
 */
import {
  ProblemObjectSchema,
  defineCourse,
  type AssessmentConfig,
  type CourseEngine,
  type GeneratedAssessment,
  type GenerateOptions,
  type Lesson,
  type ProblemObject,
  type Surface
} from "@vdm/contracts";
import { createRng, hashSeed, type Rng } from "@vdm/math-kernel";
import { LESSON } from "../../../packages/core/dev/fixtures.ts";

const COURSE_ID = "fixture-algebra";

const SKILLS = {
  "M1.S1": { unit: "U1", concept: "alg.linear.one_step", title: "One-Step Equations" },
  "M1.S2": { unit: "U1", concept: "alg.linear.two_step", title: "Two-Step Equations" },
  "M2.S1": { unit: "U2", concept: "alg.lines.slope", title: "Slope from Two Points" },
  "M2.S2": { unit: "U2", concept: "num.factors.divisors", title: "Divisors" },
  "M3.S1": { unit: "U3", concept: "alg.linear.fraction_solutions", title: "Fraction Solutions" },
  "M3.S2": { unit: "U3", concept: "alg.linear.word_problems", title: "Fee-Plus-Rate Word Problems" }
} as const;
type SkillId = keyof typeof SKILLS;

const config = {
  id: COURSE_ID,
  title: "Mock Algebra",
  subject: "math" as const,
  syncPrefix: "MOCK",
  version: "0.1.0",
  desmosUrl: "https://www.desmos.com/testing/collegeboard/graphing",
  defaultTools: ["scientific" as const],
  units: [
    { id: "U1", number: 1, title: "Solving Equations", skills: skillList("U1") },
    { id: "U2", number: 2, title: "Lines and Factors", skills: skillList("U2") },
    { id: "U3", number: 3, title: "Applications", skills: skillList("U3") }
  ],
  diagnostic: { enabled: true, assessmentId: "DIAG", seedsMastery: true },
  assessments: [
    ...["U1", "U2", "U3"].map((u, i) => ({
      id: u,
      type: "unit" as const,
      title: `Unit ${i + 1} Check`,
      unitId: u,
      skillIds: skillList(u).map((s) => s.id),
      itemCount: 6,
      spiralTailCount: i === 0 ? 0 : 2,
      // Unit 2 exercises Part A (no calculator, locks on advance) / Part B (calculator) gating.
      sections:
        u === "U2"
          ? [
              { id: "PA", title: "Part A · No Calculator", itemStart: 1, itemEnd: 3, allowedTools: [], timeLimitMinutes: null, lockOnAdvance: true, instructions: "No calculator on this part." },
              { id: "PB", title: "Part B · Calculator", itemStart: 4, itemEnd: 6, allowedTools: ["desmos", "scientific"], timeLimitMinutes: null, lockOnAdvance: false, instructions: "" }
            ]
          : []
    })),
    {
      id: "DIAG",
      type: "diagnostic" as const,
      title: "Placement Diagnostic",
      skillIds: Object.keys(SKILLS),
      itemCount: 6,
      spiralTailCount: 0,
      sections: []
    },
    {
      // Adaptive two-stage mock: Module 1 routes to an easier or harder Module 2 (see `scorer`).
      id: "MOCK1",
      type: "mock-exam" as const,
      title: "Adaptive Mock Exam",
      skillIds: Object.keys(SKILLS),
      itemCount: 12,
      spiralTailCount: 0,
      timeLimitMinutes: null,
      scoreScale: { min: 200, max: 800, step: 10, bandHalfWidth: 30, scoredCount: 8, label: "Mock Scaled Score", anchors: [[0, 200], [0.5, 500], [1, 800]] },
      sections: [
        { id: "M1", title: "Module 1", itemStart: 1, itemEnd: 4, allowedTools: ["desmos"], timeLimitMinutes: 8, lockOnAdvance: true, instructions: "" },
        { id: "M2E", title: "Module 2", itemStart: 5, itemEnd: 8, allowedTools: ["desmos"], timeLimitMinutes: 8, lockOnAdvance: true, instructions: "" },
        { id: "M2H", title: "Module 2", itemStart: 9, itemEnd: 12, allowedTools: ["desmos"], timeLimitMinutes: 8, lockOnAdvance: true, instructions: "" }
      ]
    }
  ]
};

function skillList(unit: string) {
  return (Object.keys(SKILLS) as SkillId[])
    .filter((id) => SKILLS[id].unit === unit)
    .map((id) => ({ id, title: SKILLS[id].title, conceptId: SKILLS[id].concept }));
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

function base(skillId: SkillId, seed: number, surface: Surface) {
  const s = SKILLS[skillId];
  return {
    id: `${skillId}:${seed}`,
    skillId,
    conceptId: s.concept,
    unit: s.unit,
    seed,
    surface,
    allowedTools: surface === "drill" ? [] : ["desmos", "scientific"]
  };
}

function oneStep(rng: Rng) {
  const x = rng.int(-9, 12);
  const b = rng.int(2, 15);
  return {
    itemType: "free_response",
    answerType: "integer",
    promptText: "Solve for $x$.",
    promptLatex: `x + ${b} = ${x + b}`,
    answer: { type: "integer", canonical: String(x), latex: String(x), meta: { requiredForm: "integer" } },
    hints: [`What number is added to $x$?`, `Subtract $${b}$ from both sides.`],
    steps: [{ latex: `x = ${x + b} - ${b} = ${x}`, annotation: `Subtract ${b} from both sides.` }]
  };
}

function twoStep(rng: Rng, faded: boolean) {
  const a = rng.int(2, 9);
  const x = rng.int(-6, 9);
  const b = rng.int(1, 12);
  const c = a * x + b;
  return {
    itemType: "free_response",
    answerType: "integer",
    promptText: "Solve for $x$.",
    promptLatex: `${a}x + ${b} = ${c}`,
    answer: { type: "integer", canonical: String(x), latex: String(x), meta: { requiredForm: "integer" } },
    hints: [`Undo the $+${b}$ first.`, `Then divide both sides by $${a}$.`],
    steps: [
      { latex: `${a}x = ${c - b}`, annotation: `Subtract ${b} from both sides.` },
      { latex: `x = ${x}`, annotation: `Divide both sides by ${a}.` }
    ],
    fadedSteps: faded
      ? {
          steps: [
            { latex: `${a}x + ${b} = ${c}`, annotation: "Start from the equation." },
            { latex: `${a}x = ${c - b}`, annotation: `Subtract ${b}.` },
            { latex: `x = ${x}`, annotation: `Divide by ${a}.` }
          ],
          shownStepCounts: [2, 1]
        }
      : null
  };
}

function slope(rng: Rng) {
  const m = rng.int(2, 6);
  const b = rng.int(-4, 4);
  const x1 = rng.int(-3, 1);
  const x2 = x1 + rng.int(1, 3);
  const y1 = m * x1 + b;
  const y2 = m * x2 + b;
  const opts = [
    { v: -m, tag: "slope_sign_flip", fb: "Rise over run: subtract the $y$-values in the same order as the $x$-values." },
    { v: m, tag: null, fb: "" },
    { v: m + 1, tag: "off_by_one_rise", fb: "Recount the rise between the two points." },
    { v: m + 3, tag: "run_over_rise", fb: "Slope is the change in $y$ over the change in $x$." }
  ].sort((p, q) => p.v - q.v);
  const letters = ["A", "B", "C", "D"];
  return {
    itemType: "choice",
    answerType: "choice",
    promptText: `What is the slope of the line through $(${x1}, ${y1})$ and $(${x2}, ${y2})$?`,
    answer: { type: "choice", canonical: letters[opts.findIndex((o) => o.v === m)] },
    choices: opts.map((o, i) => ({ id: letters[i], label: "", latex: String(o.v), isCorrect: o.v === m, misconceptionTag: o.tag, feedback: o.fb })),
    hints: ["Slope is $\\frac{y_2 - y_1}{x_2 - x_1}$."],
    steps: [{ latex: `\\frac{${y2} - (${y1})}{${x2} - (${x1})} = ${m}`, annotation: "Rise over run." }]
  };
}

function divisors(rng: Rng) {
  const n = rng.pick([12, 15, 18, 20, 30, 36]);
  const options = ["2", "3", "4", "5", "6", "none"];
  const hits = options.filter((o) => o !== "none" && n % Number(o) === 0);
  return {
    itemType: "multi_select",
    answerType: "multi_select",
    promptText: `Which numbers divide $${n}$ evenly? Select all that apply.`,
    answer: { type: "multi_select", canonical: hits.length ? hits.join(", ") : "none" },
    multiSelectOptions: options,
    hints: [`Try dividing $${n}$ by each option.`],
    steps: [{ latex: hits.map((h) => `${n} \\div ${h} = ${n / Number(h)}`).join(",\\; "), annotation: "Each of these divides with no remainder." }]
  };
}

function fractionSolution(rng: Rng) {
  let a = 2;
  let num = 3;
  for (let attempt = 0; attempt < 100; attempt++) {
    a = rng.int(2, 6);
    num = rng.int(3, 29);
    if (num % a !== 0) break;
    if (attempt === 99) {
      a = 2;
      num = 7;
    }
  }
  const b = rng.int(1, Math.max(1, num - 1));
  const c = num - b;
  const g = gcd(num, a);
  const canonical = `${num / g}/${a / g}`;
  return {
    itemType: "sat_spr",
    answerType: "sat_spr",
    promptText: `If $${a}x - ${b} = ${c}$, what is the value of $x$?`,
    answer: { type: "sat_spr", canonical, latex: `\\frac{${num / g}}{${a / g}}` },
    hints: [`Add $${b}$ to both sides.`, `Divide by $${a}$ and simplify the fraction.`],
    steps: [
      { latex: `${a}x = ${num}`, annotation: `Add ${b} to both sides.` },
      { latex: `x = \\frac{${num / g}}{${a / g}}`, annotation: `Divide by ${a}.` }
    ]
  };
}

function feePlusRate(rng: Rng) {
  const fee = rng.pick([20, 25, 30, 40, 50]);
  const rate = rng.pick([15, 18, 22, 25, 35]);
  const months = rng.int(3, 12);
  const total = fee + rate * months;
  return {
    itemType: "free_response",
    answerType: "integer",
    promptText: `A gym charges a \\$${fee} sign-up fee plus \\$${rate} per month. Maya has paid \\$${total} in total, and the gym is open every day. How many months has she been a member?`,
    answer: { type: "integer", canonical: String(months) },
    hints: ["Take out the one-time fee first.", `Divide what is left by \\$${rate}.`],
    steps: [
      { latex: `${fee} + ${rate}m = ${total}`, annotation: "Fee plus rate times months equals the total." },
      { latex: `m = \\frac{${total} - ${fee}}{${rate}} = ${months}`, annotation: "Subtract the fee, then divide." }
    ],
    wordScaffold: {
      targetPrompt: "What does the question ask for?",
      targetQuantity: "the number of months",
      targetUnits: "months",
      noisePhrases: ["the gym is open every day"],
      cluePhrases: [
        { text: `\\$${fee} sign-up fee`, role: "start", mathPiece: String(fee) },
        { text: `\\$${rate} per month`, role: "rate", mathPiece: `${rate}m` },
        { text: `\\$${total} in total`, role: "constraint", mathPiece: `= ${total}` }
      ],
      varPrompt: "Which letter should stand for the unknown?",
      varOptions: [
        { label: "$m$ = number of months", correct: true },
        { label: "$m$ = cost per month", correct: false }
      ],
      concreteCheck: { prompt: `If she had been a member for 2 months, what would she have paid?`, answer: String(fee + rate * 2) },
      translationSteps: [
        { english: "sign-up fee", mathLatex: String(fee) },
        { english: "plus rate per month", mathLatex: `+ ${rate}m` },
        { english: "is the total", mathLatex: `= ${total}` }
      ],
      modelCanonical: `${fee}+${rate}m=${total}`,
      modelLatex: `${fee} + ${rate}m = ${total}`,
      unitLabel: "months",
      sanityQuestion: "Is the answer a whole number of months?",
      sanityAnswer: "yes"
    }
  };
}

function generate(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  if (!(skillId in SKILLS)) throw new Error(`Unknown skill ${skillId}`);
  const id = skillId as SkillId;
  const rng = createRng(seed);
  const body =
    id === "M1.S1"
      ? oneStep(rng)
      : id === "M1.S2"
        ? twoStep(rng, options.surface === "study")
        : id === "M2.S1"
          ? slope(rng)
          : id === "M2.S2"
            ? divisors(rng)
            : id === "M3.S1"
              ? fractionSolution(rng)
              : feePlusRate(rng);
  return ProblemObjectSchema.parse({ ...base(id, seed, options.surface), ...body });
}

const engine: CourseEngine = {
  generate,
  generateTwin: (p) => generate(p.skillId, hashSeed(`${p.skillId}:${p.seed}:twin`), { surface: p.surface }),
  generateAssessment(a: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessment {
    const items = Array.from({ length: a.itemCount }, (_, i) => {
      const skillId = a.skillIds[i % a.skillIds.length]!;
      return { index: i + 1, problem: generate(skillId, hashSeed(`${seed}:${i}`), { surface }) };
    });
    return { assessmentId: a.id, form, seed, items };
  }
};

/** Mock adaptive routing: 3 or more of 4 correct on Module 1 serves the harder Module 2. */
const scorer = {
  routeNextSection: (input: { assessmentId: string; completedSectionId: string; correct: number; total: number }) =>
    input.assessmentId === "MOCK1" && input.completedSectionId === "M1" ? (input.correct >= 3 ? "M2H" : "M2E") : null,
  scaledScore: (input: { assessmentId: string; correct: number; total: number }) =>
    input.assessmentId === "MOCK1" && input.total > 0 ? 200 + Math.round(((input.correct / input.total) * 600) / 10) * 10 : null
};

const LESSONS: Record<string, Record<string, Lesson>> = {
  U1: { "M1.S2": { ...LESSON, id: "M1.S2", unit: "U1" } }
};

export default defineCourse({
  config: config as never,
  engine,
  scorer,
  lessons: async (unitId) => LESSONS[unitId] ?? {},
  tools: { referenceSheet: { title: "Reference Sheet", bullets: ["Slope: $m = \\frac{y_2 - y_1}{x_2 - x_1}$"] } },
  watchoutLabels: {
    slope_sign_flip: "Subtract coordinates in the same order (rise over run).",
    run_over_rise: "Slope is rise over run, not run over rise."
  }
});
