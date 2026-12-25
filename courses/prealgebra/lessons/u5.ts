/** Prealgebra U5 canonical v2 lessons (U5.S1, U5.S2, U5.S3, U5.S4, U5.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

export const U5_LESSONS: Record<string, Lesson> = {
  "U5.S1": {
    "id": "U5.S1",
    "unit": "U5",
    "title": "Inequality Notation, Boundaries & Variable-on-Right Reading",
    "estimatedMinutes": 11,
    "prereqs": [
      "U1.S1"
    ],
    "whyItMatters": "An equation usually gives one number. An inequality describes a whole shaded region of solutions on the number line. The most common graphing mistake happens when the variable is on the right side, as in $5 \\ge x$, and students shade in the direction the symbol points instead of reading from $x$.",
    "intuition": "Every inequality graph has two decisions: **what kind of dot** sits on the boundary, and **which side gets shaded**.\n\nIf the symbol has an equals bar ($\\le$ or $\\ge$), the boundary number is included, so draw a **closed dot (●)**. Without the bar ($<$ or $>$), the boundary is excluded, so draw an **open circle (○)**.\n\nFor shading, trust the arrow tip only when $x$ is on the left. In $5 \\ge x$, the pointed end faces $x$, so $x$ is *less than or equal to* $5$ ($x \\le 5$). Test $x = 0$: $5 \\ge 0$ is true, so shade the side containing $0$, to the left.",
    "keyRule": {
      "label": "Read from x + Open vs. Closed Dot Rule",
      "latex": "a \\ge x \\iff x \\le a \\qquad | \\qquad <, > \\;\\to\\; \\circ \\;(\\text{open}) \\quad|\\quad \\le, \\ge \\;\\to\\; \\bullet \\;(\\text{closed})",
      "summary": "If x sits on the right, flip the entire statement around so x is on the left (keeping the symbol pointing at the same term), then test x = 0 to verify your shading."
    },
    "steps": [
      {
        "title": "Put the variable x on the left first",
        "body": "If you see $-4 \\ge x$ or $7 < x$, mirror the whole inequality so $x$ sits on the left while keeping the pointy tip aimed at the exact same side: $-4 \\ge x \\iff x \\le -4$ and $7 < x \\iff x > 7$."
      },
      {
        "title": "Choose Open ○ vs. Closed ● for the boundary dot",
        "body": "Strict symbols ($<, >$) get an **open circle ○** (boundary excluded); inclusive symbols ($\\le, \\ge$) get a **closed dot ●** (boundary included)."
      },
      {
        "title": "Shade the matching ray",
        "body": "Once $x$ is on the left, $x < a$ or $x \\le a$ shades left (smaller numbers); $x > a$ or $x \\ge a$ shades right (larger numbers)."
      },
      {
        "title": "Check a test point (usually x = 0)",
        "body": "Pick a number on your shaded side, such as $0$, and put it into the original inequality. A true statement confirms that you shaded the correct side."
      }
    ],
    "microLabId": "U5.M0",
    "contrastCard": {
      "type": "contrast-card",
      "title": "Open ○ vs. Closed ● and Variable-on-Right Reading",
      "left": {
        "title": "Strict (<, >) → Open ○",
        "latex": "x > -2 \\;(\\text{Is } -2 \\text{ included? No!})",
        "summary": "The circle at $-2$ is open. Test $x = 0$: $0 > -2$ is true, so shade the side with 0."
      },
      "right": {
        "title": "Variable on Right (5 ≥ x)",
        "latex": "5 \\ge x \\;(\\text{Don't follow the tip!})",
        "summary": "Rewrite it as $x \\le 5$. The circle at 5 is closed. Test $x = 0$: $5 \\ge 0$ is true, so shade the side with 0."
      },
      "steps": [
        {
          "leftLatex": "x > -2 \\;(\\text{Is } -2 \\text{ included? No!})",
          "rightLatex": "5 \\ge x \\;(\\text{Don't follow the tip!})",
          "note": "Left: no equals bar means open circle ○ at −2. Right: x is on the right side."
        },
        {
          "leftLatex": "\\text{Open } \\circ \\text{ at } -2,\\text{ shade right}",
          "rightLatex": "5 \\ge x \\iff x \\le 5",
          "note": "Mirror the whole statement so x sits on the left while the tip still points at x."
        },
        {
          "leftLatex": "\\text{Test } x = 0: \\; 0 > -2 \\;\\checkmark",
          "rightLatex": "\\text{Closed } \\bullet \\text{ at } 5,\\text{ shade left (Test } 0: 5 \\ge 0\\;\\checkmark\\text{)}",
          "note": "Testing x = 0 catches backward shading."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Variable on the Right)",
        "prompt": "Rewrite with $x$ on the left and describe its number-line graph:",
        "promptLatex": "-4 \\ge x",
        "steps": [
          {
            "latex": "x \\le -4",
            "annotation": "Mirror the statement so x is on the left—notice the pointy end still points at x."
          },
          {
            "latex": "\\text{Closed dot } \\bullet \\text{ at } -4, \\text{ shaded left}",
            "annotation": "Because ≤ includes −4, draw a closed dot at −4 and shade toward −5, −6, ..."
          },
          {
            "latex": "\\text{Test } x = -10: \\; -4 \\ge -10 \\;\\checkmark",
            "annotation": "Checking −10 in the original confirms the left side is the true solution region."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Trust the Arrow Tip",
        "prompt": "Which direction does $3 < x$ shade on a number line?",
        "promptLatex": "3 < x",
        "steps": [
          {
            "latex": "3 < x \\iff x > 3",
            "annotation": "Rewrite with x on the left. The open side of the sign still faces x."
          },
          {
            "latex": "\\text{Open circle at } 3, \\text{ shaded right}",
            "annotation": "Numbers greater than 3 are to the right. The circle is open ○ because 3 itself is not included."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Shading in the direction the symbol points when x is on the right",
        "text": "The \"follow the tip\" shortcut works only when $x$ is on the left side. Test $x = 10$, to the right of $5$: $5 \\ge 10$ is false. Test $x = 0$, to the left: $5 \\ge 0$ is true.",
        "wrongLatex": "5 \\ge x \\implies \\text{shade right from } 5",
        "rightLatex": "5 \\ge x \\iff x \\le 5 \\implies \\text{shade left from } 5"
      },
      {
        "title": "Using a closed dot for strict < or >",
        "text": "$4$ is not less than $4$, so it must be excluded with an open circle. Put $x = 4$ into $x < 4$: $4 < 4$ is false, so $4$ is not in the solution set.",
        "wrongLatex": "x < 4 \\implies \\text{closed dot } \\bullet \\text{ at } 4",
        "rightLatex": "x < 4 \\implies \\text{open circle } \\circ \\text{ at } 4"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Graph: } 3 > x",
      "lines": [
        {
          "text": "The symbol $>$ has no equals bar, so $3$ gets an open circle."
        },
        {
          "text": "The tip of $>$ points right."
        },
        {
          "text": "So shade to the right of $3$."
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "$3 > x$ says that $x$ is less than $3$, so the shading goes left.",
          "correct": true
        },
        {
          "label": "The circle at $3$ should be filled in, because $3$ is the boundary.",
          "correct": false
        },
        {
          "label": "The tip of $>$ points left, so the symbol was read incorrectly.",
          "correct": false
        }
      ],
      "counterexample": "Test $x = 10$, on the right: $3 > 10$ is false. Test $x = 0$, on the left: $3 > 0$ is true $\\checkmark$.",
      "fixedLatex": "3 > x \\iff x < 3 \\implies \\text{shade left from } 3"
    },
    "widgets": [],
    "visual": PICTURES["U5.S1"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U5.S2": {
    "id": "U5.S2",
    "unit": "U5",
    "title": "Solving 1-Step & 2-Step Inequalities (When the Sign Flips)",
    "estimatedMinutes": 13,
    "prereqs": [
      "U4.S1",
      "U5.S1"
    ],
    "whyItMatters": "You solve an inequality with the same inverse operations you use for an equation. There is one new rule: when you multiply or divide both sides by a negative number, the inequality sign flips.\n\nThe most common mistake is flipping at the wrong time. In $3x < -12$ there is a negative number, but you divide by 3, which is positive. The sign does not flip.",
    "intuition": "Start with something you know is true:$$2 < 5$$\n\nOn a number line, 2 is to the left of 5. Subtract 10 from both sides. Both points slide left by the same amount, so their order stays the same:$$-8 < -5$$\n\nGo back to $2 < 5$ and multiply both sides by $-1$. The 2 moves to $-2$ and the 5 moves to $-5$. Now $-2$ is to the right of $-5$, so the sign must flip:$$-2 > -5$$\n\nThink of a mirror standing at 0. Multiplying by a negative number **reflects** the number line, which means every point moves to the opposite side of 0. The order reverses. Dividing by a negative number does the same.\n\nNothing else reverses the order. Adding, subtracting, and multiplying or dividing by $a$ positive number all keep the sign as it is.\n\nSo look at the number you divide by. Here it is 3, which is positive, so do not flip:$$3x < -12$$$$x < -4$$\n\nHere it is $-3$, which is negative, so flip:$$-3x < 12$$$$x > -4$$",
    "keyRule": {
      "label": "The Mirror-Flip Rule (Divisor/Multiplier Sign Only)",
      "latex": "3x < -12 \\;\\xrightarrow{\\div (+3)}\\; x < -4 \\;(\\text{no flip}) \\qquad \\text{vs.} \\qquad -3x < 12 \\;\\xrightarrow{\\div (-3)}\\; x > -4 \\;(\\text{flip})",
      "summary": "Flip the inequality sign only when you multiply or divide both sides by a negative number. Adding or subtracting never flips it. Multiplying or dividing by $a$ positive number never flips it."
    },
    "steps": [
      {
        "title": "Add or subtract first, with no flip",
        "body": "Move the plain number away from $x$, as you did in Unit 4. In $-2x + 5 \\le 13$, subtract 5 from both sides: $-2x \\le 8$."
      },
      {
        "title": "Look at the number you will multiply or divide by",
        "body": "It comes from the **coefficient**, the number multiplied by $x$. In $-2x \\le 8$ it is $-2$. A negative number on the other side does not matter."
      },
      {
        "title": "Flip the sign if, and only if, that number is negative",
        "body": "Divide $-2x \\le 8$ by $-2$, and $\\le$ becomes $\\ge$: $x \\ge -4$. Divide $4x < -20$ by 4, and the sign stays: $x < -5$."
      },
      {
        "title": "Test one point in the original inequality",
        "body": "Try $x = 0$ in $-2x + 5 \\le 13$. It gives $5 \\le 13$, which is true. The answer $x \\ge -4$ also includes 0, so the two agree. If they disagree, look for a missed flip or an extra one."
      }
    ],
    "microLabId": "U5.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Two-Step with Negative Coefficient)",
        "prompt": "Solve for $x$:",
        "promptLatex": "-2x + 5 \\le 13",
        "steps": [
          {
            "latex": "-2x \\le 8",
            "annotation": "Subtract 5 from both sides. Subtracting never flips the inequality sign."
          },
          {
            "latex": "x \\ge -4",
            "annotation": "Divide both sides by negative −2, so flip ≤ to ≥. Check x = 0: −2(0) + 5 = 5 ≤ 13 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Catching the Phantom Flip Trap",
        "prompt": "Solve for $x$:",
        "promptLatex": "4x < -20",
        "steps": [
          {
            "latex": "\\frac{4x}{4} < \\frac{-20}{4}",
            "annotation": "Divide both sides by positive +4. Dividing by a positive number does not flip the sign."
          },
          {
            "latex": "x < -5",
            "annotation": "−20 ÷ 4 = −5. Check x = −6: 4(−6) = −24 < −20 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Multiplying by a Negative Reciprocal",
        "prompt": "Solve for $x$:",
        "promptLatex": "-\\frac{2}{3}x > -6",
        "steps": [
          {
            "latex": "x < (-6)\\left(-\\frac{3}{2}\\right)",
            "annotation": "Multiply both sides by the reciprocal, −3/2. Flip > to < because −3/2 is negative."
          },
          {
            "latex": "x < 9",
            "annotation": "6 · 3/2 = 9, and a negative times a negative is positive. Check x = 0: 0 > −6 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Flipping when you divide by $a$ positive number",
        "text": "In $3x < -12$ you divide by 3, which is positive. The $-12$ on the right does not cause a flip. Test $x = 0$. It fits the wrong answer, $x > -4$, but $3(0) = 0$, and $0 < -12$ is false. Now test $x = -5$: $3(-5) = -15$, and $-15 < -12$ is true.",
        "wrongLatex": "3x < -12 \\implies x > -4",
        "rightLatex": "3x < -12 \\implies x < -4"
      },
      {
        "title": "Forgetting to flip when you divide by a negative number",
        "text": "Dividing by $-3$ reflects the number line, so $<$ becomes $>$. Test $x = 0$ in $-3x < 12$: $-3(0) = 0$, and $0 < 12$ is true. So 0 must be in the solution. It is in $x > -4$, but not in $x < -4$.",
        "wrongLatex": "-3x < 12 \\implies x < -4",
        "rightLatex": "-3x < 12 \\implies x > -4"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "3x < -12",
      "lines": [
        {
          "latex": "3x < -12"
        },
        {
          "latex": "\\frac{3x}{3} > \\frac{-12}{3}"
        },
        {
          "latex": "x > -4"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Flipped the inequality sign even though both sides were divided by positive +3",
          "correct": true
        },
        {
          "label": "Computed −12 ÷ 3 incorrectly",
          "correct": false
        },
        {
          "label": "Should have subtracted 3 instead of dividing by 3",
          "correct": false
        }
      ],
      "counterexample": "x = 0 satisfies x > -4, yet 3(0) = 0 is not less than -12. Never flip when dividing by a positive.",
      "fixedLatex": "x < -4"
    },
    "widgets": [],
    "visual": PICTURES["U5.S2"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U5.S3": {
    "id": "U5.S3",
    "unit": "U5",
    "title": "Multi-Step Inequalities",
    "estimatedMinutes": 13,
    "prereqs": [
      "U3.S3",
      "U4.S2",
      "U5.S2"
    ],
    "whyItMatters": "Multi-step inequalities bring together three skills you have practiced: distributing a negative number (Unit 3), solving with $x$ on both sides (Unit 4) and deciding when to flip the sign (Lesson 5.2). One short checklist covers them all. Simplify each side, collect $x$ on one side, then look at the number you divide by.",
    "intuition": "Start with $-2x < 8$. Divide both sides by $-2$ and flip the sign:$$x > -4$$\n\nCheck with $x = 0$. The left side is $-2(0) = 0$, and $0 < 8$ is true. Also, $0 > -4$ is true, so the two agree.\n\nYou solve an inequality the same way you solve an equation, with one extra rule. When you multiply or divide both sides by a negative number, flip the inequality sign.\n\nA longer problem uses the same rule. Take $7 - 3(x + 1) > 10$. Distribute the $-3$, then combine like terms:$$7 - 3x - 3 > 10$$$$4 - 3x > 10$$\n\nSubtract 4 from both sides. Then divide by $-3$ and flip:$$-3x > 6$$$$x < -2$$\n\nSometimes $x$ is on both sides, as in $5x - 3 > 8x + 6$. You can collect $x$ on either side. To collect it on the left, subtract $8x$ and add 3. Then divide by $-3$ and flip:$$-3x > 9$$$$x < -3$$\n\nTo collect it on the right, subtract $5x$ and subtract 6. Then divide by 3. Since 3 is positive, do not flip:$$-9 > 3x$$$$-3 > x$$\n\nThis says $-3$ is greater than $x$, which means $x$ is less than $-3$. Write it with $x$ first before you graph it: $x < -3$. This is called **mirroring**: the two sides trade places, and the sign turns so that it still opens toward the larger number. Both ways give the same answer.",
    "keyRule": {
      "label": "Multi-Step Inequality Playbook",
      "latex": "\\text{Distribute} \\;\\to\\; \\text{Combine} \\;\\to\\; \\text{Collect } x \\;\\to\\; \\text{Divide (Flip iff } < 0\\text{)}",
      "summary": "Simplify both sides. Collect the $x$ terms on one side. Divide by the **coefficient**, the number multiplied by $x$. Flip the sign if, and only if, you divide by a negative (\"iff\" in the rule means \"if and only if\"). Then check with a test point."
    },
    "steps": [
      {
        "title": "Distribute, then combine like terms on each side",
        "body": "In $4 - 2(x - 3) \\le 12$, do not start with $4 - 2$. The 2 is multiplied by the parentheses. Distribute $-2$ first: $4 - 2x + 6 \\le 12$. Then combine: $-2x + 10 \\le 12$."
      },
      {
        "title": "Collect the $x$ terms on one side",
        "body": "Get the $x$ terms on one side and the **constants** (the plain numbers) on the other. Adding or subtracting never flips the sign, even when the term contains $x$. Here, subtract 10: $-2x \\le 2$."
      },
      {
        "title": "Divide by the coefficient, and flip only if it is negative",
        "body": "In $-2x \\le 2$ the coefficient is $-2$, so divide and flip: $x \\ge -1$. If the answer is not an integer (a whole number or the negative of one), leave it as a reduced improper fraction."
      },
      {
        "title": "Check an easy number in the original inequality",
        "body": "Try $x = 0$. The left side is $4 - 2(0 - 3) = 4 + 6 = 10$, and $10 \\le 12$ is true. The answer $x \\ge -1$ also includes 0, so the two agree."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Two Legal Paths to the Exact Same Solution",
      "left": {
        "title": "Collect x on Left (Flip on ÷ −3)",
        "latex": "5x - 3 > 8x + 6",
        "summary": "You divide by $-3$, so the sign flips."
      },
      "right": {
        "title": "Collect x on Right (Mirror at End)",
        "latex": "5x - 3 > 8x + 6",
        "summary": "You divide by 3, so the sign stays. Then write $x$ first."
      },
      "steps": [
        {
          "leftLatex": "5x - 3 > 8x + 6",
          "rightLatex": "5x - 3 > 8x + 6",
          "note": "Start from the exact same inequality."
        },
        {
          "leftLatex": "-3x > 9",
          "rightLatex": "-9 > 3x",
          "note": "Left subtracted 8x and added 3; Right subtracted 5x and subtracted 6."
        },
        {
          "leftLatex": "x < -3 \\;(\\text{flipped } > \\text{ on } \\div -3)",
          "rightLatex": "-3 > x \\iff x < -3 \\;(\\text{mirrored})",
          "note": "Both ways give x < −3."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Negative Distribution + Flip)",
        "prompt": "Solve for $x$:",
        "promptLatex": "4 - 2(x - 3) \\le 12",
        "steps": [
          {
            "latex": "4 - 2x + 6 \\le 12",
            "annotation": "Distribute −2 across (x − 3), and leave the 4 as it is. Do not subtract 2 from 4 first."
          },
          {
            "latex": "-2x + 10 \\le 12 \\implies -2x \\le 2",
            "annotation": "Combine 4 + 6 = 10, then subtract 10 from both sides (no flip)."
          },
          {
            "latex": "x \\ge -1",
            "annotation": "Divide both sides by negative −2 and flip ≤ to ≥. Check x = 0: 4 − 2(−3) = 10 ≤ 12 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Variables on Both Sides with Fraction Solution",
        "prompt": "Solve for $x$ (leave as a reduced improper fraction):",
        "promptLatex": "3(x - 1) > 7x + 4",
        "steps": [
          {
            "latex": "3x - 3 > 7x + 4",
            "annotation": "Distribute the 3."
          },
          {
            "latex": "-4x - 3 > 4",
            "annotation": "Subtract 7x from both sides."
          },
          {
            "latex": "-4x > 7",
            "annotation": "Add 3 to both sides."
          },
          {
            "latex": "x < -\\frac{7}{4}",
            "annotation": "Divide by −4 and flip the sign. Check x = −2: the left side is 3(−3) = −9, the right side is 7(−2) + 4 = −10, and −9 > −10 is true."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Forgetting to flip at the end of a long problem",
        "text": "After several steps, it is easy to miss that the last one divides by $-3$. Test $x = 0$ in $5 - 3x \\le 17$: $5 - 3(0) = 5$, and $5 \\le 17$ is true. So 0 must be in the solution. It is in $x \\ge -4$, but it is not in $x \\le -4$.",
        "wrongLatex": "5 - 3x \\le 17 \\implies -3x \\le 12 \\implies x \\le -4",
        "rightLatex": "5 - 3x \\le 17 \\implies -3x \\le 12 \\implies x \\ge -4"
      },
      {
        "title": "Flipping the sign when you distribute a negative",
        "text": "Distributing rewrites one side in an equal form. It does not multiply both sides, so the sign stays. Flip only later, when you divide both sides by $-2$. Test $x = 0$: $-2(0 - 3) = 6$, and $6 < 8$ is true. The answer $x > -1$ also includes 0.",
        "wrongLatex": "-2(x - 3) < 8 \\implies -2x + 6 > 8",
        "rightLatex": "\\begin{gathered}-2(x - 3) < 8 \\implies -2x + 6 < 8 \\\\ \\implies x > -1\\end{gathered}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "5 - 2(x + 1) < 11",
      "lines": [
        {
          "latex": "5 - 2x - 2 < 11"
        },
        {
          "latex": "3 - 2x < 11"
        },
        {
          "latex": "-2x < 8"
        },
        {
          "latex": "x < -4"
        }
      ],
      "errorLineIndex": 3,
      "reasons": [
        {
          "label": "Divided both sides by negative −2 without flipping < to >",
          "correct": true
        },
        {
          "label": "Distributed −2 across (x + 1) incorrectly",
          "correct": false
        },
        {
          "label": "Subtracted 3 from 11 incorrectly",
          "correct": false
        }
      ],
      "counterexample": "At x = 0: 5 - 2(1) = 3 < 11 is true, so x = 0 must be a solution (x > -4, not x < -4).",
      "fixedLatex": "x > -4"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U5.S4": {
    "id": "U5.S4",
    "unit": "U5",
    "title": "Compound Inequalities (AND / OR)",
    "estimatedMinutes": 14,
    "prereqs": [
      "U5.S1",
      "U5.S2",
      "U5.S3"
    ],
    "whyItMatters": "Real limits often have two boundaries at once. A refrigerator must stay above $34^\\circ$ **AND** at most $40^\\circ$. An alarm goes off if pressure drops below $20$ **OR** rises above $80$. In this lesson you will tell **AND (overlap)** from **OR (either)**, and flip both signs when you divide a three-part inequality by a negative.",
    "intuition": "Picture two separate tracks above one number line.\n\n**AND** means that a number must be shaded on Track A and on Track B at the same time. The answer is the **overlap**, written as one chain, or sandwich, like $-2 < x \\le 5$.\n\n**OR** means that a number must be shaded on Track A or on Track B. The answer is usually two rays pointing outward, like $x < -3 \\text{ or } x \\ge 2$.\n\nTo solve an AND inequality like $-5 < -2x + 1 \\le 9$, do the same thing to all three parts: left, middle and right. If you multiply or divide by a negative, flip **both** inequality symbols.",
    "keyRule": {
      "label": "AND (Overlap Sandwich) vs. OR (Either Track)",
      "latex": "a < x \\le b \\;(\\text{AND: between } a \\text{ and } b) \\qquad | \\qquad x < a \\text{ or } x \\ge b \\;(\\text{OR: either ray})",
      "summary": "Apply every inverse operation to all three parts of an AND sandwich. If you multiply or divide by a negative, flip both inequality signs. Then rewrite from least to greatest."
    },
    "steps": [
      {
        "title": "Identify AND (sandwich / overlap) vs. OR (two separate inequalities)",
        "body": "For **OR**, solve each inequality separately and graph both rays on one number line. For **AND**, keep all three parts lined up together."
      },
      {
        "title": "Apply each inverse move to all three parts of an AND sandwich",
        "body": "In $-5 < -2x + 1 \\le 9$, subtract $1$ from the left, middle and right: $-6 < -2x \\le 8$."
      },
      {
        "title": "If you divide by a negative, flip both inequality symbols",
        "body": "Dividing $-6 < -2x \\le 8$ by $-2$ flips both $<$ and $\\le$: $3 > x \\ge -4$. Never flip only one."
      },
      {
        "title": "Rewrite from smallest number on left to largest on right",
        "body": "Mirror $3 > x \\ge -4$ into $-4 \\le x < 3$. The equals bar stays with $-4$, and the strict $<$ stays with $3$. Then check $x = 0$."
      }
    ],
    "microLabId": "U5.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Sandwiched AND)",
        "prompt": "Solve for $x$:",
        "promptLatex": "-7 < 2x - 3 \\le 7",
        "steps": [
          {
            "latex": "-4 < 2x \\le 10",
            "annotation": "Add 3 to all three parts (−7 + 3 = −4, the middle clears −3, 7 + 3 = 10)."
          },
          {
            "latex": "-2 < x \\le 5",
            "annotation": "Divide all three parts by positive 2 (no flip). Open ○ at −2, closed ● at 5, shaded between."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Negative Middle Coefficient (Flip Both Signs)",
        "prompt": "Solve and write from smallest to largest:",
        "promptLatex": "-5 < -2x + 1 \\le 9",
        "steps": [
          {
            "latex": "3 > x \\ge -4",
            "annotation": "Divide all three parts by −2 and flip both: < becomes > and ≤ becomes ≥."
          },
          {
            "latex": "-4 \\le x < 3",
            "annotation": "Rewrite least-to-greatest: closed ● at −4, open ○ at 3. Check x = 0: −5 < 1 ≤ 9 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Solving a Compound OR Inequality",
        "prompt": "Solve the compound OR inequality:",
        "promptLatex": "2x + 1 < -5 \\quad \\text{or} \\quad 3x - 2 \\ge 4",
        "steps": [
          {
            "latex": "2x < -6 \\implies x < -3",
            "annotation": "First inequality: subtract 1 from both sides, then divide by 2."
          },
          {
            "latex": "3x \\ge 6 \\implies x \\ge 2",
            "annotation": "Second inequality: add 2 to both sides, then divide by 3."
          },
          {
            "latex": "x < -3 \\;\\text{ or }\\; x \\ge 2",
            "annotation": "OR keeps both parts, so shade both rays (open ○ at −3 left, closed ● at 2 right)."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Flipping only one sign in a three-part AND inequality",
        "text": "Dividing by $-2$ reflects all three parts at once, so both inequality symbols must flip. The equals bar stays with $-3$. Test $x = 0$: the original gives $-4 < 0 \\le 6$, which is true, and $0$ is inside $-3 \\le x < 2$.",
        "wrongLatex": "-4 < -2x \\le 6 \\implies 2 > x \\le -3",
        "rightLatex": "-4 < -2x \\le 6 \\implies 2 > x \\ge -3 \\iff -3 \\le x < 2"
      },
      {
        "title": "Writing a compound OR answer as one sandwich",
        "text": "No number is both $\\ge 2$ and $< -3$. Only an AND interval can be written as one sandwich. The line $2 \\le x < -3$ would also say that $2 < -3$, which is false. Keep the two parts of an OR inequality separated by the word **or**.",
        "wrongLatex": "x < -3 \\text{ or } x \\ge 2 \\implies 2 \\le x < -3",
        "rightLatex": "x < -3 \\text{ or } x \\ge 2 \\;(\\text{must stay two separate inequalities})"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Solve: } -6 \\le -3x < 9",
      "lines": [
        {
          "latex": "-6 \\le -3x < 9"
        },
        {
          "latex": "\\frac{-6}{-3} \\ge \\frac{-3x}{-3} < \\frac{9}{-3}"
        },
        {
          "latex": "2 \\ge x < -3"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Only the first symbol was flipped. Dividing by $-3$ flips both symbols.",
          "correct": true
        },
        {
          "label": "Neither symbol should flip, because only the middle part has an $x$.",
          "correct": false
        },
        {
          "label": "Only the middle part should be divided by $-3$. The ends stay the same.",
          "correct": false
        }
      ],
      "counterexample": "Test $x = 0$: the original gives $-6 \\le 0 < 9$, which is true. But Line 3 says $0 < -3$, which is false.",
      "fixedLatex": "2 \\ge x > -3 \\iff -3 < x \\le 2"
    },
    "widgets": [],
    "visual": PICTURES["U5.S4"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U5.S5": {
    "id": "U5.S5",
    "unit": "U5",
    "title": "Inequality Language & Boundary Modeling",
    "estimatedMinutes": 12,
    "prereqs": [
      "U4.S6",
      "U5.S1",
      "U5.S2"
    ],
    "whyItMatters": "Real-world budgets, elevator weight limits, and minimum test-score targets rarely demand an exact equals sign—they set a ceiling or a floor. Translating English boundary words like **\"at most\"** and **\"at least\"** into the exact right symbol ($\\le, <, \\ge, >$) is the key to modeling every inequality word problem accurately.",
    "intuition": "Two English phrases trick students every year because they sound opposite to the symbol they represent! Look at **\"at most 1,200 lbs\"** on an elevator sign: $1,200$ is the MAXIMUM ceiling, so the load $w$ must be **less than or equal to** $1,200$ ($w \\le 1200$)! Now look at **\"at least 80%\"** to pass a test: $80$ is the MINIMUM floor, so your score $s$ must be **greater than or equal to** $80$ ($s \\ge 80$)! Whenever a boundary phrase feels fuzzy, test the boundary number itself: \"Is hitting the exact limit allowed?\" If yes, add the equals bar ($\\le$ or $\\ge$); if not (*fewer than, exceeds, under, over*), keep it strict ($<$ or $>$).",
    "keyRule": {
      "label": "Boundary Keyword Dictionary",
      "latex": "\\text{at most / no more than } (\\le) \\quad|\\quad \\text{at least / no fewer than } (\\ge) \\quad|\\quad \\text{fewer than } (<) \\quad|\\quad \\text{exceeds } (>)",
      "summary": "'At most' sets a ceiling (≤); 'at least' sets a floor (≥). Always test whether the exact boundary number is allowed!"
    },
    "steps": [
      {
        "title": "Ask two questions: Ceiling or Floor? Boundary allowed?",
        "body": "If the limit is a **ceiling** (cannot go over), use $<$ or $\\le$. If it is a **floor** (must reach or beat), use $>$ or $\\ge$. If hitting the exact limit is legal, include the equals bar!"
      },
      {
        "title": "Build the expression using Unit 4's Start + Rate × x blueprint",
        "body": "For a budget of $\\$60$ with a $\\$12$ shipping fee and $\\$8$ per shirt, write $12 + 8s \\le 60$."
      },
      {
        "title": "Solve the inequality cleanly",
        "body": "Subtract $12$ ($8s \\le 48$) and divide by $8$ ($s \\le 6$)."
      },
      {
        "title": "Interpret whole-number limits carefully!",
        "body": "If you can buy $s \\le 6.75$ shirts, you CANNOT buy $7$ shirts without blowing the budget—round DOWN to at most $6$ whole shirts! If you need $x \\ge 4.2$ hours to hit a savings goal, round UP to at least $5$ whole hours."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Ceiling Words ('At Most' ≤) vs. Floor Words ('At Least' ≥)",
      "left": {
        "title": "Ceiling: 'At Most' / 'No More Than'",
        "latex": "\\text{\"Elevator holds at most 1,200 lbs\"}",
        "summary": "1,200 is allowed, so use $\\le$. “Under 1,200” would use $<$."
      },
      "right": {
        "title": "Floor: 'At Least' / 'No Fewer Than'",
        "latex": "\\text{\"Need at least 80 to pass\"}",
        "summary": "80 is allowed, so use $\\ge$. “Exceeds 80” would use $>$."
      },
      "steps": [
        {
          "leftLatex": "\\text{\"Elevator holds at most 1,200 lbs\"}",
          "rightLatex": "\\text{\"Need at least 80 to pass\"}",
          "note": "Ask: can you go ABOVE 1,200? No (ceiling)! Can you score ABOVE 80? Yes (floor)!"
        },
        {
          "leftLatex": "w \\le 1200",
          "rightLatex": "s \\ge 80",
          "note": "Both allow hitting the exact boundary (1,200 is safe; 80 passes), so both get the equals bar."
        },
        {
          "leftLatex": "\\text{Strict cousin: \"under 1,200\"} \\to w < 1200",
          "rightLatex": "\\text{Strict cousin: \"exceeds 80\"} \\to s > 80",
          "note": "Strict words ('fewer than', 'exceeds') drop the equals bar."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Budget Cap)",
        "prompt": "You have a budget of **at most $65** for art supplies. A sketchbook costs $13 and paint tubes cost $6 each. What is the maximum number of paint tubes $t$ you can buy?",
        "promptLatex": "13 + 6t \\le 65",
        "steps": [
          {
            "latex": "13 + 6t \\le 65",
            "annotation": "'At most $65' is a ceiling that allows spending exactly $65 → use ≤."
          },
          {
            "latex": "6t \\le 52 \\implies t \\le \\frac{52}{6} = 8\\frac{2}{3}",
            "annotation": "Subtract 13 and divide by 6."
          },
          {
            "latex": "\\text{At most } 8 \\text{ whole tubes}",
            "annotation": "9 tubes would cost 13 + 54 = $67 (over budget!), while 8 tubes cost 13 + 48 = $61 ≤ $65 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Translating 'At Least' Without Flipping It",
        "prompt": "A club needs to raise **at least $250**. They already have $70 and earn $15 per car washed ($c$). Write the inequality.",
        "promptLatex": "\\text{Model \"at least } \\$250\\text{\"}",
        "steps": [
          {
            "latex": "70 + 15c \\ge 250 \\implies 15c \\ge 180",
            "annotation": "Subtract 70 from both sides."
          },
          {
            "latex": "c \\ge 12 \\text{ cars}",
            "annotation": "Divide by 15: they must wash at least 12 cars. Check: 70 + 15(12) = $250 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Swapping 'at most' (≤) and 'at least' (≥)",
        "text": "\"At most\" names the MAXIMUM ceiling—nothing over $1,200$ is allowed, so $w$ must be LESS than or equal to $1,200$. Test $w = 2000$: does a $2,000$-lb load obey \"at most $1,200$ lbs\"? Definitely NOT! Test $w = 900$: $900 \\le 1200\\;\\checkmark$.",
        "wrongLatex": "\\text{\"at most 1,200\"} \\to w \\ge 1200",
        "rightLatex": "\\text{\"at most 1,200\"} \\to w \\le 1200"
      },
      {
        "title": "Dropping the equals bar on 'at most' or 'no more than'",
        "text": "Hitting $50$ is NOT \"more than $50$\"—so $50$ itself IS allowed and needs the equals bar ($\\le$). Test $x = 50$: is $50$ \"no more than $50$\"? Yes! So $50$ must satisfy the inequality ($50 \\le 50\\;\\checkmark$).",
        "wrongLatex": "\\text{\"no more than 50\"} \\to x < 50",
        "rightLatex": "\\text{\"no more than 50\"} \\to x \\le 50"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "A packed suitcase can weigh at most $50$ pounds. The empty suitcase weighs $4$ pounds. Let $c$ be the weight of the contents in pounds. Find the first line that contains a mistake.",
      "lines": [
        {
          "latex": "\\text{Total weight} = c + 4"
        },
        {
          "latex": "c + 4 \\ge 50"
        },
        {
          "latex": "c \\ge 46"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "\"At most $50$\" means $50$ or less, so the symbol should be $\\le$.",
          "correct": true
        },
        {
          "label": "\"At most $50$\" leaves out $50$, so the symbol should be $<$.",
          "correct": false
        },
        {
          "label": "The suitcase's $4$ pounds should be subtracted, giving $c - 4$.",
          "correct": false
        }
      ],
      "counterexample": "Contents weighing $60$ pounds fit $c \\ge 46$, but the total would be $64$ pounds, which is over the limit.",
      "fixedLatex": "c + 4 \\le 50 \\implies c \\le 46"
    },
    "widgets": [],
    "visual": PICTURES["U5.S5"]!,
    "hasWordScaffold": true,
    "refresherId": null
  }
};
