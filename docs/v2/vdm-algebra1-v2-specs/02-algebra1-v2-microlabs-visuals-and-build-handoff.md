# Algebra 1 v2 Micro-Labs, Visuals, Kernel Delta & Build Handoff (`02-algebra1-v2-microlabs-visuals-and-build-handoff.md`)

**Cartridge:** `courses/algebra1/`
**Dependencies:** `01-algebra1-v2-architecture-and-curriculum.md`, `packages/contracts/src/{lesson,visual,cartridge}.ts`, `packages/math-kernel/src/equivalence/{format,grade}.ts`

---

## 1. Strict `LessonSchema` Contract (`courses/algebra1/lessons/u1.ts`–`u9.ts`)

Every one of the 52 lessons is validated against `LessonSchema.strict()` (no v1 legacy aliases) and lazy-loaded per unit:
* `whyItMatters`: $\ge 35$ words (independent-study voice; zero classroom jargon such as *homework*, *classroom*, *teacher mode*, *remediation*).
* `intuition`: $\ge 55$ words.
* `keyRule`: `{ label?, latex?, summary }`.
* `steps`: 3–5 concrete procedural steps (`{ title, body, latex? }`).
* `examples`: $\ge 2$ `worked-example` widgets.
* `traps`: $\ge 1$ `TrapSchema` entry (`wrongLatex` vs. `rightLatex`).
* `errorDebugger`: **Required on all 52 lessons** (WWC Rec. 1 across the full course, upgraded from 18 in v1).
* `contrastCard` or `microLabId`: Every skill has either a Micro-Lab (14 skills) or a `contrastCard` (38 skills).
* `hasWordScaffold`: `true` on the 11 modeling skills (`U1.S4`, `U1.S5`, `U2.S6`, `U3.S4`, `U3.S6`, `U4.S3`, `U4.S5`, `U6.S5`, `U7.S3`, `U8.S5`, `U9.S3`, `U9.S4` — 12 total with `U9.S4`).

---

## 2. 14 Click-First Preact Micro-Labs (`courses/algebra1/microlabs/u1.tsx`–`u9.tsx`)

All 14 labs implement `MicroLab` (`mount(container, { seed, onComplete }) => cleanup`) and enforce `AGENTS.md` §4:
* **Click-first controls (no dragging):** Steppers, chip selectors, and toggle buttons sized for touch targets on a 390 px phone.
* **3 curated missions** per lab that call `onComplete()` when finished.
* **Live takeaway** inside an `aria-live="polite"` strip + a **collapsed "Try Your Own Numbers" drawer**.
* **Color & token safety:** Zero hex colors; use only `--svg-axis`, `--svg-grid`, `--svg-curve-primary`, `--svg-curve-secondary`, `--svg-error`, and never rely on color alone (pair with labels/dashed patterns).

| Lab ID | Unit Chunk | Skill | Name | Click-First Mechanic & 3 Missions |
| :--- | :--- | :--- | :--- | :--- |
| `U1.M1` | `u1.tsx` | `U1.S1` | Point-Slope Pivoting Line | Anchor $(x_1,y_1) \in [-6,6]^2$ steppers + slope chips $\{-3,-2,-\frac{1}{2},\frac{1}{2},\frac{2}{3},2,3\}$; color-codes $(x-(-4)) \to (x+4)$ alongside $y=mx+b$. |
| `U1.M2` | `u1.tsx` | `U1.S6` | Absolute-Value Distance Bar | Center $c \in [-6,6]$ & distance $d \in [-2,6]$ steppers on $[-12,12]$; includes $d<0$ (`NO_SOLUTION`) trap. |
| `U2.M1` | `u2.tsx` | `U2.S1` | Systems Intersection Explorer | Two-line $(m,b)$ steppers on $[-8,8]^2$; missions cover 1 intersection, parallel ($\emptyset$), and coincident ($\infty$) with live plug-in verification. |
| `U2.M2` | `u2.tsx` | `U2.S5` | Feasible Region Shader | Solid/dashed toggle, shade-side toggle, clickable test-point chips (incl. $(0,0)$ and a dashed-boundary trap). |
| `U3.M1` | `u3.tsx` | `U3.S2` | Domain–Range Shadow Slicer | Toggle vertical ($x$-axis) and horizontal ($y$-axis) projection shadows + open/closed endpoint buttons to build interval notation live. |
| `U3.M2` | `u3.tsx` | `U3.S5` | Absolute-Value & Piecewise Shifter | $a,h,k$ steppers for $a\|x-h\|+k$ + toggle to 2-branch piecewise boundary check. |
| `U4.M1` | `u4.tsx` | `U4.S2` | Exponential Growth & Decay Explorer | $a \in \{1..6\}$ and $b \in \{\frac{1}{4},\frac{1}{2},1,2,3\}$ chips + live ratio table ($\times b$) and dashed asymptote $y=0$. |
| `U4.M2` | `u4.tsx` | `U4.S5` | Linear vs. Exponential Race | Stepper $x \in [0,15]$ comparing $L(x)=20x+100$ vs. $E(x)=5\cdot 1.5^x$ with live $\Delta y$ vs. ratio badges. |
| `U5.M1` | `u5.tsx` | `U5.S4` | Interactive Area Model (Expand & Factor) | Clickable factor-pair chips $(p,q)$ filling a $2\times2$ area box ($x^2, px, qx, pq$) with honest mismatch feedback ($x^2-5x+6$ vs. $x^2-5x-6$). |
| `U6.M1` | `u6.tsx` | `U6.S2` | Quadratic 3-Form Inspector | $a,h,k$ steppers + 3 highlight buttons (*Vertex*, *y-Intercept*, *Zeros*) illuminating the matching numbers across Standard, Vertex, and Factored forms. |
| `U7.M1` | `u7.tsx` | `U7.S2` | Completing-the-Square Tile Lab | 3 click-first buttons (*Split $b$ in Half* $\to$ *Rotate Half* $\to$ *Drop Missing Corner $(b/2)^2$*) updating both sides of the equation simultaneously. |
| `U7.M2` | `u7.tsx` | `U7.S4` | Discriminant Root Counter | Vertical shift stepper $c \in [-6,6]$ on $y=x^2-4x+c$ with live $\Delta=b^2-4ac$ gauge crossing 2 $\to$ 1 $\to$ 0 real roots. |
| `U8.M1` | `u8.tsx` | `U8.S1` | Radical Square-Factor Extractor | Clickable factor-split chips for $\sqrt{72}$, $\sqrt{96}$, $\sqrt{48x^5}$; picking $4\times 18$ runs honestly and nudges *"18 still hides 9!"*. |
| `U9.M1` | `u9.tsx` | `U9.S4` | Line-of-Best-Fit & Residual Inspector | Fine $m,b$ steppers over 8 scatter points with synced vertical residual bars ($e=y-\hat{y}$), live SSR readout, and residual plot below. |

