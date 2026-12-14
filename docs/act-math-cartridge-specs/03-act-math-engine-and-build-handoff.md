# ACT Math Engine Spec, `course-config.js` & Phased Build Handoff (`03-act-math-engine-and-build-handoff.md`)

**Cartridge:** `courses/act-math/` (`course-config.js`, `engine.js`, `index.html`, `drill.html`, manifests, `service-worker.js`)  
**Platform Core Target:** v1.2.3 (Universal 5-Layer Spiraling Engine + Resizable Desmos `<iframe>` + Mobile No-Calculator Rule)  
**Depends On:** `00-platform-core-spec.md` (v1.2.3), `03-platform-data-contracts-and-schemas.md` (v1.2), `01-act-math-architecture-prd.md`, `02-act-math-curriculum-blueprint.md`, `02b-act-math-style-and-desmos-compliance.md`, `02c-act-math-widgets-and-lessons-spec.md`

---

## 1. Canonical Root `site-config.js` Registration Entry
Add this entry to `window.SiteConfig.courses`:

```javascript
{
  id: "act-math",
  subject: "test-prep",
  category: "Test Prep",
  title: "ACT Math Skills",
  subtitle: "Enhanced ACT 45-Q/50-min strategies, word problems, algebra, functions, geometry, trig & Desmos mastery",
  path: "./courses/act-math/index.html",
  drillPath: "./courses/act-math/drill.html",
  syncPrefix: "ACTM",
  unitCount: 11,
  skillCount: 62,
  estimatedWeeks: 10,
  prereqCourseId: null,
  status: "live"
}
```

---

## 2. Authoritative `courses/act-math/course-config.js` (v1.2.3 Unified 62-Skill Schema)

