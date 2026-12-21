# AGENTS.md — Vebert Does Math (`math-courses`)

This repository powers `https://learning.vebertdoesmath.com`, a zero-dependency, offline-first multi-course learning platform built with swappable **Course Cartridges** (`courses/<slug>/`) mounted onto a shared **Platform Core** (`core/`), served by a Cloudflare Worker (`server/worker.js`) bound to the shared `vebert-practice-auth` D1 database (`DB`).

---

## 0. Current platform (v2): read this first

The live platform is **v2**: Vite + TypeScript + Preact, Zod contracts and a pure math kernel. Sections 1–5 below describe the **v1** static platform (`core/`, `courses/<slug>/*.js`, `server/worker.js`), which stays in the repo only until the v1 files are removed after cutover; do not extend it.

- `app/`: the Preact app shell (Study Desk, Drill, Exam, Mentor, Admin, Print). `sw.ts`: service worker (core precache, per-course cache on first open).
- `packages/contracts/` (`@vdm/contracts`): every schema and type (`CourseConfig`, `ProblemObject`, `Lesson`, `MicroLab`, `CourseModule`). `packages/math-kernel/`: deterministic PRNG, exact math, answer grading, FSRS, mastery, unit access. `packages/core/`: UI, exam machine, lessons, learn flow.
- `courses/<slug>/`: TypeScript cartridges (`config.ts`, `engine.ts`, `curriculum.ts`, `lessons/`, `microlabs/`, `index.ts`). `courses/registry.ts` is the only place courses are listed; production lists Prealgebra only, SAT and ACT are `devOnly` until released.
- `server/worker.ts` (+ `routes/`, `sql.ts`): the Worker. `pages-bridge/`: the Pages service-binding proxy. `migrations/0020_learning_v2_platform.sql`: additive v2 tables.
- Specs: `docs/v2/v2-handoff.md` wins, then `docs/v2/04-…`, then the cartridge specs under `docs/v2/`. Cutover steps: `docs/v2/cutover-runbook.md`.

**v2 guardrails**
- Verify with `npm run typecheck`, `npx vitest run` and `npm run build`. Run `node core/test-core.js --all` while the v1 files remain.
- Cartridge engines never call `Math.random()`; use the kernel's `createRng` / `deriveSeed`, with bounded loops and deterministic fallbacks. No `eval` or `new Function`.
- Render prose and math through the shared rich-text path; render user-authored strings (notes, pins) as text only.
- Drill (phone) items need no calculator: engines return `allowedTools: []` when `surface === "drill"`.
- Never alter `users`, `sessions`, `login_attempts` or the `0019` tables. Never run `wrangler d1 migrations apply`; apply additive SQL with `wrangler d1 execute --file` as in the runbook, and only the owner does that.
- Keep state account-scoped. Staff routes require `tutor` or `admin`; admin routes require `admin`.
- Test-prep content (SAT, ACT) must be original: no official or commercial question text in the repo.
- Tests that import a cartridge `index.ts` (it lazy-loads `.tsx`) live under `tests/ui/`; other tests build the module from `config`, `engine` and `scorer`.
- Colors in figures come from CSS tokens, never hex. Lab SVG text must stay readable on a 390 px phone.

---

## 1. Repository Layout

- `index.html`, `site-config.js`: Course Hub, shared `SiteConfig.coreAssetVersion`, and canonical course catalog (`courses/prealgebra/`, `courses/act-math/`, `courses/sat-math/`, etc.).
- `students.html`, `core/students.js`: Staff/Tutor workspace for reviewing synced student progress, resolving pins, setting weekly goals, and posting Monday Morning Notes.
- `admin.html`, `core/admin.js`: Admin-only Cloudflare usage & platform health dashboard.
- `core/`: Subject-agnostic shared runtime (zero course-specific logic):
  - `styles.css`: Light-default + Dark theme CSS tokens, `@media print`, mobile `100dvh` keypad, floating `#calc` drawer (`.calc-pane`, `.calc-expanded`), `.choice-eliminated`, `.pill-error`, `.input-sm`.
  - `platform-sync.js`: D1 session auth, account-scoped `localStorage` (`_acct_<accountId>_v1`), optimistic revision-based cloud sync with monotonic `409` conflict merge, `vdm_queue_*` offline retry queue, `window.Spiral` spaced-repetition scheduler, and `?review=` deep links.
  - `widgets-core.js`: XSS-safe `renderRichText()`, `renderChoiceContent()`, CSP-safe `evalSafeExpr()`, 5-part Guided Micro-Lab shell (`createMicroLabShell`), 5 reusable lesson components (`worked-example`, `error-debugger`, 5-step `word-scaffold`, `inline-check`, `contrast-card`), and CSS-tokenized visual primitives (`number-line`, `coord-plane`, `table`, `image`).
  - `study-desk.js`: Desktop Study Desk, Practice-aligned account header, Today's Session 5-Q Warm-Up, 7-part lessons, Practice with interleaved blind Spiral Checks & consecutive problem deduplication, persistent `#calc` Desmos `<iframe>` drawer (+ practice-only `Tips & Tricks` tab), Reference Sheet drawer, Desmos/Paper format toggle, Form A Mark & Skip + Unit 2+ Spiral Tail, `estimateScaledScore()`, B10 Call Pen, and role-gated Mentor View.
  - `drill-app.js`: Mobile PWA (`drill.html`, 360px–480px portrait `100dvh`, strictly zero calculator drawers), 70/30 cumulative Leitner queue, 60s sprints (`Current Unit | Cumulative Spiral`), consecutive problem deduplication, and collapsible non-sprint Word Breakdown.
  - `print-engine.js`: Neutral `#000000` on `#ffffff` print packets (Forms A/B/C + Unit 2+ Spiral Tail, role-gated Answer Keys, 20-problem sheets, FRQ Booklets & Rubrics, Unit Guided Notes, Wall Roadmap, Call Sheet, Portfolio Sheet).
  - `test-core.js`: Shared **8-assertion** Node QA validator (`node core/test-core.js courses/<slug>`).
  - `assets/katex/`, `vendor/qr-svg.min.js`: Vendored offline KaTeX (`mhchem` + `.woff2` fonts) and QR SVG encoder (zero external CDNs).
