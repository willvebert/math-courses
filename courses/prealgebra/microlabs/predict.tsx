/**
 * Predict, test, correct: every mission asks for a prediction before the lab shows a result.
 *
 * 1. Predict: the student answers `predict` questions. The stage gets `known: false` and must hide the result.
 * 2. Test: the prediction is locked in and the lab's own controls open.
 * 3. Correct: once the lab work is done, a wrong prediction is explained and must be fixed to finish the mission.
 *
 * Prealgebra and Algebra 1 each keep a copy, so neither course loads the other (`tests/ui/lab-predictions.test.tsx`
 * checks that the copies match).
 */
import { Fragment, type ComponentChildren } from "preact";
import { RichText } from "../../../packages/core/render/RichMath.tsx";

/** One choice: its rich text, plus (on every wrong choice) the sentence that explains the mistake. */
export type PredictOption = readonly [text: string, why?: string];

interface PickQuestion {
  kind: "pick";
  label: string;
  options: readonly PredictOption[];
}
interface NumberQuestion {
  kind: "number";
  label: string;
  min: number;
  max: number;
  /** Where the first press lands. */
  start: number;
  answer: number;
  why(n: number): string;
}
export type PredictQuestion = PickQuestion | NumberQuestion;

/** A multiple-choice prediction. The one option without a `why` is the right one. */
export const pick = (label: string, ...options: PredictOption[]): PredictQuestion => ({ kind: "pick", label, options });

/** A number the student sets with buttons. */
export const number = (label: string, o: Omit<NumberQuestion, "kind" | "label">): PredictQuestion => ({ kind: "number", label, ...o });

export const rightAnswer = (q: PredictQuestion): number => (q.kind === "pick" ? q.options.findIndex((o) => o[1] === undefined) : q.answer);

export interface PredictState {
  /** One entry per question: the chosen option's index or the number set. `null` means not answered. */
  pred: (number | null)[];
  locked: boolean;
}

interface Mission<S> {
  prompt: string;
  init: S;
  done(s: S): boolean;
  solve: Partial<S>;
  predict: readonly PredictQuestion[];
  show?: Partial<S>;
}
interface View {
  stage: ComponentChildren;
  controls?: ComponentChildren;
  takeaway: string;
  custom?: ComponentChildren;
}
interface Def<S> {
  missions: readonly [Mission<S>, Mission<S>, Mission<S>];
  view(c: { s: S; set(patch: Partial<S>): void; m: number; known: boolean }): View;
}

const chosen = (q: PredictQuestion, v: number): string => (q.kind === "pick" ? q.options[v]![0] : `$${v}$`);
const why = (q: PredictQuestion, v: number): string => (q.kind === "pick" ? (q.options[v]![1] ?? "") : q.why(v));

function Question(props: { q: PredictQuestion; value: number | null; on(v: number): void }) {
  const { q, value } = props;
  const steps = q.kind === "number" ? (q.max - q.min > 12 ? [-5, -1, 1, 5] : [-1, 1]) : [];
  return (
    <div role="group" aria-label={q.label.replace(/[$\\{}]/g, "")} data-predict style={{ width: "100%", textAlign: "center" }}>
      <RichText as="div" text={q.label} />
      <div class="row-wrap" style={{ justifyContent: "center", marginTop: "6px" }}>
        {q.kind === "pick"
          ? q.options.map(([text], i) => (
              <button key={text} type="button" class={`btn btn-sm${value === i ? " btn-primary" : ""}`} aria-pressed={value === i} onClick={() => props.on(i)}>
                <span aria-hidden="true">{value === i ? "●" : "○"}</span>
                <RichText text={text} />
              </button>
            ))
          : steps.map((d, i) => (
              <Fragment key={d}>
                {i === steps.length / 2 ? <strong style={{ minWidth: "2.5rem" }}>{value ?? "?"}</strong> : null}
                <button
                  type="button"
                  class="btn btn-sm"
                  aria-label={`${d < 0 ? "Lower" : "Raise"} your prediction by ${Math.abs(d)}`}
                  onClick={() => props.on(value === null ? q.start : Math.max(q.min, Math.min(q.max, value + d)))}
                >
                  {d < 0 ? `−${-d}` : `+${d}`}
                </button>
              </Fragment>
            ))}
      </div>
    </div>
  );
}

function Column(props: { children: ComponentChildren }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%", alignItems: "center" }}>{props.children}</div>;
}

/** Adds the prediction step to a lab. The result is an ordinary lab whose state also holds `pred` and `locked`. */
export function withPredictions<S extends object, D extends Def<S>>(def: D) {
  type T = S & PredictState;
  const isRight = (m: number, s: T) => def.missions[m]!.predict.every((q, i) => s.pred?.[i] === rightAnswer(q));
  const wrap = (m: number) => {
    const mission = def.missions[m]!;
    return {
      ...mission,
      init: { ...mission.init, pred: mission.predict.map(() => null), locked: false } as T,
      solve: { ...mission.solve, pred: mission.predict.map(rightAnswer), locked: true } as Partial<T>,
      done: (s: T) => !!s.locked && isRight(m, s) && mission.done(s)
    };
  };
  return {
    ...def,
    missions: [wrap(0), wrap(1), wrap(2)] as const,
    view({ s, set, m }: { s: T; set(patch: Partial<T>): void; m: number }): View {
      const mission = def.missions[m]!;
      const known = !!s.locked;
      const pred: (number | null)[] = s.pred ?? mission.predict.map(() => null);
      const v = def.view({ s: known ? s : { ...s, ...mission.show }, set: set as (patch: Partial<S>) => void, m, known });
      const questions = mission.predict.map((q, i) => (
        <Question key={`${m}-${i}`} q={q} value={pred[i] ?? null} on={(n) => set({ pred: pred.map((p, j) => (j === i ? n : p)) } as Partial<T>)} />
      ));
      if (!known) {
        const ready = pred.every((p) => p !== null);
        return {
          ...v,
          controls: (
            <Column>
              {questions}
              <button type="button" class="btn btn-sm btn-primary" disabled={!ready} onClick={() => set({ locked: true } as Partial<T>)}>
                Test my prediction
              </button>
            </Column>
          ),
          takeaway: ready
            ? "Press **Test my prediction** when you are ready. The lab controls open next."
            : "Predict first. The lab shows the result after you lock in your prediction."
        };
      }
      const answered = mission.predict.flatMap((q, i) => {
        const p = pred[i];
        return p === null || p === undefined ? [] : [{ q, p }];
      });
      const fix = mission.done(s) && !isRight(m, s);
      const wrong = answered.filter(({ q, p }) => p !== rightAnswer(q)).map(({ q, p }) => `You predicted ${chosen(q, p)}. ${why(q, p)}`);
      const summary = answered.map(({ q, p }) => (mission.predict.length > 1 ? `${q.label} ${chosen(q, p)}` : chosen(q, p))).join("; ");
      return {
        ...v,
        controls: (
          <Column>
            {fix ? questions : answered.length ? <RichText as="div" text={`**Your prediction:** ${summary}`} /> : null}
            {v.controls}
          </Column>
        ),
        takeaway: fix ? `${wrong.join(" ")} Change your prediction to match what the lab shows.` : v.takeaway
      };
    }
  };
}
