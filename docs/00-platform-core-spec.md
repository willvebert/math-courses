# Platform Core Specification: Vebert Does Math (`00-platform-core-spec.md`)

**Version:** 1.3.2 *(Cloudflare Worker/D1 Auth & Sync Edition — Adds `SiteConfig.coreAssetVersion` SW/HTML Parity, Native `multi_select` Interactive & Print Contract, Structured Lesson Objects, `*italic*` Rich-Text & LaTeX-Aware Currency Guard, and `test-core.js --all` alongside Universal 5-Layer Spiraling, Persistent Resizable Desmos `<iframe>` Drawer, 5-Step Word-Problem Deconstruction, Desmos/Paper Format Toggle, Reference Sheet Drawer, Scaled Score Estimation, FRQ Print Contract, Part A/B Section Gating & Mobile No-Calculator Rule)*
**Brand:** Vebert Does Math
**Tagline:** High school math, built for independent study. *(editable in `site-config.js`)*
**Repository:** `math-courses` (GitHub repo deployed via **Cloudflare Workers with Static Assets** at `https://learning.vebertdoesmath.com`)
**Architecture:** Zero-dependency static ES6 multi-course frontend (`./` and `../../core/` relative paths only) paired with a lightweight Cloudflare Worker (`server/worker.js`) bound to the existing `vebert-practice-auth` D1 database (`DB`) shared with `https://practice.vebertdoesmath.com`. Offline-first PWA with account-scoped `localStorage`, revision-based D1 cloud sync, and real role-based Tutor/Admin access. Designed so Math, AP Courses, Lab Sciences, and Standardized Test Prep (SAT/ACT) cartridges mount onto the same `/core/` without breaking schema rewrites.

**Companion Platform Specs (Read All 4 Before Phase 1 Build):**
- `00-platform-core-spec.md` (this file, v1.3.2) — Master architecture, repository layout, canonical `SiteConfig` (including `coreAssetVersion`) & `CourseConfig` schemas (including `features.spiral` & `desmosGuides[]`), module contracts, Universal 5-Layer Spiraling Engine, Explicit 5-Step Word-Problem Deconstruction, Mobile No-Calculator Rule, v1.3.2 vs. defer roadmap.
- `01-platform-sync-and-deployment-v3.md` (v4.2) — Cloudflare Worker (`server/worker.js`), shared `vebert-practice-auth` D1 accounts & `HttpOnly` session cookies, additive migration `0019_learning_platform.sql`, account-scoped `localStorage`, optimistic revision-based cloud sync, 5 `Sync.enqueue()` telemetry triggers, role-based Mentor/Tutor endpoints, Prealgebra dual-track policy, and Service Worker `coreAssetVersion` parity / QA gate.
- `02-platform-ui-ux-and-build-handoff.md` (v1.3.2) — Locked CSS tokens, Study Desk / Drill App / Mentor View / Print Engine specs (including `multi_select` UI & monochrome print contract, structured lesson objects, 5-Layer Universal Spiraling UI, Explicit 5-Step Word-Problem Deconstructor, Resizable Desmos `<iframe>` Drawer + `Tips & Tricks` tab, Part A/B Calculator Section Gating, Printable & Typed FRQ Packets, Practice-aligned Account Header & Login Flow), `test-core.js --all`, vendor assets.
- `03-platform-data-contracts-and-schemas.md` (v1.3.2) — Authoritative copy-pasteable JSON schemas (`ProblemObject` including `multi_select`, upgraded 5-Step `wordScaffold`, `desmosGuides[]`, `GradeResult`, `SpiralConfig` & `Spiral.selectDueSkills()`, `AssessmentSection`, `FRQPacket`, `svgData`, `LessonsData` including structured `keyRule`/`steps`/`traps`, canonical widget payloads + legacy aliases), XSS-safe `renderRichText()` (`*italic*` + LaTeX-aware `looksLikeCurrencySpan()`), deterministic PRNG & constraint-retry guardrails, and assessment item-seeding + spiral-tail contract.

---

## 1. Repository Layout & Multi-Course Isolation

Every subject operates as a swappable **Course Cartridge** mounted onto a shared, subject-agnostic **Platform Core** (`/core/`) and served by a single Cloudflare Worker (`server/worker.js`):

