/**
 * Mentor View (`/mentor`, tutor/admin): Preact rebuild of v1 `students.html`.
 * One roster request on open, snapshots on demand (cached per student + course for the session), zero polling.
 * Every student- or tutor-written string renders as text (Preact escapes it); math goes through RichText/TeX.
 */
import { scoreText } from "../../exam/score-text.ts";
import { Suspense, lazy } from "preact/compat";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { TIME_MULTIPLIERS, type CourseModule, type ReportStatus, type StaffReport, type TimeMultiplier, type UnitAccess } from "@vdm/contracts";
import { reviewLink, humanizeTag } from "../../learn/progress.ts";
import { daysUntil, planTarget, studyPlan } from "../../learn/study-plan.ts";
import { readinessPlan, readinessRecord, readinessReview } from "../../learn/readiness.ts";
import { reviewQuestion } from "../../exam/questions.ts";
import { tutorTests, tutorTestStatus } from "../../exam/openings.ts";
import { pacingSummary, testRecord, testRecords } from "../../exam/records.ts";
import type { CallSheetData, PortfolioData } from "../../print/PrintSheets.tsx";
import { countdown, GoalFields, StudyPlanBody } from "../study/StudyPlan.tsx";
import { ReviewItem } from "../review/ReviewItem.tsx";
import { onLinkClick } from "../router.ts";
import { useServices } from "../services.tsx";
import { createStaffApi, errorText, safeCall, type RosterStudent, type SnapshotAttempt, type StaffApi, type StudentSnapshot, type UnitCheckStatus } from "./staff-api.ts";
import { STAGE_LABEL, STAGE_PILL, activeDaysSince, goalAge, snapshotBoot, studentAccess, summarize, type MentorSummary } from "./summary.ts";
import { RichText } from "../../render/RichMath.tsx";
import { onTabListKeys, useKeepPlace } from "../../a11y/focus.ts";
import { ExplanationsQueue } from "./ExplanationsQueue.tsx";

const MentorPrintDoc = lazy(() => import("../../print/MentorPrintDoc.tsx").then((m) => ({ default: m.MentorPrintDoc })));

type Tab = "overview" | "units" | "checks" | "pins" | "activity" | "notes";
const TABS: Array<[Tab, string]> = [
  ["overview", "Overview"],
  ["units", "Units & Skills"],
  ["checks", "Checks"],
  ["pins", "Pins & Check-In"],
  ["activity", "Activity"],
  ["notes", "Notes"]
];

const ACCESS_TEXT: Record<UnitAccess["reason"], string> = {
  staff: "Open",
  "override-unlocked": "Unlocked by tutor",
  "override-locked": "Locked by tutor",
  "entry-unit": "Open (entry unit)",
  "prereqs-passed": "Open (prior check passed)",
  "test-out-passed": "Open (Test-Out passed)",
  "placement-opened": "Open (by placement, prior check not passed)",
  "prereqs-pending": "Locked",
  advisory: "Open (advisory: prior check not passed)"
};

const MODE_TEXT = { standard: "Unit Check", challenge: "Test-Out", diagnostic: "Diagnostic" } as const;
const AUDIT_TEXT: Record<string, string> = { c: "concept", a: "slip", r: "misread", t: "time" };

export function fmtDate(ms: number | null | undefined): string {
  return ms ? new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
}
export function fmtDateTime(ms: number | null | undefined): string {
  return ms ? new Date(ms).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
}
const pct = (x: number | null) => (x === null ? "—" : `${Math.round(x * 100)}%`);

/** Rounded down, so a score just under the pass mark never reads as the pass mark. */
const pctDown = (x: number | null) => (x === null ? "—" : `${Math.floor(x * 100 + 1e-9)}%`);
const setAgo = (days: number) => (days === 0 ? "Set today" : `Set ${days} day${days === 1 ? "" : "s"} ago`);

export function studyHref(courseId: string, query = ""): string {
  return `/c/${encodeURIComponent(courseId)}/study${query}`;
}

// ---------------------------------------------------------------------------------------------- shell

