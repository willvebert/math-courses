/**
 * "Explain it": one written question after a unit check (`docs/v2/written-explanations-addition.md`).
 * - Kept apart from the check. Skipping it, or scoring 0, changes nothing about passing, mastery or unit locks.
 * - The scoring guide and sample are not on the page until an answer is submitted.
 * - The app never marks a reason right or wrong: a tutor scores it. The student may score it first, but never has to.
 * - Student and tutor writing is shown as plain text only.
 */
import { useEffect, useState } from "preact/hooks";
import { MAX_EXPLANATION_CHARS, sumPoints, type CourseModule, type CriterionPoints, type ExplanationMode, type WrittenExplanation, type WrittenExplanationRecord } from "@vdm/contracts";
import { pickSampleVersion, pickStudentVersion, revisionStatus } from "../../learn/explanations.ts";
import { RichText } from "../../render/RichMath.tsx";
import type { CourseSync } from "../../sync/client.ts";
import { PointPicker, allDecided } from "./PointPicker.tsx";

const day = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** This course's answers, kept current. Asks the server for new tutor scores when a page that shows them opens. */
function useAnswers(sync: CourseSync): WrittenExplanationRecord[] {
  const [rows, setRows] = useState(() => sync.explanations());
  useEffect(() => {
    const reread = () => setRows(sync.explanations());
    const stopChange = sync.onChange(reread);
    // A finished sync, such as pressing Sync, also looks for a new tutor score.
    const stopStatus = sync.onStatus((status) => {
      if (status === "synced") void sync.refreshExplanations(true);
    });
    reread();
    void sync.refreshExplanations();
    return () => {
      stopChange();
      stopStatus();
    };
  }, [sync]);
  return rows;
}

function useQuestion(module: CourseModule, unitId: string): WrittenExplanation | null {
  const [family, setFamily] = useState<WrittenExplanation | null>(null);
  useEffect(() => {
    let live = true;
    setFamily(null);
    void module
      .writtenExplanations?.(unitId)
      .then((list) => live && setFamily(list[0] ?? null))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [module, unitId]);
  return family;
}

function statusText(tries: readonly WrittenExplanationRecord[]): string {
  const last = tries[tries.length - 1];
  if (!last) return "Not started";
  if (last.tutorScore !== null) return `Tutor score: ${last.tutorScore} of ${last.maxPoints}${revisionStatus(tries) === "open" ? " · you can revise once" : ""}`;
  const what = last.tryNo === 2 ? "Revision submitted" : "Submitted";
  return `${what} · waiting for a tutor`;
}

/** The Study Desk's list: one line for each unit whose check has been tried, so a skipped question is easy to find. */
export function ExplainItList(props: { module: CourseModule; sync: CourseSync; triedUnits: readonly string[]; userId: string | null }) {
  const { module, sync } = props;
  const rows = useAnswers(sync);
  const [withQuestion, setWithQuestion] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const answered = new Set(rows.map((r) => r.unitId));
  const wanted = module.config.units.filter((u) => props.triedUnits.includes(u.id) || answered.has(u.id)).map((u) => u.id);
  const key = wanted.join();
  useEffect(() => {
    let live = true;
    void Promise.all(wanted.map(async (id) => ((await module.writtenExplanations?.(id).catch(() => []))?.length ? [id] : []))).then((ids) => live && setWithQuestion(ids.flat()));
    return () => {
      live = false;
    };
  }, [module, key]);
  if (withQuestion.length === 0) return null;
  return (
    <div class="card stack-sm" data-testid="explain-list">
      <strong>Explain It</strong>
      <span class="muted">One short written question for each unit. It does not affect passing or what opens next.</span>
      {withQuestion.map((id) => {
        const unit = module.config.units.find((u) => u.id === id)!;
        return (
          <div key={id} class="stack-sm">
            <div class="row-between">
              <span>
                Unit {unit.number}: {unit.title}
                <br />
                <span class="muted">{statusText(rows.filter((r) => r.unitId === id).sort((a, b) => a.tryNo - b.tryNo))}</span>
              </span>
              <button type="button" class="btn btn-secondary btn-sm" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)} data-testid={`explain-open-${id}`}>
                {open === id ? "Close" : "Open"}
                <span class="sr-only"> Unit {unit.number}</span>
              </button>
            </div>
            {open === id ? <ExplainItCard module={module} sync={sync} unitId={id} userId={props.userId} /> : null}
          </div>
        );
      })}
    </div>
  );
}