```text
/                                   # Site root (GitHub repo -> Cloudflare Worker `vebert-learning` at learning.vebertdoesmath.com)
├── wrangler.toml                   # Worker config template (DB binding `vebert-practice-auth`, ASSETS binding, no hardcoded secrets)
├── _headers                        # Cloudflare Static Assets CSP, security headers & cache-control rules
├── .assetsignore                   # Excludes server/, migrations/, docs/, wrangler.toml, core/test-core.js from static upload
├── migrations/
│   └── 0019_learning_platform.sql  # Additive D1 tables (learning_course_state, learning_events, learning_mentor_notes)
├── server/
│   ├── worker.js                   # Auth/session verification (shared D1), /api/learning/*, /api/staff/*, /api/admin/*, ASSETS router
│   └── analytics.js                # Read-only Cloudflare GraphQL Analytics client for admin usage dashboard (10-min cache)
├── pages-bridge/
│   ├── _worker.js                  # Cloudflare Pages service-binding bridge (`MATH_COURSES`) for custom CNAME hostnames
│   └── _routes.json                # Routes all incoming requests through the Pages bridge
├── index.html                      # Course Hub (renders cards from site-config.js + shared account header)
├── students.html                   # Staff/Tutor workspace for reviewing student progress, pins, goals & Monday Notes
├── admin.html                      # Admin-only Cloudflare usage & platform health dashboard
├── site-config.js                  # Brand name, tagline, Practice Site link, authMode, global theme default, course catalog
├── AGENTS.md                       # Repository guide, architectural contracts, authoring standards & QA gate for coding agents
├── docs/                           # Platform & course specifications for coding agents
├── core/                           # SHARED PLATFORM CORE (zero subject-specific content)
│   ├── styles.css                  # Design tokens (Light default + Dark), layouts, @media print
│   ├── platform-sync.js            # D1 session auth, account-scoped storage, revision cloud sync, offline queue, Spiral scheduler
│   ├── widgets-core.js             # 5 lesson components (incl. 5-step word-scaffold), 5-part Micro-Lab shell, visual primitives
│   ├── study-desk.js               # Desktop app: Today's Session, lessons, Practice + Spiral, Mentor View, #calc + Desmos Tips, Ref Sheet
│   ├── drill-app.js                # Mobile PWA: 70/30 cumulative Leitner queue, keypads, sprints (no-calc) + collapsible Word Breakdown
│   ├── print-engine.js             # Forms A/B/C + Spiral Tail, Keys, FRQ Booklets & Rubrics, Guided Notes, Portfolio, Wall Roadmap
│   ├── students.js                 # Cross-course Staff/Tutor student roster & detail controller (`students.html`)
│   ├── admin.js                    # Admin Cloudflare usage controller (`admin.html`)
│   ├── test-core.js                # Shared 8-assertion Node QA validator for any cartridge
│   ├── vendor/qr-svg.min.js        # Vendored offline QR SVG encoder (~15 KB, zero CDNs)
│   └── assets/katex/               # Local minified KaTeX JS, mhchem (~15 KB), CSS, .woff2 fonts
└── courses/
    ├── act-math/                   # Live Cartridge: Enhanced ACT Math Skills (11 Units, 62 Skills)
    ├── sat-math/                   # Live Cartridge: Digital SAT Math (10 Units, 56 Skills)
    └── <course-slug>/              # Additional courses (Algebra 1, Prealgebra, Geometry, AP Calc, etc.)
        ├── index.html              # Thin desktop shell loading ../../core/* + local cartridge
        ├── drill.html              # Thin mobile shell loading ../../core/* + local cartridge
        ├── course-config.js        # Declarative units, skills, keypads, tools, exams, rubric, optional spiral/desmosGuides
        ├── engine.js               # Deterministic PRNG/bank loader, generators, grader, optional FRQ packet
        ├── widgets-course.js       # Course-specific inline SVG Micro-Labs & visual renderers
        ├── lessons-data.js         # Lesson registry + WATCHOUT_LABELS dictionary
        ├── lessons-u*.js           # Modular lesson batches
        ├── assets/                 # PWA icons (icon-192.png, icon-512.png) & optional static diagrams
        ├── manifest-desktop.json   # start_url: "./index.html", scope: "./"
        ├── manifest-drill.json     # start_url: "./drill.html", scope: "./"
        └── service-worker.js       # Course-scoped cache (precaches ../../core/* + ./*; strictly bypasses /api/* & desmos.com)
```

