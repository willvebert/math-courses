# Platform Data Contracts, JSON Schemas & Deterministic Engine Helpers (`03-platform-data-contracts-and-schemas.md`)

**Version:** 1.3.2 *(Aligned with Platform Core v1.3.2 — adds `multi_select` interactive & print contract, structured `lesson.keyRule`/`steps`/`traps` schemas, canonical vs. legacy widget aliases, `*italic*` rich-text & LaTeX-aware `looksLikeCurrencySpan()`, and `SiteConfig.coreAssetVersion` parity alongside `features.diagnostic`, `features.testFormatToggle`, `features.referenceSheetId`, `scoreScale`, `number-line` `intervals`, choice entropy/length balance, consecutive deduplication, CSP zero-`eval`/`Function`, 5-Step `wordScaffold`, `desmosGuides[]`, `SpiralConfig`, `AssessmentSection`, `FRQPacket`, and `evalDist()`)*
**Platform:** Vebert Does Math (`math-courses` repository)
**Role:** Authoritative cross-boundary interface contract between Phase 1 (`/core/`) and Phase 2+ (`courses/<slug>/`). Every field name, payload shape, and rendering helper below is locked so `/core/` and individual cartridges never drift during separate build phases.
**Depends On:** `00-platform-core-spec.md` (v1.3.2), `01-platform-sync-and-deployment-v3.md` (v4.2), `02-platform-ui-ux-and-build-handoff.md` (v1.3.2)

---

## 1. Deterministic PRNG, Constraint-Retry Guardrail & Assessment Seeding

Every cartridge's `engine.js` uses zero `Math.random()`. Copy this reference PRNG directly (or expose an identical API on `window.Engine.createRng`):

```javascript
function hashSeed(input) {
  if (typeof input === "number" && Number.isFinite(input)) {
    return (input >>> 0) || 1;
  }
  const str = String(input ?? Date.now());
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function createRng(rawSeed) {
  const seed = hashSeed(rawSeed);
  let state = seed;

  function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  return {
    seed,
    next,
    int(min, max) { return Math.floor(next() * (max - min + 1)) + min; },
    nonZeroInt(min, max) {
      let v = 0;
      do { v = Math.floor(next() * (max - min + 1)) + min; } while (v === 0);
      return v;
    },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    weightedPick(entries) {
      const total = entries.reduce((s, e) => s + e.weight, 0);
      let r = next() * total;
      for (const e of entries) {
        r -= e.weight;
        if (r <= 0) return e.value;
      }
      return entries[entries.length - 1].value;
    },
    shuffle(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
  };
}
```

### Mandatory Guardrails
1. **Bounded Constraint-Retry Loop (`maxAttempts = 100`):** Any procedural generator enforcing anti-triviality filters MUST cap rejection sampling at `maxAttempts = 100` and fall back to a deterministic curated safe tuple.
2. **Deterministic Twin Generation (`Engine.generateTwin(problem)`):** Re-invokes `Engine.generate(problem.skillId, hashSeed(problem.seed + ":twin:" + attempt), { surface: problem.surface, variant: problem.variant })` (up to 10 attempts) guaranteeing `twin.promptLatex !== problem.promptLatex`.
3. **Assessment Item-Seeding & Deduplication (`Engine.generateAssessment(assessmentId, form)`):** Master seed `S = hashSeed(CourseConfig.id + ":" + assessmentId + ":FORM-" + form)`; slot seed `hashSeed(S + ":item:" + i)` with `:retry:` deduplication; returns `{ id, form, title, pinLocked, sections, items: [{ itemNumber, sectionId, isSpiral: false, problem, readinessDomain, keySteps }] }`. All assessment prompts within a form MUST be unique, and A–D answer-letter distribution on `>= 12`-item choice assessments MUST stay balanced (`<= 60%` max single-letter share).
4. **Consecutive Problem Deduplication & Parameterization:** Practice (`study-desk.js`), Mobile Drill (`drill-app.js`), and `inline-check` (`widgets-core.js`) track recent `(promptText + "||" + promptLatex)` signatures and retry seeds (`:dedup:<attempt>`) so learners never see the same prompt back-to-back. Cartridge generators SHOULD parameterize items rather than relying on small static pools.
5. **Mobile No-Calculator Rule:** When `options.surface === "mobile"`, `Engine.generate()` MUST return `allowedTools: []` and an item solvable without Desmos or a scientific calculator.
6. **CSP Safety:** Zero `eval()`, `new Function()`, or `Function()` calls anywhere in `/core/` or cartridge JS (enforced by `test-core.js` Assertion 8).

