# Platform UI/UX Polish, Core Modules & Antigravity Build Handoff (`02-platform-ui-ux-and-build-handoff.md`)

**Version:** 1.3.2 *(Cloudflare Worker/D1 Auth & Sync Edition — Adds Native `multi_select` Interactive & Monochrome Print Support, Structured Lesson Objects, `*italic*` Rich-Text & LaTeX-Aware Currency Guard, `SiteConfig.coreAssetVersion` Parity, and `test-core.js --all` alongside Universal 5-Layer Spiraling, Explicit 5-Step Word-Problem Deconstruction, Persistent Tall-Narrow Right-Docked Desmos `<iframe>` Drawer + Practice-Only `Tips & Tricks` Tab + Expand Toggle, Reference Sheet Drawer, Desmos/Paper Format Toggle, Scaled Score Band Estimation, Consecutive Problem Deduplication, B9–B13, Unit Guided Notes, Part A/B Section Gating, Printable & Typed FRQ Packets, and Mobile No-Calculator Rule)*
**Platform:** Vebert Does Math — Learning (`math-courses` repository at `https://learning.vebertdoesmath.com`)
**Scope:** Shared `/core/` Visual Design System (`styles.css`), `widgets-core.js`, `study-desk.js`, `drill-app.js`, `print-engine.js`, `test-core.js`, Cloudflare Worker (`server/worker.js`) + D1 Migration (`migrations/0019_learning_platform.sql`), Local Vendor Assets, and Phase 1 Antigravity Kickoff Prompt
**Depends On:** `00-platform-core-spec.md` (v1.3.2), `01-platform-sync-and-deployment-v3.md` (v4.2), `03-platform-data-contracts-and-schemas.md` (v1.3.2)

---

## 1. Locked Visual Design System (`core/styles.css`)

First launch always renders in **Light Mode** (`data-theme="light"`). Dark mode activates strictly via explicit sun/moon toggle saved in `vdm_global_v1.theme` and applied synchronously in `<head>` to prevent FOUC.

```css
:root,
[data-theme="light"] {
  --bg-canvas: #fafaf9;
  --bg-card: #ffffff;
  --bg-subtle: #f5f5f4;
  --border-subtle: #e7e5e4;
  --text-primary: #1c1917;
  --text-muted: #57534e;
  --accent-teal: #0f766e;
  --tint-teal: #ccfbf1;
  --accent-crimson: #be123c;
  --tint-crimson: #ffe4e6;
  --accent-indigo: #4338ca;
  --tint-indigo: #e0e7ff;
  --accent-amber: #b45309;
  --tint-amber: #fef3c7;
  --accent-slate: #475569;
  --tint-slate: #e2e8f0;
  --svg-axis: #1c1917;
  --svg-grid: #d6d3d1;
  --svg-curve-primary: #0f766e;
  --svg-curve-secondary: #4338ca;
  --svg-error: #be123c;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --radius-card: 12px;
  --radius-btn: 8px;
}

[data-theme="dark"] {
  --bg-canvas: #141413;
  --bg-card: #1e1e1c;
  --bg-subtle: #292826;
  --border-subtle: #3a3835;
  --text-primary: #f5f5f4;
  --text-muted: #a8a29e;
  --accent-teal: #2dd4bf;
  --tint-teal: #134e4a;
  --accent-crimson: #fb7185;
  --tint-crimson: #4c0519;
  --accent-indigo: #818cf8;
  --tint-indigo: #1e1b4b;
  --accent-amber: #fbbf24;
  --tint-amber: #451a03;
  --accent-slate: #94a3b8;
  --tint-slate: #1e293b;
  --svg-axis: #e7e5e4;
  --svg-grid: #44403c;
  --svg-curve-primary: #2dd4bf;
  --svg-curve-secondary: #818cf8;
  --svg-error: #fb7185;
}

@media print {
  :root, [data-theme="dark"], [data-theme="light"] {
    --bg-canvas: #ffffff !important;
    --bg-card: #ffffff !important;
    --bg-subtle: #ffffff !important;
    --text-primary: #000000 !important;
    --text-muted: #222222 !important;
    --border-subtle: #666666 !important;
    --svg-axis: #000000 !important;
    --svg-grid: #444444 !important;
    --svg-curve-primary: #000000 !important;
    --svg-curve-secondary: #333333 !important;
  }
  .no-print { display: none !important; }
  .print-item { break-inside: avoid; page-break-inside: avoid; }
  .print-page-break { break-after: page; page-break-after: always; }
  img.static-diagram { filter: grayscale(100%) contrast(115%); }
}
```

