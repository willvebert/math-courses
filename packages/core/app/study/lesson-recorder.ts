/** Saves what a student does inside a lesson: its Quick Check answers and its completion. */
import type { CourseConfig } from "@vdm/contracts";
import type { LessonViewProps } from "../../lessons/LessonView.tsx";
import { applyRep, markLessonDone } from "../../learn/progress.ts";
import type { CourseSync } from "../../sync/client.ts";

export function lessonRecorder(config: CourseConfig, sync: CourseSync, skillId: string, now: () => number): Required<Pick<LessonViewProps, "onRep" | "onComplete">> {
  return {
    onRep: (o) => {
      if (o.result.status === "invalid" || o.result.status === "needs_format") return;
      let delta: ReturnType<typeof applyRep>["conceptDelta"] = null;
      sync.update((s) => {
        const r = applyRep(s, config, { skillId: o.problem.skillId, status: o.result.status, assisted: o.assisted, context: "lesson_check", proof: !!o.problem.proof, now: now(), misconceptionTag: o.result.misconceptionTag ?? null });
        delta = r.conceptDelta;
        return r.state;
      });
      if (delta) sync.recordConceptDelta(delta);
    },
    onComplete: () => {
      const already = !!sync.state().skills[skillId]?.lessonDone;
      sync.update((s) => markLessonDone(s, skillId, now()));
      if (!already) sync.enqueueEvent({ eventType: "Lesson", device: "Desktop", subSkill: skillId, reps: 1 });
    }
  };
}
