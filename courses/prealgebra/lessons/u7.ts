/** Prealgebra U7 canonical v2 lessons (U7.S1, U7.S2, U7.S3, U7.S4, U7.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

export const U7_LESSONS: Record<string, Lesson> = {
  "U7.S1": {
    "id": "U7.S1",
    "unit": "U7",
    "title": "Product, Quotient & Power-of-a-Power Exponent Rules",
    "estimatedMinutes": 14,
    "prereqs": [
      "U1.S4"
    ],
    "whyItMatters": "When students memorize exponent rules as bare slogans (\"add or multiply?\"), the rules collide under pressure and produce classic mistakes like $x^2 \\cdot x^3 = x^6$ or $(3x^4)^2 = 3x^8$. Learning to \"stretch out\" an exponent into repeated multiplication makes every rule obvious—so you can always derive the right answer in 3 seconds.",
    "intuition": "Stretch it out whenever you hesitate! Look at $x^2 \\cdot x^3$: that is literally $(x \\cdot x) \\cdot (x \\cdot x \\cdot x)$—count them up and you have $5$ copies of $x$, so $x^2 \\cdot x^3 = x^{2+3} = x^5$ (multiplying matching bases ADDS exponents, and the base stays $x$!). Now stretch out $(3x^4)^2$: the outer $2$ makes TWO full copies of everything inside: $(3x^4)(3x^4) = (3 \\cdot 3)(x^4 \\cdot x^4) = 9x^8$. Notice how the front number $3$ gets **squared** ($3^2 = 9$, NOT $3$ and NOT $6$) while the variable exponent multiplies ($4 \\cdot 2 = 8$). And for quotients like $\\frac{x^5}{x^2}$, canceling two $x$s top-and-bottom leaves $x^{5-2} = x^3$.",
    "keyRule": {
      "label": "The Three Core Exponent Laws",
      "latex": "x^a \\cdot x^b = x^{a+b}, \\qquad \\frac{x^a}{x^b} = x^{a-b}, \\qquad (cx^a)^b = c^b x^{ab}",
      "summary": "Multiply matching bases → ADD exponents (base unchanged). Divide matching bases → SUBTRACT exponents. Power of a product → raise the FRONT COEFFICIENT to the outer power AND multiply variable exponents."
    },
    "steps": [
      {
        "title": "Keep matching numeric bases unchanged (2³ · 2⁴ = 2⁷, NOT 4⁷)",
        "body": "When multiplying $2^3 \\cdot 2^4$, you are counting seven copies of $2$—do NOT multiply $2 \\times 2$ to get $4^7$!"
      },
      {
        "title": "Multiply front coefficients normally, ADD matching variable exponents",
        "body": "In $(4x^3)(5x^2)$, multiply the plain numbers ($4 \\cdot 5 = 20$) and add the exponents on $x$ ($3 + 2 = 5$) to get $20x^5$."
      },
      {
        "title": "Raise EVERY factor inside parentheses to an outer power",
        "body": "In $(-3x^2y^4)^3$, the outer $3$ hits $-3$ ($(-3)^3 = -27$), $x^2$ ($x^6$), AND $y^4$ ($y^{12}$), giving $-27x^6y^{12}$."
      },
      {
        "title": "Stretch out any step that feels uncertain",
        "body": "Writing $(3x^4)(3x^4)$ takes two seconds and immediately prevents dropping the exponent on $3$ or confusing $a+b$ with $a \\cdot b$."
      }
    ],
    "microLabId": "U7.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Power of a Negative Monomial)",
        "prompt": "Simplify completely:",
        "promptLatex": "(-3x^2y^4)^3",
        "steps": [
          {
            "latex": "(-3)^3 \\cdot (x^2)^3 \\cdot (y^4)^3",
            "annotation": "Apply the outer exponent 3 to ALL THREE factors—especially the front coefficient −3."
          },
          {
            "latex": "-27x^6y^{12}",
            "annotation": "Compute (−3)³ = −27 and multiply variable exponents: 2 · 3 = 6 and 4 · 3 = 12."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Product Rule vs. Power-of-a-Power",
        "prompt": "Simplify:",
        "promptLatex": "2^3 \\cdot 2^5",
        "steps": [
          {
            "latex": "(2 \\cdot 2 \\cdot 2)(2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2)",
            "annotation": "Write out the factors: three 2s times five 2s."
          },
          {
            "latex": "2^{3 + 5} = 2^8",
            "annotation": "That is eight 2s. Same base stays 2; multiplying powers adds exponents."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Quotient Rule with Front Coefficients",
        "prompt": "Simplify:",
        "promptLatex": "\\frac{12x^7y^3}{4x^2y}",
        "steps": [
          {
            "latex": "\\frac{12}{4} = 3",
            "annotation": "Divide the coefficients."
          },
          {
            "latex": "x^{7-2} = x^5, \\qquad y^{3-1} = y^2",
            "annotation": "Subtract exponents on matching bases. A plain y means y¹."
          },
          {
            "latex": "3x^5y^2",
            "annotation": "Multiply the pieces together."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Skipping the front coefficient in power-of-a-product",
        "text": "The outer exponent $2$ squares BOTH $3$ and $x^4$—leaving $3$ untouched forgets half the product. Test $x = 1$: $(3 \\cdot 1^4)^2 = 3^2 = 9$, whereas $3(1^8) = 3 \\neq 9$!",
        "wrongLatex": "(3x^4)^2 = 3x^8",
        "rightLatex": "(3x^4)^2 = 3^2 x^8 = 9x^8"
      },
      {
        "title": "Multiplying exponents on the product rule",
        "text": "Multiplying matching bases ADDS exponents ($2 + 3 = 5$); exponents only multiply on a power-of-a-power like $(x^2)^3 = x^6$. Test $x = 2$: $2^2 \\cdot 2^3 = 4 \\cdot 8 = 32 = 2^5$, whereas $2^6 = 64$ (mismatch!).",
        "wrongLatex": "x^2 \\cdot x^3 = x^6",
        "rightLatex": "x^2 \\cdot x^3 = x^5"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Simplify: } (3x^4)^2",
      "lines": [
        {
          "latex": "(3x^4)^2"
        },
        {
          "latex": "3 \\cdot x^{4 \\cdot 2}"
        },
        {
          "latex": "3x^8"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Applied the outer exponent 2 to x⁴ but forgot to square the coefficient 3 (3² = 9)",
          "correct": true
        },
        {
          "label": "Multiplied 4 · 2 instead of adding 4 + 2",
          "correct": false
        },
        {
          "label": "Dropped the parentheses too late",
          "correct": false
        }
      ],
      "counterexample": "At x = 1: (3 · 1⁴)² = 3² = 9, while 3(1⁸) = 3 (mismatch!).",
      "fixedLatex": "3^2 \\cdot x^{4 \\cdot 2} = 9x^8"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U7.S2": {
    "id": "U7.S2",
    "unit": "U7",
    "title": "Zero & Negative Exponents",
    "estimatedMinutes": 13,
    "prereqs": [
      "U1.S4",
      "U7.S1"
    ],
    "whyItMatters": "\"Repeated multiplication\" does not explain zero and negative exponents. How can you multiply a number $-3$ times? Divide down a list of powers one step at a time, and you will see why $x^0 = 1$ (never $0$) and why $2^{-3} = \\frac{1}{8}$ (a small positive fraction, never a negative number).",
    "intuition": "Go down the powers of $2$, dividing by $2$ at every step: $2^3 = 8 \\xrightarrow{\\div 2} 2^2 = 4 \\xrightarrow{\\div 2} 2^1 = 2$.\n\nOne more step gives $2^0 = 2 \\div 2 = 1$. A nonzero number divided by itself is always $1$, never $0$.\n\nKeep going past zero: $2^{-1} = 1 \\div 2 = \\frac{1}{2}$, $2^{-2} = \\frac{1}{4}$ and $2^{-3} = \\frac{1}{8}$. A negative exponent never makes a positive base negative. It turns the power into its **reciprocal**, on the other side of the fraction bar.\n\nAn exponent applies only to what it touches. In $5x^0$, the exponent $0$ applies only to $x$, so $5x^0 = 5(1) = 5$. In $(5x)^0$, it applies to everything in the parentheses, so $(5x)^0 = 1$. In both, $x$ is not $0$.",
    "keyRule": {
      "label": "Zero Exponent & Reciprocal Flip Rules",
      "latex": "b^0 = 1 \\; (b \\neq 0), \\qquad b^{-n} = \\frac{1}{b^n}, \\qquad \\frac{1}{b^{-n}} = b^n",
      "summary": "Any nonzero base to the 0 power is 1 (watch parentheses: 5x⁰ = 5 vs. (5x)⁰ = 1). A negative exponent moves only its own base across the fraction bar and turns the exponent positive."
    },
    "steps": [
      {
        "title": "Check what the zero exponent actually touches",
        "body": "As with signs and exponents in Unit 1, the $0$ applies only to what is directly to its left: $5x^0 = 5 \\cdot 1 = 5$, while $(5x)^0 = 1$."
      },
      {
        "title": "Turn negative exponents into reciprocals (never negative numbers)",
        "body": "Move any negative-exponent factor across the fraction bar to make its exponent positive: $2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}$ and $\\frac{1}{y^{-4}} = y^4$."
      },
      {
        "title": "Keep negative bases negative if the exponent is odd",
        "body": "In $(-2)^{-3}$, the negative exponent flips the base to the bottom while the negative base stays negative: $\\frac{1}{(-2)^3} = -\\frac{1}{8}$."
      },
      {
        "title": "Simplify quotients with positive exponents only",
        "body": "For $\\frac{x^{-2}y^3}{x^4y^{-1}}$, flip negative-exponent factors across the bar first ($\\frac{y^3 \\cdot y^1}{x^4 \\cdot x^2} = \\frac{y^4}{x^6}$)—or subtract exponents and flip any negative result."
      }
    ],
    "microLabId": "U7.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Simplifying Negative-Exponent Quotient)",
        "prompt": "Simplify using only positive exponents:",
        "promptLatex": "\\frac{x^{-2}y^3}{x^4y^{-1}}",
        "steps": [
          {
            "latex": "\\frac{y^3 \\cdot y^1}{x^4 \\cdot x^2}",
            "annotation": "Move x⁻² down to the denominator (as x²) and move y⁻¹ up to the numerator (as y¹)."
          },
          {
            "latex": "\\frac{y^4}{x^6}",
            "annotation": "Add matching exponents on top (3 + 1 = 4) and on bottom (4 + 2 = 6)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — 5x⁰ vs. (5x)⁰",
        "prompt": "Evaluate both expressions (assuming $x \\neq 0$):",
        "promptLatex": "5x^0 \\quad \\text{and} \\quad (5x)^0",
        "steps": [
          {
            "latex": "5x^0 = 5(1) = 5",
            "annotation": "No parentheses: the exponent belongs only to x, so only x⁰ becomes 1."
          },
          {
            "latex": "(5x)^0 = 1",
            "annotation": "Parentheses: the exponent covers all of 5x, so the whole product becomes 1."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Negative Exponent on a Positive Base",
        "prompt": "Evaluate as an exact reduced fraction:",
        "promptLatex": "3^{-2}",
        "steps": [
          {
            "latex": "3^{-2} = \\frac{1}{3^2}",
            "annotation": "The negative exponent means a reciprocal. Flip 3⁻² to the denominator as 3²."
          },
          {
            "latex": "\\frac{1}{3^2} = \\frac{1}{9}",
            "annotation": "3² = 3 · 3 = 9. The answer is a positive fraction."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Turning a negative exponent into a negative number",
        "text": "A negative exponent means **reciprocal** (here, dividing by $2$ three times). It never means multiplying by $-1$. Divide down: $2^1 = 2 \\to 2^0 = 1 \\to 2^{-1} = \\frac{1}{2} \\to 2^{-2} = \\frac{1}{4} \\to 2^{-3} = \\frac{1}{8}$. The value stays positive.",
        "wrongLatex": "2^{-3} = -6 \\quad \\text{or} \\quad 2^{-3} = -8",
        "rightLatex": "2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}"
      },
      {
        "title": "Writing 5x⁰ = 1 or x⁰ = 0",
        "text": "First, $x^0 = 1$ (never $0$). Second, without parentheses, the $0$ only touches $x$, leaving $5$ untouched. Test $x = 2$: $5 \\cdot 2^2 = 20 \\xrightarrow{\\div 2} 5 \\cdot 2^1 = 10 \\xrightarrow{\\div 2} 5 \\cdot 2^0 = 5\\;\\checkmark$.",
        "wrongLatex": "5x^0 = 1 \\quad \\text{or} \\quad 5x^0 = 0",
        "rightLatex": "5x^0 = 5 \\cdot 1 = 5"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Evaluate: } 2^{-3}",
      "lines": [
        {
          "latex": "2^{-3}"
        },
        {
          "latex": "-2 \\cdot 3"
        },
        {
          "latex": "-6"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Treated the negative exponent as multiplication by −3 instead of the reciprocal 1/2³",
          "correct": true
        },
        {
          "label": "Multiplied −2 · 3 incorrectly",
          "correct": false
        },
        {
          "label": "Forgot to keep the base 2 positive",
          "correct": false
        }
      ],
      "counterexample": "Stepping down by ÷2: 2¹ = 2, 2⁰ = 1, 2⁻¹ = 1/2, 2⁻² = 1/4, 2⁻³ = 1/8. That is a positive fraction, not -6.",
      "fixedLatex": "2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U7.S3": {
    "id": "U7.S3",
    "unit": "U7",
    "title": "Perfect Squares, Cubes & Bounding Square Roots",
    "estimatedMinutes": 11,
    "prereqs": [
      "U0.S1",
      "U1.S4"
    ],
    "whyItMatters": "If you know the perfect squares up to $15^2 = 225$ and the perfect cubes up to $6^3 = 216$, the next lesson (simplifying radicals) and the Pythagorean Theorem in Unit 9 will be easier. When a square root is not a whole number, like $\\sqrt{54}$, you can place it between two consecutive integers to estimate its size.",
    "intuition": "A square root $\\sqrt{n}$ asks: *\"What non-negative number multiplied by itself equals $n$?\"* So $\\sqrt{49} = 7$, because $7^2 = 49$. Do not divide $49$ by $2$.\n\nThe number $54$ is not a perfect square, so place it between the two nearest perfect squares: $49 < 54 < 64$. Take the square root of all three: $7 < \\sqrt{54} < 8$. Because $54$ is closer to $49$ than to $64$, $\\sqrt{54}$ is closer to $7$. It is about $7.3$.\n\nOne rule matters again in Unit 9. A square root splits across **multiplication**: $\\sqrt{9 \\cdot 16} = 3 \\cdot 4 = 12$. It never splits across **addition**: $\\sqrt{9 + 16} = \\sqrt{25} = 5$, not $3 + 4 = 7$.",
    "keyRule": {
      "label": "Consecutive-Integer Bounding & No-Addition-Split Rule",
      "latex": "k^2 < n < (k+1)^2 \\implies k < \\sqrt{n} < k + 1 \\qquad | \\qquad \\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}",
      "summary": "Memorize the squares 1²–15² and the cubes 1³–6³. Place non-squares between neighboring perfect squares. Always add inside a root before taking the square root."
    },
    "steps": [
      {
        "title": "Memorize the squares (11²–15²) and cubes (1³–6³)",
        "body": "Squares: $11^2=121, 12^2=144, 13^2=169, 14^2=196, 15^2=225$. Cubes: $1^3=1, 2^3=8, 3^3=27, 4^3=64, 5^3=125, 6^3=216$."
      },
      {
        "title": "Trap non-perfect squares between consecutive perfect squares",
        "body": "For $\\sqrt{130}$, find the neighboring squares: $121 < 130 < 144 \\implies 11 < \\sqrt{130} < 12$."
      },
      {
        "title": "Watch cube roots of negative numbers",
        "body": "Unlike square roots, cube roots can be negative because three negatives multiply to a negative: $\\sqrt[3]{-27} = -3$ since $(-3)^3 = -27$."
      },
      {
        "title": "Always combine addition inside a square root first",
        "body": "A radical bar acts like a grouping symbol: evaluate $\\sqrt{9 + 16} = \\sqrt{25} = 5$ before taking the root."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Perfect-Square Bounding & √(9 + 16) vs. √(9 · 16)",
      "left": {
        "title": "Root Splits Over × (Allowed)",
        "latex": "\\sqrt{9 \\cdot 16} = \\sqrt{144} = 12",
        "summary": "The root of a product splits: $\\sqrt{9} \\cdot \\sqrt{16} = 3 \\cdot 4 = 12$ ✓."
      },
      "right": {
        "title": "Root Never Splits Over + (Not Allowed)",
        "latex": "\\sqrt{9 + 16} = \\sqrt{25} = 5",
        "summary": "The root of a sum does not split: $3 + 4 = 7$, but $\\sqrt{25} = 5$. Add inside the root first."
      },
      "steps": [
        {
          "leftLatex": "\\sqrt{9 \\cdot 16} = \\sqrt{144} = 12",
          "rightLatex": "\\sqrt{9 + 16} = \\sqrt{25} = 5",
          "note": "Compute inside the radical first to find the true exact value."
        },
        {
          "leftLatex": "\\sqrt{9} \\cdot \\sqrt{16} = 3 \\cdot 4 = 12 \\;\\checkmark",
          "rightLatex": "\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7 \\neq 5 \\;(\\text{does not match})",
          "note": "Splitting over × matches (12 = 12). Splitting over + does not (7 ≠ 5)."
        },
        {
          "leftLatex": "\\text{Bounding } \\sqrt{54}: \\; 49 < 54 < 64",
          "rightLatex": "\\implies 7 < \\sqrt{54} < 8",
          "note": "Use neighboring perfect squares to bound any root that is not a whole number."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Bounding a Square Root)",
        "prompt": "Between which two consecutive integers does $\\sqrt{110}$ lie?",
        "promptLatex": "\\sqrt{110}",
        "steps": [
          {
            "latex": "10^2 = 100 \\quad \\text{and} \\quad 11^2 = 121",
            "annotation": "Locate the two neighboring perfect squares directly below and above 110."
          },
          {
            "latex": "100 < 110 < 121 \\implies 10 < \\sqrt{110} < 11",
            "annotation": "Take the square root of all three parts: √110 sits between 10 and 11 (about 10.5)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Radical Over Addition Trap",
        "prompt": "Evaluate:",
        "promptLatex": "\\sqrt{36 + 64}",
        "steps": [
          {
            "latex": "\\sqrt{36 + 64} = \\sqrt{100}",
            "annotation": "The radical groups like parentheses, so combine 36 + 64 = 100 inside it first."
          },
          {
            "latex": "\\sqrt{100} = 10",
            "annotation": "Then take √100 = 10. Splitting it into √36 + √64 = 14 gives a wrong answer."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Splitting a square root across + or −",
        "text": "Square roots never distribute over addition or subtraction. Simplify the sum inside first. Square both answers to check: $7^2 = 49 \\neq 25$, while $5^2 = 25\\;\\checkmark$.",
        "wrongLatex": "\\sqrt{9 + 16} = \\sqrt{9} + \\sqrt{16} = 3 + 4 = 7",
        "rightLatex": "\\sqrt{9 + 16} = \\sqrt{25} = 5"
      },
      {
        "title": "Dividing by 2 instead of taking a square root",
        "text": "A square root asks what number times itself gives $64$, not half of $64$. Check by squaring: $32 \\times 32 = 1024 \\neq 64$, while $8 \\times 8 = 64\\;\\checkmark$.",
        "wrongLatex": "\\sqrt{64} = 32 \\quad \\text{or} \\quad \\sqrt{50} = 25",
        "rightLatex": "\\sqrt{64} = 8 \\quad (\\text{since } 8 \\times 8 = 64)"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Evaluate: } \\sqrt{36 + 64}",
      "lines": [
        {
          "latex": "\\sqrt{36 + 64}"
        },
        {
          "latex": "\\sqrt{36} + \\sqrt{64}"
        },
        {
          "latex": "6 + 8"
        },
        {
          "latex": "14"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "The square root was split across the plus sign. Add $36 + 64$ first.",
          "correct": true
        },
        {
          "label": "$\\sqrt{64}$ was found incorrectly. It is $32$, because $64 \\div 2 = 32$.",
          "correct": false
        },
        {
          "label": "$36$ and $64$ should be multiplied, because they share one square root.",
          "correct": false
        }
      ],
      "counterexample": "Square to check: $14^2 = 196$, but $36 + 64 = 100$. And $10^2 = 100\\;\\checkmark$.",
      "fixedLatex": "\\sqrt{36 + 64} = \\sqrt{100} = 10"
    },
    "widgets": [],
    "visual": PICTURES["U7.S3"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U7.S4": {
    "id": "U7.S4",
    "unit": "U7",
    "title": "Simplifying Square Roots (Exact Radicals)",
    "estimatedMinutes": 13,
    "prereqs": [
      "U0.S3",
      "U7.S3"
    ],
    "whyItMatters": "In Algebra I and in Unit 9's Pythagorean Theorem, a rounded decimal like $8.48528...$ is not exact. Writing $\\sqrt{72}$ as $6\\sqrt{2}$ keeps the answer exact without a calculator. To finish, you must take out the **largest** perfect square factor, so that no perfect square is left inside.",
    "intuition": "Square roots split over multiplication: $\\sqrt{a \\cdot b} = \\sqrt{a}\\cdot\\sqrt{b}$. So split the number inside into its **largest perfect square** times a **square-free** leftover. Square-free means that no perfect square greater than $1$ divides it.\n\nLook at $\\sqrt{72}$. If you notice $4$ first, you get $\\sqrt{72} = \\sqrt{4 \\cdot 18} = 2\\sqrt{18}$. You are not finished, because $18 = 9 \\cdot 2$ still contains the perfect square $9$.\n\nTest perfect squares from the top down ($64, 49, 36, 25, 16, 9, 4$) and you find $36$: $\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}$.\n\nIf a coefficient is already in front, as in $3\\sqrt{20}$, multiply the root you take out by it: $3\\sqrt{4 \\cdot 5} = 3 \\cdot 2\\sqrt{5} = 6\\sqrt{5}$.",
    "keyRule": {
      "label": "Extract the Largest Perfect Square Factor",
      "latex": "\\sqrt{k^2 \\cdot m} = k\\sqrt{m} \\qquad (\\text{where } m \\text{ has no perfect square factor } > 1)",
      "summary": "Test perfect squares from largest to smallest (64, 49, 36, 25, 16, 9, 4), split into √(square) · √(leftover), and multiply any extracted integer into an existing front coefficient."
    },
    "steps": [
      {
        "title": "Scan perfect squares from biggest down to 4",
        "body": "Test $100, 81, 64, 49, 36, 25, 16, 9, 4$ to find the largest perfect square that divides evenly into the radicand."
      },
      {
        "title": "Split the radical across multiplication",
        "body": "Rewrite $\\sqrt{72} = \\sqrt{36 \\cdot 2} = \\sqrt{36} \\cdot \\sqrt{2}$."
      },
      {
        "title": "Take the square root of the square factor only",
        "body": "$\\sqrt{36}$ becomes $6$ outside the root, while $\\sqrt{2}$ stays inside: $6\\sqrt{2}$. If a front number was already there (like $3\\sqrt{20} = 3 \\cdot 2\\sqrt{5}$), multiply them ($6\\sqrt{5}$)."
      },
      {
        "title": "Inspect the leftover inside for hidden squares",
        "body": "Verify that $4, 9, 16, 25$ do not divide the number left inside. If one does (like $18$ in $2\\sqrt{18}$), split once more and multiply the outside numbers."
      }
    ],
    "microLabId": "U7.M3",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Double-Square Trap √72)",
        "prompt": "Simplify completely to an exact radical:",
        "promptLatex": "\\sqrt{72}",
        "steps": [
          {
            "latex": "\\sqrt{36 \\cdot 2}",
            "annotation": "Scan squares downward (64? No. 49? No. 36? Yes, 72 = 36 · 2)."
          },
          {
            "latex": "\\sqrt{36} \\cdot \\sqrt{2} = 6\\sqrt{2}",
            "annotation": "Take √36 = 6 outside. The leftover 2 has no square factor greater than 1, so you are done."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Stop Too Early on √48",
        "prompt": "Simplify completely:",
        "promptLatex": "\\sqrt{48}",
        "steps": [
          {
            "latex": "\\sqrt{48} = \\sqrt{16 \\cdot 3}",
            "annotation": "16 is the largest perfect square that divides 48. Using 4 would leave √12, which can still be simplified."
          },
          {
            "latex": "\\sqrt{16} \\cdot \\sqrt{3} = 4\\sqrt{3}",
            "annotation": "Pull √16 = 4 outside; 3 is prime and cannot split further."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Front Coefficient Already Outside",
        "prompt": "Simplify completely:",
        "promptLatex": "3\\sqrt{20}",
        "steps": [
          {
            "latex": "3\\sqrt{20} = 3\\sqrt{4 \\cdot 5}",
            "annotation": "4 is the largest perfect square that divides 20."
          },
          {
            "latex": "3 \\cdot 2\\sqrt{5} = 6\\sqrt{5}",
            "annotation": "Pull √4 = 2 outside. Multiply the extracted 2 by the front 3 to finish with 6√5."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Stopping before extracting the largest perfect square",
        "text": "$18$ is not square-free ($18 = 9 \\cdot 2$), so $2\\sqrt{18}$ is not fully simplified. Finish it: $2\\sqrt{18} = 2\\sqrt{9 \\cdot 2} = 2 \\cdot 3\\sqrt{2} = 6\\sqrt{2}\\;\\checkmark$.",
        "wrongLatex": "\\sqrt{72} = \\sqrt{4 \\cdot 18} = 2\\sqrt{18}",
        "rightLatex": "\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}"
      },
      {
        "title": "Forgetting to take the square root of the pulled-out factor",
        "text": "$25$ leaves the radical as its square root, $\\sqrt{25} = 5$. Check the size: $\\sqrt{75}$ is between $8$ and $9$ (since $64 < 75 < 81$), so $25\\sqrt{3} \\approx 43$ is much too big.",
        "wrongLatex": "\\sqrt{75} = \\sqrt{25 \\cdot 3} = 25\\sqrt{3}",
        "rightLatex": "\\sqrt{75} = \\sqrt{25 \\cdot 3} = 5\\sqrt{3}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Simplify completely: } \\sqrt{48}",
      "lines": [
        {
          "latex": "48 = 4 \\cdot 12"
        },
        {
          "latex": "\\sqrt{48} = \\sqrt{4} \\cdot \\sqrt{12}"
        },
        {
          "latex": "= 2\\sqrt{12}"
        },
        {
          "text": "$2\\sqrt{12}$ is completely simplified."
        }
      ],
      "errorLineIndex": 3,
      "reasons": [
        {
          "label": "$12$ still has the perfect square $4$ as a factor, so there is more to pull out.",
          "correct": true
        },
        {
          "label": "$\\sqrt{4}$ should come out of the square root as $4$, not as $2$.",
          "correct": false
        },
        {
          "label": "$48$ must be split into $6 \\cdot 8$, because those factors are closest together.",
          "correct": false
        }
      ],
      "counterexample": "$2\\sqrt{12} = 2\\sqrt{4 \\cdot 3} = 2 \\cdot 2\\sqrt{3} = 4\\sqrt{3}$. Now $3$ has no perfect-square factor except $1$.",
      "fixedLatex": "\\sqrt{48} = \\sqrt{16 \\cdot 3} = 4\\sqrt{3}"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U7.S5": {
    "id": "U7.S5",
    "unit": "U7",
    "title": "Scientific Notation & Renormalizing",
    "estimatedMinutes": 13,
    "prereqs": [
      "U2.S5",
      "U7.S1",
      "U7.S2"
    ],
    "whyItMatters": "Some numbers in science have too many zeros to count easily. Earth's mass is about $6 \\times 10^{24}\\text{ kg}$, and a cell can be about $2.5 \\times 10^{-5}\\text{ m}$ wide. Scientific notation writes such numbers in a short form.\n\nTo multiply and divide them, you use the exponent rules from this unit. Then you check that the front number is in the right range.",
    "intuition": "Multiply $(4 \\times 10^5)(5 \\times 10^3)$. Multiply the front numbers, and multiply the powers of 10 by adding their exponents:$$(4 \\cdot 5) \\times (10^5 \\cdot 10^3) = 20 \\times 10^8$$\n\nThe value is correct, but the form is not finished. In **normalized scientific notation**, a number is written as $a \\times 10^k$, with exactly one digit before the decimal point, and that digit is not 0. The front number $a$ is called the **mantissa**. Its size, ignoring any negative sign, must be at least 1 and less than 10:$$1 \\le |a| < 10$$\n\nHere 20 is too big. Write it as $2 \\times 10^1$ and combine the powers:$$20 \\times 10^8 = 2 \\times 10^1 \\times 10^8 = 2 \\times 10^9$$\n\nLook at what happened. The front number became 10 times smaller, from 20 to 2. The power of 10 became 10 times bigger, from $10^8$ to $10^9$. The two changes balance, like a seesaw, so the value is the same. Fixing the front number in this way is called **renormalizing**.\n\nIt also works the other way. In $0.25 \\times 10^{-3}$, the front number is too small. Write 0.25 as $2.5 \\times 10^{-1}$:$$\\begin{gathered}0.25 \\times 10^{-3} = 2.5 \\times 10^{-1} \\times 10^{-3} \\\\ = 2.5 \\times 10^{-4}\\end{gathered}$$\n\nThe front number became 10 times bigger, so the power of 10 became 10 times smaller. The exponent went down by 1, from $-3$ to $-4$.",
    "keyRule": {
      "label": "Scientific Notation Seesaw (Renormalization Balance)",
      "latex": "1 \\le |a| < 10 \\qquad | \\qquad (\\text{Front } \\div 10) \\implies (\\text{Exp } + 1) \\quad | \\quad (\\text{Front } \\times 10) \\implies (\\text{Exp } - 1)",
      "summary": "Multiply or divide the front numbers (mantissas). Add or subtract the exponents of 10. If the front number is not in $[1, 10)$, which means at least 1 and less than 10, renormalize. Divide the front by 10 and add 1 to the exponent, or multiply the front by 10 and subtract 1. For a negative front number, ignore its sign when you check the range."
    },
    "steps": [
      {
        "title": "Work with the mantissas and the powers of 10 separately",
        "body": "To multiply, multiply the mantissas and add the exponents. To divide, divide the mantissas and subtract the exponents. Subtracting a negative exponent means adding: $10^4 \\div 10^{-2} = 10^{4-(-2)} = 10^6$."
      },
      {
        "title": "Check the front number",
        "body": "If its size is at least 1 and less than 10, as in $3.5 \\times 10^7$, you are finished."
      },
      {
        "title": "If the front number is 10 or more, make it smaller",
        "body": "Move its decimal point 1 place left, which divides it by 10. Add 1 to the exponent to balance: $24 \\times 10^5 = 2.4 \\times 10^6$. If it is still 10 or more, repeat."
      },
      {
        "title": "If the front number is less than 1, make it bigger",
        "body": "Move its decimal point 1 place right, which multiplies it by 10. Subtract 1 from the exponent to balance: $0.25 \\times 10^{-3} = 2.5 \\times 10^{-4}$. Be careful with the sign: $-3 - 1$ is $-4$, not $-2$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Renormalizing Too Big (20 × 10⁸) vs. Too Small (0.25 × 10⁻³)",
      "left": {
        "title": "Too Big: 20 × 10⁸",
        "latex": "20 \\ge 10 \\;(\\text{must shrink } \\div 10)",
        "summary": "The front number gets 10 times smaller, so the exponent goes up by 1."
      },
      "right": {
        "title": "Too Small: 0.25 × 10⁻³",
        "latex": "0.25 < 1 \\;(\\text{must grow } \\times 10)",
        "summary": "The front number gets 10 times bigger, so the exponent goes down by 1."
      },
      "steps": [
        {
          "leftLatex": "20 \\ge 10 \\;(\\text{must shrink } \\div 10)",
          "rightLatex": "0.25 < 1 \\;(\\text{must grow } \\times 10)",
          "note": "Normalized scientific notation requires 1 ≤ mantissa < 10."
        },
        {
          "leftLatex": "20 = 2.0 \\times 10^1",
          "rightLatex": "0.25 = 2.5 \\times 10^{-1}",
          "note": "Rewrite just the front number in scientific notation."
        },
        {
          "leftLatex": "(2.0 \\times 10^1) \\times 10^8 = 2 \\times 10^9",
          "rightLatex": "(2.5 \\times 10^{-1}) \\times 10^{-3} = 2.5 \\times 10^{-4}",
          "note": "Seesaw check: front smaller → exponent up by 1; front bigger → exponent down by 1."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Product with Renormalization)",
        "prompt": "Multiply and write in normalized scientific notation:",
        "promptLatex": "(4 \\times 10^5)(5 \\times 10^3)",
        "steps": [
          {
            "latex": "(4 \\cdot 5) \\times (10^5 \\cdot 10^3) = 20 \\times 10^8",
            "annotation": "Multiply front numbers (20) and add exponents of 10 (5 + 3 = 8)."
          },
          {
            "latex": "2 \\times 10^9",
            "annotation": "Renormalize: 20 shrunk 10× to 2, so 10⁸ grows 10× to 10⁹."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Quotient Renormalization with Negative Exponent",
        "prompt": "Divide and write in normalized scientific notation:",
        "promptLatex": "\\frac{1.5 \\times 10^{-2}}{6 \\times 10^{1}}",
        "steps": [
          {
            "latex": "0.25 \\times 10^{-2 - 1} = 0.25 \\times 10^{-3}",
            "annotation": "Divide 1.5 ÷ 6 = 0.25 and subtract exponents −2 − 1 = −3."
          },
          {
            "latex": "2.5 \\times 10^{-4}",
            "annotation": "Front ×10 (0.25 → 2.5) balances with Exp −1 (−3 → −4)."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Moving the exponent the wrong way",
        "text": "Changing 24 to 2.4 divides the front by 10. Subtracting 1 from the exponent divides by 10 again, so the result is 100 times too small. Check with ordinary numbers: $24 \\times 10^2 = 2400$, and $2.4 \\times 10^3 = 2400$. The exponent went up by 1.",
        "wrongLatex": "24 \\times 10^5 = 2.4 \\times 10^4",
        "rightLatex": "24 \\times 10^5 = 2.4 \\times 10^6"
      },
      {
        "title": "Losing the double negative when you divide",
        "text": "Subtracting a negative exponent means adding: $5 - (-2) = 5 + 2 = 7$. It makes sense too. $10^{-2}$ is 0.01, and dividing by 0.01 makes a number 100 times larger, so $10^5$ becomes $10^7$.",
        "wrongLatex": "\\frac{6 \\times 10^5}{3 \\times 10^{-2}} = 2 \\times 10^{5 - 2} = 2 \\times 10^3",
        "rightLatex": "\\frac{6 \\times 10^5}{3 \\times 10^{-2}} = 2 \\times 10^{5 - (-2)} = 2 \\times 10^7"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "(6 \\times 10^2)(4 \\times 10^3)",
      "lines": [
        {
          "latex": "(6 \\cdot 4) \\times (10^2 \\cdot 10^3)"
        },
        {
          "latex": "24 \\times 10^5"
        },
        {
          "latex": "2.4 \\times 10^4"
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "Shifted the exponent down ($5 \\to 4$) instead of up ($5 \\to 6$) when shrinking $24 \\to 2.4$",
          "correct": true
        },
        {
          "label": "Added exponents $2 + 3 = 5$ instead of multiplying $2 \\cdot 3 = 6$",
          "correct": false
        },
        {
          "label": "Multiplied $6 \\cdot 4 = 24$ incorrectly",
          "correct": false
        }
      ],
      "counterexample": "Standard form check: $24 \\times 10^5 = 2{,}400{,}000$, while $2.4 \\times 10^4 = 24{,}000$ ($100\\times$ too small). Correct: $2.4 \\times 10^6 = 2{,}400{,}000$.",
      "fixedLatex": "24 \\times 10^5 = (2.4 \\times 10^1) \\times 10^5 = 2.4 \\times 10^6"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  }
};
