/**
 * Mock Test Prep: dev/test-only `subject: "test-prep"` cartridge with a prerequisite DAG
 * (U0 → U1, U0 → U2, U1 + U2 → U3). Together with Mock Algebra it covers every item type
 * (shared_stimulus, typed_frq, step_check here), every visual (coord-plane, number-line, table),
 * faded steps, a word scaffold with a misconception trigger, a Micro-Lab and an FRQ booklet.
 * Deterministic (`createRng(seed)`); mobile Drill emits choice / mental-math items with no tools.
 * Never listed in production (`devOnly` in `courses/registry.ts`).
 */
import {
  FRQPacketSchema,
  ProblemObjectSchema,
  defineCourse,
  type AssessmentConfig,
  type CourseEngine,
  type FRQPacket,
  type GenerateOptions,
  type GeneratedAssessment,
  type Lesson,
  type ProblemObject,
  type Surface
} from "@vdm/contracts";
import { createRng, hashSeed, type Rng } from "@vdm/math-kernel";
import { LESSON } from "../../../packages/core/dev/fixtures.ts";

const COURSE_ID = "fixture-testprep";

const SKILLS = {
  "T0.S1": { unit: "U0", concept: "num.order_of_operations", title: "Order of Operations" },
  "T1.S1": { unit: "U1", concept: "alg.systems.graphical", title: "Read a Line's Equation" },
  "T1.S2": { unit: "U1", concept: "alg.linear.two_step", title: "Two-Step Equations (Faded)" },
  "T2.S1": { unit: "U2", concept: "stats.mean", title: "Mean from a Table" },
  "T2.S2": { unit: "U2", concept: "alg.inequality.number_line", title: "Inequalities on a Number Line" },
  "T3.S1": { unit: "U3", concept: "num.division_by_zero", title: "Explain Your Reasoning" },
  "T3.S2": { unit: "U3", concept: "alg.linear.word_problems", title: "Rate Word Problems" }
} as const;
type SkillId = keyof typeof SKILLS;

function skillList(unit: string) {
  return (Object.keys(SKILLS) as SkillId[])
    .filter((id) => SKILLS[id].unit === unit)
    .map((id) => ({ id, title: SKILLS[id].title, conceptId: SKILLS[id].concept, ...(id === "T1.S1" ? { microLabId: "lab-slope" } : {}) }));
}

const gate = (u: string, n: number, extra: Partial<AssessmentConfig> = {}) => ({
  id: u,
  type: "unit" as const,
  title: `Unit ${n} Check`,
  unitId: u,
  skillIds: skillList(u).map((s) => s.id),
  itemCount: 4,
  spiralTailCount: n >= 2 ? 1 : 0,
  sections: [],
  ...extra
});

const config = {
  id: COURSE_ID,
  title: "Mock Test Prep",
  subject: "test-prep" as const,
  syncPrefix: "MOCKTP",
  version: "0.1.0",
  desmosUrl: "https://www.desmos.com/testing/digital-act/graphing",
  desmosGuides: [{ id: "tp-g1", category: "Lines", title: "Graph a line", trigger: "An equation in slope-intercept form", syntax: "y=2x+1", verify: "Check the $y$-intercept.", trap: "" }],
  defaultTools: ["desmos" as const],
  units: [
    { id: "U0", number: 0, title: "Calculator Basics", prereqUnits: [], skills: skillList("U0") },
    { id: "U1", number: 1, title: "Lines and Equations", prereqUnits: ["U0"], skills: skillList("U1") },
    { id: "U2", number: 2, title: "Data and Inequalities", prereqUnits: ["U0"], skills: skillList("U2") },
    { id: "U3", number: 3, title: "Reasoning and Modeling", prereqUnits: ["U1", "U2"], skills: skillList("U3") }
  ],
  assessments: [
    gate("U0", 0),
    gate("U1", 1, {
      sections: [
        { id: "PA", title: "Part A · No Calculator", itemStart: 1, itemEnd: 2, allowedTools: [], timeLimitMinutes: null, lockOnAdvance: true, instructions: "No calculator on this part." },
        { id: "PB", title: "Part B · Calculator", itemStart: 3, itemEnd: 4, allowedTools: ["desmos"], timeLimitMinutes: null, lockOnAdvance: false, instructions: "" }
      ]
    }),
    gate("U2", 2),
    gate("U3", 3),
    {
      id: "FINAL",
      type: "final" as const,
      title: "Mock Final",
      skillIds: Object.keys(SKILLS),
      itemCount: 7,
      spiralTailCount: 0,
      timeLimitMinutes: 20,
      sections: []
    }
  ]
};