### Per-Course Service Worker Contract (Safari & Cloudflare-Safe)
- Each cartridge registers `./service-worker.js` with `{ scope: "./" }` and calls `self.skipWaiting()` in `install` + `self.clients.claim()` in `activate` so updates activate immediately without stranding mobile browsers on stale shells. Serve `/courses/*/service-worker.js` with `Cache-Control: no-cache` in `_headers`.
- **Zero Redirected Responses (iOS Safari Guardrail):** Cloudflare Workers Static Assets normalizes `.html` URLs via `308` redirects. Never store or serve a `Response` with `resp.redirected === true` (reconstruct via `cleanResponse()` before caching/serving) so iOS Safari never throws *"Response served by service worker has redirections"*.
- **Caching Strategy:** Navigations (`req.mode === "navigate"`) and mutable `/core/` + cartridge `.js`/`.css` assets use **network-first** with clean offline cache fallback; immutable vendor/KaTeX assets (`/core/assets/katex/*`, `/core/vendor/*`) use **cache-first** (Cloudflare Free Plan optimal).
- Requests to `/api/*` and cross-origin hosts (`url.origin !== self.location.origin`, specifically `www.desmos.com`) strictly bypass cache (network-only).

---

## 2. Canonical Site Configuration & Practice-Aligned Auth (`site-config.js`)

Every cartridge registration in `window.SiteConfig.courses[]` uses this canonical schema (`syncPrefix` is retained as a compact 2–4 character course code for UI badges and reports so all existing cartridge specs remain 100% compatible):

```javascript
window.SiteConfig = {
  siteName: "Vebert Does Math",
  tagline: "High school math, built for independent study.",
  homeUrl: "/",                         // Set null to hide "All Courses" link
  practiceSiteUrl: "https://practice.vebertdoesmath.com",
  mentorLabel: "Tutor",                 // "Tutor" | "Mentor" | "Parent"
  authMode: "required",                 // "required" (Practice login required) | "optional_guest" (local-only preview allowed)
  defaultTheme: "light",                // Locked Light Mode default; explicit toggle only
  coreAssetVersion: "3",                // Single source of truth for ?v=<N> cache-busting on mutable /core/*.{css,js} across root & live cartridges
  footerHtml: "Signed-in progress syncs across devices with your Vebert Does Math account.",
  courses: [
    {
      id: "act-math",                   // Required: matches CourseConfig.id
      subject: "test-prep",             // Required: "math" | "science" | "test-prep" | "other"
      category: "Test Prep",            // Required: "High School Math" | "AP" | "Test Prep" | "Lab Science"
      title: "ACT Math Skills",
      subtitle: "Enhanced ACT 45-Q/50-min strategies, word problems, algebra, functions, geometry, trig & Desmos mastery",
      path: "/courses/act-math/",
      drillPath: "/courses/act-math/drill.html",
      syncPrefix: "ACTM",               // Compact 2–4 char course badge code (matches CourseConfig.syncPrefix)
      unitCount: 11,
      skillCount: 62,
      estimatedWeeks: 10,
      prereqCourseId: null,
      status: "live"                    // Required: "live" | "beta" | "coming-soon"
    }
  ]
};
```

### Auth, Role & Shared-Computer Guardrails
1. **Unified Practice Site Accounts:** Students, tutors, and admins sign in with their existing `vebert-practice-auth` credentials (`POST /api/auth/login`, verified via `GET /api/auth/me` with signed `HttpOnly` cookies). Zero hardcoded learner names or local PINs.
2. **Real Role-Based Access (`student` vs. `tutor` / `admin`):** `tutor` and `admin` roles automatically unlock Mentor View, Forms B/C, Answer Keys, and the Student Roster. `student` accounts receive `403` on all `/api/staff/*` endpoints and cannot unlock restricted assessment forms or keys.
3. **Strict Account-Scoped Local Storage:** All browser state is keyed by `account_id` (`vdm_state_<courseId>_acct_<accountId>_v1`). Signing out clears in-memory state; switching accounts on a shared computer never leaks or merges another student's work.
4. **Prealgebra Dual-Track Policy:** The standalone Prealgebra GitHub Pages repository remains completely untouched for existing users, while `courses/prealgebra/` is packaged as a standard cartridge on `learning.vebertdoesmath.com`.

