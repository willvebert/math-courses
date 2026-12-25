/** Unit 0 lessons: test craft. Attempt plan, back-solving and picking numbers, the word-problem routine, and calculator set-up. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U0_LESSONS: Record<string, Lesson> = {
  "U0.S1": lesson({
    id: "U0.S1",
    minutes: 10,
    why: r`The Math test gives you 45 questions in 50 minutes, and 41 of them count. A wrong answer costs nothing, so you should answer every question, even with a guess. What you must decide is which questions deserve your time. Your target score and your accuracy tell you how many to work carefully and how many to guess on purpose.`,
    intuition: r`Suppose you need 23 of the 41 scored questions right. When you take your time on a question, you get it right about 80% of the time.

Start with guessing. Each question has four choices, so a blind guess is right one time in four. Each guess earns 0.25 of a point on average. Guessing on all 41 would earn about:

$0.25 \cdot 41 = 10.25$ points

You need $23 - 10.25 = 12.75$ more.

If you work on a question instead of guessing, it earns 0.80 of a point on average instead of 0.25. That is a gain of 0.55 for each question you work. So divide:

$12.75 \div 0.55 \approx 23.2$

Round up. Work on 24 questions and guess on the other $41 - 24 = 17$. Check the plan:

$24(0.80) + 17(0.25) = 23.45$

That is just above 23. These are averages, so a real score can come out a little higher or lower.

Why not work on all 45? You have 50 minutes, so you would get about 67 seconds for each one. That is not enough time to be accurate on the harder ones. When you decide in advance to guess on some, every question you do work on gets more time, and your accuracy goes up.

The plan finds the smallest number of questions you need to work on. Spend your time there.`,
    rule: { label: "Attempt plan", latex: r`k=\left\lceil \dfrac{r-0.25\,n}{a-0.25}\right\rceil`, summary: "Work on, or attempt, $k$ questions and guess on the other $41 - k$. Here $r$ is the **raw score** you need (the number of scored questions right), $a$ is your accuracy on the questions you attempt, written as a decimal, and $n = 41$ is the number of scored questions. The marks $\\lceil\\ \\rceil$ mean \"round up to the next whole number.\"" },
    steps: [
      ["Pick a raw target", "Use the score table to find the raw score that gives your target scale score. The scale score is the 1 to 36 score that the ACT reports."],
      ["Estimate your accuracy", "Use your accuracy on the questions you attempt, not on the whole test. Take it from timed practice sets, and use 0.6 if you have no data yet."],
      ["Compute k", "Apply the formula and round up. This is the smallest number of questions that reaches your target on average."],
      ["Add a cushion and find your time", "The formula lands on the target only on average, so about half the time you would fall short. Work on 3 more questions than $k$, and guess on 3 fewer. Then divide 50 minutes by the number of questions you will really work on. That is your time per question."],
      ["Choose what to guess", "Guess on the late questions in the topics where your accuracy is lowest. Mark them and answer the rest. Fill in a bubble for every blank before time runs out."]
    ],
    ex: [
      ["Plan for a raw target of 25", r`A student needs 25 of the 41 scored questions right and answers about 85% of the questions she attempts correctly. How many questions should she attempt, and how many should she guess on?`, [
        ["Guessing already earns points: 41 guesses would earn about 10.25.", r`0.25 \cdot 41 = 10.25`],
        ["The attempted questions must supply the remaining points, and each one earns 0.85 - 0.25 = 0.60 more than a guess would.", r`\dfrac{25 - 10.25}{0.85 - 0.25} = \dfrac{14.75}{0.60} \approx 24.6`],
        ["Round up to the next whole question.", r`k = 25`],
        ["Guess on the other questions.", r`41 - 25 = 16`]
      ], r`k=\left\lceil \dfrac{r-0.25n}{a-0.25}\right\rceil`],
      ["Lower accuracy means more attempts", r`A student needs a raw score of 20 and gets about 60% of the questions she attempts right. How many questions should she attempt?`, [
        ["Subtract what blind guessing earns from the target.", r`20 - 10.25 = 9.75`],
        ["Divide by how much better than a guess she is on the questions she attempts.", r`\dfrac{9.75}{0.60 - 0.25} = \dfrac{9.75}{0.35} \approx 27.9`],
        ["Round up.", r`k = 28`]
      ]]
    ],
    traps: [
      ["Dividing by accuracy instead of the edge over a guess", r`The denominator is $a - 0.25$, which is how much better than a blind guess you are. Dividing by $a$ alone makes the plan look easier than it is.`, r`\dfrac{25-10.25}{0.85} \approx 17.4`, r`\dfrac{25-10.25}{0.60} \approx 24.6`],
      ["Leaving questions blank", r`A blank earns nothing. A guess earns a quarter of a point on average, and there is no penalty, so every planned guess still needs a bubble filled in.`, r`0 \text{ points for a blank}`, r`0.25 \text{ points per guess}`]
    ],
    dbg: {
      prompt: "A student wants 25 correct, with 85% accuracy on the questions she attempts. Find the first line that goes wrong.",
      lines: [r`k=\left\lceil \dfrac{r-0.25n}{a-0.25}\right\rceil`, r`r=25,\ a=0.85,\ n=41`, r`k=\left\lceil \dfrac{25-10.25}{0.85}\right\rceil`, r`k = \lceil 17.35 \rceil = 18`],
      err: 2,
      reasons: ["The denominator should be a - 0.25 = 0.60, the edge over a guess, not a.", "The numerator should add 10.25 instead of subtracting it.", "The result should be rounded down instead of up."],
      counter: "Attempting 18 questions at 85% earns about 15.3 points, and guessing the other 23 earns about 5.75, a total near 21, which is short of 25.",
      fixed: r`k=\left\lceil \dfrac{14.75}{0.60} \right\rceil = 25`
    },
    contrast: ["Two ways to spend 50 minutes", "Rush everything", r`\dfrac{50\ \text{min}}{45} \approx 67\ \text{s}`, "About a minute per question, careless on the questions you could have gotten right.", "Plan the attempts", r`\dfrac{3000\ \text{s}}{27.4} \approx 109\ \text{s}`, "About two minutes on each question you attempt, and a deliberate guess on the rest."],
    prereqs: []
  }),

  "U0.S2": lesson({
    id: "U0.S2",
    minutes: 10,
    why: r`Many questions give four numeric choices or let you choose your own numbers. Back-solving and picking numbers turn an unfamiliar algebra problem into arithmetic you can finish in seconds, and they rescue you on a question where you cannot see how to begin. They also make wrong answers easy to catch.`,
    intuition: r`When the choices are numbers, one of them is already the answer, so test them instead of deriving it. Numeric choices are listed in order, so start in the middle. If the middle choice comes out too big, you can cross off every larger choice, and if it comes out too small, you can cross off every smaller one. When the choices contain a variable, pick a small value such as 2, 3 or 5, work out the stem, and keep only the choices that match. Avoid 0 and 1, because many different expressions give the same result there.`,
    rule: { label: "Test, then read the direction", summary: "With numeric choices, test a middle choice and use too big or too small to pick the next test. With variable choices, pick 2, 3 or 5, evaluate the stem, and keep only the choices that match." },
    steps: [
      ["Read the last sentence first", "Know exactly what the question asks for, for example the smallest of three numbers, before you test anything."],
      ["Choose what to test", "Numeric choices: start with a middle choice. Variable choices: pick a small value like 2, 3 or 5 that does not make a denominator zero."],
      ["Test and read the direction", "Put the choice into the stem. If the result is too large or too small, the direction tells you which choices remain."],
      ["Confirm with one more check", "A single test value can match more than one choice. If two choices survive, test a second value."]
    ],
    ex: [
      ["Test a middle choice", r`The sum of three consecutive even integers is 78. What is the smallest of the three? Choices: A) 22  B) 24  C) 26  D) 28.`, [
        ["The question asks for the smallest. Test choice C, 26: the integers would be 26, 28 and 30.", r`26 + 28 + 30 = 84`],
        ["84 is more than 78, so the smallest number is less than 26. Cross off C and D."],
        ["Test choice B, 24: the integers are 24, 26 and 28.", r`24 + 26 + 28 = 78`],
        ["The sum matches, so the answer is B, 24."]
      ]],
      ["Pick a number for a variable", r`For $x \neq 3$, which expression equals $\dfrac{x^2-9}{x-3}$? Choices: A) $x-3$  B) $x+3$  C) $x^2+3$  D) $x-9$.`, [
        ["Pick x = 2. Avoid x = 3, which makes the denominator zero.", r`\dfrac{2^2-9}{2-3} = \dfrac{-5}{-1} = 5`],
        ["Evaluate each choice at x = 2.", r`A: -1,\quad B: 5,\quad C: 7,\quad D: -7`],
        ["Only B gives 5. Check with a second value, x = 4, to be safe.", r`\dfrac{16-9}{1} = 7 = 4 + 3`]
      ]]
    ],
    traps: [
      ["Starting at the first or last choice", r`Starting at an end gives only one direction and can take four tests instead of two. Start in the middle and let the answer tell you which way to go.`, r`4 \text{ tests: A, B, C, D}`, r`2 \text{ tests from the middle}`],
      ["Picking 0 or 1 for a variable", r`Many different expressions give the same value at 0 or 1, so the test cannot tell them apart.`, r`x=1:\ x^2 = 1 = x`, r`x=2:\ x^2 = 4 \neq 2`]
    ],
    dbg: {
      prompt: "A student checks whether (x + 1)² equals x² + 1 by plugging in a number. Find the first line that goes wrong.",
      lines: [r`x = 0`, r`(x+1)^2 = 1`, r`x^2 + 1 = 1`, "~They match, so the two expressions are equal"],
      err: 3,
      reasons: ["One test value of 0 can make different expressions agree; a second value such as 2 is needed.", "The expression (x + 1)² should be evaluated before squaring.", "Plugging in numbers never works for checking equivalence."],
      counter: "At x = 2, (x + 1)² is 9 but x² + 1 is 5, so the two expressions are not equal even though they matched at x = 0.",
      fixed: r`x=2:\ (x+1)^2 = 9 \neq 5 = x^2 + 1`
    },
    prereqs: []
  }),

  "U0.S3": lesson({
    id: "U0.S3",
    minutes: 12,
    why: r`Word problems are the most common place to lose points you could have earned, usually by answering the wrong quantity or by setting up the equation with a number in the wrong spot. A short routine that you repeat on every story makes the setup automatic and leaves your attention for the math.`,
    intuition: r`Every word problem is the same four moves. First Ask: read the last sentence and write down exactly what is being asked for, with its units. Then Pull: list each number from the story with what it measures. Then Build: write one equation or expression that connects them, using a letter for the unknown. Finally Check: put your answer back in the story, make sure the units and size make sense, and confirm it answers the question that was asked, not an easier one you solved on the way.`,
    rule: { label: "Ask, Pull, Build, Check", summary: "Ask for the target in the last sentence, Pull the numbers with their units, Build one equation, then Check the answer against the story and the target." },
    steps: [
      ["Ask", "Read the last sentence first. Write the target with its units. Notice if it is a different quantity from the unknown, such as 3x + 1 instead of x."],
      ["Pull", "List each number with what it measures: a starting amount, a rate, a total. Cross out details that are not needed."],
      ["Build", "Write one equation, expression or ratio. Check that the units on both sides match. If the question only asks for the setup, stop here."],
      ["Check", "Solve, then answer the target from the Ask step. Put the value back in the story to see if it fits."]
    ],
    ex: [
      ["Fixed amount plus a rate", r`A plant is 14 cm tall and grows 3 cm each week. In how many weeks will it be 41 cm tall?`, [
        ["Ask: the number of weeks, w."],
        ["Pull: starting height 14 cm, growth 3 cm per week, final height 41 cm."],
        ["Build: the height after w weeks is the start plus the growth.", r`14 + 3w = 41`],
        ["Solve.", r`3w = 27 \quad\Rightarrow\quad w = 9`],
        ["Check: 14 + 3(9) = 41 cm, and the answer is in weeks."]
      ]],
      ["Set-up only", r`A movie rental costs $5 plus $2 for each extra day. Mia spent $19. Which equation gives the number of extra days, d?`, [
        ["Ask: an equation, not the value of d. Stop after Build."],
        ["Pull: $5 fixed, $2 per extra day, $19 total."],
        ["Build: fixed amount plus rate times days equals the total.", r`5 + 2d = 19`]
      ]],
      ["Answering the target, not the unknown", r`If $3x + 1 = 16$, what is the value of $6x + 2$?`, [
        ["Ask: the value of 6x + 2, not x."],
        ["Notice that 6x + 2 is exactly twice 3x + 1.", r`6x + 2 = 2(3x + 1)`],
        ["Substitute the known value.", r`2(16) = 32`],
        ["Check by solving for x: x = 5, and 6(5) + 2 = 32."]
      ]]
    ],
    traps: [
      ["Solving for x when the target is 3x + 1", r`Finding x is not the end. Read the last sentence again and give the quantity it asks for.`, r`x = 5`, r`6x + 2 = 32`],
      ["Solving a set-up-only question", r`If the answers are equations, a full solution wastes time and can lead you to compare numbers instead of equations. Write the equation and choose.`, r`d = 7`, r`5 + 2d = 19`]
    ],
    dbg: {
      prompt: "A gym charges $30 to join plus $12 per month. After how many months does the total reach $150? Find the first line that goes wrong.",
      lines: [r`30 + 12m = 150`, r`12m = 180`, r`m = 15`],
      err: 1,
      reasons: ["The 30 should be subtracted from 150, not added: 12m = 120.", "The equation should have been 12 + 30m = 150.", "The answer should be divided by 30."],
      counter: "With m = 15 the cost is 30 + 12(15) = 210, which is more than 150, so the answer does not fit the story.",
      fixed: r`12m = 120 \Rightarrow m = 10`
    },
    prereqs: []
  }),

  "U0.S4": lesson({
    id: "U0.S4",
    minutes: 8,
    why: r`The testing calculator is a fast helper when you use it for the right job and a time sink when you do not. Setting it up before the test and knowing which functions are turned off saves you from a wrong answer in the wrong angle mode and from losing a minute to a function that does not exist.`,
    intuition: r`If you can see the first step of a problem within about ten seconds, do it by hand. The calculator is best for three things: checking a value you already have, graphing the two sides of an equation to find where they cross, and arithmetic you would otherwise do twice. Before any trig question, confirm degrees: typing sin(30) should give 0.5. Cosecant, secant and cotangent are disabled, so use the reciprocals one over sine, one over cosine, and one over tangent.`,
    rule: { label: "Hand first, calculator to check", latex: r`\csc x = \dfrac{1}{\sin x}`, summary: "Use the calculator to check, graph and crunch. Confirm degrees mode, and type 1/sin(x) instead of csc(x)." },
    steps: [
      ["Check the mode", "Before the first trig question, type sin(30). If you see 0.5 you are in degrees; if you see about -0.988 you are in radians."],
      ["Decide hand or calculator", "If the first step is clear in ten seconds, work by hand. Otherwise decide whether graphing, a table or a stored value will be faster."],
      ["Use the reciprocal for cosecant, secant, cotangent", "Type 1/sin(x), 1/cos(x) or 1/tan(x). The named functions are disabled."]
    ],
    ex: [
      ["A reciprocal trig value", r`Find $\csc 30^\circ$ using only the functions the testing calculator allows.`, [
        ["Cosecant is disabled, so rewrite it as one over sine.", r`\csc 30^\circ = \dfrac{1}{\sin 30^\circ}`],
        ["Confirm degrees mode, then type sin(30) to see 0.5."],
        ["Divide.", r`\dfrac{1}{0.5} = 2`]
      ]],
      ["Hand or calculator", r`Solve $2x + 3 = 11$.`, [
        ["The first step is clear: subtract 3 from both sides.", r`2x = 8`],
        ["Divide by 2.", r`x = 4`],
        ["That took about ten seconds. Opening the calculator to graph both sides would have taken longer."]
      ]]
    ],
    traps: [
      ["Trig in the wrong mode", r`The same-looking expression gives different answers in degrees and radians.`, r`\sin(30) = -0.988\ \text{(radians)}`, r`\sin 30^\circ = 0.5`]
    ],
    dbg: {
      prompt: "A student types sin(30) for sin 30° and reads the screen. Find the first line that goes wrong.",
      lines: ["~Type sin(30) without checking the mode", r`\sin(30) = -0.988`, "~So the sine of 30 degrees is about -0.988"],
      err: 0,
      reasons: ["The mode was not checked; the calculator may be in radians, where sin(30) is -0.988.", "Sine of an angle can never be negative.", "The angle should be typed as 30π/180 on every calculator."],
      counter: "In radian mode sin(30) is about -0.988, but sin 30° is 0.5, so the mode changes the answer.",
      fixed: r`\text{degrees mode: } \sin(30) = 0.5`
    },
    contrast: ["Same keys, different mode", "Degrees", r`\sin 30^\circ = 0.5`, "Sine of 30 degrees. This is what a geometry or right-triangle question means.", "Radians", r`\sin(30) \approx -0.988`, "Sine of 30 radians. The calculator gives this if the mode is radians."],
    prereqs: []
  })
};
