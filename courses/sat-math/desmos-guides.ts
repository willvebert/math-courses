/**
 * The 5 in-drawer `Tips & Tricks` panels (Practice/Study only; strictly hidden in Exams, Mocks and Sprint).
 * Ported from the v1 cartridge; categories now name where each hack is first taught (SAT v2.0.5).
 */
import type { DesmosGuide } from "@vdm/contracts";

export const SAT_DESMOS_GUIDES: DesmosGuide[] = [
  {
    "id": "sat-desmos-shortcuts",
    "category": "Speed Shortcuts",
    "title": "Keyboard Speed Shortcuts & Wrench/Fraction Controls",
    "trigger": "Any calculation, table entry, domain restriction, or decimal-to-fraction conversion in Bluebook Desmos.",
    "syntax": "Ctrl+Alt+T (or type table) -> Insert (x1, y1) table\nShift+` (~) -> Regression tilde | / -> Fraction | ^ -> Exponent\nsqrt, cbrt, abs(...), <=, >=, pi, {a <= x <= b}\nClick circle-fraction icon on left of decimal output for exact a/b",
    "verify": "Use Zoom Fit (magnifying glass beside table) and check Wrench Icon for Degrees vs. Radians.",
    "trap": "Bluebook Desmos resets to Degrees on every reload — always check the wrench before typing radian trig."
  },
  {
    "id": "sat-desmos-core-solve",
    "category": "Hack Pack 1: Instant Solving (first taught U0.S4)",
    "title": "Variable Swap, Implicit Systems, Tables & Overlap",
    "trigger": "Solving 1-variable equations, Ax + By = C or nonlinear systems, equivalent expressions, or integer thresholds.",
    "syntax": "Replace p, t, n -> x, then graph y = LHS and y = RHS\nImplicit systems: type 3x - 5y = 14 and y = 2x^2 - 7 verbatim\nDefine f(x) = ..., then Gear -> Convert to Table\nPlot choice coordinates (a, b) on inequality graphs",
    "verify": "Click every gray dot (intersections, zeros, vertex) and pan/zoom so no second root is off-screen.",
    "trap": "Typing a non-x letter like 3p + 7 = 19 prompts a slider p = 1 instead of solving — rename to x or use tilde (~)."
  },
  {
    "id": "sat-desmos-sliders-constants",
    "category": "Hack Pack 2: Sliders & Constants (first taught U1.S4)",
    "title": "Sliders, Unknown Constants (k) & Parametric Tracing",
    "trigger": "No-solution / infinite-solution linear systems, tangent parabolas, or parametric choice forms like (r, 3 - 3r).",
    "syntax": "kx + 4y = 12 and 6x + 8y = 15 -> Add Slider k\nSweep k until parallel (0 sol), overlap (inf sol), or tangent (1 pt)\nParametric choices: plot (r, 3 - 3r) with slider r\nContext bounds: append {x >= 0}",
    "verify": "Confirm the dot rides along the line for multiple slider values, or confirm tangency touches at exactly 1 gray dot.",
    "trap": "Default slider bounds [-10, 10] can hide larger constant answers — click the slider endpoints to widen bounds or set step = 1."
  },
  {
    "id": "sat-desmos-regressions",
    "category": "Hack Pack 3: Regression with ~ (U1.S1, U1.S2, U2.S1, U3.S2)",
    "title": "Tilde Direct-Solve, Auto-Fit, List Identity & Bracket Systems",
    "trigger": "Off-screen roots, tables of points, 'true for all x' constant identities, or 2-3 equation constant systems.",
    "syntax": "Direct solve (zero zoom): LHS(x1) ~ RHS(x1) {x1 > 0}\nTable fit: y1 ~ m*x1 + b | y1 ~ a(x1-h)^2 + k | y1 ~ a*b^{x1} + c\nIdentity constants: x1 = [1...10], then LHS(x1) ~ RHS(x1)\nBracket system: [2x1 + 3y1, x1 - y1] ~ [12, 4]\nChoice list test: L = [A, B, C, D], then f(L)",
    "verify": "For identities, type LHS(x1) - RHS(x1) and confirm every entry equals 0 (and R^2 = 1).",
    "trap": "Never use plain x or y in a tilde (~) regression — add a subscript (x1, y1) or parameter letter, and always check residuals for fake least-squares fits."
  },
  {
    "id": "sat-desmos-utilities-selector",
    "category": "Hack Pack 4: Utilities & When to Put Desmos Down (U6.S3, U7.S1, U9.S1)",
    "title": "Implicit Circles, Frequency Stats, Percents & When to Put Desmos Down",
    "trigger": "Expanded circle equations, frequency-table mean/median/SD, percent sentences, or fast mental-shortcut items.",
    "syntax": "Circle: type x^2 + y^2 + Dx + Ey = F; click top/bottom A, B -> midpoint(A,B), distance(A,B)/2\nFreq table: D = repeat(V, F) -> mean(D), median(D), stdev(D)\nMissing mean: mean([12, 15, 19, x1]) ~ 16\nPercents: 162% of 405 | p% of 80 ~ 52",
    "verify": "Put Desmos DOWN for 3-sec hand shortcuts: Vieta -b/a and c/a, parallel ratio a1/a2 = b1/b2, literal 'in terms of', cofunction sin x = cos(90-x), and scope of inference.",
    "trap": "Remember stdev(L) is sample SD while stdevp(L) is population SD; for SAT comparisons, use the same function on both sets."
  }
];
