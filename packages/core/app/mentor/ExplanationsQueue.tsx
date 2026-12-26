/**
 * Tutor scoring queue for unit-end Written Explanations (`/mentor` -> "Explanations" tab).
 * Shows unscored ("Needs scoring") or scored answers across all students with one-tap point buttons,
 * "Seen on paper" toggle, optional tutor comment, and live rubric/samples from each course cartridge.
 */
import { useEffect, useRef, useState } from "preact/hooks";
import type {
  CourseModule,
  CriterionPoints,
  ExplanationCriterion,
  ExplanationTutorStatus,
  StaffWrittenExplanation,
  WrittenExplanation
} from "@vdm/contracts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import { onTabListKeys, useKeepPlace } from "../../a11y/focus.ts";
import { RichText } from "../../render/RichMath.tsx";
import { errorText, safeCall, type StaffApi } from "./staff-api.ts";

function fmtDateTime(ms: number | null | undefined): string {
  return ms ? new Date(ms).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
}

function fallbackCriteria(maxPoints: number): ExplanationCriterion[] {
  if (maxPoints === 2) {
    return [
      { id: "claim", label: "Claim", maxPoints: 1, evidence: "A correct answer to the question." },
      { id: "reason", label: "Reason", maxPoints: 1, evidence: "A true fact, calculation, or example from this question." }
    ];
  }
  return Array.from({ length: maxPoints }, (_, i) => ({
    id: `pt_${i + 1}`,
    label: `Point ${i + 1}`,
    maxPoints: 1,
    evidence: `Criterion ${i + 1}`
  }));
}

export function ExplanationsQueue(props: { api: StaffApi; courses: readonly CourseEntry[] }) {
  const { api, courses } = props;
  const [status, setStatus] = useState<ExplanationTutorStatus>("pending");
  const [courseFilter, setCourseFilter] = useState("all");
  const [items, setItems] = useState<StaffWrittenExplanation[] | null>(null);
  const [error, setError] = useState("");
  const [families, setFamilies] = useState<Record<string, WrittenExplanation | null>>({});
  const root = useRef<HTMLElement>(null);
  useKeepPlace(root, [items]);

  const load = async () => {
    const res = await safeCall(api.explanations(status));
    if (res.ok && res.data) {
      setItems(res.data.explanations);
      setError("");
    } else setError(errorText(res, "Could not load written explanations."));
  };

  useEffect(() => {
    setItems(null);
    void load();
  }, [status]);

  // Lazily load rubric/prompt metadata for each (courseId, unitId) present in the queue.
  useEffect(() => {
    if (!items || items.length === 0) return;
    let live = true;
    const keys = [...new Set(items.map((x) => `${x.courseId}:${x.unitId}`))].filter((k) => !(k in families));
    if (keys.length === 0) return;
    const moduleCache = new Map<string, Promise<CourseModule | null>>();
    const loadCourse = (courseId: string) => {
      if (!moduleCache.has(courseId)) {
        const entry = courses.find((c) => c.id === courseId);
        moduleCache.set(courseId, entry ? entry.load().catch(() => null) : Promise.resolve(null));
      }
      return moduleCache.get(courseId)!;
    };
    void Promise.all(
      keys.map(async (k) => {
        const [courseId, unitId] = k.split(":") as [string, string];
        const mod = await loadCourse(courseId);
        const list = mod?.writtenExplanations ? await mod.writtenExplanations(unitId).catch(() => []) : [];
        return [k, list[0] ?? null] as const;
      })
    ).then((pairs) => {
      if (!live) return;
      setFamilies((prev) => ({ ...prev, ...Object.fromEntries(pairs) }));
    });
    return () => {
      live = false;
    };
  }, [items, courses]);

  const shown = (items ?? []).filter((x) => courseFilter === "all" || x.courseId === courseFilter);

  const onScored = (id: string, nextScore: number, nextComment: string, seenOnPaper: boolean, points: CriterionPoints, scoredAt: number) => {
    if (status === "pending") {
      setItems((list) => (list ?? []).filter((x) => x.id !== id));
    } else {
      setItems((list) =>
        (list ?? []).map((x) =>
          x.id === id ? { ...x, tutorScore: nextScore, tutorPoints: points, tutorComment: nextComment, seenOnPaper, tutorScoredAt: scoredAt, tutorStatus: "scored" } : x
        )
      );
    }
  };

  return (
    <section ref={root} class="card stack-md" data-testid="tutor-explanations">
      <div class="row-between">
        <div class="desk-nav-tabs" role="tablist" onKeyDown={onTabListKeys} aria-label="Explanation queue status">
          {(
            [
              ["pending", "Needs scoring"],
              ["scored", "Scored"]
            ] as const
          ).map(([s, label]) => (
            <button key={s} type="button" role="tab" aria-selected={status === s} class={`desk-nav-tab${status === s ? " active" : ""}`} onClick={() => setStatus(s)}>
              {label}
            </button>
          ))}
        </div>
        <div class="row-wrap">
          <select value={courseFilter} onChange={(e) => setCourseFilter((e.currentTarget as HTMLSelectElement).value)} aria-label="Filter explanations by course">
            <option value="all">All courses</option>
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

      {error ? (
        <p class="usage-status error" role="alert">
          {error}
        </p>
      ) : null}
      {items === null ? (
        error ? null : <p class="muted">Loading…</p>
      ) : shown.length === 0 ? (
        <p class="muted">{status === "pending" ? "No written explanations waiting to be scored." : "No scored written explanations yet."}</p>
      ) : null}

      {shown.map((item) => (
        <ExplanationScoreCard
          key={item.id}
          item={item}
          courseTitle={courses.find((c) => c.id === item.courseId)?.title ?? item.courseId}
          family={families[`${item.courseId}:${item.unitId}`] ?? null}
          api={api}
          onScored={onScored}
        />
      ))}
    </section>
  );
}