---

## 3. Declarative Visuals (`courses/algebra1/visuals.ts`)

* **Built-in `VisualSpec` primitives:**
  * `number-line`: Always emit `intervals[]` (never v1 `rays`).
  * `coord-plane`: Pre-sample all lines, parabolas, absolute-value V-graphs, and exponentials deterministically into `curves[]` and half-plane `regions[]`.
  * `table`: Used for rate-of-change, exponential ratio, and sequence tables.
* **Custom `SvgNode` renderers (`visuals.ts`, never raw HTML strings):**
  * `alg1-box-plot`: Horizontal box-and-whisker plot with outlier dots and number-line ticks (`U9.S1`).
  * `alg1-dot-plot`: Paired or single stacked dot plot for spread/SD comparison (`U9.S1`, `U9.S2`).
  * `alg1-scatter-residual`: Scatter plot with optional trend line + synced residual panel (`U9.S4`, `U9.S5`).
  * *(Two-way frequency tables in `U9.S3` use the built-in `table` `VisualSpec`.)*

---

## 4. Required `@vdm/math-kernel` Additions & CAS Note

Before building `courses/algebra1/engine.ts`, land two small additions in `packages/math-kernel/src/equivalence/`:

1. **Factored-form nudges (`format.ts` + `grade.ts`):**
   * Add `RequiredForm`: `"factored_complete"` and `"factored_gcf"`.
   * Add `FormatNudge`: `"factor_completely"` and `"factor_out_gcf"`.
   * When `gradeExpression()` confirms algebraic equivalence and `requiredForm` is `"factored_complete"` or `"factored_gcf"`, check the student's AST against `FactoredPoly` so unfactored GCFs or remaining difference-of-squares return non-penalizing `status: "needs_format"`.
2. **`"PRIME"` sentinel (`grade.ts`):**
   * Extend `classifySentinel()` with `"PRIME"` matching `"prime"`, `"irreducible"`, `"cannot be factored"`, `"not factorable"` for `U5.S6`.

### Onboard CAS Note (CortexJS Compute Engine)
If `@cortex-js/compute-engine` is added to the shared core for Algebra 1+, isolate it behind a **lazy dynamic `import()`** (e.g., `packages/core/cas/` or a lazy entry in `@vdm/math-kernel`) with its own vendor budget in `tests/build/budget.test.ts` (never statically imported by the initial route or precached in `sw.ts`), keeping `@vdm/math-kernel`'s deterministic prober as the synchronous, zero-latency default for Drill and basic checks.

---

## 5. Phased Build & Verification Gate

1. **Phase A0 (Platform Prep):** Reconcile `conceptId` drift across `prealgebra`, `sat-math`, and `act-math` per `docs/v2/concept-id-taxonomy.md`; land the two `@vdm/math-kernel` additions + Vitest unit tests.
2. **Phase A1 (Config & Engine):** Build `courses/algebra1/{curriculum.ts, config.ts, watchouts.ts, visuals.ts, engine.ts, index.ts}` with `devOnly: true` in `courses/registry.ts`; add 100-seed determinism, Drill `allowedTools: []`, choice-hygiene, and assessment-blueprint tests in `tests/algebra1/`.
3. **Phase A2 (Lessons & Micro-Labs):** Author `lessons/u1.ts`–`u9.ts` (52 strict-validated lessons) and `microlabs/u1.tsx`–`u9.tsx` (14 click-first labs); add TSX-importing tests under `tests/ui/`.
4. **Phase A3 (Promote to Production):** Move `algebra1` to `LIVE_COURSES` in `courses/registry.ts` and `PRODUCTION_COURSES` in `vite.config.ts`.

**Mandatory Exit Gate (every phase):**
```bash
npm run typecheck && npx vitest run && npm run build
```
All three must pass, including `tests/build/budget.test.ts` and `tests/build/dist.test.ts`.
