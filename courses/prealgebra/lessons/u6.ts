/** Prealgebra U6 canonical v2 lessons (U6.S1, U6.S2, U6.S3, U6.S4, U6.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

export const U6_LESSONS: Record<string, Lesson> = {
  "U6.S1": {
    "id": "U6.S1",
    "unit": "U6",
    "title": "Ratios, Unit Rates & Proportional Tables",
    "estimatedMinutes": 11,
    "prereqs": [
      "U2.S1",
      "U2.S4"
    ],
    "whyItMatters": "A unit rate is the price or speed for one single unit, such as dollars per pound or miles per hour. It lets you compare deals. In this lesson you will also test whether a table is **proportional** by checking $\\frac{y}{x}$ on every row. In Unit 8 you will see why a starting fee, $+b$, breaks proportionality.",
    "intuition": "A table shows the total cost $y$ for $x$ concert tickets: $2$ tickets cost 30 dollars, $4$ cost 60 dollars, and $6$ cost 90 dollars. Divide $\\frac{y}{x}$ on every row: $\\frac{30}{2} = 15$, $\\frac{60}{4} = 15$ and $\\frac{90}{6} = 15$.\n\nThe ratio is $k = 15$ on every row, and $0$ tickets would cost 0 dollars. So this table is **proportional**: $y = 15x$.\n\nNow add a flat 10-dollar service fee: $y = 15x + 10$. Now $2$ tickets cost 40 dollars ($\\frac{40}{2} = 20$) and $4$ tickets cost 70 dollars ($\\frac{70}{4} = 17.5$).\n\nThe price still goes up by 30 dollars for every $2$ tickets, but the ratios $\\frac{y}{x}$ do not match. So this table is **not proportional**.",
    "keyRule": {
      "label": "Constant of Proportionality Test",
      "latex": "\\frac{y}{x} = k \\text{ (same constant for every row)} \\iff y = kx \\text{ (Proportional)}",
      "summary": "Divide y by x on every row. If y/x changes even slightly, often because of a starting fee +b, the relationship is not proportional."
    },
    "steps": [
      {
        "title": "Write the unit rate as 'per 1' by dividing",
        "body": "Put the quantity you want per single unit on top and divide by the bottom: $\\$18$ for $4$ pounds $\\implies \\frac{18}{4} = \\$4.50$ per pound."
      },
      {
        "title": "Test y ÷ x across every row of a table",
        "body": "Do not stop after one row, and do not rely on a steady pattern in $y$. Compute $\\frac{y}{x}$ on row 1, row 2 and row 3."
      },
      {
        "title": "Check for a hidden starting offset (+b)",
        "body": "If $(0, 0)$ would not fit the table, for example because of a flat fee at $x = 0$, the ratios $\\frac{y}{x}$ change from row to row. The table is not proportional."
      },
      {
        "title": "Write y = kx when proportional",
        "body": "Once every row gives the same $k = \\frac{y}{x}$, write the equation $y = kx$. Use it to predict any new value."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Proportional Table (y = kx) vs. Hidden Offset (+b)",
      "left": {
        "title": "Proportional: y = 6x",
        "latex": "(2, 12): \\; \\frac{12}{2} = 6",
        "summary": "$\\frac{y}{x}$ is 6 in every row, so the table is proportional with $k = 6$."
      },
      "right": {
        "title": "Not Proportional: y = 6x + 4",
        "latex": "(2, 16): \\; \\frac{16}{2} = 8",
        "summary": "$\\frac{y}{x}$ changes from 8 to 7, so the table is not proportional."
      },
      "steps": [
        {
          "leftLatex": "(2, 12): \\; \\frac{12}{2} = 6",
          "rightLatex": "(2, 16): \\; \\frac{16}{2} = 8",
          "note": "Check y/x on the first row."
        },
        {
          "leftLatex": "(4, 24): \\; \\frac{24}{4} = 6",
          "rightLatex": "(4, 28): \\; \\frac{28}{4} = 7",
          "note": "Check y/x on the second row. On the right it has already changed from 8 to 7."
        },
        {
          "leftLatex": "(6, 36): \\; \\frac{36}{6} = 6 \\;(\\text{Constant } k = 6\\;\\checkmark)",
          "rightLatex": "(6, 40): \\; \\frac{40}{6} = 6\\frac{2}{3} \\;(\\text{not proportional})",
          "note": "Both go up by 12 each step, but only the left side keeps y/x constant."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Best-Buy Unit Rate)",
        "prompt": "Brand A sells $6$ granola bars for $9. Brand B sells $8$ granola bars for $10. Which brand has the lower unit price?",
        "promptLatex": "\\text{Compare } \\frac{\\$9}{6\\text{ bars}} \\quad \\text{vs.} \\quad \\frac{\\$10}{8\\text{ bars}}",
        "steps": [
          {
            "latex": "\\text{Brand A: } \\frac{9}{6} = \\frac{3}{2} = \\$1.50 \\text{ per bar}",
            "annotation": "Divide price by count to get dollars per 1 bar."
          },
          {
            "latex": "\\text{Brand B: } \\frac{10}{8} = \\frac{5}{4} = \\$1.25 \\text{ per bar}",
            "annotation": "Brand B is $0.25 cheaper per bar, so Brand B is the better buy."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Spotting a Non-Proportional Table",
        "prompt": "A table contains the pairs $(1, 8)$, $(3, 16)$, and $(5, 24)$. Is $y$ proportional to $x$?",
        "promptLatex": "(1, 8), \\quad (3, 16), \\quad (5, 24)",
        "steps": [
          {
            "latex": "\\frac{8}{1} = 8, \\quad \\frac{16}{3} = 5\\frac{1}{3}, \\quad \\frac{24}{5} = 4\\frac{4}{5}",
            "annotation": "Divide y by x in every row."
          },
          {
            "latex": "8 \\neq 5\\frac{1}{3} \\neq 4\\frac{4}{5}",
            "annotation": "Because y/x is not constant across rows, the table is not proportional."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Calling any steady linear table 'proportional' without checking y/x",
        "text": "A steady step ($+3$) shows only that the table is linear. A proportional table must also pass through $(0, 0)$, so that $\\frac{y}{x}$ is the same on every row. Here Row 1 gives $\\frac{7}{1} = 7$, but Row 2 gives $\\frac{10}{2} = 5 \\neq 7$.",
        "wrongLatex": "(1, 7), (2, 10), (3, 13) \\text{ goes up by } +3 \\implies \\text{Proportional}",
        "rightLatex": "\\frac{7}{1} = 7 \\neq \\frac{10}{2} = 5 \\implies \\text{not proportional } (y = 3x + 4)"
      },
      {
        "title": "Dividing x by y instead of y by x for 'cost per item'",
        "text": "The word **\"per\"** acts like the fraction bar: *dollars per bar* puts dollars on top and bars on the bottom. If bars cost $\\$0.80$ each, $8$ bars would cost only $8 \\times 0.80 = \\$6.40$, not $\\$10$.",
        "wrongLatex": "\\$10 \\text{ for } 8 \\text{ bars} \\implies \\frac{8}{10} = \\$0.80 \\text{ per bar}",
        "rightLatex": "\\frac{\\$10}{8 \\text{ bars}} = \\$1.25 \\text{ per bar}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "A table contains the points $(2, 9)$, $(4, 13)$ and $(6, 17)$. Is $y$ proportional to $x$? Find the first line that contains a mistake.",
      "lines": [
        {
          "latex": "13 - 9 = 4 \\quad \\text{and} \\quad 17 - 13 = 4"
        },
        {
          "text": "So $y$ goes up by the same amount each time."
        },
        {
          "text": "So $y$ is proportional to $x$."
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "Equal steps are not enough. $\\frac{y}{x}$ must be the same in every row.",
          "correct": true
        },
        {
          "label": "The steps in $y$ are not equal, because $17 - 13$ is $3$.",
          "correct": false
        },
        {
          "label": "The $x$-values must go up by $1$ before a table can be proportional.",
          "correct": false
        }
      ],
      "counterexample": "$\\frac{9}{2} = 4.5$, but $\\frac{13}{4} = 3.25$. The ratios do not match.",
      "fixedLatex": "\\frac{9}{2} \\neq \\frac{13}{4} \\implies \\text{not proportional}"
    },
    "widgets": [],
    "visual": PICTURES["U6.S1"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U6.S2": {
    "id": "U6.S2",
    "unit": "U6",
    "title": "Algebraic Proportions",
    "estimatedMinutes": 13,
    "prereqs": [
      "U3.S3",
      "U4.S2",
      "U6.S1"
    ],
    "whyItMatters": "A proportion says two ratios are equal ($\\frac{a}{b} = \\frac{c}{d}$)—the tool behind map scaling, similar triangles, and recipe conversions. When a numerator or denominator holds a binomial like $\\frac{x + 3}{4} = \\frac{5}{2}$, wrapping that binomial in parentheses BEFORE cross-multiplying protects you from the #1 proportion error.",
    "intuition": "Why does cross-multiplying work at all? It is not magic—it is just Unit 4 fraction-clearing in disguise. Multiply both sides of $\\frac{x + 3}{4} = \\frac{5}{2}$ by $4 \\cdot 2$: the $4$ cancels on the left and the $2$ cancels on the right, leaving $2(x + 3) = 4(5)$. Notice those parentheses around $(x + 3)$. Remember from GEMS that a fraction bar groups the entire numerator together, so when $2$ multiplies across, it MUST distribute to BOTH $x$ AND $+3$ ($2x + 6 = 20 \\implies x = 7$). Dropping the parentheses to write $2x + 3 = 20$ leaves the $+3$ unmultiplied and wrecks the equation.",
    "keyRule": {
      "label": "Protected Cross-Multiplication",
      "latex": "\\frac{x + a}{b} = \\frac{c}{d} \\implies d(x + a) = b \\cdot c",
      "summary": "Wrap EVERY multi-term numerator or denominator in parentheses BEFORE cross-multiplying, then distribute and solve with Unit 4 steps."
    },
    "steps": [
      {
        "title": "Wrap every binomial numerator or denominator in parentheses first",
        "body": "Rewrite $\\frac{x + 3}{4} = \\frac{5}{2}$ as $\\frac{(x + 3)}{4} = \\frac{5}{2}$ before drawing any cross-product arrows."
      },
      {
        "title": "Cross-multiply the two diagonals",
        "body": "Set top-left $\\times$ bottom-right equal to bottom-left $\\times$ top-right: $2(x + 3) = 4(5)$."
      },
      {
        "title": "Distribute into EVERY inside term and solve",
        "body": "Distribute $2x + 6 = 20$, subtract $6$ ($2x = 14$), and divide by $2$ ($x = 7$)."
      },
      {
        "title": "Check that both original fractions reduce to the same ratio",
        "body": "Plug $x = 7$ back into the left fraction: $\\frac{7 + 3}{4} = \\frac{10}{4} = \\frac{5}{2}\\;\\checkmark$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Cross-Multiplying with Protected Parentheses",
      "left": {
        "title": "Single-Term Proportion",
        "latex": "\\frac{x}{6} = \\frac{5}{4}",
        "summary": "Cross-multiply to get $4x = 30$, so $x = \\frac{15}{2}$. Check: $\\frac{15}{2} \\div 6 = \\frac{5}{4}$ ✓."
      },
      "right": {
        "title": "Binomial Proportion (Wrap First)",
        "latex": "\\frac{(x + 3)}{4} = \\frac{5}{2}",
        "summary": "Distribute 2 to both $x$ and 3 to get $x = 7$. Check: $\\frac{7 + 3}{4} = \\frac{10}{4} = \\frac{5}{2}$ ✓."
      },
      "steps": [
        {
          "leftLatex": "\\frac{x}{6} = \\frac{5}{4}",
          "rightLatex": "\\frac{(x + 3)}{4} = \\frac{5}{2}",
          "note": "Wrap any multi-term top or bottom in parentheses BEFORE cross-multiplying."
        },
        {
          "leftLatex": "4x = 30",
          "rightLatex": "2(x + 3) = 20 \\implies 2x + 6 = 20",
          "note": "Distribute 2 into BOTH x and +3 (NOT 2x + 3 = 20)."
        },
        {
          "leftLatex": "x = \\frac{30}{4} = \\frac{15}{2}",
          "rightLatex": "2x = 14 \\implies x = 7",
          "note": "Check: (7 + 3)/4 = 10/4 = 5/2 ✓."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Binomial on Both Sides)",
        "prompt": "Solve for $x$:",
        "promptLatex": "\\frac{x + 2}{3} = \\frac{x - 1}{2}",
        "steps": [
          {
            "latex": "2(x + 2) = 3(x - 1)",
            "annotation": "Wrap both binomial numerators in parentheses as you cross-multiply."
          },
          {
            "latex": "2x + 4 = 3x - 3",
            "annotation": "Distribute 2 into (x + 2) and 3 into (x − 1)."
          },
          {
            "latex": "7 = x",
            "annotation": "Subtract 2x and add 3 to both sides. Check: (7+2)/3 = 3 and (7−1)/2 = 3 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Drop Parentheses on the Binomial",
        "prompt": "Solve for $x$:",
        "promptLatex": "\\frac{x + 3}{4} = \\frac{5}{2}",
        "steps": [
          {
            "latex": "2(x + 3) = 20 \\implies 2x + 6 = 20",
            "annotation": "Cross-multiply with parentheses and distribute 2 to both terms."
          },
          {
            "latex": "2x = 14 \\implies x = 7",
            "annotation": "Subtract 6 and divide by 2. Check: (7 + 3)/4 = 10/4 = 5/2 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Dropping parentheses when cross-multiplying a binomial",
        "text": "The fraction bar groups $x + 3$ as one single numerator—multiplying by $2$ must hit BOTH $x$ and $+3$. Wrong gives $x = 8.5 \\implies \\frac{11.5}{4} = 2.875 \\neq 2.5$; Right gives $x = 7 \\implies \\frac{10}{4} = 2.5 = \\frac{5}{2}\\;\\checkmark$.",
        "wrongLatex": "\\frac{x + 3}{4} = \\frac{5}{2} \\implies 2x + 3 = 20",
        "rightLatex": "\\frac{x + 3}{4} = \\frac{5}{2} \\implies 2(x + 3) = 20 \\implies 2x + 6 = 20"
      },
      {
        "title": "Cross-multiplying when there is a + sign instead of =",
        "text": "Cross-multiplying is a shortcut for clearing denominators across `=`—for adding fractions, use LCD instead. $\\frac{2}{3} + \\frac{1}{4} = \\frac{8}{12} + \\frac{3}{12} = \\frac{11}{12}$, which is a single number, not an equation.",
        "wrongLatex": "\\frac{2}{3} + \\frac{1}{4} \\implies 2(4) = 3(1)",
        "rightLatex": "\\text{Cross-multiplying ONLY works across an EQUALS SIGN } (=)"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\frac{x + 2}{5} = \\frac{3}{4}",
      "lines": [
        {
          "latex": "\\frac{x + 2}{5} = \\frac{3}{4}"
        },
        {
          "latex": "4x + 2 = 15"
        },
        {
          "latex": "4x = 13"
        },
        {
          "latex": "x = \\frac{13}{4}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The 4 must multiply both x and 2.",
          "correct": true
        },
        {
          "label": "5 · 3 should be 5 + 3, so the right side is 8.",
          "correct": false
        },
        {
          "label": "The 2 should be subtracted before cross-multiplying.",
          "correct": false
        }
      ],
      "counterexample": "At x = 13/4: Left = 21/20 = 1.05, NOT 3/4 = 0.75. With 4(x + 2) = 15 → 4x + 8 = 15 → x = 7/4, Left = (15/4)/5 = 3/4 ✓.",
      "fixedLatex": "4(x + 2) = 15 \\implies 4x + 8 = 15 \\implies x = \\frac{7}{4}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U6.S3": {
    "id": "U6.S3",
    "unit": "U6",
    "title": "Unit Conversions (Dimensional Analysis)",
    "estimatedMinutes": 13,
    "prereqs": [
      "U2.S3",
      "U6.S1"
    ],
    "whyItMatters": "To convert feet to inches, should you multiply by $12$ or divide by $12$? Guessing gets harder when a conversion takes two steps, such as miles per hour to feet per second. If you write each conversion fact as a fraction and cancel matching units, the units show you what to do.",
    "intuition": "Because $12\\text{ in} = 1\\text{ ft}$, the fraction $\\frac{12\\text{ in}}{1\\text{ ft}}$ equals $1$. So does the flipped fraction, $\\frac{1\\text{ ft}}{12\\text{ in}}$. Multiplying by $1$ never changes a measurement. It changes only the unit label.\n\nWhich one do you pick? Units cancel the way numbers did in Unit 2: one must be on top and the matching one on the bottom.\n\nTo convert $5\\text{ ft}$ to inches, start with $\\frac{5\\text{ ft}}{1}$. The unit `ft` is on top, so put `1 ft` on the bottom: $\\frac{5\\;\\cancel{\\text{ft}}}{1} \\cdot \\frac{12\\text{ in}}{1\\;\\cancel{\\text{ft}}} = 60\\text{ in}$.\n\nIf you put `ft` on top both times, you get $\\text{ft}^2/\\text{in}$. A strange unit like that tells you the fraction is upside down.",
    "keyRule": {
      "label": "Diagonal Unit Cancellation",
      "latex": "\\frac{5\\;\\cancel{\\text{ft}}}{1} \\times \\frac{12\\text{ in}}{1\\;\\cancel{\\text{ft}}} = 60\\text{ in}",
      "summary": "Place every conversion fraction so the unwanted unit sits diagonally opposite (top vs. bottom) to cancel out, leaving only the target unit."
    },
    "steps": [
      {
        "title": "Write the starting measurement as a fraction with unit labels",
        "body": "Write $5\\text{ ft}$ as $\\frac{5\\text{ ft}}{1}$, or a speed like $60\\text{ mi/hr}$ as $\\frac{60\\text{ mi}}{1\\text{ hr}}$."
      },
      {
        "title": "Choose conversion fractions that put unwanted units diagonally opposite",
        "body": "If `mi` is on top, multiply by $\\frac{5280\\text{ ft}}{1\\text{ mi}}$ so that `mi` is on the bottom and cancels. If `hr` is on the bottom, put `1 hr` on top ($\\frac{1\\text{ hr}}{3600\\text{ sec}}$)."
      },
      {
        "title": "Cancel matching units and pre-cancel numbers before multiplying",
        "body": "Cross out matching units and check that only the unit you want is left. Then divide out shared factors (like $60$ and $3600$) before you multiply."
      },
      {
        "title": "Check the size of your answer",
        "body": "Smaller units need more of them ($5\\text{ ft} = 60\\text{ in}$, bigger number); larger units need fewer of them ($36\\text{ in} = 3\\text{ ft}$, smaller number)."
      }
    ],
    "microLabId": "U6.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Two-Step Rate Conversion)",
        "prompt": "Convert $60\\text{ mi/hr}$ to $\\text{ft/sec}$ (using $1\\text{ mi} = 5280\\text{ ft}$ and $1\\text{ hr} = 3600\\text{ sec}$):",
        "promptLatex": "\\frac{60\\text{ mi}}{1\\text{ hr}} \\longrightarrow \\text{ft/sec}",
        "steps": [
          {
            "latex": "\\frac{60\\;\\cancel{\\text{mi}}}{1\\;\\cancel{\\text{hr}}} \\cdot \\frac{5280\\text{ ft}}{1\\;\\cancel{\\text{mi}}} \\cdot \\frac{1\\;\\cancel{\\text{hr}}}{3600\\text{ sec}}",
            "annotation": "Put mi on bottom to cancel top mi; put hr on top to cancel bottom hr."
          },
          {
            "latex": "\\frac{5280\\text{ ft}}{60\\text{ sec}} = \\frac{528\\text{ ft}}{6\\text{ sec}} = 88\\text{ ft/sec}",
            "annotation": "Pre-cancel 60 and 3600 (÷ 60 → 1 and 60), drop trailing zeros, and divide 528 ÷ 6 = 88."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Catching an Upside-Down Conversion Fraction",
        "prompt": "Convert $72\\text{ in}$ to yards ($12\\text{ in} = 1\\text{ ft}$, $3\\text{ ft} = 1\\text{ yd}$):",
        "promptLatex": "\\frac{72\\text{ in}}{1} \\longrightarrow \\text{yd}",
        "steps": [
          {
            "latex": "\\frac{72\\;\\cancel{\\text{in}}}{1} \\cdot \\frac{1\\;\\cancel{\\text{ft}}}{12\\;\\cancel{\\text{in}}} \\cdot \\frac{1\\text{ yd}}{3\\;\\cancel{\\text{ft}}}",
            "annotation": "Both 'in' and 'ft' cancel diagonally, leaving only 'yd' on top."
          },
          {
            "latex": "\\frac{72}{36}\\text{ yd} = 2\\text{ yd}",
            "annotation": "Pre-cancel 72 ÷ 12 = 6, then 6 ÷ 3 = 2 yards."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Using an upside-down conversion factor (same-level units)",
        "text": "Units on the same level do not cancel. They multiply into $\\text{ft}^2/\\text{in}$. Check the size too: $4$ feet is longer than a yardstick, so it must be $48$ inches, not $\\frac{1}{3}$ of an inch.",
        "wrongLatex": "\\frac{4\\text{ ft}}{1} \\cdot \\frac{1\\text{ ft}}{12\\text{ in}} = \\frac{1}{3}\\text{ in}",
        "rightLatex": "\\frac{4\\;\\cancel{\\text{ft}}}{1} \\cdot \\frac{12\\text{ in}}{1\\;\\cancel{\\text{ft}}} = 48\\text{ in}"
      },
      {
        "title": "Forgetting that a rate's bottom unit cancels on top",
        "text": "Because `sec` starts in the denominator, put `60 sec` in the numerator to cancel it. In a full minute ($60$ seconds) you travel $60$ times as far as in $1$ second: $30 \\times 60 = 1800\\text{ ft/min}$.",
        "wrongLatex": "\\frac{30\\text{ ft}}{1\\text{ sec}} \\cdot \\frac{1\\text{ min}}{60\\text{ sec}}",
        "rightLatex": "\\frac{30\\text{ ft}}{1\\;\\cancel{\\text{sec}}} \\cdot \\frac{60\\;\\cancel{\\text{sec}}}{1\\text{ min}} = 1800\\text{ ft/min}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Convert 84 inches to feet.}",
      "lines": [
        {
          "latex": "1\\text{ ft} = 12\\text{ in}"
        },
        {
          "latex": "\\frac{84\\text{ in}}{1} \\cdot \\frac{12\\text{ in}}{1\\text{ ft}}"
        },
        {
          "latex": "= 1008\\text{ ft}"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The conversion factor is upside down. Inches must be on the bottom to cancel.",
          "correct": true
        },
        {
          "label": "The conversion fact is backwards. It should say that $1$ inch equals $12$ feet.",
          "correct": false
        },
        {
          "label": "The two numbers should be added, because this is a change of units.",
          "correct": false
        }
      ],
      "counterexample": "A foot is longer than an inch, so the number of feet must be smaller than $84$. It cannot be $1008$.",
      "fixedLatex": "\\frac{84\\;\\cancel{\\text{in}}}{1} \\cdot \\frac{1\\text{ ft}}{12\\;\\cancel{\\text{in}}} = 7\\text{ ft}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U6.S4": {
    "id": "U6.S4",
    "unit": "U6",
    "title": "Mental-Math Percent Equation",
    "estimatedMinutes": 11,
    "prereqs": [
      "U2.S5",
      "U4.S1"
    ],
    "whyItMatters": "Many everyday percent questions fit one equation: $\\text{Part} = \\text{Rate} \\times \\text{Whole}$. You can use it for a 15% tip, for the percent you scored on a 25-question quiz, or for a total when you know that $30\\%$ of it is $18$. You will also learn to find 10% and 25% in your head.",
    "intuition": "Translate the words of the question. The word **\"of\"** means multiply ($\\times$) and **\"is\"** means equals (`=`), which gives $\\text{Part} = \\text{Rate} \\times \\text{Whole}$.\n\nTo find $15\\%$ of $80$ in your head, start with $10\\%$. Move the decimal point one place left to get $8$. Take **half** of that for $5\\%$, which is $4$. Add them: $8 + 4 = 12$.\n\nSometimes the **Whole** is unknown, as in \"$18$ is $30\\%$ of what number?\" Write $18 = 0.30w$, or $\\frac{3}{10}w = 18$. Multiply both sides by $\\frac{10}{3}$ to get $w = 60$.",
    "keyRule": {
      "label": "The Percent Equation & 10% Building Block",
      "latex": "\\text{Part} = \\text{Rate} \\times \\text{Whole} \\qquad | \\qquad 10\\% \\text{ of } n = \\frac{n}{10},\\quad 5\\% = \\frac{1}{2}(10\\%)",
      "summary": "Identify which of the three slots (Part, Rate, or Whole) is missing, plug into Part = Rate × Whole, and use 10%/5%/25% mental splits or FDP fractions."
    },
    "steps": [
      {
        "title": "Match the three slots: Part, Rate (%), and Whole",
        "body": "\"Of\" comes right before the **Whole**. \"%\" marks the **Rate**. The remaining amount is the **Part**."
      },
      {
        "title": "Use mental 10% + 5% (or FDP fractions) when finding the Part",
        "body": "For $15\\%$ of $60$: $10\\% = 6$, $5\\% = 3 \\implies 6 + 3 = 9$. For $75\\%$ of $48$: $\\frac{3}{4}(48) = 3 \\cdot 12 = 36$."
      },
      {
        "title": "Divide Part ÷ Whole when finding the Rate (%)",
        "body": "For \"What percent of $40$ is $14$?\": $\\frac{14}{40} = \\frac{7}{20} = \\frac{35}{100} = 35\\%$."
      },
      {
        "title": "Solve with a fraction when finding the Whole",
        "body": "For \"$24$ is $60\\%$ of what number?\": $\\frac{3}{5}w = 24 \\implies w = 24 \\cdot \\frac{5}{3} = 8 \\cdot 5 = 40$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Mental 10% + 5% Split vs. Finding the Missing Whole",
      "left": {
        "title": "Find the Part: 15% of 80",
        "latex": "10\\% \\text{ of } 80 = 8",
        "summary": "10% is 8 and 5% is 4, so 15% is 12."
      },
      "right": {
        "title": "Find the Whole: 18 is 30% of ?",
        "latex": "18 = 0.30w = \\frac{3}{10}w",
        "summary": "The whole is 60. Check: 30% of 60 is 18 ✓."
      },
      "steps": [
        {
          "leftLatex": "10\\% \\text{ of } 80 = 8",
          "rightLatex": "18 = 0.30w = \\frac{3}{10}w",
          "note": "Left: slide decimal left once for 10%. Right: translate 'is' → = and 'of' → ×."
        },
        {
          "leftLatex": "5\\% \\text{ of } 80 = \\frac{1}{2}(8) = 4",
          "rightLatex": "w = 18 \\cdot \\frac{10}{3}",
          "note": "Left: halve 10% to get 5%. Right: multiply by the reciprocal 10/3."
        },
        {
          "leftLatex": "15\\% \\text{ of } 80 = 8 + 4 = 12",
          "rightLatex": "w = 6 \\cdot 10 = 60",
          "note": "Check Right: 30% of 60 = 3 × 6 = 18 ✓."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (All 3 Unknown Types)",
        "prompt": "Solve without a calculator: $24$ is $60\\%$ of what number?",
        "promptLatex": "24 = 60\\% \\cdot w",
        "steps": [
          {
            "latex": "24 = \\frac{3}{5}w",
            "annotation": "Convert 60% into its Unit 2 benchmark fraction, 3/5."
          },
          {
            "latex": "w = 24 \\cdot \\frac{5}{3} = 8 \\cdot 5 = 40",
            "annotation": "Pre-cancel 24 ÷ 3 = 8, then multiply 8 × 5 = 40. Check: 60% of 40 = 24 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Percents Greater Than 100%",
        "prompt": "Find $120\\%$ of $45$ mentally:",
        "promptLatex": "120\\% \\text{ of } 45",
        "steps": [
          {
            "latex": "100\\%(45) = 45, \\qquad 20\\%(45) = 9",
            "annotation": "Split 120% into 100% + 20%. 10% of 45 is 4.5, so 20% is 9."
          },
          {
            "latex": "45 + 9 = 54",
            "annotation": "Add the two parts (or use 6/5 · 45 = 6 · 9 = 54)."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Multiplying instead of dividing when the Whole is unknown",
        "text": "$18$ is only $30\\%$ of the total, so the Whole must be larger than $18$. It cannot be $5.4$. Check $w = 60$: $30\\%$ of $60 = 18\\;\\checkmark$, but $30\\%$ of $5.4 = 1.62 \\neq 18$.",
        "wrongLatex": "\\text{\"18 is 30\\% of what?\"} \\implies 0.30 \\times 18 = 5.4",
        "rightLatex": "18 = 0.30w \\implies w = 18 \\div \\frac{3}{10} = 60"
      },
      {
        "title": "Forgetting to convert a percent to a decimal/fraction (off by 100×)",
        "text": "\"Percent\" means *per 100*: $15\\% = \\frac{15}{100} = 0.15$. Always divide by $100$ before multiplying. $15\\%$ of $80$ is less than a quarter of $80$, which is $20$. So $12$ makes sense, and $1200$ is $100$ times too big.",
        "wrongLatex": "15\\% \\text{ of } 80 = 15 \\times 80 = 1200",
        "rightLatex": "15\\% \\text{ of } 80 = 0.15 \\times 80 = 12"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{24 is 40\\% of what number?}",
      "lines": [
        {
          "latex": "40\\% = 0.40"
        },
        {
          "latex": "0.40 \\times 24 = 9.6"
        },
        {
          "latex": "\\text{The number is } 9.6"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "$24$ is the part, not the whole. Write $24 = 0.40w$, then divide.",
          "correct": true
        },
        {
          "label": "$40\\%$ was converted incorrectly. It should be $4.0$, not $0.40$.",
          "correct": false
        },
        {
          "label": "$0.40 \\times 24$ was worked out incorrectly. It is $96$, not $9.6$.",
          "correct": false
        }
      ],
      "counterexample": "$40\\%$ of $9.6$ is $3.84$, not $24$. But $40\\%$ of $60$ is $24\\;\\checkmark$.",
      "fixedLatex": "24 = 0.40w \\implies w = 24 \\div 0.40 = 60"
    },
    "widgets": [],
    "visual": PICTURES["U6.S4"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U6.S5": {
    "id": "U6.S5",
    "unit": "U6",
    "title": "Percent Change & Reverse-Percent Problems",
    "estimatedMinutes": 14,
    "prereqs": [
      "U6.S4",
      "U4.S1"
    ],
    "whyItMatters": "Sales discounts, tax markups, and pay raises all change a starting value by a percentage. Almost everyone gets tripped up when a problem works backward—giving you the sale price and asking for the original price—because adding the discount percent back to the sale price always gives the wrong answer. Using a single percent multiplier makes both forward and reverse problems effortless.",
    "intuition": "When a jacket is $25\\%$ off, you don't have to find $25\\%$ and subtract in two steps—you are simply paying the remaining $75\\%$ of the original price ($0.75p$). That multiplier ($0.75$) works in both directions. Suppose the sale price is 60 dollars: that means $0.75p = 60$. Notice why adding $25\\%$ of 60 dollars fails: $25\\%$ of the smaller sale price (15 dollars) is LESS than $25\\%$ of the larger original price (20 dollars). Instead, divide by the multiplier ($60 \\div 0.75 = 80$ dollars)—or split 60 dollars into three $25\\%$ chunks of 20 dollars and add the missing fourth chunk.",
    "keyRule": {
      "label": "The Percent Multiplier Equation",
      "latex": "\\text{New Value} = (1 \\pm r) \\cdot \\text{Original}",
      "summary": "Use (1 + r) for an increase (tax/markup) and (1 − r) for a decrease (discount). To find the Original, DIVIDE by the multiplier."
    },
    "steps": [
      {
        "title": "Identify whether you know the Original or the New price",
        "body": "Read carefully: words like 'originally' or 'before the discount' mark the Original ($p$). Words like 'sale price' or 'after tax' mark the New value."
      },
      {
        "title": "Build the single multiplier from 100%",
        "body": "For a $20\\%$ discount, $100\\% - 20\\% = 80\\% = 0.80$ (or $\\frac{4}{5}$). For a $25\\%$ markup, $100\\% + 25\\% = 125\\% = 1.25$ (or $\\frac{5}{4}$)."
      },
      {
        "title": "Plug into New = Multiplier × Original",
        "body": "If you know Original, multiply. If you know New (reverse percent), divide New by the multiplier—converting the multiplier to a clean fraction makes mental math easy."
      },
      {
        "title": "Run a 5-second forward sanity check",
        "body": "Take your answer for Original, apply the percent change forward, and confirm you land back on the exact New price given in the story."
      }
    ],
    "microLabId": "U6.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Reverse Discount)",
        "prompt": "After a 20% discount, a backpack costs $64. What was the original price?",
        "promptLatex": "0.80p = 64",
        "steps": [
          {
            "latex": "\\frac{4}{5}p = 64",
            "annotation": "A 20% discount leaves 80% of the original price, and 80% = 4/5."
          },
          {
            "latex": "p = 64 \\cdot \\frac{5}{4} = 16 \\cdot 5 = 80",
            "annotation": "Multiply by the reciprocal 5/4 (shrink 64 ÷ 4 = 16 first). Original price was $80."
          },
          {
            "latex": "\\text{Check: } 20\\% \\text{ of } 80 = 16; \\quad 80 - 16 = 64\\;\\checkmark",
            "annotation": "Always verify forward: 20% off $80 lands cleanly on $64."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Reverse Markup",
        "prompt": "A store marks up a bike by 25% and sells it for $150. What did the store originally pay?",
        "promptLatex": "\\text{Find } p \\text{ when } 1.25p = 150",
        "steps": [
          {
            "latex": "p = 150 \\cdot \\frac{4}{5} = 30 \\cdot 4 = 120",
            "annotation": "Shrink 150 ÷ 5 = 30, then 30 × 4 = $120."
          },
          {
            "latex": "\\text{Check: } 120 + 25\\%(120) = 120 + 30 = 150\\;\\checkmark",
            "annotation": "Forward check confirms $120 marked up by 25% equals $150."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Adding the discount percentage back to the sale price",
        "text": "The $25\\%$ discount was taken off the larger original price, not off the $\\$60$ sale price. Check $\\$75$ with $25\\%$ off: $75 - 18.75 = \\$56.25 \\neq \\$60$ (mismatch).",
        "wrongLatex": "\\$60 + 25\\%(\\$60) = \\$60 + \\$15 = \\$75",
        "rightLatex": "0.75p = 60 \\implies p = 60 \\div \\frac{3}{4} = \\$80"
      },
      {
        "title": "Adding consecutive percentages instead of multiplying",
        "text": "The $10\\%$ tax applies to the discounted $80\\%$ price, not the original $100\\%$ price. On a $\\$100$ item: $20\\%$ off $\\to \\$80$; plus $10\\%$ tax ($\\$8$) $\\to \\$88$, not $\\$90$.",
        "wrongLatex": "20\\% \\text{ off, then } 10\\% \\text{ tax} \\neq 10\\% \\text{ off overall}",
        "rightLatex": "1.10(0.80p) = 0.88p \\text{ (12\\% off overall)}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Sale price is } \\$60 \\text{ after } 25\\% \\text{ off. Find original price } p.",
      "lines": [
        {
          "text": "Let $p$ be the original price in dollars."
        },
        {
          "latex": "\\text{Discount} = 0.25(60) = 15"
        },
        {
          "latex": "p = 60 + 15"
        },
        {
          "latex": "p = 75"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The $25\\%$ comes off the original price, not $60$.",
          "correct": true
        },
        {
          "label": "$25\\%$ should be written as $2.5$, so the discount is $150$ dollars.",
          "correct": false
        },
        {
          "label": "The $15$ should be subtracted from $60$, not added to it.",
          "correct": false
        }
      ],
      "counterexample": "25% off $75 gives $56.25, NOT $60. 25% off $80 gives $60.",
      "fixedLatex": "0.75p = 60 \\implies p = 60 \\div \\frac{3}{4} = \\$80"
    },
    "widgets": [],
    "visual": PICTURES["U6.S5"]!,
    "hasWordScaffold": true,
    "refresherId": null
  }
};
