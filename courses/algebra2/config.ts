/** Algebra 2 `CourseConfig`. Lists only finished units so the course grows one approved unit at a time. */
import { CourseConfigSchema, type CourseConfig, type ReferenceSheet } from "@vdm/contracts";
import { A2_UNITS } from "./curriculum.ts";

const r = String.raw;
export const COURSE_ID = "algebra2";

/** Review questions from earlier units join each unit check once an earlier unit exists. */
const reviewCount = (unit: number): number => (A2_UNITS.some((u) => u.number < unit) ? 3 : 0);

/** Practice-only formula sheet (never shown on tests, per owner's rule in spec 02 §4). */
export const A2_REFERENCE_SHEET: ReferenceSheet = {
  title: "Algebra 2 Formula Sheet",
  bullets: [
    r`Excluded values: find all zeros of every original denominator (and, in division, the divisor's numerator) before canceling.`,
    r`Rational operations: $\frac{A}{B} \cdot \frac{C}{D} = \frac{AC}{BD}$, $\frac{A}{B} \div \frac{C}{D} = \frac{A}{B} \cdot \frac{D}{C}$, and $\frac{A}{B} \pm \frac{C}{D} = \frac{AD \pm BC}{BD}$ (factor and use the LCD first).`,
    r`Rational graphs: after canceling shared factors, remaining denominator zeros give vertical asymptotes; canceled zeros give holes. Horizontal asymptote: $y = 0$ when top degree < bottom degree; $y = \frac{a}{b}$ when degrees are equal.`,
    r`Rational equations & models: multiply every term by the LCD and reject excluded values. Inverse variation: $y = \frac{k}{x}$. Combined work rate: $\frac{1}{a} + \frac{1}{b} = \frac{1}{t}$.`
  ]
};

export const config: CourseConfig = CourseConfigSchema.parse({
  id: COURSE_ID,
  title: "Algebra 2",
  subject: "math",
  syncPrefix: "A2",
  version: "0.1.0",
  desmosUrl: "https://www.desmos.com/testing/collegeboard/graphing",
  defaultTools: [],
  testCalculator: "rounded-items",
  unitGating: {
    defaultPassPct: 0.8,
    challengePassPct: 0.9,
    challengeMaxAttempts: 1,
    recoveryRepsPerMissedSkill: 2,
    testOutColdCheckSessions: 3,
    tutorAlertAfterFailedRetakes: 2,
    diagnosticUnlockPct: 0.8,
    conceptGraphUnlockPct: 0.8
  },
  spiral: {
    enabled: true,
    warmUpCount: 5,
    practiceInterleaveEvery: 4,
    blindBadge: true,
    unitTestSpiralCount: 3,
    printSheetSpiralRatio: 0.25,
    drillSpiralRatio: 0.7,
    includeUnit0InSpiral: false,
    desiredRetention: 0.9,
    maximumIntervalDays: 180
  },
  diagnostic: { enabled: false, assessmentId: A2_UNITS[0]!.id, seedsMastery: false, unlocksUnits: false },
  units: A2_UNITS.map((u) => ({
    id: u.id,
    number: u.number,
    title: u.title,
    gateAssessmentId: u.id,
    skills: u.skills.map((s) => ({
      id: s.id,
      title: s.title,
      conceptId: s.conceptId,
      domain: u.domain,
      drillFormat: s.drill === "typed" ? "free_response" : "choice",
      ...(s.microLabId ? { microLabId: s.microLabId } : {}),
      hasWordScaffold: s.hasWordScaffold,
      hasFadedSteps: s.hasFadedSteps
    }))
  })),
  assessments: A2_UNITS.map((u) => ({
    id: u.id,
    type: "unit",
    title: `Unit ${u.number} Assessment: ${u.title}`,
    unitId: u.id,
    skillIds: u.skills.map((s) => s.id),
    itemCount: 15,
    spiralTailCount: reviewCount(u.number),
    sections: [],
    staffGated: false,
    timeLimitMinutes: null
  }))
});
