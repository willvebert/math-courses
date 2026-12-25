# Digital SAT Math v2 Engine Contract, `config.ts` & Build Handoff (`06-sat-math-v2-engine-config-and-build-handoff.md`)

> **Not built (2026-12-24):** the "What changed and why" list, official-score entry and readiness results, Desmos Sprint, Hack Cards added before a skill or to the plan, the 35-minute reminder, advisory gates, early access and the Student Home. Text and settings for them below are design only. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.

**Cartridge:** `courses/sat-math/` (`config.ts`, `engine.ts`, `generators/u0.ts..u9.ts`, `visuals.ts`, `microlabs/u0.ts..u9.ts`, `lessons/u0.ts..u9.ts`, `watchouts.ts`, `tests/`)  
**Version:** SAT v2.0.5 · **Platform Core:** v2.0.4 — see `docs/v2/` (`@vdm/contracts`, `@vdm/math-kernel`, `packages/core/`, Vite + Preact + Zod + Vitest)

---

## 1. Authoritative `courses/sat-math/config.ts` Contract (Zod-Validated)

```ts
import type { CourseConfig } from "@vdm/contracts";

export const satMathConfig: CourseConfig = {
  id: "sat-math",
  subject: "test-prep",
  category: "Test Prep",
  syncPrefix: "SATM",
  syncVersion: 2,
  title: "Digital SAT Math",
  shortTitle: "SAT Math",
  subtitle: "Bluebook Desmos hacks, 5-step word-problem deconstruction, SPR rules & adaptive CB-style practice",
  themeAccent: "#1d4ed8",

  lessonTemplate: "procedural",
  lessonLabels: {
    steps: "Algebra & Desmos Hack Playbook",
    traps: "SAT Distractor Traps"
  },
  defaultAngleMode: "deg",

  pacing: {
    defaultWeeks: 11, // 53 unit days + 2 buffer days; replaced by the Test-Date Study Plan when a test date is set
    daysPerWeek: 5,
    dailyTargetMinutes: 40,
    stoppingNudgeMinutes: 35,
    defaultWeeklyGoal: "Complete 1 unit, drill Desmos hacks & run daily 5-min no-calc sprints",
    timeBudgetMin: { warmUp: 5, lessonFull: 12, lessonLean: 6, hackCard: 3, microLab: 8, practiceReps: 15 }
  },

  // v2.0.5: student/tutor-set goal; drives readiness labels, stretch inclusion and plan ordering
  targetScore: { default: 700, min: 400, max: 800, step: 10, stretchThreshold: 650 },

  // v2.0.5: staff-set per student; scales every timed assessment, Pacing Radar, Drill/Sprint clocks
  accommodations: { timeMultipliers: [1, 1.5, 2], setBy: "staff" },

  testDatePlan: {
    enabled: true,
    requireDiagnosticFirst: true,   // DIAG runs before the plan is built
    minWeeks: 2,                    // below this, plan = triage-only high-ROI review + mocks
    replanEvery: "week",            // regenerate from FSRS state, unit checks & mock results
    bufferDaysBeforeTest: 3,        // final days reserved for a mock + light review
    stretchTargetThreshold: 650,    // stretch skills included only at/above this targetScore (or after core is done)
    labsOptionalBelowWeeks: 6,      // Micro-Labs become optional on short runways
    checkpointEveryWeeks: 3,        // MOCK1/MOCK2 or a logged official Bluebook test
    studentVisibleCuts: true,       // cut/deferred skills shown to the student, not only the tutor
    replanDiff: true                // "What changed and why" before each weekly replan
  },

  unitGating: {
    defaultPassPct: 0.80,
    challengePassPct: 0.90,
    challengeMaxAttempts: 1,
    recoveryRepsPerMissedSkill: 2,
    testOutColdCheckSessions: 3,
    tutorAlertAfterFailedRetakes: 2,
    diagnosticTestOutSuggestPct: 0.80,   // superseded 2026-12-24: DIAG opens units through diagnostic.placement at 80%
    diagnosticMinClusterItems: 3,
    conceptGraphUnlockPct: 0.80,
    gatePctBasis: "core-base-items",     // spiral-tail and stretch items never count toward the gate
    advisoryBelowWeeks: 6                // below this runway, unmet gates become advisory
  },

  features: {
    diagnostic: { enabled: true, mode: "placement", adaptive: true, stages: 2, seedsMastery: "provisional", unlocksUnits: true /* by area, see `03` §4 */ },
    fsrs: {
      enabled: true,
      warmUpCount: 5,
      practiceInterleaveEvery: 4,
      blindBadge: true,
      unitTestSpiralCount: 3,
      printSheetSpiralRatio: 0.25,
      includeUnit0InSpiral: true
    },
    enableWordScaffolder: true,
    enableFadedSteps: true,
    enableStrategyDrills: true,
    enableLiveStepChecker: true,
    enableRefresherLinks: true,
    enableChoiceElimination: true,
    enableBlindRevealReview: true,
    enablePostTestErrorAudit: true,
    defaultTools: ["graphing-calc", "reference-sheet"],
    allowToolsInPractice: true,
    desmosUrl: "https://www.desmos.com/testing/collegeboard/graphing",
    desmosGuidesEnabledInPracticeOnly: true,
    prereqCards: { enabled: true, maxMinutes: 3, checkItems: 2, seenConceptPrefix: "sat.hack." },
    desmosSprint: { enabled: true, surface: "sprint", minViewportWidthPx: 768, tipsHidden: true },
    exam: { minViewportWidthPx: 768, questionNavigator: true, markForReview: true, reviewScreen: true, hideTimerToggle: true }
  },

  // Parallel Domain-Track Gating (permitted only because subject === "test-prep")
  units: [
    { id: "U0", number: 0, track: "META", prereqUnits: [], title: "Digital SAT Playbook, Core Desmos & 5-Step Word-Problem Intro", estimatedDays: 3, defaultWatchOuts: ["sat_spr_fill_box", "desmos_non_x_slider_trap", "word_rate_vs_fixed_swap"] },
    { id: "U1", number: 1, track: "ALG",  prereqUnits: [], title: "Linear Equations, Functions, Inequalities & Absolute Value", estimatedDays: 7, defaultWatchOuts: ["wrong_target_quantity", "desmos_tilde_x_not_x1", "axis_scale_counting_trap"] },
    { id: "U2", number: 2, track: "ALG",  prereqUnits: ["U1"], title: "Systems of Linear Equations & Parameter Traps", estimatedDays: 5, defaultWatchOuts: ["system_ratio_order_flip", "wrong_coordinate_reported"] },
    { id: "U3", number: 3, track: "ADV",  prereqUnits: [], title: "Equivalent Expressions, Exponents, Radicals, Polynomials & Rationals", estimatedDays: 7, defaultWatchOuts: ["extraneous_root_unchecked", "rational_hole_hidden_desmos"] },
    { id: "U4", number: 4, track: "ADV",  prereqUnits: ["U3"], title: "Quadratics, Parabolas, Discriminants, Structure & Nonlinear Systems", estimatedDays: 8, defaultWatchOuts: ["vieta_missing_negative", "discriminant_sign_or_4a_drop", "structure_sub_expanded_slow"] },
    { id: "U5", number: 5, track: "ADV",  prereqUnits: ["U4"], title: "Functions, Transformations & Exponential Models", estimatedDays: 5, defaultWatchOuts: ["exp_period_mult_vs_div", "exp_shifted_yintercept_trap"] },
    { id: "U6", number: 6, track: "PSDA", prereqUnits: [], title: "Ratios, Rates, Unit Conversions & Percentages", estimatedDays: 4, defaultWatchOuts: ["reverse_percent_multiply_trap", "successive_percent_add_trap"] },
    { id: "U7", number: 7, track: "PSDA", prereqUnits: ["U6"], title: "Data Distributions, Desmos Stats, Probability & Inference", estimatedDays: 5, defaultWatchOuts: ["cond_prob_wrong_denom", "combined_dataset_median_bound", "histogram_bin_median_trap"] },
    { id: "U8", number: 8, track: "GEO",  prereqUnits: [], title: "Lines, Angles, Triangles & Trigonometry", estimatedDays: 5, defaultWatchOuts: ["scale_area_forgot_square", "desmos_deg_rad_mismatch"] },
    { id: "U9", number: 9, track: "GEO",  prereqUnits: ["U8"], title: "Circles, Area, Volume & Hard Module 2 Synthesis", estimatedDays: 4, defaultWatchOuts: ["circle_radius_not_squared", "pyramid_height_vs_slant", "desmos_time_sink_m1"] }
  ],

  skillOrder: [
    "U0.S1","U0.S2","U0.S3","U0.S4","U0.S5",
    "U1.S1","U1.S2","U1.S3","U1.S4","U1.S5","U1.S6",
    "U2.S1","U2.S2","U2.S3","U2.S4","U2.S5",
    "U3.S1","U3.S2","U3.S3","U3.S4","U3.S5","U3.S6","U3.S7",
    "U4.S1","U4.S2","U4.S3","U4.S4","U4.S5","U4.S6","U4.S7","U4.S8",
    "U5.S1","U5.S2","U5.S3","U5.S4","U5.S5","U5.S6",
    "U6.S1","U6.S2","U6.S3","U6.S4","U6.S5",
    "U7.S1","U7.S2","U7.S3","U7.S4","U7.S5",
    "U8.S1","U8.S2","U8.S3","U8.S4","U8.S5",
    "U9.S1","U9.S2","U9.S3","U9.S4"
  ],

  // skills: { ... } — populate all 56 entries from 03-sat-math-curriculum-blueprint-v2.md
  // v2.0.5 per-skill metadata from 03 §1A: tier, earlyAccess, skillGate, teachesHacks[], requiresHacks[]
  // (build-time shorthand merged into skills[id] before Zod parse; platform names: teachesCards[]/requiresCards[], see docs/v2/04 §4.J–K)
  skillOverrides: {
    "U3.S7": { tier: "stretch" },
    "U4.S8": { tier: "stretch" },
    "U9.S4": { tier: "stretch", skillGate: { requiresUnits: ["U2", "U5", "U7"] }, requiresHacks: "all" },
    "U5.S1": { earlyAccess: { prereqUnits: ["U1"] } },
    "U5.S3": { earlyAccess: { prereqUnits: ["U1"] } },
    "U7.S1": { earlyAccess: { prereqUnits: [] } },
    "U7.S2": { earlyAccess: { prereqUnits: [] } },
    "U7.S3": { earlyAccess: { prereqUnits: [] } },
    "U7.S5": { earlyAccess: { prereqUnits: [] } }
    // all other skills default to tier "core"; teachesHacks/requiresHacks come from the 03 §1A map
  },
  // desmosGuides: [ ... ] — populate all 5 cheat-sheet panels from 04-sat-math-desmos-playbook-and-word-problems.md

  eapScoring: {
    bandDifficulties: [-1.85, -1.24, -0.63, -0.02, 0.59, 1.20, 1.81],
    discrimination: 1.15,
    mcqGuessing: 0.25,
    sprGuessing: 0.005,
    priorSd: 1.65,
    routingCutScaled: 510,
    scaleMean: 505,
    scaleSd: 115,
    minScore: 200,
    maxScore: 800
  },

  readinessDomains: [
    { id: "ALG",  label: "Algebra", units: ["U1", "U2"], finalItemCount: 15, isCore: true },
    { id: "ADV",  label: "Advanced Math", units: ["U3", "U4", "U5"], finalItemCount: 15, isCore: true },
    { id: "PSDA", label: "Problem-Solving & Data Analysis", units: ["U6", "U7"], finalItemCount: 7, isCore: true },
    { id: "GEO",  label: "Geometry & Trigonometry", units: ["U8", "U9"], finalItemCount: 7, isCore: false }
  ],

  placementRubric: {
    nextCourseLabel: "{target}+ Digital SAT Math Ready",
    readyScaledScore: "targetScore",      // relative to targetScore (default 700)
    conditionalScaledScoreOffset: -80,    // 620 at the default target
    readinessSource: ["official-bluebook", "self-reported", "eap-mock"], // first available wins
    officialScoreMaxAgeDays: 60,  // official Bluebook practice score logged on the Practice Site (shared D1, read-only)
    eapLabel: "Estimate",         // EAP mock scores are always shown as estimates
    readyCoreDomainPct: 0.80      // secondary per-domain accuracy check
  },

  attributionHtml: "Original Digital SAT Math curriculum aligned to College Board Math Specifications; mathematical foundations informed by OpenStax (CC BY 4.0)."
};
```

