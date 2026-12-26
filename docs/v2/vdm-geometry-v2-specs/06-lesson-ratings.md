# Geometry lesson ratings

**Guide:** `07-cartridge-build-playbook.md`, Section 9.2. Every line must be 3 or 4.

## Unit 3: Parallel Lines, Angles & First Proofs

### Current rating, 2026-12-25: passed

**Rater:** a second separate Claude agent. It did not write the lessons, and it was not told the earlier scores or what had changed. It recalculated every number and proof step and viewed the lesson pictures at phone size. **All 30 scores are 3 or 4.**

| Lesson | Correct math | Rigor | Order | Clear words | Picture | Practice match |
| --- | --- | --- | --- | --- | --- | --- |
| 3.1 Parallel Lines & Transversals | 3 | 3 | 3 | 3 | 3 | 4 |
| 3.2 Proving Lines Parallel | 4 | 3 | 3 | 3 | 4 | 4 |
| 3.3 Writing Proofs About Lines & Angles | 3 | 3 | 3 | 3 | 3 | 3 |
| 3.4 Perpendicular Bisectors & Distance to a Line | 4 | 4 | 3 | 3 | 4 | 4 |
| 3.5 Triangle Angle Sum, Exterior Angles & Added Lines | 3 | 4 | 3 | 3 | 3 | 4 |

**How it got there:** on its first pass this rater gave two 2s: 3.4 correct math (the distance for a point on the line was missing) and 3.5 practice match (no "find x in a triangle" example). Both were fixed, and the same rater scored 3.4 and 3.5 again. It also checked the small edits in 3.1 to 3.3, and 3.2 correct math rose from 3 to 4.

**Edited after the last score, not rated again:** in 3.5 Example 5, the numbers, the reasons for the added line and the words "P is between them"; in 3.4, one clearer reason, a paragraph break, and the distance example moved to the end. The rater had suggested all of these.

**Improvements still open:**

- On a phone, the main picture comes after the key rule and the steps, well below the text that describes it. This is the page layout every course shares.
- 3.3 has no worked proof that ends with "supplementary." About 1 in 6 proofs to build in Practice do. A contrast card covers the idea.

### First independent rating, 2026-12-25: not passed, all fixed since

**Rater:** a separate Claude agent that did not write the lessons and was not shown the writer's scores. It recalculated every number and proof step, and viewed every lesson picture in the app at phone size. **No lesson passes yet: 11 of the 30 scores are 2.** The lessons were then fixed and rated again, above.

| Lesson | Correct math | Rigor | Order | Clear words | Picture | Practice match |
| --- | --- | --- | --- | --- | --- | --- |
| 3.1 Parallel Lines & Transversals | **2** | 3 | 3 | **2** | 3 | **2** |
| 3.2 Proving Lines Parallel | 3 | **2** | 3 | 3 | 3 | **2** |
| 3.3 Writing Proofs About Lines & Angles | **2** | 3 | 3 | 3 | 3 | 3 |
| 3.4 Perpendicular Bisectors & Distance to a Line | **2** | 3 | 3 | 3 | 3 | **2** |
| 3.5 Triangle Angle Sum, Exterior Angles & Added Lines | 3 | **2** | **2** | **2** | 3 | 3 |

**What each 2 needs:**

- **3.1, correct math:** Step 2 defines alternate angles without saying there is one at each crossing, so a linear pair fits the definition. The practice feedback has the same gap (`WHERE` in `generators/u3-angles.ts`).
- **3.1, clear words:** "same-side interior" is never defined in the lesson. Define it in Step 2 and name one real pair of each kind from the picture.
- **3.1, practice match:** no example names a pair from a numbered figure, though the questions require it. The two-pairs example has no expressions, and many Level 3 questions do.
- **3.2, rigor:** only the corresponding converse gets a reason. Show how a vertical angle or linear pair gives the others.
- **3.2, practice match:** no example has three lines with different kinds of pairs, or sorts useful facts from useless ones.
- **3.3, correct math:** the "Spot the First Mistake" explanation uses 70° and 80° for two angles that the given facts make equal.
- **3.4, correct math:** the reasoning uses triangles, so it misses the case where P is the midpoint. Example 2 uses that case. Also say "in a plane."
- **3.4, practice match:** no example asks which added fact would prove a point is on the perpendicular bisector, or which segment gives the distance.
- **3.5, rigor:** the Parallel Postulate gives a line parallel to one line. The second needs the Transitive Property of Parallel Lines (Step 3 and Example 3).
- **3.5, order:** the exterior angle rule appears as a formula before any number example.
- **3.5, clear words:** Example 3 describes an angle as one that "opens away from P," with no picture. Name the points and draw it.

**Smaller improvements the rater suggested:**

- 3.1: a figure for Example 3; "at different points" in the definition of a transversal.
- 3.2: one example of a false converse.
- 3.3: a two-transversal example; the name "Lines Perpendicular to the Same Line Theorem"; parallel arrows and reasons in the picture.
- 3.4: the label PM = 12 in the picture.
- 3.5: an exterior angle picture; a different set of numbers in Example 2, where the exterior angle is 90° and the lesson's main mistake would give the right answer.

### Writer's own rating, 2026-12-25: replaced by the one above

| Lesson | Correct math | Rigor | Order | Clear words | Picture | Practice match |
| --- | --- | --- | --- | --- | --- | --- |
| 3.1 Parallel Lines & Transversals | 4 | 3 | 3 | 3 | 3 | 4 |
| 3.2 Proving Lines Parallel | 3 | 3 | 3 | 3 | 3 | 4 |
| 3.3 Writing Proofs About Lines & Angles | 3 | 4 | 3 | 3 | 4 | 3 |
| 3.4 Perpendicular Bisectors & Distance to a Line | 3 | 3 | 3 | 3 | 4 | 3 |
| 3.5 Triangle Angle Sum, Exterior Angles & Added Lines | 3 | 4 | 3 | 3 | 3 | 3 |

**Scored 2 at first, then fixed and rated again:**

- 3.4, rigor: the Perpendicular Bisector Theorem was shown with one set of numbers only. The lesson now says why it holds for every point, why its converse holds, and why the perpendicular path is the shortest.
- 3.5, rigor: the exterior angle rule was stated without a reason. The lesson now gives it.

**Also reworded:** one sentence in 3.2 about which converses are true, and the circular-reasoning warning in 3.3.

**Fixed earlier, in the student walk-through:**

- 3.1 and 3.2: the key rules had to be scrolled sideways on a phone.
- 3.3: the symbols in the proof picture were hard to read, and the Substitution card broke its equation in a confusing place.
- The 3.1 lab: small text on a phone, and a panel that covered the label of line m.
