# Enhanced ACT Math v2 Cartridge: Spec Bundle (v2.0.0)

**Cartridge:** `courses/act-math/` · **Platform Core:** v2.0.3 · **Replaces:** the v1.x ACT specs (`docs/act-math-cartridge-specs/`), which are background only.

This bundle designs the ACT Math course from scratch for the **Enhanced ACT** (45 questions, 50 minutes, 41 scored, 4 choices). It follows the platform conventions in `v2/04-platform-v2-refactor-spec-and-handoff.md` and the decisions in `v2-handoff.md`, which win where they disagree with this bundle.

## At a glance

| Item | Count |
| :--- | :--- |
| Units | 9 (U0 test craft, U1–U7 content, U8 synthesis) |
| Skills | 46 (Core 34, Support 4, Watch 2, Meta 6) |
| Foundation-linked skills (rescue path) | 10 |
| Lessons | 24 full, 22 lean |
| Micro-labs | 21 (on 21 skills); the other 25 skills carry a `contrastCard` |
| Watch-out labels | 74 |
| Calculator moves | 12 (each tagged official, standard or verify) |
| Assessments | 36 (unit forms A and B, test-outs, 1 diagnostic, 3 cumulative tests, 6 full mocks) |
| Planned length | about 39.5 study days if all skills are taken |

## What is different from the SAT bundle (and why)

1. **Evidence-first scope.** Skill frequencies and position priors come from reading all 164 scored questions on four official Enhanced ACT forms (see `02`), not from guesses.
2. **Score-target planning.** Every student gets an **attempt plan**: how many questions to answer and how many to guess, from their target score and current accuracy. The ACT has no guessing penalty, so this is the biggest timing lever (see `04`).
3. **Jagged entry points.** The diagnostic and the course map work at the **skill** level (a prerequisite graph with a "ready to learn" frontier), not only the unit level.
4. **Calculator-neutral by design.** Desmos (the ACT online build) and the handheld are both first-class. Moves are tagged **official / standard / verify** so nothing unverified is taught as a test-day fact.
5. **Linear mocks, no adaptivity.** 45 questions in one block, 4 field-test items unscored and hidden, score shown as a range.
6. **No SPR grader.** ACT is all multiple choice. Letters are A–D on every item by default (two of the three Enhanced forms we checked use A–D throughout; see `02` §1).

## Files

| File | Contents |
| :--- | :--- |
| `01-act-math-v2-prd-and-learning-design.md` | Goals, learner model, educational framework with sources, design rules |
| `02-act-math-resources-exam-intelligence-and-scope.md` | Verified exam facts, Drive inventory, 4-form frequency analysis, copyright firewall, open items |
| `03-act-math-curriculum-blueprint-v2.md` | Units, 46 skills, prerequisite graph, tiers, 74 watch-outs, assessment matrix |
| `04-act-math-timing-calculator-and-strategy-playbook.md` | Score table, attempt plan, pace plan, timing ladder, calculator moves |
| `05-act-math-widgets-microlabs-and-lessons-v2.md` | 21 micro-labs, lesson tiers, scaffolds, coverage rules |
| `06-act-math-v2-engine-config-and-build-handoff.md` | `CourseConfig`, generator rules, mock builder, build phases, acceptance checks |
| `07-act-math-item-fidelity-and-style-spec.md` | How generated items imitate the real test: wording, length, choice format, distractor recipes, difficulty, and the fidelity checks |

Read `01`, then `03`, `07` and `06`. `02` and `04` are reference.

## Decisions this bundle needs from you

1. **ACT unit map.** You are building it. `03` includes a **placeholder** `prereqUnits` so the config validates. Replace it with yours. Skill-level prerequisites in `03` §3 are separate and drive the "ready to learn" frontier.
2. **Concept ID namespace.** Seven skills reuse SAT concept IDs. The rest use new `num.*`, `ratio.*`, `fn.*`, `trig.*`, `vec.*`, `stats.*` IDs. Confirm these before Algebra 1 and Geometry cartridges are built.
3. **Desmos availability.** Regression, tables and lists in the ACT testing Desmos build are not confirmed in the official PDF. Those moves are tagged **verify** and must be checked on desmos.com/testing before they are taught as test-day moves.
4. **Official score table name.** The "official score first" readiness resolver needs the Practice Site's score-report table name, confirmed read-only.

## Not in scope

Unit maps (yours), SAT-only features (adaptive routing, student-produced response, Bluebook formats), AP content, and any copied official or commercial questions.
