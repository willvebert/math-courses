/** Unit 6 generators: ratios, unit conversion, percents, successive percents, density and average speed. All word + faded. */
import { Rational } from "@vdm/math-kernel";
import { faded, fits, gcd, metaOf, rs, sample, type Draft, type SkillGen } from "./kit.ts";
import { st, worked, ws } from "./kit2.ts";

const NAMES = [
  { a: "red", b: "blue", noun: "marbles" },
  { a: "fiction", b: "nonfiction", noun: "books" },
  { a: "adult", b: "student", noun: "tickets" },
  { a: "junior", b: "senior", noun: "members" }
];

/* ---------- U6.S1 · ratios & proportions ---------- */

export const u6s1: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["whole", "partpart", "prop"] as const);
        const cx = rng.pick(NAMES);
        if (variant === "prop") {
          const [p, q] = [rng.int(2, 9), rng.int(2, 9)];
          if (p === q || gcd(p, q) !== 1) return null;
          const k = rng.int(2, 12);
          const known = p * k;
          const ans = q * k;
          if (!fits(String(ans))) return null;
          const steps = [
            st("Set up equal ratios, with the same kind on top in both.", `\\frac{${p}}{${q}} = \\frac{${known}}{x}`),
            st("Cross-multiply.", `${p}x = ${q}\\cdot ${known} = ${q * known}`),
            st(`Divide by ${p}.`, `x = \\frac{${q * known}}{${p}} = ${ans}`)
          ];
          return {
            stem: `The ratio of ${cx.a} to ${cx.b} ${cx.noun} is $${p}:${q}$. There are ${known} ${cx.a} ${cx.noun}. How many ${cx.b} ${cx.noun} are there?`,
            variant,
            band: 2,
            spr: true,
            answer: String(ans),
            steps,
            fadedSteps: faded(steps),
            hints: ["Match the same parts on the same side of each ratio.", `Write $\\frac{${p}}{${q}} = \\frac{${known}}{x}$. What do you multiply ${p} by to get ${known}?`],
            traps: [{ tag: "part_to_part_vs_whole", match: String(known + ans), feedback: "That is the total; the question asks for one part." }].filter((t) => fits(t.match)),
            wordScaffold: ws({ target: `the number of ${cx.b} ${cx.noun}`, units: cx.noun, clues: [[`ratio ${p}:${q}`, "part to part", `${p}/${q}`], [`${known} ${cx.a} ${cx.noun}`, "known part", String(known)]], good: `$x$ = number of ${cx.b} ${cx.noun}`, bad: `$x$ = the total number`, anchorQ: `If there were ${p} ${cx.a} ${cx.noun}, how many ${cx.b} ${cx.noun} would there be?`, anchorA: String(q), trans: [["ratio of the parts", `${p}/${q}`], ["known over unknown", `${known}/x`]], canon: `${p}/${q}=${known}/x`, latex: `\\frac{${p}}{${q}} = \\frac{${known}}{x}` }),
            params: { variant, p, q, known }
          };
        }
        const [p, q] = [rng.int(1, 8), rng.int(2, 9)];
        if (p === q || gcd(p, q) !== 1) return null;
        const k = rng.int(2, 14);
        const total = (p + q) * k;
        const whichFirst = rng.next() < 0.5;
        const ans = (whichFirst ? p : q) * k;
        if (!fits(String(total)) || !fits(String(ans))) return null;
        const steps = [
          st("Add the ratio parts to find how many equal parts make the whole.", `${p} + ${q} = ${p + q}`),
          st("Divide the total by the number of parts to find the size of one part.", `${total} \\div ${p + q} = ${k}`),
          st(`There ${(whichFirst ? p : q) === 1 ? "is 1 part" : `are ${whichFirst ? p : q} parts`} for ${whichFirst ? cx.a : cx.b} ${cx.noun}.`, `${whichFirst ? p : q}\\cdot ${k} = ${ans}`)
        ];
        return {
          stem: `A collection has ${total} ${cx.noun}. The ratio of ${cx.a} to ${cx.b} ${cx.noun} is $${p}:${q}$. How many ${whichFirst ? cx.a : cx.b} ${cx.noun} are in the collection?`,
          variant: variant === "whole" ? "whole" : "partpart",
          band: 3,
          spr: true,
          answer: String(ans),
          steps,
          fadedSteps: faded(steps),
          hints: ["Add the ratio parts to find how many parts make the whole.", `There are $${p} + ${q}$ equal parts, and together they hold ${total} ${cx.noun}. How many are in one part?`],
          traps: [{ tag: "part_to_part_vs_whole", match: String(Math.round(total / (whichFirst ? q : p)) * (whichFirst ? p : q)), feedback: "A $p:q$ ratio has $p + q$ equal parts in the whole." }].filter((t) => fits(t.match) && Number(t.match) !== ans),
          wordScaffold: ws({ target: `the number of ${whichFirst ? cx.a : cx.b} ${cx.noun}`, units: cx.noun, clues: [[`${total} in all`, "whole", String(total)], [`ratio ${p}:${q}`, "part to part", `${p}+${q}`]], good: `$k$ = size of one part`, bad: `$k$ = the total`, anchorQ: `How many equal parts make up the whole?`, anchorA: String(p + q), trans: [["parts in the whole", `${p}+${q}`], ["one part", `${total}/${p + q}`]], canon: `${total}/${p + q}*${whichFirst ? p : q}`, latex: `\\frac{${total}}{${p + q}}\\cdot ${whichFirst ? p : q}` }),
          params: { variant: "whole", p, q, total, whichFirst }
        };
      },
      () => ({ stem: "A collection has 40 books. The ratio of fiction to nonfiction books is $3:5$. How many fiction books are in the collection?", variant: "whole", band: 3, spr: true, answer: "15", ...worked([st("Add the parts of the ratio.", "3 + 5 = 8"), st("Find the size of one part.", "\\frac{40}{8} = 5"), st("Fiction is 3 parts.", "3(5) = 15")]), hints: ["How many equal parts make the whole?", "The ratio has $3 + 5$ parts. Divide 40 by the number of parts."], wordScaffold: ws({ target: "the number of fiction books", clues: [["40 in all", "whole", "40"]], good: "$k$ = size of one part", bad: "$k$ = the total", anchorQ: "How many parts?", anchorA: "8", trans: [["parts", "3+5"]], canon: "40/8*3", latex: "\\frac{40}{8}\\cdot 3" }), params: { variant: "whole", p: 3, q: 5, total: 40, whichFirst: true } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const ans = Number(p.answer.canonical);
    if (m.variant === "prop") {
      for (let x = 1; x <= 500; x++) if (q.p * x === q.q * q.known) return x === ans;
      return false;
    }
    for (let a = 1; a < q.total; a++) {
      const b = q.total - a;
      if (a * q.q === b * q.p) return (q.whichFirst ? a : b) === ans;
    }
    return false;
  }
};

