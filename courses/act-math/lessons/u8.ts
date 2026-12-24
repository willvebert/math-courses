/** Unit 8 lessons: nonroutine multi-step synthesis chains and the hard-question playbook. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U8_LESSONS: Record<string, Lesson> = {
  "U8.S1": lesson({
    id: "U8.S1",
    minutes: 12,
    why: r`Late-test synthesis problems combine two or three familiar skills — such as ratio, percent and area, or digit constraints — inside one compact story. They look intimidating at first glance, yet break down cleanly when you run Ask · Pull · Build · Check and guard against stopping at a middle value.`,
    intuition: r`Nonroutine ACT problems rarely require advanced formulas; they test whether you can chain ordinary steps in order without losing sight of the final target. When a problem restricts integers or digits to a small domain, an organized list beats blind guessing every time: fix the strongest constraint first, list the handful of candidates, and filter by the second constraint. In multi-step chains, box your Ask target at the top so an intermediate value (like the original area or the scale constant k) never fools you into stopping early.`,
    rule: {
      label: "Chain cleanly, filter constraints, answer the final target",
      summary: "Box the final Ask target first, chain one clean step at a time, organize small-domain constraint puzzles into a short list, and verify you did not pick an intermediate value."
    },
    steps: [
      ["Ask and box the final target", "Underline the exact final quantity asked in the last sentence — it is almost always one step past the first unknown you solve."],
      ["Pull every constraint and link", "List given ratios, percents, geometric relations and integer bounds separately before computing."],
      ["Build the chain or organized candidate list", "For multi-step problems, carry exact values forward; for digit/integer puzzles, list every candidate matching the strictest rule first."],
      ["Check against every condition in the story", "Verify your final number satisfies every constraint and is NOT an intermediate step."]
    ],
    ex: [
      [
        "Multi-step chain combining ratio, perimeter, percent and area",
        r`A rectangular patio has a length-to-width ratio of $3:2$ and a perimeter of $40\text{ ft}$. If the length is then increased by $20\%$ while the width stays unchanged, what is the new area, in square feet?`,
        [
          [r`Ask: the NEW area in square feet after the $20\%$ length increase.`],
          ["Pull: $L = 3k$, $W = 2k$, perimeter $2(L + W) = 40$, new length $= 1.20L$."],
          ["Build and solve for $k$, then find original dimensions and new area.", r`2(3k + 2k) = 40 \Rightarrow 10k = 40 \Rightarrow k = 4 \implies L = 12,\ W = 8`],
          [r`Increase length by $20\%$ and multiply by width (check: $96 \times 1.20 = 115.2$).`, r`L_{\text{new}} = 12(1.20) = 14.4 \implies A_{\text{new}} = 14.4 \cdot 8 = 115.2\text{ ft}^2`]
        ]
      ],
      [
        "Counting valid two-digit integers under two constraints",
        r`How many positive two-digit integers have digits that sum to $9$ and are divisible by $4$?`,
        [
          ["Ask: count of valid two-digit integers."],
          ["List all two-digit numbers whose digits add to 9 (strictest small domain).", r`18,\ 27,\ 36,\ 45,\ 54,\ 63,\ 72,\ 81,\ 90`],
          [r`Filter by divisibility by 4: only $36 = 4 \cdot 9$ and $72 = 4 \cdot 18$ survive.`],
          ["Count the survivors and check: exactly $2$ integers."]
        ]
      ]
    ],
    traps: [
      ["Stopping at an intermediate value", r`In the patio chain, finding the original area $12 \times 8 = 96$ (or $k = 4$) and picking it skips the final $+20\%$ step.`, r`\text{original area } = 96`, r`\text{new area } = 96(1.20) = 115.2`],
      ["Missing a valid case in a constraint puzzle", r`Guessing randomly instead of listing all 9 digit-sum pairs risks missing either 36 or 72.`, r`\text{only } 36 \text{ found (count 1)}`, r`36 \text{ and } 72 \text{ (count 2)}`]
    ],
    dbg: {
      prompt: "A square has perimeter 24 cm. Each side is then increased by 50%. Find the new area. Find the first line that goes wrong.",
      lines: [r`\text{Side } s = \frac{24}{4} = 6\text{ cm}`, r`\text{Original area } = 6^2 = 36\text{ cm}^2`, r`\text{Increase area by } 50\%:\ 36(1.5) = 54\text{ cm}^2`],
      err: 2,
      reasons: ["Increasing EACH side by 50% (k = 1.5) multiplies area by k² = 1.5² = 2.25, giving 9² = 81 cm², not 54 cm².", "The original side length is 24 / 2 = 12 cm.", "Increasing 6 by 50% gives 7.5 cm."],
      counter: "The new side length is 6(1.5) = 9 cm, and a 9×9 square has area 81 cm², not 54 cm².",
      fixed: r`s_{\text{new}} = 6(1.5) = 9\text{ cm} \implies A_{\text{new}} = 9^2 = 81\text{ cm}^2`
    },
    contrast: [
      "Intermediate answer vs. final Ask target",
      "Stopped early: original area",
      r`L = 12,\ W = 8 \implies A = 96`,
      "True intermediate value, often planted as a tempting distractor among the four choices.",
      "Finished the chain: new area",
      r`L_{\text{new}} = 14.4 \implies A_{\text{new}} = 115.2`,
      "Applies every step requested in the last sentence before selecting an answer."
    ],
    prereqs: ["U2.S4", "U3.S2", "U1.S6"]
  }),

  "U8.S2": lesson({
    id: "U8.S2",
    minutes: 10,
    why: r`The last ten questions on the Enhanced ACT have the most reading and take the most time. Three habits protect the points you can earn: a 10-second triage check, rough estimates of size, and a pace review after each mock. They keep you from spending three minutes on one question.`,
    intuition: r`Every scored question on the ACT is worth the same one raw point, whether it is question 4 or question 44. If you spend 190 seconds on one late question and still miss it, you lose the time for about three questions you could solve.

**Triage** means deciding what to do with a question before you work on it. In the first ten seconds of a hard question, choose one of three moves:

(1) Solve now if you see a clear route.

(2) Mark and move if you know the method but it looks slow.

(3) If it is in a weak topic outside your attempt plan, eliminate choices by size or parity (even or odd) and guess now.

After every mock, check your Pace Radar to see where you lost time.`,
    rule: {
      label: "10-second triage, estimation and pace discipline",
      latex: r`\text{Position budgets: Q1–14 } \approx 50\text{ s},\quad \text{Q15–28 } \approx 65\text{ s},\quad \text{Q29–45 } \approx 80\text{ s}`,
      summary: "Decide solve, mark, or guess-now within 10 seconds, never spend over 2× budget without marking, use rough estimation on 'closest to' items, and bubble every blank before time ends."
    },
    steps: [
      ["Run a 10-second triage check", "If you see the path within 10 seconds, solve it. If you know the method but it is slow, mark it and return. If you are stuck on a weak late topic, eliminate choices and guess now."],
      ["Estimate by magnitude on 'closest to' items", "Round messy decimals to one digit and cross off the choices that are impossible."],
      ["Pick the fastest route (mental, back-solve, or calculator)", "Do not open the calculator for arithmetic you can estimate mentally."],
      ["Audit every finished mock with Pace Radar", "Flag the two items with the largest over-budget time losses — especially slow wrong answers — and adjust your next attempt plan."]
    ],
    ex: [
      [
        "Magnitude estimation to beat a time trap",
        r`The value of $\dfrac{4.92 \times 19.8}{0.49}$ is closest to which of the following: A) $20$, B) $50$, C) $200$, D) $400$?`,
        [
          [r`Round each number to one digit: $4.92 \approx 5$, $19.8 \approx 20$, $0.49 \approx 0.5$.`, r`\frac{5 \times 20}{0.5} = \frac{100}{0.5} = 200`],
          ["Choices are far apart (factor of 2 or more), so pick C ($200$) immediately without touching the calculator."]
        ]
      ],
      [
        "Late-ramp triage with 6 minutes left",
        r`You have $6$ minutes left and $4$ questions remaining: Q38 (a dense 3D geometry setup in a weak topic), Q40 (a standard two-way probability table), Q42 (a linear system asking for $x + y$), and Q44 (a matrix puzzle). What is the best triage order?`,
        [
          ["Harvest the two high-confidence items first: Q40 and Q42 (~2.5 minutes total for 2 likely raw points)."],
          ["Spend remaining time on whichever of Q38 or Q44 has choices that are easier to eliminate, and fill in a bubble on every remaining item with 60–90 seconds left."]
        ]
      ]
    ],
    traps: [
      ["Sinking 3+ minutes into one stubborn question", r`Spending $210\text{ s}$ on one hard question you miss loses the time for three 65-second questions you could have solved.`, r`1 \text{ miss in } 210\text{ s} = 0\text{ pts}`, r`\text{skip at } 20\text{ s} \to 3\text{ hits in } 190\text{ s} = 3\text{ pts}`],
      ["Opening the calculator when mental estimation is faster", r`Typing $\frac{4.92 \times 19.8}{0.49}$ takes longer than $\frac{5 \times 20}{0.5} = 200$ when choices are 20, 50, 200, 400.`, r`\text{type all 12 digits}`, r`\frac{5 \cdot 20}{0.5} = 200`],
      ["Stopping at an intermediate step under clock pressure", r`Rushing the final 2 minutes makes it easy to pick $x$ instead of $3x + 1$. Always re-read the last five words before bubbling.`, r`x = 5`, r`3x + 1 = 16`]
    ],
    dbg: {
      prompt: "With 5 minutes left and Q37–Q45 untouched, a student spends 4 minutes grinding Q37 by hand, gets it wrong, and leaves Q40–Q45 blank. Find the first line that goes wrong.",
      lines: ["~Notice Q37 is an unfamiliar 4-step problem and commit to finishing it first", "~Spend 4 minutes testing algebra on Q37", "~Run out of time and leave Q40–Q45 blank"],
      err: 0,
      reasons: ["Spending 4 minutes on one unfamiliar problem instead of marking it and harvesting easier items violates triage and destroys expected score.", "You should always solve every question strictly in numerical order 1 through 45.", "Leaving blanks earns partial credit on the ACT."],
      counter: "Guessing Q37 in 15 seconds leaves 4:45 to solve 3 easier items (+3 points) and bubble the other 5 (+1.25 expected points) = +4.25 points vs. 0 points.",
      fixed: r`\text{Mark/guess Q37 in 15 s} \implies \text{solve easier items and bubble every blank}`
    },
    prereqs: ["U8.S1", "U0.S1"]
  })
};
