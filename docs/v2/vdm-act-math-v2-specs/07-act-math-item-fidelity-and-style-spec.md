# Enhanced ACT Math v2: Item Fidelity & Style Spec (`07-act-math-item-fidelity-and-style-spec.md`)

**Cartridge:** `courses/act-math/` (ACT Math v2.0.0 · Platform Core v2.0.3)
**Scope:** how generated questions, lessons and distractors must imitate the Enhanced ACT, and how we check it

---

## 1. The goal and the line we do not cross

Every generated question should feel like it came from the real test: same length, same wording habits, same structure, same kind of wrong answers, same difficulty at the same position. **No official question is reused, paraphrased closely, or rebuilt with new numbers.** We copy the *habits* of the test, never its items.

| We copy | We never copy |
| :--- | :--- |
| Stem length, sentence shape, stock phrases | Any official stem, choice set or figure |
| Choice format and how choices are ordered | A real item with only the numbers changed |
| The kinds of mistakes that wrong choices represent | A real item's story, context and numbers together |
| Difficulty by position and by number of steps | Official passages, tables or data sets |

"Change the numbers" is **not** originality. Each archetype below describes the *skill move* and the *shape*; contexts, numbers and traps are generated fresh. The near-copy check in `06` §4 enforces this.

## 2. What the four official forms show (measured)

Source: the 164 scored items on forms J08, R4A, A1D and A1S, read for private calibration only. Counts are lower bounds where PDF text broke lines.

**Stem length (words in the question before the choices)**

| Position | Median | Notes |
| :--- | :--- | :--- |
| Q1–14 (early) | 25 | Many one-liners ("What is the value of x?") |
| Q15–28 (middle) | about 40 | A context sentence plus a question |
| Q29–41 (late) | about 42 | Longer set-ups and statements to judge |
| All | 37.5 (90th percentile 68) | Anything over about 70 words is rare and needs a figure or table |

**Stock phrases (share of 164 items):** "Which of the following" 35%; "What is the" 30%; "Given that" 16%; a formula or fact in a parenthetical "(Note: …)" about 8%; "standard (x,y) coordinate plane" 18%; "One of the following … Which one?" about 8%; "closest to" about 5%; "randomly" about 5%; "probability" about 6%; "must be true" at least 2%.

**Figures and tables.** Roughly a third of items carry a figure, graph, table or number line. Figure items often have text-only choices; a few have figure choices (graphs, box plots).

**Letters.** A1D and R4A key every item A–D. J08 mixes A–D and F–J. We default to A–D (`letterStyle`).

**Choice formats seen** (my estimate from reading all four forms, not an exact count): numeric values 40%; algebraic expressions or equations 25%; verbal statements 15%; ordered pairs, intervals, fractions or radicals about 10%; claim-plus-reason or figure choices about 10%. Verbal and figure choices are more common late in the test.

## 3. Voice rules (wording)

