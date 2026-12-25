# Enhanced ACT Math v2: Timing, Calculator & Strategy Playbook (`04-act-math-timing-calculator-and-strategy-playbook.md`)

**Cartridge:** `courses/act-math/` (ACT Math v2.0.0 · Platform Core v2.0.3)  
**Scope:** score table, attempt plan, pace plan, timing ladder, calculator moves, triage, practice schedule

---


## 1. Raw-to-scale table (default)

This table is the **rounded average of four official Enhanced ACT conversion tables** (the published sample key plus forms A1D, J08 and R4A from the Practice Site bank). **It varies by form:** at the same raw score the four tables differ by up to 2 scale points (for example, raw 21 maps to 20, 20, 21 and 22). ACT also says the Enhanced ACT is less reliable than the old one. So the course shows a **range** of plus or minus 2 points around this table, labeled "Estimate". The form-to-form spread accounts for about half of that; the rest covers ordinary single-test noise.

**When the student takes an official practice form we have a table for (A1D, J08, R4A), use that form's own table** (`scoring.rawToScaleByForm`). Use the average table only for course mocks and for forms without a table.

41→36 · 40→36 · 39→35 · 38→34 · 37→34 · 36→33 · 35→32 · 34→31 · 33→30 · 32→30 · 31→29 · 30→28 · 29→27 · 28→27 · 27→26 · 26→25 · 25→25 · 24→24 · 23→23 · 22→22 · 21→21 · 20→20 · 19→19 · 18→18 · 17→18 · 16→17 · 15→17 · 14→16 · 13→16 · 12→15 · 11→15 · 10→15 · 9→14 · 8→14 · 7→13 · 6→12 · 5→11 · 4→10 · 3→9 · 2→7 · 1→4 · 0→1

Config keys: `scoring.rawToScaleDefault` (average) and `scoring.rawToScaleByForm` (per official form). The `estimateRange()` helper returns `[SCALE[raw] - 2, SCALE[raw] + 2]`, clamped to 1–36.

## 2. Attempt plan (the biggest timing lever)

There is no penalty for a wrong answer, and a blind guess among 4 choices is right 25% of the time. So a student who cannot reach every question should **choose which ones to skip** rather than rush all of them.

**Formula.** For target raw `r`, accuracy on attempted questions `a`, `n = 41` scored questions, and guess rate `g = 0.25`:

`attempt k = ceil( (r - g*n) / (a - g) )`, guess the other `n - k`.

**Worked example.** Target raw 25 (about scale 24), accuracy 85% on attempted questions: attempt 25, guess 16. About 27 of the 45 questions get real effort, so about **109 seconds each** instead of 67.

**What the course does with it.**

1. `U0.S1` asks for the target and current accuracy and shows the plan.
2. The plan marks **which** questions to guess: the late-ramp questions in categories where the student's accuracy is lowest.
3. Mock review shows whether the student followed the plan, and the scale score under the plan versus a rushed finish.
4. The plan is recomputed as accuracy changes.

Edge cases: if accuracy is at or below 25%, show a message to build skills first and set the plan to answer easy questions only. If `k` is 41, the plan is "attempt everything".

## 3. Pace plan (default; tune from data)

| Checkpoint | Question | Target elapsed (full 45) |
| :--- | :--- | :--- |
| 1 | 15 | 12 minutes |
| 2 | 30 | 30 minutes |
| 3 | 40 | 43 minutes |
| End | 45 | 50 minutes |

