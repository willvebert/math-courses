/** Geometry cartridge entry point. Lessons and labs load one unit at a time, so Drill never loads them. */
import { defineCourse, type CourseModule, type Lesson, type MicroLab } from "@vdm/contracts";
import { GEO_REFERENCE_SHEET, config } from "./config.ts";
import { GEO_EARLIER_SKILLS } from "./curriculum.ts";
import { engine } from "./engine.ts";
import { visuals } from "./visuals.ts";
import { WATCHOUT_LABELS } from "./watchouts.ts";

const LESSON_CHUNKS: Record<string, () => Promise<Record<string, Lesson>>> = {
  U3: () => import("./lessons/u3.ts").then((m) => m.U3_LESSONS)
};
const LAB_CHUNKS: Record<string, () => Promise<MicroLab[]>> = {
  U3: () => import("./microlabs/u3.tsx").then((m) => m.U3_LABS)
};

const course: CourseModule = defineCourse({
  config,
  engine,
  watchoutLabels: WATCHOUT_LABELS,
  earlierSkills: GEO_EARLIER_SKILLS,
  visuals,
  tools: { defaultAngleMode: "deg", referenceSheet: GEO_REFERENCE_SHEET },
  lessons: (unitId) => LESSON_CHUNKS[unitId]?.() ?? Promise.resolve({}),
  microlabs: (unitId) => LAB_CHUNKS[unitId]?.() ?? Promise.resolve([])
});

export default course;
