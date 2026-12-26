# Geometry course plan: units, skills and questions

**Status:** Stage 1 approved by the owner on 2026-12-25 (`07-cartridge-build-playbook.md`), including the unit order.
**Date:** 2026-12-25
**Course:** `courses/geometry/` (`id: "geometry"`, `subject: "math"`, `syncPrefix: "GEO"`)
**Size:** 11 units, 61 skills, 244 question types plus 1 that is practice only, 17 labs

## How to read this

- **Level 1** is a first correct use. **Level 2** is the expected standard. **Level 3** is the ceiling and must stay in the course. Levels are the author's judgment until tested (`v2-handoff.md` decision 19).
- **Answer types:** "proof builder" is new and "name" needs one grading fix; see `02`, Section 3. The rest exist today.
- **Wording** is the instruction the question uses. The grader reads some of these words, so keep them.
- **Room for variety** is a planning estimate against the 40-question minimum. Confirm it by test before a skill is finished.
- **Faded steps** and **word-problem help** are promises. "Yes" on faded steps means every question type gets them, including the choice types. "Yes" on word help means every question with a story has a breakdown.
- **Links** are the earlier skills offered after three misses in a row.
- Every lesson gets a picture. Every skill has a lab or a contrast card.

- **Explain it** is one written question at the end of each unit. A tutor scores it. The student may score it first, but does not have to. It never counts toward passing and never holds up a unit. Rules: `written-explanations-addition.md`.

## Units at a glance

| Unit | Title | Area | Skills | Days | Labs |
| --- | --- | --- | ---: | ---: | ---: |
| U1 | Language, Measurement & Logic | A | 6 | 13 | 2 |
| U2 | Transformations & Symmetry | A | 5 | 11 | 2 |
| U3 | Parallel Lines, Angles & First Proofs | A | 5 | 11 | 1 |
| U4 | Congruent Triangles & Proof | A | 5 | 11 | 2 |
| U5 | Relationships Inside Triangles | A | 5 | 11 | 1 |
| U6 | Polygons & Quadrilaterals | A | 5 | 11 | 1 |
| U7 | Similarity | B | 6 | 13 | 2 |
| U8 | Right Triangles & Trigonometry | B | 6 | 13 | 1 |
| U9 | Circles | C | 6 | 13 | 2 |
| U10 | Coordinate Geometry | C | 6 | 13 | 1 |
| U11 | Measurement, Solids & Modeling | D | 6 | 13 | 2 |

Days allow two per skill and one for the unit check. With five cumulative tests, the course is 138 days: about 35 weeks at 4 days a week. Algebra 1 is 30 weeks.

**Areas:** A Reasoning, congruence and proof · B Similarity and trigonometry · C Circles and coordinates · D Measurement and modeling

## Rules for every skill

1. **Definitions before pictures.** A figure never settles a question by how it looks. When a figure is not to scale, it says so.
2. **Figures vary.** Turn, flip and stretch them. A triangle's base is not always at the bottom, and the right angle is not always at the lower left.
3. **Marks carry meaning.** Tick marks, angle arcs, right-angle squares and parallel arrows match the givens exactly. An unmarked fact is not given.
4. **Never accept x when the question asks for a length or angle.** Name the mistake when a student stops early.
5. **Reject impossible figures.** Lengths and angles are positive, triangles close, and arcs total 360°. Check this before a question is shown.
6. **Exact first.** Use radicals and π unless the question asks for a rounded answer.
7. **Proof answers accept every valid order,** not only the author's order.
8. **Quadrilaterals use inclusive definitions:** a square is a rectangle and a rhombus. A trapezoid has at least one pair of parallel sides, so a parallelogram is also a trapezoid. An isosceles trapezoid has congruent base angles. State both in the lesson, because some books define a trapezoid by exactly one pair. No question may depend on which definition a student learned.


## Unit 1: Language, Measurement & Logic

Build the vocabulary, notation and habits of reasoning that every later proof uses. Proof starts here in small steps, one idea at a time, not all at once in Unit 4.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 1.1 Points, Lines, Planes & Precise Definitions | G-CO.A.1 | `geo.foundations.language` | choice | — | — | contrast card | Prealgebra 8.1 |
| 1.2 Segments: Addition, Midpoints & Bisectors | G-CO.A.1, D.12 | `geo.foundations.segments` | typed | Yes | — | contrast card | Algebra 1 1.5, Prealgebra 4.3 |
| 1.3 Angles: Addition, Bisectors & Special Pairs | G-CO.A.1, C.9 | `geo.angles.pairs_triangle.algebraic` | typed | Yes | — | contrast card | Prealgebra 9.1, Prealgebra 4.3 |
| 1.4 Compass-and-Straightedge Constructions | G-CO.D.12–13 | `geo.construct.core` | choice | — | — | U1.M1 | 1.2, 1.3 |
| 1.5 Conditional Statements & Counterexamples | G-CO.C.9 (support) | `geo.logic.conditionals` | choice | — | — | contrast card | 1.1 |
| 1.6 What the Givens Let You Conclude | G-CO.C.9 | `geo.proof.conclusions` | choice | — | — | U1.M2 | 1.5, 1.3 |

### 1.1 Points, Lines, Planes & Precise Definitions

- **Level 1, choice:** Which name is correct for the figure shown?
- **Level 1, choose all:** Select every correct name for this line.
- **Level 2, choice:** Which statement about points A, B, C and D must be true?
- **Level 3, choice:** Which definition is precise enough to rule out every counterexample shown?
- **Mistakes to diagnose:** names a ray from the wrong endpoint (`ray_order_reversed`); assumes points are collinear or coplanar because they look it (`figure_assumed_to_scale`); accepts a definition that also fits a wrong figure (`definition_too_loose`).
- **Lesson picture:** Line, ray, segment and plane drawn with the lesson's own labels.
- **Room for variety:** about 56 (14 figure layouts × 4 questions).

### 1.2 Segments: Addition, Midpoints & Bisectors

- **Level 1, whole number:** B is between A and C. Find AC.
- **Level 2, whole number:** M is the midpoint of the segment. Find x.
- **Level 2, whole number:** B is between A and C. Find the length of AB.
- **Level 3, choice:** Is B the midpoint of AC? Choose the answer with the correct reason.
- **Mistakes to diagnose:** adds the halves when they should be set equal (`midpoint_as_sum`); reports x when the length was asked for (`stopped_at_x`); uses betweenness when only collinearity is given (`between_ignored`).
- **Lesson picture:** Segment with both expressions marked.
- **Room for variety:** about 240 (4 types × 60+ whole-number sets).

### 1.3 Angles: Addition, Bisectors & Special Pairs

- **Level 1, whole number:** The two angles are complementary. Find x.
- **Level 2, whole number:** Ray BD bisects the angle. Find the measure of angle ABC in degrees.
- **Level 2, whole number:** Two lines cross as shown. Find the measure of angle 2 in degrees.
- **Level 3, whole number:** An angle is 24° more than twice its supplement. Find the measure of the angle in degrees.
- **Mistakes to diagnose:** uses 90 for supplementary or 180 for complementary (`comp_supp_swap`); makes vertical angles add to 180 (`vertical_set_to_180`); gives half the angle when the whole was asked for (`bisector_not_doubled`).
- **Lesson picture:** Crossing lines and a bisected angle, drawn to scale.
- **Room for variety:** about 240 (4 types × 60+ whole-number sets).

### 1.4 Compass-and-Straightedge Constructions

- **Level 1, choice:** Which construction do these marks show?
- **Level 2, choice:** What is the next step in this construction?
- **Level 2, choice:** Why must the compass width stay the same in step 3?
- **Level 3, choice:** Which fact proves that the constructed ray bisects the angle?
- **Mistakes to diagnose:** changes the width when it must stay fixed (`compass_reset`); uses a ruler or protractor as part of a construction (`construct_vs_measure`); draws the second arc from the wrong point (`arc_wrong_center`).
- **Lesson picture:** Construction marks shown step by step.
- **Room for variety:** about 56 (9 constructions × 4 to 7 steps, plus 9 reason questions).

### 1.5 Conditional Statements & Counterexamples

- **Level 1, choice:** Which statement is the converse?
- **Level 2, choice:** Which statement is logically equivalent to the original?
- **Level 2, choice:** Which figure is a counterexample?
- **Level 3, choose all:** The original statement is true. Select every statement that must also be true.
- **Mistakes to diagnose:** treats the converse as automatically true (`converse_assumed_true`); mixes up the inverse and the contrapositive (`inverse_contra_swap`); thinks one true example proves a statement (`example_as_proof`).
- **Lesson picture:** Nested-region picture of a true conditional and a counterexample.
- **Room for variety:** about 80 (20 geometry statements × 4 questions).