```javascript
window.CourseConfig = {
  id: "act-math",
  subject: "test-prep",
  syncPrefix: "ACTM",
  syncVersion: 1,
  title: "ACT Math Skills",
  shortTitle: "ACT Math",
  themeAccent: "#1d4ed8",
  defaultAngleMode: "deg",

  lessonTemplate: "procedural",
  lessonLabels: {
    whyItMatters: "Why ACT Tests This",
    keyRule: "Formula & Fast-Path Rule",
    traps: "Classic ACT Distractors"
  },
  keypadPreset: "math",

  pacing: {
    defaultWeeks: 10,
    daysPerWeek: 5,
    dailyTargetMinutes: 40,
    stoppingNudgeMinutes: 35,
    defaultWeeklyGoal: "Master 6 sub-skills and complete 3 timed 5-minute drills"
  },

  features: {
    diagnostic: {
      enabled: true,
      mode: "placement",
      seedsMastery: true
    },
    spiral: {
      enabled: true,
      intervalsDays: [1, 2, 5, 7],
      warmUpCount: 5,
      practiceInterleaveEvery: 4,
      blindBadge: true,
      unitTestSpiralCount: 3,
      printSheetSpiralRatio: 0.25,
      mobileSpiralRatio: 0.70,
      includeUnit0InSpiral: true
    },
    enableWordScaffolder: true,
    enableStrategyDrills: true,
    enableLiveStepChecker: true,
    enableRefresherLinks: true,
    enableChoiceElimination: true,
    defaultTools: ["graphing-calc"],
    allowToolsInPractice: true
  },

  units: [
    { id: "U0",  number: 0,  title: "ACT Playbook, Word Problems & Formulas", estimatedDays: 6, defaultWatchOuts: ["misread_target_expression", "word_unit_mismatch"] },
    { id: "U1",  number: 1,  title: "Number & Quantity", estimatedDays: 5, defaultWatchOuts: ["abs_missing_neg_branch", "imaginary_power_cycle"] },
    { id: "U2",  number: 2,  title: "Essential Skills: Rates, Ratios & Percents", estimatedDays: 5, defaultWatchOuts: ["percent_change_wrong_base", "avg_speed_arithmetic_mean"] },
    { id: "U3",  number: 3,  title: "Linear Algebra & Systems", estimatedDays: 6, defaultWatchOuts: ["std_form_slope_sign", "ineq_neg_divide_no_flip"] },
    { id: "U4",  number: 4,  title: "Expressions, Quadratics, Polynomials & Sequences", estimatedDays: 7, defaultWatchOuts: ["freshmans_dream_square", "extraneous_root_unchecked"] },
    { id: "U5",  number: 5,  title: "Functions, Exponentials & Logarithms", estimatedDays: 6, defaultWatchOuts: ["horizontal_shift_sign_flip", "log_exp_base_swap"] },
    { id: "U6",  number: 6,  title: "Plane Geometry: Angles, Triangles & Polygons", estimatedDays: 6, defaultWatchOuts: ["scale_factor_area_unsq", "polygon_angle_formula_off"] },
    { id: "U7",  number: 7,  title: "Coordinate Geometry, Circles, Conics & 3D Solids", estimatedDays: 5, defaultWatchOuts: ["circle_radius_not_squared", "diameter_used_as_radius"] },
    { id: "U8",  number: 8,  title: "Trigonometry", estimatedDays: 4, defaultWatchOuts: ["sohcahtoa_wrong_ref_angle", "trig_period_formula_swap"] },
    { id: "U9",  number: 9,  title: "Statistics, Counting & Probability", estimatedDays: 5, defaultWatchOuts: ["conditional_prob_grand_total", "perm_vs_comb_order"] },
    { id: "U10", number: 10, title: "Desmos Tips, Tricks & Hacks", estimatedDays: 5, defaultWatchOuts: ["desmos_complex_radian_trap", "desmos_tilde_single_root"] }
  ],

  skillOrder: [
    "U0.S1", "U0.S2", "U0.S3", "U0.S4", "U0.S5", "U0.S6",
    "U1.S1", "U1.S2", "U1.S3", "U1.S4", "U1.S5",
    "U2.S1", "U2.S2", "U2.S3", "U2.S4", "U2.S5",
    "U3.S1", "U3.S2", "U3.S3", "U3.S4", "U3.S5", "U3.S6",
    "U4.S1", "U4.S2", "U4.S3", "U4.S4", "U4.S5", "U4.S6",
    "U5.S1", "U5.S2", "U5.S3", "U5.S4", "U5.S5", "U5.S6",
    "U6.S1", "U6.S2", "U6.S3", "U6.S4", "U6.S5", "U6.S6",
    "U7.S1", "U7.S2", "U7.S3", "U7.S4", "U7.S5",
    "U8.S1", "U8.S2", "U8.S3", "U8.S4",
    "U9.S1", "U9.S2", "U9.S3", "U9.S4", "U9.S5",
    "U10.S1", "U10.S2", "U10.S3", "U10.S4", "U10.S5", "U10.S6", "U10.S7", "U10.S8"
  ],

  skills: {
    // Unit 0: ACT Playbook, Word Problems & Formulas (6)
    "U0.S1": { unit: "U0", title: "Enhanced ACT Pacing & Two-Pass Strategy", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "%", ":"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U0.M1", prereqs: [], actCategory: "META", prepProsLevel: 1 },
    "U0.S2": { unit: "U0", title: "Back-Solving & Plugging In Numbers", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [], actCategory: "META", prepProsLevel: 1 },
    "U0.S3": { unit: "U0", title: "Smart Calculator & Graphing Shortcuts", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [], actCategory: "META", prepProsLevel: 2 },
    "U0.S4": { unit: "U0", title: "Rapid Formula Recall (The Beast Drill)", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [], actCategory: "META", prepProsLevel: 1 },
    "U0.S5": { unit: "U0", title: "4-Step Word Problem Breakdown (T-G-U-M)", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "%", ":"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U0.M2", prereqs: [], actCategory: "MDL", prepProsLevel: 1 },
    "U0.S6": { unit: "U0", title: "English-to-Math Translation & Hidden Equations", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "=", "<", ">"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S5"], actCategory: "MDL", prepProsLevel: 1 },

    // Unit 1: Number & Quantity (5)
    "U1.S1": { unit: "U1", title: "Divisibility, GCF/LCM & Scientific Notation", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["^", "()", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [], actCategory: "PHM-N", prepProsLevel: 1 },
    "U1.S2": { unit: "U1", title: "Absolute Value Expressions & Equations", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: [",", "()", "|", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "number-line", microLabId: null, prereqs: ["REF.FRAC_PCT"], actCategory: "PHM-N", prepProsLevel: 1 },
    "U1.S3": { unit: "U1", title: "Integer/Rational Exponents & Exact Radicals", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["^", "()", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["REF.FRAC_PCT"], actCategory: "PHM-N", prepProsLevel: 2 },
    "U1.S4": { unit: "U1", title: "Complex & Imaginary Numbers (Powers & Conjugates)", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["i", "()", ",", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: "U1.M1", prereqs: ["U1.S3"], actCategory: "PHM-N", prepProsLevel: 3 },
    "U1.S5": { unit: "U1", title: "Matrices & Vectors (Ops, Dimensions & Determinants)", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "i", "j"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U1.M2", prereqs: [], actCategory: "PHM-N", prepProsLevel: 4 },

    // Unit 2: Integrating Essential Skills — Rates, Ratios & Percents (5)
    "U2.S1": { unit: "U2", title: "Ratios, Proportions & Part-to-Whole Scaling", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: [":", "()", "x", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["REF.FRAC_PCT", "U0.S5"], actCategory: "IES", prepProsLevel: 1 },
    "U2.S2": { unit: "U2", title: "Unit Rates, Dimensional Analysis & Time Math", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: [":", "()", "%", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: null, prereqs: ["U2.S1"], actCategory: "IES", prepProsLevel: 2 },
    "U2.S3": { unit: "U2", title: "Percent Of, Percent Change & Compound Percents", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["%", "()", "$", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U2.M1", prereqs: ["REF.FRAC_PCT"], actCategory: "IES", prepProsLevel: 1 },
    "U2.S4": { unit: "U2", title: "Averages, Weighted Averages & Missing-Value Mean", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "%", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: null, prereqs: ["U0.S5"], actCategory: "IES", prepProsLevel: 2 },
    "U2.S5": { unit: "U2", title: "Multi-Step Modeling: Distance-Rate-Time & Limits", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "%", ":"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U2.S2", "U2.S3"], actCategory: "MDL", prepProsLevel: 3 },

    // Unit 3: Linear Algebra & Systems (6)
    "U3.S1": { unit: "U3", title: "Multi-Step Linear Equations & Expression Targets", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "()", "=", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["REF.LINEAR_FORMS"], actCategory: "PHM-A", prepProsLevel: 1 },
    "U3.S2": { unit: "U3", title: "Linear & Compound Inequalities on Number Lines", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "<", ">", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "number-line", microLabId: null, prereqs: ["U3.S1"], actCategory: "PHM-A", prepProsLevel: 2 },
    "U3.S3": { unit: "U3", title: "Slope, Intercepts, Parallel & Perpendicular Lines", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "y", "=", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-8", microLabId: "U3.M1", prereqs: ["REF.LINEAR_FORMS"], actCategory: "PHM-A", prepProsLevel: 1 },
    "U3.S4": { unit: "U3", title: "Writing & Interpreting Linear Models", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "=", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U3.S3", "U0.S6"], actCategory: "MDL", prepProsLevel: 2 },
    "U3.S5": { unit: "U3", title: "Systems of Linear Equations & Solution Counts", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-8", microLabId: "U3.M2", prereqs: ["U3.S1", "U3.S3"], actCategory: "PHM-A", prepProsLevel: 3 },
    "U3.S6": { unit: "U3", title: "Systems of Inequalities & Shaded Half-Planes", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "<", ">"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U3.S2", "U3.S5"], actCategory: "PHM-A", prepProsLevel: 3 },

    // Unit 4: Expressions, Quadratics, Polynomials & Sequences (6)
    "U4.S1": { unit: "U4", title: "Equivalent Expressions, FOIL & Special Factoring", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "^", "()", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["REF.QUAD_FACTOR"], actCategory: "PHM-A", prepProsLevel: 1 },
    "U4.S2": { unit: "U4", title: "Solving Quadratics, Discriminant & Root Formulas", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: [",", "()", "x", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-10", microLabId: "U4.M1", prereqs: ["U4.S1"], actCategory: "PHM-A", prepProsLevel: 2 },
    "U4.S3": { unit: "U4", title: "Completing the Square & Vertex Form", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-10", microLabId: null, prereqs: ["U4.S2"], actCategory: "PHM-A", prepProsLevel: 3 },
    "U4.S4": { unit: "U4", title: "Polynomials: Zeros, Multiplicity & Remainder Theorem", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: [",", "()", "x", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U4.S2"], actCategory: "PHM-A", prepProsLevel: 3 },
    "U4.S5": { unit: "U4", title: "Rational & Radical Equations (Extraneous Roots)", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: [",", "()", "x", "∅"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["U1.S3", "U4.S2"], actCategory: "PHM-A", prepProsLevel: 3 },
    "U4.S6": { unit: "U4", title: "Arithmetic/Geometric Sequences & Binomial Patterns", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "^", "n"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: "U4.M2", prereqs: ["U3.S3"], actCategory: "PHM-A", prepProsLevel: 4 },

    // Unit 5: Functions, Exponentials & Logarithms (6)
    "U5.S1": { unit: "U5", title: "Function Notation, Graphs & Domain/Range", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U3.S3"], actCategory: "PHM-F", prepProsLevel: 1 },
    "U5.S2": { unit: "U5", title: "Composite & Inverse Functions", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-8", microLabId: null, prereqs: ["U5.S1"], actCategory: "PHM-F", prepProsLevel: 2 },
    "U5.S3": { unit: "U5", title: "Function Transformations (Shifts, Stretches, Flips)", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "()", "^", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: "U5.M1", prereqs: ["U5.S1"], actCategory: "PHM-F", prepProsLevel: 3 },
    "U5.S4": { unit: "U5", title: "Piecewise, Step & Asymptotic Functions", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "()", ",", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U5.S1"], actCategory: "PHM-F", prepProsLevel: 3 },
    "U5.S5": { unit: "U5", title: "Exponential Growth/Decay & Common-Base Solving", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["^", "()", "%", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U1.S3", "U2.S3"], actCategory: "PHM-F", prepProsLevel: 2 },
    "U5.S6": { unit: "U5", title: "Logarithms: Definition, Laws & Log Equations", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: "U5.M2", prereqs: ["U5.S5"], actCategory: "PHM-F", prepProsLevel: 4 },

    // Unit 6: Plane Geometry — Angles, Triangles & Polygons (6)
    "U6.S1": { unit: "U6", title: "Parallel Lines, Transversals & Angle Chasing", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "°"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U6.M1", prereqs: ["U3.S1"], actCategory: "PHM-G", prepProsLevel: 1 },
    "U6.S2": { unit: "U6", title: "Triangles: Angle Sum, Isosceles & Side Bounds", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "°"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U6.S1"], actCategory: "PHM-G", prepProsLevel: 1 },
    "U6.S3": { unit: "U6", title: "Congruence, Similarity & 1D/2D/3D Scale Factors", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "^", ":"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U2.S1", "U6.S2"], actCategory: "PHM-G", prepProsLevel: 2 },
    "U6.S4": { unit: "U6", title: "Pythagorean Triples & Special Right Triangles", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["REF.RIGHT_TRI"], actCategory: "PHM-G", prepProsLevel: 2 },
    "U6.S5": { unit: "U6", title: "Polygons & Quadrilaterals: Angles, Diagonals & Area", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "°", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U6.S2"], actCategory: "PHM-G", prepProsLevel: 2 },
    "U6.S6": { unit: "U6", title: "Composite & Shaded Region Area & Perimeter", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U6.S4", "U6.S5"], actCategory: "PHM-G", prepProsLevel: 3 },

    // Unit 7: Coordinate Geometry, Circles, Conics & 3D Solids (5)
    "U7.S1": { unit: "U7", title: "Distance, Midpoint & Coordinate Polygons", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U6.S4"], actCategory: "PHM-G", prepProsLevel: 1 },
    "U7.S2": { unit: "U7", title: "Circles: Area, Circumference, Arcs & Inscribed Angles", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", "^", "°", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U2.S1"], actCategory: "PHM-G", prepProsLevel: 2 },
    "U7.S3": { unit: "U7", title: "Circle Equations in the Coordinate Plane", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "^", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-10", microLabId: "U7.M1", prereqs: ["U4.S3", "U7.S1"], actCategory: "PHM-G", prepProsLevel: 3 },
    "U7.S4": { unit: "U7", title: "Conic Sections: Ellipses, Parabolas & Hyperbolas", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "^", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U7.S3"], actCategory: "PHM-G", prepProsLevel: 4 },
    "U7.S5": { unit: "U7", title: "3D Solids: Volume, Surface Area & Cross-Sections", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U6.S3", "U7.S2"], actCategory: "MDL", prepProsLevel: 3 },

    // Unit 8: Trigonometry (4)
    "U8.S1": { unit: "U8", title: "Right-Triangle Trig (SOHCAHTOA & Reciprocals)", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "^", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U8.M1", prereqs: ["U6.S4"], actCategory: "PHM-G", prepProsLevel: 2 },
    "U8.S2": { unit: "U8", title: "Radians, Unit Circle & Quadrant Signs (ASTC)", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "^", "°"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U8.S1"], actCategory: "PHM-F", prepProsLevel: 3 },
    "U8.S3": { unit: "U8", title: "Law of Sines & Law of Cosines", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", "^", ",", "°"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U8.S1"], actCategory: "PHM-G", prepProsLevel: 4 },
    "U8.S4": { unit: "U8", title: "Trig Graphs (Amplitude, Period, Shifts) & Identities", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "^", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: "U8.M2", prereqs: ["U5.S3", "U8.S2"], actCategory: "PHM-F", prepProsLevel: 4 },

    // Unit 9: Statistics, Counting & Probability (5)
    "U9.S1": { unit: "U9", title: "Center, Spread & Distribution Shifts (Mean/Median/SD)", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "%", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U2.S4"], actCategory: "PHM-S", prepProsLevel: 2 },
    "U9.S2": { unit: "U9", title: "Data Displays, Scatterplots & Linear Regression", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "=", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U3.S4"], actCategory: "MDL", prepProsLevel: 2 },
    "U9.S3": { unit: "U9", title: "Counting Principle, Permutations & Combinations", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["!", "()", ",", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U9.M1", prereqs: [], actCategory: "PHM-S", prepProsLevel: 3 },
    "U9.S4": { unit: "U9", title: "Simple, Compound & Mutually Exclusive Probability", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["%", "()", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["REF.FRAC_PCT"], actCategory: "PHM-S", prepProsLevel: 2 },
    "U9.S5": { unit: "U9", title: "Conditional Probability, Two-Way Tables & Study Design", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["%", "()", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: null, prereqs: ["U9.S4"], actCategory: "PHM-S", prepProsLevel: 3 },

    // Unit 10: Desmos Tips, Tricks & Hacks (8)
    "U10.S1": { unit: "U10", title: "Tips: ACT Desmos Setup, Modes & Keyboard Speed", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "%", ":"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U10.M1", prereqs: ["U0.S3"], actCategory: "DESMOS", prepProsLevel: 1 },
    "U10.S2": { unit: "U10", title: "Hacks: Equation Solving (Split-Graph vs. Tilde ~)", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["x", "y", "=", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U10.S1"], actCategory: "DESMOS", prepProsLevel: 1 },
    "U10.S3": { unit: "U10", title: "Hacks: Systems, Half-Planes & Parameter Sliders", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "<", ">"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U10.S2"], actCategory: "DESMOS", prepProsLevel: 2 },
    "U10.S4": { unit: "U10", title: "Tricks: Gray Dots, Function Notation & Tables", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U10.S1"], actCategory: "DESMOS", prepProsLevel: 2 },
    "U10.S5": { unit: "U10", title: "Hacks: 3-Way Equivalence & Literal Rearranging", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["x", "y", "^", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U10.S2"], actCategory: "DESMOS", prepProsLevel: 2 },
    "U10.S6": { unit: "U10", title: "Hacks: Table Regressions & Multi-Constant ~", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "^", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: "U10.M2", prereqs: ["U10.S4"], actCategory: "DESMOS", prepProsLevel: 3 },
    "U10.S7": { unit: "U10", title: "Tricks: Number Theory, Complex Mode, Lists & Counting", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["i", "!", "()", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U10.S1"], actCategory: "DESMOS", prepProsLevel: 3 },
    "U10.S8": { unit: "U10", title: "Tricks: Circles, distance/midpoint & Stats Built-Ins", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U10.S4"], actCategory: "DESMOS", prepProsLevel: 2 }
  },

  assessments: [
    { id: "DIAG",  type: "diagnostic", title: "ACT Math Baseline Placement (20 Qs)", forms: ["A"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 25, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U0",    type: "unit", title: "Unit 0 Check: Playbook, Word Problems & Formulas", forms: ["A", "B"], openForms: ["A"], itemCount: 18, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U1",    type: "unit", title: "Unit 1 Check: Number & Quantity", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U2",    type: "unit", title: "Unit 2 Check: Essential Skills", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U3",    type: "unit", title: "Unit 3 Check: Linear & Systems", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U4",    type: "unit", title: "Unit 4 Check: Quadratics & Polys", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "CI1",   type: "checkin", title: "Cumulative Sprint 1 (Units 1–4)", forms: ["A", "B"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 22, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U5",    type: "unit", title: "Unit 5 Check: Functions & Logs", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U6",    type: "unit", title: "Unit 6 Check: Plane Geometry", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U7",    type: "unit", title: "Unit 7 Check: Circles, Conics & 3D", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "CI2",   type: "checkin", title: "Cumulative Sprint 2 (Units 5–7)", forms: ["A", "B"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 22, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U8",    type: "unit", title: "Unit 8 Check: Trigonometry", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 12, timed: true, timeLimitMinutes: 14, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U9",    type: "unit", title: "Unit 9 Check: Stats & Probability", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "U10",   type: "unit", title: "Unit 10 Check: Desmos Tips, Tricks & Hacks", forms: ["A", "B"], openForms: ["A"], itemCount: 16, timed: true, timeLimitMinutes: 16, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
    { id: "MOCK1", type: "mock-exam", title: "Enhanced ACT Math Mock Exam 1", forms: ["A", "B"], openForms: ["A"], itemCount: 45, timed: true, timeLimitMinutes: 50, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: { min: 1, max: 36, scoredCount: 41 } },
    { id: "FINAL", type: "final", title: "Enhanced ACT Math Capstone Mock", forms: ["A", "B"], openForms: [], itemCount: 45, timed: true, timeLimitMinutes: 50, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: { min: 1, max: 36, scoredCount: 41 } }
  ],

  readinessDomains: [
    { id: "N", label: "Number, Quantity & Essential Skills", units: ["U1", "U2"], finalItemCount: 12, isCore: true },
    { id: "A", label: "Algebra & Quadratics", units: ["U3", "U4"], finalItemCount: 10, isCore: true },
    { id: "F", label: "Functions & Logarithms", units: ["U5"], finalItemCount: 8, isCore: true },
    { id: "G", label: "Geometry & Trigonometry", units: ["U6", "U7", "U8"], finalItemCount: 9, isCore: true },
    { id: "S", label: "Statistics & Probability", units: ["U9"], finalItemCount: 6, isCore: false }
  ],

  placementRubric: {
    nextCourseLabel: "ACT Math 30+ Target Ready",
    readyOverallPct: 0.84,
    readyCoreDomainPct: 0.78,
    conditionalOverallPct: 0.70
  },

  attributionHtml: "Original Enhanced ACT Math curriculum and procedural drills by Vebert Does Math. ACT® is a registered trademark of ACT, Inc., which is not affiliated with this site."
};
```

