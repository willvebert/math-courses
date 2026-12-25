/**
 * Digital SAT Math v2 `CourseConfig` (SAT spec v2.0.5 on Platform Core v2.0.4): 10 units, 56 skills, 18 assessments,
 * parallel domain-track gating (`prereqUnits`), tiers, early access, the `U9.S4` skill gate, Hack Cards, target-score
 * planning and the readiness rubric. Validated by `CourseConfigSchema` when the cartridge loads (`defineCourse`).
 */
import { CourseConfigSchema, type AssessmentConfig, type CourseConfig } from "@vdm/contracts";
import { SAT_SKILLS, SAT_UNITS, type SatSkillRow } from "./curriculum.ts";
import { SAT_DESMOS_GUIDES } from "./desmos-guides.ts";
import { HACK_CARD_IDS, HACK_CONCEPT_PREFIX, requiresHacks, teachesHacks } from "./hacks.ts";

export const COURSE_ID = "sat-math";
export const DESMOS_URL = "https://www.desmos.com/testing/collegeboard/graphing";

/** Per-skill overlay from `03` §1A: tiers, early access and the capstone skill gate. */
export const SKILL_OVERRIDES: Readonly<Record<string, Partial<Pick<CourseConfig["units"][number]["skills"][number], "tier" | "earlyAccess" | "skillGate">>>> = {
  "U3.S7": { tier: "stretch" },
  "U4.S8": { tier: "stretch" },
  "U9.S4": { tier: "stretch", skillGate: { requiresUnits: ["U2", "U5", "U7"] } },
  "U5.S1": { earlyAccess: { prereqUnits: ["U1"] } },
  "U5.S3": { earlyAccess: { prereqUnits: ["U1"] } },
  "U7.S1": { earlyAccess: { prereqUnits: [] } },
  "U7.S2": { earlyAccess: { prereqUnits: [] } },
  "U7.S3": { earlyAccess: { prereqUnits: [] } },
  "U7.S5": { earlyAccess: { prereqUnits: [] } }
};

/**
 * Plan-priority weight per domain: the official exam share (ALG/ADV ~35%, PSDA/GEO ~15%), with the META
 * orientation unit weighted like the largest domains so the playbook and core Desmos hacks come first.
 */
export const DOMAIN_SHARE = { META: 0.4, ALG: 0.35, ADV: 0.35, PSDA: 0.15, GEO: 0.15 } as const;

/** Staff-set time multipliers (`learning_user_accommodations`). */
export const ACCOMMODATION_MULTIPLIERS = [1, 1.5, 2] as const;

const UNIT_WATCHOUTS: Record<string, string[]> = {
  U0: ["sat_spr_fill_box", "desmos_non_x_slider_trap", "word_rate_vs_fixed_swap"],
  U1: ["wrong_target_quantity", "desmos_tilde_x_not_x1", "axis_scale_counting_trap"],
  U2: ["system_ratio_order_flip", "wrong_coordinate_reported"],
  U3: ["extraneous_root_unchecked", "rational_hole_hidden_desmos"],
  U4: ["vieta_missing_negative", "discriminant_sign_or_4a_drop", "structure_sub_expanded_slow"],
  U5: ["exp_period_mult_vs_div", "exp_shifted_yintercept_trap"],
  U6: ["reverse_percent_multiply_trap", "successive_percent_add_trap"],
  U7: ["cond_prob_wrong_denom", "combined_dataset_median_bound", "histogram_bin_median_trap"],
  U8: ["scale_area_forgot_square", "desmos_deg_rad_mismatch"],
  U9: ["circle_radius_not_squared", "pyramid_height_vs_slant", "desmos_time_sink_m1"]
};
/** Default watch-outs per unit (shown on Home before the student has history). */
export function defaultWatchOuts(unitId: string): readonly string[] {
  return UNIT_WATCHOUTS[unitId] ?? [];
}

function skillConfig(s: SatSkillRow) {
  const requires = requiresHacks(s.id);
  const teaches = teachesHacks(s.id);
  return {
    id: s.id,
    title: s.title,
    conceptId: s.conceptId,
    domain: s.domain,
    level: s.level,
    band: [s.band[0], s.band[1]] as [number, number],
    drillFormat: s.drill,
    ...(s.labs[0] ? { microLabId: s.labs[0] } : {}),
    hasWordScaffold: s.word,
    hasFadedSteps: s.faded,
    ...(teaches.length ? { teachesCards: teaches } : {}),
    ...(requires === "all" || requires.length ? { requiresCards: requires } : {}),
    ...SKILL_OVERRIDES[s.id]
  };
}

