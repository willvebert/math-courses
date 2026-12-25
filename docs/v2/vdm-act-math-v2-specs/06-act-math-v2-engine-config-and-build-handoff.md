# Enhanced ACT Math v2: Engine Config & Build Handoff (`06-act-math-v2-engine-config-and-build-handoff.md`)

**Cartridge:** `courses/act-math/` (ACT Math v2.0.0 · Platform Core v2.0.3)  
**Scope:** `CourseConfig`, generator rules, mock builder, diagnostic, build phases, acceptance checks

---


## 1. `CourseConfig` (`courses/act-math/config.ts`)

All counts in this block are generated from the same data as `03`, so they match. Keys outside the platform contract (`attemptPlan`, `timingLadder`, `formulaDeck`, `mockBlueprint`, `skills` metadata) must be added to `@vdm/contracts` as optional, Zod-validated fields. If the Phase 1 contract differs in shape, keep the intent and adjust names.

```ts
export const actMathConfig: CourseConfig = {
  id: "act-math",
  subject: "test-prep",
  title: "Enhanced ACT Math",
  syncPrefix: "act",
  syncVersion: 2,
  pacing: { totalSkills: 46, studyDaysDefault: 39.5 },

  testDatePlan: { enabled: true, requireDiagnosticFirst: true, minWeeks: 2, replanEvery: "mock", bufferDaysBeforeTest: 3 },

  unitGating: {
    defaultPassPct: 0.80, challengePassPct: 0.90, challengeMaxAttempts: 1,
    recoveryRepsPerMissedSkill: 2, testOutColdCheckSessions: 3,
    tutorAlertAfterFailedRetakes: 2, diagnosticUnlockPct: 0.80, conceptGraphUnlockPct: 0.90
  },

  features: {
    diagnostic: { kind: "skill-frontier", items: 32, maxMinutes: 37 },
    fsrs: { warmUpCount: 4, practiceInterleaveEvery: 3, blindBadge: true, unitTestSpiralCount: 5 },
    attemptPlan: true,
    timingLadder: true,
    timerOffOption: true,
    enableWordScaffolder: true,
    enableFadedSteps: true,
    formulaDeck: true,
    defaultTools: ["graphing-calc"],
    desmosUrl: "https://www.desmos.com/testing",   // confirm the exact ACT build path on desmos.com/testing
    calcPreferences: ["desmos", "handheld"],
    testModes: ["digital", "paper"],
    timeMultipliers: [1, 1.5, 2]
  },

  units: [
    { id: "U0", number: 0, track: "META", prereqUnits: [], // REPLACE with owner unit map
      title: "Test Craft: attempt plan, back-solving, word problems & calculator", estimatedDays: 4, defaultWatchOuts: ["blank_left_no_penalty", "time_sink_early_question", "backsolve_started_at_extreme"] },
    { id: "U1", number: 1, track: "NUM", prereqUnits: [], // REPLACE with owner unit map
      title: "Numbers, Ratios, Percent & Rates", estimatedDays: 6, defaultWatchOuts: ["unit_mismatch_in_setup", "repeating_cycle_off_by_one", "fraction_of_remainder_vs_original"] },
    { id: "U2", number: 2, track: "ALG", prereqUnits: ["U1"], // REPLACE with owner unit map
      title: "Linear Models, Systems & Sequences", estimatedDays: 4, defaultWatchOuts: ["wrong_target_quantity", "unit_mismatch_in_setup", "inequality_flip_missed"] },
    { id: "U3", number: 3, track: "ALG", prereqUnits: ["U2"], // REPLACE with owner unit map
      title: "Expressions, Quadratics, Polynomials & Complex Numbers", estimatedDays: 7, defaultWatchOuts: ["radical_distribution_error", "distribute_negative_dropped", "freshman_square"] },
    { id: "U4", number: 4, track: "FN", prereqUnits: ["U2"], // REPLACE with owner unit map
      title: "Functions & Models", estimatedDays: 5, defaultWatchOuts: ["composition_order_reversed", "domain_exclusion_forgotten", "inverse_swap_missed"] },
    { id: "U5", number: 5, track: "GEO", prereqUnits: [], // REPLACE with owner unit map
      title: "Plane & Coordinate Geometry", estimatedDays: 6, defaultWatchOuts: ["unit_mismatch_in_setup", "deg_rad_mode_mismatch", "figure_assumed_to_scale"] },
    { id: "U6", number: 6, track: "GEO", prereqUnits: ["U5"], // REPLACE with owner unit map
      title: "Solids, Trigonometry & Vectors", estimatedDays: 3, defaultWatchOuts: ["deg_rad_mode_mismatch", "scale_factor_not_powered", "diameter_used_as_radius"] },
    { id: "U7", number: 7, track: "STAT", prereqUnits: ["U1"], // REPLACE with owner unit map
      title: "Data, Probability & Counting", estimatedDays: 5, defaultWatchOuts: ["empirical_rule_wrong_tail", "mean_median_shift_effect", "residual_sign_reversed"] },
    { id: "U8", number: 8, track: "INT", prereqUnits: ["U3", "U4", "U5", "U7"], // REPLACE with owner unit map
      title: "Synthesis: Integrated Problems & Hard-Question Playbook", estimatedDays: 2, defaultWatchOuts: ["time_sink_early_question", "wrong_target_quantity", "calc_slower_than_mental"] },
  ],

  skillOrder: ["U0.S1","U0.S2","U0.S3","U0.S4","U1.S1","U1.S2","U1.S3","U1.S4","U1.S5","U1.S6","U1.S7","U2.S1","U2.S2","U2.S3","U2.S4","U2.S5","U3.S1","U3.S2","U3.S3","U3.S4","U3.S5","U3.S6","U3.S7","U4.S1","U4.S2","U4.S3","U4.S4","U4.S5","U4.S6","U5.S1","U5.S2","U5.S3","U5.S4","U5.S5","U5.S6","U6.S1","U6.S2","U6.S3","U6.S4","U7.S1","U7.S2","U7.S3","U7.S4","U7.S5","U8.S1","U8.S2"],

  skills: {
    "U0.S1": { conceptId: "act.strategy.attempt_plan", cat: "META", tier: "Meta", prereq: [], drill: "strategy", lesson: "Full", anchor: "U0.M1", est: 1.0 },
    "U0.S2": { conceptId: "act.strategy.backsolve_pick_numbers", cat: "META", tier: "Meta", prereq: [], drill: "choice", lesson: "Full", anchor: "U0.M2", est: 1.0 },
    "U0.S3": { conceptId: "act.word.ask_pull_build_check", cat: "META", tier: "Meta", prereq: [], drill: "choice", lesson: "Full", anchor: "U0.M3", est: 1.0 },
    "U0.S4": { conceptId: "act.calc.setup_decision", cat: "META", tier: "Meta", prereq: [], drill: "strategy", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U1.S1": { conceptId: "num.fractions.decimals", cat: "N", tier: "Core", prereq: [], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U1.S2": { conceptId: "num.types.properties", cat: "N", tier: "Core", prereq: ["U1.S1"], drill: "choice", lesson: "Full", anchor: "U1.M1", est: 1.0 },
    "U1.S3": { conceptId: "num.exponents.radicals", cat: "N", tier: "Core", prereq: ["U1.S1"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U1.S4": { conceptId: "ratio.proportion.scale", cat: "IES", tier: "Core", prereq: ["U1.S1"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U1.S5": { conceptId: "ratio.percent.change", cat: "IES", tier: "Core", prereq: ["U1.S1"], drill: "choice", lesson: "Lean", anchor: "U1.M2", est: 0.5 },
    "U1.S6": { conceptId: "ratio.rates.units", cat: "IES", tier: "Core", prereq: ["U1.S4"], drill: "choice", lesson: "Full", anchor: "U1.M3", est: 1.0 },
    "U1.S7": { conceptId: "num.abs.number_line", cat: "N", tier: "Watch", prereq: ["U1.S1"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U2.S1": { conceptId: "alg.linear.solve_one_var", cat: "A", tier: "Core", prereq: ["U1.S1"], drill: "choice", lesson: "Full", anchor: "U2.M1", est: 1.0 },
    "U2.S2": { conceptId: "alg.linear.slope_perp_graph", cat: "A", tier: "Core", prereq: ["U2.S1"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U2.S3": { conceptId: "alg.linear.model_interpret", cat: "IES", tier: "Core", prereq: ["U2.S1", "U1.S4"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U2.S4": { conceptId: "alg.systems.linear_solve", cat: "A", tier: "Core", prereq: ["U2.S1"], drill: "choice", lesson: "Full", anchor: "U2.M2", est: 1.0 },
    "U2.S5": { conceptId: "alg.sequences.arith_geo", cat: "A", tier: "Core", prereq: ["U2.S1"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 1.0 },
    "U3.S1": { conceptId: "alg.poly.ops_factoring", cat: "A", tier: "Core", prereq: ["U1.S3", "U2.S1"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U3.S2": { conceptId: "alg.quadratic.solve_roots", cat: "A", tier: "Core", prereq: ["U3.S1"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U3.S3": { conceptId: "alg.quadratic.parabola_features", cat: "F", tier: "Core", prereq: ["U3.S2", "U2.S2"], drill: "choice", lesson: "Lean", anchor: "U3.M1", est: 1.0 },
    "U3.S4": { conceptId: "alg.poly.zeros_factor_theorem", cat: "A", tier: "Core", prereq: ["U3.S1", "U3.S2"], drill: "choice", lesson: "Lean", anchor: "U3.M2", est: 1.0 },
    "U3.S5": { conceptId: "alg.rational.radical_extraneous", cat: "A", tier: "Core", prereq: ["U3.S1", "U1.S3"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 1.0 },
    "U3.S6": { conceptId: "alg.poly.binomial_identity", cat: "A", tier: "Core", prereq: ["U3.S1"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U3.S7": { conceptId: "num.complex.ops", cat: "N", tier: "Core", prereq: ["U1.S3", "U3.S1"], drill: "choice", lesson: "Full", anchor: "U3.M3", est: 1.0 },
    "U4.S1": { conceptId: "fn.notation.compose", cat: "F", tier: "Core", prereq: ["U2.S1"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 1.0 },
    "U4.S2": { conceptId: "fn.inverse", cat: "F", tier: "Support", prereq: ["U4.S1"], drill: "choice", lesson: "Lean", anchor: "U4.M1", est: 0.5 },
    "U4.S3": { conceptId: "fn.graph_reading", cat: "F", tier: "Core", prereq: ["U4.S1", "U2.S2"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U4.S4": { conceptId: "fn.exponential.models", cat: "F", tier: "Core", prereq: ["U4.S1", "U1.S3", "U1.S5"], drill: "choice", lesson: "Full", anchor: "U4.M2", est: 1.0 },
    "U4.S5": { conceptId: "fn.asymptote.piecewise", cat: "F", tier: "Support", prereq: ["U4.S1", "U3.S5"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U4.S6": { conceptId: "fn.log", cat: "F", tier: "Watch", prereq: ["U4.S4"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U5.S1": { conceptId: "geo.angles.polygons", cat: "G", tier: "Core", prereq: [], drill: "choice", lesson: "Lean", anchor: "U5.M1", est: 1.0 },
    "U5.S2": { conceptId: "geo.similarity.scale", cat: "G", tier: "Core", prereq: ["U1.S4"], drill: "choice", lesson: "Full", anchor: "U5.M2", est: 1.0 },
    "U5.S3": { conceptId: "geo.right_tri.trig_pyth", cat: "G", tier: "Core", prereq: ["U5.S1", "U1.S3"], drill: "choice", lesson: "Full", anchor: "U5.M3", est: 1.0 },
    "U5.S4": { conceptId: "geo.circles.arc_sector_angles", cat: "G", tier: "Core", prereq: ["U5.S1"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U5.S5": { conceptId: "geo.area.composite", cat: "IES", tier: "Core", prereq: ["U5.S1"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U5.S6": { conceptId: "geo.coord.core", cat: "G", tier: "Core", prereq: ["U2.S2", "U5.S3"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U6.S1": { conceptId: "geo.solids.volume_sa_scaling", cat: "G", tier: "Core", prereq: ["U5.S2", "U5.S5"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 1.0 },
    "U6.S2": { conceptId: "trig.general", cat: "G", tier: "Core", prereq: ["U5.S3"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 1.0 },
    "U6.S3": { conceptId: "trig.graphs", cat: "F", tier: "Support", prereq: ["U6.S2", "U4.S3"], drill: "choice", lesson: "Lean", anchor: "U6.M1", est: 0.5 },
    "U6.S4": { conceptId: "vec.matrix", cat: "N", tier: "Support", prereq: ["U5.S3"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U7.S1": { conceptId: "stats.center_spread_normal", cat: "S", tier: "Core", prereq: ["U1.S6"], drill: "choice", lesson: "Full", anchor: "U7.M1", est: 1.0 },
    "U7.S2": { conceptId: "stats.bivariate.models", cat: "S", tier: "Core", prereq: ["U2.S2", "U7.S1"], drill: "choice", lesson: "Full", anchor: "U7.M2", est: 1.0 },
    "U7.S3": { conceptId: "stats.sampling.inference", cat: "S", tier: "Core", prereq: ["U7.S1"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 1.0 },
    "U7.S4": { conceptId: "stats.prob.conditional", cat: "S", tier: "Core", prereq: ["U1.S1", "U1.S4"], drill: "choice", lesson: "Full", anchor: "U7.M3", est: 1.0 },
    "U7.S5": { conceptId: "stats.counting.expected", cat: "S", tier: "Core", prereq: ["U7.S4"], drill: "choice", lesson: "Lean", anchor: "contrast", est: 0.5 },
    "U8.S1": { conceptId: "act.integrated.chains", cat: "IES", tier: "Meta", prereq: ["U2.S4", "U3.S2", "U1.S6"], drill: "choice", lesson: "Full", anchor: "contrast", est: 1.0 },
    "U8.S2": { conceptId: "act.strategy.hard_questions", cat: "META", tier: "Meta", prereq: ["U8.S1", "U0.S1"], drill: "strategy", lesson: "Full", anchor: "U8.M1", est: 1.0 },
  },

  scoring: {
    questionsScored: 41, questionsTotal: 45, minutes: 50, choices: 4,
    letterStyle: "AD",   // "mixed-FJ" (paper style) stays off until checked against a current paper form
    rawToScaleDefault: {"0": 1, "1": 4, "2": 7, "3": 9, "4": 10, "5": 11, "6": 12, "7": 13, "8": 14, "9": 14, "10": 15, "11": 15, "12": 15, "13": 16, "14": 16, "15": 17, "16": 17, "17": 18, "18": 18, "19": 19, "20": 20, "21": 21, "22": 22, "23": 23, "24": 24, "25": 25, "26": 25, "27": 26, "28": 27, "29": 27, "30": 28, "31": 29, "32": 30, "33": 30, "34": 31, "35": 32, "36": 33, "37": 34, "38": 34, "39": 35, "40": 36, "41": 36},
    rawToScaleByForm: {"A1D": {"0": 1, "1": 4, "2": 7, "3": 9, "4": 10, "5": 11, "6": 12, "7": 13, "8": 14, "9": 14, "10": 14, "11": 14, "12": 15, "13": 15, "14": 16, "15": 16, "16": 17, "17": 17, "18": 18, "19": 19, "20": 19, "21": 20, "22": 22, "23": 23, "24": 24, "25": 25, "26": 25, "27": 26, "28": 27, "29": 27, "30": 28, "31": 29, "32": 30, "33": 30, "34": 31, "35": 32, "36": 33, "37": 34, "38": 35, "39": 35, "40": 36, "41": 36}, "J08": {"0": 1, "1": 4, "2": 7, "3": 9, "4": 10, "5": 11, "6": 12, "7": 13, "8": 14, "9": 14, "10": 15, "11": 15, "12": 16, "13": 16, "14": 17, "15": 17, "16": 18, "17": 18, "18": 19, "19": 20, "20": 21, "21": 22, "22": 23, "23": 24, "24": 24, "25": 25, "26": 26, "27": 26, "28": 27, "29": 28, "30": 28, "31": 29, "32": 30, "33": 31, "34": 31, "35": 32, "36": 33, "37": 34, "38": 34, "39": 35, "40": 35, "41": 36}, "R4A": {"0": 1, "1": 4, "2": 6, "3": 8, "4": 10, "5": 11, "6": 12, "7": 12, "8": 13, "9": 13, "10": 14, "11": 15, "12": 15, "13": 16, "14": 16, "15": 17, "16": 17, "17": 18, "18": 18, "19": 19, "20": 20, "21": 21, "22": 22, "23": 23, "24": 23, "25": 24, "26": 25, "27": 26, "28": 26, "29": 27, "30": 28, "31": 28, "32": 29, "33": 30, "34": 30, "35": 31, "36": 32, "37": 33, "38": 34, "39": 34, "40": 35, "41": 36}},
    estimateHalfRange: 2,
    guessRate: 0.25
  },

  mockBlueprint: {
    scored: 41, unscored: 4,
    byCategory: { N: 5, A: 8, F: 7, G: 8, S: 5, IES: 8 },
    minModeling: 9, targetModeling: [10, 15],
    positionBands: { early: [1, 14], middle: [15, 28], late: [29, 41] }
  },

  readinessDomains: ["N", "A", "F", "G", "S", "IES"],
  placementRubric: {
    readinessSource: ["official-act-practice", "mock"],
    officialScoreMaxAgeDays: 60,
    eapLabel: "Estimate"
  }
};
```

