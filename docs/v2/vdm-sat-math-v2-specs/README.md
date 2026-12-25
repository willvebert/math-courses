# Vebert Does Math — Digital SAT Math Full Specifications (v2.0.5)

> **Not built (2026-12-24):** the "What changed and why" list, official-score entry and readiness results, Desmos Sprint, Hack Cards added before a skill or to the plan, the 35-minute reminder, advisory gates, early access and the Student Home. Text and settings for them below are design only. See `docs/v2/v2-handoff.md` decision 24. This is on purpose, not unfinished work.

**Cartridge:** `courses/sat-math/` (`id: "sat-math"`, `subject: "test-prep"`, `syncPrefix: "SATM"`)  
**Platform Core Target:** Platform Core v2.0.4 — `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.4) + `docs/v2/v2-handoff.md` (Vite + TypeScript + Preact + Zod `@vdm/contracts` + `@vdm/math-kernel` + Vitest + existing `math-courses` Worker behind the Pages bridge + D1 `0020_learning_v2_platform.sql`). The platform spec is NOT bundled here; it lives in `docs/v2/` and wins on any platform question.  
**Exam Alignment:** College Board Digital SAT Math (Bluebook Adaptive Format — 2025/2026 Specifications, Post-August 2025 CAS Ban, Bluebook Test 11 / 2026 Module 2 Trends)  
**Scope:** 10 Units · 56 Canonical Sub-Skills · 22 Guided Micro-Labs · 18 Assessments (including 3 Full 66-Item Adaptive Mocks) · 64 Synced `WATCHOUT_LABELS`

---

## Package Contents & Reading Order

1. **Platform Core v2.0.4 (not in this bundle)** — read `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.4) + `docs/v2/v2-handoff.md` first: hosting, D1 migration, client-evaluated gating, Test-Out, Recovery, mastery, and Phase 1 scope.
2. **`01-sat-math-v2-architecture-prd.md`** — Unified v2 Digital SAT Math PRD reconciling all v1.2.3/v1.2.4 docs, Practice Site (`v34.6.13`) engineering patterns, 2026 curriculum upgrades (`U3.S7`, `U4.S8`, `MOD1A`, `MOCK2`), locked Parallel Domain-Track Gating (`prereqUnits[]` DAG), and 7-Band 3PL/EAP adaptive Module 1 → Module 2 routing.
3. **`02-sat-math-resources-cb-style-and-scope.md`** — Resource inventory, strict copyright firewall (100% original procedural generation), 2025/2026 Digital SAT exam blueprint, 15-technique Desmos Mastery Taxonomy (`H1`–`H15`), and the College Board SAT Question Bank Style & Structure Mirroring Contract.
4. **`03-sat-math-curriculum-blueprint-v2.md`** — Complete 10-Unit · 56-Skill Blueprint (`U0.S1`–`U9.S4`) with `conceptId` mappings, difficulty levels/bands, generation constraints, traps, all 64 `WATCHOUT_LABELS`, all 8 Prerequisite Refresher Cards (`REF.*`), the v2.0.5 Skill Metadata Overlay (core/stretch tiers, early-access skills, skill gates) and the 20-stage Hack Dependency Map (`03` §1A), and the 18-Assessment Weighting Matrix.
5. **`04-sat-math-desmos-playbook-and-word-problems.md`** — Practice-only Desmos `Tips & Tricks` drawer (`desmosGuides[]`), keyboard shortcuts, Hack Packs 1–4, the 6 Desmos Traps + 2-Second Pre-Typing Check + "When to Put Desmos Down" Decision Matrix, and the Explicit 5-Step Word-Problem Deconstruction System (`Strip → Tag → Anchor → Translate → Check`) + Master English-to-Math Translation Matrix.
6. **`05-sat-math-widgets-microlabs-and-lessons-v2.md`** — Lazy-loaded per-unit Micro-Labs (`U0.M1`–`U9.M3`, 22 labs including 7 offline Desmos simulators + `U3.M3` + `U9.M3`), declarative CSS-tokenized SVG visual renderers (with `.katex svg` protection), and the Full/Lean Lesson Authoring Contract + 56-Skill Coverage Matrix.
7. **`06-sat-math-v2-engine-config-and-build-handoff.md`** — Authoritative TypeScript `courses/sat-math/config.ts` contract, `engine.ts` + `SATGridVal` + 7-Band EAP scorer contract, Vitest QA suite spec (`710`-check SPR property suite + 100-seed fuzzing + print snapshots), Hack Card, target-score, accommodation and Desmos Sprint contracts, and phased Antigravity (Agy) v2 build prompts (Phases S1–S4).