### 1.6 What the Givens Let You Conclude

- **Level 1, choice:** Given the statement below, which conclusion follows?
- **Level 1, choice:** Which reason justifies this step?
- **Level 2, choose all:** Select every fact you may use from this figure.
- **Level 3, choice:** Which line of this argument uses something that was not given or shown?
- **Mistakes to diagnose:** uses a right angle or equal lengths that are not marked (`figure_assumed_to_scale`); quotes a theorem where a definition is needed (`definition_vs_theorem`); skips the statement that links two steps (`unsupported_jump`).
- **Lesson picture:** One figure shown twice: what is marked, and what only looks true.
- **Room for variety:** about 72 (18 givens × 4 questions).

**Hardest level in this unit, sample:** B is between A and C, with AB = 3x − 4, BC = x + 10 and AC = 5x − 7. Is B the midpoint?

*Answer:* 4x + 6 = 5x − 7, so x = 13. AB = 35 and BC = 23, so B is not the midpoint.

**Explain it (2 points, never counts toward passing):** "If two angles are vertical, they are congruent." Write the converse. Is it true? Explain.

*Full credit:* (1) "If two angles are congruent, they are vertical" is false. (2) A counterexample, such as two base angles of an isosceles triangle.

## Unit 2: Transformations & Symmetry

Treat a transformation as a function on points. Rigid motions become the definition of congruence used in Unit 4.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 2.1 Transformations as Functions; Rigid or Not | G-CO.A.2 | `geo.transform.functions` | typed | — | — | contrast card | Algebra 1 3.1, Prealgebra 8.1 |
| 2.2 Translations & Reflections | G-CO.A.4–5 | `geo.transform.translate_reflect` | typed | — | — | contrast card | 2.1, Algebra 1 3.5 |
| 2.3 Rotations | G-CO.A.4–5 | `geo.transform.rotate` | typed | — | — | U2.M1 | 2.2 |
| 2.4 Sequences of Motions & Congruent Figures | G-CO.A.5, B.6 | `geo.transform.compose_congruent` | choice | — | — | U2.M2 | 2.2, 2.3 |
| 2.5 Symmetry of Figures | G-CO.A.3 | `geo.transform.symmetry` | typed | — | — | contrast card | 2.3 |

### 2.1 Transformations as Functions; Rigid or Not

- **Level 1, point:** Use the rule shown. Write the image of point P.
- **Level 2, choice:** Which rule preserves both distance and angle measure?
- **Level 2, point:** The image of P is given. Write the coordinates of P.
- **Level 3, choice:** Which pair of lengths shows that this rule is not a rigid motion?
- **Mistakes to diagnose:** starts from the image when the original was given (`image_preimage_swap`); calls a one-direction stretch rigid (`stretch_called_rigid`); applies the x change to y (`rule_order`).
- **Lesson picture:** A figure with one rigid and one non-rigid image.
- **Room for variety:** about 160 (12 rules × 13+ points).

### 2.2 Translations & Reflections

- **Level 1, point:** Write the image of A after the translation shown.
- **Level 1, point:** Reflect P across the x-axis. Write its image.
- **Level 2, choice:** Which line is the line of reflection?
- **Level 3, point:** Reflect P across the line x = 3. Write its image.
- **Mistakes to diagnose:** changes the sign of the wrong coordinate (`axis_swap`); reflects across an axis when the line is shifted (`line_offset_missed`); moves the point onto the line, not past it (`distance_from_line`).
- **Lesson picture:** Point, image and mirror line with equal distances marked.
- **Room for variety:** about 200 (5 line types × 40+ points).

### 2.3 Rotations

- **Level 1, point:** Rotate P 90° counterclockwise about the origin. Write its image.
- **Level 2, choice:** Which rotation maps figure 1 onto figure 2?
- **Level 2, choice:** Which rule describes a 270° counterclockwise rotation about the origin?
- **Level 3, point:** Rotate P 90° clockwise about the point C shown. Write its image.
- **Mistakes to diagnose:** turns the wrong way (`cw_ccw_swap`); swaps x and y but changes the wrong sign (`sign_wrong_coordinate`); uses the origin when the center is another point (`center_ignored`).
- **Lesson picture:** Quarter-turn with equal radii drawn from the center.
- **Room for variety:** about 200 (6 turns × 34+ points).

### 2.4 Sequences of Motions & Congruent Figures

- **Level 1, choice:** Which sequence maps figure A onto figure B?
- **Level 2, point:** Apply both transformations in order. Write the final image of P.
- **Level 2, choice:** Are the figures congruent? Choose the answer with the correct reason.
- **Level 3, choice:** Which single transformation has the same effect as this sequence?
- **Mistakes to diagnose:** applies the second motion first (`composition_order_reversed`); misses that a reflection reverses orientation (`orientation_ignored`); judges congruence by appearance (`congruent_by_looks`).
- **Lesson picture:** Figure, middle image and final image.
- **Room for variety:** about 180 (15 sequence types × 12+ figures).

### 2.5 Symmetry of Figures

- **Level 1, whole number:** How many lines of symmetry does the figure have?
- **Level 2, whole number:** What is the smallest positive rotation, in degrees, that maps the figure onto itself?
- **Level 2, choice:** Which transformation maps this parallelogram onto itself?
- **Level 3, choose all:** Select every rotation that maps the figure onto itself.
- **Mistakes to diagnose:** claims a slanted parallelogram has a line of symmetry (`parallelogram_mirror`); gives 360° as the smallest rotation (`full_turn_counted`); claims a non-square rectangle is symmetric across its diagonal (`diagonal_as_mirror`).
- **Lesson picture:** Regular polygon with mirror lines and turn angle.
- **Room for variety:** about 48 (16 figures × 3 suitable questions).

**Hardest level in this unit, sample:** A figure is reflected across y = x, then rotated 90° counterclockwise about the origin. Which single transformation has the same effect?

*Answer:* (x, y) → (y, x) → (−x, y): a reflection across the y-axis.

**Explain it (2 points, never counts toward passing):** Explain why (x, y) → (2x, y) is not a rigid motion.

*Full credit:* (1) A distance changes. (2) A specific pair, such as (0, 0) and (1, 0) going from 1 apart to 2.

## Unit 3: Parallel Lines, Angles & First Proofs

Short proofs about familiar facts, so students learn how a proof works before the figures get hard.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 3.1 Parallel Lines & Transversals | G-CO.C.9 | `geo.angles.parallel_triangles.transversal` | typed | Yes | — | U3.M1 | 1.3, Prealgebra 4.3 |
| 3.2 Proving Lines Parallel | G-CO.C.9 | `geo.proof.parallel_converse` | choice | — | — | contrast card | 3.1, 1.5 |
| 3.3 Writing Proofs About Lines & Angles | G-CO.C.9 | `geo.proof.lines_angles` | choice | — | — | contrast card | 1.6, 3.2 |
| 3.4 Perpendicular Bisectors & Distance to a Line | G-CO.C.9 | `geo.proof.perp_bisector` | typed | — | — | contrast card | 3.3, 1.4 |
| 3.5 Triangle Angle Sum, Exterior Angles & Added Lines | G-CO.C.10 | `geo.angles.parallel_triangles.angle_chase` | typed | Yes | — | contrast card | Prealgebra 9.1, 3.1 |

### 3.1 Parallel Lines & Transversals

- **Level 1, choice:** Which pair names alternate interior angles?
- **Level 2, whole number:** Lines m and n are parallel. Find x.
- **Level 2, whole number:** Lines m and n are parallel. Find the measure of angle 7 in degrees.
- **Level 3, whole number:** Both pairs of lines are parallel. Find the measure of angle 1 in degrees.
- **Mistakes to diagnose:** sets same-side interior angles equal (`same_side_set_equal`); uses parallel-line facts when the lines are not marked parallel (`parallel_not_checked`); reports x when the angle was asked for (`stopped_at_x`).
- **Lesson picture:** Two parallel lines and a transversal, all angles in place.
- **Room for variety:** about 240 (4 types × 60+ number sets).

### 3.2 Proving Lines Parallel

