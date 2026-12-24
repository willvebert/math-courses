/**
 * Algebra 1 v2 `CourseEngine`:
 * - Pure deterministic generation across all 52 skills (`U1.S1`–`U9.S5`) via `@vdm/math-kernel`
 * - `generateTwin` for fresh-number remediation/review
 * - `generateAssessment` covering all 14 blueprints (`U1`–`U9`, `CI1`–`CI3`, `MIDTERM`, `FINAL`) + Unit 2–9 spiral tails
 * - `getRefresher` for the 5 reactive prerequisite refreshers (`REF.*`)
 */
import type {
  AssessmentConfig,
  CourseEngine,
  GeneratedAssessment,
  GeneratedAssessmentItem,
  GenerateOptions,
  ProblemObject,
  Surface
} from "@vdm/contracts";
import { deriveSeed } from "@vdm/math-kernel";
import { ALG1_SKILL_BY_ID, ALG1_UNITS, type Alg1RefresherId } from "./curriculum.ts";
import { buildChoices, finalizeProblem, fmtCoeffVar, fmtSigned, paren, rngFor, type RawDraft, type SkillGenerator } from "./generators/helpers.ts";
import { U1_U2_GENERATORS } from "./generators/u1-u2.ts";
import { U3_U4_GENERATORS } from "./generators/u3-u4.ts";
import { U5_U7_GENERATORS } from "./generators/u5-u7.ts";
import { U8_U9_GENERATORS } from "./generators/u8-u9.ts";

const r = String.raw;

const ALL_GENERATORS: Readonly<Record<string, SkillGenerator>> = {
  ...U1_U2_GENERATORS,
  ...U3_U4_GENERATORS,
  ...U5_U7_GENERATORS,
  ...U8_U9_GENERATORS
};

interface ErrorDebugCase {
  skillId: string;
  prompt: string;
  workLatex: string;
  correctReason: string;
  wrongReasons: readonly [string, string, string];
  tag: string;
  /** The corrected work. A `null` note is filled with `correctReason`. */
  fix: ReadonlyArray<{ latex: string; annotation: string | null }>;
}

