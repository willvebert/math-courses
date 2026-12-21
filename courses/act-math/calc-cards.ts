/**
 * Calculator cards for the 12 ACT calculator moves (`04` §5). Each card has a Desmos path (the ACT testing build) and a
 * handheld path (TI-84 family), and a status: `official` (stated in ACT policy or the Desmos ACT guide), `standard`
 * (a core Desmos feature not listed as disabled), `verified` (checked on the ACT testing build; date in the note) or
 * `verify` (must be checked before it is taught as a test-day move; the lesson says so).
 * A move is first taught in the lesson of the skill whose `calcMoves` lists it.
 */
export type CalcStatus = "official" | "standard" | "verified" | "verify";

export interface CalcCard {
  title: string;
  when: string;
  desmos: readonly string[];
  handheld: readonly string[];
  status: CalcStatus;
  note: string;
}

export const CALC_CARDS: Readonly<Record<string, CalcCard>> = {
  C1: {
    title: "Mode check: degrees",
    when: "Before any trig problem, confirm the calculator is in degrees.",
    desmos: ["Type sin(30).", "A result of 0.5 means degrees. A result near -0.988 means radians."],
    handheld: ["Press MODE.", "Select Degree on the angle row and press ENTER."],
    status: "official",
    note: "Degrees are the default on the ACT testing build. Check anyway: it takes five seconds."
  },
  C2: {
    title: "Evaluate and store",
    when: "Use it for arithmetic you would otherwise do twice, or for a value you need in two places.",
    desmos: ["Type an expression on its own line to see its value.", "Store a value with a = 3.5, then use a inside later lines."],
    handheld: ["Type the expression on the home screen and press ENTER.", "Store with STO then a letter, for example 3.5 STO A."],
    status: "standard",
    note: "A core Desmos feature. Stored letters keep their value until you change the line."
  },
  C3: {
    title: "Split-graph solve",
    when: "An equation has x on both sides and the first step is not obvious.",
    desmos: ["Graph y equals the left side on one line and y equals the right side on the next.", "Tap the point where they cross and read its x-coordinate."],
    handheld: ["Press Y= and enter both sides as Y1 and Y2.", "Press 2nd TRACE, choose 5: intersect, and press ENTER three times."],
    status: "standard",
    note: "The x-coordinate of the crossing is the solution. Check by substituting it back."
  },
  C4: {
    title: "Gray dots: zeros, vertex, intercepts",
    when: "A question asks about where a graph crosses an axis, or about its highest or lowest point.",
    desmos: ["Graph the function.", "Tap the curve near the point you want: zeros, the vertex, intercepts and intersections show as gray dots."],
    handheld: ["Graph the function.", "Press 2nd TRACE and choose zero, minimum, maximum or intersect."],
    status: "standard",
    note: "Tap a gray dot to see its coordinates; tap again to keep them on screen."
  },
  C5: {
    title: "Slider constants",
    when: "A problem has an unknown constant and you can test its effect quickly.",
    desmos: ["Type the expression with the constant, for example y = a x + 2.", "Accept the offer to add a slider for a, then sweep it."],
    handheld: ["There is no slider. Test two or three values of the constant by hand and compare."],
    status: "standard",
    note: "Use a slider to see what a constant does, then confirm algebraically."
  },
  C6: {
    title: "Define and evaluate a function",
    when: "A question asks for f(3), f(g(2)) or a repeated evaluation of the same rule.",
    desmos: ["Type f(x) = followed by the rule.", "On a new line type f(3), or f(g(2)) after defining g the same way."],
    handheld: ["Press Y= and enter the rule as Y1.", "Press VARS, choose Y-VARS, Function, and type Y1(3)."],
    status: "standard",
    note: "Defining the function once saves retyping the rule."
  },
  C7: {
    title: "Table of values",
    when: "A rule or sequence needs several values, or you want to see where a pattern changes.",
    desmos: ["Type the rule as a function of x.", "Open its table from the line's menu and read the values."],
    handheld: ["Press Y= and enter the rule.", "Press 2nd GRAPH for the table."],
    status: "verified",
    note: "Checked on the ACT testing build on 2026-12-20: tables work for rules and sequences."
  },
  C8: {
    title: "List statistics",
    when: "A question gives a data list and asks for the mean, median, standard deviation or quartiles.",
    desmos: ["Store the data as a list, for example L = [3, 7, 7, 9].", "Type mean(L), median(L), stdev(L) or quartile(L, 1)."],
    handheld: ["Press STAT, choose Edit and enter the list in L1.", "Press STAT, choose CALC, then 1-Var Stats."],
    status: "official",
    note: "mean, median, stdev and quartile are allowed. mad, cov and covp are disabled."
  },
  C9: {
    title: "Number tools",
    when: "A question needs a combination, permutation, factorial, greatest common factor, least common multiple or remainder.",
    desmos: ["Type nCr(8, 3), nPr(8, 3) or 8! for counting.", "Type gcd(12, 18), lcm(12, 18) or mod(17, 5) for number properties."],
    handheld: ["Press MATH, choose PRB for nCr, nPr and !.", "Press MATH, choose NUM for gcd and lcm."],
    status: "verified",
    note: "Checked on the ACT testing build on 2026-12-20: nCr, nPr, !, gcd, lcm and mod all work."
  },
  C10: {
    title: "Trig in degrees, reciprocals",
    when: "A trig question uses cosecant, secant or cotangent, or mixes degrees and radians.",
    desmos: ["Confirm degrees with sin(30) = 0.5.", "csc, sec and cot are disabled: type 1/sin(x), 1/cos(x) and 1/tan(x)."],
    handheld: ["Set MODE to Degree.", "Use the x^-1 key for the reciprocal: (sin(30))^-1."],
    status: "official",
    note: "The Desmos ACT guide lists csc, sec and cot as disabled."
  },
  C11: {
    title: "Circles and geometry functions",
    when: "A question gives a circle equation, or asks for a distance or midpoint between two points.",
    desmos: ["Type a circle equation such as (x - 2)^2 + (y + 1)^2 = 9 to draw it.", "Use distance((1, 2), (4, 6)) and midpoint((1, 2), (4, 6))."],
    handheld: ["Only standard form works: solve for y and graph both halves.", "Compute distance and midpoint by hand with the formulas."],
    status: "verified",
    note: "Checked on the ACT testing build on 2026-12-20: implicit circles, distance() and midpoint() work."
  },
  C12: {
    title: "Regression with the tilde",
    when: "A question gives a table of data and asks for a line of best fit or a prediction.",
    desmos: ["Enter the x-values as a list and the y-values as a list.", "Type y1 ~ m x1 + b and read m, b and the residuals."],
    handheld: ["Press STAT, choose Edit and enter both lists.", "Press STAT, choose CALC, then LinReg."],
    status: "verified",
    note: "Checked on the ACT testing build on 2026-12-20: m, b, R² and residuals all display."
  }
};

/** Move ids in teaching order. */
export const CALC_MOVE_IDS: readonly string[] = Object.keys(CALC_CARDS);
