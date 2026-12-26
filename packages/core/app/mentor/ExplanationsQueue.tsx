/**
 * Tutor scoring for "Explain it" answers (`/mentor` → Explanations, and each student's Checks tab).
 * Waiting answers come oldest first. Points start undecided, and the student's own score shows only after the tutor
 * saves one, so it cannot sway the score. A paper answer cannot be scored until it is marked as seen.
 */
import { useEffect, useRef, useState } from "preact/hooks";
import { sumPoints, type CourseModule, type CriterionPoints, type StaffWrittenExplanation, type WrittenExplanation } from "@vdm/contracts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import { onTabListKeys, useKeepPlace } from "../../a11y/focus.ts";
import { RichText } from "../../render/RichMath.tsx";
import { PointPicker, allDecided } from "../study/PointPicker.tsx";
import { errorText, safeCall, type StaffApi } from "./staff-api.ts";

const day = (ms: number | null) => (ms ? new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");
/** The server's page size (`staffWaiting`, `staffScored`). */
const PAGE = 100;
type Status = "pending" | "scored";

export function ExplanationsQueue(props: { api: StaffApi; courses: readonly CourseEntry[] }) {
  const { api, courses } = props;
  const [status, setStatus] = useState<Status>("pending");
  const [course, setCourse] = useState("");
  const [items, setItems] = useState<StaffWrittenExplanation[] | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const root = useRef<HTMLElement>(null);
  const asked = useRef(0);
  useKeepPlace(root, [items]);

  const load = async () => {
    const mine = ++asked.current;
    const res = await safeCall(api.explanations({ status, ...(course ? { course } : {}) }));
    if (mine !== asked.current) return;
    if (res.ok && res.data) {
      setItems(res.data.explanations);
      setError("");
    } else setError(errorText(res, "Could not load written explanations."));
  };
  useEffect(() => {
    setItems(null);
    setSaved("");
    void load();
  }, [status, course]);

  return (
    <section ref={root} class="card stack-md" data-testid="tutor-explanations">
      <div class="row-between">
        <div class="desk-nav-tabs" role="tablist" onKeyDown={onTabListKeys} aria-label="Explanation status">
          {(["pending", "scored"] as const).map((s) => (
            <button key={s} type="button" role="tab" aria-selected={status === s} class={`desk-nav-tab${status === s ? " active" : ""}`} onClick={() => setStatus(s)}>
              {s === "pending" ? "Needs Scoring" : "Scored"}
            </button>
          ))}
        </div>
        <div class="row-wrap">
          <select value={course} onChange={(e) => setCourse((e.currentTarget as HTMLSelectElement).value)} aria-label="Course" style={{ width: "auto" }}>
            <option value="">All courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button type="button" class="btn btn-secondary btn-sm" onClick={() => void load()}>
            Refresh
          </button>
        </div>
      </div>
      <p class="muted" style={{ margin: 0 }}>
        {status === "pending" ? "Oldest first. The student's own score shows after you save yours." : "Newest first. You can correct a score."}
        {items && items.length >= PAGE ? ` Showing the first ${PAGE}.` : ""}
      </p>
      {saved ? (
        <p class="usage-status" role="status">
          {saved}
        </p>
      ) : null}
      {error ? (
        <p class="usage-status error" role="alert">
          {error}
        </p>
      ) : null}
      {items === null && !error ? <p class="muted">Loading…</p> : null}
      {items?.length === 0 ? <p class="muted">{status === "pending" ? "No answers are waiting for a score." : "No scored answers yet."}</p> : null}
      <ScoreCards
        api={api}
        courses={courses}
        items={items ?? []}
        onSaved={(next) => {
          setSaved(`Saved ${next.studentName}: ${next.tutorScore} of ${next.maxPoints}. ${next.studentScore === null ? "The student has not scored it." : `The student scored it ${next.studentScore} of ${next.maxPoints}.`}`);
          setItems((list) => (list ?? []).flatMap((x) => (x.id !== next.id ? [x] : status === "pending" ? [] : [next])));
        }}
      />
    </section>
  );
}

/** One student's answers in one course, for the Checks tab. It has its own request, so a failure here leaves the page whole. */
export function StudentExplanations(props: { api: StaffApi; courses: readonly CourseEntry[]; studentId: string; courseId: string }) {
  const [items, setItems] = useState<StaffWrittenExplanation[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    void safeCall(props.api.explanations({ student: props.studentId, course: props.courseId })).then((res) => {
      if (!live) return;
      if (res.ok && res.data) setItems(res.data.explanations);
      else setError(errorText(res, "Could not load written explanations."));
    });
    return () => {
      live = false;
    };
  }, [props.studentId, props.courseId]);
  return (
    <section class="student-progress-block stack-sm" data-testid="student-explanations">
      <h3>Written Explanations ({items.length})</h3>
      {error ? <p class="muted">{error}</p> : items.length === 0 ? <p class="muted">None submitted yet.</p> : null}
      <ScoreCards api={props.api} courses={props.courses} items={items} onSaved={(next) => setItems((list) => list.map((x) => (x.id === next.id ? next : x)))} />
    </section>
  );
}