function base(skillId: SkillId, seed: number, surface: Surface) {
  const s = SKILLS[skillId];
  return { id: `${skillId}:${seed}`, skillId, conceptId: s.concept, unit: s.unit, seed, surface, allowedTools: surface === "drill" ? [] : ["desmos"] };
}

const LETTERS = ["A", "B", "C", "D"];

/** Ascending numeric choices with one key and tagged distractors. */
function numericChoices(key: number, distractors: Array<{ v: number; tag: string; fb: string }>) {
  const opts = [{ v: key, tag: null as string | null, fb: "" }, ...distractors.map((d) => ({ v: d.v, tag: d.tag as string | null, fb: d.fb }))].sort((a, b) => a.v - b.v);
  return {
    answer: { type: "choice" as const, canonical: LETTERS[opts.findIndex((o) => o.v === key)]! },
    choices: opts.map((o, i) => ({ id: LETTERS[i]!, label: "", latex: String(o.v), isCorrect: o.v === key, misconceptionTag: o.tag, feedback: o.fb }))
  };
}

function orderOfOps(rng: Rng) {
  const a = rng.int(2, 9);
  const b = rng.int(2, 6);
  const c = rng.int(2, 5);
  const key = a + b * c;
  return {
    itemType: "free_response",
    answerType: "integer",
    promptText: "Evaluate.",
    promptLatex: `${a} + ${b} \\times ${c}`,
    answer: { type: "integer", canonical: String(key), latex: String(key) },
    misconceptions: [{ tag: "left_to_right", match: String((a + b) * c), feedback: "Multiply before you add." }],
    hints: ["Which operation comes first?"],
    steps: [{ latex: `${a} + ${b * c} = ${key}`, annotation: "Multiply first, then add." }]
  };
}

const LINE_TAGS = [
  { tag: "slope_as_intercept", fb: "The intercept is where the line crosses the $y$-axis." },
  { tag: "sign_flip", fb: "Check the sign of the crossing point." },
  { tag: "x_intercept", fb: "That is not where $x = 0$." }
];

/** Three distinct offsets on both sides of the key, so the key's letter varies (bounded, deterministic). */
function distractorOffsets(rng: Rng): number[] {
  const pool = [-30, -20, -10, 10, 20, 30];
  const picks: number[] = [];
  for (let attempt = 0; attempt < 100 && picks.length < 3; attempt++) {
    const o = rng.pick(pool);
    if (!picks.includes(o)) picks.push(o);
  }
  for (const o of pool) if (picks.length < 3 && !picks.includes(o)) picks.push(o);
  return picks;
}

function lineEquation(rng: Rng) {
  const m = rng.int(1, 3);
  const b = rng.int(-3, 3);
  const key = b;
  return {
    itemType: "choice",
    answerType: "choice",
    promptText: `The graph shows the line $y = ${m === 1 ? "" : m}x + b$. What is $b$?`,
    visual: {
      type: "coord-plane",
      xRange: [-5, 5],
      yRange: [-8, 8],
      curves: [{ points: [{ x: -4, y: -4 * m + b }, { x: 4, y: 4 * m + b }], tone: "primary" }],
      points: [{ x: 0, y: b }]
    },
    ...numericChoices(key, distractorOffsets(rng).map((o, i) => ({ v: key + o, ...LINE_TAGS[i]! }))),
    hints: ["Find where the line crosses the $y$-axis."],
    steps: [{ latex: `b = ${b}`, annotation: "The line crosses the $y$-axis there." }]
  };
}

