/** Algebra 1 Unit 1 canonical v2 lessons (U1.S1–U1.S7). */
import type { Lesson } from "@vdm/contracts";

const r = String.raw;

export const U1_LESSONS: Record<string, Lesson> = {
  "U1.S1": {
    id: "U1.S1",
    unit: "U1",
    title: "Point-Slope Form & Writing Linear Equations",
    estimatedMinutes: 12,
    prereqs: [],
    whyItMatters:
      "Real-world linear data almost never hands you the y-intercept on a silver platter. Instead, you usually know a rate of change and a single measurement point, or two snapshots in time. Point-slope form lets you write an exact line equation immediately from any anchor point without guessing or back-solving for the intercept first.",
    intuition:
      "Slope measures the constant ratio of vertical change to horizontal change between ANY two points on a line. If you anchor one known point $(x_1, y_1)$ and let $(x, y)$ be any other point on the line, then the slope formula says $\\frac{y - y_1}{x - x_1} = m$. Multiply both sides by $(x - x_1)$ and point-slope form appears automatically: $y - y_1 = m(x - x_1)$. Notice why signs flip when coordinates are negative: subtracting a negative turns into addition, so $x - (-4)$ becomes $(x + 4)$.",
    keyRule: {
      label: "Point-Slope Form",
      latex: r`y - y_1 = m(x - x_1)`,
      summary: "Anchor any point $(x_1, y_1)$ and slope $m$ directly into $y - y_1 = m(x - x_1)$, watching double negatives when coordinates are negative."
    },
    steps: [
      { title: "Identify slope and anchor point", body: "Read $m$ directly or compute $m = \\frac{y_2 - y_1}{x_2 - x_1}$ from two given points." },
      { title: "Substitute with parentheses", body: "Replace $x_1$ and $y_1$ inside parentheses so $x - (-4)$ cleanly simplifies to $x + 4$." },
      { title: "Distribute the slope", body: "Multiply $m$ across both terms inside $(x - x_1)$, reducing any fractions cleanly." },
      { title: "Isolate y for slope-intercept form", body: "Add or subtract $y_1$ on both sides to finish in $y = mx + b$ form and verify the anchor point satisfies it." }
    ],
    microLabId: "U1.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Negative Coordinates and Fractional Slope",
        prompt: "Write the slope-intercept equation of the line with slope $m = \\frac{2}{3}$ through $(-3, 5)$.",
        promptLatex: r`m = \frac{2}{3}, \quad (-3, 5)`,
        steps: [
          { latex: r`y - 5 = \frac{2}{3}(x - (-3))`, annotation: "Substitute $m$, $x_1 = -3$, and $y_1 = 5$." },
          { latex: r`y - 5 = \frac{2}{3}(x + 3) = \frac{2}{3}x + 2`, annotation: "Simplify $x - (-3)$ to $x + 3$ and distribute $\\frac{2}{3}$." },
          { latex: r`y = \frac{2}{3}x + 7`, annotation: "Add $5$ to both sides to isolate $y$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Line Through Two Points",
        prompt: "Write the equation of the line passing through $(-2, 9)$ and $(2, 1)$.",
        promptLatex: r`(-2, 9) \text{ and } (2, 1)`,
        steps: [
          { latex: r`m = \frac{1 - 9}{2 - (-2)} = \frac{-8}{4} = -2`, annotation: "Compute rise over run." },
          { latex: r`y - 1 = -2(x - 2)`, annotation: "Use $(2, 1)$ as the anchor point." },
          { latex: r`y = -2x + 5`, annotation: "Distribute $-2$ and add $1$ to both sides." }
        ]
      }
    ],
    traps: [
      {
        title: "Dropping the double negative in point-slope form",
        text: "When $x_1$ or $y_1$ is negative, subtracting a negative produces a plus sign. Check by plugging the point back in: both sides must equal $0$.",
        wrongLatex: r`y - 5 = 3(x - 4) \text{ for } (-4, 5)`,
        rightLatex: r`y - 5 = 3(x + 4) \text{ for } (-4, 5)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Write the line with slope $-2$ through $(-3, 4)$ in slope-intercept form. Find the first line that contains a mistake.",
      lines: [
        { latex: r`m = -2,\quad (x_1, y_1) = (-3, 4)` },
        { latex: r`y - 4 = -2(x - 3)` },
        { latex: r`y - 4 = -2x + 6` },
        { latex: r`y = -2x + 10` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Subtracting $-3$ gives $x + 3$, not $x - 3$.", correct: true },
        { label: "The left side should be $y + 4$, not $y - 4$.", correct: false },
        { label: "$-2$ times $-3$ should be $-6$, not $+6$.", correct: false }
      ],
      counterexample: "In $y = -2x + 10$, $x = -3$ gives $y = 16$. The line should pass through $(-3, 4)$.",
      fixedLatex: r`\begin{gathered}y - 4 = -2(x + 3) \\ y = -2x - 2\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SLOPE_INT"
  },

  "U1.S2": {
    id: "U1.S2",
    unit: "U1",
    title: "Standard Form & Intercepts",
    estimatedMinutes: 11,
    prereqs: ["U1.S1"],
    whyItMatters:
      "Suppose apples cost \\$3 each, melons cost \\$4 each, and you spend exactly \\$12. If $x$ is the number of apples and $y$ is the number of melons, then $3x + 4y = 12$. This is **standard form**. It fits any two quantities that share one budget, weight limit or other fixed total.\n\nStandard form also makes a line easy to draw. You can find the two points where it crosses the axes without changing the equation to slope-intercept form.",
    intuition:
      "Graph $3x + 4y = 12$. Every point on the $x$-axis has $y = 0$, so put 0 in for $y$:$$3x + 4(0) = 12$$$$x = 4$$\n\nThe line crosses the $x$-axis at $(4,\\ 0)$. This point is the **x-intercept**.\n\nEvery point on the $y$-axis has $x = 0$, so put 0 in for $x$:$$3(0) + 4y = 12$$$$y = 3$$\n\nThe line crosses the $y$-axis at $(0,\\ 3)$. This point is the **y-intercept**. Two points are enough to draw the line.\n\nA quick way to do this is the **cover-up method**. Cover the $4y$ with a finger and solve $3x = 12$. Then cover the $3x$ and solve $4y = 12$.\n\nThe general form is $Ax + By = C$, where $A$, $B$ and $C$ are numbers. The same two steps work each time. If $A$ and $B$ are not 0, setting $y = 0$ leaves $Ax = C$, and setting $x = 0$ leaves $By = C$. The intercepts are:$$\\left(\\frac{C}{A},\\ 0\\right)\\text{ and }\\left(0,\\ \\frac{C}{B}\\right)$$\n\nNow go from slope-intercept form to standard form. Take $y = -\\frac{3}{4}x + 3$. Multiply every term by 4, then add $3x$ to both sides:$$4y = -3x + 12$$$$3x + 4y = 12$$\n\nOne line can be written in many ways. For example, $6x + 8y = 24$ is this same line. So that everyone writes the same equation, standard form follows three rules. $A$, $B$ and $C$ are integers, with no fractions. $A$ is positive. No whole number larger than 1 divides all three.",
    keyRule: {
      label: "Standard Form Conventions",
      latex: r`Ax + By = C \quad (A, B, C \in \mathbb{Z},\; A > 0,\; \gcd(A, B, C) = 1)`,
      summary: "$A$, $B$ and $C$ must be **integers** (whole numbers and their negatives, written $\\mathbb{Z}$). $A$, the **leading coefficient**, must be positive. The **greatest common divisor**, or gcd, of $A$, $B$ and $C$ is the largest whole number that divides all three. It must be 1. To find an intercept, set the other variable to 0."
    },
    steps: [
      { title: "Clear the fractions first", body: "Multiply every term on both sides by the denominator of the slope. If the constant is a fraction too, use the least common denominator of both." },
      { title: "Put $x$ and $y$ on the left", body: "Add or subtract the $x$-term so that it is on the same side as $y$. The constant stays on the right." },
      { title: "Make $A$ positive, then reduce", body: "If $A$ is negative, multiply every term by $-1$. Then divide every term by any common factor." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Slope-Intercept vs. Standard Form",
      left: { title: "Slope-Intercept", latex: r`y = -\frac{3}{4}x + 3`, summary: "You can read the slope, $-\\frac{3}{4}$, and the $y$-intercept, $(0,\\ 3)$." },
      right: { title: "Standard Form", latex: r`3x + 4y = 12`, summary: "You can find both intercepts, $(4,\\ 0)$ and $(0,\\ 3)$, by covering one term at a time." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Rewriting to Standard Form",
        prompt: "Rewrite $y = \\frac{2}{3}x - 4$ in standard form $Ax + By = C$ with $A > 0$.",
        steps: [
          { latex: r`3y = 2x - 12`, annotation: "Multiply every term by $3$ to clear the fraction." },
          { latex: r`-2x + 3y = -12`, annotation: "Subtract $2x$ from both sides." },
          { latex: r`2x - 3y = 12`, annotation: "Multiply every term by $-1$ so $A > 0$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Cover-Up Intercepts",
        prompt: "Find both intercepts of $4x - 5y = 20$.",
        steps: [
          { latex: r`4x = 20 \Rightarrow (5, 0)`, annotation: "Set $y = 0$ to find the $x$-intercept." },
          { latex: r`-5y = 20 \Rightarrow (0, -4)`, annotation: "Set $x = 0$ to find the $y$-intercept." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting to multiply the constant when you clear a fraction",
        text: "Both sides must be multiplied as a whole, so every term is multiplied. In $y = \\frac{2}{3}x - 4$, the $-4$ is also multiplied by 3, which gives $-12$.",
        wrongLatex: r`y = \frac{2}{3}x - 4 \Rightarrow 3y = 2x - 4`,
        rightLatex: r`y = \frac{2}{3}x - 4 \Rightarrow 3y = 2x - 12`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Rewrite the equation in standard form. Find the first line that contains a mistake.",
      promptLatex: r`y = \frac{3}{5}x + 2`,
      lines: [
        { latex: r`5y = 3x + 2` },
        { latex: r`-3x + 5y = 2` },
        { latex: r`3x - 5y = -2` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "The $2$ was not multiplied by $5$. It should become $10$.", correct: true },
        { label: "$\\frac{3}{5}x$ times $5$ should be $15x$, not $3x$. The $5$s do not cancel.", correct: false },
        { label: "Only the $y$ should be multiplied by $5$. The $\\frac{3}{5}x$ should stay.", correct: false }
      ],
      counterexample: "The point $(0, 2)$ is on the original line, but $3(0) - 5(2) = -10$, not $-2$.",
      fixedLatex: r`\begin{gathered}5y = 3x + 10 \\ 3x - 5y = -10\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SLOPE_INT"
  },

  "U1.S3": {
    id: "U1.S3",
    unit: "U1",
    title: "Parallel & Perpendicular Lines",
    estimatedMinutes: 12,
    prereqs: ["U1.S1", "U1.S2"],
    whyItMatters:
      "Parallel and perpendicular relationships connect algebra directly to geometry, coordinate proofs, computer graphics, and engineering layouts. Being able to generate a perpendicular line through a given point is also a high-frequency skill on both the Digital SAT and Enhanced ACT.",
    intuition:
      "Parallel lines climb at the exact same steepness forever without meeting, so their slopes are identical ($m_2 = m_1$) while their $y$-intercepts differ. Perpendicular lines meet at a $90^\\circ$ right angle: rotating a rise-over-run triangle by $90^\\circ$ swaps rise and run AND reverses direction from uphill to downhill (or downhill to uphill). That is why perpendicular slopes are opposite reciprocals ($m_1 \\cdot m_2 = -1$), and why horizontal lines ($y = c$, slope $0$) are perpendicular to vertical lines ($x = k$, undefined slope).",
    keyRule: {
      label: "Parallel vs. Perpendicular Slopes",
      latex: r`m_{\parallel} = m, \qquad m_{\perp} = -\frac{1}{m} \quad (m_1 \cdot m_2 = -1)`,
      summary: "Parallel lines keep the same slope; perpendicular lines flip the fraction AND flip the sign."
    },
    steps: [
      { title: "Extract the given slope", body: "If the line is in standard form, solve for $y$ first so you read the true slope $m$." },
      { title: "Transform the slope", body: "Keep $m$ for parallel; flip and negate ($-\\frac{1}{m}$) for perpendicular. Check horizontal/vertical special cases." },
      { title: "Anchor with point-slope form", body: "Substitute the new slope and required point into $y - y_1 = m(x - x_1)$ and simplify to $y = mx + b$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Parallel vs. Perpendicular Slopes",
      left: { title: "Parallel", latex: r`m = \frac{2}{3} \;\Rightarrow\; m_{\parallel} = \frac{2}{3}`, summary: "Same slope, different $y$-intercept." },
      right: { title: "Perpendicular", latex: r`m = \frac{2}{3} \;\Rightarrow\; m_{\perp} = -\frac{3}{2}`, summary: "Opposite sign AND reciprocal fraction (product $= -1$)." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Perpendicular Through a Point",
        prompt: "Write the line perpendicular to $y = -\\frac{2}{3}x + 5$ through $(4, -1)$.",
        steps: [
          { latex: r`m_{\perp} = \frac{3}{2}`, annotation: "Flip $-\\frac{2}{3}$ and change the sign to positive $\\frac{3}{2}$." },
          { latex: r`y + 1 = \frac{3}{2}(x - 4) = \frac{3}{2}x - 6`, annotation: "Use point-slope form and distribute." },
          { latex: r`y = \frac{3}{2}x - 7`, annotation: "Subtract $1$ from both sides." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Horizontal–Vertical Perpendicular Pair",
        prompt: "Write the line perpendicular to $y = 4$ through $(-3, 7)$.",
        steps: [
          { latex: r`y = 4 \text{ is horizontal } (m = 0)`, annotation: "A perpendicular line must be vertical." },
          { latex: r`x = -3`, annotation: "A vertical line through $(-3, 7)$ holds $x = -3$ constant." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting either the flip OR the sign change on perpendicular slopes",
        text: "A perpendicular slope must satisfy $m_1 \\cdot m_2 = -1$. If both slopes have the same sign, their product is $+1$, not $-1$.",
        wrongLatex: r`m = \frac{3}{4} \Rightarrow m_{\perp} = \frac{4}{3}`,
        rightLatex: r`m = \frac{3}{4} \Rightarrow m_{\perp} = -\frac{4}{3}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Write the line through $(4, 5)$ that is perpendicular to $y = 2x - 3$. Find the first line that contains a mistake.",
      lines: [
        { text: "The slope of the given line is $2$." },
        { text: "The perpendicular slope is $\\frac{1}{2}$." },
        { latex: r`y - 5 = \frac{1}{2}(x - 4)` },
        { latex: r`y = \frac{1}{2}x + 3` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "The sign must change too, so the slope is $-\\frac{1}{2}$.", correct: true },
        { label: "The slope should stay $2$, the same as the given line.", correct: false },
        { label: "The slope should be $-2$. Only the sign changes.", correct: false }
      ],
      counterexample: "Perpendicular slopes multiply to $-1$, but $2 \\cdot \\frac{1}{2} = 1$.",
      fixedLatex: r`\begin{gathered}y - 5 = -\frac{1}{2}(x - 4) \\ y = -\frac{1}{2}x + 7\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SLOPE_INT"
  },

  "U1.S4": {
    id: "U1.S4",
    unit: "U1",
    title: "Linear Modeling & Word Problems",
    estimatedMinutes: 12,
    prereqs: ["U1.S1", "U1.S2"],
    whyItMatters:
      "Equations become genuinely useful when you can translate a real-world pricing plan, budget constraint, or travel rate into math and interpret what each number means. Mastering the distinction between slope-intercept models and standard-form models eliminates guessing on word problems.",
    intuition:
      "Linear word problems fall into two clean structural families. Whenever a story gives a one-time starting value plus a repeated rate per unit (words like 'per hour', 'each month', 'flat deposit'), use slope-intercept form $y = mx + b$ where $m$ is the per-unit rate and $b$ is the fixed start. Whenever a story combines two different items with unit prices adding up to a fixed budget or total (no dependent output variable), use standard form $Ax + By = C$. Always check units: multiplying $(\\text{dollars/hour}) \\times (\\text{hours})$ yields dollars!",
    keyRule: {
      label: "Two Linear Modeling Templates",
      latex: r`\text{Start + Rate: } y = mx + b \qquad \text{Two-Item Budget: } Ax + By = C`,
      summary: "Match rate-plus-flat-fee stories to $y = mx + b$ and dual-rate fixed-total stories to $Ax + By = C$."
    },
    steps: [
      { title: "Strip and target", body: "Identify the exact quantity and unit the question asks for." },
      { title: "Tag rates vs. fixed totals", body: "Words like 'per' or 'each' signal coefficients multiplying a variable; one-time fees or budgets are constants." },
      { title: "Define variables with units", body: "Write down what $x$ and $y$ count before assembling the equation." },
      { title: "Solve and sanity-check", body: "Plug your answer back into the story and verify the size and units make sense." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Which Linear Template Fits?",
      left: { title: "Rate + Flat Fee", latex: r`C = 15h + 25`, summary: "\\$25 deposit plus \\$15 per hour." },
      right: { title: "Two-Item Budget", latex: r`4x + 7y = 50`, summary: "\\$4 notebooks and \\$7 folders on a \\$50 budget." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Rate Plus Deposit",
        prompt: "A studio charges a \\$30 setup fee plus \\$18 per hour. Find the cost for 4 hours.",
        steps: [
          { latex: r`y = 18x + 30`, annotation: "Slope $m = 18$ (hourly rate) and $b = 30$ (one-time fee)." },
          { latex: r`y = 18(4) + 30 = 102`, annotation: "Substitute $x = 4$ hours to get \\$102." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Budget Constraint",
        prompt: "Tickets cost \\$6 for youth ($x$) and \\$10 for adults ($y$). With \\$70 total and 5 youth tickets, how many adult tickets can be bought?",
        steps: [
          { latex: r`6x + 10y = 70`, annotation: "Write the standard-form budget equation." },
          { latex: r`6(5) + 10y = 70 \Rightarrow 10y = 40 \Rightarrow y = 4`, annotation: "Substitute $x = 5$ and solve for $y$." }
        ]
      }
    ],
    traps: [
      {
        title: "Swapping slope and y-intercept in rate-plus-fee models",
        text: "The one-time fee is never multiplied by $x$; only the recurring per-unit rate multiplies $x$.",
        wrongLatex: r`y = 30x + 18`,
        rightLatex: r`y = 18x + 30`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A gym charges a \\$40 sign-up fee and \\$25 per month. Find the total cost for 6 months. Find the first line that contains a mistake.",
      lines: [
        { text: "Let $m$ be the number of months and $C$ the total cost in dollars." },
        { latex: r`C = 40m + 25` },
        { latex: r`C = 40(6) + 25` },
        { latex: r`C = 265` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "The monthly rate and the one-time fee are in each other's places.", correct: true },
        { label: "The sign-up fee should be subtracted from the monthly cost.", correct: false },
        { label: "Both amounts should be multiplied by the number of months.", correct: false }
      ],
      counterexample: "Two months cost \\$40 + \\$25 + \\$25 = \\$90, but $40(2) + 25 = 105$.",
      fixedLatex: r`\begin{gathered}C = 25m + 40 \\ C = 25(6) + 40 = 190\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: true,
    refresherId: "REF.INT_FRAC"
  },

  "U1.S5": {
    id: "U1.S5",
    unit: "U1",
    title: "Literal Equations & Formula Rearrangement",
    estimatedMinutes: 12,
    prereqs: ["U1.S2"],
    whyItMatters:
      "Science, finance, and geometry formulas rarely come pre-solved for the specific quantity you need. Rearranging a literal equation once in symbolic form lets you reuse the formula across dozens of measurements and unlocks factoring-based isolation tricks tested heavily in Algebra 2 and SAT Math.",
    intuition:
      "Solving a literal equation uses the exact same inverse-operation moves as solving $3x + 5 = 17$—you simply carry the other letters along instead of collapsing them into one number. Clear fractions first, move every term containing your target variable onto one side, and move everything else to the opposite side. If the target variable appears in TWO terms (like $ax + bx = c$), you cannot combine $a$ and $b$ directly, so factor the target variable out to write $x(a + b) = c$ and then divide by the entire parenthesized factor $(a + b)$.",
    keyRule: {
      label: "Factoring Out a Repeated Target Variable",
      latex: r`ax + bx = c \;\Rightarrow\; x(a + b) = c \;\Rightarrow\; x = \frac{c}{a + b}`,
      summary: "Isolate all terms with the target variable on one side; if it appears more than once, factor it out before dividing."
    },
    steps: [
      { title: "Clear fractions or denominators", body: "Multiply both sides by any denominator to work on one clean horizontal line." },
      { title: "Collect target-variable terms", body: "Move every term containing the target variable to one side and all other terms to the opposite side." },
      { title: "Factor if repeated", body: "If the target variable appears in two or more terms, factor it out as a GCF." },
      { title: "Divide the entire other side", body: "Divide the whole opposite side (in parentheses or as one fraction) by the coefficient multiplying your target variable." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Numeric vs. Literal Isolation",
      left: { title: "Numeric Equation", latex: r`3x + 2x = 20 \Rightarrow 5x = 20 \Rightarrow x = 4`, summary: "Combine $3 + 2$ directly." },
      right: { title: "Literal Equation", latex: r`ax + bx = c \Rightarrow x(a + b) = c \Rightarrow x = \frac{c}{a + b}`, summary: "Factor out $x$ to create a single multiplier $(a + b)$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Rearranging Temperature Formula",
        prompt: "Solve $F = \\frac{9}{5}C + 32$ for $C$.",
        steps: [
          { latex: r`F - 32 = \frac{9}{5}C`, annotation: "Subtract $32$ before clearing the fraction." },
          { latex: r`C = \frac{5}{9}(F - 32)`, annotation: "Multiply the entire $(F - 32)$ quantity by the reciprocal $\\frac{5}{9}$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Repeated Target Variable",
        prompt: "Solve $P = 2l + 2w$ for $w$.",
        steps: [
          { latex: r`P - 2l = 2w`, annotation: "Subtract $2l$ from both sides." },
          { latex: r`w = \frac{P - 2l}{2}`, annotation: "Divide the entire left side by $2$." }
        ]
      }
    ],
    traps: [
      {
        title: "Dividing only the first term on the opposite side",
        text: "When you divide both sides by a coefficient like $2$ or $B$, every term on the other side must be divided.",
        wrongLatex: r`2w = P - 2l \Rightarrow w = \frac{P}{2} - 2l`,
        rightLatex: r`2w = P - 2l \Rightarrow w = \frac{P - 2l}{2}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve for $y$. Find the first line that contains a mistake.",
      promptLatex: r`Ax + By = C`,
      lines: [
        { latex: r`Ax + By = C` },
        { latex: r`By = C - Ax` },
        { latex: r`y = \frac{C}{B} - Ax` }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$Ax$ was not divided by $B$. Every term must be.", correct: true },
        { label: "$Ax$ should be added to both sides, not subtracted.", correct: false },
        { label: "Both sides should be multiplied by $B$, not divided.", correct: false }
      ],
      counterexample: "Try $2x + 4y = 12$ at $x = 2$. The equation gives $y = 2$, but Line 3 gives $\\frac{12}{4} - 2(2) = -1$.",
      fixedLatex: r`y = \frac{C - Ax}{B}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: true,
    refresherId: "REF.DIST_LIKE"
  },

  "U1.S6": {
    id: "U1.S6",
    unit: "U1",
    title: "Absolute-Value Equations",
    estimatedMinutes: 12,
    prereqs: ["U1.S1"],
    whyItMatters:
      "Absolute-value equations model tolerance limits in manufacturing, physics, and quality control—whenever a measurement can sit within a fixed distance above or below a target. Learning to isolate the bars before splitting prevents the classic one-branch and negative-RHS traps.",
    intuition:
      "Think of $|u| = k$ as a distance statement on a number line: the quantity $u$ sits exactly $k$ units away from zero. If $k > 0$, there are ALWAYS two spots at distance $k$ from zero: $+k$ to the right and $-k$ to the left. If $k = 0$, only zero itself is distance $0$ from zero (one solution). And if $k < 0$, stop immediately—distance is never negative, so there is NO solution. Always isolate the absolute-value bars completely before checking the sign of $k$ or splitting into branches!",
    keyRule: {
      label: "Isolate First, Then Split",
      latex: r`|u| = k \;(k > 0) \;\iff\; u = k \text{ or } u = -k; \qquad |u| = k \;(k < 0) \;\Rightarrow\; \text{No solution}`,
      summary: "Strip all outside operations from the absolute-value bars first, check whether the right side is positive, zero, or negative, then branch."
    },
    steps: [
      { title: "Isolate the absolute-value bars", body: "Undo outside addition/subtraction first, then divide by any outside multiplier." },
      { title: "Check the sign of the right side", body: "If the isolated right side is negative, stop and report No Solution. If it is $0$, solve one equation." },
      { title: "Split into two linear branches", body: "Keep the inside unchanged: write $\\text{inside} = +k$ and $\\text{inside} = -k$." },
      { title: "Solve both branches and check", body: "Solve each linear equation and verify both answers in the original equation." }
    ],
    microLabId: "U1.M2",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Isolate Before Splitting",
        prompt: "Solve $2|x - 3| + 4 = 14$.",
        steps: [
          { latex: r`2|x - 3| = 10 \Rightarrow |x - 3| = 5`, annotation: "Subtract $4$ and divide by $2$ to isolate the bars." },
          { latex: r`x - 3 = 5 \text{ or } x - 3 = -5`, annotation: "Split into the two distance branches." },
          { latex: r`x = 8 \text{ or } x = -2`, annotation: "Add $3$ in both branches." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Negative RHS Trap",
        prompt: "Solve $3|2x + 1| + 8 = 2$.",
        steps: [
          { latex: r`3|2x + 1| = -6 \Rightarrow |2x + 1| = -2`, annotation: "Isolate the absolute-value bars first." },
          { latex: r`\text{No solution}`, annotation: "Distance cannot equal $-2$, so stop immediately." }
        ]
      }
    ],
    traps: [
      {
        title: "Splitting before isolating the bars (or ignoring a negative RHS)",
        text: "You must never drop the bars while outside numbers like $+ 4$ or $2\\cdot$ are still attached, and never solve $|u| = -2$ as $u = \\pm 2$.",
        wrongLatex: r`|2x + 1| = -2 \Rightarrow 2x + 1 = \pm 2`,
        rightLatex: r`|2x + 1| = -2 \Rightarrow \text{No solution}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve the equation. Find the first line that contains a mistake.",
      promptLatex: r`|x + 4| - 3 = 6`,
      lines: [
        { latex: r`|x + 4| = 9` },
        { latex: r`x + 4 = 9` },
        { latex: r`x = 5` },
        { text: "The only solution is $x = 5$." }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$x + 4$ can also equal $-9$, so a second equation is missing.", correct: true },
        { label: "$3$ should be subtracted from $6$, so the right side is $3$, not $9$.", correct: false },
        { label: "The $4$ should be subtracted from $9$ before the bars are removed.", correct: false }
      ],
      counterexample: "Check $x = -13$: $|-13 + 4| - 3 = 9 - 3 = 6$. It works, but the work never finds it.",
      fixedLatex: r`\begin{gathered}x + 4 = 9 \text{ or } x + 4 = -9 \\ x = 5 \text{ or } x = -13\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.INT_FRAC"
  },

  "U1.S7": {
    id: "U1.S7",
    unit: "U1",
    title: "Compound & Absolute-Value Inequalities",
    estimatedMinutes: 12,
    prereqs: ["U1.S6"],
    whyItMatters:
      "Real-world safety bands and acceptable tolerances are ranges, not single numbers. Distinguishing bounded AND intervals from two-tailed OR intervals builds the exact visual foundation needed for domain, range, and piecewise functions in Unit 3.",
    intuition:
      "Read absolute-value inequalities using the word 'distance.' Saying $|x - c| < r$ means the distance from $x$ to $c$ is LESS than $r$—so $x$ is trapped BETWEEN $c - r$ and $c + r$ (a single bounded AND segment: $-r < x - c < r$). Saying $|x - c| > r$ means the distance from $x$ to $c$ is GREATER than $r$—so $x$ sits OUTSIDE in two opposite rays (an OR union: $x - c < -r$ or $x - c > r$). Remember: multiplying or dividing by a negative number flips EVERY inequality sign.",
    keyRule: {
      label: "Less-ThAND vs. GreatOR",
      latex: r`|u| < k \iff -k < u < k \qquad |u| > k \iff u < -k \text{ or } u > k \quad (k > 0)`,
      summary: "Isolate the bars first; $<$ stays between (AND), while $>$ splits outside (OR)."
    },
    steps: [
      { title: "Isolate the absolute-value bars", body: "Undo outside additions/multiplications first, flipping the inequality sign if dividing by a negative." },
      { title: "Choose AND vs. OR", body: "Use a single bounded chain $-k < u < k$ for $<, \\le$, or two separate OR rays for $>, \\ge$." },
      { title: "Solve all parts for x", body: "Apply inverse operations to all three parts (AND) or both branches (OR), watching negative sign flips." },
      { title: "Match endpoints on the number line", body: "Use open circles for $<, >$ and solid dots for $\\le, \\ge$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "AND (Between) vs. OR (Outside)",
      left: { title: "Less-ThAND", latex: r`|x - 2| \le 3 \;\Rightarrow\; -1 \le x \le 5`, summary: "Single solid segment between $-1$ and $5$." },
      right: { title: "GreatOR", latex: r`|x - 2| > 3 \;\Rightarrow\; x < -1 \text{ or } x > 5`, summary: "Two outward rays pointing away from the middle." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Bounded AND Inequality",
        prompt: "Solve $|x - 3| \\le 4$.",
        steps: [
          { latex: r`-4 \le x - 3 \le 4`, annotation: "Distance is at most $4$, so stay between $-4$ and $4$." },
          { latex: r`-1 \le x \le 7`, annotation: "Add $3$ to all three parts." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Two-Tailed OR Inequality",
        prompt: "Solve $|x + 1| > 5$.",
        steps: [
          { latex: r`x + 1 < -5 \text{ or } x + 1 > 5`, annotation: "Distance exceeds $5$, so split into two outside rays." },
          { latex: r`x < -6 \text{ or } x > 4`, annotation: "Subtract $1$ in both inequalities." }
        ]
      }
    ],
    traps: [
      {
        title: "Writing a GreatOR inequality as an impossible AND chain",
        text: "Never write $-5 > x > 5$ as one single interval — no number is simultaneously smaller than $-5$ and larger than $5$. Use 'or'!",
        wrongLatex: r`5 < x < -5`,
        rightLatex: r`x < -5 \text{ or } x > 5`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve the inequality. Find the first line that contains a mistake.",
      promptLatex: r`|x - 2| > 3`,
      lines: [
        { latex: r`-3 < x - 2 < 3` },
        { latex: r`-3 + 2 < x < 3 + 2` },
        { latex: r`-1 < x < 5` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "More than $3$ units away means two outside pieces, not one piece in between.", correct: true },
        { label: "$x - 2 > 3$ is the only case, because a distance can never be negative.", correct: false },
        { label: "The symbols should be $\\le$, because a distance of exactly $3$ is allowed here.", correct: false }
      ],
      counterexample: "$x = 2$ is in $-1 < x < 5$, but $|2 - 2| = 0$, which is not greater than $3$.",
      fixedLatex: r`\begin{gathered}x - 2 < -3 \text{ or } x - 2 > 3 \\ x < -1 \text{ or } x > 5\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.INT_FRAC"
  }
};
