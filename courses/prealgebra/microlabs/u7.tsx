/** Prealgebra Unit 7 Micro-Labs: U7.M1 (Stretch It Out), U7.M2 (Divide-Down Pattern), U7.M3 (Square Root Splitter). */
import { Btn, Slider, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U7_M1 = defineLab<{ mode: "product" | "power"; a: number; b: number; expanded: boolean }>({
  id: "U7.M1",
  skillId: "U7.S1",
  title: "Stretch It Out (Exponents)",
  missions: [
    { prompt: r`Expand $x^3 \cdot x^2$ to see why product rule ADDS exponents ($x^5$, not $x^6$).`, init: { mode: "product", a: 3, b: 2, expanded: false }, done: (s) => s.mode === "product" && s.a === 3 && s.b === 2 && s.expanded, solve: { mode: "product", a: 3, b: 2, expanded: true } },
    { prompt: r`Switch to Power-of-a-Power $(x^3)^2$ and expand to see why exponents MULTIPLY ($x^6$).`, init: { mode: "product", a: 3, b: 2, expanded: false }, done: (s) => s.mode === "power" && s.a === 3 && s.b === 2 && s.expanded, solve: { mode: "power", a: 3, b: 2, expanded: true } },
    { prompt: r`Expand $(x^2)^4$ to confirm $4$ copies of $x^2$ give $x^8$.`, init: { mode: "power", a: 2, b: 3, expanded: false }, done: (s) => s.mode === "power" && s.a === 2 && s.b === 4 && s.expanded, solve: { mode: "power", a: 2, b: 4, expanded: true } }
  ],
  custom: <Try inputs={[["Custom a", 3], ["Custom b", 4]]} fn={(a, b) => `x^${a} · x^${b} = x^${a + b}  |  (x^${a})^${b} = x^${a * b}`} />,
  view: ({ s, set }) => {
    const total = s.mode === "product" ? s.a + s.b : s.a * s.b;
    const expr = s.mode === "product" ? `x^${s.a} · x^${s.b}` : `(x^${s.a})^${s.b}`;
    const factors =
      s.mode === "product"
        ? `(${Array(s.a).fill("x").join("·")}) · (${Array(s.b).fill("x").join("·")})`
        : Array(s.b).fill(`(${Array(s.a).fill("x").join("·")})`).join(" · ");
    return {
      stage: (
        <g>
          <Txt x={340} y={56} size={20} weight={700} tone={TONE.primary}>{`${expr} = x^${total}`}</Txt>
          <rect x={60} y={102} width={560} height={86} rx={10} fill={TONE.secondary} fill-opacity={0.12} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={340} y={144} size={15} weight={700} tone={TONE.secondary}>
            {s.expanded ? factors : "Click Stretch Into Factors to count every x!"}
          </Txt>
          <Txt x={340} y={172} size={12} tone="var(--text-muted)">
            {s.expanded ? `Count of x factors = ${total} → x^${total}` : ""}
          </Txt>
          <Txt x={340} y={248} size={13} tone="var(--text-muted)">
            {s.mode === "product" ? "Same base multiplied → ADD exponents." : "Power raised to a power → MULTIPLY exponents."}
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
    { prompt: r`Step the exponent down to $0$ on base $2$ to see why $2^0 = 1$ (not $0$).`, init: { base: 2, exp: 3 }, done: (s) => s.base === 2 && s.exp === 0, solve: { base: 2, exp: 0 } },
    { prompt: r`Step further down to $-3$ on base $2$ to verify $2^{-3} = \frac{1}{8}$ (positive fraction!).`, init: { base: 2, exp: 0 }, done: (s) => s.base === 2 && s.exp === -3, solve: { base: 2, exp: -3 } },
    { prompt: r`Switch base to $3$ and check $3^{-2} = \frac{1}{9}$.`, init: { base: 3, exp: 2 }, done: (s) => s.base === 3 && s.exp === -2, solve: { base: 3, exp: -2 } }
  ],
  custom: <Try inputs={[["Custom base", 5], ["Custom neg exp", -2]]} fn={(b, e) => (e >= 0 ? `${b}^${e} = ${Math.pow(b, e)}` : `${b}^${e} = 1/${Math.pow(b, -e)}`)} />,
  view: ({ s, set }) => {
    const exps = [3, 2, 1, 0, -1, -2, -3];
    const fmtVal = (b: number, e: number) => (e >= 0 ? String(Math.pow(b, e)) : `1/${Math.pow(b, -e)}`);
    return {
      stage: (
        <g>
          <Txt x={340} y={36} size={16} weight={700}>{`Each step down divides by ${s.base} — the result NEVER turns negative!`}</Txt>
          {exps.map((e, i) => {
            const x = 86 + i * 84;
            const active = e === s.exp;
            return (
              <g key={e}>
                <rect x={x - 34} y={92} width={68} height={96} rx={8} fill={active ? TONE.primary : "var(--bg-card)"} fill-opacity={active ? 0.18 : 1} stroke={active ? TONE.primary : TONE.grid} stroke-width={active ? 2.5 : 1.5} />
                <Txt x={x} y={124} size={14} weight={700} tone={active ? TONE.primary : "var(--text-primary)"}>{`${s.base}^${e}`}</Txt>
                <Txt x={x} y={162} size={14} weight={700} tone={e < 0 ? TONE.secondary : "var(--text-primary)"}>{fmtVal(s.base, e)}</Txt>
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
    { prompt: r`Pick the LARGEST perfect-square factor of $72$ ($36$, not $4$ or $9$) to fully simplify $\sqrt{72} = 6\sqrt{2}$.`, init: { n: 72, sq: 4 }, done: (s) => s.n === 72 && s.sq === 36, solve: { n: 72, sq: 36 } },
    { prompt: r`Simplify $\sqrt{48}$ completely by picking the largest square factor $16$.`, init: { n: 48, sq: 4 }, done: (s) => s.n === 48 && s.sq === 16, solve: { n: 48, sq: 16 } },
    { prompt: r`Simplify $\sqrt{75}$ completely by pulling out $25$.`, init: { n: 75, sq: 1 }, done: (s) => s.n === 75 && s.sq === 25, solve: { n: 75, sq: 25 } }
  ],
  custom: <Try inputs={[["Custom radicand", 98]]} fn={(n) => { const v = Math.max(1, Math.floor(Math.abs(n))); const sq = largestSqFactor(v); return `√${v} = ${Math.sqrt(sq) > 1 ? Math.sqrt(sq) : ""}√${v / sq}`; }} />,
  view: ({ s, set }) => {
    const rem = s.n / s.sq;
    const out = Math.sqrt(s.sq);
    const best = largestSqFactor(s.n);
    const fully = s.sq === best;
    const candidates = [1, 4, 9, 16, 25, 36, 49, 64].filter((sq) => s.n % sq === 0);
    return {
      stage: (
        <g>
          <Txt x={340} y={56} size={22} weight={700} tone={TONE.primary}>{`√${s.n} = √${s.sq} · √${rem} = ${out > 1 ? out : ""}√${rem}`}</Txt>
          <rect x={150} y={104} width={160} height={82} rx={10} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.secondary} stroke-width={2} />
          <rect x={370} y={104} width={160} height={82} rx={10} fill={fully ? TONE.primary : TONE.error} fill-opacity={0.14} stroke={fully ? TONE.primary : TONE.error} stroke-width={2} />
          <Txt x={230} y={134} size={12} tone="var(--text-muted)">Perfect square factor</Txt>
          <Txt x={230} y={166} size={18} weight={700} tone={TONE.secondary}>{`√${s.sq} = ${out}`}</Txt>
          <Txt x={450} y={134} size={12} tone="var(--text-muted)">Leftover inside √</Txt>
          <Txt x={450} y={166} size={18} weight={700} tone={fully ? TONE.primary : TONE.error}>{`√${rem}`}</Txt>
          <Txt x={340} y={242} size={14} weight={700} tone={fully ? TONE.secondary : TONE.error}>
            {fully ? `Fully simplified! ${rem} has no perfect-square factors left.` : `Not finished yet — ${rem} still hides another perfect square!`}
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