---

## 2. Engine, `SATGridVal`, CB Mirroring & Mode-Driven Drill Contracts (`engine.ts`)

1. **Shared Kernel Imports:** Import `hashSeed`, `createRng` (Mulberry32, zero `Math.random()`), `retryBounded(100)`, `Rational`, `Polynomial`, `FactoredPoly`, `Radical`, `Interval`, equivalence probing, `trig_degree_mode_trap` / `trig_radian_mode_trap`, and `scoreAdaptiveSatEap()` from `@vdm/math-kernel`.
2. **College Board Style Mirroring Helpers:**
   * `sortNumericChoicesAsc()` — **mandatory** on every numeric 4-choice MCQ (enforced in Vitest).
   * Neutral CB stems with displayed equations/tables before prose, explicit constant/domain declarations, non-$x,y$ variable rotation, parallel 2×2 verbal distractor grids, and *"Note: Figure not drawn to scale."* labels.
   * All 16 `hasWordScaffold: true` skills emit populated 5-step `wordScaffold` payloads; all 24 designated skills emit `fadedSteps` arrays for Reps 1–2.
   * Dual-method desktop solution `steps[]` (Algebra + exact Desmos Hack syntax where applicable).
3. **Bluebook Student-Produced Response Grader (`SATGridVal`):**
   * **Character Limit:** Up to **5 characters** positive (`0–9`, `.`, `/`), up to **6 characters** negative (leading `-` counts as 1 char, e.g., `-.3266`, `-12/5`).
   * **Non-Penalizing `needs_format` Practice Nudges:**
     * Mixed number (`^\s*-?\d+\s+\d+/\d+\s*$`): `sat_spr_no_mixed_number`.
     * Disallowed symbol (`$`, `%`, `,`, spaces): `sat_spr_no_symbols`.
     * Exceeds 5/6 chars: `sat_spr_too_long`.
     * Under-rounded repeating/non-terminating decimal (e.g., `.67` for `2/3`): `sat_spr_fill_box`.
   * **Exact Acceptance Rule:** Accepts any exact rational equivalent fitting the 5/6-char limit OR any maximal-precision rounded or truncated decimal filling the 5/6-char box, plus multi-answer arrays (`acceptedValues`) or interval predicates. Validated against all 710 ported checks in `tests/sat-grid-val.test.ts`.
