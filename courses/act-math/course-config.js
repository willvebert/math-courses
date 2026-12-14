/**
 * Vebert Does Math — ACT Math Skills Course Configuration
 * File: courses/act-math/course-config.js
 * Platform Core Target: v1.2.3+ / v1.3.1 (11 Units · 62 Canonical Sub-Skills · 16 Assessments)
 */
(function (root) {
  "use strict";

  const CourseConfig = {
    id: "act-math",
    subject: "test-prep",
    syncPrefix: "ACTM",
    syncVersion: 1,
    title: "ACT Math Skills",
    shortTitle: "ACT Math",
    themeAccent: "#1d4ed8",
    defaultAngleMode: "deg",
    desmosUrl: "https://www.desmos.com/testing/digital-act/graphing",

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
      testFormatToggle: true,
      defaultTools: ["graphing-calc"],
      allowToolsInPractice: true
    },

    desmosGuides: [
      {
        id: "act-desmos-degrees",
        category: "Setup & Modes",
        title: "Degrees Default & Radians Switch",
        trigger: "Any trig problem using sin, cos, or tan (with degrees vs. pi radians).",
        syntax: "Wrench Menu -> Degrees (ACT default)\nSwitch to Radians ONLY if pi or 'radians' appears.",
        verify: "Check sin(30) = 0.5 in Degrees, or sin(pi/6) = 0.5 in Radians.",
        trap: "ACT Testing Desmos opens in Degrees (unlike SAT Desmos). Turning Complex Mode ON forces Radians and does NOT auto-reset to Degrees when turned OFF."
      },
      {
        id: "act-desmos-reciprocal-trig",
        category: "Trig Workarounds",
        title: "Reciprocal Trig (Disabled Commands)",
        trigger: "Prompt asks for cosecant, secant, cotangent, or inverse reciprocals.",
        syntax: "1/sin(theta)\n1/cos(theta)\n1/tan(theta)\narcsin(1/k)",
        verify: "Confirm angle mode (Degrees vs. Radians) before reading the decimal.",
        trap: "ACT Testing Desmos disables csc, sec, cot, arccsc, arcsec, and arccot. Always enter 1/sin, 1/cos, 1/tan."
      },
      {
        id: "act-desmos-split-graph",
        category: "Equation Solving",
        title: "Split-Graph Intersection vs. Tilde (~)",
        trigger: "Solving a single-variable equation or finding all real solutions.",
        syntax: "y = LHS(x)\ny = RHS(x)\n// Swap non-x letters (a, p, t) to x first",
        verify: "Click every gray intersection dot; read the x-coordinate.",
        trap: "Using LHS ~ RHS finds only ONE solution on multi-root equations (quadratics, absolute value, radicals)."
      },
      {
        id: "act-desmos-sliders",
        category: "Systems & Parameters",
        title: "Parameter Sliders & Half-Plane Overlap",
        trigger: "System of inequalities or unknown constant k for parallel/tangent lines.",
        syntax: "y > 2x - 3\ny <= -x + 4\n// Add slider for k to match no-solution or tangent condition",
        verify: "Test a point inside the double-shaded region in both original inequalities.",
        trap: "Typing a letter like p or t without replacing it with x prompts a slider instead of graphing."
      },
      {
        id: "act-desmos-regression",
        category: "Regressions (~)",
        title: "Table Regressions & Exponential Log Mode",
        trigger: "Given data points or a table asking for a linear, quadratic, or exponential model.",
        syntax: "+ -> Table (enter x1, y1)\ny1 ~ m*x1 + b\ny1 ~ a*b^x1",
        verify: "Check R^2 = 1 for exact fits and confirm the curve passes through every table dot.",
        trap: "On ACT Testing Desmos, the Log Mode checkbox is NOT auto-enabled for exponential regressions."
      },
      {
        id: "act-desmos-complex-reset",
        category: "Number & Complex",
        title: "Complex Mode (i) + Mandatory Degrees Reset",
        trigger: "Multiplying or dividing complex numbers (a + bi)/(c + di).",
        syntax: "Wrench -> Complex Mode ON\n(3 + 4i)/(1 - 2i)\n// Click fraction toggle, then Wrench -> Complex OFF -> Degrees!",
        verify: "Confirm sin(30) = 0.5 after turning Complex Mode OFF.",
        trap: "Turning Complex Mode OFF leaves Desmos stuck in Radians unless you manually click Degrees."
      },
      {
        id: "act-desmos-matrices-lists",
        category: "Matrices & Counting",
        title: "Row-by-Row Lists, lcm/gcd & nCr/nPr",
        trigger: "Matrix add/subtract/scale, GCF/LCM, remainder mod, or counting problems.",
        syntax: "[10, -13, -8, 11] - [-9, -17, -8, 14]\nlcm(12, 18), gcd(48, 72), mod(100, 7)\nnCr(10, 3), nPr(8, 3)",
        verify: "Check dimensions (m x n) before multiplying; compute 2x2 det ad - bc directly.",
        trap: "ACT Testing Desmos has no Matrix Calculator tool. Use lists for entrywise operations and hand/handheld for products."
      },
      {
        id: "act-desmos-geo-stats",
        category: "Geometry & Stats",
        title: "Circles, distance/midpoint & Active Stats",
        trigger: "General circle equations, coordinate distance/midpoint, or data summary stats.",
        syntax: "x^2 + y^2 - 6x + 4y = 12\ndistance((-2, 5), (4, -3))\nmidpoint((-2, 5), (4, -3))\nL = [12, 15, 18, 22]; mean(L); median(L); stdev(L)",
        verify: "Click circle extrema dots to confirm center and radius.",
        trap: "ACT Testing Desmos disables mad, cov, covp, folders, notes, and images. Stick to confirmed stats commands."
      }
    ],

    units: [
      { id: "U0",  number: 0,  title: "ACT Playbook, Word Problems & Desmos Setup", estimatedDays: 6, defaultWatchOuts: ["misread_target_expression", "word_unit_mismatch", "desmos_tilde_single_root"] },
      { id: "U2",  number: 1,  title: "Core Essential Skills: Rates, Ratios & Percents", estimatedDays: 4, defaultWatchOuts: ["percent_change_wrong_base", "avg_speed_arithmetic_mean"] },
      { id: "U3",  number: 2,  title: "Linear Algebra, Systems & Desmos Sliders", estimatedDays: 5, defaultWatchOuts: ["std_form_slope_sign", "ineq_neg_divide_no_flip"] },
      { id: "U6",  number: 3,  title: "Plane Geometry: Angles, Triangles & Polygons", estimatedDays: 5, defaultWatchOuts: ["scale_factor_area_unsq", "polygon_angle_formula_off"] },
      { id: "U9",  number: 4,  title: "Statistics, Counting, Probability & Desmos Stats", estimatedDays: 5, defaultWatchOuts: ["conditional_prob_grand_total", "perm_vs_comb_order"] },
      { id: "U4",  number: 5,  title: "Expressions, Quadratics, Polynomials & Equivalence", estimatedDays: 5, defaultWatchOuts: ["freshmans_dream_square", "extraneous_root_unchecked"] },
      { id: "U5",  number: 6,  title: "Functions, Exponentials, Logs & Regressions", estimatedDays: 5, defaultWatchOuts: ["horizontal_shift_sign_flip", "log_exp_base_swap"] },
      { id: "U7",  number: 7,  title: "Coordinate Geometry, Circles, Conics & 3D Solids", estimatedDays: 4, defaultWatchOuts: ["circle_radius_not_squared", "diameter_used_as_radius"] },
      { id: "U1",  number: 8,  title: "Number & Quantity (30+ Tier): Radicals, Complex & Matrices", estimatedDays: 4, defaultWatchOuts: ["abs_missing_neg_branch", "imaginary_power_cycle", "desmos_complex_radian_trap"] },
      { id: "U8",  number: 9,  title: "Trigonometry (30+ Tier)", estimatedDays: 4, defaultWatchOuts: ["sohcahtoa_wrong_ref_angle", "trig_period_formula_swap"] },
      { id: "U10", number: 10, title: "Test-Day Speed Capstone: Beast Formula Drill", estimatedDays: 3, defaultWatchOuts: ["desmos_complex_radian_trap", "desmos_tilde_single_root"] }
    ],

    skillOrder: [
      "U0.S1", "U0.S2", "U0.S3", "U10.S1", "U10.S2", "U0.S5", "U0.S6",
      "U2.S1", "U2.S2", "U2.S3", "U2.S4", "U2.S5",
      "U3.S1", "U3.S2", "U3.S3", "U3.S4", "U3.S5", "U3.S6", "U10.S3",
      "U6.S1", "U6.S2", "U6.S3", "U6.S4", "U6.S5", "U6.S6",
      "U9.S1", "U9.S2", "U9.S3", "U9.S4", "U9.S5", "U10.S8",
      "U4.S1", "U4.S2", "U4.S3", "U4.S4", "U4.S5", "U4.S6", "U10.S5",
      "U5.S1", "U5.S2", "U5.S3", "U5.S4", "U5.S5", "U5.S6", "U10.S4", "U10.S6",
      "U7.S1", "U7.S2", "U7.S3", "U7.S4", "U7.S5",
      "U1.S1", "U1.S2", "U1.S3", "U1.S4", "U1.S5", "U10.S7",
      "U8.S1", "U8.S2", "U8.S3", "U8.S4",
      "U0.S4"
    ],

    skills: {
      // Unit 0: ACT Playbook, Word Problems & Formulas (6)
      "U0.S1": { unit: "U0", title: "Enhanced ACT Pacing & Two-Pass Strategy", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "%", ":"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U0.M1", prereqs: [], actCategory: "META", prepProsLevel: 1 },
      "U0.S2": { unit: "U0", title: "Back-Solving & Plugging In Numbers", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "x", "="], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [], actCategory: "META", prepProsLevel: 1 },
      "U0.S3": { unit: "U0", title: "Smart Calculator & Graphing Shortcuts", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [], actCategory: "META", prepProsLevel: 2 },
      "U0.S4": { unit: "U10", title: "Rapid Formula Recall (The Beast Drill)", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", "^", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: [], actCategory: "META", prepProsLevel: 2 },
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

      // Folded Desmos Skills (mapped just-in-time into matching units; hidden on Paper ACT mobile drills)
      "U10.S1": { unit: "U0", title: "Tips: ACT Desmos Setup, Modes & Keyboard Speed", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["()", ",", "%", ":"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: "U10.M1", prereqs: ["U0.S3"], actCategory: "DESMOS", prepProsLevel: 1 },
      "U10.S2": { unit: "U0", title: "Hacks: Equation Solving (Split-Graph vs. Tilde ~)", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["x", "y", "=", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U10.S1"], actCategory: "DESMOS", prepProsLevel: 1 },
      "U10.S3": { unit: "U3", title: "Hacks: Systems, Half-Planes & Parameter Sliders", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "<", ">"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U10.S2", "U3.S5"], actCategory: "DESMOS", prepProsLevel: 2 },
      "U10.S4": { unit: "U5", title: "Tricks: Gray Dots, Function Notation & Tables", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U10.S1", "U5.S1"], actCategory: "DESMOS", prepProsLevel: 2 },
      "U10.S5": { unit: "U4", title: "Hacks: 3-Way Equivalence & Literal Rearranging", itemSource: "procedural", mobileMode: "strategy", keypadPreset: "math", keypadRow: ["x", "y", "^", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U10.S2", "U4.S1"], actCategory: "DESMOS", prepProsLevel: 2 },
      "U10.S6": { unit: "U5", title: "Hacks: Table Regressions & Multi-Constant ~", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "^", "()"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "table", microLabId: "U10.M2", prereqs: ["U10.S4", "U5.S5"], actCategory: "DESMOS", prepProsLevel: 3 },
      "U10.S7": { unit: "U1", title: "Tricks: Number Theory, Complex Mode, Lists & Counting", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["i", "!", "()", ","], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U10.S1", "U1.S4"], actCategory: "DESMOS", prepProsLevel: 3 },
      "U10.S8": { unit: "U9", title: "Tricks: Circles, distance/midpoint & Stats Built-Ins", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["()", ",", "x", "y"], allowedTools: ["graphing-calc"], allowToolsInPractice: true, allowStepChecker: false, printVisual: "coord-10", microLabId: null, prereqs: ["U10.S1", "U9.S1"], actCategory: "DESMOS", prepProsLevel: 2 }
    },

    assessments: [
      { id: "DIAG",  type: "diagnostic", title: "ACT Math Baseline Placement (20 Qs)", forms: ["A"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 25, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U0",    unitId: "U0",  type: "unit", title: "Unit 0 Check: Playbook, Word Problems & Formulas", forms: ["A", "B"], openForms: ["A"], itemCount: 18, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U1",    unitId: "U1",  type: "unit", title: "Unit 1 Check: Number & Quantity", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U2",    unitId: "U2",  type: "unit", title: "Unit 2 Check: Essential Skills", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U3",    unitId: "U3",  type: "unit", title: "Unit 3 Check: Linear & Systems", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U4",    unitId: "U4",  type: "unit", title: "Unit 4 Check: Quadratics & Polys", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "CI1",   type: "checkin", title: "Cumulative Sprint 1 (Units 1–4)", forms: ["A", "B"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 22, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U5",    unitId: "U5",  type: "unit", title: "Unit 5 Check: Functions & Logs", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U6",    unitId: "U6",  type: "unit", title: "Unit 6 Check: Plane Geometry", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U7",    unitId: "U7",  type: "unit", title: "Unit 7 Check: Circles, Conics & 3D", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "CI2",   type: "checkin", title: "Cumulative Sprint 2 (Units 5–7)", forms: ["A", "B"], openForms: ["A"], itemCount: 20, timed: true, timeLimitMinutes: 22, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U8",    unitId: "U8",  type: "unit", title: "Unit 8 Check: Trigonometry", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 12, timed: true, timeLimitMinutes: 14, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U9",    unitId: "U9",  type: "unit", title: "Unit 9 Check: Stats & Probability", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 15, timed: true, timeLimitMinutes: 17, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "U10",   unitId: "U10", type: "unit", title: "Unit 10 Check: Desmos Tips, Tricks & Hacks", forms: ["A", "B"], openForms: ["A"], itemCount: 16, timed: true, timeLimitMinutes: 16, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: null },
      { id: "MOCK1", type: "mock-exam", title: "Enhanced ACT Math Mock Exam 1", forms: ["A", "B"], openForms: ["A"], itemCount: 45, timed: true, timeLimitMinutes: 50, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: { min: 1, max: 36, scoredCount: 41 } },
      { id: "FINAL", type: "final", title: "Enhanced ACT Math Capstone Mock", forms: ["A", "B"], openForms: [], itemCount: 45, timed: true, timeLimitMinutes: 50, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: ["graphing-calc"], sections: null, routingRule: null, scoreScale: { min: 1, max: 36, scoredCount: 41 } }
    ],

    readinessDomains: [
      { id: "N", label: "Number, Quantity & Essential Skills", units: ["U1", "U2"], finalItemCount: 12, isCore: true },
      { id: "A", label: "Algebra & Quadratics", units: ["U3", "U4"], finalItemCount: 10, isCore: true },
      { id: "F", label: "Functions & Logarithms", units: ["U5"], finalItemCount: 8, isCore: true },
      { id: "G", label: "Geometry & Trigonometry", units: ["U6", "U7", "U8"], finalItemCount: 9, isCore: true },
      { id: "S", label: "Statistics & Probability", units: ["U9"], finalItemCount: 6, isCore: true }
    ],

    placementRubric: {
      nextCourseLabel: "ACT Math 30+ Target Ready",
      readyOverallPct: 0.84,
      readyCoreDomainPct: 0.78,
      conditionalOverallPct: 0.70
    },

    attributionHtml: "Original Enhanced ACT Math curriculum and procedural drills by Vebert Does Math. ACT® is a registered trademark of ACT, Inc., which is not affiliated with this site."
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
