# Prealgebra Cartridge Specification Summary (`courses/prealgebra/`)

**Course ID:** `prealgebra` · **Sync Prefix:** `PREA` · **Category:** Foundations  
**Platform Core Compatibility:** `v1.3.2` / `v4.2` (see root `docs/00`–`03`)  
**Dual-Track Policy:** The standalone Prealgebra GitHub Pages site remains untouched for existing learners; `courses/prealgebra/` is the canonical `learning.vebertdoesmath.com` cartridge.

---

## 1. Curriculum Structure (10 Units, 51 Skills, 60 Lessons)

| Unit | Title | Skills | Lesson Shard |
| :--- | :--- | :---: | :--- |
| `U0` | Core Skills Check | 4 | `lessons-u0-u2.js` |
| `U1` | Signed Numbers & Order of Operations | 5 | `lessons-u0-u2.js` |
| `U2` | Rational Numbers | 5 | `lessons-u0-u2.js` |
| `U3` | Algebraic Expressions & Structure | 5 | `lessons-u3-u5.js` |
| `U4` | Linear Equations in One Variable | 6 | `lessons-u3-u5.js` |
| `U5` | Linear Inequalities | 5 | `lessons-u3-u5.js` |
| `U6` | Ratios, Proportions & Percent Change | 5 | `lessons-u6-u9.js` |
| `U7` | Exponents, Roots & Scientific Notation | 5 | `lessons-u6-u9.js` |
| `U8` | Coordinate Plane & Linear Relationships | 6 | `lessons-u6-u9.js` |
| `U9` | Formula Geometry & Data | 5 | `lessons-u6-u9.js` |

---

## 2. Assessments & Spiraling

- **Diagnostic:** Disabled (`features.diagnostic.enabled: false`); `U0` serves as the Core Skills Check.
- **Assessments (14 total):** `U0`–`U9` unit checks, `CI1` (Units 1–3), `CI2` (Units 4–6 + Spiral), `CI3` (Units 7–9 + Spiral), and `FINAL` (Algebra I Readiness Assessment).
- **Spiral Schedule:** `intervalsDays: [1, 2, 5, 7]`, `includeUnit0InSpiral: true`, 3-item spiral tail on Unit 2+ checks, 25% print sheet spiral ratio, 70/30 mobile Leitner queue.
- **Scaled Score:** None (`scoreScale` omitted; percentage/mastery-based).

---

## 3. Calculator, Reference Sheet & Input Contracts

- **Mental / Paper Arithmetic Default:** `defaultTools: []`, `allowToolsInPractice: false`.
- **Targeted Upper-Unit Calculator Access:** Desktop `U9.S4` / `U9.S5` decimal items emit `allowedTools: ["scientific-calc"]`, which opens core's built-in offline scientific calculator directly (`CourseConfig.desmosUrl` is set to `https://www.desmos.com/scientific` but is only used if a course enables `"graphing-calc"`). Mobile `drill.html` strictly emits `allowedTools: []`.
- **Reference Sheet:** `features.referenceSheetId: "REF.PREALG_REF_SHEET"` (served by `Engine.getRefresher()`).
- **Native `multi_select`:** `U0.S2` (Divisibility rules) uses `inputType: "multi_select"` with `multiSelectOptions: ["2", "3", "5", "9", "10", "none"]` across Desktop Practice, Assessments, Mobile Drill, and monochrome Print Engine sheets.

---

## 4. Micro-Labs & Visual Renderers (`widgets-course.js`)

- **24 Interactive Micro-Labs:** `U0.M1`–`U0.M2`, `U1.M1`–`U1.M2`, `U2.M1`–`U2.M2`, `U3.M1`–`U3.M2`, `U4.M1`–`U4.M2`, `U5.M0`–`U5.M2`, `U6.M1`–`U6.M2`, `U7.M1`–`U7.M3`, `U8.M0`–`U8.M2`, `U9.M1`–`U9.M3`.
- **Visual Primitives:** `engine.js` normalizes `numberLine` items to core's canonical `number-line` (`intervals[]`) primitive. `widgets-course.js` registers CSS-tokenized visual renderers for `coordGrid`, `rightTriangle`, `circle`, `cylinder`, and `anglePair` (plus legacy `numberLine`).
