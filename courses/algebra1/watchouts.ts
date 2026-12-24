/**
 * Algebra 1 plain-English "My Top 2 Watch-Outs" dictionary (16 canonical tags across Units 1–9).
 */
const r = String.raw;

export const WATCHOUT_LABELS: Readonly<Record<string, string>> = {
  sign_flip_point_slope: r`In point-slope form $y - y_1 = m(x - x_1)$, subtracting a negative turns into addition: $x - (-4) = x + 4$.`,
  perp_reciprocal_sign: r`Perpendicular slopes are OPPOSITE reciprocals — flip the fraction AND change the sign ($m \to -\frac{1}{m}$).`,
  abs_single_branch: r`Isolate $|ax + b| = c$ first, then write BOTH branches ($ax + b = c$ and $ax + b = -c$); if $c < 0$, stop — No Solution.`,
  inequality_flip_missed: "Flip the inequality symbol whenever you multiply or divide both sides by a negative number.",
  system_half_solution: r`A linear system's solution is an ordered pair $(x, y)$ — substitute back to find the second coordinate before submitting.`,
  function_input_vs_output: r`$f(3)$ means plug $3$ in for $x$; $f(x) = 3$ means set the output equal to $3$ and solve for $x$.`,
  decay_rate_as_base: r`For $r\%$ exponential decay, the base multiplier is $1 - r$ (e.g., $15\%$ decay uses $b = 0.85$, not $0.15$).`,
  freshman_dream: r`Never distribute an exponent across a sum: $(x + a)^2 = x^2 + 2ax + a^2$, not $x^2 + a^2$.`,
  unfactored_gcf: "Always check for a greatest common factor (numeric and variable) before applying trinomial or difference-of-squares factoring.",
  quadratic_missing_zero: "Set a quadratic equal to $0$ before applying the Zero-Product Property or reading $a, b, c$ for the Quadratic Formula.",
  missing_plus_minus: r`Taking the square root of both sides produces BOTH $+$ and $-$ roots: $(x - h)^2 = k \Rightarrow x - h = \pm\sqrt{k}$.`,
  extraneous_root_unchecked: "Squaring both sides of a radical equation can create fake roots — always plug every candidate back into the original equation.",
  center_spread_mismatch: "Outliers or strong skew: use the median with the IQR. Symmetric with no outliers: use the mean with the standard deviation. Never mix the pairs.",
  sd_not_spread: "Standard deviation measures how far values are from the mean. The set with values farther from the mean has the larger one.",
  residual_sign_flipped: r`A residual is always Actual minus Predicted ($e = y - \hat{y}$), never $\hat{y} - y$.`,
  correlation_as_causation: "A strong correlation $r$ shows association, not cause and effect — check for lurking variables before claiming causation."
};

export const UNIT_BOSS_WATCHOUTS: Readonly<Record<string, readonly string[]>> = {
  U1: ["sign_flip_point_slope", "abs_single_branch"],
  U2: ["system_half_solution", "inequality_flip_missed"],
  U3: ["function_input_vs_output", "sign_flip_point_slope"],
  U4: ["decay_rate_as_base", "function_input_vs_output"],
  U5: ["freshman_dream", "unfactored_gcf"],
  U6: ["sign_flip_point_slope", "function_input_vs_output"],
  U7: ["quadratic_missing_zero", "missing_plus_minus"],
  U8: ["extraneous_root_unchecked", "freshman_dream"],
  U9: ["residual_sign_flipped", "correlation_as_causation"]
};
