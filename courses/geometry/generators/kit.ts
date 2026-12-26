/** Shared tools for Geometry question generators: algebra text, choices, bounded retries and the finished `ProblemObject`. */
import { ProblemObjectSchema, type Choice, type ProblemObject, type Proof, type Stimulus, type Surface, type VisualSpec } from "@vdm/contracts";
import { createRng, deriveSeed, formatProof, hideAnswerInFaded, type Rng } from "@vdm/math-kernel";
import { layoutFigure, type GeoFigureData } from "../../../packages/core/visuals/geo-figure.ts";
import { GEO_SKILL_BY_ID } from "../curriculum.ts";

export interface Step { latex?: string; annotation: string }
/** A choice. Wrong ones carry the mistake they show and one sentence about it. */
export interface Cand { text: string; right?: boolean; tag?: string; why?: string }
export interface Slip { value: number; tag: string; why: string }

export type Answer =
  | { k: "number"; value: number; slips: Slip[] }
  /** `ordered` keeps the order given (lines of a proof); otherwise the choices are mixed. */
  | { k: "choice"; choices: Cand[]; ordered?: boolean }
  | { k: "all"; options: Array<{ text: string; right: boolean }> }
  | { k: "proof"; proof: Proof };

export interface Draft {
  prompt: string;
  visual?: VisualSpec;
  stimulus?: Omit<Stimulus, "lineNumbers">;
  answer: Answer;
  hints: [string, string];
  steps: Step[];
}

/** One kind of question. Levels: 1 a first correct use, 2 the expected standard, 3 the ceiling (the author's judgment until tested). */
export interface QuestionType {
  name: string;
  level: 1 | 2 | 3;
  weight: number;
  /** Phone drill uses only the skill's own format: typed or choice. */
  drill: boolean;
  make(rng: Rng): Draft;
}

/** Tries up to 100 times, then uses a backup that is known to work. */
export function tries<T>(make: () => T | null, backup: T): T {
  for (let i = 0; i < 100; i++) {
    const t = make();
    if (t !== null) return t;
  }
  return backup;
}

export const MINUS = "−";
/** `3x + 10`, `x - 4`. */
export function lin(a: number, b: number): string {
  const ax = a === 0 ? "" : a === 1 ? "x" : a === -1 ? "-x" : `${a}x`;
  if (!ax) return String(b);
  return b === 0 ? ax : `${ax} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
}
/** The same expression as plain text in a drawing. */
export const linText = (a: number, b: number): string => lin(a, b).replace(/-/g, MINUS);
/** `(3x + 10)°`, or `85°` when there is no x. */
export const degText = (a: number, b: number): string => (a === 0 ? `${b}°` : a === 1 && b === 0 ? "x°" : `(${linText(a, b)})°`);
export const degTex = (a: number, b: number): string => (a === 0 ? `${b}^\\circ` : a === 1 && b === 0 ? "x^\\circ" : `(${lin(a, b)})^\\circ`);

/** Solves `ax + b = cx + d`, one move at a time. Needs a > c ≥ 0. */
export function solveEqual(a: number, b: number, c: number, d: number, why: string, check: string): Step[] {
  const k = a - c;
  const x = (d - b) / k;
  const steps: Step[] = [{ latex: `${lin(a, b)} = ${lin(c, d)}`, annotation: why }];
  if (c !== 0) steps.push({ latex: `${lin(k, b)} = ${d}`, annotation: `Subtract $${lin(c, 0)}$ from both sides.` });
  if (b !== 0) steps.push({ latex: `${lin(k, 0)} = ${d - b}`, annotation: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} ${b > 0 ? "from" : "to"} both sides.` });
  if (k !== 1) steps.push({ latex: `x = ${x}`, annotation: `Divide both sides by ${k}.` });
  const last = steps[steps.length - 1]!;
  last.annotation += ` ${check}`;
  return steps;
}

