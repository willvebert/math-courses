/**
 * Shared generator kit: exact-number formatting, choice assembly (ascending numeric / shuffled prose),
 * scaffold + faded-step helpers, and `finish()` which validates every item against `ProblemObjectSchema`.
 * Zero `Math.random()`: every draw comes from the item's seeded `Rng`; retries are bounded (100).
 */
import { ProblemObjectSchema, type FadedSteps, type ProblemObject, type Surface, type VisualSpec, type WordScaffold } from "@vdm/contracts";
import { Rational, hideAnswerInFaded, type Rng } from "@vdm/math-kernel";
import { SAT_SKILLS } from "../curriculum.ts";
import { SATGridVal } from "../sat-grid-val.ts";

export const TOOLS_STUDY = ["desmos", "reference-sheet"] as const;
export const LETTERS = ["A", "B", "C", "D"] as const;

export const toolsFor = (surface: Surface) => (surface === "drill" ? [] : [...TOOLS_STUDY]);

/** Canonical SPR string for an exact value: integer or reduced `n/d` (sign on the numerator). */
export function rs(r: Rational): string {
  return r.d === 1n ? r.n.toString() : `${r.n}/${r.d}`;
}
export function tex(r: Rational): string {
  if (r.d === 1n) return r.n.toString();
  return `${r.n < 0n ? "-" : ""}\\frac{${r.n < 0n ? -r.n : r.n}}{${r.d}}`;
}
/** True when the canonical string fits the Bluebook box. */
export const fits = (s: string): boolean => SATGridVal.isValid(s);

/** `a x + b` with clean signs (`2x - 5`, `-x + 3`, `4`). */
export function lin(a: number, b: number, v = "x"): string {
  const head = a === 0 ? "" : a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`;
  if (b === 0) return head || "0";
  if (!head) return String(b);
  return `${head} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
}
/** `5x`, `x`, `-x`: a coefficient beside a variable, never `1x`. */
export const co = (n: number, v = "x"): string => (n === 1 ? v : n === -1 ? `-${v}` : `${n}${v}`);
/** `5` or `(-5)`: a number that follows an operator, so no two signs sit side by side. */
export const par = (n: number): string => (n < 0 ? `(${n})` : String(n));
/** `(x + 3)` / `(x - 3)` / `x` factors for a root `r` of `(x - r)`. */
export const factorOf = (r: number, v = "x"): string => (r === 0 ? v : `(${v} ${r < 0 ? "+" : "-"} ${Math.abs(r)})`);

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export interface Step {
  latex?: string;
  annotation: string;
}

export interface Cand {
  /** Pure math; set `label` instead (with `latex: null`) for prose. */
  latex?: string;
  label?: string;
  /** Mistake tag. A leading `+` marks a secondary mistake: it is recorded the same way, but its choice has no reserved place. */
  tag?: string | null;
  fb?: string;
  /** Exact numeric value; when every choice has one they are sorted strictly ascending. */
  value?: Rational;
}

export interface Draft {
  stem: string;
  latex?: string | null;
  visual?: VisualSpec | null;
  variant?: string;
  /** College Board band 1–7. */
  band: number;
  /** Canonical answer: the SPR string, or the key choice's text. */
  answer: string;
  /** Student-produced response. */
  spr?: boolean;
  /** Key plus wrong candidates (supply at least 5 so duplicates can be dropped). */
  choices?: { key: Cand; wrong: Cand[] };
  steps: Step[];
  hints: string[];
  /** Typed-wrong-answer feedback for SPR items (`match` is the wrong entry). */
  traps?: Array<{ tag: string; match: string; feedback: string }>;
  fadedSteps?: FadedSteps | null;
  wordScaffold?: WordScaffold | null;
  refresherId?: string | null;
  /** Everything `verify()` needs to recompute the answer independently. */
  params: Record<string, unknown>;
}