---

## 3. Engine Implementation Contracts (`courses/act-math/engine.js`)
1. **Deterministic PRNG & Retry Cap:** Copy `hashSeed()` + `createRng()` from `03-platform-data-contracts-and-schemas.md` (zero `Math.random()`). Every rejection-sampling loop caps at `maxAttempts = 100` with a deterministic safe fallback tuple.
2. **Mobile No-Calculator Enforcement (v1.2.3):** Whenever `options.surface === "mobile"`, `Engine.generate()` MUST return `allowedTools: []` across all 62 skills and emit mental-math keypad answers or 4-choice/strategy tiles.
3. **Authentic Enhanced ACT Style & Official ACT Desmos Compliance (`02b-act-math-style-and-desmos-compliance.md`):**
   - **100% standalone 4-choice items** (`stimulus: null`), strictly ascending numeric choices or symmetric verbal/algebraic pairs, authentic ACT stem phrasing (*"in the standard $(x,y)$ coordinate plane"*, *"coordinate units"*, units in stems rather than bare choices, bold **not** / **must** / unit traps, and trailing `(Note: ...)` only for rare formulas, conversions, and scale caveats).
   - **Desktop `#calc` drawer** targets the official **ACT Testing Desmos** configuration (Degrees default, ACT restrictions active—never College Board SAT URL), with offline DEG scientific fallback.
   - **Zero prohibited ACT Desmos functions** (`sec`, `csc`, `cot`, inverse reciprocals, hyperbolic trig, `mad`, `cov`, `covp`, `tone`, `images`, `folders`, `notes`) taught as working commands; always use `1/sin`, `1/cos`, `1/tan`, and `arcsin(1/k)` workarounds, state Degrees vs. Radians on trig hints, and include the mandatory Complex Mode -> reset to Degrees warning.
