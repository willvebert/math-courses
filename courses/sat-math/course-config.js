/**
 * Vebert Does Math — Digital SAT Math Course Configuration
 * File: courses/sat-math/course-config.js
 * Platform Core Target: v1.2.4 / v1.3.1 (10 Units · 56 Canonical Sub-Skills · 20 Micro-Labs · 16 Assessments / 41 Forms)
 */
(function (root) {
  "use strict";

  const CourseConfig = {
    id: "sat-math",
    subject: "test-prep",
    syncPrefix: "SATM",
    syncVersion: 1,
    title: "Digital SAT Math",
    shortTitle: "SAT Math",
    themeAccent: "#1d4ed8",
    defaultAngleMode: "deg",
    desmosUrl: "https://www.desmos.com/testing/collegeboard/graphing",

    lessonTemplate: "procedural",
    lessonLabels: {
      whyItMatters: "Why the Digital SAT Tests This",
      keyRule: "Algebra & Desmos Rule",
      steps: "Algebra & Desmos Hack Playbook",
      traps: "SAT Distractor Traps"
    },
    keypadPreset: "math",

    pacing: {
      defaultWeeks: 10,
      daysPerWeek: 5,
      dailyTargetMinutes: 40,
      stoppingNudgeMinutes: 35,
      defaultWeeklyGoal: "Complete 1 unit, drill Desmos hacks & run daily 5-min cumulative sprints"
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
      allowToolsInPractice: true,
      offlineCalcExtensions: [],
      hasPrintFRQPackets: false,
      hasTypedFRQPractice: false
    },

    // Practice-Only Desmos Tips & Tricks Tab (mounted inside #calc during Lessons & Practice; hidden on Assessments/Mocks)
    desmosGuides: [
      {
        id: "sat-desmos-shortcuts",
        category: "Speed Shortcuts",
        title: "Keyboard Speed Shortcuts & Wrench/Fraction Controls",
        trigger: "Any calculation, table entry, domain restriction, or decimal-to-fraction conversion in Bluebook Desmos.",
        syntax: "Ctrl+Alt+T (or type table) -> Insert (x1, y1) table\nShift+` (~) -> Regression tilde | / -> Fraction | ^ -> Exponent\nsqrt, cbrt, abs(...), <=, >=, pi, {a <= x <= b}\nClick circle-fraction icon on left of decimal output for exact a/b",
        verify: "Use Zoom Fit (magnifying glass beside table) and check Wrench Icon for Degrees vs. Radians.",
        trap: "Bluebook Desmos resets to Degrees on every reload — always check the wrench before typing radian trig."
      },
      {
        id: "sat-desmos-core-solve",
        category: "Hack Pack 1 (U0.S4)",
        title: "Variable Swap, Implicit Systems, Tables & Overlap",
        trigger: "Solving 1-variable equations, Ax + By = C or nonlinear systems, equivalent expressions, or integer thresholds.",
        syntax: "Replace p, t, n -> x, then graph y = LHS and y = RHS\nImplicit systems: type 3x - 5y = 14 and y = 2x^2 - 7 verbatim\nDefine f(x) = ..., then Gear -> Convert to Table\nPlot choice coordinates (a, b) on inequality graphs",
        verify: "Click every gray dot (intersections, zeros, vertex) and pan/zoom so no second root is off-screen.",
        trap: "Typing a non-x letter like 3p + 7 = 19 prompts a slider p = 1 instead of solving — rename to x or use tilde (~)."
      },
      {
        id: "sat-desmos-sliders-constants",
        category: "Hack Pack 2 (U0.S6)",
        title: "Sliders, Unknown Constants (k) & Parametric Tracing",
        trigger: "No-solution / infinite-solution linear systems, tangent parabolas, or parametric choice forms like (r, 3 - 3r).",
        syntax: "kx + 4y = 12 and 6x + 8y = 15 -> Add Slider k\nSweep k until parallel (0 sol), overlap (inf sol), or tangent (1 pt)\nParametric choices: plot (r, 3 - 3r) with slider r\nContext bounds: append {x >= 0}",
        verify: "Confirm the dot rides along the line for multiple slider values, or confirm tangency touches at exactly 1 gray dot.",
        trap: "Default slider bounds [-10, 10] can hide larger constant answers — click the slider endpoints to widen bounds or set step = 1."
      },
      {
        id: "sat-desmos-regressions",
        category: "Hack Pack 3 (U0.S5)",
        title: "Tilde Direct-Solve, Auto-Fit, List Identity & Bracket Systems",
        trigger: "Off-screen roots, tables of points, 'true for all x' constant identities, or 2-3 equation constant systems.",
        syntax: "Direct solve (zero zoom): LHS(x1) ~ RHS(x1) {x1 > 0}\nTable fit: y1 ~ m*x1 + b | y1 ~ a(x1-h)^2 + k | y1 ~ a*b^{x1} + c\nIdentity constants: x1 = [1...10], then LHS(x1) ~ RHS(x1)\nBracket system: [2x1 + 3y1, x1 - y1] ~ [12, 4]\nChoice list test: L = [A, B, C, D], then f(L)",
        verify: "For identities, type LHS(x1) - RHS(x1) and confirm every entry equals 0 (and R^2 = 1).",
        trap: "Never use plain x or y in a tilde (~) regression — add a subscript (x1, y1) or parameter letter, and always check residuals for fake least-squares fits."
      },
      {
        id: "sat-desmos-utilities-selector",
        category: "Hack Pack 4 (U0.S6)",
        title: "Implicit Circles, Frequency Stats, Percents & When to Put Desmos Down",
        trigger: "Expanded circle equations, frequency-table mean/median/SD, percent sentences, or fast mental-shortcut items.",
        syntax: "Circle: type x^2 + y^2 + Dx + Ey = F; click top/bottom A, B -> midpoint(A,B), distance(A,B)/2\nFreq table: D = repeat(V, F) -> mean(D), median(D), stdev(D)\nMissing mean: mean([12, 15, 19, x1]) ~ 16\nPercents: 162% of 405 | p% of 80 ~ 52",
        verify: "Put Desmos DOWN for 3-sec hand shortcuts: Vieta -b/a and c/a, parallel ratio a1/a2 = b1/b2, literal 'in terms of', cofunction sin x = cos(90-x), and scope of inference.",
        trap: "Remember stdev(L) is sample SD while stdevp(L) is population SD; for SAT comparisons, use the same function on both sets."
      }
    ],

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
      "U0.S1", "U0.S2", "U0.S3", "U0.S4", "U0.S5", "U0.S6", "U0.S7",
      "U1.S1", "U1.S2", "U1.S3", "U1.S4", "U1.S5", "U1.S6",
      "U2.S1", "U2.S2", "U2.S3", "U2.S4", "U2.S5",
      "U3.S1", "U3.S2", "U3.S3", "U3.S4", "U3.S5", "U3.S6",
      "U4.S1", "U4.S2", "U4.S3", "U4.S4", "U4.S5", "U4.S6", "U4.S7",
      "U5.S1", "U5.S2", "U5.S3", "U5.S4", "U5.S5", "U5.S6",
      "U6.S1", "U6.S2", "U6.S3", "U6.S4", "U6.S5",
      "U7.S1", "U7.S2", "U7.S3", "U7.S4", "U7.S5",
      "U8.S1", "U8.S2", "U8.S3", "U8.S4", "U8.S5",
      "U9.S1", "U9.S2", "U9.S3", "U9.S4"
    ],

    skills: {
      // Unit 0: Digital SAT Playbook, Desmos Hacks & Word-Problem Deconstruction (7)
      "U0.S1": { unit: "U0", title: "Adaptive 2-Module Pacing, Two-Pass Strategy & Choice Elimination", satDomain: "META", satLevel: 1, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [] },
      "U0.S2": { unit: "U0", title: "Student-Produced Response (SPR) Formatting & Precision Rules", satDomain: "META", satLevel: 1, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U0.M1", prereqs: ["REF.SPR_RULES"] },
      "U0.S3": { unit: "U0", title: "Backsolving, Plugging In Numbers & Target-Quantity Traps", satDomain: "META", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [] },
      "U0.S4": { unit: "U0", title: "Desmos Core Hacks: Variable Swap, Intersections, Tables & Overlap", satDomain: "META", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U0.M2", prereqs: ["REF.DESMOS_HACKS"] },
      "U0.S5": { unit: "U0", title: "Desmos Regression & List Hacks: Auto-Fit, Tilde Solve (~), x1=[1...10] & Bracket Systems", satDomain: "META", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U0.M3", prereqs: ["U0.S4", "REF.DESMOS_HACKS"] },
      "U0.S6": { unit: "U0", title: "Desmos Power Toolkit & Method Gate: Sliders, Circles, Stats (repeat), Percents & When to Put Desmos Down", satDomain: "META", satLevel: 3, itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S5"] },
      "U0.S7": { unit: "U0", title: "Breaking Down SAT Word Problems: Target-First Deconstruction, Phrase Translation & Sanity Checks", satDomain: "META", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U0.M4", hasWordScaffold: true, prereqs: ["REF.WORD_TRANSLATE"] },

      // Unit 1: Linear Equations, Functions, Inequalities & Absolute Value (6)
      "U1.S1": { unit: "U1", title: "Linear Equations, Clearing Fractions & Solving for ax + b", satDomain: "ALG", satLevel: 1, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["REF.FRAC_PCT", "U0.S4"] },
      "U1.S2": { unit: "U1", title: "Slope, Intercepts, Parallel/Perpendicular Lines & Axis-Scale Traps", satDomain: "ALG", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-8", microLabId: "U1.M1", prereqs: ["U1.S1"] },
      "U1.S3": { unit: "U1", title: "Writing & Interpreting Linear Models (y = mx + b & Ax + By = C)", satDomain: "ALG", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, hasWordScaffold: true, prereqs: ["U1.S2", "U0.S7"] },
      "U1.S4": { unit: "U1", title: "Linear Equations with Constants: No Solution vs. Infinite Solutions", satDomain: "ALG", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["U1.S1"] },
      "U1.S5": { unit: "U1", title: "Linear Inequalities & 2D Shaded Regions", satDomain: "ALG", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U1.M2", prereqs: ["U1.S2"] },
      "U1.S6": { unit: "U1", title: "Absolute Value Equations & Desmos V-Graph Intersections", satDomain: "ALG", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["U1.S1", "U0.S4"] },

      // Unit 2: Systems of Linear Equations & Parameter Traps (5)
      "U2.S1": { unit: "U2", title: "Solving Linear Systems: Desmos Intersection, Bracket Regression & Elimination", satDomain: "ALG", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-8", microLabId: null, prereqs: ["U1.S1", "U0.S5"] },
      "U2.S2": { unit: "U2", title: "Linear System Word Problems (Value, Ticket & Mixture Models)", satDomain: "ALG", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U2.S1", "U0.S7"] },
      "U2.S3": { unit: "U2", title: "Systems with Constants (k, a, b): No Solution & Infinite Solutions", satDomain: "ALG", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "custom", microLabId: "U2.M1", prereqs: ["U1.S4", "U2.S1"] },
      "U2.S4": { unit: "U2", title: "Systems of Linear Inequalities & Feasible-Region Testing", satDomain: "ALG", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U2.M2", hasWordScaffold: true, prereqs: ["U1.S5", "U0.S7"] },
      "U2.S5": { unit: "U2", title: "Desmos vs. Algebra Strategy: Linear & Systems Fast-Path Selector", satDomain: "ALG", satLevel: 3, itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U2.S3", "U0.S6"] },

      // Unit 3: Equivalent Expressions, Exponents, Radicals & Polynomials (6)
      "U3.S1": { unit: "U3", title: "Polynomial Operations, Factoring & Difference of Squares", satDomain: "ADV", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["REF.QUAD_TOOLKIT"] },
      "U3.S2": { unit: "U3", title: "Equivalent Expressions: Desmos Graph-Overlap, List Identity (x1=[1...10]) & Multi-Choice Lists", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U3.M1", prereqs: ["U3.S1", "U0.S5"] },
      "U3.S3": { unit: "U3", title: "Laws of Exponents, Rational Exponents & Same-Base Equations", satDomain: "ADV", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["REF.FRAC_PCT"] },
      "U3.S4": { unit: "U3", title: "Radical & Rational Equations (Extraneous Solution Traps)", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "custom", microLabId: "U3.M2", prereqs: ["U3.S1", "U3.S3"] },
      "U3.S5": { unit: "U3", title: "Literal Equations ('Isolate a Variable in Terms of Others')", satDomain: "ADV", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U1.S1"] },
      "U3.S6": { unit: "U3", title: "Polynomial Factors, Zeros & Remainder Theorem (p(c) = 0)", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U3.S1", "U0.S4"] },

      // Unit 4: Quadratics, Parabolas, Discriminants & Nonlinear Systems (7)
      "U4.S1": { unit: "U4", title: "Solving Quadratics: Factoring, Quadratic Formula & Desmos Zeros/Tilde", satDomain: "ADV", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-10", microLabId: null, prereqs: ["U3.S1", "REF.QUAD_TOOLKIT"] },
      "U4.S2": { unit: "U4", title: "Quadratic Forms (Standard, Vertex, Factored) & Reading Constants", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U4.S1"] },
      "U4.S3": { unit: "U4", title: "Vieta's Formulas (Sum -b/a, Product c/a) & Vertex Symmetry", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U4.S1"] },
      "U4.S4": { unit: "U4", title: "The Discriminant (b^2 - 4ac) & Constant k Solution Counts", satDomain: "ADV", satLevel: 4, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "custom", microLabId: "U4.M1", prereqs: ["U4.S1", "REF.QUAD_TOOLKIT"] },
      "U4.S5": { unit: "U4", title: "Nonlinear Systems (Line-Parabola Intersections & Tangency)", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "coord-10", microLabId: null, prereqs: ["U2.S1", "U4.S4"] },
      "U4.S6": { unit: "U4", title: "Desmos Quadratic Regression (y1 ~ ax1^2 + bx1 + c) & Bracket Conditions from Tables", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: "U4.M2", prereqs: ["U4.S2", "U0.S5"] },
      "U4.S7": { unit: "U4", title: "Quadratic Strategy: Factor vs. Vieta vs. Discriminant vs. Desmos", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U4.S3", "U4.S4", "U4.S6"] },

      // Unit 5: Functions, Transformations & Exponential Models (6)
      "U5.S1": { unit: "U5", title: "Function Notation, Evaluation, Compositions & Graphs", satDomain: "ADV", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U1.S2", "U0.S4"] },
      "U5.S2": { unit: "U5", title: "Function Translations & Reflections (f(x - h) + k, -f(x))", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: "U5.M1", prereqs: ["U5.S1"] },
      "U5.S3": { unit: "U5", title: "Exponential Growth & Decay Models (a(1 ± r)^t) vs. Linear Change", satDomain: "ADV", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U1.S3", "U0.S7"] },
      "U5.S4": { unit: "U5", title: "Rewriting Exponential Time Periods (t/n, kt) & Equivalent Rates", satDomain: "ADV", satLevel: 4, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "^"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U5.M2", prereqs: ["U5.S3", "U3.S3"] },
      "U5.S5": { unit: "U5", title: "Exponential Equations, Asymptotes & Desmos Regression (y1 ~ ab^{x1} + c)", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: null, prereqs: ["U5.S3", "U0.S5"] },
      "U5.S6": { unit: "U5", title: "Nonlinear Word Problems & Context Domain Constraints", satDomain: "ADV", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, hasWordScaffold: true, prereqs: ["U4.S2", "U5.S3", "U0.S7"] },

      // Unit 6: Ratios, Rates, Unit Conversions & Percentages (5)
      "U6.S1": { unit: "U6", title: "Ratios, Proportions & Part-to-Part vs. Part-to-Whole", satDomain: "PSDA", satLevel: 1, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["REF.FRAC_PCT", "U0.S7"] },
      "U6.S2": { unit: "U6", title: "Multi-Step Unit Conversions & Squared/Cubed Units", satDomain: "PSDA", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U6.S1"] },
      "U6.S3": { unit: "U6", title: "Percentages, Percent Change & Reverse Percentages", satDomain: "PSDA", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["REF.FRAC_PCT", "U0.S7"] },
      "U6.S4": { unit: "U6", title: "Successive Percent Changes & Multi-Variable Percent Chains", satDomain: "PSDA", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U6.M1", hasWordScaffold: true, prereqs: ["U6.S3"] },
      "U6.S5": { unit: "U6", title: "Density (D = m/V), Average Speed & Proportional Scaling", satDomain: "PSDA", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U6.S1", "U6.S2"] },

      // Unit 7: Data Distributions, Desmos Stats, Probability & Inference (5)
      "U7.S1": { unit: "U7", title: "Mean, Median, Range & Desmos List/Frequency Stats (repeat & Missing-Value ~)", satDomain: "PSDA", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U7.M1", hasWordScaffold: true, prereqs: ["U0.S6"] },
      "U7.S2": { unit: "U7", title: "Standard Deviation Comparison, Box Plots, Histograms & Outliers", satDomain: "PSDA", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U7.M2", prereqs: ["U7.S1"] },
      "U7.S3": { unit: "U7", title: "Two-Variable Scatterplots, Best-Fit Models & Residuals", satDomain: "PSDA", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, hasWordScaffold: true, prereqs: ["U1.S3", "U0.S5"] },
      "U7.S4": { unit: "U7", title: "Two-Way Tables, Relative Frequency & Conditional Probability", satDomain: "PSDA", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: null, hasWordScaffold: true, prereqs: ["U6.S1", "U0.S7"] },
      "U7.S5": { unit: "U7", title: "Sampling Bias, Margin of Error & Scope of Statistical Claims", satDomain: "PSDA", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U7.S1"] },

      // Unit 8: Lines, Angles, Triangles & Trigonometry (5)
      "U8.S1": { unit: "U8", title: "Intersecting Lines, Parallel Transversals & Triangle Angles", satDomain: "GEO", satLevel: 2, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["REF.GEO_TRIG"] },
      "U8.S2": { unit: "U8", title: "Triangle Congruence, Similarity & Scale Ratios (k vs. k^2)", satDomain: "GEO", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U6.S1", "U8.S1"] },
      "U8.S3": { unit: "U8", title: "Pythagorean Theorem, Triples & Special Right Triangles", satDomain: "GEO", satLevel: 2, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "√"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["REF.SAT_REF_SHEET", "REF.GEO_TRIG"] },
      "U8.S4": { unit: "U8", title: "Right-Triangle Trig (SOHCAHTOA), Similar-Triangle Trig & Cofunctions", satDomain: "GEO", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U8.M1", prereqs: ["U8.S2", "U8.S3"] },
      "U8.S5": { unit: "U8", title: "Radians, Degree-Radian Conversion & Special-Angle Trig", satDomain: "GEO", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "π", "√"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U8.S4", "REF.SAT_REF_SHEET"] },

      // Unit 9: Circles, Area, Volume & Hard Module 2 Synthesis (4)
      "U9.S1": { unit: "U9", title: "Circle Equations: Standard Form, Completing the Square & Desmos Implicit Circles", satDomain: "GEO", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: true, printVisual: "custom", microLabId: "U9.M1", prereqs: ["U4.S2", "U0.S6"] },
      "U9.S2": { unit: "U9", title: "Arc Length, Sector Area, Central/Inscribed Angles & Tangents", satDomain: "GEO", satLevel: 3, itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "π", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U8.S5", "REF.SAT_REF_SHEET"] },
      "U9.S3": { unit: "U9", title: "2D Area, 3D Surface Area, Volume (Reference Solids) & k^3 Scaling", satDomain: "GEO", satLevel: 3, itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "custom", microLabId: "U9.M2", hasWordScaffold: true, prereqs: ["U8.S2", "REF.SAT_REF_SHEET"] },
      "U9.S4": { unit: "U9", title: "Master Desmos Hacks & Hard Module 2 Synthesis Selector", satDomain: "META", satLevel: 4, itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S6", "U2.S5", "U4.S7"] }
    },

    assessments: [
      { id: "DIAG",  type: "diagnostic", title: "Placement Diagnostic", forms: ["A"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 30, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U0",    unitId: "U0", type: "unit", title: "Unit 0 Check: Playbook, Desmos Hacks & Word Problems", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U1",    unitId: "U1", type: "unit", title: "Unit 1 Check: Linear Core", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U2",    unitId: "U2", type: "unit", title: "Unit 2 Check: Systems & Constants", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U3",    unitId: "U3", type: "unit", title: "Unit 3 Check: Expressions & Polynomials", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "CI1",   type: "checkin", title: "Cumulative Sprint 1 (Units 0–3)", forms: ["A", "B"], openForms: ["A"], itemCount: 22, timed: true, timeLimitMinutes: 35, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U4",    unitId: "U4", type: "unit", title: "Unit 4 Check: Quadratics", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 16, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U5",    unitId: "U5", type: "unit", title: "Unit 5 Check: Functions & Exponentials", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U6",    unitId: "U6", type: "unit", title: "Unit 6 Check: Ratios & Percents", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "CI2",   type: "checkin", title: "Cumulative Sprint 2 (Units 4–6)", forms: ["A", "B"], openForms: ["A"], itemCount: 22, timed: true, timeLimitMinutes: 35, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U7",    unitId: "U7", type: "unit", title: "Unit 7 Check: Data & Statistics", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U8",    unitId: "U8", type: "unit", title: "Unit 8 Check: Angles & Trigonometry", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "U9",    unitId: "U9", type: "unit", title: "Unit 9 Check: Circles, 3D & Module 2", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 12, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      { id: "MOD2H", type: "checkin", title: "Hard Module 2 Gauntlet (Band 6–7)", forms: ["A", "B"], openForms: ["A"], itemCount: 22, timed: true, timeLimitMinutes: 35, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null },
      {
        id: "MOCK1", type: "mock-exam", title: "Full Digital SAT Math Mock 1",
        forms: ["A", "B"], openForms: ["A"], itemCount: 44, timed: true, timeLimitMinutes: 70,
        extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"],
        sections: [
          { id: "M1", title: "Math Module 1 (35 min)", itemStart: 1, itemEnd: 22, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: true, instructions: "Bluebook Desmos is permitted. Advancing to Module 2 locks Module 1." },
          { id: "M2", title: "Math Module 2 (35 min)", itemStart: 23, itemEnd: 44, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: false, instructions: "Bluebook Desmos is permitted. Check target quantities and SPR formatting before submitting." }
        ],
        scoreScale: {
          min: 200,
          max: 800,
          step: 10,
          bandHalfWidth: 20,
          scoredCount: 40,
          label: "Estimated Digital SAT Math Score Band",
          anchors: [
            [0.00, 200], [0.10, 270], [0.20, 330], [0.30, 390], [0.40, 440],
            [0.50, 500], [0.60, 560], [0.70, 620], [0.80, 680], [0.88, 730],
            [0.94, 770], [0.98, 790], [1.00, 800]
          ]
        }
      },
      {
        id: "FINAL", type: "final", title: "Cumulative Digital SAT Math Final",
        forms: ["A", "B"], openForms: [], itemCount: 44, timed: true, timeLimitMinutes: 70,
        extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"],
        sections: [
          { id: "M1", title: "Math Module 1 (35 min)", itemStart: 1, itemEnd: 22, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: true, instructions: "Bluebook Desmos is permitted. Advancing to Module 2 locks Module 1." },
          { id: "M2", title: "Math Module 2 (35 min)", itemStart: 23, itemEnd: 44, allowedTools: ["graphing-calc"], timeLimitMinutes: 35, lockOnAdvance: false, instructions: "Bluebook Desmos is permitted. Check target quantities and SPR formatting before submitting." }
        ],
        scoreScale: {
          min: 200,
          max: 800,
          step: 10,
          bandHalfWidth: 20,
          scoredCount: 40,
          label: "Estimated Digital SAT Math Score Band",
          anchors: [
            [0.00, 200], [0.10, 270], [0.20, 330], [0.30, 390], [0.40, 440],
            [0.50, 500], [0.60, 560], [0.70, 620], [0.80, 680], [0.88, 730],
            [0.94, 770], [0.98, 790], [1.00, 800]
          ]
        }
      }
    ],

    readinessDomains: [
      { id: "ALG",  label: "Algebra", units: ["U1", "U2"], finalItemCount: 15, isCore: true },
      { id: "ADV",  label: "Advanced Math", units: ["U3", "U4", "U5"], finalItemCount: 15, isCore: true },
      { id: "PSDA", label: "Problem-Solving & Data Analysis", units: ["U6", "U7"], finalItemCount: 7, isCore: true },
      { id: "GEO",  label: "Geometry & Trigonometry", units: ["U8", "U9"], finalItemCount: 7, isCore: true }
    ],

    placementRubric: {
      nextCourseLabel: "700+ Digital SAT Math Ready",
      readyOverallPct: 0.86,
      readyCoreDomainPct: 0.80,
      conditionalOverallPct: 0.73
    },

    attributionHtml: "Original Digital SAT Math curriculum aligned to College Board Math Specifications; mathematical foundations informed by OpenStax (CC BY 4.0). SAT® is a registered trademark of the College Board, which is not affiliated with this site."
  };

  // Hydrate units[].skills[] from canonical skillOrder + skills map for /core/ v1.3.x runtime compatibility
  const unitMap = new Map(CourseConfig.units.map((u) => {
    u.skills = [];
    return [u.id, u];
  }));
  for (const skId of CourseConfig.skillOrder) {
    const sk = CourseConfig.skills[skId];
    if (!sk) continue;
    const u = unitMap.get(sk.unit);
    if (u) {
      u.skills.push(Object.assign({ id: skId }, sk));
    }
  }

  root.CourseConfig = CourseConfig;
})(typeof window !== "undefined" ? window : globalThis);
