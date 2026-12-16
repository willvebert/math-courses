# ACT Math v1.2.3 Overrides & Pre-Ship Verification Gate (`03b-act-math-v1.2.3-overrides.md`)

**Cartridge:** `courses/act-math/`  
**Platform Core Target:** v1.3.1

---

## 1. Summary of Merged v1.2.3, ACT Desmos Compliance & Question-Style Guardrails
1. **Platform Core v1.3.1 Contract Alignment:**
   - `site-config.js` carries canonical `syncPrefix: "ACTM"`, `unitCount: 11`, `skillCount: 62`, `estimatedWeeks: 10`, `prereqCourseId: null`.
   - `course-config.js` enables `defaultTools: ["graphing-calc"]`, `allowToolsInPractice: true`, `defaultAngleMode: "deg"`, `desmosUrl: "https://www.desmos.com/testing/digital-act/graphing"`, `features.diagnostic: { enabled: true, mode: "placement", seedsMastery: true }`, `features.testFormatToggle: true` (Desmos vs. Paper mode), hydrated `units[].skills[]` + `unitId` on `U0`–`U10` assessments, `scoreScale` (`min: 1, max: 36, anchors`) on `MOCK1`/`FINAL`, ACT-compliant `desmosGuides[]`, and accelerated 10-week `features.spiral` (`intervalsDays: [1, 2, 5, 7]`, `includeUnit0InSpiral: true`, `unitTestSpiralCount: 3`, `mobileSpiralRatio: 0.70`, `printSheetSpiralRatio: 0.25`, `blindBadge: true`).
   - `service-worker.js` (`vdm-act-math-v4`) calls `self.skipWaiting()` + `clients.claim()`, strips `response.redirected` (iOS Safari safe on Cloudflare Static Assets), uses network-first for navigations & mutable JS/CSS, and bypasses cache for `/api/*` and all cross-origin hosts (`url.origin !== self.location.origin`, covering `www.desmos.com`).
   - `engine.js` sets `choice.latex: null` on verbal/prose choices so `Widgets.renderChoiceContent()` renders wrapped English + inline `$...$` math cleanly on desktop and mobile Phone Drills.
2. **Official SY2026–2027 ACT Testing Desmos Compliance (`02b-act-math-style-and-desmos-compliance.md`):**
   - Desktop `#calc` drawer MUST load the **ACT Testing Desmos configuration** (Degrees default), never College Board's SAT Desmos URL.
   - **Disabled & Strictly Banned in Solutions:** `csc`, `sec`, `cot` + their inverses (`csc⁻¹`, `sec⁻¹`, `cot⁻¹`), all hyperbolic trig + inverses, `mad`, `cov`, `covp`, `tone`, `images`, `folders`, `notes`, and non-accommodated audio cues. Always use `1/sin`, `1/cos`, `1/tan`, and `arcsin(1/k)` workarounds.
   - **Mandatory Mode & Feature Warnings:** Complex Mode forces Radians and does **not** revert to Degrees when turned OFF; `Log Mode` is not auto-enabled on exponential regression; no Matrix Calculator (use row-by-row lists + `~`); swap non-`x,y` letters (`p, t, c, w`) to `x` when graphing.
3. **Authentic Enhanced ACT Question Structure & Voice (`02b-act-math-style-and-desmos-compliance.md`):**
   - **100% standalone 4-choice items** (`stimulus: null`), strictly ascending numeric choices, symmetric verbal/algebraic pairs, and engineered distractors tied to `WATCHOUT_LABELS`.
   - Authentic ACT phrasing (*"in the standard $(x,y)$ coordinate plane"*, *"coordinate units"*, *"Which of the following expressions is equivalent to..."*, *"One of the following ... Which one?"*, bold emphasis on **not** / **must** / unit traps, units in stems rather than bare numeric choices, and official `(Note: ...)` parentheticals for rare formulas/conversions/scale caveats).
   - Explicitly includes verified Enhanced ACT (A1D, J08, R4A) archetypes: setup-only expressions, unitless dimensional analysis, yes/no conceptual verification stems, closure/parity reasoning, normal-curve empirical intervals, scatterplot fit adjustments, repeating decimal cycles, and vector magnitude/direction.
4. **Mobile No-Calculator Rule (`drill.html`):**
   - `Engine.generate()` strictly returns `allowedTools: []` whenever `options.surface === "mobile"` across all 62 skills, including Unit 10 (4-choice/strategy Desmos syntax, command, and restriction/mode-trap drills on mobile).
5. **Explicit Word Problem Breakdown (`U0.S5`, `U0.S6`, `U0.M2`) & Desmos Mastery (`U10.S1`–`U10.S8`, `U10.M1`–`U10.M2`):**
   - Full T-G-U-M 4-step protocol, English-to-Math Translation Matrix, 6 ACT Story Archetypes, `U0.M2` Word Problem Dissector, upgraded `wordScaffold` payloads across 14 modeling skills, and 8 ACT Desmos Tips/Tricks/Hacks skills with *"When Desmos Wins vs. When Paper Wins"* contrast cards.

---

## 2. Pre-Ship Verification Gate (`node core/test-core.js courses/act-math`)
- [ ] **Mandatory Spec Read:** Coding agent reads `02b-act-math-style-and-desmos-compliance.md` alongside `01`, `02`, `02c`, and `03` before authoring `engine.js` or `lessons-*.js`.
- [ ] **Assertion 1 (Registry Parity & Schema):** Exact 62-skill match across `CourseConfig.skillOrder`, `Engine`, and `LessonsData`; all 18 Micro-Labs registered in `widgets-course.js`; valid `features.spiral` block.
- [ ] **Assertion 2 (100-Seed Fuzzing & Spiral Tail):** 100 seeds × 62 skills (desktop + mobile) + all 16 assessments pass with zero `NaN`/`undefined`, deterministic twins, strictly ordered 4-choice distractors, and valid 3-item Spiral Tails on `U2`–`U10`.
- [ ] **Assertion 3 (Anti-Stubbing Lessons, KaTeX & ACT Desmos Audit):** All 62 lessons meet word/example/trap floors, 22 `errorDebugger` skills, 14 `hasWordScaffold` skills, zero KaTeX errors, and zero banned ACT Desmos functions (`sec`/`csc`/`cot`/`mad`/`cov`/`covp`/folders/notes/images) taught as working commands.
- [ ] **Assertion 4 (Sync Codec):** `ACTM-1-*` round-trips cleanly at 62 skills (40 bytes / 64 Crockford Base32 chars) and rejects cross-course prefixes.
- [ ] **Assertion 5 (Copy Hygiene):** Zero banned classroom jargon across config and lessons.
- [ ] **Assertion 6 (Mobile Keypad & No-Calc Rule):** 100% character reachability on all `mobileMode: "keypad"` skills and `allowedTools: []` across all 62 skills on `surface === "mobile"`.
- [ ] **Assertion 7 (Adversarial Choice Uniqueness, Entropy, Garbage Grading & Visual Schema):** Zero duplicate choices per item, garbage inputs never grade `"correct"`, `number-line` uses `intervals` not `rays`, zero duplicate prompts inside assessments, and balanced A–D entropy (`<= 60%`).
- [ ] **Assertion 8 (CSP Safety, Grader/Step Contracts & Widget Schemas):** Zero `eval()`/`Function()` calls in cartridge JS, valid empty-input `grade()` and `checkIntermediateStep()` feedback, valid `contrastCard`/`errorDebugger` schemas, and `scoreScale.anchors` max parity.
