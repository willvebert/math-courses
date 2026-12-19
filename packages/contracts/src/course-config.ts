import { z } from "zod";
import { ConceptIdSchema, CourseIdSchema, SkillIdSchema, SubjectSchema, ToolSchema, UnitIdSchema } from "./common.ts";
import { AssessmentConfigSchema } from "./assessment.ts";

/** Unit-gating knobs (§4A–C of the v2 platform spec). */
export const UnitGatingSchema = z.object({
  defaultPassPct: z.number().min(0).max(1).default(0.8),
  challengePassPct: z.number().min(0).max(1).default(0.9),
  challengeMaxAttempts: z.number().int().min(0).max(5).default(1),
  recoveryRepsPerMissedSkill: z.number().int().min(1).max(10).default(2),
  testOutColdCheckSessions: z.number().int().min(1).max(14).default(3),
  tutorAlertAfterFailedRetakes: z.number().int().min(1).max(10).default(2),
  diagnosticUnlockPct: z.number().min(0).max(1).default(0.8),
  conceptGraphUnlockPct: z.number().min(0).max(1).default(0.8)
});
export type UnitGating = z.infer<typeof UnitGatingSchema>;
export const DEFAULT_UNIT_GATING: UnitGating = UnitGatingSchema.parse({});

export const SpiralConfigSchema = z.object({
  enabled: z.boolean().default(true),
  warmUpCount: z.number().int().min(1).max(20).default(5),
  practiceInterleaveEvery: z.number().int().min(2).max(20).default(4),
  blindBadge: z.boolean().default(true),
  unitTestSpiralCount: z.number().int().min(0).max(10).default(3),
  printSheetSpiralRatio: z.number().min(0).max(1).default(0.25),
  drillSpiralRatio: z.number().min(0).max(1).default(0.7),
  includeUnit0InSpiral: z.boolean().default(false),
  /** FSRS target retention (probability of recall at the scheduled review). */
  desiredRetention: z.number().min(0.7).max(0.99).default(0.9),
  maximumIntervalDays: z.number().int().min(1).max(36500).default(180)
});
export type SpiralConfig = z.infer<typeof SpiralConfigSchema>;

export const SkillConfigSchema = z.object({
  id: SkillIdSchema,
  title: z.string().min(1),
  conceptId: ConceptIdSchema,
  domain: z.string().optional(),
  level: z.string().optional(),
  band: z.tuple([z.number().int().min(1).max(7), z.number().int().min(1).max(7)]).optional(),
  drillFormat: z.enum(["free_response", "choice", "multi_select", "sat_spr", "strategy"]).optional(),
  microLabId: z.string().optional(),
  hasWordScaffold: z.boolean().default(false),
  hasFadedSteps: z.boolean().default(false)
});
export type SkillConfig = z.infer<typeof SkillConfigSchema>;

export const UnitConfigSchema = z.object({
  id: UnitIdSchema,
  number: z.number().int().min(0),
  title: z.string().min(1),
  track: z.string().optional(),
  /** Only allowed when the course's `subject === "test-prep"` (enforced by `CourseConfigSchema`). */
  prereqUnits: z.array(UnitIdSchema).optional(),
  skills: z.array(SkillConfigSchema).min(1),
  /** Form A gate assessment id for this unit (defaults to the unit id). */
  gateAssessmentId: z.string().optional()
});
export type UnitConfig = z.infer<typeof UnitConfigSchema>;

export const DesmosGuideSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  title: z.string().min(1),
  trigger: z.string().min(1),
  syntax: z.string().min(1),
  verify: z.string().default(""),
  trap: z.string().default("")
});
export type DesmosGuide = z.infer<typeof DesmosGuideSchema>;

