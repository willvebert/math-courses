### Digital SAT Math Architecture & Product Requirements Document (01-sat-math-architecture-prd.md)
**Platform:** Vebert Does Math (`math-courses` repository)
**Cartridge:** `courses/sat-math/` (Mounted on Platform Core `/core/` v1.2.3)
**Scope:** Digital SAT Math — 10 Units · 56 Canonical Sub-Skills · 20 Guided Micro-Labs · 16 Assessments (41 Seeded Forms + Automatic Unit 2–9 Spiral Tails)
**Target Pacing:** 10–11 Weeks (~54 Study Days · 5 days/week · ~40 min/day · 35-min gentle stopping nudge)
**Dependencies:** `00-platform-core-spec.md` (v1.2.3), `01-platform-sync-and-deployment-v3.md` (v3.1), `02-platform-ui-ux-and-build-handoff.md` (v1.2.3), `03-platform-data-contracts-and-schemas.md` (v1.2), `00b-sat-math-resources-and-scope.md`

---

#### 1. Product Vision & Digital SAT Differentiation
**Vebert Does Math — Digital SAT Math** is a zero-dependency, offline-first static ES6 course cartridge built for independent SAT Math mastery with optional parent/tutor mentoring via Google Sheets v3. It is engineered around five non-negotiable pillars of the **2025/2026 adaptive Bluebook Digital SAT**:
1. **Desmos Tips, Tricks & Hacks as a Core Curriculum Pillar:** Desktop Study Desk unlocks Platform Core v1.2.3's lazy-loaded, resizable **College Board Testing Desmos `<iframe>` drawer** (`https://www.desmos.com/testing/collegeboard/graphing`) on 100% of calculator-active practice and mock exams, backed by an automatic offline DEG scientific fallback. Three dedicated Unit 0 skills (`U0.S4`–`U0.S6`) plus **7 offline Desmos simulator Micro-Labs** explicitly teach all **15 high-ROI Desmos hacks** — from variable swapping, gear-icon tables, and graph-overlap checks to **one-click Auto-Regression**, **tilde direct-solve (`LHS(x1) ~ RHS(x1)`)**, **list-identity constant solving (`x1=[1...10]`)**, **bracket multi-equation regressions (`[L1, L2] ~ [R1, R2]`)**, **multi-choice list testing (`L=[A,B,C,D]`)**, **implicit circles (`midpoint`/`distance`)**, **`repeat(V,F)` frequency stats + `mean([...x1]) ~ M`**, and **triage rules for when to put Desmos down**.
2. **Explicit Word-Problem Deconstruction (`U0.S7` + 16 `hasWordScaffold` Skills):** Teaches the repeatable 4-step **T-U-M-S Protocol** (*Target First → Units & Anchor Inventory → Model & Translation Dictionary → Sanity Check & Plug-In-Points Escape Hatch*) via a dedicated Unit 0 lesson, the **`U0.M4` Word-Problem X-Ray Micro-Lab**, the **`REF.WORD_TRANSLATE`** translation dictionary refresher, and interactive 4-step `wordScaffold` accordions across 16 modeling skills.
3. **Official SAT Question Bank Structure & Language Mirroring:** While keeping 100% original procedurally generated problems (strict copyright firewall), every generator mirrors College Board's authentic syntax, displayed-stimulus formatting, explicit constant declarations (*"where $a$ and $b$ are constants"*), non-`x,y` variables, **strictly ascending numeric MCQ choices** (making Backsolving realistic), parallel 2×2 verbal distractor grids, and *"Note: Figure not drawn to scale."* labels.
4. **Authentic Bluebook Student-Produced Response (SPR) Training (`SATGridVal`):** Mirrors the exact 5-character positive / 6-character negative entry rules verified in `Vebert_Practice_Site_v34.6.13` — accepting exact equivalent fractions and maximal-precision rounded/truncated decimals while catching premature rounding, mixed numbers, and stray symbols (`$`, `%`, `,`) via calm, non-penalizing `needs_format` practice nudges.
5. **Universal 5-Layer Spiraling (`[1, 2, 5, 7]` Cadence) + Mobile No-Calculator Superpower:** Runs on Platform Core v1.2.3's accelerated 10-week spiraling cadence with `includeUnit0InSpiral: true` (keeping Unit 0 SPR, Desmos hacks, and Word-Problem translation skills rotating all course long), blind **Mixed Review** badges on Warm-Ups and interleaved Practice checks, automatic +3 prior-unit spiral tails on Unit 2–9 checks, and a strictly No-Calculator mobile PWA (`drill.html`) that trains mental-math SPR fluency and 4-choice **Desmos-hack & word-translation recognition** on a 360px phone screen.

