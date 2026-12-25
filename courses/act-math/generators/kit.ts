/**
 * Enhanced ACT generator kit (spec 06 §3, 07). Every item is a 4-choice multiple-choice `ProblemObject`.
 * Rules enforced here: seeded draws only (no `Math.random()`), bounded retries (100), numeric choices ascending,
 * the key's position steered to a uniformly random slot, and every wrong choice carrying a `misconceptionTag`
 * plus a `trace` (the flawed procedure that produced it). `answer.meta` stores the params, style fingerprint and
 * traces so `verify()` can re-run each flawed procedure and the fidelity checks can read the item's shape.
 */
import { ProblemObjectSchema, type FadedSteps, type ProblemObject, type Surface, type VisualSpec, type WordScaffold } from "@vdm/contracts";
import { Rational, createRng, hideAnswerInFaded, type Rng } from "@vdm/math-kernel";
import { FADED_STEPS } from "../config.ts";
import { ACT_SKILLS } from "../curriculum.ts";

export const LETTERS = ["A", "B", "C", "D"] as const;
/** ACT surfaces allow the graphing calculator, except Drill (mode-driven, strictly none). */
export const toolsFor = (surface: Surface) => (surface === "drill" ? [] : ["desmos" as const]);

/* ---------- distractor recipes (07 §6) ---------- */

export type Recipe =
  | "stop-early" | "sign-slip" | "inverted" | "wrong-operation" | "missing-term" | "wrong-base" | "not-powered"
  | "radius-diameter" | "off-by-one" | "wrong-side" | "read-input" | "overgeneralize" | "rule-almost-right" | "extraneous" | "scale-unit";

/** Which recipe each watch-out tag represents. Every tag a generator emits must be listed. */
export const RECIPE_OF: Readonly<Record<string, Recipe>> = {
  blank_left_no_penalty: "wrong-operation", time_sink_early_question: "wrong-base", backsolve_started_at_extreme: "rule-almost-right",
  picked_zero_or_one: "overgeneralize", wrong_target_quantity: "stop-early", unit_mismatch_in_setup: "scale-unit",
  less_than_order_reversed: "sign-slip", setup_only_solved_anyway: "stop-early", deg_rad_mode_mismatch: "rule-almost-right",
  disabled_function_assumed: "rule-almost-right", calc_slower_than_mental: "wrong-operation", answered_intermediate_value: "stop-early",
  repeating_cycle_off_by_one: "off-by-one", fraction_of_remainder_vs_original: "wrong-base", must_be_true_single_example: "overgeneralize",
  rational_irrational_rule_misapplied: "overgeneralize", neg_exponent_flips_sign: "sign-slip", radical_distribution_error: "missing-term",
  ratio_part_vs_whole: "wrong-base", percent_of_vs_percent_more: "wrong-operation", successive_percent_added: "wrong-operation",
  reverse_percent_multiplied: "inverted", unit_conversion_inverted: "inverted", abs_value_one_branch: "missing-term",
  integer_range_extreme_missed: "rule-almost-right", inequality_flip_missed: "sign-slip", distribute_negative_dropped: "sign-slip",
  slope_perpendicular_sign: "sign-slip", fixed_vs_rate_swapped: "wrong-operation", system_target_combination_missed: "stop-early",
  no_solution_vs_infinite_swap: "rule-almost-right", sequence_term_slip: "off-by-one", freshman_square: "missing-term",
  factor_missed_gcf: "missing-term", vieta_sign_error: "sign-slip", discriminant_sign_or_4a_drop: "missing-term",
  axis_of_symmetry_not_midpoint: "rule-almost-right", vertex_form_sign_flip: "sign-slip", factor_theorem_sign: "sign-slip",
  extraneous_root_unchecked: "extraneous", binomial_coefficient_slip: "off-by-one", complex_i_slip: "rule-almost-right",
  composition_order_reversed: "rule-almost-right", domain_exclusion_forgotten: "overgeneralize", inverse_swap_missed: "inverted",
  rate_of_change_vs_value: "read-input", transformation_direction_flip: "sign-slip", growth_factor_vs_rate: "wrong-operation",
  exponent_period_mult_vs_div: "inverted", asymptote_vs_hole: "rule-almost-right", log_rule_misapplied: "missing-term",
  figure_assumed_to_scale: "read-input", polygon_angle_formula_slip: "off-by-one", scale_factor_not_powered: "not-powered",
  sohcahtoa_wrong_side: "wrong-side", special_triangle_ratio_swap: "wrong-side", diameter_used_as_radius: "radius-diameter",
  inscribed_vs_central_angle: "rule-almost-right", composite_area_double_count: "wrong-operation", distance_formula_sign: "sign-slip",
  section_fraction_wrong_end: "inverted", cone_forgot_one_third: "missing-term", law_choice_wrong: "rule-almost-right",
  amplitude_period_swap: "wrong-side", vector_component_slip: "missing-term", empirical_rule_wrong_tail: "rule-almost-right",
  mean_median_shift_effect: "rule-almost-right", residual_sign_reversed: "sign-slip", correlation_vs_causation: "overgeneralize",
  sample_vs_population_bias: "overgeneralize", inference_overreach: "overgeneralize", conditional_wrong_denominator: "wrong-base",
  with_vs_without_replacement: "rule-almost-right", order_matters_confusion: "wrong-operation"
};

