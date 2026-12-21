/** Prealgebra U5 canonical v2 lessons (U5.S1, U5.S2, U5.S3, U5.S4, U5.S5). */
import type { Lesson } from "@vdm/contracts";

export const U5_LESSONS: Record<string, Lesson> = {
  "U5.S1": {
    "id": "U5.S1",
    "unit": "U5",
    "title": "Inequality Notation, Boundaries & Variable-on-Right Reading",
    "estimatedMinutes": 11,
    "prereqs": [
      "U1.S1"
    ],
    "whyItMatters": "Unlike an equation that pins down one single number, an inequality describes an entire shaded region of solutions on the number line. The most common graphing mistake happens when the variable sits on the right side (like $5 \\ge x$) and students blindly shade in the direction the symbol points instead of reading from $x$.",
    "intuition": "Every inequality graph has just two decisions: **what kind of dot** sits on the boundary, and **which side gets shaded**. The dot rule is visual: if the symbol has an extra equals bar underneath ($\\le$ or $\\ge$), the boundary number IS included, so fill in a **closed dot (●)**. Without the bar ($<$ or $>$), the boundary is excluded, so draw an **open circle (○)**. For shading, NEVER trust the arrow tip unless $x$ is on the LEFT! Look at $5 \\ge x$: reading from $x$, the pointy end points at $x$, so $x$ is *less than or equal to* $5$ ($x \\le 5$). Test $x = 0$: is $5 \\ge 0$ true? Yes! So shade the side containing $0$ (to the LEFT).",
    "keyRule": {
      "label": "Read from x + Open vs. Closed Dot Rule",
      "latex": "a \\ge x \\iff x \\le a \\qquad | \\qquad <, > \\;\\to\\; \\circ \\;(\\text{open}) \\quad|\\quad \\le, \\ge \\;\\to\\; \\bullet \\;(\\text{closed})",
      "summary": "If x sits on the right, flip the entire statement around so x is on the left (keeping the symbol pointing at the same term), then test x = 0 to verify your shading."
    },
    "steps": [
      {
        "title": "Put the variable x on the LEFT first",
        "body": "If you see $-4 \\ge x$ or $7 < x$, mirror the whole inequality so $x$ sits on the left while keeping the pointy tip aimed at the exact same side: $-4 \\ge x \\iff x \\le -4$ and $7 < x \\iff x > 7$."
      },
      {
        "title": "Choose Open ○ vs. Closed ● for the boundary dot",
        "body": "Strict symbols ($<, >$) get an **open circle ○** (boundary excluded); inclusive symbols ($\\le, \\ge$) get a **closed dot ●** (boundary included)."
      },
      {
        "title": "Shade the matching ray",
        "body": "Once $x$ is on the left, $x < a$ or $x \\le a$ shades LEFT (smaller numbers); $x > a$ or $x \\ge a$ shades RIGHT (larger numbers)."
      },
      {
        "title": "Run a 2-second test-point check (usually x = 0)",
        "body": "Pick any number on your shaded side (like $0$) and plug it into the ORIGINAL inequality. If it makes a true statement, your shading is guaranteed right!"
      }
    ],
    "microLabId": "U5.M0",
    "contrastCard": {
      "type": "contrast-card",
      "title": "Open ○ vs. Closed ● and Variable-on-Right Reading",
      "left": {
        "title": "Strict (<, >) → Open ○",
        "latex": "x > -2 \\;(\\text{Is } -2 \\text{ included? No!})",
        "summary": "Testing x = 0 catches every backward-shading mistake instantly!"
      },
      "right": {
        "title": "Variable on Right (5 ≥ x)",
        "latex": "5 \\ge x \\;(\\text{Don't follow the tip!})",
        "summary": "Testing x = 0 catches every backward-shading mistake instantly!"
      },
      "steps": [
        {
          "leftLatex": "x > -2 \\;(\\text{Is } -2 \\text{ included? No!})",
          "rightLatex": "5 \\ge x \\;(\\text{Don't follow the tip!})",
          "note": "Left: no equals bar means open circle ○ at −2. Right: x is on the right side."
        },
        {
          "leftLatex": "\\text{Open } \\circ \\text{ at } -2,\\text{ shade RIGHT}",
          "rightLatex": "5 \\ge x \\iff x \\le 5",
          "note": "Mirror the whole statement so x sits on the left while the tip still points at x."
        },
        {
          "leftLatex": "\\text{Test } x = 0: \\; 0 > -2 \\;\\checkmark",
          "rightLatex": "\\text{Closed } \\bullet \\text{ at } 5,\\text{ shade LEFT (Test } 0: 5 \\ge 0\\;\\checkmark\\text{)}",
          "note": "Testing x = 0 catches every backward-shading mistake instantly!"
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
            "latex": "\\text{Closed dot } \\bullet \\text{ at } -4, \\text{ shaded LEFT}",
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
        "title": "Example 2 — Don't Trust the Arrow Tip!",
        "prompt": "Which direction does $3 < x$ shade on a number line?",
        "promptLatex": "3 < x",
        "steps": [
          {
            "latex": "3 < x \\iff x > 3",
            "annotation": "Rewrite with x on the left: open circle ○ at 3, shaded RIGHT."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Shading in the direction the symbol points when x is on the right",
        "text": "The \"follow the tip\" shortcut ONLY works when $x$ is on the LEFT side. Test $x = 10$ (to the right of $5$): is $5 \\ge 10$? FALSE! Test $x = 0$ (to the left): $5 \\ge 0$ is TRUE ✓.",
        "wrongLatex": "5 \\ge x \\implies \\text{shade RIGHT from } 5",
        "rightLatex": "5 \\ge x \\iff x \\le 5 \\implies \\text{shade LEFT from } 5"
      },
      {
        "title": "Using a closed dot for strict < or >",
        "text": "$4$ is NOT strictly less than $4$ ($4 < 4$ is false), so $4$ must be excluded with an open circle. Plug $x = 4$ into $x < 4$: $4 < 4$ is FALSE, proving $4$ is not in the solution set.",
        "wrongLatex": "x < 4 \\implies \\text{closed dot } \\bullet \\text{ at } 4",
        "rightLatex": "x < 4 \\implies \\text{open circle } \\circ \\text{ at } 4"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the Trap: Shading in the direction the symbol points when x is on the right",
      "prompt": "Look at the student work below and identify why Line 2 is wrong:",
      "lines": [
        {
          "text": "Common trap to watch for: Shading in the direction the symbol points when x is on the right"
        },
        {
          "latex": "5 \\ge x \\implies \\text{shade RIGHT from } 5"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The \"follow the tip\" shortcut ONLY works when $x$ is on the LEFT side.",
          "correct": true
        },
        {
          "label": "The mistake is actually: using a closed dot for strict < or >.",
          "correct": false
        },
        {
          "label": "Every step shown is mathematically valid.",
          "correct": false
        }
      ],
      "counterexample": "Test $x = 10$ (to the right of $5$): is $5 \\ge 10$? FALSE! Test $x = 0$ (to the left): $5 \\ge 0$ is TRUE ✓.",
      "fixedLatex": "5 \\ge x \\iff x \\le 5 \\implies \\text{shade LEFT from } 5"
    },
    "widgets": [],
    "visual": null,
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
    "whyItMatters": "Solving an inequality uses the exact same inverse operations as solving an equation—with ONE famous twist: multiplying or dividing both sides by a negative flips the inequality symbol. The #1 trap is flipping on the wrong cue (like seeing a negative on the right-hand side of $3x < -12$ when you are actually dividing by positive $+3$).",
    "intuition": "Start with a true fact you can see on the number line: $2 < 5$ ($2$ sits left of $5$). Add or subtract any number—say subtract $10$ from both sides—and both dots slide left together ($-8 < -5$): the order stays the same! Now multiply both sides by $-1$: multiplying by a negative reflects the entire number line across $0$ like a mirror, sending $2 \\to -2$ and $5 \\to -5$. Suddenly $-2$ sits to the RIGHT of $-5$, so $-2 > -5$—the symbol HAD to flip! That geometric mirror explains everything: **only multiplying or dividing by a NEGATIVE reflects the number line**. In $3x < -12$, you divide by POSITIVE $+3$, so the mirror never fires and $x < -4$ keeps its sign!",
    "keyRule": {
      "label": "The Mirror-Flip Rule (Divisor/Multiplier Sign Only)",
      "latex": "3x < -12 \\;\\xrightarrow{\\div (+3)}\\; x < -4 \\;(\\text{NO flip}) \\qquad \\text{vs.} \\qquad -3x < 12 \\;\\xrightarrow{\\div (-3)}\\; x > -4 \\;(\\text{FLIP!})",
      "summary": "Flip the inequality symbol ONLY when you multiply or divide both sides by a NEGATIVE number. Adding, subtracting, or dividing by a positive NEVER flips the sign."
    },
    "steps": [
      {
        "title": "Add or subtract across the symbol normally (never flip)",
        "body": "Peel off the outside constant just like Unit 4: in $-2x + 5 \\le 13$, subtract $5$ from both sides to get $-2x \\le 8$ (no flip for subtracting!)."
      },
      {
        "title": "Check the sign of the number you are multiplying or dividing BY",
        "body": "Ignore whether the right-hand side is negative—look ONLY at the coefficient attached to $x$."
      },
      {
        "title": "Flip the symbol IF AND ONLY IF that multiplier/divisor is negative",
        "body": "Dividing $-2x \\le 8$ by $-2$ flips $\\le$ to $\\ge$, giving $x \\ge -4$. Dividing $4x < -20$ by $+4$ keeps $<$, giving $x < -5$."
      },
      {
        "title": "Verify with one test point in the ORIGINAL inequality",
        "body": "Test $x = 0$ in $-2x + 5 \\le 13$: $5 \\le 13$ is TRUE, and $0 \\ge -4$ is TRUE ✓! A 3-second test catches every missed or phantom flip."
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
            "annotation": "Subtract 5 from both sides. Subtracting NEVER flips the inequality sign."
          },
          {
            "latex": "x \\ge -4",
            "annotation": "Divide both sides by NEGATIVE −2, so flip ≤ to ≥! Check x = 0: −2(0) + 5 = 5 ≤ 13 ✓."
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
            "latex": "x < -5",
            "annotation": "Divide both sides by positive +4 (no flip). Check x = −6: 4(−6) = −24 < −20 ✓."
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
            "latex": "x < (-6)\\left(-\\frac{3}{2}\\right) = 9",
            "annotation": "Flip > to < because you multiplied by negative −3/2. Check x = 0: 0 > −6 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Phantom sign flip (flipping when dividing by a positive number)",
        "text": "The divisor is **positive** ($+3$). Having a negative number ($-12$) sitting on the right side NEVER flips the inequality sign. Test $x = 0$: $0$ fits $x > -4$, yet $3(0) = 0 < -12$ is FALSE! Meanwhile $x = -5$ gives $3(-5) = -15 < -12\\;\\checkmark$.",
        "wrongLatex": "3x < -12 \\implies x > -4",
        "rightLatex": "3x < -12 \\implies x < -4"
      },
      {
        "title": "Forgetting to flip when dividing by a negative number",
        "text": "Dividing both sides by $-3$ reflects the number line across $0$, so $<$ MUST flip to $>$. Test $x = 0$: $-3(0) = 0 < 12$ is TRUE ✓, so $0$ must be in your solution ($0 > -4$).",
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
          "label": "Flipped the inequality sign even though both sides were divided by POSITIVE +3",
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
      "counterexample": "x = 0 satisfies x > -4, yet 3(0) = 0 is NOT less than -12! Never flip when dividing by a positive.",
      "fixedLatex": "x < -4"
    },
    "widgets": [],
    "visual": null,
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
    "whyItMatters": "Multi-step inequalities combine everything you have built so far: Unit 3 negative distribution, Unit 4 variables on both sides, and Unit 5's sign-flip check on the final division step. Keeping one calm checklist—clean each side, collect $x$, check the final divisor—prevents both sign-distribution errors and missed flips.",
    "intuition": "Here is a great pro tip for multi-step inequalities with variables on both sides, like $5x - 3 > 8x + 6$: you can solve it **either** by moving $x$ to the left (getting $-3x > 9 \\implies x < -3$, flipping once) **or** by moving $x$ to the right to keep its coefficient positive ($-9 > 3x \\implies -3 > x \\iff x < -3$, mirroring at the end). Both paths land on the exact same truth ($x < -3$)! Whichever side you collect $x$ on, keep your eyes on the final step: if you divide by a negative, flip the sign; if $x$ ends up on the right, mirror it to the left before graphing.",
    "keyRule": {
      "label": "Multi-Step Inequality Playbook",
      "latex": "\\text{Distribute} \\;\\to\\; \\text{Combine} \\;\\to\\; \\text{Collect } x \\;\\to\\; \\text{Divide (Flip iff } < 0\\text{)}",
      "summary": "Simplify both sides cleanly first, collect variable terms on one side, watch the sign of your final divisor, and verify with a quick test point."
    },
    "steps": [
      {
        "title": "Distribute and combine like terms on each side separately",
        "body": "Watch STOP walls like $4 - 2(x - 3) \\le 12$: distribute $-2$ first ($4 - 2x + 6 \\le 12$) and combine ($-2x + 10 \\le 12$)."
      },
      {
        "title": "Collect variable terms onto one side (no flip for adding/subtracting)",
        "body": "Move all $x$ terms to one side and all constants to the other. Adding or subtracting variable terms NEVER flips the sign."
      },
      {
        "title": "Divide by the final coefficient—flip ONLY if negative",
        "body": "If your final coefficient is negative (like $-2x \\le 2$), divide by $-2$ and flip to $x \\ge -1$. Leave non-integers as reduced improper fractions."
      },
      {
        "title": "Check one easy number (like x = 0) in the ORIGINAL inequality",
        "body": "Plugging $x = 0$ into $4 - 2(0 - 3) \\le 12$ gives $4 + 6 = 10 \\le 12$ (TRUE), matching $0 \\ge -1$ ✓!"
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Two Legal Paths to the Exact Same Solution",
      "left": {
        "title": "Collect x on Left (Flip on ÷ −3)",
        "latex": "5x - 3 > 8x + 6",
        "summary": "Both paths produce the exact same solution x < −3!"
      },
      "right": {
        "title": "Collect x on Right (Mirror at End)",
        "latex": "5x - 3 > 8x + 6",
        "summary": "Both paths produce the exact same solution x < −3!"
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
          "note": "Both paths produce the exact same solution x < −3!"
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
            "annotation": "Distribute −2 across (x − 3), leaving 4 waiting behind the STOP wall."
          },
          {
            "latex": "-2x + 10 \\le 12 \\implies -2x \\le 2",
            "annotation": "Combine 4 + 6 = 10, then subtract 10 from both sides (no flip)."
          },
          {
            "latex": "x \\ge -1",
            "annotation": "Divide both sides by NEGATIVE −2 and flip ≤ to ≥! Check x = 0: 4 − 2(−3) = 10 ≤ 12 ✓."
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
            "latex": "-4x > 7 \\implies x < -\\frac{7}{4}",
            "annotation": "Divide by −4 and flip > to <. Check x = −2: 3(−3) = −9 > −10 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Forgetting to flip on the final negative division after a long multi-step solve",
        "text": "It is easy to focus on the algebra steps and forget the mirror flip on the very last line when dividing by $-3$. Test $x = 0$: $5 - 3(0) = 5 \\le 17$ is TRUE, so $0$ belongs in the solution ($0 \\ge -4\\;\\checkmark$, NOT $0 \\le -4$!).",
        "wrongLatex": "5 - 3x \\le 17 \\implies -3x \\le 12 \\implies x \\le -4",
        "rightLatex": "5 - 3x \\le 17 \\implies -3x \\le 12 \\implies x \\ge -4"
      },
      {
        "title": "Flipping the sign during negative distribution",
        "text": "Distributing only REWRITES the left side in an equal form—it does NOT multiply both sides by a negative, so the sign does NOT flip until you actually divide both sides by $-2$! Test $x = 0$: $-2(0 - 3) = +6 < 8$ is TRUE ✓, matching $0 > -1$.",
        "wrongLatex": "-2(x - 3) < 8 \\implies -2x + 6 > 8",
        "rightLatex": "-2(x - 3) < 8 \\implies -2x + 6 < 8 \\implies x > -1"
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
      "counterexample": "At x = 0: 5 - 2(1) = 3 < 11 is TRUE, so x = 0 MUST be a solution (x > -4, not x < -4).",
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
    "whyItMatters": "Real-world limits often have TWO boundaries at once—like a refrigerator temperature that must stay above $34^\\circ$ **AND** at most $40^\\circ$, or a warning alarm that fires if pressure drops below $20$ **OR** rises above $80$. Knowing the difference between **AND (overlap)** and **OR (either)**—and remembering to flip BOTH signs when dividing a three-part AND inequality by a negative—makes compound graphs effortless.",
    "intuition": "Picture two separate tracks stacked above one number line. **AND** is strict: a number only survives if it is shaded on Track A **AND** Track B at the same time (the **overlap** between the two boundaries, written as a sandwich like $-2 < x \\le 5$). **OR** is generous: a number survives if it is shaded on Track A **OR** Track B (usually two rays pointing outward, like $x < -3 \\text{ or } x \\ge 2$). When solving a sandwiched AND inequality like $-5 < -2x + 1 \\le 9$, treat it like a 3-room house: whatever you do to the middle room, do to BOTH the left and right rooms too—and if you divide by a negative, flip **BOTH** inequality symbols!",
    "keyRule": {
      "label": "AND (Overlap Sandwich) vs. OR (Either Track)",
      "latex": "a < x \\le b \\;(\\text{AND: between } a \\text{ and } b) \\qquad | \\qquad x < a \\text{ or } x \\ge b \\;(\\text{OR: either ray})",
      "summary": "Apply every inverse move to ALL THREE parts of a sandwiched AND inequality—and if you multiply or divide by a negative, flip BOTH inequality signs and rewrite from least to greatest."
    },
    "steps": [
      {
        "title": "Identify AND (sandwich / overlap) vs. OR (two separate inequalities)",
        "body": "For **OR**, solve each inequality separately and graph both rays on one number line. For **AND**, keep all three parts lined up together."
      },
      {
        "title": "Apply each inverse move to ALL THREE parts of an AND sandwich",
        "body": "In $-5 < -2x + 1 \\le 9$, subtract $1$ from the left, middle, AND right: $-6 < -2x \\le 8$."
      },
      {
        "title": "If dividing by a negative, flip BOTH inequality symbols!",
        "body": "Dividing $-6 < -2x \\le 8$ by $-2$ flips BOTH $<$ and $\\le$: $3 > x \\ge -4$. Never leave one sign unflipped!"
      },
      {
        "title": "Rewrite from smallest number on left to largest on right",
        "body": "Mirror $3 > x \\ge -4$ cleanly into $-4 \\le x < 3$ (keeping the equals bar attached to $-4$ and strict $<$ attached to $3$), then check $x = 0$."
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
            "annotation": "Add 3 to ALL THREE parts (−7 + 3 = −4, middle clears −3, 7 + 3 = 10)."
          },
          {
            "latex": "-2 < x \\le 5",
            "annotation": "Divide all three parts by positive +2 (no flip). Open ○ at −2, closed ● at 5, shaded between!"
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Negative Middle Coefficient (Flip BOTH Signs!)",
        "prompt": "Solve and write from smallest to largest:",
        "promptLatex": "-5 < -2x + 1 \\le 9",
        "steps": [
          {
            "latex": "3 > x \\ge -4",
            "annotation": "Divide all three parts by −2 and flip BOTH < → > and ≤ → ≥."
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
            "latex": "2x < -6 \\;\\text{ or }\\; 3x \\ge 6 \\implies x < -3 \\;\\text{ or }\\; x \\ge 2",
            "annotation": "Solve each inequality independently and shade both rays (open ○ at −3 left, closed ● at 2 right)."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Flipping only ONE sign in a three-part AND inequality (Half-Flip)",
        "text": "Dividing by $-2$ reflects ALL THREE parts at once, so BOTH inequality symbols must flip—and the equals bar stays attached to $-3$! Test $x = 0$: original gives $-4 < 0 \\le 6$ (TRUE ✓), which sits cleanly inside $-3 \\le x < 2$.",
        "wrongLatex": "-4 < -2x \\le 6 \\implies 2 > x \\le -3",
        "rightLatex": "-4 < -2x \\le 6 \\implies 2 > x \\ge -3 \\iff -3 \\le x < 2"
      },
      {
        "title": "Writing a compound OR answer as a broken sandwich",
        "text": "No number can be simultaneously $\\ge 2$ AND $< -3$—only AND intervals can be written as a single sandwich! Read $2 \\le x < -3$: it falsely claims $2 < -3$! Always keep OR inequalities separated by the word **or**.",
        "wrongLatex": "x < -3 \\text{ or } x \\ge 2 \\implies 2 \\le x < -3",
        "rightLatex": "x < -3 \\text{ or } x \\ge 2 \\;(\\text{must stay two separate inequalities})"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the Trap: Flipping only ONE sign in a three-part AND inequality (Half-Flip)",
      "prompt": "Look at the student work below and identify why Line 2 is wrong:",
      "lines": [
        {
          "text": "Common trap to watch for: Flipping only ONE sign in a three-part AND inequality (Half-Flip)"
        },
        {
          "latex": "-4 < -2x \\le 6 \\implies 2 > x \\le -3"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Dividing by $-2$ reflects ALL THREE parts at once, so BOTH inequality symbols must flip—and the equals bar stays attached to $-3$!",
          "correct": true
        },
        {
          "label": "The mistake is actually: writing a compound or answer as a broken sandwich.",
          "correct": false
        },
        {
          "label": "Every step shown is mathematically valid.",
          "correct": false
        }
      ],
      "counterexample": "Test $x = 0$: original gives $-4 < 0 \\le 6$ (TRUE ✓), which sits cleanly inside $-3 \\le x < 2$.",
      "fixedLatex": "-4 < -2x \\le 6 \\implies 2 > x \\ge -3 \\iff -3 \\le x < 2"
    },
    "widgets": [],
    "visual": null,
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
        "summary": "Strict words ('fewer than', 'exceeds') drop the equals bar."
      },
      "right": {
        "title": "Floor: 'At Least' / 'No Fewer Than'",
        "latex": "\\text{\"Need at least 80 to pass\"}",
        "summary": "Strict words ('fewer than', 'exceeds') drop the equals bar."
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
      "title": "Spot the Trap: Swapping 'at most' (≤) and 'at least' (≥)",
      "prompt": "Look at the student work below and identify why Line 2 is wrong:",
      "lines": [
        {
          "text": "Common trap to watch for: Swapping 'at most' (≤) and 'at least' (≥)"
        },
        {
          "latex": "\\text{\"at most 1,200\"} \\to w \\ge 1200"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "\"At most\" names the MAXIMUM ceiling—nothing over $1,200$ is allowed, so $w$ must be LESS than or equal to $1,200$.",
          "correct": true
        },
        {
          "label": "The mistake is actually: dropping the equals bar on 'at most' or 'no more than'.",
          "correct": false
        },
        {
          "label": "Every step shown is mathematically valid.",
          "correct": false
        }
      ],
      "counterexample": "Test $w = 2000$: does a $2,000$-lb load obey \"at most $1,200$ lbs\"? Definitely NOT! Test $w = 900$: $900 \\le 1200\\;\\checkmark$.",
      "fixedLatex": "\\text{\"at most 1,200\"} \\to w \\le 1200"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": true,
    "refresherId": null
  }
};