---

#### 2. Repository Integration & Hosting Safety
* Strictly relative paths (`./` and `../../core/`) everywhere — works identically at GitHub Pages `/math-courses/courses/sat-math/` or a custom domain root.
* `courses/sat-math/service-worker.js` registers at `{ scope: "./" }`, sets `CACHE_NAME = "vdm-sat-math-v1.0.0"`, precaches `../../core/*` plus `./*`, uses `{ ignoreSearch: true }` on navigation matches, and strictly bypasses cache for cross-origin hosts (`url.origin !== self.location.origin`, covering Apps Script and `www.desmos.com`).
* Defaults to locked Light Mode (`defaultTheme: "light"`) and pure local offline storage for public self-study visitors; supports `?sync=` one-click onboarding and Google Sheet v3 mentoring (`Course = "sat-math"`).

---

#### 3. Cartridge File Architecture (`courses/sat-math/`)
| File | Responsibility |
| ------ | ------ |
| `index.html` | Thin desktop shell loading `../../core/styles.css`, local KaTeX + mhchem, `../../core/*`, and local SAT cartridge scripts. |
| `drill.html` | Thin mobile PWA shell (360px–480px portrait `100dvh`, strictly zero calculator drawers) loading shared drill runtime + local cartridge. |
| `course-config.js` | Declarative `window.CourseConfig` (`id: "sat-math"`, `subject: "test-prep"`, `syncPrefix: "SATM"`, `defaultAngleMode: "deg"`, `defaultTools: ["graphing-calc"]`, `allowToolsInPractice: true`, accelerated `features.spiral`, 10 units, 56 canonical `skillOrder` IDs, per-skill mobile modes/keypads, 16 assessments, 4 official Readiness Domains, placement rubric). |
| `engine.js` | Deterministic Mulberry32 PRNG (zero `Math.random()`), `MathTypes` (`SATGridVal`, `Rational`, `Polynomial`, `FactoredPoly`, `OrderedPair`, `SolutionSet`, `Radical`, `CircleEq`), 56 CB-styled surface-aware generators (desktop / mobile [strictly No-Calculator] / print), ascending numeric choice sorter, `generateTwin()`, `grade()` with Bluebook SPR `needs_format` nudges and `[2, 3, -2, 4, 5]` counterexamples, `checkIntermediateStep()`, 16 seed-locked assessments (41 forms), and 7 prerequisite refreshers. |
| `widgets-course.js` | 20 Guided Micro-Labs (`U0.M1`–`U9.M2`, including 7 offline Desmos hack simulators and the Word-Problem X-Ray Workbench) mounted via `Widgets.createMicroLabShell()` + 7 custom CSS-tokenized SVG visual renderers (`sat-desmos-sim`, `sat-angle-tri`, `sat-circle-geo`, `sat-solid-3d`, `sat-stats-plot`, `sat-ineq-region`, `sat-ref-card`). |
| `lessons-data.js` | Master lesson registry + 54-tag `WATCHOUT_LABELS` dictionary powering the B9 Pre-Test Watch-Out Card and B11 Mentor 15-Min Agenda. |
| `lessons-u0-u3.js` | Full 7-part self-study lessons (with embedded Desmos Hacks & CB phrasing) for Units 0–3 (24 skills: `U0.S1`–`U3.S6`). |
| `lessons-u4-u6.js` | Full 7-part self-study lessons for Units 4–6 (18 skills: `U4.S1`–`U6.S5`). |
| `lessons-u7-u9.js` | Full 7-part self-study lessons for Units 7–9 (14 skills: `U7.S1`–`U9.S4`). |
| `manifest-desktop.json` / `manifest-drill.json` | Independent PWA manifests (`start_url: "./index.html"` / `"./drill.html"`, `scope: "./"`). |
| `service-worker.js` | Course-scoped offline cache (`vdm-sat-math-v1.0.0`). |

