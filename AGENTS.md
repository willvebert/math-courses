# AGENTS.md — Vebert Does Math (`math-courses`)

This repository powers `https://learning.vebertdoesmath.com`, an offline-first multi-course learning platform: **Vite + TypeScript + Preact**, Zod contracts (`@vdm/contracts`), a pure math kernel (`@vdm/math-kernel`), and swappable TypeScript **course cartridges** (`courses/<slug>/`). A Cloudflare Worker (`server/worker.ts`) bound to the shared `vebert-practice-auth` D1 database (`DB`) serves `/api/*`; a Cloudflare Pages bridge serves the static `dist/` build and forwards `/api/*` to the Worker.

The v1 static platform (`core/`, per-course `*.js`, `server/worker.js`) was removed at the v2 cutover. Its last commit is the git tag `v1.3.2-pre-v2`.

---

## 1. Repository layout

- `app/`: Vite HTML entry. `packages/core/app/`: the Preact shell (Hub, Study Desk, Drill, Exam, Mentor, Admin, Print, sign-in). `sw.ts`: service worker (core precache plus per-course cache on first open); it must stay a self-contained classic script with no `import` or `export`.
- `packages/contracts/` (`@vdm/contracts`): every schema and type (`CourseConfig`, `ProblemObject`, `Lesson`, `MicroLab`, `CourseModule`, sync state). `packages/math-kernel/` (`@vdm/math-kernel`): deterministic PRNG, exact math, answer grading and format nudges, FSRS, mastery, unit access. `packages/core/`: UI, exam machine, lessons, learn flow, vendored QR encoder.
- `courses/<slug>/`: TypeScript cartridges (`config.ts`, `engine.ts`, `curriculum.ts`, `lessons/`, `microlabs/`, `index.ts`). `courses/registry.ts` is the only place courses are listed. Production lists Prealgebra, Algebra 1, Digital SAT Math, and Enhanced ACT Math; unreleased courses stay `devOnly` until ready. `courses/prealgebra/generators/v1-core.js` holds the ported Prealgebra generators and stays.
- `server/worker.ts` (+ `routes/`, `sql.ts`, `auth.ts`, `analytics.ts`): the Worker. `pages-bridge/`: the Pages service-binding proxy, `_redirects` (v1 URL redirects) and `legacy-service-worker.js` (retires old v1 workers). `migrations/0019_…`, `0020_learning_v2_platform.sql` and `0021_written_explanations.sql`: additive D1 tables.
- `vendor/katex/`: vendored offline KaTeX (copied into `dist/vendor/katex-0.16.27/`). `_headers`: CSP and cache headers copied into `dist/`. `.assetsignore`, `wrangler.toml`: Worker configuration and upload exclusions.
- `tests/`: Vitest. Tests that import a cartridge `index.ts` (it lazy-loads `.tsx`) live under `tests/ui/`; other tests build the module from `config`, `engine` and `scorer`. `tests/fixtures/` holds the test-only fixture cartridges and the practice-auth test schema. `tests/golden/` holds snapshots frozen from v1 (see its README).

## 2. Specifications (`docs/`)

**Current work:** `docs/v2/06-fix-plan-handoff.md` holds the active fix plan. Section 0 lists what is done, what is left and the approval points. Read it before starting any fix. Evidence is in `docs/v2/audit/student-audit.md`.

Read the relevant spec before changing the platform or authoring a cartridge, in this order:
1. `docs/v2/v2-handoff.md`: post-spec decisions and verified repo facts. **Wins over every other spec where they disagree.**
2. `docs/v2/04-platform-v2-refactor-spec-and-handoff.md` (v2.0.3): platform architecture, hosting, `0020`, unit gating, Test-Out, Recovery, mastery. Wins on any platform question over the cartridge specs.
3. `docs/v2/05-cartridge-authoring-and-quality-spec.md`: mandatory cartridge authoring rules, standards guardrail (never lower math rigor, vocabulary, or SAT/ACT fidelity—scaffold instead), Desmos-only calculator standard, and pre-ship verification gate for all new and updated cartridges. **Building a new course or unit:** follow `docs/v2/07-cartridge-build-playbook.md` (build order, approval stops, and the tests that must be extended by hand, because most name the live courses explicitly).
4. Cross-course taxonomy & cartridge specs: `docs/v2/concept-id-taxonomy.md` (authoritative `conceptId` naming across all courses), `docs/v2/vdm-algebra1-v2-specs/` (Algebra 1 v2), `docs/v2/vdm-sat-math-v2-specs/` (SAT v2.0.5), `docs/v2/vdm-act-math-v2-specs/` (Enhanced ACT; `phase-c-handoff.md` lists remaining content work), `docs/prealgebra-specs/` (Prealgebra), `docs/v2/vdm-geometry-v2-specs/` (Geometry, in development: start with its `README.md`; `04-proof-and-figure-samples.html` is the approved plan for the proof builder and figure tool).
5. `docs/v2/cutover-runbook.md`: backup, apply `0020`, preview, merge, rollback. Owner-run.