4. **Mode-Driven No-Calculator Rule (`options.surface === "drill"`):**
   * MUST return `allowedTools: []` across all 56 skills on *every* screen size (desktop, tablet, mobile).
   * `sat_spr` drill skills emit clean mental-math integer/reduced-fraction/terminating-decimal answers; `choice` and `strategy` skills emit 4 distinct choices training Desmos-hack syntax recognition, 5-Step phrase translation, and fast-path triage.
   * **Desmos Sprint (`options.surface === "sprint"`, v2.0.5):** desktop/tablet (`>= 768px`) only. Emits the same CB-realistic items as Study (ugly numbers allowed), `allowedTools: ["graphing-calc", "reference-sheet"]`, `desmosGuides[]` hidden, per-item time target by band, scaled by the student's accommodation multiplier. Same 100-seed fuzzing and `verify()` coverage as `study`.
5. **Generator Verification (Generators Are the Product):**
   * **Independent Answer Check:** Every generator exports `verify(problem): VerifyResult` that re-derives the keyed answer a *different* way than the generator built it (e.g., numeric substitution back into the original equation, solving by a second method, brute-force search over a small domain, or `Rational`/`Polynomial` exact evaluation). Vitest runs `verify()` on every fuzzed seed; any mismatch fails the build.
   * **Per-Skill Invariants (Vitest):** exactly one correct choice; 4 distinct choices; numeric choices strictly ascending; every distractor maps to a named `misconceptionTag`; `sat_spr` keys fit 5/6 characters and pass `SATGridVal`; declared difficulty band within the skill's band range; no `NaN`/`Infinity`/empty LaTeX; stems render through KaTeX HTML without errors.
   * **Band Recalibration (Post-Launch):** Each skill's declared band is provisional. Once a band has >= 30 student attempts, an admin report compares observed accuracy against the band's expected accuracy and flags skills whose band should move (bands are changed by hand in `03`, never automatically). The Practice Site's 1,924-item tagged catalog serves as the initial anchor.