---

#### 4. Score-Band Metadata, Placement Diagnostic & Dual-Surface Design

##### A. Difficulty & Target-Score Metadata (`satLevel: 1..4`, `satBand: 1..7`)
Every skill in `CourseConfig.skills` carries `satDomain` (`META, ALG, ADV, PSDA, GEO`), `cbSkill` (official College Board skill label), and `satLevel`:
* **Level 1 (Bands 1–2 · Target ≤550):** Foundational linear solving, basic percents/ratios, reading simple graphs, core Desmos entry, basic word translation.
* **Level 2 (Bands 3–4 · Target 560–650):** Standard linear models, systems, factoring/vertex basics, two-way probability, right-triangle geometry, Desmos regressions.
* **Level 3 (Bands 5–6 · Target 660–730):** Constant-$k$ linear/quadratic systems, exponential period rewrites, bracket multi-equation regressions, standard deviation comparisons, coordinate circles.
* **Level 4 (Band 7 · Target 740–800 Hard Module 2):** Multi-constant list-identity regressions (`x1=[1...10]`), quadratic-line tangency discriminants, general-form circles + midpoint/distance, 3D $k^2$/$k^3$ scaling, multi-step synthesis word problems.

##### B. Placement Diagnostic (`DIAG`)
* `features.diagnostic: { enabled: true, mode: "placement", seedsMastery: true }`.
* 20-question baseline diagnostic (30 min; 15 MCQ + 5 SPR) sampling Levels 1–4 across all 4 official domains so stronger students pre-seed Level 1–2 Leitner boxes and focus directly on Desmos power hacks, word-problem traps, and Level 3–4 targets.

##### C. Mobile Fluency & No-Calculator Contract (`drill.html`)
* Core 4×4 `"math"` preset (`0–9, +, -, /, ., ⌫, Clear`) topped by each skill's 4-button `keypadRow` (smart `"()"`, zero core-key duplicates).
* **Strict Mobile No-Calculator Rule:** On `options.surface === "mobile"`, `Engine.generate()` returns `allowedTools: []` across all 56 skills.
  * **26 `keypad` skills:** Emit strictly mental-math solvable integer, reduced-fraction, or terminating-decimal SPR reps.
  * **26 `choice` skills:** Emit 4-choice conceptual, structural, word-problem translation, graph-reading, or **Desmos-hack syntax recognition** reps (with strikethrough elimination).
  * **4 `strategy` skills (`U0.S6`, `U2.S5`, `U4.S7`, `U9.S4`):** Emit WWC Rec. 3 fast-path method selectors (*Bracket Regression vs. List Identity vs. Slider vs. By-Hand Algebra*).

---

#### 5. Assessment Suite, Official Readiness Domains & Sync Budget

