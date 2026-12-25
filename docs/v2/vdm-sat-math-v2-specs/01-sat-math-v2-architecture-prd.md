# Vebert Does Math — Digital SAT Math v2 Architecture PRD & Practice Site Synthesis (`01-sat-math-v2-architecture-prd.md`)

**Version:** 2.0.5 (Platform Core v2 Native Cartridge Specification — Parallel Domain-Track Gating Locked)  
**Cartridge Path:** `courses/sat-math/` (`id: "sat-math"`, `subject: "test-prep"`, `syncPrefix: "SATM"`)  
**Platform Dependency:** `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.4) + `docs/v2/v2-handoff.md`  
**Exam Alignment:** College Board Digital SAT Math (Bluebook Adaptive 2025/2026 Specifications, Post-Aug 2025 CAS Ban, Bluebook Test 11 / 2026 Hard Module 2 Trends)  
**Scope:** 10 Units · 56 Canonical Sub-Skills · 22 Guided Micro-Labs · 18 Assessments (including 3 Full 66-Item Adaptive Mocks) · 64 Synced `WATCHOUT_LABELS`  
**Target Pacing:** Test-Date Study Plan (§8); 11-week default when no test date (55 Study Days = 53 unit days + 2 buffer days · 5 days/week · ~40 min/day · 35-min gentle stopping nudge)

---

## 1. Product Vision & Five v2 Pillars

1. **Desmos as a Scalpel, Not a Hammer (`U0.S4` core + teach-at-first-use in Units 1–9 + `U9.S4` capstone + `desmosGuides[]`):** Lazy-loaded resizable College Board Testing Desmos `<iframe>` (`https://www.desmos.com/testing/collegeboard/graphing`) with Practice-only `Tips & Tricks` playbook tab (strictly stripped in Exam mode) and offline scientific/stats fallback. Explicitly teaches both the **15 high-ROI Desmos hacks** AND **2026 Desmos-resistant algebra** (`U9.S4`, `U3.S7`, `U4.S8`) so students never bleed Module 1/2 time on calculator traps. Each hack stage is delivered as a ≤3-minute **Hack Card** (`03` §1A) inserted automatically the first time a student opens a skill that needs it, so the teach-at-first-use sequence survives parallel tracks, Test-Out and plan reordering.
2. **Explicit 5-Step Word-Problem Deconstruction (`U0.S5` + 16 `wordScaffold` & `fadedSteps` Skills):** Unified 5-step protocol (*1. Strip & Target First → 2. Tag Roles & Units → 3. Variable + Concrete Anchor → 4. Clause-by-Clause Translation → 5. Solve + Target/Unit Sanity Gate*) upgraded with v2 **Faded Worked Examples (`fadedSteps`)** on Reps 1–2.
3. **True Adaptive 2-Module Bluebook Simulation + Practice Site EAP Scoring:** Implements a 3-pool adaptive Exam State Machine (`M1` → dynamic route to `M2-Easier` or `M2-Harder` at scaled Math `510`) using the validated 7-band 3PL/EAP estimator from `Vebert_Practice_Site_v34.6.13`, paired with a toggleable floating Reference Sheet (`sat-ref-card`), live 35:00 countdowns, `lockOnAdvance: true`, **Blind-Reveal Completed Review**, Pacing Bottleneck Radar, and 1-tap Post-Test Error Audit (`c`/`a`/`r`/`t`).
4. **Cross-Course FSRS Knowledge Graph (`learning_concept_mastery`):** Maps all 56 skills to canonical `conceptId`s across two namespaces (shared `alg.*`/`stats.*`/`geo.*` + SAT-exclusive `sat.*`) so mastery from Algebra 1, Geometry, Algebra 2, and AP Stats transfers directly into SAT placement and FSRS scheduling.
5. **Authentic Bluebook SPR Grading (`SATGridVal`) + Mode-Driven No-Calc Drills:** Exact 5-char positive / 6-char negative entry validation (`710`-check property suite ported to Vitest), non-penalizing `needs_format` nudges, lazy-loaded MathLive only on structured symbolic items, and **mode-driven No-Calculator Drill Mode (`surface: "drill"`)** available on both desktop and mobile, plus an optional desktop/tablet **Desmos Sprint** (`surface: "sprint"`) for timed real-Desmos reps.

