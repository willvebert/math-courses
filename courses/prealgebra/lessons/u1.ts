/** Prealgebra U1 canonical v2 lessons (U1.S1, U1.S2, U1.S3, U1.S4, U1.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

export const U1_LESSONS: Record<string, Lesson> = {
  "U1.S1": {
    "id": "U1.S1",
    "unit": "U1",
    "title": "Signed Numbers & Absolute Value",
    "estimatedMinutes": 10,
    "prereqs": [
      "U0.S1"
    ],
    "whyItMatters": "Every number on the number line tells you two things: its direction from zero (positive to the right, negative to the left) and its distance from zero (its absolute value). Knowing how absolute value bars work, especially with a minus sign outside them, prevents sign errors in equations and graphs.",
    "intuition": "Think of absolute value $|a|$ as a ruler that measures distance from $0$. Distance is never negative. Both $7$ and $-7$ are $7$ units from $0$, so $|7| = 7$ and $|-7| = 7$.\n\nThe bars do not remove a minus sign that is *outside* them. In $-|-7|$, the bars first give $|-7| = 7$. Then the outside minus sign says \"take the opposite of $7$,\" so the answer is $-7$.\n\nWhen you compare two negative numbers, such as $-9$ and $-4$, the one farther left on the number line is always smaller: $-9 < -4$.",
    "keyRule": {
      "label": "Distance from Zero vs. Outside Negation",
      "latex": "|-a| = a \\qquad \\text{vs.} \\qquad -|a| = -a \\qquad (a > 0)",
      "summary": "Absolute value bars measure distance from zero (never negative). Any minus sign outside the bars is applied after the bars are evaluated."
    },
    "steps": [
      {
        "title": "Evaluate inside the bars first",
        "body": "Treat $|\\dots|$ like grouping parentheses. Simplify everything inside the bars completely before taking the distance from $0$."
      },
      {
        "title": "Drop the sign inside the bars (distance is ≥ 0)",
        "body": "Turn the single number inside into its non-negative distance from zero: $|-12| = 12$ and $|0| = 0$."
      },
      {
        "title": "Apply any minus sign sitting outside the bars",
        "body": "In $-|-12|$, first get $|-12| = 12$, then attach the waiting outside minus sign to finish with $-12$."
      },
      {
        "title": "Order signed numbers using left-to-right position",
        "body": "On a horizontal number line, any number to the left is smaller. Because $-12$ is farther left than $-5$, $-12 < -5$."
      }
    ],
    "microLabId": "U1.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Comparing Three Forms)",
        "prompt": "Evaluate all three expressions and notice the difference:",
        "promptLatex": "|-8|, \\qquad -|-8|, \\qquad -(-8)",
        "steps": [
          {
            "latex": "|-8| = 8",
            "annotation": "Distance from 0 to -8 is 8 units (positive)."
          },
          {
            "latex": "-|-8| = -(8) = -8",
            "annotation": "Evaluate |-8| = 8 first, then apply the outside minus sign."
          },
          {
            "latex": "-(-8) = +8",
            "annotation": "Parentheses are not absolute value bars; the opposite of -8 is +8."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Operations Inside Absolute Value Bars",
        "prompt": "Evaluate:",
        "promptLatex": "-|3 - 10|",
        "steps": [
          {
            "latex": "-|-7| = -(7)",
            "annotation": "3 - 10 = -7, and the distance from 0 to -7 is 7."
          },
          {
            "latex": "-7",
            "annotation": "Apply the waiting outside minus sign to finish with -7."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Distributing absolute value over subtraction",
        "text": "Absolute value bars are grouping symbols, so finish the subtraction inside before you take the distance from zero. On a ruler, the distance between $3$ and $10$ is $7$ units, not $13$.",
        "wrongLatex": "|3 - 10| = |3| + |10| = 13",
        "rightLatex": "|3 - 10| = |-7| = 7"
      },
      {
        "title": "Thinking absolute value makes $-|-6|$ positive",
        "text": "The bars turn only the inside $-6$ into $6$. The minus sign outside the bars still applies. Read $-|-6|$ aloud as \"the opposite of the distance from $0$ to $-6$.\" That is the opposite of $6$, which is $-6$.",
        "wrongLatex": "-|-6| = +6",
        "rightLatex": "-|-6| = -(6) = -6"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Evaluate: } |2 - 9| - 3",
      "lines": [
        {
          "latex": "|2 - 9| - 3"
        },
        {
          "latex": "|2| + |9| - 3"
        },
        {
          "latex": "2 + 9 - 3"
        },
        {
          "latex": "8"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The bars were split across the subtraction. Finish $2 - 9$ inside the bars first.",
          "correct": true
        },
        {
          "label": "The $3$ was left outside the bars. It should be subtracted inside them first.",
          "correct": false
        },
        {
          "label": "$|9|$ should be $-9$, because the $9$ is being subtracted.",
          "correct": false
        }
      ],
      "counterexample": "On a number line, $2$ and $9$ are $7$ units apart, not $11$. So the value is $7 - 3 = 4$, not $8$.",
      "fixedLatex": "|2 - 9| - 3 = |-7| - 3 = 7 - 3 = 4"
    },
    "widgets": [],
    "visual": PICTURES["U1.S1"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U1.S2": {
    "id": "U1.S2",
    "unit": "U1",
    "title": "Adding & Subtracting Signed Numbers",
    "estimatedMinutes": 13,
    "prereqs": [
      "U1.S1"
    ],
    "whyItMatters": "Signed addition and subtraction show up in literally every algebra problem from Unit 3 onward—combining like terms like $-5x - 3x$, solving equations, and finding slope $y_2 - y_1$. The single biggest trap in Prealgebra is misapplying \"two negatives make a positive\" (a multiplication rule) to subtraction like $-6 - 4$.",
    "intuition": "Picture a bank account or a number line where $+$ moves right (gain) and $-$ moves left (loss). For $-6 - 4$, you start $6$ below zero and drop $4$ more—you are now deeper in debt at $-10$, NOT $+10$. Where does a plus sign actually appear? Only when you **subtract a negative**, like $5 - (-3)$: taking away a 3-dollar debt is the exact same as gaining 3 dollars, so $5 - (-3) = 5 + 3 = 8$. Whenever you see a string of signed terms, rewrite every $-(-b)$ as $+b$, then combine moves in the same direction (add their sizes, keep the sign) and pit opposite moves against each other (subtract their sizes, keep the bigger sign).",
    "keyRule": {
      "label": "Same-Direction vs. Opposite-Direction & Double-Minus Rewrite",
      "latex": "-a - b = -(a + b) \\qquad \\text{and} \\qquad a - (-b) = a + b",
      "summary": "Two negatives in a row with no number between them (minus a negative) flip to plus. Two separate negative terms like -6 - 4 move farther left to -10."
    },
    "steps": [
      {
        "title": "Rewrite every 'minus a negative' first",
        "body": "Scan the expression for $-(-b)$ and immediately rewrite it as $+b$. For example, $-7 - (-4)$ becomes $-7 + 4$."
      },
      {
        "title": "Same signs? Add the sizes and keep the shared sign",
        "body": "In $-6 - 4$, both moves go left (negative). Add $6 + 4 = 10$ and keep the negative sign: $-10$."
      },
      {
        "title": "Different signs? Subtract the sizes and keep the stronger sign",
        "body": "In $-11 + 4$, the moves fight each other. Subtract $11 - 4 = 7$; since $11$ is bigger than $4$ and negative, the answer is $-7$."
      },
      {
        "title": "For long strings, group positives and negatives separately",
        "body": "In $-7 - 4 + 12 + 3$, add all negatives ($-11$) and all positives ($+15$), then do one final step: $-11 + 15 = 4$."
      }
    ],
    "microLabId": "U1.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Multi-Term String)",
        "prompt": "Evaluate:",
        "promptLatex": "-7 - 4 + 12 - (-3)",
        "steps": [
          {
            "latex": "-7 - 4 + 12 + 3",
            "annotation": "Rewrite subtracting a negative: -(-3) becomes +3."
          },
          {
            "latex": "(-7 - 4) + (12 + 3) = -11 + 15",
            "annotation": "Combine same-sign moves: left 11 total, right 15 total."
          },
          {
            "latex": "4",
            "annotation": "Opposite signs: 15 - 11 = 4, and the positive side (15) wins."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Overgeneralize 'Two Negatives'",
        "prompt": "Evaluate:",
        "promptLatex": "-9 - 6",
        "steps": [
          {
            "latex": "-9 - 6 = -9 + (-6)",
            "annotation": "Subtracting 6 means adding −6, so both moves go left."
          },
          {
            "latex": "-(9 + 6) = -15",
            "annotation": "Same-direction negative moves combine to a deeper negative: 9 + 6 = 15, so the answer is −15."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Subtracting a Negative from a Negative",
        "prompt": "Evaluate:",
        "promptLatex": "-8 - (-13)",
        "steps": [
          {
            "latex": "-8 + 13",
            "annotation": "Rewrite minus-a-negative as plus."
          },
          {
            "latex": "5",
            "annotation": "Opposite signs: 13 - 8 = 5, and +13 has the larger size."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Applying 'two negatives make a positive' to subtraction",
        "text": "\"Two negatives make a positive\" only applies to multiplication $(-6)(-4) = +24$ or division—never to moving left twice on a number line. If the temperature is $-6^\\circ$ and drops $4^\\circ$ colder, it is $-10^\\circ$, definitely not $+10^\\circ$.",
        "wrongLatex": "-6 - 4 = +10",
        "rightLatex": "-6 - 4 = -10"
      },
      {
        "title": "Dropping the double negative in $a - (-b)$",
        "text": "Subtracting a negative reverses direction to the right—removing a loss is a gain. Check with inverse addition: $13 + (-9) = 4\\;\\checkmark$, whereas $(-5) + (-9) = -14 \\neq 4$.",
        "wrongLatex": "4 - (-9) = 4 - 9 = -5",
        "rightLatex": "4 - (-9) = 4 + 9 = 13"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "-8 - 5 + 3",
      "lines": [
        {
          "latex": "-8 - 5 + 3"
        },
        {
          "latex": "13 + 3"
        },
        {
          "latex": "16"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "−8 − 5 is −13. Both moves go left.",
          "correct": true
        },
        {
          "label": "5 + 3 should be added first, giving −8 − 8.",
          "correct": false
        },
        {
          "label": "−8 − 5 is −3, because 8 − 5 is 3.",
          "correct": false
        }
      ],
      "counterexample": "Start at -8, go left 5 to -13, then go right 3 to -10 (not +16).",
      "fixedLatex": "-8 - 5 + 3 = -13 + 3 = -10"
    },
    "widgets": [],
    "visual": PICTURES["U1.S2"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U1.S3": {
    "id": "U1.S3",
    "unit": "U1",
    "title": "Multiplying & Dividing Signed Numbers",
    "estimatedMinutes": 10,
    "prereqs": [
      "U0.S1",
      "U1.S2"
    ],
    "whyItMatters": "Multiplying and dividing signed numbers is actually simpler than adding them—the sign rule never depends on which number is bigger. Mastering both the sign rule and the difference between $0 \\div a$ and $a \\div 0$ prepares you directly for negative distribution (Unit 3), negative division in inequalities (Unit 5), and zero vs. undefined slope (Unit 8).",
    "intuition": "When multiplying or dividing, every negative sign simply flips the sign of your answer once. One negative flips positive to negative: $(-4)(5) = -20$. Two negatives flip it twice—back to positive: $(-4)(-5) = +20$. Now check zero division with multiplication in reverse. For $0 \\div (-7) = \\text{?}$, ask $(-7) \\times \\text{?} = 0$: the answer is cleanly $0$. Flip it to $(-7) \\div 0 = \\text{?}$, and you are asking $0 \\times \\text{?} = -7$: NO number times $0$ can ever equal $-7$, so dividing by zero is always **Undefined**.",
    "keyRule": {
      "label": "Signed Product/Quotient & Zero-Division Rule",
      "latex": "(+)(+) = +,\\; (-)(-) = +,\\; (+)(-) = - \\qquad | \\qquad \\frac{0}{a} = 0,\\quad \\frac{a}{0} = \\text{Undefined } (a \\neq 0)",
      "summary": "Same signs give positive; different signs give negative. Zero on top equals 0; zero in the denominator is always Undefined."
    },
    "steps": [
      {
        "title": "Separate the sign from the arithmetic",
        "body": "Count the negative factors first so your brain is not juggling signs and times tables at the same moment."
      },
      {
        "title": "Use the even/odd negative count",
        "body": "An even number of negatives ($0, 2, 4, \\dots$) gives a **positive** result; an odd number of negatives ($1, 3, 5, \\dots$) gives a **negative** result."
      },
      {
        "title": "Multiply or divide the plain numbers",
        "body": "Once your sign is locked in, compute the magnitude normally: $(-48) \\div (-6) \\implies +8$."
      },
      {
        "title": "Check zero position carefully",
        "body": "Remember **OK** vs. **NO**: $\\frac{0}{k} = 0$ (Zero on top is OK → 0), while $\\frac{n}{0}$ is Undefined (Zero on bottom → NO)."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Zero on Top vs. Zero on Bottom",
      "left": {
        "title": "Zero Divided by a Number (0 ÷ a)",
        "latex": "\\frac{0}{-7} = \\text{?}",
        "summary": "The answer is 0, because $-7 \\cdot 0 = 0$."
      },
      "right": {
        "title": "Number Divided by Zero (a ÷ 0)",
        "latex": "\\frac{-7}{0} = \\text{?}",
        "summary": "The answer is Undefined. No number times 0 gives $-7$."
      },
      "steps": [
        {
          "leftLatex": "\\frac{0}{-7} = \\text{?}",
          "rightLatex": "\\frac{-7}{0} = \\text{?}",
          "note": "Rewrite each division as a multiplication check."
        },
        {
          "leftLatex": "(-7) \\times \\text{?} = 0",
          "rightLatex": "0 \\times \\text{?} = -7",
          "note": "Ask: what number makes the multiplication equation true?"
        },
        {
          "leftLatex": "\\text{Answer: } 0 \\;(\\text{since } -7 \\cdot 0 = 0)",
          "rightLatex": "\\text{Answer: Undefined (impossible)}",
          "note": "Zero in the numerator is 0; zero in the denominator is Undefined."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Multi-Factor Product)",
        "prompt": "Evaluate:",
        "promptLatex": "(-2)(3)(-5)(-1)",
        "steps": [
          {
            "latex": "\\text{Count negatives: } 3 \\text{ negatives (odd)} \\implies \\text{negative answer}",
            "annotation": "Three negative factors pair one pair to positive and leave one minus unmatched."
          },
          {
            "latex": "-(2 \\cdot 3 \\cdot 5 \\cdot 1) = -30",
            "annotation": "Multiply the plain numbers (2 · 5 = 10, 10 · 3 = 30) and attach the minus sign."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Zero Division Trap",
        "prompt": "Evaluate both quotients:",
        "promptLatex": "0 \\div (-9) \\quad \\text{and} \\quad (-9) \\div 0",
        "steps": [
          {
            "latex": "\\frac{0}{-9} = 0",
            "annotation": "Zero on top (OK): 0 ÷ (−9) = 0, because 0 · (−9) = 0."
          },
          {
            "latex": "\\frac{-9}{0} = \\text{Undefined}",
            "annotation": "Zero on the bottom (NO): no number times 0 makes −9, so the quotient is undefined."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Writing 0 instead of Undefined when dividing by 0",
        "text": "If $\\frac{-8}{0} = 0$ were true, then multiplying back would claim $0 \\times 0 = -8$, which is false. Multiplication check: $0 \\times 0 = 0 \\neq -8$, proving no number works.",
        "wrongLatex": "\\frac{-8}{0} = 0",
        "rightLatex": "\\frac{-8}{0} = \\text{Undefined}"
      },
      {
        "title": "Keeping the sign of the 'bigger number' when multiplying",
        "text": "\"Bigger number wins\" is ONLY for adding opposite signs—when multiplying two negatives, the signs always cancel to positive. Watch the pattern: $(-8)(2) = -16$, $(-8)(1) = -8$, $(-8)(0) = 0$, $(-8)(-1) = +8$, $(-8)(-2) = +16$.",
        "wrongLatex": "(-8)(2) = -16, \\text{ so } (-8)(-2) = -16",
        "rightLatex": "(-8)(-2) = +16"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Evaluate: } \\frac{(-4)(-3)}{5 - 5}",
      "lines": [
        {
          "latex": "\\frac{(-4)(-3)}{5 - 5}"
        },
        {
          "latex": "\\frac{12}{5 - 5}"
        },
        {
          "latex": "\\frac{12}{0}"
        },
        {
          "latex": "0"
        }
      ],
      "errorLineIndex": 3,
      "reasons": [
        {
          "label": "Dividing by $0$ has no answer. The result is undefined, not $0$.",
          "correct": true
        },
        {
          "label": "$(-4)(-3)$ should be $-12$, because both numbers are negative.",
          "correct": false
        },
        {
          "label": "$5 - 5$ should be $1$, because the two numbers match.",
          "correct": false
        }
      ],
      "counterexample": "If $\\frac{12}{0}$ were $0$, then $0 \\times 0$ would have to equal $12$. But $0 \\times 0 = 0$.",
      "fixedLatex": "\\frac{(-4)(-3)}{5 - 5} = \\frac{12}{0} = \\text{Undefined}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U1.S4": {
    "id": "U1.S4",
    "unit": "U1",
    "title": "Sign-Exponent Traps: −3² vs. (−3)²",
    "estimatedMinutes": 10,
    "prereqs": [
      "U1.S3"
    ],
    "whyItMatters": "Putting parentheses around a negative number—or leaving them off—completely changes the sign of your answer. This single notation trap causes more lost points in Algebra I (especially when plugging negative numbers into $x^2$) than almost any other arithmetic rule. Once you see what an exponent is actually attached to, you will spot the difference instantly.",
    "intuition": "An exponent is lazy: it ONLY repeats the exact piece sitting directly to its left. In $(-3)^2$, the parentheses wrap the minus sign and the $3$ together, so the exponent repeats the entire package: $(-3)(-3) = +9$. In $-3^2$, there are no parentheses, so the exponent ONLY sees the $3$, while the minus sign waits out front as \"take the opposite of\": $-(3 \\cdot 3) = -9$. Even if the number is odd-powered like $(-2)^3$ vs. $-2^3$, both happen to land on $-8$, which tricks students into thinking parentheses do not matter—until an even exponent appears.",
    "keyRule": {
      "label": "What the Exponent Sees",
      "latex": "(-a)^2 = (-a)(-a) = +a^2 \\qquad \\text{vs.} \\qquad -a^2 = -(a \\cdot a)",
      "summary": "Parentheses include the minus sign in the exponent. Without parentheses, compute the power first and apply the minus sign afterward."
    },
    "steps": [
      {
        "title": "Look immediately left of the exponent",
        "body": "Ask: is there a closing parenthesis `)` right under the exponent? If yes, the entire inside—sign and all—gets repeated."
      },
      {
        "title": "Read a bare leading minus as 'the opposite of'",
        "body": "When you see $-5^2$, mentally rewrite it as $-1 \\cdot (5^2)$. Exponents beat multiplication in GEMS, so square $5$ first to get $25$, then attach the minus sign to get $-25$."
      },
      {
        "title": "Stretch it out when in doubt",
        "body": "If a negative sits both outside AND inside, like $-(-2)^4$, expand the power first: $(-2)^4 = +16$, then apply the outside minus sign to finish with $-16$."
      },
      {
        "title": "Use the even/odd quick check (with parentheses)",
        "body": "An even number of negative factors pairs up to become positive; an odd number leaves one minus sign unmatched, staying negative."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Side-by-Side: Parentheses vs. No Parentheses",
      "left": {
        "title": "With Parentheses: (−4)²",
        "latex": "(-4)^2",
        "summary": "The exponent applies to $-4$, so $(-4)(-4) = 16$."
      },
      "right": {
        "title": "No Parentheses: −4²",
        "latex": "-4^2",
        "summary": "The exponent applies only to 4, so $-(4 \\cdot 4) = -16$."
      },
      "steps": [
        {
          "leftLatex": "(-4)^2",
          "rightLatex": "-4^2",
          "note": "Check what sits directly left of the exponent 2."
        },
        {
          "leftLatex": "(-4)(-4)",
          "rightLatex": "-(4 \\cdot 4)",
          "note": "Left repeats (-4); right repeats only 4 and keeps the minus waiting outside."
        },
        {
          "leftLatex": "+16",
          "rightLatex": "-16",
          "note": "Same digit, opposite signs."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through",
        "prompt": "Evaluate both expressions and compare:",
        "promptLatex": "(-5)^2 \\quad \\text{and} \\quad -5^2",
        "steps": [
          {
            "latex": "(-5)^2 = (-5)(-5) = 25",
            "annotation": "Parentheses include the negative sign, so two negatives multiply to a positive."
          },
          {
            "latex": "-5^2 = -(5 \\cdot 5) = -25",
            "annotation": "No parentheses means square 5 first (25), then take the opposite (-25)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Double Negative Outside an Even Power",
        "prompt": "Evaluate:",
        "promptLatex": "-(-2)^4",
        "steps": [
          {
            "latex": "-(16)",
            "annotation": "Four copies of -2 multiply to (-2)(-2)(-2)(-2) = +16."
          },
          {
            "latex": "-16",
            "annotation": "Now apply the outside minus sign: the opposite of 16 is -16."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Treating −3² the same as (−3)²",
        "text": "Without parentheses, the exponent 2 only applies to 3, not the minus sign. Check $10 - 3^2$: you know $10 - 9 = 1$, NOT $10 + 9 = 19$. That proves $-3^2$ must equal $-9$.",
        "wrongLatex": "-3^2 = (-3)(-3) = 9",
        "rightLatex": "-3^2 = -(3 \\cdot 3) = -9"
      },
      {
        "title": "Canceling double negatives before applying an exponent",
        "text": "The outside minus sign is multiplication by $-1$, which must wait until after the exponent is evaluated. Inside first: $(-3)^2 = 9$. Putting a minus sign in front of $9$ gives $-9$.",
        "wrongLatex": "-(-3)^2 = (+3)^2 = 9",
        "rightLatex": "-(-3)^2 = -(9) = -9"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "10 - (-3)^2 - 2^3",
      "lines": [
        {
          "latex": "10 - (-3)^2 - 2^3"
        },
        {
          "latex": "10 + 3^2 - 2^3"
        },
        {
          "latex": "10 + 9 - 8"
        },
        {
          "latex": "11"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "(−3)² must be squared before the minus sign is used.",
          "correct": true
        },
        {
          "label": "2³ should be 2 · 3 = 6, so the last term should be 6.",
          "correct": false
        },
        {
          "label": "(−3)² should be −9, because the 3 is negative.",
          "correct": false
        }
      ],
      "counterexample": "Original: 10 - (9) - 8 = -7, not 11.",
      "fixedLatex": "10 - 9 - 8 = -7"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U1.S5": {
    "id": "U1.S5",
    "unit": "U1",
    "title": "Order of Operations (GEMS) with Negatives",
    "estimatedMinutes": 14,
    "prereqs": [
      "U1.S1",
      "U1.S2",
      "U1.S4"
    ],
    "whyItMatters": "Every multi-step expression in algebra depends on reading structure in the exact same order. Many students learned PEMDAS and mistakenly think Multiplication always beats Division or Addition always beats Subtraction. Switching to **GEMS**—and recognizing hidden grouping symbols like fraction bars and absolute value bars—keeps every calculation accurate.",
    "intuition": "GEMS stands for **G**rouping, **E**xponents, **M**ultiply/Divide (left to right), and **S**ubtract/Add (left to right). Why only four letters instead of six? Because multiplication and division are equal-rank partners—whichever comes first on the left goes first. Test $12 \\div 3 \\cdot 2$: going left to right gives $(12 \\div 3) \\cdot 2 = 4 \\cdot 2 = 8$, whereas doing $3 \\cdot 2$ first wrongly gives $12 \\div 6 = 2$. Likewise, a big fraction bar like $\\frac{10 - 2^3}{4 - 6}$ acts as invisible parentheses around the entire top and the entire bottom: finish both separately before dividing.",
    "keyRule": {
      "label": "GEMS — Four Ranks, Not Six",
      "latex": "\\text{G (Grouping: } (), [], |\\cdot|, \\tfrac{\\text{top}}{\\text{bot}}\\text{)} \\;\\to\\; \\text{E (Exponents)} \\;\\to\\; \\text{M/D (L}\\to\\text{R)} \\;\\to\\; \\text{S/A (L}\\to\\text{R)}",
      "summary": "Evaluate all grouping symbols (including fraction bars) first, then exponents, then multiply/divide left to right, then add/subtract left to right."
    },
    "steps": [
      {
        "title": "Work inside Grouping symbols from innermost out",
        "body": "Parentheses `()`, brackets `[]`, absolute value bars `| |`, and the top/bottom of a fraction bar all count as Grouping."
      },
      {
        "title": "Evaluate all Exponents next",
        "body": "Watch sign-exponent traps like $-3^2 = -9$ vs. $(-3)^2 = 9$ before multiplying or subtracting."
      },
      {
        "title": "Multiply and Divide strictly left to right",
        "body": "Multiplication does NOT outrank division. In $24 \\div 4 \\cdot 3$, divide $24 \\div 4 = 6$ first, then multiply $6 \\cdot 3 = 18$."
      },
      {
        "title": "Add and Subtract strictly left to right",
        "body": "Addition does NOT outrank subtraction. In $10 - 4 + 2$, subtract $10 - 4 = 6$ first, then add $6 + 2 = 8$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Fraction Bar as Invisible Parentheses",
      "left": {
        "title": "Written as a Fraction",
        "latex": "\\frac{-14 + 2}{3 - 5}",
        "summary": "The long bar groups the whole numerator and the whole denominator: $\\frac{-12}{-2} = 6$."
      },
      "right": {
        "title": "What It Actually Means",
        "latex": "(-14 + 2) \\div (3 - 5)",
        "summary": "The parentheses show the same grouping: $(-12) \\div (-2) = 6$."
      },
      "steps": [
        {
          "leftLatex": "\\frac{-14 + 2}{3 - 5}",
          "rightLatex": "(-14 + 2) \\div (3 - 5)",
          "note": "The long bar groups the entire top and entire bottom."
        },
        {
          "leftLatex": "\\frac{-12}{-2}",
          "rightLatex": "(-12) \\div (-2)",
          "note": "Finish top (-12) and bottom (-2) completely BEFORE dividing."
        },
        {
          "leftLatex": "6",
          "rightLatex": "6",
          "note": "Divide last: negative divided by negative is +6."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Fraction Bar + Exponent)",
        "prompt": "Evaluate:",
        "promptLatex": "\\frac{4 - (-2)^3}{1 - 5}",
        "steps": [
          {
            "latex": "\\frac{4 - (-8)}{1 - 5}",
            "annotation": "Inside the top grouping, evaluate the exponent first: (-2)³ = -8."
          },
          {
            "latex": "\\frac{4 + 8}{-4} = \\frac{12}{-4}",
            "annotation": "Finish top (4 - (-8) = 12) and bottom (1 - 5 = -4) before dividing."
          },
          {
            "latex": "-3",
            "annotation": "Divide last: 12 ÷ (-4) = -3."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Left-to-Right Division & Multiplication",
        "prompt": "Evaluate:",
        "promptLatex": "-18 \\div 3 \\cdot 2 + 5",
        "steps": [
          {
            "latex": "(-6) \\cdot 2 + 5 = -12 + 5",
            "annotation": "Divide -18 ÷ 3 = -6 first, then multiply by 2."
          },
          {
            "latex": "-7",
            "annotation": "Add last: -12 + 5 = -7."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Nested Brackets & Absolute Value",
        "prompt": "Evaluate:",
        "promptLatex": "6 - 2|3 - 7|",
        "steps": [
          {
            "latex": "6 - 2|-4| = 6 - 2(4)",
            "annotation": "Inside bars: 3 - 7 = -4, and |-4| = 4."
          },
          {
            "latex": "6 - 8 = -2",
            "annotation": "Multiply 2(4) = 8 before subtracting: 6 - 8 = -2."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Doing Multiplication before Division (or Addition before Subtraction) out of order",
        "text": "Division and multiplication share the SAME rank in GEMS—always work strictly left to right. Rewrite $\\div 3$ as multiplying by $\\frac{1}{3}$: $12 \\cdot \\frac{1}{3} \\cdot 2 = 4 \\cdot 2 = 8$.",
        "wrongLatex": "12 \\div 3 \\cdot 2 = 12 \\div 6 = 2",
        "rightLatex": "12 \\div 3 \\cdot 2 = 4 \\cdot 2 = 8"
      },
      {
        "title": "Subtracting a front number before multiplying",
        "text": "Multiplication beats subtraction in GEMS, so $3(4)$ must be evaluated before subtracting from $10$. Think of money: having $\\$10$ and buying three $\\$4$ items leaves you $\\$2$ short ($-2$), not holding $\\$28$.",
        "wrongLatex": "10 - 3(4) = 7(4) = 28",
        "rightLatex": "10 - 3(4) = 10 - 12 = -2"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "10 - 4 + 2 \\cdot (-3)",
      "lines": [
        {
          "latex": "10 - 4 + 2 \\cdot (-3)"
        },
        {
          "latex": "10 - 4 + (-6)"
        },
        {
          "latex": "10 - (-2)"
        },
        {
          "latex": "12"
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "Subtract 10 − 4 first. Work left to right.",
          "correct": true
        },
        {
          "label": "2 · (−3) should be 6, so this should end in + 6.",
          "correct": false
        },
        {
          "label": "10 − (−2) should be 8, because 10 − 2 is 8.",
          "correct": false
        }
      ],
      "counterexample": "Left to right: 10 - 4 = 6, then 6 + (-6) = 0 (not 12).",
      "fixedLatex": "10 - 4 + (-6) = 6 + (-6) = 0"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  }
};