---

## 3. Declarative Course Cartridge Schema (`course-config.js`)

Every course exports `window.CourseConfig`. Core UI reads all course behavior from this object — zero hardcoded unit checks or subject-specific exceptions inside `/core/`. **All cartridges MUST use canonical property names** (`pacing.dailyTargetMinutes`, `features.enableLiveStepChecker`, `features.allowToolsInPractice` — never ad-hoc aliases).

Key declarative hooks inside `CourseConfig`:
- **`features.spiral`** *(Optional override; `/core/` merges these defaults automatically)*:
```javascript
spiral: {
  enabled: true,
  intervalsDays: [1, 3, 7, 14],  // Use [1, 2, 5, 7] on 10-week SAT/ACT tracks
  warmUpCount: 5,
  practiceInterleaveEvery: 4,
  blindBadge: true,              // Generic "Mixed Review" badge until submit or Hint 1
  unitTestSpiralCount: 3,        // +3 deterministic prior-unit spiral items on Unit 2+ checks
  printSheetSpiralRatio: 0.25,
  mobileSpiralRatio: 0.70,
  includeUnit0InSpiral: false    // Set true on SAT/ACT so Unit 0 Desmos/Word/SPR skills stay active
}
```
- **`features.diagnostic`** *(Optional placement diagnostic configuration)*: `{ enabled: true, mode: "placement", seedsMastery: true }`.
- **`features.testFormatToggle`** *(Optional boolean, e.g., on ACT Math)*: Enables a **Desmos / Paper** study format toggle (`meta.testFormat`), filtering Desmos-specific skills when preparing for paper testing.
- **`features.referenceSheetId`** *(Optional string, e.g., `"REF.SAT_REF_SHEET"`)*: Mounts a Reference Sheet drawer inside `study-desk.js` powered by `Engine.getRefresher(referenceSheetId)`.
- **`desmosGuides[]`** *(Optional array on Desmos-enabled cartridges)*: Powers a toggleable **Tips & Tricks** quick-reference tab inside the floating `#calc` Desmos drawer during **Lessons** and **Practice** (strictly hidden during Assessments & Mocks). Each entry has `{ id, title, trigger, syntax, trap }` (full schema in `03-platform-data-contracts-and-schemas.md` v1.3.2).

**Tool Resolution Order (Desktop `study-desk.js`):** `problem.allowedTools` -> `skill.allowedTools` -> `section.allowedTools` -> `assessment.allowedTools` -> `CourseConfig.features.defaultTools`. During Practice, tools mount only if `skill.allowToolsInPractice ?? CourseConfig.features.allowToolsInPractice` is `true` (or `problem.allowedTools` is explicitly non-empty). Note: `CourseConfig.desmosUrl` is used only by `"graphing-calc"`; `"scientific-calc"` always opens the built-in offline scientific calculator directly.

**Mobile No-Calculator Rule (`drill.html`):** `core/drill-app.js` mounts **zero calculator drawers** (no Desmos `<iframe>` and no scientific calculator). On `options.surface === "mobile"`, `Engine.generate()` MUST return `allowedTools: []` across all skills and emit either `mode: "choice"` / `"strategy"` / `"multi_select"` OR exact mental-math keypad items whose `answerCanonicalMobile` requires no calculator. *(Optional performance note: visual-heavy cartridges may split lightweight `Widgets.registerVisual()` renderers into a separate `visuals-course.js` loaded by `drill.html` so mobile boot does not download desktop-only Micro-Labs in `widgets-course.js`.)*

---

## 3B. Universal 5-Layer Spiraling Engine & Explicit 5-Step Word-Problem Deconstruction

