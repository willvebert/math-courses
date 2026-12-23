# Student-Perspective End-to-End Audit Notes

**Platform:** `math-courses` (`2.0.0-phase1` — Vite 8.4.4, Preact, TypeScript, KaTeX, MathLive, offline-first PWA)  
**Scope:** All 4 live courses in `courses/registry.ts` (`prealgebra`, `algebra1`, `sat-math`, `act-math`; `DEV_COURSES = []`), audited across **12 student personas (3 per course)** spanning core baseline learners, ADHD, high math/testing anxiety, huge prerequisite gaps, and Ivy League score pushers (laptop-first, with phone Drills evaluated as a secondary surface).  
**Audit Method:** Full programmatic execution of all 4 course engines, all 205 lessons, all 65 assessments, `resolveUnitAccess` / `computeAccess`, `buildExam` + `resolveTools`, and 34 grading/input edge-case tests against `packages/math-kernel` and `packages/core/items/grade.ts`, combined with an exhaustive screen-by-screen trace of every Preact route, component, state transition, storage hook, and CSS stylesheet. *(Note: Launching a headful browser GUI on macOS was blocked by a system `UserNotificationCenter` TCC permission dialog, so visual layout, touch targets, and interaction flows were verified directly from the rendered JSX/TSX trees, state machines, and CSS rules. Zero existing course code or content files were modified.)*

## Course Inventory

| Course | ID | Track | Units | Skills / Lessons | Micro-Labs | Assessments | Initial Unlocked Units |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Prealgebra** | `prealgebra` | Core Math | 10 (`U0`–`U9`) | 51 / 51 | 24 (11 files) | 14 (`U0`–`U9`, `CI1`–`CI3`, `FINAL` staff-gated) | `U0`, `U1` (linear; Test-Out on `U2`–`U9`) |
| **Algebra 1** | `algebra1` | Core Math | 9 (`U1`–`U9`) | 52 / 52 | 14 (10 files) | 14 (`U1`–`U9`, `CI1`–`CI3`, `MIDTERM` & `FINAL` staff-gated) | `U1` (linear; Test-Out on `U2`–`U9`) |
| **Digital SAT Math** | `sat-math` | Test Prep | 10 (`U0`–`U9`) | 56 / 56 | 22 (11 files) | 18 (`DIAG`, `U0`–`U9`, `CI1`–`CI2`, `MOD1A`, `MOD2H`, `MOCK1`–`MOCK2`, `FINAL` staff-gated) | `U0`, `U1`, `U3`, `U6`, `U8` (parallel tracks; Test-Out on `U2`, `U4`, `U5`, `U7`, `U9`) |
| **Enhanced ACT Math** | `act-math` | Test Prep | 9 (`U0`–`U8`) | 46 / 46 | 21 (10 files) | 19 (`DIAG`, `U0`–`U8`, `CUM1`–`CUM3`, `MOCK1`–`MOCK6`) | `U0`, `U1`, `U5` (parallel tracks; Test-Out on `U2`–`U4`, `U6`–`U8`) |

**Platform-wide strengths worth preserving:**
- Zero classroom/teacher jargon across all 205 lessons—the instructional voice is consistently tailored to independent self-study.
- Deterministic twin generation, FSRS spaced repetition, and offline-first local storage (`packages/core/sync/session.ts`, `storage.ts`) provide a solid foundation once a student is inside an active run.
- Keyboard focus outlines (`2px solid var(--accent-teal)` in `packages/core/app/styles/components.css`), `role="radiogroup"` on choices, and `aria-live="polite"` on Micro-Labs and auth status are thoughtfully implemented.

---

## 1. Cross-Course Patterns & Top Priorities

### Systemic Issues Affecting Multiple Courses

1. **Assessments silently strip calculators and reference sheets (`packages/core/exam/build.ts:125`, `packages/core/tools/resolve.ts:19`, `ExamApp.tsx:183,198`)**  
   When an assessment omits explicit `sections` (leaving `sections: []`), `buildExam` generates a default section `S1` with `allowedTools: []`. Because `resolveTools` lets `assessment.section.allowedTools` override both `config.defaultTools` and `problem.allowedTools`, **14 of 18 Digital SAT assessments** (including `U0` *"Playbook, Desmos & Word Problems"* and `MOD1A` *"Desmos-Discipline Sprint"*) and **13 of 19 Enhanced ACT assessments** display `"No calculator"` and disable Desmos and the Reference Sheet. In **Prealgebra**, `PREALG_REFERENCE_SHEET` is defined in `courses/prealgebra/config.ts`, but `defaultTools: []`, `engine.ts` never emits `"reference-sheet"`, and all 14 assessments have `allowedTools: []`, making the sheet 100% unreachable anywhere in the course.

2. **No on-screen math keypad in Study Desk Practice, Quick Checks, or Exams (`PracticeRunner.tsx:253`, `InlineCheck.tsx:124`, `ExamApp.tsx:225`, `MathInput.tsx:66`)**  
   `showKeypad={true}` is only passed in `DrillApp.tsx:266`, and `MathInput.tsx` explicitly sets `mf.mathVirtualKeyboardPolicy = "manual"`, suppressing MathLive's built-in virtual keyboard as well. Across **33/51 Prealgebra skills** and **26/52 Algebra 1 skills** that require structured math (`fraction`, `expression`, `equation`, `linear_eq_2var`, `inequality`, `radical`, `interval`, `ordered_pair`, `list`), students on laptops, Chromebooks, and iPads have zero clickable buttons for `≤`, `≥`, `√`, `∞`, `∪`, fractions, or exponents.

3. **Duplicate "Quick Check" cards on all 102 Test-Prep lessons (`LessonView.tsx:166–184`, `courses/sat-math/lessons/*.ts`, `courses/act-math/lessons/*.ts`)**  
   Every SAT Math lesson (`56/56`) and every ACT Math lesson (`46/46`) embeds an `inline-check` widget inside `lesson.widgets[]`. `LessonView.tsx` renders `l.widgets` (an `<InlineCheck>` without `onComplete`) and then unconditionally appends a second `<InlineCheck reps={2} onComplete={markComplete} />` directly underneath. Students see two back-to-back Quick Checks—and completing the first one does **not** mark the lesson complete.

4. **Diagnostic placement makes a false promise on SAT & ACT (`StudyDesk.tsx:231`, `ExamApp.tsx:326`, `sat-math/config.ts:183`, `act-math/config.ts:124`)**  
   Both test-prep courses set `diagnostic.unlocksUnits: false` (verified via `computeAccess`: scoring 100% on `DIAG` unlocks 0 additional units). Yet the Today dashboard tells students *"A quick baseline check opens the units you have mastered,"* and the post-exam screen announces *"Placement saved. Units where you scored 80% or more are open."*

5. **Picky math grading punishes reasonable student formatting (`packages/math-kernel/src/equivalence/grade.ts`, `packages/core/items/grade.ts`)**  
   - **Uppercase variables marked `incorrect`:** Typing `2X + 3` instead of `2x + 3` (common on tablets/phones with auto-capitalization or Shift held) is graded **`incorrect`** (`"Not equivalent yet."`), penalizing streak and FSRS mastery rather than normalizing case or nudging.
   - **Opaque `[invalid]` errors on currency, percents, commas, and `x =`:** Typing `$45`, `45%`, `1,200`, or `x = 5` on numeric items returns `[invalid]` with the generic message `"We couldn't read that answer. Check the symbols and try again."` without telling the student which symbol to remove.
   - **SAT SPR silently corrupts mixed numbers (`filterSprInput` in `packages/core/items/grade.ts:44`):** Typing `1 1/2` strips the space silently into `11/2` (`5.5`), causing a confident student to submit a completely wrong number.
   - **Set/list and inequality typos:** `{2, 5}`, `x = 2, 5`, and `x =< 5` all fail as opaque `[invalid]`.

6. **Day-1 initiation friction & missing completion targets (`StudyDesk.tsx:242–249`, `PracticeRunner.tsx`, `UnitMap.tsx`)**  
   - On a brand-new session, **"Step 1 · 5 min Mixed Review Warm-Up"** is **disabled** (`disabled={dueCount === 0}`), forcing a first-time student to read past a disabled Step 1 to find what they can actually click.
   - Inside Focused Practice (`PracticeRunner.tsx`), there is **no rep goal, session progress bar, or "what counts as done" indicator**—just an endless stream of problems.
   - In `UnitMap.tsx`, skill mastery dots (`s0`–`s3`) have **no visible legend**, rely on color alone, and hide their text meaning inside hover `title` tooltips (invisible on touchscreens).

7. **Browser Back, Refresh, and Mid-Exam Return Traps (`StudyDesk.tsx`, `LessonView.tsx`, `ExamApp.tsx:191`, `machine.ts:195`)**  
   - `StudyDesk.tsx` keeps active `tab` (`today` / `lesson` / `practice` / `formulas`) and `run` in React state rather than URL parameters. Clicking the browser **Back** button from a Lesson or Practice session kicks the student completely out of the course to the Hub (`/`).
   - Refreshing mid-lesson wipes `WorkedExample` step reveals, `ErrorDebugger` progress, `MicroLab` state, and `InlineCheck` `1/2` progress.
   - Timed assessments use **wall-clock deadlines** (`startedAt + timeLimitSec`). If a distracted student closes the tab mid-exam and returns two days later, the exam auto-submits as 0% or partial on the first 250ms timer tick—burning a one-attempt Test-Out or forcing a Recovery loop. The "Welcome back" resume banner only renders when `st.served.length === 1 && posInSec === 0`.

8. **Lesson reading density inversion (`courses/*/lessons/*.ts`)**  
   **Prealgebra** (ages 11–13) has the **heaviest reading load** of all four courses (**544 words/lesson average**, range 450–653), heavier than Algebra 1 (341 avg), SAT Math (352 avg), and ACT Math (472 avg)—all stacked onto a single long vertically scrolling page with no collapsible sections or pagination.

9. **Touch target & icon affordance gaps (`packages/core/app/styles/items.css`, `components.css`)**  
   - `.choice-strike-btn` (`⊘`) is `36px` wide (below the 44px WCAG touch target) and lacks a visible label or onboarding hint explaining that it strikes out eliminated choices.
   - `.q-pill` assessment nav buttons (`36px × 34px`) and `.btn-sm` buttons (`0.35rem 0.65rem` above 600px viewport) fall below 44px on iPads/tablets.
   - `TopBar` has no "Skip to main content" link for keyboard/screen-reader navigation.

### Top 10 Highest-Leverage Changes Overall

1. **Fix `buildExam` / `resolveTools` inheritance** so assessments with `sections: []` inherit `config.defaultTools` (and problem-level tools) instead of hardcoding `allowedTools: []`—immediately restoring Desmos and Reference Sheets across 14 SAT and 13 ACT assessments, and wire `PREALG_REFERENCE_SHEET` into Prealgebra's tools.
2. **Enable an inline/collapsible math keypad** (`showKeypad` or a toggleable symbol bar) in `PracticeRunner.tsx`, `InlineCheck.tsx`, and `ExamApp.tsx` whenever `answerType` requires math symbols (`fraction`, `expression`, `equation`, `inequality`, `radical`, `interval`, `ordered_pair`, `list`).
3. **Deduplicate `InlineCheck` in `LessonView.tsx`** so test-prep lessons render **one** Quick Check wired to `onComplete={markComplete}` instead of two back-to-back cards.
4. **Fix Diagnostic copy or gating** on SAT & ACT so `StudyDesk.tsx` and `ExamApp.tsx` accurately reflect `unlocksUnits: false` (or enable unit unlocking if intended).
5. **Upgrade grading tolerance & error messages** in `packages/math-kernel/src/equivalence/grade.ts` and `packages/core/items/grade.ts`: normalize variable case (or return a non-penalizing format nudge), give specific nudges for `$`, `%`, `,`, and `x =`, and block/warn on spaces in SAT SPR (`1 1/2`) instead of silently turning `1 1/2` into `11/2`.
6. **Hide or repurpose disabled "Step 1 · Mixed Review Warm-Up" on Day 1** in `StudyDesk.tsx` so the first clickable card on screen is the actual starting action, and add a clear **session goal / mastery progress bar** inside `PracticeRunner.tsx`.
7. **Sync `StudyDesk` tab and selected skill/unit to URL search/hash params** so Browser Back returns from Lesson/Practice to Today/Units instead of exiting to the Hub, and persist `InlineCheck` progress in `localStorage`.
8. **Pause or prompt on timed-exam return** in `ExamApp.tsx` / `machine.ts` (distinguishing official mock exams from unit checks/test-outs) instead of silently auto-submitting expired sessions on mount.
9. **Wire ACT's `timerOff` preference into `ExamApp.tsx`** (or clearly label it "Practice & Drill Timer" and enable `hideTimerToggle: true` on ACT exams) and populate ACT's `desmosGuides`.
10. **Chunk long Prealgebra/ACT lessons into collapsible or stepped cards** and add a visible **Mastery Legend** (`New` / `Learning` / `Practiced` / `Mastered`) with shape/text cues alongside color in `UnitMap.tsx`.

---

## 2. Per-Course Deep Dive

---

### Course 1: Prealgebra (`prealgebra`)

#### Persona Used
- **Name / Age / Grade:** Maya, 12 years old, 7th grade.
- **Math Experience:** Comfortable with whole-number arithmetic, shaky on negative signs, fractions, and translating word problems into equations. Relies heavily on copying worked examples step by step; freezes when shown dense algebra notation or long walls of text.
- **Computer Experience:** Uses a school Chromebook and family iPad. Skims headings and jumps straight to input boxes; does not know keyboard shortcuts like `<=` or `sqrt()`; expects a clickable button for fractions, exponents, and `≤`/`≥`; hits Browser Back when she wants to go back to the previous screen.
- **Executive Functioning:** ~15–20 minute focus window; high initiation friction if the first screen doesn't clearly say "Start here"; gets discouraged quickly if she gets two answers wrong in a row without clear recovery; frequently closes the tab mid-lesson when called for dinner and returns two days later.

#### First-5-Minutes Friction
1. Maya opens the Hub (`Hub.tsx`) and clicks **Prealgebra**. She lands on the **Today** tab (`StudyDesk.tsx`) with `U0` (Foundations) and `U1` (Integers) unlocked.
2. The first numbered step she sees is **Step 1 · 5 min Mixed Review Warm-Up**, which is **grayed out and disabled** (`dueCount === 0`). Because she skims from top to bottom, her first click does nothing, creating immediate confusion (*"Is it broken? Did I forget to log in?"*).
3. She clicks into **Unit 0 · Skill 1** and opens the **Lesson** tab (`LessonView.tsx`). Instead of a bite-sized 2-minute intro, she is greeted by a **500+ word vertically scrolling page** (Prealgebra averages **544 words/lesson**, peaking at **653 words** on `U9.S4`).
4. When she reaches a fraction or inequality input in `InlineCheck` or `PracticeRunner`, there is **no on-screen math keypad**—just an empty box where she doesn't know how to type a fraction bar, `≤`, or `π`.

#### Detailed Walkthrough Log

