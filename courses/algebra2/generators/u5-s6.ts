/**
 * Algebra 2 Skill 5.6: Rational Models: Variation, Work & Averages
 * Spec: `docs/v2/vdm-algebra2-v2-specs/01-algebra2-curriculum-and-questions.md` §5.6
 *
 * Four question types (3 typed on drill + study/exam, 1 choice on study/exam; full WordScaffold on all 3 story types):
 * 1. Level 1 (integer, plain math): Inverse variation y = k/x.
 * 2. Level 2 (decimal, story + WordScaffold): Combined work-rate problem (exact terminating decimal).
 * 3. Level 2 (choice, story + WordScaffold): Distance/rate/time rational equation modeling a round trip with current/wind.
 * 4. Level 3 (integer, story + WordScaffold): Average cost threshold (F + ux)/x <= target.
 */
import type { WordScaffold } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import { fmtDec, gcd, latexRat, tries, type Draft, type QuestionType } from "./kit.ts";

const dollars = (v: number): string => `\\$${Number.isInteger(v) ? v : v.toFixed(2)}`;

const INVERSE_VARIATION: QuestionType = {
  name: "inverse_variation",
  level: 1,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const picked = tries(() => {
      const k = rng.pick([24, 30, 36, 40, 42, 48, 54, 60, 72, 80, 84, 90, 96, 108, 120, 144]);
      const divs = Array.from({ length: k }, (_, i) => i + 1).filter((d) => k % d === 0 && d >= 2 && d <= 24);
      if (divs.length < 3) return null;
      const x1 = rng.pick(divs);
      const y1 = k / x1;
      const x2 = rng.pick(divs.filter((d) => d !== x1 && d !== y1));
      const y2 = k / x2;
      if (y1 === y2 || y2 === x1 || y2 === x2) return null;
      // Avoid direct variation matching inverse variation.
      if (Math.abs((y1 * x2) / x1 - y2) < 1e-6) return null;
      return { k, x1, y1, x2, y2 };
    }, { k: 60, x1: 5, y1: 12, x2: 4, y2: 15 });

    const { k, x1, y1, x2, y2 } = picked;
    // Independent second check: x1 * y1 === x2 * y2.
    if (x1 * y1 !== x2 * y2 || k !== x1 * y1) {
      throw new Error(`5.6 inverse_variation check failed: ${x1}*${y1} vs ${x2}*${y2}`);
    }

    const directSlip = (y1 * x2) / x1;

    return {
      prompt: `$y$ varies inversely with $x$, and $y = ${y1}$ when $x = ${x1}$. Find $y$ when $x = ${x2}$.`,
      answerType: "integer",
      canonical: String(y2),
      answerLatex: String(y2),
      hints: [
        "When $y$ varies inversely with $x$, the product $xy = k$ stays constant (equivalently $y = \\frac{k}{x}$). Find $k$ first, then divide by the new $x$.",
        `Use $k = x \\cdot y = ${x1} \\cdot ${y1} = ${k}$, then evaluate $y = \\frac{${k}}{${x2}}$.`
      ],
      steps: [
        { latex: `k = x \\cdot y = ${x1} \\cdot ${y1} = ${k}`, annotation: "Find the constant of variation $k$ using the given pair." },
        { latex: `y = \\frac{${k}}{${x2}} = ${y2}`, annotation: `Substitute $x = ${x2}$ into $y = \\frac{${k}}{x}$ and verify $${x2} \\cdot ${y2} = ${k}$.` }
      ],
      slips: [
        ...(Number.isInteger(directSlip)
          ? [{ match: String(directSlip), tag: "direct_inverse_swap", why: "Inverse variation uses $y = \\frac{k}{x}$ (constant product $xy$), not direct variation $y = kx$." }]
          : []),
        { match: String(k), tag: "direct_inverse_swap", why: `$${k}$ is the constant of variation $k$. Still divide $k$ by $x = ${x2}$ to find $y$.` },
        { match: String(y1 + (x2 - x1)), tag: "direct_inverse_swap", why: "Inverse variation keeps the product $xy$ constant, not the difference between $x$ and $y$." }
      ]
    };
  }
};

