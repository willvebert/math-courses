/** Keeps the finished steps of a partly worked question from showing its answer. */
import type { FadedSteps, ProblemObject } from "@vdm/contracts";

/** Drops spacing and formatting, and turns `\quad`, arrows and the edges of math in a sentence into breaks, so two ways of writing the same math match. */
const plain = (s: string): string =>
  s.replace(/\\(?:quad|qquad|Rightarrow|implies|to)(?![a-z])/g, ";").replace(/\\approx/g, "=").replace(/\\(?:left|right)(?![a-z])/g, "")
    .replace(/\\text\{([^}]*)\}/g, "$1").replace(/\\[,;:! ]/g, "").replace(/\\\$/g, "").replace(/−/g, "-").replace(/\s+/g, "")
    .replace(/\$/g, ";").replace(/^;+|;+$/g, "").toLowerCase();
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&");

/** True when `text` is one of the answers, ends an equation with one, or (for longer answers) contains one whole. */
export function showsAnswer(text: string, answers: readonly string[]): boolean {
  const t = plain(text);
  if (t === "") return false;
  return answers.map(plain).filter((a) => a !== "").some((a) => {
    if (t === a) return true;
    // The value alone: "y = 2x + 3" is also given away by "2x + 3".
    const forms = [a, a.replace(/^(?:[a-z]|[a-z]\([a-z]\))=/, "")];
    return forms.some((f) => new RegExp(`=${escape(f)}(?![\\w^(+\\-*/\\\\{]|[.,]\\d)`).test(t) || (f.length > 4 && new RegExp(`(?<![\\w.^)}\\-])${escape(f)}(?![\\w^(+\\-*/\\\\{]|\\.\\d)`).test(t)));
  });
}

/** The ways this question's answer can be written. */
export function answerForms(p: Pick<ProblemObject, "answer" | "choices">): string[] {
  const key = p.choices?.find((c) => c.isCorrect);
  return (key ? [key.latex, key.label] : [p.answer.latex, p.answer.canonical]).filter((s): s is string => !!s);
}

/**
 * The finished steps stop before the first one that shows the answer. When that is the very first step, it is split in two:
 * what to do (shown), then the math (left for the student).
 */
export function hideAnswerInFaded(faded: FadedSteps | null, answers: readonly string[]): FadedSteps | null {
  if (!faded) return null;
  const at = faded.steps.slice(0, faded.shownStepCounts[0]).findIndex((s) => showsAnswer(s.latex ?? "", answers) || showsAnswer(s.annotation, answers));
  if (at < 0) return faded;
  const first = faded.steps[0]!;
  if (at === 0 && first.latex && !showsAnswer(first.annotation, answers)) {
    return { steps: [{ annotation: first.annotation }, ...faded.steps], shownStepCounts: faded.shownStepCounts.map((n) => Math.min(n, 1)) };
  }
  return { ...faded, shownStepCounts: faded.shownStepCounts.map((n) => Math.min(n, at)) };
}
