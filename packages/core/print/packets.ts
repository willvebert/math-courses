/**
 * Pure print-packet builders (no DOM). Every packet is deterministic: forms use `formSeed`, practice sheets
 * print their seed in the header so a sheet can be regenerated exactly, and spiral items use the kernel's
 * Unit 2+ tail selection. Answer keys are role-gated by the views (`showKey` needs staff).
 */
import { hashSeed, buildUnitSpiralTail } from "@vdm/math-kernel";
import type { AssessmentConfig, CourseModule, Lesson, ProblemObject, SyncStateV2, UnitAccess } from "@vdm/contracts";
import { buildExam, calculatorUse, type CalculatorUse } from "../exam/build.ts";
import { lockedSkills } from "../learn/skill-lock.ts";

export interface PacketItem {
  number: number;
  problem: ProblemObject;
  spiral: boolean;
  /** Scored apart from the unit's own questions; the answer key says so. */
  stretch?: boolean;
  /** Set when this question allows a calculator in a section that otherwise does not. */
  calculator?: boolean;
  /** Looks like any other question on the paper; the answer key tells the tutor not to count it. */
  unscored?: boolean;
}

export interface PacketSection {
  id: string;
  title: string;
  instructions: string;
  calculator: CalculatorUse;
  timeLimitMinutes: number | null;
  /** Set on the versions of an adaptive module: the student gets only one of them. */
  alternate?: boolean;
  /** What the version is, for the answer key only: the paper must not tell the student which one they got. */
  keyNote?: string;
  items: PacketItem[];
}

export interface FormPacket {
  kind: "form";
  courseTitle: string;
  title: string;
  form: string;
  seed: number;
  sections: PacketSection[];
  items: PacketItem[];
}

export interface PracticeSheet {
  kind: "practice";
  courseTitle: string;
  title: string;
  seed: number;
  items: PacketItem[];
  /** Index of the first spiral item (equals items.length when there are none). */
  spiralStart: number;
}

export interface GuidedNotes {
  kind: "notes";
  courseTitle: string;
  unitTitle: string;
  warmUp: PacketItem[];
  skills: Array<{ id: string; title: string; lesson: Lesson | null }>;
}

const open = (access: readonly UnitAccess[]) => new Set(access.filter((a) => a.unlocked).map((a) => a.unitId));

function priorCandidates(module: CourseModule, unitId: string, access: readonly UnitAccess[]) {
  const config = module.config;
  const unitNo = config.units.find((u) => u.id === unitId)?.number ?? 0;
  const ok = open(access);
  const held = lockedSkills(config, access);
  return config.units
    .filter((u) => u.number < unitNo && ok.has(u.id) && (u.number > 0 || config.spiral.includeUnit0InSpiral))
    .flatMap((u) => u.skills.filter((s) => !held.has(s.id)).map((s) => ({ skillId: s.id, unitId: u.id })));
}

/** Form A/B/C (or a retake form) with its Part A/B sections and the automatic Unit 2+ spiral tail. */
export function buildFormPacket(input: {
  module: CourseModule;
  assessment: AssessmentConfig;
  form: string;
  state: SyncStateV2;
  access: readonly UnitAccess[];
  now: number;
}): FormPacket {
  const spec = buildExam({ ...input, mode: "standard" });
  const items: PacketItem[] = spec.items.map((it) => ({ number: it.index + 1, problem: it.problem, spiral: it.spiral, ...(it.stretch ? { stretch: true } : {}), ...(it.tools ? { calculator: true } : {}), ...(it.unscored ? { unscored: true } : {}) }));
  const sections: PacketSection[] = spec.sections.map((s) => ({
    id: s.id,
    title: s.title,
    instructions: s.instructions,
    calculator: calculatorUse(spec, s),
    timeLimitMinutes: s.timeLimitMs ? Math.round(s.timeLimitMs / 60_000) : null,
    items: s.items.map((i) => items[i]!)
  }));
  // An adaptive form prints every module: a paper packet cannot route, so the proctor picks Module 2. The versions
  // get their own titles and share the same question numbers.
  for (const s of sections) {
    const same = spec.sections.filter((x) => x.title === spec.sections.find((y) => y.id === s.id)!.title);
    if (same.length < 2) continue;
    const at = same.findIndex((x) => x.id === s.id);
    const first = items[same[0]!.items[0]!]!.number;
    s.alternate = true;
    s.title = `${s.title} · Version ${at + 1}`;
    s.keyNote = s.id.endsWith("H") ? "harder" : s.id.endsWith("E") ? "easier" : "";
    s.instructions = "";
    s.items.forEach((it, i) => (it.number = first + i));
  }
  return { kind: "form", courseTitle: input.module.config.title, title: spec.title, form: spec.form, seed: spec.seed, sections, items };
}