export const CourseConfigSchema = z
  .object({
    id: CourseIdSchema,
    title: z.string().min(1),
    subject: SubjectSchema,
    syncPrefix: z.string().regex(/^[A-Z0-9]{2,8}$/),
    version: z.string().min(1),
    desmosUrl: z.string().url().optional(),
    desmosGuides: z.array(DesmosGuideSchema).default([]),
    defaultTools: z.array(ToolSchema).default([]),
    unitGating: UnitGatingSchema.default(DEFAULT_UNIT_GATING),
    spiral: SpiralConfigSchema.default(SpiralConfigSchema.parse({})),
    diagnostic: z
      .object({ enabled: z.boolean(), assessmentId: z.string().min(1), seedsMastery: z.boolean().default(true) })
      .optional(),
    units: z.array(UnitConfigSchema).min(1),
    assessments: z.array(AssessmentConfigSchema).default([])
  })
  .superRefine((cfg, ctx) => {
    const unitIds = new Set<string>();
    const skillIds = new Set<string>();
    for (const [ui, u] of cfg.units.entries()) {
      if (unitIds.has(u.id)) ctx.addIssue({ code: "custom", path: ["units", ui, "id"], message: `Duplicate unit id ${u.id}` });
      unitIds.add(u.id);
      for (const [si, s] of u.skills.entries()) {
        if (skillIds.has(s.id)) {
          ctx.addIssue({ code: "custom", path: ["units", ui, "skills", si, "id"], message: `Duplicate skill id ${s.id}` });
        }
        skillIds.add(s.id);
      }
    }

    const isTestPrep = cfg.subject === "test-prep";
    const ENTRY_IDS = new Set(["U0", "U1"]);
    for (const [ui, u] of cfg.units.entries()) {
      if (u.prereqUnits === undefined) continue;
      // Guardrail: standard courses are strictly linear. They may not declare prereq DAGs at all.
      if (!isTestPrep) {
        ctx.addIssue({
          code: "custom",
          path: ["units", ui, "prereqUnits"],
          message: `prereqUnits is only allowed when subject === "test-prep" (unit ${u.id})`
        });
        continue;
      }
      for (const [pi, p] of u.prereqUnits.entries()) {
        if (!unitIds.has(p)) {
          ctx.addIssue({ code: "custom", path: ["units", ui, "prereqUnits", pi], message: `Unknown prereq unit ${p}` });
        }
        if (p === u.id) {
          ctx.addIssue({ code: "custom", path: ["units", ui, "prereqUnits", pi], message: `Unit ${u.id} cannot require itself` });
        }
      }
    }
    // Defensive: even if a non-test-prep course sneaks in empty prereq arrays, more than U0/U1 open is rejected.
    if (!isTestPrep) {
      const extraEntries = cfg.units.filter((u) => Array.isArray(u.prereqUnits) && u.prereqUnits.length === 0 && !ENTRY_IDS.has(u.id));
      if (extraEntries.length > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["units"],
          message: `Standard courses may not open extra entry units: ${extraEntries.map((u) => u.id).join(", ")}`
        });
      }
    }
    if (isTestPrep) {
      const cycle = findPrereqCycle(cfg.units);
      if (cycle) ctx.addIssue({ code: "custom", path: ["units"], message: `prereqUnits cycle: ${cycle.join(" -> ")}` });
    }

    const assessmentIds = new Set<string>();
    for (const [ai, a] of cfg.assessments.entries()) {
      if (assessmentIds.has(a.id)) ctx.addIssue({ code: "custom", path: ["assessments", ai, "id"], message: `Duplicate assessment id ${a.id}` });
      assessmentIds.add(a.id);
      for (const [si, s] of a.skillIds.entries()) {
        if (!skillIds.has(s)) {
          ctx.addIssue({ code: "custom", path: ["assessments", ai, "skillIds", si], message: `Unknown skill ${s}` });
        }
      }
    }
  });
export type CourseConfig = z.infer<typeof CourseConfigSchema>;
export type CourseConfigInput = z.input<typeof CourseConfigSchema>;

function findPrereqCycle(units: ReadonlyArray<{ id: string; prereqUnits?: string[] | undefined }>): string[] | null {
  const graph = new Map(units.map((u) => [u.id, u.prereqUnits ?? []]));
  const state = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];
  const visit = (id: string): string[] | null => {
    const s = state.get(id) ?? 0;
    if (s === 2) return null;
    if (s === 1) return [...stack.slice(stack.indexOf(id)), id];
    state.set(id, 1);
    stack.push(id);
    for (const next of graph.get(id) ?? []) {
      if (!graph.has(next)) continue;
      const found = visit(next);
      if (found) return found;
    }
    stack.pop();
    state.set(id, 2);
    return null;
  };
  for (const id of graph.keys()) {
    const found = visit(id);
    if (found) return found;
  }
  return null;
}
