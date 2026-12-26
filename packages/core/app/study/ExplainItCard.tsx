/**
 * Unit-end "Explain it" card & student self-scoring (`written-explanations-addition.md`).
 *
 * Rules enforced here:
 * - Kept completely apart from unit-check grading, mastery, and unit locks.
 * - Scoring guide stays hidden (not rendered) until the student submits an answer (typed or paper).
 * - Sample answers use a different version's numbers while a revision is still available.
 * - The app never auto-grades a written reason.
 * - All student- and tutor-authored text renders as plain text (XSS-safe); prompts/rubric use RichText.
 */
import { useEffect, useState } from "preact/hooks";
import type {
  CourseModule,
  CriterionPoints,
  ExplanationMode,
  ExplanationVersion,
  WrittenExplanation,
  WrittenExplanationRecord
} from "@vdm/contracts";
import { hashSeed } from "@vdm/math-kernel";
import { RichText } from "../../render/RichMath.tsx";
import type { CourseSync } from "../../sync/client.ts";

/** Picks a deterministic student version (or keeps the one already submitted). */
export function pickStudentVersion(family: WrittenExplanation, userId: string, existingVersionId?: string | null): ExplanationVersion {
  if (existingVersionId) {
    const found = family.versions.find((v) => v.id === existingVersionId);
    if (found) return found;
  }
  const studentVersions = family.versions.filter((v) => v.audience === "student");
  const pool = studentVersions.length > 0 ? studentVersions : family.versions;
  const idx = hashSeed(`${userId || "anon"}:${family.id}`) % pool.length;
  return pool[idx]!;
}

/** Picks a version for the sample answer: always uses different numbers while a revision is still possible. */
export function pickSampleVersion(family: WrittenExplanation, activeVersionId: string, canStillRevise: boolean): ExplanationVersion {
  if (canStillRevise) {
    const diffStudent = family.versions.find((v) => v.audience === "student" && v.id !== activeVersionId);
    if (diffStudent) return diffStudent;
    const diffAny = family.versions.find((v) => v.id !== activeVersionId);
    if (diffAny) return diffAny;
  }
  return family.versions.find((v) => v.id === activeVersionId) ?? family.versions[0]!;
}

function defaultPoints(family: WrittenExplanation, existing: CriterionPoints | null): CriterionPoints {
  const out: CriterionPoints = {};
  for (const c of family.criteria) out[c.id] = existing?.[c.id] ?? 0;
  return out;
}