- **Level 1, choice:** Which fact proves that m and n are parallel?
- **Level 2, whole number:** For what value of x must lines m and n be parallel?
- **Level 2, choose all:** Select every fact that would prove the lines are parallel.
- **Level 3, choice:** From the angles shown, which lines must be parallel?
- **Mistakes to diagnose:** uses the theorem when its converse is needed (`theorem_converse_swap`); concludes that the wrong two lines are parallel (`wrong_line_pair`); uses vertical angles as evidence for parallel lines (`vertical_proves_parallel`).
- **Lesson picture:** Three lines, only two of them parallel.
- **Room for variety:** about 100 (12 figures × 4 questions, plus 52 number sets).

### 3.3 Writing Proofs About Lines & Angles

- **Level 1, choice:** Which reason completes the proof?
- **Level 2, choice:** Which statement belongs on the missing line?
- **Level 2, choice:** Which line of the proof has the error?
- **Level 3, proof builder:** Build the proof. Choose each statement and its reason.
- **Mistakes to diagnose:** uses the conclusion as a reason (`circular_reasoning`); gives a true fact that does not support the line (`reason_mismatch`); swaps substitution and the transitive property (`substitution_transitive`).
- **Lesson picture:** The same proof as a flow chart and as two columns.
- **Room for variety:** about 52 (13 proof families × 4 question types).

### 3.4 Perpendicular Bisectors & Distance to a Line

- **Level 1, whole number:** P is on the perpendicular bisector of AB. Find PB.
- **Level 2, whole number:** P is on the perpendicular bisector of AB. Find x.
- **Level 2, choice:** Which segment gives the distance from P to line m?
- **Level 3, choice:** Which given would prove that P is on the perpendicular bisector?
- **Mistakes to diagnose:** measures along a slanted segment (`slanted_distance`); assumes any bisector is perpendicular (`bisector_not_perp`); does not use equal distances to place the point (`converse_missed`).
- **Lesson picture:** Point joined to both endpoints of a bisected segment.
- **Room for variety:** about 120 (4 types × 30+ sets).

### 3.5 Triangle Angle Sum, Exterior Angles & Added Lines

- **Level 1, whole number:** Find x.
- **Level 2, whole number:** Find the measure of the exterior angle in degrees.
- **Level 2, choice:** Which added line proves that the angles of a triangle sum to 180°?
- **Level 3, whole number:** Lines m and n are parallel. Find the measure of angle APB in degrees.
- **Mistakes to diagnose:** sets the exterior angle equal to the angle beside it (`exterior_equals_adjacent`); draws a line without saying why it exists (`added_line_not_justified`); uses 360 for a triangle (`sum_to_360`).
- **Lesson picture:** Zigzag between parallel lines with the added line dashed.
- **Room for variety:** about 200 (4 types × 50+ number sets).

**Hardest level in this unit, sample:** Lines m and n are parallel. P is between them, A is on m and B is on n, both to the left of P. PA and PB make acute angles of 38° and 47° with the lines. Find angle APB.

*Answer:* A line through P parallel to m splits the angle: 38 + 47 = 85°.

**Explain it (4 points, never counts toward passing):** Written proof: two parallel lines are cut by a transversal. Prove that same-side interior angles are supplementary.

*Full credit:* the 4-point proof guide in `written-explanations-addition.md`, Section 3.

## Unit 4: Congruent Triangles & Proof

The center of the course's proof work: what forces two triangles to match, and what follows once they do.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 4.1 Congruent Figures & Matching Parts | G-CO.B.6–7 | `geo.congruence.correspondence` | typed | — | — | contrast card | 2.4, 1.2 |
| 4.2 SSS & SAS | G-CO.B.8 | `geo.congruence.sss_sas` | choice | — | — | contrast card | 4.1, 2.4 |
| 4.3 ASA, AAS & HL; Why SSA and AAA Fail | G-CO.B.8 | `geo.congruence.asa_aas_hl` | choice | — | — | U4.M1 | 4.2, 3.5 |
| 4.4 Proving Triangles Congruent | G-SRT.B.5 | `geo.proof.triangle_congruence` | choice | — | — | U4.M2 | 4.3, 3.3 |
| 4.5 Using Congruent Triangles (CPCTC) & Overlapping Triangles | G-SRT.B.5 | `geo.proof.cpctc` | choice | — | — | contrast card | 4.4, 4.1 |

### 4.1 Congruent Figures & Matching Parts

- **Level 1, name:** The triangles are congruent. Complete the statement: triangle ABC ≅ triangle ___.
- **Level 1, choice:** Which side matches side BC?
- **Level 2, whole number:** The triangles are congruent. Find x.
- **Level 3, choice:** Which statement is not guaranteed by the congruence?
- **Mistakes to diagnose:** lists the vertices in the wrong order (`vertex_order`); matches parts by where they sit on the page (`match_by_position`); reports x when a length was asked for (`stopped_at_x`).
- **Lesson picture:** Two congruent triangles, one turned over.
- **Room for variety:** about 180 (6 positions × 30+ sets).

### 4.2 SSS & SAS

- **Level 1, choice:** Which criterion proves the triangles congruent?
- **Level 2, choice:** Which extra fact is needed to use SAS?
- **Level 2, choice:** Why does SAS guarantee that one triangle can be moved onto the other?
- **Level 3, choose all:** Select every fact that would complete a proof by SSS or SAS.
- **Mistakes to diagnose:** uses an angle that is not between the two sides (`non_included_angle`); overlooks a shared side (`shared_side_missed`); treats SSA as proof (`ssa_accepted`).
- **Lesson picture:** Two sides and the angle between them, highlighted.
- **Room for variety:** about 60 (15 marked figures × 4 questions).

### 4.3 ASA, AAS & HL; Why SSA and AAA Fail

- **Level 1, choice:** Which criterion proves the triangles congruent?
- **Level 2, choice:** Is there enough information to prove the triangles congruent?
- **Level 2, choice:** Which picture shows that SSA is not enough?
- **Level 3, choice:** What is the least extra information that would make the triangles congruent?
- **Mistakes to diagnose:** treats SSA as proof (`ssa_accepted`); treats equal angles as congruence (`aaa_as_congruence`); uses HL with no right angle given (`hl_without_right_angle`).
- **Lesson picture:** Two different triangles that share the same SSA measurements.
- **Room for variety:** about 64 (16 marked figures × 4 questions).

### 4.4 Proving Triangles Congruent

- **Level 1, choice:** Which reason completes the proof?
- **Level 2, choice:** Which statement must come before the last line?
- **Level 2, choice:** Which line of the proof has the error?
- **Level 3, proof builder:** Build the proof. Choose each statement and its reason.
- **Mistakes to diagnose:** leaves out a given that the criterion needs (`given_not_used`); names the criterion before all three parts are shown (`criterion_before_parts`); uses matching parts before the triangles are proved congruent (`circular_reasoning`).
- **Lesson picture:** Marked figure with its flow chart.
- **Room for variety:** about 64 (16 proof families × 4 question types).

### 4.5 Using Congruent Triangles (CPCTC) & Overlapping Triangles

- **Level 1, choice:** The triangles are congruent. Which fact follows from CPCTC?
- **Level 2, choice:** Which two triangles should be proved congruent first?
- **Level 2, choice:** Which line of the proof has the error?
- **Level 3, proof builder:** Build the proof. Choose each statement and its reason.
- **Mistakes to diagnose:** uses CPCTC before proving congruence (`cpctc_too_early`); chooses triangles that do not contain the target parts (`wrong_triangles`); misses the shared side or angle in overlapping triangles (`overlap_not_separated`).
- **Lesson picture:** Overlapping triangles, then the same two pulled apart.
- **Room for variety:** about 56 (14 proof families × 4 question types).

**Hardest level in this unit, sample:** To come. It must be a proof as hard as the one moved to Unit 5 on 2026-12-25, using only Units 1 to 4. The owner approves it.

**Explain it (4 points, never counts toward passing):** Written proof: two overlapping triangles share a side. Prove that a pair of matching parts is congruent.

*Full credit:* the 4-point proof guide in `written-explanations-addition.md`, Section 3.

## Unit 5: Relationships Inside Triangles

Midsegments, special points, side and angle order, and a first look at indirect proof.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 5.1 Isosceles & Equilateral Triangles | G-CO.C.10 | `geo.triangles.isosceles` | typed | Yes | — | contrast card | 4.5, 3.5 |
| 5.2 Triangle Midsegments | G-CO.C.10 | `geo.triangles.midsegment` | typed | Yes | — | contrast card | 3.2, 1.2 |
| 5.3 Special Points: Circumcenter, Incenter, Centroid & Orthocenter | G-CO.C.10, G-C.A.3 | `geo.triangles.centers` | typed | — | — | U5.M1 | 3.4, 1.4 |
| 5.4 Triangle Inequality & Side–Angle Order | G-CO.C.10 | `geo.triangles.inequalities` | typed | — | — | contrast card | Algebra 1 1.7, Prealgebra 5.4 |
| 5.5 Two-Triangle Comparisons & Indirect Proof | G-CO.C.10 (extension) | `geo.proof.indirect` | choice | — | — | contrast card | 5.4, 1.5 |