## 2. File layout

```
courses/act-math/
  config.ts            // the object above
  watchouts.ts         // 74 labels from 03 §5
  skills/<UnitSkill>.ts// one generator per skill, each exports generate() and verify()
  lessons/<skill>.ts   // lean or full tier per 05
  labs/<labId>.tsx     // 21 labs per 05
  decks/formulas.ts    // flashcard deck per 05 §2
  mocks/blueprint.ts   // mock builder per §6
  diagnostic/graph.ts  // skill graph and branching per §5
  tests/golden/        // golden seeds per §4
  fidelity/style.ts    // style tags and checks from 07 §8
```

## 3. Generator contract

Each generator returns `{ stem, choices[4], correctIndex, explanation, misconceptionTag[] per distractor, trace[] per distractor, modeling: boolean, noteGiven?: string, level 1-7, style: { stemWords, choiceMode, steps, closer, recipes[] } }` using the Mulberry32 PRNG from `hashSeed` and `createRng`.

**Invariants (tested for every skill):**

1. Exactly one correct choice and 4 distinct choices.
2. Numeric choices ascending (`sortNumericChoicesAsc()`).
3. Every distractor has a `misconceptionTag` that exists in `WATCHOUT_LABELS`.
4. No NaN or Infinity; text is KaTeX-safe.
5. `verify()` recomputes the answer by an independent route and matches `correctIndex`.
6. On `surface: "drill"`, `allowedTools` is `[]`.
7. Choice letters follow `scoring.letterStyle` and are applied at render time, not stored.
8. Levels 1–7 map to difficulty bands; band recalibrates after 30 attempts.
9. **Test fidelity (see `07`).** Stem ends with a stock closer; choices are parallel in form; the correct answer is not positionally special; each distractor is produced by running its error (`trace`) and `verify()` reproduces every trace; at least 3 distinct error recipes per item (2×2 designs excepted); stem length and steps fit the level.

