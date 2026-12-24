/** Unit 4 lessons: function notation, inverses, graph reading, exponentials, asymptotes/piecewise, logarithms. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U4_LESSONS: Record<string, Lesson> = {
  "U4.S1": lesson({
    id: "U4.S1",
    minutes: 6,
    why: r`Function notation, two-table compositions like $g(f(6))$, and domain restrictions appear across the middle of the Enhanced ACT and underpin every later function skill. Reading compositions inside-out and checking for zero denominators or negative square roots prevents the two classic errors.`,
    intuition: r`A function $f$ is a rule that takes an input and hands back one output. In a nested composition $g(f(x))$, work from the inside out: first feed $x$ into the inner machine $f$ to get an output, then drop that output into the outer machine $g$. Domain means all inputs the rule can safely accept without dividing by zero or taking an even root of a negative number; range means all outputs the rule actually produces.`,
    rule: {
      label: "Inside-out composition and real-domain checks",
      latex: r`(g \circ f)(x) = g(f(x));\qquad \text{denominators} \neq 0,\quad \text{even-root insides} \ge 0`,
      summary: "Evaluate compositions from the innermost parentheses outward, and exclude any input that causes a zero denominator or a negative number inside an even root."
    },
    steps: [
      ["Evaluate the inner function first", "In g(f(x)), compute f(x) completely before touching g — whether from an equation or from a table."],
      ["Substitute expressions inside parentheses", "When evaluating f(x + 2), wrap (x + 2) in parentheses everywhere x appears in the rule."],
      ["Check domain restrictions", "Set denominators unequal to 0 and expressions under square roots >= 0; use Desmos function definition (C6) for repeated evaluations."]
    ],
    ex: [
      [
        "Inside-out composition",
        r`Let $f(x) = 2x - 5$ and $g(x) = x^2 + 1$. What is the value of $g(f(4))$?`,
        [
          ["Evaluate the inner function $f(4)$ first.", r`f(4) = 2(4) - 5 = 3`],
          ["Feed that output, 3, into the outer function $g$.", r`g(3) = 3^2 + 1 = 10`],
          ["Notice the reverse order $f(g(4)) = f(17) = 29$ gives a completely different value."]
        ]
      ],
      [
        "Domain with both a radical and a denominator",
        r`What is the domain of $h(x) = \dfrac{\sqrt{x - 3}}{x - 7}$ over the real numbers?`,
        [
          [r`The expression under the square root must be nonnegative: $x - 3 \ge 0 \Rightarrow x \ge 3$.`, r`x \ge 3`],
          [r`The denominator cannot be zero: $x - 7 \neq 0 \Rightarrow x \neq 7$.`, r`x \neq 7`],
          [r`Combine both conditions: all real numbers $x \ge 3$ except $x = 7$.`]
        ]
      ]
    ],
    traps: [
      ["Reversing the order of composition", r`Computing $f(g(4)) = 29$ instead of $g(f(4)) = 10$ evaluates the outer function first.`, r`f(g(4)) = 29`, r`g(f(4)) = g(3) = 10`],
      ["Forgetting to exclude a zero denominator", r`In $\frac{\sqrt{x-3}}{x-7}$, saying $x \ge 3$ forgets that $x = 7$ makes the denominator 0.`, r`x \ge 3 \text{ (misses } x \neq 7\text{)}`, r`x \ge 3 \text{ and } x \neq 7`]
    ],
    dbg: {
      prompt: "Given f(x) = x + 3 and g(x) = 2x, find g(f(5)). Find the first line that goes wrong.",
      lines: [r`g(5) = 2(5) = 10`, r`f(10) = 10 + 3 = 13`, r`\text{So } g(f(5)) = 13`],
      err: 0,
      reasons: ["In g(f(5)), f is the inner function and must be evaluated first: f(5) = 8, then g(8) = 16.", "2 times 5 is 7, not 10.", "You must multiply f(5) and g(5) together."],
      counter: "Working inside-out gives f(5) = 5 + 3 = 8 and then g(8) = 2(8) = 16, whereas 13 is f(g(5)).",
      fixed: r`f(5) = 8 \implies g(f(5)) = g(8) = 16`
    },
    contrast: [
      "Order matters in composition",
      "g(f(4)) — f first, then g",
      r`f(4) = 3 \implies g(3) = 3^2 + 1 = 10`,
      "The inner machine f runs first and passes 3 into g.",
      "f(g(4)) — g first, then f",
      r`g(4) = 17 \implies f(17) = 2(17) - 5 = 29`,
      "Swapping the order changes the intermediate number and the final answer."
    ],
    refresherBullets: [
      "f(4) means substitute 4 for x; it does NOT mean f multiplied by 4.",
      "Every point (a, b) on the graph of y = f(x) means f(a) = b.",
      "Division by zero is never allowed in real-valued functions."
    ],
    prereqs: ["U2.S1"]
  }),

  "U4.S2": lesson({
    id: "U4.S2",
    minutes: 6,
    why: r`Inverse-function questions appear on roughly half of Enhanced ACT forms. They ask you to find $f^{-1}(x)$, to read an inverse value from a table, or to use composition to justify whether two functions undo each other.`,
    intuition: r`An **inverse function** $f^{-1}$ runs the original function backward, swapping every input and output. If $f(4) = 7$, then $f^{-1}(7) = 4$. On a graph, swapping $x$ and $y$ reflects the curve across the diagonal line $y = x$.

To find the formula for $f^{-1}(x)$, write $y = f(x)$, swap the letters $x$ and $y$, and solve for the new $y$.

To verify that $g$ is the inverse of $f$, check that $f(g(x)) = x$ and $g(f(x)) = x$. Putting one function inside another like this is called **composition**.`,
    rule: {
      label: "Swap inputs and outputs",
      latex: r`f(a) = b \iff f^{-1}(b) = a;\qquad f(f^{-1}(x)) = x \text{ and } f^{-1}(f(x)) = x`,
      summary: "Swap x and y then solve for y to find f⁻¹(x). On a table, look up b in the output column to read f⁻¹(b) from the input column."
    },
    steps: [
      ["Swap x and y first", "Replace f(x) with y, swap x and y, then solve for y to get f⁻¹(x)."],
      ["Read tables backward for f⁻¹(b)", "Do not plug b into the x column; locate b in the f(x) column and read its matching x."],
      ["Verify inverse pairs by composition", "Check that both f(g(x)) = x and g(f(x)) = x. Testing one number, such as x = 5, can show that a pair is wrong, but it cannot prove that the pair is right."]
    ],
    ex: [
      [
        "Finding the formula for an inverse",
        r`Let $f(x) = 3x - 5$. What is $f^{-1}(x)$?`,
        [
          ["Write $y = 3x - 5$, then swap $x$ and $y$.", r`x = 3y - 5`],
          ["Solve for $y$.", r`3y = x + 5 \Rightarrow y = \frac{x + 5}{3}`],
          [r`Check with $x = 4$: $f(4) = 7$, and $f^{-1}(7) = \frac{7 + 5}{3} = 4$.`]
        ]
      ],
      [
        "Verifying an inverse pair with composition",
        r`Do $f(x) = 4x - 2$ and $g(x) = \dfrac{x + 2}{4}$ undo each other?`,
        [
          ["Compute $f(g(x))$.", r`f(g(x)) = 4\left(\frac{x + 2}{4}\right) - 2 = (x + 2) - 2 = x`],
          ["Compute $g(f(x))$.", r`g(f(x)) = \frac{(4x - 2) + 2}{4} = \frac{4x}{4} = x`],
          ["Both compositions return $x$, so yes, $g$ is the inverse of $f$."]
        ]
      ]
    ],
    traps: [
      ["Confusing f⁻¹(x) with the reciprocal 1/f(x)", r`The $-1$ superscript on a function name means inverse, not $\frac{1}{3x - 5}$.`, r`f^{-1}(x) = \frac{1}{3x - 5}`, r`f^{-1}(x) = \frac{x + 5}{3}`],
      ["Forgetting to undo operations in reverse order", r`For $f(x) = 3x - 5$, undoing $-5$ comes before dividing by 3, giving $\frac{x + 5}{3}$, not $\frac{x}{3} + 5$.`, r`\frac{x}{3} + 5`, r`\frac{x + 5}{3}`]
    ],
    dbg: {
      prompt: "Find the inverse of f(x) = 2x + 6. Find the first line that goes wrong.",
      lines: [r`y = 2x + 6`, r`x = 2y + 6`, r`y = \frac{x}{2} + 6`],
      err: 2,
      reasons: ["You must subtract 6 from x before dividing by 2, giving (x - 6)/2 = x/2 - 3.", "You should not swap x and y.", "The inverse of 2x + 6 is 1/(2x + 6)."],
      counter: "At x = 1, f(1) = 8; plugging 8 into x/2 + 6 gives 10 instead of 1, whereas (8 - 6)/2 = 1.",
      fixed: r`x - 6 = 2y \implies f^{-1}(x) = \frac{x - 6}{2}`
    },
    prereqs: ["U4.S1"]
  }),

  "U4.S3": lesson({
    id: "U4.S3",
    minutes: 10,
    why: r`Each Enhanced ACT form has one or two graph-reading questions like these. They ask how fast a function changes, where it is **increasing** (rising from left to right), whether its graph is symmetric, or how the graph moves when the rule changes. This lesson takes the ideas one at a time. Most of these questions need careful reading more than long algebra.`,
    intuition: r`**1. Average rate of change.** Take $f(x) = x^2$ from $x = 1$ to $x = 3$. The outputs are $f(1) = 1$ and $f(3) = 9$. The output rose 8 while $x$ rose 2:

$\frac{9 - 1}{3 - 1} = 4$

This is the slope of the straight line through $(1, 1)$ and $(3, 9)$. A line through two points of a graph is called a **secant line**. For any **interval** $[a, b]$, meaning $x$ from $a$ to $b$, the **average rate of change** is the slope of the secant line through $(a, f(a))$ and $(b, f(b))$. It is a slope, so one y-value is never enough to find it.

**2. Shifts.** The graph of $f(x) = x^2$ has its lowest point at $(0, 0)$. Add 5 outside the function: $x^2 + 5$. Every output is 5 larger, so the lowest point moves up to $(0, 5)$. A change **outside** the parentheses is vertical, and it acts the way it looks. Likewise, $-f(x)$ changes the sign of every output, so the graph flips over the x-axis.

Now subtract 3 inside: $(x - 3)^2$. The lowest point comes where $x - 3 = 0$, so $x = 3$. The graph moved right 3, not left. Adding or subtracting **inside** the parentheses is horizontal, and it acts opposite to its sign. This is because $x$ must be 3 larger to give $f$ the same input as before.

**3. Symmetry.** For $f(x) = x^2$, $f(2) = 4$ and $f(-2) = 4$. Opposite inputs give the same output, so the y-axis is a mirror line. A function like this is **even**: $f(-x) = f(x)$.

For $f(x) = x^3$, $f(2) = 8$ and $f(-2) = -8$. Opposite inputs give opposite outputs. The graph looks the same after a half turn ($180^\circ$) around the origin. A function like this is **odd**: $f(-x) = -f(x)$.`,
    rule: {
      label: "Average rate of change, symmetry and shifts",
      latex: r`\text{AROC} = \frac{f(b) - f(a)}{b - a};\qquad f(x - h) + k \text{ shifts right } h,\text{ up } k`,
      summary: "Average rate of change (AROC) is the change in y divided by the change in x. Outside changes act vertically, as written. Inside changes act horizontally, opposite to their sign."
    },
    steps: [
      ["Compute average rate of change as slope", "Find both endpoints (a, f(a)) and (b, f(b)), then divide (f(b) - f(a)) by (b - a)."],
      ["Check for even or odd symmetry", "Even means f(-x) = f(x), a mirror image across the y-axis, like x². Odd means f(-x) = -f(x), symmetry about the origin, like x³."],
      ["Separate inside from outside", "In f(x - 3) + 5, the -3 is inside, so the graph shifts right 3. The +5 is outside, so the graph shifts up 5."]
    ],
    ex: [
      [
        "Average rate of change on an interval",
        r`For $f(x) = x^2 + 2x$, what is the average rate of change of $f$ from $x = 1$ to $x = 4$?`,
        [
          ["Evaluate $f$ at both endpoints.", r`f(1) = 1^2 + 2(1) = 3,\qquad f(4) = 4^2 + 2(4) = 24`],
          ["Divide change in $y$ by change in $x$.", r`\frac{f(4) - f(1)}{4 - 1} = \frac{24 - 3}{3} = \frac{21}{3} = 7`]
        ]
      ],
      [
        "Shifts and symmetry",
        r`How does the graph of $g(x) = f(x - 3) + 5$ relate to $f(x)$? Also, if $f$ is an odd function and $f(2) = -6$, what is $f(-2)$?`,
        [
          ["Inside $-3$ shifts the graph right 3 units; outside $+5$ shifts it up 5 units."],
          ["For an odd function, $f(-x) = -f(x)$, so negate the output.", r`f(-2) = -f(2) = -(-6) = 6`]
        ]
      ]
    ],
    traps: [
      ["Giving f(b) - f(a) without dividing by b - a", r`From $x = 1$ to $x = 4$, the change in $y$ is 21, but the average rate of change divides by $4 - 1 = 3$ to get 7.`, r`24 - 3 = 21`, r`\frac{24 - 3}{4 - 1} = 7`],
      ["Shifting f(x - 3) left instead of right", r`To get the same input as $f(0)$, $x - 3 = 0$ needs $x = +3$, so $f(x - 3)$ moves right 3.`, r`f(x - 3) \to \text{left } 3`, r`f(x - 3) \to \text{right } 3`]
    ],
    dbg: {
      prompt: "Describe how the graph of y = (x + 2)² - 4 shifts from y = x². Find the first line that goes wrong.",
      lines: ["~Compare y = (x + 2)² - 4 to y = x²", "~The +2 inside moves the graph 2 units to the right", "~The -4 outside moves the graph 4 units down"],
      err: 1,
      reasons: ["Inside changes act opposite to their sign: (x + 2)² shifts the graph 2 units to the left, not right.", "The -4 outside moves the graph 4 units up.", "Squaring cancels the +2 shift completely."],
      counter: "The vertex of y = (x + 2)² - 4 sits at (-2, -4), which is 2 units left of (0, 0), not 2 units right.",
      fixed: r`\text{Vertex }(-2, -4):\ \text{2 units left and 4 units down}`
    },
    contrast: [
      "Inside vs. outside transformation",
      "Inside: f(x - 3)",
      r`(0, f(0)) \mapsto (3, f(0))`,
      "Shifts horizontally 3 units right (opposite of the minus sign).",
      "Outside: f(x) - 3",
      r`(0, f(0)) \mapsto (0, f(0) - 3)`,
      "Shifts vertically 3 units down (matches the minus sign)."
    ],
    prereqs: ["U4.S1", "U2.S2"]
  }),

  "U4.S4": lesson({
    id: "U4.S4",
    minutes: 10,
    why: r`Exponential growth and decay models average 1.5 items per Enhanced ACT form. Nearly every question tests two ideas: reading the percent rate from the base $b$ (not confusing $1.045$ with $104.5\%$ growth) and putting a doubling or tripling period in the denominator of the exponent.`,
    intuition: r`In $y = a \cdot b^x$, $a$ is the starting amount at $x = 0$, and $b$ is the multiplier applied each time $x$ increases by 1. If $b > 1$, the percent growth rate is $b - 1$ (so $b = 1.045$ means $4.5\%$ growth); if $0 < b < 1$, the percent decay rate is $1 - b$ (so $b = 0.88$ means $12\%$ decay). When a quantity triples every 4 years, one tripling happens only after $t = 4$, so the exponent must be $t/4$ (giving $t/4 = 1$ at $t = 4$), never $4t$.`,
    rule: {
      label: "Exponential model and period exponent",
      latex: r`y = a \cdot b^{t/k};\qquad b = 1 + r \text{ (growth)},\quad b = 1 - r \text{ (decay)}`,
      summary: "Read the starting value from a, read the percent rate from |b - 1|, and divide t by the period k when growth happens once every k units of time."
    },
    steps: [
      ["Ask for start, factor, percent rate or future value", "Check whether the prompt asks for the base b, the percent change r, or the output after t years."],
      ["Pull the starting amount, factor and period", "Convert percent rate r to factor 1 + r (growth) or 1 - r (decay); note any 'every k years' period."],
      ["Build y = a · b^(t/k) and check", "Plug in t = 0 (must give a) and t = k (must multiply a by b once) to verify the exponent is t/k, not kt."]
    ],
    ex: [
      [
        "Triples every k years",
        r`A colony starts with $500$ cells and triples every $4$ years. Write the model $P(t)$ after $t$ years and find the population after $8$ years.`,
        [
          ["Ask: formula $P(t)$ and value at $t = 8$."],
          ["Pull: start $a = 500$, factor $b = 3$, period $k = 4$ years."],
          ["Build with exponent $t/4$ so $t = 4$ gives one tripling.", r`P(t) = 500(3)^{t/4}`],
          [r`Evaluate at $t = 8$ and check: 8 years is 2 four-year periods, so $500 \to 1500 \to 4500$.`, r`P(8) = 500(3)^{8/4} = 500(3^2) = 4500`]
        ]
      ],
      [
        "Reading percent rate and solving for b from a table",
        r`An investment follows $A(t) = 1200(1.045)^t$. What is the annual percent growth rate? Also, if an exponential function passes through $(0, 40)$ and $(2, 90)$, what is its base $b$?`,
        [
          ["Subtract 1 from the factor $1.045$ to get the rate.", r`r = 1.045 - 1 = 0.045 = 4.5\% \text{ per year}`],
          ["From $(0, 40)$, $a = 40$. Plug $(2, 90)$ into $40b^x$.", r`40b^2 = 90 \Rightarrow b^2 = \frac{9}{4} = 2.25 \Rightarrow b = 1.5`]
        ]
      ]
    ],
    traps: [
      ["Reading factor 1.008 as 8% or 100.8% growth", r`Always subtract 1 first: $1.008 - 1 = 0.008 = 0.8\%$ growth, not $8\%$.`, r`1.008 \to 8\%\text{ growth}`, r`1.008 - 1 = 0.008 = 0.8\%\text{ growth}`],
      ["Multiplying t by the period instead of dividing", r`Tripling every 4 years uses $3^{t/4}$, not $3^{4t}$ (which would triple 4 times per year!).`, r`500(3)^{4t}`, r`500(3)^{t/4}`]
    ],
    dbg: {
      prompt: "A bacteria count starts at 200 and doubles every 3 hours. Find the formula after t hours. Find the first line that goes wrong.",
      lines: ["~Start is 200 and factor is 2", r`N(t) = 200(2)^{3t}`, r`\text{Check at } t = 3:\ N(3) = 200(2^9) = 102{,}400`],
      err: 1,
      reasons: ["Doubling once every 3 hours requires exponent t/3 so t = 3 gives one doubling (400), not 3t.", "The factor should be 3 instead of 2.", "Doubling means adding 2t instead of multiplying."],
      counter: "After 3 hours the count should double once from 200 to 400; 200(2)^(3/3) = 400, whereas 200(2)^(3·3) = 102,400.",
      fixed: r`N(t) = 200(2)^{t/3}`
    },
    prereqs: ["U4.S1", "U1.S3", "U1.S5"]
  }),

  "U4.S5": lesson({
    id: "U4.S5",
    minutes: 6,
    why: r`Three kinds of questions in the second half of the Enhanced ACT belong together: lines that a graph approaches, functions with different rules on different intervals, and costs that rise in steps. Two habits handle them. Factor before you judge a denominator, and check whether a boundary uses $<$ or $\le$.`,
    intuition: r`**1. Holes and vertical asymptotes.** Start with a function that is already factored:

$f(x) = \frac{(x - 1)(x + 4)}{(x - 1)(x - 2)}$

A fraction made of two polynomials, $\frac{p(x)}{q(x)}$, is called a **rational function**. This one is undefined at $x = 1$ and at $x = 2$, because each makes the denominator 0. The graph does something different at each.

At $x = 1$, the factor $(x - 1)$ cancels. What is left is $\frac{x + 4}{x - 2}$, and at $x = 1$ that equals $-5$. The graph heads toward $(1, -5)$ but is missing that one point. This is a **hole**.

At $x = 2$, the factor $(x - 2)$ stays in the denominator. Try $x = 2.01$: $\frac{6.01}{0.01} = 601$. Closer to 2, the values are larger still. The graph shoots up or down beside the line $x = 2$. This line is a **vertical asymptote** (VA). An **asymptote** is a line that a graph gets closer and closer to.

So a factor that cancels completely makes a hole, and a factor left in the denominator makes a vertical asymptote.

**2. Horizontal asymptotes.** These describe the graph far to the left or right. Compare the **degrees**, the highest powers of $x$ on the top and bottom.

In $\frac{x}{x^2 + 1}$ the bottom has the higher degree. At $x = 100$ the value is about 0.01, so the graph approaches $y = 0$.

In $\frac{2x + 1}{x - 3}$ the degrees are equal. At $x = 1000$ the value is about 2.007, so the graph approaches $y = 2$. That is the ratio of the **leading coefficients**, the numbers in front of the highest powers: $\frac{2}{1}$.

If the top has the higher degree, there is no horizontal asymptote.

**3. Piecewise functions.** A **piecewise function** uses different rules, called branches, for different inputs. Suppose $f(x) = x + 1$ when $x < 2$, and $f(x) = 3x$ when $x \ge 2$. To find $f(2)$, choose the one branch whose inequality includes 2. That is $x \ge 2$, so $f(2) = 3(2) = 6$.`,
    rule: {
      label: "Holes, asymptotes and piecewise branches",
      latex: r`\text{canceled } (x - c) \to \text{hole};\qquad \text{remaining } (x - d) \text{ in denom} \to \text{VA } x = d`,
      summary: "Factor before you look for vertical asymptotes. Canceled factors make holes, and factors left in the denominator make vertical asymptotes. For piecewise rules, check $\\le$ or $<$ at the boundary: the first is inclusive (it includes the boundary) and the second is strict (it does not)."
    },
    steps: [
      ["Factor numerator and denominator first", "Cancel any shared factor. That x-value is a hole, not an asymptote. Set each factor left in the denominator equal to 0 to find the vertical asymptotes."],
      ["Compare degrees for the horizontal asymptote", "If the bottom has the higher degree, the asymptote is y = 0. If the degrees are equal, it is y = the ratio of the leading coefficients."],
      ["Match the exact branch in piecewise or step rules", "Read whether the boundary uses < or ≤. A price for \"each hour or fraction thereof\" is a step function: any part of an hour is billed as a full hour, so round up. This is also called a ceiling model."]
    ],
    ex: [
      [
        "Hole vs. vertical and horizontal asymptotes",
        r`Find any holes, vertical asymptotes and horizontal asymptotes of $r(x) = \dfrac{x^2 - 9}{x^2 - x - 6}$.`,
        [
          ["Factor both top and bottom.", r`r(x) = \frac{(x - 3)(x + 3)}{(x - 3)(x + 2)}`],
          ["$(x - 3)$ cancels, leaving a hole at $x = 3$ (not an asymptote)."],
          ["Leftover denominator $x + 2 = 0$ gives vertical asymptote $x = -2$. Equal degrees (2 and 2) give horizontal asymptote $y = 1/1 = 1$."]
        ]
      ],
      [
        "Ceiling / step-function cost model",
        r`A garage charges 4 dollars for up to 1 hour, plus 3 dollars for each additional hour or fraction of an hour. How much does parking for $2.4$ hours cost, in dollars?`,
        [
          ["Round $2.4$ hours up to the next whole hour: 3 billed hours."],
          ["First hour costs 4 dollars; the 2 additional hours cost $2(3) = 6$ dollars.", r`4 + 2(3) = 10 \text{ dollars}`]
        ]
      ]
    ],
    traps: [
      ["Calling a canceled factor a vertical asymptote", r`In $\frac{(x-3)(x+3)}{(x-3)(x+2)}$, $x = 3$ is a hole, not a vertical asymptote; only $x = -2$ is an asymptote.`, r`\text{VA at } x = 3 \text{ and } x = -2`, r`\text{hole at } x = 3,\ \text{VA at } x = -2`]
    ],
    dbg: {
      prompt: "Find all vertical asymptotes of f(x) = (x² - 4) / (x - 2). Find the first line that goes wrong.",
      lines: [r`\text{Denominator is } x - 2 = 0`, r`x = 2`, "~So f(x) has a vertical asymptote at x = 2"],
      err: 2,
      reasons: ["Factoring gives (x - 2)(x + 2)/(x - 2), so (x - 2) cancels and x = 2 is a hole, not a vertical asymptote.", "The denominator equals zero at x = -2, not x = 2.", "Rational functions never have vertical asymptotes."],
      counter: "Near x = 2 (for instance x = 2.001), f(2.001) = 4.001 approaches 4 instead of shooting off, confirming a hole at (2, 4).",
      fixed: r`\frac{(x - 2)(x + 2)}{x - 2} = x + 2\ (x \neq 2) \implies \text{hole at } x = 2,\ \text{no VA}`
    },
    contrast: [
      "Hole vs. vertical asymptote",
      "Factor cancels: (x - 3)/(x - 3)",
      r`\frac{(x - 3)(x + 3)}{(x - 3)(x + 2)} \text{ at } x = 3`,
      "Graph approaches a finite height (6/5) with a single missing dot: a hole.",
      "Factor remains: 1/(x + 2)",
      r`\frac{x + 3}{x + 2} \text{ at } x = -2`,
      "Denominator shrinks toward 0 while numerator stays nonzero: vertical asymptote x = -2."
    ],
    prereqs: ["U4.S1", "U3.S5"]
  }),

  "U4.S6": lesson({
    id: "U4.S6",
    minutes: 6,
    why: r`Logarithms sit in the Watch tier on the Enhanced ACT: they show up occasionally near the back of the test and are straightforward points if you know the one-line loop that converts a log equation into an exponential equation.`,
    intuition: r`A logarithm simply asks "what exponent turns the base into this number?" So $\log_b(x) = y$ is the exact same statement as $b^y = x$. Because logarithms ARE exponents, their laws mirror the exponent laws: multiplying inside a log adds the logs, dividing inside subtracts them, and an exponent inside pulls out in front as a multiplier. Finally, because a positive base raised to any real power is always positive, the input of a log must be strictly greater than zero.`,
    rule: {
      label: "Log-exponent loop and log laws",
      latex: r`\log_b(x) = y \iff b^y = x\ (x > 0);\qquad \log_b(MN) = \log_b M + \log_b N`,
      summary: "Convert log_b(x) = y straight to b^y = x, remember logs turn products into sums (never split log(a + b)), and check that every log input is > 0."
    },
    steps: [
      ["Rewrite log form in exponential form", "Base b raised to the right-hand side y equals the inside x: log_b(x) = y ↔ b^y = x."],
      ["Use the three log laws for products, quotients and powers", "log(MN) = log M + log N, log(M/N) = log M - log N, and log(M^k) = k log M."],
      ["Check the domain x > 0", "Reject any solution that makes the expression inside a logarithm zero or negative."]
    ],
    ex: [
      [
        "Solving a log equation by rewriting as an exponent",
        r`Solve $\log_3(2x - 1) = 4$ for $x$.`,
        [
          ["Rewrite in exponential form: base 3 to the 4th power equals $2x - 1$.", r`2x - 1 = 3^4 = 81`],
          ["Solve for $x$ and check domain ($2(41) - 1 = 81 > 0$).", r`2x = 82 \Rightarrow x = 41`]
        ]
      ],
      [
        "Combining logs with the same base",
        r`Evaluate $\log_2(12) + \log_2(4) - \log_2(6)$.`,
        [
          ["Combine addition into multiplication and subtraction into division inside one log.", r`\log_2\left(\frac{12 \cdot 4}{6}\right) = \log_2(8)`],
          ["Ask: 2 to what power is 8?", r`\log_2(8) = 3`]
        ]
      ]
    ],
    traps: [
      ["Splitting log(a + b) into log a + log b", r`Addition INSIDE a log never splits; only multiplication inside a log becomes addition of logs.`, r`\log_2(4 + 4) = \log_2 4 + \log_2 4 = 4`, r`\log_2(4 + 4) = \log_2 8 = 3`]
    ],
    dbg: {
      prompt: "Evaluate log₂(8 + 8). Find the first line that goes wrong.",
      lines: [r`\log_2(8 + 8)`, r`= \log_2(8) + \log_2(8)`, r`= 3 + 3 = 6`],
      err: 1,
      reasons: ["Logarithms do not split across addition: add inside first to get log₂(16) = 4.", "log₂(8) equals 4, not 3.", "You should multiply 3 by 3 instead of adding."],
      counter: "8 + 8 = 16 = 2⁴, so log₂(16) = 4, whereas log₂(8) + log₂(8) = 6 (which is log₂(64)).",
      fixed: r`\log_2(8 + 8) = \log_2(16) = 4`
    },
    contrast: [
      "Product vs. sum inside a log",
      "Product splits into a sum",
      r`\log_2(8 \cdot 8) = \log_2(8) + \log_2(8) = 6`,
      "Exponents add when you multiply matching bases: 2³ · 2³ = 2⁶.",
      "Sum stays combined first",
      r`\log_2(8 + 8) = \log_2(16) = 4`,
      "No log law splits a sum inside the parentheses; simplify 8 + 8 first."
    ],
    prereqs: ["U4.S4"]
  })
};
