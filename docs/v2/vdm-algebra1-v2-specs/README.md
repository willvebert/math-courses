# Vebert Does Math — Algebra 1 v2 Cartridge Specifications

**Cartridge:** `courses/algebra1/` (`id: "algebra1"`, `subject: "math"`, `syncPrefix: "A1"`, `version: "2.0.0"`)
**Scope:** 9 Units (`U1`–`U9`) · 52 Sub-Skills (`U1.S1`–`U9.S5`) · 14 Click-First Micro-Labs (`U1.M1`–`U9.M1`) · 14 Watch-Outs · 5 Refresher Drawers · 14 Assessments (`U1`–`U9`, `CI1`–`CI3`, `MIDTERM`, `FINAL`)
**Authority Order:** `docs/v2/v2-handoff.md` > `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.4) > `docs/v2/concept-id-taxonomy.md` > this bundle.

---

## Documents in This Bundle

1. **`01-algebra1-v2-architecture-and-curriculum.md`** — Locked v2 platform decisions, `CourseConfig` vs. `curriculum.ts` split, full 9-unit / 52-skill blueprint (with canonical `conceptId`s, `drillFormat`, `allowedTools`, `hasFadedSteps`, generator constraints, anti-triviality rules), 14 `WATCHOUT_LABELS`, 5 `REF.*` refreshers, `ALG1_REFERENCE_SHEET`, and all 14 assessment blueprints.
2. **`02-algebra1-v2-microlabs-visuals-and-build-handoff.md`** — 14 click-first Preact Micro-Labs (`microlabs/u1.tsx`–`u9.tsx`), declarative `VisualSpec` & Unit 9 `CustomVisual` renderers (`visuals.ts`), strict `LessonSchema` authoring standards (`lessons/u1.ts`–`u9.ts`), required `@vdm/math-kernel` additions, CAS architecture note, and v2 build/test verification gates.

---

## Locked v2 Decisions (Superseding v1 Notebook Specs)

* **Platform & Storage:** Built directly on v2 (Vite + TypeScript + Preact + Zod `@vdm/contracts` + `@vdm/math-kernel` + Vitest + Cloudflare Worker/D1 `0020`). No v1 static `/core/*.js`, `site-config.js`, per-course HTML/SW, or `Code.gs v3`.
* **Linear Unit Gating & Mastery:** Strictly linear `U1` $\to$ `U9` gating (`subject: "math"` forbids `prereqUnits` DAGs), 80% gate pass, 90% 1-attempt Test-Out with 3 cold checks, 2 recovery reps per missed skill, auto `gate_stuck` tutor pin after 2 failed retakes, Two-Stage Mastery (Proficient Today vs. Verified Mastered $\ge 24\text{h}$), and FSRS spiraling.
* **Desmos Policy:** Enabled **only in Study Mode** on **Unit 6 (`U6.S5`)** and **Unit 9 (`U9.S4`–`U9.S5`)** using the College Board testing Desmos URL (`https://www.desmos.com/testing/collegeboard/graphing`) to build early SAT familiarity. Strictly OFF (`allowedTools: []`) everywhere else and on all Drill items (`surface === "drill"`).
* **Assessments:** `MIDTERM` (`type: "checkin"`, 25 items) and `FINAL` (`type: "final"`, 30 items) are both `staffGated: true`. Unit assessments `U2`–`U9` include `spiralTailCount: 3`.
* **No Drag-Plotting / No Brittle Line-by-Line Scratchpad:** Replaced v1 `interactiveGraph` drag-plotting with **click-first Preact Micro-Labs** + declarative SVGs + Print `coord-plane` workspaces, and replaced `checkIntermediateStep()` with v2 **Faded Worked Examples (`fadedSteps`)** across 21 multi-step skills.
* **Unit 8 Boundary:** `U8.S5` (Distance, Midpoint & Radical Modeling) stays in Algebra 1 and will be revisited/extended in Geometry.
* **Math Input & Grading:** MathLive handles interactive free-response input (driven by `answerType`), `@vdm/math-kernel` handles exact types, equivalence probing, and numeric counterexamples, with two small kernel additions (`factored_complete`/`factored_gcf` format nudges and `"PRIME"` sentinel).
* **Written Explanations (approved 2026-12-26, not built yet):** one tutor-scored "Explain it" question after each unit. It never affects passing. See `01`, Section 6 and `written-explanations-addition.md`.