/* ---------- U6.S2 · unit conversions ---------- */

const CONV = [
  { from: "yard", to: "foot", f: 3, fp: "feet", yp: "yards" },
  { from: "foot", to: "inch", f: 12, fp: "inches", yp: "feet" },
  { from: "meter", to: "centimeter", f: 100, fp: "centimeters", yp: "meters" }
];

export const u6s2: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["rate", "area", "volume"] as const);
        if (variant === "rate") {
          const mph = rng.pick([15, 30, 45, 60, 75, 90]);
          const ans = (mph * 22) / 15;
          const steps = [
            st("Convert the miles in one hour to feet.", `${mph}\\cdot 5280 = ${mph * 5280}\\text{ feet per hour}`),
            st("One hour has 3,600 seconds, so divide by 3,600.", `\\frac{${mph * 5280}}{3600} = ${ans}\\text{ feet per second}`)
          ];
          return {
            stem: `A cyclist rides at a constant speed of ${mph} miles per hour. There are 5,280 feet in a mile and 3,600 seconds in an hour. What is the cyclist's speed in feet per second?`,
            variant,
            band: 3,
            spr: true,
            answer: String(ans),
            steps,
            fadedSteps: faded(steps),
            hints: ["Cancel miles with feet, and hours with seconds.", `In one hour the cyclist rides $${mph}\\cdot 5{,}280$ feet. That hour has 3,600 seconds.`],
            traps: [{ tag: "word_unit_scale_missed", match: String((mph * 5280) / 60), feedback: "Hours must also be converted to seconds, not minutes." }].filter((t) => fits(t.match) && Number(t.match) !== ans),
            wordScaffold: ws({ target: "the speed in feet per second", units: "feet per second", clues: [[`${mph} miles per hour`, "given rate", String(mph)], ["5,280 feet in a mile", "conversion", "5280"], ["3,600 seconds in an hour", "conversion", "3600"]], good: "$v$ = feet per second", bad: "$v$ = miles per hour", anchorQ: "How many feet are in 1 mile?", anchorA: "5280", trans: [["miles to feet", "\\times 5280"], ["per hour to per second", "\\div 3600"]], canon: `${mph}*5280/3600`, latex: `${mph}\\cdot\\frac{5280}{3600}`, unitTrap: "Did you convert both the distance unit and the time unit?" }),
            params: { variant, mph }
          };
        }
        const c = rng.pick(CONV);
        const n = variant === "area" ? rng.int(2, 9) : rng.int(2, c.f === 12 ? 3 : c.f === 3 ? 12 : 2);
        const pow = variant === "area" ? 2 : 3;
        const ans = n * c.f ** pow;
        if (!fits(String(ans))) return null;
        const label = variant === "area" ? "square" : "cubic";
        const steps = [
          st(`One ${label} ${c.from} measures ${Array(pow).fill(`${c.f} ${c.fp}`).join(" by ")}.`, `${c.f}^{${pow}} = ${Array(pow).fill(c.f).join("\\cdot ")} = ${c.f ** pow}`),
          st(`There are ${n} ${label} ${c.yp}, so multiply.`, `${n}\\cdot ${c.f ** pow} = ${ans}`)
        ];
        return {
          stem: `A ${variant === "area" ? "floor" : "container"} has ${variant === "area" ? "an area" : "a volume"} of ${n} ${label} ${c.yp}. There are ${c.f} ${c.fp} in 1 ${c.from}. What is the ${variant === "area" ? "area" : "volume"}, in ${label} ${c.fp}?`,
          variant,
          band: 4,
          spr: true,
          answer: String(ans),
          steps,
          fadedSteps: faded(steps),
          hints: [`${label[0]?.toUpperCase()}${label.slice(1)} units scale by the conversion raised to the power ${pow}.`, `Picture 1 ${label} ${c.from}. It measures ${Array(pow).fill(`${c.f} ${c.fp}`).join(" by ")}. How many ${label} ${c.fp} is that?`],
          traps: [{ tag: "unit_square_cube_forgot_power", match: String(n * c.f), feedback: `Raise the conversion factor to the power ${pow} for ${label} units.` }].filter((t) => fits(t.match) && Number(t.match) !== ans),
          wordScaffold: ws({ target: `the ${variant === "area" ? "area" : "volume"} in ${label} ${c.fp}`, units: `${label} ${c.fp}`, clues: [[`${n} ${label} ${c.yp}`, "given", String(n)], [`${c.f} ${c.fp} in 1 ${c.from}`, "linear conversion", String(c.f)]], good: `$A$ = ${label} ${c.fp}`, bad: `$A$ = ${label} ${c.yp}`, anchorQ: `How many ${label} ${c.fp} are in 1 ${label} ${c.from}?`, anchorA: String(c.f ** pow), trans: [["linear factor", String(c.f)], [`${label} units`, `${c.f}^${pow}`]], canon: `${n}*${c.f}^${pow}`, latex: `${n}\\cdot ${c.f}^{${pow}}`, unitTrap: `${label} units need the factor to the power ${pow}.` }),
          params: { variant, n, f: c.f, pow }
        };
      },
      () => ({ stem: "A cyclist rides at a constant speed of 30 miles per hour. There are 5,280 feet in a mile and 3,600 seconds in an hour. What is the cyclist's speed in feet per second?", variant: "rate", band: 3, spr: true, answer: "44", ...worked([st("Change miles to feet.", "30(5280) = 158400"), st("Divide by the number of seconds in an hour.", "\\frac{158400}{3600} = 44")]), hints: ["Which units must cancel?", "One hour covers $30(5280)$ feet. Then divide by the seconds in an hour."], wordScaffold: ws({ target: "the speed in feet per second", clues: [["30 mph", "rate", "30"]], good: "$v$ = feet per second", bad: "$v$ = miles per hour", anchorQ: "Feet in 1 mile?", anchorA: "5280", trans: [["convert", "x5280/3600"]], canon: "30*5280/3600", latex: "30\\cdot\\frac{5280}{3600}" }), params: { variant: "rate", mph: 30 } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const a = Rational.parse(p.answer.canonical);
    if (q.variant === "rate") return a.eq(Rational.of(q.mph * 5280, 3600)) && a.d === 1n;
    return a.eq(Rational.of(q.n).mul(Rational.of(q.f).mul(q.f).mul(q.pow === 3 ? q.f : 1)));
  }
};

