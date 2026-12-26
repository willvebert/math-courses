# 05 — Course Cartridge Authoring & Quality Specification

**Status:** v1.2, revised 2026-12-24 after rounds 1 to 4 of the fix plan. This is the working standard for new courses. Final sign-off waits until the four live courses pass the strict quality test.  
**Build order and tests:** `docs/v2/07-cartridge-build-playbook.md`. Read it before starting a course.  
**Applies to:** All new TypeScript course cartridges (`courses/<slug>/`) and all content/generator upgrades to existing live cartridges (`prealgebra`, `algebra1`, `sat-math`, `act-math`).  
**Precedence:** Complements `docs/v2/v2-handoff.md`, `docs/v2/04-platform-v2-refactor-spec-and-handoff.md`, and `docs/v2/concept-id-taxonomy.md`. Where platform mechanics conflict, `v2-handoff.md` and `04-platform-v2-refactor-spec-and-handoff.md` win.

---

## 1. Non-Negotiable Standards Guardrail

> **We are not lowering our standards. We are ensuring the platform gives students the means to reach them.**

Every cartridge authored for Vebert Does Math serves real students spanning wide profiles—baseline independent learners, students with ADHD, students with high math or testing anxiety, test-prep students with major prerequisite gaps, and top scorers pushing for 750–800 SAT / 34–36 ACT. Accessibility and understandability are achieved by **strengthening scaffolding, visuals, and feedback**—never by diluting the mathematics.

1. **Preserve Appropriate Mathematical Vocabulary:** Never strip out legitimate mathematical terminology (`coprime`, `monic`, `radicand`, `conjugate`, `quotient`, `proportionality`, `discriminant`, `mantissa`, etc.). Instead, **scaffold terms inline on first encounter** with a brief parenthetical or plain-English gloss (e.g., *"coprime quotients (numbers sharing no other common factors)"*, *"monic ($a = 1$) trinomials"*) so students acquire authentic mathematical language.
2. **Preserve Full Complexity & Difficulty:** Never reduce multi-step reasoning, remove edge cases, or replace high-band solving with meta-strategy trivia. Late-unit and capstone skills must genuinely test the ceiling of the course.
3. **Preserve SAT & ACT Exam Fidelity:** Never rewrite authentic College Board or ACT stem structures to make them artificially simpler. Keep exam-faithful wording intact and place student support **around** the stem: accurate diagrams, muted input-format cues below answer boxes, graduated 2-step hints, specific MC distractor feedback, full worked arithmetic solutions, and prerequisite refreshers.
4. **Original Content Only:** All test-prep items, passages, tables, and figures must be 100% original—zero official College Board, ACT, or commercial question text.
5. **Desmos-Only Calculator Standard:** Whenever a skill, practice set, or assessment allows a calculator, standardize on **Desmos** (graphing or scientific). Do not build, wire, or depend on custom built-in calculators (`ScientificCalc.tsx`, `StatsCalc.tsx`).

---

## 2. Cartridge Contract & Configuration (`config.ts`, `index.ts`, `registry.ts`)

