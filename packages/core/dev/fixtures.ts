/**
 * Development/test fixtures: one valid ProblemObject per item type, a deterministic stub engine and a lesson.
 * Imported only by tests and the dev-only workbench (never by production code paths).
 */
import { LessonSchema, ProblemObjectSchema, type CourseEngine, type DesmosGuide, type Lesson, type ProblemObject, type ReferenceSheet } from "@vdm/contracts";
import { createRng } from "@vdm/math-kernel";
import { SAMPLE_PROOF } from "./geometry-samples.ts";

const base = {
  conceptId: "alg.linear.one_step",
  unit: "U1",
  surface: "study" as const,
  allowedTools: ["desmos", "scientific", "reference-sheet"]
};

function linearParts(seed: number) {
  const rng = createRng(seed);
  const a = rng.int(2, 9);
  const x = rng.int(-6, 9);
  const b = rng.int(1, 12);
  return { a, x, b, c: a * x + b };
}

export function linearProblem(seed: number, overrides: Record<string, unknown> = {}): ProblemObject {
  const { a, x, b, c } = linearParts(seed);
  return ProblemObjectSchema.parse({
    ...base,
    id: `S-LIN:${seed}`,
    skillId: "S-LIN",
    seed,
    itemType: "free_response",
    answerType: "integer",
    promptText: "Solve for $x$.",
    promptLatex: `${a}x + ${b} = ${c}`,
    answer: { type: "integer", canonical: String(x), latex: String(x) },
    hints: [`Undo the $+${b}$ first.`, `Then divide both sides by $${a}$.`],
    steps: [
      { latex: `${a}x = ${c - b}`, annotation: `Subtract ${b} from both sides.` },
      { latex: `x = ${x}`, annotation: `Divide both sides by ${a}.` }
    ],
    ...overrides
  });
}

export function fadedProblem(seed: number): ProblemObject {
  const { a, x, b, c } = linearParts(seed);
  return linearProblem(seed, {
    id: `S-FADE:${seed}`,
    skillId: "S-FADE",
    fadedSteps: {
      steps: [
        { latex: `${a}x + ${b} = ${c}`, annotation: "Start from the equation." },
        { latex: `${a}x = ${c - b}`, annotation: `Subtract ${b}.` },
        { latex: `x = ${x}`, annotation: `Divide by ${a}.` }
      ],
      shownStepCounts: [2, 1]
    }
  });
}

export const FIXTURES: Record<string, ProblemObject> = {
  free_response: ProblemObjectSchema.parse({
    ...base,
    id: "F-EXPR:1",
    skillId: "F-EXPR",
    seed: 1,
    itemType: "free_response",
    answerType: "expression",
    promptText: "Expand and simplify.",
    promptLatex: "3(x + 2) - x",
    answer: { type: "expression", canonical: "2x+6", latex: "2x + 6" },
    hints: ["Distribute the 3 first."],
    steps: [
      { latex: "3x + 6 - x", annotation: "Distribute." },
      { latex: "2x + 6", annotation: "Combine like terms." }
    ]
  }),
  choice: ProblemObjectSchema.parse({
    ...base,
    id: "F-CHOICE:2",
    skillId: "F-CHOICE",
    seed: 2,
    itemType: "choice",
    answerType: "choice",
    promptText: "Which point lies on the line shown?",
    visual: {
      type: "coord-plane",
      xRange: [-5, 5],
      yRange: [-5, 5],
      curves: [{ points: [{ x: -5, y: -4 }, { x: 5, y: 6 }], tone: "primary" }],
      points: [{ x: 0, y: 1, label: "A" }]
    },
    answer: { type: "choice", canonical: "B" },
    choices: [
      { id: "A", label: "", latex: "(1, 0)", isCorrect: false, misconceptionTag: "swap_xy", feedback: "Check the order: $(x, y)$." },
      { id: "B", label: "", latex: "(1, 2)", isCorrect: true },
      { id: "C", label: "", latex: "(2, 1)", isCorrect: false, misconceptionTag: "swap_xy" },
      { id: "D", label: "", latex: "(2, 4)", isCorrect: false, misconceptionTag: "slope_two" }
    ]
  }),
  multi_select: ProblemObjectSchema.parse({
    ...base,
    id: "F-MULTI:3",
    skillId: "F-MULTI",
    seed: 3,
    itemType: "multi_select",
    answerType: "multi_select",
    promptText: "Which numbers divide $30$ evenly?",
    answer: { type: "multi_select", canonical: "2, 3, 5, 10" },
    multiSelectOptions: ["2", "3", "5", "9", "10", "none"]
  }),
  shared_stimulus: ProblemObjectSchema.parse({
    ...base,
    id: "F-STIM:4",
    skillId: "F-STIM",
    seed: 4,
    itemType: "shared_stimulus",
    answerType: "decimal",
    stimulus: {
      id: "stim-1",
      type: "data",
      title: "Lemonade Stand",
      body: "Sales over three days are shown in the table.",
      visual: { type: "table", headers: ["Day", "Cups"], rows: [["Mon", "24"], ["Tue", "30"], ["Wed", "36"]] }
    },
    promptText: "What is the mean number of cups sold per day?",
    answer: { type: "decimal", canonical: "30" }
  }),
  typed_frq: ProblemObjectSchema.parse({
    ...base,
    id: "F-FRQ:5",
    skillId: "F-FRQ",
    seed: 5,
    itemType: "typed_frq",
    answerType: "text",
    promptText: "Explain why $\\frac{a}{0}$ is undefined for any $a \\neq 0$.",
    answer: { type: "text", canonical: "" }
  }),
  step_check: { ...fadedProblem(6), itemType: "step_check" },
  proof_builder: SAMPLE_PROOF,
  sat_spr: ProblemObjectSchema.parse({
    ...base,
    id: "F-SPR:7",
    skillId: "F-SPR",
    seed: 7,
    itemType: "sat_spr",
    answerType: "sat_spr",
    promptText: "If $2x - 3 = 4$, what is the value of $x$?",
    visual: { type: "number-line", min: -2, max: 6, intervals: [{ from: 3.5, to: null, fromOpen: true }] },
    answer: { type: "sat_spr", canonical: "7/2" }
  })
};