/* ---------- U6.S3 · percents ---------- */

export const u6s3: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["change", "reverse", "of"] as const);
        const item = rng.pick(["a jacket", "a bike", "a game console", "a pair of shoes"]);
        if (variant === "change") {
          const a = rng.pick([20, 40, 50, 80, 120, 200, 250]);
          const pct = rng.pick([10, 15, 20, 25, 30, 40, 50, 60].filter((v) => (a * v) % 100 === 0));
          const up = rng.next() < 0.5;
          const b = up ? a + (a * pct) / 100 : a - (a * pct) / 100;
          const ans = up ? pct : -pct;
          const steps = [
            st("Find the change in the price.", `${b} - ${a} = ${b - a}`),
            st("Divide the change by the original price.", `\\frac{${b - a}}{${a}} = ${(b - a) / a}`),
            st("Multiply by 100 to write it as a percent.", `${(b - a) / a}\\cdot 100 = ${ans}`)
          ];
          return {
            stem: `The price of ${item} changed from $\\$${a}$ to $\\$${b}$. What was the percent change in the price? (Enter a decrease as a negative number.)`,
            variant,
            band: 2,
            spr: true,
            answer: String(ans),
            steps,
            fadedSteps: faded(steps),
            hints: ["Divide by the original price, not the new price.", `The price changed by $${b} - ${a}$ dollars. Compare that change with the original price, $\\$${a}$.`],
            traps: [{ tag: "reverse_percent_multiply_trap", match: String(Math.round(((b - a) / b) * 100)), feedback: "Divide by the original amount." }].filter((t) => fits(t.match) && Number(t.match) !== ans),
            wordScaffold: ws({ target: "the percent change in price", units: "percent", clues: [[`from $\\$${a}$`, "original", String(a)], [`to $\\$${b}$`, "new", String(b)]], good: "$p$ = percent change", bad: "$p$ = the new price", anchorQ: "What is the change in dollars?", anchorA: String(b - a), trans: [["change", `${b}-${a}`], ["over the original", `/${a}`]], canon: `(${b}-${a})/${a}*100`, latex: `\\frac{${b} - ${a}}{${a}}\\cdot 100` }),
            params: { variant, a, b }
          };
        }
        if (variant === "reverse") {
          const pct = rng.pick([10, 20, 25, 30, 40, 50]);
          const orig = rng.pick([40, 60, 80, 100, 120, 150, 200, 250, 400, 500]);
          if ((orig * pct) % 100 !== 0) return null;
          const sale = orig - (orig * pct) / 100;
          const steps = [
            st("Find the percent that is left after the discount.", `100\\% - ${pct}\\% = ${100 - pct}\\%`),
            st(`So ${100 - pct}% of the original price is $\\$${sale}$.`, `${(100 - pct) / 100}x = ${sale}`),
            st(`Divide by ${(100 - pct) / 100}.`, `x = \\frac{${sale}}{${(100 - pct) / 100}} = ${orig}`)
          ];
          return {
            stem: `After a ${pct}% discount, ${item} sells for $\\$${sale}$. What was the original price, in dollars?`,
            variant,
            band: 3,
            spr: true,
            answer: String(orig),
            steps,
            fadedSteps: faded(steps),
            hints: ["The sale price is a percent of the original, not the other way round.", `A ${pct}% discount leaves $100\\% - ${pct}\\%$ of the original price, $x$. That part of $x$ is $\\$${sale}$.`],
            traps: [{ tag: "reverse_percent_multiply_trap", match: rs(Rational.of(sale * (100 + pct), 100)), feedback: "Do not add the percent to the sale price; divide by the remaining fraction." }].filter((t) => fits(t.match) && Number(t.match) !== orig),
            wordScaffold: ws({ target: "the original price", units: "dollars", clues: [[`${pct}% discount`, "percent off", String(pct / 100)], [`sells for $\\$${sale}$`, "result", String(sale)]], good: "$x$ = the original price", bad: "$x$ = the sale price", anchorQ: `What percent of the original is paid?`, anchorA: `${100 - pct}%`, trans: [["remaining fraction", String((100 - pct) / 100)], ["times original equals sale", `${(100 - pct) / 100}x=${sale}`]], canon: `${sale}/${(100 - pct) / 100}`, latex: `x = \\frac{${sale}}{${(100 - pct) / 100}}` }),
            params: { variant, pct, sale }
          };
        }
        const pct = rng.pick([12, 15, 20, 25, 35, 40, 60, 75]);
        const base = rng.pick([40, 80, 120, 160, 200, 240, 400]);
        if ((base * pct) % 100 !== 0) return null;
        const ans = (base * pct) / 100;
        const steps = [
          st("Write the percent as a decimal.", `${pct}\\% = \\frac{${pct}}{100} = ${pct / 100}`),
          st(`Multiply by the ${base} students in the survey.`, `${pct / 100}\\cdot ${base} = ${ans}`)
        ];
        return {
          stem: `A survey of ${base} students found that ${pct}% of them walk to school. How many of the students walk to school?`,
          variant,
          band: 1,
          spr: true,
          answer: String(ans),
          steps,
          fadedSteps: faded(steps),
          hints: ["Percent means per hundred.", `Write ${pct}% as $\\frac{${pct}}{100} = ${pct / 100}$. You need that part of ${base} students.`],
          traps: [{ tag: "percent_of_vs_greater_than", match: String(base + ans), feedback: "\"Percent of\" is a part of the whole; do not add it back." }].filter((t) => fits(t.match)),
          wordScaffold: ws({ target: "the number of students who walk", units: "students", clues: [[`${base} students`, "whole", String(base)], [`${pct}%`, "percent", String(pct / 100)]], good: "$n$ = number who walk", bad: "$n$ = number who do not walk", anchorQ: "Is the answer more or less than the whole?", anchorA: "less", trans: [["percent as decimal", String(pct / 100)], ["of the whole", `*${base}`]], canon: `${pct / 100}*${base}`, latex: `${pct / 100}\\cdot ${base}` }),
          params: { variant, pct, base }
        };
      },
      () => ({ stem: "A survey of 200 students found that 25% of them walk to school. How many of the students walk to school?", variant: "of", band: 1, spr: true, answer: "50", ...worked([st("Write the percent as a decimal.", "25\\% = 0.25"), st("Multiply by the whole.", "0.25(200) = 50")]), hints: ["Which number is the whole?", "Write 25% as 0.25, and multiply it by 200."], wordScaffold: ws({ target: "the number who walk", clues: [["200", "whole", "200"]], good: "$n$ = number who walk", bad: "$n$ = number who do not", anchorQ: "More or less than 200?", anchorA: "less", trans: [["decimal", "0.25"]], canon: "0.25*200", latex: "0.25\\cdot 200" }), params: { variant: "of", pct: 25, base: 200 } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const a = Rational.parse(p.answer.canonical);
    if (q.variant === "change") return a.eq(Rational.of((q.b - q.a) * 100, q.a));
    if (q.variant === "reverse") return a.mul(Rational.of(100 - q.pct, 100)).eq(q.sale);
    return a.eq(Rational.of(q.base * q.pct, 100));
  }
};

