/**
 * Builds a playable `ExamSpec` from a cartridge assessment and decides whether the student may take it now.
 *
 * Forms and seeds: a unit gate's form comes from the Recovery Checklist (`nextForm`) or the attempt count
 * (A, A-2, A-3 …); a Test-Out uses its own form "T" so it never shows the gate's items; every form's seed is
 * `formSeed(courseId, assessmentId, form)`, so a reload or a review regenerates exactly the same items.
 * On a unit check, questions on a skill whose `skillGate` units are unfinished are replaced by review questions.
 * Unit 2+ assessments get `spiralTailCount` prior-unit items appended to the last section automatically.
 */
import type { AssessmentConfig, AttemptMode, CourseModule, Role, SyncStateV2, UnitAccess } from "@vdm/contracts";
import { buildUnitSpiralTail, formSeed, retakeForm } from "@vdm/math-kernel";
import type { BootstrapCache } from "../sync/client.ts";
import { asksForRoundedAnswer, assessmentTools, isCalculator } from "../tools/resolve.ts";
import type { ExamItem, ExamSection, ExamSpec } from "./machine.ts";
import { tutorTestStatus } from "./openings.ts";

export const TEST_OUT_FORM = "T";
export const DEFAULT_SECTION_ID = "S1";

export type ExamBlock =
  | "unknown"
  | "staff_only"
  | "staff_taken"
  | "unit_locked"
  | "units_first"
  | "gate_passed"
  | "recovery_required"
  | "test_out_unavailable"
  | "diagnostic_taken"
  | "no_items";

export type ExamAccess = { ok: true; form: string; mode: AttemptMode; assessment: AssessmentConfig } | { ok: false; reason: ExamBlock; unitId?: string; unitsLeft?: string[] };

export const BLOCK_TEXT: Record<ExamBlock, string> = {
  unknown: "This assessment is not part of the course.",
  staff_only: "Your tutor opens this assessment during a session.",
  staff_taken: "You have taken this assessment. Your tutor can open a new version.",
  unit_locked: "This unit is still locked. Pass the unit before it, or use Test Out if it is offered.",
  units_first: "This check-in covers units you have not finished yet. It opens when you pass them.",
  gate_passed: "You have already passed this Unit Check. Keep reviewing in Practice and the Daily Warm-Up.",
  recovery_required: "Finish the Recovery Checklist first. It unlocks your retake on a fresh form.",
  test_out_unavailable: "Test Out is not available for this unit (it is open already, it was used, or your tutor turned it off).",
  diagnostic_taken: "You have already taken the Placement Diagnostic.",
  no_items: "This assessment has no items yet."
};

function unitOfGate(module: CourseModule, assessmentId: string) {
  return module.config.units.find((u) => (u.gateAssessmentId ?? u.id) === assessmentId) ?? null;
}

/** Units a student still has to finish before a cumulative check opens (none for staff or for a test without `afterUnits`). */
export function unitsLeft(a: Pick<AssessmentConfig, "afterUnits">, access: readonly UnitAccess[]): string[] {
  return unitsUnfinished(a.afterUnits, access);
}

function unitsUnfinished(ids: readonly string[] | undefined, access: readonly UnitAccess[]): string[] {
  return (ids ?? []).filter((id) => {
    const ua = access.find((x) => x.unitId === id);
    return !!ua && ua.reason !== "staff" && !ua.finished;
  });
}