1. **Lazy Chunk Isolation:** Register new courses in `courses/registry.ts` as `devOnly` until every gate in Section 8 passes. Keep `PRODUCTION_COURSES` in `vite.config.ts` strictly in sync with `LIVE_COURSES` so each course ships as its own lazy chunk (never in the initial route or service worker precache).
2. **Authoritative `conceptId` Naming:** Every skill and cross-course prerequisite must map to `docs/v2/concept-id-taxonomy.md`.
3. **Assessment Tool Inheritance:** A test with `sections: []` inherits `config.defaultTools`. A test with its own `sections` uses only the tools those sections list. Core courses keep `defaultTools: []` and set `testCalculator: "rounded-items"`, which opens Desmos scientific only on questions that ask for a rounded decimal. Audit the resolved tool list for **every** assessment (`DIAG`, Unit Checks, Cumulative Checks, Test-Outs, Mocks, Finals) so calculator-allowed exams never display `"No calculator"`.
4. **Desmos Build & Guides Verification:**
   - Set `CourseConfig.desmosUrl` to the exam-matched testing build (e.g., `https://www.desmos.com/testing/collegeboard/graphing` for SAT / Algebra 1 graphing units; `https://www.desmos.com/testing/digital-act/graphing` for ACT).
   - Keep `desmosGuides[]` hidden during assessments and mocks, and **populate `desmosGuides[]` on every calculator-enabled course** (never leave it empty on a Desmos-enabled test-prep course).
   - Every formula or command inside `desmosGuides[]` and strategy `cards.ts` must be **copy-pasteable literal Desmos syntax**, verified against the live testing build:
     - Use parentheses for multi-character exponents (`a*b^(x1) + c`), **never** raw LaTeX braces (`b^{x1}`, which opens a Desmos domain restriction).
     - Never instruct students to use unbound placeholders like `midpoint(A,B)` or `repeat(Values, Freqs)` without concrete coordinate/list syntax (`midpoint((1,2),(5,6))`, `repeat([1,2,3],[4,5,2])`).
     - Always include a Mac / `+` button fallback alongside Windows keyboard shortcuts (e.g., `Ctrl+Alt+T`).
     - Keep `desmosGuides[]`, `cards.ts`, and `watchouts.ts` **100% consistent** on angle-mode defaults and disabled testing-build functions; instruct students to verify Degrees vs. Radians via the Wrench icon rather than assuming a default.
5. **Reference Sheets:**
   - If a cartridge authors a reference sheet, wire `"reference-sheet"` into `defaultTools` or the relevant unit/problem tool lists so students can actually open it.
   - Geometry reference sheets (especially special right triangles `30°-60°-90°`, `45°-45°-90°`, and 3D solids) must render **labeled SVG diagrams** showing opposite angle–side relationships and dimension labels ($r, h, \ell, w$), not text-only formula tiles.
6. **Honest Diagnostic & Timer Settings:**
   - Ensure `diagnostic.unlocksUnits` matches the course's actual gating behavior so UI copy never promises unit unlocks that do not occur. Placement opens units only in the area where the student scored well (`v2-handoff.md` decision 16).
   - Core math courses (`prealgebra`, `algebra1`, future `geometry`/`algebra2`) should keep Unit Checks and Check-Ins **untimed** (`timeLimitMinutes: null`) to prevent clock panic during mastery building.
   - Test-prep courses should enable `timerOffOption: true` for Drills and Practice, and `exam.hideTimerToggle: true` on timed assessments so anxious students can hide the live countdown without breaking exam pacing fidelity.
7. **Test Rules:**
   - Every cumulative check that students open themselves lists its units in `afterUnits`. A midterm or final that a tutor opens sets `staffGated: true`.
   - Review questions are marked `spiral` and never count toward passing a unit.
   - Test-prep `stretch` skills count toward passing unless the course sets `gatePctBasis: "core-base-items"`. Ask the owner which applies.
   - Keep the shared pass mark (80%) and retake count. The server assumes them (`tests/learn/stuck-rule.test.ts`).
8. **Readiness Check:** a core course that builds on an earlier one gets a readiness plan in `packages/core/learn/readiness.ts`. It gives advice only and never opens or locks a unit.

---

## 3. Lesson Authoring & Instructional Clarity (`lessons/*.ts`)

### Voice, Density & Vocabulary
- **Independent-Study Voice:** Write directly to a self-studying student. Zero classroom jargon (`homework`, `your teacher`, `classroom`, `teacher mode`, `remediation`, `class readiness`).
- **Scannable Structure (High Rigor, Low Wall-of-Text Friction):**
  - `whyItMatters`: 2–3 crisp, concrete sentences (max 1–2 inline math expressions). `LessonSchema` requires at least 35 words here and 55 in `intuition`. Avoid 40-word run-on opening hooks that cause younger or ADHD learners to bounce before reaching the body.
  - `intuition`: Break into 2–3 short visual beats/paragraphs rather than a single 100–120 word block.
  - `keyRule`: Concise (`<45` words), mathematically exact, and self-contained.
  - `steps`: Maximum `5` numbered steps.
  - `traps`: Crisp (`<45` words each), pairing the concrete mistake with the exact fix.
  - **Inline Vocabulary Scaffolding:** Keep accurate mathematical terms and define them concisely on first use inside the lesson.