/* ---------- U6.S4 · successive & multi-variable percent chains ---------- */

export const u6s4: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["net", "greater", "revenue"] as const);
        if (variant === "net") {
          const p1 = rng.pick([10, 20, 25, 30, 40, 50]);
          const p2 = rng.pick([10, 20, 25, 40, 50]);
          const up1 = rng.next() < 0.6;
          const up2 = rng.next() < 0.4;
          const f1 = up1 ? 100 + p1 : 100 - p1;
          const f2 = up2 ? 100 + p2 : 100 - p2;
          if ((f1 * f2) % 100 !== 0) return null;
          const net = (f1 * f2) / 100 - 100;
          if (net === 0) return null;
          const steps = [
            st("Write each change as a factor.", `1 ${up1 ? "+" : "-"} ${p1 / 100} = ${f1 / 100},\\quad 1 ${up2 ? "+" : "-"} ${p2 / 100} = ${f2 / 100}`),
            st("The second change applies to the new value, so multiply the factors.", `${f1 / 100}\\cdot ${f2 / 100} = ${(f1 * f2) / 10000}`),
            st("Subtract 1, the starting value, and write the result as a percent.", `${(f1 * f2) / 10000} - 1 = ${net / 100} = ${net}\\%`)
          ];
          const sum = (up1 ? p1 : -p1) + (up2 ? p2 : -p2);
          return {
            stem: `A stock's value ${up1 ? "rose" : "fell"} by ${p1}% in the first month and then ${up2 ? "rose" : "fell"} by ${p2}% in the second month. What was the net percent change over the two months? (Enter a decrease as a negative number.)`,
            variant,
            band: 5,
            spr: true,
            answer: String(net),
            steps,
            fadedSteps: faded(steps),
            hints: ["The second change applies to the new value, not the original.", `Start with 100. After the first month the value is ${f1}. Now ${up2 ? "raise" : "lower"} ${f1} by ${p2}%.`],
            traps: [{ tag: "successive_percent_add_trap", match: String(sum), feedback: "Successive percents multiply; they do not add." }].filter((t) => Number(t.match) !== net),
            wordScaffold: ws({ target: "the net percent change", units: "percent", clues: [[`${up1 ? "+" : "-"}${p1}% first`, "first factor", String(f1 / 100)], [`${up2 ? "+" : "-"}${p2}% second`, "second factor", String(f2 / 100)]], good: "$N$ = net percent change", bad: "$N$ = sum of the two percents", anchorQ: "Start at 100: what is it after the first change?", anchorA: String(f1), trans: [["first factor", String(f1 / 100)], ["second factor", `*${f2 / 100}`]], canon: `${f1}*${f2}/100-100`, latex: `${f1 / 100}\\cdot ${f2 / 100} - 1` }),
            params: { variant, f1, f2 }
          };
        }
        if (variant === "greater") {
          const pct = rng.pick([20, 25, 40, 50, 60, 75]);
          const who = rng.pick([["Maya", "Jon"], ["Store A", "Store B"], ["the north team", "the south team"]]) as [string, string];
          const start = (name: string): string => name[0]!.toUpperCase() + name.slice(1);
          const asked = 100 - (10000 / (100 + pct)) ;
          if (!Number.isInteger(asked)) {
            // alternate: "X is pct% greater than Y; Y is what percent less than X?" only when clean
            return null;
          }
          const steps = [
            st(`Let ${who[1]}'s total be 100. ${start(who[0])}'s total is ${pct}% greater.`, `100 + ${pct} = ${100 + pct}`),
            st(`Find how much less ${who[1]}'s total is.`, `${100 + pct} - 100 = ${pct}`),
            st(`The question compares with ${who[0]}'s total, so divide by ${100 + pct}, not 100.`, `\\frac{${pct}}{${100 + pct}} = ${asked / 100} = ${asked}\\%`)
          ];
          return {
            stem: `${start(who[0])}'s total is ${pct}% greater than ${who[1]}'s total. ${start(who[1])}'s total is what percent less than ${who[0]}'s total?`,
            variant,
            band: 6,
            spr: true,
            answer: String(asked),
            steps,
            fadedSteps: faded(steps),
            hints: ["Pick a convenient value for one total, then compare the other to it.", `Let ${who[1]}'s total be 100. Then ${who[0]}'s total is $100 + ${pct} = ${100 + pct}$. Compare the difference with ${100 + pct}.`],
            traps: [{ tag: "percent_of_vs_greater_than", match: String(pct), feedback: "The base changes: compare against the larger total this time." }].filter((t) => Number(t.match) !== asked),
            wordScaffold: ws({ target: "the percent less", units: "percent", clues: [[`${pct}% greater`, "relationship", String(1 + pct / 100)], ["percent less than the larger", "new base", "larger total"]], good: "$x$ = percent less", bad: `$x$ = ${pct}`, anchorQ: `If ${who[1]} is 100, what is ${who[0]}?`, anchorA: String(100 + pct), trans: [["difference", String(pct)], ["over the larger", `/${100 + pct}`]], canon: `${pct}/${100 + pct}*100`, latex: `\\frac{${pct}}{${100 + pct}}\\cdot 100` }),
            params: { variant, pct }
          };
        }
        const [pp, qq] = [rng.pick([10, 20, 25, 50]), rng.pick([10, 20, 25, 50])];
        const priceUp = rng.next() < 0.5;
        const f1 = priceUp ? 100 + pp : 100 - pp;
        const f2 = 100 + qq;
        if ((f1 * f2) % 100 !== 0) return null;
        const net = (f1 * f2) / 100 - 100;
        if (net === 0) return null;
        const steps = [
          st("Write each change as a factor.", `\\text{price: } 1 ${priceUp ? "+" : "-"} ${pp / 100} = ${f1 / 100},\\quad \\text{units: } 1 + ${qq / 100} = ${f2 / 100}`),
          st("Revenue is price times units sold, so multiply the factors.", `${f1 / 100}\\cdot ${f2 / 100} = ${(f1 * f2) / 10000}`),
          st("Subtract 1, and write the result as a percent.", `${(f1 * f2) / 10000} - 1 = ${net / 100} = ${net}\\%`)
        ];
        return {
          stem: `A shop ${priceUp ? "raised" : "lowered"} the price of a product by ${pp}%. Afterward, the number of units sold increased by ${qq}%. By what percent did the shop's revenue from this product change? (Enter a decrease as a negative number.)`,
          variant,
          band: 6,
          spr: true,
          answer: String(net),
          steps,
          fadedSteps: faded(steps),
          hints: ["Revenue = price x units sold. Each factor changes.", `Try a price of $\\$100$ and 100 units. The new price is $\\$${f1}$, and the new number of units is ${f2}.`],
          traps: [{ tag: "successive_percent_add_trap", match: String((priceUp ? pp : -pp) + qq), feedback: "Multiply the factors; do not add the percents." }].filter((t) => Number(t.match) !== net),
          wordScaffold: ws({ target: "the percent change in revenue", units: "percent", clues: [[`price ${priceUp ? "+" : "-"}${pp}%`, "price factor", String(f1 / 100)], [`units sold +${qq}%`, "quantity factor", String(f2 / 100)]], good: "$R$ = percent change in revenue", bad: "$R$ = new price", anchorQ: "If price and units start at 100 each, what is the new price?", anchorA: String(f1), trans: [["price factor", String(f1 / 100)], ["quantity factor", `*${f2 / 100}`]], canon: `${f1}*${f2}/100-100`, latex: `${f1 / 100}\\cdot ${f2 / 100} - 1` }),
          params: { variant, f1, f2 }
        };
      },
      () => ({ stem: "A stock's value rose by 20% in the first month and then fell by 25% in the second month. What was the net percent change over the two months? (Enter a decrease as a negative number.)", variant: "net", band: 5, spr: true, answer: "-10", ...worked([st("Write each change as a factor.", "1 + 0.2 = 1.2,\\quad 1 - 0.25 = 0.75"), st("Multiply the factors.", "1.2(0.75) = 0.9"), st("Compare with 1. The answer is negative because the value fell.", "0.9 - 1 = -0.1 = -10\\%")]), hints: ["The second percent applies to the new value, so the percents do not add.", "The two factors are 1.2 and 0.75. Multiply them, and compare the result with 1."], wordScaffold: ws({ target: "the net percent change", clues: [["+20%", "factor", "1.2"], ["-25%", "factor", "0.75"]], good: "$N$ = net percent change", bad: "$N$ = the sum", anchorQ: "Start at 100: after the first change?", anchorA: "120", trans: [["factors", "1.2*0.75"]], canon: "120*75/100-100", latex: "1.2\\cdot 0.75 - 1" }), params: { variant: "net", f1: 120, f2: 75 } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const a = Rational.parse(p.answer.canonical);
    if (q.variant === "greater") return a.eq(Rational.of(q.pct * 100, 100 + q.pct));
    return a.eq(Rational.of(q.f1 * q.f2, 100).sub(100));
  }
};

