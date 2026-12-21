/** Algebra 1 Unit 9 canonical v2 lessons (U9.S1–U9.S5). */
import type { Lesson } from "@vdm/contracts";

const r = String.raw;

export const U9_LESSONS: Record<string, Lesson> = {
  "U9.S1": {
    id: "U9.S1",
    unit: "U9",
    title: "Dot Plots, Box Plots, IQR & Outliers",
    estimatedMinutes: 12,
    prereqs: [],
    whyItMatters:
      "Raw lists of numbers hide patterns until you summarize them visually. Mastering the 5-number summary, box plots, interquartile range (IQR), and the $1.5 \\times \\text{IQR}$ outlier fences lets you diagnose skewed real-world data and spot anomalous measurements objectively.",
    intuition:
      "A box plot splits a sorted dataset into FOUR equal quarters of $25\\%$ each using five landmarks: Minimum, $Q_1$ (median of the lower half), Median, $Q_3$ (median of the upper half), and Maximum. The middle box from $Q_1$ to $Q_3$ holds the central $50\\%$ of the data, and its width $\\text{IQR} = Q_3 - Q_1$ measures the typical middle spread. To test mathematically whether an extreme point is an outlier, build two fences $1.5$ box-widths beyond the box: any value below $Q_1 - 1.5 \\cdot \\text{IQR}$ or above $Q_3 + 1.5 \\cdot \\text{IQR}$ is flagged as an outlier dot!",
    keyRule: {
      label: "IQR & 1.5 × IQR Outlier Fences",
      latex: r`\text{IQR} = Q_3 - Q_1, \quad \text{Lower Fence} = Q_1 - 1.5\,\text{IQR}, \quad \text{Upper Fence} = Q_3 + 1.5\,\text{IQR}`,
      summary: "ALWAYS sort the dataset first, find $Q_1$, Median, and $Q_3$, compute $\\text{IQR} = Q_3 - Q_1$, and apply the $1.5 \\cdot \\text{IQR}$ fences."
    },
    steps: [
      { title: "Sort the dataset from least to greatest", body: "Never find a median or quartile on an unsorted list!" },
      { title: "Find the median, Q1, and Q3", body: "Locate the center median first, then take the medians of the lower and upper halves (excluding the middle element on odd $n$)." },
      { title: "Compute IQR and outlier fences", body: "Subtract $Q_3 - Q_1$ for IQR, then compute $Q_1 - 1.5(\\text{IQR})$ and $Q_3 + 1.5(\\text{IQR})$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Range vs. IQR",
      left: { title: "Range (Max - Min)", latex: r`\text{Range} = \max - \min`, summary: "Uses ONLY the two extremes — easily distorted by 1 outlier." },
      right: { title: "IQR (Q3 - Q1)", latex: r`\text{IQR} = Q_3 - Q_1`, summary: "Width of the middle $50\\%$ — resists outliers cleanly." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — 5-Number Summary & IQR",
        prompt: "Find the 5-number summary and IQR of $12, 15, 18, 20, 22, 24, 26, 30, 34$.",
        steps: [
          { latex: r`\text{Median} = 22, \quad Q_1 = \frac{15 + 18}{2} = 16.5, \quad Q_3 = \frac{26 + 30}{2} = 28`, annotation: "Data is already sorted ($n = 9$)." },
          { latex: r`\text{IQR} = 28 - 16.5 = 11.5`, annotation: "Subtract $Q_1$ from $Q_3$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Upper Outlier Fence Test",
        prompt: "If $Q_1 = 20$ and $Q_3 = 28$, is $42$ an outlier?",
        steps: [
          { latex: r`\text{IQR} = 8 \Rightarrow \text{Upper Fence} = 28 + 1.5(8) = 40`, annotation: "Compute $Q_3 + 1.5 \\cdot \\text{IQR}$." },
          { latex: r`42 > 40 \Rightarrow \text{Yes, } 42 \text{ is an outlier.}`, annotation: "Compare $42$ against the upper fence." }
        ]
      }
    ],
    traps: [
      {
        title: "Finding median or quartiles before sorting the dataset",
        text: "Picking the middle number of an unsorted list gives a completely meaningless value.",
        wrongLatex: r`\text{Median of } (9, 2, 15, 4, 7) = 15`,
        rightLatex: r`\text{Sorted: } (2, 4, 7, 9, 15) \Rightarrow \text{Median} = 7`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the Unsorted Quartile Error",
      prompt: "Given $Q_1 = 14$ and $Q_3 = 22$, a student computed the upper outlier fence as $22 + 1.5(22) = 55$:",
      lines: [
        { latex: r`\text{IQR} = 22 - 14 = 8` },
        { latex: r`\text{Upper Fence} = Q_3 + 1.5 \cdot Q_3 = 55` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Multiply $1.5$ by the IQR ($8$), NOT by $Q_3$: $22 + 1.5(8) = 34$.", correct: true },
        { label: "The IQR is $22 + 14 = 36$.", correct: false },
        { label: "Outlier fences subtract $1.5 \\cdot \\text{IQR}$ from $Q_3$.", correct: false }
      ],
      counterexample: "$22 + 1.5(8) = 34$, so any value above $34$ (such as $40$) is already an outlier!",
      fixedLatex: r`\text{Upper Fence} = 22 + 1.5(8) = 34`
    },
    widgets: [],
    visual: null,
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
      "Two datasets can share the exact same average yet behave completely differently in consistency. Choosing the right center-and-spread pair for symmetric vs. skewed data and comparing standard deviation visually is core data literacy tested across Algebra 1, SAT, ACT, and AP Statistics.",
    intuition:
      "Standard deviation (SD) measures the typical distance of data points away from the mean: tightly clustered dots near the center have a SMALL standard deviation, while dots pushed out toward the edges have a LARGE standard deviation. Think of the mean and SD as a team built for SYMMETRIC, outlier-free data—because they use every single value's distance, one billionaire walking into a room rockets the mean and SD skyward! Whenever data is strongly SKEWED or contains extreme OUTLIERS, switch to the resistant pair: MEDIAN and IQR.",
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
          { latex: r`\text{Set B has larger SD}`, annotation: "Set B's values sit $4$ to $6$ units from $10$, while Set A's stay within $1$ unit." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Outlier Effect",
        prompt: "Adding one extreme high outlier ($100$) to $(10, 11, 12, 13, 14)$ affects which measure more: mean or median?",
        steps: [
          { latex: r`\text{Mean jumps from } 12 \text{ to } 26.7; \quad \text{Median nudges from } 12 \text{ to } 12.5`, annotation: "Mean is pulled strongly toward the outlier; median barely budges." }
        ]
      }
    ],
    traps: [
      {
        title: "Thinking a taller center stack of dots means a larger standard deviation",
        text: "A tall narrow stack at the mean has almost ZERO distance from the mean, so its standard deviation is SMALL!",
        wrongLatex: r`\text{Tall center pile} \Rightarrow \text{large SD}`,
        rightLatex: r`\text{Tall center pile} \Rightarrow \text{small SD}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the Outlier Metric Mistake",
      prompt: "A company's salaries have 49 workers earning \\$50k–\\$70k and 1 CEO earning \\$900k. A student chose Mean and SD:",
      lines: [
        { latex: r`\text{Use Mean and Standard Deviation because they use every salary.}` },
        { latex: r`\text{That gives the most typical worker salary.}` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "The \\$900k outlier strongly skews the data right, so Median and IQR give the accurate typical center and spread.", correct: true },
        { label: "Outliers increase the median more than the mean.", correct: false },
        { label: "Standard deviation is unaffected by outliers.", correct: false }
      ],
      counterexample: "One \\$900k salary drags the mean up by ~\\$17k, whereas the median stays right at the true middle worker!",
      fixedLatex: r`\text{Use Median and IQR (resistant to the extreme outlier).}`
    },
    widgets: [],
    visual: null,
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
          { latex: r`\frac{32}{80} = \frac{2}{5}`, annotation: "Denominator is now the 80 on-time students." }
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
      title: "Spot the Wrong Denominator",
      prompt: "In a survey of 120 people, 50 drink coffee and 30 of those coffee drinkers also prefer mornings. Find $P(\\text{Morning} \\mid \\text{Coffee})$:",
      lines: [
        { latex: r`\text{Overlap (Morning and Coffee)} = 30` },
        { latex: r`P(\text{Morning} \mid \text{Coffee}) = \frac{30}{120} = \frac{1}{4}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Because the condition is Coffee, the denominator must be the 50 coffee drinkers, giving $\\frac{30}{50} = \\frac{3}{5}$.", correct: true },
        { label: "The numerator should be $50$.", correct: false },
        { label: "You must add $30 + 50$ in the denominator.", correct: false }
      ],
      counterexample: "$30$ out of $50$ coffee drinkers is $60\\%$ ($\\frac{3}{5}$), not $25\\%$.",
      fixedLatex: r`P(\text{Morning} \mid \text{Coffee}) = \frac{30}{50} = \frac{3}{5}`
    },
    widgets: [],
    visual: null,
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
      "Fitting a linear trend line to real data lets you make predictions and measure how closely each observation matches the model. Computing residuals accurately—and using Desmos in Study Mode to inspect regression fits—prepares you directly for SAT Data Analysis and AP Statistics.",
    intuition:
      "A line of best fit $\\hat{y} = mx + b$ predicts the average output $\\hat{y}$ for any input $x$: the slope $m$ tells how much $\\hat{y}$ is predicted to change per $+1$ unit of $x$, and $b$ is the predicted value at $x = 0$. Real data points rarely sit directly on the line, so each point has a vertical error called a RESIDUAL: $e = y - \\hat{y}$ (remember A before P: **A**ctual minus **P**redicted!). A positive residual means the actual point sits ABOVE the line (the model underpredicted); a negative residual means the actual point sits BELOW the line (the model overpredicted).",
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
          { latex: r`m = +4.5 \text{ points per hour}`, annotation: "Each additional hour studied is associated with a predicted increase of $4.5$ points." }
        ]
      }
    ],
    traps: [
      {
        title: "Reversing the residual subtraction to Predicted minus Actual",
        text: "Remember alphabetical order: **A**ctual minus **P**redicted ($y - \\hat{y}$). Flipping the order flips the sign!",
        wrongLatex: r`e = \hat{y} - y = 24 - 21 = +3`,
        rightLatex: r`e = y - \hat{y} = 21 - 24 = -3`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the Reversed Residual",
      prompt: "For $\\hat{y} = 2x + 10$ and actual point $(5, 16)$, find the error:",
      lines: [
        { latex: r`\hat{y} = 2(5) + 10 = 20` },
        { latex: r`e = 20 - 16 = +4` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Residual is Actual minus Predicted ($16 - 20 = -4$), not Predicted minus Actual.", correct: true },
        { label: "$2(5) + 10$ equals $17$.", correct: false },
        { label: "Residuals are always positive.", correct: false }
      ],
      counterexample: "The point $(5, 16)$ lies BELOW the line at $(5, 20)$, so its residual must be negative ($-4$).",
      fixedLatex: r`e = y - \hat{y} = 16 - 20 = -4`
    },
    widgets: [],
    visual: null,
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
          { latex: r`\text{No — curved U-shaped residual plot}`, annotation: "A clear curve signals the underlying relationship is nonlinear." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Spotting a Lurking Variable",
        prompt: "Cities with more coffee shops have more traffic accidents ($r = 0.89$). Does coffee cause accidents?",
        steps: [
          { latex: r`\text{No — lurking variable: total city population}`, annotation: "Larger cities naturally have both more shops and more cars." }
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
      title: "Spot the Causation Fallacy",
      prompt: "A study found $r = 0.88$ between children's shoe size and reading speed. Spot the invalid conclusion:",
      lines: [
        { latex: r`\text{There is a strong positive linear correlation } (r = 0.88).` },
        { latex: r`\text{Therefore, buying larger shoes will cause children to read faster.}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Correlation does not imply causation — the lurking variable is AGE (older children both have larger feet and read faster).", correct: true },
        { label: "$r = 0.88$ means a weak negative correlation.", correct: false },
        { label: "Correlation coefficients cannot exceed $0.5$.", correct: false }
      ],
      counterexample: "Putting oversized shoes on a 6-year-old does not improve their reading speed!",
      fixedLatex: r`\text{Strong positive association driven by the lurking variable: age.}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: null
  }
};
