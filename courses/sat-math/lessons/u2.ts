/** Unit 2 lessons: systems of equations and inequalities, and choosing a method. */
import type { Lesson } from "@vdm/contracts";
import { fiveStep, lesson } from "./kit.ts";

const r = String.raw;

export const U2_LESSONS: Record<string, Lesson> = {
  "U2.S1": lesson({
    id: "U2.S1",
    minutes: 14,
    why: r`Systems of two linear equations show up in every Digital SAT Math section, and they are quick points when you pick the right method. Elimination and substitution work in a few lines, and a graph or bracket regression confirms the answer when the numbers are awkward.`,
    intuition: r`A solution of a system is a pair of numbers that makes both equations true at once, which on a graph is the single point where the two lines cross. To find it by hand, you either add or subtract the equations so one variable cancels, or you rewrite one equation for a variable and substitute it into the other. Either way, finish by reading which coordinate the question wants.`,
    rule: { label: "Eliminate or substitute", latex: r`\begin{cases}x+y=7\\3x-y=5\end{cases}\Rightarrow 4x=12`, summary: "Cancel a variable by adding or subtracting, or substitute one equation into the other. Then answer the quantity asked." },
    steps: [
      ["Line up the equations", "Write both as Ax + By = C, so matching terms sit in columns."],
      ["Cancel a variable", "Add or subtract the equations, scaling first if needed."],
      ["Back-substitute", "Put the value into either equation to find the other variable."],
      ["Answer the target", "The question may want x, y, or an expression like x - y."]
    ],
    ex: [
      ["Elimination", r`If $x + y = 7$ and $3x - y = 5$, what is the value of $x - y$?`, [["Add the equations to cancel y.", r`4x = 12 \Rightarrow x = 3`], ["Substitute: $3 + y = 7$, so $y = 4$."], ["Desmos path: type `[a+b,3a-b]~[7,5]` for the bracket regression, or graph both lines and click the gray dot."], ["The target is $x - y = 3 - 4 = -1$."]]],
      ["Substitution", r`In the system $y = 2x - 1$ and $3x + y = 14$, what is the value of $y$?`, [["Substitute the first into the second.", r`3x + (2x - 1) = 14 \Rightarrow 5x = 15`], ["So $x = 3$ and $y = 2(3) - 1 = 5$."], ["The question asks for y, not x: the answer is 5."]]]
    ],
    traps: [["Reporting the wrong coordinate", r`The solution is a pair, but the question may ask for only one number or for a combination.`, r`(3, 5)\ \Rightarrow\ \text{answer }3`, r`\text{asked for }y \Rightarrow 5`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`x+y=7`, r`3x-y=5`, r`4x=2`, r`x=0.5`], err: 2, reasons: ["7 + 5 is 12, not 2", "The y terms do not cancel", "The equations should be subtracted"], counter: "If x = 0.5 then y = 6.5, and 3(0.5) - 6.5 = -5, not 5.", fixed: r`4x=12` },
    contrast: ["Two routes to the same point", "Eliminate", r`4x=12`, "Add or subtract so one variable cancels.", "Substitute", r`3x+(2x-1)=14`, "Replace a variable that is already isolated."],
    refresher: "REF.DESMOS_HACKS"
  }),

  "U2.S2": lesson({
    id: "U2.S2",
    minutes: 16,
    why: r`Count-and-value problems, such as tickets, coins and mixtures, are classic two-equation word problems. One equation counts the items and the other adds their values, and the 5-step routine keeps the two from getting tangled.`,
    intuition: r`Whenever a story gives a total number of things and a total amount of something else, there are two unknowns and two facts. The first fact counts items: how many of type one plus how many of type two. The second fact adds a rate times a count for each type. Write both, solve with elimination or substitution, and check both facts against your answer.`,
    rule: { label: "Count equation and value equation", latex: r`a + c = N,\quad pa + qc = V`, summary: "One equation for the number of items, one for the total value. Solve the pair and check both." },
    steps: [
      ["Strip and tag", "Target first. Tag counts, per-item values, and totals."],
      ["Define variables", "One letter per type, with units."],
      ["Write both equations", "Count equation, then value equation."],
      ["Solve and check", "Eliminate or substitute, then test both facts."]
    ],
    ex: [
      fiveStep("Tickets", r`A theater sold 40 tickets: adult tickets for $12 and child tickets for $7. The total was $380. How many adult tickets were sold?`, "The target is the number of adult tickets.", "40 is the count total, $12 and $7 are per-ticket values, $380 is the value total.", r`Try 20 and 20: $12(20) + 7(20) = 380$, so value equals price times count for each type.`, [r`a adult tickets, c child tickets.`, r`a + c = 40,\quad 12a + 7c = 380`], r`Substituting $c = 40 - a$ gives $5a = 100$, so $a = 20$. Check: $20 + 20 = 40$ and $240 + 140 = 380$.`),
      fiveStep("Mixture", r`A chemist mixes a 2% salt solution with a 6% salt solution to get 8 liters of a 5% solution. How many liters of the 6% solution are needed?`, "The target is liters of the 6% solution.", "8 liters is the count total, 2% and 6% are per-liter rates, and 5% of 8 liters is the total salt.", r`Try 4 liters of each: salt $= 0.02(4) + 0.06(4) = 0.32$, so salt = rate times liters.`, [r`a liters of 2%, b liters of 6%.`, r`a + b = 8,\quad 0.02a + 0.06b = 0.4`], r`With $a = 8 - b$: $0.16 + 0.04b = 0.4$, so $b = 6$ and $a = 2$. Check: $0.04 + 0.36 = 0.40$.`)
    ],
    traps: [["Using the same variable for both counts", r`If a single letter stands for two different quantities, the equations cannot be solved. Name each type.`, r`x+x=40`, r`a+c=40`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`a+c=40`, r`12a+7(40-a)=380`, r`12a+280-a=380`, r`11a=100`], err: 2, reasons: ["7(40 - a) is 280 - 7a: the 7 multiplies the a as well", "The count equation should be 12a + 7c = 40", "The 380 should be divided by 7"], counter: "With a = 20 the correct value is 12(20) + 7(20) = 380, but 12(20) + 280 - 20 = 500.", fixed: r`5a+280=380` },
    contrast: ["Count versus value", "Count equation", r`a+c=40`, "Adds the number of items. No prices appear.", "Value equation", r`12a+7c=380`, "Adds price times count. Dollars appear."],
    refresher: "REF.WORD_TRANSLATOR"
  }),

  "U2.S3": lesson({
    id: "U2.S3",
    minutes: 14,
    why: r`When a constant k is left unknown in a linear system, the SAT is asking when the two lines are parallel or the same. That is a ratio check, fast by hand and easy to see with a slider, and it shows up among the harder Module 2 questions.`,
    intuition: r`Two lines are parallel when they have the same slope but different intercepts, so the system has no solution. They are the same line when one equation is a multiple of the other, so every point is a solution. In standard form, compare the coefficients in the same order: x with x, y with y, constant with constant. Keep the order consistent, because flipping one ratio is the most common slip.`,
    rule: { label: "Compare the ratios", latex: r`\frac{a_1}{a_2}=\frac{b_1}{b_2}\ne\frac{c_1}{c_2}\ \text{none};\quad \frac{a_1}{a_2}=\frac{b_1}{b_2}=\frac{c_1}{c_2}\ \text{infinite}`, summary: "Same x and y ratios but a different constant ratio: no solution. All three ratios equal: infinitely many." },
    steps: [
      ["Line up the equations", "Write both as ax + by = c with matching order."],
      ["Match the x and y ratios", "Set the coefficient ratios equal and solve for k."],
      ["Check the constants", "Equal constant ratio means infinite; different means none."]
    ],
    ex: [
      ["No solution", r`For what value of $k$ does the system $3x + ky = 9$, $6x + 4y = 20$ have no solution?`, [["Match the x and y ratios.", r`\frac{3}{6} = \frac{k}{4} \Rightarrow k = 2`], ["Check the constants: $9/20 \\ne 1/2$, so the lines are parallel and distinct."], ["Desmos path: add a slider for k and sweep until the lines are parallel (Hack Card H10A)."]]],
      ["Infinitely many", r`The system $5x - 2y = 10$ and $15x - 6y = c$ has infinitely many solutions. What is $c$?`, [["The second equation must be 3 times the first.", r`15x - 6y = 30`], ["So $c = 30$. Any other value gives parallel lines and no solution."]]]
    ],
    traps: [["Flipping one ratio", r`If you put the x coefficient of one equation over the other for x but invert it for y, the ratios will not agree.`, r`\frac{3}{6}=\frac{4}{k}`, r`\frac{3}{6}=\frac{k}{4}`]],
    dbg: { prompt: "Find the first wrong line for 'no solution': 3x + ky = 9 and 6x + 4y = 20.", lines: [r`\tfrac{3}{6}=\tfrac{4}{k}`, r`3k=24`, r`k=8`], err: 0, reasons: ["The y ratio is upside down relative to the x ratio", "The equations should be subtracted first", "k should be set to 0"], counter: "With k = 8 the first equation is 3x + 8y = 9, which has slope -3/8, while the second has slope -3/2: not parallel.", fixed: r`\tfrac{3}{6}=\tfrac{k}{4}` }
  }),

  "U2.S4": lesson({
    id: "U2.S4",
    minutes: 16,
    why: r`Systems of inequalities describe feasible regions, the set of choices that meet every limit at once. The SAT asks which point is allowed or which quadrant the region reaches, and word versions add the hidden limit that counts cannot be negative.`,
    intuition: r`Each inequality shades one side of its boundary line, and the solution set of the system is where all the shading overlaps. A point is a solution only if it satisfies every inequality, so you can test candidate points one inequality at a time. In word problems, counts of people or items also have to be zero or more, which can cut the region down to the first quadrant.`,
    rule: { label: "All at once", summary: "A point solves the system only if it satisfies every inequality. Counts are also at least zero." },
    steps: [
      ["Strip and tag", "Mark each limit as at most, at least, or a total."],
      ["Write each inequality", "One inequality per limit, plus the hidden count restrictions."],
      ["Test points", "Substitute a candidate into every inequality."],
      ["Read the region", "Check which quadrant or intersection the question needs."]
    ],
    ex: [
      ["Which point works", r`Which point is a solution to both $y > 2x - 1$ and $y \le -x + 5$? A) $(0, 6)$  B) $(3, 1)$  C) $(1, 3)$  D) $(2, 4)$`, [["Test A: $6 > -1$ is true, but $6 \\le 5$ is false."], ["Test B: $1 > 5$ is false."], ["Test C: $3 > 1$ and $3 \\le 4$ are both true."], ["Test D: $4 > 3$ is true, but $4 \\le 3$ is false. The answer is C."]]],
      fiveStep("Ticket limits", r`A theater sells student tickets at $5 and adult tickets at $10. It sells at most 120 tickets and needs revenue of at least $800. Which pair $(s, a)$ meets both conditions: $(40, 60)$ or $(90, 50)$?`, "The target is which pair satisfies both limits.", "120 is a total limit (at most), $800 is a revenue floor (at least), $5 and $10 are per-ticket values.", r`Try $(40, 60)$: $5(40) + 10(60) = 800$, so revenue is 5s plus 10a.`, [r`'At most 120' and 'at least 800'.`, r`s + a \le 120,\quad 5s + 10a \ge 800,\quad s \ge 0,\ a \ge 0`], r`$(40, 60)$: $100 \le 120$ and $800 \ge 800$, so it works. $(90, 50)$: $140 > 120$, so it breaks the ticket limit.`)
    ],
    traps: [["Forgetting that counts cannot be negative", r`A region may reach negative values on paper, but numbers of tickets cannot be negative.`, r`s<0\ \text{allowed}`, r`s\ge0,\ a\ge0`]],
    dbg: { prompt: "Is (3, 1) a solution of the system? Find the first wrong line.", lines: [r`y>2x-1,\ y\le-x+5`, "~Test y > 2x - 1: is 1 > 2(3) - 1?", r`1>5\ \text{is false}`, "~So (3, 1) is a solution"], err: 3, reasons: ["A point must make both inequalities true", "The test should use x = 1 and y = 3", "2(3) - 1 is 4, so the test should be 1 > 4"], counter: "(3, 1) fails y > 2x - 1 because 1 is not greater than 5.", fixed: r`\text{(3, 1) is not a solution}` }
  }),

  "U2.S5": lesson({
    id: "U2.S5",
    minutes: 12,
    why: r`There are four ways to solve a system: eliminate, substitute, graph, or run a bracket regression. Choosing the fastest takes two seconds and decides whether a Module 2 question costs 20 seconds or two minutes, so this lesson trains the choice, not the algebra.`,
    intuition: r`Look at the coefficients before you touch anything. If a variable already has opposite or equal coefficients, add or subtract. If one equation is already solved for a variable, substitute. If the numbers are messy but the system is small, let Desmos do the work with a bracket regression or a graph. Spend the two seconds up front: the wrong method costs far more than the thinking.`,
    rule: { label: "Pick by the coefficients", summary: "Matching coefficients: eliminate. Solved for a variable: substitute. Messy numbers: bracket regression or graph." },
    steps: [
      ["Scan the coefficients", "Look for matching or opposite terms, or an equation already solved for a variable."],
      ["Choose", "Eliminate, substitute, or hand the system to Desmos."],
      ["Run it and check", "Substitute the answer into one original equation."]
    ],
    ex: [
      ["Eliminate by hand", r`If $2x + 3y = 12$ and $2x - y = 4$, what is the value of $xy$?`, [["The x terms match, so subtract the second from the first.", r`4y = 8 \Rightarrow y = 2`], ["Then $2x - 2 = 4$ gives $x = 3$, so $xy = 6$."], ["By hand takes about 15 seconds; typing and reading takes longer."]]],
      ["Messy numbers", r`If $7a + 13b = 100$ and $11a - 5b = 30$, what is $a + b$?`, [["Elimination here means multiplying by 5 and 13: slow."], ["Desmos path: type `[7a+13b,11a-5b]~[100,30]` and read a = 5, b = 5 (Hack Card H8)."], ["Check: $35 + 65 = 100$ and $55 - 25 = 30$. The answer is $a + b = 10$."]]]
    ],
    traps: [["Reaching for Desmos on an easy system", r`Typing two equations and reading a dot can take longer than one line of elimination.`, r`\text{type, zoom, read}`, r`2x=8,\ x=4`]],
    dbg: { prompt: "Find the first line that wastes time on x + y = 7 and x - y = 1.", lines: ["~x + y = 7 and x - y = 1", "~Type both lines into Desmos", "~Click the dot: (4, 3)"], err: 1, reasons: ["Adding the equations takes one line: 2x = 8", "Desmos cannot graph two lines at once", "Both lines must be solved for y before typing"], counter: "By hand: 2x = 8, x = 4, y = 3 in one line, versus two entries plus a dot.", fixed: r`2x=8` },
    contrast: ["Choose the method", "Eliminate or substitute", r`2x=8`, "Few terms, matching coefficients, or one variable already isolated.", "Desmos bracket", r`[7a+13b,11a-5b]\sim[100,30]`, "Messy coefficients with a small system."]
  })
};
