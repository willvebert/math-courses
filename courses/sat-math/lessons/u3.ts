/** Unit 3 lessons: polynomials, equivalent expressions, exponents, radical and rational equations, literal equations. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U3_LESSONS: Record<string, Lesson> = {
  "U3.S1": lesson({
    id: "U3.S1",
    minutes: 14,
    why: r`Expanding and factoring polynomials is the base for every Advanced Math question: equivalent expressions, quadratics and rational functions all start here. The mistakes are small, a dropped sign or a squared sum, but each one changes the answer, so a quick substitution check pays for itself.`,
    intuition: r`Multiplying polynomials is distribution done twice: every term in the first factor meets every term in the second. Factoring runs the same process backward, and the pattern a squared minus b squared always factors into a minus b times a plus b. Signs are the trouble spot, especially when a minus sign sits in front of parentheses and has to reach every term inside.`,
    rule: { label: "Patterns to know", latex: r`(a+b)^2=a^2+2ab+b^2,\quad a^2-b^2=(a-b)(a+b)`, summary: "Distribute every term. A minus sign in front of parentheses changes every sign inside. A squared sum has a middle term." },
    steps: [
      ["Distribute", "Multiply each term of one factor by each term of the other."],
      ["Combine like terms", "Collect terms with the same power of x."],
      ["Look for a pattern", "Difference of squares, perfect square, or a common factor."],
      ["Check with a number", "Substitute x = 1 or 2 into the original and the result; they must match."]
    ],
    ex: [
      ["Expanding", r`Which expression is equivalent to $(2x - 3)(x + 4)$?`, [["Distribute.", r`2x^2 + 8x - 3x - 12`], ["Combine like terms.", r`2x^2 + 5x - 12`], ["Check with $x = 1$: $(−1)(5) = −5$ and $2 + 5 − 12 = −5$."]]],
      ["Factoring", r`Which is a factor of $9x^2 - 16$?`, [["Recognize a difference of squares: $(3x)^2 - 4^2$."], ["Factor it.", r`(3x - 4)(3x + 4)`], ["So $3x - 4$ and $3x + 4$ are both factors."]]]
    ],
    traps: [["Squaring a sum term by term", r`$(x+3)^2$ is $x^2+6x+9$, not $x^2+9$.`, r`(x+3)^2=x^2+9`, r`(x+3)^2=x^2+6x+9`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`(x^2+3x)-(2x^2-x)`, r`x^2+3x-2x^2-x`, r`-x^2+2x`], err: 1, reasons: ["The minus sign must change -x into +x", "The x squared terms should be added", "3x should be 3"], counter: "At x = 1 the original is (1 + 3) - (2 - 1) = 3, but -1 + 2 = 1.", fixed: r`x^2+3x-2x^2+x=-x^2+4x` },
    contrast: ["Two patterns", "Perfect square", r`(x+3)^2=x^2+6x+9`, "A sum squared has a middle term.", "Difference of squares", r`x^2-9=(x-3)(x+3)`, "No middle term; two different signs."]
  }),

  "U3.S2": lesson({
    id: "U3.S2",
    minutes: 14,
    why: r`Equivalent-expression and 'true for all x' questions look like algebra, but a graph or a list test is often the best way in. They are common in Hard Module 2. The usual mistake is trusting a match that holds at one point.`,
    intuition: r`Two expressions are equivalent when they give the same output for every allowed input. On a graph, one curve lies exactly on top of the other.

In the constant version, you are asked for the coefficients that make an identity hold. A regression across ten test values finds them.

Either way, a match at $x = 0$ or $x = 1$ proves nothing. Test many values and check the residuals.`,
    rule: { label: "Equal for every x", latex: r`f(x)=g(x)\ \text{for all}\ x`, summary: "Overlay the graphs, or test a list of x values and check that every residual is zero." },
    steps: [
      ["Overlay", "Type the stem and each choice as y = lines and look for exact overlap."],
      ["Test more than one point", "Pan across several quadrants, or use the list x1=[1...10]."],
      ["Check the residuals", "For constants, subtract left side minus right side and confirm every entry is 0."]
    ],
    ex: [
      ["Overlap", r`Which expression is equivalent to $(x + 3)^2 - (x - 3)^2$?`, [["Expand each square.", r`x^2 + 6x + 9 - (x^2 - 6x + 9)`], ["Combine.", r`12x`], ["Desmos path: graph the stem and `y=12x`; they overlap (Hack Card H4 and H7)."]]],
      ["Finding the constants", r`$(x + a)(x + 4) = x^2 + 7x + b$ for all $x$. What is $b$?`, [["Expand.", r`x^2 + (a + 4)x + 4a`], ["Match x terms: $a + 4 = 7$, so $a = 3$."], ["Then $b = 4a = 12$."], ["List path: `x1=[1...10]`, then `(x1+a)(x1+4)~x1^2+7x1+b`; confirm residuals are all 0."]]]
    ],
    traps: [["Trusting a match at one point", r`Two different expressions can agree at $x=0$ and still be different.`, r`x^2+2x+1 = x^2+1\ \text{at}\ x=0`, r`x^2+2x+1 \ne x^2+1\ \text{at}\ x=1`]],
    dbg: { prompt: "Find the first wrong line.", lines: ["~Graph y = x^2 + 2x + 1 and y = x^2 + 1", "~Both graphs pass through (0, 1)", "~So the expressions are equivalent"], err: 2, reasons: ["The graphs must match at every x, not just one", "The graphs cross at (0, 2), because 1 + 1 = 2", "The first expression must be factored before graphing"], counter: "At x = 1 the first is 4 and the second is 2.", fixed: r`\text{pan wider before deciding}` },
    refresher: "REF.DESMOS_HACKS"
  }),

  "U3.S3": lesson({
    id: "U3.S3",
    minutes: 14,
    why: r`Exponent laws drive questions on exponential equations, rational exponents and radicals. They are rule-based, so a few moves cover most items, but each rule has a lookalike that gives the wrong answer, and negative bases are a recurring trap.`,
    intuition: r`Exponents count repeated multiplication. Multiplying the same base adds the counts, raising a power to a power multiplies them, and a negative exponent flips to the other side of a fraction. A fractional exponent is a root in disguise: the denominator is the root and the numerator is the power. To solve an equation with exponents on both sides, rewrite everything with one base and set the exponents equal.`,
    rule: { label: "Same base, then compare exponents", latex: r`x^a x^b=x^{a+b},\ (x^a)^b=x^{ab},\ x^{m/n}=\sqrt[n]{x^m}`, summary: "Rewrite both sides in one base, then set the exponents equal." },
    steps: [
      ["Pick a common base", "Write 4 and 8 as powers of 2, or 9 and 27 as powers of 3."],
      ["Apply the laws", "Add when multiplying, multiply when raising a power to a power."],
      ["Set exponents equal", "Solve the resulting linear equation."],
      ["Check", "Substitute back in, using parentheses on negative bases."]
    ],
    ex: [
      ["Same base", r`If $4^x = 8^{x-1}$, what is $x$?`, [["Write both as powers of 2.", r`2^{2x} = 2^{3(x-1)}`], ["Set exponents equal.", r`2x = 3x - 3 \Rightarrow x = 3`], ["Check: $4^3 = 64$ and $8^2 = 64$."], ["Desmos path: `4^x1~8^(x1-1)`, and read x1 = 3 (Hack Cards H6 and H7)."]]],
      ["Rational exponent", r`What is the value of $16^{3/4}$?`, [["The denominator 4 is the root: $\\sqrt[4]{16} = 2$."], ["The numerator 3 is the power: $2^3 = 8$."], ["So $16^{3/4} = 8$."]]]
    ],
    traps: [["Multiplying when you should add", r`Same bases multiplied add their exponents: $x^3 \cdot x^4 = x^7$, not $x^{12}$.`, r`x^3\cdot x^4=x^{12}`, r`x^3\cdot x^4=x^7`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`4^x=8^{x-1}`, r`2^{2x}=2^{3x-1}`, r`2x=3x-1`, r`x=1`], err: 1, reasons: ["The 3 must multiply all of x - 1", "4 should be written as 2 to the power 3", "The bases 4 and 8 should be added to make 12"], counter: "At x = 1: 4^1 = 4, but 8^0 = 1. The right side should be 2^(3(x-1)) = 2^(3x-3).", fixed: r`2^{2x}=2^{3x-3}` },
    contrast: ["Two lookalikes", "Same base multiplied", r`x^3\cdot x^4=x^7`, "Exponents add.", "Power of a power", r`(x^3)^4=x^{12}`, "Exponents multiply."]
  }),

  "U3.S4": lesson({
    id: "U3.S4",
    minutes: 16,
    why: r`Equations with square roots or variables in denominators can produce answers that do not belong. Squaring and clearing denominators are not reversible, so every candidate must be checked in the original equation, and the SAT builds questions around that check.`,
    intuition: r`To remove a square root, isolate it and square both sides. To remove a denominator, multiply through by it. Both steps can create candidate solutions that the original equation rejects: a root cannot equal a negative number, and a denominator cannot be zero. So solve to get candidates, then test each in the original and keep only the ones that work. On a graph, only real crossings count.`,
    rule: { label: "Solve, then check", latex: r`\sqrt{x+6}=x\Rightarrow x=3\ (\text{not } -2)`, summary: "Isolate, square or clear denominators, solve, then test every candidate in the original equation." },
    steps: [
      ["Isolate the radical", "Get the square root alone on one side."],
      ["Square or clear", "Square both sides, or multiply by the denominator."],
      ["Solve", "Solve the resulting equation to get candidates."],
      ["Check each candidate", "Substitute into the original. Discard any that fail or make a denominator zero."]
    ],
    ex: [
      ["Radical", r`What is the solution to $\sqrt{x + 6} = x$?`, [["Square both sides.", r`x + 6 = x^2 \Rightarrow x^2 - x - 6 = 0`], ["Factor: $(x - 3)(x + 2) = 0$, so the candidates are 3 and -2."], ["Check: $\\sqrt{9} = 3$ works. $\\sqrt{4} = 2$, not -2, so -2 is extraneous."], ["Desmos path: graph both sides; there is one crossing, at x = 3."]]],
      ["Rational", r`What is the solution to $\dfrac{x^2}{x-3} = \dfrac{9}{x-3}$?`, [["Multiply by $x - 3$ (allowed when $x \\ne 3$): $x^2 = 9$."], ["Candidates: $x = 3$ and $x = -3$."], ["$x = 3$ makes the denominator zero, so it is rejected. The solution is $x = -3$."]]]
    ],
    traps: [["Skipping the check", r`Squaring can add a solution that was not there. Test every candidate.`, r`x=-2\ \text{accepted}`, r`\sqrt{-2+6}=2\ne-2`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`\sqrt{x+6}=x`, r`x+6=x^2`, r`(x-3)(x+2)=0`, r`x=3\ \text{or}\ x=-2`], err: 3, reasons: ["-2 was never checked in the original equation", "The factors are wrong", "Squaring should have been done twice"], counter: "At x = -2: the left side is sqrt(4) = 2, but the right side is -2.", fixed: r`x=3` }
  }),

  "U3.S5": lesson({
    id: "U3.S5",
    minutes: 10,
    why: r`'Solve for a variable in terms of the others' questions look abstract but use the same steps as ordinary equations. They often have the shortest correct path of any Advanced Math item, and the correct move is usually to do it by hand rather than test numbers.`,
    intuition: r`A literal equation is an ordinary equation where some of the numbers are letters. You solve it the same way: undo operations in reverse order until the variable you want stands alone. The answer is an expression, not a number. When the target variable appears inside parentheses, either divide by the outside factor or distribute first, whichever keeps the algebra shorter.`,
    rule: { label: "Undo in reverse", latex: r`3(a+b)=2c\Rightarrow a=\frac{2c}{3}-b`, summary: "Treat the other letters like numbers. Undo the operations around the target variable in reverse order." },
    steps: [
      ["Mark the target", "Circle the variable to isolate."],
      ["Undo outer operations", "Divide or subtract so the parentheses around the target stand alone."],
      ["Finish", "Move the remaining terms across with the correct sign."]
    ],
    ex: [
      ["Area of a trapezoid", r`The area of a trapezoid is $A = \tfrac{1}{2}h(b_1 + b_2)$. Which expression equals $b_1$?`, [["Multiply by 2 and divide by $h$.", r`b_1 + b_2 = \frac{2A}{h}`], ["Subtract $b_2$.", r`b_1 = \frac{2A}{h} - b_2`]]],
      ["Parentheses", r`If $3(a + b) = 2c$, which expression equals $a$ in terms of $b$ and $c$?`, [["Divide both sides by 3.", r`a + b = \frac{2c}{3}`], ["Subtract $b$.", r`a = \frac{2c}{3} - b`], ["Check with $b = 1$, $c = 3$: $3(a+1) = 6$ gives $a = 1$, and $\\frac{6}{3} - 1 = 1$."]]]
    ],
    traps: [["Moving a term across with the wrong sign", r`Subtracting $b$ from both sides turns $a+b$ into $a$ and gives $-b$ on the right.`, r`a=\frac{2c}{3}+b`, r`a=\frac{2c}{3}-b`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`3(a+b)=2c`, r`a+b=\tfrac{2c}{3}`, r`a=\tfrac{2c}{3}+b`], err: 2, reasons: ["b should be subtracted on the right, not added", "The 3 should multiply 2c on the right, giving 6c", "b should be divided by 3 as well"], counter: "With b = 1 and c = 3, the true a is 1, but 6/3 + 1 = 3.", fixed: r`a=\tfrac{2c}{3}-b` },
    contrast: ["Number versus expression", "Solve for a number", r`3(a+1)=6\Rightarrow a=1`, "All values are known; the answer is one number.", "Solve for a variable", r`3(a+b)=2c\Rightarrow a=\tfrac{2c}{3}-b`, "Other letters stay; the answer is an expression."]
  }),

  "U3.S6": lesson({
    id: "U3.S6",
    minutes: 12,
    why: r`The factor and remainder theorems turn polynomial questions into evaluation: a number c is a zero exactly when x minus c is a factor, and the remainder on division by x minus c is p of c. One substitution replaces a long division.`,
    intuition: r`If you divide a polynomial by x minus c, the remainder is the value you get by plugging in c. When that value is zero, the division is exact, so x minus c is a factor and c is a zero. Read signs carefully: the factor x minus 4 gives the zero 4, and the factor 2x minus 1 gives the zero one half. With a calculator, define p and evaluate it at c.`,
    rule: { label: "Factor and remainder", latex: r`p(c)=0\ \Leftrightarrow\ (x-c)\ \text{is a factor}`, summary: "The remainder on division by x - c is p(c). A zero remainder means x - c is a factor." },
    steps: [
      ["Find the zero of the divisor", "x - 4 has zero 4. 2x - 1 has zero 1/2."],
      ["Evaluate p at that zero", "Substitute by hand or define p in Desmos and type p(c)."],
      ["Read the result", "0 means factor; any other value is the remainder."]
    ],
    ex: [
      ["Finding a constant", r`If $x - 4$ is a factor of $x^2 + kx - 20$, what is $k$?`, [["The zero is 4, so $p(4) = 0$.", r`16 + 4k - 20 = 0`], ["Solve: $4k = 4$, so $k = 1$."], ["Check: $x^2 + x - 20 = (x - 4)(x + 5)$."]]],
      ["Building from zeros", r`A quadratic $p(x)$ has leading coefficient 1 and zeros at $x = 1$ and $x = -2$. What is $p(3)$?`, [["Write the factors.", r`p(x) = (x - 1)(x + 2)`], ["Evaluate at 3: $(2)(5) = 10$."], ["Desmos path: define p(x)=(x-1)(x+2) and type p(3) (Hack Card H3B)."]]]
    ],
    traps: [["Flipping the sign of the zero", r`The factor $x - 4$ means the zero is $+4$, not $-4$.`, r`x-4\Rightarrow p(-4)=0`, r`x-4\Rightarrow p(4)=0`]],
    dbg: { prompt: "Find the first wrong line when testing whether x - 4 is a factor of x^2 + x - 20.", lines: ["p(x)=x^2+x-20", "~x - 4 is 0 when x = -4", "p(-4)=16-4-20=-8", "~So x - 4 is not a factor"], err: 1, reasons: ["x - 4 is 0 when x = 4, so evaluate p(4)", "The test value should be -20, the constant term", "The test value should be 0, so evaluate p(0)"], counter: "p(4) = 16 + 4 - 20 = 0, so x - 4 is a factor.", fixed: r`p(4)=0` },
    contrast: ["Reading a factor", "Factor x - 4", r`p(4)=0`, "The zero has the opposite sign inside the factor.", "Factor 2x - 1", r`p(\tfrac{1}{2})=0`, "Solve 2x - 1 = 0 for the zero."]
  }),

  "U3.S7": lesson({
    id: "U3.S7",
    minutes: 16,
    why: r`Rational expressions combine three ideas the SAT tests together: cancelling common factors, dividing polynomials, and knowing which values are excluded. Work by hand here, because Desmos hides holes and dividing by a variable factor can lose a root.`,
    intuition: r`Cancelling a common factor simplifies a fraction but does not remove the restriction. The original expression is still undefined where that factor was zero. If the factor cancels completely from the denominator, the graph has a hole there.

Polynomial division splits a fraction into a quotient plus a remainder over the divisor.

When an equation has the same factor on both sides, dividing by it throws away the root where that factor is zero. Move everything to one side and factor instead.`,
    rule: { label: "Simplify, but keep the restriction", latex: r`\frac{x^2-9}{x-3}=x+3\ (x\ne3)`, summary: "Cancelling leaves a hole at the cancelled zero. Never divide an equation by a variable factor; factor it out." },
    steps: [
      ["Factor", "Factor numerator and denominator completely."],
      ["Cancel and record", "Cancel common factors and note the excluded value."],
      ["Divide if needed", "Use long or synthetic division when the degrees allow no cancelling."],
      ["Solve by factoring", "Move everything to one side and factor; never divide by a variable factor."]
    ],
    ex: [
      ["Hole", r`What is the simplified form of $\dfrac{x^2 - 9}{x - 3}$, and where is the hole in its graph?`, [["Factor.", r`\frac{(x-3)(x+3)}{x-3}`], ["Cancel: the expression equals $x + 3$ for $x \\ne 3$."], ["The hole is at $(3, 6)$. Desmos draws a solid line, so state the restriction yourself (Hack Card H4)."]]],
      ["Quotient and remainder", r`The expression $\dfrac{x^2 + 5x + 7}{x + 2}$ is equivalent to $x + a + \dfrac{b}{x + 2}$. What is $a + b$?`, [["Divide: $x^2 + 5x + 7 = (x + 2)(x + 3) + 1$."], ["So $a = 3$ and $b = 1$, and $a + b = 4$."], ["Check the remainder with $p(-2) = 4 - 10 + 7 = 1$."]]]
    ],
    traps: [["Dividing both sides by a variable factor", r`In $x(x-4)=5(x-4)$, dividing by $x-4$ loses the solution $x=4$.`, r`x=5\ \text{only}`, r`x=4\ \text{or}\ x=5`]],
    dbg: { prompt: "Solve the equation. Find the first wrong line.", lines: ["x^2-4x=5x-20", "x(x-4)=5(x-4)", "x=5", "~The only solution is x = 5"], err: 2, reasons: ["Dividing by x - 4 lost the solution x = 4", "5x - 20 should be factored as 5(x - 20)", "Both sides should be divided by x, not by x - 4"], counter: "At x = 4 both sides equal 0, so x = 4 is also a solution.", fixed: r`(x-4)(x-5)=0` },
    refresher: "REF.QUAD_TOOLKIT"
  })
};
