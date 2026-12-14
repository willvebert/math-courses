/**
 * Vebert Does Math — Digital SAT Math 7-Part Lessons: Units 0–3 (24 Skills: U0.S1–U3.S6)
 * File: courses/sat-math/lessons-u0-u3.js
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

  // ==================== UNIT 0 (7 Skills) ====================

  def("U0.S1", "U0", "Adaptive 2-Module Pacing, Two-Pass Strategy & Choice Elimination", {
    contrastCard: { leftTitle: "Pass 1 (Bank Easy/Medium)", leftBody: "Cap each item at 90–120 seconds. Flag stubborn items, enter a placeholder, and reach Q22.", rightTitle: "Pass 2 (Revisit Flagged)", rightBody: "Use leftover minutes on flagged items; never advance early because unused time never transfers." },
    whyItMatters: "The Digital SAT Math section consists of two 35-minute modules of 22 questions each, averaging about 95 seconds per question. Your Module 1 accuracy determines whether you route into the Harder Module 2 needed for 600–800 scores, so calm pacing protects both your score ceiling and your accuracy.",
    intuition: "Each module contains 20 operational questions and 2 unmarked pretest questions, all mixed together with zero guessing penalty. Because unused Module 1 minutes never roll over into Module 2 and advancing locks Module 1 permanently, your strongest habit is a disciplined two-pass rhythm. Harvest every accessible question first, use Bluebook's cross-out tool to eliminate impossible choices on sight, drop a placeholder guess on any stubborn item after 90 seconds, and spend your final minutes resolving flagged items.",
    keyRule: "Two modules of $22$ questions in $35$ minutes each ($\\approx 1{:}35$ per item). Never leave a blank, never advance early, and cap Pass 1 at $2$ minutes per item.",
    steps: [
      "Aim to finish Questions 1–12 in the first 15 minutes so you have 20 minutes for the harder back half.",
      "Use the cross-out tool immediately whenever sign, parity, or magnitude rules out a choice.",
      "If stuck past 90 seconds, enter your best remaining choice, flag the item, and advance to Q22.",
      "Use remaining minutes on flagged items before clicking Next Module, because Module 1 locks permanently."
    ],
    examples: [
      {
        title: "Worked Example 1: Module 1 Pacing Check",
        mode: "annotated",
        prompt: "You are on Question 17 of Module 1 with 9 minutes left and no clear setup after 90 seconds. What is the optimal move?",
        promptLatex: "22 - 17 = 5\\text{ items remaining in } 9\\text{ min}",
        steps: [
          { latex: "\\text{Flag Q17} \\to \\text{Finish Q18–Q22} \\to \\text{Return to Q17}", annotation: "Securing accessible late items and never risking blanks beats burning 5 minutes on a possible pretest item." }
        ]
      },
      {
        title: "Worked Example 2: Choice Elimination Math",
        mode: "predict",
        prompt: "You prove an answer must be negative, eliminating two positive choices on a 4-choice question. What are your odds on the remaining two?",
        promptLatex: "",
        steps: [
          { latex: "P = \\frac{1}{4 - 2}", annotation: "Set up the key equation or rule first." },
          { latex: "\\frac{1}{2} = 50\\%", annotation: "Eliminating two choices doubles your odds and makes backsolving one remaining choice instantaneous." }
        ]
      }
    ],
    traps: [{ text: "Submitting Module 1 with 4 minutes left hoping the time carries over. Unused time vanishes permanently and Module 1 locks the instant you advance.", numericProof: "4 min unused in M1 -> 0 sec added to M2" }],
    refresherCard: { title: "Adaptive Pacing Quick Card", bullets: ["44 total Qs: Module 1 (22 Qs, 35 min) + Module 2 (22 Qs, 35 min).", "20 operational + 2 unmarked pretest items per module; zero guessing penalty.", "Never advance early; verify target quantities on flagged items first."] }
  });

  def("U0.S2", "U0", "Student-Produced Response (SPR) Formatting & Precision Rules", {
    microLabId: "U0.M1",
    prereqs: ["REF.SPR_RULES"],
    whyItMatters: "Roughly 25 percent of every Digital SAT Math module (11 of 44 questions on a full exam) uses Student-Produced Response (SPR) free-response boxes. Knowing the exact 5-character positive and 6-character negative Bluebook rules prevents losing hard-earned points to formatting mistakes.",
    intuition: "Bluebook grades SPR boxes using exact rational equivalence and maximal-precision decimal rules. Positive entries allow up to 5 characters (including a decimal point or fraction slash), while negative entries allow up to 6 characters so the leading minus sign does not steal precision. Never type a mixed number like 1 1/2 because Bluebook reads it as 11/2, and never round a repeating decimal early to two digits when you can enter the exact fraction or fill all 5 positive slots.",
    keyRule: "Max $5$ characters positive, $6$ characters negative (`-.3266`). Convert mixed numbers to improper fractions (`3/2`), strip symbols (dollar signs, `%`, `,`), and fill the full box for repeating decimals.",
    steps: [
      "Convert any mixed number into an improper fraction (e.g., $2\\frac{3}{4} \\to$ `11/4` or `2.75`).",
      "Strip all units and punctuation: never enter dollar signs, percent signs, commas, plus signs, or spaces.",
      "Whenever an exact fraction fits in 5 positive / 6 negative characters (like `2/3` or `-7/12`), prefer the exact fraction.",
      "If entering a repeating decimal, fill the entire box by truncating or rounding (`.6666`, `.6667`, `0.666`, or `0.667` for $2/3$)."
    ],
    examples: [
      {
        title: "Worked Example 1: Formatting a Negative Repeating Fraction",
        mode: "annotated",
        prompt: "An equation yields $x = -\\frac{1}{3}$. List three accepted Bluebook SPR entries and one rejected entry.",
        promptLatex: "x = -\\frac{1}{3}",
        steps: [
          { latex: "-1/3,\\; -.3333,\\; -0.333", annotation: "All three fit the 6-character negative limit with maximal precision." },
          { latex: "-.33\\text{ (REJECTED)}", annotation: "Under-rounded decimal does not fill the 6-character negative box." }
        ]
      },
      {
        title: "Worked Example 2: Mixed Number Conversion",
        mode: "predict",
        prompt: "Convert $3\\frac{2}{5}$ into valid Bluebook SPR format.",
        promptLatex: "",
        steps: [
          { latex: "3\\frac{2}{5} = \\frac{3\\cdot 5 + 2}{5}", annotation: "Set up the key equation or rule first." },
          { latex: "17/5\\text{ or }3.4", annotation: "Both fit comfortably inside the 5-character positive limit." }
        ]
      }
    ],
    traps: [{ text: "Entering `.67` for $2/3$ or `1 1/2` for $1.5$. Bluebook rejects `.67` for under-filling the box and reads `1 1/2` as $11/2 = 5.5$.", numericProof: "1 1/2 -> 11/2 = 5.5 != 1.5" }],
    errorDebugger: { prompt: "A student gets $x = 2/3$ and types `.67` into the Bluebook SPR box. Why is this rejected?", wrongStep: "Rounded to 2 decimal places (.67).", fix: "Enter `2/3` directly, or fill all 5 positive characters: `.6666`, `.6667`, `0.666`, or `0.667`." },
    refresherCard: { title: "SPR Rules Quick Card", bullets: ["5 chars positive, 6 chars negative (leading `-` counts as 1).", "No mixed numbers, commas, dollar signs, `%`, `+`, or spaces.", "Exact fractions beat decimals; if using decimals, fill the full box."] }
  });

  def("U0.S3", "U0", "Backsolving, Plugging In Numbers & Target-Quantity Traps", {
    contrastCard: { leftTitle: "Backsolving (Numeric Choices)", leftBody: "SAT numeric choices are sorted strictly ascending. Test Choice B or C first to eliminate 2–3 choices in one shot.", rightTitle: "Plugging In (Variable Choices)", rightBody: "Pick clean test numbers (like 2 or 3, avoiding 0 and 1) to turn abstract algebra into 10-second arithmetic." },
    whyItMatters: "College Board sorts numeric answer choices in strict ascending order and frequently hides variables in both the stem and the choices. Backsolving and Plugging In give you reliable fallback weapons whenever algebra feels messy or risky, while Target-Quantity checks stop you from solving for $x$ when the prompt asks for $3x - 2$.",
    intuition: "When choices are sorted ascending, testing Choice B tells you immediately whether you need a larger or smaller value, cutting the remaining work in half. When choices contain variables, substituting clean numbers like $x = 2$ or $x = 3$ (avoiding $0$ and $1$, which make different expressions accidentally match) exposes the equivalent expression fast. Above all, always box the final question phrase before calculating: the Digital SAT loves placing the value of $x$ as a distractor when it actually asked for $2x + 5$.",
    keyRule: "Start backsolving at Choice B or C; plug in $2$ or $3$ (never $0$ or $1$) for variable choices; always verify the exact target expression before submitting.",
    steps: [
      "Read the final question phrase first and underline whether it asks for $x$, $y$, or an expression like $3x - 2$.",
      "For numeric choices in ascending order, test Choice B (or C) directly in the given equation.",
      "For equivalent expressions with variables, pick $x = 2$ (or graph both in Desmos via Hack H4) and compare outputs.",
      "Double-check that your final value answers the underlined target, not an intermediate variable."
    ],
    examples: [
      {
        title: "Worked Example 1: Target-Quantity Trap",
        mode: "annotated",
        prompt: "If $3(2p - 5) = 21$, what is the value of $4p - 10$?",
        promptLatex: "3(2p - 5) = 21",
        steps: [
          { latex: "2p - 5 = 7", annotation: "Divide both sides by 3 — notice you do not even need to solve for p!" },
          { latex: "4p - 10 = 2(2p - 5) = 14", annotation: "Doubling 7 gives 14 directly (stopping at p = 6 falls into the trap)." }
        ]
      },
      {
        title: "Worked Example 2: Plugging In on Equivalent Expressions",
        mode: "predict",
        prompt: "Test $x = 2$ to check whether $\\frac{6x + 4}{2}$ equals $3x + 4$ or $3x + 2$.",
        promptLatex: "",
        steps: [
          { latex: "\\frac{6(2) + 4}{2} = 8", annotation: "Set up the key equation or rule first." },
          { latex: "3(2) + 2 = 8\\;\\checkmark\\quad\\text{vs.}\\quad 3(2) + 4 = 10\\;\\times", annotation: "Testing x = 2 instantly catches the partial-division distractor." }
        ]
      }
    ],
    traps: [{ text: "Plugging in $x = 0$ when testing $x^2 + 3$ vs. $x + 3$. Both equal $3$ at $x = 0$, hiding the difference until you test $x = 2$ ($7$ vs. $5$).", numericProof: "x=0 gives 3=3, x=2 gives 7!=5" }],
    refresherCard: { title: "Backsolve & Plug-In Card", bullets: ["Numeric SAT choices are sorted ascending — start backsolving at B/C.", "Avoid 0 and 1 when plugging in test numbers.", "Re-read the exact target expression (e.g., 3x - 2) before submitting."] }
  });

  def("U0.S4", "U0", "Desmos Core Hacks: Variable Swap, Intersections, Tables & Overlap", {
    microLabId: "U0.M2",
    prereqs: ["REF.DESMOS_HACKS"],
    whyItMatters: "Bluebook embeds the official Desmos Graphing Calculator on 100 percent of Digital SAT Math items, and CAS handheld calculators are banned. Mastering the four core Desmos workflows turns multi-step algebra, nonlinear systems, and table scans into fast, visual point-and-click checks.",
    intuition: "Desmos expects $x$ and $y$ as its graphing axes, so typing a College Board variable like $3p + 7 = 19$ triggers a slider prompt instead of a solution line. Renaming the unknown letter to $x$ (Hack H1) plots the solution immediately, and clicking the fraction circle converts decimals to exact SPR fractions. You can also type implicit systems like $Ax + By = C$ verbatim without isolating $y$ (Hack H2), convert any defined function $f(x)$ into a table via the Gear icon (Hack H3), and check equivalent expressions by curve overlap (Hack H4).",
    keyRule: "Swap non-$x$ letters (`p, t, n -> x`), graph implicit equations verbatim, click gray intersection dots & the fraction toggle, and use **Gear -> Convert to Table**.",
    steps: [
      "Hack H1: Replace any non-$x$ solve-for variable ($p, t, n, w$) with $x$, then graph $y = \\text{LHS}$ and $y = \\text{RHS}$.",
      "Hack H2: Type implicit systems (`3x - 5y = 14`, `y = x^2 - 7`) verbatim — never waste time isolating $y$.",
      "Click every gray dot (intersections, zeros, vertex) and tap the left fraction circle icon when an exact fraction is needed.",
      "Hack H3 & H4: Define $f(x) = \\dots$ and click Gear -> Convert to Table to scan integers, or overlay two curves to prove equivalence."
    ],
    examples: [
      {
        title: "Worked Example 1: Non-x Variable Swap",
        mode: "annotated",
        prompt: "What value of $p$ satisfies $4(2p - 3) + 5 = 3p + 8$?",
        promptLatex: "y = 4(2x - 3) + 5,\\quad y = 3x + 8",
        steps: [
          { latex: "\\text{Intersection dot: }(3, 17) \\implies p = 3", annotation: "Renaming p -> x avoids the slider trap and gives x = 3 immediately." }
        ]
      },
      {
        title: "Worked Example 2: Gear-Icon Table Threshold",
        mode: "predict",
        prompt: "Define $f(x) = 2x^2 + 5x$ in Desmos and convert to a table. What is the smallest positive integer $x$ where $f(x) > 40$?",
        promptLatex: "",
        steps: [
          { latex: "f(3) = 33,\\quad f(4) = 52", annotation: "Set up the key equation or rule first." },
          { latex: "x = 4", annotation: "The table shows f(3) = 33 <= 40 and f(4) = 52 > 40." }
        ]
      }
    ],
    traps: [{ text: "Typing `3p + 7 = 19` directly and accepting slider `p = 1`, which gives no solution at all.", numericProof: "3(1) + 7 = 10 != 19" }],
    refresherCard: { title: "Desmos Core Hacks (H1–H4)", bullets: ["H1: Swap p, t, n -> x; click gray dot + fraction toggle.", "H2: Graph implicit Ax + By = C systems verbatim.", "H3/H4: Gear -> Convert to Table for integer scans; overlap curves for equivalence."] }
  });

  def("U0.S5", "U0", "Desmos Regression & List Hacks: Auto-Fit, Tilde Solve (~), x1=[1...10] & Bracket Systems", {
    microLabId: "U0.M3",
    prereqs: ["U0.S4", "REF.DESMOS_HACKS"],
    whyItMatters: "Hard Module 2 is packed with off-screen solutions, tables of quadratic or exponential values, multi-equation constant systems, and 'true for all values of x' identities. Desmos's tilde regression operator (`~`) and list syntax (`x1 = [1...10]`) crack these Band 6–7 questions in 15 seconds with zero zooming.",
    intuition: "The tilde symbol (`~`) tells Desmos to solve for unknown parameters so the left side matches the right side. Because `x` and `y` are reserved graphing variables, you must use subscripted names like `x1`, `y1`, or parameter letters like `a, b, c`. For an off-screen 1-variable root, `LHS(x1) ~ RHS(x1) {x1 > 0}` returns `x1` directly; for 2–3 equations, bracket regression `[L1, L2] ~ [R1, R2]` solves every unknown in one line; and for 'true for all x' identities, defining `x1 = [1...10]` and checking that `LHS(x1) - RHS(x1)` equals all zeros guarantees an exact fit rather than a least-squares approximation.",
    keyRule: "Use `x1` (never plain `x`) with `~`: Direct Solve `LHS(x1) ~ RHS(x1)`, Bracket System `[L1,L2] ~ [R1,R2]`, and Identity List `x1=[1...10]` + zero-residual check.",
    steps: [
      "Hack H5 (Table Fit): Press `Ctrl+Alt+T`, enter `(x1, y1)`, and regress `y1 ~ m*x1 + b` or `y1 ~ a*x1^2 + b*x1 + c`.",
      "Hack H6 (Off-Screen Direct Solve): Type `LHS(x1) ~ RHS(x1) {x1 > 0}` to read `x1` with zero zooming.",
      "Hack H7 (Identity Constants): Type `x1 = [1...10]`, run `LHS(x1) ~ RHS(x1)`, then verify `LHS(x1) - RHS(x1) = [0, 0, ...]`.",
      "Hack H8 & H9 (Brackets & Choice Lists): Solve systems via `[L1, L2] ~ [R1, R2]`, or batch-test choices via `L = [A, B, C, D]` and `f(L)`."
    ],
    examples: [
      {
        title: "Worked Example 1: Bracket Multi-Equation Regression",
        mode: "annotated",
        prompt: "Solve $2a + 3b = 19$ and $5a - b = 22$ in one Bluebook Desmos line.",
        promptLatex: "[2a + 3b,\\; 5a - b] \\sim [19,\\; 22]",
        steps: [
          { latex: "a = 5,\\quad b = 3", annotation: "Matching list lengths on both sides of ~ returns exact a and b instantly." }
        ]
      },
      {
        title: "Worked Example 2: List-Identity Verification",
        mode: "predict",
        prompt: "If $(ax + 3)(2x - b) = 6x^2 + cx - 15$ for all $x$, what must `LHS(x1) - RHS(x1)` output when `x1 = [1...10]`?",
        promptLatex: "",
        steps: [
          { latex: "a = 3,\\; b = 5,\\; c = -9", annotation: "Set up the key equation or rule first." },
          { latex: "[0, 0, 0, 0, 0, 0, 0, 0, 0, 0]", annotation: "Every residual must equal 0 to confirm an exact identity." }
        ]
      }
    ],
    traps: [{ text: "Using plain `x` in `3x + 5 ~ 20` or failing to check residuals on an impossible identity. Desmos refuses plain `x` in regressions and outputs fake least-squares numbers when no exact identity exists.", numericProof: "LHS(x1)-RHS(x1) != 0 -> fake fit" }],
    errorDebugger: { prompt: "A student types `[2x + 3y, x - y] ~ [12, 4]` and Desmos shows an error. What went wrong?", wrongStep: "Used reserved graphing variables `x` and `y` inside a tilde regression.", fix: "Use subscripted `x1, y1` (or `a, b`): `[2x1 + 3y1, x1 - y1] ~ [12, 4]`." },
    refresherCard: { title: "Desmos Regression Hacks (H5–H9)", bullets: ["H6: LHS(x1) ~ RHS(x1) {x1 > 0} solves off-screen roots directly.", "H7: x1=[1...10] + LHS(x1)-RHS(x1)=0 verifies identity constants.", "H8: [L1, L2] ~ [R1, R2] solves systems in one line (equal lengths!)."] }
  });

  def("U0.S6", "U0", "Desmos Power Toolkit & Method Gate: Sliders, Circles, Stats (repeat), Percents & When to Put Desmos Down", {
    contrastCard: { leftTitle: "Use Desmos Power Toolkit (H10–H14)", leftBody: "Sliders for constant k tangency, implicit circles (midpoint/distance), repeat(V,F) frequency stats, and p% of x1 ~ N.", rightTitle: "Put Desmos Down (Hack H15)", rightBody: "3-second mental wins: Vieta -b/a, parallel ratio a1/a2 = b1/b2, literal 'in terms of', cofunction sin x = cos(90-x), and scope of inference." },
    whyItMatters: "Top 740–800 scorers know both the hidden utilities inside Bluebook Desmos and the exact moments when putting Desmos down saves 35 seconds. This fast-path decision skill prevents calculator time sinks while unlocking one-line solutions for circles, frequency tables, and percents.",
    intuition: "Bluebook Desmos includes powerful built-ins that most test-takers never discover: typing an expanded circle equation verbatim and applying `midpoint(A, B)` and `distance(A, B)/2` to its top and bottom dots (Hack H11), expanding frequency tables with `D = repeat(V, F)` and solving missing-value means via `mean([..., x1]) ~ M` (Hack H12), and writing natural percent sentences like `80% of x1 ~ 720` (Hack H13). At the same time, typing a 3-second Vieta sum `-b/a` or a conceptual sampling question into Desmos wastes valuable clock.",
    keyRule: "Use Desmos for implicit circles, `repeat(V, F)` stats, sliders, and percent regressions; put Desmos down for Vieta `-b/a`, parallel ratios, literal equations, and study design.",
    steps: [
      "Check if the prompt is a 3-second by-hand shortcut (Vieta, ratio rule, cofunction, literal isolation, or survey scope).",
      "For expanded circles, type verbatim and use `midpoint(A, B)` & `distance(A, B)/2` on top/bottom extrema.",
      "For frequency tables or missing means, use `D = repeat(V, F)` or `mean([..., x1]) ~ target`.",
      "Before any trig calculation, click the Wrench icon to verify Degrees vs. Radians (Bluebook resets to Degrees on reload)."
    ],
    examples: [
      {
        title: "Worked Example 1: Method Gate — Linear Ratio vs. Desmos",
        mode: "annotated",
        prompt: "If $3x + 4y = 12$ and $kx + 8y = 20$ have no solution, what is $k$?",
        promptLatex: "\\frac{k}{3} = \\frac{8}{4} \\implies k = 6",
        steps: [
          { latex: "k = 6", annotation: "Put Desmos down — matching the aligned x- and y-ratios finishes in 3 seconds." }
        ]
      },
      {
        title: "Worked Example 2: Missing-Value Mean Tilde Hack",
        mode: "predict",
        prompt: "The mean of $12, 15, 19$, and $x$ is $16$. Write the 1-line Desmos command to solve for $x$.",
        promptLatex: "",
        steps: [
          { latex: "\\text{mean}([12, 15, 19, x_1]) \\sim 16", annotation: "Use subscripted x1 inside mean([...]) ~ target." },
          { latex: "x_1 = 18", annotation: "Desmos solves for x1 = 18 immediately without manual sum algebra." }
        ]
      }
    ],
    traps: [{ text: "Leaving Desmos in Degrees on a radian trig problem because Bluebook resets to Degrees on reload.", numericProof: "sin(pi/6) in DEG = 0.009 != 0.5" }],
    refresherCard: { title: "Desmos Power & Method Gate (H10–H15)", bullets: ["H11: Implicit circle + midpoint(A,B) & distance(A,B)/2.", "H12/H13: repeat(V,F), mean([...,x1])~M, and p% of x1 ~ N.", "H15: Put Desmos down for Vieta, ratios, literals, and sampling scope."] }
  });

  def("U0.S7", "U0", "Breaking Down SAT Word Problems: Target-First Deconstruction, Phrase Translation & Sanity Checks", {
    microLabId: "U0.M4",
    hasWordScaffold: true,
    prereqs: ["REF.WORD_TRANSLATE"],
    whyItMatters: "Over 40 percent of Digital SAT Math items are word problems spanning linear rates, systems, exponentials, percents, statistics, and 3D scaling. Most misses happen before algebra even begins—from misreading the target unit, flipping 'at least' vs. 'at most', or reversing '$k$ less than $x$'.",
    intuition: "Every SAT word problem yields to one repeatable 5-step protocol: Strip and Target First (read the final question sentence before the story fluff), Tag Roles and Units (fixed anchor $b$, repeating rate $m$, percent multiplier $1 \\pm r$, constraint total, or unit trap like 'in thousands'), Define the Variable plus a Concrete Anchor (test $h = 2$ or $c = 100$ in plain arithmetic so the right operation jumps off the page), Translate Clause-by-Clause, and run a 3-second Target and Unit Sanity Gate before clicking Submit.",
    keyRule: "1. Strip & Target First -> 2. Tag Roles & Units -> 3. Concrete Anchor (test 1, 2, or 100) -> 4. Clause-by-Clause Translation -> 5. Target & Unit Sanity Gate.",
    steps: [
      "Read the final question sentence FIRST to lock in the target quantity and exact units.",
      "Tag every number in the story as Fixed Anchor ($b$), Per-Unit Rate ($m$), Multiplier ($1 \\pm r$), or Constraint ($=, \\le, \\ge$).",
      "Test 1 concrete number (e.g., $t = 2$ hours or $c = 100$) in plain arithmetic to prevent rate/fixed swaps.",
      "Watch SAT's top 4 phrase flips: '$k$ less than $x$' ($x - k$), 'at least' ($\\ge$), 'at most' ($\\le$), and '$p\\%$ greater than' ($(1+p/100)x$).",
      "Re-read Step 1's target before submitting to confirm units and sign."
    ],
    examples: [
      {
        title: "Worked Example 1: Inequality & Fixed-Fee Translation",
        mode: "annotated",
        prompt: "A studio charges a 40-dollar setup fee plus 15 dollars per hour. A designer wants to spend at most 160 dollars. Write the inequality for hours $h$.",
        promptLatex: "40 + 15h \\le 160",
        steps: [
          { latex: "40 + 15(2) = 70\\text{ dollars}", annotation: "Concrete anchor h = 2 proves 15 multiplies h and 40 is added once." },
          { latex: "40 + 15h \\le 160", annotation: "'At most' caps from above (<=), never >=." }
        ]
      },
      {
        title: "Worked Example 2: Percent Greater Than vs. Percent Of",
        mode: "predict",
        prompt: "If $a$ is $150\\%$ greater than $b$, express $a$ in terms of $b$.",
        promptLatex: "",
        steps: [
          { latex: "a = (1 + 1.50)b", annotation: "Set up the key equation or rule first." },
          { latex: "a = 2.5b", annotation: "Anchor b = 100: 150% greater than 100 is 100 + 150 = 250 = 2.5(100)." }
        ]
      }
    ],
    traps: [{ text: "Translating '5 less than twice $x$' as $5 - 2x$ or '$150\\%$ greater than $b$' as $1.5b$. Both are classic College Board distractors.", numericProof: "Test x=10: 5 less than 20 is 15, not -15" }],
    errorDebugger: { prompt: "A student translates 'at least 120 tickets' as $t \\le 120$. Why is that flipped?", wrongStep: "Associated 'least' with less-than ($\\le$).", fix: "'At least 120' means 120 is the minimum floor (121 is allowed, 119 is not), so $t \\ge 120$." },
    refresherCard: { title: "5-Step Word-Problem Card", bullets: ["Read final sentence FIRST to lock target & units.", "'k less than x' = x - k; 'at least' = >=; 'at most' = <=.", "'p% greater than x' = (1 + p/100)x; test 1, 2, or 100 to verify."] }
  });

  // ==================== UNIT 1 (6 Skills) ====================

  def("U1.S1", "U1", "Linear Equations, Clearing Fractions & Solving for ax + b", {
    contrastCard: { leftTitle: "Solve for x First", leftBody: "Use when the target expression has no clean multiple of the grouped parentheses.", rightTitle: "Solve Directly for ax + b", rightBody: "When the equation is 4(2p - 3) + 5 = 17 and the prompt asks for 2p - 3, isolate (2p - 3) in two steps without finding p." },
    hasWordScaffold: true,
    prereqs: ["REF.FRAC_PCT", "U0.S4"],
    whyItMatters: "Linear equations are the backbone of the Algebra domain (~35 percent of the Digital SAT). College Board regularly disguises simple equations with non-x variables, fractional denominators, and target-expression twists asking for $3x - 2$ instead of $x$.",
    intuition: "Clear fractions in one clean step by multiplying every term on both sides by the least common denominator. Whenever the prompt asks for a grouped expression like $2p - 3$ that already appears inside parentheses, treat the entire parenthesis as one block to finish in half the time. In Bluebook Desmos, you can always check or solve directly by swapping the variable to `x1` and running tilde solve `LHS(x1) ~ RHS(x1)` (Hack H6), then evaluating the target expression on line 2.",
    keyRule: "Clear denominators with the LCD, check if the target expression $ax + b$ can be isolated directly, and verify with Desmos `LHS(x1) ~ RHS(x1)`.",
    steps: [
      "Underline the exact target (is it $x$, or $ax + b$?).",
      "If fractions appear, multiply every single term on both sides by the LCD.",
      "Isolate the variable or the target block directly.",
      "Desmos check (H1/H6): swap letter to `x1`, run `LHS(x1) ~ RHS(x1)`, and evaluate the target on line 2."
    ],
    examples: [
      {
        title: "Worked Example 1: Target-Expression Block Isolation",
        mode: "annotated",
        prompt: "If $5(3n - 4) + 7 = 37$, what is the value of $3n - 4$?",
        promptLatex: "5(3n - 4) + 7 = 37",
        steps: [
          { latex: "5(3n - 4) = 30", annotation: "Subtract 7 from both sides." },
          { latex: "3n - 4 = 6", annotation: "Divide by 5 — stop here because 3n - 4 is the exact target!" }
        ]
      },
      {
        title: "Worked Example 2: Clearing Denominators",
        mode: "predict",
        prompt: "Solve $\\frac{2t}{3} + 4 = \\frac{16}{3}$ for $t$.",
        promptLatex: "",
        steps: [
          { latex: "2t + 12 = 16", annotation: "Set up the key equation or rule first." },
          { latex: "2t = 4 \\implies t = 2", annotation: "Multiply every term (including 4!) by 3 first." }
        ]
      }
    ],
    traps: [{ text: "Forgetting to multiply the constant term when clearing denominators, or reporting $x$ instead of the target expression $ax + b$.", numericProof: "In 5(3n-4)=30, n=10/3 != 6" }],
    errorDebugger: { prompt: "In $\\frac{x}{4} + 3 = 5$, a student writes $x + 3 = 20$. What went wrong?", wrongStep: "Multiplied x/4 and 5 by 4, but forgot to multiply +3 by 4.", fix: "Multiply EVERY term by 4: $x + 12 = 20 \\implies x = 8$." },
    refresherCard: { title: "Linear Solving Card", bullets: ["Multiply EVERY term by the LCD to clear fractions.", "Look for direct block isolation when asked for ax + b.", "Desmos check: swap letter to x1 and run LHS(x1) ~ RHS(x1)."] }
  });

  def("U1.S2", "U1", "Slope, Intercepts, Parallel/Perpendicular Lines & Axis-Scale Traps", {
    microLabId: "U1.M1",
    whyItMatters: "Slope, standard form $Ax + By = C$, and parallel/perpendicular lines appear on nearly every SAT module. College Board also loves graphing lines on unequally scaled axes (e.g., $x$ stepping by 5 and $y$ stepping by 1) to catch students who count grid boxes.",
    intuition: "Slope is always the true coordinate ratio $\\frac{y_2 - y_1}{x_2 - x_1}$, never a raw count of grid squares. From standard form $Ax + By = C$, read the slope directly in two seconds as $m = -A/B$ (by-hand Hack H15). Parallel lines share identical slopes, while perpendicular lines have negative-reciprocal slopes ($m_2 = -1/m_1$). If a prompt gives two coordinates and asks for the $y$-intercept, enter the two points in a Desmos table (`Ctrl+Alt+T`) and click Auto-Regression (Hack H5) to read both $m$ and $b$ instantly.",
    keyRule: "$m = \\frac{y_2 - y_1}{x_2 - x_1}$, standard form $Ax + By = C \\implies m = -\\frac{A}{B}$, parallel $m_2 = m_1$, perpendicular $m_2 = -\\frac{1}{m_1}$.",
    steps: [
      "Read actual axis tick labels before computing slope — never count raw grid squares.",
      "For $Ax + By = C$, pull slope directly via $m = -A/B$ (flip sign and divide).",
      "For perpendicular lines, flip the fraction AND negate the sign ($m_\\perp = -1/m$).",
      "Desmos Hack H5: enter 2 points in a table and click Auto-Regression (`y1 ~ m*x1 + b`) to read $m$ and $b$."
    ],
    examples: [
      {
        title: "Worked Example 1: Perpendicular Slope from Standard Form",
        mode: "annotated",
        prompt: "In the $xy$-plane, line $k$ has equation $3x + 5y = 14$. Line $p$ is perpendicular to line $k$. What is the slope of line $p$?",
        promptLatex: "3x + 5y = 14",
        steps: [
          { latex: "m_k = -\\frac{3}{5}", annotation: "Use m = -A/B directly." },
          { latex: "m_p = \\frac{5}{3}", annotation: "Take the negative reciprocal (flip fraction and change sign)." }
        ]
      },
      {
        title: "Worked Example 2: Axis-Scale Slope",
        mode: "predict",
        prompt: "A line passes through $(0, 10)$ and $(5, 12)$. What is its slope?",
        promptLatex: "",
        steps: [
          { latex: "m = \\frac{12 - 10}{5 - 0}", annotation: "Set up the key equation or rule first." },
          { latex: "\\frac{2}{5} = 0.4", annotation: "Use true coordinates, not visual grid boxes." }
        ]
      }
    ],
    traps: [{ text: "Taking the reciprocal without flipping the sign (or flipping the sign without taking the reciprocal) on perpendicular slope items.", numericProof: "(-3/5)*(3/5) = -9/25 != -1" }],
    errorDebugger: { prompt: "A student says the line perpendicular to $y = \\frac{2}{3}x + 1$ has slope $\\frac{3}{2}$. What is missing?", wrongStep: "Flipped the fraction but kept the positive sign.", fix: "Perpendicular slopes satisfy $m_1 m_2 = -1$, so $m_\\perp = -\\frac{3}{2}$." },
    refresherCard: { title: "Lines & Slope Quick Card", bullets: ["Standard form Ax + By = C has slope m = -A/B.", "Perpendicular slopes: negative reciprocal (-1/m).", "Always read axis tick values before computing Δy/Δx."] }
  });

  def("U1.S3", "U1", "Writing & Interpreting Linear Models (y = mx + b & Ax + By = C)", {
    contrastCard: { leftTitle: "Slope m (Rate per 1 Unit)", leftBody: "Multiplies the variable. Look for 'per', 'each', 'for every additional 1', and check output scaling ('in thousands').", rightTitle: "Intercept b (Starting Value)", rightBody: "Standalone constant at x = 0. Look for 'initial', 'flat fee', 'at the start of the study'." },
    hasWordScaffold: true,
    prereqs: ["U1.S2", "U0.S7"],
    whyItMatters: "College Board loves asking 'Which of the following is the best interpretation of the number c in this context?' with four nearly identical sentences built on a 2x2 distractor grid. Mastering role-tagging and unit-scaling turns these into guaranteed 20-second points.",
    intuition: "Every linear interpretation item tests two orthogonal distinctions: slope versus intercept, and unscaled versus scaled units. In $y = mx + b$, plugging in $x = 0$ proves $b$ is the starting value, while increasing $x$ by $1$ proves $m$ is the change per single unit of $x$. Always scan the stem for scaling phrases like 'in thousands of gallons' or 'in hundreds of dollars'—if $W(t)$ is in thousands and $m = -5$, the real rate is a decrease of 5,000 gallons per day, not 5.",
    keyRule: "Plug in $x = 0$ for the intercept $b$ and compare $x = 1$ vs. $x = 0$ for the rate $m$; always multiply by any 'in thousands / hundreds' unit scale.",
    steps: [
      "Identify whether the asked number is attached to the variable (slope $m$) or standalone (intercept $b$).",
      "Check the exact units of both input and output (watch for 'in thousands', 'per 100', or 'minutes vs. hours').",
      "Eliminate the two choices that assign the wrong role (slope vs. starting value).",
      "Between the remaining two choices, pick the one with the exact unit scale and sign (increase vs. decrease)."
    ],
    examples: [
      {
        title: "Worked Example 1: Unit-Scaled Linear Interpretation",
        mode: "annotated",
        prompt: "The function $W(t) = 60 - 4t$ models water in a reservoir, in thousands of gallons, $t$ days after Monday. What is the best interpretation of $4$?",
        promptLatex: "W(t) = 60 - 4t",
        steps: [
          { latex: "-4\\text{ thousand gallons/day} = -4{,}000\\text{ gallons/day}", annotation: "4 is the coefficient of t (rate per day), scaled by 'in thousands'." }
        ]
      },
      {
        title: "Worked Example 2: Standard Form Budget Model",
        mode: "predict",
        prompt: "In $8x + 12y = 240$, $x$ and $y$ are counts of two items. What does $240$ represent?",
        promptLatex: "",
        steps: [
          { latex: "8x + 12y = 240", annotation: "Set up the key equation or rule first." },
          { latex: "\\text{Total budget / combined cost = 240 dollars}", annotation: "The constant C in Ax + By = C is the combined total constraint." }
        ]
      }
    ],
    traps: [{ text: "Choosing 'decreases by 4 gallons each day' when $W(t)$ is defined in thousands of gallons.", numericProof: "4 thousand = 4,000 != 4" }],
    refresherCard: { title: "Linear Interpretation Card", bullets: ["Attached to variable = rate per 1 unit; standalone = value at x = 0.", "Always check for 'in thousands' or 'in hundreds' output scaling.", "In Ax + By = C, A and B are unit rates and C is the combined total."] }
  });

  def("U1.S4", "U1", "Linear Equations with Constants: No Solution vs. Infinite Solutions", {
    contrastCard: { leftTitle: "No Solution (Parallel)", leftBody: "Same variable coefficient (a1 = a2) with DIFFERENT constants (b1 != b2) -> e.g., 6x + 5 = 6x + 9.", rightTitle: "Infinite Solutions (Identity)", rightBody: "Same variable coefficient (a1 = a2) AND SAME constant (b1 = b2) -> e.g., 6x + 5 = 6x + 5." },
    whyItMatters: "Constant-k linear equations ('In the given equation, k is a constant. The equation has no solution. What is the value of k?') appear on almost every Module 1 and Module 2. They are fast 15-second points once you separate the slope match from the constant check.",
    intuition: "Graphically, solving $LHS = RHS$ finds where two lines intersect. Two lines have no intersection when they are parallel (same slope, different $y$-intercepts) and infinitely many intersections when they are the exact same line (same slope, same $y$-intercept). Algebraically, expand both sides and match the $x$-coefficients directly; you can also confirm in Bluebook Desmos by graphing $y = LHS$ and $y = RHS$ with slider $k$ (Hack H10) and watching the lines snap parallel.",
    keyRule: "Expand both sides to $a_1 x + b_1 = a_2 x + b_2$: No solution $\\iff a_1 = a_2,\\; b_1 \\neq b_2$; Infinite solutions $\\iff a_1 = a_2,\\; b_1 = b_2$.",
    steps: [
      "Distribute parentheses and combine like terms on both sides.",
      "Set the $x$-coefficients equal to solve for the constant $k$.",
      "Check the constant terms: different constants confirm no solution; equal constants confirm infinitely many solutions.",
      "Desmos check (H10): graph $y = \\text{LHS}$ and $y = \\text{RHS}$ with slider $k$ to visually verify parallel vs. overlapping lines."
    ],
    examples: [
      {
        title: "Worked Example 1: Finding k for No Solution",
        mode: "annotated",
        prompt: "In $4(3x - 2) = kx + 5$, $k$ is a constant and the equation has no solution. What is the value of $k$?",
        promptLatex: "12x - 8 = kx + 5",
        steps: [
          { latex: "k = 12", annotation: "Matching x-coefficients gives k = 12, and -8 != 5 confirms no solution." }
        ]
      },
      {
        title: "Worked Example 2: Infinite Solutions Constant",
        mode: "predict",
        prompt: "If $3(2x + c) = 6x + 15$ has infinitely many solutions, what is $c$?",
        promptLatex: "",
        steps: [
          { latex: "6x + 3c = 6x + 15", annotation: "Set up the key equation or rule first." },
          { latex: "3c = 15 \\implies c = 5", annotation: "Both the x-coefficients (6 = 6) and constants (3c = 15) must match." }
        ]
      }
    ],
    traps: [{ text: "Setting $k = 0$ thinking 'no solution means zero'. When $k = 0$, $12x - 8 = 5$ has the unique solution $x = 13/12$!", numericProof: "k=0 -> x = 13/12 (1 solution)" }],
    errorDebugger: { prompt: "A student says $5x + 2 = kx + 2$ has no solution when $k = 5$. What is wrong?", wrongStep: "Ignored that the constant terms are identical (+2 = +2).", fix: "When $k = 5$, $5x + 2 = 5x + 2$ is true for ALL $x$ (infinitely many solutions, not no solution)." },
    refresherCard: { title: "No vs. Infinite Solutions Card", bullets: ["Expand both sides into ax + b = cx + d.", "No solution: a = c AND b != d.", "Infinite solutions: a = c AND b = d."] }
  });

  def("U1.S5", "U1", "Linear Inequalities & 2D Shaded Regions", {
    microLabId: "U1.M2",
    whyItMatters: "Both 1D linear inequalities (testing the negative-division sign flip) and 2D shaded half-planes (testing point membership and dashed vs. solid boundaries) appear frequently across Module 1 and Module 2 Algebra. Combining quick sign checks with Desmos point-plotting guarantees fast, error-free points.",
    intuition: "Multiplying or dividing an inequality by a negative number reverses the number line, so the inequality symbol must flip. On the $xy$-plane, strict inequalities ($<$ or $>$) draw a dashed boundary that excludes every point lying on the line, while inclusive inequalities ($\\le$ or $\\ge$) draw a solid boundary. In Bluebook Desmos, Hack H4 makes 2D membership effortless: type the inequality directly and plot all four answer-choice points $(a, b)$ to see which dot lands inside the shaded region.",
    keyRule: "Dividing by a negative flips the inequality sign; dashed boundaries ($<, >$) exclude boundary points; solid boundaries ($\\le, \\ge$) include them.",
    steps: [
      "For 1D inequalities, isolate $x$ and flip the sign whenever multiplying or dividing by a negative.",
      "For 2D inequalities, test a choice point $(a, b)$ by plugging directly into the inequality.",
      "Verify whether the boundary is dashed ($<, >$, boundary excluded) or solid ($\\le, \\ge$, boundary included).",
      "Desmos Hack H4: graph the inequality directly and plot candidate choices `(a, b)` on lines 2–5."
    ],
    examples: [
      {
        title: "Worked Example 1: Negative Division Sign Flip",
        mode: "annotated",
        prompt: "Solve $11 - 3x \\le 23$ for $x$.",
        promptLatex: "-3x \\le 12",
        steps: [
          { latex: "x \\ge -4", annotation: "Dividing both sides by -3 flips <= to >=." }
        ]
      },
      {
        title: "Worked Example 2: Dashed Boundary Check",
        mode: "predict",
        prompt: "Is $(2, 5)$ a solution to $y > 2x + 1$?",
        promptLatex: "",
        steps: [
          { latex: "5 > 2(2) + 1 \\implies 5 > 5", annotation: "Set up the key equation or rule first." },
          { latex: "\\text{No — } 5 > 5\\text{ is false}", annotation: "(2, 5) sits on the dashed boundary line, so it is excluded." }
        ]
      }
    ],
    traps: [{ text: "Forgetting to flip the sign when dividing by a negative, or selecting a point lying directly on a dashed boundary.", numericProof: "Test x=-5 in 11-3x<=23: 26<=23 (false!)" }],
    refresherCard: { title: "Inequalities Quick Card", bullets: ["Multiply/divide by negative -> FLIP inequality sign.", "Strict (<, >) = dashed line (excludes boundary).", "Desmos Hack H4: graph inequality + plot all 4 choice points."] }
  });

  def("U1.S6", "U1", "Absolute Value Equations & Desmos V-Graph Intersections", {
    contrastCard: { leftTitle: "Two Branches (k > 0)", leftBody: "|A| = k splits into A = +k and A = -k, giving two solutions (and a clean V-graph with 2 dots).", rightTitle: "No Solution (k < 0)", rightBody: "|A| = negative is IMPOSSIBLE — an absolute value is never negative, so 0 solutions immediately." },
    whyItMatters: "Absolute value equations ('What is the sum of the solutions to the given equation?') are a staple of Medium-to-Hard Algebra on both modules. Missing the negative branch or failing to check a negative right-hand side is one of the highest-frequency traps on the Digital SAT.",
    intuition: "Absolute value measures distance from zero, so before splitting into branches you must isolate the absolute value bars completely. Once you have $\\lvert A \\rvert = k$ with $k > 0$, two symmetric values satisfy distance $k$: $A = +k$ and $A = -k$. In Bluebook Desmos (Hack H1), graphing $y = a\\,\\text{abs}(bx+c) + d$ and $y = e$ displays a crisp V-shape whose two gray intersection dots give both solutions visually—and automatically shows zero intersections when the equation has no solution.",
    keyRule: "Isolate $\\lvert A \\rvert = k$ first: if $k > 0$, solve BOTH $A = k$ and $A = -k$; if $k < 0$, there is no solution.",
    steps: [
      "Isolate the absolute value expression $\\lvert A \\rvert$ on one side first.",
      "Check the right side $k$: if $k < 0$, stop immediately (no solution).",
      "Split into two linear equations: $A = +k$ and $A = -k$, and solve both.",
      "Desmos check (H1): graph $y = \\text{LHS}$ using `abs(...)` and $y = \\text{RHS}$, click both gray dots, and compute the requested sum or root."
    ],
    examples: [
      {
        title: "Worked Example 1: Sum of Solutions",
        mode: "annotated",
        prompt: "What is the sum of the solutions to $2\\lvert x - 4 \\rvert + 3 = 13$?",
        promptLatex: "\\lvert x - 4 \\rvert = 5",
        steps: [
          { latex: "x - 4 = 5 \\implies x = 9;\\quad x - 4 = -5 \\implies x = -1", annotation: "Solve both branches after isolating |x - 4|." },
          { latex: "9 + (-1) = 8", annotation: "Notice the sum is always 2h = 2(4) = 8!" }
        ]
      },
      {
        title: "Worked Example 2: Negative RHS Check",
        mode: "predict",
        prompt: "How many solutions does $\\lvert 3x + 1 \\rvert + 6 = 2$ have?",
        promptLatex: "",
        steps: [
          { latex: "\\lvert 3x + 1 \\rvert = -4", annotation: "Set up the key equation or rule first." },
          { latex: "0\\text{ solutions}", annotation: "An absolute value can never equal -4." }
        ]
      }
    ],
    traps: [{ text: "Solving only the positive branch $x - 4 = 5$ and reporting $9$ instead of adding both solutions $9 + (-1) = 8$.", numericProof: "9 + (-1) = 8 != 9" }],
    errorDebugger: { prompt: "A student solves $\\lvert 2x - 6 \\rvert = 10$ by writing $2x - 6 = 10 \\implies x = 8$ and stops. What did they miss?", wrongStep: "Dropped the negative branch $2x - 6 = -10$.", fix: "Solve both branches: $x = 8$ and $x = -2$." },
    refresherCard: { title: "Absolute Value Card", bullets: ["Isolate |A| = k BEFORE splitting.", "k > 0 -> two branches (A = k and A = -k); k < 0 -> no solution.", "Desmos Hack H1: graph y = abs(...) and y = RHS to see both dots."] }
  });

  // ==================== UNIT 2 (5 Skills) ====================

  def("U2.S1", "U2", "Solving Linear Systems: Desmos Intersection, Bracket Regression & Elimination", {
    contrastCard: { leftTitle: "Implicit Desmos / Bracket (~)", leftBody: "Type Ax + By = C verbatim and click the gray dot, OR use [L1, L2] ~ [R1, R2] for off-screen solutions.", rightTitle: "Direct Combination (By Hand)", rightBody: "Check if adding/subtracting the two equations directly produces the target expression (e.g., x + y) in 3 seconds." },
    whyItMatters: "Linear systems appear multiple times in both modules, often using non-x,y variables or asking for a target combination like $x + 2y$ rather than $x$ alone. Knowing both implicit Desmos graphing and bracket regression guarantees 100 percent accuracy.",
    intuition: "Never waste time isolating $y$ before graphing a linear system in Bluebook Desmos: type both $Ax + By = C$ equations exactly as printed and click the gray intersection dot (Hack H2). If the intersection sits far off-screen or uses variables like $p$ and $q$, bracket regression `[L1, L2] ~ [R1, R2]` (Hack H8) outputs exact values in one single line with zero zooming. Always double-check whether the final question asks for $x$, $y$, or a combination like $x + 2y$.",
    keyRule: "Graph implicit systems verbatim (H2) or run `[L1, L2] ~ [R1, R2]` (H8); check if adding/subtracting equations gives the target directly; verify $x$ vs. $y$.",
    steps: [
      "Read the target first: does the prompt ask for $x$, $y$, or an expression like $x + 2y$?",
      "Check for a 3-second add/subtract shortcut directly producing the target.",
      "Otherwise in Desmos, type both equations verbatim and click the gray intersection dot (or run `[L1, L2] ~ [R1, R2]`).",
      "Substitute $(x, y)$ into the requested target expression before submitting."
    ],
    examples: [
      {
        title: "Worked Example 1: Target Combination from System",
        mode: "annotated",
        prompt: "The solution to $2x + y = 11$ and $x - y = 4$ is $(x, y)$. What is the value of $x + 2y$?",
        promptLatex: "\\begin{cases} 2x + y = 11 \\\\ x - y = 4 \\end{cases}",
        steps: [
          { latex: "3x = 15 \\implies x = 5,\\; y = 1", annotation: "Adding the equations eliminates y (or click (5, 1) in Desmos)." },
          { latex: "x + 2y = 5 + 2(1) = 7", annotation: "Evaluate the requested target x + 2y." }
        ]
      },
      {
        title: "Worked Example 2: Bracket Regression for Non-x,y Variables",
        mode: "predict",
        prompt: "Write the 1-line Desmos bracket regression to solve $3p + 2q = 16$ and $p - q = 2$.",
        promptLatex: "",
        steps: [
          { latex: "[3p + 2q,\\; p - q] \\sim [16,\\; 2]", annotation: "Set up the key equation or rule first." },
          { latex: "p = 4,\\; q = 2", annotation: "Bracket regression solves any variable names in one line." }
        ]
      }
    ],
    traps: [{ text: "Reporting the $x$-coordinate when the prompt asked for $y$ or $x + 2y$.", numericProof: "x = 5 != x + 2y = 7" }],
    refresherCard: { title: "Linear Systems Quick Card", bullets: ["Hack H2: Type Ax + By = C verbatim in Desmos.", "Hack H8: [L1, L2] ~ [R1, R2] solves off-screen systems in 1 line.", "Always check whether target is x, y, or ax + by."] }
  });

  def("U2.S2", "U2", "Linear System Word Problems (Value, Ticket & Mixture Models)", {
    contrastCard: { leftTitle: "Equation 1: Count / Quantity", leftBody: "Total number of items, tickets, or liters: s + d = Total Count.", rightTitle: "Equation 2: Value / Cost / Weight", rightBody: "Multiply each count by its unit price or rate: p1*s + p2*d = Total Value." },
    hasWordScaffold: true,
    prereqs: ["U2.S1", "U0.S7"],
    whyItMatters: "Ticket, lab-kit, and mixture word problems are classic Digital SAT Algebra items appearing in both modules. Once you split the story cleanly into a Count equation and a Value equation using our 5-step deconstruction protocol, Bluebook Desmos solves the system in 10 seconds.",
    intuition: "Every two-constraint linear word problem contains two different totals with two different units—usually a count total (like 20 kits) and a dollar or weight total (like 240 dollars). Use the 5-step deconstruction protocol: lock which item the question asks for first, assign mnemonic letters like $s$ and $d$ so you never swap them, write the Count equation and the Value equation, and feed `[s + d, p1*s + p2*d] ~ [Count, Value]` straight into Desmos.",
    keyRule: "Split into **Count equation** ($x + y = N$) and **Value equation** ($p_1 x + p_2 y = V$), use mnemonic variables, and solve via Desmos bracket regression.",
    steps: [
      "Read the final sentence first to lock which of the two quantities ($s$ or $d$) is the target.",
      "Write Equation 1 for the total count ($s + d = N$).",
      "Write Equation 2 by multiplying each variable by its unit rate ($p_1 s + p_2 d = V$).",
      "Solve in Desmos via `[s + d, p1*s + p2*d] ~ [N, V]` and verify you report the requested variable."
    ],
    examples: [
      {
        title: "Worked Example 1: Standard & Deluxe Kit Model",
        mode: "annotated",
        prompt: "Standard kits cost 8 dollars and deluxe kits cost 14 dollars. A lab bought 15 kits total for 156 dollars. How many deluxe kits were bought?",
        promptLatex: "\\begin{cases} s + d = 15 \\\\ 8s + 14d = 156 \\end{cases}",
        steps: [
          { latex: "[s + d,\\; 8s + 14d] \\sim [15,\\; 156]", annotation: "Type both translated clauses into Desmos bracket regression." },
          { latex: "s = 9,\\; d = 6 \\implies 6\\text{ deluxe kits}", annotation: "Check: 8(9) + 14(6) = 72 + 84 = 156." }
        ]
      },
      {
        title: "Worked Example 2: Checking the Target Variable",
        mode: "predict",
        prompt: "In Example 1, why would entering $9$ lose the point?",
        promptLatex: "",
        steps: [
          { latex: "s = 9\\text{ (standard)},\\quad d = 6\\text{ (deluxe)}", annotation: "Set up the key equation or rule first." },
          { latex: "d = 6", annotation: "The question asked for deluxe kits, not standard kits." }
        ]
      }
    ],
    traps: [{ text: "Swapping the two variables after solving (entering standard kits when deluxe kits were asked).", numericProof: "s=9 != d=6" }],
    refresherCard: { title: "System Word-Problem Card", bullets: ["Equation 1 = Total Count; Equation 2 = Total Cost/Value.", "Use mnemonic letters (s, d or a, c) so you never swap targets.", "Desmos Hack H8 solves [s+d, p1*s+p2*d] ~ [N, V] in 1 line."] }
  });

  def("U2.S3", "U2", "Systems with Constants (k, a, b): No Solution & Infinite Solutions", {
    microLabId: "U2.M1",
    whyItMatters: "Constant-parameter systems ('In the given system, p is a constant. If the system has no solution, what is p?') are among the highest-frequency Hard Module 2 Algebra questions. College Board often swaps $x$ and $y$ order in the second equation to catch careless ratio setups.",
    intuition: "Two linear equations in aligned standard form $a_1 x + b_1 y = c_1$ and $a_2 x + b_2 y = c_2$ are parallel (no solution) when their $x$- and $y$-ratios match but their constant ratio differs: $\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2}$. They are coincident (infinitely many solutions) when all three ratios match. Always align both equations into $Ax + By = C$ order first, then cross-multiply—or verify visually with a Desmos slider (Hack H10).",
    keyRule: "Align BOTH equations to $Ax + By = C$ first! Then $\\frac{a_1}{a_2} = \\frac{b_1}{b_2}$ gives parallel (if $\\neq \\frac{c_1}{c_2}$) or infinite (if $= \\frac{c_1}{c_2}$).",
    steps: [
      "Rewrite both equations in identical $Ax + By = C$ order (watch for swapped $By + Ax = C$!).",
      "Set the $x$-coefficient ratio equal to the $y$-coefficient ratio: $\\frac{a_1}{a_2} = \\frac{b_1}{b_2}$.",
      "Cross-multiply to solve for the unknown constant $p$ (and check $c_1/c_2$ if needed).",
      "Desmos check (H10): graph both equations with slider $p$ and confirm the lines turn parallel or overlap."
    ],
    examples: [
      {
        title: "Worked Example 1: Swapped-Order No-Solution System",
        mode: "annotated",
        prompt: "In the system $3x + 5y = 11$ and $15y + px = 20$, $p$ is a constant and the system has no solution. What is $p$?",
        promptLatex: "\\begin{cases} 3x + 5y = 11 \\\\ px + 15y = 20 \\end{cases}",
        steps: [
          { latex: "\\frac{p}{3} = \\frac{15}{5} = 3", annotation: "Align x over x and y over y FIRST!" },
          { latex: "p = 9", annotation: "Check constants: 20/11 != 3, confirming no solution." }
        ]
      },
      {
        title: "Worked Example 2: Infinite-Solution Constant",
        mode: "predict",
        prompt: "If $2x + 4y = 7$ and $6x + ky = 21$ has infinitely many solutions, what is $k$?",
        promptLatex: "",
        steps: [
          { latex: "\\frac{6}{2} = \\frac{k}{4} = \\frac{21}{7}", annotation: "Set up the key equation or rule first." },
          { latex: "k = 12", annotation: "All three ratios equal 3." }
        ]
      }
    ],
    traps: [{ text: "Comparing ratios without aligning $x$ and $y$ first when the second equation is written $15y + px = 20$.", numericProof: "15/3 = 5 != 9" }],
    errorDebugger: { prompt: "For $2x + 3y = 5$ and $9y + kx = 10$, a student writes $\\frac{2}{9} = \\frac{3}{k}$. What went wrong?", wrongStep: "Matched $x$-coefficient $2$ with $y$-coefficient $9$.", fix: "Align to $kx + 9y = 10$ first: $\\frac{k}{2} = \\frac{9}{3} \\implies k = 6$." },
    refresherCard: { title: "Constant-System Ratio Card", bullets: ["ALWAYS align both equations to Ax + By = C first.", "No solution: a1/a2 = b1/b2 != c1/c2.", "Infinite solutions: a1/a2 = b1/b2 = c1/c2."] }
  });

  def("U2.S4", "U2", "Systems of Linear Inequalities & Feasible-Region Testing", {
    microLabId: "U2.M2",
    hasWordScaffold: true,
    prereqs: ["U1.S5", "U0.S7"],
    whyItMatters: "Systems of linear inequalities show up both as two-constraint budget and capacity word problems and as 2D coordinate-plane overlap or quadrant-exclusion questions in Algebra. Translating 'at least' versus 'at most' cleanly and graphing both inequalities in Bluebook Desmos makes these reliable points.",
    intuition: "In word problems, one inequality usually caps total count ('at most 30 guests' $\\implies a + b \\le 30$) while the second sets a minimum revenue or weight floor ('at least 300 dollars' $\\implies 12a + 6b \\ge 300$). On the coordinate plane, a point $(x, y)$ solves the system only if it satisfies BOTH inequalities simultaneously—meaning it sits inside the double-shaded region in Desmos (Hack H4) and respects dashed vs. solid boundaries.",
    keyRule: "Match 'at most' ($\\le$) vs. 'at least' ($\\ge$) on each constraint; in Desmos, graph both inequalities and test candidate points in the double-shaded overlap.",
    steps: [
      "Separate the two constraints (e.g., total count vs. total revenue).",
      "Translate 'at most / no more than' as $\\le$ and 'at least / minimum of' as $\\ge$.",
      "For coordinate-plane items, graph both inequalities in Desmos (Hack H4) and plot the 4 answer-choice points.",
      "Verify any boundary point against strict ($<, >$) vs. inclusive ($\\le, \\ge$) signs."
    ],
    examples: [
      {
        title: "Worked Example 1: Two-Constraint Inequality Setup",
        mode: "annotated",
        prompt: "A venue seats at most 40 people. Adult tickets are 12 dollars and student tickets are 7 dollars, and sales must be at least 350 dollars.",
        promptLatex: "\\begin{cases} a + s \\le 40 \\\\ 12a + 7s \\ge 350 \\end{cases}",
        steps: [
          { latex: "a + s \\le 40", annotation: "Seat capacity caps the sum from above." },
          { latex: "12a + 7s \\ge 350", annotation: "Minimum sales floor requires >=." }
        ]
      },
      {
        title: "Worked Example 2: Testing a Point in a System",
        mode: "predict",
        prompt: "Does $(2, 5)$ satisfy both $y \\ge 2x + 1$ and $y < -x + 8$?",
        promptLatex: "",
        steps: [
          { latex: "5 \\ge 5\\;\\checkmark\\quad\\text{and}\\quad 5 < 6\\;\\checkmark", annotation: "Set up the key equation or rule first." },
          { latex: "\\text{Yes}", annotation: "Both inequalities hold (solid >= includes 5 = 5, and 5 < 6)." }
        ]
      }
    ],
    traps: [{ text: "Flipping 'at least' and 'at most', or pairing the count cap with the dollar coefficients.", numericProof: "At least 350 allows 400 (400 >= 350)" }],
    refresherCard: { title: "Inequality Systems Card", bullets: ["'At most' = <= (ceiling); 'at least' = >= (floor).", "A solution must satisfy BOTH inequalities simultaneously.", "Desmos Hack H4: graph both and plot candidate points."] }
  });

  def("U2.S5", "U2", "Desmos vs. Algebra Strategy: Linear & Systems Fast-Path Selector", {
    contrastCard: { leftTitle: "By-Hand 5-Second Wins", leftBody: "Direct add/subtract for ax + by targets, aligned ratio rule a1/a2 = b1/b2 for no/infinite solutions.", rightTitle: "Desmos 10-Second Wins", rightBody: "Messy decimal/large-number systems via [L1,L2]~[R1,R2], and 2D inequality overlaps via point-plotting." },
    whyItMatters: "Choosing the right tool on sight saves 30–45 seconds per Algebra item, banking crucial time for Hard Module 2 differentiation questions. This fast-path decision skill trains instant pattern recognition across all four College Board linear-system archetypes so you never waste clock.",
    intuition: "Before typing a single keystroke into Desmos, spend two seconds scanning the structure of the system. If adding or subtracting the equations directly yields the asked expression ($5x + 6y$), do it in your head in 3 seconds. If the prompt asks for constant $k$ for no solution, aligned ratios $a_1/a_2 = b_1/b_2$ beat sliders in 5 seconds. Save Desmos implicit graphing (Hack H2) and bracket regression (Hack H8) for messy coefficients, large off-screen intersections, and shaded inequality regions.",
    keyRule: "Scan first: 1. Add/subtract direct target -> 2. Aligned ratio for no/inf solutions -> 3. Bracket regression `[L1,L2]~[R1,R2]` for messy or off-screen systems.",
    steps: [
      "Check if adding or subtracting the equations directly produces the exact target expression.",
      "If constant $k$ is asked for 0 or $\\infty$ solutions, align to $Ax + By = C$ and equate ratios.",
      "For ugly coefficients or large numbers, run `[L1, L2] ~ [R1, R2]` in Desmos.",
      "For inequality regions, graph both in Desmos and plot the answer-choice points."
    ],
    examples: [
      {
        title: "Worked Example 1: 3-Second Direct Combination",
        mode: "annotated",
        prompt: "Given $3x + 5y = 19$ and $2x + y = 7$, find $5x + 6y$.",
        promptLatex: "(3x + 5y) + (2x + y) = 19 + 7",
        steps: [
          { latex: "5x + 6y = 26", annotation: "Adding the two equations gives 5x + 6y immediately without finding x or y!" }
        ]
      },
      {
        title: "Worked Example 2: Off-Screen System Method",
        mode: "predict",
        prompt: "Which Desmos syntax solves $14p - 9q = 835$ and $7p + 12q = 1240$ without zooming?",
        promptLatex: "",
        steps: [
          { latex: "[14p - 9q,\\; 7p + 12q] \\sim [835,\\; 1240]", annotation: "Set up the key equation or rule first." },
          { latex: "\\text{Bracket regression (Hack H8)}", annotation: "One line, any variable names, zero zooming." }
        ]
      }
    ],
    traps: [{ text: "Spending 60 seconds solving for $x$ and $y$ individually when adding the two equations gave the target in 3 seconds.", numericProof: "19 + 7 = 26 in 3 sec" }],
    refresherCard: { title: "Linear Fast-Path Selector", bullets: ["Direct sum/diff target -> add/subtract by hand.", "No/infinite solutions constant -> aligned ratio rule.", "Large/messy system -> Desmos [L1, L2] ~ [R1, R2]."] }
  });

  // ==================== UNIT 3 (6 Skills) ====================

  def("U3.S1", "U3", "Polynomial Operations, Factoring & Difference of Squares", {
    contrastCard: { leftTitle: "Binomial Square (a + b)²", leftBody: "ALWAYS has 3 terms: a² + 2ab + b². Never drop the middle 2ab term!", rightTitle: "Difference of Squares a² - b²", rightBody: "Middle terms cancel cleanly: (a - b)(a + b). Sum of squares a² + b² does NOT factor over reals." },
    whyItMatters: "Equivalent polynomial expressions anchor the Advanced Math domain (~35 percent of the SAT). College Board specifically designs distractors around the two most common algebraic slips: dropping the middle term in $(ax + b)^2$ and forgetting to distribute a leading minus sign.",
    intuition: "Every polynomial simplification on the SAT rewards two habits: distribute negative signs to every single term inside parentheses before combining like terms, and recognize the three special patterns instantly—$(a+b)^2 = a^2 + 2ab + b^2$, $(a-b)^2 = a^2 - 2ab + b^2$, and $a^2 - b^2 = (a-b)(a+b)$. In Bluebook Desmos (Hack H4), you can also verify any equivalent-expression MCQ by graphing $y = \\text{original}$ and $y = \\text{choice}$ and confirming the curves overlap completely.",
    keyRule: "$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$; $a^2 - b^2 = (a - b)(a + b)$; distribute minus signs to EVERY term; verify overlap in Desmos (H4).",
    steps: [
      "Distribute any minus sign in front of parentheses to every term inside.",
      "Combine like terms carefully by matching exact exponent powers.",
      "Factor out any GCF first, then check difference of squares $A^2 - B^2$ or trinomial factoring.",
      "Desmos check (H4): graph $y = \\text{original}$ and $y = \\text{choice}$ (rename variable to $x$) to confirm 100% curve overlap."
    ],
    examples: [
      {
        title: "Worked Example 1: Expanding (3x - 4)²",
        mode: "annotated",
        prompt: "Which expression is equivalent to $(3x - 4)^2$?",
        promptLatex: "(3x - 4)^2 = (3x)^2 - 2(3x)(4) + (-4)^2",
        steps: [
          { latex: "9x^2 - 24x + 16", annotation: "Keep the middle term -24x; never write 9x² + 16 or 9x² - 16." }
        ]
      },
      {
        title: "Worked Example 2: Difference of Squares",
        mode: "predict",
        prompt: "Factor $25x^2 - 49$ completely.",
        promptLatex: "",
        steps: [
          { latex: "(5x)^2 - 7^2", annotation: "Set up the key equation or rule first." },
          { latex: "(5x - 7)(5x + 7)", annotation: "Recognize A = 5x and B = 7." }
        ]
      }
    ],
    traps: [{ text: "Writing $(3x + 2)^2 = 9x^2 + 4$. Testing $x = 1$ proves $(5)^2 = 25 \\neq 13$.", numericProof: "(3(1)+2)² = 25 != 9(1)² + 4 = 13" }],
    errorDebugger: { prompt: "A student simplifies $(5x^2 + 3x - 2) - (2x^2 - 4x + 5)$ as $3x^2 - x + 3$. Where is the error?", wrongStep: "Only applied the minus sign to $2x^2$, forgetting $-(-4x) = +4x$ and $-(+5) = -5$.", fix: "Distribute the minus to every term: $3x^2 + 7x - 7$." },
    refresherCard: { title: "Polynomials Quick Card", bullets: ["(a + b)² = a² + 2ab + b² (never drop 2ab).", "a² - b² = (a - b)(a + b).", "Distribute leading minus signs to EVERY term inside parentheses."] }
  });

  def("U3.S2", "U3", "Equivalent Expressions: Desmos Graph-Overlap, List Identity (x1=[1...10]) & Multi-Choice Lists", {
    microLabId: "U3.M1",
    prereqs: ["U3.S1", "U0.S5"],
    whyItMatters: "'The given equation is true for all values of x, where a, b, and c are constants' is one of the highest-yield Hard Module 2 Advanced Math archetypes. Pairing coefficient-matching with Desmos List-Identity Regression (`x1 = [1...10]`) turns intimidating multi-constant items into 15-second wins.",
    intuition: "An equation true for ALL values of $x$ is an algebraic identity: the coefficients of $x^2$, $x$, and the constant term must match identically on both sides. By hand, FOIL the factored side and match each coefficient. In Bluebook Desmos (Hack H7), define a 10-point list `x1 = [1...10]` (shifted to `[5...14]` if a denominator vanishes at a small integer), run `LHS(x1) ~ RHS(x1)`, and ALWAYS verify `LHS(x1) - RHS(x1) = [0, 0, ...]` so you know the solution is an exact identity rather than a least-squares approximation.",
    keyRule: "Match like-power coefficients by hand, OR in Desmos define `x1 = [1...10]`, run `LHS(x1) ~ RHS(x1)`, and verify `LHS(x1) - RHS(x1) = [0, 0, ...]`.",
    steps: [
      "Expand the left side (or clear rational denominators) to expose each power of $x$.",
      "Equate matching coefficients of $x^2$, $x$, and the constant term to solve for $a, b, c$.",
      "Desmos Hack H7: enter `x1 = [1...10]` (respecting domain restrictions like $x > 4$), then `LHS(x1) ~ RHS(x1)`.",
      "Mandatory Exactness Check: verify `LHS(x1) - RHS(x1)` equals all zeros and $R^2 = 1$."
    ],
    examples: [
      {
        title: "Worked Example 1: Matching Coefficients on an Identity",
        mode: "annotated",
        prompt: "If $(3x + 2)(2x - 5) = 6x^2 + kx - 10$ is true for all $x$, what is $k$?",
        promptLatex: "6x^2 - 15x + 4x - 10 = 6x^2 + kx - 10",
        steps: [
          { latex: "k = -15 + 4 = -11", annotation: "Match the x-term coefficient (or verify via x1=[1...10] in Desmos)." }
        ]
      },
      {
        title: "Worked Example 2: Shifted Domain List",
        mode: "predict",
        prompt: "An identity has denominator $(x - 4)$ with domain $x > 4$. Why should you use `x1 = [5...14]` instead of `[1...10]`?",
        promptLatex: "",
        steps: [
          { latex: "x = 4 \\implies x - 4 = 0\\text{ (undefined)}", annotation: "Set up the key equation or rule first." },
          { latex: "x_1 = [5\\dots 14]", annotation: "Avoiding x = 4 prevents division by zero inside the regression list." }
        ]
      }
    ],
    traps: [{ text: "Trusting a Desmos `~` output without checking that `LHS(x1) - RHS(x1)` is all zeros.", numericProof: "Non-zero residuals -> least-squares approximation, not exact identity" }],
    refresherCard: { title: "Identity Constants Card", bullets: ["'True for all x' -> equate coefficients of x², x, and constant.", "Desmos Hack H7: x1 = [1...10], regress LHS(x1) ~ RHS(x1).", "Always confirm LHS(x1) - RHS(x1) = [0, 0, ...]."] }
  });

  def("U3.S3", "U3", "Laws of Exponents, Rational Exponents & Same-Base Equations", {
    contrastCard: { leftTitle: "Multiply Same Bases (Add)", leftBody: "x^a · x^b = x^(a + b). Example: x³ · x⁴ = x⁷.", rightTitle: "Power to a Power (Multiply)", rightBody: "(x^a)^b = x^(ab). Example: (x³)⁴ = x¹²." },
    prereqs: ["REF.FRAC_PCT"],
    whyItMatters: "Exponent laws, rational-exponent radicals ($\\sqrt[n]{x^m} = x^{m/n}$), and same-base exponential equations ($9^{x+2} = 27^{x-1}$) appear consistently across both modules of the Digital SAT Advanced Math domain. Mastering the power-vs-product distinction and Desmos tilde verification prevents careless sign and exponent slips.",
    intuition: "Every exponent rule traces back to counting repeated factors: multiplying $x^a \\cdot x^b$ concatenates $a + b$ copies, while raising $(x^a)^b$ repeats $a$ copies $b$ times to give $ab$ copies. For radicals, 'power over root' converts $\\sqrt[n]{x^m}$ cleanly into $x^{m/n}$. On same-base equations like $9^{x+2} = 27^{x-1}$, rewrite both bases as powers of $3$ and equate exponents—or solve directly in Desmos via Tilde Direct-Solve `9^{x1+2} ~ 27^{x1-1}` (Hack H6).",
    keyRule: "$x^a x^b = x^{a+b}$, $(x^a)^b = x^{ab}$, $x^{-n} = \\frac{1}{x^n}$, $\\sqrt[n]{x^m} = x^{m/n}$; for same-base equations, match bases or run `LHS(x1) ~ RHS(x1)`.",
    steps: [
      "Apply power-to-a-power first (multiply exponents), then combine same-base products (add) and quotients (subtract).",
      "Convert radicals using 'power over root': $\\sqrt[n]{x^m} = x^{m/n}$.",
      "For equations like $9^{x+2} = 27^{x-1}$, rewrite both sides with a common prime base ($3^2$ and $3^3$) and equate exponents.",
      "Desmos check (H6): solve numeric same-base equations directly with `9^{x1+2} ~ 27^{x1-1}`."
    ],
    examples: [
      {
        title: "Worked Example 1: Same-Base Exponential Equation",
        mode: "annotated",
        prompt: "What value of $x$ satisfies $4^{x+3} = 8^{x-1}$?",
        promptLatex: "(2^2)^{x+3} = (2^3)^{x-1}",
        steps: [
          { latex: "2(x + 3) = 3(x - 1)", annotation: "Rewrite both bases as powers of 2 and equate exponents." },
          { latex: "2x + 6 = 3x - 3 \\implies x = 9", annotation: "Check in Desmos: 4^(9+3) = 8^(9-1) = 2^24." }
        ]
      },
      {
        title: "Worked Example 2: Combined Exponent Laws",
        mode: "predict",
        prompt: "If $(x^4)^3 \\cdot x^2 = x^k$ for $x > 1$, what is $k$?",
        promptLatex: "",
        steps: [
          { latex: "x^{12} \\cdot x^2 = x^k", annotation: "Set up the key equation or rule first." },
          { latex: "k = 14", annotation: "Multiply 4·3 = 12 first, then add 2." }
        ]
      }
    ],
    traps: [{ text: "Adding exponents on $(x^4)^3$ to get $x^7$, or forgetting parentheses on $(-3)^2 = 9$ vs. $-3^2 = -9$.", numericProof: "(2^4)^3 = 4096 = 2^12 != 2^7 = 128" }],
    errorDebugger: { prompt: "A student rewrites $\\sqrt[3]{x^5}$ as $x^{3/5}$. What is swapped?", wrongStep: "Put the root index in the numerator.", fix: "Always use Power over Root: $\\sqrt[3]{x^5} = x^{5/3}$." },
    refresherCard: { title: "Exponent Laws Quick Card", bullets: ["Same base multiply -> add; power to power -> multiply.", "Power over Root: n-th root of x^m = x^(m/n).", "Same-base equations: convert to common prime base or use Desmos ~."] }
  });

  def("U3.S4", "U3", "Radical & Rational Equations (Extraneous Solution Traps)", {
    microLabId: "U3.M2",
    whyItMatters: "Radical equations like $\\sqrt{ax + b} = x - c$ and rational equations with $x$ in the denominator are classic Digital SAT trap items. Squaring both sides frequently creates a fake (extraneous) root that College Board places as Choice A or B.",
    intuition: "A principal square root $\\sqrt{\\cdot}$ is NEVER negative. When you square both sides of $\\sqrt{x + 6} = x$, you lose sign information, so a candidate root like $x = -2$ satisfies $(-2)^2 = 4$ even though $\\sqrt{4} = +2 \\neq -2$. Always plug candidate roots back into the original equation—or better yet, graph $y = \\text{LHS}$ and $y = \\text{RHS}$ in Bluebook Desmos (Hack H1), because Desmos graphs only the principal square root and automatically rejects every extraneous ghost root.",
    keyRule: "Isolate the radical, square both sides, and **check every candidate root** in the original equation (or confirm the intersection in Desmos, which rejects extraneous roots automatically).",
    steps: [
      "Isolate the square root (or clear rational denominators by multiplying by the LCD).",
      "Square both sides and solve the resulting quadratic or linear equation.",
      "Plug EVERY candidate root back into the ORIGINAL equation (check $\\text{RHS} \\ge 0$ for radicals, denominator $\\neq 0$ for rationals).",
      "Desmos Hack H1: graph $y = \\text{LHS}$ and $y = \\text{RHS}$ — only valid real solutions appear as gray intersection dots."
    ],
    examples: [
      {
        title: "Worked Example 1: Catching an Extraneous Root",
        mode: "annotated",
        prompt: "What is the solution to $\\sqrt{x + 6} = x$?",
        promptLatex: "x + 6 = x^2 \\implies (x - 3)(x + 2) = 0",
        steps: [
          { latex: "x = 3\\text{ or }x = -2", annotation: "Squaring produces two algebraic candidates." },
          { latex: "\\sqrt{-2+6} = +2 \\neq -2\\;(\\text{extraneous}) \\implies x = 3", annotation: "Only x = 3 satisfies the original equation (and Desmos shows only (3, 3))." }
        ]
      },
      {
        title: "Worked Example 2: Rational Denominator Exclusion",
        mode: "predict",
        prompt: "Solve $\\frac{3}{x - 2} = \\frac{4}{x - 5}$ for $x$.",
        promptLatex: "",
        steps: [
          { latex: "3(x - 5) = 4(x - 2)", annotation: "Set up the key equation or rule first." },
          { latex: "3x - 15 = 4x - 8 \\implies x = -7", annotation: "Check: x = -7 makes neither denominator zero." }
        ]
      }
    ],
    traps: [{ text: "Accepting a negative-RHS root after squaring a radical equation, or accepting a root that makes a denominator equal zero.", numericProof: "sqrt(-2+6) = 2 != -2" }],
    errorDebugger: { prompt: "A student solves $\\sqrt{2x + 3} = x$ and enters both $-1$ and $3$. Why is $-1$ wrong?", wrongStep: "Did not check $x = -1$ in the original radical equation.", fix: "At $x = -1$, LHS $= \\sqrt{1} = +1$ while RHS $= -1$, so $x = -1$ is extraneous. Only $x = 3$ is valid." },
    refresherCard: { title: "Radical & Rational Trap Card", bullets: ["Principal square root is always >= 0.", "Always plug candidate roots back into the ORIGINAL equation.", "Desmos Hack H1: graph y = LHS & y = RHS to filter out extraneous roots."] }
  });

  def("U3.S5", "U3", "Literal Equations ('Isolate a Variable in Terms of Others')", {
    contrastCard: { leftTitle: "Single Appearance of Target", leftBody: "Undo operations in reverse order (clear denominators, add/subtract, multiply/divide, take root).", rightTitle: "Double Appearance of Target", rightBody: "Gather EVERY term with the target variable on one side, FACTOR the target out, and divide by the parenthesis." },
    whyItMatters: "'The given equation relates the positive numbers a, b, and c. Which equation correctly expresses a in terms of b and c?' appears on almost every Digital SAT. This is a flagship Hack H15 skill where clean by-hand algebra is far faster than Desmos.",
    intuition: "Treat every variable except your target as an ordinary number. When the target variable appears twice (for example, $5a - 3b = 2ac + 12$), students often get stuck trying to divide too early. Instead, move all $a$-terms to the left and all non-$a$ terms to the right, factor $a$ out in front of parentheses ($a(5 - 2c) = 3b + 12$), and divide once by $(5 - 2c)$. You can always sanity-check your final choice by plugging in simple positive numbers.",
    keyRule: "Move all target-variable terms to one side, **factor out the target variable**, and divide by the remaining factor (Hack H15: faster by hand than Desmos).",
    steps: [
      "Clear any fractions or radicals surrounding the target variable.",
      "Move every term containing the target variable to the left side and all other terms to the right side.",
      "If the target appears more than once, factor it out as $a(\\dots) = \\text{RHS}$.",
      "Divide by the grouped factor and double-check every sign."
    ],
    examples: [
      {
        title: "Worked Example 1: Double-Appearance Factoring",
        mode: "annotated",
        prompt: "Express $a$ in terms of $b$ and $c$ for $5a - 3b = 2ac + 12$.",
        promptLatex: "5a - 2ac = 3b + 12",
        steps: [
          { latex: "a(5 - 2c) = 3b + 12", annotation: "Factor a out of both left-side terms." },
          { latex: "a = \\frac{3b + 12}{5 - 2c}", annotation: "Divide both sides by (5 - 2c)." }
        ]
      },
      {
        title: "Worked Example 2: Clearing a Denominator",
        mode: "predict",
        prompt: "Express $a$ in terms of $b$ and $w$ for $w = \\frac{7}{a + b}$.",
        promptLatex: "",
        steps: [
          { latex: "a + b = \\frac{7}{w}", annotation: "Set up the key equation or rule first." },
          { latex: "a = \\frac{7}{w} - b", annotation: "Swap (a + b) and w, then subtract b." }
        ]
      }
    ],
    traps: [{ text: "Trying to divide by $5$ before gathering $2ac$ to the same side, leaving $a$ on both sides of the equation.", numericProof: "a = (3b+2ac+12)/5 still has a on the right" }],
    refresherCard: { title: "Literal Equations Quick Card", bullets: ["Hack H15: Solve literal equations by hand, not Desmos.", "Target appears twice -> gather on one side and FACTOR it out.", "Sanity-check signs by plugging in a = 2, b = 3, c = 1."] }
  });

  def("U3.S6", "U3", "Polynomial Factors, Zeros & Remainder Theorem (p(c) = 0)", {
    contrastCard: { leftTitle: "Factor Theorem", leftBody: "(x - r) is a factor of p(x) if and only if p(r) = 0 (an x-intercept at x = +r).", rightTitle: "Remainder Theorem", rightBody: "Dividing p(x) by (x - c) leaves remainder r = p(c) — no long division required!" },
    whyItMatters: "College Board tests the link between polynomial factors, zeros, and remainders across both Medium and Hard Module 2 items. Evaluating $p(c)$ directly (or defining $p(x)$ in Desmos via Hack H3) replaces tedious polynomial long division with a 5-second substitution.",
    intuition: "Every linear factor $(x - r)$ vanishes at $x = +r$, so the sign inside the factor is always opposite to the root. That single fact unlocks two SAT superpowers: if a prompt tells you $(x - 4)$ is a factor of $p(x)$, then $p(4) = 0$ immediately gives an equation for any unknown constant $k$; and if a prompt asks for the remainder when $p(x)$ is divided by $(x + 2)$, simply compute $p(-2)$ by hand or by defining `p(x)` in Desmos.",
    keyRule: "Factor $(x - r) \\iff p(+r) = 0$; remainder upon dividing $p(x)$ by $(x - c)$ is $p(+c)$; flip the sign inside the parentheses!",
    steps: [
      "Find the zero of the linear divisor by setting it equal to $0$: $(x - c) = 0 \\implies x = +c$ (or $ax - b = 0 \\implies x = b/a$).",
      "For Factor Theorem problems, set $p(c) = 0$ and solve for the unknown constant $k$.",
      "For Remainder Theorem problems, evaluate $p(c)$ directly — that number IS the remainder.",
      "Desmos Hack H3: define `p(x) = ...` and type `p(c)` on line 2 (or click the gray $x$-intercepts)."
    ],
    examples: [
      {
        title: "Worked Example 1: Solving for Constant k via Factor Theorem",
        mode: "annotated",
        prompt: "If $(x - 3)$ is a factor of $p(x) = x^2 + 2x + k$, what is the value of $k$?",
        promptLatex: "p(3) = 3^2 + 2(3) + k = 0",
        steps: [
          { latex: "9 + 6 + k = 0 \\implies k = -15", annotation: "Factor (x - 3) means p(+3) = 0." }
        ]
      },
      {
        title: "Worked Example 2: 5-Second Remainder Theorem",
        mode: "predict",
        prompt: "What is the remainder when $p(x) = 2x^2 - 3x + 5$ is divided by $(x + 1)$?",
        promptLatex: "",
        steps: [
          { latex: "p(-1) = 2(-1)^2 - 3(-1) + 5", annotation: "Set up the key equation or rule first." },
          { latex: "2 + 3 + 5 = 10", annotation: "Divisor (x + 1) corresponds to c = -1, giving remainder 10." }
        ]
      }
    ],
    traps: [{ text: "Plugging in $x = -3$ for factor $(x - 3)$ instead of $x = +3$.", numericProof: "(-3 - 3) = -6 != 0" }],
    refresherCard: { title: "Factors & Remainder Card", bullets: ["(x - r) is a factor <=> p(+r) = 0 (flip the sign!).", "Remainder when dividing by (x - c) equals p(c).", "Desmos Hack H3: define p(x) and evaluate p(c) directly."] }
  });

})(typeof window !== "undefined" ? window : globalThis);
