/** Algebra 1 Unit 5 canonical v2 lessons (U5.S1–U5.S7). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U5_LESSONS: Record<string, Lesson> = {
  "U5.S1": {
    id: "U5.S1",
    unit: "U5",
    title: "Adding & Subtracting Polynomials",
    estimatedMinutes: 10,
    prereqs: ["U4.S1"],
    whyItMatters:
      "Polynomials are the building blocks of quadratics, geometry area models, and revenue-minus-cost profit functions. Distributing subtraction cleanly across parentheses and writing terms in descending degree order prevents sign errors across the entire second half of Algebra 1.",
    intuition:
      "Like terms are terms with the exact same variable raised to the exact same exponent ($3x^2$ and $-5x^2$ combine to $-2x^2$, keeping $x^2$ unchanged—just like 3 apples minus 5 apples is $-2$ apples, not $-2$ apples squared!). The only major danger in polynomial arithmetic is subtracting a parenthesized polynomial: that leading minus sign acts like multiplying by $-1$, flipping the sign of EVERY single term inside the second parentheses.",
    keyRule: {
      label: "Distribute Subtraction First, Keep Exponents Fixed",
      latex: r`(ax^2 + bx + c) - (dx^2 - ex - f) = (a - d)x^2 + (b + e)x + (c + f)`,
      summary: "Flip every sign inside a subtracted polynomial, combine matching powers without changing exponents, and sort from highest degree down."
    },
    steps: [
      { title: "Distribute any minus sign in front of parentheses", body: "Flip the sign of EVERY term inside the subtracted polynomial." },
      { title: "Group matching variable powers", body: "Pair $x^3$ with $x^3$, $x^2$ with $x^2$, $x$ with $x$, and constants with constants." },
      { title: "Combine coefficients in standard form", body: "Add coefficients while keeping exponents untouched, ordered from highest degree to constant." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Adding vs. Subtracting Negatives Inside Parentheses",
      left: { title: "Addition", latex: r`(2x^2 + 3x) + (x^2 - 4x) = 3x^2 - x`, summary: "Signs in the second polynomial stay as-is." },
      right: { title: "Subtraction", latex: r`(2x^2 + 3x) - (x^2 - 4x) = x^2 + 7x`, summary: "$-(-4x)$ flips to $+4x$!" }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Subtracting Negative Terms",
        prompt: "Simplify $(4x^2 - 3x + 5) - (2x^2 - 7x - 3)$.",
        steps: [
          { latex: r`4x^2 - 3x + 5 - 2x^2 + 7x + 3`, annotation: "Flip every sign inside the second parentheses." },
          { latex: r`2x^2 + 4x + 8`, annotation: "Combine like terms in descending degree order." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Missing-Degree Term",
        prompt: "Simplify $(3x^3 - 2x + 4) + (x^2 + 5x - 9)$.",
        steps: [
          { latex: r`3x^3 + x^2 + (-2 + 5)x + (4 - 9)`, annotation: "Notice $x^3$ and $x^2$ have no partners." },
          { latex: r`3x^3 + x^2 + 3x - 5`, annotation: "Write in descending standard form." }
        ]
      }
    ],
    traps: [
      {
        title: "Subtracting only the first term of the second polynomial",
        text: "A minus sign in front of parentheses flips ALL terms inside, not just the leading $x^2$ term.",
        wrongLatex: r`(4x^2 - 3x) - (2x^2 - 7x) = 2x^2 - 10x`,
        rightLatex: r`(4x^2 - 3x) - (2x^2 - 7x) = 2x^2 + 4x`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Simplify. Find the first line that contains a mistake.",
      promptLatex: r`(5x^2 + 2x - 1) - (3x^2 - 4x - 6)`,
      lines: [
        { latex: r`5x^2 + 2x - 1 - 3x^2 - 4x - 6` },
        { latex: r`5x^2 - 3x^2 + 2x - 4x - 1 - 6` },
        { latex: r`2x^2 - 2x - 7` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "Only the sign of $3x^2$ changed. The signs of $-4x$ and $-6$ must change too.", correct: true },
        { label: "The minus sign belongs only to the last term, so $3x^2$ should stay positive.", correct: false },
        { label: "The parentheses should be multiplied, because two groups are side by side.", correct: false }
      ],
      counterexample: "At $x = 1$, the original is $6 - (-7) = 13$. Line 3 gives $2 - 2 - 7 = -7$.",
      fixedLatex: r`\begin{gathered}5x^2 + 2x - 1 \\ {} - 3x^2 + 4x + 6 \\ = 2x^2 + 6x + 5\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.DIST_LIKE"
  },

  "U5.S2": {
    id: "U5.S2",
    unit: "U5",
    title: "Multiplying Polynomials & Special Products",
    estimatedMinutes: 12,
    prereqs: ["U5.S1"],
    whyItMatters:
      "Expanding polynomial products—especially squared binomials and conjugate pairs—lays the direct reverse blueprint for factoring quadratics and completing the square. Banishing the 'Freshman's Dream' error $(a+b)^2 = a^2+b^2$ forever pays dividends in every future math course.",
    intuition:
      "Multiplying $(a + b)(c + d)$ is just finding the area of a $2 \\times 2$ rectangle split into four rooms: $ac + ad + bc + bd$. When you square a binomial $(ax + b)^2 = (ax + b)(ax + b)$, the two off-diagonal rooms are IDENTICAL ($abx + abx = 2abx$)—they DO NOT vanish! By contrast, when you multiply a conjugate pair $(ax + b)(ax - b)$, the two off-diagonal rooms are exact OPPOSITES ($-abx + abx = 0$) and cancel, leaving the clean difference of squares $a^2x^2 - b^2$.",
    keyRule: {
      label: "Two Special Product Identities",
      latex: r`(A \pm B)^2 = A^2 \pm 2AB + B^2, \qquad (A + B)(A - B) = A^2 - B^2`,
      summary: "Squared binomials ALWAYS keep the middle term $\\pm 2AB$; only opposite-sign conjugate pairs cancel the middle term."
    },
    steps: [
      { title: "Rewrite squared binomials as two copies", body: "Turn $(ax + b)^2$ into $(ax + b)(ax + b)$ if there is any doubt about the middle term." },
      { title: "Multiply every pair cleanly", body: "Use the $2 \\times 2$ area box or FOIL so every term in the first factor meets every term in the second." },
      { title: "Combine like middle terms", body: "Add the $x$-terms carefully (watching signs) and write in standard form." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Square of a Binomial vs. Conjugate Pair",
      left: { title: "Squared Binomial (3 terms!)", latex: r`(2x - 3)^2 = 4x^2 - 12x + 9`, summary: "Middle term $-12x$ doubles $-6x$." },
      right: { title: "Conjugate Pair (2 terms!)", latex: r`(2x - 3)(2x + 3) = 4x^2 - 9`, summary: "Outer $+6x$ and inner $-6x$ cancel." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Beating Freshman's Dream",
        prompt: "Expand $(3x - 4)^2$.",
        steps: [
          { latex: r`(3x - 4)(3x - 4) = 9x^2 - 12x - 12x + 16`, annotation: "Multiply all four pairs." },
          { latex: r`9x^2 - 24x + 16`, annotation: "Combine $-12x - 12x = -24x$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Difference of Squares",
        prompt: "Expand $(5x + 2)(5x - 2)$.",
        steps: [
          { latex: r`25x^2 - 10x + 10x - 4`, annotation: "Notice $-10x$ and $+10x$ cancel." },
          { latex: r`25x^2 - 4`, annotation: "Leaves $A^2 - B^2$." }
        ]
      }
    ],
    traps: [
      {
        title: "Freshman's Dream: distributing an exponent over addition or subtraction",
        text: "Test $x = 2$: $(2 + 3)^2 = 25$, whereas $2^2 + 3^2 = 13$! Never drop the $2AB$ middle term.",
        wrongLatex: r`(x + 3)^2 = x^2 + 9`,
        rightLatex: r`(x + 3)^2 = x^2 + 6x + 9`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Expand. Find the first line that contains a mistake.",
      promptLatex: r`(2x + 5)^2`,
      lines: [
        { latex: r`(2x + 5)^2 = (2x)^2 + 5^2` },
        { latex: r`= 2^2 x^2 + 25` },
        { latex: r`= 4x^2 + 25` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "A sum cannot be squared term by term. The $20x$ is missing.", correct: true },
        { label: "The $2$ should stay outside, so the first term should be $2(x)^2$.", correct: false },
        { label: "The $5$ should be doubled, not squared, so it should become $10$.", correct: false }
      ],
      counterexample: "At $x = 1$, $(2 + 5)^2 = 49$, but $4 + 25 = 29$.",
      fixedLatex: r`(2x + 5)^2 = 4x^2 + 20x + 25`
    },
    widgets: [],
    visual: PICTURES["U5.S2"]!,
    hasWordScaffold: false,
    refresherId: "REF.DIST_LIKE"
  },

  "U5.S3": {
    id: "U5.S3",
    unit: "U5",
    title: "Factoring Out the GCF & Factoring by Grouping",
    estimatedMinutes: 12,
    prereqs: ["U5.S2"],
    whyItMatters:
      "Taking out the greatest common factor is always the first step in a factoring problem. Factoring by grouping handles polynomials with 4 terms. It is also part of the AC method, which you will use to factor general quadratics in Lesson 5.5.",
    intuition:
      "Factoring out the GCF is the distributive property in reverse. Take out the largest integer that divides every coefficient and the lowest power of $x$ shared by all the terms.\n\nA 4-term polynomial such as $x^3 + 3x^2 - 2x - 6$ has no overall GCF, so split it into two pairs: $x^2(x + 3) - 2(x + 3)$.\n\nWhen the third term is negative, take a negative GCF out of the second pair, so that the binomial left over matches $(x + 3)$ exactly. Then factor out the shared binomial: $(x + 3)(x^2 - 2)$.",
    keyRule: {
      label: "GCF & 4-Term Grouping",
      latex: r`ax^3 + bx^2 - cx - d = x^2(ax + b) - k(ax + b) = (ax + b)(x^2 - k)`,
      summary: "Check numeric and variable GCF first; for 4 terms, group pairs and pull a negative from the second pair when needed to match binomials."
    },
    steps: [
      { title: "Extract both numeric and variable GCF", body: "Find the largest integer dividing all terms and the smallest power of $x$ appearing in every term." },
      { title: "Check leftovers for remaining common factors", body: "Ensure the remaining coefficients share $\\gcd = 1$ and no variable appears in every leftover term." },
      { title: "On 4 terms, factor each pair separately", body: "Pull a negative GCF from the second pair if the third term is negative so both parentheses match." },
      { title: "Factor out the shared binomial", body: "Write $(\\text{shared binomial})(\\text{outer pieces})$ and multiply back mentally to verify." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Partial vs. Complete GCF",
      left: { title: "Incomplete GCF (Needs Format)", latex: r`6x^2 + 15x = 3(2x^2 + 5x)`, summary: "Left $x$ inside both terms." },
      right: { title: "Complete GCF", latex: r`6x^2 + 15x = 3x(2x + 5)`, summary: "Pulled out both $3$ and $x$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Numeric + Variable GCF",
        prompt: "Factor $12x^2 - 18x$ completely.",
        steps: [
          { latex: r`\text{GCF} = 6x`, annotation: "$\\gcd(12, 18) = 6$ and lowest shared power is $x^1$." },
          { latex: r`6x(2x - 3)`, annotation: "Divide each term by $6x$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — 4-Term Grouping With Negative Pull-Out",
        prompt: "Factor $x^3 + 4x^2 - 3x - 12$ by grouping.",
        steps: [
          { latex: r`x^2(x + 4) - 3(x + 4)`, annotation: "Factor $-3$ from $-3x - 12$ so both parentheses match $(x + 4)$." },
          { latex: r`(x + 4)(x^2 - 3)`, annotation: "Pull out the common binomial $(x + 4)$." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting to flip the last sign when pulling a negative GCF in grouping",
        text: "Pulling $-3$ out of $-3x - 12$ yields $-3(x + 4)$ because $(-3)(+4) = -12$.",
        wrongLatex: r`-3x - 12 = -3(x - 4)`,
        rightLatex: r`-3x - 12 = -3(x + 4)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Factor completely. Find the first line that contains a mistake.",
      promptLatex: r`8x^2 + 12x`,
      lines: [
        { text: "Both terms can be divided by $2x$." },
        { latex: r`8x^2 + 12x = 2x(4x + 6)` },
        { text: "This is completely factored." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$4x + 6$ still has a common factor of $2$.", correct: true },
        { label: "$4x + 6$ should be $10x$, so it is not finished.", correct: false },
        { label: "$2x$ should be split into $2$ and $x$ to finish.", correct: false }
      ],
      counterexample: "$4x + 6 = 2(2x + 3)$, so the greatest common factor is $4x$, not $2x$.",
      fixedLatex: r`8x^2 + 12x = 4x(2x + 3)`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U5.S4": {
    id: "U5.S4",
    unit: "U5",
    title: "Factoring Monic Quadratics ($x^2+bx+c$)",
    estimatedMinutes: 12,
    prereqs: ["U5.S3"],
    whyItMatters:
      "Monic trinomials $x^2 + bx + c$ appear everywhere in quadratic equations, parabola zeros, rational expressions, and SAT/ACT algebra. Being able to read the sign pattern of $b$ and $c$ instantly eliminates trial-and-error sign mistakes.",
    intuition:
      "Expanding $(x + p)(x + q)$ always produces $x^2 + (p + q)x + pq$. So factoring $x^2 + bx + c$ is simply a two-clue number puzzle: find two integers $p$ and $q$ whose PRODUCT is $c$ and whose SUM is $b$. Let the sign of $c$ guide you immediately: if $c > 0$, both numbers share the SAME sign as $b$ (so look at $x^2 - 5x + 6 = (x - 2)(x - 3)$); if $c < 0$, the two numbers have OPPOSITE signs with the larger magnitude matching $b$ (so $x^2 - 5x - 6 = (x - 6)(x + 1)$)!",
    keyRule: {
      label: "Sum-Product Rule for Monic Quadratics",
      latex: r`x^2 + bx + c = (x + p)(x + q) \iff p \cdot q = c \text{ and } p + q = b`,
      summary: "Check the sign of $c$ first (same signs if $c > 0$, opposite signs if $c < 0$), then match the pair whose sum is $b$."
    },
    steps: [
      { title: "Read the sign of c first", body: "Positive $c$ means same signs (both match $b$); negative $c$ means opposite signs." },
      { title: "List factor pairs of |c|", body: "Find the pair whose signed sum equals $b$." },
      { title: "Write (x + p)(x + q) and FOIL-check", body: "Multiply the outer + inner terms mentally to confirm both $b$ and $c$ match." }
    ],
    microLabId: "U5.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Classic Neighbor Trap (c > 0)",
        prompt: "Factor $x^2 - 5x + 6$.",
        steps: [
          { latex: r`pq = +6, \quad p + q = -5 \Rightarrow (-2, -3)`, annotation: "Positive product + negative sum means BOTH factors are negative." },
          { latex: r`(x - 2)(x - 3)`, annotation: "Check: $(-2)(-3) = +6$ and $-2 + (-3) = -5$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Classic Neighbor Trap (c < 0)",
        prompt: "Factor $x^2 - 5x - 6$.",
        steps: [
          { latex: r`pq = -6, \quad p + q = -5 \Rightarrow (-6, +1)`, annotation: "Negative product means OPPOSITE signs; $-6 + 1 = -5$." },
          { latex: r`(x - 6)(x + 1)`, annotation: "Check: $(-6)(+1) = -6$ and $-6 + 1 = -5$." }
        ]
      }
    ],
    traps: [
      {
        title: "Confusing x^2 - 5x + 6 with x^2 - 5x - 6",
        text: "Both use factors of 6 and sum to $-5$, yet $(x - 2)(x - 3)$ gives $+6$ while $(x - 6)(x + 1)$ gives $-6$. Always check the sign of $c$!",
        wrongLatex: r`x^2 - 5x - 6 = (x - 2)(x - 3)`,
        rightLatex: r`x^2 - 5x - 6 = (x - 6)(x + 1)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Factor. Find the first line that contains a mistake.",
      promptLatex: r`x^2 + 5x - 6`,
      lines: [
        { text: "Find two numbers with a sum of $5$ and a product of $-6$." },
        { text: "Use $2$ and $3$." },
        { latex: r`x^2 + 5x - 6 = (x + 2)(x + 3)` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "The product of $2$ and $3$ is $6$, not $-6$. Use $6$ and $-1$.", correct: true },
        { label: "The numbers should be $-2$ and $-3$, to make $-6$.", correct: false },
        { label: "The numbers should be $1$ and $-6$, to make $-6$.", correct: false }
      ],
      counterexample: "$(x + 2)(x + 3) = x^2 + 5x + 6$. The last term should be $-6$.",
      fixedLatex: r`\begin{gathered}x^2 + 5x - 6 \\ = (x + 6)(x - 1)\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U5.S5": {
    id: "U5.S5",
    unit: "U5",
    title: "Factoring General Quadratics ($ax^2+bx+c$)",
    estimatedMinutes: 13,
    prereqs: ["U5.S3", "U5.S4"],
    whyItMatters:
      "In Lesson 5.4 you factored **monic** quadratics, where $x^2$ has a coefficient of 1. Many quadratics start with $2x^2$, $3x^2$ or $6x^2$ instead, and the shortcut for monic quadratics does not work on them. This lesson teaches the AC method. It works on every quadratic that can be factored with integers, so you do not have to guess.",
    intuition:
      "Factor $2x^2 + 7x + 3$. Multiply the first and last numbers: $2 \\cdot 3 = 6$. Find two numbers that multiply to 6 and add to 7. They are 6 and 1. Use them to split the middle term:$$2x^2 + 6x + x + 3$$\n\nNow group, as in Lesson 5.3. Factor each pair:$$2x(x + 3) + 1(x + 3)$$\n\nBoth parts contain $(x + 3)$, so factor it out:$$(2x + 1)(x + 3)$$\n\nHere are the names. In $ax^2 + bx + c$, the number $a$ is the **leading coefficient**, $b$ is the middle coefficient and $c$ is the **constant**. You multiplied $a$ by $c$, which gives the **AC method** its name. The two numbers that multiply to $ac$ and add to $b$ are called $u$ and $v$.\n\nThe signs matter. In $2x^2 - 5x - 3$, $ac = 2(-3) = -6$. The two numbers must multiply to $-6$ and add to $-5$, so they are $-6$ and 1:$$2x^2 - 6x + x - 3$$$$2x(x - 3) + 1(x - 3)$$$$(2x + 1)(x - 3)$$\n\nWhy does this work? Multiply the first answer back out:$$(2x + 1)(x + 3) = 2x^2 + 6x + 1x + 3$$\n\nThe middle numbers, 6 and 1, multiply to 6. So do the first and last numbers, 2 and 3. This always happens. With letters in place of the numbers:$$\\begin{gathered}(mx + p)(nx + q) \\\\ = mnx^2 + (mq + np)x + pq\\end{gathered}$$\n\nThe two middle numbers are $mq$ and $np$. Their product is $mnpq$. The first and last numbers are $mn$ and $pq$, and their product is also $mnpq$. That product is $ac$.",
    keyRule: {
      label: "AC Method + Grouping",
      latex: r`ax^2 + bx + c \;\xrightarrow{uv = ac,\; u+v = b}\; ax^2 + ux + vx + c \;\xrightarrow{\text{group}}\; (mx + p)(nx + q)`,
      summary: "First make sure that $a$, $b$ and $c$ share no common factor except 1, written $\\gcd(a,\\ b,\\ c) = 1$. Find $u$ and $v$ with $uv = ac$ and $u + v = b$. Split the middle term into $ux + vx$. Then factor by grouping."
    },
    steps: [
      { title: "Take out any common factor, then find $ac$", body: "If $a$, $b$ and $c$ share a **greatest common factor** (GCF) larger than 1, factor it out first. For example, $4x^2 + 14x + 6 = 2(2x^2 + 7x + 3)$. Then multiply $a$ by $c$, and keep the signs." },
      { title: "Find $u$ and $v$", body: "Find two integers that multiply to $ac$ and add to $b$. If $ac$ is positive, they have the same sign. If $ac$ is negative, they have different signs." },
      { title: "Split the middle term and group", body: "Rewrite the quadratic as $ax^2 + ux + vx + c$. Factor the first pair, then the second pair. The same parentheses should appear in both." },
      { title: "Check by multiplying", body: "Use FOIL (first, outer, inner, last) on your answer. The $x^2$ term, the $x$ term and the constant must all match the original." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Monic vs. General AC Factoring",
      left: { title: "a = 1 (Direct)", latex: r`x^2 + 5x + 6 = (x + 2)(x + 3)`, summary: "Two numbers multiply to $c = 6$ and add to 5. They go straight into the factors." },
      right: { title: "a ≠ 1 (Use ac)", latex: r`2x^2 + 7x + 3 \xrightarrow{ac=6} 2x^2 + 6x + x + 3 = (2x+1)(x+3)`, summary: "Two numbers multiply to $ac = 6$ and add to 7. Use them to split the middle term, then group." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — AC Method With Negative c",
        prompt: "Factor $3x^2 + 7x - 6$ completely.",
        steps: [
          { latex: r`ac = 3(-6) = -18 \Rightarrow (+9, -2)`, annotation: "$9(-2) = -18$ and $9 + (-2) = 7$." },
          { latex: r`\begin{gathered}3x^2 + 9x - 2x - 6 \\ = 3x(x + 3) - 2(x + 3)\end{gathered}`, annotation: "Split $7x$ and group." },
          { latex: r`(3x - 2)(x + 3)`, annotation: "Pull out the shared binomial $(x + 3)$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Composite Leading Coefficient a = 6",
        prompt: "Factor $6x^2 - 11x + 4$.",
        steps: [
          { latex: r`ac = 24 \Rightarrow (-8, -3)`, annotation: "Both negative since $ac > 0$ and $b < 0$." },
          { latex: r`\begin{gathered}6x^2 - 8x - 3x + 4 \\ = 2x(3x - 4) - 1(3x - 4) \\ = (2x - 1)(3x - 4)\end{gathered}`, annotation: "Factor $-1$ from the second pair to match $(3x - 4)$." }
        ]
      }
    ],
    traps: [
      {
        title: "Putting $u$ and $v$ straight into $(x + u)(x + v)$",
        text: "That works only when $a = 1$. For $2x^2 + 7x + 3$, $u$ and $v$ are 6 and 1, but $(x + 6)(x + 1) = x^2 + 7x + 6$. The first and last terms are wrong. Use $u$ and $v$ to split the middle term, then group.",
        wrongLatex: r`2x^2 + 7x + 3 = (x + 6)(x + 1)`,
        rightLatex: r`2x^2 + 7x + 3 = (2x + 1)(x + 3)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Factor. Find the first line that contains a mistake.",
      promptLatex: r`2x^2 + 5x + 3`,
      lines: [
        { latex: r`ac = 2 \cdot 3 = 6` },
        { latex: r`2 + 3 = 5,\quad 2 \cdot 3 = 6` },
        { latex: r`2x^2 + 5x + 3 = (x + 2)(x + 3)` }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "The $2$ in $2x^2$ was ignored. Split $5x$ into $2x + 3x$, then group.", correct: true },
        { label: "The signs are wrong. The factors should be $(x - 2)(x - 3)$.", correct: false },
        { label: "The $2$ was left out of the answer. It goes in front: $2(x + 2)(x + 3)$.", correct: false }
      ],
      counterexample: "$(x + 2)(x + 3) = x^2 + 5x + 6$. It does not give back $2x^2$ or $3$.",
      fixedLatex: r`\begin{gathered}2x^2 + 2x + 3x + 3 \\ = 2x(x + 1) + 3(x + 1) \\ = (2x + 3)(x + 1)\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U5.S6": {
    id: "U5.S6",
    unit: "U5",
    title: "Special Patterns & Complete Multi-Step Factoring",
    estimatedMinutes: 12,
    prereqs: ["U5.S4", "U5.S5"],
    whyItMatters:
      "Many expressions hide a special pattern behind a GCF. For example, $2x^2 - 18$ hides $x^2 - 9$. In this lesson you will check for a GCF first, recognize a difference of squares and a perfect-square trinomial, and know when a sum of squares is prime.",
    intuition:
      "Factoring completely is like prime factorization. You do not stop at $24 = 2 \\cdot 12$, because $12$ still breaks down. With polynomials, take out the GCF first, then inspect every factor that is left.\n\nTwo perfect squares subtracted, $A^2 - B^2$, always split into $(A - B)(A + B)$.\n\nTwo perfect squares added with no GCF, such as $x^2 + 9$ or $4x^2 + 25$, never factor over the real numbers. They are **prime**.\n\nBefore you finish, make sure no factor still hides a GCF or a difference of squares.",
    keyRule: {
      label: "Complete Factoring Patterns & Prime Sum of Squares",
      latex: r`A^2 - B^2 = (A - B)(A + B), \quad A^2 \pm 2AB + B^2 = (A \pm B)^2, \quad A^2 + B^2 \text{ (GCF 1)} = \text{prime}`,
      summary: "Pull GCF first, factor remaining squares or trinomials completely, and recognize sum-of-squares ($A^2 + B^2$ with GCF 1) as prime."
    },
    steps: [
      { title: "Step 1: Take out the GCF first", body: "Remove any numeric or variable GCF before checking special patterns." },
      { title: "Step 2: Check special patterns", body: "Match 2-term subtraction to $A^2 - B^2$, or 3-term squares to $(A \\pm B)^2$." },
      { title: "Step 3: Check for prime sum of squares", body: "If GCF is 1 and you have $A^2 + B^2$ (positive sum of squares), stop and report `PRIME`." },
      { title: "Step 4: Scan every factor again", body: "Verify no factor still contains a GCF or an unfactored quadratic." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Difference vs. Sum of Squares",
      left: { title: "Difference of Squares", latex: r`x^2 - 9 = (x - 3)(x + 3)`, summary: "Factors cleanly into conjugates." },
      right: { title: "Sum of Squares (GCF 1)", latex: r`x^2 + 9 \;\Rightarrow\; \text{prime}`, summary: "Never equals $(x + 3)^2$ (that has $+6x$)." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Mandatory 2-Step GCF + Difference of Squares",
        prompt: "Factor $3x^2 - 48$ completely.",
        steps: [
          { latex: r`3(x^2 - 16)`, annotation: "Factor out GCF $3$ first to expose $x^2 - 16$." },
          { latex: r`3(x - 4)(x + 4)`, annotation: "Factor the remaining difference of squares." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Prime Sum of Squares",
        prompt: "Factor $4x^2 + 25$ over the integers.",
        steps: [
          { latex: r`\gcd(4, 25) = 1`, annotation: "No common factor." },
          { latex: r`\text{prime}`, annotation: "Sum of two squares with GCF 1 is irreducible over the reals, which means it cannot be factored." }
        ]
      }
    ],
    traps: [
      {
        title: "Stopping after the GCF step when a difference of squares remains",
        text: "$2(x^2 - 9)$ is equivalent to $2x^2 - 18$, but it is not completely factored until $x^2 - 9$ becomes $(x - 3)(x + 3)$.",
        wrongLatex: r`2x^2 - 18 = 2(x^2 - 9)`,
        rightLatex: r`2x^2 - 18 = 2(x - 3)(x + 3)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Factor completely, using real numbers. Find the first line that contains a mistake.",
      promptLatex: r`x^2 + 16`,
      lines: [
        { latex: r`x^2 + 16 = x^2 + 4^2` },
        { latex: r`= (x + 4)(x + 4)` },
        { latex: r`= (x + 4)^2` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "This product has a middle term, $8x$. A sum of squares is prime.", correct: true },
        { label: "The factors should be $(x + 4)(x - 4)$, because both terms are squares.", correct: false },
        { label: "The factors should be $(x + 8)(x + 2)$, because $8 \\cdot 2 = 16$.", correct: false }
      ],
      counterexample: "At $x = 1$, $1^2 + 16 = 17$, but $(1 + 4)^2 = 25$.",
      fixedLatex: r`x^2 + 16 \text{ is prime}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.SQUARES"
  },

  "U5.S7": {
    id: "U5.S7",
    unit: "U5",
    title: "Choosing the Smartest Factoring Strategy",
    estimatedMinutes: 9,
    prereqs: ["U5.S3", "U5.S4", "U5.S5", "U5.S6"],
    whyItMatters:
      "On mixed tests, in Algebra 2 and on standardized exams, factoring problems do not come labeled by method. This lesson gives you one order of checks that works every time, so you can choose a good first step and avoid work that leads nowhere.",
    intuition:
      "Ask these questions in order.\n\n1. Do all the terms share a number or variable GCF? Take it out first. For example, $3x^2 - 12x - 36$ becomes $3(x^2 - 4x - 12)$.\n\n2. How many terms are left? With two terms, check for a Difference of Squares, $A^2 - B^2$.\n\n3. With three terms and $a = 1$, use the Monic Trinomial method: find two numbers from the sum and the product.\n\n4. With three terms and $a > 1$ (and GCF 1), or with four terms, use the AC Method / Grouping.",
    keyRule: {
      label: "4-Step Factoring Triage Ladder",
      latex: r`\text{1. GCF First} \;\to\; \text{2. 2 Terms: } A^2 - B^2 \;\to\; \text{3. } a=1\text{: Monic} \;\to\; \text{4. } a>1\text{ / 4 Terms: AC/Group}`,
      summary: "Check GCF before anything else; then route by term count and leading coefficient."
    },
    steps: [
      { title: "Check GCF across all terms first", body: "Never skip the GCF. It can turn a quadratic with $a > 1$ into a monic one." },
      { title: "Count terms (2 vs. 3 vs. 4)", body: "2 terms $\\to$ Difference of Squares (or prime sum); 4 terms $\\to$ Grouping." },
      { title: "Check a = 1 vs. a > 1 on trinomials", body: "Use Monic sum-product when $a = 1$ and AC/Grouping when $a > 1$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "GCF First vs. Direct AC Method",
      left: { title: "GCF First", latex: r`3x^2 - 12x - 36 = 3(x^2 - 4x - 12)`, summary: "All terms divide by $3$, so take out the GCF first." },
      right: { title: "AC Method Needed", latex: r`6x^2 + 11x - 10`, summary: "$\\gcd(6, 11, 10) = 1$, so jump straight to AC." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Spotting a Hidden GCF",
        prompt: "Choose the smartest first move for $4x^2 - 36$.",
        steps: [
          { latex: r`\gcd(4, 36) = 4`, annotation: "Look for a GCF first. $4$ divides both terms." },
          { latex: r`4(x^2 - 9)`, annotation: "Pull out the GCF $4$. This is the smartest first move." },
          { latex: r`4(x - 3)(x + 3)`, annotation: "What is left, $x^2 - 9$, is a difference of squares." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Pure Difference of Squares",
        prompt: "Choose the smartest first move for $25x^2 - 16$.",
        steps: [
          { latex: r`\gcd(25, 16) = 1`, annotation: "There is no GCF to pull out." },
          { latex: r`(5x)^2 - 4^2`, annotation: "Two perfect squares are subtracted, so use Difference of Squares." },
          { latex: r`(5x - 4)(5x + 4)`, annotation: "Use the square roots, $5x$ and $4$: one factor subtracts and the other adds." }
        ]
      }
    ],
    traps: [
      {
        title: "Running AC method on 3x^2 - 12x - 36 without pulling out GCF 3 first",
        text: "Computing $ac = -108$ makes the numbers larger than they need to be. You could also leave an unfactored $3$ inside one of the binomials.",
        wrongLatex: r`(3x - 18)(x + 2)`,
        rightLatex: r`3(x - 6)(x + 2)`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Factor completely. Find the first line that contains a mistake.",
      promptLatex: r`2x^2 + 10x + 12`,
      lines: [
        { latex: r`2x^2 + 4x + 6x + 12` },
        { latex: r`2x(x + 2) + 6(x + 2)` },
        { latex: r`(2x + 6)(x + 2)` },
        { text: "This is completely factored." }
      ],
      errorLineIndex: 3,
      reasons: [
        { label: "$2x + 6$ still has a common factor of $2$.", correct: true },
        { label: "$x + 2$ still has a common factor of $2$.", correct: false },
        { label: "$2x + 6$ should be combined to make $8x$.", correct: false }
      ],
      counterexample: "$2x + 6 = 2(x + 3)$. Taking out the $2$ first also keeps the numbers smaller.",
      fixedLatex: r`\begin{gathered}2(x^2 + 5x + 6) \\ = 2(x + 2)(x + 3)\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: null
  }
};
