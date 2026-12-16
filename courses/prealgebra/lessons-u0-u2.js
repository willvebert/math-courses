/**
 * lessons-u0-u2.js — Units 0, 1, and 2 Self-Study Lessons (14 sub-skills)
 * Batch A: Full textbook-quality lessons for Units 0 & 1 (9 skills: U0.S1–U0.S4, U1.S1–U1.S5).
 * Unit 2 legacy stub metadata is preserved temporarily in LessonsData.units[2].skills until Batch B.
 */
(function (global) {
  "use strict";

  const LessonsData = (global.LessonsData = global.LessonsData || {});

  // =========================================================================
  // UNIT 0: CORE SKILLS CHECK (U0.S1–U0.S4)
  // =========================================================================

  LessonsData["U0.S1"] = {
    id: "U0.S1",
    unit: 0,
    title: "Multiplication & Division Fact Fluency",
    estimatedMinutes: 10,
    prereqs: [],

    whyItMatters:
      "Fast, calm recall of single-digit multiplication and division facts frees up your working memory for actual algebra. When you do not have to pause and count on your fingers for $7 \\times 8$ or $54 \\div 6$, reducing fractions in Unit 2, factoring expressions in Unit 3, and solving equations in Unit 4 feel twice as fast and far less stressful.",

    intuition:
      "You do not need to memorize 144 separate facts—most of the table is either easy ($1, 2, 5, 10$) or a mirror twin ($7 \\times 8$ is the exact same product as $8 \\times 7$). Almost every hesitation lives in a tiny cluster of factors: $6, 7, 8, 9$, and $12$. Whenever one of those facts stalls you, split one factor into two friendlier pieces you already know. For example, $7 \\times 8$ becomes $(7 \\times 4) \\times 2 = 28 \\times 2 = 56$, and $9 \\times 7$ is just $(10 \\times 7) - 7 = 70 - 7 = 63$. Division uses the exact same fact in reverse: $56 \\div 7$ simply asks, \"7 times what equals 56?\"",

    keyRule: {
      label: "Split-and-Combine Fact Strategy",
      latex: "a \\times (b + c) = (a \\times b) + (a \\times c) \\qquad \\text{and} \\qquad a \\times b = b \\times a",
      summary: "Break a tricky factor into friendly pieces (like doubling from ×4 to ×8, or subtracting one group from ×10) and remember every fact fixes its mirror twin."
    },

    steps: [
      {
        title: "Spot your slow cluster first",
        body: "Focus your energy only on facts that take longer than 2 seconds—usually products involving $6, 7, 8, 9$, or $12$."
      },
      {
        title: "Use doubling for 4, 6, 8, and 12",
        body: "To multiply by $8$, multiply by $4$ and double it ($7 \\times 8 = 28 \\times 2 = 56$). To multiply by $12$, split into $10 + 2$ ($12 \\times 7 = 70 + 14 = 84$)."
      },
      {
        title: "Use 10-minus-1 for 9s",
        body: "Multiply by $10$ and subtract one group: $9 \\times 8 = 80 - 8 = 72$. Check that the digits of any $9$-fact through $9 \\times 10$ sum to $9$ ($7 + 2 = 9$)."
      },
      {
        title: "Flip division into missing-factor multiplication",
        body: "Read $72 \\div 8$ as $8 \\times \\text{?} = 72$. Once multiplication facts are automatic, division facts come along for free."
      }
    ],

    microLabId: "U0.M1",
    contrastCard: null,

    examples: [
      {
        id: "u0s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Splitting ×8)",
        promptText: "Compute mentally without finger-counting:",
        promptLatex: "7 \\times 8",
        steps: [
          { latex: "7 \\times (4 \\times 2) = (7 \\times 4) \\times 2", note: "Split 8 into 4 × 2 so you can use a faster fact first." },
          { latex: "28 \\times 2 = 56", note: "Double 28 (20 + 20 = 40, 8 + 8 = 16, 40 + 16 = 56)." }
        ]
      },
      {
        id: "u0s1-ex2",
        mode: "predict",
        label: "Example 2 — Fast 12s & Reverse Division",
        promptText: "Find the quotient mentally:",
        promptLatex: "84 \\div 12",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what is the cleanest way to test 12 × 7 mentally?",
              options: [
                {
                  label: "Split 12 into 10 + 2: (10 × 7) + (2 × 7) = 70 + 14 = 84",
                  correct: true,
                  feedback: "Right! Splitting 12 into 10 + 2 gives 70 + 14 = 84 instantly, proving 84 ÷ 12 = 7."
                },
                {
                  label: "Multiply 10 × 7 = 70 and add 2 to get 72",
                  correct: false,
                  feedback: "Watch out: you need 2 groups of 7 (which is 14), not just +2."
                }
              ]
            },
            latex: "12 \\times 7 = (10 \\times 7) + (2 \\times 7) = 70 + 14 = 84",
            annotation: "Turn division into a missing-factor check with 12 = 10 + 2."
          },
          {
            latex: "84 \\div 12 = 7",
            annotation: "Because 12 × 7 = 84, the exact quotient is 7."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Adding instead of multiplying the leftover piece",
        wrongLatex: "12 \\times 7 = (10 \\times 7) + 2 = 72",
        rightLatex: "12 \\times 7 = (10 \\times 7) + (2 \\times 7) = 70 + 14 = 84",
        whyWrong: "Both parts of $12 = 10 + 2$ must be multiplied by $7$, not just the $10$.",
        numericProof: "Check $12 \\times 2 = 24$, whereas $(10 \\times 2) + 2 = 22$ (mismatch!)."
      },
      {
        title: "Confusing nearby facts like 7 × 8 and 6 × 9",
        wrongLatex: "7 \\times 8 = 54 \\quad \\text{or} \\quad 6 \\times 9 = 56",
        rightLatex: "7 \\times 8 = 56 \\quad \\text{and} \\quad 6 \\times 9 = 54",
        whyWrong: "$54$ has digits $5 + 4 = 9$, so it belongs to the $9$s family ($6 \\times 9$), while $56$ is \"5-6 = 7-8\" ($56 = 7 \\times 8$).",
        numericProof: "Check $6 \\times 9 = 60 - 6 = 54$, while $7 \\times 8 = 28 \\times 2 = 56$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Fast Mental Fact Splits",
      bullets: [
        "Every fact solves its twin: $7 \\times 8 = 8 \\times 7 = 56$.",
        "For $\\times 8$, multiply by $4$ and double. For $\\times 12$, do $(\\times 10) + (\\times 2)$.",
        "For $\\times 9$, do $(\\times 10)$ minus one group ($9 \\times 7 = 70 - 7 = 63$).",
        "Flip division into missing-factor multiplication: $56 \\div 7 = \\text{?}$ means $7 \\times \\text{?} = 56$."
      ],
      exampleLatex: "12 \\times 8 = (10 \\times 8) + (2 \\times 8) = 80 + 16 = 96"
    }
  };

  LessonsData["U0.S2"] = {
    id: "U0.S2",
    unit: 0,
    title: "Divisibility Rules & Factor Pairs",
    estimatedMinutes: 11,
    prereqs: ["U0.S1"],

    whyItMatters:
      "Before you can reduce a fraction like $\\frac{51}{87}$ or split a number into prime factors, you need to spot what divides into it in two seconds flat. Knowing the divisibility tests for $2, 3, 5, 9$, and $10$—and recognizing \"sneaky composites\" like $51, 57, 87$, and $91$—saves you from guessing blindly or leaving fractions unreduced.",

    intuition:
      "You do not need long division to test small divisors. Because our number system is built on tens, the last digit alone tells you about $2, 5$, and $10$: even numbers divide by $2$, numbers ending in $0$ or $5$ divide by $5$, and numbers ending in $0$ divide by $10$. For $3$ and $9$, every $10$ leaves a remainder of $1$ when divided by $3$ or $9$, so you simply add the digits! Take $87$: it looks odd and prime at first glance, yet its digit sum is $8 + 7 = 15$, which divides evenly by $3$—revealing $87 = 3 \\times 29$.",

    keyRule: {
      label: "The Five Instant Divisibility Tests",
      latex: "2: \\text{even} \\quad|\\quad 3 \\text{ or } 9: \\text{digit sum} \\quad|\\quad 5: \\text{ends in } 0,5 \\quad|\\quad 10: \\text{ends in } 0",
      summary: "Check the last digit for 2, 5, and 10; sum the digits to test 3 and 9. Always test 7 on stubborn two-digit numbers like 91."
    },

    steps: [
      {
        title: "Scan the last digit first (2, 5, 10)",
        body: "Ends in $0, 2, 4, 6, 8 \\implies$ divisible by $2$. Ends in $0$ or $5 \\implies$ divisible by $5$. Ends in $0 \\implies$ divisible by $10$."
      },
      {
        title: "Add the digits for 3 and 9",
        body: "Sum all digits of the number. If the sum divides by $3$, so does the number ($57 \\to 5 + 7 = 12$, divisible by $3$). If the sum divides by $9$, so does the number ($108 \\to 1 + 0 + 8 = 9$)."
      },
      {
        title: "Check 7 for sneaky composites",
        body: "If $2, 3, 5$ all fail on a number under $120$, test $7$ before calling it prime—$91$ is famous for looking prime even though $91 = 7 \\times 13$."
      },
      {
        title: "List factor pairs in order until they meet",
        body: "Start at $1 \\times n$, then test $2, 3, 4, \\dots$ until the pairs cross over. Once the next test number is already on the right side, you have found every factor pair."
      }
    ],

    microLabId: "U0.M2",
    microLabMission: 0,
    contrastCard: null,

    examples: [
      {
        id: "u0s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Testing All Five Rules)",
        promptText: "Which of $2, 3, 5, 9, 10$ divide evenly into $90$?",
        promptLatex: "\\text{Test } 90 \\text{ for } \\{2, 3, 5, 9, 10\\}",
        steps: [
          { latex: "\\text{Last digit is } 0 \\implies 2, 5, \\text{ and } 10 \\text{ all divide } 90", note: "Any number ending in 0 is even and a multiple of both 5 and 10." },
          { latex: "9 + 0 = 9 \\implies 3 \\text{ and } 9 \\text{ both divide } 90", note: "Because 9 divides evenly by both 3 and 9, so does 90." }
        ]
      },
      {
        id: "u0s2-ex2",
        mode: "predict",
        label: "Example 2 — Catching a Sneaky Composite",
        promptText: "Is $87$ prime or composite?",
        promptLatex: "\\text{Classify } 87",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how do you test whether 3 divides 87?",
              options: [
                {
                  label: "Check the last digit: 7 is odd, so 3 cannot divide 87",
                  correct: false,
                  feedback: "Odd numbers can still be multiples of 3 (like 9, 15, 21, and 87). Always sum the digits!"
                },
                {
                  label: "Sum the digits: 8 + 7 = 15, which is divisible by 3",
                  correct: true,
                  feedback: "Right! Because 3 divides 15, 3 divides 87 evenly: 87 = 3 × 29."
                }
              ]
            },
            latex: "8 + 7 = 15 \\implies 3 \\text{ divides } 87",
            annotation: "Digit-sum test catches 3 immediately."
          },
          {
            latex: "87 = 3 \\times 29 \\text{ (Composite)}",
            annotation: "87 has factors 1, 3, 29, and 87, so it is composite."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Calling odd 'sneaky composites' prime without testing 3 and 7",
        wrongLatex: "51, 57, 87, 91 \\text{ are prime}",
        rightLatex: "51 = 3 \\cdot 17,\\quad 57 = 3 \\cdot 19,\\quad 87 = 3 \\cdot 29,\\quad 91 = 7 \\cdot 13",
        whyWrong: "Being odd only rules out $2$—it never rules out $3$ or $7$.",
        numericProof: "Digit sums: $5+1=6$, $5+7=12$, $8+7=15$ (all multiples of $3$), and $91 = 70 + 21 = 7(10+3)$."
      },
      {
        title: "Assuming divisible by 3 means divisible by 9",
        wrongLatex: "42 \\div 3 = 14 \\implies 9 \\text{ divides } 42",
        rightLatex: "4 + 2 = 6 \\implies 3 \\text{ divides } 42,\\text{ but } 9 \\text{ does NOT}",
        whyWrong: "Every multiple of $9$ divides by $3$, but the reverse is false—the digit sum must be a multiple of $9$ itself.",
        numericProof: "Check $42 \\div 9 = 4$ remainder $6$, so $9$ does not divide $42$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Divisibility Rules",
      bullets: [
        "Last digit: $2$ (even), $5$ ($0$ or $5$), $10$ ($0$).",
        "Digit sum: divisible by $3 \\implies$ divides by $3$; divisible by $9 \\implies$ divides by $9$.",
        "Watch the four sneaky composites: $51 = 3 \\cdot 17$, $57 = 3 \\cdot 19$, $87 = 3 \\cdot 29$, $91 = 7 \\cdot 13$."
      ],
      exampleLatex: "87 \\to 8 + 7 = 15 \\implies 87 = 3 \\cdot 29"
    }
  };

  LessonsData["U0.S3"] = {
    id: "U0.S3",
    unit: 0,
    title: "Prime Factorization",
    estimatedMinutes: 12,
    prereqs: ["U0.S1", "U0.S2"],

    whyItMatters:
      "Every whole number larger than $1$ has a unique \"prime fingerprint\" made only of prime numbers multiplied together. Knowing how to break a number completely down into prime powers unlocks GCF and LCM in the next lesson, simplifies big fractions in Unit 2, and powers radical simplification like $\\sqrt{72} = 6\\sqrt{2}$ in Unit 7.",

    intuition:
      "Think of prime numbers ($2, 3, 5, 7, 11, \\dots$) as the unbreakable atoms of multiplication. Take $72$: you might start by splitting it as $8 \\times 9$, while someone else starts with $2 \\times 36$. Even though your factor trees look different in the middle, once every single branch reaches a prime number, both trees land on the exact same collection of atoms: three $2$s and two $3$s, written neatly with exponents as $2^3 \\cdot 3^2$. That guarantee—that the final prime product is always identical—means any valid starting split works as long as you never stop on a composite leaf.",

    keyRule: {
      label: "Complete Prime Factorization",
      latex: "72 = 8 \\cdot 9 = (2 \\cdot 2 \\cdot 2) \\cdot (3 \\cdot 3) = 2^3 \\cdot 3^2",
      summary: "Keep splitting every branch until ALL leaves are prime numbers, then group matching primes using exponents."
    },

    steps: [
      {
        title: "Split the number into any valid factor pair",
        body: "Use any pair you spot quickly (like $72 = 8 \\times 9$ or pulling out $2, 3, 5$ with divisibility rules). Any valid pair leads to the same final answer."
      },
      {
        title: "Circle prime leaves and keep splitting composites",
        body: "Check every branch end: $2, 3, 5, 7, 11$ are prime (stop there). Composite numbers like $4, 6, 8, 9, 12, 15$ MUST be split again."
      },
      {
        title: "Group repeated primes with exponents",
        body: "Count how many copies of each prime appear at the ends of your tree and write them in order from smallest base to largest: $2 \\cdot 2 \\cdot 2 \\cdot 3 \\cdot 3 = 2^3 \\cdot 3^2$."
      },
      {
        title: "Multiply back to verify",
        body: "Do a 3-second check: $2^3 \\cdot 3^2 = 8 \\cdot 9 = 72$. If the product matches the starting number and every base is prime, you are 100% right."
      }
    ],

    microLabId: "U0.M2",
    microLabMission: 1,
    contrastCard: null,

    examples: [
      {
        id: "u0s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through",
        promptText: "Write the prime factorization of $108$ using exponents:",
        promptLatex: "108",
        steps: [
          { latex: "108 = 12 \\cdot 9", note: "Spot any clean factor pair first (12 × 9 = 108, or 2 × 54)." },
          { latex: "= (4 \\cdot 3) \\cdot (3 \\cdot 3)", note: "Neither 12 nor 9 is prime, so split both branches." },
          { latex: "= (2 \\cdot 2 \\cdot 3) \\cdot (3 \\cdot 3) = 2^2 \\cdot 3^3", note: "Split 4 into 2 · 2 so every leaf is prime, then pack two 2s and three 3s into exponents." }
        ]
      },
      {
        id: "u0s3-ex2",
        mode: "predict",
        label: "Example 2 — Don't Stop on Composite Leaves",
        promptText: "Write the prime factorization of $72$:",
        promptLatex: "72",
        steps: [
          {
            decision: {
              question: "After writing 72 = 8 · 9, are we finished?",
              options: [
                {
                  label: "Yes — 8 and 9 cannot be divided by 10",
                  correct: false,
                  feedback: "Neither 8 nor 9 is prime! Keep splitting until every base is a prime number."
                },
                {
                  label: "No — split 8 into 2³ and 9 into 3²",
                  correct: true,
                  feedback: "Right! Every leaf must be prime: 8 = 2 · 2 · 2 and 9 = 3 · 3."
                }
              ]
            },
            latex: "72 = (2 \\cdot 2 \\cdot 2) \\cdot (3 \\cdot 3)",
            annotation: "All five leaves are now prime numbers."
          },
          {
            latex: "2^3 \\cdot 3^2",
            annotation: "Pack matching primes into exponents. Check: 8 × 9 = 72."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Stopping a factor tree with a composite leaf left unsplit",
        wrongLatex: "72 = 2^2 \\cdot 3 \\cdot 6",
        rightLatex: "72 = 2^3 \\cdot 3^2",
        whyWrong: "$6$ is composite ($6 = 2 \\cdot 3$), so the factorization is incomplete.",
        numericProof: "Splitting $6 = 2 \\cdot 3$ adds one more $2$ and one more $3$: $2^2 \\cdot 2 = 2^3$ and $3 \\cdot 3 = 3^2$."
      },
      {
        title: "Treating exponents like multiplication instead of repeated factors",
        wrongLatex: "2^3 = 2 \\times 3 = 6",
        rightLatex: "2^3 = 2 \\cdot 2 \\cdot 2 = 8",
        whyWrong: "The exponent $3$ counts how many copies of $2$ are multiplied together, not $2 \\times 3$.",
        numericProof: "Check $2^3 \\cdot 3^2$: $6 \\cdot 6 = 36 \\neq 72$, whereas $8 \\cdot 9 = 72$."
      }
    ],

    errorDebugger: {
      id: "u0s3-err1",
      promptLatex: "\\text{Find the prime factorization of } 60",
      lines: [
        { latex: "60 = 6 \\cdot 10", isError: false },
        { latex: "= 6 \\cdot 2 \\cdot 5", isError: false },
        { latex: "\\text{Final answer: } 2 \\cdot 5 \\cdot 6", isError: true }
      ],
      diagnoses: [
        { label: "Stopped while 6 was still composite instead of splitting 6 = 2 · 3", correct: true },
        { label: "Split 10 into 2 · 5 incorrectly", correct: false },
        { label: "Should have started with 60 = 2 · 30 instead of 6 · 10", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "2² · 3 · 5", brokenResult: "2 · 5 · 6 (6 is composite)", note: "6 is not prime (6 = 2 · 3), so 60 = 2 · 2 · 3 · 5 = 2² · 3 · 5." },
      fixedLatex: "60 = (2 \\cdot 3) \\cdot (2 \\cdot 5) = 2^2 \\cdot 3 \\cdot 5"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Prime Factorization",
      bullets: [
        "Split into any valid factor pair and keep branching until EVERY leaf is prime ($2, 3, 5, 7, 11, \\dots$).",
        "Never leave composite leaves like $4, 6, 8, 9, 12$, or $15$ unsplit.",
        "Group identical primes with exponents and multiply back to check your answer."
      ],
      exampleLatex: "72 = 8 \\cdot 9 = 2^3 \\cdot 3^2"
    }
  };

  LessonsData["U0.S4"] = {
    id: "U0.S4",
    unit: 0,
    title: "GCF & LCM of Two Numbers",
    estimatedMinutes: 12,
    prereqs: ["U0.S2", "U0.S3"],

    whyItMatters:
      "Greatest Common Factor (GCF) and Least Common Multiple (LCM) are the two engines behind almost all fraction and factoring work in Prealgebra. You will use GCF to reduce fractions in one step (Unit 2) and factor expressions like $12x + 18$ (Unit 3), and you will use LCM to find the Least Common Denominator when adding fractions or clearing fractions from equations (Unit 4).",

    intuition:
      "Students mix up GCF and LCM because the words \"Greatest\" and \"Least\" sound backward compared to the size of the answers! Ignore the words for a second and ask the real question. **GCF** asks: *\"What is the biggest number that divides into BOTH?\"*—so a factor is always **smaller than or equal to** the smaller number. **LCM** asks: *\"What is the smallest number that BOTH divide into?\"*—so a multiple is always **larger than or equal to** the larger number. Test $12$ and $18$: their GCF is $6$ (smaller than $12$, and divides both $12$ and $18$), while their LCM is $36$ (larger than $18$, and both $12$ and $18$ divide evenly into $36$).",

    keyRule: {
      label: "GCF vs. LCM Size & Prime-Power Rule",
      latex: "\\text{GCF}(a,b) \\le \\min(a,b) \\qquad \\text{and} \\qquad \\text{LCM}(a,b) \\ge \\max(a,b)",
      summary: "GCF takes ONLY shared primes at their LOWER exponent (divides both). LCM takes ALL primes at their HIGHER exponent (both divide into it)."
    },

    steps: [
      {
        title: "Decide size first: Factor (smaller) or Multiple (larger)?",
        body: "Before computing anything, check your target: GCF can never exceed the smaller number, and LCM can never be smaller than the larger number."
      },
      {
        title: "Write both prime factorizations neatly",
        body: "For $12$ and $18$: $12 = 2^2 \\cdot 3^1$ and $18 = 2^1 \\cdot 3^2$. Line up matching prime bases."
      },
      {
        title: "For GCF, take shared primes with the SMALLER exponent",
        body: "Both share $2$ (smaller power $2^1$) and $3$ (smaller power $3^1$), so $\\text{GCF}(12, 18) = 2^1 \\cdot 3^1 = 6$."
      },
      {
        title: "For LCM, take every prime with the LARGER exponent",
        body: "Use the highest power of every prime present: $2^2$ and $3^2$, giving $\\text{LCM}(12, 18) = 2^2 \\cdot 3^2 = 4 \\cdot 9 = 36$."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "GCF ('Divides Both') vs. LCM ('Both Divide Into')",
      leftTitle: "GCF(12, 18) — Smaller",
      rightTitle: "LCM(12, 18) — Larger",
      steps: [
        { leftLatex: "12 = 2^2 \\cdot 3^1,\\; 18 = 2^1 \\cdot 3^2", rightLatex: "12 = 2^2 \\cdot 3^1,\\; 18 = 2^1 \\cdot 3^2", note: "Start from the exact same prime factorizations." },
        { leftLatex: "\\text{Shared primes, lower power: } 2^1 \\cdot 3^1", rightLatex: "\\text{All primes, higher power: } 2^2 \\cdot 3^2", note: "GCF keeps what fits inside BOTH; LCM builds what holds BOTH." },
        { leftLatex: "\\text{GCF} = 6 \\;(\\text{divides } 12 \\text{ and } 18)", rightLatex: "\\text{LCM} = 36 \\;(\\text{both } 12 \\text{ and } 18 \\text{ divide } 36)", note: "Notice GCF (6) ≤ 12 and LCM (36) ≥ 18!" }
      ]
    },

    examples: [
      {
        id: "u0s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through",
        promptText: "Find both $\\text{GCF}(24, 36)$ and $\\text{LCM}(24, 36)$:",
        promptLatex: "24 \\quad \\text{and} \\quad 36",
        steps: [
          { latex: "24 = 2^3 \\cdot 3^1, \\qquad 36 = 2^2 \\cdot 3^2", note: "Break both numbers completely down into prime powers." },
          { latex: "\\text{GCF}(24, 36) = 2^2 \\cdot 3^1 = 12", note: "Pick the smaller exponent of each shared prime (2² and 3¹). Check: 12 divides both 24 and 36." },
          { latex: "\\text{LCM}(24, 36) = 2^3 \\cdot 3^2 = 8 \\cdot 9 = 72", note: "Pick the larger exponent of every prime (2³ and 3²). Check: 72 ÷ 24 = 3 and 72 ÷ 36 = 2." }
        ]
      },
      {
        id: "u0s4-ex2",
        mode: "predict",
        label: "Example 2 — Don't Swap GCF and LCM",
        promptText: "Find $\\text{LCM}(8, 12)$:",
        promptLatex: "\\text{LCM}(8, 12)",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which answer is even the right SIZE for LCM(8, 12)?",
              options: [
                {
                  label: "4 — because 4 divides evenly into both 8 and 12",
                  correct: false,
                  feedback: "4 is the GCF (factor), not the LCM (multiple)! An LCM must be at least as big as 12."
                },
                {
                  label: "24 — because it is the smallest number both 8 and 12 divide into",
                  correct: true,
                  feedback: "Right! Multiples of 12 are 12, 24, 36... and 24 is the first one divisible by 8."
                }
              ]
            },
            latex: "8 = 2^3, \\qquad 12 = 2^2 \\cdot 3^1",
            annotation: "Prime factorizations show bases 2 (max power 3) and 3 (max power 1)."
          },
          {
            latex: "\\text{LCM}(8, 12) = 2^3 \\cdot 3^1 = 24",
            annotation: "Check: 24 ÷ 8 = 3 and 24 ÷ 12 = 2."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Swapping GCF and LCM because of the words 'Greatest' and 'Least'",
        wrongLatex: "\\text{GCF}(12, 18) = 36 \\quad \\text{or} \\quad \\text{LCM}(12, 18) = 6",
        rightLatex: "\\text{GCF}(12, 18) = 6 \\quad \\text{and} \\quad \\text{LCM}(12, 18) = 36",
        whyWrong: "Factors divide INTO a number (so GCF is small); multiples are built BY multiplying a number (so LCM is large).",
        numericProof: "Can $36$ divide evenly into $12$? No! Can $18$ divide evenly into $6$? No! That immediately catches a swap."
      },
      {
        title: "Always multiplying the two numbers together for LCM",
        wrongLatex: "\\text{LCM}(12, 18) = 12 \\times 18 = 216",
        rightLatex: "\\text{LCM}(12, 18) = 36",
        whyWrong: "$216$ is a common multiple, but NOT the *least* common multiple—you counted their shared GCF ($6$) twice.",
        numericProof: "Notice $216 \\div 6 = 36$, which both $12$ and $18$ already divide into cleanly."
      }
    ],

    errorDebugger: {
      id: "u0s4-err1",
      promptLatex: "\\text{Find } \\text{GCF}(18, 24)",
      lines: [
        { latex: "18 = 2^1 \\cdot 3^2, \\quad 24 = 2^3 \\cdot 3^1", isError: false },
        { latex: "\\text{Take the highest power of each prime: } 2^3 \\cdot 3^2", isError: true },
        { latex: "\\text{GCF}(18, 24) = 8 \\cdot 9 = 72", isError: false }
      ],
      diagnoses: [
        { label: "Used the LCM rule (highest powers) instead of the GCF rule (lowest shared powers)", correct: true },
        { label: "Factored 24 incorrectly", correct: false },
        { label: "Multiplied 8 · 9 incorrectly", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "6 (divides both 18 and 24)", brokenResult: "72 (larger than both!)", note: "72 is the LCM, not the GCF—a factor of 18 can never be bigger than 18." },
      fixedLatex: "\\text{GCF}(18, 24) = 2^1 \\cdot 3^1 = 6"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: GCF vs. LCM",
      bullets: [
        "GCF ('divides both') is always $\\le$ the smaller number: take shared primes at LOWER exponents.",
        "LCM ('both divide into') is always $\\ge$ the larger number: take all primes at HIGHER exponents.",
        "Quick sanity check: $\\text{GCF}(a, b) \\times \\text{LCM}(a, b) = a \\times b$."
      ],
      exampleLatex: "\\text{GCF}(12, 18) = 6, \\qquad \\text{LCM}(12, 18) = 36"
    }
  };

  // =========================================================================
  // UNIT 1: SIGNED NUMBERS & ORDER OF OPERATIONS (U1.S1–U1.S5)
  // =========================================================================

  LessonsData["U1.S1"] = {
    id: "U1.S1",
    unit: 1,
    title: "Signed Numbers & Absolute Value",
    estimatedMinutes: 10,
    prereqs: ["U0.S1"],

    whyItMatters:
      "Every number on the number line carries two separate pieces of information: its direction from zero (positive right, negative left) and its distance from zero (absolute value). Understanding how absolute value bars behave—especially when a minus sign sits OUTSIDE the bars—prevents classic sign errors throughout equations and graphing.",

    intuition:
      "Think of absolute value $|a|$ as a ruler measuring straight-line distance from $0$. Because distance is never negative, both $7$ and $-7$ sit exactly $7$ units away from $0$, so $|7| = 7$ and $|-7| = 7$. Where students get tripped up is thinking absolute value bars magically erase a minus sign sitting *outside* them. Look at $-|-7|$: the bars first measure $|-7| = 7$, and THEN the outside minus sign says \"take the opposite of $7$,\" landing on $-7$. And when comparing two negative numbers like $-9$ and $-4$, remember that farther left on the number line is ALWAYS smaller: $-9 < -4$.",

    keyRule: {
      label: "Distance from Zero vs. Outside Negation",
      latex: "|-a| = a \\qquad \\text{vs.} \\qquad -|a| = -a \\qquad (a > 0)",
      summary: "Absolute value bars measure distance from zero (never negative). Any minus sign OUTSIDE the bars is applied AFTER the bars are evaluated."
    },

    steps: [
      {
        title: "Evaluate inside the bars first",
        body: "Treat $|\\dots|$ like grouping parentheses. Simplify everything inside the bars completely before taking the distance from $0$."
      },
      {
        title: "Drop the sign inside the bars (distance is ≥ 0)",
        body: "Turn the single number inside into its non-negative distance from zero: $|-12| = 12$ and $|0| = 0$."
      },
      {
        title: "Apply any minus sign sitting OUTSIDE the bars",
        body: "In $-|-12|$, first get $|-12| = 12$, then attach the waiting outside minus sign to finish with $-12$."
      },
      {
        title: "Order signed numbers using left-to-right position",
        body: "On a horizontal number line, any number to the left is smaller. Because $-12$ is farther left than $-5$, $-12 < -5$."
      }
    ],

    microLabId: "U1.M1",
    contrastCard: null,

    examples: [
      {
        id: "u1s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Comparing Three Forms)",
        promptText: "Evaluate all three expressions and notice the difference:",
        promptLatex: "|-8|, \\qquad -|-8|, \\qquad -(-8)",
        steps: [
          { latex: "|-8| = 8", note: "Distance from 0 to -8 is 8 units (positive)." },
          { latex: "-|-8| = -(8) = -8", note: "Evaluate |-8| = 8 first, then apply the outside minus sign." },
          { latex: "-(-8) = +8", note: "Parentheses are NOT absolute value bars; the opposite of -8 is +8." }
        ]
      },
      {
        id: "u1s1-ex2",
        mode: "predict",
        label: "Example 2 — Operations Inside Absolute Value Bars",
        promptText: "Evaluate:",
        promptLatex: "-|3 - 10|",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should you handle the subtraction inside |3 − 10|?",
              options: [
                {
                  label: "Turn -10 into +10 right away to get 3 + 10 = 13",
                  correct: false,
                  feedback: "Absolute value does NOT turn subtraction into addition! Simplify inside the bars first: 3 - 10 = -7."
                },
                {
                  label: "Compute 3 − 10 = −7 inside the bars first, then take |-7| = 7",
                  correct: true,
                  feedback: "Right! Bars act like parentheses: simplify inside to -7, take distance 7, then apply the outside minus sign."
                }
              ]
            },
            latex: "-|-7| = -(7)",
            annotation: "3 - 10 = -7, and the distance from 0 to -7 is 7."
          },
          {
            latex: "-7",
            annotation: "Apply the waiting outside minus sign to finish with -7."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Distributing absolute value over subtraction",
        wrongLatex: "|3 - 10| = |3| + |10| = 13",
        rightLatex: "|3 - 10| = |-7| = 7",
        whyWrong: "Absolute value bars are grouping symbols—you must finish the subtraction inside BEFORE taking the distance from zero.",
        numericProof: "The distance between $3$ and $10$ on a ruler is $7$ units, not $13$ units!"
      },
      {
        title: "Thinking absolute value makes $-|-6|$ positive",
        wrongLatex: "-|-6| = +6",
        rightLatex: "-|-6| = -(6) = -6",
        whyWrong: "The bars only turn the inside $-6$ into $6$. The minus sign sitting OUTSIDE the bars is untouched and negates the result.",
        numericProof: "Read $-|-6|$ aloud: \"the opposite of the distance from $0$ to $-6$\" = the opposite of $6$ = $-6$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Absolute Value & Negation",
      bullets: [
        "$|a|$ is distance from $0$, so it is always $\\ge 0$: $|-9| = 9$.",
        "Always simplify INSIDE the bars first: $|3 - 10| = |-7| = 7$.",
        "A minus sign OUTSIDE the bars acts afterward: $-|-9| = -(9) = -9$."
      ],
      exampleLatex: "-|4 - 11| = -|-7| = -7"
    }
  };

  LessonsData["U1.S2"] = {
    id: "U1.S2",
    unit: 1,
    title: "Adding & Subtracting Signed Numbers",
    estimatedMinutes: 13,
    prereqs: ["U1.S1"],

    whyItMatters:
      "Signed addition and subtraction show up in literally every algebra problem from Unit 3 onward—combining like terms like $-5x - 3x$, solving equations, and finding slope $y_2 - y_1$. The single biggest trap in Prealgebra is misapplying \"two negatives make a positive\" (a multiplication rule!) to subtraction like $-6 - 4$.",

    intuition:
      "Picture a bank account or a number line where $+$ moves right (gain) and $-$ moves left (loss). For $-6 - 4$, you start $6$ below zero and drop $4$ more—you are now deeper in debt at $-10$, NOT $+10$! Where does a plus sign actually appear? Only when you **subtract a negative**, like $5 - (-3)$: taking away a 3-dollar debt is the exact same as gaining 3 dollars, so $5 - (-3) = 5 + 3 = 8$. Whenever you see a string of signed terms, rewrite every $-(-b)$ as $+b$, then combine moves in the same direction (add their sizes, keep the sign) and pit opposite moves against each other (subtract their sizes, keep the bigger sign).",

    keyRule: {
      label: "Same-Direction vs. Opposite-Direction & Double-Minus Rewrite",
      latex: "-a - b = -(a + b) \\qquad \\text{and} \\qquad a - (-b) = a + b",
      summary: "Two negatives in a row with no number between them (minus a negative) flip to plus. Two separate negative terms like -6 - 4 move farther left to -10."
    },

    steps: [
      {
        title: "Rewrite every 'minus a negative' first",
        body: "Scan the expression for $-(-b)$ and immediately rewrite it as $+b$. For example, $-7 - (-4)$ becomes $-7 + 4$."
      },
      {
        title: "Same signs? Add the sizes and keep the shared sign",
        body: "In $-6 - 4$, both moves go left (negative). Add $6 + 4 = 10$ and keep the negative sign: $-10$."
      },
      {
        title: "Different signs? Subtract the sizes and keep the stronger sign",
        body: "In $-11 + 4$, the moves fight each other. Subtract $11 - 4 = 7$; since $11$ is bigger than $4$ and negative, the answer is $-7$."
      },
      {
        title: "For long strings, group positives and negatives separately",
        body: "In $-7 - 4 + 12 + 3$, add all negatives ($-11$) and all positives ($+15$), then do one final step: $-11 + 15 = 4$."
      }
    ],

    microLabId: "U1.M2",
    contrastCard: null,

    examples: [
      {
        id: "u1s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Multi-Term String)",
        promptText: "Evaluate:",
        promptLatex: "-7 - 4 + 12 - (-3)",
        steps: [
          { latex: "-7 - 4 + 12 + 3", note: "Rewrite subtracting a negative: -(-3) becomes +3." },
          { latex: "(-7 - 4) + (12 + 3) = -11 + 15", note: "Combine same-sign moves: left 11 total, right 15 total." },
          { latex: "4", note: "Opposite signs: 15 - 11 = 4, and the positive side (15) wins." }
        ]
      },
      {
        id: "u1s2-ex2",
        mode: "predict",
        label: "Example 2 — Don't Overgeneralize 'Two Negatives'",
        promptText: "Evaluate:",
        promptLatex: "-9 - 6",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what does −9 − 6 equal?",
              options: [
                {
                  label: "+15 (two negatives make a positive)",
                  correct: false,
                  feedback: "That rule is for MULTIPLYING (-9)(-6), not subtracting! Moving left 9 and then left 6 lands at -15."
                },
                {
                  label: "−15 (start at −9 and move 6 more units left)",
                  correct: true,
                  feedback: "Right! Both moves go in the negative direction, so add 9 + 6 = 15 and keep the minus sign."
                }
              ]
            },
            latex: "-(9 + 6) = -15",
            annotation: "Same-direction negative moves combine to a deeper negative."
          }
        ]
      },
      {
        id: "u1s2-ex3",
        mode: "predict",
        label: "Example 3 — Subtracting a Negative from a Negative",
        promptText: "Evaluate:",
        promptLatex: "-8 - (-13)",
        steps: [
          {
            decision: {
              question: "How should you rewrite −8 − (−13) first?",
              options: [
                {
                  label: "−8 + 13",
                  correct: true,
                  feedback: "Right! Subtracting a negative flips to adding a positive: -(-13) = +13."
                },
                {
                  label: "−8 − 13",
                  correct: false,
                  feedback: "You dropped one of the two minus signs. Taking away -13 moves you RIGHT by 13."
                }
              ]
            },
            latex: "-8 + 13",
            annotation: "Rewrite minus-a-negative as plus."
          },
          {
            latex: "5",
            annotation: "Opposite signs: 13 - 8 = 5, and +13 has the larger size."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Applying 'two negatives make a positive' to subtraction",
        wrongLatex: "-6 - 4 = +10",
        rightLatex: "-6 - 4 = -10",
        whyWrong: "\"Two negatives make a positive\" only applies to multiplication $(-6)(-4) = +24$ or division—never to moving left twice on a number line.",
        numericProof: "If the temperature is $-6^\\circ$ and drops $4^\\circ$ colder, it is $-10^\\circ$, definitely not $+10^\\circ$!"
      },
      {
        title: "Dropping the double negative in $a - (-b)$",
        wrongLatex: "4 - (-9) = 4 - 9 = -5",
        rightLatex: "4 - (-9) = 4 + 9 = 13",
        whyWrong: "Subtracting a negative reverses direction to the right—removing a loss is a gain.",
        numericProof: "Check with inverse addition: $13 + (-9) = 4\\;\\checkmark$, whereas $(-5) + (-9) = -14 \\neq 4$."
      }
    ],

    errorDebugger: {
      id: "u1s2-err1",
      promptLatex: "-8 - 5 + 3",
      lines: [
        { latex: "-8 - 5 + 3", isError: false },
        { latex: "13 + 3", isError: true },
        { latex: "16", isError: false }
      ],
      diagnoses: [
        { label: "Turned −8 − 5 into +13 by misusing the multiplication sign rule", correct: true },
        { label: "Added 13 + 3 incorrectly", correct: false },
        { label: "Should have added 5 + 3 before subtracting from −8", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "-10", brokenResult: "16", note: "Start at -8, go left 5 to -13, then go right 3 to -10 (not +16)." },
      fixedLatex: "-8 - 5 + 3 = -13 + 3 = -10"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Signed Addition & Subtraction",
      bullets: [
        "Rewrite $a - (-b)$ as $a + b$ first.",
        "Same signs ($-6 - 4$): add sizes and keep the sign ($-10$). Never flip to positive!",
        "Opposite signs ($-11 + 4$): subtract sizes and keep the sign of the larger magnitude ($-7$)."
      ],
      exampleLatex: "-7 - 4 - (-3) = -11 + 3 = -8"
    }
  };

  LessonsData["U1.S3"] = {
    id: "U1.S3",
    unit: 1,
    title: "Multiplying & Dividing Signed Numbers",
    estimatedMinutes: 10,
    prereqs: ["U0.S1", "U1.S2"],

    whyItMatters:
      "Multiplying and dividing signed numbers is actually simpler than adding them—the sign rule never depends on which number is bigger. Mastering both the sign rule and the difference between $0 \\div a$ and $a \\div 0$ prepares you directly for negative distribution (Unit 3), negative division in inequalities (Unit 5), and zero vs. undefined slope (Unit 8).",

    intuition:
      "When multiplying or dividing, every negative sign simply flips the sign of your answer once. One negative flips positive to negative: $(-4)(5) = -20$. Two negatives flip it twice—back to positive: $(-4)(-5) = +20$. Now check zero division with multiplication in reverse! For $0 \\div (-7) = \\text{?}$, ask $(-7) \\times \\text{?} = 0$: the answer is cleanly $0$. Flip it to $(-7) \\div 0 = \\text{?}$, and you are asking $0 \\times \\text{?} = -7$: NO number times $0$ can ever equal $-7$, so dividing by zero is always **Undefined**.",

    keyRule: {
      label: "Signed Product/Quotient & Zero-Division Rule",
      latex: "(+)(+) = +,\\; (-)(-) = +,\\; (+)(-) = - \\qquad | \\qquad \\frac{0}{a} = 0,\\quad \\frac{a}{0} = \\text{Undefined } (a \\neq 0)",
      summary: "Same signs give positive; different signs give negative. Zero on top equals 0; zero in the denominator is always Undefined."
    },

    steps: [
      {
        title: "Separate the sign from the arithmetic",
        body: "Count the negative factors first so your brain is not juggling signs and times tables at the same moment."
      },
      {
        title: "Use the even/odd negative count",
        body: "An even number of negatives ($0, 2, 4, \\dots$) gives a **positive** result; an odd number of negatives ($1, 3, 5, \\dots$) gives a **negative** result."
      },
      {
        title: "Multiply or divide the plain numbers",
        body: "Once your sign is locked in, compute the magnitude normally: $(-48) \\div (-6) \\implies +8$."
      },
      {
        title: "Check zero position carefully",
        body: "Remember **OK** vs. **NO**: $\\frac{0}{k} = 0$ (Zero on top is OK → 0), while $\\frac{n}{0}$ is Undefined (Zero on bottom → NO!)."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Zero on Top vs. Zero on Bottom",
      leftTitle: "Zero Divided by a Number (0 ÷ a)",
      rightTitle: "Number Divided by Zero (a ÷ 0)",
      steps: [
        { leftLatex: "\\frac{0}{-7} = \\text{?}", rightLatex: "\\frac{-7}{0} = \\text{?}", note: "Rewrite each division as a multiplication check." },
        { leftLatex: "(-7) \\times \\text{?} = 0", rightLatex: "0 \\times \\text{?} = -7", note: "Ask: what number makes the multiplication equation true?" },
        { leftLatex: "\\text{Answer: } 0 \\;(\\text{since } -7 \\cdot 0 = 0)", rightLatex: "\\text{Answer: Undefined (impossible!)}", note: "Zero in the numerator is 0; zero in the denominator is Undefined." }
      ]
    },

    examples: [
      {
        id: "u1s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Multi-Factor Product)",
        promptText: "Evaluate:",
        promptLatex: "(-2)(3)(-5)(-1)",
        steps: [
          { latex: "\\text{Count negatives: } 3 \\text{ negatives (odd)} \\implies \\text{negative answer}", note: "Three negative factors pair one pair to positive and leave one minus unmatched." },
          { latex: "-(2 \\cdot 3 \\cdot 5 \\cdot 1) = -30", note: "Multiply the plain numbers (2 · 5 = 10, 10 · 3 = 30) and attach the minus sign." }
        ]
      },
      {
        id: "u1s3-ex2",
        mode: "predict",
        label: "Example 2 — Zero Division Trap",
        promptText: "Evaluate both quotients:",
        promptLatex: "0 \\div (-9) \\quad \\text{and} \\quad (-9) \\div 0",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which one equals 0 and which one is Undefined?",
              options: [
                {
                  label: "0 ÷ (−9) = 0, and (−9) ÷ 0 is Undefined",
                  correct: true,
                  feedback: "Right! (-9) × 0 = 0 works cleanly, while 0 × ? = -9 has no solution."
                },
                {
                  label: "Both equal 0 because any operation with 0 gives 0",
                  correct: false,
                  feedback: "Multiplying by 0 always gives 0, but DIVIDING by 0 is impossible (Undefined)."
                }
              ]
            },
            latex: "\\frac{0}{-9} = 0, \\qquad \\frac{-9}{0} = \\text{Undefined}",
            annotation: "Zero on top (OK) = 0; zero on bottom (NO) = Undefined."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Writing 0 instead of Undefined when dividing by 0",
        wrongLatex: "\\frac{-8}{0} = 0",
        rightLatex: "\\frac{-8}{0} = \\text{Undefined}",
        whyWrong: "If $\\frac{-8}{0} = 0$ were true, then multiplying back would claim $0 \\times 0 = -8$, which is false.",
        numericProof: "Multiplication check: $0 \\times 0 = 0 \\neq -8$, proving no number works."
      },
      {
        title: "Keeping the sign of the 'bigger number' when multiplying",
        wrongLatex: "(-8)(2) = -16, \\text{ so } (-8)(-2) = -16",
        rightLatex: "(-8)(-2) = +16",
        whyWrong: "\"Bigger number wins\" is ONLY for adding opposite signs—when multiplying two negatives, the signs always cancel to positive.",
        numericProof: "Watch the pattern: $(-8)(2) = -16$, $(-8)(1) = -8$, $(-8)(0) = 0$, $(-8)(-1) = +8$, $(-8)(-2) = +16$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Signed Multiplication & Division",
      bullets: [
        "Same signs $\\implies$ positive; different signs $\\implies$ negative.",
        "For 3+ factors: even count of negatives $\\implies +$; odd count $\\implies -$.",
        "Zero on top ($0 \\div a$) $= 0$; zero on bottom ($a \\div 0$) $=$ Undefined."
      ],
      exampleLatex: "(-4)(-6) = 24, \\qquad \\frac{0}{-5} = 0, \\qquad \\frac{-5}{0} = \\text{Undefined}"
    }
  };

  // Gold Standard 1 — U1.S4 (Verbatim from docs/02d-lesson-instruction-spec.md Section 5)
  LessonsData["U1.S4"] = {
    id: "U1.S4",
    unit: 1,
    title: "Sign-Exponent Traps: −3² vs. (−3)²",
    estimatedMinutes: 10,
    prereqs: ["U1.S3"],

    whyItMatters:
      "Putting parentheses around a negative number—or leaving them off—completely changes the sign of your answer. This single notation trap causes more lost points in Algebra I (especially when plugging negative numbers into $x^2$) than almost any other arithmetic rule. Once you see what an exponent is actually attached to, you will spot the difference instantly.",

    intuition:
      "An exponent is lazy: it ONLY repeats the exact piece sitting directly to its left. In $(-3)^2$, the parentheses wrap the minus sign and the $3$ together, so the exponent repeats the entire package: $(-3)(-3) = +9$. In $-3^2$, there are no parentheses, so the exponent ONLY sees the $3$, while the minus sign waits out front as \"take the opposite of\": $-(3 \\cdot 3) = -9$. Even if the number is odd-powered like $(-2)^3$ vs. $-2^3$, both happen to land on $-8$, which tricks students into thinking parentheses do not matter—until an even exponent appears!",

    keyRule: {
      label: "What the Exponent Sees",
      latex: "(-a)^2 = (-a)(-a) = +a^2 \\qquad \\text{vs.} \\qquad -a^2 = -(a \\cdot a)",
      summary: "Parentheses include the minus sign in the exponent. Without parentheses, compute the power first and apply the minus sign afterward."
    },

    steps: [
      {
        title: "Look immediately left of the exponent",
        body: "Ask: is there a closing parenthesis `)` right under the exponent? If yes, the entire inside—sign and all—gets repeated."
      },
      {
        title: "Read a bare leading minus as 'the opposite of'",
        body: "When you see $-5^2$, mentally rewrite it as $-1 \\cdot (5^2)$. Exponents beat multiplication in GEMS, so square $5$ first to get $25$, then attach the minus sign to get $-25$."
      },
      {
        title: "Stretch it out when in doubt",
        body: "If a negative sits both outside AND inside, like $-(-2)^4$, expand the power first: $(-2)^4 = +16$, then apply the outside minus sign to finish with $-16$."
      },
      {
        title: "Use the even/odd quick check (with parentheses)",
        body: "An even number of negative factors pairs up to become positive; an odd number leaves one minus sign unmatched, staying negative."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Side-by-Side: Parentheses vs. No Parentheses",
      leftTitle: "With Parentheses: (−4)²",
      rightTitle: "No Parentheses: −4²",
      steps: [
        { leftLatex: "(-4)^2", rightLatex: "-4^2", note: "Check what sits directly left of the exponent 2." },
        { leftLatex: "(-4)(-4)", rightLatex: "-(4 \\cdot 4)", note: "Left repeats (-4); right repeats only 4 and keeps the minus waiting outside." },
        { leftLatex: "+16", rightLatex: "-16", note: "Same digit, opposite signs!" }
      ]
    },

    examples: [
      {
        id: "u1s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through",
        promptText: "Evaluate both expressions and compare:",
        promptLatex: "(-5)^2 \\quad \\text{and} \\quad -5^2",
        steps: [
          { latex: "(-5)^2 = (-5)(-5) = 25", note: "Parentheses include the negative sign, so two negatives multiply to a positive." },
          { latex: "-5^2 = -(5 \\cdot 5) = -25", note: "No parentheses means square 5 first (25), then take the opposite (-25)." }
        ]
      },
      {
        id: "u1s4-ex2",
        mode: "predict",
        label: "Example 2 — Double Negative Outside an Even Power",
        promptText: "Evaluate:",
        promptLatex: "-(-2)^4",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what should happen first?",
              options: [
                {
                  label: "Cancel the two minus signs to get (+2)⁴",
                  correct: false,
                  feedback: "Watch GEMS: exponents come BEFORE multiplication by the outside -1. Canceling signs first ignores the exponent 4."
                },
                {
                  label: "Evaluate (−2)⁴ first while leaving the outside minus sign waiting",
                  correct: true,
                  feedback: "Right — exponents always go before multiplying by the outside negative."
                }
              ]
            },
            latex: "-(16)",
            annotation: "Four copies of -2 multiply to (-2)(-2)(-2)(-2) = +16."
          },
          {
            latex: "-16",
            annotation: "Now apply the outside minus sign: the opposite of 16 is -16."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Treating −3² the same as (−3)²",
        wrongLatex: "-3^2 = (-3)(-3) = 9",
        rightLatex: "-3^2 = -(3 \\cdot 3) = -9",
        whyWrong: "Without parentheses, the exponent 2 only applies to 3, not the minus sign.",
        numericProof: "Check $10 - 3^2$: you know $10 - 9 = 1$, NOT $10 + 9 = 19$. That proves $-3^2$ must equal $-9$!"
      },
      {
        title: "Canceling double negatives before applying an exponent",
        wrongLatex: "-(-3)^2 = (+3)^2 = 9",
        rightLatex: "-(-3)^2 = -(9) = -9",
        whyWrong: "The outside minus sign is multiplication by $-1$, which must wait until after the exponent is evaluated.",
        numericProof: "Inside first: $(-3)^2 = 9$. Putting a minus sign in front of $9$ gives $-9$."
      }
    ],

    errorDebugger: {
      id: "u1s4-err1",
      promptLatex: "10 - (-3)^2 - 2^3",
      lines: [
        { latex: "10 - (-3)^2 - 2^3", isError: false },
        { latex: "10 + 3^2 - 2^3", isError: true },
        { latex: "10 + 9 - 8", isError: false },
        { latex: "11", isError: false }
      ],
      diagnoses: [
        { label: "Canceled the two minus signs before squaring (−3)", correct: true },
        { label: "Computed 2³ as 8 instead of 6", correct: false },
        { label: "Added 10 + 9 before subtracting 8", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "-7", brokenResult: "11", note: "Original: 10 - (9) - 8 = -7, not 11." },
      fixedLatex: "10 - 9 - 8 = -7"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Sign-Exponent Traps",
      bullets: [
        "Parentheses grab the sign: $(-a)^2 = +a^2$.",
        "No parentheses leaves the sign outside: $-a^2 = -(a \\cdot a)$.",
        "Always evaluate the exponent BEFORE applying an outside minus sign."
      ],
      exampleLatex: "-(-3)^2 = -(9) = -9"
    }
  };

  LessonsData["U1.S5"] = {
    id: "U1.S5",
    unit: 1,
    title: "Order of Operations (GEMS) with Negatives",
    estimatedMinutes: 14,
    prereqs: ["U1.S1", "U1.S2", "U1.S4"],

    whyItMatters:
      "Every multi-step expression in algebra depends on reading structure in the exact same order. Many students learned PEMDAS and mistakenly think Multiplication always beats Division or Addition always beats Subtraction. Switching to **GEMS**—and recognizing hidden grouping symbols like fraction bars and absolute value bars—keeps every calculation accurate.",

    intuition:
      "GEMS stands for **G**rouping, **E**xponents, **M**ultiply/Divide (left to right), and **S**ubtract/Add (left to right). Why only four letters instead of six? Because multiplication and division are equal-rank partners—whichever comes first on the left goes first! Test $12 \\div 3 \\cdot 2$: going left to right gives $(12 \\div 3) \\cdot 2 = 4 \\cdot 2 = 8$, whereas doing $3 \\cdot 2$ first wrongly gives $12 \\div 6 = 2$. Likewise, a big fraction bar like $\\frac{10 - 2^3}{4 - 6}$ acts as invisible parentheses around the entire top and the entire bottom: finish both separately before dividing.",

    keyRule: {
      label: "GEMS — Four Ranks, Not Six",
      latex: "\\text{G (Grouping: } (), [], |\\cdot|, \\tfrac{\\text{top}}{\\text{bot}}\\text{)} \\;\\to\\; \\text{E (Exponents)} \\;\\to\\; \\text{M/D (L}\\to\\text{R)} \\;\\to\\; \\text{S/A (L}\\to\\text{R)}",
      summary: "Evaluate all grouping symbols (including fraction bars) first, then exponents, then multiply/divide left to right, then add/subtract left to right."
    },

    steps: [
      {
        title: "Work inside Grouping symbols from innermost out",
        body: "Parentheses `()`, brackets `[]`, absolute value bars `| |`, and the top/bottom of a fraction bar all count as Grouping."
      },
      {
        title: "Evaluate all Exponents next",
        body: "Watch sign-exponent traps like $-3^2 = -9$ vs. $(-3)^2 = 9$ before multiplying or subtracting."
      },
      {
        title: "Multiply and Divide strictly left to right",
        body: "Multiplication does NOT outrank division. In $24 \\div 4 \\cdot 3$, divide $24 \\div 4 = 6$ first, then multiply $6 \\cdot 3 = 18$."
      },
      {
        title: "Add and Subtract strictly left to right",
        body: "Addition does NOT outrank subtraction. In $10 - 4 + 2$, subtract $10 - 4 = 6$ first, then add $6 + 2 = 8$."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Fraction Bar as Invisible Parentheses",
      leftTitle: "Written as a Fraction",
      rightTitle: "What It Actually Means",
      steps: [
        { leftLatex: "\\frac{-14 + 2}{3 - 5}", rightLatex: "(-14 + 2) \\div (3 - 5)", note: "The long bar groups the entire top and entire bottom." },
        { leftLatex: "\\frac{-12}{-2}", rightLatex: "(-12) \\div (-2)", note: "Finish top (-12) and bottom (-2) completely BEFORE dividing." },
        { leftLatex: "6", rightLatex: "6", note: "Divide last: negative divided by negative is +6." }
      ]
    },

    examples: [
      {
        id: "u1s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Fraction Bar + Exponent)",
        promptText: "Evaluate:",
        promptLatex: "\\frac{4 - (-2)^3}{1 - 5}",
        steps: [
          { latex: "\\frac{4 - (-8)}{1 - 5}", note: "Inside the top grouping, evaluate the exponent first: (-2)³ = -8." },
          { latex: "\\frac{4 + 8}{-4} = \\frac{12}{-4}", note: "Finish top (4 - (-8) = 12) and bottom (1 - 5 = -4) before dividing." },
          { latex: "-3", note: "Divide last: 12 ÷ (-4) = -3." }
        ]
      },
      {
        id: "u1s5-ex2",
        mode: "predict",
        label: "Example 2 — Left-to-Right Division & Multiplication",
        promptText: "Evaluate:",
        promptLatex: "-18 \\div 3 \\cdot 2 + 5",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which operation goes first in −18 ÷ 3 · 2 + 5?",
              options: [
                {
                  label: "Multiply 3 · 2 = 6 first, then compute −18 ÷ 6",
                  correct: false,
                  feedback: "Trap! Division and multiplication tie in rank, so work LEFT to RIGHT: divide -18 ÷ 3 first."
                },
                {
                  label: "Divide −18 ÷ 3 = −6 first, then multiply by 2",
                  correct: true,
                  feedback: "Right! Working left to right gives (-18 ÷ 3) · 2 = (-6) · 2 = -12."
                }
              ]
            },
            latex: "(-6) \\cdot 2 + 5 = -12 + 5",
            annotation: "Divide -18 ÷ 3 = -6 first, then multiply by 2."
          },
          {
            latex: "-7",
            annotation: "Add last: -12 + 5 = -7."
          }
        ]
      },
      {
        id: "u1s5-ex3",
        mode: "predict",
        label: "Example 3 — Nested Brackets & Absolute Value",
        promptText: "Evaluate:",
        promptLatex: "6 - 2|3 - 7|",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, can you subtract 6 − 2 first?",
              options: [
                {
                  label: "Yes: 6 − 2 = 4, then 4|3 − 7|",
                  correct: false,
                  feedback: "No — the 2 is multiplied by |3 - 7|. Grouping and multiplication come before subtraction."
                },
                {
                  label: "No — evaluate |3 − 7| = 4 first, then multiply by 2",
                  correct: true,
                  feedback: "Right! Simplify inside the absolute value bars first, then multiply, then subtract from 6."
                }
              ]
            },
            latex: "6 - 2|-4| = 6 - 2(4)",
            annotation: "Inside bars: 3 - 7 = -4, and |-4| = 4."
          },
          {
            latex: "6 - 8 = -2",
            annotation: "Multiply 2(4) = 8 before subtracting: 6 - 8 = -2."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Doing Multiplication before Division (or Addition before Subtraction) out of order",
        wrongLatex: "12 \\div 3 \\cdot 2 = 12 \\div 6 = 2",
        rightLatex: "12 \\div 3 \\cdot 2 = 4 \\cdot 2 = 8",
        whyWrong: "Division and multiplication share the SAME rank in GEMS—always work strictly left to right.",
        numericProof: "Rewrite $\\div 3$ as multiplying by $\\frac{1}{3}$: $12 \\cdot \\frac{1}{3} \\cdot 2 = 4 \\cdot 2 = 8$."
      },
      {
        title: "Subtracting a front number before multiplying",
        wrongLatex: "10 - 3(4) = 7(4) = 28",
        rightLatex: "10 - 3(4) = 10 - 12 = -2",
        whyWrong: "Multiplication beats subtraction in GEMS, so $3(4)$ must be evaluated before subtracting from $10$.",
        numericProof: "Think of money: having $\\$10$ and buying three $\\$4$ items leaves you $\\$2$ short ($-2$), not holding $\\$28$!"
      }
    ],

    errorDebugger: {
      id: "u1s5-err1",
      promptLatex: "10 - 4 + 2 \\cdot (-3)",
      lines: [
        { latex: "10 - 4 + 2 \\cdot (-3)", isError: false },
        { latex: "10 - 4 + (-6)", isError: false },
        { latex: "10 - (-2)", isError: true },
        { latex: "12", isError: false }
      ],
      diagnoses: [
        { label: "Added 4 + (−6) before subtracting from 10 instead of working left to right", correct: true },
        { label: "Multiplied 2 · (−3) incorrectly", correct: false },
        { label: "Rewrote 10 − (−2) as 12 incorrectly", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "0", brokenResult: "12", note: "Left to right: 10 - 4 = 6, then 6 + (-6) = 0 (not 12)." },
      fixedLatex: "10 - 4 + (-6) = 6 + (-6) = 0"
    },

    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: GEMS Order of Operations",
      bullets: [
        "**G**rouping first: `()`, `[]`, `| |`, and top/bottom of fraction bars.",
        "**E**xponents next (watch $-3^2 = -9$ vs. $(-3)^2 = 9$).",
        "**M**ultiply/Divide left to right; **S**ubtract/Add left to right."
      ],
      exampleLatex: "12 \\div 3 \\cdot 2 - 5 = 4 \\cdot 2 - 5 = 8 - 5 = 3"
    }
  };

  // =========================================================================
  // UNIT 2: RATIONAL NUMBERS — FRACTIONS, DECIMALS & BENCHMARKS (U2.S1–U2.S5)
  // =========================================================================

  LessonsData["U2.S1"] = {
    id: "U2.S1",
    unit: 2,
    title: "Reducing Fractions, Sign Placement & Improper Standard",
    estimatedMinutes: 11,
    prereqs: ["U0.S2", "U0.S4", "U1.S3"],

    whyItMatters:
      "In Algebra I, mixed numbers like $2\\frac{3}{4}$ disappear because they look too much like multiplication ($2 \\cdot \\frac{3}{4}$) and stall equation solving. From Unit 2 onward, every fraction answer belongs in **reduced improper form** with one clean sign out front—a habit that keeps your work fast, readable, and consistent with every algebra formula ahead.",

    intuition:
      "A fraction is simply a division problem written vertically, so dividing both top and bottom by the same nonzero number (their GCF) scales the slice size without changing the value: $\\frac{18}{24} = \\frac{18 \\div 6}{24 \\div 6} = \\frac{3}{4}$. That same division rule explains negative signs! Because $(-3) \\div 4 = 3 \\div (-4) = -0.75$, a single negative sign can live in the numerator, in the denominator, or cleanly out front—all three mean the exact same number. Meanwhile, two negatives cancel to positive: $\\frac{-18}{-24} = +\\frac{3}{4}$. And converting a negative mixed number like $-2\\frac{3}{4}$ means holding the negative sign OUTSIDE while converting $2\\frac{3}{4} = \\frac{11}{4}$, giving $-\\frac{11}{4}$.",

    keyRule: {
      label: "Sign Equivalence & Reduced Improper Standard",
      latex: "-\\frac{a}{b} = \\frac{-a}{b} = \\frac{a}{-b}, \\qquad \\frac{-a}{-b} = \\frac{a}{b}, \\qquad -w\\frac{n}{d} = -\\frac{w \\cdot d + n}{d}",
      summary: "Normalize the sign first, divide numerator and denominator by their GCF, and convert mixed numbers to reduced improper fractions."
    },

    steps: [
      {
        title: "Normalize the sign first",
        body: "Count the negative signs: two negatives ($\\frac{-a}{-b}$) cancel to positive; one negative moves cleanly to the front ($-\\frac{a}{b}$) or numerator ($\\frac{-a}{b}$)."
      },
      {
        title: "Convert any mixed number with the sign waiting outside",
        body: "For $-2\\frac{3}{4}$, hold the minus sign outside, compute $2 \\times 4 + 3 = 11$ over $4$, then reattach the minus sign to get $-\\frac{11}{4}$."
      },
      {
        title: "Divide top and bottom by their GCF",
        body: "Use your Unit 0 divisibility rules ($2, 3, 5, 9$) to shrink the fraction until the numerator and denominator share no common factor other than $1$."
      },
      {
        title: "Leave answers as reduced improper fractions",
        body: "If the numerator is larger than the denominator (like $-\\frac{11}{4}$), stop once it is reduced—do NOT convert it back to a mixed number."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Sign Placement & Mixed-to-Improper Check",
      leftTitle: "Single Negative vs. Double Negative",
      rightTitle: "Converting a Negative Mixed Number",
      steps: [
        { leftLatex: "\\frac{-18}{24} = \\frac{18}{-24} = -\\frac{18}{24}", rightLatex: "-2\\frac{3}{4} = -\\left(2 + \\frac{3}{4}\\right)", note: "Left: one negative moves freely; Right: the negative belongs to the WHOLE mixed number." },
        { leftLatex: "\\frac{-18}{-24} = +\\frac{18}{24}", rightLatex: "-\\left(\\frac{2 \\cdot 4 + 3}{4}\\right) = -\\frac{11}{4}", note: "Left: two negatives cancel; Right: convert 2 3/4 first, then attach the minus sign." },
        { leftLatex: "-\\frac{3}{4} \\quad \\text{vs.} \\quad +\\frac{3}{4}", rightLatex: "-\\frac{11}{4} \\;(\\text{NOT } \\frac{-2 \\cdot 4 + 3}{4} = -\\frac{5}{4})", note: "Always divide by GCF = 6 and leave improper fractions reduced." }
      ]
    },

    examples: [
      {
        id: "u2s1-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Sign + GCF Reduction)",
        promptText: "Simplify completely:",
        promptLatex: "\\frac{-18}{-24}",
        steps: [
          { latex: "\\frac{-18}{-24} = +\\frac{18}{24}", note: "A negative divided by a negative is positive, so both minus signs cancel." },
          { latex: "\\frac{18 \\div 6}{24 \\div 6} = \\frac{3}{4}", note: "Divide numerator and denominator by GCF(18, 24) = 6." }
        ]
      },
      {
        id: "u2s1-ex2",
        mode: "predict",
        label: "Example 2 — Negative Mixed Number Trap",
        promptText: "Convert to a reduced improper fraction:",
        promptLatex: "-3\\frac{2}{5}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should you convert −3 2/5 to an improper fraction?",
              options: [
                {
                  label: "Compute (−3 × 5) + 2 = −13, giving −13/5",
                  correct: false,
                  feedback: "Trap! −3 2/5 is MORE negative than −3 (it sits at −3.4), whereas −13/5 is only −2.6. Keep the minus sign outside while converting!"
                },
                {
                  label: "Hold the minus outside, convert 3 × 5 + 2 = 17, then reattach the minus: −17/5",
                  correct: true,
                  feedback: "Right! −3 2/5 means −(3 + 2/5) = −17/5 = −3.4."
                }
              ]
            },
            latex: "-\\left(\\frac{3 \\cdot 5 + 2}{5}\\right) = -\\frac{17}{5}",
            annotation: "Convert the positive part 3 2/5 = 17/5 first, then put the negative sign back out front."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Putting the negative sign on BOTH top and bottom",
        wrongLatex: "-\\frac{3}{4} = \\frac{-3}{-4}",
        rightLatex: "-\\frac{3}{4} = \\frac{-3}{4} = \\frac{3}{-4}",
        whyWrong: "Putting a negative on both numerator and denominator creates two negatives, which divide to POSITIVE $+\\frac{3}{4}$!",
        numericProof: "Check with decimals: $\\frac{-3}{-4} = +0.75$, while $-\\frac{3}{4} = -0.75$ (opposite signs!)."
      },
      {
        title: "Adding instead of subtracting the fractional part on a negative mixed number",
        wrongLatex: "-2\\frac{3}{4} = \\frac{-2 \\cdot 4 + 3}{4} = -\\frac{5}{4}",
        rightLatex: "-2\\frac{3}{4} = -\\frac{2 \\cdot 4 + 3}{4} = -\\frac{11}{4}",
        whyWrong: "$-2\\frac{3}{4}$ is two AND three-quarters below zero ($-2.75$), not $-1.25$.",
        numericProof: "$-\\frac{11}{4} = -2.75$ matches $-2\\frac{3}{4}$, while $-\\frac{5}{4} = -1.25$ does not."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Reduced Improper Fractions",
      bullets: [
        "One negative moves freely: $-\\frac{a}{b} = \\frac{-a}{b} = \\frac{a}{-b}$. Two negatives cancel: $\\frac{-a}{-b} = +\\frac{a}{b}$.",
        "Divide top and bottom by their GCF until no common factor $> 1$ remains.",
        "For negative mixed numbers, hold the minus sign outside while converting: $-2\\frac{3}{4} = -\\frac{11}{4}$."
      ],
      exampleLatex: "\\frac{-24}{36} = -\\frac{24 \\div 12}{36 \\div 12} = -\\frac{2}{3}"
    }
  };

  LessonsData["U2.S2"] = {
    id: "U2.S2",
    unit: 2,
    title: "Adding & Subtracting Signed Fractions",
    estimatedMinutes: 14,
    prereqs: ["U0.S4", "U1.S2", "U2.S1"],

    whyItMatters:
      "You can only add or subtract things measured in the exact same size of slice. Adding across denominators ($\\frac{1}{2} + \\frac{1}{3} = \\frac{2}{5}$) is one of the most common fraction reflexes in math—and fixing it permanently makes combining fractional like terms in Unit 3 and solving fraction equations in Unit 4 straightforward.",

    intuition:
      "Imagine adding half a pizza ($\\frac{1}{2}$) and a third of a pizza ($\\frac{1}{3}$). You already know the total is almost a whole pizza—more than $\\frac{1}{2}$! If you added tops and bottoms straight across, you would get $\\frac{2}{5}$, which is LESS than half a pizza! Why did that fail? Because halves and thirds are different-sized slices. To combine them honestly, split both into matching sixths (the Least Common Denominator, $\\text{LCM}(2,3) = 6$): $\\frac{1}{2} = \\frac{3}{6}$ and $\\frac{1}{3} = \\frac{2}{6}$. Now add ONLY the slice counts on top while keeping the slice size ($6$) untouched: $\\frac{3 + 2}{6} = \\frac{5}{6}$.",

    keyRule: {
      label: "Common Denominator Addition & Subtraction",
      latex: "\\frac{a}{d} \\pm \\frac{b}{d} = \\frac{a \\pm b}{d}",
      summary: "Scale both fractions to the Least Common Denominator (LCD), combine the signed numerators using Unit 1 integer rules, keep the denominator unchanged, and reduce."
    },

    steps: [
      {
        title: "Rewrite whole numbers over 1 and clean up double negatives",
        body: "Turn an integer like $3$ into $\\frac{3}{1}$, and rewrite subtracting a negative like $-(-\\frac{1}{4})$ as $+\\frac{1}{4}$ right away."
      },
      {
        title: "Find the Least Common Denominator (LCD)",
        body: "Find $\\text{LCM}$ of the two denominators. Using the LCD (like $12$ for $4$ and $6$) keeps numbers small and mental math effortless."
      },
      {
        title: "Scale each fraction by a form of 1",
        body: "Multiply BOTH numerator and denominator of each fraction by whatever factor turns its denominator into the LCD (for example, $\\frac{3}{4} \\cdot \\frac{3}{3} = \\frac{9}{12}$)."
      },
      {
        title: "Combine signed numerators over the shared denominator and reduce",
        body: "Move each fraction's sign into its numerator, add/subtract the numerators using Unit 1 rules, keep the LCD on the bottom, and reduce by GCF if needed."
      }
    ],

    microLabId: "U2.M1",
    contrastCard: null,

    examples: [
      {
        id: "u2s2-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Signed Fractions)",
        promptText: "Compute and leave in reduced improper form:",
        promptLatex: "-\\frac{5}{6} + \\frac{3}{4}",
        steps: [
          { latex: "\\text{LCD}(6, 4) = 12", note: "12 is the smallest multiple that both 6 and 4 divide into evenly." },
          { latex: "\\frac{-5 \\cdot 2}{6 \\cdot 2} + \\frac{3 \\cdot 3}{4 \\cdot 3} = \\frac{-10}{12} + \\frac{9}{12}", note: "Scale each fraction to twelfths, keeping the negative sign attached to the numerator -5." },
          { latex: "\\frac{-10 + 9}{12} = -\\frac{1}{12}", note: "Combine numerators (-10 + 9 = -1) and keep the denominator 12 untouched." }
        ]
      },
      {
        id: "u2s2-ex2",
        mode: "predict",
        label: "Example 2 — Integer Minus a Fraction",
        promptText: "Compute:",
        promptLatex: "2 - \\frac{7}{4}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how should you rewrite the whole number 2 to match denominator 4?",
              options: [
                {
                  label: "Rewrite 2 as 2/4 so both have denominator 4",
                  correct: false,
                  feedback: "Watch out: 2/4 equals 1/2, not 2! Multiply BOTH top and bottom of 2/1 by 4 to get 8/4."
                },
                {
                  label: "Rewrite 2 as 8/4 (since 8 ÷ 4 = 2)",
                  correct: true,
                  feedback: "Right! 2/1 × 4/4 = 8/4 keeps the exact value 2 while matching the denominator 4."
                }
              ]
            },
            latex: "\\frac{8}{4} - \\frac{7}{4}",
            annotation: "Convert 2 = 2/1 into 8/4 so both terms share denominator 4."
          },
          {
            latex: "\\frac{8 - 7}{4} = \\frac{1}{4}",
            annotation: "Subtract numerators (8 - 7 = 1) over the shared denominator 4."
          }
        ]
      },
      {
        id: "u2s2-ex3",
        mode: "predict",
        label: "Example 3 — Subtracting a Negative Fraction",
        promptText: "Compute and reduce:",
        promptLatex: "-\\frac{2}{3} - \\left(-\\frac{5}{6}\\right)",
        steps: [
          {
            decision: {
              question: "What should happen to the double minus sign before finding the LCD?",
              options: [
                {
                  label: "Rewrite −(−5/6) as +5/6, then scale −2/3 to −4/6",
                  correct: true,
                  feedback: "Right! Subtracting a negative flips to adding, and LCD(3, 6) = 6."
                },
                {
                  label: "Keep both negatives and add −2/3 − 5/6",
                  correct: false,
                  feedback: "Subtracting a negative always flips direction to addition: -(-5/6) = +5/6."
                }
              ]
            },
            latex: "-\\frac{4}{6} + \\frac{5}{6}",
            annotation: "Rewrite -(-5/6) = +5/6 and scale -2/3 = -4/6."
          },
          {
            latex: "\\frac{-4 + 5}{6} = \\frac{1}{6}",
            annotation: "Combine numerators: -4 + 5 = 1, giving 1/6."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Adding denominators straight across",
        wrongLatex: "\\frac{2}{3} + \\frac{1}{5} = \\frac{2 + 1}{3 + 5} = \\frac{3}{8}",
        rightLatex: "\\frac{2}{3} + \\frac{1}{5} = \\frac{10}{15} + \\frac{3}{15} = \\frac{13}{15}",
        whyWrong: "Adding denominators shrinks the slice size—your result $\\frac{3}{8}$ is LESS than $\\frac{2}{3}$ even though you added a positive fraction!",
        numericProof: "Compare with $\\frac{1}{2}$: $\\frac{2}{3} > 0.5$, yet $\\frac{3}{8} = 0.375 < 0.5$—adding a positive number cannot make the total smaller!"
      },
      {
        title: "Scaling the denominator without scaling the numerator",
        wrongLatex: "\\frac{3}{4} + \\frac{1}{8} = \\frac{3}{8} + \\frac{1}{8} = \\frac{4}{8}",
        rightLatex: "\\frac{3}{4} + \\frac{1}{8} = \\frac{6}{8} + \\frac{1}{8} = \\frac{7}{8}",
        whyWrong: "Doubling the denominator from $4$ to $8$ cuts every slice in half, so you must also double the numerator ($3 \\to 6$) to keep the same amount.",
        numericProof: "Check with decimals: $\\frac{3}{4} = 0.75$ and $\\frac{6}{8} = 0.75$, whereas $\\frac{3}{8} = 0.375$."
      }
    ],

    errorDebugger: {
      id: "u2s2-err1",
      promptLatex: "\\frac{2}{3} + \\frac{1}{5}",
      lines: [
        { latex: "\\frac{2}{3} + \\frac{1}{5}", isError: false },
        { latex: "\\frac{2 + 1}{3 + 5}", isError: true },
        { latex: "\\frac{3}{8}", isError: false }
      ],
      diagnoses: [
        { label: "Added the denominators straight across instead of finding LCD = 15", correct: true },
        { label: "Added 2 + 1 incorrectly", correct: false },
        { label: "Forgot to reduce 3/8", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "13/15 ≈ 0.87", brokenResult: "3/8 = 0.375", note: "2/3 alone is already 0.67, so adding 1/5 cannot drop the total down to 0.375!" },
      fixedLatex: "\\frac{10}{15} + \\frac{3}{15} = \\frac{13}{15}"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Adding & Subtracting Fractions",
      bullets: [
        "NEVER add or subtract denominators straight across.",
        "Scale both fractions to the LCD by multiplying top AND bottom by the same number.",
        "Combine signed numerators over the shared denominator, then reduce by GCF."
      ],
      exampleLatex: "-\\frac{5}{6} + \\frac{3}{4} = \\frac{-10}{12} + \\frac{9}{12} = -\\frac{1}{12}"
    }
  };

  LessonsData["U2.S3"] = {
    id: "U2.S3",
    unit: 2,
    title: "Multiplying & Dividing Signed Fractions",
    estimatedMinutes: 13,
    prereqs: ["U0.S2", "U1.S3", "U2.S1"],

    whyItMatters:
      "Multiplying and dividing fractions does NOT need a common denominator—and shrinking shared factors diagonally *before* multiplying saves you from huge numbers like $\\frac{252}{360}$. Mastering pre-cancellation now also guards you against the #1 illegal algebra move: trying to cancel across a $+$ or $-$ sign.",

    intuition:
      "Why are you allowed to shrink diagonally in $\\frac{8}{15} \\cdot \\frac{9}{16}$ before multiplying? Because multiplication order does not matter: $\\frac{8 \\cdot 9}{15 \\cdot 16}$ is the exact same fraction as $\\frac{8}{16} \\cdot \\frac{9}{15}$. Shrinking $8$ and $16$ by $8$ (to $1$ and $2$) and shrinking $9$ and $15$ by $3$ (to $3$ and $5$) immediately drops the product to $\\frac{1 \\cdot 3}{5 \\cdot 2} = \\frac{3}{10}$—already reduced! For **division**, dividing by $\\frac{2}{3}$ asks how many $\\frac{2}{3}$s fit inside, which is identical to multiplying by its reciprocal $\\frac{3}{2}$. Always flip the SECOND fraction (the divisor) BEFORE doing any diagonal cancellation.",

    keyRule: {
      label: "Multiply Straight Across (Shrink First) & Flip the Divisor",
      latex: "\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd} \\qquad \\text{and} \\qquad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}",
      summary: "For division, rewrite as multiplication by the reciprocal of the SECOND fraction first. Then shrink any top-bottom shared factor before multiplying straight across."
    },

    steps: [
      {
        title: "Lock in the final sign first",
        body: "Use Unit 1 rules: same signs $\\implies$ positive, different signs $\\implies$ negative. Rewrite any integer $k$ as $\\frac{k}{1}$."
      },
      {
        title: "If dividing, flip ONLY the second fraction (the divisor)",
        body: "Turn $\\frac{a}{b} \\div \\frac{c}{d}$ into $\\frac{a}{b} \\cdot \\frac{d}{c}$. Never pre-cancel while the $\\div$ symbol is still there!"
      },
      {
        title: "Pre-cancel any top-and-bottom common factor",
        body: "Divide any numerator and any denominator (straight up-and-down or diagonally) by their shared factor. Remember: this ONLY works across multiplication ($\\cdot$), NEVER across $+$ or $-$."
      },
      {
        title: "Multiply straight across",
        body: "Multiply the shrunken numerators together and the shrunken denominators together, then double-check that the result is fully reduced."
      }
    ],

    microLabId: "U2.M2",
    contrastCard: null,

    examples: [
      {
        id: "u2s3-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Pre-Cancellation)",
        promptText: "Multiply and leave in reduced form:",
        promptLatex: "-\\frac{8}{15} \\cdot \\frac{9}{16}",
        steps: [
          { latex: "\\text{Sign: } (-)(+) = -", note: "One negative factor means the final answer will be negative." },
          { latex: "-\\frac{\\cancel{8}^{1}}{\\cancel{15}_{5}} \\cdot \\frac{\\cancel{9}^{3}}{\\cancel{16}_{2}}", note: "Shrink 8 and 16 by 8 (→ 1 and 2), and shrink 9 and 15 by 3 (→ 3 and 5)." },
          { latex: "-\\frac{1 \\cdot 3}{5 \\cdot 2} = -\\frac{3}{10}", note: "Multiply straight across—already fully reduced!" }
        ]
      },
      {
        id: "u2s3-ex2",
        mode: "predict",
        label: "Example 2 — Flipping the Right Fraction in Division",
        promptText: "Divide and reduce:",
        promptLatex: "-\\frac{4}{9} \\div \\frac{2}{3}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, which fraction flips to its reciprocal?",
              options: [
                {
                  label: "The second fraction (divisor): 2/3 flips to 3/2",
                  correct: true,
                  feedback: "Right! Always keep the first fraction (-4/9) and multiply by the reciprocal of the second (3/2)."
                },
                {
                  label: "The first fraction (dividend): −4/9 flips to −9/4",
                  correct: false,
                  feedback: "Flipping the first fraction gives the upside-down answer! Only the divisor (after ÷) flips."
                }
              ]
            },
            latex: "-\\frac{4}{9} \\cdot \\frac{3}{2}",
            annotation: "Rewrite division as multiplication by the reciprocal of 2/3."
          },
          {
            latex: "-\\frac{2}{3} \\cdot \\frac{1}{1} = -\\frac{2}{3}",
            annotation: "Pre-cancel 4 ÷ 2 = 2 and 9 ÷ 3 = 3, then multiply straight across."
          }
        ]
      },
      {
        id: "u2s3-ex3",
        mode: "predict",
        label: "Example 3 — Integer Divided by a Fraction",
        promptText: "Evaluate:",
        promptLatex: "6 \\div \\left(-\\frac{3}{4}\\right)",
        steps: [
          {
            decision: {
              question: "How should you rewrite 6 ÷ (−3/4) before canceling?",
              options: [
                {
                  label: "6/1 · (−4/3)",
                  correct: true,
                  feedback: "Right! Write 6 as 6/1 and flip the divisor −3/4 to −4/3."
                },
                {
                  label: "1/6 · (−3/4)",
                  correct: false,
                  feedback: "Never flip the first number! Keep 6/1 and flip only the divisor −3/4."
                }
              ]
            },
            latex: "\\frac{6}{1} \\cdot \\left(-\\frac{4}{3}\\right) = -\\frac{2}{1} \\cdot \\frac{4}{1}",
            annotation: "Shrink 6 ÷ 3 = 2 diagonally."
          },
          {
            latex: "-8",
            annotation: "Multiply straight across: -(2 · 4)/1 = -8."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Trying to cancel diagonally across a + or − sign",
        wrongLatex: "\\frac{2}{3} + \\frac{3}{5} = \\frac{2}{\\cancel{3}} + \\frac{\\cancel{3}}{5} = \\frac{2}{5}",
        rightLatex: "\\frac{2}{3} + \\frac{3}{5} = \\frac{10}{15} + \\frac{9}{15} = \\frac{19}{15}",
        whyWrong: "Diagonal cancellation ONLY works across multiplication ($\\cdot$). Across addition, you must use a common denominator.",
        numericProof: "Both $\\frac{2}{3} \\approx 0.67$ and $\\frac{3}{5} = 0.60$ are over half, so their sum is $1.27 > 1$, NOT $\\frac{2}{5} = 0.40$!"
      },
      {
        title: "Pre-canceling BEFORE flipping the divisor in division",
        wrongLatex: "\\frac{3}{4} \\div \\frac{4}{5} \\to \\frac{3}{\\cancel{4}} \\div \\frac{\\cancel{4}}{5}",
        rightLatex: "\\frac{3}{4} \\div \\frac{4}{5} = \\frac{3}{4} \\cdot \\frac{5}{4} = \\frac{15}{16}",
        whyWrong: "Once you flip $\\frac{4}{5}$ to $\\frac{5}{4}$, both $4$s are on the BOTTOM—so they multiply to $16$ instead of canceling!",
        numericProof: "$\\frac{3}{4} = 0.75$ and $\\frac{4}{5} = 0.80$; $0.75 \\div 0.80 = 0.9375 = \\frac{15}{16}$, not $\\frac{3}{5} = 0.60$."
      }
    ],

    errorDebugger: {
      id: "u2s3-err1",
      promptLatex: "\\frac{2}{3} + \\frac{3}{5}",
      lines: [
        { latex: "\\frac{2}{3} + \\frac{3}{5}", isError: false },
        { latex: "\\frac{2}{\\cancel{3}} + \\frac{\\cancel{3}}{5}", isError: true },
        { latex: "\\frac{2}{5}", isError: false }
      ],
      diagnoses: [
        { label: "Canceled diagonally across a + sign (pre-cancellation is only legal for multiplication)", correct: true },
        { label: "Forgot to flip 3/5 to its reciprocal", correct: false },
        { label: "Reduced 2/5 incorrectly", correct: false }
      ],
      testValue: { varName: null, value: null, originalResult: "19/15 ≈ 1.27", brokenResult: "2/5 = 0.40", note: "Adding two fractions that are each larger than 1/2 must give more than 1 (19/15), never 2/5!" },
      fixedLatex: "\\frac{10}{15} + \\frac{9}{15} = \\frac{19}{15}"
    },

    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Multiplying & Dividing Fractions",
      bullets: [
        "Division: flip ONLY the second fraction (divisor) into its reciprocal BEFORE canceling.",
        "Pre-cancel shared top-bottom factors ONLY across multiplication ($\\cdot$), NEVER across $+$ or $-$.",
        "Multiply shrunken numerators straight across and denominators straight across."
      ],
      exampleLatex: "-\\frac{4}{9} \\div \\frac{2}{3} = -\\frac{4}{9} \\cdot \\frac{3}{2} = -\\frac{2}{3}"
    }
  };

  LessonsData["U2.S4"] = {
    id: "U2.S4",
    unit: 2,
    title: "Complex Fractions",
    estimatedMinutes: 12,
    prereqs: ["U1.S5", "U2.S2", "U2.S3"],

    whyItMatters:
      "A stacked fraction like $\\dfrac{-3/4}{9/10}$ looks intimidating on paper, yet it appears constantly in unit-rate word problems (like miles per $\\frac{3}{4}$ hour), recipe scaling, and slope calculations in Unit 8. Once you see the big middle bar as an ordinary $\\div$ symbol, every complex fraction turns into a familiar Unit 2 division problem.",

    intuition:
      "Remember from GEMS (Unit 1) that a long fraction bar does two jobs at once: it groups everything on top, groups everything on bottom, and divides top by bottom. So $\\dfrac{-3/4}{9/10}$ is literally just $(-\\frac{3}{4}) \\div (\\frac{9}{10})$. Flip the bottom fraction and pre-cancel: $-\\frac{3}{4} \\cdot \\frac{10}{9} = -\\frac{5}{6}$. What if the top or bottom has addition or subtraction inside it, like $\\dfrac{1/2 + 1/3}{5/6}$? Combine the top into ONE single fraction first ($\\frac{5}{6}$), combine the bottom into ONE single fraction, and THEN rewrite the main bar as multiplication by the reciprocal.",

    keyRule: {
      label: "Main Bar = Divide by the Bottom (Reciprocal)",
      latex: "\\frac{\\;a/b\\;}{c/d} = \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}",
      summary: "Combine any sums or differences above or below the main fraction bar first, then rewrite the main bar as multiplying the top by the reciprocal of the bottom."
    },

    steps: [
      {
        title: "Locate the main (longest) fraction bar",
        body: "Treat the main bar as invisible parentheses separating the entire numerator from the entire denominator."
      },
      {
        title: "Simplify the top to one fraction and the bottom to one fraction",
        body: "If you see addition or subtraction like $\\frac{1}{2} + \\frac{1}{3}$ on top, combine it using LCD first ($\\frac{5}{6}$) before flipping anything."
      },
      {
        title: "Rewrite the main bar as × reciprocal of the bottom",
        body: "Keep the top fraction unchanged, turn the main bar into $\\cdot$, and flip the bottom fraction upside down."
      },
      {
        title: "Pre-cancel diagonally and multiply straight across",
        body: "Shrink any shared top-bottom factors before multiplying, and leave your final answer as a reduced improper fraction."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "Simple vs. Combined Complex Fractions",
      leftTitle: "Single Fractions Top & Bottom",
      rightTitle: "Addition in the Top First",
      steps: [
        { leftLatex: "\\dfrac{-3/4}{9/10}", rightLatex: "\\dfrac{1/2 + 1/3}{5/6}", note: "Check if top and bottom are already single fractions." },
        { leftLatex: "-\\frac{3}{4} \\div \\frac{9}{10} = -\\frac{3}{4} \\cdot \\frac{10}{9}", rightLatex: "\\dfrac{3/6 + 2/6}{5/6} = \\dfrac{5/6}{5/6}", note: "Left: flip bottom right away; Right: combine 1/2 + 1/3 = 5/6 first!" },
        { leftLatex: "-\\frac{1}{2} \\cdot \\frac{5}{3} = -\\frac{5}{6}", rightLatex: "\\frac{5}{6} \\cdot \\frac{6}{5} = 1", note: "Pre-cancel and finish cleanly." }
      ]
    },

    examples: [
      {
        id: "u2s4-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Stacked Rate Fraction)",
        promptText: "Simplify the complex fraction:",
        promptLatex: "\\dfrac{-3/4}{9/10}",
        steps: [
          { latex: "-\\frac{3}{4} \\div \\frac{9}{10} = -\\frac{3}{4} \\cdot \\frac{10}{9}", note: "Rewrite the main bar as multiplication by the reciprocal of 9/10." },
          { latex: "-\\frac{1}{2} \\cdot \\frac{5}{3} = -\\frac{5}{6}", note: "Pre-cancel 3 and 9 (÷3) and 10 and 4 (÷2), then multiply straight across." }
        ]
      },
      {
        id: "u2s4-ex2",
        mode: "predict",
        label: "Example 2 — Combined Numerator Before Flipping",
        promptText: "Simplify completely:",
        promptLatex: "\\dfrac{1/2 + 1/3}{5/6}",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, what MUST you do first in (1/2 + 1/3) / (5/6)?",
              options: [
                {
                  label: "Combine 1/2 + 1/3 into a single fraction (5/6) first",
                  correct: true,
                  feedback: "Right! The main bar groups the entire top, so combine 1/2 + 1/3 = 5/6 before dividing by 5/6."
                },
                {
                  label: "Cancel the 3 in 1/3 with the 6 in 5/6 right away",
                  correct: false,
                  feedback: "Never cancel out of an addition sum! Combine 1/2 + 1/3 first."
                }
              ]
            },
            latex: "\\dfrac{3/6 + 2/6}{5/6} = \\dfrac{5/6}{5/6}",
            annotation: "Use LCD = 6 on the top: 3/6 + 2/6 = 5/6."
          },
          {
            latex: "\\frac{5}{6} \\cdot \\frac{6}{5} = 1",
            annotation: "Multiply by the reciprocal (or notice any nonzero number divided by itself is 1)."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Flipping the TOP fraction instead of the BOTTOM fraction",
        wrongLatex: "\\dfrac{2/3}{5/6} = \\frac{3}{2} \\cdot \\frac{5}{6} = \\frac{5}{4}",
        rightLatex: "\\dfrac{2/3}{5/6} = \\frac{2}{3} \\cdot \\frac{6}{5} = \\frac{4}{5}",
        whyWrong: "The bottom fraction is the divisor—only the bottom flips to its reciprocal.",
        numericProof: "$\\frac{2}{3} \\approx 0.67$ is SMALLER than $\\frac{5}{6} \\approx 0.83$, so their quotient must be $< 1$ ($\\frac{4}{5} = 0.80$), not $> 1$!"
      },
      {
        title: "Flipping pieces individually across a + sign",
        wrongLatex: "\\dfrac{1/2}{1/3 + 1/6} = \\frac{1}{2} \\cdot (3 + 6) = \\frac{9}{2}",
        rightLatex: "\\dfrac{1/2}{1/3 + 1/6} = \\dfrac{1/2}{3/6} = \\dfrac{1/2}{1/2} = 1",
        whyWrong: "The reciprocal of a sum is NOT the sum of reciprocals—always combine the sum into one single fraction first.",
        numericProof: "In the denominator, $\\frac{1}{3} + \\frac{1}{6} = \\frac{1}{2}$, so $\\frac{1/2}{1/2} = 1$, definitely not $4.5$!"
      }
    ],

    errorDebugger: null,
    hasWordScaffold: true,

    refresherCard: {
      title: "Quick Refresher: Complex Fractions",
      bullets: [
        "Combine any $+$ or $-$ inside the top or bottom into ONE single fraction first.",
        "Rewrite the main bar as $\\text{Top} \\cdot (\\text{Reciprocal of Bottom})$.",
        "Pre-cancel diagonally and multiply straight across."
      ],
      exampleLatex: "\\dfrac{1/2 + 1/3}{5/6} = \\dfrac{5/6}{5/6} = 1"
    }
  };

  LessonsData["U2.S5"] = {
    id: "U2.S5",
    unit: 2,
    title: "Signed Decimals & FDP Benchmarks",
    estimatedMinutes: 11,
    prereqs: ["U1.S2", "U1.S3", "U2.S1"],

    whyItMatters:
      "Switching effortlessly between fractions, decimals, and percents (FDP) lets you spot shortcuts everywhere—especially in Unit 6 percent multipliers (turning $0.75$ into $\\frac{3}{4}$ or $1.25$ into $\\frac{5}{4}$ for instant mental division) and checking whether a signed decimal answer makes sense without a calculator.",

    intuition:
      "You do not need long division to recognize the ten workhorse benchmarks of math. Start with quarters ($\\frac{1}{4} = 0.25 = 25\\%$, $\\frac{3}{4} = 0.75 = 75\\%$) and split them in half to get ALL the eighths: half of $0.25$ is $\\frac{1}{8} = 0.125 = 12.5\\%$, so $\\frac{3}{8} = 0.375$, $\\frac{5}{8} = 0.625$, and $\\frac{7}{8} = 0.875$. Fifths are just multiples of $0.20$ ($\\frac{1}{5} = 0.20, \\frac{2}{5} = 0.40, \\frac{3}{5} = 0.60, \\frac{4}{5} = 0.80$), and thirds repeat cleanly ($\\frac{1}{3} = 0.\\overline{3}, \\frac{2}{3} = 0.\\overline{6}$). For signed decimal operations, align decimal points for adding/subtracting and count total decimal places for multiplying.",

    keyRule: {
      label: "Core FDP Benchmark Families",
      latex: "\\frac{1}{8}=0.125,\\quad \\frac{1}{5}=0.2,\\quad \\frac{1}{4}=0.25,\\quad \\frac{1}{3}=0.\\overline{3},\\quad \\frac{3}{8}=0.375,\\quad \\frac{5}{8}=0.625,\\quad \\frac{7}{8}=0.875",
      summary: "Memorize halves, quarters, fifths, thirds, and eighths cold—and convert messy decimals to clean fractions whenever dividing mentally."
    },

    steps: [
      {
        title: "Build eighths by stepping by 0.125",
        body: "Half of $\\frac{1}{4}$ ($0.25$) is $\\frac{1}{8} = 0.125$. Add $0.25$ each step to get $\\frac{3}{8} = 0.375$, $\\frac{5}{8} = 0.625$, and $\\frac{7}{8} = 0.875$."
      },
      {
        title: "Line up decimal points for signed addition & subtraction",
        body: "Pad trailing zeros so lengths match (write $4.2 - 6.75$ as $4.20 - 6.75$), then apply Unit 1 sign rules: $-(6.75 - 4.20) = -2.55$."
      },
      {
        title: "Count total decimal places when multiplying",
        body: "Ignore decimals to multiply the integers, then place the decimal point using the TOTAL number of digits after the decimal in both factors: $(-0.4)(0.15) \\to -(4 \\cdot 15) = -60 \\to -0.060 = -0.06$."
      },
      {
        title: "Shift the decimal point equally when dividing by a decimal",
        body: "Multiply top and bottom by $10$ or $100$ to make the divisor a whole number: $\\frac{-3.6}{0.4} = \\frac{-36}{4} = -9$."
      }
    ],

    microLabId: null,
    contrastCard: {
      title: "FDP Benchmark Quick-Lookup Grid",
      leftTitle: "Quarters & Eighths (Halving Pattern)",
      rightTitle: "Fifths & Thirds",
      steps: [
        { leftLatex: "\\frac{1}{4} = 0.25 = 25\\%, \\quad \\frac{1}{8} = 0.125 = 12.5\\%", rightLatex: "\\frac{1}{5} = 0.20 = 20\\%, \\quad \\frac{2}{5} = 0.40 = 40\\%", note: "Eighths are simply half of quarters; fifths count by 0.20." },
        { leftLatex: "\\frac{3}{8} = 0.375 = 37.5\\%, \\quad \\frac{5}{8} = 0.625 = 62.5\\%", rightLatex: "\\frac{3}{5} = 0.60 = 60\\%, \\quad \\frac{4}{5} = 0.80 = 80\\%", note: "Notice 3/8 is 0.125 above 1/4, and 5/8 is 0.125 above 1/2." },
        { leftLatex: "\\frac{3}{4} = 0.75 = 75\\%, \\quad \\frac{7}{8} = 0.875 = 87.5\\%", rightLatex: "\\frac{1}{3} = 0.\\overline{3} \\approx 33.3\\%, \\quad \\frac{2}{3} = 0.\\overline{6} \\approx 66.7\\%", note: "7/8 is just 0.125 below 1 whole." }
      ]
    },

    examples: [
      {
        id: "u2s5-ex1",
        mode: "annotated",
        label: "Example 1 — Clean Walk-Through (Signed Decimal Division)",
        promptText: "Evaluate without a calculator:",
        promptLatex: "\\frac{-4.8}{0.06}",
        steps: [
          { latex: "\\frac{-4.8 \\times 100}{0.06 \\times 100} = \\frac{-480}{6}", note: "Multiply top and bottom by 100 to clear two decimal places from the divisor 0.06." },
          { latex: "-80", note: "Divide integers cleanly: -480 ÷ 6 = -80." }
        ]
      },
      {
        id: "u2s5-ex2",
        mode: "predict",
        label: "Example 2 — Decimal Multiplication Place-Value Trap",
        promptText: "Evaluate:",
        promptLatex: "(-0.3)(-0.2)",
        steps: [
          {
            decision: {
              question: "Before revealing Step 1, how many digits sit after the decimal point in (−0.3)(−0.2)?",
              options: [
                {
                  label: "1 decimal place, giving +0.6",
                  correct: false,
                  feedback: "Count BOTH factors: 0.3 has 1 decimal place and 0.2 has 1 decimal place → 1 + 1 = 2 decimal places total (+0.06)!"
                },
                {
                  label: "2 decimal places total, giving +0.06",
                  correct: true,
                  feedback: "Right! 3/10 × 2/10 = 6/100 = 0.06, and negative times negative is positive."
                }
              ]
            },
            latex: "(-0.3)(-0.2) = +0.06",
            annotation: "Two negatives give positive; 1 + 1 = 2 decimal places puts 6 in the hundredths spot."
          }
        ]
      }
    ],

    traps: [
      {
        title: "Misplacing the decimal in products like (0.3)(0.2)",
        wrongLatex: "(0.3)(0.2) = 0.6",
        rightLatex: "(0.3)(0.2) = 0.06",
        whyWrong: "Multiplying tenths by tenths produces HUNDREDTHS—always add the decimal places of both factors ($1 + 1 = 2$).",
        numericProof: "Rewrite as fractions: $\\frac{3}{10} \\cdot \\frac{2}{10} = \\frac{6}{100} = 0.06$ (definitely not $\\frac{6}{10} = 0.6$!)."
      },
      {
        title: "Rounding 1/3 or 2/3 carelessly when exact fractions are cleaner",
        wrongLatex: "\\frac{5}{8} = 0.58 \\quad \\text{or} \\quad \\frac{1}{8} = 0.18",
        rightLatex: "\\frac{5}{8} = 0.625 \\quad \\text{and} \\quad \\frac{1}{8} = 0.125",
        whyWrong: "Never mash numerator and denominator digits together into a decimal! Eighths step by $0.125$.",
        numericProof: "$\\frac{5}{8} = \\frac{4}{8} + \\frac{1}{8} = 0.5 + 0.125 = 0.625$."
      }
    ],

    errorDebugger: null,
    hasWordScaffold: false,

    refresherCard: {
      title: "Quick Refresher: Signed Decimals & FDP Benchmarks",
      bullets: [
        "Eighths step by $0.125$: $\\frac{1}{8}=0.125$, $\\frac{3}{8}=0.375$, $\\frac{5}{8}=0.625$, $\\frac{7}{8}=0.875$.",
        "Multiplying decimals: ADD the count of decimal places from both factors ($0.3 \\times 0.2 = 0.06$).",
        "Dividing by a decimal: shift top and bottom by the same power of $10$ until the divisor is a whole number."
      ],
      exampleLatex: "\\frac{-4.8}{0.06} = \\frac{-480}{6} = -80"
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