## 4. Golden seeds and QA

- 200 seeds per skill stored in `tests/golden/` for regression.
- A "near-copy" check hashes normalized stems and compares with the private blocklist (see `02` §7). Any hit fails the build.
- Distractor review: for each skill, a sampled report of 20 items showing which misconception each wrong choice represents.

## 5. Diagnostic (skill-frontier)

**Goal:** find, for each skill, one of `unknown`, `ready`, `known`, quickly.

1. Start at four anchor skills spread over the graph (`U1.S1`, `U2.S1`, `U5.S1`, `U7.S1`), 2 items each.
2. If a skill is answered correctly (both items), mark `known` and infer its prerequisites known. If missed, mark `unknown` and infer its dependents unknown.
3. Branch to the next skill with the greatest uncertainty (most undecided dependents plus prerequisites), preferring Core skills.
4. Stop at 32 items or when all Core skills are classified.
5. Seeds `seedsMastery` in `learning_concept_mastery` at Stage 2 for `known` skills at 90%+ confidence.
6. Also records seconds per item for the pace baseline.
7. Output: frontier list, path suggestion (Rescue, Build, Sharpen), estimated starting raw range.

**Opening units (owner decision, 2026-12-24):** an area is strong at 80% on at least five questions. Unit 1 at 8/10 opens Units 2 and 7. Unit 2 at 5/6, with a strong Unit 1, opens Units 3 and 4. Unit 5 at 5/6 opens Unit 6. Placement never opens Unit 8, and an opened unit still has to be passed.

