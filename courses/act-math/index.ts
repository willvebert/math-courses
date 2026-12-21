/**
 * Enhanced ACT Math v2 cartridge (dev-only until the lessons and labs of Phase C land).
 * Generators, assessments, mocks, the diagnostic and the attempt plan are complete. Lessons and Micro-Labs are being
 * authored unit by unit (Unit 0 is done); a unit without them still offers practice.
 */
import { defineCourse, type CourseModule, type Lesson, type MicroLab } from "@vdm/contracts";
import { config } from "./config.ts";
import { engine, scorer } from "./engine.ts";
import { WATCHOUT_LABELS } from "./watchouts.ts";

/** Lesson and lab chunks by unit; units not authored yet resolve to nothing (Phase C continues unit by unit). */
const LAB_CHUNKS: Record<string, () => Promise<MicroLab[]>> = {
  U0: () => import("./microlabs/u0.tsx").then((m) => m.U0_LABS)
};
const LESSON_CHUNKS: Record<string, () => Promise<Record<string, Lesson>>> = {
  U0: () => import("./lessons/u0.ts").then((m) => m.U0_LESSONS)
};

const course: CourseModule = defineCourse({
  config,
  engine,
  scorer,
  watchoutLabels: WATCHOUT_LABELS,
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
  lessons: (unitId) => (LESSON_CHUNKS[unitId] ? LESSON_CHUNKS[unitId]!() : Promise.resolve({}))
});

export default course;
