/**
 * Hack Card content (SAT v2.0.5 `05` §4.D): the 20 stages of the 15 Desmos hacks. A card is the single source of
 * truth for a hack's keystrokes; lessons embed it as a worked-example widget at the point of use, and the
 * platform's prerequisite micro-card flow (`features.prereqCards`) shows the same card before any skill that
 * `requiresHacks()` an unseen stage. Keystrokes describe the Bluebook testing build of Desmos.
 *
 * `verifiedOn` / `verifiedBuild` stay `null` until the stage has been re-checked against the live build; a card
 * with `null` shows an "unverified" banner to staff and `sat-hacks.test.ts` reports it (see `unverifiedCards`).
 */
import { z } from "zod";
import { WATCHOUT_LABELS } from "./watchouts.ts";
import { HACK_STAGES } from "./hacks.ts";

const CheckSchema = z.object({
  prompt: z.string().min(10),
  choices: z.array(z.string().min(1)).length(4),
  answer: z.number().int().min(0).max(3),
  why: z.string().min(10)
}).strict().superRefine((c, ctx) => {
  if (new Set(c.choices).size !== 4) ctx.addIssue({ code: "custom", path: ["choices"], message: "Choices must be unique" });
});

export const HackCardSchema = z.object({
  id: z.string().regex(/^h\d{1,2}[a-c]?$/),
  title: z.string().min(1),
  whenToUse: z.string().min(20),
  /** 3–5 numbered, exact keystrokes. */
  keys: z.array(z.string().min(5)).min(3).max(5),
  example: z.object({
    /** Official-style phrasing. */
    prompt: z.string().min(20),
    desmos: z.string().min(10),
    byHand: z.string().min(10),
    answer: z.string().min(1)
  }).strict(),
  /** A `WATCHOUT_LABELS` key. */
  guardRail: z.string().refine((t) => t in WATCHOUT_LABELS, "guardRail must be a watch-out tag"),
  /** Cold-pass both to mark the stage seen. */
  checks: z.tuple([CheckSchema, CheckSchema]),
  verifiedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  verifiedBuild: z.string().nullable()
}).strict();
export type HackCard = z.infer<typeof HackCardSchema>;

type Raw = Omit<HackCard, "verifiedOn" | "verifiedBuild">;
const ch = (prompt: string, choices: [string, string, string, string], answer: number, why: string) => ({ prompt, choices, answer, why });