The diagnostic is not a mock and does not produce a scale score. Students with a recent official ACT score may skip it; the score sets the path and the diagnostic is offered as optional.

## 6. Mock builder

- Input: `seed`, `targetScale?`. Output: 45 items (41 scored + 4 unscored), linear.
- Fill category quotas from `mockBlueprint.byCategory`; choose skills within each category in proportion to observed per-form frequency (`03` §2 "Per form").
- Position: sort the 41 scored items by `meanPosition` prior plus level, then spread so each band (early, middle, late) has roughly its share of difficulty. A few intentional out-of-order items keep the form from being predictable.
- Insert 4 unscored items at seeded random positions, flagged `unscored: true`.
- At least `minModeling` (9) items have `modeling: true`; aim for 10–15.
- Never repeat a skill more than 4 times unless frequency demands it (probability may reach 4).
- Score: scored items only; `estimateRange()` from `scoring.rawToScaleDefault`.
- Per-item time is saved (`ms`) and the pace radar reads it.

## 7. Platform hooks (reuse, do not rebuild)

`resolveUnitAccess()`, Test-Out, `gate_stuck` pin, attempt records, FSRS, concept mastery, Mentor View, problem reports. ACT adds only: attempt-plan record per student, timing ladder stage per skill, calculator preference, time multiplier, formula deck.