6. **Hack Cards, Plan & Gating Tests (v2.0.5):**
   * `hacks.ts` Zod schema: 20 stages, each with steps, worked example, guard-rail trap id, 2 check items, `firstSkill`, `verifiedOn` (<= 180 days) and `verifiedBuild`.
   * `sat-hacks.test.ts`: every `requiresHacks` id resolves; each stage's `firstSkill` precedes or equals every skill that requires it along every DAG path *or* the stage is delivered by an auto-inserted card; `U9.S4` requires all stages.
   * `sat-plan.test.ts` (replaced by `tests/ui/study-plan.test.tsx`, which tests the plan as built): `buildTestDatePlan()` honors `targetScore` (stretch threshold), early-access overrides, the `U9.S4` skill gate, advisory gates below 6 weeks, minute-based scheduling, hack-card insertion, student-visible cuts, and the replan diff.
   * Gate math test: spiral-tail and stretch items never affect the 80% gate; `DIAG` opens units only by area and only from the harder half (`03` §4).

---

## 3. Phased Antigravity (Agy) Build Prompts for v2 Phase 3 (`sat-math` Migration & Upgrade)

Run sequentially after Platform Core v2 Phases 1 & 2 pass `tsc --noEmit && vitest run`:

### Phase S1 — Cartridge Config, `SATGridVal`, EAP Scorer & Units 0–3 (`U0.S1`–`U3.S7`)

