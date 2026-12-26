# Vebert Does Math — Cross-Course `conceptId` Taxonomy (`concept-id-taxonomy.md`)

**Status:** Authoritative for all v2 cartridges (`prealgebra`, `algebra1`, `sat-math`, `act-math`, and all future courses: Geometry, Algebra 2, AP Precalculus, AP Calculus AB/BC, AP Statistics).
**Schema Rule (`@vdm/contracts`):** `ConceptIdSchema = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+){1,5}$/` (2 to 6 dot-separated lowercase snake_case segments).

---

## 1. Purpose & Design Rules

`conceptId` is the primary key linking skills across courses inside `learning_concept_mastery` (FSRS stability, difficulty, and Stage 0–3 mastery). Getting it right solves two competing needs:

1. **Credit & Refresher Linking:** Mastering a concept in Algebra 1 should automatically credit the same concept in SAT/ACT prep, and missing a concept in SAT/ACT should link cleanly to the matching Prealgebra or Algebra 1 Foundation refresher.
2. **Preventing Accidental Auto-Unlock (`conceptGraphUnlockPct`):** A student who masters a *foundational* version of a topic in Prealgebra (e.g., 1-step literal formulas) must **not** accidentally auto-unlock a deeper high school Algebra 1 or Algebra 2 unit via `unitGating.conceptGraphUnlockPct` (default `0.8`).

### Naming Grammar

```text
<domain>.<topic>.<concept>[.<depth>]
```

* **3 segments (canonical base concept):** Used for the primary, course-level concept (e.g., `alg.quad.solve_roots`, `fn.exp.growth_decay`, `stats.bivar.scatter_residuals`).
* **4 segments (depth sub-ID):** Used when a later course goes meaningfully deeper on the same concept, OR when a narrower sub-skill is isolated in a core course while a test-prep course tests the umbrella concept:
  * Prealgebra: `alg.linear.literal_formulas` $\to$ Algebra 1: `alg.linear.literal_formulas.factor_target`
  * Algebra 1: `alg.quad.solve_roots` $\to$ Algebra 2: `alg.quad.solve_roots.complex`
  * Algebra 1: `fn.exp.graphs` $\to$ Algebra 2 / AP Precalc: `fn.exp.graphs.log_inverse`
* **Prefix matching rule:** When a test-prep course or Mentor View looks up Foundation refreshers, a base ID (`alg.quad.solve_roots`) matches exact IDs first and child sub-IDs (`alg.quad.solve_roots.*`) second. Exact equality is still used for `resolveUnitAccess()` unit-gating credit, so a base Prealgebra concept never unlocks a `.depth` Algebra 1/2 skill.

---

## 2. Locked Top-Level Domains

Every math-content skill in every course **must** use one of these 9 content domains:

| Prefix | Scope | Example IDs |
| :--- | :--- | :--- |
| `num.*` | Number sense, integers, fractions, decimals, primes, radicals, complex numbers | `num.radicals.simplify_exact`, `num.complex.ops` |
| `ratio.*` | Ratios, proportions, unit rates, percents, dimensional analysis | `ratio.percent.change`, `ratio.rates.units` |
| `alg.*` | Expressions, linear equations/inequalities, systems, polynomials, quadratics, rationals, sequences | `alg.linear.point_slope`, `alg.poly.factor_monic`, `alg.quad.solve_roots` |
| `fn.*` | Function notation, domain/range, graph features, transformations, piecewise, exponentials, logs, inverses | `fn.notation.eval_solve`, `fn.exp.growth_decay`, `fn.log.properties` |
| `geo.*` | Angles, polygons, triangles, circles, area/volume, similarity, coordinate geometry, proof, congruence, rigid motions, constructions | `geo.proof.lines_angles`, `geo.coord.distance_midpoint`, `geo.circles.arc_sector_angles` |
| `trig.*` | Right-triangle trig, unit circle, radians, identities, trig graphs | `trig.right.sohcahtoa`, `trig.unit_circle.radians`, `trig.graphs.amplitude_period` |
| `stats.*` | Center/spread, box/dot plots, probability, two-way tables, regression/residuals, inference | `stats.spread.box_iqr_outliers`, `stats.prob.two_way_conditional`, `stats.bivar.scatter_residuals` |
| `vec.*` | Vectors, matrices, polar/parametric | `vec.matrix.ops`, `vec.vectors.components` |
| `calc.*` | Limits, continuity, derivatives, integrals, differential equations, series (AP Calc AB/BC) | `calc.limits.algebraic`, `calc.deriv.chain_rule`, `calc.int.u_sub` |

