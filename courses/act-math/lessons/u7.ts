/** Unit 7 lessons: averages & normal curve, scatterplots & residuals, sampling & inference, probability, counting & expected value. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U7_LESSONS: Record<string, Lesson> = {
  "U7.S1": lesson({
    id: "U7.S1",
    minutes: 10,
    why: r`Averages, center, spread and the normal distribution's 68-95-99.7 empirical rule average 1.25 questions per Enhanced ACT form. Two habits help. Turn a mean into a sum, and split the outside area of a normal curve in half when a question asks about one side.`,
    intuition: r`When a question gives the mean of $n$ numbers, rewrite it as $\text{Sum} = n \times \text{Mean}$. You can add and subtract sums, but not means.

Adding a constant $c$ shifts every data point together. The mean and median move by $c$, but the **standard deviation** (a measure of spread) stays the same. An extreme outlier pulls the mean far more than the median.

A **normal distribution** has a symmetric bell curve. About $68\%$ of the data lies within $\pm 1\sigma$ (one standard deviation) of the mean, $95\%$ within $\pm 2\sigma$ and $99.7\%$ within $\pm 3\sigma$. A single upper or lower tail gets half of what remains outside.`,
    rule: {
      label: "Sum = n · Mean and the Empirical Rule",
      latex: r`\text{Sum} = n \cdot \bar{x};\qquad \mu \pm 1\sigma \approx 68\%,\quad \mu \pm 2\sigma \approx 95\%,\quad \text{one tail} = \frac{100\% - \text{middle}}{2}`,
      summary: "Convert means to sums to find missing scores, remember adding a constant never changes spread, and halve the outside percentage for a one-sided normal tail."
    },
    steps: [
      ["Turn target-mean problems into sums", "Multiply count × target mean to find the required total, then subtract the current sum."],
      ["Track shifts, scaling and outliers", "Adding c shifts the mean and median by c and leaves the standard deviation (SD) unchanged. Multiplying by k multiplies the mean and median by k and the SD by |k|. Outliers pull the mean."],
      ["Use the 68-95-99.7 rule for normal curves", "Count how many standard deviations a cutoff sits from the mean, then split the outside area in two for a one-sided tail."],
      ["Use list statistics for raw lists (C8)", "Enter lists in Desmos or STAT 1-Var Stats for mean, median, stdev and quartiles."]
    ],
    ex: [
      [
        "Score needed to reach a target mean",
        r`After $4$ quizzes, Dana's average score is $82$. What score does Dana need on the $5$th quiz to raise the average to $85$?`,
        [
          ["Find the current sum of the 4 scores.", r`\text{Current sum} = 4 \cdot 82 = 328`],
          ["Find the total needed across 5 quizzes.", r`\text{Target sum} = 5 \cdot 85 = 425`],
          ["Subtract to get the 5th score and check: $(328 + 97)/5 = 85$.", r`425 - 328 = 97`]
        ]
      ],
      [
        "One-sided normal tail and shift effect",
        r`Test scores are approximately normal with mean $70$ and standard deviation $5$. About what percent of scores are above $80$? Also, if $10$ points are added to every score, what happens to the mean and standard deviation?`,
        [
          [r`Count standard deviations: $80 = 70 + 2(5)$ is $+2\sigma$ above the mean.`],
          [r`$95\%$ lies between $60$ and $80$, leaving $5\%$ across both tails; split in half for the upper tail alone.`, r`\frac{100\% - 95\%}{2} = 2.5\%`],
          ["Adding 10 to every score raises the mean from 70 to 80 and leaves the standard deviation unchanged at 5."]
        ]
      ]
    ],
    traps: [
      ["Forgetting to halve the outside area for a one-sided tail", r`Above $\mu + 2\sigma$ is $2.5\%$, not $5\%$ (which counts both tails below $-2\sigma$ and above $+2\sigma$).`, r`100\% - 95\% = 5\%`, r`\frac{100\% - 95\%}{2} = 2.5\%`],
      ["Thinking adding a constant changes the standard deviation", r`Shifting every value up by 10 moves the center by $+10$ while distances between points stay identical, so SD does not change.`, r`\text{new SD} = 5 + 10 = 15`, r`\text{new mean} = 80,\ \text{new SD} = 5`]
    ],
    dbg: {
      prompt: "Heights are normally distributed with mean 66 in and SD 3 in. Find the percent of heights above 69 in. Find the first line that goes wrong.",
      lines: [r`69 = 66 + 1(3) \text{ is } +1\sigma`, r`\text{Within } \pm 1\sigma \text{ is } 68\%`, r`\text{Above } 69 \text{ is } 100\% - 68\% = 32\%`],
      err: 2,
      reasons: ["32% is the sum of both tails (below 63 and above 69); divide by 2 to get 16% above 69.", "Within ±1σ is 95%, not 68%.", "69 is 2 standard deviations above 66."],
      counter: "By symmetry, 16% lies below 63 and 16% lies above 69 (16% + 68% + 16% = 100%), so above 69 is 16%, not 32%.",
      fixed: r`\text{Above } 69 = \frac{100\% - 68\%}{2} = 16\%`
    },
    prereqs: ["U1.S6"]
  }),

  "U7.S2": lesson({
    id: "U7.S2",
    minutes: 10,
    why: r`Scatterplots, lines of best fit, residuals and the correlation coefficient $r$ average 1.25 questions per Enhanced ACT form. Every miss comes from flipping the residual subtraction order or mistaking a strong correlation for proof of cause and effect.`,
    intuition: r`A residual measures how far an actual data point sits vertically from the model's prediction: $\text{Residual} = \text{Actual} - \text{Predicted}$ (think A before P in the alphabet). A point ABOVE the line has a positive residual; a point BELOW the line has a negative residual. The correlation $r$ runs from $-1$ to $+1$: its sign tells the direction (rising vs. falling), while its magnitude $|r|$ tells how tightly points hug a line ($r = -0.88$ is stronger than $r = +0.62$). Correlation shows association only — never causation unless data come from a randomized experiment.`,
    rule: {
      label: "Residual order and correlation strength",
      latex: r`\text{residual} = y_{\text{actual}} - \hat{y}_{\text{predicted}};\qquad -1 \le r \le 1,\ \text{strength} = |r|`,
      summary: "Residual is Actual minus Predicted (positive above the line). Judge linear strength by |r|, and never claim causation from an observational correlation."
    },
    steps: [
      ["Compute predicted y from the line, then subtract Actual - Predicted", "Plug x into the fitted line for y-hat, then calculate y - y-hat without reversing the order."],
      ["Judge fit quality by small, patternless residuals and |r| near 1", "Closer to -1 or +1 means a stronger linear fit; a curved residual pattern signals a nonlinear model fits better."],
      ["Separate correlation from causation", "Observational scatterplots show association only; causation requires random assignment to treatments."],
      ["Use regression (C12) when given a raw data table", "Enter the x and y lists and run tilde regression (Desmos) or LinReg (handheld) to read m, b and residuals."]
    ],
    ex: [
      [
        "Computing and interpreting a residual",
        r`A line of best fit for a data set is $\hat{y} = 2.5x + 10$. One observed data point is $(6, 28)$. What is the residual for this point?`,
        [
          [r`Find the predicted value $\hat{y}$ at $x = 6$.`, r`\hat{y} = 2.5(6) + 10 = 15 + 10 = 25`],
          ["Subtract Actual minus Predicted.", r`\text{residual} = 28 - 25 = +3`],
          ["Check the sign: actual 28 is 3 units ABOVE predicted 25, so the residual is positive (+3)."]
        ]
      ],
      [
        "Comparing correlation strength and causation",
        r`Dataset A has correlation $r = -0.88$ and Dataset B has correlation $r = +0.62$. Which shows a stronger linear relationship, and does $r = -0.88$ prove that increasing $x$ causes $y$ to decrease?`,
        [
          ["Compare magnitudes: $|-0.88| = 0.88 > |+0.62| = 0.62$, so Dataset A has the stronger linear relationship."],
          ["No: correlation measures association, not causation, unless the study was a randomized experiment."]
        ]
      ]
    ],
    traps: [
      ["Reversing residual to Predicted minus Actual", r`For actual 28 and predicted 25, the residual is $28 - 25 = +3$, not $25 - 28 = -3$.`, r`25 - 28 = -3`, r`y - \hat{y} = 28 - 25 = +3`],
      ["Claiming strong correlation proves causation", r`Even $r = 0.95$ between two observed variables can be driven by a lurking variable; only randomized experiments establish cause.`, r`r = 0.95 \Rightarrow x \text{ causes } y`, r`r = 0.95 \Rightarrow \text{strong positive association}`]
    ],
    dbg: {
      prompt: "For fitted line y-hat = 3x + 4 and observed point (5, 16), find the residual. Find the first line that goes wrong.",
      lines: [r`\hat{y} = 3(5) + 4 = 19`, r`\text{residual} = 19 - 16 = +3`, "~So the point sits 3 units above the line"],
      err: 1,
      reasons: ["Residual is Actual minus Predicted (16 - 19 = -3), not Predicted minus Actual; the point sits 3 units BELOW the line.", "The predicted value at x = 5 is 12, not 19.", "Residuals are always positive numbers."],
      counter: "The observed y is 16 while the line is at 19, so the dot is physically below the line (negative residual, -3).",
      fixed: r`\text{residual} = 16 - 19 = -3\ (\text{3 units below the line})`
    },
    prereqs: ["U2.S2", "U7.S1"]
  }),

  "U7.S3": lesson({
    id: "U7.S3",
    minutes: 6,
    why: r`Sampling, bias and statistical inference items appear about once per Enhanced ACT form with almost zero calculation. Knowing who was randomly sampled — and therefore what population a result can generalize to — unlocks fast, clean verbal points.`,
    intuition: r`A sample only speaks fairly for a population if every member of that target population had a chance to be chosen at random. Polling volunteers, social-media followers, or people leaving one location builds selection bias because other groups were left out. Similarly, an inference can only generalize to the exact group that was randomly sampled — never to a broader group — and small differences between a sample and a claim can happen by ordinary chance unless the result falls far out in the tail.`,
    rule: {
      label: "Random selection for generalization, random assignment for cause",
      summary: "Random sampling from the target population reduces bias and supports generalizing to that population only; random assignment to treatments supports cause-and-effect claims."
    },
    steps: [
      ["Identify the target population vs. the sampling frame", "Check whether every member of the target group had a fair, random chance of being selected."],
      ["Spot common bias sources", "Reject self-selected volunteers, convenience locations (only gym visitors), or leading questions."],
      ["Match the conclusion strictly to the design", "Observational random sample → generalize to that sampled group (no causation). Randomized experiment → supports causation for participants."]
    ],
    ex: [
      [
        "Picking the least biased sampling plan",
        r`A city wants to estimate the average number of books residents read per year. Compare polling 200 people leaving the public library versus randomly selecting 200 addresses from the full city utility list.`,
        [
          ["People leaving a library already read far more than typical residents, creating strong selection bias."],
          ["Randomly selecting from the full city address list gives all households a fair chance and is far less biased."]
        ]
      ],
      [
        "Evaluating what a sample result justifies",
        r`A student flips a coin $20$ times and gets $17$ heads. Under a fair coin ($p = 0.5$), getting $17$ or more heads happens less than $0.2\%$ of the time. What does this support?`,
        [
          ["Because $17$ or more heads is extremely unlikely by chance alone under a fair coin, it gives convincing evidence that THIS coin is biased toward heads."],
          ["It does NOT prove all coins from that mint are biased, nor does it prove with 100% certainty that the coin cannot be fair."]
        ]
      ]
    ],
    traps: [
      ["Generalizing beyond the sampled group", r`A random sample of 12th graders at one school supports conclusions about 12th graders at that school, NOT all high schoolers nationwide.`, r`\text{all US teens}`, r`\text{12th graders at that school only}`],
      ["Treating a large convenience sample as unbiased", r`Asking 1,000 volunteers on a sports blog is STILL biased — larger sample size reduces random noise, not selection bias.`, r`1{,}000 \text{ volunteers is unbiased}`, r`100 \text{ randomly chosen residents is less biased}`]
    ],
    dbg: {
      prompt: "A gym surveys 500 members who enter on Monday morning and finds 88% exercise daily. A report concludes 88% of city adults exercise daily. Find the first line that goes wrong.",
      lines: ["~500 people is a large sample size", "~88% of surveyed gym members reported exercising daily", "~Therefore, about 88% of all adults in the city exercise daily"],
      err: 2,
      reasons: ["Surveying only gym members introduces selection bias and cannot generalize to all adults in the city.", "500 people is too small a number to compute a percentage.", "You must divide 88% by 7 days of the week."],
      counter: "Adults who never visit a gym had a 0% chance of being surveyed, so the sample vastly overstates the city-wide rate.",
      fixed: r`\text{Conclusion applies only to Monday-morning gym members, not all city adults}`
    },
    contrast: [
      "Random sample vs. randomized experiment",
      "Random sample (survey)",
      r`\text{Random selection} \implies \text{generalize to population}`,
      "Supports estimating a population percentage or mean, but NOT proving cause and effect.",
      "Randomized experiment",
      r`\text{Random assignment} \implies \text{supports cause and effect}`,
      "Assigning treatments at random balances lurking factors so differences can be attributed to the treatment."
    ],
    prereqs: ["U7.S1"]
  }),

  "U7.S4": lesson({
    id: "U7.S4",
    minutes: 10,
    why: r`Probability averages 2.75 questions per Enhanced ACT form, more than any other skill. Questions cover conditional probability from two-way tables, dependent draws without replacement, and independent repeated trials. In each one, start by finding the right denominator.`,
    intuition: r`**Conditional probability**, $P(A \mid B)$, is read "A given B." Look only at group $B$ and ignore every row or column outside it. Put the count of $(A \text{ and } B)$ on top and the total of $B$ on the bottom.

For draws in several steps, check whether the first item is put back.

With replacement, the denominator stays the same.

Without replacement, the denominator drops by 1 on the second draw. The numerator also drops by 1 if you want the same type again.`,
    rule: {
      label: "Conditional probability and replacement rule",
      latex: r`P(A \mid B) = \frac{n(A \cap B)}{n(B)};\qquad P(A \cup B) = P(A) + P(B) - P(A \cap B)`,
      summary: "Use the total of the 'given' group as the denominator for P(A | B), subtract the overlap for unions, and reduce counts by 1 on dependent draws without replacement."
    },
    steps: [
      ["Identify the exact denominator first", "Look for 'given that' or 'if a person from group B is chosen.' These words change the denominator from the grand total to group B's total."],
      ["Locate the intersection cell for the numerator", "In a two-way table, read the single cell where both row and column conditions hold."],
      ["Check replacement and independence for multi-step events", "Multiply probabilities for independent trials; drop total (and matching count) by 1 when drawing without replacement."],
      ["Subtract the overlap on 'A or B' unions", "Use n(A) + n(B) - n(A and B) so shared items are never double-counted."]
    ],
    ex: [
      [
        "Conditional probability from a two-way table",
        r`In a survey of $100$ adults, $40$ prefer tea ($24$ drink it in the morning, $16$ in the afternoon) and $60$ prefer coffee ($36$ morning, $24$ afternoon). Given that a randomly selected adult prefers tea, what is the probability they drink it in the morning?`,
        [
          ["Shrink the denominator to the 'given' group: the $40$ tea drinkers (not all 100 adults)."],
          ["Put the tea-and-morning count ($24$) over the tea total ($40$).", r`P(\text{Morning} \mid \text{Tea}) = \frac{24}{40} = \frac{3}{5} = 0.60`]
        ]
      ],
      [
        "Without replacement vs. with replacement",
        r`A bag holds $4$ red marbles and $6$ blue marbles. Two marbles are drawn at random. Find the probability both are red (a) without replacement and (b) with replacement.`,
        [
          [r`Without replacement: after drawing 1 red, $3$ red remain out of $9$ total.`, r`\frac{4}{10} \cdot \frac{3}{9} = \frac{12}{90} = \frac{2}{15}`],
          [r`With replacement: the marble goes back, so both draws are $\frac{4}{10}$.`, r`\frac{4}{10} \cdot \frac{4}{10} = \frac{16}{100} = \frac{4}{25}`]
        ]
      ]
    ],
    traps: [
      ["Using the grand total as the denominator for P(A | B)", r`For $P(\text{Morning} \mid \text{Tea})$, dividing $24$ by $100$ computes $P(\text{Morning and Tea})$, not the conditional probability $24/40$.`, r`\frac{24}{100} = 0.24`, r`\frac{24}{40} = 0.60`],
      ["Forgetting to decrement counts without replacement", r`Drawing two red marbles without replacement uses $\frac{4}{10}\cdot\frac{3}{9}$, never $\frac{4}{10}\cdot\frac{4}{10}$.`, r`\frac{4}{10}\cdot\frac{4}{10} = \frac{4}{25}`, r`\frac{4}{10}\cdot\frac{3}{9} = \frac{2}{15}`]
    ],
    dbg: {
      prompt: "In a club of 50 members, 20 play chess, and 12 of those chess players also play guitar. Find P(Guitar | Chess). Find the first line that goes wrong.",
      lines: ["~12 members play both chess and guitar", r`P(\text{Guitar} \mid \text{Chess}) = \frac{12}{50}`, r`= 0.24`],
      err: 1,
      reasons: ["'Given Chess' restricts the denominator to the 20 chess players, giving 12/20 = 0.60 instead of 12/50.", "You should divide 20 by 50 instead.", "You must multiply 12/50 by 20/50."],
      counter: "Out of the 20 chess players, more than half (12 of 20 = 60%) play guitar, so 24% is far too low.",
      fixed: r`P(\text{Guitar} \mid \text{Chess}) = \frac{12}{20} = 0.60`
    },
    prereqs: ["U1.S1", "U1.S4"]
  }),

  "U7.S5": lesson({
    id: "U7.S5",
    minutes: 6,
    why: r`Counting principles, permutations and combinations, and expected value from a probability table appear on roughly three out of four Enhanced ACT forms. For most counting mistakes, one question is the cure: does swapping two chosen items create a different outcome?`,
    intuition: r`When you make a sequence of independent choices, such as 5 yes/no questions or the pieces of an outfit, multiply the number of options in each slot.

When you choose $r$ items from $n$ without repetition, ask whether order matters.

Picking a President and a Vice President makes (Ana, Ben) different from (Ben, Ana). Use a **permutation**, $P(n, r)$.

Picking a 2-person committee makes them the same group. Use a **combination**, $C(n, r)$, which divides out the $r!$ ways to reorder the same items.

**Expected value** is an average weighted by probability. Multiply each outcome by its probability and add.`,
    rule: {
      label: "Permutations, combinations and expected value",
      latex: r`P(n, r) = \frac{n!}{(n - r)!},\qquad C(n, r) = \frac{n!}{r!(n - r)!},\qquad E(X) = \sum x_i P(x_i)`,
      summary: "Multiply slot counts for sequential choices, use P(n, r) when order matters and C(n, r) when it does not, and sum value × probability for expected value."
    },
    steps: [
      ["Draw slots for sequential choices", "Fill each slot with the number of allowed choices (accounting for any condition) and multiply across slots."],
      ["Test whether order matters for subsets", "Different roles or rankings → permutation P(n, r). Identical committee seats → combination C(n, r)."],
      ["Compute expected value as Σ x·P(x)", "Multiply every outcome value by its probability (making sure probabilities sum to 1) and add."]
    ],
    ex: [
      [
        "Expected value from a probability table",
        r`A carnival spinner pays 20 dollars with probability $0.25$, 4 dollars with probability $0.50$, and 0 dollars with probability $0.25$. What is the expected payout per spin, in dollars?`,
        [
          [r`Multiply each payout by its probability.`, r`20(0.25) = 5, \quad 4(0.50) = 2, \quad 0(0.25) = 0`],
          [r`Add the results. The expected payout is 7 dollars per spin, on average.`, r`E = 5 + 2 + 0 = 7\text{ dollars}`]
        ]
      ],
      [
        "Permutation vs. combination from 8 candidates",
        r`From $8$ candidates, how many ways can a club choose (a) a president and a vice president, and (b) a 2-person committee?`,
        [
          ["President and VP are distinct roles (order matters): use $P(8, 2)$.", r`P(8, 2) = 8 \cdot 7 = 56`],
          ["A 2-person committee has identical seats (order does not matter): divide by $2!$.", r`C(8, 2) = \frac{8 \cdot 7}{2} = 28`]
        ]
      ]
    ],
    traps: [
      ["Using permutation when order does not matter (or vice versa)", r`Picking 2 committee members from 8 gives $C(8, 2) = 28$, not $P(8, 2) = 56$, because {Ana, Ben} and {Ben, Ana} are one committee.`, r`8 \cdot 7 = 56`, r`\frac{8 \cdot 7}{2!} = 28`]
    ],
    dbg: {
      prompt: "How many different 3-person committees can be chosen from 6 volunteers? Find the first line that goes wrong.",
      lines: ["~Pick 1st member (6 ways), 2nd (5 ways), 3rd (4 ways)", r`6 \cdot 5 \cdot 4 = 120 \text{ committees}`],
      err: 1,
      reasons: ["Committee seats are identical so order does not matter; divide 120 by 3! = 6 to get C(6, 3) = 20 committees.", "You should add 6 + 5 + 4 = 15 instead of multiplying.", "You must multiply by 3! to get 720."],
      counter: "The same three people {A, B, C} were counted 3! = 6 times (ABC, ACB, BAC, BCA, CAB, CBA), so 120 / 6 = 20 distinct committees.",
      fixed: r`C(6, 3) = \frac{6 \cdot 5 \cdot 4}{3 \cdot 2 \cdot 1} = 20`
    },
    contrast: [
      "Order matters vs. order does not matter",
      "President & Vice President (Permutation)",
      r`P(8, 2) = 8 \cdot 7 = 56`,
      "(Ana as Pres, Ben as VP) is different from (Ben as Pres, Ana as VP).",
      "2-Person Committee (Combination)",
      r`C(8, 2) = \frac{8 \cdot 7}{2!} = 28`,
      "Swapping Ana and Ben produces the exact same committee, so divide by 2!."
    ],
    prereqs: ["U7.S4"]
  })
};
