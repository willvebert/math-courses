/**
 * The readiness check screen (questions, then results with links to the earlier course's lessons) and its card on
 * Today's Session. The earlier course is loaded only when the check needs a question.
 */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { CourseModule, GradeResult, ProblemObject } from "@vdm/contracts";
import { gradeItem } from "../../items/grade.ts";
import { ITEM_RENDERERS } from "../../items/renderers.tsx";
import { linkName, type EarlierLink } from "../../learn/earlier.ts";
import {
  answerReadiness,
  hasStarted,
  readinessLinks,
  readinessPlan,
  readinessProblem,
  readinessQuestion,
  readinessRecord,
  readinessReview,
  skipReadiness,
  startReadiness,
  type ReadinessPlan,
  type ReadinessQuestion
} from "../../learn/readiness.ts";
import { focusLost, focusOn } from "../../a11y/focus.ts";
import { RichText } from "../../render/RichMath.tsx";
import type { CourseSync } from "../../sync/client.ts";
import { warmCourseCache } from "../../sw/warm.ts";
import { CustomVisualsContext } from "../../visuals/Visual.tsx";
import type { CourseData } from "../course-data.ts";
import { useServices } from "../services.tsx";

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (n: number) => WORDS[n] ?? String(n);

/** A tall question (a graph) leaves a phone scrolled down: start the next screen at its top. */
function useStartAtTop() {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (card.current && card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView?.();
    // The button that opened this screen is gone, so the keyboard moves here too.
    if (focusLost()) focusOn(card.current);
  }, []);
  return card;
}

export interface ReadinessViewProps {
  module: CourseModule;
  sync: CourseSync;
  data: CourseData;
  onLesson: (link: EarlierLink) => void;
  /** Opens the course's first lesson, or Today's Session for a student already partway through. */
  onCourse: () => void;
  onToday: () => void;
  mathLoader?: () => Promise<boolean>;
  now?: () => number;
}

export function ReadinessView(props: ReadinessViewProps) {
  const { module, sync, data } = props;
  const now = props.now ?? Date.now;
  const { courses } = useServices();
  const plan = readinessPlan(module.config.id, courses);
  const record = readinessRecord(data.state);
  if (!plan) return null;
  if (record?.run != null) return <Questions {...props} plan={plan} run={record.run} />;

  const start = () => sync.update((s) => startReadiness(s, now()));
  if (!record?.result) {
    return (
      <div class="card stack-md" data-testid="readiness-intro">
        <h2 style={{ margin: 0 }}>Readiness Check</h2>
        <p style={{ margin: 0 }}>{aboutText(plan, module.config.title)}</p>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" onClick={start}>
            Start the Check
          </button>
          <button type="button" class="btn btn-ghost" onClick={props.onToday}>
            Not Now
          </button>
        </div>
      </div>
    );
  }

  return <Results {...props} plan={plan} onRetake={start} />;
}

