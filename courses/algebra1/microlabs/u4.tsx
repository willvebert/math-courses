/** Algebra 1 Unit 4 Micro-Labs: U4.M1 (Exponential Growth & Decay Explorer) & U4.M2 (Linear vs. Exponential Race). */
import {
  Btn,
  ControlRows,
  Dot,
  Panel,
  Stepper,
  TONE,
  Try,
  Txt,
  defineLab,
  fmt,
  plane,
  rat,
  ratLatex,
  ratText,
  number,
  pick,
  type DefinedLab
} from "./kit.tsx";

const r = String.raw;

const BASE_CHIPS = [
  { label: "1/4", num: 1, den: 4 },
  { label: "1/2", num: 1, den: 2 },
  { label: "1", num: 1, den: 1 },
  { label: "2", num: 2, den: 1 },
  { label: "3", num: 3, den: 1 }
] as const;

const U4_M1 = defineLab<{ a: number; bIdx: number }>({
  id: "U4.M1",
  skillId: "U4.S2",
  title: "Exponential Growth & Decay Explorer",
  missions: [
    {
      prompt: r`Predict the $y$-intercept of $f(x) = 2 \cdot 2^x$ and whether it is growth or decay. Then set $a = 2$ and $b = 2$ to check.`,
      init: { a: 1, bIdx: 2 },
      done: (s) => s.a === 2 && s.bIdx === 3,
      solve: { a: 2, bIdx: 3 },
      show: { a: 2, bIdx: 3 },
      predict: [
        pick(
          "The $y$-intercept is",
          ["$(0, 1)$", r`$2^0 = 1$, and then it is multiplied by $a = 2$.`],
          ["$(0, 2)$"],
          ["$(0, 4)$", r`That is $f(1)$. At $x = 0$ no doubling has happened yet.`],
          ["$(0, 0)$", r`$2^0$ is $1$, not $0$.`]
        ),
        pick("This is", ["growth"], ["decay", r`Each step multiplies by $2$, which is more than $1$.`], ["constant", r`Each step multiplies by $2$, so the values change.`])
      ]
    },
    {
      prompt: r`For $f(x) = 4 \cdot \left(\frac{1}{2}\right)^x$, predict what happens as $x$ keeps increasing. Then set $a = 4$ and $b = \frac{1}{2}$ to check.`,
      init: { a: 2, bIdx: 3 },
      done: (s) => s.a === 4 && s.bIdx === 1,
      solve: { a: 4, bIdx: 1 },
      show: { a: 4, bIdx: 1 },
      predict: [
        pick(
          "The curve",
          ["reaches $0$ and then goes negative", r`Half of a positive number is always positive, so it never gets to $0$.`],
          ["approaches the asymptote $y = 0$ without crossing it"],
          ["grows, because $4$ is more than $1$", r`$a = 4$ is the starting value. The base $\frac{1}{2}$ decides growth or decay.`],
          ["levels off at the asymptote $y = 4$", r`$4$ is the starting height at $x = 0$. The values keep halving after that.`]
        )
      ]
    },
    {
      prompt: r`Predict the graph of $f(x) = 3 \cdot 1^x$. Then set $a = 3$ and $b = 1$ to check.`,
      init: { a: 4, bIdx: 1 },
      done: (s) => s.a === 3 && s.bIdx === 2,
      solve: { a: 3, bIdx: 2 },
      show: { a: 3, bIdx: 2 },
      predict: [
        pick(
          "The graph is",
          ["exponential growth", r`Multiplying by $1$ never makes the value larger.`],
          ["exponential decay", r`Multiplying by $1$ never makes the value smaller.`],
          ["the flat line $y = 1$", r`$1^x = 1$, and then it is multiplied by $a = 3$.`],
          ["the flat line $y = 3$"]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Start a", 5], ["Base b", 2], ["Input x", 4]]}
      fn={(a, b, x) => `f(${x}) = ${fmt(a * Math.pow(b, x))} (${b > 1 ? "Growth" : b > 0 && b < 1 ? "Decay" : "Constant"})`}
    />
  ),
  view: ({ s, set, known }) => {
    const p = plane(-3, 4, -1, 14, { x: 10, w: 374, h: 304, gx: 1, gy: 2, labels: true });
    const chip = BASE_CHIPS[s.bIdx]!;
    const bRat = rat(chip.num, chip.den);
    const bVal = bRat.toNumber();
    const y0 = rat(s.a);
    const y1 = y0.mul(bRat);
    const y2 = y1.mul(bRat);

    const pts: string[] = [];
    for (let i = 0; i <= 56; i++) {
      const x = -3 + (7 * i) / 56;
      const y = s.a * Math.pow(bVal, x);
      pts.push(`${p.X(x)},${p.Y(Math.min(18, y))}`);
    }
    const kind = bVal > 1 ? "Exponential Growth (b > 1)" : bVal < 1 ? "Exponential Decay (0 < b < 1)" : "Constant Line (b = 1)";
    const bLat = bRat.isInteger() ? ratLatex(bRat) : `\\left(${ratLatex(bRat)}\\right)`;

    return {
      stage: (
        <g>
          {p.el}
          {known ? <g clip-path={`url(#${p.clipId})`}>
            {bVal !== 1 ? <line x1={p.X(-3)} y1={p.Y(0)} x2={p.X(4)} y2={p.Y(0)} stroke={TONE.error} stroke-width={2} stroke-dasharray="6 4" /> : null}
            <polyline points={pts.join(" ")} fill="none" stroke={TONE.primary} stroke-width={3} />
          </g> : null}
          {known ? <Dot x={p.X(0)} y={p.Y(s.a)} tone={TONE.secondary} r={6} label={`(0, ${s.a})`} dx={10} dy={-10} /> : null}

          <Panel x={398} y={24} w={270} h={256}>
            <Txt x={533} y={54} size={16} weight={700} tone={TONE.primary}>{`f(x) = ${s.a} · (${chip.label})ˣ`}</Txt>
            <Txt x={533} y={80} size={12.5} weight={700} tone={TONE.secondary}>{known ? kind : "Growth, decay or constant?"}</Txt>
            <line x1={420} y1={98} x2={646} y2={98} stroke={TONE.grid} />

            {/* Clean exact ratio table */}
            <Txt x={465} y={124} size={12} weight={700} tone="var(--text-muted)">x</Txt>
            <Txt x={545} y={124} size={12} weight={700} tone="var(--text-muted)">f(x)</Txt>
            <Txt x={615} y={124} size={12} weight={700} tone={TONE.secondary}>Step</Txt>
            <line x1={428} y1={134} x2={642} y2={134} stroke={TONE.grid} />
            <Txt x={465} y={158} size={13}>0</Txt>
            <Txt x={545} y={158} size={13} weight={700}>{known ? ratText(y0) : "?"}</Txt>
            <Txt x={615} y={158} size={12} tone="var(--text-muted)">start</Txt>

            <Txt x={465} y={184} size={13}>1</Txt>
            <Txt x={545} y={184} size={13} weight={700}>{known ? ratText(y1) : "?"}</Txt>
            <Txt x={615} y={184} size={12} weight={700} tone={TONE.secondary}>{`× ${chip.label}`}</Txt>

            <Txt x={465} y={210} size={13}>2</Txt>
            <Txt x={545} y={210} size={13} weight={700}>{known ? ratText(y2) : "?"}</Txt>
            <Txt x={615} y={210} size={12} weight={700} tone={TONE.secondary}>{`× ${chip.label}`}</Txt>

            {/* With b = 1 the graph is the flat line y = a, which never approaches y = 0. */}
            {known && bVal !== 1 ? (
              <>
                <line x1={420} y1={228} x2={646} y2={228} stroke={TONE.grid} />
                <Txt x={533} y={254} size={12} weight={700} tone={TONE.error}>Horizontal asymptote: y = 0</Txt>
              </>
            ) : null}
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Stepper label="Start a" value={s.a} min={1} max={6} on={(a) => set({ a })} />
          </div>
          <div class="row-wrap">
            {BASE_CHIPS.map((c, idx) => (
              <Btn key={c.label} active={s.bIdx === idx} on={() => set({ bIdx: idx })}>{`b = ${c.label}`}</Btn>
            ))}
          </div>
        </ControlRows>
      ),
      takeaway: r`$f(x) = ${s.a} \cdot ${bLat}^x$ starts at $(0, ${s.a})$ and multiplies by $${ratLatex(bRat)}$ for every $+1$ step in $x$.`
    };
  }
});

/** "≈" when `fmt` rounds the value to two decimal places, "=" when it is exact. */
const eq = (n: number) => (Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? "=" : "≈");

const U4_M2 = defineLab<{ x: number }>({
  id: "U4.M2",
  skillId: "U4.S5",
  title: "Linear vs. Exponential Race",
  missions: [
    {
      prompt: r`Linear $L(x) = 20x + 100$ races Exponential $E(x) = 5 \cdot 1.5^x$. Predict $E(3)$ and which one leads at $x = 3$. Then step to $x = 3$ to check.`,
      init: { x: 0 },
      done: (s) => s.x === 3,
      solve: { x: 3 },
      predict: [
        pick(
          r`$E(3)$ is about`,
          ["$16.9$"],
          ["$22.5$", r`That is $5 \cdot 1.5 \cdot 3$. The exponent means multiply by $1.5$ three times.`],
          ["$421.9$", r`That is $(5 \cdot 1.5)^3$. Only the $1.5$ has the exponent.`]
        ),
        pick("At $x = 3$ the leader is", ["Exponential", r`$L(3) = 160$, which is far more than $E(3)$.`], ["Linear"])
      ]
    },
    {
      prompt: r`At $x = 3$, Linear is far ahead: $160$ to about $16.9$. Predict the first whole number $x$ where Exponential leads. Then step forward to find it.`,
      init: { x: 3 },
      done: (s) => s.x === 11,
      solve: { x: 11 },
      predict: [
        number("Exponential first leads at $x =$", {
          min: 4,
          max: 15,
          start: 6,
          answer: 11,
          why: (n) => (n < 11 ? `Linear still leads at $x = ${n}$.` : `Exponential leads at $x = ${n}$, but it took the lead earlier.`)
        })
      ]
    },
    {
      prompt: r`At $x = 11$, $E \approx 432$ and $L = 320$, so $E$ is about $1.4$ times $L$. Predict how many times as large $E$ is at $x = 14$. Then step to $x = 14$ to check.`,
      init: { x: 11 },
      done: (s) => s.x === 14,
      solve: { x: 14 },
      predict: [
        pick(
          "At $x = 14$, $E$ is about",
          ["$1.4$ times $L$", r`$E$ is multiplied by $1.5$ three more times, while $L$ gains only $60$.`],
          ["$2$ times $L$", r`One step multiplies $E$ by $1.5$. Three steps multiply it by $1.5^3 = 3.375$.`],
          ["$4$ times $L$"],
          ["$10$ times $L$", r`Three steps multiply $E$ by $1.5^3 = 3.375$, which is not enough for $10$.`]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Step x", 2]]}
      fn={(x) => `Linear L(${x}) = ${fmt(20 * x + 100)} vs. Exp E(${x}) ${eq(5 * Math.pow(1.5, x))} ${fmt(5 * Math.pow(1.5, x))}`}
    />
  ),
  view: ({ s, set, known }) => {
    const p = plane(0, 15, 0, 1600, { x: 14, w: 374, h: 300, px: 44, gx: 3, gy: 400, labels: true });
    const L = (x: number) => 20 * x + 100;
    const E = (x: number) => 5 * Math.pow(1.5, x);
    // Both curves are drawn only as far as the race has run, so the graph never shows what comes next.
    const lPts = Array.from({ length: s.x + 1 }, (_, i) => `${p.X(i)},${p.Y(L(i))}`).join(" ");
    const ePts = Array.from({ length: 2 * s.x + 1 }, (_, i) => {
      const x = i * 0.5;
      return `${p.X(x)},${p.Y(Math.min(1800, E(x)))}`;
    }).join(" ");
    const lv = L(s.x);
    const ev = E(s.x);
    const leader = ev > lv ? "Exponential leads!" : "Linear leads!";
    return {
      stage: (
        <g>
          {p.el}
          <g clip-path={`url(#${p.clipId})`}>
            <polyline points={lPts} fill="none" stroke={TONE.secondary} stroke-width={2.8} stroke-dasharray="6 3" />
            <polyline points={ePts} fill="none" stroke={TONE.primary} stroke-width={3} />
          </g>
          <Dot x={p.X(s.x)} y={p.Y(lv)} tone={TONE.secondary} r={5.5} />
          {ev <= 1600 ? <Dot x={p.X(s.x)} y={p.Y(ev)} tone={TONE.primary} r={5.5} /> : null}

          <Panel x={400} y={24} w={268} h={252}>
            <Txt x={534} y={54} size={12} weight={700} tone="var(--text-muted)">{`SNAPSHOT AT x = ${s.x}`}</Txt>
            <Txt x={534} y={88} size={15} weight={700} tone={TONE.secondary}>{`Linear: L(${s.x}) = ${fmt(lv)}`}</Txt>
            <Txt x={534} y={110} size={12} tone="var(--text-muted)">Constant difference: +20 per step</Txt>
            <line x1={422} y1={139} x2={646} y2={139} stroke={TONE.grid} />

            <Txt x={534} y={160} size={15} weight={700} tone={TONE.primary}>{`Exp: E(${s.x}) ${eq(ev)} ${fmt(ev)}`}</Txt>
            <Txt x={534} y={182} size={12} tone="var(--text-muted)">Constant ratio: ×1.5 per step</Txt>
            <line x1={422} y1={202} x2={646} y2={202} stroke={TONE.grid} />

            <Txt x={534} y={236} size={15} weight={700} tone={ev > lv ? TONE.primary : TONE.secondary}>{known ? leader : ""}</Txt>
          </Panel>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Time x" value={s.x} min={0} max={15} on={(x) => set({ x })} />
        </div>
      ),
      takeaway: r`At $x = ${s.x}$: Linear $L(${s.x}) = ${fmt(lv)}$ ($+20$/step) vs. Exponential $E(${s.x}) ${eq(ev) === "=" ? "=" : "\\approx"} ${fmt(ev)}$ ($\times 1.5$/step). ${leader}`
    };
  }
});

export const U4_LABS: DefinedLab[] = [U4_M1, U4_M2];