4. **`MathTypes` & Grading:** Export `Rational`, `Complex`, `Polynomial`, `FactoredPoly`, `OrderedPair`, `SolutionSet`, and `Radical`. Return non-penalizing `{ status: "needs_format", nudgeCode: "needs_simplify" | "unfactored_gcf" | "unrationalized_denom" | "standard_form_required" }` when mathematically equivalent but unreduced.
5. **Numeric Counterexample Engine:** Probe `[2, 3, -2, 4, 5]` (explicitly skipping `0` and `1`) for inequivalent symbolic inputs.
6. **Live Step-by-Step Scratchpad (`checkIntermediateStep`):** Mounted on skills where `allowStepChecker === true` (strictly disabled on assessments), returning `"equivalent"`, `"mismatch"`, or neutral `"unparsed"` fallback.
7. **Upgraded `wordScaffold` Generator:** Populate `problem.wordScaffold` on all 14 `hasWordScaffold: true` skills (`U0.S5`, `U0.S6`, `U2.S1`, `U2.S2`, `U2.S4`, `U2.S5`, `U3.S4`, `U3.S5`, `U4.S6`, `U5.S5`, `U6.S6`, `U7.S5`, `U9.S2`, `U9.S5`), including at least 1 unit-trap/distractor tag in `cluePhrases[]` and a sanity check in Step 4.
8. **Enhanced ACT 4-Choice Distractor Builder & Unit 2+ Spiral Tail:** Every `choice` / `strategy` item and assessment item emits 4 distinct options mapped to `WATCHOUT_LABELS` (1 primary misconception, 1 partial/one-step-early value, 1 structural/sign/formula swap). Every Unit 2–10 `type: "unit"` assessment appends 3 deterministic prior-unit spiral items via `hashSeed(masterSeed + ":spiral:" + j)`.
9. **5 Prerequisite Refreshers (`Engine.getRefresher(id)`):** `REF.BEAST_FORMULAS`, `REF.FRAC_PCT`, `REF.LINEAR_FORMS`, `REF.QUAD_FACTOR`, `REF.RIGHT_TRI`.

