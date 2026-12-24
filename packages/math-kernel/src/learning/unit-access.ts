/**
 * `resolveUnitAccess()` (§4A–C): client-evaluated unit gating from the bootstrap payload.
 *
 * Order: (1) staff see everything unlocked; (2) a staff override wins (`locked` also disables Test-Out);
 * (3) entry units are open; (4) a unit opens when every prerequisite is satisfied by an 80% Form A gate, an 80%
 * diagnostic cluster, or Stage 3 on 80% of its concepts; (5) a passed 90% Test-Out opens it immediately.
 * A unit named by a placement rule (`placementOpened`) is open too, but it still has to be passed: it never satisfies
 * another unit's prerequisite.
 * Standard courses are strictly linear (U0 and U1 open, Unit N needs Unit N-1). Only `subject: "test-prep"`
 * courses may declare `prereqUnits` DAGs (also enforced by `CourseConfigSchema`).
 */
import {
  DEFAULT_UNIT_GATING,
  type AttemptSummary,
  type PlacementRule,
  type MasteryStage,
  type RecoveryChecklist,
  type Role,
  type Subject,
  type UnitAccess,
  type UnitGating,
  type UnitOverride
} from "@vdm/contracts";
import { isRecoveryComplete } from "./recovery.ts";

export interface AccessUnit {
  id: string;
  number: number;
  prereqUnits?: readonly string[] | undefined;
  /** Concept ids taught in this unit (for cross-course Stage 3 credit). */
  conceptIds?: readonly string[];
  /** Assessment id of this unit's Form A gate (defaults to the unit id). */
  gateAssessmentId?: string | undefined;
}

export interface ResolveUnitAccessInput {
  subject: Subject;
  units: readonly AccessUnit[];
  unitGating?: Partial<UnitGating>;
  role: Role;
  overrides?: readonly UnitOverride[];
  /** Recent gate / Test-Out / diagnostic attempt summaries for this course (bootstrap `recentAttempts`). */
  attempts?: readonly AttemptSummary[];
  /** Assessment ids with a recorded Test-Out (bootstrap `usedChallenges`). */
  usedChallenges?: readonly string[];
  conceptMastery?: ReadonlyArray<{ conceptId: string; masteryStage: MasteryStage }>;
  /** Per-unit share correct on the placement diagnostic, computed client-side from the DIAG attempt items. */
  diagnosticUnitPct?: Readonly<Record<string, number>>;
  /** Active Recovery Checklists keyed by unit id. */
  recovery?: Readonly<Record<string, RecoveryChecklist>>;
  /**
   * v2.0.4 §4.O: set `false` (adaptive test-prep diagnostics) so `diagnosticUnitPct` never unlocks a unit.
   * Defaults to `true` (v2.0.3 behavior).
   */
  diagnosticUnlocksUnits?: boolean;
  /** Units opened by a course's placement rule (see `placementOpens`). Open, not passed. */
  placementOpened?: readonly string[];
  /**
   * v2.0.4 §4.J: weeks until the student's test date (`null`/omitted = no date). With
   * `unitGating.advisoryBelowWeeks`, unmet gates become advisory on a short runway (test-prep only).
   */
  weeksToTest?: number | null;
}

/**
 * Units a finished placement test opens. `items` are the questions the student was served, `served` the section ids.
 * Nothing opens when `requiresSection` was not served.
 */
export function placementOpens(input: {
  rule: PlacementRule;
  unlockPct: number;
  served: readonly string[];
  items: ReadonlyArray<{ unitId: string; ok: boolean }>;
}): string[] {
  const { rule } = input;
  if (rule.requiresSection && !input.served.includes(rule.requiresSection)) return [];
  const strong = new Set<string>();
  const opens = new Set<string>();
  for (const area of rule.areas) {
    const asked = input.items.filter((i) => area.units.includes(i.unitId));
    const right = asked.filter((i) => i.ok).length;
    if (asked.length < rule.minItems || right / asked.length < input.unlockPct) continue;
    if (area.requiresArea && !strong.has(area.requiresArea)) continue;
    strong.add(area.id);
    for (const u of area.opens) opens.add(u);
  }
  return [...opens];
}

