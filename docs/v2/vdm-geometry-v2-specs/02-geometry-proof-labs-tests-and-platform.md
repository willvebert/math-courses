# Geometry course plan: proof, labs, tests and platform work

**Status:** Stage 1 approved 2026-12-25. Written explanations (Section 9) approved 2026-12-26. **Date:** 2026-12-25
**Read first:** `01-geometry-curriculum-and-questions.md`

## 1. How the course teaches proof

Proof is the part of this course that no earlier course prepares students for. It is taught in six stages. Each stage keeps the earlier ones in review.

| Stage | What the student does | Taught in |
| --- | --- | --- |
| 1. Conclude | Say what one given fact allows, and what it does not | 1.6 |
| 2. Give the reason | Supply the reason for a line that is shown | 1.6, 3.3 |
| 3. Fill the gap | Supply a missing statement | 3.3, 4.4 |
| 4. Find the error | Spot a circular step, a wrong reason or a missing line | 3.3, 4.4, 4.5, 10.3 |
| 5. Build it | Choose every statement and reason, in any valid order | 3.3, 4.4, 4.5, 5.5, 6.3, 7.5, 10.3 |
| 6. Write it | Write the full proof on paper | Printed sheets, checked by a tutor |

- **Flow chart first, then two columns.** The first proofs show both forms of the same argument side by side.
- **Name the plan first.** Hint 1 says which triangles or facts to aim for. Hint 2 gives the first supported line in this figure.
- **Work backward too.** Every proof lesson shows one example that starts from what must be proved.
- **Common proof mistakes get their own feedback:** circular reasoning, using CPCTC early, trusting the picture, and swapping a theorem with its converse.
- **Stage 6 has limits.** The app cannot grade a proof written in the student's own words, so it never counts toward passing. A tutor's comment is the check.

## 2. Labs (17)

Three missions each. The student predicts, tests, then corrects a wrong prediction. The last column is the takeaway, shown only after the test.

| Lab | Skill | Name | What the student changes | Three missions | Takeaway |
| --- | --- | --- | --- | --- | --- |
| U1.M1 | 1.4 | Construction Stepper | Choose the center, the width and the arc for each step. No dragging. | Copy a segment · bisect an angle · build a perpendicular bisector | The equal compass widths are what make the construction exact. |
| U1.M2 | 1.6 | Marked or Only Looks True? | Turn marks on and off, then change the figure without breaking its marks. | Is it a right angle? · Are the sides equal? · Are the points on one line? | Only marked or stated facts stay true when the figure changes. |
| U2.M1 | 2.3 | Turn Around a Point | Choose a center and a turn. The equal radii show. | Turn about the origin · turn about another point · undo a turn | Each point stays the same distance from the center. |
| U2.M2 | 2.4 | Two Moves, One Figure | Choose two moves, then swap their order. | Two translations · two reflections in parallel lines · a turn, then a reflection | Order can matter, and every result is still congruent to the start. |
| U3.M1 | 3.1 | Transversal Angle Explorer | Step the angle and tilt one line until it is no longer parallel. | Parallel lines · one line tilted · find the tilt that makes them parallel | The angle pairs match only when the lines are parallel. |
| U4.M1 | 4.3 | How Many Triangles? | Set three measurements and flip the swinging side. | SAS · SSA with two triangles · HL | Some sets of three facts fix the triangle. SSA may leave two. |
| U4.M2 | 4.4 | Proof Builder | Tap a statement, then its reason. Each line lights up when earlier lines support it. | Put a proof in order · supply the reasons · find another order that works | Every line needs a reason, and more than one order can be valid. |
| U5.M1 | 5.3 | Four Special Points | Step one vertex to make the triangle acute, right or obtuse. | Same distance from the vertices · same distance from the sides · balance point | Each point is defined by its lines, and some points can fall outside. |
| U6.M1 | 6.4 | Quadrilateral Family Sorter | Turn properties on: parallel sides, equal sides, right angles. | Reach a rectangle · reach a rhombus · reach a shape that is both | A square has every property of a rectangle and of a rhombus. |
| U7.M1 | 7.1 | Dilation from a Center | Choose the center and the scale factor. | Factor above 1 · factor between 0 and 1 · center on a vertex | Lengths scale by k, and angles do not change. |
| U7.M2 | 7.6 | One Altitude, Three Triangles | Step the hypotenuse parts. Pull the triangles apart and turn them. | Match the angles · match the sides · find the altitude | The altitude makes two triangles similar to the first and to each other. |
| U8.M1 | 8.3 | The Ratio Stays the Same | Resize the triangle, then change its angle. | Change only the size · change only the angle · compare angle A with angle B | The ratios depend on the angle and not on the size. |
| U9.M1 | 9.2 | Move the Vertex | Step the vertex along the circle, then onto the other arc. | Same arc, new vertex · make the arc a half circle · cross to the other arc | On one side, the angle is always half its arc. |
| U9.M2 | 9.6 | Wrap the Radius | Lay copies of the radius along the circle, then change the radius. | One radius · a half turn · a new radius | One radian is the angle whose arc equals the radius, for every circle. |
| U10.M1 | 10.5 | Circle and Its Equation | Step the center and radius. Test points with chips. | Move the center · change the radius · on, inside or outside | A point is on the circle when its squared distance equals r². |
| U11.M1 | 11.5 | Slice and Spin | Choose a solid and a cut, or a flat shape and a line to spin it around. | Cut a cylinder two ways · cut a cone three ways · spin a triangle two ways | The direction of the cut or the line of the spin decides the result. |
| U11.M2 | 11.6 | Edges, Faces and Filling | Step the edge length and count unit squares and cubes. | Edge 2 · edge 3 · find the edge factor from the volume factor | Lengths scale by k, areas by k² and volumes by k³. |