function twoStepFaded(rng: Rng, surface: Surface) {
  const a = rng.int(2, 9);
  const x = rng.int(-6, 9);
  const b = rng.int(1, 12);
  const c = a * x + b;
  const steps = [
    { latex: `${a}x + ${b} = ${c}`, annotation: "Start from the equation." },
    { latex: `${a}x = ${c - b}`, annotation: `Subtract ${b}.` },
    { latex: `x = ${x}`, annotation: `Divide by ${a}.` }
  ];
  return {
    itemType: surface === "drill" ? "free_response" : "step_check",
    answerType: "integer",
    promptText: "Solve for $x$.",
    promptLatex: `${a}x + ${b} = ${c}`,
    answer: { type: "integer", canonical: String(x), latex: String(x) },
    hints: [`Undo the $+${b}$ first.`],
    steps: steps.slice(1),
    fadedSteps: surface === "drill" ? null : { steps, shownStepCounts: [2, 1, 0] }
  };
}

function meanTable(rng: Rng, surface: Surface) {
  const vals = [rng.int(10, 30), rng.int(10, 30), rng.int(10, 30)];
  const sum = vals.reduce((s, v) => s + v, 0);
  const fix = (3 - (sum % 3)) % 3;
  vals[2] = vals[2]! + fix;
  const mean = (sum + fix) / 3;
  const table = { type: "table", headers: ["Day", "Cups"], rows: [["Mon", String(vals[0])], ["Tue", String(vals[1])], ["Wed", String(vals[2])]] };
  if (surface === "drill") {
    return {
      itemType: "choice",
      answerType: "choice",
      promptText: `Cups sold: $${vals.join(", ")}$. What is the mean?`,
      ...numericChoices(mean, [
        { v: mean + 3, tag: "off_by_three", fb: "Add all three, then divide by $3$." },
        { v: sum + fix, tag: "sum_not_mean", fb: "That is the total; divide by the count." },
        { v: mean - 3, tag: "dropped_value", fb: "Use all three days." }
      ]),
      hints: ["Add, then divide by the number of days."]
    };
  }
  return {
    itemType: "shared_stimulus",
    answerType: "decimal",
    stimulus: { id: `stim-${vals.join("-")}`, type: "data", title: "Lemonade Stand", body: "Sales over three days are shown in the table.", visual: table },
    promptText: "What is the mean number of cups sold per day?",
    answer: { type: "decimal", canonical: String(mean) },
    misconceptions: [{ tag: "sum_not_mean", match: String(sum + fix), feedback: "That is the total; divide by the number of days." }],
    hints: ["Add the three values, then divide by $3$."],
    steps: [{ latex: `\\frac{${vals.join(" + ")}}{3} = ${mean}`, annotation: "Sum divided by count." }]
  };
}

function inequality(rng: Rng, surface: Surface) {
  // k >= 2 keeps the four drill choices distinct (2k + 1 > k + 2).
  const k = rng.int(2, 7);
  const twice = 2 * k + 1;
  const visual = { type: "number-line", min: k - 4, max: k + 4, intervals: [{ from: k + 0.5, to: null, fromOpen: true }] };
  if (surface === "drill") {
    return {
      itemType: "choice",
      answerType: "choice",
      promptText: `If $2x > ${twice}$, what is the smallest integer $x$ can be?`,
      ...numericChoices(k + 1, [
        { v: k, tag: "boundary_included", fb: "The boundary itself is not included." },
        { v: k + 2, tag: "skipped_integer", fb: "Check the integer just above the boundary." },
        { v: twice, tag: "forgot_divide", fb: "Divide both sides by $2$." }
      ]),
      hints: ["Divide both sides by $2$."]
    };
  }
  const num = twice;
  return {
    itemType: "sat_spr",
    answerType: "sat_spr",
    promptText: `The number line shows the solution of $2x > ${twice}$. What is the boundary value?`,
    visual,
    answer: { type: "sat_spr", canonical: `${num}/2`, latex: `\\frac{${num}}{2}` },
    hints: ["Divide both sides by $2$."],
    steps: [{ latex: `x > \\frac{${num}}{2}`, annotation: "Divide by 2." }]
  };
}