export function faded(steps: Step[]): FadedSteps | null {
  if (steps.length < 2) return null;
  const n = steps.length;
  return { steps: steps.map((s) => ({ ...(s.latex ? { latex: s.latex } : {}), annotation: s.annotation })), shownStepCounts: [Math.min(2, n - 1), Math.min(1, n - 1), 0] };
}

/** True for a tag whose choice should always be shown (see `Cand.tag`). */
export const isMainTag = (tag: string | null | undefined): boolean => !!tag && !tag.startsWith("+");

const candKey = (c: Cand): string => (c.latex ?? c.label ?? "").replace(/\s+/g, "").toLowerCase();

export function assembleChoices(rng: Rng, key: Cand, wrong: Cand[]): { list: Cand[]; keyIndex: number } {
  const seen = new Set([candKey(key)]);
  const unique: Cand[] = [];
  for (const c of wrong) {
    const k = candKey(c);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    unique.push(c);
  }
  if (unique.length < 3) throw new Error("Need three distinct distractors");
  // Always keep the primary (first main-tagged) distractor; draw the rest at random so the
  // key's position varies instead of following the order candidates were listed in.
  const lead = unique.find((c) => isMainTag(c.tag));
  const rest = rng.shuffle(unique.filter((c) => c !== lead));
  const picked = lead ? [lead, ...rest.slice(0, 2)] : rest.slice(0, 3);
  const all = [key, ...picked];
  const numeric = all.every((c) => c.value !== undefined);
  const ordered = numeric ? [...all].sort((a, b) => (a.value as Rational).cmp(b.value as Rational)) : rng.shuffle(all);
  return { list: ordered, keyIndex: ordered.indexOf(key) };
}

export function finish(skillId: string, seed: number, surface: Surface, rng: Rng, d: Draft): ProblemObject {
  const row = SAT_SKILLS.find((s) => s.id === skillId);
  if (!row) throw new Error(`Unknown SAT skill ${skillId}`);
  const meta = { params: d.params, variant: d.variant ?? null };
  const base = {
    id: `${skillId}:${seed}:${surface}`,
    skillId,
    conceptId: row.conceptId,
    unit: skillId.split(".")[0] as string,
    seed,
    surface,
    variant: d.variant ?? null,
    band: d.band,
    allowedTools: toolsFor(surface),
    promptText: d.stem,
    promptLatex: d.latex ?? null,
    visual: d.visual ?? null,
    hints: d.hints,
    steps: d.steps,
    fadedSteps: surface === "drill" ? null : hideAnswerInFaded(d.fadedSteps ?? (row.faded ? faded(d.steps) : null), [d.choices ? (d.choices.key.label ?? d.choices.key.latex ?? "") : d.answer]),
    wordScaffold: surface === "drill" ? null : (d.wordScaffold ?? null),
    refresherId: d.refresherId ?? null,
    tolerance: null
  };
  if (d.choices) {
    const { list, keyIndex } = assembleChoices(rng, d.choices.key, d.choices.wrong);
    const letter = LETTERS[keyIndex] as string;
    return ProblemObjectSchema.parse({
      ...base,
      itemType: "choice",
      answerType: "choice",
      answer: { type: "choice", canonical: letter, meta: { ...meta, keyText: candKey(d.choices.key), value: d.answer } },
      choices: list.map((c, i) => ({
        id: LETTERS[i] as string,
        label: c.label ?? "",
        latex: c.label !== undefined ? null : (c.latex ?? ""),
        isCorrect: i === keyIndex,
        misconceptionTag: i === keyIndex ? null : (c.tag?.replace(/^\+/, "") ?? null),
        feedback: i === keyIndex ? "" : (c.fb ?? "")
      })),
      misconceptions: []
    });
  }
  if (!d.spr) throw new Error("Draft must be choice or SPR");
  return ProblemObjectSchema.parse({
    ...base,
    itemType: "sat_spr",
    answerType: "sat_spr",
    answer: { type: "sat_spr", canonical: d.answer, meta },
    misconceptions: d.traps ?? [],
    choices: null
  });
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
    varOptions: [
      { label: s.variable.good, correct: true },
      { label: s.variable.bad, correct: false }
    ],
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

/** Uniform contract every skill module implements. */
export interface SkillGen {
  make(rng: Rng, surface: Surface): Draft;
  /** Independent recomputation from the stored params: true when the stored key is right (and distractors wrong). */
  verify(p: ProblemObject): boolean;
}

export const metaOf = (p: ProblemObject): { params: Record<string, any>; variant: string | null } =>
  (p.answer.meta ?? {}) as { params: Record<string, any>; variant: string | null };

/** Choice integrity: one correct choice, ids line up with the canonical letter, numeric choices strictly ascending. */
export function choiceIntegrity(p: ProblemObject): boolean {
  const cs = p.choices;
  if (!cs || cs.length !== 4) return false;
  const keys = cs.filter((c) => c.isCorrect);
  if (keys.length !== 1 || keys[0]?.id !== p.answer.canonical) return false;
  const nums = cs.map((c) => (c.latex !== null && /^-?\d+(\.\d+)?$/.test(c.latex) ? Number(c.latex) : null));
  if (nums.every((n) => n !== null)) {
    for (let i = 1; i < nums.length; i++) if ((nums[i] as number) <= (nums[i - 1] as number)) return false;
  }
  return true;
}

/** Numeric-choice builder: the key plus tagged wrong values (`Rational`s), latex via `tex()`. */
export function numeric(key: Rational, wrong: Array<[Rational | number, string | null, string]>): { key: Cand; wrong: Cand[] } {
  const mk = (v: Rational, tag: string | null, fb: string): Cand => ({ latex: tex(v), value: v, tag, fb });
  return { key: mk(key, null, ""), wrong: wrong.map(([v, tag, fb]) => mk(v instanceof Rational ? v : Rational.of(v), tag, fb)) };
}
export const R = (n: number, d = 1): Rational => Rational.of(n, d);

export function pickDistinct(rng: Rng, lo: number, hi: number, count: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 100 && out.length < count; i++) {
    const v = rng.int(lo, hi);
    if (!out.includes(v)) out.push(v);
  }
  for (let v = lo; out.length < count && v <= hi; v++) if (!out.includes(v)) out.push(v);
  return out;
}

