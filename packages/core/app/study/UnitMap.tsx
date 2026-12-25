/**
 * Sidebar unit map: units in order with their `resolveUnitAccess()` state, skills with mastery dots, and the
 * gate actions — Unit Check / retake on a fresh form, Recovery Checklist, and the one-attempt 90% Test-Out.
 */
import type { CourseConfig, MasteryStage, SyncStateV2, UnitAccess } from "@vdm/contracts";
import { stageLabel } from "@vdm/math-kernel";
import { onLinkClick } from "../router.ts";
import { RichText } from "../../render/RichMath.tsx";
import { examHref, gateHref } from "./next-step.ts";
import { lockedSkills } from "../../learn/skill-lock.ts";
import { unitList } from "../exam/ReviewScore.tsx";

export interface UnitMapProps {
  config: CourseConfig;
  state: SyncStateV2;
  access: readonly UnitAccess[];
  activeSkillId: string;
  currentUnit: string;
  onSelectSkill: (skillId: string, unitId: string) => void;
  onRecovery: (unitId: string) => void;
}

const REASON_TEXT: Record<UnitAccess["reason"], string> = {
  staff: "Open (staff view)",
  "override-unlocked": "Opened by your tutor",
  "override-locked": "Locked by your tutor",
  "entry-unit": "Open",
  "prereqs-passed": "Open",
  "test-out-passed": "Opened by Test-Out",
  "placement-opened": "Opened by placement",
  "prereqs-pending": "Locked",
  advisory: "Open, but finish the earlier check first if you can"
};

export function UnitMap(props: UnitMapProps) {
  const { config, access } = props;
  const byUnit = new Map(access.map((a) => [a.unitId, a]));
  const held = lockedSkills(config, access);
  const assessments = new Set(config.assessments.map((a) => a.id));

  return (
    <nav aria-label="Units and skills" data-testid="unit-map">
      {config.units.map((u) => {
        const a = byUnit.get(u.id);
        const gateId = u.gateAssessmentId ?? u.id;
        const hasGate = assessments.has(gateId);
        const locked = !a?.unlocked;
        const recovery = props.state.recovery[u.id];
        const open = u.id === props.currentUnit || u.skills.some((s) => s.id === props.activeSkillId);
        return (
          <details key={u.id} class="unit-accordion" open={open} data-unit={u.id} data-locked={locked ? "true" : "false"}>
            <summary>
              {locked ? "🔒 " : ""}
              {u.id}: {u.title}
            </summary>
            <div class="stack-xs" style={{ padding: "0.35rem 0.25rem" }}>
              <div class="row-wrap">
                <span class={`pill ${locked ? "pill-slate" : "pill-teal"}`}>{a ? REASON_TEXT[a.reason] : "Locked"}</span>
                {a?.gate.passed ? <span class="pill pill-indigo">Unit Check passed</span> : null}
                {a?.gate.bestPct !== null && a?.gate.bestPct !== undefined && !a.gate.passed ? (
                  <span class="pill pill-amber">Best {Math.round(a.gate.bestPct * 100)}%</span>
                ) : null}
              </div>
              {locked && a && a.blockedBy.length > 0 ? (
                <span class="muted" style={{ fontSize: "0.85rem" }}>
                  Pass {a.blockedBy.join(", ")} to open this unit.
                </span>
              ) : null}
              {locked && a?.testOut.available && hasGate ? (
                <a class="btn btn-secondary btn-sm" href={examHref(config.id, gateId, { mode: "challenge" })} onClick={onLinkClick} data-testid={`test-out-${u.id}`}>
                  Test Out (one attempt, {Math.round(config.unitGating.challengePassPct * 100)}%)
                </a>
              ) : null}
              {locked && a?.testOut.disabledByOverride ? <span class="muted">Test-Out is off for this unit.</span> : null}
              {!locked && a?.gate.recoveryRequired ? (
                <button type="button" class="btn btn-amber btn-sm" onClick={() => props.onRecovery(u.id)} data-testid={`recovery-${u.id}`}>
                  Recovery Checklist
                  {recovery ? ` (${recovery.items.reduce((s, it) => s + it.completedReps, 0)}/${recovery.items.reduce((s, it) => s + it.requiredReps, 0)})` : ""}
                </button>
              ) : null}
              {!locked && hasGate && !a?.gate.passed && a?.gate.retakeAvailable ? (
                <a
                  class="btn btn-ghost btn-sm"
                  href={gateHref(config.id, gateId, a, props.state, u.id)}
                  onClick={onLinkClick}
                  data-testid={`gate-${u.id}`}
                >
                  {a.gate.attempts > 0 ? "Retake Unit Check (fresh form)" : "Take Unit Check"}
                </a>
              ) : null}
            </div>
            {u.skills.map((s) => {
              const stage = (props.state.skills[s.id]?.stage ?? 0) as MasteryStage;
              const unitsLeft = locked ? undefined : held.get(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  class={`skill-nav-item${s.id === props.activeSkillId ? " active" : ""}`}
                  disabled={locked || !!unitsLeft}
                  aria-current={s.id === props.activeSkillId ? "true" : undefined}
                  onClick={() => props.onSelectSkill(s.id, u.id)}
                  data-skill={s.id}
                >
                  <span>
                    {unitsLeft ? "🔒 " : ""}
                    {s.id} <RichText text={s.title} />
                    {unitsLeft ? <span class="muted" style={{ display: "block", fontSize: "0.85rem" }}>Opens after you pass {unitList(unitsLeft)}</span> : null}
                  </span>
                  <span class={`status-dot s${stage}`} title={stageLabel(stage)} aria-label={stageLabel(stage)} />
                </button>
              );
            })}
          </details>
        );
      })}
    </nav>
  );
}
