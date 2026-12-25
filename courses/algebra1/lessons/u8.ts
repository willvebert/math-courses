/** Algebra 1 Unit 8 canonical v2 lessons (U8.S1–U8.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U8_LESSONS: Record<string, Lesson> = {
  "U8.S1": {
    id: "U8.S1",
    unit: "U8",
    title: "Simplifying Square Roots & Variable Radicals",
    estimatedMinutes: 12,
    prereqs: ["U4.S1"],
    whyItMatters:
      "Simplified radicals appear in the Quadratic Formula, the Distance Formula, the Pythagorean theorem and right-triangle trigonometry. When you take out the largest perfect square, including even powers of variables, your answer stays exact. It is also easier to compare than a rounded decimal.",
    intuition:
      "The product property says $\\sqrt{ab} = \\sqrt{a}\\cdot\\sqrt{b}$ for $a, b \\ge 0$. So a perfect square factor inside a radical can move outside as its square root.\n\nUse the largest perfect square. If you split $\\sqrt{72}$ as $\\sqrt{4 \\cdot 18} = 2\\sqrt{18}$, you are not done, because $18$ still contains the square $9$. The largest square gives $\\sqrt{36 \\cdot 2} = 6\\sqrt{2}$ in one step.\n\nFor variables ($x \\ge 0$), every pair of $x$'s moves outside as one $x$: $\\sqrt{x^5} = \\sqrt{x^4 \\cdot x} = x^2\\sqrt{x}$. Divide the even part of the exponent by 2. If the exponent was odd, one $x$ stays inside.",
    keyRule: {
      label: "Largest Perfect Square + Variable Power Split",
      latex: r`\sqrt{a^2 b} = a\sqrt{b}, \qquad \sqrt{x^{2k}} = x^k, \qquad \sqrt{x^{2k+1}} = x^k\sqrt{x} \quad (a, x \ge 0)`,
      summary: "Extract the largest perfect square numeric factor and the largest even variable power so no square remains inside."
    },
    steps: [
      { title: "Test perfect squares from largest down", body: "Check $100, 81, 64, 49, 36, 25, 16, 9, 4$ to catch double-square traps like $72 = 36 \\cdot 2$." },
      { title: "Split odd variable exponents into even + 1", body: "Rewrite $x^5$ as $x^4 \\cdot x$, then halve the even exponent to pull $x^2$ outside." },
      { title: "Verify the leftover radicand", body: "Confirm no square ($4, 9, 16, 25, x^2$) still divides what remains under $\\sqrt{\\phantom{x}}$." }
    ],
    microLabId: "U8.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Double-Square Trap",
        prompt: "Simplify $\\sqrt{72}$ completely.",
        steps: [
          { latex: r`\sqrt{72} = \sqrt{36 \cdot 2}`, annotation: "Use $36$ (largest square), not $4$ or $9$." },
          { latex: r`6\sqrt{2}`, annotation: "$2$ has no square factors, so it is completely simplified." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Variable Radical With Odd Exponent",
        prompt: "Simplify $\\sqrt{48x^5}$ completely ($x \\ge 0$).",
        steps: [
          { latex: r`\sqrt{16 \cdot 3 \cdot x^4 \cdot x}`, annotation: "Separate perfect squares $16$ and $x^4$ from leftovers $3$ and $x$." },
          { latex: r`4x^2\sqrt{3x}`, annotation: "Take $\\sqrt{16x^4} = 4x^2$ outside." }
        ]
      }
    ],
    traps: [
      {
        title: "Stopping before all perfect squares are extracted",
        text: "Always check the number left inside, the **radicand**. If $4, 9, 16$ or $x^2$ still divides it, keep simplifying.",
        wrongLatex: r`\sqrt{72} = 2\sqrt{18}`,
        rightLatex: r`\sqrt{72} = 6\sqrt{2}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Simplify completely. Assume $x \\ge 0$. Find the first line that contains a mistake.",
      promptLatex: r`\sqrt{48x^5}`,
      lines: [
        { latex: r`\sqrt{4x^2 \cdot 12x^3}` },
        { latex: r`= 2x\sqrt{12x^3}` },
        { text: "This is completely simplified." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$12$ and $x^3$ still have square factors: $4$ and $x^2$.", correct: true },
        { label: "$2x$ should be multiplied by $12x^3$ to finish simplifying.", correct: false },
        { label: "$12x^3$ should be divided by $2$, because this is a square root.", correct: false }
      ],
      counterexample: "$12 = 4 \\cdot 3$ and $x^3 = x^2 \\cdot x$, so another $2x$ comes out.",
      fixedLatex: r`2x \cdot 2x\sqrt{3x} = 4x^2\sqrt{3x}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U8.S2": {
    id: "U8.S2",
    unit: "U8",
    title: "Adding & Subtracting Radical Expressions",
    estimatedMinutes: 11,
    prereqs: ["U8.S1"],
    whyItMatters:
      "Radicals that look different can turn out to match once you simplify them. For example, $\\sqrt{50}$ and $\\sqrt{18}$ are both multiples of $\\sqrt{2}$. Simplify first, then combine. You will use this for exact answers to perimeter, distance and quadratic problems.",
    intuition:
      "Treat square roots with the same **radicand** (the number inside) like matching variable terms. $5\\sqrt{2} + 3\\sqrt{2} = 8\\sqrt{2}$, just as $5x + 3x = 8x$. But $5\\sqrt{3} + 2\\sqrt{2}$ cannot combine, just as $5x + 2y$ cannot.\n\nNever add the numbers inside two separate square roots. Check with perfect squares: $\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7$, but $\\sqrt{25} = 5$.\n\nWork in this order. Simplify every radical completely. Multiply any outside coefficients. Then combine only the terms with the same radicand.",
    keyRule: {
      label: "Simplify First, Combine Only Like Radicands",
      latex: r`a\sqrt{d} \pm b\sqrt{d} = (a \pm b)\sqrt{d}, \qquad \sqrt{a} + \sqrt{b} \neq \sqrt{a + b}`,
      summary: "Simplify every radical completely first, then add/subtract outside coefficients only on matching radicands."
    },
    steps: [
      { title: "Simplify each square root individually", body: "Pull out the largest perfect square from every term." },
      { title: "Multiply any outside coefficients", body: "For example, $3\\sqrt{18} = 3(3\\sqrt{2}) = 9\\sqrt{2}$." },
      { title: "Combine only matching radicands", body: "Add/subtract the outside numbers and leave unlike radicands separate." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Like vs. Unlike Radicals",
      left: { title: "Disguised Like Radicals", latex: r`\sqrt{50} + \sqrt{18} = 5\sqrt{2} + 3\sqrt{2} = 8\sqrt{2}`, summary: "Both reduce to multiples of $\\sqrt{2}$, so they combine." },
      right: { title: "Unlike Radicals (Stop)", latex: r`5\sqrt{3} + 2\sqrt{2}`, summary: "Different radicands cannot be merged." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Three Disguised Like Radicals",
        prompt: "Simplify $\\sqrt{50} + 3\\sqrt{18} - \\sqrt{8}$.",
        steps: [
          { latex: r`5\sqrt{2} + 3(3\sqrt{2}) - 2\sqrt{2}`, annotation: "Simplify each square root first." },
          { latex: r`(5 + 9 - 2)\sqrt{2} = 12\sqrt{2}`, annotation: "Combine coefficients of $\\sqrt{2}$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Mixed Radicands",
        prompt: "Simplify $\\sqrt{27} + \\sqrt{8} + \\sqrt{12}$.",
        steps: [
          { latex: r`3\sqrt{3} + 2\sqrt{2} + 2\sqrt{3}`, annotation: "Pull out squares from all three terms." },
          { latex: r`5\sqrt{3} + 2\sqrt{2}`, annotation: "Combine only the $\\sqrt{3}$ terms; keep $+2\\sqrt{2}$ separate." }
        ]
      }
    ],
    traps: [
      {
        title: "Adding radicands directly inside the square root",
        text: "You can multiply inside radicals ($\\sqrt{a}\\sqrt{b} = \\sqrt{ab}$), but you can never add inside them.",
        wrongLatex: r`\sqrt{8} + \sqrt{18} = \sqrt{26}`,
        rightLatex: r`\sqrt{8} + \sqrt{18} = 2\sqrt{2} + 3\sqrt{2} = 5\sqrt{2}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Simplify. Find the first line that contains a mistake.",
      promptLatex: r`\sqrt{12} + \sqrt{27}`,
      lines: [
        { latex: r`\sqrt{12} + \sqrt{27} = \sqrt{12 + 27}` },
        { latex: r`= \sqrt{39}` },
        { text: "$39$ has no square factors, so this is the answer." }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "The two roots cannot be added under one radical. Simplify each one first.", correct: true },
        { label: "The two roots should be multiplied, because both have a radical sign in front.", correct: false },
        { label: "The numbers should be subtracted under the radical, which gives $\\sqrt{15}$.", correct: false }
      ],
      counterexample: "$\\sqrt{12} + \\sqrt{27}$ is about $3.46 + 5.20 = 8.66$, but $\\sqrt{39}$ is about $6.24$.",
      fixedLatex: r`2\sqrt{3} + 3\sqrt{3} = 5\sqrt{3}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U8.S3": {
    id: "U8.S3",
    unit: "U8",
    title: "Multiplying Radicals & Rationalizing Denominators",
    estimatedMinutes: 12,
    prereqs: ["U5.S2", "U8.S2"],
    whyItMatters:
      "You already know how to multiply expressions such as $(x + 3)(x - 3)$. Expressions with square roots multiply in the same way, so the patterns from Unit 5 work here too.\n\nYou will also learn to rewrite a fraction so that it has no square root on the bottom. This is the standard way to write an exact answer in Geometry, Algebra 2 and trigonometry, and on many tests.",
    intuition:
      "Multiply $2\\sqrt{3}$ by $5\\sqrt{2}$. Multiply the numbers outside the roots, then multiply the numbers inside:$$(2\\sqrt{3})(5\\sqrt{2}) = (2 \\cdot 5)\\sqrt{3 \\cdot 2} = 10\\sqrt{6}$$\n\nA square root expression is also called a **radical**. The number inside is the **radicand**. The rule in letters, when $b$ and $d$ are not negative, is:$$(a\\sqrt{b})(c\\sqrt{d}) = ac\\sqrt{bd}$$\n\nOne case comes up often. A square root times itself gives the number inside:$$\\sqrt{5} \\cdot \\sqrt{5} = 5,\\ \\text{ or }(\\sqrt{d})^2 = d$$\n\nA **monomial** has one term, such as $2\\sqrt{3}$. A **binomial** has two terms, such as $3 + \\sqrt{2}$. To multiply two binomials, use FOIL (first, outer, inner, last), as in Lesson 5.2:$$\\begin{gathered}(3 + \\sqrt{2})(3 - \\sqrt{2}) \\\\ = 9 - 3\\sqrt{2} + 3\\sqrt{2} - 2 \\\\ = 7\\end{gathered}$$\n\nThe two middle terms add to 0, so no radical is left. Two expressions like these, which differ only in the middle sign, are called **conjugates**. For any conjugates of this kind:$$(a + \\sqrt{b})(a - \\sqrt{b}) = a^2 - b$$\n\nNow take $\\frac{6}{\\sqrt{3}}$, which has a monomial on the bottom. To **rationalize** the denominator means to rewrite the fraction with no root on the bottom. Multiply the top and bottom by $\\sqrt{3}$:$$\\frac{6}{\\sqrt{3}} \\cdot \\frac{\\sqrt{3}}{\\sqrt{3}} = \\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}$$\n\nThe value has not changed, because $\\frac{\\sqrt{3}}{\\sqrt{3}}$ equals 1. The root on the bottom is gone, because $\\sqrt{3} \\cdot \\sqrt{3} = 3$.",
    keyRule: {
      label: "Radical Multiplication, Conjugates & Rationalizing",
      latex: r`(a + \sqrt{b})(a - \sqrt{b}) = a^2 - b, \qquad \frac{k}{\sqrt{d}} = \frac{k\sqrt{d}}{d}`,
      summary: "Multiply outside numbers together and inside numbers together. Replace $(\\sqrt{d})^2$ with $d$. To clear $\\sqrt{d}$ from the bottom of a fraction, multiply by $\\frac{\\sqrt{d}}{\\sqrt{d}}$. In the formulas, $b$ is not negative and $d$ is positive."
    },
    steps: [
      { title: "Multiply outside and inside numbers separately", body: "If each factor has two terms, use FOIL." },
      { title: "Replace each $(\\sqrt{d})^2$ with $d$", body: "Then simplify any radical whose radicand has a perfect-square factor. For example, $\\sqrt{12} = \\sqrt{4 \\cdot 3} = 2\\sqrt{3}$." },
      { title: "Rationalize the denominator", body: "Multiply top and bottom by $\\sqrt{d}$. Then reduce the numbers outside the radical." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Monomial Rationalization vs. Conjugate Product",
      left: { title: "Rationalize Monomial", latex: r`\frac{10}{\sqrt{5}} \cdot \frac{\sqrt{5}}{\sqrt{5}} = \frac{10\sqrt{5}}{5} = 2\sqrt{5}`, summary: "Multiplying by $\\frac{\\sqrt{5}}{\\sqrt{5}}$ clears the root from the bottom. Then $\\frac{10}{5} = 2$." },
      right: { title: "Conjugate Pair", latex: r`(4 + \sqrt{3})(4 - \sqrt{3}) = 16 - 3 = 13`, summary: "The middle terms, $-4\\sqrt{3}$ and $4\\sqrt{3}$, add to 0." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Monomial Rationalization",
        prompt: "Rationalize and simplify $\\frac{12}{\\sqrt{6}}$.",
        steps: [
          { latex: r`\frac{12}{\sqrt{6}} \cdot \frac{\sqrt{6}}{\sqrt{6}} = \frac{12\sqrt{6}}{6}`, annotation: "Multiply top and bottom by $\\sqrt{6}$." },
          { latex: r`2\sqrt{6}`, annotation: "Reduce outside integers $\\frac{12}{6} = 2$ (never divide inside $\\sqrt{6}$)." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Binomial Radical Product",
        prompt: "Multiply $(2 + \\sqrt{3})(5 - \\sqrt{3})$.",
        steps: [
          { latex: r`10 - 2\sqrt{3} + 5\sqrt{3} - 3`, annotation: "FOIL and simplify $(\\sqrt{3})^2 = 3$." },
          { latex: r`7 + 3\sqrt{3}`, annotation: "Combine integers ($10 - 3$) and like radicals ($-2\\sqrt{3} + 5\\sqrt{3}$)." }
        ]
      }
    ],
    traps: [
      {
        title: "Canceling an outside number with a number inside a radical",
        text: "In $\\frac{12\\sqrt{6}}{6}$, divide the outside 12 by 6 to get $2\\sqrt{6}$. The 6 inside the root stays, because $\\sqrt{6}$ is about 2.45, not 6. Check: $\\frac{12(2.45)}{6}$ is about 4.9, and $2\\sqrt{6}$ is about 4.9. The wrong answer is 12.",
        wrongLatex: r`\frac{12\sqrt{6}}{6} = 12\sqrt{1} = 12`,
        rightLatex: r`\frac{12\sqrt{6}}{6} = 2\sqrt{6}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Rationalize the denominator. Find the first line that contains a mistake.",
      promptLatex: r`\frac{6}{\sqrt{3}}`,
      lines: [
        { latex: r`\frac{6}{\sqrt{3}} \cdot \frac{\sqrt{3}}{\sqrt{3}} = \frac{6\sqrt{3}}{3}` },
        { latex: r`= 6\sqrt{1}` },
        { latex: r`= 6` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "The bottom $3$ is outside the root, so it divides the $6$.", correct: true },
        { label: "The bottom $3$ should also be under a root before dividing.", correct: false },
        { label: "The bottom $3$ divides both numbers, so this is $2\\sqrt{1}$.", correct: false }
      ],
      counterexample: "$\\frac{6}{\\sqrt{3}}$ is about $3.46$, not $6$. $2\\sqrt{3}$ is also about $3.46$.",
      fixedLatex: r`\frac{6\sqrt{3}}{3} = 2\sqrt{3}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U8.S4": {
    id: "U8.S4",
    unit: "U8",
    title: "Solving Radical Equations & Extraneous Solutions",
    estimatedMinutes: 13,
    prereqs: ["U7.S1", "U8.S3"],
    whyItMatters:
      "Squaring both sides of an equation cannot always be undone. It can create answers that do not work in the original equation, called **extraneous solutions**. You must check every candidate in the original equation. The SAT and ACT both test this often.",
    intuition:
      "The symbol $\\sqrt{\\phantom{x}}$ always means the **principal root**, which is never negative. So $\\sqrt{9} = 3$, never $-3$.\n\nThat means $\\sqrt{x + 2} = -3$ is false for every $x$. But if you square both sides, the minus sign disappears: $x + 2 = 9$, so $x = 7$. That answer is extraneous.\n\nThe same thing happens with $\\sqrt{ax + b} = x - c$. Squaring creates a quadratic that can have two roots. Often one of them makes $x - c < 0$, so it fails in the original equation.\n\nAlways isolate the radical first, square both sides, and put every candidate back into the original equation.",
    keyRule: {
      label: "Isolate -> Square -> Mandatory Check",
      latex: r`\sqrt{u} = v \;\Rightarrow\; u = v^2 \quad \text{and must verify } v \ge 0 \text{ in original equation}`,
      summary: "Isolate the radical before squaring. Expand binomials fully. Reject any candidate that fails the original equation."
    },
    steps: [
      { title: "Isolate the square root first", body: "Move outside constants to the other side. If $\\sqrt{\\dots} = \\text{negative}$, stop (`NO_SOLUTION`)." },
      { title: "Square both sides", body: "Expand binomials fully: $(x - 3)^2 = x^2 - 6x + 9$, not $x^2 + 9$." },
      { title: "Solve the linear or quadratic equation", body: "Find all candidate values of $x$." },
      { title: "Check in the original equation (required)", body: "Reject any extraneous root; if all candidates fail, report `NO_SOLUTION`." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Valid Root vs. Extraneous Root",
      left: { title: "Passes Check (Keep)", latex: r`x = 6 \text{ in } \sqrt{3x - 2} = x - 2 \Rightarrow \sqrt{16} = 4 \;\checkmark`, summary: "Both sides equal $+4$." },
      right: { title: "Fails Check (Reject)", latex: r`x = 1 \text{ in } \sqrt{3x - 2} = x - 2 \Rightarrow \sqrt{1} = 1 \neq -1`, summary: "The right side is negative, so this root is extraneous." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Quadratic With One Extraneous Root",
        prompt: "Solve $\\sqrt{3x - 2} = x - 2$.",
        steps: [
          { latex: r`3x - 2 = (x - 2)^2 = x^2 - 4x + 4`, annotation: "Square both sides (include middle term $-4x$)." },
          { latex: r`x^2 - 7x + 6 = 0 \Rightarrow (x - 6)(x - 1) = 0 \Rightarrow x = 6,\; 1`, annotation: "Solve the quadratic for both candidates." },
          { latex: r`x = 6 \text{ only } (x = 1 \text{ gives } 1 = -1 \text{, extraneous})`, annotation: "Reject $x = 1$ after checking in the original equation." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Negative Isolated RHS (No Solution)",
        prompt: "Solve $\\sqrt{x + 5} + 7 = 4$.",
        steps: [
          { latex: r`\sqrt{x + 5} = -3`, annotation: "Isolate the square root first." },
          { latex: r`\text{No real solution}`, annotation: "Principal square root is never negative." }
        ]
      }
    ],
    traps: [
      {
        title: "Submitting both quadratic roots without checking for extraneous solutions",
        text: "Many of these equations produce an extraneous root. If you skip the check, you will report a wrong answer.",
        wrongLatex: r`x = 1,\; 6`,
        rightLatex: r`x = 6 \text{ (only valid solution)}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Solve. Find the first line that contains a mistake.",
      promptLatex: r`\sqrt{x + 7} = x + 1`,
      lines: [
        { latex: r`x + 7 = x^2 + 2x + 1` },
        { latex: r`0 = x^2 + x - 6` },
        { latex: r`0 = (x + 3)(x - 2)` },
        { text: "The solutions are $x = -3$ and $x = 2$." }
      ],
      errorLineIndex: 3,
      reasons: [
        { label: "$-3$ was not checked. It fails in the original equation.", correct: true },
        { label: "The signs are not reversed. The solutions are $3$ and $-2$.", correct: false },
        { label: "$2$ was not checked. It fails in the original equation.", correct: false }
      ],
      counterexample: "Check $x = -3$: the left side is $\\sqrt{4} = 2$, but the right side is $-3 + 1 = -2$.",
      fixedLatex: r`x = 2`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: null
  },

  "U8.S5": {
    id: "U8.S5",
    unit: "U8",
    title: "Distance, Midpoint & Radical Modeling",
    estimatedMinutes: 12,
    prereqs: ["U8.S1", "U8.S4"],
    whyItMatters:
      "The Distance and Midpoint formulas connect radical algebra directly to the coordinate plane, laying a rock-solid bridge into Geometry and coordinate proofs. Radical physics formulas like free-fall time $t = \\sqrt{h/16}$ also show square roots modeling gravity and speed.",
    intuition:
      "Do not memorize the Distance Formula as random symbols—it is literally the Pythagorean Theorem $a^2 + b^2 = c^2$ drawn on a grid. The horizontal leg is $\\Delta x = x_2 - x_1$, the vertical leg is $\\Delta y = y_2 - y_1$, and the diagonal distance is $d = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2}$. Because you square both differences, distance is ALWAYS positive. Meanwhile, the Midpoint simply AVERAGES the two $x$-values and AVERAGES the two $y$-values—remember: Distance SUBTRACTS coordinates; Midpoint ADDS coordinates and divides by 2.",
    keyRule: {
      label: "Distance & Midpoint Formulas",
      latex: r`d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}, \qquad M = \left(\frac{x_1 + x_2}{2},\; \frac{y_1 + y_2}{2}\right)`,
      summary: "Distance subtracts coordinates (Pythagorean Theorem) and simplifies the radical; Midpoint adds coordinates and halves them."
    },
    steps: [
      { title: "Compute horizontal and vertical legs", body: "Find $\\Delta x = x_2 - x_1$ and $\\Delta y = y_2 - y_1$ (watching double negatives)." },
      { title: "Square, add, and simplify the radical", body: "Evaluate $\\sqrt{(\\Delta x)^2 + (\\Delta y)^2}$ and pull out any perfect square factor." },
      { title: "For midpoint, add and divide by 2", body: "Average $x_1 + x_2$ and $y_1 + y_2$ separately and write as $(x_m, y_m)$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Distance (Subtract) vs. Midpoint (Add)",
      left: { title: "Distance Formula", latex: r`\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`, summary: "Subtracts coordinates to measure leg lengths." },
      right: { title: "Midpoint Formula", latex: r`\left(\frac{x_1 + x_2}{2},\; \frac{y_1 + y_2}{2}\right)`, summary: "Adds coordinates to find the average center." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Exact Simplified Distance",
        prompt: "Find the exact distance between $(-1, 2)$ and $(3, 8)$.",
        steps: [
          { latex: r`\Delta x = 3 - (-1) = 4, \quad \Delta y = 8 - 2 = 6`, annotation: "Find both triangle legs." },
          { latex: r`d = \sqrt{4^2 + 6^2} = \sqrt{16 + 36} = \sqrt{52} = 2\sqrt{13}`, annotation: "Simplify $\\sqrt{52} = \\sqrt{4 \\cdot 13}$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Midpoint & Radical Physics",
        prompt: "Find the midpoint of $(-4, 7)$ and $(2, -3)$.",
        steps: [
          { latex: r`\frac{-4 + 2}{2} = -1`, annotation: "Average the $x$'s." },
          { latex: r`\frac{7 + (-3)}{2} = 2`, annotation: "Average the $y$'s." },
          { latex: r`M = (-1, 2)`, annotation: "Write the $x$ average first, then the $y$ average." }
        ]
      }
    ],
    traps: [
      {
        title: "Subtracting instead of adding inside the Midpoint formula (or vice versa)",
        text: "Midpoint is an AVERAGE (plus sign); Distance measures GAP LENGTH (minus sign).",
        wrongLatex: r`M = \left(\frac{x_2 - x_1}{2},\; \frac{y_2 - y_1}{2}\right)`,
        rightLatex: r`M = \left(\frac{x_1 + x_2}{2},\; \frac{y_1 + y_2}{2}\right)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the distance from $(0, 0)$ to $(3, 4)$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`d = \sqrt{3^2 + 4^2}` },
        { latex: r`d = \sqrt{3^2} + \sqrt{4^2}` },
        { latex: r`d = 3 + 4` },
        { latex: r`d = 7` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "A root cannot be split across addition. Add $9 + 16$ first.", correct: true },
        { label: "The two roots should be multiplied, which gives $3 \\cdot 4 = 12$.", correct: false },
        { label: "The squares should be subtracted, which gives $\\sqrt{16 - 9}$.", correct: false }
      ],
      counterexample: "Going $3$ across and then $4$ up is a path of $7$. The straight distance must be shorter.",
      fixedLatex: r`d = \sqrt{9 + 16} = \sqrt{25} = 5`
    },
    widgets: [],
    visual: PICTURES["U8.S5"]!,
    hasWordScaffold: true,
    refresherId: null
  }
};
