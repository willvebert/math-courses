### Digital SAT Math Engine Contract, `course-config.js` & Build Handoff (03-sat-math-engine-and-build-handoff.md)
**Cartridge:** `courses/sat-math/` (`course-config.js`, `engine.js`, `index.html`, `drill.html`, manifests, `service-worker.js`)
**Platform Core:** v1.2.3 (`00-platform-core-spec.md` v1.2.3, `03-platform-data-contracts-and-schemas.md` v1.2)
**Depends On:** `00b-sat-math-resources-and-scope.md`, `01-sat-math-architecture-prd.md`, `02-sat-math-curriculum-blueprint.md`, `02c-sat-math-widgets-and-lessons-spec.md`

---

#### 1. Canonical `site-config.js` Hub Registration
Append this canonical entry inside `window.SiteConfig.courses[]`:
```javascript
{
  id: "sat-math",
  subject: "test-prep",
  category: "Test Prep",
  title: "Digital SAT Math",
  subtitle: "Bluebook Desmos hacks, word-problem deconstruction, SPR rules & CB-style practice",
  path: "./courses/sat-math/index.html",
  drillPath: "./courses/sat-math/drill.html",
  syncPrefix: "SATM",
  unitCount: 10,
  skillCount: 56,
  estimatedWeeks: 10,
  prereqCourseId: null,
  status: "live"
}
```

---

