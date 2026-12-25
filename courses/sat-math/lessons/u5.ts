/** Unit 5 lessons: functions, transformations, exponential models and nonlinear word problems. */
import type { Lesson } from "@vdm/contracts";
import { fiveStep, lesson } from "./kit.ts";

const r = String.raw;

export const U5_LESSONS: Record<string, Lesson> = {
  "U5.S1": lesson({
    id: "U5.S1",
    minutes: 14,
    why: r`Function notation shows up in nearly every Advanced Math question, so a slip in reading it quietly costs points everywhere. Evaluating, composing and reading tables are three small skills that, once automatic, make the rest of the unit much faster.`,
    intuition: r`A function is a machine: the number in parentheses goes in, and the rule produces the output. To evaluate f of 5, replace every x in the rule with 5. To compose, feed the output of one machine into the next, working from the inside out: f of g of 2 means find g of 2 first. For a table, find the input in the x column and read across for the output; do not guess from the pattern if the table has the value.`,
    rule: { label: "Inside out", latex: r`f(g(x)):\ \text{do }g\text{ first, then }f`, summary: "Substitute the input for every x. In a composition, evaluate the inner function first." },
    steps: [
      ["Substitute", "Replace every x with the input, in parentheses."],
      ["Work inside out", "For f(g(2)), compute g(2), then put that result into f."],
      ["Use the table directly", "Look up the exact input row; do not extrapolate if the value is listed."]
    ],
    ex: [
      ["Evaluation", r`If $f(x) = 3x^2 - 2x + 1$, what is $f(-2)$?`, [["Substitute with parentheses.", r`3(-2)^2 - 2(-2) + 1`], ["Compute.", r`12 + 4 + 1 = 17`], ["Desmos path: define `f(x)=3x^2-2x+1`, then type `f(-2)` (Hack Card H3A)."]]],
      ["Composition", r`If $f(x) = 2x + 1$ and $g(x) = x^2$, what is $f(g(3))$?`, [["Inner first: $g(3) = 9$."], ["Then $f(9) = 2(9) + 1 = 19$."], ["Compare $g(f(3)) = g(7) = 49$: the order matters."]]]
    ],
    traps: [["Composing in the wrong order", r`$f(g(x))$ applies $g$ first. Reading left to right reverses the order.`, r`f(g(3))=g(f(3))`, r`f(g(3))=19,\ g(f(3))=49`]],
    dbg: { prompt: "Find the first wrong line for f(x) = 3x^2 - 2x + 1 at x = -2.", lines: [r`f(-2)=3(-2)^2-2(-2)+1`, r`=3(-4)+4+1`, r`=-7`], err: 1, reasons: ["(-2)^2 is positive 4, not -4", "-2(-2) should be -4, so the middle term is -4", "3(-2) should be squared, giving 36"], counter: "A squared real number cannot be negative, but 3(-4) = -12 would be.", fixed: r`3(4)+4+1=17` },
    contrast: ["Two readings of notation", "Evaluate", r`f(5)`, "Replace x with 5 in the rule.", "Compose", r`f(g(2))`, "Do the inside function first."],
    refresher: "REF.FUNC_NOTATION"
  }),

  "U5.S2": lesson({
    id: "U5.S2",
    minutes: 14,
    why: r`Transformations describe how an equation changes when its graph shifts, stretches or flips. The SAT asks for the new equation or for where a point lands, and the sign conventions are easy to reverse. A quick check with one point catches almost every error.`,
    intuition: r`Changes inside the parentheses act on x and go the opposite way you might expect: x minus 3 moves the graph right by 3. Changes outside act on y and go the way you expect: adding 2 moves it up by 2. A minus sign outside flips the graph over the x-axis, and a minus sign inside flips it over the y-axis. To verify, track one important point, such as the vertex, through the change.`,
    rule: { label: "Inside opposite, outside direct", latex: r`y=f(x-h)+k:\ \text{right }h,\ \text{up }k`, summary: "f(x - h) shifts right by h. f(x) + k shifts up by k. -f(x) flips over the x-axis." },
    steps: [
      ["Identify inside and outside", "Inside the parentheses changes x; outside changes y."],
      ["Apply the signs", "Inside moves opposite to the sign; outside moves with it."],
      ["Check one point", "Move the vertex or an intercept and compare."]
    ],
    ex: [
      ["A shifted parabola", r`The graph of $y = x^2$ is shifted 3 units right and 2 units down. What is the new equation?`, [["Right 3 puts $x - 3$ inside."], ["Down 2 subtracts 2 outside.", r`y = (x - 3)^2 - 2`], ["Check: the vertex moves from $(0, 0)$ to $(3, -2)$."]]],
      ["Tracking a point", r`The point $(4, 5)$ is on the graph of $y = f(x)$. What point is on the graph of $y = -f(x + 1)$?`, [["Inside $x + 1$ shifts left 1: $(3, 5)$."], ["The minus sign outside flips over the x-axis: $(3, -5)$."]]]
    ],
    traps: [["Moving the wrong way inside", r`$f(x+1)$ moves the graph left, not right.`, r`f(x+1)\to\text{right}`, r`f(x+1)\to\text{left}`]],
    dbg: { prompt: "Find the first wrong line: shift y = x^2 three units right.", lines: [r`\text{right 3}`, r`y=(x+3)^2`, r`\text{vertex at }(-3,0)`], err: 1, reasons: ["Moving right 3 uses x - 3", "The 3 should be outside: y = x^2 + 3", "The parabola should also open downward"], counter: "(x + 3)^2 has its vertex at -3, which is left of the origin.", fixed: r`y=(x-3)^2` }
  }),

  "U5.S3": lesson({
    id: "U5.S3",
    minutes: 16,
    why: r`Growth and decay questions ask you to tell linear change from percent change and to build the model from a story. The two look alike in a table of the first few values, but they diverge fast, and the SAT builds the wrong answer from the other pattern.`,
    intuition: r`Linear change adds the same amount each period. Exponential change multiplies by the same factor each period: a 5 percent increase multiplies by 1.05, and a 20 percent decrease multiplies by 0.80. The model starts with the initial value and raises the factor to the number of periods. Test it with zero periods, which must give the starting value, and one period, which must apply the factor once.`,
    rule: { label: "Initial value times factor to the t", latex: r`y=a(1\pm r)^t`, summary: "a is the starting value. 1 + r for growth, 1 - r for decay. Check t = 0 and t = 1." },
    steps: [
      ["Strip and tag", "Find the starting value, the percent rate, and the period."],
      ["Choose linear or exponential", "Same amount each period: linear. Same percent each period: exponential."],
      ["Write the model", "Starting value times the factor to the number of periods."],
      ["Check", "t = 0 gives the start; t = 1 applies the factor once."]
    ],
    ex: [
      fiveStep("Growth", r`A town of 4,000 people grows 5% each year. How many people will live there after 3 years, to the nearest whole person?`, "The target is the population after 3 years.", "4,000 is the start, 5% is the yearly percent growth, and 3 is the number of years.", r`Try 1 year: $4000(1.05) = 4200$, so each year multiplies by 1.05.`, [r`P after t years.`, r`P = 4000(1.05)^t`], r`$P(3) = 4000(1.157625) = 4630.5$, so about 4,631 people. At $t=0$ the model gives 4,000, as it should.`),
      fiveStep("Decay", r`A machine is worth $20,000 and loses 15% of its value each year. What is its value after 2 years?`, "The target is the value after 2 years.", "$20,000 is the start, 15% is the yearly percent loss, 2 is the number of years.", r`Try 1 year: $20000(0.85) = 17000$, so each year multiplies by 0.85.`, [r`V after t years.`, r`V = 20000(0.85)^t`], r`$V(2) = 20000(0.7225) = 14450$ dollars. It is less than the start, as decay requires.`)
    ],
    traps: [["Using the percent as the factor", r`A 15 percent decrease multiplies by $0.85$, not by $0.15$.`, r`V=20000(0.15)^t`, r`V=20000(0.85)^t`]],
    dbg: { prompt: "Find the first wrong line for a 5 percent yearly increase on 4000.", lines: [r`P=4000(0.05)^t`, r`P(1)=200`, "~The population dropped to 200"], err: 0, reasons: ["The base should be 1.05, not 0.05", "The base should be 5, because the increase is 5 percent", "The base should be 0.95, because 1 - 0.05 = 0.95"], counter: "After one year the population should be above 4,000, not 200.", fixed: r`P=4000(1.05)^t` },
    contrast: ["Two kinds of change", "Linear", r`y=4000+200t`, "Adds 200 each year.", "Exponential", r`y=4000(1.05)^t`, "Multiplies by 1.05 each year."]
  }),

  "U5.S4": lesson({
    id: "U5.S4",
    minutes: 14,
    why: r`An exponential can be written with different time units and still describe the same growth. Questions ask what an expression means or which one is equivalent, and the key is to read the exponent as a count of time periods, not the base.`,
    intuition: r`If a quantity doubles every 3 hours, then after t hours it has doubled t over 3 times, so the exponent is t divided by 3. If the question gives a different time unit, rewrite the exponent: a yearly factor raised to 12 times a number of years is a monthly factor to a number of months. Equivalent rates come from taking roots: the monthly factor is the twelfth root of the yearly factor.`,
    rule: { label: "Exponent counts periods", latex: r`a\cdot b^{t/n}\ \text{multiplies by }b\text{ every }n\text{ units}`, summary: "t over n counts periods of length n. Rewrite the exponent to change time units." },
    steps: [
      ["Read the period", "Find how long one multiplication takes."],
      ["Divide t by the period", "That gives the exponent."],
      ["Change units", "Use laws of exponents to rewrite the base and exponent together."]
    ],
    ex: [
      ["Doubling time", r`A bacteria population of 500 doubles every 3 hours. Which expression gives the population after $t$ hours?`, [["One doubling every 3 hours means $t/3$ doublings."], ["Model: $500\\cdot 2^{t/3}$."], ["Check $t = 3$: $500 \\cdot 2 = 1000$. And $t = 0$ gives 500."]]],
      ["Equivalent form", r`The value of an item is $V = 800(1.44)^{t}$ where $t$ is in years. Which is an equivalent expression using $t$ in half-years, $h = 2t$?`, [["Substitute $t = h/2$.", r`800(1.44)^{h/2}`], ["Since $1.44 = 1.2^2$, this is $800(1.2)^{h}$."], ["So the value grows by 20 percent every half-year."]]]
    ],
    traps: [["Multiplying t by the period", r`Doubling every 3 hours uses $t/3$, not $3t$.`, r`500\cdot2^{3t}`, r`500\cdot2^{t/3}`]],
    dbg: { prompt: "A population of 500 doubles every 3 hours. Find the first wrong line.", lines: ["~The start is 500 and the base is 2", r`P(t)=500\cdot2^{3t}`, r`P(1)=500\cdot2^3`, "P(1)=4000"], err: 1, reasons: ["In t hours there are t/3 doublings, not 3t", "The base should be 3, because it takes 3 hours", "The exponent should be t + 3, to add the 3 hours"], counter: "After 3 hours the population should be 1,000. But this model gives 500 times 2^9, which is 256,000.", fixed: r`P(t)=500\cdot2^{t/3}` }
  }),

  "U5.S5": lesson({
    id: "U5.S5",
    minutes: 14,
    why: r`A shifted exponential adds a constant to the curve. That changes both the starting value and the asymptote. SAT questions ask for the y-intercept or the horizontal asymptote, and the common mistake is reading the starting value from the wrong number.`,
    intuition: r`In $y = a \cdot b^x + c$, the curve gets closer and closer to the line $y = c$ as $x$ moves in the decay direction. That line is the asymptote.

At $x = 0$, the exponential part is just $a$. So the y-intercept is $a + c$, not $a$ alone.

A regression on a table can find $a$, $b$ and $c$ at once when you fit the shifted form.`,
    rule: { label: "Asymptote and intercept", latex: r`y=ab^x+c:\ \text{asymptote }y=c,\ \text{y-intercept }a+c`, summary: "The horizontal asymptote is y = c. The y-intercept is a + c." },
    steps: [
      ["Read the constant", "The added number c is the asymptote."],
      ["Evaluate at zero", "b^0 is 1, so y(0) = a + c."],
      ["Fit if given a table", "Use y1 ~ a*b^x1 + c in Desmos and check the residual."]
    ],
    ex: [
      ["Intercept and asymptote", r`For $f(x) = 3(2)^x - 5$, what are the y-intercept and the horizontal asymptote?`, [["At $x = 0$: $3(1) - 5 = -2$. The y-intercept is $-2$."], ["The asymptote is $y = -5$."], ["Desmos path: graph it and zoom out to see the curve level off at $-5$."]]],
      ["Building a model", r`A cup of coffee cools toward room temperature, 70 degrees, so its temperature is $T = 70 + a(0.5)^t$. At $t = 0$ it is 190 degrees. What is $a$?`, [["$T(0) = 70 + a = 190$."], ["So $a = 120$."], ["The asymptote is 70, which makes sense: it cannot cool below the room."]]]
    ],
    traps: [["Reading a as the y-intercept", r`In $3(2)^x-5$, the y-intercept is $-2$, not $3$.`, r`y\text{-int}=3`, r`y\text{-int}=3-5=-2`]],
    dbg: { prompt: "Find the first wrong line for f(x) = 3(2)^x - 5.", lines: [r`f(0)=3(2)^0-5`, r`=3(0)-5`, r`=-5`], err: 1, reasons: ["2 to the power 0 is 1, not 0", "2 to the power 0 is 2, so this should be 3(2)", "The 5 should be added, because it moves the graph up"], counter: "f(0) cannot be the asymptote value -5, since the curve never reaches the asymptote.", fixed: r`3(1)-5=-2` },
    contrast: ["Two special values", "Asymptote", r`y=c`, "The level the curve approaches.", "y-intercept", r`a+c`, "The value at x = 0."]
  }),

  "U5.S6": lesson({
    id: "U5.S6",
    minutes: 14,
    why: r`Nonlinear word problems combine a model with a realistic domain: time cannot be negative, a count must be a whole number, and a height must be positive. The SAT hides the answer in that last step, so the sanity check is as important as the algebra.`,
    intuition: r`First build the model from the story with the five steps. Then solve, but treat the solution as a candidate: ask whether it is allowed. A quadratic often gives two roots, and one may be negative time or a negative length. For an exponential, the domain is usually time zero onward. State the answer in the units the question asked for.`,
    rule: { label: "Model, solve, then filter", summary: "Build the model, solve, and keep only the solutions that fit the context: nonnegative time, whole counts, positive lengths." },
    steps: [
      ["Strip and tag", "Target, starting amount, rate, and the allowed range."],
      ["Write the model", "One clause per sentence."],
      ["Solve", "Factor, formula, or Desmos."],
      ["Filter", "Discard solutions that break the context."]
    ],
    ex: [
      fiveStep("Projectile", r`A ball's height in meters after $t$ seconds is $h = -5t^2 + 20t + 25$. After how many seconds does the ball hit the ground?`, "The target is the time in seconds when the height is 0.", "$-5t^2$ is the gravity term, $20t$ the launch speed, 25 the starting height in meters.", r`Try $t = 0$: $h = 25$, the launch height, so the model matches the story.`, [r`Hits the ground when $h = 0$.`, r`-5t^2 + 20t + 25 = 0 \Rightarrow t^2 - 4t - 5 = 0`], r`Factor: $(t-5)(t+1)=0$, so $t = 5$ or $t = -1$. Time cannot be negative, so the answer is 5 seconds.`),
      fiveStep("Rectangle", r`A rectangle's length is 3 more than its width, and its area is 40 square units. What is the width?`, "The target is the width in units.", "The length is the width plus 3, and 40 is the total area.", r`Try a width of 4: length 7, area 28, so area is width times length.`, [r`Width $w$, length $w+3$.`, r`w(w+3) = 40 \Rightarrow w^2 + 3w - 40 = 0`], r`Factor: $(w+8)(w-5)=0$, so $w = 5$ or $w = -8$. A width cannot be negative, so the width is 5. Check: $5 \cdot 8 = 40$.`)
    ],
    traps: [["Keeping a negative time", r`A quadratic gives two roots, but time and length cannot be negative.`, r`t=-1\ \text{or}\ 5`, r`t=5\ \text{only}`]],
    dbg: { prompt: "A ball is launched at t = 0 and lands when t^2 - 4t - 5 = 0, with t in seconds. Find the first wrong line.", lines: [r`t^2-4t-5=0`, r`(t-5)(t+1)=0`, r`t=5\ \text{or}\ t=-1`, "~The ball lands after -1 seconds or 5 seconds"], err: 3, reasons: ["t = -1 is before the launch, so only 5 works", "The factors should be (t + 5)(t - 1)", "The height of the ball is not 0 when it lands"], counter: "The ball is launched at t = 0, so a time before the launch does not belong to the story.", fixed: r`t=5` },
    contrast: ["Two roots, one answer", "Algebra gives", r`t=5\ \text{or}\ t=-1`, "Both satisfy the equation.", "Context keeps", r`t=5`, "Time cannot be negative."]
  })
};
