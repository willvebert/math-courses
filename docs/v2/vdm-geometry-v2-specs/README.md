# Geometry course plan

**Status:** Stage 1 approved by the owner on 2026-12-25. The proof builder and figure tool are built. Unit 3, the pilot, is built and **approved by the owner on 2026-12-25** as the standard for the other units.
**Date:** 2026-12-25
**Follows:** `07-cartridge-build-playbook.md` (Stage 1) and `05-cartridge-authoring-and-quality-spec.md`

## The plan in brief

- **11 units, 61 skills, 17 labs and 16 tests,** about 35 weeks at 4 days a week.
- **Proof runs through the whole course.** It starts with one-step conclusions in Unit 1 and reaches full proofs in Units 3, 4, 5, 6, 7 and 10.
- **Every skill has a Level 3 question type** that keeps the ceiling high. Each unit shows one worked sample.
- **It covers every core Common Core geometry standard,** plus the Laws of Sines and Cosines.
- **It builds on Algebra 1 and Prealgebra** and prepares for the SAT and ACT geometry units.

| Unit | Title |
| --- | --- |
| 1 | Language, Measurement & Logic |
| 2 | Transformations & Symmetry |
| 3 | Parallel Lines, Angles & First Proofs |
| 4 | Congruent Triangles & Proof |
| 5 | Relationships Inside Triangles |
| 6 | Polygons & Quadrilaterals |
| 7 | Similarity |
| 8 | Right Triangles & Trigonometry |
| 9 | Circles |
| 10 | Coordinate Geometry |
| 11 | Measurement, Solids & Modeling |

## Files

1. `01-geometry-curriculum-and-questions.md`: every skill, its questions, mistakes, picture and links
2. `02-geometry-proof-labs-tests-and-platform.md`: how proof is taught, labs, tests, and changes the app needs first
3. `03-geometry-resources-and-coverage.md`: sources, research, standards and balance
4. `04-proof-and-figure-samples.html`: the approved plan for the proof builder and figure tool
5. `05-unit-3-samples.html`: the approved Unit 3 samples (five questions per skill, one lesson, one lab)
6. `06-lesson-ratings.md`: lesson ratings

## Owner's decisions (2026-12-25)

1. **Unit order:** approved as listed.
2. **Length:** about 35 weeks. The owner would like courses to be similar in length, but not at the cost of content, so all 61 skills stay. The pace is about the same as Algebra 1, near 2 days per skill; Geometry has 9 more skills.
3. **Laws of Sines and Cosines (8.6):** count toward passing Unit 8. The ambiguous case is taught and practiced but never tested. Mastery of it is required in Precalculus.
4. **Probability:** not in this course. It goes in Algebra 2.
5. **Formula sheet:** Practice only, never on a test.
6. **Pilot unit:** Unit 3.
7. **Written explanations (2026-12-26):** one "Explain it" question at the end of each unit, scored by a tutor. Scoring it yourself first is optional for the student. It never counts toward passing. See `02`, Section 9 and `written-explanations-addition.md`.

## What happens next

1. Build the shared drawing tool and the proof builder, with tests.
2. Build Unit 3 as the pilot and stop for approval. **Built and approved 2026-12-25.** Course code: `courses/geometry/`, listed only in development. Tests: `tests/geometry/` and `tests/worked-steps/geometry.test.ts`.

**Still open for Unit 3:**

- Three review questions on its unit check, which `courses/geometry/config.ts` adds by itself once an earlier unit exists.
- Links from Unit 3 to Unit 1 skills, once Unit 1 exists.