## 8. Readiness resolver

> **Not built (2026-12-24):** official-score entry and readiness results; no screen uses the resolver. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.

1. If an official ACT score exists within `officialScoreMaxAgeDays` (60), use it (label "Official").
2. Else use the latest mock range (label "Estimate").
3. Else show "Take a mock for an estimate".

When the student enters a raw score from an official practice form, convert it with that form's own table if we have one (`rawToScaleByForm`), otherwise with the average table. The Practice Site score-report table name must be confirmed first (open item 3 in `02`).

## 9. Build phases

Each phase ends with a gate: `tsc --noEmit && vitest run`.

**Phase A: Contracts and config**
`/plan` Add optional ACT fields to `@vdm/contracts`; create `courses/act-math/config.ts` and `watchouts.ts` from `06` §1 and `03` §5.
STRICT CHECKS: 46 skills in `skillOrder`, no duplicates; every `prereq` appears earlier; skill graph acyclic; every `defaultWatchOuts` and trap exists in `WATCHOUT_LABELS`; `rawToScaleDefault` has 42 entries and is non-decreasing.

**Phase B: Generators, Core first**
`/plan` Build generators for the 34 Core skills, then Support, Watch, Meta. Each has `verify()`.
STRICT CHECKS: invariants in §3 for every skill; 200 golden seeds pass; near-copy check passes; the automated style fingerprint in `07` §8A passes for every skill.
HUMAN GATE: the blind side-by-side review in `07` §8B passes for each unit before that unit's generators are marked done.

