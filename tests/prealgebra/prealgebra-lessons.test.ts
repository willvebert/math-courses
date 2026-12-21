import katex from "katex";
import { describe, expect, it } from "vitest";
import { LessonSchema, type Lesson } from "@vdm/contracts";
import { ACT_UNITS } from "../../courses/act-math/curriculum.ts";
import { PREALG_SKILLS } from "../../courses/prealgebra/curriculum.ts";
import { U0_LESSONS } from "../../courses/prealgebra/lessons/u0.ts";
import { U1_LESSONS } from "../../courses/prealgebra/lessons/u1.ts";
import { U2_LESSONS } from "../../courses/prealgebra/lessons/u2.ts";
import { U3_LESSONS } from "../../courses/prealgebra/lessons/u3.ts";
import { U4_LESSONS } from "../../courses/prealgebra/lessons/u4.ts";
import { U5_LESSONS } from "../../courses/prealgebra/lessons/u5.ts";
import { U6_LESSONS } from "../../courses/prealgebra/lessons/u6.ts";
import { U7_LESSONS } from "../../courses/prealgebra/lessons/u7.ts";
import { U8_LESSONS } from "../../courses/prealgebra/lessons/u8.ts";
import { U9_LESSONS } from "../../courses/prealgebra/lessons/u9.ts";
import { parseRichText } from "@vdm/math-kernel";

const ALL_LESSONS: Record<string, Lesson> = {
  ...U0_LESSONS,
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

function checkStrictKatex(latex: string, where: string, errors: string[]): void {
  try {
    katex.renderToString(latex, { throwOnError: true, strict: "error" });
  } catch (err) {
    errors.push(`${where}: ${err instanceof Error ? err.message : String(err)} -> ${JSON.stringify(latex)}`);
  }
}

function checkRichText(text: string, where: string, errors: string[]): void {
  for (const tok of parseRichText(text)) {
    if (tok.type === "math") checkStrictKatex(tok.latex, where, errors);
  }
}

describe("Prealgebra v2 canonical lessons (U0–U9)", () => {
  it("covers all 51 Prealgebra skills and validates every lesson against strict LessonSchema", () => {
    const skillIds = PREALG_SKILLS.map((s) => s.id).sort();
    expect(Object.keys(ALL_LESSONS).sort()).toEqual(skillIds);

    const schemaErrors: string[] = [];
    for (const [id, lesson] of Object.entries(ALL_LESSONS)) {
      const parsed = LessonSchema.safeParse(lesson);
      if (!parsed.success) {
        schemaErrors.push(`${id}: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
      }
    }
    expect(schemaErrors).toEqual([]);
  });

  it("renders every LaTeX field and inline $...$ span cleanly under strict KaTeX", () => {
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
        (l.contrastCard.steps ?? []).forEach((st, si) => {
          if (st.leftLatex) checkStrictKatex(st.leftLatex, `${id}.contrastCard.steps[${si}].leftLatex`, errors);
          if (st.rightLatex) checkStrictKatex(st.rightLatex, `${id}.contrastCard.steps[${si}].rightLatex`, errors);
          if (st.note) checkRichText(st.note, `${id}.contrastCard.steps[${si}].note`, errors);
        });
      }
    }
    expect(errors.slice(0, 20), `${errors.length} strict KaTeX errors`).toEqual([]);
  });

  it("aligns Prealgebra conceptIds with ACT Foundation-linked Prealgebra refresher skills", () => {
    const prealgConcepts = new Set(PREALG_SKILLS.map((s) => s.conceptId));
    const actPrealgRefs = ACT_UNITS.flatMap((u) => u.skills)
      .filter((s) => s.foundation && /^(num|ratio|alg\.linear)\./.test(s.conceptId))
      .map((s) => s.conceptId);
    expect(actPrealgRefs.length).toBeGreaterThanOrEqual(7);
    for (const cid of actPrealgRefs) {
      expect(prealgConcepts.has(cid), `Missing ACT foundation conceptId ${cid}`).toBe(true);
    }
  });
});
