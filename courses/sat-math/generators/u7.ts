/** Unit 7 generators: center & spread, scatterplots/residuals, two-way tables, sampling & margin of error. */
import { Rational } from "@vdm/math-kernel";
import { R, choiceIntegrity, faded, fits, metaOf, numeric, rs, sample, visualTable, type Draft, type SkillGen } from "./kit.ts";
import { fracEq, st, worked, ws } from "./kit2.ts";
import { distinct, spread, spreadWithTrap } from "./hard.ts";

const sum = (a: readonly number[]): number => a.reduce((x, y) => x + y, 0);
const mean = (a: readonly number[]): number => sum(a) / a.length;
const median = (a: readonly number[]): number => {
  const s = [...a].sort((x, y) => x - y);
  const n = s.length;
  return n % 2 ? (s[(n - 1) / 2] as number) : ((s[n / 2 - 1] as number) + (s[n / 2] as number)) / 2;
};
const sd = (a: readonly number[]): number => {
  const m = mean(a);
  return Math.sqrt(sum(a.map((v) => (v - m) ** 2)) / a.length);
};
const list = (a: readonly number[]): string => a.join(", ");
/** How far each of five whole numbers is from their mean. The mean of five has at most one decimal place. */
const away = (a: readonly number[]): string => a.map((v) => Number(Math.abs(v - mean(a)).toFixed(1))).join(",\\ ");

/* ---------- U7.S1 · mean, median, frequency & missing values ---------- */