### Exam-Craft-Only Prefixes (`sat.*`, `act.*`)
* Reserve `sat.*` and `act.*` **strictly** for test-specific strategy, pacing, Desmos hacks, SPR formatting, and triage (`sat.desmos.core_graph_table`, `act.strategy.attempt_plan`).
* Never put general math content under `sat.*` or `act.*`.

---

## 3. Canonical Topic Names (Preventing Drift)

Use these exact second-level topic tokens across all cartridges:

* Under `alg.*`: `expr`, `linear`, `ineq`, `systems`, `poly`, `quad` *(never `quadratic`)*, `rational`, `radicals`, `sequences`
* Under `fn.*`: `notation` *(never `alg.func.*`)*, `domain_range`, `graph`, `transform`, `piecewise`, `exp` *(never `alg.exp.*`)*, `log`, `inverse`
* Under `geo.*`: `angles`, `triangles`, `similarity`, `right_tri`, `circles`, `coord`, `area`, `solids`, and, new with Geometry, `foundations`, `construct`, `logic`, `proof`, `transform`, `congruence`, `quads`. Prealgebra also uses `volume`; new skills use `solids`.
* Under `trig.*`: `right` *(never `geo.trig.*`)*, `unit_circle`, `identities`, `graphs`, `general`
* Under `stats.*`: `center`, `spread`, `prob`, `bivar` *(never `bivariate`)*, `inf` *(never `sampling`)*, `counting`

### Geometry topics and names

The seven new `geo.*` topics cover:

* `geo.foundations`: points, lines, planes, definitions, segments
* `geo.construct`: compass-and-straightedge constructions
* `geo.logic`: conditional statements, converses, counterexamples
* `geo.proof`: every skill whose main work is building or completing a proof
* `geo.transform`: rigid motions, symmetry, transformations of figures (graphs of functions stay under `fn.transform`)
* `geo.congruence`: congruent figures and triangle congruence criteria
* `geo.quads`: parallelograms, special quadrilaterals, trapezoids, kites

All 61 Geometry skills (`docs/v2/vdm-geometry-v2-specs/01-geometry-curriculum-and-questions.md`). A four-segment name extends one already used in Prealgebra, Algebra 1, SAT or ACT: it links the courses for review but gives no credit for the broader skill.