---

## 2. Core UI Contracts (`widgets-core.js`, `study-desk.js`, `drill-app.js`, `print-engine.js`)

*(All exact JSON schemas for widgets, `ProblemObject`, upgraded 5-step `wordScaffold`, `desmosGuides[]`, `SpiralConfig`, `AssessmentSection`, `FRQPacket`, `svgData`, and `LessonsData` are locked in `03-platform-data-contracts-and-schemas.md` v1.3.)*

### A. `core/widgets-core.js`
- **Public API:** `window.Widgets = { register(id, factoryFn), mount(id, el, options), registerVisual(type, drawFn), renderVisual(visualData, el), createMicroLabShell(config), renderRichText(targetEl, text), renderChoiceContent(targetEl, choice) }`.
- **XSS-Safe `renderRichText()` & CSP-Safe `evalSafeExpr()`:** Supports `**bold**`, `` `code` ``, `$$display$$`, `$inline$`, `\$` currency unescaping, and `looksLikeCurrencySpan()` (prevents `$12 ... $35` prose from being misparsed as LaTeX) with all prose inserted via `document.createTextNode()`. Interactive widgets and step checkers evaluate math expressions through a recursive-descent `evalSafeExpr()` parser (zero `eval()` or `new Function()`).
- **5-Part Guided Micro-Lab Shell (`<section class="widget-shell micro-lab">`):** Header Bar (title, skill pill, Pin, Undo, Reset), Goal + Mission Box (`.lab-mission-box` with progress dots and `[data-next-action="true"]`), CSS-tokenized SVG Visual Stage (`viewBox="0 0 680 320"`, click-first keyboard controls), Live Takeaway Strip (`aria-live="polite"`, KaTeX or rich HTML), and Footer Bar (*"Next Example ->"* + collapsed *"Try Your Own Numbers"*).
- **5 Reusable Lesson Components:**
  1. `worked-example` (Predict-Before-Reveal)
  2. `error-debugger` (3-step Click Line -> Pick Why -> Prove with a Number)
  3. **`word-scaffold` (Explicit 5-Step Word-Problem Deconstruction Accordion):**
     - Renders up to 5 progressive clickable steps (skipping optional steps automatically if omitted by legacy cartridges):
       - **Step 1 — Strip & Target First:** Displays `targetPrompt`, reveals exact `targetQuantity` + `targetUnits`, and crosses out/dims optional `noisePhrases[]`.
       - **Step 2 — Tag Roles & Units:** Displays each `cluePhrases[]` chip color-coded by role (*Start*, *Rate*, *Multiplier*, *Constraint*, *Unit Trap*) alongside its optional `mathPiece`.
       - **Step 3 — Define Variable & Concrete Anchor:** Interactive `varPrompt` + `varOptions` quiz, followed by optional `concreteCheck` (*"Test $x = 2$ in plain arithmetic first"*).
       - **Step 4 — Clause-by-Clause Translation:** Reveals optional `translationSteps[]` pairs (English clause -> Math KaTeX) leading into the assembled `modelLatex`.
       - **Step 5 — Target & Unit Sanity Gate:** Reveals `sanityQuestion` / `sanityAnswer` and optional `unitTrapCheck`.
  4. `inline-check` (2–3 live reps with 3-tier hints, consecutive prompt deduplication & twin replacement)
  5. `contrast-card` (side-by-side structural contrast)