---

## 1B. Universal Spiraling Contract (`SpiralConfig` & `window.Spiral` in `core/platform-sync.js`)

### A. Canonical `CourseConfig.features.spiral` Schema & Core Defaults
If a cartridge omits `features.spiral`, `/core/` merges these defaults automatically (`sat-math` and `act-math` override `intervalsDays: [1, 2, 5, 7]` and `includeUnit0InSpiral: true`):

```json
{
  "enabled": true,
  "intervalsDays": [1, 3, 7, 14],
  "warmUpCount": 5,
  "practiceInterleaveEvery": 4,
  "blindBadge": true,
  "unitTestSpiralCount": 3,
  "printSheetSpiralRatio": 0.25,
  "mobileSpiralRatio": 0.70,
  "includeUnit0InSpiral": false
}
```

### B. Deterministic Priority Formula (`Spiral.selectDueSkills(state, courseConfig, opts)`)

```javascript
const MS_PER_DAY = 86400000;

function scoreSpiralCandidate(skillId, skillState, intervalsDays, nowMs) {
  const box = Math.max(0, Math.min(3, skillState.leitnerBox || 0));
  const intervalDays = intervalsDays[box] || intervalsDays[intervalsDays.length - 1];
  const elapsedDays = skillState.lastSeen ? Math.max(0, (nowMs - skillState.lastSeen) / MS_PER_DAY) : intervalDays;
  const overdueRatio = elapsedDays / intervalDays;
  const totalMistakes = Object.values(skillState.misconceptions || {}).reduce((s, n) => s + (n || 0), 0);
  const misconceptionWeight = 1 + Math.min(totalMistakes, 6) * 0.25;
  return { skillId, box, elapsedDays, overdueRatio, isDue: overdueRatio >= 1.0, priority: overdueRatio * misconceptionWeight };
}
```

- Enforces unit diversity (max 1 item per sub-skill per set; spreads across distinct units when available).
- `Spiral.getTuneUpSkills(state, courseConfig, nowMs)` returns mastered skills (`status === 3`) past `intervalsDays[3]` for Mentor View / B11 Agenda.
- `Spiral.buildUnitSpiralTail(assessment, form, courseConfig, engine)` deterministically appends `unitTestSpiralCount` (3) prior-unit items (`hashSeed(S + ":spiral:" + j)`) to every Unit 2+ `type: "unit"` assessment, filtering to match section `allowedTools` when `sections[]` is present.

---

## 1C. Practice-Only Desmos Quick-Reference Schema (`CourseConfig.desmosGuides[]`)

Optional array on any `"graphing-calc"` cartridge. Mounted inside the floating `#calc` Desmos drawer's **Tips & Tricks** tab during **Lessons** and **Practice** only (strictly unmounted during Assessments & Mocks):

```json
[
  {
    "id": "desmos-list-id",
    "category": "Regressions (~)",
    "title": "Identity Constants with List Regression",
    "trigger": "Prompt says 'equivalent for all x' with unknown constants a, b, c.",
    "syntax": "x1 = [1...10]\n(a*x1 + 3)(2*x1 - b) ~ 6*x1^2 + c*x1 - 15",
    "verify": "Type LHS(x1) - RHS(x1) and confirm every residual equals 0.",
    "trap": "Avoid x1 values that make a denominator equal 0."
  }
]
```

---

## 2. Canonical `ProblemObject`, Upgraded 5-Step `wordScaffold` & `GradeResult` Schemas

Every call to `Engine.generate(skillId, seed, options)` returns a JSON-serializable `ProblemObject`:

```json
{
  "id": "U1.S1:84729",
  "skillId": "U1.S1",
  "unit": "U1",
  "seed": 84729,
  "surface": "desktop",
  "mode": "keypad",
  "variant": "neg_anchor_frac_slope",
  "itemId": null,
  "twinGroupId": null,
  "stimulus": null,
  "allowedTools": [],
  "readinessDomain": "A",
  "refresherId": "REF.SLOPE_INT",
  "promptText": "Write the equation of the line in slope-intercept form ($y = mx + b$) passing through $(-4, 1)$ with slope $m = -\\frac{1}{2}$:",
  "promptLatex": "\\text{Point: } (-4, 1), \\quad m = -\\frac{1}{2}",
  "svgData": null,
  "interactiveGraph": null,
  "answer": {
    "type": "linear_eq_2var",
    "canonical": "y = -1/2x - 1",
    "latex": "y = -\\frac{1}{2}x - 1",
    "variables": ["x", "y"],
    "meta": { "requiredForm": "slope_intercept" }
  },
  "answerCanonicalMobile": "y=-1/2x-1",
  "tolerance": null,
  "hints": [
    "Hint 1 (First Move): Substitute $x_1 = -4$, $y_1 = 1$, and $m = -\\frac{1}{2}$ into $y - y_1 = m(x - x_1)$.",
    "Hint 2 (Halfway Checkpoint): You should have $y - 1 = -\\frac{1}{2}(x + 4)$. Distribute and add $1$."
  ],
  "steps": [
    { "latex": "y - 1 = -\\frac{1}{2}(x - (-4))", "annotation": "Substitute $(-4, 1)$ and $m = -\\frac{1}{2}$." },
    { "latex": "y - 1 = -\\frac{1}{2}x - 2", "annotation": "Simplify $x - (-4) = x + 4$ and distribute." },
    { "latex": "y = -\\frac{1}{2}x - 1", "annotation": "Add $1$ to isolate $y$." }
  ],
  "misconceptions": [
    {
      "tag": "sign_flip_point_slope",
      "match": "y = -1/2x + 3",
      "feedback": "Check the sign inside parentheses: $x - (-4)$ simplifies to $(x + 4)$."
    }
  ],
  "choices": null,
  "wordScaffold": null
}
```

### Optional Sub-Payloads on `ProblemObject`
- **`stimulus`**: `{ id, type, title, bodyHtml, svgData, lineNumbers }`
- **`choices` (`N >= 2`)**: `[{ id, label, latex, isCorrect, misconceptionTag, feedback }]` — All choice labels/expressions within an item MUST be unique (zero duplicate choices), distractors SHOULD be balanced in character length so the correct answer has no visual length tell, and `latex` MUST be set **only** for pure math expressions (never copy plain-English sentences into `latex`; set `latex: null` and put prose with optional inline `$...$` math in `label`). Core UIs render choices through `Widgets.renderChoiceContent()`.
- **Upgraded 5-Step `wordScaffold` (Backward-Compatible v1.2.4 Schema — for skills where `LessonsData[id].hasWordScaffold === true`):** *All new v1.2.4 fields (`targetPrompt`, `targetQuantity`, `targetUnits`, `noisePhrases`, `cluePhrases[].mathPiece`, `concreteCheck`, `translationSteps`, `unitTrapCheck`) are optional so earlier 4-step cartridges continue rendering cleanly.*

