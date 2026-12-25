/**
 * Enhanced ACT Math v2 cartridge: 9 units, 46 skills, 46 lessons, 21 Micro-Labs, 36 assessments, formula deck.
 */
import { defineCourse, type CourseModule, type Lesson, type MicroLab } from "@vdm/contracts";
import { config } from "./config.ts";
import { ACT_EARLIER_SKILLS } from "./curriculum.ts";
import { engine, scorer } from "./engine.ts";
import { ACT_STUDY_PLAN } from "./plan.ts";
import { visuals } from "./visuals.ts";
import { WATCHOUT_LABELS } from "./watchouts.ts";

/** Lesson and lab chunks by unit (lazy-loaded on Study Desk, never pulled into Drill). */
const LAB_CHUNKS: Record<string, () => Promise<MicroLab[]>> = {
  U0: () => import("./microlabs/u0.tsx").then((m) => m.U0_LABS),
  U1: () => import("./microlabs/u1.tsx").then((m) => m.U1_LABS),
  U2: () => import("./microlabs/u2.tsx").then((m) => m.U2_LABS),
  U3: () => import("./microlabs/u3.tsx").then((m) => m.U3_LABS),
  U4: () => import("./microlabs/u4.tsx").then((m) => m.U4_LABS),
  U5: () => import("./microlabs/u5.tsx").then((m) => m.U5_LABS),
  U6: () => import("./microlabs/u6.tsx").then((m) => m.U6_LABS),
  U7: () => import("./microlabs/u7.tsx").then((m) => m.U7_LABS),
  U8: () => import("./microlabs/u8.tsx").then((m) => m.U8_LABS)
};
const LESSON_CHUNKS: Record<string, () => Promise<Record<string, Lesson>>> = {
  U0: () => import("./lessons/u0.ts").then((m) => m.U0_LESSONS),
  U1: () => import("./lessons/u1.ts").then((m) => m.U1_LESSONS),
  U2: () => import("./lessons/u2.ts").then((m) => m.U2_LESSONS),
  U3: () => import("./lessons/u3.ts").then((m) => m.U3_LESSONS),
  U4: () => import("./lessons/u4.ts").then((m) => m.U4_LESSONS),
  U5: () => import("./lessons/u5.ts").then((m) => m.U5_LESSONS),
  U6: () => import("./lessons/u6.ts").then((m) => m.U6_LESSONS),
  U7: () => import("./lessons/u7.ts").then((m) => m.U7_LESSONS),
  U8: () => import("./lessons/u8.ts").then((m) => m.U8_LESSONS)
};

const course: CourseModule = defineCourse({
  config,
  engine,
  scorer,
  watchoutLabels: WATCHOUT_LABELS,
  earlierSkills: ACT_EARLIER_SKILLS,
  studyPlan: ACT_STUDY_PLAN,
  visuals,
  tools: {
    defaultAngleMode: "deg",
    referenceSheet: {
      title: "Enhanced ACT Math Reference",
      bullets: [
        "The ACT does not give a formula sheet. Know the formulas on your formula deck.",
        "Degrees are the default angle mode on the ACT testing calculator.",
        "There is no penalty for a wrong answer: answer every question."
      ],
      visual: null
    }
  },
  microlabs: (unitId) => (LAB_CHUNKS[unitId] ? LAB_CHUNKS[unitId]!() : Promise.resolve([])),
  lessons: (unitId) => (LESSON_CHUNKS[unitId] ? LESSON_CHUNKS[unitId]!() : Promise.resolve({})),
  formulaDeck: () => import("./formula-deck.ts").then((m) => m.ACT_FORMULA_DECK),
  testDayCards: () => import("./test-day.ts").then((m) => m.ACT_TEST_DAY_CARDS)
});

export default course;
