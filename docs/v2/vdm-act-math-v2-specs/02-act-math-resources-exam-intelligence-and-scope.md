# Enhanced ACT Math v2: Resources, Exam Intelligence & Scope (`02-act-math-resources-exam-intelligence-and-scope.md`)

**Cartridge:** `courses/act-math/` (ACT Math v2.0.0 · Platform Core v2.0.3)  
**Scope:** verified exam facts, resources used, 4-form frequency analysis, copyright firewall, open items

---


## 1. Verified exam facts (Enhanced ACT, Math)

| Fact | Detail | Where verified |
| :--- | :--- | :--- |
| Length | 45 questions, 50 minutes | ACT official pages |
| Scored | 41 scored, 4 unscored field-test items embedded; released forms show only the 41 scored | ACT released-form scoring key |
| Choices | 4 per question. A1D and R4A key every question A–D. J08 mixes A–D and F–J (about half the keys are F–J) in no odd/even pattern. Legacy forms alternate A–E / F–K | Answer keys in the Practice Site bank (2,791-question archive) |
| Scale | 1–36; raw 0–41; no penalty for wrong answers | ACT |
| Reliability | ACT states the Enhanced ACT has lower reliability than the legacy ACT | ACT technical notes |
| Blueprint | Preparing for Higher Math (PHM) about 80% (33 items): Number & Quantity 10–12%, Algebra 17–20%, Functions 17–20%, Geometry 17–20%, Statistics & Probability 12–15%. Integrating Essential Skills (IES) about 20% (8 items). Modeling at least 20%, cross-coded with the rest | ACT comparison table (MR038103) |
| IES tagging varies | The A1S form key shows PHM 33 / IES 8; an ACT sample key showed 25 / 16 | Official keys |
| Calculator | Allowed on all of Math; all problems solvable without one. Online testing has built-in Desmos; handhelds remain allowed (no QWERTY, no CAS). Paper testing uses handhelds | ACT calculator policy; Desmos ACT guide |
| ACT testing Desmos | Degrees by default. Disabled: csc, sec, cot, arccsc, arcsec, arccot, csch, sech, coth and their inverses; mad, cov, covp; images, folders, notes; tone | Desmos "ACT testing" PDF |
| Not confirmed | Whether tables, lists and regression differ in the ACT build | Open item (§6) |

Difficulty is roughly ascending. Treat position as a **prior**, not a rule, and recalibrate from student data (30-attempt recalibration, as on SAT).

## 2. Free official practice (for students, linked not copied)

ACT.org online practice test (with Desmos), official paper practice tests, and the ACT "Math Calculator Tips" video series. The course links to these and uses them as readiness evidence.

## 3. Resources found in Will's Google Drive (read-only)

| Resource | What it is | How the bundle uses it |
| :--- | :--- | :--- |
| `SAT-ACT/ACT/Practice Tests/Full Tests` | About 20 official ACT form PDFs: enhanced forms J08, R4A, A1D, A1S and legacy forms | Four enhanced forms were read in full for calibration (§4) |
| `act-catalog.json` (Practice Site) | 2,791 ACT items, 783 of them Math across 14 forms; metadata only, every item `skill: "Unclassified"` | Category mix per form (§5); a future job could classify items and feed the Practice Site |
| `Archival_Vebert_ACT_Conversion_Master_058.zip` (Website Files) | The finished ACT question-bank conversion for the Practice Site: 2,791 questions, answer keys, per-form score conversions for 18 forms, scoring-key categories for every Enhanced item | Source of the per-form conversion tables, the letter-style finding and the modeling counts. Math questions in the bank are page images, not text, so it cannot classify skills by itself |
| `Prep Pros` folder | Prep book PDF, geometry and trig notes, topic screenshots | Inventoried, not read. Optional second opinion on topic lists |
| QA and audit files | Dashboards and audit scripts for the Practice Site | Not used |

Form A1S (2026 Oct) is not yet in `act-catalog.json`.

## 4. How the four forms were analyzed

1. Extracted the text of the four official Enhanced ACT forms (J08, R4A, A1D, A1S).
2. Read all 164 scored math questions (41 each).
3. Assigned each question to one primary skill in this bundle's taxonomy.
4. Counted frequency per skill, the number of forms each appeared on, and the position (early Q1–14, middle Q15–28, late Q29–41).

**Limits.** Four forms is a small sample. Four questions repeat across forms (probably equating anchors), so there are fewer than 164 unique items. One skill per question hides questions that use two. This is a private calibration; no official question text is stored or shipped.

## 5. Results

**Questions per unit across 164 items:** U1 26 · U2 21 · U3 29 · U4 18 · U5 29 · U6 12 · U7 28 · U8 1