**U5.M1 needs care:** for a right triangle, the orthocenter is at the right-angle vertex and the circumcenter is at the midpoint of the hypotenuse. The words must be true there and for equilateral triangles, where all four points meet.

**U9.M1 needs care:** on the other arc, the angle is half of the other arc. The words "on one side" matter.

The other 44 lessons use a contrast card, such as "rectangle diagonals" beside "rhombus diagonals."

## 3. What the shared app needs first

Build these before the questions that use them (playbook, Stage 1, item 7). I tested today's grader on 2026-12-25 with 37 sample geometry answers. Points, whole numbers with a degree sign, multiples of π, radicals, inequalities and "choose all" already work.

| # | Need | Why | Needed by |
| ---: | --- | --- | --- |
| 1 | **Proof builder question type.** The student chooses a statement and a reason for each line. A line is right when earlier lines or givens support it, so any valid order passes. Feedback names the first unsupported line. It must work by tap, keyboard and screen reader, and print as a blank proof. | No current question type can check a whole proof | Unit 3 |
| 2 | **Shared geometry drawing tool.** Move the SAT angle, circle and solid drawings into `packages/core/visuals/`. Add tick marks, angle arcs, parallel arrows, turning, flipping and the "not drawn to scale" note. | Courses should not load each other, and geometry needs figures on almost every question | Unit 1 |
| 3 | **Triangle names.** Accept `△DEF` and `D E F` for `DEF`. Today both are marked wrong. | A right answer must not fail for its format | 4.1 |
| 4 | **Circle standard form.** When a question asks for standard form, `x² + y² − 6x + 4y = 12` should get "right circle, now write it in standard form." Today it is marked correct. | Otherwise unfinished work can pass | 10.5 |
| 5 | **Readiness check from two courses.** Today it can use only one earlier course. | Geometry builds on Algebra 1 and Prealgebra | Before launch |
| 6 | **Room for units 10 and 11.** Two shared tests read only one-digit unit files. | Listed in playbook Section 6 | Unit 10 |
| 7 | **Practice-only questions.** Let a course mark a question type that tests never use and that does not lower mastery when missed. | The owner wants the ambiguous case taught but not required | 8.6 |

**Not needed:** the grader cannot read a typed rule such as `(−y, x)`. The plan uses choices for rules and typed points for images, so no change is required.