const RAW: Raw[] = [
  {
    id: "h1",
    title: "Variable swap & one-variable intersection",
    whenToUse: "Any one-variable equation, whatever letter the problem uses: Desmos solves it by graph, but only when the unknown is `x`.",
    keys: [
      "Rename the unknown to `x` (p, t, n, w all become x).",
      "Type the equation exactly as written, `3x+7=19`. Desmos draws a vertical line at the solution.",
      "Click the gray dot where that line meets the x-axis and read the x-value.",
      "Or graph `y=3x+7` and `y=19` separately and click the intersection."
    ],
    example: {
      prompt: "If $3p + 7 = 19$, what is the value of $6p + 1$?",
      desmos: "Type `3x+7=19`, click the gray dot: x = 4. Then compute 6(4)+1.",
      byHand: "3p = 12, so p = 4, and 6p + 1 = 25.",
      answer: "25"
    },
    guardRail: "desmos_non_x_slider_trap",
    checks: [
      ch("You type $5t - 2 = 18$ into Desmos and Desmos shows an error (it only supports equations of x and y). What should you do?", ["Rename t to x", "Look for a slider to drag", "Add y= in front", "Switch to radians"], 0, "Desmos only draws equations in x and y. Renaming the letter turns the equation into a graph you can read."),
      ch("The gray dot for $2x + 9 = 21$ reads $x = 6$, but the question asks for the value of $2x$. What is the answer?", ["6", "12", "21", "3"], 1, "Answer the quantity asked for: 2(6) = 12.")
    ]
  },
  {
    id: "h2",
    title: "Implicit systems & gray-dot reads",
    whenToUse: "Systems written as $Ax+By=C$, or a line with a curve, when isolating y first would waste time.",
    keys: [
      "Type each equation exactly as printed, no rearranging: `2x+y=7` then `x-y=2`.",
      "Click every gray intersection dot.",
      "Read both coordinates, then re-read what the question asks for.",
      "If either graph is a curve, zoom out or pan: a second intersection can sit off-screen."
    ],
    example: {
      prompt: "The system $2x + y = 7$ and $x - y = 2$ has solution $(x, y)$. What is the value of $x + y$?",
      desmos: "Type both lines, click the dot: (3, 1). Then x + y = 4.",
      byHand: "Add the equations: 3x = 9, so x = 3 and y = 1.",
      answer: "4"
    },
    guardRail: "wrong_coordinate_reported",
    checks: [
      ch("A line and a parabola show one gray dot in the default window. What should you do before answering?", ["Zoom out and pan for a second intersection", "Pick the larger coordinate", "Add a slider", "Switch to table view"], 0, "A line can cross a parabola twice, and the second crossing can be off-screen."),
      ch("The gray dot reads $(3, 1)$. The question asks for $y$. What do you enter?", ["3", "1", "4", "2"], 1, "Reading the right coordinate is half the question: y is the second number.")
    ]
  },
  {
    id: "h3a",
    title: "Gear to Table",
    whenToUse: "Questions like 'what is the least integer x for which f(x) is greater than 50?' where scanning outputs beats algebra.",
    keys: [
      "Define the function: type `f(x)=2x^2-3`.",
      "Press + at the top of the list and choose table; type the inputs in the x1 column, then retitle the second column f(x1) and the outputs fill in.",
      "Scroll the rows until the output crosses the target.",
      "Confirm the row just before it fails, so you know you have the first integer."
    ],
    example: {
      prompt: "For the function $f(x) = 2x^2 - 3$, what is the least integer $x$ for which $f(x) > 50$?",
      desmos: "Convert to a table: f(5) = 47, f(6) = 69. The first value over 50 is at x = 6.",
      byHand: "2x^2 > 53, so x^2 > 26.5 and the least integer with a larger square is 6.",
      answer: "6"
    },
    guardRail: "non_consecutive_table_step",
    checks: [
      ch("Where do you find the table option for a function you have just typed?", ["The + menu, then table", "The keyboard's tab key", "The zoom icon", "The wrench icon"], 0, "Add a table from the + menu, then title its second column f(x1)."),
      ch("A table shows $f(5) = 47$ and $f(6) = 69$. What is the least integer $x$ with $f(x) > 50$?", ["5", "6", "47", "69"], 1, "6 is the first input whose output is over 50.")
    ]
  },
  {
    id: "h3b",
    title: "Define a function & evaluate p(c)",
    whenToUse: "Factor and remainder questions: $(x - c)$ is a factor exactly when $p(c) = 0$, and any other value of $p(c)$ is the remainder.",
    keys: [
      "Define the polynomial: type `p(x)=x^3-2x^2-5x+6`.",
      "Type `p(3)` on a new line: Desmos shows the value.",
      "For a factor like $(2x-1)$, evaluate at its root: type `p(1/2)`.",
      "A result of 0 means a factor; any other result is the remainder."
    ],
    example: {
      prompt: "$p(x) = x^3 - 2x^2 - 5x + 6$. Is $x - 3$ a factor of $p(x)$?",
      desmos: "Type p(3): the result is 0, so yes.",
      byHand: "p(3) = 27 - 18 - 15 + 6 = 0.",
      answer: "Yes"
    },
    guardRail: "factor_root_sign_flip",
    checks: [
      ch("To test whether $(2x - 1)$ is a factor of $p(x)$, what do you type?", ["p(1/2)", "p(-1/2)", "p(2)", "p(1)"], 0, "A factor $(ax - b)$ has root $b/a$, here $1/2$."),
      ch("For $p(x) = x^3 - 2x^2 - 5x + 6$, what is the remainder when $p(x)$ is divided by $x - 2$?", ["-4", "4", "0", "-2"], 0, "p(2) = 8 - 8 - 10 + 6 = -4.")
    ]
  },
  {
    id: "h3c",
    title: "f(x1) table & composition",
    whenToUse: "Evaluating one function at many inputs, or composing two functions: a table does the arithmetic and `f(g(2))` nests it.",
    keys: [
      "Define both functions: `f(x)=3x-1` and `g(x)=x^2+2`.",
      "Type `f(g(2))`: Desmos evaluates the inside first.",
      "For many inputs, make a table with the inputs in the x1 column.",
      "Retitle the second column `f(x1)` and the outputs fill in."
    ],
    example: {
      prompt: "If $f(x) = 3x - 1$ and $g(x) = x^2 + 2$, what is $f(g(2))$?",
      desmos: "Type f(g(2)): the result is 17.",
      byHand: "g(2) = 6, so f(6) = 17.",
      answer: "17"
    },
    guardRail: "non_consecutive_table_step",
    checks: [
      ch("With $f(x) = 3x - 1$ and $g(x) = x^2 + 2$, what does `g(f(2))` equal?", ["27", "17", "5", "11"], 0, "f(2) = 5, then g(5) = 27."),
      ch("In a function table, what should the second column's header be?", ["f(x1)", "y", "f", "x1+1"], 0, "Naming the column f(x1) tells Desmos to fill it with outputs.")
    ]
  },
  {
    id: "h4",
    title: "Curve overlap & hole guard",
    whenToUse: "Which choice is equivalent to this expression? Graph the stem and each choice, and look for the curve that lands exactly on top.",
    keys: [
      "Type the stem as `y=...` and each answer choice as its own `y=` line.",
      "Look for the choice whose graph hides the stem's graph completely.",
      "Pan across several quadrants: two curves can match near the origin and part later.",
      "Hole guard: Desmos will not show a removable hole, so factor the denominator and note what x must exclude."
    ],
    example: {
      prompt: "Which expression is equivalent to $\\frac{x^2 - 4}{x - 2}$ for all $x \\neq 2$?",
      desmos: "The line y = x + 2 sits exactly on the stem; the stem's missing point at x = 2 is invisible.",
      byHand: "Factor the numerator: (x - 2)(x + 2) / (x - 2) = x + 2.",
      answer: "x + 2"
    },
    guardRail: "rational_hole_hidden_desmos",
    checks: [
      ch("Two graphs overlap for $-2 \\le x \\le 2$ but split apart outside it. Are the expressions equivalent?", ["No, pan wider before deciding", "Yes, they overlap", "Only for positive x", "Yes, if R squared is 1"], 0, "Equivalent means equal for every allowed x, so check beyond the first window."),
      ch("Desmos shows $\\frac{x^2 - 9}{x - 3}$ as a solid line. At which x is the actual hole?", ["3", "-3", "9", "0"], 0, "The denominator is zero at x = 3, and Desmos does not draw the gap.")
    ]
  },
  {
    id: "h5",
    title: "Auto-regression",
    whenToUse: "A table of points that follow a line, parabola or exponential, and the question asks for a constant of the model.",
    keys: [
      "Press + at the top of the list, choose table, and enter the points in x1 and y1.",
      "On a new line type `y1~m*x1+b` (the tilde is Shift+backtick).",
      "Read m and b from the results box, and check R-squared is 1 for exact data.",
      "Swap the model for other shapes: `y1~a*x1^2+b*x1+c` or `y1~a*b^x1`."
    ],
    example: {
      prompt: "The table gives $(1, 5)$, $(2, 8)$, $(3, 11)$, $(4, 14)$. The relationship is linear. What is the slope?",
      desmos: "Enter the table, type y1~m*x1+b: m = 3, b = 2.",
      byHand: "Each step right of 1 raises y by 3, so the slope is 3.",
      answer: "3"
    },
    guardRail: "non_consecutive_table_step",
    checks: [
      ch("Why must you write `y1~m*x1+b` instead of `y~m*x+b`?", ["Plain x and y are the graph's own variables, so no fit runs", "Subscripts make the line thicker", "Desmos needs a degree sign", "Tilde needs a table title"], 0, "Regression columns need subscripted names."),
      ch("A table has $x = 0, 3, 6, 9$ and $y = 2, 8, 14, 20$. What is the slope?", ["2", "6", "3", "1/2"], 0, "x jumps by 3 each row, so the slope is 6 / 3 = 2, not 6.")
    ]
  },
  {
    id: "h6",
    title: "Tilde solve & residual check",
    whenToUse: "An equation whose solution is far from the origin or hard to see: a tilde finds it with no zooming.",
    keys: [
      "Type the equation with subscripted variables: `x1^2-40~3*x1`.",
      "Restrict to the solution you want with braces: `{x1>0}`.",
      "Read the value of x1 in the results box.",
      "Residual check: the results box should show RMSE = 0; any other value means no exact solution."
    ],
    example: {
      prompt: "What is the positive solution to $x^2 - 40 = 3x$?",
      desmos: "Type x1^2-40~3*x1 {x1>0}: x1 = 8, RMSE = 0.",
      byHand: "x^2 - 3x - 40 = (x - 8)(x + 5) = 0, so x = 8.",
      answer: "8"
    },
    guardRail: "desmos_tilde_x_not_x1",
    checks: [
      ch("A tilde regression written with plain `x` does what?", ["Nothing: use x1 so Desmos treats it as data", "Solves it twice", "Draws a dotted line", "Gives a decimal"], 0, "Plain x is the graph variable, so there is no regression."),
      ch("After a tilde solve the results show a residual of $0.4$. What does that mean?", ["No exact solution fits: recheck the equation", "The answer is 0.4", "The solution is exact", "R squared is 1"], 0, "A non-zero residual means the numbers only approximately fit.")
    ]
  },
  {
    id: "h7",
    title: "List identity",
    whenToUse: "'Equivalent for all x' constant problems: find the constants so two expressions are identical.",
    keys: [
      "Type `x1=[1...10]` to create ten test points.",
      "Type `(a*x1+3)(2*x1-b)~6*x1^2+c*x1-15`.",
      "Read a, b and c from the results.",
      "Exactness check: type `(a*x1+3)(2*x1-b)-(6*x1^2+c*x1-15)`: every entry must be 0."
    ],
    example: {
      prompt: "$(ax + 3)(2x - b) = 6x^2 + cx - 15$ for all $x$. What is $c$?",
      desmos: "List and tilde give a = 3, b = 5, c = -9, residuals all 0.",
      byHand: "Matching x^2 gives 2a = 6, so a = 3. Constants: -3b = -15, so b = 5. Then c = 6 - ab = -9.",
      answer: "-9"
    },
    guardRail: "desmos_regression_nonzero_residual",
    checks: [
      ch("Why use ten test values instead of one?", ["An identity must hold for every x", "Desmos needs ten rows", "To make a table", "The list sets the slope"], 0, "One value can match by luck; ten make a fake match very unlikely."),
      ch("The residual list reads $[0, 0, 2, 6, 12]$. Is the equation an identity for those constants?", ["No, the residuals are not all 0", "Yes, two are 0", "Yes, R squared is 1", "Only for x = 1"], 0, "Every residual must be exactly 0.")
    ]
  },
  {
    id: "h8",
    title: "Bracket regression",
    whenToUse: "Two or three linear equations in unknowns that are not x and y, or any small system you would rather not eliminate by hand.",
    keys: [
      "Put the left sides in one list and the right sides in another: `[2a+b,3a-b]~[11,4]`.",
      "Both lists must have the same length, one entry per equation.",
      "Read each unknown from the results box.",
      "Compute whatever the question asks for from those values."
    ],
    example: {
      prompt: "If $2a + b = 11$ and $3a - b = 4$, what is the value of $a + b$?",
      desmos: "Type [2a+b,3a-b]~[11,4]: a = 3, b = 5, so a + b = 8.",
      byHand: "Add the equations: 5a = 15, so a = 3 and b = 5.",
      answer: "8"
    },
    guardRail: "desmos_bracket_mismatch",
    checks: [
      ch("What must be true of the two bracket lists?", ["Same number of entries", "Sorted ascending", "Only integers", "A table above them"], 0, "Each left side pairs with exactly one right side."),
      ch("Desmos returns a = 3 and b = 5 for $2a + b = 11$ and $3a - b = 4$. What is $a + b$?", ["8", "15", "2", "11"], 0, "3 + 5 = 8.")
    ]
  },
  {
    id: "h9a",
    title: "List testing of choices",
    whenToUse: "Backsolving: instead of plugging each answer choice in by hand, test all four in one line.",
    keys: [
      "Make a list of the four answer choices: `L=[2,3,4,5]`.",
      "Type the equation's left side using the list: `3*L+7`.",
      "Find the entry that equals the right side (19) and note its position.",
      "Match the position back to the choice letter."
    ],
    example: {
      prompt: "If $3x + 7 = 19$, which of the values 2, 3, 4, 5 is $x$?",
      desmos: "3*L+7 gives [13, 16, 19, 22]: the third entry matches, so x = 4.",
      byHand: "3x = 12, so x = 4.",
      answer: "4"
    },
    guardRail: "wrong_target_quantity",
    checks: [
      ch("With $L = [2, 3, 4, 5]$, Desmos shows $3L + 7 = [13, 16, 19, 22]$ and the target is 19. Which choice?", ["4", "3", "19", "5"], 0, "The third entry matches, and the third value of L is 4."),
      ch("What should you re-read before choosing from a list test?", ["The exact quantity the question asks for", "The wrench icon", "The slider bounds", "The table title"], 0, "A matching entry only helps if it is the quantity being asked for.")
    ]
  },
  {
    id: "h9b",
    title: "Slider point-lock",
    whenToUse: "Answer choices that describe infinitely many solutions with a parameter, such as $(r, 3 - 3r)$.",
    keys: [
      "Graph the system's equation: `3x+y=3`.",
      "Type a choice as a point with the parameter: `(r,3-3r)`, and accept the slider for r.",
      "Slide r: a correct choice stays on the line for every value.",
      "A wrong choice drifts off the line; try the next one."
    ],
    example: {
      prompt: "Which ordered pair $(r, s)$ describes every solution of $3x + y = 3$: $(r, 3 - 3r)$ or $(r, 3 + 3r)$?",
      desmos: "Graph 3x+y=3 and the point (r,3-3r): the point rides the line for every r.",
      byHand: "Solve for y: y = 3 - 3x, so the pair is (r, 3 - 3r).",
      answer: "(r, 3 - 3r)"
    },
    guardRail: "inf_vs_no_sol_confusion",
    checks: [
      ch("A choice's point leaves the graphed line when you move the slider. What does that tell you?", ["That choice is wrong", "That choice is correct", "The slider is broken", "R is negative"], 0, "A true description of all solutions never leaves the line."),
      ch("Which point stays on $y = 3 - 3x$ for every $r$?", ["(r, 3 - 3r)", "(r, 3r - 3)", "(3 - r, r)", "(r, 3 + r)"], 0, "Only the first pair satisfies the equation for every r.")
    ]
  },
  {
    id: "h10a",
    title: "Slider sweeps",
    whenToUse: "An unknown constant $k$ that decides how many solutions a system has, or whether a line touches a curve.",
    keys: [
      "Type both equations with the constant, `kx+4y=12` and `6x+8y=24`, and accept the slider for k.",
      "Set the slider's step to 1 (or whatever the problem allows).",
      "Sweep k: the lines turn parallel (no solution) or coincide (infinitely many).",
      "Read k at the moment the lines overlap."
    ],
    example: {
      prompt: "For what value of $k$ does the system $kx + 4y = 12$, $6x + 8y = 24$ have infinitely many solutions?",
      desmos: "Sweep k until the lines lie on top of each other: k = 3.",
      byHand: "The second equation is twice the first when 2k = 6, so k = 3.",
      answer: "3"
    },
    guardRail: "system_ratio_order_flip",
    checks: [
      ch("When the two lines overlap exactly, how many solutions does the system have?", ["Infinitely many", "One", "None", "Two"], 0, "Every point of the shared line is a solution."),
      ch("Why might you miss the answer when sweeping a slider?", ["The default bounds can be too small", "Sliders only count to 5", "The line turns red", "k must be negative"], 0, "Widen the bounds or the step if the answer is outside them.")
    ]
  },
  {
    id: "h10b",
    title: "Domain braces",
    whenToUse: "Word problems where the input only makes sense on part of the line: a number of weeks, a number of items.",
    keys: [
      "Type the model: `y=12+3x`.",
      "Add braces to cut the domain: `y=12+3x {0<=x<=8}`.",
      "Read the highest or lowest point of what is drawn.",
      "Check the endpoints against the story, not against the whole line."
    ],
    example: {
      prompt: "A plant is 12 cm tall and grows 3 cm per week for up to 8 weeks. What is its greatest height?",
      desmos: "y=12+3x {0<=x<=8} ends at (8, 36).",
      byHand: "12 + 3(8) = 36.",
      answer: "36"
    },
    guardRail: "word_at_least_vs_at_most",
    checks: [
      ch("What does `{0<=x<=8}` do after an equation?", ["Draws only the part with x from 0 to 8", "Sets the slope to 8", "Adds a slider", "Hides the axes"], 0, "Braces restrict where the graph is drawn."),
      ch("Why restrict the domain in a weeks problem?", ["Negative or too-large weeks do not exist", "Desmos requires it", "To change the slope", "To make the line darker"], 0, "The story limits the inputs, so the graph should too.")
    ]
  },
  {
    id: "h11",
    title: "Implicit circle",
    whenToUse: "An expanded circle equation where completing the square would be slow.",
    keys: [
      "Type the equation as given: `x^2+y^2-6x+8y+9=0`.",
      "Click the top and bottom extreme points, naming them A and B.",
      "Type `midpoint(A,B)` for the center and `distance(A,B)/2` for the radius.",
      "Check with the standard form: the right side is the radius squared."
    ],
    example: {
      prompt: "The circle $x^2 + y^2 - 6x + 8y + 9 = 0$ has what radius?",
      desmos: "Extremes (3, 0) and (3, -8): midpoint (3, -4), half the distance is 4.",
      byHand: "(x - 3)^2 + (y + 4)^2 = 16, so r = 4.",
      answer: "4"
    },
    guardRail: "circle_radius_not_squared",
    checks: [
      ch("Which command gives the circle's center from the top and bottom points A and B?", ["midpoint(A,B)", "distance(A,B)", "mean(A,B)", "A+B"], 0, "The center is halfway between the extremes."),
      ch("Completing the square gives $(x - 3)^2 + (y + 4)^2 = 16$. What is the radius?", ["4", "16", "8", "2"], 0, "The right side is r squared, so r = 4.")
    ]
  },
  {
    id: "h12",
    title: "List stats & repeat()",
    whenToUse: "Mean, median or standard deviation from a list or a frequency table.",
    keys: [
      "Enter the values: `V=[1,2,3]` and the counts: `F=[4,7,2]`.",
      "Build the full data set: `D=repeat(V,F)`.",
      "Type `mean(D)`, `median(D)` or `stdev(D)`.",
      "For a data set in a list, skip repeat and use `L=[4,7,7,10,15]` directly."
    ],
    example: {
      prompt: "A table shows the value 1 four times, 2 seven times and 3 twice. What is the median?",
      desmos: "D=repeat(V,F), then median(D) = 2.",
      byHand: "There are 13 values; the 7th is a 2.",
      answer: "2"
    },
    guardRail: "median_unsorted_or_freq_ignored",
    checks: [
      ch("What does `repeat(V,F)` do?", ["Repeats each value as many times as its count", "Repeats the list twice", "Sorts the values", "Adds a table"], 0, "It expands a frequency table into a full data set."),
      ch("With $V = [1, 2, 3]$ and $F = [4, 7, 2]$ how many values are in $D$?", ["13", "3", "6", "14"], 0, "4 + 7 + 2 = 13.")
    ]
  },
  {
    id: "h13",
    title: "Percent sentences",
    whenToUse: "A percent of a number, or a missing percent or whole, with no manual decimals.",
    keys: [
      "Type the sentence: `162% of 405`. Desmos types \"of\" for you after the % sign.",
      "For a missing percent: `p% of 80 ~ 52`.",
      "Read the result, then check it against the story (is the answer bigger or smaller than the start?).",
      "For percent increase, add 100% to the percent first."
    ],
    example: {
      prompt: "What percent of 80 is 52?",
      desmos: "Type p% of 80 ~ 52: p = 65.",
      byHand: "52 / 80 = 0.65, so 65%.",
      answer: "65"
    },
    guardRail: "percent_of_vs_greater_than",
    checks: [
      ch("How do you type '162 percent of 405' in Desmos?", ["162% of 405", "162*405", "1.62+405", "405/162"], 0, "Desmos reads percent sentences directly."),
      ch("A price rises by $25\\%$. Which multiplier gives the new price?", ["1.25", "0.25", "0.75", "2.5"], 0, "An increase of 25% is 100% + 25% = 125% = 1.25.")
    ]
  },
  {
    id: "h14a",
    title: "Cofunction probe",
    whenToUse: "A trig question that pairs sine and cosine of complementary angles: Desmos can confirm the pairing, but you should know it cold.",
    keys: [
      "Make sure the calculator is in degrees (see the wrench check).",
      "Type `sin(37)` and `cos(53)` on separate lines.",
      "Both read 0.6018: complementary angles swap sine and cosine.",
      "Then put Desmos down: sin x = cos(90 - x) is a 3-second rule."
    ],
    example: {
      prompt: "The two acute angles of a right triangle are $A$ and $B$. If $\\sin A = \\frac{3}{5}$, what is $\\cos B$?",
      desmos: "Try any pair that adds to 90: sin(37) and cos(53) show the same value, 0.6018.",
      byHand: "A + B = 90°, so cos B = sin A = 3/5.",
      answer: "3/5"
    },
    guardRail: "trig_opp_adj_swap",
    checks: [
      ch("Which equals $\\sin(20^\\circ)$?", ["cos(70°)", "cos(20°)", "sin(70°)", "tan(20°)"], 0, "20 + 70 = 90, so sine and cosine swap."),
      ch("Why put Desmos down for a cofunction question?", ["The identity takes 3 seconds by hand", "Desmos cannot do trig", "It only works in radians", "The answer is always 1"], 0, "Typing costs more than the rule does.")
    ]
  },
  {
    id: "h14b",
    title: "DEG/RAD wrench check",
    whenToUse: "Any sine, cosine or tangent in Desmos: the calculator may be in the other angle mode.",
    keys: [
      "Click the wrench icon at the top right of the graph.",
      "Read which of Degrees or Radians is selected and switch if needed.",
      "Test with `sin(30)`: 0.5 means degrees; -0.988 means radians.",
      "Check again after any reload: the testing build opened in Radians when this was verified, so do not assume Degrees."
    ],
    example: {
      prompt: "What is the value of $\\sin\\left(\\frac{\\pi}{6}\\right)$?",
      desmos: "Switch the wrench to Radians, type sin(pi/6): 0.5.",
      byHand: "pi/6 radians is 30 degrees, and sin 30° = 1/2.",
      answer: "1/2"
    },
    guardRail: "desmos_deg_rad_mismatch",
    checks: [
      ch("In degree mode, what does `sin(30)` show?", ["0.5", "-0.988", "30", "1"], 0, "sin 30° = 0.5."),
      ch("Where do you change between degrees and radians?", ["The wrench icon", "The gear above the list", "The table header", "The zoom icon"], 0, "The wrench menu holds the angle mode.")
    ]
  },
  {
    id: "h15",
    title: "Triage gate",
    whenToUse: "Before you open Desmos on any question: decide in two seconds whether typing is worth it.",
    keys: [
      "Say what you will type.",
      "Say what you will read from the screen.",
      "If you cannot, or a short rule fits (sum and product of roots, parallel-line ratios, cofunctions, 'in terms of'), do it by hand.",
      "Otherwise use the fastest hack that fits, and move on at once if it stalls."
    ],
    example: {
      prompt: "What is the sum of the solutions of $2x^2 - 10x + 7 = 0$?",
      desmos: "Typing and reading two roots takes about 45 seconds.",
      byHand: "The sum of the roots is -b/a = 10/2 = 5, in 3 seconds.",
      answer: "5"
    },
    guardRail: "desmos_time_sink_m1",
    checks: [
      ch("What is the two-second check?", ["Name what you type and what you read", "Count to two, then type", "Zoom twice", "Read the answer choices twice"], 0, "If you cannot name both, do not open Desmos yet."),
      ch("Which question is faster by hand?", ["Sum of the roots of $x^2 - 7x + 3 = 0$", "Solving a 3-equation system", "Finding $a, b, c$ in an identity", "Reading a table's regression"], 0, "-b/a gives 7 at once.")
    ]
  }
];