1. **Plain, short sentences.** One idea per sentence. Context first, question last.
2. **The question is the last sentence.** Never bury it. Stock closers: "What is the value of …?", "Which of the following is …?", "Which of the following statements must be true?", "… is closest to which of the following?"
3. **Define with "Let" or "Given that"** when naming variables: "Let x be …", "Given that …". Use "a certain" for unnamed things ("a certain triangle", "a certain country").
4. **Name units once, in the question:** "in dollars", "in square centimeters", "in miles per gallon". Choices then carry bare numbers, with `$` only on money.
5. **Formula notes** go in a parenthetical at the end: `(Note: …)`. Add one only when the real test would (law of cosines, a unit factor, a probability definition, a solid's volume formula). Flag `noteGiven: true`.
6. **Figure language:** "shown", "the given graph", "in the standard (x,y) coordinate plane". The standard disclaimers (figures may not be to scale, "line" means straight line, "average" means mean) are shown once in the test directions, not on each item.
7. **Closing phrases that mean something:** "closest to" asks for estimation (choices are far apart); "must be true" asks for a property that holds in every case; "could be" or "one of the following … Which one?" asks to match one correct statement or graph.
8. **No tricks in the grammar.** The test is hard through reasoning, not through wording puzzles. Avoid double negatives, "not" in capitals and unusual vocabulary.
9. **Contexts are ordinary:** money, schedules, populations, recipes, surveys, sports, travel, simple geometry applications, school settings. No brand names, no real people, no politics. Names are common and short (Ana, Darcy style), mixed freely.
10. **Math typography:** KaTeX-safe; fractions stacked; degrees written with the ° sign; `π` kept symbolic when the choices are in terms of π.

## 4. Difficulty rules

Difficulty on this test comes from **steps, concepts combined, and reading load**, not from large numbers.

| Level | About position | Steps | What it looks like |
| :--- | :--- | :--- | :--- |
| 1 | Q1–6 | 1 | One fact or one operation; one-line stem |
| 2 | Q7–14 | 1–2 | One idea plus a small set-up or an algebra move |
| 3 | Q15–21 | 2 | A short context, or one rule applied twice |
| 4 | Q22–28 | 2–3 | Two skills combined, or a figure plus a calculation |
| 5 | Q29–34 | 3 | Multi-step with a trap built into the set-up |
| 6 | Q35–38 | 3–4 | Combines concepts or needs a structural insight |
| 7 | Q39–41 | 3–4+ | Nonroutine: constraint reasoning, hidden structure, compact algebra |

Rules:

- **Calculation stays light.** Every item is solvable without a calculator. Numbers are chosen so exact answers come out clean, or the choices are far apart when the stem says "closest to".
- **Later items add reasoning, not arithmetic.** Level 6–7 items usually have a shorter route than the obvious one (substitute, pick numbers, factor, use a structure).
- **Do not make a level 1 item long** or a level 7 item a pure computation.
- Level is **recalibrated from student data** after 30 attempts (see `06` §3 invariant 8). Until then it comes from the generator's step count.
- A skill's early-position and late-position versions differ by steps and trap depth, not by topic.

## 5. Choice rules (structure)

1. Four choices. Numeric choices **ascending**; if the choices are expressions or statements, order by length or logic as the real test does (shortest first; "increase … decrease …" pairs grouped).
2. **Parallel form.** All four choices have the same grammar and format. Never mix a number, an expression and a sentence.
3. **Plausible spread.** Numeric choices are not evenly spaced and not suspiciously round. For "closest to" items, choices are far enough apart that rounding the work cannot confuse neighbors (the official ones are typically 1.5x to 20x apart).
4. **The correct answer is not special.** Position is uniformly random across A–D (J08-style forms use the same rule for F–J). It is not the median, not the longest, and not the only "nice" number.
5. **Two-by-two designs are normal.** When two features can each go wrong, the four choices are the four combinations (for example, base 0.1 versus 1.1 crossed with a product versus a power). Generators support a `factorial` choice mode.
6. **Claim-plus-reason choices** ("They are … because …") appear for verification items. Two choices carry the right verdict with a wrong reason, and two the wrong verdict.
7. **Figure choices** (graphs, box plots) differ by exactly the feature being tested (sign, intercept, shift, quartile), not by random drawing.

## 6. Distractor recipes

Every wrong choice comes from **one specific, common error**, computed by running the error. No random numbers. Each recipe maps to a `misconceptionTag` in `03` §5. Examples use made-up numbers.

| Recipe | How the wrong value is built | Example shape | Typical tags |
| :--- | :--- | :--- | :--- |
| **Stop early** | The value after step *k* of an *n*-step solution | Solve for `x`, but the question asks for `3x + 1`; choice is `x` | `wrong_target_quantity`, `answered_intermediate_value` |
| **Sign slip** | Same magnitude, opposite sign, or a dropped negative | `-7` and `7` both appear | `distribute_negative_dropped`, `vieta_sign_error`, `factor_theorem_sign` |
| **Inverted** | Reciprocal of the right ratio or rate | `3/5` and `5/3` | `unit_conversion_inverted`, `ratio_part_vs_whole` |
| **Wrong operation** | Add where you multiply, or percent as `0.1` vs `1.1` | `1.1ⁿ` vs `0.1ⁿ` | `successive_percent_added`, `percent_of_vs_percent_more` |
| **Missing term** | A formula with a piece dropped | `(a+b)²` → `a² + b²` | `freshman_square`, `cone_forgot_one_third` |
| **Wrong base quantity** | Right operation on the wrong total or denominator | Probability over the grand total, not the row total | `conditional_wrong_denominator`, `fraction_of_remainder_vs_original` |
| **Not powered** | Linear scale where area or volume was needed | `k` used instead of `k²` | `scale_factor_not_powered` |
| **Radius for diameter** | Uses a given length in the wrong role | `d` where `r` belongs | `diameter_used_as_radius` |
| **Off by one** | Counts terms, steps or digits one too many or few | `n` used instead of `n − 1` | `sequence_term_slip`, `repeating_cycle_off_by_one` |
| **Wrong side or ratio** | Swaps opposite and adjacent, or sine and cosine | `sin` for `cos` | `sohcahtoa_wrong_side`, `special_triangle_ratio_swap` |
| **Read-the-input** | Answers with a value given in the stem, or a table entry rather than the computed result | Echoes a number from the problem | `rate_of_change_vs_value`, `answered_intermediate_value` |
| **Overgeneralize** | A statement true in one case, offered as always true | "Always rational" when sometimes true | `must_be_true_single_example`, `rational_irrational_rule_misapplied` |
| **Rule almost right** | Correct rule, wrong detail (law, tail, order) | Law of sines where cosines apply | `law_choice_wrong`, `empirical_rule_wrong_tail`, `composition_order_reversed` |
| **Reasonable but extraneous** | A root that fails the original equation | Squaring creates a spurious solution | `extraneous_root_unchecked` |
| **Scale or unit slip** | Right number, wrong unit scale | Minutes for hours, feet for yards | `unit_mismatch_in_setup` |

**Distractor rules**

1. Each item has **at least three different** error recipes among its three wrong choices (unless a 2×2 design forces repeats).
2. At least **one wrong choice is the "most common error"** for that skill (taken from the skill's `traps`).
3. Wrong choices must be **reachable**: the generator must produce the wrong value by actually running the flawed procedure (`misconceptionTag` plus a `trace`), and the `verify()` must reproduce each trace.
4. **No giveaway distractors:** no choice may be absurdly large, negative where only positives make sense, or unrelated to the stem. Early items may have one easy-to-eliminate choice; late items must not.
5. At level 5–7, at least one distractor is the answer a **well-prepared student** would get by rushing the obvious route.
6. A wrong choice never equals the right one for a different reason (no accidental second correct answer).

## 7. Structure of each skill's generator (what to build)

For every skill in `03`:

- **3 to 6 stem templates per level band**, written as slot templates (context, quantities, question closer). Templates are original sentences in the voice of §3.
- **Context bank:** at least 12 contexts per skill so repeated practice does not feel templated.
- **Number rules:** how numbers are chosen so answers are clean (back-solve from a chosen answer).
- **Choice mode:** numeric, expression, verbal, ordered pair, interval, factorial, claim-plus-reason, or figure.
- **Trap recipes** from §6, tied to `traps` in `03`.
- **Figure spec** when needed: an SVG or table generator with labeled values, never "to scale".
- **Closer pool:** which stock closing phrases fit this skill.
- A **style tag set** on each generated item: `{stemWords, choiceMode, steps, level, closer, recipes[]}` so the fidelity check (§8) can run.

**Unit-level shape guide** (what the real test emphasizes; use in templates):

| Unit | Typical stems | Typical choice modes |
| :--- | :--- | :--- |
| U1 Numbers | Short; "which must be true"; "closest to"; fractions and repeating decimals | Numeric, verbal statements |
| U2 Linear, systems | Word set-ups; "What is the value of x?"; target expression | Numeric, expression (set-up-only) |
| U3 Expressions, quadratics | "Which of the following is equivalent to"; roots and discriminants | Expression, numeric |
| U4 Functions | Function notation, tables, graphs; verification | Numeric, claim-plus-reason, figure |
| U5 Plane geometry | A figure plus a numeric question; coordinate plane | Numeric, ordered pairs, proportion statements |
| U6 Solids, trig | Formula notes; "closest to"; unit circle | Numeric, expression |
| U7 Data, probability | Tables, scatterplots, "randomly selected"; definitions in notes | Fractions, decimals, verbal, figure |
| U8 Synthesis | Longest stems; hidden structure; constraints | Numeric, verbal |

## 8. Fidelity QA (how we know it matches)

Run on every generator before release, in this order.

**A. Automated style fingerprint (build gate).** For 200 seeded items per skill, compare the generated distribution with the targets in §2 and §4:

| Check | Pass rule |
| :--- | :--- |
| Stem length | Median per position band within ±20% of the official median; 90th percentile at most 70 words |
| Closer phrase | Every item ends with a stock closer from §3 |
| Choice mode share | Per unit, within 15 percentage points of §7 guide |
| Numeric choices | Ascending; not evenly spaced; no giveaway outliers |
| Correct-answer position | Each of A–D between 20% and 30% of items |
| Recipes | ≥3 distinct recipes among distractors (except factorial) |
| Steps | Steps match level (§4) in at least 90% of items |
| Near-copy | No hit against the private blocklist (`02` §7) |

**B. Blind side-by-side review (human gate).** For each unit, mix 10 generated items with 10 official-style items *from the owner's private set* (never shipped) in random order. A tutor judges each as "real or generated" and rates difficulty and distractor quality 1–5. **Pass:** the tutor guesses "generated" on no more than 60% of the generated items, and mean distractor quality is at least 4. Failures go back to the generator author with the tutor's notes. This is the real fidelity test; the automated checks cannot replace it.

**C. Student-data calibration (after launch).** Compare each level's observed accuracy and time with the position prior and adjust levels (`06` §3 invariant 8). Items with accuracy below 15% or above 95% across 30 or more attempts are flagged for review.

**D. Distractor audit.** Sampled report of 20 items per skill, showing each wrong choice's recipe and trace; a tutor confirms each is a mistake a real student makes.

## 9. Lessons and drills mirror the test too

- **Lesson examples** use the same stems, choice modes and traps as the generated items, so students meet test-shaped problems from the first worked example.
- **Watch-out labels** (`03` §5) name the exact distractor recipe a student fell for, so reviewing a miss teaches the test's own trap.
- **Spiral and mock items** are always unlabeled by skill, test-style, in test-style order.
- **Skill practice** starts blocked (one skill, easy levels) but every set ends with at least 3 items at the **real test's position-matched level** so students do not train only on easy forms.
- **Calculator moves** appear only where the real test makes a calculator useful (graph reading, checking a candidate), never to solve problems the test expects to be done by hand.

## 10. Limits to be honest about

- The analysis rests on four forms (164 items, some repeated). Treat the numbers in §2 as defaults and update them as forms are added.
- Wording statistics came from text extraction; counts of figures and some phrases are lower bounds.
- Choice-mode shares are my reading-based estimates, not counts. Replace them with counted figures when the forms are tagged.
- No software can promise a student will not notice a difference; that is why the human blind review (§8B) is part of the release gate.
- Difficulty is anchored to position and step count. ACT does not publish item difficulty, so the student-data calibration in §8C is how levels become accurate.