---

## 2. SAT Prep & Engineering Patterns Harvested from `Vebert_Practice_Site_v34.6.13`

1. **7-Band 3PL / EAP Adaptive Scoring Engine (`SAT_SCORING_AND_BLUEBOOK_IDS.md`):** Ported into `@vdm/math-kernel/sat-scoring.ts` for exact score parity across Learning and Practice sites. Uses provisional 7-band difficulties `[-1.85, -1.24, -0.63, -0.02, 0.59, 1.20, 1.81]`, discrimination `1.15`, guessing baseline `0.25` (4-choice MCQ) and `0.005` (SPR), centered normal prior (`SD = 1.65`), Module 1 → Module 2 routing at scaled Math `510`, and pooled ability mapped via `(mean = 505, SD = 115)` rounded to the nearest 10 with no artificial `580` ceiling.
2. **Blind-Reveal Completed-Session Review (`V34_6_7` & `V34_6_10`):** Completed practice sets and mock reviews show only the item status badge (`Correct` / `Incorrect` / `Unanswered`) while keeping the student's submitted value, answer key, choice highlights, and explanation hidden by default (and automatically re-hiding on `Previous`/`Next`).
3. **3-Bucket Skill Priority Engine & Balanced Set Composer (`qa_v34_6_2_recommendation_browser.py`, `qa_v34_6_3_history_browser.py`):** Merges `weak` (priority `130`), `retention` (priority `65`), and `untested` (priority `30`) ranking onto v2 FSRS `due_at`/`lapses` to drive Student Home "Next Highest-ROI Session" recommendations and Mentor 15-Min Agendas.
4. **Cross-Site Official Bluebook Score-Bar Context (`qa_v34_6_6_sat_report_save.py`, `qa_v34_5_staff_workflow.py`):** Because Learning v2 shares `vebert-practice-auth` D1 with the Practice Site, Mentor View surfaces logged official/Bluebook SAT score reports and clickable 1–7 domain bar diagnostics (`Algebra`, `Advanced Math`, `PSDA`, `Geometry & Trig`) next to course mastery.
5. **710-Check Bluebook SPR Property Suite (`qa_v32_4_27_sat_grid.mjs`):** Ported directly into `courses/sat-math/tests/sat-grid-val.test.ts`.
6. **Hardened SAT Browser QA Guardrails (`V34_6_12`, `V34_6_13`, `SAT_Table_Sweep_v32_3_Report.md`):**
   * Exclude `.katex svg` from generic diagram SVG sizing rules (`height: auto; max-width: 100%`) so radical glyphs never collapse on narrow screens.
   * Wrap all tables in local horizontal-scroll containers (`390px–425px` safe) and never apply flex layout to global `.row` selectors that collide with `<tr>`.
   * Enforce flat, zero-shadow question/navigation cards (reserving subtle elevation strictly for floating Desmos/Reference drawers and dialogs) and retain zero-D1 `GET /api/release-check` asset-hash verification.

---

## 3. Curriculum Upgrades (v1.2.3/v1.2.4 -> v2.0.4)

* **Reconcile 56-vs-58 Drift into a 56-Skill Cartridge:** Unit 0 becomes a 5-skill, 3-day orientation (`U0.S1`–`U0.S5`: pacing, SPR, backsolving, core Desmos H1–H4, 5-step word intro). The four former standalone Desmos skills are dissolved into **teach-at-first-use** lessons (each hack taught in the first skill that uses it; see `03` and `02` §3), and the 6 Desmos Traps + triage fold into the `U9.S4` capstone. Also adds **2 Band 6–7 Desmos-Resistant Skills**:
  * **`U3.S7`** — Rational Simplification, Polynomial Division, Holes & Lost Roots (ADV, L3–L4) + new Micro-Lab **`U3.M3`**.
  * **`U4.S8`** — Integer-Constraint Quadratics, Factor Counting & Structure Substitution (ADV, L3–L4).
