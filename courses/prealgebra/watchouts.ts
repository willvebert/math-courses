/**
 * Prealgebra plain-English "My Top 2 Watch-Outs" dictionary (50 canonical tags across Units 0–9).
 */
const r = String.raw;

export const WATCHOUT_LABELS: Readonly<Record<string, string>> = {
  // Unit 0
  fact_cluster_miss: "Slow down on 6s, 7s, 8s, 9s, and 12s — double-check by splitting into a friendlier fact.",
  fake_prime: "Check digit sums for 3 and test 7 on sneaky numbers like 51, 57, 87, and 91 before calling a number prime.",
  composite_leaf_unsplit: "Keep branching factor trees until every leaf is prime — don't stop at 4, 6, 8, or 9.",
  gcf_lcm_inversion: "GCF is smaller (fits inside both numbers); LCM is larger (both numbers count up into it).",

  // Unit 1
  double_neg_add_trap: r`Two negatives added together stay negative ($-7 - 4 = -11$); only multiplying/dividing two negatives turns positive.`,
  sub_neg_sign_miss: r`Subtracting a negative flips to addition: $a - (-b) = a + b$.`,
  neg_base_paren_trap: r`Check parentheses on exponents: $(-3)^2 = 9$, but $-3^2 = -9$.`,
  zero_div_swap: r`Zero on top equals $0$; zero on the bottom is Undefined.`,
  left_to_right_gems: "Finish Grouping and Multiplication/Division before adding or subtracting from left to right.",

  // Unit 2
  add_denominators_across: "Never add denominators — get a common denominator first, then combine only the numerators.",
  lcd_numerator_unscaled: "When you scale a denominator to the LCD, multiply the top by that exact same factor.",
  forgot_reciprocal: "To divide fractions, flip the second fraction (Keep–Change–Flip) before multiplying.",
  cross_cancel_on_div: "Flip the second fraction first — never cross-cancel while a division sign is still there.",
  unreduced_fraction: "Always check if numerator and denominator share a common factor before submitting.",

  // Unit 3
  bare_neg_substitution: "Wrap negative values in parentheses every time you plug them in, especially before squaring.",
  forced_closure: r`Stop when terms don't match: $3x + 5$ cannot combine into $8x$.`,
  pre_distributive_add: "Watch the STOP wall: multiply into parentheses before adding or subtracting a number sitting in front.",
  partial_distribution_sign: "Keep the minus sign glued to the outside multiplier and multiply it into every term inside.",
  partial_distribution_dropped: "Multiply the outside number into the second term inside parentheses, not just the first.",
  subtraction_reversal: r`'7 less than $n$' flips the order to $n - 7$, not $7 - n$.`,

  // Unit 4
  same_side_sign_flip: "Combine like terms on the same side as-is; only use opposite operations when crossing the equals sign.",
  forgot_scale_constant: "When clearing fractions by multiplying by the LCD, multiply standalone whole numbers too.",
  zero_solution_as_none: r`$3x = 0$ has the real answer $x = 0$ — it is NOT 'No Solution'.`,
  literal_partial_divide: r`When dividing both sides of a formula by $B$, divide every term on the other side by $B$.`,
  inverted_final_division: r`In $ax = b$, divide both sides by the coefficient $a$ attached to $x$, not the other way around.`,

  // Unit 5
  arrow_tip_shading: r`If the variable is on the right ($-4 \ge x$), rewrite it variable-first ($x \le -4$) before shading.`,
  forgot_sign_flip: "Flip the inequality symbol whenever you multiply or divide both sides by a negative number.",
  phantom_sign_flip: "Only flip when dividing/multiplying by a negative — a negative answer alone does NOT flip the sign.",
  compound_half_flip: "In a 3-part compound inequality, apply every step to all three parts and flip both signs if dividing by a negative.",
  at_most_gt_swap: r`'At most' means $\le$ (ceiling); 'at least' means $\ge$ (floor).`,

  // Unit 6
  unprotected_binomial_cross: r`Wrap binomials like $(x + 3)$ in parentheses before cross-multiplying a proportion.`,
  upside_down_conversion: "Set conversion fractions so the old unit sits opposite itself (top vs. bottom) and cancels cleanly.",
  wrong_percent_denom: "Percent change always divides by the ORIGINAL (starting) amount, not the new amount.",
  reverse_percent_addback: r`Don't add 20% back onto a sale price — set up $0.80p = \text{sale}$ and divide by $0.80$.`,

  // Unit 7
  mul_exponents_on_product: r`Same base multiplied → ADD exponents ($x^3 \cdot x^4 = x^7$); power to a power → MULTIPLY ($(x^3)^4 = x^{12}$).`,
  dropped_coeff_power: r`Raise the front number to the outside power too: $(3x^2)^2 = 9x^4$, not $3x^4$.`,
  neg_exp_as_neg_number: r`A negative exponent flips to a fraction ($2^{-3} = \frac{1}{8}$); it does NOT make the answer negative.`,
  zero_exp_as_zero: r`Anything non-zero to the 0 power equals $1$, not $0$ (and watch $5x^0 = 5$ vs. $(5x)^0 = 1$).`,
  incomplete_square_extract: r`Check the number left inside $\sqrt{\phantom{x}}$ — if 4, 9, 16, or 25 still divides it, keep pulling squares out.`,
  renorm_exp_wrong_direction: "In scientific notation, shrinking the front number by 10 makes the exponent go UP by 1 (and vice versa).",

  // Unit 8
  slope_inverted_run_over_rise: r`Slope is Rise over Run ($\frac{y_2 - y_1}{x_2 - x_1}$) — keep $y$-values on top.`,
  slope_mismatched_order: "Subtract coordinates in the same direction top and bottom, and watch double negatives.",
  horiz_vert_swap: r`$y = c$ is horizontal (slope $0$); $x = c$ is vertical (undefined slope).`,
  unit_step_table_assumption: r`Check how much $x$ jumps in a table — don't assume $\Delta x = 1$ before finding slope.`,
  slope_intercept_swap: r`In $y = mx + b$, $m$ is the rate per unit and $b$ is the starting value at $x = 0$.`,

  // Unit 9
  stopped_at_x_not_angle: r`Re-read whether the question asks for $x$ or for the actual angle measure.`,
  diameter_used_as_radius: r`Check if a circle gives diameter $d$ — cut it in half ($r = d \div 2$) before using $\pi r^2$.`,
  pyth_always_add_hypotenuse: r`Find the side across from the $90^\circ$ corner first — if you already have $c$, subtract ($c^2 - a^2$).`,
  pyth_forgot_sqrt: r`Don't stop at $c^2$ — take the square root at the end to find the side length.`,
  unsorted_median: "Always sort the data list from smallest to largest before picking the median."
};

export const UNIT_BOSS_WATCHOUTS: Readonly<Record<string, readonly string[]>> = {
  U0: ["fake_prime", "gcf_lcm_inversion"],
  U1: ["double_neg_add_trap", "neg_base_paren_trap"],
  U2: ["add_denominators_across", "forgot_reciprocal"],
  U3: ["pre_distributive_add", "partial_distribution_sign"],
  U4: ["same_side_sign_flip", "forgot_scale_constant"],
  U5: ["forgot_sign_flip", "arrow_tip_shading"],
  U6: ["unprotected_binomial_cross", "reverse_percent_addback"],
  U7: ["dropped_coeff_power", "neg_exp_as_neg_number"],
  U8: ["slope_inverted_run_over_rise", "unit_step_table_assumption"],
  U9: ["diameter_used_as_radius", "pyth_always_add_hypotenuse"]
};
