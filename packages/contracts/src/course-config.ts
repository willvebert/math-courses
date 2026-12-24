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
  /** Superseded for test-prep courses whose diagnostic sets `unlocksUnits: false` (v2.0.4 §4.O). */
  diagnosticUnlockPct: z.number().min(0).max(1).default(0.8),
  conceptGraphUnlockPct: z.number().min(0).max(1).default(0.8),
  /** v2.0.4: a diagnostic cluster at/above this share (with enough items) suggests Test-Out. */
  diagnosticTestOutSuggestPct: z.number().min(0).max(1).default(0.8),
  diagnosticMinClusterItems: z.number().int().min(1).max(20).default(3),
  /** v2.0.4 §4.J (test-prep only): below this many weeks to the test date, unmet gates become advisory. */
  advisoryBelowWeeks: z.number().int().min(1).max(52).optional(),
  /** v2.0.5: leave `stretch` skills out of a unit check's (and Test-Out's) score. Omit to count every question of the unit. */
  gatePctBasis: z.literal("core-base-items").optional()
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
  maximumIntervalDays: z.number().int().min(1).max(36500).default(180),
  /** v1 Leitner box intervals (days), used only when importing v1 progress to FSRS due dates. Omitted = `[1, 3, 7, 14]`. */
  v1ImportIntervalsDays: z.array(z.number().positive()).min(1).max(8).optional()
});
export type SpiralConfig = z.infer<typeof SpiralConfigSchema>;

const CardIdSchema = z.string().regex(/^[a-z][a-z0-9_]{0,31}$/, "Invalid card id");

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
  hasFadedSteps: z.boolean().default(false),
  /** v2.0.4 §4.J (test-prep only). `stretch` skills never block a unit gate. Default `core`. */
  tier: z.enum(["core", "stretch"]).optional(),
  /** v2.0.4 §4.J (test-prep only): opens this skill before its unit gate once these units are satisfied. */
  earlyAccess: z.object({ prereqUnits: z.array(UnitIdSchema) }).optional(),
  /** v2.0.4 §4.J (test-prep only): this skill additionally requires these units to be satisfied. */
  skillGate: z.object({ requiresUnits: z.array(UnitIdSchema).min(1) }).optional(),
  /** v2.0.4 §4.K: prerequisite micro-cards this skill's lesson teaches / needs seen first (`"all"` = every card). */
  teachesCards: z.array(CardIdSchema).optional(),
  requiresCards: z.union([z.array(CardIdSchema), z.literal("all")]).optional(),
  /**
   * ACT v2 (test-prep only): skill-level prerequisite graph. Drives the "ready to learn" frontier. Each prerequisite
   * must exist, appear earlier in unit/skill order, and the graph must be acyclic with at most 3 prerequisites.
   */
  prereqSkills: z.array(SkillIdSchema).max(3).optional(),
  /** ACT v2 (test-prep only): the cartridge's own tier label before it is folded into `tier` (core | stretch). */
  sourceTier: z.enum(["core", "support", "watch", "meta"]).optional(),
  /** ACT v2 (test-prep only): has a refresher link to a Foundation cartridge through its concept id. */
  foundation: z.boolean().optional(),
  lessonTier: z.enum(["full", "lean"]).optional(),
  /** ACT v2 (test-prep only): estimated study days for the plan builder. */
  estDays: z.number().positive().max(10).optional()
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

export const TargetScoreSchema = z
  .object({
    default: z.number(),
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    /** Stretch skills are planned only at/above this target (or after all core skills are done). */
    stretchThreshold: z.number()
  })
  .refine((t) => t.min <= t.default && t.default <= t.max, { message: "targetScore.default must lie within [min, max]" });
export type TargetScoreConfig = z.infer<typeof TargetScoreSchema>;

export const PacingSchema = z.object({
  defaultWeeks: z.number().int().min(1).max(52),
  daysPerWeek: z.number().int().min(1).max(7),
  dailyTargetMinutes: z.number().int().min(5).max(240),
  stoppingNudgeMinutes: z.number().int().min(5).max(240),
  defaultWeeklyGoal: z.string().default(""),
  /** Minutes per session component, used by the minute-based plan builder (§9). */
  timeBudgetMin: z
    .object({
      warmUp: z.number().min(0),
      lessonFull: z.number().min(0),
      lessonLean: z.number().min(0),
      hackCard: z.number().min(0),
      microLab: z.number().min(0),
      practiceReps: z.number().min(0)
    })
    .optional()
});
export type PacingConfig = z.infer<typeof PacingSchema>;