/** Stock closers (07 §3.2, §3.7). The stem's last sentence must contain the phrase its `closer` names. */
export const CLOSERS = {
  value: /What is the value of/i,
  what: /What is |What are the|What percent|What fraction|What value|What was the|What number/i,
  which: /Which of the following/i,
  howmany: /How (many|much)/i,
  closest: /closest to/i,
  must: /must be true/i,
  could: /could be/i
} as const;
export type Closer = keyof typeof CLOSERS;

export type ChoiceMode = "numeric" | "expression" | "verbal" | "pair" | "factorial" | "claim-reason";

export interface Cand {
  /** Pure math; set `label` instead (with `latex: null`) for prose. */
  latex?: string;
  label?: string;
  /** Required for wrong choices. */
  tag?: string | null;
  /** The mistake that leads to this choice, in plain words. The student reads it as the choice's feedback. */
  trace?: string;
  /** Key of the flawed procedure in the skill's `errs` table (unique within an item). */
  why?: string;
  /** Overrides the recipe implied by `tag` when the error's structure differs from the tag's usual one. */
  recipe?: Recipe;
  /** Exact numeric value; when every choice has one they are sorted strictly ascending. */
  value?: Rational;
}

export interface Step {
  latex?: string;
  annotation: string;
}

export interface Draft {
  stem: string;
  latex?: string | null;
  visual?: VisualSpec | null;
  variant?: string;
  /** Difficulty level 1–7 (07 §4). */
  level: number;
  /** Number of solution steps the item needs. */
  steps: number;
  closer: Closer;
  mode: ChoiceMode;
  /** All three wrong statements fail for the same kind of reason (must-be-true items); exempt from the 3-recipe rule. */
  recipeExempt?: boolean;
  /** True when the real test would carry a formula note and this item does. */
  noteGiven?: boolean;
  modeling?: boolean;
  /** Key text for display / ledger. */
  answer: string;
  /** Key plus wrong candidates (supply 5 or more so the kit can steer the key position). */
  choices: { key: Cand; wrong: Cand[] };
  solution: Step[];
  hints: string[];
  fadedSteps?: FadedSteps | null;
  wordScaffold?: WordScaffold | null;
  refresherId?: string | null;
  /** Everything `verify()` needs to recompute the answer and rerun each flawed procedure. */
  params: Record<string, unknown>;
}

export function faded(steps: Step[]): FadedSteps | null {
  if (steps.length < 2) return null;
  const n = steps.length;
  return { steps: steps.map((s) => ({ ...(s.latex ? { latex: s.latex } : {}), annotation: s.annotation })), shownStepCounts: [Math.min(2, n - 1), Math.min(1, n - 1), 0] };
}

export const candText = (c: Cand): string => (c.latex ?? c.label ?? "").replace(/\s+/g, "").toLowerCase();

/** Words in a stem: whitespace tokens with `$` removed (a math span counts as the tokens it contains). */
export const stemWords = (stem: string): number => stem.replace(/\$/g, "").split(/\s+/).filter(Boolean).length;

export const tagRecipe = (tag: string | null | undefined): Recipe | null => (tag ? (RECIPE_OF[tag] ?? null) : null);
const recipeOf = (c: Cand): Recipe | null => c.recipe ?? tagRecipe(c.tag);

/**
 * Pick three wrong choices and a slot for the key. Numeric choices are placed ascending, so the slot is steered by
 * choosing how many wrong values sit below the key; when the supply cannot support the drawn slot the nearest
 * feasible one is used. Distinct recipes are preferred.
 */