| Location (Unit / Lesson / File) | What the student was trying to do | What confused them or broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **Today Tab** (`StudyDesk.tsx:242–249`) | Start her very first session on Day 1. | "Step 1 · 5 min Mixed Review Warm-Up" is disabled when `dueCount === 0`, forcing her to skip Step 1 and hunt for Step 2. | `[Executive Functioning]` | `High Friction` |
| **Practice & Quick Check** (`PracticeRunner.tsx:253`, `InlineCheck.tsx:124`, `MathInput.tsx:66`) | Type fractions, exponents, inequalities (`≤`, `≥`), radicals (`√`), or `π` terms across **33 of 51 Prealgebra skills**. | `showKeypad` is not passed (only `DrillApp.tsx` enables it) and `mathVirtualKeyboardPolicy = "manual"` blocks MathLive's built-in keypad. Maya has no clickable buttons to enter math symbols. | `[Computer/UI]` | `Blocker` |
| **Course-wide Tools** (`courses/prealgebra/config.ts`, `courses/prealgebra/engine.ts:163`, `exam/build.ts:125`) | Open the **Prealgebra Reference Sheet** for geometry formulas (`U8`, `U9` circles/cylinders/Pythagorean theorem). | `PREALG_REFERENCE_SHEET` is authored in `config.ts`, but `defaultTools: []`, `engine.ts` only emits `["scientific"]`, and all 14 assessments have `allowedTools: []`. The Reference Sheet button **never appears anywhere** in the course. | `[Math]` `[Computer/UI]` | `Blocker` |
| **All 51 Lessons** (`LessonView.tsx`, `courses/prealgebra/lessons/*.ts`) | Read a lesson before trying problems (e.g., `U9.S4` at 653 words, `U0`–`U9` avg 544 words). | All explanation sections, worked examples, Micro-Labs, and Quick Check render on a single long scrolling page with no estimated reading time or step-by-step pagination. Maya loses her place and skims past rules. | `[Executive Functioning]` | `High Friction` |
| **Unit Map Sidebar** (`UnitMap.tsx`, `study.css:178`) | Tell which skills she has finished vs. still needs to work on. | Skill status dots (`s0`–`s3`) use color alone with no visible legend; descriptions only appear on mouse hover (`title` attribute), which doesn't work on her iPad. | `[Computer/UI]` `[Executive Functioning]` | `High Friction` |
| **Focused Practice** (`PracticeRunner.tsx`) | Know how many problems she needs to do to finish a skill. | No progress bar, rep counter target, or mastery meter is shown during Focused Practice—it feels like an infinite treadmill. | `[Executive Functioning]` | `High Friction` |
| **Word-Problem Skills** (`U1.S5`, `U2.S4`, `U3.S5`, `U5.S5`, `U6.S3`, `U6.S5`, `U7.S5`, `U8.S6`, `U9.S4`, `U9.S5` in `engine.ts`) | Click the 5-step Word-Problem Deconstruction scaffold advertised for word-problem skills. | `config.ts` flags `hasWordScaffold: true` on these 10 skills, but generated items on seed 1001 returned `wordScaffold: null`, leaving Maya without the step-by-step translation aid on dense word problems. | `[Math]` | `High Friction` |
| **Percent & Money Prompts** (`U6.S1`, `U6.S4`, `U6.S5`, `math-kernel/equivalence/grade.ts`) | Enter `$45` or `45%` on percent/discount problems. | Entering `$` or `%` triggers `[invalid] "We couldn't read that answer. Check the symbols and try again."` (`U6.S5` explicitly says `(number without %)`, but `U6.S1` and `U6.S4` do not warn her). | `[Computer/UI]` `[Math]` | `High Friction` |
| **Lesson / Practice Navigation** (`StudyDesk.tsx`, `router.ts`) | Press Browser Back after opening a lesson to return to the Today tab. | Tab state isn't synced to the URL, so Back exits Prealgebra completely and drops her back on the Hub. | `[Computer/UI]` | `High Friction` |
| **Multiple-Choice Questions** (`items.css`, `renderers.tsx`) | Tap an answer or accidentally tap the `⊘` button next to a choice on iPad. | `.choice-strike-btn` (`⊘`) is `36px` wide with no label explaining it's a scratch-out eliminator; Maya wonders if `⊘` means "wrong" or "delete." | `[Computer/UI]` | `Minor` |

#### Edge-Case & Stress-Test Checks (Prealgebra)
- **Slightly misformatted right answer:**
  - `2X + 3` for `2x + 3` → Graded **`incorrect`** (`"Not equivalent yet."`), hurting mastery and streak.
  - `1,200`, `$45`, `45%`, `x = 5` (on integer/decimal) → Graded **`invalid`** with opaque `"We couldn't read that answer. Check the symbols and try again."`
  - `x =< 5` → Graded **`invalid`** instead of nudging `<=` or `≤`.
  - Unsimplified fractions (e.g., `2/4` for `1/2`) → Properly caught as a non-penalizing format nudge (`format_nudge`), which works well.
- **Multiple wrong answers in a row:**
  - `PracticeRunner` offers Hints (`HelpControls.tsx`), step-by-step solutions, and Twin generation ("Try a similar one"), which is strong once discovered. However, if she gets stuck in a Lesson `InlineCheck` (`reps={2}`), getting 1 right then 1 wrong resets her momentum without explaining how many consecutive/total checks remain until completion.
- **Jumping around units:**
  - `U2`–`U9` are locked behind prerequisites, with a **Test-Out** option on each locked unit. Test-Out works, but if Maya clicks it out of curiosity and leaves mid-test, the wall-clock timer trap (below) can burn her Test-Out attempt.
- **Clicking Back / Refresh mid-activity:**
  - **Back:** Exits the course to the Hub instead of returning to the previous Study Desk tab.
  - **Refresh mid-lesson:** Resets `WorkedExample` reveals, `ErrorDebugger` steps, `MicroLab` slider/step progress, and `InlineCheck` `1/2` progress back to zero.
- **Leaving and returning 2 days later:**
  - Practice/FSRS progress persists cleanly in `localStorage`.
  - **Timed Unit Check / Test-Out:** Returning after 2 days auto-submits the exam immediately on the first 250ms timer tick (`ExamApp.tsx:191`, `machine.ts:195`), recording a failed/partial score with no option to discard or pause.

---

### Course 2: Algebra 1 (`algebra1`)

#### Persona Used
- **Name / Age / Grade:** Jordan, 14 years old, 9th grade.
- **Math Experience:** Passed Prealgebra with a B-, comfortable with basic linear equations, struggles with systems of equations, inequalities, radicals, factoring quadratics, and translating multi-step word problems. Expects specific feedback telling him *what* he did wrong when he misses a problem.
- **Computer Experience:** Laptop user; types reasonably fast but uses informal math syntax (`x = 2, 5`, `{2, 5}`, `2X + 3`, `x =< 5`). Frequently uses Ctrl/Cmd+R or Browser Back when stuck; assumes a scientific/graphing calculator is available on harder units.
- **Executive Functioning:** Moderate focus (20–30 min), but low frustration tolerance when a computer marks a mathematically right answer "wrong" due to syntax or gives generic "Not quite" feedback three times in a row.

#### First-5-Minutes Friction
1. Jordan opens **Algebra 1** (`courses/algebra1/config.ts`). Only `U1` is unlocked (`U2`–`U9` are locked with Test-Out).
2. Just like Prealgebra, **Step 1 · Mixed Review Warm-Up** on the Today tab is **disabled** on Day 1 (`StudyDesk.tsx:242–249`).
3. He dives into `U1` practice. Lesson length is much better calibrated for his age (**341 words/lesson average**, max 403) than Prealgebra, so he gets through the reading quickly.
4. His first major wall hits in free-response practice: **26 of 52 Algebra 1 skills** require structured MathLive notation (`equation`, `linear_eq_2var`, `inequality`, `interval`, `radical`, `ordered_pair`, `list`), yet **no on-screen keypad** is shown in Study Desk or Exams.

#### Detailed Walkthrough Log

| Location (Unit / Lesson / File) | What the student was trying to do | What confused them or broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **Practice, Quick Check & Exams** (`PracticeRunner.tsx:253`, `InlineCheck.tsx:124`, `ExamApp.tsx:225`, `MathInput.tsx:66`) | Enter intervals like `(-∞, 3]`, compound inequalities, radicals (`2√3`), or equations across **26/52 skills**. | No on-screen math keypad is rendered and MathLive's built-in virtual keyboard is suppressed (`manual`). Jordan has to guess LaTeX/ASCII shortcuts for `∞`, `∪`, `≤`, `√`. | `[Computer/UI]` | `Blocker` |
| **Free-Response Wrong Answers** (27/42 free-response skills on seed 1001, `courses/algebra1/`) | Understand *why* his algebraic answer was wrong after missing a problem. | **27 of 42 free-response skills** have `0` authored misconceptions on seed 1001, falling back to generic `"Not quite. Check each step and try again."` Jordan gets no diagnostic feedback on sign errors or distribution mistakes. | `[Math]` | `High Friction` |
| **Unit Checks & Exams** (`courses/algebra1/config.ts`, `exam/build.ts:125`, `tools/resolve.ts:19`) | Use the **Reference Sheet** or calculator on unit checks (`U1`–`U9`, `CI1`–`CI3`). | Only **4 of 52** study skills show a calculator/reference sheet, and **0 of 14** assessments allow any tools (`allowedTools: []`), even on units covering quadratics, radicals, and exponential modeling where students used tools in practice. | `[Math]` `[Computer/UI]` | `High Friction` |
| **Currency & Percent Prompts** (16 free-response Algebra 1 prompts mentioning `$` or `%`, `math-kernel/equivalence/grade.ts`) | Answer a word problem asking "How much money..." or "What percent..." by typing `$120` or `15%`. | Both `$` and `%` are rejected as `[invalid] "We couldn't read that answer. Check the symbols and try again."` without explaining to omit the unit symbol. | `[Computer/UI]` | `High Friction` |
| **List / Solution-Set Skills** (`packages/math-kernel/src/equivalence/grade.ts`) | Enter two quadratic roots as `{2, 5}` or `x = 2, 5` (standard Algebra 1 textbook notation). | Both `{2, 5}` and `x = 2, 5` fail as opaque `[invalid]`. Only bare `2, 5` is accepted, with no inline format hint near the input box. | `[Math]` `[Computer/UI]` | `High Friction` |
| **Word-Problem Skills** (`U4.S3`, `U6.S5`, `U8.S5` in `courses/algebra1/`) | Use the step-by-step Word-Problem Scaffold flagged in config (`hasWordScaffold: true`). | Generated problems on seed 1001 returned `wordScaffold: null` for these 3 skills. | `[Math]` | `Minor` |
| **Today Tab & Practice Runner** (`StudyDesk.tsx:242`, `PracticeRunner.tsx`) | Know what to click first on Day 1 and how many reps finish a skill. | Disabled Step 1 Warm-Up on Day 1; no rep target or mastery progress bar inside Focused Practice. | `[Executive Functioning]` | `High Friction` |
| **MIDTERM & FINAL** (`courses/algebra1/config.ts`) | Check when he can take the Midterm or Final. | Staff-gated assessments appear locked without explaining to an independent student *who* unlocks them or whether he should ask his tutor. | `[Executive Functioning]` | `Minor` |

#### Edge-Case & Stress-Test Checks (Algebra 1)
- **Slightly misformatted right answer:**
  - `2X + 3` for `2x + 3` → **`incorrect`** (penalizes FSRS/streak).
  - `{2, 5}` or `x = 2, 5` for `2, 5` → **`invalid`** (opaque message).
  - `$45`, `45%`, `1,200`, `x = 5` (on numeric) → **`invalid`** (opaque message).
  - `x =< 5` → **`invalid`** (opaque message).
- **Multiple wrong answers in a row:**
  - On the 27/42 free-response skills lacking authored misconceptions, repeated wrong answers repeat the exact same generic `"Not quite. Check each step and try again."` string until Jordan manually clicks Hints or Show Solution.
- **Jumping around units:**
  - Linear gating (`U1` unlocked; `U2`–`U9` require passing previous gate or Test-Out). Clean conceptually, though Test-Out is vulnerable to the wall-clock timer auto-submit if abandoned.
- **Clicking Back / Refresh mid-activity:**
  - **Back** exits Algebra 1 to the Hub; **Refresh** resets in-lesson widget states and partial `InlineCheck` (`1/2`) progress.
- **Leaving and returning 2 days later:**
  - Practice progress saves cleanly. Mid-assessment returns auto-submit immediately once the wall-clock deadline has passed (`ExamApp.tsx:191`).

---

### Course 3: Digital SAT Math (`sat-math`)

