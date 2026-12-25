/**
 * The 5 in-drawer `Tips & Tricks` panels (Practice/Study only; strictly hidden in Exams, Mocks and Sprint).
 * Ported from the v1 cartridge; categories now name where each hack is first taught (SAT v2.0.5).
 */
import type { DesmosGuide } from "@vdm/contracts";

export const SAT_DESMOS_GUIDES: DesmosGuide[] = [
  {
    "id": "sat-desmos-shortcuts",
    "category": "Speed Shortcuts",
    "title": "Keyboard Shortcuts & Fraction Button",
    "trigger": "Any calculation, table, fraction answer, or trig problem in Desmos.",
    "syntax": "Add a table: type table (or press Ctrl+Alt+T)\nTilde for regression: Shift + ` (~)\nFraction or exponent: / for fractions, ^ for exponents\nRoots & absolute value: sqrt, cbrt, abs(...)\nInequalities & ranges: <=, >=, pi, {a <= x <= b}\nDecimal to fraction: click the circle-fraction icon on the left of the answer",
    "verify": "Click the magnifying glass (Zoom Fit) beside a table to see all points, and check the Wrench icon for Degrees vs. Radians.",
    "trap": "Desmos can open in Degrees or Radians. Check the Wrench icon every time, before typing any trig."
  },
  {
    "id": "sat-desmos-core-solve",
    "category": "Hack Pack 1 · Instant Solving",
    "title": "Swap Letters to x, Graph Systems & Use Tables",
    "trigger": "Solving 1-variable equations, systems like $Ax + By = C$, matching equivalent expressions, or testing whole-number values.",
    "syntax": "1-variable equation: change p, t, or n to x, then graph y = (left side) and y = (right side)\nSystem of equations: type both lines as-is, e.g. 3x - 5y = 14 and y = 2x^2 - 7\nMake a table: type f(x) = ..., then click Gear → Convert to Table\nTest an answer choice: plot (a, b) to see if it lands in the shaded region",
    "verify": "Click every gray dot (intersections, $x$-intercepts, vertex) and zoom out so you don't miss a second solution off-screen.",
    "trap": "Typing another letter like $3p + 7 = 19$ makes Desmos ask for a slider ($p = 1$) instead of solving — change $p$ to $x$, or use tilde (`~`)."
  },
  {
    "id": "sat-desmos-sliders-constants",
    "category": "Hack Pack 2 · Sliders & Constants",
    "title": "Sliders for Unknown Constants (k) & Moving Points",
    "trigger": "Problems with an unknown constant $k$ (no solution, infinitely many solutions, tangent parabola) or choices like $(r, 3 - 3r)$.",
    "syntax": "Add a slider: type kx + 4y = 12 and 6x + 8y = 15, then click Add Slider k\nDrag slider k: parallel = 0 solutions, overlapping = infinite, touching once = tangent\nCheck a formula choice: plot (r, 3 - 3r) and add slider r\nRestrict to positive values: add {x >= 0} at the end",
    "verify": "Slide $r$ to a few different numbers to make sure the dot stays on the line, or zoom in to confirm a tangent touches at only 1 gray dot.",
    "trap": "Sliders default to $[-10, 10]$, which can hide larger answers — click the $-10$ or $10$ on the slider to widen the range or set step $= 1$."
  },
  {
    "id": "sat-desmos-regressions",
    "category": "Hack Pack 3 · Regression (~)",
    "title": "Direct Solve, Curve Fitting & Matching Constants",
    "trigger": "Off-screen solutions, tables of points, \"true for all $x$\" constant problems, or quick 2-equation systems.",
    "syntax": "Solve without zooming: (left side with x1) ~ (right side with x1) {x1 > 0}\nFit a line to a table: y1 ~ m*x1 + b\nFit a parabola to a table: y1 ~ a(x1 - h)^2 + k\nFit an exponential: y1 ~ a*b^(x1) + c\n\"True for all x\" constants: x1 = [1...10], then (left side with x1) ~ (right side with x1)\nSolve 2 equations at once: [2x1 + 3y1, x1 - y1] ~ [12, 4]\nTest all 4 choices at once: L = [A, B, C, D], then f(L)",
    "verify": "For \"true for all $x$\" problems, check that $R^2 = 1$ (or subtract `left side - right side` and confirm every value is $0$).",
    "trap": "Never use plain $x$ or $y$ with `~` — always add a number like `x1`, `y1` (or a letter like `p`), and check that residuals are $0$ so you don't trust a fake fit."
  },
  {
    "id": "sat-desmos-utilities-selector",
    "category": "Hack Pack 4 · Utilities & Shortcuts",
    "title": "Circles, Frequency Tables, Percents & When to Skip Desmos",
    "trigger": "Expanded circle equations, frequency tables (mean/median/SD), percent word problems, or 3-second mental shortcuts.",
    "syntax": "Click a circle's top and bottom: x^2 + y^2 - 6x + 4y = 12\nCenter from those points: midpoint((3,3),(3,-7))\nRadius from those points: distance((3,3),(3,-7))/2\nValues and how many of each: D = repeat([1,2,3],[4,7,2])\nFrequency table stats: mean(D), median(D) or stdev(D)\nFind a missing value: mean([12, 15, 19, x1]) ~ 16\nPercent sentences: 162% of 405  or  p% of 80 ~ 52",
    "verify": "Skip Desmos for 3-second hand shortcuts: sum/product of roots ($-b/a$, $c/a$), parallel ratio ($a_1/a_2 = b_1/b_2$), \"in terms of\" rearranging, $\\sin x = \\cos(90^\\circ - x)$, and survey/experiment scope.",
    "trap": "`stdev(L)` is sample SD and `stdevp(L)` is population SD — when comparing two datasets on the SAT, use the same one on both."
  }
];