export function MentorApp(props: { now?: () => number }) {
  const { api, courses } = useServices();
  const staffApi = useMemo(() => createStaffApi(api), [api]);
  const [view, setView] = useState<"students" | "explanations" | "reports">("students");
  return (
    <main class="hub-main students-main" data-testid="mentor">
      <div class="student-progress-heading">
        <div>
          <h1>Students</h1>
          <p class="muted">Review synced progress, score written explanations, clear pins, unlock units and answer problem reports. Nothing refreshes on its own: use Refresh.</p>
        </div>
        <div class="desk-nav-tabs" role="tablist" onKeyDown={onTabListKeys} aria-label="Mentor sections">
          {(
            [
              ["students", "Students"],
              ["explanations", "Explanations"],
              ["reports", "Problem Reports"]
            ] as const
          ).map(([v, label]) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} class={`desk-nav-tab${view === v ? " active" : ""}`} onClick={() => setView(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {view === "students" ? (
        <Students api={staffApi} courses={courses} now={props.now ?? Date.now} />
      ) : view === "explanations" ? (
        <ExplanationsQueue api={staffApi} courses={courses} />
      ) : (
        <Reports api={staffApi} />
      )}
    </main>
  );
}

// ---------------------------------------------------------------------------------------------- roster

function Students(props: { api: StaffApi; courses: ReturnType<typeof useServices>["courses"]; now: () => number }) {
  const { api, courses } = props;
  const [course, setCourse] = useState("all");
  const [roster, setRoster] = useState<RosterStudent[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await safeCall(api.roster(course));
    setLoading(false);
    if (res.ok && res.data) {
      setRoster(res.data.students);
      setError("");
    } else setError(errorText(res, "Could not load the roster."));
  };
  useEffect(() => {
    void load();
  }, [course]);

  const q = search.trim().toLowerCase();
  const shown = (roster ?? []).filter((s) => !q || `${s.displayName} ${s.username} ${s.loginEmail}`.toLowerCase().includes(q));

  return (
    <div class="student-progress-layout">
      <aside class="student-progress-sidebar card stack-sm">
        <div class="row-wrap">
          <select value={course} onChange={(e) => setCourse((e.currentTarget as HTMLSelectElement).value)} aria-label="Course filter">
            <option value="all">All courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button type="button" class="btn btn-secondary btn-sm" disabled={loading} onClick={() => void load()}>
            Refresh
          </button>
        </div>
        <input type="search" placeholder="Search students" value={search} onInput={(e) => setSearch((e.currentTarget as HTMLInputElement).value)} aria-label="Search students" />
        {error ? (
          <p class="usage-status error" role="alert">
            {error}
          </p>
        ) : null}
        <p class="student-list-status muted" aria-live="polite">{roster === null ? (error ? "" : "Loading…") : `${shown.length} of ${roster.length} students`}</p>
        <div class="student-progress-list" data-testid="roster">
          {shown.map((s) => (
            <button
              key={s.userId}
              type="button"
              class={`student-list-item${selected === s.userId ? " active" : ""}`}
              aria-pressed={selected === s.userId}
              onClick={() => setSelected(s.userId)}
              data-student={s.userId}
            >
              <div class="student-list-top">
                <strong class="student-list-name">{s.displayName || s.username}</strong>
                {s.unresolvedPins > 0 ? <span class="pill pill-amber">{s.unresolvedPins} pins</span> : null}
              </div>
              <div class="student-list-meta muted">
                {s.activeDays7}/7 days · {courses.find((c) => c.id === s.activeCourseId)?.title ?? (s.activeCourseId || "no course yet")} · {s.lastActivityAt ? fmtDate(s.lastActivityAt) : "never"}
              </div>
              <RosterGoal student={s} now={props.now()} />
              <div class="student-list-badges">
                <FailedBadges checks={s.failedChecks ?? []} activeCourseId={s.activeCourseId} courses={courses} />
                {s.timeMultiplier && s.timeMultiplier !== 1 ? <span class="pill pill-indigo">{s.timeMultiplier}× time</span> : null}
                {s.disabled ? <span class="pill pill-slate">Disabled</span> : null}
                {s.pendingActivation ? <span class="pill pill-slate">Not activated</span> : null}
                {s.expired ? <span class="pill pill-slate">Inactive</span> : null}
              </div>
            </button>
          ))}
        </div>
      </aside>
      <section class="student-progress-main card" aria-label="Student progress">
        {selected ? (
          <StudentDetail key={selected} api={api} userId={selected} courses={courses} initialCourse={course === "all" ? "" : course} now={props.now} onChanged={() => void load()} />
        ) : (
          <div class="student-progress-empty">
            <h2>Pick a student</h2>
            <p class="muted">Their progress loads when you select them.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function RosterGoal(props: { student: RosterStudent; now: number }) {
  const { student: s } = props;
  if (!s.activeCourseId) return null;
  const age = goalAge(s.weeklyGoalUpdatedAt, props.now);
  return (
    <div class="student-list-goal" data-goal={s.weeklyGoal ? (age?.stale ? "stale" : "set") : "none"}>
      {s.weeklyGoal ? (
        <div class="student-list-goal-text">
          <strong>Goal:</strong> {s.weeklyGoal}
        </div>
      ) : (
        <span class="muted">No weekly goal set</span>
      )}
      {s.weeklyGoal && age ? <div class="muted">{`${setAgo(age.days)}${age.stale ? ", may be old" : ""}`}</div> : null}
    </div>
  );
}

const MAX_FAILED_BADGES = 2;

/** Stuck checks first. A check from a course other than the one named on the card says which course. */
function FailedBadges(props: { checks: readonly UnitCheckStatus[]; activeCourseId: string; courses: ReturnType<typeof useServices>["courses"] }) {
  const sorted = [...props.checks].sort((a, b) => Number(b.stuck) - Number(a.stuck));
  const more = sorted.length - MAX_FAILED_BADGES;
  return (
    <>
      {sorted.slice(0, MAX_FAILED_BADGES).map((c) => {
        const unit = c.assessmentId.replace(/^U(\d+)$/, "Unit $1");
        const course = c.courseId === props.activeCourseId ? "" : ` · ${props.courses.find((x) => x.id === c.courseId)?.title ?? c.courseId}`;
        return (
          <span key={`${c.courseId}:${c.assessmentId}`} class={`pill ${c.stuck ? "pill-crimson" : "pill-amber"}`} data-check={c.assessmentId}>
            {c.stuck ? `Stuck: ${unit}` : `Failed: ${unit} · ${pctDown(c.bestPct)}`}
            {course}
          </span>
        );
      })}
      {more > 0 ? <span class="pill pill-slate">+{more} more</span> : null}
    </>
  );
}

// ---------------------------------------------------------------------------------------------- detail

function StudentDetail(props: {
  api: StaffApi;
  userId: string;
  courses: ReturnType<typeof useServices>["courses"];
  initialCourse: string;
  now: () => number;
  onChanged: () => void;
}) {
  const { api, userId, courses } = props;
  const [courseId, setCourseId] = useState(props.initialCourse);
  const [snap, setSnap] = useState<StudentSnapshot | null>(null);
  const [module, setModule] = useState<CourseModule | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [openAttempt, setOpenAttempt] = useState<string | null>(null);
  const [cache] = useState(() => new Map<string, StudentSnapshot>());
  // A button that disappears once it has worked (Unlock, Resolve, Clear alert) leaves the focus in its section.
  const panel = useRef<HTMLDivElement>(null);
  useKeepPlace(panel, [snap, tab]);

  const load = async (force = false) => {
    const key = `${userId}:${courseId || "__auto__"}`;
    const hit = !force ? cache.get(key) : undefined;
    if (hit) {
      setSnap(hit);
      return;
    }
    const res = await safeCall(api.snapshot(userId, courseId || undefined));
    if (res.ok && res.data) {
      cache.set(key, res.data);
      cache.set(`${userId}:${res.data.courseId}`, res.data);
      setSnap(res.data);
      setError("");
      if (!courseId && res.data.courseId) setCourseId(res.data.courseId);
    } else setError(errorText(res, "Could not load this student."));
  };
  const refresh = async () => {
    await load(true);
    props.onChanged();
  };

  useEffect(() => {
    void load();
  }, [courseId]);

  useEffect(() => {
    const entry = courses.find((c) => c.id === (snap?.courseId ?? ""));
    if (!entry) {
      setModule(null);
      return;
    }
    let live = true;
    void entry.load().then((m) => live && setModule(m));
    return () => {
      live = false;
    };
  }, [snap?.courseId, courses]);

  if (error) {
    return (
      <p class="usage-status error" role="alert">
        {error}
      </p>
    );
  }
  if (!snap) return <p class="muted" role="status">Loading…</p>;

  const s = snap.student;
  const summary = module ? summarize(module.config, snap, props.now()) : null;
  const options = [...new Set([...snap.syncedCourses.map((c) => c.courseId), ...courses.map((c) => c.id), ...(snap.courseId ? [snap.courseId] : [])])];

  return (
    <div class="stack-md" data-testid="student-detail">
      <div class="student-detail-header">
        <div class="student-detail-title">
          <div class="student-detail-name-row">
            <h2>{s.displayName || s.username}</h2>
            {s.disabled ? <span class="pill pill-slate">Disabled</span> : <span class="pill pill-teal">Active</span>}
          </div>
          <p class="muted student-detail-sub">
            @{s.username} · Last sync: {snap.updatedAt ? fmtDateTime(snap.updatedAt) : "No cloud sync for this course"}
          </p>
        </div>
        <div class="student-detail-controls">
          <label class="student-course-switch">
            <span class="sr-only">Course</span>
            <select value={snap.courseId} onChange={(e) => setCourseId((e.currentTarget as HTMLSelectElement).value)} aria-label="Student course">
              {options.map((id) => (
                <option key={id} value={id}>
                  {courses.find((c) => c.id === id)?.title ?? id}
                  {snap.syncedCourses.some((c) => c.courseId === id) ? " · Synced" : ""}
                </option>
              ))}
            </select>
          </label>
          <button type="button" class="btn btn-secondary btn-sm" onClick={() => void refresh()}>
            Refresh
          </button>
        </div>
      </div>

      {!module ? (
        <p class="usage-status" data-testid="mentor-no-module">
          {snap.courseId ? "This course is not in the new app yet. Notes still work here; use the existing Students page for its progress." : "This student has not synced a course yet."}
        </p>
      ) : null}

      <div class="student-detail-tabs" role="tablist" aria-label="Student sections" onKeyDown={onTabListKeys}>
        {TABS.filter(([t]) => module || t === "notes" || t === "activity").map(([t, label]) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} class={`student-tab-btn${tab === t ? " active" : ""}`} onClick={() => {
              setOpenAttempt(null);
              setTab(t);
            }}>
            {label}
            {t === "pins" && summary ? ` (${summary.pins.length})` : ""}
          </button>
        ))}
      </div>

      <div ref={panel} class="student-tab-panel">
        {tab === "overview" && module && summary ? (
          <Overview
            key={snap.courseId}
            api={api}
            snap={snap}
            module={module}
            summary={summary}
            now={props.now()}
            onSaved={refresh}
            onSeeTest={(id) => {
              setOpenAttempt(id);
              setTab("checks");
            }}
          />
        ) : null}
        {tab === "units" && module && summary ? <UnitsTab api={api} snap={snap} module={module} summary={summary} onSaved={refresh} /> : null}
        {tab === "checks" && module && summary ? <ChecksTab api={api} snap={snap} module={module} summary={summary} initialOpen={openAttempt} onSaved={refresh} /> : null}
        {tab === "pins" && module && summary ? <PinsTab api={api} snap={snap} summary={summary} onSaved={refresh} /> : null}
        {tab === "activity" ? <ActivityTab snap={snap} /> : null}
        {tab === "notes" || (!module && tab !== "activity") ? <NotesTab api={api} snap={snap} onSaved={refresh} /> : null}
      </div>
    </div>
  );
}

function Status(props: { text: string }) {
  return <div aria-live="polite">{props.text ? <p class="muted student-inline-status">{props.text}</p> : null}</div>;
}

// ---------------------------------------------------------------------------------------------- overview

/** Unit checks failed and not yet passed. "Clear alert" hides only the stuck alert; the failed check stays listed. */
function NeedsAttention(props: { api: StaffApi; snap: StudentSnapshot; module: CourseModule; summary: MentorSummary; onSaved: () => Promise<void>; onSeeTest: (attemptId: string) => void }) {
  const { snap, module, summary } = props;
  const [status, setStatus] = useState("");
  const need = pct(module.config.unitGating.defaultPassPct);
  if (summary.failedChecks.length === 0 && !status) return null;
  return (
    <section class="student-progress-block" data-testid="needs-attention">
      <h3>Needs attention</h3>
      {summary.failedChecks.map((c) => (
        <div key={c.assessmentId} class={`attention-row${c.stuck ? " is-stuck" : ""}`} data-check={c.assessmentId} data-stuck={c.stuck ? "true" : "false"}>
          <div>
            <strong>
              <RichText text={c.title} />
            </strong>{" "}
            <span class={`pill ${c.stuck ? "pill-crimson" : "pill-amber"}`}>{c.stuck ? "Stuck" : "Not passed"}</span>
            <div>
              Failed {c.failedTries === 1 ? "once" : `${c.failedTries} times`} · best {pctDown(c.bestPct)}, needs {need}
            </div>
            <div class="muted">
              {c.missedSkills.length ? `Missed: ${c.missedSkills.join(", ")} · ` : ""}Last failed {fmtDate(c.lastFailedAt)}
            </div>
          </div>
          <div class="row-wrap">
            {c.attemptId ? (
              <button type="button" class="btn btn-secondary btn-sm" onClick={() => props.onSeeTest(c.attemptId!)}>
                See the test
              </button>
            ) : null}
            {c.stuck ? (
              <button type="button" class="btn btn-ghost btn-sm" onClick={() => void clearAlert(props.api, snap, c.assessmentId, setStatus, props.onSaved)}>
                Clear alert
              </button>
            ) : null}
          </div>
        </div>
      ))}
      <Status text={status} />
    </section>
  );
}

async function clearAlert(api: StaffApi, snap: StudentSnapshot, assessmentId: string, setStatus: (s: string) => void, onSaved: () => Promise<void>) {
  setStatus("Clearing…");
  const res = await safeCall(api.clearStuckAlert({ studentId: snap.student.userId, courseId: snap.courseId, assessmentId }));
  if (res.ok) {
    setStatus("Alert cleared. It comes back if the student fails this check again.");
    await onSaved();
  } else setStatus(errorText(res, "Could not clear the alert."));
}

/** The student's test date, target score and study plan (SAT and ACT). */
export function StudentPlan(props: { api: StaffApi; snap: StudentSnapshot; module: CourseModule; summary: Pick<MentorSummary, "state">; now: number; onSaved: () => Promise<void> }) {
  const { api, snap, module, now } = props;
  const { state } = props.summary;
  const data = useMemo(() => ({ state, boot: snapshotBoot(snap), access: studentAccess(module.config, snap, state) }), [snap, module, state]);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const testDate = snap.goals?.testDate ?? null;
  const target = planTarget(module.config, data)!;
  const days = testDate ? daysUntil(testDate, now) : null;
  const diag = module.config.diagnostic?.enabled ? module.config.diagnostic.assessmentId : null;
  // The snapshot lists only the newest attempts; the saved record of a placement is never dropped.
  const placed = !diag || snap.attempts.some((a) => a.assessmentId === diag) || testRecords(state).some((r) => r.assessmentId === diag);
  const plan = placed ? studyPlan(module, data, now) : null;
  const form = editing || days === null || days < 0;
  const save = async (goal: { testDate: string | null; targetScore: number }) => {
    setBusy(true);
    setStatus("Saving…");
    const kept = snap.goals ?? { selfScore: null, selfScoreAt: null, selfDomainBars: {} };
    const res = await safeCall(api.setGoals({ ...kept, ...goal, studentId: snap.student.userId, courseId: snap.courseId }));
    if (res.ok) {
      await props.onSaved();
      setEditing(false);
    }
    setStatus(res.ok ? "Saved. The student sees it after their device syncs." : errorText(res, "Could not save the test date."));
    setBusy(false);
  };
  return (
    <section class="student-progress-block" data-testid="student-plan">
      <h3>Study Plan</h3>
      {days !== null ? (
        <div class="row-between">
          <strong>
            {countdown(module.studyPlan!.testName, days, "Their")} Target: {target}.
          </strong>
          {form ? null : (
            <button type="button" class="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
              Change date or target
            </button>
          )}
        </div>
      ) : (
        <p class="muted" style={{ margin: 0 }}>No test date set for this course.</p>
      )}
      {form ? (
        <GoalFields key={`${testDate}|${target}`} module={module} testDate={days !== null && days >= 0 ? testDate : null} target={target} now={now} busy={busy} onSave={(g) => void save(g)} {...(editing ? { onCancel: () => setEditing(false) } : {})} />
      ) : null}
      {days !== null && days >= 0 && !placed ? <p style={{ margin: 0 }}>The plan starts once they finish the Placement Diagnostic.</p> : null}
      {plan ? (
        <details>
          <summary>Show the plan as the student sees it</summary>
          <StudyPlanBody module={module} data={data} plan={plan} now={now} />
        </details>
      ) : null}
      <Status text={status} />
    </section>
  );
}

/** Extra time for the whole account. It counts from the next test the student starts; a test in progress keeps its time. */
function ExtraTime(props: { api: StaffApi; snap: StudentSnapshot; onSaved: () => Promise<void> }) {
  const { api, snap } = props;
  const current = snap.timeMultiplier ?? 1;
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const choose = async (timeMultiplier: TimeMultiplier) => {
    if (busy || timeMultiplier === current) return;
    setBusy(true);
    setStatus("Saving…");
    const res = await safeCall(api.setExtraTime({ studentId: snap.student.userId, timeMultiplier }));
    if (res.ok) await props.onSaved();
    setStatus(res.ok ? (timeMultiplier === 1 ? "Set to standard time." : `Set to ${timeMultiplier}× time.`) : errorText(res, "Could not save extra time."));
    setBusy(false);
  };
  return (
    <section class="student-progress-block" data-testid="extra-time">
      <h3>Extra time on timed tests</h3>
      <div class="row-wrap" role="group" aria-label="Extra time on timed tests">
        {TIME_MULTIPLIERS.map((m) => (
          <button key={m} type="button" class={`btn btn-sm ${m === current ? "btn-primary" : "btn-secondary"}`} aria-pressed={m === current} disabled={busy} onClick={() => void choose(m)}>
            {m === 1 ? "Standard" : `${m}×`}
          </button>
        ))}
      </div>
      <p class="muted mentor-layout-note">Applies to every course, from the next test the student starts after their device syncs. A test already in progress keeps its time.</p>
      <Status text={status} />
    </section>
  );
}

/** The student's own readiness check, for courses that offer one. */
export function ReadinessResult({ module, summary }: { module: CourseModule; summary: Pick<MentorSummary, "state"> }) {
  const { courses } = useServices();
  const plan = readinessPlan(module.config.id, courses);
  if (!plan) return null;
  const record = readinessRecord(summary.state);
  const review = readinessReview(plan, record);
  const total = plan.skills.length;
  return (
    <section class="student-progress-block" data-testid="readiness-summary">
      <h3>Readiness Check</h3>
      {record?.result ? (
        <>
          <p style={{ margin: 0 }}>
            <strong>
              Showed {total - review.length} of {total} {plan.sourceTitle} skills
            </strong>{" "}
            <span class="muted">· {fmtDate(record.result.at)}</span>
          </p>
          {review.length > 0 ? (
            <>
              <p style={{ margin: 0 }}>Skills to review, needed soonest first:</p>
              <ul style={{ margin: 0 }}>
                {review.map((s) => (
                  <li key={s.id}>
                    {plan.sourceTitle} {s.id} <RichText text={s.title} /> <span class="muted">· needed for Unit {s.before}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </>
      ) : (
        <p class="muted" style={{ margin: 0 }}>{record?.run != null ? "Started, not finished yet." : "Not taken yet."}</p>
      )}
    </section>
  );
}

function Overview(props: {
  api: StaffApi;
  snap: StudentSnapshot;
  module: CourseModule;
  summary: MentorSummary;
  now: number;
  onSaved: () => Promise<void>;
  onSeeTest: (attemptId: string) => void;
}) {
  const { api, snap, summary, module } = props;
  const savedGoal = String(snap.meta.weeklyGoal ?? "");
  const goalSetAt = Number(snap.meta.weeklyGoalUpdatedAt) || null;
  const age = goalAge(goalSetAt, props.now);
  const [goal, setGoal] = useState(savedGoal);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");
  const [printDoc, setPrintDoc] = useState<"call" | "portfolio" | null>(null);
  const activeNote = snap.notes.find((n) => Number(n.active) === 1 && !n.dismissed_at);
  const totalSkills = module.config.units.reduce((n, u) => n + u.skills.length, 0);

  const saveGoal = async () => {
    setStatus("Saving…");
    const res = await safeCall(api.updateGoal(snap.student.userId, { courseId: snap.courseId, weeklyGoal: goal.trim(), baseRevision: snap.revision }));
    if (res.ok) {
      setStatus(goal.trim() ? "Weekly goal saved." : "Weekly goal removed.");
      setEditing(false);
      await props.onSaved();
    } else if (res.status === 409) {
      setStatus("The student synced newer progress. Refreshing…");
      await props.onSaved();
    } else setStatus(errorText(res, "Could not save the goal."));
  };

  const name = snap.student.displayName || snap.student.username;
  const callData: CallSheetData = {
    courseTitle: module.config.title,
    studentName: name,
    weeklyGoal: savedGoal,
    pins: summary.pins.map((p) => ({ label: p.source === "gate_stuck" ? `Stuck on ${p.unitId || "a unit check"}` : `${p.skillId}${p.seed !== null ? ` (seed ${p.seed})` : ""}`, note: p.note })),
    tuneUps: summary.tuneUps.map((t) => ({ skillId: t.skillId, title: t.title })),
    recentChecks: snap.attempts.slice(0, 5).map((a) => ({ label: `${a.assessmentId} ${MODE_TEXT[a.mode]} · Form ${a.form} · ${fmtDate(a.createdAt)}`, score: `${scoreText(a.score)}/${a.total} (${pct(a.pct)})` }))
  };
  const portfolio: PortfolioData = {
    courseTitle: module.config.title,
    studentName: name,
    totalSkills,
    proficient: summary.proficient,
    verified: summary.verified,
    rows: snap.attempts.map((a) => ({ assessment: `${a.assessmentId} ${MODE_TEXT[a.mode]}`, form: a.form, score: `${scoreText(a.score)} / ${a.total}`, pct: pct(a.pct), date: fmtDate(a.createdAt) }))
  };

  return (
    <div class="stack-md">
      <NeedsAttention api={api} snap={snap} module={module} summary={summary} onSaved={props.onSaved} onSeeTest={props.onSeeTest} />

      <section class="student-progress-block" data-testid="weekly-goal">
        <h3>Weekly Goal</h3>
        {savedGoal && !editing ? (
          <div class="row-between">
            <div>
              <div class="student-goal-text">{savedGoal}</div>
              {age && goalSetAt ? (
                <div class="muted">
                  Set {fmtDate(goalSetAt)} · active {activeDaysSince(summary.state, goalSetAt)} {activeDaysSince(summary.state, goalSetAt) === 1 ? "day" : "days"} since then
                  {age.stale ? <strong> · {age.days} days old, may need a new goal</strong> : null}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              onClick={() => {
                setGoal(savedGoal);
                setStatus("");
                setEditing(true);
              }}
            >
              Change goal
            </button>
          </div>
        ) : (
          <>
            {savedGoal ? null : <p class="muted">No weekly goal set for this course.</p>}
            <div class="student-goal-row">
              <input type="text" maxLength={240} value={goal} placeholder="e.g., Finish Unit 2 and 15 minutes of daily drills" onInput={(e) => setGoal((e.currentTarget as HTMLInputElement).value)} aria-label="Weekly goal" />
              <button type="button" class="btn btn-primary btn-sm" onClick={() => void saveGoal()}>
                Save Goal
              </button>
              {editing ? (
                <button type="button" class="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              ) : null}
            </div>
          </>
        )}
        <Status text={status} />
      </section>

      {module.studyPlan ? <StudentPlan key={`${snap.student.userId}|${snap.courseId}`} api={api} snap={snap} module={module} summary={summary} now={props.now} onSaved={props.onSaved} /> : null}

      <ExtraTime api={api} snap={snap} onSaved={props.onSaved} />

      <ReadinessResult module={module} summary={summary} />

      <div class="kpi-strip" data-testid="kpis">
        <Kpi label="7-day active days" value={`${summary.activeDays7} / 7`} note="Days with practice or lessons" />
        <Kpi label="Verified Mastered" value={String(summary.verified)} note={`of ${totalSkills} skills · passed a cold check`} />
        <Kpi label="Proficient" value={String(summary.proficient)} note="Awaiting a cold check (24h+ later)" />
        <Kpi label="Pins" value={String(summary.pins.length)} note={summary.pins.length ? "Ready for the check-in" : "All clear"} />
        <Kpi label="Due for tune-up" value={String(summary.tuneUps.length)} note="Verified skills now due" />
      </div>

      {activeNote ? (
        <section class="student-progress-block">
          <h3>Active Monday Morning Note</h3>
          <div class="usage-status success">{activeNote.note_text}</div>
        </section>
      ) : null}

      <section class="student-progress-block">
        <h3>Last 7 UTC days</h3>
        <div class="activity-7d-grid">
          {summary.days.map((d) => (
            <div key={d.date} class={`activity-7d-cell${d.active ? " is-active" : ""}`} title={`${d.date}: ${d.reps} reps, ${d.lessons} lessons`}>
              <span class="activity-7d-day">{d.label}</span>
              <strong>{d.reps ? d.reps : d.lessons ? `${d.lessons}L` : "—"}</strong>
              <small class="muted">{d.reps ? "reps" : d.lessons ? "lesson" : "rest"}</small>
            </div>
          ))}
        </div>
      </section>

      {summary.testPrep ? <TestPrepMentorPanels tp={summary.testPrep} /> : null}

      <section class="student-progress-block row-wrap">
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => setPrintDoc("call")}>
          Print Call Sheet
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => setPrintDoc("portfolio")}>
          Print Portfolio
        </button>
      </section>
      {printDoc ? (
        <Suspense fallback={null}>
          <MentorPrintDoc kind={printDoc} callData={callData} portfolio={portfolio} onClose={() => setPrintDoc(null)} />
        </Suspense>
      ) : null}
    </div>
  );
}

function Kpi(props: { label: string; value: string; note: string }) {
  return (
    <div class="kpi-tile">
      <span class="metric-label">{props.label}</span>
      <strong>{props.value}</strong>
      <small class="muted">{props.note}</small>
    </div>
  );
}

const LADDER_STAGE_NAMES = ["Untimed", "Soft timer", "Hard sprint", "Mock"] as const;

function TestPrepMentorPanels(props: { tp: NonNullable<MentorSummary["testPrep"]> }) {
  const { tp } = props;
  return (
    <section class="student-progress-block stack-md" data-testid="mentor-testprep-panels">
      <h3>Test-Prep Pacing, Ladder &amp; Frontier</h3>

      <div class="card-subtle stack-xs" data-testid="mentor-attempt-plan">
        <strong>Attempt Plan vs. Actual</strong>
        {tp.attemptPlan ? (
          <p style={{ margin: 0 }}>
            Plan: target {tp.attemptPlan.targetScale} (raw {tp.attemptPlan.targetRaw}) · attempt {tp.attemptPlan.attempt}, planned guesses {tp.attemptPlan.guess}
          </p>
        ) : (
          <p class="muted" style={{ margin: 0 }}>No saved attempt plan yet.</p>
        )}
        {tp.latestMock ? (
          <p class="muted" style={{ margin: 0 }}>
            Latest mock ({tp.latestMock.assessmentId}): {scoreText(tp.latestMock.score)}/{tp.latestMock.total} · attempted {tp.latestMock.answered}, quick/blank guesses {tp.latestMock.quickOrBlankGuesses}
            {tp.latestMock.timeLeftSeconds !== null ? ` · ${Math.floor(tp.latestMock.timeLeftSeconds / 60)}m ${tp.latestMock.timeLeftSeconds % 60}s left` : ""}
            {tp.latestMock.followedPlan !== null ? ` · ${tp.latestMock.followedPlan ? "Followed plan" : "Off plan"}` : ""}
          </p>
        ) : (
          <p class="muted" style={{ margin: 0 }}>No completed mock exam yet.</p>
        )}
      </div>

      <div class="card-subtle stack-xs" data-testid="mentor-band-pace">
        <strong>Time per Question vs. Position Budget</strong>
        <div class="row-wrap">
          {tp.bandPace.map((b) => (
            <span key={b.band} class={`pill ${b.medianSeconds !== null && b.medianSeconds > b.budgetSeconds * 1.2 ? "pill-amber" : "pill-slate"}`}>
              {b.label}: {b.medianSeconds !== null ? `${Math.round(b.medianSeconds)}s` : "—"} / {b.budgetSeconds}s
            </span>
          ))}
        </div>
      </div>

      <div class="card-subtle stack-xs" data-testid="mentor-frontier">
        <strong>Ready-to-Learn Skill Frontier ({tp.frontier.length})</strong>
        <div class="row-wrap">
          {tp.frontier.slice(0, 12).map((sk) => (
            <span key={sk.skillId} class={`pill ${STAGE_PILL[sk.stage]}`}>
              {sk.skillId} · {STAGE_LABEL[sk.stage]}
            </span>
          ))}
          {tp.frontier.length > 12 ? <span class="muted">+{tp.frontier.length - 12} more</span> : null}
        </div>
      </div>

      <div class="card-subtle stack-xs" data-testid="mentor-timing-ladder">
        <strong>Timing Ladder &amp; Preferences</strong>
        <div class="row-wrap">
          {LADDER_STAGE_NAMES.map((name, i) => (
            <span key={name} class="pill pill-slate">
              Stage {i} ({name}): {tp.ladderCounts[i]}
            </span>
          ))}
          <span class="pill pill-indigo">Calc: {tp.preferences.calcPreference ?? "desmos"}</span>
          {tp.preferences.timerOff ? <span class="pill pill-amber">Timer Off</span> : null}
          {tp.preferences.ladderHold ? <span class="pill pill-amber">Ladder Hold</span> : null}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------- units & skills

function UnitsTab(props: { api: StaffApi; snap: StudentSnapshot; module: CourseModule; summary: MentorSummary; onSaved: () => Promise<void> }) {
  const { api, snap, module, summary } = props;
  const config = module.config;
  const access = studentAccess(config, snap, summary.state);
  const [status, setStatus] = useState("");
  const studentId = snap.student.userId;

  const act = async (label: string, p: Promise<import("../../sync/api.ts").ApiResult<unknown>>) => {
    setStatus(`${label}…`);
    const res = await safeCall(p);
    if (res.ok) {
      setStatus(`${label}: done.`);
      await props.onSaved();
    } else setStatus(errorText(res, `${label} failed.`));
  };

  return (
    <div class="stack-md">
      <section class="student-progress-block" data-testid="unit-access">
        <h3>Units (what the student sees)</h3>
        {config.units.map((u) => {
          const a = access.find((x) => x.unitId === u.id);
          const override = snap.unitOverrides.find((o) => o.unitId === u.id);
          const gateId = u.gateAssessmentId ?? u.id;
          return (
            <div key={u.id} class="unit-access-row" data-unit={u.id} data-unlocked={a?.unlocked ? "true" : "false"}>
              <div>
                <strong>{u.title}</strong>{" "}
                <span class={`pill ${a?.unlocked ? "pill-teal" : "pill-slate"}`}>{a ? ACCESS_TEXT[a.reason] : "Locked"}</span>
                {a && !a.unlocked && a.blockedBy.length ? <span class="muted"> · needs {a.blockedBy.join(", ")}</span> : null}
                {a?.gate.attempts ? (
                  <span class="muted">
                    {" "}
                    · check {a.gate.passed ? "passed" : `best ${pct(a.gate.bestPct)}`} ({a.gate.attempts} tries)
                  </span>
                ) : null}
                {override?.reason ? <div class="muted">Override note: {override.reason}</div> : null}
              </div>
              <div class="row-wrap">
                {!a?.unlocked || override?.state === "locked" ? (
                  <button type="button" class="btn btn-secondary btn-sm" onClick={() => void act(`Unlock ${u.id}`, api.setOverride({ studentId, courseId: config.id, unitId: u.id, state: "unlocked", reason: "Unlocked from Mentor View" }))}>
                    Unlock
                    <span class="sr-only">{` ${u.title}`}</span>
                  </button>
                ) : null}
                {a?.unlocked && override?.state !== "locked" ? (
                  <button type="button" class="btn btn-ghost btn-sm" onClick={() => void act(`Lock ${u.id}`, api.setOverride({ studentId, courseId: config.id, unitId: u.id, state: "locked", reason: "Locked from Mentor View" }))}>
                    Lock
                    <span class="sr-only">{` ${u.title}`}</span>
                  </button>
                ) : null}
                {override ? (
                  <button type="button" class="btn btn-ghost btn-sm" onClick={() => void act(`Clear override on ${u.id}`, api.clearOverride({ studentId, courseId: config.id, unitId: u.id }))}>
                    Clear override
                  </button>
                ) : null}
                {a?.testOut.used ? (
                  <button type="button" class="btn btn-ghost btn-sm" onClick={() => void act(`Reset Test-Out ${gateId}`, api.resetChallenge({ studentId, courseId: config.id, assessmentId: gateId }))}>
                    Reset Test-Out
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
        <Status text={status} />
        <p class="muted mentor-layout-note">Locks and unlocks apply on the student's next sync. Reset Test-Out deletes the recorded attempt, for genuine glitches only.</p>
      </section>

      <TutorTests api={api} snap={snap} module={module} summary={summary} unitsPassed={access.filter((a) => a.gate.passed).length} onSaved={props.onSaved} />

      <section class="student-progress-block">
        <h3>Skills</h3>
        {summary.skills.length === 0 ? (
          <p class="muted">No practiced skills yet.</p>
        ) : (
          <div class="table-scroll" tabIndex={0} role="group" aria-label="Table; scrolls sideways on a small screen">
            <table class="roster-table" data-testid="skill-table">
              <thead>
                <tr>
                  <th scope="col">Skill</th>
                  <th scope="col">Stage</th>
                  <th scope="col">Reps</th>
                  <th scope="col">Accuracy</th>
                  <th scope="col">Top watch-out</th>
                  <th scope="col">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {summary.skills.map((r) => (
                  <tr key={r.skillId} data-skill={r.skillId}>
                    <td class="mono-cell">
                      {r.skillId} <span class="muted"><RichText text={r.title} /></span>
                    </td>
                    <td>
                      <span class={`pill ${STAGE_PILL[r.stage]}`}>{STAGE_LABEL[r.stage]}</span>
                      {r.pendingColdChecks > 0 ? <span class="muted"> · {r.pendingColdChecks} cold checks left</span> : null}
                      {r.needsReview ? <span class="muted"> · needs review</span> : null}
                    </td>
                    <td>{r.reps}</td>
                    <td>{pct(r.accuracy)}</td>
                    <td class="muted">{r.topMisconception ? (module.watchoutLabels?.[r.topMisconception] ?? humanizeTag(r.topMisconception)) : "—"}</td>
                    <td class="muted">{fmtDate(r.lastSeen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const TEST_STATE = { closed: ["Closed", "pill-slate"], open: ["Open to the student", "pill-teal"], taken: ["Taken", "pill-indigo"] } as const;

/** Midterm and finals: the tutor opens one for this student, for one attempt at a time. */
function TutorTests(props: { api: StaffApi; snap: StudentSnapshot; module: CourseModule; summary: MentorSummary; unitsPassed: number; onSaved: () => Promise<void> }) {
  const { api, snap, module } = props;
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const tests = tutorTests(module.config);
  if (tests.length === 0) return null;
  const boot = snapshotBoot(snap);

  const run = async (done: string, call: () => Promise<import("../../sync/api.ts").ApiResult<unknown>>) => {
    setBusy(true);
    setStatus("Saving…");
    const res = await safeCall(call());
    if (res.ok) await props.onSaved();
    setStatus(res.ok ? done : errorText(res, "Could not save the change."));
    setBusy(false);
  };

  return (
    <section class="student-progress-block" data-testid="tutor-tests">
      <h3>Midterm and final</h3>
      <p class="muted">
        Unit checks passed: {props.unitsPassed} of {module.config.units.length}
      </p>
      {tests.map((t) => {
        const { state } = tutorTestStatus(t.id, boot);
        const last = snap.attempts.find((a) => a.assessmentId === t.id && a.mode === "standard");
        const scaled = last ? (testRecord(props.summary.state, last.id)?.scaledScore ?? null) : null;
        const key = { studentId: snap.student.userId, courseId: module.config.id, unitId: t.id };
        return (
          <div key={t.id} class="unit-access-row" data-test={t.id} data-state={state}>
            <div>
              <strong>{t.title}</strong> <span class={`pill ${TEST_STATE[state][1]}`}>{TEST_STATE[state][0]}</span>
              {last ? (
                <div class="muted">
                  Last score {scoreText(last.score)}/{last.total} ({pct(last.pct)}){scaled !== null ? ` · estimated ${scaled}` : ""} · {fmtDate(last.createdAt)}
                </div>
              ) : null}
            </div>
            <div class="row-wrap">
              {state === "open" ? (
                <button type="button" class="btn btn-ghost btn-sm" disabled={busy} onClick={() => void run(`${t.title} is closed.`, () => api.clearOverride(key))}>
                  Close
                </button>
              ) : (
                <button
                  type="button"
                  class="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={() => void run(`${t.title} is open for one attempt.`, () => api.setOverride({ ...key, state: "unlocked", reason: "Opened from Mentor View" }))}
                >
                  {state === "taken" ? "Open again (new version)" : "Open for this student"}
                </button>
              )}
            </div>
          </div>
        );
      })}
      <Status text={status} />
      <p class="muted mentor-layout-note">
        Each opening allows one attempt. A student already in the course can reload the page to see it. To print a paper version, use the Print card on the{" "}
        <a href={studyHref(module.config.id)} target="_blank" rel="noopener noreferrer">
          Study Desk
        </a>
        , then record the score under Checks.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------- checks

function ChecksTab(props: { api: StaffApi; snap: StudentSnapshot; module: CourseModule; summary: MentorSummary; initialOpen: string | null; onSaved: () => Promise<void> }) {
  const { snap, module } = props;
  const [open, setOpen] = useState<string | null>(props.initialOpen ?? snap.attempts[0]?.id ?? null);
  const unitChecks = new Set(module.config.units.map((u) => u.gateAssessmentId ?? u.id));
  const titles = new Map(module.config.assessments.map((a) => [a.id, a.title]));
  return (
    <div class="stack-md">
      <section class="student-progress-block" data-testid="attempts">
        <h3>Checks ({snap.attempts.length})</h3>
        {snap.attempts.length === 0 ? <p class="muted">No checks taken yet.</p> : null}
        {snap.attempts.map((a) => (
          <div key={a.id} class="card-subtle stack-xs" data-attempt={a.id}>
            <div class="row-between">
              <span>
                <strong>{titles.get(a.assessmentId) ?? a.assessmentId}</strong> · {MODE_TEXT[a.mode]} · Form {a.form} · {fmtDate(a.createdAt)}
              </span>
              <span class="row-wrap">
                {unitChecks.has(a.assessmentId) && a.mode === "standard" && !a.passedGate ? <span class="pill pill-crimson">Not passed</span> : null}
                {a.timeMult && a.timeMult !== 1 ? <span class="pill pill-indigo">{a.timeMult}× time</span> : null}
                <span class={`pill ${a.passedGate ? "pill-teal" : "pill-slate"}`}>
                  {scoreText(a.score)}/{a.total} ({pct(a.pct)})
                </span>
                <button type="button" class="btn btn-ghost btn-sm" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}>
                  {open === a.id ? "Hide" : "Details"}
                  <span class="sr-only">{` for ${titles.get(a.assessmentId) ?? a.assessmentId}, ${fmtDate(a.createdAt)}`}</span>
                </button>
              </span>
            </div>
            {open === a.id ? <AttemptDetail attempt={a} courseId={snap.courseId} module={module} state={props.summary.state} /> : null}
          </div>
        ))}
      </section>
      {(snap.writtenExplanations?.length ?? 0) > 0 ? (
        <section class="student-progress-block" data-testid="student-explanations">
          <h3>Written Explanations ({snap.writtenExplanations!.length})</h3>
          {snap.writtenExplanations!.map((e) => (
            <div key={e.id} class="card-subtle stack-xs">
              <div class="row-between">
                <span>
                  <strong>{e.unitId}</strong> · Version {e.versionId} · {e.mode === "paper" ? "Paper" : "Typed"}
                  {e.revisionCount > 0 ? " · Revised" : ""}
                </span>
                <span class="row-wrap">
                  <span class="pill pill-slate">
                    Student: {e.studentScore !== null ? `${e.studentScore}/${e.maxPoints}` : "—"}
                  </span>
                  <span class={`pill ${e.tutorStatus === "scored" ? "pill-teal" : "pill-amber"}`}>
                    {e.tutorStatus === "scored" && e.tutorScore !== null ? `Tutor: ${e.tutorScore}/${e.maxPoints}` : "Needs tutor score"}
                  </span>
                </span>
              </div>
              {e.responseText ? <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{e.responseText}</p> : null}
              {e.revisionText ? (
                <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                  <strong>Revision:</strong> {e.revisionText}
                </p>
              ) : null}
              <small class="muted">
                Submitted {fmtDateTime(e.submittedAt)}
                {e.tutorScoredAt ? ` · Scored ${fmtDateTime(e.tutorScoredAt)}` : ""}
                {e.seenOnPaper ? " · Seen on paper" : ""}
                {e.tutorComment ? ` · Note: ${e.tutorComment}` : ""}
              </small>
            </div>
          ))}
        </section>
      ) : null}
      <PortfolioEntry {...props} />
    </div>
  );
}

/**
 * Pacing Bottleneck Radar + per-item tiles. A tile opens the exact question from the student's saved record; tests
 * taken before questions were saved link to a rebuild in the Call Pen instead.
 */
function AttemptDetail(props: { attempt: SnapshotAttempt; courseId: string; module: CourseModule; state: MentorSummary["state"] }) {
  const items = props.attempt.items;
  const [shown, setShown] = useState<number | null>(null);
  const record = testRecord(props.state, props.attempt.id);
  const saved = useMemo(() => items.map((_, k) => (record?.questions ? reviewQuestion(record, k, props.module.engine) : null)), [props.attempt.id, record]);
  const open = shown === null ? null : saved[shown];
  if (items.length === 0) return <p class="muted">No item detail was recorded.</p>;
  const pace = pacingSummary(items.map((it) => ({ s: it.s, sd: it.sd, a: it.a, ok: it.ok, tag: it.tag ?? "", ms: it.ms, fl: !!it.fl, err: (it.err ?? "") as "" })));
  const maxMs = Math.max(1, ...items.map((i) => i.ms));
  return (
    <div class="stack-xs" data-testid="attempt-detail">
      <span class="muted">
        Median {Math.round(pace.medianMs / 1000)}s · correct {pace.avgCorrectMs === null ? "—" : `${Math.round(pace.avgCorrectMs / 1000)}s`} avg · missed{" "}
        {pace.avgMissedMs === null ? "—" : `${Math.round(pace.avgMissedMs / 1000)}s`} avg
      </span>
      {pace.slowCorrect.length ? <span data-testid="slow-correct">Accurate but slow: {pace.slowCorrect.map((r) => `Q${r.pos + 1} (${r.skillId})`).join(", ")}</span> : null}
      <div class="pacing-bars" aria-hidden="true">
        {items.map((it, k) => (
          <span key={k} class={`pacing-bar ${it.ok ? "ok" : "miss"}`} style={{ height: `${Math.max(6, Math.round((it.ms / maxMs) * 100))}%` }} title={`Q${k + 1}: ${Math.round(it.ms / 1000)}s`} />
        ))}
      </div>
      <div class="attempt-items">
        {items.map((it, k) => {
          const label = (
            <>
              <span aria-hidden="true">{it.ok ? "✓" : "✗"} </span>
              <span class="sr-only">{it.ok ? "Correct: " : "Missed: "}</span>
              <span>
                Q{k + 1} · {it.s} · {Math.round(it.ms / 1000)}s{it.ok ? "" : ` · "${it.a || "blank"}"`}
                {it.err ? ` · ${AUDIT_TEXT[it.err] ?? it.err}` : ""}
                {it.fl ? " · marked" : ""}
              </span>
            </>
          );
          return saved[k]?.exact && saved[k]?.problem ? (
            <button key={k} type="button" class={`attempt-item ${it.ok ? "is-ok" : "is-miss"}`} aria-expanded={shown === k} onClick={() => setShown(shown === k ? null : k)}>
              {label}
            </button>
          ) : (
            <a key={k} class={`attempt-item ${it.ok ? "is-ok" : "is-miss"}`} href={studyHref(props.courseId, reviewLink(it.s, it.sd))} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          );
        })}
      </div>
      {!record?.questions ? <span class="muted">This test was taken before the app saved each question, so a link may open a different question from the one the student saw.</span> : null}
      {open?.problem && shown !== null ? (
        <div class="card-subtle" data-testid="attempt-question">
          <ReviewItem key={shown} problem={open.problem} submitted={{ answer: items[shown]!.a, ok: items[shown]!.ok, tag: items[shown]!.tag ?? "", ms: items[shown]!.ms, err: "" }} />
        </div>
      ) : null}
    </div>
  );
}

function PortfolioEntry(props: { api: StaffApi; snap: StudentSnapshot; onSaved: () => Promise<void> }) {
  const [key, setKey] = useState("FINAL-PORTFOLIO");
  const [score, setScore] = useState("");
  const [total, setTotal] = useState("");
  const [status, setStatus] = useState("");
  const save = async () => {
    const sc = Number(score);
    const tot = Number(total);
    if (score.trim() === "" || total.trim() === "" || !Number.isFinite(sc) || !Number.isFinite(tot) || tot <= 0 || sc < 0) {
      setStatus("Enter a valid score and total.");
      return;
    }
    setStatus("Saving…");
    const res = await safeCall(props.api.portfolio({ userId: props.snap.student.userId, courseId: props.snap.courseId, assessmentKey: key.trim() || "FINAL-PORTFOLIO", score: sc, total: tot }));
    if (res.ok) {
      setStatus("Proctored score saved.");
      setScore("");
      setTotal("");
      await props.onSaved();
    } else setStatus(errorText(res, "Could not save the score."));
  };
  return (
    <section class="student-inline-form stack-xs">
      <strong>Record a Proctored / Portfolio Score</strong>
      <div class="row-wrap">
        <input type="text" class="input-sm" value={key} onInput={(e) => setKey((e.currentTarget as HTMLInputElement).value)} aria-label="Assessment key" />
        <input type="number" class="input-sm" min="0" placeholder="Score" value={score} onInput={(e) => setScore((e.currentTarget as HTMLInputElement).value)} aria-label="Score" />
        <input type="number" class="input-sm" min="1" placeholder="Total" value={total} onInput={(e) => setTotal((e.currentTarget as HTMLInputElement).value)} aria-label="Total" />
        <button type="button" class="btn btn-primary btn-sm" onClick={() => void save()}>
          Save Score
        </button>
      </div>
      <Status text={status} />
    </section>
  );
}

// ---------------------------------------------------------------------------------------------- pins

function PinsTab(props: { api: StaffApi; snap: StudentSnapshot; summary: MentorSummary; onSaved: () => Promise<void> }) {
  const { api, snap, summary } = props;
  const [status, setStatus] = useState("");
  const resolve = async (pinId: string) => {
    setStatus("Resolving…");
    const res = await safeCall(api.updateGoal(snap.student.userId, { courseId: snap.courseId, resolvePinId: pinId, baseRevision: snap.revision }));
    if (res.ok || res.status === 409) {
      setStatus(res.ok ? "Pin resolved." : "The student synced newer progress. Refreshing…");
      await props.onSaved();
    } else setStatus(errorText(res, "Could not resolve the pin."));
  };
  return (
    <div class="stack-md">
      <section class="student-progress-block" data-testid="pin-queue">
        <h3>Pin Queue ({summary.pins.length})</h3>
        {summary.pins.length === 0 ? <p class="muted">No open pins for this course.</p> : null}
        {summary.pins.map((p) => (
          <div key={p.id} class="row-between card-subtle" data-pin={p.source}>
            <div>
              <strong>
                {p.source === "gate_stuck" ? <span class="pill pill-crimson">Stuck on {p.unitId || "a check"}</span> : p.skillId}
                {p.seed !== null ? ` (seed ${p.seed})` : ""}
              </strong>
              <div class="muted">{p.note || "No student note"}</div>
              <small class="muted">{fmtDateTime(p.createdAt)}</small>
            </div>
            <div class="row-wrap">
              {p.skillId && p.seed !== null ? (
                <a class="btn btn-secondary btn-sm" href={studyHref(snap.courseId, reviewLink(p.skillId, p.seed))} target="_blank" rel="noopener noreferrer">
                  Open Call Pen ↗
                </a>
              ) : null}
              {p.assessmentId ? (
                <button type="button" class="btn btn-ghost btn-sm" onClick={() => void clearAlert(api, snap, p.assessmentId!, setStatus, props.onSaved)}>
                  Clear alert
                  <span class="sr-only">{` for ${p.unitId || "this check"}`}</span>
                </button>
              ) : null}
              {p.resolvable ? (
                <button type="button" class="btn btn-ghost btn-sm" onClick={() => void resolve(p.id)}>
                  Resolve
                  <span class="sr-only">{` the pin on ${p.skillId}`}</span>
                </button>
              ) : null}
            </div>
          </div>
        ))}
        <Status text={status} />
      </section>
      <section class="student-progress-block">
        <h3>Tune-Up Radar ({summary.tuneUps.length})</h3>
        {summary.tuneUps.length === 0 ? (
          <p class="muted">No Verified skills are due for review.</p>
        ) : (
          <div class="row-wrap">
            {summary.tuneUps.slice(0, 12).map((t) => (
              <span key={t.skillId} class="pill pill-amber">
                {t.skillId} · due {fmtDate(t.dueAt)}
              </span>
            ))}
          </div>
        )}
      </section>
      {summary.resolvedPins.length ? (
        <section class="student-progress-block">
          <h3>Resolved Pins ({summary.resolvedPins.length})</h3>
          {summary.resolvedPins.slice(0, 8).map((p) => (
            <div key={p.id} class="row-between card-subtle">
              <span class="muted">
                {p.skillId} {p.seed !== null ? `(seed ${p.seed})` : ""} — {p.note || "No note"}
              </span>
              <small class="muted">Resolved {fmtDate(p.resolvedAt)}</small>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- activity

function ActivityTab(props: { snap: StudentSnapshot }) {
  const [type, setType] = useState("ALL");
  const events = props.snap.events.filter((e) => type === "ALL" || e.event_type === type);
  return (
    <section class="student-progress-block">
      <div class="row-between">
        <h3>Recent Learning Events ({props.snap.events.length})</h3>
        <select value={type} onChange={(e) => setType((e.currentTarget as HTMLSelectElement).value)} aria-label="Filter event type">
          {["ALL", "Lesson", "Practice", "Drill", "Pin", "Test"].map((t) => (
            <option key={t} value={t}>
              {t === "ALL" ? "All types" : t}
            </option>
          ))}
        </select>
      </div>
      {events.length === 0 ? (
        <p class="muted">No learning events for this filter.</p>
      ) : (
        <div class="table-scroll" tabIndex={0} role="group" aria-label="Table; scrolls sideways on a small screen">
          <table class="roster-table">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Type</th>
                <th scope="col">Skill</th>
                <th scope="col">Device</th>
                <th scope="col">Reps / Acc</th>
                <th scope="col">Watch-out</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td class="muted">{fmtDateTime(e.created_at)}</td>
                  <td>
                    <span class="pill pill-slate">{e.event_type}</span>
                  </td>
                  <td class="mono-cell">{e.sub_skill || "—"}</td>
                  <td class="muted">{e.device || "Desktop"}</td>
                  <td>{e.reps ? `${e.reps} · ${pct(e.accuracy ?? null)}` : pct(e.accuracy ?? null)}</td>
                  <td class="muted">{e.top_misconception || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------------------------- notes

function NotesTab(props: { api: StaffApi; snap: StudentSnapshot; onSaved: () => Promise<void> }) {
  const { api, snap } = props;
  const [text, setText] = useState("");
  const [scope, setScope] = useState(snap.courseId || "ALL");
  const [status, setStatus] = useState("");
  const send = async () => {
    if (!text.trim()) {
      setStatus("Write a note before sending.");
      return;
    }
    setStatus("Saving…");
    const res = await safeCall(api.postNote({ userId: snap.student.userId, courseId: scope, noteText: text.trim() }));
    if (res.ok) {
      setText("");
      setStatus("Monday Morning Note sent.");
      await props.onSaved();
    } else setStatus(errorText(res, "Could not send the note."));
  };
  const deactivate = async (id: string) => {
    const res = await safeCall(api.deactivateNote(id));
    if (res.ok) await props.onSaved();
    else setStatus(errorText(res, "Could not deactivate the note."));
  };
  return (
    <div class="stack-md">
      <section class="student-progress-block">
        <h3>Monday Morning Note</h3>
        <p class="muted">Shown as a focus banner at the top of the student's Study Desk until they dismiss it or you replace it.</p>
        <textarea rows={3} maxLength={600} value={text} placeholder="A short, encouraging focus note…" onInput={(e) => setText((e.currentTarget as HTMLTextAreaElement).value)} aria-label="Note text" />
        <div class="row-wrap student-note-actions">
          <select value={scope} onChange={(e) => setScope((e.currentTarget as HTMLSelectElement).value)} aria-label="Where the note shows">
            {snap.courseId ? <option value={snap.courseId}>Show in this course</option> : null}
            <option value="ALL">Show in all courses</option>
          </select>
          <button type="button" class="btn btn-primary btn-sm" onClick={() => void send()}>
            Send Note
          </button>
        </div>
        <Status text={status} />
      </section>
      <section class="student-progress-block" data-testid="note-history">
        <h3>Recent Notes</h3>
        {snap.notes.length === 0 ? <p class="muted">No notes sent yet.</p> : null}
        {snap.notes.map((n) => {
          const active = Number(n.active) === 1 && !n.dismissed_at;
          return (
            <div key={n.id} class="row-between card-subtle">
              <div>
                <div>{n.note_text}</div>
                <small class="muted">
                  {n.course_id === "ALL" ? "All courses" : n.course_id} · Sent {fmtDateTime(n.created_at)}
                  {n.dismissed_at ? ` · Dismissed ${fmtDate(n.dismissed_at)}` : active ? " · Active" : " · Inactive"}
                </small>
              </div>
              {active ? (
                <button type="button" class="btn btn-ghost btn-sm" onClick={() => void deactivate(n.id)}>
                  Deactivate
                </button>
              ) : null}
            </div>
          );
        })}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- reports

const SURFACE_TEXT: Record<string, string> = { study: "Practice", drill: "Drill", exam: "Exam", print: "Print", review: "Review" };

function Reports(props: { api: StaffApi }) {
  const [status, setStatus] = useState<ReportStatus>("open");
  const [reports, setReports] = useState<StaffReport[] | null>(null);
  const root = useRef<HTMLElement>(null);
  useKeepPlace(root, [reports]);
  const [error, setError] = useState("");
  const load = async () => {
    const res = await safeCall(props.api.reports(status));
    if (res.ok && res.data) {
      setReports(res.data.reports);
      setError("");
    } else setError(errorText(res, "Could not load problem reports."));
  };
  useEffect(() => {
    setReports(null);
    void load();
  }, [status]);
  const move = async (id: string, next: ReportStatus) => {
    const res = await safeCall(props.api.updateReport(id, next));
    if (res.ok) setReports((list) => (list ?? []).filter((r) => r.id !== id));
    else setError(errorText(res, "Could not update the report."));
  };
  return (
    <section ref={root} class="card stack-md" data-testid="reports">
      <div class="row-between">
        <div class="desk-nav-tabs" role="tablist" onKeyDown={onTabListKeys} aria-label="Report status">
          {(["open", "reviewed", "resolved"] as const).map((s) => (
            <button key={s} type="button" role="tab" aria-selected={status === s} class={`desk-nav-tab${status === s ? " active" : ""}`} onClick={() => setStatus(s)}>
              {s[0]!.toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => void load()}>
          Refresh
        </button>
      </div>
      {error ? (
        <p class="usage-status error" role="alert">
          {error}
        </p>
      ) : null}
      {reports === null ? (error ? null : <p class="muted">Loading…</p>) : reports.length === 0 ? <p class="muted">No {status} reports.</p> : null}
      {(reports ?? []).map((r) => (
        <div key={r.id} class="card-subtle stack-xs" data-report={r.id}>
          <div class="row-between">
            <span>
              <strong>{r.skillId}</strong> · seed {r.seed} · {r.courseId} · {SURFACE_TEXT[r.surface] ?? r.surface} · {r.studentName}
            </span>
            <small class="muted">{fmtDateTime(r.createdAt)}</small>
          </div>
          {r.note ? <div>{r.note}</div> : null}
          {r.studentInput || r.expectedAnswer ? (
            <div class="muted">
              Answered "{r.studentInput || "blank"}" · key "{r.expectedAnswer || "—"}"
            </div>
          ) : null}
          <div class="row-wrap">
            <a class="btn btn-secondary btn-sm" href={studyHref(r.courseId, reviewLink(r.skillId, r.seed))} onClick={onLinkClick}>
              Open in Call Pen
            </a>
            {status !== "reviewed" ? (
              <button type="button" class="btn btn-ghost btn-sm" onClick={() => void move(r.id, "reviewed")}>
                Mark reviewed
              </button>
            ) : null}
            {status !== "resolved" ? (
              <button type="button" class="btn btn-ghost btn-sm" onClick={() => void move(r.id, "resolved")}>
                Resolve
              </button>
            ) : (
              <button type="button" class="btn btn-ghost btn-sm" onClick={() => void move(r.id, "open")}>
                Reopen
              </button>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
