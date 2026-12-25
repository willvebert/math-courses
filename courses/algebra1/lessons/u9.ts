/** Algebra 1 Unit 9 canonical v2 lessons (U9.S1–U9.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U9_LESSONS: Record<string, Lesson> = {
  "U9.S1": {
    id: "U9.S1",
    unit: "U9",
    title: "Dot Plots, Box Plots, IQR & Outliers",
    estimatedMinutes: 12,
    prereqs: [],
    whyItMatters:
      "A long list of numbers is hard to read. A picture and a few key values show where the middle is, how spread out the data are and whether any value is unusual. They also show whether the data are **skewed**, which means stretched out further on one side than the other. In this lesson you will find five key values, draw a box plot from them, and use a rule to decide whether a value counts as an outlier.",
    intuition:
      "Seven students read these numbers of books, already in order:$$2,\\ 4,\\ 5,\\ 7,\\ 8,\\ 10,\\ 20$$\n\nA **dot plot** shows each value as one dot above a number line. If a value appears twice, its dots are stacked.\n\nThe **median** is the middle value, 7. It splits the list into a lower half, 2, 4, 5, and an upper half, 8, 10, 20.\n\nThe median of the lower half is the **first quartile**, $Q_1$. The median of the upper half is the **third quartile**, $Q_3$:$$Q_1 = 4\\text{ and }Q_3 = 10$$\n\nAdd the smallest and largest values and you have the **five-number summary**:$$2,\\ 4,\\ 7,\\ 10,\\ 20$$\n\nA **box plot** draws these five values on a number line. The box goes from $Q_1$ to $Q_3$, with a line at the median. Lines called **whiskers** reach out toward the smallest and largest values. The five values split the data into four parts, each with about 25% of the data. The box holds about the middle 50%.\n\nThe width of the box is the **interquartile range**, or IQR. It measures the spread of the middle half:$$\\text{IQR} = Q_3 - Q_1 = 10 - 4 = 6$$\n\nIs 20 unusually large? An **outlier** is a value far from the rest. To decide, find two limits, called **fences**. Each is 1.5 box widths from the box:$$\\text{Lower fence} = 4 - 1.5(6) = -5$$$$\\text{Upper fence} = 10 + 1.5(6) = 19$$\n\nA value below the lower fence or above the upper fence is an outlier. Since $20 > 19$, it is an outlier. Many box plots show an outlier as a separate dot, and the whisker stops at the last value inside the fences.",
    keyRule: {
      label: "IQR & 1.5 × IQR Outlier Fences",
      latex: r`\text{IQR} = Q_3 - Q_1, \quad \text{Lower Fence} = Q_1 - 1.5\,\text{IQR}, \quad \text{Upper Fence} = Q_3 + 1.5\,\text{IQR}`,
      summary: "Sort the data first. Find $Q_1$, the median and $Q_3$. Subtract to get the IQR. A value is an outlier if it is below $Q_1 - 1.5 \\cdot \\text{IQR}$ or above $Q_3 + 1.5 \\cdot \\text{IQR}$."
    },
    steps: [
      { title: "Sort the data from smallest to largest", body: "A median or quartile found from an unsorted list is usually wrong." },
      { title: "Find the median, then $Q_1$ and $Q_3$", body: "Find the median of the whole list. Then find the median of each half. If the number of values, $n$, is odd, leave the middle value out of both halves." },
      { title: "Find the IQR and the fences", body: "Subtract: $\\text{IQR} = Q_3 - Q_1$. The lower fence is $Q_1 - 1.5(\\text{IQR})$, and the upper fence is $Q_3 + 1.5(\\text{IQR})$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Range vs. IQR",
      left: { title: "Range (Max - Min)", latex: r`\text{Range} = \max - \min`, summary: "Uses only the smallest and largest values, so one outlier can change it a lot." },
      right: { title: "IQR (Q3 - Q1)", latex: r`\text{IQR} = Q_3 - Q_1`, summary: "The width of the middle 50%. One outlier has little or no effect on it." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — 5-Number Summary & IQR",
        prompt: "Find the 5-number summary and IQR of $12, 15, 18, 20, 22, 24, 26, 30, 34$.",
        steps: [
          { latex: r`\begin{gathered}\text{Median} = 22 \\ Q_1 = \frac{15 + 18}{2} = 16.5 \\ Q_3 = \frac{26 + 30}{2} = 28\end{gathered}`, annotation: "Data is already sorted ($n = 9$)." },
          { latex: r`\text{IQR} = 28 - 16.5 = 11.5`, annotation: "Subtract $Q_1$ from $Q_3$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Upper Outlier Fence Test",
        prompt: "If $Q_1 = 20$ and $Q_3 = 28$, is $42$ an outlier?",
        steps: [
          { latex: r`\begin{gathered}\text{IQR} = 8 \\ \Rightarrow \text{Upper Fence} = 28 + 1.5(8) = 40\end{gathered}`, annotation: "Compute $Q_3 + 1.5 \\cdot \\text{IQR}$." },
          { latex: r`\begin{gathered}42 > 40 \\ \Rightarrow \text{Yes, } 42 \text{ is an outlier.}\end{gathered}`, annotation: "Compare $42$ against the upper fence." }
        ]
      }
    ],
    traps: [
      {
        title: "Finding the median or quartiles before sorting",
        text: "The middle spot of an unsorted list can hold any value. In 9, 2, 15, 4, 7, it holds 15, which is the largest. Sorted, the list is 2, 4, 7, 9, 15, and the median is 7.",
        wrongLatex: r`\text{Median of } (9, 2, 15, 4, 7) = 15`,
        rightLatex: r`\text{Sorted: } (2, 4, 7, 9, 15) \Rightarrow \text{Median} = 7`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A data set has $Q_1 = 14$ and $Q_3 = 22$. Find the upper outlier fence. Find the first line that contains a mistake.",
      lines: [
        { latex: r`\text{IQR} = 22 - 14 = 8` },
        { latex: r`\text{Upper fence} = 22 + 1.5(22)` },
        { latex: r`= 22 + 33` },
        { latex: r`= 55` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "$1.5$ should multiply the IQR, which is $8$, not $Q_3$.", correct: true },
        { label: "$1.5$ should multiply $Q_1$, which is $14$, not $Q_3$.", correct: false },
        { label: "$1.5(22)$ should be subtracted from $Q_3$, not added.", correct: false }
      ],
      counterexample: "The fence should be $1.5$ box widths above $Q_3$. The box is $8$ wide, so that is $12$ above, at $34$.",
      fixedLatex: r`\begin{gathered}\text{Upper fence} \\ = 22 + 1.5(8) = 34\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U9.S1"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U9.S2": {
    id: "U9.S2",
    unit: "U9",
    title: "Center, Spread & Standard Deviation",
    estimatedMinutes: 11,
    prereqs: ["U9.S1"],
    whyItMatters:
      "Two datasets can have the same average and very different consistency. In this lesson you will choose the right measures of center and spread for symmetric or skewed data, and compare standard deviations from a graph. Algebra 1, the SAT, the ACT and AP Statistics all test this.",
    intuition:
      "**Standard deviation** (SD) measures the typical distance of data points from the mean. Dots clustered near the center have a small SD. Dots spread toward the edges have a large SD.\n\nThe mean and SD work together for **symmetric** data without outliers. Both use every value, so one extreme value changes them a lot. If a billionaire walks into a room, the mean income and the SD both jump.\n\nWhen data is strongly **skewed** (one side has a long tail) or has extreme outliers, use the median and IQR instead. This pair is **resistant**: extreme values barely change it.",
    keyRule: {
      label: "Shape Determines Your Summary Pair",
      latex: r`\text{Symmetric (no outliers)} \to \text{Mean \& SD}; \qquad \text{Skewed / Outliers} \to \text{Median \& IQR}`,
      summary: "Match distribution shape to its summary pair, and read larger visual scatter around the mean as larger standard deviation."
    },
    steps: [
      { title: "Inspect shape and outliers first", body: "Check if the distribution is roughly symmetric or skewed with extreme outliers." },
      { title: "Pair center and spread together", body: "Always pair Mean with Standard Deviation, and pair Median with IQR." },
      { title: "Compare visual SD by distance from center", body: "More dots piled near the mean = smaller SD; more dots spread far from the mean = larger SD." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Two Matched Statistical Teams",
      left: { title: "Symmetric Team", latex: r`\text{Mean } (\bar{x}) \text{ + Standard Deviation } (s)`, summary: "Ideal for bell-shaped, symmetric data." },
      right: { title: "Resistant Team", latex: r`\text{Median + IQR}`, summary: "Shielded from skew and extreme outliers." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Visual SD Comparison",
        prompt: "Set A is $(9, 10, 10, 10, 11)$ and Set B is $(4, 6, 10, 14, 16)$. Both have mean $10$. Which has larger SD?",
        steps: [
          { latex: r`\text{Set A distances: } 1, 0, 0, 0, 1`, annotation: "SD measures how far the values sit from the mean. Set A's values stay within $1$ unit of $10$." },
          { latex: r`\text{Set B distances: } 6, 4, 0, 4, 6`, annotation: "All but one of Set B's values sit $4$ to $6$ units from $10$." },
          { latex: r`\text{Set B has larger SD}`, annotation: "Set B's values are more spread out around the same mean." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Outlier Effect",
        prompt: "Adding one extreme high outlier ($100$) to $(10, 11, 12, 13, 14)$ affects which measure more: mean or median?",
        steps: [
          { latex: r`\text{Mean: } \frac{60}{5} = 12 \;\to\; \frac{160}{6} \approx 26.7`, annotation: "Adding $100$ raises the sum from $60$ to $160$, and there are now $6$ values." },
          { latex: r`\text{Median: } 12 \;\to\; \frac{12 + 13}{2} = 12.5`, annotation: "With $6$ values, average the two in the middle, $12$ and $13$." },
          { latex: r`\text{The mean changes more}`, annotation: "Mean is pulled strongly toward the outlier; median barely budges." }
        ]
      }
    ],
    traps: [
      {
        title: "Thinking a taller center stack of dots means a larger standard deviation",
        text: "The dots in a tall, narrow stack at the mean are almost no distance from the mean, so the standard deviation is small.",
        wrongLatex: r`\text{Tall center pile} \Rightarrow \text{large SD}`,
        rightLatex: r`\text{Tall center pile} \Rightarrow \text{small SD}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "At a company, 49 workers earn between \\$50,000 and \\$70,000, and the owner earns \\$900,000. Describe a typical salary and the spread. Find the first line that contains a mistake.",
      lines: [
        { text: "One salary is far above the others." },
        { text: "The mean uses every salary, so it best shows a typical one." },
        { text: "Report the mean and the standard deviation." }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "The outlier pulls the mean up. The median stays near a typical salary.", correct: true },
        { label: "The mean leaves out the outlier. It uses only the middle salaries.", correct: false },
        { label: "The mean is always lower than the median when one value is very high.", correct: false }
      ],
      counterexample: "Suppose the 49 workers average \\$60,000. With the owner, the mean is \\$76,800, which is more than any of the 49 workers earn.",
      fixedLatex: r`\text{Use the median and IQR.}`
    },
    widgets: [],
    visual: PICTURES["U9.S2"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U9.S3": {
    id: "U9.S3",
    unit: "U9",
    title: "Two-Way Frequency Tables & Conditional Frequencies",
    estimatedMinutes: 12,
    prereqs: ["U9.S1"],
    whyItMatters:
      "Medical test accuracy, survey analysis, and marketing conversion rates all live inside two-way frequency tables. Identifying the exact denominator—grand total vs. row total vs. column total—is the entire secret to conditional relative frequency.",
    intuition:
      "A two-way table counts two categorical variables at once. Joint relative frequencies divide a cell by the GRAND TOTAL (all participants). Conditional relative frequencies zoom in on ONLY ONE subgroup—signaled by words like 'Given that...', 'Of the students who...', or 'Among those who...'. That condition immediately locks your denominator to that single ROW total or COLUMN total! Notice that $P(A \\mid B)$ and $P(B \\mid A)$ share the exact same intersection cell on top, yet divide by DIFFERENT totals on the bottom!",
    keyRule: {
      label: "Conditional Relative Frequency Formula",
      latex: r`P(A \mid B) = \frac{\text{Count}(A \text{ and } B)}{\text{Total}(B)}`,
      summary: "Read the 'Given B' subgroup first to lock the row or column total as your denominator, then put the overlap cell in the numerator."
    },
    steps: [
      { title: "Identify the GIVEN condition first", body: "Find the phrase 'given that...' or 'of the ...' — that selects one single row or column." },
      { title: "Lock that row or column total as the denominator", body: "Ignore the grand total when computing a conditional frequency." },
      { title: "Place the overlap cell on top and reduce", body: "Divide the intersection cell by the condition total and reduce the fraction." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Row-Conditional vs. Column-Conditional",
      left: { title: "P(On Time | Bus)", latex: r`\frac{\text{Bus \& On Time}}{\text{Total Bus}}`, summary: "Denominator is the Bus ROW total." },
      right: { title: "P(Bus | On Time)", latex: r`\frac{\text{Bus \& On Time}}{\text{Total On Time}}`, summary: "Denominator is the On Time COLUMN total." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Row-Conditional Frequency",
        prompt: "Out of 40 bus riders, 32 arrived on time (out of 100 total students). Find $P(\\text{On Time} \\mid \\text{Bus})$.",
        steps: [
          { latex: r`\text{Denominator} = 40 \text{ (Bus riders)}`, annotation: "Condition restricts to the Bus row." },
          { latex: r`\frac{32}{40} = \frac{4}{5}`, annotation: "Divide overlap by 40 and reduce." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Column-Conditional Frequency",
        prompt: "If 80 total students arrived on time and 32 of them rode the bus, find $P(\\text{Bus} \\mid \\text{On Time})$.",
        steps: [
          { latex: r`\frac{\text{Bus and On Time}}{\text{On Time}} = \frac{32}{80}`, annotation: "The condition comes after the bar, so the denominator is now the 80 on-time students." },
          { latex: r`\frac{32}{80} = \frac{2}{5}`, annotation: "Divide the top and bottom by $16$." }
        ]
      }
    ],
    traps: [
      {
        title: "Dividing by the grand total when a condition is stated",
        text: "Dividing by the grand total computes a JOINT probability ($A$ and $B$), not a CONDITIONAL probability ($A$ given $B$).",
        wrongLatex: r`P(\text{On Time} \mid \text{Bus}) = \frac{32}{100}`,
        rightLatex: r`P(\text{On Time} \mid \text{Bus}) = \frac{32}{40} = \frac{4}{5}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Of 120 people surveyed, 50 drink coffee, and 30 of those 50 also prefer mornings. Find $P(\\text{Morning} \\mid \\text{Coffee})$. Find the first line that contains a mistake.",
      lines: [
        { text: "$30$ people are in both groups." },
        { text: "Divide by everyone surveyed, $120$." },
        { latex: r`P(\text{Morning} \mid \text{Coffee}) = \frac{30}{120}` },
        { latex: r`= \frac{1}{4}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Only coffee drinkers count here, so divide by $50$.", correct: true },
        { label: "Everyone else counts here, so divide by $120 - 50 = 70$.", correct: false },
        { label: "Both groups count here, so divide by $30 + 50 = 80$.", correct: false }
      ],
      counterexample: "$30$ of the $50$ coffee drinkers prefer mornings. That is more than half, so $\\frac{1}{4}$ is too small.",
      fixedLatex: r`\begin{gathered}P(\text{Morning} \mid \text{Coffee}) \\ = \frac{30}{50} = \frac{3}{5}\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U9.S3"]!,
    hasWordScaffold: true,
    refresherId: null
  },

  "U9.S4": {
    id: "U9.S4",
    unit: "U9",
    title: "Scatter Plots, Line of Best Fit & Residuals",
    estimatedMinutes: 13,
    prereqs: ["U1.S4", "U9.S1"],
    whyItMatters:
      "A line fitted to real data lets you make predictions and measure how closely each observation matches the model. In this lesson you will compute residuals and use Desmos in Study Mode to look at regression fits. Both lead into SAT data questions and AP Statistics.",
    intuition:
      "A **line of best fit** $\\hat{y} = mx + b$ predicts the average output $\\hat{y}$ for an input $x$. The slope $m$ tells how much $\\hat{y}$ is predicted to change when $x$ goes up by 1. The number $b$ is the predicted value at $x = 0$.\n\nReal data points rarely sit exactly on the line. The vertical error for each point is its **residual**: $e = y - \\hat{y}$. Remember the order alphabetically: **A**ctual minus **P**redicted.\n\nA positive residual means the actual point is above the line, so the model **underpredicted** (its prediction was too low). A negative residual means the point is below the line, so the model **overpredicted**.",
    keyRule: {
      label: "Residual Formula (Actual − Predicted)",
      latex: r`e = y - \hat{y} \qquad (\text{Positive} \Rightarrow \text{above line}; \quad \text{Negative} \Rightarrow \text{below line})`,
      summary: "Plug $x$ into $\\hat{y} = mx + b$ to get the predicted value, then subtract Predicted from Actual ($y - \\hat{y}$)."
    },
    steps: [
      { title: "Identify the observed point (x, y)", body: "Read the actual $x$ and actual $y$ from the table or scatter plot." },
      { title: "Compute the predicted value y-hat", body: "Plug $x$ into the line of best fit $\\hat{y} = mx + b$." },
      { title: "Subtract Actual minus Predicted", body: "Compute $e = y - \\hat{y}$, checking the sign against whether the dot sits above or below the line." }
    ],
    microLabId: "U9.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Negative Residual (Overprediction)",
        prompt: "A trend line is $\\hat{y} = 3x + 12$. Find the residual for the actual point $(4, 21)$.",
        steps: [
          { latex: r`\hat{y} = 3(4) + 12 = 24`, annotation: "Calculate the predicted value at $x = 4$." },
          { latex: r`e = y - \hat{y} = 21 - 24 = -3`, annotation: "Actual ($21$) sits $3$ units below predicted ($24$), so $e = -3$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Interpreting Slope in Context",
        prompt: "For $\\hat{y} = 4.5x + 58$ (test score vs. hours studied $x$), interpret the slope $4.5$.",
        steps: [
          { latex: r`m = \frac{+4.5 \text{ points}}{1 \text{ hour}}`, annotation: "Slope compares the change in $\\hat{y}$ (score) with the change in $x$ (hours)." },
          { latex: r`m = +4.5 \text{ points per hour}`, annotation: "Each additional hour studied is associated with a predicted increase of $4.5$ points." }
        ]
      }
    ],
    traps: [
      {
        title: "Reversing the residual subtraction to Predicted minus Actual",
        text: "Remember alphabetical order: **A**ctual minus **P**redicted ($y - \\hat{y}$). Flipping the order flips the sign.",
        wrongLatex: r`e = \hat{y} - y = 24 - 21 = +3`,
        rightLatex: r`e = y - \hat{y} = 21 - 24 = -3`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "The line of best fit is $\\hat{y} = 2x + 10$. Find the residual for the data point $(5, 16)$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`\hat{y} = 2(5) + 10 = 20` },
        { latex: r`e = 20 - 16` },
        { latex: r`e = 4` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "A residual is actual minus predicted: $16 - 20$.", correct: true },
        { label: "A residual uses the $x$-value, so use $20 - 5$.", correct: false },
        { label: "A residual adds the two values, so use $20 + 16$.", correct: false }
      ],
      counterexample: "The point $(5, 16)$ is below the line, which is at $20$ there. So the residual must be negative.",
      fixedLatex: r`e = y - \hat{y} = 16 - 20 = -4`
    },
    widgets: [],
    visual: PICTURES["U9.S4"]!,
    hasWordScaffold: true,
    refresherId: null
  },

  "U9.S5": {
    id: "U9.S5",
    unit: "U9",
    title: "Residual Plots & Correlation vs. Causation",
    estimatedMinutes: 11,
    prereqs: ["U9.S4"],
    whyItMatters:
      "Numbers alone—even a high correlation $r = 0.92$—can fool you twice: a curved relationship can still yield a large $r$, and observational correlations can trick people into false cause-and-effect headlines. Residual plots and lurking-variable checks are your scientific lie detectors.",
    intuition:
      "A residual plot zooms in on the errors $e = y - \\hat{y}$ across $x$. If a linear model truly fits the data, the errors should look like random static scattered evenly above and below $e = 0$ with NO visible pattern. If the residual plot forms a clean U-shape, arch, or curve, a straight line is the WRONG model (try quadratic or exponential instead!). Separately, the correlation coefficient $r \\in [-1, 1]$ measures ONLY the strength and direction of a LINEAR association—never causation! Always hunt for a lurking third variable (like hot weather driving both ice-cream sales and sunburns) before claiming cause and effect.",
    keyRule: {
      label: "Residual Plot Test & Correlation Boundary",
      latex: r`\text{Random band around } 0 \Rightarrow \text{Linear OK}; \quad \text{Curved residuals} \Rightarrow \text{Nonlinear}; \quad -1 \le r \le 1`,
      summary: "Demand random residual scatter to validate a linear fit, and never infer causation from observational correlation alone."
    },
    steps: [
      { title: "Inspect the residual plot for patterns", body: "Random cloud around $e = 0$ validates linearity; any curve (U-shape or arch) rejects a linear model." },
      { title: "Read correlation r for direction and tightness", body: "$r$ near $+1$ or $-1$ means tight linear trend; $r$ near $0$ means weak linear trend." },
      { title: "Check for lurking variables before claiming causation", body: "Observational studies prove association only; causation requires a controlled randomized experiment." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Good Linear Fit vs. Curved Residual Warning",
      left: { title: "Random Scatter Around e = 0", latex: r`\text{No pattern} \;\Rightarrow\; \text{Linear model appropriate}`, summary: "Balanced positive and negative noise." },
      right: { title: "U-Shaped Residual Curve", latex: r`+ \to - \to + \;\Rightarrow\; \text{Use nonlinear model}`, summary: "Systematic curve means a line misses the bend." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Diagnosing a Curved Residual Plot",
        prompt: "Residuals start positive ($+4, +2$), dip negative ($-3, -4$), and finish positive ($+2, +5$). Is a line appropriate?",
        steps: [
          { latex: r`(+4, +2) \to (-3, -4) \to (+2, +5)`, annotation: "Read the signs from left to right: positive, negative, positive. Residuals from a good linear fit show no pattern." },
          { latex: r`\text{No — curved U-shaped residual plot}`, annotation: "A clear curve signals the underlying relationship is nonlinear." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Spotting a Lurking Variable",
        prompt: "Cities with more coffee shops have more traffic accidents ($r = 0.89$). Does coffee cause accidents?",
        steps: [
          { latex: r`r = 0.89`, annotation: "This is a strong positive correlation. It says the two rise together, not that one causes the other." },
          { latex: r`\text{Lurking variable: total city population}`, annotation: "Larger cities naturally have both more shops and more cars." },
          { latex: r`\text{No — correlation is not causation}`, annotation: "Population can explain both, so the data do not show that coffee causes accidents." }
        ]
      }
    ],
    traps: [
      {
        title: "Equating a strong correlation (r = 0.95) with proven cause and effect",
        text: "Correlation measures association ONLY. Without a controlled experiment, a lurking third variable can explain $r = 0.95$.",
        wrongLatex: r`r = 0.95 \Rightarrow X \text{ causes } Y`,
        rightLatex: r`r = 0.95 \Rightarrow \text{Strong positive linear association (check lurking variables)}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "For a group of children, the correlation between shoe size and reading speed is $r = 0.88$. Find the first line that contains a mistake.",
      lines: [
        { text: "$0.88$ is positive and close to $1$." },
        { text: "So there is a strong positive linear association." },
        { text: "So having larger feet makes children read faster." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "Association does not prove cause. Age affects both shoe size and reading.", correct: true },
        { label: "The direction is reversed. Reading faster makes children's feet grow larger.", correct: false },
        { label: "The association is too weak to use, because $r$ must equal exactly $1$.", correct: false }
      ],
      counterexample: "Older children tend to have larger feet and to read faster. Giving a child larger shoes would not change their reading speed.",
      fixedLatex: r`\begin{gathered}\text{Strong association,} \\ \text{but not proof of cause}\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U9.S5"]!,
    hasWordScaffold: false,
    refresherId: null
  }
};