/** 20-problem practice sheet: current-unit skills plus a spiral share from earlier, unlocked units. */
export function buildPracticeSheet(input: {
  module: CourseModule;
  unitId: string;
  state: SyncStateV2;
  access: readonly UnitAccess[];
  seed: number;
  now: number;
  count?: number;
}): PracticeSheet {
  const { module, unitId, seed } = input;
  const config = module.config;
  const unit = config.units.find((u) => u.id === unitId) ?? config.units[0]!;
  const count = Math.max(1, Math.min(40, input.count ?? 20));
  const prior = priorCandidates(module, unit.id, input.access);
  const spiralWanted = config.spiral.enabled ? Math.round(count * config.spiral.printSheetSpiralRatio) : 0;
  const tail = buildUnitSpiralTail({
    courseId: config.id,
    assessmentId: `PS-${unit.id}`,
    form: String(seed),
    priorCandidates: prior,
    skills: input.state.skills,
    count: Math.min(spiralWanted, prior.length),
    now: input.now
  });
  const currentCount = count - tail.length;
  const held = lockedSkills(config, input.access);
  const current = unit.skills.filter((s) => !held.has(s.id));
  const items: PacketItem[] = [];
  for (let i = 0; i < currentCount; i++) {
    const skill = current[i % current.length]!;
    items.push({ number: items.length + 1, problem: module.engine.generate(skill.id, hashSeed(`${seed}:curr:${i}`), { surface: "print" }), spiral: false });
  }
  for (const t of tail) items.push({ number: items.length + 1, problem: module.engine.generate(t.skillId, t.seed, { surface: "print" }), spiral: true });
  return { kind: "practice", courseTitle: config.title, title: `${unit.title} Practice Sheet`, seed, items, spiralStart: currentCount };
}

/** Unit Guided Notes: a 2-problem prior-unit warm-up (Unit 2+), then one page per skill (key rule, steps, notes box). */
export function buildGuidedNotes(input: {
  module: CourseModule;
  unitId: string;
  lessons: Record<string, Lesson>;
  state: SyncStateV2;
  access: readonly UnitAccess[];
  now: number;
}): GuidedNotes {
  const { module } = input;
  const config = module.config;
  const unit = config.units.find((u) => u.id === input.unitId) ?? config.units[0]!;
  const tail = buildUnitSpiralTail({
    courseId: config.id,
    assessmentId: `GN-${unit.id}`,
    form: "A",
    priorCandidates: priorCandidates(module, unit.id, input.access),
    skills: input.state.skills,
    count: 2,
    now: input.now
  });
  const held = lockedSkills(config, input.access);
  return {
    kind: "notes",
    courseTitle: config.title,
    unitTitle: unit.title,
    warmUp: tail.map((t, i) => ({ number: i + 1, problem: module.engine.generate(t.skillId, t.seed, { surface: "print" }), spiral: true })),
    skills: unit.skills.filter((s) => !held.has(s.id)).map((s) => ({ id: s.id, title: s.title, lesson: input.lessons[s.id] ?? null }))
  };
}

/** Default practice-sheet seed: one sheet per unit per day, reproducible from the header. */
export function sheetSeed(courseId: string, unitId: string, dayKey: string): number {
  return hashSeed(`${courseId}:sheet:${unitId}:${dayKey}`);
}
