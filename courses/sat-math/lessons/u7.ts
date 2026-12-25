/** Unit 7 lessons: center and spread, scatterplots and residuals, two-way tables, sampling and inference. */
import type { Lesson } from "@vdm/contracts";
import { fiveStep, lesson } from "./kit.ts";

const r = String.raw;

export const U7_LESSONS: Record<string, Lesson> = {
  "U7.S1": lesson({
    id: "U7.S1",
    minutes: 16,
    why: r`Mean and median questions test whether you can use the definitions, not only compute them. Missing-value problems run the mean backward, frequency tables need weighted counting, and the median needs a sorted list. Set the problem up before you calculate.`,
    intuition: r`The mean is the total divided by the count, so the total equals the mean times the count. That fact solves missing-value problems. Find the total you need and subtract the total you have. What is left is the missing value.

The median is the middle of the sorted list, so put unsorted data in order first. With an even number of values, it is the mean of the middle two.

For a frequency table, count each value as many times as its frequency says before you find the middle position.`,
    rule: { label: "Work with totals", latex: r`\text{mean}=\frac{\text{total}}{n},\quad \text{total}=\text{mean}\times n`, summary: "Find the total first. Sort before finding the median. Count each value by its frequency." },
    steps: [
      ["Strip and tag", "Mean, median or a missing value? List the data."],
      ["Convert to totals", "Multiply mean by count to get the total."],
      ["Sort or expand", "Order the list, or repeat each value by its frequency."],
      ["Answer and check", "The median must sit in the middle of the sorted list."]
    ],
    ex: [
      fiveStep("Missing score", r`A student's mean on 4 tests is 82. What score on the fifth test brings the mean to 85?`, "The target is the fifth score.", "82 is the current mean over 4 tests, and 85 is the goal mean over 5 tests.", r`Try totals: 4 tests at 82 is a total of 328, so total equals mean times count.`, [r`Needed total minus current total.`, r`5(85) - 4(82) = 425 - 328`], r`The fifth score is 97. Check: $(328 + 97)/5 = 85$.`),
      fiveStep("Frequency table", r`In a table, the value 1 appears 3 times, the value 2 appears 5 times and the value 3 appears 2 times. What is the median?`, "The target is the median of the 10 values.", "The frequencies are 3, 5 and 2, for a total of 10 values.", r`Try listing: 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, so the list is already sorted.`, [r`The median is the average of the 5th and 6th values.`, r`\frac{2+2}{2}`], r`The median is 2. Desmos path: use the repeat function to expand the table (Hack Card H12).`)
    ],
    traps: [["Averaging the table values", r`The mean of the values 1, 2, 3 is 2, but with frequencies 3, 5, 2 the mean is $(3+10+6)/10=1.9$.`, r`\tfrac{1+2+3}{3}=2`, r`\tfrac{3+10+6}{10}=1.9`]],
    dbg: { prompt: "Four test scores have a mean of 82. What fifth score makes the mean 85? Find the first wrong line.", lines: [r`\text{needed total}=5(85)=425`, r`\text{current total}=82`, r`425-82=343`], err: 1, reasons: ["The current total is 4 times 82, not 82", "The needed total should use 4", "425 should be divided by 5 first"], counter: "A fifth score of 343 is impossible on a test, and a mean of 82 over 4 tests is a total of 328.", fixed: r`425-328=97` },
    refresher: "REF.DESMOS_HACKS"
  }),

  "U7.S2": lesson({
    id: "U7.S2",
    minutes: 14,
    why: r`Spread questions never ask you to compute a standard deviation. They ask you to compare two data sets, read a box plot, or say how an outlier changes the mean and the median. A few ideas answer nearly all of them without calculating.`,
    intuition: r`Standard deviation measures how far values typically sit from the mean, so data bunched tightly has a smaller one and data spread out has a larger one. A box plot shows the quartiles, and the box width is the interquartile range. An outlier pulls the mean toward it but barely moves the median, which is why the median is called resistant. For a histogram, the median is in the bar where the running count passes half.`,
    rule: { label: "Compare spread by looking", summary: "Tighter data has a smaller standard deviation. An outlier moves the mean more than the median. The median sits where the cumulative count passes half." },
    steps: [
      ["Look at the spread", "Which set has values farther from its center?"],
      ["Read the box plot", "Find Q1, the median, Q3, and the IQR."],
      ["Test an outlier", "Ask which statistics change when one extreme value is added."]
    ],
    ex: [
      ["Comparing spread", r`Data set A is $10, 10, 10$ and data set B is $5, 10, 15$. Which has the larger standard deviation?`, [["Both have mean 10."], ["Set A has no spread: every value equals the mean."], ["Set B has values 5 away from the mean, so B has the larger standard deviation."]]],
      ["Effect of an outlier", r`The values $4, 5, 6, 7, 8$ have mean 6 and median 6. A value of 50 is added. What happens?`, [["The mean becomes $80/6 \\approx 13.3$."], ["The median is the average of 6 and 7, which is 6.5."], ["The mean jumped by more than 7, while the median moved by only 0.5."]]]
    ],
    traps: [["Calling the mean resistant", r`An outlier moves the mean a lot, but the median hardly moves.`, r`\text{median changes most}`, r`\text{mean changes most}`]],
    dbg: { prompt: "Find the first wrong line about adding the value 50 to 4, 5, 6, 7, 8.", lines: ["~The old mean and median are both 6", "~Adding 50 changes the median by the same amount as the mean", "~Both rise by about 7"], err: 1, reasons: ["The mean jumps, but the median moves only a little", "The median never changes when a value is added", "The mean stays at 6, because 50 is an outlier"], counter: "The new median is 6.5, which is a change of 0.5, not 7.", fixed: r`\text{mean}\approx13.3,\ \text{median}=6.5` },
    contrast: ["What an outlier does", "Mean", r`\tfrac{80}{6}\approx13.3`, "Pulled strongly toward the outlier.", "Median", r`6.5`, "Barely moves."]
  }),

  "U7.S3": lesson({
    id: "U7.S3",
    minutes: 16,
    why: r`Scatterplot questions ask for a prediction from a line of best fit, the meaning of its slope, or a residual. The residual is where students lose points, because the order of subtraction matters, and a sign slip reverses the answer.`,
    intuition: r`A line of best fit gives a predicted value for each input. The residual for a data point is the actual value minus the predicted value, so a point above the line has a positive residual and a point below has a negative one. The slope is the predicted change in the output for each one-unit increase in the input, in the units of the story. Predictions are most reliable inside the range of the data.`,
    rule: { label: "Actual minus predicted", latex: r`\text{residual}=\text{actual}-\text{predicted}`, summary: "Above the line is positive. The slope is the change in the output per one input unit. Stay inside the data range." },
    steps: [
      ["Strip and tag", "Find the model, the input, and the actual value."],
      ["Predict", "Substitute the input into the line of best fit."],
      ["Subtract in order", "Actual minus predicted."],
      ["Interpret", "State the meaning with units."]
    ],
    ex: [
      fiveStep("A residual", r`A line of best fit is $\hat{y} = 2.5x + 10$, where $x$ is hours of study and $y$ is a test score. A student studied 8 hours and scored 34. What is the residual?`, "The target is the residual for the student who studied 8 hours.", "The model is $2.5x + 10$, $x = 8$ is the input, and 34 is the actual score.", r`Try $x = 8$: $2.5(8) + 10 = 30$ is the predicted score.`, [r`Actual minus predicted.`, r`34 - 30 = 4`], r`The residual is 4. The point lies above the line, so the sign is positive.`),
      fiveStep("Reading the slope", r`In the model $\hat{y} = 2.5x + 10$, what does 2.5 mean in context?`, "The target is the meaning of the slope 2.5.", "2.5 multiplies the hours of study, so it is the rate; 10 is the starting value.", r`Try $x = 1$ and $x = 2$: the predictions are 12.5 and 15, a difference of 2.5.`, [r`Slope means change in predicted score per one hour.`, r`\Delta\hat{y}=2.5\ \Delta x`], r`Each extra hour of study is associated with a predicted increase of 2.5 points. It describes a prediction, not a guarantee.`)
    ],
    traps: [["Reversing the subtraction", r`The residual is actual minus predicted. Predicted minus actual gives the opposite sign.`, r`30-34=-4`, r`34-30=4`]],
    dbg: { prompt: "Find the first wrong line for a score of 34 with predicted 30.", lines: [r`\text{predicted}=2.5(8)+10=30`, r`\text{residual}=30-34`, r`=-4`], err: 1, reasons: ["The residual is actual minus predicted", "The residual should use x = 8, not the scores", "The residual should add 30 and 34"], counter: "The point lies above the line, so its residual must be positive, not negative.", fixed: r`34-30=4` },
    contrast: ["Two numbers per point", "Predicted", r`\hat{y}=2.5(8)+10=30`, "On the line.", "Actual", r`y=34`, "The observed data point."]
  }),

  "U7.S4": lesson({
    id: "U7.S4",
    minutes: 16,
    why: r`Two-way tables hold the data for relative frequency and conditional probability. The phrase 'given that' or 'among' tells you which total is the denominator, and the SAT's wrong answers are built from using the grand total instead.`,
    intuition: r`Each cell counts people in two categories at once. A relative frequency divides a count by a total. For a conditional question, the word given restricts you to one row or column: only that group counts, so its total becomes the denominator. Read the question's second condition first, find the matching total, and then locate the cell.`,
    rule: { label: "Given that sets the denominator", latex: r`P(A\mid B)=\frac{\text{cell for A and B}}{\text{total for B}}`, summary: "The group after 'given that' or 'among' is the denominator. Never use the grand total for a conditional question." },
    steps: [
      ["Strip and tag", "Find the group named after 'given' or 'among'."],
      ["Find that total", "Read its row or column total."],
      ["Find the cell", "The count that is in both groups."],
      ["Divide and check", "Cell over restricted total; the result is at most 1."]
    ],
    ex: [
      fiveStep("A conditional probability", r`In a survey of 70 students, 20 boys walk and 10 boys take the bus. Of the girls, 15 walk and 25 take the bus. Given that a student is a girl, what is the probability they take the bus?`, "The target is the probability of taking the bus, given a girl.", "The group is girls, and the cell is girls who take the bus.", r`Try the girls row: $15 + 25 = 40$ girls in total.`, [r`Cell over the girls total.`, r`\frac{25}{40}`], r`The probability is $5/8 = 0.625$. Dividing by 70 would answer a different question.`),
      fiveStep("A relative frequency", r`In the same survey, what fraction of the students who walk are boys?`, "The target is the fraction of walkers who are boys.", "The group is walkers: $20 + 15 = 35$. The cell is boys who walk.", r`Try the walking column: 20 boys and 15 girls, 35 in total.`, [r`Cell over the walkers total.`, r`\frac{20}{35}`], r`The fraction is $4/7$. Dividing by 70 would give 2/7, which is the share of all students.`)
    ],
    traps: [["Using the grand total", r`'Given that a student is a girl' restricts to 40 girls, not all 70.`, r`\tfrac{25}{70}`, r`\tfrac{25}{40}`]],
    dbg: { prompt: "Of 70 students, 40 are girls, and 25 of those girls take the bus. What is the probability that a student takes the bus, given that the student is a girl? Find the first wrong line.", lines: [r`\text{girls on the bus}=25`, "~Divide by all 70 students", r`\tfrac{25}{70}`], err: 1, reasons: ["Only the 40 girls count, so divide by 40", "Only the others count, so divide by 30", "Only bus riders count, so divide by 25"], counter: "Among only the girls, 25 of 40 take the bus, which is more than 25/70.", fixed: r`\tfrac{25}{40}` },
    contrast: ["Two denominators", "All students", r`\tfrac{25}{70}`, "Share of everyone who is a girl on the bus.", "Given a girl", r`\tfrac{25}{40}`, "Share of the girls who take the bus."]
  }),

  "U7.S5": lesson({
    id: "U7.S5",
    minutes: 14,
    why: r`Inference questions ask what conclusion a study supports. The answer depends on two things: how the participants were chosen and whether treatments were randomly assigned. A strong study may still not support the claim, and spotting that mismatch is the whole skill.`,
    intuition: r`A random sample lets you generalize to the population it was drawn from. Random assignment of treatments lets you claim a cause. A volunteer sample or a convenience sample may be biased, so the results may not apply broadly. A margin of error gives a range around the estimate: a 52 percent estimate with a margin of 3 points supports true values from 49 to 55 percent.`,
    rule: { label: "Sample for who, assignment for why", summary: "Random sample: generalize to the population. Random assignment: support cause and effect. Estimate plus or minus the margin gives the plausible range." },
    steps: [
      ["Find the population", "Who does the claim cover?"],
      ["Check the sampling", "Was it random from that population?"],
      ["Check the assignment", "Were treatments randomly assigned?"],
      ["Match the claim", "Generalize only to the sampled population; claim cause only with random assignment."]
    ],
    ex: [
      ["Margin of error", r`A poll finds 52% support with a margin of error of 3 percentage points. Which is a plausible value for the true support?`, [["The range is 52 minus 3 to 52 plus 3, so 49% to 55%."], ["A value of 50% is plausible. A value of 58% is not."]]],
      ["Scope of a claim", r`A researcher randomly selects 200 students from one school and finds they average 7 hours of sleep. What can be concluded?`, [["The sample is random from that school, so the result applies to that school's students."], ["It does not apply to all students in the country, because the school was not randomly chosen from them."]]]
    ],
    traps: [["Generalizing beyond the population", r`A random sample from one school supports claims about that school, not about all schools.`, r`\text{all students everywhere}`, r`\text{students at that school}`]],
    dbg: { prompt: "Find the first wrong line.", lines: ["~Volunteers were assigned randomly to two diets", "~Weight loss differed between the groups", "~So the results apply to everyone"], err: 2, reasons: ["Volunteers are not a random sample of everyone", "Random assignment can never show cause and effect", "The two groups should have followed the same diet"], counter: "People who volunteer may be more motivated than the general population.", fixed: r`\text{cause for the volunteers, not for everyone}` },
    contrast: ["Two kinds of randomness", "Random sample", "", "Supports generalizing to the population.", "Random assignment", "", "Supports claiming that the treatment caused the difference."]
  })
};