### A. Universal 5-Layer Spiraling Engine (Active Across All Courses)
1. **Deterministic Spaced-Repetition Scheduler (`Spiral.selectDueSkills()` in `core/platform-sync.js`):** Applies `features.spiral.intervalsDays` (`[1, 3, 7, 14]` default; `[1, 2, 5, 7]` SAT/ACT), ranking eligible prior skills by `overdueRatio * misconceptionWeight` with unit diversity and respecting `includeUnit0InSpiral`.
2. **Structured 5-Min Daily Warm-Up (`core/study-desk.js` — Step 1):** Guarantees a 5-item mix (Q1 mastered confidence opener, Q2–Q3 overdue prior-unit skills, Q4 recent consolidation, Q5 earlier strategy skill or prereq, with early-course Unit 0/1 backfill). Badged generically as **Mixed Review** (`blindBadge: true`), hiding source unit/skill until submission or Hint 1.
3. **Interleaved Blind Spiral Checks Inside Desktop Practice (`core/study-desk.js` — Step 3):** Every 4th Mastery Rep (once >= 2 prior skills are practiced) injects 1 due prior-unit item badged generically as **Mixed Review** (source skill revealed after submission or Hint 1). **Fair Streak Protection:** missing drops *that prior skill's* `leitnerBox` by 1 without breaking today's active-skill streak. Practice tab also exposes a 1-click **"Mixed Spiral Review (10 Qs)"** standalone mode.
4. **Automatic 3-Item Spiral Tail on Unit 2+ Assessments & Printable Sheets (`study-desk.js` & `print-engine.js`):** Appends 3 deterministic prior-unit items (`unitTestSpiralCount: 3`, `hashSeed(masterSeed + ":spiral:" + j)`) under a separated **"Spiral Review (Prior Units)"** block on every Unit 2+ `type: "unit"` assessment (calculator-gating safe when `sections[]` is present). Printable 20-problem practice sheets default to a checked **25% Spiral Review** toggle, and Unit 2+ **Unit Guided Notes Packets** include a compact **"2-Problem Spiral Warm-Up"** on Page 1.
5. **Mobile PWA Cumulative Spiral & Mentor Tune-Up Radar (`drill-app.js` & Mentor View):** `drill.html` defaults its Leitner queue to **70% due prior-unit / 30% current-unit** once Unit 2+ is active, offers **Current Unit | Cumulative Spiral** on 60s sprints, badges spiral items as **Mixed Review**, and obeys the Mobile No-Calculator Rule. Mentor View & B11 Agenda surface a **"Due for a Tune-Up"** list of mastered skills past `intervalsDays[3]`.

### B. Explicit 5-Step Word-Problem Deconstruction (`word-scaffold` in `core/widgets-core.js`)
Whenever `problem.wordScaffold` is present (and `CourseConfig.features.enableWordScaffolder === true`), `study-desk.js` surfaces a **"Break Down This Word Problem"** guided accordion (and `drill-app.js` offers a compact collapsible `<details class="mobile-word-breakdown">` helper during non-sprint practice; strictly disabled on Assessments):
1. **Step 1 — Strip & Target First:** Locks in the exact question asked (`targetQuantity` + `targetUnits`) and flags story fluff or distractor numbers (`noisePhrases[]`).
2. **Step 2 — Tag Roles & Units:** Highlights every mathematical phrase (`cluePhrases[]`) with its explicit role (*Starting Value*, *Rate per Unit*, *Percent Multiplier*, *Constraint*, or *Unit Trap*) and its corresponding algebraic piece (`mathPiece`).
3. **Step 3 — Define Variable + Concrete Anchor ("Test 1 or 2"):** Confirms the variable's exact meaning & units (`varPrompt` / `varOptions`) and runs an optional plain-arithmetic test case (`concreteCheck`) before writing equations.
4. **Step 4 — Clause-by-Clause Translation:** Maps English clauses directly into algebraic clauses (`translationSteps[]` + final `modelLatex`), calling out English-order traps (e.g., `"5 less than x"` -> `x - 5`).
5. **Step 5 — Target & Unit Sanity Gate:** Verifies the result against the original target quantity, units, and real-world bounds (`sanityQuestion` / `sanityAnswer` / `unitTrapCheck`). *(Fully backward-compatible: existing 4-field `wordScaffold` objects render cleanly by omitting optional steps automatically.)*

---

## 4. Core Module Contracts (`/core/` & `/server/`)