- **Split, never cut:** length limits are met by splitting or reordering. Never drop a term, case, condition or step to meet one; exceed the limit instead.
- **Example before rule:** each paragraph carries one idea, and a number example comes before the general rule.
- **Pictures:** when a lesson is about something visual, fill the lesson's `visual` slot with a labeled figure. Use the lesson's own numbers, draw triangles and graphs to scale, and keep labels off the lines and off each other at phone size. Build them with `packages/core/visuals/figure-kit.ts`.
- **Tone:** no capitals for emphasis, exclamation marks, or speed and ease claims ("simply," "effortless," "in two seconds").
- **True in every case:** check each general statement against zero, negatives, right angles and equal values. State the condition when it has one.

### Worked Examples, Widgets & Prerequisites
- **Worked Examples (`examples[]`):** Author at least `2` worked examples per lesson. Every example must show concrete step-by-step arithmetic/algebra (never 1-step abstract rule restatements) so it works both on screen and in printed Guided Notes (`PrintSheets.tsx`).
- **Error Debuggers (100% Coverage):** Every lesson must include a valid Error Debugger with an in-bounds `errorLineIndex`, at least `2` plausible reasons, and a concrete numeric `counterexample`.
  - **No giveaways:** the title and instructions name neither the line nor the mistake. Show at least 3 lines of real student work, never a label such as "Common trap."
  - Give 3 believable reasons, with no filler. The correct one must not stand out as the longest. Vary which line holds the mistake across the course.
- **Single Quick Check Rule:** Never author an embedded `inline-check` widget that causes `LessonView.tsx` to render two back-to-back Quick Checks. Each lesson must present **one** completion-wired Quick Check.
- **Links to Earlier Skills:** give every non-foundational skill one or two entries in `earlierSkills` (exported from `index.ts`), most useful first. After three misses in a row, the app offers them. Each must be an earlier skill with a lesson. `prereqs[]` and `refresherId` alone show nothing to students.

### Written Explanations (core and AP courses)
Approved 2026-12-26. Full rules: `written-explanations-addition.md`. SAT and ACT courses are exempt. AP courses follow their own exam's free-response format.
- **One "Explain it" question per unit,** offered after the unit check, passed or not. Write it with the unit, in at least three versions.
- **Two points:** a correct claim, and a reason that uses this question's numbers or facts. A written geometry proof is worth 4.
- **Student first, then tutor.** The tutor's score replaces the student's. The app never marks a written reason right or wrong.
- **Never** let it count toward passing, lower mastery or hold up a unit.
- **Scoring guide:** name the evidence for each point, one full-credit sample and one near miss. Show it to students only after they submit an answer.
- **Shared app work:** the card, self-scoring, tutor scoring page, saved scores and printing belong in `packages/core`, never in a course.

---

## 4. Problem Generator Standards (`generators/`, `engine.ts`)

### Determinism & Structural Integrity
- Never call `Math.random()`. Use `@vdm/math-kernel`'s `createRng` / `deriveSeed` with bounded rejection loops (`maxAttempts = 100`) and deterministic fallbacks.
- Parameterize problem families rather than relying on tiny static pools; ensure **0 duplicate MC choices** and **0 zero-step solutions** across multi-seed runs.
- Never allow ambiguous decimal rounding (`decimalNoRoundSpec = 0`): every non-exact decimal answer must specify the rounding precision or accept an exact fraction/radical.

### Graduated 2-Step Hint Ladder (Mandatory on 100% of Skills)
Every generated problem—across core math and test prep alike—must provide **at least 2 graduated hints**:
1. **Hint 1 (Strategy / First Move):** Identifies the governing relationship, pattern, or setup without giving away the answer.
2. **Hint 2 (Concrete First Substitution):** Applies that strategy to the **actual numbers/variables in the current problem** (e.g., showing the first substituted equation or factored pair) so a stuck student has a bridge before clicking *Full Solution*.

