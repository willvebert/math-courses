/** What the study plan by test date needs to know about each SAT skill. */
import type { CourseStudyPlan } from "@vdm/contracts";
import { config, DOMAIN_SHARE } from "./config.ts";

const skills = config.units.flatMap((u) => u.skills);
const area = (s: { domain?: string }) => (s.domain ?? "ALG") as keyof typeof DOMAIN_SHARE;

export const SAT_STUDY_PLAN: CourseStudyPlan = {
  testName: "SAT",
  skills: Object.fromEntries(
    skills.map((s) => [
      s.id,
      {
        share: DOMAIN_SHARE[area(s)] / skills.filter((x) => area(x) === area(s)).length,
        tier: s.tier ?? "core",
        // Full lessons for the skills that carry a Micro-Lab or word scaffold; Lean for the rest (`03` §1).
        lesson: s.microLabId || s.hasWordScaffold || s.hasFadedSteps ? "full" : "lean",
        microLab: !!s.microLabId
      }
    ])
  )
};
