/**
 * lessons-data.js — Modular Lesson Registry & Shared Reference Card
 * Initializes window.LessonsData and exposes getLesson(skillId) & getRefresherCard(skillId).
 * Full textbook lessons are registered by lessons-u0-u2.js, lessons-u3-u5.js, and lessons-u6-u9.js.
 */
(function (global) {
  "use strict";

  const LessonsData = global.LessonsData || {};

  LessonsData.referenceCard = [
    {
      title: "Fraction–Decimal–Percent Benchmarks",
      items: [
        { label: "Halves & Quarters", latex: "\\frac{1}{4}=0.25=25\\%,\\quad \\frac{1}{2}=0.5=50\\%,\\quad \\frac{3}{4}=0.75=75\\%" },
        { label: "Eighths", latex: "\\frac{1}{8}=0.125,\\quad \\frac{3}{8}=0.375,\\quad \\frac{5}{8}=0.625,\\quad \\frac{7}{8}=0.875" },
        { label: "Fifths & Thirds", latex: "\\frac{1}{5}=0.2,\\quad \\frac{2}{5}=0.4,\\quad \\frac{1}{3}=0.\\overline{3},\\quad \\frac{2}{3}=0.\\overline{6}" }
      ]
    },
    {
      title: "Signed Arithmetic & Exponent Laws",
      items: [
        { label: "Signed Subtraction", latex: "a - (-b) = a + b,\\qquad -a - b = -(a + b)" },
        { label: "Sign–Exponent Trap", latex: "-a^2 = -(a \\cdot a) \\neq (-a)^2 = (-a)(-a)" },
        { label: "Exponent Rules", latex: "x^a \\cdot x^b = x^{a+b},\\quad (x^a)^b = x^{ab},\\quad x^0 = 1,\\quad x^{-n} = \\frac{1}{x^n}" }
      ]
    },
    {
      title: "Inequality Boundary Keywords",
      items: [
        { label: "Inclusive (Closed ●)", latex: "\\text{at most / no more than } (\\le),\\qquad \\text{at least / no fewer than } (\\ge)" },
        { label: "Strict (Open ○)", latex: "\\text{fewer than / below } (<),\\qquad \\text{exceeds / more than } (>)" }
      ]
    },
    {
      title: "Geometry Formulas (Unit 9)",
      items: [
        { label: "2D Area & Circle", latex: "A_{\\triangle}=\\frac{1}{2}bh,\\quad A_{\\circ}=\\pi r^2,\\quad C=2\\pi r = \\pi d" },
        { label: "3D Volume & Right Triangle", latex: "V_{\\text{prism}}=lwh,\\quad V_{\\text{cyl}}=\\pi r^2 h,\\quad a^2 + b^2 = c^2" }
      ]
    }
  ];

  LessonsData.units = LessonsData.units || {
    0: {
      unit: 0,
      title: "Unit 0: Core Skills Check",
      subtitle: "Quick recall of multiplication facts, divisibility rules, prime factorization, and GCF/LCM.",
      overview: "Before starting algebra, warm up the four number skills that power fractions and factoring later. Score 85% or higher on the Unit 0 Form A Practice Check to move right into Unit 1.",
      skills: {}
    },
    1: {
      unit: 1,
      title: "Unit 1: Signed Numbers & Order of Operations",
      subtitle: "Absolute value, integer arithmetic, zero-division, sign-exponent traps, and GEMS.",
      overview: "Build rock-solid sign control with negative numbers and order of operations so algebra expressions never trip you up.",
      skills: {}
    },
    2: {
      unit: 2,
      title: "Unit 2: Rational Numbers",
      subtitle: "Reduced improper fractions, LCD alignment, pre-cancellation, complex fractions, and FDP benchmarks.",
      overview: "Algebra I standardizes on reduced improper fractions rather than mixed numbers. Master GCF reduction, LCD alignment, and diagonal pre-cancellation before multiplying.",
      skills: {}
    },
    3: {
      unit: 3,
      title: "Unit 3: Algebraic Expressions & Structure",
      subtitle: "Parenthesized negative substitution, sign-locked like terms, negative distribution traps, GCF factoring, and phrase translation.",
      overview: "Expressions do not have an equals sign—your goal is to rewrite them in simpler equivalent form without breaking order of operations or dropping leading signs.",
      skills: {}
    },
    4: {
      unit: 4,
      title: "Unit 4: Linear Equations in One Variable",
      subtitle: "Systematic inverse operations, special cases (No Solution vs. All Real), clearing fractions, literal formulas, and 4-box modeling.",
      overview: "Move past mental guess-and-check to systematic balance operations that handle negative fractions, variables on both sides, and literal formulas like Ax + By = C.",
      skills: {}
    },
    5: {
      unit: 5,
      title: "Unit 5: Linear Inequalities",
      subtitle: "Variable-on-right reading, sign-flip proof vs. phantom flip, multi-step inequalities, and compound AND / OR.",
      overview: "Inequalities mirror linear equations with one geometric twist: multiplying or dividing both sides by a negative reflects the entire number line across 0, flipping the comparison symbol.",
      skills: {}
    },
    6: {
      unit: 6,
      title: "Unit 6: Ratios, Proportions & Percent Change",
      subtitle: "Unit rates, proportional tables, protected binomial cross-products, dimensional analysis, and reverse-percent multipliers.",
      overview: "Use parentheses to protect binomials in proportions, cancel diagonal units in dimensional analysis, and rely on Part = Rate × Whole and (1 ± r)P multipliers instead of guesswork.",
      skills: {}
    },
    7: {
      unit: 7,
      title: "Unit 7: Exponents, Roots & Scientific Notation",
      subtitle: "Exponent laws with coefficients, zero & negative exponents, root bounding, exact simplified radicals, and scientific notation.",
      overview: "Understand exponent rules by expanding into repeated factors so product, power-of-a-power, and negative-exponent rules never collide.",
      skills: {}
    },
    8: {
      unit: 8,
      title: "Unit 8: Coordinate Plane & Linear Relationships",
      subtitle: "Quadrants & axes, slope with double negatives, intercepts, rearranging Ax + By = C, non-unit tables, and interpreting m & b.",
      overview: "Connect equations, tables, and graphs into one unified picture. Always compute rise over run (Δy / Δx) and divide by Δx even when tables skip x-values.",
      skills: {}
    },
    9: {
      unit: 9,
      title: "Unit 9: Formula Geometry & Data",
      subtitle: "Algebraic angle pairs, exact π area & volume, Pythagorean triples/radicals, and mean/median/missing-value data.",
      overview: "Treat geometry formulas as Unit 4 literal equations attached to diagrams. Keep answers exact in terms of π or simplified radicals unless an item explicitly unlocks the built-in calculator.",
      skills: {}
    }
  };

  /**
   * Returns the full 02d self-study lesson object for a canonical skillId (e.g. "U1.S4"), or null if not yet authored.
   */
  LessonsData.getLesson = function getLesson(skillId) {
    const entry = LessonsData[skillId];
    return entry && typeof entry === "object" && entry.id === skillId ? entry : null;
  };

  /**
   * Returns the compact refresherCard object for a skillId, or null if unavailable.
   */
  LessonsData.getRefresherCard = function getRefresherCard(skillId) {
    const lesson = LessonsData.getLesson(skillId);
    return lesson && lesson.refresherCard ? lesson.refresherCard : null;
  };

  /**
   * Deterministic 4-Step Word-Problem Helper payloads for the 10 word-problem
   * sub-skills where engine.js does not attach problem.wordScaffold automatically.
   */
  LessonsData.wordScaffolds = {
    "U1.S5": {
      skill: "U1.S5",
      seed: 4601,
      promptText: "A checking account starts at -$18. You deposit two checks of $25 each, then pay a $14 fee. What is the new balance b (in dollars)?",
      answer: { type: "numeric", canonical: "18", latex: "18", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "starts at -$18", role: "constant" },
          { text: "deposit two checks of $25 each", role: "product" },
          { text: "pay a $14 fee", role: "subtract" }
        ],
        varPrompt: "Define b:",
        varOptions: ["b = final account balance ($)", "b = number of checks", "b = fee amount"],
        modelCanonical: "-18 + 2*25 - 14 = 18",
        modelLatex: "-18 + 2(25) - 14 = 18",
        unitLabel: "dollars",
        sanityQuestion: "Does -18 + 50 - 14 leave you $18 above $0?",
        sanityAnswer: "Yes: -18 + 50 = 32, and 32 - 14 = $18."
      }
    },
    "U2.S4": {
      skill: "U2.S4",
      seed: 4601,
      promptText: "A baker uses 3/4 cup of sugar to make 9/10 of a batch of muffins. How many cups c of sugar are needed per 1 full batch?",
      answer: { type: "fraction", canonical: "5/6", latex: "\\frac{5}{6}", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "3/4 cup of sugar", role: "numerator" },
          { text: "9/10 of a batch", role: "denominator" },
          { text: "per 1 full batch", role: "unit rate" }
        ],
        varPrompt: "Define c:",
        varOptions: ["c = cups of sugar per full batch", "c = total batches baked", "c = leftover sugar"],
        modelCanonical: "(3/4)/(9/10) = 5/6",
        modelLatex: "\\frac{3/4}{9/10} = \\frac{5}{6}",
        unitLabel: "cups/batch",
        sanityQuestion: "Check: (5/6) * (9/10) = 45/60 = 3/4 cup?",
        sanityAnswer: "Yes, 9/10 of 5/6 cup equals 3/4 cup."
      }
    },
    "U3.S5": {
      skill: "U3.S5",
      seed: 4601,
      promptText: "Write an algebraic expression for: \"7 less than twice a number n.\"",
      answer: { type: "expression", canonical: "2n - 7", latex: "2n - 7", variables: ["n"], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "twice a number n", role: "product (2n)" },
          { text: "7 less than", role: "subtract 7 from 2n" }
        ],
        varPrompt: "Define n:",
        varOptions: ["n = the unknown number", "n = 7 less", "n = doubled total"],
        modelCanonical: "2n - 7",
        modelLatex: "2n - 7",
        unitLabel: "",
        sanityQuestion: "Test n = 10: twice 10 is 20, and 7 less than 20 is 13. Does 2(10) - 7 = 13?",
        sanityAnswer: "Yes: 2(10) - 7 = 20 - 7 = 13 (whereas 7 - 20 = -13)."
      }
    },
    "U5.S5": {
      skill: "U5.S5",
      seed: 4601,
      promptText: "You have a budget of at most $65. A sketchbook costs $13 and paint tubes cost $6 each. Write the inequality for the number of tubes t.",
      answer: { type: "inequality", canonical: "t <= 8", latex: "t \\le 8", variables: ["t"], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "at most $65", role: "ceiling (<= 65)" },
          { text: "sketchbook costs $13", role: "constant" },
          { text: "$6 each", role: "rate (6t)" }
        ],
        varPrompt: "Define t:",
        varOptions: ["t = number of paint tubes", "t = sketchbook cost", "t = total budget"],
        modelCanonical: "13 + 6t <= 65",
        modelLatex: "13 + 6t \\le 65",
        unitLabel: "tubes",
        sanityQuestion: "At t = 8 tubes, is 13 + 6(8) = $61 within the $65 budget (while 9 tubes = $67 is over)?",
        sanityAnswer: "Yes: 8 tubes cost $61 <= $65, and 9 tubes would cost $67."
      }
    },
    "U6.S3": {
      skill: "U6.S3",
      seed: 4601,
      promptText: "A runner moves at 60 miles per hour. How many feet per second is that? (1 mi = 5280 ft, 1 hr = 3600 sec)",
      answer: { type: "numeric", canonical: "88", latex: "88", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "60 miles per hour", role: "starting rate" },
          { text: "1 mi = 5280 ft", role: "numerator conversion" },
          { text: "1 hr = 3600 sec", role: "denominator conversion" }
        ],
        varPrompt: "Define target unit:",
        varOptions: ["feet per second (ft/sec)", "miles per second", "hours per foot"],
        modelCanonical: "60 * 5280 / 3600 = 88",
        modelLatex: "\\frac{60\\text{ mi}}{1\\text{ hr}} \\cdot \\frac{5280\\text{ ft}}{1\\text{ mi}} \\cdot \\frac{1\\text{ hr}}{3600\\text{ sec}} = 88",
        unitLabel: "ft/sec",
        sanityQuestion: "Does 88 ft/sec × 3600 sec ÷ 5280 ft/mi equal 60 mi/hr?",
        sanityAnswer: "Yes: 88 × 3600 = 316,800 ft/hr, and 316,800 ÷ 5280 = 60 mi/hr."
      }
    },
    "U6.S5": {
      skill: "U6.S5",
      seed: 4601,
      promptText: "After a 20% discount, a backpack is on sale for $64. What was its original price p (in dollars)?",
      answer: { type: "numeric", canonical: "80", latex: "80", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "20% discount", role: "multiplier 0.80" },
          { text: "on sale for $64", role: "new value" }
        ],
        varPrompt: "Define p:",
        varOptions: ["p = original price ($)", "p = discount dollars", "p = sale price"],
        modelCanonical: "0.8p = 64",
        modelLatex: "0.80p = 64",
        unitLabel: "dollars",
        sanityQuestion: "Forward check: is 20% off $80 equal to $64?",
        sanityAnswer: "Yes: 20% of $80 is $16, and $80 - $16 = $64."
      }
    },
    "U7.S5": {
      skill: "U7.S5",
      seed: 4601,
      promptText: "Light travels at 3 * 10^8 m/s. How many times larger is 6 * 10^24 kg than 3 * 10^20 kg?",
      answer: { type: "numeric", canonical: "20000", latex: "2 \\times 10^4", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "How many times larger", role: "divide" },
          { text: "6 * 10^24", role: "numerator" },
          { text: "3 * 10^20", role: "denominator" }
        ],
        varPrompt: "Define ratio:",
        varOptions: ["ratio = number of times larger", "ratio = difference in mass", "ratio = sum of exponents"],
        modelCanonical: "(6*10^24)/(3*10^20) = 20000",
        modelLatex: "\\frac{6 \\times 10^{24}}{3 \\times 10^{20}} = 2 \\times 10^4",
        unitLabel: "times",
        sanityQuestion: "Check: (2 × 10⁴) × (3 × 10²⁰) = 6 × 10²⁴?",
        sanityAnswer: "Yes: 2 × 3 = 6 and 4 + 20 = 24."
      }
    },
    "U8.S6": {
      skill: "U8.S6",
      seed: 4601,
      promptText: "A water tank drains according to V = 500 - 25t (t in minutes). After how many minutes t is the tank empty (V = 0)?",
      answer: { type: "numeric", canonical: "20", latex: "20", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "500", role: "starting volume (b)" },
          { text: "-25t", role: "drain rate (m)" },
          { text: "empty (V = 0)", role: "x-intercept" }
        ],
        varPrompt: "Define t:",
        varOptions: ["t = minutes to empty", "t = starting gallons", "t = drain rate"],
        modelCanonical: "500 - 25t = 0",
        modelLatex: "0 = 500 - 25t",
        unitLabel: "minutes",
        sanityQuestion: "Check: after 20 minutes at 25 gal/min, is 500 - 25(20) = 0?",
        sanityAnswer: "Yes: 25 × 20 = 500 gallons drained, leaving 0 gallons."
      }
    },
    "U9.S4": {
      skill: "U9.S4",
      seed: 4601,
      promptText: "A 13-ft ladder leans against a wall, reaching 12 ft up the wall. How many feet x is the bottom of the ladder from the wall?",
      answer: { type: "numeric", canonical: "5", latex: "5", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "13-ft ladder (slanted)", role: "hypotenuse c" },
          { text: "12 ft up the wall", role: "leg a" },
          { text: "bottom distance x", role: "leg b" }
        ],
        varPrompt: "Define x:",
        varOptions: ["x = base distance along ground (ft)", "x = hypotenuse length (ft)", "x = wall height (ft)"],
        modelCanonical: "x^2 + 12^2 = 13^2",
        modelLatex: "x^2 + 12^2 = 13^2",
        unitLabel: "ft",
        sanityQuestion: "Is 5 ft shorter than the 13-ft ladder, and does 5² + 12² = 13²?",
        sanityAnswer: "Yes: 25 + 144 = 169 = 13², and 5 < 13."
      }
    },
    "U9.S5": {
      skill: "U9.S5",
      seed: 4601,
      promptText: "Your first three quiz scores are 78, 84, and 90. What score x do you need on the 4th quiz to reach a mean of 85?",
      answer: { type: "numeric", canonical: "88", latex: "88", variables: [], meta: {} },
      wordScaffold: {
        cluePhrases: [
          { text: "78, 84, and 90", role: "known scores (sum 252)" },
          { text: "on the 4th quiz", role: "total count n = 4" },
          { text: "mean of 85", role: "target average" }
        ],
        varPrompt: "Define x:",
        varOptions: ["x = score needed on 4th quiz", "x = sum of first 3 quizzes", "x = target average"],
        modelCanonical: "252 + x = 340",
        modelLatex: "\\frac{78 + 84 + 90 + x}{4} = 85",
        unitLabel: "points",
        sanityQuestion: "Check: does (78 + 84 + 90 + 88) ÷ 4 equal 85?",
        sanityAnswer: "Yes: 340 ÷ 4 = 85."
      }
    }
  };

  LessonsData.getWordScaffoldProblem = function getWordScaffoldProblem(skillId) {
    return LessonsData.wordScaffolds[skillId] || null;
  };

  /**
   * Module B9: Plain-English "My Top 2 Watch-Outs" Dictionary (Canonical 03 Tags across Units 0–9)
   * Rendered via currency-safe renderRichText() before Form A Practice Checks.
   */
  LessonsData.WATCHOUT_LABELS = {
    // Unit 0
    fact_cluster_miss: "Slow down on 6s, 7s, 8s, 9s, and 12s — double-check by splitting into a friendlier fact.",
    fake_prime: "Check digit sums for 3 and test 7 on sneaky numbers like 51, 57, 87, and 91 before calling a number prime.",
    composite_leaf_unsplit: "Keep branching factor trees until every leaf is prime — don't stop at 4, 6, 8, or 9.",
    gcf_lcm_inversion: "GCF is smaller (fits inside both numbers); LCM is larger (both numbers count up into it).",

    // Unit 1
    double_neg_add_trap: "Two negatives added together stay negative ($-7 - 4 = -11$); only multiplying/dividing two negatives turns positive.",
    sub_neg_sign_miss: "Subtracting a negative flips to addition: $a - (-b) = a + b$.",
    neg_base_paren_trap: "Check parentheses on exponents: $(-3)^2 = 9$, but $-3^2 = -9$.",
    zero_div_swap: "Zero on top equals $0$; zero on the bottom is Undefined.",
    left_to_right_gems: "Finish Grouping and Multiplication/Division before adding or subtracting from left to right.",

    // Unit 2
    add_denominators_across: "Never add denominators — get a common denominator first, then combine only the numerators.",
    lcd_numerator_unscaled: "When you scale a denominator to the LCD, multiply the top by that exact same factor.",
    forgot_reciprocal: "To divide fractions, flip the second fraction (Keep–Change–Flip) before multiplying.",
    cross_cancel_on_div: "Flip the second fraction first — never cross-cancel while a division sign is still there.",
    unreduced_fraction: "Always check if numerator and denominator share a common factor before submitting.",

    // Unit 3
    bare_neg_substitution: "Wrap negative values in parentheses every time you plug them in, especially before squaring.",
    forced_closure: "Stop when terms don't match: $3x + 5$ cannot combine into $8x$.",
    pre_distributive_add: "Watch the STOP wall: multiply into parentheses before adding or subtracting a number sitting in front.",
    partial_distribution_sign: "Keep the minus sign glued to the outside multiplier and multiply it into every term inside.",
    partial_distribution_dropped: "Multiply the outside number into the second term inside parentheses, not just the first.",
    subtraction_reversal: "'7 less than $n$' flips the order to $n - 7$, not $7 - n$.",

    // Unit 4
    same_side_sign_flip: "Combine like terms on the same side as-is; only use opposite operations when crossing the equals sign.",
    forgot_scale_constant: "When clearing fractions by multiplying by the LCD, multiply standalone whole numbers too.",
    zero_solution_as_none: "$3x = 0$ has the real answer $x = 0$ — it is NOT 'No Solution'.",
    literal_partial_divide: "When dividing both sides of a formula by $B$, divide every term on the other side by $B$.",
    inverted_final_division: "In $ax = b$, divide both sides by the coefficient $a$ attached to $x$, not the other way around.",

    // Unit 5
    arrow_tip_shading: "If the variable is on the right ($-4 \\ge x$), rewrite it variable-first ($x \\le -4$) before shading.",
    forgot_sign_flip: "Flip the inequality symbol whenever you multiply or divide both sides by a negative number.",
    phantom_sign_flip: "Only flip when dividing/multiplying by a negative — a negative answer alone does NOT flip the sign.",
    compound_half_flip: "In a 3-part compound inequality, apply every step to all three parts and flip both signs if dividing by a negative.",
    at_most_gt_swap: "'At most' means $\\le$ (ceiling); 'at least' means $\\ge$ (floor).",

    // Unit 6
    unprotected_binomial_cross: "Wrap binomials like $(x + 3)$ in parentheses before cross-multiplying a proportion.",
    upside_down_conversion: "Set conversion fractions so the old unit sits opposite itself (top vs. bottom) and cancels cleanly.",
    wrong_percent_denom: "Percent change always divides by the ORIGINAL (starting) amount, not the new amount.",
    reverse_percent_addback: "Don't add 20% back onto a sale price — set up $0.80p = \\text{sale}$ and divide by $0.80$.",

    // Unit 7
    mul_exponents_on_product: "Same base multiplied → ADD exponents ($x^3 \\cdot x^4 = x^7$); power to a power → MULTIPLY ($(x^3)^4 = x^{12}$).",
    dropped_coeff_power: "Raise the front number to the outside power too: $(3x^2)^2 = 9x^4$, not $3x^4$.",
    neg_exp_as_neg_number: "A negative exponent flips to a fraction ($2^{-3} = \\frac{1}{8}$); it does NOT make the answer negative.",
    zero_exp_as_zero: "Anything non-zero to the 0 power equals $1$, not $0$ (and watch $5x^0 = 5$ vs. $(5x)^0 = 1$).",
    incomplete_square_extract: "Check the number left inside $\\sqrt{\\phantom{x}}$ — if 4, 9, 16, or 25 still divides it, keep pulling squares out.",
    renorm_exp_wrong_direction: "In scientific notation, shrinking the front number by 10 makes the exponent go UP by 1 (and vice versa).",

    // Unit 8
    slope_inverted_run_over_rise: "Slope is Rise over Run ($\\frac{y_2 - y_1}{x_2 - x_1}$) — keep $y$-values on top.",
    slope_mismatched_order: "Subtract coordinates in the same direction top and bottom, and watch double negatives.",
    horiz_vert_swap: "$y = c$ is horizontal (slope $0$); $x = c$ is vertical (undefined slope).",
    unit_step_table_assumption: "Check how much $x$ jumps in a table — don't assume $\\Delta x = 1$ before finding slope.",
    slope_intercept_swap: "In $y = mx + b$, $m$ is the rate per unit and $b$ is the starting value at $x = 0$.",

    // Unit 9
    stopped_at_x_not_angle: "Re-read whether the question asks for $x$ or for the actual angle measure.",
    diameter_used_as_radius: "Check if a circle gives diameter $d$ — cut it in half ($r = d \\div 2$) before using $\\pi r^2$.",
    pyth_always_add_hypotenuse: "Find the side across from the $90^\\circ$ corner first — if you already have $c$, subtract ($c^2 - a^2$).",
    pyth_forgot_sqrt: "Don't stop at $c^2$ — take the square root at the end to find the side length.",
    unsorted_median: "Always sort the data list from smallest to largest before picking the median."
  };

  LessonsData.UNIT_BOSS_WATCHOUTS = {
    0: ["fake_prime", "gcf_lcm_inversion"],
    1: ["double_neg_add_trap", "neg_base_paren_trap"],
    2: ["add_denominators_across", "forgot_reciprocal"],
    3: ["pre_distributive_add", "partial_distribution_sign"],
    4: ["same_side_sign_flip", "forgot_scale_constant"],
    5: ["forgot_sign_flip", "arrow_tip_shading"],
    6: ["unprotected_binomial_cross", "reverse_percent_addback"],
    7: ["dropped_coeff_power", "neg_exp_as_neg_number"],
    8: ["slope_inverted_run_over_rise", "unit_step_table_assumption"],
    9: ["diameter_used_as_radius", "pyth_always_add_hypotenuse"]
  };

  LessonsData.getWatchoutText = function getWatchoutText(tag) {
    if (!tag) return "";
    return LessonsData.WATCHOUT_LABELS[tag] || String(tag).replace(/_/g, " ");
  };

  if (typeof global !== "undefined") global.LessonsData = LessonsData;
  if (typeof module !== "undefined" && module.exports) module.exports = LessonsData;
})(typeof window !== "undefined" ? window : globalThis);