export function ExplainItCard(props: { module: CourseModule; sync: CourseSync; unitId: string; userId: string | null; skippable?: boolean }) {
  const { module, sync, unitId, userId } = props;
  const family = useQuestion(module, unitId);
  const tries = useAnswers(sync)
    .filter((r) => r.unitId === unitId)
    .sort((a, b) => a.tryNo - b.tryNo);
  const [skipped, setSkipped] = useState(false);
  if (!family) return null;

  const unit = module.config.units.find((u) => u.id === unitId);
  const version = pickStudentVersion(family, userId ?? "guest", tries[0]?.versionId);
  const revision = revisionStatus(tries);
  const last = tries[tries.length - 1];
  const submit = (tryNo: 1 | 2) => (mode: ExplanationMode, responseText: string) => {
    sync.submitExplanation({ unitId, explanationId: family.id, versionId: version.id, tryNo, mode, responseText, maxPoints: family.maxPoints });
    void sync.syncNow();
  };

  if (skipped) {
    return (
      <p class="card muted" role="status" data-testid="explain-skipped">
        Skipped for now. You can find “Explain It” on Today's Session.
      </p>
    );
  }
  return (
    <section class="card stack-md" data-testid="explain-it-card" data-unit={unitId} aria-label={`Explain it: Unit ${unit?.number ?? unitId}`}>
      <div class="stack-xs">
        <div class="row-wrap">
          <span class="pill pill-indigo">Explain it</span>
          <span class="pill pill-slate">{family.maxPoints} points · does not affect passing</span>
        </div>
        <h3 style={{ margin: 0 }}>
          Unit {unit?.number}: {family.title}
        </h3>
      </div>
      <div class="card-subtle stack-xs" data-testid="explain-prompt" data-version={version.id}>
        <RichText as="p" text={version.prompt} />
        <span class="muted">Clear thinking earns the points, not spelling, grammar or length.</span>
      </div>

      {tries.map((r) => (
        <SavedAnswer key={r.id} row={r} family={family} sync={sync} signedIn={!!userId} />
      ))}

      {last ? <Sample family={family} version={pickSampleVersion(family, version, revision !== "closed")} own={version.id} /> : null}

      {!last ? (
        <AnswerForm
          slot={`${unitId}:1`}
          unitNumber={unit?.number ?? 0}
          sync={sync}
          button="Submit and See the Scoring Guide"
          note="The scoring guide opens after you submit. You cannot change this answer afterward. If a tutor marks a point as missed, you can revise it once."
          onSubmit={submit(1)}
          {...(props.skippable ? { onSkip: () => setSkipped(true) } : {})}
        />
      ) : revision === "open" ? (
        <div class="stack-sm" data-testid="explain-revision">
          <h4 style={{ margin: 0 }}>Revise Once (Optional)</h4>
          <AnswerForm slot={`${unitId}:2`} unitNumber={unit?.number ?? 0} start={last.responseText} sync={sync} button="Submit My Revision" note="Your first score stays on record." onSubmit={submit(2)} />
        </div>
      ) : null}
    </section>
  );
}

