/** Unit 0 lessons: orientation (adaptive pacing, SPR formatting, backsolving, Desmos core hacks, word deconstruction). */
import type { Lesson } from "@vdm/contracts";
import { fiveStep, lesson } from "./kit.ts";

const r = String.raw;

export const U0_LESSONS: Record<string, Lesson> = {
  "U0.S1": lesson({
    id: "U0.S1",
    minutes: 8,
    why: r`The Digital SAT Math section has two modules of 22 questions with 35 minutes each. How you do on Module 1 decides whether Module 2 is easier or harder, so a point earned early is worth more than a point chased late. Good pacing protects Module 1 first.`,
    intuition: r`Think of Module 1 as the gate and Module 2 as the room behind it. A clean Module 1 opens the harder room, where the highest scores live. Rushing wastes easy points, and lingering on one stubborn question steals time from five easier ones. Your job is to collect every point that is within reach, flag the rest, and return with whatever time remains.`,
    rule: { label: "Bank Module 1", latex: r`\frac{35\ \text{min}}{22} \approx 95\ \text{s per question}`, summary: "About 95 seconds is the average. Answer the quick ones fast, flag the slow ones, and come back." },
    steps: [
      ["First pass", "Work in order. If you do not see a path in about 20 seconds, flag the question and move on."],
      ["Eliminate", "Cross out choices that cannot be right: wrong sign, impossible size, wrong units."],
      ["Second pass", "Return to flagged questions with the time you saved. Never leave a multiple-choice question blank."]
    ],
    ex: [
      ["Pacing arithmetic", r`A module has 22 questions in 35 minutes. What is the average time per question in seconds?`, [["Convert minutes to seconds first.", r`35 \times 60 = 2100\ \text{s}`], ["Divide by the number of questions.", r`2100 \div 22 \approx 95\ \text{s}`], ["Plan for faster on easy items so the hard ones get 2 to 3 minutes."]]],
      ["Eliminate by size", r`A rectangle has area $48$ and length $8$. What is its width? Choices: A) 6  B) 40  C) 56  D) 384.`, [["Area is length times width, so width is smaller than the area when the length is above 1."], ["Choices C and D are bigger than 48: eliminate them."], ["Check the survivors: $8 \\times 6 = 48$, but $8 \\times 40 = 320$. The answer is 6."]]]
    ],
    traps: [["Sinking three minutes into one question", r`A single hard Module 1 question is worth the same as an easy one. Flag it after about 20 seconds without a plan.`, r`3\ \text{min on one question}`, r`3\ \text{easy questions in 3 min}`]],
    dbg: { prompt: "Find the first wrong line in this pacing calculation.", lines: [r`35\ \text{minutes},\ 22\ \text{questions}`, "~22 ÷ 35 ≈ 0.63 minutes per question", "~0.63 × 60 ≈ 38, so about 38 seconds per question"], err: 1, reasons: ["This division gives questions per minute", "35 minutes should be changed to hours first", "22 and 35 should be multiplied instead"], counter: "At 38 seconds each, 22 questions would take only about 14 minutes, not 35.", fixed: r`35 \div 22 \approx 1.6\ \text{min} \approx 95\ \text{s}` },
    contrast: ["Two ways to spend a module", "Rush", "", "Fast on everything, careless on the easy points.", "Bank", "", "Quick on easy items, flag the slow ones, return with saved time."],
    refresher: "REF.SAT_REF_SHEET"
  }),

  "U0.S2": lesson({
    id: "U0.S2",
    minutes: 10,
    why: r`About a quarter of the questions are student-produced responses, and the answer box is strict. A correct value typed in an unaccepted form scores zero. Learning the box rules once turns those questions into the safest points on the test.`,
    intuition: r`The box is not a calculator and does not understand math notation. It reads characters: digits, one decimal point or one slash, and a leading minus sign. Anything else, like a mixed number, a percent sign, a dollar sign, a comma, or a space, is either rejected or read as something you did not mean. A repeating decimal has to fill the whole box.`,
    rule: { label: "5 characters, 6 with a minus sign", latex: r`\tfrac{3}{2}\ \to\ 3/2\ \text{or}\ 1.5`, summary: "Type digits, one . or /, and an optional leading minus. No mixed numbers, symbols or spaces." },
    steps: [
      ["Finish the math", "Get a single value first, then decide how to write it."],
      ["Pick a clean form", "Use a fraction like 3/2 or a decimal like 1.5. A fraction can be unreduced; the box accepts 6/4."],
      ["Count characters", "At most 5, or 6 with a minus sign. Too long? Use the fraction."],
      ["Fill the box for repeating values", "Type .6666 or .6667 for 2/3, never .67."]
    ],
    ex: [
      ["A mixed-number answer", r`A solution works out to $1\tfrac{1}{2}$. How do you enter it?`, [["The box would read 1 1/2 as 11/2. Convert first.", r`1\tfrac{1}{2} = \tfrac{3}{2}`], ["Enter 3/2 or 1.5. Both are accepted."]]],
      ["A repeating decimal", r`The answer is $\tfrac{2}{3}$. Which entries are accepted?`, [["The decimal does not end, so the box must be filled.", r`\tfrac{2}{3} = 0.6666\ldots`], ["Accepted: 2/3, .6666 and .6667. Rejected: .67, which leaves the box unfilled."]]]
    ],
    traps: [["Typing a mixed number", r`A space and a whole number before a fraction changes the value: $1\ 3/4$ is read as $13/4$.`, r`1\ 3/4 \to 13/4 = 3.25`, r`7/4\ \text{or}\ 1.75`]],
    dbg: { prompt: "A student's answer is 7/4. Find the first line that goes wrong.", lines: [r`\text{answer}=\tfrac{7}{4}`, r`\tfrac{7}{4}=1\tfrac{3}{4}`, "~Type 1 3/4 in the box"], err: 2, reasons: ["A typed 1 3/4 is read as 13/4", "The box takes only decimals, so 7/4 cannot be typed", "7/4 was not reduced to lowest terms"], counter: "13/4 = 3.25, but the answer is 7/4 = 1.75.", fixed: r`7/4\ \text{or}\ 1.75` },
    refresher: "REF.SPR_RULES"
  }),

  "U0.S3": lesson({
    id: "U0.S3",
    minutes: 10,
    why: r`Many Digital SAT questions give four numeric choices or let you pick your own numbers. Backsolving and plugging in turn an unfamiliar algebra problem into arithmetic you can check in seconds, and they rescue you when you are not sure how to start.`,
    intuition: r`When the choices are numbers, one of them is already the answer, so test them instead of deriving it. Start with a middle value: the result tells you whether to go higher or lower. When the question has variables and the choices are expressions, give the variable an easy number, evaluate the stem, then evaluate each choice and keep the match. Always re-read what the question asks for before you finish.`,
    rule: { label: "Test, then read the target", summary: "Plug the choice or your own number into the stem, compare, and answer the quantity actually asked for." },
    steps: [
      ["Read the question last sentence first", "Note the exact target: the value of x, or x + 1, or the number of items."],
      ["Choose what to test", "Numeric choices: start with a middle one. Expression choices: pick an easy value for each variable."],
      ["Compare and adjust", "Too big, go lower. Too small, go higher. For expressions, keep every choice that matches the stem."],
      ["Confirm the target", "Make sure the value you report is the one the question asks for."]
    ],
    ex: [
      ["Backsolve", r`A number is multiplied by 4 and then 6 is added, giving 30. Which is the number? A) 4  B) 5  C) 6  D) 7`, [["Start with a middle choice, C = 6.", r`4(6)+6 = 30`], ["It matches, so the number is 6 (answer C).", ""]]],
      ["Plug in", r`If $a > 0$, which expression equals $\dfrac{a^2+2a}{a}$? A) $a+2$  B) $2a$  C) $a^2+2$  D) $a$`, [["Let $a = 3$. The stem is $(9+6)/3 = 5$."], ["Test choices: A gives $5$, B gives $6$, C gives $11$, D gives $3$."], ["Only A matches: $a + 2$. Check with a second value, $a = 1$: stem $3$, A $3$."]]]
    ],
    traps: [["Answering with the wrong quantity", r`Backsolving finds $x$. If the question asks for $x+1$, add 1 before you choose.`, r`x=6 \to 6`, r`x+1 = 7`]],
    dbg: { prompt: "The question asks for the value of x + 1. Find the first wrong line.", lines: [r`2x+3=15`, r`2x = 12`, r`x = 6`, "~Answer: 6"], err: 3, reasons: ["The question asks for x + 1, not x", "2x should equal 18, because 15 + 3 = 18", "x should equal 12, because 2x = 12"], counter: "With x = 6, x + 1 = 7, and 7 is the value asked for.", fixed: r`x+1=7` },
    contrast: ["Two ways to a numeric answer", "Solve", r`2x+3=15`, "Derive an expression, then compute.", "Backsolve", r`2(6)+3=15\ \checkmark`, "Test a choice and adjust."]
  }),

  "U0.S4": lesson({
    id: "U0.S4",
    minutes: 14,
    why: r`The built-in graphing calculator is allowed on every Digital SAT Math question. Used well, it solves equations, finds intersections and tests equivalent expressions in seconds. Used badly, it costs time and hides errors, so this lesson teaches the four core moves and their traps together.`,
    intuition: r`Desmos reads what you type and draws it, and every solution you want is a point you can click. An equation in one variable becomes a vertical line at its solution. Two equations become two curves that meet at the answer. A function becomes a table of outputs. Two expressions that are equal for all inputs draw on top of each other. The craft is knowing which picture matches the question.`,
    rule: { label: "Type it, read it, check it", summary: "Rename the unknown to x, type equations as printed, click the gray dots, and still check hidden holes and off-screen points." },
    steps: [
      ["Swap the variable", "Rename the unknown to x so Desmos draws it instead of showing an error."],
      ["Type as printed", "Enter equations exactly as written, then click every gray intersection dot."],
      ["Use a table", "Define the function and convert it to a table to scan outputs."],
      ["Overlap and guard", "Equivalent expressions overlap. Then factor to check for a removable hole."]
    ],
    ex: [
      ["Variable swap", r`If $4t - 9 = 15$, what is the value of $2t$?`, [["Algebra: add 9 to get $4t = 24$, so $t = 6$ and $2t = 12$."], ["Desmos path: rename t to x and type `4x-9=15`. A vertical line appears at 6."], ["Click the gray dot to read x = 6, then answer the target, 2 times 6 = 12."]]],
      ["Two curves meeting", r`The lines $y = x + 1$ and $y = -2x + 7$ intersect at $(x, y)$. What is $xy$?`, [["Algebra: $x + 1 = -2x + 7$ gives $3x = 6$, so $x = 2$ and $y = 3$."], ["Desmos path: type both lines and click the gray dot: (2, 3)."], ["The question asks for the product, so the answer is 6."]]]
    ],
    traps: [["The non-x variable", r`Typing a letter other than x, like $3p+7=19$, gives an error ("We only support implicit equations of x and y") and no graph. Renaming p to x gives the vertical line you can read.`, r`3p+7=19\ \text{(no graph)}`, r`3x+7=19\ \to\ x=4`]],
    dbg: { prompt: "A student used Desmos on 3p + 7 = 19. Find the first wrong line.", lines: ["~Type 3p + 7 = 19", "~Desmos shows an error and draws nothing", "~Guess p = 1 and move on"], err: 2, reasons: ["A guess was used instead of renaming p to x", "Desmos cannot solve equations with a variable", "p should be 19, the number alone on the right"], counter: "3(1) + 7 = 10, not 19, so p = 1 does not satisfy the equation. Typing 3x + 7 = 19 gives a graph to read, at x = 4.", fixed: r`x = 4` }
  }),

  "U0.S5": lesson({
    id: "U0.S5",
    minutes: 14,
    why: r`Word problems carry the most points per question that students lose for no mathematical reason: they answer the wrong quantity, mix up units, or reverse a phrase. A fixed five-step routine makes the translation mechanical, and you will reuse it in every modeling skill in this course.`,
    intuition: r`Read the last sentence first so you know what the answer must be. Then walk through the story and sort each number by its job: a starting amount, a rate, a multiplier, a total, or a unit that needs converting. Test one real number to see which operation connects them. Only then write the algebra, one clause per sentence. Finish by checking that your answer matches the target and makes sense.`,
    rule: { label: "Strip, Tag, Anchor, Translate, Check", summary: "Target first, label every number, test one value, translate one sentence at a time, then run the sanity gate." },
    steps: [
      ["Strip", "Read the final sentence first. Box the target quantity and its units."],
      ["Tag", "Label each number: fixed amount, rate, multiplier, total or limit, or unit trap."],
      ["Anchor", "Define variables with units and test one concrete value with plain arithmetic."],
      ["Translate", "Turn each sentence into one clause. Watch reversed order: '5 less than twice x' is 2x - 5."],
      ["Check", "Solve, then confirm the answer is the target, in the right units, and sensible."]
    ],
    ex: [
      fiveStep("Fixed fee plus rate", r`A gym charges a $40 sign-up fee and $15 per month. Marcus can spend at most $145. How many months can he afford?`, "The target is the number of months.", r`$40 is the fixed amount, $15 is the rate per month, and $145 is the limit.`, r`Try 2 months: $40 + 15(2) = 70$, so the cost is the fee plus 15 times months.`, [r`'At most' means the total cannot exceed 145.`, r`40 + 15m \le 145`], r`$m \le 7$. At 7 months the cost is exactly $145$, so 7 months and whole months only.`),
      fiveStep("Setup plus per-person", r`A caterer charges a $75 setup fee and $12 per guest. The total bill was $255. How many guests attended?`, "The target is the number of guests.", "$75 is the fixed amount, $12 is the rate per guest, $255 is the total.", r`Try 10 guests: $75 + 12(10) = 195$, so total = setup plus 12 times guests.`, [r`The bill equals 255.`, r`75 + 12g = 255`], r`$g = 15$. Check: $75 + 180 = 255$. A whole number of guests, as the story needs.`)
    ],
    traps: [["Reversing 'less than'", r`'5 less than twice a number' subtracts 5 from twice the number, not the other way round.`, r`5 - 2x`, r`2x - 5`]],
    dbg: { prompt: "Translate 'five less than twice a number'. Find the first wrong line.", lines: ["~Five less than twice a number", r`5 - 2x`, r`\text{Test } x=4:\ 5-8=-3`], err: 1, reasons: ["'Less than' flips the order: 2x comes first", "'Twice a number' should be 2 + x, not 2x", "Five should multiply the number, not 2"], counter: "Twice 4 is 8, and 5 less than 8 is 3, not -3.", fixed: r`2x - 5` },
    refresher: "REF.WORD_TRANSLATOR"
  })
};