/** Bounded rejection sampling with a deterministic fallback. */
export function sample<T>(attempt: () => T | null, fallback: () => T): T {
  for (let i = 0; i < 100; i++) {
    const v = attempt();
    if (v !== null) return v;
  }
  return fallback();
}

export function visualTable(headers: string[], rows: string[][]): VisualSpec {
  return { type: "table", headers, rows } as VisualSpec;
}

import { evaluate as evalNode, parseExpression } from "@vdm/math-kernel";

/** Numeric value of a LaTeX/plain expression at the given variables, or `null` when undefined (never throws). */
export function valueAt(latex: string, vars: Record<string, number>): number | null {
  try {
    const v = evalNode(parseExpression(latex), vars);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** True when two expressions agree at every probe (both undefined counts as agreement). */
export function agreeAt(a: string, b: string, name: string, points: readonly number[]): boolean {
  for (const x of points) {
    const va = valueAt(a, { [name]: x });
    const vb = valueAt(b, { [name]: x });
    if (va === null && vb === null) continue;
    if (va === null || vb === null || Math.abs(va - vb) > 1e-7 * Math.max(1, Math.abs(va), Math.abs(vb))) return false;
  }
  return true;
}

/** Polynomial in `x` from coefficients highest degree first (`[1, -3, 2]` → `x^2 - 3x + 2`). */
export function polyLatex(coeffs: readonly number[], v = "x"): string {
  const n = coeffs.length - 1;
  let out = "";
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const deg = n - i;
    const mag = Math.abs(c);
    const body = deg === 0 ? String(mag) : `${mag === 1 ? "" : mag}${v}${deg === 1 ? "" : `^${deg}`}`;
    out += out ? ` ${c < 0 ? "-" : "+"} ${body}` : `${c < 0 ? "-" : ""}${body}`;
  });
  return out || "0";
}
