/**
 * Study Desk: unit map sidebar + Today's Session (tutor note, Recovery, Warm-Up, Lesson, Practice, phone QR,
 * Personal Watch-Outs), the 7-part Lesson, and Practice. Assessments open the exam route (checkpoint 2D).
 */
import { useEffect, useMemo, useState } from "preact/hooks";
import type { CourseModule, Lesson } from "@vdm/contracts";
import { buildWarmUpQueue, type QueueItem } from "@vdm/math-kernel";
import { LessonView } from "../../lessons/LessonView.tsx";
import { applyRep, humanizeTag, localDayKey, markLessonDone, pendingTutorAlerts, topWatchouts, unlockedCandidates } from "../../learn/progress.ts";
import type { CourseSync } from "../../sync/client.ts";
import { currentUnitId, useCourseData, type CourseData } from "../course-data.ts";
import { onLinkClick, routePath } from "../router.ts";
import { useSessionUser } from "../services.tsx";
import { PhoneQr } from "./PhoneQr.tsx";
import { PracticeRunner, type PracticeMode } from "./PracticeRunner.tsx";
import { examHref, UnitMap } from "./UnitMap.tsx";

export type StudyTab = "today" | "lesson" | "practice";

export interface StudyDeskProps {
  module: CourseModule;
  sync: CourseSync;
  initialTab?: StudyTab;
  mathLoader?: () => Promise<boolean>;
  now?: () => number;
  /** Absolute origin for the phone QR link (defaults to `location.origin`). */
  origin?: string;
}

/** Session runs launched from Today (warm-up, review, recovery) replace the tab body until they end. */
type Run = { key: number; mode: PracticeMode } | null;