function explain(rng: Rng, surface: Surface) {
  const a = rng.int(2, 12);
  if (surface === "drill") {
    return {
      itemType: "choice",
      answerType: "choice",
      promptText: `What is $\\frac{${a}}{0}$?`,
      answer: { type: "choice", canonical: "B" },
      choices: [
        { id: "A", label: "", latex: "0", isCorrect: false, misconceptionTag: "zero_quotient", feedback: "No number times $0$ gives a nonzero result." },
        { id: "B", label: "undefined", latex: null, isCorrect: true, misconceptionTag: null, feedback: "" },
        { id: "C", label: "", latex: String(a), isCorrect: false, misconceptionTag: "identity_confusion", feedback: "Dividing by $1$ leaves a number unchanged, not $0$." }
      ],
      hints: ["What times $0$ would give the numerator?"]
    };
  }
  return {
    itemType: "typed_frq",
    answerType: "text",
    promptText: `Explain why $\\frac{${a}}{0}$ is undefined. Use multiplication in your answer.`,
    answer: { type: "text", canonical: "" },
    hints: ["Division undoes multiplication."],
    steps: [{ annotation: `If $\\frac{${a}}{0} = q$, then $q \\cdot 0 = ${a}$, but every number times $0$ is $0$.` }]
  };
}

function rateWord(rng: Rng, surface: Surface) {
  const fee = rng.pick([10, 15, 20, 25]);
  const rate = rng.pick([4, 5, 6, 8]);
  const hours = rng.int(2, 9);
  const total = fee + rate * hours;
  if (surface === "drill") {
    return {
      itemType: "free_response",
      answerType: "integer",
      promptText: `A bike rental costs \\$${fee} plus \\$${rate} per hour. The bill is \\$${total}. How many hours?`,
      answer: { type: "integer", canonical: String(hours) },
      misconceptions: [{ tag: "ignored_fee", match: String(total / rate), feedback: "Take out the one-time fee first." }],
      hints: ["Subtract the fee, then divide."]
    };
  }
  return {
    itemType: "free_response",
    answerType: "integer",
    promptText: `A bike rental costs \\$${fee} plus \\$${rate} per hour, and helmets are free. The bill is \\$${total}. How many hours was the bike rented?`,
    answer: { type: "integer", canonical: String(hours) },
    misconceptions: [{ tag: "ignored_fee", match: String(Math.round((total / rate) * 100) / 100), feedback: "Take out the one-time fee before dividing." }],
    hints: ["Take out the one-time fee first.", `Divide what is left by \\$${rate}.`],
    steps: [{ latex: `h = \\frac{${total} - ${fee}}{${rate}} = ${hours}`, annotation: "Subtract the fee, then divide by the rate." }],
    wordScaffold: {
      targetPrompt: "What does the question ask for?",
      targetQuantity: "the number of hours",
      targetUnits: "hours",
      noisePhrases: ["helmets are free"],
      cluePhrases: [
        { text: `\\$${fee}`, role: "start", mathPiece: String(fee) },
        { text: `\\$${rate} per hour`, role: "rate", mathPiece: `${rate}h` },
        { text: `\\$${total}`, role: "constraint", mathPiece: `= ${total}` }
      ],
      varPrompt: "Which letter should stand for the unknown?",
      varOptions: [
        { label: "$h$ = number of hours", correct: true },
        { label: "$h$ = cost per hour", correct: false }
      ],
      concreteCheck: { prompt: "What would 1 hour cost?", answer: String(fee + rate) },
      translationSteps: [
        { english: "rental fee", mathLatex: String(fee) },
        { english: "plus rate per hour", mathLatex: `+ ${rate}h` },
        { english: "is the bill", mathLatex: `= ${total}` }
      ],
      modelCanonical: `${fee}+${rate}h=${total}`,
      modelLatex: `${fee} + ${rate}h = ${total}`,
      unitLabel: "hours",
      sanityQuestion: "Is the answer a whole number of hours?",
      sanityAnswer: "yes"
    }
  };
}

