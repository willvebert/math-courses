# Algebra 2 Pilot Build Log (Unit 5: Rational Expressions & Functions)

**Branch:** `algebra2` (branched from `geometry` at `94bd184`)  
**Worktree folder:** `/Users/willvebert/Documents/Development Archive/math-courses-algebra2`  
**Course folder:** `courses/algebra2/`  
**Date:** 2026-12-25

---

## 1. Test Results: Baseline vs. Final

### Baseline (Fresh Worktree Before Any Changes)

| Command | Result | Exact Counts / Notes |
| --- | --- | --- |
| `npm run typecheck` | Pass | 0 errors across all 4 TypeScript configs |
| `npx vitest run` (before build) | 117 passed, 2 skipped | 2,954 passed, 17 skipped (`budget.test.ts` and `dist.test.ts` skip when `dist/` has not been built yet, plus 1 pre-existing skipped test in `tests/sat/sat-grid-val.test.ts`). One pre-existing flaky teardown timer error (`ReferenceError: document is not defined` in `packages/core/a11y/focus.ts:15` during teardown of `tests/ui/mentor-admin.test.tsx`; re-running `mentor-admin.test.tsx` alone passed 17/17 with 0 errors). |
| `npm run build` | Pass | 429 modules transformed, built in 586 ms |
| `npx vitest run tests/build/` (after build) | Pass | 3 files passed, 21/21 tests (`redirects` 8, `dist` 7, `budget` 6) |

### Final (After Last Edit, Full Build + Full Test Suite)

| Command | Result | Exact Counts / Notes |
| --- | --- | --- |
| `npm run typecheck` | Pass | 0 errors across all 4 TypeScript configs |
| `npm run build` | Pass | 433 modules transformed, clean production build (`algebra2` stays `devOnly`, excluded from production bundle; all bundle budgets pass) |
| `npx vitest run` (after build) | **124 passed (124 files)** | **3,092 passed, 1 skipped (3,093 total)** — 0 failures, 0 unhandled errors. The 1 skipped test is the pre-existing skipped case in `tests/sat/sat-grid-val.test.ts`. |

---

## 2. Shared Files Changed and Why

### Part A — Shared Grading & Graph Upgrades (Committed Separately in `18b5d9a`)
1. `packages/math-kernel/src/exact/polynomial.ts`: Added exact monic polynomial GCD (`Polynomial.gcd`) over rational coefficients so the grader can detect uncanceled polynomial factors in rational expressions.
2. `packages/math-kernel/src/equivalence/format.ts`: Added the `reduce_rational` format nudge (plain-language "keep going" prompt) and `simplified_rational` required-form tag.
3. `packages/math-kernel/src/equivalence/finished.ts`: Added `rationalNudge`, `hasDenominatorVariable`, and `hasDivision` so rational expressions with uncanceled numeric, variable, or polynomial factors, uncombined sums/products of fractions, or nested/complex fractions are held back (and copying the question is never marked correct), while equivalent reduced forms (such as factored vs. expanded denominators or sign placement) are accepted.
4. `packages/math-kernel/src/equivalence/prober.ts` & `packages/math-kernel/src/equivalence/grade.ts`: Wired `rationalNudge` into expression grading and added a bounded isolated-hole fallback (`allowIsolatedHoles: 3`) so an unreduced rational answer whose removable hole lands on a fixed probe point (such as $x = 2$) reliably gets the "keep going" nudge in Practice and 0 credit on tests instead of a false `domain_mismatch`.
5. `packages/math-kernel/src/equivalence/input.ts` & `packages/core/items/grade.ts`: Added an `excluded` read hint so excluded-value questions accept `x ≠ 3`, `x != 3`, `x \neq 3`, `x ≠ -2, 3`, `x ≠ -2, x ≠ 3`, and `x ≠ ±3`, while regular solve-for-$x$ questions still reject `x ≠ 3`.
6. `packages/core/visuals/fn-graph.ts`: Added the shared declarative rational-function graph renderer supporting curve branches split across vertical asymptotes, open-circle holes, dashed vertical and horizontal asymptotes, labeled axes/scales, theme CSS variables only (no hex colors), and giveaway-free screen-reader descriptions (`describeFnGraph`).
7. `tests/exam/rational-grading-and-graphs.test.ts`: Added 11 tests covering all three Part A items.

### Part B & C — Registration & Shared Test Wiring (Committed in `993e36b` & `f06ff36`)
8. `courses/registry.ts`: Registered `algebra2` in `DEV_COURSES` with `devOnly: true` (not in `LEGACY_AUDIT_DEBT`, not in `LIVE_COURSES`).
9. `tests/ui/cartridge-quality-gate.test.ts`: Added `algebra2` (`U5.S6: ["inverse_variation"]`) to `PLAIN_MATH` so the strict quality gate validates all 6 skills cleanly.
10. `tests/exam/finished-answers.test.ts`, `tests/exam/saved-questions.test.ts`, `tests/exam/test-tools.test.ts`, `tests/exam/no-repeats.test.ts`, `tests/learn/stuck-rule.test.ts`: Added `algebra2` to all shared exam, grading, tool, non-repeat, and pass-bar/retake checks.
11. `tests/lessons/example-steps.test.ts`, `tests/lessons/no-exclamation-marks.test.ts`, `tests/lessons/lesson-pictures.test.ts`: Added `algebra2` (6 lessons, 6 pictures). Widened `lesson-pictures.test.ts` filename matching from `/^u\d\.ts$/` to `/^u\d+\.ts$/` (required for 10+ unit courses per Playbook §6) and added validation for `fnGraph` rational curves.
12. `tests/ui/spot-the-mistake.test.tsx`, `tests/ui/lab-missions.test.tsx`, `tests/ui/lab-predictions.test.tsx`, `tests/ui/spoken-math.test.tsx`, `tests/ui/one-quick-check.test.tsx`, `tests/ui/breakdowns.test.ts`: Added `algebra2` across every UI quality check, plus a regression assertion in `lab-missions.test.tsx` verifying all 6 `(top, botPow)` combinations in Lab `U5.M1` render cleanly with no `undefined`/`NaN` and accurate asymptote/hole visuals.
13. `tests/ui/earlier-skills.test.tsx`: Added `algebra2` and allowed `algebra2` to link back to `algebra1` skills (as designed in file `01`).
14. `tests/giveaways/variety.test.ts`, `tests/giveaways/giveaways.test.ts`, `tests/worked-steps/core-solutions.test.ts`: Added all 6 Unit 5 skills to variety, giveaway, and worked-solution structural checks.
15. `tests/algebra2/unit5.test.ts` & `tests/worked-steps/algebra2.test.ts`: New course-specific test suites verifying all Unit 5 specs (including §5 15-question blueprint and spot-the-mistake, §8.1–§8.3 rational math/graph checks, Part A integration on live Unit 5 questions, and second-method mathematical verification of every worked step).

### Shared Written Explanations ("Explain it", Approved 2026-12-26)

> **Replaced later on 2026-12-26.** Items 16 to 23, the "Explain it" tests and walk-through, and the six "Explain it" screenshots below describe the first version. This branch now uses the shared version from the `written-explanations` branch. The Unit 5 questions did not change. What differs: self-scoring is optional, tutor points start blank, paper must be marked as seen, a revision opens only after a tutor marks a point as missed, and the table in `0021` is different. The current rules are in `written-explanations-addition.md`.

