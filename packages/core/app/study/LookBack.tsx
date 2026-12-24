/**
 * A look back at the lesson for an earlier skill, opened after three misses in a row or from the readiness results. The way back to the original
 * skill is at the top and again after the lesson. An open skill in this course saves progress as its lesson always does; a locked skill or one
 * in another course can be read, but it saves nothing and opens no unit.
 */
import { useEffect, useState } from "preact/hooks";
import type { CourseModule, Lesson } from "@vdm/contracts";
import { LessonView } from "../../lessons/LessonView.tsx";
import { linkName, type EarlierLink } from "../../learn/earlier.ts";
import { RichText } from "../../render/RichMath.tsx";
import type { CourseSync } from "../../sync/client.ts";
import { CustomVisualsContext } from "../../visuals/Visual.tsx";
import type { CourseData } from "../course-data.ts";
import { useServices } from "../services.tsx";
import { lessonRecorder } from "./lesson-recorder.ts";

export interface LookBackProps {
  module: CourseModule;
  sync: CourseSync;
  data: CourseData;
  link: EarlierLink;
  /** The skill the student was practicing; null from the readiness results. */
  fromSkillId: string | null;
  /** What the Back button returns to, such as `U5.S4 practice`. */
  backTo: string;
  onBack: () => void;
  onOwnLesson?: () => void;
  mathLoader?: () => Promise<boolean>;
  now?: () => number;
}

export function LookBack(props: LookBackProps) {
  const { link, data } = props;
  const { courses } = useServices();
  const [found, setFound] = useState<{ module: CourseModule; lesson: Lesson } | null>(null);
  const [failed, setFailed] = useState(false);

  // The link sits far down the practice screen: start the lesson, and the way back, at the top.
  useEffect(() => window.scrollTo?.(0, 0), []);
  useEffect(() => {
    let live = true;
    void (async () => {
      const module = link.courseId ? await courses.find((c) => c.id === link.courseId)!.load() : props.module;
      const unit = module.config.units.find((u) => u.skills.some((s) => s.id === link.skillId));
      const lesson = unit && (await module.lessons(unit.id))[link.skillId];
      if (!live) return;
      if (lesson) setFound({ module, lesson });
      else setFailed(true);
    })().catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  const unitId = data.skills.get(link.skillId)?.unitId;
  const saves = !link.courseId && !!data.access.find((a) => a.unitId === unitId)?.unlocked;
  const calc = data.state.preferences.calcPreference;

  const back = (
    <button type="button" class="btn btn-primary btn-sm" onClick={props.onBack}>
      ← Back to {props.backTo}
    </button>
  );

  return (
    <div class="stack-md" data-testid="look-back" data-saves={saves}>
      <div class="card stack-xs">
        <div>{back}</div>
        <span>
          Looking back at {linkName(link)}: <RichText text={link.title} />
        </span>
      </div>
      {saves ? null : <p class="muted">This is extra review. Your answers here are not saved, and they do not open any units.</p>}
      {failed ? (
        <div class="alert alert-warn stack-xs" role="alert">
          <span>This lesson could not load. It may not be saved on this device yet. Connect to the internet and try again{props.fromSkillId ? `, or use the ${props.fromSkillId} lesson` : ""}.</span>
          {props.fromSkillId ? (
            <div>
              <button type="button" class="btn btn-secondary btn-sm" onClick={props.onOwnLesson}>
                Review the {props.fromSkillId} lesson
              </button>
            </div>
          ) : null}
        </div>
      ) : !found ? (
        <div class="card muted">Loading lesson…</div>
      ) : (
        <CustomVisualsContext.Provider value={found.module.visuals ?? {}}>
          <div class="card">
            <LessonView
              lesson={found.lesson}
              courseId={found.module.config.id}
              engine={found.module.engine}
              {...(calc ? { calcPreference: calc } : {})}
              {...(found.module.microlabs ? { loadMicroLabs: (u: string) => found.module.microlabs!(u) } : {})}
              {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
              {...(saves ? lessonRecorder(found.module.config, props.sync, link.skillId, props.now ?? Date.now) : {})}
              onPractice={props.onBack}
              finishLabel={saves ? `Mark Lesson Complete & Return to ${props.backTo}` : `Return to ${props.backTo}`}
            />
          </div>
        </CustomVisualsContext.Provider>
      )}
      {found ? <div>{back}</div> : null}
    </div>
  );
}
