/**
 * Prealgebra v2 cartridge entry point (`CourseModule`).
 * The v1 files in this folder stay untouched until Phase 3 cutover so `npm run qa:v1` remains green.
 * Lessons and Micro-Labs are per-unit lazy chunks so Drill never parses desktop-only modules.
 */
import { defineCourse, type CourseModule, type Lesson, type MicroLab } from "@vdm/contracts";
import { config, PREALG_REFERENCE_SHEET } from "./config.ts";
import { PREALG_EARLIER_SKILLS } from "./curriculum.ts";
import { engine } from "./engine.ts";
import { visuals } from "./visuals.ts";
import { WATCHOUT_LABELS } from "./watchouts.ts";

const LAB_CHUNKS: Record<string, () => Promise<MicroLab[]>> = {
  U0: () => import("./microlabs/u0.tsx").then((m) => m.U0_LABS),
  U1: () => import("./microlabs/u1.tsx").then((m) => m.U1_LABS),
  U2: () => import("./microlabs/u2.tsx").then((m) => m.U2_LABS),
  U3: () => import("./microlabs/u3.tsx").then((m) => m.U3_LABS),
  U4: () => import("./microlabs/u4.tsx").then((m) => m.U4_LABS),
  U5: () => import("./microlabs/u5.tsx").then((m) => m.U5_LABS),
  U6: () => import("./microlabs/u6.tsx").then((m) => m.U6_LABS),
  U7: () => import("./microlabs/u7.tsx").then((m) => m.U7_LABS),
  U8: () => import("./microlabs/u8.tsx").then((m) => m.U8_LABS),
  U9: () => import("./microlabs/u9.tsx").then((m) => m.U9_LABS)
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
  U8: () => import("./lessons/u8.ts").then((m) => m.U8_LESSONS),
  U9: () => import("./lessons/u9.ts").then((m) => m.U9_LESSONS)
};

const course: CourseModule = defineCourse({
  config,
  engine,
  watchoutLabels: WATCHOUT_LABELS,
  earlierSkills: PREALG_EARLIER_SKILLS,
  visuals,
  tools: {
    defaultAngleMode: "deg",
    referenceSheet: PREALG_REFERENCE_SHEET
  },
  lessons: (unitId) => (LESSON_CHUNKS[unitId] ? LESSON_CHUNKS[unitId]!() : Promise.resolve({})),
  microlabs: (unitId) => (LAB_CHUNKS[unitId] ? LAB_CHUNKS[unitId]!() : Promise.resolve([]))
});

export default course;
