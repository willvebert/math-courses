/** Algebra 1 Unit 1 Micro-Labs: U1.M1 (Point-Slope Pivoting Line) & U1.M2 (Absolute-Value Distance Bar). */
import { Btn, Dot, NumberLineBase, Stepper, TONE, Try, Txt, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const SLOPE_CHIPS = [
  { label: "-3", val: -3 },
  { label: "-2", val: -2 },
  { label: "-1/2", val: -0.5 },
  { label: "1/2", val: 0.5 },
  { label: "2/3", val: 2 / 3 },
  { label: "2", val: 2 },
  { label: "3", val: 3 }
] as const;

const U1_M1 = defineLab<{ x1: number; y1: number; mIdx: number }>({
  id: "U1.M1",
  skillId: "U1.S1",
  title: "Point-Slope Pivoting Line",
  missions: [
    { prompt: r`Anchor at $(-4, 2)$ with slope $m = \frac{1}{2}$ and notice how $(x - (-4))$ turns into $(x + 4)$.`, init: { x1: 1, y1: 2, mIdx: 5 }, done: (s) => s.x1 === -4 && s.y1 === 2 && s.mIdx === 3, solve: { x1: -4, y1: 2, mIdx: 3 } },
    { prompt: r`Pivot through $(-3, -1)$ with slope $m = \frac{2}{3}$ to see a clean $y$-intercept at $b = 1$.`, init: { x1: -3, y1: 2, mIdx: 3 }, done: (s) => s.x1 === -3 && s.y1 === -1 && s.mIdx === 4, solve: { x1: -3, y1: -1, mIdx: 4 } },
    { prompt: r`Set anchor $(2, -2)$ and slope $m = -2$ to verify $y + 2 = -2(x - 2) \iff y = -2x + 2$.`, init: { x1: 2, y1: 1, mIdx: 5 }, done: (s) => s.x1 === 2 && s.y1 === -2 && s.mIdx === 1, solve: { x1: 2, y1: -2, mIdx: 1 } }
  ],
  custom: (
    <Try
      inputs={[["Anchor x1", -4], ["Anchor y1", 2], ["Slope m", 0.5]]}
      fn={(x1, y1, m) => `y = ${fmt(m)}x + ${fmt(y1 - m * x1)}`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-7, 7, -7, 7, { x: 20, w: 360, h: 300, gx: 2, gy: 2, labels: true });
    const chip = SLOPE_CHIPS[s.mIdx]!;
    const m = chip.val;
    const b = s.y1 - m * s.x1;
    const yL = m * -7 + b;
    const yR = m * 7 + b;
    const xPart = s.x1 >= 0 ? `x - ${s.x1}` : `x + ${-s.x1}`;
    const yPart = s.y1 >= 0 ? `y - ${s.y1}` : `y + ${-s.y1}`;
    return {
      stage: (
        <g>
          {p.el}
          <line x1={p.X(-7)} y1={p.Y(yL)} x2={p.X(7)} y2={p.Y(yR)} stroke={TONE.primary} stroke-width={3} />
          <Dot x={p.X(s.x1)} y={p.Y(s.y1)} tone={TONE.secondary} label={`(${s.x1}, ${s.y1})`} />
          {Math.abs(b) <= 7 ? <Dot x={p.X(0)} y={p.Y(b)} tone={TONE.error} r={4.5} label={`b = ${fmt(b)}`} dx={8} dy={14} /> : null}
          <Txt x={525} y={84} size={14} weight={700} tone={TONE.primary}>{`Point-Slope Form:`}</Txt>
          <Txt x={525} y={114} size={16} weight={700} tone={TONE.secondary}>{`${yPart} = ${chip.label}(${xPart})`}</Txt>
          <Txt x={525} y={156} size={14} weight={700} tone={TONE.axis}>{`Slope-Intercept Form:`}</Txt>
          <Txt x={525} y={184} size={16} weight={700} tone={TONE.primary}>{`y = ${chip.label}x ${b >= 0 ? "+" : "-"} ${fmt(Math.abs(b))}`}</Txt>
          {s.x1 < 0 ? <Txt x={525} y={228} size={12} weight={700} tone={TONE.error}>{`Double negative: x − (${s.x1}) → x + ${-s.x1}`}</Txt> : null}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="x₁" value={s.x1} min={-6} max={6} on={(x1) => set({ x1 })} />
          <Stepper label="y₁" value={s.y1} min={-6} max={6} on={(y1) => set({ y1 })} />
          {SLOPE_CHIPS.map((c, idx) => (
            <Btn key={c.label} active={s.mIdx === idx} on={() => set({ mIdx: idx })}>{`m = ${c.label}`}</Btn>
          ))}
        </div>
      ),
      takeaway: r`$${yPart} = ${chip.label}(${xPart})$ expands to $y = ${chip.label}x ${b >= 0 ? "+" : "-"} ${fmt(Math.abs(b))}$.`
    };
  }
});

const U1_M2 = defineLab<{ c: number; d: number }>({
  id: "U1.M2",
  skillId: "U1.S6",
  title: "Absolute-Value Distance Bar",
  missions: [
    { prompt: r`Set center $c = 2$ and distance $d = 5$ to see BOTH solutions of $|x - 2| = 5$ ($x = -3$ and $x = 7$).`, init: { c: 0, d: 3 }, done: (s) => s.c === 2 && s.d === 5, solve: { c: 2, d: 5 } },
    { prompt: r`Step distance down to $d = 0$ at $c = -3$ to see why $|x + 3| = 0$ has ONE single solution.`, init: { c: -3, d: 4 }, done: (s) => s.c === -3 && s.d === 0, solve: { c: -3, d: 0 } },
    { prompt: r`Step distance below zero ($d = -2$) to trigger the impossible negative-distance No Solution case.`, init: { c: 1, d: 2 }, done: (s) => s.d === -2, solve: { d: -2 } }
  ],
  custom: (
    <Try
      inputs={[["Center c", 3], ["Distance d", 4]]}
      fn={(c, d) => (d < 0 ? "NO_SOLUTION (distance < 0)" : d === 0 ? `Single root: x = ${c}` : `Two roots: x = ${c - d} and x = ${c + d}`)}
    />
  ),
  view: ({ s, set }) => {
    const X = (v: number) => 50 + ((v + 12) / 24) * 580;
    const eq = s.c >= 0 ? `|x − ${s.c}| = ${s.d}` : `|x + ${-s.c}| = ${s.d}`;
    return {
      stage: (
        <g>
          <NumberLineBase min={-12} max={12} step={2} y={190} />
          <Txt x={340} y={50} size={18} weight={700} tone={s.d < 0 ? TONE.error : TONE.primary}>{eq}</Txt>
          <Dot x={X(s.c)} y={190} tone={TONE.axis} r={5} label={`center ${s.c}`} dy={44} dx={-24} />
          {s.d > 0 ? (
            <g>
              <line x1={X(Math.max(-12, s.c - s.d))} y1={135} x2={X(s.c)} y2={135} stroke={TONE.secondary} stroke-width={3.5} stroke-dasharray="6 3" />
              <line x1={X(s.c)} y1={135} x2={X(Math.min(12, s.c + s.d))} y2={135} stroke={TONE.primary} stroke-width={3.5} />
              <Dot x={X(Math.max(-12, s.c - s.d))} y={190} tone={TONE.secondary} label={`x = ${s.c - s.d}`} dy={-18} dx={-18} />
              <Dot x={X(Math.min(12, s.c + s.d))} y={190} tone={TONE.primary} label={`x = ${s.c + s.d}`} dy={-18} dx={-18} />
              <Txt x={340} y={96} size={13} weight={700} tone={TONE.secondary}>{`2 Solutions: ${s.c} − ${s.d} = ${s.c - s.d}  and  ${s.c} + ${s.d} = ${s.c + s.d}`}</Txt>
            </g>
          ) : s.d === 0 ? (
            <g>
              <Dot x={X(s.c)} y={190} tone={TONE.primary} r={7} label={`only x = ${s.c}`} dy={-18} dx={-24} />
              <Txt x={340} y={96} size={13} weight={700} tone={TONE.primary}>{`1 Solution: distance 0 lands right on the center x = ${s.c}`}</Txt>
            </g>
          ) : (
            <Txt x={340} y={110} size={15} weight={700} tone={TONE.error}>{`NO SOLUTION — Distance from ${s.c} can never be negative (${s.d})!`}</Txt>
          )}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="Center c" value={s.c} min={-6} max={6} on={(c) => set({ c })} />
          <Stepper label="Distance d" value={s.d} min={-2} max={6} on={(d) => set({ d })} />
        </div>
      ),
      takeaway:
        s.d < 0
          ? r`$|x ${s.c >= 0 ? "-" : "+"} ${Math.abs(s.c)}| = ${s.d}$ has NO SOLUTION because distance is never negative.`
          : s.d === 0
            ? r`Distance $0$ gives the single root $x = ${s.c}$.`
            : r`Stepping $${s.d}$ units left and right from $${s.c}$ gives $x = ${s.c - s.d}$ and $x = ${s.c + s.d}$.`
    };
  }
});

export const U1_LABS: DefinedLab[] = [U1_M1, U1_M2];
