# Algebra 2 Pilot Build Log (Unit 5: Rational Expressions & Functions)

**Branch:** `algebra2` (branched from `geometry` at `94bd184`)
**Worktree folder:** `/Users/willvebert/Documents/Development Archive/math-courses-algebra2`
**Date:** 2026-12-25

---

## 1. Baseline Check Results (Before Any Changes)

| Command | Result | Details |
| --- | --- | --- |
| `npm run typecheck` | Pass | 0 errors across all 4 TypeScript configs |
| `npx vitest run` (fresh worktree, before build) | 2,954 passed, 17 skipped; 1 pre-existing unhandled timer error | 117 files passed, 2 skipped (`budget.test.ts` and `dist.test.ts`, which require a prior build). One pre-existing unhandled timer error (`ReferenceError: document is not defined` in `packages/core/a11y/focus.ts:15` during teardown of `tests/ui/mentor-admin.test.tsx`). Re-running `tests/ui/mentor-admin.test.tsx` alone passed 17/17 with 0 errors. |
| `npm run build` | Pass | 429 modules transformed, built in 586 ms |
| `npx vitest run tests/build/` (after build) | Pass | 3 files passed, 21/21 tests (`redirects` 8, `dist` 7, `budget` 6) |

---

## 2. Shared Files Changed (Part A and Test Wiring)

### Part A (Committed Separately Before `courses/algebra2/`)
- `packages/math-kernel/src/exact/polynomial.ts`: Added exact monic polynomial GCD (`Polynomial.gcd`) over rational coefficients so the grader can detect uncanceled polynomial factors in rational expressions.
- `packages/math-kernel/src/equivalence/format.ts`: Added the `reduce_rational` format nudge (with plain-English "keep going" message) and `simplified_rational` form identifier.
- `packages/math-kernel/src/equivalence/finished.ts`: Added `rationalNudge`, `hasDenominatorVariable`, and `hasDivision` to hold back rational expressions that have common numeric/variable/polynomial factors, multiple uncombined fractions, nested/complex fractions, or unsimplified sums/products, while accepting equivalent reduced forms (such as factored vs. expanded denominators or sign placement).
- `packages/math-kernel/src/equivalence/prober.ts` & `packages/math-kernel/src/equivalence/grade.ts`: Wired `rationalNudge` into expression grading and added bounded isolated-hole re-probing (`allowIsolatedHoles: 3`) when an unreduced rational expression hits a removable hole at one of the fixed probe points (such as $x = 2$), so unreduced answers consistently receive the non-penalizing "keep going" nudge in Practice and 0 credit on tests.
- `packages/math-kernel/src/equivalence/input.ts` & `packages/core/items/grade.ts`: Added `excluded` read hint so questions asking for excluded values accept `x ≠ 3`, `x != 3`, `x ≠ -2, 3`, `x ≠ -2, x ≠ 3`, and `x ≠ ±3`, while regular solve-for-$x$ questions continue to reject `x ≠ 3`.
- `packages/core/visuals/fn-graph.ts`: Added the shared declarative rational-function graph renderer supporting curve branches split cleanly across vertical asymptotes, open-circle holes, dashed vertical and horizontal asymptotes, labeled scales, theme CSS variables only, and giveaway-free screen-reader descriptions.
- `tests/exam/rational-grading-and-graphs.test.ts`: Added 11 tests covering all three Part A items.

*(Shared test wiring for Part B / Part C added below.)*

---

## 3. Unit 5 Skill-by-Skill Report (Variety & Five Sample Questions Each)

*(Updated as each skill 5.1–5.6 is completed and verified.)*

---

## 4. New Automated Checks & Intentional Break Proofs

- **Part A (`tests/exam/rational-grading-and-graphs.test.ts`):**
  - *Intentional break:* Disabled the univariate polynomial GCD check in `finished.ts` (`g.degree() >= 99` instead of `>= 1`).
  - *Result:* 3 of 11 tests failed immediately (`(x^2 + 5x + 6)/(x^2 - 4)` and `(x^2 - 4)/(x^2 + 2x)` were wrongly marked `correct`, and `(6 - x - x^2)/(x^2 - 4)` was marked `incorrect` instead of `needs_format`).
  - *Restored:* Undid the break; all 11 tests and all 54 live-course and grading test files (1,762 tests) passed.

*(Additional Unit 5 checks and break proofs recorded below.)*

---

## 5. Differences from the Approved Plan, Deferred Items & Anything Not Checked

### Deferred Because Units 1–4 Do Not Exist Yet
- **Earlier-skill link `5.4 → 1.2`** (Parent Functions, Shifts & Reflections): omitted until Unit 1 is built. Skill 5.4 links to `5.1` in the meantime.
- **Earlier-skill link `5.5 → 4.4`** (Radical Equations & False Solutions): omitted until Unit 4 is built. Skill 5.5 links to `5.3` in the meantime.
- **Unit Check `U5` spiral review questions (3 questions):** omitted (`spiralTailCount: 0`) until earlier units exist, matching how the Geometry pilot (`U3`) handles missing earlier units.

*(Additional notes updated as work progresses.)*

---

## 6. Manual Walk-Through in the Running App (390 px Phone & Desktop)

*(Recorded after building Unit 5 and walking through the live app at both sizes.)*

---

## 7. Final Check Results (After Last Edit)

*(Recorded after final edit.)*

*(Section 9.2 lesson ratings are intentionally left blank for the independent reviewer.)*