```text
/plan Build Phase S1 of the Digital SAT Math v2 cartridge (`courses/sat-math/`) on top of Platform Core v2 (`@vdm/contracts`, `@vdm/math-kernel`, `packages/core/`).

READ THESE SPECS FIRST:
- `docs/v2/v2-handoff.md` and `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.4) — these win on any platform question
- `01-sat-math-v2-architecture-prd.md` (v2.0.4)
- `02-sat-math-resources-cb-style-and-scope.md`
- `03-sat-math-curriculum-blueprint-v2.md`
- `04-sat-math-desmos-playbook-and-word-problems.md`
- `06-sat-math-v2-engine-config-and-build-handoff.md`

DELIVERABLES:
1. Register `sat-math` (`subject: "test-prep"`, `syncPrefix: "SATM"`, `skillCount: 56`, `status: "live"`) in `site-config.ts`.
2. Create `courses/sat-math/config.ts` validated against `CourseConfigSchema` (Parallel Domain-Track `prereqUnits[]` DAG: `U0, U1, U3, U6, U8` open; `U1->U2`, `U3->U4->U5`, `U6->U7`, `U8->U9`; all 56 skills with canonical `conceptId`s; all 5 `desmosGuides[]` panels; all 18 assessments; EAP scoring params).
3. Implement `SATGridVal` + `sat_spr` paired Interactive/Print item renderer + `tests/sat-grid-val.test.ts` (porting the 710-check Bluebook SPR rules) and `@vdm/math-kernel/sat-scoring.ts` + `tests/sat-adaptive-eap.test.ts` (7-band 3PL/EAP routing at `510` and `200-800` bounds).
4. Create `courses/sat-math/watchouts.ts` (all 64 `WATCHOUT_LABELS` + all 8 `REF.*` refreshers) and `courses/sat-math/generators/u0.ts`..`u3.ts` (23 skills: `U0.S1`–`U0.S5` and `U1.S1`–`U3.S7`, with teach-at-first-use Desmos content per `03`, including new `U3.S7` Rational Simplification/Holes/Lost Roots, `sortNumericChoicesAsc()`, 5-step `wordScaffold`, `fadedSteps`, and strictly `allowedTools: []` on `surface: "drill"`), each with a `verify()` independent answer check.
5. Implement `buildTestDatePlan()` (DIAG first, then weeks-to-test-date plan ordered by the 3-bucket weak/retention/untested priority weighted by domain exam share, respecting the `prereqUnits[]` DAG, regenerated weekly; `pacing.defaultWeeks` used when no test date) and the official-score-first readiness resolver (`placementRubric.readinessSource`, including the `self-reported` path), `targetScore`, advisory gates, student-visible cuts, replan diff, error-type feedback and minute-based scheduling.
6. Create the `hacks.ts` Zod schema with all 20 stage skeletons, `skillOverrides` (tiers, early access, `U9.S4` skill gate, `teachesHacks[]`/`requiresHacks[]` from `03` §1A), the auto-insert Hack Card logic, `accommodations`, and `tests/sat-hacks.test.ts` + `tests/sat-plan.test.ts`.