- **Shared Visual Primitives (`renderVisual`):** `number-line`, `coord-plane`, `table`, and `image`, plus custom cartridge renderers via `Widgets.registerVisual(type, drawFn)`.

### B. `core/study-desk.js` — Desktop Study Desk, Practice Auth Header, Desmos Tips, Spiraling & Role-Based Mentor View
- **Practice-Aligned Auth & Workspace Header:**
  - On boot, calls `Sync.initSession()` (`GET /api/auth/me`). When `SiteConfig.authMode === "required"` and unauthenticated, shows a clean centered Sign-In card (*"Sign in with your Vebert Does Math account"*, email/username + password -> `POST /api/auth/login`). If `authMode === "optional_guest"`, also shows a subtle *"Continue in Local Preview"* button that never writes to D1.
  - Top-bar Account Menu mirrors `practice.vebertdoesmath.com`: Display Name, Role badge (`Tutor` / `Admin` when applicable), **Practice Site ↗** link (`SiteConfig.practiceSiteUrl`), Theme toggle, **Sync Now** status pill, `.json` Local Backup export/import, and **Sign Out** (`POST /api/auth/logout`).
- **Declarative Tool Resolver & Floating Calculator Drawers (`#calc`):**
  - Resolves `problem.allowedTools` -> `skill.allowedTools` -> `section.allowedTools` -> `assessment.allowedTools` -> `CourseConfig.features.defaultTools` (respecting `allowToolsInPractice` on Practice).
  - **Offline `scientific-calc` Drawer:** `defaultAngleMode: "deg" | "rad"`, `sin/cos/tan` + `2nd/inv`, `log/ln/e^x/10^x/n!/pi`, `y^x`, `sqrt`, `( )`, `+/-`, plus optional `"stats-dist"` tab via `Engine.evalDist()`. Note: `"scientific-calc"` always opens this built-in offline scientific calculator directly; `CourseConfig.desmosUrl` is used only by `"graphing-calc"`.
  - **Lazy-Loaded Persistent Resizable Desmos `<iframe>` (`graphing-calc`) Drawer:** Floating `<aside id="calc" role="dialog">` with tall narrow right-docked default layout, `#calc-resize` handle, **Expand / Compact** (`.calc-expanded`) toggle, persistent `.calc-pane` / `.calc-pane-desmos` containers (so switching tabs never destroys the live Desmos `<iframe>`), lazy `#desmos-frame` (`CourseConfig.desmosUrl` or `https://www.desmos.com/calculator` fallback, zero API key), **Reset Graph**, amber **Radians** pill when `defaultAngleMode === "rad"`, *"Open in a new tab"*, automatic offline scientific fallback tab, and:
    - **Practice-Only `Tips & Tricks` Tab:** When `Array.isArray(CourseConfig.desmosGuides)` and non-empty, renders a toggleable **Tips & Tricks** tab inside `#calc` during **Lessons** and **Practice** (searchable/filterable by category, showing Trigger -> Exact Desmos Syntax -> Verification Check -> Trap). Strictly **removed/hidden** during Assessments and Mock Exams.
  - **Reference Sheet Drawer (`features.referenceSheetId`):** When configured (e.g., `REF.SAT_REF_SHEET`), mounts a non-penalizing **Reference Sheet** drawer (`openReferenceSheetDrawer()`) powered by `Engine.getRefresher(referenceSheetId)`.
  - **Desmos / Paper Format Toggle (`features.testFormatToggle`):** When enabled (e.g., on ACT Math), surfaces a **Desmos | Paper** toggle (`meta.testFormat`) that filters Desmos-only skills when studying for paper testing.