```json
{
  "targetPrompt": "Step 1 — Read the final question first. What exact quantity are you solving for?",
  "targetQuantity": "Total cost for $h$ hours of repair work (in dollars)",
  "targetUnits": "dollars",
  "noisePhrases": ["'Last Tuesday' and 'licensed technician' are story background — ignore them."],
  "cluePhrases": [
    { "text": "$35 diagnostic fee", "role": "Starting / Fixed Value ($b$)", "mathPiece": "+ 35" },
    { "text": "$12 per hour", "role": "Rate per Unit ($m$)", "mathPiece": "12h" },
    { "text": "budget of at most $155", "role": "Upper Bound Constraint ($\\le$)", "mathPiece": "\\le 155" }
  ],
  "varPrompt": "Step 3 — What should the variable $h$ represent (with units)?",
  "varOptions": [
    { "label": "Number of hours worked (hours)", "correct": true },
    { "label": "Total repair bill (dollars)", "correct": false },
    { "label": "The $35 diagnostic fee (dollars)", "correct": false }
  ],
  "concreteCheck": {
    "prompt": "Anchor with a concrete number: if the repair takes $h = 2$ hours, what is the arithmetic cost?",
    "answer": "$35 + 12(2) = \\$59$ — notice $12$ multiplies the hours while $35$ is added once."
  },
  "translationSteps": [
    { "english": "Fixed $35 fee plus $12 per hour", "mathLatex": "12h + 35" },
    { "english": "at most $155", "mathLatex": "\\le 155" }
  ],
  "modelCanonical": "12h + 35 <= 155",
  "modelLatex": "12h + 35 \\le 155",
  "unitLabel": "hours",
  "sanityQuestion": "If the job takes $0$ hours, what should the cost be?",
  "sanityAnswer": "$35 (the diagnostic fee only)",
  "unitTrapCheck": "Did the question ask for hours or minutes? Check units before entering your final number."
}
```

- **`GradeResult` returned by `Engine.grade(problem, rawInput)`:** `{ status: "correct" | "needs_format" | "incorrect" | "invalid", nudgeCode, feedback, misconceptionTag, normalizedInput, counterexample }`. `status: "invalid"` and `"needs_format"` **never** penalize streak, rolling accuracy, or Leitner box.

---

## 2B. Assessment Section Gating (`AssessmentSection`), `FRQPacket` & `evalDist()` Schemas

- **`AssessmentSection`**: `[{ id, title, itemStart, itemEnd, allowedTools, timeLimitMinutes, lockOnAdvance, instructions }]` (`itemStart` and `itemEnd` are **1-based inclusive** contiguous indices covering `1..items.length`).
- **`scoreScale` (Optional on `CourseConfig.assessments[]`)**: `{ min, max, step, bandHalfWidth, scoredCount, label, anchors: [[ratio0, score0], ..., [1.0, max]] }` — Used by `study-desk.js` (`estimateScaledScore()`) to display estimated ACT (1–36) or SAT (200–800) score bands. `anchors[last][1]` MUST equal `scoreScale.max`.
- **`CourseConfig.features` Optional Hooks**: `diagnostic: { enabled, mode: "placement", seedsMastery }`, `testFormatToggle: true` (enables Desmos vs. Paper `meta.testFormat` filter), `referenceSheetId: "REF.SAT_REF_SHEET"` (mounts Reference Sheet drawer via `Engine.getRefresher()`).
- **`FRQPacket` (`Engine.generateFRQPacket(assessmentId, form)`)**: `{ id, assessmentId, form, title, subtitle, totalPoints, timeLimitMinutes, typedNotationGuide, sections: [{ id, title, allowedTools, timeLimitMinutes, questions: [{ number, title, role, points, promptText, promptLatex, svgData, parts: [{ label, promptText, promptLatex, workspaceHeightIn }], rubric: [{ part, maxPoints, criteria, epiScoring, exemplarLatex }] }] }], referencePages }`.
- **`Engine.evalDist(fnName, params)`**: Deterministic offline stats evaluator returning `{ ok: true, value, formatted }` or `{ ok: false, error }` for `normalCdf`, `invNormal`, `binomPmf`, `binomCdf`, `tCdf`, `invT`, `chiSqUpperCdf`.

---

## 3. Shared `svgData` Visual Primitives, `multi_select`, `window.LessonsData`, Canonical Widget Schemas & `Widgets.renderRichText()`

