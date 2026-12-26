/**
 * v2 course registry: every entry lazy-imports its cartridge so each course is its own chunk.
 * Production lists every live course (Prealgebra, SAT, ACT); a `devOnly` entry is dropped from production builds.
 */
import type { CourseModule } from "@vdm/contracts";

export interface CourseEntry {
  id: string;
  title: string;
  category: string;
  subtitle: string;
  status: "live" | "beta" | "coming-soon";
  /** Development-only entries are dropped from production builds. */
  devOnly?: boolean;
  load(): Promise<CourseModule>;
}

/** Empty in production builds, so an unfinished course is never shipped, not even as a hidden file. */
const DEV_COURSES: CourseEntry[] = import.meta.env.DEV ? [
  {
    id: "geometry",
    title: "Geometry",
    category: "Core Math",
    subtitle: "In development: Unit 3 only (5 skills, 5 lessons, 1 Micro-Lab and 1 assessment).",
    status: "beta",
    devOnly: true,
    load: () => import("./geometry/index.ts").then((m) => m.default)
  },
  {
    id: "algebra2",
    title: "Algebra 2",
    category: "Core Math",
    subtitle: "In development: Unit 5 pilot only (6 skills, 6 lessons, 1 Micro-Lab and 1 assessment).",
    status: "beta",
    devOnly: true,
    load: () => import("./algebra2/index.ts").then((m) => m.default)
  }
] : [];

const LIVE_COURSES: CourseEntry[] = [
  {
    id: "prealgebra",
    title: "Prealgebra",
    category: "Core Math",
    subtitle: "10 units, 51 skills, 51 lessons, 24 Micro-Labs and 14 assessments.",
    status: "live",
    load: () => import("./prealgebra/index.ts").then((m) => m.default)
  },
  {
    id: "algebra1",
    title: "Algebra 1",
    category: "Core Math",
    subtitle: "9 units, 52 skills, 52 lessons, 14 Micro-Labs and 14 assessments.",
    status: "live",
    load: () => import("./algebra1/index.ts").then((m) => m.default)
  },
  {
    id: "sat-math",
    title: "Digital SAT Math",
    category: "Test Prep",
    subtitle: "Digital SAT Math: 56 skills, 56 lessons, 22 Micro-Labs, 20 Hack Cards and 17 assessments.",
    status: "live",
    load: () => import("./sat-math/index.ts").then((m) => m.default)
  },
  {
    id: "act-math",
    title: "Enhanced ACT Math",
    category: "Test Prep",
    subtitle: "Enhanced ACT Math: 46 skills, 46 lessons, 21 Micro-Labs, a 47-formula deck, unit checks, cumulative tests, 6 mocks and a diagnostic.",
    status: "live",
    load: () => import("./act-math/index.ts").then((m) => m.default)
  }
];

const ALL: CourseEntry[] = [...LIVE_COURSES, ...DEV_COURSES];

export function listCourses(opts: { dev: boolean }): CourseEntry[] {
  return ALL.filter((c) => opts.dev || !c.devOnly);
}
