/**
 * Vebert Does Math — Digital SAT Math 7-Part Lessons: Units 4–6 (18 Skills: U4.S1–U6.S5)
 * File: courses/sat-math/lessons-u4-u6.js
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

  // ==================== UNIT 4 (7 Skills) ====================

  def("U4.S1", "U4", "Solving Quadratics: Factoring, Quadratic Formula & Desmos Zeros/Tilde", {
    contrastCard: { leftTitle: "Zero-Product Factoring", leftBody: "Move all terms to one side (= 0) first! Factor into (x - r1)(x - r2) = 0 and read both roots.", rightTitle: "Desmos Graph / Tilde Solve", rightBody: "Graph y = LHS and y = RHS to click BOTH gray intersection dots, or use LHS(x1) ~ RHS(x1) {x1 > 0} for the positive root." },
    prereqs: ["U3.S1", "REF.QUAD_TOOLKIT"],
    whyItMatters: "Solving quadratic equations appears across both modules of the Digital SAT, frequently with a non-zero right-hand side or asking specifically for 'the positive solution to the given equation'. Clean factoring paired with Desmos verification guarantees zero sign errors.",
    intuition: "The Zero-Product Property only works when the equation equals zero—trying to factor $x^2 - 5x = 6$ as $x(x - 5) = 6$ fails completely. Move every term to one side first so $ax^2 + bx + c = 0$, then factor or apply $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$. In Bluebook Desmos (Hack H1/H6), graphing $y = \\text{LHS}$ and $y = \\text{RHS}$ shows both gray intersection dots visually, and adding `{x1 > 0}` to `LHS(x1) ~ RHS(x1)` returns the positive root directly.",
    keyRule: "Set $ax^2 + bx + c = 0$ first, then factor or use $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$; check both roots in Desmos and verify whether the positive root is asked.",
    steps: [
      "Move all terms to one side so the equation equals $0$.",
      "Factor out any GCF, then factor into binomials (or apply the Quadratic Formula).",
      "Check the prompt's condition ('positive solution', 'greater solution', or 'sum of solutions').",
      "Desmos check (H1/H6): graph $y = \\text{LHS}$ and $y = \\text{RHS}$ and click the requested gray dot."
    ],
    examples: [
      {
        title: "Worked Example 1: Non-Zero RHS Quadratic",
        mode: "annotated",
        prompt: "What is the positive solution to $x^2 - 2x - 10 = 5$?",
        promptLatex: "x^2 - 2x - 15 = 0",
        steps: [
          { latex: "(x - 5)(x + 3) = 0 \\implies x = 5,\\; x = -3", annotation: "Subtract 5 first so the RHS equals 0, then factor." },
          { latex: "x = 5", annotation: "Select the positive solution." }
        ]
      },
      {
        title: "Worked Example 2: Desmos Positive-Root Tilde",
        mode: "predict",
        prompt: "In Bluebook Desmos, what brace restriction forces `2x1^2 - 5x1 ~ 12` to output the positive root?",
        promptLatex: "",
        steps: [
          { latex: "2x_1^2 - 5x_1 \\sim 12\\;\\{x_1 > 0\\}", annotation: "Set up the key equation or rule first." },
          { latex: "\\{x_1 > 0\\}", annotation: "Adding {x1 > 0} locks onto the positive root x1 = 4." }
        ]
      }
    ],
    traps: [{ text: "Factoring when the right side is non-zero (e.g., writing $x(x - 2) = 15$ and guessing $x = 15$).", numericProof: "15(13) = 195 != 15" }],
    refresherCard: { title: "Quadratic Solving Card", bullets: ["Always set the quadratic equal to 0 BEFORE factoring.", "Re-read whether prompt asks for positive root, greater root, or sum.", "Desmos Hack H1: graph y = LHS and y = RHS to see both roots."] }
  });

  def("U4.S2", "U4", "Quadratic Forms (Standard, Vertex, Factored) & Reading Constants", {
    contrastCard: { leftTitle: "Standard / Factored Forms", leftBody: "Standard ax² + bx + c displays the y-intercept c. Factored a(x - r1)(x - r2) displays the x-intercepts r1, r2.", rightTitle: "Vertex Form a(x - h)² + k", rightBody: "Displays the minimum or maximum value k (and where it occurs, x = +h — flip the inside sign!)." },
    whyItMatters: "'Which of the following equivalent forms of the equation displays the minimum value of f as a constant or coefficient?' is one of the most iconic Digital SAT Question Bank prompts. Recognizing which form displays which feature saves 40 seconds.",
    intuition: "Every quadratic has three equivalent algebraic disguises, and each exposes a different geometric feature as a visible constant: Standard form exposes the $y$-intercept $c$, Factored form exposes the zeros $r_1, r_2$, and Vertex form $a(x - h)^2 + k$ exposes the minimum or maximum value $k$ at $x = +h$. To convert Standard to Vertex form fast, compute $h = -b/(2a)$ and $k = f(h)$—or in Desmos (Hack H1/H4), graph $f(x)$, click the gray vertex dot $(h, k)$, and confirm the vertex-form choice overlaps the curve identically.",
    keyRule: "Vertex form $a(x - h)^2 + k$ displays min/max $k$ at vertex $(+h, k)$; compute $h = -\\frac{b}{2a}$ and $k = f(h)$ (flip the sign of $h$ inside parentheses!).",
    steps: [
      "Identify which geometric feature the prompt wants displayed (min/max -> vertex form; zeros -> factored; $y$-intercept -> standard).",
      "Compute vertex $h = -b/(2a)$ and $k = f(h)$.",
      "Write $a(x - h)^2 + k$ carefully, remembering the minus sign in $(x - h)$ flips the sign of $h$.",
      "Desmos check (H1/H4): graph $f(x)$, click the gray vertex dot, and confirm curve overlap with the chosen form."
    ],
    examples: [
      {
        title: "Worked Example 1: Standard to Vertex Form",
        mode: "annotated",
        prompt: "Rewrite $f(x) = x^2 - 8x + 9$ in the equivalent form that displays the minimum value of $f$ as a constant.",
        promptLatex: "h = -\\frac{-8}{2(1)} = 4,\\quad k = 4^2 - 8(4) + 9 = -7",
        steps: [
          { latex: "f(x) = (x - 4)^2 - 7", annotation: "The constant -7 displays the minimum value directly at x = +4." }
        ]
      },
      {
        title: "Worked Example 2: Reading the Vertex Sign",
        mode: "predict",
        prompt: "What is the vertex of $f(x) = 2(x + 3)^2 - 5$?",
        promptLatex: "",
        steps: [
          { latex: "2(x - (-3))^2 - 5", annotation: "Set up the key equation or rule first." },
          { latex: "(-3, -5)", annotation: "Flip +3 inside parentheses to -3; keep -5 outside as is." }
        ]
      }
    ],
    traps: [{ text: "Writing $(x + 4)^2 - 7$ instead of $(x - 4)^2 - 7$ when the vertex is at $x = +4$.", numericProof: "At x=4, (4+4)^2 - 7 = 57 != -7" }],
    errorDebugger: { prompt: "A student says $f(x) = (x - 5)^2 + 12$ has its minimum at $x = -5$. What is wrong?", wrongStep: "Did not flip the sign inside $(x - h)^2$.", fix: "Set $x - 5 = 0 \\implies x = +5$, so the vertex is $(5, 12)$." },
    refresherCard: { title: "Three Quadratic Forms Card", bullets: ["Standard ax²+bx+c -> y-intercept c.", "Vertex a(x-h)²+k -> min/max k at x = +h (flip inside sign!).", "Factored a(x-r1)(x-r2) -> x-intercepts r1 and r2."] }
  });

  def("U4.S3", "U4", "Vieta's Formulas (Sum -b/a, Product c/a) & Vertex Symmetry", {
    contrastCard: { leftTitle: "Vieta's Formulas (ax² + bx + c = 0)", leftBody: "Sum of solutions = -b/a. Product of solutions = c/a. Works even when roots are ugly radicals!", rightTitle: "Vertex Symmetry", rightBody: "If f(x1) = f(x2), the parabola is symmetric across the midpoint: h = (x1 + x2)/2." },
    whyItMatters: "College Board loves asking 'What is the sum of the solutions to the given equation?' on quadratics that do NOT factor cleanly. Vieta's formulas turn a 60-second quadratic-formula grind into a 3-second mental answer (Hack H15).",
    intuition: "For any quadratic $ax^2 + bx + c = 0$ with real solutions $r_1, r_2$, expanding $a(x - r_1)(x - r_2) = ax^2 - a(r_1 + r_2)x + a(r_1 r_2)$ proves that $r_1 + r_2 = -b/a$ and $r_1 r_2 = c/a$—even when the roots involve messy square roots that cancel out when added. Likewise, because every parabola is mirror-symmetric around its vertex $x = h$, any two points at the same height $(x_1, k)$ and $(x_2, k)$ average directly to $h = (x_1 + x_2)/2$.",
    keyRule: "For $ax^2 + bx + c = 0$: **Sum $= -\\frac{b}{a}$**, **Product $= \\frac{c}{a}$**, **Vertex $h = -\\frac{b}{2a} = \\frac{x_1 + x_2}{2}$** (always divide by $a$!).",
    steps: [
      "Move all terms to one side so the equation equals $0$ in standard form $ax^2 + bx + c = 0$.",
      "For sum of solutions, compute $-b/a$ (do not forget the minus sign AND dividing by $a$!).",
      "For product of solutions, compute $c/a$.",
      "If given two equal-height points $(x_1, k)$ and $(x_2, k)$, average the $x$-coordinates to find $h = (x_1 + x_2)/2$."
    ],
    examples: [
      {
        title: "Worked Example 1: 3-Second Vieta Sum",
        mode: "annotated",
        prompt: "What is the sum of the solutions to $3x^2 - 18x - 7 = 0$?",
        promptLatex: "r_1 + r_2 = -\\frac{b}{a} = -\\frac{-18}{3}",
        steps: [
          { latex: "6", annotation: "Put Desmos down — Vieta gives 6 immediately even though the roots are irrational." }
        ]
      },
      {
        title: "Worked Example 2: Midpoint Symmetry",
        mode: "predict",
        prompt: "A parabola passes through $(-2, 11)$ and $(8, 11)$. What is the $x$-coordinate of its vertex?",
        promptLatex: "",
        steps: [
          { latex: "h = \\frac{-2 + 8}{2}", annotation: "Set up the key equation or rule first." },
          { latex: "h = 3", annotation: "Equal y-values sit symmetric across the vertex axis x = 3." }
        ]
      }
    ],
    traps: [{ text: "Reporting $-b$ without dividing by $a$, or reporting $+b/a$ without the negative sign.", numericProof: "In 3x² - 18x - 7 = 0, sum is 6, not 18 or -6" }],
    errorDebugger: { prompt: "For $2x^2 + 10x - 3 = 0$, a student says the sum of the solutions is $5$. What is wrong?", wrongStep: "Computed $+b/a = 10/2 = 5$, forgetting the negative sign in $-b/a$.", fix: "Sum of solutions is $-b/a = -10/2 = -5$." },
    refresherCard: { title: "Vieta & Symmetry Card", bullets: ["Sum of roots = -b/a (keep the minus AND divide by a!).", "Product of roots = c/a.", "Equal-height points (x1, k) and (x2, k) -> vertex x = (x1 + x2)/2."] }
  });

  def("U4.S4", "U4", "The Discriminant (b^2 - 4ac) & Constant k Solution Counts", {
    microLabId: "U4.M1",
    prereqs: ["U4.S1", "REF.QUAD_TOOLKIT"],
    whyItMatters: "Constant-$c$ discriminant questions ('In $ax^2 + bx + c = 0$, the equation has exactly one real solution [or no real solutions]. What is $c$?') are a signature Band 6–7 Hard Module 2 staple that separates 650 scorers from 750+ scorers.",
    intuition: "Inside the quadratic formula $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$, the expression $\\Delta = b^2 - 4ac$ under the square root controls the exact number of real solutions: $\\Delta > 0$ gives 2 real solutions, $\\Delta = 0$ gives 1 real solution (vertex tangent to the $x$-axis), and $\\Delta < 0$ gives 0 real solutions. Always set the equation equal to $0$ first so $c$ is clean, keep both the $4$ and the leading coefficient $a$, and optionally verify tangency in Desmos using a slider (Hack H10).",
    keyRule: "Set $= 0$ first, then $\\Delta = b^2 - 4ac$: $\\Delta > 0 \\implies 2$ real roots; $\\Delta = 0 \\implies 1$ real root; $\\Delta < 0 \\implies 0$ real roots.",
    steps: [
      "Move all terms to one side so the equation is in standard form $ax^2 + bx + c = 0$.",
      "Identify $a$, $b$, and $c$ carefully (including signs).",
      "Set $b^2 - 4ac = 0$ (for 1 solution), $> 0$ (for 2 solutions), or $< 0$ (for 0 solutions) and solve for the constant.",
      "Desmos check (H10): graph $y = ax^2 + bx + c$ with slider $c$ and confirm the vertex touches or clears the $x$-axis."
    ],
    examples: [
      {
        title: "Worked Example 1: Exactly One Real Solution",
        mode: "annotated",
        prompt: "In $2x^2 - 12x + c = 0$, $c$ is a constant and the equation has exactly one real solution. What is $c$?",
        promptLatex: "(-12)^2 - 4(2)(c) = 0",
        steps: [
          { latex: "144 - 8c = 0 \\implies c = 18", annotation: "Keep both 4 and a = 2 in 4ac." }
        ]
      },
      {
        title: "Worked Example 2: Greatest Integer for Two Solutions",
        mode: "predict",
        prompt: "If $x^2 + 6x + c = 0$ has two distinct real solutions, what is the greatest integer value of $c$?",
        promptLatex: "",
        steps: [
          { latex: "36 - 4c > 0 \\implies c < 9", annotation: "Set up the key equation or rule first." },
          { latex: "c = 8", annotation: "Strict inequality c < 9 means greatest integer is 8." }
        ]
      }
    ],
    traps: [{ text: "Forgetting the factor $4$ or the leading coefficient $a$ in $b^2 - 4ac$, or forgetting to move a constant from the right side before reading $c$.", numericProof: "144 - 4c = 0 gives 36 != 18" }],
    errorDebugger: { prompt: "For $3x^2 - 12x + c = 0$ (1 real solution), a student writes $144 - 4c = 0 \\implies c = 36$. What was dropped?", wrongStep: "Dropped the leading coefficient $a = 3$ from $4ac$.", fix: "Use $b^2 - 4ac = 144 - 4(3)c = 144 - 12c = 0 \\implies c = 12$." },
    refresherCard: { title: "Discriminant Quick Card", bullets: ["Always set quadratic = 0 before reading a, b, c.", "Δ = b² - 4ac: >0 (2 roots), =0 (1 root), <0 (0 roots).", "Desmos Hack H10: sweep slider c to verify tangency visually."] }
  });

  def("U4.S5", "U4", "Nonlinear Systems (Line-Parabola Intersections & Tangency)", {
    contrastCard: { leftTitle: "Find Intersection Coordinates", leftBody: "Graph both y = parabola and y = line verbatim in Desmos (Hack H2) and click BOTH gray dots — zoom out so neither dot is off-screen!", rightTitle: "Tangency Constant k (1 Intersection)", rightBody: "Substitute y_line = y_parabola, move to = 0, and set discriminant b² - 4ac = 0 (or verify with Desmos slider k)." },
    whyItMatters: "Line–parabola systems appear frequently in both Medium and Hard Module 2 Advanced Math, testing both coordinate intersections and single-point tangency constants. Combining substitution and the discriminant with Desmos implicit graphing ensures you never miss a second off-screen intersection.",
    intuition: "A line can intersect a parabola at 2 points, 1 point (tangent), or 0 points. When the system has no unknown constants, Bluebook Desmos (Hack H2) solves it in 5 seconds: type both equations verbatim, zoom out enough to see both gray intersection dots, and check whether the prompt asks for $x$ or $y$. When an unknown constant $k$ makes the line tangent to the parabola (exactly 1 intersection), set the two expressions for $y$ equal, gather into $ax^2 + bx + c = 0$, and solve $\\Delta = b^2 - 4ac = 0$.",
    keyRule: "Substitute to form one quadratic ($\\Delta = 0$ for tangency), or graph both in Desmos (H2), zoom to see BOTH dots, and check $x$ vs. $y$ target.",
    steps: [
      "If solving for coordinates, graph both equations verbatim in Desmos (Hack H2) and pan/zoom to locate ALL gray dots.",
      "If solving for a tangency constant $k$, set the two $y$-expressions equal and move all terms to one side ($= 0$).",
      "Apply $\\Delta = b^2 - 4ac = 0$ to solve for $k$ exactly.",
      "Double-check whether the final question asks for $x$, $y$, or $k$."
    ],
    examples: [
      {
        title: "Worked Example 1: Line-Parabola Tangency",
        mode: "annotated",
        prompt: "The graphs of $y = x^2 + 4x + 7$ and $y = 2x + k$ intersect at exactly one point. What is $k$?",
        promptLatex: "x^2 + 2x + (7 - k) = 0",
        steps: [
          { latex: "2^2 - 4(1)(7 - k) = 0", annotation: "Set Δ = 0 after subtracting 2x + k from both sides." },
          { latex: "4 - 28 + 4k = 0 \\implies k = 6", annotation: "Confirm with Desmos slider k = 6: line kisses parabola at (-1, 4)." }
        ]
      },
      {
        title: "Worked Example 2: Greater y-Coordinate of Intersection",
        mode: "predict",
        prompt: "The system $y = x^2 + 6$ and $y = 5x$ intersects at $(2, 10)$ and $(3, 15)$. What is the greater value of $y$?",
        promptLatex: "",
        steps: [
          { latex: "x^2 - 5x + 6 = (x - 2)(x - 3) = 0", annotation: "Set up the key equation or rule first." },
          { latex: "y = 15", annotation: "Report y = 15, NOT x = 3." }
        ]
      }
    ],
    traps: [{ text: "Reporting the $x$-coordinate ($3$) when the prompt asked for the greater $y$-coordinate ($15$), or missing an off-screen second intersection.", numericProof: "x = 3 != y = 15" }],
    refresherCard: { title: "Nonlinear Systems Card", bullets: ["Hack H2: Graph both verbatim and check for TWO intersections.", "Tangency (1 point) -> set equal, move to = 0, solve Δ = 0.", "Check whether prompt asks for x, y, or constant k."] }
  });

  def("U4.S6", "U4", "Desmos Quadratic Regression (y1 ~ ax1^2 + bx1 + c) & Bracket Conditions from Tables", {
    microLabId: "U4.M2",
    prereqs: ["U4.S2", "U0.S5"],
    whyItMatters: "College Board loves giving a 3-row table of $(x, f(x))$ values for a quadratic function and asking for $f(t)$, $a + b + c$, or the vertex. Desmos Quadratic Regression turns a 90-second 3-equation system into a 12-second table entry.",
    intuition: "Three points uniquely lock down any parabola $f(x) = ax^2 + bx + c$. By hand, solving three linear equations for $a, b, c$ is slow and prone to arithmetic slips. In Bluebook Desmos (Hack H5), press `Ctrl+Alt+T`, type the three `(x1, y1)` rows, and run `y1 ~ a*x1^2 + b*x1 + c` (or vertex form `y1 ~ a*(x1 - h)^2 + k`). Verify $R^2 = 1$, then evaluate `a + b + c` or `f(t)` directly on the next line. On mobile without Desmos, use constant second differences ($2a$) to step to the next integer output.",
    keyRule: "Enter 3 points into `(x1, y1)` (`Ctrl+Alt+T`), run `y1 ~ a*x1^2 + b*x1 + c` (verify $R^2 = 1$), and remember $a + b + c = f(1)$.",
    steps: [
      "Press `Ctrl+Alt+T` in Desmos and enter the 3 table points into `x1` and `y1`.",
      "Type `y1 ~ a*x1^2 + b*x1 + c` (or `y1 ~ a*(x1 - h)^2 + k` if the vertex is asked).",
      "Confirm $R^2 = 1$ so the quadratic fit is exact.",
      "Compute the requested target (`a + b + c` or `f(t)`), or by hand use constant second differences $2a$."
    ],
    examples: [
      {
        title: "Worked Example 1: Predicting f(3) from a 3-Point Table",
        mode: "annotated",
        prompt: "A quadratic passes through $(0, 5)$, $(1, 3)$, and $(2, 5)$. What is $f(3)$?",
        promptLatex: "y_1 \\sim a x_1^2 + b x_1 + c \\implies a = 2,\\; b = -4,\\; c = 5",
        steps: [
          { latex: "f(3) = 2(9) - 4(3) + 5 = 11", annotation: "Notice also by symmetry around vertex x = 1: f(3) = f(-1) = 11." }
        ]
      },
      {
        title: "Worked Example 2: Constant Second Differences (Mental Check)",
        mode: "predict",
        prompt: "For $f(0) = 2, f(1) = 5, f(2) = 10$, first differences are $+3, +5$ (second difference $= +2$). What is $f(3)$?",
        promptLatex: "",
        steps: [
          { latex: "10 + (5 + 2) = 17", annotation: "Set up the key equation or rule first." },
          { latex: "f(3) = 17", annotation: "Adding the next first difference (+7) gives 17 in 3 seconds." }
        ]
      }
    ],
    traps: [{ text: "Assuming the table is linear and adding the last first-difference without increasing by the constant second difference.", numericProof: "10 + 5 = 15 != 17" }],
    refresherCard: { title: "Quadratic Tables Card", bullets: ["Hack H5: Ctrl+Alt+T -> enter 3 pts -> y1 ~ a*x1^2 + b*x1 + c.", "a + b + c is simply f(1)!", "Mental check: consecutive quadratic differences change by a constant 2a."] }
  });

  def("U4.S7", "U4", "Quadratic Strategy: Factor vs. Vieta vs. Discriminant vs. Desmos", {
    contrastCard: { leftTitle: "By-Hand Instant Wins", leftBody: "Sum/Product of roots -> Vieta (-b/a, c/a). Exact integer threshold for 0/1/2 roots -> Discriminant b² - 4ac.", rightTitle: "Desmos Instant Wins", rightBody: "3-point table -> y1 ~ a*x1^2 + b*x1 + c. Ugly decimals or line-parabola intersections -> Graph & click gray dots." },
    whyItMatters: "Quadratics make up the single largest slice of Advanced Math on the Digital SAT (~13 percent of the entire exam). Picking the optimal method in the first 3 seconds prevents 90-second algebraic detours and unlocks consistent 700+ pacing across both modules.",
    intuition: "Every quadratic prompt on the SAT announces its fastest path through one trigger phrase. 'Sum of the solutions' screams Vieta $-b/a$ (3 seconds by hand). 'Exactly one real solution' or 'least integer $k$ for no real solutions' screams Discriminant $b^2 - 4ac$ (exact inequalities). A 3-point table screams Desmos quadratic regression (Hack H5), while messy intersections or vertex coordinates scream Desmos graphing (Hack H1/H2).",
    keyRule: "Match trigger to tool: Sum/Product -> Vieta; Solution count constant -> Discriminant; 3-pt table -> Regression `~`; Coordinates -> Graph & click.",
    steps: [
      "Read the final question phrase for the trigger: sum/product, solution count, table prediction, or coordinates.",
      "Use Vieta ($-b/a$, $c/a$) for sum/product prompts without touching Desmos.",
      "Use Discriminant ($b^2 - 4ac$) for exact constant-$k$ solution-count bounds.",
      "Use Desmos graphing or `y1 ~ a*x1^2 + b*x1 + c` for tables, vertex reads, and nonlinear intersections."
    ],
    examples: [
      {
        title: "Worked Example 1: Trigger Recognition",
        mode: "annotated",
        prompt: "Which method is fastest for: 'In $3x^2 - 12x + k = 0$, the equation has no real solutions. What is the least integer value of $k$?'",
        promptLatex: "144 - 12k < 0 \\implies k > 12",
        steps: [
          { latex: "\\text{Discriminant } \\Delta < 0 \\implies k = 13", annotation: "Exact inequality beats guessing slider decimals." }
        ]
      },
      {
        title: "Worked Example 2: Table Trigger",
        mode: "predict",
        prompt: "Given $(-1, 9), (2, 0), (4, 14)$ on $f(x) = ax^2 + bx + c$, which method finds $a + b + c$ fastest?",
        promptLatex: "",
        steps: [
          { latex: "y_1 \\sim a x_1^2 + b x_1 + c", annotation: "Set up the key equation or rule first." },
          { latex: "\\text{Desmos 3-point regression (Hack H5)}", annotation: "Outputs exact a, b, c in 10 seconds." }
        ]
      }
    ],
    traps: [{ text: "Using the quadratic formula to approximate roots when Vieta $-b/a$ gave the exact sum in 3 seconds.", numericProof: "3 sec vs 60 sec" }],
    refresherCard: { title: "Quadratic Fast-Path Card", bullets: ["Sum/product -> Vieta -b/a and c/a (3 sec).", "0/1/2 roots constant -> Discriminant b² - 4ac.", "3-pt table -> Desmos regression; intersections -> Desmos graph."] }
  });

  // ==================== UNIT 5 (6 Skills) ====================

  def("U5.S1", "U5", "Function Notation, Evaluation, Compositions & Graphs", {
    contrastCard: { leftTitle: "Standard Evaluation f(c)", leftBody: "Replace every x in f(x) with c. For composition f(g(c)), evaluate the INNER g(c) first!", rightTitle: "Transformed Input f(kx)", rightBody: "Given f(3x) = x - 6 and asked for f(6): set 3x = 6 -> x = 2 FIRST, then plug x = 2 into x - 6!" },
    whyItMatters: "Function notation, nested compositions $f(g(c))$, and transformed-input twists like $f(3x) = x - 6$ appear throughout Advanced Math in both modules. Using Desmos Hack H3 (`f(x) = ...`, `f(g(c))`) also lets you verify every evaluation and composition completely error-free.",
    intuition: "Think of $f(\\,\\cdot\\,)$ as a machine whose input is whatever sits inside the parentheses. When a College Board stem writes 'if $f(3x) = x - 6$ for all values of $x$, what is $f(6)$?', do NOT plug $x = 6$ into $x - 6$—instead, match the inside first ($3x = 6 \\implies x = 2$), then evaluate $2 - 6 = -4$. For nested compositions $f(g(c))$, work strictly inside-out, or define both `f(x)` and `g(x)` in Desmos and type `f(g(c))` directly.",
    keyRule: "For $f(g(c))$, evaluate the inner $g(c)$ first; for $f(kx) = \\dots$ asked at $f(M)$, solve $kx = M$ for $x$ before substituting into the right side.",
    steps: [
      "Identify whether the prompt defines $f(x)$ directly or a transformed input like $f(3x)$.",
      "For $f(kx) = \\text{expr}$ evaluated at $f(M)$, solve $kx = M$ to find $x$, then substitute $x$ into the right side.",
      "For $f(g(c))$, compute $g(c)$ first, then feed that output into $f$.",
      "Desmos Hack H3: define `f(x) = ...` and `g(x) = ...`, then type `f(g(c))` on line 3."
    ],
    examples: [
      {
        title: "Worked Example 1: Transformed-Input Trap",
        mode: "annotated",
        prompt: "If $f(4x) = 3x - 5$ for all $x$, what is $f(12)$?",
        promptLatex: "4x = 12 \\implies x = 3",
        steps: [
          { latex: "f(12) = 3(3) - 5 = 4", annotation: "Match the inside 4x = 12 -> x = 3 first (plugging 12 directly gives the trap 31)." }
        ]
      },
      {
        title: "Worked Example 2: Composition Inside-Out",
        mode: "predict",
        prompt: "Given $f(x) = x^2 - 2$ and $g(x) = 2x + 1$, find $f(g(2))$.",
        promptLatex: "",
        steps: [
          { latex: "g(2) = 5 \\implies f(5) = 5^2 - 2", annotation: "Set up the key equation or rule first." },
          { latex: "23", annotation: "Inner g(2) = 5 feeds into outer f(5) = 23." }
        ]
      }
    ],
    traps: [{ text: "Plugging $12$ directly into $3x - 5$ when the function was defined as $f(4x) = 3x - 5$.", numericProof: "3(12)-5 = 31 != 4" }],
    refresherCard: { title: "Functions Quick Card", bullets: ["f(g(c)): evaluate INNER g(c) first, then OUTER f.", "f(kx) = expr at f(M): solve kx = M first, then plug x into expr.", "Desmos Hack H3: define f(x) and g(x) and type f(g(c))."] }
  });

  def("U5.S2", "U5", "Function Translations & Reflections (f(x - h) + k, -f(x))", {
    microLabId: "U5.M1",
    whyItMatters: "Horizontal and vertical shifts of lines, parabolas, and exponentials appear frequently in Advanced Math. The horizontal sign reversal ($x - h$ shifts RIGHT, $x + h$ shifts LEFT) is one of the SAT's favorite traps.",
    intuition: "Outside changes act directly on the $y$-output: $f(x) + k$ moves up $k$, $f(x) - k$ moves down $k$, and $-f(x)$ reflects across the $x$-axis. Inside changes act on the $x$-input before $f$ runs, so they reverse direction: to produce the same output as $f(0)$, the shifted rule $f(x - 3)$ needs $x = +3$, which moves the whole graph 3 units to the RIGHT. In Desmos (Hack H3), define any test curve `f(x) = x^2` and plot `g(x) = f(x - 3) - 2` to confirm shift direction visually in 3 seconds.",
    keyRule: "$f(x - h)$ shifts **right** $h$; $f(x + h)$ shifts **left** $h$; $+k$ shifts **up** $k$; $-k$ shifts **down** $k$; $-f(x)$ reflects across the $x$-axis.",
    steps: [
      "Separate horizontal shifts (inside parentheses, opposite sign) from vertical shifts (outside parentheses, direct sign).",
      "Right $h$ -> replace $x$ with $(x - h)$; Left $h$ -> replace $x$ with $(x + h)$.",
      "Up $k$ -> append $+k$; Down $k$ -> append $-k$; $x$-axis reflection -> put $-$ in front of $f$.",
      "Desmos check (H3): define `f(x) = x^2` and plot your candidate `g(x)` to verify vertex movement."
    ],
    examples: [
      {
        title: "Worked Example 1: Right & Down Translation",
        mode: "annotated",
        prompt: "The graph of $y = f(x)$ is translated $4$ units right and $5$ units down to form $y = g(x)$. Express $g(x)$ in terms of $f(x)$.",
        promptLatex: "g(x) = f(x - 4) - 5",
        steps: [
          { latex: "f(x - 4) - 5", annotation: "Right 4 uses (x - 4) inside; down 5 uses -5 outside." }
        ]
      },
      {
        title: "Worked Example 2: Tracking a Point Under Shift",
        mode: "predict",
        prompt: "If $(2, 7)$ lies on $y = f(x)$, what point lies on $y = f(x + 3) + 2$?",
        promptLatex: "",
        steps: [
          { latex: "(2 - 3,\\; 7 + 2)", annotation: "Set up the key equation or rule first." },
          { latex: "(-1, 9)", annotation: "f(x + 3) shifts left 3 (2 -> -1) and +2 shifts up 2 (7 -> 9)." }
        ]
      }
    ],
    traps: [{ text: "Writing $f(x + 4)$ for a shift 4 units to the right.", numericProof: "Vertex of (x+4)^2 is at x=-4 (left), not +4" }],
    errorDebugger: { prompt: "A student says $g(x) = f(x - 6)$ shifts the graph 6 units to the left. Why is that backwards?", wrongStep: "Read the minus sign inside parentheses as 'left'.", fix: "Set $x - 6 = 0 \\implies x = +6$: the old $x = 0$ moves to $x = +6$ (6 units RIGHT)." },
    refresherCard: { title: "Transformations Quick Card", bullets: ["Inside (x - h) = RIGHT h; Inside (x + h) = LEFT h.", "Outside +k = UP k; Outside -k = DOWN k.", "Verify any shift in 3 sec in Desmos with f(x) = x²."] }
  });

  def("U5.S3", "U5", "Exponential Growth & Decay Models (a(1 ± r)^t) vs. Linear Change", {
    contrastCard: { leftTitle: "Linear Change (Constant Amount)", leftBody: "Increases or decreases by a fixed amount each period: y = b + mt (e.g., +12 birds/year).", rightTitle: "Exponential Change (Constant Percent)", rightBody: "Increases or decreases by a fixed PERCENT each period: y = a(1 ± r)^t (e.g., +12% per year -> base 1.12)." },
    hasWordScaffold: true,
    prereqs: ["U1.S3", "U0.S7"],
    whyItMatters: "College Board tests exponential versus linear modeling on nearly every Digital SAT exam, especially checking whether you distinguish a decay rate $r$ (such as a $15\\%$ decrease) from the actual retention base $1 - r = 0.85$ in real-world contexts.",
    intuition: "Listen to the exact wording of the change: a constant AMOUNT per unit time ('adds 15 dollars each week') is linear, while a constant PERCENT or multiplier ('grows by 15 percent each week', 'doubles', 'loses 12 percent') is exponential. In $P(t) = a(b)^t$, $a$ is the starting value at $t = 0$ and $b = 1 \\pm r$ is the multiplier. For a $12\\%$ decrease, you KEEP $88\\%$, so the base is $0.88$, NEVER $0.12$.",
    keyRule: "Constant amount -> linear $a + mt$; constant percent -> exponential $a(1 \\pm r)^t$ (decrease by $r$ uses base $1 - r$, NOT $r$).",
    steps: [
      "Scan for 'constant amount' (linear) vs. 'percent / doubles / halves' (exponential).",
      "Identify initial amount $a$ at $t = 0$.",
      "Convert percent change $p\\%$ into base $b = 1 + p/100$ (growth) or $b = 1 - p/100$ (decay).",
      "Sanity-check at $t = 0$ and $t = 1$ against the story."
    ],
    examples: [
      {
        title: "Worked Example 1: Exponential Decay Base",
        mode: "annotated",
        prompt: "A sanctuary starts with 400 birds and the population decreases by $12\\%$ each year. Write $P(t)$.",
        promptLatex: "P(t) = 400(1 - 0.12)^t",
        steps: [
          { latex: "P(t) = 400(0.88)^t", annotation: "Losing 12% leaves 88% (base 0.88, never 0.12)." }
        ]
      },
      {
        title: "Worked Example 2: Reading Percent Rate from Base",
        mode: "predict",
        prompt: "In $V(t) = 250(1.06)^t$, what is the annual percent increase?",
        promptLatex: "",
        steps: [
          { latex: "1.06 - 1 = 0.06", annotation: "Set up the key equation or rule first." },
          { latex: "6\\%\\text{ increase per year}", annotation: "Subtract 1 from the base to read the growth rate." }
        ]
      }
    ],
    traps: [{ text: "Using $0.12$ as the base for a $12\\%$ decrease (which would wipe out $88\\%$ in year 1!).", numericProof: "400(0.12) = 48 (-88%), not 352 (-12%)" }],
    refresherCard: { title: "Exponential Models Card", bullets: ["Constant amount = linear; constant percent = exponential.", "Growth by p% -> base (1 + p/100); Decay by p% -> base (1 - p/100).", "Test t = 0 and t = 1 to verify initial value and 1-step change."] }
  });

  def("U5.S4", "U5", "Rewriting Exponential Time Periods (t/n, kt) & Equivalent Rates", {
    microLabId: "U5.M2",
    prereqs: ["U5.S3", "U3.S3"],
    whyItMatters: "Rewriting exponential time periods ($M(t) = a(1.21)^{t/2}$ converted into an equivalent annual rate $r\\%$) is a classic Hard Module 2 Advanced Math differentiator. Mastering power-of-a-power rewrites and a quick Desmos table ratio check makes these Band 6–7 items effortless.",
    intuition: "An exponent of $t/n$ means the base multiplier applies ONCE every $n$ units of time—plugging in $t = n$ gives exponent $n/n = 1$. To convert a 2-year base like $(1.21)^{t/2}$ into a 1-year base, pull the $1/2$ inside using power-of-a-power: $((1.21)^{1/2})^t = (1.10)^t$, revealing a $10\\%$ annual increase (NOT $21/2 = 10.5\\%$!). In Desmos (Hack H3), define $M(t)$ and evaluate `M(1)/M(0)` directly to read the exact 1-year multiplier.",
    keyRule: "$b^{t/n} = (b^{1/n})^t$ (applies every $n$ units); $b^{nt} = (b^n)^t$ (applies $n$ times per unit); in Desmos, compute `M(1)/M(0)` to read the 1-unit base.",
    steps: [
      "Test $t = 0$ and $t = n$ to confirm how often the printed base applies.",
      "Use power-of-a-power $(b^{1/n})^t$ to isolate the 1-unit base $b^{1/n}$.",
      "Subtract $1$ (or take $1 - b_1$ for decay) and multiply by $100$ to read the 1-unit percent rate $r$.",
      "Desmos check (H3/H4): compute `M(1)/M(0)` or confirm curve overlap with your rewritten choice."
    ],
    examples: [
      {
        title: "Worked Example 1: 2-Year Period to Annual Rate",
        mode: "annotated",
        prompt: "In $M(t) = 500(1.44)^{t/2}$, the quantity increases by $r\\%$ each year. What is $r$?",
        promptLatex: "(1.44)^{t/2} = ((1.44)^{1/2})^t = (1.20)^t",
        steps: [
          { latex: "1.20 - 1 = 0.20 \\implies r = 20", annotation: "Take the square root of 1.44 (not half of 44%!)." }
        ]
      },
      {
        title: "Worked Example 2: Half-Life Exponent Setup",
        mode: "predict",
        prompt: "A sample halves every $6$ hours. What is the exponent on $(0.5)$ after $t$ hours?",
        promptLatex: "",
        steps: [
          { latex: "t = 6 \\implies \\text{exponent} = 1", annotation: "Set up the key equation or rule first." },
          { latex: "\\frac{t}{6}", annotation: "At t = 6, exponent 6/6 = 1 applies (0.5) once." }
        ]
      }
    ],
    traps: [{ text: "Dividing the percent $44\\%$ by $2$ to get $22\\%$ instead of taking $\\sqrt{1.44} = 1.20 \\implies 20\\%$.", numericProof: "(1.22)^2 = 1.4884 != 1.44" }],
    errorDebugger: { prompt: "A student writes $a(2)^{5t}$ for a population that doubles every $5$ days. Why is that wrong?", wrongStep: "Multiplied $t$ by $5$ instead of dividing by $5$.", fix: "Test $t = 5$: $2^{5(5)} = 2^{25}$ (huge!), whereas $2^{5/5} = 2^1$ doubles once. Use $t/5$." },
    refresherCard: { title: "Exponential Period Card", bullets: ["'Every n units' -> exponent t/n; 'n times per unit' -> exponent nt.", "Convert b^(t/n) to 1-unit base via b^(1/n).", "Desmos shortcut: compute M(1)/M(0) for the exact 1-unit multiplier."] }
  });

  def("U5.S5", "U5", "Exponential Equations, Asymptotes & Desmos Regression (y1 ~ ab^{x1} + c)", {
    contrastCard: { leftTitle: "Unshifted y = a·b^x", leftBody: "Horizontal asymptote y = 0; y-intercept is (0, a).", rightTitle: "Shifted y = a·b^x + c", rightBody: "Horizontal asymptote y = c; y-intercept is (0, a + c) because b^0 = 1!" },
    prereqs: ["U5.S3", "U0.S5"],
    whyItMatters: "College Board loves shifted exponential functions $f(x) = a \\cdot b^x + c$ specifically because rushed test-takers grab $a$ (or $c$) as the $y$-intercept instead of plugging in $x = 0$ to compute $a + c$ using $b^0 = 1$.",
    intuition: "Remember the golden rule of exponents: any non-zero base raised to the zero power equals $1$, never $0$. So for $f(x) = 4(3)^x - 7$, plugging in $x = 0$ gives $f(0) = 4(1) - 7 = -3$, while the horizontal asymptote sits at $y = -7$. When a prompt gives a table of shifted exponential points, enter `(x1, y1)` in Bluebook Desmos and run `y1 ~ a*b^{x1} + c` (Hack H5) to recover $a, b, c$ directly.",
    keyRule: "For $f(x) = a \\cdot b^x + c$: horizontal asymptote is $y = c$, and $y$-intercept is $f(0) = a(1) + c = a + c$ (NEVER just $a$!).",
    steps: [
      "To find the $y$-intercept of ANY function, plug in $x = 0$ (using $b^0 = 1$).",
      "Read the horizontal asymptote directly as the vertical shift constant $y = c$.",
      "For table-based exponential equations, run `y1 ~ a*b^{x1}` or `y1 ~ a*b^{x1} + c` in Desmos (Hack H5).",
      "Check $R^2 = 1$ and verify the curve hits every table point."
    ],
    examples: [
      {
        title: "Worked Example 1: Shifted Exponential y-Intercept",
        mode: "annotated",
        prompt: "What is the $y$-coordinate of the $y$-intercept of $f(x) = 5(2)^x - 8$?",
        promptLatex: "f(0) = 5(2)^0 - 8 = 5(1) - 8",
        steps: [
          { latex: "-3", annotation: "Since 2^0 = 1, the y-intercept is 5 - 8 = -3 (not 5 and not -8)." }
        ]
      },
      {
        title: "Worked Example 2: Identifying the Horizontal Asymptote",
        mode: "predict",
        prompt: "As $x \\to -\\infty$, what horizontal line does $g(x) = 3(2)^x + 4$ approach?",
        promptLatex: "",
        steps: [
          { latex: "2^x \\to 0 \\implies g(x) \\to 0 + 4", annotation: "Set up the key equation or rule first." },
          { latex: "y = 4", annotation: "The constant shift +4 sets the horizontal asymptote." }
        ]
      }
    ],
    traps: [{ text: "Reading $a = 5$ as the $y$-intercept of $5(2)^x - 8$ instead of $a + c = -3$.", numericProof: "5(2)^0 - 8 = -3 != 5" }],
    refresherCard: { title: "Shifted Exponentials Card", bullets: ["b^0 = 1, so y-intercept of a·b^x + c is ALWAYS a + c.", "Horizontal asymptote is y = c.", "Desmos Hack H5: y1 ~ a*b^{x1} + c fits shifted tables."] }
  });

  def("U5.S6", "U5", "Nonlinear Word Problems & Context Domain Constraints", {
    contrastCard: { leftTitle: "Vertex x-Coordinate (When)", leftBody: "In h(t) = -16(t - 3)² + 144, t = 3 is WHEN the peak occurs (seconds).", rightTitle: "Vertex y-Coordinate (How High)", rightBody: "k = 144 is the MAXIMUM HEIGHT itself (feet). Always restrict context domain to t >= 0!" },
    hasWordScaffold: true,
    prereqs: ["U4.S2", "U5.S3", "U0.S7"],
    whyItMatters: "Projectile height, revenue optimization, and area-border quadratic word problems appear regularly in Advanced Math across both modules. Students lose easy points by reporting the time $t$ when height $h$ was asked, or by keeping a negative non-physical landing time.",
    intuition: "Nonlinear modeling prompts connect a physical story directly to key points on a parabola: the $y$-intercept $(0, c)$ is the launch height at $t = 0$, the vertex $(h, k)$ gives the time $h$ and value $k$ of the maximum or minimum, and the positive $x$-intercept is when the object hits the ground ($h(t) = 0$). In Bluebook Desmos (Hack H10), append `{x >= 0}` to the equation so only physically valid non-negative times appear, then click the peak or landing gray dot.",
    keyRule: "Append `{x >= 0}` in Desmos (H10); launch = $y$-intercept, peak = vertex $(h, k)$ (check whether time $h$ or value $k$ is asked!), landing = positive $x$-intercept.",
    steps: [
      "Read the final sentence first: does it ask for WHEN ($t$-coordinate) or HOW HIGH/MUCH ($y$-coordinate)?",
      "Match the story feature to the parabola point (launch = $t=0$, peak = vertex, ground = positive zero).",
      "In Desmos, graph the function with `{x >= 0}` so negative non-physical roots are hidden.",
      "Click the exact gray dot and double-check units."
    ],
    examples: [
      {
        title: "Worked Example 1: Projectile Peak Height vs. Peak Time",
        mode: "annotated",
        prompt: "A drone's height is $h(t) = -16(t - 3)^2 + 144$ for $t \\ge 0$. What is its maximum height, in feet?",
        promptLatex: "\\text{Vertex} = (3,\\; 144)",
        steps: [
          { latex: "144\\text{ feet}", annotation: "Peak occurs at t = 3 seconds, and the maximum height is k = 144 feet." }
        ]
      },
      {
        title: "Worked Example 2: Finding Landing Time",
        mode: "predict",
        prompt: "When does the drone in Example 1 hit the ground ($h(t) = 0$)?",
        promptLatex: "",
        steps: [
          { latex: "16(t - 3)^2 = 144 \\implies (t - 3)^2 = 9", annotation: "Set up the key equation or rule first." },
          { latex: "t = 6\\text{ seconds}", annotation: "Roots are t = 0 (launch) and t = 6 (landing)." }
        ]
      }
    ],
    traps: [{ text: "Reporting $t = 3$ seconds when the question asked for the maximum height ($144$ feet), or keeping a negative root.", numericProof: "t = 3 s != h = 144 ft" }],
    refresherCard: { title: "Nonlinear Context Card", bullets: ["Launch = (0, c); Peak = vertex (h, k); Ground = positive x-intercept.", "Append {x >= 0} in Desmos to hide negative-time roots.", "Double-check whether the target is x (time) or y (height/revenue)."] }
  });

  // ==================== UNIT 6 (5 Skills) ====================

  def("U6.S1", "U6", "Ratios, Proportions & Part-to-Part vs. Part-to-Whole", {
    contrastCard: { leftTitle: "Part-to-Part Ratio (a : b)", leftBody: "Compares two separate parts (e.g., 3 cobalt to 5 ivory). Total parts = a + b = 8!", rightTitle: "Part-to-Whole Fraction a/(a+b)", rightBody: "Use when given a GRAND TOTAL: Cobalt = (3/8) × Total." },
    hasWordScaffold: true,
    prereqs: ["REF.FRAC_PCT", "U0.S7"],
    whyItMatters: "Ratios and proportions open the Problem-Solving & Data Analysis domain (~15 percent of the Digital SAT) and appear on nearly every Module 1. Mixing up part-to-part ($a/b$) with part-to-whole ($a/(a+b)$) is the #1 distractor trap on these questions.",
    intuition: "Every ratio problem gives you a clean multiplier $k$: if the ratio of cobalt to ivory tiles is $3:5$, think of the shipment as $3k$ cobalt tiles, $5k$ ivory tiles, and $8k$ total tiles. Dividing the given total by $8$ immediately reveals $k$, and multiplying by $3$ gives cobalt tiles with zero confusion. In Desmos, you can also set up a direct proportion via Tilde Solve `3/8 ~ x1/total` (Hack H6).",
    keyRule: "For ratio $a : b$, set parts $= ak$ and $bk$, so **whole $= (a + b)k$**; solve for $k$ or use proportion $\\frac{a}{a+b} = \\frac{\\text{part}}{\\text{total}}$.",
    steps: [
      "Lock whether the given number is one PART or the WHOLE total.",
      "If given the whole total with ratio $a : b$, sum the parts ($a + b$) first.",
      "Compute one share $k = \\text{Total}/(a + b)$, then multiply by the target part's ratio number.",
      "Sanity-check that the two computed parts add back to the exact total."
    ],
    examples: [
      {
        title: "Worked Example 1: Part from Total",
        mode: "annotated",
        prompt: "The ratio of cobalt to ivory tiles is $3$ to $5$, and there are $72$ tiles total. How many are cobalt?",
        promptLatex: "\\text{Total parts} = 3 + 5 = 8",
        steps: [
          { latex: "k = \\frac{72}{8} = 9 \\implies \\text{Cobalt} = 3(9) = 27", annotation: "Check: 27 cobalt + 45 ivory = 72 total." }
        ]
      },
      {
        title: "Worked Example 2: Part from Other Part",
        mode: "predict",
        prompt: "If the ratio of red to blue beads is $4:7$ and there are $28$ red beads, how many blue beads are there?",
        promptLatex: "",
        steps: [
          { latex: "\\frac{4}{7} = \\frac{28}{b}", annotation: "Set up the key equation or rule first." },
          { latex: "b = 49", annotation: "Here 28 is one part (4k = 28 -> k = 7), so blue = 7(7) = 49." }
        ]
      }
    ],
    traps: [{ text: "Computing $(3/5)(72)$ instead of $(3/8)(72)$ when $72$ is the total.", numericProof: "(3/5)(72) = 43.2 != 27" }],
    refresherCard: { title: "Ratios Quick Card", bullets: ["Ratio a:b -> Total parts = a + b.", "Given total -> use a/(a+b); given other part -> use a/b.", "Always verify your two parts sum back to the given total."] }
  });

  def("U6.S2", "U6", "Multi-Step Unit Conversions & Squared/Cubed Units", {
    contrastCard: { leftTitle: "1D Linear Conversion", leftBody: "1 yard = 3 feet -> multiply by 3 once (5 yd = 15 ft).", rightTitle: "2D Area & 3D Volume Conversion", rightBody: "1 yd² = 3² = 9 ft²; 1 yd³ = 3³ = 27 ft³. Square for area, cube for volume!" },
    hasWordScaffold: true,
    prereqs: ["U6.S1"],
    whyItMatters: "College Board gives the linear conversion factor in parentheses (e.g., '(1 yard = 3 feet)') and then asks for square yards to square feet or cubic meters to cubic centimeters. Forgetting to square or cube the factor is a guaranteed distractor.",
    intuition: "Units obey the exact same exponent rules as variables. Because $1\\text{ yd} = 3\\text{ ft}$, squaring both sides yields $1\\text{ yd}^2 = (3\\text{ ft})^2 = 9\\text{ ft}^2$, and cubing both sides yields $1\\text{ yd}^3 = (3\\text{ ft})^3 = 27\\text{ ft}^3$. Write conversion fractions so unwanted units cancel diagonally—numerator against denominator—and chain every fraction on one clean Desmos line.",
    keyRule: "Arrange fractions so old units cancel diagonally; for **area** ($\\text{unit}^2$) **square** the factor, and for **volume** ($\\text{unit}^3$) **cube** the factor.",
    steps: [
      "Underline both the starting unit and target unit (check for 'square' or 'cubic'!).",
      "Write each conversion factor as a fraction so the unwanted unit cancels.",
      "Raise the conversion factor to the 2nd power for area units or the 3rd power for volume units.",
      "Multiply straight across on one Desmos line without intermediate rounding."
    ],
    examples: [
      {
        title: "Worked Example 1: Square Yards to Square Feet",
        mode: "annotated",
        prompt: "Convert $12$ square yards to square feet (1 yard = 3 feet).",
        promptLatex: "12\\text{ yd}^2 \\cdot \\left(\\frac{3\\text{ ft}}{1\\text{ yd}}\\right)^2",
        steps: [
          { latex: "12 \\times 9 = 108\\text{ ft}^2", annotation: "Square the factor 3 to get 9 ft² per yd²." }
        ]
      },
      {
        title: "Worked Example 2: Rate Conversion (mph to miles/min)",
        mode: "predict",
        prompt: "Convert $60$ miles per hour to miles per minute.",
        promptLatex: "",
        steps: [
          { latex: "\\frac{60\\text{ mi}}{1\\text{ hr}} \\cdot \\frac{1\\text{ hr}}{60\\text{ min}}", annotation: "Line up hours diagonally so hr cancels." },
          { latex: "1\\text{ mile per minute}", annotation: "Hours cancel diagonally, leaving miles per minute." }
        ]
      }
    ],
    traps: [{ text: "Multiplying $12\\text{ yd}^2$ by $3$ instead of $3^2 = 9$.", numericProof: "12 × 3 = 36 != 108" }],
    errorDebugger: { prompt: "A student converts $5\\text{ ft}^2$ to square inches by computing $5 \\times 12 = 60$. What is missing?", wrongStep: "Used the linear factor 12 instead of the area factor $12^2$.", fix: "Square the conversion factor: $5 \\times 12^2 = 5 \\times 144 = 720\\text{ in}^2$." },
    refresherCard: { title: "Unit Conversion Card", bullets: ["Line up conversion fractions so old units cancel diagonally.", "Area (square units) -> SQUARE the conversion factor.", "Volume (cubic units) -> CUBE the conversion factor."] }
  });

  def("U6.S3", "U6", "Percentages, Percent Change & Reverse Percentages", {
    contrastCard: { leftTitle: "Forward Discount (Original -> Sale)", leftBody: "Multiply Original by (1 - r): 20% off 100 dollars = 100 × 0.80 = 80 dollars.", rightTitle: "Reverse Discount (Sale -> Original)", rightBody: "DIVIDE Sale by (1 - r): 80 / 0.80 = 100 dollars. NEVER multiply 80 × 1.20 (= 96, WRONG!)." },
    hasWordScaffold: true,
    prereqs: ["REF.FRAC_PCT", "U0.S7"],
    whyItMatters: "Reverse percentage problems ('After a 20 percent discount, the sale price is 160 dollars. What was the original price?') are one of the highest-frequency Problem-Solving & Data Analysis questions on the Digital SAT, and Desmos percent regression solves them cleanly.",
    intuition: "Percentages always apply to the ORIGINAL base, never to the discounted price. A $20\\%$ discount means the sale price equals $80\\%$ of the original: $0.80x = \\text{Sale}$. To undo multiplying by $0.80$, you must DIVIDE by $0.80$—multiplying the sale price by $1.20$ takes $20\\%$ of the smaller number and always falls short. In Bluebook Desmos (Hack H13), you can type `80% of x1 ~ 160` verbatim and read `x1 = 200` immediately.",
    keyRule: "$\\text{New} = (1 \\pm r)\\cdot\\text{Original} \\implies \\text{Original} = \\frac{\\text{New}}{1 \\pm r}$; percent change $= \\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100\\%$.",
    steps: [
      "Identify whether you are given the ORIGINAL value (forward) or the FINAL discounted/taxed value (reverse).",
      "Convert the percent change into its multiplier $(1 + r)$ for increase or $(1 - r)$ for decrease.",
      "Set up $(1 \\pm r)x = \\text{Final}$ and divide by $(1 \\pm r)$ to recover the original.",
      "Desmos Hack H13: type `80% of x1 ~ Final` directly to verify."
    ],
    examples: [
      {
        title: "Worked Example 1: Reverse Discount",
        mode: "annotated",
        prompt: "After a $20\\%$ discount, an instrument costs $160$ dollars. What was its original price?",
        promptLatex: "0.80x = 160",
        steps: [
          { latex: "x = \\frac{160}{0.80} = 200\\text{ dollars}", annotation: "Check: 20% off 200 is 200 - 40 = 160 (whereas 160 × 1.20 = 192 is wrong!)." }
        ]
      },
      {
        title: "Worked Example 2: Percent Change Formula",
        mode: "predict",
        prompt: "A price rises from $80$ dollars to $100$ dollars. What is the percent increase?",
        promptLatex: "",
        steps: [
          { latex: "\\frac{100 - 80}{80} \\times 100\\%", annotation: "Set up the key equation or rule first." },
          { latex: "25\\%", annotation: "Always divide by the ORIGINAL value (80), not the new value (100)." }
        ]
      }
    ],
    traps: [{ text: "Multiplying the sale price by $1.20$ to undo a $20\\%$ discount, or dividing percent change by the new value instead of the original.", numericProof: "160 × 1.20 = 192 != 200" }],
    errorDebugger: { prompt: "After a $25\\%$ discount, a jacket costs $90$ dollars. A student computes $90 \\times 1.25 = 112.50$. Why is this wrong?", wrongStep: "Multiplied the sale price by $1.25$ instead of dividing by $0.75$.", fix: "Solve $0.75x = 90 \\implies x = 90/0.75 = 120$ dollars." },
    refresherCard: { title: "Reverse Percent Card", bullets: ["Forward: New = (1 ± r) × Original.", "Reverse: Original = New / (1 ± r) (NEVER multiply back!).", "Desmos Hack H13: type 80% of x1 ~ Sale directly."] }
  });

  def("U6.S4", "U6", "Successive Percent Changes & Multi-Variable Percent Chains", {
    microLabId: "U6.M1",
    hasWordScaffold: true,
    prereqs: ["U6.S3"],
    whyItMatters: "'The positive number a is 224% of b, and b is 25% less than c. If a is p% of c, what is p?' is a signature Band 6–7 Digital SAT prompt. Anchoring at $c = 100$ turns it into 10-second arithmetic.",
    intuition: "Back-to-back percent changes ALWAYS multiply, never add: $+20\\%$ followed by $-20\\%$ gives $(1.20)(0.80) = 0.96$ (a $4\\%$ net loss, NOT zero!). On multi-variable chains ($a, b, c$), anchor the rightmost variable at $c = 100$ and step forward one multiplier at a time—watching closely for '$p\\%$ OF' ($p/100$) versus '$p\\%$ GREATER THAN' ($1 + p/100$). In Desmos (Hack H13), chaining `(1.20)(0.80)` or `224% of 75` eliminates rounding drift.",
    keyRule: "Anchor the base variable at $100$ and **multiply** successive factors; distinguish '$p\\%$ of' ($(p/100)$) from '$p\\%$ greater than' ($(1 + p/100)$).",
    steps: [
      "Set the base variable (usually $c$) equal to $100$.",
      "Translate each link carefully: '$p\\%$ of' $= (p/100)$, '$p\\%$ greater than' $= (1 + p/100)$, '$p\\%$ less than' $= (1 - p/100)$.",
      "Multiply the factors in sequence (never add or subtract percentages!).",
      "Because $c = 100$, the final value of $a$ directly equals $p$ (omit the % sign in SPR)."
    ],
    examples: [
      {
        title: "Worked Example 1: 3-Variable Percent Chain",
        mode: "annotated",
        prompt: "If $a$ is $160\\%$ of $b$ and $b$ is $25\\%$ less than $c$, then $a$ is $p\\%$ of $c$. Find $p$.",
        promptLatex: "c = 100 \\implies b = 75 \\implies a = 1.60(75) = 120",
        steps: [
          { latex: "p = 120", annotation: "Since c = 100 and a = 120, a is 120% of c." }
        ]
      },
      {
        title: "Worked Example 2: Successive Up-Then-Down",
        mode: "predict",
        prompt: "A stock rises $20\\%$ on Monday and falls $20\\%$ on Tuesday. What is the net percent change?",
        promptLatex: "",
        steps: [
          { latex: "(1.20)(0.80) = 0.96", annotation: "Set up the key equation or rule first." },
          { latex: "-4\\%\\text{ (a 4\\% decrease)}", annotation: "100 -> 120 -> 96 (4% net loss, not 0%)." }
        ]
      }
    ],
    traps: [{ text: "Adding/subtracting successive percents ($160\\% - 25\\% = 135\\%$), or treating '150% greater than' as '150% of'.", numericProof: "1.60 × 0.75 = 1.20 (120%), not 135%" }],
    errorDebugger: { prompt: "A student translates '$a$ is $200\\%$ greater than $b$' as $a = 2b$. Why is that off by $b$?", wrongStep: "Treated '200% greater than' as '200% of'.", fix: "'200% greater than $b$' means $b + 2b = 3b$ (anchor $b = 100 \\implies 100 + 200 = 300 = 3b$)." },
    refresherCard: { title: "Percent Chains Card", bullets: ["Successive percent changes MULTIPLY, never add.", "Anchor the base variable at 100 on a-b-c chains.", "'p% of x' = (p/100)x; 'p% greater than x' = (1 + p/100)x."] }
  });

  def("U6.S5", "U6", "Density (D = m/V), Average Speed & Proportional Scaling", {
    contrastCard: { leftTitle: "Density Formula", leftBody: "D = m / V -> m = D · V and V = m / D. Match mass and volume units carefully!", rightTitle: "Average Speed (Harmonic)", rightBody: "Average Speed = Total Distance / Total Time. NEVER average the two speeds directly!" },
    hasWordScaffold: true,
    prereqs: ["U6.S1", "U6.S2"],
    whyItMatters: "Density ($D = m/V$), proportional scaling, and round-trip average speed are classic Digital SAT Problem-Solving & Data Analysis items that test formula rearrangement, unit cancellation, and harmonic rate reasoning without falling for the arithmetic-mean trap.",
    intuition: "Density is simply a unit rate of mass per unit volume ($D = m/V$), so units tell you immediately whether to multiply ($m = D \\cdot V$) or divide ($V = m/D$). For round-trip average speed (driving out at 30 mph and back at 60 mph), you spend twice as long at the slower speed—so the true average speed is always Total Distance divided by Total Time ($240/6 = 40$ mph, NEVER the simple average $(30+60)/2 = 45$ mph).",
    keyRule: "$D = \\frac{m}{V} \\implies m = D \\cdot V$; $\\text{Average Speed} = \\frac{\\text{Total Distance}}{\\text{Total Time}}$ (always slower than the arithmetic mean of two different speeds).",
    steps: [
      "For density, write $D = m/V$ and verify that units match (e.g., $\\text{g/cm}^3$ with $\\text{cm}^3$).",
      "For average speed, compute outbound time $t_1 = d_1/v_1$ and return time $t_2 = d_2/v_2$ separately.",
      "Divide Total Distance $(d_1 + d_2)$ by Total Time $(t_1 + t_2)$.",
      "Sanity-check: average speed must be strictly closer to the slower speed."
    ],
    examples: [
      {
        title: "Worked Example 1: Density Mass Calculation",
        mode: "annotated",
        prompt: "An alloy has density $7.5\\text{ g/cm}^3$ and volume $20\\text{ cm}^3$. Find its mass in grams.",
        promptLatex: "m = D \\cdot V = 7.5 \\times 20",
        steps: [
          { latex: "m = 150\\text{ grams}", annotation: "Units cancel cleanly: (g/cm³)(cm³) = g." }
        ]
      },
      {
        title: "Worked Example 2: Round-Trip Average Speed",
        mode: "predict",
        prompt: "A van drives $120$ miles at $30$ mph and returns $120$ miles at $60$ mph. Find the round-trip average speed.",
        promptLatex: "",
        steps: [
          { latex: "t_1 = 4\\text{ hr},\\; t_2 = 2\\text{ hr} \\implies \\frac{240}{4 + 2}", annotation: "Set up the key equation or rule first." },
          { latex: "40\\text{ mph}", annotation: "Total distance 240 / total time 6 = 40 mph (not 45 mph!)." }
        ]
      }
    ],
    traps: [{ text: "Averaging two speeds directly ($(30 + 60)/2 = 45$) instead of computing Total Distance / Total Time ($40$).", numericProof: "240 / (4 + 2) = 40 != 45" }],
    refresherCard: { title: "Density & Speed Card", bullets: ["D = m/V -> m = D·V and V = m/D.", "Average Speed = Total Distance / Total Time.", "Round-trip average speed is ALWAYS less than (v1 + v2)/2."] }
  });

})(typeof window !== "undefined" ? window : globalThis);