- **Universal Spiraling on Desktop Study Desk:**
  - **Step 1 — Structured 5-Min Daily Warm-Up:** 5 deterministic items via `Spiral.buildWarmUpQueue()` (Q1 mastered opener, Q2–Q3 overdue prior-unit skills, Q4 recent, Q5 strategy/prereq; early-course Unit 0/1 backfill), badged generically as **Mixed Review** (`blindBadge: true`) until submit or Hint 1.
  - **Step 3 — Interleaved Blind Spiral Checks in Practice + Mixed Spiral Mode:** Every 4th Mastery Rep (once >= 2 prior skills exist) injects 1 due prior-unit item badged generically as **Mixed Review** with **Fair Streak Protection** (missing lowers only that prior skill's `leitnerBox` without breaking today's active streak). Includes a 1-click **"Mixed Spiral Review (10 Qs)"** standalone mode.
  - **Step 4 — Plain Phone Drill QR:** Generates offline QR SVG encoding `https://learning.vebertdoesmath.com/courses/<slug>/drill.html` (zero secrets/tokens in URL).
- **Practice Self-Rescue & Explicit Word-Problem Breakdown:**
  - Whenever `problem.wordScaffold` is non-null during Practice, mounts a calm **"Break Down This Word Problem"** toggle button above the answer input opening the 5-step `word-scaffold` accordion (non-penalizing, strictly hidden on Assessments).
  - Dynamic N-choice + `.choice-eliminated` strikethrough (and aligned Quick Check choice buttons), consecutive problem deduplication (`nextDistinctProblem` tracking recent `promptText||promptLatex` signatures), Live KaTeX Preview (`mhchem`), Shared Stimulus card, 3-Tier Hints + fresh-number twin, **Check (Guessing)** (`Shift+Enter`), Counterexample feedback, `needs_format` nudges, Live Step Scratchpad (disabled on assessments), Pin + 1-line note, 3-miss Refresher, 35-min Stopping Nudge.
- **Assessments, Unit 2+ Spiral Tail, Section Calculator Gating, Scaled Scores, FRQs & Role-Based Mentor View:**
  - B9 Watch-Outs Card; automatic **3-item Unit 2+ Spiral Tail** (`Spiral.buildUnitSpiralTail()`, calculator-gating safe); Form A Mark & Skip + `sections[]` calculator gating (`lockOnAdvance: true`); **Scaled Score Band Estimation** (`estimateScaledScore(score, total, scoreScale)` for 1–36 ACT / 200–800 SAT bands); optional Printable FRQ Booklets & Typed FRQ Rehearsal drawer; B10 Call Pen (`?review=`).
  - **Role-Based Mentor View (`role IN ('tutor', 'admin')` only — hidden for students):** Pulls live Student Roster (`GET /api/staff/learning/roster`) and individual student snapshots (`GET /api/staff/learning/student/:accountId?course=<slug>`) to render B11 15-Min Agenda + **"Due for a Tune-Up"** retention radar, B13 Portfolio Sheet & proctored score entry (`POST /api/staff/learning/portfolio`), Forms B/C & Answer Key unlocks, and Monday Morning Note composer (`POST /api/staff/learning/notes`).
  - **Monday Morning Note Banner:** Rendered above Today's Session strictly via `element.textContent` with **Got it** dismiss (`POST /api/learning/notes/:id/dismiss`).

### C. `core/drill-app.js` — Mobile Fluency PWA (Strictly No-Calculator + 70/30 Spiral + Word Breakdown)
- Practice-aligned Sign-In card when unauthenticated (stays signed in via `HttpOnly` cookie once logged in on phone); **zero calculator drawers** (Mobile No-Calculator Rule).
- **70/30 Cumulative Leitner Queue & Sprints:** Defaults to 70% due prior / 30% current once Unit 2+ starts; 60s sprint toggles **Current Unit | Cumulative Spiral** (+ "Hide Timer"); blind **Mixed Review** pills reveal source skill after answering.
- **Non-Sprint Collapsible "Break It Down" Word Helper:** When `problem.wordScaffold` is present during normal Leitner drills (hidden during 60s sprints), renders a compact collapsed `<details class="mobile-word-breakdown">` summary showing Target Quantity, Tagged Clues, and Concrete Anchor so phone learners can practice word-problem deconstruction without horizontal scroll.
- 4x4 `"math"` keypad + 4-button `keypadRow` with smart `"()"`, collapsible `<details>` stimulus, Live KaTeX preview, dynamic N-choice + strikethrough, Pin + quick-tap chips, offline `vdm_queue_*` flush-before-pull to D1 on reconnect.

