/**
 * "Break Down This Word Problem" for the story questions in 5.5, 6.5, 8.6 and 9.5.
 *
 * Built from the finished question, so the frozen generators and their random numbers are untouched. The phone shows the
 * target, the roles and the trial question, so those never hold the equation or the answer. Only `mathPiece` and the
 * translation (steps 2 and 4, which count as help) may.
 */
import type { WordScaffold } from "@vdm/contracts";
import type { RawProblem } from "./v1-core.js";

type Parts = Pick<WordScaffold, "targetPrompt" | "targetQuantity" | "cluePhrases" | "varPrompt" | "varOptions" | "concreteCheck" | "translationSteps" | "modelLatex" | "sanityQuestion" | "sanityAnswer"> &
  Partial<Pick<WordScaffold, "targetUnits" | "unitTrapCheck">>;

const build = (p: Parts): WordScaffold => ({
  targetUnits: "",
  noisePhrases: [],
  unitTrapCheck: "",
  ...p,
  modelCanonical: p.modelLatex,
  unitLabel: p.targetUnits ?? ""
});
const words = (s: string) => `\\text{${s}}`;
const CHECK = "If so, your answer fits the story. If not, check your steps.";

/** 5.5: a limit, and whether the limit itself is allowed. */
function boundary(raw: RawProblem): WordScaffold | null {
  const m = /^([a-z]) (<=|>=|<|>) (\d+)$/.exec(raw.answer.canonical);
  const phrase = /“([^}]+?) \}/.exec(raw.promptLatex ?? "")?.[1];
  if (!m || !phrase) return null;
  const [, v, op, limit] = m as unknown as [string, string, "<=" | ">=" | "<" | ">", string];
  const L = Number(limit);
  // The words as the story prints them: “must exceed 52”, “at most $70”.
  const quoted = (new RegExp(`(?:${phrase}|exceed) \\$?${limit}`).exec(raw.promptText)?.[0] ?? `${phrase} ${limit}`).replace("$", "\\$");
  const tex = { "<=": "\\le", ">=": "\\ge", "<": "<", ">": ">" }[op];
  const meaning = { "<=": `${L} or any smaller number`, ">=": `${L} or any larger number`, "<": `any number below ${L}`, ">": `any number above ${L}` }[op];
  const step = L >= 100 ? 20 : L >= 40 ? 10 : L >= 20 ? 5 : 2;
  const low = L - step;
  const high = L + step;
  const lowFits = op === "<=" || op === "<";
  return build({
    targetPrompt: `Find an inequality for $${v}$. You don't need one number. You need every value of $${v}$ that fits the story.`,
    targetQuantity: `an inequality for $${v}$`,
    cluePhrases: [{ text: quoted, role: "limit", mathPiece: words(meaning) }],
    varPrompt: `What does $${v}$ stand for?`,
    varOptions: [
      { label: "The amount that can change", correct: true },
      { label: `The limit, ${L}`, correct: false }
    ],
    concreteCheck: { prompt: `Try two values. Does ${low} fit the story? Does ${high}?`, answer: `${low}: ${lowFits ? "yes" : "no"}. ${high}: ${lowFits ? "no" : "yes"}. Your inequality should agree with both.` },
    translationSteps: [
      { english: "The amount that can change", mathLatex: v },
      { english: quoted, mathLatex: `${tex} ${L}` }
    ],
    modelLatex: `${v} ${tex} ${L}`,
    sanityQuestion: `Does the story allow exactly ${L}? Does your inequality?`,
    sanityAnswer: "The two answers must match. If they don't, check whether your symbol needs the line under it."
  });
}

const money = (n: string | number) => `\\$${n}`;

