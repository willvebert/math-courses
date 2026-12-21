# Enhanced ACT Math v2: Phase C handoff (lessons, labs, formula deck)

**State at handoff:** commit `9e4e6c4` on `v2-refactor`, plus this note. Unit 0 is done and is the template: 4 lessons, 3 labs, the 12 calculator cards. **Left: 42 lessons (U1–U8), 18 labs, the formula deck.** Everything else in the ACT cartridge (generators, plan, diagnostic, mocks, integration) is built and tested; do not change it to fit content. If content and code disagree, tell the owner.

Read first: `05-act-math-widgets-microlabs-and-lessons-v2.md` (tiers, coverage rules, lab specs), then `03-act-math-curriculum-blueprint-v2.md` (per-skill archetypes and traps), `04-…` §5 (calculator moves), `07-…` (copy and fidelity rules). Template files: `courses/act-math/lessons/u0.ts`, `courses/act-math/microlabs/u0.tsx`.

## 1. Rules that bind every piece of content

- **No official or commercial ACT text, ever.** Write original problems in the same structure. Do not paste or paraphrase closely from any practice test. Worked examples are your own numbers and stories.
- **Independent-study voice.** No `remediation`, `teacher mode`, `class readiness`, `classroom`, `homework`, `your teacher` (a test fails on these).
- **Traps and distractors use the existing watch-out tags** (`courses/act-math/watchouts.ts`, 74 tags). Do not invent tags. Each skill's tags are in its `traps` field in `curriculum.ts` and in `03`.
- **Numbers must be checked.** Every worked example must be arithmetically correct. Use `npx vitest` plus a hand check; the generators for the skill (`courses/act-math/generators/uN.ts`) are a good source for realistic archetypes, and `verify()` there shows the correct recomputation.
- **Calculator moves are taught where first needed.** A `verified` move (C7, C9, C11, C12) states the 2026-12-20 check in its card; a `verify` move must say "check on practice test". The status lives in `calc-cards.ts`, not in lesson prose.

## 2. Lessons: how to write one

Add one file per unit: `courses/act-math/lessons/u1.ts` … `u8.ts`, each exporting `U<n>_LESSONS: Record<string, Lesson>` built with `lesson({...})` from `./kit.ts` (see `u0.ts`). Use `String.raw` for LaTeX.

The platform has **one** lesson shape for both tiers, so Full and Lean both need all of: `why` (≥ 35 words), `intuition` (≥ 55 words), `rule`, 3–5 `steps`, ≥ 2 `ex` (worked examples), ≥ 1 `traps`, and a `dbg` (error debugger) with exactly one correct reason and a numeric `counter`. Tiers differ in depth only: Full is 8–12 minutes with an example per archetype in `03` and at least 2 traps; Lean is about 6 minutes with fewer steps.

Fields per skill (copy from the table in section 5):
- **Lab or contrast card.** Skills with a lab: nothing to add in the lesson (`microLabId` is set from config). Skills marked `contrast` must pass `contrast: [title, leftTitle, leftLatex, leftSummary, rightTitle, rightLatex, rightSummary]`: two near-identical problems whose answers differ for a reason the student must name. Never both missing.
- **Word-scaffold skills** (`scaffold` column): the kit adds the `word-scaffold` widget automatically. U0.S3 shows the Ask · Pull · Build · Check routine; later scaffold lessons should reuse that routine in their worked examples.
- **Debugger.** `lines` are LaTeX unless they start with `~` (prose). `err` is the 0-based index of the first wrong line. The first entry of `reasons` is the correct one (the kit rotates it). The `counter` must contain a digit and show a case where the wrong line gives a wrong value.
- **Calculator cards.** The kit embeds a card for each move listed in the skill's `calcMoves`. **Open decision:** `curriculum.ts` lists a move on every skill that uses it (for example C4 appears on U2.S2, U3.S2, U3.S3, U3.S4, U4.S3 and U4.S5), but the spec says a move is taught once and later lessons refer to it in one line. Recommended small change in `lessons/kit.ts`: embed the full card only in the first lesson that lists the move, and add a one-line reference step elsewhere. Update `tests/act/act-lessons.test.ts` ("embeds the calculator card…") to match.
- `refresherId` stays `null`. The platform has no refresher registry yet. For Foundation-linked skills (`foundation: true` in `curriculum.ts`: 10 skills) put the refresher bullets (≥ 3) in the lesson's `steps` or `widgets`, and flag them for a later registry.
- `prereqs`: the skill's prerequisite ids from `curriculum.ts`.

KaTeX is strict: no unsupported commands, no doubled backslashes in prose, `$...$` only for math. The lessons test renders every fragment.

## 3. Micro-labs: how to build one