---

## 4. Phased Copy-Paste Build Prompts

### Phase 2A — Config, Thin Shells & Units 0–4 Engine (28 Skills)
```text
Build Phase 2A of the ACT Math cartridge (`courses/act-math/`) on top of the existing `core/` v1.2.3 platform.

READ THESE SPECS FIRST:
- `docs/00-platform-core-spec.md` (v1.2.3)
- `docs/03-platform-data-contracts-and-schemas.md` (v1.2)
- `docs/01-act-math-architecture-prd.md`
- `docs/02-act-math-curriculum-blueprint.md`
- `docs/02b-act-math-style-and-desmos-compliance.md`
- `docs/03-act-math-engine-and-build-handoff.md`

DELIVERABLES:
1. `courses/act-math/course-config.js` (verbatim 11-unit, 62-skill v1.2.3 schema from `03-act-math-engine-and-build-handoff.md`, including `defaultAngleMode: "deg"`, `defaultTools: ["graphing-calc"]`, `allowToolsInPractice: true`, and `features.spiral`) + register in root `site-config.js`.
2. `courses/act-math/index.html`, `drill.html`, `manifest-desktop.json`, `manifest-drill.json`, and `service-worker.js` (`CACHE_NAME = "vdm-act-math-v1"`, relative `./` and `../../core/` paths only, bypassing cache for all cross-origin hosts including `www.desmos.com` and Apps Script). Ensure desktop `#calc` targets the official ACT Testing Desmos configuration (Degrees default, not College Board SAT URL).
3. `courses/act-math/engine.js`:
   - Deterministic Mulberry32 PRNG (zero `Math.random()`) + `maxAttempts = 100` guardrails.
   - `MathTypes` (`Rational`, `Complex`, `Polynomial`, `FactoredPoly`, `OrderedPair`, `SolutionSet`, `Radical`), `grade()` with `needs_format` nudges and `[2, 3, -2, 4, 5]` counterexamples, `checkIntermediateStep()` with `"unparsed"` fallback.
   - Strict v1.2.3 Mobile No-Calculator Rule (`allowedTools: []` on `options.surface === "mobile"`).
   - Strict `02b-act-math-style-and-desmos-compliance.md` item authoring: 100% standalone 4-choice items (`stimulus: null`), strictly ascending numeric choices or symmetric verbal pairs, authentic ACT phrasing ("in the standard (x,y) coordinate plane", "coordinate units", units in stem, bold **not** / **must** / unit traps, official `(Note: ...)` rules), and 3 engineered distractors tied to `WATCHOUT_LABELS`.
   - All 5 prerequisite refreshers (`REF.BEAST_FORMULAS`, `REF.FRAC_PCT`, `REF.LINEAR_FORMS`, `REF.QUAD_FACTOR`, `REF.RIGHT_TRI`).
   - Complete desktop + mobile generators for **Units 0–4 (28 skills: `U0.S1`–`U4.S6`)**, including `T-G-U-M` word-problem breakdown (`U0.S5`), English-to-math translation (`U0.S6`), upgraded `wordScaffold` payloads on all designated modeling skills, and Enhanced ACT archetypes (setup-only expressions, unitless dimensional analysis, closure/parity, repeating decimal cycles).

