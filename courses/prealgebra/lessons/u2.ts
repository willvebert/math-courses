/** Prealgebra U2 canonical v2 lessons (U2.S1, U2.S2, U2.S3, U2.S4, U2.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

export const U2_LESSONS: Record<string, Lesson> = {
  "U2.S1": {
    "id": "U2.S1",
    "unit": "U2",
    "title": "Reducing Fractions, Sign Placement & Improper Standard",
    "estimatedMinutes": 11,
    "prereqs": [
      "U0.S2",
      "U0.S4",
      "U1.S3"
    ],
    "whyItMatters": "In algebra, a number written beside a fraction usually means multiply. The mixed number $2\\frac{3}{4}$ looks too much like $2 \\cdot \\frac{3}{4}$, so algebra uses $\\frac{11}{4}$ instead.\n\nFrom Unit 2 on, give every fraction answer in **reduced improper form**. Reduced means that no whole number larger than 1 divides both the top and the bottom. Improper means that the top may be larger than the bottom. If the answer is negative, write one negative sign in front.",
    "intuition": "Look at $\\frac{18}{24}$. The number 6 divides both 18 and 24, so divide the top and the bottom by 6:$$\\frac{18}{24} = \\frac{18 \\div 6}{24 \\div 6} = \\frac{3}{4}$$\n\nThe value has not changed. There are fewer slices, but each slice is larger. Both fractions equal 0.75.\n\nThe top number is the **numerator**. The bottom number is the **denominator**. The largest number that divides both is their **greatest common factor**, or GCF. Here the GCF is 6. Dividing by the GCF reduces a fraction in one step.\n\nNow add a negative sign. A fraction is a division, so $-\\frac{3}{4}$ can be worked out by dividing:$$(-3) \\div 4 = -0.75\\text{ and }3 \\div (-4) = -0.75$$\n\nThe answers match. One negative sign can go in the numerator, in the denominator or in front, and the number is the same.\n\nTwo negative signs are different. A negative divided by a negative is positive:$$\\frac{-18}{-24} = \\frac{18}{24} = \\frac{3}{4}$$\n\nLast, change $-2\\frac{3}{4}$ to an improper fraction. Set the negative sign aside. Two wholes are 8 quarters, and 3 more quarters make 11 quarters, so $2\\frac{3}{4} = \\frac{11}{4}$. Put the sign back:$$-2\\frac{3}{4} = -\\frac{11}{4}$$",
    "keyRule": {
      "label": "Sign Equivalence & Reduced Improper Standard",
      "latex": "-\\frac{a}{b} = \\frac{-a}{b} = \\frac{a}{-b}, \\qquad \\frac{-a}{-b} = \\frac{a}{b}, \\qquad -w\\frac{n}{d} = -\\frac{w \\cdot d + n}{d}",
      "summary": "Settle the sign first. Change a mixed number to an improper fraction. Then divide the numerator and denominator by their GCF. In the formula, $w$ is the whole number, $n$ is the numerator and $d$ is the denominator. A denominator is never 0."
    },
    "steps": [
      {
        "title": "Settle the sign first",
        "body": "Count the negative signs. Two negatives, as in $\\frac{-a}{-b}$, make $a$ positive. One negative can move to the front or to the numerator."
      },
      {
        "title": "Change a mixed number with the sign set aside",
        "body": "For $-2\\frac{3}{4}$, set the negative sign aside. Work out $2 \\times 4 + 3 = 11$, and write 11 over 4. Put the sign back: $-\\frac{11}{4}$."
      },
      {
        "title": "Divide top and bottom by their GCF",
        "body": "The Unit 0 divisibility rules for 2, 3, 5 and 9 help you find common factors. Keep dividing until the only common factor left is 1."
      },
      {
        "title": "Leave the answer as a reduced improper fraction",
        "body": "An answer such as $-\\frac{11}{4}$ is finished once it is reduced. Do not change it back to a mixed number."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Sign Placement & Mixed-to-Improper Check",
      "left": {
        "title": "Single Negative vs. Double Negative",
        "latex": "\\frac{-18}{24} = \\frac{18}{-24} = -\\frac{18}{24}",
        "summary": "One negative sign gives $-\\frac{3}{4}$. Two give $\\frac{3}{4}$. The GCF of 18 and 24 is 6."
      },
      "right": {
        "title": "Converting a Negative Mixed Number",
        "latex": "-2\\frac{3}{4} = -\\left(2 + \\frac{3}{4}\\right)",
        "summary": "The negative sign belongs to the whole mixed number, so $-2\\frac{3}{4} = -\\frac{11}{4}$."
      },
      "steps": [
        {
          "leftLatex": "\\frac{-18}{24} = \\frac{18}{-24} = -\\frac{18}{24}",
          "rightLatex": "-2\\frac{3}{4} = -\\left(2 + \\frac{3}{4}\\right)",
          "note": "Left: one negative moves freely; Right: the negative belongs to the whole mixed number."
        },
        {
          "leftLatex": "\\frac{-18}{-24} = +\\frac{18}{24}",
          "rightLatex": "-\\left(\\frac{2 \\cdot 4 + 3}{4}\\right) = -\\frac{11}{4}",
          "note": "Left: two negatives cancel; Right: convert 2 3/4 first, then attach the minus sign."
        },
        {
          "leftLatex": "-\\frac{3}{4} \\quad \\text{vs.} \\quad +\\frac{3}{4}",
          "rightLatex": "-\\frac{11}{4} \\;(\\text{not } \\frac{-2 \\cdot 4 + 3}{4} = -\\frac{5}{4})",
          "note": "Left: divide 18 and 24 by their GCF, 6. Right: −11/4 is already reduced."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Sign + GCF Reduction)",
        "prompt": "Simplify completely:",
        "promptLatex": "\\frac{-18}{-24}",
        "steps": [
          {
            "latex": "\\frac{-18}{-24} = +\\frac{18}{24}",
            "annotation": "A negative divided by a negative is positive, so both minus signs cancel."
          },
          {
            "latex": "\\frac{18 \\div 6}{24 \\div 6} = \\frac{3}{4}",
            "annotation": "Divide numerator and denominator by GCF(18, 24) = 6."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Negative Mixed Number Trap",
        "prompt": "Convert to a reduced improper fraction:",
        "promptLatex": "-3\\frac{2}{5}",
        "steps": [
          {
            "latex": "3\\frac{2}{5} = \\frac{3 \\cdot 5 + 2}{5} = \\frac{17}{5}",
            "annotation": "Set the negative sign aside. Multiply 3 · 5 = 15, then add 2 to get 17."
          },
          {
            "latex": "-3\\frac{2}{5} = -\\frac{17}{5}",
            "annotation": "Put the negative sign back out front."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Putting the negative sign on both top and bottom",
        "text": "Two negative signs make $a$ positive, so $\\frac{-3}{-4}$ is $\\frac{3}{4}$, not $-\\frac{3}{4}$. Check with decimals: $(-3) \\div (-4) = 0.75$, but $-\\frac{3}{4} = -0.75$.",
        "wrongLatex": "-\\frac{3}{4} = \\frac{-3}{-4}",
        "rightLatex": "-\\frac{3}{4} = \\frac{-3}{4} = \\frac{3}{-4}"
      },
      {
        "title": "Making only the whole number negative",
        "text": "The sign in $-2\\frac{3}{4}$ covers both parts: 2 below zero, then another $\\frac{3}{4}$ below that. The value is $-2.75$. Check: $-\\frac{11}{4} = -2.75$, which matches. The wrong answer, $-\\frac{5}{4}$, is only $-1.25$.",
        "wrongLatex": "-2\\frac{3}{4} = \\frac{-2 \\cdot 4 + 3}{4} = -\\frac{5}{4}",
        "rightLatex": "-2\\frac{3}{4} = -\\frac{2 \\cdot 4 + 3}{4} = -\\frac{11}{4}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Reduce $-\\frac{10}{15}$, then move the negative sign into the fraction. Find the first line that contains a mistake.",
      "lines": [
        {
          "latex": "-\\frac{10}{15} = -\\frac{10 \\div 5}{15 \\div 5}"
        },
        {
          "latex": "= -\\frac{2}{3}"
        },
        {
          "latex": "= \\frac{-2}{-3}"
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "The negative sign went on both the top and the bottom. It belongs on only one.",
          "correct": true
        },
        {
          "label": "$10$ and $15$ should both be divided by $10$, because $10$ is the larger factor.",
          "correct": false
        },
        {
          "label": "The negative sign must be removed before the fraction can be reduced.",
          "correct": false
        }
      ],
      "counterexample": "$\\frac{-2}{-3}$ is a negative divided by a negative, which is positive $\\frac{2}{3}$. The original fraction is negative.",
      "fixedLatex": "-\\frac{10}{15} = -\\frac{2}{3} = \\frac{-2}{3} = \\frac{2}{-3}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U2.S2": {
    "id": "U2.S2",
    "unit": "U2",
    "title": "Adding & Subtracting Signed Fractions",
    "estimatedMinutes": 14,
    "prereqs": [
      "U0.S4",
      "U1.S2",
      "U2.S1"
    ],
    "whyItMatters": "You can only add or subtract things measured in the exact same size of slice. Adding across denominators ($\\frac{1}{2} + \\frac{1}{3} = \\frac{2}{5}$) is one of the most common fraction reflexes in math—and fixing it permanently makes combining fractional like terms in Unit 3 and solving fraction equations in Unit 4 straightforward.",
    "intuition": "Imagine adding half a pizza ($\\frac{1}{2}$) and a third of a pizza ($\\frac{1}{3}$). You already know the total is almost a whole pizza—more than $\\frac{1}{2}$. If you added tops and bottoms straight across, you would get $\\frac{2}{5}$, which is LESS than half a pizza. Why did that fail? Because halves and thirds are different-sized slices. To combine them honestly, split both into matching sixths (the Least Common Denominator, $\\text{LCM}(2,3) = 6$): $\\frac{1}{2} = \\frac{3}{6}$ and $\\frac{1}{3} = \\frac{2}{6}$. Now add ONLY the slice counts on top while keeping the slice size ($6$) untouched: $\\frac{3 + 2}{6} = \\frac{5}{6}$.",
    "keyRule": {
      "label": "Common Denominator Addition & Subtraction",
      "latex": "\\frac{a}{d} \\pm \\frac{b}{d} = \\frac{a \\pm b}{d}",
      "summary": "Scale both fractions to the Least Common Denominator (LCD), combine the signed numerators using Unit 1 integer rules, keep the denominator unchanged, and reduce."
    },
    "steps": [
      {
        "title": "Rewrite whole numbers over 1 and clean up double negatives",
        "body": "Turn an integer like $3$ into $\\frac{3}{1}$, and rewrite subtracting a negative like $-(-\\frac{1}{4})$ as $+\\frac{1}{4}$ right away."
      },
      {
        "title": "Find the Least Common Denominator (LCD)",
        "body": "Find $\\text{LCM}$ of the two denominators. Using the LCD (like $12$ for $4$ and $6$) keeps numbers small and mental math effortless."
      },
      {
        "title": "Scale each fraction by a form of 1",
        "body": "Multiply BOTH numerator and denominator of each fraction by whatever factor turns its denominator into the LCD (for example, $\\frac{3}{4} \\cdot \\frac{3}{3} = \\frac{9}{12}$)."
      },
      {
        "title": "Combine signed numerators over the shared denominator and reduce",
        "body": "Move each fraction's sign into its numerator, add/subtract the numerators using Unit 1 rules, keep the LCD on the bottom, and reduce by GCF if needed."
      }
    ],
    "microLabId": "U2.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Signed Fractions)",
        "prompt": "Compute and leave in reduced improper form:",
        "promptLatex": "-\\frac{5}{6} + \\frac{3}{4}",
        "steps": [
          {
            "latex": "\\text{LCD}(6, 4) = 12",
            "annotation": "12 is the smallest multiple that both 6 and 4 divide into evenly."
          },
          {
            "latex": "\\frac{-5 \\cdot 2}{6 \\cdot 2} + \\frac{3 \\cdot 3}{4 \\cdot 3} = \\frac{-10}{12} + \\frac{9}{12}",
            "annotation": "Scale each fraction to twelfths, keeping the negative sign attached to the numerator -5."
          },
          {
            "latex": "\\frac{-10 + 9}{12} = -\\frac{1}{12}",
            "annotation": "Combine numerators (-10 + 9 = -1) and keep the denominator 12 untouched."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Integer Minus a Fraction",
        "prompt": "Compute:",
        "promptLatex": "2 - \\frac{7}{4}",
        "steps": [
          {
            "latex": "\\frac{8}{4} - \\frac{7}{4}",
            "annotation": "Convert 2 = 2/1 into 8/4 so both terms share denominator 4."
          },
          {
            "latex": "\\frac{8 - 7}{4} = \\frac{1}{4}",
            "annotation": "Subtract numerators (8 - 7 = 1) over the shared denominator 4."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Subtracting a Negative Fraction",
        "prompt": "Compute and reduce:",
        "promptLatex": "-\\frac{2}{3} - \\left(-\\frac{5}{6}\\right)",
        "steps": [
          {
            "latex": "-\\frac{4}{6} + \\frac{5}{6}",
            "annotation": "Rewrite -(-5/6) = +5/6 and scale -2/3 = -4/6."
          },
          {
            "latex": "\\frac{-4 + 5}{6} = \\frac{1}{6}",
            "annotation": "Combine numerators: -4 + 5 = 1, giving 1/6."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Adding denominators straight across",
        "text": "Adding denominators shrinks the slice size—your result $\\frac{3}{8}$ is LESS than $\\frac{2}{3}$ even though you added a positive fraction. Compare with $\\frac{1}{2}$: $\\frac{2}{3} > 0.5$, yet $\\frac{3}{8} = 0.375 < 0.5$—adding a positive number cannot make the total smaller.",
        "wrongLatex": "\\frac{2}{3} + \\frac{1}{5} = \\frac{2 + 1}{3 + 5} = \\frac{3}{8}",
        "rightLatex": "\\frac{2}{3} + \\frac{1}{5} = \\frac{10}{15} + \\frac{3}{15} = \\frac{13}{15}"
      },
      {
        "title": "Scaling the denominator without scaling the numerator",
        "text": "Doubling the denominator from $4$ to $8$ cuts every slice in half, so you must also double the numerator ($3 \\to 6$) to keep the same amount. Check with decimals: $\\frac{3}{4} = 0.75$ and $\\frac{6}{8} = 0.75$, whereas $\\frac{3}{8} = 0.375$.",
        "wrongLatex": "\\frac{3}{4} + \\frac{1}{8} = \\frac{3}{8} + \\frac{1}{8} = \\frac{4}{8}",
        "rightLatex": "\\frac{3}{4} + \\frac{1}{8} = \\frac{6}{8} + \\frac{1}{8} = \\frac{7}{8}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\frac{2}{3} + \\frac{1}{5}",
      "lines": [
        {
          "latex": "\\frac{2}{3} + \\frac{1}{5}"
        },
        {
          "latex": "\\frac{2 + 1}{3 + 5}"
        },
        {
          "latex": "\\frac{3}{8}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The fractions need a common denominator, 15, first.",
          "correct": true
        },
        {
          "label": "The numerators should be multiplied, so the top is 2.",
          "correct": false
        },
        {
          "label": "The answer is not reduced. 3/8 can still be simplified.",
          "correct": false
        }
      ],
      "counterexample": "2/3 alone is already 0.67, so adding 1/5 cannot drop the total down to 0.375.",
      "fixedLatex": "\\frac{10}{15} + \\frac{3}{15} = \\frac{13}{15}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U2.S3": {
    "id": "U2.S3",
    "unit": "U2",
    "title": "Multiplying & Dividing Signed Fractions",
    "estimatedMinutes": 13,
    "prereqs": [
      "U0.S2",
      "U1.S3",
      "U2.S1"
    ],
    "whyItMatters": "You do not need a common denominator to multiply or divide fractions. If you divide out shared factors *before* you multiply, you avoid large numbers like $\\frac{252}{360}$. You will also learn where canceling is not allowed: across a $+$ or $-$ sign.",
    "intuition": "Why can you cancel diagonally in $\\frac{8}{15} \\cdot \\frac{9}{16}$ before you multiply? The order of multiplication does not matter, so $\\frac{8 \\cdot 9}{15 \\cdot 16}$ is the same as $\\frac{8}{16} \\cdot \\frac{9}{15}$.\n\nDivide $8$ and $16$ by $8$ to get $1$ and $2$. Divide $9$ and $15$ by $3$ to get $3$ and $5$. The product is $\\frac{1 \\cdot 3}{5 \\cdot 2} = \\frac{3}{10}$, and it is already reduced.\n\nFor **division**, dividing by $\\frac{2}{3}$ asks how many $\\frac{2}{3}$s fit inside. That is the same as multiplying by its **reciprocal**, $\\frac{3}{2}$. Always flip the second fraction (the **divisor**) before you cancel anything.",
    "keyRule": {
      "label": "Multiply Straight Across (Shrink First) & Flip the Divisor",
      "latex": "\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd} \\qquad \\text{and} \\qquad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}",
      "summary": "For division, rewrite as multiplication by the reciprocal of the second fraction first. Then shrink any top-bottom shared factor before multiplying straight across."
    },
    "steps": [
      {
        "title": "Lock in the final sign first",
        "body": "Use Unit 1 rules: same signs $\\implies$ positive, different signs $\\implies$ negative. Rewrite any integer $k$ as $\\frac{k}{1}$."
      },
      {
        "title": "If dividing, flip only the second fraction (the divisor)",
        "body": "Turn $\\frac{a}{b} \\div \\frac{c}{d}$ into $\\frac{a}{b} \\cdot \\frac{d}{c}$. Never pre-cancel while the $\\div$ symbol is still there."
      },
      {
        "title": "Pre-cancel any top-and-bottom common factor",
        "body": "Divide any numerator and any denominator, straight up and down or diagonally, by their shared factor. This works only across multiplication ($\\cdot$), never across $+$ or $-$."
      },
      {
        "title": "Multiply straight across",
        "body": "Multiply the shrunken numerators together and the shrunken denominators together, then double-check that the result is fully reduced."
      }
    ],
    "microLabId": "U2.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Pre-Cancellation)",
        "prompt": "Multiply and leave in reduced form:",
        "promptLatex": "-\\frac{8}{15} \\cdot \\frac{9}{16}",
        "steps": [
          {
            "latex": "\\text{Sign: } (-)(+) = -",
            "annotation": "One negative factor means the final answer will be negative."
          },
          {
            "latex": "-\\frac{\\cancel{8}^{1}}{\\cancel{15}_{5}} \\cdot \\frac{\\cancel{9}^{3}}{\\cancel{16}_{2}}",
            "annotation": "Shrink 8 and 16 by 8 (→ 1 and 2), and shrink 9 and 15 by 3 (→ 3 and 5)."
          },
          {
            "latex": "-\\frac{1 \\cdot 3}{5 \\cdot 2} = -\\frac{3}{10}",
            "annotation": "Multiply straight across—already fully reduced."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Flipping the Right Fraction in Division",
        "prompt": "Divide and reduce:",
        "promptLatex": "-\\frac{4}{9} \\div \\frac{2}{3}",
        "steps": [
          {
            "latex": "-\\frac{4}{9} \\cdot \\frac{3}{2}",
            "annotation": "Rewrite division as multiplication by the reciprocal of 2/3."
          },
          {
            "latex": "-\\frac{2}{3} \\cdot \\frac{1}{1} = -\\frac{2}{3}",
            "annotation": "Pre-cancel 4 ÷ 2 = 2 and 9 ÷ 3 = 3, then multiply straight across."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Integer Divided by a Fraction",
        "prompt": "Evaluate:",
        "promptLatex": "6 \\div \\left(-\\frac{3}{4}\\right)",
        "steps": [
          {
            "latex": "\\frac{6}{1} \\cdot \\left(-\\frac{4}{3}\\right) = -\\frac{2}{1} \\cdot \\frac{4}{1}",
            "annotation": "Shrink 6 ÷ 3 = 2 diagonally."
          },
          {
            "latex": "-8",
            "annotation": "Multiply straight across: -(2 · 4)/1 = -8."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Trying to cancel diagonally across a + or − sign",
        "text": "Diagonal cancellation works only across multiplication ($\\cdot$). For addition, you must use a common denominator. Both $\\frac{2}{3} \\approx 0.67$ and $\\frac{3}{5} = 0.60$ are more than half, so their sum is more than $1$ (about $1.27$). It cannot be $\\frac{2}{5} = 0.40$.",
        "wrongLatex": "\\frac{2}{3} + \\frac{3}{5} = \\frac{2}{\\cancel{3}} + \\frac{\\cancel{3}}{5} = \\frac{2}{5}",
        "rightLatex": "\\frac{2}{3} + \\frac{3}{5} = \\frac{10}{15} + \\frac{9}{15} = \\frac{19}{15}"
      },
      {
        "title": "Pre-canceling before flipping the divisor in division",
        "text": "Once you flip $\\frac{4}{5}$ to $\\frac{5}{4}$, both $4$s are on the bottom, so they multiply to $16$ and do not cancel. Check with decimals: $\\frac{3}{4} = 0.75$ and $\\frac{4}{5} = 0.80$, and $0.75 \\div 0.80 = 0.9375 = \\frac{15}{16}$, not $\\frac{3}{5} = 0.60$.",
        "wrongLatex": "\\frac{3}{4} \\div \\frac{4}{5} \\to \\frac{3}{\\cancel{4}} \\div \\frac{\\cancel{4}}{5}",
        "rightLatex": "\\frac{3}{4} \\div \\frac{4}{5} = \\frac{3}{4} \\cdot \\frac{5}{4} = \\frac{15}{16}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\frac{2}{3} + \\frac{3}{5}",
      "lines": [
        {
          "latex": "\\frac{2}{3} + \\frac{3}{5}"
        },
        {
          "latex": "\\frac{2}{\\cancel{3}} + \\frac{\\cancel{3}}{5}"
        },
        {
          "latex": "\\frac{2}{5}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Canceling like this works only when multiplying.",
          "correct": true
        },
        {
          "label": "The second fraction, 3/5, should be flipped first.",
          "correct": false
        },
        {
          "label": "The 2 and the 5 should be canceled, not the 3s.",
          "correct": false
        }
      ],
      "counterexample": "Adding two fractions that are each larger than 1/2 must give more than 1 (19/15), never 2/5.",
      "fixedLatex": "\\frac{10}{15} + \\frac{9}{15} = \\frac{19}{15}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U2.S4": {
    "id": "U2.S4",
    "unit": "U2",
    "title": "Complex Fractions",
    "estimatedMinutes": 12,
    "prereqs": [
      "U1.S5",
      "U2.S2",
      "U2.S3"
    ],
    "whyItMatters": "A stacked fraction like $\\dfrac{-3/4}{9/10}$ looks intimidating on paper, yet it appears constantly in unit-rate word problems (like miles per $\\frac{3}{4}$ hour), recipe scaling, and slope calculations in Unit 8. Once you see the big middle bar as an ordinary $\\div$ symbol, every complex fraction turns into a familiar Unit 2 division problem.",
    "intuition": "Remember from GEMS (Unit 1) that a long fraction bar does two jobs at once: it groups everything on top, groups everything on bottom, and divides top by bottom. So $\\dfrac{-3/4}{9/10}$ is literally just $(-\\frac{3}{4}) \\div (\\frac{9}{10})$. Flip the bottom fraction and pre-cancel: $-\\frac{3}{4} \\cdot \\frac{10}{9} = -\\frac{5}{6}$. What if the top or bottom has addition or subtraction inside it, like $\\dfrac{1/2 + 1/3}{5/6}$? Combine the top into ONE single fraction first ($\\frac{5}{6}$), combine the bottom into ONE single fraction, and THEN rewrite the main bar as multiplication by the reciprocal.",
    "keyRule": {
      "label": "Main Bar = Divide by the Bottom (Reciprocal)",
      "latex": "\\frac{\\;a/b\\;}{c/d} = \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}",
      "summary": "Combine any sums or differences above or below the main fraction bar first, then rewrite the main bar as multiplying the top by the reciprocal of the bottom."
    },
    "steps": [
      {
        "title": "Locate the main (longest) fraction bar",
        "body": "Treat the main bar as invisible parentheses separating the entire numerator from the entire denominator."
      },
      {
        "title": "Simplify the top to one fraction and the bottom to one fraction",
        "body": "If you see addition or subtraction like $\\frac{1}{2} + \\frac{1}{3}$ on top, combine it using LCD first ($\\frac{5}{6}$) before flipping anything."
      },
      {
        "title": "Rewrite the main bar as × reciprocal of the bottom",
        "body": "Keep the top fraction unchanged, turn the main bar into $\\cdot$, and flip the bottom fraction upside down."
      },
      {
        "title": "Pre-cancel diagonally and multiply straight across",
        "body": "Shrink any shared top-bottom factors before multiplying, and leave your final answer as a reduced improper fraction."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Simple vs. Combined Complex Fractions",
      "left": {
        "title": "Single Fractions Top & Bottom",
        "latex": "\\dfrac{-3/4}{9/10}",
        "summary": "The top and bottom are already single fractions, so multiply by the reciprocal right away. The answer is $-\\frac{5}{6}$."
      },
      "right": {
        "title": "Addition in the Top First",
        "latex": "\\dfrac{1/2 + 1/3}{5/6}",
        "summary": "Add the fractions in the numerator first to get $\\frac{5}{6}$. Then divide by $\\frac{5}{6}$ to get 1."
      },
      "steps": [
        {
          "leftLatex": "\\dfrac{-3/4}{9/10}",
          "rightLatex": "\\dfrac{1/2 + 1/3}{5/6}",
          "note": "Check if top and bottom are already single fractions."
        },
        {
          "leftLatex": "-\\frac{3}{4} \\div \\frac{9}{10} = -\\frac{3}{4} \\cdot \\frac{10}{9}",
          "rightLatex": "\\dfrac{3/6 + 2/6}{5/6} = \\dfrac{5/6}{5/6}",
          "note": "Left: flip bottom right away; Right: combine 1/2 + 1/3 = 5/6 first."
        },
        {
          "leftLatex": "-\\frac{1}{2} \\cdot \\frac{5}{3} = -\\frac{5}{6}",
          "rightLatex": "\\frac{5}{6} \\cdot \\frac{6}{5} = 1",
          "note": "Pre-cancel and finish cleanly."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Stacked Rate Fraction)",
        "prompt": "Simplify the complex fraction:",
        "promptLatex": "\\dfrac{-3/4}{9/10}",
        "steps": [
          {
            "latex": "-\\frac{3}{4} \\div \\frac{9}{10} = -\\frac{3}{4} \\cdot \\frac{10}{9}",
            "annotation": "Rewrite the main bar as multiplication by the reciprocal of 9/10."
          },
          {
            "latex": "-\\frac{1}{2} \\cdot \\frac{5}{3} = -\\frac{5}{6}",
            "annotation": "Pre-cancel 3 and 9 (÷3) and 10 and 4 (÷2), then multiply straight across."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Combined Numerator Before Flipping",
        "prompt": "Simplify completely:",
        "promptLatex": "\\dfrac{1/2 + 1/3}{5/6}",
        "steps": [
          {
            "latex": "\\dfrac{3/6 + 2/6}{5/6} = \\dfrac{5/6}{5/6}",
            "annotation": "Use LCD = 6 on the top: 3/6 + 2/6 = 5/6."
          },
          {
            "latex": "\\frac{5}{6} \\cdot \\frac{6}{5} = 1",
            "annotation": "Multiply by the reciprocal (or notice any nonzero number divided by itself is 1)."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Flipping the TOP fraction instead of the BOTTOM fraction",
        "text": "The bottom fraction is the divisor—only the bottom flips to its reciprocal. $\\frac{2}{3} \\approx 0.67$ is SMALLER than $\\frac{5}{6} \\approx 0.83$, so their quotient must be $< 1$ ($\\frac{4}{5} = 0.80$), not $> 1$.",
        "wrongLatex": "\\dfrac{2/3}{5/6} = \\frac{3}{2} \\cdot \\frac{5}{6} = \\frac{5}{4}",
        "rightLatex": "\\dfrac{2/3}{5/6} = \\frac{2}{3} \\cdot \\frac{6}{5} = \\frac{4}{5}"
      },
      {
        "title": "Flipping pieces individually across a + sign",
        "text": "The reciprocal of a sum is NOT the sum of reciprocals—always combine the sum into one single fraction first. In the denominator, $\\frac{1}{3} + \\frac{1}{6} = \\frac{1}{2}$, so $\\frac{1/2}{1/2} = 1$, definitely not $4.5$.",
        "wrongLatex": "\\dfrac{1/2}{1/3 + 1/6} = \\frac{1}{2} \\cdot (3 + 6) = \\frac{9}{2}",
        "rightLatex": "\\dfrac{1/2}{1/3 + 1/6} = \\dfrac{1/2}{3/6} = \\dfrac{1/2}{1/2} = 1"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Simplify: } \\dfrac{3/4}{9/8}",
      "lines": [
        {
          "latex": "\\dfrac{3/4}{9/8} = \\frac{3}{4} \\div \\frac{9}{8}"
        },
        {
          "latex": "= \\frac{4}{3} \\cdot \\frac{9}{8}"
        },
        {
          "latex": "= \\frac{36}{24}"
        },
        {
          "latex": "= \\frac{3}{2}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The top fraction was flipped. Only the bottom fraction, the divisor, gets flipped.",
          "correct": true
        },
        {
          "label": "$\\frac{36}{24}$ was reduced incorrectly. It should reduce to $\\frac{2}{3}$, not $\\frac{3}{2}$.",
          "correct": false
        },
        {
          "label": "The main fraction bar means multiply, so neither fraction should be flipped.",
          "correct": false
        }
      ],
      "counterexample": "$\\frac{3}{4}$ is smaller than $\\frac{9}{8}$, so the quotient must be less than $1$. But $\\frac{3}{2}$ is greater than $1$.",
      "fixedLatex": "\\frac{3}{4} \\div \\frac{9}{8} = \\frac{3}{4} \\cdot \\frac{8}{9} = \\frac{24}{36} = \\frac{2}{3}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U2.S5": {
    "id": "U2.S5",
    "unit": "U2",
    "title": "Signed Decimals & FDP Benchmarks",
    "estimatedMinutes": 11,
    "prereqs": [
      "U1.S2",
      "U1.S3",
      "U2.S1"
    ],
    "whyItMatters": "FDP is short for fractions, decimals and percents. They are three ways to write the same number: $\\frac{3}{4}$, 0.75 and 75%. Being able to switch between them helps in two ways.\n\nIn Unit 6 you will find percents by multiplying by numbers such as 0.75 and 1.25, called **percent multipliers**. In your head, $\\frac{3}{4}$ and $\\frac{5}{4}$ are often easier to use. You can also use a fraction you know to check whether a decimal answer makes sense, even when it is negative.",
    "intuition": "Start with one quarter, which is 25 cents out of a dollar:$$\\frac{1}{4} = 0.25 = 25\\%$$\n\nThree quarters is three times as much: $\\frac{3}{4} = 0.75 = 75\\%$. Two quarters is one half: $\\frac{1}{2} = 0.5 = 50\\%$.\n\nHalf of a quarter is an eighth. Half of 0.25 is 0.125, so:$$\\frac{1}{8} = 0.125 = 12.5\\%$$\n\nCount up by eighths. Each step adds 0.125, and $\\frac{2}{8}$, $\\frac{4}{8}$ and $\\frac{6}{8}$ are the quarters and half you already know. The new ones are:$$\\frac{3}{8} = 0.375$$$$\\frac{5}{8} = 0.625$$$$\\frac{7}{8} = 0.875$$\n\nFifths go up by 0.20:$$\\frac{1}{5} = 0.20,\\ \\frac{2}{5} = 0.40,\\ \\frac{3}{5} = 0.60,\\ \\frac{4}{5} = 0.80$$\n\nThirds never end. Divide 1 by 3 and you get 0.333…, with the 3 repeating forever. A bar over a digit means that it repeats:$$\\frac{1}{3} = 0.\\overline{3}\\text{ and }\\frac{2}{3} = 0.\\overline{6}$$\n\nThese well-known values are called **benchmarks**. You can compare other numbers with them.\n\nYou will also calculate with **signed decimals**, which are decimals that can be positive or negative. To add or subtract, line up the decimal points:$$1.50 - 3.75 = -2.25$$\n\nTo multiply, count the decimal places in both numbers. In $(-0.5)(0.3)$, there is one place in each, so the answer has two:$$(-0.5)(0.3) = -0.15$$",
    "keyRule": {
      "label": "Core FDP Benchmark Families",
      "latex": "\\frac{1}{8}=0.125,\\quad \\frac{1}{5}=0.2,\\quad \\frac{1}{4}=0.25,\\quad \\frac{1}{3}=0.\\overline{3},\\quad \\frac{3}{8}=0.375,\\quad \\frac{5}{8}=0.625,\\quad \\frac{7}{8}=0.875",
      "summary": "Learn the halves, quarters, fifths, thirds and eighths by heart. When a decimal is awkward to work with in your head, change it to its fraction."
    },
    "steps": [
      {
        "title": "Build the eighths from 0.125",
        "body": "Half of $\\frac{1}{4}$ is $\\frac{1}{8}$, and half of 0.25 is 0.125. Then add $\\frac{2}{8}$, which is 0.25, each time: $\\frac{3}{8} = 0.375$, $\\frac{5}{8} = 0.625$ and $\\frac{7}{8} = 0.875$."
      },
      {
        "title": "Line up the decimal points to add or subtract",
        "body": "Add zeros at the end so both numbers have the same number of decimal places. Write $4.2 - 6.75$ as $4.20 - 6.75$. Then use the Unit 1 sign rules: $-(6.75 - 4.20) = -2.55$."
      },
      {
        "title": "Count the decimal places to multiply",
        "body": "For $(-0.4)(0.15)$, first multiply without the decimal points: $4 \\cdot 15 = 60$. The two numbers have $1 + 2 = 3$ decimal places in total, so the answer needs 3: 0.060. One negative makes it negative: $-0.060 = -0.06$."
      },
      {
        "title": "Move both decimal points to divide",
        "body": "The number you divide by is the **divisor**. Multiply top and bottom by 10 or 100 until the divisor is a whole number. The value does not change: $-\\frac{3.6}{0.4} = -\\frac{36}{4} = -9$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "FDP Benchmark Quick-Lookup Grid",
      "left": {
        "title": "Quarters & Eighths (Halving Pattern)",
        "latex": "\\frac{1}{4} = 0.25 = 25\\%, \\quad \\frac{1}{8} = 0.125 = 12.5\\%",
        "summary": "Eighths are half of quarters. $\\frac{7}{8}$ is 0.125 less than 1."
      },
      "right": {
        "title": "Fifths & Thirds",
        "latex": "\\frac{1}{5} = 0.20 = 20\\%, \\quad \\frac{2}{5} = 0.40 = 40\\%",
        "summary": "Fifths go up by 0.20. The decimals for thirds repeat forever."
      },
      "steps": [
        {
          "leftLatex": "\\frac{1}{4} = 0.25 = 25\\%, \\quad \\frac{1}{8} = 0.125 = 12.5\\%",
          "rightLatex": "\\frac{1}{5} = 0.20 = 20\\%, \\quad \\frac{2}{5} = 0.40 = 40\\%",
          "note": "Eighths are half of quarters; fifths count by 0.20."
        },
        {
          "leftLatex": "\\frac{3}{8} = 0.375 = 37.5\\%, \\quad \\frac{5}{8} = 0.625 = 62.5\\%",
          "rightLatex": "\\frac{3}{5} = 0.60 = 60\\%, \\quad \\frac{4}{5} = 0.80 = 80\\%",
          "note": "Notice 3/8 is 0.125 above 1/4, and 5/8 is 0.125 above 1/2."
        },
        {
          "leftLatex": "\\frac{3}{4} = 0.75 = 75\\%, \\quad \\frac{7}{8} = 0.875 = 87.5\\%",
          "rightLatex": "\\frac{1}{3} = 0.\\overline{3} \\approx 33.3\\%, \\quad \\frac{2}{3} = 0.\\overline{6} \\approx 66.7\\%",
          "note": "Left: 7/8 is 0.125 less than 1. Right: the decimals for thirds repeat forever."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Signed Decimal Division)",
        "prompt": "Evaluate without a calculator:",
        "promptLatex": "\\frac{-4.8}{0.06}",
        "steps": [
          {
            "latex": "\\frac{-4.8 \\times 100}{0.06 \\times 100} = \\frac{-480}{6}",
            "annotation": "Multiply top and bottom by 100 to clear two decimal places from the divisor 0.06."
          },
          {
            "latex": "-80",
            "annotation": "Divide the integers: -480 ÷ 6 = -80."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Decimal Multiplication Place-Value Trap",
        "prompt": "Evaluate:",
        "promptLatex": "(-0.3)(-0.2)",
        "steps": [
          {
            "latex": "3 \\cdot 2 = 6",
            "annotation": "Multiply the digits without the decimal points."
          },
          {
            "latex": "(-0.3)(-0.2) = +0.06",
            "annotation": "1 + 1 = 2 decimal places puts 6 in the hundredths spot. Two negatives give a positive."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Misplacing the decimal point in products like $(0.3)(0.2)$",
        "text": "Tenths times tenths makes hundredths. Each number has 1 decimal place, so the answer has $1 + 1 = 2$. Fractions show why: $\\frac{3}{10} \\cdot \\frac{2}{10} = \\frac{6}{100} = 0.06$. The wrong answer, 0.6, is $\\frac{6}{10}$.",
        "wrongLatex": "(0.3)(0.2) = 0.6",
        "rightLatex": "(0.3)(0.2) = 0.06"
      },
      {
        "title": "Turning the digits of a fraction into a decimal",
        "text": "The digits 5 and 8 do not make $\\frac{5}{8}$ equal to 0.58. A fraction is a division, so build it from benchmarks: $\\frac{5}{8} = \\frac{4}{8} + \\frac{1}{8} = 0.5 + 0.125 = 0.625$.",
        "wrongLatex": "\\frac{5}{8} = 0.58 \\quad \\text{or} \\quad \\frac{1}{8} = 0.18",
        "rightLatex": "\\frac{5}{8} = 0.625 \\quad \\text{and} \\quad \\frac{1}{8} = 0.125"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Evaluate: } (0.4)(0.2) + 0.5",
      "lines": [
        {
          "latex": "(0.4)(0.2) + 0.5"
        },
        {
          "latex": "0.8 + 0.5"
        },
        {
          "latex": "1.3"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Tenths times tenths makes hundredths, so $(0.4)(0.2)$ is $0.08$.",
          "correct": true
        },
        {
          "label": "$0.2 + 0.5$ should be added first, before multiplying by $0.4$.",
          "correct": false
        },
        {
          "label": "$0.8 + 0.5$ is $0.13$, because each number has one decimal place.",
          "correct": false
        }
      ],
      "counterexample": "As fractions, $\\frac{4}{10} \\cdot \\frac{2}{10} = \\frac{8}{100} = 0.08$. Taking $0.2$ of $0.4$ must give less than $0.4$, so it cannot be $0.8$.",
      "fixedLatex": "(0.4)(0.2) + 0.5 = 0.08 + 0.5 = 0.58"
    },
    "widgets": [],
    "visual": PICTURES["U2.S5"]!,
    "hasWordScaffold": false,
    "refresherId": null
  }
};