- `courses/<slug>/`: Self-contained Course Cartridges (`prealgebra/`, `act-math/`, `sat-math/`).
- `server/worker.js`, `server/analytics.js`: Cloudflare Worker API (`/api/auth/*`, `/api/learning/*`, `/api/staff/*`, `/api/admin/usage`) and static `ASSETS` router.
- `migrations/0019_learning_platform.sql`: Strictly additive D1 tables (`learning_course_state`, `learning_course_state_backup`, `learning_events`, `learning_mentor_notes`).
- `pages-bridge/`: Cloudflare Pages Service Binding (`MATH_COURSES`) bridge for custom CNAME hostnames.
- `_headers`, `.assetsignore`, `wrangler.toml`: Cloudflare Static Assets CSP/cache headers, upload exclusions, and Worker configuration template.

---

## 2. Authoritative Specifications (`docs/`)

Read the relevant specs before modifying core modules or authoring a cartridge:
- `docs/00-platform-core-spec.md` (v1.3.2): Master architecture, `SiteConfig` (including `coreAssetVersion`) & `CourseConfig` schemas, 5-Layer Spiraling Engine, 5-Step Word-Problem Deconstruction, 8-assertion QA gate (`--all`).
- `docs/01-platform-sync-and-deployment-v3.md` (v4.2): Cloudflare Worker/D1 auth & session parity, `0019_learning_platform.sql`, revision sync, 5 `Sync.enqueue()` triggers, staff/admin endpoints, Service Worker `coreAssetVersion` parity & `_headers` contract.
- `docs/02-platform-ui-ux-and-build-handoff.md` (v1.3.2): Design tokens, `widgets-core.js`, `study-desk.js`, `drill-app.js`, `print-engine.js` (including `multi_select`), Desmos `#calc` drawer, Reference Sheet, Desmos/Paper toggle, scaled score estimation.
- `docs/03-platform-data-contracts-and-schemas.md` (v1.3.2): Deterministic PRNG, `ProblemObject` (including `multi_select`), 5-step `wordScaffold`, `desmosGuides[]`, `SpiralConfig`, `AssessmentSection`, `scoreScale`, `FRQPacket`, `svgData`, `LessonsData` (structured `keyRule`/`steps`/`traps`), canonical widget schemas + legacy aliases, and `*italic*` / LaTeX-aware `looksLikeCurrencySpan()`.
- Cartridge-specific specs live in `docs/prealgebra-specs/` and `docs/act-math-cartridge-specs/`. The v1 SAT specs (v1.2.x, plus stale v2.0.1 drafts) are archived in `docs/vdm-sat-math-specs-old/`; `docs/vdm-sat-math-specs/` is intentionally empty.

### v2 Specifications (`docs/v2/`, `v2-refactor` branch)

