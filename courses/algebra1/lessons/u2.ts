/** Algebra 1 Unit 2 canonical v2 lessons (U2.S1–U2.S6). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U2_LESSONS: Record<string, Lesson> = {
  "U2.S1": {
    id: "U2.S1",
    unit: "U2",
    title: "Solving Systems by Graphing",
    estimatedMinutes: 11,
    prereqs: ["U1.S1", "U1.S2"],
    whyItMatters:
      "Graphing gives you the geometric meaning behind every system of linear equations: a solution is simply a point that belongs to BOTH lines at the same time. Seeing intersections, parallel lines, and overlapping lines visually makes algebraic special cases completely obvious.",
    intuition:
      "Every point on a line makes its equation true. Therefore, a point $(x, y)$ that solves a system of two equations MUST sit on both lines simultaneously—that is, right at their intersection. When two lines have different slopes, they cross at exactly one point. When they share the same slope with different $y$-intercepts, they stay parallel forever (No Solution). When they share both slope and $y$-intercept, they are the exact same line (Infinitely Many Solutions).",
    keyRule: {
      label: "Geometric Outcomes of a 2-Line System",
      latex: r`\text{Different slopes} \Rightarrow 1 \text{ point}; \quad m_1=m_2, b_1 \neq b_2 \Rightarrow \emptyset; \quad m_1=m_2, b_1=b_2 \Rightarrow \infty`,
      summary: "A system's solution is the intersection point $(x, y)$ that satisfies both equations simultaneously."
    },
    steps: [
      { title: "Rewrite both lines if needed", body: "Convert any standard-form equation to $y = mx + b$ or plot its intercepts cleanly." },
      { title: "Graph both lines on the same grid", body: "Use the $y$-intercept and slope to mark several accurate lattice points." },
      { title: "Read and verify the intersection", body: "Substitute the crossing point $(x, y)$ into BOTH original equations to confirm it is exact." }
    ],
    microLabId: "U2.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Converting One Line From Standard Form",
        prompt: "Solve $y = 2x - 1$ and $x + y = 5$ by graphing.",
        steps: [
          { latex: r`y = -x + 5`, annotation: "Rewrite $x + y = 5$ in slope-intercept form." },
          { latex: r`(2, 3)`, annotation: "Both lines pass through $(2, 3)$: $2(2)-1=3$ and $2+3=5$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Parallel Lines (No Solution)",
        prompt: "Classify the system $y = 3x - 2$ and $-3x + y = 4$.",
        steps: [
          { latex: r`y = 3x + 4`, annotation: "Solve the second equation for $y$." },
          { latex: r`\text{No solution}`, annotation: "Same slope $m = 3$ and different intercepts ($-2 \\neq 4$) means parallel lines." }
        ]
      }
    ],
    traps: [
      {
        title: "Reporting only the x-coordinate instead of the ordered pair",
        text: "A system in two variables has a two-number solution $(x, y)$. Never stop after reading only $x$.",
        wrongLatex: r`x = 2`,
        rightLatex: r`(2, 3)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "From a graph, a student read $(3, 4)$ as the solution of $y = x + 1$ and $y = -2x + 7$. Then the student checked it. Find the first line that contains a mistake.",
      lines: [
        { text: "In $y = x + 1$, $x = 3$ gives $y = 4$." },
        { text: "So $(3, 4)$ is on the first line." },
        { text: "So $(3, 4)$ is the solution of the system." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "The point must work in both equations, and it fails in the second.", correct: true },
        { label: "$3 + 1$ is not $4$, so the point is not on the first line either.", correct: false },
        { label: "The two lines have the same slope, so the system has no solution.", correct: false }
      ],
      counterexample: "In $y = -2x + 7$, $x = 3$ gives $y = 1$, not $4$. The point $(2, 3)$ works in both equations.",
      fixedLatex: r`(2, 3)`
    },
    widgets: [],
    visual: PICTURES["U2.S1"]!,
    hasWordScaffold: false,
    refresherId: "REF.SLOPE_INT"
  },

  "U2.S2": {
    id: "U2.S2",
    unit: "U2",
    title: "Solving Systems by Substitution",
    estimatedMinutes: 12,
    prereqs: ["U2.S1"],
    whyItMatters:
      "Graphing struggles when intersections land on fractions or large numbers. Substitution gives exact algebraic solutions whenever one variable is already isolated—or has a coefficient of $1$ or $-1$—and it carries straight into nonlinear systems in Unit 7.",
    intuition:
      "If one equation tells you $y = 2x - 3$, then $y$ and $(2x - 3)$ are interchangeable names for the exact same number. Swapping $(2x - 3)$ in place of $y$ inside the second equation collapses two variables down to a single linear equation in $x$. The one golden habit that prevents 90% of errors is ALWAYS wrapping the substituted expression in parentheses so a leading negative coefficient distributes to every term.",
    keyRule: {
      label: "Parenthesize Every Substitution",
      latex: r`y = mx + b \;\longrightarrow\; Ax + B(mx + b) = C`,
      summary: "Wrap the substituted expression in parentheses before distributing, then back-substitute to find the second coordinate."
    },
    steps: [
      { title: "Isolate an easy variable", body: "Pick a variable that is already alone or has coefficient $1$ or $-1$." },
      { title: "Substitute in parentheses", body: "Replace that variable in the OTHER equation, wrapping the entire expression in parentheses." },
      { title: "Distribute and solve", body: "Watch negative multipliers carefully and solve for the first variable." },
      { title: "Back-substitute for the pair", body: "Plug the value you found into the isolated equation and write the full ordered pair $(x, y)$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Protected vs. Unprotected Substitution",
      left: { title: "Correct (With Parentheses)", latex: r`2x - 3(4 - x) = 8 \Rightarrow 2x - 12 + 3x = 8`, summary: "Distributes $-3$ to both $4$ and $-x$." },
      right: { title: "Trap (No Parentheses)", latex: r`2x - 3 \cdot 4 - x = 8`, summary: "Drops the negative distribution on $-x$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Negative Distribution Trap",
        prompt: "Solve $y = 2x - 5$ and $3x - 2y = 8$.",
        steps: [
          { latex: r`3x - 2(2x - 5) = 8`, annotation: "Wrap $2x - 5$ in parentheses." },
          { latex: r`3x - 4x + 10 = 8 \Rightarrow -x = -2 \Rightarrow x = 2`, annotation: "Distribute $-2$ to both terms ($+10$!) and solve." },
          { latex: r`y = 2(2) - 5 = -1 \Rightarrow (2, -1)`, annotation: "Back-substitute $x = 2$ to get $y = -1$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Isolating x First",
        prompt: "Solve $x - 3y = 1$ and $2x + 5y = 13$.",
        steps: [
          { latex: r`x = 3y + 1`, annotation: "Isolate $x$ because its coefficient is $1$." },
          { latex: r`2(3y + 1) + 5y = 13 \Rightarrow 11y = 11 \Rightarrow y = 1`, annotation: "Substitute and solve for $y$." },
          { latex: r`x = 3(1) + 1 = 4 \Rightarrow (4, 1)`, annotation: "Find $x$ and report $(4, 1)$." }
        ]
      }
    ],
    traps: [
      {
        title: "Dropping the minus sign on the second term inside parentheses",
        text: "When a negative coefficient sits outside the substituted binomial, it flips the sign of EVERY term inside.",
        wrongLatex: r`3x - 2(2x - 5) = 3x - 4x - 10`,
        rightLatex: r`3x - 2(2x - 5) = 3x - 4x + 10`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve the system $y = 4 - x$ and $2x - 3y = 8$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`2x - 3(4 - x) = 8` },
        { latex: r`2x - 12 - 3x = 8` },
        { latex: r`-x - 12 = 8` },
        { latex: r`x = -20` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$-3$ times $-x$ is $+3x$, not $-3x$.", correct: true },
        { label: "$-3$ times $4$ is $+12$, not $-12$.", correct: false },
        { label: "$2x - 3x$ is $5x$, not $-x$.", correct: false }
      ],
      counterexample: "If $x = -20$, then $y = 24$, and $2(-20) - 3(24) = -112$, not $8$. The point $(4, 0)$ works in both equations.",
      fixedLatex: r`\begin{gathered}2x - 12 + 3x = 8 \\ 5x = 20 \\ (4, 0)\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.DIST_LIKE"
  },

  "U2.S3": {
    id: "U2.S3",
    unit: "U2",
    title: "Solving Systems by Elimination & Special Cases",
    estimatedMinutes: 13,
    prereqs: ["U2.S2"],
    whyItMatters:
      "When both equations are in standard form $Ax + By = C$ and no coefficient is 1, substitution creates fractions that are hard to work with. Elimination cancels a variable in one or two steps. It also shows you when the lines are parallel or coincident (the same line).",
    intuition:
      "Adding equal quantities to both sides of an equation keeps it balanced. If one equation has $+3y$ and the other has $-3y$, adding the equations removes $y$.\n\nWhen the coefficients are not opposites yet, multiply one or both entire equations to make them opposites. Multiply every term, including the constant on the right.\n\nIf both variables vanish at once, look at what remains. A false statement such as $0 = 7$ means parallel lines (No Solution). A true statement such as $0 = 0$ means identical lines (Infinitely Many Solutions).",
    keyRule: {
      label: "Elimination & Special-Case Signatures",
      latex: r`0 = k \;(k \neq 0) \Rightarrow \text{No solution}, \qquad 0 = 0 \Rightarrow \text{Infinitely many solutions}`,
      summary: "Scale entire equations to build opposite coefficients, add vertically to eliminate one variable, and back-substitute."
    },
    steps: [
      { title: "Align columns in standard form", body: "Line up $x$-terms, $y$-terms, equals signs, and constants vertically." },
      { title: "Scale to create opposite coefficients", body: "Multiply every term of one or both equations so one variable has exact opposites like $+6y$ and $-6y$." },
      { title: "Add vertically and solve", body: "Add the equations to eliminate a variable, watching for $0 = k$ (No Solution) or $0 = 0$ (Infinite)." },
      { title: "Back-substitute for both coordinates", body: "Plug into an original equation and write $(x, y)$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Two Special-Case Collapses",
      left: { title: "False Statement (Parallel)", latex: r`0 = 7 \;\Rightarrow\; \text{No solution}`, summary: "Lines never intersect." },
      right: { title: "True Identity (Coincident)", latex: r`0 = 0 \;\Rightarrow\; \text{Infinitely many}`, summary: "Both equations describe the same line." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Scale One Equation",
        prompt: "Solve $2x + 3y = 13$ and $4x - y = 5$.",
        steps: [
          { latex: r`12x - 3y = 15`, annotation: "Multiply equation 2 by $3$ to match $+3y$ with $-3y$." },
          { latex: r`14x = 28 \Rightarrow x = 2`, annotation: "Add to equation 1 to eliminate $y$." },
          { latex: r`2(2) + 3y = 13 \Rightarrow y = 3 \Rightarrow (2, 3)`, annotation: "Back-substitute $x = 2$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Parallel Special Case",
        prompt: "Solve $3x - 2y = 5$ and $6x - 4y = 17$.",
        steps: [
          { latex: r`-6x + 4y = -10`, annotation: "Multiply equation 1 by $-2$." },
          { latex: r`0 = 7 \Rightarrow \text{No solution}`, annotation: "Adding gives a false statement, so the lines are parallel." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting to multiply the constant on the right side when scaling",
        text: "When scaling an equation by $3$, multiply the $x$-term, the $y$-term, and the constant on the right.",
        wrongLatex: r`3(4x - y = 5) \Rightarrow 12x - 3y = 5`,
        rightLatex: r`3(4x - y = 5) \Rightarrow 12x - 3y = 15`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve the system $2x - y = 4$ and $x + 3y = 16$ for $x$. Find the first line that contains a mistake.",
      lines: [
        { text: "Multiply the first equation by $3$, so the $y$-terms are opposites." },
        { latex: r`6x - 3y = 4` },
        { latex: r`7x = 20` },
        { latex: r`x = \frac{20}{7}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "The $4$ was not multiplied by $3$. It should become $12$.", correct: true },
        { label: "$-y$ times $3$ should be $+3y$, so the $y$-terms match.", correct: false },
        { label: "Only the $y$-term should be multiplied. $2x$ should stay $2x$.", correct: false }
      ],
      counterexample: "The point $(4, 4)$ works in both original equations, but $6(4) - 3(4) = 12$, not $4$.",
      fixedLatex: r`\begin{gathered}6x - 3y = 12 \\ 7x = 28 \\ x = 4\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.INT_FRAC"
  },

  "U2.S4": {
    id: "U2.S4",
    unit: "U2",
    title: "Choosing the Smartest System Strategy",
    estimatedMinutes: 9,
    prereqs: ["U2.S1", "U2.S2", "U2.S3"],
    whyItMatters:
      "Every linear system can be solved by substitution or elimination, but the wrong choice can turn a short solution into five lines of fractions. Look at the structure of a system before you write anything. You will do less work and make fewer arithmetic errors.",
    intuition:
      "Look for these clues in order.\n\nFirst, is a variable already isolated, as in $x = 3y - 4$? Use Substitution.\n\nSecond, are both equations in standard form $Ax + By = C$ with opposite or matching coefficients, such as $+3y$ and $-3y$? Use Elimination (Add/Sub) and add or subtract directly.\n\nThird, are both in standard form with coefficients that do not match? Use Elimination (Multiply First).\n\nFinally, if both are $y = mx + b$ lines with small integers and you have a grid, Graphing works well.",
    keyRule: {
      label: "Choosing a Method",
      latex: r`\text{Isolated var} \to \text{Sub} \;\mid\; \text{Opposites} \to \text{Add/Sub} \;\mid\; \text{Std Form} \to \text{Scale Elim}`,
      summary: "Match the algebra method to the form of the equations instead of forcing one method onto every system."
    },
    steps: [
      { title: "Scan for an isolated variable", body: "If one equation starts with $x =$ or $y =$, use Substitution." },
      { title: "Scan for opposite or matching columns", body: "If coefficients already match in standard form, add or subtract." },
      { title: "Check if scaling clears a column", body: "When both are in standard form without matching coefficients, multiply one or both equations." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Substitution vs. Elimination Triggers",
      left: { title: "Pick Substitution", latex: r`y = 4x - 7,\quad 3x + 2y = 11`, summary: "Variable $y$ is already isolated." },
      right: { title: "Pick Elimination", latex: r`3x + 4y = 10,\quad 2x - 4y = 5`, summary: "$+4y$ and $-4y$ cancel in one addition." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Direct Elimination Cue",
        prompt: "Pick the smartest move for $5x + 2y = 19$ and $3x - 2y = 5$.",
        steps: [
          { latex: r`+2y \text{ and } -2y \text{ are opposites}`, annotation: "Both equations are aligned in standard form with opposite $y$-coefficients." },
          { latex: r`\text{Elimination (Add/Sub)}`, annotation: "Adding immediately yields $8x = 24 \\Rightarrow x = 3$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Substitution Cue",
        prompt: "Pick the smartest move for $x = 2y + 3$ and $4x - 5y = 18$.",
        steps: [
          { latex: r`x \text{ is isolated}`, annotation: "Substituting $(2y + 3)$ takes one line." },
          { latex: r`\text{Substitution}`, annotation: "Avoids rearranging equation 1 into standard form." }
        ]
      }
    ],
    traps: [
      {
        title: "Forcing substitution on a standard-form system",
        text: "Solving $3x + 4y = 10$ for $y$ introduces fractions ($y = -\\frac{3}{4}x + \\frac{5}{2}$). Multiplying the equations by $2$ and $3$ eliminates $x$ with integers.",
        wrongLatex: r`3x + 4y = 10 \Rightarrow y = -\frac{3}{4}x + \frac{5}{2}`,
        rightLatex: r`2(3x + 4y = 10) \text{ vs. } 3(2x + 5y = 9)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A student is choosing a method for the system $3x + 5y = 11$ and $2x - 5y = 4$. Find the first line that contains a mistake.",
      lines: [
        { text: "The $y$-terms are $5y$ and $-5y$." },
        { text: "Adding the equations leaves both variables." },
        { text: "So the fastest first step is to solve the first equation for $y$." },
        { latex: r`y = \frac{11 - 3x}{5}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$5y$ and $-5y$ are opposites, so adding removes $y$.", correct: true },
        { label: "The equations cannot be added, because the $x$-terms differ.", correct: false },
        { label: "The $y$-terms are both $5y$, so the equations should be subtracted.", correct: false }
      ],
      counterexample: "Adding gives $5x = 15$, so $x = 3$ in one step, with no fractions.",
      fixedLatex: r`\begin{gathered}(3x + 5y) + (2x - 5y) = 15 \\ 5x = 15 \\ x = 3\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: null
  },

  "U2.S5": {
    id: "U2.S5",
    unit: "U2",
    title: "Two-Variable Linear Inequalities & Feasible Regions",
    estimatedMinutes: 12,
    prereqs: ["U1.S7", "U2.S1"],
    whyItMatters:
      "Budgets and schedules rarely ask you to spend an exact amount. They ask you to spend \"at most\" one amount or work \"at least\" another. A two-variable inequality describes every solution at once, as a shaded half-plane.",
    intuition:
      "A line $y = mx + b$ cuts the coordinate plane into two halves. Replacing $=$ with an inequality picks one whole half-plane. The boundary is solid when it is included ($\\le, \\ge$) and dashed when it is excluded ($<, >$).\n\nIf $y$ has a negative coefficient, do not choose the shaded side from the original inequality sign. Dividing by a negative flips the sign.\n\nTo be sure, put a test point such as $(0, 0)$ into the original inequality. If the statement is true, shade the side containing $(0, 0)$. If it is false, shade the other side.",
    keyRule: {
      label: "Boundary Style + Test-Point Check",
      latex: r`<, > \Rightarrow \text{dashed (excluded)}; \qquad \le, \ge \Rightarrow \text{solid (included)}`,
      summary: "Watch negative $y$-coefficient sign flips, choose dashed vs. solid boundaries, and verify shading with a test point."
    },
    steps: [
      { title: "Solve for y (watch sign flips)", body: "Isolate $y$, flipping the inequality symbol if you divide by a negative coefficient." },
      { title: "Draw the boundary line", body: "Use a dashed line for $<, >$ and a solid line for $\\le, \\ge$." },
      { title: "Test a point in the original inequality", body: "Plug $(0, 0)$ (if not on the line) into the original inequality to confirm the shaded side." },
      { title: "Check boundary points carefully", body: "Points on a dashed line are never solutions; points on a solid line are solutions." }
    ],
    microLabId: "U2.M2",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Negative y-Coefficient Flip",
        prompt: "Graph $2x - y > 4$ and test $(0, 0)$ and $(2, 0)$.",
        steps: [
          { latex: r`-y > -2x + 4 \Rightarrow y < 2x - 4`, annotation: "Divide by $-1$ and flip $>$ to $<$." },
          { latex: r`(0, 0): 0 > 4 \text{ (false)}; \quad (2, 0): 4 > 4 \text{ (false)}`, annotation: "Shade below the dashed line; boundary point $(2, 0)$ is excluded." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Solid Boundary Inclusion",
        prompt: "Is $(3, 1)$ a solution to $x + 2y \\le 5$?",
        steps: [
          { latex: r`3 + 2(1) = 5`, annotation: "Put in $x = 3$ and $y = 1$." },
          { latex: r`5 \le 5 \text{ (True)}`, annotation: "Compare with the right side. The statement is true, so $(3, 1)$ is a solution." },
          { latex: r`x + 2y = 5`, annotation: "The two sides are equal, so the point is on the boundary line. The line is solid because $\\le$ is inclusive." }
        ]
      }
    ],
    traps: [
      {
        title: "Including a point sitting on a dashed boundary line",
        text: "Strict inequalities ($<$ and $>$) require strict truth: $4 > 4$ is false, so points on the dashed boundary are not solutions.",
        wrongLatex: r`2(2) - 0 > 4 \text{ is True}`,
        rightLatex: r`2(2) - 0 = 4 \not> 4 \text{ (False)}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve for $y$, then describe the shading. Find the first line that contains a mistake.",
      promptLatex: r`3x - 2y \ge 6`,
      lines: [
        { latex: r`-2y \ge -3x + 6` },
        { latex: r`y \ge \frac{3}{2}x - 3` },
        { text: "Draw a solid line and shade above it." }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Dividing by $-2$ must flip the symbol to $\\le$.", correct: true },
        { label: "$6$ divided by $-2$ should be $3$, not $-3$.", correct: false },
        { label: "$-3x$ divided by $-2$ should be negative, $-\\frac{3}{2}x$.", correct: false }
      ],
      counterexample: "$(0, 0)$ is above the line, but $3(0) - 2(0) \\ge 6$ is false.",
      fixedLatex: r`y \le \frac{3}{2}x - 3 \text{, shade below}`
    },
    widgets: [],
    visual: PICTURES["U2.S5"]!,
    hasWordScaffold: false,
    refresherId: "REF.INT_FRAC"
  },

  "U2.S6": {
    id: "U2.S6",
    unit: "U2",
    title: "Systems Modeling & Constraint Word Problems",
    estimatedMinutes: 13,
    prereqs: ["U2.S3", "U2.S5"],
    whyItMatters:
      "Mixtures counted by item and by value, break-even price comparisons, and budgets with two limits all appear in personal finance, business and standardized exams. Each one gives you two independent facts. Write one equation from each fact, and you have a system you can solve.",
    intuition:
      "Every word problem with two unknowns contains two separate facts. One equation is not enough to find two variables.\n\nIn ticket, coin and mixture stories, look for one count equation (total items: $x + y = N$) and one value equation (total dollars or concentration: $p_1 x + p_2 y = T$).\n\nIn break-even problems, write two cost equations ($y = m_1 x + b_1$ and $y = m_2 x + b_2$) and set them equal.\n\nBefore you finish, reread the question to make sure you report the variable it asked for.",
    keyRule: {
      label: "Count + Value System Pattern",
      latex: r`\begin{cases} x + y = \text{Total Count} \\ p_1 x + p_2 y = \text{Total Value} \end{cases}`,
      summary: "Separate the total-count fact from the total-value fact, solve the system, and verify which variable the question requests."
    },
    steps: [
      { title: "Define both variables clearly", body: "Write '$x =$ ...' and '$y =$ ...' with exact units." },
      { title: "Build two independent equations", body: "Pair the count total with $x + y$ and the dollar/weight total with unit values." },
      { title: "Solve using the method that fits", body: "Use substitution ($y = N - x$) or elimination to find the target variable." },
      { title: "Check both facts in the story", body: "Confirm both the count total and value total match and that you answered the requested variable." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Two Classic System Story Types",
      left: { title: "Count + Value Mixture", latex: r`x + y = 20,\quad 10x + 6y = 168`, summary: "Two unknowns summed by count and by price." },
      right: { title: "Break-Even Plans", latex: r`y = 12x + 40,\quad y = 20x`, summary: "Two cost lines intersecting at the break-even quantity." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Ticket Sales System",
        prompt: "A venue sold 15 tickets total: \\$12 adult ($x$) and \\$7 student ($y$), earning \\$140. How many adult tickets were sold?",
        steps: [
          { latex: r`x + y = 15,\quad 12x + 7y = 140`, annotation: "Write count and value equations." },
          { latex: r`12x + 7(15 - x) = 140 \Rightarrow 5x = 35 \Rightarrow x = 7`, annotation: "Substitute $y = 15 - x$ and solve for $x$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Break-Even Membership",
        prompt: "Plan A costs \\$30 plus \\$5 per visit; Plan B costs \\$11 per visit. After how many visits do they cost the same?",
        steps: [
          { latex: r`5x + 30 = 11x`, annotation: "Set both cost expressions equal." },
          { latex: r`6x = 30 \Rightarrow x = 5 \text{ visits}`, annotation: "Solve for $x$." }
        ]
      }
    ],
    traps: [
      {
        title: "Mixing total count and total value into the wrong equations",
        text: "Keep units consistent inside every equation: tickets + tickets = tickets, and dollars + dollars = dollars.",
        wrongLatex: r`x + y = 140,\quad 12x + 7y = 15`,
        rightLatex: r`x + y = 15,\quad 12x + 7y = 140`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Adult tickets cost \\$12 and student tickets cost \\$7. A group bought 15 tickets for \\$140. How many were adult tickets? Let $x$ be adult tickets and $y$ be student tickets. Find the first line that contains a mistake.",
      lines: [
        { latex: r`x + y = 15,\quad 12x + 7y = 140` },
        { latex: r`12x + 7(15 - x) = 140` },
        { latex: r`5x = 35` },
        { latex: r`x = 7,\quad y = 8` },
        { text: "There were $8$ adult tickets." }
      ],
      errorLineIndex: 4,
      reasons: [
        { label: "$x$ counts adult tickets, so the answer is $7$, not $8$.", correct: true },
        { label: "$12x - 7x$ should be $19x$, because the prices are added.", correct: false },
        { label: "The answer should be $15$, because both kinds were bought.", correct: false }
      ],
      counterexample: "$8$ adult and $7$ student tickets cost $12(8) + 7(7) = 145$ dollars, not $140$.",
      fixedLatex: r`x = 7 \text{ adult tickets}`
    },
    widgets: [],
    visual: PICTURES["U2.S6"]!,
    hasWordScaffold: true,
    refresherId: "REF.INT_FRAC"
  }
};
