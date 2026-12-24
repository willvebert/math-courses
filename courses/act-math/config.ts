/**
 * Enhanced ACT Math v2 `CourseConfig` (ACT spec v2.0.0 on Platform Core v2.0.4): 9 units, 46 skills, 19 configured
 * assessments (36 counting gate Forms A/B and Test-Out attempts), score-target planning and raw-score scoring.
 * Validated by `CourseConfigSchema` when the cartridge loads. Decisions that differ from the spec text are in `PHASE_A_NOTES`.
 */
import { CourseConfigSchema, type AssessmentConfig, type CourseConfig } from "@vdm/contracts";
import { ACT_SKILLS, ACT_UNITS, type ActSkillRow, type ActTier } from "./curriculum.ts";

export const COURSE_ID = "act-math";
/** Per `AGENTS.md`: ACT testing build of Desmos. Tables, lists, number tools, implicit curves and regression were verified there on 2026-12-20 (spec 04 section 5). */
export const DESMOS_URL = "https://www.desmos.com/testing/digital-act/graphing";

/**
 * Where this config departs from the spec text (platform v2.0.4 and `AGENTS.md` win; see `docs/v2/v2-handoff.md`).
 */
export const PHASE_A_NOTES = [
  "defaultTools is [\"desmos\"] (the platform ToolSchema has no \"graphing-calc\"); handheld use is a student preference, not a tool.",
  "Tier: Core and Meta map to core; Support and Watch map to stretch (never block a unit gate). The 4-way tier is kept in `sourceTier`. U8 stays core so its gate is meaningful; the plan layer (Phase D) restricts the hard-question playbook to 32+ targets.",
  "Diagnostic: units open by area through diagnostic.placement at 80% (owner decision, 2026-12-24); seedsMastery provisional (platform v2.0.4 section 4.O). Spec 06 section 5 said Stage 2 seeding and diagnosticUnlockPct 0.90, both superseded.",
  "testDatePlan.replanEvery is week (contract enum); the spec asked for mock.",
  "spiral.unitTestSpiralCount is 2 (20% of a 10-item gate form, spec 03 section 6); spec 06 said 5.",
  "Assessments: unit gates are one config entry each; Form A/B are seeds and Test-Out is attempt mode challenge, so they are not separate entries.",
  "Cumulative tests CUM1/2/3 cover every unit so far, 5 items per unit (spec 03 section 6 is ambiguous).",
  "Desmos moves C7, C9, C11 and C12 are verified on the ACT testing build (2026-12-20), so no calc move is tagged verify any more.",
  "Gating stays light on purpose (owner decision, 2026-12-20): prereqUnits keep the spec's minimal placeholder map and the 7 extra skill-level edges in UNIT_MAP_GAPS (tests/act/act-config.test.ts) are NOT added as unit gates. They stay advisory (spiral and plan ordering); students can also Test-Out."
] as const;

const TIER_MAP: Record<ActTier, "core" | "stretch"> = { Core: "core", Meta: "core", Support: "stretch", Watch: "stretch" };

/** Rounded average of four official Enhanced ACT conversion tables (`04` §1). */
const RAW_TO_SCALE_DEFAULT: Record<string, number> = { "0": 1, "1": 4, "2": 7, "3": 9, "4": 10, "5": 11, "6": 12, "7": 13, "8": 14, "9": 14, "10": 15, "11": 15, "12": 15, "13": 16, "14": 16, "15": 17, "16": 17, "17": 18, "18": 18, "19": 19, "20": 20, "21": 21, "22": 22, "23": 23, "24": 24, "25": 25, "26": 25, "27": 26, "28": 27, "29": 27, "30": 28, "31": 29, "32": 30, "33": 30, "34": 31, "35": 32, "36": 33, "37": 34, "38": 34, "39": 35, "40": 36, "41": 36 };