export function assembleChoices(rng: Rng, key: Cand, wrong: Cand[]): { list: Cand[]; keyIndex: number } {
  const seen = new Set([candText(key)]);
  const unique: Cand[] = [];
  for (const c of wrong) {
    const k = candText(c);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    if (!c.tag || !c.trace || !c.why) throw new Error(`Wrong choice "${k}" needs a tag, a why key and a trace`);
    unique.push(c);
  }
  if (unique.length < 3) throw new Error("Need three distinct distractors");
  const numeric = key.value !== undefined && unique.every((c) => c.value !== undefined);
  const preferDistinct = (pool: Cand[], count: number, used: Set<Recipe | null>): Cand[] => {
    const real = rng.shuffle(pool);
    const out: Cand[] = [];
    const take = (list: Cand[], needNew: boolean): void => {
      for (const c of list) {
        const r = recipeOf(c);
        if (out.length < count && !out.includes(c) && (!needNew || !used.has(r))) { out.push(c); used.add(r); }
      }
    };
    take(real, true);
    take(real, false);
    return out;
  };
  const used = new Set<Recipe | null>();
  if (!numeric) {
    const picked = preferDistinct(unique, 3, used);
    const slot = rng.int(0, 3);
    const list = [...picked];
    list.splice(slot, 0, key);
    return { list, keyIndex: slot };
  }
  const kv = key.value as Rational;
  const lower = unique.filter((c) => (c.value as Rational).cmp(kv) < 0);
  const higher = unique.filter((c) => (c.value as Rational).cmp(kv) > 0);
  const lo = Math.max(0, 3 - higher.length);
  const hi = Math.min(3, lower.length);
  const slot = lo >= hi ? lo : rng.int(lo, hi);
  const picked = [...preferDistinct(lower, slot, used), ...preferDistinct(higher, 3 - slot, used)];
  const list = [...picked, key].sort((a, b) => (a.value as Rational).cmp(b.value as Rational));
  return { list, keyIndex: list.indexOf(key) };
}

export interface ItemMeta {
  params: Record<string, unknown>;
  variant: string | null;
  level: number;
  closer: Closer;
  mode: ChoiceMode;
  stemWords: number;
  steps: number;
  recipes: Array<Recipe | null>;
  /** Flawed procedure per wrong choice id. */
  traces: Record<string, string>;
  /** Flawed-procedure key per wrong choice id. */
  whys: Record<string, string>;
  /** Wrong choices deliberately share a recipe (statement-truth items). */
  recipeExempt: boolean;
  /** Normalized text of every choice by id (for `verify()` trace comparison). */
  texts: Record<string, string>;
  keyText: string;
  modeling: boolean;
  noteGiven: boolean;
  value: string;
}

export function finish(skillId: string, seed: number, surface: Surface, rng: Rng, d: Draft): ProblemObject {
  const row = ACT_SKILLS.find((s) => s.id === skillId);
  if (!row) throw new Error(`Unknown ACT skill ${skillId}`);
  // Redraw (bounded, deterministic) until the three wrong choices span at least three recipes.
  let assembled = assembleChoices(rng, d.choices.key, d.choices.wrong);
  for (let i = 0; i < 100 && !d.recipeExempt; i++) {
    const rs = new Set(assembled.list.filter((_, j) => j !== assembled.keyIndex).map((c) => recipeOf(c)));
    if (rs.size >= 3) break;
    assembled = assembleChoices(rng, d.choices.key, d.choices.wrong);
  }
  const { list, keyIndex } = assembled;
  const letter = LETTERS[keyIndex] as string;
  const traces: Record<string, string> = {};
  const texts: Record<string, string> = {};
  const recipes: Array<Recipe | null> = [];
  const whys: Record<string, string> = {};
  list.forEach((c, i) => {
    const id = LETTERS[i] as string;
    texts[id] = candText(c);
    if (i !== keyIndex) { traces[id] = c.trace as string; whys[id] = c.why as string; recipes.push(recipeOf(c)); }
  });
  const meta: ItemMeta = {
    params: d.params,
    variant: d.variant ?? null,
    level: d.level,
    closer: d.closer,
    mode: d.mode,
    stemWords: stemWords(d.stem),
    steps: d.steps,
    recipes,
    traces,
    whys,
    recipeExempt: d.recipeExempt ?? false,
    texts,
    keyText: candText(d.choices.key),
    modeling: d.modeling ?? false,
    noteGiven: d.noteGiven ?? false,
    value: d.answer
  };
  return ProblemObjectSchema.parse({
    id: `${skillId}:${seed}:${surface}`,
    skillId,
    conceptId: row.conceptId,
    unit: skillId.split(".")[0] as string,
    seed,
    surface,
    variant: d.variant ?? null,
    band: d.level,
    allowedTools: toolsFor(surface),
    promptText: d.stem,
    promptLatex: d.latex ?? null,
    visual: d.visual ?? null,
    hints: d.hints,
    steps: d.solution,
    fadedSteps: surface === "drill" ? null : hideAnswerInFaded(d.fadedSteps ?? (FADED_STEPS.has(skillId) ? faded(d.solution) : null), [d.choices.key.label ?? d.choices.key.latex ?? ""]),
    wordScaffold: surface === "drill" ? null : (d.wordScaffold ?? null),
    refresherId: d.refresherId ?? null,
    tolerance: null,
    itemType: "choice",
    answerType: "choice",
    answer: { type: "choice", canonical: letter, meta },
    choices: list.map((c, i) => ({
      id: LETTERS[i] as string,
      label: c.label ?? "",
      latex: c.label !== undefined ? null : (c.latex ?? ""),
      isCorrect: i === keyIndex,
      misconceptionTag: i === keyIndex ? null : (c.tag ?? null),
      feedback: i === keyIndex ? "" : (c.trace as string)
    })),
    misconceptions: []
  });
}

