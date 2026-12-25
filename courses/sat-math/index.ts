/**
 * Digital SAT Math v2 cartridge (dev-only until Phase 3). The v1 cartridge files in this folder stay untouched
 * and keep serving production; this `index.ts` is the Course Cartridge v2 entry point.
 * Micro-Labs are per-unit lazy chunks (`import()` only inside the Study Desk), so Drill never parses them.
 */
import { defineCourse, type CourseModule, type Lesson, type MicroLab } from "@vdm/contracts";
import { config } from "./config.ts";
import { SAT_EARLIER_SKILLS } from "./curriculum.ts";
import { engine, scorer } from "./engine.ts";
import { SAT_STUDY_PLAN } from "./plan.ts";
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
  scorer,
  watchoutLabels: WATCHOUT_LABELS,
  earlierSkills: SAT_EARLIER_SKILLS,
  studyPlan: SAT_STUDY_PLAN,
  visuals,
  microlabs: (unitId) => (LAB_CHUNKS[unitId] ? LAB_CHUNKS[unitId]!() : Promise.resolve([])),
  tools: {
    defaultAngleMode: "deg",
    referenceSheet: {
      title: "Digital SAT Math Reference Sheet",
      bullets: [
        "Circle: $A=\\pi r^2$, $C=2\\pi r$. Rectangle: $A=\\ell w$. Triangle: $A=\\frac{1}{2}bh$.",
        "Pythagorean theorem: $a^2+b^2=c^2$. Special right triangles: $x,\\ x\\sqrt{3},\\ 2x$ and $s,\\ s,\\ s\\sqrt{2}$.",
        "Volumes: box $\\ell wh$, cylinder $\\pi r^2h$, sphere $\\frac{4}{3}\\pi r^3$, cone $\\frac{1}{3}\\pi r^2h$, pyramid $\\frac{1}{3}\\ell wh$.",
        "A circle has $360^\\circ$ ($2\\pi$ radians); a triangle's angles sum to $180^\\circ$."
      ],
      visual: { type: "sat-ref-card", data: {} }
    }
  },
  lessons: (unitId) => (LESSON_CHUNKS[unitId] ? LESSON_CHUNKS[unitId]!() : Promise.resolve({}))
});

export default course;
