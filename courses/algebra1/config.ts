/**
 * Algebra 1 v2 `CourseConfig`: `subject: "math"`, strictly linear unit gating (`U1`–`U9`),
 * 52 skills, 14 assessments (`U1`–`U9`, `CI1`–`CI3`, `MIDTERM`, `FINAL`), College Board Desmos URL
 * (Study-only on U6.S5 and U9.S4–S5), and `ALG1_REFERENCE_SHEET`.
 */
import { CourseConfigSchema, type AssessmentConfig, type CourseConfig, type ReferenceSheet } from "@vdm/contracts";
import { ALG1_SKILLS, ALG1_UNITS } from "./curriculum.ts";

const r = String.raw;

export const COURSE_ID = "algebra1";

const skillsOfUnits = (unitIds: readonly string[]): string[] =>
  ALG1_SKILLS.filter((s) => unitIds.includes(s.unit)).map((s) => s.id);

const UNIT_ASSESSMENT_META: Readonly<Record<string, { title: string; itemCount: number }>> = {
  U1: { title: "Unit 1 Assessment: Linear Models, Forms & Literal Equations", itemCount: 15 },
  U2: { title: "Unit 2 Assessment: Systems of Equations & Inequalities", itemCount: 15 },
  U3: { title: "Unit 3 Assessment: Functions, Graphs & Sequences", itemCount: 15 },
  U4: { title: "Unit 4 Assessment: Exponential Functions & Rational Exponents", itemCount: 15 },
  U5: { title: "Unit 5 Assessment: Polynomials & Factoring", itemCount: 15 },
  U6: { title: "Unit 6 Assessment: Quadratic Functions & Graphs", itemCount: 15 },
  U7: { title: "Unit 7 Assessment: Solving Quadratic Equations", itemCount: 15 },
  U8: { title: "Unit 8 Assessment: Radical Expressions & Equations", itemCount: 15 },
  U9: { title: "Unit 9 Assessment: Data Analysis & Regression", itemCount: 15 }
};

function buildAssessments(): AssessmentConfig[] {
  const list: AssessmentConfig[] = [];
  const mk = (a: Omit<AssessmentConfig, "sections" | "spiralTailCount" | "staffGated" | "timeLimitMinutes"> & Partial<AssessmentConfig>): void => {
    list.push({ sections: [], spiralTailCount: 0, staffGated: false, timeLimitMinutes: null, ...a });
  };

  for (const u of ALG1_UNITS) {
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

    if (u.id === "U2") {
      mk({
        id: "CI1",
        type: "checkin",
        title: "Cumulative Check-In 1 (Units 1–2)",
        skillIds: skillsOfUnits(["U1", "U2"]),
        afterUnits: ["U1", "U2"],
        itemCount: 20
      });
    } else if (u.id === "U4") {
      mk({
        id: "MIDTERM",
        type: "checkin",
        title: "Midterm Exam (Units 1–4)",
        skillIds: skillsOfUnits(["U1", "U2", "U3", "U4"]),
        itemCount: 25,
        staffGated: true
      });
    } else if (u.id === "U6") {
      mk({
        id: "CI2",
        type: "checkin",
        title: "Cumulative Check-In 2 (Units 5–6 + Spiral)",
        skillIds: skillsOfUnits(["U1", "U2", "U3", "U4", "U5", "U6"]),
        afterUnits: ["U5", "U6"],
        itemCount: 20
      });
    } else if (u.id === "U8") {
      mk({
        id: "CI3",
        type: "checkin",
        title: "Cumulative Check-In 3 (Units 7–8 + Spiral)",
        skillIds: skillsOfUnits(["U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8"]),
        afterUnits: ["U7", "U8"],
        itemCount: 20
      });
    }
  }

  mk({
    id: "FINAL",
    type: "final",
    title: "Algebra 1 Cumulative Final Exam",
    skillIds: skillsOfUnits(["U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"]),
    itemCount: 30,
    staffGated: true
  });

  return list;
}

export const ALG1_REFERENCE_SHEET: ReferenceSheet = {
  title: "Algebra 1 Reference Sheet",
  bullets: [
    r`Linear Forms: Slope $m = \frac{y_2 - y_1}{x_2 - x_1}$, Point-Slope $y - y_1 = m(x - x_1)$, Slope-Intercept $y = mx + b$, Standard $Ax + By = C$.`,
    r`Exponentials & Sequences: $f(x) = a \cdot b^x$, Compound Interest $A = P\left(1 + \frac{r}{n}\right)^{nt}$, Arithmetic $a_n = a_1 + (n - 1)d$, Geometric $a_n = a_1 r^{n - 1}$.`,
    r`Quadratics: Vertex Form $f(x) = a(x - h)^2 + k$, Axis of Symmetry $x = -\frac{b}{2a}$, Quadratic Formula $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$, Discriminant $\Delta = b^2 - 4ac$.`,
    r`Coordinate & Data: Distance $d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$, Midpoint $\left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right)$, $\text{IQR} = Q_3 - Q_1$, Outlier Fences $Q_1 - 1.5\cdot\text{IQR}$ / $Q_3 + 1.5\cdot\text{IQR}$, Residual $e = y - \hat{y}$.`
  ]
};

export const config: CourseConfig = CourseConfigSchema.parse({
  id: COURSE_ID,
  title: "Algebra 1",
  subject: "math",
  syncPrefix: "A1",
  version: "2.0.0",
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
  diagnostic: {
    enabled: false,
    assessmentId: "U1",
    seedsMastery: false,
    unlocksUnits: false
  },
  units: ALG1_UNITS.map((u) => ({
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
      hasWordScaffold: s.hasWordScaffold,
      hasFadedSteps: s.hasFadedSteps
    }))
  })),
  assessments: buildAssessments()
});
