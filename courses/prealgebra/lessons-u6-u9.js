/**
 * lessons-u6-u9.js — Units 6, 7, 8, and 9 Self-Study Lessons (21 sub-skills)
 * Batch D: Full textbook-quality lessons for Units 6 & 7 (10 skills: U6.S1–U6.S5, U7.S1–U7.S5).
 * Units 8–9 legacy stub metadata is preserved temporarily in LessonsData.units[8..9].skills until Batch E.
 */
(function (global) {
  "use strict";

  const LessonsData = (global.LessonsData = global.LessonsData || {});

  // =========================================================================
  // UNIT 6: RATIOS, PROPORTIONS & PERCENT CHANGE (U6.S1–U6.S5)
  // =========================================================================

  LessonsData["U6.S1"] = {
    id: "U6.S1",
    unit: 6,
    title: "Ratios, Unit Rates & Proportional Tables",
    estimatedMinutes: 11,
    prereqs: ["U2.S1", "U2.S4"],

    whyItMatters:
      "A unit rate tells you the price or speed for ONE single unit—like dollars per pound or miles per hour—so you can compare deals and spot real-world scaling instantly. Learning to test whether a table is truly proportional (checking $\\frac{y}{x}$ on EVERY row) also builds the foundation for Unit 8 linear functions, where a hidden starting fee $+b$ breaks proportionality.",

    intuition:
      "Suppose a table shows total cost $y$ for $x$ concert tickets: $2$ tickets cost 30 dollars, $4$ tickets cost 60 dollars, and $6$ tickets cost 90 dollars. Divide $\\frac{y}{x}$ on every row: $\\frac{30}{2} = 15$, $\\frac{60}{4} = 15$, and $\\frac{90}{6} = 15$. Because the ratio stays locked at $k = 15$ across EVERY row (and $0$ tickets would cost 0 dollars), this table is **proportional** ($y = 15x$). Now add a flat 10-dollar service fee ($y = 15x + 10$): $2$ tickets cost 40 dollars ($\\frac{40}{2} = 20$), while $4$ tickets cost 70 dollars ($\\frac{70}{4} = 17.5$). Even though the price still climbs by 30 dollars every $2$ tickets, the ratios $\\frac{y}{x}$ do NOT match—so the table is **NOT proportional**!",

    keyRule: {
      label: "Constant of Proportionality Test",
      latex: "\\frac{y}{x} = k \\text{ (same constant for EVERY row)} \\iff y = kx \\text{ (Proportional)}",
      summary: "Divide y by x on at least two rows (preferably all rows). If y/x changes even slightly—often because of a hidden +b starting fee—the relationship is NOT proportional."
    },

    steps: [
      {
        title: "Write the unit rate as 'per 1' by dividing",
        body: "Put the quantity you want per single unit on top and divide by the bottom: $\\$18$ for $4$ pounds $\\implies \\frac{18}{4} = \\$4.50$ per pound."
      },
      {
        title: "Test y ÷ x across EVERY row of a table",
        body: "Do NOT stop after checking just one row or noticing a steady pattern in $y$! Compute $\\frac{y}{x}$ on row 1, row 2, and row 3."
      },
      {
        title: "Check for a hidden starting offset (+b)",
        body: "If $(0, 0)$ would NOT fit the table (e.g., a flat fee at $x = 0$), the ratios $\\frac{y}{x}$ will shrink or grow across rows, proving it is non-proportional."
      },
      {
        title: "Write y = kx when proportional",
        body: "Once every row gives the same $k = \\frac{y}{x}$, write the clean equation $y = kx$ to predict any new value instantly."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Proportional Table (y = kx) vs. Hidden Offset (+b)",
      leftTitle: "Proportional: y = 6x",
      rightTitle: "Not Proportional: y = 6x + 4",
      steps: [
        { leftLatex: "(2, 12): \\; \\frac{12}{2} = 6", rightLatex: "(2, 16): \\; \\frac{16}{2} = 8", note: "Check y/x on the first row." },
        { leftLatex: "(4, 24): \\; \\frac{24}{4} = 6", rightLatex: "(4, 28): \\; \\frac{28}{4} = 7", note: "Check y/x on the second row—Right already changed from 8 to 7!" },
        { leftLatex: "(6, 36): \\; \\frac{36}{6} = 6 \\;(\\text{Constant } k = 6\\;\\checkmark)", rightLatex: "(6, 40): \\; \\frac{40}{6} = 6\\frac{2}{3} \\;(\\text{NOT proportional!})", note: "Both climb by +12 each step, yet only Left keeps y/x constant!" }
      ]
    },

    examples: [
      {
        id: "u6s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Best-Buy Unit Rate)",
        promptText: "Brand A sells $6$ granola bars for $9. Brand B sells $8$ granola bars for $10. Which brand has the lower unit price?",
        promptLatex: "\\text{Compare } \\frac{\\$9}{6\\text{ bars}} \\quad \\text{vs.} \\quad \\frac{\\$10}{8\\text{ bars}}",
        steps: [
          { latex: "\\text{Brand A: } \\frac{9}{6} = \\frac{3}{2} = \\$1.50 \\text{ per bar}", note: "Divide price by count to get dollars per 1 bar." },
          { latex: "\\text{Brand B: } \\frac{10}{8} = \\frac{5}{4} = \\$1.25 \\text{ per bar}", note: "Brand B is $0.25 cheaper per bar, so Brand B is the better buy." }
        ]
      },
      {
        id: "u6s1-ex2",
        mode: "predict",
        label: "Example 2 — Spotting a Non-Proportional Table",
        promptText: "A table contains the pairs $(1, 8)$, $(3, 16)$, and $(5, 24)$. Is $y$ proportional to $x$?",
        promptLatex: "(1, 8), \\quad (3, 16), \\quad (5, 24)",
        steps: [
          {
            decision: {
              question: "Even though y increases by 8 every time x increases by 2, is this table proportional?",
              options: [
                {
                  label: "No — y/x changes from 8/1 = 8 to 16/3 ≈ 5.33 (hidden +4 offset)",
                  correct: true,
                  feedback: "Right! The rule is y = 4x + 4, so y/x is NOT constant and (0, 0) is not on the line."
                },
                {
                  label: "Yes — because y grows at a steady rate of +4 per x",
                  correct: false,
                  feedback: "Steady growth means LINEAR, not automatically PROPORTIONAL! Proportional requires y/x to stay constant on every row."
                }
              ]
            },
            latex: "\\frac{8}{1} = 8 \\neq \\frac{16}{3} \\neq \\frac{24}{5}",
            annotation: "Because y/x is not constant across rows, the table is NOT proportional."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Calling any steady linear table 'proportional' without checking y/x",
        wrongLatex: "(1, 7), (2, 10), (3, 13) \\text{ goes up by } +3 \\implies \\text{Proportional}",
        rightLatex: "\\frac{7}{1} = 7 \\neq \\frac{10}{2} = 5 \\implies \\text{NOT Proportional } (y = 3x + 4)",
        whyWrong: "A steady step ($+3$) only proves the table is linear—proportional tables MUST also pass through $(0, 0)$ so $\\frac{y}{x}$ stays identical on every row.",
        numericProof: "Row 1 gives $\\frac{7}{1} = 7$, while Row 2 gives $\\frac{10}{2} = 5 \\neq 7$."
      },
      {
        title: "Dividing x by y instead of y by x for 'cost per item'",
        wrongLatex: "\\$10 \\text{ for } 8 \\text{ bars} \\implies \\frac{8}{10} = \\$0.80 \\text{ per bar}",
        rightLatex: "\\frac{\\$10}{8 \\text{ bars}} = \\$1.25 \\text{ per bar}",
        whyWrong: "The word **\"per\"** acts like the fraction bar: *dollars per bar* puts dollars on top and bars on bottom.",
        numericProof: "If bars cost $\\$0.80$ each, $8$ bars would only cost $8 \\times 0.80 = \\$6.40$, NOT $\\$10$!"
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Unit Rates & Proportional Tables",
      bullets: [
        "\"Dollars **per** bar\" puts dollars in the numerator and bars in the denominator.",
        "A table is proportional if and only if $\\frac{y}{x} = k$ is identical on **every** row.",
        "A hidden $+b$ offset breaks proportionality even when $\\Delta y$ is steady."
      ],
      exampleLatex: "(2, 12), (4, 24) \\implies \\frac{12}{2} = \\frac{24}{4} = 6 \\implies y = 6x"
    }
  };

  LessonsData["U6.S2"] = {
    id: "U6.S2",
    unit: 6,
    title: "Algebraic Proportions",
    estimatedMinutes: 13,
    prereqs: ["U3.S3", "U4.S2", "U6.S1"],

    whyItMatters:
      "A proportion says two ratios are equal ($\\frac{a}{b} = \\frac{c}{d}$)—the tool behind map scaling, similar triangles, and recipe conversions. When a numerator or denominator holds a binomial like $\\frac{x + 3}{4} = \\frac{5}{2}$, wrapping that binomial in parentheses BEFORE cross-multiplying protects you from the #1 proportion error.",

    intuition:
      "Why does cross-multiplying work at all? It is not magic—it is just Unit 4 fraction-clearing in disguise! Multiply both sides of $\\frac{x + 3}{4} = \\frac{5}{2}$ by $4 \\cdot 2$: the $4$ cancels on the left and the $2$ cancels on the right, leaving $2(x + 3) = 4(5)$. Notice those parentheses around $(x + 3)$! Remember from GEMS that a fraction bar groups the entire numerator together, so when $2$ multiplies across, it MUST distribute to BOTH $x$ AND $+3$ ($2x + 6 = 20 \\implies x = 7$). Dropping the parentheses to write $2x + 3 = 20$ leaves the $+3$ unmultiplied and wrecks the equation.",

    keyRule: {
      label: "Protected Cross-Multiplication",
      latex: "\\frac{x + a}{b} = \\frac{c}{d} \\implies d(x + a) = b \\cdot c",
      summary: "Wrap EVERY multi-term numerator or denominator in parentheses BEFORE cross-multiplying, then distribute and solve with Unit 4 steps."
    },

    steps: [
      {
        title: "Wrap every binomial numerator or denominator in parentheses first",
        body: "Rewrite $\\frac{x + 3}{4} = \\frac{5}{2}$ as $\\frac{(x + 3)}{4} = \\frac{5}{2}$ before drawing any cross-product arrows."
      },
      {
        title: "Cross-multiply the two diagonals",
        body: "Set top-left $\\times$ bottom-right equal to bottom-left $\\times$ top-right: $2(x + 3) = 4(5)$."
      },
      {
        title: "Distribute into EVERY inside term and solve",
        body: "Distribute $2x + 6 = 20$, subtract $6$ ($2x = 14$), and divide by $2$ ($x = 7$)."
      },
      {
        title: "Check that both original fractions reduce to the same ratio",
        body: "Plug $x = 7$ back into the left fraction: $\\frac{7 + 3}{4} = \\frac{10}{4} = \\frac{5}{2}\\;\\checkmark$!"
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Cross-Multiplying with Protected Parentheses",
      leftTitle: "Single-Term Proportion",
      rightTitle: "Binomial Proportion (Wrap First!)",
      steps: [
        { leftLatex: "\\frac{x}{6} = \\frac{5}{4}", rightLatex: "\\frac{(x + 3)}{4} = \\frac{5}{2}", note: "Wrap any multi-term top or bottom in parentheses BEFORE cross-multiplying." },
        { leftLatex: "4x = 30", rightLatex: "2(x + 3) = 20 \\implies 2x + 6 = 20", note: "Distribute 2 into BOTH x and +3 (NOT 2x + 3 = 20!)." },
        { leftLatex: "x = \\frac{30}{4} = \\frac{15}{2}", rightLatex: "2x = 14 \\implies x = 7", note: "Check: (7 + 3)/4 = 10/4 = 5/2 ✓." }
      ]
    },

    examples: [
      {
        id: "u6s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Binomial on Both Sides)",
        promptText: "Solve for $x$:",
        promptLatex: "\\frac{x + 2}{3} = \\frac{x - 1}{2}",
        steps: [
          { latex: "2(x + 2) = 3(x - 1)", note: "Wrap both binomial numerators in parentheses as you cross-multiply." },
          { latex: "2x + 4 = 3x - 3", note: "Distribute 2 into (x + 2) and 3 into (x − 1)." },
          { latex: "7 = x", note: "Subtract 2x and add 3 to both sides. Check: (7+2)/3 = 3 and (7−1)/2 = 3 ✓." }
        ]
      },
      {
        id: "u6s2-ex2",
        mode: "predict",
        label: "Example 2 — Don't Drop Parentheses on the Binomial!",
        promptText: "Solve for $x$:",
        promptLatex: "\\frac{x + 3}{4} = \\frac{5}{2}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what is the correct equation after cross-multiplying (x + 3)/4 = 5/2?",
              options: [
                {
                  label: "2(x + 3) = 20, which distributes to 2x + 6 = 20",
                  correct: true,
                  feedback: "Right! The 2 multiplies BOTH x and +3 because the fraction bar grouped them together."
                },
                {
                  label: "2x + 3 = 20",
                  correct: false,
                  feedback: "Trap! You multiplied 2 by x but forgot to multiply 2 by +3! Wrap (x + 3) in parentheses first."
                }
              ]
            },
            latex: "2(x + 3) = 20 \\implies 2x + 6 = 20",
            annotation: "Cross-multiply with parentheses and distribute 2 to both terms."
          },
          {
            latex: "2x = 14 \\implies x = 7",
            annotation: "Subtract 6 and divide by 2. Check: (7 + 3)/4 = 10/4 = 5/2 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Dropping parentheses when cross-multiplying a binomial",
        wrongLatex: "\\frac{x + 3}{4} = \\frac{5}{2} \\implies 2x + 3 = 20",
        rightLatex: "\\frac{x + 3}{4} = \\frac{5}{2} \\implies 2(x + 3) = 20 \\implies 2x + 6 = 20",
        whyWrong: "The fraction bar groups $x + 3$ as one single numerator—multiplying by $2$ must hit BOTH $x$ and $+3$.",
        numericProof: "Wrong gives $x = 8.5 \\implies \\frac{11.5}{4} = 2.875 \\neq 2.5$; Right gives $x = 7 \\implies \\frac{10}{4} = 2.5 = \\frac{5}{2}\\;\\checkmark$."
      },
      {
        title: "Cross-multiplying when there is a + sign instead of =",
        wrongLatex: "\\frac{2}{3} + \\frac{1}{4} \\implies 2(4) = 3(1)",
        rightLatex: "\\text{Cross-multiplying ONLY works across an EQUALS SIGN } (=)",
        whyWrong: "Cross-multiplying is a shortcut for clearing denominators across `=`—for adding fractions, use LCD instead!",
        numericProof: "$\\frac{2}{3} + \\frac{1}{4} = \\frac{8}{12} + \\frac{3}{12} = \\frac{11}{12}$, which is a single number, not an equation."
      }
    ],

    errorDebugger: {
      id: "u6s2-err1",
      promptLatex: "\\frac{x + 2}{5} = \\frac{3}{4}",
      lines: [
        { latex: "\\frac{x + 2}{5} = \\frac{3}{4}", isError: false },
        { latex: "4x + 2 = 15", isError: true },
        { latex: "4x = 13", isError: false },
        { latex: "x = \\frac{13}{4}", isError: false }
      ],
      diagnoses: [
        { label: "Forgot parentheses around (x + 2) when cross-multiplying, leaving +2 unmultiplied by 4", correct: true },
        { label: "Multiplied 5 · 3 incorrectly", correct: false },
        { label: "Subtracted 2 from 15 incorrectly", correct: false }
      ],
      testValue: { varName: "x", value: "13/4", originalResult: "21/20 ≠ 3/4", brokenResult: "(13/4 + 2)/5 = 21/20", note: "At x = 13/4: Left = 21/20 = 1.05, NOT 3/4 = 0.75! With 4(x + 2) = 15 → 4x + 8 = 15 → x = 7/4, Left = (15/4)/5 = 3/4 ✓." },
      fixedLatex: "4(x + 2) = 15 \\implies 4x + 8 = 15 \\implies x = \\frac{7}{4}"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Algebraic Proportions",
      bullets: [
        "Wrap every multi-term numerator or denominator in parentheses `()` BEFORE cross-multiplying.",
        "Distribute cleanly into EVERY inside term: $\\frac{x + 3}{4} = \\frac{5}{2} \\implies 2(x + 3) = 20$.",
        "Check by plugging your $x$ back in and verifying both fractions reduce to the same ratio."
      ],
      exampleLatex: "\\frac{x + 3}{4} = \\frac{5}{2} \\implies 2(x + 3) = 20 \\implies 2x + 6 = 20 \\implies x = 7"
    }
  };

  LessonsData["U6.S3"] = {
    id: "U6.S3",
    unit: 6,
    title: "Unit Conversions (Dimensional Analysis)",
    estimatedMinutes: 13,
    prereqs: ["U2.S3", "U6.S1"],

    whyItMatters:
      "Should you multiply by $12$ or divide by $12$ when converting feet to inches—or miles per hour to feet per second? Guessing \"multiply or divide\" falls apart on two-step conversions. Writing conversion facts as fractions and letting matching units cancel diagonally takes 100% of the guesswork out forever.",

    intuition:
      "Because $12\\text{ in} = 1\\text{ ft}$, the fraction $\\frac{12\\text{ in}}{1\\text{ ft}}$ equals $1$—and so does its flipped twin $\\frac{1\\text{ ft}}{12\\text{ in}}$! Multiplying by $1$ never changes a physical measurement; it only changes the unit label. Which version do you pick? Just like pre-canceling numbers in Unit 2, units cancel ONLY when one sits on TOP and the matching unit sits on BOTTOM! To convert $5\\text{ ft}$ into inches, start with $\\frac{5\\text{ ft}}{1}$ (`ft` is on top), so put `1 ft` on the BOTTOM: $\\frac{5\\;\\cancel{\\text{ft}}}{1} \\cdot \\frac{12\\text{ in}}{1\\;\\cancel{\\text{ft}}} = 60\\text{ in}$. If you accidentally put `ft` on top too, you would get $\\text{ft}^2/\\text{in}$—an instant visual alarm that the card is upside down!",

    keyRule: {
      label: "Diagonal Unit Cancellation",
      latex: "\\frac{5\\;\\cancel{\\text{ft}}}{1} \\times \\frac{12\\text{ in}}{1\\;\\cancel{\\text{ft}}} = 60\\text{ in}",
      summary: "Place every conversion fraction so the unwanted unit sits diagonally OPPOSITE (top vs. bottom) to cancel out, leaving only the target unit."
    },

    steps: [
      {
        title: "Write the starting measurement as a fraction with unit labels",
        body: "Write $5\\text{ ft}$ as $\\frac{5\\text{ ft}}{1}$, or a speed like $60\\text{ mi/hr}$ as $\\frac{60\\text{ mi}}{1\\text{ hr}}$."
      },
      {
        title: "Choose conversion fractions that put unwanted units diagonally opposite",
        body: "If `mi` is on TOP, multiply by $\\frac{5280\\text{ ft}}{1\\text{ mi}}$ so `mi` sits on the BOTTOM and cancels. If `hr` is on BOTTOM, put `1 hr` on TOP ($\\frac{1\\text{ hr}}{3600\\text{ sec}}$)."
      },
      {
        title: "Cancel matching units AND pre-cancel numbers before multiplying",
        body: "Strike out diagonal matching units, verify ONLY your desired unit survives, and shrink shared numeric factors (like $60$ and $3600$) before multiplying."
      },
      {
        title: "Sanity-check the size of your answer",
        body: "Smaller units need MORE of them ($5\\text{ ft} = 60\\text{ in}$, bigger number); larger units need FEWER of them ($36\\text{ in} = 3\\text{ ft}$, smaller number)."
      }
    ],

    microLabId: "U6.M2",
    contrastCard: null,

    examples: [
      {
        id: "u6s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Two-Step Rate Conversion)",
        promptText: "Convert $60\\text{ mi/hr}$ to $\\text{ft/sec}$ (using $1\\text{ mi} = 5280\\text{ ft}$ and $1\\text{ hr} = 3600\\text{ sec}$):",
        promptLatex: "\\frac{60\\text{ mi}}{1\\text{ hr}} \\longrightarrow \\text{ft/sec}",
        steps: [
          { latex: "\\frac{60\\;\\cancel{\\text{mi}}}{1\\;\\cancel{\\text{hr}}} \\cdot \\frac{5280\\text{ ft}}{1\\;\\cancel{\\text{mi}}} \\cdot \\frac{1\\;\\cancel{\\text{hr}}}{3600\\text{ sec}}", note: "Put mi on bottom to cancel top mi; put hr on top to cancel bottom hr." },
          { latex: "\\frac{5280\\text{ ft}}{60\\text{ sec}} = \\frac{528\\text{ ft}}{6\\text{ sec}} = 88\\text{ ft/sec}", note: "Pre-cancel 60 and 3600 (÷ 60 → 1 and 60), drop trailing zeros, and divide 528 ÷ 6 = 88." }
        ]
      },
      {
        id: "u6s3-ex2",
        mode: "predict",
        label: "Example 2 — Catching an Upside-Down Conversion Fraction",
        promptText: "Convert $72\\text{ in}$ to yards ($12\\text{ in} = 1\\text{ ft}$, $3\\text{ ft} = 1\\text{ yd}$):",
        promptLatex: "\\frac{72\\text{ in}}{1} \\longrightarrow \\text{yd}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should you orient the inches-to-feet card so 'in' cancels?",
              options: [
                {
                  label: "1 ft / 12 in (putting 'in' on the bottom so it cancels 'in' on top)",
                  correct: true,
                  feedback: "Right! Diagonal 'in' cancels cleanly: 72 ÷ 12 = 6 ft."
                },
                {
                  label: "12 in / 1 ft (multiplying 72 by 12)",
                  correct: false,
                  feedback: "That puts 'in' on top twice (giving in²/ft) and makes 72 in become 864—way too huge!"
                }
              ]
            },
            latex: "\\frac{72\\;\\cancel{\\text{in}}}{1} \\cdot \\frac{1\\;\\cancel{\\text{ft}}}{12\\;\\cancel{\\text{in}}} \\cdot \\frac{1\\text{ yd}}{3\\;\\cancel{\\text{ft}}}",
            annotation: "Both 'in' and 'ft' cancel diagonally, leaving only 'yd' on top."
          },
          {
            latex: "\\frac{72}{36}\\text{ yd} = 2\\text{ yd}",
            annotation: "Pre-cancel 72 ÷ 12 = 6, then 6 ÷ 3 = 2 yards."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Using an upside-down conversion factor (same-level units)",
        wrongLatex: "\\frac{4\\text{ ft}}{1} \\cdot \\frac{1\\text{ ft}}{12\\text{ in}} = \\frac{1}{3}\\text{ in}",
        rightLatex: "\\frac{4\\;\\cancel{\\text{ft}}}{1} \\cdot \\frac{12\\text{ in}}{1\\;\\cancel{\\text{ft}}} = 48\\text{ in}",
        whyWrong: "Units on the SAME level do NOT cancel—they multiply into $\\text{ft}^2/\\text{in}$!",
        numericProof: "$4$ feet is taller than a yardstick, so it MUST be $48$ inches, definitely not $\\frac{1}{3}$ of an inch!"
      },
      {
        title: "Forgetting that a rate's BOTTOM unit cancels on TOP",
        wrongLatex: "\\frac{30\\text{ ft}}{1\\text{ sec}} \\cdot \\frac{1\\text{ min}}{60\\text{ sec}}",
        rightLatex: "\\frac{30\\text{ ft}}{1\\;\\cancel{\\text{sec}}} \\cdot \\frac{60\\;\\cancel{\\text{sec}}}{1\\text{ min}} = 1800\\text{ ft/min}",
        whyWrong: "Because `sec` starts in the denominator, you must put `60 sec` in the NUMERATOR to cancel it diagonally.",
        numericProof: "In a full minute ($60$ seconds), you travel $60\\times$ farther than in $1$ second: $30 \\times 60 = 1800\\text{ ft/min}$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Unit Conversions",
      bullets: [
        "Write every unit label explicitly as a fraction ($\\frac{60\\text{ mi}}{1\\text{ hr}}$).",
        "Flip each conversion card until unwanted units sit diagonally (one on top, one on bottom).",
        "Cancel units AND pre-cancel numbers before multiplying, then check if the answer size makes sense."
      ],
      exampleLatex: "\\frac{72\\;\\cancel{\\text{in}}}{1} \\cdot \\frac{1\\;\\cancel{\\text{ft}}}{12\\;\\cancel{\\text{in}}} \\cdot \\frac{1\\text{ yd}}{3\\;\\cancel{\\text{ft}}} = 2\\text{ yd}"
    }
  };

  LessonsData["U6.S4"] = {
    id: "U6.S4",
    unit: 6,
    title: "Mental-Math Percent Equation",
    estimatedMinutes: 11,
    prereqs: ["U2.S5", "U4.S1"],

    whyItMatters:
      "Every everyday percent question—leaving a 15% tip, finding what percent you scored on a 25-question quiz, or finding the full total when $30\\%$ equals $18$—fits one single, clean equation: $\\text{Part} = \\text{Rate} \\times \\text{Whole}$. Pairing it with mental 10% and 25% building blocks lets you solve percents in seconds without a calculator.",

    intuition:
      "Forget clunky slogans like \"is over of\"—just translate English directly! The word **\"of\"** means multiply ($\\times$) and **\"is\"** means equals (`=`), giving $\\text{Part} = \\text{Rate} \\times \\text{Whole}$. Want $15\\%$ of $80$ in your head? Never multiply $0.15 \\times 80$ longhand—find $10\\%$ first by sliding the decimal one place left ($8$), take **half** of that for $5\\%$ ($4$), and add them: $8 + 4 = 12$! And when the **Whole** is unknown (\"$18$ is $30\\%$ of what number?\"), plug straight into $18 = 0.30w$ (or $\\frac{3}{10}w = 18$) and multiply by $\\frac{10}{3}$ to get $w = 60$ cleanly.",

    keyRule: {
      label: "The Percent Equation & 10% Building Block",
      latex: "\\text{Part} = \\text{Rate} \\times \\text{Whole} \\qquad | \\qquad 10\\% \\text{ of } n = \\frac{n}{10},\\quad 5\\% = \\frac{1}{2}(10\\%)",
      summary: "Identify which of the three slots (Part, Rate, or Whole) is missing, plug into Part = Rate × Whole, and use 10%/5%/25% mental splits or FDP fractions."
    },

    steps: [
      {
        title: "Match the three slots: Part, Rate (%), and Whole",
        body: "Read \"of\" right before the **Whole**, \"%\" marks the **Rate**, and the remaining amount is the **Part**."
      },
      {
        title: "Use mental 10% + 5% (or FDP fractions) when finding the Part",
        body: "For $15\\%$ of $60$: $10\\% = 6$, $5\\% = 3 \\implies 6 + 3 = 9$. For $75\\%$ of $48$: $\\frac{3}{4}(48) = 3 \\cdot 12 = 36$."
      },
      {
        title: "Divide Part ÷ Whole when finding the Rate (%)",
        body: "For \"What percent of $40$ is $14$?\": $\\frac{14}{40} = \\frac{7}{20} = \\frac{35}{100} = 35\\%$."
      },
      {
        title: "Solve with a clean fraction when finding the Whole",
        body: "For \"$24$ is $60\\%$ of what number?\": $\\frac{3}{5}w = 24 \\implies w = 24 \\cdot \\frac{5}{3} = 8 \\cdot 5 = 40$."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Mental 10% + 5% Split vs. Finding the Missing Whole",
      leftTitle: "Find the Part: 15% of 80",
      rightTitle: "Find the Whole: 18 is 30% of ?",
      steps: [
        { leftLatex: "10\\% \\text{ of } 80 = 8", rightLatex: "18 = 0.30w = \\frac{3}{10}w", note: "Left: slide decimal left once for 10%. Right: translate 'is' → = and 'of' → ×." },
        { leftLatex: "5\\% \\text{ of } 80 = \\frac{1}{2}(8) = 4", rightLatex: "w = 18 \\cdot \\frac{10}{3}", note: "Left: halve 10% to get 5%. Right: multiply by the reciprocal 10/3." },
        { leftLatex: "15\\% \\text{ of } 80 = 8 + 4 = 12", rightLatex: "w = 6 \\cdot 10 = 60", note: "Check Right: 30% of 60 = 3 × 6 = 18 ✓." }
      ]
    },

    examples: [
      {
        id: "u6s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (All 3 Unknown Types)",
        promptText: "Solve without a calculator: $24$ is $60\\%$ of what number?",
        promptLatex: "24 = 60\\% \\cdot w",
        steps: [
          { latex: "24 = \\frac{3}{5}w", note: "Convert 60% into its clean Unit 2 benchmark fraction 3/5." },
          { latex: "w = 24 \\cdot \\frac{5}{3} = 8 \\cdot 5 = 40", note: "Pre-cancel 24 ÷ 3 = 8, then multiply 8 × 5 = 40. Check: 60% of 40 = 24 ✓." }
        ]
      },
      {
        id: "u6s4-ex2",
        mode: "predict",
        label: "Example 2 — Percents Greater Than 100%",
        promptText: "Find $120\\%$ of $45$ mentally:",
        promptLatex: "120\\% \\text{ of } 45",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should 120% of 45 compare to 45?",
              options: [
                {
                  label: "Larger than 45 — it is 100% (45) plus 20% (9) = 54",
                  correct: true,
                  feedback: "Right! 10% of 45 is 4.5, so 20% is 9, and 45 + 9 = 54 (or 6/5 × 45 = 54)."
                },
                {
                  label: "Smaller than 45 — multiply 1.2 × 4.5 = 5.4",
                  correct: false,
                  feedback: "Watch the decimal! Anything over 100% must be LARGER than the starting number 45."
                }
              ]
            },
            latex: "100\\%(45) + 20\\%(45) = 45 + 9 = 54",
            annotation: "Split 120% into 100% + 20% (or use 6/5 · 45 = 6 · 9 = 54)."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Multiplying instead of dividing when the Whole is unknown",
        wrongLatex: "\\text{\"18 is 30\\% of what?\"} \\implies 0.30 \\times 18 = 5.4",
        rightLatex: "18 = 0.30w \\implies w = 18 \\div \\frac{3}{10} = 60",
        whyWrong: "$18$ is only $30\\%$ of the total, so the full $100\\%$ Whole MUST be larger than $18$—not $5.4$!",
        numericProof: "Check $w = 60$: $30\\%$ of $60 = 18\\;\\checkmark$, whereas $30\\%$ of $5.4 = 1.62 \\neq 18$."
      },
      {
        title: "Forgetting to convert a percent to a decimal/fraction (off by 100×)",
        wrongLatex: "15\\% \\text{ of } 80 = 15 \\times 80 = 1200",
        rightLatex: "15\\% \\text{ of } 80 = 0.15 \\times 80 = 12",
        whyWrong: "\"Percent\" literally means *per 100* ($15\\% = \\frac{15}{100} = 0.15$). Always divide by $100$ before multiplying.",
        numericProof: "$15\\%$ is a small slice of $80$ (less than a quarter, $20$), so $12$ makes sense while $1200$ is $100\\times$ too big."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Mental-Math Percent Equation",
      bullets: [
        "Plug into $\\text{Part} = \\text{Rate} \\times \\text{Whole}$ (\"is\" $\\to =$, \"of\" $\\to \\times$).",
        "Mental shortcuts: $10\\%$ slides decimal left 1; $5\\%$ is half of $10\\%$; $25\\% = \\frac{1}{4}$; $75\\% = \\frac{3}{4}$.",
        "When the Whole is unknown, convert the Rate to a clean fraction and multiply by its reciprocal."
      ],
      exampleLatex: "24 = 60\\% \\cdot w \\implies 24 = \\frac{3}{5}w \\implies w = 24 \\cdot \\frac{5}{3} = 40"
    }
  };

  // Gold Standard 3 — U6.S5 (From docs/02d-lesson-instruction-spec.md Section 5)
  LessonsData["U6.S5"] = {
    id: "U6.S5",
    unit: 6,
    title: "Percent Change & Reverse-Percent Problems",
    estimatedMinutes: 14,
    prereqs: ["U6.S4", "U4.S1"],

    whyItMatters:
      "Sales discounts, tax markups, and pay raises all change a starting value by a percentage. Almost everyone gets tripped up when a problem works backward—giving you the sale price and asking for the original price—because adding the discount percent back to the sale price always gives the wrong answer. Using a single percent multiplier makes both forward and reverse problems effortless.",

    intuition:
      "When a jacket is $25\\%$ off, you don't have to find $25\\%$ and subtract in two steps—you are simply paying the remaining $75\\%$ of the original price ($0.75p$). That multiplier ($0.75$) works in both directions! Suppose the sale price is 60 dollars: that means $0.75p = 60$. Notice why adding $25\\%$ of 60 dollars fails: $25\\%$ of the smaller sale price (15 dollars) is LESS than $25\\%$ of the larger original price (20 dollars). Instead, divide by the multiplier ($60 \\div 0.75 = 80$ dollars)—or split 60 dollars into three $25\\%$ chunks of 20 dollars and add the missing fourth chunk.",

    keyRule: {
      label: "The Percent Multiplier Equation",
      latex: "\\text{New Value} = (1 \\pm r) \\cdot \\text{Original}",
      summary: "Use (1 + r) for an increase (tax/markup) and (1 − r) for a decrease (discount). To find the Original, DIVIDE by the multiplier."
    },

    steps: [
      {
        title: "Identify whether you know the Original or the New price",
        body: "Read carefully: words like 'originally' or 'before the discount' mark the Original ($p$). Words like 'sale price' or 'after tax' mark the New value."
      },
      {
        title: "Build the single multiplier from 100%",
        body: "For a $20\\%$ discount, $100\\% - 20\\% = 80\\% = 0.80$ (or $\\frac{4}{5}$). For a $25\\%$ markup, $100\\% + 25\\% = 125\\% = 1.25$ (or $\\frac{5}{4}$)."
      },
      {
        title: "Plug into New = Multiplier × Original",
        body: "If you know Original, multiply. If you know New (reverse percent), divide New by the multiplier—converting the multiplier to a clean fraction makes mental math easy!"
      },
      {
        title: "Run a 5-second forward sanity check",
        body: "Take your answer for Original, apply the percent change forward, and confirm you land back on the exact New price given in the story."
      }
    ],

    microLabId: "U6.M1",
    contrastCard: null,

    examples: [
      {
        id: "u6s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Reverse Discount)",
        promptText: "After a 20% discount, a backpack costs $64. What was the original price?",
        promptLatex: "0.80p = 64",
        steps: [
          { latex: "\\frac{4}{5}p = 64", note: "A 20% discount leaves 80% of the original price, and 80% = 4/5." },
          { latex: "p = 64 \\cdot \\frac{5}{4} = 16 \\cdot 5 = 80", note: "Multiply by the reciprocal 5/4 (shrink 64 ÷ 4 = 16 first). Original price was $80." },
          { latex: "\\text{Check: } 20\\% \\text{ of } 80 = 16; \\quad 80 - 16 = 64\\;\\checkmark", note: "Always verify forward: 20% off $80 lands cleanly on $64." }
        ]
      },
      {
        id: "u6s5-ex2",
        mode: "predict",
        label: "Example 2 — Reverse Markup",
        promptText: "A store marks up a bike by 25% and sells it for $150. What did the store originally pay?",
        promptLatex: "\\text{Find } p \\text{ when } 1.25p = 150",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should we find the original price p?",
              options: [
                {
                  label: "Take 25% off $150 ($150 − $37.50 = $112.50)",
                  correct: false,
                  feedback: "Trap! 25% of $150 is bigger than 25% of the smaller original price. Check: 1.25 × $112.50 = $140.63, not $150."
                },
                {
                  label: "Divide $150 by 1.25 (or multiply by 4/5)",
                  correct: true,
                  feedback: "Right — $150 is 125% (5/4) of the original price, so divide by 5/4 to get back to 100%."
                }
              ]
            },
            latex: "p = 150 \\cdot \\frac{4}{5} = 30 \\cdot 4 = 120",
            annotation: "Shrink 150 ÷ 5 = 30, then 30 × 4 = $120."
          },
          {
            latex: "\\text{Check: } 120 + 25\\%(120) = 120 + 30 = 150\\;\\checkmark",
            annotation: "Forward check confirms $120 marked up by 25% equals $150."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Adding the discount percentage back to the sale price",
        wrongLatex: "\\$60 + 25\\%(\\$60) = \\$60 + \\$15 = \\$75",
        rightLatex: "0.75p = 60 \\implies p = 60 \\div \\frac{3}{4} = \\$80",
        whyWrong: "The $25\\%$ discount was taken off the larger original price, not off the $\\$60$ sale price.",
        numericProof: "Check $\\$75$ with $25\\%$ off: $75 - 18.75 = \\$56.25 \\neq \\$60$ (mismatch!)."
      },
      {
        title: "Adding consecutive percentages instead of multiplying",
        wrongLatex: "20\\% \\text{ off, then } 10\\% \\text{ tax} \\neq 10\\% \\text{ off overall}",
        rightLatex: "1.10(0.80p) = 0.88p \\text{ (12\\% off overall)}",
        whyWrong: "The $10\\%$ tax applies to the discounted $80\\%$ price, not the original $100\\%$ price.",
        numericProof: "On a $\\$100$ item: $20\\%$ off $\\to \\$80$; plus $10\\%$ tax ($\\$8$) $\\to \\$88$, not $\\$90$."
      }
    ],

    errorDebugger: {
      id: "u6s5-err1",
      promptLatex: "\\text{Sale price is } \\$60 \\text{ after } 25\\% \\text{ off. Find original price } p.",
      lines: [
        { latex: "25\\% \\text{ of } 60 = 15", isError: true },
        { latex: "p = 60 + 15 = 75", isError: false }
      ],
      diagnoses: [
        { label: "Took 25% of the sale price ($60) instead of dividing $60 by 0.75", correct: true },
        { label: "Multiplied 0.25 × 60 incorrectly", correct: false },
        { label: "Should have subtracted 15 instead of adding 15", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "$60", brokenResult: "$56.25", note: "25% off $75 gives $56.25, NOT $60. 25% off $80 gives $60." },
      fixedLatex: "0.75p = 60 \\implies p = 60 \\div \\frac{3}{4} = \\$80"
    },

    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Percent Multipliers",
      bullets: [
        "Discount of $r$: multiply by $(1 - r)$. Markup/tax of $r$: multiply by $(1 + r)$.",
        "Working backward (finding Original): DIVIDE the new price by the multiplier.",
        "Convert clean percents to fractions ($0.75 = \\frac{3}{4}$, $0.80 = \\frac{4}{5}$, $1.25 = \\frac{5}{4}$) for easy mental math."
      ],
      exampleLatex: "0.80p = 64 \\implies \\frac{4}{5}p = 64 \\implies p = 80"
    }
  };

  // =========================================================================
  // UNIT 7: EXPONENTS, ROOTS & SCIENTIFIC NOTATION (U7.S1–U7.S5)
  // =========================================================================

  LessonsData["U7.S1"] = {
    id: "U7.S1",
    unit: 7,
    title: "Product, Quotient & Power-of-a-Power Exponent Rules",
    estimatedMinutes: 14,
    prereqs: ["U1.S4"],

    whyItMatters:
      "When students memorize exponent rules as bare slogans (\"add or multiply?\"), the rules collide under pressure and produce classic mistakes like $x^2 \\cdot x^3 = x^6$ or $(3x^4)^2 = 3x^8$. Learning to \"stretch out\" an exponent into repeated multiplication makes every rule obvious—so you can always derive the right answer in 3 seconds.",

    intuition:
      "Stretch it out whenever you hesitate! Look at $x^2 \\cdot x^3$: that is literally $(x \\cdot x) \\cdot (x \\cdot x \\cdot x)$—count them up and you have $5$ copies of $x$, so $x^2 \\cdot x^3 = x^{2+3} = x^5$ (multiplying matching bases ADDS exponents, and the base stays $x$!). Now stretch out $(3x^4)^2$: the outer $2$ makes TWO full copies of everything inside: $(3x^4)(3x^4) = (3 \\cdot 3)(x^4 \\cdot x^4) = 9x^8$. Notice how the front number $3$ gets **squared** ($3^2 = 9$, NOT $3$ and NOT $6$) while the variable exponent multiplies ($4 \\cdot 2 = 8$). And for quotients like $\\frac{x^5}{x^2}$, canceling two $x$s top-and-bottom leaves $x^{5-2} = x^3$.",

    keyRule: {
      label: "The Three Core Exponent Laws",
      latex: "x^a \\cdot x^b = x^{a+b}, \\qquad \\frac{x^a}{x^b} = x^{a-b}, \\qquad (cx^a)^b = c^b x^{ab}",
      summary: "Multiply matching bases → ADD exponents (base unchanged). Divide matching bases → SUBTRACT exponents. Power of a product → raise the FRONT COEFFICIENT to the outer power AND multiply variable exponents."
    },

    steps: [
      {
        title: "Keep matching numeric bases unchanged (2³ · 2⁴ = 2⁷, NOT 4⁷)",
        body: "When multiplying $2^3 \\cdot 2^4$, you are counting seven copies of $2$—do NOT multiply $2 \\times 2$ to get $4^7$!"
      },
      {
        title: "Multiply front coefficients normally, ADD matching variable exponents",
        body: "In $(4x^3)(5x^2)$, multiply the plain numbers ($4 \\cdot 5 = 20$) and add the exponents on $x$ ($3 + 2 = 5$) to get $20x^5$."
      },
      {
        title: "Raise EVERY factor inside parentheses to an outer power",
        body: "In $(-3x^2y^4)^3$, the outer $3$ hits $-3$ ($(-3)^3 = -27$), $x^2$ ($x^6$), AND $y^4$ ($y^{12}$), giving $-27x^6y^{12}$."
      },
      {
        title: "Stretch out any step that feels uncertain",
        body: "Writing $(3x^4)(3x^4)$ takes two seconds and immediately prevents dropping the exponent on $3$ or confusing $a+b$ with $a \\cdot b$."
      }
    ],

    microLabId: "U7.M1",
    contrastCard: null,

    examples: [
      {
        id: "u7s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Power of a Negative Monomial)",
        promptText: "Simplify completely:",
        promptLatex: "(-3x^2y^4)^3",
        steps: [
          { latex: "(-3)^3 \\cdot (x^2)^3 \\cdot (y^4)^3", note: "Apply the outer exponent 3 to ALL THREE factors—especially the front coefficient −3." },
          { latex: "-27x^6y^{12}", note: "Compute (−3)³ = −27 and multiply variable exponents: 2 · 3 = 6 and 4 · 3 = 12." }
        ]
      },
      {
        id: "u7s1-ex2",
        mode: "predict",
        label: "Example 2 — Product Rule vs. Power-of-a-Power",
        promptText: "Simplify:",
        promptLatex: "2^3 \\cdot 2^5",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what does 2³ · 2⁵ equal in exponential form?",
              options: [
                {
                  label: "2⁸ (keep base 2 and ADD exponents 3 + 5)",
                  correct: true,
                  feedback: "Right! Three 2s multiplied by five 2s equals eight 2s in a row: 2⁸."
                },
                {
                  label: "4⁸ or 2¹⁵",
                  correct: false,
                  feedback: "Stretch it out: (2·2·2)(2·2·2·2·2) has 8 copies of 2 (base stays 2, exponents add to 8)!"
                }
              ]
            },
            latex: "2^{3 + 5} = 2^8",
            annotation: "Same base stays 2; multiplying powers adds exponents."
          }
        ]
      },
      {
        id: "u7s1-ex3",
        mode: "predict",
        label: "Example 3 — Quotient Rule with Front Coefficients",
        promptText: "Simplify:",
        promptLatex: "\\frac{12x^7y^3}{4x^2y}",
        steps: [
          {
            decision: {
              question: "Remember the invisible exponent on y in the denominator (y¹). What is the simplified result?",
              options: [
                {
                  label: "3x⁵y² (divide 12 ÷ 4 = 3, subtract 7 − 2 = 5 and 3 − 1 = 2)",
                  correct: true,
                  feedback: "Right! Divide plain numbers normally and subtract matching variable exponents."
                },
                {
                  label: "8x⁵y³",
                  correct: false,
                  feedback: "Divide coefficients (12 ÷ 4 = 3, not 12 − 4), and don't forget y = y¹ so y³/y¹ = y²!"
                }
              ]
            },
            latex: "\\frac{12}{4} \\cdot x^{7-2} \\cdot y^{3-1} = 3x^5y^2",
            annotation: "Divide coefficients and subtract exponents on matching bases."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Skipping the front coefficient in power-of-a-product",
        wrongLatex: "(3x^4)^2 = 3x^8",
        rightLatex: "(3x^4)^2 = 3^2 x^8 = 9x^8",
        whyWrong: "The outer exponent $2$ squares BOTH $3$ and $x^4$—leaving $3$ untouched forgets half the product.",
        numericProof: "Test $x = 1$: $(3 \\cdot 1^4)^2 = 3^2 = 9$, whereas $3(1^8) = 3 \\neq 9$!"
      },
      {
        title: "Multiplying exponents on the product rule",
        wrongLatex: "x^2 \\cdot x^3 = x^6",
        rightLatex: "x^2 \\cdot x^3 = x^5",
        whyWrong: "Multiplying matching bases ADDS exponents ($2 + 3 = 5$); exponents only multiply on a power-of-a-power like $(x^2)^3 = x^6$.",
        numericProof: "Test $x = 2$: $2^2 \\cdot 2^3 = 4 \\cdot 8 = 32 = 2^5$, whereas $2^6 = 64$ (mismatch!)."
      }
    ],

    errorDebugger: {
      id: "u7s1-err1",
      promptLatex: "\\text{Simplify: } (3x^4)^2",
      lines: [
        { latex: "(3x^4)^2", isError: false },
        { latex: "3 \\cdot x^{4 \\cdot 2}", isError: true },
        { latex: "3x^8", isError: false }
      ],
      diagnoses: [
        { label: "Applied the outer exponent 2 to x⁴ but forgot to square the coefficient 3 (3² = 9)", correct: true },
        { label: "Multiplied 4 · 2 instead of adding 4 + 2", correct: false },
        { label: "Dropped the parentheses too late", correct: false }
      ],
      testValue: { varName: "x", value: 1, originalResult: "9", brokenResult: "3", note: "At x = 1: (3 · 1⁴)² = 3² = 9, while 3(1⁸) = 3 (mismatch!)." },
      fixedLatex: "3^2 \\cdot x^{4 \\cdot 2} = 9x^8"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Core Exponent Rules",
      bullets: [
        "Multiply matching bases $\\implies$ **add** exponents ($x^2 \\cdot x^3 = x^5$, base stays unchanged).",
        "Divide matching bases $\\implies$ **subtract** exponents ($\\frac{x^5}{x^2} = x^3$).",
        "Power of a product $\\implies$ raise the **front coefficient** too: $(3x^4)^2 = 9x^8$."
      ],
      exampleLatex: "(-3x^2y^4)^3 = (-3)^3 x^6 y^{12} = -27x^6y^{12}"
    }
  };

  LessonsData["U7.S2"] = {
    id: "U7.S2",
    unit: 7,
    title: "Zero & Negative Exponents",
    estimatedMinutes: 13,
    prereqs: ["U1.S4", "U7.S1"],

    whyItMatters:
      "Zero and negative exponents look bizarre if you only think of exponents as \"repeated multiplication\"—how can you multiply a number $-3$ times? Following a simple divide-down ladder proves in ten seconds why $x^0 = 1$ (NEVER $0$) and why $2^{-3} = \\frac{1}{8}$ (a tiny positive fraction, NEVER a negative number!).",

    intuition:
      "Walk down the powers of $2$, dividing by $2$ at every step: $2^3 = 8 \\xrightarrow{\\div 2} 2^2 = 4 \\xrightarrow{\\div 2} 2^1 = 2$. Keep dividing by $2$! One more step gives $2^0 = 2 \\div 2 = 1$—dividing any nonzero number by itself is ALWAYS $1$, never $0$! Keep going past zero: $2^{-1} = 1 \\div 2 = \\frac{1}{2}$, $2^{-2} = \\frac{1}{4}$, and $2^{-3} = \\frac{1}{8}$. Notice two huge truths: a negative exponent NEVER makes a positive base negative (it flips the base across the fraction bar to its reciprocal!), and in $5x^0$, the lazy exponent $0$ ONLY sees $x$, so $5x^0 = 5(1) = 5$, whereas $(5x)^0 = 1$!",

    keyRule: {
      label: "Zero Exponent & Reciprocal Flip Rules",
      latex: "b^0 = 1 \\; (b \\neq 0), \\qquad b^{-n} = \\frac{1}{b^n}, \\qquad \\frac{1}{b^{-n}} = b^n",
      summary: "Any nonzero base to the 0 power is 1 (watch parentheses: 5x⁰ = 5 vs. (5x)⁰ = 1). A negative exponent moves ONLY its own base across the fraction bar and turns the exponent positive."
    },

    steps: [
      {
        title: "Check what the zero exponent actually touches",
        body: "Just like Unit 1 sign-exponent traps, $0$ only hits what sits directly left of it: $5x^0 = 5 \\cdot 1 = 5$, while $(5x)^0 = 1$."
      },
      {
        title: "Turn negative exponents into reciprocals (never negative numbers!)",
        body: "Move any negative-exponent factor across the fraction bar to make its exponent positive: $2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}$ and $\\frac{1}{y^{-4}} = y^4$."
      },
      {
        title: "Keep negative BASES negative if the exponent is odd",
        body: "In $(-2)^{-3}$, the negative exponent flips the base to the bottom while the negative BASE stays negative: $\\frac{1}{(-2)^3} = -\\frac{1}{8}$."
      },
      {
        title: "Simplify quotients with positive exponents only",
        body: "For $\\frac{x^{-2}y^3}{x^4y^{-1}}$, flip negative-exponent factors across the bar first ($\\frac{y^3 \\cdot y^1}{x^4 \\cdot x^2} = \\frac{y^4}{x^6}$)—or subtract exponents and flip any negative result."
      }
    ],

    microLabId: "U7.M2",
    contrastCard: null,

    examples: [
      {
        id: "u7s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Simplifying Negative-Exponent Quotient)",
        promptText: "Simplify using ONLY positive exponents:",
        promptLatex: "\\frac{x^{-2}y^3}{x^4y^{-1}}",
        steps: [
          { latex: "\\frac{y^3 \\cdot y^1}{x^4 \\cdot x^2}", note: "Move x⁻² down to the denominator (as x²) and move y⁻¹ up to the numerator (as y¹)." },
          { latex: "\\frac{y^4}{x^6}", note: "Add matching exponents on top (3 + 1 = 4) and on bottom (4 + 2 = 6)." }
        ]
      },
      {
        id: "u7s2-ex2",
        mode: "predict",
        label: "Example 2 — 5x⁰ vs. (5x)⁰",
        promptText: "Evaluate both expressions (assuming $x \\neq 0$):",
        promptLatex: "5x^0 \\quad \\text{and} \\quad (5x)^0",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what do 5x⁰ and (5x)⁰ equal?",
              options: [
                {
                  label: "5x⁰ = 5, while (5x)⁰ = 1",
                  correct: true,
                  feedback: "Right! Without parentheses, the 0 exponent only touches x (so 5 · 1 = 5); with parentheses, the entire (5x) becomes 1."
                },
                {
                  label: "Both equal 1 (or both equal 0)",
                  correct: false,
                  feedback: "Look directly left of the exponent 0: in 5x⁰, 5 is NOT inside parentheses, so 5 stays 5!"
                }
              ]
            },
            latex: "5x^0 = 5(1) = 5, \\qquad (5x)^0 = 1",
            annotation: "Check parentheses carefully before replacing a zero power with 1."
          }
        ]
      },
      {
        id: "u7s2-ex3",
        mode: "predict",
        label: "Example 3 — Negative Exponent on a Positive Base",
        promptText: "Evaluate as an exact reduced fraction:",
        promptLatex: "3^{-2}",
        steps: [
          {
            decision: {
              question: "What does 3⁻² equal?",
              options: [
                {
                  label: "+1/9 (flip to reciprocal 1 / 3²)",
                  correct: true,
                  feedback: "Right! A negative exponent creates a positive reciprocal fraction: 1/3² = 1/9."
                },
                {
                  label: "−9 or −6",
                  correct: false,
                  feedback: "A negative exponent NEVER makes a positive base negative! Follow the divide-down ladder: 9 → 3 → 1 → 1/3 → 1/9."
                }
              ]
            },
            latex: "3^{-2} = \\frac{1}{3^2} = \\frac{1}{9}",
            annotation: "Flip 3⁻² to the denominator as 3² = 9."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Turning a negative exponent into a negative number",
        wrongLatex: "2^{-3} = -6 \\quad \\text{or} \\quad 2^{-3} = -8",
        rightLatex: "2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}",
        whyWrong: "A negative exponent means **reciprocal** (dividing by $2$ three times), NEVER multiplying by $-1$.",
        numericProof: "Divide-down ladder: $2^1 = 2 \\to 2^0 = 1 \\to 2^{-1} = \\frac{1}{2} \\to 2^{-2} = \\frac{1}{4} \\to 2^{-3} = \\frac{1}{8}$ (stays positive!)."
      },
      {
        title: "Writing 5x⁰ = 1 or x⁰ = 0",
        wrongLatex: "5x^0 = 1 \\quad \\text{or} \\quad 5x^0 = 0",
        rightLatex: "5x^0 = 5 \\cdot 1 = 5",
        whyWrong: "First, $x^0 = 1$ (never $0$). Second, without parentheses, the $0$ only touches $x$, leaving $5$ untouched.",
        numericProof: "Test $x = 2$: $5 \\cdot 2^2 = 20 \\xrightarrow{\\div 2} 5 \\cdot 2^1 = 10 \\xrightarrow{\\div 2} 5 \\cdot 2^0 = 5\\;\\checkmark$."
      }
    ],

    errorDebugger: {
      id: "u7s2-err1",
      promptLatex: "\\text{Evaluate: } 2^{-3}",
      lines: [
        { latex: "2^{-3}", isError: false },
        { latex: "-2 \\cdot 3", isError: true },
        { latex: "-6", isError: false }
      ],
      diagnoses: [
        { label: "Treated the negative exponent as multiplication by −3 instead of the reciprocal 1/2³", correct: true },
        { label: "Multiplied −2 · 3 incorrectly", correct: false },
        { label: "Forgot to keep the base 2 positive", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "1/8", brokenResult: "-6", note: "Stepping down by ÷2: 2¹ = 2, 2⁰ = 1, 2⁻¹ = 1/2, 2⁻² = 1/4, 2⁻³ = 1/8 (positive fraction, not -6!)." },
      fixedLatex: "2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Zero & Negative Exponents",
      bullets: [
        "$b^0 = 1$ for any nonzero $b$; watch $5x^0 = 5$ vs. $(5x)^0 = 1$.",
        "$b^{-n} = \\frac{1}{b^n}$ — negative exponents make reciprocals, NEVER negative numbers.",
        "Move any negative-exponent factor across the fraction bar to turn its exponent positive."
      ],
      exampleLatex: "2^{-3} = \\frac{1}{8}, \\qquad \\frac{x^{-2}y^3}{x^4y^{-1}} = \\frac{y^4}{x^6}"
    }
  };

  LessonsData["U7.S3"] = {
    id: "U7.S3",
    unit: 7,
    title: "Perfect Squares, Cubes & Bounding Square Roots",
    estimatedMinutes: 11,
    prereqs: ["U0.S1", "U1.S4"],

    whyItMatters:
      "Recognizing perfect squares up to $15^2 = 225$ and perfect cubes up to $6^3 = 216$ on sight powers BOTH radical simplification (next lesson) and the Pythagorean Theorem in Unit 9. And when a square root is not a whole number (like $\\sqrt{54}$), trapping it between two consecutive integers lets you estimate its size instantly without a calculator.",

    intuition:
      "A square root $\\sqrt{n}$ simply asks: *\"What non-negative number multiplied by itself equals $n$?\"* So $\\sqrt{49} = 7$ because $7^2 = 49$ (NEVER divide $49$ by $2$!). What about $\\sqrt{54}$, where $54$ is NOT a perfect square? Trap $54$ between its two nearest perfect-square neighbors: $49 < 54 < 64$. Taking the square root of all three gives $7 < \\sqrt{54} < 8$—and because $54$ is much closer to $49$ than to $64$, $\\sqrt{54}$ is roughly $7.3$. Also watch one huge rule that bridges straight to Unit 9: square roots split across **multiplication** ($\\sqrt{9 \\cdot 16} = 3 \\cdot 4 = 12$), NEVER across **addition** ($\\sqrt{9 + 16} = \\sqrt{25} = 5$, NOT $3 + 4 = 7$)!",

    keyRule: {
      label: "Consecutive-Integer Bounding & No-Addition-Split Rule",
      latex: "k^2 < n < (k+1)^2 \\implies k < \\sqrt{n} < k + 1 \\qquad | \\qquad \\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}",
      summary: "Know squares 1²–15² and cubes 1³–6³ cold. Trap non-squares between neighboring perfect squares—and always add INSIDE a root before taking the square root."
    },

    steps: [
      {
        title: "Lock in the high-value squares (11²–15²) and cubes (1³–6³)",
        body: "Squares: $11^2=121, 12^2=144, 13^2=169, 14^2=196, 15^2=225$. Cubes: $2^3=8, 3^3=27, 4^3=64, 5^3=125, 6^3=216$."
      },
      {
        title: "Trap non-perfect squares between consecutive perfect squares",
        body: "For $\\sqrt{130}$, find the neighboring squares: $121 < 130 < 144 \\implies 11 < \\sqrt{130} < 12$."
      },
      {
        title: "Watch cube roots of negative numbers",
        body: "Unlike square roots, cube roots CAN be negative because three negatives multiply to a negative: $\\sqrt[3]{-27} = -3$ since $(-3)^3 = -27$."
      },
      {
        title: "Always combine addition INSIDE a square root first",
        body: "A radical bar acts like a grouping symbol: evaluate $\\sqrt{9 + 16} = \\sqrt{25} = 5$ before taking the root."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Perfect-Square Bounding & √(9 + 16) vs. √(9 · 16)",
      leftTitle: "Root Splits Over × (Legal!)",
      rightTitle: "Root NEVER Splits Over + (Illegal!)",
      steps: [
        { leftLatex: "\\sqrt{9 \\cdot 16} = \\sqrt{144} = 12", rightLatex: "\\sqrt{9 + 16} = \\sqrt{25} = 5", note: "Compute inside the radical first to find the true exact value." },
        { leftLatex: "\\sqrt{9} \\cdot \\sqrt{16} = 3 \\cdot 4 = 12 \\;\\checkmark", rightLatex: "\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7 \\neq 5 \\;(\\text{FAIL!})", note: "Splitting over × matches (12 = 12); splitting over + breaks (7 ≠ 5)!" },
        { leftLatex: "\\text{Bounding } \\sqrt{54}: \\; 49 < 54 < 64", rightLatex: "\\implies 7 < \\sqrt{54} < 8", note: "Use neighboring perfect squares to trap any non-square root cleanly." }
      ]
    },

    examples: [
      {
        id: "u7s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Bounding a Square Root)",
        promptText: "Between which two consecutive integers does $\\sqrt{110}$ lie?",
        promptLatex: "\\sqrt{110}",
        steps: [
          { latex: "10^2 = 100 \\quad \\text{and} \\quad 11^2 = 121", note: "Locate the two neighboring perfect squares directly below and above 110." },
          { latex: "100 < 110 < 121 \\implies 10 < \\sqrt{110} < 11", note: "Take the square root of all three parts: √110 sits between 10 and 11 (about 10.5)." }
        ]
      },
      {
        id: "u7s3-ex2",
        mode: "predict",
        label: "Example 2 — Radical Over Addition Trap",
        promptText: "Evaluate:",
        promptLatex: "\\sqrt{36 + 64}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what does √(36 + 64) equal?",
              options: [
                {
                  label: "10 (add inside first: 36 + 64 = 100, then √100 = 10)",
                  correct: true,
                  feedback: "Right! Never split a square root across a + sign—simplify inside first!"
                },
                {
                  label: "14 (since √36 = 6 and √64 = 8, and 6 + 8 = 14)",
                  correct: false,
                  feedback: "Trap! Check by squaring: 14² = 196 ≠ 100, whereas 10² = 100 ✓!"
                }
              ]
            },
            latex: "\\sqrt{100} = 10",
            annotation: "Combine 36 + 64 = 100 inside the radical first, then take √100 = 10."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Splitting a square root across + or −",
        wrongLatex: "\\sqrt{9 + 16} = \\sqrt{9} + \\sqrt{16} = 3 + 4 = 7",
        rightLatex: "\\sqrt{9 + 16} = \\sqrt{25} = 5",
        whyWrong: "Square roots NEVER distribute over addition or subtraction—always simplify the sum inside first.",
        numericProof: "Square both sides to check: $7^2 = 49 \\neq 25$, while $5^2 = 25\\;\\checkmark$!"
      },
      {
        title: "Dividing by 2 instead of taking a square root",
        wrongLatex: "\\sqrt{64} = 32 \\quad \\text{or} \\quad \\sqrt{50} = 25",
        rightLatex: "\\sqrt{64} = 8 \\quad (\\text{since } 8 \\times 8 = 64)",
        whyWrong: "A square root asks what number times ITSELF gives $64$—NOT half of $64$!",
        numericProof: "Check by squaring: $32 \\times 32 = 1024 \\neq 64$, while $8 \\times 8 = 64\\;\\checkmark$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Squares, Cubes & Bounding Roots",
      bullets: [
        "Key squares: $11^2=121, 12^2=144, 13^2=169, 14^2=196, 15^2=225$. Key cubes: $3^3=27, 4^3=64, 5^3=125, 6^3=216$.",
        "Bound $\\sqrt{n}$ between consecutive integers using neighboring squares ($49 < 54 < 64 \\implies 7 < \\sqrt{54} < 8$).",
        "NEVER split a root across $+$: $\\sqrt{9 + 16} = \\sqrt{25} = 5$, not $7$."
      ],
      exampleLatex: "100 < 110 < 121 \\implies 10 < \\sqrt{110} < 11"
    }
  };

  LessonsData["U7.S4"] = {
    id: "U7.S4",
    unit: 7,
    title: "Simplifying Square Roots (Exact Radicals)",
    estimatedMinutes: 13,
    prereqs: ["U0.S3", "U7.S3"],

    whyItMatters:
      "In Algebra I and Unit 9's Pythagorean Theorem, ugly rounded decimals like $8.48528...$ lose exactness. Writing $\\sqrt{72}$ cleanly as $6\\sqrt{2}$ keeps the answer 100% exact without a calculator—as long as you pull out the **LARGEST** perfect square factor so nothing square-divisible stays trapped inside.",

    intuition:
      "Because square roots DO split cleanly over multiplication ($\\sqrt{a \\cdot b} = \\sqrt{a}\\cdot\\sqrt{b}$), your job is to split the number inside into **(Biggest Perfect Square) × (Square-Free Leftover)**. Look at $\\sqrt{72}$: many students spot $4$ first and write $\\sqrt{72} = \\sqrt{4 \\cdot 18} = 2\\sqrt{18}$—and stop too early! Look closely at $18$: it STILL hides the perfect square $9$ inside it ($18 = 9 \\cdot 2$)! Testing perfect squares from the TOP down ($64, 49, 36, 25, 16, 9, 4$) catches $36$ immediately: $\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}$. And if a coefficient already sits out front, like $3\\sqrt{20}$, multiply the pulled-out root into it: $3\\sqrt{4 \\cdot 5} = 3 \\cdot 2\\sqrt{5} = 6\\sqrt{5}$.",

    keyRule: {
      label: "Extract the Largest Perfect Square Factor",
      latex: "\\sqrt{k^2 \\cdot m} = k\\sqrt{m} \\qquad (\\text{where } m \\text{ has NO perfect square factor } > 1)",
      summary: "Test perfect squares from largest to smallest (64, 49, 36, 25, 16, 9, 4), split into √(square) · √(leftover), and multiply any extracted integer into an existing front coefficient."
    },

    steps: [
      {
        title: "Scan perfect squares from BIGGEST down to 4",
        body: "Test $100, 81, 64, 49, 36, 25, 16, 9, 4$ to find the LARGEST perfect square that divides evenly into the radicand."
      },
      {
        title: "Split the radical across multiplication",
        body: "Rewrite $\\sqrt{72} = \\sqrt{36 \\cdot 2} = \\sqrt{36} \\cdot \\sqrt{2}$."
      },
      {
        title: "Take the square root of the square factor ONLY",
        body: "$\\sqrt{36}$ becomes $6$ outside the root, while $\\sqrt{2}$ stays inside: $6\\sqrt{2}$. If a front number was already there (like $3\\sqrt{20} = 3 \\cdot 2\\sqrt{5}$), multiply them ($6\\sqrt{5}$)."
      },
      {
        title: "Inspect the leftover inside for hidden squares",
        body: "Verify $4, 9, 16, 25$ do NOT divide the remaining number inside. If one does (like $18$ in $2\\sqrt{18}$), split once more and multiply the outside numbers!"
      }
    ],

    microLabId: "U7.M3",
    contrastCard: null,

    examples: [
      {
        id: "u7s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Double-Square Trap √72)",
        promptText: "Simplify completely to an exact radical:",
        promptLatex: "\\sqrt{72}",
        steps: [
          { latex: "\\sqrt{36 \\cdot 2}", note: "Scan squares downward (64? no. 49? no. 36? Yes, 72 = 36 · 2!)." },
          { latex: "\\sqrt{36} \\cdot \\sqrt{2} = 6\\sqrt{2}", note: "Pull √36 = 6 outside. Leftover 2 has no square factors > 1, so we are done!" }
        ]
      },
      {
        id: "u7s4-ex2",
        mode: "predict",
        label: "Example 2 — Don't Stop Too Early on √48!",
        promptText: "Simplify completely:",
        promptLatex: "\\sqrt{48}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which split finishes √48 completely in ONE step?",
              options: [
                {
                  label: "√(16 · 3) = 4√3 (16 is the LARGEST perfect square dividing 48)",
                  correct: true,
                  feedback: "Right! 16 is bigger than 4, leaving 3 square-free inside: 4√3."
                },
                {
                  label: "√(4 · 12) = 2√12 (and stop there)",
                  correct: false,
                  feedback: "12 STILL hides a perfect square (12 = 4 · 3)! You would have to pull out another 2 to reach 4√3."
                }
              ]
            },
            latex: "\\sqrt{16 \\cdot 3} = 4\\sqrt{3}",
            annotation: "Pull √16 = 4 outside; 3 is prime and cannot split further."
          }
        ]
      },
      {
        id: "u7s4-ex3",
        mode: "predict",
        label: "Example 3 — Front Coefficient Already Outside",
        promptText: "Simplify completely:",
        promptLatex: "3\\sqrt{20}",
        steps: [
          {
            decision: {
              question: "When you pull √4 = 2 out of 3√20, how do 3 and 2 combine?",
              options: [
                {
                  label: "Multiply them: 3 · 2√5 = 6√5",
                  correct: true,
                  feedback: "Right! 3√20 means 3 TIMES √20, so 3 · 2√5 = 6√5."
                },
                {
                  label: "Add them: (3 + 2)√5 = 5√5",
                  correct: false,
                  feedback: "A number sitting next to a radical is MULTIPLIED, not added! 3 · 2 = 6."
                }
              ]
            },
            latex: "3\\sqrt{4 \\cdot 5} = 3 \\cdot 2\\sqrt{5} = 6\\sqrt{5}",
            annotation: "Multiply the extracted 2 by the front 3 to finish with 6√5."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Stopping before extracting the LARGEST perfect square",
        wrongLatex: "\\sqrt{72} = \\sqrt{4 \\cdot 18} = 2\\sqrt{18}",
        rightLatex: "\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}",
        whyWrong: "$18$ is NOT square-free ($18 = 9 \\cdot 2$), so $2\\sqrt{18}$ is only half-simplified!",
        numericProof: "Finish splitting $2\\sqrt{18} = 2\\sqrt{9 \\cdot 2} = 2 \\cdot 3\\sqrt{2} = 6\\sqrt{2}\\;\\checkmark$."
      },
      {
        title: "Forgetting to take the square root of the pulled-out factor",
        wrongLatex: "\\sqrt{75} = \\sqrt{25 \\cdot 3} = 25\\sqrt{3}",
        rightLatex: "\\sqrt{75} = \\sqrt{25 \\cdot 3} = 5\\sqrt{3}",
        whyWrong: "$25$ only leaves the radical AFTER you take its square root ($\\sqrt{25} = 5$)!",
        numericProof: "$\\sqrt{75}$ is between $8$ and $9$ (since $64 < 75 < 81$), so $25\\sqrt{3} \\approx 43$ is way too big!"
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Simplifying Square Roots",
      bullets: [
        "Find the **LARGEST** perfect square factor ($64, 49, 36, 25, 16, 9, 4$) dividing the radicand.",
        "Take the square root of that square factor outside; keep the square-free leftover inside.",
        "Multiply any extracted number into an existing front coefficient ($3\\sqrt{20} = 3 \\cdot 2\\sqrt{5} = 6\\sqrt{5}$)."
      ],
      exampleLatex: "\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}"
    }
  };

  LessonsData["U7.S5"] = {
    id: "U7.S5",
    unit: 7,
    title: "Scientific Notation & Renormalizing",
    estimatedMinutes: 13,
    prereqs: ["U2.S5", "U7.S1", "U7.S2"],

    whyItMatters:
      "Science deals with numbers too huge or too tiny to count zeros by hand—like Earth's mass ($6 \\times 10^{24}\\text{ kg}$) or a cell's width ($2.5 \\times 10^{-5}\\text{ m}$). Multiplying and dividing in scientific notation uses your exact Unit 7 exponent laws—with one final check to keep the front number cleanly between $1$ and $10$.",

    intuition:
      "Normalized scientific notation always writes a number as $a \\times 10^k$ where $1 \\le |a| < 10$ (just ONE nonzero digit before the decimal point!). To multiply $(4 \\times 10^5)(5 \\times 10^3)$, group the plain numbers and the powers of $10$ separately: $(4 \\cdot 5) \\times (10^5 \\cdot 10^3) = 20 \\times 10^8$. Wait—$20$ is too big ($\\ge 10$)! Use the **seesaw balance rule**: to turn $20$ into $2.0$, you made the front number $10\\times$ **SMALLER**, so to keep the exact same value, make the power of $10$ $10\\times$ **BIGGER** ($+1$ on the exponent): $20 \\times 10^8 = 2 \\times 10^9$! Conversely, in $0.25 \\times 10^{-3}$, making $0.25 \\to 2.5$ is $10\\times$ **BIGGER**, so make the exponent $10\\times$ **SMALLER** ($-1$): $2.5 \\times 10^{-4}$!",

    keyRule: {
      label: "Scientific Notation Seesaw (Renormalization Balance)",
      latex: "1 \\le |a| < 10 \\qquad | \\qquad (\\text{Front } \\div 10) \\implies (\\text{Exp } + 1) \\quad | \\quad (\\text{Front } \\times 10) \\implies (\\text{Exp } - 1)",
      summary: "Multiply/divide front mantissas and add/subtract powers of 10 separately. If the front number falls outside [1, 10), balance it with the opposite shift on the exponent!"
    },

    steps: [
      {
        title: "Group mantissas together and powers of 10 together",
        body: "For products, multiply mantissas and ADD exponents of $10$. For quotients, divide mantissas and SUBTRACT exponents of $10$ (watching double negatives like $10^4 \\div 10^{-2} = 10^{4 - (-2)} = 10^6$!)."
      },
      {
        title: "Check whether the front number sits in [1, 10)",
        body: "If $1 \\le |a| < 10$ already (like $3.5 \\times 10^7$), you are finished!"
      },
      {
        title: "Apply the seesaw balance rule if too big (≥ 10)",
        body: "Shrink the mantissa by $10\\times$ (slide decimal left 1) and GROW the exponent by $+1$: $24 \\times 10^5 = 2.4 \\times 10^6$."
      },
      {
        title: "Apply the seesaw balance rule if too small (< 1)",
        body: "Grow the mantissa by $10\\times$ (slide decimal right 1) and SHRINK the exponent by $-1$: $0.25 \\times 10^{-3} = 2.5 \\times 10^{-4}$ (careful: $-3 - 1 = -4$, NOT $-2$!)."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Renormalizing Too Big (20 × 10⁸) vs. Too Small (0.25 × 10⁻³)",
      leftTitle: "Too Big: 20 × 10⁸",
      rightTitle: "Too Small: 0.25 × 10⁻³",
      steps: [
        { leftLatex: "20 \\ge 10 \\;(\\text{must shrink } \\div 10)", rightLatex: "0.25 < 1 \\;(\\text{must grow } \\times 10)", note: "Normalized scientific notation requires 1 ≤ mantissa < 10." },
        { leftLatex: "20 = 2.0 \\times 10^1", rightLatex: "0.25 = 2.5 \\times 10^{-1}", note: "Rewrite just the front number in scientific notation." },
        { leftLatex: "(2.0 \\times 10^1) \\times 10^8 = 2 \\times 10^9", rightLatex: "(2.5 \\times 10^{-1}) \\times 10^{-3} = 2.5 \\times 10^{-4}", note: "Seesaw check: Front smaller → Exp bigger (+1); Front bigger → Exp smaller (−1)!" }
      ]
    },

    examples: [
      {
        id: "u7s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Product with Renormalization)",
        promptText: "Multiply and write in normalized scientific notation:",
        promptLatex: "(4 \\times 10^5)(5 \\times 10^3)",
        steps: [
          { latex: "(4 \\cdot 5) \\times (10^5 \\cdot 10^3) = 20 \\times 10^8", note: "Multiply front numbers (20) and add exponents of 10 (5 + 3 = 8)." },
          { latex: "2 \\times 10^9", note: "Renormalize: 20 shrunk 10× to 2, so 10⁸ grows 10× to 10⁹!" }
        ]
      },
      {
        id: "u7s5-ex2",
        mode: "predict",
        label: "Example 2 — Quotient Renormalization with Negative Exponent",
        promptText: "Divide and write in normalized scientific notation:",
        promptLatex: "\\frac{1.5 \\times 10^{-2}}{6 \\times 10^{1}}",
        steps: [
          {
            decision: {
              question: "After getting 0.25 × 10⁻³, how do you renormalize 0.25 × 10⁻³?",
              options: [
                {
                  label: "2.5 × 10⁻⁴ (front got 10× bigger, so subtract 1 from −3 → −4)",
                  correct: true,
                  feedback: "Right! 0.25 = 2.5 × 10⁻¹, and 10⁻¹ · 10⁻³ = 10⁻⁴."
                },
                {
                  label: "2.5 × 10⁻² (adding 1 to −3)",
                  correct: false,
                  feedback: "Seesaw broke! You made BOTH the front bigger (0.25 → 2.5) AND the exponent bigger (−3 → −2), making the answer 100× too large!"
                }
              ]
            },
            latex: "0.25 \\times 10^{-2 - 1} = 0.25 \\times 10^{-3}",
            annotation: "Divide 1.5 ÷ 6 = 0.25 and subtract exponents −2 − 1 = −3."
          },
          {
            latex: "2.5 \\times 10^{-4}",
            annotation: "Front ×10 (0.25 → 2.5) balances with Exp −1 (−3 → −4)."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Shifting the exponent in the WRONG direction when renormalizing",
        wrongLatex: "24 \\times 10^5 = 2.4 \\times 10^4",
        rightLatex: "24 \\times 10^5 = 2.4 \\times 10^6",
        whyWrong: "Making $24 \\to 2.4$ divided the front by $10$—subtracting $1$ from the exponent divides by $10$ AGAIN ($100\\times$ too small)!",
        numericProof: "Check with plain numbers: $24 \\times 10^2 = 2400 = 2.4 \\times 10^3$ (exponent went UP by $+1$, not down!)."
      },
      {
        title: "Forgetting the double negative when dividing by a negative power of 10",
        wrongLatex: "\\frac{6 \\times 10^5}{3 \\times 10^{-2}} = 2 \\times 10^{5 - 2} = 2 \\times 10^3",
        rightLatex: "\\frac{6 \\times 10^5}{3 \\times 10^{-2}} = 2 \\times 10^{5 - (-2)} = 2 \\times 10^7",
        whyWrong: "Subtracting a negative exponent adds: $5 - (-2) = 5 + 2 = 7$.",
        numericProof: "Dividing by a tiny number ($0.01 = 10^{-2}$) makes a quantity $100\\times$ LARGER ($10^5 \\to 10^7$), not smaller!"
      }
    ],

    errorDebugger: {
      id: "u7s5-err1",
      promptLatex: "(6 \\times 10^2)(4 \\times 10^3)",
      lines: [
        { latex: "(6 \\cdot 4) \\times (10^2 \\cdot 10^3)", isError: false },
        { latex: "24 \\times 10^5", isError: false },
        { latex: "2.4 \\times 10^4", isError: true }
      ],
      diagnoses: [
        { label: "Shifted the exponent DOWN ($5 \\to 4$) instead of UP ($5 \\to 6$) when shrinking $24 \\to 2.4$", correct: true },
        { label: "Added exponents $2 + 3 = 5$ instead of multiplying $2 \\cdot 3 = 6$", correct: false },
        { label: "Multiplied $6 \\cdot 4 = 24$ incorrectly", correct: false }
      ],
      testValue: {
        varName: null,
        value: null,
        originalResult: "2,400,000",
        brokenResult: "24,000",
        note: "Standard form check: $24 \\times 10^5 = 2{,}400{,}000$, while $2.4 \\times 10^4 = 24{,}000$ ($100\\times$ too small!). Correct: $2.4 \\times 10^6 = 2{,}400{,}000$."
      },
      fixedLatex: "24 \\times 10^5 = (2.4 \\times 10^1) \\times 10^5 = 2.4 \\times 10^6"
    },
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Scientific Notation",
      bullets: [
        "Normalized form requires $1 \\le |a| < 10$ (one nonzero digit before the decimal).",
        "Seesaw balance: front $\\div 10 \\implies$ exponent $+1$; front $\\times 10 \\implies$ exponent $-1$.",
        "Watch negative-exponent division: $10^5 \\div 10^{-2} = 10^{5 - (-2)} = 10^7$."
      ],
      exampleLatex: "(4 \\times 10^5)(5 \\times 10^3) = 20 \\times 10^8 = 2 \\times 10^9"
    }
  };

  // =========================================================================
  // UNIT 8: COORDINATE PLANE & LINEAR RELATIONSHIPS (U8.S1–U8.S6)
  // =========================================================================

  LessonsData["U8.S1"] = {
    id: "U8.S1",
    unit: 8,
    title: "Plotting Points, Quadrants & Testing Solutions",
    estimatedMinutes: 11,
    prereqs: ["U1.S1", "U3.S1"],

    whyItMatters:
      "Every graph in Algebra I is simply a visual picture of all $(x, y)$ pairs that make an equation true. Getting $(x, y)$ order automatic—moving horizontally FIRST, then vertically—and knowing how to test whether a point actually lies on a line prevents swapped-coordinate errors across all of Unit 8.",

    intuition:
      "Remember the elevator rule for an ordered pair $(x, y)$: walk across the lobby first ($x$ left or right), THEN ride the elevator ($y$ up or down). So $(-3, 4)$ walks $3$ steps LEFT, then rides $4$ floors UP into Quadrant II. What if one coordinate is $0$, like $(0, -5)$ or $(4, 0)$? That point sits ON an axis, NOT inside any quadrant! And what does it mean to ask whether $(-2, 5)$ is a solution to $2x + y = 1$? Plug $x = -2$ and $y = 5$ into the equation in parentheses: $2(-2) + (5) = -4 + 5 = 1\\;\\checkmark$. Because both sides match, $(-2, 5)$ IS a point on the line!",

    keyRule: {
      label: "Ordered Pair Movement & Solution Test",
      latex: "(x, y) = (\\text{left/right},\\; \\text{up/down}) \\qquad | \\qquad (x, y) \\text{ is a solution} \\iff \\text{LHS} = \\text{RHS}",
      summary: "Move horizontally by x first, then vertically by y. Points with a 0 coordinate lie ON an axis, not inside a quadrant. Test solutions by substituting (x, y) in parentheses."
    },

    steps: [
      {
        title: "Always start at the origin (0, 0) and move x FIRST",
        body: "Positive $x$ moves right; negative $x$ moves left. Do NOT move up or down until your horizontal move is finished."
      },
      {
        title: "Move vertically by y SECOND",
        body: "Positive $y$ moves up; negative $y$ moves down. Quadrants count counterclockwise: I $(+,+)$, II $(-,+)$, III $(-,-)$, IV $(+,-)$."
      },
      {
        title: "Check for zeros before naming a quadrant",
        body: "If $y = 0$ (like $(4, 0)$), the point lies on the $x$-axis. If $x = 0$ (like $(0, -5)$), the point lies on the $y$-axis."
      },
      {
        title: "Test whether (x, y) is a solution using parentheses",
        body: "Substitute $x$ and $y$ into the equation in parentheses and evaluate both sides. Equal $\\implies$ Yes (on the line); not equal $\\implies$ No."
      }
    ],

    microLabId: "U8.M0",
    contrastCard: {
      title: "(x, y) Order, Axis Points & Testing Solutions",
      leftTitle: "Point Location: (−4, 0) vs. (0, −4)",
      rightTitle: "Testing (−2, 5) in 2x + y = 1",
      steps: [
        { leftLatex: "(-4, 0): \\; \\text{left } 4,\\text{ up } 0 \\implies x\\text{-axis}", rightLatex: "2(\\;) + (\\;) = 1", note: "Left: x = −4 moves along the x-axis. Right: prepare parentheses for x and y." },
        { leftLatex: "(0, -4): \\; \\text{across } 0,\\text{ down } 4 \\implies y\\text{-axis}", rightLatex: "2(-2) + (5) = -4 + 5 = 1", note: "Left: y = −4 moves along the y-axis. Right: plug in x = −2 and y = 5." },
        { leftLatex: "\\text{Neither point is inside a quadrant!}", rightLatex: "1 = 1 \\;\\checkmark \\implies \\text{Yes, it's on the line!}", note: "A true statement proves (−2, 5) lies on the graph of 2x + y = 1." }
      ]
    },

    examples: [
      {
        id: "u8s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Testing a Negative Solution)",
        promptText: "Is $(-3, -4)$ a solution to $y = 2x + 2$?",
        promptLatex: "y = 2x + 2 \\quad \\text{at } (-3, -4)",
        steps: [
          { latex: "(-4) \\stackrel{?}{=} 2(-3) + 2", note: "Substitute x = −3 and y = −4 carefully in parentheses (don't swap x and y!)." },
          { latex: "-4 \\stackrel{?}{=} -6 + 2 \\implies -4 = -4\\;\\checkmark", note: "Both sides equal −4, so YES, (−3, −4) is a solution on the line." }
        ]
      },
      {
        id: "u8s1-ex2",
        mode: "predict",
        label: "Example 2 — Where Does (0, −6) Lie?",
        promptText: "Identify the location of $(0, -6)$ on the coordinate plane:",
        promptLatex: "(0, -6)",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, where does (0, −6) sit?",
              options: [
                {
                  label: "On the y-axis (0 across, 6 down — NOT inside any quadrant)",
                  correct: true,
                  feedback: "Right! With x = 0, you never leave the vertical y-axis."
                },
                {
                  label: "On the x-axis (or in Quadrant IV)",
                  correct: false,
                  feedback: "Remember (x, y) = (across, up/down): x = 0 means zero horizontal movement, and y = −6 moves straight DOWN the y-axis!"
                }
              ]
            },
            latex: "(0, -6) \\in \\text{negative } y\\text{-axis}",
            annotation: "Any point (0, b) with b ≠ 0 lies directly on the y-axis."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Swapping x and y when plotting or testing a point",
        wrongLatex: "\\text{Plot } (-2, 5) \\text{ as } 2 \\text{ down, } 5 \\text{ right}",
        rightLatex: "\\text{Plot } (-2, 5) \\text{ as } 2 \\text{ LEFT, } 5 \\text{ UP (Quadrant II)}",
        whyWrong: "The first number is ALWAYS horizontal ($x$) and the second number is ALWAYS vertical ($y$)—alphabetical order!",
        numericProof: "In $y = 2x + 9$: $(-2, 5)$ gives $5 = 2(-2) + 9 = 5\\;\\checkmark$, while swapped $(5, -2)$ gives $-2 \\neq 19$!"
      },
      {
        title: "Calling an axis point like (4, 0) a quadrant point",
        wrongLatex: "(4, 0) \\text{ is in Quadrant I}",
        rightLatex: "(4, 0) \\text{ lies on the } x\\text{-axis (not in any quadrant)}",
        whyWrong: "Axes are the borderlines BETWEEN quadrants—points with a $0$ coordinate sit on the border, not inside a quadrant.",
        numericProof: "Quadrant I requires BOTH $x > 0$ and $y > 0$, whereas $(4, 0)$ has $y = 0$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Coordinates & Solutions",
      bullets: [
        "$(x, y)$ always moves horizontal FIRST ($x$), vertical SECOND ($y$).",
        "Points with a $0$ sit ON an axis: $(a, 0)$ on the $x$-axis, $(0, b)$ on the $y$-axis.",
        "To test if $(x, y)$ is a solution, plug both values into the equation in parentheses and check $\\text{LHS} = \\text{RHS}$."
      ],
      exampleLatex: "2x + y = 1 \\text{ at } (-2, 5) \\implies 2(-2) + 5 = 1\\;\\checkmark"
    }
  };

  LessonsData["U8.S2"] = {
    id: "U8.S2",
    unit: 8,
    title: "Slope from Two Points & Graphs",
    estimatedMinutes: 14,
    prereqs: ["U1.S2", "U1.S3", "U2.S1"],

    whyItMatters:
      "Slope ($m$) measures both how steep a line is and which way it tilts—uphill ($+$), downhill ($-$), completely flat ($0$), or a sheer vertical wall (Undefined). Mastering Rise over Run ($\\frac{\\Delta y}{\\Delta x}$) with negative coordinates unlocks every linear graph and real-world rate model in Algebra I.",

    intuition:
      "Think of walking a staircase from left to right: steepness is Rise (vertical change $y_2 - y_1$) divided by Run (horizontal change $x_2 - x_1$)—NEVER Run over Rise! Wrap negative coordinates in parentheses so you never drop a double negative: between $(-2, -1)$ and $(2, 5)$, $m = \\frac{5 - (-1)}{2 - (-2)} = \\frac{6}{4} = \\frac{3}{2}$. And remember Unit 1's zero-division rule (**OK** vs. **NO**) for flat vs. vertical lines! A flat horizontal line has $\\text{Rise} = 0$, so $m = \\frac{0}{5} = 0$ (**Zero slope**). A vertical wall has $\\text{Run} = 0$, so $m = \\frac{5}{0}$ (**Undefined slope**—you cannot divide by zero!).",

    keyRule: {
      label: "Slope Formula (Rise Over Run) & Zero vs. Undefined",
      latex: "m = \\frac{\\text{Rise}}{\\text{Run}} = \\frac{y_2 - y_1}{x_2 - x_1} \\qquad | \\qquad \\frac{0}{k} = 0 \\;(\\text{flat}) \\quad|\\quad \\frac{k}{0} = \\text{Undefined (vertical)}",
      summary: "Always put y-change on TOP and x-change on BOTTOM, subtract in the EXACT same order on top and bottom, wrap negatives in parentheses, and reduce."
    },

    steps: [
      {
        title: "Label (x₁, y₁) and (x₂, y₂) and put y's on TOP",
        body: "Write $m = \\frac{(\\;)-(\\;)}{(\\;)-(\\;)}$ with empty parentheses first so you never flip $\\frac{\\Delta x}{\\Delta y}$ or drop a minus sign."
      },
      {
        title: "Subtract in the EXACT same order on top and bottom",
        body: "If you start with Point 2 on top ($y_2 - y_1$), you MUST start with Point 2 on the bottom ($x_2 - x_1$). Mixing order flips the sign of your slope!"
      },
      {
        title: "Simplify double negatives and reduce the fraction",
        body: "Turn $5 - (-1)$ into $5 + 1 = 6$, normalize the sign (one negative out front, two negatives cancel), and leave reduced improper fractions like $-\\frac{3}{2}$."
      },
      {
        title: "Check special zero cases cleanly",
        body: "Same $y$-values ($y_1 = y_2$) $\\implies$ top is $0 \\implies m = 0$ (horizontal). Same $x$-values ($x_1 = x_2$) $\\implies$ bottom is $0 \\implies m = \\text{Undefined}$ (vertical)."
      }
    ],

    microLabId: "U8.M1",
    microLabMission: 0,
    contrastCard: null,

    examples: [
      {
        id: "u8s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Negative Coordinates & Double Negatives)",
        promptText: "Find the slope of the line passing through $(-2, -1)$ and $(2, 5)$:",
        promptLatex: "(-2, -1) \\quad \\text{and} \\quad (2, 5)",
        steps: [
          { latex: "m = \\frac{5 - (-1)}{2 - (-2)}", note: "Put y-values on TOP and x-values on BOTTOM, wrapping negative numbers in parentheses." },
          { latex: "m = \\frac{5 + 1}{2 + 2} = \\frac{6}{4} = \\frac{3}{2}", note: "Rewrite double negatives as addition, then reduce 6/4 to 3/2 (up 3, right 2)." }
        ]
      },
      {
        id: "u8s2-ex2",
        mode: "predict",
        label: "Example 2 — Catching Run-Over-Rise Inversion",
        promptText: "Find the slope through $(1, 4)$ and $(4, -2)$:",
        promptLatex: "(1, 4) \\quad \\text{and} \\quad (4, -2)",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which fraction correctly sets up Rise over Run for (1, 4) and (4, −2)?",
              options: [
                {
                  label: "(−2 − 4) / (4 − 1) = −6 / 3 = −2",
                  correct: true,
                  feedback: "Right! y-change (−6) on top, x-change (+3) on bottom, both going Point 2 minus Point 1 → m = −2."
                },
                {
                  label: "(4 − 1) / (−2 − 4) = 3 / −6 = −1/2",
                  correct: false,
                  feedback: "Inverted slope! You put x-change (Run) on top instead of y-change (Rise)!"
                }
              ]
            },
            latex: "m = \\frac{-2 - 4}{4 - 1} = \\frac{-6}{3} = -2",
            annotation: "Rise = −6 (drops 6), Run = +3 (right 3) → downhill slope m = −2."
          }
        ]
      },
      {
        id: "u8s2-ex3",
        mode: "predict",
        label: "Example 3 — Zero Slope vs. Undefined Slope",
        promptText: "Find the slope through $(4, -2)$ and $(4, 5)$:",
        promptLatex: "(4, -2) \\quad \\text{and} \\quad (4, 5)",
        steps: [
          {
            decision: {
              question: "When you compute (5 − (−2)) / (4 − 4) = 7 / 0, what is the slope?",
              options: [
                {
                  label: "Undefined (vertical wall — dividing by 0 is impossible!)",
                  correct: true,
                  feedback: "Right! Both points share x = 4, forming a vertical line with Run = 0 → Undefined slope."
                },
                {
                  label: "0 (zero slope)",
                  correct: false,
                  feedback: "Zero slope is 0/7 (flat line with same y-values). Here 0 is in the DENOMINATOR (7/0), which is Undefined!"
                }
              ]
            },
            latex: "m = \\frac{5 - (-2)}{4 - 4} = \\frac{7}{0} = \\text{Undefined}",
            annotation: "Zero in the denominator always means a vertical line with Undefined slope."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Inverting the slope formula (Run over Rise instead of Rise over Run)",
        wrongLatex: "m = \\frac{x_2 - x_1}{y_2 - y_1} = \\frac{4 - 1}{-2 - 4} = -\\frac{1}{2}",
        rightLatex: "m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{-2 - 4}{4 - 1} = -2",
        whyWrong: "Even though $x$ comes first in $(x, y)$, Rise ($y$) ALWAYS goes on top because slope measures vertical change per 1 horizontal step.",
        numericProof: "From $(1, 4)$ to $(4, -2)$, the line drops $6$ units over only $3$ horizontal steps—that is a steep drop of $-2$ per step, not a gentle $-\\frac{1}{2}$!"
      },
      {
        title: "Subtracting in opposite directions on top vs. bottom",
        wrongLatex: "m = \\frac{5 - (-1)}{-2 - 2} = \\frac{6}{-4} = -\\frac{3}{2}",
        rightLatex: "m = \\frac{5 - (-1)}{2 - (-2)} = \\frac{6}{4} = +\\frac{3}{2}",
        whyWrong: "Top used Point 2 minus Point 1 ($5 - (-1)$), while bottom flipped to Point 1 minus Point 2 ($-2 - 2$), reversing the sign!",
        numericProof: "Plot $(-2, -1)$ and $(2, 5)$: going left to right, the line clearly climbs UPHILL, so slope MUST be positive ($+\\frac{3}{2}$)!"
      }
    ],

    errorDebugger: {
      id: "u8s2-err1",
      promptLatex: "\\text{Find the slope through } (-1, 3) \\text{ and } (2, -3)",
      lines: [
        { latex: "m = \\frac{x_2 - x_1}{y_2 - y_1}", isError: true },
        { latex: "m = \\frac{2 - (-1)}{-3 - 3} = \\frac{3}{-6}", isError: false },
        { latex: "m = -\\frac{1}{2}", isError: false }
      ],
      diagnoses: [
        { label: "Inverted the formula as Run over Rise (Δx/Δy) instead of Rise over Run (Δy/Δx)", correct: true },
        { label: "Simplified 2 − (−1) incorrectly", correct: false },
        { label: "Reduced 3/(−6) incorrectly", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "m = -2", brokenResult: "m = -1/2", note: "Going from (-1, 3) to (2, -3), y drops by -6 while x runs +3: Rise/Run = -6/3 = -2, not -1/2!" },
      fixedLatex: "m = \\frac{-3 - 3}{2 - (-1)} = \\frac{-6}{3} = -2"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Slope Formula",
      bullets: [
        "$m = \\frac{y_2 - y_1}{x_2 - x_1}$ — **Rise** ($y$) on TOP, **Run** ($x$) on BOTTOM.",
        "Subtract in the SAME order on top and bottom, and wrap negative coordinates in parentheses.",
        "$\\frac{0}{k} = 0$ (horizontal flat line); $\\frac{k}{0} = \\text{Undefined}$ (vertical wall)."
      ],
      exampleLatex: "m = \\frac{5 - (-1)}{2 - (-2)} = \\frac{6}{4} = \\frac{3}{2}"
    }
  };

  LessonsData["U8.S3"] = {
    id: "U8.S3",
    unit: 8,
    title: "x- and y-Intercepts & Tables of Values",
    estimatedMinutes: 11,
    prereqs: ["U4.S1", "U8.S1"],

    whyItMatters:
      "When a linear equation is written in Standard Form ($Ax + By = C$, like $3x - 4y = 12$), you do NOT even have to rearrange it to graph the line—the two spots where the line crosses the axes (its $x$-intercept and $y$-intercept) pop out in five seconds using the \"cover-up\" trick.",

    intuition:
      "Think about what is true at EVERY point sitting on the $x$-axis: its height is $0$, meaning $y = 0$! And at EVERY point sitting on the $y$-axis, its horizontal shift is $0$, meaning $x = 0$! Look how fast that makes $3x - 4y = 12$: to find the $x$-intercept, cover up the $y$-term (set $y = 0$) $\\implies 3x = 12 \\implies x = 4$, giving the point $(4, 0)$. To find the $y$-intercept, cover up the $x$-term (set $x = 0$) $\\implies -4y = 12 \\implies y = -3$, giving $(0, -3)$—watch that minus sign glued to $4y$! Plot $(4, 0)$ and $(0, -3)$ and connect them with a straight ruler.",

    keyRule: {
      label: "Cover-Up Intercept Rule",
      latex: "x\\text{-intercept: set } y = 0 \\to (a, 0) \\qquad | \\qquad y\\text{-intercept: set } x = 0 \\to (0, b)",
      summary: "Set the OTHER variable to 0! Keep the sign glued to each coefficient, and write intercepts as full ordered pairs (a, 0) and (0, b)."
    },

    steps: [
      {
        title: "For the x-intercept, set y = 0 (cover up By)",
        body: "Solve $Ax = C$ for $x$, and write the answer as $(x, 0)$—the zero ALWAYS goes in the $y$-slot."
      },
      {
        title: "For the y-intercept, set x = 0 (cover up Ax)",
        body: "Keep the $+$ or $-$ sign glued to $By$! Solve $By = C$ for $y$, and write the answer as $(0, y)$—the zero ALWAYS goes in the $x$-slot."
      },
      {
        title: "Check with a third point (table of values)",
        body: "Pick one more friendly $x$-value (like $x = 2$), solve for $y$, and verify all three points line up on one straight line."
      },
      {
        title: "Connect the intercepts across the whole grid",
        body: "Draw the line all the way across the coordinate grid with arrows on both ends."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Cover-Up Method for 3x − 4y = 12",
      leftTitle: "Find x-Intercept (Set y = 0)",
      rightTitle: "Find y-Intercept (Set x = 0)",
      steps: [
        { leftLatex: "3x - 4(0) = 12", rightLatex: "3(0) - 4y = 12", note: "To find one intercept, plug 0 into the OTHER variable." },
        { leftLatex: "3x = 12 \\implies x = 4", rightLatex: "-4y = 12 \\implies y = -3", note: "Keep the minus sign glued to −4y!" },
        { leftLatex: "\\text{Point: } (4, 0)", rightLatex: "\\text{Point: } (0, -3)", note: "Notice where the 0 sits: x-intercept has y = 0; y-intercept has x = 0." }
      ]
    },

    examples: [
      {
        id: "u8s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Standard Form Cover-Up)",
        promptText: "Find both the $x$-intercept and $y$-intercept of $2x - 5y = 20$:",
        promptLatex: "2x - 5y = 20",
        steps: [
          { latex: "y = 0 \\implies 2x = 20 \\implies x = 10 \\implies (10, 0)", note: "Cover up −5y to find the x-intercept (10, 0)." },
          { latex: "x = 0 \\implies -5y = 20 \\implies y = -4 \\implies (0, -4)", note: "Cover up 2x while keeping the minus sign glued to −5y → y-intercept (0, −4)." }
        ]
      },
      {
        id: "u8s3-ex2",
        mode: "predict",
        label: "Example 2 — Don't Swap the Coordinates of an Intercept!",
        promptText: "Find the $y$-intercept of $4x - 3y = 12$ as an ordered pair:",
        promptLatex: "4x - 3y = 12",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which ordered pair is the y-intercept of 4x − 3y = 12?",
              options: [
                {
                  label: "(0, −4) — set x = 0, solve −3y = 12 → y = −4",
                  correct: true,
                  feedback: "Right! x = 0 goes in the first slot, and keeping the minus on −3y gives y = −4."
                },
                {
                  label: "(−4, 0) or (0, 4)",
                  correct: false,
                  feedback: "(−4, 0) sits on the x-axis (swapped!), and (0, 4) dropped the minus sign on −3y!"
                }
              ]
            },
            latex: "4(0) - 3y = 12 \\implies -3y = 12 \\implies y = -4 \\implies (0, -4)",
            annotation: "Check: 4(0) − 3(−4) = +12 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Dropping the minus sign on −By when finding the y-intercept",
        wrongLatex: "3x - 4y = 12 \\xrightarrow{x=0} 4y = 12 \\implies (0, 3)",
        rightLatex: "3x - 4y = 12 \\xrightarrow{x=0} -4y = 12 \\implies (0, -3)",
        whyWrong: "Covering up $3x$ leaves $-4y = 12$, NOT $+4y = 12$!",
        numericProof: "Plug $(0, 3)$ back into $3x - 4y$: $0 - 12 = -12 \\neq 12$, while $(0, -3)$ gives $0 - (-12) = 12\\;\\checkmark$."
      },
      {
        title: "Combining both intercepts into ONE fake point (a, b)",
        wrongLatex: "x\\text{-int } = 4,\\; y\\text{-int } = -3 \\implies \\text{point } (4, -3)",
        rightLatex: "\\text{Two separate points: } (4, 0) \\text{ and } (0, -3)",
        whyWrong: "The $x$-intercept and $y$-intercept are TWO DIFFERENT points—one on each axis!",
        numericProof: "Plug $(4, -3)$ into $3x - 4y = 12$: $3(4) - 4(-3) = 12 + 12 = 24 \\neq 12$!"
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Finding Intercepts",
      bullets: [
        "$x$-intercept: set $y = 0$, solve for $x$, write $(x, 0)$.",
        "$y$-intercept: set $x = 0$, keep the sign on $By$, solve for $y$, write $(0, y)$.",
        "Never mash both intercepts into one point $(x, y)$—they are TWO separate points on the axes."
      ],
      exampleLatex: "3x - 4y = 12 \\implies x\\text{-int } (4, 0),\\quad y\\text{-int } (0, -3)"
    }
  };

  LessonsData["U8.S4"] = {
    id: "U8.S4",
    unit: 8,
    title: "Graphing y = mx + b, Special Lines & Rearranging Ax + By = C",
    estimatedMinutes: 14,
    prereqs: ["U4.S5", "U8.S2"],

    whyItMatters:
      "Slope-intercept form ($y = mx + b$) is the workhorse equation of Algebra I because you can read the starting point $(0, b)$ and the staircase step $m = \\frac{\\text{Rise}}{\\text{Run}}$ right off the page! Combining it with Unit 4's literal equation skills lets you rearrange any Standard Form line $Ax + By = C$ and graph it in seconds.",

    intuition:
      "In $y = -\\frac{2}{3}x + 4$, the plain number $b = 4$ tells you where to Begin on the $y$-axis: plot $(0, 4)$. The coefficient $m = -\\frac{2}{3}$ tells you how to Move from that dot: go down $2$ (Rise $= -2$) and right $3$ (Run $= +3$) to land on $(3, 2)$, then down $2$ and right $3$ again to $(6, 0)$. What if the equation is in Standard Form like $2x + 3y = 12$? Use Unit 4 literal steps to isolate $y$: $3y = -2x + 12 \\implies y = -\\frac{2}{3}x + 4$! And for one-letter special lines, remember: $y = c$ (like $y = 3$) means EVERY point has height $3$ (**horizontal**, slope $0$), while $x = c$ (like $x = -2$) means EVERY point sits at $x = -2$ (**vertical**, Undefined slope).",

    keyRule: {
      label: "Slope-Intercept Form & Horizontal/Vertical Lines",
      latex: "y = mx + b \\;(\\text{start } (0, b),\\text{ step } \\tfrac{\\text{Rise}}{\\text{Run}}) \\qquad | \\qquad y = c \\;(\\text{horiz, } m=0) \\quad|\\quad x = c \\;(\\text{vert, undef})",
      summary: "Isolate y first if in Standard Form. Plot (0, b) on the y-axis, step by Rise/Run (put any minus sign on the Rise ONLY), and draw the line through both points."
    },

    steps: [
      {
        title: "Rearrange Ax + By = C into y = mx + b (if needed)",
        body: "Subtract $Ax$ from both sides and divide EVERY term by $B$ (Unit 4.S5). Watch signs if $B$ is negative!"
      },
      {
        title: "Begin at b: plot the y-intercept (0, b)",
        body: "Start on the vertical $y$-axis at $b$—keep the sign in front of $b$ (in $y = 2x - 5$, start at $(0, -5)$)."
      },
      {
        title: "Move by m = Rise / Run from (0, b)",
        body: "Write whole-number slopes over $1$ ($m = -3 = \\frac{-3}{1}$). For a negative fraction like $-\\frac{2}{3}$, put the negative on the TOP ONLY (down $2$, right $3$)—never make BOTH negative!"
      },
      {
        title: "Recognize one-variable special lines on sight",
        body: "$y = 4$ is a **horizontal** line crossing the $y$-axis at $4$ ($m = 0$). $x = -3$ is a **vertical** line crossing the $x$-axis at $-3$ ($m = \\text{Undefined}$)."
      }
    ],

    microLabId: "U8.M1",
    microLabMission: 2,
    contrastCard: null,

    examples: [
      {
        id: "u8s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Rearranging Ax + By = C)",
        promptText: "Rewrite $2x + 3y = 12$ in slope-intercept form and identify $m$ and $b$:",
        promptLatex: "2x + 3y = 12",
        steps: [
          { latex: "3y = -2x + 12", note: "Subtract 2x from both sides so the x-term sits first on the right." },
          { latex: "y = -\\frac{2}{3}x + 4", note: "Divide EVERY term by 3: slope m = −2/3, y-intercept b = 4 → plot (0, 4), then down 2, right 3 to (3, 2)." }
        ]
      },
      {
        id: "u8s4-ex2",
        mode: "predict",
        label: "Example 2 — Stepping with a Negative Slope",
        promptText: "Starting from $(0, 4)$ on $y = -\\frac{2}{3}x + 4$, where does one slope step land?",
        promptLatex: "y = -\\frac{2}{3}x + 4",
        steps: [
          {
            decision: {
              question: "From (0, 4), how do you step using m = −2/3?",
              options: [
                {
                  label: "Down 2 and RIGHT 3 to (3, 2) — negative goes on Rise ONLY",
                  correct: true,
                  feedback: "Right! −2/3 = (−2)/(+3), which steps down 2 and right 3 (downhill left-to-right!)."
                },
                {
                  label: "Down 2 and LEFT 3 to (−3, 2)",
                  correct: false,
                  feedback: "Careful! Down 2 and left 3 is (−2)/(−3) = +2/3 (an UPHILL positive slope)! Only ONE direction gets the negative sign."
                }
              ]
            },
            latex: "(0, 4) \\xrightarrow{\\text{down } 2,\\; \\text{right } 3} (3, 2)",
            annotation: "Check (3, 2): y = −(2/3)(3) + 4 = −2 + 4 = 2 ✓."
          }
        ]
      },
      {
        id: "u8s4-ex3",
        mode: "predict",
        label: "Example 3 — Horizontal y = c vs. Vertical x = c",
        promptText: "Describe the graph and slope of $x = -3$:",
        promptLatex: "x = -3",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, is x = −3 horizontal or vertical?",
              options: [
                {
                  label: "Vertical line through (−3, 0) with Undefined slope",
                  correct: true,
                  feedback: "Right! Every point on x = −3 has x-coordinate −3: (−3, 0), (−3, 2), (−3, −4) — a vertical wall!"
                },
                {
                  label: "Horizontal line through (0, −3) with slope 0",
                  correct: false,
                  feedback: "That would be y = −3! Because x is locked at −3 while y can be anything, x = −3 runs straight UP and DOWN."
                }
              ]
            },
            latex: "x = -3 \\implies \\text{vertical line through } (-3, 0),\\; m = \\text{Undefined}",
            annotation: "x = c crosses the x-axis vertically; y = c crosses the y-axis horizontally."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Making BOTH Rise and Run negative for a negative slope",
        wrongLatex: "m = -\\frac{2}{3} \\implies \\text{down } 2,\\text{ LEFT } 3",
        rightLatex: "m = -\\frac{2}{3} = \\frac{-2}{+3} \\implies \\text{down } 2,\\text{ RIGHT } 3",
        whyWrong: "Two negatives divide to a POSITIVE slope ($\\frac{-2}{-3} = +\\frac{2}{3}$)—making both negative flips your downhill line uphill!",
        numericProof: "A negative slope MUST go downhill from left to right: $(0, 4) \\to (3, 2)$ drops as $x$ increases ✓."
      },
      {
        title: "Swapping horizontal (y = c) and vertical (x = c) lines",
        wrongLatex: "y = 4 \\text{ is vertical because the } y\\text{-axis is vertical}",
        rightLatex: "y = 4 \\text{ is HORIZONTAL (every point has height } y = 4\\text{)}",
        whyWrong: "Test three points that satisfy $y = 4$: $(-2, 4)$, $(0, 4)$, and $(3, 4)$—connecting them forms a flat HORIZONTAL line!",
        numericProof: "Slope between $(0, 4)$ and $(3, 4)$ is $\\frac{4 - 4}{3 - 0} = \\frac{0}{3} = 0$ (horizontal ✓)."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Graphing y = mx + b",
      bullets: [
        "Rearrange $Ax + By = C$ to $y = mx + b$ by dividing EVERY term by $B$.",
        "Plot $(0, b)$ on the $y$-axis, then step by $m = \\frac{\\text{Rise}}{\\text{Run}}$ (negative on Rise ONLY).",
        "$y = c$ is horizontal ($m = 0$); $x = c$ is vertical ($m = \\text{Undefined}$)."
      ],
      exampleLatex: "2x + 3y = 12 \\implies y = -\\frac{2}{3}x + 4 \\quad (\\text{start } (0, 4),\\text{ down } 2,\\text{ right } 3)"
    }
  };

  LessonsData["U8.S5"] = {
    id: "U8.S5",
    unit: 8,
    title: "Writing y = mx + b from Graphs & Tables (Including Δx ≠ 1)",
    estimatedMinutes: 14,
    prereqs: ["U4.S1", "U8.S2", "U8.S4"],

    whyItMatters:
      "Writing the equation $y = mx + b$ from a table or graph is the reverse of graphing—and it hides one classic trap: tables that skip $x$-values (like $x = 0, 2, 4, 6$ or $x = -2, 1, 4$). Always dividing $\\Delta y$ by $\\Delta x$—never assuming $\\Delta x = 1$—guarantees the right slope every time.",

    intuition:
      "Look at the table $(0, 3), (2, 9), (4, 15)$. Each row jumps by $+6$ in the $y$-column, so it is tempting to grab $m = 6$ and write $y = 6x + 3$. Wait—check the $x$-column! $x$ jumped by $\\Delta x = +2$, NOT $+1$! Slope is ALWAYS $\\frac{\\Delta y}{\\Delta x} = \\frac{+6}{+2} = 3$, giving $y = 3x + 3$! Check $(2, 9)$: $3(2) + 3 = 9\\;\\checkmark$, whereas $6(2) + 3 = 15 \\neq 9$. And what if $x = 0$ is missing from the table, like $(2, 7)$ and $(5, 13)$? Find $m = \\frac{13 - 7}{5 - 2} = 2$ first, then plug ONE point $(2, 7)$ into $y = 2x + b$: $7 = 2(2) + b \\implies b = 3$, giving $y = 2x + 3$!",

    keyRule: {
      label: "Table-to-Equation Rule (Always Divide Δy by Δx!)",
      latex: "m = \\frac{\\Delta y}{\\Delta x} \\;(\\text{even when } \\Delta x \\neq 1\\text{)} \\qquad \\text{then plug one } (x, y) \\text{ into } y = mx + b \\text{ to find } b",
      summary: "Compute m = Δy ÷ Δx (never assume Δx = 1). Read b directly from (0, b) if visible; otherwise substitute one table/graph point into y = mx + b and solve for b."
    },

    steps: [
      {
        title: "Compute BOTH Δy and Δx between two rows or lattice points",
        body: "Always check the $x$-step! If $x$ jumps by $+2$ or $+3$, divide $\\Delta y$ by that $\\Delta x$ to get the true slope $m$."
      },
      {
        title: "Check if (0, b) is already given",
        body: "If the table includes $x = 0$ (like $(0, 3)$) or the graph crosses the $y$-axis cleanly at $(0, b)$, read $b$ directly."
      },
      {
        title: "If x = 0 is missing, plug ONE point into y = mx + b",
        body: "With $m = 2$ and point $(3, 10)$: $10 = 2(3) + b \\implies 10 = 6 + b \\implies b = 4$."
      },
      {
        title: "Verify your final equation on a SECOND point from the table/graph",
        body: "Plug a different row into your finished $y = mx + b$. If it matches the table's $y$-value, your equation is 100% verified!"
      }
    ],

    microLabId: "U8.M2",
    contrastCard: null,

    examples: [
      {
        id: "u8s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Table with Δx = 2)",
        promptText: "Write $y = mx + b$ for the table $(0, 3), (2, 9), (4, 15), (6, 21)$:",
        promptLatex: "(0, 3),\\; (2, 9),\\; (4, 15),\\; (6, 21)",
        steps: [
          { latex: "m = \\frac{\\Delta y}{\\Delta x} = \\frac{9 - 3}{2 - 0} = \\frac{6}{2} = 3", note: "Divide Δy (+6) by Δx (+2)—do NOT stop at 6!" },
          { latex: "b = 3 \\implies y = 3x + 3", note: "Read b = 3 directly from (0, 3). Verify on (4, 15): 3(4) + 3 = 15 ✓." }
        ]
      },
      {
        id: "u8s5-ex2",
        mode: "predict",
        label: "Example 2 — Table Skipping x = 0 with Δx = 3",
        promptText: "Write $y = mx + b$ for the table $(-2, -3), (1, 3), (4, 9)$:",
        promptLatex: "(-2, -3),\\; (1, 3),\\; (4, 9)",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what is the slope m when x jumps by +3 and y jumps by +6?",
              options: [
                {
                  label: "m = 6 ÷ 3 = 2",
                  correct: true,
                  feedback: "Right! Always divide Δy (+6) by Δx (+3) to get m = 2."
                },
                {
                  label: "m = 6 (the jump in y)",
                  correct: false,
                  feedback: "You forgot to divide by Δx = 3! Every 3 steps in x raises y by 6, which is +2 per 1 step in x."
                }
              ]
            },
            latex: "m = \\frac{9 - 3}{4 - 1} = \\frac{6}{3} = 2",
            annotation: "Slope is Δy / Δx = 6/3 = 2."
          },
          {
            latex: "3 = 2(1) + b \\implies b = 1 \\implies y = 2x + 1",
            annotation: "Plug (1, 3) into y = 2x + b to find b = 1. Check (−2, −3): 2(−2) + 1 = −3 ✓."
          }
        ]
      },
      {
        id: "u8s5-ex3",
        mode: "predict",
        label: "Example 3 — Reading y = mx + b Directly from Two Graph Points",
        promptText: "A line crosses the $y$-axis at $(0, -2)$ and passes through $(4, 1)$. Write its equation:",
        promptLatex: "(0, -2) \\quad \\text{and} \\quad (4, 1)",
        steps: [
          {
            decision: {
              question: "What are m and b for the line through (0, −2) and (4, 1)?",
              options: [
                {
                  label: "m = 3/4 and b = −2, giving y = (3/4)x − 2",
                  correct: true,
                  feedback: "Right! Rise = 1 − (−2) = +3, Run = 4 − 0 = +4 → m = 3/4, and b = −2."
                },
                {
                  label: "m = 4/3 and b = −2, giving y = (4/3)x − 2",
                  correct: false,
                  feedback: "Check Rise over Run: Rise is 3 (vertical) and Run is 4 (horizontal), so m = 3/4!"
                }
              ]
            },
            latex: "m = \\frac{1 - (-2)}{4 - 0} = \\frac{3}{4}, \\quad b = -2 \\implies y = \\frac{3}{4}x - 2",
            annotation: "Verify (4, 1): (3/4)(4) − 2 = 3 − 2 = 1 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Reading Δy as the slope when Δx ≠ 1",
        wrongLatex: "(0, 3), (2, 9), (4, 15) \\implies m = 6 \\implies y = 6x + 3",
        rightLatex: "m = \\frac{\\Delta y}{\\Delta x} = \\frac{6}{2} = 3 \\implies y = 3x + 3",
        whyWrong: "Slope is the change in $y$ for $1$ step in $x$—when $x$ jumps by $2$, you MUST divide $\\Delta y$ by $2$!",
        numericProof: "Test $(2, 9)$: $6(2) + 3 = 15 \\neq 9$, while $3(2) + 3 = 9\\;\\checkmark$."
      },
      {
        title: "Using the first row's y-value as b when x ≠ 0",
        wrongLatex: "(1, 5), (2, 8), (3, 11) \\implies b = 5 \\implies y = 3x + 5",
        rightLatex: "m = 3; \\; 5 = 3(1) + b \\implies b = 2 \\implies y = 3x + 2",
        whyWrong: "$b$ is ONLY the $y$-value when $x = 0$—at $x = 1$, you have already taken one slope step past $b$!",
        numericProof: "Test $(1, 5)$: $3(1) + 5 = 8 \\neq 5$, whereas $3(1) + 2 = 5\\;\\checkmark$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Writing y = mx + b",
      bullets: [
        "Always compute $m = \\frac{\\Delta y}{\\Delta x}$—never assume $\\Delta x = 1$ in a table!",
        "$b$ is ONLY the $y$-value at $x = 0$. If $x = 0$ is missing, plug one $(x, y)$ into $y = mx + b$ to solve for $b$.",
        "Always test your finished equation on a second point from the table or graph."
      ],
      exampleLatex: "(0, 3), (2, 9), (4, 15) \\implies m = \\frac{6}{2} = 3,\\; b = 3 \\implies y = 3x + 3"
    }
  };

  LessonsData["U8.S6"] = {
    id: "U8.S6",
    unit: 8,
    title: "Interpreting Slope (m) & y-Intercept (b) in Real Contexts",
    estimatedMinutes: 12,
    prereqs: ["U4.S6", "U8.S4", "U8.S5"],

    whyItMatters:
      "Every real-world linear formula—like a draining water tank $V = 500 - 15t$ or a phone battery $B = 100 - 8h$—tells a complete story if you know which number is the starting value ($b$) and which is the signed rate of change ($m$). Interpreting both accurately (including the $x$-intercept when the tank hits $0$) is one of the highest-frequency skills on Algebra I readiness exams.",

    intuition:
      "Look at $V = 500 - 15t$, where $V$ is gallons of water in a tank after $t$ minutes. Plug in $t = 0$ (the very start): $V = 500 - 15(0) = 500$ gallons—so $b = 500$ is always the **starting amount** at $t = 0$! Now look at the coefficient glued to $t$: $m = -15$. Notice TWO pieces of information inside $-15$: the size ($15$) means $15$ gallons per minute, and the minus sign ($-$) means the water is **draining (decreasing)** by $15$ gallons every minute! Watch out for term order too: even though $500$ was written first, $m$ is ALWAYS the number multiplied by the variable ($-15$), NEVER just whichever number sits first.",

    keyRule: {
      label: "Real-World Meaning of m, b, and the x-Intercept",
      latex: "y = b + mx \\quad|\\quad b = \\text{start at } x = 0,\\quad m = \\text{signed rate per 1 } x,\\quad x\\text{-int} = \\text{when } y = 0",
      summary: "b (the standalone constant) is the starting value at x = 0; m (the coefficient attached to x, WITH its sign!) is the rate of change per unit of x; the x-intercept tells when the quantity hits 0."
    },

    steps: [
      {
        title: "Match m to the variable's coefficient (don't just grab the first number!)",
        body: "In $V = 500 - 15t$, $-15$ is attached to $t$ (so $m = -15$), and $500$ stands alone (so $b = 500$)."
      },
      {
        title: "Translate b with units at input = 0",
        body: "State both the number AND the units: \"At $t = 0$ minutes, the tank starts with $500$ gallons.\""
      },
      {
        title: "Translate m with direction (+ or −) and 'per 1 unit'",
        body: "Keep the negative sign in your sentence: \"The water **decreases** by $15$ gallons **per minute**.\""
      },
      {
        title: "Set output = 0 to find when the quantity runs out (x-intercept)",
        body: "To find when the tank is empty ($V = 0$), solve $0 = 500 - 15t \\implies 15t = 500 \\implies t = 33\\frac{1}{3}$ minutes."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Rate of Change (m) vs. Starting Value (b) in V = 500 − 15t",
      leftTitle: "y-Intercept b = 500",
      rightTitle: "Slope m = −15",
      steps: [
        { leftLatex: "\\text{Standalone constant (no } t\\text{)}", rightLatex: "\\text{Coefficient glued to } t \\text{ (keep the } -\\text{!)}", note: "Spot each role by whether it multiplies t—NOT by which number comes first." },
        { leftLatex: "\\text{Plug } t = 0: \\; V = 500 \\text{ gal}", rightLatex: "\\Delta V / \\Delta t = -15 \\text{ gal/min}", note: "b gives the starting amount at t = 0; m gives the change per 1 minute." },
        { leftLatex: "\\text{\"Starts with 500 gallons\"}", rightLatex: "\\text{\"Drains 15 gallons per minute\"}", note: "Bonus: setting V = 0 gives the x-intercept (when the tank empties)!" }
      ]
    },

    examples: [
      {
        id: "u8s6-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Draining Battery Model)",
        promptText: "A laptop battery's percent charge $B$ after $h$ hours of video is modeled by $B = 96 - 12h$. Interpret $96$, $-12$, and the $h$-intercept.",
        promptLatex: "B = 96 - 12h",
        steps: [
          { latex: "b = 96 \\implies \\text{Starts at } 96\\% \\text{ charge when } h = 0", note: "The standalone constant 96 is the initial battery level." },
          { latex: "m = -12 \\implies \\text{Drops } 12\\% \\text{ per hour}", note: "Keep the minus sign: the battery decreases by 12 percentage points each hour." },
          { latex: "0 = 96 - 12h \\implies h = 8 \\text{ hours}", note: "The h-intercept (8, 0) means the battery runs completely out after 8 hours." }
        ]
      },
      {
        id: "u8s6-ex2",
        mode: "predict",
        label: "Example 2 — Don't Swap m and b When Written as b + mx!",
        promptText: "A rideshare fare is $F = 3.50 + 2.25d$, where $d$ is miles driven. What does $3.50$ represent?",
        promptLatex: "F = 3.50 + 2.25d",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what does 3.50 represent in F = 3.50 + 2.25d?",
              options: [
                {
                  label: "The flat starting pickup fee ($3.50 at d = 0 miles)",
                  correct: true,
                  feedback: "Right! 3.50 has no d attached, so it is the y-intercept (starting fee), while $2.25 is the per-mile rate!"
                },
                {
                  label: "The cost per mile ($3.50/mile)",
                  correct: false,
                  feedback: "Look at which number is multiplied by d: 2.25 is attached to d (rate per mile), while 3.50 is the flat starting fee!"
                }
              ]
            },
            latex: "b = 3.50 \\;(\\text{base fee}), \\qquad m = 2.25 \\;(\\$2.25\\text{ per mile})",
            annotation: "Check at d = 0: F = $3.50 (flat fee before moving 1 mile)."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Grabbing the first number as slope m in y = b − mx",
        wrongLatex: "V = 500 - 15t \\implies m = 500,\\; b = -15",
        rightLatex: "V = 500 - 15t \\implies m = -15,\\; b = 500",
        whyWrong: "Slope $m$ is ALWAYS the coefficient multiplied by the variable ($-15$), regardless of whether $b$ is written first!",
        numericProof: "At $t = 0$, $V = 500$ (starting value $b$). At $t = 1$, $V = 485$ (dropped by $-15$, so $m = -15$)."
      },
      {
        title: "Dropping the negative sign when interpreting a decreasing rate",
        wrongLatex: "V = 500 - 15t \\implies \\text{\"fills by 15 gallons per minute\"}",
        rightLatex: "V = 500 - 15t \\implies \\text{\"drains (decreases) by 15 gallons per minute\"}",
        whyWrong: "The minus sign on $-15$ tells you the direction of change—ignoring it reverses draining into filling!",
        numericProof: "At $t = 10$ min: $V = 500 - 150 = 350$ gal—clearly going DOWN, not up."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Interpreting m and b",
      bullets: [
        "$b$ (standalone constant) = starting value at $x = 0$.",
        "$m$ (coefficient glued to $x$, including its sign!) = rate of change **per 1 unit** of $x$.",
        "$x$-intercept (set $y = 0$) = when the quantity reaches $0$ (empty tank / $\\$0$ balance)."
      ],
      exampleLatex: "V = 500 - 15t \\implies \\text{start } 500\\text{ gal},\\; \\text{drains } 15\\text{ gal/min}"
    }
  };

  // =========================================================================
  // UNIT 9: FORMULA GEOMETRY & DATA (U9.S1–U9.S5)
  // =========================================================================

  LessonsData["U9.S1"] = {
    id: "U9.S1",
    unit: 9,
    title: "Angle Pairs & Triangle Angle Sum",
    estimatedMinutes: 12,
    prereqs: ["U4.S2"],

    whyItMatters:
      "Geometry problems turn visual corner relationships directly into Unit 4 linear equations. Once you know which angle pairs add up to a target total ($90^\\circ$ or $180^\\circ$) and which pairs are equal ($=$), every algebraic angle puzzle solves cleanly—as long as you double-check whether the question asks for $x$ or the angle measure itself!",

    intuition:
      "Four clean relationships handle nearly every angle diagram. **Complementary** angles form a square $90^\\circ$ corner (`C` comes before `S` in the alphabet, just like $90$ comes before $180$!). **Supplementary** angles (or two angles forming a straight line, called a linear pair) add up to $180^\\circ$—and so do the three interior angles of ANY triangle! Meanwhile, **vertical angles** sit directly across an `X` intersection from each other, like open scissors—meaning they are **EQUAL** ($a = b$), NOT adding to $180^\\circ$! Never treat a linear pair like equal vertical angles, and always plug $x$ back in at the end if the problem asks for the actual degree measure.",

    keyRule: {
      label: "Angle-Pair Equation Blueprints",
      latex: "\\text{Comp: } a + b = 90^\\circ \\quad|\\quad \\text{Supp / Triangle: sum} = 180^\\circ \\quad|\\quad \\text{Vertical: } a = b",
      summary: "Match the diagram to its relationship (add to 90°, add to 180°, or set equal), solve the Unit 4 linear equation for x, and check whether you need x or the angle's degrees."
    },

    steps: [
      {
        title: "Identify the geometric relationship from the diagram or keyword",
        body: "Right corner / *complementary* $\\implies$ sum $= 90^\\circ$. Straight line / *supplementary* / *triangle sum* $\\implies$ sum $= 180^\\circ$. Across an X / *vertical* $\\implies$ set equal ($=$)."
      },
      {
        title: "Write the algebraic equation and keep parentheses clean",
        body: "For supplementary angles $(2x + 15)^\\circ$ and $(3x - 5)^\\circ$, write $(2x + 15) + (3x - 5) = 180$."
      },
      {
        title: "Combine same-side like terms and solve for x",
        body: "Combine $5x + 10 = 180 \\implies 5x = 170 \\implies x = 34$."
      },
      {
        title: "Re-read the question: does it want x or the angle measure?",
        body: "If it asks for the angle $(2x + 15)^\\circ$, plug $x = 34$ back in: $2(34) + 15 = 83^\\circ$ (and check $83^\\circ + 97^\\circ = 180^\\circ\\;\\checkmark$!)."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Complementary (90°), Supplementary (180°) & Vertical (=)",
      leftTitle: "Add to 90° or 180°",
      rightTitle: "Vertical Angles (Across X → Equal)",
      steps: [
        { leftLatex: "\\text{Complementary: } \\angle 1 + \\angle 2 = 90^\\circ", rightLatex: "\\text{Vertical angles across X: } \\angle 1 = \\angle 2", note: "C before S (90° before 180°); vertical angles face across an X." },
        { leftLatex: "\\text{Straight line / Triangle: sum} = 180^\\circ", rightLatex: "(4x - 10) = (2x + 30)", note: "Adjacent straight-line angles add to 180°; opposite X angles are EQUAL!" },
        { leftLatex: "(2x+15)+(3x-5)=180 \\implies x=34", rightLatex: "2x = 40 \\implies x = 20 \\implies 70^\\circ", note: "Always verify your final degrees match 90°, 180°, or equal sides!" }
      ]
    },

    examples: [
      {
        id: "u9s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Supplementary Angles + Plug Back In)",
        promptText: "Two supplementary angles measure $(2x + 15)^\\circ$ and $(3x - 5)^\\circ$. Find the measure of the smaller angle:",
        promptLatex: "(2x + 15)^\\circ \\quad \\text{and} \\quad (3x - 5)^\\circ \\text{ (supplementary)}",
        steps: [
          { latex: "(2x + 15) + (3x - 5) = 180", note: "Supplementary angles add up to 180°." },
          { latex: "5x + 10 = 180 \\implies 5x = 170 \\implies x = 34", note: "Combine like terms on the left, subtract 10, and divide by 5." },
          { latex: "2(34) + 15 = 83^\\circ \\quad \\text{vs.} \\quad 3(34) - 5 = 97^\\circ", note: "Plug x = 34 into both angles! Smaller angle is 83° (check: 83° + 97° = 180° ✓)." }
        ]
      },
      {
        id: "u9s1-ex2",
        mode: "predict",
        label: "Example 2 — Don't Confuse Supplementary with Vertical!",
        promptText: "Two angles sit side-by-side along a straight line and measure $(2x + 10)^\\circ$ and $(3x - 20)^\\circ$. Which equation is right?",
        promptLatex: "\\text{Linear pair: } (2x + 10)^\\circ \\text{ and } (3x - 20)^\\circ",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how do adjacent angles on a straight line relate?",
              options: [
                {
                  label: "Set their SUM equal to 180°: (2x + 10) + (3x − 20) = 180",
                  correct: true,
                  feedback: "Right! A straight line measures 180°, so a linear pair is ALWAYS supplementary (adds to 180°)."
                },
                {
                  label: "Set them EQUAL: 2x + 10 = 3x − 20",
                  correct: false,
                  feedback: "Trap! Setting angles equal only works for VERTICAL angles across an X (or congruent angles)—side-by-side angles on a line add to 180°!"
                }
              ]
            },
            latex: "5x - 10 = 180 \\implies 5x = 190 \\implies x = 38",
            annotation: "Check degrees: 2(38) + 10 = 86° and 3(38) − 20 = 94°, and 86° + 94° = 180° ✓!"
          }
        ]
      }
    ],

    traps: [
      {
        title: "Setting adjacent straight-line angles equal instead of summing to 180°",
        wrongLatex: "2x + 10 = 3x - 20 \\implies x = 30",
        rightLatex: "(2x + 10) + (3x - 20) = 180 \\implies x = 38",
        whyWrong: "Side-by-side angles along a straight line form $180^\\circ$ together—they do NOT have to be equal to each other!",
        numericProof: "If $x = 30$, the angles are $70^\\circ$ and $70^\\circ$, which only add to $140^\\circ \\neq 180^\\circ$!"
      },
      {
        title: "Stopping at x when the question asks for the angle measure",
        wrongLatex: "x = 34 \\implies \\text{answer is } 34^\\circ",
        rightLatex: "x = 34 \\implies 2(34) + 15 = 83^\\circ",
        whyWrong: "$x$ is just the unknown piece inside the algebra expression—always re-read the prompt to see if it asks for $x$ or the angle itself.",
        numericProof: "$34^\\circ + 97^\\circ = 131^\\circ \\neq 180^\\circ$, while $83^\\circ + 97^\\circ = 180^\\circ\\;\\checkmark$."
      }
    ],

    errorDebugger: {
      id: "u9s1-err1",
      promptLatex: "\\text{Vertical angles measure } (4x - 10)^\\circ \\text{ and } (2x + 30)^\\circ.\\;\\text{Find } x.",
      lines: [
        { latex: "(4x - 10) + (2x + 30) = 180", isError: true },
        { latex: "6x + 20 = 180", isError: false },
        { latex: "6x = 160 \\implies x = \\frac{80}{3}", isError: false }
      ],
      diagnoses: [
        { label: "Set vertical angles to sum to $180^\\circ$ instead of setting them EQUAL ($4x - 10 = 2x + 30$)", correct: true },
        { label: "Combined $4x + 2x$ as $6x$ incorrectly", correct: false },
        { label: "Combined $-10 + 30$ as $+20$ incorrectly", correct: false }
      ],
      testValue: {
        varName: "x",
        value: 20,
        originalResult: "70° = 70°",
        brokenResult: "96.7° ≠ 83.3°",
        note: "Vertical angles across an X must be EQUAL! At $x = 20$, both angles equal $70^\\circ$ ($70^\\circ = 70^\\circ\\;\\checkmark$), whereas $x = \\frac{80}{3}$ gives $96.7^\\circ \\neq 83.3^\\circ$."
      },
      fixedLatex: "4x - 10 = 2x + 30 \\implies 2x = 40 \\implies x = 20 \\;(70^\\circ \\text{ each})"
    },
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Angle Pairs & Triangles",
      bullets: [
        "**Complementary** = $90^\\circ$ sum; **Supplementary** / **Straight Line** / **Triangle** = $180^\\circ$ sum.",
        "**Vertical angles** (opposite across an X) are **equal** ($a = b$).",
        "Always check whether the prompt asks for $x$ or for the actual angle measure in degrees."
      ],
      exampleLatex: "(2x + 15) + (3x - 5) = 180 \\implies 5x + 10 = 180 \\implies x = 34"
    }
  };

  LessonsData["U9.S2"] = {
    id: "U9.S2",
    unit: 9,
    title: "Perimeter, Area & Circles (Exact π & Reverse Formulas)",
    estimatedMinutes: 14,
    prereqs: ["U4.S5", "U7.S1"],

    whyItMatters:
      "Geometry formulas are just Unit 4 literal equations attached to shapes. Two habits keep every score clean without a calculator: always cut a given diameter $d$ in half ($r = d \\div 2$) before touching $\\pi r^2$, and leave circle answers exact in terms of $\\pi$ (like $25\\pi$) instead of multiplying by $3.14$.",

    intuition:
      "Keep perimeter and area completely separate: **perimeter/circumference** is the fence walking AROUND the outside edge ($1$D units like $\\text{cm}$), while **area** is the carpet filling the INSIDE flat space ($2$D square units like $\\text{cm}^2$). For circles, $C = 2\\pi r = \\pi d$ and $A = \\pi r^2$. Notice the #1 trap: if a circle gives diameter $d = 10$, **CUT IT IN HALF FIRST** to get radius $r = 5$! Plugging $d = 10$ into $\\pi r^2$ gives $100\\pi$—**FOUR TIMES** too big because $(2r)^2 = 4r^2$! And for reverse-formula questions (like \"a triangle has area $24$ and base $8$; find its height $h$\"), plug into $A = \\frac{1}{2}bh$ and solve the linear equation: $24 = 4h \\implies h = 6$.",

    keyRule: {
      label: "2D Area, Exact-π Circle Formulas & Diameter Check",
      latex: "A_{\\triangle} = \\frac{1}{2}bh, \\qquad A_{\\circ} = \\pi r^2, \\qquad C = 2\\pi r = \\pi d \\qquad (\\text{ALWAYS } r = d \\div 2)",
      summary: "If given a circle's diameter d, cut it in half (r = d ÷ 2) FIRST. Leave circle answers exact in terms of π, and use Unit 4 inverse steps when solving backward for a missing dimension."
    },

    steps: [
      {
        title: "Match Perimeter (around outside) vs. Area (inside surface)",
        body: "Add all boundary sides for perimeter; multiply base and height dimensions (with $\\frac{1}{2}$ for triangles, $\\frac{1}{2}(b_1 + b_2)h$ for trapezoids) for area."
      },
      {
        title: "Check EVERY circle diagram for Diameter d vs. Radius r",
        body: "Does the segment go ALL the way across through the center ($d$) or halfway from center to edge ($r$)? If $d$ is given, write $r = d \\div 2$ on your paper before plugging into $A = \\pi r^2$."
      },
      {
        title: "Square r first and write exact answers as kπ",
        body: "For $r = 5$, $A = \\pi(5)^2 = 25\\pi$. Write the coefficient in front of $\\pi$ without rounding to $3.14$."
      },
      {
        title: "Solve reverse-formula problems like Unit 4 equations",
        body: "For a triangle with $A = 30$ and $b = 12$: $30 = \\frac{1}{2}(12)h \\implies 30 = 6h \\implies h = 5$."
      }
    ],

    microLabId: "U9.M2",
    microLabMission: 0,
    contrastCard: null,

    examples: [
      {
        id: "u9s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Circle Area from Diameter)",
        promptText: "A circle has a **diameter** of $d = 10\\text{ cm}$. Find its exact area and circumference in terms of $\\pi$:",
        promptLatex: "d = 10\\text{ cm} \\implies A = \\text{?},\\; C = \\text{?}",
        steps: [
          { latex: "r = \\frac{d}{2} = \\frac{10}{2} = 5\\text{ cm}", note: "Cut the diameter in half immediately to find the radius r = 5." },
          { latex: "A = \\pi r^2 = \\pi(5)^2 = 25\\pi\\text{ cm}^2", note: "Square r = 5 first, leaving π exact." },
          { latex: "C = \\pi d = 10\\pi\\text{ cm}", note: "Circumference uses 2πr = πd, giving 10π cm." }
        ]
      },
      {
        id: "u9s2-ex2",
        mode: "predict",
        label: "Example 2 — Don't Plug Diameter Directly into πr²!",
        promptText: "A circular pizza pan has diameter $14\\text{ in}$. Find its exact area in terms of $\\pi$:",
        promptLatex: "d = 14\\text{ in} \\implies A = \\pi r^2",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what is the exact area of a circle with diameter 14?",
              options: [
                {
                  label: "49π in² (halve d = 14 to r = 7 first, then 7²π = 49π)",
                  correct: true,
                  feedback: "Right! Radius is 7, so A = π(7)² = 49π in²."
                },
                {
                  label: "196π in² (14²π)",
                  correct: false,
                  feedback: "Trap! 14 is the full diameter, NOT the radius—squaring 14 makes the area 4× too large!"
                }
              ]
            },
            latex: "r = 7 \\implies A = \\pi(7)^2 = 49\\pi\\text{ in}^2",
            annotation: "Always halve d first: r = 7, then r² = 49."
          }
        ]
      },
      {
        id: "u9s2-ex3",
        mode: "predict",
        label: "Example 3 — Reverse Formula for Missing Triangle Height",
        promptText: "A triangle has area $A = 36\\text{ cm}^2$ and base $b = 8\\text{ cm}$. Find its height $h$:",
        promptLatex: "36 = \\frac{1}{2}(8)h",
        steps: [
          {
            decision: {
              question: "How do you solve 36 = (1/2)(8)h for h?",
              options: [
                {
                  label: "Simplify (1/2)(8) = 4, then divide 36 ÷ 4 to get h = 9 cm",
                  correct: true,
                  feedback: "Right! 36 = 4h → h = 9 cm. Check: (1/2)(8)(9) = 36 ✓!"
                },
                {
                  label: "Divide 36 ÷ 8 = 4.5 cm (forgetting the 1/2)",
                  correct: false,
                  feedback: "A triangle's area is HALF of base × height! Don't drop the 1/2 in A = (1/2)bh."
                }
              ]
            },
            latex: "36 = 4h \\implies h = 9\\text{ cm}",
            annotation: "Check: (1/2)(8)(9) = 36 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Plugging diameter d directly into r in A = πr²",
        wrongLatex: "d = 10 \\implies A = \\pi(10)^2 = 100\\pi",
        rightLatex: "d = 10 \\implies r = 5 \\implies A = \\pi(5)^2 = 25\\pi",
        whyWrong: "Because $r$ gets SQUARED, using $d = 2r$ makes your answer $2^2 = 4\\times$ too big!",
        numericProof: "Compare: $100\\pi$ is $4\\times$ larger than the true area $25\\pi$!"
      },
      {
        title: "Forgetting the 1/2 in triangle area A = (1/2)bh",
        wrongLatex: "b = 8,\\; h = 9 \\implies A = 8 \\cdot 9 = 72",
        rightLatex: "b = 8,\\; h = 9 \\implies A = \\frac{1}{2}(8)(9) = 36",
        whyWrong: "Any triangle is exactly HALF of the matching rectangle with base $b$ and height $h$.",
        numericProof: "An $8 \\times 9$ rectangle has area $72$; cutting it diagonally in half leaves two triangles of area $36$ each."
      }
    ],

    errorDebugger: {
      id: "u9s2-err1",
      promptLatex: "\\text{Find the exact area of a circle with diameter } d = 10\\text{ cm}.",
      lines: [
        { latex: "A = \\pi r^2", isError: false },
        { latex: "A = \\pi(10)^2", isError: true },
        { latex: "A = 100\\pi\\text{ cm}^2", isError: false }
      ],
      diagnoses: [
        { label: "Plugged the full diameter $d = 10$ directly into $r$ instead of halving first ($r = 5$)", correct: true },
        { label: "Used the circumference formula instead of the area formula", correct: false },
        { label: "Squared $10$ incorrectly", correct: false }
      ],
      testValue: {
        varName: "r",
        value: 5,
        originalResult: "25π cm²",
        brokenResult: "100π cm²",
        note: "With $r = d \\div 2 = 5$, true area is $\\pi(5)^2 = 25\\pi\\text{ cm}^2$. Plugging $d = 10$ gave $100\\pi\\text{ cm}^2$ ($4\\times$ too large!)."
      },
      fixedLatex: "r = \\frac{10}{2} = 5 \\implies A = \\pi(5)^2 = 25\\pi\\text{ cm}^2"
    },
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: 2D Area & Circles",
      bullets: [
        "Always halve diameter first: $r = d \\div 2$, then leave circle answers exact in $\\pi$ ($A = \\pi r^2$).",
        "Triangle area: $A = \\frac{1}{2}bh$; Trapezoid area: $A = \\frac{1}{2}(b_1 + b_2)h$.",
        "Reverse formulas: plug known numbers into the formula and solve like a Unit 4 equation."
      ],
      exampleLatex: "d = 10 \\implies r = 5 \\implies A = \\pi(5)^2 = 25\\pi"
    }
  };

  LessonsData["U9.S3"] = {
    id: "U9.S3",
    unit: 9,
    title: "Volume of Prisms & Cylinders (Exact π & Missing Height)",
    estimatedMinutes: 12,
    prereqs: ["U4.S5", "U9.S2"],

    whyItMatters:
      "Every prism and cylinder follows one universal idea: take the flat area of the base ($B$) and stack it up to height ($h$), so $V = B \\cdot h$. Watching for diameters ($r = d \\div 2$), keeping cylinder volumes exact in terms of $\\pi$, and solving backward for a missing height $h$ brings together Unit 4 and Unit 9 cleanly.",

    intuition:
      "Picture stacking identical coins on top of a flat circular base: one coin has area $B = \\pi r^2$, and stacking them $h$ units high gives total volume $V = \\pi r^2 h$. For a rectangular box (prism), the base is a rectangle ($B = l \\cdot w$), so stacking it $h$ high gives $V = lwh$. Just like circles in `U9.S2`, watch two traps on cylinders: first, ALWAYS halve the diameter $d$ to get radius $r$ BEFORE squaring; second, remember $r^2$ means $r \\times r$, NOT $2 \\times r$! And if a question gives you the volume (like $V = 45\\pi$ with $r = 3$) and asks for the missing height $h$, plug in and cancel $\\pi$ from both sides: $45\\pi = 9\\pi h \\implies h = 5$!",

    keyRule: {
      label: "Universal Stacking Volume Formula",
      latex: "V = B \\cdot h \\qquad | \\qquad V_{\\text{prism}} = lwh \\qquad | \\qquad V_{\\text{cyl}} = \\pi r^2 h \\;(\\text{exact in } \\pi)",
      summary: "Halve diameter to get radius r FIRST for cylinders, square r carefully (r · r), multiply by height h, and leave cylinder volume exact as kπ."
    },

    steps: [
      {
        title: "Choose prism (lwh) vs. cylinder (πr²h)",
        body: "Box with rectangular faces $\\implies V = lwh$. Circular base stacked straight up $\\implies V = \\pi r^2 h$."
      },
      {
        title: "If given a cylinder's diameter d, halve it to r FIRST",
        body: "For $d = 6\\text{ in}$ and $h = 5\\text{ in}$, write $r = 6 \\div 2 = 3\\text{ in}$ before touching the formula."
      },
      {
        title: "Square r first (GEMS!), then multiply by h and keep π exact",
        body: "$V = \\pi(3)^2(5) = \\pi(9)(5) = 45\\pi\\text{ in}^3$ (cubic units for 3D volume)."
      },
      {
        title: "For missing height h, plug in and divide both sides",
        body: "Given $V = 72\\pi$ and $r = 3$: $72\\pi = \\pi(9)h \\implies \\frac{72\\pi}{9\\pi} = h \\implies h = 8$."
      }
    ],

    microLabId: "U9.M2",
    microLabMission: 1,
    contrastCard: null,

    examples: [
      {
        id: "u9s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Cylinder Given Diameter)",
        promptText: "A cylindrical can has a **diameter** of $d = 6\\text{ cm}$ and a height of $h = 5\\text{ cm}$. Find its exact volume in terms of $\\pi$:",
        promptLatex: "d = 6,\\; h = 5 \\implies V = \\text{?}",
        steps: [
          { latex: "r = \\frac{d}{2} = \\frac{6}{2} = 3\\text{ cm}", note: "Always cut diameter in half to get the radius r = 3 first." },
          { latex: "V = \\pi r^2 h = \\pi(3)^2(5) = 45\\pi\\text{ cm}^3", note: "Square r = 3 first (9), multiply by h = 5 (45), and keep π exact." }
        ]
      },
      {
        id: "u9s3-ex2",
        mode: "predict",
        label: "Example 2 — Finding Missing Height h from Exact-π Volume",
        promptText: "A cylinder has volume $V = 80\\pi\\text{ in}^3$ and radius $r = 4\\text{ in}$. Find its height $h$:",
        promptLatex: "80\\pi = \\pi(4)^2 h",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what is the height h when 80π = π(4)²h?",
              options: [
                {
                  label: "h = 5 in (since 4² = 16, and 80π ÷ 16π = 5)",
                  correct: true,
                  feedback: "Right! π cancels from both sides: 80 = 16h → h = 5 in."
                },
                {
                  label: "h = 10 in (since 2 · 4 = 8, and 80 ÷ 8 = 10)",
                  correct: false,
                  feedback: "Watch the exponent! 4² means 4 · 4 = 16, NOT 4 · 2 = 8!"
                }
              ]
            },
            latex: "80\\pi = 16\\pi h \\implies h = \\frac{80\\pi}{16\\pi} = 5\\text{ in}",
            annotation: "Divide both sides by 16π (both 16 and π cancel!). Check: π(4)²(5) = 80π ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Using diameter d instead of radius r in cylinder volume",
        wrongLatex: "d = 6,\\; h = 5 \\implies V = \\pi(6)^2(5) = 180\\pi",
        rightLatex: "d = 6 \\implies r = 3 \\implies V = \\pi(3)^2(5) = 45\\pi",
        whyWrong: "Just like circle area, plugging diameter into $r^2$ makes the volume $4\\times$ too big!",
        numericProof: "$180\\pi$ is $4\\times$ larger than the true cylinder volume $45\\pi$."
      },
      {
        title: "Computing r² as 2r instead of r · r",
        wrongLatex: "r = 4,\\; h = 5 \\implies \\pi(4)^2(5) = \\pi(8)(5) = 40\\pi",
        rightLatex: "r = 4,\\; h = 5 \\implies \\pi(4)^2(5) = \\pi(16)(5) = 80\\pi",
        whyWrong: "$4^2$ means $4 \\times 4 = 16$, NOT $4 \\times 2 = 8$!",
        numericProof: "Check: a $4\\text{-unit}$ square base holds $16$ unit tiles, not $8$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Volume of Prisms & Cylinders",
      bullets: [
        "Rectangular prism: $V = lwh$. Cylinder: $V = \\pi r^2 h$ (leave exact in $\\pi$).",
        "Check for diameter $d$: ALWAYS cut in half ($r = d \\div 2$) BEFORE squaring.",
        "To find missing height $h$, plug in known values and divide both sides by $l w$ or $\\pi r^2$."
      ],
      exampleLatex: "d = 6,\\; h = 5 \\implies r = 3 \\implies V = \\pi(3)^2(5) = 45\\pi"
    }
  };

  LessonsData["U9.S4"] = {
    id: "U9.S4",
    unit: 9,
    title: "Pythagorean Theorem: Triples, Missing Legs & Exact Radicals",
    estimatedMinutes: 14,
    prereqs: ["U4.S2", "U7.S3", "U7.S4"],

    whyItMatters:
      "In any right triangle, $a^2 + b^2 = c^2$ links all three side lengths together—used for ladder distances, diagonal shortcuts, and coordinate distance in high school geometry. One single first step decides whether you get the answer right or completely backward: ALWAYS lock the hypotenuse $c$ (across from the $90^\\circ$ corner) into the $c$ slot FIRST!",

    intuition:
      "Never blindly plug the two given numbers into $a$ and $b$! First find the $90^\\circ$ square corner and look **straight across** from it—that longest slanted side is ALWAYS $c$ (the hypotenuse), and it ALWAYS sits alone on the right side of $a^2 + b^2 = c^2$. When finding $c$ (given two legs like $3$ and $4$), you ADD: $3^2 + 4^2 = c^2 \\implies 25 = c^2 \\implies c = 5$. When you are ALREADY given $c$ and one leg (like $a = 5, c = 13$), you MUST **subtract**: $5^2 + b^2 = 13^2 \\implies 25 + b^2 = 169 \\implies b^2 = 144 \\implies b = 12$! Know the four classic triples cold—$(3,4,5)$, $(5,12,13)$, $(8,15,17)$, $(7,24,25)$—and if the square root is not clean, simplify it with Unit 7 (`U7.S4`) into an exact radical like $\\sqrt{45} = 3\\sqrt{5}$!",

    keyRule: {
      label: "Lock c Across from 90° First!",
      latex: "a^2 + b^2 = c^2 \\qquad (c = \\text{longest side ACROSS from the } 90^\\circ \\text{ corner})",
      summary: "Lock the side opposite 90° into slot c first. Missing c → add squares and take √. Missing leg (a or b) → subtract c² − leg² and take √. Don't forget the final square root!"
    },

    steps: [
      {
        title: "Lock slot c FIRST (across from the 90° corner)",
        body: "Find the square $90^\\circ$ mark; the two sides touching it are legs ($a, b$), and the side ACROSS from it is ALWAYS hypotenuse $c$."
      },
      {
        title: "Plug known numbers into their locked slots in a² + b² = c²",
        body: "If $c$ is known (e.g., $13$), put it on the right: $5^2 + b^2 = 13^2$ (NEVER $5^2 + 13^2 = b^2$!)."
      },
      {
        title: "Square first (never split √ across +!), then add or subtract",
        body: "Compute squares individually, then add (when solving for $c$) or subtract $c^2 - a^2$ (when solving for a leg)."
      },
      {
        title: "Take the final square root (and simplify if non-triple)",
        body: "Never stop at $c^2 = 25$! Take $\\sqrt{25} = 5$, or simplify non-triples via `U7.S4`: $c = \\sqrt{40} = \\sqrt{4 \\cdot 10} = 2\\sqrt{10}$."
      }
    ],

    microLabId: "U9.M1",
    contrastCard: null,

    examples: [
      {
        id: "u9s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Missing Leg Triple 5-?-13)",
        promptText: "A right triangle has one leg of length $5$ and a **hypotenuse** of length $13$. Find the missing leg $b$:",
        promptLatex: "a = 5,\\; c = 13 \\implies b = \\text{?}",
        steps: [
          { latex: "5^2 + b^2 = 13^2", note: "Lock hypotenuse c = 13 across from 90° on the RIGHT side." },
          { latex: "25 + b^2 = 169 \\implies b^2 = 144", note: "Square both numbers first, then subtract 25 from 169." },
          { latex: "b = \\sqrt{144} = 12", note: "Take the final square root! Notice the classic (5, 12, 13) triple." }
        ]
      },
      {
        id: "u9s4-ex2",
        mode: "predict",
        label: "Example 2 — Adding vs. Subtracting on a Ladder Word Problem",
        promptText: "A $13\\text{-ft}$ ladder leans against a wall, reaching $12\\text{ ft}$ high. Which equation finds the base distance $x$?",
        promptLatex: "\\text{Ladder (slanted)} = 13,\\; \\text{Wall height} = 12",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, where does the 13-ft slanted ladder go in a² + b² = c²?",
              options: [
                {
                  label: "x² + 12² = 13² (the slanted ladder sits across from the 90° ground-wall corner, so c = 13)",
                  correct: true,
                  feedback: "Right! The ladder is the hypotenuse (c = 13), so subtract: x² = 169 − 144 = 25 → x = 5 ft!"
                },
                {
                  label: "12² + 13² = x²",
                  correct: false,
                  feedback: "Check size: if x² = 144 + 169 = 313, the base distance (≈ 17.7 ft) would be LONGER than the 13-ft ladder—impossible!"
                }
              ]
            },
            latex: "x^2 + 144 = 169 \\implies x^2 = 25 \\implies x = 5\\text{ ft}",
            annotation: "Notice the (5, 12, 13) triple: the leg 5 ft is shorter than the 13-ft hypotenuse ✓."
          }
        ]
      },
      {
        id: "u9s4-ex3",
        mode: "predict",
        label: "Example 3 — Exact Simplified Radical Hypotenuse",
        promptText: "A right triangle has legs $a = 3$ and $b = 6$. Find the exact length of hypotenuse $c$:",
        promptLatex: "3^2 + 6^2 = c^2",
        steps: [
          {
            decision: {
              question: "When c² = 9 + 36 = 45, what is the exact simplified value of c?",
              options: [
                {
                  label: "3√5 (split √45 = √(9 · 5) = 3√5)",
                  correct: true,
                  feedback: "Right! 9 is the largest perfect square inside 45, giving 3√5."
                },
                {
                  label: "45 (or 3 + 6 = 9)",
                  correct: false,
                  feedback: "Don't forget to take the square root of 45 (and never split √(3² + 6²) into 3 + 6)!"
                }
              ]
            },
            latex: "c = \\sqrt{45} = \\sqrt{9 \\cdot 5} = 3\\sqrt{5}",
            annotation: "Extract the largest square factor 9 to leave √5 exact (between 6 and 7)."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Adding squares when given the hypotenuse c (missing-leg problem)",
        wrongLatex: "\\text{Hypotenuse } 13,\\text{ leg } 12 \\implies x^2 = 12^2 + 13^2 = 313",
        rightLatex: "x^2 + 12^2 = 13^2 \\implies x^2 = 169 - 144 = 25 \\implies x = 5",
        whyWrong: "Hypotenuse $c$ MUST be the longest side of the triangle—a leg can NEVER be longer than $c$!",
        numericProof: "$\\sqrt{313} \\approx 17.7 > 13$ is impossible for a leg; meanwhile $(5, 12, 13)$ gives $25 + 144 = 169 = 13^2\\;\\checkmark$."
      },
      {
        title: "Stopping at c² and forgetting the final square root",
        wrongLatex: "3^2 + 4^2 = 9 + 16 = 25 \\implies c = 25",
        rightLatex: "c^2 = 25 \\implies c = \\sqrt{25} = 5",
        whyWrong: "$a^2 + b^2$ equals $c^2$ (area of the square on $c$), NOT the side length $c$ itself!",
        numericProof: "Can sides $3$ and $4$ form a triangle with third side $25$? No—$3 + 4 = 7 < 25$! The third side MUST be $5$."
      }
    ],

    errorDebugger: {
      id: "u9s4-err1",
      promptLatex: "\\text{Right triangle with hypotenuse } 13 \\text{ and one leg } 12.\\text{ Find missing leg } x.",
      lines: [
        { latex: "12^2 + 13^2 = x^2", isError: true },
        { latex: "144 + 169 = x^2", isError: false },
        { latex: "x = \\sqrt{313}", isError: false }
      ],
      diagnoses: [
        { label: "Plugged hypotenuse 13 into leg slot b instead of locking c = 13 on the right side", correct: true },
        { label: "Squared 12 or 13 incorrectly", correct: false },
        { label: "Added 144 + 169 incorrectly", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "x = 5 (< 13)", brokenResult: "x = √313 ≈ 17.7 (> 13!)", note: "A leg can NEVER be longer than the hypotenuse 13! Locking c = 13 gives x² + 12² = 13² → x² = 25 → x = 5." },
      fixedLatex: "x^2 + 12^2 = 13^2 \\implies x^2 = 25 \\implies x = 5"
    },

    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Pythagorean Theorem",
      bullets: [
        "Lock hypotenuse $c$ (side ACROSS from the $90^\\circ$ corner) into $a^2 + b^2 = c^2$ FIRST.",
        "Finding $c$ $\\implies$ add squares; finding a missing leg $\\implies$ subtract $c^2 - \\text{leg}^2$.",
        "Always take the final $\\sqrt{\\phantom{x}}$ (and know triples $(3,4,5)$, $(5,12,13)$, $(8,15,17)$, $(7,24,25)$)."
      ],
      exampleLatex: "5^2 + b^2 = 13^2 \\implies b^2 = 169 - 25 = 144 \\implies b = 12"
    }
  };

  LessonsData["U9.S5"] = {
    id: "U9.S5",
    unit: 9,
    title: "Mean, Median, Mode, Range & Missing-Value Mean",
    estimatedMinutes: 13,
    prereqs: ["U4.S1"],

    whyItMatters:
      "Data summaries appear everywhere from quiz averages to science labs. Mastering two key habits—**ALWAYS sorting a list from least to greatest before finding the median**, and multiplying the target mean by the TOTAL number of scores (including the unknown $x$)—makes both data analysis and \"what score do I need on the next test?\" problems effortless.",

    intuition:
      "Each center and spread measure answers a slightly different question. The **Mean** (average) adds every number and divides equally by how many there are—so a single huge or tiny outlier pulls the Mean strongly toward itself. The **Median** is the exact middle position AFTER you sort the data from smallest to largest—ignoring outliers! Test $\\{14, 5, 22, 8, 11\\}$: unsorted, $22$ looks like the middle, yet $22$ is actually the BIGGEST number in the set! Sorting gives $\\{5, 8, 11, 14, 22\\}$, revealing the true Median = $11$. Finally, for missing-score problems like \"three tests are $78, 84, 90$; what $4$th score gives a mean of $85$?\": multiply $85$ by $4$ total tests ($340$), then subtract $78 + 84 + 90 = 252$ to find $x = 88$!",

    keyRule: {
      label: "Sort First for Median & Total-Count Rule for Missing Mean",
      latex: "\\text{Median: SORT first!} \\qquad | \\qquad \\frac{\\text{Sum of known} + x}{n_{\\text{total}}} = \\text{Target Mean} \\implies \\text{Total} = n_{\\text{total}} \\cdot \\text{Mean}",
      summary: "Always sort smallest to largest before finding the Median (or Range = Max − Min). On missing-score mean problems, multiply Target Mean by the TOTAL count including x."
    },

    steps: [
      {
        title: "Sort the data from smallest to largest FIRST",
        body: "Rewrite the numbers in increasing order before touching anything. That immediately exposes the **Median** (middle value) and **Range** ($\\text{Max} - \\text{Min}$)."
      },
      {
        title: "Handle odd vs. even counts cleanly for Median",
        body: "If there is an odd count of values, pick the single center number. If there is an even count (two middle numbers), average those two middle numbers."
      },
      {
        title: "Find Mean by summing all values and dividing by the count n",
        body: "Double-check your sum carefully, and remember **Mode** is the value that appears most often (there can be none, one, or more than one)."
      },
      {
        title: "For missing-score mean problems, multiply Target Mean by TOTAL count",
        body: "If you have $3$ tests and want the average of all $4$ tests to equal $85$, write $\\frac{78 + 84 + 90 + x}{4} = 85 \\implies 252 + x = 340 \\implies x = 88$."
      }
    ],

    microLabId: "U9.M3",
    contrastCard: null,

    examples: [
      {
        id: "u9s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Sorting First + Outlier Effect)",
        promptText: "Find the **Mean**, **Median**, and **Range** of $\\{14, 5, 22, 8, 11\\}$:",
        promptLatex: "\\{14,\\; 5,\\; 22,\\; 8,\\; 11\\}",
        steps: [
          { latex: "\\text{Sorted: } \\{5,\\; 8,\\; 11,\\; 14,\\; 22\\}", note: "Step 1: ALWAYS sort from smallest to largest before reading the median or range!" },
          { latex: "\\text{Median} = 11, \\qquad \\text{Range} = 22 - 5 = 17", note: "11 sits cleanly in the middle (NOT 22!); Range = largest minus smallest." },
          { latex: "\\text{Mean} = \\frac{5 + 8 + 11 + 14 + 22}{5} = \\frac{60}{5} = 12", note: "Sum all 5 values (60) and divide by 5." }
        ]
      },
      {
        id: "u9s5-ex2",
        mode: "predict",
        label: "Example 2 — Missing-Score Mean Equation",
        promptText: "Your first three quiz scores are $78, 84$, and $90$. What score $x$ on the **4th quiz** gives you a Mean of $85$?",
        promptLatex: "\\frac{78 + 84 + 90 + x}{4} = 85",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what total sum do ALL FOUR quizzes need for an average of 85?",
              options: [
                {
                  label: "340 (multiply 85 by ALL 4 quizzes, including the unknown 4th quiz x)",
                  correct: true,
                  feedback: "Right! 4 quizzes averaging 85 need 4 × 85 = 340 total points."
                },
                {
                  label: "255 (multiply 85 by the 3 known quizzes)",
                  correct: false,
                  feedback: "Careful! Your new average covers 4 quizzes total—multiplying by 3 leaves only 255 − 252 = 3 points for the 4th quiz!"
                }
              ]
            },
            latex: "78 + 84 + 90 + x = 4(85) = 340",
            annotation: "Multiply both sides by 4 (the total count of quizzes)."
          },
          {
            latex: "252 + x = 340 \\implies x = 88",
            annotation: "Subtract 252 from 340: you need an 88. Check: (78 + 84 + 90 + 88)/4 = 340/4 = 85 ✓."
          }
        ]
      },
      {
        id: "u9s5-ex3",
        mode: "predict",
        label: "Example 3 — Even-Count Median",
        promptText: "Find the Median of the sorted set $\{12, 16, 20, 24, 30, 42\}$:",
        promptLatex: "\\{12,\\; 16,\\; 20,\\; 24,\\; 30,\\; 42\\}",
        steps: [
          {
            decision: {
              question: "Because there are 6 numbers (even count), how do you find the Median?",
              options: [
                {
                  label: "Average the two middle numbers (20 and 24): (20 + 24) ÷ 2 = 22",
                  correct: true,
                  feedback: "Right! Halfway between 20 and 24 is 22."
                },
                {
                  label: "Pick 20 (or 24) alone",
                  correct: false,
                  feedback: "With an even count of items, no single number sits in the middle—average the middle pair!"
                }
              ]
            },
            latex: "\\text{Median} = \\frac{20 + 24}{2} = 22",
            annotation: "Notice the outlier 42 did NOT pull the Median away from 22!"
          }
        ]
      }
    ],

    traps: [
      {
        title: "Picking the middle position of an UNSORTED list as the Median",
        wrongLatex: "\\{14, 5, 22, 8, 11\\} \\implies \\text{Median} = 22",
        rightLatex: "\\text{Sort: } \\{5, 8, 11, 14, 22\\} \\implies \\text{Median} = 11",
        whyWrong: "Median means the middle value in **numerical order**, NOT whatever happened to be typed in the middle spot.",
        numericProof: "$22$ is actually the MAXIMUM of the dataset—half the numbers are NOT greater than $22$!"
      },
      {
        title: "Dividing by the count of KNOWN scores (n − 1) on a missing-value mean",
        wrongLatex: "\\frac{78 + 84 + 90 + x}{3} = 85 \\implies x = 3",
        rightLatex: "\\frac{78 + 84 + 90 + x}{4} = 85 \\implies x = 88",
        whyWrong: "Because $x$ adds a 4th score to the numerator, the denominator MUST be $4$ (including $x$), not $3$!",
        numericProof: "If your 4th score were $3$, your average $(78 + 84 + 90 + 3)/4 = 63.75$—definitely NOT $85$!"
      }
    ],

    errorDebugger: null,
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Center, Spread & Missing-Value Mean",
      bullets: [
        "ALWAYS sort from smallest to largest FIRST to find Median and Range ($\\text{Max} - \\text{Min}$).",
        "Even count of values? Average the two middle numbers for the Median.",
        "Missing-score mean: multiply Target Mean by the **TOTAL** count (including $x$), then subtract known scores."
      ],
      exampleLatex: "\\frac{78 + 84 + 90 + x}{4} = 85 \\implies 252 + x = 340 \\implies x = 88"
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
