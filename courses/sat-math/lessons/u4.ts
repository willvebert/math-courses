/** Unit 4 lessons: quadratics (solving, forms, Vieta, discriminant, nonlinear systems, regression, strategy, integer constraints). */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U4_LESSONS: Record<string, Lesson> = {
  "U4.S1": lesson({
    id: "U4.S1",
    minutes: 14,
    why: r`Solving a quadratic is the most common Advanced Math task on the Digital SAT. Three tools cover it: factoring when the numbers are friendly, the quadratic formula when they are not, and Desmos when you only need the zeros. Choosing among them in two seconds is the skill.`,
    intuition: r`A quadratic equals zero where its graph crosses the x-axis, and those crossings are the solutions. Factoring splits the expression into two linear pieces that each give one solution. The formula always works but takes longer. On a calculator, you can move everything to one side, graph it, and click the zeros. Whatever the method, put the equation in the form with zero on one side first.`,
    rule: { label: "Zero on one side first", latex: r`x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}`, summary: "Set the expression equal to zero, then factor, use the formula, or click the zeros on a graph." },
    steps: [
      ["Move everything to one side", "Write ax^2 + bx + c = 0 before you do anything else."],
      ["Try to factor", "Look for two numbers that multiply to ac and add to b."],
      ["Otherwise use the formula or Desmos", "Graph the left side and click the x-intercepts."],
      ["Answer the target", "The question may ask for the sum, the product, or the larger root."]
    ],
    ex: [
      ["Factoring", r`What are the solutions of $x^2 - 5x + 6 = 0$?`, [["Find two numbers with product 6 and sum $-5$: $-2$ and $-3$."], ["Factor.", r`(x - 2)(x - 3) = 0`], ["The solutions are 2 and 3. Desmos path: graph `y=x^2-5x+6` and click both zeros."]]],
      ["The formula", r`What is the larger solution of $2x^2 - 3x - 4 = 0$, to the nearest hundredth?`, [["Identify $a = 2$, $b = -3$, $c = -4$."], ["Substitute.", r`x = \frac{3 \pm \sqrt{9 + 32}}{4} = \frac{3 \pm \sqrt{41}}{4}`], ["The larger value is $\\frac{3 + 6.403}{4} \\approx 2.35$."]]]
    ],
    traps: [["Reading the factor's sign backward", r`$(x-2)(x-3)=0$ gives $x=2$ and $x=3$, not $-2$ and $-3$.`, r`x=-2,\ x=-3`, r`x=2,\ x=3`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`x^2-5x+6=0`, r`(x+2)(x+3)=0`, r`x=-2\ \text{or}\ x=-3`], err: 1, reasons: ["-2 and -3 are needed: their sum is -5", "-1 and 6 are needed: their sum is 5", "-6 and 1 are needed: their sum is -5"], counter: "At x = -2 the original expression is 4 + 10 + 6 = 20, not 0.", fixed: r`(x-2)(x-3)=0` },
    contrast: ["Three solving tools", "Factor", r`(x-2)(x-3)=0`, "Fast when two nice numbers exist.", "Formula or graph", r`x=\tfrac{-b\pm\sqrt{b^2-4ac}}{2a}`, "Always works; use when factoring is not obvious."]
  }),

  "U4.S2": lesson({
    id: "U4.S2",
    minutes: 16,
    why: r`A quadratic can be written in three forms, and each one shows something different: zeros in factored form, the vertex in vertex form, and the y-intercept in standard form. Questions ask for one feature, so the fastest path is to pick the form that already displays it.`,
    intuition: r`Standard form shows where the graph crosses the y-axis. Factored form shows where it crosses the x-axis. Vertex form shows the turning point. Converting between them is algebra, but you often do not need to convert: if the question asks for the minimum value and you have vertex form, just read it. Completing the square is the way to reach vertex form from standard form.`,
    rule: { label: "Read the feature from the form", latex: r`a(x-h)^2+k:\ \text{vertex }(h,k)`, summary: "Standard: y-intercept c. Factored: zeros. Vertex: turning point (h, k). Complete the square to get vertex form." },
    steps: [
      ["Name the feature wanted", "Zero, vertex, or y-intercept."],
      ["Pick the matching form", "If it is already in that form, read it. If not, convert."],
      ["Complete the square if needed", "Add and subtract (b/2)^2 inside."],
      ["Check", "Expand back or test one point."]
    ],
    ex: [
      ["Completing the square", r`The function $f(x) = x^2 - 6x + 5$ has a minimum value. What is it?`, [["Half of $-6$ is $-3$; its square is 9.", r`x^2 - 6x + 9 - 9 + 5`], ["Group.", r`(x - 3)^2 - 4`], ["The vertex is $(3, -4)$, so the minimum value is $-4$. Check: $f(3) = 9 - 18 + 5 = -4$."]]],
      ["Reading the zeros", r`The function $g(x) = 2(x - 1)(x + 5)$ crosses the x-axis at which two points? What is its y-intercept?`, [["Zeros come from each factor: $x = 1$ and $x = -5$."], ["The y-intercept is $g(0) = 2(-1)(5) = -10$."]]]
    ],
    traps: [["Reading the wrong sign in vertex form", r`$(x+2)^2-3$ has vertex $(-2,-3)$, not $(2,-3)$.`, r`(x+2)^2-3:\ (2,-3)`, r`(x+2)^2-3:\ (-2,-3)`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`x^2-6x+5`, r`x^2-6x+9+5`, r`(x-3)^2+5`], err: 1, reasons: ["9 was added but never subtracted", "Half of 6 is 3, so 3 should be added", "The 9 should replace the 5, not join it"], counter: "At x = 0 the original is 5, but (0 - 3)^2 + 5 = 14.", fixed: r`(x-3)^2-4` },
    contrast: ["Which form shows what", "Factored", r`a(x-p)(x-q)`, "Zeros at p and q.", "Vertex", r`a(x-h)^2+k`, "Turning point at (h, k)."]
  }),

  "U4.S3": lesson({
    id: "U4.S3",
    minutes: 14,
    why: r`Vieta's formulas let you find the sum and product of the roots of a quadratic without solving it. They are the fastest route to questions about the sum of the solutions, and they connect directly to the axis of symmetry, which sits halfway between the roots.`,
    intuition: r`If a quadratic has roots r and s, it factors as a times x minus r times x minus s. Multiplying that out shows the x coefficient holds the negative of the sum and the constant holds the product, each divided by a. So you can read both from the standard form. The vertex sits exactly halfway between the roots, which gives the axis of symmetry as the average of the roots.`,
    rule: { label: "Sum and product", latex: r`r+s=-\frac{b}{a},\quad rs=\frac{c}{a},\quad x_{\text{vertex}}=-\frac{b}{2a}`, summary: "Sum of the roots is -b/a. Product is c/a. The axis of symmetry is halfway between them." },
    steps: [
      ["Write in standard form", "Make sure the equation is ax^2 + bx + c = 0."],
      ["Read the sum and product", "Use -b/a and c/a without solving."],
      ["Use symmetry", "The average of the roots is -b/(2a)."]
    ],
    ex: [
      ["Sum of roots", r`What is the sum of the solutions to $3x^2 - 12x + 7 = 0$?`, [["Here $a = 3$ and $b = -12$."], ["Sum $= -b/a = 12/3 = 4$."], ["No solving needed. This is a case where hand beats Desmos."]]],
      ["Finding a missing constant", r`The solutions of $x^2 - 8x + k = 0$ have product 15. What is $k$?`, [["The product is $c/a = k/1$, so $k = 15$."], ["Check: $x^2 - 8x + 15 = (x-3)(x-5)$, roots 3 and 5, with product 15."]]]
    ],
    traps: [["Dropping the negative", r`The sum of the roots is $-b/a$. For $x^2-8x+15$, the sum is $+8$.`, r`\text{sum}=b/a=-8`, r`\text{sum}=-b/a=8`]],
    dbg: { prompt: "Find the first wrong line for the sum of the solutions of 3x^2 - 12x + 7 = 0.", lines: [r`a=3,\ b=-12,\ c=7`, r`\text{sum}=\tfrac{b}{a}`, r`\text{sum}=\tfrac{-12}{3}`, r`\text{sum}=-4`], err: 1, reasons: ["The sum is -b/a, not b/a", "The sum is c/a, so it should be 7/3", "The sum is b times a, so it should be -36"], counter: "The roots are (12 +- sqrt(144 - 84))/6, and they add to 24/6 = 4, not -4.", fixed: r`\text{sum}=-\tfrac{b}{a}=4` },
    contrast: ["Two readings of a quadratic", "Sum of roots", r`-\tfrac{b}{a}`, "Uses the x coefficient.", "Product of roots", r`\tfrac{c}{a}`, "Uses the constant."]
  }),

  "U4.S4": lesson({
    id: "U4.S4",
    minutes: 14,
    why: r`The discriminant tells you how many real solutions a quadratic has without solving it. SAT questions use it two ways: counting solutions directly, and finding the value of a constant k that gives exactly one solution, the tangent case.`,
    intuition: r`The part under the square root in the quadratic formula decides everything. If it is positive, the root has two values and so there are two solutions. If it is zero, the plus and minus versions coincide and there is one. If it is negative, no real root exists. A graph shows the same story: two crossings, a touch, or a miss.`,
    rule: { label: "The discriminant", latex: r`D=b^2-4ac:\ D>0\ \text{two},\ D=0\ \text{one},\ D<0\ \text{none}`, summary: "Positive: two real solutions. Zero: one. Negative: none. Set D = 0 to find the k that gives exactly one." },
    steps: [
      ["Identify a, b, c", "Include the constant k if it appears in one of them."],
      ["Compute D", "Write b^2 - 4ac."],
      ["Compare to zero", "Choose the condition the question asks for."],
      ["Solve for k", "Set D equal to 0 (or the inequality) and solve."]
    ],
    ex: [
      ["Counting solutions", r`How many real solutions does $2x^2 - 4x + 5 = 0$ have?`, [["$a = 2$, $b = -4$, $c = 5$."], ["$D = 16 - 40 = -24$."], ["$D < 0$, so there are no real solutions."]]],
      ["One solution", r`For what positive value of $k$ does $x^2 + kx + 9 = 0$ have exactly one solution?`, [["$D = k^2 - 36 = 0$."], ["So $k = \\pm 6$, and the positive value is 6."], ["Check: $x^2 + 6x + 9 = (x + 3)^2$, a single root at $-3$."], ["Desmos path: add a slider for k and watch the parabola touch the axis."]]]
    ],
    traps: [["Forgetting the sign of b squared", r`$b^2$ is positive even when $b$ is negative.`, r`D=(-4)^2\to-16`, r`D=(-4)^2=16`]],
    dbg: { prompt: "For which values of k does x^2 + kx + 9 = 0 have exactly one real solution? Find the first wrong line.", lines: [r`D=k^2-4(1)(9)`, r`k^2-36=0`, r`k=6`], err: 2, reasons: ["k = -6 also makes k^2 equal 36", "k^2 should equal 9, so k should be 3", "k should be 18, because half of 36 is 18"], counter: "k = -6 also works: x^2 - 6x + 9 = (x - 3)^2 has exactly one solution.", fixed: r`k=\pm6` }
  }),

  "U4.S5": lesson({
    id: "U4.S5",
    minutes: 14,
    why: r`A line and a parabola can cross twice, touch once, or miss. Nonlinear system questions ask for the intersection points or for the value that makes the line tangent, and both are quick on a graph and short by hand.`,
    intuition: r`Setting the two expressions equal turns the system into one quadratic whose solutions are the x-coordinates of the intersections. The discriminant of that quadratic counts the crossings. If the line is tangent, the discriminant is zero. Remember that the x values are only half the answer: substitute back to get the y values when the question asks for points.`,
    rule: { label: "Set equal, then count", latex: r`f(x)=g(x)\Rightarrow ax^2+bx+c=0`, summary: "Set the expressions equal, move everything to one side, solve for x, then substitute to get y. Tangent means discriminant zero." },
    steps: [
      ["Set equal", "Write the parabola expression equal to the line expression."],
      ["Move to one side", "Get a quadratic equal to zero."],
      ["Solve or count", "Factor, or use the discriminant for the count."],
      ["Find y", "Substitute each x into the line, which is simpler."]
    ],
    ex: [
      ["Intersection points", r`At what points do $y = x^2$ and $y = x + 6$ intersect?`, [["Set equal.", r`x^2 = x + 6 \Rightarrow x^2 - x - 6 = 0`], ["Factor.", r`(x - 3)(x + 2) = 0`], ["Using the line: $y = 9$ and $y = 4$. Points: $(3, 9)$ and $(-2, 4)$."], ["Desmos path: graph both and click the two gray dots."]]],
      ["Tangency", r`For what value of $k$ is the line $y = 4x + k$ tangent to $y = x^2$?`, [["Set equal.", r`x^2 - 4x - k = 0`], ["Tangent means $D = 0$: $16 + 4k = 0$."], ["So $k = -4$."]]]
    ],
    traps: [["Reporting x as the point", r`An intersection is a point with two coordinates, found by substituting back.`, r`x=3\ \text{is the point}`, r`(3,9)\ \text{is the point}`]],
    dbg: { prompt: "Find the first wrong line for the tangent value of k.", lines: [r`x^2=4x+k`, r`x^2-4x-k=0`, r`D=16-4k`, r`k=4`], err: 2, reasons: ["c is -k, so -4ac gives +4k", "The discriminant uses b only", "k should be added to the 4x"], counter: "With k = 4 the equation x^2 - 4x - 4 = 0 has D = 32, not 0; with k = -4, D = 0.", fixed: r`D=16+4k=0\Rightarrow k=-4` },
    contrast: ["Three line-parabola cases", "Two crossings", r`D>0`, "Two intersection points.", "Tangent", r`D=0`, "One point where the line only touches."]
  }),

  "U4.S6": lesson({
    id: "U4.S6",
    minutes: 14,
    why: r`When a problem gives you a table or a few points on a parabola, a quadratic regression finds the equation in one line. It works only if you enter the table with the right brackets. Checking that the residuals are zero tells you whether you did.`,
    intuition: r`Three points with different x-values that are not on one line determine exactly one parabola of the form $y = ax^2 + bx + c$, so a fit through them matches perfectly.

In Desmos, type y1 ~ a*x1^2 + b*x1 + c and read $a$, $b$ and $c$. The entries in the table must align row by row.

When the x-values are equally spaced, you can also find the pattern by hand, because the second differences of a quadratic are constant. When the x-values go up by 1, they equal $2a$.`,
    rule: { label: "Fit and check", latex: r`y_1\sim ax_1^2+bx_1+c,\quad \text{second difference}=2a`, summary: "Enter the table, fit the quadratic, and confirm the residual is 0. Second differences are constant for equal x steps, and they equal 2a when each step is 1." },
    steps: [
      ["Enter the table", "Put x in the first column and y in the second."],
      ["Type the regression", "y1 ~ a*x1^2 + b*x1 + c."],
      ["Read and check", "Confirm the residual is zero, then evaluate the model."]
    ],
    ex: [
      ["Second differences", r`A table gives $f(0) = 3$, $f(1) = 6$, $f(2) = 13$. What is $f(3)$?`, [["Differences: $6 - 3 = 3$, then $13 - 6 = 7$."], ["Second difference: $7 - 3 = 4$, so the next difference is $7 + 4 = 11$."], ["$f(3) = 13 + 11 = 24$. The model is $f(x) = 2x^2 + x + 3$: $2(9) + 3 + 3 = 24$."]]],
      ["Regression", r`The points $(1, 4)$, $(2, 9)$, $(3, 16)$ lie on $y = ax^2 + bx + c$. What is $a + b + c$?`, [["Desmos path: table with those points, then `y1~a*x1^2+b*x1+c`. You get $a = 1$, $b = 2$, $c = 1$."], ["Check with $x = 2$: $4 + 4 + 1 = 9$."], ["Residual 0 confirms the fit. $a + b + c = 4$, which is also $f(1)$."]]]
    ],
    traps: [["Trusting a fit with nonzero residual", r`A perfect parabola through three points has zero residual. A nonzero value means a typo in the table.`, r`R^2\neq 1\ \text{accepted}`, r`\text{check the table}`]],
    dbg: { prompt: "A quadratic function has f(0) = 3, f(1) = 6 and f(2) = 13. What is f(3)? Find the first wrong line.", lines: [r`f(0)=3,\ f(1)=6,\ f(2)=13`, r`\text{differences: }3,\ 7`, r`\text{next difference: }7+3=10`, "f(3)=13+10=23"], err: 2, reasons: ["The differences go up by 4, so use 7 + 4", "The next difference should double, so use 7 + 7", "The next difference stays the same, so use 7"], counter: "With f(x) = 2x^2 + x + 3, f(3) = 24, and 13 + 10 = 23 is not that.", fixed: r`13+11=24` }
  }),

  "U4.S7": lesson({
    id: "U4.S7",
    minutes: 12,
    why: r`By now you have four ways to attack a quadratic: factoring, Vieta, the discriminant, and Desmos. The SAT usually has one clearly fastest route, and choosing it saves a minute or more in Module 2. This lesson trains the choice by looking at what each question really asks.`,
    intuition: r`Match the question to the tool. A question about the sum or product of solutions calls for Vieta. A question about the number of solutions, or one value of k, calls for the discriminant. A question that wants actual solutions with friendly numbers calls for factoring. A question with messy coefficients where the solutions are needed calls for Desmos. The key is to read the target before you pick up a tool.`,
    rule: { label: "Match the question to the tool", summary: "Sum or product: Vieta. Count or k: discriminant. Nice roots: factor. Messy roots: Desmos or the formula." },
    steps: [
      ["Read the target", "Sum, product, count, or the roots themselves."],
      ["Choose the tool", "Use the one-line tool that gives only what is asked."],
      ["Run it", "Do the minimum needed and answer."]
    ],
    ex: [
      ["Pick Vieta", r`What is the product of the solutions of $5x^2 - 20x + 8 = 0$?`, [["Product is $c/a = 8/5$."], ["No solving is needed, since roots are not asked for."]]],
      ["Pick the discriminant", r`How many real solutions does $x^2 + 4x + 7 = 0$ have?`, [["$D = 16 - 28 = -12 < 0$."], ["There are no real solutions."]]]
    ],
    traps: [["Solving fully when only a sum is asked", r`Finding both roots takes a minute. The sum is $-b/a$ in a few seconds.`, r`\text{solve both roots}`, r`-\tfrac{b}{a}`]],
    dbg: { prompt: "Find the first wasteful line for 'the sum of the solutions of 3x^2 - 12x + 7 = 0'.", lines: ["~Use the quadratic formula for both roots", "~Add the two decimals", "~Answer: about 4"], err: 0, reasons: ["Vieta gives the sum as 12/3 = 4 in one line", "The formula does not work on this equation", "The roots must be factored first"], counter: "Vieta's sum -b/a = 4 matches, in one step instead of three.", fixed: r`-\tfrac{b}{a}=4` },
    contrast: ["Which tool fits", "Asked for a sum, product or count", r`-\tfrac{b}{a},\ \tfrac{c}{a},\ D`, "One line from the coefficients.", "Asked for the roots", r`(x-p)(x-q)=0`, "Factor, formula or Desmos."]
  }),

  "U4.S8": lesson({
    id: "U4.S8",
    minutes: 16,
    why: r`Stretch questions on quadratics come in three common kinds. One hides a quadratic inside a larger expression. One asks which integer values make an expression factor. One asks how many factors a number has. They look unusual, but each has a short method once you recognize the structure.`,
    intuition: r`**1. A hidden quadratic.** Solve $x^4 - 13x^2 + 36 = 0$. The piece $x^2$ is repeated, because $x^4 = (x^2)^2$. Let $u = x^2$. The equation becomes an ordinary quadratic:

$u^2 - 13u + 36 = 0$

$(u - 4)(u - 9) = 0$

So $u = 4$ or $u = 9$. Now go back to $x$. From $x^2 = 4$, $x = \pm 2$. From $x^2 = 9$, $x = \pm 3$. There are four real solutions. Using one letter for a repeated piece is called **substitution**.

**2. Integer factors.** For which integers $b$ does $x^2 + bx + 6$ factor over the integers? That means it factors using only integers. The two numbers in the factors must multiply to 6 and add to $b$:

$1$ and $6$ give $b = 7$

$2$ and $3$ give $b = 5$

$-1$ and $-6$ give $b = -7$

$-2$ and $-3$ give $b = -5$

That is 4 values of $b$. When the coefficient of $x^2$ is 1, factoring over the integers also means that the roots are integers. Their product is the constant, 6, and their sum is $-b$. Counting the pairs counts the valid choices.

**3. Counting factors.** How many positive integer factors does 12 have? Write its **prime factorization**, the number as a product of primes: $12 = 2^2 \cdot 3^1$. Add 1 to each exponent and multiply:

$(2 + 1)(1 + 1) = 6$

Check by listing them: 1, 2, 3, 4, 6 and 12. This works because a factor of 12 can use no 2s, one 2 or two 2s, which is 3 choices, and no 3s or one 3, which is 2 choices.`,
    rule: { label: "Structure and counting", latex: r`x^4-5x^2+4=(x^2-1)(x^2-4),\quad N=p^a q^b\Rightarrow(a+1)(b+1)\ \text{factors}`, summary: "Substitute for a repeated piece. For integer roots, list the factor pairs. To count the positive factors of $N$, write $N$ as a product of powers of different primes $p$ and $q$, add 1 to each exponent and multiply." },
    steps: [
      ["Spot the structure", "Look for a repeated piece, such as $x^2$ inside a degree-4 expression (one whose highest power is $x^4$)."],
      ["Substitute", "Let $u$ stand for the repeated piece. Solve the quadratic in $u$."],
      ["Back-substitute", "Replace $u$ with the original piece and solve for $x$. A positive value of $x^2$ gives two real solutions, zero gives one and a negative value gives none."],
      ["For counting", "List the factor pairs of the constant, including the negative pairs. Each pair's sum is a possible middle coefficient. To count the factors of a number, use its prime factorization."]
    ],
    ex: [
      ["Substitution", r`How many real solutions does $x^4 - 5x^2 + 4 = 0$ have?`, [["Let $u = x^2$: $u^2 - 5u + 4 = 0$, so $u = 1$ or $u = 4$."], ["Back-substitute: $x^2 = 1$ gives $\\pm 1$, and $x^2 = 4$ gives $\\pm 2$."], ["There are 4 real solutions."]]],
      ["Integer roots", r`For how many integers $b$ does $x^2 + bx + 12$ factor into two binomials with integer coefficients?`, [["Factor pairs of 12: $(1,12), (2,6), (3,4)$ and their negatives."], ["Each pair gives $b$ as the sum: $13, 8, 7$ and $-13, -8, -7$."], ["That is 6 integer values of $b$."]]]
    ],
    traps: [["Forgetting negative pairs", r`A positive product can come from two negative factors, giving a negative $b$.`, r`b\in\{13,8,7\}`, r`b\in\{\pm13,\pm8,\pm7\}`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`u=x^2,\ u^2-5u+4=0`, r`u=1\ \text{or}\ u=4`, r`x=1\ \text{or}\ x=4`], err: 2, reasons: ["$u = x^2$, so $x = \\pm 1$ or $x = \\pm 2$", "u should equal x", "The equation has only one solution"], counter: "At x = 4: 256 - 80 + 4 = 180, not 0.", fixed: r`x=\pm1,\ \pm2` },
    contrast: ["Positive and negative pairs", "Positive pairs", r`(3)(4):\ b=7`, "Both factors positive.", "Negative pairs", r`(-3)(-4):\ b=-7`, "Both factors negative; product still positive."]
  })
};