* **Deepened Archetypes Inside Existing Skills:**
  * `U9.S4`: 6 Desmos Traps + 2-Second Pre-Typing Check (absorbed from former `U0.S8`), paired with Pacing Bottleneck Radar (>135s correct items).
  * `U1.S3`, `U5.S3`, `U5.S5`: Shifted $y$-intercept stories ("years after 2018") and non-consecutive $x$-step tables ($x = 2, 5, 11$).
  * `U7.S1`, `U7.S2`: Combined-dataset mean/median bounds and binned histogram median interval bounds.
  * `U8.S2`, `U8.S3`: Altitude-to-hypotenuse similarity, inscribed squares/equilateral triangles in circles, isosceles trapezoid special-right splits.
  * `U9.S3`: Right square pyramid slant-height surface area and composite 3D solids (cylinder + hemisphere, prism with cavity).
  * `U9.S4`: New Micro-Lab **`U9.M3`** Desmos-vs-By-Hand Pacing Stopwatch Lab.
* **Assessment Upgrades:** New **`MOD1A`** (Module 1 Accuracy & Desmos-Discipline Sprint, ≥90% target), new **`MOCK2`**, and true 66-item 3-pool adaptive assembly on `MOCK1`, `MOCK2`, and `FINAL`.
* **`WATCHOUT_LABELS` Expanded (56 live -> 64):** Adds 8 tags for 2026 traps (`rational_hole_hidden_desmos`, `divided_by_variable_lost_root`, `structure_sub_expanded_slow`, `non_consecutive_table_step`, `combined_dataset_median_bound`, `histogram_bin_median_trap`, `pyramid_height_vs_slant`, `desmos_time_sink_m1`).
* **v2.0.5 Pedagogy & Navigation Pass:** Hack Cards + 20-stage dependency map (`03` §1A); traps taught with their hacks; core/stretch tiers and early-access skills; target-score-aware plan with advisory gates on short runways; two-stage adaptive `DIAG`; Desmos Sprint; accommodation multipliers; Bluebook UI-fidelity contract; daily time budget; Student Home lane map (§5.C–D, §6, §8–§10).

---

## 4. v2 Cartridge File Architecture (`courses/sat-math/`)

```text
courses/sat-math/
├── config.ts               # Zod-validated CourseConfig: 10 units (prereqUnits[] DAG), 56 skills,
│                           # conceptId map, desmosGuides[], unitGating, 18 assessments, EAP params
├── engine.ts               # Thin dispatcher + SATGridVal + CB mirroring helpers (imports @vdm/math-kernel)
├── generators/             # Modular deterministic per-unit generators (u0.ts .. u9.ts)
├── visuals.ts              # SAT-specific declarative SVG components (sat-desmos-sim, sat-angle-tri,
│                           # sat-circle-geo, sat-solid-3d, sat-ref-card); reuses core coord/stats/ineq visuals
├── microlabs/              # Lazy-loaded per-unit Micro-Labs (u0.ts .. u9.ts; 22 labs, 0 KB parsed in Drill)
├── lessons/                # Lazy-loaded per-unit Full/Lean-tier lessons (u0.ts .. u9.ts using String.raw)
├── watchouts.ts            # 64 synced WATCHOUT_LABELS + 8 prerequisite refreshers
├── hacks.ts                # 15 Desmos Hack Cards / 20 stages: steps, keystrokes, guard rail, 2 check items, verifiedOn
└── tests/
    ├── sat-grid-val.test.ts     # Port of 710-check Bluebook SPR grader suite
    ├── sat-adaptive-eap.test.ts # 7-band 3PL/EAP routing & 200-800 bounds verification
    ├── sat-hacks.test.ts        # Hack stage map: every requiresHacks resolves, teach-before-require order, verifiedOn freshness
    ├── sat-readiness.test.ts    # readiness resolver (the plan is tested in tests/ui/study-plan.test.tsx)
    └── sat-cartridge.test.ts    # Zod schema, 100-seed fuzzing (study/drill/print), ascending MCQ invariant
```

