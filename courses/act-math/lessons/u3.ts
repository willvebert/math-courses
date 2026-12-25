/** Unit 3 lessons: equivalent expressions, quadratics, parabolas, polynomials, radical/rational, binomial expansion, complex numbers. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U3_LESSONS: Record<string, Lesson> = {
  "U3.S1": lesson({
    id: "U3.S1",
    minutes: 10,
    why: r`Equivalent-expression questions — expanding products, subtracting polynomials and factoring — average 1.75 items per Enhanced ACT form. They are quick, high-yield points if you protect the middle term of a binomial square and factor out any greatest common factor first.`,
    intuition: r`Expanding and factoring are opposite directions on the same algebra street. When you square $(a + b)^2$, you are multiplying $(a + b)(a + b)$, so the cross term $2ab$ always appears. When you subtract an entire expression in parentheses, the minus sign flips every term inside. When factoring, always pull out the greatest common factor first: once the common number or variable is out front, what remains is usually a clean difference of squares or an easy trinomial.`,
    rule: {
      label: "Special products and GCF-first factoring",
      latex: r`(a \pm b)^2 = a^2 \pm 2ab + b^2,\qquad a^2 - b^2 = (a - b)(a + b)`,
      summary: "Pull out the GCF first, keep the 2ab middle term when squaring a binomial, and distribute subtraction across every term inside parentheses."
    },
    steps: [
      ["Look for a GCF first", "Before factoring a quadratic or polynomial, pull out the largest common numeric and variable factor."],
      ["Use special-product patterns", "Recognize difference of squares a² - b² = (a - b)(a + b) and perfect-square trinomials (a ± b)² = a² ± 2ab + b²."],
      ["Distribute every leading minus sign", "Rewrite -(A - B + C) as -A + B - C before combining like terms."],
      ["Check equivalence with x = 2", "If choices look nearly identical, plug in x = 2 (never 0 or 1) to verify your expanded or factored expression matches."]
    ],
    ex: [
      [
        "Expand a binomial square and subtract",
        r`Which expression is equivalent to $(x + 5)^2 - (x^2 - 3x + 4)$?`,
        [
          ["Expand $(x + 5)^2$ with its middle term.", r`(x + 5)^2 = x^2 + 10x + 25`],
          ["Distribute the minus sign across all three terms of the second polynomial.", r`-(x^2 - 3x + 4) = -x^2 + 3x - 4`],
          ["Combine like terms.", r`(x^2 - x^2) + (10x + 3x) + (25 - 4) = 13x + 21`],
          [r`Check at $x = 2$: $7^2 - (4 - 6 + 4) = 49 - 2 = 47$, and $13(2) + 21 = 47$.`]
        ]
      ],
      [
        "Factor completely using GCF then difference of squares",
        r`Factor $3x^2 - 27$ completely.`,
        [
          ["Pull out the greatest common factor, 3.", r`3(x^2 - 9)`],
          ["Factor the remaining difference of squares.", r`3(x - 3)(x + 3)`],
          [r`Check at $x = 5$: $3(25) - 27 = 48$, and $3(2)(8) = 48$.`]
        ]
      ]
    ],
    traps: [
      ["Dropping the 2ab middle term", r`$(x + 5)^2$ is $x^2 + 10x + 25$, never $x^2 + 25$.`, r`(x + 5)^2 = x^2 + 25`, r`(x + 5)^2 = x^2 + 10x + 25`],
      ["Dropping the negative on later terms", r`In $-(x^2 - 3x + 4)$, the minus sign flips $-3x$ to $+3x$ and $+4$ to $-4$.`, r`-(x^2 - 3x + 4) = -x^2 - 3x + 4`, r`-(x^2 - 3x + 4) = -x^2 + 3x - 4`],
      ["Stopping before factoring completely", r`Leaving $3x^2 - 27$ as $3(x^2 - 9)$ misses the difference of squares factor.`, r`3(x^2 - 9)`, r`3(x - 3)(x + 3)`]
    ],
    dbg: {
      prompt: "Expand (2x - 3)² completely. Find the first line that goes wrong.",
      lines: [r`(2x - 3)^2`, r`= (2x)^2 - 3^2`, r`= 4x^2 - 9`],
      err: 1,
      reasons: ["Squaring a binomial includes the middle term -2(2x)(3) = -12x, and (-3)² is +9, not -9.", "The square of 2x is 2x², not 4x².", "You must factor out 2 before squaring."],
      counter: "At x = 2, (2(2) - 3)² = 1² = 1, whereas 4(2)² - 9 = 7; the correct expansion 4x² - 12x + 9 gives 16 - 24 + 9 = 1.",
      fixed: r`(2x - 3)^2 = 4x^2 - 12x + 9`
    },
    contrast: [
      "Square of a sum vs. difference of squares",
      "Binomial squared: (x - 3)²",
      r`(x - 3)^2 = x^2 - 6x + 9`,
      "Same sign in both factors: middle terms add to -6x and last term is +9.",
      "Conjugates: (x - 3)(x + 3)",
      r`(x - 3)(x + 3) = x^2 - 9`,
      "Opposite signs cancel the middle term and leave a negative last term, -9."
    ],
    refresherBullets: [
      "FOIL multiplies every term of the first binomial by every term of the second: (a+b)(c+d) = ac + ad + bc + bd.",
      "To factor x² + bx + c, look for two integers that multiply to c and add to b.",
      "Always check factoring by mentally multiplying back out or testing x = 2."
    ],
    prereqs: ["U1.S3", "U2.S1"]
  }),

  "U3.S2": lesson({
    id: "U3.S2",
    minutes: 10,
    why: r`ACT quadratic questions often skip routine solving. They ask for the sum or product of roots, an equation built from given solutions, or the parameter value that produces exactly one real root. Vieta's formulas and the discriminant answer these without solving the equation.`,
    intuition: r`In $ax^2 + bx + c = 0$, the quadratic formula splits into a center, $-b/(2a)$, plus or minus $\sqrt{b^2 - 4ac}/(2a)$.

Add the two roots and the square-root pieces cancel, leaving the sum $-b/a$. Multiply them and the product is $c/a$. These two rules are **Vieta's formulas**.

The expression under the root, $b^2 - 4ac$, is the **discriminant**. It decides how many real roots exist. Positive means two, zero means one repeated root, and negative means no real roots.`,
    rule: {
      label: "Quadratic formula, Vieta's rules and discriminant",
      latex: r`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a},\qquad r_1 + r_2 = -\frac{b}{a},\qquad r_1 r_2 = \frac{c}{a},\qquad \Delta = b^2 - 4ac`,
      summary: "Move all terms to one side first so ax² + bx + c = 0. Use -b/a for root sum, c/a for root product, and Δ = b² - 4ac for real root count."
    },
    steps: [
      ["Set the equation equal to zero", "Put every term on one side in standard order ax² + bx + c = 0 before reading a, b and c."],
      ["Pick the tool that fits", "Factor if you can see the factors. Use Vieta's formulas (-b/a, c/a) for the sum or product of the roots. Use Δ = b² - 4ac for the number of real roots."],
      ["Build equations from roots in factored form", "Given roots r1 and r2, write a(x - r1)(x - r2) = 0 with opposite signs inside the parentheses."]
    ],
    ex: [
      [
        "Build a quadratic from given solutions",
        r`Which quadratic equation has solutions $x = -3$ and $x = 5$?`,
        [
          ["Turn each root into a factor with the opposite sign.", r`(x + 3)(x - 5) = 0`],
          ["Expand the product.", r`x^2 - 2x - 15 = 0`],
          [r`Check with Vieta: sum $= -(-2)/1 = 2 = -3 + 5$, product $= -15/1 = (-3)(5)$.`]
        ]
      ],
      [
        "Discriminant for one real solution",
        r`For what value of $k$ does $2x^2 - 5x + k = 0$ have exactly one real solution?`,
        [
          ["Identify $a = 2$, $b = -5$, $c = k$. Set the discriminant equal to zero.", r`\Delta = (-5)^2 - 4(2)(k) = 0`],
          ["Solve for $k$.", r`25 - 8k = 0 \Rightarrow k = \frac{25}{8}`]
        ]
      ],
      [
        "Sum of roots without solving",
        r`What is the sum of the solutions to $3x^2 + 12x - 7 = 0$?`,
        [
          [r`Read $a$ and $b$ directly from standard form.`, r`a = 3, \quad b = 12`],
          [r`The sum of the roots is $-\frac{b}{a}$, so there is no need to solve.`, r`r_1 + r_2 = -\frac{b}{a} = -\frac{12}{3} = -4`]
        ]
      ]
    ],
    traps: [
      ["Forgetting the negative sign in Vieta's sum", r`For $3x^2 + 12x - 7 = 0$, the sum of the roots is $-\frac{12}{3} = -4$, not $+4$.`, r`r_1 + r_2 = +\frac{12}{3} = 4`, r`r_1 + r_2 = -\frac{12}{3} = -4`],
      ["Dropping the 4 or the a in b² - 4ac", r`When $a \neq 1$, forgetting $a$ in $4ac$ gives $25 - 4k = 0$ instead of $25 - 8k = 0$.`, r`25 - 4k = 0`, r`25 - 4(2)k = 25 - 8k = 0`]
    ],
    dbg: {
      prompt: "Find the sum of the two solutions to 2x² - 6x + 5 = 0. Find the first line that goes wrong.",
      lines: [r`a = 2,\quad b = -6,\quad c = 5`, r`r_1 + r_2 = \frac{b}{a} = \frac{-6}{2}`, r`r_1 + r_2 = -3`],
      err: 1,
      reasons: ["The sum of the roots is -b/a, not +b/a, so -(-6)/2 = +3.", "You should divide c by a instead of b by a.", "This quadratic has negative discriminant so its roots have no sum."],
      counter: "Even for complex roots (3 ± i)/2, adding them cancels the imaginary parts and gives (3 + 3)/2 = +3, not -3.",
      fixed: r`r_1 + r_2 = -\frac{b}{a} = -\frac{-6}{2} = 3`
    },
    contrast: [
      "Sum of roots vs. product of roots",
      "Root sum: -b / a",
      r`2x^2 - 6x + 5 = 0 \implies r_1 + r_2 = -\frac{-6}{2} = 3`,
      "Carries a leading minus sign and uses the linear coefficient b.",
      "Root product: c / a",
      r`2x^2 - 6x + 5 = 0 \implies r_1 r_2 = \frac{5}{2}`,
      "Keeps the sign of c directly with no leading minus sign."
    ],
    refresherBullets: [
      "Zero-product property: if A · B = 0, then A = 0 or B = 0.",
      "Always square a negative b in parentheses: (-5)² = +25, never -25.",
      "A quadratic crosses the x-axis at its real roots (0, 1 or 2 times)."
    ],
    prereqs: ["U3.S1"]
  }),

  "U3.S3": lesson({
    id: "U3.S3",
    minutes: 6,
    why: r`Parabola questions appear about once per ACT form, asking for the axis of symmetry, the quadrant of the vertex, or the maximum height or revenue of a quadratic model. Reading the right form directly saves you from expanding unnecessarily.`,
    intuition: r`Every parabola is symmetric across a vertical mirror line through its vertex. That means any two points at the same height — especially the two x-intercepts — sit at equal distances on either side of the axis of symmetry, so the vertex's x-coordinate is simply their midpoint. In vertex form $y = a(x - h)^2 + k$, the vertex $(h, k)$ is already on display: just flip the sign inside the parentheses and keep the sign outside.`,
    rule: {
      label: "Three parabola forms and vertex shortcuts",
      latex: r`y = a(x - h)^2 + k \text{ has vertex }(h, k);\qquad h = -\frac{b}{2a} = \frac{r_1 + r_2}{2}`,
      summary: "The axis of symmetry is halfway between the x-intercepts (or x = -b/(2a)). In a(x - h)² + k, flip the sign inside to read h and keep the sign outside for k."
    },
    steps: [
      ["Match the form to the question", "Standard form gives the y-intercept c; factored form gives x-intercepts r1, r2; vertex form gives the vertex (h, k) and max/min directly."],
      ["Find the axis of symmetry h", "Average two x-intercepts (r1 + r2)/2, read h from (x - h)² with a sign flip, or compute -b/(2a)."],
      ["Plug h back in for k if needed", "Evaluate y(h) for the maximum (a < 0) or minimum (a > 0) value."]
    ],
    ex: [
      [
        "Axis of symmetry from x-intercepts",
        r`A parabola crosses the $x$-axis at $(-2, 0)$ and $(6, 0)$. What is the equation of its axis of symmetry?`,
        [
          ["Average the two $x$-intercepts to find the midpoint.", r`h = \frac{-2 + 6}{2} = \frac{4}{2} = 2`],
          ["Write the vertical mirror line.", r`x = 2`]
        ]
      ],
      [
        "Vertex quadrant and maximum model",
        r`Find the vertex of $y = 2(x - 3)^2 - 5$ and the maximum value of $R(p) = -2(p - 15)^2 + 450$.`,
        [
          [r`In $2(x - 3)^2 - 5$, flip $-3$ to $+3$ and keep $-5$: vertex is $(3, -5)$ in Quadrant IV.`, r`(h, k) = (3, -5)`],
          [r`In $R(p) = -2(p - 15)^2 + 450$, the leading $-2 < 0$ opens downward, so the maximum value is $450$ at $p = 15$.`]
        ]
      ]
    ],
    traps: [
      ["Flipping the sign of h the wrong way", r`In $y = 2(x - 3)^2 - 5$, the vertex is $(3, -5)$, not $(-3, -5)$.`, r`\text{vertex }(-3, -5)`, r`\text{vertex }(3, -5)`],
      ["Subtracting x-intercepts instead of averaging them", r`Midpoint of $-2$ and $6$ is $(-2+6)/2 = 2$, not $(6-(-2))/2 = 4$.`, r`\frac{6 - (-2)}{2} = 4`, r`\frac{-2 + 6}{2} = 2`]
    ],
    dbg: {
      prompt: "Find the vertex of y = (x + 4)² - 7. Find the first line that goes wrong.",
      lines: [r`y = (x + 4)^2 - 7`, r`\text{Read } h = 4 \text{ and } k = -7`, r`\text{Vertex is }(4, -7)`],
      err: 1,
      reasons: ["Inside (x + 4)² = (x - (-4))², the sign flips so h = -4 and the vertex is (-4, -7).", "The outside sign also flips so k = +7.", "You must divide 4 by 2 to get h = 2."],
      counter: "At x = 4, y = (4 + 4)² - 7 = 57, while at x = -4, y = 0² - 7 = -7, which is the true minimum.",
      fixed: r`h = -4,\ k = -7 \implies \text{vertex }(-4, -7)`
    },
    prereqs: ["U3.S2", "U2.S2"]
  }),

  "U3.S4": lesson({
    id: "U3.S4",
    minutes: 6,
    why: r`Questions on the factor theorem, remainders and the multiplicity of zeros appear about once per Enhanced ACT form. If $(x - c)$ is a factor, then $P(c) = 0$. That fact replaces polynomial division with a single substitution, and it lets you read a factored equation from a graph.`,
    intuition: r`When you divide $P(x)$ by $(x - c)$, the remainder is always $P(c)$. This is the **Remainder Theorem**. So $(x - c)$ divides $P(x)$ evenly if and only if $P(c) = 0$. This is the **Factor Theorem**.

On a graph, each real factor $(x - c)^m$ meets the x-axis at $x = c$. The exponent $m$ is the **multiplicity**.

When $m$ is odd, the graph crosses the axis. When $m$ is even, the graph touches the axis (it is tangent there) and turns back without changing sign.`,
    rule: {
      label: "Factor and Remainder Theorems",
      latex: r`\text{Remainder of } P(x) \div (x - c) \text{ is } P(c);\qquad (x - c) \text{ is a factor} \iff P(c) = 0`,
      summary: "Set the linear factor equal to zero to find c, so its sign flips. Substitute c into P(x). On graphs, odd multiplicity crosses and even multiplicity bounces."
    },
    steps: [
      ["Flip the sign to find the root c", "For factor (x + 4), set x + 4 = 0 to get c = -4; for (x - 2), get c = +2."],
      ["Substitute c into P(x)", "Set P(c) = 0 to solve for an unknown constant, or evaluate P(c) directly for the remainder."],
      ["Read graph zeros and multiplicity", "Odd multiplicity (1, 3) crosses the x-axis; even multiplicity (2, 4) bounces tangent to the x-axis."]
    ],
    ex: [
      [
        "Missing constant from a given factor",
        r`If $(x + 4)$ is a factor of $P(x) = x^2 + kx - 12$, what is the value of $k$?`,
        [
          ["Set $x + 4 = 0$ to get $x = -4$.", r`P(-4) = 0`],
          ["Substitute $x = -4$ and solve for $k$.", r`(-4)^2 + k(-4) - 12 = 0 \Rightarrow 16 - 4k - 12 = 0 \Rightarrow 4k = 4 \Rightarrow k = 1`],
          ["Check by factoring: $x^2 + x - 12 = (x + 4)(x - 3)$."]
        ]
      ],
      [
        "Remainder by direct substitution",
        r`What is the remainder when $P(x) = 2x^3 - 3x + 5$ is divided by $(x - 2)$?`,
        [
          [r`Set the divisor equal to $0$ to find the input.`, r`x - 2 = 0 \Rightarrow x = 2`],
          [r`Evaluate $P(2)$. That value is the remainder.`, r`P(2) = 2(2)^3 - 3(2) + 5 = 16 - 6 + 5 = 15`]
        ]
      ]
    ],
    traps: [
      ["Plugging in +c instead of -c for (x + c)", r`When $(x + 4)$ is a factor, plug in $x = -4$, not $x = +4$.`, r`P(4) = 16 + 4k - 12 = 0 \Rightarrow k = -1`, r`P(-4) = 16 - 4k - 12 = 0 \Rightarrow k = 1`]
    ],
    dbg: {
      prompt: "Given that (x + 3) is a factor of P(x) = x² + kx - 6, find k. Find the first line that goes wrong.",
      lines: [r`P(3) = 0`, r`3^2 + 3k - 6 = 0`, r`3k = -3 \Rightarrow k = -1`],
      err: 0,
      reasons: ["For factor (x + 3), the root is x = -3, so you must set P(-3) = 0 instead of P(3) = 0.", "3² equals 6, not 9.", "Solving 3k = -3 gives k = +1."],
      counter: "With k = -1, P(x) = x² - x - 6 = (x - 3)(x + 2), which does not have (x + 3) as a factor; k = +1 gives (x + 3)(x - 2).",
      fixed: r`P(-3) = 9 - 3k - 6 = 0 \Rightarrow k = 1`
    },
    prereqs: ["U3.S1", "U3.S2"]
  }),

  "U3.S5": lesson({
    id: "U3.S5",
    minutes: 6,
    why: r`Radical and rational equations average one item per Enhanced ACT form, and their signature move is hiding an extraneous root among the choices. Checking every candidate in the original equation turns a common trap into a guaranteed point.`,
    intuition: r`Squaring both sides of an equation can turn a false statement like $-3 = 3$ into a true one ($9 = 9$), creating ghost solutions that never worked in the original radical equation. Likewise, clearing denominators in a rational equation can produce a value that makes an original denominator zero. Always treat answers from squaring or clearing denominators as suspects until you plug them back into the original equation.`,
    rule: {
      label: "Isolate, clear and check for extraneous roots",
      latex: r`\sqrt{u} \ge 0 \text{ always};\qquad \text{exclude any } x \text{ making a denominator } 0`,
      summary: "Isolate the radical before squaring (or multiply by the LCD for rational equations), then plug every candidate back into the original equation."
    },
    steps: [
      ["Isolate the radical or identify excluded values", "Get the square root alone on one side before squaring. For rational equations, list values that make any denominator 0."],
      ["Square or clear denominators cleanly", "Square the entire opposite side as a binomial: (x + 2)² = x² + 4x + 4. For rational equations, multiply every term by the LCD."],
      ["Check every candidate in the original equation", "Reject any candidate that gives a negative value for a principal square root or a zero denominator."]
    ],
    ex: [
      [
        "Radical equation with an extraneous root",
        r`Solve $\sqrt{2x + 7} = x + 2$ for all real solutions.`,
        [
          ["Square both sides (keeping the middle term on the right).", r`2x + 7 = (x + 2)^2 = x^2 + 4x + 4`],
          ["Collect terms and factor.", r`x^2 + 2x - 3 = 0 \Rightarrow (x + 3)(x - 1) = 0 \Rightarrow x = 1 \text{ or } x = -3`],
          [r`Check $x = 1$: $\sqrt{9} = 3 = 1 + 2$ (works). Check $x = -3$: $\sqrt{1} = 1$, but $-3 + 2 = -1$ (extraneous!).`],
          ["The only solution is $x = 1$."]
        ]
      ],
      [
        "Rational equation with a common denominator",
        r`Solve $\dfrac{3}{x - 2} = \dfrac{6}{x + 4}$ for $x$.`,
        [
          [r`Note excluded values: $x \neq 2$ and $x \neq -4$. Cross-multiply.`, r`3(x + 4) = 6(x - 2)`],
          ["Expand and solve.", r`3x + 12 = 6x - 12 \Rightarrow 3x = 24 \Rightarrow x = 8`],
          [r`Check: $8 \neq 2, -4$, and $\frac{3}{6} = \frac{6}{12} = \frac{1}{2}$.`]
        ]
      ]
    ],
    traps: [
      ["Keeping an extraneous root without checking", r`For $\sqrt{2x+7} = x+2$, $x = -3$ gives $\sqrt{1} = -1$, which is false because principal square roots are nonnegative.`, r`x \in \{-3,\ 1\}`, r`x = 1 \text{ only}`],
      ["Squaring term by term", r`Squaring $x + 2$ gives $x^2 + 4x + 4$, never $x^2 + 4$.`, r`(x+2)^2 = x^2 + 4`, r`(x+2)^2 = x^2 + 4x + 4`]
    ],
    dbg: {
      prompt: "Solve √(x + 6) = x. Find the first line that goes wrong.",
      lines: [r`x + 6 = x^2`, r`x^2 - x - 6 = 0 \Rightarrow (x - 3)(x + 2) = 0`, r`\text{Both } x = 3 \text{ and } x = -2 \text{ are solutions}`],
      err: 2,
      reasons: ["x = -2 is extraneous because √(-2 + 6) = √4 = +2, which does not equal -2.", "The factorization should be (x + 3)(x - 2) = 0.", "Squaring the left side should give x² + 36."],
      counter: "Plugging x = -2 into √(x + 6) = x gives 2 = -2, which is false; only x = 3 works (√9 = 3).",
      fixed: r`x = 3 \text{ only (}x = -2\text{ is extraneous)}`
    },
    contrast: [
      "Valid vs. extraneous candidate",
      "Check x = 3 in √(x + 6) = x",
      r`\sqrt{3 + 6} = \sqrt{9} = 3 \quad\checkmark`,
      "Right side is nonnegative and matches the principal square root.",
      "Check x = -2 in √(x + 6) = x",
      r`\sqrt{-2 + 6} = \sqrt{4} = 2 \neq -2 \quad\times`,
      "Squaring hid the sign mismatch; plugging back into the original equation catches it."
    ],
    prereqs: ["U3.S1", "U1.S3"]
  }),

  "U3.S6": lesson({
    id: "U3.S6",
    minutes: 6,
    why: r`Binomial expansion and polynomial-identity questions appear on roughly three out of four Enhanced ACT forms. They reward structure over brute force: knowing the term count, the second-term pattern, and coefficient matching solves them cleanly in seconds without expanding every single term by hand.`,
    intuition: r`When an equation of polynomials is true for ALL values of x, the two sides are the exact same polynomial in disguise — so the coefficient of $x^2$ on the left must equal the coefficient of $x^2$ on the right, and the same holds for every power of x. Similarly, expanding $(x + by)^n$ produces $n + 1$ terms whose binomial coefficients come from Pascal's triangle, starting with $1\cdot x^n + n\cdot x^{n-1}(by)$ and stepping exponents cleanly.`,
    rule: {
      label: "Term count, binomial second term and matching coefficients",
      latex: r`(x + by)^n \text{ has } n + 1 \text{ terms; second term is } n\,x^{n-1}(by)`,
      summary: "Match coefficients one power of x at a time when an identity holds for all x. In (x + by)^n there are n + 1 terms and the second term coefficient is n·b."
    },
    steps: [
      ["Count terms with n + 1", "The expansion of (u + v)^n always has n + 1 terms (from power n down to power 0)."],
      ["Pull a single binomial term directly", "The k-th term after the first uses C(n, k) · u^(n-k) · v^k; do not forget to raise the coefficient inside v to the k-th power."],
      ["Match coefficients power by power", "For identities true for all x, equate leading terms and constant terms first — they usually give the unknowns immediately."]
    ],
    ex: [
      [
        "Term count and second term of a binomial expansion",
        r`In the expansion of $(x + 2y)^5$, how many terms are there, and what is the second term (in decreasing powers of $x$)?`,
        [
          ["Count the terms: $n + 1 = 5 + 1 = 6$ terms."],
          [r`Compute the second term using $\binom{5}{1} = 5$.`, r`\binom{5}{1} x^4 (2y)^1 = 5 \cdot 2 x^4 y = 10 x^4 y`]
        ]
      ],
      [
        "Matching coefficients in a polynomial identity",
        r`If $(ax + 3)(2x + b) = 6x^2 + 21x + 15$ for all values of $x$, what are the values of $a$ and $b$?`,
        [
          [r`Match the $x^2$ coefficient: $2a = 6 \Rightarrow a = 3$.`, r`2a = 6 \Rightarrow a = 3`],
          [r`Match the constant term: $3b = 15 \Rightarrow b = 5$.`, r`3b = 15 \Rightarrow b = 5`],
          ["Check the middle $x$ coefficient: $ab + 6 = 3(5) + 6 = 21$ (matches!)."]
        ]
      ]
    ],
    traps: [
      ["Forgetting to multiply by n or raise the constant to the power", r`In $(x + 2y)^5$, the second term is $5 \cdot 2 x^4 y = 10x^4y$, not $2x^4y$ and not $5x^4y$.`, r`5 x^4 y`, r`\binom{5}{1} x^4 (2y) = 10 x^4 y`]
    ],
    dbg: {
      prompt: "Find the number of terms and the second term in (x + 3y)⁴. Find the first line that goes wrong.",
      lines: ["~There are 4 terms in the expansion", r`\text{Second term: } 4 \cdot x^3 (3y) = 12x^3y`],
      err: 0,
      reasons: ["(x + 3y)⁴ has n + 1 = 5 terms (powers of x from 4 down to 0), not 4.", "The second term should be 3x³y.", "The exponent on x in the second term should be 2."],
      counter: "Expanding (x + 3y)⁴ gives x⁴ + 12x³y + 54x²y² + 108xy³ + 81y⁴, which has 5 terms, not 4.",
      fixed: r`\text{There are } 4 + 1 = 5 \text{ terms}`
    },
    contrast: [
      "Equation vs. identity for all x",
      "Solve for x: (x + 1)(x + 2) = 12",
      r`x = 2 \text{ or } x = -5`,
      "True only at specific solutions of x.",
      "Identity: (ax + 3)(2x + b) = 6x² + 21x + 15",
      r`2a = 6,\ 3b = 15 \implies a = 3,\ b = 5`,
      "True for every x, so matching powers of x locks down a and b directly."
    ],
    prereqs: ["U3.S1"]
  }),

  "U3.S7": lesson({
    id: "U3.S7",
    minutes: 10,
    why: r`Complex numbers average 1.25 questions per Enhanced ACT form — usually reducing a large power of i, multiplying two complex binomials, or solving z² = -k. Because powers of i repeat every four steps, these items are fast, predictable points.`,
    intuition: r`The imaginary unit $i$ is defined by $i^2 = -1$, so multiplying by $i$ rotates one quarter-turn around a 4-step loop: $i^1 = i$, $i^2 = -1$, $i^3 = -i$, and $i^4 = 1$, after which the cycle starts over. Reducing any high power of $i$ is just dividing the exponent by 4 and keeping the remainder. When multiplying expressions like $(3 + 2i)(4 - i)$, use ordinary FOIL and immediately swap $i^2$ for $-1$.`,
    rule: {
      label: "Imaginary unit and mod-4 cycle",
      latex: r`i^2 = -1;\qquad i^1 = i,\ i^2 = -1,\ i^3 = -i,\ i^4 = 1`,
      summary: "Replace i² with -1 whenever it appears, and reduce any high power i^n using the remainder of n divided by 4 (remainder 0 gives 1)."
    },
    steps: [
      ["Solve z² = -k with ±i√k", "Pull the negative out of the square root as i, and include both + and - solutions."],
      ["Reduce high powers of i mod 4", "Divide the exponent by 4: remainder 1 → i, remainder 2 → -1, remainder 3 → -i, remainder 0 → 1."],
      ["Expand and combine real and imaginary parts", "FOIL complex products just like binomials, substitute i² = -1, and write the final answer in a + bi form."],
      ["Check signs on -i²", "Watch double negatives: -2i² = -2(-1) = +2."]
    ],
    ex: [
      [
        "Reducing a power of i and solving z² = -k",
        r`Simplify $i^{39}$ and find all solutions to $z^2 = -25$.`,
        [
          [r`Divide 39 by 4: $39 = 9 \cdot 4 + 3$, remainder 3.`, r`i^{39} = \left(i^4\right)^9 \cdot i^3 = 1^9 \cdot (-i) = -i`],
          [r`Take square roots of $-25$, pulling $\sqrt{-1} = i$ out.`, r`z = \pm \sqrt{-25} = \pm 5i`]
        ]
      ],
      [
        "Multiplying complex binomials",
        r`Write $(3 + 2i)(4 - i)$ in standard $a + bi$ form.`,
        [
          ["FOIL the two binomials.", r`12 - 3i + 8i - 2i^2`],
          ["Combine imaginary terms and substitute $i^2 = -1$.", r`12 + 5i - 2(-1) = 12 + 5i + 2 = 14 + 5i`]
        ]
      ]
    ],
    traps: [
      ["Forgetting to flip the sign on i²", r`In $(3 + 2i)(4 - i)$, the last term $-2i^2$ becomes $+2$, not $-2$.`, r`12 + 5i - 2 = 10 + 5i`, r`12 + 5i - 2(-1) = 14 + 5i`],
      ["Misreading remainder 0 as i instead of 1", r`Since $i^4 = 1$, any multiple-of-4 exponent gives $1$ (so $i^{40} = 1$, not $i$).`, r`i^{40} = i`, r`i^{40} = (i^4)^{10} = 1`]
    ],
    dbg: {
      prompt: "Simplify (2 + 3i)(1 - 2i). Find the first line that goes wrong.",
      lines: [r`(2 + 3i)(1 - 2i) = 2 - 4i + 3i - 6i^2`, r`= 2 - i - 6`, r`= -4 - i`],
      err: 1,
      reasons: ["Since i² = -1, -6i² equals -6(-1) = +6, giving 8 - i instead of -4 - i.", "The middle terms -4i + 3i combine to +i, not -i.", "You cannot multiply two complex numbers with FOIL."],
      counter: "Using i² = -1 gives 2 - i - 6(-1) = 2 + 6 - i = 8 - i; subtracting 6 instead of adding 6 flipped the real part.",
      fixed: r`= 2 - i - 6(-1) = 8 - i`
    },
    prereqs: ["U1.S3", "U3.S1"]
  })
};
