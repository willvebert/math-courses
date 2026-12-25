/**
 * Post-Test Review (`/c/:course/review/:attemptId`): replays a saved attempt from `state.tests` (the
 * questions the student saw), walks items with Blind-Reveal, records the 1-tap error audit (local + `PATCH …/audit`),
 * shows pacing (accurate-but-slow items), and launches "Drill My Missed Skills" in the Study Desk.
 */
import { scoreText } from "../../exam/score-text.ts";
import { useMemo, useState } from "preact/hooks";
import type { CourseModule, ErrorAuditTag } from "@vdm/contracts";
import { humanizeTag } from "../../learn/progress.ts";
import { reviewQuestion } from "../../exam/questions.ts";
import { earlierScoringNote, pacingSummary, setAudit, testRecord, type TestRecord } from "../../exam/records.ts";
import { bandPace } from "../../exam/pace.ts";
import type { CourseSync } from "../../sync/client.ts";
import { useCourseData } from "../course-data.ts";
import { navigate, onLinkClick, routePath } from "../router.ts";
import { useSessionUser } from "../services.tsx";
import { ReviewItem } from "./ReviewItem.tsx";
import { ReviewScore } from "../exam/ReviewScore.tsx";
import { RichText } from "../../render/RichMath.tsx";
import { onTabListKeys } from "../../a11y/focus.ts";

type Filter = "all" | "missed" | "marked";

export function missedSkills(record: TestRecord): string[] {
  return [...new Set(record.items.filter((i) => !i.ok).map((i) => i.s))];
}

export function ReviewApp(props: { module: CourseModule; sync: CourseSync; attemptId: string; mathLoader?: () => Promise<boolean> }) {
  const { module, sync } = props;
  const config = module.config;
  const user = useSessionUser();
  const data = useCourseData(module, sync, user);
  const record = testRecord(data.state, props.attemptId);
  const back = (
    <a class="btn btn-secondary" href={routePath({ name: "study", courseId: config.id })} onClick={onLinkClick}>
      ← Back to Study Desk
    </a>
  );
  if (!record) {
    return (
      <div class="card stack-md exam-shell" data-testid="review-missing">
        <h2 style={{ margin: 0 }}>Review not found</h2>
        <p class="muted" style={{ margin: 0 }}>
          This attempt is not on this device yet. Use Sync Now in the top bar, or open the review on the device that took the test.
        </p>
        <div>{back}</div>
      </div>
    );
  }
  return <ReviewBody {...props} record={record} back={back} />;
}

