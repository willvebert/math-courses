/**
 * Prealgebra v2 `CourseEngine`: adapts the pure deterministic generators in `./generators/v1-core.js`
 * onto strict `ProblemObjectSchema` (canonical `AnswerType`, `VisualSpec`, `WordScaffold`, `Surface`,
 * and `Unit 2+` spiral-tail assessments) with 100% golden-seed content parity.
 */
import {
  ProblemObjectSchema,
  type AnswerType,
  type AssessmentConfig,
  type Choice,
  type CourseEngine,
  type GeneratedAssessment,
  type GeneratedAssessmentItem,
  type GenerateOptions,
  type ItemType,
  type ProblemObject,
  type Surface,
  type Tool,
  type VisualSpec,
  type WordScaffold
} from "@vdm/contracts";
import { PREALG_SKILL_BY_ID, PREALG_UNITS } from "./curriculum.ts";
import { ASSESSMENT_BLUEPRINTS, generateCore, hashSeed, type RawProblem, type RawWordScaffold } from "./generators/v1-core.js";
import { breakdownFor } from "./generators/breakdowns.ts";

function toV1Surface(surface: Surface): "desktop" | "mobile" | "print" {
  if (surface === "drill") return "mobile";
  if (surface === "print") return "print";
  return "desktop";
}

function adaptVisual(svgData: RawProblem["svgData"]): VisualSpec | null {
  if (!svgData || typeof svgData !== "object" || !svgData.type) return null;
  if (svgData.type === "number-line") {
    const rawIntervals = Array.isArray(svgData.intervals) ? (svgData.intervals as Array<Record<string, unknown>>) : [];
    const min = typeof svgData.min === "number" ? svgData.min : -10;
    const max = typeof svgData.max === "number" ? svgData.max : 10;
    const step = typeof svgData.step === "number" && svgData.step > 0 ? svgData.step : 2;
    return {
      type: "number-line",
      min,
      max,
      step,
      labelEvery: 1,
      points: [],
      intervals: rawIntervals.map((iv) => ({
        from: iv.fromNegInf ? null : typeof iv.from === "number" ? iv.from : null,
        to: iv.toInf ? null : typeof iv.to === "number" ? iv.to : null,
        fromOpen: !iv.fromClosed,
        toOpen: !iv.toClosed,
        tone: "primary" as const
      }))
    };
  }
  const params = (svgData.params && typeof svgData.params === "object" ? svgData.params : {}) as Record<string, unknown>;
  if (svgData.type === "coordGrid") {
    const pts = Array.isArray(params.points)
      ? (params.points as Array<{ x: number; y: number; label?: string }>).map((pt) => ({
          x: pt.x,
          y: pt.y,
          ...(pt.label ? { label: pt.label } : {})
        }))
      : [];
    return {
      type: "coord-plane",
      xRange: [-8, 8],
      yRange: [-8, 8],
      gridStep: 1,
      points: pts,
      curves: [],
      regions: []
    };
  }
  if (svgData.type === "anglePair") return { type: "prealg-angle-pair", data: params };
  if (svgData.type === "circle") return { type: "prealg-circle", data: params };
  if (svgData.type === "cylinder") return { type: "prealg-cylinder", data: params };
  if (svgData.type === "rightTriangle") return { type: "prealg-right-triangle", data: params };
  return null;
}