GATE CHECK: Fuzz 100 seeds × desktop + mobile across all 28 skills (`U0.S1`–`U4.S6`) in Node, confirming 100% canonical self-grade pass, 100% mobile keypad reachability, `allowedTools: []` on mobile, strictly ordered 4-choice distractors, and working `generateTwin()` uniqueness.
```

### Phase 2B — Units 5–10 Engine (34 Skills) & All 16 Seeded Assessments
```text
Complete `courses/act-math/engine.js` by implementing **Units 5–10 (34 skills: `U5.S1`–`U10.S8`)** and `generateAssessment(assessmentId, form)` for all 16 assessments (`DIAG`, `U0`–`U10`, `CI1`, `CI2`, `MOCK1`, `FINAL`) matching `02-act-math-curriculum-blueprint.md` and `02b-act-math-style-and-desmos-compliance.md`.

STRICT CHECKS:
- Unit 10 (`U10.S1`–`U10.S8`): Desktop mounts `allowedTools: ["graphing-calc"]` for live ACT Testing Desmos execution; mobile returns `allowedTools: []` with 4-choice/strategy syntax, command, and restriction/mode-trap drills. Strictly obey SY2026–2027 ACT Testing Desmos restrictions (Degrees default; `csc`/`sec`/`cot`/inverse reciprocals/`mad`/`cov`/`covp`/`tone`/folders/notes/images disabled; Complex Mode forces Radians without auto-reset; `Log Mode` not auto-enabled; no Matrix Calculator).
- Mirror Enhanced ACT archetypes across Units 5–9: two-part yes/no verification stems (`U5.S1`, `U5.S2`, `U5.S5`), setup-only trig & Law of Sines/Cosines (`U8.S1`, `U8.S3`), normal-curve 68% & shaded-tail `1 - q` (`U9.S1`), scatterplot fit adjustments & residuals (`U9.S2`), concentric arc proportions & inscribed 3D solids (`U7.S2`, `U7.S5`), and vector magnitude/direction (`U1.S5`, `U8.S1`).
- Every assessment item uses standalone 4-choice Enhanced ACT formatting (`stimulus: null`) with strictly ordered choices and `:retry:` prompt deduplication. Every Unit 2–10 `type: "unit"` assessment appends 3 deterministic prior-unit spiral items (`unitTestSpiralCount: 3`, `hashSeed(masterSeed + ":spiral:" + j)`).
- `U4.S5` generates >= 40% extraneous-root equations and ~15% `∅` cases; `U8.S1` emits exact reduced fractions on mobile; `U6`–`U9` emit clean `svgData` payloads matching the 6 custom visual renderers.
- Fuzz 100 seeds × desktop + mobile across ALL 62 skills + all 16 assessment forms in Node before finishing.
```

### Phase 2C — All 18 Guided Micro-Labs & 6 Custom Visuals (`widgets-course.js`)
```text
Build `courses/act-math/widgets-course.js` implementing all 18 Guided Micro-Labs (`U0.M1`, `U0.M2`, `U1.M1`–`U9.M1`, `U10.M1`, `U10.M2`) and 6 custom visual renderers (`angle-diagram`, `triangle-trig`, `circle-arc`, `solid-3d`, `matrix-grid`, `stats-plot`) specified in `02c-act-math-widgets-and-lessons-spec.md` and `02b-act-math-style-and-desmos-compliance.md`.

