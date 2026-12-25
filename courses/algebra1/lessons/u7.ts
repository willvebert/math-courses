/** Algebra 1 Unit 7 canonical v2 lessons (U7.S1–U7.S6). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U7_LESSONS: Record<string, Lesson> = {
  "U7.S1": {
    id: "U7.S1",
    unit: "U7",
    title: "Square-Root Property & Zero-Product Property",
    estimatedMinutes: 12,
    prereqs: ["U5.S6", "U6.S3"],
    whyItMatters:
      "A **quadratic equation** has $x^2$ as its highest power. Many of them can be solved with one of two short methods, without a long formula. If $x$ appears only inside one square, take a square root. If the quadratic factors, set it equal to 0 and use the factors. This lesson teaches both, and how to tell which one fits.",
    intuition:
      "Solve $x^2 = 9$. Which numbers have a square of 9? Both 3 and $-3$ do:$$x = 3\\text{ or }x = -3$$\n\nA short way to write both is $x = \\pm 3$, read \"plus or minus 3.\" This is the **Square-Root Property**.\n\nNow solve $2(x - 3)^2 - 8 = 10$. Here $x$ appears only inside the square, so get the square alone. Add 8, then divide by 2:$$2(x - 3)^2 = 18$$$$(x - 3)^2 = 9$$\n\nTake the square root of both sides, and keep both signs:$$x - 3 = 3\\text{ or }x - 3 = -3$$$$x = 6\\text{ or }x = 0$$\n\nWhat if the square equals a negative number, as in $(x - 3)^2 = -4$? No real number has a negative square, so stop. There is **no real solution**.\n\nOther equations have both an $x^2$ term and an $x$ term, such as $x^2 - 5x + 6 = 0$. Factor the left side:$$(x - 2)(x - 3) = 0$$\n\nWhen two numbers multiply to 0, at least one of them must be 0. This is the **Zero-Product Property**. So set each factor equal to 0:$$x - 2 = 0\\text{ or }x - 3 = 0$$$$x = 2\\text{ or }x = 3$$\n\nThis works only with 0. If $ab = 12$, then $a$ and $b$ could be 3 and 4, or 2 and 6, so neither one has to be 12. That is why you must move every term to one side, so that the other side is 0, before you factor.",
    keyRule: {
      label: "Two Fast Quadratic Solvers",
      latex: r`u^2 = k \;(k \ge 0) \iff u = \pm\sqrt{k}, \qquad A \cdot B = 0 \iff A = 0 \text{ or } B = 0`,
      summary: "For a square: get it alone, then write $\\pm$ when you take the square root. If $k$ is negative, there is no real solution. If $k$ is 0, there is one solution. For factors: make one side 0 first, then set each factor equal to 0. The symbol $\\iff$ means that each statement leads to the other."
    },
    steps: [
      { title: "Check whether $x$ appears only inside one square", body: "If there is no separate **linear term** (a term with plain $x$, such as $-5x$), get the square alone, in the form $(x - h)^2 = k$." },
      { title: "Take the square root with $\\pm$, or stop", body: "If $k$ is negative, there is no real solution (`NO_SOLUTION`). Otherwise write $x - h = \\pm \\sqrt{k}$, and solve both equations." },
      { title: "To solve by factoring, make one side 0 first", body: "Move all terms to one side. Factor completely. Set each factor that contains a variable equal to 0." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Valid Zero-Product vs. Non-Zero Trap",
      left: { title: "Valid (= 0)", latex: r`(x - 2)(x + 5) = 0 \Rightarrow x = 2, -5`, summary: "The product is 0, so one of the factors must be 0." },
      right: { title: "Invalid (= 12)", latex: r`x(x - 4) = 12 \not\Rightarrow x = 12 \text{ or } x - 4 = 12`, summary: "The product is 12, so this step is not allowed. Rewrite it as $x^2 - 4x - 12 = 0$ first. Then $(x - 6)(x + 2) = 0$, so $x = 6$ or $x = -2$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Square-Root Property",
        prompt: "Solve $3(x + 2)^2 - 5 = 22$.",
        steps: [
          { latex: r`3(x + 2)^2 = 27 \Rightarrow (x + 2)^2 = 9`, annotation: "Isolate the squared binomial first." },
          { latex: r`x + 2 = \pm 3 \Rightarrow x = 1,\; -5`, annotation: "Include both $+3$ and $-3$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Rearranging to Zero Before Factoring",
        prompt: "Solve $x^2 - 5x = 14$.",
        steps: [
          { latex: r`x^2 - 5x - 14 = 0`, annotation: "Subtract $14$ so the equation equals $0$." },
          { latex: r`(x - 7)(x + 2) = 0 \Rightarrow x = 7,\; -2`, annotation: "Factor and apply the Zero-Product Property." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting the negative square root",
        text: "Both $4^2$ and $(-4)^2$ equal 16. So $(x - 1)^2 = 16$ gives two equations: $x - 1 = 4$ and $x - 1 = -4$. The solutions are 5 and $-3$.",
        wrongLatex: r`(x - 1)^2 = 16 \Rightarrow x = 5`,
        rightLatex: r`(x - 1)^2 = 16 \Rightarrow x = 5,\; -3`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve. Find the first line that contains a mistake.",
      promptLatex: r`x^2 - 3x = 10`,
      lines: [
        { latex: r`x(x - 3) = 10` },
        { latex: r`x = 10 \text{ or } x - 3 = 10` },
        { latex: r`x = 10 \text{ or } x = 13` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "This step works only when the product equals $0$, not $10$.", correct: true },
        { label: "This step should divide $10$ by $2$, so each factor equals $5$.", correct: false },
        { label: "This step should use only $x - 3 = 10$, because $x$ is alone.", correct: false }
      ],
      counterexample: "Check $x = 10$: $10^2 - 3(10) = 70$, not $10$.",
      fixedLatex: r`\begin{gathered}x^2 - 3x - 10 = 0 \\ (x - 5)(x + 2) = 0 \\ x = 5,\; -2\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U7.S2": {
    id: "U7.S2",
    unit: "U7",
    title: "Completing the Square",
    estimatedMinutes: 13,
    prereqs: ["U6.S2", "U7.S1"],
    whyItMatters:
      "Completing the square works on EVERY quadratic equation—even non-factorable ones—and simultaneously converts standard form into vertex form. It is also the exact geometric trick that derives the Quadratic Formula and puts circle equations into standard form in Geometry and SAT Math.",
    intuition:
      "Picture $x^2 + 6x$ as a square tile ($x \\times x$) plus a $6 \\times x$ rectangle. Slice that $6 \\times x$ rectangle cleanly in HALF into two $3 \\times x$ strips and wrap them along two sides of the $x \\times x$ square. Your shape is now almost a bigger $(x + 3) \\times (x + 3)$ square—it is just missing one tiny $3 \\times 3 = 9$ corner tile. Drop that missing corner $(b/2)^2$ onto BOTH sides of the equation to keep balance, collapse the left side into $(x + b/2)^2$, and finish with the Square-Root Property.",
    keyRule: {
      label: "The Missing Corner Constant",
      latex: r`x^2 + bx + \left(\frac{b}{2}\right)^2 = \left(x + \frac{b}{2}\right)^2`,
      summary: "Ensure $a = 1$ first, add $(b/2)^2$ to BOTH sides, rewrite as $(x + b/2)^2$, and solve using $\\pm\\sqrt{}$."
    },
    steps: [
      { title: "Ensure leading coefficient a = 1", body: "If $a \\neq 1$, divide every term on both sides by $a$ first." },
      { title: "Move the constant to the right", body: "Isolate $x^2 + bx = c$." },
      { title: "Add (b/2)^2 to BOTH sides", body: "Halve $b$, square it, and add that number to the left AND the right." },
      { title: "Factor and apply Square-Root Property", body: "Collapse the left side to $(x + b/2)^2$ and take $\\pm\\sqrt{}$." }
    ],
    microLabId: "U7.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Solving by Completing the Square",
        prompt: "Solve $x^2 - 8x = 9$ by completing the square.",
        steps: [
          { latex: r`\left(\frac{-8}{2}\right)^2 = (-4)^2 = 16`, annotation: "Halve $-8$ and square it." },
          { latex: r`x^2 - 8x + 16 = 9 + 16 \Rightarrow (x - 4)^2 = 25`, annotation: "Add $16$ to BOTH sides." },
          { latex: r`x - 4 = \pm 5 \Rightarrow x = 9,\; -1`, annotation: "Take $\\pm\\sqrt{25} = \\pm 5$ and add $4$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Leading Coefficient a = 2",
        prompt: "Solve $2x^2 + 12x = 14$ by completing the square.",
        steps: [
          { latex: r`x^2 + 6x = 7`, annotation: "Divide every term by $2$ first." },
          { latex: r`x^2 + 6x + 9 = 7 + 9 \Rightarrow (x + 3)^2 = 16`, annotation: "Add $(6/2)^2 = 9$ to both sides." },
          { latex: r`x + 3 = \pm 4 \Rightarrow x = 1,\; -7`, annotation: "Solve both square-root branches." }
        ]
      }
    ],
    traps: [
      {
        title: "Adding (b/2)^2 to the left side but forgetting to add it to the right side",
        text: "An equation stays balanced only when you add $(b/2)^2$ to BOTH sides.",
        wrongLatex: r`x^2 - 8x + 16 = 9`,
        rightLatex: r`x^2 - 8x + 16 = 9 + 16`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve by completing the square. Find the first line that contains a mistake.",
      promptLatex: r`x^2 + 6x = 7`,
      lines: [
        { latex: r`\left(\frac{6}{2}\right)^2 = 9` },
        { latex: r`x^2 + 6x + 9 = 7` },
        { latex: r`(x + 3)^2 = 7` },
        { latex: r`x = -3 \pm \sqrt{7}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$9$ was added to only one side. The right side should be $16$.", correct: true },
        { label: "$9$ should be subtracted on the right. That side should be $-2$.", correct: false },
        { label: "$9$ should replace the $6x$. The left side should be $x^2 + 9$.", correct: false }
      ],
      counterexample: "$x = 1$ is a solution, because $1^2 + 6(1) = 7$. But $-3 \\pm \\sqrt{7}$ is never $1$.",
      fixedLatex: r`(x + 3)^2 = 16 \Rightarrow x = 1,\; -7`
    },
    widgets: [],
    visual: PICTURES["U7.S2"]!,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U7.S3": {
    id: "U7.S3",
    unit: "U7",
    title: "The Quadratic Formula & Exact Radical Roots",
    estimatedMinutes: 13,
    prereqs: ["U7.S2"],
    whyItMatters:
      "Factoring works only for some quadratic equations. The **Quadratic Formula** works for all of them. It gives exact answers even when the solutions are **irrational**, which means they cannot be written as fractions of integers. It also handles decimals from real measurements, and it shows when there is no real solution. Most mistakes with it are sign mistakes, so this lesson shows where to be careful.",
    intuition:
      "Solve $x^2 + 3x - 10 = 0$. Compare it with $ax^2 + bx + c = 0$. The numbers are $a = 1$, $b = 3$ and $c = -10$. The formula is:$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\nWork out the part under the square root first. It is called the **discriminant**, written $\\Delta$:$$\\Delta = 3^2 - 4(1)(-10) = 9 + 40 = 49$$\n\nNow put the numbers into the formula:$$x = \\frac{-3 \\pm \\sqrt{49}}{2} = \\frac{-3 \\pm 7}{2}$$$$x = 2\\text{ or }x = -5$$\n\nCheck $x = 2$: $4 + 6 - 10 = 0$.\n\nNext, solve $x^2 - 6x = -7$. One side must be 0 before you read $a$, $b$ and $c$, so add 7 to both sides:$$x^2 - 6x + 7 = 0$$\n\nNow $a = 1$, $b = -6$ and $c = 7$. Put a negative $b$ in parentheses when you square it. Its square is positive:$$\\Delta = (-6)^2 - 4(1)(7) = 36 - 28 = 8$$\n\nSince $-b = -(-6) = 6$, and $\\sqrt{8} = 2\\sqrt{2}$:$$x = \\frac{6 \\pm 2\\sqrt{2}}{2} = 3 \\pm \\sqrt{2}$$\n\nBoth parts of the top, 6 and $2\\sqrt{2}$, are divided by 2. These are exact answers. As decimals they are about 4.41 and 1.59.\n\nWhere does the formula come from? In Lesson 7.2 you completed the square with numbers. Do the same steps with the letters in $ax^2 + bx + c = 0$, and you get the Quadratic Formula.\n\nIt also describes the graph. Split it into two parts:$$x = -\\frac{b}{2a} \\pm \\frac{\\sqrt{b^2 - 4ac}}{2a}$$\n\nThe first part, $-\\frac{b}{2a}$, is the **axis of symmetry**, the vertical line through the middle of the parabola. The second part is how far you move left and right from that line to reach the two $x$-intercepts. In the last example, the axis is $x = 3$, and the $x$-intercepts are $\\sqrt{2}$ to the left and right of it.",
    keyRule: {
      label: "The Quadratic Formula",
      latex: r`ax^2 + bx + c = 0 \;\Rightarrow\; x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`,
      summary: "Make one side 0 first. Here $a$ cannot be 0. Work out the discriminant, $\\Delta = b^2 - 4ac$, with parentheses around negative numbers. Then work out both answers, one with + and one with $-$. If $\\Delta$ is negative, there is no real solution."
    },
    steps: [
      { title: "Make one side 0", body: "Move every term to one side. Then read $a$, $b$ and $c$, each with its sign." },
      { title: "Work out the discriminant", body: "Find $\\Delta = (b)^2 - 4(a)(c)$. If $a$ and $c$ have opposite signs, then $-4ac$ is positive, so you add." },
      { title: "Put the numbers into the formula and simplify", body: "Work out $\\frac{-b \\pm \\sqrt{\\Delta }}{2a}$. Divide both $-b$ and $\\sqrt{\\Delta }$ by $2a$. Leave an exact answer, unless the problem is about a real measurement. Then round to the nearest hundredth." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Exact Roots vs. Applied Decimal Roots",
      left: { title: "Pure Algebra (Exact)", latex: r`x = \frac{5 \pm \sqrt{49}}{4} \Rightarrow 3,\; -\frac{1}{2}`, summary: "Leave fractions and simplified radicals as they are. No calculator is needed." },
      right: { title: "Physics Context (Decimal)", latex: r`t = \frac{36 + \sqrt{2064}}{32} \approx 2.54 \text{ s}`, summary: "Here $t$ is a time after the start, so keep the positive answer. Then round." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Rearrange to Zero & Solve",
        prompt: "Solve $2x^2 - 5x = 3$ using the Quadratic Formula.",
        steps: [
          { latex: r`\begin{gathered}2x^2 - 5x - 3 = 0 \\ \Rightarrow a = 2,\; b = -5,\; c = -3\end{gathered}`, annotation: "Move $3$ to the left side first." },
          { latex: r`\begin{gathered}\Delta = (-5)^2 - 4(2)(-3) \\ = 25 + 24 = 49\end{gathered}`, annotation: "Watch $(-5)^2 = +25$ and $-4(2)(-3) = +24$." },
          { latex: r`x = \frac{5 \pm 7}{4} \Rightarrow x = 3,\; -\frac{1}{2}`, annotation: "Simplify both branches." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Applied Projectile Landing Time",
        prompt: "Find when $h(t) = -16t^2 + 32t + 10$ hits the ground ($h = 0$), to the nearest hundredth.",
        steps: [
          { latex: r`\begin{gathered}\Delta = 32^2 - 4(-16)(10) \\ = 1024 + 640 = 1664\end{gathered}`, annotation: "Compute discriminant." },
          { latex: r`\begin{gathered}t = \frac{-32 - \sqrt{1664}}{-32} \\ = \frac{32 + \sqrt{1664}}{32} \approx 2.27 \text{ s}\end{gathered}`, annotation: "Keep the positive time root." }
        ]
      }
    ],
    traps: [
      {
        title: "Dividing only $-b$ by $2a$",
        text: "The fraction bar goes under the whole top, so $2a$ divides both $-b$ and $\\sqrt{\\Delta }$. In $\\frac{4 \\pm \\sqrt{12}}{2}$, first simplify $\\sqrt{12}$ to $2\\sqrt{3}$. Then divide both parts by 2: $2 \\pm \\sqrt{3}$. You can cancel a common factor only if it divides all three numbers: here the 4, the 2 in $2\\sqrt{3}$, and the 2 on the bottom.",
        wrongLatex: r`\frac{4 \pm \sqrt{12}}{2} = 2 \pm \sqrt{12}`,
        rightLatex: r`\frac{4 \pm 2\sqrt{3}}{2} = 2 \pm \sqrt{3}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve with the Quadratic Formula. Find the first line that contains a mistake.",
      promptLatex: r`x^2 - 4x - 5 = 0`,
      lines: [
        { latex: r`a = 1,\quad b = -4,\quad c = -5` },
        { latex: r`b^2 - 4ac = -4^2 - 4(1)(-5)` },
        { latex: r`= -16 + 20 = 4` },
        { latex: r`x = \frac{4 \pm 2}{2} = 3,\; 1` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$b$ needs parentheses: $(-4)^2$ is $16$, not $-16$.", correct: true },
        { label: "$c$ should be $5$, because $4ac$ cannot be negative.", correct: false },
        { label: "$b^2$ should be $4 \\cdot 2 = 8$, because $b$ is doubled.", correct: false }
      ],
      counterexample: "$x = 5$ is a solution, because $25 - 20 - 5 = 0$. The work gives only $3$ and $1$.",
      fixedLatex: r`\begin{gathered}(-4)^2 - 4(1)(-5) = 36 \\ x = 5,\; -1\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: true,
    refresherId: "REF.SQUARES"
  },

  "U7.S4": {
    id: "U7.S4",
    unit: "U7",
    title: "The Discriminant & Number of Real Solutions",
    estimatedMinutes: 11,
    prereqs: ["U7.S3"],
    whyItMatters:
      "You can find how many times a parabola crosses the $x$-axis without solving the quadratic. The **discriminant**, $\\Delta = b^2 - 4ac$, tells you the number of real solutions in one calculation. It also answers questions about tangency, and it appears often on the SAT and ACT.",
    intuition:
      "The Quadratic Formula contains $\\pm\\sqrt{b^2 - 4ac}$. The number of real solutions depends on the sign of the expression under the square root, $\\Delta = b^2 - 4ac$.\n\nIf $\\Delta > 0$, then $\\pm\\sqrt{\\Delta}$ gives two distinct real roots. The parabola crosses the $x$-axis twice.\n\nIf $\\Delta = 0$, then $\\pm\\sqrt{0} = 0$, so both branches give the same root. There is one repeated root, and the vertex sits on the $x$-axis. The parabola is **tangent** to the axis: it touches without crossing.\n\nIf $\\Delta < 0$, the square root of a negative number is not real, so there are no real solutions. The parabola is completely above or below the $x$-axis.",
    keyRule: {
      label: "Discriminant Classification",
      latex: r`\Delta = b^2 - 4ac: \quad \Delta > 0 \Rightarrow 2 \text{ real}; \quad \Delta = 0 \Rightarrow 1 \text{ real (tangent)}; \quad \Delta < 0 \Rightarrow 0 \text{ real}`,
      summary: "Set the quadratic to $0$, compute $\\Delta = (b)^2 - 4(a)(c)$ with parentheses, and read the sign."
    },
    steps: [
      { title: "Set the equation equal to 0", body: "Confirm $ax^2 + bx + c = 0$ before reading $a, b, c$." },
      { title: "Evaluate b^2 - 4ac with parentheses", body: "Square $b$ positively and check the product $-4ac$ carefully when $a$ or $c$ is negative." },
      { title: "Match the sign of Delta to the graph", body: "Positive $\\to$ 2 crossings; zero $\\to$ 1 tangent touch; negative $\\to$ 0 crossings." }
    ],
    microLabId: "U7.M2",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Tangent Parabola (Delta = 0)",
        prompt: "Classify the real solutions of $4x^2 - 12x + 9 = 0$.",
        steps: [
          { latex: r`\Delta = (-12)^2 - 4(4)(9) = 144 - 144 = 0`, annotation: "Zero discriminant." },
          { latex: r`1 \text{ repeated real solution}`, annotation: "The parabola touches the $x$-axis at a single tangent vertex." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Opposite Signs on a and c",
        prompt: "Classify the real solutions of $-2x^2 + 3x + 5 = 0$.",
        steps: [
          { latex: r`\Delta = 3^2 - 4(-2)(5)`, annotation: "Put $a = -2$, $b = 3$ and $c = 5$ into $b^2 - 4ac$." },
          { latex: r`\Delta = 9 + 40 = 49 > 0`, annotation: "The discriminant is positive, so there are 2 real roots. Whenever $a$ and $c$ have opposite signs, $-4ac > 0$, so this always happens." }
        ]
      }
    ],
    traps: [
      {
        title: "Treating Delta = 0 as zero real solutions",
        text: "When $\\Delta = 0$, the Quadratic Formula gives $x = \\frac{-b \\pm 0}{2a} = -\\frac{b}{2a}$. That is one real solution, not zero.",
        wrongLatex: r`\Delta = 0 \Rightarrow 0 \text{ real solutions}`,
        rightLatex: r`\Delta = 0 \Rightarrow 1 \text{ repeated real solution}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "How many real solutions does the equation have? Find the first line that contains a mistake.",
      promptLatex: r`x^2 - 6x + 9 = 0`,
      lines: [
        { latex: r`\Delta = (-6)^2 - 4(1)(9)` },
        { latex: r`\Delta = 36 - 36 = 0` },
        { text: "There are $0$ real solutions." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$\\Delta = 0$ means one repeated real solution. A negative $\\Delta$ means none.", correct: true },
        { label: "$\\Delta = 0$ means two different real solutions, one for each sign in $\\pm$.", correct: false },
        { label: "$\\Delta = 0$ means infinitely many real solutions, because $0 = 0$ is always true.", correct: false }
      ],
      counterexample: "Check $x = 3$: $3^2 - 6(3) + 9 = 0$. So there is a real solution.",
      fixedLatex: r`\begin{gathered}\Delta = 0 \\ x = 3 \\ \text{(one repeated solution)}\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U7.S4"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U7.S5": {
    id: "U7.S5",
    unit: "U7",
    title: "Choosing the Smartest Quadratic Strategy",
    estimatedMinutes: 9,
    prereqs: ["U7.S1", "U7.S2", "U7.S3", "U7.S4"],
    whyItMatters:
      "You now have four ways to solve a quadratic equation: the Square-Root Property, Factoring, Completing the Square and the Quadratic Formula. Look at the structure of the equation before you choose one. A good choice means less arithmetic and fewer mistakes.",
    intuition:
      "Ask these questions in order.\n\n1. Is there no separate $x$-term, as in $3(x - 4)^2 = 27$? Use the Square-Root Property.\n\n2. Can you see the integer factors, as in $x^2 - 5x - 14 = 0$? Use Factoring and the Zero-Product Property.\n\n3. Is $a = 1$ and $b$ even, and does the quadratic not factor with integers, as in $x^2 + 6x = 5$? Completing the Square is short here.\n\n4. For everything else ($a > 1$, odd $b$ or decimals), use the Quadratic Formula. It works on every quadratic.",
    keyRule: {
      label: "4-Step Quadratic Triage Ladder",
      latex: r`\text{1. Lone square} \to \pm\sqrt{} \;\mid\; \text{2. Clean factors} \to \text{ZPP} \;\mid\; \text{3. } a=1,\text{ even }b \to \text{CTS} \;\mid\; \text{4. Else} \to \text{QF}`,
      summary: "Match the method to the structure of the quadratic. You do not need the Quadratic Formula on every problem. In the rule, ZPP is the zero-product property, CTS is completing the square and QF is the Quadratic Formula."
    },
    steps: [
      { title: "Look for an isolated square first", body: "Solve equations like $a(x - h)^2 + k = c$ by isolating the square and using $\\pm\\sqrt{}$." },
      { title: "Test integer factoring second", body: "Especially when $a = 1$ and $c$ has obvious factor pairs." },
      { title: "Use Completing the Square or Quadratic Formula when non-factorable", body: "Pick Completing the Square for $a = 1$ with even $b$; pick Quadratic Formula for general $a, b, c$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Square-Root vs. Quadratic Formula",
      left: { title: "Pick Square-Root Property", latex: r`2(x - 5)^2 = 18 \Rightarrow x = 5 \pm 3`, summary: "Takes 2 lines. Do not expand." },
      right: { title: "Pick Quadratic Formula", latex: r`3x^2 - 5x - 4 = 0`, summary: "$a=3$, odd $b$, non-square $\\Delta = 73$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Don't Expand a Ready Square",
        prompt: "Pick the smartest method for $(x + 3)^2 = 20$.",
        steps: [
          { latex: r`\text{Square-Root Property}`, annotation: "The left side is already a perfect square. Expanding $(x+3)^2$ creates extra work." },
          { latex: r`x + 3 = \pm\sqrt{20} = \pm 2\sqrt{5}`, annotation: "Take the square root of both sides and keep both signs." },
          { latex: r`x = -3 \pm 2\sqrt{5}`, annotation: "Subtract $3$ from both sides." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Completing the Square",
        prompt: "Pick the smartest method for $x^2 - 8x = 3$.",
        steps: [
          { latex: r`\text{Completing the Square}`, annotation: "$a = 1$ and $b = -8$ is even, so $(b/2)^2 = 16$ is a whole number." },
          { latex: r`x^2 - 8x + 16 = 19 \Rightarrow (x - 4)^2 = 19`, annotation: "Add $16$ to both sides, then write the left side as a square." },
          { latex: r`x = 4 \pm \sqrt{19}`, annotation: "Take the square root of both sides, then add $4$." }
        ]
      }
    ],
    traps: [
      {
        title: "Expanding a ready-made vertex square into standard form to use the Quadratic Formula",
        text: "Expanding $3(x - 4)^2 - 27 = 0$ into $3x^2 - 24x + 21 = 0$ triples the arithmetic and increases sign-error risk.",
        wrongLatex: r`3x^2 - 24x + 21 = 0 \to \text{Quadratic Formula}`,
        rightLatex: r`(x - 4)^2 = 9 \Rightarrow x = 4 \pm 3 = 7,\; 1`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A student is choosing a method to solve this equation. Find the first line that contains a mistake.",
      promptLatex: r`4(x - 1)^2 = 36`,
      lines: [
        { latex: r`(x - 1)^2 = 9` },
        { text: "Taking square roots works only when one side is $0$." },
        { text: "So expand and move the $9$: $x^2 - 2x - 8 = 0$." },
        { text: "Then use the Quadratic Formula." }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Only the Zero-Product Property needs $0$. This is ready for square roots.", correct: true },
        { label: "Taking square roots works only when both sides are negative numbers.", correct: false },
        { label: "Square roots never work here, because $x - 1$ has two terms, not one.", correct: false }
      ],
      counterexample: "$x - 1 = 3$ or $x - 1 = -3$, so $x = 4$ or $x = -2$. Check: $4(4 - 1)^2 = 36$ and $4(-2 - 1)^2 = 36$.",
      fixedLatex: r`\begin{gathered}(x - 1)^2 = 9 \\ x - 1 = \pm 3 \\ x = 4,\; -2\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: null
  },

  "U7.S6": {
    id: "U7.S6",
    unit: "U7",
    title: "Linear–Quadratic Systems",
    estimatedMinutes: 12,
    prereqs: ["U2.S2", "U7.S1"],
    whyItMatters:
      "A straight line can cross a parabola at two points, touch it at one tangent point, or miss it completely. To solve these linear-quadratic systems, you will combine substitution from Unit 2 with the quadratic methods and the discriminant from Unit 7.",
    intuition:
      "Both equations describe $y$ in terms of $x$, so set the parabola equal to the line: $ax^2 + bx + c = mx + k$. Move the linear terms across so that one side equals $0$. The system is now one quadratic equation.\n\nThe number of real solutions tells you what the graph looks like.\n\n2 roots: the line crosses the parabola at 2 points.\n\n1 repeated root ($\\Delta = 0$): the line is tangent and touches at 1 point.\n\n0 real roots ($\\Delta < 0$): the line misses the parabola (`NO_SOLUTION`).",
    keyRule: {
      label: "Equate, Set to Zero, Solve, Back-Substitute",
      latex: r`ax^2 + bx + c = mx + k \;\Rightarrow\; ax^2 + (b - m)x + (c - k) = 0`,
      summary: "Substitute the linear rule into the quadratic, move all terms to one side ($= 0$), solve for $x$, and plug into the linear equation for $y$."
    },
    steps: [
      { title: "Substitute to eliminate y", body: "Set the quadratic expression equal to the linear expression." },
      { title: "Collect everything on one side = 0", body: "Combine the $x$-terms and the constants to form a single quadratic equal to $0$." },
      { title: "Solve for x (watch 2, 1, or 0 roots)", body: "Factor or use the discriminant/Quadratic Formula to find all real $x$-coordinates." },
      { title: "Use the linear equation to get y", body: "Plug each $x$-value into the simpler linear equation if full ordered pairs $(x, y)$ are requested." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Three Line–Parabola Outcomes",
      left: { title: "2 Crossings / 1 Tangent", latex: r`\Delta > 0 \text{ (2 pts)} \quad \text{or} \quad \Delta = 0 \text{ (1 pt)}`, summary: "Line slices or kisses the parabola." },
      right: { title: "Complete Miss", latex: r`x^2 + 4 = 1 \Rightarrow x^2 = -3 \Rightarrow \emptyset`, summary: "No real solution (`NO_SOLUTION`)." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Two Intersections",
        prompt: "Find the $x$-coordinates where $y = x^2 - 2x - 3$ and $y = x + 1$ intersect.",
        steps: [
          { latex: r`x^2 - 2x - 3 = x + 1 \Rightarrow x^2 - 3x - 4 = 0`, annotation: "Equate and set to $0$." },
          { latex: r`(x - 4)(x + 1) = 0 \Rightarrow x = -1,\; 4`, annotation: "Factor and solve." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Single Tangent Point",
        prompt: "Find the tangent point of $y = x^2 + 2x + 5$ and $y = 4x + 4$.",
        steps: [
          { latex: r`x^2 - 2x + 1 = 0 \Rightarrow (x - 1)^2 = 0 \Rightarrow x = 1`, annotation: "Repeated root signals tangency." },
          { latex: r`y = 4(1) + 4 = 8 \Rightarrow (1, 8)`, annotation: "Substitute into the linear equation." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting to subtract both mx and k when moving the line across",
        text: "Moving $y = 2x + 3$ to the left side subtracts both $2x$ and $3$.",
        wrongLatex: r`x^2 + 5x + 1 = 2x + 3 \Rightarrow x^2 + 3x + 4 = 0`,
        rightLatex: r`x^2 + 5x + 1 = 2x + 3 \Rightarrow x^2 + 3x - 2 = 0`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the $x$-values where $y = x^2 + x - 2$ meets $y = 3x + 1$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`x^2 + x - 2 = 3x + 1` },
        { latex: r`x^2 - 2x - 1 = 0` },
        { latex: r`x = \frac{2 \pm \sqrt{8}}{2}` },
        { latex: r`x = 1 \pm \sqrt{2}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$-2 - 1$ is $-3$, so the constant should be $-3$.", correct: true },
        { label: "$x - 3x$ is $4x$, so the middle term should be $4x$.", correct: false },
        { label: "$-2 + 1$ is $1$, so the constant should be positive.", correct: false }
      ],
      counterexample: "Check $x = 3$: $3^2 + 3 - 2 = 10$ and $3(3) + 1 = 10$. The graphs meet there, but the work misses it.",
      fixedLatex: r`\begin{gathered}x^2 - 2x - 3 = 0 \\ (x - 3)(x + 1) = 0 \\ x = 3,\; -1\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U7.S6"]!,
    hasWordScaffold: false,
    refresherId: null
  }
};