export function StudyDesk(props: StudyDeskProps) {
  const { module, sync } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const user = useSessionUser();
  const data = useCourseData(module, sync, user);
  const unitId = currentUnitId(module, data);
  const unit = config.units.find((u) => u.id === unitId) ?? config.units[0]!;
  const [tab, setTab] = useState<StudyTab>(props.initialTab ?? "today");
  const [skillId, setSkillId] = useState<string>(() => {
    const saved = data.meta.activeSkill;
    return typeof saved === "string" && data.skills.has(saved) ? saved : (unit.skills[0]?.id ?? "");
  });
  const [run, setRun] = useState<Run>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Stuck-student alert: queue each gate_stuck Pin once (the event id is deterministic server-side too).
  useEffect(() => {
    if (!user) return;
    const sent = Array.isArray(data.meta.sentAlerts) ? (data.meta.sentAlerts as string[]) : [];
    const alerts = pendingTutorAlerts({ config, attempts: data.boot.recentAttempts, userId: user.id, now: now(), alreadySent: sent });
    if (alerts.length === 0) return;
    for (const ev of alerts) sync.enqueueEvent(ev);
    sync.updateMeta({ sentAlerts: [...sent, ...alerts.map((e) => e.eventId as string)].slice(-50) });
  }, [data.boot.recentAttempts, user?.id]);

  // A skill in a unit that is (now) locked falls back to the current unit's first skill.
  const activeInfo = data.skills.get(skillId);
  const activeUnlocked = !!activeInfo && !!data.access.find((a) => a.unitId === activeInfo.unitId)?.unlocked;
  const activeSkill = activeUnlocked ? skillId : (unit.skills[0]?.id ?? "");

  function selectSkill(id: string, unit: string) {
    setSkillId(id);
    setRun(null);
    setMobileOpen(false);
    sync.updateMeta({ currentUnit: unit, activeSkill: id });
    if (tab === "today") setTab("lesson");
  }

  function openTab(t: StudyTab) {
    setRun(null);
    setTab(t);
  }

  function startRun(mode: PracticeMode) {
    setRun({ key: now(), mode });
    setTab("practice");
  }

  const activeTitle = data.skills.get(activeSkill)?.title ?? "";

  return (
    <div class="desk-shell" data-testid="study-desk">
      <button type="button" class="mobile-curriculum-toggle no-print" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
        Units & Skills · {activeSkill ? `${activeSkill}: ${activeTitle}` : "Browse"} <span>{mobileOpen ? "▴" : "▾"}</span>
      </button>
      <aside class={`card desk-sidebar no-print${mobileOpen ? "" : " mobile-collapsed"}`}>
        <UnitMap
          config={config}
          state={data.state}
          access={data.access}
          activeSkillId={activeSkill}
          currentUnit={unitId}
          onSelectSkill={selectSkill}
          onRecovery={(u) => startRun({ kind: "recovery", unitId: u })}
        />
      </aside>
      <div class="stack-md">
        <div class="desk-nav-tabs no-print" role="tablist" aria-label="Study Desk">
          {(["today", "lesson", "practice"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} class={`desk-tab${tab === t ? " active" : ""}`} onClick={() => openTab(t)}>
              {t === "today" ? "Today's Session" : t === "lesson" ? "Lesson" : "Practice"}
            </button>
          ))}
        </div>
        {tab === "today" ? (
          <TodayTab {...props} data={data} unitId={unitId} activeSkill={activeSkill} onTab={openTab} onRun={startRun} />
        ) : tab === "lesson" ? (
          <LessonTab {...props} skillId={activeSkill} onPractice={() => openTab("practice")} />
        ) : run ? (
          <PracticeRunner
            key={run.key}
            module={module}
            sync={sync}
            data={data}
            mode={run.mode}
            onExit={() => openTab("today")}
            onOpenLesson={(id) => {
              setSkillId(id);
              openTab("lesson");
            }}
            {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
            {...(props.now ? { now: props.now } : {})}
          />
        ) : activeSkill ? (
          <PracticeRunner
            key={`skill:${activeSkill}`}
            module={module}
            sync={sync}
            data={data}
            mode={{ kind: "skill", skillId: activeSkill }}
            onOpenLesson={() => openTab("lesson")}
            {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
            {...(props.now ? { now: props.now } : {})}
          />
        ) : (
          <div class="card muted">Pick a skill from the unit map to practice.</div>
        )}
      </div>
    </div>
  );
}

function TodayTab(
  props: StudyDeskProps & {
    data: CourseData;
    unitId: string;
    activeSkill: string;
    onTab: (t: StudyTab) => void;
    onRun: (m: PracticeMode) => void;
  }
) {
  const { module, sync, data } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const note = data.boot.mentorNote;
  const recoveries = Object.values(data.state.recovery).filter((cl) => cl.items.some((it) => it.completedReps < it.requiredReps));
  const watchouts = topWatchouts(data.state);
  const labels = module.watchoutLabels ?? {};
  const diag = config.diagnostic?.enabled ? config.diagnostic : null;
  const diagDone = !!diag && data.boot.recentAttempts.some((a) => a.assessmentId === diag.assessmentId);
  const origin = props.origin ?? (typeof location !== "undefined" ? location.origin : "");
  const drillUrl = origin + routePath({ name: "drill", courseId: config.id });

  const warmUp = useMemo((): QueueItem[] => {
    const t = now();
    return buildWarmUpQueue({
      courseId: config.id,
      dayKey: localDayKey(t),
      skills: data.state.skills,
      candidates: unlockedCandidates(config, data.access),
      count: config.spiral.warmUpCount,
      now: t
    });
  }, [data]);

  return (
    <div class="stack-md">
      {note ? (
        <div class="mentor-note-banner" data-testid="mentor-note">
          <div>
            <div class="eyebrow">Tutor Note</div>
            <p class="mentor-note-text">{note.note_text}</p>
          </div>
          <button type="button" class="btn btn-sm" onClick={() => sync.dismissMentorNote(note.id)}>
            Got it
          </button>
        </div>
      ) : null}

      {recoveries.map((cl) => (
        <div key={cl.unitId} class="alert alert-warn stack-xs" data-testid={`recovery-card-${cl.unitId}`}>
          <strong>Recovery Checklist · {cl.unitId}</strong>
          <span>Finish these clean reps to unlock your retake on a fresh form ({cl.nextForm}).</span>
          <ul class="stack-xs" style={{ margin: 0 }}>
            {cl.items.map((it) => (
              <li key={it.skillId}>
                {it.skillId} {data.skills.get(it.skillId)?.title ?? ""}: {it.completedReps} / {it.requiredReps}
              </li>
            ))}
          </ul>
          <div>
            <button type="button" class="btn btn-amber btn-sm" onClick={() => props.onRun({ kind: "recovery", unitId: cl.unitId })}>
              Start Recovery Reps
            </button>
          </div>
        </div>
      ))}

      <div class="card stack-md">
        <h2 style={{ margin: 0 }}>Today's Session</h2>
        {diag && !diagDone ? (
          <div class="alert alert-info row-between">
            <div class="stack-xs">
              <strong>Start with the Placement Diagnostic</strong>
              <span>Already know some of this course? A quick baseline check opens the units you have mastered.</span>
            </div>
            <a class="btn btn-primary btn-sm" href={examHref(config.id, diag.assessmentId)} onClick={onLinkClick}>
              Start Placement Diagnostic →
            </a>
          </div>
        ) : null}
        <div class="session-steps">
          <div class="card-subtle session-step-card">
            <span class="pill pill-indigo">Step 1 · 5 min</span>
            <strong>Mixed Review Warm-Up</strong>
            <p class="muted">
              {warmUp.length > 0
                ? `${warmUp.length} blind review items from skills you have practiced, due ones first.`
                : "Practice a few skills first. Your warm-up builds from what you have learned."}
            </p>
            <button type="button" class="btn btn-primary btn-sm" disabled={warmUp.length === 0} onClick={() => props.onRun({ kind: "warmup", queue: warmUp })}>
              Start Warm-Up
            </button>
          </div>
          <div class="card-subtle session-step-card">
            <span class="pill pill-teal">Step 2</span>
            <strong>Lesson: {props.activeSkill}</strong>
            <p class="muted">{data.skills.get(props.activeSkill)?.title ?? "Pick a skill from the unit map."}</p>
            <button type="button" class="btn btn-secondary btn-sm" onClick={() => props.onTab("lesson")}>
              Open Lesson
            </button>
          </div>
          <div class="card-subtle session-step-card">
            <span class="pill pill-teal">Step 3</span>
            <strong>Mastery Practice</strong>
            <p class="muted">Focused reps with a blind Mixed Review check every {config.spiral.practiceInterleaveEvery}th rep.</p>
            <button type="button" class="btn btn-primary btn-sm" onClick={() => props.onTab("practice")}>
              Start Practice
            </button>
          </div>
          <div class="card-subtle session-step-card">
            <span class="pill pill-slate">Step 4 · Phone</span>
            <strong>Phone Drills</strong>
            <PhoneQr url={drillUrl} />
            <a class="btn btn-ghost btn-sm" href={routePath({ name: "drill", courseId: config.id })} onClick={onLinkClick}>
              Open Drills ↗
            </a>
          </div>
        </div>
      </div>

      {watchouts.length > 0 ? (
        <div class="watchout-card stack-xs" data-testid="watchouts">
          <div class="eyebrow">Your Personal Watch-Outs</div>
          {watchouts.map((w) => (
            <div key={w.tag}>
              • {labels[w.tag] ?? humanizeTag(w.tag)} ({w.count}×)
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function LessonTab(props: StudyDeskProps & { skillId: string; onPractice: () => void }) {
  const { module, sync } = props;
  const now = props.now ?? Date.now;
  const info = useMemo(() => module.config.units.flatMap((u) => u.skills.map((s) => ({ s, u }))).find((x) => x.s.id === props.skillId), [props.skillId, module]);
  const [lessons, setLessons] = useState<{ unitId: string; map: Record<string, Lesson> } | null>(null);
  const [error, setError] = useState(false);
  const unitId = info?.u.id ?? "";

  useEffect(() => {
    if (!unitId || lessons?.unitId === unitId) return;
    let live = true;
    setError(false);
    module
      .lessons(unitId)
      .then((map) => live && setLessons({ unitId, map }))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [unitId]);

  if (!info) return <div class="card muted">Pick a skill from the unit map.</div>;
  if (error) return <div class="alert alert-warn">This lesson could not load. Check your connection and try again.</div>;
  if (!lessons || lessons.unitId !== unitId) return <div class="card muted">Loading lesson…</div>;
  const lesson = lessons.map[props.skillId];
  if (!lesson) {
    return (
      <div class="card stack-sm">
        <h2 style={{ margin: 0 }}>
          {info.s.id}: {info.s.title}
        </h2>
        <p class="muted">There is no written lesson for this skill yet. Practice builds it step by step.</p>
        <div>
          <button type="button" class="btn btn-primary" onClick={props.onPractice}>
            Practice {info.s.id} →
          </button>
        </div>
      </div>
    );
  }
  return (
    <div class="card">
      <LessonView
        key={lesson.id}
        lesson={lesson}
        courseId={module.config.id}
        engine={module.engine}
        {...(module.microlabs ? { loadMicroLabs: (u: string) => module.microlabs!(u) } : {})}
        {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
        onRep={(o) => {
          if (o.result.status === "invalid" || o.result.status === "needs_format") return;
          let delta: ReturnType<typeof applyRep>["conceptDelta"] = null;
          sync.update((s) => {
            const r = applyRep(s, module.config, { skillId: o.problem.skillId, status: o.result.status, assisted: o.assisted, context: "lesson_check", now: now(), misconceptionTag: o.result.misconceptionTag ?? null });
            delta = r.conceptDelta;
            return r.state;
          });
          if (delta) sync.recordConceptDelta(delta);
        }}
        onComplete={() => {
          const already = !!sync.state().skills[props.skillId]?.lessonDone;
          sync.update((s) => markLessonDone(s, props.skillId, now()));
          if (!already) sync.enqueueEvent({ eventType: "Lesson", device: "Desktop", subSkill: props.skillId, reps: 1 });
        }}
        onPractice={props.onPractice}
      />
    </div>
  );
}
