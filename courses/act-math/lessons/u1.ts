/** Unit 1 lessons: numbers, ratios, percent, rates and absolute value. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U1_LESSONS: Record<string, Lesson> = {
  "U1.S1": lesson({
    id: "U1.S1",
    minutes: 10,
    why: r`Fraction, decimal and repeating-decimal items show up on almost every ACT Math form, usually early enough to be fast points. Students lose them by reading one step too fast: miscounting the repeating cycle or taking a fraction of the original total instead of the remaining amount.`,
    intuition: r`A repeating decimal is a short loop of digits that starts over forever, so the position of any far-out digit depends only on the remainder when you divide by the loop length. In a fraction-of-the-remainder story, each spending step shrinks the pile first, so the next fraction acts on what is left, not on the starting total. Turning each step into a remaining fraction lets you multiply straight across without losing track.`,
    rule: {
      label: "Remainder cycle and remaining fraction",
      latex: r`\text{digit } n \text{ uses } n \bmod L,\qquad \text{left after spending } \frac{a}{b} \text{ is } 1-\frac{a}{b}`,
      summary: "For a repeating block of length L, divide n by L and take the remainder (remainder 0 means the last digit). For successive fractions of the remainder, multiply by the fraction kept at each step."
    },
    steps: [
      ["Compare in one form", "Convert mixed fractions and decimals to decimals with at least four digits, or to a common denominator, before ordering them."],
      ["Find the cycle length L", "Count only the digits under the repeating bar. Divide the requested position n by L and use the remainder; remainder 0 means digit L."],
      ["Track what remains, not what was spent", "When a story says fraction of what was left, multiply the current balance by 1 minus the fraction spent at each step."],
      ["Check the size", "Verify that the final remainder is smaller than every intermediate balance and matches the units asked for."]
    ],
    ex: [
      [
        "Far-out digit of a repeating decimal",
        r`What is the 50th digit after the decimal point in the repeating decimal $0.\overline{274}$?`,
        [
          ["Count the repeating block: 2, 7, 4 has length 3.", r`L = 3`],
          ["Divide 50 by 3 and find the remainder.", r`50 = 16 \cdot 3 + 2`],
          ["Remainder 2 points to the 2nd digit of the block 274, which is 7.", r`\text{50th digit} = 7`]
        ]
      ],
      [
        "Fraction of the remainder",
        r`Sam starts with 180 dollars. He spends $\frac{1}{3}$ of his money on a jacket and then spends $\frac{1}{4}$ of what is left on lunch. How many dollars remain?`,
        [
          ["After spending one-third, two-thirds of the money remains.", r`180 \cdot \left(1 - \frac{1}{3}\right) = 180 \cdot \frac{2}{3} = 120`],
          ["Next, he spends one-fourth of the 120 dollars remaining, leaving three-fourths of it.", r`120 \cdot \left(1 - \frac{1}{4}\right) = 120 \cdot \frac{3}{4} = 90`],
          ["Check directly: 60 spent first, 30 spent second, and 180 - 60 - 30 = 90 dollars remain."]
        ]
      ],
      [
        "Ordering fractions and repeating decimals",
        r`List $\frac{5}{8}$, $0.6\overline{3}$ and $\frac{7}{11}$ from least to greatest.`,
        [
          ["Write all three as decimals to four places.", r`\frac{5}{8} = 0.6250,\quad 0.6\overline{3} = 0.6333\ldots,\quad \frac{7}{11} = 0.\overline{63} = 0.6363\ldots`],
          ["Compare digit by digit from left to right.", r`\frac{5}{8} < 0.6\overline{3} < \frac{7}{11}`]
        ]
      ]
    ],
    traps: [
      ["Off by one when remainder is zero", r`In $0.\overline{274}$, a remainder of 0 means the 3rd digit (4), not the 1st digit (2).`, r`48 \div 3 = 16\text{ R }0 \Rightarrow \text{digit }2`, r`48 \div 3 = 16\text{ R }0 \Rightarrow \text{digit }4`],
      ["Applying the second fraction to the original total", r`Spending $\frac{1}{3}$ and then $\frac{1}{4}$ of the remainder is not the same as spending $\frac{1}{3}+\frac{1}{4}$ of the original amount.`, r`180\left(1-\frac{1}{3}-\frac{1}{4}\right)=75`, r`180\left(\frac{2}{3}\right)\left(\frac{3}{4}\right)=90`]
    ],
    dbg: {
      prompt: "Find the 12th digit after the decimal point in 0.418418... (bar over 418). Find the first line that goes wrong.",
      lines: [r`L = 3`, r`12 \div 3 = 4 \text{ with remainder } 0`, r`\text{Remainder } 0 \text{ means the 1st digit, } 4`],
      err: 2,
      reasons: ["A remainder of 0 lands on the last digit of the cycle (the 3rd digit, 8), not the 1st digit.", "The cycle length should be 4 because of the leading zero.", "You should add 1 to 12 before dividing by 3."],
      counter: "Writing out 12 digits gives 418 418 418 418, so the 12th digit is 8, not 4.",
      fixed: r`\text{Remainder } 0 \text{ means the 3rd digit, } 8`
    },
    contrast: [
      "Original total vs. remainder",
      "Both of the original",
      r`180\left(1-\frac{1}{3}-\frac{1}{4}\right)=75`,
      "Both fractions come off the starting 180 dollars: 60 plus 45 spent leaves 75.",
      "Second of the remainder",
      r`180\cdot\frac{2}{3}\cdot\frac{3}{4}=90`,
      "One-fourth applies only to the 120 left after the first purchase, leaving 90."
    ],
    refresherBullets: [
      "Multiply fractions straight across: (a/b)(c/d) = ac/(bd), canceling common factors first.",
      "To divide by a fraction, multiply by its reciprocal.",
      "Every repeating decimal with L repeating digits repeats its exact digit pattern every L places."
    ],
    prereqs: []
  }),

  "U1.S2": lesson({
    id: "U1.S2",
    minutes: 10,
    why: r`Number-property and must-be-true questions average over two items per Enhanced ACT form. They test whether you check special cases instead of trusting the first positive integer you try. They often appear together with greatest common factor and divisor counts.`,
    intuition: r`To show that a statement is not "must be true," you need only one **counterexample**: a number that fits the given conditions and breaks the claim.

Most wrong choices work for positive integers such as 2 and 3. They fail when you test 0, 1, a negative integer, a fraction between 0 and 1, or an irrational number.

With rational and irrational numbers, watch for zero. Zero times an irrational number is rational, and two irrational numbers can cancel to give a rational number.`,
    rule: {
      label: "Counterexample kit and divisor rule",
      latex: r`\text{Test } \{0,\ 1,\ -2,\ \tfrac{1}{2},\ \sqrt{2}\};\qquad n = p_1^{a_1}\cdots p_k^{a_k} \text{ has } (a_1+1)\cdots(a_k+1) \text{ positive divisors}`,
      summary: "One counterexample eliminates a must-be-true choice. Check zero, one, negatives, fractions and irrationals before committing."
    },
    steps: [
      ["Read the exact restriction", "Check whether the variable is any real number, nonzero, positive, an integer, even, or odd."],
      ["Test each choice with special cases", "Try 0, 1, -2, 1/2 and an irrational like square root of 2 whenever allowed by the stem."],
      ["Use parity and prime factors", "For integer claims, track even/odd rules (even + odd = odd, even × anything = even) and factor integers into primes for GCF or divisor counts."],
      ["Verify the choice that is left", "Confirm algebraically why the last choice holds for every allowed value, not just your test numbers."]
    ],
    ex: [
      [
        "Testing a must-be-true claim",
        r`If $x$ is a real number, which of the following must be true: $x^2 > x$, $|x| > 0$, or $x^2 \ge 0$?`,
        [
          ["Test $x = 1/2$ in $x^2 > x$: $(1/2)^2 = 1/4 < 1/2$, so $x^2 > x$ fails.", r`\left(\frac{1}{2}\right)^2 = \frac{1}{4} < \frac{1}{2}`],
          ["Test $x = 0$ in $|x| > 0$: $|0| = 0$, which is not greater than 0, so $|x| > 0$ fails."],
          [r`Every real number squared is nonnegative, so $x^2 \ge 0$ is the only one that must be true.`]
        ]
      ],
      [
        "Rational and irrational combinations",
        r`Let $a$ be a rational number and $b$ be an irrational number. Must $ab$ be irrational? What about $a + b$?`,
        [
          [r`Test $a = 0$ and $b = \sqrt{2}$ in $ab$: $0 \cdot \sqrt{2} = 0$, which is rational. So $ab$ does not have to be irrational unless $a \neq 0$.`, r`0 \cdot \sqrt{2} = 0`],
          ["In $a + b$, if $a + b = q$ were rational, then $b = q - a$ would be rational, a contradiction. So $a + b$ must always be irrational."]
        ]
      ],
      [
        "Divisor restriction and GCF",
        r`For how many positive integers $s$ is $\dfrac{48}{s}$ an integer?`,
        [
          ["Factor 48 into primes.", r`48 = 2^4 \cdot 3^1`],
          ["Add 1 to each exponent and multiply to count all positive divisors.", r`(4+1)(1+1) = 10`],
          ["Check by listing: 1, 2, 3, 4, 6, 8, 12, 16, 24, 48 — exactly 10 values of $s$."]
        ]
      ]
    ],
    traps: [
      ["Trusting a single positive integer", r`Plugging in $x = 2$ makes $x^2 > x$ look true, even though $x = 0, 1$ and $1/2$ all break it.`, r`x=2 \Rightarrow 4>2\text{ (not proof)}`, r`x=\frac{1}{2} \Rightarrow \frac{1}{4}<\frac{1}{2}\text{ (disproved)}`],
      ["Forgetting zero or cancellation with irrationals", r`A nonzero rational times an irrational is irrational, but $0\cdot\sqrt{2}=0$ and $\sqrt{2}+(-\sqrt{2})=0$ are both rational.`, r`\text{irrational}+\text{irrational}=\text{always irrational}`, r`\sqrt{2}+(-\sqrt{2})=0\text{ (rational)}`]
    ],
    dbg: {
      prompt: "A student decides whether x³ > x² must be true for every positive real number x. Find the first line that goes wrong.",
      lines: ["~Pick a positive number to test: x = 3", r`3^3 = 27 > 9 = 3^2`, "~Check another: x = 2 gives 8 > 4", "~Both work, so x³ > x² must be true for all positive x"],
      err: 3,
      reasons: ["Two positive integers do not prove a must-be-true claim; x = 1 and x = 1/2 both fail.", "You must test negative numbers even when the problem says positive.", "3³ equals 9, not 27."],
      counter: "At x = 1/2 (which is positive), x³ = 1/8 is smaller than x² = 1/4, so the statement is false.",
      fixed: r`x=\frac{1}{2}:\ \frac{1}{8} < \frac{1}{4}\text{ (counterexample)}`
    },
    prereqs: ["U1.S1"]
  }),

  "U1.S3": lesson({
    id: "U1.S3",
    minutes: 10,
    why: r`Exponent rules, fractional powers and radicals appear both on their own and inside algebra and geometry items later in the test. Two predictable mistakes — flipping the sign on a negative exponent and splitting a root across addition — account for almost every miss.`,
    intuition: r`Exponents count repeated factors, so multiplying matching bases adds exponents, dividing subtracts them, and raising a power to a power multiplies them. A negative exponent simply moves the factor across the fraction bar without changing its positive or negative sign. A fractional exponent $a^{m/n}$ combines an $n$th root and an $m$th power. Radicals distribute over multiplication and division, never over addition or subtraction.`,
    rule: {
      label: "Exponent and radical laws",
      latex: r`a^{-n} = \frac{1}{a^n},\qquad a^{m/n} = \left(\sqrt[n]{a}\right)^m,\qquad \sqrt{ab} = \sqrt{a}\sqrt{b}`,
      summary: "Negative exponents take reciprocals (never negate the number), fractional exponents take roots, and roots split only over products or quotients."
    },
    steps: [
      ["Apply negative exponents as reciprocals", "Rewrite a^(-n) as 1/a^n before combining powers so sign errors never sneak in."],
      ["Match bases to solve exponential equations", "When both sides can be written as powers of the same base (such as 2, 3 or 5), rewrite them and set the exponents equal."],
      ["Simplify radicals using the largest square factor", "Factor out perfect squares under a square root; never split a sum or difference under a radical."],
      ["Test with a small number if unsure", "Substitute x = 2 into your original expression and simplified form to confirm they match."]
    ],
    ex: [
      [
        "Combining negative exponents",
        r`For $x \neq 0$, simplify $\left(3x^{-2}\right)^2 \cdot x^5$.`,
        [
          ["Raise both factors inside the parentheses to the 2nd power.", r`3^2 \cdot \left(x^{-2}\right)^2 \cdot x^5 = 9 x^{-4} x^5`],
          ["Add exponents on the matching base $x$.", r`9 x^{-4+5} = 9x`],
          [r`Check at $x = 2$: $(3/4)^2 \cdot 32 = (9/16) \cdot 32 = 18 = 9(2)$.`]
        ]
      ],
      [
        "Simplifying and combining radicals",
        r`Simplify $\sqrt{72} + \sqrt{18}$.`,
        [
          ["Factor out the largest perfect square from each radical.", r`\sqrt{36 \cdot 2} + \sqrt{9 \cdot 2} = 6\sqrt{2} + 3\sqrt{2}`],
          ["Combine the like radical terms.", r`9\sqrt{2}`]
        ]
      ],
      [
        "Solving with a shared base",
        r`Solve $8^{x-1} = 4^{x+2}$ for $x$.`,
        [
          ["Write both 8 and 4 as powers of 2.", r`\left(2^3\right)^{x-1} = \left(2^2\right)^{x+2}`],
          ["Multiply exponents on each side.", r`2^{3x-3} = 2^{2x+4}`],
          ["Set the exponents equal and solve.", r`3x - 3 = 2x + 4 \Rightarrow x = 7`],
          ["Check: $8^6 = 2^{18}$ and $4^9 = 2^{18}$."]
        ]
      ]
    ],
    traps: [
      ["Turning a negative exponent into a negative number", r`$2^{-3}$ is a positive fraction $\frac{1}{8}$, not $-8$ or $-6$.`, r`2^{-3} = -8`, r`2^{-3} = \frac{1}{2^3} = \frac{1}{8}`],
      ["Distributing a radical across addition", r`$\sqrt{a+b}$ does not equal $\sqrt{a}+\sqrt{b}$. Add inside the root first.`, r`\sqrt{9+16} = 3+4 = 7`, r`\sqrt{9+16} = \sqrt{25} = 5`]
    ],
    dbg: {
      prompt: "A student simplifies √(x² + 16) for x = 3. Find the first line that goes wrong.",
      lines: [r`\sqrt{x^2 + 16}`, r`= \sqrt{x^2} + \sqrt{16}`, r`= x + 4`, r`\text{At } x=3:\ 3 + 4 = 7`],
      err: 1,
      reasons: ["A square root cannot be split across addition: √(a + b) is not √a + √b.", "The square root of 16 is 8, not 4.", "You must square 3 before substituting into x + 4."],
      counter: "At x = 3, √(3² + 16) = √25 = 5, whereas x + 4 gives 7.",
      fixed: r`\sqrt{3^2 + 16} = \sqrt{25} = 5`
    },
    contrast: [
      "Product vs. sum under a root",
      "Product splits cleanly",
      r`\sqrt{9 \cdot 16} = \sqrt{9}\sqrt{16} = 12`,
      "Multiplication under a radical separates into a product of roots: 3 times 4 equals 12, matching √144.",
      "Sum does not split",
      r`\sqrt{9 + 16} = \sqrt{25} = 5 \neq 3 + 4`,
      "Addition under a radical must be combined first before taking the root."
    ],
    refresherBullets: [
      "Multiplying same bases adds exponents: a^m · a^n = a^(m+n).",
      "Power of a power multiplies exponents: (a^m)^n = a^(mn).",
      "A square root undoes squaring for nonnegative numbers: √(k²) = k for k >= 0."
    ],
    prereqs: ["U1.S1"]
  }),

  "U1.S4": lesson({
    id: "U1.S4",
    minutes: 10,
    why: r`Ratios, proportions and scale drawings carry straight into geometry similarity, unit rates and word problems across the exam. Almost every miss comes from confusing a part-to-part ratio with a part-to-whole fraction or mixing units across a proportion.`,
    intuition: r`Think of a ratio $a:b$ as equal-sized buckets: $a$ buckets of the first item, $b$ buckets of the second, and $a + b$ buckets altogether. Once you know the size of one bucket, every quantity is a quick multiplication. When two ratios share a middle quantity, scale both ratios until that middle number matches so all three sit on the same bucket size. For proportions, always write the unit next to each number so numerators and denominators align.`,
    rule: {
      label: "Part-to-whole and matched proportions",
      latex: r`\text{part } a \text{ of } a:b \text{ is } \frac{a}{a+b}\text{ of the whole},\qquad \frac{\text{unit } 1}{\text{unit } 2} = \frac{\text{unit } 1}{\text{unit } 2}`,
      summary: "Add the ratio parts to get the whole, and keep matching units in matching positions of every proportion."
    },
    steps: [
      ["Ask for the exact target", "Read the last sentence to see whether the question wants one part, the difference of parts, or the whole."],
      ["Pull values with units or bucket counts", "Label each ratio as part-to-part or part-to-whole, and write units beside every scale number."],
      ["Build the bucket equation or proportion", "Use k for one bucket (ak + bk = total), or set equal ratios with matching units on top and bottom."],
      ["Check units and ratio", "Plug your answer back in to verify both the ratio and the total match the story."]
    ],
    ex: [
      [
        "Part-to-part ratio with a known total",
        r`A bin holds 64 tiles. The ratio of red tiles to blue tiles is $3:5$. How many blue tiles are in the bin?`,
        [
          ["Ask: the number of blue tiles."],
          ["Pull: red is 3 parts, blue is 5 parts, total is 64 tiles."],
          ["Build: total parts is $3 + 5 = 8$, so each part has $64 / 8 = 8$ tiles.", r`3k + 5k = 64 \Rightarrow 8k = 64 \Rightarrow k = 8`],
          ["Find blue tiles and check: $5(8) = 40$ blue, $3(8) = 24$ red, $24 + 40 = 64$ and $24:40 = 3:5$.", r`\text{blue} = 5(8) = 40`]
        ]
      ],
      [
        "Scale drawing proportion",
        r`On a map, $1.5\text{ cm}$ represents $12\text{ km}$. Two towns are $5\text{ cm}$ apart on the map. What is the actual distance between them, in kilometers?`,
        [
          ["Ask: actual distance $d$ in kilometers."],
          [r`Pull: $1.5\text{ cm} \leftrightarrow 12\text{ km}$, map distance $5\text{ cm}$.`],
          ["Build a proportion with centimeters on top and kilometers on the bottom.", r`\frac{1.5\text{ cm}}{12\text{ km}} = \frac{5\text{ cm}}{d\text{ km}}`],
          [r`Solve and check: $1.5d = 60 \Rightarrow d = 40\text{ km}$. Each centimeter is 8 km, and $5 \times 8 = 40$.`, r`d = \frac{5 \cdot 12}{1.5} = 40`]
        ]
      ],
      [
        "Three-quantity ratio chain",
        r`If $a:b = 2:3$ and $b:c = 4:5$, what is $a:c$?`,
        [
          ["Match the shared term $b$ at the least common multiple of 3 and 4, which is 12."],
          ["Scale $a:b$ by 4 and $b:c$ by 3.", r`a:b = 8:12,\qquad b:c = 12:15`],
          ["Read $a:c$ directly.", r`a:c = 8:15`]
        ]
      ]
    ],
    traps: [
      ["Using part-to-part as part-to-whole", r`In a $3:5$ ratio, blue is $\frac{5}{8}$ of the total, not $\frac{5}{3}$ or $\frac{3}{5}$.`, r`\frac{3}{5}\cdot 64`, r`\frac{5}{3+5}\cdot 64 = 40`],
      ["Flipping units on one side of a proportion", r`Putting cm/km on the left and km/cm on the right inverts the answer.`, r`\frac{1.5}{12}=\frac{d}{5}`, r`\frac{1.5}{12}=\frac{5}{d}\Rightarrow d=40`]
    ],
    dbg: {
      prompt: "In a bag of 45 marbles, the ratio of green to yellow is 2 : 7. Find the number of green marbles. Find the first line that goes wrong.",
      lines: ["~Green is 2 parts and yellow is 7 parts", r`\text{green} = \frac{2}{7} \cdot 45`, r`\text{green} \approx 12.9`],
      err: 1,
      reasons: ["The denominator must be the total parts 2 + 7 = 9, not the yellow parts 7.", "Green should be multiplied by 7/2 instead of 2/7.", "You must subtract 2 from 45 before dividing by 7."],
      counter: "With 2 + 7 = 9 parts, each part is 45 / 9 = 5 marbles, so green is 2(5) = 10 and yellow is 7(5) = 35 (total 45).",
      fixed: r`\text{green} = \frac{2}{2+7}\cdot 45 = 10`
    },
    contrast: [
      "Part-to-part vs. part-to-whole",
      "Ratio 3 : 5 (part to part)",
      r`\text{blue} = \frac{5}{3+5}\cdot 64 = 40`,
      "3 and 5 are separate groups, so the total is 8 parts and blue is 5/8 of the whole.",
      "Fraction 3/5 of total (part to whole)",
      r`\text{blue} = \left(1-\frac{3}{5}\right)\cdot 65 = 26`,
      "3/5 already uses the whole as its denominator, so the remaining group is 2/5 of the whole."
    ],
    refresherBullets: [
      "Cross-multiplying a/b = c/d gives ad = bc when b and d are nonzero.",
      "Multiplying both numbers in a ratio a : b by the same nonzero constant k keeps the ratio unchanged.",
      "Always write units next to numbers in a proportion before cross-multiplying."
    ],
    prereqs: ["U1.S1"]
  }),

  "U1.S5": lesson({
    id: "U1.S5",
    minutes: 6,
    why: r`Percent language drives retail, growth and finance questions across the ACT, and later feeds directly into exponential models. Thinking in multipliers instead of separate add-and-subtract steps eliminates both successive-percent errors and reverse-percent traps.`,
    intuition: r`Every percent change is a single multiplier. Taking $p\%$ of $x$ multiplies by $p/100$; increasing by $p\%$ multiplies by $1 + p/100$; decreasing by $p\%$ multiplies by $1 - p/100$. Because each change multiplies the current value, two percent changes in a row multiply their factors together rather than adding percents. And when you know the final price and need the original, you undo the multiplier by dividing instead of multiplying by the opposite percent.`,
    rule: {
      label: "Percent multiplier",
      latex: r`\text{new} = \text{old}\cdot\left(1 \pm \frac{p}{100}\right),\qquad \text{old} = \frac{\text{new}}{1 \pm p/100}`,
      summary: "Translate every percent phrase into a single factor: multiply going forward, multiply factors in chains, and divide to go backward."
    },
    steps: [
      ["Ask whether you are going forward or backward", "Read the last sentence: finding the new amount multiplies by the factor; finding the original divides by it."],
      ["Pull each percent as a multiplier", "20% of is 0.20; 20% more is 1.20; 15% off is 0.85."],
      ["Build one multiplier equation and check", "Chain successive changes by multiplying factors, solve, and verify the direction (a discount makes the original larger than the sale price)."]
    ],
    ex: [
      [
        "Successive percent changes",
        r`A coat priced at 80 dollars is marked up by $25\%$ and later discounted by $20\%$. What is the final price, in dollars?`,
        [
          ["Ask: the final price in dollars."],
          ["Pull: start 80, markup factor $1.25$, discount factor $0.80$."],
          ["Build and multiply the factors.", r`80 \cdot 1.25 \cdot 0.80 = 80 \cdot 1.00 = 80`],
          [r`Check: $80 \to 100$ after $+25\%$, then $20\%$ off 100 removes 20, returning to 80 dollars (not 84).`]
        ]
      ],
      [
        "Reverse percent (find the original)",
        r`After a $15\%$ discount, a backpack sells for 68 dollars. What was the original price, in dollars?`,
        [
          ["Ask: the original price $P$ before the discount."],
          [r`Pull: $15\%$ off leaves $85\%$ of the original, factor $0.85$, sale price 68.`],
          ["Build the equation and divide by $0.85$.", r`0.85\,P = 68 \Rightarrow P = \frac{68}{0.85} = 80`],
          [r`Check: $15\%$ of 80 is 12, and $80 - 12 = 68$ dollars.`]
        ]
      ]
    ],
    traps: [
      ["Adding successive percents", r`A $25\%$ rise followed by a $20\%$ drop is $1.25 \times 0.80 = 1.00$ ($0\%$ net), not $+5\%$.`, r`+25\% - 20\% = +5\%`, r`1.25 \cdot 0.80 = 1.00\ (0\%)`],
      ["Multiplying by 1 + p to undo a discount", r`Adding $15\%$ of the sale price 68 gives 78.20, which is too small because $15\%$ of 68 is less than $15\%$ of the original 80.`, r`68 \cdot 1.15 = 78.20`, r`\frac{68}{0.85} = 80`],
      ["Confusing p% of x with p% more than x", r`$20\%$ of $x$ is $0.20x$, whereas $20\%$ more than $x$ is $1.20x$.`, r`\text{20\% more} = 0.20x`, r`\text{20\% more} = 1.20x`]
    ],
    dbg: {
      prompt: "A jacket costs 68 dollars after a 15% discount. A student finds the original price. Find the first line that goes wrong.",
      lines: ["~To undo a 15% discount, add 15% back", r`P = 68 \cdot 1.15`, r`P = 78.20`],
      err: 0,
      reasons: ["A 15% discount took 15% of the original price, not of 68; divide 68 by 0.85 instead.", "You should multiply 68 by 0.15 instead of 1.15.", "You should subtract 15 from 68."],
      counter: "If the original were 78.20, taking 15% off gives 78.20 × 0.85 = 66.47, not 68; the true original is 80.",
      fixed: r`P = \frac{68}{0.85} = 80`
    },
    refresherBullets: [
      "Convert a percent to a decimal by dividing by 100 (moving the decimal point two places left).",
      "Percent change = (new - old) / old × 100%, always divided by the starting value.",
      "Multiplying by a number greater than 1 increases a positive quantity; multiplying by a number between 0 and 1 decreases it."
    ],
    prereqs: ["U1.S1"]
  }),

  "U1.S6": lesson({
    id: "U1.S6",
    minutes: 10,
    why: r`Rates, unit conversions and weighted-average speed or density questions average more than one item per Enhanced ACT form. The ACT frequently supplies an unfamiliar conversion factor in a parenthetical note so it can test whether you place units to cancel cleanly.`,
    intuition: r`Treat units like algebraic factors that cancel when one appears in the numerator and the same unit appears in the denominator. If you multiply by a conversion fraction equal to 1 — such as 5,280 feet over 1 mile — the quantity stays the same while the old unit disappears. For average speed or density across two segments, never average the two rates directly unless the times or weights are equal; always divide total distance by total time.`,
    rule: {
      label: "Unit cancellation and total-over-total rate",
      latex: r`\text{average rate} = \frac{\text{total distance}}{\text{total time}}`,
      summary: "Place the unit you want to remove opposite its current position so units cancel, and compute average rates as total output divided by total input."
    },
    steps: [
      ["Ask for the target unit", "Underline the exact unit requested at the end (for example, feet per second or miles per hour)."],
      ["Pull every rate and note", "Write each given rate as a fraction with explicit top and bottom units, including any factor given in a (Note: ...)."],
      ["Build the conversion chain", "Multiply by unit fractions oriented so every unwanted unit cancels top-to-bottom, leaving only the target unit."],
      ["Check magnitude and units", "Confirm the leftover unit matches the Ask step and that switching to smaller units produced a larger count (or vice versa)."]
    ],
    ex: [
      [
        "Multi-step unit conversion",
        r`A train travels at $45$ miles per hour. What is its speed in feet per second? (Note: $1\text{ mile} = 5{,}280\text{ feet}$.)`,
        [
          ["Ask: speed in feet per second."],
          [r`Pull: $45\text{ mi}/1\text{ hr}$, $1\text{ mi} = 5{,}280\text{ ft}$, $1\text{ hr} = 3{,}600\text{ s}$.`],
          ["Build the chain so miles and hours cancel.", r`\frac{45\ \text{mi}}{1\ \text{hr}} \cdot \frac{5280\ \text{ft}}{1\ \text{mi}} \cdot \frac{1\ \text{hr}}{3600\ \text{s}} = \frac{237600}{3600}\ \frac{\text{ft}}{\text{s}} = 66\ \frac{\text{ft}}{\text{s}}`],
          ["Check: 60 mph is 88 ft/s, so 45 mph (three-fourths of 60) should be three-fourths of 88, which is 66 ft/s."]
        ]
      ],
      [
        "Weighted average rate (total over total)",
        r`A car drives for $2$ hours at $50\text{ mph}$ and then for $3$ hours at $65\text{ mph}$. What is its average speed for the whole trip, in miles per hour?`,
        [
          ["Ask: average speed in miles per hour."],
          [r`Pull: leg 1 is $2\text{ hr}$ at $50\text{ mph}$ ($100\text{ mi}$); leg 2 is $3\text{ hr}$ at $65\text{ mph}$ ($195\text{ mi}$).`],
          ["Build total distance over total time.", r`\frac{100 + 195}{2 + 3} = \frac{295}{5} = 59\ \text{mph}`],
          ["Check: 59 mph lies between 50 and 65 and sits closer to 65 because more hours were spent at 65 mph."]
        ]
      ]
    ],
    traps: [
      ["Inverting a conversion fraction", r`Dividing by 5,280 instead of multiplying turns miles into a tiny number of feet instead of a larger one.`, r`\frac{45\ \text{mi}}{\text{hr}}\cdot\frac{1\ \text{mi}}{5280\ \text{ft}}`, r`\frac{45\ \text{mi}}{\text{hr}}\cdot\frac{5280\ \text{ft}}{1\ \text{mi}}`],
      ["Averaging rates directly with unequal times", r`The plain average of 50 and 65 is 57.5, which ignores that the car spent 3 hours at 65 mph and only 2 at 50 mph.`, r`\frac{50+65}{2}=57.5`, r`\frac{2(50)+3(65)}{2+3}=59`]
    ],
    dbg: {
      prompt: "Convert 18 feet per second to yards per second (Note: 1 yard = 3 feet). Find the first line that goes wrong.",
      lines: [r`\frac{18\ \text{ft}}{1\ \text{s}} \cdot \frac{3\ \text{ft}}{1\ \text{yd}}`, r`= 54\ \text{yd/s}`],
      err: 0,
      reasons: ["The conversion factor is upside down: feet must go in the denominator so feet cancel, giving 1 yd / 3 ft.", "There are 12 feet in a yard, not 3.", "You also need to multiply by 60 seconds."],
      counter: "Since a yard is longer than a foot, 18 feet is fewer yards (6 yd/s), not more (54 yd/s).",
      fixed: r`\frac{18\ \text{ft}}{1\ \text{s}} \cdot \frac{1\ \text{yd}}{3\ \text{ft}} = 6\ \text{yd/s}`
    },
    refresherBullets: [
      "Distance = rate × time, so rate = distance / time and time = distance / rate.",
      "Standard time facts: 1 hour = 60 minutes = 3,600 seconds; 1 day = 24 hours.",
      "Multiplying a quantity by a fraction whose top and bottom are equal measures (like 12 in / 1 ft) changes the unit without changing the value."
    ],
    prereqs: ["U1.S4"]
  }),

  "U1.S7": lesson({
    id: "U1.S7",
    minutes: 6,
    why: r`Absolute value and integer-range questions appear occasionally as Watch-tier items and are fast points once you see them as distance on a number line. Students miss them by solving only the positive branch or forgetting to pair opposite ends of two ranges.`,
    intuition: r`Absolute value $|a - b|$ is the distance between $a$ and $b$ on a number line. An equation $|u| = k$ (for $k > 0$) asks for both points at distance $k$ from 0, so it always splits into $u = k$ and $u = -k$. Similarly, to make $|m - n|$ as large as possible when $m$ and $n$ lie in integer intervals, push $m$ and $n$ as far apart as their ranges allow by testing the four corner pairs.`,
    rule: {
      label: "Two branches and corner extremes",
      latex: r`|u| = k \iff u = k \text{ or } u = -k \quad (k \ge 0)`,
      summary: "Isolate the absolute value first, then write both the positive and negative branches. For max or min |m - n|, test the four endpoint pairs."
    },
    steps: [
      ["Isolate the absolute value", "Move everything outside the bars to the other side before splitting. If the right side is negative, there is no solution."],
      ["Write both branches", "Solve u = k and u = -k (for inequalities: |u| < k sits between -k and k; |u| > k splits outside)."],
      ["Test all four corners for integer ranges", "When maximizing or minimizing |m - n|, evaluate the four combinations of (min/max m) with (min/max n)."]
    ],
    ex: [
      [
        "Two-branch absolute value equation",
        r`What is the sum of all solutions to $|2x - 5| = 9$?`,
        [
          ["Split into the positive and negative branches.", r`2x - 5 = 9 \quad\text{or}\quad 2x - 5 = -9`],
          ["Solve each branch.", r`2x = 14 \Rightarrow x = 7,\qquad 2x = -4 \Rightarrow x = -2`],
          ["Add both solutions.", r`7 + (-2) = 5`]
        ]
      ],
      [
        "Greatest difference between two whole-number ranges",
        r`Machine A cuts rods with whole-number lengths $a$, in millimeters, where $|a - 50| \le 3$. Machine B cuts rods with whole-number lengths $b$, in millimeters, where $|b - 46| < 3$. What is the greatest possible difference, in millimeters, between the length of a rod from Machine A and the length of a rod from Machine B?`,
        [
          ["Rewrite the first condition as a range. Lengths of exactly 3 away are allowed.", r`47 \le a \le 53`],
          ["Rewrite the second condition. Lengths of exactly 3 away are not allowed, so the whole numbers run from 44 to 48.", r`43 < b < 49 \Rightarrow 44 \le b \le 48`],
          ["Pair the largest $a$ with the smallest $b$.", r`|53 - 44| = 9`],
          ["Also check the opposite pair: smallest $a$ with largest $b$.", r`|47 - 48| = 1`],
          ["The greatest possible difference is 9 millimeters."]
        ]
      ]
    ],
    traps: [
      ["Solving only the positive branch", r`Dropping the negative branch misses $x = -2$ in $|2x - 5| = 9$.`, r`2x-5=9 \Rightarrow x=7\text{ only}`, r`x=7\text{ and }x=-2`],
      ["Pairing two maxima instead of opposite extremes", r`Subtracting max minus max gives $|53 - 48| = 5$, smaller than pairing the largest $a$ with the smallest $b$.`, r`|53 - 48| = 5`, r`|53 - 44| = 9`]
    ],
    dbg: {
      prompt: "Find all solutions to |x - 4| = 6. Find the first line that goes wrong.",
      lines: [r`|x - 4| = 6`, r`x - 4 = 6`, r`x = 10 \text{ is the only solution}`],
      err: 2,
      reasons: ["Absolute value equations with a positive right side have two branches; x - 4 = -6 gives a second solution, x = -2.", "You should add 4 to -6 to get -10.", "Absolute value equations never have negative solutions."],
      counter: "Plugging in x = -2 gives |-2 - 4| = |-6| = 6, so -2 is also a valid solution.",
      fixed: r`x - 4 = 6 \Rightarrow x = 10 \quad\text{or}\quad x - 4 = -6 \Rightarrow x = -2`
    },
    contrast: [
      "Inside vs. outside an inequality",
      "Less than: between",
      r`|x - 3| < 5 \iff -2 < x < 8`,
      "Points within distance 5 of 3 form one bounded interval between -2 and 8.",
      "Greater than: two rays",
      r`|x - 3| > 5 \iff x < -2 \text{ or } x > 8`,
      "Points farther than 5 from 3 split into two separate tails."
    ],
    prereqs: ["U1.S1"]
  })
};
