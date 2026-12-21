/**
 * Lesson authoring kit for the ACT cartridge. A lesson is written as one compact `Spec` (tuples keep 46 lessons
 * readable) and expanded into the platform's canonical `Lesson`. The platform contract has a single lesson shape,
 * so every ACT lesson (Full and Lean tier alike) satisfies the full minimums; tiers differ in depth, not in required fields.
 *
 * Added automatically: unit, title, Micro-Lab link, word-scaffold flag, an inline practice check, and a calculator
 * card (Desmos and handheld steps) for every move the skill first teaches (`calcCards`).
 */
import { LessonSchema, type ContrastCardWidget, type ErrorDebuggerWidget, type Lesson, type LessonWidget, type VisualSpec, type WorkedExampleWidget } from "@vdm/contracts";
import { config } from "../config.ts";
import { ACT_SKILLS } from "../curriculum.ts";
import { CALC_CARDS } from "../calc-cards.ts";

/** `[annotation, latex?]` */
export type St = readonly [string, string?];
/** `[title, prompt, steps, promptLatex?]` */
export type Ex = readonly [string, string, readonly St[], string?];

export interface Spec {
  id: string;
  minutes: number;
  why: string;
  intuition: string;
  rule: { label?: string; latex?: string; summary: string };
  /** `[title, body, latex?]`, 3 to 5 of them. */
  steps: ReadonlyArray<readonly [string, string, string?]>;
  /** At least 2. The first shows the by-hand path and, where Desmos applies, the Desmos path as its last step. */
  ex: readonly Ex[];
  /** `[title, text, wrongLatex?, rightLatex?]` */
  traps: ReadonlyArray<readonly [string, string, string?, string?]>;
  dbg: {
    prompt: string;
    /** Each line is LaTeX unless it starts with `~`, which marks prose. */
    lines: readonly string[];
    err: number;
    /** The first reason is the correct one; order is shuffled deterministically by `reasons` position below. */
    reasons: readonly [string, string, ...string[]];
    counter: string;
    fixed?: string;
  };
  /** Required unless the skill has a Micro-Lab: `[title, leftTitle, leftLatex, leftSummary, rightTitle, rightLatex, rightSummary]`. */
  contrast?: readonly [string, string, string, string, string, string, string];
  visual?: VisualSpec;
  /** Extra widgets (e.g. additional worked examples). */
  widgets?: readonly LessonWidget[];
  refresher?: string;
  prereqs?: readonly string[];
}

const unitOf = (id: string) => id.split(".")[0]!;

function worked(e: Ex): WorkedExampleWidget {
  const [title, prompt, steps, promptLatex] = e;
  return {
    type: "worked-example",
    title,
    prompt,
    ...(promptLatex ? { promptLatex } : {}),
    steps: steps.map(([annotation, latex]) => ({ annotation, ...(latex ? { latex } : {}) }))
  };
}

function debuggerOf(d: Spec["dbg"]): ErrorDebuggerWidget {
  // The correct reason sits first in the spec; rotate by the error line so its position varies without randomness.
  const rs = d.reasons.map((label, i) => ({ label, correct: i === 0 }));
  const k = d.err % rs.length;
  const rotated = [...rs.slice(k), ...rs.slice(0, k)];
  return {
    type: "error-debugger",
    prompt: d.prompt,
    lines: d.lines.map((l) => (l.startsWith("~") ? { text: l.slice(1) } : { latex: l })),
    errorLineIndex: d.err,
    reasons: rotated,
    counterexample: d.counter,
    ...(d.fixed ? { fixedLatex: d.fixed } : {})
  };
}

function contrastOf(c: NonNullable<Spec["contrast"]>): ContrastCardWidget {
  const [title, lt, ll, ls, rt, rl, rs] = c;
  return {
    type: "contrast-card",
    title,
    left: { title: lt, ...(ll ? { latex: ll } : {}), summary: ls },
    right: { title: rt, ...(rl ? { latex: rl } : {}), summary: rs }
  };
}

/** The calculator card for a move, as a worked-example widget placed in the lesson that first teaches it. */
export function calcWidget(moveId: string): WorkedExampleWidget {
  const c = CALC_CARDS[moveId];
  if (!c) throw new Error(`No calculator card for move ${moveId}`);
  return {
    type: "worked-example",
    title: `Calculator card ${moveId}: ${c.title}`,
    prompt: c.when,
    steps: [
      ...c.desmos.map((k, i) => ({ annotation: `Desmos ${i + 1}. ${k}` })),
      ...c.handheld.map((k, i) => ({ annotation: `Handheld ${i + 1}. ${k}` })),
      { annotation: c.status === "verify" ? `Status: verify. ${c.note}` : `Status: ${c.status}. ${c.note}` }
    ]
  };
}

const skillMeta = new Map(config.units.flatMap((u) => u.skills.map((s) => [s.id, s] as const)));

export function lesson(s: Spec): Lesson {
  const meta = skillMeta.get(s.id);
  if (!meta) throw new Error(`Unknown skill ${s.id}`);
  const widgets: LessonWidget[] = [
    ...(ACT_SKILLS.find((k) => k.id === s.id)?.calcMoves ?? []).map(calcWidget),
    ...(s.widgets ?? []),
    { type: "inline-check", skillId: s.id, reps: 2 },
    ...(meta.hasWordScaffold ? [{ type: "word-scaffold" as const, skillId: s.id }] : [])
  ];
  return LessonSchema.parse({
    id: s.id,
    unit: unitOf(s.id),
    title: meta.title,
    estimatedMinutes: s.minutes,
    prereqs: s.prereqs ?? [],
    whyItMatters: s.why,
    intuition: s.intuition,
    keyRule: s.rule,
    steps: s.steps.map(([title, body, latex]) => ({ title, body, ...(latex ? { latex } : {}) })),
    microLabId: meta.microLabId ?? null,
    contrastCard: s.contrast ? contrastOf(s.contrast) : null,
    examples: s.ex.map(worked),
    traps: s.traps.map(([title, text, wrongLatex, rightLatex]) => ({ title, text, ...(wrongLatex ? { wrongLatex } : {}), ...(rightLatex ? { rightLatex } : {}) })),
    errorDebugger: debuggerOf(s.dbg),
    widgets,
    visual: s.visual ?? null,
    hasWordScaffold: meta.hasWordScaffold,
    refresherId: s.refresher ?? null
  });
}