function Results(props: ReadinessViewProps & { plan: ReadinessPlan; onRetake: () => void }) {
  const { module, data, plan } = props;
  const { courses } = useServices();
  const card = useStartAtTop();
  const review = readinessReview(plan, readinessRecord(data.state));
  const total = plan.skills.length;
  const links = readinessLinks(module, courses);
  const partway = hasStarted(data.state, data.boot.recentAttempts.length);
  return (
    <div ref={card} class="card stack-md" data-testid="readiness-result" data-review={review.length}>
      {review.length === 0 ? (
        <>
          <h2 style={{ margin: 0 }}>You're ready for {module.config.title}</h2>
          <p style={{ margin: 0 }}>
            You showed all {total} {plan.sourceTitle} skills it builds on.
          </p>
        </>
      ) : (
        <>
          <h2 style={{ margin: 0 }}>
            You showed {total - review.length} of {total} skills
          </h2>
          <p style={{ margin: 0 }}>
            {review.length === 1 ? "Review this one first." : `Review these ${word(review.length)}, starting at the top. They are in the order you will need them.`}
          </p>
          {review.length >= plan.suggestSourceAt ? (
            <div class="alert alert-info" data-testid="readiness-suggest">
              {plan.sourceTitle} may be a better place to start. Talk with your tutor.
            </div>
          ) : null}
          <ul class="stack-sm" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {review.map((s, i) => {
              const link = links.find((l) => l.skillId === s.id)!;
              return (
                <li key={s.id} class="stack-xs">
                  <span class="muted">Before Unit {s.before}</span>
                  <button type="button" class={`btn ${i === 0 ? "btn-primary" : "btn-secondary"}`} style={{ whiteSpace: "normal", textAlign: "left" }} onClick={() => props.onLesson(link)}>
                    <span>
                      {linkName(link)}: <RichText text={s.title} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div class="row-wrap">
        <button type="button" class={`btn ${review.length === 0 ? "btn-primary" : "btn-secondary"}`} onClick={props.onCourse}>
          {partway ? "Back to Today's Session" : review.length === 0 ? `Start ${module.config.title} →` : `Start ${module.config.title} Now →`}
        </button>
        <button type="button" class="btn btn-ghost" onClick={props.onRetake}>
          Retake with New Questions
        </button>
      </div>
      <p class="muted" style={{ margin: 0 }}>
        This is advice only. It does not lock or open any units.
      </p>
    </div>
  );
}

const aboutText = (plan: ReadinessPlan, title: string) =>
  `${title} builds on ${plan.skills.length} ${plan.sourceTitle} skills. This check shows which ones to review first. It has ${plan.skills.length} to ${plan.skills.length * 2} questions and no timer. It does not lock or open any units.`;

function Questions(props: ReadinessViewProps & { plan: ReadinessPlan; run: number }) {
  const { plan, run, sync, data } = props;
  const now = props.now ?? Date.now;
  const { courses } = useServices();
  const [source, setSource] = useState<CourseModule | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let live = true;
    setFailed(false);
    courses
      .find((c) => c.id === plan.sourceId)!
      .load()
      .then((m) => {
        if (!live) return;
        setSource(m);
        // Keep its lessons on this device too, so the review list works offline later.
        if (import.meta.env.PROD) warmCourseCache(plan.sourceId);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [tries]);

  const at = readinessQuestion(plan, readinessRecord(data.state));
  const key = at ? `${run}:${at.skillId}:${at.attempt}` : "";
  const problem = useMemo(() => (source && at ? readinessProblem(source.engine, run, at) : null), [source, key]);

  if (failed) {
    return (
      <div class="card stack-sm" data-testid="readiness-offline">
        <div class="alert alert-warn" role="alert">
          Connect to the internet once to load this check. {props.module.config.title} still works without it.
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" onClick={() => setTries(tries + 1)}>
            Try Again
          </button>
          <button type="button" class="btn btn-ghost" onClick={props.onToday}>
            Back to Today's Session
          </button>
        </div>
      </div>
    );
  }
  if (!source || !problem || !at) return <div class="card muted">Loading the check…</div>;

  return (
    <CustomVisualsContext.Provider value={source.visuals ?? {}}>
      <Question
        key={key}
        problem={problem}
        at={at}
        total={plan.skills.length}
        onAnswer={(ok) => sync.update((s) => answerReadiness(plan, s, at, ok, now()))}
        {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
      />
    </CustomVisualsContext.Provider>
  );
}

function Question(props: { problem: ProblemObject; at: ReadinessQuestion; total: number; onAnswer: (ok: boolean) => void; mathLoader?: () => Promise<boolean> }) {
  const { problem, at } = props;
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const card = useStartAtTop();
  const submit = () => {
    if (!value.trim()) return;
    const r = gradeItem(problem, value);
    // The right value in an unfinished form, or something unreadable: say what to change. It is not a miss.
    if (r.status === "invalid" || r.status === "needs_format") setResult(r);
    else props.onAnswer(r.status === "correct");
  };
  return (
    <div ref={card} class="card stack-md" data-testid="readiness-question" data-skill={at.skillId} data-attempt={at.attempt}>
      <div class="row-between">
        <strong>Readiness Check</strong>
        <span class="pill pill-slate">
          Skill {at.settled + 1} of {props.total}
        </span>
      </div>
      {at.attempt > 0 ? (
        <p class="muted" role="status" style={{ margin: 0 }}>
          Here is one more on the same skill.
        </p>
      ) : null}
      {ITEM_RENDERERS[problem.itemType].renderInteractive({
        problem,
        value,
        onChange: (v) => {
          // The math box can report the same text again after Enter; that must not hide the message.
          if (v !== value) setResult(null);
          setValue(v);
        },
        onSubmit: submit,
        result,
        ...(props.mathLoader ? { mathLoader: props.mathLoader } : {})
      })}
      <div class="row-wrap">
        <button type="button" class="btn btn-primary" disabled={!value.trim()} onClick={submit}>
          Submit Answer
        </button>
        <button type="button" class="btn btn-ghost" onClick={() => props.onAnswer(false)}>
          I Don't Know This Yet
        </button>
      </div>
      <p class="muted" style={{ margin: 0 }}>
        You can leave and come back to this question.
      </p>
    </div>
  );
}

/** Today's Session: a card for a new student, else one line. */
export function ReadinessCard(props: { module: CourseModule; sync: CourseSync; data: CourseData; onOpen: () => void; now?: () => number }) {
  const { module, sync, data } = props;
  const now = props.now ?? Date.now;
  const { courses } = useServices();
  const plan = readinessPlan(module.config.id, courses);
  if (!plan) return null;
  const record = readinessRecord(data.state);
  const running = record?.run != null;
  if (!running && !record?.result && !record?.skipped && !hasStarted(data.state, data.boot.recentAttempts.length)) {
    return (
      <div class="alert alert-info stack-sm" data-testid="readiness-card">
        <strong>New here? Try the Readiness Check</strong>
        <span>{aboutText(plan, module.config.title)}</span>
        <div class="row-wrap">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            onClick={() => {
              sync.update((s) => startReadiness(s, now()));
              props.onOpen();
            }}
          >
            Start
          </button>
          <button type="button" class="btn btn-ghost btn-sm" onClick={() => sync.update((s) => skipReadiness(s, now()))}>
            Skip
          </button>
        </div>
      </div>
    );
  }
  const review = readinessReview(plan, record).length;
  const text = running
    ? "You have a Readiness Check in progress."
    : !record?.result
      ? `Check the ${plan.sourceTitle} skills this course builds on.`
      : review === 0
        ? `Readiness Check: you showed all ${plan.skills.length} skills.`
        : `Readiness Check: ${review} ${review === 1 ? "skill" : "skills"} to review.`;
  return (
    <div class="row-between" data-testid="readiness-link">
      <span class="muted">{text}</span>
      <button type="button" class="btn btn-ghost btn-sm" onClick={props.onOpen}>
        {running ? "Continue" : !record?.result ? "Readiness Check" : review === 0 ? "See Result" : "See Lessons"}
      </button>
    </div>
  );
}
