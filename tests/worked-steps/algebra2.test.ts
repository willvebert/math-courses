/**
 * Algebra 2 worked-step verification: every worked step in every Unit 5 skill (and U5 spot-the-mistake)
 * is checked for true arithmetic/algebraic equivalence, clean notation, and reaching the answer.
 * Includes intentional break proofs confirming the checker catches wrong steps.
 */
import type { ProblemObject } from "@vdm/contracts";
import { describe, expect, it } from "vitest";
import { SPECIAL, TYPES, engine } from "../../courses/algebra2/engine.ts";
import { unfinishedMath } from "./display.ts";
import { chain, close, evalMath, hasRelation, holds, variables } from "./evaluate.ts";

const SEEDS = Array.from({ length: 60 }, (_, i) => 1 + i * 37);
const ALL: Array<readonly [string, string]> = [
  ...Object.entries(TYPES).flatMap(([skill, types]) => types.map((t) => [skill, t.name] as const)),
  ...Object.entries(SPECIAL).flatMap(([skill, types]) => types.map((t) => [skill, t.name] as const))
];

const SAMPLES = [-2.7, -0.43, 0.71, 3.19, 5.63];
const squash = (s: string) => s.replace(/\\left|\\right|\\[,;: ]|[\s{}$]/g, "").replace(/\\dfrac/g, "\\frac");

/** Extracts standalone algebraic/numeric equations from a step's LaTeX (excluding text/inequality/domain-tag chunks). */
function stepEquations(latex: string): string[] {
  return latex
    .replace(/\\quad\s*\([^)]*\\ne[^)]*\)/g, "")
    .split(/\\implies|\\Rightarrow|\\iff|\\quad|,\\;/)
    .map((s) => s.trim())
    .filter((s) => s && hasRelation(s) && !/\\text|\\ne\b|\\deg|\\infty|t_\{/.test(s));
}

/** Verifies every numeric identity and chained algebraic equivalence in a problem's worked steps. */
export function verifyA2Steps(p: ProblemObject): { wrong: string[]; checked: number } {
  const wrong: string[] = [];
  let checked = 0;

  if (p.steps.length < 2) wrong.push(`${p.id}: fewer than 2 steps`);
  for (const s of p.steps) {
    if (s.annotation.trim().length < 8) wrong.push(`${p.id}: short annotation "${s.annotation}"`);
    if (!s.latex) continue;
    for (const eq of stepEquations(s.latex)) {
      const parts = chain(eq);
      if (parts.length < 3) continue;
      // Check every adjacent numeric pair (catches both `2 + 3 = 5` and `k = 5 * 12 = 65`).
      for (let i = 0; i + 2 < parts.length; i += 2) {
        const left = parts[i]!.trim();
        const rel = parts[i + 1]!;
        const right = parts[i + 2]!.trim();
        if (!left || !right) continue;
        if (variables(left).size === 0 && variables(right).size === 0) {
          try {
            if (!holds(`${left} ${rel} ${right}`)) wrong.push(`${p.id}: false numeric step "${left} ${rel} ${right}"`);
            else checked++;
          } catch {
            // Non-numeric relation skipped.
          }
        } else if (rel === "=" && (p.answer.type === "expression" || i >= 2)) {
          // For expression simplifications, every `=` is an identity; for equations, `A = B = C` means `B = C` (i >= 2) is an identity.
          const lv = variables(left);
          const rv = variables(right);
          if ([...lv, ...rv].every((v) => v === "x") && (lv.has("x") || rv.has("x"))) {
            let validPts = 0;
            let ok = true;
            for (const x of SAMPLES) {
              try {
                const a = evalMath(left, { x });
                const b = evalMath(right, { x });
                if (Number.isFinite(a) && Number.isFinite(b)) {
                  validPts++;
                  if (!close(a, b)) ok = false;
                }
              } catch {
                // Skip pole.
              }
            }
            if (validPts >= 3) {
              if (!ok) wrong.push(`${p.id}: non-equivalent algebraic chain "${left} = ${right}"`);
              else checked++;
            }
          }
        }
      }
    }
  }

  // Non-choice items must reach their printed answer in the last 3 steps.
  if (p.answer.type !== "choice") {
    const tail = squash(p.steps.slice(-3).map((s) => `${s.latex ?? ""} ${s.annotation}`).join(" "));
    const target = squash(p.answer.latex ?? p.answer.canonical);
    if (!tail.includes(target)) {
      // Allow comma-separated lists checked value by value.
      const parts = target.split(",");
      if (!parts.every((part) => tail.includes(part))) {
        wrong.push(`${p.id}: worked steps never reach ${p.answer.latex ?? p.answer.canonical}`);
      }
    }
  }

  return { wrong, checked };
}

describe("Algebra 2 Unit 5 worked steps", () => {
  it.each(ALL)("%s %s: every step is true, clean, and reaches the answer", (skill, variant) => {
    for (const surface of ["study", "exam"] as const) {
      for (const seed of SEEDS) {
        const p = engine.generate(skill, seed, { surface, variant });
        expect(verifyA2Steps(p).wrong, `${p.id} (${variant})`).toEqual([]);
        expect(unfinishedMath(p), `${p.id} unfinished display`).toEqual([]);
      }
    }
  });

  it("catches planted errors: wrong arithmetic, broken algebraic chain, and missing final answer", () => {
    const arith = structuredClone(engine.generate("U5.S6", 7, { surface: "study", variant: "inverse_variation" }));
    arith.steps[0]!.latex = "k = 5 \\cdot 12 = 65";
    expect(verifyA2Steps(arith).wrong.join()).toContain("false numeric step");

    const chainErr = structuredClone(engine.generate("U5.S3", 7, { surface: "study", variant: "subtract_factored_lcd" }));
    chainErr.steps[0]!.latex = "(x + 1)^2 = x^2 + 1 = x^2 + 2x + 1";
    expect(verifyA2Steps(chainErr).wrong.join()).toContain("non-equivalent algebraic chain");

    const lost = structuredClone(engine.generate("U5.S1", 7, { surface: "study", variant: "simplify_quad" }));
    lost.steps = lost.steps.slice(0, 1);
    expect(verifyA2Steps(lost).wrong.join()).toContain("fewer than 2 steps");
  });
});