export const u7s1: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["median", "freq", "missing", "combined"] as const);
        const ctx = rng.pick([["quiz scores", "students"], ["daily temperatures", "days"], ["delivery times", "deliveries"], ["game scores", "games"]]) as [string, string];
        if (variant === "median") {
          const n = rng.pick([7, 9]);
          const data = Array.from({ length: n }, () => rng.int(2, 40));
          const med = median(data);
          if (new Set(data).size < n - 1) return null;
          const ordered = [...data].sort((a, b) => a - b);
          const sortedStr = ordered.join(", ");
          const steps = [
            st("Write the values in order.", sortedStr),
            st(`Find the middle position of ${n} values.`, `\\frac{${n} + 1}{2} = ${(n + 1) / 2}`),
            st(`Count to value number ${(n + 1) / 2}. There are ${(n - 1) / 2} values on each side of it.`, `\\text{median} = ${med}`)
          ];
          return {
            stem: `The ${ctx[0]} for ${n} ${ctx[1]} were ${list(data)}. What is the median?`,
            variant,
            band: 1,
            spr: true,
            answer: String(med),
            steps,
            fadedSteps: faded(steps),
            hints: ["Order the data before choosing the middle.", `In order, the list starts ${ordered.slice(0, 3).join(", ")}. Write out the rest. With ${n} values, which position is in the middle?`],
            traps: [{ tag: "median_unsorted_or_freq_ignored", match: String(data[(n - 1) / 2]), feedback: "Sort the values before taking the middle one." }].filter((t) => Number(t.match) !== med),
            wordScaffold: ws({ target: "the median", clues: [[`${n} values`, "data set", String(n)]], good: "$m$ = the middle value of the sorted list", bad: "$m$ = the middle value of the list as given", anchorQ: "What is the smallest value?", anchorA: String(Math.min(...data)), trans: [["sort", sortedStr], ["count in to the middle position", `\\frac{${n} + 1}{2} = ${(n + 1) / 2}`]], canon: `(${n}+1)/2`, latex: `m = \\text{value number }${(n + 1) / 2}\\text{ in the sorted list}` }),
            params: { variant, data }
          };
        }
        if (variant === "freq") {
          const vals = [rng.int(1, 4), rng.int(5, 8), rng.int(9, 12), rng.int(13, 16)];
          const fr = vals.map(() => rng.int(1, 9));
          const total = sum(fr);
          const expanded = vals.flatMap((v, i) => Array<number>(fr[i] as number).fill(v));
          const med = median(expanded);
          if (!Number.isInteger(med * 2)) return null;
          const steps = [
            st("Add the frequencies to count the scores.", `${fr.join(" + ")} = ${total}`),
            st(`Find the middle ${total % 2 ? "position" : "positions. With an even count there are two"}.`, total % 2 ? `\\frac{${total} + 1}{2} = ${(total + 1) / 2}` : `${total} \\div 2 = ${total / 2},\\quad ${total / 2} + 1 = ${total / 2 + 1}`),
            st(`Count through the table. ${vals.map((v, i) => { const to = sum(fr.slice(0, i + 1)); return `Score ${v} fills ${fr[i] === 1 ? `position ${to}` : `positions ${to - (fr[i] as number) + 1} to ${to}`}`; }).join(". ")}.`),
            total % 2 ? st(`Position ${(total + 1) / 2} has a score of ${med}.`, `\\text{median} = ${med}`) : st("Take the mean of the scores in the two middle positions.", `\\frac{${expanded[total / 2 - 1]} + ${expanded[total / 2]}}{2} = ${med}`)
          ];
          return {
            stem: `The table shows the number of ${ctx[1]} that had each score. What is the median score?`,
            visual: visualTable(["Score", "Frequency"], vals.map((v, i) => [String(v), String(fr[i])])),
            variant,
            band: 3,
            spr: true,
            answer: rs(Rational.of(Math.round(med * 2), 2)),
            steps,
            fadedSteps: faded(steps),
            hints: ["Use the frequencies to count positions, not the number of rows.", `Add the frequencies, $${fr.join(" + ")}$, to find how many scores there are. Which position is in the middle?`],
            traps: [{ tag: "median_unsorted_or_freq_ignored", match: rs(Rational.of(Math.round(median(vals) * 2), 2)), feedback: "Each score counts as many times as its frequency." }].filter((t) => t.match !== rs(Rational.of(Math.round(med * 2), 2))),
            wordScaffold: ws({ target: "the median score", clues: [["frequency table", "weights", fr.join(",")]], good: "$m$ = the middle of all individual values", bad: "$m$ = the middle row of the table", anchorQ: "How many values are in the data set?", anchorA: String(total), trans: [["total count", String(total)], ["middle position", total % 2 ? String((total + 1) / 2) : `${total / 2}\\text{ and }${total / 2 + 1}`]], canon: `(${total}+1)/2`, latex: total % 2 ? `m = \\text{value number }${(total + 1) / 2}\\text{ in order}` : `m = \\text{mean of values }${total / 2}\\text{ and }${total / 2 + 1}\\text{ in order}` }),
            params: { variant, vals, fr }
          };
        }
        if (variant === "missing") {
          const n = rng.pick([5, 6, 8]);
          const m = rng.int(10, 40);
          const known = Array.from({ length: n - 1 }, () => rng.int(m - 9, m + 9));
          const x = n * m - sum(known);
          if (x < 0 || !fits(String(x))) return null;
          const steps = [
            st("Multiply the mean by the number of values to find the total.", `${m}\\cdot ${n} = ${n * m}`),
            st("Add the known values.", `${known.join(" + ")} = ${sum(known)}`),
            st("Subtract to find the value that is left.", `${n * m} - ${sum(known)} = ${x}`)
          ];
          return {
            stem: `The mean of ${n} ${ctx[0]} is ${m}. Of these, ${n - 1} are ${list(known)}. What is the remaining value?`,
            variant,
            band: 3,
            spr: true,
            answer: String(x),
            steps,
            fadedSteps: faded(steps),
            hints: ["Find the total from the mean first.", `All ${n} values must add to $${n}\\cdot ${m}$. What do the ${n - 1} known values add to?`],
            traps: [{ tag: "mean_total_missed", match: String(m), feedback: "The mean is the average of all values; the missing value must make up the total." }].filter((t) => Number(t.match) !== x),
            wordScaffold: ws({ target: "the missing value", clues: [[`mean ${m}`, "average", String(m)], [`${n} values`, "count", String(n)]], good: "$x$ = the missing value", bad: "$x$ = the mean", anchorQ: "What must all values add to?", anchorA: String(n * m), trans: [["total", `${m}*${n}`], ["missing", `${n * m}-${sum(known)}`]], canon: `${n * m}-${sum(known)}`, latex: `${n * m} - ${sum(known)}` }),
            params: { variant, n, m, known }
          };
        }
        const [n1, n2] = [rng.int(2, 9), rng.int(2, 9)];
        const [m1, m2] = [rng.int(60, 95), rng.int(60, 95)];
        const tot = n1 * m1 + n2 * m2;
        const comb = Rational.of(tot, n1 + n2);
        if (comb.d !== 1n || n1 === n2 || m1 === m2) return null;
        const steps = [
          st("Find the total for each group: the number of values times the mean.", `${n1}\\cdot ${m1} = ${n1 * m1},\\quad ${n2}\\cdot ${m2} = ${n2 * m2}`),
          st("Add the two totals.", `${n1 * m1} + ${n2 * m2} = ${tot}`),
          st(`Divide by the number of values in both groups, $${n1} + ${n2} = ${n1 + n2}$.`, `\\frac{${tot}}{${n1 + n2}} = ${rs(comb)}`)
        ];
        return {
          stem: `One group of ${n1} ${ctx[1]} has a mean ${ctx[0].replace(/s$/, "")} of ${m1}. Another group of ${n2} ${ctx[1]} has a mean of ${m2}. What is the mean for all ${n1 + n2} ${ctx[1]} combined?`,
          variant,
          band: 4,
          spr: true,
          answer: rs(comb),
          steps,
          fadedSteps: faded(steps),
          hints: ["Weight each mean by its group's size.", `The first group's values add to $${n1}\\cdot ${m1}$. Find the total for the second group the same way.`],
          traps: [{ tag: "combined_dataset_median_bound", match: rs(Rational.of(m1 + m2, 2)), feedback: "Groups of different sizes need a weighted average." }].filter((t) => t.match !== rs(comb) && fits(t.match)),
          wordScaffold: ws({ target: "the combined mean", clues: [[`${n1} with mean ${m1}`, "group 1", `${n1 * m1}`], [`${n2} with mean ${m2}`, "group 2", `${n2 * m2}`]], good: "$M$ = total of all values / total count", bad: "$M$ = the mean of the two means", anchorQ: "What is the total of the first group?", anchorA: String(n1 * m1), trans: [["both totals", `${n1 * m1}+${n2 * m2}`], ["over the count", `/${n1 + n2}`]], canon: `${tot}/${n1 + n2}`, latex: `\\frac{${tot}}{${n1 + n2}}` }),
          params: { variant, n1, n2, m1, m2 }
        };
      },
      () => ({ stem: "The mean of 5 quiz scores is 20. Of these, 4 are 18, 19, 21, 22. What is the remaining value?", variant: "missing", band: 3, spr: true, answer: "20", ...worked([st("Find the total of all 5 scores.", "5(20) = 100"), st("Add the known scores.", "18 + 19 + 21 + 22 = 80"), st("Subtract.", "100 - 80 = 20")]), hints: ["What must all the scores add up to?", "All 5 scores add to $5(20)$. Subtract the 4 scores you know."], wordScaffold: ws({ target: "the missing value", clues: [["mean 20", "average", "20"]], good: "$x$ = the missing value", bad: "$x$ = the mean", anchorQ: "Total?", anchorA: "100", trans: [["total", "100"]], canon: "100-80", latex: "100-80" }), params: { variant: "missing", n: 5, m: 20, known: [18, 19, 21, 22] } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const a = Rational.parse(p.answer.canonical);
    if (m.variant === "median") return a.eq(Rational.of(Math.round(median(q.data) * 2), 2));
    if (m.variant === "freq") {
      const ex = q.vals.flatMap((v: number, i: number) => Array<number>(q.fr[i]).fill(v));
      return a.eq(Rational.of(Math.round(median(ex) * 2), 2));
    }
    if (m.variant === "missing") return Math.abs(mean([...q.known, Number(p.answer.canonical)]) - q.m) < 1e-9;
    return a.eq(Rational.of(q.n1 * q.m1 + q.n2 * q.m2, q.n1 + q.n2));
  }
};

