# ACT Math Skills Architecture & Product Requirements Document (`01-act-math-architecture-prd.md`)

**Platform:** Vebert Does Math (`math-courses` repository)  
**Cartridge:** `courses/act-math/` (Mounted on Platform Core `/core/` v1.3.1)  
**Scope:** Enhanced ACT Math (11 Units · 62 Canonical Sub-Skills · 18 Guided Micro-Labs · 16 Assessments)  
**Target Pacing:** 10 Weeks (50 Study Days · 5 days/week · ~40 min/day · 35-min gentle stopping nudge)  
**Dependencies:** `00-platform-core-spec.md` (v1.3.1), `01-platform-sync-and-deployment-v3.md` (v4.2), `02-platform-ui-ux-and-build-handoff.md` (v1.3.1), `03-platform-data-contracts-and-schemas.md` (v1.3.1)

---

## 1. Enhanced ACT Math Exam Blueprint (2025–2026+)
- **Format:** 45 standalone questions in 50 minutes (~67s/Q), 41 scored + 4 unmarked unscored field-test items.
- **Choices:** 4 answer choices per item (A–D / F–J).
- **Calculator:** Built-in ACT Testing Desmos on online tests (Degrees default) + approved non-CAS handhelds.
- **Reference Sheet:** None provided on exam day (rare formulas occasionally appear in a trailing `(Note: ...)` inside the stem).
- **Content Weighting:** ~80% Preparing for Higher Math (PHM-N, PHM-A, PHM-F, PHM-G, PHM-S), ~20% Integrating Essential Skills (IES), with >=20% cross-coded Modeling (MDL).

---

## 2. Repository Integration & Hosting Safety
- All links, imports, and service-worker precache entries strictly use relative paths (`./` and `../../core/`) so the cartridge runs identically on GitHub Pages (`/math-courses/courses/act-math/`) or a custom domain root.
- `courses/act-math/service-worker.js` registers at `{ scope: "./" }`, sets `CACHE_NAME = "vdm-act-math-v4"`, calls `self.skipWaiting()` + `clients.claim()`, strips `response.redirected` via `cleanResponse()` (iOS Safari safe on Cloudflare Workers Static Assets), uses network-first for navigations & mutable JS/CSS and cache-first for immutable KaTeX/vendor assets, and bypasses cache for `/api/*` and all cross-origin hosts (`url.origin !== self.location.origin`, covering `www.desmos.com`).
- Runs offline-first in Light Mode (`defaultTheme: "light"`) and integrates with Cloudflare Worker/D1 account auth, revision sync, and role-based Tutor/Admin mentoring (`students.html` / `admin.html`) via `/core/platform-sync.js`.

---

## 3. Cartridge File Architecture (`courses/act-math/`)

| File | Responsibility |
| :--- | :--- |
| `index.html` | Thin desktop shell loading `../../core/styles.css`, KaTeX + mhchem, `../../core/*`, and local cartridge scripts. |
| `drill.html` | Thin mobile PWA shell (360px–480px portrait `100dvh`, strictly zero calculator drawers) loading shared drill runtime + local cartridge. |
| `course-config.js` | Declarative `window.CourseConfig` (`id: "act-math"`, `subject: "test-prep"`, `syncPrefix: "ACTM"`, `defaultAngleMode: "deg"`, `desmosUrl: "https://www.desmos.com/testing/digital-act/graphing"`, `defaultTools: ["graphing-calc"]`, `allowToolsInPractice: true`, `features.diagnostic` placement, `features.testFormatToggle: true` Desmos/Paper toggle, accelerated 10-week `features.spiral`, 11 units, 62 canonical `skillOrder` IDs, per-skill mobile modes/keypads, 16 assessments with `scoreScale`, 5 readiness domains, placement rubric). |
| `engine.js` | Deterministic Mulberry32 PRNG (zero `Math.random()`), `maxAttempts = 100`, exact `MathTypes`, 62 surface-aware generators (desktop / mobile [strictly No-Calculator] / print), `generateTwin()`, `grade()` with `needs_format` nudges and `[2, 3, -2, 4, 5]` counterexamples, `checkIntermediateStep()`, 16 seed-locked assessments (+ Unit 2+ Spiral Tail), and 5 prerequisite refreshers. |
| `widgets-course.js` | 18 Guided Micro-Labs (`U0.M1`–`U10.M2`) mounted via `Widgets.createMicroLabShell()` + 6 custom CSS-tokenized SVG visual renderers (`angle-diagram`, `triangle-trig`, `circle-arc`, `solid-3d`, `matrix-grid`, `stats-plot`). |
| `lessons-data.js` | Master lesson registry + 30-tag `WATCHOUT_LABELS` dictionary powering the Pre-Test Watch-Out Card and Mentor 15-Min Agenda. |
| `lessons-u0-u3.js` | Full 7-part self-study lessons for Units 0–3 (22 skills: `U0.S1`–`U3.S6`). |
| `lessons-u4-u6.js` | Full 7-part self-study lessons for Units 4–6 (18 skills: `U4.S1`–`U6.S6`). |
| `lessons-u7-u10.js` | Full 7-part self-study lessons for Units 7–10 (22 skills: `U7.S1`–`U10.S8`). |
| `manifest-desktop.json` / `manifest-drill.json` | Independent PWA manifests (`start_url: "./index.html"` / `"./drill.html"`, `scope: "./"`). |
| `service-worker.js` | Course-scoped offline cache (`vdm-act-math-v4`) + `assets/icon-192.png` & `icon-512.png`. |