function ScoreCards(props: { api: StaffApi; courses: readonly CourseEntry[]; items: readonly StaffWrittenExplanation[]; onSaved: (next: StaffWrittenExplanation) => void }) {
  const { items, courses } = props;
  const [families, setFamilies] = useState<Record<string, WrittenExplanation[]>>({});
  const [titles, setTitles] = useState<Record<string, string>>({});
  const units = [...new Set(items.map((x) => `${x.courseId}:${x.unitId}`))].sort().join();
  useEffect(() => {
    let live = true;
    const modules = new Map<string, Promise<CourseModule | null>>();
    for (const key of units ? units.split(",") : []) {
      if (families[key]) continue;
      const [courseId, unitId] = key.split(":") as [string, string];
      if (!modules.has(courseId)) modules.set(courseId, courses.find((c) => c.id === courseId)?.load().catch(() => null) ?? Promise.resolve(null));
      void modules.get(courseId)!.then(async (mod) => {
        const list = (await mod?.writtenExplanations?.(unitId).catch(() => [])) ?? [];
        const unit = mod?.config.units.find((u) => u.id === unitId);
        if (!live) return;
        setFamilies((prev) => ({ ...prev, [key]: list }));
        setTitles((prev) => ({ ...prev, [key]: `${mod?.config.title ?? courseId} · Unit ${unit?.number ?? unitId}` }));
      });
    }
    return () => {
      live = false;
    };
  }, [units]);
  return (
    <>
      {items.map((item) => {
        const key = `${item.courseId}:${item.unitId}`;
        const list = families[key];
        return (
          <ScoreCard
            key={item.id}
            item={item}
            place={titles[key] ?? item.courseId}
            loading={!list}
            family={list?.find((f) => f.id === item.explanationId) ?? null}
            api={props.api}
            onSaved={props.onSaved}
          />
        );
      })}
    </>
  );
}

function Written(props: { mode: "typed" | "paper"; text: string }) {
  return props.mode === "paper" ? <p class="muted">The answer is on paper. Ask the student for it.</p> : <p class="explain-written">{props.text}</p>;
}

