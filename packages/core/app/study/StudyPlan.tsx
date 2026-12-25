/** The Study Plan card (SAT and ACT): test date, target score and the plan by week. Tutors see the same card. */
import { useState } from "preact/hooks";
import type { CourseModule, Role } from "@vdm/contracts";
import type { PlanItem, TestDatePlan } from "@vdm/math-kernel";
import { localDayKey } from "../../learn/progress.ts";
import { isSkillOpen } from "../../learn/skill-lock.ts";
import { daysUntil, planTarget, studyPlan, type StudyPlanData } from "../../learn/study-plan.ts";
import { RichText } from "../../render/RichMath.tsx";
import type { CourseSync } from "../../sync/client.ts";

const DAY = 86_400_000;
const shortId = (id: string) => id.replace(/^U(\d+)\.S(\d+)$/, "$1.$2");
const itemName = (it: PlanItem) => (it.kind === "unit-check" ? `Unit ${it.id.replace(/^U/, "")} Check` : shortId(it.id));
const list = (xs: ReadonlyArray<string | number>) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "Your SAT is in 56 days." */
export function countdown(testName: string, days: number, whose = "Your"): string {
  if (days < 0) return `${whose} ${testName} date has passed.`;
  return days === 0 ? `${whose} ${testName} is today.` : days === 1 ? `${whose} ${testName} is tomorrow.` : `${whose} ${testName} is in ${days} days.`;
}

function practiceTestText(plan: TestDatePlan): string {
  const weeks = plan.weeks.filter((w) => w.practiceTest).map((w) => w.week);
  const later = weeks.filter((w) => w > 1);
  const text = [...(weeks.includes(1) ? ["this week"] : []), ...(later.length ? [`week${later.length > 1 ? "s" : ""} ${list(later)}`] : [])];
  return text.join(", then ");
}

