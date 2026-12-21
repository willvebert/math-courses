/** Prealgebra Unit 1 Micro-Labs: U1.M1 (Distance from Zero Ruler) & U1.M2 (Number Line Mover). */
import { Btn, Dot, NumberLineBase, Slider, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U1_M1 = defineLab<{ x: number; negateOut: boolean }>({
  id: "U1.M1",
  skillId: "U1.S1",
  title: "Distance from Zero Ruler",
  missions: [
    { prompt: r`Move the marker to $-6$ to verify $|-6| = 6$ (distance is never negative).`, init: { x: 3, negateOut: false }, done: (s) => s.x === -6 && !s.negateOut, solve: { x: -6, negateOut: false } },
    { prompt: r`Turn ON the outside negative sign while at $x = -6$ to see $-|-6| = -6$.`, init: { x: -6, negateOut: false }, done: (s) => s.x === -6 && s.negateOut, solve: { x: -6, negateOut: true } },
    { prompt: r`Move to $x = 5$ with outside negative ON to verify $-|5| = -5$.`, init: { x: -4, negateOut: true }, done: (s) => s.x === 5 && s.negateOut, solve: { x: 5, negateOut: true } }
  ],
  custom: <Try inputs={[["Custom x", -9]]} fn={(x) => `|${x}| = ${Math.abs(x)},  −|${x}| = ${-Math.abs(x)}`} />,
  view: ({ s, set }) => {
    const X = (v: number) => 50 + ((v + 10) / 20) * 580;
    const dist = Math.abs(s.x);
    const val = s.negateOut ? -dist : dist;
    return {
      stage: (
        <g>
          <NumberLineBase min={-10} max={10} step={2} y={170} />
          <line x1={X(0)} y1={130} x2={X(s.x)} y2={130} stroke={TONE.secondary} stroke-width={4} />
          <line x1={X(0)} y1={122} x2={X(0)} y2={170} stroke={TONE.grid} stroke-dasharray="4 3" />
          <line x1={X(s.x)} y1={122} x2={X(s.x)} y2={170} stroke={TONE.grid} stroke-dasharray="4 3" />
          <Txt x={(X(0) + X(s.x)) / 2} y={114} size={13} weight={700} tone={TONE.secondary}>{`distance = ${dist}`}</Txt>
          <Dot x={X(s.x)} y={170} tone={s.negateOut ? TONE.error : TONE.primary} label={`x = ${s.x}`} dy={-18} />
          <Txt x={340} y={56} size={18} weight={700} tone={s.negateOut ? TONE.error : TONE.primary}>
            {s.negateOut ? `−|${s.x}| = −(${dist}) = ${val}` : `|${s.x}| = ${val}`}
          </Txt>
          <Txt x={340} y={260} size={12} tone="var(--text-muted)">Absolute value measures unsigned distance from 0; an outside minus applies AFTER.</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Position x" min={-10} max={10} value={s.x} on={(x) => set({ x })} />
          <Btn active={s.negateOut} on={() => set({ negateOut: !s.negateOut })}>
            {s.negateOut ? "Outside minus: ON (−|x|)" : "Outside minus: OFF (|x|)"}
          </Btn>
        </div>
      ),
      takeaway: s.negateOut
        ? r`$-|${s.x}| = -(${dist}) = ${val}$: evaluate distance first, then apply the outside minus.`
        : r`$|${s.x}| = ${dist}$ because $${s.x}$ is $${dist}$ units away from $0$.`
    };
  }
});

const U1_M2 = defineLab<{ start: number; op: "+" | "-"; delta: number }>({
  id: "U1.M2",
  skillId: "U1.S2",
  title: "Number Line Mover",
  missions: [
    { prompt: r`Model $-5 + 8$: start at $-5$, choose $+$, and set move to $+8$.`, init: { start: -5, op: "+", delta: 3 }, done: (s) => s.start === -5 && s.op === "+" && s.delta === 8, solve: { start: -5, op: "+", delta: 8 } },
    { prompt: r`See why subtracting a negative moves RIGHT: set start $= -3$, choose $-$, and move $= -5$.`, init: { start: -3, op: "-", delta: 2 }, done: (s) => s.start === -3 && s.op === "-" && s.delta === -5, solve: { start: -3, op: "-", delta: -5 } },
    { prompt: r`Verify two negatives added stay negative: set start $= -4$, choose $+$, and move $= -5$.`, init: { start: -4, op: "+", delta: 4 }, done: (s) => s.start === -4 && s.op === "+" && s.delta === -5, solve: { start: -4, op: "+", delta: -5 } }
  ],
  custom: <Try inputs={[["Custom start", -7], ["Custom change", -4]]} fn={(a, b) => `${a} − (${b}) = ${a - b},  ${a} + (${b}) = ${a + b}`} />,
  view: ({ s, set }) => {
    const net = s.op === "+" ? s.delta : -s.delta;
    const end = s.start + net;
    const clamp = (v: number) => Math.max(-12, Math.min(12, v));
    const X = (v: number) => 50 + ((clamp(v) + 12) / 24) * 580;
    const midX = (X(s.start) + X(end)) / 2;
    const expr = s.delta < 0 ? `${s.start} ${s.op} (${s.delta})` : `${s.start} ${s.op} ${s.delta}`;
    return {
      stage: (
        <g>
          <NumberLineBase min={-12} max={12} step={2} y={180} />
          <path d={`M ${X(s.start)} 172 Q ${midX} 92 ${X(end)} 172`} fill="none" stroke={net >= 0 ? TONE.secondary : TONE.error} stroke-width={3} />
          <Txt x={midX} y={108} size={13} weight={700} tone={net >= 0 ? TONE.secondary : TONE.error}>{net >= 0 ? `+${net} (right)` : `${net} (left)`}</Txt>
          <Dot x={X(s.start)} y={180} tone={TONE.axis} label={`start ${s.start}`} dy={38} dx={0} />
          <Dot x={X(end)} y={180} tone={TONE.primary} label={`end ${end}`} dy={-18} dx={0} />
          <Txt x={340} y={54} size={18} weight={700}>{`${expr} = ${end}`}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Start" min={-8} max={8} value={s.start} on={(start) => set({ start })} />
          <Btn active={s.op === "+"} on={() => set({ op: "+" })}>Add (+)</Btn>
          <Btn active={s.op === "-"} on={() => set({ op: "-" })}>Subtract (−)</Btn>
          <Slider label="Second number" min={-8} max={8} value={s.delta} on={(delta) => set({ delta })} />
        </div>
      ),
      takeaway:
        s.op === "-" && s.delta < 0
          ? r`$${s.start} - (${s.delta}) = ${s.start} + ${-s.delta} = ${end}$: subtracting a negative flips to moving right.`
          : r`$${expr} = ${end}$ (net shift: $${net >= 0 ? `+${net}` : net}$).`
    };
  }
});

export const U1_LABS: DefinedLab[] = [U1_M1, U1_M2];