#### 2. Authoritative `courses/sat-math/course-config.js` Contract (v1.2.3 Canonical Keys)
Use exact canonical Platform Core v1.2.3 keys (verified by `test-core.js` Assertion #1), including the **accelerated 10-week `features.spiral` override** (`intervalsDays: [1, 2, 5, 7]`, `includeUnit0InSpiral: true` so Unit 0 Desmos Hacks, SPR rules & Word-Problem deconstruction skills rotate all course long) and canonical 1-based `itemStart`/`itemEnd` section indices on `MOCK1` and `FINAL`:
```javascript
window.CourseConfig = {
  id: "sat-math",
  subject: "test-prep",
  syncPrefix: "SATM",
  syncVersion: 1,
  title: "Digital SAT Math",
  shortTitle: "SAT Math",
  themeAccent: "#1d4ed8",

  lessonTemplate: "procedural",
  lessonLabels: {
    steps: "Algebra & Desmos Hack Playbook",
    traps: "SAT Distractor Traps"
  },
  keypadPreset: "math",
  defaultAngleMode: "deg",

  pacing: {
    defaultWeeks: 10,
    daysPerWeek: 5,
    dailyTargetMinutes: 40,
    stoppingNudgeMinutes: 35,
    defaultWeeklyGoal: "Complete 1 unit, drill Desmos hacks & run daily 5-min cumulative sprints"
  },

  features: {
    diagnostic: { enabled: true, mode: "placement", seedsMastery: true },
    spiral: {
      enabled: true,
      intervalsDays: [1, 2, 5, 7],       // Accelerated 10-week test-prep retention cadence
      warmUpCount: 5,
      practiceInterleaveEvery: 4,
      blindBadge: true,                  // Generic "Mixed Review" badge until submit or Hint 1
      unitTestSpiralCount: 3,            // +3 deterministic prior-unit spiral items on U2–U9 checks
      printSheetSpiralRatio: 0.25,
      mobileSpiralRatio: 0.70,
      includeUnit0InSpiral: true         // Keeps Unit 0 Desmos hacks, SPR & word-problem skills spiraling all 10 weeks
    },
    enableWordScaffolder: true,
    enableStrategyDrills: true,
    enableLiveStepChecker: true,
    enableRefresherLinks: true,
    enableChoiceElimination: true,
    defaultTools: ["graphing-calc"],
    allowToolsInPractice: true,
    offlineCalcExtensions: [],
    hasPrintFRQPackets: false,
    hasTypedFRQPractice: false
  },

  units: [
    { id: "U0", number: 0, title: "Digital SAT Playbook, Desmos Hacks & Word-Problem Deconstruction", estimatedDays: 7, defaultWatchOuts: ["desmos_tilde_x_not_x1", "word_rate_vs_fixed_swap"] },
    { id: "U1", number: 1, title: "Linear Equations, Functions, Inequalities & Absolute Value", estimatedDays: 6, defaultWatchOuts: ["wrong_target_quantity", "axis_scale_counting_trap"] },
    { id: "U2", number: 2, title: "Systems of Linear Equations & Parameter Traps", estimatedDays: 5, defaultWatchOuts: ["system_ratio_order_flip", "wrong_coordinate_reported"] },
    { id: "U3", number: 3, title: "Equivalent Expressions, Exponents, Radicals & Polynomials", estimatedDays: 6, defaultWatchOuts: ["extraneous_root_unchecked", "desmos_regression_nonzero_residual"] },
    { id: "U4", number: 4, title: "Quadratics, Parabolas, Discriminants & Nonlinear Systems", estimatedDays: 7, defaultWatchOuts: ["vieta_missing_negative", "discriminant_sign_or_4a_drop"] },
    { id: "U5", number: 5, title: "Functions, Transformations & Exponential Models", estimatedDays: 5, defaultWatchOuts: ["exp_period_mult_vs_div", "exp_shifted_yintercept_trap"] },
    { id: "U6", number: 6, title: "Ratios, Rates, Unit Conversions & Percentages", estimatedDays: 4, defaultWatchOuts: ["reverse_percent_multiply_trap", "successive_percent_add_trap"] },
    { id: "U7", number: 7, title: "Data Distributions, Desmos Stats, Probability & Inference", estimatedDays: 5, defaultWatchOuts: ["cond_prob_wrong_denom", "outlier_moves_median_trap"] },
    { id: "U8", number: 8, title: "Lines, Angles, Triangles & Trigonometry", estimatedDays: 5, defaultWatchOuts: ["scale_area_forgot_square", "desmos_deg_rad_mismatch"] },
    { id: "U9", number: 9, title: "Circles, Area, Volume & Hard Module 2 Synthesis", estimatedDays: 4, defaultWatchOuts: ["circle_radius_not_squared", "scale_vol_forgot_cube"] }
  ],

  skillOrder: [
    "U0.S1","U0.S2","U0.S3","U0.S4","U0.S5","U0.S6","U0.S7",
    "U1.S1","U1.S2","U1.S3","U1.S4","U1.S5","U1.S6",
    "U2.S1","U2.S2","U2.S3","U2.S4","U2.S5",
    "U3.S1","U3.S2","U3.S3","U3.S4","U3.S5","U3.S6",
    "U4.S1","U4.S2","U4.S3","U4.S4","U4.S5","U4.S6","U4.S7",
    "U5.S1","U5.S2","U5.S3","U5.S4","U5.S5","U5.S6",
    "U6.S1","U6.S2","U6.S3","U6.S4","U6.S5",
    "U7.S1","U7.S2","U7.S3","U7.S4","U7.S5",
    "U8.S1","U8.S2","U8.S3","U8.S4","U8.S5",
    "U9.S1","U9.S2","U9.S3","U9.S4"
  ],

  // skills: { ... } — populate all 56 entries verbatim from 02-sat-math-curriculum-blueprint.md
  // Each entry sets: unit, title, satDomain, satLevel, itemSource: "procedural", mobileMode, keypadRow,
  // allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker, printVisual, microLabId, prereqs

  assessments: [
    { id: "DIAG",  type: "diagnostic", title: "Placement Diagnostic", forms: ["A"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 30, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
    { id: "U0",    type: "unit", title: "Unit 0 Check: Playbook, Desmos Hacks & Word Problems", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "U1",    type: "unit", title: "Unit 1 Check: Linear Core", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "U2",    type: "unit", title: "Unit 2 Check: Systems & Constants", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "U3",    type: "unit", title: "Unit 3 Check: Expressions & Polynomials", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "CI1",   type: "checkin", title: "Cumulative Sprint 1 (Units 0–3)", forms: ["A","B"], openForms: ["A"], itemCount: 22, timed: true, timeLimitMinutes: 35, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
    { id: "U4",    type: "unit", title: "Unit 4 Check: Quadratics", forms: ["A","B","C"], openForms: ["A"], itemCount: 16, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "U5",    type: "unit", title: "Unit 5 Check: Functions & Exponentials", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "U6",    type: "unit", title: "Unit 6 Check: Ratios & Percents", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "CI2",   type: "checkin", title: "Cumulative Sprint 2 (Units 4–6)", forms: ["A","B"], openForms: ["A"], itemCount: 22, timed: true, timeLimitMinutes: 35, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
    { id: "U7",    type: "unit", title: "Unit 7 Check: Data & Statistics", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "U8",    type: "unit", title: "Unit 8 Check: Angles & Trigonometry", forms: ["A","B","C"], openForms: ["A"], itemCount: 15, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "U9",    type: "unit", title: "Unit 9 Check: Circles, 3D & Module 2", forms: ["A","B","C"], openForms: ["A"], itemCount: 12, timed: false, allowedTools: ["graphing-calc"], sections: null },
    { id: "MOD2H", type: "checkin", title: "Hard Module 2 Gauntlet (Band 6–7)", forms: ["A","B"], openForms: ["A"], itemCount: 22, timed: true, timeLimitMinutes: 35, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
    {
      id: "MOCK1", type: "mock-exam", title: "Full Digital SAT Math Mock 1",
      forms: ["A","B"], openForms: ["A"], itemCount: 44, timed: true, timeLimitMinutes: 70,
      extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"],
      sections: [
        { id: "M1", title: "Math Module 1 (35 min)", itemStart: 1, itemEnd: 22, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: true, instructions: "Bluebook Desmos is permitted. Advancing to Module 2 locks Module 1." },
        { id: "M2", title: "Math Module 2 (35 min)", itemStart: 23, itemEnd: 44, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: false, instructions: "Bluebook Desmos is permitted. Check target quantities and SPR formatting before submitting." }
      ],
      scoreScale: { min: 200, max: 800, scoredCount: 40 }
    },
    {
      id: "FINAL", type: "final", title: "Cumulative Digital SAT Math Final",
      forms: ["A","B"], openForms: [], itemCount: 44, timed: true, timeLimitMinutes: 70,
      extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"],
      sections: [
        { id: "M1", title: "Math Module 1 (35 min)", itemStart: 1, itemEnd: 22, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: true, instructions: "Bluebook Desmos is permitted. Advancing to Module 2 locks Module 1." },
        { id: "M2", title: "Math Module 2 (35 min)", itemStart: 23, itemEnd: 44, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: false, instructions: "Bluebook Desmos is permitted. Check target quantities and SPR formatting before submitting." }
      ],
      scoreScale: { min: 200, max: 800, scoredCount: 40 }
    }
  ],

  readinessDomains: [
    { id: "ALG",  label: "Algebra", units: ["U1", "U2"], finalItemCount: 15, isCore: true },
    { id: "ADV",  label: "Advanced Math", units: ["U3", "U4", "U5"], finalItemCount: 15, isCore: true },
    { id: "PSDA", label: "Problem-Solving & Data Analysis", units: ["U6", "U7"], finalItemCount: 7, isCore: true },
    { id: "GEO",  label: "Geometry & Trigonometry", units: ["U8", "U9"], finalItemCount: 7, isCore: false }
  ],

  placementRubric: {
    nextCourseLabel: "700+ Digital SAT Math Ready",
    readyOverallPct: 0.86,
    readyCoreDomainPct: 0.80,
    conditionalOverallPct: 0.73
  },

  attributionHtml: "Original Digital SAT Math curriculum aligned to College Board Math Specifications; mathematical foundations informed by OpenStax (CC BY 4.0)."
};
```

---

#### 3. Engine Implementation, CB Mirroring & `SATGridVal` Grading Contracts (`engine.js`)
1. **Deterministic PRNG & Retry Cap:** Copy `hashSeed()` + `createRng()` (Mulberry32) from `03-platform-data-contracts-and-schemas.md` (zero `Math.random()`). Every rejection-sampling loop caps at `maxAttempts = 100` with a deterministic safe fallback.
2. **College Board SAT Question Bank Style & Structure Rules (Enforced in Every Generator):**
   * **CB Stem Templates:** Use neutral College Board syntax (*"In the $xy$-plane..."*, *"The given equation relates the positive numbers..."*, *"where $k$ is a constant"*, *"Which of the following is the best interpretation of..."*, *"Note: Figure not drawn to scale."*) and place displayed equations/systems/tables cleanly in `promptLatex` / `stimulus` / `svgData` before the question sentence.
   * **Strictly Ascending Numeric Choices:** Every numeric 4-choice MCQ MUST sort `choices[]` in **strict ascending numerical order** (never randomly shuffled) so Backsolving starting at Choice B/C works authentically.
   * **Parallel 2×2 Verbal Distractor Grids:** Interpretation and conceptual choices use identical sentence structure contrasting two orthogonal misconceptions (e.g., slope vs. intercept × scaled vs. unscaled units).
   * **T-U-M-S `wordScaffold` Payloads:** All 16 `hasWordScaffold: true` skills emit populated `wordScaffold` objects highlighting `[Target Lock]`, `[Fixed Anchor]`, `[Rate/Multiplier]`, variable definition, model equation, and $t=0$ sanity check.
   * **Dual-Method Solution Steps:** Desktop `steps[]` include both the concise algebraic path AND the exact Bluebook Desmos Hack shortcut (e.g., `[L1, L2] ~ [R1, R2]` or `x1 = [1...10]`) wherever Desmos saves time.
3. **Bluebook Student-Produced Response Grader (`Engine.MathTypes.SATGridVal`):** Modelled directly on `Vebert_Practice_Site_v34.6.13` (`qa_v32_4_27_sat_grid.mjs`):
   * **Character Limit:** Up to **5 characters** positive (`0–9, ., /`), up to **6 characters** negative (leading `-` counts as 1 char, e.g., `-.3266` and `-12/5` valid).
   * **Non-Penalizing `needs_format` Practice Nudges:**
     * Mixed number (`^\s*-?\d+\s+\d+/\d+\s*$`): `sat_spr_no_mixed_number`.
     * Disallowed symbol (`$`, `%`, `,`, spaces): `sat_spr_no_symbols`.
     * Exceeds 5/6 chars: `sat_spr_too_long`.
     * Under-rounded repeating/non-terminating decimal (e.g., `.67` for `2/3`): `sat_spr_fill_box`.
   * **Exact Acceptance Rule:** Accepts any exact rational equivalent fitting the 5/6-char limit OR any maximal-precision rounded or truncated decimal filling the 5/6-char box, plus multi-answer arrays (`acceptedValues: [...]` or interval predicates).
4. **Additional `MathTypes` & Misconception Detectors:** Export `Rational`, `Polynomial`, `FactoredPoly`, `OrderedPair`, `SolutionSet`, `Radical`, and `CircleEq`; detect `wrong_target_quantity`, `desmos_deg_rad_mismatch`, `circle_radius_not_squared`, `vieta_missing_negative`, `reverse_percent_multiply_trap`, and word-problem inequality flips (`word_at_least_vs_at_most`).
5. **Mobile No-Calculator Rule (`options.surface === "mobile"`):** MUST return `allowedTools: []` on every skill; 26 keypad skills emit strictly mental-math answers reachable from `"math"` $\cup$ `keypadRow`; 26 choice + 4 strategy skills emit 4 distinct choices training Desmos-hack syntax recognition, T-U-M-S phrase translation, and method triage.

---

#### 4. Phased Copy-Paste Antigravity Build Prompts (Phases S1–S4)
Run sequentially after Platform Core v1.2.3 passes its smoke test, requiring `node core/test-core.js courses/sat-math` exit code `0` at completion.

##### Phase S1 — Config, Thin Shells, `SATGridVal` & Units 0–3 Engine
```text
/plan Build Phase S1 of the Digital SAT Math cartridge (`courses/sat-math/`) on top of the existing `math-courses` Platform Core v1.2.3.

READ THESE SPECS FIRST:
- `docs/00-platform-core-spec.md` (v1.2.3)
- `docs/03-platform-data-contracts-and-schemas.md` (v1.2)
- `00b-sat-math-resources-and-scope.md` (read Section 3 15-Hack Desmos Taxonomy, Section 4 T-U-M-S Word-Problem Protocol, and Section 5 CB Question Bank Style Mirroring Contract!)
- `01-sat-math-architecture-prd.md`
- `02-sat-math-curriculum-blueprint.md`
- `03-sat-math-engine-and-build-handoff.md`

DELIVERABLES:
1. Register `sat-math` (`syncPrefix: "SATM"`, `category: "Test Prep"`, `skillCount: 56`, `status: "live"`) in root `site-config.js`.
2. Scaffold `courses/sat-math/index.html`, `drill.html`, `manifest-desktop.json`, `manifest-drill.json`, `service-worker.js` (`CACHE_NAME = "vdm-sat-math-v1.0.0"`, relative `./` and `../../core/` paths only, cross-origin network-only bypass for Apps Script & `www.desmos.com`), and complete `course-config.js` using exact canonical v1.2.3 keys (including accelerated `features.spiral`: `intervalsDays: [1, 2, 5, 7]`, `includeUnit0InSpiral: true`, `blindBadge: true`, `unitTestSpiralCount: 3`, `defaultTools: ["graphing-calc"]`, all 10 units, all 56 skills `U0.S1`–`U9.S4`, all 16 assessments with 1-based `itemStart`/`itemEnd` on `MOCK1` & `FINAL`).
3. Implement `courses/sat-math/engine.js`:
   - Deterministic Mulberry32 PRNG (zero `Math.random()`) + `maxAttempts = 100` retry guardrails.
   - Strict CB Question Bank mirroring helper: displayed equations/tables before stem, explicit constant/domain declarations, non-`x,y` variable rotation, and a `sortNumericChoicesAsc()` helper so all numeric 4-choice MCQs appear in strictly ascending order.
   - `MathTypes` including exact Bluebook `SATGridVal` (5-char positive / 6-char negative, exact rational equivalence, maximal-precision rounding/truncation, non-penalizing `needs_format` nudges), plus `Rational`, `Polynomial`, `FactoredPoly`, `OrderedPair`, `SolutionSet`, `Radical`, and `CircleEq`.
   - All 7 prerequisite refreshers (`REF.SAT_REF_SHEET`, `REF.DESMOS_HACKS`, `REF.WORD_TRANSLATE`, `REF.SPR_RULES`, `REF.FRAC_PCT`, `REF.QUAD_TOOLKIT`, `REF.GEO_TRIG`).
   - Complete desktop + mobile (`options.surface`, strictly enforcing `allowedTools: []` on mobile) generators & graders for **Units 0–3 (24 skills: `U0.S1`–`U3.S6`)**, including Desmos hack syntax/triage drills (`U0.S4`–`U0.S6`), T-U-M-S word-problem breakdown & `wordScaffold` payloads (`U0.S7`, `U1.S1`, `U1.S3`, `U2.S2`, `U2.S4`), and dual Algebra + Desmos Hack solution steps.

GATE CHECK: Fuzz 100 seeds × desktop + mobile across all 24 skills (`U0.S1`–`U3.S6`) in Node, confirming 100% canonical self-grade pass, strictly ascending numeric choices, 100% mobile keypad reachability, zero mobile calculators, and `generateTwin()` uniqueness.
```

##### Phase S2 — Units 4–9 Engine & All 16 Seeded Assessments (41 Forms)
```text
/plan Complete `courses/sat-math/engine.js` by implementing **Units 4–9 (32 skills: `U4.S1`–`U9.S4`)** and `generateAssessment(assessmentId, form)` for all 16 assessments (`DIAG`, `U0`–`U9`, `CI1`, `CI2`, `MOD2H`, `MOCK1`, `FINAL`) matching `02-sat-math-curriculum-blueprint.md` and the CB Question Bank Style Mirroring Contract (`00b` Section 5).

STRICT CHECKS:
- Every generator mirrors authentic College Board phrasing, explicit constant declarations, ascending numeric choices, parallel 2×2 verbal distractors, and T-U-M-S `wordScaffold` payloads on all 16 designated modeling skills.
- Assessments follow exact ~75% 4-choice MCQ / ~25% `SATGridVal` SPR ratios with `:retry:` prompt deduplication and mapped `misconceptionTag` distractors.
- `MOCK1` and `FINAL` enforce exact 44-item 2-module `sections[]` (`itemStart: 1, itemEnd: 22` and `itemStart: 23, itemEnd: 44`, `lockOnAdvance: true`) with exact 15 ALG / 15 ADV / 7 PSDA / 7 GEO domain distribution.
- `U3.S4` generates >= 45% extraneous-root equations; `U4.S4` & `U4.S5` include discriminant tangency; `U7.S1`–`S2` emit clean `sat-stats-plot` payloads; `U8`–`U9` emit clean `sat-angle-tri`, `sat-circle-geo`, and `sat-solid-3d` payloads.
- Mobile surface strictly emits `allowedTools: []` and mental-math / choice / strategy reps across ALL 56 skills.
- Fuzz 100 seeds × desktop + mobile across ALL 56 skills + all 41 assessment forms + Unit 2–9 deterministic spiral-tail assembly in Node before finishing.
```

##### Phase S3 — All 20 Guided Micro-Labs & 7 Custom Visual Renderers (`widgets-course.js`)
```text
/plan Build `courses/sat-math/widgets-course.js` implementing all 20 Guided Micro-Labs (`U0.M1`–`U9.M2`, including the 7 offline Desmos hack simulators and `U0.M4` Word-Problem X-Ray Workbench) and all 7 custom CSS-tokenized SVG visual renderers (`sat-desmos-sim`, `sat-angle-tri`, `sat-circle-geo`, `sat-solid-3d`, `sat-stats-plot`, `sat-ineq-region`, `sat-ref-card`) specified in `02c-sat-math-widgets-and-lessons-spec.md`.

STRICT GUARDRAILS:
- Mount every Micro-Lab via `Widgets.createMicroLabShell()` with 3 curated missions, click-first keyboard-accessible controls (zero required dragging), and a collapsed "Try Your Own Numbers" drawer.
- Zero hardcoded hex colors in SVGs — use CSS custom properties exclusively so Light Mode, Dark Mode, and `@media print` grayscale render cleanly.
- Ensure `sat-ref-card` renders all official Digital SAT Math Reference Sheet formulas and 3 angle/radian facts legibly on desktop and print.
```

##### Phase S4 — Batched 7-Part Lessons & Final 8-Assertion QA Gate
```text
/plan Author all 56 Digital SAT Math lessons in 3 modular batches following `02c-sat-math-widgets-and-lessons-spec.md`, `02-sat-math-curriculum-blueprint.md`, and `00b-sat-math-resources-and-scope.md`:
- Batch 1: `courses/sat-math/lessons-data.js` (registry + all 54 `WATCHOUT_LABELS`) + `courses/sat-math/lessons-u0-u3.js` (24 skills: `U0.S1`–`U3.S6`).
- Batch 2: `courses/sat-math/lessons-u4-u6.js` (18 skills: `U4.S1`–`U6.S5`).
- Batch 3: `courses/sat-math/lessons-u7-u9.js` (14 skills: `U7.S1`–`U9.S4`).

STRICT ANTI-STUBBING & QUALITY RULES:
- Original independent-study voice only; zero copied problems from any copyrighted source; zero banned classroom jargon (passes `test-core.js` Assertion #5).
- Mirror College Board Question Bank structure and phrasing in every worked example.
- Every applicable lesson explicitly teaches BOTH the Algebraic/Conceptual Method AND the exact Bluebook Desmos Hack (keystrokes, Auto-Regression, `LHS(x1)~RHS(x1)`, `x1=[1...10]`, `[L1,L2]~[R1,R2]`, `L=[A,B,C,D]`, `repeat(V,F)`, `mean([...x1])~M`, implicit circles, or when to put Desmos down), and every modeling lesson walks through the 4-step T-U-M-S word-problem breakdown.
- Every skill passes `test-core.js` Assertion #3 (`whyItMatters >= 35` words, `intuition >= 55` words, `steps.length` in `3..5`, `examples.length >= 2` [`annotated` + `predict`], `traps.length >= 1`, `refresherCard.bullets.length >= 3`, valid `microLabId` or `contrastCard`, `errorDebugger` on all 22 high-trap skills, `hasWordScaffold: true` on all 16 modeling skills, zero KaTeX parse errors).
- All generators are parameterized (no small static item pools), balance MCQ choice lengths (no length tell), maintain unique choices + balanced A–D entropy (`<= 60%`), and obey CSP safety (zero `eval()`/`Function()`).
- Run `node core/test-core.js courses/sat-math` and require exit code `0` across all 8 QA assertions.
```