export function StudyPlanBody(props: { module: CourseModule; data: StudyPlanData; plan: TestDatePlan; now: number; onSkill?: (id: string) => void }) {
  const { module, data, plan } = props;
  const pacing = module.config.pacing!;
  const titles = new Map(module.config.units.flatMap((u) => u.skills.map((s) => [s.id, s.title] as const)));
  const [first, second] = plan.weeks;
  const tests = practiceTestText(plan);
  const cut = (reason: TestDatePlan["cuts"][number]["reason"]) => plan.cuts.filter((c) => c.reason === reason);
  const groups = [
    { label: "Not enough time", cuts: cut("no-time") },
    { label: `For a target of ${module.config.testDatePlan?.stretchTargetThreshold ?? module.config.targetScore?.stretchThreshold} or more`, cuts: cut("stretch") },
    { label: "Closed by your tutor", cuts: cut("held") }
  ].filter((g) => g.cuts.length > 0);
  if (!first) return <p style={{ margin: 0 }}>A short Warm-Up is enough today.</p>;
  const through = new Date(props.now + (first.days - 1) * DAY).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const nothing = !first.last && first.items.length === 0 && !first.practiceTest;

  return (
    <div class="stack-sm" data-testid="study-plan-body">
      <div class="stack-xs" data-testid="plan-this-week">
        <div>
          <strong>{plan.mode === "review" ? "Until your test" : "This week"}</strong>{" "}
          <span class="muted">
            ({plan.mode === "review" ? "" : `through ${through}, `}about {pacing.dailyTargetMinutes} minutes a day{first.days >= pacing.daysPerWeek ? `, ${pacing.daysPerWeek} days${plan.mode === "review" ? " a week" : ""}` : ""})
          </span>
        </div>
        {first.items.length > 0 || first.practiceTest ? (
          <ul class="stack-xs" style={{ margin: 0, paddingLeft: "1.2rem" }}>
            {first.items.map((it) => (
              <li key={it.kind + it.id} data-plan-item={it.id}>
                {/* The button keeps its own column, so it never breaks up a long title. */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
                  <span style={{ flex: "1 1 auto", minWidth: 0 }}>
                    <strong>{itemName(it)}</strong>
                    {it.kind === "skill" ? (
                      <>
                        {" "}
                        <RichText text={titles.get(it.id) ?? ""} />
                        {it.weak ? <em>: weak spot</em> : null}
                      </>
                    ) : null}
                  </span>
                  {it.kind === "skill" && props.onSkill && isSkillOpen(module.config, data.access, it.id) ? (
                    <button type="button" class="btn btn-secondary btn-sm" style={{ flex: "none" }} aria-label={`Open ${shortId(it.id)}`} onClick={() => props.onSkill!(it.id)}>
                      Open
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
            {first.practiceTest ? (
              <li>
                <strong>One full practice test</strong>
              </li>
            ) : null}
          </ul>
        ) : null}
        {first.last ? <span>No new skills. Warm-Ups and one short set a day.</span> : null}
        {plan.mode === "review" ? <span>{first.items.length > 0 ? "No other new skills." : "No new skills."} Warm-Ups and one short set a day.</span> : null}
        {nothing && plan.mode === "full" ? <span>Every planned skill is done. Keep up your Warm-Ups.</span> : null}
      </div>
      {plan.mode === "full" && second && !second.last && second.items.length > 0 ? (
        <div data-testid="plan-next-week">
          <strong>Next week:</strong> {second.items.map(itemName).join(", ")}
        </div>
      ) : null}
      {plan.mode === "full" ? (
        <div data-testid="plan-tests">
          {tests ? (
            <>
              <strong>Practice tests:</strong> {tests}.{" "}
            </>
          ) : null}
          <strong>Last week:</strong> no new skills. Warm-Ups and one short set a day.
        </div>
      ) : null}
      {groups.length > 0 ? (
        <details data-testid="plan-cuts">
          <summary>
            <strong>Won't fit before your test: {count(plan.cuts.length, "skill")}</strong> (show list)
          </summary>
          <div class="stack-xs">
            {groups.map((g) => (
              <div key={g.label}>
                <span class="muted">{g.label}:</span>
                <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                  {g.cuts.map((c) => (
                    <li key={c.skillId}>
                      {shortId(c.skillId)} <RichText text={titles.get(c.skillId) ?? ""} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}

/** Date and target fields, shared by the student's card and the tutor's page. A blank date removes the plan. */
export function GoalFields(props: {
  module: CourseModule;
  testDate: string | null;
  target: number;
  /** ACT students set the target in Study Setup, so there it is only shown. */
  targetElsewhere?: boolean;
  now: number;
  busy?: boolean;
  onSave: (goal: { testDate: string | null; targetScore: number }) => void;
  onCancel?: () => void;
}) {
  const { module, now } = props;
  const t = module.config.targetScore!;
  const [date, setDate] = useState(props.testDate ?? "");
  const [target, setTarget] = useState(String(props.target));
  const [error, setError] = useState("");
  const save = () => {
    const score = Number(target);
    if (date && daysUntil(date, now) < 0) return setError("Pick a date that has not passed.");
    if (date && daysUntil(date, now) > 730) return setError("Pick a date in the next two years.");
    if (target.trim() === "" || !Number.isInteger(score) || score < t.min || score > t.max || (score - t.min) % t.step !== 0)
      return setError(`Enter a target from ${t.min} to ${t.max}${t.step > 1 ? `, in steps of ${t.step}` : ""}.`);
    setError("");
    props.onSave({ testDate: date || null, targetScore: score });
  };
  return (
    <form
      class="stack-xs"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div class="row-wrap">
        <label class="row-wrap">
          <span>Test date</span>
          <input type="date" class="input-sm" min={localDayKey(now)} value={date} onInput={(e) => setDate((e.currentTarget as HTMLInputElement).value)} />
        </label>
        {props.targetElsewhere ? (
          <span>Target: {props.target}. Change it in Study Setup below.</span>
        ) : (
          <label class="row-wrap">
            <span>Target score</span>
            <input type="number" class="input-sm" style={{ width: "6rem" }} min={t.min} max={t.max} step={t.step} value={target} onInput={(e) => setTarget((e.currentTarget as HTMLInputElement).value)} />
          </label>
        )}
        <button type="submit" class="btn btn-primary btn-sm" disabled={props.busy}>
          Save
        </button>
        {props.onCancel ? (
          <button type="button" class="btn btn-ghost btn-sm" onClick={props.onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
      {error ? <div role="alert">{error}</div> : null}
    </form>
  );
}

export function StudyPlanCard(props: { module: CourseModule; data: StudyPlanData; sync: CourseSync; role: Role; placementDone: boolean; now: () => number; onSkill: (id: string) => void }) {
  const { module, data, sync } = props;
  const now = props.now();
  const testDate = data.boot.goals?.testDate ?? null;
  const target = planTarget(module.config, data)!;
  const [editing, setEditing] = useState(false);
  const days = testDate ? daysUntil(testDate, now) : null;
  const plan = props.placementDone ? studyPlan(module, data, now, props.role) : null;
  const name = module.studyPlan!.testName;
  const form = editing || days === null || days < 0;

  return (
    <div class="card stack-sm" data-testid="study-plan">
      <div class="row-between">
        <strong>Study Plan</strong>
        {form ? null : (
          <button type="button" class="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
            Change
          </button>
        )}
      </div>
      {days !== null ? (
        <p style={{ margin: 0 }}>
          <strong>
            {countdown(name, days)} {days >= 0 ? `Target: ${target}.` : "Enter your next date for a new plan."}
          </strong>
        </p>
      ) : (
        <p style={{ margin: 0 }}>Enter your {name} date to see what to study each week.</p>
      )}
      {form ? (
        <GoalFields
          key={`${testDate}|${target}`}
          module={module}
          testDate={days !== null && days >= 0 ? testDate : null}
          target={target}
          targetElsewhere={!!module.config.features?.attemptPlan}
          now={now}
          onSave={(g) => {
            sync.setGoals(g);
            void sync.syncNow();
            setEditing(false);
          }}
          {...(editing ? { onCancel: () => setEditing(false) } : {})}
        />
      ) : null}
      {days !== null && days >= 0 && !props.placementDone ? <p style={{ margin: 0 }}>Take the Placement Diagnostic first. Your plan is built from it.</p> : null}
      {plan ? <StudyPlanBody module={module} data={data} plan={plan} now={now} onSkill={props.onSkill} /> : null}
    </div>
  );
}