/** Uniform contract every skill module implements. */
export interface SkillGen {
  make(rng: Rng, surface: Surface): Draft;
  /** Independent recomputation from stored params: the key is right, and each wrong choice equals its flawed procedure. */
  verify(p: ProblemObject): boolean;
}

export const metaOf = (p: ProblemObject): ItemMeta => p.answer.meta as unknown as ItemMeta;

/** Choice integrity: one correct choice, ids line up with the canonical letter, numeric choices strictly ascending. */
export function choiceIntegrity(p: ProblemObject): boolean {
  const cs = p.choices;
  if (!cs || cs.length !== 4) return false;
  const keys = cs.filter((c) => c.isCorrect);
  if (keys.length !== 1 || keys[0]?.id !== p.answer.canonical) return false;
  const nums = cs.map((c) => (c.latex !== null && /^-?\d+(\.\d+)?$/.test(c.latex) ? Number(c.latex) : null));
  if (nums.every((n) => n !== null)) for (let i = 1; i < nums.length; i++) if ((nums[i] as number) <= (nums[i - 1] as number)) return false;
  return true;
}

/**
 * Re-run each flawed procedure: `errs[why](params)` must equal the text of the wrong choice stored under `why`.
 * Returns false when a wrong choice has no procedure or its text differs.
 */
export function tracesMatch(p: ProblemObject, errs: Readonly<Record<string, (q: any) => string | number | Rational | ValText | null>>): boolean {
  const m = metaOf(p);
  for (const c of p.choices ?? []) {
    if (c.isCorrect) continue;
    const why = m.whys[c.id];
    const fn = why ? errs[why] : undefined;
    if (!fn) return false;
    const got = fn(m.params);
    if (got === null) return false;
    const raw = typeof got === "string" ? got : typeof got === "object" && "latex" in got ? got.latex : tex(got instanceof Rational ? got : Rational.of(got as number));
    const text = raw.replace(/\s+/g, "").toLowerCase();
    if (text !== (c.latex ?? c.label).replace(/\s+/g, "").toLowerCase()) return false;
  }
  return true;
}

/* ---------- formatting & helpers ---------- */

export function tex(r: Rational): string {
  if (r.d === 1n) return r.n.toString();
  return `${r.n < 0n ? "-" : ""}\\frac{${r.n < 0n ? -r.n : r.n}}{${r.d}}`;
}
export const R = (n: number, d = 1): Rational => Rational.of(n, d);
export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export interface WrongSpec {
  /** Key into the skill's `errs` table; unique within an item. */
  why: string;
  tag: string;
  trace: string;
  recipe?: Recipe;
}
/** A decimal/other numeric choice whose display text differs from the exact fraction form. */
export interface ValText { latex: string; value: Rational }
type ErrFn = (q: any) => string | number | Rational | ValText | null;
const asRational = (v: Rational | number): Rational => (v instanceof Rational ? v : Rational.of(v));