/* ---------- U7.S2 · SD, box plots, outliers ---------- */

export const u7s2: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["sd", "outlier", "shift"] as const);
        if (variant === "sd") {
          const c = rng.int(20, 60);
          const tight = [c - 2, c - 1, c, c + 1, c + 2].map((v) => v + rng.int(0, 1));
          const wide = [c - 15, c - 6, c, c + 6, c + 15].map((v) => v + rng.int(0, 2));
          const swap = rng.next() < 0.5;
          const A = swap ? wide : tight;
          const B = swap ? tight : wide;
          const key = sd(A) > sd(B) ? "Data set A" : "Data set B";
          return {
            stem: `Data set A: ${list(A)}. Data set B: ${list(B)}. Which data set has the greater standard deviation?`,
            variant,
            band: 3,
            answer: key,
            choices: { key: { label: key }, wrong: [{ label: key === "Data set A" ? "Data set B" : "Data set A", tag: "+sd_not_spread", fb: "Standard deviation measures how far values spread from the mean." }, { label: "They have the same standard deviation", tag: "sd_not_spread", fb: "Similar centers do not mean similar spread." }, { label: "It cannot be determined", tag: "+sd_not_spread", fb: "You can compare spread by looking at the distance from the mean." }] },
            steps: [
              st("Find the mean of each set.", `\\text{A: } \\frac{${sum(A)}}{5} = ${mean(A)},\\quad \\text{B: } \\frac{${sum(B)}}{5} = ${mean(B)}`),
              st("Find how far each value is from its mean.", `\\text{A: } ${away(A)},\\quad \\text{B: } ${away(B)}`),
              st(`The distances in ${key.toLowerCase().replace("set a", "set A").replace("set b", "set B")} are greater, so it has the greater standard deviation.`)
            ],
            hints: ["Which set has values packed closer to its center?", `Find each mean, and then see how far the first and last values are from it. In set A those values are ${A[0]} and ${A[4]}. In set B they are ${B[0]} and ${B[4]}.`],
            params: { variant, A, B }
          };
        }
        if (variant === "outlier") {
          const n = rng.pick([7, 9]);
          const data = Array.from({ length: n }, () => rng.int(20, 40)).sort((a, b) => a - b);
          const big = rng.int(90, 200);
          const mod = [...data];
          mod[n - 1] = big;
          const stats: Record<string, number> = { median: Math.abs(median(mod) - median(data)), mean: Math.abs(mean(mod) - mean(data)), range: Math.abs(Math.max(...mod) - Math.min(...mod) - (Math.max(...data) - Math.min(...data))), "standard deviation": Math.abs(sd(mod) - sd(data)) };
          const key = "The median";
          if (!(stats.median! < stats.mean! && stats.median! < stats.range!)) return null;
          return {
            stem: `A data set is ${list(data)}. The greatest value, ${data[n - 1]}, is replaced by ${big}. Which of the following statistics changes the least?`,
            variant,
            band: 4,
            answer: key,
            choices: { key: { label: key }, wrong: [{ label: "The mean", tag: "outlier_moves_median_trap", fb: "The mean uses every value, so a far outlier moves it." }, { label: "The range", tag: "+outlier_moves_median_trap", fb: "The range is set by the extreme values." }, { label: "The standard deviation", tag: "+outlier_moves_median_trap", fb: "An outlier increases the spread." }] },
            steps: [
              st(`The median is value number ${(n + 1) / 2} in order. It is ${median(data)} in both lists, so it does not change.`, `${median(mod)} - ${median(data)} = 0`),
              st("The mean uses every value, so it goes up.", `\\frac{${big} - ${data[n - 1]}}{${n}} ${(big - (data[n - 1] as number)) % n ? "\\approx" : "="} ${Number(((big - (data[n - 1] as number)) / n).toFixed(1))}`),
              st("The range uses the greatest value, so it goes up.", `(${big} - ${data[0]}) - (${data[n - 1]} - ${data[0]}) = ${big - (data[n - 1] as number)}`),
              st(`The standard deviation goes up too, because ${big} is much farther from the mean than ${data[n - 1]} was. So the median changes the least.`)
            ],
            hints: ["Which statistic ignores how large the extreme value is?", `Only one of the ${n} values changes, from ${data[n - 1]} to ${big}. Work out each statistic before and after. Which ones use that value?`],
            params: { variant, data, mod }
          };
        }
        const base = Array.from({ length: 6 }, () => rng.int(5, 30));
        const k = rng.int(3, 12);
        const addMode = rng.next() < 0.5;
        const mult = rng.pick([2, 3]);
        const [lo, hi] = [Math.min(...base), Math.max(...base)];
        const after = addMode ? base.map((v) => v + k) : base.map((v) => v * mult);
        const key = addMode ? `The mean increases by ${k}; the standard deviation stays the same` : `Both the mean and the standard deviation are multiplied by ${mult}`;
        const wrongs = addMode
          ? [{ label: `Both the mean and the standard deviation increase by ${k}`, tag: "sd_shift_vs_scale" }, { label: `The mean stays the same; the standard deviation increases by ${k}`, tag: "+sd_shift_vs_scale" }, { label: `Both the mean and the standard deviation are multiplied by ${k}`, tag: "+sd_shift_vs_scale" }]
          : [{ label: `The mean is multiplied by ${mult}; the standard deviation stays the same`, tag: "sd_shift_vs_scale" }, { label: `Both increase by ${mult}`, tag: "+sd_shift_vs_scale" }, { label: `The mean stays the same; the standard deviation is multiplied by ${mult}`, tag: "+sd_shift_vs_scale" }];
        return {
          stem: `A data set is ${list(base)}. Every value is ${addMode ? `increased by ${k}` : `multiplied by ${mult}`}. Which statement describes the effect on the mean and the standard deviation?`,
          variant,
          band: 5,
          answer: key,
          choices: { key: { label: key }, wrong: wrongs.map((w) => ({ ...w, fb: addMode ? "Adding a constant shifts the center but does not change the spread." : "Scaling by a factor scales the spread as well as the center." })) },
          steps: [
            st(`Check the mean. The total was ${sum(base)}, and now it is ${sum(after)}.`, addMode ? `\\frac{${sum(after)}}{6} - \\frac{${sum(base)}}{6} = \\frac{${6 * k}}{6} = ${k}` : `${sum(after)} \\div ${sum(base)} = ${mult}`),
            st("Check the spread. Compare the gap between the least and greatest values before and after.", addMode ? `${hi} - ${lo} = ${hi - lo},\\quad ${hi + k} - ${lo + k} = ${hi - lo}` : `${hi} - ${lo} = ${hi - lo},\\quad ${hi * mult} - ${lo * mult} = ${(hi - lo) * mult}`),
            st(addMode ? `Every value moves by the same amount, so every gap stays the same. The mean goes up by ${k}, and the standard deviation does not change.` : `Every gap is multiplied by ${mult}, just like the mean. So the standard deviation is multiplied by ${mult} too.`)
          ],
          hints: ["Does the change move the values together or spread them apart?", `The least value, ${lo}, becomes ${addMode ? lo + k : lo * mult}. The greatest, ${hi}, becomes ${addMode ? hi + k : hi * mult}. How did the gap between them change?`],
          params: { variant, base, after, addMode, k, mult }
        };
      },
      () => ({ stem: "Data set A: 10, 11, 12, 13, 14. Data set B: 2, 8, 12, 16, 22. Which data set has the greater standard deviation?", variant: "sd", band: 3, spr: false, answer: "Data set B", choices: { key: { label: "Data set B" }, wrong: [{ label: "Data set A", tag: "+sd_not_spread", fb: "Standard deviation measures how far values spread from the mean." }, { label: "They have the same standard deviation", tag: "sd_not_spread", fb: "Similar centers do not mean similar spread." }, { label: "It cannot be determined", tag: "+sd_not_spread", fb: "You can compare spread by looking at the distance from the mean." }] }, steps: [st("Find the mean of each set.", "\\frac{60}{5} = 12,\\quad \\frac{60}{5} = 12"), st("Compare the greatest distance from the mean. Data set B is more spread out, so its standard deviation is greater.", "14 - 12 = 2,\\quad 22 - 12 = 10")], hints: ["Which set is more spread?", "Both sets have a mean of 12. How far from 12 do the values in each set go?"], params: { variant: "sd", A: [10, 11, 12, 13, 14], B: [2, 8, 12, 16, 22] } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const key = p.choices?.find((c) => c.isCorrect)?.label;
    if (m.variant === "sd") return key === (sd(q.A) > sd(q.B) ? "Data set A" : "Data set B") && Math.abs(sd(q.A) - sd(q.B)) > 1 && choiceIntegrity(p);
    if (m.variant === "outlier") {
      const d = { median: Math.abs(median(q.mod) - median(q.data)), mean: Math.abs(mean(q.mod) - mean(q.data)), sd: Math.abs(sd(q.mod) - sd(q.data)), range: Math.abs(Math.max(...q.mod) - Math.min(...q.mod) - (Math.max(...q.data) - Math.min(...q.data))) };
      return key === "The median" && d.median < d.mean && d.median < d.sd && d.median < d.range && choiceIntegrity(p);
    }
    const keyText = q.addMode ? `The mean increases by ${q.k}; the standard deviation stays the same` : `Both the mean and the standard deviation are multiplied by ${q.mult}`;
    if (key !== keyText) return false;
    const dm = mean(q.after) - mean(q.base);
    const ds = sd(q.after) / sd(q.base);
    const expected = q.addMode ? Math.abs(dm - q.k) < 1e-9 && Math.abs(ds - 1) < 1e-9 : Math.abs(mean(q.after) / mean(q.base) - q.mult) < 1e-9 && Math.abs(ds - q.mult) < 1e-9;
    return expected && !!key && choiceIntegrity(p);
  }
};

