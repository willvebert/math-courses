/** Geometry `CourseConfig`. It lists only the finished units, so the course grows one approved unit at a time. */
import { CourseConfigSchema, type CourseConfig, type ReferenceSheet } from "@vdm/contracts";
import { GEO_UNITS } from "./curriculum.ts";

export const COURSE_ID = "geometry";
/** Review questions from earlier units join each check when an earlier unit exists. */
const reviewCount = (unit: number): number => (GEO_UNITS.some((u) => u.number < unit) ? 3 : 0);

export const GEO_REFERENCE_SHEET: ReferenceSheet = {
  title: "Geometry Reference Sheet",
  bullets: [
    "Parallel lines cut by a transversal: corresponding, alternate interior and alternate exterior angles are congruent. Same-side interior angles are supplementary.",
    "Converses: if one of those pairs is congruent, or a same-side interior pair is supplementary, the lines are parallel.",
    "Vertical angles are congruent. A linear pair adds to $180^\\circ$.",
    "Triangles: the angles add to $180^\\circ$. An exterior angle equals the sum of the two angles that are not beside it.",
    "Perpendicular bisector of a segment: every point on it is equidistant from the endpoints, and every point equidistant from the endpoints is on it."
  ]
};

export const config: CourseConfig = CourseConfigSchema.parse({
  id: COURSE_ID,
  title: "Geometry",
  subject: "math",
  syncPrefix: "GEO",
  version: "0.1.0",
  desmosUrl: "https://www.desmos.com/testing/collegeboard/graphing",
  defaultTools: [],
  testCalculator: "rounded-items",
  unitGating: { defaultPassPct: 0.8, challengePassPct: 0.9, challengeMaxAttempts: 1, recoveryRepsPerMissedSkill: 2, testOutColdCheckSessions: 3, tutorAlertAfterFailedRetakes: 2, diagnosticUnlockPct: 0.8, conceptGraphUnlockPct: 0.8 },
  spiral: { enabled: true, warmUpCount: 5, practiceInterleaveEvery: 4, blindBadge: true, unitTestSpiralCount: 3, printSheetSpiralRatio: 0.25, drillSpiralRatio: 0.7, includeUnit0InSpiral: false, desiredRetention: 0.9, maximumIntervalDays: 180 },
  diagnostic: { enabled: false, assessmentId: GEO_UNITS[0]!.id, seedsMastery: false, unlocksUnits: false },
  units: GEO_UNITS.map((u) => ({
    id: u.id,
    number: u.number,
    title: u.title,
    gateAssessmentId: u.id,
    skills: u.skills.map((s) => ({ id: s.id, title: s.title, conceptId: s.conceptId, domain: u.domain, drillFormat: s.drill === "typed" ? "free_response" : "choice", ...(s.microLabId ? { microLabId: s.microLabId } : {}), hasWordScaffold: s.hasWordScaffold, hasFadedSteps: s.hasFadedSteps }))
  })),
  assessments: GEO_UNITS.map((u) => ({ id: u.id, type: "unit", title: `Unit ${u.number} Assessment: ${u.title}`, unitId: u.id, skillIds: u.skills.map((s) => s.id), itemCount: 15, spiralTailCount: reviewCount(u.number), sections: [], staffGated: false, timeLimitMinutes: null }))
});
