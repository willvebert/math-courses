/**
 * Shared Cartridge Quality Gate (encodes `docs/v2/05-cartridge-authoring-and-quality-spec.md` §8).
 *
 * - Baseline invariants run on EVERY registered cartridge (live + devOnly) on every `npx vitest run`.
 * - Strict Section 8 Pre-Ship rules run automatically on any NEW cartridge (outside `LEGACY_AUDIT_DEBT`)
 *   and can be run against the 4 existing live cartridges anytime via:
 *     STRICT_CARTRIDGE_GATE=1 npx vitest run tests/ui/cartridge-quality-gate.test.ts
 */
import { describe, expect, it } from "vitest";
import type { CourseModule, Lesson, ProblemObject } from "@vdm/contracts";
import { listCourses } from "../../courses/registry.ts";

const SEEDS = [1001, 2002, 3003, 4004, 5005] as const;

/**
 * Existing courses with tracked remediation items in `student-audit-notes.md` (Phases 1–3).
 * Any new cartridge added to `courses/registry.ts` is NOT in this set and must pass the full strict gate.
 */
const LEGACY_AUDIT_DEBT = new Set(["prealgebra", "algebra1", "sat-math", "act-math"]);

/**
 * Question types that tell no story, in skills labeled `hasWordScaffold` (owner, 2026-12-24). Every other type in a labeled
 * skill must carry a breakdown, so a new type fails until it has one or is listed here as plain math. A type is a
 * variant name, or a pattern for the question text where the engine does not name its variants.
 */
const PLAIN_MATH: Record<string, Record<string, ReadonlyArray<string | RegExp>>> = {
  prealgebra: { "U9.S5": ["mean", "median"] },
  algebra1: { "U7.S3": [/^Solve using the Quadratic Formula/], "U8.S5": [/exact simplified distance/, /^Find the midpoint/] },
  algebra2: { "U5.S6": ["inverse_variation"] },
  "sat-math": { "U1.S1": ["target", "solve"], "U1.S5": ["flip", "point"] },
  "act-math": { "U0.S3": ["target"], "U2.S4": ["count", "paramk", "combo", "figSystem"], "U4.S4": ["solve", "figExp"], "U5.S5": ["house"] }
};
const isPlain = (courseId: string, p: ProblemObject): boolean =>
  (PLAIN_MATH[courseId]?.[p.skillId] ?? []).some((t) => (typeof t === "string" ? t === p.variant : t.test(p.promptText)));

const FORCE_STRICT = process.env.STRICT_CARTRIDGE_GATE === "1";

const JARGON_RE = /\b(homework|your teacher|teacher mode|class readiness|remediation)\b/i;
const DOUBLE_SIGN_RE = /(?:\+\s+-\d|-\s+-\d|\b(?:subtract|add)\s+-\d)/i;
const RAW_DESMOS_BRACE_EXP_RE = /\^\{[^}]+\}/;
const UNBOUND_DESMOS_PLACEHOLDER_RE = /\b(?:midpoint\(A\s*,\s*B\)|repeat\(\s*Values\s*,\s*Freqs\s*\))/;

function collectLessonText(lesson: Lesson): string {
  const parts: string[] = [
    lesson.title,
    lesson.whyItMatters ?? "",
    lesson.intuition ?? "",
    lesson.keyRule.summary,
    ...(lesson.steps ?? []).map((s) => `${s.title} ${s.body}`),
    ...(lesson.traps ?? []).map((t) => `${t.title} ${t.text}`)
  ];
  return parts.join(" ");
}

function allSkills(mod: CourseModule) {
  return mod.config.units.flatMap((u) => u.skills);
}

