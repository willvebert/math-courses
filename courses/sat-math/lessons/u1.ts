/** Unit 1 lessons: linear equations, lines, models, constants, inequalities and absolute value. */
import type { Lesson } from "@vdm/contracts";
import { fiveStep, lesson } from "./kit.ts";

const r = String.raw;

export const U1_LESSONS: Record<string, Lesson> = {
  "U1.S1": lesson({
    id: "U1.S1",
    minutes: 16,
    why: r`Linear equations are the most frequent Algebra question on the Digital SAT, and they hide inside word problems, tables and graphs. They are easy points when you can clear fractions without slips and answer the exact quantity asked, and a fast tilde check lets you confirm the result in seconds.`,
    intuition: r`An equation is a balance: whatever you do to one side you do to the other. Fractions make the balance look messy, but multiplying every term by the common denominator removes them all at once. Then collect the variable on one side and the numbers on the other. Finally read the question again, because the SAT often asks for an expression like 2x + 1 rather than x itself.`,
    rule: { label: "Clear, collect, isolate", latex: r`\frac{x}{3}+\frac{x}{4}=14 \Rightarrow 4x+3x=168`, summary: "Multiply every term, including the constant, by the common denominator, then isolate x and answer what is asked." },
    steps: [
      ["Clear fractions", "Multiply every term on both sides by the least common denominator."],
      ["Collect like terms", "Move variable terms to one side and constants to the other."],
      ["Isolate", "Divide by the coefficient of the variable."],
      ["Check the target", "Confirm you answer the quantity asked, and test the value in the original equation."]
    ],
    ex: [
      ["Clearing fractions", r`If $\dfrac{x}{3} + \dfrac{x}{4} = 14$, what is the value of $x$?`, [["Multiply every term by 12.", r`4x + 3x = 168`], ["Combine and divide.", r`7x = 168 \Rightarrow x = 24`], ["Desmos path: type `x1/3+x1/4~14`. The result is x1 = 24, with residual 0 (see the Hack Card)."]]],
      fiveStep("Rate plus fee", r`A ride-share charges $3 to start plus $2 per mile. A fare was $27. How many miles was the ride?`, "The target is the number of miles.", "$3 is the fixed amount, $2 is the rate per mile, $27 is the total.", r`Try 4 miles: $3 + 2(4) = 11$, so fare = 3 + 2 times miles.`, [r`The fare equals 27.`, r`3 + 2m = 27`], r`$m = 12$. Check: $3 + 24 = 27$, and miles cannot be negative.`)
    ],
    traps: [["Multiplying only the fractions", r`When clearing denominators, every term gets multiplied, including whole numbers.`, r`4x+3x=14`, r`4x+3x=168`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`\frac{x}{3}+\frac{x}{4}=14`, r`4x+3x=14`, r`7x=14`, r`x=2`], err: 1, reasons: ["The 14 was not multiplied by 12", "The denominators should be added", "x/3 becomes 3x"], counter: "At x = 2, the left side is 2/3 + 2/4, about 1.17, not 14.", fixed: r`4x+3x=168` },
    refresher: "REF.FRAC_PCT"
  }),

  "U1.S2": lesson({
    id: "U1.S2",
    minutes: 14,
    why: r`Slope, intercepts, parallel and perpendicular lines appear in graph questions and in table questions every test. They reward knowing three formulas and one habit: read the axis labels before counting any boxes, because the scales are not always equal.`,
    intuition: r`Slope is how much y changes for each step in x: rise over run, measured in the units on the axes. A y-intercept is where the line crosses the vertical axis. Parallel lines have the same slope, so they never meet. Perpendicular lines turn each other's slopes upside down and flip the sign. If a table is given, the same ideas apply, but check that the x values step evenly.`,
    rule: { label: "Slope and its partners", latex: r`m=\frac{y_2-y_1}{x_2-x_1},\quad m_\perp=-\frac{1}{m}`, summary: "Parallel lines share a slope. Perpendicular slopes are negative reciprocals. Read the axis labels before counting boxes." },
    steps: [
      ["Read the axes", "Check the tick labels on both axes. Unequal scales change the slope."],
      ["Find the slope", "Use two points, or a table where x steps evenly."],
      ["Find the intercept", "Substitute a point into y = mx + b, or read where x = 0."],
      ["Partner lines", "Parallel: same m. Perpendicular: flip and negate."]
    ],
    ex: [
      ["Equation from two points", r`A line passes through $(2, 5)$ and $(6, 13)$. What is its equation?`, [["Slope: rise over run.", r`m = \frac{13-5}{6-2} = 2`], ["Use point (2, 5) to find b.", r`5 = 2(2) + b \Rightarrow b = 1`], ["Desmos path: enter the points in a table and type `y1~m*x1+b`. You get m = 2 and b = 1."], ["Equation:", r`y = 2x + 1`]]],
      ["Perpendicular line", r`Line $\ell$ has equation $y = \tfrac{2}{5}x + 1$. A line perpendicular to $\ell$ passes through $(0, 4)$. What is its equation?`, [["Flip and negate the slope.", r`m_\perp = -\tfrac{5}{2}`], ["The line crosses the y-axis at 4, so b = 4."], ["Equation:", r`y = -\tfrac{5}{2}x + 4`]]]
    ],
    traps: [["Counting boxes on unequal axes", r`If each x box is 5 units and each y box is 1 unit, 4 boxes up and 2 across is not slope 2.`, r`\frac{4}{2}=2`, r`\frac{4(1)}{2(5)}=\frac{2}{5}`]],
    dbg: { prompt: "A line has slope 2/5. Find the first wrong line for a perpendicular slope.", lines: [r`m_1=\tfrac{2}{5}`, r`m_2=\tfrac{5}{2}`, "~So the lines are perpendicular"], err: 1, reasons: ["The reciprocal also needs a negative sign", "The slope should stay 2/5, as it does for parallel lines", "Only the sign should change, giving -2/5"], counter: "Perpendicular slopes multiply to -1, but (2/5)(5/2) = 1.", fixed: r`m_2=-\tfrac{5}{2}` }
  }),

  "U1.S3": lesson({
    id: "U1.S3",
    minutes: 14,
    why: r`Linear models turn a story into y = mx + b, and the SAT then asks what a number in the model means. Separating the rate from the starting value, and reading function notation as a point, answers most of these in one line.`,
    intuition: r`In y = mx + b, the number multiplied by the variable changes with every step, so it is the rate. The number standing alone does not change, so it is the starting value. Function notation is the same idea with a name: f(a) = b means that when the input is a, the output is b, which is the point (a, b) on the graph. Always attach units to both numbers.`,
    rule: { label: "Rate and start", latex: r`f(t)=mt+b,\quad f(a)=b\ \Leftrightarrow\ (a,b)`, summary: "m is the change per unit of the input and b is the value at input 0. f(a) = b means the point (a, b)." },
    steps: [
      ["Name the variables", "Write what the input and the output are, with units."],
      ["Find the rate and start", "The per-unit amount is m. The one-time amount is b."],
      ["Write the model", "Combine them as output = start + rate times input."],
      ["Interpret", "Say what m, b and f(a) = b mean in the story, with units."]
    ],
    ex: [
      fiveStep("Writing a model", r`A phone plan costs $25 to activate plus $0.10 per text. What is the cost, in dollars, for 120 texts?`, "The target is the cost in dollars for 120 texts.", "$25 is the fixed amount and $0.10 is the rate per text.", r`Try 10 texts: $25 + 0.10(10) = 26$. So cost = 25 plus 0.10 times texts.`, [r`Cost for t texts, in dollars.`, r`C(t) = 25 + 0.10t`], r`$C(120) = 25 + 12 = 37$ dollars. The units are dollars, as the target asked.`),
      ["Reading f(a) = b", r`The function $f(t) = 40 + 12t$ gives a savings balance, in dollars, $t$ weeks after the start. What does $f(5) = 100$ mean?`, [["f(5) = 100 is the point (5, 100): input 5, output 100."], ["The input is weeks and the output is dollars."], ["After 5 weeks the balance is $100. Check: 40 + 12(5) = 100."]]]
    ],
    traps: [["Swapping slope and intercept", r`In $C(t) = 25 + 0.10t$, the rate $0.10$ is per text. The $25$ is a one-time amount and does not grow.`, r`0.10\ \text{is the starting fee}`, r`25\ \text{is the starting fee}`]],
    dbg: { prompt: "The balance in dollars after t weeks is f(t) = 40 + 12t. Find the first wrong line.", lines: [r`f(t)=40+12t`, "~12 is the starting balance", "~So 40 dollars are added each week"], err: 1, reasons: ["12 multiplies t, so it is the weekly change", "The starting balance is 40 + 12, or 52 dollars", "The starting balance is found by setting f(t) to 0"], counter: "At t = 0 the balance is 40 + 12(0) = 40, so 40 is the start.", fixed: r`40\ \text{start},\ 12\ \text{per week}` },
    contrast: ["Two numbers in one model", "Rate m", r`12t`, "Changes with every unit of input. Units: output per input.", "Start b", r`40`, "The value at input 0. Units: output."],
    refresher: "REF.FUNC_NOTATION"
  }),

  "U1.S4": lesson({
    id: "U1.S4",
    minutes: 14,
    why: r`Questions about the number of solutions of a linear equation test whether you understand what an equation says, not whether you can solve it. They are hard because the usual solving steps run into a contradiction or an identity, and the SAT asks which constant makes that happen.`,
    intuition: r`Simplify both sides. If the variable terms match and the constants match, the sides are always equal: infinitely many solutions. If the variable terms match but the constants differ, the sides can never be equal: no solution. If the variable terms differ, you get exactly one solution. So to build a particular outcome, match the x coefficients first, then decide whether the constants agree.`,
    rule: { label: "Compare after simplifying", latex: r`ax+b=cx+d`, summary: "a = c and b = d: infinitely many. a = c and b ≠ d: none. a ≠ c: exactly one." },
    steps: [
      ["Simplify", "Distribute and combine so each side is mx + n."],
      ["Match the coefficients", "Set the x coefficients equal first. If they cannot match, there is one solution."],
      ["Compare constants", "Equal constants: infinitely many. Different constants: no solution."]
    ],
    ex: [
      ["Infinitely many", r`For what value of $a$ does $4(x + 2) = ax + 8$ have infinitely many solutions?`, [["Distribute.", r`4x + 8 = ax + 8`], ["The constants already agree, so the x coefficients must match too.", r`a = 4`], ["Desmos path: graph both sides and sweep the slider (see Hack Cards H9B and H10A). The lines coincide at a = 4."]]],
      ["Finding the constant", r`$2(3x - 5) = 6x + k$ has infinitely many solutions. What is $k$?`, [["Distribute.", r`6x - 10 = 6x + k`], ["The x terms match, so the constants must match for every x.", r`k = -10`], ["If k were any other number, the sides would differ by a fixed amount: no solution."]]]
    ],
    traps: [["Mixing up none and infinite", r`Same slope with different constants gives no solution. Same slope with the same constant gives infinitely many.`, r`6x-10=6x+3\ \text{has infinitely many}`, r`6x-10=6x+3\ \text{has none}`]],
    dbg: { prompt: "How many solutions does 4(x + 2) = ax + 8 have when a = 4? Find the first wrong line.", lines: ["4(x+2)=ax+8", "4x+2=ax+8", "4x+2=4x+8", "~2 = 8 is false, so there is no solution"], err: 1, reasons: ["The 4 was not distributed to the 2", "The 4 should multiply the right side too", "ax and 8 should be combined to make 8ax"], counter: "At x = 1 the original left side is 4(3) = 12, but 4(1) + 2 = 6. With a = 4, both sides are 4x + 8, so there are infinitely many solutions.", fixed: r`4x+8=4x+8\ \text{(always true)}` },
    contrast: ["Same slope, two outcomes", "Same constant", r`6x-10=6x-10`, "True for every x: infinitely many solutions.", "Different constant", r`6x-10=6x+3`, "Never true: no solution."]
  }),

  "U1.S5": lesson({
    id: "U1.S5",
    minutes: 14,
    why: r`Inequalities appear in word problems about budgets and limits, and the SAT often shows their solutions as a shaded region of the plane. Two rules decide most questions: flip the sign when you multiply or divide by a negative, and check a test point against the boundary.`,
    intuition: r`An inequality describes a whole region. The boundary line is where the two sides are equal, and the shading says which side satisfies the inequality. A solid line includes the boundary, and a dashed line leaves it out. To decide which side to shade, pick a simple test point, like the origin, and ask if it makes the statement true. For algebra, treat it like an equation, with one exception: negatives flip the sign.`,
    rule: { label: "Boundary and test point", latex: r`-3x+5\ge17 \Rightarrow x\le-4`, summary: "Multiplying or dividing by a negative flips the sign. Solid boundary for 'or equal to'; test a point to find the shading." },
    steps: [
      ["Find the boundary", "Replace the inequality sign with an equals sign and draw that line."],
      ["Solid or dashed", "Solid for at most and at least. Dashed for less than and greater than."],
      ["Test a point", "Use a point not on the line. If it works, shade its side."],
      ["Flip for negatives", "When solving algebraically, reverse the sign after multiplying or dividing by a negative."]
    ],
    ex: [
      ["Solving with a negative", r`Solve $-3x + 5 \ge 17$.`, [["Subtract 5 from both sides.", r`-3x \ge 12`], ["Divide by $-3$ and flip the sign.", r`x \le -4`], ["Check $x = -5$: $-3(-5)+5 = 20 \\ge 17$ is true."]]],
      fiveStep("Budget region", r`Notebooks cost $4 each and pens cost $2 each. A student can spend at most $60. Which inequality models the number of notebooks $x$ and pens $y$ they can buy?`, "The target is an inequality for notebooks x and pens y.", "$4 and $2 are rates per item, and $60 is the limit.", r`Try 10 notebooks and 10 pens: $4(10) + 2(10) = 60$, exactly the limit.`, [r`'At most' means less than or equal.`, r`4x + 2y \le 60`], r`The point (10, 10) lies on the boundary and the boundary is solid, so it is allowed. The point (0, 0) gives $0 \le 60$, true.`)
    ],
    traps: [["Forgetting to flip", r`Dividing by $-3$ reverses the inequality.`, r`-3x\ge12 \Rightarrow x\ge-4`, r`-3x\ge12 \Rightarrow x\le-4`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`-3x+5\ge17`, r`-3x\ge12`, r`x\ge-4`], err: 2, reasons: ["Dividing by -3 must reverse the symbol", "12 divided by -3 should be 4, not -4", "5 should be added to 17, not subtracted"], counter: "x = 0 satisfies x >= -4, but -3(0) + 5 = 5 is not at least 17.", fixed: r`x\le-4` }
  }),

  "U1.S6": lesson({
    id: "U1.S6",
    minutes: 12,
    why: r`Absolute value equations ask for the numbers whose distance from a point is a given amount, and almost every question has two answers. Missing one branch costs the point, but both branches also appear as two clear intersections on a V-shaped graph.`,
    intuition: r`The absolute value of an expression is its distance from zero, so it can equal 7 only if the expression is 7 or negative 7. That gives two separate equations to solve. When the absolute value is part of a larger expression, isolate it first, then split. On the graph, the V meets a horizontal line at two points, and both x-coordinates are solutions.`,
    rule: { label: "Two branches", latex: r`|A|=k\ (k>0)\Rightarrow A=k\ \text{or}\ A=-k`, summary: "Isolate the absolute value, then solve both A = k and A = -k. A negative right side has no solution." },
    steps: [
      ["Isolate the absolute value", "Move everything else to the other side."],
      ["Split in two", "Write A = k and A = -k."],
      ["Solve both", "Check each solution in the original equation, or read both Desmos intersections."]
    ],
    ex: [
      ["Both branches", r`What is the sum of the solutions to $|2x - 3| = 7$?`, [["Split into two equations.", r`2x - 3 = 7 \text{ or } 2x - 3 = -7`], ["Solve each.", r`x = 5 \text{ or } x = -2`], ["Their sum is 3."]]],
      ["Isolate first", r`What are the solutions of $|x - 5| + 2 = 9$?`, [["Subtract 2: $|x - 5| = 7$."], ["Split: $x - 5 = 7$ or $x - 5 = -7$, so $x = 12$ or $x = -2$."], ["Desmos path: graph y=|x-5|+2 and y=9 and click both gray dots at x = 12 and x = -2."]]]
    ],
    traps: [["Stopping at one branch", r`$|2x-3|=7$ has two solutions. The second branch uses $-7$.`, r`x=5\ \text{only}`, r`x=5\ \text{or}\ x=-2`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`|2x-3|=7`, r`2x-3=7`, r`x=5`], err: 1, reasons: ["The case 2x - 3 = -7 is missing", "The 7 should be squared when the bars are removed", "3 should be subtracted from both sides, not added"], counter: "At x = -2: |2(-2) - 3| = |-7| = 7, so -2 is also a solution.", fixed: r`x=5\ \text{or}\ x=-2` },
    contrast: ["One equation, two branches", "Positive branch", r`2x-3=7`, "The inside equals the distance: x = 5.", "Negative branch", r`2x-3=-7`, "The inside is the opposite: x = -2."]
  })
};