/** Whether the student may start `assessmentId` in `requested` mode right now, and on which form. */
export function examAccess(input: {
  module: CourseModule;
  assessmentId: string;
  requested: AttemptMode;
  role: Role;
  access: readonly UnitAccess[];
  boot: BootstrapCache;
  /** Saved unfinished tests by exam key: one the student already started stays open. */
  inProgress?: Readonly<Record<string, unknown>>;
}): ExamAccess {
  const config = input.module.config;
  const a = config.assessments.find((x) => x.id === input.assessmentId);
  if (!a) return { ok: false, reason: "unknown" };
  if (a.itemCount < 1) return { ok: false, reason: "no_items" };
  const staff = input.role === "tutor" || input.role === "admin";
  if (a.staffGated && !staff) {
    const { state } = tutorTestStatus(a.id, input.boot);
    if (state !== "open") return { ok: false, reason: state === "taken" ? "staff_taken" : "staff_only" };
  }
  const attempts = input.boot.recentAttempts.filter((x) => x.assessmentId === a.id);
  const gateUnit = unitOfGate(input.module, a.id);
  const unitAccess = (id: string | undefined) => input.access.find((x) => x.unitId === id);

  if (input.requested === "challenge") {
    const ua = gateUnit ? unitAccess(gateUnit.id) : undefined;
    if (!gateUnit || !ua || ua.unlocked || !ua.testOut.available) return { ok: false, reason: "test_out_unavailable", ...(gateUnit ? { unitId: gateUnit.id } : {}) };
    return { ok: true, form: TEST_OUT_FORM, mode: "challenge", assessment: a };
  }

  if (input.requested === "diagnostic" || a.type === "diagnostic") {
    if (config.diagnostic?.assessmentId !== a.id && a.type !== "diagnostic") return { ok: false, reason: "unknown" };
    if (!staff && attempts.some((x) => x.mode === "diagnostic")) return { ok: false, reason: "diagnostic_taken" };
    return { ok: true, form: "A", mode: "diagnostic", assessment: a };
  }

  const unitId = a.unitId ?? gateUnit?.id;
  const ua = unitAccess(unitId);
  if (unitId && ua && !ua.unlocked && !staff) return { ok: false, reason: "unit_locked", unitId };
  const standard = attempts.filter((x) => x.mode === "standard");
  if (gateUnit && ua && !staff) {
    if (ua.gate.passed) return { ok: false, reason: "gate_passed", unitId: gateUnit.id };
    if (ua.gate.recoveryRequired) return { ok: false, reason: "recovery_required", unitId: gateUnit.id };
  }
  const form = retakeForm(standard.length + 1);
  const left = staff || input.inProgress?.[`${a.id}:standard:${form}`] ? [] : unitsLeft(a, input.access);
  if (left.length > 0) return { ok: false, reason: "units_first", unitsLeft: left };
  return { ok: true, form, mode: "standard", assessment: a };
}

/** The Recovery Checklist's form wins for a gate retake (it was fixed when the checklist was made). */
export function resolveForm(access: Extract<ExamAccess, { ok: true }>, state: SyncStateV2, unitId: string | null): string {
  if (access.mode !== "standard" || !unitId) return access.form;
  const cl = state.recovery[unitId];
  return cl && cl.assessmentId === access.assessment.id ? cl.nextForm : access.form;
}

export type CalculatorUse = "all" | "some" | "none";

/** Whether a calculator is allowed on every question of a section, on some of them, or on none. */
export function calculatorUse(spec: Pick<ExamSpec, "items">, section: Pick<ExamSection, "allowedTools" | "items">): CalculatorUse {
  if (section.allowedTools.some(isCalculator)) return "all";
  return section.items.some((i) => spec.items[i]?.tools?.some(isCalculator)) ? "some" : "none";
}