Read these, in this order, before working on the v2 platform (`packages/`, `courses/*/` TypeScript cartridges):
1. `docs/v2/v2-handoff.md`: Post-spec decisions, spec corrections, verified repo facts, and Phase 1 scope. **Wins over every other spec where they disagree.**
2. `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.3): Platform Core v2 (Vite + TypeScript + Preact + Zod `@vdm/contracts` + `@vdm/math-kernel` + Vitest), Worker + Pages bridge hosting, `0020_learning_v2_platform.sql`, client-evaluated unit gating, Test-Out, Recovery, and mastery. Wins on any platform question over the cartridge specs.
3. `docs/v2/vdm-sat-math-v2-specs/` (SAT v2.0.4): The current SAT cartridge specs (10 units, 56 skills, 22 Micro-Labs, 18 assessments, 64 `WATCHOUT_LABELS`). Start with its `README.md`, then `01` architecture PRD → `02` resources, CB style & scope → `03` curriculum blueprint → `04` Desmos playbook & word problems → `05` widgets, Micro-Labs & lessons → `06` engine, `config.ts` & build handoff.

> **Spec Precedence:** For v1 (`main`, `core/`), root `docs/00`–`03` (`v1.3.2` / `v4.2`) are the source of truth for platform architecture, auth/sync, and QA. They supersede any older `v1.2.x` cartridge spec references to Google Sheets, Base32 Sync Codes, local Mentor PINs, or the old 6-assertion harness. For v2 work, `docs/v2/v2-handoff.md` → `docs/v2/04-…` (v2.0.3) → `docs/v2/vdm-sat-math-v2-specs/` (v2.0.4) take precedence, in that order; the archived `docs/vdm-sat-math-specs-old/` files are reference only.

---

## 3. Hard Architectural & Security Guardrails

1. **Zero External CDNs & Relative Frontend Paths:** Use `./` and `../../core/` relative paths in cartridge HTML/JS/SW files. Never add external script/font CDNs. Desmos loads strictly on-demand inside `#desmos-frame` `<iframe>`.
2. **Zero `Math.random()` in Cartridge Engines:** Always use deterministic `createRng(seed)` / `hashSeed()` with `maxAttempts = 100` bounded rejection loops and deterministic fallbacks.
3. **CSP Safety (Zero `eval` / `Function`):** Never use `eval()`, `new Function()`, or `Function()` anywhere in `/core/` or cartridge JS (enforced by `_headers` CSP and `test-core.js` Assertion 8). Use `evalSafeExpr()` or explicit parsers.
4. **XSS-Safe Rendering:** Render prose/math via `Widgets.renderRichText()` or `Widgets.renderChoiceContent()`. Set `choice.latex: null` on prose/mixed choices (never copy English sentences into `latex`). Render user-authored strings (`mentorNote.note_text`, `pin.note`) strictly via `element.textContent`.
5. **Mobile No-Calculator Rule (`drill.html`):** `core/drill-app.js` mounts zero calculator drawers. When `options.surface === "mobile"`, `Engine.generate()` MUST return `allowedTools: []` across all skills and emit mental-math, choice, or strategy items.
6. **Auth, Role & Storage Isolation:**
   - Never alter existing `vebert-practice-auth` tables (`users`, `sessions`, `login_attempts`).
   - Keep all browser state account-scoped (`vdm_state_<courseId>_acct_<userId>_v1`).
   - Staff endpoints (`/api/staff/*`) require `tutor` or `admin` role and `assertTargetStudent()`; `/api/admin/*` requires `admin`; students receive `403`.
   - Keep `server/`, `migrations/`, `docs/`, `pages-bridge/`, `wrangler.toml`, `AGENTS.md`, and `core/test-core.js` excluded in `.assetsignore`.
7. **iOS Safari & Cloudflare-Safe Service Workers:** Call `self.skipWaiting()` + `self.clients.claim()`, reconstruct redirected responses via `cleanResponse()` before caching/serving, and keep `/api/*` and cross-origin hosts (`www.desmos.com`, `challenges.cloudflare.com`) strictly network-only.

---

## 4. Authoring & UI Quality Standards

- **Parameterized Generators & Consecutive Deduplication:** Parameterize problem generators rather than relying on small static pools. Practice (`study-desk.js`), Mobile Drill (`drill-app.js`), and `inline-check` (`widgets-core.js`) deduplicate consecutive prompts by tracking recent `promptText||promptLatex` signatures.
- **Choice Quality & Distractor Balance:** Every MCQ item MUST have unique choices, balanced choice character lengths (no visual length tell), strictly ascending numeric choices where applicable, mapped `misconceptionTag` distractors, and `<= 60%` max single-letter share across `>= 12`-item assessments.
- **Visual Contracts:** `number-line` `svgData` MUST emit `intervals[]` (never legacy `rays`). All SVG fills/strokes MUST use CSS custom properties (`--svg-axis`, `--svg-grid`, `--svg-curve-primary`, `--svg-curve-secondary`, `--svg-error`) — zero hardcoded hex colors.
- **Desmos Drawer Conventions:** Keep `#calc` tab panes persistent (`.calc-pane` / `.calc-pane-desmos`) so switching tabs never reloads the live Desmos `<iframe>`. Default to the tall narrow right-docked layout with the **Expand / Compact** (`.calc-expanded`) toggle. Set `CourseConfig.desmosUrl` per exam (`https://www.desmos.com/testing/digital-act/graphing` for ACT; `https://www.desmos.com/testing/collegeboard/graphing` for SAT), and keep `CourseConfig.desmosGuides[]` (`Tips & Tricks`) strictly hidden during Assessments and Mocks.
- **Copy Hygiene:** Keep an independent-study voice with zero classroom jargon (`test-core.js` Assertion 5).

---

## 5. Mandatory Verification Before Finishing

Run the 8-assertion QA harness across all live cartridges (`prealgebra`, `act-math`, `sat-math`) in one command (or target a single cartridge with `node core/test-core.js courses/<slug>`):

```bash
node core/test-core.js --all
```

For Worker or core JS edits, also run syntax checks (`node -c <file.js>`). Do not report tests as passing unless all 8 assertions pass across all live cartridges after your final edit.
