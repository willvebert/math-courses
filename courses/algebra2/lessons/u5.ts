/** Algebra 2 Unit 5 lessons: Rational Expressions & Functions (5.1 to 5.6). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

const r = String.raw;

export const U5_LESSONS: Record<string, Lesson> = {
  "U5.S1": {
    id: "U5.S1",
    unit: "U5",
    title: "Simplifying Rational Expressions & Excluded Values",
    estimatedMinutes: 18,
    prereqs: [],
    whyItMatters:
      "Ratios of polynomials appear whenever you compare a changing total against a changing size, from average production cost to circuit resistance. Reducing a rational expression to lowest terms keeps later algebra manageable, while tracking excluded values prevents silent division by zero.",
    intuition:
      "Start with the numeric fraction $\\frac{12}{18}$. You do not cross out the digit 1 from the top and bottom, because 12 means $10 + 2$, not $1 \\cdot 2$. Instead, you factor both numbers as $\\frac{6 \\cdot 2}{6 \\cdot 3}$ and cancel the common factor 6 to leave $\\frac{2}{3}$.\n\nA **rational expression** (a fraction whose numerator and denominator are polynomials) follows the exact same rule. Consider $\\frac{x^2 + 5x + 6}{x^2 - 4}$. Crossing out $x^2$ would cancel terms that are added, which changes the value of the fraction. Factoring both polynomials first gives $\\frac{(x + 2)(x + 3)}{(x + 2)(x - 2)}$. Now $(x + 2)$ multiplies the whole top and the whole bottom, so it cancels to leave $\\frac{x + 3}{x - 2}$ in **lowest terms** (no common factor other than 1 or $-1$ remains).\n\nDivision by zero is always undefined. Any number that makes the original denominator equal to zero is an **excluded value** (a value left out of the domain). In $\\frac{x^2 + 5x + 6}{x^2 - 4}$, the original denominator $(x + 2)(x - 2)$ is zero at $x = -2$ and $x = 2$. Even after $(x + 2)$ cancels, the original expression is still undefined at $x = -2$, so the simplified form equals the original only when $x \\ne -2$ and $x \\ne 2$.\n\nWatch for **opposite factors** such as $(2 - x)$ and $(x - 2)$. Because $2 - x = -(x - 2)$, their quotient is $-1$ for every $x \\ne 2$.",
    keyRule: {
      label: "Lowest Terms & Excluded Values",
      latex: r`\frac{A \cdot C}{B \cdot C} = \frac{A}{B} \quad (B \ne 0,\; C \ne 0), \qquad \frac{c - x}{x - c} = -1 \quad (x \ne c)`,
      summary: "Factor both polynomials completely, list every zero of the original denominator as an excluded value, and cancel only common factors. Opposite factors cancel to −1."
    },
    steps: [
      { title: "Factor numerator and denominator completely", body: "Pull out any greatest common factor first, then factor quadratics or differences of squares until every factor is prime." },
      { title: "List excluded values before canceling", body: "Set each factor of the original denominator equal to 0 and solve. A value that makes only the numerator 0 is allowed." },
      { title: "Check for opposite factors", body: "If one factor is $c - x$ and another is $x - c$, factor out $-1$ so the matching factor $(x - c)$ appears." },
      { title: "Cancel common factors and test a number", body: "Divide out matching factors that multiply the entire top and bottom, then substitute a safe test value to confirm both forms match." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Factors vs. Terms",
      left: {
        title: "Cancel Factors (Valid)",
        latex: r`\frac{(x + 2)(x + 3)}{(x + 2)(x - 2)} = \frac{x + 3}{x - 2}`,
        summary: "Here $(x + 2)$ multiplies the whole numerator and the whole denominator, so dividing top and bottom by $(x + 2)$ preserves the value for $x \\ne -2, 2$."
      },
      right: {
        title: "Cancel Terms (Invalid)",
        latex: r`\frac{x^2 + 5x + 6}{x^2 - 4} \ne \frac{5x + 6}{-4}`,
        summary: "Here $x^2$ is added to other terms. At $x = 1$, the original is $\\frac{12}{-3} = -4$, while $\\frac{11}{-4} = -2.75$."
      }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Factoring and Tracking Excluded Values",
        prompt: "Simplify $\\frac{x^2 + 5x + 6}{x^2 - 4}$ and list all excluded values.",
        steps: [
          { latex: r`\frac{(x + 2)(x + 3)}{(x + 2)(x - 2)}`, annotation: "Factor the trinomial numerator and the difference-of-squares denominator." },
          { latex: r`x + 2 = 0 \;\text{or}\; x - 2 = 0 \;\Rightarrow\; x \ne -2,\; x \ne 2`, annotation: "Find the excluded values from the original denominator before canceling." },
          { latex: r`\frac{x + 3}{x - 2} \quad (x \ne -2,\; x \ne 2)`, annotation: "Cancel the common factor $(x + 2)$. Testing $x = 3$ gives $\\frac{30}{5} = 6$ and $\\frac{6}{1} = 6$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Opposite Factors",
        prompt: "Simplify $\\frac{6 - x - x^2}{x^2 - 4}$. Write the answer in lowest terms.",
        steps: [
          { latex: r`\frac{(2 - x)(x + 3)}{(x - 2)(x + 2)}`, annotation: "Factor both polynomials completely. Excluded values are $x = 2$ and $x = -2$." },
          { latex: r`\frac{-(x - 2)(x + 3)}{(x - 2)(x + 2)}`, annotation: "Rewrite the opposite factor $2 - x$ as $-(x - 2)$." },
          { latex: r`-\frac{x + 3}{x + 2} \quad (x \ne 2,\; x \ne -2)`, annotation: "Cancel $(x - 2)$ and keep the negative sign in front. At $x = 0$, both forms equal $-\\frac{3}{2}$." }
        ]
      }
    ],
    traps: [
      {
        title: "Canceling added terms instead of factors",
        text: "You can divide out a factor only when it multiplies the entire numerator and the entire denominator.",
        wrongLatex: r`\frac{x + 5}{x + 2} = \frac{5}{2}`,
        rightLatex: r`\frac{x + 5}{x + 2} \text{ is already in lowest terms}`
      },
      {
        title: "Dropping the negative sign on opposite factors",
        text: "Factors like $(3 - x)$ and $(x - 3)$ are negatives of each other, so their ratio is $-1$, not $1$.",
        wrongLatex: r`\frac{3 - x}{x - 3} = 1`,
        rightLatex: r`\frac{3 - x}{x - 3} = \frac{-(x - 3)}{x - 3} = -1`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A student simplified $\\frac{x^2 - 9}{x^2 + 3x}$ and listed its excluded values. Find the first line that contains a mistake.",
      lines: [
        { latex: r`\frac{(x - 3)(x + 3)}{x(x + 3)}` },
        { latex: r`\frac{x - 3}{x}, \quad \text{excluded: } x = 0 \text{ only}` },
        { latex: r`\text{Check at } x = 1: \frac{1 - 9}{1 + 3} = -2 \text{ and } \frac{1 - 3}{1} = -2` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Excluded values come from the original denominator, so $x = -3$ stays excluded.", correct: true },
        { label: "The difference of squares $x^2 - 9$ in the numerator should factor as $(x - 3)(x - 3)$ instead.", correct: false },
        { label: "The value $x = 3$ makes the numerator zero, so it must also be listed as an excluded value.", correct: false }
      ],
      counterexample: "At $x = -3$, the original denominator $(-3)^2 + 3(-3) = 9 - 9 = 0$, so the original expression is undefined even though $\\frac{-3 - 3}{-3} = 2$ is defined.",
      fixedLatex: r`\frac{x - 3}{x} \quad (x \ne 0,\; x \ne -3)`
    },
    widgets: [],
    visual: PICTURES["U5.S1"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U5.S2": {
    id: "U5.S2",
    unit: "U5",
    title: "Multiplying & Dividing Rational Expressions",
    estimatedMinutes: 17,
    prereqs: ["U5.S1"],
    whyItMatters:
      "Rates, unit conversions, and geometric ratios often require multiplying or dividing fractions that contain variables. Factoring before multiplying avoids bulky fourth-degree polynomials and makes common factors visible right away.",
    intuition:
      "To multiply $\\frac{8}{15} \\cdot \\frac{5}{12}$, multiplying straight across gives $\\frac{40}{180}$, which you still have to reduce. Factoring first as $\\frac{4 \\cdot 2}{3 \\cdot 5} \\cdot \\frac{5}{4 \\cdot 3}$ lets you cancel 4 and 5 immediately to get $\\frac{2}{9}$.\n\nRational multiplication works the same way. In $\\frac{(x + 3)(x - 4)}{x - 2} \\cdot \\frac{2(x - 2)}{(x - 4)(x + 5)}$, every numerator factor multiplies the whole top and every denominator factor multiplies the whole bottom. Canceling the matching pairs $(x - 4)$ and $(x - 2)$ leaves $\\frac{2(x + 3)}{x + 5}$ without ever expanding a cubic.\n\nDividing by a fraction means multiplying by its **reciprocal** (the fraction with numerator and denominator swapped). For $\\frac{A}{B} \\div \\frac{C}{D} = \\frac{A}{B} \\cdot \\frac{D}{C}$, flip only the second fraction, which is the **divisor** (the expression you divide by).\n\nBecause dividing by zero is undefined, a division problem has three sources of excluded values: any zero of $B$, any zero of $D$, and any zero of $C$ (since $C = 0$ makes the whole divisor $\\frac{C}{D}$ equal to zero).",
    keyRule: {
      label: "Multiplying & Dividing Rationals",
      latex: r`\frac{A}{B} \cdot \frac{C}{D} = \frac{AC}{BD}, \qquad \frac{A}{B} \div \frac{C}{D} = \frac{A}{B} \cdot \frac{D}{C} \quad (B, C, D \ne 0)`,
      summary: "To divide, multiply by the reciprocal of the divisor. Factor every polynomial completely before canceling, and exclude every zero of B, D, and C."
    },
    steps: [
      { title: "Rewrite division as multiplication", body: "If the problem divides by a fraction, keep the first fraction, change $\\div$ to $\\cdot$, and flip the second fraction." },
      { title: "Factor every numerator and denominator", body: "Factor all four polynomials completely before multiplying any binomials together." },
      { title: "Track excluded values", body: "Exclude every zero of both original denominators, plus any zero of the divisor's original numerator." },
      { title: "Cancel shared factors across the product", body: "Cancel any factor present in a numerator and a denominator, then multiply the remaining factors." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Excluded Values: Multiplication vs. Division",
      left: {
        title: "Multiplication",
        latex: r`\frac{x + 1}{x - 2} \cdot \frac{x + 4}{x - 5}`,
        summary: "Exclude zeros of the two denominators only: $x \\ne 2$ and $x \\ne 5$. Setting $x = -4$ multiplies by $0$, which is defined."
      },
      right: {
        title: "Division",
        latex: r`\frac{x + 1}{x - 2} \div \frac{x + 4}{x - 5}`,
        summary: "Exclude $x \\ne 2$, $x \\ne 5$, AND $x \\ne -4$, because $x = -4$ makes the divisor $\\frac{x + 4}{x - 5}$ equal to $0$."
      }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Dividing Rational Expressions",
        prompt: "Divide $\\frac{x^2 + 2x - 8}{x - 3} \\div \\frac{x^2 - x - 2}{2x - 6}$. Write the answer in lowest terms.",
        steps: [
          { latex: r`\frac{x^2 + 2x - 8}{x - 3} \cdot \frac{2x - 6}{x^2 - x - 2}`, annotation: "Multiply by the reciprocal of the second fraction (the divisor)." },
          { latex: r`\frac{(x + 4)(x - 2)}{x - 3} \cdot \frac{2(x - 3)}{(x - 2)(x + 1)}`, annotation: "Factor all four polynomials completely." },
          { latex: r`\frac{2(x + 4)}{x + 1} \quad (x \ne 3,\; 2,\; -1)`, annotation: "Cancel the matching factors $(x - 3)$ and $(x - 2)$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Finding Length from Area and Width",
        prompt: "A rectangle has area $\\frac{x^2 - 9}{x^2 + 2x}$ and width $\\frac{x - 3}{x}$. Find its length in lowest terms.",
        steps: [
          { latex: r`\text{length} = \frac{x^2 - 9}{x^2 + 2x} \div \frac{x - 3}{x} = \frac{x^2 - 9}{x^2 + 2x} \cdot \frac{x}{x - 3}`, annotation: "Divide area by width by multiplying by the reciprocal of the width." },
          { latex: r`\frac{(x - 3)(x + 3)}{x(x + 2)} \cdot \frac{x}{x - 3}`, annotation: "Factor the difference of squares on top and factor $x$ from the denominator." },
          { latex: r`\frac{x + 3}{x + 2}`, annotation: "Cancel $(x - 3)$ and $x$. Checking length times width recovers $\\frac{x^2 - 9}{x^2 + 2x}$." }
        ]
      }
    ],
    traps: [
      {
        title: "Flipping the first fraction instead of the divisor",
        text: "Division is not commutative. Keep the dividend (first fraction) unchanged and take the reciprocal of the divisor (second fraction).",
        wrongLatex: r`\frac{A}{B} \div \frac{C}{D} = \frac{B}{A} \cdot \frac{C}{D}`,
        rightLatex: r`\frac{A}{B} \div \frac{C}{D} = \frac{A}{B} \cdot \frac{D}{C}`
      },
      {
        title: "Forgetting zeros of the divisor's numerator",
        text: "When you divide by $\\frac{x + 4}{x - 5}$, $x = -4$ causes division by zero even though it starts in a numerator.",
        wrongLatex: r`\text{Excluded from } \frac{x+1}{x-2} \div \frac{x+4}{x-5}: \; 2, 5`,
        rightLatex: r`\text{Excluded: } -4, 2, 5`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A student divided $\\frac{x + 3}{x - 1} \\div \\frac{x + 3}{x + 5}$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`\frac{x - 1}{x + 3} \cdot \frac{x + 3}{x + 5}` },
        { latex: r`\frac{(x - 1)(x + 3)}{(x + 3)(x + 5)}` },
        { latex: r`\frac{x - 1}{x + 5}` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "Division flips the second fraction (the divisor), not the first fraction.", correct: true },
        { label: "You must find a common denominator before multiplying two rational fractions.", correct: false },
        { label: "The factor $(x + 3)$ cannot cancel because it is a sum of two terms.", correct: false }
      ],
      counterexample: "At $x = 2$, $\\frac{5}{1} \\div \\frac{5}{7} = 5 \\cdot \\frac{7}{5} = 7$, whereas $\\frac{2 - 1}{2 + 5} = \\frac{1}{7}$ (the reciprocal).",
      fixedLatex: r`\frac{x + 3}{x - 1} \cdot \frac{x + 5}{x + 3} = \frac{x + 5}{x - 1}`
    },
    widgets: [],
    visual: PICTURES["U5.S2"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U5.S3": {
    id: "U5.S3",
    unit: "U5",
    title: "Adding & Subtracting; Complex Fractions",
    estimatedMinutes: 20,
    prereqs: ["U5.S1"],
    whyItMatters:
      "Combining parallel rates, total travel times, or layered ratios requires adding fractions with different denominators and simplifying fractions stacked inside fractions. Mastering the least common denominator keeps expressions compact and accurate.",
    intuition:
      "Look at the fraction bars for $\\frac{1}{2} + \\frac{1}{3}$. You cannot add the denominators to get $\\frac{2}{5}$ because halves and thirds are different piece sizes. Splitting both bars into sixths gives $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$.\n\nPolynomial fractions work the same way. To add $\\frac{2}{x + 1} + \\frac{3}{x - 1}$, build the **least common denominator (LCD)** (the smallest product containing each denominator's factors to their highest power). Here the LCD is $(x + 1)(x - 1)$. Multiply each fraction by a form of 1 that supplies its missing factor: $\\frac{2(x - 1) + 3(x + 1)}{(x + 1)(x - 1)} = \\frac{5x + 1}{(x + 1)(x - 1)}$.\n\nWhen subtracting, wrap the entire second numerator in parentheses so the minus sign distributes to every term. Also check after combining whether the new numerator factors and cancels a denominator factor — you must always write the final answer in lowest terms.\n\nA **complex fraction** (a fraction that contains smaller fractions inside its numerator or denominator, such as $\\frac{1 - 4/x^2}{1 + 2/x}$) simplifies cleanly in one move: multiply the entire top and the entire bottom by the LCD of all the inner fractions ($x^2$), then factor and cancel.",
    keyRule: {
      label: "Common Denominators & Complex Fractions",
      latex: r`\frac{A}{C} \pm \frac{B}{C} = \frac{A \pm B}{C}, \qquad \frac{\text{top}}{\text{bottom}} = \frac{\text{LCD} \cdot \text{top}}{\text{LCD} \cdot \text{bottom}}`,
      summary: "Factor denominators to build the LCD, scale each numerator by its missing factor, keep the denominator, and factor the final numerator to check for canceling."
    },
    steps: [
      { title: "Factor every denominator", body: "Factor each denominator completely so you do not repeat shared factors when building the LCD." },
      { title: "Build the LCD and scale each fraction", body: "Multiply the numerator and denominator of each fraction by the factors missing from its denominator." },
      { title: "Combine numerators over one LCD", body: "Keep the LCD intact. Put parentheses around any subtracted numerator so the minus sign reaches every term." },
      { title: "Factor the combined numerator to reduce", body: "Check whether the simplified numerator shares a factor with the LCD, and cancel it if so." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Expression vs. Equation",
      left: {
        title: "Simplifying an Expression",
        latex: r`\frac{2}{x + 1} + \frac{3}{x - 1} = \frac{5x + 1}{(x + 1)(x - 1)}`,
        summary: "There is no equals sign to multiply both sides. Keep the LCD in the denominator."
      },
      right: {
        title: "Clearing a Complex Fraction",
        latex: r`\frac{1 - \frac{4}{x^2}}{1 + \frac{2}{x}} \cdot \frac{x^2}{x^2} = \frac{x^2 - 4}{x^2 + 2x} = \frac{x - 2}{x}`,
        summary: "Multiplying top and bottom by $\\frac{x^2}{x^2} = 1$ clears the inner fractions without changing the value."
      }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Subtracting with a Factored LCD That Reduces",
        prompt: "Subtract $\\frac{x}{x - 2} - \\frac{8}{x^2 - 4}$. Write the answer as one fraction in lowest terms.",
        steps: [
          { latex: r`\frac{x}{x - 2} - \frac{8}{(x - 2)(x + 2)}`, annotation: "Factor $x^2 - 4 = (x - 2)(x + 2)$. The LCD is $(x - 2)(x + 2)$." },
          { latex: r`\frac{x(x + 2) - 8}{(x - 2)(x + 2)} = \frac{x^2 + 2x - 8}{(x - 2)(x + 2)}`, annotation: "Scale the first fraction by $(x + 2)$ and combine over the LCD." },
          { latex: r`\frac{(x + 4)(x - 2)}{(x - 2)(x + 2)} = \frac{x + 4}{x + 2}`, annotation: "Factor the numerator and cancel $(x - 2)$ to finish in lowest terms." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Simplifying a Complex Fraction",
        prompt: "Simplify $\\frac{1 - \\frac{4}{x^2}}{1 + \\frac{2}{x}}$. Write the answer as one fraction in lowest terms.",
        steps: [
          { latex: r`\frac{x^2\left(1 - \frac{4}{x^2}\right)}{x^2\left(1 + \frac{2}{x}\right)} = \frac{x^2 - 4}{x^2 + 2x}`, annotation: "Multiply both the entire top and the entire bottom by $x^2$, the LCD of all inner fractions." },
          { latex: r`\frac{(x - 2)(x + 2)}{x(x + 2)} = \frac{x - 2}{x}`, annotation: "Factor both polynomials and cancel the shared factor $(x + 2)$." }
        ]
      }
    ],
    traps: [
      {
        title: "Adding denominators together",
        text: "Adding fractions combines pieces of the same size; the common denominator stays unchanged.",
        wrongLatex: r`\frac{2}{x + 1} + \frac{3}{x - 1} = \frac{5}{2x}`,
        rightLatex: r`\frac{2}{x + 1} + \frac{3}{x - 1} = \frac{5x + 1}{(x + 1)(x - 1)}`
      },
      {
        title: "Forgetting to distribute the minus sign",
        text: "When subtracting a multi-term numerator, the minus sign changes every sign inside it.",
        wrongLatex: r`\frac{5}{x - 2} - \frac{x + 3}{x - 2} = \frac{5 - x + 3}{x - 2}`,
        rightLatex: r`\frac{5 - (x + 3)}{x - 2} = \frac{2 - x}{x - 2}`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A student simplified $\\frac{4}{x - 3} - \\frac{x + 5}{x^2 - 9}$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`\frac{4(x + 3)}{(x - 3)(x + 3)} - \frac{x + 5}{(x - 3)(x + 3)}` },
        { latex: r`\frac{4x + 12 - x + 5}{(x - 3)(x + 3)}` },
        { latex: r`\frac{3x + 17}{(x - 3)(x + 3)}` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "Subtracting $(x + 5)$ must negate both terms, giving $-x - 5$.", correct: true },
        { label: "The LCD should be $(x - 3)^2(x + 3)$ instead of $(x - 3)(x + 3)$.", correct: false },
        { label: "The factor $4$ should be multiplied by $(x - 3)$ instead of $(x + 3)$.", correct: false }
      ],
      counterexample: "At $x = 4$, the original gives $\\frac{4}{1} - \\frac{9}{7} = \\frac{19}{7}$, while $\\frac{3(4) + 17}{7} = \\frac{29}{7}$. Using $-x - 5$ gives $\\frac{3(4) + 7}{7} = \\frac{19}{7}$.",
      fixedLatex: r`\frac{4x + 12 - (x + 5)}{(x - 3)(x + 3)} = \frac{3x + 7}{(x - 3)(x + 3)}`
    },
    widgets: [],
    visual: PICTURES["U5.S3"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U5.S4": {
    id: "U5.S4",
    unit: "U5",
    title: "Graphs of Rational Functions",
    estimatedMinutes: 20,
    prereqs: ["U5.S1"],
    whyItMatters:
      "Unlike polynomials, rational functions can break apart, shoot toward infinity, or miss a single point. Reading asymptotes and holes directly from the factored formula tells you the shape of the graph before plotting a single point.",
    intuition:
      "We open every function family with the same five questions: What goes in? What comes out? What does the graph do? How is it undone? What does it model? For a rational function $f(x) = \\frac{P(x)}{Q(x)}$, the inputs that fail are the zeros of $Q(x)$, and the graph reveals what happens near each one.\n\nConsider $f(x) = \\frac{3(x - 2)(x + 4)}{(x - 2)(x + 1)}$, shown on the graph for $x$ from $-8$ to $8$ and $y$ from $-4$ to $10$. At $x = 2$, the factor $(x - 2)$ appears once on top and once on the bottom, so it cancels completely to leave $\\frac{3(x + 4)}{x + 1}$. Plugging $x = 2$ into the simplified rule gives $\\frac{3(6)}{3} = 6$, so the graph approaches $(2, 6)$ smoothly from both sides and leaves an open circle called a **hole** (a removable discontinuity) at $(2, 6)$.\n\nAt $x = -1$, the factor $(x + 1)$ stays in the denominator after canceling. As $x$ nears $-1$, the denominator gets tiny while the numerator stays near 9, so the outputs grow huge in magnitude. That creates a **vertical asymptote** (a dashed vertical boundary line the curve approaches without crossing) at $x = -1$. Notice that if a factor appears with a higher power on the bottom than on the top, such as $\\frac{x - 2}{(x - 2)^2}$, canceling still leaves $(x - 2)$ in the denominator — so it makes a vertical asymptote, not a hole.\n\nFor large $|x|$, only the leading terms matter. Here $\\frac{3x^2 + \\cdots}{x^2 + \\cdots}$ approaches $\\frac{3}{1} = 3$, giving a **horizontal asymptote** (the dashed horizontal line the graph approaches far left and far right) at $y = 3$. When the bottom degree is larger than the top degree, the horizontal asymptote is $y = 0$. The solid point $(-4, 0)$ marks the $x$-intercept where the remaining numerator factor $(x + 4)$ equals zero. A graph can never cross a vertical asymptote, though a rational graph can occasionally cross its horizontal asymptote at finite $x$-values.",
    keyRule: {
      label: "Holes, Vertical Asymptotes & Horizontal Asymptotes",
      latex: r`\text{Canceled zero } \Rightarrow \text{ hole}; \quad \text{Remaining den. zero } \Rightarrow \text{ VA } x = v; \quad \text{End behavior } \Rightarrow \text{ HA}`,
      summary: "Factor and cancel first. Remaining denominator zeros give vertical asymptotes; completely canceled zeros give holes. Compare leading degrees for the horizontal asymptote."
    },
    steps: [
      { title: "Factor numerator and denominator completely", body: "Write both polynomials in factored form before identifying any feature." },
      { title: "Separate holes from vertical asymptotes", body: "Cancel shared factors. A zero removed completely from the denominator creates a hole (plug into the simplified rule for its $y$-coordinate). Any zero still left in the denominator creates a vertical asymptote $x = v$." },
      { title: "Find the horizontal asymptote from degrees", body: "If top degree < bottom degree, the horizontal asymptote is $y = 0$. If degrees match, divide leading coefficients ($y = \\frac{a}{b}$)." },
      { title: "Plot intercepts and check branch signs", body: "Set the remaining numerator equal to $0$ for $x$-intercepts, evaluate $f(0)$ for the $y$-intercept, and sketch each branch toward the asymptotes." }
    ],
    microLabId: "U5.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Finding the Coordinates of a Hole",
        prompt: "Find the hole of $f(x) = \\frac{x^2 - x - 6}{x - 3}$.",
        steps: [
          { latex: r`f(x) = \frac{(x - 3)(x + 2)}{x - 3} = x + 2 \quad (x \ne 3)`, annotation: "Factor the numerator and cancel $(x - 3)$, which removes the zero $x = 3$ from the denominator." },
          { latex: r`y = 3 + 2 = 5 \;\Rightarrow\; \text{hole at } (3, 5)`, annotation: "Substitute $x = 3$ into the simplified rule $x + 2$ to get the hole's coordinates $(3, 5)$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Horizontal Asymptote from Leading Terms",
        prompt: "Write the horizontal asymptote of $f(x) = \\frac{6x^2 - 1}{2x^2 + x}$ and of $g(x) = \\frac{4x + 3}{x^2 + 5}$.",
        steps: [
          { latex: r`f(x): \deg(\text{top}) = 2 = \deg(\text{bottom}) \;\Rightarrow\; y = \frac{6}{2} = 3`, annotation: "In $f(x)$, both degrees are 2, so divide the leading coefficients 6 and 2." },
          { latex: r`g(x): \deg(\text{top}) = 1 < \deg(\text{bottom}) = 2 \;\Rightarrow\; y = 0`, annotation: "In $g(x)$, the denominator degree is larger, so $g(x) \\to 0$ as $|x| \\to \\infty$." }
        ]
      }
    ],
    traps: [
      {
        title: "Calling a canceled factor a vertical asymptote",
        text: "Always factor and cancel before naming vertical asymptotes. A factor that disappears completely from the denominator produces a hole, not an asymptote.",
        wrongLatex: r`f(x) = \frac{x^2 - 4}{x - 2} \text{ has VA } x = 2`,
        rightLatex: r`f(x) = x + 2 \; (x \ne 2) \text{ has a hole at } (2, 4)`
      },
      {
        title: "Claiming a graph can never cross a horizontal asymptote",
        text: "Horizontal asymptotes describe end behavior as $|x|$ grows large; a rational graph may still cross its horizontal asymptote for moderate $x$-values."
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A student found the asymptotes and holes of $f(x) = \\frac{2(x - 1)(x + 3)}{(x - 1)(x + 4)}$. Find the first line that contains a mistake.",
      lines: [
        { text: "The denominator equals zero at $x = 1$ and $x = -4$." },
        { text: "The factor $(x - 1)$ cancels, leaving $f(x) = \\frac{2(x + 3)}{x + 4}$ for $x \\ne 1$." },
        { text: "Because both $x = 1$ and $x = -4$ made the original denominator zero, both are vertical asymptotes." },
        { text: "Both top and bottom have degree 2, so the horizontal asymptote is $y = 2$." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "Because $(x - 1)$ canceled completely, $x = 1$ is a hole, not an asymptote.", correct: true },
        { label: "The horizontal asymptote should be $y = 0$ because the numerator is written in factored form.", correct: false },
        { label: "The remaining denominator factor $(x + 4)$ gives a vertical asymptote at $x = 4$, not $x = -4$.", correct: false }
      ],
      counterexample: "Near $x = 1$ (say $x = 1.001$), $f(1.001) = \\frac{2(4.001)}{5.001} \\approx 1.6$, which approaches the finite height $\\frac{8}{5}$ (a hole), not infinity.",
      fixedLatex: r`\text{Hole at } \left(1, \frac{8}{5}\right), \quad \text{VA at } x = -4, \quad \text{HA at } y = 2`
    },
    widgets: [],
    visual: PICTURES["U5.S4"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U5.S5": {
    id: "U5.S5",
    unit: "U5",
    title: "Rational Equations & Inequalities",
    estimatedMinutes: 20,
    prereqs: ["U5.S3"],
    whyItMatters:
      "Clearing denominators turns a rational equation into a familiar linear or quadratic equation, but multiplying by a variable expression can introduce a false answer. Learning when to reject a candidate — and how to test sign intervals for rational inequalities — protects every model in science and economics.",
    intuition:
      "Consider solving $\\frac{x}{x - 2} + \\frac{2}{x + 3} = \\frac{10}{x^2 + x - 6}$. Before clearing anything, factor $x^2 + x - 6 = (x - 2)(x + 3)$ and write down the excluded values: $x \\ne 2$ and $x \\ne -3$.\n\nNow multiply every term on both sides by the LCD $(x - 2)(x + 3)$. Every denominator clears cleanly, giving $x(x + 3) + 2(x - 2) = 10$, which simplifies to $x^2 + 5x - 14 = 0$, or $(x - 2)(x + 7) = 0$. The algebra produces two candidates: $x = 2$ and $x = -7$.\n\nWhere did the false candidate $x = 2$ come from? Multiplying both sides of an equation by an expression that equals zero turns any false statement into $0 = 0$. A candidate that solves the cleared equation but makes an original denominator zero is an **extraneous solution** (a false solution created by the solving step). Comparing against Step 1 immediately rejects $x = 2$ and leaves $x = -7$ as the only valid solution. Always check: some rational equations have an extraneous candidate, and some have none at all.\n\nFor a **rational inequality** such as $\\frac{x - 4}{x + 1} \\le 0$, do not multiply both sides by $(x + 1)$, because $(x + 1)$ can be positive or negative and you would not know whether to flip the inequality sign. Instead, find all boundary values (zeros of the numerator and denominator), test one point in each region, include a numerator zero when the sign is $\\le$ or $\\ge$, and always leave every denominator zero open.",
    keyRule: {
      label: "Solving Rational Equations & Inequalities",
      latex: r`\text{Equations: multiply every term by LCD, reject excluded values.} \quad \text{Inequalities: test sign intervals.}`,
      summary: "List excluded values first. For equations, multiply every term by the LCD and reject excluded candidates. For inequalities, compare to 0 and test intervals between boundary points."
    },
    steps: [
      { title: "List excluded values first", body: "Factor every denominator and record every value of $x$ that makes a denominator equal to $0$." },
      { title: "Clear denominators (equations only)", body: "Multiply every single term on both sides — including whole numbers — by the LCD." },
      { title: "Solve and check against excluded values", body: "Solve the resulting linear or quadratic equation, then reject any candidate on your excluded list. If none remain, write no solution." },
      { title: "Use sign intervals for inequalities", body: "Move everything to one side as a single fraction compared to $0$, test one value in each region between numerator and denominator zeros, and never include a denominator zero." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Equation vs. Inequality",
      left: {
        title: "Rational Equation",
        latex: r`\frac{x}{x - 3} = \frac{3}{x - 3} + 2`,
        summary: "Multiply every term by $(x - 3)$ to get $x = 3 + 2(x - 3) \\Rightarrow x = 3$. Since $x = 3$ is excluded, there is no solution."
      },
      right: {
        title: "Rational Inequality",
        latex: r`\frac{x - 4}{x + 1} \le 0`,
        summary: "Do not multiply by $(x + 1)$, whose sign changes. Boundary points $x = -1$ (open) and $x = 4$ (closed) give $(-1, 4]$."
      }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Equation with One False Solution and One Valid Solution",
        prompt: "Solve $\\frac{x}{x - 2} + \\frac{2}{x + 3} = \\frac{10}{x^2 + x - 6}$.",
        steps: [
          { latex: r`x \ne 2,\; x \ne -3`, annotation: "Factor $x^2 + x - 6 = (x - 2)(x + 3)$ and record excluded values first." },
          { latex: r`x(x + 3) + 2(x - 2) = 10`, annotation: "Multiply every term by the LCD $(x - 2)(x + 3)$." },
          { latex: r`x^2 + 5x - 14 = 0 \;\Rightarrow\; (x - 2)(x + 7) = 0`, annotation: "Expand, move 10 to the left side, and factor." },
          { latex: r`x = -7`, annotation: "Reject $x = 2$ because it is excluded. Substituting $x = -7$ gives $\\frac{-7}{-9} + \\frac{2}{-4} = \\frac{7}{9} - \\frac{1}{2} = \\frac{5}{18} = \\frac{10}{36}$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Solving a Rational Inequality",
        prompt: "Solve $\\frac{x - 4}{x + 1} \\le 0$. Write the solution in interval notation.",
        steps: [
          { latex: r`\text{Numerator } 0: x = 4 \text{ (included)}; \quad \text{Denominator } 0: x = -1 \text{ (excluded)}`, annotation: "Identify every boundary point where the fraction can change sign." },
          { latex: r`x = -2: \frac{-6}{-1} > 0, \quad x = 0: \frac{-4}{1} < 0, \quad x = 5: \frac{1}{6} > 0`, annotation: "Test one point in each of the three intervals $(-\\infty, -1)$, $(-1, 4)$, and $(4, \\infty)$." },
          { latex: r`(-1, 4]`, annotation: "The quotient is negative on $(-1, 4)$ and zero at $x = 4$, while $x = -1$ stays open." }
        ]
      }
    ],
    traps: [
      {
        title: "Forgetting to multiply a whole-number term by the LCD",
        text: "When clearing denominators, every term on both sides must be multiplied by the LCD, not only the fractions.",
        wrongLatex: r`\frac{x}{x - 3} = \frac{3}{x - 3} + 2 \;\Rightarrow\; x = 3 + 2`,
        rightLatex: r`x = 3 + 2(x - 3)`
      },
      {
        title: "Closing a denominator zero in an inequality",
        text: "Even with $\\le$ or $\\ge$, a value that makes the denominator zero is undefined and always gets a parenthesis.",
        wrongLatex: r`\frac{x - 4}{x + 1} \le 0 \;\Rightarrow\; [-1, 4]`,
        rightLatex: r`(-1, 4]`
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "A student solved $\\frac{x}{x - 4} = \\frac{4}{x - 4} + 3$. Find the first line that contains a mistake.",
      lines: [
        { latex: r`x = 4 + 3(x - 4)` },
        { latex: r`x = 3x - 8` },
        { latex: r`-2x = -8 \;\Rightarrow\; x = 4 \text{ is the solution}` }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "The candidate $x = 4$ makes the original denominator zero, so it is extraneous.", correct: true },
        { label: "Distributing $3$ in Line 1 should give $4 + 3x - 4$ on the right side, not $3x - 8$.", correct: false },
        { label: "You cannot multiply the whole number $3$ by $(x - 4)$ when clearing denominators.", correct: false }
      ],
      counterexample: "Substituting $x = 4$ into the original equation gives $\\frac{4}{0} = \\frac{4}{0} + 3$, which divides by zero and is undefined.",
      fixedLatex: r`x = 4 \text{ is excluded} \;\Rightarrow\; \text{no solution}`
    },
    widgets: [],
    visual: PICTURES["U5.S5"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U5.S6": {
    id: "U5.S6",
    unit: "U5",
    title: "Rational Models: Variation, Work & Averages",
    estimatedMinutes: 19,
    prereqs: ["U5.S5"],
    whyItMatters:
      "Many real quantities shrink as another grows: doubling a crew cuts job time in half, and printing more shirts spreads the fixed setup cost over more items. Rational models turn these rate and average relationships into equations you can solve cleanly.",
    intuition:
      "Suppose $y$ **varies inversely** with $x$ (meaning $x$ and $y$ multiply to a fixed constant $k$, so $y = \\frac{k}{x}$). If $y = 12$ when $x = 5$, then $k = 5 \\cdot 12 = 60$. When $x = 4$, $y = \\frac{60}{4} = 15$. Notice that as $x$ gets smaller, $y$ gets larger so the product stays 60.\n\nCombined work problems also add rates, never times. If Ana paints a room in 4 hours and Ben paints it in 6 hours, working together cannot take $4 + 6 = 10$ hours, or even the average 5 hours — it must take less than Ana's 4 hours alone. In 1 hour Ana finishes $\\frac{1}{4}$ of the room and Ben finishes $\\frac{1}{6}$, so together their rate is $\\frac{1}{4} + \\frac{1}{6} = \\frac{5}{12}$ of a room per hour, and the time is $\\frac{12}{5} = 2.4$ hours.\n\nAverage-cost models show a horizontal asymptote in action. Making $x$ shirts costs $500 + 8x$ dollars: 500 dollars for setup plus 8 dollars per shirt. The average cost per shirt is $C(x) = \\frac{500 + 8x}{x} = \\frac{500}{x} + 8$. On the graph (from 0 to 300 shirts and 0 to 24 dollars), 50 shirts average 18 dollars, 100 shirts average 13 dollars, and 200 shirts average 10.5 dollars. As $x$ grows, the curve falls toward the dashed horizontal asymptote $y = 8$ dollars (the cost of one extra shirt) but never drops below it.\n\nRound trips with a current or wind split time into two separate legs: $\\text{time} = \\frac{\\text{distance}}{\\text{speed}}$. Because the traveler spends longer moving against the current than with it, the two speeds do not average out.",
    keyRule: {
      label: "Three Core Rational Models",
      latex: r`y = \frac{k}{x}, \qquad \frac{1}{a} + \frac{1}{b} = \frac{1}{t}, \qquad C(x) = \frac{F + ux}{x}`,
      summary: "Use constant products for inverse variation, add rates (jobs per hour) for combined work, divide distance by each leg's effective speed for trips, and divide total cost by quantity for average cost."
    },
    steps: [
      { title: "Identify the quantity and units", body: "Name the unknown variable with its exact units (hours, mph, or number of items) before writing an equation." },
      { title: "Choose the matching rational structure", body: "Check whether the story describes a constant product ($xy = k$), combined rates ($\\frac{1}{a} + \\frac{1}{b} = \\frac{1}{t}$), two trip legs ($\\frac{d}{r+w} + \\frac{d}{r-w} = t$), or an average ($\\frac{F + ux}{x}$)." },
      { title: "Solve using LCD clearing", body: "Multiply every term by the LCD (or positive $x$ for a cost inequality) and solve cleanly." },
      { title: "Run a sanity check on the answer", body: "Combined work time must be shorter than the fastest worker alone; average cost must stay above the per-item cost." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Direct vs. Inverse Variation",
      left: {
        title: "Direct Variation",
        latex: r`y = kx \;\Rightarrow\; \frac{y}{x} = k`,
        summary: "When $x$ doubles, $y$ doubles. The ratio $\\frac{y}{x}$ stays constant."
      },
      right: {
        title: "Inverse Variation",
        latex: r`y = \frac{k}{x} \;\Rightarrow\; xy = k`,
        summary: "When $x$ doubles, $y$ is cut in half. The product $xy$ stays constant."
      }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Combined Work Rate",
        prompt: "Ana paints a room in 4 hours and Ben paints it in 6 hours. Find how many hours they need together as an exact decimal.",
        steps: [
          { latex: r`\frac{1}{4} + \frac{1}{6} = \frac{1}{t}`, annotation: "Add their hourly rates (fraction of the room completed per hour)." },
          { latex: r`\frac{3 + 2}{12} = \frac{5}{12} = \frac{1}{t}`, annotation: "Combine the fractions over the LCD 12." },
          { latex: r`t = \frac{12}{5} = 2.4`, annotation: "Take the reciprocal: together they finish in 2.4 hours, which is less than Ana's 4 hours." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Average Cost Threshold",
        prompt: "Making $x$ shirts costs $500 + 8x$ dollars. Find the fewest shirts that bring the average cost to \\$10.50 or less.",
        steps: [
          { latex: r`\frac{500 + 8x}{x} \le 10.50`, annotation: "Write average cost as total cost divided by $x$." },
          { latex: r`500 + 8x \le 10.50x \;\Rightarrow\; 500 \le 2.50x`, annotation: "Multiply by $x > 0$ (sign stays the same) and subtract $8x$ from both sides." },
          { latex: r`x \ge \frac{500}{2.50} = 200`, annotation: "At least 200 shirts are needed. At 200 shirts, the average cost is $\\frac{2100}{200} = 10.50$ dollars." }
        ]
      }
    ],
    traps: [
      {
        title: "Adding or averaging work times",
        text: "Two people working together must finish faster than the faster person alone. Add rates ($\\frac{1}{a} + \\frac{1}{b}$), never times.",
        wrongLatex: r`t = \frac{4 + 6}{2} = 5 \text{ hours}`,
        rightLatex: r`\frac{1}{4} + \frac{1}{6} = \frac{1}{t} \;\Rightarrow\; t = 2.4 \text{ hours}`
      },
      {
        title: "Averaging speeds over equal distances",
        text: "A current or wind slows the return leg for a longer time than it speeds up the outbound leg, so $\\frac{d}{r+w} + \\frac{d}{r-w}$ does not equal $\\frac{2d}{r}$."
      }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Hose A fills a pool in 3 hours and Hose B fills it in 6 hours. A student found the time needed with both hoses running. Find the first line that contains a mistake.",
      lines: [
        { latex: r`t = \frac{3 + 6}{2}` },
        { latex: r`t = \frac{9}{2}` },
        { latex: r`t = 4.5 \text{ hours}` }
      ],
      errorLineIndex: 0,
      reasons: [
        { label: "Combined work adds hourly rates ($\\frac{1}{3} + \\frac{1}{6}$), not the average.", correct: true },
        { label: "To combine two filling times, you should add $3 + 6 = 9$ without dividing by $2$.", correct: false },
        { label: "Line 2 divided $9$ by $2$ incorrectly; the fraction should simplify to $3.5$ hours.", correct: false }
      ],
      counterexample: "Hose A alone finishes the pool in 3 hours, so turning on Hose B too cannot take 4.5 hours. Adding rates gives $\\frac{1}{3} + \\frac{1}{6} = \\frac{1}{2}$, so both hoses take 2 hours.",
      fixedLatex: r`\frac{1}{3} + \frac{1}{6} = \frac{1}{t} \;\Rightarrow\; t = 2 \text{ hours}`
    },
    widgets: [],
    visual: PICTURES["U5.S6"]!,
    hasWordScaffold: true,
    refresherId: null
  }
};
