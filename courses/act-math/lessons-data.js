/**
 * Vebert Does Math — ACT Math Master Lesson Registry & 30-Tag WATCHOUT_LABELS
 * File: courses/act-math/lessons-data.js
 */
(function (root) {
  "use strict";

  const WATCHOUT_LABELS = {
    misread_target_expression: "Solved for x instead of the target expression (e.g., 2x + 3)",
    plug_in_zero_one_trap: "Plugged in 0 or 1 when testing equivalent expressions",
    word_unit_mismatch: "Missed a unit conversion (years vs. months, hours vs. minutes)",
    less_than_order_flip: "Reversed subtraction order on 'A less than B' (wrote A - B instead of B - A)",
    abs_missing_neg_branch: "Dropped the negative branch when solving an absolute value equation",
    imaginary_power_cycle: "Forgot i² = -1 or miscounted the mod-4 power cycle of i",
    matrix_dim_mismatch: "Multiplied incompatible matrix dimensions or swapped rows/columns",
    percent_change_wrong_base: "Divided percent change by the new value instead of the original base",
    successive_percent_added: "Added/subtracted successive percents instead of multiplying (1 ± r)",
    avg_speed_arithmetic_mean: "Averaged two speeds directly instead of Total Distance / Total Time",
    part_to_part_vs_whole: "Used a:b ratio directly instead of part-to-whole a/(a+b)",
    std_form_slope_sign: "Forgot the negative sign in m = -A/B for Ax + By = C",
    perp_slope_no_flip: "Took reciprocal slope without flipping the sign (or vice versa)",
    ineq_neg_divide_no_flip: "Forgot to flip the inequality sign when dividing by a negative",
    freshmans_dream_square: "Expanded (a + b)² as a² + b², dropping the middle 2ab term",
    extraneous_root_unchecked: "Failed to check squared/rational solutions for extraneous roots",
    vertex_form_h_sign_flip: "Flipped the horizontal vertex coordinate sign in a(x - h)² + k",
    horizontal_shift_sign_flip: "Shifted f(x - h) left instead of right",
    log_exp_base_swap: "Swapped base and exponent when converting between log and exponential form",
    scale_factor_area_unsq: "Used linear scale factor k instead of k² for area (or k³ for volume)",
    polygon_angle_formula_off: "Used 180n instead of 180(n - 2) for interior polygon angle sum",
    diameter_used_as_radius: "Plugged diameter into a radius formula (πr², 2πr, or circle equation)",
    circle_radius_not_squared: "Read r² directly as the radius instead of taking √RHS",
    sohcahtoa_wrong_ref_angle: "Used opposite/adjacent relative to the wrong acute angle",
    trig_period_formula_swap: "Used 2π·B instead of 2π/B (or 360°/B) for trig period",
    sd_shift_vs_scale: "Thought adding a constant changes standard deviation or range",
    conditional_prob_grand_total: "Divided by the grand total instead of the 'given that' subgroup row/column",
    perm_vs_comb_order: "Used permutations when order doesn't matter (or combinations when it does)",
    desmos_complex_radian_trap: "Left Desmos in Radians after using Complex Mode (must reset to Degrees)",
    desmos_tilde_single_root: "Assumed Desmos ~ regression finds all solutions on a multi-root equation"
  };

  root.WATCHOUT_LABELS = WATCHOUT_LABELS;
  root.LessonsData = root.LessonsData || {};
  root.LessonsData.WATCHOUT_LABELS = WATCHOUT_LABELS;
})(typeof window !== "undefined" ? window : globalThis);
