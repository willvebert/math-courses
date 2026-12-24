/** Unit 8 generators: nonroutine multi-step reasoning, and the hard-question playbook (strategy items). */
import { tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, readItem, textDraft } from "./build.ts";
import { exact } from "./util.ts";

/* ---------- U8.S1 · nonroutine reasoning: constraints, structure, multi-step chains (word scaffold + faded steps) ---------- */

const digitKey = (s: number): number => (s <= 9 ? s : 19 - s);
const s1Dig = { plus: (q: any) => digitKey(q.s) + 1, minus: (q: any) => digitKey(q.s) - 1, raw: (q: any) => q.s, nine: () => 9, half: (q: any) => exact(q.s, 2) };
const s1Pair = { smaller: (q: any) => q.x, sum: (q: any) => q.x + q.y, avg: (q: any) => exact(q.x + q.y, 2), gap: (q: any) => q.y - q.x };
const areaKey = (p: number): number => 2 * p + (p * p) / 100;
const s1Area = { same: (q: any) => q.p, twice: (q: any) => 2 * q.p, total: (q: any) => 100 + areaKey(q.p), sqOnly: (q: any) => (q.p * q.p) / 100 };
const s1Leave = { k: (q: any) => q.k, boys: (q: any) => q.a * q.m, remain: (q: any) => (q.a + q.b) * q.m - q.k, m: (q: any) => q.m, girls: (q: any) => q.b * q.m };
const s1Code = { all: (q: any) => q.n * (q.n - 1) * (q.n - 2), repeats: (q: any) => 2 * q.n * q.n, noThird: (q: any) => 2 * (q.n - 1), cube: (q: any) => q.n ** 3 };