const UNIT_ERROR_DEBUG: Readonly<Record<string, ErrorDebugCase>> = {
  U1: {
    skillId: "U1.S1",
    prompt: "A student wrote point-slope form for slope $m = 3$ through $(-2, 5)$ as shown below. What is the student's mistake?",
    workLatex: r`y - 5 = 3(x - 2)`,
    correctReason: "Subtracting $-2$ inside $(x - x_1)$ gives $(x + 2)$, not $(x - 2)$.",
    wrongReasons: [
      "The slope $3$ should be placed next to $(y - 5)$ instead of $(x - 2)$.",
      "The $y$-coordinate $5$ should be written as $(y + 5)$.",
      "Point-slope form requires dividing both sides by $3$ first."
    ],
    tag: "sign_flip_point_slope",
    fix: [
      { latex: r`x - (-2) = x + 2`, annotation: "The point is $(-2, 5)$, so $x_1$ is $-2$. Subtracting $-2$ is the same as adding 2." },
      { latex: r`y - 5 = 3(x + 2)`, annotation: null },
      { latex: r`3(-2 + 2) = 0`, annotation: "Check with the point. When $x = -2$ the right side is 0, and when $y = 5$ the left side is $5 - 5 = 0$. They match." }
    ]
  },
  U2: {
    skillId: "U2.S5",
    prompt: "A student solved $-2y > 6x - 8$ for $y$ as shown below. Identify the mistake.",
    workLatex: r`-2y > 6x - 8 \;\Rightarrow\; y > -3x + 4`,
    correctReason: "Dividing both sides by $-2$ must flip the inequality sign from $>$ to $<$.",
    wrongReasons: [
      "Dividing $-8$ by $-2$ should give $-4$ instead of $+4$.",
      "The $6x$ term should not be divided by $-2$.",
      "Two-variable inequalities cannot be solved for $y$."
    ],
    tag: "inequality_flip_missed",
    fix: [
      { latex: r`\frac{-2y}{-2} = y, \quad \frac{6x}{-2} = -3x, \quad \frac{-8}{-2} = 4`, annotation: "Divide every term by $-2$. The student did this part correctly." },
      { latex: r`y < -3x + 4`, annotation: null },
      { latex: r`-2(0) > 6(0) - 8`, annotation: "Test $(0, 0)$. The original inequality says $0 > -8$, which is true. The corrected line says $0 < 4$, which is also true. The student's line says $0 > 4$, which is false." }
    ]
  },
  U3: {
    skillId: "U3.S1",
    prompt: "Given $f(x) = 3x - 4$, a student was asked to solve $f(x) = 11$ and wrote the work below. Identify the mistake.",
    workLatex: r`f(11) = 3(11) - 4 = 29`,
    correctReason: "$f(x) = 11$ gives the output, so you must solve $3x - 4 = 11$ instead of plugging $11$ in for $x$.",
    wrongReasons: [
      "$3(11) - 4$ equals $37$, not $29$.",
      "You must divide $11$ by $3$ before subtracting $4$.",
      "Function notation only works for positive integers."
    ],
    tag: "function_input_vs_output",
    fix: [
      { latex: r`3x - 4 = 11`, annotation: null },
      { latex: r`3x = 11 + 4 = 15`, annotation: "Add 4 to both sides." },
      { latex: r`x = \frac{15}{3} = 5`, annotation: "Divide both sides by 3." },
      { latex: r`f(5) = 3(5) - 4 = 11`, annotation: "Check: the input 5 gives the output 11." }
    ]
  },
  U4: {
    skillId: "U4.S3",
    prompt: "A car worth \\$20,000 depreciates by $15\\%$ per year. A student wrote the model below. What is the mistake?",
    workLatex: r`V(t) = 20000(0.15)^t`,
    correctReason: "A $15\\%$ decrease keeps $85\\%$ each year, so the base multiplier is $1 - 0.15 = 0.85$, not $0.15$.",
    wrongReasons: [
      "Depreciation models must use a negative exponent $t$.",
      "The starting value $20000$ should be added rather than multiplied.",
      "Percent rates should not be converted to decimals."
    ],
    tag: "decay_rate_as_base",
    fix: [
      { latex: r`1 - 0.15 = 0.85`, annotation: null },
      { latex: r`20000 \cdot 0.85 = 17000`, annotation: "Test one year. Keeping $85\\%$ leaves \\$17,000. The student's model leaves $20000 \\cdot 0.15 = 3000$ dollars, which is a loss of $85\\%$." },
      { latex: r`V(t) = 20000(0.85)^t`, annotation: "Write the model with the correct base." }
    ]
  },
  U5: {
    skillId: "U5.S2",
    prompt: "A student expanded $(x + 5)^2$ as shown below. Identify the mistake.",
    workLatex: r`(x + 5)^2 = x^2 + 25`,
    correctReason: "Squaring a binomial requires multiplying $(x + 5)(x + 5)$, which includes the middle term $+ 10x$.",
    wrongReasons: [
      "$5^2$ should be $10$, not $25$.",
      "The $x^2$ term should be $2x^2$.",
      "Binomials cannot be squared when both terms are positive."
    ],
    tag: "freshman_dream",
    fix: [
      { latex: r`(x + 5)^2 = (x + 5)(x + 5)`, annotation: null },
      { latex: r`x^2 + 5x + 5x + 25`, annotation: "Multiply all four pairs. The student left out the two middle products, $5x$ and $5x$." },
      { latex: r`(x + 5)^2 = x^2 + 10x + 25`, annotation: "Combine the middle terms: $5x + 5x = 10x$." },
      { latex: r`(1 + 5)^2 = 36, \quad 1^2 + 25 = 26`, annotation: "Test $x = 1$. The two sides of the student's line are not equal." }
    ]
  },
  U6: {
    skillId: "U6.S2",
    prompt: "A student read the vertex of $f(x) = 2(x + 3)^2 - 7$ as $(3, -7)$. What is the mistake?",
    workLatex: r`f(x) = 2(x + 3)^2 - 7 \;\Rightarrow\; \text{Vertex} = (3, -7)`,
    correctReason: "In $a(x - h)^2 + k$, $(x + 3) = (x - (-3))$, so $h = -3$ and the vertex is $(-3, -7)$.",
    wrongReasons: [
      "The coefficient $2$ must be multiplied by $-7$ to get $k = -14$.",
      "The sign of $k$ must also flip to $+7$.",
      "Vertex form does not show the vertex when $a \\neq 1$."
    ],
    tag: "sign_flip_point_slope",
    fix: [
      { latex: r`x + 3 = x - (-3)`, annotation: "Compare $(x + 3)$ with $(x - h)$. Rewrite the plus sign as subtracting a negative." },
      { latex: r`\text{Vertex} = (-3, -7)`, annotation: null },
      { latex: r`2(-3 + 3)^2 - 7 = -7`, annotation: "Check: when $x$ is $-3$, the squared part is 0, so the output is $-7$. That is the lowest point of the parabola." }
    ]
  },
  U7: {
    skillId: "U7.S1",
    prompt: "A student solved $(x - 2)^2 = 16$ as shown below. What is missing or wrong?",
    workLatex: r`(x - 2)^2 = 16 \;\Rightarrow\; x - 2 = 4 \;\Rightarrow\; x = 6`,
    correctReason: "Taking the square root of both sides gives $x - 2 = \\pm 4$, so the second root $x = -2$ was missed.",
    wrongReasons: [
      "The square root of $16$ is $8$, not $4$.",
      "You must expand $(x - 2)^2$ before solving.",
      "Subtracting $2$ from $4$ gives $x = 2$, not $x = 6$."
    ],
    tag: "missing_plus_minus",
    fix: [
      { latex: r`x - 2 = \pm 4`, annotation: null },
      { latex: r`x = 2 + 4 = 6, \quad x = 2 - 4 = -2`, annotation: "Add 2 to both sides in each case." },
      { latex: r`(6 - 2)^2 = 16, \quad (-2 - 2)^2 = 16`, annotation: "Check both solutions. Each one gives 16." }
    ]
  },
  U8: {
    skillId: "U8.S4",
    prompt: "A student solved $\\sqrt{x + 6} = -3$ by squaring both sides to get $x + 6 = 9$ and reporting $x = 3$. What is the mistake?",
    workLatex: r`\sqrt{x + 6} = -3 \;\Rightarrow\; x + 6 = 9 \;\Rightarrow\; x = 3`,
    correctReason: "The student never checked $x = 3$: $\\sqrt{9} = +3 \\neq -3$, so $x = 3$ is extraneous and there is no real solution.",
    wrongReasons: [
      "$(-3)^2$ equals $-9$, not $+9$.",
      "You must subtract $6$ before squaring both sides.",
      "Radical equations always have two real solutions."
    ],
    tag: "extraneous_root_unchecked",
    fix: [
      { latex: r`\sqrt{3 + 6} = \sqrt{9} = 3`, annotation: "Put $x = 3$ into the left side of the original equation. The result is 3, but the equation needs $-3$." },
      { latex: r`\text{No real solution (} x = 3 \text{ is extraneous)}`, annotation: null }
    ]
  },
  U9: {
    skillId: "U9.S4",
    prompt: "At $x = 4$, the actual data point is $(4, 15)$ and the line of best fit predicts $\\hat{y} = 19$. A student reported the residual as $+4$. Identify the mistake.",
    workLatex: r`e = \hat{y} - y = 19 - 15 = +4`,
    correctReason: "Residual is Actual minus Predicted ($e = y - \\hat{y} = 15 - 19 = -4$), not Predicted minus Actual.",
    wrongReasons: [
      "Residuals are always positive distances.",
      "The residual should divide $15 - 19$ by $x = 4$.",
      "Residuals are computed using $x$-values instead of $y$-values."
    ],
    tag: "residual_sign_flipped",
    fix: [
      { latex: r`y = 15, \quad \hat{y} = 19`, annotation: "Read the actual value from the point $(4, 15)$. The predicted value comes from the line." },
      { latex: r`e = y - \hat{y} = 15 - 19 = -4`, annotation: null },
      { latex: r`15 < 19`, annotation: "Check the sign. The actual point is below the line, so the residual must be negative." }
    ]
  }
};