function ExplanationScoreCard(props: {
  item: StaffWrittenExplanation;
  courseTitle: string;
  family: WrittenExplanation | null;
  api: StaffApi;
  onScored: (id: string, score: number, comment: string, seenOnPaper: boolean, points: CriterionPoints, scoredAt: number) => void;
}) {
  const { item, family } = props;
  const criteria = family?.criteria ?? fallbackCriteria(item.maxPoints);
  const version = family?.versions.find((v) => v.id === item.versionId) ?? family?.versions[0] ?? null;

  const [points, setPoints] = useState<CriterionPoints>(() => {
    const src = item.tutorPoints ?? item.studentPoints ?? {};
    const out: CriterionPoints = {};
    for (const c of criteria) out[c.id] = src[c.id] ?? 0;
    return out;
  });
  const [comment, setComment] = useState(item.tutorComment);
  const [seenOnPaper, setSeenOnPaper] = useState(item.seenOnPaper || item.mode === "paper");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!family) return;
    setPoints((prev) => {
      const next: CriterionPoints = {};
      for (const c of family.criteria) next[c.id] = prev[c.id] ?? item.tutorPoints?.[c.id] ?? item.studentPoints?.[c.id] ?? 0;
      return next;
    });
  }, [family]);

  const toggle = (cid: string, max: number) => {
    setPoints((prev) => ({ ...prev, [cid]: (prev[cid] ?? 0) >= max ? 0 : (prev[cid] ?? 0) + 1 }));
  };

  const total = criteria.reduce((s, c) => s + (points[c.id] ?? 0), 0);

  const save = async () => {
    setSaving(true);
    setErr("");
    setMsg("");
    const res = await safeCall(props.api.scoreExplanation(item.id, { points, comment, seenOnPaper }));
    setSaving(false);
    if (res.ok && res.data) {
      setMsg(`Saved tutor score: ${res.data.tutorScore} / ${item.maxPoints}`);
      props.onScored(item.id, res.data.tutorScore, comment.trim(), seenOnPaper, points, res.data.tutorScoredAt);
    } else {
      setErr(errorText(res, "Could not save tutor score."));
    }
  };

  return (
    <article class="card-subtle stack-sm" data-explanation={item.id}>
      <div class="row-between">
        <div>
          <strong>{item.studentName || item.userId}</strong> · {props.courseTitle} · {item.unitId} · Version {item.versionId}
          {item.mode === "paper" ? <span class="pill pill-slate" style={{ marginLeft: "0.4rem" }}>Paper</span> : null}
          {item.revisionCount > 0 ? <span class="pill pill-amber" style={{ marginLeft: "0.4rem" }}>Revised</span> : null}
        </div>
        <small class="muted">Updated {fmtDateTime(item.updatedAt)}</small>
      </div>

      {version ? (
        <div class="muted">
          <strong>Question:</strong> <RichText text={version.prompt} />
        </div>
      ) : null}

      <div class="stack-xs">
        <div>
          <strong>Student answer:</strong>{" "}
          {item.mode === "paper" && !item.responseText ? <span class="muted">Written on paper</span> : <span style={{ whiteSpace: "pre-wrap" }}>{item.responseText}</span>}
        </div>
        {item.revisionCount > 0 ? (
          <div>
            <strong>Revision:</strong>{" "}
            {item.mode === "paper" && !item.revisionText ? <span class="muted">Revised on paper</span> : <span style={{ whiteSpace: "pre-wrap" }}>{item.revisionText ?? ""}</span>}
          </div>
        ) : null}
        <div class="muted">
          Student self-score: {item.studentScore !== null ? `${item.studentScore} / ${item.maxPoints} (${fmtDateTime(item.studentScoredAt)})` : "Not self-scored yet"}
          {item.tutorScore !== null ? ` · Tutor score: ${item.tutorScore} / ${item.maxPoints} (${fmtDateTime(item.tutorScoredAt)})` : ""}
        </div>
      </div>

      <div class="row-wrap" role="group" aria-label="Tutor score points">
        {criteria.map((c) => {
          const val = points[c.id] ?? 0;
          return (
            <button
              key={c.id}
              type="button"
              class={`btn btn-sm ${val > 0 ? "btn-primary" : "btn-secondary"}`}
              aria-pressed={val > 0}
              title={c.evidence}
              onClick={() => toggle(c.id, c.maxPoints)}
              data-testid={`tutor-point-${item.id}-${c.id}`}
            >
              {c.label}: {val} / {c.maxPoints}
            </button>
          );
        })}
        <label class="checkbox-row" style={{ marginLeft: "0.5rem" }}>
          <input type="checkbox" checked={seenOnPaper} onChange={(e) => setSeenOnPaper((e.currentTarget as HTMLInputElement).checked)} />
          <span>Seen on paper</span>
        </label>
      </div>

      {version ? (
        <details>
          <summary style={{ cursor: "pointer", fontSize: "0.88rem" }}>Scoring guide &amp; samples</summary>
          <div class="stack-xs" style={{ marginTop: "0.4rem", fontSize: "0.9rem" }}>
            {criteria.map((c) => (
              <div key={c.id}>
                <strong>{c.label} ({c.maxPoints} pt):</strong> <RichText text={c.evidence} />
              </div>
            ))}
            <div>
              <strong>Full-credit sample:</strong> <RichText text={version.fullCreditSample} />
            </div>
            <div>
              <strong>Near miss:</strong> <RichText text={version.nearMissSample} /> — <RichText text={version.nearMissNote} />
            </div>
          </div>
        </details>
      ) : null}

      <div class="row-wrap" style={{ alignItems: "flex-end" }}>
        <label class="field" style={{ flex: 1, minWidth: "14rem" }}>
          <span class="field-label">Optional tutor comment</span>
          <input
            type="text"
            value={comment}
            placeholder="Short note for the student (optional)"
            onInput={(e) => setComment((e.currentTarget as HTMLInputElement).value)}
            data-testid={`tutor-comment-${item.id}`}
          />
        </label>
        <button type="button" class="btn btn-primary btn-sm" disabled={saving} onClick={() => void save()} data-testid={`tutor-save-${item.id}`}>
          {saving ? "Saving…" : `Save score (${total} / ${item.maxPoints})`}
        </button>
      </div>
      {err ? <p class="usage-status error" role="alert">{err}</p> : null}
      {msg ? <p class="usage-status" role="status">{msg}</p> : null}
    </article>
  );
}