One file per unit: `courses/act-math/microlabs/u1.tsx` …, exporting `U<n>_LABS: DefinedLab[]`. Use `defineLab` and the controls in `./kit.tsx` (`Btn`, `Slider`, `NumField`, `Try`, `Txt`, `TONE`, `fmt`). Copy the structure of `microlabs/u0.tsx`, including the `three()` helper for the mission list.

Requirements (a UI test enforces most of them):
- Exactly **3 missions**. Each starts unsolved (`done(init)` is false) and has a `solve` patch that makes `done` true.
- **Click-first.** Real `<button>`, range or number inputs; no dragging, no `draggable`. Every control has an accessible name. Keyboard works by default.
- **Color is never the only signal.** Pair color with a glyph or text (U0.M3 uses an A/P/B/C letter in each circle).
- **Colors via CSS tokens only** (`var(--svg-axis)`, `TONE.primary`, …). A test fails on any hex or `rgb(` value.
- A **text alternative** in the takeaway strip for anything shown only graphically, and no `NaN`, `undefined` or `Infinity` in the output.
- A closed "Try Your Own Numbers" drawer (`custom: <Try …/>`) whose result never prints `NaN`.
- Works at 360 px width (the stage is an SVG; keep text ≥ 11 px and rows short).
- Success conditions are in `05` §5 (for example "predict the attempt count before reveal on 3 scenarios"). Implement those, not a variation.
- Compute from the real code where it exists (the attempt-plan lab calls `attemptPlan` and `rawForScale`). Never hard-code a number the engine can produce. Import from `../scoring.ts`-style light modules, **not** from `generators/` or `mocks.ts`, so lab chunks stay small.
- Drawing helpers for planes and curves are not in the ACT lab kit (the SAT kit has `plane`, `Curve`, `Dot`). Either copy the small ones you need into `microlabs/kit.tsx` or write the SVG inline. Do not import from `courses/sat-math/`.

## 4. Wire each unit in

In `courses/act-math/index.ts` add the unit to both chunk maps:

```ts
U1: () => import("./microlabs/u1.tsx").then((m) => m.U1_LABS),   // LAB_CHUNKS
U1: () => import("./lessons/u1.ts").then((m) => m.U1_LESSONS),   // LESSON_CHUNKS
```

