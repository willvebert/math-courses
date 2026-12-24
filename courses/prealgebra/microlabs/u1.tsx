/** Prealgebra Unit 1 Micro-Labs: U1.M1 (Distance from Zero Ruler) & U1.M2 (Number Line Mover). */
import { Btn, Dot, NumberLineBase, Slider, TONE, Try, Txt, defineLab, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U1_M1 = defineLab<{ x: number; negateOut: boolean }>({
  id: "U1.M1",
  skillId: "U1.S1",
  title: "Distance from Zero Ruler",
  missions: [
    {
      prompt: r`Predict $|-6|$. Then move the marker to $-6$ to check.`,
      init: { x: 3, negateOut: false },
      done: (s) => s.x === -6 && !s.negateOut,
      solve: { x: -6, negateOut: false },
      show: { x: -6 },
      predict: [
        pick(
          "$|-6| =$",
          ["$-6$", r`Absolute value is a distance, and a distance is never negative.`],
          ["$0$", r`Only $0$ itself is $0$ units from $0$.`],
          ["$6$"],
          ["$12$", r`That is the distance from $-6$ to $6$. Absolute value measures the distance to $0$.`]
        )
      ]
    },
    {
      prompt: r`Now put a negative sign outside the bars. Predict $-|-6|$. Then turn on the outside minus to check.`,
      init: { x: -6, negateOut: false },
      done: (s) => s.x === -6 && s.negateOut,
      solve: { x: -6, negateOut: true },
      show: { negateOut: true },
      predict: [
        pick(
          "$-|-6| =$",
          ["$-12$", r`The two signs do not add up. Find the distance, $6$, then apply the outside minus once.`],
          ["$-6$"],
          ["$6$", r`The bars act first and give $6$. Then the outside minus makes it negative.`]
        )
      ]
    },
    {
      prompt: r`Predict $-|5|$, and how it compares with $-|-5|$. Then move to $x = 5$ with the outside minus on to check.`,
      init: { x: -4, negateOut: true },
      done: (s) => s.x === 5 && s.negateOut,
      solve: { x: 5, negateOut: true },
      show: { x: 5 },
      predict: [
        pick(
          "$-|5| =$",
          ["$-5$"],
          ["$0$", r`The distance from $5$ to $0$ is $5$, not $0$.`],
          ["$5$", r`The distance is $5$, and then the outside minus still applies.`]
        ),
        pick(
          "$-|5|$ and $-|-5|$ are",
          ["opposites", r`Both distances are $5$, so both expressions equal $-5$.`],
          ["equal"]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom x", -9]]} fn={(x) => `|${x}| = ${Math.abs(x)},  −|${x}| = ${-Math.abs(x)}`} />,
  view: ({ s, set, known }) => {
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
          <Txt x={(X(0) + X(s.x)) / 2} y={114} size={13} weight={700} tone={TONE.secondary}>{known ? `distance = ${dist}` : "distance = ?"}</Txt>
          <Dot x={X(s.x)} y={170} tone={s.negateOut ? TONE.error : TONE.primary} label={`x = ${s.x}`} dy={-18} />
          <Txt x={340} y={56} size={18} weight={700} tone={s.negateOut ? TONE.error : TONE.primary}>
            {!known ? `${s.negateOut ? "−" : ""}|${s.x}| = ?` : s.negateOut ? `−|${s.x}| = −(${dist}) = ${val}` : `|${s.x}| = ${val}`}
          </Txt>
          {known ? <Txt x={340} y={260} size={12} tone="var(--text-muted)">Absolute value measures unsigned distance from 0; an outside minus applies AFTER.</Txt> : null}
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
    {
      prompt: r`You start at $-5$ and add $8$. Predict where you land. Then set the start to $-5$, choose Add and set the second number to $8$ to check.`,
      init: { start: -5, op: "+", delta: 3 },
      done: (s) => s.start === -5 && s.op === "+" && s.delta === 8,
      solve: { start: -5, op: "+", delta: 8 },
      show: { delta: 8 },
      predict: [
        pick(
          "$-5 + 8 =$",
          ["$-13$", r`That moves $8$ to the left. Adding a positive moves right.`],
          ["$-3$", r`The move of $8$ is longer than the $5$ back to $0$, so you pass $0$ and end positive.`],
          ["$3$"],
          ["$13$", r`That starts at $5$. You start at $-5$.`]
        )
      ]
    },
    {
      prompt: r`You start at $-3$ and subtract $-5$. Predict where you land. Then set the start to $-3$, choose Subtract and set the second number to $-5$ to check.`,
      init: { start: -3, op: "-", delta: 2 },
      done: (s) => s.start === -3 && s.op === "-" && s.delta === -5,
      solve: { start: -3, op: "-", delta: -5 },
      show: { delta: -5 },
      predict: [
        pick(
          "$-3 - (-5) =$",
          ["$-8$", r`That moves left, which is $-3 - 5$. Subtracting a negative reverses the direction.`],
          ["$-2$", r`The size is right, but moving right $5$ from $-3$ passes $0$.`],
          ["$2$"],
          ["$8$", r`That starts at $3$. You start at $-3$.`]
        )
      ]
    },
    {
      prompt: r`You start at $-4$ and add $-5$. Predict where you land. Then set the start to $-4$, choose Add and set the second number to $-5$ to check.`,
      init: { start: -4, op: "+", delta: 4 },
      done: (s) => s.start === -4 && s.op === "+" && s.delta === -5,
      solve: { start: -4, op: "+", delta: -5 },
      show: { delta: -5 },
      predict: [
        pick(
          "$-4 + (-5) =$",
          ["$-9$"],
          ["$-1$", r`That subtracts the sizes. Both moves go left, so the sizes add.`],
          ["$1$", r`That moves right. Adding a negative moves left.`],
          ["$9$", r`Two negatives make a positive when you multiply, not when you add.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom start", -7], ["Custom change", -4]]} fn={(a, b) => `${a} − (${b}) = ${a - b},  ${a} + (${b}) = ${a + b}`} />,
  view: ({ s, set, known }) => {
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
          {known ? <path d={`M ${X(s.start)} 172 Q ${midX} 92 ${X(end)} 172`} fill="none" stroke={net >= 0 ? TONE.secondary : TONE.error} stroke-width={3} /> : null}
          {known ? <Txt x={midX} y={108} size={13} weight={700} tone={net >= 0 ? TONE.secondary : TONE.error}>{net >= 0 ? `+${net} (right)` : `${net} (left)`}</Txt> : null}
          <Dot x={X(s.start)} y={180} tone={TONE.axis} label={`start ${s.start}`} dy={50} dx={0} />
          {known ? <Dot x={X(end)} y={180} tone={TONE.primary} label={`end ${end}`} dy={-18} dx={0} /> : null}
          <Txt x={340} y={54} size={18} weight={700}>{`${expr} = ${known ? end : "?"}`}</Txt>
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