##### A. Assessment Suite (`CourseConfig.assessments` — 16 Assessments · 41 Seeded Forms)
* **Placement Diagnostic (`DIAG`):** 20 items (15 MCQ / 5 SPR), 30 min, Form A (`openForms: ["A"]`).
* **10 Unit Assessments (`U0`–`U9`):** 12–16 base items each (~75% MCQ / ~25% SPR), Forms A/B/C (`openForms: ["A"]`). Unit 2–9 checks (`U2`–`U9`) automatically receive **+3 deterministic prior-unit spiral items** via Core v1.2.3 `Spiral.buildUnitSpiralTail()`.
* **2 Cumulative Sprints (`CI1` after U3, `CI2` after U6):** 22 items (1 full SAT Module length, 35 min), Forms A/B (`openForms: ["A"]`).
* **Hard Module 2 Gauntlet (`MOD2H` after U9):** 22 Band 6–7 items (16 MCQ / 6 SPR, 35 min), Forms A/B (`openForms: ["A"]`).
* **2 Full Digital SAT Math Mocks (`MOCK1`, `FINAL`):** 44 items split via `sections[]` into **Module 1 (Items 1–22, 35 min)** and **Module 2 (Items 23–44, 35 min)**, `allowedTools: ["graphing-calc"]` on both modules, `lockOnAdvance: true` simulating Bluebook module lock, exact 35/35/15/15 domain split, 33 MCQ + 11 SPR, `scoreScale: { min: 200, max: 800, scoredCount: 40 }`. `MOCK1` Form A is open; `FINAL` Forms A/B are Mentor-PIN gated when PIN lock is enabled.

##### B. Official 4 Readiness Domains (44-Item FINAL Breakdown — B13 Portfolio Sheet)
| Domain | Official SAT Domain Label | Cartridge Units | Final Items | % of Final | Official Target | Core? |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| **ALG** | Algebra | U1, U2 (+ U0.S4/S7) | 15 | 34.1% | ~35% | Yes |
| **ADV** | Advanced Math | U3, U4, U5 (+ U0.S5/S6) | 15 | 34.1% | ~35% | Yes |
| **PSDA** | Problem-Solving & Data Analysis | U6, U7 | 7 | 15.9% | ~15% | Yes |
| **GEO** | Geometry & Trigonometry | U8, U9 | 7 | 15.9% | ~15% | No |

*`placementRubric`: `nextCourseLabel: "700+ Digital SAT Math Ready"`, `readyOverallPct: 0.86` (38/44 ≈ 700+), `readyCoreDomainPct: 0.80`, `conditionalOverallPct: 0.73` (32/44 ≈ 620–690).*

##### C. Sync Code Budget
* Prefix: `SATM`, Version: `1` (`SATM-1-<CrockfordB32>`).
* 56 skills = 7-byte header + 28-byte payload (4 bits/skill) + 2-byte salted CRC-16 = **37 bytes (60 Crockford Base32 chars)** — matching AP Calculus AB's compact offline QR footprint.

---

#### 6. Platform Core v1.2.3 Alignment & Future Polish
| Capability | Built & Live in `/core/` v1.2.3 Now | Optional Future Core Polish (v1.3+) |
| ------ | ------ | ------ |
| **Bluebook Desmos** | Lazy-loaded resizable `<iframe>` (`desmos.com/testing/collegeboard/graphing`) + offline DEG scientific fallback | None needed — exact exam match |
| **Universal Spiraling** | 5-Layer Spiraling Engine (`[1,2,5,7]` accelerated cadence, `includeUnit0InSpiral: true`, blind Mixed Review pills, +3 U2–U9 spiral tail, 70/30 mobile queue, Tune-Up Radar) | None needed — fully active in v1.2.3 |
| **2-Module Lock** | `sections[]` with `lockOnAdvance: true` confirmation between Module 1 & Module 2 + `elapsedMs` telemetry | Live 35:00 countdown enforcement + dynamic adaptive Module 2 Easier/Harder router |
| **Reference Sheet** | Inline `sat-ref-card` visual in lessons + print cover sheet on `MOCK1` / `FINAL` | Toggleable floating formula-sheet drawer in `study-desk.js` |
| **Scaled Score** | Raw % + 4-Domain Readiness Table + B13 1-Page Portfolio Sheet | 200–800 EAP estimated scale readout from `scoreScale` |