---

## 5. Adaptive Module 1 -> Module 2 Routing & 7-Band EAP Scoring Contract

Implemented in `@vdm/math-kernel/sat-scoring.ts` and consumed by `packages/core/exam/`:

### A. 3-Pool Adaptive Exam Assembly (`MOCK1`, `MOCK2`, `FINAL`)
Every full mock generates **66 deterministic items** per form (`hashSeed(masterSeed + ":" + pool + ":" + i)`):
* **Module 1 (`M1` — 22 items, 35:00 live countdown, `lockOnAdvance: true`):** `8 ALG / 7 ADV / 4 PSDA / 3 GEO`; `16 MCQ / 6 SPR`; Bands 1–3 (`10`), Bands 4–5 (`8`), Bands 6–7 (`4`).
* **Module 2 — Harder (`M2H` — 22 items, 35:00):** `7 ALG / 8 ADV / 3 PSDA / 4 GEO` (pooled: `15/15/7/7`); `17 MCQ / 5 SPR` (pooled: `33/11`); Bands 3–4 (`4`), Band 5 (`6`), Bands 6–7 (`12`, including >= 4 Desmos-resistant structural items from `U3.S7`, `U4.S3`, `U4.S8`, `U7.S2`, `U9.S3`).
* **Module 2 — Easier (`M2E` — 22 items, 35:00):** `7 ALG / 8 ADV / 3 PSDA / 4 GEO`; `17 MCQ / 5 SPR`; Bands 1–2 (`8`), Bands 3–4 (`10`), Band 5 (`4`).

### B. 7-Band 3PL / EAP Ability Estimator & Routing Cut
* Provisional item difficulties $b_i \in \{-1.85, -1.24, -0.63, -0.02, 0.59, 1.20, 1.81\}$; discrimination $a = 1.15$; guessing $c_i = 0.25$ (MCQ) or $0.005$ (SPR); normal prior $\mathcal{N}(0, 1.65^2)$ integrated over an 81-point grid on $[-4.5, 4.5]$.
* On Module 1 submit: compute $S_{\text{M1}} = \text{round}_{10}(505 + 115\hat{\theta}_{\text{M1}})$. Route $S_{\text{M1}} \ge 510 \to \text{M2H}$, else $\text{M2E}$.
* On Module 2 submit: pooled $\hat{\theta}_{\text{total}}$ across all 44 displayed items maps to $\text{clamp}_{200,800}(\text{round}_{10}(505 + 115\hat{\theta}_{\text{total}}))$, forcing `800` on 44/44 via `M2H` and `200` on 0/44.

### C. Accommodations (v2.0.5)
Staff set `accommodations.timeMultiplier` per student (`1`, `1.5` or `2`). It scales every timed assessment (unit checks, `CI*`, `MOD1A`, `MOD2H`, mocks, `FINAL`, `DIAG`), the 35:00 module timers, Pacing Radar thresholds (75s / 135s), Drill and Sprint clocks, and the 35-minute stopping nudge. Scores and EAP routing are unaffected. Mock reports label the multiplier used.

