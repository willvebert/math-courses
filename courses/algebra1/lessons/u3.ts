/** Algebra 1 Unit 3 canonical v2 lessons (U3.S1–U3.S6). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U3_LESSONS: Record<string, Lesson> = {
  "U3.S1": {
    id: "U3.S1",
    unit: "U3",
    title: "Functions, Relations & Function Notation $f(x)$",
    estimatedMinutes: 11,
    prereqs: ["U1.S1"],
    whyItMatters:
      "Function notation $f(x)$ is the universal language of Algebra 1, Algebra 2, Precalculus, Calculus, and computer science. Clearly separating the input inside the parentheses from the output value prevents the single most common error in function problems.",
    intuition:
      "A function is a predictable machine: every valid input $x$ produces exactly ONE output $f(x)$ (visually, no vertical line hits its graph twice). Read $f(x)$ as 'f of x', NEVER as '$f$ times $x$'. That unlocks two opposite questions: $f(-3)$ hands you the input $x = -3$ and asks you to plug it in (with parentheses around negative inputs!), whereas $f(x) = -3$ hands you the OUTPUT and asks you to set the formula equal to $-3$ and solve backwards for $x$.",
    keyRule: {
      label: "Evaluate vs. Solve Backwards",
      latex: r`f(a) \to \text{plug in } x = a \qquad \text{vs.} \qquad f(x) = a \to \text{solve formula} = a \text{ for } x`,
      summary: "Check whether the given number sits inside $f(\\cdot)$ (input) or across the equals sign (output)."
    },
    steps: [
      { title: "Identify input vs. output", body: "If a number is inside $f(a)$, substitute it for $x$; if $f(x) = a$, set the rule equal to $a$." },
      { title: "Protect negative or expression inputs", body: "Always wrap negative numbers like $(-4)$ or expressions like $(x + 2)$ in parentheses before squaring or multiplying." },
      { title: "Follow order of operations", body: "Evaluate exponents before multiplying by any leading coefficient." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Given Input vs. Given Output",
      left: { title: "Evaluate f(4)", latex: r`f(4) = 3(4) - 5 = 7`, summary: "Plug $4$ in for $x$." },
      right: { title: "Solve f(x) = 4", latex: r`3x - 5 = 4 \Rightarrow x = 3`, summary: "Set output equal to $4$ and solve for $x$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Quadratic With Negative Input",
        prompt: "For $f(x) = 2x^2 - 3x + 1$, evaluate $f(-2)$.",
        steps: [
          { latex: r`f(-2) = 2(-2)^2 - 3(-2) + 1`, annotation: "Wrap $-2$ in parentheses everywhere." },
          { latex: r`f(-2) = 2(4) + 6 + 1 = 15`, annotation: "Square $(-2)^2 = 4$ first, then multiply and add." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Solving f(x) = Output",
        prompt: "For $f(x) = -4x + 7$, find $x$ when $f(x) = -9$.",
        steps: [
          { latex: r`-4x + 7 = -9`, annotation: "Set the formula equal to the given output $-9$." },
          { latex: r`-4x = -16 \Rightarrow x = 4`, annotation: "Subtract $7$ and divide by $-4$." }
        ]
      }
    ],
    traps: [
      {
        title: "Plugging an output value into x instead of solving for x",
        text: "Read carefully: $f(x) = 10$ means the output is $10$, NOT $x = 10$.",
        wrongLatex: r`f(x) = 10 \Rightarrow 2(10) - 4 = 16`,
        rightLatex: r`2x - 4 = 10 \Rightarrow x = 7`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find $f(-3)$. Find the first line that contains a mistake.",
      promptLatex: r`f(x) = x^2 + 2x`,
      lines: [
        { latex: r`f(-3) = -3^2 + 2(-3)` },
        { latex: r`= -9 - 6` },
        { latex: r`= -15` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "The input needs parentheses: $(-3)^2$ is $9$, not $-9$.", correct: true },
        { label: "$-3$ is the output, so $x^2 + 2x = -3$ should be solved.", correct: false },
        { label: "The $2$ should multiply $x^2$ as well as the $-3$.", correct: false }
      ],
      counterexample: "$(-3)^2$ means $(-3)(-3) = 9$, so $f(-3) = 9 - 6 = 3$.",
      fixedLatex: r`\begin{gathered}f(-3) = (-3)^2 + 2(-3) \\ = 9 - 6 = 3\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U3.S1"]!,
    hasWordScaffold: false,
    refresherId: "REF.INT_FRAC"
  },

  "U3.S2": {
    id: "U3.S2",
    unit: "U3",
    title: "Domain & Range (Inequality & Interval Notation)",
    estimatedMinutes: 12,
    prereqs: ["U1.S7", "U3.S1"],
    whyItMatters:
      "Every graph and real-world model works only for certain inputs and produces only certain outputs. In this lesson you will read the domain and range and write them in interval notation. You will use both again with piecewise, exponential, quadratic and radical functions.",
    intuition:
      "Imagine a light shining straight down onto the $x$-axis. The shadow of the graph, from its leftmost point to its rightmost point, is the **domain**. Now shine the light sideways onto the $y$-axis. The shadow from the lowest point to the highest point is the **range**. If the graph has a gap, the shadow can have one too.\n\nAlways write an interval from smallest to largest. Use a square bracket `[` or `]` when a solid dot is included. Use a parenthesis `(` or `)` for an open circle or $\\pm\\infty$, since infinity is not a number the graph can reach.",
    keyRule: {
      label: "Shadow Rule + Bracket Rule",
      latex: r`\text{Domain} = [\text{left}, \text{right}] \;(x), \qquad \text{Range} = [\text{bottom}, \text{top}] \;(y)`,
      summary: "Domain reads left-to-right on $x$; Range reads bottom-to-top on $y$; solid dot uses `[ ]`, open circle or $\\infty$ uses `( )`."
    },
    steps: [
      { title: "Identify whether Domain or Range is requested", body: "Domain = $x$-axis (left to right); Range = $y$-axis (bottom to top)." },
      { title: "Locate the extreme endpoints", body: "Check if arrows continue forever ($-\\infty$ or $\\infty$) or stop at endpoints." },
      { title: "Match bracket types to dots", body: "Use `[` / `]` for solid included dots and `(` / `)` for open circles and $\\pm\\infty$." }
    ],
    microLabId: "U3.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Bounded Segment With Mixed Endpoints",
        prompt: "A segment runs from open circle $(-3, 1)$ to solid dot $(4, 6)$. State its domain and range.",
        steps: [
          { latex: r`\text{Domain: } (-3, 4]`, annotation: "Leftmost $x = -3$ (open) to rightmost $x = 4$ (closed)." },
          { latex: r`\text{Range: } (1, 6]`, annotation: "Lowest $y = 1$ (open) to highest $y = 6$ (closed)." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Ray Continuing Forever",
        prompt: "A curve starts at solid point $(2, -1)$ and rises up and right forever. State domain and range.",
        steps: [
          { latex: r`\text{Domain: } [2, \infty)`, annotation: "$x$ starts at $2$ (included) and extends to $+\\infty$." },
          { latex: r`\text{Range: } [-1, \infty)`, annotation: "$y$ starts at $-1$ (included) and rises to $+\\infty$." }
        ]
      }
    ],
    traps: [
      {
        title: "Putting brackets on infinity or reversing endpoint order",
        text: "Infinity is never included (always use parentheses), and intervals must always go from smaller number to larger number.",
        wrongLatex: r`[5, -2) \text{ or } [2, \infty]`,
        rightLatex: r`(-2, 5] \text{ and } [2, \infty)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A segment starts at $(-2, 5)$ with a closed dot and ends at $(3, -1)$ with an open dot. Write its range. Find the first line that contains a mistake.",
      lines: [
        { text: "A closed dot gets a square bracket, and an open dot gets a parenthesis." },
        { text: "The values go from $-2$ to $3$." },
        { latex: r`\text{Range} = [-2, 3)` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$-2$ and $3$ are $x$-values. The range uses $y$-values.", correct: true },
        { label: "Both dots are included, so the range is $[-2, 3]$.", correct: false },
        { label: "The larger value should come first, so they go from $3$ to $-2$.", correct: false }
      ],
      counterexample: "The point $(-2, 5)$ is on the segment, but its $y$-value, $5$, is not in $[-2, 3)$.",
      fixedLatex: r`\text{Range} = (-1, 5]`
    },
    widgets: [],
    visual: PICTURES["U3.S2"]!,
    hasWordScaffold: false,
    refresherId: "REF.INT_FRAC"
  },

  "U3.S3": {
    id: "U3.S3",
    unit: "U3",
    title: "Key Features of Graphs",
    estimatedMinutes: 11,
    prereqs: ["U3.S2"],
    whyItMatters:
      "A graph shows where a quantity peaks, where it starts to fall, where it equals zero, and what happens to it in the long run. You will read these key features again when you study quadratics and exponential functions, and later in AP Calculus.",
    intuition:
      "Read a graph from left to right, as you read a sentence. Where the curve climbs as $x$ increases, the function is **increasing**. Where it falls, the function is **decreasing**.\n\nYou look at $y$ to decide whether the graph is rising or falling, but you always report the interval using $x$-values.\n\nIn the same way, a function is **positive** ($f(x) > 0$) for the $x$-values where the curve lies above the $x$-axis.",
    keyRule: {
      label: "Always Report Intervals in x-Values",
      latex: r`\text{Increasing/Decreasing/Positive/Negative intervals use } x\text{-coordinates, never } y\text{-coordinates}`,
      summary: "Trace left to right to judge rising vs. falling, then write the $x$-interval over which that behavior occurs."
    },
    steps: [
      { title: "Locate intercepts and turning points", body: "Mark $x$-intercepts (zeros), the $y$-intercept, and any relative peaks (max) or valleys (min)." },
      { title: "Trace left to right for rising vs. falling", body: "Split the $x$-axis at the $x$-coordinate of each turning point." },
      { title: "Write intervals using x-values only", body: "Use open parentheses around turning points when reporting increasing or decreasing intervals." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Maximum Value vs. Increasing Interval",
      left: { title: "Maximum Value (y)", latex: r`\text{Vertex } (2, 7) \Rightarrow \text{Max value is } y = 7`, summary: "How high the peak reaches." },
      right: { title: "Increasing Interval (x)", latex: r`\text{Increasing on } (-\infty, 2)`, summary: "Which $x$-values climb up toward the peak." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Downward Parabola Turning Point",
        prompt: "A downward-opening parabola has vertex $(3, 8)$. Where is it increasing and where is it decreasing?",
        steps: [
          { latex: r`\text{Increasing: } (-\infty, 3)`, annotation: "Left of $x = 3$, the curve climbs up to the peak." },
          { latex: r`\text{Decreasing: } (3, \infty)`, annotation: "Right of $x = 3$, the curve falls downhill." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Positive Interval",
        prompt: "An upward parabola crosses the $x$-axis at $(-2, 0)$ and $(4, 0)$. Where is $f(x) < 0$?",
        steps: [
          { latex: r`x = -2 \text{ and } x = 4`, annotation: "These are the zeros, where $f(x) = 0$. The curve can change sign only there." },
          { latex: r`(-2, 4)`, annotation: "The parabola opens upward, so between the two zeros the U-shaped curve dips below the $x$-axis. The zeros themselves are left out." }
        ]
      }
    ],
    traps: [
      {
        title: "Using the vertex y-coordinate inside an increasing/decreasing interval",
        text: "An interval of increase answers 'for which $x$-values is the graph going up?', so its endpoint must be $h$, never $k$.",
        wrongLatex: r`\text{Vertex } (3, 8) \Rightarrow \text{Increasing on } (-\infty, 8)`,
        rightLatex: r`\text{Vertex } (3, 8) \Rightarrow \text{Increasing on } (-\infty, 3)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A parabola opens upward and has vertex $(-1, -6)$. Where is the function increasing? Find the first line that contains a mistake.",
      lines: [
        { text: "The graph falls, reaches its vertex, then rises." },
        { text: "The increase starts at the vertex." },
        { text: "The function is increasing on $(-6, \\infty)$." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$-6$ is the $y$-value of the vertex. This interval uses $x$-values.", correct: true },
        { label: "The interval should be $(-\\infty, -6)$, to the left of the vertex.", correct: false },
        { label: "The interval should be $[-6, \\infty)$, because the vertex is a closed dot.", correct: false }
      ],
      counterexample: "$-4$ is in $(-6, \\infty)$, but at $x = -4$ the graph is still falling toward $x = -1$.",
      fixedLatex: r`\text{Increasing on } (-1, \infty)`
    },
    widgets: [],
    visual: PICTURES["U3.S3"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U3.S4": {
    id: "U3.S4",
    unit: "U3",
    title: "Average Rate of Change Over an Interval",
    estimatedMinutes: 12,
    prereqs: ["U1.S1", "U3.S1", "U3.S3"],
    whyItMatters:
      "A curve keeps changing steepness, so it does not have one slope everywhere. The **average rate of change** gives an overall slope between two points. It is the slope of the **secant line**, the straight line through those two points. In calculus, this idea leads to the derivative.",
    intuition:
      "If you drive 150 miles in 3 hours, your speedometer might vary between 35 and 70 mph. Your average speed is still $\\frac{\\text{total distance}}{\\text{total time}} = 50$ mph.\n\nAverage rate of change over $[a, b]$ works the same way. Compute $f(a)$ and $f(b)$. Find the change in output, $f(b) - f(a)$. Divide by the width of the input interval, $b - a$.\n\nAlways check the denominator. The change in $x$, written $\\Delta x$, is often not 1.",
    keyRule: {
      label: "Average Rate of Change Formula",
      latex: r`\text{AROC}_{[a,b]} = \frac{f(b) - f(a)}{b - a}`,
      summary: "Evaluate $f$ at both interval endpoints and compute the secant slope $\\frac{f(b) - f(a)}{b - a}$."
    },
    steps: [
      { title: "Identify interval endpoints a and b", body: "Read $a$ and $b$ from $[a, b]$ or from the requested table rows." },
      { title: "Compute both outputs", body: "Find $f(a)$ and $f(b)$ carefully, wrapping negative inputs in parentheses." },
      { title: "Divide change in output by change in input", body: "Compute $\\frac{f(b) - f(a)}{b - a}$ and reduce the fraction completely." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Net Change vs. Average Rate of Change",
      left: { title: "Net Change", latex: r`f(5) - f(2) = 27 - 6 = 21`, summary: "Total change in $y$ only (forgets to divide by $\\Delta x$)." },
      right: { title: "Average Rate of Change", latex: r`\frac{f(5) - f(2)}{5 - 2} = \frac{21}{3} = 7`, summary: "Change in $y$ per unit of $x$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Nonlinear Equation Over [1, 4]",
        prompt: "Find the average rate of change of $f(x) = x^2 + 2$ on $[1, 4]$.",
        steps: [
          { latex: r`f(1) = 3, \quad f(4) = 18`, annotation: "Evaluate at both endpoints." },
          { latex: r`\frac{18 - 3}{4 - 1} = \frac{15}{3} = 5`, annotation: "Divide net output change by $\\Delta x = 3$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Negative Interval With Negative Rate",
        prompt: "Find the average rate of change of $f(x) = -2x^2 + 5$ on $[0, 3]$.",
        steps: [
          { latex: r`f(0) = 5, \quad f(3) = -13`, annotation: "Compute $f(0)$ and $f(3)$." },
          { latex: r`\frac{-13 - 5}{3 - 0} = \frac{-18}{3} = -6`, annotation: "Simplify to $-6$." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting to divide by b - a when Delta x is not 1",
        text: "Subtracting $f(b) - f(a)$ alone gives total change, not rate per unit of $x$. Always divide by $b - a$.",
        wrongLatex: r`\text{AROC} = f(4) - f(1) = 15`,
        rightLatex: r`\text{AROC} = \frac{f(4) - f(1)}{4 - 1} = 5`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the average rate of change of $f(x) = x^2$ on $[2, 5]$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`f(2) = 4,\quad f(5) = 25` },
        { latex: r`25 - 4 = 21` },
        { text: "The average rate of change is $21$." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$21$ still has to be divided by the change in $x$, which is $3$.", correct: true },
        { label: "$21$ should be divided by $2$, the number of points that were used.", correct: false },
        { label: "$21$ should be negative, because the first output is subtracted.", correct: false }
      ],
      counterexample: "From $x = 2$ to $x = 5$ is $3$ units. Rising $21$ over $3$ units is $7$ per unit.",
      fixedLatex: r`\frac{25 - 4}{5 - 2} = \frac{21}{3} = 7`
    },
    widgets: [],
    visual: PICTURES["U3.S4"]!,
    hasWordScaffold: true,
    refresherId: "REF.SLOPE_INT"
  },

  "U3.S5": {
    id: "U3.S5",
    unit: "U3",
    title: "Absolute-Value & Simple Piecewise Graphs",
    estimatedMinutes: 12,
    prereqs: ["U1.S6", "U3.S1"],
    whyItMatters:
      "The transformation parameters $a$, $h$ and $k$ in $f(x) = a|x - h| + k$ do the same jobs for parabolas in Unit 6 and for most function families in Algebra 2. Piecewise functions describe tiered prices, tax brackets and shipping rates.",
    intuition:
      "The parent graph $f(x) = |x|$ is a V. Its corner, the **vertex**, is at $(0, 0)$, and its branches have slopes $1$ and $-1$.\n\nIn $f(x) = a|x - h| + k$, the vertex moves to $(h, k)$. The number $h$ makes the inside equal zero, so $(x + 3)$ shifts the graph left, to $h = -3$. The multiplier $a$ stretches or compresses the V, and turns it upside down when $a < 0$.\n\nA **piecewise function** has a condition beside each rule, such as $x \\le c$ or $x > c$. Check which condition your input meets. Then use only that one rule.",
    keyRule: {
      label: "Vertex Shift & Piecewise Gate Rule",
      latex: r`f(x) = a|x - h| + k \;\Rightarrow\; \text{Vertex } (h, k), \text{ opens } (a > 0 \text{ up}, a < 0 \text{ down})`,
      summary: "Find $h$ by setting the inside of $|\\cdot|$ to $0$; on piecewise functions, test the domain inequality first—especially at the boundary."
    },
    steps: [
      { title: "Read vertex (h, k) from a|x - h| + k", body: "Set $x - h = 0$ to find $h$, which has the opposite sign from the number you see. Read $k$ with its own sign." },
      { title: "Check opening and slope a", body: "Positive $a$ opens upward (V); negative $a$ opens downward (inverted V)." },
      { title: "Check the piecewise condition", body: "Compare your input $x$ to the boundary cutoff; an inclusive symbol ($\\le$ or $\\ge$) claims the boundary point." }
    ],
    microLabId: "U3.M2",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Vertex & Opening of Absolute-Value Graph",
        prompt: "Find the vertex and opening direction of $f(x) = -2|x + 4| + 3$.",
        steps: [
          { latex: r`x + 4 = 0 \Rightarrow h = -4`, annotation: "Inside sign flips: $+4$ shifts $4$ units left." },
          { latex: r`\text{Vertex } (-4, 3), \text{ opens downward}`, annotation: "$k = 3$ shifts up $3$, and $a = -2 < 0$ flips the V upside down." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Piecewise Boundary Evaluation",
        prompt: "Evaluate $f(2)$ for $f(x) = 3x - 1$ if $x \\le 2$, and $f(x) = -x + 10$ if $x > 2$.",
        steps: [
          { latex: r`2 \le 2 \text{ is True}`, annotation: "Use the top branch because $\\le$ includes the boundary $2$." },
          { latex: r`f(2) = 3(2) - 1 = 5`, annotation: "Evaluate only the selected branch." }
        ]
      }
    ],
    traps: [
      {
        title: "Flipping the horizontal shift direction",
        text: "Because the formula has a built-in minus sign $x - h$, $|x + 4|$ has vertex at $x = -4$, not $+4$.",
        wrongLatex: r`|x + 4| + 3 \Rightarrow \text{Vertex } (4, 3)`,
        rightLatex: r`|x + 4| + 3 \Rightarrow \text{Vertex } (-4, 3)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A function uses $2x + 1$ when $x \\le 3$ and $x - 5$ when $x > 3$. Find $f(3)$. Find the first line that contains a mistake.",
      lines: [
        { text: "The rules change at $x = 3$." },
        { text: "So $x = 3$ uses the second rule, $x - 5$." },
        { latex: r`f(3) = 3 - 5` },
        { latex: r`f(3) = -2` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$3 \\le 3$ is true and $3 > 3$ is false, so the first rule applies.", correct: true },
        { label: "Both rules apply at $x = 3$, so the two values should be averaged.", correct: false },
        { label: "Neither rule applies at $x = 3$, so the function is undefined there.", correct: false }
      ],
      counterexample: "The first rule includes $x = 3$, so $f(3) = 2(3) + 1 = 7$.",
      fixedLatex: r`f(3) = 2(3) + 1 = 7`
    },
    widgets: [],
    visual: PICTURES["U3.S5"]!,
    hasWordScaffold: false,
    refresherId: "REF.INT_FRAC"
  },

  "U3.S6": {
    id: "U3.S6",
    unit: "U3",
    title: "Arithmetic Sequences",
    estimatedMinutes: 11,
    prereqs: ["U1.S1", "U3.S1"],
    whyItMatters:
      "Arithmetic sequences are simply linear functions restricted to positive integer inputs $n = 1, 2, 3, \\dots$ Recognizing the constant step $d$ lets you leap straight to the 25th or 100th term in one calculation instead of listing terms one by one.",
    intuition:
      "An arithmetic sequence adds the exact same common difference $d$ at every step: $a_1, a_1 + d, a_1 + 2d, \\dots$ Notice the off-by-one pattern: term 1 takes $0$ steps of $d$, term 2 takes $1$ step, term 3 takes $2$ steps, and term $n$ takes $(n - 1)$ steps! That explains why the explicit formula is $a_n = a_1 + (n - 1)d$. If you distribute and simplify, it becomes $a_n = dn + (a_1 - d)$, which is literally $y = mx + b$ with slope $d$.",
    keyRule: {
      label: "Explicit & Recursive Arithmetic Formulas",
      latex: r`a_n = a_1 + (n - 1)d, \qquad a_n = a_{n-1} + d`,
      summary: "Find $d = a_2 - a_1$ and jump directly to term $n$ with $(n - 1)$ steps from $a_1$."
    },
    steps: [
      { title: "Verify the common difference d", body: "Subtract $a_2 - a_1$ and confirm $a_3 - a_2$ gives the same signed difference $d$." },
      { title: "Write the explicit formula", body: "Substitute $a_1$ and $d$ into $a_n = a_1 + (n - 1)d$." },
      { title: "Evaluate the target term", body: "Plug in $n$, subtract $1$ FIRST, then multiply by $d$ and add $a_1$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Recursive vs. Explicit Formula",
      left: { title: "Recursive", latex: r`a_1 = 5,\; a_n = a_{n-1} + 4`, summary: "Great for finding the next term, slow for finding $a_{25}$." },
      right: { title: "Explicit", latex: r`a_n = 5 + (n - 1)(4) = 4n + 1`, summary: "Computes $a_{25} = 101$ directly in one step." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Decreasing Arithmetic Sequence",
        prompt: "Find $a_{20}$ for $14, 11, 8, 5, \\dots$",
        steps: [
          { latex: r`a_1 = 14, \quad d = 11 - 14 = -3`, annotation: "Note that $d$ is negative because the terms decrease." },
          { latex: r`a_{20} = 14 + (20 - 1)(-3) = 14 - 57 = -43`, annotation: "Use $19$ steps of $-3$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Simplified Explicit Rule",
        prompt: "Write a simplified explicit formula for $-4, 2, 8, 14, \\dots$",
        steps: [
          { latex: r`a_n = -4 + (n - 1)(6)`, annotation: "$a_1 = -4$ and $d = 6$." },
          { latex: r`a_n = 6n - 10`, annotation: "Distribute $6$ and combine $-4 - 6 = -10$." }
        ]
      }
    ],
    traps: [
      {
        title: "Multiplying d by n instead of (n - 1)",
        text: "Because $a_1$ is already term 1, reaching term $n$ takes $n - 1$ additions of $d$, not $n$.",
        wrongLatex: r`a_{25} = a_1 + 25d`,
        rightLatex: r`a_{25} = a_1 + 24d`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the 10th term of the sequence. Find the first line that contains a mistake.",
      promptLatex: r`5,\ 9,\ 13,\ 17,\ \dots`,
      lines: [
        { latex: r`a_1 = 5,\quad d = 4` },
        { latex: r`a_{10} = 5 + 10(4)` },
        { latex: r`a_{10} = 5 + 40` },
        { latex: r`a_{10} = 45` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Term $10$ is only $9$ steps after term $1$, so use $9(4)$.", correct: true },
        { label: "Term $10$ is $11$ steps from the start, so use $11(4)$.", correct: false },
        { label: "The $5$ and $10$ should be added first, which gives $15(4)$.", correct: false }
      ],
      counterexample: "Use the same method for term $1$: $5 + 1(4) = 9$. But the first term is $5$.",
      fixedLatex: r`a_{10} = 5 + (10 - 1)(4) = 41`
    },
    widgets: [],
    visual: PICTURES["U3.S6"]!,
    hasWordScaffold: true,
    refresherId: "REF.SLOPE_INT"
  }
};
