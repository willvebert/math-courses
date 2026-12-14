# ACT Math Interactive Micro-Labs & 7-Part Lesson Specification (`02c-act-math-widgets-and-lessons-spec.md`)

**Cartridge:** `courses/act-math/` (`widgets-course.js`, `lessons-data.js`, `lessons-u0-u3.js`, `lessons-u4-u6.js`, `lessons-u7-u10.js`)  
**Depends On:** `00-platform-core-spec.md` (v1.2.3), `03-platform-data-contracts-and-schemas.md` (v1.2), `01-act-math-architecture-prd.md`, `02-act-math-curriculum-blueprint.md`, `02b-act-math-style-and-desmos-compliance.md`

---

## 1. Technical Rules for `widgets-course.js`
- Mount every Guided Micro-Lab inside `Widgets.createMicroLabShell()` from `../../core/widgets-core.js` with **3 curated missions** per lab.
- **100% CSS Custom Properties:** Use zero hardcoded hex colors in SVG fills/strokes or widget styles so Light Mode, Dark Mode, and `@media print` render cleanly.
- **Click-First + Keyboard-Accessible Controls:** Zero required drag-and-drop gestures; include a collapsed **"Try Your Own Numbers"** sandbox drawer in each Micro-Lab.

---

## 2. All 18 Guided Micro-Labs (`U0.M1`–`U10.M2`)

| Lab ID | Skill | Title & Interactive Mechanics |
| :--- | :--- | :--- |
| `U0.M1` | `U0.S1` | **45-Q / 50-Min Pacing & Two-Pass Simulator:** Allocate time across 9-Q checkpoints, trigger the 2-minute skip rule, and verify 4-choice expected guessing gains. |
| `U0.M2` | `U0.S5` | **T-G-U-M Word Problem Dissector:** Highlight Target first, strip narrative filler, flag unit/boundary traps (years vs. months, $x=0$ vs. $x=1$), and assemble the equation. |
| `U1.M1` | `U1.S4` | **Complex Powers & Argand Plane Explorer:** Step through the $i^1, i^2, i^3, i^4$ cycle mod 4 and visualize conjugate multiplication $(a+bi)(a-bi) = a^2+b^2$. |
| `U1.M2` | `U1.S5` | **Matrix Dimensions & $2\times 2$ Determinant Lab:** Check $(m\times n)(n\times p)$ compatibility and toggle entries to see $ad - bc$ update live. |
| `U2.M1` | `U2.S3` | **Successive & Reverse Percent Multiplier Lab:** Compare naive percent addition vs. true multiplicative chaining $(1 \pm r_1)(1 \pm r_2)$ and reverse pre-discount solving. |
| `U3.M1` | `U3.S3` | **Standard Form Slope & Perpendicular Flipper:** Toggle $Ax+By=C$ coefficients to see $-A/B$ and the negative-reciprocal perpendicular slope $-1/m$. |
| `U3.M2` | `U3.S5` | **Linear System Solution-Count Explorer:** Adjust slope/intercept ratios to transition between 1 intersection, parallel (0 solutions), and coincident ($\infty$ solutions). |
| `U4.M1` | `U4.S2` | **Discriminant & Root-Count Visualizer:** Adjust $a, b, c$ to watch $b^2 - 4ac$ switch between 2 real roots, 1 repeated tangent root, and 2 complex roots. |
| `U4.M2` | `U4.S6` | **Arithmetic vs. Geometric Sequence Builder:** Compare constant additive step $d$ vs. constant multiplicative ratio $r$ and verify $n$-th term formulas. |
| `U5.M1` | `U5.S3` | **Function Transformation Shifter:** Toggle $a, h, k$ in $a\cdot f(x-h)+k$ to observe why $x-h$ shifts right while $+k$ shifts up. |
| `U5.M2` | `U5.S6` | **Exponential $\leftrightarrow$ Logarithm Loop Converter:** Map $b^y = x \iff \log_b(x) = y$ and test product/quotient/power log identities numerically. |
| `U6.M1` | `U6.S1` | **Parallel Transversal & Auxiliary Line Lab:** Click angle pairs (corresponding, alternate interior, co-interior) and toggle an auxiliary parallel line inside a "crook" angle. |
| `U7.M1` | `U7.S3` | **Circle Center-Radius & Completing-the-Square Lab:** Convert $x^2+y^2+Dx+Ey+F=0$ into $(x-h)^2+(y-k)^2=r^2$ without dropping the sign flip or $\sqrt{r^2}$. |
| `U8.M1` | `U8.S1` | **Right-Triangle Reference Angle & SOHCAHTOA Lab:** Switch reference angle between acute vertices $\theta$ and $90^\circ-\theta$ to see Opposite/Adjacent swap and cofunctions match. |
| `U8.M2` | `U8.S4` | **Trig Wave Amplitude, Period & Midline Tuner:** Adjust $A, B, D$ in $A\sin(Bx)+D$ to verify period $= 2\pi/|B|$ (or $360^\circ/|B|$). |
| `U9.M1` | `U9.S3` | **Permutation vs. Combination Slot Counter:** Toggle "Order Matters" on/off to watch $_nP_r$ divide by $r!$ into $_nC_r$. |
| `U10.M1` | `U10.S1` | **ACT Testing Desmos Mode & Restriction Simulator:** Replicate official SY2026–2027 ACT Testing Desmos behavior (Degrees default, Complex Mode -> Radians trap without auto-reset, and disabled `sec`/`csc`/`cot`/`mad`/`cov`/folders/notes). |
| `U10.M2` | `U10.S6` | **ACT Desmos Regression & `Log Mode` Workbench:** Fit linear, quadratic, and exponential (`y1 ~ a*b^x1` with explicit `Log Mode` toggle) models to table points. |