export const TestDatePlanSchema = z.object({
  enabled: z.boolean().default(true),
  requireDiagnosticFirst: z.boolean().default(true),
  minWeeks: z.number().int().min(1).max(26).default(2),
  replanEvery: z.enum(["week"]).default("week"),
  bufferDaysBeforeTest: z.number().int().min(0).max(14).default(3),
  stretchTargetThreshold: z.number().optional(),
  labsOptionalBelowWeeks: z.number().int().min(1).max(52).optional(),
  checkpointEveryWeeks: z.number().int().min(1).max(12).optional(),
  studentVisibleCuts: z.boolean().default(true),
  replanDiff: z.boolean().default(true)
});
export type TestDatePlanConfig = z.infer<typeof TestDatePlanSchema>;

export const ReadinessDomainSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  units: z.array(UnitIdSchema).min(1),
  finalItemCount: z.number().int().min(1),
  isCore: z.boolean()
});
export type ReadinessDomain = z.infer<typeof ReadinessDomainSchema>;

export const ReadinessSourceSchema = z.enum(["official-bluebook", "official-act-practice", "self-reported", "eap-mock"]);
export type ReadinessSource = z.infer<typeof ReadinessSourceSchema>;

export const PlacementRubricSchema = z.object({
  /** `{target}` is replaced by the student's `targetScore`. */
  nextCourseLabel: z.string().min(1),
  /** Absolute score, or `"targetScore"` to follow the student's goal. */
  readyScaledScore: z.union([z.number(), z.literal("targetScore")]),
  /** Added to the ready score (usually negative) to get the "conditional" threshold. */
  conditionalScaledScoreOffset: z.number(),
  readinessSource: z.array(ReadinessSourceSchema).min(1),
  officialScoreMaxAgeDays: z.number().int().min(1).max(365).default(60),
  eapLabel: z.string().default("Estimate"),
  readyCoreDomainPct: z.number().min(0).max(1).default(0.8)
});
export type PlacementRubric = z.infer<typeof PlacementRubricSchema>;

export const PrereqCardsSchema = z.object({
  enabled: z.boolean().default(true),
  maxMinutes: z.number().min(1).max(5).default(3),
  checkItems: z.number().int().min(1).max(4).default(2),
  /** Seen-state is a `learning_concept_mastery` row with `concept_id = seenConceptPrefix + cardId`. */
  seenConceptPrefix: z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z0-9_]+)*\.$/, "Prefix must end with a dot, e.g. sat.hack."),
  cardIds: z.array(CardIdSchema).min(1)
});
export type PrereqCardsConfig = z.infer<typeof PrereqCardsSchema>;

export const ExamShellOptionsSchema = z.object({
  questionNavigator: z.boolean().default(false),
  markForReview: z.boolean().default(false),
  reviewScreen: z.boolean().default(false),
  hideTimerToggle: z.boolean().default(false),
  /** Below this width a mock shows a dismissible "use a larger screen" warning. */
  minViewportWidthPx: z.number().int().min(320).max(2000).optional()
});
export type ExamShellOptions = z.infer<typeof ExamShellOptionsSchema>;

/** Raw-to-scale scoring for linear-form tests (ACT v2, test-prep only). Tables map raw score (string key) to scale score. */
const RawScaleTableSchema = z.record(z.string().regex(/^\d+$/), z.number());
export const RawScoringSchema = z
  .object({
    questionsScored: z.number().int().min(1),
    questionsTotal: z.number().int().min(1),
    minutes: z.number().positive(),
    choices: z.number().int().min(2).max(6),
    /** `AD`: letters A-D on every item. `mixed-FJ`: paper-style A-D / F-J mix. Applied at render time. */
    letterStyle: z.enum(["AD", "mixed-FJ"]).default("AD"),
    rawToScaleDefault: RawScaleTableSchema,
    rawToScaleByForm: z.record(z.string().min(1), RawScaleTableSchema).default({}),
    /** Estimate range is `[scale - h, scale + h]`, clamped to the scale. */
    estimateHalfRange: z.number().nonnegative(),
    /** Probability a blind guess is right (1 / choices). */
    guessRate: z.number().min(0).max(1)
  })
  .superRefine((sc, ctx) => {
    if (sc.questionsScored > sc.questionsTotal) ctx.addIssue({ code: "custom", path: ["questionsScored"], message: "questionsScored cannot exceed questionsTotal" });
    for (const [name, table] of [["rawToScaleDefault", sc.rawToScaleDefault] as const, ...Object.entries(sc.rawToScaleByForm).map(([k, t]) => [`rawToScaleByForm.${k}`, t] as const)]) {
      let prev = -Infinity;
      for (let r = 0; r <= sc.questionsScored; r++) {
        const v = table[String(r)];
        if (v === undefined) {
          ctx.addIssue({ code: "custom", path: [name], message: `Missing raw score ${r}` });
          break;
        }
        if (v < prev) ctx.addIssue({ code: "custom", path: [name, String(r)], message: `Scale must not decrease (raw ${r})` });
        prev = v;
      }
    }
  });