**Phase C: Lessons, labs, deck**
`/plan` Write 24 full and 22 lean lessons, 21 labs, the formula deck.
STRICT CHECKS: required parts present per tier; 25 contrast cards populated; calculator move first-taught rule holds; `verify` moves carry the "check on practice test" text.

**Phase D: Diagnostic, attempt plan, timing ladder**
`/plan` Implement §5, the attempt-plan calculator (`04` §2) and the ladder (`04` §4).
STRICT CHECKS: attempt-plan unit tests include the worked example (target raw 25, accuracy 0.85: attempt 25, guess 16); diagnostic converges within 32 items on synthetic students.

**Phase E: Assessments and mocks**
`/plan` Build the 36 assessments: gate forms, Test-Outs, cumulative tests, mock builder.
STRICT CHECKS: each mock has 41 scored + 4 unscored, category counts match the blueprint, at least 9 modeling (aim 10–15), letters follow `letterStyle`, unscored never counted.

**Phase F: Integration**
`/plan` Mentor View additions, readiness resolver, test-date plan, accessibility pass.
STRICT CHECKS: timer-off works on every practice surface; keyboard-only path through each lab.

## 10. Acceptance checklist

- [ ] 46 skills, 9 units, 74 watch-outs, 21 labs, 36 assessments as in `03`.
- [ ] All config counts equal blueprint counts (script in §11).
- [ ] No official or commercial text anywhere.
- [ ] Fidelity checks in `07` §8 pass (automated fingerprint, blind review, distractor audit).
- [ ] Every Desmos move tagged official, standard or verify; no `verify` move taught as a fact.
- [ ] `prereqUnits` marked `// REPLACE` until the owner provides the map.
- [ ] Open items in `02` §6 are either closed or listed in the release notes.

## 11. Consistency script (run in CI)

Checks: skill count equals `skillOrder` length; `skills` keys equal `skillOrder`; prerequisite order and acyclicity; maximum 3 prerequisites; every trap in `WATCHOUT_LABELS`; every `anchor` is a registered lab or `contrast`; lab count equals 21; full + lean = 46; assessment counts; mock blueprint sums to 41.
