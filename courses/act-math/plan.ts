/** Adapts the ACT `CourseConfig` to the kernel's `buildTestDatePlan()` / `resolveReadiness()` inputs. */
import type { PlanBucket, PlanConfig, PlanInput, PlanSkill } from "@vdm/math-kernel";
import { ACT_SKILLS } from "./curriculum.ts";
import { config } from "./config.ts";

/** Strategy skills (U0) have no per-form frequency but come first in every plan, so they carry a small floor weight. */
const META_SHARE = 0.03;

export function actPlanConfig(): PlanConfig {
  const p = config.pacing;
  const t = config.testDatePlan;
  if (!p || !p.timeBudgetMin || !t || !config.targetScore) throw new Error("ACT config is missing pacing/testDatePlan/targetScore");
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

export interface ActPlanArgs {
  now: number;
  testDate?: number | null;
  targetScore?: number;
  /** Per-skill priority bucket (from the diagnostic and rolling accuracy); unspecified skills are `untested`. */
  buckets?: Readonly<Record<string, PlanBucket>>;
  doneUnits?: readonly string[];
}

/** Core and Meta skills are core; Support and Watch skills are the stretch set a Sharpen student adds. */
export function actPlanInput(args: ActPlanArgs): PlanInput {
  const unitOf = new Map(config.units.flatMap((u) => u.skills.map((s) => [s.id, u.id] as const)));
  const skills: PlanSkill[] = ACT_SKILLS.map((s) => ({
    id: s.id,
    unitId: unitOf.get(s.id) as string,
    tier: s.tier === "Support" || s.tier === "Watch" ? "stretch" : "core",
    lesson: s.lesson === "Full" ? "full" : "lean",
    microLab: s.lab !== null,
    domainShare: s.perForm > 0 ? s.perForm / 41 : META_SHARE,
    bucket: args.buckets?.[s.id] ?? "untested"
  }));
  return {
    now: args.now,
    testDate: args.testDate ?? null,
    targetScore: args.targetScore ?? config.targetScore?.default ?? 24,
    units: config.units.map((u) => ({ id: u.id, prereqUnits: u.prereqUnits ?? [] })),
    skills,
    doneUnits: args.doneUnits ?? [],
    seenCards: [],
    cardIds: [],
    config: actPlanConfig()
  };
}