#### Persona Used
- **Name / Age / Grade:** Priya, 16 years old, 11th grade.
- **Math Experience:** Completed Algebra 2; strong procedural algebra, aiming to raise her SAT Math score from 620 to 720+. Needs fast Desmos workflows, SAT Student-Produced Response (SPR) fluency, and quick recognition of College Board trap patterns ("Hack Cards").
- **Computer Experience:** High digital fluency on a MacBook; expects Bluebook-like tools (Desmos calculator + SAT Reference Sheet on every math question, answer-choice strikethrough, and clean SPR input). Expects a Diagnostic to actually place her into the right units so she doesn't waste time re-studying basics.
- **Executive Functioning:** Goal-driven and time-conscious ("I have 6 weeks until my SAT—what should I do today?"). Gets annoyed by redundant busywork (like doing the same Quick Check twice) and unkept promises (taking a Diagnostic that doesn't unlock anything).

#### First-5-Minutes Friction
1. Priya opens **Digital SAT Math** (`courses/sat-math/config.ts`). Parallel domain tracks (`U0`, `U1`, `U3`, `U6`, `U8`) are open immediately, which is great for a self-directed junior.
2. On the Today tab (`StudyDesk.tsx:231`), the Diagnostic card promises: *"A quick baseline check opens the units you have mastered."* Priya invests 20+ minutes taking `DIAG` and scores 85%+. After submitting, `ExamApp.tsx:326` tells her: *"Placement saved. Units where you scored 80% or more are open."* She returns to the Unit Map—and **zero new units unlocked** (`U2`, `U4`, `U5`, `U7`, `U9` remain locked because `diagnostic.unlocksUnits: false`).
3. She opens **Unit 0 (`Playbook, Desmos & Word Problems`)** and clicks the **U0 Unit Check** (or `MOD1A · Desmos-Discipline Sprint`). The top bar says **"No calculator"** and Desmos is completely disabled—directly contradicting both the unit's title and the real Digital SAT (where Desmos is allowed on 100% of math questions).
4. She opens `U0.S4` to learn the SAT Hacks. The page stacks **4 Hack Cards + 2 worked examples + 2 duplicate Quick Check cards** on a single scroll—and completing the first Quick Check does not mark the lesson complete.

#### Detailed Walkthrough Log

| Location (Unit / Lesson / File) | What the student was trying to do | What confused them or broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **14 of 18 SAT Assessments** (`U0`–`U9`, `CI1`, `CI2`, `MOD1A`, `MOD2H`; `exam/build.ts:125`, `tools/resolve.ts:19`) | Use Desmos and the SAT Reference Sheet during Unit Checks and `MOD1A` ("Desmos-Discipline Sprint"). | Because `sections: []` defaults to `allowedTools: []` and overrides `config.defaultTools`, **14/18 SAT assessments** display `"No calculator"` and disable both Desmos and the Reference Sheet. Only `DIAG`, `MOCK1`, `MOCK2`, and `FINAL` allow them. | `[Math]` `[Computer/UI]` | `Blocker` |
| **All 56 SAT Lessons** (`LessonView.tsx:166–184`, `courses/sat-math/lessons/*.ts`) | Complete the lesson's Quick Check to mark the lesson done. | Every SAT lesson (`56/56`) includes an `inline-check` in `lesson.widgets[]`, AND `LessonView.tsx` unconditionally renders a second `<InlineCheck reps={2} onComplete={markComplete} />` directly below it. Completing the first one does **not** mark the lesson complete; Priya sees two identical Quick Check cards stacked back-to-back. | `[Computer/UI]` `[Executive Functioning]` | `Blocker` |
| **Diagnostic Flow** (`StudyDesk.tsx:231`, `ExamApp.tsx:326`, `sat-math/config.ts:183`) | Take the Diagnostic to test out of mastered units (`U2`, `U4`, `U5`, `U7`, `U9`). | Both UI screens explicitly promise that scoring ≥80% opens mastered units, but `diagnostic.unlocksUnits: false` means even a 100% score unlocks **zero** new units. | `[Executive Functioning]` | `Blocker` |
| **SAT SPR Input** (`packages/core/items/grade.ts:44` `filterSprInput`) | Type a mixed number like `1 1/2` into an SAT Student-Produced Response box. | `filterSprInput` silently strips the space, turning `1 1/2` into `11/2` (`5.5`) with zero warning—causing Priya to submit an unintended wrong answer. | `[Computer/UI]` `[Math]` | `High Friction` |
| **Study Desk / Plan Features** (`sat-math/config.ts`, `courses/sat-math/plan.ts`, `StudyDesk.tsx`) | Set her target SAT score, test date, and study pacing plan, or review all 20 SAT Hack Cards in one place. | `config.ts` declares `targetScore`, `testDatePlan`, `features.prereqCards`, `features.desmosSprint`, and `pacing.stoppingNudgeMinutes` (and `plan.ts` exists), but **none of them are wired into `StudyDesk.tsx`**. Hack Cards are buried as `worked-example` widgets inside individual lessons with no standalone deck/index. | `[Executive Functioning]` | `High Friction` |
| **Lesson `U0.S4`** (`courses/sat-math/lessons/`) | Study the Playbook Hack Cards without cognitive overload. | `U0.S4` stacks 4 Hack Cards (`H1`, `H2`, `H3A`, `H4`) + 2 worked examples + 2 duplicate Quick Checks on one screen. | `[Executive Functioning]` | `High Friction` |
| **Word-Problem Skills** (`U1.S1`, `U1.S5`) | Use the advertised Word-Problem Scaffold (`hasWordScaffold: true`). | Returned `wordScaffold: null` on seed 1001. | `[Math]` | `Minor` |
| **Exam Navigation & Choice Elimination** (`ExamApp.tsx`, `items.css`) | Quickly eliminate choices and jump between flagged questions on an iPad or trackpad. | `.choice-strike-btn` (`⊘`, `36px`) and `.q-pill` (`36px × 34px`) are slightly undersized for touch; `⊘` has no tooltip/label for first-time users. | `[Computer/UI]` | `Minor` |

#### Edge-Case & Stress-Test Checks (Digital SAT Math)
- **Slightly misformatted right answer:**
  - Typing `1 1/2` in SAT SPR silently mutates into `11/2` → graded **`incorrect`**.
  - Typing `$45` or `45%` or `1,200` on numeric/SPR → **`invalid`** (or stripped/rejected without clear explanation).
  - Uppercase `X` in expression items → **`incorrect`**.
- **Multiple wrong answers in a row:**
  - In Practice, Hints + Desmos "Tips & Tricks" (`SAT_DESMOS_GUIDES` in the floating drawer) work very well when Desmos is enabled—making the disappearance of Desmos on 14/18 assessments even more jarring.
- **Jumping around units:**
  - Parallel tracks (`U0`, `U1`, `U3`, `U6`, `U8` open) let Priya jump straight to Geometry (`U8`) or Advanced Math (`U3`)—a big UX win. Locked follow-on units (`U2`, `U4`, `U5`, `U7`, `U9`) offer Test-Out, which is good once the Diagnostic copy is fixed.
- **Clicking Back / Refresh mid-activity:**
  - **Back** exits the course to Hub instead of returning to Today/Units.
  - **Refresh** mid-lesson resets all widget reveals and partial Quick Check state.
- **Leaving and returning 2 days later:**
  - Closing the tab mid-`MOCK1` or mid-`U1` Check and returning 2 days later triggers an immediate auto-submit on the first 250ms tick (`ExamApp.tsx:191`).

---

### Course 4: Enhanced ACT Math (`act-math`)

#### Persona Used
- **Name / Age / Grade:** Marcus, 17 years old, rising 12th grader.
- **Math Experience:** Solid Algebra 2 and some Precalculus; taking the Enhanced ACT (45 questions, 50 minutes, calculator allowed throughout, **no formula sheet provided**). His biggest weaknesses are pacing anxiety under the clock, forgetting geometry/trig formulas, and deciding when to use his calculator vs. mental math.
- **Computer Experience:** Uses a Windows laptop and phone; relies heavily on settings toggles (like turning off the timer while learning) and expects those toggles to be respected everywhere he practices or takes unit checks.
- **Executive Functioning:** High test anxiety around visible countdown timers; likes structured checklists, clear time estimates, and knowing how many formulas he has memorized (`FormulaDeck`). Needs a clean way to pause if interrupted during a 50-minute mock test.

#### First-5-Minutes Friction
1. Marcus opens **Enhanced ACT Math** (`courses/act-math/config.ts`). Parallel tracks (`U0`, `U1`, `U5`) are open, and unlike SAT, ACT's `StudyDesk.tsx` wires in rich study tools: **Attempt Plan**, **47-Formula Deck** (94 recall + apply cards), **Test-Day Cards**, and **Study Preferences** (including **"Timer: Off (Untimed)"**).
2. Because Marcus gets anxious with countdown clocks while learning, he immediately switches **Timer: Off (Untimed)** in `StudyPreferencesCard`.
3. Like SAT, he sees the **Diagnostic** card promising to open mastered units—takes it—and discovers **0 new units unlock** (`diagnostic.unlocksUnits: false`). Worse, during `DIAG` and all `U0`–`U8` / `CUM1`–`CUM3` checks (**13 of 19 assessments**):
   - The **"Timer: Off (Untimed)"** setting he just turned on is **completely ignored** (`ExamApp.tsx` never reads `preferences.timerOff`), AND ACT sets `exam.hideTimerToggle: false`, so he cannot even hide the ticking clock!
   - The exam header says **"No calculator"** and disables Desmos—even though the ACT allows a calculator on **100% of math questions**.
4. When he opens his first lesson (`U0.S1`), the first prompt is a dense 60-word block, lessons average **472 words** (peaking at **594 words** on `U8.S2`), and at the bottom he hits **two duplicate Quick Check cards** back-to-back.

#### Detailed Walkthrough Log

| Location (Unit / Lesson / File) | What the student was trying to do | What confused them or broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **13 of 19 ACT Assessments** (`DIAG`, `U0`–`U8`, `CUM1`–`CUM3`; `exam/build.ts:125`, `tools/resolve.ts:19`) | Use a calculator on ACT Diagnostic, Unit Checks, and Cumulative Reviews. | Because `sections: []` defaults to `allowedTools: []`, **13/19 ACT assessments** display `"No calculator"` and disable Desmos. Only `MOCK1`–`MOCK6` allow Desmos. | `[Math]` `[Computer/UI]` | `Blocker` |
| **Timer Anxiety / Untimed Setting** (`StudyPreferencesCard`, `ExamApp.tsx`, `courses/act-math/config.ts:132`) | Practice unit checks without a stressful countdown clock by enabling `Timer: Off (Untimed)`. | `ExamApp.tsx` ignores `preferences.timerOff`, AND `act-math/config.ts` sets `exam.hideTimerToggle: false`—forcing a visible, unhideable live countdown on every ACT assessment even when the student explicitly turned timers off. | `[Executive Functioning]` `[Computer/UI]` | `Blocker` |
| **All 46 ACT Lessons** (`LessonView.tsx:166–184`, `courses/act-math/lessons/*.ts`) | Finish a lesson's Quick Check to earn completion credit. | Every ACT lesson (`46/46`) embeds an `inline-check` in `lesson.widgets[]`, and `LessonView.tsx` unconditionally renders a second `<InlineCheck reps={2} onComplete={markComplete} />` right below it. Completing the first one does not mark the lesson complete. | `[Computer/UI]` `[Executive Functioning]` | `Blocker` |
| **Diagnostic Flow** (`StudyDesk.tsx:231`, `ExamApp.tsx:326`, `act-math/config.ts:124`) | Take `DIAG` to unlock units where he already scores ≥80%. | UI promises mastered units will open, but `diagnostic.unlocksUnits: false` means even 100% on `DIAG` unlocks 0 units (`U2`, `U3`, `U4`, `U6`, `U7`, `U8` stay locked). | `[Executive Functioning]` | `Blocker` |
| **Desmos Drawer in ACT Practice** (`courses/act-math/config.ts:111`, `Tools.tsx`) | Check calculator tips while practicing (similar to the 22 calculator cards in ACT lessons). | `desmosGuides: []` is empty in `act-math/config.ts`, so the Desmos drawer never shows a "Tips & Tricks" tab in ACT Practice (unlike SAT). | `[Math]` `[Computer/UI]` | `High Friction` |
| **Lesson Reading Density** (`courses/act-math/lessons/*.ts`, e.g., `U8.S2` at 594 words, `U0.S1` 60-word prompt) | Scan core ACT rules and formulas quickly before drilling. | ACT lessons average **472 words** on a single long scroll without collapsible sections, creating fatigue right before he needs mental energy for timed drills. | `[Executive Functioning]` | `High Friction` |
| **Faded Steps Mismatch** (`U1.S4`, `U7.S4` in `courses/act-math/`) | Use faded worked steps flagged in config (`hasFadedSteps: true`). | Generated problems on seed 1001 returned `fadedSteps: null` for `U1.S4` and `U7.S4`. | `[Math]` | `Minor` |
| **Formula Deck (`FormulaDeck.tsx`, `formula-deck.ts`)** | Memorize the 47 required ACT formulas (94 recall + apply cards). | The Formula Deck is a genuine highlight of the ACT course—clear KaTeX rendering, `unlockedBySkill` progression, and machine-checked numeric `apply` cards. Minor polish: a "Show All Unlocked vs. Due Today" filter and progress count toward all 47 formulas would strengthen motivation. | `[Executive Functioning]` | `Minor` |

#### Edge-Case & Stress-Test Checks (Enhanced ACT Math)
- **Slightly misformatted right answer:**
  - On `FormulaDeck` apply cards and free-response practice, typing `$`, `%`, `,`, or uppercase variables hits the same `[invalid]` / `[incorrect]` grading friction seen platform-wide.
- **Multiple wrong answers in a row:**
  - In Practice, hints and worked steps help recovery; however, without `desmosGuides` in the calculator drawer, Marcus has to leave Practice and hunt back through lessons to recall calculator workflows.
- **Jumping around units:**
  - Parallel tracks (`U0`, `U1`, `U5` open) let Marcus work Geometry (`U5`) alongside Algebra (`U1`), with Test-Out on `U2`–`U4` and `U6`–`U8`.
- **Clicking Back / Refresh mid-activity:**
  - **Back** exits the course to Hub instead of returning to Today/Units/Formulas.
  - **Refresh** mid-lesson resets widget reveals and partial `InlineCheck` state.
- **Leaving and returning 2 days later:**
  - Returning to a paused/abandoned `MOCK1`–`MOCK6` or Unit Check auto-submits immediately on the first 250ms tick (`ExamApp.tsx:191`), wiping out a 50-minute mock attempt with no resume/discard prompt.

---

## 3. Understandability & Instructional Clarity Audit (Persona-by-Persona)

To evaluate whether each target age group can actually *follow the math teaching* independently (beyond UI/navigation friction), every lesson's prose (`whyItMatters`, `intuition`, `keyRule`, `steps`, `examples`, `traps`, `errorDebugger`, `contrastCard`) and every skill's generated hints and step-by-step solutions (all 205 lessons and 205 skills) were analyzed for readability, vocabulary jumps, hint scaffolding, and solution step compression.

### Cross-Course Understandability Snapshot

| Course | Target Age / Grade | Full-Lesson FK Grade (Avg Sent) | Opening `whyItMatters` FK Grade | Hints per Skill `[0 / 1 / 2+]` | Solution Steps `[≤1 / 2 / 3+]` | Lesson Worked Examples (`≤2` steps) | Error Debuggers / Contrast Cards / Micro-Labs |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Prealgebra** | 11–13 / 6–8 | **6.0** (9.0w) | **13.7** (24.0w) | `0 / 0 / 51` | `13 / 32 / 6` | 2.4/lesson (100 thin) | 51 / 25 / 30 |
| **Algebra 1** | 13–15 / 8–9 | **6.7** (9.2w) | **14.3** (19.6w) | `0 / 13 / 39` | `8 / 25 / 19` | 2.0/lesson (91 thin) | 52 / 38 / 14 |
| **Digital SAT Math** | 15–17 / 10–11 | **4.6** (8.9w) | **8.7** (17.8w) | `0 / 56 / 0` | `27 / 24 / 5` | 2.0/lesson (17 thin) | 56 / 35 / 22 |
| **Enhanced ACT Math** | 16–18 / 11–12 | **6.1** (9.9w) | **—** *(472w avg)* | `0 / 46 / 0` | `8 / 27 / 11` | 2.2/lesson (41 thin) | 46 / 26 / 21 |

**Key Structural Takeaway:** Full-lesson body prose is well-calibrated across all four courses (FK 4.6–6.7, short 9–10 word sentences, and 100% Error Debugger coverage across all 205 lessons). Understandability breaks down in **four specific places**: (1) college-level opening `whyItMatters` paragraphs in Prealgebra and Algebra 1, (2) occasional undefined upper-level math terms in younger courses, (3) single-hint telegrams with no graduated second hint across 100% of SAT/ACT skills and 25% of Algebra 1 skills, and (4) 1- to 2-step solutions that state the general rule instead of working the actual numbers on screen.

---

### Prealgebra — Maya (12yo, 7th Grade)

| Location (Unit / Skill / File) | What Maya was trying to understand | What confused her or broke comprehension | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **Lesson Opening Hooks** (`whyItMatters` across `courses/prealgebra/lessons/*.ts`, e.g., `U2.S5`, `U8` intercepts) | Read the very first box of a lesson to see why the topic matters before learning the rule. | While body prose averages FK 6.0, `whyItMatters` averages **FK 13.7** (24.0 words/sentence), peaking at **FK 22.8** (42-word sentence on `U2.S5` *Signed Decimals & FDP Benchmarks*) and **FK 18.6** (50-word sentence on *x- and y-Intercepts*). **14 lessons** also pack `>=3` LaTeX expressions into the first 220 characters. Maya bounces off the opening paragraph before reaching the approachable body. | `[Math]` `[Executive Functioning]` | `High Friction` |
| **Hint Vocabulary** (`U0.S4` Hint 2 in `courses/prealgebra/generators/v1-core.js`) | Understand how to finish finding $\text{GCF}(27, 51)$ after pulling out $3$. | Hint 2 says: *"Both 27 and 51 divide cleanly by 3, leaving **coprime quotients** 9 and 17."* A 12-year-old has never heard **"coprime"** (and rarely uses "quotients" fluently); plain English (*"9 and 17 share no other common factors"*) would click immediately. | `[Math]` | `High Friction` |
| **Formal Lesson Terms** (`U1.S5`, `U2.S1`, `U3.S1`, `U3.S5`, `U4.S1`, `U5.S1`, `U6.S1`) | Grasp fraction formatting, proportionality, and strict inequalities. | Sentences like *"every fraction answer belongs in reduced improper form with one clean sign out front"* (`U2.S1`, 32 words, FK 8.1), *"breaks proportionality"* (`U6.S1`), and repeated *"strictly"* (`strictly equal`, `strictly left to right`) read like a textbook definition instead of a 7th-grade coaching voice. | `[Math]` | `Minor` |
| **1-Step Rule-Only Solutions** (**13/51 skills** have 1 step; **45/51** have `<=2` steps, e.g., `U1.S3`, `U2.S5`, `U5.S1`) | See *how* to get the right answer after missing a problem. | Solutions like `U1.S3` (*"Multiply magnitudes and apply the sign rule."*), `U2.S5` (*"Recall the exact FDP benchmark fraction."*), and `U5.S1` (*"Always read the inequality from the variable's perspective."*) state the **abstract rule** without walking through the actual numbers/sign flip on her specific problem. | `[Math]` | `High Friction` |

*What works well for Maya:* **51/51 Prealgebra skills** provide **2+ graduated hints**, all 51 lessons include an interactive **Error Debugger**, and 30 lessons include a **Micro-Lab**—giving her strong conceptual scaffolding once she gets past the dense opening hook.

---

### Algebra 1 — Jordan (14yo, 9th Grade)

| Location (Unit / Skill / File) | What Jordan was trying to understand | What confused him or broke comprehension | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **Lesson Opening Hooks** (`whyItMatters` across `courses/algebra1/lessons/*.ts`, e.g., `U8.S3`, `U8.S2`, `U7` quadratics) | Get quick context on why a new unit matters. | `whyItMatters` averages **FK 14.3**, peaking at **FK 25.6** on `U8.S3` (*Multiplying Radicals & Rationalizing Denominators*, 41-word opening sentence referencing FOIL, conjugate patterns, and exact answers all in one breath). | `[Math]` `[Executive Functioning]` | `High Friction` |
| **Unfamiliar Algebra Jargon** (`U5.S4`, `U5.S5`, `U5.S7` lessons & hints; `U8.S2`–`U8.S3`) | Choose the right factoring method for quadratics and combine square roots. | Repeatedly uses **"monic"** (*"Monic trinomials $x^2 + bx + c$"*, *"3 terms with $a=1$ = monic"*)—a college/competition word most 9th graders never hear in Algebra 1 (where it's taught as *"$a = 1$ quadratics"*). `U8.S2`–`U8.S3` also lean heavily on *"radicand"* and *"conjugate pairs"* without inline reminders. | `[Math]` | `High Friction` |
| **Uneven Hint Scaffolding** (**13/52 skills** have only 1 hint: `U2.S3`, `U2.S4`, `U4.S2`, `U5.S6`, `U5.S7`, `U6.S2`, `U6.S4`, `U7.S4`–`U7.S6`; plus `U2.S6`, `U7.S1`, `U8.S5`) | Get a gentle nudge toward the next step without being handed the whole answer. | 13 skills offer only 1 hint (no Hint 2 fallback). Conversely, some Hint 1s either drop a bare formula (`U8.S5`: *"Use $d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$."*) or give away the entire translated system (`U2.S6`: *"Set up $x + y = 15$ and $15x + 8y = 176$."*) instead of teaching him how to build the equations from the word problem. | `[Math]` | `High Friction` |
| **Compressed Algebraic Solutions** (**33/52 skills** have `<=2` steps; **91 lesson worked examples** have `<=2` steps; e.g., `U1.S7`, `U3.S1`) | Follow each algebraic manipulation when he misses a multi-step problem. | On `U1.S7` ($|x - 3| > 2$), Step 1 jumps straight to *"Remove the absolute-value bars using the AND/OR rule"* ($x - 3 < -2 \text{ or } x - 3 > 2$) without explaining *why* `>` means OR or why the negative branch flips the inequality. On `U3.S1` ($4x - 5 = 7$), Step 2 merges two operations into one (*"Undo $-5$ and divide by $4$"*). | `[Math]` | `High Friction` |

---

### Digital SAT Math — Priya (16yo, 11th Grade)

| Location (Unit / Skill / File) | What Priya was trying to understand | What confused her or broke comprehension | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **Single-Hint Telegrams** (**56/56 SAT skills** have only 1 hint, `courses/sat-math/`) | Get a second, more concrete nudge when Hint 1 isn't enough. | **100% of SAT skills have only 1 hint**, and many are 4–5 word telegrams (`U1.S4`: *"Same slope, different constants."*, `U3.S2`: *"Factor the numerator."*, `U6.S3`: *"Percent means per hundred."*, `U8.S5`: *"$180^\circ = \pi$ radians."*). If Priya doesn't know *how* to apply that rule to the problem in front of her, her only remaining option is revealing the full answer. | `[Math]` `[Executive Functioning]` | `High Friction` |
| **Ultra-Compressed Solutions** (**51/56 skills** have `<=2` steps; **27/56 have just 1 step**, e.g., `U0.S3`, `U1.S1`, `U1.S4`) | Verify *how* to execute the shortcut or algebra after missing a question. | On `U0.S3` ($5x - 7 = 33$), the entire solution is 1 generic sentence (*"Backsolve: test the middle choices first, or solve directly."*) without actually showing the arithmetic. On `U1.S1` ($3(4p - 9) - 4 = 2$), the generated step says **"Move the constant: subtract -4."**—double-negative phrasing (`subtract -4` instead of `add 4`) creates avoidable sign confusion. | `[Math]` | `High Friction` |

*What works well for Priya:* SAT Math has the **clearest, most scannable lesson prose** of all four courses (**FK 4.6**, 8.9 words/sentence, 56/56 Error Debuggers, 35 Contrast Cards, and clean `Desmos path:` callouts).

---

### Enhanced ACT Math — Marcus (17yo, 11th/12th Grade)

| Location (Unit / Skill / File) | What Marcus was trying to understand | What confused him or broke comprehension | Category | Severity |
| :--- | :--- | :--- | :--- | :--- |
| **Single-Hint Telegrams** (**46/46 ACT skills** have only 1 hint, `courses/act-math/`) | Unstick himself on a multi-step ACT question without immediately giving up. | **100% of ACT skills have only 1 hint**—short rule reminders (`U1.S5`: *"Two percent changes in a row multiply."*, `U2.S1`: *"Undo the operations in reverse order."*, `U3.S2`: *"The discriminant is $b^2 - 4ac$."*) with no graduated Hint 2 showing the first substitution. | `[Math]` `[Executive Functioning]` | `High Friction` |
| **Abstract Rule-Only Solutions** (**35/46 skills** have `<=2` steps; **8/46 have 1 step**, e.g., `U4.S6`, `U6.S3`) | See the actual calculation after missing a log or trig problem. | Multiple 1-step solutions state *only the general definition* without plugging in the problem's numbers: `U4.S6` ($\log_4 x = 2$) only says *"A logarithm is an exponent: $\log_b x = y$ means $b^y = x$."* (never writes $4^2 = 16$); `U6.S3` ($a\sin(bx) + d$) only says *"The amplitude is half the distance from the minimum to the maximum."* without showing the subtraction and division. | `[Math]` | `High Friction` |

### Deep Verification: 2,050-Item Multi-Seed Stress Test, Micro-Labs, Error Debuggers, Recovery & Print

To catch subtle instructional bugs missed by single-seed or macro-metric checks, all 205 skills were generated across **10 seeds each (2,050 problems)**, alongside full audits of all **205 Error Debuggers**, **81 Micro-Labs**, **Post-Test Review / Recovery (`ReviewApp.tsx`)**, and **Print Sheets (`PrintSheets.tsx`)**:

| Area Audited | Verified Result | Student Impact |
| :--- | :--- | :--- |
| **MC Distractor Feedback (2,050 items)** | **ACT Math:** `1,807 / 1,840` choices (**98.2%**) have **empty `feedback`**; **SAT Math:** `280 / 1,120` (**25%**) have empty `feedback` (Prealgebra `0/96`, Algebra 1 `0/400` are 100% populated). | When Marcus (ACT) or Priya (SAT) picks a trap answer in Practice, they get zero explanation of *why* that specific distractor was wrong. `[Math]` `High Friction` |
| **Raw Double-Signs & Notation Bugs (2,050 items)** | **28 unique skill+pattern hits** across all 4 courses: **Prealgebra** `U7.S5` Hint 1 uses `"Multiply mantissas ... (-4 + -3 = -7)"` (college term `mantissas` + raw `+ -` for a 12yo), `U8.S4` `"Subtract -3x"`, `U8.S5` `"(2 - -2)"`; **Algebra 1** `U1.S6` `"Subtract -3"`, `U1.S7` `"Add -1"`, `U7.S1` `"Add -3"`; **SAT** 10 skills (`U1.S1`, `U1.S2` `y = -7/3x + -6`, `U1.S5`, `U3.S6`, `U3.S7`, `U4.S2` `(x - -2)^2`, `U4.S5`); **ACT** 8 skills (`U1.S7`, `U2.S2`, `U3.S1`, `U3.S7`, `U5.S6`) plus **ACT `U3.S4` Step 1 notation bug**: `p(-2) = -2^3 + -6(-2)^2` (missing parentheses around `(-2)^3`). | Raw `+ -`, `- -`, and `"subtract -7"` confuse students who are actively learning sign rules; missing parentheses in `-2^3` actively models incorrect order-of-operations notation. `[Math]` `High Friction` |
| **Generator Hygiene (2,050 items)** | **0 duplicate MC choices** and **0 zero-step solutions** across all 2,050 generated problems. | Strong baseline reliability once phrasing/feedback gaps are patched. |
| **Word-Scaffold Consistency** | `hasWordScaffold: true` skills only attach a `wordScaffold` on *some* seeds/variants (Algebra 1 `U4.S3` 4/10, `U6.S5` 5/10, `U7.S3` 7/10, `U8.S5` 3/10; SAT `U1.S1` 3/10, `U1.S5` 4/10; ACT `U0.S3` 7/10, `U2.S4` 5/10, `U4.S4` 7/10, `U5.S5` 5/10). | The 5-step Word-Problem Deconstruction card appears and disappears unpredictably between consecutive reps of the same skill. `[Executive Functioning]` `Minor` |
| **Error Debuggers (205/205)** | **100% structural integrity:** `0` invalid `errorLineIndex`, `0` with `<2` reasons, `0` missing `counterexample` across all 4 courses (every item includes a concrete numeric counterexample). | Standout pedagogical strength—keep as a core pillar of every lesson. |
| **Micro-Labs (81 labs, 42 files)** | Click-first 3-mission architecture (`Stepper`, zero dragging, phone-scaled SVG `fs()`, halo-backed labels) is highly accessible. **Two gaps:** (1) SAT `U0.M1` (*Bluebook SPR Box Validator*) explicitly teaches Priya that `1 1/2` is **rejected with a visible `␣` space warning**, directly contradicting live `filterSprInput` which silently turns `1 1/2` into `11/2`; (2) `U0.M3` stacks 10 buttons (5 phrases + 5 tags) in one flat row, and `kit.tsx:58` clears the SVG stage (`finished ? null : v.stage`) once Mission 3 finishes. | Contradicting a course's own Unit 0 lab erodes trust in SPR feedback; blanking the diagram on completion removes the visual reference right when the takeaway appears. `[Computer/UI]` `High Friction` |
| **Post-Failure Recovery (`ReviewApp.tsx`)** | Blind-Reveal, 1-tap error tagging, pacing summary, and `"Drill My Missed Skills"` are strong. However, on a failed Unit Check (`"Not passed yet"`), `ReviewApp.tsx` does **not** explain the Recovery rule (what the student must finish to unlock Form B), and `.pacing-bars` uses `aria-hidden="true"` with hover-only `title` tooltips (unreadable on touchscreens). | A 12–14yo who fails a Unit Check doesn't know how many reps or skills unlock their retake. `[Executive Functioning]` `Minor` |
| **Print Flows (`PrintSheets.tsx`)** | Clean `#000` on `#fff` sheets, tutor-only answer-key gating, and a Wall Roadmap with a `[ ] [•] [P] [✓]` legend (which the interactive `UnitMap.tsx` sidebar lacks!). **One gap:** `GuidedNotesView` prints only `keyRule` + `steps` + a blank box—omitting the lesson's worked examples (`lesson.examples`), which younger students rely on most when studying offline. | Students printing Guided Notes for offline review lose the worked examples they use to model their own steps. `[Math]` `Minor` |

*(Visual/browser note: `playwright` was installed in `node_modules`, but running a local loopback HTTP URL inside `client:run_command` is blocked by the sandbox URL policy, so visual/CSS checks remain grounded in full TSX/JSX, state-machine, and stylesheet inspection.)*

---

## 4. Expanded Multi-Persona Audit (ADHD, Math/Testing Anxiety, Prerequisite Gaps & Ivy League Pushers)

To stress-test the platform against the full spread of real tutoring students—beyond the 4 baseline personas in Section 2—each course was re-audited through **two additional contrasting personas** (8 new personas, **12 total**): students with **ADHD**, **severe math/testing anxiety**, **large prerequisite gaps**, and **Ivy League score pushers** targeting 750–800 SAT / 34–36 ACT, evaluated laptop-first with phone Drills as a secondary surface. Only **net-new issues** not already logged in Sections 1–3 are recorded below.

### Cross-Course Patterns Uncovered by the Expanded Personas

1. **45+ Authored Prerequisite Refresher Pointers (`refresherId`) Are 100% Dead Code in the UI (`PracticeRunner.tsx:266`, `packages/core`)**  
   Algebra 1 authors `refresherId` on **33/52 lessons and 33/52 generated problems**, and SAT Math authors `refresherId` on **12/56 lessons and 13/56 generated problems** (Prealgebra `0/51`, ACT `0/46`; SAT also leaves `prereqs` empty on `56/56` lessons, whereas Prealgebra has `50/51`, Algebra 1 `50/52`, and ACT `40/46`). Yet `packages/core` has **zero references** to `refresherId`. When a student with huge gaps misses 3 in a row (`REFRESH_AFTER_MISSES = 3`), `PracticeRunner.tsx:266` only links back to the **current** advanced skill's lesson (`onOpenLesson(p.skillId)`)—never offering a 1-click jump to the missing prerequisite refresher.

2. **Zero Laptop Keyboard Shortcuts in Practice, Study Desk, or Exams (`packages/core/app`)**  
   A scan for `keydown` handlers across `packages/core/app` shows only `auth.tsx` (Escape) and `ItemActions.tsx`. There are **no `A/B/C/D` (or `1–4`) hotkeys** to pick multiple-choice answers, **no `ArrowLeft`/`ArrowRight`** to step through exam questions, **no `F`** to flag, **no `C`** to toggle Desmos/calculator, and **no `H`** to reveal a hint. For laptop-first fast test-takers (Ivy League pushers) and restless ADHD learners, every MC item forces repetitive mouse-to-keyboard bouncing.

3. **Phone Drill (`DrillApp.tsx`) Has Zero Hints, Zero Solutions, a 280ms Auto-Advance Trap, and Long Test-Prep Stems**  
   - `DrillApp.tsx` never mounts `HelpControls` or `SolutionPanel`: when an anxious or gap-heavy student misses a Drill question, they are locked out and shown only `"Next Problem →"` with no way to see *how* to solve it.
   - In Sprint mode, `SPRINT_ADVANCE_MS = 280` auto-advances after **0.28 seconds** even on a wrong answer—too fast for an ADHD or anxious student to register the mistake. Worse, when ACT's `timerOff` is enabled, clicking `"Untimed Set"` still runs `mode === "sprint"` (keeping the 280ms auto-advance!) and still displays `"60s Sprint Complete!"` on the summary screen (`DrillApp.tsx:233`).
   - While Prealgebra (`0/51`) and Algebra 1 (`0/52`) keep all Drill stems compact (`<35` words), **SAT Math has 7 skills** (`U1.S3`, `U2.S3`, `U2.S4`, `U4.S5`, `U6.S4`, `U7.S3`) and **ACT Math has 10 skills** (`U0.S1` 60w, `U0.S3` 40w, `U1.S6` 38w, `U2.S3` 41w, `U4.S1` 40w, `U4.S3` 43w) with `>=35`-word drill stems that force heavy vertical scrolling on a phone.

4. **Timer-Anxiety Controls Are Missing on 3 of 4 Courses (`config.ts`, `PracticeRunner.tsx`, `DrillApp.tsx`)**  
   - **Positive baseline:** Prealgebra (`0/10` timed Unit Checks) and Algebra 1 (`0/9` timed Unit Checks) keep **all** unit checks, check-ins, and finals untimed—a huge win for anxious middle/early-high-schoolers.
   - **Gap:** `timerOffOption` is `false` on Prealgebra, Algebra 1, and SAT Math (only ACT enables it, and `ExamApp.tsx` ignores it there). Meanwhile, **10/10 SAT Unit Checks** (15–22 min) and **9/9 ACT Unit Checks** (12 min each) are strictly timed—leaving anxious test-prep learners (`Devon`, `Kayla`) with no untimed Unit Check ramp, and anxious Prealgebra/Algebra 1 learners (`Chloe`, `Sofia`) with no way to run an untimed Drill set.

5. **Ivy League Rigor Ceiling Gaps on Late SAT & ACT Skills (5-Seed Audit)**  
   Multi-seed generation across late/capstone SAT and ACT skills shows genuine Band 6–7 rigor in some places (notably SAT `U4.S8` *Integer-Constraint Quadratics*, generating true Band 6–7 `sat_spr` items on 5/5 seeds), but sharp ceiling drops in others:
   - **SAT `U4.S7`** (*Quadratic Strategy*): **5/5 seeds** are `band=5` meta-strategy MC questions (*"Which approach is fastest?"*)—zero actual solving.
   - **SAT `U9.S4`** (*Hard Module 2 Synthesis Capstone*): **5/5 seeds** are meta-strategy MC questions (*"Which approach should you start with?"* or time-triage advice) on easy stems like $\sin(45^\circ) = 7/x$ or a cone with $r=5, h=3$. The course's final Hard Module 2 capstone never asks Ethan to solve a Band 7 synthesis problem.
   - **SAT `U9.S1`** (*Circle Equations*): **4/5 seeds** are `band=2–3` standard-form radius/center reads; only 1/5 (`var=general`, `band=6`) tests completing the square.
   - **ACT `U8.S2`** (*Hard-Question Playbook: Set-Ups, Estimation & the Last Ten*): **5/5 seeds** are `band=5` meta-strategy or 6th-grade arithmetic (*"solve $8x + 13 = 69$ ... fastest method?"*, *"closest to 12% of 1500?"*).
   - **ACT `U8.S1`** (*Nonroutine Reasoning*): **4/5 seeds** are `band=5` mid-test items (*"sum of two positive integers is 6, product is 8"*), with only 1/5 (`var=codes`) hitting `band=6` and **0/5** hitting true Q40–45 difficulty.

---

### Per-Course Expanded Personas & New Findings

#### Course 1: Prealgebra (`prealgebra`)

- **Persona 1B — Leo (11yo, 6th grade, ADHD + impulsive clicker, laptop-first + car phone drills):** High energy, low reading patience, clicks fast before reading directions, bounces between tabs when bored, uses phone Drills in the car.
- **Persona 1C — Chloe (13yo, 8th grade, severe math & testing anxiety + foundational gaps, laptop-first):** Behind grade level on fractions/negatives, freezes when she sees red wrong-answer streaks or ticking clocks, terrified of "messing up" her score.

| Persona | Location | What they tried to do | What broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Leo (ADHD)** | `DrillApp.tsx:26,154` (60s Sprint) | Tap through a quick car-ride sprint on his phone. | `SPRINT_ADVANCE_MS = 280` flashes wrong answers for 0.28s and moves on before he can see why he missed it—reinforcing impulsive guessing instead of learning. | `[Executive Functioning]` `[Computer/UI]` | `High Friction` |
| **Leo (ADHD)** | `ExamApp.tsx:297` (Unit Test-Out) | Impulsively click "Test Out" on `U3` to skip ahead without realizing the consequences. | Test-Out is a strict **1-attempt, 90% pass** gate; clicking in out of curiosity and abandoning/failing permanently burns his only Test-Out for that unit with no "Practice Check" preview. | `[Executive Functioning]` | `High Friction` |
| **Chloe (Anxiety)** | `PracticeRunner.tsx:280` (`Check (Guessing)`) | Answer a problem she's only 60% sure about. | Sees `"Check (Guessing)"` whose only explanation (`"Counts as an assisted rep"`) is hidden in a hover `title` attribute; she doesn't know what "assisted rep" means or whether clicking it penalizes her mastery. | `[Executive Functioning]` `[Computer/UI]` | `Minor` |
| **Chloe (Anxiety)** | `DrillApp.tsx:167,221` (Phone Drill) | Use Drill for low-stakes practice without a countdown, and see how to fix a miss. | `timerOffOption` is `false` in Prealgebra (no Untimed Set option), and `DrillApp` has **zero Hints or Show Solution** after a wrong answer—leaving her staring at a red miss with no explanation. | `[Math]` `[Executive Functioning]` | `High Friction` |

*What works well for Chloe:* All 10 Prealgebra Unit Checks, `CI1`–`CI3`, and `FINAL` are **untimed** (`timeLimitMinutes: null`), removing clock panic on core math exams.

---

#### Course 2: Algebra 1 (`algebra1`)

- **Persona 2B — Sam (14yo, 9th grade, ADHD + huge Prealgebra gaps, laptop-first):** Passed 8th-grade math barely; still mixes up negative signs, fractions, and order of operations; skims fast and quits when stuck.
- **Persona 2C — Sofia (15yo, 9th grade, severe test anxiety + perfectionist, laptop-first):** Understands concepts with a tutor but panics on graded checks, double-checks every keystroke, spirals after 2–3 wrong answers in a row.

| Persona | Location | What they tried to do | What broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Sam (ADHD + Gaps)** | `PracticeRunner.tsx:266`, `courses/algebra1/` (`refresherId` on 33/52 skills) | Recover after missing 3 linear-equation problems in a row because he forgot fraction/negative arithmetic. | `PracticeRunner` triggers the 3-miss banner (`"Review the U1.S3 lesson"`), looping him back to the *same* Algebra 1 lesson instead of surfacing any of the **33 authored `refresherId` prerequisite refreshers** (which are never read by `packages/core`). | `[Math]` `[Executive Functioning]` | `Blocker` |
| **Sam (ADHD)** | `PracticeRunner.tsx`, `ExamApp.tsx` | Answer MC items and step through practice quickly on his laptop keyboard. | Zero keyboard shortcuts (`A–D` / `1–4`, `H` for hint, `Enter` for next), forcing constant trackpad hunting that breaks his focus loop. | `[Computer/UI]` | `High Friction` |
| **Sofia (Anxiety)** | `PracticeRunner.tsx:218,266` | Regulate frustration after missing 2–3 problems in a row. | No "Switch to an easier warm-up" or "Take a breather" off-ramp, and because 27/42 free-response skills lack misconception feedback, her 3 misses all display the same blunt `"Not quite"` before telling her to re-read the lesson. | `[Executive Functioning]` `[Math]` | `High Friction` |
| **Sofia (Anxiety)** | `DrillApp.tsx` (Untimed Drill) | Practice quick retrieval drills without a 60s countdown. | `timerOffOption: false` on Algebra 1 disables Untimed Set mode, and Drill lacks post-miss worked solutions. | `[Executive Functioning]` | `High Friction` |

*What works well for Sofia:* All 9 Algebra 1 Unit Checks, `CI1`–`CI3`, `MIDTERM`, and `FINAL` are **untimed** (`timeLimitMinutes: null`).

---

#### Course 3: Digital SAT Math (`sat-math`)

- **Persona 3B — Devon (16yo, 11th grade, ~500 SAT scorer with huge Algebra 1/fraction gaps + math anxiety, laptop-first):** Overwhelmed by SAT wordiness and timers; misses foundational steps inside SAT questions.
- **Persona 3C — Ethan (17yo, 11th grade, 740 → 790–800 Ivy League pusher, laptop-first):** Fast, keyboard-fluent, already masters Band 1–5; needs Band 6–7 Hard Module 2 synthesis, zero busywork, and fast Test-Out.

| Persona | Location | What they tried to do | What broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Devon (~500 + Gaps + Anxiety)** | `courses/sat-math/` (`prereqs: 0/56`, `refresherId: 12/56` dead), `PracticeRunner.tsx:266` | Find prerequisite review when he stalls on SAT quadratics or linear systems. | SAT has **0/56 lessons with `prereqs` populated**, and its **12–13 authored `refresherId` pointers are dead code** in `packages/core`. Combined with 100% 1-hint telegrams and 10/10 strictly **timed** Unit Checks (`15–22 min`, `timerOffOption: false`), Devon has no bridge from 500-level gaps to SAT-speed checks. | `[Math]` `[Executive Functioning]` | `Blocker` |
| **Devon (~500)** | `DrillApp.tsx` (Phone Drills) | Squeeze in 5 minutes of phone drills on his bus ride. | **7 SAT skills** emit `>=35`-word stems in `surface: "drill"` with no post-miss solution steps, turning quick drills into cramped reading comprehension. | `[Computer/UI]` `[Math]` | `High Friction` |
| **Ethan (740 → 800 Ivy)** | `SAT U4.S7`, `U9.S4`, `U9.S1` (5-seed audit) | Push from 740 to 790–800 by grinding the hardest SAT units (`U4` & `U9` Hard Module 2 Capstone). | **`U4.S7`** (5/5 seeds) and **`U9.S4` Hard Module 2 Synthesis Capstone** (5/5 seeds) only generate **meta-strategy MC questions** (*"Which approach is fastest?"*) rather than Band 7 solving problems; **`U9.S1`** serves `band=2–3` radius reads on 4/5 seeds. Aside from standout `U4.S8` (`band=6–7` `sat_spr`), the late-course ceiling tops out around 720–750. | `[Math]` | `High Friction` |
| **Ethan (740 → 800 Ivy)** | `ExamApp.tsx` (Test-Out + `buildExam` bug + no hotkeys) | Rapidly Test Out of `U2`, `U4`, `U5`, `U7`, `U9` on his laptop and move straight to `MOD2H` / `MOCK1`–`MOCK2`. | Because `buildExam` strips Desmos on all 10 Unit Checks/Test-Outs (`sections: []` → `allowedTools: []`), Ethan risks burning his **single** 90% Test-Out attempt without Desmos; and zero keyboard shortcuts (`A–D`, `←/→`, `F`, `C`) slow down every mock exam. | `[Computer/UI]` `[Math]` | `Blocker` |

---

#### Course 4: Enhanced ACT Math (`act-math`)

- **Persona 4B — Kayla (16yo, 11th grade, 17–19 ACT scorer with huge gaps + ADHD + testing anxiety, laptop-first):** Easily panicked by 12-minute countdown clocks, loses focus on 500-word lessons, needs foundational review and clear post-miss explanations.
- **Persona 4C — Nathan (17yo, 12th grade, 31 → 35–36 Ivy League pusher, laptop-first):** Strong Precalculus student aiming for top-1% ACT Math; wants genuine Q36–45 nonroutine, trig, matrix, and probability rigor plus fast keyboard exam flow.

| Persona | Location | What they tried to do | What broke their flow | Category | Severity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Kayla (17–19 + ADHD + Anxiety)** | `act-math/config.ts` (`hideTimerToggle: false`, 9/9 timed 12m UCs) + `DrillApp.tsx:233` | Take an untimed Unit Check or Untimed Drill Set after toggling `Timer: Off`. | `ExamApp.tsx` ignores `timerOff` and `hideTimerToggle: false` prevents hiding the 12-minute clock on all 9 Unit Checks. In `DrillApp`, "Untimed Set" still auto-advances in 280ms on misses and says `"60s Sprint Complete!"`. Worse, **98.2% of ACT MC distractors have empty feedback** and **0/46 ACT skills have `refresherId`**. | `[Executive Functioning]` `[Math]` | `Blocker` |
| **Kayla (17–19 + ADHD)** | `DrillApp.tsx` (Phone Drills) | Do quick phone drills between classes. | **10 ACT skills** emit `>=35`-word stems in `surface: "drill"` (up to 60 words on `U0.S1`) with no hints or worked solutions after a miss. | `[Computer/UI]` `[Executive Functioning]` | `High Friction` |
| **Nathan (31 → 36 Ivy)** | `ACT U8.S1`, `U8.S2`, `U6.S3`, `U6.S4` (5-seed audit) | Train on the "last ten" (Q36–45) ACT ceiling problems to jump from 31 to 35–36. | **`U8.S2`** (*Hard-Question Playbook & the Last Ten*) serves **5/5 `band=5` meta-strategy or 6th-grade arithmetic items** (`8x + 13 = 69`, `12% of 1500`); **`U8.S1`** serves `band=5` mid-test puzzles on 4/5 seeds (`sum=6, product=8`) with **0/5** true Q40–45 items; `U6.S3`/`U6.S4` cap at `band=2–4` (no phase shifts, matrix multiplication, law of cosines, or complex numbers). | `[Math]` | `High Friction` |
| **Nathan (31 → 36 Ivy)** | `ExamApp.tsx` (6 Mock Tests + Test-Outs) | Speed-run `MOCK1`–`MOCK6` and Unit Test-Outs on his laptop. | No keyboard navigation/answer hotkeys (`A–E`, `←/→`, `F`, `C`), and Unit Test-Outs strip Desmos (`sections: []`), putting his single 90% Test-Out attempt at unfair risk. | `[Computer/UI]` | `High Friction` |

---

### Understandability Across Tool Helpers, Lessons & Problems (Preserving Full Math & Exam Fidelity)

> **Non-Negotiable Fidelity Guardrail:** Improving understandability must **never** water down math difficulty, strip multi-step complexity, or rewrite authentic SAT/ACT problem stems away from official College Board / ACT wording. Every understandability fix below targets **teaching prose, tool helpers, UI input cues, hints, distractor feedback, and worked solutions**—never the rigor of the math problems themselves.

| Surface Audited | Verified Findings Across the 8 New Personas | Who It Affects & What to Keep vs. Fix |
| :--- | :--- | :--- |
| **Desmos Guides (`SAT_DESMOS_GUIDES`, `Tools.tsx:100–145`)** | Verbatim audit of all 5 cards (rendered as plain `<code>` in `TipsPane`, not `RichText`): **(1) Literal-typing bug in Guide #4** (`sat-desmos-regressions`): `y1 ~ a*b^{x1} + c` uses raw LaTeX curly braces `^{x1}`—if typed literally into Desmos, `{...}` opens a **domain restriction**, not an exponent (must be `b^(x1)`). **(2) Undefined placeholders in Guide #5** (`sat-desmos-utilities-selector`): tells students to *"click top A & bottom B, then `midpoint(A,B)` and `distance(A,B)/2`"*—clicking gray dots in Desmos shows coordinates but does **not** bind `A` or `B`, so typing `midpoint(A,B)` triggers slider prompts unless students first define `A=(...)`, `B=(...)`; `D = repeat(Values, Freqs)` similarly needs a concrete list example (`repeat([1,2,3], [4,5,2])`), and `stdev(L)` vs. `stdevp(L)` lacks a 1-line plain-English cue. **(3) Windows-only shortcut in Guide #1** (`sat-desmos-shortcuts`): `Ctrl+Alt+T` with no Mac shortcut or `+` button fallback. **(4) Density in Guide #4**: packs 7 advanced regression/list lines plus unexplained `R^2 = 1` / `residuals are 0` into one card. **(5) ACT `desmosGuides` is empty (`0` guides).** | **Strengths to keep:** Wrench Degrees/Radians warning, slider-trap warning (`3p+7=19`), `[-10,10]` default slider range warning, and "When to Skip Desmos" 3-second mental shortcuts. **Fixes:** Change `b^{x1}` → `b^(x1)`, replace `A`/`B`/`Values`/`Freqs` with copy-pasteable Desmos syntax, add `+` menu fallback for Mac, split Guide #4 into Basic vs. Advanced for **Devon (~500)** while keeping full power for **Ethan (Ivy)**, and populate ACT's guides. |
| **Reference Sheets & ACT Formula Deck (`formula-deck.ts`)** | **ACT Formula Deck (`47` cards, `0` prompts `>=30` words)** is crisp and readable for both **Kayla (ADHD/anxiety)** and **Nathan (Ivy)**. **Prealgebra Reference Sheet** is authored but unreachable anywhere in the course; **SAT Reference Sheet** is stripped on 14/18 assessments. | Keep ACT Formula Deck's concise style; restore Prealgebra and SAT Reference Sheet visibility. |
| **Productive-Struggle Hint Gate (`HelpControls.tsx:52`)** | The 15-second gate (`More help in Xs` + `"I'm stuck"`) is a **strong design** for **Leo/Sam (ADHD)** (prevents impulsive solution-peeking) while giving **Chloe/Sofia (anxiety)** an escape valve. However, on **100% of SAT (56/56) & ACT (46/46)** skills (`hints.length === 1`), clicking Hint 1 + waiting 15s leaves **only `"Full Solution"`** (no Hint 2 bridge). | Keep the 15s gate + `"I'm stuck"` button; add graduated Hint 2 across SAT, ACT, and the 13 single-hint Algebra 1 skills. |
| **Problem Stems vs. Input Format Cues (3-seed check)** | **0** non-choice decimal rounding ambiguities across all 4 courses (`decimalNoRoundSpec = 0` — excellent hygiene). However, **6** Prealgebra, **79** Algebra 1, and **68** SAT non-choice items involve `$`, `%`, or structured equations with **no format cue outside the stem**, triggering opaque `[invalid]` errors. Also, `WordScaffold` clue phrases contain double-escaped `\\$` (e.g., Algebra 1 `U1.S4` `"\\$35 flat deposit"`, ACT `U0.S3` `"one-time fee of \\$40"`). | **Never alter SAT/ACT stem wording**—instead place a muted 1-line format helper directly under the input box (e.g., *"Numbers only — omit `$` or `%`"*), and verify `\\$` escaping in `WordScaffoldView`. |
| **Lesson Prose (All 205 Lessons: `intuition`, `keyRule`, `steps`, `traps`)** | Full verbatim prose audit across all 205 lessons (`51` Prealg, `52` Alg 1, `56` SAT, `46` ACT): **Structural hygiene is strong**—`0/205` have bloated `keyRule` boxes (`>=45w`), `0/205` have `>=6` steps, and the coaching voice is warm and concrete. **Scannability bottleneck:** **`205/205` lessons** render `intuition` as a **single unbroken `>=55`-word paragraph**—heaviest in the youngest course: **Prealgebra `51/51` (`100–120w`, e.g., `U0.S1` 120w, `U1.S2` 120w) PLUS `57` dense `traps >= 45w`** (`U0.S1` 60w, `U0.S4` 50w); **Algebra 1 `52/52` (`84–96w`, `0` dense traps)**; **ACT `46/46` (`72–100w`, `0` dense traps)**; **SAT `56/56` (`64–71w`, `0` dense traps—cleanest prose)**. Combined with `whyItMatters` FK 13.7–14.3 spikes and jargon (`coprime`, `mantissas`, `monic`), **Leo/Sam/Kayla (ADHD)** and **Chloe/Sofia/Devon (anxiety)** hit paragraph walls before reaching the interactive widgets. | Keep the warm coaching voice, crisp `keyRule` boxes, and `<=5`-step lists. Split `100–120w` `intuition` blocks (especially Prealgebra & ACT) into 2–3 short visual beats/bullets, tighten Prealgebra's 57 long `traps` (`>=45w`), chunk lessons into collapsible steps, and simplify `whyItMatters` openings/jargon without touching problem rigor. |

---

## 5. Deep-Dive Audit — Reference Sheets, Problem Visuals, Strategy Cards, Mocks & Mastery/Sync

*(Scope note: Built-in custom calculators `ScientificCalc.tsx` and `StatsCalc.tsx` were intentionally skipped per platform direction to standardize on Desmos graphing/scientific calculators whenever a calculator is needed.)*

| Area Audited | Verified Findings (Code + Multi-Seed / Full-Mock Simulation) | Personas Affected & Severity |
| :--- | :--- | :--- |
| **Reference Sheets** (`prealgebra/config.ts:84`, `algebra1/config.ts:94`, `sat-math/index.ts:46`, `sat-math/visuals.ts:242`) | **Prealgebra & Algebra 1:** Clean, accurate, age-appropriate formulas (Prealgebra's remains unreachable due to `defaultTools: []` + `buildExam` bug). **Digital SAT (`sat-ref-card`):** All 12 official College Board formulas & angle facts are accurate, but `REF_TILES` renders **text-only tiles** (`30°-60°-90°: sides x, x√3, 2x`; `45°-45°-90°: sides s, s, s√2`) with **zero labeled triangle or 3D solid diagrams**—unlike the official Bluebook Reference Sheet, which visually maps each side to its opposite angle and labels $r, h, \ell, w$ on each solid. | **Devon (~500), Priya (SAT):** Text-only ratios invite `special_triangle_ratio_swap` under test stress. `[Math]` `[Computer/UI]` `High Friction` |
| **Generated Problem Visuals / SVGs** (5 seeds × 205 skills = 1,025 items; `sat-math/visuals.ts`, `act-math/generators/kit.ts:253`) | **Prealgebra (`40` visuals)** and **Algebra 1 (`52` visuals)** render crisp inline SVGs (number lines, coordinate planes, angle pairs, circles, cylinders, right triangles, box/dot/scatter plots, tables). **SAT Math (`0` diagrams; only `18` `visualTable` hits across 6 variants):** `courses/sat-math/visuals.ts` (34 KB) defines 5 full SVG renderers (`sat-angle-tri`, `sat-circle-geo`, `sat-solid-3d`, `sat-stats-plot`, `sat-desmos-sim`), yet **0 of the 56 SAT generators ever emit any of them**. **ACT Math (`0` visuals across all 46 skills):** `kit.ts:253` supports `visual`, yet 0 ACT generators pass `visual:`—not a single geometry figure, graph, chart, or table across 46 skills, even though `act-math/watchouts.ts` explicitly warns about `figure_assumed_to_scale`. **Two latent bugs in `sat-math/visuals.ts`:** `sat-stats-plot` (`kind === "scatter"`, `visuals.ts:288–306`) draws bare axes with zero tick marks or numeric labels; `sat-circle-geo` (`visuals.ts:154–215`) never calls `NOT_TO_SCALE(d, ...)`, silently ignoring `notToScale: true`. | **All SAT & ACT personas (`Priya`, `Devon`, `Ethan`, `Marcus`, `Kayla`, `Nathan`):** High-stakes geometry/data practice without figures deviates sharply from real SAT/ACT visual reading demands. `[Math]` `Blocker` |
| **Strategy Cards, Watchouts & Test-Day Guides** (`sat-math/cards.ts`, `watchouts.ts`, `desmos-guides.ts`; `act-math/calc-cards.ts`, `test-day.ts`, `watchouts.ts`, `attempt-plan.ts`) | **Direct SAT contradiction on Bluebook Desmos default angle mode:** `sat-math/watchouts.ts:51` (`desmos_deg_rad_mismatch`) and `sat-math/desmos-guides.ts` state *"Bluebook Desmos resets to **Degrees** on every reload,"* while `sat-math/cards.ts:363` (`h14b`, verified against live `desmos.com/testing/collegeboard/graphing`) states the opposite: *"the testing build opened in **Radians** when this was verified, so do not assume Degrees."* **Placeholder trap in `cards.ts:276` (`h11`):** instructs *"Click the top and bottom extreme points, naming them A and B. Type `midpoint(A,B)`"* (clicking gray dots does not bind `A`/`B`). **ACT `calc-cards.ts` (12 moves `C1`–`C12`), `test-day.ts`, `watchouts.ts`, `attempt-plan.ts`:** Clean, accurate, and Desmos-verified on the ACT testing build (Degrees default `sin(30)=0.5`, `csc/sec/cot` & `mad/cov` disabled, `nCr/nPr/gcd/lcm/mod` enabled, concrete `distance((1, 2), (4, 6))`)—ready to seed `ACT_DESMOS_GUIDES`. | **Priya, Devon, Ethan (SAT):** Conflicting Degrees-vs-Radians instructions inside the same course cause avoidable trig misses on test day. `[Math]` `High Friction` |
| **Full Mock Blueprints, Adaptive Routing & Score Curves** (`sat-math/assemble.ts`, `sat-scoring.ts`; `act-math/mocks.ts`, `scoring.ts`) | **SAT `DIAG`, `MOCK1`, `MOCK2` strengths:** Exact College Board domain weights (`15 ALG / 15 ADV / 7 PSDA / 7 GEO`), exact SPR/MC mix (`5 + 6 = 11 SPR`, `33 MC`, `44` total), `0` dupes, realistic 3PL/EAP routing (`M1 14/22 → M2E` capped at `610` even at `22/22`; `M1 15/22 → M2H`: `11/22 → 530`, `22/22 → 680`, `44/44 → 800`). **SAT Hard Module 2 / Stage 2 ceiling bug (`assemble.ts:46`):** `realize()` accepts the *first* generated item inside `window: [5, 7]`; because Band 5 dominates the pool, **`DIAG S2H` generated `band=5–5 (avg 5.00)` (0 Band 6–7)** and **`MOCK1`/`MOCK2` `M2H` generated `band=5–6 (avg 5.23–5.27)` with ZERO Band 7 items**. **ACT `MOCK1`–`MOCK6` strengths:** `41 scored + 4 unscored = 45`, `0` non-4-choice items, exact quotas (`A:8, G:8, IES:8, F:7, N:5, S:5`), `12–14` modeling items, monotonic 1–36 curve (`0→1 ... 39→35, 40–41→36`), smooth ramp (`Q1–14: 2.79–3.00`, `Q15–28: 3.36–3.71`, `Q29–45: 4.41–4.65`). **ACT whole-mock dupe bug (`mocks.ts:127`):** `buildMock` only checks `signature(problem) === prev` (adjacent item), not all 45 items—causing **`ACT MOCK5` to contain a duplicate prompt (`dupes=1`)**. | **Ethan (740→800 SAT), Nathan (31→36 ACT):** Full mocks under-test the 750–800 / 34–36 ceiling, and `ACT MOCK5` repeats a question mid-exam. `[Math]` `High Friction` |
| **Mastery / FSRS Math & Guest-to-Signed-In Sync** (`mastery.ts`, `fsrs.ts`, `progress.ts`, `sync/client.ts`, `sync/merge.ts`, `sync/storage.ts`, `auth.tsx`) | **Strengths:** Solid anti-gaming (Stage 2 = 5 consecutive unassisted OR `>=85%` over last 10 unassisted; Stage 3 = 1 unassisted cold retrieval `>=24h` later; Hint 2 / Full Solution sets `assisted=true`, FSRS rating `2=Hard`, never extends streak or verifies; format nudges don't penalize) and rock-solid signed-in 409/multi-device merge (`mergeStates` in `merge.ts`). **Harsh Stage-3 wipe (`mastery.ts:89`):** A single cold miss on a **Stage 3 Verified Mastered** skill (even a slip/typo in a fast Warm-Up or Drill) drops the skill **all the way from Stage 3 to Stage 1**, clears `proficientAt = null` and `verifiedAt = null`, resets `streak = 0`, and forces 5 more consecutive unassisted reps + another 24h wait. **Guest → Signed-In progress stranding (`sync/storage.ts:44`, `sync/client.ts`):** Signing in switches keys from `vdm_guest_*` to `vdm_*_acct_<userId>_v2` without migrating or merging guest progress, silently stranding any lessons, reps, or Diagnostics done before login. | **Chloe, Sofia (Anxiety):** Losing Verified Mastered status on 1 slip feels punitive and triggers spirals. **All new students:** First-day guest work vanishes on sign-in. `[Executive Functioning]` `[Computer/UI]` `High Friction` |

---

## 6. Recommended Changes (Prioritized Action Plan)

### Critical (Blocks Independent Use)

1. **Fix assessment tool inheritance in `buildExam` / `resolveTools`**
   - **Where:** `packages/core/exam/build.ts:125`, `packages/core/tools/resolve.ts:19`, `courses/prealgebra/config.ts`, `courses/prealgebra/engine.ts:163`.
   - **What:** When an assessment has `sections: []`, initialize the synthetic section's `allowedTools` from `config.defaultTools` (or leave it `undefined` so `resolveTools` falls back to `config.defaultTools` / `problem.allowedTools`) instead of hardcoding `[]`. For Prealgebra, add `"reference-sheet"` to `defaultTools` (or geometry/measurement units `U8`–`U9`) so `PREALG_REFERENCE_SHEET` is reachable.
   - **Why:** Restores Desmos and Reference Sheets across 14/18 SAT assessments and 13/19 ACT assessments, eliminates the jarring `"No calculator"` banner on calculator-allowed test-prep sprints (`MOD1A`, `U0`), and unlocks the authored Prealgebra Reference Sheet for 11–13-year-olds who shouldn't be forced to memorize cylinder/circle formulas from scratch.

2. **Add an on-screen math keypad (or collapsible symbol bar) across Practice, Quick Checks, and Exams**
   - **Where:** `packages/core/app/study/PracticeRunner.tsx:253`, `packages/core/lessons/InlineCheck.tsx:124`, `packages/core/app/exam/ExamApp.tsx:225`, `packages/core/input/MathInput.tsx:66`.
   - **What:** Expose a compact, toggleable math keypad (reusing `packages/core/input/keypads.ts`, auto-shown or 1-tap toggleable whenever `answerType` is `fraction`, `expression`, `equation`, `linear_eq_2var`, `inequality`, `radical`, `interval`, `ordered_pair`, or `list`).
   - **Why:** 11–15-year-olds on Chromebooks and iPads do not know ASCII/LaTeX shortcuts for `≤`, `≥`, `√`, `∞`, `∪`, or stacked fractions. Without visible buttons, 33/51 Prealgebra skills and 26/52 Algebra 1 skills block independent completion.

3. **Remove duplicate Quick Check rendering in `LessonView.tsx`**
   - **Where:** `packages/core/lessons/LessonView.tsx:166–184`.
   - **What:** If `lesson.widgets` already contains an `inline-check`, pass `reps={2}` and `onComplete={markComplete}` to that widget and skip rendering the second trailing `<InlineCheck>` (or filter `inline-check` out of `l.widgets` so only the completion-wired one renders).
   - **Why:** Eliminates 102 duplicate Quick Check cards across SAT and ACT and fixes the executive-functioning trap where a student finishes the first Quick Check and thinks the lesson is done, only to stay stuck at incomplete.

4. **Reconcile Diagnostic copy and unit-unlocking behavior on SAT & ACT**
   - **Where:** `packages/core/app/study/StudyDesk.tsx:231`, `packages/core/app/exam/ExamApp.tsx:326`, `courses/sat-math/config.ts:183`, `courses/act-math/config.ts:124`.
   - **What:** Gate the *"opens the units you have mastered"* / *"Units where you scored 80% or more are open"* copy on `config.diagnostic.unlocksUnits === true`. When `false`, accurately describe the Diagnostic as a baseline score & study-priority check—or flip `unlocksUnits: true` if test-prep Diagnostics are intended to place students out of mastered units.
   - **Why:** 15–18-year-old test-prep students budget their study hours tightly; spending 25 minutes on a Diagnostic that fails to deliver its promised unit unlocks destroys trust in the platform.

5. **Respect ACT's `timerOff` preference (and allow hiding the timer) in `ExamApp.tsx`**
   - **Where:** `packages/core/app/exam/ExamApp.tsx`, `courses/act-math/config.ts:132`.
   - **What:** Either honor `preferences.timerOff` on non-mock ACT assessments (Unit Checks, `DIAG`, `CUM1`–`CUM3`) and set `exam.hideTimerToggle: true` so anxious students can hide the live clock, or explicitly label the preference *"Practice & Drill Timer (Exams stay timed)"* while still allowing the clock display to be hidden.
   - **Why:** Teenagers with math/test anxiety actively use "Untimed" settings to regulate stress; ignoring their explicit toggle on the very screens that trigger the most anxiety breaks perceived control.

---

### High-Impact (Reduces Confusion & Frustration)

6. **Make math grading forgiving of benign formatting and specific about syntax errors**
   - **Where:** `packages/math-kernel/src/equivalence/grade.ts`, `packages/core/items/grade.ts` (`filterSprInput`).
   - **What:**
     - Normalize single-letter variable case (`2X + 3` → `2x + 3`) or return a non-penalizing `format_nudge` (*"Use lowercase `x`"*).
     - Strip or specifically nudge `$`, `%`, thousands commas (`,`), leading `x =`, `{...}` set braces, and `=<` / `=>` typos with targeted plain-English messages (*"Enter the number without `$` or `%`"*, *"Separate values with a comma, like `2, 5`"*).
     - In `filterSprInput` (SAT SPR), **do not silently delete spaces** inside `1 1/2`—either reject spaces with a clear inline banner (*"SAT grid-ins don't accept mixed numbers—convert `1 1/2` to `3/2` or `1.5`"*) or show a live warning.
   - **Why:** Getting marked wrong for a capital `X` or losing a space in `1 1/2` teaches younger students that "the computer is unfair," rapidly depleting frustration tolerance and corrupting FSRS mastery estimates.

7. **Fix Day-1 initiation friction and add clear session completion targets**
   - **Where:** `packages/core/app/study/StudyDesk.tsx:242–249`, `packages/core/app/study/PracticeRunner.tsx`, `packages/core/app/study/UnitMap.tsx`.
   - **What:**
     - Hide or collapse **"Step 1 · Mixed Review Warm-Up"** when `dueCount === 0` (or replace it with *"No reviews due yet—jump straight to Step 1 below"*), so the first highlighted action on Day 1 is always clickable.
     - Add a compact **session goal / mastery progress bar** in `PracticeRunner.tsx` (e.g., *"3 of 5 problems toward skill check-in"* or current mastery tier).
     - Add a visible **Mastery Legend** (`Not Started` / `Learning` / `Practiced` / `Mastered`) with distinct shapes/icons alongside color in `UnitMap.tsx`.
   - **Why:** Reduces initiation friction and "how much longer?" ambiguity—the two biggest executive-functioning derailers for 11–15-year-olds studying without a parent or tutor beside them.

8. **Fix Browser Back navigation, mid-lesson refresh loss, and expired-exam auto-submit**
   - **Where:** `packages/core/app/study/StudyDesk.tsx`, `packages/core/lessons/LessonView.tsx`, `packages/core/app/exam/ExamApp.tsx:191`, `packages/core/exam/machine.ts:195`.
   - **What:**
     - Sync `StudyDesk` active `tab` and `skillId` to URL query/hash state (`?tab=lesson&skill=U1.S2`) so Browser Back returns to the previous tab instead of exiting to the Hub.
     - Persist `InlineCheck` partial progress (`1/2`) in `localStorage` keyed by `courseId + skillId`.
     - On timed-exam mount, if the wall-clock deadline has already expired (student left and returned hours/days later), show a clear recovery dialog (**"Your timer expired while you were away — Submit current answers or Restart fresh"**) rather than silently auto-submitting on the first 250ms tick.
   - **Why:** Middle and high schoolers routinely hit Browser Back, refresh laggy tabs, or walk away mid-session. Losing progress or burning a Test-Out attempt punishes normal student behavior.

9. **Fix SAT `desmos-guides.ts` literal-typing bugs, populate ACT `desmosGuides`, and wire SAT's authored planning/Hack-Card features**
   - **Where:** `courses/sat-math/desmos-guides.ts`, `courses/act-math/config.ts:111`, `courses/sat-math/config.ts`, `courses/sat-math/plan.ts`, `packages/core/app/study/StudyDesk.tsx`.
   - **What:** In `SAT_DESMOS_GUIDES`, fix `y1 ~ a*b^{x1} + c` → `y1 ~ a*b^(x1) + c` (curly braces trigger Desmos domain restrictions in plain `<code>`), replace undefined placeholders (`midpoint(A,B)`, `repeat(Values, Freqs)`) with concrete copy-pasteable Desmos syntax, add Mac/`+` menu fallback alongside `Ctrl+Alt+T`, and split Guide #4's 7 regression lines into Basic vs. Advanced. Populate `ACT_DESMOS_GUIDES` in `act-math/config.ts`, wire SAT's existing `plan.ts` (target score / test date) into `StudyDesk.tsx`, and expose a quick-reference **Hack Cards** tab or drawer.
   - **Why:** Prevents students from hitting broken Desmos syntax when literally typing what the calculator pane tells them to type, and gives both SAT and ACT students low-friction access to calculator strategies right when stuck.

10. **Chunk Prealgebra & ACT lessons and backfill missing scaffolds/misconceptions**
    - **Where:** `packages/core/lessons/LessonView.tsx`, `courses/prealgebra/lessons/*.ts`, `courses/algebra1/` (27/42 free-response skills lacking misconceptions), `courses/*/engine.ts` (15 skills where `hasWordScaffold: true` / `hasFadedSteps: true` returned `null` on seed 1001).
    - **What:** Break long lessons (especially Prealgebra's 544-word avg and ACT's 472-word avg) into collapsible/stepped cards (*"1. Big Idea → 2. Worked Example → 3. Try It"*) with an estimated time badge (`~4 min`). Audit the 15 scaffold mismatches and prioritize authoring top-3 common misconception matches (sign flip, distribution drop, inverse-operation mix-up) on Algebra 1's free-response skills.
    - **Why:** Reduces visual wall-of-text overwhelm for 11–13-year-olds and gives 13–15-year-olds actionable error feedback instead of repetitive `"Not quite"` prompts.

11. **Rewrite dense `whyItMatters` openings and replace upper-level jargon in Prealgebra & Algebra 1**
    - **Where:** `courses/prealgebra/lessons/*.ts` (`whyItMatters` avg FK 13.7), `courses/prealgebra/generators/v1-core.js` (`U0.S4` *"coprime quotients"*), `courses/algebra1/lessons/*.ts` (`whyItMatters` avg FK 14.3; `U5.S4`/`U5.S5`/`U5.S7` *"monic"*).
    - **What:** Split 35–50 word opening hooks into 2 short, concrete sentences (target FK 6–8, max 1–2 inline math expressions). Replace `"coprime quotients"` with *"share no other common factors"* and introduce `"monic"` only as an optional parenthetical alongside *"$a = 1$ quadratics"*.
    - **Why:** Prevents 11–14-year-olds from shutting down on the first paragraph of a lesson when the body explanation right underneath is already clear and age-appropriate.

12. **Add graduated 2-step hints on SAT, ACT, and Algebra 1, and expand 1-step rule-only solutions into worked arithmetic**
    - **Where:** `courses/sat-math/` (56/56 1-hint skills; 27 1-step solutions), `courses/act-math/` (46/46 1-hint skills; 8 rule-only 1-step solutions like `U4.S6`, `U6.S3`), `courses/algebra1/` (13 1-hint skills; `U1.S7`/`U3.S1` compressed steps), `courses/prealgebra/` (13 1-step solutions like `U1.S3`, `U2.S5`, `U5.S1`).
    - **What:** Give every skill a 2-step hint ladder (**Hint 1:** strategy/first move; **Hint 2:** first concrete substitution using the problem's actual numbers). Expand 1-step rule-only solutions so every solution shows the actual substituted numbers and final simplification.
    - **Why:** Independent learners rely on hints and post-miss solutions as their surrogate tutor; a 5-word hint or an abstract definition without the problem's numbers leaves them stuck in a guessing loop.

13. **Populate missing MC distractor feedback on ACT (98.2% empty) and SAT (25% empty)**
    - **Where:** `courses/act-math/` (`1,807/1,840` MC choices across 10 seeds missing `feedback`), `courses/sat-math/` (`280/1,120` MC choices missing `feedback`).
    - **What:** Author concise 1-sentence misconception feedback for every wrong MC option (matching Prealgebra's and Algebra 1's 100% coverage) explaining the exact trap the distractor represents.
    - **Why:** On test-prep MC questions, seeing *why* a trap choice looked tempting is the fastest way for 16–18-year-olds to stop repeating the same mistake.

14. **Sanitize generated sign phrasing (`+ -`, `- -`, `subtract -`) and fix ACT `U3.S4` missing parentheses**
    - **Where:** Shared formatting helpers + generators across all 4 courses (`Prealgebra` `U7.S5` `"mantissas"` & `-4 + -3`, `U8.S4`, `U8.S5`; `Algebra 1` `U1.S6`, `U1.S7`, `U7.S1`; `SAT` 10 skills; `ACT` 8 skills including `U3.S4` `-2^3 + -6(-2)^2`).
    - **What:** Route generated hint/step expressions through a sign-normalizer (`+ -k` → `- k`, `- -k` → `+ k`, `subtract -k` → `add k`, wrap negative bases in parentheses `(-2)^3`), and replace `"mantissas"` in Prealgebra `U7.S5` with *"front numbers"*.
    - **Why:** Eliminates sign-rule confusion in the exact steps meant to clarify mistakes and prevents modeling invalid exponent notation (`-2^3` vs `(-2)^3`).

15. **Wire `refresherId` (and SAT `prereqs`) into `PracticeRunner` and `LessonView` for gap-heavy learners**
    - **Where:** `packages/core/app/study/PracticeRunner.tsx:266`, `packages/core/lessons/LessonView.tsx`, `courses/sat-math/` (`prereqs: 0/56`), `courses/act-math/` (`refresherId: 0/46`).
    - **What:** Surface the 45+ already-authored `refresherId` pointers (33 in Algebra 1, 12–13 in SAT) as a 1-click **"Need a quick prerequisite refresher?"** button on the 3-miss banner in `PracticeRunner.tsx` and at the top of `LessonView.tsx`, instead of only looping students back to the current lesson. Backfill `prereqs` on SAT and `refresherId` on ACT.
    - **Why:** Directly unblocks students with huge prerequisite gaps (`Sam`, `Devon`, `Kayla`) who stall because they are missing a skill from 1–2 grade levels earlier.

16. **Add laptop keyboard shortcuts across Practice and Exams**
    - **Where:** `packages/core/app/study/PracticeRunner.tsx`, `packages/core/app/exam/ExamApp.tsx`.
    - **What:** Bind safe, non-input-conflicting keyboard shortcuts (active when focus is not inside a text/MathLive field): `1–4` or `A–D` (`A–E` on ACT) for MC choices, `Enter` to submit/advance, `H` for next hint, `F` to mark for review, `←/→` for previous/next exam question, and `C` to toggle the calculator drawer—with a compact `?` shortcut legend.
    - **Why:** Makes the primary laptop workflow fast and fluid for Ivy League pushers (`Ethan`, `Nathan`) and reduces fidgety mouse-to-keyboard friction for ADHD learners (`Leo`, `Sam`).

17. **Upgrade Ivy League ceiling items in SAT (`U4.S7`, `U9.S1`, `U9.S4`) and ACT (`U8.S1`, `U8.S2`, `U6.S3`–`U6.S4`)**
    - **Where:** `courses/sat-math/` (`U4.S7`, `U9.S1`, `U9.S4`), `courses/act-math/` (`U6.S3`, `U6.S4`, `U8.S1`, `U8.S2`).
    - **What:** Replace pure meta-strategy MC stems (*"Which approach is fastest?"*) in SAT `U9.S4` (*Hard Module 2 Synthesis Capstone*) and ACT `U8.S2` (*Last Ten Playbook*) with genuine Band 7 / Q40–45 multi-step solving problems (matching the caliber of SAT `U4.S8`), increase the weight of completing-the-square / tangent-line variants in SAT `U9.S1`, and add top-end ACT variants (phase shifts, matrix multiplication, law of cosines, complex numbers, multi-step constraints) to `U6`/`U8`.
    - **Why:** Closes the 740→800 SAT and 31→36 ACT ceiling gap so high-achieving test-prep students don't outgrow the hardest units in the course.

18. **Fix `DrillApp.tsx` for anxious & phone learners (add post-miss solutions, fix Untimed Set, shorten long test-prep stems)**
    - **Where:** `packages/core/app/drill/DrillApp.tsx`, `courses/prealgebra/config.ts`, `courses/algebra1/config.ts`, `courses/sat-math/config.ts`, `courses/sat-math/` (7 long drill skills), `courses/act-math/` (10 long drill skills).
    - **What:** Enable `timerOffOption` across all 4 courses for Drill; when `timerOff` is active, stop auto-advancing in 280ms on misses and label the summary `"Untimed Set Complete!"` (never `"60s Sprint Complete!"`). Add a collapsible **"See Steps"** button after a wrong answer in non-sprint Drill, and author concise `<30`-word `surface: "drill"` variants for the 17 long SAT/ACT drill skills.
    - **Why:** Turns phone Drills from an anxiety-inducing, scroll-heavy dead end into a genuinely useful 5-minute retrieval tool.

---

### Nice-to-Have Polish

19. **Enlarge touch targets and clarify the choice-elimination icon (`⊘`) and `Check (Guessing)` button**
    - **Where:** `packages/core/app/styles/items.css`, `packages/core/app/styles/components.css`, `packages/core/items/renderers.tsx`, `packages/core/app/study/PracticeRunner.tsx:280`.
    - **What:** Increase `.choice-strike-btn`, `.q-pill`, and `.btn-sm` hit areas to `>= 44px × 44px` on touch/tablet viewports (extend the `@media (max-width: 520px)` micro-lab input rule up to `900px` or `@media (pointer: coarse)`). Add an `aria-label` + visible first-use hint or `Cross out` tooltip on `⊘`, and add a short inline caption explaining `Check (Guessing)` (*"Checks your answer without counting as mastered"*).
    - **Why:** Prevents mis-taps on iPads and removes anxiety/confusion around unfamiliar icons and metacognitive buttons.

20. **Add a Skip-to-Content link and clarify staff-gated exams & Test-Out confirmation**
    - **Where:** `packages/core/app/CourseShell.tsx`, `packages/core/app/study/StudyDesk.tsx`, `packages/core/app/exam/ExamApp.tsx:297`.
    - **What:** Add a visually hidden (focus-visible) `"Skip to main content"` link in `TopBar` for keyboard/screen-reader accessibility. On staff-gated exams (`MIDTERM`, `FINAL`), display a clear helper note (*"Ask your tutor to unlock this exam when you're ready"*). On Test-Out intro screens, add an explicit checkbox or 2-step confirmation (*"I understand this is my one Test-Out attempt"*) so impulsive ADHD clickers don't accidentally burn it.
    - **Why:** Improves keyboard accessibility and prevents accidental irreversible Test-Out burns.

21. **Add a Formula Deck mastery counter & filter in ACT**
    - **Where:** `packages/core/app/study/FormulaDeck.tsx`.
    - **What:** Show overall mastery progress (`X / 47 formulas unlocked · Y mastered`) and a quick toggle between **Due Today** and **Browse All Unlocked Formulas**.
    - **Why:** Reinforces concrete progress for 16–18-year-olds memorizing ACT's 47 required formulas without a reference sheet.

22. **Polish Post-Failure Recovery (`ReviewApp.tsx`), Micro-Lab completion state, and Printed Guided Notes (`PrintSheets.tsx`)**
    - **Where:** `packages/core/app/review/ReviewApp.tsx`, `courses/*/microlabs/kit.tsx:58`, `courses/sat-math/microlabs/u0.tsx`, `packages/core/print/PrintSheets.tsx` (`GuidedNotesView`).
    - **What:** State the exact retake/Recovery requirement directly on failed Unit Check reviews; keep the final Micro-Lab SVG visible on completion instead of blanking the stage (and group `U0.M3`'s phrase vs. tag buttons into 2 labeled rows); include at least 1 worked example per skill in printed `GuidedNotesView`.
    - **Why:** Gives younger students clear next-step closure after a failed check, keeps visual anchors visible at the end of a lab, and makes printed Guided Notes genuinely usable for offline study.

### Additional Priorities (From Section 5 Deep-Dive)

23. **Wire SAT's 34 KB `visuals.ts` renderers into SAT generators and add geometry/graph visuals to ACT generators**
    - **Where:** `courses/sat-math/generators/*.ts`, `courses/sat-math/visuals.ts:154–215,288–306`, `courses/act-math/generators/*.ts`.
    - **What:** Emit the already-built `sat-angle-tri`, `sat-circle-geo`, `sat-solid-3d`, and `sat-stats-plot` visuals on SAT geometry/data generators; add SVG figures/graphs to ACT geometry, coordinate, and stats generators via `kit.ts:253`'s existing `visual` field. Before wiring, add numeric axis ticks/labels to `sat-stats-plot` (`scatter`) and call `NOT_TO_SCALE` in `sat-circle-geo`.
    - **Why:** Real SAT and ACT math sections rely heavily on reading diagrams, graphs, and "Note: Figure not drawn to scale" figures; text-only geometry/stats items miss a core test-day skill.

24. **Reconcile SAT's Degrees-vs-Radians contradiction, fix `h11` `midpoint(A,B)`, and seed `ACT_DESMOS_GUIDES` from `act-math/calc-cards.ts`**
    - **Where:** `courses/sat-math/watchouts.ts:51`, `courses/sat-math/desmos-guides.ts`, `courses/sat-math/cards.ts:276,363`, `courses/act-math/config.ts:111`, `courses/act-math/calc-cards.ts`.
    - **What:** Align `watchouts.ts` and `desmos-guides.ts` with `cards.ts:363` (`h14b`)—tell students to always check the Wrench icon rather than assuming Bluebook resets to Degrees. Replace `midpoint(A,B)` in `cards.ts:276` (`h11`) with explicit coordinate points (`midpoint((x1,y1),(x2,y2))`). Reuse ACT's verified 12-move `calc-cards.ts` to populate `ACT_DESMOS_GUIDES` under the Desmos-only calculator direction.
    - **Why:** Eliminates contradictory test-day Desmos advice inside the same course and immediately populates ACT's empty calculator tips drawer with already-verified moves.

25. **Enforce Band 6–7 slot quotas in SAT `M2H` / `S2H` and whole-mock deduplication in ACT `buildMock`**
    - **Where:** `courses/sat-math/assemble.ts:46`, `courses/act-math/mocks.ts:127`.
    - **What:** Give SAT `M2H` and `DIAG S2H` explicit per-slot band targets (e.g., guaranteed Band 6 and Band 7 slots instead of accepting the first item in `[5, 7]`). In ACT `buildMock`, track a `Set<string>` of all seen prompt signatures across all 45 items rather than only comparing to `prev`.
    - **Why:** Ensures full SAT mocks actually test the 740–800 ceiling and fixes the duplicate question in `ACT MOCK5`.

26. **Add labeled special-right-triangle and 3D-solid diagrams to `sat-ref-card`**
    - **Where:** `courses/sat-math/visuals.ts:242` (`sat-ref-card`).
    - **What:** Replace text-only tiles for `30°-60°-90°`, `45°-45°-90°`, and 3D solids with compact labeled SVG diagrams matching the official Bluebook Reference Sheet layout.
    - **Why:** Lets students visually verify which side sits opposite $30^\circ$/$60^\circ$/$90^\circ$ and what $r, h, \ell, w$ represent—preventing ratio-swap errors for gap-heavy and anxious learners.

27. **Soften the Stage-3 single-miss wipe in `mastery.ts`**
    - **Where:** `packages/math-kernel/src/learning/mastery.ts:89`.
    - **What:** On a single cold miss of a Stage 3 Verified Mastered skill, drop to a "Needs Quick Refresh" state (e.g., Stage 2 requiring 1–2 unassisted reps to re-verify, or require 2 misses before clearing `proficientAt`) instead of wiping all the way back to Stage 1 (`streak = 0`, 5 consecutive reps + 24h wait).
    - **Why:** Keeps FSRS honest about genuine forgetting without punishing anxious perfectionists (`Chloe`, `Sofia`) over a single typo or careless slip.

28. **Prompt to migrate/merge `vdm_guest_*` progress on sign-in**
    - **Where:** `packages/core/sync/storage.ts:44`, `packages/core/sync/client.ts`, `packages/core/app/auth.tsx`.
    - **What:** When a user signs in and non-empty `vdm_guest_*` course state exists in `localStorage`, offer (or automatically run via existing `mergeStates` in `merge.ts`) a one-time merge into `vdm_*_acct_<userId>_v2`, then clear the guest key.
    - **Why:** Prevents first-day students who try lessons or take the Diagnostic before creating an account from losing their work the moment they sign in.

---

## 7. Suggested Repair Plans (Core vs. Per-Cartridge Architecture & Phased Rollout)

### Non-Negotiable Standards Guardrail

> **We are not lowering our standards—we are ensuring the platform gives students the means to reach them.**
>
> Every repair below must preserve:
> - **Appropriate Mathematical Vocabulary:** Do **not** strip out legitimate mathematical terminology (`radicand`, `conjugate pairs`, `quotient`, `proportionality`, `coprime`, `monic`, etc.). Instead, **scaffold terms inline on first use** with a brief parenthetical or plain-English gloss (e.g., *"coprime quotients (numbers sharing no other common factors)"*, *"monic ($a = 1$) trinomials"*) so students build real mathematical fluency rather than avoiding the language.
> - **Full Complexity & Difficulty:** Never simplify away multi-step reasoning, reduce problem rigor, or cap late-unit difficulty. Where late test-prep skills currently fall short of top-end rigor (`SAT U4.S7`, `U9.S4`; `ACT U8.S1`, `U8.S2`), repairs **raise** items up to genuine Band 7 / Q40–45 standards.
> - **SAT & ACT Exam Fidelity:** Never rewrite authentic College Board or ACT problem stems to make them artificially easier. Keep exam-faithful wording intact and deliver understandability through **scaffolds outside the stem**: labeled figures/diagrams, muted input-format cues below answer boxes, graduated 2-step hints, specific MC distractor feedback, full worked arithmetic solutions, and prerequisite refreshers.
> - **Desmos-Only Calculator Standard:** Standardize on Desmos (graphing or scientific) whenever a calculator is needed rather than repairing or maintaining custom calculators (`ScientificCalc.tsx`, `StatsCalc.tsx`).

### Architecture Split: Core vs. Per-Cartridge (~60% Core / 40% Cartridge)

Almost every structural blocker lives in `packages/core` and `packages/math-kernel`. Repairing core first resolves the majority of cross-course friction in one pass and immediately activates content that is already authored inside cartridges (such as `refresherId` pointers and Reference Sheets).

| Repair Layer | What Belongs Here | Action Items Covered | Why This Layer |
| :--- | :--- | :--- | :--- |
| **1. Pure Core (`packages/core`, `packages/math-kernel`)** | Exam tool inheritance (`buildExam` / `resolveTools`), Desmos-only calculator routing (`Tools.tsx`), on-screen math keypad, `InlineCheck` deduplication, Diagnostic copy gating, forgiving grading + `filterSprInput` space warning + shared sign-formatter, `timerOff` & hide-timer support, `DrillApp` post-miss steps & Untimed Set fixes, URL-synced tabs / Back / Refresh / expired-exam recovery, Day-1 Warm-Up hiding / Practice progress bar / `UnitMap` Mastery Legend, laptop keyboard shortcuts, touch targets & accessibility, `ReviewApp` Recovery rule & `PrintSheets` worked examples, Stage-3 single-miss softening (`mastery.ts`), guest-to-signed-in merge (`sync/`). | `#1`, `#2`, `#3`, `#4`, `#5`, `#6`, `#7`, `#8`, `#14` *(shared helper)*, `#16`, `#18` *(UI)*, `#19`, `#20`, `#22`, `#27`, `#28` | Fix once; immediately upgrades all 4 live courses and guarantees every future cartridge inherits clean UX, grading, and sync. |
| **2. Core Hook + Cartridge Data** | 1-click prerequisite refresher button (`PracticeRunner` + `LessonView` reading `refresherId`, activating 33 Algebra 1 + 12–13 SAT pointers immediately, then backfilling SAT `prereqs` and ACT `refresherId`); collapsible/stepped lesson cards in `LessonView` + breaking dense `intuition` paragraphs into clean visual beats; wiring SAT `plan.ts` / Hack Cards drawer in `StudyDesk`; `FormulaDeck` progress counter/filter; adding `"reference-sheet"` to Prealgebra's `defaultTools`. | `#1` *(Prealg config)*, `#9` *(StudyDesk hook)*, `#10`, `#15`, `#21` | Keeps presentation mechanics reusable in core while letting each course supply its own curriculum metadata. |
| **3. Pure Per-Cartridge (`courses/<id>/`)** | Mock blueprint fixes (SAT `M2H`/`S2H` Band 6–7 slot quotas in `assemble.ts`; ACT whole-mock `Set` deduplication in `mocks.ts`), SAT Degrees-vs-Radians & `h11` alignment, seeding `ACT_DESMOS_GUIDES` from `calc-cards.ts`, labeled diagrams on `sat-ref-card`, wiring SAT's 34 KB `visuals.ts` into SAT generators + adding ACT geometry/graph SVGs, upgrading Ivy League capstones (`SAT U4.S7`/`U9.S1`/`U9.S4`, `ACT U8.S1`/`U8.S2`/`U6.S3`–`U6.S4`), adding Hint 2 + worked arithmetic solutions, backfilling ACT/SAT MC distractor feedback & Algebra 1 misconceptions, inline vocabulary/hook scaffolding in Prealgebra & Algebra 1, fixing the 28 sign/parenthesis generator bugs, and concise `<30`-word Drill variants for long SAT/ACT stems. | `#9` *(guides)*, `#11`, `#12`, `#13`, `#14` *(generators)*, `#17`, `#18` *(stems)*, `#23`, `#24`, `#25`, `#26` | Course-specific math content, visuals, exam blueprints, and domain pedagogy. |

### Recommended 3-Phase Repair Plan

#### Phase 1 — Core & Math-Kernel Foundation Sprint (Highest Leverage)
*Goal: Remove all platform-level blockers across all 4 courses without altering a single math problem's rigor.*

1. **Tools & Assessments (`packages/core/exam/build.ts`, `tools/resolve.ts`, `tools/Tools.tsx`):** Fix `sections: []` tool inheritance so Desmos and Reference Sheets work on all 14 SAT and 13 ACT assessments; standardize calculator routing on Desmos (graphing/scientific).
2. **Input & Grading (`packages/math-kernel/src/equivalence/grade.ts`, `packages/core/items/grade.ts`, `MathInput.tsx`):** Enable the toggleable math keypad in Practice, Quick Checks, and Exams; add non-penalizing format nudges for uppercase variables, `$`, `%`, `,`, `{...}`, and `=<`; replace silent space-stripping in `filterSprInput` (`1 1/2` → `11/2`) with an explicit inline warning; add a shared sign-normalizer helper (`+ -k` → `- k`, `subtract -k` → `add k`, parenthesized negative bases).
3. **Lesson, Navigation & Safety (`LessonView.tsx`, `StudyDesk.tsx`, `ExamApp.tsx`, `machine.ts`):** Deduplicate `InlineCheck` (102 test-prep lessons); gate Diagnostic placement copy on `unlocksUnits`; sync Study Desk tabs to URL params for Browser Back; persist `InlineCheck` progress; replace silent expired-exam auto-submit with a recovery modal.
4. **ADHD, Anxiety & Laptop Ergonomics (`PracticeRunner.tsx`, `DrillApp.tsx`, `ExamApp.tsx`, `UnitMap.tsx`, `ReviewApp.tsx`, `PrintSheets.tsx`):** Honor `timerOff` and allow hiding clocks on non-mock checks; fix `DrillApp` Untimed Set (no 280ms auto-advance, correct completion label, post-miss `"See Steps"`); hide disabled Day-1 Warm-Up; add Practice rep progress bar and `UnitMap` Mastery Legend; add keyboard shortcuts (`A–E`/`1–4`, `←/→`, `F`, `C`, `H`, `Enter`); wire the `refresherId` 1-click button on the 3-miss banner; add Test-Out confirmation, `>=44px` touch targets, `ReviewApp` Recovery rule note, and worked examples in printed Guided Notes.
5. **Mastery & Sync (`packages/math-kernel/src/learning/mastery.ts`, `packages/core/sync/`):** Soften Stage-3 single-miss wipe to a 1–2 rep refresh rather than a full reset to Stage 1; detect and merge `vdm_guest_*` progress via `mergeStates` on sign-in.
- **Verification Gate:** Re-run the 34-case grading suite, `buildExam` tool-resolution check across all 65 assessments, and Playwright smoke tests on laptop + mobile viewports.

#### Phase 2 — Surgical Per-Cartridge Fixes (Fast, High-Fidelity Wins)
*Goal: Fix concrete accuracy, fidelity, and ceiling bugs inside individual cartridges with minimal authoring overhead.*

1. **Mock Blueprint Integrity (`sat-math/assemble.ts:46`, `act-math/mocks.ts:127`):** Add explicit Band 6 and Band 7 slot quotas to SAT `M2H` / `DIAG S2H`; switch ACT `buildMock` from adjacent-only dedupe to a whole-mock `Set<string>` (fixing `ACT MOCK5`'s duplicate).
2. **Desmos & Reference Sheet Alignment:** Reconcile SAT's Degrees-vs-Radians contradiction (`watchouts.ts:51` & `desmos-guides.ts` aligned with `cards.ts:363`), fix `b^{x1}` → `b^(x1)` and `midpoint(A,B)` in `desmos-guides.ts` / `cards.ts:276`, copy ACT's verified `calc-cards.ts` into `ACT_DESMOS_GUIDES`, enable `"reference-sheet"` on Prealgebra, and add labeled special-right-triangle & 3D-solid diagrams to `sat-ref-card` (`sat-math/visuals.ts:242`).
3. **Generator Sign & Notation Hygiene:** Route the 28 double-sign hits across all 4 courses through the Phase 1 sign-normalizer and fix ACT `U3.S4`'s missing parentheses (`(-2)^3`).
- **Verification Gate:** Re-run the full SAT/ACT mock assembly simulation (`0` dupes, verified Band 6–7 distribution in `M2H`/`S2H`) and 10-seed (2,050-item) hygiene scan (`0` raw `+ -` / `- -` / `subtract -`).

#### Phase 3 — Course-by-Course Content, Visuals & Rigor Passes
*Goal: Elevate visual fidelity, top-end challenge, and instructional scaffolding one cartridge at a time—without diluting vocabulary or math standards.*

1. **Problem Visuals (SAT → ACT):** Fix `sat-stats-plot` scatter axis ticks and `sat-circle-geo` `NOT_TO_SCALE` in `sat-math/visuals.ts`, then wire the 5 existing SVG renderers into SAT geometry/data generators; add SVG diagrams and coordinate graphs to ACT geometry/data generators via `kit.ts:253`.
2. **Ivy League Ceiling Upgrades (SAT → ACT):** Upgrade SAT `U4.S7`, `U9.S1`, `U9.S4` and ACT `U8.S1`, `U8.S2`, `U6.S3`–`U6.S4` so capstone and late-unit skills consistently generate true Band 7 / Q40–45 solving problems rather than meta-strategy MC.
3. **Scaffolding to Reach the Standard (All 4 Courses):**
   - **Graduated 2-Step Hints & Worked Arithmetic:** Add Hint 2 (first concrete substitution) across SAT (`56`), ACT (`46`), and Algebra 1 (`13`), and expand 1-step rule-only solutions to show the actual numbers worked out.
   - **Targeted Error Feedback:** Backfill MC distractor feedback on ACT (`98.2%` empty) and SAT (`25%` empty), plus top-3 misconception matchers on Algebra 1's `27/42` free-response skills.
   - **Scannable Prose & Inline Vocabulary Scaffolding:** Break `100–120w` `intuition` blocks and long `whyItMatters` openings into crisp 2-sentence beats while **retaining and inline-defining** proper mathematical vocabulary (`coprime`, `mantissa`, `monic`, `radicand`, `conjugate`), backfill SAT `prereqs` and ACT `refresherId`, and add concise `<30`-word `surface: "drill"` variants for the 17 long SAT/ACT drill skills.
- **Verification Gate:** Re-run the 5-seed visual coverage check, 10-seed hint/feedback/solution-step audit, and late-unit difficulty band verification for each completed cartridge.

---

## 8. Tutor / Staff View Audit (`MentorApp.tsx`, `summary.ts`, `AdminApp.tsx`)

Audited the staff-facing routes (`/mentor` and `/admin`) to check how cleanly tutors can monitor stalled students, unlock exams, and manage accommodations.

### Strengths
- **Admin View (`AdminApp.tsx`):** Clean, read-only Cloudflare free-tier usage dashboard (10-minute server cache, clear 50%/75%/90% alerts, zero D1 writes, solid error states).
- **Mentor View (`MentorApp.tsx`):** Zero polling, clean Call Pen deep links (`reviewLink`), print-ready Call Sheets & Portfolios, Monday Morning Notes, Unit Overrides, Test-Out resets, Problem Reports triage, and Pacing Bottleneck Radar (`AttemptDetail`).

### Staff-Side Gaps Found

| Location | What the tutor was trying to do | What broke or was missing | Severity |
| :--- | :--- | :--- | :--- |
| **`MentorApp.tsx` (`UnitsTab` / `Overview`)** | Unlock a staff-gated exam (`MIDTERM`, `FINAL`) or set a time-multiplier accommodation (`1.5×`, `2×`) for an ADHD/anxious student. | Tutors can override **units** (`api.setOverride`) and reset Test-Outs, but there is **no UI to unlock staff-gated assessments** or to set per-student time-multiplier accommodations (`learning_user_accommodations` exists in `0020`/Worker, not yet wired into `MentorApp`). | `High Friction` |
| **`summary.ts:107` (`gateStuckPins`) & `MentorApp.tsx:557`** | Clear an automatic `"Stuck on a check"` (`gate_stuck`) alert after helping the student or unlocking the unit. | `gateStuckPins()` sets `resolvable: false` and pulls every historical `gate_stuck` event from `snap.events` without checking whether the tutor unlocked the unit or the student subsequently passed—so old `gate_stuck` alerts persist in the Pin Queue with no dismiss/resolve button. | `High Friction` |
| **`summary.ts:144` & `MentorApp.tsx:419` (`Skills` table)** | Diagnose *why* a student is stuck in Stage 1 (`Learning`)—failing cold vs. clicking *Full Solution* / *Check (Guessing)* on every rep. | `SkillRow` shows reps, accuracy, and `topMisconception`, but does not surface assisted-rep / hint-reliance counts. | `Minor` |
| **`summary.ts:171–186` (`summarizeTestPrep`)** | View test-prep pacing & readiness panels for a Digital SAT student. | `summarizeTestPrep` only activates when `attemptPlan`, `timingLadder`, or `prereqSkills` exist (currently ACT only), leaving SAT students with zero `TestPrepMentorPanels`, and hardcodes ACT-only question-position budgets (`Q1–14: 50s`, `Q15–28: 65s`, `Q29+: 80s`). | `Minor` |

### Additional Staff-Side Action Items
29. **Wire staff-gated exam unlocks and time-multiplier accommodations into `MentorApp.tsx`** (connecting to `learning_user_accommodations` so tutors can grant `1.5×`/`2×` extended time directly from the student detail view).
30. **Auto-clear resolved `gate_stuck` alerts in `summary.ts:107`** (suppress any `gate_stuck` event once the student passes that unit's gate or a tutor applies a unit override after `event.created_at`).
31. **Surface SAT test-prep summary + assisted-rep visibility in `MentorApp.tsx`** (generalize `bandPace` budgets by course config and add an assisted-rep indicator to the `Skills` table).