*Do not ship single-hint 4–5 word telegrams as the only hint on a skill.*

### Worked Arithmetic Solutions & Sign Hygiene
- **Concrete Worked Steps:** Every solution must plug in the problem's actual numbers and walk through the simplification to the final answer. Never emit 1-step rule-only solutions (e.g., *"Recall the benchmark fraction"* or *"A logarithm is an exponent"* with zero arithmetic).
- **Sign & Notation Normalization:** Route every generated prompt, hint, and solution expression through the shared sign-normalizer so outputs never contain:
  - Raw double-signs (`+ -3`, `- -2`, `y = -7/3x + -6`, `(x - -2)^2`)
  - Double-negative English (`"subtract -4"`, `"add -3"` → `"add 4"`, `"subtract 3"`)
  - Missing parentheses on negative bases (`-2^3` when substituting `x = -2` into `x^3` → must render `(-2)^3`)
  - Unescaped or double-escaped currency markers (`\\$35` leaking into `WordScaffold` prose).

### Answers That Measure Learning
- **No copied answers:** typing the question back, or any unfinished form of it, must not be marked correct in practice or on tests. The grader reads the instruction wording ("simplify," "lowest terms," "on the left") to decide what finished means, so reuse existing wording or set `answer.meta.requiredForm`.
- **Fair format:** accept the same math in another reasonable format (`12` for `x = 12`), or tell the student what to change before it counts.
- **No giveaways:** the prompt, visual, picture description, choices, both hints and `wordScaffold` must not show the answer. No choice may stand out by length, detail or style. Scaffold examples use different numbers from the item's solution.
- **Enough variety:** at least 40 distinct questions per skill at the skill's intended difficulty, in practice and on drill. Count wording and numbers; a new picture alone is not a new question. Word problems use at least 5 settings per skill.
- **Checked twice:** recalculate every hint and step, not only the final answer. Test each question type directly, including its backup numbers, because rare types slip past sampling.

### Diagnostic Error Feedback
- **Multiple Choice (100% Coverage):** Every distractor must include both a mapped `misconceptionTag` **and** a non-empty, 1-sentence `feedback` explaining why that specific trap is wrong. Set `choice.latex: null` on prose or mixed choices; balance choice lengths; sort purely numeric choices in ascending order.
- **Free Response:** Author at least the top 3 domain misconceptions (sign flip, distribution drop, inverse-operation swap, ratio inversion) on free-response skills so students receive actionable feedback instead of repetitive generic `"Not quite"` prompts.

### Scaffolds, Drill Surface & Ceiling Rigor
- **Scaffold Consistency:** If a skill declares `hasWordScaffold: true`, every *story* question in that skill must have a word-problem breakdown, on every seed. Plain-math question types have none; list them in `PLAIN_MATH` in the quality test. If a skill declares `hasFadedSteps: true`, every generated question must have faded steps.
- **Phone Drill Surface (`surface === "drill"`):** Always return `allowedTools: []`. Never shorten or simplify an SAT or ACT stem for the phone. Prefer templates that are naturally short, and leave long-stem templates to Practice.
- **Capstone & Top-Band Rigor:** Late-unit and capstone skills (e.g., Hard Module 2 Synthesis, ACT Last Ten, Advanced Proofs/Modeling) must generate **genuine top-band multi-step solving problems**. Reserve meta-strategy MC (*"Which method is fastest?"*) for early playbook lessons, never as the sole output of a capstone skill.

---

## 5. Visuals, Diagrams & Micro-Labs (`visuals.ts`, `microlabs/`)