GATE CHECK: `tsc --noEmit && vitest run` green across `sat-grid-val.test.ts`, `sat-adaptive-eap.test.ts`, and 100-seed fuzzing (`study`/`drill`/`print`) with `verify()` passing on every seed for all 23 skills, plus `buildTestDatePlan()` unit tests (short/long/no test date, DAG respected, target score, early access, advisory gates, hack-card insertion).
```

### Phase S2 — Units 4–9 (`U4.S1`–`U9.S4`) & All 18 Seeded Assessments (3-Pool Adaptive Mocks)

```text
/plan Complete `courses/sat-math/generators/u4.ts`..`u9.ts` (33 skills: `U4.S1`–`U9.S4`, including new `U4.S8` Integer-Constraint Quadratics & Structure Sub, deepened `U5`/`U7`/`U8`/`U9` Band 6–7 archetypes) and `generateAssessment()` for all 18 assessments (`DIAG`, `U0`–`U9`, `CI1`, `CI2`, `MOD1A`, `MOD2H`, `MOCK1`, `MOCK2`, `FINAL`).

STRICT CHECKS:
- Enforce CB Style Mirroring, ascending numeric choices, 2×2 parallel verbal distractors, 5-step `wordScaffold` on all 16 modeling skills, and `fadedSteps` on all 24 designated skills.
- `MOCK1`, `MOCK2`, and `FINAL` assemble deterministic 66-item 3-pool adaptive exams (`M1` 22 + `M2E` 22 + `M2H` 22, `lockOnAdvance: true`, EAP `510` routing cut, pooled `15 ALG / 15 ADV / 7 PSDA / 7 GEO` and `33 MCQ / 11 SPR`).
- `MOD1A` enforces L1–L3 Module 1 discipline with >75s Pacing Radar thresholds; `MOD2H` emits pure Band 6–7 items.
- Fuzz 100 seeds × `study` / `drill` / `sprint` / `print` across ALL 56 skills (with `verify()` passing on every seed) + all 45 assessment forms + FSRS spiral tails via Vitest.
- `DIAG` is a 28-item two-stage adaptive assessment (12 + 16, route at >= 7/12) that opens units by area only from the harder half (`03` §4); unit gates use core base items only (`U3`/`U4`/`U9` stretch items excluded; `U9` check replaces locked `U9.S4` items with spiral items); all timed assessments honor `accommodations.timeMultiplier`.
```

### Phase S3 — Declarative SAT Visuals (`visuals.ts`) & All 22 Lazy-Loaded Micro-Labs (`microlabs/u0.ts..u9.ts`)

```text
/plan Build `courses/sat-math/visuals.ts` (5 SAT-specific CSS-tokenized SVG renderers: `sat-desmos-sim`, `sat-angle-tri`, `sat-circle-geo`, `sat-solid-3d`, `sat-ref-card`, reusing `packages/core/visuals/` for coord planes, inequality regions, stats plots, and overflow-safe tables) and all 22 per-unit lazy-loaded Micro-Labs (`courses/sat-math/microlabs/u0.ts`..`u9.ts`, including new `U3.M3` Rational Hole/Remainder Visualizer and `U9.M3` Desmos-vs-By-Hand Pacing Stopwatch Lab) matching `05-sat-math-widgets-microlabs-and-lessons-v2.md`.

