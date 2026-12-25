/** Algebra 1 Unit 4 canonical v2 lessons (U4.S1–U4.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U4_LESSONS: Record<string, Lesson> = {
  "U4.S1": {
    id: "U4.S1",
    unit: "U4",
    title: "Exponent Fluency Review & Rational Exponents",
    estimatedMinutes: 12,
    prereqs: ["U3.S1"],
    whyItMatters:
      "You know what $8^2$ and $8^3$ mean. This lesson gives a meaning to powers such as 8 to the $\\frac{1}{3}$ and 8 to the $\\frac{2}{3}$. A **rational exponent** is an exponent that is a fraction. It connects powers with roots.\n\nWith it, you can work out many fractional powers without a calculator. You will use it again for exponential functions in this unit and for radicals in Unit 8.",
    intuition:
      "What could $8^{1/3}$ mean? Raise it to the third power, and use the rule for a power of a power, which multiplies the exponents:$$(8^{1/3})^3 = 8^{(1/3) \\cdot 3} = 8^1 = 8$$\n\nSo $8^{1/3}$ is the number whose cube is 8. That number is the **cube root** of 8:$$8^{1/3} = \\sqrt[3]{8} = 2$$\n\nThe same reasoning works for other numbers and other roots. The power $b^{1/n}$ is the **nth root** of $b$, written $\\sqrt[n]{b}$. The small $n$ is called the **index** of the root.\n\nNext, try $8^{2/3}$. The fraction $\\frac{2}{3}$ is $\\frac{1}{3}$ times 2, so take the cube root and then square:$$8^{2/3} = (\\sqrt[3]{8})^2 = 2^2 = 4$$\n\nIn general, the denominator is the root and the numerator is the power:$$b^{m/n} = (\\sqrt[n]{b})^m$$\n\nTo remember which is which, think of a plant. The root is at the bottom.\n\nYou could square first: $8^2 = 64$, and $\\sqrt[3]{64} = 4$. The answer is the same, but the numbers are bigger. Taking the root first keeps them small.\n\nA negative exponent means a **reciprocal**, which is 1 divided by the number. It does not make the answer negative:$$8^{-2/3} = \\frac{1}{8^{2/3}} = \\frac{1}{4}$$",
    keyRule: {
      label: "Rational & Negative Exponents",
      latex: r`b^{m/n} = \left(\sqrt[n]{b}\right)^m, \qquad b^{-k} = \frac{1}{b^k}`,
      summary: "The denominator is the index of the root. Take the root first. The numerator is the power. A negative exponent means the reciprocal, not a negative answer. The base $b$ cannot be 0 when the exponent is negative. For an even root, such as a square root or a fourth root, $b$ cannot be negative."
    },
    steps: [
      { title: "Rewrite a negative exponent as a reciprocal", body: "Change $b^{-m/n}$ to $\\frac{1}{b^{m/n}}$. Do not put a negative sign in front of the answer." },
      { title: "Take the root in the denominator", body: "Find $\\sqrt[n]{b}$. Look for perfect squares, cubes and fourth powers, such as 25, 27 and 16." },
      { title: "Raise the root to the power in the numerator", body: "Work out $(\\text{root})^m$. If there is a fraction, simplify it." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Root First vs. Negative Exponent Trap",
      left: { title: "Positive Fractional Power", latex: r`16^{3/4} = (\sqrt[4]{16})^3 = 2^3 = 8`, summary: "Take the 4th root, which is 2. Then cube it." },
      right: { title: "Negative Fractional Power", latex: r`16^{-3/4} = \frac{1}{16^{3/4}} = \frac{1}{8}`, summary: "The answer is the reciprocal of 8, which is $\\frac{1}{8}$. It is not $-8$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Positive Rational Exponent",
        prompt: "Evaluate $27^{2/3}$ without a calculator.",
        steps: [
          { latex: r`\sqrt[3]{27} = 3`, annotation: "Denominator 3 means take the cube root first." },
          { latex: r`3^2 = 9`, annotation: "Numerator 2 means square the result." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Negative Rational Exponent",
        prompt: "Evaluate $8^{-2/3}$.",
        steps: [
          { latex: r`\frac{1}{8^{2/3}}`, annotation: "Flip to a reciprocal for the negative exponent." },
          { latex: r`\frac{1}{(\sqrt[3]{8})^2} = \frac{1}{2^2} = \frac{1}{4}`, annotation: "Take cube root ($2$), then square ($4$)." }
        ]
      }
    ],
    traps: [
      {
        title: "Reading a negative exponent as a negative sign",
        text: "A negative exponent means a reciprocal: $a^{-k} = \\frac{1}{a^k}$. When the base is positive, the answer is always positive, whatever the exponent is.",
        wrongLatex: r`16^{-3/4} = -8`,
        rightLatex: r`16^{-3/4} = \frac{1}{8}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Evaluate without a calculator. Find the first line that contains a mistake.",
      promptLatex: r`8^{2/3}`,
      lines: [
        { latex: r`8^{2/3} = 8 \cdot \frac{2}{3}` },
        { latex: r`= \frac{8 \cdot 2}{3}` },
        { latex: r`= \frac{16}{3}` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "An exponent does not multiply the base. $\\frac{2}{3}$ means cube root, then square.", correct: true },
        { label: "The $2$ is the root and the $3$ is the power, so take a square root, then cube.", correct: false },
        { label: "The fraction should be flipped first, so this should be $8$ times $\\frac{3}{2}$.", correct: false }
      ],
      counterexample: "Cubing $8^{2/3}$ must give $8^2 = 64$. $4^3 = 64$ works, but $\\left(\\frac{16}{3}\\right)^3$ is about $152$.",
      fixedLatex: r`8^{2/3} = (\sqrt[3]{8})^2 = 2^2 = 4`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.POWERS"
  },

  "U4.S2": {
    id: "U4.S2",
    unit: "U4",
    title: "Exponential Functions & Graphs ($f(x)=a\\cdot b^x$)",
    estimatedMinutes: 12,
    prereqs: ["U4.S1", "U3.S2"],
    whyItMatters:
      "Some amounts change by multiplying instead of adding. Savings that earn interest, a spreading virus and radioactive material all work this way. In this lesson you will find the starting value and the multiplier from an equation, a graph or a table, including tables that skip $x$ values. With those two numbers you can predict later amounts.",
    intuition:
      "Start with 5 and double it each time: 5, 10, 20, 40. The rule is:$$f(x) = 5 \\cdot 2^x$$\n\nThe 5 is where you start. The 2 is what you multiply by each time $x$ goes up by 1.\n\nThe general form is $f(x) = a \\cdot b^x$. The number $a$ is the **starting value**. The number $b$ is the **base**, also called the **growth factor**. In this lesson $a$ and $b$ are both positive, and $b$ is not 1, because multiplying by 1 changes nothing.\n\nAt $x = 0$, the power $b^0$ equals 1, so $f(0) = a \\cdot 1 = a$. The graph crosses the $y$-axis at $(0,\\ a)$, its **y-intercept**. For $5 \\cdot 2^x$ that point is $(0,\\ 5)$.\n\nWhen $b$ is greater than 1, the outputs grow, and the graph gets steeper as it rises. This is **exponential growth**.\n\nWhen $b$ is between 0 and 1, the outputs shrink. Start with 80 and multiply by $\\frac{1}{2}$ each time: 80, 40, 20, 10. This is **exponential decay**.\n\nHalf of $a$ positive number is still positive, so these outputs get closer to 0 but never reach it. The graph gets closer and closer to the line $y = 0$ without touching or crossing it. A line that a graph approaches in this way is called an **asymptote**. This one is horizontal.\n\nSome tables skip $x$ values. Suppose $f(0) = 3$ and $f(2) = 48$. The output was multiplied by $48 \\div 3 = 16$, but that took two steps. Each step multiplies by $b$, so:$$b^2 = 16$$$$b = 4$$\n\nUse the positive square root, because $b$ is positive. Check: 3, 12, 48.",
    keyRule: {
      label: "Anatomy of $f(x) = a \\cdot b^x$",
      latex: r`f(0) = a, \quad \frac{f(x + \Delta x)}{f(x)} = b^{\Delta x}, \quad \text{Asymptote: } y = 0, \quad \text{Range: } (0, \infty)`,
      summary: "The starting value is $a$, and each step of 1 in $x$ multiplies the output by $b$. The symbol $\\Delta x$ (\"delta $x$\") means the change in $x$, so a jump of $\\Delta x$ multiplies the output by $b$ to the power $\\Delta x$. The horizontal asymptote is $y = 0$. The **domain** (all allowed inputs) is every real number, $(-\\infty, \\infty)$. The **range** (all possible outputs) is every positive number, $(0, \\infty)$."
    },
    steps: [
      { title: "Find $a$, the $y$-intercept", body: "Read the output at $x = 0$. It equals $a$, because $a \\cdot b^0 = a \\cdot 1$." },
      { title: "Check how far $x$ jumps in a table", body: "Divide one output by the output before it. This is the **ratio**. If $x$ went up by 1, the ratio is $b$. If $x$ went up by 2, the ratio is $b^2$, so take the positive square root." },
      { title: "Do the power first", body: "To find an output, raise $b$ to the power $x$. Then multiply by $a$." }
    ],
    microLabId: "U4.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Order of Operations on a * b^x",
        prompt: "Evaluate $f(3)$ for $f(x) = 4 \\cdot 2^x$.",
        steps: [
          { latex: r`2^3 = 8`, annotation: "Apply the exponent only to the base $2$." },
          { latex: r`f(3) = 4 \cdot 8 = 32`, annotation: "Multiply by $a = 4$ afterward." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Finding b When Delta x = 2",
        prompt: "An exponential function passes through $(0, 5)$ and $(2, 45)$. Find $b$.",
        steps: [
          { latex: r`\frac{45}{5} = 9 = b^2`, annotation: "Two steps in $x$ multiply $y$ by $b^2$." },
          { latex: r`b = \sqrt{9} = 3`, annotation: "Take the positive square root since $b > 0$." }
        ]
      }
    ],
    traps: [
      {
        title: "Multiplying $a$ and $b$ before using the exponent",
        text: "The order of operations puts powers before multiplication. In $4 \\cdot 2^3$, the exponent belongs only to the 2. Work out $2^3 = 8$, then $4 \\cdot 8 = 32$. So $4 \\cdot 2^x$ is not the same rule as $8^x$.",
        wrongLatex: r`4 \cdot 2^3 = 8^3 = 512`,
        rightLatex: r`4 \cdot 2^3 = 4 \cdot 8 = 32`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find $f(x) = a \\cdot b^x$ if $f(0) = 3$ and $f(2) = 12$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`a = 3` },
        { latex: r`\frac{f(2)}{f(0)} = \frac{12}{3} = 4` },
        { latex: r`b = 4` },
        { latex: r`f(x) = 3 \cdot 4^x` }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "$x$ went up by $2$, so $b^2 = 4$ and $b = 2$.", correct: true },
        { label: "$b$ should be $12 - 3 = 9$, the change in output.", correct: false },
        { label: "$b$ should be $4 \\cdot 2 = 8$, because $x$ went up by $2$.", correct: false }
      ],
      counterexample: "Check $x = 2$: $3 \\cdot 4^2 = 48$, but $f(2)$ should be $12$.",
      fixedLatex: r`\begin{gathered}b^2 = 4 \\ b = 2 \\ f(x) = 3 \cdot 2^x\end{gathered}`
    },
    widgets: [],
    visual: PICTURES["U4.S2"]!,
    hasWordScaffold: false,
    refresherId: "REF.POWERS"
  },

  "U4.S3": {
    id: "U4.S3",
    unit: "U4",
    title: "Exponential Growth, Decay & Compound Multipliers",
    estimatedMinutes: 13,
    prereqs: ["U4.S2"],
    whyItMatters:
      "Every bank account, car depreciation schedule, loan interest rate, and inflation calculation runs on exponential growth and decay multipliers. Knowing the difference between the percent rate $r$ and the base multiplier $1 \\pm r$ protects you from the #1 modeling trap.",
    intuition:
      "Suppose a \\$1,000 laptop loses $15\\%$ of its value each year. After one year, how much value REMAINS? Not $15\\%$—$85\\%$ remains ($100\\% - 15\\% = 85\\%$, or $0.85$). That is why exponential decay uses $b = 1 - r$ and exponential growth uses $b = 1 + r$. For compound interest paid $n$ times per year (annually $n=1$, quarterly $n=4$, monthly $n=12$), each compounding period adds $\\frac{r}{n}$ of interest over $nt$ total periods: $A = P(1 + \\frac{r}{n})^{nt}$.",
    keyRule: {
      label: "Percent Multiplier & Compound Interest",
      latex: r`f(t) = a(1 \pm r)^t, \qquad A = P\left(1 + \frac{r}{n}\right)^{nt}`,
      summary: "Convert percent rate $r$ to a decimal first, then compute the base multiplier $b = 1 + r$ (growth) or $b = 1 - r$ (decay)."
    },
    steps: [
      { title: "Convert percentage rate r to decimal", body: "Divide the percentage by $100$ (e.g., $6\\% = 0.06$, $15\\% = 0.15$)." },
      { title: "Build the base multiplier b", body: "Add to $1$ for growth ($1 + r$) or subtract from $1$ for decay ($1 - r$)." },
      { title: "Plug compounding frequency n cleanly", body: "For compound interest, divide $r$ by $n$ inside parentheses and multiply $n \\cdot t$ in the exponent." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Rate r vs. Multiplier b",
      left: { title: "15% Decay", latex: r`r = 0.15 \;\Rightarrow\; b = 1 - 0.15 = 0.85`, summary: "Keeps $85\\%$ each year." },
      right: { title: "15% Growth", latex: r`r = 0.15 \;\Rightarrow\; b = 1 + 0.15 = 1.15`, summary: "Multiplies by $1.15$ each year." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Decay Multiplier",
        prompt: "A population of 600 decreases by $12\\%$ each year. Write $P(t)$.",
        steps: [
          { latex: r`r = 0.12 \Rightarrow b = 1 - 0.12 = 0.88`, annotation: "Subtract $r$ from $1$." },
          { latex: r`P(t) = 600(0.88)^t`, annotation: "Assemble $a \\cdot b^t$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Quarterly Compounding",
        prompt: "Find the balance of \\$2,000 at $8\\%$ compounded quarterly ($n=4$) for $3$ years.",
        steps: [
          { latex: r`A = 2000\left(1 + \frac{0.08}{4}\right)^{4 \cdot 3} = 2000(1.02)^{12}`, annotation: "Divide rate by $4$ and use $12$ periods." },
          { latex: r`A \approx 2536.48`, annotation: "Evaluate and round to the nearest cent." }
        ]
      }
    ],
    traps: [
      {
        title: "Using the decay rate r directly as the base b",
        text: "Putting $0.12$ as the base models an $88\\%$ crash each year instead of a $12\\%$ decrease.",
        wrongLatex: r`P(t) = 600(0.12)^t`,
        rightLatex: r`P(t) = 600(0.88)^t`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A \\$500 tablet loses 20% of its value each year. Write a model for its value and find the value after 1 year. Find the first line that contains a mistake.",
      lines: [
        { latex: r`20\% = 0.20` },
        { latex: r`V(t) = 500(0.20)^t` },
        { latex: r`V(1) = 500(0.20)` },
        { latex: r`V(1) = 100` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Losing $20\\%$ leaves $80\\%$, so the base should be $0.80$.", correct: true },
        { label: "The value changes by $20\\%$, so the base should be $1.20$.", correct: false },
        { label: "The $20\\%$ should be negative, so the base is $-0.20$.", correct: false }
      ],
      counterexample: "$20\\%$ of \\$500 is \\$100. After losing \\$100, the tablet is worth \\$400, not \\$100.",
      fixedLatex: r`\begin{gathered}V(t) = 500(0.80)^t \\ V(1) = 400\end{gathered}`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: true,
    refresherId: "REF.POWERS"
  },

  "U4.S4": {
    id: "U4.S4",
    unit: "U4",
    title: "Geometric Sequences",
    estimatedMinutes: 11,
    prereqs: ["U3.S6", "U4.S2"],
    whyItMatters:
      "Geometric sequences are the discrete cousins of exponential functions, advancing by multiplication instead of addition at every step. Mastering common ratios—including fractional decay ratios and alternating negative ratios—gives you instant fluency for geometric series, bouncing-ball models, and SAT or ACT sequence problems.",
    intuition:
      "In an arithmetic sequence you ADD a constant $d$ each step; in a geometric sequence you MULTIPLY by a constant common ratio $r = \\frac{a_2}{a_1}$ each step. Just like arithmetic sequences, reaching term $n$ from term $a_1$ takes $(n - 1)$ multiplications of $r$, giving $a_n = a_1 \\cdot r^{n - 1}$. Watch for negative ratios like $r = -2$: the signs alternate $+, -, +, -$ because even powers of $r$ are positive and odd powers of $r$ are negative.",
    keyRule: {
      label: "Explicit Geometric Sequence Formula",
      latex: r`a_n = a_1 \cdot r^{n - 1}, \qquad r = \frac{a_2}{a_1}`,
      summary: "Divide consecutive terms to find $r$, then multiply $a_1$ by $r^{n - 1}$ (wrap negative $r$ in parentheses)."
    },
    steps: [
      { title: "Find the common ratio r", body: "Divide $a_2 / a_1$ and verify $a_3 / a_2$ matches the same ratio." },
      { title: "Write the explicit formula", body: "Substitute $a_1$ and $r$ into $a_n = a_1 \\cdot (r)^{n - 1}$." },
      { title: "Apply the exponent n - 1 first", body: "Compute $r^{n - 1}$ BEFORE multiplying by $a_1$." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Arithmetic vs. Geometric Sequences",
      left: { title: "Arithmetic (Add d)", latex: r`a_n = a_1 + (n - 1)d`, summary: "Constant difference $a_2 - a_1$." },
      right: { title: "Geometric (Multiply r)", latex: r`a_n = a_1 \cdot r^{n - 1}`, summary: "Constant ratio $a_2 / a_1$." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Alternating Negative Ratio",
        prompt: "Find $a_4$ for $5, -10, 20, \\dots$",
        steps: [
          { latex: r`r = \frac{-10}{5} = -2`, annotation: "Notice the alternating signs mean $r < 0$." },
          { latex: r`a_4 = 5(-2)^{4 - 1} = 5(-8) = -40`, annotation: "Raise $(-2)^3 = -8$ first, then multiply by $5$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Fractional Decay Ratio",
        prompt: "Find $a_4$ for $24, 12, 6, \\dots$",
        steps: [
          { latex: r`r = \frac{12}{24} = \frac{1}{2}`, annotation: "Each term is half the previous term." },
          { latex: r`a_4 = 24\left(\frac{1}{2}\right)^3 = \frac{24}{8} = 3`, annotation: "Evaluate $\\left(\\frac{1}{2}\\right)^3 = \\frac{1}{8}$ first." }
        ]
      }
    ],
    traps: [
      {
        title: "Using exponent n instead of n - 1 on the common ratio",
        text: "Since $a_1$ is already the first term ($r^0 = 1$), the 4th term uses $r^3$, not $r^4$.",
        wrongLatex: r`a_4 = a_1 \cdot r^4`,
        rightLatex: r`a_4 = a_1 \cdot r^3`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Find the 4th term of the sequence. Find the first line that contains a mistake.",
      promptLatex: r`3,\ 6,\ 12,\ \dots`,
      lines: [
        { latex: r`a_1 = 3,\quad r = 2` },
        { latex: r`a_4 = 3 \cdot 2^4` },
        { latex: r`a_4 = 3 \cdot 16` },
        { latex: r`a_4 = 48` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Term $4$ is $3$ steps after term $1$, so the exponent is $3$.", correct: true },
        { label: "The $3$ and $2$ should be multiplied first, which gives $6^4$.", correct: false },
        { label: "The base should be $3$, because the first two terms differ by $3$.", correct: false }
      ],
      counterexample: "List the terms: $3, 6, 12, 24$. The 4th term is $24$, and $48$ is the 5th.",
      fixedLatex: r`a_4 = 3 \cdot 2^{4 - 1} = 24`
    },
    widgets: [],
    visual: null,
    hasWordScaffold: false,
    refresherId: "REF.POWERS"
  },

  "U4.S5": {
    id: "U4.S5",
    unit: "U4",
    title: "Linear vs. Exponential Growth Models",
    estimatedMinutes: 11,
    prereqs: ["U1.S4", "U4.S3"],
    whyItMatters:
      "Choosing between a linear and an exponential model is an important skill in data science, finance and algebra. The choice matters most in the long run, because even a small exponential growth rate eventually overtakes a steep line.",
    intuition:
      "Linear growth adds a fixed amount per unit of time, such as \\$50 per month. In an evenly spaced table, the **first differences** $y_2 - y_1$ are constant, and the graph is a straight line.\n\nExponential growth multiplies by a fixed factor, or adds a fixed percentage, per unit of time, such as $5\\%$ per month. The **ratios** $y_2 / y_1$ are constant, and the graph curves upward like a J.\n\nA linear model with a head start can lead early on. But exponential growth adds more at every step, so any growing exponential (starting value above 0 and $b > 1$) always overtakes every linear function in the long run.",
    keyRule: {
      label: "Differences vs. Ratios Test",
      latex: r`\text{Linear: } \Delta y = \text{const} \qquad \text{Exponential: } \frac{y_{k+1}}{y_k} = \text{const}`,
      summary: "Check equal-step tables with subtraction first (linear) and division second (exponential)."
    },
    steps: [
      { title: "Verify uniform x-spacing", body: "Confirm consecutive $x$-values step by the same $\\Delta x$ before testing outputs." },
      { title: "Test first differences", body: "Subtract consecutive $y$-values; if identical, the model is linear." },
      { title: "Test consecutive ratios", body: "Divide consecutive $y$-values; if identical, the model is exponential." }
    ],
    microLabId: "U4.M2",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1 — Classifying a Table",
        prompt: "Classify $(0, 4), (1, 12), (2, 36), (3, 108)$.",
        steps: [
          { latex: r`\Delta y: 8,\; 24,\; 72 \text{ (not constant)}`, annotation: "Differences are growing, so it is not linear." },
          { latex: r`\text{Ratios: } \frac{12}{4} = \frac{36}{12} = \frac{108}{36} = 3`, annotation: "Constant ratio $3$ confirms exponential $f(x) = 4 \\cdot 3^x$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2 — Phrase Recognition",
        prompt: "Compare 'gains 200 users per week' vs. 'gains $8\\%$ more users each week'.",
        steps: [
          { latex: r`\text{+200/week} \to \text{Linear } (m = 200)`, annotation: "Fixed additive change per week." },
          { latex: r`\text{+8\%/week} \to \text{Exponential } (b = 1.08)`, annotation: "Fixed percentage multiplier per week." }
        ]
      }
    ],
    traps: [
      {
        title: "Assuming a big linear slope beats a small exponential growth rate forever",
        text: "A linear function adds the same constant forever. A growing exponential adds a larger amount at every step, so it always overtakes the line eventually.",
        wrongLatex: r`100x \text{ always exceeds } 1.05^x`,
        rightLatex: r`1.05^x > 100x \text{ for all sufficiently large } x`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A table has the points $(0, 6)$, $(1, 12)$, $(2, 18)$ and $(3, 24)$. Write a model. Find the first line that contains a mistake.",
      lines: [
        { latex: r`\frac{12}{6} = 2` },
        { text: "The outputs double each time." },
        { text: "The model is exponential." },
        { latex: r`f(x) = 6 \cdot 2^x` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Only one pair was tested. The next ratio is $\\frac{18}{12} = 1.5$, not $2$.", correct: true },
        { label: "The outputs are cut in half each time, because $\\frac{6}{12}$ is $\\frac{1}{2}$.", correct: false },
        { label: "The outputs triple each time, because $\\frac{18}{6}$ is $3$.", correct: false }
      ],
      counterexample: "$6 \\cdot 2^2 = 24$, but the table shows $18$ at $x = 2$. Each output is $6$ more than the one before.",
      fixedLatex: r`f(x) = 6x + 6`
    },
    widgets: [],
    visual: PICTURES["U4.S5"]!,
    hasWordScaffold: true,
    refresherId: null
  }
};
