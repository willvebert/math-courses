/**
 * v2 course registry: every entry lazy-imports its cartridge so each course is its own chunk.
 * Production lists the live courses (Prealgebra); SAT and ACT stay dev-only until their release gates clear.
 * Mock cartridges are dev / test only.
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

const DEV_COURSES: CourseEntry[] = import.meta.env.DEV
  ? [
      {
        id: "mock-algebra",
        title: "Mock Algebra",
        category: "Development",
        subtitle: "Dev-only cartridge for Study, Drill and Exam checks.",
        status: "beta",
        devOnly: true,
        load: () => import("./mock-algebra/index.ts").then((m) => m.default)
      },
      {
        id: "mock-testprep",
        title: "Mock Test Prep",
        category: "Development",
        subtitle: "Dev-only test-prep cartridge: unit DAG, every item type, FRQ booklet and a Micro-Lab.",
        status: "beta",
        devOnly: true,
        load: () => import("./mock-testprep/index.ts").then((m) => m.default)
      },
      {
        id: "sat-math",
        title: "Digital SAT Math",
        category: "Development",
        subtitle: "Digital SAT Math: 56 skills, 56 lessons, 22 Micro-Labs, 20 Hack Cards and 18 assessments.",
        status: "beta",
        devOnly: true,
        load: () => import("./sat-math/index.ts").then((m) => m.default)
      },
      {
        id: "act-math",
        title: "Enhanced ACT Math",
        category: "Development",
        subtitle: "Enhanced ACT Math: 46 skills, 46 lessons, 21 Micro-Labs, a 47-formula deck, unit checks, cumulative tests, 6 mocks and a diagnostic.",
        status: "beta",
        devOnly: true,
        load: () => import("./act-math/index.ts").then((m) => m.default)
      }
    ]
  : [];

const LIVE_COURSES: CourseEntry[] = [
  {
    id: "prealgebra",
    title: "Prealgebra",
    category: "Core Math",
    subtitle: "10 units, 51 skills, 51 lessons, 24 Micro-Labs and 14 assessments.",
    status: "live",
    load: () => import("./prealgebra/index.ts").then((m) => m.default)
  }
];

const ALL: CourseEntry[] = [...LIVE_COURSES, ...DEV_COURSES];

export function listCourses(opts: { dev: boolean }): CourseEntry[] {
  return ALL.filter((c) => opts.dev || !c.devOnly);
}