**Category mix** (from catalog metadata, 3 enhanced forms, 123 items): IES 19.5%, Algebra 19.5%, Geometry 18.7%, Functions 17.9%, Statistics & Probability 13.0%, Number & Quantity 11.4%. Modeling is cross-coded on 31% of items. In legacy 60-question forms, IES is 41.5%, so legacy forms are useful for skill practice but do not match today's mix.

**Per-skill frequency** (sorted high to low). *E/M/L* is how many appeared early, middle and late.

| Skill | Title | Items | Per form | Forms | Mean position | E/M/L |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U7.S4` | Probability: independent, dependent & conditional (with two-way tables) | 11 | 2.75 | 4/4 | 19 | 5/3/3 |
| `U1.S2` | Number types, divisibility & “must be true” reasoning | 9 | 2.25 | 4/4 | 21 | 3/2/4 |
| `U3.S1` | Equivalent expressions: expand, factor & special products | 7 | 1.75 | 4/4 | 9 | 6/1/0 |
| `U5.S6` | Coordinate geometry: distance, midpoint, sections, grid area & circle equations | 7 | 1.75 | 4/4 | 27 | 1/3/3 |
| `U2.S4` | Systems of equations: solving, word systems & solution counts | 6 | 1.50 | 4/4 | 16 | 2/4/0 |
| `U4.S3` | Reading graphs: rate of change, symmetry, intervals & transformations | 6 | 1.50 | 3/4 | 23 | 2/1/3 |
| `U4.S4` | Exponential growth, decay & models | 6 | 1.50 | 4/4 | 25 | 2/0/4 |
| `U1.S1` | Fractions, decimals & repeating decimals | 5 | 1.25 | 3/4 | 16 | 2/3/0 |
| `U1.S6` | Rates, unit conversion & dimensional analysis | 5 | 1.25 | 3/4 | 17 | 2/2/1 |
| `U2.S1` | Linear equations & inequalities, literal equations & expression targets | 5 | 1.25 | 4/4 | 8 | 4/1/0 |
| `U3.S7` | Complex numbers | 5 | 1.25 | 4/4 | 18 | 1/4/0 |
| `U5.S2` | Similarity, congruence & scale factors | 5 | 1.25 | 4/4 | 22 | 2/0/3 |
| `U5.S3` | Right triangles: Pythagorean, special triangles & SOHCAHTOA | 5 | 1.25 | 4/4 | 20 | 1/4/0 |
| `U5.S5` | Area, perimeter, composite shapes & practical measurement | 5 | 1.25 | 4/4 | 32 | 0/2/3 |
| `U7.S1` | Averages, center, spread & the normal curve | 5 | 1.25 | 4/4 | 20 | 2/3/0 |
| `U7.S2` | Scatterplots, linear models, residuals & correlation | 5 | 1.25 | 4/4 | 15 | 4/1/0 |
| `U2.S5` | Arithmetic & geometric sequences and sums | 4 | 1.00 | 4/4 | 20 | 1/2/1 |
| `U3.S3` | Parabolas: vertex, axis, intercepts & quadratic models | 4 | 1.00 | 2/4 | 21 | 1/1/2 |
| `U3.S4` | Polynomials: factor theorem, zeros & graphs | 4 | 1.00 | 4/4 | 35 | 0/1/3 |
| `U3.S5` | Radical & rational equations; extraneous solutions | 4 | 1.00 | 3/4 | 16 | 2/1/1 |
| `U5.S1` | Angles, parallel lines, triangles & polygons | 4 | 1.00 | 4/4 | 16 | 1/3/0 |
| `U6.S1` | Solids: volume, surface area, inscribed & scaled | 4 | 1.00 | 4/4 | 29 | 0/2/2 |
| `U6.S2` | Trig beyond right triangles: laws, unit circle & identities | 4 | 1.00 | 3/4 | 27 | 1/0/3 |
| `U7.S3` | Sampling, bias & inference | 4 | 1.00 | 4/4 | 12 | 3/1/0 |
| `U1.S3` | Exponents, roots & radicals | 3 | 0.75 | 3/4 | 14 | 2/0/1 |
| `U2.S2` | Lines: slope, intercepts, forms & parallel/perpendicular | 3 | 0.75 | 3/4 | 31 | 0/1/2 |
| `U2.S3` | Linear models & word set-ups (fixed plus rate, tiered pay) | 3 | 0.75 | 2/4 | 6 | 3/0/0 |
| `U3.S6` | Binomial expansion & coefficient matching | 3 | 0.75 | 2/4 | 32 | 0/1/2 |
| `U5.S4` | Circles: arcs, sectors, inscribed shapes & tangents | 3 | 0.75 | 2/4 | 33 | 0/1/2 |
| `U7.S5` | Counting & expected value | 3 | 0.75 | 2/4 | 34 | 0/1/2 |
| `U1.S4` | Ratios, proportions & scale | 2 | 0.50 | 2/4 | 6 | 2/0/0 |
| `U3.S2` | Quadratic equations: solving, roots & discriminant | 2 | 0.50 | 2/4 | 10 | 1/1/0 |
| `U4.S1` | Function notation, tables, composition & domain/range | 2 | 0.50 | 1/4 | 18 | 0/2/0 |
| `U4.S2` | Inverse functions & verification | 2 | 0.50 | 2/4 | 30 | 0/1/1 |
| `U4.S5` | Asymptotes, piecewise & step functions | 2 | 0.50 | 2/4 | 33 | 0/1/1 |
| `U6.S3` | Trig graphs: amplitude, period & midline | 2 | 0.50 | 2/4 | 17 | 0/2/0 |
| `U6.S4` | Vectors & matrices | 2 | 0.50 | 2/4 | 36 | 0/0/2 |
| `U1.S5` | Percent & percent change | 1 | 0.25 | 1/4 | 39 | 0/0/1 |
| `U1.S7` | Absolute value, number line & integer-range reasoning | 1 | 0.25 | 1/4 | 36 | 0/0/1 |
| `U8.S1` | Nonroutine reasoning: constraints, structure & multi-step chains | 1 | 0.25 | 1/4 | 38 | 0/0/1 |
| `U0.S1` | Target score, attempt plan & triage | 0 | 0.00 | 0/4 | - | 0/0/0 |
| `U0.S2` | Back-solving & picking numbers | 0 | 0.00 | 0/4 | - | 0/0/0 |
| `U0.S3` | Ask · Pull · Build · Check for word and set-up-only problems | 0 | 0.00 | 0/4 | - | 0/0/0 |
| `U0.S4` | Calculator set-up & decision (ACT Desmos build or handheld) | 0 | 0.00 | 0/4 | - | 0/0/0 |
| `U4.S6` | Logarithms | 0 | 0.00 | 0/4 | - | 0/0/0 |
| `U8.S2` | Hard-question playbook: set-ups, estimation & the last ten | 0 | 0.00 | 0/4 | - | 0/0/0 |

**Patterns worth designing for**

- Probability (`U7.S4`) is the single most common skill, about 2.75 questions per form. Number-property "must be true" items (`U1.S2`) are next, about 2.25. Both are spread through the test.
- Early questions lean on statistics, expressions, linear and number skills. Late questions lean on geometry, functions and trig.
- Common stem styles: "which must be true", set-up-only (choose the expression without solving), yes/no verification, "which of the following could be", and a parenthetical formula note.
- Skills never seen in four forms: logarithms (`U4.S6`), `U8.S2` (a strategy skill, so expected). Vectors appeared twice, matrices not at all.

## 6. Open items (resolve before or during build)

| # | Item | Owner |
| :--- | :--- | :--- |
| 1 | Verify regression, tables and lists in the ACT testing Desmos (desmos.com/testing). Moves C7, C9, C11, C12 were verified on 2026-12-20 (see `04` §5, teaching rule 4) | Will |
| 2 | Classify more forms (legacy forms and future released forms) to firm up frequencies | Will / build |
| 3 | Confirm the Practice Site score-report table name (read-only) for the readiness resolver | Will |
| 4 | Provide the ACT unit prerequisite map | Will |
| 5 | Add A1S to the Practice Site bank (it is not in the 058 conversion, so no A1S conversion table is available yet) | Will |
| 7 | Decide whether to tag the bank's 783 Math items (`skill` is "Unclassified") with this bundle's skill IDs, so a skill page can link to official practice by skill | Will / build |
| 6 | Optionally read the Prep Pros book for topic cross-checks | build |

## 7. Copyright firewall

- Official ACT forms, the Prep Pros book and the catalog are used **offline** for frequency, difficulty and phrasing patterns.
- Nothing shipped contains an official or commercial question, answer choice or passage, and no lesson quotes one.
- Generators write original numbers, contexts and distractors. A QA pass checks for near-copies by hashing normalized stems against a private blocklist kept outside the repo.
- The four repeated official items are **not** reproduced. They are recorded only as skill tags.

## 8. Style guide for generated items

- Four choices. Letters A–D on every item by default (`letterStyle: "AD"`). A paper-style option (`"mixed-FJ"`) exists but stays off until the owner checks a current paper form, because J08 does not follow a simple odd/even rule.
- Numeric choices ascending (`sortNumericChoicesAsc()`).
- Plain phrasing in ACT style: "which of the following", "must be true", "could be". Avoid trick wording.
- Formula notes appear only where the real test gives one (for example a sphere-volume note) and are flagged `noteGiven: true` so students learn which formulas to memorize.
- All text is KaTeX-safe.