### 5.1 Isosceles & Equilateral Triangles

- **Level 1, whole number:** Find the measure of each base angle in degrees.
- **Level 2, whole number:** The two marked sides are congruent. Find x.
- **Level 2, whole number:** Find the measure of the vertex angle in degrees.
- **Level 3, whole number:** Two isosceles triangles share a side as shown. Find the measure of angle 1 in degrees.
- **Mistakes to diagnose:** uses the vertex angle as a base angle (`base_angle_misplaced`); does not conclude equal sides from equal angles (`converse_missed`); assumes 60° without equal sides (`equilateral_only`).
- **Lesson picture:** Isosceles triangle with matching marks, in a tilted position.
- **Room for variety:** about 180 (4 types × 45+ number sets).

### 5.2 Triangle Midsegments

- **Level 1, whole number:** DE is a midsegment. Find BC.
- **Level 2, whole number:** DE is a midsegment. Find x.
- **Level 2, whole number:** D, E and F are midpoints. Find the perimeter of triangle DEF.
- **Level 3, whole number:** DE is a midsegment. Find the measure of angle ADE in degrees.
- **Mistakes to diagnose:** doubles when it should halve (`midsegment_doubled_wrong_way`); uses the theorem when only one midpoint is given (`one_midpoint_only`); divides the perimeter by 4 (`perimeter_quarter`).
- **Lesson picture:** Triangle and midsegment with parallel marks.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 5.3 Special Points: Circumcenter, Incenter, Centroid & Orthocenter

- **Level 1, choice:** Which point is shown?
- **Level 2, whole number:** G is the centroid. Find AG.
- **Level 2, choice:** Which point is the same distance from all three sides?
- **Level 3, choice:** Three towns need a station the same distance from each. Which construction finds it?
- **Mistakes to diagnose:** swaps the circumcenter and the incenter (`center_mixup`); uses half in place of two-thirds of the median (`centroid_ratio`); assumes every special point is inside the triangle (`always_inside`).
- **Lesson picture:** The four points in acute, right and obtuse triangles.
- **Room for variety:** about 90 (4 points × 3 triangle types × 5+ questions, plus 30 centroid sets).

### 5.4 Triangle Inequality & Side–Angle Order

- **Level 1, choice:** Which side lengths can form a triangle?
- **Level 2, inequality:** Two sides are 7 and 12. Write an inequality for the third side x.
- **Level 2, choice:** Which list orders the sides from shortest to longest?
- **Level 3, whole number:** Two sides are 7 and 12, and x is opposite the largest angle. How many whole-number values can x have?
- **Mistakes to diagnose:** allows two sides to add to exactly the third (`equal_allowed`); finds only the upper limit (`one_direction`); matches a side with the angle beside it (`opposite_adjacent`).
- **Lesson picture:** Two sides swinging toward each other, with the limits marked.
- **Room for variety:** about 200 (4 types × 50+ number sets).

### 5.5 Two-Triangle Comparisons & Indirect Proof

- **Level 1, choice:** Two pairs of sides match. Which third side is longer?
- **Level 2, choice:** What should an indirect proof assume first?
- **Level 2, choice:** Which line contradicts a given fact?
- **Level 3, proof builder:** Build the indirect proof. Choose each statement and its reason.
- **Mistakes to diagnose:** assumes what should be proved (`assume_the_conclusion`); writes the wrong opposite of a statement (`negation_wrong`); ends without naming the contradiction (`contradiction_missing`).
- **Lesson picture:** Two triangles with a wider and a narrower hinge.
- **Room for variety:** about 52 (13 claims or figures × 4 question types).

**Hardest level in this unit, sample:** Two sides of a triangle are 7 and 12. The third side x is opposite the largest angle. How many whole-number values can x have?

*Answer:* 12 < x < 19, so x is 13 through 18: six values.

**Second hardest-level sample, a proof (5.1):** In triangle ABC, AB = AC. D and E are on BC, in the order B, D, E, C, with BD = CE. Prove that triangle ADE is isosceles.

*Answer:* Base angles B and C are equal, so triangles ABD and ACE are congruent by SAS. Then AD = AE by CPCTC.

*Moved here from Unit 4 on 2026-12-25 with the owner's approval, because it uses the base angles theorem from 5.1.*

**Explain it (2 points, never counts toward passing):** Can a triangle have sides 5, 8 and 13? Explain.

*Full credit:* (1) No. (2) 5 + 8 equals 13, so the sides would lie flat.

## Unit 6: Polygons & Quadrilaterals

Use triangle congruence to derive quadrilateral properties, then sort the family by definition instead of by looks.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 6.1 Angles of Polygons | G-SRT.B.5 (support) | `geo.angles.polygons.interior_exterior` | typed | Yes | — | contrast card | 3.5, Prealgebra 4.2 |
| 6.2 Properties of Parallelograms | G-CO.C.11 | `geo.quads.parallelogram_properties` | typed | Yes | — | contrast card | 3.1, 4.5 |
| 6.3 Proving a Quadrilateral Is a Parallelogram | G-CO.C.11 | `geo.proof.parallelogram` | choice | — | — | contrast card | 6.2, 4.4 |
| 6.4 Rectangles, Rhombi, Squares & the Quadrilateral Family | G-CO.C.11 | `geo.quads.special_family` | choice | — | — | U6.M1 | 6.2, 1.5 |
| 6.5 Trapezoids & Kites | G-SRT.B.5 | `geo.quads.trapezoid_kite` | typed | Yes | — | contrast card | 5.2, 6.4 |

### 6.1 Angles of Polygons

- **Level 1, whole number:** Find the sum of the interior angles in degrees.
- **Level 2, whole number:** Each interior angle of a regular polygon is 156°. How many sides does it have?
- **Level 2, whole number:** Find x.
- **Level 3, whole number:** A regular pentagon and a regular hexagon share a side. Find the measure of angle 1 in degrees.
- **Mistakes to diagnose:** uses 180n in place of 180(n − 2) (`n_not_n_minus_2`); thinks the exterior sum depends on n (`exterior_sum_grows`); divides by n when the polygon is not regular (`regular_assumed`).
- **Lesson picture:** Pentagon cut into three triangles from one vertex.
- **Room for variety:** about 120 (4 types × 30+ sets).

### 6.2 Properties of Parallelograms

- **Level 1, whole number:** ABCD is a parallelogram. Find the measure of angle B in degrees.
- **Level 2, whole number:** ABCD is a parallelogram. Find x.
- **Level 2, whole number:** The diagonals of parallelogram ABCD meet at E. Find AC.
- **Level 3, point:** Three vertices of parallelogram ABCD are shown. Write the coordinates of D.
- **Mistakes to diagnose:** sets consecutive angles equal (`consecutive_set_equal`); assumes the diagonals are equal in every parallelogram (`diagonals_congruent`); gives half the diagonal when the whole was asked for (`half_diagonal`).
- **Lesson picture:** Parallelogram with both diagonals and matching marks.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 6.3 Proving a Quadrilateral Is a Parallelogram

- **Level 1, choice:** Which fact is enough to prove ABCD is a parallelogram?
- **Level 2, whole number:** For what value of x must ABCD be a parallelogram?
- **Level 2, choice:** Which marked figure does not have to be a parallelogram?
- **Level 3, proof builder:** Build the proof. Choose each statement and its reason.
- **Mistakes to diagnose:** accepts one pair of parallel sides alone (`one_pair_only`); accepts one pair parallel and the other pair congruent (`mixed_pair`); uses the conclusion as a given (`property_as_test`).
- **Lesson picture:** A trapezoid that passes the mixed-pair test but is not a parallelogram.
- **Room for variety:** about 64 (16 marked figures or proofs × 4 questions).

### 6.4 Rectangles, Rhombi, Squares & the Quadrilateral Family