function ScoreCard(props: { item: StaffWrittenExplanation; place: string; loading: boolean; family: WrittenExplanation | null; api: StaffApi; onSaved: (next: StaffWrittenExplanation) => void }) {
  const { item, family } = props;
  const version = family?.versions.find((v) => v.id === item.versionId) ?? null;
  const [points, setPoints] = useState<CriterionPoints>(item.tutorPoints ?? {});
  const [comment, setComment] = useState(item.tutorComment);
  const [seen, setSeen] = useState(item.seenOnPaper);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const scored = item.tutorScore !== null;
  const ready = !!family && allDecided(family.criteria, points) && (item.mode === "typed" || seen);

  const save = async () => {
    if (!family) return;
    setBusy(true);
    setError("");
    const res = await safeCall(props.api.scoreExplanation(item.id, { points, maxPoints: family.maxPoints, comment, seenOnPaper: seen }));
    setBusy(false);
    if (!res.ok || !res.data) return setError(errorText(res, "Could not save the score."));
    props.onSaved({ ...item, tutorPoints: points, tutorScore: res.data.tutorScore, tutorScoredAt: res.data.tutorScoredAt, tutorComment: comment.trim(), seenOnPaper: seen, maxPoints: family.maxPoints, tutorName: "" });
  };

  return (
    <article class="card-subtle stack-sm" data-explanation={item.id}>
      <div class="row-between">
        <strong>{item.studentName}</strong>
        <span class="muted">
          {props.place} · {day(item.submittedAt)}
        </span>
      </div>
      <div class="row-wrap">
        <span class={`pill ${item.mode === "paper" ? "pill-amber" : "pill-slate"}`}>{item.mode === "paper" ? "On paper" : "Typed"}</span>
        {item.tryNo === 2 ? <span class="pill pill-indigo">Revision</span> : null}
        {scored ? (
          <span class="pill pill-teal">
            Tutor score: {item.tutorScore} of {item.maxPoints}
          </span>
        ) : null}
      </div>
      {version ? (
        <RichText as="p" text={version.prompt} />
      ) : props.loading ? (
        <p class="muted">Loading the question…</p>
      ) : (
        <p class="alert alert-warn">This question is no longer in the course, so it cannot be scored here.</p>
      )}
      <div class="card stack-xs">
        <strong>{item.tryNo === 2 ? "Revision" : "Answer"}</strong>
        <Written mode={item.mode} text={item.responseText} />
      </div>
      {item.first ? (
        <details>
          <summary>
            First answer: {item.first.tutorScore ?? "–"} of {item.first.maxPoints}
            {item.first.tutorName ? ` from ${item.first.tutorName}` : ""} on {day(item.first.tutorScoredAt)}
          </summary>
          <Written mode={item.first.mode} text={item.first.responseText} />
          {item.first.tutorComment ? <p class="explain-written muted">Comment: {item.first.tutorComment}</p> : null}
        </details>
      ) : null}
      {scored ? (
        <p class="muted" style={{ margin: 0 }}>
          Scored {day(item.tutorScoredAt)}
          {item.tutorName ? ` by ${item.tutorName}` : ""} · Student's own score: {item.studentScore === null ? "none" : `${item.studentScore} of ${item.maxPoints}`}
        </p>
      ) : null}
      {family && version ? (
        <>
          <PointPicker criteria={family.criteria} points={points} onPick={(id, n) => setPoints((p) => ({ ...p, [id]: n }))} />
          <details>
            <summary>Sample answers for this version</summary>
            <p>
              <strong>Full credit:</strong> <RichText text={version.fullCreditSample} />
            </p>
            <p>
              <strong>Near miss:</strong> <RichText text={version.nearMissSample} />
            </p>
            <p class="muted">
              <RichText text={version.nearMissNote} />
            </p>
          </details>
          {item.mode === "paper" ? (
            <label class="checkbox-row">
              <input type="checkbox" checked={seen} onChange={(e) => setSeen((e.currentTarget as HTMLInputElement).checked)} />
              <span>Seen on paper (needed before you can save)</span>
            </label>
          ) : null}
          <label class="field">
            <span class="field-label">Comment for the student (optional)</span>
            <textarea class="explain-text" rows={2} maxLength={1500} value={comment} onInput={(e) => setComment((e.currentTarget as HTMLTextAreaElement).value)} />
          </label>
          <div>
            <button type="button" class="btn btn-primary" disabled={!ready || busy} onClick={() => void save()}>
              {busy ? "Saving…" : allDecided(family.criteria, points) ? `Save Score: ${sumPoints(points)} of ${family.maxPoints}` : "Choose for Each Point"}
            </button>
          </div>
        </>
      ) : null}
      {error ? (
        <p class="usage-status error" role="alert">
          {error}
        </p>
      ) : null}
    </article>
  );
}