### D. `core/print-engine.js` & `core/test-core.js`
- **`print-engine.js`:** Pure `#000000` on `#ffffff`, neutral Name/Date/Score headers, Forms A/B/C with automatic Unit 2+ 3-item **"Spiral Review (Prior Units)"** tail + Part A/B section headers & page breaks, Answer Keys (role-gated for tutors/admins), shared-stimulus grouping, native `multi_select` rendering (`"Select all that apply:"` cue + monochrome `#000000` on `#ffffff` `☐` checkbox grid with `break-inside: avoid` + full multi-answer key fallback when `answer.latex` is omitted), structured `lesson.keyRule`/`steps`/`traps` support in Unit Guided Notes Packets (1 page/skill + 2-problem Spiral Warm-Up on Unit 2+ Page 1), 20-problem sheets with checked-by-default 25% Spiral toggle, AP FRQ Booklets + Rubrics + Reference Pages, Wall Roadmap, Call Sheet, Portfolio Sheet.
- **`test-core.js` (8 Assertions, single-cartridge & `--all` mode):** (1) Registry Parity & Canonical Schema (`features.spiral`, optional `desmosGuides[]`, `FRQPacket`), (2) 100-seed Fuzzing + Unit 2+ Spiral-Tail validation + Determinism + Twin Uniqueness, (3) Template-Aware Anti-Stubbing Lesson Audit + KaTeX/mhchem parse check, (4) Account-Scoped Storage, Monotonic Revision Merge & `window.Spiral` Integrity, (5) Copy Hygiene Scan, (6) Mobile Keypad Reachability, Hygiene & Mobile No-Calculator Rule, (7) Adversarial Choice Uniqueness, A–D Entropy `<= 60%`, Garbage Grading & Visual Schema (`number-line` `intervals`), (8) CSP Safety (Zero `eval`/`Function`), Grader/Step Contracts, `contrastCard`/`errorDebugger` & Structured Lesson Schema Integrity, `scoreScale.anchors` Max Parity, `multi_select` Uniqueness/Grading/Print Checks, `looksLikeCurrencySpan()` Regression Checks & `SiteConfig.coreAssetVersion` HTML/SW Parity.

---

## 3. Local Zero-CDN Vendor Assets Checklist

1. **`core/assets/katex/`**: Official KaTeX (`katex.min.js`, `katex.min.css`, `contrib/mhchem.min.js`, `fonts/*.woff2`).
2. **`core/vendor/qr-svg.min.js`**: Zero-dependency MIT/public-domain QR SVG encoder (`window.QrSvg.toSvg(text, { margin: 2 })`, ~10–15 KB).

---

## 4. Copy-Paste Antigravity Kickoff Prompt — Phase 1 (`/core/`, Cloudflare Worker & Root Hub)

**Recommended Antigravity Settings:** Planning Mode ON, Request Review ON (Turbo OFF), Browser Integration ON (for Light/Dark, 390x844 mobile `drill.html`, and Print Preview checks).

```text
/plan We are building the shared multi-subject Platform Core (v1.3.0) for the `math-courses` GitHub repository, hosted on Cloudflare Workers with Static Assets at `https://learning.vebertdoesmath.com` and bound to our existing `vebert-practice-auth` D1 database ("Vebert Does Math").

