/**
 * Vebert Does Math — ACT Math 7-Part Lessons: Units 4–6 (18 Skills: U4.S1–U6.S6)
 * File: courses/act-math/lessons-u4-u6.js
 */
(function (root) {
  "use strict";
  const L = (root.LessonsData = root.LessonsData || {});

  function def(id, unit, title, cfg) {
    L[id] = Object.assign({
      id,
      unit,
      title,
      estimatedMinutes: cfg.estimatedMinutes || 10,
      prereqs: cfg.prereqs || [],
      whyItMatters: cfg.whyItMatters,
      intuition: cfg.intuition,
      keyRule: cfg.keyRule,
      steps: cfg.steps,
      microLabId: cfg.microLabId || null,
      contrastCard: cfg.contrastCard || null,
      examples: cfg.examples,
      traps: cfg.traps,
      errorDebugger: cfg.errorDebugger || null,
      hasWordScaffold: Boolean(cfg.hasWordScaffold),
      refresherCard: cfg.refresherCard
    });
  }

  // ---- UNIT 4 (6 Skills) ----

  def("U4.S1", "U4", "Equivalent Expressions, FOIL & Special Factoring", {
    prereqs: ["REF.QUAD_FACTOR"],
    contrastCard: {
      title: "Perfect Square Binomial vs. Difference of Squares",
      left: { label: "Binomial Square", latex: "(a \\pm b)^2 = a^2 \\pm 2ab + b^2", summary: "Always produces THREE terms—never drop the middle ±2ab cross term." },
      right: { label: "Difference of Squares", latex: "a^2 - b^2 = (a - b)(a + b)", summary: "Only opposite-sign binomials cancel the middle term." },
      takeaway: "Check $(2 + 3)^2 = 25 \\ne 2^2 + 3^2 = 13$ to defeat Freshman's Dream permanently."
    },
    whyItMatters: "Equivalent expression questions appear 3 to 5 times on every Enhanced ACT Math exam. Almost every binomial-square question includes the Freshman's Dream distractor (a² + b²) with the middle 2ab term deliberately omitted to catch rushed algebra.",
    intuition: "Squaring a binomial (ax + b) means multiplying (ax + b) by itself, which creates four FOIL products: First, Outer, Inner, and Last. The Outer and Inner products are identical and add up to 2abx rather than disappearing. Only when the two signs are opposite—as in (a - b)(a + b)—do the cross terms cancel. Always factor out any greatest common factor first before factoring a trinomial.",
    keyRule: "$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$ and $a^2 - b^2 = (a-b)(a+b)$. Always factor out the GCF first.",
    steps: [
      "Rewrite $(ax + b)^2$ as $(ax + b)(ax + b)$ if you ever feel rushed.",
      "Multiply First, Outer, Inner, Last and combine the two middle terms into $2abx$.",
      "For factoring, pull out the GCF first, then check difference of squares or trinomial pairs."
    ],
    examples: [
      {
        title: "Worked Example 1: Expanding a Binomial Square",
        mode: "annotated",
        prompt: "Expand $(3x - 4)^2$.",
        promptLatex: "(3x)^2 - 2(3x)(4) + (-4)^2",
        steps: [
          { latex: "9x^2 - 24x + 16", annotation: "Notice the middle term -24x and positive +16." }
        ]
      },
      {
        title: "Worked Example 2: Difference of Squares",
        mode: "predict",
        prompt: "Factor $4x^2 - 25$.",
        promptLatex: "(2x)^2 - 5^2",
        steps: [
          { latex: "(2x - 5)(2x + 5)", annotation: "Opposite signs cancel the middle term cleanly." }
        ]
      }
    ],
    traps: [{ text: "Expanding $(a + b)^2$ as $a^2 + b^2$. Numeric proof: $(3 + 4)^2 = 49$, whereas $3^2 + 4^2 = 25$.", numericProof: "(3 + 4)² = 49 ≠ 9 + 16 = 25" }],
    errorDebugger: {
      prompt: "Find the mistake in expanding $(2x + 5)^2$.",
      lines: ["Line 1: (2x + 5)^2 = (2x)^2 + 5^2", "Line 2: = 4x^2 + 25"],
      errorLineIndex: 0,
      reasons: [
        { label: "Distributed the exponent across addition and dropped the middle 2(2x)(5) = 20x term.", correct: true, feedback: "(2x + 5)² = 4x² + 20x + 25." },
        { label: "Squared 2x as 4x² instead of 2x².", correct: false, feedback: "(2x)² = 4x² is correct." }
      ],
      counterexample: "At x = 2: (2(2) + 5)² = 81, whereas 4(2)² + 25 = 41."
    },
    refresherCard: { title: "FOIL & Factoring Card", bullets: ["(a ± b)² = a² ± 2ab + b² (3 terms!).", "a² - b² = (a - b)(a + b).", "Pull out GCF before factoring any quadratic."] }
  });

  def("U4.S2", "U4", "Solving Quadratics, Discriminant & Root Formulas", {
    microLabId: "U4.M1",
    prereqs: ["U4.S1"],
    whyItMatters: "Enhanced ACT tests quadratics far beyond basic factoring—especially discriminant root-count analysis (b² - 4ac) and Vieta's rapid shortcuts for the sum (-b/a) and product (c/a) of roots without grinding through the full quadratic formula on timed questions.",
    intuition: "Inside the quadratic formula, the discriminant b² - 4ac sits under the square root and completely controls the number of real roots: positive means two distinct real roots, zero means one repeated tangent root, and negative means two complex roots. Meanwhile, expanding a(x - r₁)(x - r₂) proves instantly that the sum of the two roots is always -b/a and their product is always c/a, even when the roots are ugly irrationals or complex numbers.",
    keyRule: "$\\Delta = b^2 - 4ac$ ($>0$: 2 real, $=0$: 1 real, $<0$: 0 real); Vieta's formulas: $r_1 + r_2 = -\\frac{b}{a}$ and $r_1 r_2 = \\frac{c}{a}$.",
    steps: [
      "Move all terms to one side so the equation equals 0: $ax^2 + bx + c = 0$.",
      "Read a, b, c with their signs.",
      "Use $\\Delta = b^2 - 4ac$ for root counts, or $-b/a$ and $c/a$ for sum/product of solutions."
    ],
    examples: [
      {
        title: "Worked Example 1: Discriminant Calculation",
        mode: "annotated",
        prompt: "Find the discriminant of $2x^2 - 5x + 4 = 0$.",
        promptLatex: "(-5)^2 - 4(2)(4) = 25 - 32 = -7",
        steps: [
          { latex: "\\Delta = -7 < 0 \\implies \\text{0 real (2 complex) roots}", annotation: "Always wrap negative b in parentheses: (-5)² = +25." }
        ]
      },
      {
        title: "Worked Example 2: Vieta's Sum of Roots",
        mode: "predict",
        prompt: "Find the sum of all solutions to $3x^2 - 12x + 5 = 0$.",
        promptLatex: "r_1 + r_2 = -\\frac{-12}{3}",
        steps: [
          { latex: "4", annotation: "Instant answer without touching the quadratic formula." }
        ]
      }
    ],
    traps: [{ text: "Dropping the negative sign in Vieta's sum $-b/a$. Numeric proof: $(x - 2)(x - 3) = x^2 - 5x + 6 = 0$ has root sum $2 + 3 = +5 = -(-5)/1$, not $-5$.", numericProof: "2 + 3 = +5 = -(-5)/1" }],
    refresherCard: { title: "Quadratics & Discriminant Card", bullets: ["Δ = b² - 4ac (>0: 2 real, =0: 1 real, <0: 2 complex).", "Sum of roots = -b/a; Product of roots = c/a.", "Set equal to 0 before reading a, b, c."] }
  });

  def("U4.S3", "U4", "Completing the Square & Vertex Form", {
    prereqs: ["U4.S2"],
    contrastCard: {
      title: "Standard Form vs. Vertex Form",
      left: { label: "Standard Form", latex: "y = ax^2 + bx + c", summary: "Axis of symmetry is h = -b/(2a); plug h back into y to get k." },
      right: { label: "Vertex Form", latex: "y = a(x - h)^2 + k", summary: "Vertex is (h, k)—flip the sign inside parentheses, keep the sign outside." },
      takeaway: "In $y = (x - 3)^2 + 5$, the vertex is $(+3, 5)$, not $(-3, 5)$."
    },
    whyItMatters: "Vertex form and completing the square power parabola optimization questions ('maximum height', 'minimum cost') across Algebra and Functions, and the exact same sign-flip mechanics transfer directly to Unit 7 coordinate circle equations on the Enhanced ACT.",
    intuition: "Because a squared expression (x - h)² can never be negative, its smallest possible value is zero, which happens right at x = h. That is why the x-coordinate of the vertex always has the opposite sign of the number inside the parentheses. From standard form, finding h = -b/(2a) and plugging it back in to get k finds the vertex in two lines without memorizing extra formulas.",
    keyRule: "For $y = ax^2 + bx + c$, vertex is $(h, k)$ where $h = -\\frac{b}{2a}$ and $k = f(h)$, giving $y = a(x - h)^2 + k$.",
    steps: [
      "Compute the axis of symmetry $h = -\\frac{b}{2a}$.",
      "Substitute $x = h$ back into the quadratic to compute $k = f(h)$.",
      "Double-check the sign of h inside $(x - h)^2$: positive h appears as $(x - h)$."
    ],
    examples: [
      {
        title: "Worked Example 1: Finding the Vertex",
        mode: "annotated",
        prompt: "Find the vertex of $y = x^2 - 6x + 11$.",
        promptLatex: "h = -\\frac{-6}{2(1)} = 3",
        steps: [
          { latex: "k = 3^2 - 6(3) + 11 = 9 - 18 + 11 = 2", annotation: "Vertex is (3, 2), so y = (x - 3)² + 2." }
        ]
      },
      {
        title: "Worked Example 2: Reading Vertex Form",
        mode: "predict",
        prompt: "What is the vertex of $y = -2(x + 4)^2 - 7$?",
        promptLatex: "x + 4 = x - (-4)",
        steps: [
          { latex: "(-4, -7)", annotation: "Flip sign inside (+4 -> -4), keep sign outside (-7)." }
        ]
      }
    ],
    traps: [{ text: "Flipping the sign of $h$ when reading $(x - h)^2 + k$. Numeric proof: at $x = 3$, $(x - 3)^2 + 5 = 5$ (minimum), whereas at $x = -3$, $(-3 - 3)^2 + 5 = 41$.", numericProof: "x = 3 gives min 5 vs x = -3 gives 41" }],
    errorDebugger: {
      prompt: "Find the mistake in reading the vertex of $y = (x - 5)^2 + 3$.",
      lines: ["Line 1: Compare to a(x - h)^2 + k", "Line 2: See -5 inside and +3 outside", "Line 3: Vertex is (-5, 3)"],
      errorLineIndex: 2,
      reasons: [
        { label: "Forgot to flip the sign inside (x - h)²: the vertex is (+5, 3).", correct: true, feedback: "x = +5 zeros out (x - 5)²." },
        { label: "Forgot to flip the sign of +3.", correct: false, feedback: "The vertical shift k keeps its visible sign." }
      ],
      counterexample: "At x = 5, y = (5 - 5)² + 3 = 3 (the minimum), while at x = -5, y = (-10)² + 3 = 103."
    },
    refresherCard: { title: "Vertex Form Card", bullets: ["h = -b/(2a), k = f(h).", "Vertex form: y = a(x - h)² + k.", "Flip sign inside parentheses, keep sign outside."] }
  });

  def("U4.S4", "U4", "Polynomials: Zeros, Multiplicity & Remainder Theorem", {
    prereqs: ["U4.S2"],
    contrastCard: {
      title: "Factor Theorem vs. Remainder Theorem",
      left: { label: "Remainder Theorem", latex: "P(x) \\div (x - c) \\implies \\text{Rem} = P(c)", summary: "Plug in c (opposite sign of the divisor) to find the exact remainder in 5 seconds." },
      right: { label: "Multiplicity on Graphs", latex: "\\text{Even: Bounce} \\;\\mid\\; \\text{Odd: Cross}", summary: "A factor (x - r)² bounces off the x-axis; (x - r) crosses straight through." },
      takeaway: "Dividing by $(x + 2)$ means evaluating $P(-2)$, never $P(+2)$!"
    },
    whyItMatters: "The Remainder Theorem and polynomial zero-factor correspondence appear frequently in Q25–Q42 on the Enhanced ACT. Recognizing immediately that P(c) equals the exact remainder saves you from wasting two full minutes on error-prone polynomial long division.",
    intuition: "Every polynomial division writes P(x) = (x - c)Q(x) + R. Plugging x = c wipes out the entire (x - c)Q(x) piece, leaving P(c) = R instantly. If P(c) = 0, then (x - c) is an exact factor and c is an x-intercept on the graph. Even multiplicity factors like (x - 3)² never change sign around x = 3, so the curve kisses the axis and bounces back.",
    keyRule: "Remainder of $P(x) \\div (x - c)$ is $P(c)$; $(x - c)$ is a factor iff $P(c) = 0$; even multiplicity bounces, odd crosses.",
    steps: [
      "Set the linear divisor equal to 0 to find the test value c.",
      "Substitute x = c directly into P(x) using parentheses around negatives.",
      "Read the resulting number as the exact remainder."
    ],
    examples: [
      {
        title: "Worked Example 1: Remainder Theorem",
        mode: "annotated",
        prompt: "Find the remainder when $P(x) = 2x^2 - 3x + 5$ is divided by $(x - 2)$.",
        promptLatex: "P(2) = 2(2)^2 - 3(2) + 5",
        steps: [
          { latex: "8 - 6 + 5 = 7", annotation: "Exact remainder is 7—zero long division needed." }
        ]
      },
      {
        title: "Worked Example 2: Negative Divisor Sign",
        mode: "predict",
        prompt: "Find the remainder when $P(x) = x^2 + 4x - 1$ is divided by $(x + 3)$.",
        promptLatex: "x + 3 = 0 \\implies x = -3",
        steps: [
          { latex: "P(-3) = (-3)^2 + 4(-3) - 1 = 9 - 12 - 1 = -4", annotation: "Always plug in the zero of the divisor (-3)." }
        ]
      }
    ],
    traps: [{ text: "Plugging in $+c$ when dividing by $(x + c)$. Numeric proof: for $P(x) = x + 3$ divided by $(x + 3)$, remainder is $P(-3) = 0$, not $P(3) = 6$.", numericProof: "P(-3) = 0 ≠ P(3) = 6" }],
    refresherCard: { title: "Polynomials Card", bullets: ["Dividing P(x) by (x - c) gives remainder P(c).", "(x - c) is a factor iff P(c) = 0.", "Even multiplicity = bounce; odd multiplicity = cross."] }
  });

  def("U4.S5", "U4", "Rational & Radical Equations (Extraneous Roots)", {
    prereqs: ["U1.S3", "U4.S2"],
    contrastCard: {
      title: "Valid Root vs. Extraneous Root",
      left: { label: "Radical Check", latex: "\\sqrt{u} \\ge 0\\text{ always}", summary: "Squaring both sides can invent fake roots where the right side is negative. Always plug back into the original." },
      right: { label: "Rational Check", latex: "\\text{Denominator} \\ne 0", summary: "Multiplying by an LCD can introduce a value that makes a denominator zero—reject it immediately." },
      takeaway: "NEVER select a solution to a radical or rational equation without plugging it back into the ORIGINAL stem."
    },
    whyItMatters: "ACT deliberately engineers radical and rational equations whose algebra produces two solutions—one valid and one extraneous—and places 'both solutions' right next to the true answer. Checking every root takes 4 seconds and protects the point.",
    intuition: "Squaring both sides of an equation is not reversible: -3 does not equal +3, yet (-3)² equals (+3)². That is why squaring √(x + 3) = x - 3 can create a ghost solution like x = 1 where the right side is -2. Because the principal square root symbol √ always outputs a nonnegative number, any candidate that makes the other side negative—or zeros a denominator—must be rejected immediately.",
    keyRule: "Principal $\\sqrt{u} \\ge 0$ always; denominators $\\ne 0$. Always substitute every algebraic candidate back into the ORIGINAL equation.",
    steps: [
      "Note domain exclusions first (denominators ≠ 0; isolated √(...) must equal a value ≥ 0).",
      "Clear denominators or square both sides to solve the resulting polynomial.",
      "Substitute EVERY candidate root back into the original equation and cross out extraneous roots.",
      "If every candidate fails, the answer is no real solution (∅)."
    ],
    examples: [
      {
        title: "Worked Example 1: Rejecting an Extraneous Root",
        mode: "annotated",
        prompt: "Solve $\\sqrt{x + 3} = x - 3$.",
        promptLatex: "x + 3 = (x - 3)^2 \\implies x^2 - 7x + 6 = 0",
        steps: [
          { latex: "(x - 6)(x - 1) = 0 \\implies x = 6\\text{ or }x = 1", annotation: "Algebra yields two candidates." },
          { latex: "x = 1: \\sqrt{4} = 2 \\ne -2 \\;(\\text{reject}); \\quad x = 6: \\sqrt{9} = 3 \\;(\\text{valid})", annotation: "Only x = 6 is valid." }
        ]
      },
      {
        title: "Worked Example 2: Instant No Solution (∅)",
        mode: "predict",
        prompt: "Solve $\\sqrt{x + 5} = -4$.",
        promptLatex: "\\sqrt{x + 5} \\ge 0 > -4",
        steps: [
          { latex: "\\varnothing\\text{ (No real solution)}", annotation: "Stop in 2 seconds—a principal square root is never negative." }
        ]
      }
    ],
    traps: [{ text: "Keeping both roots after squaring. Numeric proof: in $\\sqrt{x+3} = x - 3$, $x = 1$ gives $\\sqrt{4} = 2 \\ne 1 - 3 = -2$.", numericProof: "√4 = 2 ≠ -2 (x = 1 is extraneous)" }],
    errorDebugger: {
      prompt: "Find the mistake in solving $\\sqrt{x + 2} = x - 4$.",
      lines: ["Line 1: x + 2 = x^2 - 8x + 16", "Line 2: x^2 - 9x + 14 = 0 -> (x - 7)(x - 2) = 0", "Line 3: Both x = 2 and x = 7 are solutions"],
      errorLineIndex: 2,
      reasons: [
        { label: "Failed to check x = 2 in the original equation (2 - 4 = -2 < 0, extraneous).", correct: true, feedback: "Only x = 7 is valid because √9 = 3 = 7 - 4." },
        { label: "Factored x² - 9x + 14 incorrectly.", correct: false, feedback: "(x - 7)(x - 2) = x² - 9x + 14 is factored correctly." }
      ],
      counterexample: "At x = 2: LHS = √(2 + 2) = +2, while RHS = 2 - 4 = -2."
    },
    refresherCard: { title: "Extraneous Roots Card", bullets: ["Principal √(...) is ALWAYS ≥ 0.", "Check every root in the ORIGINAL equation.", "Reject any root that zeros a denominator or makes √(...) negative."] }
  });

  def("U4.S6", "U4", "Arithmetic/Geometric Sequences & Binomial Patterns", {
    microLabId: "U4.M2",
    prereqs: ["U3.S3"],
    hasWordScaffold: true,
    whyItMatters: "Arithmetic and geometric sequences show up consistently in the back half of the ACT. The classic trap is using n steps instead of (n - 1) steps when jumping from the 1st term to the nth term.",
    intuition: "Count on your fingers from the 1st term to the 4th term: you take 3 jumps, not 4. That single boundary insight explains why both sequence formulas use (n - 1): arithmetic adds (n - 1) copies of d, and geometric multiplies by (n - 1) copies of r. Always verify your formula at n = 1—if it returns the first term, your exponent or step count is guaranteed right.",
    keyRule: "Arithmetic: $a_n = a_1 + (n - 1)d$; Geometric: $g_n = g_1 \\cdot r^{n-1}$.",
    steps: [
      "Check whether the sequence adds a constant difference d (arithmetic) or multiplies by a constant ratio r (geometric).",
      "Identify a₁ (at n = 1) and count (n - 1) steps to reach term n.",
      "Sanity-check your formula by plugging in n = 1."
    ],
    examples: [
      {
        title: "Worked Example 1: Arithmetic nth Term",
        mode: "annotated",
        prompt: "Find the 20th term of the arithmetic sequence $7, 12, 17, \\dots$",
        promptLatex: "a_{20} = 7 + (20 - 1)(5)",
        steps: [
          { latex: "7 + 19(5) = 7 + 95 = 102", annotation: "19 steps of +5 separate term 1 from term 20." }
        ]
      },
      {
        title: "Worked Example 2: Geometric nth Term",
        mode: "predict",
        prompt: "Find the 6th term of the geometric sequence $3, 6, 12, \\dots$",
        promptLatex: "g_6 = 3 \\cdot 2^{6 - 1}",
        steps: [
          { latex: "3 \\cdot 2^5 = 3(32) = 96", annotation: "Use exponent 6 - 1 = 5." }
        ]
      }
    ],
    traps: [{ text: "Using $nd$ instead of $(n-1)d$. Numeric proof: for $a_1 = 5, d = 3$, the 1st term is $5 + 0(3) = 5$, whereas $5 + 1(3) = 8$ is already the 2nd term.", numericProof: "n = 1: a₁ + 0·d = 5 ≠ 5 + 3 = 8" }],
    refresherCard: { title: "Sequences Card", bullets: ["Arithmetic: a_n = a₁ + (n - 1)d.", "Geometric: g_n = g₁ · r^(n - 1).", "Boundary test: plug in n = 1 to verify you get the first term."] }
  });

  // ---- UNIT 5 (6 Skills) ----

  def("U5.S1", "U5", "Function Notation, Graphs & Domain/Range", {
    prereqs: ["U3.S3"],
    contrastCard: {
      title: "Domain Restrictions (Real Numbers)",
      left: { label: "Fraction Denominator", latex: "\\frac{1}{g(x)} \\implies g(x) \\ne 0", summary: "Exclude any x-value that makes a denominator equal to zero." },
      right: { label: "Even Root in Denominator", latex: "\\frac{1}{\\sqrt{x - k}} \\implies x > k", summary: "Radicand must be strictly POSITIVE (> 0) so it is both real and nonzero." },
      takeaway: "Wrap negative inputs in parentheses when evaluating $f(x)$: $f(-3)$ squares $(-3)^2 = +9$."
    },
    whyItMatters: "Function evaluation and domain restrictions form the backbone of the 8-item Functions domain on the Enhanced ACT. Modern ACT forms also feature two-part verification stems asking for both the domain interval and the exact mathematical justification.",
    intuition: "A function is a machine that assigns exactly one output y to each allowed input x (passing the vertical line test). Two things can break a real-valued function machine: dividing by zero and taking an even root of a negative number. When a square root sits in the denominator, both rules combine at once—forcing the inside expression to be strictly greater than zero.",
    keyRule: "Evaluate $f(a)$ with parentheses around $a$; domain excludes denominators $= 0$ and even radicands $< 0$.",
    steps: [
      "For evaluation, substitute the input with parentheses everywhere x appears.",
      "For domain, list every denominator (≠ 0) and every even radical (≥ 0).",
      "Combine overlapping restrictions (square root in denominator -> strictly > 0)."
    ],
    examples: [
      {
        title: "Worked Example 1: Negative Input Evaluation",
        mode: "annotated",
        prompt: "If $f(x) = 2x^2 - 3x$, find $f(-2)$.",
        promptLatex: "f(-2) = 2(-2)^2 - 3(-2)",
        steps: [
          { latex: "2(4) + 6 = 14", annotation: "Parentheses ensure (-2)² = +4 and -3(-2) = +6." }
        ]
      },
      {
        title: "Worked Example 2: Combined Domain Rule",
        mode: "predict",
        prompt: "Find the domain of $f(x) = \\frac{1}{\\sqrt{x - 5}}$.",
        promptLatex: "x - 5 > 0",
        steps: [
          { latex: "x > 5", annotation: "x = 5 gives √0 = 0 in the denominator, so ≥ 5 is wrong." }
        ]
      }
    ],
    traps: [{ text: "Writing $x \\ge k$ for $\\frac{1}{\\sqrt{x - k}}$. Numeric proof: at $x = k$, $\\frac{1}{\\sqrt{0}} = \\frac{1}{0}$ is undefined.", numericProof: "x = k gives 1/0 (undefined)" }],
    refresherCard: { title: "Functions & Domain Card", bullets: ["Wrap negative inputs in parentheses: (-3)² = +9.", "Denominator ≠ 0; even radicand ≥ 0.", "Even root in denominator -> strictly > 0."] }
  });

  def("U5.S2", "U5", "Composite & Inverse Functions", {
    prereqs: ["U5.S1"],
    contrastCard: {
      title: "Composite Order vs. Inverse Verification",
      left: { label: "Composition f(g(x))", latex: "\\text{Inner } g(x) \\text{ FIRST}", summary: "Always evaluate from the inside out: compute g(a), then plug that number into f." },
      right: { label: "Inverse Test", latex: "f(g(x)) = x \\text{ and } g(f(x)) = x", summary: "Two functions are inverses iff their composition collapses to x (NOT product = 1)." },
      takeaway: "To find $f^{-1}(x)$, swap $x$ and $y$ and solve for $y$; geometrically, inverses reflect across $y = x$."
    },
    whyItMatters: "Enhanced ACT regularly includes both numeric composition f(g(a)) and two-part conceptual verification stems asking whether two given functions are inverses and why. Knowing the exact inside-out order and the composition test f(g(x)) = x secures both formats quickly.",
    intuition: "Composition chains two function machines in sequence: the output of the inner machine feeds directly into the outer machine. An inverse function simply runs the machine in reverse, undoing every operation so f(g(x)) returns your original starting input x. Do not confuse an inverse function with a reciprocal—inverses compose to x, they do not multiply to 1.",
    keyRule: "Evaluate $f(g(a))$ inside-out. $f$ and $g$ are inverses iff $f(g(x)) = x$ and $g(f(x)) = x$.",
    steps: [
      "For f(g(a)), evaluate the inner value b = g(a) first, then compute f(b).",
      "To find f⁻¹(x), write y = f(x), swap x and y, and isolate y.",
      "To verify inverses, confirm f(g(x)) = x (or test with a concrete number like x = 3)."
    ],
    examples: [
      {
        title: "Worked Example 1: Inside-Out Composition",
        mode: "annotated",
        prompt: "If $f(x) = 3x - 2$ and $g(x) = x + 4$, find $f(g(2))$.",
        promptLatex: "g(2) = 6 \\implies f(6) = 3(6) - 2",
        steps: [
          { latex: "f(6) = 16", annotation: "Notice g(f(2)) = g(4) = 8 ≠ 16—order matters!" }
        ]
      },
      {
        title: "Worked Example 2: Verifying Inverses",
        mode: "predict",
        prompt: "Verify whether $f(x) = 4x - 5$ and $g(x) = \\frac{x + 5}{4}$ are inverses.",
        promptLatex: "f(g(x)) = 4\\left(\\frac{x+5}{4}\\right) - 5",
        steps: [
          { latex: "(x + 5) - 5 = x \\implies \\text{Yes, inverses!}", annotation: "Both compositions simplify cleanly to x." }
        ]
      }
    ],
    traps: [{ text: "Evaluating $g(f(a))$ instead of $f(g(a))$. Numeric proof: for $f(x)=2x, g(x)=x+3$, $f(g(1)) = 8$ while $g(f(1)) = 5$.", numericProof: "f(g(1)) = 8 ≠ g(f(1)) = 5" }],
    refresherCard: { title: "Composite & Inverse Card", bullets: ["f(g(a)): inner g(a) first, outer f second.", "Find f⁻¹(x): swap x and y, solve for y.", "Inverse verification: f(g(x)) = x and g(f(x)) = x."] }
  });

  def("U5.S3", "U5", "Function Transformations (Shifts, Stretches, Flips)", {
    microLabId: "U5.M1",
    prereqs: ["U5.S1"],
    whyItMatters: "Horizontal and vertical shifts appear across parabolas, absolute value graphs, trigonometric waves, and general f(x) diagrams on the Enhanced ACT. Flipping the horizontal shift direction inside f(x - h) is one of the top five ACT distractors.",
    intuition: "Everything inside the parentheses acts on x BEFORE the function runs, so it behaves opposite to your intuition: to get the same output as f(0), the input to f(x - 3) must be x = +3, shifting the whole graph 3 units to the right. Everything outside the parentheses acts on the output y directly, so +2 lifts the graph 2 units up and a leading minus sign flips it vertically across the x-axis.",
    keyRule: "In $a\\cdot f(x - h) + k$: $(x - h)$ shifts RIGHT $h$, $(x + h)$ shifts LEFT $h$, $+k$ shifts UP $k$, $-f(x)$ reflects across the $x$-axis.",
    steps: [
      "Read horizontal shift inside parentheses with OPPOSITE sign: x - h -> right h.",
      "Read vertical shift outside parentheses with SAME sign: +k -> up k.",
      "Track a single anchor point (like the vertex (0,0) moving to (h, k)) to verify."
    ],
    examples: [
      {
        title: "Worked Example 1: Shifting a General Graph",
        mode: "annotated",
        prompt: "Shift $y = f(x)$ right 4 units and down 3 units.",
        promptLatex: "y = f(x - 4) - 3",
        steps: [
          { latex: "\\text{Right } 4 \\to (x - 4), \\quad \\text{Down } 3 \\to -3", annotation: "Anchor point (0,0) moves to (4, -3)." }
        ]
      },
      {
        title: "Worked Example 2: Left Shift Check",
        mode: "predict",
        prompt: "Describe the shift from $y = x^2$ to $y = (x + 5)^2 + 2$.",
        promptLatex: "x + 5 = x - (-5)",
        steps: [
          { latex: "\\text{Left } 5, \\text{ Up } 2", annotation: "Vertex moves from (0,0) to (-5, 2)." }
        ]
      }
    ],
    traps: [{ text: "Shifting $f(x - h)$ left instead of right. Numeric proof: $y = (x - 3)^2$ hits $0$ at $x = +3$ (right), not $x = -3$.", numericProof: "(3 - 3)² = 0 confirms right shift" }],
    errorDebugger: {
      prompt: "Find the error in writing the equation of $y = f(x)$ shifted left 3 and up 6.",
      lines: ["Line 1: Left 3 means subtract 3 inside -> f(x - 3)", "Line 2: Up 6 means add 6 outside -> + 6", "Line 3: y = f(x - 3) + 6"],
      errorLineIndex: 0,
      reasons: [
        { label: "Horizontal shifts are opposite the visible sign: left 3 is f(x + 3), not f(x - 3).", correct: true, feedback: "y = f(x + 3) + 6 moves (0,0) to (-3, 6)." },
        { label: "Up 6 should be - 6.", correct: false, feedback: "Vertical shifts match their visible sign (+6)." }
      ],
      counterexample: "For f(x) = x², (x + 3)² + 6 has vertex (-3, 6) (left 3, up 6)."
    },
    refresherCard: { title: "Transformations Card", bullets: ["Inside (x - h): right h; (x + h): left h.", "Outside +k: up k; -k: down k.", "Verify by tracking the anchor point (0, 0) -> (h, k)."] }
  });

  def("U5.S4", "U5", "Piecewise, Step & Asymptotic Functions", {
    prereqs: ["U5.S1"],
    contrastCard: {
      title: "Vertical vs. Horizontal Asymptotes",
      left: { label: "Vertical Asymptote", latex: "\\text{Denominator} = 0 \\implies x = h", summary: "A vertical line x = h where the simplified rational function blows up." },
      right: { label: "Horizontal Asymptote", latex: "y = \\frac{a}{c}\\text{ (equal degrees)}", summary: "When numerator and denominator have the same degree, divide leading coefficients." },
      takeaway: "Vertical asymptotes are $x = c$; horizontal asymptotes are $y = c$."
    },
    whyItMatters: "Piecewise boundary evaluations, step-cost models, and rational function vertical or horizontal asymptotes appear regularly in the middle-to-upper Enhanced ACT score bands. Both item families rely on crisp, disciplined boundary and denominator checks that prevent careless sign flips.",
    intuition: "A piecewise function is simply a set of if-else rules: before plugging in x, check which condition captures your input—especially right on the boundary where ≤ includes the point and < does not. For rational functions, vertical asymptotes occur where the simplified denominator equals zero, while horizontal asymptotes describe end behavior as x grows huge.",
    keyRule: "Piecewise: check the inclusive inequality ($\\le$ vs. $<$). Rational: vertical asymptote at denominator $= 0$ ($x = h$); equal-degree horizontal asymptote at $y = a/c$.",
    steps: [
      "For piecewise functions, test the input against each branch's inequality before computing.",
      "For vertical asymptotes, simplify common factors and set the denominator equal to 0.",
      "Confirm vertical lines use x = c and horizontal lines use y = c."
    ],
    examples: [
      {
        title: "Worked Example 1: Piecewise Boundary",
        mode: "annotated",
        prompt: "If $f(x) = 2x + 1$ for $x \\le 3$ and $x^2 - 4$ for $x > 3$, find $f(3)$.",
        promptLatex: "3 \\le 3 \\implies f(3) = 2(3) + 1",
        steps: [
          { latex: "f(3) = 7", annotation: "Use ONLY the branch containing ≤ 3." }
        ]
      },
      {
        title: "Worked Example 2: Vertical Asymptote",
        mode: "predict",
        prompt: "Find the vertical asymptote of $y = \\frac{3x + 1}{x + 4}$.",
        promptLatex: "x + 4 = 0",
        steps: [
          { latex: "x = -4", annotation: "Denominator zero gives vertical line x = -4." }
        ]
      }
    ],
    traps: [{ text: "Writing $y = h$ for a vertical asymptote or $x = +4$ for denominator $(x + 4)$. Numeric proof: $x = -4$ makes $-4 + 4 = 0$, whereas $x = 4$ gives $8$.", numericProof: "-4 + 4 = 0 ≠ 4 + 4 = 8" }],
    refresherCard: { title: "Piecewise & Asymptotes Card", bullets: ["Piecewise: match ≤ vs < at boundary points.", "Vertical asymptote: simplified denominator = 0 (x = h).", "Horizontal asymptote (equal degree): ratio of leading coefficients (y = a/c)."] }
  });

  def("U5.S5", "U5", "Exponential Growth/Decay & Common-Base Solving", {
    prereqs: ["U1.S3", "U2.S3"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Linear vs. Exponential Growth",
      left: { label: "Linear (+ constant)", latex: "y = P_0 + mt", summary: "Adds the same fixed amount every period." },
      right: { label: "Exponential (× constant)", latex: "y = P_0(1 \\pm r)^t", summary: "Multiplies by the same constant factor (1 ± r) every period." },
      takeaway: "An $8\\%$ growth rate uses base $1.08$, NEVER $0.08$."
    },
    whyItMatters: "Enhanced ACT tests exponential models both procedurally (common-base solving like 2^(2x+1) = 8^3) and conceptually through two-part verification stems that ask you to distinguish linear constant-addition models from exponential constant-multiplier growth or decay models across real-world scenarios.",
    intuition: "When a quantity changes by a fixed percentage every year, each year's increase applies to a larger base, so it multiplies by (1 + r) repeatedly—defining an exponential function. For common-base equations, rewriting 8 as 2³ or 9 as 3² exposes matching bases so you can immediately drop the bases and solve a simple linear equation in the exponents.",
    keyRule: "$A(t) = P(1 \\pm r)^{t/k}$; if $b^{f(x)} = b^{g(x)}$ ($b>0, b\\ne 1$), then $f(x) = g(x)$.",
    steps: [
      "Identify whether the story adds a fixed amount (linear) or multiplies by a constant percent/ratio (exponential).",
      "Build the growth/decay base as (1 + r) for growth or (1 - r) for decay.",
      "For common-base equations, rewrite the larger base as a power of the smaller base, multiply exponents, and equate."
    ],
    examples: [
      {
        title: "Worked Example 1: Common-Base Solving",
        mode: "annotated",
        prompt: "Solve $2^{2x + 1} = 8^3$.",
        promptLatex: "2^{2x + 1} = (2^3)^3 = 2^9",
        steps: [
          { latex: "2x + 1 = 9 \\implies x = 4", annotation: "Rewrite 8 as 2³ and multiply exponents (3 × 3 = 9)." }
        ]
      },
      {
        title: "Worked Example 2: Growth Base",
        mode: "predict",
        prompt: "Write the model for 500 deer growing by 12% per year for $t$ years.",
        promptLatex: "P(t) = 500(1 + 0.12)^t",
        steps: [
          { latex: "P(t) = 500(1.12)^t", annotation: "Use 1.12, not 0.12." }
        ]
      }
    ],
    traps: [{ text: "Using $r$ instead of $1 + r$ as the exponential base. Numeric proof: $500(0.12)^1 = 60$ (massive decay!) vs. $500(1.12)^1 = 560$ (+12% growth).", numericProof: "500(0.12) = 60 vs 500(1.12) = 560" }],
    refresherCard: { title: "Exponentials Card", bullets: ["Constant % change = exponential: P(1 ± r)^t.", "Growth uses (1 + r); decay uses (1 - r).", "Common-base: rewrite both sides with the same base, then equate exponents."] }
  });

  def("U5.S6", "U5", "Logarithms: Definition, Laws & Log Equations", {
    microLabId: "U5.M2",
    prereqs: ["U5.S5"],
    whyItMatters: "Logarithms appear 1 to 2 times in Q30–Q45 on almost every Enhanced ACT Math exam. Converting cleanly between logarithmic and exponential form turns intimidating log expressions and equations into simple mental powers in just a few seconds.",
    intuition: "A logarithm is simply a question about an exponent: log base b of x asks 'what power of b produces x?' Writing the loop rule log_b(x) = y <=> b^y = x keeps the base b anchored as the base on both sides. Product, quotient, and power log laws mirror exponent laws directly, and the argument inside any logarithm must always stay strictly positive.",
    keyRule: "$\\log_b(x) = y \\iff b^y = x$ ($x > 0$); $\\log(AB) = \\log A + \\log B$; $\\log(A/B) = \\log A - \\log B$; $\\log(A^p) = p\\log A$.",
    steps: [
      "Read log_b(x) = y as 'b to the power y equals x'.",
      "Convert log equations to exponential form b^y = x using the loop rule.",
      "Verify that every solution keeps the inside of every logarithm strictly positive (x > 0)."
    ],
    examples: [
      {
        title: "Worked Example 1: Direct Log Evaluation",
        mode: "annotated",
        prompt: "Evaluate $\\log_3(81)$.",
        promptLatex: "3^y = 81 = 3^4",
        steps: [
          { latex: "\\log_3(81) = 4", annotation: "3 raised to the 4th power equals 81." }
        ]
      },
      {
        title: "Worked Example 2: Solving a Log Equation",
        mode: "predict",
        prompt: "Solve $\\log_2(x) = 5$.",
        promptLatex: "x = 2^5",
        steps: [
          { latex: "x = 32", annotation: "Base 2 stays the base; 5 becomes the exponent." }
        ]
      }
    ],
    traps: [{ text: "Swapping base and exponent or dividing $x/b$. Numeric proof: $\\log_2(16) = 4$ ($2^4=16$), not $16/2 = 8$.", numericProof: "2⁴ = 16 -> log₂(16) = 4 ≠ 8" }],
    errorDebugger: {
      prompt: "Find the mistake in solving $\\log_4(x) = 3$.",
      lines: ["Line 1: Convert log_4(x) = 3 to exponential form", "Line 2: x = 3^4", "Line 3: x = 81"],
      errorLineIndex: 1,
      reasons: [
        { label: "Swapped base 4 and exponent 3: it must be x = 4³ = 64.", correct: true, feedback: "The subscript base (4) ALWAYS remains the base in exponential form." },
        { label: "Computed 3⁴ incorrectly.", correct: false, feedback: "3⁴ = 81 is right, but the setup should be 4³." }
      ],
      counterexample: "log₄(64) = 3 because 4³ = 64, whereas 4³ ≠ 81."
    },
    refresherCard: { title: "Logarithms Card", bullets: ["log_b(x) = y <=> b^y = x (base stays base!).", "Product -> add logs; Quotient -> subtract logs; Power -> pull out front.", "Domain check: argument inside log must be > 0."] }
  });

  // ---- UNIT 6 (6 Skills) ----

  def("U6.S1", "U6", "Parallel Lines, Transversals & Angle Chasing", {
    microLabId: "U6.M1",
    prereqs: ["U3.S1"],
    whyItMatters: "Parallel-line transversal diagrams are among the fastest points in Enhanced ACT Geometry. Remembering that a straight transversal across parallel lines creates only two distinct angle measures—acute and obtuse summing to 180 degrees—eliminates slow angle-name confusion.",
    intuition: "Whenever one straight transversal slices two parallel lines, all four acute angles are identical and all four obtuse angles are identical, and any acute plus any obtuse adds to 180 degrees. When an ACT diagram bends in a zig-zag 'crook' between two parallel lines, drawing a single auxiliary parallel line right through the corner splits it into two instant alternate-interior pairs.",
    keyRule: "Parallel lines + transversal: all acute angles $= \\theta$, all obtuse angles $= 180^\\circ - \\theta$; co-interior angles sum to $180^\\circ$.",
    steps: [
      "Confirm the stem states the lines are parallel (never assume from a sketch).",
      "Classify the target angle as congruent (= θ) or supplementary (= 180° - θ).",
      "For bent crook angles between parallel lines, draw an auxiliary parallel line through the vertex."
    ],
    examples: [
      {
        title: "Worked Example 1: Co-Interior Supplementary Pair",
        mode: "annotated",
        prompt: "Two parallel lines are cut by a transversal with acute angle $58^\\circ$. Find the co-interior obtuse angle.",
        promptLatex: "180^\\circ - 58^\\circ = 122^\\circ",
        steps: [
          { latex: "122^\\circ", annotation: "Same-side interior angles are supplementary." }
        ]
      },
      {
        title: "Worked Example 2: Alternate Interior Pair",
        mode: "predict",
        prompt: "If an acute angle on parallel lines is $64^\\circ$, find its alternate interior angle.",
        promptLatex: "\\theta = 64^\\circ",
        steps: [
          { latex: "64^\\circ", annotation: "Alternate interior angles are congruent." }
        ]
      }
    ],
    traps: [{ text: "Setting co-interior angles equal or subtracting from $90^\\circ$. Numeric proof: $58^\\circ + 122^\\circ = 180^\\circ$, not $90^\\circ$.", numericProof: "58° + 122° = 180° ≠ 90°" }],
    refresherCard: { title: "Parallel Lines Card", bullets: ["Only two angle values exist: θ and 180° - θ.", "Corresponding & alternate interior = equal; co-interior = sum to 180°.", "Draw an auxiliary parallel line to split crook angles."] }
  });

  def("U6.S2", "U6", "Triangles: Angle Sum, Isosceles & Side Bounds", {
    prereqs: ["U6.S1"],
    contrastCard: {
      title: "Isosceles Base Angles vs. Triangle Inequality",
      left: { label: "Isosceles Triangles", latex: "\\text{Vertex} + 2(\\text{Base}) = 180^\\circ", summary: "Equal sides lie opposite equal angles. Check whether the given angle is the vertex or a base angle." },
      right: { label: "Triangle Inequality", latex: "|a - b| < c < a + b", summary: "The third side c must be STRICTLY between the difference and the sum of the other two sides." },
      takeaway: "In $\\triangle ABC$, if $\\overline{AB} \\cong \\overline{AC}$, then $\\angle B \\cong \\angle C$ (opposite the congruent sides)."
    },
    whyItMatters: "Triangle interior angle chasing, isosceles base-angle properties, exterior angles, and strict triangle inequality bounds are tested repeatedly across Q5–Q30 on the Enhanced ACT. Sketching the figure and marking congruent sides immediately stops vertex-versus-base angle swaps.",
    intuition: "Every triangle's three interior angles add to 180 degrees, and an exterior angle equals the sum of the two remote interior angles. In an isosceles triangle, the two equal sides act like arrows pointing directly at the two equal base angles. For side lengths, the shortest path between two points is a straight line, forcing any third side c to be strictly smaller than a + b and strictly larger than |a - b|.",
    keyRule: "Interior sum $= 180^\\circ$; exterior angle $= \\text{sum of 2 remote interior angles}$; side bounds $|a - b| < c < a + b$.",
    steps: [
      "Sketch the triangle and mark congruent sides with tick marks.",
      "Match equal angles directly opposite the equal sides.",
      "Apply 180° interior sum or strict bounds |a - b| < c < a + b."
    ],
    examples: [
      {
        title: "Worked Example 1: Isosceles Base Angle",
        mode: "annotated",
        prompt: "In $\\triangle ABC$, $AB = AC$ and $m\\angle A = 48^\\circ$. Find $m\\angle B$.",
        promptLatex: "48^\\circ + 2B = 180^\\circ",
        steps: [
          { latex: "2B = 132^\\circ \\implies B = 66^\\circ", annotation: "∠A is the vertex angle between equal sides AB and AC." }
        ]
      },
      {
        title: "Worked Example 2: Triangle Inequality Bounds",
        mode: "predict",
        prompt: "Two sides of a triangle have lengths 5 and 9. Find the strict range for the third side $c$.",
        promptLatex: "|9 - 5| < c < 9 + 5",
        steps: [
          { latex: "4 < c < 14", annotation: "Neither 4 nor 14 can form a triangle—strict inequalities only." }
        ]
      }
    ],
    traps: [{ text: "Forgetting to divide $(180^\\circ - \\text{vertex})$ by $2$. Numeric proof: with vertex $48^\\circ$, each base angle is $66^\\circ$, not $132^\\circ$.", numericProof: "(180 - 48)/2 = 66° ≠ 132°" }],
    refresherCard: { title: "Triangles Card", bullets: ["Interior angles sum to 180°.", "Isosceles: equal sides are opposite equal angles.", "Triangle inequality: |a - b| < c < a + b (strict!)."] }
  });

  def("U6.S3", "U6", "Congruence, Similarity & 1D/2D/3D Scale Factors", {
    prereqs: ["U2.S1", "U6.S2"],
    contrastCard: {
      title: "1D Length vs. 2D Area vs. 3D Volume Scaling",
      left: { label: "1D Linear Scale", latex: "\\text{Length, Perimeter} \\times k", summary: "Sides, heights, radii, and perimeters scale directly by k." },
      right: { label: "2D Area & 3D Volume", latex: "\\text{Area} \\times k^2, \\quad \\text{Volume} \\times k^3", summary: "Squaring both dimensions scales area by k²; cubing scales volume by k³." },
      takeaway: "Tripling every side ($k=3$) multiplies area by $3^2 = 9$ and volume by $3^3 = 27$."
    },
    whyItMatters: "Similarity proportions and 1D/2D/3D scale factor traps appear on almost every Enhanced ACT form, spanning similar triangles, circles, and 3D solids. Forgetting to square k for area (or cube k for volume) is a guaranteed built-in distractor.",
    intuition: "Draw a 1 by 1 square (area 1) and double every side to make a 2 by 2 square: four small squares fit neatly inside, proving the area jumped by 2² = 4 rather than 2. That exact geometric law holds for EVERY similar 2D shape—triangles, circles, and polygons—and extends to k³ for every 3D solid's volume whenever all linear dimensions scale by k.",
    keyRule: "If linear scale factor is $k$, then perimeter scales by $k$, area scales by $k^2$, and volume scales by $k^3$.",
    steps: [
      "Identify the linear scale factor k = (new length) / (old length).",
      "Check whether the target is 1D (length/perimeter -> k), 2D (area -> k²), or 3D (volume -> k³).",
      "Multiply the original measurement by k, k², or k³ accordingly."
    ],
    examples: [
      {
        title: "Worked Example 1: Area Scaling",
        mode: "annotated",
        prompt: "Similar triangle sides are scaled by $k = 3$. If the small area is 12 in², find the large area.",
        promptLatex: "12 \\times 3^2 = 12 \\times 9 = 108",
        steps: [
          { latex: "108\\text{ in}^2", annotation: "Square k = 3 to get area factor 9." }
        ]
      },
      {
        title: "Worked Example 2: Volume Scaling",
        mode: "predict",
        prompt: "Doubling the radius and height of a cylinder ($k = 2$) multiplies its volume by what factor?",
        promptLatex: "k^3 = 2^3",
        steps: [
          { latex: "8", annotation: "3D volume scales by k³ = 8." }
        ]
      }
    ],
    traps: [{ text: "Multiplying area by $k$ instead of $k^2$. Numeric proof: scaling a $10\\text{ in}^2$ triangle by $k = 3$ gives $90\\text{ in}^2$, not $30\\text{ in}^2$.", numericProof: "10 × 3² = 90 ≠ 10 × 3 = 30" }],
    errorDebugger: {
      prompt: "Find the mistake in scaling the area of a polygon by linear factor $k = 4$.",
      lines: ["Line 1: Original area = 15 sq cm, linear scale factor k = 4", "Line 2: New area = 15 × 4", "Line 3: New area = 60 sq cm"],
      errorLineIndex: 1,
      reasons: [
        { label: "Used linear scale factor k = 4 instead of area factor k² = 16.", correct: true, feedback: "New area = 15 × 4² = 15 × 16 = 240 sq cm." },
        { label: "Multiplied 15 × 4 incorrectly.", correct: false, feedback: "15 × 4 = 60, but area requires k²." }
      ],
      counterexample: "A 3×5 rectangle (area 15) scaled by 4 becomes 12×20 (area 240, not 60)."
    },
    refresherCard: { title: "Scale Factors Card", bullets: ["Length / Perimeter: × k.", "Area / Surface Area: × k².", "Volume: × k³."] }
  });

  def("U6.S4", "U6", "Pythagorean Triples & Special Right Triangles", {
    prereqs: ["REF.RIGHT_TRI"],
    contrastCard: {
      title: "Special Right Triangles & Classic Triples",
      left: { label: "45°-45°-90° & 30°-60°-90°", latex: "x:x:x\\sqrt{2} \\;\\mid\\; x:x\\sqrt{3}:2x", summary: "Square diagonal creates 45-45-90; equilateral triangle altitude creates 30-60-90." },
      right: { label: "Pythagorean Triples", latex: "3\\text{-}4\\text{-}5,\\; 5\\text{-}12\\text{-}13,\\; 8\\text{-}15\\text{-}17,\\; 7\\text{-}24\\text{-}25", summary: "Memorize these 4 triples and their multiples (6-8-10, 9-12-15, 10-24-26) for 5-second solutions." },
      takeaway: "Always confirm the longest side is the hypotenuse opposite the $90^\\circ$ angle!"
    },
    whyItMatters: "Pythagorean triples and special right triangles appear everywhere on the Enhanced ACT—plane geometry, coordinate distance, circle chords, and right-triangle trigonometry. Spotting a scaled 5-12-13 triple or 30-60-90 ratio saves 30 seconds on every right-triangle problem.",
    intuition: "ACT geometry writers love clean answers, so they build right triangles out of four famous integer triples and two special angle templates. Recognizing 15-20-25 as 5 × (3-4-5) lets you write down the missing side instantly without squaring big numbers. Just verify which side sits opposite the right angle—legs 3 and 5 do NOT make a 3-4-5 triangle because 5 would have to be the hypotenuse.",
    keyRule: "Triples: $3\\text{-}4\\text{-}5, 5\\text{-}12\\text{-}13, 8\\text{-}15\\text{-}17, 7\\text{-}24\\text{-}25$; $45\\text{-}45\\text{-}90 \\to x:x:x\\sqrt{2}$; $30\\text{-}60\\text{-}90 \\to x:x\\sqrt{3}:2x$.",
    steps: [
      "Identify the hypotenuse (always opposite the 90° angle).",
      "Divide given sides by their GCF to spot a classic triple.",
      "For 30°-60°-90° or 45°-45°-90°, match the given side to x, x√2, x√3, or 2x."
    ],
    examples: [
      {
        title: "Worked Example 1: Scaled Triple",
        mode: "annotated",
        prompt: "A right triangle has legs 10 and 24. Find the hypotenuse.",
        promptLatex: "2 \\times (5\\text{-}12\\text{-}13) = 10\\text{-}24\\text{-}26",
        steps: [
          { latex: "c = 26", annotation: "Factor out 2 to spot 5-12-13 immediately." }
        ]
      },
      {
        title: "Worked Example 2: 30°-60°-90° Leg",
        mode: "predict",
        prompt: "In a 30°-60°-90° triangle, the side opposite 30° is 7. Find the side opposite 60°.",
        promptLatex: "x = 7 \\implies x\\sqrt{3}",
        steps: [
          { latex: "7\\sqrt{3}", annotation: "Ratio is x : x√3 : 2x." }
        ]
      }
    ],
    traps: [{ text: "Mixing up $x\\sqrt{2}$ and $x\\sqrt{3}$. Numeric proof: a square's diagonal is $s\\sqrt{2}$ (two $45^\\circ$ angles), while a $30\\text{-}60\\text{-}90$ longer leg is $x\\sqrt{3}$.", numericProof: "Square diagonal = s√2; 30-60-90 leg = x√3" }],
    refresherCard: { title: "Right Triangles Card", bullets: ["Triples: 3-4-5, 5-12-13, 8-15-17, 7-24-25.", "45-45-90: x, x, x√2.", "30-60-90: x, x√3, 2x."] }
  });

  def("U6.S5", "U6", "Polygons & Quadrilaterals: Angles, Diagonals & Area", {
    prereqs: ["U6.S2"],
    contrastCard: {
      title: "Interior vs. Exterior Polygon Formulas",
      left: { label: "Interior Angles", latex: "\\text{Sum} = 180(n - 2)^\\circ", summary: "Each interior angle of a regular n-gon is 180(n - 2)/n." },
      right: { label: "Exterior Angles & Diagonals", latex: "\\text{Ext Sum} = 360^\\circ, \\quad d = \\frac{n(n-3)}{2}", summary: "Exterior angles of ANY convex polygon always sum to 360° (each = 360°/n if regular)." },
      takeaway: "Trapezoid area $= \\frac{b_1 + b_2}{2} \\cdot h$ (average of parallel bases times perpendicular height)."
    },
    whyItMatters: "Polygon interior angle sums, regular exterior angles, diagonal counts, and trapezoid or parallelogram areas are direct formula-recall points that the Enhanced ACT never prints in a note. Instant recall turns them into reliable 15-second points.",
    intuition: "Pick any vertex of an n-sided polygon and draw diagonals to all non-adjacent vertices: you slice the polygon into exactly (n - 2) non-overlapping triangles, proving why the interior angle sum is 180(n - 2) degrees. Meanwhile, walking all the way around the outside of any convex polygon turns you through one full 360-degree circle regardless of how many sides it has.",
    keyRule: "Interior sum $= 180(n - 2)^\\circ$; exterior sum $= 360^\\circ$; diagonals $= \\frac{n(n-3)}{2}$; trapezoid area $= \\frac{b_1+b_2}{2}h$.",
    steps: [
      "Confirm the number of sides n (pentagon=5, hexagon=6, heptagon=7, octagon=8, decagon=10).",
      "Use 180(n - 2) for total interior degrees, or 360/n for one regular exterior angle.",
      "For trapezoids/parallelograms, multiply by perpendicular height h (not slanted side)."
    ],
    examples: [
      {
        title: "Worked Example 1: Hexagon Interior Sum",
        mode: "annotated",
        prompt: "Find the sum of the interior angles of a convex hexagon ($n = 6$).",
        promptLatex: "180(6 - 2) = 180(4) = 720^\\circ",
        steps: [
          { latex: "720^\\circ", annotation: "Check with n = 3: 180(1) = 180° confirms (n - 2)." }
        ]
      },
      {
        title: "Worked Example 2: Regular Exterior Angle Shortcut",
        mode: "predict",
        prompt: "Find each interior angle of a regular decagon ($n = 10$).",
        promptLatex: "\\text{Ext} = \\frac{360^\\circ}{10} = 36^\\circ \\implies \\text{Int} = 180^\\circ - 36^\\circ",
        steps: [
          { latex: "144^\\circ", annotation: "180° - 360°/n is faster than 180(n - 2)/n!" }
        ]
      }
    ],
    traps: [{ text: "Using $180n$ instead of $180(n - 2)$. Numeric proof: for a square ($n = 4$), $180(4 - 2) = 360^\\circ$, not $180(4) = 720^\\circ$.", numericProof: "180(4 - 2) = 360° ≠ 720°" }],
    errorDebugger: {
      prompt: "Find the error in computing the interior angle sum of an octagon ($n = 8$).",
      lines: ["Line 1: An octagon has n = 8 sides", "Line 2: Interior angle sum = 180 × 8", "Line 3: Sum = 1440°"],
      errorLineIndex: 1,
      reasons: [
        { label: "Forgot to subtract 2 before multiplying by 180°: 180(8 - 2) = 1080°.", correct: true, feedback: "An n-gon splits into (n - 2) triangles." },
        { label: "An octagon has 6 sides.", correct: false, feedback: "Octagon = 8 sides is correct." }
      ],
      counterexample: "For a triangle (n = 3), 180 × 3 = 540°, which is impossible."
    },
    refresherCard: { title: "Polygons Card", bullets: ["Interior sum = 180(n - 2)°.", "Exterior sum = 360° (regular exterior = 360°/n).", "Diagonals = n(n - 3)/2; Trapezoid = ½(b₁ + b₂)h."] }
  });

  def("U6.S6", "U6", "Composite & Shaded Region Area & Perimeter", {
    prereqs: ["U6.S4", "U6.S5"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Shaded Cutout Strategy vs. Uniform Border Trap",
      left: { label: "Outer − Inner", latex: "A_{\\text{shaded}} = A_{\\text{outer}} - A_{\\text{inner}}", summary: "Compute the full outer shape and subtract the unshaded cutout." },
      right: { label: "Uniform Border (+2w!)", latex: "(L + 2w)(W + 2w) - LW", summary: "A walkway of width w around ALL 4 sides adds 2w to length AND 2w to width." },
      takeaway: "Never add just $+w$ for a uniform border—a frame wraps BOTH ends of each side ($+2w$)."
    },
    whyItMatters: "Shaded region cutouts and uniform border (walkway, mat, or picture frame) problems are classic Enhanced ACT Modeling items. Adding only +w instead of +2w to the outer rectangle dimensions is the single biggest built-in distractor.",
    intuition: "Sketching the outer frame makes the +2w rule obvious: a 2-foot stone path surrounding a garden adds 2 feet on the left AND 2 feet on the right (total +4 feet to length), plus 2 feet on the top AND 2 feet on the bottom (total +4 feet to width). Subtracting the inner garden area from the outer rectangle leaves the exact walkway area.",
    keyRule: "Shaded area $= A_{\\text{outer}} - A_{\\text{inner}}$; uniform border of width $w$ has outer dimensions $(L + 2w) \\times (W + 2w)$.",
    steps: [
      "Sketch the outer and inner shapes cleanly and label all dimensions.",
      "For a uniform border of width w on all sides, add 2w to BOTH length and width.",
      "Compute Outer Area − Inner Area and sanity-check that Shaded < Outer."
    ],
    examples: [
      {
        title: "Worked Example 1: Garden Walkway",
        mode: "annotated",
        prompt: "A 12 ft by 8 ft garden is surrounded by a 2 ft walkway on all sides. Find the walkway area.",
        promptLatex: "(12 + 4)(8 + 4) - (12)(8)",
        steps: [
          { latex: "16(12) - 96 = 192 - 96 = 96\\text{ sq ft}", annotation: "Outer dimensions add 2(2) = 4 ft to both length and width." }
        ]
      },
      {
        title: "Worked Example 2: Square Minus Inscribed Circle",
        mode: "predict",
        prompt: "A circle of radius 5 is inscribed in a square of side 10. Find the shaded corner area.",
        promptLatex: "10^2 - \\pi(5)^2",
        steps: [
          { latex: "100 - 25\\pi", annotation: "Outer square minus inner circle." }
        ]
      }
    ],
    traps: [{ text: "Adding $+w$ instead of $+2w$ for a surrounding border. Numeric proof: for a $10\\times 6$ garden with a $2$ ft border, outer is $14\\times 10 = 140$ (path $= 80$), not $12\\times 8 = 96$ (path $= 36$).", numericProof: "14×10 - 60 = 80 ≠ 12×8 - 60 = 36" }],
    refresherCard: { title: "Shaded Regions Card", bullets: ["Shaded Area = Outer Area - Inner Area.", "Uniform border width w -> outer dimensions (L + 2w) by (W + 2w).", "Sanity check: shaded area must be less than outer area."] }
  });
})(typeof window !== "undefined" ? window : globalThis);
