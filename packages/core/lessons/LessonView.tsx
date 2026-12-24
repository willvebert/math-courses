/**
 * The 7-part lesson (v1 order): 1 Why It Matters · 2 Core Intuition · 3 Key Rule + Steps · 4 Micro-Lab + Contrast ·
 * 5 Worked Examples · 6 Common Traps + Error Debugger · 7 Quick Check → Mark Complete.
 */
import { useEffect, useState } from "preact/hooks";
import type { CourseEngine, Lesson, LessonWidget, MicroLab } from "@vdm/contracts";
import { hashSeed } from "@vdm/math-kernel";
import { RichText, TeX } from "../render/RichMath.tsx";
import { Visual } from "../visuals/Visual.tsx";
import { InlineCheck, type RepOutcome } from "./InlineCheck.tsx";
import { MicroLabHost } from "./MicroLab.tsx";
import { ContrastCard, ErrorDebugger, WordScaffoldView, WorkedExample } from "./widgets.tsx";

export interface LessonViewProps {
  lesson: Lesson;
  courseId: string;
  engine: CourseEngine;
  loadMicroLabs?: (unitId: string) => Promise<MicroLab[]>;
  /** Preferred calculator path for calculator-card widgets (`handheld` shows Handheld steps before Desmos). */
  calcPreference?: "desmos" | "handheld";
  onRep?: (o: RepOutcome) => void;
  onComplete?: () => void;
  onPractice?: () => void;
  /** Replaces the last button's text when it does something other than start this skill's practice. */
  finishLabel?: string;
  mathLoader?: () => Promise<boolean>;
}

/** Reorders Desmos vs. Handheld steps on calculator-card widgets when the student prefers handheld. */
function orientCalcWidget(w: LessonWidget, pref?: "desmos" | "handheld"): LessonWidget {
  if (pref !== "handheld" || w.type !== "worked-example" || !w.title.startsWith("Calculator card ")) return w;
  const handheld = w.steps.filter((s) => s.annotation.startsWith("Handheld "));
  const desmos = w.steps.filter((s) => s.annotation.startsWith("Desmos "));
  const other = w.steps.filter((s) => !s.annotation.startsWith("Handheld ") && !s.annotation.startsWith("Desmos "));
  if (handheld.length === 0 || desmos.length === 0) return w;
  return { ...w, steps: [...handheld, ...desmos, ...other] };
}