export type RawScoring = z.infer<typeof RawScoringSchema>;

/** Category quotas for a generated full-length mock (ACT v2, test-prep only). */
export const MockBlueprintSchema = z
  .object({
    scored: z.number().int().min(1),
    unscored: z.number().int().min(0),
    byCategory: z.record(z.string().min(1), z.number().int().min(0)),
    minModeling: z.number().int().min(0),
    targetModeling: z.tuple([z.number().int().min(0), z.number().int().min(0)]),
    positionBands: z.object({ early: z.tuple([z.number().int(), z.number().int()]), middle: z.tuple([z.number().int(), z.number().int()]), late: z.tuple([z.number().int(), z.number().int()]) })
  })
  .superRefine((m, ctx) => {
    const sum = Object.values(m.byCategory).reduce((a, b) => a + b, 0);
    if (sum !== m.scored) ctx.addIssue({ code: "custom", path: ["byCategory"], message: `Category quotas sum to ${sum}, expected ${m.scored}` });
    if (m.targetModeling[0] < m.minModeling || m.targetModeling[1] < m.targetModeling[0]) {
      ctx.addIssue({ code: "custom", path: ["targetModeling"], message: "targetModeling must be an ascending range at or above minModeling" });
    }
  });
export type MockBlueprint = z.infer<typeof MockBlueprintSchema>;

export const FeaturesSchema = z.object({
  /** ACT v2 (test-prep only): score-target attempt plan, timing ladder, formula flashcard deck, calculator and mode choices. */
  attemptPlan: z.boolean().optional(),
  timingLadder: z.boolean().optional(),
  timerOffOption: z.boolean().optional(),
  formulaDeck: z.boolean().optional(),
  calcPreferences: z.array(z.enum(["desmos", "handheld"])).optional(),
  testModes: z.array(z.enum(["digital", "paper"])).optional(),
  timeMultipliers: z.array(z.number().min(1).max(4)).optional(),
  prereqCards: PrereqCardsSchema.optional(),
  desmosSprint: z
    .object({ enabled: z.boolean(), minViewportWidthPx: z.number().int().min(320).default(768), tipsHidden: z.boolean().default(true) })
    .optional(),
  exam: ExamShellOptionsSchema.optional()
});
export type Features = z.infer<typeof FeaturesSchema>;

/**
 * Which units a placement test opens. An area is strong at `unitGating.diagnosticUnlockPct` or more on at least
 * `minItems` questions. Opening is not passing: an opened unit never counts as a finished prerequisite.
 */
export const PlacementRuleSchema = z.object({
  minItems: z.number().int().min(1).default(5),
  /** Nothing opens unless this section was served (the harder second half of an adaptive placement). */
  requiresSection: z.string().min(1).optional(),
  areas: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        /** Units whose questions count toward this area. */
        units: z.array(UnitIdSchema).min(1),
        /** An area listed earlier that must be strong too. */
        requiresArea: z.string().min(1).optional(),
        opens: z.array(UnitIdSchema).min(1)
      })
    )
    .min(1)
});
export type PlacementRule = z.infer<typeof PlacementRuleSchema>;