STRICT GUARDRAILS:
- Verify Drill mode bundle imports 0 bytes of `microlabs/*`.
- Zero hardcoded hex colors; `.katex svg` excluded from generic diagram sizing rules; verify Light, Dark, and `@media print` rendering inside `/__workbench`.
```

### Phase S4 — Lazy-Loaded Full/Lean Lessons (`lessons/u0.ts..u9.ts`) & Full v2 QA Gate

```text
/plan Author all 56 Digital SAT Math lessons (24 Full-tier, 32 Lean-tier per `05` §4) as per-unit lazy TypeScript chunks (`courses/sat-math/lessons/u0.ts`..`u9.ts` using `String.raw`) following `05-sat-math-widgets-microlabs-and-lessons-v2.md`, `03-sat-math-curriculum-blueprint-v2.md`, and `04-sat-math-desmos-playbook-and-word-problems.md`.

STRICT ANTI-STUBBING & QUALITY RULES:
- 100% original independent-study voice; zero copied copyrighted problems; zero banned classroom jargon.
- Dual Algebraic + Bluebook Desmos Hack paths on every applicable lesson; explicit 5-Step Word-Problem Deconstruction on all 16 modeling lessons; teach-at-first-use Desmos walkthroughs where `03` marks **first taught here**; valid `microLabId` (22 skills) or `contrastCard` (34 skills); `errorDebugger` on all 24 high-trap skills; `fadedSteps` on all 24 designated skills.
- Author all 15 Hack Cards / 20 stages in `hacks.ts` per `05` §4.D (keystrokes verified against the live Bluebook testing build; `verifiedOn` set) and embed them via `hackCardRef` in each `teachesHacks[]` lesson; include the `REF.FUNC_NOTATION` card and the `U1.S3` primer.
- Verify `tsc --noEmit && vitest run` exits 0 across Zod schema checks, KaTeX HTML-only parse validation (zero MathML), 100-seed fuzzing, 710-check `SATGridVal`, EAP adaptive routing, Parallel Domain-Track `resolveUnitAccess()`, print snapshots, and `/__workbench` Light/Dark/Print visual inspection.
```
