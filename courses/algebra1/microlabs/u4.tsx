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
    { prompt: r`Set $a = 2$ and $b = 2$ to inspect rapid doubling growth and confirm $(0, 2)$ stays the $y$-intercept.`, init: { a: 1, bIdx: 2 }, done: (s) => s.a === 2 && s.bIdx === 3, solve: { a: 2, bIdx: 3 } },
    { prompt: r`Switch to decay with $a = 4$ and $b = \frac{1}{2}$ and watch the curve approach the dashed asymptote $y = 0$ without crossing it.`, init: { a: 2, bIdx: 3 }, done: (s) => s.a === 4 && s.bIdx === 1, solve: { a: 4, bIdx: 1 } },
    { prompt: r`Test $b = 1$ with $a = 3$ to see why $b = 1$ collapses into a flat constant line instead of growth or decay.`, init: { a: 4, bIdx: 1 }, done: (s) => s.a === 3 && s.bIdx === 2, solve: { a: 3, bIdx: 2 } }
  ],
  custom: (
    <Try
      inputs={[["Start a", 3], ["Base b", 2], ["Input x", 4]]}
      fn={(a, b, x) => `f(${x}) = ${fmt(a * Math.pow(b, x))} (${b > 1 ? "Growth" : b > 0 && b < 1 ? "Decay" : "Constant"})`}
    />
  ),
  view: ({ s, set }) => {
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
          <g clip-path={`url(#${p.clipId})`}>
            {bVal !== 1 ? <line x1={p.X(-3)} y1={p.Y(0)} x2={p.X(4)} y2={p.Y(0)} stroke={TONE.error} stroke-width={2} stroke-dasharray="6 4" /> : null}
            <polyline points={pts.join(" ")} fill="none" stroke={TONE.primary} stroke-width={3} />
          </g>
          <Dot x={p.X(0)} y={p.Y(s.a)} tone={TONE.secondary} r={6} label={`(0, ${s.a})`} dx={10} dy={-10} />

          <Panel x={398} y={24} w={270} h={256}>
            <Txt x={533} y={54} size={16} weight={700} tone={TONE.primary}>{`f(x) = ${s.a} · (${chip.label})ˣ`}</Txt>
            <Txt x={533} y={80} size={12.5} weight={700} tone={TONE.secondary}>{kind}</Txt>
            <line x1={420} y1={98} x2={646} y2={98} stroke={TONE.grid} />

            {/* Clean exact ratio table */}
            <Txt x={465} y={124} size={12} weight={700} tone="var(--text-muted)">x</Txt>
            <Txt x={545} y={124} size={12} weight={700} tone="var(--text-muted)">f(x)</Txt>
            <Txt x={615} y={124} size={12} weight={700} tone={TONE.secondary}>Step</Txt>
            <line x1={428} y1={134} x2={642} y2={134} stroke={TONE.grid} />
            <Txt x={465} y={158} size={13}>0</Txt>
            <Txt x={545} y={158} size={13} weight={700}>{ratText(y0)}</Txt>
            <Txt x={615} y={158} size={12} tone="var(--text-muted)">start</Txt>

            <Txt x={465} y={184} size={13}>1</Txt>
            <Txt x={545} y={184} size={13} weight={700}>{ratText(y1)}</Txt>
            <Txt x={615} y={184} size={12} weight={700} tone={TONE.secondary}>{`× ${chip.label}`}</Txt>

            <Txt x={465} y={210} size={13}>2</Txt>
            <Txt x={545} y={210} size={13} weight={700}>{ratText(y2)}</Txt>
            <Txt x={615} y={210} size={12} weight={700} tone={TONE.secondary}>{`× ${chip.label}`}</Txt>

            {/* With b = 1 the graph is the flat line y = a, which never approaches y = 0. */}
            {bVal !== 1 ? (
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
    { prompt: r`Step to $x = 3$ and notice Linear $L(x) = 20x + 100$ is way ahead of Exponential $E(x) = 5 \cdot 1.5^x$.`, init: { x: 0 }, done: (s) => s.x === 3, solve: { x: 3 } },
    { prompt: r`Advance to $x = 11$ — watch Exponential $E(x)$ close in and overtake Linear $L(x)$!`, init: { x: 3 }, done: (s) => s.x === 11, solve: { x: 11 } },
    { prompt: r`Step to $x = 14$ to see Exponential dwarf Linear once its constant $\times 1.5$ multiplier compounds.`, init: { x: 11 }, done: (s) => s.x === 14, solve: { x: 14 } }
  ],
  custom: (
    <Try
      inputs={[["Step x", 12]]}
      fn={(x) => `Linear L(${x}) = ${fmt(20 * x + 100)} vs. Exp E(${x}) ${eq(5 * Math.pow(1.5, x))} ${fmt(5 * Math.pow(1.5, x))}`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(0, 15, 0, 1600, { x: 14, w: 374, h: 300, px: 44, gx: 3, gy: 400, labels: true });
    const L = (x: number) => 20 * x + 100;
    const E = (x: number) => 5 * Math.pow(1.5, x);
    const lPts = Array.from({ length: 16 }, (_, i) => `${p.X(i)},${p.Y(L(i))}`).join(" ");
    const ePts = Array.from({ length: 31 }, (_, i) => {
      const x = i * 0.5;
      return `${p.X(x)},${p.Y(Math.min(1800, E(x)))}`;
    }).join(" ");
    const lv = L(s.x);
    const ev = E(s.x);
    const leader = ev > lv ? "Exponential leads!" : "Linear leads (for now)";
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
            <line x1={422} y1={130} x2={646} y2={130} stroke={TONE.grid} />

            <Txt x={534} y={160} size={15} weight={700} tone={TONE.primary}>{`Exp: E(${s.x}) ${eq(ev)} ${fmt(ev)}`}</Txt>
            <Txt x={534} y={182} size={12} tone="var(--text-muted)">Constant ratio: ×1.5 per step</Txt>
            <line x1={422} y1={202} x2={646} y2={202} stroke={TONE.grid} />

            <Txt x={534} y={236} size={15} weight={700} tone={ev > lv ? TONE.primary : TONE.secondary}>{leader}</Txt>
          </Panel>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Time x" value={s.x} min={0} max={15} on={(x) => set({ x })} />
          <Btn active={s.x === 3} on={() => set({ x: 3 })}>x = 3</Btn>
          <Btn active={s.x === 11} on={() => set({ x: 11 })}>x = 11</Btn>
          <Btn active={s.x === 14} on={() => set({ x: 14 })}>x = 14</Btn>
        </div>
      ),
      takeaway: r`At $x = ${s.x}$: Linear $L(${s.x}) = ${fmt(lv)}$ ($+20$/step) vs. Exponential $E(${s.x}) ${eq(ev) === "=" ? "=" : "\\approx"} ${fmt(ev)}$ ($\times 1.5$/step). ${leader}`
    };
  }
});

export const U4_LABS: DefinedLab[] = [U4_M1, U4_M2];