function ReviewBody(props: { module: CourseModule; sync: CourseSync; record: TestRecord; back: preact.ComponentChildren; mathLoader?: () => Promise<boolean> }) {
  const { module, sync, record } = props;
  const config = module.config;
  const [filter, setFilter] = useState<Filter>(() => (record.items.some((i) => !i.ok) ? "missed" : "all"));
  const [pos, setPos] = useState(0);

  // The saved questions; attempts from before questions were saved rebuild from skill + seed.
  const questions = useMemo(() => record.items.map((_, k) => reviewQuestion(record, k, module.engine)), [record.id]);

  const visible = record.items.map((it, k) => ({ it, k })).filter(({ it }) => (filter === "missed" ? !it.ok : filter === "marked" ? it.fl : true));
  const at = Math.min(pos, Math.max(0, visible.length - 1));
  const cur = visible[at];
  const pacing = pacingSummary(record.items);
  const missed = missedSkills(record);
  const isMock = config.assessments.some((a) => a.id === record.assessmentId && a.type === "mock-exam");
  // The ACT's pace goals go by question number, so only its full mocks can use them.
  const radar = config.features?.attemptPlan && isMock ? bandPace(record.items, record.timeMult).filter((b) => b.items > 0) : [];
  const scoringNote = earlierScoringNote(record, module.scorer);
  const skillTitle = (id: string) => config.units.flatMap((u) => u.skills).find((s) => s.id === id)?.title ?? id;
  const label = (tag: string) => module.watchoutLabels?.[tag] ?? humanizeTag(tag);
  const audited = record.items.filter((i) => !i.ok && i.err).length;
  const maxMs = Math.max(1, ...record.items.map((i) => i.ms));

  function audit(k: number, err: ErrorAuditTag | "") {
    sync.update((s) => setAudit(s, record.id, k, err));
    sync.patchAudit(record.id, [{ index: k, err }]);
  }

  return (
    <div class="stack-md exam-shell" data-testid="review-app">
      <div class="card stack-sm">
        <div class="row-wrap">
          <span class="pill pill-indigo">Post-Test Review</span>
          <span class="pill pill-slate">Form {record.form}</span>
          {record.passed === true ? (
            <span class="pill pill-teal">{record.mode === "challenge" ? "Test-Out passed" : "Passed"}</span>
          ) : record.passed === false ? (
            <span class="pill pill-amber">{record.mode === "challenge" ? "Test-Out not passed" : "Not passed yet"}</span>
          ) : null}
        </div>
        <h2 style={{ margin: 0 }}>{record.title}</h2>
        <p style={{ margin: 0 }} data-testid="review-score">
          Score: {scoreText(record.score)} / {record.total} ({Math.round(record.pct * 100)}%){record.scaledScore !== null ? ` · Estimated scaled score ${record.scaledScore}` : ""}
        </p>
        <ReviewScore record={record} />
        {scoringNote ? (
          <p class="muted" style={{ margin: 0 }} data-testid="earlier-scoring-note">
            {scoringNote}
          </p>
        ) : null}
        <span class="muted">
          {new Date(record.createdAt).toLocaleDateString()} · {missed.length} missed skill{missed.length === 1 ? "" : "s"} · {audited} of {record.items.filter((i) => !i.ok).length} misses tagged
        </span>
        <div class="row-wrap">
          {missed.length > 0 ? (
            <button
              type="button"
              class="btn btn-primary"
              data-testid="drill-missed"
              onClick={() => navigate(`${routePath({ name: "study", courseId: config.id })}?missed=${encodeURIComponent(record.id)}`)}
            >
              Drill My Missed Skills
            </button>
          ) : null}
          {props.back}
        </div>
      </div>

      <div class="card stack-sm" data-testid="pacing">
        <strong>Pacing</strong>
        <span class="muted">
          Median {Math.round(pacing.medianMs / 1000)}s per question
          {pacing.avgCorrectMs !== null ? ` · correct ${Math.round(pacing.avgCorrectMs / 1000)}s on average` : ""}
          {pacing.avgMissedMs !== null ? ` · missed ${Math.round(pacing.avgMissedMs / 1000)}s on average` : ""}
        </span>
        {pacing.slowCorrect.length > 0 ? (
          <span>
            Accurate but slow: {pacing.slowCorrect.map((r) => `Q${record.indices[r.pos]! + 1}`).join(", ")}. These are worth a faster method.
          </span>
        ) : null}
        {radar.length > 0 ? (
          <table class="visual-table" data-testid="pace-radar">
            <caption>
              <strong>Pace Radar</strong>
            </caption>
            <thead>
              <tr>
                <th scope="col">Part of the test</th>
                <th scope="col">Your typical time</th>
                <th scope="col">Goal</th>
              </tr>
            </thead>
            <tbody>
              {radar.map((b) => (
                <tr key={b.band}>
                  <th scope="row">
                    Questions <span style={{ whiteSpace: "nowrap" }}>{b.from}–{b.to}</span>
                  </th>
                  <td>
                    {Math.round(b.medianSeconds!)} seconds
                    {b.medianSeconds! > b.budgetSeconds ? <div class="muted">over the goal</div> : null}
                  </td>
                  <td>{b.budgetSeconds} seconds</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        <div class="pacing-bars" aria-hidden="true">
          {record.items.map((it, k) => (
            <span key={k} class={`pacing-bar ${it.ok ? "ok" : "miss"}`} style={{ height: `${Math.max(6, Math.round((it.ms / maxMs) * 100))}%` }} title={`Q${record.indices[k]! + 1}: ${Math.round(it.ms / 1000)}s`} />
          ))}
        </div>
      </div>

      <div class="card stack-md">
        <div class="row-between">
          <div class="desk-nav-tabs" role="tablist" onKeyDown={onTabListKeys} aria-label="Which questions">
            {(["missed", "marked", "all"] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                class={`desk-tab${filter === f ? " active" : ""}`}
                onClick={() => {
                  setFilter(f);
                  setPos(0);
                }}
              >
                {f === "missed" ? "Missed" : f === "marked" ? "Marked" : "All"}
              </button>
            ))}
          </div>
          {cur ? (
            <span class="muted">
              {at + 1} / {visible.length}
            </span>
          ) : null}
        </div>
        {!cur ? (
          <p class="muted" style={{ margin: 0 }}>
            {filter === "missed" ? "No missed questions on this attempt." : filter === "marked" ? "You did not mark any questions." : "No questions."}
          </p>
        ) : (
          <>
            <div class="row-wrap">
              <strong>Question {record.indices[cur.k]! + 1}</strong>
              <span class="pill pill-slate">
                {cur.it.s} · <RichText text={skillTitle(cur.it.s)} />
              </span>
              {cur.it.fl ? <span class="pill pill-amber">Marked</span> : null}
            </div>
            {questions[cur.k]!.problem && !questions[cur.k]!.exact ? (
              <div class="alert alert-info" data-testid="review-inexact">
                This test was taken before the app saved each question, so this one may differ from the question you saw. Your answer and score are unchanged.
              </div>
            ) : null}
            {questions[cur.k]!.problem ? (
              <ReviewItem
                key={`${record.id}:${cur.k}`}
                problem={questions[cur.k]!.problem!}
                submitted={{ answer: record.frq[String(record.indices[cur.k])] ?? cur.it.a, ok: cur.it.ok, tag: cur.it.tag, credit: cur.it.cr ?? 0, ms: cur.it.ms, err: cur.it.err }}
                watchoutLabel={label}
                onAudit={(err) => audit(cur.k, err)}
                {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
              />
            ) : (
              <div class="alert alert-warn">This question could not be rebuilt on this version of the course.</div>
            )}
            <div class="row-between">
              <button type="button" class="btn btn-ghost" disabled={at <= 0} onClick={() => setPos(at - 1)}>
                ← Previous
              </button>
              <button type="button" class="btn btn-ghost" disabled={at >= visible.length - 1} onClick={() => setPos(at + 1)}>
                Next →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