/** Per-form tables for official practice forms we hold a table for (A1S has none yet). */
const RAW_TO_SCALE_BY_FORM: Record<string, Record<string, number>> = {
  A1D: { "0": 1, "1": 4, "2": 7, "3": 9, "4": 10, "5": 11, "6": 12, "7": 13, "8": 14, "9": 14, "10": 14, "11": 14, "12": 15, "13": 15, "14": 16, "15": 16, "16": 17, "17": 17, "18": 18, "19": 19, "20": 19, "21": 20, "22": 22, "23": 23, "24": 24, "25": 25, "26": 25, "27": 26, "28": 27, "29": 27, "30": 28, "31": 29, "32": 30, "33": 30, "34": 31, "35": 32, "36": 33, "37": 34, "38": 35, "39": 35, "40": 36, "41": 36 },
  J08: { "0": 1, "1": 4, "2": 7, "3": 9, "4": 10, "5": 11, "6": 12, "7": 13, "8": 14, "9": 14, "10": 15, "11": 15, "12": 16, "13": 16, "14": 17, "15": 17, "16": 18, "17": 18, "18": 19, "19": 20, "20": 21, "21": 22, "22": 23, "23": 24, "24": 24, "25": 25, "26": 26, "27": 26, "28": 27, "29": 28, "30": 28, "31": 29, "32": 30, "33": 31, "34": 31, "35": 32, "36": 33, "37": 34, "38": 34, "39": 35, "40": 35, "41": 36 },
  R4A: { "0": 1, "1": 4, "2": 6, "3": 8, "4": 10, "5": 11, "6": 12, "7": 12, "8": 13, "9": 13, "10": 14, "11": 15, "12": 15, "13": 16, "14": 16, "15": 17, "16": 17, "17": 18, "18": 18, "19": 19, "20": 20, "21": 21, "22": 22, "23": 23, "24": 23, "25": 24, "26": 25, "27": 26, "28": 26, "29": 27, "30": 28, "31": 28, "32": 29, "33": 30, "34": 30, "35": 31, "36": 32, "37": 33, "38": 34, "39": 34, "40": 35, "41": 36 },
};

const CAT_LABEL = { N: "Number & Quantity", A: "Algebra", F: "Functions", G: "Geometry", S: "Statistics & Probability", IES: "Integrating Essential Skills" } as const;
/** Readiness domains follow the exam categories. Units listed are the ones whose skills are mostly in the category. */
const READINESS_UNITS = { N: ["U1"], A: ["U2", "U3"], F: ["U4"], G: ["U5", "U6"], S: ["U7"], IES: ["U8"] } as const;
const MOCK_BY_CATEGORY = { N: 5, A: 8, F: 7, G: 8, S: 5, IES: 8 } as const;

function skillConfig(s: ActSkillRow) {
  return {
    id: s.id,
    title: s.title,
    conceptId: s.conceptId,
    domain: s.cat,
    drillFormat: s.drill,
    ...(s.lab ? { microLabId: s.lab } : {}),
    hasWordScaffold: WORD_SCAFFOLD.has(s.id),
    hasFadedSteps: FADED_STEPS.has(s.id),
    tier: TIER_MAP[s.tier],
    sourceTier: s.tier.toLowerCase(),
    foundation: s.foundation,
    lessonTier: s.lesson.toLowerCase(),
    estDays: s.estDays,
    ...(s.prereq.length ? { prereqSkills: [...s.prereq] } : {})
  };
}

/** `05` §1C coverage rules. */
export const WORD_SCAFFOLD: ReadonlySet<string> = new Set(["U0.S3", "U1.S4", "U1.S5", "U1.S6", "U2.S3", "U2.S4", "U4.S4", "U5.S5", "U8.S1"]);
export const FADED_STEPS: ReadonlySet<string> = new Set(["U0.S3", "U1.S4", "U1.S5", "U1.S6", "U2.S3", "U2.S4", "U3.S2", "U3.S4", "U4.S4", "U5.S3", "U5.S5", "U5.S6", "U7.S4", "U8.S1"]);

const TOOLS = ["desmos"] as const;
const skillIdsOfUnits = (units: readonly string[]) => ACT_SKILLS.filter((s) => units.includes(s.id.split(".")[0] as string)).map((s) => s.id);

function assessments(): AssessmentConfig[] {
  const list: AssessmentConfig[] = [];
  const mk = (a: Omit<AssessmentConfig, "sections" | "spiralTailCount" | "staffGated" | "timeLimitMinutes"> & Partial<AssessmentConfig>): void => {
    list.push({ sections: [], spiralTailCount: 0, staffGated: false, timeLimitMinutes: null, ...a });
  };
  const scoreScale = {
    min: 1,
    max: 36,
    step: 1,
    bandHalfWidth: 2,
    scoredCount: 41,
    label: "Estimated ACT Math",
    anchors: [[0, 1], [1, 36]] as Array<[number, number]>
  };

  // Gate forms: 10 items, 20% cold spiral tail. Form B is the same entry on a fresh seed; Test-Out is mode "challenge".
  for (const u of ACT_UNITS) {
    mk({
      id: u.id,
      type: "unit",
      title: `Unit ${u.number} Check: ${u.title}`,
      unitId: u.id,
      skillIds: u.skills.map((s) => s.id),
      itemCount: 10,
      timeLimitMinutes: 12,
      spiralTailCount: u.id === "U0" || u.id === "U1" ? 0 : 2
    });
  }
  mk({ id: "DIAG", type: "diagnostic", title: "Skill-Frontier Diagnostic", skillIds: ACT_SKILLS.map((s) => s.id), itemCount: 32, timeLimitMinutes: 37 });
  const cumulative = (id: string, title: string, upTo: number) => {
    const units = ACT_UNITS.filter((u) => u.number <= upTo).map((u) => u.id);
    const items = units.length * 5;
    mk({ id, type: "checkin", title, skillIds: skillIdsOfUnits(units), itemCount: items, timeLimitMinutes: Math.ceil((items * 67) / 60), afterUnits: units.filter((u) => u !== "U0") });
  };
  cumulative("CUM1", "Cumulative Test 1 (Units 1–3)", 3);
  cumulative("CUM2", "Cumulative Test 2 (Units 1–6)", 6);
  cumulative("CUM3", "Cumulative Test 3 (Units 1–8)", 8);
  for (let i = 1; i <= 6; i++) {
    mk({
      id: `MOCK${i}`,
      type: "mock-exam",
      title: `Full Enhanced ACT Math Mock ${i}`,
      skillIds: ACT_SKILLS.map((s) => s.id),
      itemCount: 45,
      timeLimitMinutes: 50,
      scoreScale,
      sections: [{ id: "M", title: "Mathematics", itemStart: 1, itemEnd: 45, allowedTools: [...TOOLS], timeLimitMinutes: 50, lockOnAdvance: false, instructions: "45 questions, 50 minutes. Four are unscored and look like the rest. Answer every question: there is no penalty for a wrong answer." }]
    });
  }
  return list;
}