interface WorkSetting {
  whoA: string;
  whoB: string;
  job: string;
  unit: string;
  phraseA(a: number): string;
  phraseB(b: number): string;
}

const WORK_SETTINGS: readonly WorkSetting[] = [
  { whoA: "Ana", whoB: "Ben", job: "paints a room", unit: "hours", phraseA: (a) => `Ana paints a room in ${a} hours`, phraseB: (b) => `Ben in ${b} hours` },
  { whoA: "Hose A", whoB: "Hose B", job: "fills a garden tank", unit: "hours", phraseA: (a) => `Hose A fills a garden tank in ${a} hours`, phraseB: (b) => `Hose B in ${b} hours` },
  { whoA: "Press 1", whoB: "Press 2", job: "prints a batch of flyers", unit: "hours", phraseA: (a) => `Press 1 prints a batch of flyers in ${a} hours`, phraseB: (b) => `Press 2 in ${b} hours` },
  { whoA: "Maya", whoB: "Owen", job: "mows a community field", unit: "hours", phraseA: (a) => `Maya mows a community field in ${a} hours`, phraseB: (b) => `Owen in ${b} hours` },
  { whoA: "Pump 1", whoB: "Pump 2", job: "drains a fountain basin", unit: "hours", phraseA: (a) => `Pump 1 drains a fountain basin in ${a} hours`, phraseB: (b) => `Pump 2 in ${b} hours` },
  { whoA: "Priya", whoB: "Liam", job: "catalogs a crate of books", unit: "hours", phraseA: (a) => `Priya catalogs a crate of books in ${a} hours`, phraseB: (b) => `Liam in ${b} hours` }
];

/** Exact-decimal work-rate pairs (a, b) where a*b/(a+b) terminates cleanly. */
const WORK_PAIRS: readonly [number, number][] = [
  [4, 6], [2, 8], [3, 6], [6, 10], [4, 12], [5, 20], [10, 15], [8, 12],
  [6, 14], [5, 15], [4, 16], [3, 12], [12, 20], [10, 40], [6, 18],
  [4, 21], [6, 19], [8, 17], [12, 13], [15, 10], [20, 30], [12, 28],
  [8, 32], [5, 45], [6, 24], [14, 11], [9, 16], [11, 14], [7, 18]
];