READ ALL 4 SPECS IN `docs/` FIRST:
- `docs/00-platform-core-spec.md` (v1.3.0 — canonical SiteConfig & CourseConfig schemas, Universal 5-Layer Spiraling Engine, Explicit 5-Step Word-Problem Deconstruction, Desmos Tips & Tricks drawer hook, Mobile No-Calculator Rule)
- `docs/01-platform-cloudflare-auth-and-sync.md` (v4.0 — Cloudflare Worker `server/worker.js`, shared `vebert-practice-auth` D1 accounts & `HttpOnly` session cookies, additive migration `0019_learning_platform.sql`, account-scoped `localStorage`, optimistic revision-based cloud sync, 5 `Sync.enqueue()` triggers, role-based `/api/staff/*` endpoints, offline PWA Service Worker)
- `docs/02-platform-ui-ux-and-build-handoff.md` (v1.3.0 — design tokens, Study Desk + Practice-aligned Auth Header + Spiraling + 5-Step Word Deconstructor + Desmos iframe & practice-only Tips & Tricks tab, Part A/B section gating, FRQ booklets & typed FRQ rehearsal, Drill App 70/30 cumulative queue + collapsible Word Breakdown, Role-Based Mentor View + Tune-Up Radar, Print Engine + Spiral Tail, test-core.js)
- `docs/03-platform-data-contracts-and-schemas.md` (v1.3 — exact JSON contracts for ProblemObject, upgraded 5-Step wordScaffold, desmosGuides[], SpiralConfig & Spiral scheduler, AssessmentSection, FRQPacket, svgData, LessonsData, all 5 reusable widgets, renderRichText(), PRNG)

BUILD DELIVERABLES (Phase 1 — Platform Core, Worker & D1 Migration Only):
1. Cloudflare Worker & D1 layer:
   - `wrangler.toml` (template with `DB` binding placeholder for `vebert-practice-auth`, `ASSETS` static directory binding, compatibility date — zero hardcoded database IDs or secrets).
   - `migrations/0019_learning_platform.sql` (strictly additive tables: `learning_course_state`, `learning_events`, `learning_mentor_notes` + indexes; never alters existing Practice Site tables).
   - `server/worker.js` (verifies existing `vebert-practice-auth` accounts & `HttpOnly` signed session cookies using `SESSION_SIGNING_KEY`; implements `/api/auth/me`, `/api/auth/login`, `/api/auth/logout`, `/api/learning/state` GET/PUT with optimistic revision check & 409 conflict payload, `/api/learning/events` idempotent batch POST, `/api/learning/notes/:id/dismiss`, and role-gated `tutor`/`admin` `/api/staff/learning/*` endpoints returning `403` for students; falls through to `env.ASSETS.fetch(request)` for static files).