- **Level 1, choice:** Which name must apply to this quadrilateral?
- **Level 2, whole number:** ABCD is a rhombus. Find the measure of angle 1 in degrees.
- **Level 2, choice:** Is the statement always, sometimes or never true?
- **Level 3, choose all:** The diagonals are perpendicular and bisect each other. Select every name that must apply.
- **Mistakes to diagnose:** says a square is not a rectangle (`square_not_rectangle`); swaps the diagonal facts for rectangles and rhombi (`diagonal_property_swap`); turns one example into a rule (`sometimes_as_always`).
- **Lesson picture:** Family diagram beside a square that has every name.
- **Room for variety:** about 100 (25 property sets × 4 question types).

### 6.5 Trapezoids & Kites

- **Level 1, whole number:** Find the length of the midsegment of the trapezoid.
- **Level 2, whole number:** The trapezoid is isosceles. Find x.
- **Level 2, whole number:** ABCD is a kite. Find the measure of angle B in degrees.
- **Level 3, whole number:** The midsegment of a trapezoid is 14 and one base is 6 longer than the other. Find the longer base.
- **Mistakes to diagnose:** adds the bases without halving (`midsegment_sum_not_halved`); makes the wrong pair of kite angles equal (`kite_wrong_pair`); assumes a trapezoid is isosceles (`isosceles_assumed`).
- **Lesson picture:** Isosceles trapezoid and kite with their marks.
- **Room for variety:** about 160 (4 types × 40+ sets).

**Hardest level in this unit, sample:** In parallelogram ABCD, angle A = (4x + 10)°, angle B = (6x − 10)°, AB = 2y + 3, CD = 5y − 9 and BC = 3y − 1. Give the most specific name.

*Answer:* x = 18, so the angles are 82° and 98°. y = 4, so all sides are 11. It is a rhombus and not a square.

**Explain it (2 points, never counts toward passing):** A quadrilateral has perpendicular diagonals. Must it be a rhombus? Explain.

*Full credit:* (1) No. (2) A kite with unequal pairs of sides also has them.

## Unit 7: Similarity

Dilations define similarity. Proportions, proofs and right-triangle similarity follow.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 7.1 Dilations | G-SRT.A.1 | `geo.similarity.scale.dilations` | typed | — | — | U7.M1 | 2.1, Prealgebra 6.2 |
| 7.2 Similar Polygons, Perimeter & Area Ratios | G-SRT.A.2 | `geo.triangles.similarity_area.ratios` | typed | Yes | — | contrast card | Prealgebra 6.2, 4.1 |
| 7.3 Proving Triangles Similar: AA, SAS & SSS | G-SRT.A.3, B.5 | `geo.similarity.scale.criteria` | choice | — | — | contrast card | 7.2, 4.3 |
| 7.4 Proportional Parts in Triangles & Parallel Lines | G-SRT.B.4 | `geo.similarity.scale.side_splitter` | typed | Yes | — | contrast card | 7.3, Algebra 1 1.5 |
| 7.5 Similarity Proofs & Indirect Measurement | G-SRT.B.5 | `geo.proof.similarity` | choice | — | Yes | contrast card | 7.3, 4.4 |
| 7.6 Similarity in Right Triangles & the Pythagorean Theorem | G-SRT.B.4 | `geo.triangles.similarity_area.altitude` | typed | Yes | — | U7.M2 | 7.3, Algebra 1 8.1 |

### 7.1 Dilations

- **Level 1, point:** Dilate P by a scale factor of 3 centered at the origin. Write its image.
- **Level 2, fraction:** Find the scale factor of the dilation.
- **Level 2, choice:** How does the image of line m relate to line m?
- **Level 3, point:** Dilate P by a scale factor of 1/2 centered at C. Write its image.
- **Mistakes to diagnose:** multiplies the coordinates when the center is not the origin (`center_ignored`); adds the scale factor (`added_not_scaled`); gives original over image (`scale_inverted`).
- **Lesson picture:** Rays from the center through each vertex.
- **Room for variety:** about 200 (8 factors × 25+ points or centers).

### 7.2 Similar Polygons, Perimeter & Area Ratios

- **Level 1, whole number:** The figures are similar. Find x.
- **Level 2, choice:** Are the rectangles similar? Choose the answer with the correct reason.
- **Level 2, fraction:** The scale factor is 2/3. Write the ratio of the areas as a fraction.
- **Level 3, whole number:** The areas of two similar triangles are 45 and 80. A side of the smaller is 12. Find the matching side of the larger.
- **Mistakes to diagnose:** uses k for area (`scale_area_forgot_square`); calls polygons similar from equal angles alone (`angles_only`); pairs sides that do not match (`sides_mismatched`).
- **Lesson picture:** Small and large figures on a grid, with area squares counted.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 7.3 Proving Triangles Similar: AA, SAS & SSS

- **Level 1, choice:** Which criterion proves the triangles similar?
- **Level 2, choice:** Are the triangles similar? Choose the answer with the correct reason.
- **Level 2, whole number:** The triangles are similar. Find DE.
- **Level 3, whole number:** What length of DE makes the triangles similar by SAS?
- **Mistakes to diagnose:** compares only two of the three sides for SSS (`ratio_not_all_checked`); uses one angle pair with no second reason (`aa_from_one_angle`); pairs sides that do not match (`sides_mismatched`).
- **Lesson picture:** Bow-tie and nested triangles.
- **Room for variety:** about 120 (15 figures × 8+ number sets).

### 7.4 Proportional Parts in Triangles & Parallel Lines

- **Level 1, whole number:** DE is parallel to BC. Find x.
- **Level 2, choice:** Must DE be parallel to BC? Choose the answer with the correct reason.
- **Level 2, whole number:** Three parallel lines cut two transversals. Find x.
- **Level 3, fraction:** Ray AD bisects angle A. Find BD. Write your answer as a fraction in lowest terms.
- **Mistakes to diagnose:** mixes a part of a side with the whole side (`part_vs_whole`); uses the small pieces to find the parallel side (`parallel_side_split`); assumes an angle bisector hits the midpoint (`bisector_makes_midpoint`).
- **Lesson picture:** Triangle with a parallel segment; parts and wholes marked separately.
- **Room for variety:** about 200 (4 types × 50+ sets).

### 7.5 Similarity Proofs & Indirect Measurement

- **Level 1, choice:** Which reason completes the proof?
- **Level 2, decimal:** Find the height of the tree. Round to the nearest tenth.
- **Level 2, choice:** Which proportion models this situation?
- **Level 3, proof builder:** Build the proof. Choose each statement and its reason.
- **Mistakes to diagnose:** pairs one object's height with the other's shadow (`shadow_height_mismatch`); concludes equal lengths from similarity (`similar_called_congruent`); leaves out the observer's eye height (`eye_height_missed`).
- **Lesson picture:** Mirror and shadow setups with matching triangles.
- **Room for variety:** about 96 (12 proof families × 3 types, plus 6 settings × 10 number sets).

### 7.6 Similarity in Right Triangles & the Pythagorean Theorem

- **Level 1, choice:** Which triangles are similar to triangle ABC?
- **Level 2, whole number:** The altitude divides the hypotenuse into 4 and 9. Find the altitude.
- **Level 2, radical:** Find the leg. Give the exact answer as a simplified radical.
- **Level 3, choice:** Which two proportions combine to prove the Pythagorean Theorem?
- **Mistakes to diagnose:** uses the whole hypotenuse in the altitude proportion (`altitude_uses_whole`); uses both parts, not the part and the whole, for a leg (`leg_uses_both_parts`); averages the two parts (`mean_as_average`).
- **Lesson picture:** The three similar triangles, separated and turned the same way.
- **Room for variety:** about 90 (30 part pairs × 3 unknowns).

**Hardest level in this unit, sample:** The altitude to the hypotenuse divides it into 4 and 9. Find the altitude, the shorter leg, and the ratio of the areas of the two smaller triangles.

*Answer:* Altitude 6, shorter leg √(4 · 13) = 2√13, and (4/6)² = 4/9.

**Explain it (4 points, never counts toward passing):** Written proof: a segment is parallel to one side of a triangle. Prove that the small triangle is similar to the large one.

*Full credit:* the 4-point proof guide in `written-explanations-addition.md`, Section 3.

## Unit 8: Right Triangles & Trigonometry