const WORK_RATE: QuestionType = {
  name: "work_rate",
  level: 2,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const setting = rng.pick(WORK_SETTINGS);
    const [a, b] = rng.pick(WORK_PAIRS);
    const t = (a * b) / (a + b);
    const tStr = fmtDec(t);

    // Independent second check: 1/a + 1/b === 1/t and t < min(a, b) and exact decimal.
    const rateSum = 1 / a + 1 / b;
    if (Math.abs(rateSum - 1 / t) > 1e-9 || t >= Math.min(a, b) || Math.abs(Number(tStr) - t) > 1e-9) {
      throw new Error(`5.6 work_rate check failed for (${a}, ${b}) -> ${t}`);
    }

    const g = gcd(a * b, a + b);
    const numSimp = (a * b) / g;
    const denSimp = (a + b) / g;
    const faster = Math.min(a, b);
    // Concrete anchor uses t_trial = faster (always > t, never equal to t).
    const doneAtFaster = fmtDec(faster / a + faster / b);

    const scaffold: WordScaffold = {
      targetPrompt: "Find the total time needed when both work together.",
      targetQuantity: "combined time to complete one job",
      targetUnits: setting.unit,
      noisePhrases: [],
      cluePhrases: [
        { text: `${a} ${setting.unit}`, role: "first rate", mathPiece: `\\frac{1}{${a}}` },
        { text: `${b} ${setting.unit}`, role: "second rate", mathPiece: `\\frac{1}{${b}}` }
      ],
      varPrompt: "What does the unknown variable $t$ stand for?",
      varOptions: [
        { label: `The number of ${setting.unit} needed working together`, correct: true },
        { label: "The fraction of the job finished per hour", correct: false },
        { label: `The sum of the two individual times, in ${setting.unit}`, correct: false }
      ],
      concreteCheck: {
        prompt: `Test $t = ${faster}$ ${setting.unit}: how many jobs would they finish together in ${faster} ${setting.unit}?`,
        answer: `In ${faster} ${setting.unit}, they would finish ${doneAtFaster} jobs (more than 1), so the real time must be less than ${faster} ${setting.unit}.`
      },
      translationSteps: [
        { english: `${setting.whoA}'s fraction of the job per hour`, mathLatex: `\\frac{1}{${a}}` },
        { english: `${setting.whoB}'s fraction of the job per hour`, mathLatex: `\\frac{1}{${b}}` },
        { english: "Combined rate equals 1 job per $t$ hours", mathLatex: `\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{1}{t}` }
      ],
      modelLatex: `\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{1}{t}`,
      modelCanonical: `1/${a} + 1/${b} = 1/t`,
      unitLabel: setting.unit,
      sanityQuestion: `Working together must be faster than the faster partner alone (${faster} ${setting.unit}). Is your answer less than ${faster}?`,
      sanityAnswer: `Yes — adding a second helper always reduces the time below ${faster} ${setting.unit}.`,
      unitTrapCheck: `Keep all times in ${setting.unit} and rates in jobs per hour.`
    };

    const avg = (a + b) / 2;
    return {
      prompt: `${setting.phraseA(a)} and ${setting.phraseB(b)}. Find how many ${setting.unit} they need together. Give an exact decimal.`,
      answerType: "decimal",
      canonical: tStr,
      answerLatex: tStr,
      requiredForm: "decimal",
      wordScaffold: scaffold,
      hints: [
        "Add their rates (jobs per hour), not their times. Together, $\\frac{1}{a} + \\frac{1}{b} = \\frac{1}{t}$.",
        `Combine the rates: $\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}} = \\frac{1}{t}$, then take the reciprocal to find $t$.`
      ],
      steps: [
        { latex: `\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{1}{t}`, annotation: "Add the two work rates (fraction of the job completed per hour) and set equal to the combined rate." },
        { latex: `\\frac{${b} + ${a}}{${a * b}} = \\frac{${a + b}}{${a * b}} = \\frac{1}{t}`, annotation: "Combine the fractions using a common denominator." },
        {
          latex: denSimp === 1 ? `t = ${tStr}` : `t = \\frac{${numSimp}}{${denSimp}} = ${tStr}`,
          annotation: `Take the reciprocal to solve for $t$ and write the exact decimal: $${tStr}$ ${setting.unit}.`
        }
      ],
      slips: [
        { match: String(a + b), tag: "times_added_not_rates", why: "Add the work rates ($\\frac{1}{a} + \\frac{1}{b}$), not the times — working together takes less time than either partner alone." },
        { match: fmtDec(avg), tag: "times_added_not_rates", why: "Do not average the two times. Working together must be faster than the faster person alone." },
        { match: String(Math.abs(a - b)), tag: "times_added_not_rates", why: "Combine rates with $\\frac{1}{a} + \\frac{1}{b} = \\frac{1}{t}$ rather than subtracting the times." }
      ]
    };
  }
};

interface TripSetting {
  traveler: string;
  medium: string;
  withWord: string;
  againstWord: string;
  stillPhrase: string;
  unit: string;
}

const TRIP_SETTINGS: readonly TripSetting[] = [
  { traveler: "A kayaker", medium: "river current", withWord: "downstream", againstWord: "upstream", stillPhrase: "still water", unit: "mph" },
  { traveler: "A cyclist", medium: "steady wind", withWord: "with the wind", againstWord: "against the wind", stillPhrase: "calm air", unit: "mph" },
  { traveler: "A small plane", medium: "jet stream", withWord: "with the tailwind", againstWord: "into the headwind", stillPhrase: "still air", unit: "mph" },
  { traveler: "A ferry", medium: "channel current", withWord: "with the current", againstWord: "against the current", stillPhrase: "calm water", unit: "mph" },
  { traveler: "A rower", medium: "canal current", withWord: "downstream", againstWord: "upstream", stillPhrase: "still water", unit: "mph" },
  { traveler: "A delivery drone", medium: "cross-valley wind", withWord: "with the wind", againstWord: "against the wind", stillPhrase: "calm air", unit: "mph" }
];