function generateErrorDebug(unitId: string, seed: number, surface: Surface): ProblemObject {
  const spec = UNIT_ERROR_DEBUG[unitId] ?? UNIT_ERROR_DEBUG.U1!;
  const rng = rngFor(`${spec.skillId}:err`, seed);
  const choices = buildChoices(rng, [
    { label: spec.correctReason, latex: null, isCorrect: true },
    ...spec.wrongReasons.map((wr) => ({
      label: wr,
      latex: null,
      isCorrect: false,
      misconceptionTag: spec.tag,
      feedback: `Look closely at the error: ${spec.correctReason}`
    }))
  ]);
  const draft: RawDraft = {
    answerType: "choice",
    canonical: choices.find((c) => c.isCorrect)!.id,
    choices,
    variant: "error_debug",
    promptText: spec.prompt,
    promptLatex: spec.workLatex,
    hints: ["Check each algebra rule and sign carefully on the line shown."],
    steps: spec.fix.map((s) => ({ latex: s.latex, annotation: s.annotation ?? spec.correctReason }))
  };
  return finalizeProblem(spec.skillId, seed, surface, draft);
}

export function getRefresher(refId: Alg1RefresherId, seed: number, surface: Surface): ProblemObject {
  const rng = rngFor(refId, seed);
  let skillId = "U1.S1";
  let draft: RawDraft;

  switch (refId) {
    case "REF.INT_FRAC": {
      skillId = "U1.S4";
      const a = -rng.int(3, 12);
      const b = -rng.int(2, 9);
      const ans = a - b;
      draft = {
        answerType: "integer",
        canonical: String(ans),
        answerLatex: String(ans),
        variant: "refresher",
        promptText: `Refresher (Signed Arithmetic): Evaluate:`,
        promptLatex: `${a} - (${b})`,
        hints: [`Subtracting a negative turns into addition: $${a} - (${b}) = ${a} + ${-b}$.`],
        steps: [
          { latex: `${a} - (${b}) = ${a} + ${-b}`, annotation: "Rewrite subtracting a negative as adding a positive." },
          ans === 0
            ? { latex: `${a} + ${-b} = 0`, annotation: "Opposites add to 0." }
            : { latex: `${Math.max(-a, -b)} - ${Math.min(-a, -b)} = ${Math.abs(ans)}`, annotation: "The signs are different, so subtract the smaller size from the larger size." },
          ...(ans === 0 ? [] : [{ latex: `${a} + ${-b} = ${ans}`, annotation: `The number with the larger size is ${ans < 0 ? "negative, so the answer is negative" : "positive, so the answer is positive"}.` }])
        ]
      };
      break;
    }
    case "REF.DIST_LIKE": {
      skillId = "U1.S5";
      const k = -rng.int(2, 5);
      const a = rng.int(2, 5);
      const b = -rng.int(2, 6);
      const c = rng.int(2, 7);
      const xCoeff = k * a + c;
      const constTerm = k * b;
      const ans = `${xCoeff}x ${constTerm >= 0 ? "+" : "-"} ${Math.abs(constTerm)}`;
      draft = {
        answerType: "expression",
        canonical: ans,
        answerLatex: ans,
        variables: ["x"],
        variant: "refresher",
        promptText: `Refresher (Distribution & Like Terms): Simplify:`,
        promptLatex: `${k}(${a}x ${b}) + ${c}x`,
        hints: [`Distribute $${k}$ to BOTH terms inside the parentheses, then combine $x$-terms.`],
        steps: [
          { latex: `${k * a}x + ${constTerm} + ${c}x`, annotation: `Distribute $${k}$ to both terms: $${k} \\cdot ${a}x = ${k * a}x$ and $${k} \\cdot (${b}) = ${constTerm}$.` },
          { latex: `${fmtCoeffVar(xCoeff, "x", true)} ${fmtSigned(constTerm, xCoeff === 0)}`.trim(), annotation: `Combine like $x$-terms: $${k * a}x + ${c}x = ${fmtCoeffVar(xCoeff, "x", true) || "0"}$.` }
        ]
      };
      break;
    }
    case "REF.SLOPE_INT": {
      skillId = "U1.S1";
      const x1 = rng.int(-4, 1);
      const dx = rng.pick([2, 3, 4]);
      const m = rng.pick([-3, -2, 2, 3]);
      const y1 = rng.int(-5, 5);
      const x2 = x1 + dx;
      const y2 = y1 + m * dx;
      draft = {
        answerType: "integer",
        canonical: String(m),
        answerLatex: String(m),
        variant: "refresher",
        promptText: `Refresher (Slope Formula): Find the slope of the line through $(${x1}, ${y1})$ and $(${x2}, ${y2})$:`,
        hints: [r`Compute rise over run: $m = \frac{y_2 - y_1}{x_2 - x_1}$.`],
        steps: [
          { latex: `${y2} - ${paren(y1)} = ${m * dx}`, annotation: "Find the rise. Subtract the $y$-values." },
          { latex: `${x2} - ${paren(x1)} = ${dx}`, annotation: "Find the run. Subtract the $x$-values in the same order." },
          { latex: `m = \\frac{${m * dx}}{${dx}} = ${m}`, annotation: "Divide change in $y$ by change in $x$." }
        ]
      };
      break;
    }
    case "REF.POWERS": {
      skillId = "U4.S1";
      const a = rng.int(2, 5);
      const b = rng.int(2, 4);
      const c = rng.int(1, 3);
      const ans = a + b - c;
      draft = {
        answerType: "integer",
        canonical: String(ans),
        answerLatex: String(ans),
        variant: "refresher",
        promptText: `Refresher (Exponent Laws): When $\\frac{x^{${a}} \\cdot x^{${b}}}{x^{${c}}}$ is simplified to $x^k$, what is $k$?`,
        hints: ["Add exponents when multiplying same bases; subtract when dividing."],
        steps: [
          { latex: `x^{${a}} \\cdot x^{${b}} = x^{${a} + ${b}} = x^{${a + b}}`, annotation: "Use the product rule on the top. Add the exponents." },
          { latex: `\\frac{x^{${a + b}}}{x^{${c}}} = x^{${a + b} - ${c}} = x^{${ans}}`, annotation: "Use the quotient rule. Subtract the exponents." },
          { latex: `k = ${ans}`, annotation: "The exponent of $x$ is $k$." }
        ]
      };
      break;
    }
    case "REF.SQUARES": {
      skillId = "U5.S4";
      const n = rng.int(6, 15);
      draft = {
        answerType: "integer",
        canonical: String(n * n),
        answerLatex: String(n * n),
        variant: "refresher",
        promptText: `Refresher (Perfect Squares): Evaluate $${n}^2$:`,
        hints: [`Multiply $${n} \\times ${n}$.`],
        steps: [
          { latex: `${n}^2 = ${n} \\cdot ${n}`, annotation: `The exponent 2 means two factors of ${n}.` },
          n > 10
            ? { latex: `${n} \\cdot 10 = ${n * 10}, \\quad ${n} \\cdot ${n - 10} = ${n * (n - 10)}`, annotation: `Split the second ${n} into $10 + ${n - 10}$, and multiply each part.` }
            : { latex: `${n} \\cdot 5 = ${n * 5}, \\quad ${n} \\cdot ${n - 5} = ${n * (n - 5)}`, annotation: `Split the second ${n} into $5 + ${n - 5}$, and multiply each part.` },
          { latex: `${n}^2 = ${n > 10 ? n * 10 : n * 5} + ${n > 10 ? n * (n - 10) : n * (n - 5)} = ${n * n}`, annotation: `Add the parts. Memorizing squares up to $15^2 = 225$ speeds up factoring and radicals.` }
        ]
      };
      break;
    }
  }
  return finalizeProblem(skillId, seed, surface, draft);
}