/** `[skillId, itemCount]` per skill on each unit check (the gate is computed on the core base items). */
export const UNIT_CHECK_DIST: Record<string, ReadonlyArray<readonly [string, number]>> = {
  U0: [["U0.S1", 2], ["U0.S2", 2], ["U0.S3", 2], ["U0.S4", 2], ["U0.S5", 2]],
  U1: [["U1.S1", 3], ["U1.S2", 3], ["U1.S3", 2], ["U1.S4", 3], ["U1.S5", 2], ["U1.S6", 2]],
  U2: [["U2.S1", 3], ["U2.S2", 3], ["U2.S3", 4], ["U2.S4", 3], ["U2.S5", 2]],
  U3: [["U3.S1", 2], ["U3.S2", 3], ["U3.S3", 2], ["U3.S4", 3], ["U3.S5", 2], ["U3.S6", 2], ["U3.S7", 2]],
  U4: [["U4.S1", 2], ["U4.S2", 2], ["U4.S3", 2], ["U4.S4", 3], ["U4.S5", 2], ["U4.S6", 2], ["U4.S7", 1], ["U4.S8", 2]],
  U5: [["U5.S1", 3], ["U5.S2", 2], ["U5.S3", 2], ["U5.S4", 3], ["U5.S5", 3], ["U5.S6", 2]],
  U6: [["U6.S1", 3], ["U6.S2", 3], ["U6.S3", 3], ["U6.S4", 4], ["U6.S5", 2]],
  U7: [["U7.S1", 3], ["U7.S2", 3], ["U7.S3", 3], ["U7.S4", 3], ["U7.S5", 3]],
  U8: [["U8.S1", 3], ["U8.S2", 3], ["U8.S3", 3], ["U8.S4", 3], ["U8.S5", 3]],
  U9: [["U9.S1", 3], ["U9.S2", 3], ["U9.S3", 4], ["U9.S4", 2]]
};
const UNIT_CHECK_MINUTES: Record<string, number> = { U0: 15, U1: 22, U2: 22, U3: 24, U4: 24, U5: 22, U6: 22, U7: 22, U8: 22, U9: 20 };
const UNIT_CHECK_TITLES: Record<string, string> = {
  U0: "Unit 0 Check: Playbook, Desmos & Word Problems",
  U1: "Unit 1 Check: Linear Core",
  U2: "Unit 2 Check: Systems & Constants",
  U3: "Unit 3 Check: Expressions, Poly & Rationals",
  U4: "Unit 4 Check: Quadratics & Structure",
  U5: "Unit 5 Check: Functions & Exp",
  U6: "Unit 6 Check: Ratios & Percents",
  U7: "Unit 7 Check: Data & Stats",
  U8: "Unit 8 Check: Angles & Trig",
  U9: "Unit 9 Check: Circles, 3D & M2"
};

const TOOLS = ["desmos", "reference-sheet"] as const;
const skillIdsOfUnits = (units: readonly string[]) => SAT_SKILLS.filter((s) => units.includes(s.id.split(".")[0] as string)).map((s) => s.id);