function percentChange(raw: RawProblem): WordScaffold | null {
  const m = /from (\$?)(\d+)(?: (cm|kg))? to \$?(\d+)/.exec(raw.promptText);
  const dir = /percent (increase|decrease)/.exec(raw.promptText)?.[1];
  if (!m || !dir) return null;
  const [, dollar, a, unit, b] = m;
  const old = Number(a);
  const now = Number(b);
  const say = (n: number) => (dollar ? money(n) : unit ? `${n} ${unit}` : String(n));
  const up = dir === "increase";
  // 10% of the start, unless that number is also the answer.
  const part = String(old / 10) === raw.answer.canonical ? old / 2 : old / 10;
  const trial = old + (up ? part : -part);
  const diff = up ? `${now} - ${old}` : `${old} - ${now}`;
  return build({
    targetPrompt: `Find the percent ${dir}, not the new amount.`,
    targetQuantity: `the percent ${dir}`,
    targetUnits: "percent",
    cluePhrases: [
      { text: `from ${say(old)}`, role: "starting amount", mathPiece: String(old) },
      { text: `to ${say(now)}`, role: "new amount", mathPiece: String(now) }
    ],
    varPrompt: "What is the change compared with?",
    varOptions: [
      { label: "The starting amount", correct: true },
      { label: "The new amount", correct: false }
    ],
    concreteCheck: { prompt: `Try an easier change. If ${say(old)} became ${say(trial)}, what would the percent ${dir} be?`, answer: `The change is ${say(part)} out of ${say(old)}. That is ${(100 * part) / old}%.` },
    translationSteps: [
      { english: "The amount of change", mathLatex: diff },
      { english: "compared with the start", mathLatex: `\\frac{${diff}}{${old}}` },
      { english: "as a percent", mathLatex: "\\times 100" }
    ],
    modelLatex: `\\frac{${diff}}{${old}} \\times 100`,
    sanityQuestion: `Take your percent of ${say(old)} and ${up ? "add it to" : "subtract it from"} ${say(old)}. Do you get ${say(now)}?`,
    sanityAnswer: CHECK
  });
}

function reversePercent(raw: RawProblem): WordScaffold | null {
  const m = /After a (\d+)% discount, (.+) costs \$(\d+)/.exec(raw.promptText);
  if (!m) return null;
  const r = Number(m[1]);
  const item = m[2]!;
  const sale = m[3]!;
  const kept = (100 - r) / 100;
  // Below every price in the bank, so it is never the answer, and it keeps whole dollars.
  const trial = 20;
  return build({
    targetPrompt: "Find the price before the discount.",
    targetQuantity: "the original price",
    targetUnits: "dollars",
    cluePhrases: [
      { text: `${r}% discount`, role: "part taken off", mathPiece: `100\\% - ${r}\\%` },
      { text: `costs ${money(sale)}`, role: "price after the discount", mathPiece: `= ${sale}` }
    ],
    varPrompt: "What does $P$ stand for?",
    varOptions: [
      { label: "The original price, in dollars", correct: true },
      { label: "The sale price, in dollars", correct: false }
    ],
    concreteCheck: { prompt: `Try $P = ${trial}$. Would the sale price be ${money(sale)}?`, answer: `No. ${r}% of ${money(trial)} is ${money((trial * r) / 100)}, so the sale price would be ${money((trial * (100 - r)) / 100)}.` },
    translationSteps: [
      { english: "The part of the original price you still pay", mathLatex: `${kept}P` },
      { english: `is ${money(sale)}`, mathLatex: `= ${sale}` }
    ],
    modelLatex: `${kept}P = ${sale}`,
    sanityQuestion: `Take ${r}% off your price for ${item}. Do you get ${money(sale)}?`,
    sanityAnswer: CHECK,
    unitTrapCheck: `Take ${r}% of the original price, not of ${money(sale)}.`
  });
}

function multiplier(raw: RawProblem): WordScaffold | null {
  const m = /^([-+])(\d+)\\%/.exec(raw.promptLatex ?? "");
  if (!m) return null;
  const down = m[1] === "-";
  const r = Number(m[2]);
  return build({
    targetPrompt: "Find an expression for the whole new amount, not just the change.",
    targetQuantity: "the new amount, written with $p$",
    targetUnits: "dollars",
    cluePhrases: [
      { text: "p dollars", role: "starting amount", mathPiece: "p" },
      { text: `${r}%`, role: down ? "part taken off" : "part added", mathPiece: `${r}\\% \\text{ of } p` }
    ],
    varPrompt: "What does $p$ stand for?",
    varOptions: [
      { label: "The starting amount, in dollars", correct: true },
      { label: "The new amount, in dollars", correct: false }
    ],
    concreteCheck: { prompt: "Try $p = 200$. What is the new amount?", answer: `${r}% of ${money(200)} is ${money(2 * r)}, so the new amount is ${money(down ? 200 - 2 * r : 200 + 2 * r)}.` },
    translationSteps: [
      { english: "The starting amount", mathLatex: "p" },
      { english: `${down ? "take away" : "add"} ${r}% of it`, mathLatex: `${down ? "-" : "+"} \\frac{${r}}{100}p` }
    ],
    modelLatex: `p ${down ? "-" : "+"} \\frac{${r}}{100}p`,
    sanityQuestion: "Put $p = 200$ into your choice. Do you get the new amount from step 3?",
    sanityAnswer: CHECK
  });
}