function gateId(u: AccessUnit): string {
  return u.gateAssessmentId ?? u.id;
}

/** Effective prerequisites. Linear default: first unit open, U1 open when U0 exists, otherwise the previous unit. */
export function effectivePrereqs(subject: Subject, units: readonly AccessUnit[]): Map<string, string[]> {
  const ordered = [...units].sort((a, b) => a.number - b.number);
  const out = new Map<string, string[]>();
  ordered.forEach((u, i) => {
    if (subject === "test-prep" && u.prereqUnits !== undefined) {
      out.set(u.id, [...u.prereqUnits]);
      return;
    }
    if (i === 0) out.set(u.id, []);
    else if (i === 1 && (ordered[0] as AccessUnit).number === 0) out.set(u.id, []);
    else out.set(u.id, [(ordered[i - 1] as AccessUnit).id]);
  });
  return out;
}

export interface GateEvaluator {
  gating: UnitGating;
  prereqs: Map<string, string[]>;
  satisfied(u: AccessUnit): boolean;
  gateStats(u: AccessUnit): ReturnType<typeof gateStatsFor>;
}

type GateStatsCtx = {
  g: UnitGating;
  attempts: readonly AttemptSummary[];
  used: Set<string>;
  recovery: ResolveUnitAccessInput["recovery"];
};

function gateStatsFor(c: GateStatsCtx, u: AccessUnit) {
  const { g, attempts, used } = c;
  const id = gateId(u);
  const std = attempts.filter((a) => a.assessmentId === id && a.mode === "standard").sort((a, b) => a.createdAt - b.createdAt);
  const passedAttempt = std.some((a) => a.passedGate || a.pct >= g.defaultPassPct);
  const failed = std.filter((a) => !(a.passedGate || a.pct >= g.defaultPassPct)).length;
  const best = std.length ? Math.max(...std.map((a) => a.pct)) : null;
  const challenges = attempts.filter((a) => a.assessmentId === id && a.mode === "challenge");
  const testOutPassed = challenges.some((a) => a.pct >= g.challengePassPct);
  const testOutUsedCount = Math.max(challenges.length, used.has(id) ? 1 : 0);
  const recovery = c.recovery?.[u.id];
  const recoveryRequired = !passedAttempt && failed > 0 && !isRecoveryComplete(recovery);
  return {
    passed: passedAttempt,
    attempts: std.length,
    failedRetakes: Math.max(0, failed - 1),
    bestPct: best,
    recoveryRequired,
    retakeAvailable: !passedAttempt && !recoveryRequired,
    testOutPassed,
    testOutUsed: testOutUsedCount >= Math.max(1, g.challengeMaxAttempts)
  };
}

/** Shared gate/satisfaction logic for `resolveUnitAccess()` and `resolveSkillAccess()`. */
export function createGateEvaluator(input: ResolveUnitAccessInput): GateEvaluator {
  const g: UnitGating = { ...DEFAULT_UNIT_GATING, ...(input.unitGating ?? {}) };
  const ctx: GateStatsCtx = { g, attempts: input.attempts ?? [], used: new Set(input.usedChallenges ?? []), recovery: input.recovery };
  const stage3 = new Set((input.conceptMastery ?? []).filter((c) => c.masteryStage === 3).map((c) => c.conceptId));
  const diagUnlocks = input.diagnosticUnlocksUnits !== false;
  const gateStats = (u: AccessUnit) => gateStatsFor(ctx, u);
  const satisfied = (u: AccessUnit): boolean => {
    const s = gateStats(u);
    if (s.passed || s.testOutPassed) return true;
    const diag = input.diagnosticUnitPct?.[u.id];
    if (diagUnlocks && diag !== undefined && diag >= g.diagnosticUnlockPct) return true;
    const concepts = u.conceptIds ?? [];
    if (concepts.length > 0) {
      const verified = concepts.filter((c) => stage3.has(c)).length;
      if (verified / concepts.length >= g.conceptGraphUnlockPct) return true;
    }
    return false;
  };
  return { gating: g, prereqs: effectivePrereqs(input.subject, input.units), satisfied, gateStats };
}