function assessments(): AssessmentConfig[] {
  const list: AssessmentConfig[] = [];
  const mk = (a: Omit<AssessmentConfig, "sections" | "spiralTailCount" | "staffGated" | "timeLimitMinutes"> & Partial<AssessmentConfig>): void => {
    list.push({ sections: [], spiralTailCount: 0, staffGated: false, timeLimitMinutes: null, ...a });
  };
  const scoreScale = {
    min: 200,
    max: 800,
    step: 10,
    bandHalfWidth: 30,
    scoredCount: 44,
    label: "Estimated SAT Math (EAP simulation)",
    anchors: [[0, 200], [0.5, 500], [1, 800]] as Array<[number, number]>
  };
  const adaptive = (id: string, title: string) =>
    mk({
      id,
      type: "mock-exam",
      title,
      skillIds: SAT_SKILLS.map((s) => s.id),
      /** 3 pools of 22 (`M1`, `M2E`, `M2H`); a student answers 44 (M1 + the routed M2). */
      itemCount: 66,
      timeLimitMinutes: 70,
      scoreScale,
      sections: [
        { id: "M1", title: "Module 1", itemStart: 1, itemEnd: 22, allowedTools: [...TOOLS], timeLimitMinutes: 35, lockOnAdvance: true, instructions: "Routing module. Your result here sets Module 2." },
        { id: "M2E", title: "Module 2", itemStart: 23, itemEnd: 44, allowedTools: [...TOOLS], timeLimitMinutes: 35, lockOnAdvance: true, instructions: "Routed from Module 1." },
        { id: "M2H", title: "Module 2", itemStart: 45, itemEnd: 66, allowedTools: [...TOOLS], timeLimitMinutes: 35, lockOnAdvance: true, instructions: "Routed from Module 1." }
      ]
    });

  mk({
    id: "DIAG",
    type: "diagnostic",
    title: "Placement Diagnostic (2-stage adaptive)",
    skillIds: SAT_SKILLS.filter((s) => s.id !== "U9.S4" && s.domain !== "META").map((s) => s.id),
    /** Stage 1 (12) + both Stage 2 pools (16 each); a student answers 28. */
    itemCount: 44,
    timeLimitMinutes: 42,
    sections: [
      { id: "S1", title: "Stage 1", itemStart: 1, itemEnd: 12, allowedTools: [...TOOLS], timeLimitMinutes: 18, lockOnAdvance: true, instructions: "12 mixed items. Your result routes Stage 2." },
      { id: "S2E", title: "Stage 2", itemStart: 13, itemEnd: 28, allowedTools: [...TOOLS], timeLimitMinutes: 24, lockOnAdvance: true, instructions: "Routed from Stage 1." },
      { id: "S2H", title: "Stage 2", itemStart: 29, itemEnd: 44, allowedTools: [...TOOLS], timeLimitMinutes: 24, lockOnAdvance: true, instructions: "Routed from Stage 1." }
    ]
  });

  const unitCheck = (u: string) => {
    const dist = UNIT_CHECK_DIST[u] as ReadonlyArray<readonly [string, number]>;
    mk({
      id: u,
      type: "unit",
      title: UNIT_CHECK_TITLES[u] as string,
      unitId: u,
      skillIds: dist.map(([s]) => s),
      itemCount: dist.reduce((n, [, c]) => n + c, 0),
      timeLimitMinutes: UNIT_CHECK_MINUTES[u] as number,
      spiralTailCount: u === "U0" || u === "U1" ? 0 : 3
    });
  };
  const checkin = (id: string, title: string, skillIds: string[], itemCount: number, minutes: number, afterUnits?: string[]) =>
    mk({ id, type: "checkin", title, skillIds, itemCount, timeLimitMinutes: minutes, ...(afterUnits ? { afterUnits } : {}) });

  for (const u of ["U0", "U1", "U2", "U3"]) unitCheck(u);
  checkin("CI1", "Cumulative Sprint 1 (U0–U3)", skillIdsOfUnits(["U0", "U1", "U2", "U3"]).filter((id) => id !== "U0.S1"), 22, 35, ["U0", "U1", "U2", "U3"]);
  for (const u of ["U4", "U5", "U6"]) unitCheck(u);
  checkin("CI2", "Cumulative Sprint 2 (U4–U6)", skillIdsOfUnits(["U4", "U5", "U6"]), 22, 35, ["U4", "U5", "U6"]);
  for (const u of ["U7", "U8", "U9"]) unitCheck(u);
  checkin("MOD1A", "Module 1 Accuracy & Desmos-Discipline Sprint", SAT_SKILLS.filter((s) => s.band[0] <= 3 && s.domain !== "META").map((s) => s.id), 22, 35);
  checkin("MOD2H", "Hard Module 2 Gauntlet (Band 6–7)", SAT_SKILLS.filter((s) => s.band[1] >= 6).map((s) => s.id), 22, 35);
  adaptive("MOCK1", "Full Adaptive Digital SAT Math Mock 1");
  adaptive("MOCK2", "Full Adaptive Digital SAT Math Mock 2");
  return list;
}