function generate(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  if (options.variant === "error_debug") {
    const sk = ALG1_SKILL_BY_ID[skillId];
    const unitId = sk?.unit ?? skillId.split(".")[0] ?? "U1";
    return generateErrorDebug(unitId, seed, options.surface);
  }
  const gen = ALL_GENERATORS[skillId];
  if (!gen) throw new Error(`Unknown Algebra 1 skillId: ${skillId}`);
  const rng = rngFor(skillId, seed, options.variant ?? "");
  const draft = gen(rng, options.surface, options.variant, seed);
  return finalizeProblem(skillId, seed, options.surface, draft);
}

function generateTwin(problem: ProblemObject): ProblemObject {
  for (let attempt = 1; attempt <= 50; attempt++) {
    const nextSeed = deriveSeed(problem.seed, `twin:${attempt}`);
    const keepVariant = attempt <= 15 && problem.variant && problem.variant !== "standard";
    const twin = generate(problem.skillId, nextSeed, {
      surface: problem.surface,
      ...(keepVariant && problem.variant ? { variant: problem.variant } : {})
    });
    if (twin.promptLatex !== problem.promptLatex || twin.promptText !== problem.promptText) {
      return twin;
    }
  }
  return generate(problem.skillId, deriveSeed(problem.seed, "twin:fallback"), { surface: problem.surface });
}