const TRIP_MODEL_CHOICE: QuestionType = {
  name: "trip_model_choice",
  level: 2,
  weight: 3,
  drill: false,
  make(rng: Rng): Draft {
    const setting = rng.pick(TRIP_SETTINGS);
    const picked = tries(() => {
      const d = rng.pick([6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30]);
      const w = rng.pick([2, 3, 4, 5]);
      const t = rng.pick([3, 4, 5, 6, 7, 8]);
      if (d <= w * 2) return null;
      return { d, w, t };
    }, { d: 12, w: 2, t: 5 });

    const { d, w, t } = picked;
    const rightTex = `\\frac{${d}}{r + ${w}} + \\frac{${d}}{r - ${w}} = ${t}`;
    const avgTex = `\\frac{${2 * d}}{r} = ${t}`;
    const multTex = `${d}(r + ${w}) + ${d}(r - ${w}) = ${t}`;
    const invTex = `\\frac{r + ${w}}{${d}} + \\frac{r - ${w}}{${d}} = ${t}`;

    // Concrete trial check: pick rTrial = w + d (so rTrial - w = d -> return leg takes exactly 1 hour).
    const rTrial = w + d;
    const outDen = rTrial + w;

    const scaffold: WordScaffold = {
      targetPrompt: "Choose the equation that matches the total time for both legs of the trip.",
      targetQuantity: "equation relating still-speed $r$ to total travel time",
      targetUnits: "hours",
      noisePhrases: [],
      cluePhrases: [
        { text: `${d} miles`, role: "distance each way", mathPiece: String(d) },
        { text: `${w} ${setting.unit}`, role: "current/wind speed", mathPiece: `r \\pm ${w}` },
        { text: `${t} hours`, role: "total round-trip time", mathPiece: String(t) }
      ],
      varPrompt: "What does $r$ represent in the model?",
      varOptions: [
        { label: `The speed in ${setting.stillPhrase}, in ${setting.unit}`, correct: true },
        { label: "The total distance traveled, in miles", correct: false },
        { label: "The time spent going outbound, in hours", correct: false }
      ],
      concreteCheck: {
        prompt: `If the speed in ${setting.stillPhrase} were ${rTrial} ${setting.unit}, how long would the leg ${setting.againstWord} take?`,
        answer: `Going ${setting.againstWord}, the effective speed is ${rTrial} − ${w} = ${d} ${setting.unit}, so ${d} miles takes 1 hour, while the other leg at ${outDen} ${setting.unit} takes less than 1 hour.`
      },
      translationSteps: [
        { english: `Time ${setting.withWord} = distance divided by faster speed`, mathLatex: `\\frac{${d}}{r + ${w}}` },
        { english: `Time ${setting.againstWord} = distance divided by slower speed`, mathLatex: `\\frac{${d}}{r - ${w}}` },
        { english: "Sum of the two times equals total time", mathLatex: rightTex }
      ],
      modelLatex: rightTex,
      modelCanonical: `${d}/(r + ${w}) + ${d}/(r - ${w}) = ${t}`,
      unitLabel: "hours",
      sanityQuestion: "Does time equal distance divided by speed, or speed divided by distance?",
      sanityAnswer: "Time equals distance divided by speed (miles divided by miles per hour gives hours).",
      unitTrapCheck: "Check that distance is in miles, speed is in mph, and total time is in hours."
    };

    return {
      prompt: `${setting.traveler} travels ${d} miles ${setting.withWord} and ${d} miles back ${setting.againstWord} against a ${w} ${setting.unit} ${setting.medium}. The round trip takes ${t} hours. Letting $r$ be the speed in ${setting.stillPhrase} (in ${setting.unit}), which equation models the trip?`,
      answerType: "choice",
      canonical: "",
      wordScaffold: scaffold,
      choices: [
        { label: `$${rightTex}$`, latex: rightTex, right: true },
        {
          label: `$${avgTex}$`,
          latex: avgTex,
          tag: "average_speed_averaged",
          why: `The ${setting.medium} does not cancel out over equal distances because more time is spent traveling at the slower speed $r - ${w}$.`
        },
        {
          label: `$${multTex}$`,
          latex: multTex,
          tag: "direct_inverse_swap",
          why: "Time is distance divided by speed ($t = \\frac{d}{s}$), not distance multiplied by speed."
        },
        {
          label: `$${invTex}$`,
          latex: invTex,
          tag: "times_added_not_rates",
          why: "Each leg's time is $\\frac{\\text{distance}}{\\text{speed}}$, not $\\frac{\\text{speed}}{\\text{distance}}$."
        }
      ],
      hints: [
        "Use $\\text{time} = \\frac{\\text{distance}}{\\text{speed}}$ for each leg separately, then add the two times to equal the total round-trip time.",
        `The two effective speeds are $r + ${w}$ (${setting.withWord}) and $r - ${w}$ (${setting.againstWord}), each covering $${d}$ miles.`
      ],
      steps: [
        { latex: `t_{\\text{out}} = \\frac{${d}}{r + ${w}}, \\quad t_{\\text{back}} = \\frac{${d}}{r - ${w}}`, annotation: "Write the time for each leg using distance divided by effective speed." },
        { latex: rightTex, annotation: `Add the two leg times and set the sum equal to the total trip time of $${t}$ hours.` }
      ]
    };
  }
};