function adaptWordScaffold(ws: RawWordScaffold | null, promptText: string): WordScaffold | null {
  if (!ws) return null;
  const opts = Array.isArray(ws.varOptions)
    ? ws.varOptions.map((o, i) => (typeof o === "string" ? { label: o, correct: i === 0 } : { label: o.label, correct: Boolean(o.correct) }))
    : [];
  if (opts.length < 2 || !ws.cluePhrases?.length) return null;
  const correctOpt = opts.find((o) => o.correct)?.label ?? opts[0]!.label;
  return {
    targetPrompt: promptText || ws.varPrompt,
    targetQuantity: correctOpt,
    targetUnits: ws.unitLabel ?? "",
    noisePhrases: [],
    cluePhrases: ws.cluePhrases.map((c) => ({ text: c.text, role: c.role, mathPiece: "" })),
    varPrompt: ws.varPrompt,
    varOptions: opts,
    concreteCheck: { prompt: ws.exampleQuestion, answer: ws.exampleAnswer },
    translationSteps: [{ english: ws.cluePhrases.map((c) => c.text).join("; "), mathLatex: ws.modelLatex }],
    modelCanonical: ws.modelCanonical,
    modelLatex: ws.modelLatex,
    unitLabel: ws.unitLabel ?? "",
    sanityQuestion: ws.sanityQuestion,
    sanityAnswer: ws.sanityAnswer,
    unitTrapCheck: ws.unitLabel ? `Confirm your final value is in ${ws.unitLabel}.` : ""
  };
}

function adaptChoices(rawChoices: RawProblem["choices"]): Choice[] | null {
  if (!Array.isArray(rawChoices) || rawChoices.length === 0) return null;
  return rawChoices.map((c) => {
    const hasProse = typeof c.latex === "string" && c.latex.includes("\\text{");
    return {
      id: c.id,
      label: c.label,
      latex: hasProse ? null : (c.latex ?? null),
      isCorrect: Boolean(c.isCorrect),
      misconceptionTag: c.isCorrect ? null : (c.misconceptionTag ?? null),
      feedback: c.feedback ?? ""
    };
  });
}

function mapAnswerSpec(
  raw: RawProblem,
  choices: Choice[] | null
): {
  itemType: ItemType;
  answerType: AnswerType;
  canonical: string;
  latex: string | undefined;
  variables: string[] | undefined;
  meta: Record<string, unknown>;
} {
  const baseMeta: Record<string, unknown> = { ...(raw.answer.meta ?? {}), rawCanonical: raw.answer.canonical, v1AnswerType: raw.answer.type };
  const variables = raw.answer.variables && raw.answer.variables.length > 0 ? raw.answer.variables : undefined;

  if (raw.inputType === "multi_select" || raw.answer.type === "multi_select") {
    return {
      itemType: "multi_select",
      answerType: "multi_select",
      canonical: raw.answer.canonical,
      latex: raw.answer.latex,
      variables,
      meta: baseMeta
    };
  }

  if (choices && choices.length >= 2) {
    const correct = choices.find((c) => c.isCorrect) ?? choices[0]!;
    return {
      itemType: "choice",
      answerType: "choice",
      canonical: correct.id,
      latex: correct.latex ?? raw.answer.latex,
      variables,
      meta: baseMeta
    };
  }

  const canon = String(raw.answer.canonical ?? "").trim();
  switch (raw.answer.type) {
    case "numeric": {
      const isInt = /^-?\d+$/.test(canon);
      return { itemType: "free_response", answerType: isInt ? "integer" : "decimal", canonical: canon, latex: raw.answer.latex, variables, meta: baseMeta };
    }
    case "fraction":
      return {
        itemType: "free_response",
        answerType: "fraction",
        canonical: canon,
        latex: raw.answer.latex,
        variables,
        meta: { ...baseMeta, requiredForm: "simplified_fraction" }
      };
    case "undefined_or_numeric": {
      const isFrac = canon.includes("/");
      const isInt = /^-?\d+$/.test(canon);
      return {
        itemType: "free_response",
        answerType: isFrac ? "fraction" : isInt ? "integer" : "decimal",
        canonical: canon,
        latex: raw.answer.latex,
        variables,
        meta: { ...baseMeta, allowUndefined: true }
      };
    }
    case "prime_factorization":
      return {
        itemType: "free_response",
        answerType: "expression",
        canonical: canon,
        latex: raw.answer.latex,
        variables,
        meta: { ...baseMeta, requiredForm: "prime_factorization" }
      };
    case "expression":
      return { itemType: "free_response", answerType: "expression", canonical: canon, latex: raw.answer.latex, variables, meta: baseMeta };
    case "equation":
      return { itemType: "free_response", answerType: "equation", canonical: canon, latex: raw.answer.latex, variables, meta: baseMeta };
    case "literal":
      return {
        itemType: "free_response",
        answerType: "equation",
        canonical: canon,
        latex: raw.answer.latex,
        variables,
        meta: { ...baseMeta, requiredForm: "isolated" }
      };
    case "inequality":
    case "compound_inequality":
      return { itemType: "free_response", answerType: "inequality", canonical: canon, latex: raw.answer.latex, variables, meta: baseMeta };
    case "int_bound": {
      const low = raw.answer.meta?.low;
      const high = raw.answer.meta?.high;
      const listCanon = low !== undefined && high !== undefined ? `${low}, ${high}` : canon.replace(/\s+and\s+/i, ", ");
      return { itemType: "free_response", answerType: "list", canonical: listCanon, latex: raw.answer.latex, variables, meta: baseMeta };
    }
    case "radical":
      return {
        itemType: "free_response",
        answerType: "radical",
        canonical: canon,
        latex: raw.answer.latex,
        variables,
        meta: { ...baseMeta, requiredForm: "simplified_radical" }
      };
    case "sci_notation":
      return {
        itemType: "free_response",
        answerType: "expression",
        canonical: canon,
        latex: raw.answer.latex,
        variables,
        meta: { ...baseMeta, requiredForm: "scientific_notation" }
      };
    case "ordered_pair":
      return { itemType: "free_response", answerType: "ordered_pair", canonical: canon, latex: raw.answer.latex, variables, meta: baseMeta };
    case "pi_term":
      return {
        itemType: "free_response",
        answerType: "expression",
        canonical: canon,
        latex: raw.answer.latex,
        variables,
        meta: { ...baseMeta, requiredForm: "exact_pi" }
      };
    default:
      return { itemType: "free_response", answerType: "text", canonical: canon, latex: raw.answer.latex, variables, meta: baseMeta };
  }
}