STRICT GUARDRAILS:
- Mount every lab inside `Widgets.createMicroLabShell()` from `../../core/widgets-core.js` with 3 curated missions per lab.
- `U10.M1` must accurately model ACT Testing Desmos (Degrees default, Complex Mode -> Radians trap without auto-reset, disabled reciprocal trig/stats/folders/notes); `U10.M2` must reflect unticked `Log Mode` on ACT exponential regressions.
- 100% CSS custom properties for SVG fills/strokes (zero hardcoded hex colors) for Light Mode, Dark Mode, and `@media print`.
- Click-first + keyboard-accessible controls (zero required dragging); collapsed "Try Your Own Numbers" drawer.
```

### Phase 2D — All 62 7-Part Lessons & Final QA Gate
```text
Author `courses/act-math/lessons-data.js` (with all 30 `WATCHOUT_LABELS`), `lessons-u0-u3.js` (22 skills: `U0.S1`–`U3.S6`), `lessons-u4-u6.js` (18 skills: `U4.S1`–`U6.S6`), and `lessons-u7-u10.js` (22 skills: `U7.S1`–`U10.S8`) matching `02c-act-math-widgets-and-lessons-spec.md` and `02b-act-math-style-and-desmos-compliance.md`.

STRICT GUARDRAILS:
- Every lesson meets all Assertion #3 floors: `whyItMatters` >= 35 words, `intuition` >= 55 words, 3–5 steps, >= 2 worked examples (`annotated` + `predict`), >= 1 trap with `numericProof`, `refresherCard.bullets` >= 3, and either a valid `microLabId` (18 skills) or `contrastCard` (44 skills + all `U10` skills).
- Include `errorDebugger` on all 22 designated high-trap skills and `wordScaffold` metadata on all 14 modeling skills.
- All worked examples mirror Enhanced ACT wording/notation (`02b`), every trig Desmos hint states Degrees vs. Radians, every Complex Mode hint includes clicking Degrees afterward, and zero prohibited ACT Desmos functions (`sec`, `csc`, `cot`, `mad`, `cov`, `covp`, `tone`, folders, notes) are taught as valid syntax.
- Run `node core/test-core.js courses/act-math` and resolve any failures until exit code 0 is achieved across all 6 assertions.
```