describe("Cartridge Quality Gate (Spec 05 §8)", () => {
  const entries = listCourses({ dev: true });

  for (const entry of entries) {
    const strict = FORCE_STRICT || !LEGACY_AUDIT_DEBT.has(entry.id);

    describe(`${entry.id}${strict ? " [STRICT GATE]" : " [BASELINE]"}`, () => {
      let mod: CourseModule;
      let lessons: Lesson[] = [];
      const studyProblems: ProblemObject[] = [];
      const drillProblems: ProblemObject[] = [];

      it("loads cartridge module and generates 5 seeds per skill without crashes", async () => {
        mod = await entry.load();
        const skills = allSkills(mod);
        expect(skills.length).toBeGreaterThan(0);

        const loadedLessons: Lesson[] = [];
        for (const u of mod.config.units) {
          const byId = await mod.lessons(u.id);
          for (const sk of u.skills) {
            const l = byId[sk.id];
            if (l) loadedLessons.push(l);
            for (const seed of SEEDS) {
              studyProblems.push(mod.engine.generate(sk.id, seed, { surface: "study" }));
              drillProblems.push(mod.engine.generate(sk.id, seed, { surface: "drill" }));
            }
          }
        }
        lessons = loadedLessons;
        expect(lessons.length).toBe(skills.length);
      });

      it("baseline: 0 duplicate MC choices, at least 2 steps and 2 hints everywhere, and allowedTools=[] on Drill", () => {
        const dupChoiceErrors: string[] = [];
        const zeroStepErrors: string[] = [];
        const oneStepErrors: string[] = [];
        const oneHintErrors: string[] = [];
        const drillToolErrors: string[] = [];

        for (const p of studyProblems) {
          if (p.choices && p.choices.length > 0) {
            const labels = p.choices.map((c) => (c.label || c.latex || "").trim());
            if (new Set(labels).size !== labels.length) {
              dupChoiceErrors.push(`${p.skillId}@${p.seed}`);
            }
          }
          if ((p.steps?.length ?? 0) === 0) {
            zeroStepErrors.push(`${p.skillId}@${p.seed}`);
          }
        }
        for (const p of [...studyProblems, ...drillProblems]) {
          if ((p.steps?.length ?? 0) < 2) oneStepErrors.push(`${p.skillId}@${p.seed} ${p.surface}`);
          if ((p.hints?.length ?? 0) < 2) oneHintErrors.push(`${p.skillId}@${p.seed} ${p.surface}`);
        }

        for (const p of drillProblems) {
          if ((p.allowedTools ?? []).length > 0) {
            drillToolErrors.push(`${p.skillId}: ${p.allowedTools.join(",")}`);
          }
        }

        expect(dupChoiceErrors, "duplicate MC choices").toEqual([]);
        expect(zeroStepErrors, "zero-step solutions").toEqual([]);
        expect(oneStepErrors, "solutions with fewer than 2 steps").toEqual([]);
        expect(oneHintErrors, "questions with fewer than 2 hints, in practice or on the phone drill").toEqual([]);
        expect(drillToolErrors, "drill problems must not allow calculators").toEqual([]);
      });

      it("baseline: 100% valid Error Debuggers and 0 classroom jargon in lessons", () => {
        const debuggerErrors: string[] = [];
        const jargonErrors: string[] = [];

        for (const l of lessons) {
          const dbg = l.errorDebugger;
          if (!dbg) {
            debuggerErrors.push(`${l.id}: missing errorDebugger`);
          } else {
            if (dbg.errorLineIndex < 0 || dbg.errorLineIndex >= dbg.lines.length) {
              debuggerErrors.push(`${l.id}: errorLineIndex out of bounds`);
            }
            if ((dbg.reasons?.length ?? 0) < 2) {
              debuggerErrors.push(`${l.id}: fewer than 2 reasons`);
            }
            if (!dbg.counterexample || !dbg.counterexample.trim()) {
              debuggerErrors.push(`${l.id}: missing counterexample`);
            }
          }

          const m = collectLessonText(l).match(JARGON_RE);
          if (m) {
            jargonErrors.push(`${l.id}: "${m[0]}"`);
          }
        }

        expect(debuggerErrors, "invalid Error Debuggers").toEqual([]);
        expect(jargonErrors, "classroom jargon found").toEqual([]);
      });

      it("gives every story question a breakdown and every question partly worked steps, in the skills labeled for them", () => {
        const missing = new Set<string>();
        const unused = new Set(Object.entries(PLAIN_MATH[entry.id] ?? {}).flatMap(([id, types]) => types.map((t) => `${id} ${t}`)));
        for (const s of allSkills(mod).filter((k) => k.hasWordScaffold || k.hasFadedSteps)) {
          for (let seed = 1; seed <= 150; seed++) {
            const p = mod.engine.generate(s.id, seed * 7919, { surface: "study" });
            const type = `${s.id} ${p.variant ?? p.promptText}`;
            if (s.hasFadedSteps && !p.fadedSteps) missing.add(`${type}: worked steps`);
            if (!s.hasWordScaffold) continue;
            for (const t of PLAIN_MATH[entry.id]?.[s.id] ?? []) if (typeof t === "string" ? t === p.variant : t.test(p.promptText)) unused.delete(`${s.id} ${t}`);
            if (!p.wordScaffold && !isPlain(entry.id, p)) missing.add(`${type}: breakdown`);
          }
        }
        expect([...missing], "types with nothing to show").toEqual([]);
        expect([...unused], "listed as plain math but never asked").toEqual([]);
      });

      if (strict) {
        it("strict: 100% graduated >=2 hints, 100% MC distractor feedback, and 0 double-sign/notation hits", () => {
          const singleHint: string[] = [];
          const emptyFeedback: string[] = [];
          const signHits: string[] = [];

          for (const p of studyProblems) {
            if ((p.hints?.length ?? 0) < 2) singleHint.push(`${p.skillId}@${p.seed}`);
            for (const c of p.choices ?? []) {
              if (!c.isCorrect && !(c.feedback && c.feedback.trim())) {
                emptyFeedback.push(`${p.skillId}@${p.seed}:${c.id}`);
              }
            }
            const stepText = (p.steps ?? []).map((s) => `${s.annotation ?? ""} ${s.latex ?? ""}`);
            const blob = [p.promptText, ...(p.hints ?? []), ...stepText].join(" | ");
            if (DOUBLE_SIGN_RE.test(blob)) {
              signHits.push(`${p.skillId}@${p.seed}`);
            }
          }

          expect(singleHint, "skills with <2 hints").toEqual([]);
          expect(emptyFeedback, "MC distractors with empty feedback").toEqual([]);
          expect(signHits, "raw double-sign or subtract-negative phrasing").toEqual([]);
        });

        it("strict: no duplicate inline-check, and clean Desmos guides", () => {
          const dupInlineCheck: string[] = [];
          const desmosErrors: string[] = [];

          for (const l of lessons) {
            if ((l.widgets ?? []).some((w) => w.type === "inline-check")) {
              dupInlineCheck.push(l.id);
            }
          }

          for (const g of mod.config.desmosGuides ?? []) {
            const text = JSON.stringify(g);
            if (RAW_DESMOS_BRACE_EXP_RE.test(text)) desmosErrors.push(`${g.id}: raw LaTeX ^{...} exponent`);
            if (UNBOUND_DESMOS_PLACEHOLDER_RE.test(text)) desmosErrors.push(`${g.id}: unbound placeholder syntax`);
          }

          expect(dupInlineCheck, "embedded inline-check duplicates LessonView Quick Check").toEqual([]);
          expect(desmosErrors, "Desmos guide syntax errors").toEqual([]);
        });
      }
    });
  }
});