export function buildExam(input: {
  module: CourseModule;
  assessment: AssessmentConfig;
  mode: AttemptMode;
  form: string;
  state: SyncStateV2;
  access: readonly UnitAccess[];
  now: number;
}): ExamSpec {
  const { module, assessment: a, mode, form } = input;
  const config = module.config;
  const seed = formSeed(config.id, a.id, form);
  const generated = module.engine.generateAssessment(a, form, seed, "exam");
  const gateUnit = unitOfGate(module, a.id);
  const skillOf = new Map(config.units.flatMap((u) => u.skills.map((s) => [s.id, s] as const)));
  /** A question on a skill the student cannot have reached yet (staff and printed forms keep it). */
  const notReached = (skillId: string): boolean => !!gateUnit && unitsUnfinished(skillOf.get(skillId)?.skillGate?.requiresUnits, input.access).length > 0;
  const coreOnly = !!gateUnit && config.unitGating.gatePctBasis === "core-base-items";
  const base = generated.items.filter((g) => !notReached(g.problem.skillId));
  const swapped = generated.items.length - base.length;
  const items: ExamItem[] = base
    .slice()
    .sort((x, y) => x.index - y.index)
    .map((g, i) => ({ index: i, problem: g.problem, sectionId: g.sectionId ?? "", spiral: !!g.spiral, ...(g.unscored ? { unscored: true } : {}), ...(coreOnly && !g.spiral && skillOf.get(g.problem.skillId)?.tier === "stretch" ? { stretch: true } : {}) }));

  const unitId = a.unitId ?? gateUnit?.id ?? null;
  const unitNo = config.units.find((u) => u.id === unitId)?.number ?? 0;

  // Unit 2+ spiral tail, unless the engine already supplied spiral items.
  const tailCount = !items.some((it) => it.spiral) && mode !== "challenge" && mode !== "diagnostic" ? a.spiralTailCount : 0;
  if (tailCount + swapped > 0 && unitId) {
    const open = new Set(input.access.filter((x) => x.unlocked).map((x) => x.unitId));
    const prior = config.units
      .filter((u) => u.number < unitNo && open.has(u.id) && (u.number > 0 || config.spiral.includeUnit0InSpiral))
      .flatMap((u) => u.skills.filter((s) => !notReached(s.id)).map((s) => ({ skillId: s.id, unitId: u.id })));
    const tail = buildUnitSpiralTail({ courseId: config.id, assessmentId: a.id, form, priorCandidates: prior, skills: input.state.skills, count: tailCount + swapped, now: input.now });
    for (const t of tail) items.push({ index: items.length, problem: module.engine.generate(t.skillId, t.seed, { surface: "exam" }), sectionId: "", spiral: true });
  }

  // Sections: the config's (1-based tiles over the first itemCount items), else one default section with the course's tools.
  const cfgSections = a.sections.length > 0 ? a.sections : [{ id: DEFAULT_SECTION_ID, title: a.title, itemStart: 1, itemEnd: Math.min(a.itemCount, items.length), allowedTools: config.defaultTools, timeLimitMinutes: null, lockOnAdvance: false, instructions: "" }];
  const sections: ExamSection[] = cfgSections.map((s) => ({
    id: s.id,
    title: s.title,
    allowedTools: assessmentTools(s.allowedTools),
    timeLimitMs: s.timeLimitMinutes ? Math.round(s.timeLimitMinutes * 60_000) : null,
    lockOnAdvance: s.lockOnAdvance,
    instructions: s.instructions,
    items: []
  }));
  for (const it of items) {
    let sec = it.sectionId ? sections.find((s) => s.id === it.sectionId) : undefined;
    if (!sec) {
      const pos = it.index + 1;
      const cfg = cfgSections.find((s) => pos >= s.itemStart && pos <= s.itemEnd);
      sec = (cfg && sections.find((s) => s.id === cfg.id)) ?? sections[sections.length - 1]!;
    }
    it.sectionId = sec.id;
    sec.items.push(it.index);
    if (config.testCalculator === "rounded-items" && !sec.allowedTools.some(isCalculator) && asksForRoundedAnswer(it.problem)) it.tools = ["desmos-scientific"];
  }

  return {
    courseId: config.id,
    assessmentId: a.id,
    title: a.title,
    kind: a.type,
    mode,
    form,
    seed,
    unitId,
    items,
    sections: sections.filter((s) => s.items.length > 0),
    totalTimeMs: a.timeLimitMinutes ? Math.round(a.timeLimitMinutes * 60_000) : null,
    passPct: mode === "challenge" ? config.unitGating.challengePassPct : gateUnit && mode === "standard" ? config.unitGating.defaultPassPct : null
  };
}