function AnswerForm(props: {
  slot: string;
  unitNumber: number;
  start?: string;
  sync: CourseSync;
  button: string;
  note: string;
  onSubmit: (mode: ExplanationMode, text: string) => void;
  onSkip?: () => void;
}) {
  const [mode, setMode] = useState<ExplanationMode>("typed");
  const [text, setText] = useState(() => props.sync.explanationDraft(props.slot) || (props.start ?? ""));
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const unchanged = !!props.start && text.trim() === props.start.trim();
  const submit = (e: Event) => {
    e.preventDefault();
    if (mode === "typed" && !text.trim()) return setError("Write your answer first, or choose “Write on Paper.”");
    if (mode === "typed" && unchanged) return setError("Change your answer first. You have one revision.");
    if (mode === "paper" && !finished) return setError("Finish your answer on paper, then check the box.");
    props.sync.saveExplanationDraft(props.slot, "");
    props.onSubmit(mode, mode === "typed" ? text.trim() : "");
  };
  return (
    <form class="stack-sm" onSubmit={submit} data-testid="explain-form">
      <div class="row-wrap" role="group" aria-label="How to answer">
        {(["typed", "paper"] as const).map((m) => (
          <button
            key={m}
            type="button"
            class={`btn btn-sm ${mode === m ? "btn-primary" : "btn-secondary"}`}
            aria-pressed={mode === m}
            data-testid={`explain-mode-${m}`}
            onClick={() => {
              setMode(m);
              setError("");
            }}
          >
            {m === "typed" ? "Type My Answer" : "Write on Paper"}
          </button>
        ))}
      </div>
      {mode === "typed" ? (
        <label class="field">
          <span class="field-label">Your answer</span>
          <textarea
            class="explain-text"
            rows={5}
            maxLength={MAX_EXPLANATION_CHARS}
            value={text}
            data-testid="explain-textarea"
            onInput={(e) => {
              const v = (e.currentTarget as HTMLTextAreaElement).value;
              setText(v);
              props.sync.saveExplanationDraft(props.slot, v);
            }}
          />
        </label>
      ) : (
        <>
          <p style={{ margin: 0 }}>Write your answer on paper. Put your name and “Unit {props.unitNumber}” on it, and keep it for your tutor.</p>
          <label class="checkbox-row">
            <input type="checkbox" checked={finished} onChange={(e) => setFinished((e.currentTarget as HTMLInputElement).checked)} data-testid="explain-paper-done" />
            <span>I finished my answer on paper.</span>
          </label>
        </>
      )}
      {error ? (
        <div class="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}
      <div class="row-wrap">
        <button type="submit" class="btn btn-primary" data-testid="explain-submit">
          {props.button}
        </button>
        {props.onSkip ? (
          <button type="button" class="btn btn-ghost" onClick={props.onSkip} data-testid="explain-skip">
            Skip for Now
          </button>
        ) : null}
      </div>
      <span class="muted">{props.note}</span>
    </form>
  );
}

/** One submitted answer: the tutor's score once there is one, otherwise the scoring guide for the student to use. */
function SavedAnswer(props: { row: WrittenExplanationRecord; family: WrittenExplanation; sync: CourseSync; signedIn: boolean }) {
  const { row, family, sync } = props;
  const [points, setPoints] = useState<CriterionPoints>(row.studentPoints ?? {});
  const [editing, setEditing] = useState(row.studentScore === null);
  const scored = row.tutorScore !== null;
  const save = () => {
    sync.selfScoreExplanation(row.id, points);
    setEditing(false);
    void sync.syncNow();
  };
  return (
    <div class="stack-sm" data-testid={`explain-answer-${row.tryNo}`}>
      <div class="card-subtle stack-xs">
        <strong>{row.tryNo === 2 ? "Your revision" : "Your answer"}</strong>
        {row.mode === "paper" ? <span class="muted">Written on paper. Keep it for your tutor.</span> : <p class="explain-written">{row.responseText}</p>}
      </div>
      {scored ? (
        <div class="alert alert-info stack-xs" data-testid={`explain-tutor-${row.tryNo}`}>
          <strong>
            Tutor score: {row.tutorScore} of {row.maxPoints}
          </strong>
          {row.tutorPoints ? (
            <span>
              {family.criteria.map((c) => `${c.label}: ${c.maxPoints === 1 ? (row.tutorPoints?.[c.id] ? "✓ earned" : "✗ not yet") : `${row.tutorPoints?.[c.id] ?? 0} of ${c.maxPoints}`}`).join(" · ")}
            </span>
          ) : null}
          {row.tutorComment ? <p class="explain-written">{row.tutorComment}</p> : null}
          <span class="muted">
            Scored {day(row.tutorScoredAt!)}
            {row.studentScore !== null ? ` · You scored yourself ${row.studentScore} of ${row.maxPoints}` : ""}
          </span>
        </div>
      ) : (
        <div class="stack-sm" data-testid="explain-guide">
          <h4 style={{ margin: 0 }}>Score Your Own Answer (Optional)</h4>
          {row.studentScore === null ? (
            <span class="muted" role="status">
              {props.signedIn ? "You are done. A tutor will score this answer either way." : "Sign in to have a tutor score your answers."}
              {sync.explanationPending(row.id) ? " Saved on this device; it has not been sent yet." : ""}
            </span>
          ) : null}
          {editing ? (
            <>
              <PointPicker criteria={family.criteria} points={points} onPick={(id, n) => setPoints((p) => ({ ...p, [id]: n }))} />
              <div>
                <button type="button" class="btn btn-primary" disabled={!allDecided(family.criteria, points)} onClick={save} data-testid="explain-save-self">
                  {allDecided(family.criteria, points) ? `Save My Score: ${sumPoints(points)} of ${family.maxPoints}` : "Choose for Each Point"}
                </button>
              </div>
            </>
          ) : (
            <div class="row-between" role="status">
              <span>
                You scored yourself {row.studentScore} of {row.maxPoints}. {props.signedIn ? "Next, a tutor scores it. You can keep working." : "Sign in to have a tutor score your answers."}
                {sync.explanationPending(row.id) ? " Saved on this device; it has not been sent yet." : ""}
              </span>
              <button type="button" class="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
                Change
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Sample(props: { family: WrittenExplanation; version: WrittenExplanation["versions"][number]; own: string }) {
  const { version: v } = props;
  const differs = v.id !== props.own;
  return (
    <div class="card-subtle stack-xs" data-testid="explain-sample" data-version={v.id}>
      <strong>Full-credit sample{differs ? " (different numbers)" : ""}</strong>
      {differs ? <RichText as="p" text={v.prompt} /> : null}
      <RichText as="p" text={v.fullCreditSample} />
      <details>
        <summary>See an answer that misses a point</summary>
        <RichText as="p" text={v.nearMissSample} />
        <span class="muted">
          <RichText text={v.nearMissNote} />
        </span>
      </details>
    </div>
  );
}