export const u8s1: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ s: rng.int(4, 16) }), (q) => {
        const key = digitKey(q.s);
        return numDraft({
          variant: "digits", level: 5, steps: 3, closer: "howmany", key, params: q, errs: s1Dig, fade: true,
          specs: [
            { why: "plus", tag: "answered_intermediate_value", trace: "Allowed a tens digit of 0, which is not a two-digit number.", recipe: "off-by-one" },
            { why: "minus", tag: "answered_intermediate_value", trace: "Left out the case where the units digit is 0.", recipe: "sign-slip" },
            { why: "raw", tag: "answered_intermediate_value", trace: "Used the digit sum itself as the count, ignoring that digits cannot exceed 9.", recipe: "read-input" },
            { why: "nine", tag: "wrong_target_quantity", trace: "Assumed every tens digit from 1 to 9 works.", recipe: "overgeneralize" },
            { why: "half", tag: "wrong_target_quantity", trace: "Counted each pair of digits only once, ignoring order.", recipe: "rule-almost-right" }
          ],
          stem: `How many positive two-digit integers have digits that add up to ${q.s}?`,
          solution: [
            { annotation: `The tens digit $t$ runs from 1 to 9, and the units digit is $${q.s} - t$, which must be between 0 and 9.` },
            { latex: q.s <= 9 ? `t = 1, 2, \\dots, ${q.s}` : `t = ${q.s - 9}, \\dots, 9`, annotation: q.s <= 9 ? `The units digit stays 0 or more only while $t \\le ${q.s}$.` : `The units digit stays 9 or less only when $t \\ge ${q.s - 9}$.` },
            { latex: `${key}`, annotation: "Count the values of $t$ that work." }
          ],
          hints: ["Write the number as tens digit and units digit, and list what each can be."],
          scaffold: {
            target: "the count of two-digit numbers with a given digit sum", units: "numbers",
            clues: [{ text: "two-digit", role: "tens digit is 1 to 9", math: "1 \\le t \\le 9" }, { text: `digits add up to ${q.s}`, role: "constraint", math: `t + u = ${q.s}` }],
            variable: { good: "$t$ = tens digit, $u$ = units digit", bad: "$t$ = the number itself" },
            anchor: { prompt: `Is 1${q.s <= 10 ? q.s - 1 : "9"} a candidate? Check the digit sum.`, answer: q.s <= 10 ? "yes" : "no" },
            translation: [{ english: "digits add up to", math: `t + u = ${q.s}` }, { english: "units digit is a single digit", math: "0 \\le u \\le 9" }],
            model: { canonical: `t+u=${q.s}`, latex: `t + u = ${q.s}` }, sanity: { q: "Can the tens digit be 0?", a: "no" }
          }
        });
      }, { s: 9 });
    }
    if (which === 1) {
      return attempt(() => ({ x: rng.int(2, 9), y: rng.int(3, 14) }), (q) => {
        if (q.y <= q.x + 1) return null;
        const S = q.x + q.y, P = q.x * q.y;
        return numDraft({
          variant: "pair", level: 3, steps: 3, closer: "value", key: q.y, params: q, errs: s1Pair, fade: true,
          specs: [
            { why: "smaller", tag: "wrong_target_quantity", trace: "Reported the smaller integer.", recipe: "wrong-side" },
            { why: "sum", tag: "answered_intermediate_value", trace: "Reported the sum of the two integers.", recipe: "stop-early" },
            { why: "avg", tag: "wrong_target_quantity", trace: "Assumed the two integers are equal and split the sum.", recipe: "overgeneralize" },
            { why: "gap", tag: "wrong_target_quantity", trace: "Reported the difference between the integers.", recipe: "wrong-operation" }
          ],
          stem: `The sum of two positive integers is ${S}, and their product is ${P}. What is the value of the larger of the two integers?`,
          solution: [
            { latex: `a + b = ${S}, \\quad ab = ${P}`, annotation: "Write what you know." },
            { annotation: `List the pairs of positive integers that multiply to ${P}, and check which pair adds to ${S}.` },
            { latex: `${q.x} \\cdot ${q.y} = ${P}, \\quad ${q.x} + ${q.y} = ${S}`, annotation: `The integers are ${q.x} and ${q.y}, and the larger is ${q.y}.` }
          ],
          hints: ["List the factor pairs of the product and test their sums."],
          scaffold: {
            target: "the larger of the two integers", units: "",
            clues: [{ text: `sum is ${S}`, role: "constraint 1", math: `a + b = ${S}` }, { text: `product is ${P}`, role: "constraint 2", math: `ab = ${P}` }],
            variable: { good: "$a$ and $b$ = the two integers", bad: `$a$ = ${S}` },
            anchor: { prompt: `What is one pair of positive integers whose product is ${P}?`, answer: `${q.x} and ${q.y}` },
            translation: [{ english: "sum", math: "a+b" }, { english: "product", math: "ab" }],
            model: { canonical: `a*b=${P}`, latex: `ab = ${P},\\ a + b = ${S}` }, sanity: { q: "Does the pair you found satisfy both facts?", a: "yes" }
          }
        });
      }, { x: 4, y: 9 });
    }
    if (which === 2) {
      return attempt(() => ({ p: rng.int(1, 9) * 10 }), (q) => {
        const key = areaKey(q.p);
        return numDraft({
          variant: "areaChain", level: 6, steps: 3, closer: "what", key, params: q, errs: s1Area, fade: true,
          specs: [
            { why: "same", tag: "answered_intermediate_value", trace: "Assumed the area grows by the same percent as the side.", recipe: "overgeneralize" },
            { why: "twice", tag: "answered_intermediate_value", trace: "Doubled the percent increase of the side.", recipe: "missing-term" },
            { why: "total", tag: "wrong_target_quantity", trace: "Reported the new area as a percent of the old area, not the increase.", recipe: "stop-early" },
            { why: "sqOnly", tag: "answered_intermediate_value", trace: "Squared the decimal growth and kept only the extra part.", recipe: "not-powered" }
          ],
          stem: `The side length of a square is increased by ${q.p}%. By what percent is the area of the square increased?`.replace("By what percent", "What percent").replace("What percent is the area of the square increased?", "What is the percent increase in the area of the square?"),
          solution: [
            { latex: `(1 + ${q.p / 100})^2 = ${((100 + q.p) ** 2) / 10000}`, annotation: "The new side is the old side times the growth factor, so the area is multiplied by the factor squared." },
            { latex: `${((100 + q.p) ** 2) / 10000} - 1 = ${(areaKey(q.p)) / 100}`, annotation: "The increase is the new factor minus 1." },
            { latex: `${key}\\%`, annotation: "Write the result as a percent." }
          ],
          hints: ["Pick a side length of 10 and compute both areas."],
          scaffold: {
            target: "the percent increase in the area", units: "percent",
            clues: [{ text: `side increased by ${q.p}%`, role: "growth factor for the side", math: String(1 + q.p / 100) }, { text: "area of the square", role: "side squared", math: "s^2" }],
            variable: { good: "$s$ = the original side length", bad: "$s$ = the original area" },
            anchor: { prompt: `If the original side is 10, what is the new side?`, answer: String(10 + q.p / 10) },
            translation: [{ english: "new side", math: `${1 + q.p / 100}s` }, { english: "new area", math: `(${1 + q.p / 100}s)^2` }],
            model: { canonical: `(1+${q.p / 100})^2-1`, latex: `(1 + ${q.p / 100})^2 - 1` }, sanity: { q: "Is the increase in area bigger than the increase in the side?", a: "yes" }
          }
        });
      }, { p: 20 });
    }
    if (which === 3) {
      return attempt(() => ({ b: rng.int(2, 6), d: rng.int(1, 3), m: rng.int(2, 9) }), (z) => {
        const a = z.b + z.d;
        const q = { a, b: z.b, m: z.m, k: z.m * z.d };
        if (new Set([q.a, q.b]).size < 2) return null;
        const key = (q.a + q.b) * q.m;
        return numDraft({
          variant: "ratioLeave", level: 5, steps: 3, closer: "howmany", key, params: q, errs: s1Leave, fade: true,
          specs: [
            { why: "k", tag: "wrong_target_quantity", trace: "Reported the number of boys who left.", recipe: "read-input" },
            { why: "boys", tag: "answered_intermediate_value", trace: "Reported the original number of boys.", recipe: "stop-early" },
            { why: "remain", tag: "answered_intermediate_value", trace: "Reported the number of students after the boys left.", recipe: "wrong-base" },
            { why: "m", tag: "answered_intermediate_value", trace: "Reported the size of one part of the ratio.", recipe: "wrong-operation" },
            { why: "girls", tag: "wrong_target_quantity", trace: "Reported the number of girls.", recipe: "wrong-side" }
          ],
          stem: `In a class, the ratio of boys to girls is $${q.a} : ${q.b}$. After ${q.k} boys leave the class, the number of boys equals the number of girls. How many students were in the class originally?`,
          solution: [
            { latex: `${q.a}m - ${q.k} = ${q.b}m`, annotation: `Let the numbers of boys and girls be $${q.a}m$ and $${q.b}m$.` },
            { latex: `m = ${q.k} \\div ${q.a - q.b} = ${q.m}`, annotation: "Solve for the size of one part." },
            { latex: `(${q.a} + ${q.b})(${q.m}) = ${key}`, annotation: "The class had $a + b$ parts." }
          ],
          hints: ["Write the boys and girls as multiples of the same unknown."],
          scaffold: {
            target: "the original number of students", units: "students",
            clues: [{ text: `boys to girls is ${q.a} : ${q.b}`, role: "ratio", math: `${q.a}m : ${q.b}m` }, { text: `${q.k} boys leave`, role: "change", math: `${q.a}m - ${q.k}` }, { text: "boys equal girls", role: "equation", math: `${q.a}m - ${q.k} = ${q.b}m` }],
            variable: { good: "$m$ = the size of one part of the ratio", bad: "$m$ = the number of boys who left" },
            anchor: { prompt: "How many boys are there if one part is 1?", answer: String(q.a) },
            translation: [{ english: "boys", math: `${q.a}m` }, { english: "girls", math: `${q.b}m` }, { english: "boys leave and then equal girls", math: `${q.a}m - ${q.k} = ${q.b}m` }],
            model: { canonical: `(${q.a}+${q.b})*m`, latex: `(${q.a} + ${q.b})m` }, sanity: { q: "Are there more boys than girls at the start?", a: "yes" }
          }
        });
      }, { b: 3, d: 2, m: 4 });
    }
    return attempt(() => ({ n: rng.int(5, 8) }), (q) => {
      const key = 2 * (q.n - 1) * (q.n - 2);
      return numDraft({
        variant: "codes", level: 5, steps: 3, closer: "howmany", key, params: q, errs: s1Code, fade: true,
        specs: [
          { why: "all", tag: "answered_intermediate_value", trace: "Ignored the condition on the first letter.", recipe: "missing-term" },
          { why: "repeats", tag: "answered_intermediate_value", trace: "Allowed letters to repeat.", recipe: "overgeneralize" },
          { why: "noThird", tag: "answered_intermediate_value", trace: "Counted only the first two letters.", recipe: "stop-early" },
          { why: "cube", tag: "answered_intermediate_value", trace: "Allowed any letter in every position, with repeats.", recipe: "not-powered" }
        ],
        stem: `A 3-letter code is formed from the first ${q.n} letters of the alphabet, $A$ through $${String.fromCharCode(64 + q.n)}$. No letter can be used more than once in a code, and the first letter of the code must be a vowel. How many different codes are possible?`,
        solution: [
          { latex: `\\text{first letter: } 2 \\text{ choices } (A \\text{ or } E)`, annotation: "Only $A$ and $E$ are vowels among these letters." },
          { latex: `\\text{second: } ${q.n - 1}, \\quad \\text{third: } ${q.n - 2}`, annotation: "Each later letter has one fewer choice." },
          { latex: `2 \\cdot ${q.n - 1} \\cdot ${q.n - 2} = ${key}`, annotation: "Multiply the choices for each position." }
        ],
        hints: ["Fill the restricted position first."],
        scaffold: {
          target: "the number of different codes", units: "codes",
          clues: [{ text: `first ${q.n} letters`, role: "pool", math: String(q.n) }, { text: "no repeats", role: "choices shrink", math: `${q.n - 1}, ${q.n - 2}` }, { text: "first letter a vowel", role: "restriction", math: "2" }],
          variable: { good: "count the choices for each position in turn", bad: "count all codes and subtract" },
          anchor: { prompt: "How many choices are there for the first letter?", answer: "2" },
          translation: [{ english: "first letter a vowel", math: "2" }, { english: "second letter, no repeats", math: String(q.n - 1) }, { english: "third letter", math: String(q.n - 2) }],
          model: { canonical: `2*${q.n - 1}*${q.n - 2}`, latex: `2 \\cdot ${q.n - 1} \\cdot ${q.n - 2}` }, sanity: { q: "Should the answer be smaller than the number of codes with no restriction?", a: "yes" }
        }
      });
    }, { n: 6 });
  },
  verify(p) {
    const { q, variant, key } = readItem(p);
    if (variant === "digits") {
      let c = 0;
      for (let n = 10; n <= 99; n++) if (Math.floor(n / 10) + (n % 10) === q.s) c++;
      return key === c && tracesMatch(p, s1Dig);
    }
    if (variant === "pair") {
      const S = q.x + q.y, P = q.x * q.y;
      let best = 0;
      for (let a = 1; a < S; a++) if (a * (S - a) === P) best = Math.max(best, a, S - a);
      return key === best && tracesMatch(p, s1Pair);
    }
    if (variant === "areaChain") return key === Math.round((((100 + q.p) ** 2) / 100 - 100)) && tracesMatch(p, s1Area);
    if (variant === "ratioLeave") return q.a * q.m - q.k === q.b * q.m && key === (q.a + q.b) * q.m && tracesMatch(p, s1Leave);
    let c = 0;
    const letters = Array.from({ length: q.n }, (_, i) => i);
    const vowel = new Set([0, 4, 8]);
    for (const a of letters) for (const b of letters) for (const d of letters) if (a !== b && b !== d && a !== d && vowel.has(a)) c++;
    return key === c && tracesMatch(p, s1Code);
  }
};