export const stubEngine: CourseEngine = {
  generate(skillId, seed, options) {
    const p = skillId === "S-FADE" ? fadedProblem(seed) : linearProblem(seed);
    return { ...p, surface: options.surface, allowedTools: options.surface === "drill" ? [] : p.allowedTools };
  },
  generateTwin(p) {
    return stubEngine.generate(p.skillId, (p.seed + 7919) >>> 0, { surface: p.surface });
  },
  generateAssessment() {
    throw new Error("not used in fixtures");
  }
};

const filler = (n: number, w: string) => Array.from({ length: n }, () => w).join(" ");

export const LESSON: Lesson = LessonSchema.parse({
  id: "S-LIN",
  unit: "U1",
  title: "Two-Step Linear Equations",
  estimatedMinutes: 12,
  whyItMatters: `Two-step equations show up everywhere: prices with a fee, distances with a head start. ${filler(30, "practice")}`,
  intuition: `Think of the equation as a wrapped present: undo the last thing that was done first. ${filler(50, "unwrap")}`,
  keyRule: { label: "Undo in reverse order", latex: "ax + b = c \\Rightarrow x = \\frac{c - b}{a}", summary: "Undo addition or subtraction, then multiplication or division." },
  steps: [
    { title: "Spot the operations", body: "What was done to $x$, in order?" },
    { title: "Undo the constant", body: "Subtract or add on both sides.", latex: "ax = c - b" },
    { title: "Undo the coefficient", body: "Divide both sides by $a$." }
  ],
  contrastCard: {
    type: "contrast-card",
    title: "Same numbers, different order",
    left: { title: "2x + 3 = 11", latex: "2x = 8", summary: "Subtract first." },
    right: { title: "2(x + 3) = 11", latex: "x + 3 = 5.5", summary: "Divide first." }
  },
  examples: [
    { type: "worked-example", title: "Example 1", prompt: "Solve $3x + 4 = 19$.", steps: [{ latex: "3x = 15", annotation: "Subtract 4." }, { latex: "x = 5", annotation: "Divide by 3." }] },
    { type: "worked-example", title: "Example 2", prompt: "Solve $-2x + 5 = 1$.", steps: [{ latex: "-2x = -4", annotation: "Subtract 5." }, { latex: "x = 2", annotation: "Divide by $-2$." }] }
  ],
  traps: [{ title: "Dividing before subtracting", text: "Divide only after the constant is gone.", wrongLatex: "x + 4 = 19/3", rightLatex: "3x = 15" }],
  errorDebugger: {
    type: "error-debugger",
    prompt: "Find the first wrong line.",
    lines: [{ latex: "4x - 6 = 10" }, { latex: "4x = 4" }, { latex: "x = 1" }],
    errorLineIndex: 1,
    reasons: [
      { label: "Subtracted 6 instead of adding 6", correct: true },
      { label: "Divided by the wrong number", correct: false }
    ],
    counterexample: "Check $x = 1$: $4(1) - 6 = -2 \\neq 10$.",
    fixedLatex: "4x = 16"
  }
});

export const GUIDES: DesmosGuide[] = [
  { id: "g1", category: "Systems", title: "Intersect two lines", trigger: "Two equations, find the solution", syntax: "y=2x+1\ny=-x+4", verify: "Tap the intersection point.", trap: "Both lines must be in $y=$ form." }
];

export const REFERENCE: ReferenceSheet = {
  title: "Reference Sheet",
  bullets: ["Area of a circle: $A = \\pi r^2$", "Pythagorean theorem: $a^2 + b^2 = c^2$"]
};