interface CostSetting {
  plural: string;
  verb: string;
}

const COST_SETTINGS: readonly CostSetting[] = [
  { plural: "shirts", verb: "Making" },
  { plural: "tote bags", verb: "Stitching" },
  { plural: "ceramic mugs", verb: "Casting" },
  { plural: "yearbooks", verb: "Binding" },
  { plural: "water bottles", verb: "Engraving" },
  { plural: "posters", verb: "Printing" }
];

const AVERAGE_COST: QuestionType = {
  name: "average_cost",
  level: 3,
  weight: 3,
  drill: true,
  make(rng: Rng): Draft {
    const setting = rng.pick(COST_SETTINGS);
    const picked = tries(() => {
      const u = rng.int(4, 14);
      const delta = rng.pick([0.5, 1.25, 1.5, 2, 2.5, 4, 5]);
      const n = rng.pick([40, 50, 60, 80, 100, 120, 150, 160, 200, 240, 250, 300]);
      const F = Math.round(n * delta);
      if (Math.abs(F - n * delta) > 1e-6) return null;
      if (F < 150 || F > 1500) return null;
      const target = u + delta;
      return { F, u, delta, n, target };
    }, { F: 500, u: 8, delta: 2.5, n: 200, target: 10.5 });

    const { F, u, delta, n, target } = picked;
    // Independent second check: average cost at n is <= target, and at n - 1 is > target.
    const atN = (F + u * n) / n;
    const atPrev = (F + u * (n - 1)) / (n - 1);
    if (atN > target + 1e-9 || atPrev <= target + 1e-9) {
      throw new Error(`5.6 average_cost check failed: atN=${atN}, atPrev=${atPrev}, target=${target}`);
    }

    const targetStr = dollars(target);
    const trialX = Math.floor(n / 2);
    const trialAvg = (F + u * trialX) / trialX;
    const trialAvgStr = dollars(trialAvg);

    const scaffold: WordScaffold = {
      targetPrompt: `Find the smallest whole number of ${setting.plural} that brings the average cost per item to ${targetStr} or less.`,
      targetQuantity: `minimum number of ${setting.plural}`,
      targetUnits: setting.plural,
      noisePhrases: [],
      cluePhrases: [
        { text: `${F} + ${u}x`, role: "total cost", mathPiece: `${F} + ${u}x` },
        { text: `${targetStr} or less`, role: "average cost limit", mathPiece: `\\le ${fmtDec(target)}` }
      ],
      varPrompt: "What does $x$ represent?",
      varOptions: [
        { label: `The number of ${setting.plural} produced`, correct: true },
        { label: "The average cost per item, in dollars", correct: false },
        { label: "The fixed setup cost, in dollars", correct: false }
      ],
      concreteCheck: {
        prompt: `Test $x = ${trialX}$ ${setting.plural}: what is the average cost per item?`,
        answer: `The total cost is ${dollars(F + u * trialX)}, so dividing by ${trialX} gives ${trialAvgStr} per item — still above ${targetStr}, so more than ${trialX} are needed.`
      },
      translationSteps: [
        { english: "Average cost = total cost divided by number of items", mathLatex: `\\frac{${F} + ${u}x}{x}` },
        { english: `Average cost is at most ${targetStr}`, mathLatex: `\\frac{${F} + ${u}x}{x} \\le ${fmtDec(target)}` }
      ],
      modelLatex: `\\frac{${F} + ${u}x}{x} \\le ${fmtDec(target)}`,
      modelCanonical: `(${F} + ${u}*x)/x <= ${fmtDec(target)}`,
      unitLabel: setting.plural,
      sanityQuestion: `Can the average cost ever drop below ${dollars(u)} per item?`,
      sanityAnswer: `No — each extra item adds ${dollars(u)}, so ${dollars(u)} is the horizontal asymptote and the average cost always stays above it.`,
      unitTrapCheck: `Answer in whole ${setting.plural}, not in dollars.`
    };

    const forgotU = Math.round(F / target);
    const divByU = Math.round(F / u);

    return {
      prompt: `${setting.verb} $x$ ${setting.plural} costs $${F} + ${u}x$ dollars. Find the fewest ${setting.plural} that bring the average cost to ${targetStr} or less.`,
      answerType: "integer",
      canonical: String(n),
      answerLatex: String(n),
      wordScaffold: scaffold,
      hints: [
        "Average cost is total cost divided by $x$: $\\frac{\\text{total cost}}{x}$. Set up the inequality and multiply both sides by $x$ (which is positive).",
        `Write $\\frac{${F} + ${u}x}{x} \\le ${fmtDec(target)}$, multiply both sides by $x > 0$ to get $${F} + ${u}x \\le ${fmtDec(target)}x$, and solve for $x$.`
      ],
      steps: [
        { latex: `\\frac{${F} + ${u}x}{x} \\le ${fmtDec(target)}`, annotation: "Divide the total cost by $x$ to represent the average cost per item." },
        { latex: `${F} + ${u}x \\le ${fmtDec(target)}x`, annotation: "Because $x > 0$, multiplying both sides by $x$ keeps the inequality direction unchanged." },
        { latex: `${F} \\le ${fmtDec(delta)}x \\implies x \\ge ${n}`, annotation: `Subtract $${u}x$ from both sides and divide by $${fmtDec(delta)}$: at least $${n}$ ${setting.plural} are needed.` }
      ],
      slips: [
        ...(forgotU !== n ? [{ match: String(forgotU), tag: "lcd_missed_a_term", why: `Remember to include the $${u}x$ per-item cost: you need $${F} \\le (${fmtDec(target)} - ${u})x = ${fmtDec(delta)}x$, not $${F} \\le ${fmtDec(target)}x$.` }] : []),
        ...(divByU !== n ? [{ match: String(divByU), tag: "direct_inverse_swap", why: `Divide the fixed cost $${F}$ by the margin above unit cost ($${fmtDec(target)} - ${u} = ${fmtDec(delta)}$), not by $${u}$.` }] : []),
        { match: String(n - 1), tag: "boundary_only", why: `At $x = ${n - 1}$, the average cost is slightly above ${targetStr}; the threshold is reached at $x = ${n}$.` }
      ]
    };
  }
};

export const S56: readonly QuestionType[] = [INVERSE_VARIATION, WORK_RATE, TRIP_MODEL_CHOICE, AVERAGE_COST];
