import katex from "katex";
import { describe, expect, it } from "vitest";
import { CourseConfigSchema, ProblemObjectSchema, type ProblemObject } from "@vdm/contracts";
import { parseRichText } from "@vdm/math-kernel";
import { config } from "../../courses/algebra1/config.ts";
import { ALG1_REFRESHERS, ALG1_SKILLS, ALG1_UNITS, type Alg1RefresherId } from "../../courses/algebra1/curriculum.ts";
import { engine, getRefresher } from "../../courses/algebra1/engine.ts";
import { visuals } from "../../courses/algebra1/visuals.ts";
import { WATCHOUT_LABELS } from "../../courses/algebra1/watchouts.ts";
import { gradeItem } from "../../packages/core/items/grade.ts";

const FORBIDDEN_COPY = /\b(remediation|teacher mode|class readiness|classroom|homework|your teacher)\b/i;
const PROSE_IN_MATH = /^\s*(open|closed|true|false|yes|no|above|below|left|right|none)\s*$/i;
const AMBIGUOUS_FRAC_VAR = /(?:^|[^\\a-zA-Z0-9])\d+\/\d+[a-zA-Z]\b/;
const DOUBLE_SIGN = /(?:\+\s*-|-\s*-)/;
const BROKEN_INTERP = /\bNaN\b|\[object|(?:^|[\s=+(,])undefined(?=$|[\s),.$])/;

function checkStrictKatex(latex: string, where: string, errors: string[]): void {
  if (BROKEN_INTERP.test(latex)) {
    errors.push(`${where}: broken interpolation in ${JSON.stringify(latex)}`);
    return;
  }
  if (PROSE_IN_MATH.test(latex)) {
    errors.push(`${where}: plain English wrapped in math delimiters -> ${JSON.stringify(latex)}`);
  }
  if (AMBIGUOUS_FRAC_VAR.test(latex)) {
    errors.push(`${where}: ambiguous slash fraction before variable -> ${JSON.stringify(latex)}`);
  }
  if (DOUBLE_SIGN.test(latex)) {
    errors.push(`${where}: double sign artifact -> ${JSON.stringify(latex)}`);
  }
  try {
    katex.renderToString(latex, { throwOnError: true, strict: "error" });
  } catch (err) {
    errors.push(`${where}: ${err instanceof Error ? err.message : String(err)} -> ${JSON.stringify(latex)}`);
  }
}

const RAW_LATEX_IN_PROSE = /(?:\^\{|_\{|[a-zA-Z0-9)]\^\d+|\\(?:frac|sqrt|cdot|times|le|ge|ne|infty|pm|quad|text|left|right|hat)\b)/;

function checkRichText(text: string, where: string, errors: string[]): void {
  if (/\bNaN\b|\[object/.test(text) || /=\s*undefined\b|\$undefined\$/.test(text)) {
    errors.push(`${where}: broken interpolation in ${JSON.stringify(text)}`);
  }
  if (FORBIDDEN_COPY.test(text)) {
    errors.push(`${where}: forbidden classroom jargon in ${JSON.stringify(text)}`);
  }
  for (const tok of parseRichText(text)) {
    if (tok.type === "math") {
      checkStrictKatex(tok.latex, where, errors);
    } else if (tok.type === "text") {
      if (AMBIGUOUS_FRAC_VAR.test(tok.text)) {
        errors.push(`${where}: ambiguous slash fraction in prose -> ${JSON.stringify(tok.text)}`);
      }
      if (RAW_LATEX_IN_PROSE.test(tok.text)) {
        errors.push(`${where}: unwrapped raw LaTeX in prose -> ${JSON.stringify(tok.text)}`);
      }
    }
  }
}

function auditProblemQuality(prob: ProblemObject, where: string, errors: string[]): void {
  checkRichText(prob.promptText, `${where}.promptText`, errors);
  if (prob.promptLatex) checkStrictKatex(prob.promptLatex, `${where}.promptLatex`, errors);
  if (prob.answer.latex) checkStrictKatex(prob.answer.latex, `${where}.answer.latex`, errors);
  prob.hints.forEach((h, i) => checkRichText(h, `${where}.hints[${i}]`, errors));
  prob.steps.forEach((st, i) => {
    if (st.latex) checkStrictKatex(st.latex, `${where}.steps[${i}].latex`, errors);
    checkRichText(st.annotation, `${where}.steps[${i}].annotation`, errors);
  });
  prob.choices?.forEach((c, i) => {
    if (c.latex) checkStrictKatex(c.latex, `${where}.choices[${i}].latex`, errors);
    else checkRichText(c.label, `${where}.choices[${i}].label`, errors);
    checkRichText(c.feedback, `${where}.choices[${i}].feedback`, errors);
  });
  prob.misconceptions.forEach((m, i) => checkRichText(m.feedback, `${where}.misconceptions[${i}].feedback`, errors));
  if (prob.wordScaffold) {
    const ws = prob.wordScaffold;
    checkRichText(ws.targetPrompt, `${where}.ws.targetPrompt`, errors);
    checkRichText(ws.targetQuantity, `${where}.ws.targetQuantity`, errors);
    ws.cluePhrases.forEach((cp, i) => {
      checkRichText(cp.text, `${where}.ws.clue[${i}].text`, errors);
      checkStrictKatex(cp.mathPiece, `${where}.ws.clue[${i}].mathPiece`, errors);
    });
    checkRichText(ws.varPrompt, `${where}.ws.varPrompt`, errors);
    ws.varOptions.forEach((vo, i) => checkRichText(vo.label, `${where}.ws.varOptions[${i}]`, errors));
    checkRichText(ws.concreteCheck.prompt, `${where}.ws.concreteCheck`, errors);
    ws.translationSteps.forEach((ts, i) => {
      checkRichText(ts.english, `${where}.ws.translation[${i}].english`, errors);
      checkStrictKatex(ts.mathLatex, `${where}.ws.translation[${i}].mathLatex`, errors);
    });
    checkStrictKatex(ws.modelLatex, `${where}.ws.modelLatex`, errors);
    checkRichText(ws.sanityQuestion, `${where}.ws.sanityQuestion`, errors);
    checkRichText(ws.sanityAnswer, `${where}.ws.sanityAnswer`, errors);
    checkRichText(ws.unitTrapCheck, `${where}.ws.unitTrapCheck`, errors);
  }
}

const ALGEBRA1_SKILLS_FOR_HINTS = config.units.flatMap((u) => u.skills.map((k) => k.id));

describe("Algebra 1 v2 config & curriculum", () => {
  it("gives every question a second hint on both surfaces, and never the same hint twice", () => {
    for (const skill of ALGEBRA1_SKILLS_FOR_HINTS) for (let seed = 1; seed <= 200; seed++) {
      for (const surface of ["study", "drill"] as const) {
        const { hints } = engine.generate(skill, seed, { surface });
        expect(new Set(hints).size, `${skill} seed ${seed} ${surface}`).toBe(hints.length);
        expect(hints.length, `${skill} seed ${seed} ${surface}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("tells 1.4 and 2.6 through five stories each, the same way on both surfaces", () => {
    const stories = (skill: string, words: readonly string[]) => {
      for (const surface of ["study", "drill"] as const) {
        const texts = Array.from({ length: 200 }, (_, i) => engine.generate(skill, i + 1, { surface }).promptText);
        for (const w of words) expect(texts.some((t) => t.toLowerCase().includes(w)), `${skill} ${surface} ${w}`).toBe(true);
      }
    };
    stories("U1.S4", ["notebooks", "seed packets", "paintbrushes", "muffins", "bus tickets"]);
    stories("U2.S6", ["adult tickets", "trucks", "large pizzas", "sweatshirts", "adult bikes"]);
  });

  it("validates strictly as a linear math course (9 units, 52 skills, 14 assessments, no prereqUnits)", () => {
    const parsed = CourseConfigSchema.parse(config);
    expect(parsed.id).toBe("algebra1");
    expect(parsed.subject).toBe("math");
    expect(parsed.syncPrefix).toBe("A1");
    expect(parsed.desmosUrl).toBe("https://www.desmos.com/testing/collegeboard/graphing");
    expect(parsed.units).toHaveLength(9);
    expect(ALG1_UNITS).toHaveLength(9);
    expect(ALG1_SKILLS).toHaveLength(52);
    expect(parsed.assessments).toHaveLength(14);
    for (const u of parsed.units) expect(u.prereqUnits).toBeUndefined();

    // MIDTERM & FINAL are staff-gated; U2-U9 have 3 spiral tail items
    const byId = Object.fromEntries(parsed.assessments.map((a) => [a.id, a]));
    expect(byId.MIDTERM?.staffGated).toBe(true);
    expect(byId.FINAL?.staffGated).toBe(true);
    expect(byId.U1?.spiralTailCount).toBe(0);
    for (const uid of ["U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"]) {
      expect(byId[uid]?.spiralTailCount, uid).toBe(3);
    }
  });

  it("includes all 16 canonical watch-out labels and 5 refresher drawers", () => {
    expect(Object.keys(WATCHOUT_LABELS)).toHaveLength(16);
    expect(Object.keys(ALG1_REFRESHERS)).toHaveLength(5);
  });

  it("uses canonical cross-course conceptIds with zero duplicates across the 52 skills", () => {
    const ids = ALG1_SKILLS.map((s) => s.conceptId);
    expect(new Set(ids).size).toBe(52);
    for (const id of ids) {
      expect(id).toMatch(/^(num|ratio|alg|fn|geo|trig|stats|vec|calc)\./);
    }
  });
});

describe("Algebra 1 v2 engine & kernel grading", () => {
  it("is 100% deterministic, schema-valid, choice-hygienic, and self-grading across 52 skills × 100 seeds × study/drill", () => {
    const failures: string[] = [];
    const desmosAllowedSkills = new Set(["U6.S5", "U9.S4", "U9.S5"]);

    for (const skill of ALG1_SKILLS) {
      for (const surface of ["study", "drill"] as const) {
        for (let seed = 1; seed <= 100; seed++) {
          const prob = engine.generate(skill.id, seed, { surface });
          const parsed = ProblemObjectSchema.safeParse(prob);
          if (!parsed.success) {
            failures.push(`schema ${skill.id}|${surface}|${seed}: ${parsed.error.issues[0]?.message}`);
            continue;
          }
          if (seed <= 5) {
            const again = engine.generate(skill.id, seed, { surface });
            if (JSON.stringify(again) !== JSON.stringify(prob)) {
              failures.push(`nondet ${skill.id}|${surface}|${seed}`);
            }
          }
          if (surface === "drill" && prob.allowedTools.length > 0) {
            failures.push(`drill-tools ${skill.id}|${seed}: ${JSON.stringify(prob.allowedTools)}`);
          }
          if (prob.allowedTools.includes("desmos") && (surface !== "study" || !desmosAllowedSkills.has(skill.id))) {
            failures.push(`illegal-desmos ${skill.id}|${surface}|${seed}`);
          }
          if (prob.choices) {
            for (const c of prob.choices) {
              if (!c.isCorrect && !c.misconceptionTag) {
                failures.push(`missing-tag ${skill.id}|${surface}|${seed}|${c.id}`);
              }
            }
          }
          const graded = gradeItem(prob, prob.answer.canonical);
          if (graded.status !== "correct") {
            failures.push(
              `grade ${skill.id}|${surface}|${seed} (${prob.answerType} / ${JSON.stringify(prob.answer.canonical)}): got ${graded.status} (${graded.nudgeCode ?? graded.feedback})`
            );
          }
        }
      }
    }
    expect(failures.slice(0, 20), `${failures.length} failures`).toEqual([]);
  });

  it("renders every generated problem, hint, step, choice, and scaffold cleanly under strict KaTeX with zero formatting defects", () => {
    const errors: string[] = [];
    for (const skill of ALG1_SKILLS) {
      for (const surface of ["study", "drill"] as const) {
        for (let seed = 1; seed <= 50; seed++) {
          const prob = engine.generate(skill.id, seed, { surface });
          auditProblemQuality(prob, `${skill.id}|${surface}|${seed}`, errors);
        }
      }
    }
    for (const refId of Object.keys(ALG1_REFRESHERS) as Alg1RefresherId[]) {
      for (let seed = 1; seed <= 5; seed++) {
        auditProblemQuality(getRefresher(refId, seed, "study"), `ref:${refId}|${seed}`, errors);
      }
    }
    expect(errors.slice(0, 25), `${errors.length} strict KaTeX / formatting errors`).toEqual([]);
  });

  it("enforces Desmos OFF on all exam assessments, including U6 and U9", () => {
    for (const a of config.assessments) {
      const built = engine.generateAssessment(a, "A", 77, "exam");
      const base = built.items.filter((it) => !it.spiral);
      const tail = built.items.filter((it) => it.spiral);
      expect(base.length, a.id).toBe(a.itemCount);
      expect(tail.length, `${a.id} spiral`).toBe(a.spiralTailCount);
      const sigs = new Set(built.items.map((it) => `${it.problem.promptText}||${it.problem.promptLatex ?? ""}||${JSON.stringify(it.problem.visual ?? null)}`));
      expect(sigs.size, `${a.id} unique prompts`).toBe(built.items.length);
      for (const it of built.items) {
        expect(it.problem.allowedTools, `${a.id} item ${it.index} no desmos`).not.toContain("desmos");
        expect(gradeItem(it.problem, it.problem.answer.canonical).status, `${a.id} item ${it.index}`).toBe("correct");
      }
    }
  });

  it("generates distinct twins via generateTwin and valid reactive refreshers via getRefresher", () => {
    for (const skillId of ["U1.S1", "U2.S3", "U3.S4", "U4.S1", "U5.S5", "U6.S2", "U7.S2", "U8.S4", "U9.S4"]) {
      const p = engine.generate(skillId, 42, { surface: "study" });
      const t = engine.generateTwin(p);
      expect(t.skillId).toBe(skillId);
      expect(t.seed).not.toBe(p.seed);
      expect(t.promptLatex !== p.promptLatex || t.promptText !== p.promptText).toBe(true);
    }

    for (const refId of Object.keys(ALG1_REFRESHERS) as Alg1RefresherId[]) {
      const p = getRefresher(refId, 17, "study");
      expect(ProblemObjectSchema.safeParse(p).success).toBe(true);
      expect(gradeItem(p, p.answer.canonical).status).toBe("correct");
    }
  });

  it("renders all 3 Unit 9 custom visuals with CSS-tokenized allowlisted paints only (zero hex colors) and clipped scatter trend lines", () => {
    const samples: Array<[string, Record<string, unknown>]> = [
      ["algebra-box-plot", { title: "Scores", min: 10, q1: 14, median: 18, q3: 22, max: 28, outliers: [42] }],
      ["algebra-dot-plot", { values: [5, 6, 6, 7, 8, 8, 8, 9], labelA: "Sample" }],
      ["algebra-dot-plot", { seriesA: [10, 11, 12, 12, 13, 14], seriesB: [7, 8, 12, 12, 16, 17], labelA: "Set A", labelB: "Set B" }],
      ["algebra-scatter-residual", { mode: "both", points: [{ x: 1, y: 3 }, { x: 2, y: 6 }, { x: 3, y: 8 }], slope: 2.5, intercept: 0.5 }],
      ["algebra-scatter-residual", { mode: "both", points: [{ x: 1, y: 5 }, { x: 2, y: 7 }, { x: 3, y: 9 }], slope: 15, intercept: -10 }],
      ["algebra-scatter-residual", { mode: "residual", points: [{ x: 1, y: 1 }, { x: 2, y: -2 }, { x: 3, y: 1.5 }] }]
    ];
    for (const [type, data] of samples) {
      const fn = visuals[type];
      expect(fn, type).toBeTypeOf("function");
      const out = fn!(data);
      expect(out.viewBox).toMatch(/^0 0 \d+ \d+$/);
      expect(out.ariaLabel.length).toBeGreaterThan(5);
      expect(out.nodes.length).toBeGreaterThan(0);
      expect(JSON.stringify(out.nodes), `${type} hex color`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      // Verify every trend line stays strictly inside the scatter plot frame [30, 166]
      if (type === "algebra-scatter-residual" && data.mode === "both") {
        for (const n of out.nodes) {
          if (n.tag === "line" && n.attrs?.stroke === "var(--svg-curve-secondary)") {
            expect(Number(n.attrs.y1)).toBeGreaterThanOrEqual(30);
            expect(Number(n.attrs.y1)).toBeLessThanOrEqual(166);
            expect(Number(n.attrs.y2)).toBeGreaterThanOrEqual(30);
            expect(Number(n.attrs.y2)).toBeLessThanOrEqual(166);
          }
        }
      }
    }
  });
});
