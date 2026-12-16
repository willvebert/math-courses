/**
 * Vebert Does Math — Prealgebra Course Configuration
 * File: courses/prealgebra/course-config.js
 * Platform Core Target: v1.3.1 (10 Units · 51 Canonical Sub-Skills · 24 Micro-Labs · 14 Assessments / 38 Forms)
 */
(function (root) {
  "use strict";

  const CourseConfig = {
    id: "prealgebra",
    subject: "foundations",
    syncPrefix: "PREA",
    syncVersion: 1,
    title: "Prealgebra",
    shortTitle: "Prealgebra",
    themeAccent: "#0f766e",
    defaultAngleMode: "deg",
    desmosUrl: "https://www.desmos.com/scientific",

    lessonTemplate: "procedural",
    lessonLabels: {
      whyItMatters: "Why This Matters for Algebra I",
      keyRule: "Key Rule",
      steps: "Step-by-Step Procedure",
      traps: "Common Mistakes & Traps"
    },
    keypadPreset: "math",
    defaultKeypadRow: ["x", "=", "+", ","],

    pacing: {
      defaultWeeks: 10,
      daysPerWeek: 5,
      dailyTargetMinutes: 35,
      stoppingNudgeMinutes: 30,
      defaultWeeklyGoal: "Complete 1 unit, master all skills & run daily 5-min cumulative sprints"
    },

    features: {
      diagnostic: {
        enabled: false,
        mode: "placement",
        seedsMastery: false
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
      enableStrategyDrills: false,
      enableLiveStepChecker: true,
      enableRefresherLinks: true,
      enableChoiceElimination: true,
      defaultTools: [],
      allowToolsInPractice: false,
      referenceSheetId: "REF.PREALG_REF_SHEET",
      offlineCalcExtensions: [],
      hasPrintFRQPackets: false,
      hasTypedFRQPractice: false
    },

    units: [
      { id: "U0", number: 0, title: "Core Skills Check", subtitle: "Quick recall of multiplication facts, divisibility rules, prime factorization, and GCF/LCM.", estimatedDays: 4, defaultWatchOuts: ["gcf_lcm_swapped", "incomplete_factor_tree"] },
      { id: "U1", number: 1, title: "Signed Numbers & Order of Operations", subtitle: "Absolute value, integer arithmetic, zero-division, sign-exponent traps, and GEMS.", estimatedDays: 5, defaultWatchOuts: ["neg_exp_scope", "gems_left_to_right"] },
      { id: "U2", number: 2, title: "Rational Numbers", subtitle: "Reduced improper fractions, LCD alignment, pre-cancellation, complex fractions, and FDP benchmarks.", estimatedDays: 6, defaultWatchOuts: ["added_denominators", "unreduced_fraction"] },
      { id: "U3", number: 3, title: "Algebraic Expressions & Structure", subtitle: "Parenthesized negative substitution, sign-locked like terms, negative distribution traps, GCF factoring, and phrase translation.", estimatedDays: 6, defaultWatchOuts: ["neg_dist_second_term", "like_terms_exponent_merge"] },
      { id: "U4", number: 4, title: "Linear Equations in One Variable", subtitle: "Systematic inverse operations, special cases (No Solution vs. All Real), clearing fractions, literal formulas, and equation modeling.", estimatedDays: 7, defaultWatchOuts: ["sign_dropped_move", "fraction_clear_missed_term"] },
      { id: "U5", number: 5, title: "Linear Inequalities", subtitle: "Variable-on-right reading, sign-flip proof vs. phantom flip, multi-step inequalities, and compound AND / OR.", estimatedDays: 5, defaultWatchOuts: ["forgot_ineq_flip", "phantom_ineq_flip"] },
      { id: "U6", number: 6, title: "Ratios, Proportions & Percent Change", subtitle: "Unit rates, proportional tables, protected binomial cross-products, dimensional analysis, and reverse-percent multipliers.", estimatedDays: 5, defaultWatchOuts: ["reverse_percent_trap", "binomial_cross_unprotected"] },
      { id: "U7", number: 7, title: "Exponents, Roots & Scientific Notation", subtitle: "Exponent laws with coefficients, zero & negative exponents, root bounding, exact simplified radicals, and scientific notation.", estimatedDays: 5, defaultWatchOuts: ["neg_exp_negative_value", "radical_partial_simplify"] },
      { id: "U8", number: 8, title: "Coordinate Plane & Linear Relationships", subtitle: "Quadrants & axes, slope with double negatives, intercepts, rearranging Ax + By = C, non-unit tables, and interpreting m & b.", estimatedDays: 6, defaultWatchOuts: ["slope_run_over_rise", "slope_double_negative"] },
      { id: "U9", number: 9, title: "Formula Geometry & Data", subtitle: "Algebraic angle pairs, exact π area & volume, Pythagorean triples/radicals, and mean/median/missing-value data.", estimatedDays: 5, defaultWatchOuts: ["diameter_as_radius", "pyth_leg_as_hypotenuse"] }
    ],

    skillOrder: [
      "U0.S1", "U0.S2", "U0.S3", "U0.S4",
      "U1.S1", "U1.S2", "U1.S3", "U1.S4", "U1.S5",
      "U2.S1", "U2.S2", "U2.S3", "U2.S4", "U2.S5",
      "U3.S1", "U3.S2", "U3.S3", "U3.S4", "U3.S5",
      "U4.S1", "U4.S2", "U4.S3", "U4.S4", "U4.S5", "U4.S6",
      "U5.S1", "U5.S2", "U5.S3", "U5.S4", "U5.S5",
      "U6.S1", "U6.S2", "U6.S3", "U6.S4", "U6.S5",
      "U7.S1", "U7.S2", "U7.S3", "U7.S4", "U7.S5",
      "U8.S1", "U8.S2", "U8.S3", "U8.S4", "U8.S5", "U8.S6",
      "U9.S1", "U9.S2", "U9.S3", "U9.S4", "U9.S5"
    ],

    skills: {
      // Unit 0: Core Skills Check (4)
      "U0.S1": { unit: "U0", title: "Multiplication & division facts", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["*", "^", ",", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U0.M1", prereqs: [] },
      "U0.S2": { unit: "U0", title: "Divisibility rules (2, 3, 5, 9, 10) & factor pairs", readinessDomain: "A", itemSource: "procedural", mobileMode: "multi_select", keypadPreset: "math", keypadRow: [",", "none", "=", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U0.M2", prereqs: ["U0.S1"] },
      "U0.S3": { unit: "U0", title: "Prime factorization", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["*", "^", ",", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U0.M2", prereqs: ["U0.S1", "U0.S2"] },
      "U0.S4": { unit: "U0", title: "GCF & LCM of two numbers", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["*", "^", ",", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S2", "U0.S3"] },

      // Unit 1: Signed Numbers & Order of Operations (5)
      "U1.S1": { unit: "U1", title: "Signed numbers & absolute value", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U1.M1", prereqs: ["U0.S1"] },
      "U1.S2": { unit: "U1", title: "Adding & subtracting integers", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U1.M2", prereqs: ["U1.S1"] },
      "U1.S3": { unit: "U1", title: "Multiplying, dividing & zero rules", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["UNDEFINED", "+", "=", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S1", "U1.S2"] },
      "U1.S4": { unit: "U1", title: "Exponents with negative signs", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["^", "+", "=", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U1.S3"] },
      "U1.S5": { unit: "U1", title: "Order of operations (GEMS) with negatives", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U1.S1", "U1.S2", "U1.S4"] },

      // Unit 2: Rational Numbers (5)
      "U2.S1": { unit: "U2", title: "Reducing fractions via GCF & sign normalization", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S2", "U0.S4", "U1.S3"] },
      "U2.S2": { unit: "U2", title: "Adding & subtracting signed fractions", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U2.M1", prereqs: ["U0.S4", "U1.S2", "U2.S1"] },
      "U2.S3": { unit: "U2", title: "Multiplying & dividing signed fractions", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U2.M2", prereqs: ["U0.S2", "U1.S3", "U2.S1"] },
      "U2.S4": { unit: "U2", title: "Complex fractions", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U1.S5", "U2.S2", "U2.S3"] },
      "U2.S5": { unit: "U2", title: "Signed decimals & FDP benchmarks", readinessDomain: "A", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U1.S2", "U1.S3", "U2.S1"] },

      // Unit 3: Algebraic Expressions & Structure (5)
      "U3.S1": { unit: "U3", title: "Evaluating expressions with negative/fractional inputs", readinessDomain: "B", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U1.S4", "U1.S5", "U2.S2"] },
      "U3.S2": { unit: "U3", title: "Combining like terms", readinessDomain: "B", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "y", "+", "^"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U3.M1", prereqs: ["U1.S2", "U2.S2", "U3.S1"] },
      "U3.S3": { unit: "U3", title: "Distributive property & negative distribution traps", readinessDomain: "B", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "+", "^", "y"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U3.M2", prereqs: ["U1.S3", "U3.S2"] },
      "U3.S4": { unit: "U3", title: "Factoring out the GCF", readinessDomain: "B", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "+", "^", "y"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S4", "U3.S3"] },
      "U3.S5": { unit: "U3", title: "Translating English phrases to expressions", readinessDomain: "B", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["n", "+", "x", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U3.S1", "U3.S3"] },

      // Unit 4: Linear Equations in One Variable (6)
      "U4.S1": { unit: "U4", title: "1-step & 2-step linear equations", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "=", "+", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: true, printVisual: "none", microLabId: "U4.M1", prereqs: ["U1.S2", "U1.S3", "U2.S3"] },
      "U4.S2": { unit: "U4", title: "Multi-step linear equations", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "=", "+", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: true, printVisual: "none", microLabId: "U4.M2", prereqs: ["U3.S2", "U3.S3", "U4.S1"] },
      "U4.S3": { unit: "U4", title: "Variables on both sides & special cases", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "=", "NO_SOLUTION", "INFINITE"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: true, printVisual: "none", microLabId: "U4.M2", prereqs: ["U4.S2"] },
      "U4.S4": { unit: "U4", title: "Clearing fractions & decimals", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "=", "+", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: true, printVisual: "none", microLabId: "U4.M2", prereqs: ["U0.S4", "U2.S3", "U4.S2"] },
      "U4.S5": { unit: "U4", title: "Literal equations & formulas", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "y", "=", "+"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U4.M2", prereqs: ["U4.S1", "U4.S2"] },
      "U4.S6": { unit: "U4", title: "Linear equation modeling", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "=", "+", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U3.S5", "U4.S2", "U4.S3"] },

      // Unit 5: Linear Inequalities (5)
      "U5.S1": { unit: "U5", title: "Inequality notation & number-line graphs", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "<", ">", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "number-line", microLabId: "U5.M0", prereqs: ["U1.S1"] },
      "U5.S2": { unit: "U5", title: "1- & 2-step inequalities with sign-flip", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "<", ">", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: true, printVisual: "number-line", microLabId: "U5.M1", prereqs: ["U4.S1", "U5.S1"] },
      "U5.S3": { unit: "U5", title: "Multi-step inequalities & variables on both sides", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "<", ">", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: true, printVisual: "number-line", microLabId: null, prereqs: ["U3.S3", "U4.S2", "U5.S2"] },
      "U5.S4": { unit: "U5", title: "Compound inequalities (AND / OR)", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "<", ">", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "number-line", microLabId: "U5.M2", prereqs: ["U5.S1", "U5.S2", "U5.S3"] },
      "U5.S5": { unit: "U5", title: "Inequality boundary phrasing", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["x", "<", ">", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U4.S6", "U5.S1", "U5.S2"] },

      // Unit 6: Ratios, Proportions & Percent Change (5)
      "U6.S1": { unit: "U6", title: "Unit rates & proportional tables", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "table", microLabId: null, prereqs: ["U2.S1", "U2.S4"] },
      "U6.S2": { unit: "U6", title: "Algebraic proportions", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "=", "+", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: true, printVisual: "none", microLabId: null, prereqs: ["U3.S3", "U4.S2", "U6.S1"] },
      "U6.S3": { unit: "U6", title: "Dimensional analysis / unit conversion", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U6.M2", hasWordScaffold: true, prereqs: ["U2.S3", "U6.S1"] },
      "U6.S4": { unit: "U6", title: "Mental-math percent equation", readinessDomain: "C", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U2.S5", "U4.S1"] },
      "U6.S5": { unit: "U6", title: "Percent increase/decrease & reverse-percent", readinessDomain: "C", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U6.M1", hasWordScaffold: true, prereqs: ["U6.S4", "U4.S1"] },

      // Unit 7: Exponents, Roots & Scientific Notation (5)
      "U7.S1": { unit: "U7", title: "Product, quotient & power-of-power rules", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "y", "^", "+"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U7.M1", prereqs: ["U1.S4"] },
      "U7.S2": { unit: "U7", title: "Zero & negative exponents", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["x", "y", "^", "+"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U7.M2", prereqs: ["U1.S4", "U7.S1"] },
      "U7.S3": { unit: "U7", title: "Perfect squares, cubes & bounding roots", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["and", ",", "=", "+"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, prereqs: ["U0.S1", "U1.S4"] },
      "U7.S4": { unit: "U7", title: "Simplifying square roots (exact radicals)", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["sqrt", "+", "=", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U7.M3", prereqs: ["U0.S3", "U7.S3"] },
      "U7.S5": { unit: "U7", title: "Scientific notation convert, multiply & divide", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["*", "^", "+", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U2.S5", "U7.S1", "U7.S2"] },

      // Unit 8: Coordinate Plane & Linear Relationships (6)
      "U8.S1": { unit: "U8", title: "Coordinate plane, quadrants & testing solutions", readinessDomain: "D", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: [",", "x", "y", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "coord-8", microLabId: "U8.M0", prereqs: ["U1.S1", "U3.S1"] },
      "U8.S2": { unit: "U8", title: "Slope from two points & graphs", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["UNDEFINED", "+", "=", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "coord-8", microLabId: "U8.M1", prereqs: ["U1.S2", "U1.S3", "U2.S1"] },
      "U8.S3": { unit: "U8", title: "x- & y-intercepts and tables of values", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: [",", "x", "y", "="], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "coord-8", microLabId: null, prereqs: ["U4.S1", "U8.S1"] },
      "U8.S4": { unit: "U8", title: "Graphing y = mx + b & rearranging Ax + By = C", readinessDomain: "D", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["y", "=", "x", "+"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "coord-8", microLabId: "U8.M1", prereqs: ["U4.S5", "U8.S2"] },
      "U8.S5": { unit: "U8", title: "Writing y = mx + b from graph, table, or m & b", readinessDomain: "D", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["y", "=", "x", "+"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "coord-8", microLabId: "U8.M2", prereqs: ["U4.S1", "U8.S2", "U8.S4"] },
      "U8.S6": { unit: "U8", title: "Interpreting slope (m) & y-intercept (b) in context", readinessDomain: "D", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["y", "=", "x", "+"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: null, hasWordScaffold: true, prereqs: ["U4.S6", "U8.S4", "U8.S5"] },

      // Unit 9: Formula Geometry & Data (5)
      "U9.S1": { unit: "U9", title: "Angle pairs & triangle angle sum", readinessDomain: "E", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "custom", microLabId: null, prereqs: ["U4.S2"] },
      "U9.S2": { unit: "U9", title: "Perimeter, area & circumference (exact in π)", readinessDomain: "E", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["pi", "+", "=", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U9.M2", prereqs: ["U4.S5", "U7.S1"] },
      "U9.S3": { unit: "U9", title: "Volume of prisms & cylinders (exact in π)", readinessDomain: "E", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["pi", "+", "=", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U9.M2", prereqs: ["U4.S5", "U9.S2"] },
      "U9.S4": { unit: "U9", title: "Pythagorean theorem (triples, exact radicals, decimal)", readinessDomain: "E", itemSource: "procedural", mobileMode: "choice", keypadPreset: "math", keypadRow: ["sqrt", "+", "=", ","], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "custom", microLabId: "U9.M1", hasWordScaffold: true, prereqs: ["U4.S2", "U7.S3", "U7.S4"] },
      "U9.S5": { unit: "U9", title: "Mean, median, mode, range & missing value", readinessDomain: "E", itemSource: "procedural", mobileMode: "keypad", keypadPreset: "math", keypadRow: ["+", "=", ",", "x"], allowedTools: [], allowToolsInPractice: false, allowStepChecker: false, printVisual: "none", microLabId: "U9.M3", hasWordScaffold: true, prereqs: ["U4.S1"] }
    },

    assessments: [
      { id: "U0",    unitId: "U0", type: "unit", title: "Unit 0 Skill Check", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 16, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U1",    unitId: "U1", type: "unit", title: "Unit 1 Assessment: Signed Numbers & Order of Operations", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U2",    unitId: "U2", type: "unit", title: "Unit 2 Assessment: Rational Numbers", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U3",    unitId: "U3", type: "unit", title: "Unit 3 Assessment: Algebraic Expressions & Structure", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "CI1",   type: "checkin", title: "Cumulative Check-In 1 (Units 1–3)", forms: ["A", "B"], openForms: ["A"], itemCount: 18, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U4",    unitId: "U4", type: "unit", title: "Unit 4 Assessment: Linear Equations in One Variable", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U5",    unitId: "U5", type: "unit", title: "Unit 5 Assessment: Linear Inequalities", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U6",    unitId: "U6", type: "unit", title: "Unit 6 Assessment: Ratios, Proportions & Percent Change", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "CI2",   type: "checkin", title: "Cumulative Check-In 2 (Units 4–6 + Spiral)", forms: ["A", "B"], openForms: ["A"], itemCount: 18, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U7",    unitId: "U7", type: "unit", title: "Unit 7 Assessment: Exponents, Roots & Scientific Notation", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U8",    unitId: "U8", type: "unit", title: "Unit 8 Assessment: Coordinate Plane & Linear Relationships", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "U9",    unitId: "U9", type: "unit", title: "Unit 9 Assessment: Formula Geometry & Data", forms: ["A", "B", "C"], openForms: ["A"], itemCount: 20, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "CI3",   type: "checkin", title: "Cumulative Check-In 3 (Units 7–9 + Spiral)", forms: ["A", "B"], openForms: ["A"], itemCount: 18, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null },
      { id: "FINAL", type: "final", title: "Cumulative Final Exam — Algebra I Readiness Assessment", forms: ["A", "B"], openForms: [], itemCount: 30, timed: false, timeLimitMinutes: null, extendedTimeMultipliers: [1, 1.5, 2], allowedTools: [], sections: null }
    ],

    readinessDomains: [
      { id: "A", label: "Number Sense & Rational Fluency", units: ["U0", "U1", "U2"], finalItemCount: 6, isCore: true },
      { id: "B", label: "Algebraic Structure", units: ["U3"], finalItemCount: 4, isCore: true },
      { id: "C", label: "Equations, Inequalities & Proportions", units: ["U4", "U5", "U6"], finalItemCount: 9, isCore: true },
      { id: "D", label: "Exponents, Radicals & Linear Models", units: ["U7", "U8"], finalItemCount: 7, isCore: true },
      { id: "E", label: "Formula Geometry & Data", units: ["U9"], finalItemCount: 4, isCore: false }
    ],

    placementRubric: {
      nextCourseLabel: "Algebra I Ready",
      readyOverallPct: 0.80,
      readyCoreDomainPct: 0.75,
      conditionalOverallPct: 0.70
    },

    attributionHtml: "Original Prealgebra curriculum built for Algebra I readiness; mathematical foundations informed by OpenStax Prealgebra 2e (CC BY 4.0)."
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
