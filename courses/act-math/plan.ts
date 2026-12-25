/** What the study plan by test date needs to know about each ACT skill. */
import type { CourseStudyPlan } from "@vdm/contracts";
import { ACT_SKILLS } from "./curriculum.ts";

/** Strategy skills (U0) have no per-form frequency but come first in every plan, so they carry a small floor weight. */
const META_SHARE = 0.03;

export const ACT_STUDY_PLAN: CourseStudyPlan = {
  testName: "ACT",
  skills: Object.fromEntries(
    ACT_SKILLS.map((s) => [
      s.id,
      {
        share: s.perForm > 0 ? s.perForm / 41 : META_SHARE,
        // Core and Meta skills are core; Support and Watch are the stretch set for a higher target.
        tier: s.tier === "Support" || s.tier === "Watch" ? "stretch" : "core",
        lesson: s.lesson === "Full" ? "full" : "lean",
        microLab: s.lab !== null
      }
    ])
  )
};