---

## 3. Six Custom ACT Visual Renderers (`Widgets.registerVisual`)
Register these 6 CSS-tokenized SVG/HTML visual types in `widgets-course.js` so desktop, mobile, and `@media print` render geometry, trig, matrix, and statistics items cleanly:
1. `"angle-diagram"` — Parallel lines, transversals, polygons, and angle arcs with labeled degree/algebraic measures.
2. `"triangle-trig"` — Right and oblique triangles with right-angle squares, tick marks (isosceles), and labeled sides/angles.
3. `"circle-arc"` — Circles with shaded sectors, central/inscribed angles, chords, and diameter/radius callouts.
4. `"solid-3d"` — Clean dashed-back isometric prisms, cylinders, cones, pyramids, and spheres with dimension lines.
5. `"matrix-grid"` — Bracketed $2\times 2$ / $2\times 3$ matrices and 2D vector arrows.
6. `"stats-plot"` — Box plots, paired dot plots, histograms, and scatterplots with optional regression line.

---

## 4. Canonical 62-Skill Coverage Matrix & Lesson Contracts
Every skill in `window.LessonsData` (all 62 skills across `lessons-u0-u3.js` [22], `lessons-u4-u6.js` [18], `lessons-u7-u10.js` [22]) satisfies `core/test-core.js` Assertion #3:
- `whyItMatters` >= 35 words (using label `"Why ACT Tests This"`),
- `intuition` >= 55 words,
- `steps` 3–5 concise procedural steps,
- `examples` >= 2 (`annotated` + `predict`),
- `traps` >= 1 with concrete `numericProof`,
- `refresherCard.bullets` >= 3,
- Either a registered `microLabId` (18 skills) or populated `contrastCard` (44 skills; plus every `U10` skill ships a *"When Desmos Wins vs. When Paper Wins"* `contrastCard`),
- 22 high-trap skills include `errorDebugger`,
- 14 modeling skills (`hasWordScaffold: true`: `U0.S5`, `U0.S6`, `U2.S1`, `U2.S2`, `U2.S4`, `U2.S5`, `U3.S4`, `U3.S5`, `U4.S6`, `U5.S5`, `U6.S6`, `U7.S5`, `U9.S2`, `U9.S5`) include `wordScaffold`.

### Upgraded `wordScaffold` Payload Standard (14 Modeling Skills)
On every skill where `hasWordScaffold === true`, `problem.wordScaffold` MUST include:
1. `cluePhrases[]` with **at least 1 explicit distractor or unit-trap tag** (e.g., `{ text: "for 3 years", role: "Unit Trap — convert to 36 months!" }`).
2. `varPrompt` + `varOptions[]` forcing exact target/variable selection before equation setup.
3. `modelCanonical` + `modelLatex` requiring symbolic setup before solving.
4. `sanityQuestion` + `sanityAnswer` running a 5-second boundary or magnitude check.

---

## 5. Complete 30-Tag `WATCHOUT_LABELS` Dictionary (`lessons-data.js`)

```javascript
window.WATCHOUT_LABELS = {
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
```