Position budgets (seconds per question, before the student's own plan): Q1–14 about 50, Q15–28 about 65, Q29–45 about 80 (14×50 + 14×65 + 17×80 = 2,970 seconds, which leaves 30 seconds to fill in bubbles), scaled by `timeMultiplier`. A student with a guess plan uses the extra time on the questions they attempt.

**Rules the student learns**

1. First pass: answer the ones you can do in about a minute. Mark the rest.
2. Never spend more than twice the position budget on one question without a mark.
3. In the last 90 seconds, bubble every blank.
4. Guess on purpose: eliminate any choice you can before guessing.

## 4. Timing ladder

| Stage | Name | What the student sees | Moves up when |
| :--- | :--- | :--- | :--- |
| 0 | Untimed | No timer | 80% accuracy over the last 10 items of a skill |
| 1 | Soft timer | Timer shown with the position budget; no cutoff | Median time at or below 1.3 times budget, accuracy at least 75% |
| 2 | Hard sprint | 10 mixed items, ends when time is up | Median time at or below budget, accuracy at least 75% |
| 3 | Mock | Full 45 in 50 minutes | n/a |

A **timer-off** option is always available for any practice set. Mentor View shows stage, median time versus budget, and where time was lost (see `05` §6, the pace-radar lab). Students who report anxiety can stay on Stage 1 longer at no penalty; the plan only warns that mocks are on a timer.

## 5. Calculator moves

Each move has a status:

- **official:** stated in ACT policy or the Desmos ACT guide.
- **standard:** a core Desmos feature not listed as disabled, expected to work.
- **verify:** must be checked on desmos.com/testing (or the handheld) before it is taught as a test-day move. Until verified, the lesson tells the student to try it in practice and confirm it works on the practice test.

| ID | Move | Status | Handheld equivalent | First taught in |
| :--- | :--- | :--- | :--- | :--- |
| `C1` | Mode check: degrees is the default on the ACT testing build | **official** | MODE -> Degree | `U0.S4` |
| `C2` | Evaluate & store: type an expression, store values as a, b, ... | **standard** | Type on the home screen; STO> for stored values | `U0.S4` |
| `C3` | Split-graph solve: graph y = left side and y = right side, tap the intersection | **standard** | Y= both sides, 2nd TRACE 5:intersect | `U2.S1` |
| `C4` | Gray dots: read zeros, vertex, intercepts and intersections from a graph | **standard** | 2nd TRACE: zero / minimum / maximum / intersect | `U2.S2` |
| `C5` | Slider constants: add a slider for an unknown constant and sweep it | **standard** | No equivalent; test two or three values by hand | `U2.S4` |
| `C6` | Define f(x), then evaluate f(3) or f(g(2)) | **standard** | Y1 and Y2 with VARS > Y-VARS, then Y1(3) | `U4.S1` |
| `C7` | Table of values for a rule or sequence | **verified** (2026-12-20) | 2nd GRAPH (TABLE) | `U2.S5` |
| `C8` | List statistics: mean, median, stdev, quartile (mad, cov and covp are disabled) | **official** | STAT > 1-Var Stats | `U7.S1` |
| `C9` | Number tools: nCr, nPr, factorial, gcd, lcm, mod | **verified** (2026-12-20) | MATH > PRB (nCr, nPr, !) and MATH > NUM (gcd, lcm) | `U1.S2` |
| `C10` | Trig in degrees; use 1/sin, 1/cos, 1/tan because csc, sec and cot are disabled | **official** | MODE Degree; reciprocals with x^-1 | `U5.S3` |
| `C11` | Implicit curves and geometry functions: circle equations, distance(), midpoint() | **verified** (2026-12-20) | Standard form only; compute distance by hand | `U5.S6` |
| `C12` | Regression with the tilde: y1 ~ m*x1 + b | **verified** (2026-12-20) | STAT > CALC > LinReg | `U7.S2` |

**Teaching rules**

1. Each move is taught in the lesson of the skill in its "First taught in" column; later lessons refer to it in one line.
2. Every move has a **handheld card** (the equivalent for a TI-84 family handheld). The student's `calcPreference` decides which card is shown first.
3. A move never replaces understanding: lessons end with a "can you do it by hand?" check where it matters.
4. `C7`, `C9`, `C11` and `C12` were checked on the ACT testing build (desmos.com/testing/digital-act/graphing) on 2026-12-20: tables (including a rule column and sequences), `nCr`, `nPr`, `!`, `gcd`, `lcm`, `mod`, implicit circles, `distance()`, `midpoint()` and the `y1 ~ m x1 + b` regression with `m`, `b`, R² and residuals all work, while `csc` and `mad` return "does not support" errors as documented. The check ran through the page's calculator API, so re-check keystroke entry on a device before a release. Re-verify if the testing build changes.
5. Trig works in degrees by default. Radians require a mode change. `csc`, `sec` and `cot` are disabled, so teach `1/sin`, `1/cos` and `1/tan`.

## 6. When to put the calculator down

Short rule shown on `U0.S4` and on `contrastCard`s: if you can see the first step in 10 seconds, do the problem by hand. Use the calculator for checking a candidate answer, graphing two sides to find a crossing, and number crunching you would otherwise do twice.

## 7. Triage rules

1. **Easy and sure:** do it now.
2. **Know the method, slow computation:** mark, do second pass.
3. **Do not know the method:** guess now (eliminate, pick), mark only if time remains.
4. **Last ten for a target below 30:** guess on purpose unless an item is clearly in a strength skill.

## 8. Practice schedule defaults (for `testDatePlan`)

> **Built differently (2026-12-24):** `docs/v2/audit/study-plan-plan.md` holds the study plan rules as built and wins over this section.

| Weeks to test | Pattern |
| :--- | :--- |
| 12 or more | Diagnostic, skills along the frontier, one mock every 2 weeks, 4 hours per week |
| 6–11 | Diagnostic, Core skills only unless target is 30+, a mock every 10 days |
| 3–5 | Diagnostic, top 10 skills by expected points (§9), 2 mocks |
| Under 3 | Attempt plan, formula deck, 1 mock, review misses only |

The last 3 days before the test: no new skills. Only the flashcard deck and one short mixed set per day.

## 9. Which skills to study first (points per hour)

Expected gain for skill `s`: `frequency(s) × (1 - accuracy(s)) ÷ learnCost(s)`.

- `frequency` is questions per form (§5 table in `02`).
- `accuracy` is the student's rolling accuracy (default 0.4 until measured).
- `learnCost` is the skill's estimated days in `03`.

The plan sorts skills by this value within the set the target requires. Only ready (frontier) skills are offered.

## 10. Test-day module

A one-page card set: paper versus online differences, what to bring (approved calculator, batteries), mode check (degrees), pacing checkpoints, the guess rule, and what to do when stuck. `testMode` decides which card shows first.
