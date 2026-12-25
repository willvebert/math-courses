/**
 * Prealgebra v2 `CourseConfig`: `subject: "foundations"`, strictly linear unit gating (`U0`–`U9`),
 * 51 skills, 14 untimed assessments (`U0`–`U9`, `CI1`–`CI3`, `FINAL`), and Reference Sheet.
 */
import { CourseConfigSchema, type AssessmentConfig, type CourseConfig, type ReferenceSheet } from "@vdm/contracts";
import { PREALG_SKILLS, PREALG_UNITS } from "./curriculum.ts";

const r = String.raw;

export const COURSE_ID = "prealgebra";

const skillsOfUnits = (unitIds: readonly string[]): string[] =>
  PREALG_SKILLS.filter((s) => unitIds.includes(s.unit)).map((s) => s.id);

const UNIT_ASSESSMENT_META: Readonly<Record<string, { title: string; itemCount: number }>> = {
  U0: { title: "Unit 0 Skill Check", itemCount: 16 },
  U1: { title: "Unit 1 Assessment: Signed Numbers & Order of Operations", itemCount: 20 },
  U2: { title: "Unit 2 Assessment: Rational Numbers", itemCount: 20 },
  U3: { title: "Unit 3 Assessment: Algebraic Expressions & Structure", itemCount: 20 },
  U4: { title: "Unit 4 Assessment: Linear Equations in One Variable", itemCount: 20 },
  U5: { title: "Unit 5 Assessment: Linear Inequalities", itemCount: 20 },
  U6: { title: "Unit 6 Assessment: Ratios, Proportions & Percent Change", itemCount: 20 },
  U7: { title: "Unit 7 Assessment: Exponents, Roots & Scientific Notation", itemCount: 20 },
  U8: { title: "Unit 8 Assessment: Coordinate Plane & Linear Relationships", itemCount: 20 },
  U9: { title: "Unit 9 Assessment: Formula Geometry & Data", itemCount: 20 }
};

function buildAssessments(): AssessmentConfig[] {
  const list: AssessmentConfig[] = [];
  const mk = (a: Omit<AssessmentConfig, "sections" | "spiralTailCount" | "staffGated" | "timeLimitMinutes"> & Partial<AssessmentConfig>): void => {
    list.push({ sections: [], spiralTailCount: 0, staffGated: false, timeLimitMinutes: null, ...a });
  };

  for (const u of PREALG_UNITS) {
    const meta = UNIT_ASSESSMENT_META[u.id]!;
    mk({
      id: u.id,
      type: "unit",
      title: meta.title,
      unitId: u.id,
      skillIds: u.skills.map((s) => s.id),
      itemCount: meta.itemCount,
      spiralTailCount: u.number >= 2 ? 3 : 0
    });
    if (u.id === "U3") {
      mk({
        id: "CI1",
        type: "checkin",
        title: "Cumulative Check-In 1 (Units 1–3)",
        skillIds: skillsOfUnits(["U1", "U2", "U3"]),
        afterUnits: ["U1", "U2", "U3"],
        itemCount: 18
      });
    } else if (u.id === "U6") {
      mk({
        id: "CI2",
        type: "checkin",
        title: "Cumulative Check-In 2 (Units 4–6 + Spiral)",
        skillIds: skillsOfUnits(["U1", "U2", "U3", "U4", "U5", "U6"]),
        afterUnits: ["U4", "U5", "U6"],
        itemCount: 18
      });
    } else if (u.id === "U9") {
      mk({
        id: "CI3",
        type: "checkin",
        title: "Cumulative Check-In 3 (Units 7–9 + Spiral)",
        skillIds: skillsOfUnits(["U2", "U4", "U5", "U6", "U7", "U8", "U9"]),
        afterUnits: ["U7", "U8", "U9"],
        itemCount: 18
      });
    }
  }

  mk({
    id: "FINAL",
    type: "final",
    title: "Cumulative Final Exam — Algebra I Readiness Assessment",
    skillIds: skillsOfUnits(["U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"]),
    itemCount: 30,
    staffGated: true
  });

  return list;
}

export const PREALG_REFERENCE_SHEET: ReferenceSheet = {
  title: "Prealgebra Reference Sheet",
  bullets: [
    r`Fraction–Decimal–Percent Benchmarks: $\frac{1}{4}=0.25=25\%$, $\frac{1}{2}=0.5=50\%$, $\frac{3}{4}=0.75=75\%$, $\frac{1}{8}=0.125$, $\frac{3}{8}=0.375$, $\frac{1}{3}=0.\overline{3}$, $\frac{2}{3}=0.\overline{6}$.`,
    r`Signed Arithmetic & Exponents: $a - (-b) = a + b$; $-a^2 = -(a \cdot a) \neq (-a)^2$; $x^a \cdot x^b = x^{a+b}$; $(x^a)^b = x^{ab}$; $x^0 = 1$; $x^{-n} = \frac{1}{x^n}$.`,
    r`Inequality Keywords: "at least / no less than" $\Rightarrow \ge$ (closed); "at most / no more than" $\Rightarrow \le$ (closed); multiplying or dividing both sides by a negative flips the inequality sign.`,
    r`Linear Equations & Slope: $m = \frac{y_2 - y_1}{x_2 - x_1}$, slope-intercept $y = mx + b$, standard form $Ax + By = C$.`,
    r`Geometry Formulas: Circle $C = 2\pi r = \pi d$, $A = \pi r^2$; Triangle $A = \frac{1}{2}bh$; Prism $V = Bh$; Cylinder $V = \pi r^2 h$; Pythagorean Theorem $a^2 + b^2 = c^2$.`
  ]
};

export const config: CourseConfig = CourseConfigSchema.parse({
  id: COURSE_ID,
  title: "Prealgebra",
  subject: "math",
  syncPrefix: "PREA",
  version: "2.0.0",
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
    includeUnit0InSpiral: true,
    // v1 Prealgebra Leitner boxes (v1 course-config.js spiral.intervalsDays); only used by the v1 progress import.
    v1ImportIntervalsDays: [1, 2, 5, 7]
  },
  diagnostic: {
    enabled: false,
    assessmentId: "U0",
    seedsMastery: false,
    unlocksUnits: false
  },
  units: PREALG_UNITS.map((u) => ({
    id: u.id,
    number: u.number,
    title: u.title,
    gateAssessmentId: u.id,
    skills: u.skills.map((s) => ({
      id: s.id,
      title: s.title,
      conceptId: s.conceptId,
      domain: s.domain,
      drillFormat: s.drill,
      ...(s.microLabId ? { microLabId: s.microLabId } : {}),
      hasWordScaffold: s.hasWordScaffold
    }))
  })),
  assessments: buildAssessments()
});
