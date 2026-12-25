/** Unit 8 generators: nonroutine multi-step reasoning, and the hard-question playbook (strategy items). */
import { Rational } from "@vdm/math-kernel";
import { tex, tracesMatch, type SkillGen } from "./kit.ts";
import { attempt, numDraft, readItem, textDraft } from "./build.ts";
import { exact, num } from "./util.ts";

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
        const lo = Math.max(1, q.s - 9); // The least tens digit that works.
        return numDraft({
          variant: "digits", level: 5, steps: 3, closer: "howmany", key, params: q, errs: s1Dig, fade: true,
          specs: [
            { why: "plus", tag: "answered_intermediate_value", trace: `${q.s <= 9 ? 'This also counts 0 as a tens digit. A two-digit number cannot start with 0.' : 'This counts one tens digit too many. The units digit cannot be more than 9.'}`, recipe: "off-by-one" },
            { why: "minus", tag: "answered_intermediate_value", trace: `${q.s <= 9 ? `This misses one number. The units digit can be 0, as in ${q.s}0.` : 'This misses one number. Count both ends of the list.'}`, recipe: "sign-slip" },
            { why: "raw", tag: "answered_intermediate_value", trace: "This is the sum of the digits. No digit can be more than 9, so not every split of that sum works.", recipe: "read-input" },
            { why: "nine", tag: "wrong_target_quantity", trace: "This counts every tens digit from 1 to 9. Some of them need a units digit that is not possible.", recipe: "overgeneralize" },
            { why: "half", tag: "wrong_target_quantity", trace: `This counts each pair of digits once. ${q.s <= 10 ? `${10 + q.s - 1} and ${(q.s - 1) * 10 + 1}` : `${(q.s - 9) * 10 + 9} and ${90 + q.s - 9}`} are different numbers.`, recipe: "rule-almost-right" }
          ],
          stem: `How many positive two-digit integers have digits that add up to ${q.s}?`,
          solution: [
              { latex: `t + u = ${q.s}`, annotation: `The tens digit is from 1 to 9. The units digit is ${q.s} minus the tens digit, and it must be from 0 to 9.` },
              { latex: `${lo} \\le t \\le ${Math.min(9, q.s)}`, annotation: `${q.s <= 9 ? `The units digit cannot be less than 0, so the tens digit is at most ${q.s}.` : `The units digit cannot be more than 9, so the tens digit is at least ${q.s - 9}.`}` },
              { latex: `${Array.from({ length: key }, (_, i) => (lo + i) * 10 + q.s - lo - i).join(', ')}`, annotation: "List the numbers." },
              { latex: `${key}`, annotation: "Count them." }
            ],
          hints: ["Write the number as tens digit and units digit, and list what each can be.", `If the tens digit is 1, the units digit would have to be ${q.s - 1}. Is that a single digit? Check each tens digit from 1 to 9 this way.`],
          scaffold: {
            target: "the count of two-digit numbers with a given digit sum", units: "numbers",
            clues: [{ text: "two-digit", role: "tens digit is 1 to 9", math: "1 \\le t \\le 9" }, { text: `digits add up to ${q.s}`, role: "constraint", math: `t + u = ${q.s}` }],
            variable: { good: "$t$ = tens digit, $u$ = units digit", bad: "$t$ = the number itself" },
            anchor: { prompt: `Is 1${q.s <= 10 ? q.s - 1 : "9"} a candidate? Check the digit sum.`, answer: q.s <= 10 ? "yes" : "no" },
            translation: [{ english: "digits add up to", math: `t + u = ${q.s}` }, { english: "units digit is a single digit", math: "0 \\le u \\le 9" }],
            model: { canonical: `t+u=${q.s}`, latex: `t + u = ${q.s}` }, sanity: { q: "Can the tens digit be 0?", a: "no" }
          }
        });
      }, { s: 10 });
    }
    if (which === 1) {
      return attempt(() => ({ x: rng.int(2, 9), y: rng.int(3, 14) }), (q) => {
        if (q.y <= q.x + 1) return null;
        const S = q.x + q.y, P = q.x * q.y;
        return numDraft({
          variant: "pair", level: 3, steps: 3, closer: "value", key: q.y, params: q, errs: s1Pair, fade: true,
          specs: [
            { why: "smaller", tag: "wrong_target_quantity", trace: "This is the smaller integer. The question asks for the larger one.", recipe: "wrong-side" },
            { why: "sum", tag: "answered_intermediate_value", trace: "This is the sum of the two integers, which the question gives.", recipe: "stop-early" },
            { why: "avg", tag: "wrong_target_quantity", trace: `This splits the sum in half. Two equal integers would not multiply to ${P}.`, recipe: "overgeneralize" },
            { why: "gap", tag: "wrong_target_quantity", trace: "This is the difference between the two integers.", recipe: "wrong-operation" }
          ],
          stem: `The sum of two positive integers is ${S}, and their product is ${P}. What is the value of the larger of the two integers?`,
          solution: [
              { latex: `a + b = ${S}, \\quad ab = ${P}`, annotation: "Write what you know." },
              { latex: `${Array.from({ length: q.x }, (_, i) => i + 1).filter((d) => P % d === 0).map((d) => `${d} + ${P / d} = ${d + P / d}`).join(', \\quad ')}`, annotation: `List the pairs that multiply to ${P}, and add each pair. Stop at ${S}.` },
              { latex: `${q.y} > ${q.x}`, annotation: `The integers are ${q.x} and ${q.y}. The question asks for the larger one.` }
            ],
          hints: ["List the factor pairs of the product and test their sums.", `Start with $1 \\times ${P}$. The sum is ${1 + P}, not ${S}. Try the next pair that multiplies to ${P}.`],
          scaffold: {
            target: "the larger of the two integers", units: "",
            clues: [{ text: `sum is ${S}`, role: "constraint 1", math: `a + b = ${S}` }, { text: `product is ${P}`, role: "constraint 2", math: `ab = ${P}` }],
            variable: { good: "$a$ and $b$ = the two integers", bad: `$a$ = ${S}` },
            anchor: { prompt: `Try 1 as one of the integers. The other must be ${S - 1} to make the sum ${S}. Is the product ${P}?`, answer: `No. $1 \\times ${S - 1} = ${S - 1}$.` },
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
            { why: "same", tag: "answered_intermediate_value", trace: "This is the increase in the side. The area grows more, because the length and the width both grow.", recipe: "overgeneralize" },
            { why: "twice", tag: "answered_intermediate_value", trace: `This adds ${q.p}% twice. The second increase applies to an area that has already grown.`, recipe: "missing-term" },
            { why: "total", tag: "wrong_target_quantity", trace: "This is the new area as a percent of the original area. The question asks for the increase.", recipe: "stop-early" },
            { why: "sqOnly", tag: "answered_intermediate_value", trace: `This squares only the ${q.p}%. Square the whole new side, ${num(1 + q.p / 100)} times the old one.`, recipe: "not-powered" }
          ],
          stem: `The side length of a square is increased by ${q.p}%. By what percent is the area of the square increased?`.replace("By what percent", "What percent").replace("What percent is the area of the square increased?", "What is the percent increase in the area of the square?"),
          solution: [
              { latex: `1 + ${num(q.p / 100)} = ${num(1 + q.p / 100)}`, annotation: "Write the increase in the side as a number to multiply by." },
              { latex: `${num(1 + q.p / 100)}^2 = ${num(((100 + q.p) ** 2) / 10000)}`, annotation: "The length and the width are both multiplied by it, so the area is multiplied by its square." },
              { latex: `${num(((100 + q.p) ** 2) / 10000)} - 1 = ${num(key / 100)}`, annotation: "Subtract 1, the original area, to find the increase." },
              { latex: `${num(key / 100)} = ${key}\\%`, annotation: "Write it as a percent." }
            ],
          hints: ["Pick a side length of 10 and compute both areas.", `Suppose the side is 10, so the area is 100. After the side grows by ${q.p}%, how long is it? What is the new area?`],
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
            { why: "k", tag: "wrong_target_quantity", trace: "This is the number of boys who left.", recipe: "read-input" },
            { why: "boys", tag: "answered_intermediate_value", trace: "This is the original number of boys. Add the girls.", recipe: "stop-early" },
            { why: "remain", tag: "answered_intermediate_value", trace: "This is the number of students after the boys left. The question asks for the original number.", recipe: "wrong-base" },
            { why: "m", tag: "answered_intermediate_value", trace: "This is the number of students in one part of the ratio.", recipe: "wrong-operation" },
            { why: "girls", tag: "wrong_target_quantity", trace: "This is the number of girls. Add the original number of boys.", recipe: "wrong-side" }
          ],
          stem: `In a class, the ratio of boys to girls is $${q.a} : ${q.b}$. After ${q.k} boys leave the class, the number of boys equals the number of girls. How many students were in the class originally?`,
          solution: [
              { latex: `${q.a}m - ${q.k} = ${q.b}m`, annotation: `Let one part of the ratio be $m$ students. After ${q.k} boys leave, the boys equal the girls.` },
              { latex: `${q.a - q.b === 1 ? '' : q.a - q.b}m = ${q.k}${q.a - q.b === 1 ? '' : ` \\Rightarrow m = ${q.m}`}`, annotation: `Subtract $${q.b}m$ from both sides and add ${q.k} to both sides.` },
              { latex: `${q.a + q.b} \\cdot ${q.m} = ${key}`, annotation: `The class had $${q.a} + ${q.b}$ parts, each with ${q.m} students.` }
            ],
          hints: ["Write the boys and girls as multiples of the same unknown.", `Call the boys $${q.a}m$ and the girls $${q.b}m$. The ${q.k} boys who leave are the difference between them. How many parts is that?`],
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
          { why: "all", tag: "answered_intermediate_value", trace: `This allows all ${q.n} letters in the first place. Only 2 of them are vowels.`, recipe: "missing-term" },
          { why: "repeats", tag: "answered_intermediate_value", trace: "This allows a letter to be used again.", recipe: "overgeneralize" },
          { why: "noThird", tag: "answered_intermediate_value", trace: "This counts only the first two letters. The code has three.", recipe: "stop-early" },
          { why: "cube", tag: "answered_intermediate_value", trace: `This allows any of the ${q.n} letters in every place, with repeats.`, recipe: "not-powered" }
        ],
        stem: `A 3-letter code is formed from the first ${q.n} letters of the alphabet, $A$ through $${String.fromCharCode(64 + q.n)}$. No letter can be used more than once in a code, and the first letter of the code must be a vowel. How many different codes are possible?`,
        solution: [
              { latex: "2 \\text{ choices}", annotation: "The first letter must be $A$ or $E$." },
              { latex: `${q.n} - 1 = ${q.n - 1}, \\quad ${q.n} - 2 = ${q.n - 2}`, annotation: "No letter can be used twice, so each later letter has one fewer choice." },
              { latex: `2 \\cdot ${q.n - 1} \\cdot ${q.n - 2} = ${key}`, annotation: "Multiply the numbers of choices." }
            ],
        hints: ["Fill the restricted position first.", `Only $A$ and $E$ are vowels here, so the first letter has 2 choices. How many of the ${q.n} letters are left for the second?`],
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

/** The value of that fraction. */
const evalFriendly = (p: number): number => { const [n, d] = FRIENDLY[p]!.match(/\d+/g)!.map(Number) as [number, number]; return n / d; };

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
            { why: "shiftUp", tag: "calc_slower_than_mental", trace: `This is more than ${q.N} itself. A part that is less than 100% has to be smaller.`, recipe: "scale-unit" },
            { why: "shiftDown", tag: "calc_slower_than_mental", trace: `This is much too small. Even 10% of ${q.N} is ${q.N / 10}.`, recipe: "rule-almost-right" },
            { why: "rest", tag: "calc_slower_than_mental", trace: `This is the other ${100 - q.p}% of ${q.N}.`, recipe: "wrong-side" },
            { why: "noPct", tag: "answered_intermediate_value", trace: `This divides ${q.N} by ${q.p}. To find a percent of a number, multiply.`, recipe: "inverted" }
          ],
          stem: `Without a long calculation, which of the following is closest to ${q.p}% of ${q.N}?`,
          solution: [
              { latex: `${q.p}\\% \\approx ${FRIENDLY[q.p]}`, annotation: `Replace ${q.p}% with a friendly fraction that is close to it.` },
              { latex: `${FRIENDLY[q.p]} \\cdot ${q.N} = ${num(evalFriendly(q.p) * q.N)}`, annotation: `Find that fraction of ${q.N}. The answer is close to this.` },
              { latex: `${num(q.p / 100)} \\cdot ${q.N} = ${key}`, annotation: "Compare the choices with that estimate. The exact value confirms it." }
            ],
          hints: ["Check the size of the answer first: is the percent more or less than half?", `${q.p}% is close to $${FRIENDLY[q.p]}$. About how much is that fraction of ${q.N}?`]
        });
      }, { p: 12, N: 1200 });
    }
    if (which === 1) {
      return attempt(() => ({ qn: rng.int(36, 44), mins: rng.int(2, 6) }), (q) => textDraft({
        variant: "triage", level: 2, steps: 1, closer: "which", kind: "label", keyText: TRI.late.key, params: q, errs: s2Late,
        specs: [
          { why: "keep", tag: "time_sink_early_question", trace: `This could use all ${q.mins} minutes on one question. An easier question later is worth just as much.`, recipe: "wrong-base" },
          { why: "blank", tag: "blank_left_no_penalty", trace: "The ACT does not take away points for wrong answers. A blank can never earn a point, but a guess can.", recipe: "wrong-operation" },
          { why: "back", tag: "backsolve_started_at_extreme", trace: "Testing every choice in a long problem takes a lot of time, and you do not yet know what to test.", recipe: "rule-almost-right" }
        ],
        stem: `You are on question ${q.qn} of 45, and ${q.mins} minutes remain. After about 10 seconds of reading, the question looks like a long multi-step problem, and you do not see a first step. Which of the following is the best next move?`,
        solution: [
              { annotation: `Every question is worth the same, and you have ${q.mins} minutes left. A long problem with no clear first step could use all of them.` },
              { annotation: "A wrong answer costs nothing, so guess now. Mark the question, and spend the time on questions you can finish." }
            ],
        hints: ["There is no penalty for a wrong answer on the ACT.", `You have ${q.mins} minutes for question ${q.qn} and the ${45 - q.qn} after it. What does a wrong guess cost?`]
      }), { qn: 42, mins: 4 });
    }
    if (which === 2) {
      return attempt(() => ({ n: rng.int(2, 5), secs: rng.pick([30, 45, 60]) }), (q) => textDraft({
        variant: "blank", level: 2, steps: 1, closer: "which", kind: "label", keyText: TRI.last.key, params: q, errs: s2Last,
        specs: [
          { why: "blank", tag: "blank_left_no_penalty", trace: "The ACT does not take away points for wrong answers. A guess can only help.", recipe: "wrong-operation" },
          { why: "check", tag: "time_sink_early_question", trace: `This leaves ${q.n} questions blank. A blank can never earn a point.`, recipe: "wrong-base" },
          { why: "one", tag: "time_sink_early_question", trace: `This uses all ${q.secs} seconds on one question. The other blanks can never earn a point.`, recipe: "stop-early" }
        ],
        stem: `There are ${q.secs} seconds left in the Math section, and ${q.n} questions have no answer marked. Which of the following is the best use of the remaining time?`,
        solution: [
              { latex: "\\frac{1}{4} > 0", annotation: "A blank answer never scores, and a wrong answer costs nothing. Each guess has a 1 in 4 chance." },
              { latex: `${q.n} \\cdot \\frac{1}{4} = ${tex(Rational.of(q.n, 4))}`, annotation: `On average, ${q.n} guesses are worth this many correct answers. Blanks are worth 0.` }
            ],
        hints: ["How many points does a wrong answer cost?", `You have ${q.secs} seconds for ${q.n} questions. What can a guess gain, and what can it cost?`]
      }), { n: 3, secs: 45 });
    }
    if (which === 3) {
      return attempt(() => ({ a: rng.int(2, 9), x: rng.int(2, 12), b: rng.int(2, 15), c: 0 }), (z) => {
        const q = { ...z, c: z.a * z.x + z.b };
        return textDraft({
          variant: "fastest", level: 2, steps: 1, closer: "which", kind: "label", keyText: calcKey(q), params: q, errs: s2Calc,
          specs: [
            { why: "graph", tag: "calc_slower_than_mental", trace: "This works, but typing two equations and finding where they cross takes longer than two short steps.", recipe: "wrong-base" },
            { why: "back", tag: "backsolve_started_at_extreme", trace: "This works, but you may have to test several choices. Solving takes only two short steps.", recipe: "rule-almost-right" },
            { why: "guess", tag: "calc_slower_than_mental", trace: "This may take many tries. Solving takes only two short steps.", recipe: "wrong-operation" }
          ],
          stem: `On a late question you need to solve $${q.a}x + ${q.b} = ${q.c}$ for $x$ in the least time. Which of the following is the fastest method?`,
          solution: [
              { latex: `${q.a}x = ${q.c - q.b}`, annotation: `Subtract ${q.b} from both sides.` },
              { latex: `x = ${q.x}`, annotation: `Divide both sides by ${q.a}.` },
              { annotation: "That is two short steps. Typing a graph or testing the choices takes longer." }
            ],
          hints: ["Count the steps by hand before reaching for the calculator.", `By hand, the first step gives $${q.a}x = ${q.c - q.b}$. How many steps are left after that?`]
        });
      }, { a: 3, x: 5, b: 7, c: 0 });
    }
    return attempt(() => ({ vals: rng.int(0, 9) }), (q) => textDraft({
      variant: "backsolve", level: 2, steps: 1, closer: "which", kind: "label", keyText: TRI.mid.key, params: q, errs: s2Mid,
      specs: [
        { why: "low", tag: "backsolve_started_at_extreme", trace: "If the smallest choice is too small, three choices are still left. A middle choice rules out more.", recipe: "wrong-side" },
        { why: "high", tag: "backsolve_started_at_extreme", trace: "If the largest choice is too large, three choices are still left. A middle choice rules out more.", recipe: "wrong-base" },
        { why: "rand", tag: "backsolve_started_at_extreme", trace: "A familiar number can come from a common mistake. One test should also tell you which way to go.", recipe: "overgeneralize" }
      ],
      stem: `A word problem has four numeric answer choices listed in increasing order, and you decide to backsolve by testing the choices in the equation. Which of the following is the best choice to test first?`,
      solution: [
              { annotation: "The choices are in order. If a middle choice is too large, every choice above it is too large as well. If it is too small, every choice below it is too small." },
              { annotation: "So one test of a middle choice can rule out two choices. A test at either end may rule out only one." }
            ],
      hints: ["Numeric choices are listed in order, so one test can tell you which direction to move.", "Suppose you test the second choice and it is too large. Which other choices can you rule out right away?"]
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