export const DiagnosticConfigSchema = z.object({
  enabled: z.boolean(),
  assessmentId: z.string().min(1),
  /** `true` keeps v2.0.3 behavior; `"provisional"` writes Stage 1 with reduced stability and never Stage 2/3. */
  seedsMastery: z.union([z.boolean(), z.literal("provisional")]).default(true),
  /** `false`: the diagnostic never unlocks units. An adaptive diagnostic may unlock only through `placement.requiresSection`. */
  unlocksUnits: z.boolean().default(true),
  /** Test-prep only: opens units by area. Without it, each unit's own share correct counts as passing that unit. */
  placement: PlacementRuleSchema.optional(),
  adaptive: z.object({ stages: z.literal(2), routeAfter: z.number().int().min(1), harderAtOrAbove: z.number().int().min(1) }).optional()
});
export type DiagnosticConfig = z.infer<typeof DiagnosticConfigSchema>;

export const CourseConfigSchema = z
  .object({
    id: CourseIdSchema,
    title: z.string().min(1),
    subject: SubjectSchema,
    syncPrefix: z.string().regex(/^[A-Z0-9]{2,8}$/),
    version: z.string().min(1),
    desmosUrl: z.string().url().optional(),
    desmosGuides: z.array(DesmosGuideSchema).default([]),
    /** Practice defaults; a test with no `sections` of its own offers these too. */
    defaultTools: z.array(ToolSchema).default([]),
    /**
     * `rounded-items`: a test with no calculator still opens Desmos scientific on the questions that ask for a
     * rounded decimal (and only those). `none`: no per-question calculator.
     */
    testCalculator: z.enum(["none", "rounded-items"]).default("none"),
    unitGating: UnitGatingSchema.default(DEFAULT_UNIT_GATING),
    spiral: SpiralConfigSchema.default(SpiralConfigSchema.parse({})),
    diagnostic: DiagnosticConfigSchema.optional(),
    features: FeaturesSchema.optional(),
    /** v2.0.4 §4.J (test-prep only). */
    targetScore: TargetScoreSchema.optional(),
    pacing: PacingSchema.optional(),
    testDatePlan: TestDatePlanSchema.optional(),
    placementRubric: PlacementRubricSchema.optional(),
    readinessDomains: z.array(ReadinessDomainSchema).optional(),
    /** ACT v2 (test-prep only). */
    scoring: RawScoringSchema.optional(),
    mockBlueprint: MockBlueprintSchema.optional(),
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

    // v2.0.4 §4.J: test-prep-only extensions.
    if (!isTestPrep) {
      const tpOnly: Array<[string, boolean]> = [
        ["targetScore", cfg.targetScore !== undefined],
        ["pacing", cfg.pacing !== undefined],
        ["testDatePlan", cfg.testDatePlan !== undefined],
        ["placementRubric", cfg.placementRubric !== undefined],
        ["readinessDomains", cfg.readinessDomains !== undefined],
        ["scoring", cfg.scoring !== undefined],
        ["mockBlueprint", cfg.mockBlueprint !== undefined],
        ["diagnostic.placement", cfg.diagnostic?.placement !== undefined],
        ["unitGating.advisoryBelowWeeks", cfg.unitGating.advisoryBelowWeeks !== undefined]
      ];
      for (const [name, present] of tpOnly) {
        if (present) ctx.addIssue({ code: "custom", path: [name], message: `${name} is only allowed when subject === "test-prep"` });
      }
    }
    const cardIds = new Set(cfg.features?.prereqCards?.cardIds ?? []);
    const cardOwners = new Map<string, string>();
    const unitOf = new Map<string, string>();
    for (const u of cfg.units) for (const s of u.skills) unitOf.set(s.id, u.id);
    const prereqMap = new Map(cfg.units.map((u) => [u.id, u.prereqUnits ?? []]));
    const dependsOn = (from: string, target: string, seen = new Set<string>()): boolean => {
      if (from === target) return true;
      if (seen.has(from)) return false;
      seen.add(from);
      return (prereqMap.get(from) ?? []).some((p) => dependsOn(p, target, seen));
    };
    for (const [ui, u] of cfg.units.entries()) {
      for (const [si, s] of u.skills.entries()) {
        const base = ["units", ui, "skills", si] as const;
        if (!isTestPrep) {
          for (const key of ["tier", "earlyAccess", "skillGate", "prereqSkills", "sourceTier", "foundation", "lessonTier", "estDays"] as const) {
            if (s[key] !== undefined) ctx.addIssue({ code: "custom", path: [...base, key], message: `${key} is only allowed when subject === "test-prep" (skill ${s.id})` });
          }
        } else {
          for (const [pi, p] of (s.earlyAccess?.prereqUnits ?? []).entries()) {
            if (!unitIds.has(p)) ctx.addIssue({ code: "custom", path: [...base, "earlyAccess", "prereqUnits", pi], message: `Unknown unit ${p}` });
          }
          for (const [pi, p] of (s.skillGate?.requiresUnits ?? []).entries()) {
            if (!unitIds.has(p)) ctx.addIssue({ code: "custom", path: [...base, "skillGate", "requiresUnits", pi], message: `Unknown unit ${p}` });
            else if (dependsOn(p, u.id)) {
              ctx.addIssue({ code: "custom", path: [...base, "skillGate", "requiresUnits", pi], message: `Skill ${s.id} would deadlock: unit ${p} depends on its own unit ${u.id}` });
            }
          }
        }
        for (const [ci, c] of (s.teachesCards ?? []).entries()) {
          if (!cardIds.has(c)) ctx.addIssue({ code: "custom", path: [...base, "teachesCards", ci], message: `Unknown card ${c}` });
          else if (cardOwners.has(c)) ctx.addIssue({ code: "custom", path: [...base, "teachesCards", ci], message: `Card ${c} is already taught by ${cardOwners.get(c)}` });
          else cardOwners.set(c, s.id);
        }
        if (Array.isArray(s.requiresCards)) {
          for (const [ci, c] of s.requiresCards.entries()) {
            if (!cardIds.has(c)) ctx.addIssue({ code: "custom", path: [...base, "requiresCards", ci], message: `Unknown card ${c}` });
          }
        }
      }
    }
    for (const c of cardIds) {
      if (!cardOwners.has(c)) ctx.addIssue({ code: "custom", path: ["features", "prereqCards", "cardIds"], message: `Card ${c} has no teaching skill` });
    }
    void unitOf;
    // ACT v2: skill-level prerequisite graph (known skills, strictly earlier in course order, hence acyclic).
    {
      const order = new Map<string, number>();
      for (const u of cfg.units) for (const s of u.skills) order.set(s.id, order.size);
      for (const [ui, u] of cfg.units.entries()) {
        for (const [si, s] of u.skills.entries()) {
          for (const [pi, p] of (s.prereqSkills ?? []).entries()) {
            const at = order.get(p);
            const path = ["units", ui, "skills", si, "prereqSkills", pi];
            if (at === undefined) ctx.addIssue({ code: "custom", path, message: `Unknown prerequisite skill ${p}` });
            else if (at >= (order.get(s.id) as number)) ctx.addIssue({ code: "custom", path, message: `Prerequisite ${p} must come before ${s.id}` });
          }
        }
      }
    }
    const placement = cfg.diagnostic?.placement;
    if (cfg.diagnostic?.adaptive && cfg.diagnostic.unlocksUnits && !placement?.requiresSection) {
      ctx.addIssue({ code: "custom", path: ["diagnostic", "unlocksUnits"], message: "An adaptive diagnostic must set unlocksUnits: false or placement.requiresSection" });
    }
    if (placement) {
      const issue = (path: Array<string | number>, message: string) => ctx.addIssue({ code: "custom", path: ["diagnostic", "placement", ...path], message });
      if (!cfg.diagnostic!.unlocksUnits) issue([], "placement needs unlocksUnits: true");
      const test = cfg.assessments.find((a) => a.id === cfg.diagnostic!.assessmentId);
      if (placement.requiresSection && !test?.sections.some((s) => s.id === placement.requiresSection)) issue(["requiresSection"], `Unknown section ${placement.requiresSection}`);
      const earlier = new Set<string>();
      for (const [ai, area] of placement.areas.entries()) {
        if (earlier.has(area.id)) issue(["areas", ai, "id"], `Duplicate area ${area.id}`);
        if (area.requiresArea && !earlier.has(area.requiresArea)) issue(["areas", ai, "requiresArea"], `Area ${area.requiresArea} must be listed before ${area.id}`);
        for (const u of [...area.units, ...area.opens]) if (!unitIds.has(u)) issue(["areas", ai], `Unknown unit ${u}`);
        earlier.add(area.id);
      }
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
      for (const u of a.afterUnits ?? []) {
        if (!cfg.units.some((x) => x.id === u)) ctx.addIssue({ code: "custom", path: ["assessments", ai, "afterUnits"], message: `Unknown unit ${u}` });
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