function LessonWidgetView(props: {
  widget: LessonWidget;
  courseId: string;
  engine: CourseEngine;
  calcPreference?: "desmos" | "handheld";
  onRep?: (o: RepOutcome) => void;
  mathLoader?: () => Promise<boolean>;
}) {
  const w = orientCalcWidget(props.widget, props.calcPreference);
  switch (w.type) {
    case "worked-example":
      return <WorkedExample widget={w} predict={!w.title.startsWith("Calculator card ") && w.title !== "Foundation refresher"} />;
    case "error-debugger":
      return <ErrorDebugger widget={w} />;
    case "contrast-card":
      return <ContrastCard widget={w} />;
    case "inline-check":
      return (
        <InlineCheck
          engine={props.engine}
          courseId={props.courseId}
          skillId={w.skillId}
          reps={w.reps}
          {...(props.onRep ? { onRep: props.onRep } : {})}
          {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
        />
      );
    case "word-scaffold": {
      try {
        const p = props.engine.generate(w.skillId, hashSeed(`${props.courseId}:scaffold:${w.skillId}`), { surface: "study" });
        return p.wordScaffold ? (
          <div class="stack-xs">
            <RichText as="div" class="problem-prompt" text={p.promptText} />
            <WordScaffoldView scaffold={p.wordScaffold} />
          </div>
        ) : null;
      } catch {
        return null;
      }
    }
  }
}

export function LessonView(props: LessonViewProps) {
  const l = props.lesson;
  const [lab, setLab] = useState<MicroLab | null>(null);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    setLab(null);
    if (!l.microLabId || !props.loadMicroLabs) return;
    let live = true;
    props
      .loadMicroLabs(l.unit)
      .then((labs) => live && setLab(labs.find((x) => x.id === l.microLabId) ?? null))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [l.id, l.microLabId]);

  const markComplete = () => {
    if (!complete) {
      setComplete(true);
      props.onComplete?.();
    }
  };

  return (
    <article class="stack-md lesson" data-lesson={l.id}>
      <header>
        <div class="eyebrow">
          {l.unit} · ~{l.estimatedMinutes} min
        </div>
        <h2>
          {l.id}: <RichText text={l.title} />
        </h2>
      </header>

      <section class="card-subtle stack-xs" aria-label="Why it matters">
        <strong>Why It Matters</strong>
        <RichText as="div" text={l.whyItMatters} />
        <strong>Core Intuition</strong>
        <RichText as="div" text={l.intuition} />
      </section>

      <section class="alert alert-info stack-xs" aria-label="Key rule">
        <strong>Key Rule</strong>
        {l.keyRule.label ? <RichText as="div" class="key-rule-label" text={l.keyRule.label} /> : null}
        {l.keyRule.latex ? <TeX class="problem-latex" latex={l.keyRule.latex} display /> : null}
        <RichText as="div" text={l.keyRule.summary} />
      </section>
      <ol class="stack-xs lesson-steps">
        {l.steps.map((s, i) => (
          <li key={i}>
            <strong>
              <RichText text={s.title} />
            </strong>
            : <RichText text={s.body} />
            {s.latex ? <TeX latex={s.latex} display /> : null}
          </li>
        ))}
      </ol>
      <Visual spec={l.visual} />

      {lab ? <MicroLabHost lab={lab} seed={hashSeed(`${props.courseId}:lab:${l.id}`)} /> : null}
      {l.contrastCard ? <ContrastCard widget={l.contrastCard} /> : null}

      {l.examples.map((ex, i) => (
        <WorkedExample key={i} widget={ex} predict={i > 0} />
      ))}

      <section class="watchout-card stack-xs" aria-label="Common traps">
        <strong>Common Traps</strong>
        {l.traps.map((t, i) => (
          <div key={i} class="card-subtle stack-xs">
            <strong>
              <RichText text={t.title} />
            </strong>
            {t.wrongLatex || t.rightLatex ? (
              <div class="row-wrap">
                {t.wrongLatex ? (
                  <span class="pill pill-error">
                    Trap: <TeX latex={t.wrongLatex} />
                  </span>
                ) : null}
                {t.rightLatex ? (
                  <span class="pill pill-teal">
                    Fix: <TeX latex={t.rightLatex} />
                  </span>
                ) : null}
              </div>
            ) : null}
            <RichText as="div" text={t.text} />
          </div>
        ))}
      </section>
      <ErrorDebugger widget={l.errorDebugger} />

      {l.widgets.map((w, i) => (
        <LessonWidgetView
          key={i}
          widget={w}
          courseId={props.courseId}
          engine={props.engine}
          {...(props.calcPreference ? { calcPreference: props.calcPreference } : {})}
          {...(props.onRep ? { onRep: props.onRep } : {})}
          {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
        />
      ))}

      <InlineCheck
        engine={props.engine}
        courseId={props.courseId}
        skillId={l.id}
        reps={2}
        onComplete={markComplete}
        {...(props.onRep ? { onRep: props.onRep } : {})}
        {...(props.mathLoader ? { mathLoader: props.mathLoader } : {})}
      />
      <div class="row-wrap">
        <button
          type="button"
          class="btn btn-primary"
          onClick={() => {
            markComplete();
            props.onPractice?.();
          }}
        >
          {props.finishLabel ?? "Mark Lesson Complete & Practice →"}
        </button>
      </div>
    </article>
  );
}
