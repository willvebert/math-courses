/** The scoring guide with a choice for each point. Students and tutors use the same one. Nothing is chosen in advance. */
import type { CriterionPoints, ExplanationCriterion } from "@vdm/contracts";
import { RichText } from "../../render/RichMath.tsx";

/** Undecided points are missing, so a guide counts as finished only when every point has been decided. */
export const allDecided = (criteria: readonly ExplanationCriterion[], points: CriterionPoints): boolean => criteria.every((c) => points[c.id] !== undefined);

export function PointPicker(props: { criteria: readonly ExplanationCriterion[]; points: CriterionPoints; onPick: (criterionId: string, value: number) => void }) {
  const { criteria, points } = props;
  return (
    <div class="point-picker">
      {criteria.map((c) => (
        <div key={c.id} class="point-row" data-point={c.id}>
          <div>
            <strong>{c.label}</strong>{" "}
            <span class="muted">
              ({c.maxPoints} point{c.maxPoints === 1 ? "" : "s"})
            </span>
            <div class="muted">
              <RichText text={c.evidence} />
            </div>
          </div>
          <div class="point-choices" role="group" aria-label={`${c.label} points`}>
            {Array.from({ length: c.maxPoints + 1 }, (_, i) => c.maxPoints - i).map((n) => {
              const on = points[c.id] === n;
              return (
                <button key={n} type="button" class={`btn btn-sm${on ? " btn-primary" : ""}`} aria-pressed={on} data-value={n} onClick={() => props.onPick(c.id, n)}>
                  {on ? "✓ " : ""}
                  {c.maxPoints === 1 ? (n === 1 ? "Earned" : "Not yet") : n}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
