import katex from "katex";
import { describe, expect, it } from "vitest";
import { LessonSchema, type Lesson } from "@vdm/contracts";
import { parseRichText } from "@vdm/math-kernel";
import { ALG1_SKILLS } from "../../courses/algebra1/curriculum.ts";
import { U1_LESSONS } from "../../courses/algebra1/lessons/u1.ts";
import { U2_LESSONS } from "../../courses/algebra1/lessons/u2.ts";
import { U3_LESSONS } from "../../courses/algebra1/lessons/u3.ts";
import { U4_LESSONS } from "../../courses/algebra1/lessons/u4.ts";
import { U5_LESSONS } from "../../courses/algebra1/lessons/u5.ts";
import { U6_LESSONS } from "../../courses/algebra1/lessons/u6.ts";
import { U7_LESSONS } from "../../courses/algebra1/lessons/u7.ts";
import { U8_LESSONS } from "../../courses/algebra1/lessons/u8.ts";
import { U9_LESSONS } from "../../courses/algebra1/lessons/u9.ts";

const ALL_LESSONS: Record<string, Lesson> = {
  ...U1_LESSONS,
  ...U2_LESSONS,
  ...U3_LESSONS,
  ...U4_LESSONS,
  ...U5_LESSONS,
  ...U6_LESSONS,
  ...U7_LESSONS,
  ...U8_LESSONS,
  ...U9_LESSONS
};

const FORBIDDEN_COPY = /\b(remediation|teacher mode|class readiness|classroom|homework|your teacher)\b/i;
const RAW_LATEX_IN_PROSE = /(?:\^\{|_\{|\\(?:frac|sqrt|cdot|times|le|ge|ne|infty|pm|quad|text|left|right|hat)\b)/;

function checkStrictKatex(latex: string, where: string, errors: string[]): void {
  try {
    katex.renderToString(latex, { throwOnError: true, strict: "error" });
  } catch (err) {
    errors.push(`${where}: ${err instanceof Error ? err.message : String(err)} -> ${JSON.stringify(latex)}`);
  }
}

function checkRichText(text: string, where: string, errors: string[]): void {
  if (FORBIDDEN_COPY.test(text)) {
    errors.push(`${where}: forbidden classroom jargon in ${JSON.stringify(text)}`);
  }
  for (const tok of parseRichText(text)) {
    if (tok.type === "math") checkStrictKatex(tok.latex, where, errors);
    else if (tok.type === "text" && RAW_LATEX_IN_PROSE.test(tok.text)) {
      errors.push(`${where}: unwrapped raw LaTeX in prose -> ${JSON.stringify(tok.text)}`);
    }
  }
}

describe("Algebra 1 v2 canonical lessons (U1–U9)", () => {
  it("covers all 52 Algebra 1 skills and validates every lesson against strict LessonSchema", () => {
    const skillIds = ALG1_SKILLS.map((s) => s.id).sort();
    expect(Object.keys(ALL_LESSONS).sort()).toEqual(skillIds);

    const schemaErrors: string[] = [];
    let labCount = 0;
    let contrastCount = 0;
    let wordScaffoldCount = 0;

    for (const sk of ALG1_SKILLS) {
      const lesson = ALL_LESSONS[sk.id]!;
      const parsed = LessonSchema.safeParse(lesson);
      if (!parsed.success) {
        schemaErrors.push(`${sk.id}: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
      }
      expect(lesson.microLabId, `${sk.id} microLabId`).toBe(sk.microLabId);
      expect(lesson.hasWordScaffold, `${sk.id} hasWordScaffold`).toBe(sk.hasWordScaffold);
      expect(lesson.refresherId, `${sk.id} refresherId`).toBe(sk.refresherId);
      if (lesson.microLabId) labCount++;
      else {
        expect(lesson.contrastCard, `${sk.id} needs contrastCard when microLabId is null`).not.toBeNull();
        contrastCount++;
      }
      if (lesson.hasWordScaffold) wordScaffoldCount++;
    }

    expect(schemaErrors).toEqual([]);
    expect(labCount).toBe(14);
    expect(contrastCount).toBe(38);
    expect(wordScaffoldCount).toBe(12);
  });

  it("renders every LaTeX field and inline $...$ span cleanly under strict KaTeX with zero classroom jargon", () => {
    const errors: string[] = [];
    for (const [id, l] of Object.entries(ALL_LESSONS)) {
      checkRichText(l.whyItMatters, `${id}.whyItMatters`, errors);
      checkRichText(l.intuition, `${id}.intuition`, errors);
      if (l.keyRule.latex) checkStrictKatex(l.keyRule.latex, `${id}.keyRule.latex`, errors);
      checkRichText(l.keyRule.summary, `${id}.keyRule.summary`, errors);
      l.steps.forEach((st, i) => {
        checkRichText(st.body, `${id}.steps[${i}].body`, errors);
        if (st.latex) checkStrictKatex(st.latex, `${id}.steps[${i}].latex`, errors);
      });
      l.examples.forEach((ex, ei) => {
        checkRichText(ex.prompt, `${id}.examples[${ei}].prompt`, errors);
        if (ex.promptLatex) checkStrictKatex(ex.promptLatex, `${id}.examples[${ei}].promptLatex`, errors);
        ex.steps.forEach((st, si) => {
          if (st.latex) checkStrictKatex(st.latex, `${id}.examples[${ei}].steps[${si}].latex`, errors);
          checkRichText(st.annotation, `${id}.examples[${ei}].steps[${si}].annotation`, errors);
        });
      });
      l.traps.forEach((t, ti) => {
        checkRichText(t.text, `${id}.traps[${ti}].text`, errors);
        if (t.wrongLatex) checkStrictKatex(t.wrongLatex, `${id}.traps[${ti}].wrongLatex`, errors);
        if (t.rightLatex) checkStrictKatex(t.rightLatex, `${id}.traps[${ti}].rightLatex`, errors);
      });
      if (l.errorDebugger.promptLatex) checkStrictKatex(l.errorDebugger.promptLatex, `${id}.errorDebugger.promptLatex`, errors);
      l.errorDebugger.lines.forEach((ln, li) => {
        if (ln.latex) checkStrictKatex(ln.latex, `${id}.errorDebugger.lines[${li}].latex`, errors);
        if (ln.text) checkRichText(ln.text, `${id}.errorDebugger.lines[${li}].text`, errors);
      });
      l.errorDebugger.reasons.forEach((r, ri) => checkRichText(r.label, `${id}.errorDebugger.reasons[${ri}]`, errors));
      checkRichText(l.errorDebugger.counterexample, `${id}.errorDebugger.counterexample`, errors);
      if (l.errorDebugger.fixedLatex) checkStrictKatex(l.errorDebugger.fixedLatex, `${id}.errorDebugger.fixedLatex`, errors);
      if (l.contrastCard) {
        if (l.contrastCard.left.latex) checkStrictKatex(l.contrastCard.left.latex, `${id}.contrastCard.left.latex`, errors);
        if (l.contrastCard.right.latex) checkStrictKatex(l.contrastCard.right.latex, `${id}.contrastCard.right.latex`, errors);
        checkRichText(l.contrastCard.left.summary, `${id}.contrastCard.left.summary`, errors);
        checkRichText(l.contrastCard.right.summary, `${id}.contrastCard.right.summary`, errors);
      }
    }
    expect(errors.slice(0, 20), `${errors.length} strict KaTeX / copy errors`).toEqual([]);
  });
});