export function buildConfigInput(): unknown {
  return {
    id: COURSE_ID,
    title: "Digital SAT Math",
    subject: "test-prep",
    syncPrefix: "SATM",
    version: "2.0.5",
    desmosUrl: DESMOS_URL,
    desmosGuides: SAT_DESMOS_GUIDES,
    defaultTools: [...TOOLS],
    unitGating: {
      defaultPassPct: 0.8,
      challengePassPct: 0.9,
      challengeMaxAttempts: 1,
      recoveryRepsPerMissedSkill: 2,
      testOutColdCheckSessions: 3,
      tutorAlertAfterFailedRetakes: 2,
      diagnosticTestOutSuggestPct: 0.8,
      diagnosticMinClusterItems: 3,
      conceptGraphUnlockPct: 0.8,
      advisoryBelowWeeks: 6,
      gatePctBasis: "core-base-items"
    },
    spiral: { enabled: true, warmUpCount: 5, practiceInterleaveEvery: 4, blindBadge: true, unitTestSpiralCount: 3, printSheetSpiralRatio: 0.25, includeUnit0InSpiral: true },
    diagnostic: {
      enabled: true,
      assessmentId: "DIAG",
      seedsMastery: "provisional",
      unlocksUnits: true,
      /** Owner decision, 2026-12-24: only students who reach the harder half open units; both halves count toward the score. */
      placement: {
        minItems: 5,
        requiresSection: "S2H",
        areas: [
          { id: "ALG", label: "Algebra", units: ["U1", "U2"], opens: ["U2"] },
          { id: "ADV", label: "Advanced Math", units: ["U3", "U4", "U5"], opens: ["U4", "U5"] },
          { id: "PSDA", label: "Data", units: ["U6", "U7"], opens: ["U7"] },
          { id: "GEO", label: "Geometry", units: ["U8", "U9"], opens: ["U9"] }
        ]
      },
      adaptive: { stages: 2, routeAfter: 12, harderAtOrAbove: 7 }
    },
    features: {
      prereqCards: { enabled: true, maxMinutes: 3, checkItems: 2, seenConceptPrefix: HACK_CONCEPT_PREFIX, cardIds: [...HACK_CARD_IDS] },
      desmosSprint: { enabled: true, minViewportWidthPx: 768, tipsHidden: true },
      exam: { questionNavigator: true, markForReview: true, reviewScreen: true, hideTimerToggle: true, minViewportWidthPx: 768 }
    },
    targetScore: { default: 700, min: 400, max: 800, step: 10, stretchThreshold: 650 },
    pacing: {
      defaultWeeks: 11,
      daysPerWeek: 5,
      dailyTargetMinutes: 40,
      stoppingNudgeMinutes: 35,
      defaultWeeklyGoal: "Complete 1 unit, drill Desmos hacks & run daily 5-min no-calc sprints",
      timeBudgetMin: { warmUp: 5, lessonFull: 12, lessonLean: 6, hackCard: 3, microLab: 8, practiceReps: 15 }
    },
    testDatePlan: {
      enabled: true,
      requireDiagnosticFirst: true,
      minWeeks: 2,
      replanEvery: "week",
      bufferDaysBeforeTest: 3,
      stretchTargetThreshold: 650,
      labsOptionalBelowWeeks: 6,
      checkpointEveryWeeks: 3,
      studentVisibleCuts: true,
      replanDiff: true
    },
    readinessDomains: [
      { id: "ALG", label: "Algebra", units: ["U1", "U2"], finalItemCount: 15, isCore: true },
      { id: "ADV", label: "Advanced Math", units: ["U3", "U4", "U5"], finalItemCount: 15, isCore: true },
      { id: "PSDA", label: "Problem-Solving & Data Analysis", units: ["U6", "U7"], finalItemCount: 7, isCore: true },
      { id: "GEO", label: "Geometry & Trigonometry", units: ["U8", "U9"], finalItemCount: 7, isCore: false }
    ],
    placementRubric: {
      nextCourseLabel: "{target}+ Digital SAT Math Ready",
      readyScaledScore: "targetScore",
      conditionalScaledScoreOffset: -80,
      readinessSource: ["official-bluebook", "self-reported", "eap-mock"],
      officialScoreMaxAgeDays: 60,
      eapLabel: "Estimate",
      readyCoreDomainPct: 0.8
    },
    units: SAT_UNITS.map((u) => ({
      id: u.id,
      number: u.number,
      title: u.title,
      track: u.track,
      prereqUnits: [...u.prereqUnits],
      skills: u.skills.map(skillConfig)
    })),
    assessments: assessments()
  };
}

/** Parsed and validated at import time; throws with every Zod issue if the cartridge drifts from the platform contract. */
export const config: CourseConfig = CourseConfigSchema.parse(buildConfigInput());
