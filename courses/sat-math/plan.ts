/** Adapts the SAT `CourseConfig` to the kernel's `buildTestDatePlan()` / readiness inputs. */
import type { PlanBucket, PlanConfig, PlanInput, PlanSkill } from "@vdm/math-kernel";
import { config, DOMAIN_SHARE } from "./config.ts";
import { HACK_CARD_IDS } from "./hacks.ts";

const SKILL_LABS = new Set(config.units.flatMap((u) => u.skills.filter((s) => s.microLabId).map((s) => s.id)));

/** Full lessons for the 24 skills that carry a Micro-Lab or word scaffold; Lean for the rest (`03` §1). */
function lessonTier(s: { microLabId?: string; hasWordScaffold: boolean; hasFadedSteps: boolean }): "full" | "lean" {
  return s.microLabId || s.hasWordScaffold || s.hasFadedSteps ? "full" : "lean";
}

export function satPlanConfig(): PlanConfig {
  const p = config.pacing;
  const t = config.testDatePlan;
  if (!p || !p.timeBudgetMin || !t || !config.targetScore) throw new Error("SAT config is missing pacing/testDatePlan/targetScore");
  return {
    daysPerWeek: p.daysPerWeek,
    dailyTargetMinutes: p.dailyTargetMinutes,
    defaultWeeks: p.defaultWeeks,
    minWeeks: t.minWeeks,
    bufferDaysBeforeTest: t.bufferDaysBeforeTest,
    advisoryBelowWeeks: config.unitGating.advisoryBelowWeeks,
    labsOptionalBelowWeeks: t.labsOptionalBelowWeeks,
    checkpointEveryWeeks: t.checkpointEveryWeeks,
    stretchThreshold: t.stretchTargetThreshold ?? config.targetScore.stretchThreshold,
    timeBudgetMin: p.timeBudgetMin
  };
}

export interface SatPlanArgs {
  now: number;
  testDate?: number | null;
  targetScore?: number;
  /** Per-skill priority bucket; unspecified skills are `untested`. */
  buckets?: Readonly<Record<string, PlanBucket>>;
  doneUnits?: readonly string[];
  seenCards?: readonly string[];
}

export function satPlanInput(args: SatPlanArgs): PlanInput {
  const skills: PlanSkill[] = config.units.flatMap((u) =>
    u.skills.map((s): PlanSkill => ({
      id: s.id,
      unitId: u.id,
      tier: s.tier ?? "core",
      lesson: lessonTier(s),
      microLab: SKILL_LABS.has(s.id),
      domainShare: DOMAIN_SHARE[(s.domain ?? "ALG") as keyof typeof DOMAIN_SHARE],
      bucket: args.buckets?.[s.id] ?? "untested",
      ...(s.earlyAccess ? { earlyAccess: s.earlyAccess } : {}),
      ...(s.skillGate ? { skillGate: s.skillGate } : {}),
      ...(s.teachesCards ? { teachesCards: s.teachesCards } : {}),
      ...(s.requiresCards ? { requiresCards: s.requiresCards } : {})
    }))
  );
  return {
    now: args.now,
    testDate: args.testDate ?? null,
    targetScore: args.targetScore ?? config.targetScore?.default ?? 700,
    units: config.units.map((u) => ({ id: u.id, prereqUnits: u.prereqUnits ?? [] })),
    skills,
    doneUnits: args.doneUnits ?? [],
    seenCards: args.seenCards ?? [],
    cardIds: HACK_CARD_IDS,
    config: satPlanConfig()
  };
}
