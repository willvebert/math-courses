/** The skill's progress line, and the "what's next" button once it is done for today. */
import type { CourseConfig } from "@vdm/contracts";
import { RichText } from "../../render/RichMath.tsx";
import type { CourseData } from "../course-data.ts";
import { onLinkClick } from "../router.ts";
import { nextStep, progressText } from "./next-step.ts";

export interface NextHandlers {
  onSkill: (skillId: string, tab: "lesson" | "practice") => void;
  onRecovery: (unitId: string) => void;
  onToday: () => void;
}

export function SkillProgressLine(props: { data: CourseData; skillId: string; now: number; showRule?: boolean; wordProblem?: boolean }) {
  const p = props.data.state.skills[props.skillId];
  return (
    <div class="stack-xs" data-testid="skill-progress" data-stage={p?.stage ?? 0}>
      <span>{progressText(p, props.now)}</span>
      {props.showRule && (p?.stage ?? 0) < 2 ? (
        <span class="muted" style={{ fontSize: "0.85rem" }}>
          Answers after Hint 2, the Full Solution or Check (Guessing) don't count toward this.
          {props.wordProblem ? " Opening step 2 or 4 of the breakdown counts like Hint 2." : ""}
        </span>
      ) : null}
    </div>
  );
}

export function NextStepButton(props: { config: CourseConfig; data: CourseData; skillId: string; handlers: NextHandlers; primary?: boolean }) {
  const { config, data, handlers } = props;
  const next = nextStep(config, data.access, data.state, props.skillId);
  const cls = `btn ${props.primary ? "btn-primary" : "btn-secondary btn-sm"}`;
  if (next?.kind === "check") {
    return (
      <a class={cls} href={next.href} onClick={onLinkClick} data-testid="next-step">
        Next: {next.retake ? "Retake" : "Take"} the {next.unitId} Unit Check →
      </a>
    );
  }
  const go = () =>
    !next ? handlers.onToday() : next.kind === "recovery" ? handlers.onRecovery(next.unitId) : handlers.onSkill(next.skillId, next.lessonDone ? "practice" : "lesson");
  return (
    <button type="button" class={cls} onClick={go} data-testid="next-step">
      {!next ? (
        "Every open skill is done. Back to Today's Session"
      ) : next.kind === "recovery" ? (
        `Next: ${next.unitId} Recovery Checklist →`
      ) : (
        <span>
          Next: {next.skillId} <RichText text={next.title} /> →
        </span>
      )}
    </button>
  );
}
