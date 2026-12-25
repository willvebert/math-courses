/** Prealgebra U4 canonical v2 lessons (U4.S1, U4.S2, U4.S3, U4.S4, U4.S5, U4.S6). */
import type { Lesson } from "@vdm/contracts";

export const U4_LESSONS: Record<string, Lesson> = {
  "U4.S1": {
    "id": "U4.S1",
    "unit": "U4",
    "title": "One-Step & Two-Step Linear Equations",
    "estimatedMinutes": 12,
    "prereqs": [
      "U1.S2",
      "U1.S3",
      "U2.S3"
    ],
    "whyItMatters": "Mental guess-and-check works on simple equations like $2x + 3 = 11$, then collapses the moment a negative fraction or decimal enters the picture. Learning systematic inverse operations—doing the exact same move to both sides of the equals sign—gives you a calm, reliable method that works on every linear equation you will ever meet.",
    "intuition": "Picture an equation as a balanced seesaw: the equals sign is the pivot, and both pans hold the exact same weight. To unwrap $x$ in $2x + 3 = 11$, reverse the order in which $x$ was wrapped up! First $x$ was multiplied by $2$, then $3$ was added—so to unwrap it, peel off the outer layer first by subtracting $3$ from BOTH sides ($2x = 8$), then undo multiplying by $2$ by dividing BOTH sides by $2$ ($x = 4$). When $x$ is multiplied by a fraction like $-\\frac{3}{4}x = 9$, multiplying both sides by its reciprocal $-\\frac{4}{3}$ clears both the negative and the fraction in one clean step!",
    "keyRule": {
      "label": "Balance Principle & Unwrapping Order",
      "latex": "ax + b = c \\;\\xrightarrow{-b}\\; ax = c - b \\;\\xrightarrow{\\div a}\\; x = \\frac{c - b}{a}",
      "summary": "Whatever operation you apply to one side of the equals sign, apply to the OTHER side too. Undo addition/subtraction first, then undo multiplication/division (or multiply by the reciprocal)."
    },
    "steps": [
      {
        "title": "Draw a mental balance line down the equals sign",
        "body": "Every inverse move must appear on BOTH sides of `=` so the two sides stay strictly equal."
      },
      {
        "title": "Peel off the outside addition or subtraction first",
        "body": "In $-\\frac{3}{4}x - 2 = 7$, add $2$ to both sides first to get $-\\frac{3}{4}x = 9$."
      },
      {
        "title": "Undo the coefficient (use the reciprocal for fractions)",
        "body": "If $x$ has an integer coefficient, divide both sides by it. If $x$ has a fraction coefficient like $-\\frac{3}{4}$, multiply both sides by $-\\frac{4}{3}$. If a whole side sits over a fraction bar like $\\frac{x - 5}{3} = -4$, clear the denominator $3$ first!"
      },
      {
        "title": "Plug your answer back into the ORIGINAL equation",
        "body": "Check $x = -12$ in $-\\frac{3}{4}(-12) - 2$: $9 - 2 = 7\\;\\checkmark$. A 3-second check guarantees 100% accuracy."
      }
    ],
    "microLabId": "U4.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Fractional Coefficient)",
        "prompt": "Solve for $x$:",
        "promptLatex": "-\\frac{3}{4}x - 2 = 7",
        "steps": [
          {
            "latex": "-\\frac{3}{4}x = 9",
            "annotation": "Add 2 to both sides to undo the −2 first."
          },
          {
            "latex": "\\left(-\\frac{4}{3}\\right)\\left(-\\frac{3}{4}x\\right) = \\left(-\\frac{4}{3}\\right)(9)",
            "annotation": "Multiply both sides by the reciprocal −4/3 to turn the coefficient of x into +1."
          },
          {
            "latex": "x = -12",
            "annotation": "Pre-cancel 9 ÷ 3 = 3, then (−4)(3) = −12. Check: (−3/4)(−12) − 2 = 9 − 2 = 7 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Whole Expression Over a Fraction Bar",
        "prompt": "Solve for $x$:",
        "promptLatex": "\\frac{x - 5}{3} = -4",
        "steps": [
          {
            "latex": "x - 5 = -12",
            "annotation": "Multiply both sides by 3: 3 cancels the denominator on the left and (−4)(3) = −12 on the right."
          },
          {
            "latex": "x = -7",
            "annotation": "Add 5 to both sides: −12 + 5 = −7. Check: (−7 − 5)/3 = −12/3 = −4 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Doing the inverse operation twice on the SAME side",
        "text": "Subtracting $3$ from only the left side tips the balance—you must subtract $3$ from the right side too. If $2x = 11$, then $x = 5.5$, and $2(5.5) + 3 = 14 \\neq 11$!",
        "wrongLatex": "2x + 3 = 11 \\implies 2x + 3 - 3 = 11",
        "rightLatex": "2x + 3 = 11 \\implies 2x = 11 - 3 = 8"
      },
      {
        "title": "Dividing by the coefficient before peeling off the constant",
        "text": "If you divide by $3$ first, you must divide EVERY term (including $+6 \\div 3 = +2$). Peeling off $+6$ first is much cleaner. Check $x = -1$: $3(-1) + 6 = 3 \\neq 15$, whereas $3(3) + 6 = 15\\;\\checkmark$.",
        "wrongLatex": "3x + 6 = 15 \\implies x + 6 = 5 \\implies x = -1",
        "rightLatex": "3x + 6 = 15 \\implies 3x = 9 \\implies x = 3"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Solve: } 4x + 7 = 31",
      "lines": [
        {
          "latex": "4x + 7 = 31"
        },
        {
          "latex": "4x + 7 - 7 = 31"
        },
        {
          "latex": "4x = 31"
        },
        {
          "latex": "x = \\frac{31}{4}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "$7$ was subtracted from the left side only. Both sides must change.",
          "correct": true
        },
        {
          "label": "$7$ should be added to both sides, because the equation has $+7$.",
          "correct": false
        },
        {
          "label": "The left side should be divided by $4$ first, leaving $x + 7 = 31$.",
          "correct": false
        }
      ],
      "counterexample": "Put $x = \\frac{31}{4}$ back in: $4 \\cdot \\frac{31}{4} + 7 = 38$, not $31$. With $x = 6$, $4(6) + 7 = 31\\;\\checkmark$.",
      "fixedLatex": "4x = 31 - 7 = 24 \\implies x = 6"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U4.S2": {
    "id": "U4.S2",
    "unit": "U4",
    "title": "Multi-Step Linear Equations",
    "estimatedMinutes": 14,
    "prereqs": [
      "U3.S2",
      "U3.S3",
      "U4.S1"
    ],
    "whyItMatters": "Real algebra equations rarely start out tidy—they often hide parentheses, negative distribution traps from Unit 3, and like terms scattered on the same side. Cleaning up each side independently BEFORE crossing the equals sign turns every messy multi-step equation into a calm 2-step equation.",
    "intuition": "Think of the equals sign as a wall between two rooms. Before carrying anything across the wall, tidy up each room on its own! In $5 - 2(3x - 4) = 1$, stay on the left side first: distribute $-2$ across $(3x - 4)$ to get $5 - 6x + 8$, then combine $5 + 8 = 13$ to reach $-6x + 13 = 1$. Notice we did NOT touch the right side yet—we only rewrote the left side in simpler equivalent form! Now it is a plain 2-step equation: subtract $13$ from both sides ($-6x = -12$) and divide by $-6$ ($x = 2$). And remember: in Algebra I, reduced improper fractions like $x = -\\frac{7}{3}$ are completely normal answers!",
    "keyRule": {
      "label": "Clean Each Side First, Then Cross the Wall",
      "latex": "\\text{1. Distribute} \\;\\to\\; \\text{2. Combine Like Terms (same side)} \\;\\to\\; \\text{3. Undo } \\pm \\;\\to\\; \\text{4. Undo } \\times/\\div",
      "summary": "Simplify the left side and right side separately (distribute + combine like terms) before applying inverse operations across the equals sign."
    },
    "steps": [
      {
        "title": "Distribute to clear all parentheses (watch STOP walls!)",
        "body": "Multiply outside factors—including their leading minus signs—into every inside term. Never subtract $5 - 2$ before multiplying in $5 - 2(3x - 4)$."
      },
      {
        "title": "Combine like terms on EACH side separately",
        "body": "Keep same-side terms together using their actual signs—do NOT use inverse operations when combining terms on the same side of `=`."
      },
      {
        "title": "Use inverse operations across the equals sign",
        "body": "Now that each side is clean ($ax + b = c$), add/subtract the constant across `=`, then divide both sides by $a$."
      },
      {
        "title": "Reduce fractions and check",
        "body": "Leave non-integer answers as reduced improper fractions (like $-\\frac{5}{3}$), and plug your value back into the original equation."
      }
    ],
    "microLabId": "U4.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Negative Distribution)",
        "prompt": "Solve for $x$:",
        "promptLatex": "5 - 2(3x - 4) = 1",
        "steps": [
          {
            "latex": "5 - 6x + 8 = 1",
            "annotation": "Stay on the left side: distribute −2 into both 3x and −4 (leaving 5 behind the STOP wall)."
          },
          {
            "latex": "-6x + 13 = 1",
            "annotation": "Combine same-side constants: 5 + 8 = 13 (no inverse needed on the same side!)."
          },
          {
            "latex": "-6x = -12 \\implies x = 2",
            "annotation": "Subtract 13 from both sides, then divide both sides by −6. Check: 5 − 2(6 − 4) = 5 − 4 = 1 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Combining Same-Side Terms vs. Crossing Equals",
        "prompt": "Solve for $x$:",
        "promptLatex": "4x - 7 + 2x = 11",
        "steps": [
          {
            "latex": "6x - 7 = 11",
            "annotation": "Combine same-side like terms: 4x + 2x = 6x."
          },
          {
            "latex": "6x = 18 \\implies x = 3",
            "annotation": "Add 7 to both sides (18), then divide by 6 (x = 3)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Reduced Improper Fraction Solution",
        "prompt": "Solve for $x$ (leave as a reduced improper fraction):",
        "promptLatex": "3(2x + 1) - 5 = 9",
        "steps": [
          {
            "latex": "6x - 2 = 9 \\implies 6x = 11",
            "annotation": "Combine 3 − 5 = −2, then add 2 to both sides."
          },
          {
            "latex": "x = \\frac{11}{6}",
            "annotation": "Divide both sides by 6. Leave 11/6 as a reduced improper fraction—do not round to a decimal!"
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Using an inverse sign when combining terms on the SAME side",
        "text": "Both $5x$ and $+3x$ are already on the left side of `=`—combine them as written ($5 + 3 = 8$). Check $x = 3$: $5(3) + 3(3) = 15 + 9 = 24\\;\\checkmark$, whereas $x = 12$ gives $60 + 36 = 96 \\neq 24$.",
        "wrongLatex": "5x + 3x = 24 \\implies 2x = 24",
        "rightLatex": "5x + 3x = 24 \\implies 8x = 24 \\implies x = 3"
      },
      {
        "title": "Forgetting to flip the sign when moving a term across =",
        "text": "To undo $-7$ on the left, you must ADD $7$ to BOTH sides ($14 + 7 = 21$), not subtract $7$. Plug $x = 7$ back in: $3(7) - 7 = 21 - 7 = 14\\;\\checkmark$.",
        "wrongLatex": "3x - 7 = 14 \\implies 3x = 14 - 7 = 7",
        "rightLatex": "3x - 7 = 14 \\implies 3x = 14 + 7 = 21 \\implies x = 7"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "3x - 7 = 14",
      "lines": [
        {
          "latex": "3x - 7 = 14"
        },
        {
          "latex": "3x = 14 - 7"
        },
        {
          "latex": "3x = 7"
        },
        {
          "latex": "x = \\frac{7}{3}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Subtracted 7 from the right side instead of ADDING 7 to undo −7",
          "correct": true
        },
        {
          "label": "Divided by 3 incorrectly at the end",
          "correct": false
        },
        {
          "label": "Should have divided by 3 before touching −7",
          "correct": false
        }
      ],
      "counterexample": "Plugging x = 7/3 into 3x - 7 gives 7 - 7 = 0, NOT 14! Plugging x = 7 gives 21 - 7 = 14 ✓.",
      "fixedLatex": "3x = 14 + 7 = 21 \\implies x = 7"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U4.S3": {
    "id": "U4.S3",
    "unit": "U4",
    "title": "Variables on Both Sides & Special Cases",
    "estimatedMinutes": 13,
    "prereqs": [
      "U4.S2"
    ],
    "whyItMatters": "When a variable is on both sides of an equation, collecting it on one side usually gives one number, such as $x = 0$ or $x = 4$. Sometimes every $x$ cancels. In this lesson you will tell apart **One Solution** (including $x = 0$), **All Real Numbers (Identity)** and **No Solution (Contradiction)**.",
    "intuition": "First, collect all the variable terms on one side. If you move the term with the smaller coefficient, the coefficient of $x$ stays positive. Then compare three equations that look alike.\n\nIn $4x = 0$, $x$ is still there. Divide both sides by $4$ to get $x = 0$. This is one valid solution: $4(0) = 0\\;\\checkmark$.\n\nIn $2(x + 3) = 2x + 6$, both sides simplify to $2x + 6$. Subtract $2x$ and you get $6 = 6$, which is always true. The solution is **All Real Numbers**, because every $x$ works.\n\nIn $2x + 5 = 2x + 9$, subtract $2x$ and you get $5 = 9$, which is never true. This contradiction means **No Solution**.",
    "keyRule": {
      "label": "The Three Possible Outcomes",
      "latex": "kx = 0 \\implies x = 0 \\;(\\text{1 sol}) \\quad|\\quad 5 = 5 \\implies \\text{All Real} \\quad|\\quad 5 = 9 \\implies \\text{No Solution}",
      "summary": "If x survives (even as 4x = 0), solve for the unique value x = 0. If x disappears completely, a true statement (5 = 5) means All Real Numbers and a false statement (5 = 9) means No Solution."
    },
    "steps": [
      {
        "title": "Simplify both sides completely first",
        "body": "Distribute and combine like terms on the left and right independently before moving variables across `=`."
      },
      {
        "title": "Move all variable terms to one side",
        "body": "Subtract or add one side's variable term from both sides. Moving the smaller coefficient (e.g., subtracting $2x$ from $5x$) avoids negative coefficients."
      },
      {
        "title": "Check whether x survived",
        "body": "If $x$ is still present (including $4x = 0$), solve as usual. Remember that $0 \\div 4 = 0$ is a valid answer."
      },
      {
        "title": "If all x terms canceled, read the remaining number statement",
        "body": "True statement like $0 = 0$ or $5 = 5 \\implies$ **All Real Numbers (Infinitely Many Solutions)**. False statement like $5 = 9$ or $3 = -5 \\implies$ **No Solution**."
      }
    ],
    "microLabId": "U4.M2",
    "contrastCard": {
      "type": "contrast-card",
      "title": "Identity (5 = 5) vs. No Solution (5 = 9) vs. Zero Solution (x = 0)",
      "left": {
        "title": "Identity: 2(x + 3) = 2x + 6",
        "latex": "2x + 6 = 2x + 6",
        "summary": "The $x$ terms cancel and leave $6 = 6$. That is always true, so every real number is a solution."
      },
      "right": {
        "title": "Contradiction: 2x + 5 = 2x + 9",
        "latex": "2x + 5 = 2x + 9",
        "summary": "The $x$ terms cancel and leave $5 = 9$. That is never true, so there is no solution."
      },
      "steps": [
        {
          "leftLatex": "2x + 6 = 2x + 6",
          "rightLatex": "2x + 5 = 2x + 9",
          "note": "Simplify both sides first."
        },
        {
          "leftLatex": "6 = 6 \\;(\\text{Always True!})",
          "rightLatex": "5 = 9 \\;(\\text{Never True!})",
          "note": "Subtract 2x from both sides—all x terms vanish."
        },
        {
          "leftLatex": "\\text{All Real Numbers}",
          "rightLatex": "\\text{No Solution}",
          "note": "In 4x = 0, x does not cancel, so there is one solution: x = 0."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Variables on Both Sides)",
        "prompt": "Solve for $x$:",
        "promptLatex": "5x - 4 = 2x + 11",
        "steps": [
          {
            "latex": "3x - 4 = 11",
            "annotation": "Subtract 2x from both sides to collect all x terms on the left."
          },
          {
            "latex": "3x = 15 \\implies x = 5",
            "annotation": "Add 4 to both sides (15), then divide by 3. Check: 5(5) − 4 = 21 and 2(5) + 11 = 21 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Confuse x = 0 with No Solution",
        "prompt": "Solve for $x$:",
        "promptLatex": "7x + 4 = 3x + 4",
        "steps": [
          {
            "latex": "4x + 4 = 4",
            "annotation": "Subtract 3x from both sides."
          },
          {
            "latex": "4x = 0",
            "annotation": "Subtract 4 from both sides."
          },
          {
            "latex": "x = \\frac{0}{4} = 0",
            "annotation": "Divide both sides by 4: 0 ÷ 4 = 0. Zero is a number, so this equation has a solution. Plugging x = 0 gives 4 = 4 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Calling x = 0 'No Solution'",
        "text": "$0$ is a number on the number line like any other. In $4x = 0$, $x$ is still in the equation, and $x = 0$ makes both sides equal: $4(0) = 0\\;\\checkmark$. So $0$ is a solution.",
        "wrongLatex": "4x = 0 \\implies \\text{No Solution}",
        "rightLatex": "4x = 0 \\implies x = 0"
      },
      {
        "title": "Writing '5' as the answer when you reach 5 = 5",
        "text": "$5 = 5$ does not say that $x = 5$. It says that both sides are equal no matter what number you pick for $x$. Test $x = 100$: $2(100) + 5 = 205$ on both sides. Every real number works, not only $x = 5$.",
        "wrongLatex": "2x + 5 = 2x + 5 \\implies 5 = 5 \\implies x = 5",
        "rightLatex": "2x + 5 = 2x + 5 \\implies 5 = 5 \\implies \\text{All Real Numbers}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "7x + 4 = 3x + 4",
      "lines": [
        {
          "latex": "7x + 4 = 3x + 4"
        },
        {
          "latex": "4x + 4 = 4"
        },
        {
          "latex": "4x = 0"
        },
        {
          "latex": "\\text{No Solution}"
        }
      ],
      "errorLineIndex": 3,
      "reasons": [
        {
          "label": "Confused $4x = 0$ with No Solution — $x$ is still there, and $0 \\div 4 = 0$ is a valid solution",
          "correct": true
        },
        {
          "label": "Subtracted $3x$ from $7x$ incorrectly",
          "correct": false
        },
        {
          "label": "Should have divided by $4$ before subtracting $4$",
          "correct": false
        }
      ],
      "counterexample": "Test $x = 0$ in the original equation: $7(0) + 4 = 4$ and $3(0) + 4 = 4$ ($4 = 4\\;\\checkmark$), so $x = 0$ is a solution.",
      "fixedLatex": "4x = 0 \\implies x = \\frac{0}{4} = 0"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U4.S4": {
    "id": "U4.S4",
    "unit": "U4",
    "title": "Clearing Fractions & Decimals from Equations",
    "estimatedMinutes": 14,
    "prereqs": [
      "U0.S4",
      "U2.S3",
      "U4.S2"
    ],
    "whyItMatters": "Equations with several fractions, like $\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1$, take a lot of work if you add and subtract the fractions step by step. Multiply the whole equation by the least common denominator (LCD) instead, and every denominator is gone. Remember to multiply the whole numbers too.",
    "intuition": "You can multiply both entire sides of an equation by the same nonzero number without changing the solution.\n\nIn $\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1$, the denominators are $3$ and $2$, so the LCD is $6$. Multiply every term on both sides by $6$, including $-4$ and $+1$:\n\n$6(\\frac{2}{3}x) = 4x$ and $6(-4) = -24$\n\n$6(\\frac{1}{2}x) = 3x$ and $6(1) = 6$\n\nThe equation becomes $4x - 24 = 3x + 6$, so $x = 30$.\n\nDecimals work the same way. Multiply every term by $10$ (for tenths) or $100$ (for hundredths).",
    "keyRule": {
      "label": "Multiply Every Term by the LCD (or Power of 10)",
      "latex": "\\text{LCD}\\cdot\\left(\\frac{2}{3}x - 4\\right) = \\text{LCD}\\cdot\\left(\\frac{1}{2}x + 1\\right) \\implies 4x - 24 = 3x + 6",
      "summary": "Multiply every term on both sides—especially standalone whole numbers—by the LCD (for fractions) or 10/100 (for decimals) to clear denominators in one step."
    },
    "steps": [
      {
        "title": "Find the LCD of all denominators (or largest decimal place)",
        "body": "For denominators $3$ and $2$, $\\text{LCD} = 6$. For tenths ($0.3x + 1.2 = 0.9$), use $10$; for hundredths ($0.25x - 1 = 0.5$), use $100$."
      },
      {
        "title": "Multiply every term, including plain constants",
        "body": "Do not skip whole numbers like $-4$ or $+1$. If you multiply only the fractions, the two sides are no longer equal."
      },
      {
        "title": "Pre-cancel each denominator before multiplying",
        "body": "In $6 \\cdot \\frac{2}{3}x$, divide first: $6 \\div 3 = 2$. Then $2 \\cdot 2x = 4x$. Every denominator disappears."
      },
      {
        "title": "Solve the resulting integer equation and check",
        "body": "Solve $4x - 24 = 3x + 6 \\implies x = 30$, and plug $30$ into the original fraction equation to verify: $\\frac{2}{3}(30) - 4 = 16$ and $\\frac{1}{2}(30) + 1 = 16\\;\\checkmark$."
      }
    ],
    "microLabId": "U4.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Clearing Fractions with Constants)",
        "prompt": "Solve for $x$:",
        "promptLatex": "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1",
        "steps": [
          {
            "latex": "6\\left(\\frac{2}{3}x\\right) - 6(4) = 6\\left(\\frac{1}{2}x\\right) + 6(1)",
            "annotation": "Multiply every term (including −4 and +1) by LCD(3, 2) = 6."
          },
          {
            "latex": "4x - 24 = 3x + 6",
            "annotation": "Pre-cancel: (6 ÷ 3)·2x = 4x and (6 ÷ 2)·1x = 3x; constants become −24 and +6."
          },
          {
            "latex": "x = 30",
            "annotation": "Subtract 3x and add 24 to both sides. Check: 20 − 4 = 16 and 15 + 1 = 16 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Skip the Standalone Integer",
        "prompt": "Solve for $x$:",
        "promptLatex": "\\frac{3}{4}x + 2 = \\frac{1}{2}x + 5",
        "steps": [
          {
            "latex": "3x + 8 = 2x + 20",
            "annotation": "Every term scaled by 4: 3x + 8 = 2x + 20."
          },
          {
            "latex": "x = 12",
            "annotation": "Subtract 2x and subtract 8 from both sides. Check: 9 + 2 = 11 and 6 + 5 = 11 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Clearing Decimals by ×10 or ×100",
        "prompt": "Solve for $x$:",
        "promptLatex": "0.25x - 1.5 = 0.5x - 3",
        "steps": [
          {
            "latex": "25x - 150 = 50x - 300",
            "annotation": "Shift every decimal two places right (including −3 → −300)."
          },
          {
            "latex": "150 = 25x \\implies x = 6",
            "annotation": "Subtract 25x and add 300 to both sides, then divide by 25: x = 6."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Forgetting to multiply plain integer constants by the LCD",
        "text": "If you multiply only the fractions, $-4$ and $+1$ are left unscaled and the two sides are no longer equal. The wrong line gives $x = 5$, but then the left side is $\\frac{2}{3}(5) - 4 = -\\frac{2}{3}$ and the right side is $\\frac{7}{2}$. The right line gives $x = 30$, where both sides equal $16\\;\\checkmark$.",
        "wrongLatex": "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1 \\xrightarrow{\\times 6} 4x - 4 = 3x + 1",
        "rightLatex": "\\frac{2}{3}x - 4 = \\frac{1}{2}x + 1 \\xrightarrow{\\times 6} 4x - 24 = 3x + 6"
      },
      {
        "title": "Trying to clear denominators in an expression (no equals sign)",
        "text": "You can multiply by the LCD only when there is an equals sign, because then both sides change together. Multiplying an expression by $6$ makes it $6$ times too big. At $x = 6$: $\\frac{1}{2}(6) + \\frac{1}{3}(6) = 3 + 2 = 5$, which matches $\\frac{5}{6}(6) = 5$, not $5(6) = 30$.",
        "wrongLatex": "\\text{Simplify } \\frac{1}{2}x + \\frac{1}{3}x \\xrightarrow{\\times 6} 3x + 2x = 5x",
        "rightLatex": "\\frac{1}{2}x + \\frac{1}{3}x = \\frac{3}{6}x + \\frac{2}{6}x = \\frac{5}{6}x"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\frac{1}{3}x + 2 = \\frac{1}{2}x - 1",
      "lines": [
        {
          "latex": "\\frac{1}{3}x + 2 = \\frac{1}{2}x - 1"
        },
        {
          "latex": "2x + 2 = 3x - 1"
        },
        {
          "latex": "3 = x"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Multiplied the fractions by 6 but forgot to multiply the standalone constants +2 and −1 by 6",
          "correct": true
        },
        {
          "label": "Used the wrong LCD for 3 and 2",
          "correct": false
        },
        {
          "label": "Subtracted 2x from 3x incorrectly",
          "correct": false
        }
      ],
      "counterexample": "At x = 3, the left side is 3 and the right side is 0.5, so they do not match. Scaling all terms gives 2x + 12 = 3x - 6 → x = 18 (both sides = 8 ✓).",
      "fixedLatex": "2x + 12 = 3x - 6 \\implies x = 18"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U4.S5": {
    "id": "U4.S5",
    "unit": "U4",
    "title": "Literal Equations & Rearranging Formulas",
    "estimatedMinutes": 14,
    "prereqs": [
      "U4.S1",
      "U4.S2"
    ],
    "whyItMatters": "A literal equation is just a formula with more than one letter—like $d = rt$, $P = 2l + 2w$, or $Ax + By = C$. Rearranging a formula for a target letter lets you solve for slope-intercept form ($y = mx + b$) in Unit 8 and find missing heights or bases in Unit 9 geometry formulas without memorizing ten separate versions of the same rule.",
    "intuition": "Students freeze on literal equations because you cannot combine letters like $12 - 2x$ into a single number—you just leave the operation written down! Whenever a formula feels abstract, write a **number twin** right beside it. Compare $2x + 3y = 12$ (solve for $y$) with $Ax + By = C$ (solve for $y$). On the left, you subtract $2x$ ($3y = 12 - 2x$) and divide by $3$ ($y = \\frac{12 - 2x}{3}$). On the right, you do the EXACT same two moves: subtract $Ax$ ($By = C - Ax$) and divide by $B$ ($y = \\frac{C - Ax}{B}$). Treat every non-target letter as if it were an ordinary number!",
    "keyRule": {
      "label": "Same Inverse Moves, Treat Other Letters as Numbers",
      "latex": "Ax + By = C \\;\\xrightarrow{-Ax}\\; By = C - Ax \\;\\xrightarrow{\\div B}\\; y = \\frac{C - Ax}{B}",
      "summary": "Highlight the target variable, treat every other letter like an ordinary constant, and apply the exact same inverse operations to isolate it."
    },
    "steps": [
      {
        "title": "Circle or highlight the ONE target variable",
        "body": "Keep your eyes locked on the letter you are solving for (e.g., $y$ in $Ax + By = C$ or $h$ in $A = \\frac{1}{2}bh$). Every other letter behaves like a plain number."
      },
      {
        "title": "Clear fractions first if the formula has one",
        "body": "For $A = \\frac{1}{2}bh$, multiply both sides by $2$ first ($2A = bh$) so no stacked fractions appear."
      },
      {
        "title": "Peel off added or subtracted terms first",
        "body": "In $P = 2l + 2w$ (solving for $w$), subtract $2l$ from both sides first to get $P - 2l = 2w$."
      },
      {
        "title": "Divide the ENTIRE other side by the target's multiplier",
        "body": "Dividing $P - 2l = 2w$ by $2$ gives $w = \\frac{P - 2l}{2}$ (or $\\frac{P}{2} - l$). Make sure EVERY term on the other side gets divided!"
      }
    ],
    "microLabId": "U4.M2",
    "contrastCard": {
      "type": "contrast-card",
      "title": "Numeric vs. Literal Equation in Lockstep",
      "left": {
        "title": "Numeric: 2x + 3y = 12 (for y)",
        "latex": "2x + 3y = 12",
        "summary": "Divide every term on the right by 3, the coefficient of $y$."
      },
      "right": {
        "title": "Literal: Ax + By = C (for y)",
        "latex": "Ax + By = C",
        "summary": "Divide the whole right side by $B$, the coefficient of $y$."
      },
      "steps": [
        {
          "leftLatex": "2x + 3y = 12",
          "rightLatex": "Ax + By = C",
          "note": "Highlight the target letter y in both equations."
        },
        {
          "leftLatex": "3y = 12 - 2x",
          "rightLatex": "By = C - Ax",
          "note": "Subtract the x-term from both sides."
        },
        {
          "leftLatex": "y = \\frac{12 - 2x}{3} = 4 - \\frac{2}{3}x",
          "rightLatex": "y = \\frac{C - Ax}{B}",
          "note": "Divide EVERY term on the right by the coefficient of y."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Triangle Area Formula)",
        "prompt": "Solve $A = \\frac{1}{2}bh$ for $h$:",
        "promptLatex": "A = \\frac{1}{2}bh \\quad (\\text{solve for } h)",
        "steps": [
          {
            "latex": "2A = bh",
            "annotation": "Multiply both sides by 2 to clear the fraction 1/2 cleanly."
          },
          {
            "latex": "h = \\frac{2A}{b}",
            "annotation": "Divide both sides by b to isolate h. Check with b = 6, h = 4: A = 12, and 2(12)/6 = 4 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Dividing Every Term in Perimeter Formula",
        "prompt": "Solve $P = 2l + 2w$ for $w$:",
        "promptLatex": "P = 2l + 2w \\quad (\\text{solve for } w)",
        "steps": [
          {
            "latex": "P - 2l = 2w",
            "annotation": "Subtract 2l from both sides."
          },
          {
            "latex": "w = \\frac{P - 2l}{2}",
            "annotation": "Divide the entire left side by 2 (equivalently, P/2 − l)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Temperature Formula with Parentheses",
        "prompt": "Solve $C = \\frac{5}{9}(F - 32)$ for $F$:",
        "promptLatex": "C = \\frac{5}{9}(F - 32) \\quad (\\text{solve for } F)",
        "steps": [
          {
            "latex": "\\frac{9}{5}C = F - 32",
            "annotation": "Multiply both sides by 9/5 to cancel 5/9."
          },
          {
            "latex": "F = \\frac{9}{5}C + 32",
            "annotation": "Add 32 to both sides. Check C = 0° → F = 32° ✓!"
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Dividing only ONE term on the other side",
        "text": "Dividing the right side by $3$ means BOTH $12$ and $-2x$ get divided by $3$, not just $12$. Test $x = 3$: Original gives $3y = 12 - 6 = 6 \\implies y = 2$. Wrong gives $4 - 6 = -2 \\neq 2$!",
        "wrongLatex": "3y = 12 - 2x \\implies y = 4 - 2x",
        "rightLatex": "3y = 12 - 2x \\implies y = \\frac{12 - 2x}{3} = 4 - \\frac{2}{3}x"
      },
      {
        "title": "Forgetting to flip the sign when moving a letter term across =",
        "text": "Because $+Ax$ is added on the left, moving it to the right requires SUBTRACTING $Ax$ from both sides. Check with $2(3) + 3(2) = 12$: $3(2) = 12 - 2(3) = 6\\;\\checkmark$, not $12 + 6 = 18$.",
        "wrongLatex": "Ax + By = C \\implies By = C + Ax",
        "rightLatex": "Ax + By = C \\implies By = C - Ax"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Solve for } y\\text{: } 5x + 4y = 20",
      "lines": [
        {
          "latex": "5x + 4y = 20"
        },
        {
          "latex": "4y = 20 - 5x"
        },
        {
          "latex": "y = 5 - 5x"
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "Only the $20$ was divided by $4$. The $-5x$ must be divided by $4$ too.",
          "correct": true
        },
        {
          "label": "$5x$ should be added to the right side when it crosses the equals sign.",
          "correct": false
        },
        {
          "label": "The $4$ should be subtracted from both sides, because it is next to $y$.",
          "correct": false
        }
      ],
      "counterexample": "Test $x = 4$. The original gives $20 + 4y = 20$, so $y = 0$. But Line 3 gives $y = 5 - 5(4) = -15$.",
      "fixedLatex": "4y = 20 - 5x \\implies y = \\frac{20 - 5x}{4} = 5 - \\frac{5}{4}x"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U4.S6": {
    "id": "U4.S6",
    "unit": "U4",
    "title": "Linear Equation Modeling (Word Problems)",
    "estimatedMinutes": 14,
    "prereqs": [
      "U3.S5",
      "U4.S2",
      "U4.S3"
    ],
    "whyItMatters": "Word problems feel hard when you try to go from the story to the answer in one jump. Four smaller steps make them manageable. Define the unknown, write the equation, solve it, then check the answer in the story. The same four steps work for gym plans, perimeters and puzzles about consecutive integers.",
    "intuition": "A gym charges \\$45 to join and \\$12 per month. You have paid \\$117 in total. How many months is that? Let $m$ be the number of months:$$45 + 12m = 117$$$$12m = 72$$$$m = 6$$\n\nThe \\$45 is paid once, so it stands alone. The \\$12 is paid every month, so it is multiplied by $m$. This is a **flat fee plus a rate**: `Start + Rate × x = Total`.\n\nMost equation word problems in this course fit one of four patterns. That was the first. Here are the other three.\n\n**Break-even comparison.** Two plans cost the same amount, so set them equal. A second gym charges \\$20 to join and \\$17 per month:$$45 + 12m = 20 + 17m$$\n\n**Perimeter.** The perimeter is the distance all the way around a shape. A rectangle has four sides: two lengths and two widths. With length $l$ and width $w$:$$2l + 2w = P$$\n\nAdding only $l + w$ covers half of the way around.\n\n**Consecutive integers.** These are integers in a row, such as 5, 6, 7. Each is 1 more than the one before, so call them:$$n,\\ n + 1,\\ n + 2$$\n\nConsecutive even integers, such as 4, 6, 8, go up by 2. So do consecutive odd integers, such as 5, 7, 9. Both use:$$n,\\ n + 2,\\ n + 4$$",
    "keyRule": {
      "label": "The Four Word-Problem Blueprints",
      "latex": "\\text{Start} + \\text{Rate}\\cdot x = \\text{Total} \\qquad|\\qquad \\text{Plan A} = \\text{Plan B} \\qquad|\\qquad 2l + 2w = P",
      "summary": "Name the variable first, with its units. Match the story to a pattern: one total, two equal plans, a perimeter or consecutive integers ($n,\\ n + 1,\\ n + 2$, or $n$, $n + 2$, $n + 4$ for even or odd). Solve with the Unit 4 steps. Then check your answer in the original story."
    },
    "steps": [
      {
        "title": "Box 1: Define the unknown, with units",
        "body": "Read the final question first. Choose one letter for what it asks, and write down what it stands for: \"Let $m$ = number of months.\""
      },
      {
        "title": "Box 2: Write the equation from clue words",
        "body": "Words such as *per*, *each* and *every* point to a rate, so that number is multiplied by the variable. A one-time fee stands alone. Words such as *is*, *equals* and *same cost* become =."
      },
      {
        "title": "Box 3: Solve the equation",
        "body": "Set the story aside for a moment. Solve with the inverse operations from Unit 4."
      },
      {
        "title": "Box 4: Check the units and the story",
        "body": "Put your answer back into the story. Do the sign, size and units make sense? Then read the question again. It may ask for $x$, or for something built from $x$, such as a rectangle's length, $2w + 3$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Clue-Word Map: Flat-Fee vs. Break-Even vs. Perimeter",
      "left": {
        "title": "Single Plan (Total Given)",
        "latex": "\\text{\"\\$45 fee + \\$12/mo = \\$117\"}",
        "summary": "One plan with a known total. At 6 months the cost is $45 + 12(6) = \\$117$."
      },
      "right": {
        "title": "Break-Even (Two Plans Equal)",
        "latex": "\\text{\"\\$45 + \\$12/mo vs. \\$20 + \\$17/mo\"}",
        "summary": "Two plans set equal. At 5 months both cost \\$105: $45 + 12(5)$ and $20 + 17(5)$."
      },
      "steps": [
        {
          "leftLatex": "\\text{\"\\$45 fee + \\$12/mo = \\$117\"}",
          "rightLatex": "\\text{\"\\$45 + \\$12/mo vs. \\$20 + \\$17/mo\"}",
          "note": "Spot 'per month' → attached to variable m; one-time fee stays constant."
        },
        {
          "leftLatex": "45 + 12m = 117",
          "rightLatex": "45 + 12m = 20 + 17m",
          "note": "Left sets one plan equal to a target total; Right sets Plan A = Plan B."
        },
        {
          "leftLatex": "12m = 72 \\implies m = 6 \\text{ months}",
          "rightLatex": "25 = 5m \\implies m = 5 \\text{ months}",
          "note": "Check in the story. Left: at 6 months the plan costs $117 ✓. Right: at 5 months both plans cost $105 ✓."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Break-Even Comparison)",
        "prompt": "Gym A charges $45 to join plus $12 per month. Gym B charges $20 to join plus $17 per month. After how many months do both gyms cost the exact same amount?",
        "promptLatex": "45 + 12m = 20 + 17m",
        "steps": [
          {
            "latex": "\\text{Let } m = \\text{number of months}",
            "annotation": "Box 1: Define the variable clearly with its units."
          },
          {
            "latex": "45 + 12m = 20 + 17m",
            "annotation": "Box 2: Set Gym A's total cost equal to Gym B's total cost."
          },
          {
            "latex": "25 = 5m \\implies m = 5 \\text{ months}",
            "annotation": "Box 3 & 4: Subtract 12m and 20, divide by 5. Check: Gym A = 45 + 60 = $105; Gym B = 20 + 85 = $105 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Algebraic Perimeter Trap",
        "prompt": "A rectangle's length is $3$ meters longer than its width $w$, and its perimeter is $34$ meters. Find its width $w$.",
        "promptLatex": "P = 34,\\quad l = w + 3",
        "steps": [
          {
            "latex": "2(w + 3) + 2w = 34 \\implies 4w + 6 = 34",
            "annotation": "Distribute 2w + 6 + 2w = 34 and combine like terms."
          },
          {
            "latex": "4w = 28 \\implies w = 7 \\text{ meters}",
            "annotation": "Check: width = 7, length = 10, perimeter = 7 + 10 + 7 + 10 = 34 m ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Adding only two sides for a rectangle's perimeter",
        "text": "The perimeter goes around all four sides: two widths and two lengths. The wrong equation gives $w = 15.5$ and a length of 18.5, and those four sides add to 68, not 34. With $w = 7$ and length 10, $2(7) + 2(10) = 34$, which is correct.",
        "wrongLatex": "(w + 3) + w = 34 \\implies w = 15.5",
        "rightLatex": "2(w + 3) + 2w = 34 \\implies w = 7"
      },
      {
        "title": "Adding 1 instead of 2 for consecutive odd integers",
        "text": "Between two odd integers there is always an even one, so 11, 13, 15 go up by 2. Check: $11 + 13 + 15 = 39$. Using $n$, $n + 1$, $n + 2$ gives 12, 13, 14. They also add to 39, but they are not all odd.",
        "wrongLatex": "n + (n + 1) + (n + 2) = 39",
        "rightLatex": "\\begin{gathered}n + (n + 2) + (n + 4) = 39 \\\\ \\implies n = 11 \\; (11, 13, 15)\\end{gathered}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "A rectangle is $5$ m longer than it is wide. Its perimeter is $46$ m. Find the width $w$. Find the first line that contains a mistake.",
      "lines": [
        {
          "latex": "\\text{Width} = w, \\quad \\text{length} = w + 5"
        },
        {
          "latex": "w + (w + 5) = 46"
        },
        {
          "latex": "2w = 41"
        },
        {
          "latex": "w = 20.5"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Only two sides were added. The perimeter goes around all four sides.",
          "correct": true
        },
        {
          "label": "The length should be $5w$, because the rectangle is $5$ m longer.",
          "correct": false
        },
        {
          "label": "The perimeter should be found by multiplying the width and the length.",
          "correct": false
        }
      ],
      "counterexample": "A width of $20.5$ and a length of $25.5$ give a perimeter of $2(20.5) + 2(25.5) = 92$, not $46$. A width of $9$ and a length of $14$ give $18 + 28 = 46\\;\\checkmark$.",
      "fixedLatex": "2w + 2(w + 5) = 46 \\implies 4w = 36 \\implies w = 9"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": true,
    "refresherId": null
  }
};