16. `packages/contracts/src/explanation.ts`, `packages/contracts/src/index.ts`, `packages/contracts/src/cartridge.ts`, `packages/contracts/src/api.ts`: Added Zod schemas for `WrittenExplanation` families (requiring at least 3 versions: 2 student + 1 tutor, point criteria summing to `maxPoints`, full-credit sample, near-miss sample), saved `WrittenExplanationRecord`, `StaffWrittenExplanation`, request payloads (student endpoints never accept tutor score fields), and the optional lazy `writtenExplanations?(unitId)` hook on `CourseModule`.
17. `migrations/0021_written_explanations.sql` & `vitest.config.ts`: Added one strictly additive D1 table (`learning_written_explanations`) with covering indexes for student bootstrap and the tutor scoring queue (zero changes to `0019` or `0020` tables; owner-run on deploy, loaded locally in Miniflare tests).
18. `server/sql.ts`, `server/routes/v2.ts`, `server/routes/staff.ts`, `server/worker.ts`: Added indexed SQL queries (verified with `EXPLAIN QUERY PLAN`), student endpoints (`PUT /api/learning/explanations`, `PATCH /api/learning/explanations/:id/self-score`, bootstrap inclusion), and staff-only endpoints (`GET /api/staff/learning/explanations`, `PATCH /api/staff/learning/explanations/:id`, student snapshot inclusion; students receive `403`).
19. `packages/core/sync/client.ts` & `packages/core/learn/explanations.ts`: Added offline-first outbox sync (`submitWrittenExplanation`, `selfScoreWrittenExplanation`) and deterministic version/sample pickers (ensuring the sample uses different numbers while the student's 1 revision is still available).
20. `packages/core/app/study/ExplainItCard.tsx`, `packages/core/app/exam/ExamApp.tsx`, `packages/core/app/study/StudyDesk.tsx`: Added the lazy-loaded student "Explain it" card after any unit check (passed or not) and on Study Desk, with typed or paper mode, scoring guide hidden until submitted, self-scoring, 1 allowed revision, and display of tutor feedback once scored — never altering passing, mastery, or unit locks.
21. `packages/core/app/mentor/ExplanationsQueue.tsx`, `packages/core/app/mentor/MentorApp.tsx`, `packages/core/app/mentor/staff-api.ts`: Added the tutor "Explanations" tab (`Needs scoring` / `Scored`, one-tap point buttons, `Seen on paper`, optional comment, rubric/samples drawer) plus a summary block inside each student's Checks tab.
22. `packages/core/print/PrintSheets.tsx`, `packages/core/print/StudyPrintDoc.tsx`, `packages/core/app/study/PrintMenu.tsx`: Added printable "Explain it" sheets (Page 1 question + workspace for everyone; Page 2 scoring guide + samples rendered on a separate page break for staff only).
23. `tests/worker/written-explanations.test.ts`, `tests/ui/written-explanations.test.tsx`, `tests/worker/query-plan.test.ts`: Added full Worker security/403/revision/anti-forgery tests, UI/print/gating tests, and `EXPLAIN QUERY PLAN` coverage for the new table.

---

## 3. Unit 5 Skill-by-Skill Report (Measured Variety & Five Sample Questions Each)

### U5.S1 — Simplifying Rational Expressions & Excluded Values

- **Measured variety (1,000 seeds):** **807** distinct questions in Practice; **735** distinct questions in Phone Drill.
- **Question types:** `excluded_values` (L1), `simplify_quad` (L2), `excluded_after_cancel` (L2), `simplify_opposite` (L3).

#### Sample 1 (Level 3, `simplify_opposite`)
- **Prompt:** Simplify $\frac{8 - 2x - x^2}{x^2 - 3x + 2}$. Write the answer in lowest terms.
- **Answer:** $-\frac{x + 4}{x - 1}$ (`-(x + 4)/(x - 1)`)
- **Hints:**
  1. Factor out $-1$ from the numerator first (or factor with $(c - x)$) and watch for opposite factors like $(c - x)$ and $(x - c)$, whose ratio is $-1$.
  2. Factor the numerator as $(2 - x)(x + 4) = -(x - 2)(x + 4)$ and the denominator as $(x - 2)(x - 1)$.
- **Worked steps:**
  1. $\frac{(2 - x)(x + 4)}{(x - 2)(x - 1)}$ — Factor the numerator and the denominator.
  2. $\frac{-(x - 2)(x + 4)}{(x - 2)(x - 1)}$ — Rewrite the opposite factor $2 - x = -(x - 2)$.
  3. $-\frac{x + 4}{x - 1} \quad (x \ne 2,\; x \ne 1)$ — Cancel the common factor $(x - 2)$, keeping the negative sign in front.

#### Sample 2 (Level 2, `excluded_after_cancel`)
- **Prompt:** Which value is excluded from the original expression $\frac{x^2 - 7x + 6}{x^2 - 4x + 3}$ but not from the simplified one?
- **Choices:**
  - **A.** $x = 1$ *(correct)*
  - **B.** $x = 6$ *(distractor: `numerator_zero_excluded`)*
  - **C.** $x = 3$ *(distractor: `domain_exclusion_forgotten`)*
  - **D.** $x = -1$ *(distractor: `factor_root_sign_flip`)*
- **Answer:** $x = 1$ (`A`)
- **Hints:**
  1. Factor both the numerator and denominator to see which factor cancels. The zero of the canceled factor disappears from the simplified denominator.
  2. Factor the numerator as $(x - 1)(x - 6)$ and the denominator as $(x - 1)(x - 3)$. Which value makes the shared factor equal to zero?
- **Worked steps:**
  1. $\frac{(x - 1)(x - 6)}{(x - 1)(x - 3)}$ — Factor the numerator and denominator to list every original excluded value.
  2. $x \ne 1,\; x \ne 3$ — Both $x = 1$ and $x = 3$ make the original denominator zero.
  3. $\frac{x - 6}{x - 3}$ — After canceling $(x - 1)$, only $x = 3$ still makes the denominator zero, so $x = 1$ is excluded from the original expression only.

#### Sample 3 (Level 2, `simplify_quad`)
- **Prompt:** Simplify $\frac{3x^2 - 3x - 60}{3x^2 + 3x - 36}$. Write the answer in lowest terms.
- **Answer:** $\frac{x - 5}{x - 3}$ (`(x - 5)/(x - 3)`)
- **Hints:**
  1. Factor both the numerator and the denominator completely before canceling. Never cancel terms connected by $+$ or $-$.
  2. Factor the numerator as $3(x + 4)(x - 5)$ and the denominator as $3(x + 4)(x - 3)$, then cancel the shared factors.
- **Worked steps:**
  1. $\frac{3(x + 4)(x - 5)}{3(x + 4)(x - 3)}$ — Factor the numerator and denominator completely.
  2. $\frac{x - 5}{x - 3} \quad (x \ne -4,\; x \ne 3)$ — Cancel the common factors $3$ and $(x + 4)$, noting the excluded values from the original denominator.

#### Sample 4 (Level 1, `excluded_values`)
- **Prompt:** List every value of $x$ that is excluded from $\frac{x + 5}{x^2 - 36}$.
- **Answer:** $-6, 6$ (`-6, 6`; also accepts `x ≠ -6, 6`, `x != -6, x != 6`, `x ≠ ±6`)
- **Hints:**
  1. Excluded values are the values of $x$ that make the denominator equal to $0$. Factor the denominator and set each factor equal to $0$.
  2. Set $x^2 - 36 = 0$ and factor it as $(x + 6)(x - 6) = 0$.
- **Worked steps:**
  1. $x^2 - 36 = 0$ — A rational expression is undefined where its denominator is zero.
  2. $(x + 6)(x - 6) = 0$ — Factor the denominator completely.
  3. $x + 6 = 0 \text{ or } x - 6 = 0$ — Use the Zero-Product Property to set each factor equal to zero.
  4. $x = -6, 6$ — The excluded values are $-6, 6$ (you may also write $x \ne -6$ and $x \ne 6$).

#### Sample 5 (Level 3, `simplify_opposite`)
- **Prompt:** Simplify $\frac{18 + 3x - x^2}{x^2 - x - 30}$. Write the answer in lowest terms.
- **Answer:** $-\frac{x + 3}{x + 5}$ (`-(x + 3)/(x + 5)`)
- **Hints:**
  1. Factor out $-1$ from the numerator first (or factor with $(c - x)$) and watch for opposite factors like $(c - x)$ and $(x - c)$, whose ratio is $-1$.
  2. Factor the numerator as $(6 - x)(x + 3) = -(x - 6)(x + 3)$ and the denominator as $(x - 6)(x + 5)$.
- **Worked steps:**
  1. $\frac{(6 - x)(x + 3)}{(x - 6)(x + 5)}$ — Factor the numerator and the denominator.
  2. $\frac{-(x - 6)(x + 3)}{(x - 6)(x + 5)}$ — Rewrite the opposite factor $6 - x = -(x - 6)$.
  3. $-\frac{x + 3}{x + 5} \quad (x \ne 6,\; x \ne -5)$ — Cancel the common factor $(x - 6)$, keeping the negative sign in front.

---

### U5.S2 — Multiplying & Dividing Rational Expressions

- **Measured variety (1,000 seeds):** **891** distinct questions in Practice; **892** distinct questions in Phone Drill.
- **Question types:** `multiply_rational` (L1), `divide_rational` (L2), `division_excluded` (L2), `rectangle_length` (L3).

#### Sample 1 (Level 2, `division_excluded`)
- **Prompt:** List every value of $x$ that is excluded from the division problem $\frac{x - 6}{x + 5} \div \frac{x + 6}{x + 7}$.
- **Answer:** $-7, -6, -5$ (`-7, -6, -5`)
- **Hints:**
  1. In a division problem, exclude every value that makes either original denominator zero AND every value that makes the divisor fraction equal to zero.
  2. Set the original denominators $(x + 5) = 0$ and $(x + 7) = 0$, and also set the divisor's numerator $(x + 6) = 0$.
- **Worked steps:**
  1. $x + 5 = 0 \implies x = -5, \quad x + 7 = 0 \implies x = -7$ — First, exclude the zeros of both original denominators.
  2. $\frac{x - 6}{x + 5} \cdot \frac{x + 7}{x + 6} \implies x + 6 = 0 \implies x = -6$ — Dividing by zero is also undefined, so after flipping the divisor, its numerator becomes a denominator and its zero is excluded too.
  3. $x = -7, -6, -5$ — Putting all three together gives the excluded values $-7, -6, -5$.

#### Sample 2 (Level 2, `divide_rational`)
- **Prompt:** Divide: $\frac{x^2 + 4x - 12}{x - 4} \div \frac{x^2 - 7x + 10}{2x - 8}$. Write the answer in lowest terms.
- **Answer:** $\frac{2x + 12}{x - 5}$ (`(2x + 12)/(x - 5)`)
- **Hints:**
  1. Rewrite division as multiplication by the reciprocal of the second fraction (the divisor), then factor every polynomial before canceling.
  2. Flip the second fraction to get $\frac{x^2 + 4x - 12}{x - 4} \cdot \frac{2x - 8}{x^2 - 7x + 10}$, then factor $x^2 + 4x - 12$ and $x^2 - 7x + 10$.
- **Worked steps:**
  1. $\frac{x^2 + 4x - 12}{x - 4} \cdot \frac{2x - 8}{x^2 - 7x + 10}$ — Multiply the first fraction by the reciprocal of the second fraction.
  2. $\frac{(x + 6)(x - 2)}{x - 4} \cdot \frac{2(x - 4)}{(x - 2)(x - 5)}$ — Factor every numerator and denominator completely.
  3. $\frac{2x + 12}{x - 5}$ — Cancel the common factors $(x - 4)$ and $(x - 2)$ to write the quotient in lowest terms.

#### Sample 3 (Level 3, `rectangle_length`)
- **Prompt:** A rectangle has area $\frac{x^2 - 9x + 14}{x^2 - 3x}$ and width $\frac{x - 7}{x}$. Find its length. Write the answer in lowest terms.
- **Answer:** $\frac{x - 2}{x - 3}$ (`(x - 2)/(x - 3)`)
- **Hints:**
  1. Since $\text{Area} = \text{length} \times \text{width}$, divide the area by the width by multiplying by the reciprocal of the width.
  2. Write $\frac{x^2 - 9x + 14}{x^2 - 3x} \cdot \frac{x}{x - 7}$, then factor $x^2 - 9x + 14$ and $x^2 - 3x$.
- **Worked steps:**
  1. $\frac{x^2 - 9x + 14}{x^2 - 3x} \div \frac{x - 7}{x} = \frac{x^2 - 9x + 14}{x^2 - 3x} \cdot \frac{x}{x - 7}$ — Divide area by width by multiplying by the reciprocal of the width.
  2. $\frac{(x - 7)(x - 2)}{x(x - 3)} \cdot \frac{x}{x - 7}$ — Factor the numerator and denominator of the area completely.
  3. $\frac{x - 2}{x - 3}$ — Cancel the common factors $x$ and $(x - 7)$ to find the length.

#### Sample 4 (Level 1, `multiply_rational`)
- **Prompt:** Multiply: $\frac{x^2 + 7x + 12}{x - 7} \cdot \frac{x - 7}{x^2 - 16}$. Write the answer in lowest terms.
- **Answer:** $\frac{x + 3}{x - 4}$ (`(x + 3)/(x - 4)`)
- **Hints:**
  1. Factor every polynomial completely first, then cancel any factor that appears in both a numerator and a denominator.
  2. Factor the first numerator as $(x + 3)(x + 4)$ and the second denominator as $(x + 4)(x - 4)$.
- **Worked steps:**
  1. $\frac{(x + 3)(x + 4)}{x - 7} \cdot \frac{(x - 7)}{(x + 4)(x - 4)}$ — Factor every numerator and denominator completely.
  2. $\frac{(x + 3)(x + 4)(x - 7)}{(x - 7)(x + 4)(x - 4)}$ — Combine into one product of factors before canceling.
  3. $\frac{x + 3}{x - 4}$ — Cancel the common factors $(x - 7)$ and $(x + 4)$ to leave the reduced fraction.

#### Sample 5 (Level 2, `division_excluded`)
- **Prompt:** List every value of $x$ that is excluded from the division problem $\frac{x - 2}{x + 6} \div \frac{x - 4}{x + 5}$.
- **Answer:** $-6, -5, 4$ (`-6, -5, 4`)
- **Hints:**
  1. In a division problem, exclude every value that makes either original denominator zero AND every value that makes the divisor fraction equal to zero.
  2. Set the original denominators $(x + 6) = 0$ and $(x + 5) = 0$, and also set the divisor's numerator $(x - 4) = 0$.
- **Worked steps:**
  1. $x + 6 = 0 \implies x = -6, \quad x + 5 = 0 \implies x = -5$ — First, exclude the zeros of both original denominators.
  2. $\frac{x - 2}{x + 6} \cdot \frac{x + 5}{x - 4} \implies x - 4 = 0 \implies x = 4$ — Dividing by zero is also undefined, so after flipping the divisor, its numerator becomes a denominator and its zero is excluded too.
  3. $x = -6, -5, 4$ — Putting all three together gives the excluded values $-6, -5, 4$.

---

### U5.S3 — Adding & Subtracting; Complex Fractions

- **Measured variety (1,000 seeds):** **661** distinct questions in Practice; **685** distinct questions in Phone Drill.
- **Question types:** `same_denom_add` (L1), `unlike_denom_add` (L2), `subtract_factored_lcd` (L2), `complex_fraction` (L3).

#### Sample 1 (Level 3, `complex_fraction`)
- **Prompt:** Simplify $\frac{1 - \frac{9}{x} + \frac{18}{x^2}}{1 - \frac{6}{x}}$. Write the answer as one fraction in lowest terms.
- **Answer:** $\frac{x - 3}{x}$ (`(x - 3)/x`)
- **Hints:**
  1. Clear every inner fraction by multiplying the entire numerator and the entire denominator by $x^2$, then factor and cancel.
  2. Multiplying top and bottom by $x^2$ gives $\frac{x^2 - 9x + 18}{x^2 - 6x}$. Factor both polynomials.
- **Worked steps:**
  1. $\frac{x^2 - 9x + 18}{x^2 - 6x}$ — Multiply the entire top and bottom by $x^2$, the LCD of all inner fractions.
  2. $\frac{(x - 6)(x - 3)}{x(x - 6)}$ — Factor the trinomial numerator and factor out $x$ from the denominator.
  3. $\frac{x - 3}{x}$ — Cancel the common factor $(x - 6)$ to write the simplified fraction.

#### Sample 2 (Level 1, `same_denom_add`)
- **Prompt:** Add: $\frac{x - 5}{x - 6} + \frac{4x - 4}{x - 6}$. Write the answer as one fraction in lowest terms.
- **Answer:** $\frac{5x - 9}{x - 6}$ (`(5x - 9)/(x - 6)`)
- **Hints:**
  1. The denominators are already the same ($x - 6$). Keep that denominator and add the numerators.
  2. Write $\frac{(x - 5) + (4x - 4)}{x - 6}$ and combine the like terms in the numerator.
- **Worked steps:**
  1. $\frac{(x - 5) + (4x - 4)}{x - 6}$ — Keep the common denominator $x - 6$ and add the numerators.
  2. $\frac{5x - 9}{x - 6}$ — Combine like terms and check that no common factor remains.

#### Sample 3 (Level 2, `unlike_denom_add`)
- **Prompt:** Add: $\frac{1}{x + 1} + \frac{6}{x + 5}$. Write the answer as one fraction in lowest terms.
- **Answer:** $\frac{7x + 11}{(x + 1)(x + 5)}$ (`(7x + 11)/((x + 1)(x + 5))`)
- **Hints:**
  1. Find the least common denominator (LCD), scale each numerator by the missing factor, and then add the numerators.
  2. The LCD is $(x + 1)(x + 5)$. Rewrite the sum as $\frac{(x + 5) + 6(x + 1)}{(x + 1)(x + 5)}$ and simplify the numerator.
- **Worked steps:**
  1. $\frac{(x + 5)}{(x + 1)(x + 5)} + \frac{6(x + 1)}{(x + 1)(x + 5)}$ — Rewrite each fraction with the least common denominator $(x + 1)(x + 5)$.
  2. $\frac{(x + 5) + (6x + 6)}{(x + 1)(x + 5)}$ — Distribute in each numerator and combine over the common denominator.
  3. $\frac{7x + 11}{(x + 1)(x + 5)}$ — Combine like terms in the numerator. No common factor cancels with the denominator.

#### Sample 4 (Level 2, `subtract_factored_lcd`)
- **Prompt:** Subtract: $\frac{3}{x - 3} - \frac{x + 6}{x^2 - 9}$. Write the answer as one fraction in lowest terms.
- **Answer:** $\frac{2x + 3}{(x - 3)(x + 3)}$ (`(2x + 3)/((x - 3)(x + 3))`)
- **Hints:**
  1. Factor the second denominator to find the LCD, scale the first fraction, and distribute the minus sign to every term of the second numerator.
  2. The LCD is $(x - 3)(x + 3)$. Rewrite as $\frac{3(x + 3) - (x + 6)}{(x - 3)(x + 3)}$.
- **Worked steps:**
  1. $\frac{3(x + 3)}{(x - 3)(x + 3)} - \frac{x + 6}{(x - 3)(x + 3)}$ — Factor $x^2 - 9 = (x - 3)(x + 3)$ and scale the first fraction by $(x + 3)$.
  2. $\frac{3x + 9 - x - 6}{(x - 3)(x + 3)}$ — Distribute the minus sign to both $x$ and $6$ when subtracting $(x + 6)$.
  3. $\frac{2x + 3}{(x - 3)(x + 3)}$ — Combine like terms in the numerator. No factor cancels with the denominator.

#### Sample 5 (Level 3, `complex_fraction`)
- **Prompt:** Simplify $\frac{1 - \frac{2}{x} - \frac{15}{x^2}}{1 + \frac{3}{x}}$. Write the answer as one fraction in lowest terms.
- **Answer:** $\frac{x - 5}{x}$ (`(x - 5)/x`)
- **Hints:**
  1. Clear every inner fraction by multiplying the entire numerator and the entire denominator by $x^2$, then factor and cancel.
  2. Multiplying top and bottom by $x^2$ gives $\frac{x^2 - 2x - 15}{x^2 + 3x}$. Factor both polynomials.
- **Worked steps:**
  1. $\frac{x^2 - 2x - 15}{x^2 + 3x}$ — Multiply the entire top and bottom by $x^2$, the LCD of all inner fractions.
  2. $\frac{(x + 3)(x - 5)}{x(x + 3)}$ — Factor the trinomial numerator and factor out $x$ from the denominator.
  3. $\frac{x - 5}{x}$ — Cancel the common factor $(x + 3)$ to write the simplified fraction.

---

### U5.S4 — Graphs of Rational Functions

- **Measured variety (1,000 seeds):** **693** distinct questions in Practice; **786** distinct questions in Phone Drill.
- **Question types:** `vertical_asymptote` (L1), `horizontal_asymptote` (L2), `hole_coordinates` (L2), `match_graph_choice` (L3), `match_features_choice` (L3).

#### Sample 1 (Level 1, `vertical_asymptote`)
- **Prompt:** Write the equation of the vertical asymptote of $f(x) = \frac{-3}{x - 5}$.
- **Answer:** $x = 5$ (`x = 5`)
- **Hints:**
  1. After checking that no factor cancels, set the denominator equal to $0$ and solve for $x$. Write the answer as an equation $x = c$.
  2. No factor cancels with $-3$. Set the denominator $x - 5 = 0$ and solve for $x$.
- **Worked steps:**
  1. $x - 5 = 0$ — Because the numerator and denominator share no common factor, any zero of the denominator gives a vertical asymptote.
  2. $x = 5$ — Solving gives the vertical line $x = 5$.

#### Sample 2 (Level 2, `horizontal_asymptote`)
- **Prompt:** Write the equation of the horizontal asymptote of $f(x) = \frac{6x^2 + 7}{x^2 + 2x - 1}$.
- **Answer:** $y = 6$ (`y = 6`)
- **Hints:**
  1. Compare the degrees of the numerator and denominator. When the degrees match, the horizontal asymptote is $y = \frac{\text{leading coefficient of top}}{\text{leading coefficient of bottom}}$.
  2. Both the numerator and denominator have degree $2$, with leading terms $6x^2$ and $x^2$. Divide their leading coefficients.
- **Worked steps:**
  1. $\deg(6x^2 + 7) = 2, \quad \deg(x^2 + 2x - 1) = 2$ — Compare the degrees of the numerator and denominator: both are degree $2$.
  2. $y = 6$ — Divide the leading coefficients ($6$ and $1$) to get the horizontal asymptote $y = 6$.

#### Sample 3 (Level 2, `hole_coordinates`)
- **Prompt:** The graph of $f(x) = \frac{x^2 + x - 12}{x + 4}$ has a hole. Write its coordinates.
- **Answer:** $(-4, -7)$ (`(-4, -7)`)
- **Hints:**
  1. Factor the numerator and cancel the shared factor. The zero of the canceled factor is the $x$-coordinate of the hole; plug it into the simplified rule for the $y$-coordinate.
  2. Factor the numerator as $(x + 4)(x - 3)$. Cancel $(x + 4)$, then substitute $x = -4$ into the simplified expression $x - 3$.
- **Worked steps:**
  1. $f(x) = \frac{(x + 4)(x - 3)}{x + 4} = x - 3 \quad (x \ne -4)$ — Factor the numerator and cancel $(x + 4)$. The hole occurs at $x = -4$.
  2. $y = -4 - 3 = -7$ — Substitute $x = -4$ into the simplified expression $x - 3$ to find the $y$-coordinate of the hole.
  3. $(-4, -7)$ — The hole is located at $(-4, -7)$.

#### Sample 4 (Level 3, `match_graph_choice`)
- **Prompt:** Which rational function matches the graph shown, including its asymptotes and hole?
- **Visual:** Rendered via shared `fnGraph` showing 2 rational branches, dashed vertical asymptote at $x = -1$, dashed horizontal asymptote at $y = 2$, open-circle hole at $(-3, 1)$, and solid point at $(0, 4)$. (Screen-reader description gives graph features only — never names the formula or answer.)
- **Choices:**
  - **A.** $f(x) = \frac{(x + 3)(2x)}{(x + 3)(x - 1)}$ *(distractor: `factor_root_sign_flip`)*
  - **B.** $f(x) = \frac{(x + 1)(2x + 8)}{(x + 1)(x + 3)}$ *(distractor: `hole_called_asymptote`)*
  - **C.** $f(x) = \frac{(x + 3)(2x + 4)}{(x + 3)(x + 1)}$ *(correct)*
  - **D.** $f(x) = \frac{(x + 3)(-2x)}{(x + 3)(x + 1)}$ *(distractor: `degree_comparison_wrong`)*
- **Answer:** $f(x) = \frac{(x + 3)(2x + 4)}{(x + 3)(x + 1)}$ (`C`)
- **Hints:**
  1. Read three clues from the graph: the dashed vertical line (uncanceled denominator factor), the open circle (canceled factor), and the dashed horizontal line (ratio of leading coefficients).
  2. The graph has a vertical asymptote at $x = -1$, a horizontal asymptote at $y = 2$, and an open circle at $(-3, 1)$.
- **Worked steps:**
  1. $\text{VA: } x = -1, \quad \text{HA: } y = 2, \quad \text{Hole: } (-3, 1)$ — Read the dashed asymptotes and the open-circle hole directly from the graph.
  2. $f(x) = \frac{(x + 3)(2x + 4)}{(x + 3)(x + 1)}$ — Only $f(x) = \frac{(x + 3)(2x + 4)}{(x + 3)(x + 1)}$ has $(x + 3)$ canceling for the hole at $x = -3$, $(x + 1)$ remaining for $x = -1$, leading ratio $2$ for $y = 2$, and passes through $(0, 4)$.

#### Sample 5 (Level 3, `match_features_choice`)
- **Prompt:** Which function has a hole at $x = 2$, a vertical asymptote $x = 3$, and a horizontal asymptote $y = 5$?
- **Choices:**
  - **A.** $f(x) = \frac{(x - 2)(x + 5)}{5(x - 2)(x - 3)}$ *(distractor: `degree_comparison_wrong`)*
  - **B.** $f(x) = \frac{5(x - 2)(x + 5)}{(x - 2)(x - 3)}$ *(correct)*
  - **C.** $f(x) = \frac{5(x - 3)(x + 5)}{(x - 3)(x - 2)}$ *(distractor: `hole_called_asymptote`)*
  - **D.** $f(x) = \frac{5(x + 2)(x + 5)}{(x + 2)(x + 3)}$ *(distractor: `factor_root_sign_flip`)*
- **Answer:** $f(x) = \frac{5(x - 2)(x + 5)}{(x - 2)(x - 3)}$ (`B`)
- **Hints:**
  1. Match each feature to its factor: a hole at $x = h$ means $(x - h)$ appears on both top and bottom; a vertical asymptote at $x = v$ means $(x - v)$ stays in the denominator; a horizontal asymptote $y = a$ sets the ratio of leading coefficients.
  2. Put $(x - 2)$ in both top and bottom for the hole, keep $(x - 3)$ only in the denominator for the vertical asymptote, and give the top leading coefficient $5$ (with matching degree).
- **Worked steps:**
  1. $\text{Hole: } (x - 2) \text{ top and bottom}; \quad \text{VA: } (x - 3) \text{ bottom only}$ — A hole at $x = 2$ comes from a canceled factor $(x - 2)$, while the vertical asymptote $x = 3$ comes from an uncanceled denominator factor $(x - 3)$.
  2. $f(x) = \frac{5(x - 2)(x + 5)}{(x - 2)(x - 3)}$ — With matching degree $2$ on top and bottom and leading ratio $\frac{5}{1} = 5$, the horizontal asymptote is $y = 5$.

---

### U5.S5 — Rational Equations & Inequalities

- **Measured variety (1,000 seeds):** **798** distinct questions in Practice; **810** distinct questions in Phone Drill.
- **Question types:** `proportion_eq` (L1), `extraneous_or_valid_eq` (L2 — mix of valid and false/no-solution equations), `lcd_quadratic_eq` (L2 — mix of 2 valid roots and 1 valid + 1 false root), `rational_inequality` (L3), plus unit-check-only `spot_the_mistake` (L2).

#### Sample 1 (Level 3, `rational_inequality`)
- **Prompt:** Solve $\frac{x - 4}{x + 6} > 0$. Write the solution in interval notation.
- **Answer:** $(-\infty, -6) \cup (4, \infty)$ (`(-∞, -6) U (4, ∞)`)
- **Hints:**
  1. Find the boundary values where the numerator is $0$ and where the denominator is $0$. Test one value in each region, and remember that a denominator zero is NEVER included in the solution.
  2. The boundary values are $x = 4$ (numerator zero) and $x = -6$ (denominator zero, always excluded). Test one point in each of $(-\infty, -6)$, $(-6, 4)$, and $(4, \infty)$.
- **Worked steps:**
  1. $x - 4 = 0 \implies x = 4, \quad x + 6 = 0 \implies x = -6 \text{ (excluded)}$ — Find the boundary points: the expression can change sign only at $x = -6$ and $x = 4$.
  2. $x = -7: (+), \quad x = -1: (-), \quad x = 5: (+)$ — Test one value in each interval: the quotient is positive on $(-\infty, -6)$ and $(4, \infty)$, and negative on $(-6, 4)$.
  3. $(-\infty, -6) \cup (4, \infty)$ — Because the inequality is strict ($>$), exclude both endpoints and write $(-\infty, -6) \cup (4, \infty)$.

#### Sample 2 (Level 1, `proportion_eq`)
- **Prompt:** Solve $\frac{6}{x + 5} = \frac{4}{x}$. List every solution.
- **Answer:** $10$ (`10`)
- **Hints:**
  1. First list the excluded values that make either denominator zero. Because each side is a single fraction, you can cross-multiply (or multiply both sides by the LCD) and then check your answer.
  2. Excluded values: $x \ne 0, -5$. Cross-multiplying gives $6x = 4(x + 5)$.
- **Worked steps:**
  1. $x \ne 0,\; x \ne -5$ — State the excluded values before clearing denominators.
  2. $6x = 4(x + 5) = 4x + 20$ — Multiply both sides by the LCD $x(x + 5)$ (cross-multiply) and distribute.
  3. $-2x = -20 \implies x = 10$ — Collect the $x$-terms and solve. Since $x = 10$ is not $0$ or $-5$, it is a valid solution.

#### Sample 3 (Level 2, `lcd_quadratic_eq` — one valid, one false solution)
- **Prompt:** Solve $\frac{x}{x + 3} + \frac{8}{x + 1} = \frac{6}{x^2 + 4x + 3}$. List every solution.
- **Answer:** $-6$ (`-6`)
- **Hints:**
  1. Factor the right-hand denominator to find the LCD, list the excluded values first, clear all denominators, and reject any candidate that is excluded.
  2. The LCD is $(x + 3)(x + 1)$, so $x \ne -3, -1$. Multiplying every term by the LCD gives $x(x + 1) + 8(x + 3) = 6$.
- **Worked steps:**
  1. $x \ne -3,\; x \ne -1$ — Factor $x^2 + 4x + 3 = (x + 3)(x + 1)$ and list the excluded values first.
  2. $x(x + 1) + 8(x + 3) = 6$ — Multiply every term by the LCD $(x + 3)(x + 1)$ to clear denominators.
  3. $x^2 + 9x + 18 = 0 \implies (x + 3)(x + 6) = 0$ — Expand, collect all terms on one side, and factor the quadratic.
  4. $x = -6$ — The candidates are $x = -3$ and $x = -6$. Since $x = -3$ makes the original denominator zero, it is a false solution. The only solution is $-6$.

#### Sample 4 (Level 2, `extraneous_or_valid_eq` — valid solution)
- **Prompt:** Solve $\frac{x}{x - 6} = \frac{12}{x - 6} + 4$. List every solution, or enter "no solution."
- **Answer:** $4$ (`4`)
- **Hints:**
  1. List the excluded value first, multiply EVERY term on both sides by the denominator, and then verify that your answer is not the excluded value.
  2. Excluded value: $x \ne 6$. Multiplying every term by $(x - 6)$ gives $x = 12 + 4(x - 6)$.
- **Worked steps:**
  1. $x \ne 6$ — Note the excluded value where $x - 6 = 0$.
  2. $x = 12 + 4(x - 6) = 4x - 12$ — Multiply every term on both sides by $(x - 6)$, including $4$, and simplify.
  3. $x = 4$ — Solving gives $x = 4$. Since $4 \ne 6$, the denominator is nonzero and $x = 4$ is a valid solution.

#### Sample 5 (Level 2, `extraneous_or_valid_eq` — false solution → no solution)
- **Prompt:** Solve $\frac{x}{x - 4} = \frac{4}{x - 4} - 3$. List every solution, or enter "no solution."
- **Answer:** no solution (`NO_SOLUTION`)
- **Hints:**
  1. List the excluded value first, multiply EVERY term (including the whole number) by the denominator, and check whether your candidate is excluded.
  2. The excluded value is $x \ne 4$. Multiplying every term by $(x - 4)$ gives $x = 4 - 3(x - 4)$.
- **Worked steps:**
  1. $x \ne 4$ — First note the excluded value from the denominator: $x - 4 = 0$ at $x = 4$.
  2. $x = 4 - 3(x - 4) = -3x + 16$ — Multiply every term by $(x - 4)$, including $-3$, and simplify.
  3. $x = 4 \; (\text{excluded}) \implies \text{no solution}$ — The only candidate is $x = 4$, which makes the original denominator zero. Rejecting this false solution leaves no solution.

#### Unit Check U5 — Sample "Spot the Mistake" Question (from U5.S5)
- **Student work shown:**
  > Line 1: Clear the denominator $(x - 2)$: $x = 4 + 3$  
  > Line 2: Add on the right side: $x = 7$  
  > Line 3: Check the excluded value: $7 \ne 2$  
  > Line 4: Write the solution: $x = 7$.
- **Prompt:** A student solved $\frac{x}{x - 2} = \frac{4}{x - 2} + 3$. Look at the four lines of work below. Which line contains the first mistake, and why?
- **Choices:**
  - **A.** Line 1: every term must be multiplied by $(x - 2)$, including the constant $3$. *(correct)*
  - **B.** Line 2: adding $4$ and $3$ gives $1$ instead of $7$. *(distractor: `distribute_negative_dropped`)*
  - **C.** Line 3: the excluded value of $\frac{x}{x - 2}$ is $x = -2$, not $x = 2$. *(distractor: `factor_root_sign_flip`)*
  - **D.** Line 4: $x = 7$ makes the original denominator zero, so there is no solution. *(distractor: `extraneous_root_unchecked`)*
- **Answer:** A
- **Worked steps:**
  1. $x = 4 + 3(x - 2)$ — Line 1 is the first mistake: multiplying both sides by $(x - 2)$ must multiply $3$ as well, giving $x = 4 + 3(x - 2)$.
  2. $-2x = -2$ — Because Line 1 dropped the factor $(x - 2)$ on $3$, every line after it solves the wrong equation.

---

### U5.S6 — Rational Models: Variation, Work & Averages

- **Measured variety (1,000 seeds):** **804** distinct questions in Practice; **716** distinct questions in Phone Drill.
- **Question types:** `inverse_variation` (L1), `work_rate` (L2), `trip_model_choice` (L2), `average_cost` (L3).

#### Sample 1 (Level 2, `work_rate`)
- **Prompt:** Press 1 prints a batch of flyers in 10 hours and Press 2 in 15 hours. Find how many hours they need together. Give an exact decimal.
- **Answer:** $6$ (`6`)
- **Hints:**
  1. Add their rates (jobs per hour), not their times. Together, $\frac{1}{a} + \frac{1}{b} = \frac{1}{t}$.
  2. Combine the rates: $\frac{1}{10} + \frac{1}{15} = \frac{25}{150} = \frac{1}{t}$, then take the reciprocal to find $t$.
- **Worked steps:**
  1. $\frac{1}{10} + \frac{1}{15} = \frac{1}{t}$ — Add the two work rates (fraction of the job completed per hour) and set equal to the combined rate.
  2. $\frac{15 + 10}{150} = \frac{25}{150} = \frac{1}{t}$ — Combine the fractions using a common denominator.
  3. $t = 6$ — Take the reciprocal to solve for $t$ and write the exact decimal: $6$ hours.

#### Sample 2 (Level 2, `trip_model_choice`)
- **Prompt:** A small plane travels 12 miles with the tailwind and 12 miles back into the headwind against a 4 mph jet stream. The round trip takes 3 hours. Letting $r$ be the speed in still air (in mph), which equation models the trip?
- **Choices:**
  - **A.** $12(r + 4) + 12(r - 4) = 3$ *(distractor: `direct_inverse_swap`)*
  - **B.** $\frac{12}{r + 4} + \frac{12}{r - 4} = 3$ *(correct)*
  - **C.** $\frac{24}{r} = 3$ *(distractor: `average_speed_averaged`)*
  - **D.** $\frac{r + 4}{12} + \frac{r - 4}{12} = 3$ *(distractor: `times_added_not_rates`)*
- **Answer:** $\frac{12}{r + 4} + \frac{12}{r - 4} = 3$ (`B`)
- **Hints:**
  1. Use $\text{time} = \frac{\text{distance}}{\text{speed}}$ for each leg separately, then add the two times to equal the total round-trip time.
  2. The two effective speeds are $r + 4$ (with the tailwind) and $r - 4$ (into the headwind), each covering $12$ miles.
- **Worked steps:**
  1. $t_{\text{out}} = \frac{12}{r + 4}, \quad t_{\text{back}} = \frac{12}{r - 4}$ — Write the time for each leg using distance divided by effective speed.
  2. $\frac{12}{r + 4} + \frac{12}{r - 4} = 3$ — Add the two leg times and set the sum equal to the total trip time of $3$ hours.

#### Sample 3 (Level 1, `inverse_variation`)
- **Prompt:** $y$ varies inversely with $x$, and $y = 2$ when $x = 21$. Find $y$ when $x = 7$.
- **Answer:** $6$ (`6`)
- **Hints:**
  1. When $y$ varies inversely with $x$, the product $xy = k$ stays constant (equivalently $y = \frac{k}{x}$). Find $k$ first, then divide by the new $x$.
  2. Use $k = x \cdot y = 21 \cdot 2 = 42$, then evaluate $y = \frac{42}{7}$.
- **Worked steps:**
  1. $k = x \cdot y = 21 \cdot 2 = 42$ — Find the constant of variation $k$ using the given pair.
  2. $y = \frac{42}{7} = 6$ — Substitute $x = 7$ into $y = \frac{42}{x}$ and verify $7 \cdot 6 = 42$.

#### Sample 4 (Level 3, `average_cost`)
- **Prompt:** Stitching $x$ tote bags costs $450 + 5x$ dollars. Find the fewest tote bags that bring the average cost to \$6.50 or less.
- **Answer:** $300$ (`300`)
- **Hints:**
  1. Average cost is total cost divided by $x$: $\frac{\text{total cost}}{x}$. Set up the inequality and multiply both sides by $x$ (which is positive).
  2. Write $\frac{450 + 5x}{x} \le 6.5$, multiply both sides by $x > 0$ to get $450 + 5x \le 6.5x$, and solve for $x$.
- **Worked steps:**
  1. $\frac{450 + 5x}{x} \le 6.5$ — Divide the total cost by $x$ to represent the average cost per item.
  2. $450 + 5x \le 6.5x$ — Because $x > 0$, multiplying both sides by $x$ keeps the inequality direction unchanged.
  3. $450 \le 1.5x \implies x \ge 300$ — Subtract $5x$ from both sides and divide by $1.5$: at least $300$ tote bags are needed.

#### Sample 5 (Level 2, `work_rate`)
- **Prompt:** Maya mows a community field in 12 hours and Owen in 20 hours. Find how many hours they need together. Give an exact decimal.
- **Answer:** $7.5$ (`7.5`)
- **Hints:**
  1. Add their rates (jobs per hour), not their times. Together, $\frac{1}{a} + \frac{1}{b} = \frac{1}{t}$.
  2. Combine the rates: $\frac{1}{12} + \frac{1}{20} = \frac{32}{240} = \frac{1}{t}$, then take the reciprocal to find $t$.
- **Worked steps:**
  1. $\frac{1}{12} + \frac{1}{20} = \frac{1}{t}$ — Add the two work rates (fraction of the job completed per hour) and set equal to the combined rate.
  2. $\frac{20 + 12}{240} = \frac{32}{240} = \frac{1}{t}$ — Combine the fractions using a common denominator.
  3. $t = \frac{15}{2} = 7.5$ — Take the reciprocal to solve for $t$ and write the exact decimal: $7.5$ hours.

---

## 4. New Automated Checks & Intentional Break Proofs

1. **Part A — Lowest-Terms Rational Grading, Excluded-Value Input, and Shared Rational Graph Tool (`tests/exam/rational-grading-and-graphs.test.ts`, 11 tests):**
   - *What it checks:* Rejects uncanceled rational expressions and copied questions (with `needs_format` nudge in Practice and 0 credit on tests), accepts equivalent reduced forms, accepts `x ≠ 3` / `x != 3` / `x ≠ -2, 3` / `x ≠ ±3` only on excluded-value questions, and verifies `fnGraph` renders split branches, open-circle holes, dashed asymptotes, zero hex colors, and giveaway-free alt text.
   - *Intentional break proof:* Disabled the univariate polynomial GCD check in `packages/math-kernel/src/equivalence/finished.ts` (`g.degree() >= 99` instead of `>= 1`). Result: 3 of 11 tests failed immediately (`(x^2 + 5x + 6)/(x^2 - 4)` and `(x^2 - 4)/(x^2 + 2x)` were wrongly marked `correct`, and `(6 - x - x^2)/(x^2 - 4)` was marked `incorrect` instead of `needs_format`). Undid the break and re-ran; all 11 tests and all 54 live-course & grading test files (1,762 tests) passed.

2. **Unit 5 Blueprint, Rational Math, False-Solution Mix, and Graph Fidelity (`tests/algebra2/unit5.test.ts`, 18 tests):**
   - *What it checks:* Determinism across repeated seeds, copying any expression question scores 0 on tests, `x ≠ ...` accepted on `5.1` and `5.2` excluded-value items, every `5.1`–`5.3` answer passes independent numerical-probe equivalence checks, `5.5` produces BOTH equations with false solutions and equations where every candidate is valid (checked over 60 seeds each), `5.4` graphs have valid SVG with CSS custom properties only, asymptotes and holes match the function rule, and `U5` assembles 15 non-repeating questions across `5.1`–`5.6` including one "spot the mistake" from `5.5`.
   - *Intentional break proof:* Temporarily forced `const hasExtraneous = true` in `courses/algebra2/generators/u5-s5.ts` (`lcd_quadratic_eq`). Result: `tests/algebra2/unit5.test.ts` failed immediately with `AssertionError: expected 0 to be greater than 0` on `validTwo` (proving the check catches any generator that always produces extraneous roots). Undid the break; all 18 tests passed.

3. **Independent Worked-Step Verification (`tests/worked-steps/algebra2.test.ts`, 27 tests):**
   - *What it checks:* Independently verifies every worked step on all 6 Unit 5 skills — arithmetic equalities, algebraic chain equivalences, exclusion consistency, hole coordinates, inequality intervals, and absence of unfinished math (`1x`, `1(...)`, doubled signs) or missing steps.
   - *Intentional break proofs (built directly into the suite as planted-error tests):* Confirms the checker fails immediately when given (a) wrong arithmetic (`k = 5 * 12 = 65`), (b) a broken algebraic step (`(x + 2)/(x - 3) = (x + 5)/(x - 3)`), and (c) a question missing full worked steps.

4. **Lab `U5.M1` Formula & Visual Regression Check (`tests/ui/lab-missions.test.tsx`, 11 tests):**
   - *What it checks:* Every mission in Lab `U5.M1` starts unfinished and is reachable using only the lab's controls, AND every `(top, botPow)` state renders without `undefined` or `NaN`, drawing a dashed vertical asymptote whenever `(x - 2)` remains in the denominator and an open-circle hole only when `(x - 2)` cancels completely.
   - *Break proof:* Directly motivated by and verified against the real `BOT_LABELS[s.botPow]` off-by-one bug caught during the live walk-through (which rendered `undefined` when `botPow === 2`).

5. **Written Explanations ("Explain it") Security, Print, Gating & Query-Plan Checks (`tests/worker/written-explanations.test.ts`, `tests/ui/written-explanations.test.tsx`, `tests/worker/query-plan.test.ts`):**
   - *What they check:* Scoring guide cannot open before submission; sample uses different numbers while revision is open; score of `0` and skipping never lock a unit or lower mastery; max 1 revision enforced; students get `403` on tutor routes and cannot forge tutor scores; printable scoring guide is on a separate page for staff only; zero full-table scans on `learning_written_explanations`.
   - *Intentional break proof:* Temporarily removed `&& props.staff` from `WrittenExplanationPrintView` in `packages/core/print/PrintSheets.tsx`. Result: `tests/ui/written-explanations.test.tsx` failed immediately (`expected <section data-testid="explanation-print-rubric"> to be null`). Restored the guard; all 6 UI tests and both Worker tests passed.

### Unit 5 Written Explanation ("Explain it" — `courses/algebra2/explanations/u5.ts`)
- **Rubric (2 points, never counts toward passing):** **Claim (1 pt)** — states clearly that the two expressions do not define the same function. **Reason (1 pt)** — names this question's excluded value of $x$ where the denominator is $0$ (undefined, leaving a hole) while the linear function is defined there.
- **Version A (Student):** *"Are $f(x) = \frac{x^2 - 9}{x - 3}$ and $g(x) = x + 3$ the same function? Explain."* (Hole at $(3, 6)$; near miss: *"No, because you are never allowed to divide by zero in a fraction."*)
- **Version B (Student):** *"Are $f(x) = \frac{x^2 - 16}{x + 4}$ and $g(x) = x - 4$ the same function? Explain."* (Hole at $(-4, -8)$; near miss: *"No, because $f(x)$ has a denominator and $g(x)$ does not."*)
- **Version T (Tutor Live):** *"Are $f(x) = \frac{x^2 - 25}{x - 5}$ and $g(x) = x + 5$ the same function? Explain."* (Hole at $(5, 10)$; near miss: *"Yes, because $x^2 - 25 = (x - 5)(x + 5)$ and canceling $(x - 5)$ leaves $x + 5$."*)

---

## 5. Differences from the Approved Plan, Deferred Items & Anything Not Checked

### Deferred Because Units 1–4 Do Not Exist Yet
- **Earlier-skill link `5.4 → 1.2`** (Parent Functions, Shifts & Reflections): omitted until Unit 1 is built. Skill `5.4` links back to `5.1` in the meantime.
- **Earlier-skill link `5.5 → 4.4`** (Radical Equations & False Solutions): omitted until Unit 4 is built. Skill `5.5` links back to `5.3` in the meantime.
- **Unit Check `U5` spiral review questions (3 questions):** omitted (`spiralTailCount: 0`) until Units 1–4 exist. All 15 Unit 5 questions (including 1 "spot the mistake" from `5.5`) are built and active, matching the Geometry `U3` pilot pattern.
- **Cumulative check tests (`tests/exam/review-and-check-ins.test.ts`):** deferred until cumulative checks exist (after Units 1–4 are added).
- **Tutor-opened test list (`tests/ui/tutor-opened-tests.test.tsx`):** deferred because Unit 5 is open by default as the pilot unit (no tutor-locked tests yet).
- **Production launch wiring (Playbook §5):** intentionally left in `DEV_COURSES` with `devOnly: true` (not in `LIVE_COURSES`, `PRODUCTION_COURSES`, `budget.test.ts`, `dist.test.ts`, or `AGENTS.md`).

### Notes on Implementation Choices
- **Shared helpers:** `packages/core/lessons/predict.tsx` was already shared in `packages/core/`, so `courses/algebra2/microlabs/kit.tsx` imports it directly. The rational-function graph renderer was placed in `packages/core/visuals/fn-graph.ts` so `courses/algebra2/` has zero imports from any other course cartridge.
- **Cross-course look-back links:** Extended `tests/ui/earlier-skills.test.tsx` to permit `algebra2` skills to link back to `algebra1` skills (`5.1 → Alg 1 U8.S3`, `5.2 → Alg 1 U8.S3`, `5.3 → Alg 1 U1.S1`, `5.6 → Alg 1 U2.S5`), matching file `01`.
- **No additional Part A items needed:** Unit 5 required only the three Part A items authorized in the prompt (Items 1, 8, and the rational-curve slice of Item 10).

### Not Checked in This Pilot
- **Physical iPhone VoiceOver / Safari touch check and offline airplane-mode service-worker test:** Not run in this session (live app testing was performed in desktop Chromium at 1280×800 and 390×844 phone viewport with a local in-memory mock `/api` server, without touching any live D1 database or deployed preview).
- **Applying `migrations/0021_written_explanations.sql` to live D1:** Owner-run step when ready to deploy (`wrangler d1 execute --file`), never run from a session.
- **Two-tutor rubric calibration on ten sample answers (`written-explanations-addition.md` §6):** Ready for human tutors to run using the Unit 5 versions and printable scoring guide.
- **Section 9.2 lesson quality ratings:** Intentionally left blank for the independent reviewer.

---

## 6. Manual Walk-Through in the Running App (Desktop 1280×800 & Phone 390×844)

Ran the live Vite dev server against a temporary in-memory local API mock (no database or `.dev.vars` touched) and walked through the complete student journey by hand:

1. **Hub & Lessons (Desktop 1280×800):** Opened Algebra 2 Unit 5 from the Hub. Read Lessons `5.1` and `5.4`: confirmed KaTeX rendered cleanly (no raw `$...$`), verified the Lesson `5.1` "Numbers vs. Rational expression" diagram, "Factors vs. Terms" contrast card, Error Debugger (all steps), and Quick Check (`2/2`), and verified the Lesson `5.4` rational-function graph (dashed asymptotes, hole at `(2, 6)`, intercept `(-4, 0)`).
2. **Lab `U5.M1` (*Hole or Asymptote?*):** Confirmed "Try Your Own Numbers" starts closed, completed all 3 missions (predict-first, test, takeaway update), and toggled the custom drawer open and closed.
   - *Bugs caught and fixed during the walk-through:* (1) `BOT_LABELS[s.botPow]` was off by one (`s.botPow` is 1 or 2), causing Mission 1 to display `(x − 2)²` and Mission 3 to display `undefined` in the SVG header. Fixed to `BOT_LABELS[s.botPow - 1]`. (2) At 390 px phone width, the pre-prediction message sat across the x-axis tick labels. Moved it into a clean rounded badge above the x-axis. Re-verified both fixes live at 390 px and desktop, and added a regression test in `tests/ui/lab-missions.test.tsx`.
3. **Practice & Three Misses in a Row (`U5.S4`):** Deliberately missed 3 questions in a row. Verified Hint 1, Hint 2, and Full Solution worked steps displayed cleanly, and confirmed the 3-misses look-back card appeared offering **U5.S1: Simplifying Rational Expressions & Excluded Values** and "Review the U5.S4 lesson."
4. **Fail Unit Check `U5` → Recovery Work → Pass `U5`:**
   - Took Unit Check `U5` Form A (15 questions, no calculator, 80% pass bar, with the `5.5` "spot the mistake" question at Q15). Scored **11 / 15 (73%, Not passed yet)**.
   - Confirmed the Recovery Checklist appeared on Today's Session requiring 2 clean reps each on `U5.S5` and `U5.S6`.
   - Completed all **4 / 4** recovery reps in Practice, unlocking the fresh parallel retake Form A-2.
   - Retook Unit Check `U5` Form A-2 (15 questions, spot-the-mistake again at Q15) and **passed with 13 / 15 (87%)**.
5. **Phone Size (390×844):** Verified Lesson `5.1`, Lesson `5.4`, Lab `U5.M1`, and Phone Drill (`/c/algebra2/drill`) all had **zero horizontal overflow** (`scrollWidth === 390`), readable SVG text, 40 px finger-sized buttons, clean math wrapping, and no calculator button on Phone Drill. Zero network errors and zero app console errors.
6. **Written Explanations ("Explain it") Student & Tutor Walk-Through (Desktop 1280×800 & Phone 390×844):**
   - **Student after Unit Check `U5`:** Confirmed the separate **Explain it** card appeared below the check results with the scoring guide completely hidden before submission; typed an explanation for Version B ($x = -4$ hole), submitted, verified the scoring guide appeared with a **different-number sample** (Version A, $x = 3$), self-scored `1 / 2`, confirmed student Print Preview showed Page 1 with NO scoring guide, and verified zero overflow at 390 px width with 44 px tap targets.
   - **Tutor in `/mentor`:** Switched to Tutor, opened the **Explanations** tab (`Needs scoring`), saw Pilot Student's submission and `1 / 2` self-score, toggled `Reason` to `2 / 2`, added a comment, saved (item moved cleanly to `Scored` and appeared on Pilot Student's **Checks** tab), and verified Tutor Print Preview for `Version T (Tutor Live)` showed Page 1 question + Page 2 staff-only Scoring Guide.
   - **Student sees Tutor Score:** Switched back to Student and confirmed the U5 Explain it card displayed **`Tutor score: 2 / 2`** and the tutor's note while keeping passing/locks unaffected.