/** True when gates are advisory: test-prep course, `advisoryBelowWeeks` set, and the test date is closer than that. */
export function isAdvisoryRunway(input: Pick<ResolveUnitAccessInput, "subject" | "unitGating" | "weeksToTest">): boolean {
  const n = input.unitGating?.advisoryBelowWeeks;
  return input.subject === "test-prep" && n !== undefined && input.weeksToTest !== null && input.weeksToTest !== undefined && input.weeksToTest < n;
}

export function resolveUnitAccess(input: ResolveUnitAccessInput): UnitAccess[] {
  const ev = createGateEvaluator(input);
  const g = ev.gating;
  const prereqs = ev.prereqs;
  const overrides = new Map((input.overrides ?? []).map((o) => [o.unitId, o]));
  const byId = new Map(input.units.map((u) => [u.id, u]));
  const advisory = isAdvisoryRunway(input);
  const placed = new Set(input.diagnosticUnlocksUnits === false ? [] : (input.placementOpened ?? []));

  return [...input.units]
    .sort((a, b) => a.number - b.number)
    .map((u): UnitAccess => {
      const s = ev.gateStats(u);
      const gate = {
        passed: s.passed,
        attempts: s.attempts,
        failedRetakes: s.failedRetakes,
        bestPct: s.bestPct,
        recoveryRequired: s.recoveryRequired,
        retakeAvailable: s.retakeAvailable
      };
      const ov = overrides.get(u.id);
      const base = { unitId: u.id, gate, finished: ev.satisfied(u) };
      const testOutFor = (locked: boolean, disabledByOverride: boolean) => ({
        available: locked && !disabledByOverride && g.challengeMaxAttempts > 0 && !s.testOutUsed && !s.testOutPassed,
        used: s.testOutUsed,
        passed: s.testOutPassed,
        disabledByOverride
      });

      if (input.role === "admin" || input.role === "tutor") {
        return { ...base, unlocked: true, reason: "staff", blockedBy: [], testOut: testOutFor(false, false) };
      }
      if (ov?.state === "locked") {
        return { ...base, unlocked: false, reason: "override-locked", blockedBy: [], testOut: testOutFor(true, true) };
      }
      if (ov?.state === "unlocked") {
        return { ...base, unlocked: true, reason: "override-unlocked", blockedBy: [], testOut: testOutFor(false, false) };
      }
      const reqs = prereqs.get(u.id) ?? [];
      if (reqs.length === 0) {
        return { ...base, unlocked: true, reason: "entry-unit", blockedBy: [], testOut: testOutFor(false, false) };
      }
      const blockedBy = reqs.filter((id) => {
        const pu = byId.get(id);
        return !pu || !ev.satisfied(pu);
      });
      if (blockedBy.length === 0) {
        return { ...base, unlocked: true, reason: "prereqs-passed", blockedBy: [], testOut: testOutFor(false, false) };
      }
      if (s.testOutPassed) {
        return { ...base, unlocked: true, reason: "test-out-passed", blockedBy: [], testOut: testOutFor(false, false) };
      }
      if (placed.has(u.id)) {
        return { ...base, unlocked: true, reason: "placement-opened", blockedBy: [], testOut: testOutFor(false, false) };
      }
      if (advisory) {
        return { ...base, unlocked: true, reason: "advisory", advisory: true, blockedBy, testOut: testOutFor(false, false) };
      }
      return { ...base, unlocked: false, reason: "prereqs-pending", blockedBy, testOut: testOutFor(true, false) };
    });
}
