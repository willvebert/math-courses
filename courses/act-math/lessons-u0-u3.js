/**
 * Vebert Does Math — ACT Math 7-Part Lessons: Units 0–3 (22 Skills: U0.S1–U3.S6)
 * File: courses/act-math/lessons-u0-u3.js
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

  // ---- UNIT 0 (6 Skills) ----

  def("U0.S1", "U0", "Enhanced ACT Pacing & Two-Pass Strategy", {
    microLabId: "U0.M1",
    whyItMatters: "The Enhanced ACT Math section gives you 50 minutes for 45 standalone 4-choice questions, averaging 67 seconds per item. Students rarely lose points from lack of effort; they lose points by getting trapped on one stubborn question in the middle while easier late-section questions go unanswered.",
    intuition: "Every scored question on the ACT is worth exactly one raw point whether it takes 18 seconds or four minutes. Treating the test as two disciplined passes lets you harvest every accessible point first at a steady nine questions per ten minutes benchmark. Because there is zero guessing penalty and four unmarked field-test items scattered inside the section, eliminating two impossible answers, bubbling your letter-of-the-day, flagging the question, and moving on protects both your clock and your composure.",
    keyRule: "Target $9$ questions every $10$ minutes ($45$ Qs / $50$ min). Cap Pass 1 at $90$–$120$ seconds per item, never leave a blank, and bank Pass 2 for flagged items.",
    steps: [
      "Check your pace every 10 minutes: Q9 at 10 min, Q18 at 20 min, Q27 at 30 min, Q36 at 40 min.",
      "If you have no clear setup after 90 seconds, eliminate impossible choices and enter your letter-of-the-day.",
      "Flag the item and advance immediately so you reach all accessible questions through Q45.",
      "Spend your final 5–8 minutes returning to flagged items in Pass 2."
    ],
    examples: [
      {
        title: "Worked Example 1: Mid-Section Pace Check",
        mode: "annotated",
        prompt: "You complete Question 18 right as the timer hits 20 minutes elapsed. Are you ahead, behind, or on pace?",
        promptLatex: "\\frac{45\\text{ Qs}}{50\\text{ min}} = \\frac{9\\text{ Qs}}{10\\text{ min}}",
        steps: [
          { latex: "20\\text{ min} = 2 \\times (10\\text{ min}) \\implies 2 \\times 9 = 18\\text{ Qs}", annotation: "You are right on pace with 30 minutes remaining for 27 questions." }
        ]
      },
      {
        title: "Worked Example 2: Guessing Odds After Elimination",
        mode: "predict",
        prompt: "You eliminate 2 impossible choices on a 4-choice item. What is the probability your guess is correct?",
        promptLatex: "P(\\text{correct}) = \\frac{1}{4 - 2}",
        steps: [
          { latex: "\\frac{1}{2} = 50\\%", annotation: "Eliminating 2 distractors doubles your odds from 25% to 50% with zero wrong-answer penalty." }
        ]
      }
    ],
    traps: [{ text: "Leaving a hard question blank to avoid a penalty. Numeric proof: guessing on 4 blank 4-choice items averages $4 \\times 0.25 = 1$ free raw point, while leaving them blank guarantees $0$.", numericProof: "4 × 0.25 = +1 raw point vs 0" }],
    refresherCard: { title: "Pacing Quick Card", bullets: ["45 questions in 50 minutes = 9 Qs per 10 minutes.", "41 scored + 4 unmarked field-test items; 4 choices per item.", "Zero guessing penalty: never leave any answer blank."] }
  });

  def("U0.S2", "U0", "Back-Solving & Plugging In Numbers", {
    contrastCard: {
      title: "Back-Solving vs. Plugging In Numbers",
      left: { label: "Back-Solving (Numeric Choices)", latex: "\\text{Test B or C first}", summary: "Use when the 4 choices are ascending numbers. Testing a middle choice tells you whether the true answer is larger or smaller." },
      right: { label: "Plugging In (Variable Choices)", latex: "\\text{Pick } x = 2, 3, 5", summary: "Use when variables appear in all 4 choices. Pick a small non-trivial number—never 0 or 1—and match the numeric output." },
      takeaway: "Avoid $0$ and $1$ when plugging in because distinct algebraic formulas collide at $0$ and $1$."
    },
    whyItMatters: "Enhanced ACT answer choices are always strictly ordered when numeric and frequently contain variables on equivalent-expression questions. Back-solving and plugging in numbers turn messy algebraic setups into fast, low-error arithmetic checks that verify your answer in seconds.",
    intuition: "When a word problem gives four concrete numbers sorted from least to greatest, one of those four numbers is guaranteed to satisfy the story. Testing choice B or C first cuts the search space in half immediately because you can see if the result is too large or too small. Likewise, when an algebraic identity holds for all nonzero values of a variable, it must hold for a safe test value like 3 or 5, letting you bypass error-prone factoring.",
    keyRule: "For numeric choices, test B or C first and use direction. For variable choices, plug in $2, 3,$ or $5$ (never $0$ or $1$) and evaluate all 4 choices.",
    steps: [
      "Scan the 4 choices: numeric values trigger Back-Solving; variables in choices trigger Plugging In.",
      "For Back-Solving, plug B or C into the prompt and eliminate high or low choices in one check.",
      "For Plugging In, choose a clean prime like 3 or 5 that obeys any domain restriction.",
      "Evaluate the stem and test all 4 choices; if two collide, pick a second safe number."
    ],
    examples: [
      {
        title: "Worked Example 1: Plugging In Safely",
        mode: "annotated",
        prompt: "Which expression is equivalent to $\\frac{n^2 + 3n}{n}$ for $n > 0$? Test with $n = 3$.",
        promptLatex: "\\frac{3^2 + 3(3)}{3} = \\frac{18}{3} = 6",
        steps: [
          { latex: "n + 3 \\big|_{n=3} = 3 + 3 = 6", annotation: "Only n + 3 matches 6; n = 0 is undefined and n = 1 risks collisions." }
        ]
      },
      {
        title: "Worked Example 2: Back-Solving Ascending Choices",
        mode: "predict",
        prompt: "Choices are 12, 16, 20, 24 for $2x - 5 = 35$. Start at B (16) or C (20).",
        promptLatex: "2x - 5 = 35 \\quad \\text{(Choices: } 12,\\; 16,\\; 20,\\; 24\\text{)}",
        steps: [
          { latex: "\\text{Test C }(x = 20):\\; 2(20) - 5 = 40 - 5 = 35", annotation: "Testing C (20) hits 35 on the very first check—no need to test A or D." }
        ]
      }
    ],
    traps: [{ text: "Plugging in $x = 1$ to test equivalence. Numeric proof: $x^2$ and $x^3$ both equal $1$ at $x = 1$, but at $x = 3$ they give $9$ vs. $27$.", numericProof: "1² = 1³ = 1, but 3² = 9 ≠ 27" }],
    refresherCard: { title: "Back-Solve & Plug-In Card", bullets: ["Numeric ascending choices: start at B or C.", "Variable choices: pick 2, 3, or 5—never 0 or 1.", "Check all 4 choices when plugging in to catch accidental ties."] }
  });

  def("U0.S3", "U0", "Smart Calculator & Graphing Shortcuts", {
    calculatorFastPath: {
      desmos: "Digital ACT: Open Desmos (Degrees default) for nonlinear intersections (`y = LHS`, `y = RHS`), regressions (`y1 ~ m*x1 + b`), and fraction conversion (click the fraction icon). Never type disabled `sec`/`csc`/`cot` or `mad`/`cov`.",
      paper: "Paper ACT (TI-84 / non-CAS): Use `MATH → Frac` for exact fractions, `Y=` + `2nd → CALC → intersect` for nonlinear crossings, `STAT → CALC` for regressions, and confirm `MODE → DEGREE` before any trig."
    },
    contrastCard: {
      title: "When Mental Algebra Wins vs. When ACT Desmos Wins",
      left: { label: "Mental / Paper Wins (<15s)", latex: "3x + 7 = 22", summary: "2-step linear equations, simple fractions, and memorized Beast formulas are 3x faster by hand than typing." },
      right: { label: "ACT Desmos Wins", latex: "x^3 - 4x = 2^x - 3", summary: "Multi-root intersections, regressions, systems of inequalities, and ugly decimals are faster and safer in Desmos." },
      takeaway: "Use the fastest accurate tool—never open Desmos for a 4-second mental equation, and never grind ugly algebra when split-graphing works."
    },
    whyItMatters: "The online Enhanced ACT embeds the official ACT Testing Desmos calculator (Degrees default), while paper test-takers use an approved non-CAS handheld. Knowing immediately when to calculate mentally versus when to graph saves 5 to 8 minutes across a full 45-question section.",
    intuition: "A calculator is a speed multiplier only when typing takes less time than thinking. Entering a 2-step linear equation into a grapher wastes twenty seconds, whereas typing a nonlinear equation like a cubic equal to an exponential as two separate y-equations reveals every real intersection in five seconds. Always check angle mode—ACT Testing Desmos opens in Degrees—and avoid disabled functions like sec, csc, or cot by writing 1/cos, 1/sin, and 1/tan instead.",
    keyRule: "Mental algebra for 1–2 step linear arithmetic; ACT Desmos split-graph ($y=\\text{LHS}, y=\\text{RHS}$), tables, and `lcm/gcd/nCr` for multi-step or nonlinear items.",
    steps: [
      "Read the stem first and classify it as Mental (<15s), Quick Calc, or Graph/Regression.",
      "On ACT Desmos, verify Degrees (default) vs. Radians before any trig input.",
      "Swap non-x variables (a, p, t) to x when graphing equations.",
      "Click gray dots for exact roots, vertices, and intersections."
    ],
    examples: [
      {
        title: "Worked Example 1: Recognizing a Mental Win",
        mode: "annotated",
        prompt: "Solve $4x - 9 = 19$ in under 5 seconds.",
        promptLatex: "4x = 28 \\implies x = 7",
        steps: [
          { latex: "x = \\frac{19 + 9}{4} = 7", annotation: "Mental arithmetic beats typing into any calculator." }
        ]
      },
      {
        title: "Worked Example 2: Recognizing a Desmos Win",
        mode: "predict",
        prompt: "How many real solutions does $x^3 - 4x = 2^x - 3$ have?",
        promptLatex: "y = x^3 - 4x, \\quad y = 2^x - 3",
        steps: [
          { latex: "\\text{Count gray intersection dots}", annotation: "Split-graphing shows every real solution immediately without impossible algebra." }
        ]
      }
    ],
    traps: [{ text: "Using tilde (~) regression on a multi-root equation. Numeric proof: $x^2 = 9$ has two solutions ($-3$ and $3$), but `x^2 ~ 9` reports only a single root.", numericProof: "x² = 9 has ±3; ~ returns only 1 root" }],
    refresherCard: { title: "Tool Decision Card", bullets: ["1–2 step linear: solve mentally.", "Nonlinear intersections: split into y = LHS and y = RHS.", "ACT Desmos opens in Degrees; use 1/sin, 1/cos, 1/tan for reciprocals."] }
  });

  def("U0.S4", "U0", "Rapid Formula Recall (The Beast Drill)", {
    contrastCard: {
      title: "Must-Memorize vs. Given in (Note: ...)",
      left: { label: "Memorize (Never Given)", latex: "m = -\\frac{A}{B},\\; 180(n-2)", summary: "Slope, midpoint, distance, quadratic formula, circle equation, triangle/trapezoid/circle area, Pythagorean triples, SOHCAHTOA." },
      right: { label: "Often Given in (Note: ...)", latex: "V_{\\text{sphere}} = \\frac{4}{3}\\pi r^3", summary: "Law of Sines/Cosines, sphere/cone volume, ellipse area (πab), and rare unit conversions." },
      takeaway: "ACT provides zero reference sheet at the front of the test—lock the core Beast formulas into instant recall."
    },
    whyItMatters: "Unlike the SAT, the ACT Math section provides no formula reference sheet at the start of the test. Memorizing the high-frequency Beast formulas prevents 30-second mid-exam freezes on coordinate geometry, polygons, circles, quadratics, and right triangles.",
    intuition: "Every Beast formula is easier to remember when tied to a quick sanity anchor. If you hesitate on the polygon interior angle sum, plug in a triangle (n = 3): 180(3 - 2) = 180 degrees confirms the minus-two immediately. If you hesitate on standard-form slope, rearrange Ax + By = C to By = -Ax + C in your head so the negative sign in -A/B never disappears. Rapid retrieval turns formula questions into 15-second points.",
    keyRule: "Lock in $m=-A/B$, $d=\\sqrt{\\Delta x^2+\\Delta y^2}$, $(x-h)^2+(y-k)^2=r^2$, $180(n-2)$, $\\frac{n(n-3)}{2}$, Vieta ($-b/a$, $c/a$), and triples $3\\text{-}4\\text{-}5, 5\\text{-}12\\text{-}13, 8\\text{-}15\\text{-}17, 7\\text{-}24\\text{-}25$.",
    steps: [
      "Read the prompt and name the exact geometric or algebraic formula before touching numbers.",
      "Run a 2-second anchor test (such as n = 3 for polygons) if you feel any doubt.",
      "Check diameter vs. radius and r vs. r² before substituting values."
    ],
    examples: [
      {
        title: "Worked Example 1: Polygon Interior Angle Sum",
        mode: "annotated",
        prompt: "Find the interior angle sum of an octagon ($n = 8$).",
        promptLatex: "180(n - 2)",
        steps: [
          { latex: "180(8 - 2) = 180(6) = 1080^\\circ", annotation: "Check with n = 3: 180(1) = 180° confirms the formula." }
        ]
      },
      {
        title: "Worked Example 2: Vieta's Sum of Roots",
        mode: "predict",
        prompt: "Find the sum of the solutions to $2x^2 - 10x + 7 = 0$.",
        promptLatex: "r_1 + r_2 = -\\frac{b}{a}",
        steps: [
          { latex: "-\\frac{-10}{2} = 5", annotation: "No need for the quadratic formula—use -b/a directly." }
        ]
      }
    ],
    traps: [{ text: "Using $180n$ instead of $180(n-2)$. Numeric proof: for a triangle ($n=3$), $180(3) = 540^\\circ$, which is $360^\\circ$ too large.", numericProof: "n = 3: 180(3) = 540° ≠ 180°" }],
    refresherCard: { title: "Beast Formula Essentials", bullets: ["Line: m = -A/B; Circle: (x - h)² + (y - k)² = r².", "Polygon: sum = 180(n - 2), diagonals = n(n - 3)/2.", "Quadratics: sum = -b/a, product = c/a, discriminant = b² - 4ac."] }
  });

  def("U0.S5", "U0", "4-Step Word Problem Breakdown (T-G-U-M)", {
    microLabId: "U0.M2",
    hasWordScaffold: true,
    whyItMatters: "Over 20 percent of Enhanced ACT Math items are cross-coded as Modeling word problems. Most missed word problems are not algebra errors—they happen because students solve for the wrong target, get distracted by background dates, or plug years into a monthly rate.",
    intuition: "Reading a word problem from top to bottom invites cognitive overload because your brain tries to store every number before knowing what matters. The T-G-U-M protocol flips the order: read the final sentence first to lock the exact Target, strip narrative fluff to extract Givens, run a deliberate Unit and Boundary Audit (months vs. years, diameter vs. radius, starting at zero vs. one), and only then Model, solve, and run a 5-second magnitude sanity check.",
    keyRule: "**T**arget first -> **G**ivens & noise stripping -> **U**nit/boundary audit -> **M**odel, solve & sanity-check.",
    steps: [
      "T (Target First): Read the final question sentence first and circle the exact target and its units.",
      "G (Givens): Extract numbers and rate/base roles; cross out story fluff like dates or names.",
      "U (Unit Audit): Reconcile mismatched units (years to months, minutes to hours, diameter to radius).",
      "M (Model & Sanity): Write the equation, solve, and check whether the magnitude makes real-world sense."
    ],
    examples: [
      {
        title: "Worked Example 1: Years-to-Months Unit Audit",
        mode: "annotated",
        prompt: "A gym opened in 2019 charges a 35-dollar registration fee plus 20 dollars per month. Find the total cost for 3 years.",
        promptLatex: "C = 35 + 20m, \\quad m = 3 \\times 12 = 36",
        steps: [
          { latex: "\\text{Strip '2019'}; \\quad 3\\text{ years} = 36\\text{ months}", annotation: "Step G & U: Ignore background year and convert years to months." },
          { latex: "C = 35 + 20(36) = 755\\text{ dollars}", annotation: "Step M: Fixed fee once + monthly rate × 36." }
        ]
      },
      {
        title: "Worked Example 2: Sanity Check on Magnitude",
        mode: "predict",
        prompt: "A student gets 95 dollars for the 3-year gym membership ($35 fee + $20/month). What sanity check catches the bug immediately?",
        promptLatex: "\\text{Fee } = 35,\\quad \\text{Rate } = 20/\\text{mo},\\quad \\text{Time } = 3\\text{ years}",
        steps: [
          { latex: "20 \\times 12 = 240\\text{ dollars/year} \\implies 3\\text{ years} > 700", annotation: "95 dollars is less than half of one year—unit mismatch caught!" },
          { latex: "35 + 20(36) = 755\\text{ dollars}", annotation: "Always convert 3 years = 36 months before substituting." }
        ]
      }
    ],
    traps: [{ text: "Plugging years directly into a per-month rate. Numeric proof: $35 + 20(3) = 95$ instead of $35 + 20(36) = 755$.", numericProof: "35 + 20(3) = 95 vs 35 + 20(36) = 755" }],
    errorDebugger: {
      prompt: "Find the mistake in finding the 2-year cost of a 40-dollar fee plus 15 dollars/month plan.",
      lines: ["Fixed fee b = 40, rate m = 15/month", "C = 40 + 15t", "Substitute t = 2: C = 40 + 15(2) = 70"],
      errorLineIndex: 2,
      reasons: [
        { label: "Substituted 2 years into a monthly variable instead of 24 months.", correct: true, feedback: "Exact catch! Convert 2 years = 24 months before substituting." },
        { label: "Swapped the fixed fee and the monthly rate.", correct: false, feedback: "b = 40 and m = 15 were assigned correctly on Line 1." }
      ],
      counterexample: "2 years = 24 months, so the true cost is 40 + 15(24) = 400 dollars, not 70 dollars."
    },
    refresherCard: { title: "T-G-U-M Checklist", bullets: ["T: Read the last sentence first.", "G: Ignore story fluff (dates, names).", "U: Match rate units (months/hours) to time units.", "M: Run a 5-second magnitude check."] }
  });

  def("U0.S6", "U0", "English-to-Math Translation & Hidden Equations", {
    hasWordScaffold: true,
    prereqs: ["U0.S5"],
    contrastCard: {
      title: "Boundary Inequalities & Subtraction Order",
      left: { label: "Order Reversal", latex: "A\\text{ less than }B \\to B - A", summary: "'5 less than twice x' reverses reading order to 2x - 5, never 5 - 2x." },
      right: { label: "Inclusive Boundaries", latex: "\\text{at most }(\\le),\\; \\text{at least }(\\ge)", summary: "'At most 150' means ≤ 150 (150 is allowed); 'at least 150' means ≥ 150." },
      takeaway: "Test every translated phrase with a concrete number like $x = 10$ to confirm order and parentheses."
    },
    whyItMatters: "ACT test writers deliberately embed English phrasing traps—like 'A less than B', 'at most', 'twice the sum', and overtime hours 'over 40'—so that literal left-to-right translation produces one of the three wrong choices every time.",
    intuition: "Algebraic translation is a precision dictionary, not a left-to-right copy job. Whenever English says '5 less than 12', you instinctively compute 12 - 5 = 7, which proves the phrase 'less than' reverses the two terms. Similarly, 'twice the sum of x and 5' demands parentheses 2(x + 5), and overtime pay 'for each hour over 40' applies only to (h - 40) hours rather than all h hours.",
    keyRule: "$A$ less than $B \\to B - A$; at most $\\to \\le$; at least $\\to \\ge$; twice the sum $\\to 2(x+k)$; hours over $40 \\to (h-40)$.",
    steps: [
      "Underline trigger verbs ('is', 'totals' -> =) and boundary words ('at most' -> ≤, 'at least' -> ≥).",
      "Reverse terms around 'less than' or 'fewer than'.",
      "Wrap grouped nouns ('the sum of', 'the difference of') in parentheses before multiplying.",
      "Plug in a concrete test number (like x = 10 or h = 41) to verify the expression."
    ],
    examples: [
      {
        title: "Worked Example 1: Reversing 'Less Than'",
        mode: "annotated",
        prompt: "Translate '7 less than 3 times a number n'.",
        promptLatex: "3n - 7",
        steps: [
          { latex: "n = 10 \\implies 7\\text{ less than }30 = 23 = 3(10) - 7", annotation: "Concrete test confirms 3n - 7, not 7 - 3n." }
        ]
      },
      {
        title: "Worked Example 2: Setup-Only Overtime Pay",
        mode: "predict",
        prompt: "Pay is 16 dollars/hr for the first 40 hours and 24 dollars/hr for hours over 40. Write total pay for $h > 40$ hours.",
        promptLatex: "\\text{Regular: } 16/\\text{hr (first } 40\\text{ hr)},\\quad \\text{Overtime: } 24/\\text{hr (over } 40\\text{)}",
        steps: [
          { latex: "\\text{Regular pay} = 16(40),\\quad \\text{Overtime hours} = h - 40", annotation: "Only hours beyond 40 earn the overtime rate." },
          { latex: "16(40) + 24(h - 40) \\quad (h = 41 \\implies 664)", annotation: "Concrete check at h = 41 confirms the setup." }
        ]
      }
    ],
    traps: [{ text: "Writing $A - B$ for '$A$ less than $B$'. Numeric proof: $4$ less than $10$ is $10 - 4 = 6$, not $4 - 10 = -6$.", numericProof: "10 - 4 = 6 ≠ 4 - 10 = -6" }],
    errorDebugger: {
      prompt: "Spot the translation error for: 'A budget of at most 200 dollars for a 50-dollar fee plus 10 dollars per ticket t.'",
      lines: ["Total cost = 10t + 50", "'at most 200' translates to >= 200", "10t + 50 >= 200"],
      errorLineIndex: 1,
      reasons: [
        { label: "'At most 200' means 200 is the upper ceiling (≤ 200), not ≥ 200.", correct: true, feedback: "Correct! At most = ≤, at least = ≥." },
        { label: "Total cost should be 50t + 10.", correct: false, feedback: "10 is per ticket and 50 is the fixed fee." }
      ],
      counterexample: "Spending 250 dollars violates a budget of 'at most 200', so 10t + 50 ≤ 200 is required."
    },
    refresherCard: { title: "Translation Matrix Card", bullets: ["A less than B -> B - A (reverse order).", "At most -> ≤ ; at least -> ≥.", "Overtime hours over 40 -> (h - 40), not h."] }
  });

  // ---- UNIT 1 (5 Skills) ----

  def("U1.S1", "U1", "Divisibility, GCF/LCM & Scientific Notation", {
    contrastCard: {
      title: "GCF vs. LCM & Repeating Cycles",
      left: { label: "GCF vs. LCM", latex: "\\operatorname{lcm}(a,b) = \\frac{ab}{\\gcd(a,b)}", summary: "GCF divides into both numbers (smaller); LCM is a multiple of both numbers (larger)." },
      right: { label: "Repeating Decimal Cycle", latex: "\\text{pos} \\bmod L", summary: "Divide the target digit position by the repeating block length L and read the remainder (0 maps to the last digit)." },
      takeaway: "Use `lcm(a,b)`, `gcd(a,b)`, and `mod(n,k)` directly in ACT Desmos to check arithmetic in 3 seconds."
    },
    whyItMatters: "Number theory questions appear reliably in the first half of the ACT and occasionally as late-section closure or repeating-decimal puzzles. Knowing exact GCF/LCM relationships, mod-cycle indexing, and rational-irrational closure turns tricky number puzzles into quick points.",
    intuition: "Prime factorization exposes the DNA of any integer: GCF keeps the lowest shared powers while LCM keeps the highest powers across both numbers. Repeating decimals obey exact clock arithmetic—dividing the target digit position by the block length tells you exactly where you land in the cycle. Finally, adding any rational number to an irrational number can never become rational, because subtracting the rational back would force the irrational to be rational.",
    keyRule: "$\\operatorname{lcm}(a,b) = \\frac{a\\cdot b}{\\gcd(a,b)}$; repeating block length $L$ uses $\\text{pos} \\bmod L$; $\\text{Rational} + \\text{Irrational} = \\text{Irrational}$.",
    steps: [
      "For GCF/LCM, find GCF first (or use ACT Desmos `gcd(a,b)` / `lcm(a,b)`).",
      "For repeating decimals, count block length L, divide position by L, and map remainder 1..L-1, 0 -> last digit.",
      "For scientific notation division, divide coefficients and subtract powers of 10."
    ],
    examples: [
      {
        title: "Worked Example 1: LCM via GCF",
        mode: "annotated",
        prompt: "Find $\\operatorname{lcm}(18, 24)$.",
        promptLatex: "\\operatorname{lcm}(18, 24) = \\frac{18 \\times 24}{6} = 72",
        steps: [
          { latex: "\\gcd(18, 24) = 6", annotation: "Largest shared factor is 6." },
          { latex: "\\frac{432}{6} = 72", annotation: "Divide product by GCF." }
        ]
      },
      {
        title: "Worked Example 2: Repeating Decimal Cycle",
        mode: "predict",
        prompt: "Find the 38th digit of $0.\\overline{2749}$.",
        promptLatex: "38 = 4(9) + 2",
        steps: [
          { latex: "\\text{Remainder } 2 \\implies \\text{2nd digit} = 7", annotation: "Cycle length is 4; remainder 2 selects 7." }
        ]
      }
    ],
    traps: [{ text: "Multiplying $a \\times b$ without dividing by $\\gcd(a,b)$. Numeric proof: $\\operatorname{lcm}(12, 18) = 36$, not $12 \\times 18 = 216$.", numericProof: "lcm(12, 18) = 36 ≠ 216" }],
    refresherCard: { title: "Number Theory Quick Card", bullets: ["lcm(a,b) = (a × b) / gcd(a,b).", "Repeating block length L: take position mod L (rem 0 = last digit).", "Rational + Irrational is ALWAYS irrational."] }
  });

  def("U1.S2", "U1", "Absolute Value Expressions & Equations", {
    prereqs: ["REF.FRAC_PCT"],
    contrastCard: {
      title: "Two-Branch Equation vs. Impossible Negative",
      left: { label: "|ax + b| = c (c > 0)", latex: "ax+b = c \\;\\text{or}\\; ax+b = -c", summary: "Isolate the bars first, then split into BOTH the positive and negative branches." },
      right: { label: "|ax + b| = -c (c > 0)", latex: "\\text{No real solution } (\\varnothing)", summary: "Distance from zero is never negative—stop immediately if isolated |...| equals a negative number." },
      takeaway: "Never drop the negative branch: every $|ax+b| = c$ ($c>0$) has TWO solutions."
    },
    whyItMatters: "Absolute value equations and sums of absolute value solutions show up on almost every ACT exam. The single most common ACT distractor is the value obtained by solving only the positive branch and ignoring the negative branch.",
    intuition: "Absolute value measures unsigned distance on a number line, so two different points sit at distance c from the center—one to the right (+c) and one to the left (-c). Always isolate the absolute value bars completely before splitting into two equations. Once you have both branches solved, re-read the stem carefully to see whether it asks for a single root, both roots, or their sum.",
    keyRule: "Isolate $|u| = c$. If $c > 0$, solve BOTH $u = c$ and $u = -c$. If $c < 0$, there is no real solution.",
    steps: [
      "Isolate the absolute value expression on one side of the equation.",
      "Check the sign of the right-hand side: if negative, answer is no solution (∅).",
      "Split into two linear equations: inside = +c and inside = -c.",
      "Solve both branches and compute the exact target asked (e.g., sum of solutions)."
    ],
    examples: [
      {
        title: "Worked Example 1: Sum of Both Branches",
        mode: "annotated",
        prompt: "Find the sum of all real solutions to $|2x - 6| = 10$.",
        promptLatex: "2x - 6 = 10 \\quad \\text{or} \\quad 2x - 6 = -10",
        steps: [
          { latex: "2x = 16 \\implies x = 8; \\quad 2x = -4 \\implies x = -2", annotation: "Solve both branches." },
          { latex: "8 + (-2) = 6", annotation: "Sum both solutions." }
        ]
      },
      {
        title: "Worked Example 2: Quick Two-Branch Check",
        mode: "predict",
        prompt: "Solve $|x + 3| = 7$ for both values of $x$.",
        promptLatex: "x + 3 = \\pm 7",
        steps: [
          { latex: "x = 4 \\quad \\text{or} \\quad x = -10", annotation: "Check: |4+3| = 7 and |-10+3| = |-7| = 7." }
        ]
      }
    ],
    traps: [{ text: "Solving only the positive branch. Numeric proof: $|x - 4| = 6$ has solutions $10$ and $-2$; dropping $-2$ gives sum $10$ instead of $8$.", numericProof: "10 + (-2) = 8 ≠ 10" }],
    errorDebugger: {
      prompt: "Find the bug in solving $|3x - 9| = 12$.",
      lines: ["3x - 9 = 12", "3x = 21", "The only solution is x = 7"],
      errorLineIndex: 2,
      reasons: [
        { label: "Dropped the negative branch 3x - 9 = -12 (which gives x = -1).", correct: true, feedback: "Always solve BOTH +12 and -12." },
        { label: "Added 9 incorrectly on Line 2.", correct: false, feedback: "12 + 9 = 21 is correct." }
      ],
      counterexample: "Substitute x = -1: |3(-1) - 9| = |-12| = 12, proving x = -1 is a second valid solution."
    },
    refresherCard: { title: "Absolute Value Card", bullets: ["Isolate |...| before splitting.", "Split into BOTH +c and -c when c > 0.", "Check if the stem asks for x or the sum/product of all solutions."] }
  });

  def("U1.S3", "U1", "Integer/Rational Exponents & Exact Radicals", {
    prereqs: ["REF.FRAC_PCT"],
    contrastCard: {
      title: "Root-First Rational Exponents vs. Negative Exponents",
      left: { label: "Fractional Exponent", latex: "a^{m/n} = (\\sqrt[n]{a})^m", summary: "Denominator n is the root; numerator m is the power. Always take the root first to keep numbers tiny." },
      right: { label: "Negative Exponent", latex: "a^{-k} = \\frac{1}{a^k}", summary: "A negative exponent flips the base across the fraction bar—it does NOT make a positive base negative." },
      takeaway: "For $8^{2/3}$, take $\\sqrt[3]{8} = 2$ first, then $2^2 = 4$."
    },
    whyItMatters: "Rational exponents and simplified exact radicals appear across both algebra and geometry (Pythagorean theorem and special right triangles) on every Enhanced ACT form. Evaluating root-first avoids huge powers, eliminates decimal rounding confusion, and catches classic sign and fraction distractors.",
    intuition: "Think of a fractional exponent as a flower: the denominator sits in the roots underground while the numerator is the power on top. Taking the nth root first shrinks 27 down to 3 before squaring to 9, instead of wrestling with 729. For exact radicals like the square root of 72, pulling out the largest perfect square factor (36) leaves a clean 6 times root 2 in one step.",
    keyRule: "$a^{m/n} = (\\sqrt[n]{a})^m$, $a^{-k} = 1/a^k$, and $\\sqrt{k^2 m} = k\\sqrt{m}$ for $k > 0$.",
    steps: [
      "For $a^{m/n}$, evaluate the $n$th root $\\sqrt[n]{a}$ first, then raise to the $m$th power.",
      "For negative exponents, take the reciprocal of the base without flipping its sign.",
      "To simplify $\\sqrt{N}$, factor out the largest perfect square $k^2$ dividing $N$."
    ],
    examples: [
      {
        title: "Worked Example 1: Root-First Evaluation",
        mode: "annotated",
        prompt: "Evaluate $27^{2/3}$.",
        promptLatex: "27^{2/3} = (\\sqrt[3]{27})^2",
        steps: [
          { latex: "\\sqrt[3]{27} = 3 \\implies 3^2 = 9", annotation: "Root first keeps arithmetic effortless." }
        ]
      },
      {
        title: "Worked Example 2: Simplifying an Exact Radical",
        mode: "predict",
        prompt: "Simplify $\\sqrt{72}$ into exact radical form.",
        promptLatex: "\\sqrt{72} = \\sqrt{36 \\cdot 2}",
        steps: [
          { latex: "\\sqrt{36}\\cdot\\sqrt{2} = 6\\sqrt{2}", annotation: "36 is the largest perfect square dividing 72." }
        ]
      }
    ],
    traps: [{ text: "Multiplying the base by the fractional exponent. Numeric proof: $8^{2/3} = 4$, whereas $8 \\times \\frac{2}{3} = \\frac{16}{3}$.", numericProof: "8^(2/3) = 4 ≠ 16/3" }],
    refresherCard: { title: "Exponents & Radicals Card", bullets: ["a^(m/n) = (n-th root of a)^m (root first!).", "a^(-k) = 1 / a^k (flips position, not sign).", "Pull out largest perfect square from inside √N."] }
  });

  def("U1.S4", "U1", "Complex & Imaginary Numbers (Powers & Conjugates)", {
    microLabId: "U1.M1",
    prereqs: ["U1.S3"],
    whyItMatters: "Complex number arithmetic—powers of i, FOILing (a + bi)(c + di), and rationalizing denominators with conjugates—is a staple of questions 25 through 45 on the ACT. One clean rule (i squared equals negative one) unlocks every one of these points.",
    intuition: "Multiplying by i rotates a number 90 degrees counterclockwise on the complex plane, so four multiplications bring you right back to 1. That means any high power like i to the 47th only depends on the remainder when 47 is divided by 4. When multiplying conjugates (a + bi)(a - bi), the imaginary cross terms cancel and -b squared times i squared flips to +b squared. If you use ACT Testing Desmos Complex Mode, remember the critical trap: turning Complex Mode ON switches Desmos to Radians, and turning it OFF does not reset to Degrees—always click Degrees manually afterward.",
    keyRule: "$i^1=i,\\; i^2=-1,\\; i^3=-i,\\; i^4=1$ (cycle mod 4); $(a+bi)(a-bi) = a^2 + b^2$. **ACT Desmos:** Reset wrench to **Degrees** after Complex Mode OFF.",
    steps: [
      "For $i^n$, divide $n$ by $4$ and use the remainder ($1\\to i, 2\\to -1, 3\\to -i, 0\\to 1$).",
      "For products, FOIL normally and immediately substitute $i^2 = -1$.",
      "For division $\\frac{p+qi}{a+bi}$, multiply top and bottom by the conjugate $(a - bi)$.",
      "If using ACT Desmos Complex Mode, turn it OFF and manually click **Degrees** before doing any trig."
    ],
    examples: [
      {
        title: "Worked Example 1: High Power of i",
        mode: "annotated",
        prompt: "Evaluate $i^{55}$ (Note: $i^2 = -1$).",
        promptLatex: "55 = 4(13) + 3",
        steps: [
          { latex: "i^{55} = i^3 = -i", annotation: "Remainder 3 maps to -i." }
        ]
      },
      {
        title: "Worked Example 2: Conjugate Product",
        mode: "predict",
        prompt: "Evaluate $(4 + 3i)(4 - 3i)$.",
        promptLatex: "4^2 - (3i)^2 = 16 - 9i^2",
        steps: [
          { latex: "16 - 9(-1) = 16 + 9 = 25", annotation: "Always a² + b², never a² - b²." }
        ]
      }
    ],
    traps: [{ text: "Writing $(a+bi)(a-bi) = a^2 - b^2$ by forgetting $i^2 = -1$. Numeric proof: $(3+2i)(3-2i) = 9 - 4(-1) = 13$, not $5$.", numericProof: "9 - 4(-1) = 13 ≠ 5" }],
    errorDebugger: {
      prompt: "Spot the error in simplifying $(2 + 5i)(2 - 5i)$.",
      lines: ["(2 + 5i)(2 - 5i) = 4 - 25i^2", "Substitute i^2 = 1 -> 4 - 25(1)", "Answer = -21"],
      errorLineIndex: 1,
      reasons: [
        { label: "Substituted i² = +1 instead of i² = -1.", correct: true, feedback: "i² = -1, so 4 - 25(-1) = 4 + 25 = 29." },
        { label: "Dropped the middle 20i term.", correct: false, feedback: "+10i and -10i cancel out correctly." }
      ],
      counterexample: "4 - 25(-1) = 4 + 25 = 29, which is strictly positive."
    },
    refresherCard: { title: "Complex Numbers Card", bullets: ["Mod-4 cycle: i¹ = i, i² = -1, i³ = -i, i⁴ = 1.", "(a + bi)(a - bi) = a² + b².", "ACT Desmos: After turning Complex Mode OFF, manually click Degrees!"] }
  });

  def("U1.S5", "U1", "Matrices & Vectors (Ops, Dimensions & Determinants)", {
    microLabId: "U1.M2",
    whyItMatters: "Matrices and 2D vectors appear in the upper-score band (Q30–Q45) of the Enhanced ACT. Because the tested rules are compact and predictable—dimension compatibility, 2x2 determinants, entrywise operations, and Pythagorean vector magnitudes—they offer fast, reliable high-tier points.",
    intuition: "Matrix dimensions are always written Row by Column. Two matrices can multiply only when their inner dimensions match, and the outer dimensions give the product size. For a 2 by 2 matrix, the determinant ad minus bc measures area scaling. On ACT Testing Desmos, there is no Matrix Calculator tool, so use row-by-row lists like `[10, -13, -8, 11] - [-9, -17, -8, 14]` for addition or subtraction, and compute 2 by 2 determinants and products by hand.",
    keyRule: "Product $(m\\times n)(n\\times p) \\to (m\\times p)$; $\\det\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix} = ad - bc$; vector magnitude $\\|\\langle v_x, v_y\\rangle\\| = \\sqrt{v_x^2 + v_y^2}$.",
    steps: [
      "Check dimensions (rows × cols) first: inner numbers must match for multiplication.",
      "For 2×2 determinants, multiply main diagonal (ad) and subtract anti-diagonal (bc).",
      "For entrywise matrix add/subtract in ACT Desmos, enter row-by-row lists `[a, b, c, d]`.",
      "For vector magnitude, apply the Pythagorean theorem to components."
    ],
    examples: [
      {
        title: "Worked Example 1: 2×2 Determinant",
        mode: "annotated",
        prompt: "Find the determinant of $\\begin{bmatrix} 5 & -2 \\\\ 3 & 4 \\end{bmatrix}$.",
        promptLatex: "ad - bc = (5)(4) - (-2)(3)",
        steps: [
          { latex: "20 - (-6) = 26", annotation: "Watch double negatives when subtracting bc." }
        ]
      },
      {
        title: "Worked Example 2: Vector Magnitude",
        mode: "predict",
        prompt: "Find $\\|\\vec{v}\\|$ for $\\vec{v} = \\langle -6, 8 \\rangle$.",
        promptLatex: "\\sqrt{(-6)^2 + 8^2}",
        steps: [
          { latex: "\\sqrt{36 + 64} = \\sqrt{100} = 10", annotation: "Recognize the 6-8-10 Pythagorean triple." }
        ]
      }
    ],
    traps: [{ text: "Adding $ad + bc$ instead of subtracting $ad - bc$. Numeric proof: for $\\begin{bmatrix}4&3\\\\2&5\\end{bmatrix}$, $\\det = 20 - 6 = 14$, not $26$.", numericProof: "4(5) - 3(2) = 14 ≠ 26" }],
    errorDebugger: {
      prompt: "Find the mistake in checking whether a 2×3 matrix times a 2×3 matrix is defined.",
      lines: ["Dimensions are (2 × 3) and (2 × 3)", "Both matrices have the exact same size", "Therefore their matrix product is a 2 × 3 matrix"],
      errorLineIndex: 2,
      reasons: [
        { label: "Inner dimensions are 3 and 2, which do NOT match—the product is undefined.", correct: true, feedback: "Same size allows matrix ADDITION, not multiplication!" },
        { label: "A 2×3 matrix has 3 rows and 2 columns.", correct: false, feedback: "Dimensions are always Rows × Columns." }
      ],
      counterexample: "(2 × 3) · (3 × 2) is defined and gives (2 × 2); (2 × 3) · (2 × 3) is undefined."
    },
    refresherCard: { title: "Matrices & Vectors Card", bullets: ["(m × n)(n × p) -> (m × p); inner dimensions must match.", "2×2 determinant = ad - bc.", "ACT Desmos has no Matrix Calculator: use row-by-row lists for add/subtract."] }
  });

  // ---- UNIT 2 (5 Skills) ----

  def("U2.S1", "U2", "Ratios, Proportions & Part-to-Whole Scaling", {
    prereqs: ["REF.FRAC_PCT", "U0.S5"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Part-to-Part Ratio vs. Part-to-Whole Fraction",
      left: { label: "Part-to-Part (a : b)", latex: "\\frac{A}{B} = \\frac{a}{b}", summary: "Compares one subgroup directly against another subgroup." },
      right: { label: "Part-to-Whole", latex: "\\frac{A}{\\text{Total}} = \\frac{a}{a + b}", summary: "Add all ratio parts (a + b) to get the total denominator before scaling a whole pool." },
      takeaway: "A $3:5$ ratio means $3k$ and $5k$ for a total of $8k$—never divide the total by $5$!"
    },
    whyItMatters: "Ratios and proportional scaling sit at the heart of Integrating Essential Skills (20 percent of the Enhanced ACT). Almost every ACT ratio distractor exploits the slip between part-to-part (a/b) and part-to-whole (a/(a+b)), making this pattern essential for quick accuracy.",
    intuition: "Attaching a shared multiplier k to every number in a ratio makes part-to-whole problems foolproof. If brass to percussion is 3 to 5, write 3k brass and 5k percussion. Immediately you see the entire band is 3k + 5k = 8k students. Dividing the total headcount by 8 yields one part k, and multiplying by 3 gives the exact subgroup count.",
    keyRule: "If $A:B = a:b$, write $A = ak$, $B = bk$, and $\\text{Total} = (a+b)k$, so $A = \\frac{a}{a+b}\\cdot\\text{Total}$.",
    steps: [
      "Attach a scale factor k to each ratio term (ak, bk, ck).",
      "Check whether the given number is a single part or the combined Total.",
      "Solve for k, then multiply by the exact ratio piece asked in the question."
    ],
    examples: [
      {
        title: "Worked Example 1: Part-to-Whole Headcount",
        mode: "annotated",
        prompt: "In a band of 72 students, the ratio of brass to percussion is 3:5. How many play brass?",
        promptLatex: "3k + 5k = 72 \\implies 8k = 72",
        steps: [
          { latex: "k = 9 \\implies \\text{Brass} = 3(9) = 27", annotation: "Total parts = 3 + 5 = 8." }
        ]
      },
      {
        title: "Worked Example 2: Three-Part Ratio",
        mode: "predict",
        prompt: "Angles of a triangle are in ratio 2:3:4. Find the largest angle.",
        promptLatex: "2k + 3k + 4k = 180^\\circ",
        steps: [
          { latex: "9k = 180^\\circ \\implies k = 20^\\circ \\implies 4(20^\\circ) = 80^\\circ", annotation: "Multiply k by the largest ratio part (4)." }
        ]
      }
    ],
    traps: [{ text: "Dividing the total by one part instead of the sum of parts. Numeric proof: for ratio $3:5$ and total $40$, brass is $\\frac{3}{8}(40) = 15$, not $\\frac{3}{5}(40) = 24$.", numericProof: "(3/8)(40) = 15 ≠ (3/5)(40) = 24" }],
    errorDebugger: {
      prompt: "Find the mistake in finding red marbles when red:blue = 2:3 and total = 50.",
      lines: ["Ratio of red to blue is 2:3", "Red = (2/3) × 50", "Red ≈ 33.3"],
      errorLineIndex: 1,
      reasons: [
        { label: "Used part-to-part denominator 3 instead of total parts 2 + 3 = 5.", correct: true, feedback: "Red is 2/5 of the total: (2/5)(50) = 20." },
        { label: "Multiplied by 50 instead of dividing.", correct: false, feedback: "You multiply total by the part-to-whole fraction 2/5." }
      ],
      counterexample: "20 red + 30 blue = 50 total, and 20:30 simplifies cleanly to 2:3."
    },
    refresherCard: { title: "Ratios Quick Card", bullets: ["Write a:b as ak and bk; Total = (a + b)k.", "Never divide a total pool by a single part.", "Confirm the question asks for the first part, second part, or difference."] }
  });

  def("U2.S2", "U2", "Unit Rates, Dimensional Analysis & Time Math", {
    prereqs: ["U2.S1"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Unit Conversion Chains vs. Dimensional Analysis",
      left: { label: "Unit Conversion", latex: "45\\text{ min} = \\frac{45}{60}\\text{ hr}", summary: "Arrange conversion factors so unwanted units cancel diagonally from numerator to denominator." },
      right: { label: "Unitless Formula Check", latex: "k = \\frac{\\text{dollars}}{\\text{crates}\\cdot\\frac{\\text{lb}}{\\text{crate}}}", summary: "Substitute each variable's unit directly into the formula and cancel matching units." },
      takeaway: "Never multiply miles per HOUR by MINUTES without dividing by $60$ first."
    },
    whyItMatters: "Enhanced ACT tests both multi-step unit conversions (minutes to hours, feet to miles) and unitless dimensional analysis where you must determine the units of a constant k inside a formula. Treating units like algebraic factors guarantees accuracy.",
    intuition: "Units cancel exactly like common factors in fractions. If a delivery van moves at 60 miles per hour for 40 minutes, writing 'miles/hour' next to 'minutes' makes the mismatch jump off the page—you must multiply by (1 hour / 60 minutes) so hours and minutes cancel cleanly. The exact same cancellation solves formula-unit questions like k = c / (n · w) without needing any numbers at all.",
    keyRule: "Write units explicitly on every factor and cancel matching numerator/denominator units before computing.",
    steps: [
      "Audit the rate's denominator unit against the given time or length unit.",
      "Multiply by conversion fractions (e.g., 1 hr / 60 min) until unwanted units cancel.",
      "For dimensional analysis, replace each variable with its unit fraction and simplify."
    ],
    examples: [
      {
        title: "Worked Example 1: Minutes to Hours",
        mode: "annotated",
        prompt: "How many miles does a van travel at 54 mph in 40 minutes?",
        promptLatex: "54\\frac{\\text{mi}}{\\text{hr}} \\cdot \\frac{40}{60}\\text{ hr} = 36\\text{ mi}",
        steps: [
          { latex: "\\frac{40}{60} = \\frac{2}{3}\\text{ hr} \\implies 54 \\cdot \\frac{2}{3} = 36", annotation: "Convert minutes to hours first." }
        ]
      },
      {
        title: "Worked Example 2: Dimensional Analysis",
        mode: "predict",
        prompt: "In $k = \\frac{c}{nw}$, $c$ is dollars, $n$ is crates, and $w$ is pounds/crate. Find the units of $k$.",
        promptLatex: "\\frac{\\text{dollars}}{\\text{crates} \\cdot \\frac{\\text{pounds}}{\\text{crate}}}",
        steps: [
          { latex: "\\frac{\\text{dollars}}{\\text{pound}}", annotation: "Crates cancel in the denominator." }
        ]
      }
    ],
    traps: [{ text: "Multiplying mph by minutes. Numeric proof: $60\\text{ mph}$ for $30\\text{ min}$ is $30\\text{ miles}$, not $60 \\times 30 = 1800\\text{ miles}$.", numericProof: "60 × (30/60) = 30 ≠ 1800" }],
    refresherCard: { title: "Rates & Units Card", bullets: ["Convert minutes to hours by dividing by 60.", "Write units as fractions and cancel diagonally.", "1 mile = 5,280 feet; 1 yard = 3 feet; 1 foot = 12 inches."] }
  });

  def("U2.S3", "U2", "Percent Of, Percent Change & Compound Percents", {
    microLabId: "U2.M1",
    prereqs: ["REF.FRAC_PCT"],
    whyItMatters: "Reverse percents (finding an original pre-discount price) and successive percent changes are among the highest-frequency traps on the Enhanced ACT Math section. Mastering single-line multipliers eliminates both wrong-base and additive-percent traps permanently across business, tax, and modeling problems.",
    intuition: "Every percent increase or decrease is a multiplier applied to the current base: a 25 percent discount leaves 75 percent of the original price, so New = 0.75 · Old. To work backward to the original price, you must divide by 0.75 rather than adding 25 percent of the smaller sale price. Likewise, successive changes chain by multiplication—raising a price by 20 percent and then cutting it by 20 percent gives (1.20)(0.80) = 0.96, a net 4 percent drop rather than breaking even.",
    keyRule: "$\\text{New} = \\text{Old}(1 \\pm r)$; $\\text{Old} = \\frac{\\text{New}}{1 \\pm r}$; successive changes multiply: $(1 \\pm r_1)(1 \\pm r_2)$.",
    steps: [
      "Convert every percent to a decimal by dividing by 100 (watch fractional percents like 0.5% = 0.005).",
      "For percent change, always divide (New - Old) by the ORIGINAL value.",
      "For reverse percents, divide the final value by (1 ± r)—never add r% of the new value.",
      "For chained percents, multiply the multipliers together."
    ],
    examples: [
      {
        title: "Worked Example 1: Reverse Discount",
        mode: "annotated",
        prompt: "After a 20% discount, a jacket costs 64 dollars. Find the original price.",
        promptLatex: "0.80P = 64 \\implies P = \\frac{64}{0.80} = 80",
        steps: [
          { latex: "P = \\frac{64}{0.80} = 80\\text{ dollars}", annotation: "Divide by 0.80; adding 20% of 64 gives the trap 76.80." }
        ]
      },
      {
        title: "Worked Example 2: Successive Percent Chain",
        mode: "predict",
        prompt: "A 100-dollar stock rises 20% then drops 20%. Find the final price.",
        promptLatex: "100(1.20)(0.80)",
        steps: [
          { latex: "100(0.96) = 96\\text{ dollars}", annotation: "Net change is -4%, not 0%." }
        ]
      }
    ],
    traps: [{ text: "Adding successive percents. Numeric proof: $+20\\%$ then $-20\\%$ gives $(1.2)(0.8) = 0.96$ ($-4\\%$), not $0\\%$.", numericProof: "(1.20)(0.80) = 0.96 ≠ 1.00" }],
    errorDebugger: {
      prompt: "Find the mistake in recovering the original price of a 75-dollar item after a 25% discount.",
      lines: ["Sale price = 75 after 25% off", "Add back 25% of 75: 75 × 1.25", "Original price = 93.75"],
      errorLineIndex: 1,
      reasons: [
        { label: "Took 25% of the discounted price instead of dividing by (1 - 0.25) = 0.75.", correct: true, feedback: "0.75P = 75 gives P = 100 dollars." },
        { label: "Multiplied 75 × 1.25 incorrectly.", correct: false, feedback: "The arithmetic 93.75 is right, but the formula is wrong." }
      ],
      counterexample: "25% off 100 dollars is 75 dollars, whereas 25% off 93.75 is 70.31 dollars."
    },
    refresherCard: { title: "Percents Quick Card", bullets: ["Original = New / (1 ± r).", "Successive changes multiply: (1 ± r₁)(1 ± r₂).", "Percent change = (New - Old) / Old × 100%."] }
  });

  def("U2.S4", "U2", "Averages, Weighted Averages & Missing-Value Mean", {
    prereqs: ["U0.S5"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Convert Every Average into a Total Sum",
      left: { label: "Missing Score", latex: "\\text{Sum} = \\text{Mean} \\times n", summary: "Multiply target mean by the NEW count (n + 1), then subtract the current sum." },
      right: { label: "Weighted Group Mean", latex: "\\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}", summary: "Weight each group mean by its group size—never average two group means directly unless n₁ = n₂." },
      takeaway: "The Golden Rule of ACT Averages: immediately convert every mean into a **Sum**."
    },
    whyItMatters: "Missing-value mean questions ('what score is needed on the 5th test to raise the average to 85?') and weighted group averages appear on nearly every ACT Math form. Converting averages to sums solves them in two lines.",
    intuition: "You cannot add or subtract averages directly, but you can always add and subtract total sums. If four tests average 80, they represent a total bank of 320 points. To average 84 across five tests, the bank must reach 5 × 84 = 420 points. Subtracting 320 from 420 immediately reveals the required 5th test score of 100.",
    keyRule: "$\\text{Sum} = \\text{Mean} \\times n$. Missing score $= (n+1)\\cdot\\text{Target Mean} - n\\cdot\\text{Current Mean}$.",
    steps: [
      "Compute the current total sum: n × current mean.",
      "Compute the target total sum using the UPDATED count: (n + 1) × target mean.",
      "Subtract current sum from target sum to find the missing value."
    ],
    examples: [
      {
        title: "Worked Example 1: Required Next Score",
        mode: "annotated",
        prompt: "First 4 tests average 82. What 5th score raises the mean to 85?",
        promptLatex: "5(85) - 4(82) = 425 - 328 = 97",
        steps: [
          { latex: "\\text{Target Sum} = 425, \\; \\text{Current Sum} = 328 \\implies x = 97", annotation: "Sanity check: 97 > 85 to pull 4 lower scores up." }
        ]
      },
      {
        title: "Worked Example 2: Weighted Mean",
        mode: "predict",
        prompt: "3 students average 70 and 7 students average 90. Find the combined mean.",
        promptLatex: "\\frac{3(70) + 7(90)}{3 + 7}",
        steps: [
          { latex: "\\frac{210 + 630}{10} = 84", annotation: "Pulled toward the larger group (90), not the midpoint 80." }
        ]
      }
    ],
    traps: [{ text: "Averaging two group means directly when group sizes differ. Numeric proof: 3 at 70 and 7 at 90 averages $84$, not $(70+90)/2 = 80$.", numericProof: "(210 + 630)/10 = 84 ≠ 80" }],
    refresherCard: { title: "Averages Quick Card", bullets: ["Sum = Mean × n.", "Always update n to (n + 1) when adding a new score.", "Weighted mean pulls closer to the larger group."] }
  });

  def("U2.S5", "U2", "Multi-Step Modeling: Distance-Rate-Time & Limits", {
    prereqs: ["U2.S2", "U2.S3"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Round-Trip Average Speed vs. Arithmetic Mean",
      left: { label: "True Average Speed", latex: "\\frac{d_1 + d_2}{t_1 + t_2}", summary: "Always divide TOTAL distance by TOTAL time. Always strictly less than the simple midpoint of two unequal speeds." },
      right: { label: "Arithmetic Mean Trap", latex: "\\frac{r_1 + r_2}{2}\\;(\\text{WRONG!})", summary: "Fails because you spend MORE time traveling at the slower speed than at the faster speed." },
      takeaway: "For equal outbound and return distances, average speed is the harmonic mean $\\frac{2 r_1 r_2}{r_1 + r_2} < \\frac{r_1 + r_2}{2}$."
    },
    whyItMatters: "Round-trip average speed and integer capacity or budget constraints are signature Level 3 Modeling items on the Enhanced ACT. Knowing why the naive arithmetic speed average always overestimates saves you from the most famous trap in rate problems.",
    intuition: "Imagine riding 60 miles uphill at 30 mph (2 hours) and 60 miles back downhill at 60 mph (1 hour). Because you spent twice as long at the slower speed, the overall average cannot be the halfway mark of 45 mph—it is pulled down to 120 miles / 3 hours = 40 mph. Computing each leg's time separately works for every distance-rate-time story.",
    keyRule: "$\\text{Average Speed} = \\frac{\\text{Total Distance}}{\\text{Total Time}}$ (compute $t_1 = d_1/r_1$ and $t_2 = d_2/r_2$ separately).",
    steps: [
      "Compute time for Leg 1: t₁ = d₁ / r₁.",
      "Compute time for Leg 2: t₂ = d₂ / r₂.",
      "Divide total distance (d₁ + d₂) by total time (t₁ + t₂).",
      "Sanity check: for equal distances, the answer must be strictly LESS than (r₁ + r₂)/2."
    ],
    examples: [
      {
        title: "Worked Example 1: Round-Trip Speed",
        mode: "annotated",
        prompt: "Ride 60 miles at 30 mph and return 60 miles at 60 mph. Find average speed.",
        promptLatex: "\\frac{60 + 60}{2 + 1} = \\frac{120}{3} = 40\\text{ mph}",
        steps: [
          { latex: "t_1 = 2\\text{ hr}, \\; t_2 = 1\\text{ hr} \\implies \\text{Avg} = 40\\text{ mph}", annotation: "Strictly below the midpoint 45 mph." }
        ]
      },
      {
        title: "Worked Example 2: 120-Mile Round Trip",
        mode: "predict",
        prompt: "Drive 120 miles at 40 mph and return 120 miles at 60 mph. Find average speed.",
        promptLatex: "\\frac{240}{3 + 2}",
        steps: [
          { latex: "\\frac{240}{5} = 48\\text{ mph}", annotation: "Less than the arithmetic mean 50 mph." }
        ]
      }
    ],
    traps: [{ text: "Averaging the two speeds directly. Numeric proof: $40$ mph out and $60$ mph back gives $240/5 = 48$ mph, not $(40+60)/2 = 50$ mph.", numericProof: "240 / 5 = 48 ≠ 50" }],
    errorDebugger: {
      prompt: "Spot the flaw in computing round-trip average speed for 90 miles out at 30 mph and 90 miles back at 45 mph.",
      lines: ["Outbound speed = 30 mph, return speed = 45 mph", "Average speed = (30 + 45) / 2", "Average speed = 37.5 mph"],
      errorLineIndex: 1,
      reasons: [
        { label: "Averaged speeds instead of dividing Total Distance (180) by Total Time (3 + 2 = 5 hr).", correct: true, feedback: "180 / 5 = 36 mph." },
        { label: "Divided 75 by 2 incorrectly.", correct: false, feedback: "75/2 = 37.5 is arithmetically right, but the method is invalid." }
      ],
      counterexample: "At 37.5 mph for 5 hours, you would cover 187.5 miles, not 180 miles."
    },
    refresherCard: { title: "Distance-Rate-Time Card", bullets: ["Average Speed = Total Distance / Total Time.", "Never average two speeds directly on a round trip.", "Sanity check: round-trip average < (r₁ + r₂)/2."] }
  });

  // ---- UNIT 3 (6 Skills) ----

  def("U3.S1", "U3", "Multi-Step Linear Equations & Expression Targets", {
    prereqs: ["REF.LINEAR_FORMS"],
    contrastCard: {
      title: "Solve for x vs. Target Expression",
      left: { label: "Standard Solve", latex: "3x + 4 = 19 \\implies x = 5", summary: "Isolate x cleanly and verify by plugging back into the original equation." },
      right: { label: "Target Expression Trap", latex: "\\text{Find } 2x - 1 \\implies 9", summary: "ACT frequently places x = 5 as Choice A to catch students who stop one step early." },
      takeaway: "Always re-read the final 5 words of the stem before clicking an answer."
    },
    whyItMatters: "Multi-step linear equations are the bread and butter of Q1–Q20, and ACT loves adding a one-step twist—asking for 2x + 3 or (9x + 3) cubed instead of x. Spotting expression targets and direct multiples saves time and prevents careless misses.",
    intuition: "Sometimes you do not even need to isolate x: if 3x + 1 = 2 and the question asks for (9x + 3) cubed, noticing that 9x + 3 is simply 3 times (3x + 1) yields 6 cubed = 216 in three seconds. When no shortcut appears, clear fractions first, distribute negatives carefully across every term inside parentheses, solve for x, and plug into the exact target expression.",
    keyRule: "Distribute negatives to every term, isolate $x$, and ALWAYS substitute into the exact target expression requested.",
    steps: [
      "Check if the target expression is a direct multiple of the given equation.",
      "Otherwise clear fractions/parentheses carefully (watch negative signs).",
      "Isolate x, then substitute x into the target expression asked in the stem."
    ],
    examples: [
      {
        title: "Worked Example 1: Target Expression",
        mode: "annotated",
        prompt: "Given $4x - 5 = 11$, find $3x + 2$.",
        promptLatex: "4x = 16 \\implies x = 4 \\implies 3(4) + 2 = 14",
        steps: [
          { latex: "x = 4", annotation: "Do NOT stop here—4 will be a distractor!" },
          { latex: "3(4) + 2 = 14", annotation: "Substitute into the requested target." }
        ]
      },
      {
        title: "Worked Example 2: Direct Multiple Shortcut",
        mode: "predict",
        prompt: "Given $3x + 1 = 2$, find $(9x + 3)^3$.",
        promptLatex: "9x + 3 = 3(3x + 1) = 3(2) = 6",
        steps: [
          { latex: "6^3 = 216", annotation: "Recognize 9x + 3 = 3(3x + 1) to skip fractions." }
        ]
      }
    ],
    traps: [{ text: "Stopping at $x$ when asked for $2x + 5$. Numeric proof: if $3x = 12$, $x = 4$ is a distractor while $2(4) + 5 = 13$.", numericProof: "x = 4 vs target 2x + 5 = 13" }],
    refresherCard: { title: "Linear Equations Card", bullets: ["Check if the target is a multiple of the given side.", "Distribute negative signs to every term inside parentheses.", "Re-read the final question to confirm whether it wants x or an expression."] }
  });

  def("U3.S2", "U3", "Linear & Compound Inequalities on Number Lines", {
    prereqs: ["U3.S1"],
    contrastCard: {
      title: "Dividing by Positive vs. Negative",
      left: { label: "Divide by +a", latex: "3x > -12 \\implies x > -4", summary: "Keep the inequality direction unchanged—even if the right side is negative." },
      right: { label: "Divide by -a", latex: "-3x > 12 \\implies x < -4", summary: "Flip the inequality sign immediately whenever you multiply or divide by a negative." },
      takeaway: "Only multiplying or dividing by a NEGATIVE flips the sign. Open circle = strict (<, >); closed circle = inclusive (≤, ≥)."
    },
    whyItMatters: "ACT tests linear and compound inequalities both algebraically and via shaded number-line graphs across Q10–Q30. Forgetting to flip the inequality sign when dividing by a negative coefficient is the single most common algebraic distractor in Unit 3.",
    intuition: "Why does multiplying by -1 flip an inequality? Look at the number line: 2 is to the right of 1 (2 > 1), but multiplying both by -1 reflects them across zero so -2 sits to the left of -1 (-2 < -1). Every time you multiply or divide both sides by a negative number, the entire number line mirrors, reversing every inequality sign.",
    keyRule: "Multiplying or dividing by a negative number ALWAYS flips $<$ to $>$ (and $\\le$ to $\\ge$). Strict signs use open circles; inclusive signs use closed dots.",
    steps: [
      "Isolate the variable term just like a linear equation.",
      "If the coefficient on x is negative, divide AND flip the inequality sign simultaneously.",
      "Match open circles (<, >) vs. closed circles (≤, ≥) on the number line."
    ],
    examples: [
      {
        title: "Worked Example 1: Negative Coefficient Flip",
        mode: "annotated",
        prompt: "Solve $-4x + 7 \\le 23$.",
        promptLatex: "-4x \\le 16 \\implies x \\ge -4",
        steps: [
          { latex: "-4x \\le 16", annotation: "Subtract 7 from both sides." },
          { latex: "x \\ge -4", annotation: "Divide by -4 and flip ≤ to ≥." }
        ]
      },
      {
        title: "Worked Example 2: Quick Test Point Check",
        mode: "predict",
        prompt: "Verify $x \\ge -4$ for $-4x + 7 \\le 23$ using $x = 0$.",
        promptLatex: "-4(0) + 7 = 7 \\le 23\\;(\\text{True})",
        steps: [
          { latex: "0 \\ge -4\\text{ matches } 7 \\le 23", annotation: "Plugging in x = 0 confirms the direction in 2 seconds." }
        ]
      }
    ],
    traps: [{ text: "Forgetting to flip the sign when dividing by a negative. Numeric proof: in $-2x > 6$, $x = -4$ works ($8 > 6$), so $x < -3$, not $x > -3$.", numericProof: "-2(-4) = 8 > 6 confirms x < -3" }],
    errorDebugger: {
      prompt: "Find the mistake in solving $-3x + 5 > 14$.",
      lines: ["-3x > 9", "Divide both sides by -3", "x > -3"],
      errorLineIndex: 2,
      reasons: [
        { label: "Divided by -3 without flipping '>' to '<'.", correct: true, feedback: "Dividing by a negative reverses the sign: x < -3." },
        { label: "Subtracted 5 incorrectly on Line 1.", correct: false, feedback: "14 - 5 = 9 is correct." }
      ],
      counterexample: "Test x = 0 (which satisfies x > -3): -3(0) + 5 = 5, which is NOT greater than 14."
    },
    refresherCard: { title: "Inequalities Quick Card", bullets: ["Divide/multiply by negative -> FLIP sign.", "Strict (<, >) = open circle; inclusive (≤, ≥) = closed dot.", "Test x = 0 in the original inequality to confirm direction."] }
  });

  def("U3.S3", "U3", "Slope, Intercepts, Parallel & Perpendicular Lines", {
    microLabId: "U3.M1",
    prereqs: ["REF.LINEAR_FORMS"],
    whyItMatters: "Coordinate lines appear multiple times on every Enhanced ACT Math exam—especially extracting slope from standard form Ax + By = C, computing two-point slope, and finding the exact slope of a parallel or perpendicular line.",
    intuition: "Slope measures rise over run. In standard form Ax + By = C, moving Ax across the equals sign changes its sign before dividing by B, which is why m = -A/B always carries a negative sign. Parallel lines share the exact same tilt (equal slopes), while perpendicular lines meet at 90 degrees so one rises where the other falls, requiring both a reciprocal flip and a sign flip.",
    keyRule: "$m = \\frac{y_2-y_1}{x_2-x_1}$; for $Ax + By = C$, $m = -\\frac{A}{B}$; parallel $m_\\parallel = m$; perpendicular $m_\\perp = -\\frac{1}{m}$.",
    steps: [
      "Read standard form Ax + By = C directly as slope m = -A/B.",
      "For a parallel line, keep the exact same slope m.",
      "For a perpendicular line, flip the fraction AND change its sign (-1/m)."
    ],
    examples: [
      {
        title: "Worked Example 1: Perpendicular Slope from Standard Form",
        mode: "annotated",
        prompt: "Find the slope of a line perpendicular to $3x + 5y = 14$.",
        promptLatex: "m = -\\frac{3}{5} \\implies m_\\perp = \\frac{5}{3}",
        steps: [
          { latex: "m = -\\frac{A}{B} = -\\frac{3}{5}", annotation: "Extract slope from standard form." },
          { latex: "m_\\perp = +\\frac{5}{3}", annotation: "Take the negative reciprocal." }
        ]
      },
      {
        title: "Worked Example 2: Two-Point Slope",
        mode: "predict",
        prompt: "Find the slope through $(-2, 5)$ and $(4, -7)$.",
        promptLatex: "m = \\frac{-7 - 5}{4 - (-2)}",
        steps: [
          { latex: "\\frac{-12}{6} = -2", annotation: "Keep subtraction order consistent in numerator and denominator." }
        ]
      }
    ],
    traps: [{ text: "Dropping the negative sign in $m = -A/B$ or forgetting to flip the sign for perpendicular lines. Numeric proof: $2x + 3y = 6$ has slope $-2/3$, perpendicular slope $+3/2$, and $(-2/3)(3/2) = -1$.", numericProof: "(-2/3)(3/2) = -1" }],
    errorDebugger: {
      prompt: "Find the error in finding the perpendicular slope to $4x + 5y = 20$.",
      lines: ["Standard form 4x + 5y = 20 has slope m = -4/5", "Take the reciprocal for perpendicular slope", "m_perp = -5/4"],
      errorLineIndex: 2,
      reasons: [
        { label: "Took the reciprocal without flipping the sign (must be +5/4).", correct: true, feedback: "Perpendicular slopes satisfy m₁ · m₂ = -1, so +5/4 is required." },
        { label: "Line 1 slope should be +4/5.", correct: false, feedback: "m = -A/B = -4/5 is right." }
      ],
      counterexample: "(-4/5)(-5/4) = +1 ≠ -1; only (+5/4) gives product -1."
    },
    refresherCard: { title: "Lines & Slopes Card", bullets: ["Ax + By = C -> m = -A/B.", "Parallel: m₁ = m₂.", "Perpendicular: m₁ · m₂ = -1 (flip fraction AND sign)."] }
  });

  def("U3.S4", "U3", "Writing & Interpreting Linear Models", {
    prereqs: ["U3.S3", "U0.S6"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Slope (m) vs. y-Intercept (b) in Context",
      left: { label: "Slope (m)", latex: "\\text{units of } y \\text{ per unit of } x", summary: "Always attached to the variable; represents the rate of change per single unit increase in x." },
      right: { label: "y-Intercept (b)", latex: "y\\text{ when } x = 0", summary: "Standalone constant; represents the starting value, flat fee, or baseline before x starts." },
      takeaway: "Plug in $x = 0$ to identify the starting fee $b$, and compare $x = 1$ minus $x = 0$ to identify the rate $m$."
    },
    whyItMatters: "ACT routinely gives a linear equation in context like C = 18h + 55 and asks what the number 18 or 55 represents in real-world terms. Swapping the hourly rate (slope) and flat fee (y-intercept) is an instant distractor trap.",
    intuition: "Every linear model y = mx + b tells a two-part story: where you start when x = 0 (the fixed y-intercept b) and how much y changes for every +1 step in x (the slope m). Checking x = 0 and x = 1 takes three seconds and makes it impossible to confuse the flat dispatch fee with the hourly rate.",
    keyRule: "In $y = mx + b$, $m$ is the rate of change (per unit of $x$) and $b$ is the starting value at $x = 0$.",
    steps: [
      "Identify which number multiplies the variable (slope m) and which stands alone (y-intercept b).",
      "Match slope m to words like 'per hour', 'each month', or 'rate of change'.",
      "Match y-intercept b to 'flat fee', 'initial deposit', or 'value at t = 0'."
    ],
    examples: [
      {
        title: "Worked Example 1: Interpreting Slope",
        mode: "annotated",
        prompt: "In $C = 25h + 60$, what does $25$ represent?",
        promptLatex: "C(1) - C(0) = 85 - 60 = 25",
        steps: [
          { latex: "m = 25\\text{ dollars per hour}", annotation: "Each extra hour adds 25 dollars to total cost." }
        ]
      },
      {
        title: "Worked Example 2: Interpreting y-Intercept",
        mode: "predict",
        prompt: "In $V = 400 - 15t$ (gallons after $t$ minutes), what does $400$ represent?",
        promptLatex: "V(0) = 400\\text{ gallons}",
        steps: [
          { latex: "b = 400\\text{ initial gallons}", annotation: "At t = 0 minutes, the tank starts with 400 gallons." }
        ]
      }
    ],
    traps: [{ text: "Confusing the 1-hour total with the hourly rate. Numeric proof: in $C = 25h + 60$, the 1-hour total is $85$, while the hourly rate is $25$.", numericProof: "C(1) = 85 vs slope m = 25" }],
    refresherCard: { title: "Linear Models Card", bullets: ["Slope m = change in y per +1 unit of x.", "y-intercept b = value of y when x = 0.", "Check units on x (months vs. years) before plugging in."] }
  });

  def("U3.S5", "U3", "Systems of Linear Equations & Solution Counts", {
    microLabId: "U3.M2",
    prereqs: ["U3.S1", "U3.S3"],
    hasWordScaffold: true,
    whyItMatters: "Linear systems appear in both algebraic and real-world word-problem forms across the Enhanced ACT. Many items ask directly for a target expression like x + y or for a constant k that makes a system have no solution (parallel lines).",
    intuition: "Before automatically solving for x and y individually, inspect whether adding or subtracting the two equations directly gives the target like x + y or eliminates a variable in one move. Geometrically, two lines cross at 1 point when their slopes differ, never cross (0 solutions) when slopes match with different intercepts, and overlap everywhere (infinitely many solutions) when one equation is a scalar multiple of the other.",
    keyRule: "Eliminate cleanly by matching opposite coefficients; parallel lines ($a_1/a_2 = b_1/b_2 \\ne c_1/c_2$) have $0$ solutions; coincident lines ($a_1/a_2 = b_1/b_2 = c_1/c_2$) have $\\infty$ solutions.",
    steps: [
      "Check if adding/subtracting equations yields the target (e.g., x + y) immediately.",
      "Otherwise align coefficients to eliminate one variable and solve for the other.",
      "Substitute back to get the second variable and verify in both equations.",
      "On desktop ACT Desmos, graph both equations and click the gray intersection dot."
    ],
    examples: [
      {
        title: "Worked Example 1: One-Step Elimination",
        mode: "annotated",
        prompt: "Solve $2x + y = 11$ and $3x - y = 9$ for $x + y$.",
        promptLatex: "5x = 20 \\implies x = 4, \\; y = 3",
        steps: [
          { latex: "x + y = 4 + 3 = 7", annotation: "Adding eliminates y immediately; finish by computing x + y." }
        ]
      },
      {
        title: "Worked Example 2: No-Solution Parameter",
        mode: "predict",
        prompt: "For what value of $k$ does $2x + 3y = 7$ and $4x + ky = 10$ have no solution?",
        promptLatex: "\\frac{2}{4} = \\frac{3}{k} \\ne \\frac{7}{10}",
        steps: [
          { latex: "k = 6", annotation: "Same slope ratio (1/2), different constant ratio (7/10)." }
        ]
      }
    ],
    traps: [{ text: "Solving for $x$ and forgetting the stem asked for $x + y$. Numeric proof: in $(4, 3)$, $x = 4$ is a distractor while $x + y = 7$.", numericProof: "x = 4 vs target x + y = 7" }],
    refresherCard: { title: "Linear Systems Card", bullets: ["Add/subtract directly when opposite coefficients line up.", "0 solutions = same slope, different intercept.", "∞ solutions = identical (scalar multiple) equations."] }
  });

  def("U3.S6", "U3", "Systems of Inequalities & Shaded Half-Planes", {
    prereqs: ["U3.S2", "U3.S5"],
    contrastCard: {
      title: "Solid vs. Dashed Boundary & Test Points",
      left: { label: "Boundary Style", latex: "\\le, \\ge \\text{ (Solid)} \\;\\mid\\; <, > \\text{ (Dashed)}", summary: "Points on a dashed line are NOT in the solution set; points on a solid line ARE." },
      right: { label: "Fastest Check", latex: "\\text{Plug } (x, y) \\text{ directly}", summary: "Substitute each choice point into the inequalities—the true solution makes ALL inequalities true." },
      takeaway: "Always check strict ($<, >$) vs. inclusive ($\\le, \\ge$) when a point sits right on the boundary line."
    },
    whyItMatters: "Half-plane shading and feasible-region questions test whether you can connect algebraic inequalities directly to the standard (x,y) coordinate plane. Plugging in candidate test points—or graphing both inequalities in ACT Testing Desmos—guarantees a fast, exact check.",
    intuition: "An inequality in x and y cuts the coordinate plane into two halves along its boundary line. When y is isolated on the left, greater-than shades above the line and less-than shades below. Whenever you have four candidate points in the choices, substituting (x, y) directly into the inequality is even faster and completely immune to shading illusions.",
    keyRule: "Isolate $y$: $>$ shades above (dashed), $\\ge$ shades above (solid), $<$ shades below (dashed), $\\le$ shades below (solid). Verify with a test point.",
    steps: [
      "Check whether the boundary is dashed (<, >) or solid (≤, ≥).",
      "Isolate y (remembering to flip the sign if dividing by a negative).",
      "Substitute candidate points (x, y) into ALL inequalities in the system to verify."
    ],
    examples: [
      {
        title: "Worked Example 1: Testing a Point Against a Strict Inequality",
        mode: "annotated",
        prompt: "Does $(2, 5)$ satisfy $y > 2x + 1$?",
        promptLatex: "5 > 2(2) + 1 \\implies 5 > 5\\;(\\text{False!})",
        steps: [
          { latex: "5 \\not> 5", annotation: "(2, 5) lies on the dashed boundary, so it is excluded." }
        ]
      },
      {
        title: "Worked Example 2: Finding an Interior Point",
        mode: "predict",
        prompt: "Does $(2, 7)$ satisfy $y > 2x + 1$?",
        promptLatex: "7 > 2(2) + 1 = 5",
        steps: [
          { latex: "7 > 5\\;(\\text{True})", annotation: "(2, 7) lies strictly inside the shaded half-plane." }
        ]
      }
    ],
    traps: [{ text: "Including a point on a dashed boundary line. Numeric proof: for $y > 2x + 1$, $(0, 1)$ gives $1 > 1$, which is false.", numericProof: "1 > 1 is False (strict >)" }],
    refresherCard: { title: "Inequality Half-Planes Card", bullets: ["Strict (<, >) = dashed line (boundary excluded).", "Inclusive (≤, ≥) = solid line (boundary included).", "Plug test points directly into all inequalities to verify."] }
  });
})(typeof window !== "undefined" ? window : globalThis);