---

## Locked High-Level Decisions

* **Zero Spec Drift:** Reconciles earlier v1 56-skill / 4-step T-U-M-S vs. 58-skill / 5-step docs into a single Zod-validated **56-skill / 5-step** v2 TypeScript cartridge.
* **Parallel Domain-Track Gating (`test-prep` only):** `U0`, `U1`, `U3`, `U6`, and `U8` start open in parallel (`prereqUnits: []`); strict 80% gating + Mandatory Targeted Recovery (<80%) + 1-Attempt 90% Test-Out (immediate unlock + follow-up cold checks, per platform v2.0.4) apply within genuine prerequisite chains (`U1 -> U2`, `U3 -> U4 -> U5`, `U6 -> U7`, `U8 -> U9`). Standard non-test-prep courses remain strictly linear.
* **Practice Site Parity:** Shares `vebert-practice-auth` D1 auth, ports the validated 7-Band 3PL/EAP 200–800 adaptive scorer (`510` Module 1 cut), adopts **Blind-Reveal** completed-session review, imports the 710-check `SATGridVal` property tests, and enforces `.katex svg` + responsive table + flat-card QA guardrails.
* **Mode-Driven No-Calculator Rule:** Drill Mode (`surface: "drill"`) is strictly no-calculator on *every* device (desktop, tablet, phone) to train mental math, Desmos syntax recognition, and fast-path triage, while Study & Exam Modes are responsive with Desmos and the floating Reference Sheet on all screen sizes. An optional desktop/tablet **Desmos Sprint** (`surface: "sprint"`, v2.0.5) rehearses real Bluebook Desmos typing under a clock, and full mocks on viewports under 768px show a soft "use a laptop or tablet" warning.
* **Teach Desmos at First Use (v2.0.4):** Unit 0 is a 5-skill, 3-day orientation (pacing, SPR, backsolving, core Desmos H1–H4, 5-step word intro). Every other hack is taught in the first skill that uses it; the 6 Desmos Traps + triage live in the `U9.S4` capstone.
* **Test-Date Study Plan (v2.0.4):** Diagnostic first, then a plan built backward from the test date that puts the highest-return skills first (`01` §8). 11-week default when no date is set.
* **Generators Are the Product (v2.0.4):** Every generator ships an independent `verify()` answer check, per-skill invariant tests, and provisional difficulty bands recalibrated from real student accuracy (`06` §2.5).
* **Lean Lessons (v2.0.4):** Full 7-part lessons only for the 24 high-trap skills; the other 32 get a lean format (one worked example per problem type, the trap, the fast path) (`05` §4).
* **Official Scores First (v2.0.4):** Readiness uses the latest official Bluebook practice score logged on the Practice Site; a self-reported official score (v2.0.5) is the second source; EAP mock scores are a labeled fallback estimate.
* **Hack Cards Survive Any Path (v2.0.5):** Each Desmos hack stage is a ≤3-minute Hack Card (`hacks.ts`) inserted automatically the first time a student opens a skill that needs it, whether they arrived by a parallel track, Test-Out, DIAG or the ROI-ordered plan (`03` §1A).
* **Traps Ship With Their Hacks (v2.0.5):** The hole guard (T4) is introduced with H4 in `U0.S4`; the residual check (T5) with H6 in `U1.S1`; domain braces (H10b) move to `U1.S1`; `H15` triage is first taught in `U2.S5`.
* **Core vs. Stretch (v2.0.5):** `U3.S7`, `U4.S8` and `U9.S4` are `stretch`. Unit gates are computed on core base items only (spiral-tail and stretch items never fail a gate), and `U9.S4` is skill-gated on `U2`, `U5`, `U7`.
* **Early Access (v2.0.5):** Easy Module-1-priority skills (`U5.S1`, `U5.S3`, `U7.S1`–`U7.S3`, `U7.S5`) open before their unit gate.
* **Target-Score-Aware Plan (v2.0.5):** `targetScore` (default 700) drives readiness labels, stretch inclusion and plan ordering; below 6 weeks, gates become advisory and labs optional; cuts are visible to the student; weekly replans show a "what changed and why" diff.
* **Placement Opens Units by Area (2026-12-24, supersedes the advisory-only rule):** `DIAG` is a 28-item two-stage adaptive placement (12 + 16, 42 minutes). It seeds plan priority and provisional FSRS state. A student who reaches the harder half opens the next units in each area scored at 80% or more (`03` §4). Opening is not passing.
* **Accommodations & Exam Fidelity (v2.0.5):** Staff-set time multipliers (1×/1.5×/2×) apply to every timed assessment; mocks follow a Bluebook UI-fidelity contract (`01` §5.D).

