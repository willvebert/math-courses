/**
 * Vebert Does Math — Digital SAT Math Master Lesson Registry & 54-Tag WATCHOUT_LABELS
 * File: courses/sat-math/lessons-data.js
 */
(function (root) {
  "use strict";

  const WATCHOUT_LABELS = {
    sat_spr_no_mixed_number: "Never type a mixed number like 1 1/2 in a Bluebook SPR box — enter it as an improper fraction (3/2) or decimal (1.5).",
    sat_spr_no_symbols: "Do not include $, %, commas, +, or spaces in a Bluebook SPR box — enter only digits, a fraction bar (/), a decimal point (.), and an optional leading minus (-).",
    sat_spr_too_long: "Bluebook SPR boxes allow at most 5 characters for positive answers (6 including a leading minus for negative answers) — use a fraction or truncate/round to fit.",
    sat_spr_fill_box: "For a repeating or non-terminating decimal, fill the entire 5-character (or 6-character negative) box — e.g., .6666 or 0.667, never .67.",
    wrong_target_quantity: "Re-read the final question phrase before submitting — the SAT often asks for $3x+1$, $y$, or $a+b$ instead of $x$.",
    desmos_non_x_slider_trap: "When graphing a one-variable equation in Desmos, replace letters like $p$, $t$, or $n$ with $x$ so Desmos solves it instead of asking for a slider.",
    desmos_tilde_x_not_x1: "For a Desmos tilde regression (~), never use plain x or y — add a subscript (x1, y1) or another parameter letter so Desmos solves for it.",
    desmos_bracket_mismatch: "In a bracket multi-equation regression ([L1, L2] ~ [R1, R2]), both lists must have the exact same number of entries in matching order.",
    desmos_regression_nonzero_residual: "After running a Desmos identity regression (x1=[1...10]), verify LHS - RHS = 0 for every entry so you know the fit is exact.",
    word_at_least_vs_at_most: "'At least' means $\\ge$ (minimum floor) and 'at most / no more than' means $\\le$ (maximum ceiling).",
    word_unit_scale_missed: "Check the axis or story unit scale (e.g., 'in thousands', 'minutes vs. hours') before translating or interpreting a slope.",
    word_rate_vs_fixed_swap: "Separate the one-time starting value ($b$, no variable attached) from the repeating per-unit rate ($m$, multiplied by the variable).",
    perp_missing_neg_recip: "Perpendicular slopes are negative reciprocals ($m_2 = -1/m_1$) — flip the fraction AND change the sign.",
    axis_scale_counting_trap: "Never count grid squares for slope — check the tick labels on both axes first, because SAT graphs often scale $x$ and $y$ differently.",
    slope_vs_intercept_swap: "In $y = mx + b$, the slope $m$ is the rate per unit and the intercept $b$ is the starting amount when $x = 0$.",
    inf_vs_no_sol_confusion: "Same $x$-coefficient with different constants gives no solution; same $x$-coefficient AND same constant gives infinitely many solutions.",
    neg_divide_no_flip: "Multiplying or dividing an inequality by a negative number flips the inequality sign.",
    dashed_boundary_included: "A dashed boundary line ($<$ or $>$) excludes points lying directly on the line.",
    abs_single_branch_only: "An absolute value equation $\\lvert A \\rvert = k$ ($k > 0$) splits into two branches: $A = k$ and $A = -k$.",
    wrong_coordinate_reported: "When clicking a Desmos intersection $(x, y)$, double-check whether the prompt asks for $x$, $y$, or a combination.",
    system_ratio_order_flip: "Before comparing ratios $a_1/a_2 = b_1/b_2$, align both equations into the same order ($Ax + By = C$).",
    freshman_dream_square: "Never distribute an exponent across addition: $(a + b)^2 = a^2 + 2ab + b^2$, not $a^2 + b^2$.",
    neg_distrib_drop: "Distribute a minus sign in front of parentheses to every term inside.",
    exponent_add_vs_mult: "Multiplying same bases adds exponents ($x^a x^b = x^{a+b}$); raising a power to a power multiplies exponents ($(x^a)^b = x^{ab}$).",
    neg_base_no_parens: "Wrap negative inputs in parentheses before raising to a power: $(-3)^2 = 9$, while $-3^2 = -9$.",
    extraneous_root_unchecked: "Always check radical and rational solutions back in the original equation (or confirm the intersection on Desmos).",
    factor_root_sign_flip: "A linear factor $(x - r)$ corresponds to a zero at $x = +r$, and $(ax - b)$ gives $x = b/a$.",
    vertex_h_sign_flip: "In vertex form $a(x - h)^2 + k$, the vertex is at $(+h, k)$ — the sign inside the parentheses flips.",
    vieta_missing_negative: "For $ax^2 + bx + c = 0$, the sum of the solutions is $-b/a$ (do not forget the minus sign and dividing by $a$).",
    vieta_forgot_divide_a: "Divide by the leading coefficient $a$ before taking sum ($-b/a$), product ($c/a$), or vertex ($-b/(2a)$).",
    discriminant_sign_or_4a_drop: "Set the equation equal to $0$ first, then compute $b^2 - 4ac$ carefully (keep the $4$ AND the leading coefficient $a$).",
    horiz_shift_direction_flip: "$f(x - h)$ shifts the graph right by $h$ units, while $f(x + h)$ shifts it left.",
    growth_factor_vs_rate: "A base of $1.08$ means $8\\%$ growth ($1 + 0.08$), and a base of $0.85$ means a $15\\%$ decrease ($1 - 0.15$).",
    exp_period_mult_vs_div: "An exponent of $t/n$ means the base applies once every $n$ units of time; $nt$ means $n$ times per unit.",
    exp_shifted_yintercept_trap: "For $y = a \\cdot b^x + c$, the $y$-intercept is $a + c$ (plug in $x = 0$), not $a$.",
    part_to_part_vs_whole: "Check whether the ratio compares part-to-part ($a:b$) or part-to-whole ($a : (a+b)$).",
    unit_square_cube_forgot_power: "When converting area units ($\\text{ft}^2 \\to \\text{in}^2$) or volume units ($\\text{yd}^3 \\to \\text{ft}^3$), square or cube the conversion factor.",
    reverse_percent_multiply_trap: "To find the original price before a $20\\%$ discount, divide by $0.80$ — never multiply the sale price by $1.20$.",
    successive_percent_add_trap: "Back-to-back percent changes multiply, never add: $+20\\%$ then $-20\\%$ gives $1.2 \\times 0.8 = 0.96$ ($-4\\%$).",
    percent_of_vs_greater_than: "'$p\\%$ of $x$' is $(p/100)x$, while '$p\\%$ greater than $x$' is $(1 + p/100)x$.",
    median_unsorted_or_freq_ignored: "Sort values (and include every repeated count in a frequency table — or use repeat(V, F) in Desmos) before taking the median.",
    outlier_moves_median_trap: "Adding an extreme outlier pulls the mean, range, and standard deviation strongly, while the median barely moves.",
    sd_shift_vs_scale: "Adding a constant $+k$ to every data point shifts the mean and median by $+k$ but leaves the standard deviation and range unchanged.",
    residual_order_reversed: "Residual is always Actual minus Predicted (positive when the dot sits above the line of best fit).",
    cond_prob_wrong_denom: "In conditional probability ('given Group B'), restrict the denominator to only Group B, not the grand total.",
    overgeneralize_sample_bias: "Survey results generalize only to the population that was randomly sampled, and causation requires random assignment.",
    margin_of_error_bounds: "A plausible population value lies inside estimate plus or minus margin of error; larger samples shrink the margin of error.",
    scale_area_forgot_square: "If similar lengths scale by $k$, perimeters scale by $k$, areas scale by $k^2$, and volumes scale by $k^3$.",
    trig_opp_adj_swap: "Check which acute angle is referenced before labeling Opposite and Adjacent; $\\sin x^\\circ = \\cos(90^\\circ - x^\\circ)$.",
    desmos_deg_rad_mismatch: "Bluebook Desmos resets to Degrees on every reload — click the wrench menu to switch to Radians for radian trig problems.",
    circle_radius_not_squared: "In $(x - h)^2 + (y - k)^2 = r^2$, the right side is $r^2$, so take the square root to get the radius $r$ (and double for diameter).",
    circle_center_sign_flip: "In $(x - h)^2 + (y - k)^2 = r^2$, flip the signs inside the parentheses to read the center $(h, k)$.",
    inscribed_vs_central_half: "An inscribed angle measures half its intercepted arc, while a central angle equals its intercepted arc.",
    diameter_used_as_radius: "Check whether the prompt gives diameter $d$ or radius $r$ — halve the diameter before using $\\pi r^2$ or $\\frac{4}{3}\\pi r^3$.",
    cone_forgot_one_third: "Cones ($V = \\frac{1}{3}\\pi r^2 h$) and pyramids ($V = \\frac{1}{3}\\ell w h$) carry a $\\frac{1}{3}$ factor — check the SAT Reference Sheet.",
    scale_vol_forgot_cube: "Scaling all 3 dimensions of a solid by $k$ multiplies volume by $k^3$ (scaling only radius $r$ in a cylinder or cone multiplies volume by $k^2$)."
  };

  root.WATCHOUT_LABELS = WATCHOUT_LABELS;
  root.LessonsData = root.LessonsData || {};
  root.LessonsData.WATCHOUT_LABELS = WATCHOUT_LABELS;
})(typeof window !== "undefined" ? window : globalThis);
