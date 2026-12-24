/** Prealgebra U8 canonical v2 lessons (U8.S1, U8.S2, U8.S3, U8.S4, U8.S5, U8.S6). */
import type { Lesson } from "@vdm/contracts";

export const U8_LESSONS: Record<string, Lesson> = {
  "U8.S1": {
    "id": "U8.S1",
    "unit": "U8",
    "title": "Plotting Points, Quadrants & Testing Solutions",
    "estimatedMinutes": 11,
    "prereqs": [
      "U1.S1",
      "U3.S1"
    ],
    "whyItMatters": "Every graph in Algebra I is simply a visual picture of all $(x, y)$ pairs that make an equation true. Getting $(x, y)$ order automatic—moving horizontally FIRST, then vertically—and knowing how to test whether a point actually lies on a line prevents swapped-coordinate errors across all of Unit 8.",
    "intuition": "Remember the elevator rule for an ordered pair $(x, y)$: walk across the lobby first ($x$ left or right), THEN ride the elevator ($y$ up or down). So $(-3, 4)$ walks $3$ steps LEFT, then rides $4$ floors UP into Quadrant II. What if one coordinate is $0$, like $(0, -5)$ or $(4, 0)$? That point sits ON an axis, NOT inside any quadrant! And what does it mean to ask whether $(-2, 5)$ is a solution to $2x + y = 1$? Plug $x = -2$ and $y = 5$ into the equation in parentheses: $2(-2) + (5) = -4 + 5 = 1\\;\\checkmark$. Because both sides match, $(-2, 5)$ IS a point on the line!",
    "keyRule": {
      "label": "Ordered Pair Movement & Solution Test",
      "latex": "(x, y) = (\\text{left/right},\\; \\text{up/down}) \\qquad | \\qquad (x, y) \\text{ is a solution} \\iff \\text{LHS} = \\text{RHS}",
      "summary": "Move horizontally by x first, then vertically by y. Points with a 0 coordinate lie ON an axis, not inside a quadrant. Test solutions by substituting (x, y) in parentheses."
    },
    "steps": [
      {
        "title": "Always start at the origin (0, 0) and move x FIRST",
        "body": "Positive $x$ moves right; negative $x$ moves left. Do NOT move up or down until your horizontal move is finished."
      },
      {
        "title": "Move vertically by y SECOND",
        "body": "Positive $y$ moves up; negative $y$ moves down. Quadrants count counterclockwise: I $(+,+)$, II $(-,+)$, III $(-,-)$, IV $(+,-)$."
      },
      {
        "title": "Check for zeros before naming a quadrant",
        "body": "If $y = 0$ (like $(4, 0)$), the point lies on the $x$-axis. If $x = 0$ (like $(0, -5)$), the point lies on the $y$-axis."
      },
      {
        "title": "Test whether (x, y) is a solution using parentheses",
        "body": "Substitute $x$ and $y$ into the equation in parentheses and evaluate both sides. Equal $\\implies$ Yes (on the line); not equal $\\implies$ No."
      }
    ],
    "microLabId": "U8.M0",
    "contrastCard": {
      "type": "contrast-card",
      "title": "(x, y) Order, Axis Points & Testing Solutions",
      "left": {
        "title": "Point Location: (−4, 0) vs. (0, −4)",
        "latex": "(-4, 0): \\; \\text{left } 4,\\text{ up } 0 \\implies x\\text{-axis}",
        "summary": "$(-4, 0)$ is on the $x$-axis and $(0, -4)$ is on the $y$-axis. Neither point is inside a quadrant."
      },
      "right": {
        "title": "Testing (−2, 5) in 2x + y = 1",
        "latex": "2(\\;) + (\\;) = 1",
        "summary": "$2(-2) + 5 = 1$ is true, so $(-2, 5)$ is on the graph of $2x + y = 1$."
      },
      "steps": [
        {
          "leftLatex": "(-4, 0): \\; \\text{left } 4,\\text{ up } 0 \\implies x\\text{-axis}",
          "rightLatex": "2(\\;) + (\\;) = 1",
          "note": "Left: x = −4 moves along the x-axis. Right: prepare parentheses for x and y."
        },
        {
          "leftLatex": "(0, -4): \\; \\text{across } 0,\\text{ down } 4 \\implies y\\text{-axis}",
          "rightLatex": "2(-2) + (5) = -4 + 5 = 1",
          "note": "Left: y = −4 moves along the y-axis. Right: plug in x = −2 and y = 5."
        },
        {
          "leftLatex": "\\text{Neither point is inside a quadrant!}",
          "rightLatex": "1 = 1 \\;\\checkmark \\implies \\text{Yes, it's on the line!}",
          "note": "A true statement proves (−2, 5) lies on the graph of 2x + y = 1."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Testing a Negative Solution)",
        "prompt": "Is $(-3, -4)$ a solution to $y = 2x + 2$?",
        "promptLatex": "y = 2x + 2 \\quad \\text{at } (-3, -4)",
        "steps": [
          {
            "latex": "(-4) \\stackrel{?}{=} 2(-3) + 2",
            "annotation": "Substitute x = −3 and y = −4 carefully in parentheses (don't swap x and y!)."
          },
          {
            "latex": "-4 \\stackrel{?}{=} -6 + 2 \\implies -4 = -4\\;\\checkmark",
            "annotation": "Both sides equal −4, so YES, (−3, −4) is a solution on the line."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Where Does (0, −6) Lie?",
        "prompt": "Identify the location of $(0, -6)$ on the coordinate plane:",
        "promptLatex": "(0, -6)",
        "steps": [
          {
            "latex": "(0, -6) \\in \\text{negative } y\\text{-axis}",
            "annotation": "Any point (0, b) with b ≠ 0 lies directly on the y-axis."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Swapping x and y when plotting or testing a point",
        "text": "The first number is ALWAYS horizontal ($x$) and the second number is ALWAYS vertical ($y$)—alphabetical order! In $y = 2x + 9$: $(-2, 5)$ gives $5 = 2(-2) + 9 = 5\\;\\checkmark$, while swapped $(5, -2)$ gives $-2 \\neq 19$!",
        "wrongLatex": "\\text{Plot } (-2, 5) \\text{ as } 2 \\text{ down, } 5 \\text{ right}",
        "rightLatex": "\\text{Plot } (-2, 5) \\text{ as } 2 \\text{ LEFT, } 5 \\text{ UP (Quadrant II)}"
      },
      {
        "title": "Calling an axis point like (4, 0) a quadrant point",
        "text": "Axes are the borderlines BETWEEN quadrants—points with a $0$ coordinate sit on the border, not inside a quadrant. Quadrant I requires BOTH $x > 0$ and $y > 0$, whereas $(4, 0)$ has $y = 0$.",
        "wrongLatex": "(4, 0) \\text{ is in Quadrant I}",
        "rightLatex": "(4, 0) \\text{ lies on the } x\\text{-axis (not in any quadrant)}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Plot the point } (-3, 4)",
      "lines": [
        {
          "text": "Start at the origin, $(0, 0)$."
        },
        {
          "text": "The first number is $-3$, so move $3$ down."
        },
        {
          "text": "The second number is $4$, so move $4$ right."
        },
        {
          "text": "The point is in Quadrant IV."
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The first number is $x$, which goes left or right. $-3$ means $3$ left.",
          "correct": true
        },
        {
          "label": "The moves should start at $(-3, 0)$, because $-3$ is the first number.",
          "correct": false
        },
        {
          "label": "The first number is $y$, and $-3$ means $3$ up, not $3$ down.",
          "correct": false
        }
      ],
      "counterexample": "Moving $3$ down and $4$ right lands on $(4, -3)$, a different point. $(-3, 4)$ is $3$ left and $4$ up, in Quadrant II.",
      "fixedLatex": "(-3, 4)\\text{: } 3 \\text{ LEFT, } 4 \\text{ UP (Quadrant II)}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U8.S2": {
    "id": "U8.S2",
    "unit": "U8",
    "title": "Slope from Two Points & Graphs",
    "estimatedMinutes": 14,
    "prereqs": [
      "U1.S2",
      "U1.S3",
      "U2.S1"
    ],
    "whyItMatters": "Slope ($m$) measures both how steep a line is and which way it tilts—uphill ($+$), downhill ($-$), completely flat ($0$), or a sheer vertical wall (Undefined). Mastering Rise over Run ($\\frac{\\Delta y}{\\Delta x}$) with negative coordinates unlocks every linear graph and real-world rate model in Algebra I.",
    "intuition": "Think of walking a staircase from left to right: steepness is Rise (vertical change $y_2 - y_1$) divided by Run (horizontal change $x_2 - x_1$)—NEVER Run over Rise! Wrap negative coordinates in parentheses so you never drop a double negative: between $(-2, -1)$ and $(2, 5)$, $m = \\frac{5 - (-1)}{2 - (-2)} = \\frac{6}{4} = \\frac{3}{2}$. And remember Unit 1's zero-division rule (**OK** vs. **NO**) for flat vs. vertical lines! A flat horizontal line has $\\text{Rise} = 0$, so $m = \\frac{0}{5} = 0$ (**Zero slope**). A vertical wall has $\\text{Run} = 0$, so $m = \\frac{5}{0}$ (**Undefined slope**—you cannot divide by zero!).",
    "keyRule": {
      "label": "Slope Formula (Rise Over Run) & Zero vs. Undefined",
      "latex": "m = \\frac{\\text{Rise}}{\\text{Run}} = \\frac{y_2 - y_1}{x_2 - x_1} \\qquad | \\qquad \\frac{0}{k} = 0 \\;(\\text{flat}) \\quad|\\quad \\frac{k}{0} = \\text{Undefined (vertical)}",
      "summary": "Always put y-change on TOP and x-change on BOTTOM, subtract in the EXACT same order on top and bottom, wrap negatives in parentheses, and reduce."
    },
    "steps": [
      {
        "title": "Label (x₁, y₁) and (x₂, y₂) and put y's on TOP",
        "body": "Write $m = \\frac{(\\;)-(\\;)}{(\\;)-(\\;)}$ with empty parentheses first so you never flip $\\frac{\\Delta x}{\\Delta y}$ or drop a minus sign."
      },
      {
        "title": "Subtract in the EXACT same order on top and bottom",
        "body": "If you start with Point 2 on top ($y_2 - y_1$), you MUST start with Point 2 on the bottom ($x_2 - x_1$). Mixing order flips the sign of your slope!"
      },
      {
        "title": "Simplify double negatives and reduce the fraction",
        "body": "Turn $5 - (-1)$ into $5 + 1 = 6$, normalize the sign (one negative out front, two negatives cancel), and leave reduced improper fractions like $-\\frac{3}{2}$."
      },
      {
        "title": "Check special zero cases cleanly",
        "body": "Same $y$-values ($y_1 = y_2$) $\\implies$ top is $0 \\implies m = 0$ (horizontal). Same $x$-values ($x_1 = x_2$) $\\implies$ bottom is $0 \\implies m = \\text{Undefined}$ (vertical)."
      }
    ],
    "microLabId": "U8.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Negative Coordinates & Double Negatives)",
        "prompt": "Find the slope of the line passing through $(-2, -1)$ and $(2, 5)$:",
        "promptLatex": "(-2, -1) \\quad \\text{and} \\quad (2, 5)",
        "steps": [
          {
            "latex": "m = \\frac{5 - (-1)}{2 - (-2)}",
            "annotation": "Put y-values on TOP and x-values on BOTTOM, wrapping negative numbers in parentheses."
          },
          {
            "latex": "m = \\frac{5 + 1}{2 + 2} = \\frac{6}{4} = \\frac{3}{2}",
            "annotation": "Rewrite double negatives as addition, then reduce 6/4 to 3/2 (up 3, right 2)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Catching Run-Over-Rise Inversion",
        "prompt": "Find the slope through $(1, 4)$ and $(4, -2)$:",
        "promptLatex": "(1, 4) \\quad \\text{and} \\quad (4, -2)",
        "steps": [
          {
            "latex": "m = \\frac{-2 - 4}{4 - 1} = \\frac{-6}{3} = -2",
            "annotation": "Rise = −6 (drops 6), Run = +3 (right 3) → downhill slope m = −2."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Zero Slope vs. Undefined Slope",
        "prompt": "Find the slope through $(4, -2)$ and $(4, 5)$:",
        "promptLatex": "(4, -2) \\quad \\text{and} \\quad (4, 5)",
        "steps": [
          {
            "latex": "m = \\frac{5 - (-2)}{4 - 4} = \\frac{7}{0} = \\text{Undefined}",
            "annotation": "Zero in the denominator always means a vertical line with Undefined slope."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Inverting the slope formula (Run over Rise instead of Rise over Run)",
        "text": "Even though $x$ comes first in $(x, y)$, Rise ($y$) ALWAYS goes on top because slope measures vertical change per 1 horizontal step. From $(1, 4)$ to $(4, -2)$, the line drops $6$ units over only $3$ horizontal steps—that is a steep drop of $-2$ per step, not a gentle $-\\frac{1}{2}$!",
        "wrongLatex": "m = \\frac{x_2 - x_1}{y_2 - y_1} = \\frac{4 - 1}{-2 - 4} = -\\frac{1}{2}",
        "rightLatex": "m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{-2 - 4}{4 - 1} = -2"
      },
      {
        "title": "Subtracting in opposite directions on top vs. bottom",
        "text": "Top used Point 2 minus Point 1 ($5 - (-1)$), while bottom flipped to Point 1 minus Point 2 ($-2 - 2$), reversing the sign! Plot $(-2, -1)$ and $(2, 5)$: going left to right, the line clearly climbs UPHILL, so slope MUST be positive ($+\\frac{3}{2}$)!",
        "wrongLatex": "m = \\frac{5 - (-1)}{-2 - 2} = \\frac{6}{-4} = -\\frac{3}{2}",
        "rightLatex": "m = \\frac{5 - (-1)}{2 - (-2)} = \\frac{6}{4} = +\\frac{3}{2}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Find the slope through } (-1, 3) \\text{ and } (2, -3)",
      "lines": [
        {
          "latex": "m = \\frac{x_2 - x_1}{y_2 - y_1}"
        },
        {
          "latex": "m = \\frac{2 - (-1)}{-3 - 3} = \\frac{3}{-6}"
        },
        {
          "latex": "m = -\\frac{1}{2}"
        }
      ],
      "errorLineIndex": 0,
      "reasons": [
        {
          "label": "Inverted the formula as Run over Rise (Δx/Δy) instead of Rise over Run (Δy/Δx)",
          "correct": true
        },
        {
          "label": "Simplified 2 − (−1) incorrectly",
          "correct": false
        },
        {
          "label": "Reduced 3/(−6) incorrectly",
          "correct": false
        }
      ],
      "counterexample": "Going from (-1, 3) to (2, -3), y drops by -6 while x runs +3: Rise/Run = -6/3 = -2, not -1/2!",
      "fixedLatex": "m = \\frac{-3 - 3}{2 - (-1)} = \\frac{-6}{3} = -2"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U8.S3": {
    "id": "U8.S3",
    "unit": "U8",
    "title": "x- and y-Intercepts & Tables of Values",
    "estimatedMinutes": 11,
    "prereqs": [
      "U4.S1",
      "U8.S1"
    ],
    "whyItMatters": "When a linear equation is written in Standard Form ($Ax + By = C$, like $3x - 4y = 12$), you do NOT even have to rearrange it to graph the line—the two spots where the line crosses the axes (its $x$-intercept and $y$-intercept) pop out in five seconds using the \"cover-up\" trick.",
    "intuition": "Think about what is true at EVERY point sitting on the $x$-axis: its height is $0$, meaning $y = 0$! And at EVERY point sitting on the $y$-axis, its horizontal shift is $0$, meaning $x = 0$! Look how fast that makes $3x - 4y = 12$: to find the $x$-intercept, cover up the $y$-term (set $y = 0$) $\\implies 3x = 12 \\implies x = 4$, giving the point $(4, 0)$. To find the $y$-intercept, cover up the $x$-term (set $x = 0$) $\\implies -4y = 12 \\implies y = -3$, giving $(0, -3)$—watch that minus sign glued to $4y$! Plot $(4, 0)$ and $(0, -3)$ and connect them with a straight ruler.",
    "keyRule": {
      "label": "Cover-Up Intercept Rule",
      "latex": "x\\text{-intercept: set } y = 0 \\to (a, 0) \\qquad | \\qquad y\\text{-intercept: set } x = 0 \\to (0, b)",
      "summary": "Set the OTHER variable to 0! Keep the sign glued to each coefficient, and write intercepts as full ordered pairs (a, 0) and (0, b)."
    },
    "steps": [
      {
        "title": "For the x-intercept, set y = 0 (cover up By)",
        "body": "Solve $Ax = C$ for $x$, and write the answer as $(x, 0)$—the zero ALWAYS goes in the $y$-slot."
      },
      {
        "title": "For the y-intercept, set x = 0 (cover up Ax)",
        "body": "Keep the $+$ or $-$ sign glued to $By$! Solve $By = C$ for $y$, and write the answer as $(0, y)$—the zero ALWAYS goes in the $x$-slot."
      },
      {
        "title": "Check with a third point (table of values)",
        "body": "Pick one more friendly $x$-value (like $x = 2$), solve for $y$, and verify all three points line up on one straight line."
      },
      {
        "title": "Connect the intercepts across the whole grid",
        "body": "Draw the line all the way across the coordinate grid with arrows on both ends."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Cover-Up Method for 3x − 4y = 12",
      "left": {
        "title": "Find x-Intercept (Set y = 0)",
        "latex": "3x - 4(0) = 12",
        "summary": "Set $y = 0$. The $x$-intercept is $(4, 0)$."
      },
      "right": {
        "title": "Find y-Intercept (Set x = 0)",
        "latex": "3(0) - 4y = 12",
        "summary": "Set $x = 0$. The $y$-intercept is $(0, -3)$."
      },
      "steps": [
        {
          "leftLatex": "3x - 4(0) = 12",
          "rightLatex": "3(0) - 4y = 12",
          "note": "To find one intercept, plug 0 into the OTHER variable."
        },
        {
          "leftLatex": "3x = 12 \\implies x = 4",
          "rightLatex": "-4y = 12 \\implies y = -3",
          "note": "Keep the minus sign glued to −4y!"
        },
        {
          "leftLatex": "\\text{Point: } (4, 0)",
          "rightLatex": "\\text{Point: } (0, -3)",
          "note": "Notice where the 0 sits: x-intercept has y = 0; y-intercept has x = 0."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Standard Form Cover-Up)",
        "prompt": "Find both the $x$-intercept and $y$-intercept of $2x - 5y = 20$:",
        "promptLatex": "2x - 5y = 20",
        "steps": [
          {
            "latex": "y = 0 \\implies 2x = 20 \\implies x = 10 \\implies (10, 0)",
            "annotation": "Cover up −5y to find the x-intercept (10, 0)."
          },
          {
            "latex": "x = 0 \\implies -5y = 20 \\implies y = -4 \\implies (0, -4)",
            "annotation": "Cover up 2x while keeping the minus sign glued to −5y → y-intercept (0, −4)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Swap the Coordinates of an Intercept!",
        "prompt": "Find the $y$-intercept of $4x - 3y = 12$ as an ordered pair:",
        "promptLatex": "4x - 3y = 12",
        "steps": [
          {
            "latex": "4(0) - 3y = 12 \\implies -3y = 12 \\implies y = -4 \\implies (0, -4)",
            "annotation": "Check: 4(0) − 3(−4) = +12 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Dropping the minus sign on −By when finding the y-intercept",
        "text": "Covering up $3x$ leaves $-4y = 12$, NOT $+4y = 12$! Plug $(0, 3)$ back into $3x - 4y$: $0 - 12 = -12 \\neq 12$, while $(0, -3)$ gives $0 - (-12) = 12\\;\\checkmark$.",
        "wrongLatex": "3x - 4y = 12 \\xrightarrow{x=0} 4y = 12 \\implies (0, 3)",
        "rightLatex": "3x - 4y = 12 \\xrightarrow{x=0} -4y = 12 \\implies (0, -3)"
      },
      {
        "title": "Combining both intercepts into ONE fake point (a, b)",
        "text": "The $x$-intercept and $y$-intercept are TWO DIFFERENT points—one on each axis! Plug $(4, -3)$ into $3x - 4y = 12$: $3(4) - 4(-3) = 12 + 12 = 24 \\neq 12$!",
        "wrongLatex": "x\\text{-int } = 4,\\; y\\text{-int } = -3 \\implies \\text{point } (4, -3)",
        "rightLatex": "\\text{Two separate points: } (4, 0) \\text{ and } (0, -3)"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Find the } y\\text{-intercept of } 2x - 5y = 20",
      "lines": [
        {
          "latex": "\\text{Let } x = 0\\text{: } \\; 2(0) - 5y = 20"
        },
        {
          "latex": "5y = 20"
        },
        {
          "latex": "y = 4"
        },
        {
          "latex": "(0, 4)"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The minus sign was dropped. The equation should be $-5y = 20$.",
          "correct": true
        },
        {
          "label": "$y$ should be set to $0$ to find the $y$-intercept, not $x$.",
          "correct": false
        },
        {
          "label": "The $5$ should be subtracted from $20$, giving $y = 15$.",
          "correct": false
        }
      ],
      "counterexample": "Test $(0, 4)$: $2(0) - 5(4) = -20$, not $20$. Test $(0, -4)$: $2(0) - 5(-4) = 20\\;\\checkmark$.",
      "fixedLatex": "-5y = 20 \\implies y = -4 \\implies (0, -4)"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U8.S4": {
    "id": "U8.S4",
    "unit": "U8",
    "title": "Graphing y = mx + b, Special Lines & Rearranging Ax + By = C",
    "estimatedMinutes": 14,
    "prereqs": [
      "U4.S5",
      "U8.S2"
    ],
    "whyItMatters": "The equation $y = mx + b$ tells you two things about a line: where it crosses the $y$-axis, and how steep it is. That is enough to draw it. You will use this form throughout Algebra 1.\n\nSome lines are given as $Ax + By = C$ instead. That is a **literal equation**, an equation with more than one letter. You learned to rearrange these in Lesson 4.5, so you can change them to $y = mx + b$ and graph them the same way.",
    "intuition": "Graph $y = -\\frac{2}{3}x + 4$. Start with the 4. When $x = 0$, $y = 4$, so plot the point:$$(0,\\ 4)$$\n\nThis point is the **y-intercept**, where the line crosses the $y$-axis.\n\nNow use $-\\frac{2}{3}$, the number multiplied by $x$. It is the **slope**: rise over run. Rise is the change up or down, and run is the change to the right:$$-\\frac{2}{3} = \\frac{-2 \\text{ (rise)}}{3 \\text{ (run)}}$$\n\nFrom $(0,\\ 4)$, go down 2 and right 3. You land on $(3,\\ 2)$. Do it again and you land on $(6,\\ 0)$. Draw the line through the points.\n\nThe general form is $y = mx + b$, called **slope-intercept form**. The slope is $m$ and the $y$-intercept is $(0,\\ b)$. One way to remember it: $b$ is where you begin, and $m$ is how you move.\n\nAn equation such as $2x + 3y = 12$ is in **standard form**, $Ax + By = C$. Get $y$ alone first. Subtract $2x$ from both sides, then divide every term by 3:$$3y = -2x + 12$$$$y = -\\frac{2}{3}x + 4$$\n\nIt is the same line as before.\n\nTwo kinds of line have only one letter in the equation. In $y = 3$, every point has height 3: $(-2,\\ 3)$, $(0,\\ 3)$, $(5,\\ 3)$. The line is **horizontal**, and its slope is 0.\n\nIn $x = -2$, every point has $x$ equal to $-2$: $(-2,\\ 0)$, $(-2,\\ 1)$, $(-2,\\ 5)$. The line is **vertical**. Its run is 0, and you cannot divide by 0, so its slope is **undefined**.",
    "keyRule": {
      "label": "Slope-Intercept Form & Horizontal/Vertical Lines",
      "latex": "y = mx + b \\;(\\text{start } (0, b),\\text{ step } \\tfrac{\\text{Rise}}{\\text{Run}}) \\qquad | \\qquad y = c \\;(\\text{horiz, } m=0) \\quad|\\quad x = c \\;(\\text{vert, undef})",
      "summary": "If the equation is in standard form, get $y$ alone first. Plot $(0,\\ b)$ on the $y$-axis. Move by rise over run, and put any negative sign on the rise only. Draw the line through both points. In the formula, $c$ is any number: $y = c$ is horizontal with slope 0, and $x = c$ is vertical with undefined slope."
    },
    "steps": [
      {
        "title": "Change $Ax + By = C$ to $y = mx + b$, if needed",
        "body": "Subtract $Ax$ from both sides. Then divide every term by $B$, as in Lesson 4.5. If $B$ is negative, every sign on the right side changes when you divide."
      },
      {
        "title": "Begin at $b$",
        "body": "Plot $(0,\\ b)$ on the $y$-axis. Keep the sign in front of $b$. For $y = 2x - 5$, begin at $(0,\\ -5)$."
      },
      {
        "title": "Move by $m$, rise over run",
        "body": "Write a whole-number slope over 1: $-3 = \\frac{-3}{1}$, so go down 3 and right 1. For a negative fraction such as $-\\frac{2}{3}$, put the negative sign on the top only: down 2, right 3. If you make both negative, the slope becomes positive."
      },
      {
        "title": "Know the two special lines",
        "body": "$y = 4$ is a horizontal line that crosses the $y$-axis at 4, with slope 0. $x = -3$ is a vertical line that crosses the $x$-axis at $-3$, with undefined slope."
      }
    ],
    "microLabId": "U8.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Rearranging Ax + By = C)",
        "prompt": "Rewrite $2x + 3y = 12$ in slope-intercept form and identify $m$ and $b$:",
        "promptLatex": "2x + 3y = 12",
        "steps": [
          {
            "latex": "3y = -2x + 12",
            "annotation": "Subtract 2x from both sides so the x-term sits first on the right."
          },
          {
            "latex": "y = -\\frac{2}{3}x + 4",
            "annotation": "Divide every term by 3: slope m = −2/3, y-intercept b = 4 → plot (0, 4), then down 2, right 3 to (3, 2)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Stepping with a Negative Slope",
        "prompt": "Starting from $(0, 4)$ on $y = -\\frac{2}{3}x + 4$, where does one slope step land?",
        "promptLatex": "y = -\\frac{2}{3}x + 4",
        "steps": [
          {
            "latex": "(0, 4) \\xrightarrow{\\text{down } 2,\\; \\text{right } 3} (3, 2)",
            "annotation": "Check (3, 2): y = −(2/3)(3) + 4 = −2 + 4 = 2 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Horizontal y = c vs. Vertical x = c",
        "prompt": "Describe the graph and slope of $x = -3$:",
        "promptLatex": "x = -3",
        "steps": [
          {
            "latex": "\\begin{gathered}x = -3 \\\\ \\implies \\text{vertical line through } (-3, 0), \\\\ m = \\text{Undefined}\\end{gathered}",
            "annotation": "x = c crosses the x-axis vertically; y = c crosses the y-axis horizontally."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Making both rise and run negative",
        "text": "For a slope of $-\\frac{2}{3}$, going down 2 and left 3 uses $\\frac{-2}{-3}$, which is positive $\\frac{2}{3}$. The line would go uphill. A line with a negative slope goes downhill from left to right. From $(0,\\ 4)$ to $(3,\\ 2)$, $y$ goes down as $x$ goes up.",
        "wrongLatex": "m = -\\frac{2}{3} \\implies \\text{down } 2,\\text{ left } 3",
        "rightLatex": "\\begin{gathered}m = -\\frac{2}{3} = \\frac{-2}{+3} \\\\ \\implies \\text{down } 2,\\text{ right } 3\\end{gathered}"
      },
      {
        "title": "Mixing up horizontal $(y = c)$ and vertical $(x = c)$ lines",
        "text": "Test points with $y = 4$: $(-2,\\ 4)$, $(0,\\ 4)$ and $(3,\\ 4)$. They all have the same height, so the line is horizontal. The slope between $(0,\\ 4)$ and $(3,\\ 4)$ agrees: $\\frac{4 - 4}{3 - 0} = \\frac{0}{3} = 0$.",
        "wrongLatex": "\\begin{gathered}y = 4 \\text{ is vertical because} \\\\ \\text{the } y\\text{-axis is vertical}\\end{gathered}",
        "rightLatex": "\\begin{gathered}y = 4 \\text{ is horizontal} \\\\ \\text{(every point has height } y = 4\\text{)}\\end{gathered}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Find two points on } y = -\\frac{3}{4}x + 2",
      "lines": [
        {
          "latex": "b = 2\\text{, so start at } (0, 2)"
        },
        {
          "latex": "m = -\\frac{3}{4}\\text{, so go down } 3 \\text{, left } 4"
        },
        {
          "latex": "\\text{The next point is } (-4, -1)"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Down and left are both negative, which makes the slope positive. Go right $4$.",
          "correct": true
        },
        {
          "label": "The slope was read upside down. The moves should be down $4$ and left $3$.",
          "correct": false
        },
        {
          "label": "The line should start at $(2, 0)$, because $b$ tells where to start on the $x$-axis.",
          "correct": false
        }
      ],
      "counterexample": "Test $x = -4$: $y = -\\frac{3}{4}(-4) + 2 = 5$, not $-1$. Test $x = 4$: $y = -3 + 2 = -1$, so $(4, -1)$ is on the line $\\checkmark$.",
      "fixedLatex": "m = \\frac{-3}{+4} \\implies \\text{down } 3 \\text{, right } 4 \\implies (4, -1)"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U8.S5": {
    "id": "U8.S5",
    "unit": "U8",
    "title": "Writing y = mx + b from Graphs & Tables (Including Δx ≠ 1)",
    "estimatedMinutes": 14,
    "prereqs": [
      "U4.S1",
      "U8.S2",
      "U8.S4"
    ],
    "whyItMatters": "Writing the equation $y = mx + b$ from a table or graph is the reverse of graphing—and it hides one classic trap: tables that skip $x$-values (like $x = 0, 2, 4, 6$ or $x = -2, 1, 4$). Always dividing $\\Delta y$ by $\\Delta x$—never assuming $\\Delta x = 1$—guarantees the right slope every time.",
    "intuition": "Look at the table $(0, 3), (2, 9), (4, 15)$. Each row jumps by $+6$ in the $y$-column, so it is tempting to grab $m = 6$ and write $y = 6x + 3$. Wait—check the $x$-column! $x$ jumped by $\\Delta x = +2$, NOT $+1$! Slope is ALWAYS $\\frac{\\Delta y}{\\Delta x} = \\frac{+6}{+2} = 3$, giving $y = 3x + 3$! Check $(2, 9)$: $3(2) + 3 = 9\\;\\checkmark$, whereas $6(2) + 3 = 15 \\neq 9$. And what if $x = 0$ is missing from the table, like $(2, 7)$ and $(5, 13)$? Find $m = \\frac{13 - 7}{5 - 2} = 2$ first, then plug ONE point $(2, 7)$ into $y = 2x + b$: $7 = 2(2) + b \\implies b = 3$, giving $y = 2x + 3$!",
    "keyRule": {
      "label": "Table-to-Equation Rule (Always Divide Δy by Δx!)",
      "latex": "m = \\frac{\\Delta y}{\\Delta x} \\;(\\text{even when } \\Delta x \\neq 1\\text{)} \\qquad \\text{then plug one } (x, y) \\text{ into } y = mx + b \\text{ to find } b",
      "summary": "Compute m = Δy ÷ Δx (never assume Δx = 1). Read b directly from (0, b) if visible; otherwise substitute one table/graph point into y = mx + b and solve for b."
    },
    "steps": [
      {
        "title": "Compute BOTH Δy and Δx between two rows or lattice points",
        "body": "Always check the $x$-step! If $x$ jumps by $+2$ or $+3$, divide $\\Delta y$ by that $\\Delta x$ to get the true slope $m$."
      },
      {
        "title": "Check if (0, b) is already given",
        "body": "If the table includes $x = 0$ (like $(0, 3)$) or the graph crosses the $y$-axis cleanly at $(0, b)$, read $b$ directly."
      },
      {
        "title": "If x = 0 is missing, plug ONE point into y = mx + b",
        "body": "With $m = 2$ and point $(3, 10)$: $10 = 2(3) + b \\implies 10 = 6 + b \\implies b = 4$."
      },
      {
        "title": "Verify your final equation on a SECOND point from the table/graph",
        "body": "Plug a different row into your finished $y = mx + b$. If it matches the table's $y$-value, your equation is 100% verified!"
      }
    ],
    "microLabId": "U8.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Table with Δx = 2)",
        "prompt": "Write $y = mx + b$ for the table $(0, 3), (2, 9), (4, 15), (6, 21)$:",
        "promptLatex": "(0, 3),\\; (2, 9),\\; (4, 15),\\; (6, 21)",
        "steps": [
          {
            "latex": "m = \\frac{\\Delta y}{\\Delta x} = \\frac{9 - 3}{2 - 0} = \\frac{6}{2} = 3",
            "annotation": "Divide Δy (+6) by Δx (+2)—do NOT stop at 6!"
          },
          {
            "latex": "b = 3 \\implies y = 3x + 3",
            "annotation": "Read b = 3 directly from (0, 3). Verify on (4, 15): 3(4) + 3 = 15 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Table Skipping x = 0 with Δx = 3",
        "prompt": "Write $y = mx + b$ for the table $(-2, -3), (1, 3), (4, 9)$:",
        "promptLatex": "(-2, -3),\\; (1, 3),\\; (4, 9)",
        "steps": [
          {
            "latex": "m = \\frac{9 - 3}{4 - 1} = \\frac{6}{3} = 2",
            "annotation": "Slope is Δy / Δx = 6/3 = 2."
          },
          {
            "latex": "3 = 2(1) + b \\implies b = 1 \\implies y = 2x + 1",
            "annotation": "Plug (1, 3) into y = 2x + b to find b = 1. Check (−2, −3): 2(−2) + 1 = −3 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Reading y = mx + b Directly from Two Graph Points",
        "prompt": "A line crosses the $y$-axis at $(0, -2)$ and passes through $(4, 1)$. Write its equation:",
        "promptLatex": "(0, -2) \\quad \\text{and} \\quad (4, 1)",
        "steps": [
          {
            "latex": "m = \\frac{1 - (-2)}{4 - 0} = \\frac{3}{4}, \\quad b = -2 \\implies y = \\frac{3}{4}x - 2",
            "annotation": "Verify (4, 1): (3/4)(4) − 2 = 3 − 2 = 1 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Reading Δy as the slope when Δx ≠ 1",
        "text": "Slope is the change in $y$ for $1$ step in $x$—when $x$ jumps by $2$, you MUST divide $\\Delta y$ by $2$! Test $(2, 9)$: $6(2) + 3 = 15 \\neq 9$, while $3(2) + 3 = 9\\;\\checkmark$.",
        "wrongLatex": "(0, 3), (2, 9), (4, 15) \\implies m = 6 \\implies y = 6x + 3",
        "rightLatex": "m = \\frac{\\Delta y}{\\Delta x} = \\frac{6}{2} = 3 \\implies y = 3x + 3"
      },
      {
        "title": "Using the first row's y-value as b when x ≠ 0",
        "text": "$b$ is ONLY the $y$-value when $x = 0$—at $x = 1$, you have already taken one slope step past $b$! Test $(1, 5)$: $3(1) + 5 = 8 \\neq 5$, whereas $3(1) + 2 = 5\\;\\checkmark$.",
        "wrongLatex": "(1, 5), (2, 8), (3, 11) \\implies b = 5 \\implies y = 3x + 5",
        "rightLatex": "m = 3; \\; 5 = 3(1) + b \\implies b = 2 \\implies y = 3x + 2"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "A line passes through $(0, 1)$, $(3, 13)$ and $(6, 25)$. Write its equation. Find the first line that contains a mistake.",
      "lines": [
        {
          "latex": "\\text{At } x = 0,\\; y = 1\\text{, so } b = 1"
        },
        {
          "latex": "m = 13 - 1 = 12"
        },
        {
          "latex": "y = 12x + 1"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "$y$ goes up $12$ while $x$ goes up $3$, so the slope is $12 \\div 3$.",
          "correct": true
        },
        {
          "label": "The slope should use the first and last points, so $m = 25 - 1 = 24$.",
          "correct": false
        },
        {
          "label": "The $y$-intercept should be $13$, because $(3, 13)$ is the middle point.",
          "correct": false
        }
      ],
      "counterexample": "Test $(3, 13)$: $12(3) + 1 = 37$, not $13$. But $4(3) + 1 = 13\\;\\checkmark$.",
      "fixedLatex": "m = \\frac{\\Delta y}{\\Delta x} = \\frac{12}{3} = 4 \\implies y = 4x + 1"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U8.S6": {
    "id": "U8.S6",
    "unit": "U8",
    "title": "Interpreting Slope (m) & y-Intercept (b) in Real Contexts",
    "estimatedMinutes": 12,
    "prereqs": [
      "U4.S6",
      "U8.S4",
      "U8.S5"
    ],
    "whyItMatters": "Every real-world linear formula—like a draining water tank $V = 500 - 15t$ or a phone battery $B = 100 - 8h$—tells a complete story if you know which number is the starting value ($b$) and which is the signed rate of change ($m$). Interpreting both accurately (including the $x$-intercept when the tank hits $0$) is one of the highest-frequency skills on Algebra I readiness exams.",
    "intuition": "Look at $V = 500 - 15t$, where $V$ is gallons of water in a tank after $t$ minutes. Plug in $t = 0$ (the very start): $V = 500 - 15(0) = 500$ gallons—so $b = 500$ is always the **starting amount** at $t = 0$! Now look at the coefficient glued to $t$: $m = -15$. Notice TWO pieces of information inside $-15$: the size ($15$) means $15$ gallons per minute, and the minus sign ($-$) means the water is **draining (decreasing)** by $15$ gallons every minute! Watch out for term order too: even though $500$ was written first, $m$ is ALWAYS the number multiplied by the variable ($-15$), NEVER just whichever number sits first.",
    "keyRule": {
      "label": "Real-World Meaning of m, b, and the x-Intercept",
      "latex": "y = b + mx \\quad|\\quad b = \\text{start at } x = 0,\\quad m = \\text{signed rate per 1 } x,\\quad x\\text{-int} = \\text{when } y = 0",
      "summary": "b (the standalone constant) is the starting value at x = 0; m (the coefficient attached to x, WITH its sign!) is the rate of change per unit of x; the x-intercept tells when the quantity hits 0."
    },
    "steps": [
      {
        "title": "Match m to the variable's coefficient (don't just grab the first number!)",
        "body": "In $V = 500 - 15t$, $-15$ is attached to $t$ (so $m = -15$), and $500$ stands alone (so $b = 500$)."
      },
      {
        "title": "Translate b with units at input = 0",
        "body": "State both the number AND the units: \"At $t = 0$ minutes, the tank starts with $500$ gallons.\""
      },
      {
        "title": "Translate m with direction (+ or −) and 'per 1 unit'",
        "body": "Keep the negative sign in your sentence: \"The water **decreases** by $15$ gallons **per minute**.\""
      },
      {
        "title": "Set output = 0 to find when the quantity runs out (x-intercept)",
        "body": "To find when the tank is empty ($V = 0$), solve $0 = 500 - 15t \\implies 15t = 500 \\implies t = 33\\frac{1}{3}$ minutes."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Rate of Change (m) vs. Starting Value (b) in V = 500 − 15t",
      "left": {
        "title": "y-Intercept b = 500",
        "latex": "\\text{Standalone constant (no } t\\text{)}",
        "summary": "At $t = 0$, $V = 500$. The tank starts with 500 gallons."
      },
      "right": {
        "title": "Slope m = −15",
        "latex": "\\text{Coefficient glued to } t \\text{ (keep the } -\\text{!)}",
        "summary": "The slope is $-15$. The tank drains 15 gallons per minute."
      },
      "steps": [
        {
          "leftLatex": "\\text{Standalone constant (no } t\\text{)}",
          "rightLatex": "\\text{Coefficient glued to } t \\text{ (keep the } -\\text{!)}",
          "note": "Spot each role by whether it multiplies t—NOT by which number comes first."
        },
        {
          "leftLatex": "\\text{Plug } t = 0: \\; V = 500 \\text{ gal}",
          "rightLatex": "\\Delta V / \\Delta t = -15 \\text{ gal/min}",
          "note": "b gives the starting amount at t = 0; m gives the change per 1 minute."
        },
        {
          "leftLatex": "\\text{\"Starts with 500 gallons\"}",
          "rightLatex": "\\text{\"Drains 15 gallons per minute\"}",
          "note": "Bonus: setting V = 0 gives the x-intercept (when the tank empties)!"
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Draining Battery Model)",
        "prompt": "A laptop battery's percent charge $B$ after $h$ hours of video is modeled by $B = 96 - 12h$. Interpret $96$, $-12$, and the $h$-intercept.",
        "promptLatex": "B = 96 - 12h",
        "steps": [
          {
            "latex": "b = 96 \\implies \\text{Starts at } 96\\% \\text{ charge when } h = 0",
            "annotation": "The standalone constant 96 is the initial battery level."
          },
          {
            "latex": "m = -12 \\implies \\text{Drops } 12\\% \\text{ per hour}",
            "annotation": "Keep the minus sign: the battery decreases by 12 percentage points each hour."
          },
          {
            "latex": "0 = 96 - 12h \\implies h = 8 \\text{ hours}",
            "annotation": "The h-intercept (8, 0) means the battery runs completely out after 8 hours."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Swap m and b When Written as b + mx!",
        "prompt": "A rideshare fare is $F = 3.50 + 2.25d$, where $d$ is miles driven. What does $3.50$ represent?",
        "promptLatex": "F = 3.50 + 2.25d",
        "steps": [
          {
            "latex": "b = 3.50 \\;(\\text{base fee}), \\qquad m = 2.25 \\;(\\$2.25\\text{ per mile})",
            "annotation": "Check at d = 0: F = $3.50 (flat fee before moving 1 mile)."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Grabbing the first number as slope m in y = b − mx",
        "text": "Slope $m$ is ALWAYS the coefficient multiplied by the variable ($-15$), regardless of whether $b$ is written first! At $t = 0$, $V = 500$ (starting value $b$). At $t = 1$, $V = 485$ (dropped by $-15$, so $m = -15$).",
        "wrongLatex": "V = 500 - 15t \\implies m = 500,\\; b = -15",
        "rightLatex": "V = 500 - 15t \\implies m = -15,\\; b = 500"
      },
      {
        "title": "Dropping the negative sign when interpreting a decreasing rate",
        "text": "The minus sign on $-15$ tells you the direction of change—ignoring it reverses draining into filling! At $t = 10$ min: $V = 500 - 150 = 350$ gal—clearly going DOWN, not up.",
        "wrongLatex": "V = 500 - 15t \\implies \\text{\"fills by 15 gallons per minute\"}",
        "rightLatex": "V = 500 - 15t \\implies \\text{\"drains (decreases) by 15 gallons per minute\"}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "A candle's height in centimeters after $t$ hours is $H = 30 - 2t$. Describe what the numbers mean. Find the first line that contains a mistake.",
      "lines": [
        {
          "text": "When $t = 0$, $H = 30$. The candle starts at $30$ cm."
        },
        {
          "text": "$30$ comes first, so the slope is $30$."
        },
        {
          "text": "The candle's height changes by $30$ cm each hour."
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The slope is the number multiplying $t$, which is $-2$, wherever it is written.",
          "correct": true
        },
        {
          "label": "The slope is $+2$, because a candle's height cannot be a negative number.",
          "correct": false
        },
        {
          "label": "The starting height should be $28$ cm, because $30 - 2 = 28$.",
          "correct": false
        }
      ],
      "counterexample": "At $t = 0$, $H = 30$. At $t = 1$, $H = 28$. The height changed by $-2$ cm, not $30$ cm.",
      "fixedLatex": "H = 30 - 2t \\implies m = -2,\\; b = 30"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": true,
    "refresherId": null
  }
};