Trig ratios come from similar right triangles, then solve real measurement problems.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 8.1 Pythagorean Theorem, Converse & Classification | G-SRT.C.8 | `geo.triangles.pythag_special.converse` | typed | — | Yes | contrast card | Prealgebra 9.4, Algebra 1 8.1 |
| 8.2 Special Right Triangles | G-SRT.C.6 | `geo.triangles.pythag_special.ratios` | typed | Yes | — | contrast card | 8.1, Algebra 1 8.3 |
| 8.3 Trig Ratios & Complementary Angles | G-SRT.C.6–7 | `trig.right.cofunction.ratios` | typed | — | — | U8.M1 | 7.3, Prealgebra 2.1 |
| 8.4 Solving Right Triangles | G-SRT.C.8 | `geo.right_tri.trig_pyth.solve` | typed | Yes | — | contrast card | 8.3, Algebra 1 1.5 |
| 8.5 Elevation, Depression & Multi-Step Models | G-SRT.C.8, G-MG.A.3 | `geo.right_tri.trig_pyth.models` | typed | — | Yes | contrast card | 8.4, 3.1 |
| 8.6 Any Triangle: Sine Area Formula & Laws of Sines and Cosines (+) | G-SRT.D.9–11 (+) | `trig.general.laws` | typed | — | — | contrast card | 8.4, Algebra 1 7.1 |

### 8.1 Pythagorean Theorem, Converse & Classification

- **Level 1, radical:** Find x. Give the exact answer as a simplified radical.
- **Level 2, choice:** The side lengths are 7, 9 and 12. Is the triangle acute, right or obtuse?
- **Level 2, decimal:** Find the length of the ladder. Round to the nearest tenth.
- **Level 3, radical:** Find the length of the diagonal of the box. Give the exact answer as a simplified radical.
- **Mistakes to diagnose:** adds squares when a leg is missing (`leg_as_hypotenuse`); compares a + b with c (`sides_not_squared`); swaps acute and obtuse (`comparison_reversed`).
- **Lesson picture:** Box with both right triangles shaded.
- **Room for variety:** about 160 (40+ side sets per type, 6 settings).

### 8.2 Special Right Triangles

- **Level 1, radical:** Find x. Give the exact answer as a simplified radical.
- **Level 2, radical:** The hypotenuse is 10. Find the leg of the 45°-45°-90° triangle. Give the exact answer as a simplified radical.
- **Level 2, radical:** Find the longer leg. Give the exact answer as a simplified radical.
- **Level 3, radical:** Find the area of the equilateral triangle. Give the exact answer as a simplified radical.
- **Mistakes to diagnose:** uses √2 where √3 belongs (`special_triangle_ratio_swap`); doubles the longer leg (`long_short_leg_swap`); leaves a radical in the denominator (`denominator_not_rationalized`).
- **Lesson picture:** Square cut on its diagonal and equilateral triangle cut in half.
- **Room for variety:** about 120 (8 unknown positions × 15 lengths).

### 8.3 Trig Ratios & Complementary Angles

- **Level 1, fraction:** Write sin A as a fraction in lowest terms.
- **Level 2, choice:** The triangle is enlarged by a factor of 3. What happens to tan A?
- **Level 2, whole number:** sin 28° = cos x°. Find x, where x is between 0 and 90.
- **Level 3, whole number:** tan A = 3/4 and the hypotenuse is 40. Find the longer leg.
- **Mistakes to diagnose:** swaps the opposite and adjacent sides (`opp_adj_swap`); thinks the ratio grows with the triangle (`ratio_scales_with_size`); uses the same angle, not its complement (`cofunction_same_angle`).
- **Lesson picture:** Nested right triangles sharing one angle.
- **Room for variety:** about 120 (10 triples × 6 ratios, plus 60 angle pairs).

### 8.4 Solving Right Triangles

- **Level 1, choice:** Which equation can be used to find x?
- **Level 2, decimal:** Find x. Round to the nearest tenth.
- **Level 2, decimal:** Find the measure of angle A in degrees. Round to the nearest tenth.
- **Level 3, decimal:** Find the perimeter of the triangle. Round to the nearest tenth.
- **Mistakes to diagnose:** chooses a ratio that does not use the known side (`sohcahtoa_wrong_side`); uses sine where inverse sine is needed (`inverse_trig_missed`); calculates in radian mode (`deg_rad_mode_mismatch`).
- **Lesson picture:** Right triangle marked from the chosen angle.
- **Room for variety:** about 240 (6 setups × 40+ sets).

### 8.5 Elevation, Depression & Multi-Step Models

- **Level 1, choice:** Which diagram matches the situation?
- **Level 2, decimal:** Find the height of the tower. Round to the nearest tenth.
- **Level 2, decimal:** Find the angle of depression in degrees. Round to the nearest tenth.
- **Level 3, radical:** The angle of elevation changes from 30° to 60° after walking 40 meters closer. Find the height. Give the exact answer as a simplified radical.
- **Mistakes to diagnose:** measures depression from the vertical line (`depression_from_vertical`); treats two triangles as one (`two_triangle_merge`); leaves out the observer's eye height (`eye_height_missed`).
- **Lesson picture:** Elevation and depression angles between parallel horizontal lines.
- **Room for variety:** about 160 (8 settings × 20+ sets).

### 8.6 Any Triangle: Sine Area Formula & Laws of Sines and Cosines (+)

**Limit set by the owner:** this skill counts toward passing Unit 8, but the ambiguous case (SSA with two possible triangles) is taught and practiced without being tested. It never appears on a unit check, retake, Test-Out or cumulative test, and missing it in practice never holds a student back. Mastery is required in Precalculus.

- **Level 1, choice:** Which law should be used first?
- **Level 2, decimal:** Find x. Round to the nearest tenth.
- **Level 2, decimal:** Find the area of the triangle. Round to the nearest tenth.
- **Level 3, decimal:** Two triangles share a side as shown. Find x. Round to the nearest tenth.
- **Level 3, choice, practice only:** How many triangles have these measurements? *Mistake to diagnose:* finds one triangle when two exist (`second_triangle_missed`).
- **Mistakes to diagnose:** uses the Law of Sines with no complete side–angle pair (`law_choice_wrong`); loses the sign when the angle is obtuse (`cosine_sign_dropped`); uses an angle that is not between the two known sides (`wrong_included_angle`).
- **Lesson picture:** Altitude that turns one triangle into two right triangles.
- **Room for variety:** about 200 (5 setups × 40+ sets).

**Hardest level in this unit, sample:** The angle of elevation to the top of a tower is 30°. After walking 40 m closer, it is 60°. Find the height.

*Answer:* The lower triangle is isosceles, so the slanted distance is 40. The height is 40 · √3/2 = 20√3 m.

**Explain it (2 points, never counts toward passing):** Explain why sin 35° is the same in every right triangle with a 35° angle.

*Full credit:* (1) All such triangles are similar, by AA. (2) Matching sides have equal ratios.

## Unit 9: Circles

Angles, arcs, chords and tangents, then arc length, sector area and radians.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 9.1 Central Angles, Arcs & Chords | G-C.A.1–2 | `geo.circles.arc_sector_angles.central_chords` | typed | Yes | — | contrast card | 4.2, Prealgebra 9.2 |
| 9.2 Inscribed Angles & Inscribed Quadrilaterals | G-C.A.2–3 | `geo.circles.arc_sector_angles.inscribed` | typed | Yes | — | U9.M1 | 9.1, 5.1 |
| 9.3 Tangent Lines | G-C.A.2 | `geo.circles.arc_sector_angles.tangents` | typed | Yes | — | contrast card | 8.1, 9.1 |
| 9.4 Angles & Lengths from Chords, Secants & Tangents | G-C.A.2, G-SRT.B.5 | `geo.circles.arc_sector_angles.secants` | typed | Yes | — | contrast card | 9.2, 7.3 |
| 9.5 Arc Length & Sector Area | G-C.B.5 | `geo.circles.arc_sector_angles.length_area` | typed | — | Yes | contrast card | Prealgebra 9.2, 9.1 |
| 9.6 Radian Measure | G-C.B.5 | `trig.unit_circle.radians.arc_ratio` | typed | — | — | U9.M2 | 9.5, Prealgebra 6.3 |

### 9.1 Central Angles, Arcs & Chords

- **Level 1, whole number:** Find the measure of arc AB in degrees.
- **Level 2, whole number:** The chords are congruent. Find x.
- **Level 2, whole number:** Find the length of the chord.
- **Level 3, whole number:** Two parallel chords of lengths 16 and 12 are on opposite sides of the center of a circle with radius 10. Find the distance between them.
- **Mistakes to diagnose:** gives the minor arc when the major arc was asked for (`minor_major_swap`); uses the whole chord in the right triangle (`half_chord_forgotten`); treats arc measure as arc length (`arc_vs_length`).
- **Lesson picture:** Chord with a perpendicular radius and right triangle.
- **Room for variety:** about 140 (4 types × 35+ sets).

### 9.2 Inscribed Angles & Inscribed Quadrilaterals