- **Shared `svgData` Types:** `"number-line"` (MUST emit `intervals[]`, never legacy `rays`), `"coord-plane"`, `"table"`, `"image"`, plus custom renderers registered via `Widgets.registerVisual(type, drawFn)`. All SVG fills/strokes strictly use CSS custom properties (`--svg-axis`, `--svg-grid`, `--svg-curve-primary`, `--svg-curve-secondary`, `--svg-error`).
- **Native `multi_select` Problem & Print Contract:**
  - Triggered when `choices` is empty/null and `problem.inputType === "multi_select"` (or non-empty `problem.multiSelectOptions[]`).
  - `multiSelectOptions`: array of strings (`["2", "3", "5", "9", "10", "none"]`) or option objects (`{ value, label, latex? }`) with unique case-insensitive `value`s.
  - Interactive UI: `Widgets.mountMultiSelect(hostEl, multiSelectOptions, initialValue, onChange)` renders toggle buttons in Study Desk Practice, Study Desk Assessments, and Mobile Drill (hiding the mobile numeric keypad dock). Selecting `"none"` clears other selections and vice versa; serialized value is comma-separated in option order.
  - Print Engine (`core/print-engine.js`): Renders a `"Select all that apply:"` cue followed by a monochrome (`#000000` on `#ffffff`, `break-inside: avoid`) `☐ <option>` checkbox grid. Answer Keys render `answer.latex` when present, or map comma-separated `answer.canonical` tokens against `multiSelectOptions` when `answer.latex` is omitted.
- **Canonical `window.LessonsData[skillId]`:** `{ id, unit, title, estimatedMinutes, prereqs, whyItMatters (>=35w), intuition (>=55w), keyRule, steps (3–5), microLabId, contrastCard, examples (>=2: annotated + predict), traps (>=1), errorDebugger, hasWordScaffold, refresherCard }` plus `window.LessonsData.WATCHOUT_LABELS`.
  - **Structured Lesson Objects (Supported in Study Desk & Print Engine):**
    - `keyRule`: string OR `{ label?, latex?, summary? }` *(legacy alias: `text` for `summary`)*.
    - `steps[]`: strings OR `{ title?, body?, latex? }` *(legacy alias: `text` for `body`)*.
    - `traps[]`: strings OR `{ title?, wrongLatex?, rightLatex?, text? }` *(legacy alias: `description` for `text`)*.
- **Canonical Reusable Lesson Widget Schemas (with Legacy Aliases):**
  - **`worked-example`:** Canonical: `{ title, prompt, promptLatex?, steps: [{ latex?, annotation }] }`. *(Legacy backward-compatible aliases: `label` -> `title`, `promptText` -> `prompt`, `step.note` / `step.text` -> `step.annotation`.)*
  - **`error-debugger`:** Canonical: `{ title?, prompt, promptLatex?, lines: [{ text?, latex? } | string], errorLineIndex, reasons: [{ label, correct }], counterexample, fixedLatex? }`. *(Legacy backward-compatible aliases: `line.isError` -> inferred `errorLineIndex`, `diagnoses` -> `reasons`, `testValue.note` / `proofText` / `correction` -> `counterexample`, `{ wrongStep, fix }` fallback.)*
  - **`contrast-card`:** Canonical: `{ title?, left: { title, latex?, summary }, right: { title, latex?, summary }, steps?: [{ leftLatex?, rightLatex?, note? }] }`. *(Legacy backward-compatible aliases: `side.text` -> `side.summary`, `{ leftTitle, leftBody, rightTitle, rightBody }`.)*
- **XSS-Safe `Widgets.renderRichText(targetEl, text)`:** Splits on `/(\$[^$]+\$)/g` (plus `$$display$$`, `**bold**`, `*italic*`, `` `code` ``, `\$` currency unescaping, and `looksLikeCurrencySpan()` guard), renders math spans with `window.katex.render(..., { throwOnError: false })`, and appends all prose strictly via `document.createTextNode()`. `looksLikeCurrencySpan()` strips LaTeX commands (`\\[a-zA-Z]+`) before counting English words so inline KaTeX containing 3+ LaTeX commands (e.g., `$\frac{1}{2} \implies x \neq 3 \checkmark$`) always renders as math while currency prose (e.g., `$45 and a shirt costs $20`) remains plain text. Plain user strings (`mentorNote.text`, `pin.note`) use `element.textContent` directly.