export function buildConfigInput(): unknown {
  return {
    id: COURSE_ID,
    title: "Enhanced ACT Math",
    subject: "test-prep",
    syncPrefix: "ACT",
    version: "2.0.0",
    desmosUrl: DESMOS_URL,
    desmosGuides: [],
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
      conceptGraphUnlockPct: 0.9
    },
    spiral: { enabled: true, warmUpCount: 4, practiceInterleaveEvery: 3, blindBadge: true, unitTestSpiralCount: 2, printSheetSpiralRatio: 0.25, includeUnit0InSpiral: false },
    diagnostic: {
      enabled: true,
      assessmentId: "DIAG",
      seedsMastery: "provisional",
      unlocksUnits: true,
      /** Owner decision, 2026-12-24. Unit 8 combines the others, so placement never opens it. */
      placement: {
        minItems: 5,
        areas: [
          { id: "U1", label: "Numbers", units: ["U1"], opens: ["U2", "U7"] },
          { id: "U2", label: "Linear algebra", units: ["U2"], requiresArea: "U1", opens: ["U3", "U4"] },
          { id: "GEO", label: "Geometry", units: ["U5"], opens: ["U6"] }
        ]
      }
    },
    features: {
      attemptPlan: true,
      timingLadder: true,
      timerOffOption: true,
      formulaDeck: true,
      calcPreferences: ["desmos", "handheld"],
      testModes: ["digital", "paper"],
      timeMultipliers: [1, 1.5, 2],
      exam: { questionNavigator: true, markForReview: true, reviewScreen: true, hideTimerToggle: false }
    },
    targetScore: { default: 24, min: 1, max: 36, step: 1, stretchThreshold: 27 },
    pacing: {
      defaultWeeks: 8,
      daysPerWeek: 5,
      dailyTargetMinutes: 40,
      stoppingNudgeMinutes: 35,
      defaultWeeklyGoal: "Finish one unit, then run a timed 10-question set",
      timeBudgetMin: { warmUp: 5, lessonFull: 12, lessonLean: 6, hackCard: 0, microLab: 8, practiceReps: 15 }
    },
    testDatePlan: { enabled: true, requireDiagnosticFirst: true, minWeeks: 2, replanEvery: "week", bufferDaysBeforeTest: 3, stretchTargetThreshold: 27 },
    scoring: {
      questionsScored: 41,
      questionsTotal: 45,
      minutes: 50,
      choices: 4,
      letterStyle: "AD",
      rawToScaleDefault: RAW_TO_SCALE_DEFAULT,
      rawToScaleByForm: RAW_TO_SCALE_BY_FORM,
      estimateHalfRange: 2,
      guessRate: 0.25
    },
    mockBlueprint: {
      scored: 41,
      unscored: 4,
      byCategory: MOCK_BY_CATEGORY,
      minModeling: 9,
      targetModeling: [10, 15],
      positionBands: { early: [1, 14], middle: [15, 28], late: [29, 41] }
    },
    readinessDomains: (Object.keys(READINESS_UNITS) as Array<keyof typeof READINESS_UNITS>).map((id) => ({
      id,
      label: CAT_LABEL[id],
      units: [...READINESS_UNITS[id]],
      finalItemCount: MOCK_BY_CATEGORY[id],
      isCore: true
    })),
    placementRubric: {
      nextCourseLabel: "{target}+ Enhanced ACT Math Ready",
      readyScaledScore: "targetScore",
      conditionalScaledScoreOffset: -2,
      readinessSource: ["official-act-practice", "eap-mock"],
      officialScoreMaxAgeDays: 60,
      eapLabel: "Estimate",
      readyCoreDomainPct: 0.8
    },
    units: ACT_UNITS.map((u) => ({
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