Then extend the tests:
- `tests/act/act-lessons.test.ts`: the `U0 covers all four skills` test is per unit; add the same style of check for the new unit, and update the debugger list if needed (it is already the spec's 22-skill list).
- `tests/ui/act-microlabs.test.tsx`: add the new lab ids to `AUTHORED`, add a walk-through test for at least one lab per unit (see the `U0.M1` and `U0.M2` walks), and keep the final count at 21 when all units are done.
- Tests that import `courses/act-math/index.ts` must live under `tests/ui/` (that folder is type-checked with JSX). Anything under `tests/act/` must not import the entry point or a `.tsx` file; build the module from `config`, `engine`, `scorer` as `tests/act/act-integration.test.ts` does.

## 5. Skills left (from `curriculum.ts`)

`Lab/contrast` shows the lab id or `contrast` (needs a contrast card). `Moves` are the calculator moves the curriculum lists for the skill.

| Skill | Tier | Lab / contrast | Word scaffold | Moves |
| :--- | :--- | :--- | :--- | :--- |
| U1.S1 | Full | contrast | | |
| U1.S2 | Full | U1.M1 | | C9 |
| U1.S3 | Full | contrast | | |
| U1.S4 | Full | contrast | yes | |
| U1.S5 | Lean | U1.M2 | yes | |
| U1.S6 | Full | U1.M3 | yes | |
| U1.S7 | Lean | contrast | | |
| U2.S1 | Full | U2.M1 | | C3 |
| U2.S2 | Lean | contrast | | C4 |
| U2.S3 | Lean | contrast | yes | |
| U2.S4 | Full | U2.M2 | yes | C5 |
| U2.S5 | Lean | contrast | | C7 |
| U3.S1 | Full | contrast | | |
| U3.S2 | Full | contrast | | C4 |
| U3.S3 | Lean | U3.M1 | | C4 |
| U3.S4 | Lean | U3.M2 | | C4 |
| U3.S5 | Lean | contrast | | |
| U3.S6 | Lean | contrast | | |
| U3.S7 | Full | U3.M3 | | |
| U4.S1 | Lean | contrast | | C6 |
| U4.S2 | Lean | U4.M1 | | C6 |
| U4.S3 | Full | contrast | | C4 |
| U4.S4 | Full | U4.M2 | yes | C7 |
| U4.S5 | Lean | contrast | | C4 |
| U4.S6 | Lean | contrast | | |
| U5.S1 | Lean | U5.M1 | | |
| U5.S2 | Full | U5.M2 | | |
| U5.S3 | Full | U5.M3 | | C10 |
| U5.S4 | Lean | contrast | | |
| U5.S5 | Full | contrast | yes | |
| U5.S6 | Full | contrast | | C11 |
| U6.S1 | Lean | contrast | | |
| U6.S2 | Lean | contrast | | C10 |
| U6.S3 | Lean | U6.M1 | | C10 |
| U6.S4 | Lean | contrast | | |
| U7.S1 | Full | U7.M1 | | C8 |
| U7.S2 | Full | U7.M2 | | C12 |
| U7.S3 | Lean | contrast | | |
| U7.S4 | Full | U7.M3 | | |
| U7.S5 | Lean | contrast | | C9 |
| U8.S1 | Full | contrast | yes | |
| U8.S2 | Full | U8.M1 | | |

Labs to build (id, title, skill): U1.M1 Must-Be-True Counterexample Lab (U1.S2) · U1.M2 Percent Chain Bars (U1.S5) · U1.M3 Unit-Conversion Chain Builder (U1.S6) · U2.M1 Split-Graph Solver (U2.S1) · U2.M2 System Solution-Count Explorer (U2.S4) · U3.M1 Quadratic Forms Linker (U3.S3) · U3.M2 Zeros & Multiplicity Graph (U3.S4) · U3.M3 Powers-of-i Cycle Wheel (U3.S7) · U4.M1 Composition & Inverse Machine (U4.S2) · U4.M2 Exponential Factor Slider (U4.S4) · U5.M1 Angle-Chase Board (U5.S1) · U5.M2 Scale-Factor k, k², k³ Lab (U5.S2) · U5.M3 Right-Triangle Side Labeler (U5.S3) · U6.M1 Unit Circle & Trig Graph Linker (U6.S3) · U7.M1 Normal Curve & Empirical Rule (U7.S1) · U7.M2 Residual & Correlation Lab (U7.S2) · U7.M3 Two-Way Table Conditional Lab (U7.S4) · U8.M1 Pace Radar Review (U8.S2). Full mission specs are in `05` §5.

`curriculum.ts` is the source of truth for tier, lab and scaffold flags; a test compares lesson and lab links to it.

**U8.M1 (Pace Radar Review)** reads a finished mock's per-item time. Use `paceSummary` from `courses/act-math/attempt-plan.ts` for the bands and `budgetSeconds` for budgets. With no real attempt data in a lab, drive it with a fixed, clearly labelled sample mock.

**U7.S2 (C12 regression)** and **U8.S2** reference calculator behavior that is already verified (see the cards). Do not add keystrokes that are not on a card.

## 6. Formula flashcard deck (spec 05 §2)

The platform has a `features.formulaDeck` flag in the ACT config but **no flashcard runtime yet**, so this part is data plus tests; the UI is a later platform task.

Create `courses/act-math/formula-deck.ts`: one entry per formula in the spec's core list (slope, point-slope, slope-intercept, midpoint, distance, quadratic formula, discriminant, Vieta sums, vertex form and vertex, difference of squares, perfect-square trinomial, exponent laws, percent change, simple and compound growth, arithmetic and geometric term and sum, mean, expected value, combinations and permutations, conditional probability, Pythagorean theorem and triples, special right triangles, SOHCAHTOA, law of sines and cosines, areas of triangle, trapezoid, circle and sector, arc length, circumference, volumes of prism, cylinder, cone, sphere and pyramid). Each formula has a **recall card** (name to formula) and an **apply card** (a small numeric use with a checked answer), `unlockedBySkill` (the skill that first needs it), and LaTeX that parses in KaTeX. The apply card's answer must be computed by code in the test, not trusted. Add `tests/act/act-formula-deck.test.ts`: every card parses, every `unlockedBySkill` exists, every apply answer recomputes, ids are unique, and the formula list is complete against the spec.

## 7. Order and gate

Suggested order: U1 → U2 → U3 → U4 → U5 → U6 → U7 → U8 → formula deck. After each unit run:

```bash
npm run typecheck
npx vitest run
node core/test-core.js --all
```

All three must pass before the next unit. Also open the unit in the dev app (`preview` config `v2-app-ui-only`, then `/c/act-math/study`) and look at one lesson and one lab per unit at desktop and 360 px width.

**Phase C gate (spec 06 §9):** required parts present for every lesson; 25 contrast cards populated (the 24 `contrast` rows above plus U0.S4, which already has one; assert 25 contrast cards and 21 labs in total); calculator move first-taught rule holds; `verify` moves carry the "check on practice test" text.

## 8. Known gaps (not Phase C, do not fix here)

- Timer-off and the exam Hide-timer toggle ignore `features.exam.hideTimerToggle`.
- The Mentor View has no ACT panels, and the attempt-plan record, ladder stage and calculator preference are not stored in `SyncStateV2` yet.
- `prereqUnits` in `curriculum.ts` is still the placeholder map (marked `REPLACE`).
- The blind side-by-side human review (`07` §8B) and the private near-copy blocklist are owner tasks.
