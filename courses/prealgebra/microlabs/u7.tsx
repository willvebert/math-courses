/** Prealgebra Unit 7 Micro-Labs: U7.M1 (Stretch It Out), U7.M2 (Divide-Down Pattern), U7.M3 (Square Root Splitter). */
import { Btn, Slider, TONE, Try, Txt, defineLab, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U7_M1 = defineLab<{ mode: "product" | "power"; a: number; b: number; expanded: boolean }>({
  id: "U7.M1",
  skillId: "U7.S1",
  title: "Stretch It Out (Exponents)",
  missions: [
    {
      prompt: r`Predict $x^3 \cdot x^2$ as one power. Then stretch it into factors and count every $x$ to check the product rule.`,
      init: { mode: "product", a: 3, b: 2, expanded: false },
      done: (s) => s.mode === "product" && s.a === 3 && s.b === 2 && s.expanded,
      solve: { mode: "product", a: 3, b: 2, expanded: true },
      predict: [
        pick(
          r`$x^3 \cdot x^2 =$`,
          ["$x^5$"],
          ["$x^6$", r`Multiplying the exponents counts $3$ groups of $2$. Here there are $3$ factors and then $2$ more.`],
          ["$x^9$", r`$3^2$ is not how the factors are counted. There are $3$ of them and then $2$ more.`],
          ["$2x^5$", r`The exponent is right, but the powers are multiplied, not added, so no $2$ appears.`]
        )
      ]
    },
    {
      prompt: r`Now predict the power of a power $(x^3)^2$. Then switch to Power and stretch it into factors to check.`,
      init: { mode: "product", a: 3, b: 2, expanded: false },
      done: (s) => s.mode === "power" && s.a === 3 && s.b === 2 && s.expanded,
      solve: { mode: "power", a: 3, b: 2, expanded: true },
      show: { mode: "power" },
      predict: [
        pick(
          "$(x^3)^2 =$",
          ["$x^5$", r`That adds the exponents. $(x^3)^2$ means $2$ copies of $x^3$, with $3$ factors in each.`],
          ["$2x^3$", r`The outside $2$ is an exponent, so it makes $2$ copies multiplied together, not added.`],
          ["$x^6$"],
          ["$x^9$", r`$3^2 = 9$ squares the exponent. There are $2$ copies with $3$ factors in each.`]
        )
      ]
    },
    {
      prompt: r`Predict $(x^2)^4$. Then set the exponents and stretch it into factors to check.`,
      init: { mode: "power", a: 2, b: 3, expanded: false },
      done: (s) => s.mode === "power" && s.a === 2 && s.b === 4 && s.expanded,
      solve: { mode: "power", a: 2, b: 4, expanded: true },
      show: { b: 4 },
      predict: [
        pick(
          "$(x^2)^4 =$",
          ["$x^6$", r`That adds the exponents. There are $4$ copies with $2$ factors in each.`],
          ["$x^8$"],
          ["$x^{16}$", r`$2^4 = 16$ raises the exponent to a power. There are $4$ copies with $2$ factors in each.`],
          ["$4x^2$", r`The $4$ is an exponent, so the $4$ copies are multiplied, not added.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom a", 3], ["Custom b", 4]]} fn={(a, b) => `x^${a} · x^${b} = x^${a + b}  |  (x^${a})^${b} = x^${a * b}`} />,
  view: ({ s, set, known }) => {
    const total = s.mode === "product" ? s.a + s.b : s.a * s.b;
    const expr = s.mode === "product" ? `x^${s.a} · x^${s.b}` : `(x^${s.a})^${s.b}`;
    const factors =
      s.mode === "product"
        ? `(${Array(s.a).fill("x").join("·")}) · (${Array(s.b).fill("x").join("·")})`
        : Array(s.b).fill(`(${Array(s.a).fill("x").join("·")})`).join(" · ");
    return {
      stage: (
        <g>
          <Txt x={340} y={56} size={20} weight={700} tone={TONE.primary}>{`${expr} = ${known ? `x^${total}` : "?"}`}</Txt>
          <rect x={60} y={102} width={560} height={86} rx={10} fill={TONE.secondary} fill-opacity={0.12} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={340} y={144} size={15} weight={700} tone={TONE.secondary}>
            {s.expanded ? factors : known ? "Click Stretch Into Factors to count every x!" : "How many x factors are multiplied in all?"}
          </Txt>
          <Txt x={340} y={172} size={12} tone="var(--text-muted)">
            {s.expanded ? `Count of x factors = ${total} → x^${total}` : ""}
          </Txt>
          <Txt x={340} y={248} size={13} tone="var(--text-muted)">
            {!known ? "" : s.mode === "product" ? "Same base multiplied → ADD exponents." : "Power raised to a power → MULTIPLY exponents."}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.mode === "product"} on={() => set({ mode: "product", expanded: false })}>Product (xᵃ · xᵇ)</Btn>
          <Btn active={s.mode === "power"} on={() => set({ mode: "power", expanded: false })}>Power ((xᵃ)ᵇ)</Btn>
          <Slider label="Exponent a" min={1} max={4} value={s.a} on={(a) => set({ a, expanded: false })} />
          <Slider label="Exponent b" min={1} max={4} value={s.b} on={(b) => set({ b, expanded: false })} />
          <Btn active={s.expanded} on={() => set({ expanded: true })}>Stretch Into Factors</Btn>
        </div>
      ),
      takeaway:
        s.mode === "product"
          ? r`$x^{${s.a}} \cdot x^{${s.b}} = x^{${s.a}+${s.b}} = x^{${total}}$.`
          : r`$(x^{${s.a}})^{${s.b}} = x^{${s.a} \cdot ${s.b}} = x^{${total}}$.`
    };
  }
});

const U7_M2 = defineLab<{ base: number; exp: number }>({
  id: "U7.M2",
  skillId: "U7.S2",
  title: "Divide-Down Pattern (Zero & Negative Exponents)",
  missions: [
    {
      prompt: r`Look at the pattern: $2^3 = 8$, $2^2 = 4$, $2^1 = 2$. Predict $2^0$. Then step the exponent down to $0$ to check.`,
      init: { base: 2, exp: 3 },
      done: (s) => s.base === 2 && s.exp === 0,
      solve: { base: 2, exp: 0 },
      predict: [
        pick(
          "$2^0 =$",
          ["$0$", r`Each step down divides by $2$, and $2 \div 2$ is not $0$.`],
          [r`$\frac{1}{2}$`, r`That is one step too far. $2^0$ comes from $2 \div 2$.`],
          ["$1$"],
          ["$2$", r`That is $2^1$. One more step down divides by $2$ again.`]
        )
      ]
    },
    {
      prompt: r`Each step down divides by $2$. Predict $2^{-3}$. Then step down from $2^0$ to check.`,
      init: { base: 2, exp: 0 },
      done: (s) => s.base === 2 && s.exp === -3,
      solve: { base: 2, exp: -3 },
      predict: [
        pick(
          "$2^{-3} =$",
          ["$-8$", r`Dividing a positive number by $2$ never makes it negative. The exponent's sign means reciprocal.`],
          ["$-6$", r`That multiplies $2$ by $-3$. An exponent counts factors, and a negative one means divide.`],
          [r`$\frac{1}{8}$`],
          [r`$\frac{1}{6}$`, r`$2^3$ is $2 \cdot 2 \cdot 2 = 8$, not $2 \cdot 3$.`]
        )
      ]
    },
    {
      prompt: r`Now the base is $3$, so each step down divides by $3$. Predict $3^{-2}$. Then step down to check.`,
      init: { base: 3, exp: 2 },
      done: (s) => s.base === 3 && s.exp === -2,
      solve: { base: 3, exp: -2 },
      predict: [
        pick(
          "$3^{-2} =$",
          ["$-9$", r`Dividing a positive number by $3$ never makes it negative. The exponent's sign means reciprocal.`],
          [r`$\frac{1}{9}$`],
          [r`$\frac{1}{6}$`, r`$3^2$ is $3 \cdot 3 = 9$, not $3 \cdot 2$.`],
          ["$-6$", r`That multiplies $3$ by $-2$. A negative exponent means divide.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom base", 5], ["Custom neg exp", -2]]} fn={(b, e) => (e >= 0 ? `${b}^${e} = ${Math.pow(b, e)}` : `${b}^${e} = 1/${Math.pow(b, -e)}`)} />,
  view: ({ s, set, known }) => {
    // Values show down to 1, then only as far as the student has stepped.
    const seen = (e: number) => e >= Math.min(1, s.exp);
    const exps = [3, 2, 1, 0, -1, -2, -3];
    const fmtVal = (b: number, e: number) => (e >= 0 ? String(Math.pow(b, e)) : `1/${Math.pow(b, -e)}`);
    return {
      stage: (
        <g>
          <Txt x={340} y={36} size={16} weight={700}>{`Each step down divides by ${s.base}${known && s.exp < 0 ? " — the result NEVER turns negative!" : ""}`}</Txt>
          {exps.map((e, i) => {
            const x = 86 + i * 84;
            const active = e === s.exp;
            return (
              <g key={e}>
                <rect x={x - 34} y={92} width={68} height={96} rx={8} fill={active ? TONE.primary : "var(--bg-card)"} fill-opacity={active ? 0.18 : 1} stroke={active ? TONE.primary : TONE.grid} stroke-width={active ? 2.5 : 1.5} />
                <Txt x={x} y={124} size={14} weight={700} tone={active ? TONE.primary : "var(--text-primary)"}>{`${s.base}^${e}`}</Txt>
                <Txt x={x} y={162} size={14} weight={700} tone={e < 0 ? TONE.secondary : "var(--text-primary)"}>{seen(e) ? fmtVal(s.base, e) : "?"}</Txt>
              </g>
            );
          })}
          <Txt x={340} y={246} size={15} weight={700} tone={TONE.secondary}>
            {`Selected: ${s.base}^${s.exp} = ${fmtVal(s.base, s.exp)}`}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.base === 2} on={() => set({ base: 2 })}>Base 2</Btn>
          <Btn active={s.base === 3} on={() => set({ base: 3 })}>Base 3</Btn>
          <Btn active={s.base === 10} on={() => set({ base: 10 })}>Base 10</Btn>
          <Slider label="Exponent" min={-3} max={3} value={s.exp} on={(exp) => set({ exp })} />
        </div>
      ),
      takeaway: s.exp < 0
        ? r`$${s.base}^{${s.exp}} = \frac{1}{${s.base}^{${-s.exp}}} = \frac{1}{${Math.pow(s.base, -s.exp)}}$: negative exponent means reciprocal, not negative number.`
        : s.exp === 0
          ? r`$${s.base}^0 = 1$ because dividing $${s.base}^1 = ${s.base}$ by $${s.base}$ equals $1$.`
          : r`$${s.base}^{${s.exp}} = ${Math.pow(s.base, s.exp)}$.`
    };
  }
});

function largestSqFactor(n: number): number {
  let best = 1;
  for (let d = 2; d * d <= n; d++) if (n % (d * d) === 0) best = d * d;
  return best;
}

const U7_M3 = defineLab<{ n: number; sq: number }>({
  id: "U7.M3",
  skillId: "U7.S4",
  title: "Square Root Splitter",
  missions: [
    {
      prompt: r`Predict the largest perfect-square factor of $72$ and the simplest form of $\sqrt{72}$. Then pull out factors to check.`,
      init: { n: 72, sq: 4 },
      done: (s) => s.n === 72 && s.sq === 36,
      solve: { n: 72, sq: 36 },
      predict: [
        pick(
          "The largest perfect-square factor is",
          ["$4$", r`$4$ is a perfect-square factor, but $72 \div 4 = 18$ still has one inside.`],
          ["$9$", r`$9$ is a perfect-square factor, but $72 \div 9 = 8$ still has one inside.`],
          ["$36$"],
          ["$64$", r`$64$ is a perfect square, but it does not divide $72$.`]
        ),
        pick(
          r`$\sqrt{72} =$`,
          [r`$2\sqrt{18}$`, r`The value is right, but $18$ still has a perfect-square factor.`],
          [r`$36\sqrt{2}$`, r`The square root of the factor comes out, and $\sqrt{36} = 6$.`],
          [r`$3\sqrt{8}$`, r`The value is right, but $8$ still has a perfect-square factor.`],
          [r`$6\sqrt{2}$`]
        )
      ]
    },
    {
      prompt: r`Predict the simplest form of $\sqrt{48}$. Then pull out factors to check.`,
      init: { n: 48, sq: 4 },
      done: (s) => s.n === 48 && s.sq === 16,
      solve: { n: 48, sq: 16 },
      predict: [
        pick(
          r`$\sqrt{48} =$`,
          [r`$4\sqrt{3}$`],
          [r`$2\sqrt{12}$`, r`The value is right, but $12$ still has a perfect-square factor.`],
          [r`$16\sqrt{3}$`, r`The square root of the factor comes out, and $\sqrt{16} = 4$.`],
          [r`$3\sqrt{4}$`, r`That switches the parts. $\sqrt{16} = 4$ comes out, and $3$ stays inside.`]
        )
      ]
    },
    {
      prompt: r`Predict the simplest form of $\sqrt{75}$. Then pull out factors to check.`,
      init: { n: 75, sq: 1 },
      done: (s) => s.n === 75 && s.sq === 25,
      solve: { n: 75, sq: 25 },
      predict: [
        pick(
          r`$\sqrt{75} =$`,
          [r`$3\sqrt{5}$`, r`That switches the parts. $\sqrt{25} = 5$ comes out, and $3$ stays inside.`],
          [r`$5\sqrt{3}$`],
          [r`$25\sqrt{3}$`, r`The square root of the factor comes out, and $\sqrt{25} = 5$.`],
          [r`$\sqrt{75}$, already simplest`, r`$75 = 25 \cdot 3$, and $25$ is a perfect square.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom radicand", 98]]} fn={(n) => { const v = Math.max(1, Math.floor(Math.abs(n))); const sq = largestSqFactor(v); return `√${v} = ${Math.sqrt(sq) > 1 ? Math.sqrt(sq) : ""}√${v / sq}`; }} />,
  view: ({ s, set, known }) => {
    const rem = s.n / s.sq;
    const out = Math.sqrt(s.sq);
    const best = largestSqFactor(s.n);
    const fully = s.sq === best;
    const candidates = [1, 4, 9, 16, 25, 36, 49, 64].filter((sq) => s.n % sq === 0);
    return {
      stage: (
        <g>
          <Txt x={340} y={56} size={22} weight={700} tone={TONE.primary}>{known ? `√${s.n} = √${s.sq} · √${rem} = ${out > 1 ? out : ""}√${rem}` : `√${s.n} = ?`}</Txt>
          <rect x={150} y={104} width={160} height={82} rx={10} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.secondary} stroke-width={2} />
          <rect x={370} y={104} width={160} height={82} rx={10} fill={fully || !known ? TONE.primary : TONE.error} fill-opacity={0.14} stroke={fully || !known ? TONE.primary : TONE.error} stroke-width={2} />
          <Txt x={230} y={134} size={12} tone="var(--text-muted)">Perfect square factor</Txt>
          <Txt x={230} y={166} size={18} weight={700} tone={TONE.secondary}>{known ? `√${s.sq} = ${out}` : "?"}</Txt>
          <Txt x={450} y={134} size={12} tone="var(--text-muted)">Leftover inside √</Txt>
          <Txt x={450} y={166} size={18} weight={700} tone={fully || !known ? TONE.primary : TONE.error}>{known ? `√${rem}` : "?"}</Txt>
          <Txt x={340} y={242} size={14} weight={700} tone={fully ? TONE.secondary : TONE.error}>
            {!known ? "" : fully ? `Fully simplified! ${rem} has no perfect-square factors left.` : `Not finished yet — ${rem} still hides another perfect square!`}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          {candidates.map((sq) => (
            <Btn key={sq} active={s.sq === sq} on={() => set({ sq })}>
              {`Pull out √${sq} (= ${Math.sqrt(sq)})`}
            </Btn>
          ))}
        </div>
      ),
      takeaway: fully
        ? r`$\sqrt{${s.n}} = \sqrt{${s.sq}}\cdot\sqrt{${rem}} = ${out}\sqrt{${rem}}$ (square-free leftover).`
        : r`Always check if 4, 9, 16, or 25 still divides $${rem}$!`
    };
  }
});

export const U7_LABS: DefinedLab[] = [U7_M1, U7_M2, U7_M3];