### Problem Visuals
- **Visual Domains Must Emit Visuals:** Geometry, coordinate plane, transformations, trigonometry, and data/statistics skills must emit real inline SVG figures, graphs, or tables—never ship text-only geometry/stats units or an unreferenced `visuals.ts` library.
- **Theme-Safe Styling:** Use CSS custom properties (`--svg-axis`, `--svg-grid`, `--svg-curve-primary`, `--svg-curve-secondary`, `--svg-error`) for all SVG fills and strokes—never hardcoded hex colors.
- **Plot & Scale Fidelity:**
  - `number-line` visuals must emit `intervals[]`.
  - Every coordinate plane and scatter/stats plot must render **visible tick marks and numeric axis labels**.
  - Every geometry renderer must honor `notToScale: true` by displaying `"Note: Figure not drawn to scale."` whenever set.
- **Images:** Static cartridge images live in `courses/<id>/images/` and are referenced as `./images/<name>.webp`.

### Micro-Labs
- **3-Mission Click-First Architecture:** Exactly 3 missions per lab, click-first controls (no dragging), takeaways announced in an `aria-live="polite"` strip, a closed `"Try Your Own Numbers"` drawer, and no color-only signals.
- **Mobile & Touch Ergonomics:** SVG text must remain legible at 390px width; interactive inputs and buttons must meet `>=44px` touch targets; group multi-category buttons into clear labeled rows (never 10+ unlabeled buttons in one flat row).
- **Preserve Final Visual State:** Keep the completed SVG stage visible when Mission 3 finishes so the student can connect the final takeaway to the diagram (do not blank the stage on completion).
- **Decide Before Reveal:** each mission asks for a prediction, hides the result and the lab controls until it is locked in, then explains a wrong prediction and asks the student to correct it. The prompt never states the answer. Use the `microlabs/predict.tsx` pattern; the approved text is in `audit/lab-prediction-samples.md`.
- **Reachable:** every mission must be finishable using only the on-screen controls, and every takeaway must be true in every state a student can reach.
- **Core Parity:** Any Micro-Lab teaching platform mechanics (e.g., SPR input rules) must match the live behavior of `packages/core` and `packages/math-kernel` verbatim.

### Accessibility
- Send all math through the shared `RichText` and `TeX` components, which add the version that screen readers use. No two answer choices may sound the same when read aloud.
- Every custom picture has an `ariaLabel` that says what a sighted student can see: shapes, values, direction and open or closed points. It never states the answer or a step the student must work out, such as where two lines cross.
- Never use color alone to show right, wrong or selected.
- Long math must wrap or scroll in the shared box at 390px.

---

## 6. Mock Exam Blueprints, Adaptive Routing & Scoring (`assemble.ts`, `mocks.ts`, `scoring.ts`)

1. **Blueprint & Curve Fidelity:** Match official exam domain weights, item-type mix (e.g., SAT SPR vs. MC), scored vs. unscored item counts, and verified monotonic score curves.
2. **Explicit Per-Slot Band Quotas:** Adaptive Hard modules (`M2H`, `DIAG S2H`) and late-test ACT blocks (`Q36–45`) must enforce **explicit per-slot difficulty quotas** (guaranteeing Band 6 and Band 7 / Q40–45 items) rather than accepting the first generated item inside a wide `[5, 7]` window.
3. **Whole-Exam Deduplication:** Deduplicate prompt signatures across the **entire** assessment using a `Set<string>`, never adjacent-item (`prev`) comparison alone.
4. **No Strategy Items on Tests:** mocks, finals, module tests, placement and cumulative checks contain no strategy questions (`v2-handoff.md` decision 15).
5. **Figure Share & Stem Length:** match the figure share, stem length and step count by position in the course's fidelity spec (ACT: `07` §2, §4 and §8).
6. **Ratings Need Evidence:** record where each difficulty rating came from. An author's guess is provisional until checked against official positions, a tutor's review or student results.
7. **Exact Review:** save each served question so review always shows what the student saw.
8. **Strategy, Card & Watchout Alignment:** Treat `desmos-guides.ts`, `cards.ts`, `calc-cards.ts`, `test-day.ts`, and `watchouts.ts` as one audited set—zero contradictory rules across files.

