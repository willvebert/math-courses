/**
 * The Course Cartridge contract (`CourseModule`): what every `courses/<slug>/index.ts` exports and what
 * `packages/core` consumes. Config and generated data are Zod-validated; functions are typed only.
 * Heavy parts (lessons, Micro-Labs, visuals) are lazy so Drill never parses desktop-only code.
 */
import type { AssessmentConfig, FRQPacket } from "./assessment.ts";
import type { CourseConfig } from "./course-config.ts";
import { CourseConfigSchema } from "./course-config.ts";
import type { WrittenExplanation } from "./explanation.ts";
import type { Lesson } from "./lesson.ts";
import type { ProblemObject } from "./problem.ts";
import type { Surface } from "./common.ts";
import type { VisualSpec } from "./visual.ts";

export interface GenerateOptions {
  surface: Surface;
  /** Optional variant (e.g. `error_debug`, `faded`). */
  variant?: string;
}

export interface GeneratedAssessmentItem {
  /** 1-based position on the form. */
  index: number;
  problem: ProblemObject;
  /** True for Unit 2+ spiral-tail items. */
  spiral?: boolean;
  /** True for field-test items on a linear mock: shown like the rest, never counted in the raw score. */
  unscored?: boolean;
  sectionId?: string;
}

export interface GeneratedAssessment {
  assessmentId: string;
  form: string;
  seed: number;
  items: GeneratedAssessmentItem[];
}

export interface CourseEngine {
  generate(skillId: string, seed: number, options: GenerateOptions): ProblemObject;
  /** Same skill, fresh numbers (shown after Full Solution or a miss). */
  generateTwin(problem: ProblemObject): ProblemObject;
  generateAssessment(assessment: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessment;
}

/** Adaptive multi-stage routing hook (e.g. SAT Module 1 → Module 2 easy/hard). */
export interface ModuleRouteInput {
  assessmentId: string;
  completedSectionId: string;
  correct: number;
  total: number;
  /** Per-item correctness in order, for IRT-style scorers, with the question's own level (1–7) and whether it is multiple choice. */
  outcomes: ReadonlyArray<{ skillId: string; ok: boolean; band?: number; mcq?: boolean }>;
}

export interface CourseScorer {
  /** Current scoring method, stored with each scaled score. Raise it when the method changes; saved scores are never recomputed. */
  version?: number;
  /** Shown beside a saved scaled score that used an earlier method. */
  earlierVersionNote?: string;
  /** Returns the next section id to serve, or null to use the default order. */
  routeNextSection?(input: ModuleRouteInput): string | null;
  /** Scaled score for a finished attempt (e.g. 200–800, 1–36). */
  scaledScore?(input: { assessmentId: string; correct: number; total: number; outcomes: ModuleRouteInput["outcomes"] }): number | null;
}

/** Structural stand-in for a DOM element so contracts compile without the DOM lib (Workers, Node). */
export interface MountTarget {
  readonly nodeType: number;
}

/** Interactive Micro-Lab: mounts into a container and returns a cleanup function. */
export interface MicroLab {
  id: string;
  title: string;
  skillId?: string;
  mount(container: MountTarget, ctx: { seed: number; onComplete(): void }): () => void;
}

/**
 * Declarative SVG tree for cartridge-specific visuals. Core renders it through a tag/attribute allowlist
 * (no event handlers, no external links, colors only via `tone` or `var(--svg-*)`), never as an HTML string.
 */
export interface SvgNode {
  tag: "g" | "line" | "path" | "circle" | "ellipse" | "rect" | "polygon" | "polyline" | "text" | "tspan";
  attrs?: Record<string, string | number>;
  /** Maps to stroke/fill CSS tokens. */
  tone?: "axis" | "grid" | "primary" | "secondary" | "error";
  text?: string;
  children?: SvgNode[];
}

export interface CustomVisual {
  viewBox: string;
  ariaLabel: string;
  nodes: SvgNode[];
}

export type CustomVisualRenderer = (data: Record<string, unknown>) => CustomVisual;

/** Exam reference sheet shown in the Reference Sheet drawer (when the item allows `reference-sheet`). */
export interface ReferenceSheet {
  title: string;
  /** Rich text (KaTeX `$...$`). */
  bullets: string[];
  visual?: VisualSpec | null;
}

export interface CourseTools {
  referenceSheet?: ReferenceSheet;
  /** Scientific calculator angle mode; a Radians pill shows when `rad`. Default `deg`. */
  defaultAngleMode?: "deg" | "rad";
}

/** Permanent FSRS formula flashcard entry (for exams without a reference sheet, e.g. Enhanced ACT). */
export interface FormulaDeckEntry {
  id: string;
  name: string;
  unlockedBySkill: string;
  recall: { prompt: string; formulaLatex: string; note?: string };
  apply: { prompt: string; answerLatex: string; numericAnswer: number };
}

/** Concise test-day checklist card ordered by the student's `testMode` (`digital` | `paper`). */
export interface TestDayCard {
  id: string;
  title: string;
  mode?: "digital" | "paper" | "both";
  bullets: readonly string[];
}

/** An earlier skill a student can look back at; `course` and `title` are set only when it lives in another course. */
export type EarlierSkill = { skill: string; course?: undefined } | { skill: string; course: string; title: string };

/** What the study plan by test date needs to know about one skill, beyond the config. */
export interface StudyPlanSkill {
  /** This skill's share of the test (its area's share split between the area's skills). */
  share: number;
  tier: "core" | "stretch";
  lesson: "full" | "lean";
  microLab: boolean;
}
export interface CourseStudyPlan {
  /** Short test name for sentences: "Your SAT is in 56 days". */
  testName: string;
  skills: Readonly<Record<string, StudyPlanSkill>>;
}

export interface CourseModule {
  config: CourseConfig;
  engine: CourseEngine;
  lessons(unitId: string): Promise<Record<string, Lesson>>;
  microlabs?(unitId: string): Promise<MicroLab[]>;
  visuals?: Record<string, CustomVisualRenderer>;
  scorer?: CourseScorer;
  tools?: CourseTools;
  /** Printable FRQ booklets with rubrics (rubrics print for tutors/admins only). */
  frqPackets?(): Promise<FRQPacket[]>;
  /** Unit-end "Explain it" written explanation families (never count toward passing; lazy-loaded per unit). */
  writtenExplanations?(unitId: string): Promise<WrittenExplanation[]>;
  /** Permanent FSRS formula flashcard deck (loaded lazily on Study Desk when `features.formulaDeck` is true). */
  formulaDeck?(): Promise<readonly FormulaDeckEntry[]>;
  /** Concise test-day card set (paper vs. digital, mode check, pacing, triage). */
  testDayCards?(): Promise<readonly TestDayCard[]>;
  /** Student-facing names for `misconceptionTag`s (the "Personal Watch-Outs" card); unknown tags are humanized. */
  watchoutLabels?: Readonly<Record<string, string>>;
  /** The earlier skills each skill builds on, most useful first (offered after three misses in a row). */
  earlierSkills?: Readonly<Record<string, readonly EarlierSkill[]>>;
  /** Turns on the Study Plan card (test-prep courses). */
  studyPlan?: CourseStudyPlan;
}

/** Validates the config once at module load (throws with every Zod issue) and returns the module unchanged. */
export function defineCourse(module: CourseModule): CourseModule {
  const parsed = CourseConfigSchema.safeParse(module.config);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`);
    throw new Error(`Invalid CourseConfig for "${String((module.config as { id?: unknown }).id)}":\n${lines.join("\n")}`);
  }
  return { ...module, config: parsed.data };
}
