/** Unit 2 lessons: linear equations, lines, linear models, systems and sequences. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U2_LESSONS: Record<string, Lesson> = {
  "U2.S1": lesson({
    id: "U2.S1",
    minutes: 10,
    why: r`Linear equations, inequalities and formula rearrangements appear early and often on the Enhanced ACT. They are designed to reward clean algebra and catch three hurried mistakes: answering x instead of a target expression, dropping a negative during distribution, and forgetting to flip an inequality sign.`,
    intuition: r`Every linear equation balances two expressions like weights on a scale; whatever you do to one side, do to the other until your target stands alone. Before automatically solving for x, glance at the target expression — if the problem asks for 8x - 6 and you already have 4x - 3 = 5, scaling directly saves two steps. With inequalities, multiplying or dividing by a negative number reverses the order on the number line, so the inequality symbol must flip.`,
    rule: {
      label: "Target shortcut and inequality sign flip",
      latex: r`a < b \text{ and } c < 0 \implies ac > bc`,
      summary: "Distribute negatives across every term, flip the inequality when multiplying or dividing by a negative, and check whether the target expression is a direct multiple of the given side."
    },
    steps: [
      ["Read the target before solving", "Check whether the question asks for x or for an expression like 8x - 6 or a rearranged letter in a formula."],
      ["Clear parentheses and denominators carefully", "Multiply every term inside parentheses by the leading sign and number, including negative signs."],
      ["Isolate the variable or target", "Move variable terms to one side and constants to the other. Flip an inequality whenever you multiply or divide by a negative."],
      ["Check by substitution or split-graph", "Plug your value back into the original equation, or graph both sides in Desmos (C3) to confirm the x-coordinate of the crossing."]
    ],
    ex: [
      [
        "Expression target shortcut",
        r`If $4x - 3 = 5$, what is the value of $(8x - 6)^2$?`,
        [
          ["Notice that $8x - 6$ is exactly twice $4x - 3$.", r`8x - 6 = 2(4x - 3) = 2(5) = 10`],
          ["Square the target value.", r`(8x - 6)^2 = 10^2 = 100`],
          [r`Check by solving: $4x = 8 \Rightarrow x = 2$, and $(8(2) - 6)^2 = 10^2 = 100$.`]
        ]
      ],
      [
        "Inequality with a negative factor",
        r`Which inequality is equivalent to $-3(x - 2) \le 15$?`,
        [
          [r`Divide both sides by $-3$ and flip $\le$ to $\ge$.`, r`x - 2 \ge -5`],
          ["Add 2 to both sides.", r`x \ge -3`],
          [r`Check a boundary and interior point: $x = -3$ gives $15 \le 15$; $x = 0$ gives $6 \le 15$.`]
        ]
      ],
      [
        "Solving a literal formula for one variable",
        r`The area of a trapezoid is $A = \frac{1}{2}h(b_1 + b_2)$. Solve this formula for $b_1$ in terms of $A$, $h$ and $b_2$.`,
        [
          ["Multiply both sides by 2 and divide by $h$.", r`\frac{2A}{h} = b_1 + b_2`],
          ["Subtract $b_2$ from both sides.", r`b_1 = \frac{2A}{h} - b_2`],
          [r`Check with $h=4, b_1=3, b_2=5$: $A = 16$, and $\frac{2(16)}{4} - 5 = 8 - 5 = 3$.`]
        ]
      ]
    ],
    traps: [
      ["Forgetting to flip the inequality sign", r`Dividing $-3x \le 12$ by $-3$ yields $x \ge -4$, not $x \le -4$.`, r`-3x \le 12 \Rightarrow x \le -4`, r`-3x \le 12 \Rightarrow x \ge -4`],
      ["Dropping a negative when distributing", r`In $5 - 2(x - 4)$, the $-2$ multiplies both $x$ and $-4$, giving $+8$.`, r`5 - 2(x - 4) = 5 - 2x - 8`, r`5 - 2(x - 4) = 5 - 2x + 8 = 13 - 2x`],
      ["Answering x instead of the target expression", r`When $4x - 3 = 5$ and the prompt asks for $(8x - 6)^2$, stopping at $x = 2$ picks a distractor.`, r`x = 2`, r`(8x - 6)^2 = 100`]
    ],
    dbg: {
      prompt: "Solve 7 - 2(x - 3) = 15. Find the first line that goes wrong.",
      lines: [r`7 - 2(x - 3) = 15`, r`7 - 2x - 6 = 15`, r`1 - 2x = 15`, r`x = -7`],
      err: 1,
      reasons: ["Distributing -2 to -3 gives +6, not -6.", "You must subtract 7 from 2 before distributing.", "Dividing 14 by -2 gives +7, not -7."],
      counter: "At x = -7, 7 - 2(-7 - 3) = 7 - 2(-10) = 27, not 15; the true solution is x = -1 (7 - 2(-4) = 15).",
      fixed: r`7 - 2x + 6 = 15 \Rightarrow 13 - 2x = 15 \Rightarrow x = -1`
    },
    refresherBullets: [
      "Order of operations undoes in reverse when solving: undo addition/subtraction, then multiplication/division.",
      "Distributive property: a(b + c) = ab + ac and -(b - c) = -b + c.",
      "Every solution to an equation makes the left side equal the right side when plugged back in."
    ],
    prereqs: ["U1.S1"]
  }),

  "U2.S2": lesson({
    id: "U2.S2",
    minutes: 6,
    why: r`Line equations, slopes, intercepts and parallel or perpendicular relationships are the backbone of ACT coordinate geometry and reappear in tangent lines and linear models. Knowing how to read slope instantly from any form saves time on every graph question.`,
    intuition: r`Slope measures rise over run: how much y changes for each 1-unit step right in x. Parallel lines rise at the exact same rate, so they share the same slope. Perpendicular lines meet at a right angle, which swaps rise and run and reverses one direction — so their slopes are negative reciprocals whose product is -1. Horizontal lines have slope 0 (y = constant) and vertical lines have no finite slope (x = constant).`,
    rule: {
      label: "Slope, standard form and perpendiculars",
      latex: r`m = \frac{y_2 - y_1}{x_2 - x_1},\qquad Ax + By = C \implies m = -\frac{A}{B},\qquad m_\perp = -\frac{1}{m}`,
      summary: "Parallel lines have equal slopes; perpendicular lines have negative-reciprocal slopes. Horizontal is y = c (m = 0); vertical is x = c (vertical, no finite m)."
    },
    steps: [
      ["Extract the slope from whatever is given", "Use (y2 - y1)/(x2 - x1) for two points or a table, or solve Ax + By = C for y to read m = -A/B."],
      ["Adjust for parallel or perpendicular", "Keep m for parallel; flip the fraction AND change the sign for perpendicular."],
      ["Build the equation and check intercepts", "Use point-slope y - y1 = m(x - x1) with the given point, then confirm the x- or y-intercept (or graph in Desmos with C4)."]
    ],
    ex: [
      [
        "Perpendicular line from standard form",
        r`What is the slope-intercept equation of the line perpendicular to $3x + 4y = 12$ that passes through $(3, -2)$?`,
        [
          ["Find the slope of $3x + 4y = 12$.", r`4y = -3x + 12 \Rightarrow y = -\frac{3}{4}x + 3,\quad m = -\frac{3}{4}`],
          ["Take the negative reciprocal for the perpendicular slope.", r`m_\perp = \frac{4}{3}`],
          ["Use point-slope through $(3, -2)$ and simplify.", r`y + 2 = \frac{4}{3}(x - 3) \Rightarrow y = \frac{4}{3}x - 6`],
          [r`Check: at $x = 3$, $y = 4 - 6 = -2$.`]
        ]
      ],
      [
        "Line through two points on a curve",
        r`A line passes through the two points on the graph of $y = x^2 - 1$ where $x = 1$ and $x = 4$. What is the equation of this line?`,
        [
          ["Evaluate $y = x^2 - 1$ at $x = 1$ and $x = 4$ to get the points.", r`(1,\ 0) \text{ and } (4,\ 15)`],
          ["Compute the slope.", r`m = \frac{15 - 0}{4 - 1} = \frac{15}{3} = 5`],
          ["Write the equation using $(1, 0)$.", r`y - 0 = 5(x - 1) \Rightarrow y = 5x - 5`]
        ]
      ]
    ],
    traps: [
      ["Flipping without changing sign for perpendicular", r`Perpendicular to $m = -\frac{3}{4}$ is $+\frac{4}{3}$, not $-\frac{4}{3}$ and not $+\frac{3}{4}$.`, r`m_\perp = -\frac{4}{3}`, r`m_\perp = +\frac{4}{3}`]
    ],
    dbg: {
      prompt: "Find the slope of a line perpendicular to 2x - 5y = 10. Find the first line that goes wrong.",
      lines: [r`2x - 5y = 10`, r`-5y = -2x + 10 \Rightarrow y = \frac{2}{5}x - 2`, r`m_\perp = \frac{5}{2}`],
      err: 2,
      reasons: ["A perpendicular slope must be both flipped and negated: -5/2, not +5/2.", "Solving for y should give y = -2/5 x + 2.", "Perpendicular lines have the same slope, 2/5."],
      counter: "The product of perpendicular slopes must equal -1, but (2/5)(5/2) = +1 instead of -1.",
      fixed: r`m_\perp = -\frac{5}{2}`
    },
    contrast: [
      "Parallel vs. perpendicular slopes",
      "Parallel to y = (2/3)x + 1",
      r`m_\parallel = \frac{2}{3}`,
      "Same rise over run: lines never meet and share identical slopes.",
      "Perpendicular to y = (2/3)x + 1",
      r`m_\perp = -\frac{3}{2}`,
      "Reciprocal AND opposite sign: (2/3)(-3/2) = -1 so they meet at 90 degrees."
    ],
    refresherBullets: [
      "Slope-intercept form y = mx + b shows slope m and y-intercept (0, b).",
      "The x-intercept occurs where y = 0; the y-intercept occurs where x = 0.",
      "A vertical line x = c has no finite slope; a horizontal line y = c has slope 0."
    ],
    prereqs: ["U2.S1"]
  }),

  "U2.S3": lesson({
    id: "U2.S3",
    minutes: 6,
    why: r`Linear word setups — flat fee plus per-unit rate, minimum whole periods to hit a goal, and tiered or overtime pay — are staple Integrating Essential Skills items. The Ask · Pull · Build · Check routine keeps the flat fee and rate in their proper slots.`,
    intuition: r`In any linear model $y = b + mx$, the constant $b$ is the one-time starting value (when $x = 0$) and the slope $m$ is the recurring "per" rate (dollars per hour, pages per day). In a tiered or overtime schedule, split the input into two separate buckets: pay the first bucket at the base rate, and apply the higher rate only to the hours or units strictly above the threshold.`,
    rule: {
      label: "Fixed amount plus recurring rate",
      latex: r`\text{total} = \text{fixed start} + (\text{rate})\cdot(\text{units})`,
      summary: "Attach the variable only to the recurring 'per' rate, never to the one-time fee, and split tiered or overtime hours at the cutoff before multiplying."
    },
    steps: [
      ["Ask for the exact target and rounding rule", "Check whether you need an equation, a total dollar amount, or the minimum whole number of weeks (which rounds UP)."],
      ["Pull the fixed amount, rate and units", "Tag the one-time number as the constant and the 'per' number as the slope. Match units before building."],
      ["Build and check against the story", "For overtime/tiered models, calculate base hours plus excess hours separately, then test your answer in the story."]
    ],
    ex: [
      [
        "Minimum whole weeks to reach a goal",
        r`Devon already has 45 dollars saved and adds 18 dollars at the end of each week. What is the minimum number of full weeks until Devon has at least 200 dollars?`,
        [
          ["Ask: minimum whole number of weeks $w$ to have at least 200 dollars."],
          ["Pull: fixed start 45 dollars, rate 18 dollars per week, target 200 dollars."],
          ["Build and solve the inequality.", r`45 + 18w \ge 200 \Rightarrow 18w \ge 155 \Rightarrow w \ge \frac{155}{18} \approx 8.61`],
          [r`Round UP to the next whole week and check: after 8 weeks he has $45 + 144 = 189 < 200$; after 9 weeks he has $45 + 162 = 207 \ge 200$.`, r`w = 9`]
        ]
      ],
      [
        "Tiered / overtime pay",
        r`A technician earns 16 dollars per hour for the first 40 hours worked in a week and 24 dollars per hour for each hour over 40. How many dollars does she earn in a 46-hour week?`,
        [
          ["Ask: total pay in dollars for 46 hours."],
          ["Pull: first 40 hours at 16 dollars/hr; overtime hours $= 46 - 40 = 6$ hours at 24 dollars/hr."],
          ["Build the two-bucket sum.", r`40(16) + 6(24) = 640 + 144 = 784`],
          [r`Check: 784 dollars is slightly more than $46 \times 16 = 736$ because 6 hours earned an extra 8 dollars each ($736 + 48 = 784$).`]
        ]
      ]
    ],
    traps: [
      ["Swapping the fixed amount and the rate", r`Writing $45w + 18 = 200$ puts the starting balance on the variable instead of the weekly deposit.`, r`45w + 18 = 200`, r`45 + 18w = 200`],
      ["Applying the overtime rate to all hours", r`Multiplying all 46 hours by 24 dollars ignores that the first 40 hours pay 16 dollars/hr.`, r`46 \cdot 24 = 1104`, r`40(16) + 6(24) = 784`]
    ],
    dbg: {
      prompt: "A bike rental charges 12 dollars up front plus 5 dollars per hour. How many hours can you rent for 47 dollars? Find the first line that goes wrong.",
      lines: [r`12h + 5 = 47`, r`12h = 42`, r`h = 3.5`],
      err: 0,
      reasons: ["The 5 dollars per hour multiplies h and the 12-dollar flat fee is the constant: 12 + 5h = 47.", "Subtracting 5 from 47 gives 52, not 42.", "Hours cannot be solved with a linear equation."],
      counter: "With 12 + 5h = 47, 5h = 35 gives h = 7 hours (12 + 5(7) = 47), whereas 3.5 hours only costs 12 + 17.50 = 29.50.",
      fixed: r`12 + 5h = 47 \Rightarrow 5h = 35 \Rightarrow h = 7`
    },
    contrast: [
      "Flat fee vs. overtime threshold",
      "Single rate: 12 + 5h",
      r`C(7) = 12 + 5(7) = 47`,
      "One flat fee (12) plus one constant slope (5) across every hour.",
      "Tiered rate: cutoff at 40 hr",
      r`P(46) = 40(16) + (46-40)(24) = 784`,
      "The second rate applies only to hours beyond 40, not to all 46 hours."
    ],
    prereqs: ["U2.S1", "U1.S4"]
  }),

  "U2.S4": lesson({
    id: "U2.S4",
    minutes: 10,
    why: r`Systems of equations average 1.5 items per Enhanced ACT form. They include algebraic elimination, word problems with two unknowns, and parameter conditions for zero or infinitely many solutions. When a question asks for a combination like x + y, look for a way to get it directly.`,
    intuition: r`A linear system asks where two lines meet.

Lines with different slopes cross once: 1 solution.

Parallel distinct lines have the same slope but different y-intercepts, so they never cross: 0 solutions.

Identical lines have the same slope and the same intercept, so every point on the line works: infinitely many solutions.

You can also tell the cases apart by comparing the ratios of coefficients $a_1/a_2$, $b_1/b_2$ and $c_1/c_2$. If the first two are not equal, there is 1 solution. If only the first two are equal, there are 0. If all three are equal, there are infinitely many.`,
    rule: {
      label: "System solution counts",
      latex: r`\text{No solution: } \frac{a_1}{a_2} = \frac{b_1}{b_2} \neq \frac{c_1}{c_2},\qquad \text{Infinite: } \frac{a_1}{a_2} = \frac{b_1}{b_2} = \frac{c_1}{c_2}`,
      summary: "Same slope and different intercept gives 0 solutions; same slope and same intercept gives infinitely many. Add or subtract equations directly when asked for x + y or 2x - y."
    },
    steps: [
      ["Ask whether a direct combination works", "If asked for x + y or x - y, test adding or subtracting the two equations before solving for each variable separately."],
      ["Pull two equations from word problems", "Choose clear letters, such as a for adult and s for student. Write one count equation and one value or total equation."],
      ["Build elimination or compare ratios", "Multiply one or both equations to cancel a variable, or check a1/a2 = b1/b2 for 0 vs. infinite solutions (and test parameters with a Desmos slider, C5)."],
      ["Check in both equations", "Substitute (x, y) into both original equations to catch any arithmetic mistake."]
    ],
    ex: [
      [
        "Direct combination shortcut",
        r`If $2x + 3y = 17$ and $3x + 2y = 18$, what is the value of $x + y$?`,
        [
          ["Ask: the value of $x + y$, not $x$ or $y$ separately."],
          ["Add the two equations straight down.", r`5x + 5y = 35`],
          ["Divide every term by 5.", r`x + y = 7`],
          ["Check: solving gives $x = 4, y = 3$, and $4 + 3 = 7$."]
        ]
      ],
      [
        "Two-unknown word system",
        r`A theater sells adult tickets for 12 dollars and student tickets for 7 dollars. In one show, 30 tickets were sold for a total of 285 dollars. How many adult tickets were sold?`,
        [
          ["Ask: number of adult tickets, $a$."],
          ["Pull: $a + s = 30$ tickets, and $12a + 7s = 285$ dollars."],
          ["Build by substituting $s = 30 - a$ into the dollar equation.", r`12a + 7(30 - a) = 285 \Rightarrow 5a + 210 = 285 \Rightarrow 5a = 75 \Rightarrow a = 15`],
          ["Check: $s = 15$, and $15(12) + 15(7) = 180 + 105 = 285$ dollars."]
        ]
      ],
      [
        "Parameter for no solution",
        r`For what value of $k$ does the system $kx + 6y = 12$ and $2x + 3y = 5$ have no solution?`,
        [
          ["Set the x- and y-coefficient ratios equal so the slopes match.", r`\frac{k}{2} = \frac{6}{3} = 2 \Rightarrow k = 4`],
          [r`Check the constant ratio: $\frac{12}{5} \neq 2$, so the lines are parallel and distinct (0 solutions).`]
        ]
      ]
    ],
    traps: [
      ["Swapping no solution and infinitely many solutions", r`Equal slopes with different constants ($4x+6y=12$ vs $4x+6y=10$) means 0 solutions; identical equations means infinitely many.`, r`0x = 2 \Rightarrow \text{infinitely many}`, r`0x = 2 \Rightarrow \text{no solution};\ 0 = 0 \Rightarrow \text{infinitely many}`],
      ["Solving for x when asked for x + y", r`Finding $x = 4$ and stopping misses the target $x + y = 7$.`, r`x = 4`, r`x + y = 7`]
    ],
    dbg: {
      prompt: "For what value of k does the system 2x + 3y = 6 and 4x + ky = 12 have no solution? Find the first line that goes wrong.",
      lines: [r`\frac{4}{2} = \frac{k}{3} \Rightarrow k = 6`, r`\text{With } k=6,\ \text{both lines have slope } -\frac{2}{3}`, "~So k = 6 gives no solution"],
      err: 2,
      reasons: ["With k = 6, the constant ratio 12/6 also equals 2, making both equations the exact same line (infinitely many solutions, not no solution).", "The ratio should be 2/4 = k/3, giving k = 1.5.", "Two lines with slope -2/3 always intersect once."],
      counter: "At k = 6, 4x + 6y = 12 is 2 times (2x + 3y = 6), so (3, 0) and (0, 2) both satisfy both equations.",
      fixed: r`\frac{4}{2}=\frac{6}{3}=\frac{12}{6} \implies \text{infinitely many solutions (no value of }k\text{ gives 0)}`
    },
    prereqs: ["U2.S1"]
  }),

  "U2.S5": lesson({
    id: "U2.S5",
    minutes: 6,
    why: r`Arithmetic and geometric sequences appear about once per Enhanced ACT form. Students know the idea of adding a constant step or multiplying by a constant ratio, yet routinely slip by one step — multiplying by n instead of n - 1.`,
    intuition: r`Count the JUMPS between terms, not the terms themselves. Going from the 1st term to the 12th term takes 11 jumps, and going from the 3rd term to the 8th term takes $8 - 3 = 5$ jumps. In an arithmetic sequence each jump adds $d$; in a geometric sequence each jump multiplies by $r$. For the sum of an arithmetic list, pair the first and last terms to get the average term, then multiply by how many terms there are.`,
    rule: {
      label: "Arithmetic and geometric terms & sums",
      latex: r`a_n = a_1 + (n-1)d,\quad S_n = \frac{n(a_1 + a_n)}{2};\qquad g_n = g_1 r^{n-1},\quad G_n = g_1\frac{1 - r^n}{1 - r}`,
      summary: "The number of steps between term j and term k is k - j, so term n uses n - 1 steps from term 1."
    },
    steps: [
      ["Identify arithmetic (+d) vs. geometric (×r)", "Check whether consecutive differences or consecutive ratios stay constant."],
      ["Count the steps (k - j)", "Find d = (a_k - a_j)/(k - j) for arithmetic, or r^(k - j) = g_k / g_j for geometric."],
      ["Apply the term or sum formula and check", "Compute the target term or sum, or verify a short list with a calculator table (C7)."]
    ],
    ex: [
      [
        "Arithmetic term from two other terms",
        r`In an arithmetic sequence, the 3rd term is $11$ and the 8th term is $31$. What is the 12th term?`,
        [
          ["Count steps from term 3 to term 8: $8 - 3 = 5$ steps.", r`5d = 31 - 11 = 20 \Rightarrow d = 4`],
          ["Step forward 4 more times from term 8 to term 12.", r`a_{12} = 31 + 4(4) = 47`],
          ["Check from $a_1$: $a_1 = 11 - 2(4) = 3$, and $a_{12} = 3 + 11(4) = 47$."]
        ]
      ],
      [
        "Arithmetic sum and finite geometric sum",
        r`Find the sum of the first 20 positive integers, and find the sum of the geometric series $3 + 6 + 12 + 24 + 48$.`,
        [
          [r`For $1 + 2 + \dots + 20$, pair first and last terms.`, r`S_{20} = \frac{20(1 + 20)}{2} = 10(21) = 210`],
          ["For $3 + 6 + 12 + 24 + 48$, $g_1 = 3$, $r = 2$, $n = 5$.", r`G_5 = 3\cdot\frac{2^5 - 1}{2 - 1} = 3(31) = 93`],
          ["Check directly: $3 + 6 + 12 + 24 + 48 = 93$."]
        ]
      ]
    ],
    traps: [
      ["Using n steps instead of n - 1 steps", r`Starting at $a_1 = 3$ with $d = 4$, the 12th term is $3 + 11(4) = 47$, not $3 + 12(4) = 51$.`, r`a_{12} = 3 + 12(4) = 51`, r`a_{12} = 3 + (12-1)(4) = 47`]
    ],
    dbg: {
      prompt: "An arithmetic sequence starts at a1 = 5 with common difference d = 3. Find a10. Find the first line that goes wrong.",
      lines: [r`a_1 = 5,\quad d = 3`, r`a_{10} = 5 + 10(3)`, r`a_{10} = 35`],
      err: 1,
      reasons: ["From term 1 to term 10 there are 10 - 1 = 9 steps, so a10 = 5 + 9(3) = 32.", "The common difference should be multiplied by 5 instead of 10.", "Arithmetic sequences multiply by 3 instead of adding 3."],
      counter: "Listing terms gives 5, 8, 11, 14, 17, 20, 23, 26, 29, 32 — the 10th term is 32, not 35.",
      fixed: r`a_{10} = 5 + (10 - 1)(3) = 32`
    },
    contrast: [
      "Arithmetic vs. geometric growth",
      "Arithmetic (+4 each step)",
      r`a_5 = 3 + 4(4) = 19`,
      "Repeated addition gives linear growth: 3, 7, 11, 15, 19.",
      "Geometric (×2 each step)",
      r`g_5 = 3 \cdot 2^4 = 48`,
      "Repeated multiplication gives exponential growth: 3, 6, 12, 24, 48."
    ],
    prereqs: ["U2.S1"]
  })
};