/** Numeric key. */
export const numKey = (v: Rational | number): Cand => ({ latex: tex(asRational(v)), value: asRational(v) });
/** Decimal key shown as text (`0.009`) but ordered by its exact value. */
export const decKey = (text: string, value: Rational): Cand => ({ latex: text, value });
/** Text key: `latex` for math, `label` for prose. */
export const textKey = (kind: "latex" | "label", s: string): Cand => ({ [kind]: s });

/**
 * Run each flawed procedure and keep the ones that produce a usable value (non-null). Numbers become numeric
 * choices (sorted ascending); strings become text choices of the given `kind`.
 */
export function wrongsOf(q: unknown, errs: Readonly<Record<string, ErrFn>>, specs: readonly WrongSpec[], kind: "latex" | "label" = "latex"): Cand[] {
  const out: Cand[] = [];
  for (const sp of specs) {
    const fn = errs[sp.why];
    if (!fn) throw new Error(`No flawed procedure "${sp.why}"`);
    const v = fn(q);
    if (v === null) continue;
    const base = { tag: sp.tag, why: sp.why, trace: sp.trace, ...(sp.recipe ? { recipe: sp.recipe } : {}) };
    if (typeof v === "string") out.push({ ...base, [kind]: v });
    else if (typeof v === "object" && "latex" in v) out.push({ ...base, latex: v.latex, value: v.value });
    else out.push({ ...base, latex: tex(asRational(v)), value: asRational(v) });
  }
  return out;
}

/** True when the draft has a key and at least three distinct wrong choices (so `finish()` cannot throw). */
export function enough(choices: { key: Cand; wrong: Cand[] }): boolean {
  const seen = new Set([candText(choices.key)]);
  for (const c of choices.wrong) seen.add(candText(c));
  return seen.size >= 4;
}

export function pickDistinct(rng: Rng, lo: number, hi: number, count: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 100 && out.length < count; i++) {
    const v = rng.int(lo, hi);
    if (!out.includes(v)) out.push(v);
  }
  for (let v = lo; out.length < count && v <= hi; v++) if (!out.includes(v)) out.push(v);
  return out;
}

/** Bounded rejection sampling (100 tries). If all fail, it redraws from a fixed seed, so the result is still deterministic. */
export function redraw(rng: Rng, build: (rng: Rng) => Draft | null): Draft {
  for (const r of [rng, createRng(1)]) {
    for (let i = 0; i < 100; i++) {
      const d = build(r);
      if (d) return d;
    }
  }
  throw new Error("No draw could be built");
}

export interface ScaffoldInput {
  target: string;
  units?: string;
  noise?: string[];
  clues: Array<{ text: string; role: string; math?: string }>;
  variable: { good: string; bad: string };
  anchor: { prompt: string; answer: string };
  translation: Array<{ english: string; math: string }>;
  model: { canonical: string; latex: string };
  sanity: { q: string; a: string };
  unitTrap?: string;
}

export function scaffold(s: ScaffoldInput): WordScaffold {
  return {
    targetPrompt: "What does the question ask for?",
    targetQuantity: s.target,
    targetUnits: s.units ?? "",
    noisePhrases: s.noise ?? [],
    cluePhrases: s.clues.map((c) => ({ text: c.text, role: c.role, mathPiece: c.math ?? "" })),
    varPrompt: "Which description should the variable stand for?",
    varOptions: [{ label: s.variable.good, correct: true }, { label: s.variable.bad, correct: false }],
    concreteCheck: { prompt: s.anchor.prompt, answer: s.anchor.answer },
    translationSteps: s.translation.map((t) => ({ english: t.english, mathLatex: t.math })),
    modelCanonical: s.model.canonical,
    modelLatex: s.model.latex,
    unitLabel: s.units ?? "",
    sanityQuestion: s.sanity.q,
    sanityAnswer: s.sanity.a,
    unitTrapCheck: s.unitTrap ?? ""
  };
}

/** `enough` plus: the wrong choices can be arranged around the key with at least three distinct recipes. */
export function enoughRecipes(choices: { key: Cand; wrong: Cand[] }): boolean {
  if (!enough(choices)) return false;
  const probe = createRng(1);
  for (let i = 0; i < 30; i++) {
    const { list, keyIndex } = assembleChoices(probe, choices.key, choices.wrong);
    if (new Set(list.filter((_, j) => j !== keyIndex).map((c) => recipeOf(c))).size >= 3) return true;
  }
  return false;
}