`docs/00`–`03` and `docs/vdm-sat-math-specs-old/` describe the removed v1 platform: reference only.

## 3. Guardrails

- **Never lower the standard (owner's first priority):** no change may make the math easier, shorten the reasoning, remove a proper math term, or move an SAT or ACT question away from the real test's structure, wording or presentation. When students struggle, add support around the material: a number example first, a definition beside the term, a labeled picture, a second hint, a full worked solution, or a link to an earlier skill.
- **Verify** with `npm run typecheck`, `npx vitest run` and `npm run build`. Do not report tests as passing unless all three pass after your final edit.
- **Determinism:** cartridge engines never call `Math.random()`; use the kernel's `createRng` / `deriveSeed`, with bounded rejection loops (`maxAttempts = 100`) and deterministic fallbacks. Parameterize generators rather than relying on small static pools, and deduplicate consecutive prompts.
- **CSP safety:** no `eval`, `new Function` or `Function()` anywhere. No external script or font CDNs; Desmos loads on demand inside its `<iframe>`.
- **XSS safety:** render prose and math through the shared rich-text path; render user-authored strings (notes, pins) as text only. On prose or mixed choices set `choice.latex: null`.
- **Drill (phone) surface:** items need no calculator: engines return `allowedTools: []` when `surface === "drill"`. Never shorten or simplify an SAT or ACT stem to fit a phone; choose a template that is naturally short, or leave the skill to Practice.
- **Data safety:** never alter `users`, `sessions`, `login_attempts` or the `0019` tables. Never run `wrangler d1 migrations apply`; apply additive SQL with `wrangler d1 execute --file`, as in the runbook, and only the owner does that. Never touch the live D1 database from a session. Only push to `main` when the user explicitly asks (pushing to `main` triggers live Workers Builds).
- **Auth and storage:** keep state account-scoped. Staff routes (`/api/staff/*`) require `tutor` or `admin` and a valid target student; `/api/admin/*` requires `admin`; students get `403`.
- **Service worker:** call `skipWaiting()` and `clients.claim()`; keep `/api/*` and cross-origin hosts (`www.desmos.com`, `challenges.cloudflare.com`) network-only; reconstruct redirected responses before caching.
- **Bundle budget:** `tests/build/budget.test.ts` caps the initial route, any chunk and the precache. Every production course ships as its own lazy chunk (never in the initial route or precache), and `PRODUCTION_COURSES` in `vite.config.ts` must match `LIVE_COURSES` in `courses/registry.ts`.
- **Images:** cartridge images live in `courses/<id>/images/` and are written `./images/x.webp`.
- **Test-prep content (SAT, ACT) must be original:** no official or commercial question text in the repo.

## 4. Authoring and UI quality

- **Choices:** every multiple-choice item has unique choices, balanced lengths, ascending numeric order where applicable, and a mapped `misconceptionTag` on each distractor. Test-prep forms also keep the key-letter spread and stem-length bands in the cartridge specs.
- **Figures:** `number-line` visuals emit `intervals[]`. All SVG fills and strokes use CSS custom properties (`--svg-axis`, `--svg-grid`, `--svg-curve-primary`, `--svg-curve-secondary`, `--svg-error`), never hex. Lab SVG text must stay readable on a 390 px phone and lab inputs must be finger-sized.
- **Desmos-only calculator policy:** standardize on Desmos (graphing or scientific) whenever a calculator is needed; do not rely on custom built-in calculators (`ScientificCalc.tsx`, `StatsCalc.tsx`). Keep the ACT handheld-calculator teaching, because the real test allows handhelds. Keep `#calc` tab panes persistent so switching tabs never reloads the live iframe. `CourseConfig.desmosUrl` is per exam (`https://www.desmos.com/testing/digital-act/graphing` for ACT, `https://www.desmos.com/testing/collegeboard/graphing` for SAT and Algebra 1 Study Mode on `U6.S5` and `U9.S4`–`U9.S5`); `desmosGuides[]` stay hidden during assessments and mocks and must contain live-verified, copy-pasteable Desmos syntax.
- **Strategy questions:** items such as "Which approach is fastest?" teach test-taking. They belong in lessons, practice and the strategy skill's own unit check, never in mocks, finals, module tests, placement or cumulative checks.
- **Reference sheets:** Prealgebra tests never show the formula sheet. It may appear in Practice.
- **Copy hygiene:** independent-study voice with no classroom jargon (`remediation`, `teacher mode`, `class readiness`, `classroom`, `homework`, `your teacher`).
- **Labs:** three missions each, click-first controls (no dragging), takeaways in an `aria-live` strip, a closed "Try Your Own Numbers" drawer, and no color-only signals.
