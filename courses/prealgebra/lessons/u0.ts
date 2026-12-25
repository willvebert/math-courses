/** Prealgebra U0 canonical v2 lessons (U0.S1, U0.S2, U0.S3, U0.S4). */
import type { Lesson } from "@vdm/contracts";

export const U0_LESSONS: Record<string, Lesson> = {
  "U0.S1": {
    "id": "U0.S1",
    "unit": "U0",
    "title": "Multiplication & Division Fact Fluency",
    "estimatedMinutes": 10,
    "prereqs": [],
    "whyItMatters": "Fast, calm recall of single-digit multiplication and division facts frees up your working memory for actual algebra. When you do not have to pause and count on your fingers for $7 \\times 8$ or $54 \\div 6$, reducing fractions in Unit 2, factoring expressions in Unit 3, and solving equations in Unit 4 feel twice as fast and far less stressful.",
    "intuition": "You do not need to memorize 144 separate facts—most of the table is either easy ($1, 2, 5, 10$) or a mirror twin ($7 \\times 8$ is the exact same product as $8 \\times 7$). Almost every hesitation lives in a tiny cluster of factors: $6, 7, 8, 9$, and $12$. Whenever one of those facts stalls you, split one factor into two friendlier pieces you already know. For example, $7 \\times 8$ becomes $(7 \\times 4) \\times 2 = 28 \\times 2 = 56$, and $9 \\times 7$ is just $(10 \\times 7) - 7 = 70 - 7 = 63$. Division uses the exact same fact in reverse: $56 \\div 7$ simply asks, \"7 times what equals 56?\"",
    "keyRule": {
      "label": "Split-and-Combine Fact Strategy",
      "latex": "a \\times (b + c) = (a \\times b) + (a \\times c) \\qquad \\text{and} \\qquad a \\times b = b \\times a",
      "summary": "Break a tricky factor into friendly pieces (like doubling from ×4 to ×8, or subtracting one group from ×10) and remember every fact fixes its mirror twin."
    },
    "steps": [
      {
        "title": "Spot your slow cluster first",
        "body": "Focus your energy only on facts that take longer than 2 seconds—usually products involving $6, 7, 8, 9$, or $12$."
      },
      {
        "title": "Use doubling for 4, 6, 8, and 12",
        "body": "To multiply by $8$, multiply by $4$ and double it ($7 \\times 8 = 28 \\times 2 = 56$). To multiply by $12$, split into $10 + 2$ ($12 \\times 7 = 70 + 14 = 84$)."
      },
      {
        "title": "Use 10-minus-1 for 9s",
        "body": "Multiply by $10$ and subtract one group: $9 \\times 8 = 80 - 8 = 72$. Check that the digits of any $9$-fact through $9 \\times 10$ sum to $9$ ($7 + 2 = 9$)."
      },
      {
        "title": "Flip division into missing-factor multiplication",
        "body": "Read $72 \\div 8$ as $8 \\times \\text{?} = 72$. Once multiplication facts are automatic, division facts come along for free."
      }
    ],
    "microLabId": "U0.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Splitting ×8)",
        "prompt": "Compute mentally without finger-counting:",
        "promptLatex": "7 \\times 8",
        "steps": [
          {
            "latex": "7 \\times (4 \\times 2) = (7 \\times 4) \\times 2",
            "annotation": "Split 8 into 4 × 2 so you can use a faster fact first."
          },
          {
            "latex": "28 \\times 2 = 56",
            "annotation": "Double 28 (20 + 20 = 40, 8 + 8 = 16, 40 + 16 = 56)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Fast 12s & Reverse Division",
        "prompt": "Find the quotient mentally:",
        "promptLatex": "84 \\div 12",
        "steps": [
          {
            "latex": "12 \\times 7 = (10 \\times 7) + (2 \\times 7) = 70 + 14 = 84",
            "annotation": "Turn division into a missing-factor check with 12 = 10 + 2."
          },
          {
            "latex": "84 \\div 12 = 7",
            "annotation": "Because 12 × 7 = 84, the exact quotient is 7."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Adding instead of multiplying the leftover piece",
        "text": "Both parts of $12 = 10 + 2$ must be multiplied by $7$, not just the $10$. Check $12 \\times 2 = 24$, whereas $(10 \\times 2) + 2 = 22$ (mismatch).",
        "wrongLatex": "12 \\times 7 = (10 \\times 7) + 2 = 72",
        "rightLatex": "12 \\times 7 = (10 \\times 7) + (2 \\times 7) = 70 + 14 = 84"
      },
      {
        "title": "Confusing nearby facts like 7 × 8 and 6 × 9",
        "text": "$54$ has digits $5 + 4 = 9$, so it belongs to the $9$s family ($6 \\times 9$), while $56$ is \"5-6 = 7-8\" ($56 = 7 \\times 8$). Check $6 \\times 9 = 60 - 6 = 54$, while $7 \\times 8 = 28 \\times 2 = 56$.",
        "wrongLatex": "7 \\times 8 = 54 \\quad \\text{or} \\quad 6 \\times 9 = 56",
        "rightLatex": "7 \\times 8 = 56 \\quad \\text{and} \\quad 6 \\times 9 = 54"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Multiply: } 14 \\times 6",
      "lines": [
        {
          "latex": "14 = 10 + 4"
        },
        {
          "latex": "14 \\times 6 = (10 \\times 6) + 4"
        },
        {
          "latex": "= 60 + 4 = 64"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Only the $10$ was multiplied by $6$. The $4$ must be multiplied by $6$ too.",
          "correct": true
        },
        {
          "label": "$14$ must be split into $7 + 7$. Splitting it into $10 + 4$ is not allowed.",
          "correct": false
        },
        {
          "label": "$10 \\times 6$ was worked out incorrectly. It is not $60$.",
          "correct": false
        }
      ],
      "counterexample": "Ten $6$s make $60$. Four more $6$s make $24$, not $4$. The total is $84$, not $64$.",
      "fixedLatex": "14 \\times 6 = (10 \\times 6) + (4 \\times 6) = 60 + 24 = 84"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U0.S2": {
    "id": "U0.S2",
    "unit": "U0",
    "title": "Divisibility Rules & Factor Pairs",
    "estimatedMinutes": 11,
    "prereqs": [
      "U0.S1"
    ],
    "whyItMatters": "Before you can reduce a fraction like $\\frac{51}{87}$ or split a number into prime factors, you need to spot what divides into it in two seconds flat. Knowing the divisibility tests for $2, 3, 5, 9$, and $10$—and recognizing \"sneaky composites\" like $51, 57, 87$, and $91$—saves you from guessing blindly or leaving fractions unreduced.",
    "intuition": "You do not need long division to test small divisors. Because our number system is built on tens, the last digit alone tells you about $2, 5$, and $10$: even numbers divide by $2$, numbers ending in $0$ or $5$ divide by $5$, and numbers ending in $0$ divide by $10$. For $3$ and $9$, every $10$ leaves a remainder of $1$ when divided by $3$ or $9$, so you simply add the digits. Take $87$: it looks odd and prime at first glance, yet its digit sum is $8 + 7 = 15$, which divides evenly by $3$—revealing $87 = 3 \\times 29$.",
    "keyRule": {
      "label": "The Five Instant Divisibility Tests",
      "latex": "2: \\text{even} \\quad|\\quad 3 \\text{ or } 9: \\text{digit sum} \\quad|\\quad 5: \\text{ends in } 0,5 \\quad|\\quad 10: \\text{ends in } 0",
      "summary": "Check the last digit for 2, 5, and 10; sum the digits to test 3 and 9. Always test 7 on stubborn two-digit numbers like 91."
    },
    "steps": [
      {
        "title": "Scan the last digit first (2, 5, 10)",
        "body": "Ends in $0, 2, 4, 6, 8 \\implies$ divisible by $2$. Ends in $0$ or $5 \\implies$ divisible by $5$. Ends in $0 \\implies$ divisible by $10$."
      },
      {
        "title": "Add the digits for 3 and 9",
        "body": "Sum all digits of the number. If the sum divides by $3$, so does the number ($57 \\to 5 + 7 = 12$, divisible by $3$). If the sum divides by $9$, so does the number ($108 \\to 1 + 0 + 8 = 9$)."
      },
      {
        "title": "Check 7 for sneaky composites",
        "body": "If $2, 3, 5$ all fail on a number under $120$, test $7$ before calling it prime—$91$ is famous for looking prime even though $91 = 7 \\times 13$."
      },
      {
        "title": "List factor pairs in order until they meet",
        "body": "Start at $1 \\times n$, then test $2, 3, 4, \\dots$ until the pairs cross over. Once the next test number is already on the right side, you have found every factor pair."
      }
    ],
    "microLabId": "U0.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Testing All Five Rules)",
        "prompt": "Which of $2, 3, 5, 9, 10$ divide evenly into $90$?",
        "promptLatex": "\\text{Test } 90 \\text{ for } \\{2, 3, 5, 9, 10\\}",
        "steps": [
          {
            "latex": "\\text{Last digit is } 0 \\implies 2, 5, \\text{ and } 10 \\text{ all divide } 90",
            "annotation": "Any number ending in 0 is even and a multiple of both 5 and 10."
          },
          {
            "latex": "9 + 0 = 9 \\implies 3 \\text{ and } 9 \\text{ both divide } 90",
            "annotation": "Because 9 divides evenly by both 3 and 9, so does 90."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Catching a Sneaky Composite",
        "prompt": "Is $87$ prime or composite?",
        "promptLatex": "\\text{Classify } 87",
        "steps": [
          {
            "latex": "8 + 7 = 15 \\implies 3 \\text{ divides } 87",
            "annotation": "Digit-sum test catches 3 immediately."
          },
          {
            "latex": "87 = 3 \\times 29 \\text{ (Composite)}",
            "annotation": "87 has factors 1, 3, 29, and 87, so it is composite."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Calling odd 'sneaky composites' prime without testing 3 and 7",
        "text": "Being odd only rules out $2$—it never rules out $3$ or $7$. Digit sums: $5+1=6$, $5+7=12$, $8+7=15$ (all multiples of $3$), and $91 = 70 + 21 = 7(10+3)$.",
        "wrongLatex": "51, 57, 87, 91 \\text{ are prime}",
        "rightLatex": "51 = 3 \\cdot 17,\\quad 57 = 3 \\cdot 19,\\quad 87 = 3 \\cdot 29,\\quad 91 = 7 \\cdot 13"
      },
      {
        "title": "Assuming divisible by 3 means divisible by 9",
        "text": "Every multiple of $9$ divides by $3$, but the reverse is false—the digit sum must be a multiple of $9$ itself. Check $42 \\div 9 = 4$ remainder $6$, so $9$ does not divide $42$.",
        "wrongLatex": "42 \\div 3 = 14 \\implies 9 \\text{ divides } 42",
        "rightLatex": "4 + 2 = 6 \\implies 3 \\text{ divides } 42,\\text{ but } 9 \\text{ does NOT}"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Is } 119 \\text{ prime?}",
      "lines": [
        {
          "text": "$119$ is odd, so $2$ is not a factor."
        },
        {
          "text": "$1 + 1 + 9 = 11$, so $3$ is not a factor."
        },
        {
          "text": "$119$ does not end in $0$ or $5$, so $5$ is not a factor."
        },
        {
          "text": "No factor turned up, so $119$ is prime."
        }
      ],
      "errorLineIndex": 3,
      "reasons": [
        {
          "label": "The testing stopped too soon. $7$ still has to be checked.",
          "correct": true
        },
        {
          "label": "$1 + 1 + 9$ is $12$, so $3$ is a factor of $119$.",
          "correct": false
        },
        {
          "label": "An odd number can still have $2$ as a factor, so $2$ was ruled out too early.",
          "correct": false
        }
      ],
      "counterexample": "$7 \\times 17 = 70 + 49 = 119$. Because $7$ and $17$ are factors, $119$ is composite.",
      "fixedLatex": "119 = 7 \\cdot 17"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U0.S3": {
    "id": "U0.S3",
    "unit": "U0",
    "title": "Prime Factorization",
    "estimatedMinutes": 12,
    "prereqs": [
      "U0.S1",
      "U0.S2"
    ],
    "whyItMatters": "Every whole number larger than $1$ has a unique \"prime fingerprint\" made only of prime numbers multiplied together. Knowing how to break a number completely down into prime powers unlocks GCF and LCM in the next lesson, simplifies big fractions in Unit 2, and powers radical simplification like $\\sqrt{72} = 6\\sqrt{2}$ in Unit 7.",
    "intuition": "Think of prime numbers ($2, 3, 5, 7, 11, \\dots$) as the unbreakable atoms of multiplication. Take $72$: you might start by splitting it as $8 \\times 9$, while someone else starts with $2 \\times 36$. Even though your factor trees look different in the middle, once every single branch reaches a prime number, both trees land on the exact same collection of atoms: three $2$s and two $3$s, written neatly with exponents as $2^3 \\cdot 3^2$. That guarantee—that the final prime product is always identical—means any valid starting split works as long as you never stop on a composite leaf.",
    "keyRule": {
      "label": "Complete Prime Factorization",
      "latex": "72 = 8 \\cdot 9 = (2 \\cdot 2 \\cdot 2) \\cdot (3 \\cdot 3) = 2^3 \\cdot 3^2",
      "summary": "Keep splitting every branch until ALL leaves are prime numbers, then group matching primes using exponents."
    },
    "steps": [
      {
        "title": "Split the number into any valid factor pair",
        "body": "Use any pair you spot quickly (like $72 = 8 \\times 9$ or pulling out $2, 3, 5$ with divisibility rules). Any valid pair leads to the same final answer."
      },
      {
        "title": "Circle prime leaves and keep splitting composites",
        "body": "Check every branch end: $2, 3, 5, 7, 11$ are prime (stop there). Composite numbers like $4, 6, 8, 9, 12, 15$ MUST be split again."
      },
      {
        "title": "Group repeated primes with exponents",
        "body": "Count how many copies of each prime appear at the ends of your tree and write them in order from smallest base to largest: $2 \\cdot 2 \\cdot 2 \\cdot 3 \\cdot 3 = 2^3 \\cdot 3^2$."
      },
      {
        "title": "Multiply back to verify",
        "body": "Do a 3-second check: $2^3 \\cdot 3^2 = 8 \\cdot 9 = 72$. If the product matches the starting number and every base is prime, you are 100% right."
      }
    ],
    "microLabId": "U0.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through",
        "prompt": "Write the prime factorization of $108$ using exponents:",
        "promptLatex": "108",
        "steps": [
          {
            "latex": "108 = 12 \\cdot 9",
            "annotation": "Spot any clean factor pair first (12 × 9 = 108, or 2 × 54)."
          },
          {
            "latex": "= (4 \\cdot 3) \\cdot (3 \\cdot 3)",
            "annotation": "Neither 12 nor 9 is prime, so split both branches."
          },
          {
            "latex": "= (2 \\cdot 2 \\cdot 3) \\cdot (3 \\cdot 3) = 2^2 \\cdot 3^3",
            "annotation": "Split 4 into 2 · 2 so every leaf is prime, then pack two 2s and three 3s into exponents."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Stop on Composite Leaves",
        "prompt": "Write the prime factorization of $72$:",
        "promptLatex": "72",
        "steps": [
          {
            "latex": "72 = (2 \\cdot 2 \\cdot 2) \\cdot (3 \\cdot 3)",
            "annotation": "All five leaves are now prime numbers."
          },
          {
            "latex": "2^3 \\cdot 3^2",
            "annotation": "Pack matching primes into exponents. Check: 8 × 9 = 72."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Stopping a factor tree with a composite leaf left unsplit",
        "text": "$6$ is composite ($6 = 2 \\cdot 3$), so the factorization is incomplete. Splitting $6 = 2 \\cdot 3$ adds one more $2$ and one more $3$: $2^2 \\cdot 2 = 2^3$ and $3 \\cdot 3 = 3^2$.",
        "wrongLatex": "72 = 2^2 \\cdot 3 \\cdot 6",
        "rightLatex": "72 = 2^3 \\cdot 3^2"
      },
      {
        "title": "Treating exponents like multiplication instead of repeated factors",
        "text": "The exponent $3$ counts how many copies of $2$ are multiplied together, not $2 \\times 3$. Check $2^3 \\cdot 3^2$: $6 \\cdot 6 = 36 \\neq 72$, whereas $8 \\cdot 9 = 72$.",
        "wrongLatex": "2^3 = 2 \\times 3 = 6",
        "rightLatex": "2^3 = 2 \\cdot 2 \\cdot 2 = 8"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Find the prime factorization of } 60",
      "lines": [
        {
          "latex": "60 = 6 \\cdot 10"
        },
        {
          "latex": "= 6 \\cdot 2 \\cdot 5"
        },
        {
          "latex": "\\text{Final answer: } 2 \\cdot 5 \\cdot 6"
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "6 is not prime, so it still has to be split.",
          "correct": true
        },
        {
          "label": "10 should be split into 5 · 5, not 2 · 5.",
          "correct": false
        },
        {
          "label": "60 must be split into 2 · 30 first, not 6 · 10.",
          "correct": false
        }
      ],
      "counterexample": "6 is not prime (6 = 2 · 3), so 60 = 2 · 2 · 3 · 5 = 2² · 3 · 5.",
      "fixedLatex": "60 = (2 \\cdot 3) \\cdot (2 \\cdot 5) = 2^2 \\cdot 3 \\cdot 5"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U0.S4": {
    "id": "U0.S4",
    "unit": "U0",
    "title": "GCF & LCM of Two Numbers",
    "estimatedMinutes": 12,
    "prereqs": [
      "U0.S2",
      "U0.S3"
    ],
    "whyItMatters": "Greatest Common Factor (GCF) and Least Common Multiple (LCM) are the two engines behind almost all fraction and factoring work in Prealgebra. You will use GCF to reduce fractions in one step (Unit 2) and factor expressions like $12x + 18$ (Unit 3), and you will use LCM to find the Least Common Denominator when adding fractions or clearing fractions from equations (Unit 4).",
    "intuition": "Students mix up GCF and LCM because the words \"Greatest\" and \"Least\" sound backward compared to the size of the answers. Ignore the words for a second and ask the real question. **GCF** asks: *\"What is the biggest number that divides into BOTH?\"*—so a factor is always **smaller than or equal to** the smaller number. **LCM** asks: *\"What is the smallest number that BOTH divide into?\"*—so a multiple is always **larger than or equal to** the larger number. Test $12$ and $18$: their GCF is $6$ (smaller than $12$, and divides both $12$ and $18$), while their LCM is $36$ (larger than $18$, and both $12$ and $18$ divide evenly into $36$).",
    "keyRule": {
      "label": "GCF vs. LCM Size & Prime-Power Rule",
      "latex": "\\text{GCF}(a,b) \\le \\min(a,b) \\qquad \\text{and} \\qquad \\text{LCM}(a,b) \\ge \\max(a,b)",
      "summary": "GCF takes ONLY shared primes at their LOWER exponent (divides both). LCM takes ALL primes at their HIGHER exponent (both divide into it)."
    },
    "steps": [
      {
        "title": "Decide size first: Factor (smaller) or Multiple (larger)?",
        "body": "Before computing anything, check your target: GCF can never exceed the smaller number, and LCM can never be smaller than the larger number."
      },
      {
        "title": "Write both prime factorizations neatly",
        "body": "For $12$ and $18$: $12 = 2^2 \\cdot 3^1$ and $18 = 2^1 \\cdot 3^2$. Line up matching prime bases."
      },
      {
        "title": "For GCF, take shared primes with the SMALLER exponent",
        "body": "Both share $2$ (smaller power $2^1$) and $3$ (smaller power $3^1$), so $\\text{GCF}(12, 18) = 2^1 \\cdot 3^1 = 6$."
      },
      {
        "title": "For LCM, take every prime with the LARGER exponent",
        "body": "Use the highest power of every prime present: $2^2$ and $3^2$, giving $\\text{LCM}(12, 18) = 2^2 \\cdot 3^2 = 4 \\cdot 9 = 36$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "GCF ('Divides Both') vs. LCM ('Both Divide Into')",
      "left": {
        "title": "GCF(12, 18) — Smaller",
        "latex": "12 = 2^2 \\cdot 3^1,\\; 18 = 2^1 \\cdot 3^2",
        "summary": "Keep only the shared primes at their lower powers. The GCF is $2 \\cdot 3 = 6$, and 6 divides both 12 and 18."
      },
      "right": {
        "title": "LCM(12, 18) — Larger",
        "latex": "12 = 2^2 \\cdot 3^1,\\; 18 = 2^1 \\cdot 3^2",
        "summary": "Keep every prime at its higher power. The LCM is $4 \\cdot 9 = 36$, and both 12 and 18 divide 36."
      },
      "steps": [
        {
          "leftLatex": "12 = 2^2 \\cdot 3^1,\\; 18 = 2^1 \\cdot 3^2",
          "rightLatex": "12 = 2^2 \\cdot 3^1,\\; 18 = 2^1 \\cdot 3^2",
          "note": "Start from the exact same prime factorizations."
        },
        {
          "leftLatex": "\\text{Shared primes, lower power: } 2^1 \\cdot 3^1",
          "rightLatex": "\\text{All primes, higher power: } 2^2 \\cdot 3^2",
          "note": "GCF keeps what fits inside BOTH; LCM builds what holds BOTH."
        },
        {
          "leftLatex": "\\text{GCF} = 6 \\;(\\text{divides } 12 \\text{ and } 18)",
          "rightLatex": "\\text{LCM} = 36 \\;(\\text{both } 12 \\text{ and } 18 \\text{ divide } 36)",
          "note": "Notice GCF (6) ≤ 12 and LCM (36) ≥ 18."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through",
        "prompt": "Find both $\\text{GCF}(24, 36)$ and $\\text{LCM}(24, 36)$:",
        "promptLatex": "24 \\quad \\text{and} \\quad 36",
        "steps": [
          {
            "latex": "24 = 2^3 \\cdot 3^1, \\qquad 36 = 2^2 \\cdot 3^2",
            "annotation": "Break both numbers completely down into prime powers."
          },
          {
            "latex": "\\text{GCF}(24, 36) = 2^2 \\cdot 3^1 = 12",
            "annotation": "Pick the smaller exponent of each shared prime (2² and 3¹). Check: 12 divides both 24 and 36."
          },
          {
            "latex": "\\text{LCM}(24, 36) = 2^3 \\cdot 3^2 = 8 \\cdot 9 = 72",
            "annotation": "Pick the larger exponent of every prime (2³ and 3²). Check: 72 ÷ 24 = 3 and 72 ÷ 36 = 2."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Swap GCF and LCM",
        "prompt": "Find $\\text{LCM}(8, 12)$:",
        "promptLatex": "\\text{LCM}(8, 12)",
        "steps": [
          {
            "latex": "8 = 2^3, \\qquad 12 = 2^2 \\cdot 3^1",
            "annotation": "Prime factorizations show bases 2 (max power 3) and 3 (max power 1)."
          },
          {
            "latex": "\\text{LCM}(8, 12) = 2^3 \\cdot 3^1 = 24",
            "annotation": "Check: 24 ÷ 8 = 3 and 24 ÷ 12 = 2."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Swapping GCF and LCM because of the words 'Greatest' and 'Least'",
        "text": "Factors divide INTO a number (so GCF is small); multiples are built BY multiplying a number (so LCM is large). Can $36$ divide evenly into $12$? No. Can $18$ divide evenly into $6$? No. That immediately catches a swap.",
        "wrongLatex": "\\text{GCF}(12, 18) = 36 \\quad \\text{or} \\quad \\text{LCM}(12, 18) = 6",
        "rightLatex": "\\text{GCF}(12, 18) = 6 \\quad \\text{and} \\quad \\text{LCM}(12, 18) = 36"
      },
      {
        "title": "Always multiplying the two numbers together for LCM",
        "text": "$216$ is a common multiple, but NOT the *least* common multiple—you counted their shared GCF ($6$) twice. Notice $216 \\div 6 = 36$, which both $12$ and $18$ already divide into cleanly.",
        "wrongLatex": "\\text{LCM}(12, 18) = 12 \\times 18 = 216",
        "rightLatex": "\\text{LCM}(12, 18) = 36"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Find } \\text{GCF}(18, 24)",
      "lines": [
        {
          "latex": "18 = 2^1 \\cdot 3^2, \\quad 24 = 2^3 \\cdot 3^1"
        },
        {
          "text": "Take the highest power of each prime: $2^3 \\cdot 3^2$"
        },
        {
          "latex": "\\text{GCF}(18, 24) = 8 \\cdot 9 = 72"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "This is the LCM rule. The GCF uses the lowest powers.",
          "correct": true
        },
        {
          "label": "24 was factored incorrectly. It should be 2² · 3, not 2³ · 3.",
          "correct": false
        },
        {
          "label": "The powers should be added, which gives 2⁴ · 3³.",
          "correct": false
        }
      ],
      "counterexample": "72 is the LCM, not the GCF—a factor of 18 can never be bigger than 18.",
      "fixedLatex": "\\text{GCF}(18, 24) = 2^1 \\cdot 3^1 = 6"
    },
    "widgets": [],
    "visual": null,
    "hasWordScaffold": false,
    "refresherId": null
  }
};