function adaptProblem(raw: RawProblem, skillId: string, seed: number, surface: Surface): ProblemObject {
  const skill = PREALG_SKILL_BY_ID[skillId];
  if (!skill) throw new Error(`Unknown Prealgebra skillId: ${skillId}`);

  const choices = adaptChoices(raw.choices);
  const mapped = mapAnswerSpec(raw, choices);
  const allowedTools: Tool[] = surface === "drill" ? [] : raw.allowCalculator ? ["scientific"] : [];
  const multiSelectOptions = mapped.itemType === "multi_select" ? (raw.multiSelectOptions ?? ["2", "3", "5", "9", "10", "none"]) : null;
  const tolerance = raw.allowCalculator && (skillId === "U9.S4" || skillId === "U9.S5") ? 0.05 : null;

  return ProblemObjectSchema.parse({
    id: `${skillId}:${seed}`,
    skillId,
    conceptId: skill.conceptId,
    unit: skill.unit,
    seed,
    surface,
    itemType: mapped.itemType,
    answerType: mapped.answerType,
    variant: raw.variant || null,
    allowedTools,
    stimulus: null,
    promptText: raw.promptText ?? "",
    promptLatex: raw.promptLatex ?? null,
    visual: adaptVisual(raw.svgData),
    answer: {
      type: mapped.answerType,
      canonical: mapped.canonical,
      ...(mapped.latex !== undefined ? { latex: mapped.latex } : {}),
      ...(mapped.variables ? { variables: mapped.variables } : {}),
      meta: mapped.meta
    },
    tolerance,
    hints: Array.isArray(raw.hints) ? raw.hints.filter(Boolean) : [],
    steps: (raw.steps ?? [])
      .filter((st) => st && (st.annotation || st.latex))
      .map((st) => ({
        ...(st.latex ? { latex: st.latex } : {}),
        annotation: st.annotation || st.latex || "Step"
      })),
    fadedSteps: null,
    misconceptions: (raw.misconceptions ?? [])
      .filter((m) => m && m.tag && m.feedback)
      .map((m) => ({ tag: m.tag, match: String(m.match ?? ""), feedback: m.feedback })),
    choices,
    multiSelectOptions,
    wordScaffold: adaptWordScaffold(raw.wordScaffold, raw.promptText) ?? (surface === "study" || surface === "drill" ? breakdownFor(skillId, raw) : null),
    refresherId: null
  });
}

