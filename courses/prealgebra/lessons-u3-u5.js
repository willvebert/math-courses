/**
 * lessons-u3-u5.js — Units 3, 4, and 5 Self-Study Lessons (16 sub-skills)
 * Batch B: Full textbook-quality lessons for Unit 3 (5 skills: U3.S1–U3.S5).
 * Units 4–5 legacy stub metadata is preserved temporarily in LessonsData.units[4..5].skills until Batch C.
 */
(function (global) {
  "use strict";

  const LessonsData = (global.LessonsData = global.LessonsData || {});

  // =========================================================================
  // UNIT 3: ALGEBRAIC EXPRESSIONS & STRUCTURE (U3.S1–U3.S5)
  // =========================================================================

  LessonsData["U3.S1"] = {
    id: "U3.S1",
    unit: 3,
    title: "Evaluating Expressions with Negative & Fractional Inputs",
    estimatedMinutes: 11,
    prereqs: ["U1.S4", "U1.S5", "U2.S2"],

    whyItMatters:
      "Evaluating an expression means plugging a given number into a variable's slot and computing the value cleanly. This is how you check every equation solution in Unit 4, verify every inequality in Unit 5, and plot points on a line in Unit 8. One simple habit—wrapping EVERY substituted number in parentheses—eliminates almost all sign-substitution errors.",

    intuition:
      "Think of a variable like $x$ as an empty box waiting to hold a value. When you evaluate $x^2$ at $x = -3$, the ENTIRE value $-3$ goes inside the box: $(-3)^2 = (-3)(-3) = +9$. Now compare that to $-x^2$ at $x = -3$: there is ALREADY a minus sign sitting outside the box! Putting $-3$ inside parentheses gives $-(-3)^2$. By GEMS, you square $(-3)^2 = 9$ first and THEN apply the waiting outside minus sign, landing on $-9$. Without parentheses, $-x^2$ and $x^2$ blur together—parentheses make the exact structure impossible to misread.",

    keyRule: {
      label: "The Parentheses-First Substitution Rule",
      latex: "\\text{Replace } x \\text{ with } (\\text{value}) \\implies -x^2 \\text{ at } x = -3 \\text{ is } -(-3)^2 = -(9) = -9",
      summary: "Before computing anything, replace every variable letter with empty parentheses (), drop the number inside, and follow GEMS strictly."
    },

    steps: [
      {
        title: "Rewrite the expression with empty parentheses for each variable",
        body: "For $2x^2 - 5x$ at $x = -3$, write $2(\\;\\;)^2 - 5(\\;\\;)$ first so every outside sign and exponent stays untouched."
      },
      {
        title: "Drop the signed or fractional value inside each pair of parentheses",
        body: "Fill in $-3$: $2(-3)^2 - 5(-3)$. Notice how $(-3)^2$ is protected while $-5(-3)$ clearly shows multiplication."
      },
      {
        title: "Apply GEMS (Exponents before multiplication)",
        body: "Square $(-3)^2 = 9$ first, then multiply: $2(9) = 18$ and $-5(-3) = +15$."
      },
      {
        title: "Combine and simplify to an exact integer or reduced fraction",
        body: "Finish cleanly: $18 + 15 = 33$. If the input is a fraction like $-\\frac{1}{2}$, pre-cancel before adding or subtracting."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Bare Substitution vs. Parenthesized Substitution (at x = −3)",
      leftTitle: "x² at x = −3",
      rightTitle: "−x² at x = −3",
      steps: [
        { leftLatex: "(\\;) ^2", rightLatex: "-(\\;) ^2", note: "Draw empty parentheses wherever x sits—keep the outside minus sign outside!" },
        { leftLatex: "(-3)^2 = (-3)(-3)", rightLatex: "-(-3)^2 = -(9)", note: "Square (-3) first in BOTH expressions." },
        { leftLatex: "+9", rightLatex: "-9", note: "Parentheses show immediately why x² gives +9 while −x² gives −9." }
      ]
    },

    examples: [
      {
        id: "u3s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Negative Input)",
        promptText: "Evaluate $a - b^2$ when $a = -4$ and $b = -3$:",
        promptLatex: "a - b^2 \\quad \\text{at } a = -4,\\; b = -3",
        steps: [
          { latex: "(-4) - (-3)^2", note: "Replace a with (-4) and b with (-3); keep the subtraction sign waiting outside (-3)²." },
          { latex: "-4 - (9)", note: "Exponents beat subtraction: (-3)² = +9. Do NOT cancel the two minus signs first!" },
          { latex: "-13", note: "Finish subtracting: -4 - 9 = -13." }
        ]
      },
      {
        id: "u3s1-ex2",
        mode: "predict",
        label: "Example 2 — Fractional Negative Input",
        promptText: "Evaluate $6x - 4x^2$ when $x = -\\frac{1}{2}$:",
        promptLatex: "6x - 4x^2 \\quad \\text{at } x = -\\frac{1}{2}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what does (−1/2)² equal?",
              options: [
                {
                  label: "+1/4 (squaring both sign and denominator)",
                  correct: true,
                  feedback: "Right! (-1/2)(-1/2) = +1/4."
                },
                {
                  label: "−1/4 (keeping the negative sign)",
                  correct: false,
                  feedback: "The negative sign is INSIDE the parentheses, so (-1/2)(-1/2) = +1/4."
                }
              ]
            },
            latex: "6\\left(-\\frac{1}{2}\\right) - 4\\left(\\frac{1}{4}\\right)",
            annotation: "Substitute (-1/2) in parentheses and evaluate (-1/2)² = +1/4 first."
          },
          {
            latex: "-3 - 1 = -4",
            annotation: "Pre-cancel 6 · (-1/2) = -3 and 4 · (1/4) = 1, then compute -3 - 1 = -4."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Dropping parentheses when plugging a negative into x²",
        wrongLatex: "x^2 \\text{ at } x = -4 \\implies -4^2 = -16",
        rightLatex: "x^2 \\text{ at } x = -4 \\implies (-4)^2 = +16",
        whyWrong: "Without parentheses, $-4^2$ squares only the $4$ and leaves the minus sign out front—changing the sign of the answer.",
        numericProof: "The square of ANY nonzero real number $x^2 = x \\cdot x$ must be positive: $(-4)(-4) = +16$."
      },
      {
        title: "Canceling the subtraction sign with a negative input before squaring",
        wrongLatex: "10 - x^2 \\text{ at } x = -3 \\implies 10 + 3^2 = 19",
        rightLatex: "10 - x^2 \\text{ at } x = -3 \\implies 10 - (-3)^2 = 10 - 9 = 1",
        whyWrong: "Exponents always run before subtraction—compute $(-3)^2 = 9$ first, then subtract from $10$.",
        numericProof: "Since $x^2 = 9$ whether $x = 3$ or $x = -3$, $10 - x^2$ MUST equal $10 - 9 = 1$ in both cases!"
      }
    ],

    errorDebugger: {
      id: "u3s1-err1",
      promptLatex: "\\text{Evaluate } x^2 - 4x \\text{ when } x = -3",
      lines: [
        { latex: "x^2 - 4x", isError: false },
        { latex: "-3^2 - 4(-3)", isError: true },
        { latex: "-9 + 12", isError: false },
        { latex: "3", isError: false }
      ],
      diagnoses: [
        { label: "Dropped parentheses around $-3$ when substituting into $x^2$, turning $(-3)^2 = +9$ into $-3^2 = -9$", correct: true },
        { label: "Multiplied $-4(-3)$ as $+12$ instead of $-12$", correct: false },
        { label: "Added $-9 + 12$ incorrectly", correct: false }
      ],
      testValue: {
        varName: "x",
        value: -3,
        originalResult: "21",
        brokenResult: "3",
        note: "With parentheses: $(-3)^2 - 4(-3) = 9 + 12 = 21$. Bare substitution gave $-9 + 12 = 3$ (mismatch!)."
      },
      fixedLatex: "(-3)^2 - 4(-3) = 9 + 12 = 21"
    },
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Evaluating Expressions",
      bullets: [
        "Always replace each variable with parentheses `()` BEFORE plugging in a negative or fraction.",
        "Follow GEMS: evaluate powers like $(-3)^2 = 9$ BEFORE multiplying or subtracting.",
        "Keep outside minus signs outside: $-x^2$ at $x = -3$ is $-(-3)^2 = -9$."
      ],
      exampleLatex: "a - b^2 \\text{ at } a = -4, b = -3 \\implies (-4) - (-3)^2 = -4 - 9 = -13"
    }
  };

  LessonsData["U3.S2"] = {
    id: "U3.S2",
    unit: 3,
    title: "Combining Like Terms",
    estimatedMinutes: 13,
    prereqs: ["U1.S2", "U2.S2", "U3.S1"],

    whyItMatters:
      "Simplifying an algebraic expression means gathering matching terms together so every variable family appears only once. Two habits make this rock-solid: keeping every $+$ or $-$ sign glued to the term directly after it, and resisting the urge to force unlike terms like $3x + 5$ into one single piece.",

    intuition:
      "Think of $3x + 5$ as \"3 boxes of apples plus 5 loose apples\"—unless you know how many apples are inside each box ($x$), you CANNOT collapse $3x + 5$ into $8x$! Test it with $x = 2$: $3(2) + 5 = 11$, while $8(2) = 16$ (mismatch!). Only **like terms**—terms with the EXACT same variable letters raised to the EXACT same exponents—can combine. That means $3x^2$ and $2x^2$ combine to $5x^2$ (keep the $x^2$ unchanged, just add coefficients), while $3x^2$ and $-5x$ stay separate because $x^2$ and $x$ are different powers. And remember: every term owns the sign right in front of it!",

    keyRule: {
      label: "Like-Terms Rule (Same Letters, Same Exponents)",
      latex: "ax + bx = (a + b)x \\qquad \\text{and} \\qquad ax^2 + bx \\text{ CANNOT combine}",
      summary: "Keep each term's leading sign glued to it, add or subtract ONLY the coefficients of matching variable-exponent families, and leave the exponent unchanged."
    },

    steps: [
      {
        title: "Slice the expression into sign-locked tiles",
        body: "Keep every $+$ or $-$ attached to the term right after it: $3x^2 - 5x + 2x^2 + x - 7$ becomes `[+3x²] [-5x] [+2x²] [+1x] [-7]`."
      },
      {
        title: "Reveal any invisible coefficient of 1 or −1",
        body: "A bare $+x$ means $+1x$ and a bare $-x$ means $-1x$. Writing the $1$ keeps you from dropping it when adding coefficients."
      },
      {
        title: "Group ONLY exact variable-exponent matches",
        body: "$x^2y$ matches $x^2y$, NOT $xy$ and NOT $xy^2$. Plain numbers (constants) only combine with other plain numbers."
      },
      {
        title: "Combine coefficients and leave unlike terms separate",
        body: "Add the coefficients using Unit 1 & 2 rules (keeping the variable and exponent unchanged). Stop when no matching families remain—do NOT force $2x + 7$ into $9x$."
      }
    ],

    microLabId: "U3.M1",
    contrastCard: null,

    examples: [
      {
        id: "u3s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Mixed Powers & Signs)",
        promptText: "Combine like terms:",
        promptLatex: "3x^2 - 5x + 2x^2 + x - 7",
        steps: [
          { latex: "(3x^2 + 2x^2) + (-5x + 1x) - 7", note: "Group matching families while keeping every leading minus sign attached to its term." },
          { latex: "5x^2 - 4x - 7", note: "Add coefficients only (3 + 2 = 5 on x²; -5 + 1 = -4 on x). Stop here—x², x, and -7 are unlike terms." }
        ]
      },
      {
        id: "u3s2-ex2",
        mode: "predict",
        label: "Example 2 — Multi-Variable Power Trap",
        promptText: "Simplify:",
        promptLatex: "3x^2y - 5xy + 2x^2y + 4xy",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, can you combine 3x²y and −5xy?",
              options: [
                {
                  label: "No — x²y and xy have different exponents on x, so keep them in separate families",
                  correct: true,
                  feedback: "Right! Match 3x²y with +2x²y (→ 5x²y) and match −5xy with +4xy (→ −xy)."
                },
                {
                  label: "Yes — they both have x and y, so 3x²y − 5xy = −2x²y",
                  correct: false,
                  feedback: "Test x = 2, y = 1: 3(4)(1) − 5(2)(1) = 12 − 10 = 2, whereas −2(4)(1) = −8 (mismatch!)."
                }
              ]
            },
            latex: "(3x^2y + 2x^2y) + (-5xy + 4xy)",
            annotation: "Group exact matches: x²y terms together, xy terms together."
          },
          {
            latex: "5x^2y - xy",
            annotation: "Combine coefficients: 3 + 2 = 5 and -5 + 4 = -1 (written -xy)."
          }
        ]
      },
      {
        id: "u3s2-ex3",
        mode: "predict",
        label: "Example 3 — Fractional Coefficients",
        promptText: "Combine like terms:",
        promptLatex: "\\frac{1}{2}x - 3 + \\frac{1}{3}x + 5",
        steps: [
          {
            decision: {
              question: "How do you combine (1/2)x + (1/3)x?",
              options: [
                {
                  label: "Use LCD = 6 to get (3/6)x + (2/6)x = (5/6)x",
                  correct: true,
                  feedback: "Right! Combine fractional coefficients with LCD just like Unit 2."
                },
                {
                  label: "Add straight across to get (2/5)x",
                  correct: false,
                  feedback: "Never add denominators straight across! 1/2 + 1/3 = 3/6 + 2/6 = 5/6."
                }
              ]
            },
            latex: "\\left(\\frac{3}{6}x + \\frac{2}{6}x\\right) + (-3 + 5)",
            annotation: "Scale x-coefficients to LCD = 6 and group constants -3 and +5."
          },
          {
            latex: "\\frac{5}{6}x + 2",
            annotation: "Finish both families and stop—(5/6)x and +2 are unlike terms."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Forcing unlike terms into one term (Forced Closure)",
        wrongLatex: "3x + 5 = 8x",
        rightLatex: "3x + 5 \\text{ is already simplified}",
        whyWrong: "$3x$ has a variable $x$ and $5$ is a plain constant—they are unlike terms and CANNOT combine.",
        numericProof: "Test $x = 2$: $3(2) + 5 = 11$, while $8(2) = 16$ (mismatch!)."
      },
      {
        title: "Adding exponents when adding like terms",
        wrongLatex: "4x^2 + 2x^2 = 6x^4",
        rightLatex: "4x^2 + 2x^2 = 6x^2",
        whyWrong: "Adding counts how many $x^2$ tiles you have (4 of them + 2 of them = 6 of them)—exponents only change when MULTIPLYING.",
        numericProof: "Test $x = 2$: $4(4) + 2(4) = 24 = 6(4)$, whereas $6(2^4) = 96$ (mismatch!)."
      }
    ],

    errorDebugger: {
      id: "u3s2-err1",
      promptLatex: "\\text{Simplify: } 4x + 5 - x + 2",
      lines: [
        { latex: "4x + 5 - x + 2", isError: false },
        { latex: "3x + 7", isError: false },
        { latex: "10x", isError: true }
      ],
      diagnoses: [
        { label: "Combined unlike terms 3x and +7 into 10x instead of stopping at 3x + 7", correct: true },
        { label: "Subtracted 4x − x incorrectly", correct: false },
        { label: "Added 5 + 2 incorrectly", correct: false }
      ],
      testValue: { varName: "x", value: 2, originalResult: "13", brokenResult: "20", note: "At x = 2: 3(2) + 7 = 13, while 10(2) = 20 (mismatch!)." },
      fixedLatex: "3x + 7"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Combining Like Terms",
      bullets: [
        "Every term owns the $+$ or $-$ sign directly in front of it.",
        "Combine ONLY terms with identical variable letters AND identical exponents.",
        "Add coefficients only—never change the exponent, and never combine $3x + 5$ into $8x$."
      ],
      exampleLatex: "3x^2 - 5x + 2x^2 + x - 7 = 5x^2 - 4x - 7"
    }
  };

  // Gold Standard 2 — U3.S3 (Verbatim from docs/02d-lesson-instruction-spec.md Section 5)
  LessonsData["U3.S3"] = {
    id: "U3.S3",
    unit: 3,
    title: "Distributing Numbers and Negatives",
    estimatedMinutes: 14,
    prereqs: ["U1.S3", "U3.S2"],

    whyItMatters:
      "Parentheses act like a sealed package: the multiplier sitting right outside must be multiplied into EVERY term inside before you can combine like terms or solve an equation. Distributing a negative number is one of the top two sign traps in Algebra I—mastering it now makes multi-step equations in Unit 4 feel smooth and automatic.",

    intuition:
      "Think of $3(10 + 2)$: you can either add inside first ($3 \\cdot 12 = 36$) or multiply $3$ by each piece and add ($3 \\cdot 10 + 3 \\cdot 2 = 30 + 6 = 36$). With variables like $3(x + 2)$, you cannot combine $x$ and $2$, so multiplying into each piece is your ONLY way to open the parentheses. The same rule holds for negatives: in $-2(3x - 4)$, the minus sign belongs to the $2$, so both $3x$ and $-4$ get multiplied by $-2$—and watch what happens to the second term: $(-2)(-4) = +8$.",

    keyRule: {
      label: "The Distributive Property",
      latex: "a(b + c) = ab + ac \\qquad \\text{and} \\qquad -(b - c) = -1(b - c) = -b + c",
      summary: "Keep the sign attached to the outside multiplier and multiply it into every single term inside the parentheses."
    },

    steps: [
      {
        title: "Check for a STOP wall first",
        body: "In $5 - 2(3x - 4)$, the $-2$ is glued to the parentheses by multiplication. Never subtract $5 - 2$ first—leave $5$ waiting outside until the parentheses are gone."
      },
      {
        title: "Reveal any hidden −1",
        body: "If you only see a minus sign in front of parentheses, like $-(4x - 7)$, rewrite it as $-1(4x - 7)$ so you don't drop the sign on the second term."
      },
      {
        title: "Multiply into every inside term (watching signs)",
        body: "Keep each inside term's sign glued to it: $(-2)(3x) = -6x$ and $(-2)(-4) = +8$."
      },
      {
        title: "Bring down outside terms and combine like terms",
        body: "Write everything on one clean line ($5 - 6x + 8$) and combine matching terms ($-6x + 13$)."
      }
    ],

    microLabId: "U3.M2",
    contrastCard: null,

    examples: [
      {
        id: "u3s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through",
        promptText: "Distribute and simplify:",
        promptLatex: "-3(2x - 5)",
        steps: [
          { latex: "(-3)(2x) + (-3)(-5)", note: "Multiply the outside -3 into BOTH inside terms: 2x and -5." },
          { latex: "-6x + 15", note: "Watch the second sign: negative times negative flips to positive (+15)." }
        ]
      },
      {
        id: "u3s3-ex2",
        mode: "predict",
        label: "Example 2 — Preceding Constant Trap",
        promptText: "Simplify completely:",
        promptLatex: "5 - 2(3x - 4)",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what should happen first?",
              options: [
                {
                  label: "Subtract 5 − 2 to get 3(3x − 4)",
                  correct: false,
                  feedback: "Not allowed: -2 is multiplied by (3x - 4). Check with x = 2: 5 - 2(2) = 1, while 3(2) = 6."
                },
                {
                  label: "Leave 5 waiting and multiply −2 into both terms of (3x − 4)",
                  correct: true,
                  feedback: "Right — multiplication comes before subtraction, and the minus sign stays glued to the 2."
                }
              ]
            },
            latex: "5 - 6x + 8",
            annotation: "(-2)(3x) = -6x and (-2)(-4) = +8. The 5 waits unchanged in front."
          },
          {
            latex: "-6x + 13",
            annotation: "Combine the plain numbers: 5 + 8 = 13."
          }
        ]
      },
      {
        id: "u3s3-ex3",
        mode: "predict",
        label: "Example 3 — Fractional Negative Multiplier",
        promptText: "Simplify completely:",
        promptLatex: "-\\frac{2}{3}(6x - 9)",
        steps: [
          {
            decision: {
              question: "What happens to the sign of the second term when multiplying −2/3 by −9?",
              options: [
                {
                  label: "It stays negative (−6)",
                  correct: false,
                  feedback: "Check the signs: both -2/3 and -9 are negative, and negative times negative is positive."
                },
                {
                  label: "It becomes positive (+6)",
                  correct: true,
                  feedback: "Right! Shrink 9 ÷ 3 = 3 first, then (-2)(-3) = +6."
                }
              ]
            },
            latex: "-4x + 6",
            annotation: "Shrink before multiplying: (-2/3)(6x) = -4x and (-2/3)(-9) = +6."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Subtracting in front of parentheses before distributing",
        wrongLatex: "5 - 2(3x - 4) = 3(3x - 4) = 9x - 12",
        rightLatex: "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13",
        whyWrong: "Order of operations requires multiplying $-2$ into $(3x - 4)$ before subtracting from $5$.",
        numericProof: "Test $x = 2$: Original $= 5 - 2(2) = 1$; Wrong $= 9(2) - 12 = 6$ (mismatch!)."
      },
      {
        title: "Only multiplying the first term (or dropping the sign on the second)",
        wrongLatex: "-3(2x - 5) = -6x - 5",
        rightLatex: "-3(2x - 5) = -6x + 15",
        whyWrong: "The outside $-3$ must multiply BOTH $2x$ AND $-5$, flipping $-5$ to $+15$.",
        numericProof: "Test $x = 1$: Original $= -3(-3) = +9$; Wrong $= -6 - 5 = -11$ (mismatch!)."
      }
    ],

    errorDebugger: {
      id: "u3s3-err1",
      promptLatex: "7 - 3(2x - 5)",
      lines: [
        { latex: "7 - 3(2x - 5)", isError: false },
        { latex: "7 - 6x - 15", isError: true },
        { latex: "-6x - 8", isError: false }
      ],
      diagnoses: [
        { label: "Dropped the negative sign when multiplying (−3)(−5); it should be +15", correct: true },
        { label: "Should have subtracted 7 − 3 first", correct: false },
        { label: "Combined 7 and −15 incorrectly", correct: false }
      ],
      testValue: { varName: "x", value: 2, originalResult: "10", brokenResult: "-20", note: "At x = 2: Original = 7 - 3(-1) = 10; Broken = -6(2) - 8 = -20." },
      fixedLatex: "7 - 6x + 15 = -6x + 22"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Distributing Negatives",
      bullets: [
        "STOP wall: never add or subtract a number in front of parentheses before multiplying.",
        "Rewrite $-(a - b)$ as $-1(a - b)$ so the minus sign hits every inside term.",
        "Keep signs glued to terms: $(-)(-) = +$."
      ],
      exampleLatex: "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13"
    }
  };

  LessonsData["U3.S4"] = {
    id: "U3.S4",
    unit: 3,
    title: "Factoring Out the GCF",
    estimatedMinutes: 12,
    prereqs: ["U0.S4", "U3.S3"],

    whyItMatters:
      "Factoring out the Greatest Common Factor (GCF) is simply the Distributive Property running in reverse. Being able to pull out the largest common factor—including a negative GCF when the leading term is negative—is the first step of almost every factoring problem in Algebra I.",

    intuition:
      "In the previous lesson, you distributed $-3(2x - 5)$ to get $-6x + 15$. Now run the movie backward! Look at $-6x + 15$: both $6$ and $15$ divide cleanly by $3$, and the leading term is negative, so pull $-3$ outside a pair of parentheses. What goes inside? Divide EVERY term by $-3$: $\\frac{-6x}{-3} = 2x$ and $\\frac{+15}{-3} = -5$, giving $-3(2x - 5)$. Best of all, factoring has a built-in 3-second lie detector: multiply your factored answer back out! If it matches the original expression term-for-term and the inside terms share no factor $> 1$, your answer is 100% right.",

    keyRule: {
      label: "Factoring = Reverse Distribution",
      latex: "ab + ac = a(b + c) \\qquad \\text{and} \\qquad -6x + 15 = -3(2x - 5)",
      summary: "Pull out the GREATEST common factor (negative if the leading term is negative), divide every term by that GCF, and verify by distributing back."
    },

    steps: [
      {
        title: "Find the GREATEST common factor of all coefficients",
        body: "Check all terms, not just the first two! For $12x - 18$, $2$ and $3$ are common factors, but the GREATEST common factor is $6$."
      },
      {
        title: "If the leading term is negative, pull out the NEGATIVE GCF",
        body: "For $-6x + 15$, pull out $-3$ so the first term inside the parentheses starts cleanly positive ($2x$)."
      },
      {
        title: "Divide EVERY term by the GCF to fill the parentheses",
        body: "Watch signs carefully when dividing by a negative GCF—every inside sign flips: $\\frac{-6x}{-3} = 2x$ and $\\frac{+15}{-3} = -5$. If a term equals the GCF itself, leave a $1$ placeholder ($5x + 5 = 5(x + 1)$)!"
      },
      {
        title: "Distribute back out to check your work",
        body: "Multiply your outside GCF back into every inside term and confirm you land on the exact original expression, with no common factor $> 1$ remaining inside."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Distributing Forward vs. Factoring Backward",
      leftTitle: "Distribute (Forward)",
      rightTitle: "Factor GCF (Reverse)",
      steps: [
        { leftLatex: "-3(2x - 5)", rightLatex: "-6x + 15", note: "Forward removes parentheses; Reverse builds parentheses." },
        { leftLatex: "(-3)(2x) + (-3)(-5)", rightLatex: "\\text{GCF} = -3: \\; \\frac{-6x}{-3} = 2x,\\; \\frac{+15}{-3} = -5", note: "Forward multiplies by −3; Reverse divides every term by −3." },
        { leftLatex: "-6x + 15", rightLatex: "-3(2x - 5)", note: "Notice every sign flips when pulling out a negative GCF!" }
      ]
    },

    examples: [
      {
        id: "u3s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Positive GCF with Placeholder 1)",
        promptText: "Factor completely:",
        promptLatex: "12x - 18y + 6",
        steps: [
          { latex: "\\text{GCF}(12, 18, 6) = 6", note: "6 is the largest number dividing evenly into all three coefficients." },
          { latex: "6\\left(\\frac{12x}{6} - \\frac{18y}{6} + \\frac{6}{6}\\right) = 6(2x - 3y + 1)", note: "Divide every term by 6—keep the +1 placeholder from 6 ÷ 6 = 1!" }
        ]
      },
      {
        id: "u3s4-ex2",
        mode: "predict",
        label: "Example 2 — Factoring Out a Negative GCF",
        promptText: "Factor out the negative GCF:",
        promptLatex: "-8x + 20",
        steps: [
          {
            decision: {
              question: "When you factor −4 out of −8x + 20, what goes inside the parentheses?",
              options: [
                {
                  label: "−4(2x − 5)",
                  correct: true,
                  feedback: "Right! Dividing +20 by −4 flips the sign to −5. Check: (−4)(2x − 5) = −8x + 20 ✓."
                },
                {
                  label: "−4(2x + 5)",
                  correct: false,
                  feedback: "Check by distributing back: (−4)(2x + 5) = −8x − 20, NOT −8x + 20!"
                }
              ]
            },
            latex: "-4(2x - 5)",
            annotation: "Divide both terms by -4: (-8x)/(-4) = 2x and (+20)/(-4) = -5."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Forgetting to flip the second sign when factoring out a negative GCF",
        wrongLatex: "-6x + 15 = -3(2x + 5)",
        rightLatex: "-6x + 15 = -3(2x - 5)",
        whyWrong: "Pulling out $-3$ divides $+15$ by $-3$, which flips $+15$ to $-5$.",
        numericProof: "Distribute back to check: $-3(2x + 5) = -6x - 15 \\neq -6x + 15$, while $-3(2x - 5) = -6x + 15\\;\\checkmark$."
      },
      {
        title: "Dropping the 1 when an entire term equals the GCF",
        wrongLatex: "5x + 5 = 5(x)",
        rightLatex: "5x + 5 = 5(x + 1)",
        whyWrong: "Dividing $5 \\div 5$ equals $1$, NOT $0$—dropping the $+1$ erases the second term completely!",
        numericProof: "Distribute back: $5(x) = 5x \\neq 5x + 5$, whereas $5(x + 1) = 5x + 5\\;\\checkmark$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Factoring Out the GCF",
      bullets: [
        "Pull out the GREATEST common factor (not just $2$ when $6$ works).",
        "If the leading term is negative, pull out the negative GCF and flip EVERY inside sign.",
        "Always distribute back to verify—and keep $+1$ when a term equals the GCF."
      ],
      exampleLatex: "-8x + 20 = -4(2x - 5)"
    }
  };

  LessonsData["U3.S5"] = {
    id: "U3.S5",
    unit: 3,
    title: "Translating English Phrases to Expressions",
    estimatedMinutes: 12,
    prereqs: ["U3.S1", "U3.S3"],

    whyItMatters:
      "Every word problem in Units 4, 5, and 8 starts by turning a short English sentence into an algebraic expression. Most translation mistakes come from reading strictly left-to-right on subtraction phrases like *\"7 less than twice a number\"*—once you spot the two reversal trigger phrases, you will translate cleanly every time.",

    intuition:
      "Test English phrases with a real number ($n = 10$) before writing letters! Suppose someone says: **\"7 less than twice a number.\"** If the number is $10$, twice the number is $20$, and $7$ less than $20$ is $20 - 7 = 13$—NOT $7 - 20 = -13$! Notice why: the words **\"less than\"** and **\"subtracted from\"** flip the order so the second quantity comes FIRST ($2n - 7$). Contrast that with **\"7 decreased by twice a number,\"** which stays in reading order ($7 - 2n$). Also watch grouping phrases like *\"half the sum of $x$ and $4$\"*: the words *sum* and *difference* after a multiplier signal parentheses: $\\frac{1}{2}(x + 4)$.",

    keyRule: {
      label: "The Subtraction Order Flip vs. Reading Order",
      latex: "\\text{\"7 less than } 2n\\text{\"} \\to 2n - 7 \\qquad \\text{vs.} \\qquad \\text{\"7 decreased by } 2n\\text{\"} \\to 7 - 2n",
      summary: "Phrases with 'less than' or 'subtracted from' reverse the order; 'decreased by' or 'minus' keep left-to-right order. Always test with a real number like n = 10!"
    },

    steps: [
      {
        title: "Name the unknown with a clear variable",
        body: "Read phrases like *\"a number\"* as $n$ (or $x$). Underline each operation clue word."
      },
      {
        title: "Check for the two order-flipping phrases",
        body: "Spot **\"less than\"** and **\"subtracted from\"** immediately—they put the SECOND piece first: *\"$a$ less than $b$\"* $= b - a$."
      },
      {
        title: "Add parentheses for 'sum of' or 'difference of' after a multiplier",
        body: "*\"Three times the sum of $n$ and $5$\"* means $3(n + 5)$, NOT $3n + 5$."
      },
      {
        title: "Test your expression with n = 10",
        body: "Plug $n = 10$ into both the English sentence and your algebra expression. If both give the exact same number, your translation is locked in!"
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Order-Flipping Phrases vs. Reading-Order Phrases",
      leftTitle: "Reverses Order ('less than')",
      rightTitle: "Keeps Order ('decreased by')",
      steps: [
        { leftLatex: "\\text{\"7 less than twice } n\\text{\"}", rightLatex: "\\text{\"7 decreased by twice } n\\text{\"}", note: "Spot the trigger words: 'less than' flips; 'decreased by' stays in order." },
        { leftLatex: "2n - 7", rightLatex: "7 - 2n", note: "Left puts 2n first; Right puts 7 first." },
        { leftLatex: "\\text{At } n=10: \\; 2(10)-7 = 13", rightLatex: "\\text{At } n=10: \\; 7-2(10) = -13", note: "Testing n = 10 immediately confirms which order matches the English!" }
      ]
    },

    examples: [
      {
        id: "u3s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Parentheses + Grouping Words)",
        promptText: "Translate into an algebraic expression: *\"Half the sum of a number $n$ and $6$.\"*",
        promptLatex: "\\text{\"Half the sum of } n \\text{ and } 6\\text{\"}",
        steps: [
          { latex: "\\text{\"the sum of } n \\text{ and } 6\\text{\"} \\to (n + 6)", note: "Build the grouped sum inside parentheses first." },
          { latex: "\\frac{1}{2}(n + 6)", note: "Multiply the entire sum by 1/2. Check at n = 10: half of (10 + 6 = 16) is 8 ✓." }
        ]
      },
      {
        id: "u3s5-ex2",
        mode: "predict",
        label: "Example 2 — The 'Less Than' Order Flip",
        promptText: "Translate: *\"9 less than 4 times a number $x$.\"*",
        promptLatex: "\\text{\"9 less than 4 times } x\\text{\"}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which expression matches '9 less than 4 times x'?",
              options: [
                {
                  label: "9 − 4x",
                  correct: false,
                  feedback: "Test x = 10: 4 times 10 is 40, and 9 less than 40 is 31! 9 − 4(10) gives −31 (backward!)."
                },
                {
                  label: "4x − 9",
                  correct: true,
                  feedback: "Right! 'Less than' flips the order so 4x comes first and 9 is subtracted from it."
                }
              ]
            },
            latex: "4x - 9",
            annotation: "Check at x = 10: 4(10) - 9 = 31 matches '9 less than 40' ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Translating '7 less than twice n' left-to-right",
        wrongLatex: "\\text{\"7 less than } 2n\\text{\"} \\to 7 - 2n",
        rightLatex: "\\text{\"7 less than } 2n\\text{\"} \\to 2n - 7",
        whyWrong: "Subtraction is NOT commutative—\"$7$ less than $2n$\" starts with $2n$ and takes away $7$.",
        numericProof: "If $n = 10$, twice $n$ is $20$. Seven less than $20$ is $13$ ($20 - 7$), NOT $-13$ ($7 - 20$)."
      },
      {
        title: "Leaving out parentheses on 'twice the sum of n and 5'",
        wrongLatex: "\\text{\"twice the sum of } n \\text{ and } 5\\text{\"} \\to 2n + 5",
        rightLatex: "\\text{\"twice the sum of } n \\text{ and } 5\\text{\"} \\to 2(n + 5)",
        whyWrong: "$2n + 5$ doubles ONLY $n$ and leaves $5$ untouched, whereas the phrase doubles the ENTIRE sum.",
        numericProof: "At $n = 3$: sum is $3 + 5 = 8$, and twice $8$ is $16$. Meanwhile $2(3) + 5 = 11 \\neq 16$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Translating English to Algebra",
      bullets: [
        "**'less than'** and **'subtracted from'** flip order: \"$7$ less than $2n$\" $= 2n - 7$.",
        "**'decreased by'** and **'minus'** keep order: \"$7$ decreased by $2n$\" $= 7 - 2n$.",
        "Use parentheses when a multiplier acts on a **sum** or **difference**: $2(n + 5)$, and verify with $n = 10$."
      ],
      exampleLatex: "\\text{\"7 less than twice } n\\text{\"} \\implies 2n - 7"
    }
  };

  // =========================================================================
  // UNIT 4: LINEAR EQUATIONS IN ONE VARIABLE (U4.S1–U4.S6)
  // =========================================================================

  LessonsData["U4.S1"] = {
    id: "U4.S1",
    unit: 4,
    title: "One-Step & Two-Step Linear Equations",
    estimatedMinutes: 12,
    prereqs: ["U1.S2", "U1.S3", "U2.S3"],

    whyItMatters:
      "Mental guess-and-check works on simple equations like $2x + 3 = 11$, then collapses the moment a negative fraction or decimal enters the picture. Learning systematic inverse operations—doing the exact same move to both sides of the equals sign—gives you a calm, reliable method that works on every linear equation you will ever meet.",

    intuition:
      "Picture an equation as a balanced seesaw: the equals sign is the pivot, and both pans hold the exact same weight. To unwrap $x$ in $2x + 3 = 11$, reverse the order in which $x$ was wrapped up! First $x$ was multiplied by $2$, then $3$ was added—so to unwrap it, peel off the outer layer first by subtracting $3$ from BOTH sides ($2x = 8$), then undo multiplying by $2$ by dividing BOTH sides by $2$ ($x = 4$). When $x$ is multiplied by a fraction like $-\\frac{3}{4}x = 9$, multiplying both sides by its reciprocal $-\\frac{4}{3}$ clears both the negative and the fraction in one clean step!",

    keyRule: {
      label: "Balance Principle & Unwrapping Order",
      latex: "ax + b = c \\;\\xrightarrow{-b}\\; ax = c - b \\;\\xrightarrow{\\div a}\\; x = \\frac{c - b}{a}",
      summary: "Whatever operation you apply to one side of the equals sign, apply to the OTHER side too. Undo addition/subtraction first, then undo multiplication/division (or multiply by the reciprocal)."
    },

    steps: [
      {
        title: "Draw a mental balance line down the equals sign",
        body: "Every inverse move must appear on BOTH sides of `=` so the two sides stay strictly equal."
      },
      {
        title: "Peel off the outside addition or subtraction first",
        body: "In $-\\frac{3}{4}x - 2 = 7$, add $2$ to both sides first to get $-\\frac{3}{4}x = 9$."
      },
      {
        title: "Undo the coefficient (use the reciprocal for fractions)",
        body: "If $x$ has an integer coefficient, divide both sides by it. If $x$ has a fraction coefficient like $-\\frac{3}{4}$, multiply both sides by $-\\frac{4}{3}$. If a whole side sits over a fraction bar like $\\frac{x - 5}{3} = -4$, clear the denominator $3$ first!"
      },
      {
        title: "Plug your answer back into the ORIGINAL equation",
        body: "Check $x = -12$ in $-\\frac{3}{4}(-12) - 2$: $9 - 2 = 7\\;\\checkmark$. A 3-second check guarantees 100% accuracy."
      }
    ],

    microLabId: "U4.M1",
    contrastCard: null,

    examples: [
      {
        id: "u4s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Fractional Coefficient)",
        promptText: "Solve for $x$:",
        promptLatex: "-\\frac{3}{4}x - 2 = 7",
        steps: [
          { latex: "-\\frac{3}{4}x = 9", note: "Add 2 to both sides to undo the −2 first." },
          { latex: "\\left(-\\frac{4}{3}\\right)\\left(-\\frac{3}{4}x\\right) = \\left(-\\frac{4}{3}\\right)(9)", note: "Multiply both sides by the reciprocal −4/3 to turn the coefficient of x into +1." },
          { latex: "x = -12", note: "Pre-cancel 9 ÷ 3 = 3, then (−4)(3) = −12. Check: (−3/4)(−12) − 2 = 9 − 2 = 7 ✓." }
        ]
      },
      {
        id: "u4s1-ex2",
        mode: "predict",
        label: "Example 2 — Whole Expression Over a Fraction Bar",
        promptText: "Solve for $x$:",
        promptLatex: "\\frac{x - 5}{3} = -4",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what must you undo FIRST in (x − 5) / 3 = −4?",
              options: [
                {
                  label: "Add 5 to both sides first",
                  correct: false,
                  feedback: "The fraction bar traps (x − 5) together as a group! Clear the outside ÷ 3 first by multiplying both sides by 3."
                },
                {
                  label: "Multiply both sides by 3 to clear the fraction bar first",
                  correct: true,
                  feedback: "Right! Because the bar groups x − 5 on top, dividing by 3 is the outer layer."
                }
              ]
            },
            latex: "x - 5 = -12",
            annotation: "Multiply both sides by 3: 3 cancels the denominator on the left and (−4)(3) = −12 on the right."
          },
          {
            latex: "x = -7",
            annotation: "Add 5 to both sides: −12 + 5 = −7. Check: (−7 − 5)/3 = −12/3 = −4 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Doing the inverse operation twice on the SAME side",
        wrongLatex: "2x + 3 = 11 \\implies 2x + 3 - 3 = 11",
        rightLatex: "2x + 3 = 11 \\implies 2x = 11 - 3 = 8",
        whyWrong: "Subtracting $3$ from only the left side tips the balance—you must subtract $3$ from the right side too.",
        numericProof: "If $2x = 11$, then $x = 5.5$, and $2(5.5) + 3 = 14 \\neq 11$!"
      },
      {
        title: "Dividing by the coefficient before peeling off the constant",
        wrongLatex: "3x + 6 = 15 \\implies x + 6 = 5 \\implies x = -1",
        rightLatex: "3x + 6 = 15 \\implies 3x = 9 \\implies x = 3",
        whyWrong: "If you divide by $3$ first, you must divide EVERY term (including $+6 \\div 3 = +2$). Peeling off $+6$ first is much cleaner.",
        numericProof: "Check $x = -1$: $3(-1) + 6 = 3 \\neq 15$, whereas $3(3) + 6 = 15\\;\\checkmark$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: 1-Step & 2-Step Equations",
      bullets: [
        "Apply every move to BOTH sides of the equals sign.",
        "Undo outside addition/subtraction first, then divide by the coefficient (or multiply by the reciprocal).",
        "When the whole top sits over a bar like $\\frac{x - 5}{3} = -4$, multiply by the denominator first."
      ],
      exampleLatex: "-\\frac{3}{4}x - 2 = 7 \\implies -\\frac{3}{4}x = 9 \\implies x = -12"
    }
  };

  LessonsData["U4.S2"] = {
    id: "U4.S2",
    unit: 4,
    title: "Multi-Step Linear Equations",
    estimatedMinutes: 14,
    prereqs: ["U3.S2", "U3.S3", "U4.S1"],

    whyItMatters:
      "Real algebra equations rarely start out tidy—they often hide parentheses, negative distribution traps from Unit 3, and like terms scattered on the same side. Cleaning up each side independently BEFORE crossing the equals sign turns every messy multi-step equation into a calm 2-step equation.",

    intuition:
      "Think of the equals sign as a wall between two rooms. Before carrying anything across the wall, tidy up each room on its own! In $5 - 2(3x - 4) = 1$, stay on the left side first: distribute $-2$ across $(3x - 4)$ to get $5 - 6x + 8$, then combine $5 + 8 = 13$ to reach $-6x + 13 = 1$. Notice we did NOT touch the right side yet—we only rewrote the left side in simpler equivalent form! Now it is a plain 2-step equation: subtract $13$ from both sides ($-6x = -12$) and divide by $-6$ ($x = 2$). And remember: in Algebra I, reduced improper fractions like $x = -\\frac{7}{3}$ are completely normal answers!",

    keyRule: {
      label: "Clean Each Side First, Then Cross the Wall",
      latex: "\\text{1. Distribute} \\;\\to\\; \\text{2. Combine Like Terms (same side)} \\;\\to\\; \\text{3. Undo } \\pm \\;\\to\\; \\text{4. Undo } \\times/\\div",
      summary: "Simplify the left side and right side separately (distribute + combine like terms) before applying inverse operations across the equals sign."
    },

    steps: [
      {
        title: "Distribute to clear all parentheses (watch STOP walls!)",
        body: "Multiply outside factors—including their leading minus signs—into every inside term. Never subtract $5 - 2$ before multiplying in $5 - 2(3x - 4)$."
      },
      {
        title: "Combine like terms on EACH side separately",
        body: "Keep same-side terms together using their actual signs—do NOT use inverse operations when combining terms on the same side of `=`."
      },
      {
        title: "Use inverse operations across the equals sign",
        body: "Now that each side is clean ($ax + b = c$), add/subtract the constant across `=`, then divide both sides by $a$."
      },
      {
        title: "Reduce fractions and check",
        body: "Leave non-integer answers as reduced improper fractions (like $-\\frac{5}{3}$), and plug your value back into the original equation."
      }
    ],

    microLabId: "U4.M2",
    microLabMission: 0,
    contrastCard: null,

    examples: [
      {
        id: "u4s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Negative Distribution)",
        promptText: "Solve for $x$:",
        promptLatex: "5 - 2(3x - 4) = 1",
        steps: [
          { latex: "5 - 6x + 8 = 1", note: "Stay on the left side: distribute −2 into both 3x and −4 (leaving 5 behind the STOP wall)." },
          { latex: "-6x + 13 = 1", note: "Combine same-side constants: 5 + 8 = 13 (no inverse needed on the same side!)." },
          { latex: "-6x = -12 \\implies x = 2", note: "Subtract 13 from both sides, then divide both sides by −6. Check: 5 − 2(6 − 4) = 5 − 4 = 1 ✓." }
        ]
      },
      {
        id: "u4s2-ex2",
        mode: "predict",
        label: "Example 2 — Combining Same-Side Terms vs. Crossing Equals",
        promptText: "Solve for $x$:",
        promptLatex: "4x - 7 + 2x = 11",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should you combine 4x and +2x on the left side?",
              options: [
                {
                  label: "Add them as written: 4x + 2x = 6x (both sit on the same side of =)",
                  correct: true,
                  feedback: "Right! Same-side terms simply combine as written—you only flip signs when crossing the equals sign."
                },
                {
                  label: "Subtract 2x from 4x to get 2x",
                  correct: false,
                  feedback: "Inverse operations only apply when moving a term ACROSS the equals sign! On the same side, 4x + 2x = 6x."
                }
              ]
            },
            latex: "6x - 7 = 11",
            annotation: "Combine same-side like terms: 4x + 2x = 6x."
          },
          {
            latex: "6x = 18 \\implies x = 3",
            annotation: "Add 7 to both sides (18), then divide by 6 (x = 3)."
          }
        ]
      },
      {
        id: "u4s2-ex3",
        mode: "predict",
        label: "Example 3 — Reduced Improper Fraction Solution",
        promptText: "Solve for $x$ (leave as a reduced improper fraction):",
        promptLatex: "3(2x + 1) - 5 = 9",
        steps: [
          {
            decision: {
              question: "After distributing 3(2x + 1) − 5 = 9 to 6x + 3 − 5 = 9, what is the simplified left side?",
              options: [
                {
                  label: "6x − 2 = 9",
                  correct: true,
                  feedback: "Right! 3 − 5 = −2 on the left side."
                },
                {
                  label: "6x + 8 = 9",
                  correct: false,
                  feedback: "Watch the sign on −5: +3 − 5 = −2, not +8."
                }
              ]
            },
            latex: "6x - 2 = 9 \\implies 6x = 11",
            annotation: "Combine 3 − 5 = −2, then add 2 to both sides."
          },
          {
            latex: "x = \\frac{11}{6}",
            annotation: "Divide both sides by 6. Leave 11/6 as a reduced improper fraction—do not round to a decimal!"
          }
        ]
      }
    ],

    traps: [
      {
        title: "Using an inverse sign when combining terms on the SAME side",
        wrongLatex: "5x + 3x = 24 \\implies 2x = 24",
        rightLatex: "5x + 3x = 24 \\implies 8x = 24 \\implies x = 3",
        whyWrong: "Both $5x$ and $+3x$ are already on the left side of `=`—combine them as written ($5 + 3 = 8$).",
        numericProof: "Check $x = 3$: $5(3) + 3(3) = 15 + 9 = 24\\;\\checkmark$, whereas $x = 12$ gives $60 + 36 = 96 \\neq 24$."
      },
      {
        title: "Forgetting to flip the sign when moving a term across =",
        wrongLatex: "3x - 7 = 14 \\implies 3x = 14 - 7 = 7",
        rightLatex: "3x - 7 = 14 \\implies 3x = 14 + 7 = 21 \\implies x = 7",
        whyWrong: "To undo $-7$ on the left, you must ADD $7$ to BOTH sides ($14 + 7 = 21$), not subtract $7$.",
        numericProof: "Plug $x = 7$ back in: $3(7) - 7 = 21 - 7 = 14\\;\\checkmark$."
      }
    ],

    errorDebugger: {
      id: "u4s2-err1",
      promptLatex: "3x - 7 = 14",
      lines: [
        { latex: "3x - 7 = 14", isError: false },
        { latex: "3x = 14 - 7", isError: true },
        { latex: "3x = 7", isError: false },
        { latex: "x = \\frac{7}{3}", isError: false }
      ],
      diagnoses: [
        { label: "Subtracted 7 from the right side instead of ADDING 7 to undo −7", correct: true },
        { label: "Divided by 3 incorrectly at the end", correct: false },
        { label: "Should have divided by 3 before touching −7", correct: false }
      ],
      testValue: { varName: "x", value: "7/3", originalResult: "0 ≠ 14", brokenResult: "3(7/3) - 7 = 0", note: "Plugging x = 7/3 into 3x - 7 gives 7 - 7 = 0, NOT 14! Plugging x = 7 gives 21 - 7 = 14 ✓." },
      fixedLatex: "3x = 14 + 7 = 21 \\implies x = 7"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Multi-Step Equations",
      bullets: [
        "Clean each side separately FIRST: distribute, then combine same-side like terms as written.",
        "Only use opposite (inverse) operations when moving across the equals sign.",
        "Leave non-integer answers as reduced improper fractions like $\\frac{11}{6}$."
      ],
      exampleLatex: "5 - 2(3x - 4) = 1 \\implies -6x + 13 = 1 \\implies x = 2"
    }
  };

  LessonsData["U4.S3"] = {
    id: "U4.S3",
    unit: 4,
    title: "Variables on Both Sides & Special Cases",
    estimatedMinutes: 13,
    prereqs: ["U4.S2"],

    whyItMatters:
      "When variables appear on both sides of an equation, moving them together usually gives one exact number—like $x = 0$ or $x = 4$. Occasionally, though, every $x$ cancels out completely! Knowing the crisp difference between **One Solution** ($x = 0$), **All Real Numbers (Identity)**, and **No Solution (Contradiction)** keeps you from ever confusing $x = 0$ with \"No Solution.\"",

    intuition:
      "First, collect all variable terms onto one side (moving the smaller coefficient keeps $x$ positive!). Watch what happens in three look-alike equations. In $4x = 0$, $x$ is STILL THERE: dividing both sides by $4$ gives $x = 0$, which is a completely valid single solution ($4(0) = 0\\;\\checkmark$). Now look at $2(x + 3) = 2x + 6$: both sides simplify to $2x + 6 = 2x + 6$, and subtracting $2x$ leaves $6 = 6$—a true statement that holds for **All Real Numbers** (every $x$ works!). Finally, in $2x + 5 = 2x + 9$, subtracting $2x$ leaves $5 = 9$—an impossible contradiction, meaning **No Solution** exists.",

    keyRule: {
      label: "The Three Possible Outcomes",
      latex: "kx = 0 \\implies x = 0 \\;(\\text{1 sol}) \\quad|\\quad 5 = 5 \\implies \\text{All Real} \\quad|\\quad 5 = 9 \\implies \\text{No Solution}",
      summary: "If x survives (even as 4x = 0), solve for the unique value x = 0. If x disappears completely, a true statement (5 = 5) means All Real Numbers and a false statement (5 = 9) means No Solution."
    },

    steps: [
      {
        title: "Simplify both sides completely first",
        body: "Distribute and combine like terms on the left and right independently before moving variables across `=`."
      },
      {
        title: "Move all variable terms to one side",
        body: "Subtract or add one side's variable term from both sides. Moving the smaller coefficient (e.g., subtracting $2x$ from $5x$) avoids negative coefficients."
      },
      {
        title: "Check whether x survived",
        body: "If $x$ is still present (including $4x = 0$), solve normally—remember $0 \\div 4 = 0$ is a real, valid answer!"
      },
      {
        title: "If all x terms canceled, read the remaining number statement",
        body: "True statement like $0 = 0$ or $5 = 5 \\implies$ **All Real Numbers (Infinitely Many Solutions)**. False statement like $5 = 9$ or $3 = -5 \\implies$ **No Solution**."
      }
    ],

    microLabId: "U4.M2",
    microLabMission: 3,
    contrastCard: {
      title: "Identity (5 = 5) vs. No Solution (5 = 9) vs. Zero Solution (x = 0)",
      leftTitle: "Identity: 2(x + 3) = 2x + 6",
      rightTitle: "Contradiction: 2x + 5 = 2x + 9",
      steps: [
        { leftLatex: "2x + 6 = 2x + 6", rightLatex: "2x + 5 = 2x + 9", note: "Simplify both sides first." },
        { leftLatex: "6 = 6 \\;(\\text{Always True!})", rightLatex: "5 = 9 \\;(\\text{Never True!})", note: "Subtract 2x from both sides—all x terms vanish." },
        { leftLatex: "\\text{All Real Numbers}", rightLatex: "\\text{No Solution}", note: "Meanwhile, 4x = 0 keeps x alive and gives the single solution x = 0!" }
      ]
    },

    examples: [
      {
        id: "u4s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Variables on Both Sides)",
        promptText: "Solve for $x$:",
        promptLatex: "5x - 4 = 2x + 11",
        steps: [
          { latex: "3x - 4 = 11", note: "Subtract 2x from both sides to collect all x terms on the left." },
          { latex: "3x = 15 \\implies x = 5", note: "Add 4 to both sides (15), then divide by 3. Check: 5(5) − 4 = 21 and 2(5) + 11 = 21 ✓." }
        ]
      },
      {
        id: "u4s3-ex2",
        mode: "predict",
        label: "Example 2 — Don't Confuse x = 0 with No Solution",
        promptText: "Solve for $x$:",
        promptLatex: "7x + 4 = 3x + 4",
        steps: [
          {
            decision: {
              question: "After subtracting 3x and subtracting 4 from both sides, you get 4x = 0. What is the solution?",
              options: [
                {
                  label: "x = 0 (one valid solution)",
                  correct: true,
                  feedback: "Right! x did NOT disappear—0 ÷ 4 = 0 is a completely valid solution. Check: 7(0) + 4 = 4 and 3(0) + 4 = 4 ✓."
                },
                {
                  label: "No Solution (because it equals 0)",
                  correct: false,
                  feedback: "Zero is a real number, not 'No Solution'! No Solution only happens when x vanishes and leaves a false statement like 3 = −5."
                }
              ]
            },
            latex: "4x = 0 \\implies x = \\frac{0}{4} = 0",
            annotation: "Divide both sides by 4: 0 ÷ 4 = 0. Plugging x = 0 gives 4 = 4 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Calling x = 0 'No Solution'",
        wrongLatex: "4x = 0 \\implies \\text{No Solution}",
        rightLatex: "4x = 0 \\implies x = 0",
        whyWrong: "$0$ is a valid number on the number line! $x$ is still in the equation, and $0$ makes both sides equal.",
        numericProof: "Plug $x = 0$ into $4x = 0$: $4(0) = 0\\;\\checkmark$—so $0$ IS a solution!"
      },
      {
        title: "Writing '5' as the answer when you reach 5 = 5",
        wrongLatex: "2x + 5 = 2x + 5 \\implies 5 = 5 \\implies x = 5",
        rightLatex: "2x + 5 = 2x + 5 \\implies 5 = 5 \\implies \\text{All Real Numbers}",
        whyWrong: "$5 = 5$ does NOT say $x = 5$; it says BOTH sides are identical no matter what number you pick for $x$.",
        numericProof: "Test $x = 100$: $2(100) + 5 = 205$ on BOTH sides—not just $x = 5$, EVERY real number works!"
      }
    ],

    errorDebugger: {
      id: "u4s3-err1",
      promptLatex: "7x + 4 = 3x + 4",
      lines: [
        { latex: "7x + 4 = 3x + 4", isError: false },
        { latex: "4x + 4 = 4", isError: false },
        { latex: "4x = 0", isError: false },
        { latex: "\\text{No Solution}", isError: true }
      ],
      diagnoses: [
        { label: "Confused $4x = 0$ with No Solution — $x$ is still there, and $0 \\div 4 = 0$ is a valid solution", correct: true },
        { label: "Subtracted $3x$ from $7x$ incorrectly", correct: false },
        { label: "Should have divided by $4$ before subtracting $4$", correct: false }
      ],
      testValue: {
        varName: "x",
        value: 0,
        originalResult: "4 = 4",
        brokenResult: "No Solution",
        note: "Test $x = 0$ in the original equation: $7(0) + 4 = 4$ and $3(0) + 4 = 4$ ($4 = 4\\;\\checkmark$), proving $x = 0$ IS a solution!"
      },
      fixedLatex: "4x = 0 \\implies x = \\frac{0}{4} = 0"
    },
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Special Cases & Both Sides",
      bullets: [
        "Move variable terms to one side first by adding or subtracting across `=`.",
        "$kx = 0 \\implies x = 0$ (ONE valid solution—zero is a real number!).",
        "If $x$ vanishes completely: True ($5 = 5$) $\\implies$ All Real Numbers; False ($5 = 9$) $\\implies$ No Solution."
      ],
      exampleLatex: "4x = 0 \\implies x = 0 \\quad|\\quad 5 = 5 \\implies \\text{All Real} \\quad|\\quad 5 = 9 \\implies \\text{No Solution}"
    }
  };

  LessonsData["U4.S4"] = {
    id: "U4.S4",
    unit: 4,
    title: "Clearing Fractions & Decimals from Equations",
    estimatedMinutes: 14,
    prereqs: ["U0.S4", "U2.S3", "U4.S2"],

    whyItMatters:
      "Equations packed with fractions like $\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1$ look intimidating if you try to add and subtract fractions step by step. Multiplying the ENTIRE equation by one Least Common Denominator (LCD) wipes out every denominator in a single move—as long as you remember to multiply the plain whole numbers too!",

    intuition:
      "Because an equation has an equals sign, you can legally scale BOTH entire sides by the same nonzero number without changing the solution. Look at $\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1$: the denominators are $3$ and $2$, whose LCD is $6$. Multiply EVERY SINGLE TERM on both sides by $6$—including the standalone $-4$ and $+1$! Watch every fraction vanish: $6(\\frac{2}{3}x) = 4x$, $6(-4) = -24$, $6(\\frac{1}{2}x) = 3x$, and $6(1) = 6$, turning the whole equation into $4x - 24 = 3x + 6 \\implies x = 30$. The exact same trick clears decimals: multiply every term by $10$ (tenths) or $100$ (hundredths).",

    keyRule: {
      label: "Multiply EVERY Term by the LCD (or Power of 10)",
      latex: "\\text{LCD}\\cdot\\left(\\frac{2}{3}x - 4\\right) = \\text{LCD}\\cdot\\left(\\frac{1}{2}x + 1\\right) \\implies 4x - 24 = 3x + 6",
      summary: "Multiply EVERY term on both sides—especially standalone whole numbers—by the LCD (for fractions) or 10/100 (for decimals) to clear denominators in one step."
    },

    steps: [
      {
        title: "Find the LCD of ALL denominators (or largest decimal place)",
        body: "For denominators $3$ and $2$, $\\text{LCD} = 6$. For tenths ($0.3x + 1.2 = 0.9$), use $10$; for hundredths ($0.25x - 1 = 0.5$), use $100$."
      },
      {
        title: "Put a multiplier tag on EVERY term—including plain constants!",
        body: "Do NOT skip plain whole numbers like $-4$ or $+1$. Scaling only the fractions breaks the balance of the equals sign."
      },
      {
        title: "Pre-cancel each denominator before multiplying",
        body: "In $6 \\cdot \\frac{2}{3}x$, shrink $6 \\div 3 = 2$ first, then $2 \\cdot 2x = 4x$. Every denominator disappears cleanly."
      },
      {
        title: "Solve the resulting integer equation and check",
        body: "Solve $4x - 24 = 3x + 6 \\implies x = 30$, and plug $30$ into the ORIGINAL fraction equation to verify: $\\frac{2}{3}(30) - 4 = 16$ and $\\frac{1}{2}(30) + 1 = 16\\;\\checkmark$."
      }
    ],

    microLabId: "U4.M2",
    microLabMission: 1,
    contrastCard: null,

    examples: [
      {
        id: "u4s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Clearing Fractions with Constants)",
        promptText: "Solve for $x$:",
        promptLatex: "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1",
        steps: [
          { latex: "6\\left(\\frac{2}{3}x\\right) - 6(4) = 6\\left(\\frac{1}{2}x\\right) + 6(1)", note: "Multiply EVERY term (including −4 and +1!) by LCD(3, 2) = 6." },
          { latex: "4x - 24 = 3x + 6", note: "Pre-cancel: (6 ÷ 3)·2x = 4x and (6 ÷ 2)·1x = 3x; constants become −24 and +6." },
          { latex: "x = 30", note: "Subtract 3x and add 24 to both sides. Check: 20 − 4 = 16 and 15 + 1 = 16 ✓." }
        ]
      },
      {
        id: "u4s4-ex2",
        mode: "predict",
        label: "Example 2 — Don't Skip the Standalone Integer!",
        promptText: "Solve for $x$:",
        promptLatex: "\\frac{3}{4}x + 2 = \\frac{1}{2}x + 5",
        steps: [
          {
            decision: {
              question: "When you multiply the entire equation by LCD = 4, what does the +2 on the left become?",
              options: [
                {
                  label: "It becomes +8 (because 4 multiplies EVERY term, including plain constants)",
                  correct: true,
                  feedback: "Right! 4 · (3/4 x) + 4 · 2 = 4 · (1/2 x) + 4 · 5 gives 3x + 8 = 2x + 20."
                },
                {
                  label: "It stays +2 (since 2 is not a fraction)",
                  correct: false,
                  feedback: "Trap! Leaving +2 untouched breaks the balance—you must multiply EVERY term by 4."
                }
              ]
            },
            latex: "3x + 8 = 2x + 20",
            annotation: "Every term scaled by 4: 3x + 8 = 2x + 20."
          },
          {
            latex: "x = 12",
            annotation: "Subtract 2x and subtract 8 from both sides. Check: 9 + 2 = 11 and 6 + 5 = 11 ✓."
          }
        ]
      },
      {
        id: "u4s4-ex3",
        mode: "predict",
        label: "Example 3 — Clearing Decimals by ×10 or ×100",
        promptText: "Solve for $x$:",
        promptLatex: "0.25x - 1.5 = 0.5x - 3",
        steps: [
          {
            decision: {
              question: "Which power of 10 clears ALL decimals (including 0.25) in one move?",
              options: [
                {
                  label: "Multiply every term by 100 (since 0.25 reaches hundredths)",
                  correct: true,
                  feedback: "Right! Multiplying by 100 turns 0.25x − 1.5 = 0.5x − 3 into 25x − 150 = 50x − 300."
                },
                {
                  label: "Multiply every term by 10",
                  correct: false,
                  feedback: "×10 leaves 2.5x still as a decimal! Use ×100 to clear hundredths cleanly."
                }
              ]
            },
            latex: "25x - 150 = 50x - 300",
            annotation: "Shift every decimal two places right (including −3 → −300)."
          },
          {
            latex: "150 = 25x \\implies x = 6",
            annotation: "Subtract 25x and add 300 to both sides, then divide by 25: x = 6."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Forgetting to multiply plain integer constants by the LCD",
        wrongLatex: "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1 \\xrightarrow{\\times 6} 4x - 4 = 3x + 1",
        rightLatex: "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1 \\xrightarrow{\\times 6} 4x - 24 = 3x + 6",
        whyWrong: "Multiplying only the fractions scales part of each side while leaving $-4$ and $+1$ unscaled, breaking the equals sign.",
        numericProof: "The wrong line gives $x = 5$, yet $\\frac{2}{3}(5) - 4 = -\\frac{2}{3} \\neq \\frac{7}{2}$! The right line gives $x = 30$, where both sides equal $16\\;\\checkmark$."
      },
      {
        title: "Trying to clear denominators in an EXPRESSION (no equals sign)",
        wrongLatex: "\\text{Simplify } \\frac{1}{2}x + \\frac{1}{3}x \\xrightarrow{\\times 6} 3x + 2x = 5x",
        rightLatex: "\\frac{1}{2}x + \\frac{1}{3}x = \\frac{3}{6}x + \\frac{2}{6}x = \\frac{5}{6}x",
        whyWrong: "You can only multiply by the LCD when an EQUALS SIGN balances both sides—multiplying a standalone expression by $6$ makes it $6\\times$ too big!",
        numericProof: "At $x = 6$: $\\frac{1}{2}(6) + \\frac{1}{3}(6) = 3 + 2 = 5$, which matches $\\frac{5}{6}(6) = 5$, NOT $5(6) = 30$!"
      }
    ],

    errorDebugger: {
      id: "u4s4-err1",
      promptLatex: "\\frac{1}{3}x + 2 = \\frac{1}{2}x - 1",
      lines: [
        { latex: "\\frac{1}{3}x + 2 = \\frac{1}{2}x - 1", isError: false },
        { latex: "2x + 2 = 3x - 1", isError: true },
        { latex: "3 = x", isError: false }
      ],
      diagnoses: [
        { label: "Multiplied the fractions by 6 but forgot to multiply the standalone constants +2 and −1 by 6", correct: true },
        { label: "Used the wrong LCD for 3 and 2", correct: false },
        { label: "Subtracted 2x from 3x incorrectly", correct: false }
      ],
      testValue: { varName: "x", value: 3, originalResult: "3 ≠ 1/2", brokenResult: "1/3(3)+2 = 3 vs 1/2(3)-1 = 1/2", note: "At x = 3: Left = 3, Right = 0.5 (mismatch!). Scaling all terms gives 2x + 12 = 3x - 6 → x = 18 (both sides = 8 ✓)." },
      fixedLatex: "2x + 12 = 3x - 6 \\implies x = 18"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Clearing Fractions & Decimals",
      bullets: [
        "Multiply EVERY term on BOTH sides by the LCD (or by $10$/$100$ for decimals).",
        "NEVER skip standalone whole-number constants like $-4$ or $+1$!",
        "Only clear denominators in EQUATIONS (with `=`)—never in standalone expressions."
      ],
      exampleLatex: "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1 \\xrightarrow{\\times 6} 4x - 24 = 3x + 6 \\implies x = 30"
    }
  };

  LessonsData["U4.S5"] = {
    id: "U4.S5",
    unit: 4,
    title: "Literal Equations & Rearranging Formulas",
    estimatedMinutes: 14,
    prereqs: ["U4.S1", "U4.S2"],

    whyItMatters:
      "A literal equation is just a formula with more than one letter—like $d = rt$, $P = 2l + 2w$, or $Ax + By = C$. Rearranging a formula for a target letter lets you solve for slope-intercept form ($y = mx + b$) in Unit 8 and find missing heights or bases in Unit 9 geometry formulas without memorizing ten separate versions of the same rule.",

    intuition:
      "Students freeze on literal equations because you cannot combine letters like $12 - 2x$ into a single number—you just leave the operation written down! Whenever a formula feels abstract, write a **number twin** right beside it. Compare $2x + 3y = 12$ (solve for $y$) with $Ax + By = C$ (solve for $y$). On the left, you subtract $2x$ ($3y = 12 - 2x$) and divide by $3$ ($y = \\frac{12 - 2x}{3}$). On the right, you do the EXACT same two moves: subtract $Ax$ ($By = C - Ax$) and divide by $B$ ($y = \\frac{C - Ax}{B}$). Treat every non-target letter as if it were an ordinary number!",

    keyRule: {
      label: "Same Inverse Moves, Treat Other Letters as Numbers",
      latex: "Ax + By = C \\;\\xrightarrow{-Ax}\\; By = C - Ax \\;\\xrightarrow{\\div B}\\; y = \\frac{C - Ax}{B}",
      summary: "Highlight the target variable, treat every other letter like an ordinary constant, and apply the exact same inverse operations to isolate it."
    },

    steps: [
      {
        title: "Circle or highlight the ONE target variable",
        body: "Keep your eyes locked on the letter you are solving for (e.g., $y$ in $Ax + By = C$ or $h$ in $A = \\frac{1}{2}bh$). Every other letter behaves like a plain number."
      },
      {
        title: "Clear fractions first if the formula has one",
        body: "For $A = \\frac{1}{2}bh$, multiply both sides by $2$ first ($2A = bh$) so no stacked fractions appear."
      },
      {
        title: "Peel off added or subtracted terms first",
        body: "In $P = 2l + 2w$ (solving for $w$), subtract $2l$ from both sides first to get $P - 2l = 2w$."
      },
      {
        title: "Divide the ENTIRE other side by the target's multiplier",
        body: "Dividing $P - 2l = 2w$ by $2$ gives $w = \\frac{P - 2l}{2}$ (or $\\frac{P}{2} - l$). Make sure EVERY term on the other side gets divided!"
      }
    ],

    microLabId: "U4.M2",
    microLabMission: 2,
    contrastCard: {
      title: "Numeric vs. Literal Equation in Lockstep",
      leftTitle: "Numeric: 2x + 3y = 12 (for y)",
      rightTitle: "Literal: Ax + By = C (for y)",
      steps: [
        { leftLatex: "2x + 3y = 12", rightLatex: "Ax + By = C", note: "Highlight the target letter y in both equations." },
        { leftLatex: "3y = 12 - 2x", rightLatex: "By = C - Ax", note: "Subtract the x-term from both sides." },
        { leftLatex: "y = \\frac{12 - 2x}{3} = 4 - \\frac{2}{3}x", rightLatex: "y = \\frac{C - Ax}{B}", note: "Divide EVERY term on the right by the coefficient of y." }
      ]
    },

    examples: [
      {
        id: "u4s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Triangle Area Formula)",
        promptText: "Solve $A = \\frac{1}{2}bh$ for $h$:",
        promptLatex: "A = \\frac{1}{2}bh \\quad (\\text{solve for } h)",
        steps: [
          { latex: "2A = bh", note: "Multiply both sides by 2 to clear the fraction 1/2 cleanly." },
          { latex: "h = \\frac{2A}{b}", note: "Divide both sides by b to isolate h. Check with b = 6, h = 4: A = 12, and 2(12)/6 = 4 ✓." }
        ]
      },
      {
        id: "u4s5-ex2",
        mode: "predict",
        label: "Example 2 — Dividing Every Term in Perimeter Formula",
        promptText: "Solve $P = 2l + 2w$ for $w$:",
        promptLatex: "P = 2l + 2w \\quad (\\text{solve for } w)",
        steps: [
          {
            decision: {
              question: "After subtracting 2l to get P − 2l = 2w, what do you get when you divide both sides by 2?",
              options: [
                {
                  label: "w = (P − 2l) / 2 (or P/2 − l)",
                  correct: true,
                  feedback: "Right! Dividing both sides by 2 divides the entire quantity P − 2l."
                },
                {
                  label: "w = P − l (canceling only the 2 on 2l)",
                  correct: false,
                  feedback: "Trap! You must divide P by 2 as well, not just 2l! Check P = 20, l = 6, w = 4: (20 − 12)/2 = 4 ✓, while 20 − 6 = 14."
                }
              ]
            },
            latex: "w = \\frac{P - 2l}{2}",
            annotation: "Divide the entire left side by 2 (equivalently, P/2 − l)."
          }
        ]
      },
      {
        id: "u4s5-ex3",
        mode: "predict",
        label: "Example 3 — Temperature Formula with Parentheses",
        promptText: "Solve $C = \\frac{5}{9}(F - 32)$ for $F$:",
        promptLatex: "C = \\frac{5}{9}(F - 32) \\quad (\\text{solve for } F)",
        steps: [
          {
            decision: {
              question: "Before adding 32, how should you clear the outside 5/9 cleanly?",
              options: [
                {
                  label: "Multiply both sides by the reciprocal 9/5 first",
                  correct: true,
                  feedback: "Right! Multiplying by 9/5 immediately frees (F − 32) without ugly fractions."
                },
                {
                  label: "Add 32 to both sides first",
                  correct: false,
                  feedback: "−32 is trapped inside parentheses multiplied by 5/9—clear the outside 5/9 first!"
                }
              ]
            },
            latex: "\\frac{9}{5}C = F - 32",
            annotation: "Multiply both sides by 9/5 to cancel 5/9."
          },
          {
            latex: "F = \\frac{9}{5}C + 32",
            annotation: "Add 32 to both sides. Check C = 0° → F = 32° ✓!"
          }
        ]
      }
    ],

    traps: [
      {
        title: "Dividing only ONE term on the other side",
        wrongLatex: "3y = 12 - 2x \\implies y = 4 - 2x",
        rightLatex: "3y = 12 - 2x \\implies y = \\frac{12 - 2x}{3} = 4 - \\frac{2}{3}x",
        whyWrong: "Dividing the right side by $3$ means BOTH $12$ and $-2x$ get divided by $3$, not just $12$.",
        numericProof: "Test $x = 3$: Original gives $3y = 12 - 6 = 6 \\implies y = 2$. Wrong gives $4 - 6 = -2 \\neq 2$!"
      },
      {
        title: "Forgetting to flip the sign when moving a letter term across =",
        wrongLatex: "Ax + By = C \\implies By = C + Ax",
        rightLatex: "Ax + By = C \\implies By = C - Ax",
        whyWrong: "Because $+Ax$ is added on the left, moving it to the right requires SUBTRACTING $Ax$ from both sides.",
        numericProof: "Check with $2(3) + 3(2) = 12$: $3(2) = 12 - 2(3) = 6\\;\\checkmark$, not $12 + 6 = 18$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Literal Equations",
      bullets: [
        "Highlight the target letter and treat every other letter as an ordinary number.",
        "Undo addition/subtraction first, then divide the ENTIRE other side by the target's coefficient.",
        "Plug in friendly test numbers (like $b = 6, h = 4$) to verify your rearranged formula in 3 seconds."
      ],
      exampleLatex: "Ax + By = C \\implies By = C - Ax \\implies y = \\frac{C - Ax}{B}"
    }
  };

  LessonsData["U4.S6"] = {
    id: "U4.S6",
    unit: 4,
    title: "Linear Equation Modeling (Word Problems)",
    estimatedMinutes: 14,
    prereqs: ["U3.S5", "U4.S2", "U4.S3"],

    whyItMatters:
      "Word problems feel hard only when you try to jump straight from a paragraph to a final number in your head. Breaking every problem into four calm boxes—Define the unknown, Write the equation, Solve it, and Check back into the story—turns gym-plan comparisons, perimeter puzzles, and consecutive-integer riddles into routine Unit 4 equations.",

    intuition:
      "Almost every Prealgebra equation word problem belongs to one of four simple blueprints. A **flat fee + per-unit rate** story (like \"45-dollar signup plus 12 dollars per month equals 117 dollars\") always builds `Start + Rate × x = Total` ($45 + 12m = 117$). A **break-even comparison** sets two plans equal ($45 + 12m = 20 + 17m$). An **algebraic perimeter** adds ALL FOUR sides of a rectangle ($2l + 2w = P$, not just $l + w$!). And **consecutive integers** step by $+1$ ($n, n+1, n+2$), while consecutive *even* or *odd* integers step by $+2$ ($n, n+2, n+4$). Separating the setup from the solving keeps your head completely clear.",

    keyRule: {
      label: "The Four Word-Problem Blueprints",
      latex: "\\text{Start} + \\text{Rate}\\cdot x = \\text{Total} \\qquad|\\qquad \\text{Plan A} = \\text{Plan B} \\qquad|\\qquad 2l + 2w = P",
      summary: "Always name your variable with units first, match the story to its structure, solve with Unit 4 steps, and verify your final answer back in the original English sentences."
    },

    steps: [
      {
        title: "Box 1 — Define the unknown with units",
        body: "Read the final question sentence and assign one clear letter (e.g., \"Let $m$ = number of months\")."
      },
      {
        title: "Box 2 — Write the math equation from clue words",
        body: "Pair every recurring word (*per, each, every*) with $x$, keep one-time fees constant, and translate *is / equals / same cost* as `=`."
      },
      {
        title: "Box 3 — Solve the equation cleanly",
        body: "Ignore the story for a moment and solve your equation using Unit 4 inverse operations."
      },
      {
        title: "Box 4 — Sanity-check units and story",
        body: "Plug your answer back into the English story! Check that the sign, size, and units make sense—and verify whether the question asked for $x$ or for a larger piece like the rectangle's length ($2w + 3$)."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Clue-Word Map: Flat-Fee vs. Break-Even vs. Perimeter",
      leftTitle: "Single Plan (Total Given)",
      rightTitle: "Break-Even (Two Plans Equal)",
      steps: [
        { leftLatex: "\\text{\"\\$45 fee + \\$12/mo = \\$117\"}", rightLatex: "\\text{\"\\$45 + \\$12/mo vs. \\$20 + \\$17/mo\"}", note: "Spot 'per month' → attached to variable m; one-time fee stays constant." },
        { leftLatex: "45 + 12m = 117", rightLatex: "45 + 12m = 20 + 17m", note: "Left sets one plan equal to a target total; Right sets Plan A = Plan B." },
        { leftLatex: "12m = 72 \\implies m = 6 \\text{ months}", rightLatex: "25 = 5m \\implies m = 5 \\text{ months}", note: "Check both in the story: at 5 months both plans cost $105 ✓." }
      ]
    },

    examples: [
      {
        id: "u4s6-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Break-Even Comparison)",
        promptText: "Gym A charges $45 to join plus $12 per month. Gym B charges $20 to join plus $17 per month. After how many months do both gyms cost the exact same amount?",
        promptLatex: "45 + 12m = 20 + 17m",
        steps: [
          { latex: "\\text{Let } m = \\text{number of months}", note: "Box 1: Define the variable clearly with its units." },
          { latex: "45 + 12m = 20 + 17m", note: "Box 2: Set Gym A's total cost equal to Gym B's total cost." },
          { latex: "25 = 5m \\implies m = 5 \\text{ months}", note: "Box 3 & 4: Subtract 12m and 20, divide by 5. Check: Gym A = 45 + 60 = $105; Gym B = 20 + 85 = $105 ✓." }
        ]
      },
      {
        id: "u4s6-ex2",
        mode: "predict",
        label: "Example 2 — Algebraic Perimeter Trap",
        promptText: "A rectangle's length is $3$ meters longer than its width $w$, and its perimeter is $34$ meters. Find its width $w$.",
        promptLatex: "P = 34,\\quad l = w + 3",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which equation models the full perimeter of the rectangle?",
              options: [
                {
                  label: "2(w + 3) + 2w = 34 (all FOUR sides included)",
                  correct: true,
                  feedback: "Right! A rectangle has TWO lengths and TWO widths: 2l + 2w = 34."
                },
                {
                  label: "(w + 3) + w = 34 (only one length and one width)",
                  correct: false,
                  feedback: "Trap! That is only HALF the perimeter—a rectangle has 4 sides, so double both length and width!"
                }
              ]
            },
            latex: "2(w + 3) + 2w = 34 \\implies 4w + 6 = 34",
            annotation: "Distribute 2w + 6 + 2w = 34 and combine like terms."
          },
          {
            latex: "4w = 28 \\implies w = 7 \\text{ meters}",
            annotation: "Check: width = 7, length = 10, perimeter = 7 + 10 + 7 + 10 = 34 m ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Using only TWO sides instead of all FOUR sides for rectangle perimeter",
        wrongLatex: "(w + 3) + w = 34 \\implies w = 15.5",
        rightLatex: "2(w + 3) + 2w = 34 \\implies w = 7",
        whyWrong: "Perimeter walks all the way around all FOUR sides: two widths plus two lengths.",
        numericProof: "If $w = 15.5$ and $l = 18.5$, all 4 sides add to $68 \\neq 34$! With $w = 7, l = 10$, $2(7) + 2(10) = 34\\;\\checkmark$."
      },
      {
        title: "Stepping consecutive ODD integers by +1 instead of +2",
        wrongLatex: "n + (n + 1) + (n + 2) = 39",
        rightLatex: "n + (n + 2) + (n + 4) = 39 \\implies n = 11 \\; (11, 13, 15)",
        whyWrong: "Odd integers skip every even number—from $11$ to $13$ to $15$ adds $+2$ each time, NOT $+1$!",
        numericProof: "$11 + 13 + 15 = 39\\;\\checkmark$, whereas $n + (n+1) + (n+2) = 39$ gives $12, 13, 14$ (not all odd!)."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Equation Word Problems",
      bullets: [
        "Follow the 4 boxes: Define variable → Write equation → Solve → Check in story.",
        "Recurring words (*per, each*) multiply $x$; one-time fees stand alone.",
        "Rectangle perimeter uses ALL 4 sides ($2l + 2w = P$); consecutive odd/even integers step by $+2$."
      ],
      exampleLatex: "45 + 12m = 20 + 17m \\implies 25 = 5m \\implies m = 5"
    }
  };

  // =========================================================================
  // UNIT 5: LINEAR INEQUALITIES (U5.S1–U5.S5)
  // =========================================================================

  LessonsData["U5.S1"] = {
    id: "U5.S1",
    unit: 5,
    title: "Inequality Notation, Boundaries & Variable-on-Right Reading",
    estimatedMinutes: 11,
    prereqs: ["U1.S1"],

    whyItMatters:
      "Unlike an equation that pins down one single number, an inequality describes an entire shaded region of solutions on the number line. The most common graphing mistake happens when the variable sits on the right side (like $5 \\ge x$) and students blindly shade in the direction the symbol points instead of reading from $x$.",

    intuition:
      "Every inequality graph has just two decisions: **what kind of dot** sits on the boundary, and **which side gets shaded**. The dot rule is visual: if the symbol has an extra equals bar underneath ($\\le$ or $\\ge$), the boundary number IS included, so fill in a **closed dot (●)**. Without the bar ($<$ or $>$), the boundary is excluded, so draw an **open circle (○)**. For shading, NEVER trust the arrow tip unless $x$ is on the LEFT! Look at $5 \\ge x$: reading from $x$, the pointy end points at $x$, so $x$ is *less than or equal to* $5$ ($x \\le 5$). Test $x = 0$: is $5 \\ge 0$ true? Yes! So shade the side containing $0$ (to the LEFT).",

    keyRule: {
      label: "Read from x + Open vs. Closed Dot Rule",
      latex: "a \\ge x \\iff x \\le a \\qquad | \\qquad <, > \\;\\to\\; \\circ \\;(\\text{open}) \\quad|\\quad \\le, \\ge \\;\\to\\; \\bullet \\;(\\text{closed})",
      summary: "If x sits on the right, flip the entire statement around so x is on the left (keeping the symbol pointing at the same term), then test x = 0 to verify your shading."
    },

    steps: [
      {
        title: "Put the variable x on the LEFT first",
        body: "If you see $-4 \\ge x$ or $7 < x$, mirror the whole inequality so $x$ sits on the left while keeping the pointy tip aimed at the exact same side: $-4 \\ge x \\iff x \\le -4$ and $7 < x \\iff x > 7$."
      },
      {
        title: "Choose Open ○ vs. Closed ● for the boundary dot",
        body: "Strict symbols ($<, >$) get an **open circle ○** (boundary excluded); inclusive symbols ($\\le, \\ge$) get a **closed dot ●** (boundary included)."
      },
      {
        title: "Shade the matching ray",
        body: "Once $x$ is on the left, $x < a$ or $x \\le a$ shades LEFT (smaller numbers); $x > a$ or $x \\ge a$ shades RIGHT (larger numbers)."
      },
      {
        title: "Run a 2-second test-point check (usually x = 0)",
        body: "Pick any number on your shaded side (like $0$) and plug it into the ORIGINAL inequality. If it makes a true statement, your shading is guaranteed right!"
      }
    ],

    microLabId: "U5.M0",
    contrastCard: {
      title: "Open ○ vs. Closed ● and Variable-on-Right Reading",
      leftTitle: "Strict (<, >) → Open ○",
      rightTitle: "Variable on Right (5 ≥ x)",
      steps: [
        { leftLatex: "x > -2 \\;(\\text{Is } -2 \\text{ included? No!})", rightLatex: "5 \\ge x \\;(\\text{Don't follow the tip!})", note: "Left: no equals bar means open circle ○ at −2. Right: x is on the right side." },
        { leftLatex: "\\text{Open } \\circ \\text{ at } -2,\\text{ shade RIGHT}", rightLatex: "5 \\ge x \\iff x \\le 5", note: "Mirror the whole statement so x sits on the left while the tip still points at x." },
        { leftLatex: "\\text{Test } x = 0: \\; 0 > -2 \\;\\checkmark", rightLatex: "\\text{Closed } \\bullet \\text{ at } 5,\\text{ shade LEFT (Test } 0: 5 \\ge 0\\;\\checkmark\\text{)}", note: "Testing x = 0 catches every backward-shading mistake instantly!" }
      ]
    },

    examples: [
      {
        id: "u5s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Variable on the Right)",
        promptText: "Rewrite with $x$ on the left and describe its number-line graph:",
        promptLatex: "-4 \\ge x",
        steps: [
          { latex: "x \\le -4", note: "Mirror the statement so x is on the left—notice the pointy end still points at x." },
          { latex: "\\text{Closed dot } \\bullet \\text{ at } -4, \\text{ shaded LEFT}", note: "Because ≤ includes −4, draw a closed dot at −4 and shade toward −5, −6, ..." },
          { latex: "\\text{Test } x = -10: \\; -4 \\ge -10 \\;\\checkmark", note: "Checking −10 in the original confirms the left side is the true solution region." }
        ]
      },
      {
        id: "u5s1-ex2",
        mode: "predict",
        label: "Example 2 — Don't Trust the Arrow Tip!",
        promptText: "Which direction does $3 < x$ shade on a number line?",
        promptLatex: "3 < x",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should you graph 3 < x?",
              options: [
                {
                  label: "Open circle ○ at 3, shaded RIGHT (because 3 < x means x > 3)",
                  correct: true,
                  feedback: "Right! Reading from x: x is GREATER than 3. Test x = 10: 3 < 10 ✓!"
                },
                {
                  label: "Open circle ○ at 3, shaded LEFT (following the < tip)",
                  correct: false,
                  feedback: "Trap! Test x = 0 on the left: is 3 < 0? False! Always read starting from x."
                }
              ]
            },
            latex: "3 < x \\iff x > 3",
            annotation: "Rewrite with x on the left: open circle ○ at 3, shaded RIGHT."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Shading in the direction the symbol points when x is on the right",
        wrongLatex: "5 \\ge x \\implies \\text{shade RIGHT from } 5",
        rightLatex: "5 \\ge x \\iff x \\le 5 \\implies \\text{shade LEFT from } 5",
        whyWrong: "The \"follow the tip\" shortcut ONLY works when $x$ is on the LEFT side.",
        numericProof: "Test $x = 10$ (to the right of $5$): is $5 \\ge 10$? FALSE! Test $x = 0$ (to the left): $5 \\ge 0$ is TRUE ✓."
      },
      {
        title: "Using a closed dot for strict < or >",
        wrongLatex: "x < 4 \\implies \\text{closed dot } \\bullet \\text{ at } 4",
        rightLatex: "x < 4 \\implies \\text{open circle } \\circ \\text{ at } 4",
        whyWrong: "$4$ is NOT strictly less than $4$ ($4 < 4$ is false), so $4$ must be excluded with an open circle.",
        numericProof: "Plug $x = 4$ into $x < 4$: $4 < 4$ is FALSE, proving $4$ is not in the solution set."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Inequality Notation & Graphing",
      bullets: [
        "Always mirror variable-on-right forms first: $5 \\ge x \\iff x \\le 5$.",
        "$<, >$ use an **open circle ○** (excluded); $\\le, \\ge$ use a **closed dot ●** (included).",
        "Test $x = 0$ (or another shaded number) in the original inequality to verify your ray."
      ],
      exampleLatex: "-4 \\ge x \\iff x \\le -4 \\quad (\\text{closed } \\bullet \\text{ at } -4,\\text{ shade left})"
    }
  };

  LessonsData["U5.S2"] = {
    id: "U5.S2",
    unit: 5,
    title: "Solving 1-Step & 2-Step Inequalities (When the Sign Flips)",
    estimatedMinutes: 13,
    prereqs: ["U4.S1", "U5.S1"],

    whyItMatters:
      "Solving an inequality uses the exact same inverse operations as solving an equation—with ONE famous twist: multiplying or dividing both sides by a negative flips the inequality symbol. The #1 trap is flipping on the wrong cue (like seeing a negative on the right-hand side of $3x < -12$ when you are actually dividing by positive $+3$).",

    intuition:
      "Start with a true fact you can see on the number line: $2 < 5$ ($2$ sits left of $5$). Add or subtract any number—say subtract $10$ from both sides—and both dots slide left together ($-8 < -5$): the order stays the same! Now multiply both sides by $-1$: multiplying by a negative reflects the entire number line across $0$ like a mirror, sending $2 \\to -2$ and $5 \\to -5$. Suddenly $-2$ sits to the RIGHT of $-5$, so $-2 > -5$—the symbol HAD to flip! That geometric mirror explains everything: **only multiplying or dividing by a NEGATIVE reflects the number line**. In $3x < -12$, you divide by POSITIVE $+3$, so the mirror never fires and $x < -4$ keeps its sign!",

    keyRule: {
      label: "The Mirror-Flip Rule (Divisor/Multiplier Sign Only)",
      latex: "3x < -12 \\;\\xrightarrow{\\div (+3)}\\; x < -4 \\;(\\text{NO flip}) \\qquad \\text{vs.} \\qquad -3x < 12 \\;\\xrightarrow{\\div (-3)}\\; x > -4 \\;(\\text{FLIP!})",
      summary: "Flip the inequality symbol ONLY when you multiply or divide both sides by a NEGATIVE number. Adding, subtracting, or dividing by a positive NEVER flips the sign."
    },

    steps: [
      {
        title: "Add or subtract across the symbol normally (never flip)",
        body: "Peel off the outside constant just like Unit 4: in $-2x + 5 \\le 13$, subtract $5$ from both sides to get $-2x \\le 8$ (no flip for subtracting!)."
      },
      {
        title: "Check the sign of the number you are multiplying or dividing BY",
        body: "Ignore whether the right-hand side is negative—look ONLY at the coefficient attached to $x$."
      },
      {
        title: "Flip the symbol IF AND ONLY IF that multiplier/divisor is negative",
        body: "Dividing $-2x \\le 8$ by $-2$ flips $\\le$ to $\\ge$, giving $x \\ge -4$. Dividing $4x < -20$ by $+4$ keeps $<$, giving $x < -5$."
      },
      {
        title: "Verify with one test point in the ORIGINAL inequality",
        body: "Test $x = 0$ in $-2x + 5 \\le 13$: $5 \\le 13$ is TRUE, and $0 \\ge -4$ is TRUE ✓! A 3-second test catches every missed or phantom flip."
      }
    ],

    microLabId: "U5.M1",
    contrastCard: null,

    examples: [
      {
        id: "u5s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Two-Step with Negative Coefficient)",
        promptText: "Solve for $x$:",
        promptLatex: "-2x + 5 \\le 13",
        steps: [
          { latex: "-2x \\le 8", note: "Subtract 5 from both sides. Subtracting NEVER flips the inequality sign." },
          { latex: "x \\ge -4", note: "Divide both sides by NEGATIVE −2, so flip ≤ to ≥! Check x = 0: −2(0) + 5 = 5 ≤ 13 ✓." }
        ]
      },
      {
        id: "u5s2-ex2",
        mode: "predict",
        label: "Example 2 — Catching the Phantom Flip Trap",
        promptText: "Solve for $x$:",
        promptLatex: "4x < -20",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, should you flip the < sign when solving 4x < −20?",
              options: [
                {
                  label: "No — you are dividing by POSITIVE +4, so keep < to get x < −5",
                  correct: true,
                  feedback: "Right! The −20 on the right does NOT trigger a flip—only dividing by a negative flips the sign."
                },
                {
                  label: "Yes — because −20 is negative, flip < to > to get x > −5",
                  correct: false,
                  feedback: "Phantom flip! Test x = 0 (which satisfies x > −5): is 4(0) < −20? 0 < −20 is FALSE!"
                }
              ]
            },
            latex: "x < -5",
            annotation: "Divide both sides by positive +4 (no flip). Check x = −6: 4(−6) = −24 < −20 ✓."
          }
        ]
      },
      {
        id: "u5s2-ex3",
        mode: "predict",
        label: "Example 3 — Multiplying by a Negative Reciprocal",
        promptText: "Solve for $x$:",
        promptLatex: "-\\frac{2}{3}x > -6",
        steps: [
          {
            decision: {
              question: "When you multiply both sides of (−2/3)x > −6 by −3/2, what happens to the > sign?",
              options: [
                {
                  label: "It flips to <, giving x < 9",
                  correct: true,
                  feedback: "Right! Multiplying by the negative reciprocal −3/2 reflects the number line, flipping > to <."
                },
                {
                  label: "It stays >, giving x > 9",
                  correct: false,
                  feedback: "Test x = 12 (which has x > 9): (−2/3)(12) = −8, and −8 > −6 is FALSE!"
                }
              ]
            },
            latex: "x < (-6)\\left(-\\frac{3}{2}\\right) = 9",
            annotation: "Flip > to < because you multiplied by negative −3/2. Check x = 0: 0 > −6 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Phantom sign flip (flipping when dividing by a positive number)",
        wrongLatex: "3x < -12 \\implies x > -4",
        rightLatex: "3x < -12 \\implies x < -4",
        whyWrong: "The divisor is **positive** ($+3$). Having a negative number ($-12$) sitting on the right side NEVER flips the inequality sign.",
        numericProof: "Test $x = 0$: $0$ fits $x > -4$, yet $3(0) = 0 < -12$ is FALSE! Meanwhile $x = -5$ gives $3(-5) = -15 < -12\\;\\checkmark$."
      },
      {
        title: "Forgetting to flip when dividing by a negative number",
        wrongLatex: "-3x < 12 \\implies x < -4",
        rightLatex: "-3x < 12 \\implies x > -4",
        whyWrong: "Dividing both sides by $-3$ reflects the number line across $0$, so $<$ MUST flip to $>$.",
        numericProof: "Test $x = 0$: $-3(0) = 0 < 12$ is TRUE ✓, so $0$ must be in your solution ($0 > -4$)."
      }
    ],

    errorDebugger: {
      id: "u5s2-err1",
      promptLatex: "3x < -12",
      lines: [
        { latex: "3x < -12", isError: false },
        { latex: "\\frac{3x}{3} > \\frac{-12}{3}", isError: true },
        { latex: "x > -4", isError: false }
      ],
      diagnoses: [
        { label: "Flipped the inequality sign even though both sides were divided by POSITIVE +3", correct: true },
        { label: "Computed −12 ÷ 3 incorrectly", correct: false },
        { label: "Should have subtracted 3 instead of dividing by 3", correct: false }
      ],
      testValue: { varName: "x", value: 0, originalResult: "0 < -12 (False!)", brokenResult: "0 > -4 (Claims True)", note: "x = 0 satisfies x > -4, yet 3(0) = 0 is NOT less than -12! Never flip when dividing by a positive." },
      fixedLatex: "x < -4"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: When the Inequality Sign Flips",
      bullets: [
        "Adding or subtracting NEVER flips the sign.",
        "Flip ONLY when multiplying or dividing both sides by a **NEGATIVE** number.",
        "Always run a 2-second test with $x = 0$ in the ORIGINAL inequality to verify the direction."
      ],
      exampleLatex: "3x < -12 \\implies x < -4 \\qquad \\text{vs.} \\qquad -3x < 12 \\implies x > -4"
    }
  };

  LessonsData["U5.S3"] = {
    id: "U5.S3",
    unit: 5,
    title: "Multi-Step Inequalities",
    estimatedMinutes: 13,
    prereqs: ["U3.S3", "U4.S2", "U5.S2"],

    whyItMatters:
      "Multi-step inequalities combine everything you have built so far: Unit 3 negative distribution, Unit 4 variables on both sides, and Unit 5's sign-flip check on the final division step. Keeping one calm checklist—clean each side, collect $x$, check the final divisor—prevents both sign-distribution errors and missed flips.",

    intuition:
      "Here is a great pro tip for multi-step inequalities with variables on both sides, like $5x - 3 > 8x + 6$: you can solve it **either** by moving $x$ to the left (getting $-3x > 9 \\implies x < -3$, flipping once) **or** by moving $x$ to the right to keep its coefficient positive ($-9 > 3x \\implies -3 > x \\iff x < -3$, mirroring at the end). Both paths land on the exact same truth ($x < -3$)! Whichever side you collect $x$ on, keep your eyes on the final step: if you divide by a negative, flip the sign; if $x$ ends up on the right, mirror it to the left before graphing.",

    keyRule: {
      label: "Multi-Step Inequality Playbook",
      latex: "\\text{Distribute} \\;\\to\\; \\text{Combine} \\;\\to\\; \\text{Collect } x \\;\\to\\; \\text{Divide (Flip iff } < 0\\text{)}",
      summary: "Simplify both sides cleanly first, collect variable terms on one side, watch the sign of your final divisor, and verify with a quick test point."
    },

    steps: [
      {
        title: "Distribute and combine like terms on each side separately",
        body: "Watch STOP walls like $4 - 2(x - 3) \\le 12$: distribute $-2$ first ($4 - 2x + 6 \\le 12$) and combine ($-2x + 10 \\le 12$)."
      },
      {
        title: "Collect variable terms onto one side (no flip for adding/subtracting)",
        body: "Move all $x$ terms to one side and all constants to the other. Adding or subtracting variable terms NEVER flips the sign."
      },
      {
        title: "Divide by the final coefficient—flip ONLY if negative",
        body: "If your final coefficient is negative (like $-2x \\le 2$), divide by $-2$ and flip to $x \\ge -1$. Leave non-integers as reduced improper fractions."
      },
      {
        title: "Check one easy number (like x = 0) in the ORIGINAL inequality",
        body: "Plugging $x = 0$ into $4 - 2(0 - 3) \\le 12$ gives $4 + 6 = 10 \\le 12$ (TRUE), matching $0 \\ge -1$ ✓!"
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Two Legal Paths to the Exact Same Solution",
      leftTitle: "Collect x on Left (Flip on ÷ −3)",
      rightTitle: "Collect x on Right (Mirror at End)",
      steps: [
        { leftLatex: "5x - 3 > 8x + 6", rightLatex: "5x - 3 > 8x + 6", note: "Start from the exact same inequality." },
        { leftLatex: "-3x > 9", rightLatex: "-9 > 3x", note: "Left subtracted 8x and added 3; Right subtracted 5x and subtracted 6." },
        { leftLatex: "x < -3 \\;(\\text{flipped } > \\text{ on } \\div -3)", rightLatex: "-3 > x \\iff x < -3 \\;(\\text{mirrored})", note: "Both paths produce the exact same solution x < −3!" }
      ]
    },

    examples: [
      {
        id: "u5s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Negative Distribution + Flip)",
        promptText: "Solve for $x$:",
        promptLatex: "4 - 2(x - 3) \\le 12",
        steps: [
          { latex: "4 - 2x + 6 \\le 12", note: "Distribute −2 across (x − 3), leaving 4 waiting behind the STOP wall." },
          { latex: "-2x + 10 \\le 12 \\implies -2x \\le 2", note: "Combine 4 + 6 = 10, then subtract 10 from both sides (no flip)." },
          { latex: "x \\ge -1", note: "Divide both sides by NEGATIVE −2 and flip ≤ to ≥! Check x = 0: 4 − 2(−3) = 10 ≤ 12 ✓." }
        ]
      },
      {
        id: "u5s3-ex2",
        mode: "predict",
        label: "Example 2 — Variables on Both Sides with Fraction Solution",
        promptText: "Solve for $x$ (leave as a reduced improper fraction):",
        promptLatex: "3(x - 1) > 7x + 4",
        steps: [
          {
            decision: {
              question: "After distributing to 3x − 3 > 7x + 4 and moving terms to get −4x > 7, what is the final step?",
              options: [
                {
                  label: "Divide by −4 AND flip > to <, giving x < −7/4",
                  correct: true,
                  feedback: "Right! Dividing by negative −4 flips > to <, and −7/4 is already reduced."
                },
                {
                  label: "Divide by −4 and keep >, giving x > −7/4",
                  correct: false,
                  feedback: "Test x = 0 (which fits x > −7/4): 3(−1) = −3 > 4 is FALSE! You must flip > to < when dividing by −4."
                }
              ]
            },
            latex: "-4x > 7 \\implies x < -\\frac{7}{4}",
            annotation: "Divide by −4 and flip > to <. Check x = −2: 3(−3) = −9 > −10 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Forgetting to flip on the final negative division after a long multi-step solve",
        wrongLatex: "5 - 3x \\le 17 \\implies -3x \\le 12 \\implies x \\le -4",
        rightLatex: "5 - 3x \\le 17 \\implies -3x \\le 12 \\implies x \\ge -4",
        whyWrong: "It is easy to focus on the algebra steps and forget the mirror flip on the very last line when dividing by $-3$.",
        numericProof: "Test $x = 0$: $5 - 3(0) = 5 \\le 17$ is TRUE, so $0$ belongs in the solution ($0 \\ge -4\\;\\checkmark$, NOT $0 \\le -4$!)."
      },
      {
        title: "Flipping the sign during negative distribution",
        wrongLatex: "-2(x - 3) < 8 \\implies -2x + 6 > 8",
        rightLatex: "-2(x - 3) < 8 \\implies -2x + 6 < 8 \\implies x > -1",
        whyWrong: "Distributing only REWRITES the left side in an equal form—it does NOT multiply both sides by a negative, so the sign does NOT flip until you actually divide both sides by $-2$!",
        numericProof: "Test $x = 0$: $-2(0 - 3) = +6 < 8$ is TRUE ✓, matching $0 > -1$."
      }
    ],

    errorDebugger: {
      id: "u5s3-err1",
      promptLatex: "5 - 2(x + 1) < 11",
      lines: [
        { latex: "5 - 2x - 2 < 11", isError: false },
        { latex: "3 - 2x < 11", isError: false },
        { latex: "-2x < 8", isError: false },
        { latex: "x < -4", isError: true }
      ],
      diagnoses: [
        { label: "Divided both sides by negative −2 without flipping < to >", correct: true },
        { label: "Distributed −2 across (x + 1) incorrectly", correct: false },
        { label: "Subtracted 3 from 11 incorrectly", correct: false }
      ],
      testValue: { varName: "x", value: 0, originalResult: "3 < 11 (True!)", brokenResult: "0 < -4 (Claims False)", note: "At x = 0: 5 - 2(1) = 3 < 11 is TRUE, so x = 0 MUST be a solution (x > -4, not x < -4)." },
      fixedLatex: "x > -4"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Multi-Step Inequalities",
      bullets: [
        "Distributing only rewrites one side—do NOT flip the sign during distribution.",
        "Collect variable terms on one side, then flip ONLY when dividing/multiplying both sides by a negative.",
        "Always check $x = 0$ in the ORIGINAL inequality before moving on."
      ],
      exampleLatex: "4 - 2(x - 3) \\le 12 \\implies -2x + 10 \\le 12 \\implies -2x \\le 2 \\implies x \\ge -1"
    }
  };

  LessonsData["U5.S4"] = {
    id: "U5.S4",
    unit: 5,
    title: "Compound Inequalities (AND / OR)",
    estimatedMinutes: 14,
    prereqs: ["U5.S1", "U5.S2", "U5.S3"],

    whyItMatters:
      "Real-world limits often have TWO boundaries at once—like a refrigerator temperature that must stay above $34^\\circ$ **AND** at most $40^\\circ$, or a warning alarm that fires if pressure drops below $20$ **OR** rises above $80$. Knowing the difference between **AND (overlap)** and **OR (either)**—and remembering to flip BOTH signs when dividing a three-part AND inequality by a negative—makes compound graphs effortless.",

    intuition:
      "Picture two separate tracks stacked above one number line. **AND** is strict: a number only survives if it is shaded on Track A **AND** Track B at the same time (the **overlap** between the two boundaries, written as a sandwich like $-2 < x \\le 5$). **OR** is generous: a number survives if it is shaded on Track A **OR** Track B (usually two rays pointing outward, like $x < -3 \\text{ or } x \\ge 2$). When solving a sandwiched AND inequality like $-5 < -2x + 1 \\le 9$, treat it like a 3-room house: whatever you do to the middle room, do to BOTH the left and right rooms too—and if you divide by a negative, flip **BOTH** inequality symbols!",

    keyRule: {
      label: "AND (Overlap Sandwich) vs. OR (Either Track)",
      latex: "a < x \\le b \\;(\\text{AND: between } a \\text{ and } b) \\qquad | \\qquad x < a \\text{ or } x \\ge b \\;(\\text{OR: either ray})",
      summary: "Apply every inverse move to ALL THREE parts of a sandwiched AND inequality—and if you multiply or divide by a negative, flip BOTH inequality signs and rewrite from least to greatest."
    },

    steps: [
      {
        title: "Identify AND (sandwich / overlap) vs. OR (two separate inequalities)",
        body: "For **OR**, solve each inequality separately and graph both rays on one number line. For **AND**, keep all three parts lined up together."
      },
      {
        title: "Apply each inverse move to ALL THREE parts of an AND sandwich",
        body: "In $-5 < -2x + 1 \\le 9$, subtract $1$ from the left, middle, AND right: $-6 < -2x \\le 8$."
      },
      {
        title: "If dividing by a negative, flip BOTH inequality symbols!",
        body: "Dividing $-6 < -2x \\le 8$ by $-2$ flips BOTH $<$ and $\\le$: $3 > x \\ge -4$. Never leave one sign unflipped!"
      },
      {
        title: "Rewrite from smallest number on left to largest on right",
        body: "Mirror $3 > x \\ge -4$ cleanly into $-4 \\le x < 3$ (keeping the equals bar attached to $-4$ and strict $<$ attached to $3$), then check $x = 0$."
      }
    ],

    microLabId: "U5.M2",
    contrastCard: null,

    examples: [
      {
        id: "u5s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Sandwiched AND)",
        promptText: "Solve for $x$:",
        promptLatex: "-7 < 2x - 3 \\le 7",
        steps: [
          { latex: "-4 < 2x \\le 10", note: "Add 3 to ALL THREE parts (−7 + 3 = −4, middle clears −3, 7 + 3 = 10)." },
          { latex: "-2 < x \\le 5", note: "Divide all three parts by positive +2 (no flip). Open ○ at −2, closed ● at 5, shaded between!" }
        ]
      },
      {
        id: "u5s4-ex2",
        mode: "predict",
        label: "Example 2 — Negative Middle Coefficient (Flip BOTH Signs!)",
        promptText: "Solve and write from smallest to largest:",
        promptLatex: "-5 < -2x + 1 \\le 9",
        steps: [
          {
            decision: {
              question: "After subtracting 1 from all three parts to get −6 < −2x ≤ 8, what happens when you divide all three parts by −2?",
              options: [
                {
                  label: "BOTH signs flip: 3 > x ≥ −4, which rewrites as −4 ≤ x < 3",
                  correct: true,
                  feedback: "Right! Dividing by negative −2 flips BOTH < and ≤, and notice the closed bar stays glued to −4!"
                },
                {
                  label: "Only the right sign flips: 3 < x ≥ −4",
                  correct: false,
                  feedback: "Half-flip error! Dividing a three-part inequality by −2 reflects the entire number line, flipping BOTH symbols."
                }
              ]
            },
            latex: "3 > x \\ge -4",
            annotation: "Divide all three parts by −2 and flip BOTH < → > and ≤ → ≥."
          },
          {
            latex: "-4 \\le x < 3",
            annotation: "Rewrite least-to-greatest: closed ● at −4, open ○ at 3. Check x = 0: −5 < 1 ≤ 9 ✓."
          }
        ]
      },
      {
        id: "u5s4-ex3",
        mode: "predict",
        label: "Example 3 — Solving a Compound OR Inequality",
        promptText: "Solve the compound OR inequality:",
        promptLatex: "2x + 1 < -5 \\quad \\text{or} \\quad 3x - 2 \\ge 4",
        steps: [
          {
            decision: {
              question: "How do you solve and graph an OR inequality?",
              options: [
                {
                  label: "Solve each piece separately (x < −3 or x ≥ 2) and keep EITHER shaded ray",
                  correct: true,
                  feedback: "Right! OR keeps any number that satisfies the first ray OR the second ray."
                },
                {
                  label: "Look only for numbers where BOTH rays overlap",
                  correct: false,
                  feedback: "Overlap is AND! For OR, x < −3 and x ≥ 2 never overlap—both rays stay in the final answer."
                }
              ]
            },
            latex: "2x < -6 \\;\\text{ or }\\; 3x \\ge 6 \\implies x < -3 \\;\\text{ or }\\; x \\ge 2",
            annotation: "Solve each inequality independently and shade both rays (open ○ at −3 left, closed ● at 2 right)."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Flipping only ONE sign in a three-part AND inequality (Half-Flip)",
        wrongLatex: "-4 < -2x \\le 6 \\implies 2 > x \\le -3",
        rightLatex: "-4 < -2x \\le 6 \\implies 2 > x \\ge -3 \\iff -3 \\le x < 2",
        whyWrong: "Dividing by $-2$ reflects ALL THREE parts at once, so BOTH inequality symbols must flip—and the equals bar stays attached to $-3$!",
        numericProof: "Test $x = 0$: original gives $-4 < 0 \\le 6$ (TRUE ✓), which sits cleanly inside $-3 \\le x < 2$."
      },
      {
        title: "Writing a compound OR answer as a broken sandwich",
        wrongLatex: "x < -3 \\text{ or } x \\ge 2 \\implies 2 \\le x < -3",
        rightLatex: "x < -3 \\text{ or } x \\ge 2 \\;(\\text{must stay two separate inequalities})",
        whyWrong: "No number can be simultaneously $\\ge 2$ AND $< -3$—only AND intervals can be written as a single sandwich!",
        numericProof: "Read $2 \\le x < -3$: it falsely claims $2 < -3$! Always keep OR inequalities separated by the word **or**."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Compound Inequalities (AND / OR)",
      bullets: [
        "**AND** = overlap (between two bounds); **OR** = either track (keep both rays).",
        "In a 3-part AND sandwich, apply every move to ALL THREE parts.",
        "Dividing by a negative flips **BOTH** inequality signs—then rewrite least-to-greatest."
      ],
      exampleLatex: "-5 < -2x + 1 \\le 9 \\implies -6 < -2x \\le 8 \\implies -4 \\le x < 3"
    }
  };

  LessonsData["U5.S5"] = {
    id: "U5.S5",
    unit: 5,
    title: "Inequality Language & Boundary Modeling",
    estimatedMinutes: 12,
    prereqs: ["U4.S6", "U5.S1", "U5.S2"],

    whyItMatters:
      "Real-world budgets, elevator weight limits, and minimum test-score targets rarely demand an exact equals sign—they set a ceiling or a floor. Translating English boundary words like **\"at most\"** and **\"at least\"** into the exact right symbol ($\\le, <, \\ge, >$) is the key to modeling every inequality word problem accurately.",

    intuition:
      "Two English phrases trick students every year because they sound opposite to the symbol they represent! Look at **\"at most 1,200 lbs\"** on an elevator sign: $1,200$ is the MAXIMUM ceiling, so the load $w$ must be **less than or equal to** $1,200$ ($w \\le 1200$)! Now look at **\"at least 80%\"** to pass a test: $80$ is the MINIMUM floor, so your score $s$ must be **greater than or equal to** $80$ ($s \\ge 80$)! Whenever a boundary phrase feels fuzzy, test the boundary number itself: \"Is hitting the exact limit allowed?\" If yes, add the equals bar ($\\le$ or $\\ge$); if not (*fewer than, exceeds, under, over*), keep it strict ($<$ or $>$).",

    keyRule: {
      label: "Boundary Keyword Dictionary",
      latex: "\\text{at most / no more than } (\\le) \\quad|\\quad \\text{at least / no fewer than } (\\ge) \\quad|\\quad \\text{fewer than } (<) \\quad|\\quad \\text{exceeds } (>)",
      summary: "'At most' sets a ceiling (≤); 'at least' sets a floor (≥). Always test whether the exact boundary number is allowed!"
    },

    steps: [
      {
        title: "Ask two questions: Ceiling or Floor? Boundary allowed?",
        body: "If the limit is a **ceiling** (cannot go over), use $<$ or $\\le$. If it is a **floor** (must reach or beat), use $>$ or $\\ge$. If hitting the exact limit is legal, include the equals bar!"
      },
      {
        title: "Build the expression using Unit 4's Start + Rate × x blueprint",
        body: "For a budget of $\\$60$ with a $\\$12$ shipping fee and $\\$8$ per shirt, write $12 + 8s \\le 60$."
      },
      {
        title: "Solve the inequality cleanly",
        body: "Subtract $12$ ($8s \\le 48$) and divide by $8$ ($s \\le 6$)."
      },
      {
        title: "Interpret whole-number limits carefully!",
        body: "If you can buy $s \\le 6.75$ shirts, you CANNOT buy $7$ shirts without blowing the budget—round DOWN to at most $6$ whole shirts! If you need $x \\ge 4.2$ hours to hit a savings goal, round UP to at least $5$ whole hours."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Ceiling Words ('At Most' ≤) vs. Floor Words ('At Least' ≥)",
      leftTitle: "Ceiling: 'At Most' / 'No More Than'",
      rightTitle: "Floor: 'At Least' / 'No Fewer Than'",
      steps: [
        { leftLatex: "\\text{\"Elevator holds at most 1,200 lbs\"}", rightLatex: "\\text{\"Need at least 80 to pass\"}", note: "Ask: can you go ABOVE 1,200? No (ceiling)! Can you score ABOVE 80? Yes (floor)!" },
        { leftLatex: "w \\le 1200", rightLatex: "s \\ge 80", note: "Both allow hitting the exact boundary (1,200 is safe; 80 passes), so both get the equals bar." },
        { leftLatex: "\\text{Strict cousin: \"under 1,200\"} \\to w < 1200", rightLatex: "\\text{Strict cousin: \"exceeds 80\"} \\to s > 80", note: "Strict words ('fewer than', 'exceeds') drop the equals bar." }
      ]
    },

    examples: [
      {
        id: "u5s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Budget Cap)",
        promptText: "You have a budget of **at most $65** for art supplies. A sketchbook costs $13 and paint tubes cost $6 each. What is the maximum number of paint tubes $t$ you can buy?",
        promptLatex: "13 + 6t \\le 65",
        steps: [
          { latex: "13 + 6t \\le 65", note: "'At most $65' is a ceiling that allows spending exactly $65 → use ≤." },
          { latex: "6t \\le 52 \\implies t \\le \\frac{52}{6} = 8\\frac{2}{3}", note: "Subtract 13 and divide by 6." },
          { latex: "\\text{At most } 8 \\text{ whole tubes}", note: "9 tubes would cost 13 + 54 = $67 (over budget!), while 8 tubes cost 13 + 48 = $61 ≤ $65 ✓." }
        ]
      },
      {
        id: "u5s5-ex2",
        mode: "predict",
        label: "Example 2 — Translating 'At Least' Without Flipping It",
        promptText: "A club needs to raise **at least $250**. They already have $70 and earn $15 per car washed ($c$). Write the inequality.",
        promptLatex: "\\text{Model \"at least } \\$250\\text{\"}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which symbol matches 'at least $250'?",
              options: [
                {
                  label: "70 + 15c ≥ 250 (250 is the minimum floor—250 or more works!)",
                  correct: true,
                  feedback: "Right! 'At least' means greater than or equal to (≥)."
                },
                {
                  label: "70 + 15c ≤ 250 (because 'least' sounds like less than)",
                  correct: false,
                  feedback: "Trap! If they raised $100, is that 'at least $250'? No! $250 is the FLOOR, so use ≥."
                }
              ]
            },
            latex: "70 + 15c \\ge 250 \\implies 15c \\ge 180",
            annotation: "Subtract 70 from both sides."
          },
          {
            latex: "c \\ge 12 \\text{ cars}",
            annotation: "Divide by 15: they must wash at least 12 cars. Check: 70 + 15(12) = $250 ✓."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Swapping 'at most' (≤) and 'at least' (≥)",
        wrongLatex: "\\text{\"at most 1,200\"} \\to w \\ge 1200",
        rightLatex: "\\text{\"at most 1,200\"} \\to w \\le 1200",
        whyWrong: "\"At most\" names the MAXIMUM ceiling—nothing over $1,200$ is allowed, so $w$ must be LESS than or equal to $1,200$.",
        numericProof: "Test $w = 2000$: does a $2,000$-lb load obey \"at most $1,200$ lbs\"? Definitely NOT! Test $w = 900$: $900 \\le 1200\\;\\checkmark$."
      },
      {
        title: "Dropping the equals bar on 'at most' or 'no more than'",
        wrongLatex: "\\text{\"no more than 50\"} \\to x < 50",
        rightLatex: "\\text{\"no more than 50\"} \\to x \\le 50",
        whyWrong: "Hitting $50$ is NOT \"more than $50$\"—so $50$ itself IS allowed and needs the equals bar ($\\le$).",
        numericProof: "Test $x = 50$: is $50$ \"no more than $50$\"? Yes! So $50$ must satisfy the inequality ($50 \\le 50\\;\\checkmark$)."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Inequality Boundary Words",
      bullets: [
        "**at most / no more than / cannot exceed** $\\implies \\le$ (ceiling, boundary included).",
        "**at least / no fewer than / minimum of** $\\implies \\ge$ (floor, boundary included).",
        "**fewer than / under** $\\implies <$; **exceeds / more than / over** $\\implies >$ (strict, boundary excluded)."
      ],
      exampleLatex: "\\text{\"At most \\$65\"}: 13 + 6t \\le 65 \\implies t \\le 8\\frac{2}{3} \\implies 8 \\text{ whole tubes}"
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
