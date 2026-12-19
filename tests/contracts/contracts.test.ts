/** Contract rules: ProblemObject invariants, CourseConfig DAG rules, v1 → v2 state migration, API caps. */
import { describe, expect, it } from "vitest";
import {
  CourseConfigSchema,
  CreateAttemptRequestSchema,
  MAX_EVENTS_BATCH,
  migrateSyncState,
  PostEventsRequestSchema,
  ProblemObjectSchema
} from "@vdm/contracts";

const baseProblem = {
  id: "p1",
  skillId: "LIN-SLOPE",
  conceptId: "linear.slope",
  unit: "U1",
  seed: 42,
  surface: "study",
  itemType: "choice",
  answerType: "integer",
  allowedTools: ["desmos"],
  promptText: "What is the slope?",
  answer: { type: "integer", canonical: "2" },
  choices: [
    { id: "A", label: "1", latex: "1", isCorrect: false },
    { id: "B", label: "2", latex: "2", isCorrect: true },
    { id: "C", label: "3", latex: "3", isCorrect: false }
  ]
};

describe("ProblemObjectSchema", () => {
  it("accepts a valid problem", () => {
    expect(ProblemObjectSchema.safeParse(baseProblem).success).toBe(true);
  });
  it("drill surface must have no calculator tools", () => {
    expect(ProblemObjectSchema.safeParse({ ...baseProblem, surface: "drill" }).success).toBe(false);
    expect(ProblemObjectSchema.safeParse({ ...baseProblem, surface: "drill", allowedTools: [] }).success).toBe(true);
  });
  it("needs exactly one correct, unique choice", () => {
    const two = baseProblem.choices.map((c) => ({ ...c, isCorrect: true }));
    expect(ProblemObjectSchema.safeParse({ ...baseProblem, choices: two }).success).toBe(false);
    const dup = [...baseProblem.choices, { id: "D", label: "2 ", latex: "2", isCorrect: false }];
    expect(ProblemObjectSchema.safeParse({ ...baseProblem, choices: dup }).success).toBe(false);
  });
});

const unit = (id: string, number: number, extra: Record<string, unknown> = {}) => ({
  id,
  number,
  title: `Unit ${number}`,
  skills: [{ id: `S-${id}`, title: "Skill", conceptId: `c.${id.toLowerCase()}` }],
  ...extra
});
const course = (subject: string, units: unknown[]) => ({ id: "x-course", title: "X", subject, syncPrefix: "XC", version: "2.0.0", units });

describe("CourseConfigSchema", () => {
  it("test-prep courses may declare an acyclic prereqUnits DAG", () => {
    const cfg = course("test-prep", [unit("U0", 0, { prereqUnits: [] }), unit("U1", 1, { prereqUnits: [] }), unit("U2", 2, { prereqUnits: ["U1"] })]);
    expect(CourseConfigSchema.safeParse(cfg).success).toBe(true);
  });
  it("rejects prereqUnits on standard courses", () => {
    const cfg = course("math", [unit("U0", 0), unit("U1", 1), unit("U2", 2, { prereqUnits: ["U1"] })]);
    const r = CourseConfigSchema.safeParse(cfg);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error?.issues)).toContain("test-prep");
  });
  it("rejects cycles, self-references and unknown prereqs", () => {
    const cyc = course("test-prep", [unit("U1", 1, { prereqUnits: ["U2"] }), unit("U2", 2, { prereqUnits: ["U1"] })]);
    expect(CourseConfigSchema.safeParse(cyc).success).toBe(false);
    const self = course("test-prep", [unit("U1", 1, { prereqUnits: ["U1"] })]);
    expect(CourseConfigSchema.safeParse(self).success).toBe(false);
    const unknown = course("test-prep", [unit("U1", 1, { prereqUnits: ["U9"] })]);
    expect(CourseConfigSchema.safeParse(unknown).success).toBe(false);
  });
  it("rejects duplicate skill ids and defaults unit gating to 80/90", () => {
    const dup = course("math", [unit("U0", 0), { ...unit("U1", 1), skills: [{ id: "S-U0", title: "Dup", conceptId: "c.dup" }] }]);
    expect(CourseConfigSchema.safeParse(dup).success).toBe(false);
    const ok = CourseConfigSchema.parse(course("math", [unit("U0", 0)]));
    expect(ok.unitGating).toMatchObject({ defaultPassPct: 0.8, challengePassPct: 0.9, challengeMaxAttempts: 1 });
  });
});

describe("migrateSyncState (v1 → v2)", () => {
  const lastSeen = Date.UTC(2026, 5, 1);
  const v1 = {
    skills: {
      "LIN-SLOPE": { status: 3, reps: 12, correct: 11, streak: 4, bestStreak: 6, leitnerBox: 3, lastSeen, misconceptions: { sign_error: 2 } },
      "LIN-INT": { status: 1, reps: 2, correct: 1, leitnerBox: 0, lastSeen },
      "OLD-SKILL": { status: 2, leitnerBox: 1, lastSeen }
    },
    pins: [],
    dailyLog: {}
  };

  it("maps v1 mastered → Stage 2 (never Stage 3) and seeds FSRS from the Leitner box", () => {
    const s = migrateSyncState(v1, { validSkillIds: new Set(["LIN-SLOPE", "LIN-INT"]) });
    expect(s.schemaVersion).toBe(2);
    expect(s.skills["LIN-SLOPE"]).toMatchObject({ stage: 2, proficientAt: lastSeen, verifiedAt: null, misconceptions: { sign_error: 2 } });
    expect(s.skills["LIN-INT"]?.stage).toBe(1);
    expect(s.skills["OLD-SKILL"]).toBeUndefined();
    expect((s.skills["LIN-SLOPE"]?.fsrs.stability ?? 0) > (s.skills["LIN-INT"]?.fsrs.stability ?? 0)).toBe(true);
  });

  it("is idempotent on v2 state and tolerant of garbage", () => {
    const once = migrateSyncState(v1);
    expect(migrateSyncState(once)).toEqual(once);
    expect(migrateSyncState(null).schemaVersion).toBe(2);
    expect(migrateSyncState("nope").skills).toEqual({});
  });
});

describe("API caps", () => {
  it("events batch is capped at 25", () => {
    expect(MAX_EVENTS_BATCH).toBe(25);
    expect(PostEventsRequestSchema.safeParse({ events: Array(26).fill({}) }).success).toBe(false);
  });
  it("attempt score cannot exceed total", () => {
    const a = { courseId: "sat-math", assessmentId: "U1", form: "A", mode: "standard", score: 11, total: 10 };
    expect(CreateAttemptRequestSchema.safeParse(a).success).toBe(false);
  });
});