---

## What Changed in v2.0.5 (Educational-Framework & Navigation Review)

| Area | Change | Where |
| :--- | :--- | :--- |
| Sequencing | Hack Cards + 20-stage dependency map replace "first taught in lesson X" as the only delivery path | `03` §1A, `05` §4, `06` §1–2 |
| Sequencing | H4/T4, H6/T5 guard rails move to first use; braces (H10b) to `U1.S1`; H14 split (`U8.S4`/`U8.S5`); H15 first at `U2.S5` | `02` §3, `03`, `04` |
| Gating | Core/stretch tiers; core-only gate math; `U9.S4` skill gate; early-access skills; DIAG opens units by area, only from the harder half | `01` §6, `03` §1A/§4 |
| Planning | `targetScore`, advisory gates, student-visible cuts, replan diff, error-type feedback, checkpoints | `01` §8, `06` §1 |
| Diagnostic | 28-item two-stage adaptive DIAG | `03` §4 |
| Practice | Desktop Desmos Sprint (`surface: "sprint"`) | `01` §1, `02` §2, `06` §2 |
| Exam | Accommodation multipliers; Bluebook UI fidelity; phone-mock warning | `01` §5 |
| UX | Daily time budget; Student Home lane map; contextual hack chip; Desmos verification gate | `01` §9–10, `04` |
| Content | `REF.FUNC_NOTATION` and `U1.S3` function-notation primer | `03` §3, `05` §4 |
| Corrections | "47 seeded forms" corrected to **45**; braces/H15/H14 ordering inconsistencies fixed | `03` §4, `06` |

## Platform Dependencies Introduced by v2.0.5 (now specified in Platform Core v2.0.4 §4.J–P)

1. Skill-level metadata in `@vdm/contracts`: `tier: "core" | "stretch"`, `earlyAccess.prereqUnits[]`, `skillGate.requiresUnits[]`, `teachesHacks[]`, `requiresHacks[]`; gate % computed on core base items only.
2. Hack-seen state (`sat.hack.<stage>` concept entries) plus an on-demand "insert card before lesson" hook in Study Desk and the plan builder.
3. New surface value `"sprint"` (desktop/tablet, Desmos allowed, Tips & Tricks hidden).
4. `accommodations.timeMultipliers` applied by the exam state machine and Pacing Radar.
5. Exam UI fidelity: question navigator, Mark for Review, review screen, optional hide-timer.
6. Two-stage adaptive `diagnostic` assessment type; `unlocksUnits: true` with `diagnostic.placement` (`requiresSection: "S2H"`).
7. `targetScore`, `unitGating.advisoryBelowWeeks`, plan diff and student-visible cut list.
8. Self-reported official score entry as a `readinessSource`.

Spec-precedence note: these are specified in `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` §4.J–P (platform v2.0.4, accepted in `docs/v2/v2-handoff.md` decision 9) as additive, opt-in features. Platform names: Hack Cards are `prereqCards` (`teachesCards[]`/`requiresCards[]`).