function generate(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  if (!(skillId in SKILLS)) throw new Error(`Unknown skill ${skillId}`);
  const id = skillId as SkillId;
  const rng = createRng(seed);
  const s = options.surface;
  const body =
    id === "T0.S1"
      ? orderOfOps(rng)
      : id === "T1.S1"
        ? lineEquation(rng)
        : id === "T1.S2"
          ? twoStepFaded(rng, s)
          : id === "T2.S1"
            ? meanTable(rng, s)
            : id === "T2.S2"
              ? inequality(rng, s)
              : id === "T3.S1"
                ? explain(rng, s)
                : rateWord(rng, s);
  return ProblemObjectSchema.parse({ ...base(id, seed, s), ...body });
}

export const engine: CourseEngine = {
  generate,
  generateTwin: (p) => generate(p.skillId, hashSeed(`${p.skillId}:${p.seed}:twin`), { surface: p.surface }),
  generateAssessment(a: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessment {
    return {
      assessmentId: a.id,
      form,
      seed,
      items: Array.from({ length: a.itemCount }, (_, i) => ({ index: i + 1, problem: generate(a.skillIds[i % a.skillIds.length]!, hashSeed(`${seed}:${i}`), { surface }) }))
    };
  }
};

const FRQ: FRQPacket[] = [
  FRQPacketSchema.parse({
    id: "FRQ1-A",
    assessmentId: "FINAL",
    form: "A",
    title: "Mock Test Prep — Free-Response Booklet",
    subtitle: "Two questions",
    totalPoints: 8,
    timeLimitMinutes: 25,
    typedNotationGuide: "Show your work. Write fractions as $\\frac{a}{b}$.",
    sections: [
      {
        id: "S1",
        title: "Section I",
        allowedTools: ["desmos"],
        timeLimitMinutes: 25,
        questions: [
          {
            number: 1,
            title: "Bike Rental",
            points: 4,
            promptText: "A bike rental costs \\$15 plus \\$6 per hour.",
            visual: { type: "table", headers: ["Hours", "Cost"], rows: [["1", "21"], ["2", "27"]] },
            parts: [
              { label: "a", promptText: "Write an equation for the cost $C$ after $h$ hours.", workspaceHeightIn: 1.5 },
              { label: "b", promptText: "The bill is \\$57. How many hours? Show your work.", workspaceHeightIn: 2 }
            ],
            rubric: [
              { part: "a", maxPoints: 2, criteria: "Correct equation $C = 15 + 6h$.", epiScoring: "1 point for the rate term alone." },
              { part: "b", maxPoints: 2, criteria: "Correct answer $h = 7$ with work.", epiScoring: "1 point for subtracting the fee.", exemplarLatex: "57 = 15 + 6h \\Rightarrow h = 7" }
            ]
          },
          {
            number: 2,
            title: "Division by Zero",
            points: 4,
            promptText: "Consider $\\frac{8}{0}$.",
            parts: [{ label: "a", promptText: "Explain, using multiplication, why it is undefined.", workspaceHeightIn: 2 }],
            rubric: [{ part: "a", maxPoints: 4, criteria: "Links division to multiplication and shows no number times $0$ is $8$.", epiScoring: "2 points for a correct example without a general argument." }]
          }
        ]
      }
    ],
    referencePages: ["Slope-intercept form: $y = mx + b$"]
  })
];

const LESSONS: Record<string, Record<string, Lesson>> = {
  U1: { "T1.S1": { ...LESSON, id: "T1.S1", unit: "U1", title: "Reading a Line", microLabId: "lab-slope" } }
};

export default defineCourse({
  config: config as never,
  engine,
  lessons: async (unitId) => LESSONS[unitId] ?? {},
  microlabs: (unitId) => (unitId === "U1" ? import("./lab.tsx").then((m) => [m.slopeLab]) : Promise.resolve([])),
  frqPackets: async () => FRQ,
  tools: { referenceSheet: { title: "Reference Sheet", bullets: ["Mean: $\\frac{\\text{sum}}{\\text{count}}$"] } },
  watchoutLabels: { left_to_right: "Multiply and divide before you add and subtract.", sum_not_mean: "The mean divides the total by the count." }
});
