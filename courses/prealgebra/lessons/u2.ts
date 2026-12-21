/** Prealgebra U2 canonical v2 lessons (U2.S1, U2.S2, U2.S3, U2.S4, U2.S5). */
import type { Lesson } from "@vdm/contracts";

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
    "whyItMatters": "In Algebra I, mixed numbers like $2\\frac{3}{4}$ disappear because they look too much like multiplication ($2 \\cdot \\frac{3}{4}$) and stall equation solving. From Unit 2 onward, every fraction answer belongs in **reduced improper form** with one clean sign out front—a habit that keeps your work fast, readable, and consistent with every algebra formula ahead.",
    "intuition": "A fraction is simply a division problem written vertically, so dividing both top and bottom by the same nonzero number (their GCF) scales the slice size without changing the value: $\\frac{18}{24} = \\frac{18 \\div 6}{24 \\div 6} = \\frac{3}{4}$. That same division rule explains negative signs! Because $(-3) \\div 4 = 3 \\div (-4) = -0.75$, a single negative sign can live in the numerator, in the denominator, or cleanly out front—all three mean the exact same number. Meanwhile, two negatives cancel to positive: $\\frac{-18}{-24} = +\\frac{3}{4}$. And converting a negative mixed number like $-2\\frac{3}{4}$ means holding the negative sign OUTSIDE while converting $2\\frac{3}{4} = \\frac{11}{4}$, giving $-\\frac{11}{4}$.",
    "keyRule": {
      "label": "Sign Equivalence & Reduced Improper Standard",
      "latex": "-\\frac{a}{b} = \\frac{-a}{b} = \\frac{a}{-b}, \\qquad \\frac{-a}{-b} = \\frac{a}{b}, \\qquad -w\\frac{n}{d} = -\\frac{w \\cdot d + n}{d}",
      "summary": "Normalize the sign first, divide numerator and denominator by their GCF, and convert mixed numbers to reduced improper fractions."
    },
    "steps": [
      {
        "title": "Normalize the sign first",
        "body": "Count the negative signs: two negatives ($\\frac{-a}{-b}$) cancel to positive; one negative moves cleanly to the front ($-\\frac{a}{b}$) or numerator ($\\frac{-a}{b}$)."
      },
      {
        "title": "Convert any mixed number with the sign waiting outside",
        "body": "For $-2\\frac{3}{4}$, hold the minus sign outside, compute $2 \\times 4 + 3 = 11$ over $4$, then reattach the minus sign to get $-\\frac{11}{4}$."
      },
      {
        "title": "Divide top and bottom by their GCF",
        "body": "Use your Unit 0 divisibility rules ($2, 3, 5, 9$) to shrink the fraction until the numerator and denominator share no common factor other than $1$."
      },
      {
        "title": "Leave answers as reduced improper fractions",
        "body": "If the numerator is larger than the denominator (like $-\\frac{11}{4}$), stop once it is reduced—do NOT convert it back to a mixed number."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Sign Placement & Mixed-to-Improper Check",
      "left": {
        "title": "Single Negative vs. Double Negative",
        "latex": "\\frac{-18}{24} = \\frac{18}{-24} = -\\frac{18}{24}",
        "summary": "Always divide by GCF = 6 and leave improper fractions reduced."
      },
      "right": {
        "title": "Converting a Negative Mixed Number",
        "latex": "-2\\frac{3}{4} = -\\left(2 + \\frac{3}{4}\\right)",
        "summary": "Always divide by GCF = 6 and leave improper fractions reduced."
      },
      "steps": [
        {
          "leftLatex": "\\frac{-18}{24} = \\frac{18}{-24} = -\\frac{18}{24}",
          "rightLatex": "-2\\frac{3}{4} = -\\left(2 + \\frac{3}{4}\\right)",
          "note": "Left: one negative moves freely; Right: the negative belongs to the WHOLE mixed number."
        },
        {
          "leftLatex": "\\frac{-18}{-24} = +\\frac{18}{24}",
          "rightLatex": "-\\left(\\frac{2 \\cdot 4 + 3}{4}\\right) = -\\frac{11}{4}",
          "note": "Left: two negatives cancel; Right: convert 2 3/4 first, then attach the minus sign."
        },
        {
          "leftLatex": "-\\frac{3}{4} \\quad \\text{vs.} \\quad +\\frac{3}{4}",
          "rightLatex": "-\\frac{11}{4} \\;(\\text{NOT } \\frac{-2 \\cdot 4 + 3}{4} = -\\frac{5}{4})",
          "note": "Always divide by GCF = 6 and leave improper fractions reduced."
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
            "latex": "-\\left(\\frac{3 \\cdot 5 + 2}{5}\\right) = -\\frac{17}{5}",
            "annotation": "Convert the positive part 3 2/5 = 17/5 first, then put the negative sign back out front."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Putting the negative sign on BOTH top and bottom",
        "text": "Putting a negative on both numerator and denominator creates two negatives, which divide to POSITIVE $+\\frac{3}{4}$! Check with decimals: $\\frac{-3}{-4} = +0.75$, while $-\\frac{3}{4} = -0.75$ (opposite signs!).",
        "wrongLatex": "-\\frac{3}{4} = \\frac{-3}{-4}",
        "rightLatex": "-\\frac{3}{4} = \\frac{-3}{4} = \\frac{3}{-4}"
      },
      {
        "title": "Adding instead of subtracting the fractional part on a negative mixed number",
        "text": "$-2\\frac{3}{4}$ is two AND three-quarters below zero ($-2.75$), not $-1.25$. $-\\frac{11}{4} = -2.75$ matches $-2\\frac{3}{4}$, while $-\\frac{5}{4} = -1.25$ does not.",
        "wrongLatex": "-2\\frac{3}{4} = \\frac{-2 \\cdot 4 + 3}{4} = -\\frac{5}{4}",
        "rightLatex": "-2\\frac{3}{4} = -\\frac{2 \\cdot 4 + 3}{4} = -\\frac{11}{4}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the Trap: Putting the negative sign on BOTH top and bottom",
      "prompt": "Look at the student work below and identify why Line 2 is wrong:",
      "lines": [
        {
          "text": "Common trap to watch for: Putting the negative sign on BOTH top and bottom"
        },
        {
          "latex": "-\\frac{3}{4} = \\frac{-3}{-4}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Putting a negative on both numerator and denominator creates two negatives, which divide to POSITIVE $+\\frac{3}{4}$!",
          "correct": true
        },
        {
          "label": "The mistake is actually: adding instead of subtracting the fractional part on a negative mixed number.",
          "correct": false
        },
        {
          "label": "Every step shown is mathematically valid.",
          "correct": false
        }
      ],
      "counterexample": "Check with decimals: $\\frac{-3}{-4} = +0.75$, while $-\\frac{3}{4} = -0.75$ (opposite signs!).",
      "fixedLatex": "-\\frac{3}{4} = \\frac{-3}{4} = \\frac{3}{-4}"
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
    "intuition": "Imagine adding half a pizza ($\\frac{1}{2}$) and a third of a pizza ($\\frac{1}{3}$). You already know the total is almost a whole pizza—more than $\\frac{1}{2}$! If you added tops and bottoms straight across, you would get $\\frac{2}{5}$, which is LESS than half a pizza! Why did that fail? Because halves and thirds are different-sized slices. To combine them honestly, split both into matching sixths (the Least Common Denominator, $\\text{LCM}(2,3) = 6$): $\\frac{1}{2} = \\frac{3}{6}$ and $\\frac{1}{3} = \\frac{2}{6}$. Now add ONLY the slice counts on top while keeping the slice size ($6$) untouched: $\\frac{3 + 2}{6} = \\frac{5}{6}$.",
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
        "text": "Adding denominators shrinks the slice size—your result $\\frac{3}{8}$ is LESS than $\\frac{2}{3}$ even though you added a positive fraction! Compare with $\\frac{1}{2}$: $\\frac{2}{3} > 0.5$, yet $\\frac{3}{8} = 0.375 < 0.5$—adding a positive number cannot make the total smaller!",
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
          "label": "Added the denominators straight across instead of finding LCD = 15",
          "correct": true
        },
        {
          "label": "Added 2 + 1 incorrectly",
          "correct": false
        },
        {
          "label": "Forgot to reduce 3/8",
          "correct": false
        }
      ],
      "counterexample": "2/3 alone is already 0.67, so adding 1/5 cannot drop the total down to 0.375!",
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
    "whyItMatters": "Multiplying and dividing fractions does NOT need a common denominator—and shrinking shared factors diagonally *before* multiplying saves you from huge numbers like $\\frac{252}{360}$. Mastering pre-cancellation now also guards you against the #1 illegal algebra move: trying to cancel across a $+$ or $-$ sign.",
    "intuition": "Why are you allowed to shrink diagonally in $\\frac{8}{15} \\cdot \\frac{9}{16}$ before multiplying? Because multiplication order does not matter: $\\frac{8 \\cdot 9}{15 \\cdot 16}$ is the exact same fraction as $\\frac{8}{16} \\cdot \\frac{9}{15}$. Shrinking $8$ and $16$ by $8$ (to $1$ and $2$) and shrinking $9$ and $15$ by $3$ (to $3$ and $5$) immediately drops the product to $\\frac{1 \\cdot 3}{5 \\cdot 2} = \\frac{3}{10}$—already reduced! For **division**, dividing by $\\frac{2}{3}$ asks how many $\\frac{2}{3}$s fit inside, which is identical to multiplying by its reciprocal $\\frac{3}{2}$. Always flip the SECOND fraction (the divisor) BEFORE doing any diagonal cancellation.",
    "keyRule": {
      "label": "Multiply Straight Across (Shrink First) & Flip the Divisor",
      "latex": "\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd} \\qquad \\text{and} \\qquad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}",
      "summary": "For division, rewrite as multiplication by the reciprocal of the SECOND fraction first. Then shrink any top-bottom shared factor before multiplying straight across."
    },
    "steps": [
      {
        "title": "Lock in the final sign first",
        "body": "Use Unit 1 rules: same signs $\\implies$ positive, different signs $\\implies$ negative. Rewrite any integer $k$ as $\\frac{k}{1}$."
      },
      {
        "title": "If dividing, flip ONLY the second fraction (the divisor)",
        "body": "Turn $\\frac{a}{b} \\div \\frac{c}{d}$ into $\\frac{a}{b} \\cdot \\frac{d}{c}$. Never pre-cancel while the $\\div$ symbol is still there!"
      },
      {
        "title": "Pre-cancel any top-and-bottom common factor",
        "body": "Divide any numerator and any denominator (straight up-and-down or diagonally) by their shared factor. Remember: this ONLY works across multiplication ($\\cdot$), NEVER across $+$ or $-$."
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
            "annotation": "Multiply straight across—already fully reduced!"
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
        "text": "Diagonal cancellation ONLY works across multiplication ($\\cdot$). Across addition, you must use a common denominator. Both $\\frac{2}{3} \\approx 0.67$ and $\\frac{3}{5} = 0.60$ are over half, so their sum is $1.27 > 1$, NOT $\\frac{2}{5} = 0.40$!",
        "wrongLatex": "\\frac{2}{3} + \\frac{3}{5} = \\frac{2}{\\cancel{3}} + \\frac{\\cancel{3}}{5} = \\frac{2}{5}",
        "rightLatex": "\\frac{2}{3} + \\frac{3}{5} = \\frac{10}{15} + \\frac{9}{15} = \\frac{19}{15}"
      },
      {
        "title": "Pre-canceling BEFORE flipping the divisor in division",
        "text": "Once you flip $\\frac{4}{5}$ to $\\frac{5}{4}$, both $4$s are on the BOTTOM—so they multiply to $16$ instead of canceling! $\\frac{3}{4} = 0.75$ and $\\frac{4}{5} = 0.80$; $0.75 \\div 0.80 = 0.9375 = \\frac{15}{16}$, not $\\frac{3}{5} = 0.60$.",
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
          "label": "Canceled diagonally across a + sign (pre-cancellation is only legal for multiplication)",
          "correct": true
        },
        {
          "label": "Forgot to flip 3/5 to its reciprocal",
          "correct": false
        },
        {
          "label": "Reduced 2/5 incorrectly",
          "correct": false
        }
      ],
      "counterexample": "Adding two fractions that are each larger than 1/2 must give more than 1 (19/15), never 2/5!",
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
        "summary": "Pre-cancel and finish cleanly."
      },
      "right": {
        "title": "Addition in the Top First",
        "latex": "\\dfrac{1/2 + 1/3}{5/6}",
        "summary": "Pre-cancel and finish cleanly."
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
          "note": "Left: flip bottom right away; Right: combine 1/2 + 1/3 = 5/6 first!"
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
        "text": "The bottom fraction is the divisor—only the bottom flips to its reciprocal. $\\frac{2}{3} \\approx 0.67$ is SMALLER than $\\frac{5}{6} \\approx 0.83$, so their quotient must be $< 1$ ($\\frac{4}{5} = 0.80$), not $> 1$!",
        "wrongLatex": "\\dfrac{2/3}{5/6} = \\frac{3}{2} \\cdot \\frac{5}{6} = \\frac{5}{4}",
        "rightLatex": "\\dfrac{2/3}{5/6} = \\frac{2}{3} \\cdot \\frac{6}{5} = \\frac{4}{5}"
      },
      {
        "title": "Flipping pieces individually across a + sign",
        "text": "The reciprocal of a sum is NOT the sum of reciprocals—always combine the sum into one single fraction first. In the denominator, $\\frac{1}{3} + \\frac{1}{6} = \\frac{1}{2}$, so $\\frac{1/2}{1/2} = 1$, definitely not $4.5$!",
        "wrongLatex": "\\dfrac{1/2}{1/3 + 1/6} = \\frac{1}{2} \\cdot (3 + 6) = \\frac{9}{2}",
        "rightLatex": "\\dfrac{1/2}{1/3 + 1/6} = \\dfrac{1/2}{3/6} = \\dfrac{1/2}{1/2} = 1"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the Trap: Flipping the TOP fraction instead of the BOTTOM fraction",
      "prompt": "Look at the student work below and identify why Line 2 is wrong:",
      "lines": [
        {
          "text": "Common trap to watch for: Flipping the TOP fraction instead of the BOTTOM fraction"
        },
        {
          "latex": "\\dfrac{2/3}{5/6} = \\frac{3}{2} \\cdot \\frac{5}{6} = \\frac{5}{4}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The bottom fraction is the divisor—only the bottom flips to its reciprocal.",
          "correct": true
        },
        {
          "label": "The mistake is actually: flipping pieces individually across a + sign.",
          "correct": false
        },
        {
          "label": "Every step shown is mathematically valid.",
          "correct": false
        }
      ],
      "counterexample": "$\\frac{2}{3} \\approx 0.67$ is SMALLER than $\\frac{5}{6} \\approx 0.83$, so their quotient must be $< 1$ ($\\frac{4}{5} = 0.80$), not $> 1$!",
      "fixedLatex": "\\dfrac{2/3}{5/6} = \\frac{2}{3} \\cdot \\frac{6}{5} = \\frac{4}{5}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": true,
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
    "whyItMatters": "Switching effortlessly between fractions, decimals, and percents (FDP) lets you spot shortcuts everywhere—especially in Unit 6 percent multipliers (turning $0.75$ into $\\frac{3}{4}$ or $1.25$ into $\\frac{5}{4}$ for instant mental division) and checking whether a signed decimal answer makes sense without a calculator.",
    "intuition": "You do not need long division to recognize the ten workhorse benchmarks of math. Start with quarters ($\\frac{1}{4} = 0.25 = 25\\%$, $\\frac{3}{4} = 0.75 = 75\\%$) and split them in half to get ALL the eighths: half of $0.25$ is $\\frac{1}{8} = 0.125 = 12.5\\%$, so $\\frac{3}{8} = 0.375$, $\\frac{5}{8} = 0.625$, and $\\frac{7}{8} = 0.875$. Fifths are just multiples of $0.20$ ($\\frac{1}{5} = 0.20, \\frac{2}{5} = 0.40, \\frac{3}{5} = 0.60, \\frac{4}{5} = 0.80$), and thirds repeat cleanly ($\\frac{1}{3} = 0.\\overline{3}, \\frac{2}{3} = 0.\\overline{6}$). For signed decimal operations, align decimal points for adding/subtracting and count total decimal places for multiplying.",
    "keyRule": {
      "label": "Core FDP Benchmark Families",
      "latex": "\\frac{1}{8}=0.125,\\quad \\frac{1}{5}=0.2,\\quad \\frac{1}{4}=0.25,\\quad \\frac{1}{3}=0.\\overline{3},\\quad \\frac{3}{8}=0.375,\\quad \\frac{5}{8}=0.625,\\quad \\frac{7}{8}=0.875",
      "summary": "Memorize halves, quarters, fifths, thirds, and eighths cold—and convert messy decimals to clean fractions whenever dividing mentally."
    },
    "steps": [
      {
        "title": "Build eighths by stepping by 0.125",
        "body": "Half of $\\frac{1}{4}$ ($0.25$) is $\\frac{1}{8} = 0.125$. Add $0.25$ each step to get $\\frac{3}{8} = 0.375$, $\\frac{5}{8} = 0.625$, and $\\frac{7}{8} = 0.875$."
      },
      {
        "title": "Line up decimal points for signed addition & subtraction",
        "body": "Pad trailing zeros so lengths match (write $4.2 - 6.75$ as $4.20 - 6.75$), then apply Unit 1 sign rules: $-(6.75 - 4.20) = -2.55$."
      },
      {
        "title": "Count total decimal places when multiplying",
        "body": "Ignore decimals to multiply the integers, then place the decimal point using the TOTAL number of digits after the decimal in both factors: $(-0.4)(0.15) \\to -(4 \\cdot 15) = -60 \\to -0.060 = -0.06$."
      },
      {
        "title": "Shift the decimal point equally when dividing by a decimal",
        "body": "Multiply top and bottom by $10$ or $100$ to make the divisor a whole number: $\\frac{-3.6}{0.4} = \\frac{-36}{4} = -9$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "FDP Benchmark Quick-Lookup Grid",
      "left": {
        "title": "Quarters & Eighths (Halving Pattern)",
        "latex": "\\frac{1}{4} = 0.25 = 25\\%, \\quad \\frac{1}{8} = 0.125 = 12.5\\%",
        "summary": "7/8 is just 0.125 below 1 whole."
      },
      "right": {
        "title": "Fifths & Thirds",
        "latex": "\\frac{1}{5} = 0.20 = 20\\%, \\quad \\frac{2}{5} = 0.40 = 40\\%",
        "summary": "7/8 is just 0.125 below 1 whole."
      },
      "steps": [
        {
          "leftLatex": "\\frac{1}{4} = 0.25 = 25\\%, \\quad \\frac{1}{8} = 0.125 = 12.5\\%",
          "rightLatex": "\\frac{1}{5} = 0.20 = 20\\%, \\quad \\frac{2}{5} = 0.40 = 40\\%",
          "note": "Eighths are simply half of quarters; fifths count by 0.20."
        },
        {
          "leftLatex": "\\frac{3}{8} = 0.375 = 37.5\\%, \\quad \\frac{5}{8} = 0.625 = 62.5\\%",
          "rightLatex": "\\frac{3}{5} = 0.60 = 60\\%, \\quad \\frac{4}{5} = 0.80 = 80\\%",
          "note": "Notice 3/8 is 0.125 above 1/4, and 5/8 is 0.125 above 1/2."
        },
        {
          "leftLatex": "\\frac{3}{4} = 0.75 = 75\\%, \\quad \\frac{7}{8} = 0.875 = 87.5\\%",
          "rightLatex": "\\frac{1}{3} = 0.\\overline{3} \\approx 33.3\\%, \\quad \\frac{2}{3} = 0.\\overline{6} \\approx 66.7\\%",
          "note": "7/8 is just 0.125 below 1 whole."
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
            "annotation": "Divide integers cleanly: -480 ÷ 6 = -80."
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
            "latex": "(-0.3)(-0.2) = +0.06",
            "annotation": "Two negatives give positive; 1 + 1 = 2 decimal places puts 6 in the hundredths spot."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Misplacing the decimal in products like (0.3)(0.2)",
        "text": "Multiplying tenths by tenths produces HUNDREDTHS—always add the decimal places of both factors ($1 + 1 = 2$). Rewrite as fractions: $\\frac{3}{10} \\cdot \\frac{2}{10} = \\frac{6}{100} = 0.06$ (definitely not $\\frac{6}{10} = 0.6$!).",
        "wrongLatex": "(0.3)(0.2) = 0.6",
        "rightLatex": "(0.3)(0.2) = 0.06"
      },
      {
        "title": "Rounding 1/3 or 2/3 carelessly when exact fractions are cleaner",
        "text": "Never mash numerator and denominator digits together into a decimal! Eighths step by $0.125$. $\\frac{5}{8} = \\frac{4}{8} + \\frac{1}{8} = 0.5 + 0.125 = 0.625$.",
        "wrongLatex": "\\frac{5}{8} = 0.58 \\quad \\text{or} \\quad \\frac{1}{8} = 0.18",
        "rightLatex": "\\frac{5}{8} = 0.625 \\quad \\text{and} \\quad \\frac{1}{8} = 0.125"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the Trap: Misplacing the decimal in products like (0.3)(0.2)",
      "prompt": "Look at the student work below and identify why Line 2 is wrong:",
      "lines": [
        {
          "text": "Common trap to watch for: Misplacing the decimal in products like (0.3)(0.2)"
        },
        {
          "latex": "(0.3)(0.2) = 0.6"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Multiplying tenths by tenths produces HUNDREDTHS—always add the decimal places of both factors ($1 + 1 = 2$).",
          "correct": true
        },
        {
          "label": "The mistake is actually: rounding 1/3 or 2/3 carelessly when exact fractions are cleaner.",
          "correct": false
        },
        {
          "label": "Every step shown is mathematically valid.",
          "correct": false
        }
      ],
      "counterexample": "Rewrite as fractions: $\\frac{3}{10} \\cdot \\frac{2}{10} = \\frac{6}{100} = 0.06$ (definitely not $\\frac{6}{10} = 0.6$!).",
      "fixedLatex": "(0.3)(0.2) = 0.06"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  }
};