/* ---------- U7.S3 · scatterplots, models & residuals ---------- */

export const u7s3: SkillGen = {
  make(rng) {
    const variant = rng.pick(["residual", "predict"] as const);
    const m = rng.int(2, 9);
    const b = rng.int(5, 40);
    const x = rng.int(3, 12);
    const pred = m * x + b;
    const ctxs = [{ x: "hours of study", y: "test score", xu: "hours", yu: "points" }, { x: "temperature in degrees", y: "ice cream sales", xu: "degrees", yu: "dollars" }, { x: "years of experience", y: "salary in thousands", xu: "years", yu: "thousand dollars" }];
    const cx = rng.pick(ctxs);
    if (variant === "residual") {
      const resid = rng.nonZeroInt(-9, 9);
      const actual = pred + resid;
      const steps = [
        st("Find the predicted value from the model.", `\\hat{y} = ${m}(${x}) + ${b} = ${pred}`),
        st("Subtract the predicted value from the actual value.", `${actual} - ${pred} = ${resid}`),
        st(`The residual is ${resid > 0 ? "positive" : "negative"}, so the point is ${resid > 0 ? "above" : "below"} the line.`)
      ];
      return {
        stem: `A line of best fit for the relationship between ${cx.x} and ${cx.y} is $\\hat{y} = ${m}x + ${b}$. For the data point at $x = ${x}$, the actual value is ${actual}. What is the residual for this point?`,
        variant,
        band: 2,
        answer: String(resid),
        choices: numeric(R(resid), spreadWithTrap(rng, R(resid), [
          [-resid, "residual_order_reversed", "Residual = Actual - Predicted."],
          [pred, "wrong_target_quantity", "That is the predicted value."],
          [actual, "wrong_target_quantity", "That is the actual value."],
          [actual + pred, "+residual_order_reversed", "A residual is a difference, not a sum."],
          [resid - m, "+substitution_slip", `This predicts the value at $x = ${x + 1}$. Use $x = ${x}$.`],
          [resid + m, "+substitution_slip", `This predicts the value at $x = ${x - 1}$. Use $x = ${x}$.`],
          [actual - m * x, "+substitution_slip", `This leaves the ${b} out of the predicted value.`],
          [actual - m * (x + b), "+substitution_slip", `This multiplies the ${b} by ${m} in the predicted value. Only $x$ is multiplied by ${m}.`],
          [actual - (b * x + m), "+slope_vs_intercept_swap", `This trades the slope and the constant in the predicted value. The ${m} multiplies $x$.`]
        ])),
        steps,
        fadedSteps: faded(steps),
        hints: ["Residual = Actual - Predicted.", `The model predicts $${m}(${x}) + ${b}$ at $x = ${x}$. Work that out, and compare it with the actual value, ${actual}.`],
        wordScaffold: ws({ target: "the residual", units: cx.yu, clues: [[`$\\hat{y} = ${m}x + ${b}$`, "model", `${m}x+${b}`], [`$x = ${x}$`, "input", String(x)], [`actual value ${actual}`, "observed", String(actual)]], good: "$r$ = actual minus predicted", bad: "$r$ = predicted minus actual", anchorQ: `What does the model predict at $x = ${x}$?`, anchorA: String(pred), trans: [["predicted", `${m}*${x}+${b}`], ["actual minus predicted", `${actual}-${pred}`]], canon: `${actual}-${pred}`, latex: `${actual} - ${pred}` }),
        params: { variant, m, b, x, actual }
      };
    }
    const steps = [
      st(`Substitute $x = ${x}$ into the model.`, `\\hat{y} = ${m}(${x}) + ${b}`),
      st("Multiply, and then add.", `\\hat{y} = ${m * x} + ${b} = ${pred}`)
    ];
    return {
      stem: `A scatterplot of ${cx.x} and ${cx.y} has a line of best fit $\\hat{y} = ${m}x + ${b}$. According to the line, what is the predicted ${cx.y} when ${cx.x} is ${x}?`,
      variant,
      band: 1,
      answer: String(pred),
      choices: numeric(R(pred), spread(rng, R(pred), distinct(R(pred), [
        [m * x, "+substitution_slip", "Do not forget the constant term."],
        [m + x + b, "+substitution_slip", "The slope multiplies $x$."],
        [x + b, "+substitution_slip", `This leaves out the slope. Multiply $x$ by ${m} before adding ${b}.`],
        [(m + b) * x, "+substitution_slip", `This multiplies both numbers by ${x}. Only the ${m} multiplies $x$.`],
        [m * (x + b), "+substitution_slip", `Multiply ${m} by ${x} first, and then add ${b}. The ${b} is not multiplied by ${m}.`],
        [b * x + m, "+slope_vs_intercept_swap", `This trades the slope and the constant. The ${m} multiplies $x$.`]
      ])!)),
      steps,
      fadedSteps: faded(steps),
      hints: ["Replace $x$ in the equation of the line.", `Put ${x} in place of $x$: $\\hat{y} = ${m}(${x}) + ${b}$. Multiply first.`],
      wordScaffold: ws({ target: `the predicted ${cx.y}`, units: cx.yu, clues: [[`$\\hat{y} = ${m}x + ${b}$`, "model", `${m}x+${b}`], [`${cx.x} is ${x}`, "input", String(x)]], good: `$\\hat{y}$ = predicted ${cx.y}`, bad: `$\\hat{y}$ = the actual ${cx.y}`, anchorQ: "What does the model predict at $x = 0$?", anchorA: String(b), trans: [["substitute", `${m}*${x}+${b}`]], canon: `${m}*${x}+${b}`, latex: `${m}(${x}) + ${b}` }),
      params: { variant, m, b, x }
    };
  },
  verify(p) {
    const q = metaOf(p).params;
    const key = p.choices?.find((c) => c.isCorrect)?.latex;
    const pred = q.m * q.x + q.b;
    return key === String(q.variant === "residual" ? q.actual - pred : pred) && choiceIntegrity(p);
  }
};