/* ---------- U8.S2 · hard-question playbook: triage, estimation, fastest method ---------- */

const s2Est = {
  shiftUp: (q: any) => (q.p * q.N) / 10,
  shiftDown: (q: any) => exact(q.p * q.N, 1000),
  rest: (q: any) => q.N - (q.p * q.N) / 100,
  noPct: (q: any) => exact(q.N, q.p)
};
const TRI = {
  late: {
    key: "Mark it, fill in a guess, and move on to questions you can finish.",
    keep: "Keep working on it until a method appears, since every question counts the same.",
    blank: "Skip it and leave the bubble blank, because wrong answers lose points.",
    back: "Test each answer choice from the first one down, one at a time."
  },
  last: {
    key: "Fill in a bubble for every blank question before time runs out.",
    blank: "Leave them blank, because wrong answers lose points.",
    check: "Use the remaining time to recheck your first few answers instead.",
    one: "Work one of the blank questions fully and leave the rest blank."
  },
  mid: {
    key: "Start with a middle choice. One test tells you whether to go higher or lower.",
    low: "Start with the smallest choice, since small numbers are easiest to test.",
    high: "Start with the largest choice, since it is the most likely to be wrong and rules itself out.",
    rand: "Pick the choice that looks the most familiar and test only that one."
  }
};
const s2Late = { keep: () => TRI.late.keep, blank: () => TRI.late.blank, back: () => TRI.late.back };
const s2Last = { blank: () => TRI.last.blank, check: () => TRI.last.check, one: () => TRI.last.one };
const s2Mid = { low: () => TRI.mid.low, high: () => TRI.mid.high, rand: () => TRI.mid.rand };
const s2Calc = {
  graph: (q: any) => `Graph $y = ${q.a}x + ${q.b}$ and $y = ${q.c}$ in the calculator and read the intersection.`,
  back: () => "Test each answer choice by substituting it into the equation.",
  guess: () => "Guess a value of $x$ and adjust it until the sides match."
};
const calcKey = (q: any): string => `Solve it by hand: subtract ${q.b} from both sides, then divide by ${q.a}.`;