/** 8.6: what a number in V = b - mt means. */
function tank(raw: RawProblem): WordScaffold | null {
  const m = /V = (\d+) - (\d+)t\. What does (-?\d+) represent/.exec(raw.promptText);
  if (!m) return null;
  const [, start, rate, asked] = m as unknown as [string, string, string, string];
  return build({
    targetPrompt: `Find what ${asked} tells you about the tank.`,
    targetQuantity: `the meaning of ${asked}`,
    cluePhrases: [
      { text: start, role: "the number without $t$", mathPiece: words("gallons when ") + "t = 0" },
      { text: `-${rate}t`, role: "the part with $t$", mathPiece: words("change after ") + "t" + words(" minutes") }
    ],
    varPrompt: "What do $t$ and $V$ stand for?",
    varOptions: [
      { label: "$t$ = minutes, $V$ = gallons in the tank", correct: true },
      { label: "$t$ = gallons, $V$ = minutes", correct: false }
    ],
    concreteCheck: { prompt: "How much water is in the tank at $t = 2$?", answer: `$${start} - ${rate}(2) = ${Number(start) - 2 * Number(rate)}$ gallons.` },
    translationSteps: [
      { english: "Gallons at the start", mathLatex: start },
      { english: "plus the change per minute, times the minutes", mathLatex: `+ (-${rate})t` }
    ],
    modelLatex: `V = ${start} + (-${rate})t`,
    sanityQuestion: "Compare $t = 0$ with $t = 1$. Does your choice match what the tank does?",
    sanityAnswer: "If so, your choice fits the model. If not, check which part of the equation the question names."
  });
}

/** 9.5: the score that brings a mean to its target. */
function missingScore(raw: RawProblem): WordScaffold | null {
  const m = /scores are (\d+), (\d+), and (\d+)\. What score x on the 4th quiz gives a mean of (\d+)/.exec(raw.promptText);
  if (!m) return null;
  const [a, b, c, mean] = m.slice(1).map(Number) as [number, number, number, number];
  const sum = a + b + c;
  // Two points off the target mean, so the trial works out to a whole number and is never the answer.
  const trial = 4 * (mean - 2) - sum;
  return build({
    targetPrompt: "Find the score on the 4th quiz.",
    targetQuantity: "the 4th quiz score $x$",
    targetUnits: "points",
    cluePhrases: [
      { text: "first three quiz scores", role: "scores you know", mathPiece: `${a} + ${b} + ${c}` },
      { text: "score x on the 4th quiz", role: "score to find", mathPiece: "+ x" },
      { text: `mean of ${mean}`, role: "target for all four quizzes", mathPiece: `\\frac{${words("total")}}{4} = ${mean}` }
    ],
    varPrompt: "What does $x$ stand for?",
    varOptions: [
      { label: "The score on the 4th quiz", correct: true },
      { label: "The mean of all four quizzes", correct: false }
    ],
    concreteCheck: { prompt: `Try $x = ${trial}$. Is the mean ${mean}?`, answer: `No. The total is ${sum + trial}, and $${sum + trial} \\div 4 = ${mean - 2}$.` },
    translationSteps: [
      { english: "The total of the four scores", mathLatex: `${a} + ${b} + ${c} + x` },
      { english: `divided by 4 is ${mean}`, mathLatex: `\\frac{${words("total")}}{4} = ${mean}` }
    ],
    modelLatex: `\\frac{${a} + ${b} + ${c} + x}{4} = ${mean}`,
    sanityQuestion: `Add your score to the other three and divide by 4. Do you get ${mean}?`,
    sanityAnswer: CHECK
  });
}

export function breakdownFor(skillId: string, raw: RawProblem): WordScaffold | null {
  if (skillId === "U5.S5") return boundary(raw);
  if (skillId === "U6.S5") return raw.variant === "pct_change" ? percentChange(raw) : raw.variant === "reverse_pct" ? reversePercent(raw) : multiplier(raw);
  if (skillId === "U8.S6") return tank(raw);
  if (skillId === "U9.S5" && raw.variant === "missing_mean") return missingScore(raw);
  return null;
}