**New concept names:** add `foundations`, `construct`, `logic`, `proof`, `transform`, `congruence` and `quads` under `geo` in `concept-id-taxonomy.md`. The other names extend ones already used in Algebra 1, SAT or ACT. Extended names link the courses for review without giving credit for the broader SAT or ACT skill.

## 4. Calculator and formula sheet

- Practice, unit checks and cumulative tests use no calculator, except questions that ask for a rounded decimal. Those open Desmos scientific. Set `testCalculator: "rounded-items"`.
- Phone drill never uses a calculator. Rounded-answer types appear there as "Which equation can be used?" or with exact values.
- Skills with rounded answers: 7.5, 8.1, 8.4, 8.5, 8.6, 9.5, 11.1, 11.3 and 11.6. Each trig skill tells the student to check that Desmos is in degrees.
- Desmos graphing may be offered in Practice for 10.5 and 10.6 only, after the student writes the equation.
- **Formula sheet with labeled drawings:** special right triangles, trig ratios, circle and solid formulas. Practice only, never on a test (owner's decision).

## 5. Tests (16)

All are untimed. The pass mark is 80%, Test-Out is 90%, and the retake count is the shared one.

### Unit checks

Each has 15 questions: 14 from the table and one "spot the mistake." Units 2 to 11 add 3 review questions that never count toward passing. Units 3, 4, 5, 6, 7 and 10 include exactly one proof builder question. Every check has at least three Level 3 questions.

| Test | Questions per skill | Spot the mistake |
| --- | --- | --- |
| U1 | 1.1 (2), 1.2 (2), 1.3 (3), 1.4 (2), 1.5 (2), 1.6 (3) | 1.2 |
| U2 | 2.1 (3), 2.2 (3), 2.3 (3), 2.4 (3), 2.5 (2) | 2.3 |
| U3 | 3.1 (3), 3.2 (3), 3.3 (3), 3.4 (2), 3.5 (3) | 3.1 |
| U4 | 4.1 (2), 4.2 (3), 4.3 (3), 4.4 (3), 4.5 (3) | 4.4 |
| U5 | 5.1 (3), 5.2 (2), 5.3 (3), 5.4 (3), 5.5 (3) | 5.4 |
| U6 | 6.1 (3), 6.2 (3), 6.3 (3), 6.4 (3), 6.5 (2) | 6.4 |
| U7 | 7.1 (2), 7.2 (2), 7.3 (3), 7.4 (2), 7.5 (2), 7.6 (3) | 7.4 |
| U8 | 8.1 (2), 8.2 (2), 8.3 (3), 8.4 (3), 8.5 (2), 8.6 (2) | 8.4 |
| U9 | 9.1 (2), 9.2 (3), 9.3 (2), 9.4 (3), 9.5 (2), 9.6 (2) | 9.4 |
| U10 | 10.1 (3), 10.2 (2), 10.3 (2), 10.4 (2), 10.5 (3), 10.6 (2) | 10.5 |
| U11 | 11.1 (2), 11.2 (2), 11.3 (2), 11.4 (3), 11.5 (2), 11.6 (3) | 11.2 |

### Cumulative tests

| Test | Opens after | Questions | Make-up | Tutor opens it |
| --- | --- | ---: | --- | :---: |
| CI1 | Units 1–3 | 20 | U1 (7), U2 (6), U3 (7) | No |
| MIDTERM | Units 1–6 | 30 | 5 from each unit; 3 are proof builder | Yes |
| CI2 | Units 7–8 | 20 | U7 (8), U8 (8), Units 1–6 (4) | No |
| CI3 | Units 9–10 | 20 | U9 (8), U10 (8), Units 1–8 (4) | No |
| FINAL | Units 1–11 | 40 | U1 (2), U2 (3), U3 (3), U4 (4), U5 (2), U6 (3), U7 (5), U8 (6), U9 (4), U10 (4), U11 (4); 3 are proof builder | Yes |

No test has strategy questions or repeated questions. CI1, CI2 and CI3 list their units in `afterUnits`.

## 6. Readiness check

Fourteen skills, one question each, with a second question after a miss. It gives advice only.

| From | Skills | First needed |
| --- | --- | --- |
| Algebra 1 | 1.5 Rearranging formulas | Unit 1 |
| Algebra 1 | 3.1 Function notation | Unit 2 |
| Algebra 1 | 1.7 Compound inequalities | Unit 5 |
| Algebra 1 | 8.1 Simplifying square roots | Unit 7 |
| Algebra 1 | 8.3 Rationalizing denominators | Unit 8 |
| Algebra 1 | 1.3 Parallel and perpendicular lines; 7.2 Completing the square; 8.5 Distance and midpoint | Unit 10 |
| Prealgebra | 4.3 Variables on both sides; 9.1 Angle pairs and triangle sum | Unit 1 |
| Prealgebra | 6.2 Proportions | Unit 7 |
| Prealgebra | 9.4 Pythagorean theorem | Unit 8 |
| Prealgebra | 9.2 Area and circumference | Unit 9 |
| Prealgebra | 9.3 Volume of prisms and cylinders | Unit 11 |

## 7. Watch-outs shown to students and tutors (24)

`figure_assumed_to_scale`, `converse_assumed_true`, `circular_reasoning`, `reason_mismatch`, `composition_order_reversed`, `center_ignored`, `same_side_set_equal`, `ssa_accepted`, `aaa_as_congruence`, `cpctc_too_early`, `vertex_order`, `center_mixup`, `property_as_test`, `square_not_rectangle`, `scale_area_forgot_square`, `part_vs_whole`, `special_triangle_ratio_swap`, `opp_adj_swap`, `deg_rad_mode_mismatch`, `inscribed_vs_central_half`, `circle_radius_not_squared`, `section_wrong_end`, `pyramid_height_vs_slant`, `scale_vol_forgot_cube`

Every other wrong choice still has its own tag and sentence, as listed in `01`.

## 8. Checks that geometry needs beyond the playbook

1. **Every figure can exist.** Rebuild each figure from its numbers and confirm that lengths, angles and arcs agree.
2. **Marks match givens.** Compare the marks drawn with the facts stated, both ways.
3. **Two ways to each answer.** Check lengths and angles by coordinates as well as by theorem.
4. **Proof answers.** Check every valid order of each proof, and confirm that each planted error fails.
5. **Descriptions do not give answers away.** The words read aloud give marks and givens, not conclusions such as "congruent."
6. **Turned and flipped figures.** Confirm that labels stay readable at 390 px in every position.
7. **The ambiguous case on 8.6.** Only the practice-only question may use measurements that fit two triangles. Every other question has exactly one possible triangle. Generate every test, retake and Test-Out many times and confirm that the practice-only question never appears.

## 9. Written explanations

Approved by the owner on 2026-12-26. The full rules, scoring and app needs are in `written-explanations-addition.md`. Each unit's question is at the end of that unit in `01`.

- **One question after each unit check,** passed or not: about 5 to 10 minutes, on paper or typed.
- **Scoring:** 2 points, one for the claim and one for the reason. The written proofs in Units 3, 4, 7 and 10 are worth 4. A tutor scores it. The student may score it first, but does not have to. The tutor's score replaces the student's.
- **It never** counts toward passing, lowers mastery or holds up the next unit.
- **The app never marks a written reason right or wrong,** and shows the scoring guide only after an answer is submitted.
- **At least three versions of each question:** two for students and one for a tutor to use live.
- **Course length does not change,** and the unit checks and cumulative tests in Section 5 stay as they are.
- **This is Stage 6 of Section 1.** Units 3, 4, 7 and 10 use the written proofs already planned there, so students do not get a second task.
- **Units already built** get their question once the shared pieces exist.

**Shared app work first:** the "Explain it" card, student self-scoring, the tutor scoring page, saved scores and printing (`written-explanations-addition.md`, Section 5). Build them once in the shared app. If they are not ready, finish the unit without them and print the questions for the tutor.