2. Root hub: `index.html` and `site-config.js` (canonical `SiteConfig` with `practiceSiteUrl`, `authMode: "required"`, listing Algebra 1 as Cartridge #1).
3. Shared core modules in `core/`:
   - `core/styles.css` (Light default + Dark tokens, SVG tokens, `@media print`, mobile `100dvh` keypad, floating resizable `#calc` drawer + `Tips & Tricks` tab, `Mixed Review` blind spiral pill, 5-step word-deconstructor role badges, Call Pen canvas, portfolio & FRQ print layouts).
   - `core/platform-sync.js` (D1 session auth client; account-scoped `vdm_*_acct_<accountId>_v1` storage with clean sign-out isolation; optimistic revision-based cloud sync with monotonic 409 conflict merge; `vdm_queue_*` offline retry queue flushing before pull on reconnect; `window.Spiral` scheduler [`selectDueSkills()`, `buildWarmUpQueue()`, `buildUnitSpiralTail()`, `getTuneUpSkills()`]; `?review=` handler; 5 explicit `Sync.enqueue()` triggers; `.json` local backup export/import).
   - `core/widgets-core.js` (XSS-safe `renderRichText()`, 5-part Guided Micro-Lab shell, all 5 reusable components including the backward-compatible **5-Step `word-scaffold` deconstruction accordion**, CSS-tokenized `number-line`, `coord-plane`, `table`, `image`, plus `registerVisual()`).
   - `core/study-desk.js` (Practice-aligned Sign-In card & top-bar Account Menu with **Practice Site ↗** link; Today's Session 4-step path with deterministic 5-Q blind `Mixed Review` Warm-Up & plain `drill.html` Phone QR; 7-part lesson renderer; Practice with every-4th-rep blind Spiral Check + Fair Streak Protection + 1-click "Mixed Spiral Review (10 Qs)", **"Break Down This Word Problem"** toggle, 3-tier hints, Check Guessing, counterexample, `needs_format`, N-choice + strikethrough, offline `scientific-calc` [+ optional `"stats-dist"` via `Engine.evalDist()`] AND lazy-loaded resizable Desmos `<iframe>` `graphing-calc` drawer with practice-only **`Tips & Tricks` tab** [`CourseConfig.desmosGuides[]`, strictly hidden on Assessments], optional step scratchpad, Pin + note, 3-miss refresher, 35-min nudge; B9 Watch-Outs; Form A Mark & Skip + automatic 3-item Unit 2+ Spiral Tail + Part A/B section gating; FRQ Booklets & Typed FRQ Rehearsal; B10 Call Pen; role-gated Mentor View [`tutor`/`admin` only] with Student Roster, B11 Agenda + Tune-Up Radar, B13 Portfolio form, and Monday Note composer; Monday Note banner via `textContent`).
   - `core/drill-app.js` (Mobile PWA — strictly zero calculator drawers: Practice-aligned Sign-In card, 4x4 `math` keypad + 4-button `keypadRow` + smart `"()"`, collapsible `<details>` stimulus & non-sprint **"Break It Down"** word helper, live KaTeX preview, dynamic choice/strategy + strikethrough, 70/30 cumulative Leitner queue with blind `Mixed Review` pills, `Current Unit | Cumulative Spiral` 60s sprint + "Hide Timer", Pin + quick-tap chips, offline D1 queue flush on reconnect).
   - `core/print-engine.js` (Forms A/B/C + automatic Unit 2+ 3-item Spiral Tail + Part A/B headers, role-gated Answer Keys, shared-stimulus grouping, 20-item sheets with 25% Spiral toggle, FRQ Booklets + Rubrics + Reference Pages, Unit Guided Notes Packets [+ 2-Q Spiral Warm-Up on Unit 2+ Page 1], Wall Roadmap, Call Sheet, Portfolio Sheet).
   - `core/test-core.js` (all 6 QA assertions including canonical keys, `features.spiral`, `desmosGuides[]`, Unit 2+ spiral-tail validation, `FRQPacket`, account-scoped revision merge & `window.Spiral` integrity, Mobile No-Calculator Rule, and `keypadRow` reachability/hygiene).
4. Bundle local `core/vendor/qr-svg.min.js` and `core/assets/katex/` (including `mhchem.min.js` and `.woff2` fonts).

STRICT GUARDRAILS:
- Strictly relative paths (`./` and `../../core/`) for all static frontend assets and zero external CDNs (Desmos loads strictly on-demand inside `#desmos-frame` `<iframe>` only when opened on a `"graphing-calc"` item; API calls go to same-origin `/api/*` and are strictly network-only in service workers).
- Zero Google Sheets / `Code.gs` / Base32 Sync Code / local Mentor PIN code anywhere in `/core/` or `/server/`.
- Zero hardcoded learner names, zero hardcoded D1 IDs or secrets, zero classroom jargon, zero subject-specific logic inside `core/`.

Start by presenting a brief file-by-file plan, then scaffold the files and verify `core/platform-sync.js` (`window.Spiral` + monotonic revision merge) and `core/test-core.js` pass a minimal mock-cartridge smoke test in Node.
```
