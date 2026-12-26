/** Algebra 2 cartridge entry point. Lessons and labs load one unit at a time so Drill stays light. */
import { defineCourse, type CourseModule, type Lesson, type MicroLab, type WrittenExplanation } from "@vdm/contracts";
import { A2_REFERENCE_SHEET, config } from "./config.ts";
import { A2_EARLIER_SKILLS } from "./curriculum.ts";
import { engine } from "./engine.ts";
import { visuals } from "./visuals.ts";
import { WATCHOUT_LABELS } from "./watchouts.ts";

const LESSON_CHUNKS: Record<string, () => Promise<Record<string, Lesson>>> = {
  U5: () => import("./lessons/u5.ts").then((m) => m.U5_LESSONS)
};
const LAB_CHUNKS: Record<string, () => Promise<MicroLab[]>> = {
  U5: () => import("./microlabs/u5.tsx").then((m) => m.U5_LABS)
};
const EXPLANATION_CHUNKS: Record<string, () => Promise<WrittenExplanation[]>> = {
  U5: () => import("./explanations/u5.ts").then((m) => m.U5_EXPLANATIONS)
};

const course: CourseModule = defineCourse({
  config,
  engine,
  watchoutLabels: WATCHOUT_LABELS,
  earlierSkills: A2_EARLIER_SKILLS,
  visuals,
  tools: { defaultAngleMode: "rad", referenceSheet: A2_REFERENCE_SHEET },
  lessons: (unitId) => LESSON_CHUNKS[unitId]?.() ?? Promise.resolve({}),
  microlabs: (unitId) => LAB_CHUNKS[unitId]?.() ?? Promise.resolve([]),
  writtenExplanations: (unitId) => EXPLANATION_CHUNKS[unitId]?.() ?? Promise.resolve([])
});

export default course;