| Skill | `conceptId` |
| :--- | :--- |
| 1.1 Points, Lines, Planes & Precise Definitions | `geo.foundations.language` |
| 1.2 Segments: Addition, Midpoints & Bisectors | `geo.foundations.segments` |
| 1.3 Angles: Addition, Bisectors & Special Pairs | `geo.angles.pairs_triangle.algebraic` |
| 1.4 Compass-and-Straightedge Constructions | `geo.construct.core` |
| 1.5 Conditional Statements & Counterexamples | `geo.logic.conditionals` |
| 1.6 What the Givens Let You Conclude | `geo.proof.conclusions` |
| 2.1 Transformations as Functions; Rigid or Not | `geo.transform.functions` |
| 2.2 Translations & Reflections | `geo.transform.translate_reflect` |
| 2.3 Rotations | `geo.transform.rotate` |
| 2.4 Sequences of Motions & Congruent Figures | `geo.transform.compose_congruent` |
| 2.5 Symmetry of Figures | `geo.transform.symmetry` |
| 3.1 Parallel Lines & Transversals | `geo.angles.parallel_triangles.transversal` |
| 3.2 Proving Lines Parallel | `geo.proof.parallel_converse` |
| 3.3 Writing Proofs About Lines & Angles | `geo.proof.lines_angles` |
| 3.4 Perpendicular Bisectors & Distance to a Line | `geo.proof.perp_bisector` |
| 3.5 Triangle Angle Sum, Exterior Angles & Added Lines | `geo.angles.parallel_triangles.angle_chase` |
| 4.1 Congruent Figures & Matching Parts | `geo.congruence.correspondence` |
| 4.2 SSS & SAS | `geo.congruence.sss_sas` |
| 4.3 ASA, AAS & HL; Why SSA and AAA Fail | `geo.congruence.asa_aas_hl` |
| 4.4 Proving Triangles Congruent | `geo.proof.triangle_congruence` |
| 4.5 Using Congruent Triangles (CPCTC) & Overlapping Triangles | `geo.proof.cpctc` |
| 5.1 Isosceles & Equilateral Triangles | `geo.triangles.isosceles` |
| 5.2 Triangle Midsegments | `geo.triangles.midsegment` |
| 5.3 Special Points: Circumcenter, Incenter, Centroid & Orthocenter | `geo.triangles.centers` |
| 5.4 Triangle Inequality & Side–Angle Order | `geo.triangles.inequalities` |
| 5.5 Two-Triangle Comparisons & Indirect Proof | `geo.proof.indirect` |
| 6.1 Angles of Polygons | `geo.angles.polygons.interior_exterior` |
| 6.2 Properties of Parallelograms | `geo.quads.parallelogram_properties` |
| 6.3 Proving a Quadrilateral Is a Parallelogram | `geo.proof.parallelogram` |
| 6.4 Rectangles, Rhombi, Squares & the Quadrilateral Family | `geo.quads.special_family` |
| 6.5 Trapezoids & Kites | `geo.quads.trapezoid_kite` |
| 7.1 Dilations | `geo.similarity.scale.dilations` |
| 7.2 Similar Polygons, Perimeter & Area Ratios | `geo.triangles.similarity_area.ratios` |
| 7.3 Proving Triangles Similar: AA, SAS & SSS | `geo.similarity.scale.criteria` |
| 7.4 Proportional Parts in Triangles & Parallel Lines | `geo.similarity.scale.side_splitter` |
| 7.5 Similarity Proofs & Indirect Measurement | `geo.proof.similarity` |
| 7.6 Similarity in Right Triangles & the Pythagorean Theorem | `geo.triangles.similarity_area.altitude` |
| 8.1 Pythagorean Theorem, Converse & Classification | `geo.triangles.pythag_special.converse` |
| 8.2 Special Right Triangles | `geo.triangles.pythag_special.ratios` |
| 8.3 Trig Ratios & Complementary Angles | `trig.right.cofunction.ratios` |
| 8.4 Solving Right Triangles | `geo.right_tri.trig_pyth.solve` |
| 8.5 Elevation, Depression & Multi-Step Models | `geo.right_tri.trig_pyth.models` |
| 8.6 Any Triangle: Sine Area Formula & Laws of Sines and Cosines (+) | `trig.general.laws` |
| 9.1 Central Angles, Arcs & Chords | `geo.circles.arc_sector_angles.central_chords` |
| 9.2 Inscribed Angles & Inscribed Quadrilaterals | `geo.circles.arc_sector_angles.inscribed` |
| 9.3 Tangent Lines | `geo.circles.arc_sector_angles.tangents` |
| 9.4 Angles & Lengths from Chords, Secants & Tangents | `geo.circles.arc_sector_angles.secants` |
| 9.5 Arc Length & Sector Area | `geo.circles.arc_sector_angles.length_area` |
| 9.6 Radian Measure | `trig.unit_circle.radians.arc_ratio` |
| 10.1 Distance, Midpoint & Dividing a Segment | `geo.coord.distance_midpoint.partition` |
| 10.2 Slopes of Parallel & Perpendicular Lines | `geo.coord.slope_criteria` |
| 10.3 Coordinate Proofs | `geo.proof.coordinate` |
| 10.4 Perimeter & Area on the Coordinate Plane | `geo.coord.perimeter_area` |
| 10.5 Equations of Circles | `geo.circles.equation_general.standard` |
| 10.6 Parabolas from a Focus & Directrix | `geo.coord.parabola_focus` |
| 11.1 Area of Polygons & Composite Figures | `geo.area.composite.polygons` |
| 11.2 Surface Area | `geo.solids.volume_sa_scaling.surface` |
| 11.3 Volume of Prisms & Cylinders; Cavalieri's Principle | `geo.solids.volume_sa_scaling.prisms_cavalieri` |
| 11.4 Volume of Pyramids, Cones & Spheres | `geo.solids.volume_sa_scaling.pyramids_spheres` |
| 11.5 Cross-Sections & Solids of Rotation | `geo.solids.cross_sections` |
| 11.6 Scaling, Density & Design | `geo.solids.volume_sa_scaling.density_design` |