- **Level 1, whole number:** Find the measure of the inscribed angle in degrees.
- **Level 2, whole number:** AB is a diameter. Find x.
- **Level 2, whole number:** ABCD is inscribed in the circle. Find the measure of angle C in degrees.
- **Level 3, whole number:** Find the measure of arc BC in degrees.
- **Mistakes to diagnose:** sets the inscribed angle equal to its arc (`inscribed_vs_central_half`); sets opposite angles of the quadrilateral equal (`opposite_set_equal`); uses the arc on the wrong side (`wrong_arc`).
- **Lesson picture:** Three positions of an inscribed angle on one arc.
- **Room for variety:** about 180 (4 types × 45+ sets).

### 9.3 Tangent Lines

- **Level 1, whole number:** PT is tangent to the circle. Find x.
- **Level 2, choice:** Is line m tangent to the circle? Choose the answer with the correct reason.
- **Level 2, whole number:** Both segments are tangent to the circle. Find x.
- **Level 3, whole number:** A circle is inscribed in the triangle. Find the perimeter of the triangle.
- **Mistakes to diagnose:** misses the right angle at the radius (`tangent_not_perp`); puts the right angle at the outside point (`right_angle_wrong_vertex`); does not set the two tangent lengths equal (`tangent_lengths_unequal`).
- **Lesson picture:** Triangle with an inscribed circle and matching tangent lengths.
- **Room for variety:** about 140 (4 types × 35+ sets).

### 9.4 Angles & Lengths from Chords, Secants & Tangents

- **Level 1, whole number:** Two chords cross inside the circle. Find the measure of angle 1 in degrees.
- **Level 2, whole number:** Two secants meet outside the circle. Find the measure of angle P in degrees.
- **Level 2, whole number:** Two chords cross. Find x.
- **Level 3, whole number:** A tangent and a secant are drawn from P. Find x.
- **Mistakes to diagnose:** subtracts arcs inside or adds them outside (`inside_outside_swap`); multiplies only the two outside parts (`outside_part_only`); leaves out the one-half (`half_forgotten`).
- **Lesson picture:** Inside and outside cases side by side.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 9.5 Arc Length & Sector Area

- **Level 1, expression:** Find the length of arc AB. Leave your answer in terms of π.
- **Level 2, expression:** Find the area of the shaded sector. Leave your answer in terms of π.
- **Level 2, decimal:** Find the area watered by the sprinkler. Round to the nearest tenth.
- **Level 3, expression:** Find the area of the shaded segment. Give an exact answer.
- **Mistakes to diagnose:** uses circumference for area (`length_area_swap`); uses the diameter as the radius (`diameter_used_as_radius`); leaves the triangle in the segment area (`triangle_not_removed`).
- **Lesson picture:** Sector with the triangle that must be removed.
- **Room for variety:** about 180 (12 angles × 15 radii, 6 settings).

### 9.6 Radian Measure

- **Level 1, expression:** Convert 150° to radians. Leave your answer in terms of π.
- **Level 1, whole number:** Convert 5π/6 radians to degrees.
- **Level 2, decimal:** An arc of length 15 is on a circle of radius 6. Find the angle in radians. Give an exact decimal.
- **Level 3, expression:** The sector has radius 6 and area 15π. Find the central angle in radians. Leave your answer in terms of π.
- **Mistakes to diagnose:** multiplies by the wrong fraction (`conversion_inverted`); replaces π with 180 inside a length (`pi_as_180_number`); uses degrees in s = rθ (`degrees_in_s_equals_r_theta`).
- **Lesson picture:** Radius wrapped along the circle once, twice and three times.
- **Room for variety:** about 160 (16 angles × 2 directions, plus 130 arc and sector sets).

**Hardest level in this unit, sample:** From P, a tangent touches the circle at T. A secant through the center meets the circle first at A, then at B. PA = 8 and PB = 18. Find PT and check it a second way.

*Answer:* PT² = 8 · 18 = 144, so PT = 12. The radius is 5 and PO = 13, and 5² + 12² = 13².

**Explain it (2 points, never counts toward passing):** AB is a diameter and C is another point on the circle. Explain why angle ACB is a right angle.

*Full credit:* (1) It is an inscribed angle whose arc is 180°. (2) An inscribed angle is half its arc.

## Unit 10: Coordinate Geometry

Use algebra to prove and measure: partitions, slopes, classification, circles and parabolas.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 10.1 Distance, Midpoint & Dividing a Segment | G-GPE.B.6 | `geo.coord.distance_midpoint.partition` | typed | Yes | — | contrast card | Algebra 1 8.5, 7.1 |
| 10.2 Slopes of Parallel & Perpendicular Lines | G-GPE.B.5 | `geo.coord.slope_criteria` | typed | Yes | — | contrast card | Algebra 1 1.3, 2.3 |
| 10.3 Coordinate Proofs | G-GPE.B.4 | `geo.proof.coordinate` | choice | — | — | contrast card | 10.1, 6.4 |
| 10.4 Perimeter & Area on the Coordinate Plane | G-GPE.B.7 | `geo.coord.perimeter_area` | typed | Yes | — | contrast card | 10.1, Prealgebra 9.2 |
| 10.5 Equations of Circles | G-GPE.A.1 | `geo.circles.equation_general.standard` | typed | Yes | — | U10.M1 | Algebra 1 7.2, 10.1 |
| 10.6 Parabolas from a Focus & Directrix | G-GPE.A.2 | `geo.coord.parabola_focus` | typed | Yes | — | contrast card | Algebra 1 6.2, 10.1 |

### 10.1 Distance, Midpoint & Dividing a Segment

- **Level 1, radical:** Find the distance between A and B. Give the exact answer as a simplified radical.
- **Level 1, point:** M is the midpoint of AB. Write the coordinates of B.
- **Level 2, point:** Find the point that divides the segment from A to B in the ratio 2 to 3. Write its coordinates.
- **Level 3, point:** P divides the segment from A to B in the ratio 2 to 3. A and P are given. Write the coordinates of B.
- **Mistakes to diagnose:** uses 2/3 of the way for a 2 to 3 ratio (`ratio_as_fraction`); starts from B (`section_wrong_end`); loses a sign when subtracting a negative (`distance_formula_sign`).
- **Lesson picture:** Segment in five equal parts with its rise and run.
- **Room for variety:** about 200 (4 types × 50+ point pairs).

### 10.2 Slopes of Parallel & Perpendicular Lines

- **Level 1, choice:** Are the lines parallel, perpendicular or neither?
- **Level 2, equation:** Write the equation of the line through P perpendicular to line m, in slope-intercept form.
- **Level 2, equation:** Write the equation of the perpendicular bisector of AB, in slope-intercept form.
- **Level 3, choice:** Which step uses a 90° rotation to show that the product of the slopes is −1?
- **Mistakes to diagnose:** flips the slope but keeps the sign (`perp_reciprocal_sign`); uses an endpoint for the perpendicular bisector (`midpoint_not_used`); gives a vertical line a slope of 0 (`vertical_slope_zero`).
- **Lesson picture:** Slope triangle and its quarter-turn.
- **Room for variety:** about 160 (4 types × 40+ sets).

### 10.3 Coordinate Proofs

- **Level 1, choice:** Which calculation shows that ABCD is a parallelogram?
- **Level 2, choice:** Which is the most specific name for quadrilateral ABCD?
- **Level 2, choice:** Which line of the argument has the error?
- **Level 3, proof builder:** Build the proof with vertices (0, 0), (2a, 0) and (2b, 2c). Choose each statement and its reason.
- **Mistakes to diagnose:** stops after one property (`one_fact_not_enough`); uses one numeric case as a general proof (`numbers_as_general`); uses slopes to claim equal lengths (`slope_vs_length`).
- **Lesson picture:** General triangle placed at (0, 0), (2a, 0) and (2b, 2c).
- **Room for variety:** about 120 (10 shape types × 12+ placements).

### 10.4 Perimeter & Area on the Coordinate Plane

- **Level 1, whole number:** Find the area of rectangle ABCD.
- **Level 2, whole number:** Find the area of triangle ABC.
- **Level 2, radical:** Find the perimeter of triangle ABC. Give the exact answer as a simplified radical.
- **Level 3, whole number:** Find the area of quadrilateral ABCD.
- **Mistakes to diagnose:** counts grid squares along a slanted side (`slanted_side_counted`); gives the area of the surrounding rectangle (`box_not_subtracted`); uses a slanted side as the height (`height_not_perp`).
- **Lesson picture:** Triangle inside its surrounding rectangle.
- **Room for variety:** about 160 (4 types × 40+ placements).