- **`server/worker.js`:** Cloudflare Worker with Static Assets (`ASSETS`) + D1 (`DB`) binding; verifies existing `vebert-practice-auth` credentials and `HttpOnly` session cookies (`SESSION_SIGNING_KEY`); serves `/api/auth/*`, `/api/learning/*`, and role-gated `/api/staff/*` (`tutor`/`admin` only).
- **`core/platform-sync.js`:** D1 session auth client (`/api/auth/me`, login/logout), account-scoped `vdm_*` keys (`_acct_<accountId>`), `window.Spiral` scheduler (`selectDueSkills()`, `buildWarmUpQueue()`, `buildUnitSpiralTail()`, `getTuneUpSkills()`), `?review=` deep links, 5 explicit `Sync.enqueue()` triggers (`Lesson`, `Practice`, `Drill`, `Pin`, `Test`), optimistic revision-based D1 state sync (`PUT /api/learning/state`) with monotonic 409 conflict merge, offline retry queue (`vdm_queue_*`), and `.json` local backup export/import.
- **`core/study-desk.js`:** Practice-aligned two-row header: Row 1 holds brand lockup, **Practice Site ↗**, and a single `<details class="workspace-account-menu">` dropdown (`<Display Name> ▾` housing Switch Course, Staff/Admin links, Theme toggle, Account settings, and Sign out — zero `Export .json`/`Import .json` buttons and zero nav-bar `Sync:` pill); Row 2 hosts bottom-accented workspace tabs (`Today's Session`, `Lesson`, `Practice`, `Assessments`, `Print Packets`, `Tutor View`). Quiet `#cloud-sync-status` strip inside `<main>` surfaces only on `offline`/`error`. On mobile (`<= 920px`), the header is non-sticky and the curriculum sidebar collapses into a **"Units & Skills ▾"** drawer that auto-closes on skill selection. Includes 4-Step Daily Path, 3-Tier Hints + twin, 5-step Word Deconstructor, `Widgets.renderChoiceContent()`, resizable Desmos `<iframe>` `graphing-calc` drawer (honoring `CourseConfig.desmosUrl` with Practice-only **Tips & Tricks** tab and mobile bottom-sheet layout), offline `scientific-calc` fallback, Form A Mark & Skip + Unit 2+ Spiral Tail, B10 Call Pen, and role-gated Mentor View.
- **`core/drill-app.js`:** Locked 360px–480px portrait `100dvh`, strictly zero calculator drawers, `"math"` 4x4 preset + 4-button `keypadRow` with smart `"()"`, Live KaTeX preview (`mhchem`), `Widgets.renderChoiceContent()` for crisp wrapped prose & math choices, collapsible `<details>` stimulus summary & non-sprint **"Break It Down"** helper, 70/30 cumulative Leitner queue with blind `Mixed Review` pills, 60s sprint with `Current Unit | Cumulative Spiral` toggle & "Hide Timer", resilient `.catch()` boot, and offline D1 queue flush on reconnect.
- **`core/widgets-core.js`:** `register`, `mount`, `registerVisual`, `renderVisual`, `createMicroLabShell`, XSS-safe `renderRichText`, `renderChoiceContent` (routes pure math to KaTeX and prose/mixed choices to `renderRichText`), 5 reusable lesson components (`worked-example`, `error-debugger`, upgraded 5-step `word-scaffold`, `inline-check`, `contrast-card`), CSS-tokenized `number-line`, `coord-plane`, `table`, and `image` renderers.
- **`core/print-engine.js`:** Forms A/B/C with Unit 2+ 3-item Spiral Tail & Part A/B section headers, Answer Keys (role-gated for tutors/admins), shared-stimulus grouping, 20-problem sheets with 25% Spiral Review toggle, optional FRQ Booklets & Rubrics (`Engine.generateFRQPacket()`), Unit Guided Notes Packets (+ 2-Q Spiral Warm-Up on Unit 2+ Page 1), Wall Roadmap, Call Sheet, and 1-Page Portfolio Sheet (`#ffffff` paper, `#000000` ink).

---

## 5. Course Cartridge Engine Contract (`courses/<slug>/engine.js`) & QA Gate (`core/test-core.js`)