### D. Bluebook Exam-UI Fidelity Contract (v2.0.5)
Mocks and `FINAL` mirror the real Bluebook controls so students rehearse the interface, not only the math:
* Free navigation **within** a module through a question navigator (answered / unanswered / flagged); no navigation across modules (`lockOnAdvance`).
* **Mark for Review** flag and an end-of-module **Review screen** listing unanswered and flagged items before submit.
* Optional **hide timer** toggle; Reference Sheet and Desmos toggles; answer elimination (`enableChoiceElimination`).
* Verify behavior against the current Bluebook app before each release and record it in the Desmos/Bluebook verification log (`04` §3).
* **Viewport:** below `features.exam.minViewportWidthPx: 768`, starting a mock shows a dismissible warning ("Bluebook is taken on a laptop or tablet; use a larger screen for mocks"). Study, Drill and unit checks are unaffected.

---

## 6. Locked Unit Gating Model: Parallel Domain-Track Gating (`prereqUnits[]` DAG)

Digital SAT Math uses **Parallel Domain-Track Gating** (permitted exclusively for `subject: "test-prep"` cartridges) so a bottleneck in one domain never blocks studying another ahead of a test date, while still preventing students from skipping prerequisites inside a domain:

* **Unlocked on Day 1 (5 Open Entry Units, `prereqUnits: []`):**
  * `U0` — Digital SAT Playbook, Desmos Hacks & Word-Problem Deconstruction
  * `U1` — Algebra Entry: Linear Core
  * `U3` — Advanced Math Entry: Expressions, Exponents & Polynomials
  * `U6` — PSDA Entry: Ratios, Rates & Percentages
  * `U8` — Geometry & Trig Entry: Angles, Triangles & Trig
* **Gated Within Genuine Prerequisite Tracks (5 Child Units):**
  * **Algebra Track:** `U1 -> U2` (`U2.prereqUnits = ["U1"]`)
  * **Advanced Math Track:** `U3 -> U4 -> U5` (`U4.prereqUnits = ["U3"]`, `U5.prereqUnits = ["U4"]`)
  * **PSDA Track:** `U6 -> U7` (`U7.prereqUnits = ["U6"]`)
  * **Geometry & Trig Track:** `U8 -> U9` (`U9.prereqUnits = ["U8"]`)
* **Evaluation Priority (`resolveUnitAccess()`, client-evaluated from the bootstrap payload; server records attempts only — see platform v2.0.4 §4):**
  1. Staff (`admin`/`tutor`) see all 10 units unlocked.
  2. Manual `learning_unit_overrides` (`'unlocked'` / `'locked'`, where `'locked'` also disables Test-Out) wins first.
  3. Zero-prereq entry units (`U0`, `U1`, `U3`, `U6`, `U8`) open by default.
  4. Gated child units (`U2`, `U4`, `U5`, `U7`, `U9`) unlock automatically when every prerequisite unit is satisfied via: (a) `>= 80%` on Form A check, or (b) Stage 3 `Verified Mastered` on `>= 80%` of that unit's shared `conceptId`s. The `>= 80%` is computed on **core base items only**: `+3` spiral-tail items and `stretch`-tier items are scored and reported but never count toward the gate. `DIAG` can also open a unit by area for students who reach its harder half (`03` §4, 2026-12-24), but that never counts as passing a unit.
  5. Failing a unit check (`< 80%`) triggers a mandatory **Recovery Checklist** (2 unassisted reps per missed skill) before unlocking a fresh parallel deterministic retake seed (`A-2`, `A-3`).
  6. Any locked child unit without a staff `'locked'` override offers one **90% Test-Out** (1 attempt, tutor-resettable). Passing unlocks the unit immediately and marks its skills Stage 2 Proficient, with a cold check per skill in the next 3 Daily Warm-Ups; misses go to review and the unit is never relocked.
  7. After the second failed retake of the same unit check, an automatic `gate_stuck` Pin alerts the tutor in Mentor View.
  8. Post-unlock spiral re-checks (Warm-Ups, Blind Mixed Review, Spiral Tails, `CI1`/`CI2`) drop missed skills to Stage 1 for review without relocking.