### 10.5 Equations of Circles

- **Level 1, equation:** Write the equation of the circle in standard form.
- **Level 2, choice:** Does the point lie inside, on or outside the circle?
- **Level 2, whole number:** The equation is x² + y² − 6x + 4y = 12. Find the radius.
- **Level 3, equation:** A and B are the ends of a diameter. Write the equation of the circle in standard form.
- **Mistakes to diagnose:** reads the center with the wrong signs (`circle_center_sign_flip`); uses r in place of r² (`circle_radius_not_squared`); adds the square to one side only (`one_side_only`).
- **Lesson picture:** Circle with the distance triangle from center to edge.
- **Room for variety:** about 180 (4 types × 45+ circles).

### 10.6 Parabolas from a Focus & Directrix

- **Level 1, point:** Write the vertex of the parabola with the focus and directrix shown.
- **Level 1, choice:** Which point is the same distance from the focus and the directrix?
- **Level 2, equation:** Write the equation of the parabola.
- **Level 3, point:** A parabola opens upward with vertex V and passes through Q. Write the coordinates of its focus.
- **Mistakes to diagnose:** uses the full focus-to-directrix distance as p (`p_wrong_distance`); opens the parabola toward the directrix (`opens_wrong_way`); uses 1/p in place of 1/(4p) (`four_p_missing`).
- **Lesson picture:** Equal distances from two points to the focus and directrix.
- **Room for variety:** about 120 (6 values of p × 20+ vertices).

**Hardest level in this unit, sample:** A(−2, 1) and B(4, 9) are the ends of a diameter. Write the circle's equation, then show that angle ACB is a right angle for C(5, 2).

*Answer:* (x − 1)² + (y − 5)² = 25, and C is on it because 16 + 9 = 25. The slopes 1/7 and −7 multiply to −1.

**Explain it (4 points, never counts toward passing):** Written proof: use coordinates to prove that a midsegment is parallel to the third side and half as long.

*Full credit:* the 4-point proof guide in `written-explanations-addition.md`, Section 3.

## Unit 11: Measurement, Solids & Modeling

Area, surface area and volume with reasons behind the formulas, then scaling, density and design.

| Skill | Standard | Concept ID | Phone drill | Faded steps | Word help | Lab | Links |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 11.1 Area of Polygons & Composite Figures | G-MG.A.3 | `geo.area.composite.polygons` | typed | — | Yes | contrast card | Prealgebra 9.2, 8.2 |
| 11.2 Surface Area | G-MG.A.1 | `geo.solids.volume_sa_scaling.surface` | typed | — | Yes | contrast card | 11.1, 8.1 |
| 11.3 Volume of Prisms & Cylinders; Cavalieri's Principle | G-GMD.A.1, A.3 | `geo.solids.volume_sa_scaling.prisms_cavalieri` | typed | — | Yes | contrast card | Prealgebra 9.3, 11.1 |
| 11.4 Volume of Pyramids, Cones & Spheres | G-GMD.A.1, A.3 | `geo.solids.volume_sa_scaling.pyramids_spheres` | typed | — | Yes | contrast card | 11.3, 8.1 |
| 11.5 Cross-Sections & Solids of Rotation | G-GMD.B.4 | `geo.solids.cross_sections` | choice | — | — | U11.M1 | 11.4, 2.5 |
| 11.6 Scaling, Density & Design | G-MG.A.1–3 | `geo.solids.volume_sa_scaling.density_design` | typed | — | Yes | U11.M2 | 7.2, Prealgebra 6.3 |

### 11.1 Area of Polygons & Composite Figures

- **Level 1, whole number:** Find the area of the trapezoid.
- **Level 2, expression:** Find the area of the shaded region. Give an exact answer.
- **Level 2, decimal:** Find the cost to cover the floor. Round to the nearest hundredth.
- **Level 3, radical:** Find the area of the regular hexagon. Give the exact answer as a simplified radical.
- **Mistakes to diagnose:** uses the radius as the apothem (`apothem_vs_radius`); counts an overlap twice (`composite_double_count`); uses a slanted side as the height (`slant_as_height`).
- **Lesson picture:** Regular hexagon cut into six triangles with its apothem.
- **Room for variety:** about 160 (4 types × 40+ sets, 6 settings).

### 11.2 Surface Area

- **Level 1, whole number:** Find the surface area of the prism.
- **Level 2, expression:** Find the surface area of the cone. Leave your answer in terms of π.
- **Level 2, whole number:** Find the surface area of the square pyramid.
- **Level 3, expression:** A hemisphere sits on a cylinder. Find the outside surface area. Leave your answer in terms of π.
- **Mistakes to diagnose:** uses the height in place of the slant height (`pyramid_height_vs_slant`); counts a face that is covered (`hidden_face_counted`); leaves out a base (`base_missed`).
- **Lesson picture:** Solid beside its net.
- **Room for variety:** about 160 (6 solids × 26+ sets, 5 settings).

### 11.3 Volume of Prisms & Cylinders; Cavalieri's Principle

- **Level 1, expression:** Find the volume of the cylinder. Leave your answer in terms of π.
- **Level 2, choice:** Why do the two stacks have the same volume?
- **Level 2, whole number:** Find the volume of the oblique prism.
- **Level 3, decimal:** Find how many liters the trough holds. Round to the nearest tenth.
- **Mistakes to diagnose:** uses the slanted edge as the height (`oblique_uses_slant`); uses a side face as the base (`base_area_wrong_face`); converts cubic units as if they were lengths (`unit_cube_slip`).
- **Lesson picture:** Straight and pushed-over stacks with matching slices.
- **Room for variety:** about 160 (4 types × 40+ sets, 6 settings).

### 11.4 Volume of Pyramids, Cones & Spheres

- **Level 1, expression:** Find the volume of the cone. Leave your answer in terms of π.
- **Level 2, whole number:** Find the volume of the square pyramid.
- **Level 2, whole number:** The volume of a sphere is 288π. Find its radius.
- **Level 3, expression:** A plane parallel to the base cuts the cone at half its height. Find the volume of the lower part. Leave your answer in terms of π.
- **Mistakes to diagnose:** leaves out the one-third (`cone_forgot_one_third`); uses the diameter as the radius (`diameter_used_as_radius`); uses the sphere area formula for volume (`sphere_formula_swap`).
- **Lesson picture:** Cube cut into three equal pyramids.
- **Room for variety:** about 160 (4 types × 40+ sets, 6 settings).

### 11.5 Cross-Sections & Solids of Rotation

- **Level 1, choice:** What is the shape of the cross-section?
- **Level 2, choice:** Which solid is formed by rotating the figure about the line?
- **Level 2, choose all:** Select every shape that can be a cross-section of a cube.
- **Level 3, expression:** The right triangle is rotated about its longer leg. Find the volume of the solid. Leave your answer in terms of π.
- **Mistakes to diagnose:** gives the cross-section for the wrong cut (`slice_direction`); uses the wrong leg as the radius (`rotation_axis_wrong`); names the solid, not the slice (`solid_vs_section`).
- **Lesson picture:** Three cuts of one cone.
- **Room for variety:** about 72 (9 solids × 5 cuts, plus 27 rotations).

### 11.6 Scaling, Density & Design

- **Level 1, whole number:** Every length is multiplied by 3. By what factor does the volume change?
- **Level 2, decimal:** Find the mass of the metal bar. Round to the nearest tenth.
- **Level 2, fraction:** Two similar solids have surface areas in the ratio 4/9. Write the ratio of their volumes as a fraction.
- **Level 3, choice:** Which design holds the required volume with the least material?
- **Mistakes to diagnose:** uses k or k² for volume (`scale_vol_forgot_cube`); divides when it should multiply (`density_inverted`); chooses a design that breaks one limit (`constraint_ignored`).
- **Lesson picture:** Cubes with edges 1, 2 and 3 cut into unit cubes.
- **Room for variety:** about 160 (4 types × 40+ sets, 8 settings).

**Hardest level in this unit, sample:** A right triangle with legs 6 and 8 is rotated about the leg of length 8. A plane parallel to the base cuts the solid at half its height. Find the volume of the lower part.

*Answer:* The cone is 96π. The top is (1/2)³ of it, 12π. The lower part is 84π.

**Explain it (2 points, never counts toward passing):** Which increases a cylinder's volume more: doubling its radius or doubling its height? Explain.

*Full credit:* (1) Doubling the radius. (2) The radius is squared, so volume is 4 times as large, not 2.