interface SlotSpec {
  skill: string;
  variant?: string;
}

function rep(skill: string, count: number): SlotSpec[] {
  return Array.from({ length: count }, () => ({ skill }));
}

const ASSESSMENT_BLUEPRINTS: Readonly<Record<string, readonly SlotSpec[]>> = {
  U1: [...rep("U1.S1", 2), ...rep("U1.S2", 2), ...rep("U1.S3", 2), ...rep("U1.S4", 2), ...rep("U1.S5", 2), ...rep("U1.S6", 2), ...rep("U1.S7", 2), { skill: "U1.S1", variant: "error_debug" }],
  U2: [...rep("U2.S1", 2), ...rep("U2.S2", 2), ...rep("U2.S3", 3), ...rep("U2.S4", 2), ...rep("U2.S5", 3), ...rep("U2.S6", 2), { skill: "U2.S5", variant: "error_debug" }],
  CI1: [
    ...rep("U1.S1", 2), ...rep("U1.S2", 1), ...rep("U1.S3", 2), ...rep("U1.S4", 1), ...rep("U1.S5", 1), ...rep("U1.S6", 2), ...rep("U1.S7", 1),
    ...rep("U2.S1", 2), ...rep("U2.S2", 2), ...rep("U2.S3", 2), ...rep("U2.S4", 1), ...rep("U2.S5", 2), ...rep("U2.S6", 1)
  ],
  U3: [...rep("U3.S1", 3), ...rep("U3.S2", 2), ...rep("U3.S3", 2), ...rep("U3.S4", 2), ...rep("U3.S5", 3), ...rep("U3.S6", 2), { skill: "U3.S1", variant: "error_debug" }],
  U4: [...rep("U4.S1", 3), ...rep("U4.S2", 3), ...rep("U4.S3", 3), ...rep("U4.S4", 3), ...rep("U4.S5", 2), { skill: "U4.S3", variant: "error_debug" }],
  MIDTERM: [
    ...rep("U1.S1", 1), ...rep("U1.S2", 1), ...rep("U1.S3", 1), ...rep("U1.S5", 1), ...rep("U1.S6", 1), ...rep("U1.S7", 1),
    ...rep("U2.S1", 1), ...rep("U2.S2", 1), ...rep("U2.S3", 2), ...rep("U2.S5", 1), ...rep("U2.S6", 1),
    ...rep("U3.S1", 2), ...rep("U3.S2", 1), ...rep("U3.S3", 1), ...rep("U3.S4", 1), ...rep("U3.S5", 1), ...rep("U3.S6", 1),
    ...rep("U4.S1", 2), ...rep("U4.S2", 1), ...rep("U4.S3", 1), ...rep("U4.S4", 1), ...rep("U4.S5", 1)
  ],
  U5: [...rep("U5.S1", 2), ...rep("U5.S2", 2), ...rep("U5.S3", 2), ...rep("U5.S4", 2), ...rep("U5.S5", 2), ...rep("U5.S6", 3), ...rep("U5.S7", 1), { skill: "U5.S2", variant: "error_debug" }],
  U6: [...rep("U6.S1", 3), ...rep("U6.S2", 3), ...rep("U6.S3", 3), ...rep("U6.S4", 3), ...rep("U6.S5", 2), { skill: "U6.S2", variant: "error_debug" }],
  CI2: [
    { skill: "U1.S3" }, { skill: "U2.S3" }, { skill: "U3.S4" }, { skill: "U4.S3" },
    ...rep("U5.S1", 1), ...rep("U5.S2", 1), ...rep("U5.S3", 1), ...rep("U5.S4", 2), ...rep("U5.S5", 2), ...rep("U5.S6", 1), ...rep("U5.S7", 1),
    ...rep("U6.S1", 2), ...rep("U6.S2", 2), ...rep("U6.S3", 1), ...rep("U6.S4", 1), ...rep("U6.S5", 1)
  ],
  U7: [...rep("U7.S1", 3), ...rep("U7.S2", 2), ...rep("U7.S3", 3), ...rep("U7.S4", 2), ...rep("U7.S5", 2), ...rep("U7.S6", 2), { skill: "U7.S1", variant: "error_debug" }],
  U8: [...rep("U8.S1", 3), ...rep("U8.S2", 2), ...rep("U8.S3", 3), ...rep("U8.S4", 4), ...rep("U8.S5", 2), { skill: "U8.S4", variant: "error_debug" }],
  CI3: [
    { skill: "U1.S6" }, { skill: "U2.S2" }, { skill: "U4.S1" }, { skill: "U5.S6" },
    ...rep("U7.S1", 2), ...rep("U7.S2", 2), ...rep("U7.S3", 2), ...rep("U7.S4", 1), ...rep("U7.S5", 1), ...rep("U7.S6", 1),
    ...rep("U8.S1", 2), ...rep("U8.S2", 1), ...rep("U8.S3", 2), ...rep("U8.S4", 1), ...rep("U8.S5", 1)
  ],
  U9: [...rep("U9.S1", 3), ...rep("U9.S2", 2), ...rep("U9.S3", 3), ...rep("U9.S4", 4), ...rep("U9.S5", 2), { skill: "U9.S4", variant: "error_debug" }],
  FINAL: [
    // Domain A (7): U1–U2
    { skill: "U1.S1" }, { skill: "U1.S3" }, { skill: "U1.S5" }, { skill: "U1.S6" },
    { skill: "U2.S2" }, { skill: "U2.S3" }, { skill: "U2.S5" },
    // Domain B (7): U3–U4
    { skill: "U3.S1" }, { skill: "U3.S2" }, { skill: "U3.S4" }, { skill: "U3.S6" },
    { skill: "U4.S1" }, { skill: "U4.S3" }, { skill: "U4.S5" },
    // Domain C (10): U5–U7
    { skill: "U5.S2" }, { skill: "U5.S4" }, { skill: "U5.S5" }, { skill: "U5.S6" },
    { skill: "U6.S1" }, { skill: "U6.S2" }, { skill: "U6.S5" },
    { skill: "U7.S1" }, { skill: "U7.S3" }, { skill: "U7.S6" },
    // Domain D (6): U8–U9
    { skill: "U8.S1" }, { skill: "U8.S3" }, { skill: "U8.S4" },
    { skill: "U9.S1" }, { skill: "U9.S3" }, { skill: "U9.S4" }
  ]
};