export function ExplainItCard(props: {
  module: CourseModule;
  sync: CourseSync;
  unitId: string;
  userId: string;
  compact?: boolean;
}) {
  const { module, sync, unitId, userId } = props;
  const [family, setFamily] = useState<WrittenExplanation | null>(null);
  const [record, setRecord] = useState<WrittenExplanationRecord | null>(
    () => sync.boot().writtenExplanations.find((x) => x.unitId === unitId) ?? null
  );
  const [mode, setMode] = useState<ExplanationMode>("typed");
  const [draft, setDraft] = useState("");
  const [revising, setRevising] = useState(false);
  const [revMode, setRevMode] = useState<ExplanationMode>("typed");
  const [revDraft, setRevDraft] = useState("");
  const [points, setPoints] = useState<CriterionPoints>({});
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(!props.compact);

  useEffect(() => {
    let live = true;
    setFamily(null);
    if (!module.writtenExplanations) return;
    void module
      .writtenExplanations(unitId)
      .then((list) => {
        if (!live) return;
        const first = list[0] ?? null;
        setFamily(first);
        if (first) {
          const cur = sync.boot().writtenExplanations.find((x) => x.unitId === unitId) ?? null;
          setPoints(defaultPoints(first, cur?.studentPoints ?? null));
        }
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [module, unitId]);

  useEffect(() => {
    const refresh = () => {
      const cur = sync.boot().writtenExplanations.find((x) => x.unitId === unitId) ?? null;
      setRecord(cur);
    };
    refresh();
    return sync.onChange(refresh);
  }, [sync, unitId]);

  useEffect(() => {
    if (family && record?.studentPoints) setPoints(defaultPoints(family, record.studentPoints));
  }, [family, record?.studentScoredAt]);

  if (!family) return null;

  const unitTitle = module.config.units.find((u) => u.id === unitId)?.title ?? unitId;
  const version = pickStudentVersion(family, userId, record?.versionId);
  const canStillRevise = !record || record.revisionCount < 1;
  const sampleVersion = pickSampleVersion(family, version.id, canStillRevise);
  const sampleDiffers = sampleVersion.id !== version.id;

  const submitInitial = (e: Event) => {
    e.preventDefault();
    if (mode === "typed" && !draft.trim()) {
      setError("Write a short explanation first, or choose 'I wrote this on paper.'");
      return;
    }
    setError("");
    const saved = sync.submitWrittenExplanation({
      unitId,
      explanationId: family.id,
      versionId: version.id,
      mode,
      responseText: mode === "typed" ? draft.trim() : "",
      maxPoints: family.maxPoints,
      isRevision: false
    });
    setRecord(saved);
    setPoints(defaultPoints(family, saved.studentPoints));
    setSavedMsg("Submitted. Now score your own explanation with the guide below.");
    void sync.syncNow();
  };

  const submitRevision = (e: Event) => {
    e.preventDefault();
    if (!record) return;
    if (revMode === "typed" && !revDraft.trim()) {
      setError("Write your revised explanation first, or choose 'I wrote this on paper.'");
      return;
    }
    setError("");
    const saved = sync.submitWrittenExplanation({
      id: record.id,
      unitId,
      explanationId: family.id,
      versionId: record.versionId,
      mode: revMode,
      responseText: revMode === "typed" ? revDraft.trim() : "",
      maxPoints: family.maxPoints,
      isRevision: true
    });
    setRecord(saved);
    setRevising(false);
    setSavedMsg("Revision submitted (1 of 1 used). You can update your self-score below.");
    void sync.syncNow();
  };

  const saveSelfScore = () => {
    if (!record) return;
    const saved = sync.selfScoreWrittenExplanation(record.id, points);
    if (saved) {
      setRecord(saved);
      setSavedMsg(`Self-score saved (${saved.studentScore} / ${saved.maxPoints}). A tutor will review it later.`);
      void sync.syncNow();
    }
  };

  const toggleCriterion = (cid: string, max: number) => {
    setPoints((prev) => {
      const cur = prev[cid] ?? 0;
      return { ...prev, [cid]: cur >= max ? 0 : cur + 1 };
    });
  };

  const currentSelfTotal = family.criteria.reduce((s, c) => s + (points[c.id] ?? 0), 0);
  const officialScore = record?.tutorStatus === "scored" && record.tutorScore !== null ? record.tutorScore : record?.studentScore ?? null;
  const statusPill = !record
    ? "Not started"
    : record.tutorStatus === "scored" && record.tutorScore !== null
      ? `Tutor score: ${record.tutorScore} / ${record.maxPoints}`
      : record.studentScore !== null
        ? `Self-scored: ${record.studentScore} / ${record.maxPoints} · waiting for tutor`
        : "Submitted · self-score ready";

  return (
    <section class="card stack-md" data-testid="explain-it-card" data-unit={unitId} aria-label={`Explain it: ${unitId}`}>
      <div class="row-between">
        <div class="stack-xs">
          <div class="row-wrap" style={{ alignItems: "center" }}>
            <span class="pill pill-indigo">Explain it</span>
            <span class="pill pill-slate">{family.maxPoints} pts · never counts toward passing</span>
          </div>
          <h3 style={{ margin: 0 }}>
            {unitId}: {family.title}
          </h3>
        </div>
        <div class="row-wrap" style={{ alignItems: "center" }}>
          <span class="muted" data-testid="explain-status">
            {statusPill}
          </span>
          {props.compact ? (
            <button type="button" class="btn btn-secondary btn-sm" onClick={() => setExpanded((x) => !x)} data-testid="explain-toggle">
              {expanded ? "Hide" : record ? "Open" : "Start (5–10 min)"}
            </button>
          ) : null}
        </div>
      </div>

      {!expanded ? (
        <p class="muted" style={{ margin: 0 }}>
          A short written question for {unitTitle}. Takes about 5 to 10 minutes on paper or typed, never holds up the next unit.
        </p>
      ) : (
        <div class="stack-md">
          <div class="card-subtle stack-xs" data-testid="explain-prompt" data-version={version.id}>
            <RichText as="p" text={version.prompt} />
            <p class="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
              Clear thinking earns the points — not spelling, grammar, or length.
            </p>
          </div>

          {error ? (
            <div class="alert alert-error" role="alert">
              {error}
            </div>
          ) : null}
          {savedMsg ? (
            <div class="alert alert-info" role="status">
              {savedMsg}
            </div>
          ) : null}

          {!record ? (
            <form class="stack-sm" onSubmit={submitInitial} data-testid="explain-submit-form">
              <div class="row-wrap" role="group" aria-label="How you wrote your answer">
                <button
                  type="button"
                  class={`btn btn-sm ${mode === "typed" ? "btn-primary" : "btn-secondary"}`}
                  aria-pressed={mode === "typed"}
                  onClick={() => setMode("typed")}
                >
                  Type my answer
                </button>
                <button
                  type="button"
                  class={`btn btn-sm ${mode === "paper" ? "btn-primary" : "btn-secondary"}`}
                  aria-pressed={mode === "paper"}
                  onClick={() => setMode("paper")}
                >
                  I wrote this on paper
                </button>
              </div>
              {mode === "typed" ? (
                <label class="field">
                  <span class="field-label">Your explanation</span>
                  <textarea
                    rows={4}
                    value={draft}
                    placeholder="Explain how you know using numbers or facts from this question."
                    onInput={(e) => setDraft((e.currentTarget as HTMLTextAreaElement).value)}
                    data-testid="explain-textarea"
                  />
                </label>
              ) : (
                <p class="muted" style={{ margin: 0 }}>
                  Keep your paper for your tutor check-in. Once you submit below, the scoring guide will open so you can score your own work.
                </p>
              )}
              <div class="row-wrap">
                <button type="submit" class="btn btn-primary" data-testid="explain-submit-btn">
                  {mode === "paper" ? "Mark written on paper & open scoring guide" : "Submit answer & open scoring guide"}
                </button>
              </div>
            </form>
          ) : (
            <div class="stack-md">
              <div class="card-subtle stack-xs" data-testid="explain-submitted-answer">
                <strong>Your submitted answer</strong>
                {record.mode === "paper" && !record.responseText ? (
                  <p class="muted" style={{ margin: 0 }}>
                    Written on paper
                  </p>
                ) : (
                  <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{record.responseText}</p>
                )}
                {record.revisionCount > 0 ? (
                  <div class="stack-xs" style={{ marginTop: "0.5rem", paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }}>
                    <strong>Your revision (1 of 1)</strong>
                    {record.mode === "paper" && !record.revisionText ? (
                      <p class="muted" style={{ margin: 0 }}>
                        Revised on paper
                      </p>
                    ) : (
                      <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{record.revisionText ?? ""}</p>
                    )}
                  </div>
                ) : null}
              </div>

              {record.tutorStatus === "scored" && record.tutorScore !== null ? (
                <div class="alert alert-success stack-xs" data-testid="explain-tutor-feedback">
                  <strong>
                    Tutor score: {record.tutorScore} / {record.maxPoints}
                    {record.seenOnPaper ? " · Seen on paper" : ""}
                  </strong>
                  <span>The tutor's score replaces your self-score (this still never affects passing or unit locks).</span>
                  {record.tutorComment ? <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>Tutor note: {record.tutorComment}</p> : null}
                </div>
              ) : null}

              <div class="card-subtle stack-sm" data-testid="explain-scoring-guide">
                <div class="row-between">
                  <strong>Scoring guide &amp; self-score</strong>
                  <span class="muted">
                    {officialScore !== null ? `Current: ${officialScore} / ${record.maxPoints}` : `Selected: ${currentSelfTotal} / ${family.maxPoints}`}
                  </span>
                </div>
                <div class="stack-xs">
                  {family.criteria.map((c) => {
                    const earned = points[c.id] ?? 0;
                    return (
                      <div key={c.id} class="row-between" style={{ gap: "0.75rem", alignItems: "flex-start" }}>
                        <div class="stack-xs" style={{ flex: 1 }}>
                          <strong>
                            {c.label} ({c.maxPoints} pt{c.maxPoints === 1 ? "" : "s"})
                          </strong>
                          <span class="muted">
                            <RichText text={c.evidence} />
                          </span>
                        </div>
                        <button
                          type="button"
                          class={`btn btn-sm ${earned > 0 ? "btn-primary" : "btn-secondary"}`}
                          aria-pressed={earned > 0}
                          onClick={() => toggleCriterion(c.id, c.maxPoints)}
                          data-testid={`self-point-${c.id}`}
                        >
                          {c.maxPoints === 1 ? (earned === 1 ? "Earned (1)" : "Not yet (0)") : `${earned} / ${c.maxPoints}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div class="row-wrap">
                  <button type="button" class="btn btn-primary btn-sm" onClick={saveSelfScore} data-testid="save-self-score-btn">
                    Save my self-score ({currentSelfTotal} / {family.maxPoints})
                  </button>
                  {record.revisionCount < 1 && !revising ? (
                    <button
                      type="button"
                      class="btn btn-secondary btn-sm"
                      onClick={() => {
                        setRevising(true);
                        setRevMode(record.mode);
                        setRevDraft(record.responseText);
                      }}
                      data-testid="explain-revise-btn"
                    >
                      Revise once
                    </button>
                  ) : null}
                </div>

                <div class="stack-xs" style={{ paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }} data-testid="explain-samples" data-sample-version={sampleVersion.id}>
                  <strong>
                    Full-credit sample{sampleDiffers ? " (similar question with different numbers)" : ""}
                  </strong>
                  {sampleDiffers ? (
                    <p class="muted" style={{ margin: 0, fontSize: "0.86rem" }}>
                      Sample question: <RichText text={sampleVersion.prompt} />
                    </p>
                  ) : null}
                  <p style={{ margin: 0 }}>
                    <RichText text={sampleVersion.fullCreditSample} />
                  </p>
                  <strong>Near-miss sample</strong>
                  <p style={{ margin: 0 }}>
                    <RichText text={sampleVersion.nearMissSample} />
                  </p>
                  <p class="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
                    <RichText text={sampleVersion.nearMissNote} />
                  </p>
                </div>
              </div>

              {revising && record.revisionCount < 1 ? (
                <form class="card-subtle stack-sm" onSubmit={submitRevision} data-testid="explain-revision-form">
                  <strong>Revise your explanation (1 revision allowed)</strong>
                  <div class="row-wrap">
                    <button
                      type="button"
                      class={`btn btn-sm ${revMode === "typed" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => setRevMode("typed")}
                    >
                      Type revision
                    </button>
                    <button
                      type="button"
                      class={`btn btn-sm ${revMode === "paper" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => setRevMode("paper")}
                    >
                      Revised on paper
                    </button>
                  </div>
                  {revMode === "typed" ? (
                    <textarea
                      rows={4}
                      value={revDraft}
                      onInput={(e) => setRevDraft((e.currentTarget as HTMLTextAreaElement).value)}
                      data-testid="explain-revision-textarea"
                    />
                  ) : null}
                  <div class="row-wrap">
                    <button type="submit" class="btn btn-primary btn-sm" data-testid="explain-revision-submit">
                      Submit revision
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm" onClick={() => setRevising(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : null}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