9. **Early-access skills (v2.0.5; not built, `v2-handoff.md` decision 24):** Easy, Module-1-priority skills (`U5.S1`, `U5.S3`, `U7.S1`, `U7.S2`, `U7.S3`, `U7.S5`) open before their unit gate (`03` §1A). Lessons, practice and FSRS count immediately; the unit check and unit unlock still follow the unit DAG.
10. **Stretch tier & skill gate (v2.0.5):** `U3.S7`, `U4.S8`, `U9.S4` are `stretch`. They never block a unit gate. `U9.S4` additionally opens only when `U2`, `U5` and `U7` are satisfied (it draws on every track); while locked, its `U9` check items are replaced by spiral items from unlocked skills.
11. **Test-Out never marks Hack stages seen (v2.0.5):** A student who tests out of a unit still receives any Hack Card they have not completed (or passed cold) when a later skill requires it (`03` §1A).
12. **Advisory gates on short runways (v2.0.5; not built, `v2-handoff.md` decision 24):** When weeks to the test date fall below `unitGating.advisoryBelowWeeks: 6`, an unmet 80% gate becomes advisory: the next unit stays open with a visible warning, recovery reps are recommended rather than mandatory, and the `gate_stuck` pin still fires. Staff `'locked'` overrides still win.

---

## 7. Official 4 Readiness Domains & Placement Rubric

| Domain | Official SAT Domain Label | Cartridge Units | Final Items | % of Final | Official Target | Core? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ALG** | Algebra | U1, U2 (+ U0.S4/U0.S5) | 15 | 34.1% | ~35% | Yes |
| **ADV** | Advanced Math | U3, U4, U5 | 15 | 34.1% | ~35% | Yes |
| **PSDA** | Problem-Solving & Data Analysis | U6, U7 | 7 | 15.9% | ~15% | Yes |
| **GEO** | Geometry & Trigonometry | U8, U9 | 7 | 15.9% | ~15% | No |

* **Target score (v2.0.5):** The student (or tutor) sets `targetScore` (default `700`, range 400–800, step 10). `placementRubric` becomes relative to it: `readyScaledScore = targetScore`, `conditionalScaledScore = targetScore - 80` (620 at the default), label `"{target}+ Digital SAT Math Ready"`, `readyCoreDomainPct: 0.80` (secondary per-domain accuracy check).
* **Readiness Source (Official First; not built, `v2-handoff.md` decision 24):** Readiness uses the student's latest **official Bluebook practice test score** logged on the Practice Site (shared `vebert-practice-auth` D1, read-only; within `officialScoreMaxAgeDays: 60`). If none exists, a **self-reported** official score entered in-course (score plus optional 1–7 domain bars) is used, so readiness never depends on the Practice Site alone; only when neither exists does it fall back to the latest EAP mock score (`MOCK1`/`MOCK2`/`FINAL`), always labeled **"Estimate"**. The EAP scorer drives Module 2 routing and practice estimates; it does not need to be perfectly calibrated.

---

## 8. Test-Date Study Plan (Backward Planning)

> **Built differently (2026-12-24):** `docs/v2/audit/study-plan-plan.md` holds the rules as built and wins over this section. **Not built:** the 3-week checkpoint score entry (7), the "What changed and why" list (5), error-type feedback (8), Hack Cards in the plan (3), advisory gates (4) and the no-date sequence (6). See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.

SAT students arrive with a deadline and uneven gaps, so the course plans backward from the test date instead of assuming a fixed sequence:

1. **Diagnostic First:** `DIAG` (28 items, two-stage adaptive) runs before any plan exists (`testDatePlan.requireDiagnosticFirst`). Its domain clusters seed plan priority and *provisional* FSRS state. For a student who reaches the harder half, each strong area opens its next units (`03` §4, 2026-12-24); the student still has to pass them. When nothing opens, the result mentions Test-Out.
2. **Weeks Available:** The student (or tutor) enters a test date. `buildTestDatePlan()` counts study days to the date at `pacing.daysPerWeek`, reserving `bufferDaysBeforeTest: 3` for a final mock and light review.
3. **Highest-Return First, Target-Aware:** Skills are ordered by the Practice Site's 3-bucket priority (weak `130`, retention `65`, untested `30`) weighted by official domain share (ALG/ADV ~35% each, PSDA/GEO ~15% each), always respecting the `prereqUnits[]` DAG, unit gates, early-access overrides, skill gates and **Hack dependencies** (a Hack Card is scheduled, `<= 3` min, before the first skill that requires an unseen stage). `stretch` skills are included only when `targetScore >= 650` (`stretchTargetThreshold`) or after all core skills are done. Scheduling is by **minutes** (`pacing.timeBudgetMin`, §9), not by whole days.
4. **Short Runways:** If the runway is shorter than the full course, the plan drops the lowest-return untested skills first and shows the cut list with reasons to the **student** (Home plan card) and the tutor (Mentor View). Below `unitGating.advisoryBelowWeeks` gates become advisory (§6.12) and Micro-Labs become optional (`labsOptionalBelowWeeks`). Under `minWeeks: 2`, the plan becomes high-return review plus mocks only.
5. **Weekly Replan:** The plan regenerates weekly from FSRS state, unit checks, mock results, error-type tallies and any newly logged official Bluebook score, and shows a **"What changed and why"** diff (skills moved, added, cut) before the new week starts.
6. **No Test Date:** Falls back to the `pacing.defaultWeeks: 11` sequence.
7. **Checkpoints:** Every `checkpointEveryWeeks: 3` weeks the plan schedules a checkpoint: `MOCK1`/`MOCK2`, or an official Bluebook practice test whose score the student logs (self-report or Practice Site), so readiness is measured against real conditions rather than only unit checks.
8. **Error-Type Feedback:** The Post-Test Error Audit tags (`c` concept gap, `a` arithmetic/careless, `r` reading/translation, `t` time/pacing) feed the plan: `c` raises the skill's weak priority; `r` queues 5-Step `wordScaffold` reps on that skill; `a` adds a slow-check habit rep and retention weight; `t` queues Desmos Sprint reps, `MOD1A`, and Pacing Radar review.

---

## 9. Daily Session Time Budget (v2.0.5)

> **Not built (2026-12-24):** the plan goes by week, not by day, and there is no 35-minute reminder to stop. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.

`pacing.dailyTargetMinutes: 40`. The plan fills each day by minutes:

| Component | Minutes |
| :--- | :--- |
| Daily Warm-Up (5-Q FSRS) | 5 |
| Lesson — Full tier (24 skills) | 10–12 |
| Lesson — Lean tier (32 skills) | 5–6 |
| Hack Card (only when inserted) | <= 3 |
| Micro-Lab (3 missions; optional on short runways) | 6–8 |
| Practice Reps | 12–15 |
| Unit check day | 5 warm-up + 22–24 check + review |

A Full-tier day is about 5 + 12 + 15 + 8 = 40; a Lean-tier day leaves room to start the next Lean lesson. `estimatedDays` per unit is therefore an average; the plan may pair two Lean skills in one day or split a Full skill across two.

## 10. Navigation & Student Home (v2.0.5)

> **Not built (2026-12-24):** this Student Home. Today's Session and the Study Plan card do its job. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.

* **One call to action:** Home opens on a single **Today** card (the next session from the plan, with minutes, "Why this?" and a Start button).
* **Domain lane map:** Below it, a five-lane map (`META`, `ALG`, `ADV`, `PSDA`, `GEO`) shows each unit as a node (locked, open, test-out available, early-access skills badged, mastered) with the prerequisite arrows. Lanes collapse to an accordion on phones.
* **Countdown & gap:** Days to the test, `targetScore`, latest official/estimated score and per-domain gap.
* **Plan transparency:** The plan card lists skills cut or deferred (stretch, short runway) and the latest replan diff.
* **Contextual Desmos help:** Inside any item, the Tips & Tricks drawer opens on the hack chip for the current skill (`04` §1).
