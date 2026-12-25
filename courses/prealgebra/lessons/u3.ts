/** Prealgebra U3 canonical v2 lessons (U3.S1, U3.S2, U3.S3, U3.S4, U3.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

export const U3_LESSONS: Record<string, Lesson> = {
  "U3.S1": {
    "id": "U3.S1",
    "unit": "U3",
    "title": "Evaluating Expressions with Negative & Fractional Inputs",
    "estimatedMinutes": 11,
    "prereqs": [
      "U1.S4",
      "U1.S5",
      "U2.S2"
    ],
    "whyItMatters": "Evaluating an expression means plugging a given number into a variable's slot and computing the value cleanly. This is how you check every equation solution in Unit 4, verify every inequality in Unit 5, and plot points on a line in Unit 8. One simple habit—wrapping EVERY substituted number in parentheses—eliminates almost all sign-substitution errors.",
    "intuition": "Think of a variable like $x$ as an empty box waiting to hold a value. When you evaluate $x^2$ at $x = -3$, the ENTIRE value $-3$ goes inside the box: $(-3)^2 = (-3)(-3) = +9$. Now compare that to $-x^2$ at $x = -3$: there is ALREADY a minus sign sitting outside the box! Putting $-3$ inside parentheses gives $-(-3)^2$. By GEMS, you square $(-3)^2 = 9$ first and THEN apply the waiting outside minus sign, landing on $-9$. Without parentheses, $-x^2$ and $x^2$ blur together—parentheses make the exact structure impossible to misread.",
    "keyRule": {
      "label": "The Parentheses-First Substitution Rule",
      "latex": "\\text{Replace } x \\text{ with } (\\text{value}) \\implies -x^2 \\text{ at } x = -3 \\text{ is } -(-3)^2 = -(9) = -9",
      "summary": "Before computing anything, replace every variable letter with empty parentheses (), drop the number inside, and follow GEMS strictly."
    },
    "steps": [
      {
        "title": "Rewrite the expression with empty parentheses for each variable",
        "body": "For $2x^2 - 5x$ at $x = -3$, write $2(\\;\\;)^2 - 5(\\;\\;)$ first so every outside sign and exponent stays untouched."
      },
      {
        "title": "Drop the signed or fractional value inside each pair of parentheses",
        "body": "Fill in $-3$: $2(-3)^2 - 5(-3)$. Notice how $(-3)^2$ is protected while $-5(-3)$ clearly shows multiplication."
      },
      {
        "title": "Apply GEMS (Exponents before multiplication)",
        "body": "Square $(-3)^2 = 9$ first, then multiply: $2(9) = 18$ and $-5(-3) = +15$."
      },
      {
        "title": "Combine and simplify to an exact integer or reduced fraction",
        "body": "Finish cleanly: $18 + 15 = 33$. If the input is a fraction like $-\\frac{1}{2}$, pre-cancel before adding or subtracting."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Bare Substitution vs. Parenthesized Substitution (at x = −3)",
      "left": {
        "title": "x² at x = −3",
        "latex": "(\\;) ^2",
        "summary": "Square $-3$ to get 9."
      },
      "right": {
        "title": "−x² at x = −3",
        "latex": "-(\\;) ^2",
        "summary": "Square $-3$ to get 9. Then apply the minus sign outside to get $-9$."
      },
      "steps": [
        {
          "leftLatex": "(\\;) ^2",
          "rightLatex": "-(\\;) ^2",
          "note": "Draw empty parentheses wherever x sits—keep the outside minus sign outside!"
        },
        {
          "leftLatex": "(-3)^2 = (-3)(-3)",
          "rightLatex": "-(-3)^2 = -(9)",
          "note": "Square (-3) first in BOTH expressions."
        },
        {
          "leftLatex": "+9",
          "rightLatex": "-9",
          "note": "Parentheses show immediately why x² gives +9 while −x² gives −9."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Negative Input)",
        "prompt": "Evaluate $a - b^2$ when $a = -4$ and $b = -3$:",
        "promptLatex": "a - b^2 \\quad \\text{at } a = -4,\\; b = -3",
        "steps": [
          {
            "latex": "(-4) - (-3)^2",
            "annotation": "Replace a with (-4) and b with (-3); keep the subtraction sign waiting outside (-3)²."
          },
          {
            "latex": "-4 - (9)",
            "annotation": "Exponents beat subtraction: (-3)² = +9. Do NOT cancel the two minus signs first!"
          },
          {
            "latex": "-13",
            "annotation": "Finish subtracting: -4 - 9 = -13."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Fractional Negative Input",
        "prompt": "Evaluate $6x - 4x^2$ when $x = -\\frac{1}{2}$:",
        "promptLatex": "6x - 4x^2 \\quad \\text{at } x = -\\frac{1}{2}",
        "steps": [
          {
            "latex": "6\\left(-\\frac{1}{2}\\right) - 4\\left(\\frac{1}{4}\\right)",
            "annotation": "Substitute (-1/2) in parentheses and evaluate (-1/2)² = +1/4 first."
          },
          {
            "latex": "-3 - 1 = -4",
            "annotation": "Pre-cancel 6 · (-1/2) = -3 and 4 · (1/4) = 1, then compute -3 - 1 = -4."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Dropping parentheses when plugging a negative into x²",
        "text": "Without parentheses, $-4^2$ squares only the $4$ and leaves the minus sign out front—changing the sign of the answer. The square of ANY nonzero real number $x^2 = x \\cdot x$ must be positive: $(-4)(-4) = +16$.",
        "wrongLatex": "x^2 \\text{ at } x = -4 \\implies -4^2 = -16",
        "rightLatex": "x^2 \\text{ at } x = -4 \\implies (-4)^2 = +16"
      },
      {
        "title": "Canceling the subtraction sign with a negative input before squaring",
        "text": "Exponents always run before subtraction—compute $(-3)^2 = 9$ first, then subtract from $10$. Since $x^2 = 9$ whether $x = 3$ or $x = -3$, $10 - x^2$ MUST equal $10 - 9 = 1$ in both cases!",
        "wrongLatex": "10 - x^2 \\text{ at } x = -3 \\implies 10 + 3^2 = 19",
        "rightLatex": "10 - x^2 \\text{ at } x = -3 \\implies 10 - (-3)^2 = 10 - 9 = 1"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Evaluate } x^2 - 4x \\text{ when } x = -3",
      "lines": [
        {
          "latex": "x^2 - 4x"
        },
        {
          "latex": "-3^2 - 4(-3)"
        },
        {
          "latex": "-9 + 12"
        },
        {
          "latex": "3"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Dropped parentheses around $-3$ when substituting into $x^2$, turning $(-3)^2 = +9$ into $-3^2 = -9$",
          "correct": true
        },
        {
          "label": "Multiplied $-4(-3)$ as $+12$ instead of $-12$",
          "correct": false
        },
        {
          "label": "Added $-9 + 12$ incorrectly",
          "correct": false
        }
      ],
      "counterexample": "With parentheses: $(-3)^2 - 4(-3) = 9 + 12 = 21$. Bare substitution gave $-9 + 12 = 3$ (mismatch!).",
      "fixedLatex": "(-3)^2 - 4(-3) = 9 + 12 = 21"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U3.S2": {
    "id": "U3.S2",
    "unit": "U3",
    "title": "Combining Like Terms",
    "estimatedMinutes": 13,
    "prereqs": [
      "U1.S2",
      "U2.S2",
      "U3.S1"
    ],
    "whyItMatters": "Simplifying an algebraic expression means gathering matching terms together so every variable family appears only once. Two habits make this rock-solid: keeping every $+$ or $-$ sign glued to the term directly after it, and resisting the urge to force unlike terms like $3x + 5$ into one single piece.",
    "intuition": "Think of $3x + 5$ as \"3 boxes of apples plus 5 loose apples\"—unless you know how many apples are inside each box ($x$), you CANNOT collapse $3x + 5$ into $8x$! Test it with $x = 2$: $3(2) + 5 = 11$, while $8(2) = 16$ (mismatch!). Only **like terms**—terms with the EXACT same variable letters raised to the EXACT same exponents—can combine. That means $3x^2$ and $2x^2$ combine to $5x^2$ (keep the $x^2$ unchanged, just add coefficients), while $3x^2$ and $-5x$ stay separate because $x^2$ and $x$ are different powers. And remember: every term owns the sign right in front of it!",
    "keyRule": {
      "label": "Like-Terms Rule (Same Letters, Same Exponents)",
      "latex": "ax + bx = (a + b)x \\qquad \\text{and} \\qquad ax^2 + bx \\text{ CANNOT combine}",
      "summary": "Keep each term's leading sign glued to it, add or subtract ONLY the coefficients of matching variable-exponent families, and leave the exponent unchanged."
    },
    "steps": [
      {
        "title": "Slice the expression into sign-locked tiles",
        "body": "Keep every $+$ or $-$ attached to the term right after it: $3x^2 - 5x + 2x^2 + x - 7$ becomes `[+3x²] [-5x] [+2x²] [+1x] [-7]`."
      },
      {
        "title": "Reveal any invisible coefficient of 1 or −1",
        "body": "A bare $+x$ means $+1x$ and a bare $-x$ means $-1x$. Writing the $1$ keeps you from dropping it when adding coefficients."
      },
      {
        "title": "Group ONLY exact variable-exponent matches",
        "body": "$x^2y$ matches $x^2y$, NOT $xy$ and NOT $xy^2$. Plain numbers (constants) only combine with other plain numbers."
      },
      {
        "title": "Combine coefficients and leave unlike terms separate",
        "body": "Add the coefficients using Unit 1 & 2 rules (keeping the variable and exponent unchanged). Stop when no matching families remain—do NOT force $2x + 7$ into $9x$."
      }
    ],
    "microLabId": "U3.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Mixed Powers & Signs)",
        "prompt": "Combine like terms:",
        "promptLatex": "3x^2 - 5x + 2x^2 + x - 7",
        "steps": [
          {
            "latex": "(3x^2 + 2x^2) + (-5x + 1x) - 7",
            "annotation": "Group matching families while keeping every leading minus sign attached to its term."
          },
          {
            "latex": "5x^2 - 4x - 7",
            "annotation": "Add coefficients only (3 + 2 = 5 on x²; -5 + 1 = -4 on x). Stop here—x², x, and -7 are unlike terms."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Multi-Variable Power Trap",
        "prompt": "Simplify:",
        "promptLatex": "3x^2y - 5xy + 2x^2y + 4xy",
        "steps": [
          {
            "latex": "(3x^2y + 2x^2y) + (-5xy + 4xy)",
            "annotation": "Group exact matches: x²y terms together, xy terms together."
          },
          {
            "latex": "5x^2y - xy",
            "annotation": "Combine coefficients: 3 + 2 = 5 and -5 + 4 = -1 (written -xy)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Fractional Coefficients",
        "prompt": "Combine like terms:",
        "promptLatex": "\\frac{1}{2}x - 3 + \\frac{1}{3}x + 5",
        "steps": [
          {
            "latex": "\\left(\\frac{3}{6}x + \\frac{2}{6}x\\right) + (-3 + 5)",
            "annotation": "Scale x-coefficients to LCD = 6 and group constants -3 and +5."
          },
          {
            "latex": "\\frac{5}{6}x + 2",
            "annotation": "Finish both families and stop—(5/6)x and +2 are unlike terms."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Forcing unlike terms into one term (Forced Closure)",
        "text": "$3x$ has a variable $x$ and $5$ is a plain constant—they are unlike terms and CANNOT combine. Test $x = 2$: $3(2) + 5 = 11$, while $8(2) = 16$ (mismatch!).",
        "wrongLatex": "3x + 5 = 8x",
        "rightLatex": "3x + 5 \\text{ is already simplified}"
      },
      {
        "title": "Adding exponents when adding like terms",
        "text": "Adding counts how many $x^2$ tiles you have (4 of them + 2 of them = 6 of them)—exponents only change when MULTIPLYING. Test $x = 2$: $4(4) + 2(4) = 24 = 6(4)$, whereas $6(2^4) = 96$ (mismatch!).",
        "wrongLatex": "4x^2 + 2x^2 = 6x^4",
        "rightLatex": "4x^2 + 2x^2 = 6x^2"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Simplify: } 4x + 5 - x + 2",
      "lines": [
        {
          "latex": "4x + 5 - x + 2"
        },
        {
          "latex": "3x + 7"
        },
        {
          "latex": "10x"
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "Combined unlike terms 3x and +7 into 10x instead of stopping at 3x + 7",
          "correct": true
        },
        {
          "label": "Subtracted 4x − x incorrectly",
          "correct": false
        },
        {
          "label": "Added 5 + 2 incorrectly",
          "correct": false
        }
      ],
      "counterexample": "At x = 2: 3(2) + 7 = 13, while 10(2) = 20 (mismatch!).",
      "fixedLatex": "3x + 7"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U3.S3": {
    "id": "U3.S3",
    "unit": "U3",
    "title": "Distributing Numbers and Negatives",
    "estimatedMinutes": 14,
    "prereqs": [
      "U1.S3",
      "U3.S2"
    ],
    "whyItMatters": "Parentheses act like a sealed package: the multiplier sitting right outside must be multiplied into EVERY term inside before you can combine like terms or solve an equation. Distributing a negative number is one of the top two sign traps in Algebra I—mastering it now makes multi-step equations in Unit 4 feel smooth and automatic.",
    "intuition": "Think of $3(10 + 2)$: you can either add inside first ($3 \\cdot 12 = 36$) or multiply $3$ by each piece and add ($3 \\cdot 10 + 3 \\cdot 2 = 30 + 6 = 36$). With variables like $3(x + 2)$, you cannot combine $x$ and $2$, so multiplying into each piece is your ONLY way to open the parentheses. The same rule holds for negatives: in $-2(3x - 4)$, the minus sign belongs to the $2$, so both $3x$ and $-4$ get multiplied by $-2$—and watch what happens to the second term: $(-2)(-4) = +8$.",
    "keyRule": {
      "label": "The Distributive Property",
      "latex": "a(b + c) = ab + ac \\qquad \\text{and} \\qquad -(b - c) = -1(b - c) = -b + c",
      "summary": "Keep the sign attached to the outside multiplier and multiply it into every single term inside the parentheses."
    },
    "steps": [
      {
        "title": "Check for a STOP wall first",
        "body": "In $5 - 2(3x - 4)$, the $-2$ is glued to the parentheses by multiplication. Never subtract $5 - 2$ first—leave $5$ waiting outside until the parentheses are gone."
      },
      {
        "title": "Reveal any hidden −1",
        "body": "If you only see a minus sign in front of parentheses, like $-(4x - 7)$, rewrite it as $-1(4x - 7)$ so you don't drop the sign on the second term."
      },
      {
        "title": "Multiply into every inside term (watching signs)",
        "body": "Keep each inside term's sign glued to it: $(-2)(3x) = -6x$ and $(-2)(-4) = +8$."
      },
      {
        "title": "Bring down outside terms and combine like terms",
        "body": "Write everything on one clean line ($5 - 6x + 8$) and combine matching terms ($-6x + 13$)."
      }
    ],
    "microLabId": "U3.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through",
        "prompt": "Distribute and simplify:",
        "promptLatex": "-3(2x - 5)",
        "steps": [
          {
            "latex": "(-3)(2x) + (-3)(-5)",
            "annotation": "Multiply the outside -3 into BOTH inside terms: 2x and -5."
          },
          {
            "latex": "-6x + 15",
            "annotation": "Watch the second sign: negative times negative flips to positive (+15)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Preceding Constant Trap",
        "prompt": "Simplify completely:",
        "promptLatex": "5 - 2(3x - 4)",
        "steps": [
          {
            "latex": "5 - 6x + 8",
            "annotation": "(-2)(3x) = -6x and (-2)(-4) = +8. The 5 waits unchanged in front."
          },
          {
            "latex": "-6x + 13",
            "annotation": "Combine the plain numbers: 5 + 8 = 13."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Fractional Negative Multiplier",
        "prompt": "Simplify completely:",
        "promptLatex": "-\\frac{2}{3}(6x - 9)",
        "steps": [
          {
            "latex": "-\\frac{2}{3}(6x) = -4x",
            "annotation": "Shrink before multiplying: 6 ÷ 3 = 2, then −2 · 2 = −4."
          },
          {
            "latex": "-\\frac{2}{3}(-9) = +6",
            "annotation": "Shrink again: 9 ÷ 3 = 3, then 2 · 3 = 6. A negative times a negative is positive."
          },
          {
            "latex": "-4x + 6",
            "annotation": "Put the two products together."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Subtracting in front of parentheses before distributing",
        "text": "Order of operations requires multiplying $-2$ into $(3x - 4)$ before subtracting from $5$. Test $x = 2$: Original $= 5 - 2(2) = 1$; Wrong $= 9(2) - 12 = 6$ (mismatch!).",
        "wrongLatex": "5 - 2(3x - 4) = 3(3x - 4) = 9x - 12",
        "rightLatex": "5 - 2(3x - 4) = 5 - 6x + 8 = -6x + 13"
      },
      {
        "title": "Only multiplying the first term (or dropping the sign on the second)",
        "text": "The outside $-3$ must multiply BOTH $2x$ AND $-5$, flipping $-5$ to $+15$. Test $x = 1$: Original $= -3(-3) = +9$; Wrong $= -6 - 5 = -11$ (mismatch!).",
        "wrongLatex": "-3(2x - 5) = -6x - 5",
        "rightLatex": "-3(2x - 5) = -6x + 15"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "7 - 3(2x - 5)",
      "lines": [
        {
          "latex": "7 - 3(2x - 5)"
        },
        {
          "latex": "7 - 6x - 15"
        },
        {
          "latex": "-6x - 8"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Dropped the negative sign when multiplying (−3)(−5); it should be +15",
          "correct": true
        },
        {
          "label": "Should have subtracted 7 − 3 first",
          "correct": false
        },
        {
          "label": "Combined 7 and −15 incorrectly",
          "correct": false
        }
      ],
      "counterexample": "At x = 2: Original = 7 - 3(-1) = 10; Broken = -6(2) - 8 = -20.",
      "fixedLatex": "7 - 6x + 15 = -6x + 22"
    },
    "widgets": [],
    "visual": PICTURES["U3.S3"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U3.S4": {
    "id": "U3.S4",
    "unit": "U3",
    "title": "Factoring Out the GCF",
    "estimatedMinutes": 12,
    "prereqs": [
      "U0.S4",
      "U3.S3"
    ],
    "whyItMatters": "Factoring out the Greatest Common Factor (GCF) is simply the Distributive Property running in reverse. Being able to pull out the largest common factor—including a negative GCF when the leading term is negative—is the first step of almost every factoring problem in Algebra I.",
    "intuition": "In the previous lesson, you distributed $-3(2x - 5)$ to get $-6x + 15$. Now run the movie backward! Look at $-6x + 15$: both $6$ and $15$ divide cleanly by $3$, and the leading term is negative, so pull $-3$ outside a pair of parentheses. What goes inside? Divide EVERY term by $-3$: $\\frac{-6x}{-3} = 2x$ and $\\frac{+15}{-3} = -5$, giving $-3(2x - 5)$. Best of all, factoring has a built-in 3-second lie detector: multiply your factored answer back out! If it matches the original expression term-for-term and the inside terms share no factor $> 1$, your answer is 100% right.",
    "keyRule": {
      "label": "Factoring = Reverse Distribution",
      "latex": "ab + ac = a(b + c) \\qquad \\text{and} \\qquad -6x + 15 = -3(2x - 5)",
      "summary": "Pull out the GREATEST common factor (negative if the leading term is negative), divide every term by that GCF, and verify by distributing back."
    },
    "steps": [
      {
        "title": "Find the GREATEST common factor of all coefficients",
        "body": "Check all terms, not just the first two! For $12x - 18$, $2$ and $3$ are common factors, but the GREATEST common factor is $6$."
      },
      {
        "title": "If the leading term is negative, pull out the NEGATIVE GCF",
        "body": "For $-6x + 15$, pull out $-3$ so the first term inside the parentheses starts cleanly positive ($2x$)."
      },
      {
        "title": "Divide EVERY term by the GCF to fill the parentheses",
        "body": "Watch signs carefully when dividing by a negative GCF—every inside sign flips: $\\frac{-6x}{-3} = 2x$ and $\\frac{+15}{-3} = -5$. If a term equals the GCF itself, leave a $1$ placeholder ($5x + 5 = 5(x + 1)$)!"
      },
      {
        "title": "Distribute back out to check your work",
        "body": "Multiply your outside GCF back into every inside term and confirm you land on the exact original expression, with no common factor $> 1$ remaining inside."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Distributing Forward vs. Factoring Backward",
      "left": {
        "title": "Distribute (Forward)",
        "latex": "-3(2x - 5)",
        "summary": "Multiply each term by $-3$. The result is $-6x + 15$."
      },
      "right": {
        "title": "Factor GCF (Reverse)",
        "latex": "-6x + 15",
        "summary": "Divide each term by the GCF, $-3$. Every sign flips, and the result is $-3(2x - 5)$."
      },
      "steps": [
        {
          "leftLatex": "-3(2x - 5)",
          "rightLatex": "-6x + 15",
          "note": "Forward removes parentheses; Reverse builds parentheses."
        },
        {
          "leftLatex": "(-3)(2x) + (-3)(-5)",
          "rightLatex": "\\text{GCF} = -3: \\; \\frac{-6x}{-3} = 2x,\\; \\frac{+15}{-3} = -5",
          "note": "Forward multiplies by −3; Reverse divides every term by −3."
        },
        {
          "leftLatex": "-6x + 15",
          "rightLatex": "-3(2x - 5)",
          "note": "Notice every sign flips when pulling out a negative GCF!"
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Positive GCF with Placeholder 1)",
        "prompt": "Factor completely:",
        "promptLatex": "12x - 18y + 6",
        "steps": [
          {
            "latex": "\\text{GCF}(12, 18, 6) = 6",
            "annotation": "6 is the largest number dividing evenly into all three coefficients."
          },
          {
            "latex": "6\\left(\\frac{12x}{6} - \\frac{18y}{6} + \\frac{6}{6}\\right) = 6(2x - 3y + 1)",
            "annotation": "Divide every term by 6—keep the +1 placeholder from 6 ÷ 6 = 1!"
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Factoring Out a Negative GCF",
        "prompt": "Factor out the negative GCF:",
        "promptLatex": "-8x + 20",
        "steps": [
          {
            "latex": "\\frac{-8x}{-4} = 2x, \\qquad \\frac{+20}{-4} = -5",
            "annotation": "The GCF of 8 and 20 is 4. The first term is negative, so take out −4 and divide both terms by −4."
          },
          {
            "latex": "-4(2x - 5)",
            "annotation": "Write −4 outside and the results inside. Check: −4(2x) = −8x and −4(−5) = +20 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Forgetting to flip the second sign when factoring out a negative GCF",
        "text": "Pulling out $-3$ divides $+15$ by $-3$, which flips $+15$ to $-5$. Distribute back to check: $-3(2x + 5) = -6x - 15 \\neq -6x + 15$, while $-3(2x - 5) = -6x + 15\\;\\checkmark$.",
        "wrongLatex": "-6x + 15 = -3(2x + 5)",
        "rightLatex": "-6x + 15 = -3(2x - 5)"
      },
      {
        "title": "Dropping the 1 when an entire term equals the GCF",
        "text": "Dividing $5 \\div 5$ equals $1$, NOT $0$—dropping the $+1$ erases the second term completely! Distribute back: $5(x) = 5x \\neq 5x + 5$, whereas $5(x + 1) = 5x + 5\\;\\checkmark$.",
        "wrongLatex": "5x + 5 = 5(x)",
        "rightLatex": "5x + 5 = 5(x + 1)"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Factor } -4 \\text{ out of } -4x + 20",
      "lines": [
        {
          "latex": "\\text{First term: } -4x \\div (-4) = x"
        },
        {
          "latex": "\\text{Second term: } 20 \\div (-4) = 5"
        },
        {
          "latex": "-4x + 20 = -4(x + 5)"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "$20 \\div (-4)$ is $-5$. Dividing by a negative flips the sign.",
          "correct": true
        },
        {
          "label": "$-4x \\div (-4)$ is $-x$, because the term starts out negative.",
          "correct": false
        },
        {
          "label": "$20$ should stay as $20$, because it has no $x$ to factor.",
          "correct": false
        }
      ],
      "counterexample": "Distribute to check: $-4(x + 5) = -4x - 20$. The original expression ends in $+20$, so the sign is wrong.",
      "fixedLatex": "-4x + 20 = -4(x - 5)"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U3.S5": {
    "id": "U3.S5",
    "unit": "U3",
    "title": "Translating English Phrases to Expressions",
    "estimatedMinutes": 12,
    "prereqs": [
      "U3.S1",
      "U3.S3"
    ],
    "whyItMatters": "Every word problem in Units 4, 5, and 8 starts by turning a short English sentence into an algebraic expression. Most translation mistakes come from reading strictly left-to-right on subtraction phrases like *\"7 less than twice a number\"*—once you spot the two reversal trigger phrases, you will translate cleanly every time.",
    "intuition": "Test English phrases with a real number ($n = 10$) before writing letters! Suppose someone says: **\"7 less than twice a number.\"** If the number is $10$, twice the number is $20$, and $7$ less than $20$ is $20 - 7 = 13$—NOT $7 - 20 = -13$! Notice why: the words **\"less than\"** and **\"subtracted from\"** flip the order so the second quantity comes FIRST ($2n - 7$). Contrast that with **\"7 decreased by twice a number,\"** which stays in reading order ($7 - 2n$). Also watch grouping phrases like *\"half the sum of $x$ and $4$\"*: the words *sum* and *difference* after a multiplier signal parentheses: $\\frac{1}{2}(x + 4)$.",
    "keyRule": {
      "label": "The Subtraction Order Flip vs. Reading Order",
      "latex": "\\text{\"7 less than } 2n\\text{\"} \\to 2n - 7 \\qquad \\text{vs.} \\qquad \\text{\"7 decreased by } 2n\\text{\"} \\to 7 - 2n",
      "summary": "Phrases with 'less than' or 'subtracted from' reverse the order; 'decreased by' or 'minus' keep left-to-right order. Always test with a real number like n = 10!"
    },
    "steps": [
      {
        "title": "Name the unknown with a clear variable",
        "body": "Read phrases like *\"a number\"* as $n$ (or $x$). Underline each operation clue word."
      },
      {
        "title": "Check for the two order-flipping phrases",
        "body": "Spot **\"less than\"** and **\"subtracted from\"** immediately—they put the SECOND piece first: *\"$a$ less than $b$\"* $= b - a$."
      },
      {
        "title": "Add parentheses for 'sum of' or 'difference of' after a multiplier",
        "body": "*\"Three times the sum of $n$ and $5$\"* means $3(n + 5)$, NOT $3n + 5$."
      },
      {
        "title": "Test your expression with n = 10",
        "body": "Plug $n = 10$ into both the English sentence and your algebra expression. If both give the exact same number, your translation is locked in!"
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Order-Flipping Phrases vs. Reading-Order Phrases",
      "left": {
        "title": "Reverses Order ('less than')",
        "latex": "\\text{\"7 less than twice } n\\text{\"}",
        "summary": "“Less than” reverses the order: $2n - 7$. At $n = 10$ the value is 13."
      },
      "right": {
        "title": "Keeps Order ('decreased by')",
        "latex": "\\text{\"7 decreased by twice } n\\text{\"}",
        "summary": "“Decreased by” keeps the order: $7 - 2n$. At $n = 10$ the value is $-13$."
      },
      "steps": [
        {
          "leftLatex": "\\text{\"7 less than twice } n\\text{\"}",
          "rightLatex": "\\text{\"7 decreased by twice } n\\text{\"}",
          "note": "Spot the trigger words: 'less than' flips; 'decreased by' stays in order."
        },
        {
          "leftLatex": "2n - 7",
          "rightLatex": "7 - 2n",
          "note": "Left puts 2n first; Right puts 7 first."
        },
        {
          "leftLatex": "\\text{At } n=10: \\; 2(10)-7 = 13",
          "rightLatex": "\\text{At } n=10: \\; 7-2(10) = -13",
          "note": "Testing n = 10 immediately confirms which order matches the English!"
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Parentheses + Grouping Words)",
        "prompt": "Translate into an algebraic expression: *\"Half the sum of a number $n$ and $6$.\"*",
        "promptLatex": "\\text{\"Half the sum of } n \\text{ and } 6\\text{\"}",
        "steps": [
          {
            "latex": "\\text{\"the sum of } n \\text{ and } 6\\text{\"} \\to (n + 6)",
            "annotation": "Build the grouped sum inside parentheses first."
          },
          {
            "latex": "\\frac{1}{2}(n + 6)",
            "annotation": "Multiply the entire sum by 1/2. Check at n = 10: half of (10 + 6 = 16) is 8 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — The 'Less Than' Order Flip",
        "prompt": "Translate: *\"9 less than 4 times a number $x$.\"*",
        "promptLatex": "\\text{\"9 less than 4 times } x\\text{\"}",
        "steps": [
          {
            "latex": "\\text{4 times } x \\;\\to\\; 4x",
            "annotation": "Start with the amount you take away from: 4 times x."
          },
          {
            "latex": "4x - 9",
            "annotation": "'9 less than' takes 9 away from that amount, so the 9 comes second. Check at x = 10: 4(10) - 9 = 31 matches '9 less than 40' ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Translating '7 less than twice n' left-to-right",
        "text": "Subtraction is NOT commutative—\"$7$ less than $2n$\" starts with $2n$ and takes away $7$. If $n = 10$, twice $n$ is $20$. Seven less than $20$ is $13$ ($20 - 7$), NOT $-13$ ($7 - 20$).",
        "wrongLatex": "\\text{\"7 less than } 2n\\text{\"} \\to 7 - 2n",
        "rightLatex": "\\text{\"7 less than } 2n\\text{\"} \\to 2n - 7"
      },
      {
        "title": "Leaving out parentheses on 'twice the sum of n and 5'",
        "text": "$2n + 5$ doubles ONLY $n$ and leaves $5$ untouched, whereas the phrase doubles the ENTIRE sum. At $n = 3$: sum is $3 + 5 = 8$, and twice $8$ is $16$. Meanwhile $2(3) + 5 = 11 \\neq 16$.",
        "wrongLatex": "\\text{\"twice the sum of } n \\text{ and } 5\\text{\"} \\to 2n + 5",
        "rightLatex": "\\text{\"twice the sum of } n \\text{ and } 5\\text{\"} \\to 2(n + 5)"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Write \"$5$ less than three times $n$\" as an expression. Find the first line that contains a mistake.",
      "lines": [
        {
          "text": "Three times $n$ is $3n$."
        },
        {
          "text": "\"Less than\" tells us to subtract."
        },
        {
          "text": "So the expression is $5 - 3n$."
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "The order is backwards. Start with $3n$, then take $5$ away from it.",
          "correct": true
        },
        {
          "label": "\"Less than\" should be written with the symbol $<$, not with subtraction.",
          "correct": false
        },
        {
          "label": "\"Three times $n$\" should be written $n + 3$, not $3n$.",
          "correct": false
        }
      ],
      "counterexample": "If $n = 10$, three times $n$ is $30$, and $5$ less than $30$ is $25$. But $5 - 3(10) = -25$.",
      "fixedLatex": "\\text{5 less than three times } n \\to 3n - 5"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  }
};