---

## 7. Core vs. Cartridge Boundary Rule

When authoring a new course, **do not duplicate platform mechanics inside `courses/<slug>/`**:
- **Belongs in `packages/core` / `packages/math-kernel`:** Grading tolerance & format nudges, sign-normalizer helpers, on-screen math keypad, Desmos drawer & tab persistence, keyboard shortcuts, `timerOff` / hide-timer controls, `refresherId` UI button, mastery/FSRS rules, URL-synced tabs, and expired-exam recovery.
- **Belongs in `courses/<slug>/`:** Curriculum structure, `config.ts`, lessons, Micro-Labs, problem generators, domain SVG visuals, reference sheet content/diagrams, Desmos guides, strategy/formula cards, and mock exam blueprints/scoring.

---

## 8. Pre-Ship Verification Gate (Required Before Moving Out of `devOnly`)

A new cartridge (or major cartridge revision) is ready for `LIVE_COURSES` only after passing all seven checks. The automatic quality test covers only part of this list, on 5 seeds per skill. Section 4 of `07-cartridge-build-playbook.md` lists the tests that must be extended by hand, and its Section 9 is the scorecard to fill in. The four live courses are not exempt: they must reach the same bar as the fix plan proceeds.

1. **Build, Types, Tests & Bundle Budget:**
   - `npm run typecheck`, `npx vitest run`, and `npm run build` all pass cleanly (including `tests/build/budget.test.ts`).
2. **10-Seed Generator Stress Test (All Skills × 10 Seeds):**
   - `0` duplicate MC choices; `0` zero-step solutions; `0` `decimalNoRoundSpec` ambiguities.
   - `100%` of skills emit `>=2` graduated hints; `0` 1-step rule-only solutions lacking substituted arithmetic.
   - `100%` of MC distractors have non-empty `feedback` and `misconceptionTag`.
   - `0` raw double-signs (`+ -`, `- -`, `subtract -`, unparenthesized `-n^k`) or broken `\\$` escapes.
   - `100%` emission of `wordScaffold` / `fadedSteps` on every skill flagging `hasWordScaffold` / `hasFadedSteps`.
   - `100%` `allowedTools: []` on Drill. No word limit on drill stems.
3. **5-Seed Visual & Ceiling Rigor Audit:**
   - Every geometry, coordinate, trig, and data/stats skill emits verified SVG visuals with theme CSS variables, numeric axis ticks, and working `notToScale` labels.
   - Capstone / top-band skills generate genuine Band 6–7 / Q40–45 solving items (not meta-strategy MC).
4. **Full Assessment & Mock Simulation:**
   - `resolveTools` matches expected Desmos / Reference Sheet availability on **100%** of assessments (no accidental `"No calculator"`).
   - `0` whole-exam duplicate prompts across every Mock and Diagnostic; verified Band 6–7 slot distribution on adaptive Hard modules; strictly monotonic score curves.
5. **Lesson, Lab & Desmos Audit:**
   - `100%` valid Error Debuggers; `0` duplicate Quick Checks; `0` classroom jargon hits; `earlierSkills` filled in for every non-foundational skill.
   - Every `desmosGuides[]` and strategy-card expression verified copy-pasteable against the live Desmos testing build with consistent angle-mode guidance.
   - `0` lessons with math cut off at a 390px width; `0` lab missions that cannot be finished with the on-screen controls.
   - Core and AP courses: every unit has its written explanation, with a scoring guide, that cannot block a unit or change a score. Until the shared scoring pieces exist, print the questions and record this as open.
6. **Walk-Through by a Person or Agent in the Running App:**
   - Complete a unit as a student at 390px and on a computer: lesson, lab, practice, three misses in a row, a failed check, recovery, a pass and the test review. Then check the same student on the tutor's page. Record who did it and when.
7. **Human Fidelity Review (test prep only):**
   - A tutor compares generated questions with real ones without knowing which is which, following ACT spec `07` §8B. Official questions stay in the owner's private files and never enter the repo. Automated checks do not replace this step.
