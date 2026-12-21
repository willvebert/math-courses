/**
 * v2 course registry: every entry lazy-imports its cartridge so each course is its own chunk.
 * Production lists no courses until Phase 3 ports them; mock cartridges are dev / test only.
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
        id: "prealgebra",
        title: "Prealgebra (v2 build)",
        category: "Development",
        subtitle: "Complete v2 cartridge: 10 units, 51 skills, 51 lessons, 24 Micro-Labs, 14 assessments, and 100% golden-seed parity.",
        status: "beta",
        devOnly: true,
        load: () => import("./prealgebra/index.ts").then((m) => m.default)
      },
      {
        id: "sat-math",
        title: "Digital SAT Math (v2 build)",
        category: "Development",
        subtitle: "In-progress v2 cartridge: all 56 generators, 18 assessments, visuals and 22 Micro-Labs; 56 lessons and 20 Hack Cards.",
        status: "beta",
        devOnly: true,
        load: () => import("./sat-math/index.ts").then((m) => m.default)
      },
      {
        id: "act-math",
        title: "Enhanced ACT Math (v2 build)",
        category: "Development",
        subtitle: "Complete v2 cartridge: 46 skills, 46 lessons, 21 Micro-Labs, 47-formula deck, 9 unit checks, 3 cumulative tests, 6 mocks and diagnostic.",
        status: "beta",
        devOnly: true,
        load: () => import("./act-math/index.ts").then((m) => m.default)
      }
    ]
  : [];

const ALL: CourseEntry[] = [...DEV_COURSES];

export function listCourses(opts: { dev: boolean }): CourseEntry[] {
  return ALL.filter((c) => opts.dev || !c.devOnly);
}
