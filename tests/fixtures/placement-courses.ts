/** The SAT and ACT courses without their lesson screens, enough to build and score a placement test. */
import type { CourseModule } from "@vdm/contracts";
import { config as satConfig } from "../../courses/sat-math/config.ts";
import { engine as satEngine, scorer as satScorer } from "../../courses/sat-math/engine.ts";
import { config as actConfig } from "../../courses/act-math/config.ts";
import { engine as actEngine, scorer as actScorer } from "../../courses/act-math/engine.ts";

export const satCourse = { config: satConfig, engine: satEngine, scorer: satScorer } as unknown as CourseModule;
export const actCourse = { config: actConfig, engine: actEngine, scorer: actScorer } as unknown as CourseModule;