---

## 4. Drift Reconciliation Map (Prealgebra, SAT, ACT)

Because v2 has not yet been applied to live production students (`docs/v2/v2-handoff.md` §2.1), all existing drift across `courses/sat-math/`, `courses/act-math/`, and `courses/prealgebra/` can be reconciled in one clean pass:

| Current Drifted ID | Cartridge(s) | Canonical Target ID | Reason |
| :--- | :--- | :--- | :--- |
| `alg.quadratic.parabola_features` | `act-math` | `alg.quad.forms_vertex` | Unify `quadratic` $\to$ `quad` |
| `alg.quadratic.solve_roots` | `act-math` | `alg.quad.solve_roots` | Unify `quadratic` $\to$ `quad` |
| `alg.func.eval_composition` | `sat-math` | `fn.notation.eval_compose` | Move functions to `fn.*` |
| `alg.func.transformations` | `sat-math` | `fn.transform.shifts_scale` | Move functions to `fn.*` |
| `fn.notation.compose` | `act-math` | `fn.notation.eval_compose` | Align SAT & ACT |
| `alg.exp.laws_rational_exp` | `sat-math` | `fn.exp.laws_rational` | Move exponentials to `fn.exp.*` |
| `alg.exp.growth_decay_linear` | `sat-math` | `fn.exp.growth_decay` | Move exponentials to `fn.exp.*` |
| `alg.exp.period_rewrites` | `sat-math` | `fn.exp.period_rewrites` | Move exponentials to `fn.exp.*` |
| `alg.exp.shifted_asymptote_fit` | `sat-math` | `fn.exp.shifted_asymptote` | Move exponentials to `fn.exp.*` |
| `fn.exponential.models` | `act-math` | `fn.exp.growth_decay` | Align `exponential` $\to$ `exp` |
| `alg.literal.isolate_variable` | `sat-math` | `alg.linear.literal_formulas.isolate` | Align under `alg.linear.literal_formulas` |
| `alg.percent.change_reverse` | `sat-math` | `ratio.percent.change` | Align with Prealgebra/ACT `ratio.*` |
| `alg.percent.chains_multi_var` | `sat-math` | `ratio.percent.chains` | Move percents to `ratio.*` |
| `alg.ratio.part_whole_prop` | `sat-math` | `ratio.proportion.scale` | Align with Prealgebra/ACT `ratio.*` |
| `alg.rates.density_avg_speed` | `sat-math` | `ratio.rates.density_speed` | Move rates to `ratio.*` |
| `alg.units.dimensional_power` | `sat-math` | `ratio.rates.units.power` | Depth sub-ID of `ratio.rates.units` |
| `alg.rad_rat.equations_extraneous` | `sat-math` | `alg.radicals.equations_extraneous` | Split radical vs. rational cleanly |
| `alg.rational.radical_extraneous` | `act-math` | `alg.radicals.equations_extraneous` | Align SAT & ACT |
| `alg.rat.division_holes_structure` | `sat-math` | `alg.rational.division_holes` | Unify `rat` $\to$ `rational` |
| `geo.trig.radians_unit_circle` | `sat-math` | `trig.unit_circle.radians` | Move trig to `trig.*` |
| `geo.trig.right_cofunction` | `sat-math` | `trig.right.cofunction` | Move trig to `trig.*` |
| `stats.bivariate.models` | `act-math` | `stats.bivar.scatter_residuals` | Unify `bivariate` $\to$ `bivar` |
| `stats.prob.conditional` | `act-math` | `stats.prob.two_way_conditional` | Align SAT & ACT |
| `stats.sampling.inference` | `act-math` | `stats.inf.sampling_moe_scope` | Unify `sampling` $\to$ `inf` |

---

## 5. Checklist for Adding a New Cartridge

1. Check this file before minting any new `conceptId`.
2. Reuse an exact existing 3-segment ID if the skill teaches the same level of mastery.
3. Add a `.depth` 4th segment if the skill significantly extends an earlier course's concept (so `conceptGraphUnlockPct` does not prematurely unlock the new course's unit).
4. Keep `sat.*` / `act.*` strictly for exam craft; never invent new top-level prefixes without updating Section 2.
5. Verify with `npm run typecheck && npx vitest run`.
