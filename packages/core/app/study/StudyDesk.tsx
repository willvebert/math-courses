/**
 * Study Desk: unit map sidebar + Today's Session (tutor note, Recovery, Warm-Up, Lesson, Practice, phone QR,
 * Personal Watch-Outs), the 7-part Lesson, and Practice. Assessments open the exam route (checkpoint 2D).
 */
import { Suspense, lazy } from "preact/compat";
import { scoreText } from "../../exam/score-text.ts";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { AssessmentConfig, CourseConfig, CourseModule, FormulaDeckEntry, Lesson, TestDayCard } from "@vdm/contracts";
import { buildWarmUpQueue, hashSeed, isRecoveryComplete, type QueueItem } from "@vdm/math-kernel";
import { LessonView } from "../../lessons/LessonView.tsx";
import { humanizeTag, localDayKey, pendingTutorAlerts, topWatchouts, unlockedCandidates } from "../../learn/progress.ts";
import { planTarget } from "../../learn/study-plan.ts";
import { earlierLinks, linkKey, type EarlierLink } from "../../learn/earlier.ts";
import { FROM_READINESS, hasStarted, readinessLinks, readinessPlan } from "../../learn/readiness.ts";
import type { CourseSync } from "../../sync/client.ts";
import { currentUnitId, useCourseData, type CourseData } from "../course-data.ts";
import { isStaffUser } from "../../sync/session.ts";
import { PrintMenu } from "./PrintMenu.tsx";
import { onLinkClick, onNavigation, routePath } from "../router.ts";
import { tutorTestStatus } from "../../exam/openings.ts";
import { examAccess } from "../../exam/build.ts";
import { unitList } from "../exam/ReviewScore.tsx";
import { testRecord, testRecords } from "../../exam/records.ts";
import { ReviewItem } from "../review/ReviewItem.tsx";
import { useServices, useSessionUser } from "../services.tsx";
import { FormulaDeckView, formulaDeckStats } from "./FormulaDeck.tsx";
import { PhoneQr } from "./PhoneQr.tsx";
import { PracticeRunner, type PracticeMode } from "./PracticeRunner.tsx";
import { openedFromPractice, openedFromToday, parseScreen, recordScreen, savedSkill, type LookRef, type Screen, type StudyTab } from "./screen.ts";
import { lessonRecorder } from "./lesson-recorder.ts";
import { LookBack } from "./LookBack.tsx";
import { ReadinessCard, ReadinessView } from "./Readiness.tsx";
import { examHref } from "./next-step.ts";
import { StudyPlanCard } from "./StudyPlan.tsx";
import { SkillProgressLine } from "./SkillProgress.tsx";
import { UnitMap } from "./UnitMap.tsx";
import { RichText } from "../../render/RichMath.tsx";
import { isSkillOpen } from "../../learn/skill-lock.ts";
import { onTabListKeys, useKeepPlace } from "../../a11y/focus.ts";

export type { StudyTab } from "./screen.ts";