/** The friendly fraction closest to each percent the estimate question uses. */
const FRIENDLY: Readonly<Record<number, string>> = {
  12: "\\frac{1}{8}", 19: "\\frac{1}{5}", 24: "\\frac{1}{4}", 31: "\\frac{3}{10}", 38: "\\frac{3}{8}", 48: "\\frac{1}{2}", 52: "\\frac{1}{2}", 63: "\\frac{5}{8}", 76: "\\frac{3}{4}"
};

export const u8s2: SkillGen = {
  make(rng) {
    const which = rng.int(0, 4);
    if (which === 0) {
      return attempt(() => ({ p: rng.pick([12, 19, 24, 31, 38, 48, 52, 63, 76]), N: rng.int(8, 40) * 50 }), (q) => {
        const key = (q.p * q.N) / 100;
        if (!Number.isInteger(key)) return null;
        return numDraft({
          variant: "estimate", level: 2, steps: 1, closer: "closest", key, params: q, errs: s2Est,
          specs: [
            { why: "shiftUp", tag: "calc_slower_than_mental", trace: "Moved the decimal point one place too far to the right.", recipe: "scale-unit" },
            { why: "shiftDown", tag: "calc_slower_than_mental", trace: "Moved the decimal point one place too far to the left.", recipe: "rule-almost-right" },
            { why: "rest", tag: "calc_slower_than_mental", trace: "Found the part left over instead of the part asked for.", recipe: "wrong-side" },
            { why: "noPct", tag: "answered_intermediate_value", trace: "Divided by the percent instead of multiplying by it.", recipe: "inverted" }
          ],
          stem: `Without a long calculation, which of the following is closest to ${q.p}% of ${q.N}?`,
          solution: [
            { latex: `${q.p}\\% \\approx ${FRIENDLY[q.p]}`, annotation: "Replace the percent by a friendly fraction to see the size of the answer." },
            { latex: `${q.p}\\% \\text{ of } ${q.N} = ${key}`, annotation: "Choices that are 10 times too big or too small can be eliminated by magnitude." }
          ],
          hints: ["Check the size of the answer first: is the percent more or less than half?"]
        });
      }, { p: 24, N: 800 });
    }
    if (which === 1) {
      return attempt(() => ({ qn: rng.int(36, 44), mins: rng.int(2, 6) }), (q) => textDraft({
        variant: "triage", level: 2, steps: 1, closer: "which", kind: "label", keyText: TRI.late.key, params: q, errs: s2Late,
        specs: [
          { why: "keep", tag: "time_sink_early_question", trace: "Kept spending time on one stubborn question.", recipe: "wrong-base" },
          { why: "blank", tag: "blank_left_no_penalty", trace: "Left the answer blank, believing wrong answers are penalized.", recipe: "wrong-operation" },
          { why: "back", tag: "backsolve_started_at_extreme", trace: "Began backsolving at the first choice on a question with no clear method.", recipe: "rule-almost-right" }
        ],
        stem: `You are on question ${q.qn} of 45, and ${q.mins} minutes remain. After about 10 seconds of reading, the question looks like a long multi-step problem, and you do not see a first step. Which of the following is the best next move?`,
        solution: [{ annotation: "Late questions are often the hardest, and every question is worth the same. Guess now (there is no penalty), mark the question, and spend the time on questions you can finish." }],
        hints: ["There is no penalty for a wrong answer on the ACT."]
      }), { qn: 42, mins: 4 });
    }
    if (which === 2) {
      return attempt(() => ({ n: rng.int(2, 5), secs: rng.pick([30, 45, 60]) }), (q) => textDraft({
        variant: "blank", level: 2, steps: 1, closer: "which", kind: "label", keyText: TRI.last.key, params: q, errs: s2Last,
        specs: [
          { why: "blank", tag: "blank_left_no_penalty", trace: "Left questions blank, believing wrong answers are penalized.", recipe: "wrong-operation" },
          { why: "check", tag: "time_sink_early_question", trace: "Used the last seconds to recheck instead of filling in blanks.", recipe: "wrong-base" },
          { why: "one", tag: "time_sink_early_question", trace: "Spent the time on a single question and left the rest blank.", recipe: "stop-early" }
        ],
        stem: `There are ${q.secs} seconds left in the Math section, and ${q.n} questions have no answer marked. Which of the following is the best use of the remaining time?`,
        solution: [{ annotation: "A blank answer can never score. A guess has a 1 in 4 chance, and a wrong answer costs nothing." }],
        hints: ["How many points does a wrong answer cost?"]
      }), { n: 3, secs: 45 });
    }
    if (which === 3) {
      return attempt(() => ({ a: rng.int(2, 9), x: rng.int(2, 12), b: rng.int(2, 15), c: 0 }), (z) => {
        const q = { ...z, c: z.a * z.x + z.b };
        return textDraft({
          variant: "fastest", level: 2, steps: 1, closer: "which", kind: "label", keyText: calcKey(q), params: q, errs: s2Calc,
          specs: [
            { why: "graph", tag: "calc_slower_than_mental", trace: "Chose a graph for an equation that takes two quick steps by hand.", recipe: "wrong-base" },
            { why: "back", tag: "backsolve_started_at_extreme", trace: "Chose testing answers when the equation is quick to solve directly.", recipe: "rule-almost-right" },
            { why: "guess", tag: "calc_slower_than_mental", trace: "Chose trial and error over a direct method.", recipe: "wrong-operation" }
          ],
          stem: `On a late question you need to solve $${q.a}x + ${q.b} = ${q.c}$ for $x$ in the least time. Which of the following is the fastest method?`,
          solution: [{ annotation: "Two inverse steps by hand take about 10 seconds. Opening the calculator, typing and reading a graph takes longer." }],
          hints: ["Count the steps by hand before reaching for the calculator."]
        });
      }, { a: 3, x: 5, b: 7, c: 0 });
    }
    return attempt(() => ({ vals: rng.int(0, 9) }), (q) => textDraft({
      variant: "backsolve", level: 2, steps: 1, closer: "which", kind: "label", keyText: TRI.mid.key, params: q, errs: s2Mid,
      specs: [
        { why: "low", tag: "backsolve_started_at_extreme", trace: "Started backsolving at the smallest choice.", recipe: "wrong-side" },
        { why: "high", tag: "backsolve_started_at_extreme", trace: "Started backsolving at the largest choice.", recipe: "wrong-base" },
        { why: "rand", tag: "backsolve_started_at_extreme", trace: "Tested only the choice that looked familiar.", recipe: "overgeneralize" }
      ],
      stem: `A word problem has four numeric answer choices listed in increasing order, and you decide to backsolve by testing the choices in the equation. Which of the following is the best choice to test first?`,
      solution: [{ annotation: "A middle choice splits the list: if it gives a result that is too big or too small, you know which way to go, and one test can rule out two choices." }],
      hints: ["Numeric choices are listed in order, so one test can tell you which direction to move."]
    }), { vals: 0 });
  },
  verify(p) {
    const { q, variant, keyText, key } = readItem(p);
    if (variant === "estimate") return key * 100 === q.p * q.N && tracesMatch(p, s2Est);
    if (variant === "triage") return keyText === TRI.late.key && tracesMatch(p, s2Late);
    if (variant === "blank") return keyText === TRI.last.key && tracesMatch(p, s2Last);
    if (variant === "fastest") return keyText === calcKey(q) && q.a * q.x + q.b === q.c && tracesMatch(p, s2Calc);
    return keyText === TRI.mid.key && tracesMatch(p, s2Mid);
  }
};