function generateAssessment(assessment: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessment {
  const normForm = String(form || "A").toUpperCase();
  const baseKey = `A1-${assessment.id}-${normForm}`;
  const seenPrompts = new Set<string>();
  const items: GeneratedAssessmentItem[] = [];

  const slots: readonly SlotSpec[] =
    ASSESSMENT_BLUEPRINTS[assessment.id] ??
    Array.from({ length: assessment.itemCount }, (_, i) => ({
      skill: assessment.skillIds[i % assessment.skillIds.length]!
    }));

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    let chosen: ProblemObject | null = null;
    for (let retry = 0; retry < 100; retry++) {
      const s = deriveSeed(seed, retry === 0 ? `${baseKey}:item:${i}` : `${baseKey}:item:${i}:r:${retry}`);
      const candidate = generate(slot.skill, s, {
        surface,
        ...(slot.variant ? { variant: slot.variant } : {})
      });
      const sig = `${candidate.promptText}||${candidate.promptLatex ?? ""}||${JSON.stringify(candidate.visual ?? null)}`;
      if (!seenPrompts.has(sig)) {
        chosen = candidate;
        break;
      }
    }
    if (!chosen) {
      const s = deriveSeed(seed, `${baseKey}:item:${i}:fb`);
      chosen = generate(slot.skill, s, {
        surface,
        ...(slot.variant ? { variant: slot.variant } : {})
      });
    }
    seenPrompts.add(`${chosen.promptText}||${chosen.promptLatex ?? ""}||${JSON.stringify(chosen.visual ?? null)}`);
    items.push({ index: items.length + 1, problem: chosen });
  }

  // Unit 2–9 spiral tail (3 prior-unit items; never counted toward the unit gate).
  const tailCount = assessment.spiralTailCount ?? 0;
  if (tailCount > 0 && assessment.unitId) {
    const unitNum = Number(assessment.unitId.replace(/^U/, ""));
    const priorSkills = ALG1_UNITS.filter((u) => u.number < unitNum).flatMap((u) => u.skills.map((s) => s.id));
    if (priorSkills.length > 0) {
      for (let t = 0; t < tailCount; t++) {
        const idx = Math.abs(deriveSeed(seed, `${baseKey}:sp-sk:${t}`)) % priorSkills.length;
        const skillId = priorSkills[idx]!;
        let chosen: ProblemObject | null = null;
        for (let retry = 0; retry < 40; retry++) {
          const s = deriveSeed(seed, `${baseKey}:sp:${t}:${retry}`);
          const candidate = generate(skillId, s, { surface });
          const sig = `${candidate.promptText}||${candidate.promptLatex ?? ""}||${JSON.stringify(candidate.visual ?? null)}`;
          if (!seenPrompts.has(sig)) {
            chosen = candidate;
            break;
          }
        }
        if (!chosen) chosen = generate(skillId, deriveSeed(seed, `${baseKey}:sp:${t}:fb`), { surface });
        seenPrompts.add(`${chosen.promptText}||${chosen.promptLatex ?? ""}||${JSON.stringify(chosen.visual ?? null)}`);
        items.push({ index: items.length + 1, problem: chosen, spiral: true });
      }
    }
  }

  return {
    assessmentId: assessment.id,
    form: normForm,
    seed,
    items
  };
}

export const engine: CourseEngine = {
  generate,
  generateTwin,
  generateAssessment
};
