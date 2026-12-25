/** Algebra 1 Unit 6 canonical v2 lessons (U6.S1–U6.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U6_LESSONS: Record<string, Lesson> = {
  "U6.S1": {
    id: "U6.S1",
    unit: "U6",
    title: "Parabola Key Features & Standard Form",
    estimatedMinutes: 12,
    prereqs: ["U3.S3", "U5.S2"],
    whyItMatters:
      "Many quadratic models in physics and business are written in standard form, $f(x) = ax^2 + bx + c$. Once you find the axis of symmetry, $x = -\\frac{b}{2a}$, you can find the vertex, the maximum or minimum value, and the range of any parabola.",
    intuition:
      "Every parabola is symmetric across a vertical line called the **axis of symmetry**, at $x = -\\frac{b}{2a}$. The **vertex** is on that line. Put $h = -\\frac{b}{2a}$ back into $f(x)$ to find its height, $k = f(h)$.\n\nThe sign of $a$ gives the opening direction. When $a > 0$, the parabola opens upward and $k$ is the **minimum**. When $a < 0$, it opens downward and $k$ is the **maximum**.\n\nThe number $c$ gives the $y$-intercept, $(0, c)$, because $f(0) = c$.",
    keyRule: {
      label: "Standard-Form Vertex & Features",
      latex: r`h = -\frac{b}{2a}, \qquad k = f(h), \qquad y\text{-int} = (0, c)`,
      summary: "Find $h = -\\frac{b}{2a}$ first, evaluate $k = f(h)$ for the vertex, and read $a$ for opening direction and $c$ for $y$-intercept."
    },
    steps: [
      { title: "Read a, b, c with their signs", body: "Identify $a$, $b$, and $c$ from $ax^2 + bx + c$." },
      { title: "Compute the axis of symmetry h", body: "Evaluate $h = -\\frac{b}{2a}$, watching negative signs on both $b$ and $a$." },
      { title: "Plug h into f(x) to find k", body: "Compute $k = f(h)$ to complete the vertex $(h, k)$." },
      { title: "State min/max and range", body: "If $a > 0$, range is $[k, \\infty)$ (min $k$); if $a < 0$, range is $(-\\infty, k]$ (max $k$)." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Upward vs. Downward Parabola",
      left: { title: "a > 0 (Opens Up)", latex: r`f(x) = x^2 - 4x + 1 \Rightarrow \text{Min } -3,\; [-3, \infty)`, summary: "Vertex $(2, -3)$ is the lowest point." },
      right: { title: "a < 0 (Opens Down)", latex: r`f(x) = -x^2 + 4x + 1 \Rightarrow \text{Max } 5,\; (-\infty, 5]`, summary: "Vertex $(2, 5)$ is the highest point." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Finding the Vertex",
        prompt: "Find the vertex of $f(x) = 2x^2 - 8x + 3$.",
        steps: [
          { latex: r`h = -\frac{-8}{2(2)} = \frac{8}{4} = 2`, annotation: "Keep the leading minus sign in $-\\frac{b}{2a}$." },
          { latex: r`k = 2(2)^2 - 8(2) + 3 = 8 - 16 + 3 = -5`, annotation: "Evaluate $f(2)$ to get vertex $(2, -5)$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Downward Parabola Range",
        prompt: "Find the vertex and range of $f(x) = -x^2 - 6x - 4$.",
        steps: [
          { latex: r`h = -\frac{-6}{2(-1)} = -3`, annotation: "Three minus signs yield $h = -3$." },
          { latex: r`k = -(-3)^2 - 6(-3) - 4 = -9 + 18 - 4 = 5 \Rightarrow (-\infty, 5]`, annotation: "Opens downward, so $y \\le 5$." }
        ]
      }
    ],
    traps: [
      {
        title: "Dropping the leading negative sign in x = -b / (2a)",
        text: "The formula always starts with a minus sign: for $x^2 - 6x + 5$, $h = -(-6)/2 = +3$, not $-3$.",
        wrongLatex: r`h = \frac{-6}{2} = -3`,
        rightLatex: r`h = -\frac{-6}{2} = +3`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the vertex. Find the first line that contains a mistake.",
      promptLatex: r`f(x) = x^2 - 6x + 4`,
      lines: [
        { latex: r`a = 1,\quad b = -6,\quad c = 4` },
        { latex: r`h = \frac{-6}{2(1)} = -3` },
        { latex: r`k = (-3)^2 - 6(-3) + 4 = 31` },
        { latex: r`\text{Vertex: } (-3, 31)` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "The formula is $h = -\\frac{b}{2a}$, so $h = \\frac{6}{2} = 3$.", correct: true },
        { label: "The formula is $h = \\frac{b}{a}$, so $h = \\frac{-6}{1} = -6$.", correct: false },
        { label: "The formula is $h = \\frac{c}{2a}$, so $h = \\frac{4}{2} = 2$.", correct: false }
      ],
      counterexample: "The parabola opens upward, so its vertex is the lowest point. But $f(3) = -5$ is lower than $31$.",
      fixedLatex: r`\begin{gathered}h = -\frac{-6}{2(1)} = 3 \\ k = -5 \\ (3, -5)\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U6.S1"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U6.S2": {
    id: "U6.S2",
    unit: "U6",
    title: "Vertex Form & Quadratic Transformations",
    estimatedMinutes: 12,
    prereqs: ["U3.S5", "U6.S1"],
    whyItMatters:
      "Vertex form, $f(x) = a(x - h)^2 + k$, uses the same $a$, $h$ and $k$ that you learned with absolute-value graphs in Unit 3. You can read the vertex from the equation and then sketch a parabola that is shifted, stretched or reflected.",
    intuition:
      "Start with the parent parabola $y = x^2$, whose vertex is at $(0, 0)$. In $f(x) = a(x - h)^2 + k$, each number has one job.\n\n$h$ shifts the graph horizontally, opposite to the sign inside the parentheses. $(x - 3)^2$ shifts right 3, and $(x + 3)^2$ shifts left 3.\n\n$k$ shifts the graph vertically, with the same sign you see outside.\n\n$a$ controls width and reflection. When $|a| > 1$, the graph is stretched vertically, so it looks narrower. When $0 < |a| < 1$, it looks wider. When $a < 0$, it flips upside down.\n\nThe vertex height is $k$, not the $y$-intercept. To find the $y$-intercept, put in $x = 0$ and compute $f(0)$.",
    keyRule: {
      label: "Vertex Form Parameters",
      latex: r`f(x) = a(x - h)^2 + k \;\Rightarrow\; \text{Vertex } (h, k), \quad f(0) = ah^2 + k`,
      summary: "Read $h$ with the opposite sign inside the parentheses. Read $k$ directly outside. To find the $y$-intercept, put in $x = 0$. It is not $k$ unless $h = 0$."
    },
    steps: [
      { title: "Identify h by setting the inside to zero", body: "Solve $x - h = 0$ so you never flip the horizontal shift sign." },
      { title: "Read k and a directly", body: "$k$ gives the vertical shift; $a$ gives opening direction and vertical stretch/compression." },
      { title: "Compute f(0) for the y-intercept", body: "Substitute $x = 0$, square $(-h)^2$, multiply by $a$, then add $k$." }
    ],
    microLabId: "U6.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Vertex & Transformations",
        prompt: "Describe the vertex and shape of $f(x) = -2(x + 3)^2 + 5$.",
        steps: [
          { latex: r`h = -3, \quad k = 5 \Rightarrow \text{Vertex } (-3, 5)`, annotation: "Shifted 3 left and 5 up." },
          { latex: r`a = -2`, annotation: "Reflected downward and vertically stretched by factor $2$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Finding the True y-Intercept",
        prompt: "Find the $y$-intercept of $f(x) = 2(x - 3)^2 - 5$.",
        steps: [
          { latex: r`f(0) = 2(0 - 3)^2 - 5`, annotation: "The $y$-intercept is where $x = 0$, so put in $x = 0$." },
          { latex: r`2(-3)^2 - 5 = 2(9) - 5`, annotation: "Square first: $(-3)^2 = 9$." },
          { latex: r`18 - 5 = 13`, annotation: "Multiply, then subtract. The $y$-intercept is $(0, 13)$. The $-5$ is the $y$-value of the vertex." }
        ]
      }
    ],
    traps: [
      {
        title: "Assuming k is the y-intercept of vertex form",
        text: "When $x = 0$, $(0 - h)^2 = h^2$ does not disappear unless $h = 0$. Always evaluate $a(-h)^2 + k$.",
        wrongLatex: r`f(x) = 2(x - 3)^2 - 5 \Rightarrow f(0) = -5`,
        rightLatex: r`f(x) = 2(x - 3)^2 - 5 \Rightarrow f(0) = 2(9) - 5 = 13`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the $y$-intercept. Find the first line that contains a mistake.",
      promptLatex: r`f(x) = -(x - 2)^2 + 7`,
      lines: [
        { text: "The vertex is $(2, 7)$." },
        { text: "The $y$-intercept is the number at the end, $7$." },
        { text: "The graph crosses the $y$-axis at $(0, 7)$." }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$7$ is the $y$-value of the vertex. Substitute $x = 0$ instead.", correct: true },
        { label: "The $y$-intercept is the number inside the parentheses, $-2$.", correct: false },
        { label: "There is no $y$-intercept, because the parabola opens downward.", correct: false }
      ],
      counterexample: "$f(0) = -(0 - 2)^2 + 7 = -4 + 7 = 3$, not $7$.",
      fixedLatex: r`\begin{gathered}f(0) = -(0 - 2)^2 + 7 = 3 \\ (0, 3)\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U6.S2"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U6.S3": {
    id: "U6.S3",
    unit: "U6",
    title: "Factored Form & Connecting Zeros to Intercepts",
    estimatedMinutes: 11,
    prereqs: ["U5.S4", "U6.S1"],
    whyItMatters:
      "Factored form, $f(x) = a(x - r)(x - s)$, shows the $x$-intercepts (zeros) of a parabola. Symmetry then leads you from the zeros to the vertex. That makes factored form useful for graphing and for SAT and ACT questions about parabolas.",
    intuition:
      "A parabola crosses the $x$-axis where $f(x) = 0$. In $f(x) = a(x - r)(x - s)$, the product is zero when either factor is zero. So the $x$-intercepts are $(r, 0)$ and $(s, 0)$. Notice that the sign inside $(x - r)$ flips.\n\nEvery parabola is symmetric, so the vertex is halfway between the two zeros: $h = \\frac{r + s}{2}$.\n\nPut $h$ back into $f(x)$ to find $k$. Put in $x = 0$ to get the $y$-intercept, $a(-r)(-s)$.",
    keyRule: {
      label: "Factored Form Zeros & Midpoint Vertex",
      latex: r`f(x) = a(x - r)(x - s) \;\Rightarrow\; \text{Zeros: } r, s; \quad h = \frac{r + s}{2}; \quad k = f(h)`,
      summary: "Set each factor to $0$ for the zeros, average the zeros for the axis of symmetry $h$, and evaluate $f(h)$ for $k$."
    },
    steps: [
      { title: "Read the zeros r and s", body: "Set each binomial factor equal to $0$ to get the $x$-intercepts." },
      { title: "Average the zeros for h", body: "Compute the midpoint $h = \\frac{r + s}{2}$." },
      { title: "Evaluate f(h) for the vertex", body: "Plug $h$ into both factors and multiply by $a$ to get $k$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Factor Signs vs. Zero Coordinates",
      left: { title: "Factored Expression", latex: r`f(x) = 2(x + 3)(x - 5)`, summary: "Signs inside parentheses are $+3$ and $-5$." },
      right: { title: "Actual Zeros & Axis", latex: r`r = -3,\; s = 5 \;\Rightarrow\; h = \frac{-3 + 5}{2} = 1`, summary: "Zeros flip signs; vertex sits at $x = 1$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Vertex From Factored Form",
        prompt: "Find the vertex of $f(x) = (x - 1)(x - 7)$.",
        steps: [
          { latex: r`r = 1,\; s = 7 \Rightarrow h = \frac{1 + 7}{2} = 4`, annotation: "Average the two zeros." },
          { latex: r`k = (4 - 1)(4 - 7) = (3)(-3) = -9 \Rightarrow (4, -9)`, annotation: "Plug $x = 4$ into $f(x)$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Leading Coefficient a != 1",
        prompt: "Find the $y$-intercept and vertex of $f(x) = -2(x + 4)(x - 2)$.",
        steps: [
          { latex: r`h = \frac{-4 + 2}{2} = -1,\quad k = -2(3)(-3) = 18`, annotation: "Vertex is $(-1, 18)$." },
          { latex: r`f(0) = -2(4)(-2) = 16`, annotation: "$y$-intercept is $(0, 16)$." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting to flip factor signs before averaging zeros",
        text: "For $(x + 4)(x - 2)$, the zeros are $-4$ and $+2$ (midpoint $-1$), not $+4$ and $-2$ (midpoint $+1$).",
        wrongLatex: r`h = \frac{4 + (-2)}{2} = 1`,
        rightLatex: r`h = \frac{-4 + 2}{2} = -1`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the axis of symmetry. Find the first line that contains a mistake.",
      promptLatex: r`f(x) = (x + 5)(x - 1)`,
      lines: [
        { text: "The axis is halfway between the zeros." },
        { text: "The zeros are $5$ and $-1$." },
        { latex: r`x = \frac{5 + (-1)}{2}` },
        { latex: r`x = 2` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$x + 5 = 0$ gives $-5$, and $x - 1 = 0$ gives $1$.", correct: true },
        { label: "$x + 5 = 0$ gives $5$, but $x - 1 = 0$ gives $1$.", correct: false },
        { label: "The only zero is $-5$, from multiplying $5$ by $-1$.", correct: false }
      ],
      counterexample: "$f(5) = (10)(4) = 40$, so $5$ is not a zero. $f(-5) = 0$ and $f(1) = 0$.",
      fixedLatex: r`x = \frac{-5 + 1}{2} = -2`
    },
    widgets: [],
    visual: PICTURES["U6.S3"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U6.S4": {
    id: "U6.S4",
    unit: "U6",
    title: "Comparing All Three Quadratic Forms",
    estimatedMinutes: 10,
    prereqs: ["U6.S1", "U6.S2", "U6.S3"],
    whyItMatters:
      "Every parabola can be written in three equivalent algebraic dresses—Standard, Vertex, and Factored. Knowing immediately which form hands you the exact feature a question asks for without extra algebra is a superpower in Algebra 1 and on the SAT.",
    intuition:
      "The exact same parabola—say $2x^2 - 12x + 10$—looks completely different depending on which lens you put on it. Standard form $2x^2 - 12x + 10$ shines a spotlight on the $y$-intercept $(0, 10)$. Vertex form $2(x - 3)^2 - 8$ shines a spotlight on the minimum vertex $(3, -8)$. Factored form $2(x - 1)(x - 5)$ shines a spotlight on the zeros $(1, 0)$ and $(5, 0)$. Notice that the leading stretch factor $a = 2$ stays IDENTICAL in all three forms!",
    keyRule: {
      label: "Three Lenses on One Parabola",
      latex: r`\text{Standard } (y\text{-int } c) \;\equiv\; \text{Vertex } (h, k) \;\equiv\; \text{Factored } (\text{zeros } r, s)`,
      summary: "All three forms share the exact same $a$; pick the form whose constants display the requested feature directly."
    },
    steps: [
      { title: "Identify the requested graph feature", body: "Check if the question wants the $y$-intercept, the max/min vertex, or the $x$-intercepts." },
      { title: "Match to its spotlight form", body: "Standard $\\to$ $y$-intercept; Vertex $\\to$ $(h, k)$; Factored $\\to$ zeros." },
      { title: "Verify equivalence when matching expressions", body: "Check leading coefficient $a$ and plug a quick test point like $x = 0$ or $x = 2$ if needed." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Same Parabola, Different Spotlights",
      left: { title: "Vertex Form (Min = -8)", latex: r`f(x) = 2(x - 3)^2 - 8`, summary: "Directly exposes vertex $(3, -8)$." },
      right: { title: "Factored & Standard", latex: r`2(x - 1)(x - 5) = 2x^2 - 12x + 10`, summary: "Directly expose zeros $1, 5$ and $y$-int $10$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Matching the Question to the Form",
        prompt: "Which equivalent form displays the minimum value of $f(x) = x^2 - 4x - 5$ as a constant?",
        steps: [
          { latex: r`f(x) = a(x - h)^2 + k`, annotation: "Vertex form shows the minimum value as the constant $k$ when $a > 0$." },
          { latex: r`f(x) = (x^2 - 4x + 4) - 4 - 5`, annotation: "Complete the square: half of $-4$ is $-2$, and $(-2)^2 = 4$. Add $4$ and subtract $4$." },
          { latex: r`f(x) = (x - 2)^2 - 9`, annotation: "Vertex form displays the minimum value $-9$ directly." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Confirming Equivalence",
        prompt: "Verify that $(x - 2)^2 - 9$, $(x - 5)(x + 1)$, and $x^2 - 4x - 5$ represent the same function.",
        steps: [
          { latex: r`(x - 2)^2 - 9 = x^2 - 4x + 4 - 9 = x^2 - 4x - 5`, annotation: "Expanding vertex form matches standard form." },
          { latex: r`(x - 5)(x + 1) = x^2 - 4x - 5`, annotation: "Expanding factored form matches too." }
        ]
      }
    ],
    traps: [
      {
        title: "Confusing which constant represents the minimum vs. the y-intercept",
        text: "Only the constant $k$ in vertex form is the max/min value; the constant $c$ in standard form is the $y$-intercept.",
        wrongLatex: r`\text{Min of } x^2 - 4x - 5 \text{ is } -5`,
        rightLatex: r`\text{Min of } (x - 2)^2 - 9 \text{ is } -9`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the $x$-intercepts of $f(x) = x^2 - 6x + 8$ by rewriting it. Find the first line that contains a mistake.",
      lines: [
        { latex: r`f(x) = (x - 3)^2 - 1` },
        { text: "The numbers in this form are $3$ and $-1$." },
        { text: "So the $x$-intercepts are $3$ and $-1$." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "This form shows the vertex, $(3, -1)$. Factored form shows the $x$-intercepts.", correct: true },
        { label: "The signs are reversed. In this form, the $x$-intercepts are $-3$ and $1$.", correct: false },
        { label: "This form shows the $y$-intercept, $-1$. Standard form shows the $x$-intercepts.", correct: false }
      ],
      counterexample: "$f(3) = -1$ and $f(-1) = 15$. Neither is $0$, so neither number is an $x$-intercept.",
      fixedLatex: r`\begin{gathered}f(x) = (x - 2)(x - 4) \\ x = 2,\; 4\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U6.S4"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U6.S5": {
    id: "U6.S5",
    unit: "U6",
    title: "Projectile & Area Optimization Modeling",
    estimatedMinutes: 13,
    prereqs: ["U6.S1", "U6.S2"],
    whyItMatters:
      "**Optimization** means finding the best possible value, such as the highest launch height, the largest fenced area or the greatest profit. Quadratics answer many of these questions. This is also the first skill where the Desmos calculator opens in Study Mode, so you can check answers that are decimals.",
    intuition:
      "An object launched upward under gravity follows a parabola that opens downward: $h(t) = -16t^2 + v_0 t + h_0$ (in feet). A rectangular fence with fixed perimeter $P$ has an area that also follows one: $A(x) = x(\\frac{P}{2} - x)$.\n\nBecause $a < 0$, the vertex $(t_{\\text{peak}}, h_{\\text{max}})$ is the highest point.\n\nAn optimization problem can ask two different questions. \"When does it peak?\" asks for the input, the first coordinate of the vertex, $-\\frac{b}{2a}$. \"What is the maximum height or area?\" asks for the output, the value of the function at that input.",
    keyRule: {
      label: "Peak Time vs. Peak Height",
      latex: r`t_{\text{peak}} = -\frac{b}{2a}, \qquad h_{\text{max}} = h(t_{\text{peak}})`,
      summary: "Check whether the question wants the input ($t_{\\text{peak}}$ / width $x$) or the output (maximum height / area)."
    },
    steps: [
      { title: "Identify the target quantity and units", body: "Underline whether you need the time (seconds), width (feet), or maximum height/area." },
      { title: "Compute the vertex input coordinate", body: "Find $t = -\\frac{b}{2a}$ (or average the zeros for $A(x) = x(L - x)$)." },
      { title: "Evaluate the function if maximum output is asked", body: "Plug the vertex input back into the model and verify units (and check in Desmos during Study Mode for decimal problems)." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Peak Input vs. Peak Output",
      left: { title: "When / Which Width (x)", latex: r`t = -\frac{64}{2(-16)} = 2 \text{ sec}`, summary: "Input coordinate of the vertex." },
      right: { title: "Maximum Height (y)", latex: r`h(2) = -16(4) + 64(2) + 8 = 72 \text{ ft}`, summary: "Output coordinate after plugging in $t = 2$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Rocket Maximum Height",
        prompt: "Find the maximum height of $h(t) = -16t^2 + 96t + 10$.",
        steps: [
          { latex: r`t = -\frac{96}{2(-16)} = 3 \text{ s}`, annotation: "Find peak time." },
          { latex: r`h(3) = -16(9) + 96(3) + 10 = 154 \text{ ft}`, annotation: "Plug $t = 3$ into $h(t)$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Maximum Fenced Area",
        prompt: "A farmer has 80 ft of fence for a rectangle with area $A(x) = x(40 - x)$. Find the maximum area.",
        steps: [
          { latex: r`x = \frac{0 + 40}{2} = 20 \text{ ft}`, annotation: "Zeros are $0$ and $40$, so the vertex sits at $x = 20$." },
          { latex: r`A(20) = 20(40 - 20) = 400 \text{ ft}^2`, annotation: "A square maximizes rectangular area." }
        ]
      }
    ],
    traps: [
      {
        title: "Stopping at peak time t when asked for maximum height",
        text: "Always check the units requested: seconds means $t_{\\text{peak}}$; feet means $h(t_{\\text{peak}})$.",
        wrongLatex: r`\text{Max height} = 3`,
        rightLatex: r`\text{Max height} = h(3) = 154 \text{ ft}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A ball's height in feet after $t$ seconds is $h(t) = -16t^2 + 64t + 5$. Find its maximum height. Find the first line that contains a mistake.",
      lines: [
        { latex: r`t = -\frac{64}{2(-16)}` },
        { latex: r`t = 2` },
        { text: "The maximum height is $2$ feet." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$2$ is the time in seconds. Substitute it into $h(t)$ to find the height.", correct: true },
        { label: "$2$ is half of the height. Double it to include the way up and the way down.", correct: false },
        { label: "The maximum height is the constant, $5$ feet, because that is where it starts.", correct: false }
      ],
      counterexample: "The ball starts $5$ feet up, so its highest point cannot be $2$ feet.",
      fixedLatex: r`\begin{gathered}h(2) = -16(2)^2 + 64(2) + 5 \\ = 69 \text{ feet}\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U6.S5"]!,
    hasWordScaffold: true,
    refresherId: null
  }
};