/* ---------- U7.S4 · two-way tables & conditional probability ---------- */

export const u7s4: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["cond", "rel", "col"] as const);
        const g = rng.pick([["Freshman", "Sophomore", "Prefers music", "Prefers sports"], ["Under 30", "30 and over", "Owns a bike", "Does not own a bike"], ["Morning", "Evening", "On time", "Late"]]) as [string, string, string, string];
        const [a, b, c, d] = [rng.int(5, 40), rng.int(5, 40), rng.int(5, 40), rng.int(5, 40)];
        const rowA = a + b;
        const rowB = c + d;
        const colA = a + c;
        const N = a + b + c + d;
        const visual = visualTable(["", g[2], g[3], "Total"], [[g[0], String(a), String(b), String(rowA)], [g[1], String(c), String(d), String(rowB)], ["Total", String(colA), String(b + d), String(N)]]);
        let num: number;
        let den: number;
        let stem: string;
        let trapDen: number;
        if (variant === "cond") {
          num = a;
          den = rowA;
          trapDen = N;
          stem = `The table shows survey results. If one ${g[0].toLowerCase()} respondent is selected at random, what is the probability that the respondent's answer is "${g[2]}"? (Enter a fraction in lowest terms.)`;
        } else if (variant === "rel") {
          num = a;
          den = N;
          trapDen = rowA;
          stem = `The table shows survey results. If one respondent is selected at random from all respondents, what is the probability that the respondent is in "${g[0]}" and answered "${g[2]}"? (Enter a fraction in lowest terms.)`;
        } else {
          num = a;
          den = colA;
          trapDen = N;
          stem = `The table shows survey results. Of the respondents whose answer was "${g[2]}", what fraction are "${g[0]}"? (Enter a fraction in lowest terms.)`;
        }
        const ans = Rational.of(num, den);
        const trap = Rational.of(num, trapDen);
        if (!fits(rs(ans)) || !fits(rs(trap)) || rs(ans) === rs(trap)) return null;
        const steps = [
          st(variant === "cond" ? `The respondent is chosen from the "${g[0]}" row, so its total is the denominator.` : variant === "rel" ? "The respondent is chosen from everyone, so the grand total is the denominator." : `The question asks about respondents who answered "${g[2]}", so that column's total is the denominator.`, variant === "cond" ? `${a} + ${b} = ${den}` : variant === "rel" ? `${a} + ${b} + ${c} + ${d} = ${den}` : `${a} + ${c} = ${den}`),
          st(`The "${g[0]}" row and the "${g[2]}" column meet at ${a}. That is the numerator.`, `\\frac{${num}}{${den}}`),
          st(ans.d === BigInt(den) ? "The top and bottom share no factor, so the fraction is already in lowest terms." : "Write the fraction in lowest terms.", fracEq(num, den))
        ];
        return {
          stem,
          visual,
          variant,
          band: 3,
          spr: true,
          answer: rs(ans),
          steps,
          fadedSteps: faded(steps),
          hints: ["Which group does the question restrict to?", variant === "cond" ? `Look only at the "${g[0]}" row. What is its total?` : variant === "rel" ? `The question chooses from all ${N} respondents. Which cell is in both the "${g[0]}" row and the "${g[2]}" column?` : `Look only at the "${g[2]}" column. What is its total?`],
          traps: [{ tag: "cond_prob_wrong_denom", match: rs(trap), feedback: "The denominator is the group you are given, not the whole table." }],
          wordScaffold: ws({ target: "a probability from the table", clues: [["the table", "counts", `${a},${b},${c},${d}`]], good: "$P$ = matching cell / the stated group", bad: "$P$ = matching cell / grand total", anchorQ: "What is the grand total?", anchorA: String(N), trans: [["matching cell", String(num)], ["stated group", String(den)]], canon: `${num}/${den}`, latex: `\\frac{${num}}{${den}}` }),
          params: { variant, a, b, c, d }
        };
      },
      () => ({ stem: "The table shows survey results. Of the respondents whose answer was \"Yes\", what fraction are \"Group A\"? (Enter a fraction in lowest terms.)", visual: visualTable(["", "Yes", "No", "Total"], [["Group A", "10", "10", "20"], ["Group B", "10", "20", "30"], ["Total", "20", "30", "50"]]), variant: "col", band: 3, spr: true, answer: "1/2", ...worked([st("Only the people who answered Yes count, so use that column.", "10 + 10 = 20"), st("Divide the Group A count by that total.", "\\frac{10}{20} = \\frac{1}{2}")]), hints: ["Which group is the question about?", "Look only at the Yes column. Its total, 20, is the denominator."], traps: [{ tag: "cond_prob_wrong_denom", match: "1/5", feedback: "Use the given group." }], wordScaffold: ws({ target: "a probability", clues: [["table", "counts", "10"]], good: "$P$ = cell / group", bad: "$P$ = cell / total", anchorQ: "Grand total?", anchorA: "50", trans: [["cell", "10"]], canon: "10/20", latex: "\\frac{10}{20}" }), params: { variant: "col", a: 10, b: 10, c: 10, d: 20 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const N = q.a + q.b + q.c + q.d;
    const exp = m.variant === "cond" ? Rational.of(q.a, q.a + q.b) : m.variant === "rel" ? Rational.of(q.a, N) : Rational.of(q.a, q.a + q.c);
    const v = p.visual as { rows: string[][] } | null;
    const totalOk = v?.rows?.[2]?.[3] === String(N) && v?.rows?.[0]?.[1] === String(q.a);
    return Rational.parse(p.answer.canonical).eq(exp) && totalOk;
  }
};

/* ---------- U7.S5 · sampling, margin of error & scope ---------- */

const PLACES = ["Maple Grove", "Riverton", "Cedar Falls", "Lakeview", "Oakdale", "Pinehurst", "Brookfield", "Fairmont"];
const TOPICS = ["a new recycling program", "extending library hours", "building a skate park", "a four-day school week", "adding bike lanes"];

export const u7s5: SkillGen = {
  make(rng) {
    const variant = rng.pick(["scope", "moe", "bias"] as const);
    const place = rng.pick(PLACES);
    const topic = rng.pick(TOPICS);
    const n = rng.pick([150, 200, 300, 400, 500, 800]);
    if (variant === "moe") {
      const pc = rng.int(30, 70);
      const e = rng.int(2, 6);
      const key = pc + e - 1;
      const wrong = [pc + e + 2, pc - e - 2, pc + e + 5, pc - e - 4, pc + e + 1];
      return {
        stem: `A poll of ${n} randomly selected residents of ${place} found that ${pc}% support ${topic}. The margin of error is ${e} percentage points. Which of the following is a plausible value for the percent of all ${place} residents who support it?`,
        variant,
        band: 4,
        answer: String(key),
        choices: numeric(R(key), wrong.map((v) => [v, "margin_of_error_bounds", `The plausible values are ${pc} ± ${e}, from ${pc - e} to ${pc + e}.`])),
        steps: [
          st("Subtract the margin of error from the estimate, and add it.", `${pc} - ${e} = ${pc - e},\\quad ${pc} + ${e} = ${pc + e}`),
          st("Plausible values for all residents are between those two numbers.", `${pc - e} \\le p \\le ${pc + e}`),
          st("Only one choice is in that interval.", `${pc - e} \\le ${key} \\le ${pc + e}`)
        ],
        hints: ["Add and subtract the margin of error from the estimate.", `The estimate is ${pc}% and the margin of error is ${e}. Find $${pc} - ${e}$ and $${pc} + ${e}$. Which choice is between them?`],
        params: { variant, pc, e }
      };
    }
    if (variant === "scope") {
      const key = `All residents of ${place}`;
      return {
        stem: `A researcher randomly selected ${n} residents from a complete list of residents of ${place} and asked whether they support ${topic}. For which group is it most reasonable to generalize the results?`,
        variant,
        band: 3,
        answer: key,
        choices: { key: { label: key }, wrong: [{ label: "All residents of the state", tag: "overgeneralize_sample_bias", fb: "Results generalize only to the population the sample was randomly drawn from." }, { label: `Only the ${n} residents surveyed`, tag: "+random_sample_too_narrow", fb: "A random sample supports a claim about the whole population it came from." }, { label: "All people in the country", tag: "overgeneralize_sample_bias", fb: "Results generalize only to the population sampled." }] },
        steps: [
          st(`The ${n} people were chosen at random from a complete list of residents of ${place}, so every resident had the same chance of being chosen.`),
          st(`That means the results can describe the whole list, not only the ${n} people who answered.`),
          st(`People who live outside ${place} were never on the list, so the results can't describe the state or the country.`)
        ],
        hints: ["What population was the sample drawn from, and how?", `The ${n} people came from a complete list of residents of ${place}. Who was on that list, and who was not?`],
        params: { variant, place }
      };
    }
    const venue = rng.pick(["outside a gym", "at a sports stadium", "outside a hardware store", "at a farmers market"]);
    const key = `Randomly select ${n} residents from a list of all residents of ${place}`;
    return {
      stem: `A city official wants to know whether residents of ${place} support ${topic}. Which sampling method is most likely to give results representative of all residents?`,
      variant,
      band: 3,
      answer: key,
      choices: { key: { label: key }, wrong: [{ label: `Survey the first ${n} people who walk ${venue}`, tag: "overgeneralize_sample_bias", fb: "People at one location are not representative of everyone." }, { label: `Survey ${n} volunteers who respond to a social media post`, tag: "+overgeneralize_sample_bias", fb: "Volunteers self-select and are not representative." }, { label: `Survey ${n} residents of one neighborhood`, tag: "overgeneralize_sample_bias", fb: "One neighborhood does not represent the whole city." }] },
      steps: [
        st(`Surveying people ${venue} leaves out every resident who doesn't go there.`),
        st("Volunteers from a social media post choose themselves. Residents who didn't see the post, or don't care about the topic, are left out."),
        st(`One neighborhood leaves out everyone who lives in the rest of ${place}.`),
        st("A random choice from the full list gives every resident the same chance, so that sample is the most likely to be representative.")
      ],
      hints: ["Does everyone in the population have a chance of being chosen?", `For each choice, ask who in ${place} could never be picked.`],
      params: { variant, place, n }
    };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const key = p.choices?.find((c) => c.isCorrect);
    if (!choiceIntegrity(p) || !key) return false;
    if (m.variant === "moe") {
      const inside = (p.choices ?? []).filter((c) => Number(c.latex) >= q.pc - q.e && Number(c.latex) <= q.pc + q.e);
      return inside.length === 1 && inside[0] === key;
    }
    if (m.variant === "scope") return key.label === `All residents of ${q.place}`;
    return !!key.label?.startsWith("Randomly select") && (p.choices ?? []).filter((c) => c.label?.startsWith("Randomly select")).length === 1;
  }
};
