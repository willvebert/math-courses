/**
 * Tutor-opened tests (midterm, finals). A tutor opens one for one student by saving an "unlocked" override whose
 * key is the assessment id, in the same table as unit locks. Each opening is good for one attempt: an attempt
 * recorded at or after the opening uses it up, and the tutor can open the test again.
 */
import type { AssessmentConfig, CourseConfig } from "@vdm/contracts";
import type { BootstrapCache } from "../sync/client.ts";

export interface TutorTestStatus {
  state: "closed" | "open" | "taken";
  /** When the current opening was made, while it is still unused. */
  openedAt: number | null;
}

export function tutorTests(config: CourseConfig): AssessmentConfig[] {
  return config.assessments.filter((a) => a.staffGated);
}

export function tutorTestStatus(assessmentId: string, boot: Pick<BootstrapCache, "unitOverrides" | "recentAttempts">): TutorTestStatus {
  const opening = boot.unitOverrides.find((o) => o.unitId === assessmentId && o.state === "unlocked");
  const attempts = boot.recentAttempts.filter((a) => a.assessmentId === assessmentId && a.mode === "standard");
  if (opening && !attempts.some((a) => a.createdAt >= opening.updatedAt)) return { state: "open", openedAt: opening.updatedAt };
  return { state: attempts.length > 0 ? "taken" : "closed", openedAt: null };
}