/* ---------- U6.S5 · density, average speed, scaling ---------- */

export const u6s5: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["avg", "density", "scale"] as const);
        if (variant === "avg") {
          const [v1, v2] = rng.pick([[40, 60], [30, 60], [20, 30], [60, 90], [10, 15], [50, 75], [45, 90], [24, 40]]) as [number, number];
          const ans = Rational.of(2 * v1 * v2, v1 + v2);
          if (ans.d !== 1n) return null;
          const far = (v1 * v2) / gcd(v1, v2);
          const steps = [
            st(`The distance does not change the answer, so choose one that divides evenly, such as ${far} miles each way.`, `${far} \\div ${v1} = ${far / v1},\\quad ${far} \\div ${v2} = ${far / v2}`),
            st("Add the distances, and add the times.", `${far} + ${far} = ${2 * far}\\text{ miles},\\quad ${far / v1} + ${far / v2} = ${far / v1 + far / v2}\\text{ hours}`),
            st("Average speed is total distance divided by total time.", `\\frac{${2 * far}}{${far / v1 + far / v2}} = ${rs(ans)}`)
          ];
          return {
            stem: `A driver travels to a town at an average speed of ${v1} miles per hour and returns by the same route at an average speed of ${v2} miles per hour. What is the driver's average speed, in miles per hour, for the round trip?`,
            variant,
            band: 5,
            spr: true,
            answer: rs(ans),
            steps,
            fadedSteps: faded(steps),
            hints: ["Pick a convenient one-way distance and add the two travel times.", `Try a one-way distance of ${far} miles. The trip out takes $${far} \\div ${v1}$ hours. How long is the trip back?`],
            traps: [{ tag: "percent_of_vs_greater_than", match: String((v1 + v2) / 2), feedback: "The trip spends more time at the slower speed, so the average is below the mean of the speeds." }].filter((t) => Number.isInteger(Number(t.match)) && Number(t.match) !== Number(rs(ans))),
            wordScaffold: ws({ target: "the average speed for the round trip", units: "miles per hour", clues: [[`${v1} mph out`, "rate out", String(v1)], [`${v2} mph back`, "rate back", String(v2)]], good: "$s$ = total distance / total time", bad: "$s$ = the mean of the two speeds", anchorQ: `How long is a 1-mile trip each way at ${v1} mph and ${v2} mph (hours)?`, anchorA: `1/${v1} and 1/${v2}`, trans: [["total distance", "2d"], ["total time", `d/${v1}+d/${v2}`]], canon: `2*${v1}*${v2}/(${v1}+${v2})`, latex: `\\frac{2\\cdot ${v1}\\cdot ${v2}}{${v1}+${v2}}` }),
            params: { variant, v1, v2 }
          };
        }
        if (variant === "density") {
          const d = rng.pick([2, 3, 5, 8, 9]);
          const vol = rng.int(4, 40);
          const mass = d * vol;
          const askMass = rng.next() < 0.5;
          const ans = askMass ? mass : vol;
          if (!fits(String(ans))) return null;
          const steps = [
            st("Density is mass divided by volume.", askMass ? `${d} = \\frac{m}{${vol}}` : `${d} = \\frac{${mass}}{V}`),
            ...(askMass ? [st(`Multiply both sides by ${vol}.`, `m = ${d}\\cdot ${vol} = ${mass}`)] : [st("Multiply both sides by $V$.", `${d}V = ${mass}`), st(`Divide both sides by ${d}.`, `V = \\frac{${mass}}{${d}} = ${vol}`)])
          ];
          return {
            stem: askMass
              ? `A metal has a density of ${d} grams per cubic centimeter. What is the mass, in grams, of a sample of this metal with a volume of ${vol} cubic centimeters?`
              : `A metal has a density of ${d} grams per cubic centimeter. A sample of this metal has a mass of ${mass} grams. What is the volume of the sample, in cubic centimeters?`,
            variant,
            band: 3,
            spr: true,
            answer: String(ans),
            steps,
            fadedSteps: faded(steps),
            hints: ["Write density as mass over volume, then solve for the missing quantity.", askMass ? `Write $${d} = \\frac{m}{${vol}}$. What do you do to both sides to get $m$ alone?` : `Write $${d} = \\frac{${mass}}{V}$. Multiply both sides by $V$ first.`],
            traps: [{ tag: "word_rate_vs_fixed_swap", match: String(askMass ? Math.round(vol / d) : mass * d), feedback: "Multiply by density for mass; divide by density for volume." }].filter((t) => fits(t.match) && Number(t.match) !== ans),
            wordScaffold: ws({ target: askMass ? "the mass in grams" : "the volume in cubic centimeters", units: askMass ? "grams" : "cubic centimeters", clues: [[`${d} grams per cubic centimeter`, "density", String(d)], [askMass ? `${vol} cubic centimeters` : `${mass} grams`, "known quantity", String(askMass ? vol : mass)]], good: askMass ? "$m$ = mass in grams" : "$V$ = volume in cubic centimeters", bad: askMass ? "$m$ = volume" : "$V$ = mass", anchorQ: "What is the mass of 1 cubic centimeter?", anchorA: String(d), trans: [["density", `${d}=m/V`], ["solve for the unknown", askMass ? `m=${d}*${vol}` : `V=${mass}/${d}`]], canon: askMass ? `${d}*${vol}` : `${mass}/${d}`, latex: askMass ? `${d}\\cdot ${vol}` : `\\frac{${mass}}{${d}}` }),
            params: { variant, d, vol, mass, askMass }
          };
        }
        const k = rng.pick([2, 3, 5, 8, 12, 25]);
        const inches = rng.int(3, 18);
        const ans = k * inches;
        if (!fits(String(ans))) return null;
        const steps = [
          st("Write map inches over real miles on both sides.", `\\frac{1}{${k}} = \\frac{${inches}}{x}`),
          st("Cross-multiply.", `x = ${k}\\cdot ${inches} = ${ans}`)
        ];
        return {
          stem: `On a map, 1 inch represents ${k} miles. Two towns are ${inches} inches apart on the map. What is the actual distance, in miles, between the towns?`,
          variant,
          band: 2,
          spr: true,
          answer: String(ans),
          steps,
          fadedSteps: faded(steps),
          hints: ["Keep the same units on the same side of the proportion.", `Put map inches on top and miles below: $\\frac{1}{${k}} = \\frac{${inches}}{x}$.`],
          traps: [{ tag: "word_rate_vs_fixed_swap", match: rs(Rational.of(inches, k)), feedback: "More map inches means more miles: multiply." }].filter((t) => fits(t.match) && t.match !== String(ans)),
          wordScaffold: ws({ target: "the actual distance in miles", units: "miles", clues: [[`1 inch = ${k} miles`, "scale", String(k)], [`${inches} inches on the map`, "map distance", String(inches)]], good: "$x$ = actual miles", bad: "$x$ = map inches", anchorQ: "How many miles does 2 inches show?", anchorA: String(2 * k), trans: [["scale", `1/${k}`], ["map over real", `${inches}/x`]], canon: `${inches}*${k}`, latex: `${inches}\\cdot ${k}` }),
          params: { variant, k, inches }
        };
      },
      () => ({ stem: "On a map, 1 inch represents 5 miles. Two towns are 8 inches apart on the map. What is the actual distance, in miles, between the towns?", variant: "scale", band: 2, spr: true, answer: "40", ...worked([st("Write a proportion with inches on top and miles on the bottom.", "\\frac{1}{5} = \\frac{8}{x}"), st("Cross multiply.", "x = 5(8) = 40")]), hints: ["Keep the same units in the same place in both ratios.", "Each of the 8 inches stands for 5 miles."], wordScaffold: ws({ target: "the actual distance", clues: [["1 inch = 5 miles", "scale", "5"]], good: "$x$ = actual miles", bad: "$x$ = map inches", anchorQ: "Miles for 2 inches?", anchorA: "10", trans: [["scale", "1/5"]], canon: "8*5", latex: "8\\cdot 5" }), params: { variant: "scale", k: 5, inches: 8 } })
    );
  },
  verify(p) {
    const q = metaOf(p).params;
    const a = Rational.parse(p.answer.canonical);
    if (q.variant === "avg") {
      // distance d = lcm so that times are exact; avg = 2d / (d/v1 + d/v2)
      const d = Rational.of(q.v1 * q.v2);
      const t = d.div(Rational.of(q.v1)).add(d.div(Rational.of(q.v2)));
      return a.eq(d.mul(2).div(t));
    }
    if (q.variant === "density") return a.eq(Rational.of(q.askMass ? q.d * q.vol : q.mass / q.d)) && q.mass === q.d * q.vol;
    return a.eq(Rational.of(q.k * q.inches));
  }
};