Synchronous `window.Engine` with zero `Math.random()`: `createRng(seed)`, `generate(skillId, seed, options)` (bounded `maxAttempts = 100` retry loop + Mobile No-Calculator enforcement), `generateTwin(problem)`, `grade(problem, userInput)`, optional `checkIntermediateStep()`, `generateAssessment(assessmentId, form)`, optional `generateFRQPacket()`, optional `evalDist()`, `getRefresher(refresherId)`, optional `getBankIds()`, optional `MathTypes`.

`node core/test-core.js courses/<slug>` (or `node core/test-core.js --all` to validate every `live` cartridge in `site-config.js`) enforces 8 assertions:
1. **Registry Parity & Canonical Schema** (including `features.spiral`, optional `desmosGuides[]`, & `FRQPacket`).
2. **`itemSource`-Aware Engine Fuzzing** (100 seeds x desktop + mobile + all assessment forms + deterministic Unit 2+ spiral-tail validation) + Determinism + Twin Uniqueness.
3. **Template-Aware Anti-Stubbing Lesson Audit** + KaTeX/mhchem Parse Check.
4. **Account-Scoped Storage, Revision Merge & Spiral Scheduler Integrity** (verifies `platform-sync.js` monotonic conflict merge, account-key isolation, and deterministic `window.Spiral` scheduling).
5. **Copy Hygiene Scan** (flags banned classroom jargon).
6. **Mobile Keypad Reachability & Hygiene + Mobile No-Calculator Rule**.
7. **Adversarial Choice Uniqueness, Entropy, Garbage Grading & Visual Schema** (zero duplicate choices per item, garbage inputs never grade `"correct"`, `number-line` uses `intervals` not `rays`, zero verbatim duplicate prompts inside assessments, and balanced A–D answer-letter entropy `<= 60%`).
8. **CSP Safety, Grader/Step/Multi-Select/Print Contracts, Rich-Text Regression, Lesson Schemas & Core Asset Version Parity** (zero `eval()`/`Function()` calls in cartridge JS, valid empty-input `grade()` and `checkIntermediateStep()` feedback contracts, valid `contrastCard`/`errorDebugger` and structured `keyRule`/`steps`/`traps` lesson schemas, `scoreScale.anchors` max parity, `multi_select` option uniqueness/grading/print fallback, `looksLikeCurrencySpan()` regression checks, and `SiteConfig.coreAssetVersion` parity across HTML and `service-worker.js`).

---

## 6. Build-Now (v1.3.2 Core) vs. Defer-Until-Needed Roadmap

- **Built & Enforced Now (v1.3.2):** Cloudflare Worker (`server/worker.js`) + D1 migration `0019_learning_platform.sql` reusing `vebert-practice-auth` accounts & roles, `students.html` + `admin.html` (`server/analytics.js`), `pages-bridge/` custom-domain bridge, account-scoped revision sync, Canonical `SiteConfig` (`coreAssetVersion`) & `CourseConfig`, **Universal 5-Layer Spiraling Engine**, **Explicit 5-Step Word-Problem Deconstruction (`word-scaffold` + mobile collapsible helper)**, native **`multi_select`** interactive & monochrome print support, structured lesson objects (`keyRule`/`steps`/`traps`), `*italic*` markdown + LaTeX-aware `looksLikeCurrencySpan()`, persistent resizable Desmos `<iframe>` `graphing-calc` drawer (tall narrow right-docked default + Expand/Compact toggle) + practice-only **Tips & Tricks (`desmosGuides[]`) tab** + offline `scientific-calc`, **Desmos/Paper Format Toggle** (`features.testFormatToggle`), **Reference Sheet Drawer** (`features.referenceSheetId`), **Scaled Score Band Estimation** (`estimateScaledScore` / `scoreScale`), **Consecutive Problem Deduplication** across Practice/Drill/Inline Checks, Part A/B section calculator gating, Mobile No-Calculator Rule, dynamic N-choice + strikethrough, `needs_format` nudges, B9/B10/B11/B12/B13, Unit Guided Notes, `FRQPacket` print & typed rehearsal, `evalDist()`, `test-core.js --all` **8-assertion** harness.
- **Deferred Until Needed:** Multi-subject root hub filter tabs, sticky split-pane Reading passage reader & text highlighter, interactive periodic-table drawer, `"science"`/`"chem"` mobile keypads, adaptive Module 2 auto-router UI, hard-stop countdown timer enforcement chrome.