/** Turns a figure until every label is clear of the lines at phone size. */
export function clearFigure(draw: () => VisualSpec): VisualSpec {
  let last = draw();
  for (let i = 0; i < 40; i++) {
    if (layoutFigure((last as unknown as { data: GeoFigureData }).data).labels.every((l) => l.clear)) return last;
    last = draw();
  }
  return last;
}

const clean = (s: string): string => s.replace(/\s+/g, "").toLowerCase();
const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function finish(skillId: string, type: Pick<QuestionType, "name" | "level">, seed: number, surface: Surface, rng: Rng, d: Draft): ProblemObject {
  const skill = GEO_SKILL_BY_ID[skillId];
  if (!skill) throw new Error(`Unknown Geometry skill: ${skillId}`);
  const a = d.answer;
  let choices: Choice[] | null = null;
  if (a.k === "choice") {
    const list = a.ordered ? a.choices : rng.shuffle(a.choices);
    if (list.length !== 4 || new Set(list.map((c) => clean(c.text))).size !== 4 || list.some((c) => !c.right && !(c.tag && c.why))) throw new Error(`${skillId} ${type.name}: needs four different, explained choices`);
    choices = list.map((c, i) => ({ id: LETTERS[i]!, label: c.text, latex: null, isCorrect: !!c.right, misconceptionTag: c.right ? null : c.tag!, feedback: c.right ? "Correct!" : c.why! }));
  }
  const canonical = a.k === "number" ? String(a.value) : a.k === "choice" ? choices!.find((c) => c.isCorrect)!.id : a.k === "all" ? a.options.flatMap((o, i) => (o.right ? [LETTERS[i]!] : [])).join(", ") : formatProof(a.proof.answer);
  const answerType = a.k === "number" ? "integer" : a.k === "choice" ? "choice" : a.k === "all" ? "multi_select" : "proof";
  const seen = new Set<string>();
  const slips = a.k !== "number" ? [] : a.slips.filter((s) => Number.isInteger(s.value) && s.value !== a.value && !seen.has(String(s.value)) && !!seen.add(String(s.value)));
  const keyTexts = choices ? [choices.find((c) => c.isCorrect)!.label] : a.k === "number" ? [canonical, `${canonical}^\\circ`, `x = ${canonical}`] : [];
  return ProblemObjectSchema.parse({
    id: `${skillId}:${seed}`,
    skillId,
    conceptId: skill.conceptId,
    unit: skill.unit,
    seed,
    surface,
    itemType: a.k === "proof" ? "proof_builder" : d.stimulus ? "shared_stimulus" : a.k === "choice" ? "choice" : a.k === "all" ? "multi_select" : "free_response",
    answerType,
    variant: type.name,
    allowedTools: [],
    stimulus: d.stimulus ?? null,
    promptText: d.prompt,
    visual: d.visual ?? null,
    answer: { type: answerType, canonical, ...(a.k === "number" ? { latex: canonical } : a.k === "all" ? { latex: `\\text{${canonical}}` } : {}), meta: { level: type.level } },
    hints: d.hints,
    steps: d.steps,
    fadedSteps: skill.hasFadedSteps && surface !== "drill" ? hideAnswerInFaded({ steps: d.steps, shownStepCounts: d.steps.length > 2 ? [2, 1, 0] : [1, 0] }, keyTexts) : null,
    misconceptions: slips.map((s) => ({ tag: s.tag, match: String(s.value), feedback: s.why })),
    choices,
    multiSelectOptions: a.k === "all" ? a.options.map((o, i) => ({ value: LETTERS[i]!, label: o.text })) : null,
    ...(a.k === "proof" ? { proof: a.proof } : {})
  });
}

export const rngFor = (skillId: string, seed: number, salt: string): Rng => createRng(deriveSeed(seed, `geo:${skillId}:${salt}`));
/** A turn and a flip for a figure, so shapes are not always the same way up. */
export const anyTurn = (rng: Rng): { turn: number; flip: boolean } => ({ turn: rng.int(0, 23) * 15, flip: rng.int(0, 1) === 1 });