### Universal 5-Layer Spiraling (Accelerated 10-Week Config)
`CourseConfig.features.spiral` configures `/core/` v1.2.3's 5-Layer Spiraling Engine for an intensive 10-week prep timeline:
- `intervalsDays: [1, 2, 5, 7]` (compressed retention intervals vs. the 30-week `[1, 3, 7, 14]` default).
- `includeUnit0InSpiral: true` so Unit 0 pacing, back-solving, Beast formula recall, and T-G-U-M word-problem decoding stay active throughout Units 1–10.
- `blindBadge: true` ("Mixed Review" until submission or Hint 1), `practiceInterleaveEvery: 4`, `unitTestSpiralCount: 3` (appended to `U2`–`U10` checks), `printSheetSpiralRatio: 0.25`, and `mobileSpiralRatio: 0.70`.

### Explicit Word Problem Breakdown (`U0.S5`–`U0.S6` + `word-scaffold`)
- `U0.S5` teaches the **4-Step T-G-U-M Protocol** (**T**arget First -> **G**ivens & Noise Stripping -> **U**nit & Boundary Audit -> **M**odel, Solve & Sanity-Check) backed by the `U0.M2` Word Problem Dissector Micro-Lab and 6 recurring ACT story archetypes.
- `U0.S6` drills explicit English-to-Math phrase translation (reversing *"less than"*, boundary inequalities *"at least / at most"*, dropped-parentheses phrasing, part-to-whole ratios, and average-to-sum conversions).
- All 14 modeling skills (`hasWordScaffold: true`) mount the upgraded 4-step `word-scaffold` accordion on desktop with an explicit distractor/unit-trap tag in Step 1 and a magnitude/boundary sanity check in Step 4.

---

## 4. Assessment Suite, Readiness Domains & Sync Budget

### Assessment Suite (`CourseConfig.assessments` — 16 Assessments)
- **Placement Diagnostic (`DIAG`):** 20 items, 25 min, Form A (open); pre-seeds Leitner boxes (`seedsMastery: true`).
- **11 Unit Checks (`U0`–`U10`):** `U0` has 18 items (untimed, 3 per skill across `U0.S1`–`U0.S6`); `U1`–`U7` & `U9` have 15 items (17 min); `U8` has 12 items (14 min); `U10` has 16 items (16 min); Forms A/B/C (`U0`, `U10` Forms A/B; `openForms: ["A"]`). Units 2–10 automatically append the 3-item deterministic Spiral Tail (`unitTestSpiralCount: 3`).
- **2 Cumulative Sprints (`CI1`, `CI2`):** 20 items, 22 min each after Units 4 and 7; Forms A/B (`openForms: ["A"]`).
- **2 Full Enhanced ACT Math Mocks (`MOCK1`, `FINAL`):** 45 items, 50 min, 4 choices per item, `scoreScale: { min: 1, max: 36, scoredCount: 41 }`. `MOCK1` Form A is open; `FINAL` Forms A/B are Mentor-PIN gated when PIN lock is enabled.

### Readiness Domains (45-Item FINAL Breakdown)

| Domain | Label | Units | Final Items | % of Final | Core? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **N** | Number, Quantity & Essential Skills | U1, U2 | 12 | 26.7% | Yes |
| **A** | Algebra & Quadratics | U3, U4 | 10 | 22.2% | Yes |
| **F** | Functions & Logarithms | U5 | 8 | 17.8% | Yes |
| **G** | Geometry & Trigonometry | U6, U7, U8 | 9 | 20.0% | Yes |
| **S** | Statistics & Probability | U9 | 6 | 13.3% | No |

### Sync Code Budget
- Prefix: `ACTM`, Version: `1` (`ACTM-1-<CrockfordB32>`).
- 62 skills = 7-byte header + 31-byte payload (4 bits/skill) + 2-byte salted CRC-16 = **40 bytes** (64 Crockford Base32 chars), maintaining a crisp, fast-scanning offline QR footprint.