function generate(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  const v1Surface = toV1Surface(options.surface);
  const raw = generateCore(skillId, seed, {
    surface: v1Surface,
    ...(options.variant ? { variant: options.variant } : {})
  });
  return adaptProblem(raw, skillId, seed, options.surface);
}

/** What makes a question look different. When it prints no math, the picture is the question. */
function promptKey(p: ProblemObject): string {
  return `${p.promptText}||${p.promptLatex ?? JSON.stringify(p.visual)}`;
}

function generateTwin(problem: ProblemObject): ProblemObject {
  for (let attempt = 1; attempt <= 50; attempt++) {
    const nextSeed = hashSeed(`${problem.seed}:twin:${attempt}`);
    const keepVariant = attempt <= 15 && problem.variant && problem.variant !== "standard";
    const twin = generate(problem.skillId, nextSeed, {
      surface: problem.surface,
      ...(keepVariant && problem.variant ? { variant: problem.variant } : {})
    });
    if (promptKey(twin) !== promptKey(problem)) {
      return twin;
    }
  }
  return generate(problem.skillId, hashSeed(problem.seed + 99991), { surface: problem.surface });
}

function generateAssessment(assessment: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessment {
  const bp = ASSESSMENT_BLUEPRINTS[assessment.id];
  const normForm = String(form || "A").toUpperCase();
  const masterKey = `PA-V2-${assessment.id}-${normForm}-${seed}`;
  const seenPrompts = new Set<string>();
  const items: GeneratedAssessmentItem[] = [];

  const slots: ReadonlyArray<{ skill: string; variant?: string }> = bp
    ? bp.slots
    : Array.from({ length: assessment.itemCount }, (_, i) => ({
        skill: assessment.skillIds[i % assessment.skillIds.length]!
      }));

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    let chosen: ProblemObject | null = null;
    for (let retry = 0; retry < 50; retry++) {
      const s = hashSeed(retry === 0 ? `${masterKey}:item:${i}` : `${masterKey}:item:${i}:retry:${retry}`);
      const candidate = generate(slot.skill, s, {
        surface,
        ...(slot.variant ? { variant: slot.variant } : {})
      });
      const sig = promptKey(candidate);
      if (!seenPrompts.has(sig)) {
        chosen = candidate;
        break;
      }
    }
    if (!chosen) {
      const s = hashSeed(`${masterKey}:item:${i}:fallback`);
      chosen = generate(slot.skill, s, {
        surface,
        ...(slot.variant ? { variant: slot.variant } : {})
      });
    }
    seenPrompts.add(promptKey(chosen));
    items.push({ index: items.length + 1, problem: chosen });
  }

  // Unit 2+ spiral tail (3 prior-unit review items; never counted toward the unit gate).
  const tailCount = assessment.spiralTailCount ?? 0;
  if (tailCount > 0 && assessment.unitId) {
    const unitNum = Number(assessment.unitId.replace(/^U/, ""));
    const priorSkills = PREALG_UNITS.filter((u) => u.number < unitNum).flatMap((u) => u.skills.map((s) => s.id));
    if (priorSkills.length > 0) {
      for (let t = 0; t < tailCount; t++) {
        const idx = hashSeed(`${masterKey}:spiral-skill:${t}`) % priorSkills.length;
        const skillId = priorSkills[idx]!;
        let chosen: ProblemObject | null = null;
        for (let retry = 0; retry < 30; retry++) {
          const s = hashSeed(`${masterKey}:spiral:${t}:${retry}`);
          const candidate = generate(skillId, s, { surface });
          const sig = promptKey(candidate);
          if (!seenPrompts.has(sig)) {
            chosen = candidate;
            break;
          }
        }
        if (!chosen) chosen = generate(skillId, hashSeed(`${masterKey}:spiral:${t}:fb`), { surface });
        seenPrompts.add(promptKey(chosen));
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