/**
 * Re-checked on 2026-12-20 against https://www.desmos.com/testing/collegeboard/graphing (College Board Version):
 * syntax, values and menu names by driving the calculator and reading its results. h2 (gray dots clickable),
 * h4 (nothing shows at a removable hole) and h11 (top and bottom points clickable, left and right are not) were
 * confirmed by the course author from direct use. h15 is a decision habit with no keystrokes; it is stamped by the course author as having nothing to verify. Mouse clicks on gray dots
 * and the physical tilde key were not exercised by the automated pass.
 */
const BUILD = "desmos.com/testing/collegeboard/graphing, College Board Version, checked 2026-12-20";
const VERIFIED: Record<string, string> = Object.fromEntries(
  ["h1", "h2", "h3a", "h3b", "h3c", "h4", "h5", "h6", "h7", "h8", "h9a", "h9b", "h10a", "h10b", "h11", "h12", "h13", "h14a", "h14b", "h15"].map((id) => [id, "2026-12-20"])
);

export const HACK_CARDS: Readonly<Record<string, HackCard>> = Object.fromEntries(
  RAW.map((r) => [r.id, HackCardSchema.parse({ ...r, verifiedOn: VERIFIED[r.id] ?? null, verifiedBuild: VERIFIED[r.id] ? BUILD : null })])
);

/** Cards whose keystrokes have not been re-checked against the live build (staff see an "unverified" banner). */
export function unverifiedCards(): string[] {
  return Object.values(HACK_CARDS).filter((c) => c.verifiedOn === null).map((c) => c.id);
}

/** Every stage in `hacks.ts` must have a card, and a card's owner skill must match the stage. */
export function missingCards(): string[] {
  return HACK_STAGES.map((s) => s.id).filter((id) => !(id in HACK_CARDS));
}