const ExplainItCard = lazy(() => import("./ExplainItCard.tsx").then((m) => ({ default: m.ExplainItCard })));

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
  const { courses } = useServices();
  const data = useCourseData(module, sync, user);
  const unitId = currentUnitId(module, data);
  const unit = config.units.find((u) => u.id === unitId) ?? config.units[0]!;
  const hasFormulaDeck = !!(config.features?.formulaDeck && module.formulaDeck);
  const hasReadiness = !!readinessPlan(config.id, courses);
  const hasTab = (t: StudyTab) => (t !== "formulas" || hasFormulaDeck) && (t !== "readiness" || hasReadiness);
  /** A Recovery run can be rebuilt from saved progress; warm-up and review runs cannot (their answers already counted). */
  const recoveryRun = (u: string | null): Run => {
    const cl = u ? sync.state().recovery[u] : undefined;
    return u && cl && !isRecoveryComplete(cl) ? { key: now(), mode: { kind: "recovery", unitId: u } } : null;
  };
  /** Only a link this skill really offers opens, whatever the address says. */
  const linkFor = (t: StudyTab, l: LookRef | null | undefined): EarlierLink | null => {
    if (!l || (t === "readiness") !== (l.from === FROM_READINESS) || (t !== "practice" && t !== "readiness")) return null;
    const links = t === "readiness" ? readinessLinks(module, courses) : earlierLinks(module, courses, l.from);
    return links.find((x) => linkKey(x) === l.to) ?? null;
  };
  const [initial] = useState(() => {
    const search = typeof location !== "undefined" ? location.search : "";
    const at = parseScreen(search);
    // "Drill My Missed Skills" from Post-Test Review arrives as ?missed=<attemptId>.
    const missed = new URLSearchParams(search).get("missed");
    const queue = missed ? missedQueue(config, sync.state(), missed) : [];
    const run: Run = queue.length > 0 ? { key: now(), mode: { kind: "review", queue } } : at?.run?.kind === "recovery" ? recoveryRun(at.run.unitId) : null;
    const tab: StudyTab = missed ? "practice" : at?.run && !run ? "today" : at && !hasTab(at.tab) ? "today" : (at?.tab ?? props.initialTab ?? "today");
    const skill = [at?.skill, typeof history !== "undefined" ? savedSkill() : null, data.meta.activeSkill].find((x): x is string => typeof x === "string" && data.skills.has(x));
    const look = !missed && linkFor(tab, at?.look) ? at!.look! : null;
    return { tab, run, look, skill: skill ?? unit.skills[0]?.id ?? "" };
  });
  const [tab, setTab] = useState<StudyTab>(initial.tab);
  const [skillId, setSkillId] = useState<string>(initial.skill);
  const [run, setRun] = useState<Run>(initial.run);
  const [look, setLook] = useState<LookRef | null>(initial.look);
  const [callPen, setCallPen] = useState(() => parseReviewParam(typeof location !== "undefined" ? location.search : "", data.skills));
  // Name the first screen in this history entry (a `?review=` link keeps its address until it is closed).
  useEffect(() => {
    if (!callPen) recordScreen(screenOf(initial.tab, initial.skill, initial.run, initial.look), { replace: true });
  }, []);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [formulaEntries, setFormulaEntries] = useState<readonly FormulaDeckEntry[]>([]);
  const [testDayCards, setTestDayCards] = useState<readonly TestDayCard[]>([]);

  useEffect(() => {
    let live = true;
    if (hasFormulaDeck) {
      module.formulaDeck!().then((xs) => live && setFormulaEntries(xs)).catch(() => undefined);
    } else setFormulaEntries([]);
    if (module.testDayCards) {
      module.testDayCards().then((xs) => live && setTestDayCards(xs)).catch(() => undefined);
    } else setTestDayCards([]);
    return () => {
      live = false;
    };
  }, [config.id, hasFormulaDeck]);

  // Stuck-student alert: queue each gate_stuck Pin once (the event id is deterministic server-side too).
  useEffect(() => {
    if (!user) return;
    const sent = Array.isArray(data.meta.sentAlerts) ? (data.meta.sentAlerts as string[]) : [];
    const alerts = pendingTutorAlerts({ config, attempts: data.boot.recentAttempts, userId: user.id, now: now(), alreadySent: sent, state: sync.state() });
    if (alerts.length === 0) return;
    for (const ev of alerts) sync.enqueueEvent(ev);
    sync.updateMeta({ sentAlerts: [...sent, ...alerts.map((e) => e.eventId as string)].slice(-50) });
  }, [data.boot.recentAttempts, user?.id]);

  // A skill that is (now) locked, or in a locked unit, falls back to the current unit's first skill.
  const activeSkill = isSkillOpen(config, data.access, skillId) ? skillId : (unit.skills[0]?.id ?? "");

  /** Shows a screen and records it, so Back returns to the one before. */
  function show(t: StudyTab, id: string, next: Run = null, opts: Parameters<typeof recordScreen>[1] & { look?: LookRef | null } = {}) {
    setTab(t);
    setSkillId(id);
    setRun(next);
    setLook(opts.look ?? null);
    recordScreen(screenOf(t, id, next, opts.look), opts);
  }

  function rememberSkill(id: string) {
    const u = data.skills.get(id)?.unitId;
    if (u && (data.meta.activeSkill !== id || data.meta.currentUnit !== u)) sync.updateMeta({ currentUnit: u, activeSkill: id });
  }

  function selectSkill(id: string) {
    setMobileOpen(false);
    rememberSkill(id);
    show(tab === "today" || tab === "readiness" ? "lesson" : tab, id);
  }

  const openTab = (t: StudyTab) => show(t, activeSkill);
  const startRun = (mode: PracticeMode) => show("practice", activeSkill, { key: now(), mode }, { fromToday: tab === "today" });

  const lookLink = activeSkill ? linkFor(tab, look) : null;
  const openLook = (from: string, link: EarlierLink) => show("practice", activeSkill, run, { look: { from, to: linkKey(link) }, fromPractice: true });
  const openReadinessLesson = (link: EarlierLink) => show("readiness", activeSkill, null, { look: { from: FROM_READINESS, to: linkKey(link) }, fromPractice: true });
  const closeLook = () => (openedFromPractice() ? history.back() : show(tab, activeSkill, run, { replace: true }));

  // Back / Forward, and the "Study Desk" link while already here. Moving to another page is the router's job.
  const deskPath = routePath({ name: "study", courseId: config.id });
  const restore = useRef<() => void>(() => undefined);
  restore.current = () => {
    if (location.pathname.replace(/\/+$/, "") !== deskPath) return;
    const at = parseScreen(location.search);
    const saved = at?.skill ?? savedSkill();
    const id = saved && data.skills.has(saved) ? saved : activeSkill;
    const next = at?.run?.kind === "recovery" ? recoveryRun(at.run.unitId) : null;
    const t = !at || (at.run && !next) || !hasTab(at.tab) ? "today" : at.tab;
    setMobileOpen(false);
    if (isSkillOpen(config, data.access, id)) rememberSkill(id);
    show(t, id, next, { replace: true, look: linkFor(t, at?.look) ? at!.look! : null, fromPractice: openedFromPractice() });
  };
  useEffect(() => onNavigation(() => restore.current()), []);

  const panel = useRef<HTMLDivElement>(null);
  useKeepPlace(panel, [tab, activeSkill, run, look]);

  const activeTitle = data.skills.get(activeSkill)?.title ?? "";

  return (
    <div class="desk-shell" data-testid="study-desk">
      <button type="button" class="mobile-curriculum-toggle no-print" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
        <RichText text={`Units & Skills · ${activeSkill ? `${activeSkill}: ${activeTitle}` : "Browse"}`} /> <span>{mobileOpen ? "▴" : "▾"}</span>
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
      <div ref={panel} class="stack-md">
        {callPen ? (
          <div class="card stack-sm call-pen" data-testid="call-pen">
            <div class="row-between">
              <strong>
                Review · {callPen.skillId} <RichText text={data.skills.get(callPen.skillId)?.title} />
              </strong>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                onClick={() => {
                  setCallPen(null);
                  recordScreen(screenOf(tab, activeSkill, run, look), { replace: true });
                }}
              >
                Close
              </button>
            </div>
            <CallPenItem module={module} skillId={callPen.skillId} seed={callPen.seed} {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})} />
          </div>
        ) : null}
        <div class="desk-nav-tabs no-print" role="tablist" onKeyDown={onTabListKeys} aria-label="Study Desk">
          {((hasFormulaDeck ? ["today", "lesson", "practice", "formulas"] : ["today", "lesson", "practice"]) as readonly StudyTab[]).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} class={`desk-tab${tab === t ? " active" : ""}`} onClick={() => openTab(t)}>
              {t === "today" ? "Today's Session" : t === "lesson" ? "Lesson" : t === "practice" ? "Practice" : "Formulas"}
            </button>
          ))}
        </div>
        {tab === "today" ? (
          <TodayTab
            {...props}
            data={data}
            unitId={unitId}
            activeSkill={activeSkill}
            formulaEntries={formulaEntries}
            testDayCards={testDayCards}
            onTab={openTab}
            onSkill={(id) => {
              rememberSkill(id);
              show("lesson", id);
            }}
            onRun={startRun}
          />
        ) : tab === "lesson" ? (
          <LessonTab {...props} data={data} skillId={activeSkill} onPractice={() => openTab("practice")} />
        ) : tab === "formulas" && hasFormulaDeck ? (
          <FormulaDeckView
            entries={formulaEntries}
            config={config}
            state={data.state}
            access={data.access}
            sync={sync}
            {...(props.now ? { now: props.now } : {})}
          />
        ) : look && lookLink ? (
          <LookBack
            key={look.to}
            module={module}
            sync={sync}
            data={data}
            link={lookLink}
            fromSkillId={tab === "readiness" ? null : look.from}
            backTo={tab === "readiness" ? "your results" : run ? "Recovery Reps" : `${look.from} practice`}
            onBack={closeLook}
            onOwnLesson={() => show("lesson", look.from)}
            {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
            {...(props.now ? { now: props.now } : {})}
          />
        ) : tab === "readiness" ? (
          <ReadinessView
            module={module}
            sync={sync}
            data={data}
            onLesson={openReadinessLesson}
            onCourse={() => (hasStarted(data.state, data.boot.recentAttempts.length) ? openTab("today") : show("lesson", config.units[0]?.skills[0]?.id ?? activeSkill))}
            onToday={() => openTab("today")}
            {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
            {...(props.now ? { now: props.now } : {})}
          />
        ) : run ? (
          <PracticeRunner
            key={run.key}
            module={module}
            sync={sync}
            data={data}
            mode={run.mode}
            onExit={() => (openedFromToday() ? history.back() : show("today", activeSkill, null, { replace: true }))}
            onOpenLesson={(id) => show("lesson", id)}
            earlier={(id) => earlierLinks(module, courses, id)}
            onLookBack={openLook}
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
            earlier={(id) => earlierLinks(module, courses, id)}
            onLookBack={openLook}
            next={{
              onSkill: (id, t) => {
                rememberSkill(id);
                show(t, id);
              },
              onRecovery: (u) => startRun({ kind: "recovery", unitId: u }),
              onToday: () => openTab("today")
            }}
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

function screenOf(tab: StudyTab, skill: string, run: Run, look: LookRef | null = null): Screen {
  return { tab, skill, look, run: run ? { kind: run.mode.kind === "skill" ? "review" : run.mode.kind, unitId: run.mode.kind === "recovery" ? run.mode.unitId : null } : null };
}

function TodayTab(
  props: StudyDeskProps & {
    data: CourseData;
    unitId: string;
    activeSkill: string;
    formulaEntries: readonly FormulaDeckEntry[];
    testDayCards: readonly TestDayCard[];
    onTab: (t: StudyTab) => void;
    onSkill: (id: string) => void;
    onRun: (m: PracticeMode) => void;
  }
) {
  const { module, sync, data } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const user = useSessionUser();
  const note = data.boot.mentorNote;
  const recoveries = Object.values(data.state.recovery).filter((cl) => cl.items.some((it) => it.completedReps < it.requiredReps));
  const watchouts = topWatchouts(data.state);
  const records = testRecords(data.state).slice(0, 5);
  // Units where the student has tried the unit check (or already started an Explain it) show the unit's Explain it card.
  const explainUnits = module.writtenExplanations
    ? config.units
        .filter((u) => {
          const gateId = u.gateAssessmentId ?? u.id;
          return (
            data.boot.recentAttempts.some((a) => a.assessmentId === gateId && a.mode === "standard") ||
            data.boot.writtenExplanations.some((e) => e.unitId === u.id)
          );
        })
        .map((u) => u.id)
    : [];
  // Non-gate assessments a student can open from here (unit gates live on the unit map, the diagnostic above).
  const gateIds = new Set(config.units.map((u) => u.gateAssessmentId ?? u.id));
  const openUnits = new Set(data.access.filter((a) => a.unlocked).map((a) => a.unitId));
  const practiceTests = config.assessments.filter(
    (a) => (a.type === "checkin" || a.type === "mock-exam" || a.type === "final") && !gateIds.has(a.id) && (!a.staffGated || tutorTestStatus(a.id, data.boot).state === "open") && (!a.unitId || openUnits.has(a.unitId))
  );
  const testUnitsLeft = (a: AssessmentConfig): string[] => {
    const ea = examAccess({ module, assessmentId: a.id, requested: "standard", role: user?.role ?? "student", access: data.access, boot: data.boot, inProgress: data.state.inProgress });
    return ea.ok ? [] : (ea.unitsLeft ?? []);
  };
  // A test the tutor just opened comes first, above the ones that are always there.
  practiceTests.sort((a, b) => Number(b.staffGated) - Number(a.staffGated));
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

  const formulaStats = useMemo(
    () => (props.formulaEntries.length > 0 ? formulaDeckStats(props.formulaEntries, config, data.state, data.access, now()) : null),
    [props.formulaEntries, config, data]
  );
  const prefs = data.state.preferences;
  const activeMode = prefs.testMode ?? data.meta.testFormat;
  const activeCalc = prefs.calcPreference ?? config.features?.calcPreferences?.[0] ?? "desmos";
  const orderedTestDay = useMemo(() => {
    if (props.testDayCards.length === 0) return [];
    const primary = props.testDayCards.filter((c) => c.mode === activeMode);
    const rest = props.testDayCards.filter((c) => c.mode !== activeMode);
    return [...primary, ...rest];
  }, [props.testDayCards, activeMode]);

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
                {it.skillId} <RichText text={data.skills.get(it.skillId)?.title} />: {it.completedReps} / {it.requiredReps}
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
        {data.meta.weeklyGoal.trim() ? (
          <p style={{ margin: 0 }} data-testid="weekly-goal">
            <strong>Weekly goal:</strong> {data.meta.weeklyGoal}
          </p>
        ) : null}
        {diag && !diagDone ? (
          <div class="alert alert-info row-between">
            <div class="stack-xs">
              <strong>Start with the Placement Diagnostic</strong>
              <span>Already know some of this course? A short placement test can open later units in the areas where you score well. You still take each unit's check.</span>
            </div>
            <a class="btn btn-primary btn-sm" href={examHref(config.id, diag.assessmentId)} onClick={onLinkClick}>
              Start Placement Diagnostic →
            </a>
          </div>
        ) : null}
        <ReadinessCard module={module} sync={sync} data={data} onOpen={() => props.onTab("readiness")} {...(props.now ? { now: props.now } : {})} />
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
            <p class="muted"><RichText text={data.skills.get(props.activeSkill)?.title ?? "Pick a skill from the unit map."} /></p>
            <button type="button" class="btn btn-secondary btn-sm" onClick={() => props.onTab("lesson")}>
              Open Lesson
            </button>
          </div>
          <div class="card-subtle session-step-card">
            <span class="pill pill-teal">Step 3</span>
            <strong>Mastery Practice</strong>
            {props.activeSkill ? <SkillProgressLine data={data} skillId={props.activeSkill} now={now()} /> : null}
            <p class="muted">Focused reps with a blind Mixed Review check every {config.spiral.practiceInterleaveEvery}{["th", "st", "nd", "rd"][config.spiral.practiceInterleaveEvery] ?? "th"} rep.</p>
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
          {formulaStats ? (
            <div class="card-subtle session-step-card" data-testid="today-formula-card">
              <span class="pill pill-amber">Formula Deck</span>
              <strong>{formulaStats.dueCards} Due Cards</strong>
              <p class="muted">
                {formulaStats.unlockedCards} of {formulaStats.totalCards} unlocked · draws due FSRS cards first.
              </p>
              <button type="button" class="btn btn-primary btn-sm" onClick={() => props.onTab("formulas")}>
                Review Formulas
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {module.studyPlan ? (
        <StudyPlanCard module={module} data={data} sync={sync} role={user?.role ?? "student"} placementDone={!diag || diagDone} now={now} onSkill={props.onSkill} />
      ) : null}

      {config.features?.attemptPlan || config.features?.calcPreferences?.length || config.features?.testModes?.length || config.features?.timerOffOption ? (
        <StudyPreferencesCard key={planTarget(config, data)} config={config} data={data} sync={sync} activeCalc={activeCalc} activeMode={activeMode} now={now} />
      ) : null}

      {orderedTestDay.length > 0 ? (
        <details class="card stack-sm" data-testid="test-day-playbook">
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>
            Test-Day Playbook ({activeMode === "paper" ? "Paper first" : "Digital first"} · {orderedTestDay.length} cards)
          </summary>
          <div class="stack-sm">
            {orderedTestDay.map((card) => (
              <div key={card.id} class="card-subtle stack-xs" data-testday-card={card.id}>
                <strong>{card.title}</strong>
                <ul class="stack-xs" style={{ margin: 0 }}>
                  {card.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {practiceTests.length > 0 ? (
        <div class="card stack-xs" data-testid="practice-tests">
          <strong>Practice Tests & Check-Ins</strong>
          {practiceTests.map((a) => (
            <div key={a.id} class="row-between">
              <span>
                {a.title} · {servedCount(a)} questions{a.timeLimitMinutes ? ` · ${timeText(a.timeLimitMinutes, data.boot.accommodations.timeMultiplier)}` : ""}
                {a.staffGated ? " · Opened by your tutor, one attempt" : ""}
              </span>
              {testUnitsLeft(a).length > 0 ? (
                <span class="muted">🔒 Opens after you pass {unitList(testUnitsLeft(a))}</span>
              ) : (
                <a class="btn btn-ghost btn-sm" href={examHref(config.id, a.id)} onClick={onLinkClick}>
                  Start
                </a>
              )}
            </div>
          ))}
        </div>
      ) : null}

      {explainUnits.length > 0 ? (
        <Suspense fallback={null}>
          {explainUnits.map((uid) => (
            <ExplainItCard key={uid} module={module} sync={sync} unitId={uid} userId={user?.id ?? "anon"} compact />
          ))}
        </Suspense>
      ) : null}

      {records.length > 0 ? (
        <div class="card stack-xs" data-testid="recent-checks">
          <strong>Recent Checks</strong>
          {records.map((r) => (
            <div key={r.id} class="row-between">
              <span>
                {r.title} · Form {r.form} · {scoreText(r.score)}/{r.total} ({Math.round(r.pct * 100)}%)
                {r.passed === true ? " · Passed" : r.passed === false ? (r.mode === "challenge" ? " · Test-Out not passed" : " · Not passed yet") : ""}
              </span>
              <a class="btn btn-ghost btn-sm" href={routePath({ name: "review", courseId: config.id, attemptId: r.id })} onClick={onLinkClick}>
                Review
              </a>
            </div>
          ))}
        </div>
      ) : null}

      <PrintMenu module={module} data={data} unitId={currentUnitId(module, data)} staff={isStaffUser(user)} {...(user?.id ? { userId: user.id } : {})} now={now} />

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

/** The formula's plan lands on the target only on average, so the saved plan works on this many more. */
const ATTEMPT_CUSHION = 3;

function computeAttemptPlan(config: CourseConfig, targetScale: number, accuracy: number) {
  const sc = config.scoring;
  const n = sc?.questionsScored ?? 41;
  const total = sc?.questionsTotal ?? n;
  const minutes = sc?.minutes ?? 50;
  const g = sc?.guessRate ?? 0.25;
  let targetRaw = n;
  if (sc?.rawToScaleDefault) {
    for (let r = 0; r <= n; r++) {
      if ((sc.rawToScaleDefault[String(r)] ?? 0) >= targetScale) {
        targetRaw = r;
        break;
      }
    }
  }
  if (!(accuracy > g)) {
    const attempt = Math.min(10, n);
    return { targetRaw, attempt, guess: n - attempt, secondsEach: Math.floor((minutes * 60) / ((attempt * total) / n)), buildFirst: true, cushion: 0 };
  }
  const least = Math.min(n, Math.max(0, Math.ceil((targetRaw - g * n) / (accuracy - g) - 1e-9)));
  const attempt = Math.min(n, least + ATTEMPT_CUSHION);
  const secondsEach = attempt > 0 ? Math.floor((minutes * 60) / ((attempt * total) / n)) : 0;
  return { targetRaw, attempt, guess: n - attempt, secondsEach, buildFirst: false, cushion: attempt - least };
}

function StudyPreferencesCard(props: {
  config: CourseConfig;
  data: CourseData;
  sync: CourseSync;
  activeCalc: "desmos" | "handheld";
  activeMode: "digital" | "paper";
  now: () => number;
}) {
  const { config, data, sync } = props;
  const prefs = data.state.preferences;
  const savedPlan = data.state.attemptPlan;
  const [targetScale, setTargetScale] = useState(planTarget(config, data) ?? 24);
  const [accPct, setAccPct] = useState(Math.round((savedPlan?.accuracy ?? 0.8) * 100));
  const plan = computeAttemptPlan(config, targetScale, accPct / 100);

  return (
    <div class="card stack-sm" data-testid="study-setup">
      <strong>Study Setup &amp; Pacing Plan</strong>
      <div class="row-wrap">
        {config.features?.calcPreferences?.length ? (
          <div class="row-wrap" role="group" aria-label="Calculator preference">
            <span class="muted">Calculator:</span>
            {config.features.calcPreferences.map((c) => (
              <button
                key={c}
                type="button"
                class={`btn btn-sm ${props.activeCalc === c ? "btn-primary" : "btn-ghost"}`}
                aria-pressed={props.activeCalc === c}
                onClick={() =>
                  sync.update((s) => {
                    s.preferences = { ...s.preferences, calcPreference: c };
                  })
                }
              >
                {c === "desmos" ? "Desmos" : "Handheld"}
              </button>
            ))}
          </div>
        ) : null}
        {config.features?.testModes?.length ? (
          <div class="row-wrap" role="group" aria-label="Test mode">
            <span class="muted">Test mode:</span>
            {config.features.testModes.map((m) => (
              <button
                key={m}
                type="button"
                class={`btn btn-sm ${props.activeMode === m ? "btn-primary" : "btn-ghost"}`}
                aria-pressed={props.activeMode === m}
                onClick={() => {
                  sync.update((s) => {
                    s.preferences = { ...s.preferences, testMode: m };
                  });
                  sync.updateMeta({ testFormat: m });
                }}
              >
                {m === "digital" ? "Digital" : "Paper"}
              </button>
            ))}
          </div>
        ) : null}
        {config.features?.timerOffOption ? (
          <button
            type="button"
            class={`btn btn-sm ${prefs.timerOff ? "btn-primary" : "btn-ghost"}`}
            aria-pressed={prefs.timerOff}
            onClick={() =>
              sync.update((s) => {
                s.preferences = { ...s.preferences, timerOff: !s.preferences.timerOff };
              })
            }
          >
            {prefs.timerOff ? "Timer: Off (Untimed)" : "Timer: On"}
          </button>
        ) : null}
      </div>
      {config.features?.attemptPlan ? (
        <div class="card-subtle stack-xs" data-testid="attempt-plan-widget">
          <div class="row-wrap">
            <label class="row-wrap">
              <span>Target score</span>
              <input
                type="number"
                class="input-sm"
                aria-label="Target score"
                min={config.targetScore?.min ?? 1}
                max={config.targetScore?.max ?? 36}
                value={targetScale}
                onInput={(e) => {
                  const v = Number((e.currentTarget as HTMLInputElement).value);
                  if (Number.isFinite(v)) setTargetScale(Math.max(1, Math.min(36, Math.round(v))));
                }}
              />
            </label>
            <label class="row-wrap">
              <span>Attempted accuracy (%)</span>
              <input
                type="number"
                class="input-sm"
                aria-label="Attempted accuracy (%)"
                min={20}
                max={100}
                value={accPct}
                onInput={(e) => {
                  const v = Number((e.currentTarget as HTMLInputElement).value);
                  if (Number.isFinite(v)) setAccPct(Math.max(20, Math.min(100, Math.round(v))));
                }}
              />
            </label>
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              onClick={() => {
                sync.setGoals({ targetScore: targetScale });
                sync.update((s) => {
                  s.attemptPlan = {
                    targetScale,
                    targetRaw: plan.targetRaw,
                    accuracy: accPct / 100,
                    attempt: plan.attempt,
                    guess: plan.guess,
                    updatedAt: props.now()
                  };
                });
                void sync.syncNow();
              }}
            >
              Save Attempt Plan
            </button>
          </div>
          <span class="muted" style={{ fontSize: "0.9rem" }}>
            {plan.buildFirst
              ? `Raw needed: ${plan.targetRaw}. Build accuracy first — answer ${plan.attempt} easy questions and guess ${plan.guess}.`
              : `Raw needed: ${plan.targetRaw} · Attempt ${plan.attempt}, guess ${plan.guess} (~${plan.secondsEach}s per attempted question).${plan.cushion > 0 ? ` This includes a cushion of ${plan.cushion}.` : ""}`}
            {savedPlan ? ` (Saved: target ${savedPlan.targetScale}, attempt ${savedPlan.attempt} / guess ${savedPlan.guess})` : ""}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function LessonTab(props: StudyDeskProps & { data: CourseData; skillId: string; onPractice: () => void }) {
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
          {info.s.id}: <RichText text={info.s.title} />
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
        {...(props.data.state.preferences.calcPreference ? { calcPreference: props.data.state.preferences.calcPreference } : {})}
        {...(module.microlabs ? { loadMicroLabs: (u: string) => module.microlabs!(u) } : {})}
        {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
        {...lessonRecorder(module.config, sync, props.skillId, now)}
        onPractice={props.onPractice}
      />
    </div>
  );
}

/** `?review=SKILL:SEED` (Pins and problem reports): a known skill and a whole-number seed, else null. */
export function parseReviewParam(search: string, skills: ReadonlyMap<string, unknown>): { skillId: string; seed: number } | null {
  const raw = new URLSearchParams(search).get("review");
  const m = raw ? /^([^:\s]{1,64}):(\d{1,10})$/.exec(raw) : null;
  if (!m || !skills.has(m[1]!)) return null;
  const seed = Number(m[2]);
  return Number.isSafeInteger(seed) ? { skillId: m[1]!, seed } : null;
}

/** Two fresh items per missed skill of a saved attempt (seeds derived from the attempt id). */
export function missedQueue(config: CourseModule["config"], state: ReturnType<CourseSync["state"]>, attemptId: string): QueueItem[] {
  const rec = testRecord(state, attemptId);
  if (!rec) return [];
  const unitOf = new Map(config.units.flatMap((u) => u.skills.map((sk) => [sk.id, u.id] as const)));
  const skills = [...new Set(rec.items.filter((i) => !i.ok).map((i) => i.s))].filter((id) => unitOf.has(id));
  return skills.flatMap((skillId) => [0, 1].map((k) => ({ skillId, unitId: unitOf.get(skillId)!, reason: "review" as const, seed: hashSeed(`${attemptId}:missed:${skillId}:${k}`) })));
}

function CallPenItem(props: { module: CourseModule; skillId: string; seed: number; mathLoader?: () => Promise<boolean> }) {
  const problem = useMemo(() => {
    try {
      return props.module.engine.generate(props.skillId, props.seed, { surface: "study" });
    } catch {
      return null;
    }
  }, [props.skillId, props.seed]);
  if (!problem) return <div class="alert alert-warn">This problem could not be rebuilt.</div>;
  return <ReviewItem problem={problem} {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})} />;
}

/** The minutes this student gets, with any extra time a tutor approved. */
const timeText = (minutes: number, timeMult: number): string => (timeMult === 1 ? `${minutes} min` : `${minutes * timeMult} min with your ${timeMult}× time`);

/** Questions a student actually sees: adaptive alternatives share a title (Module 2 easy / hard), so count one. */
export function servedCount(a: CourseModule["config"]["assessments"][number]): number {
  if (a.sections.length === 0) return a.itemCount + a.spiralTailCount;
  const seen = new Set<string>();
  let n = 0;
  for (const sec of a.sections) {
    if (seen.has(sec.title)) continue;
    seen.add(sec.title);
    n += sec.itemEnd - sec.itemStart + 1;
  }
  return n;
}