### Screenshots

#### Desktop (1280×800)
- Lesson `5.4` rational-function graph: ![Desktop Lesson 5.4](./screenshots/desktop-lesson-5-4.png)
- Lab `U5.M1` Mission 3 completed (after fix): ![Desktop Lab U5.M1](./screenshots/desktop-lab-u5-m1.png)
- Practice 3-misses look-back offer (`U5.S4` → `U5.S1`): ![Desktop Practice 3 Misses](./screenshots/desktop-practice-3-misses.png)
- Failed Unit Check `U5` Form A (`11/15`, `73%`): ![Desktop U5 Failed](./screenshots/desktop-u5-failed.png)
- Passed Unit Check `U5` Form A-2 (`13/15`, `87%`): ![Desktop U5 Passed](./screenshots/desktop-u5-passed.png)
- Explain it card before submission (scoring guide hidden): ![Desktop Explain It Before Submit](./screenshots/desktop-explain-before-submit.png)
- Explain it card after submission (self-score & different-number sample): ![Desktop Explain It Self Score](./screenshots/desktop-explain-self-score.png)
- Tutor `/mentor` Explanations scoring queue: ![Desktop Tutor Explanations Queue](./screenshots/desktop-tutor-explanations-queue.png)
- Tutor Print Preview Page 2 staff-only Scoring Guide (Version T): ![Desktop Tutor Print Rubric](./screenshots/desktop-tutor-print-rubric.png)
- Student view after tutor scores (`Tutor score: 2 / 2`): ![Desktop Student Sees Tutor Score](./screenshots/desktop-student-sees-tutor-score.png)

#### Phone (390×844)
- Lesson `5.1` picture & contrast card at 390 px: ![Phone Lesson 5.1](./screenshots/phone-390-lesson-5-1.png)
- Lesson `5.4` rational-function graph at 390 px: ![Phone Lesson 5.4](./screenshots/phone-390-lesson-5-4.png)
- Lab `U5.M1` pre-prediction view at 390 px (after fix): ![Phone Lab U5.M1](./screenshots/phone-390-lab-u5-m1.png)
- Phone Drill (`U5.S1`, touch keypad, no calculator) at 390 px: ![Phone Drill](./screenshots/phone-390-drill.png)
- Explain it card at 390 px (zero overflow, 44 px tap targets): ![Phone Explain It](./screenshots/phone-390-explain-it.png)

---

## 7. Independent Reviewer Section (Section 9.2)

*(Left blank intentionally for the independent reviewer to complete.)*
