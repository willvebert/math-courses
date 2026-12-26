/** Geometry Unit 3 Micro-Lab: U3.M1 (Transversal Angle Explorer). */
import { Btn, ControlRows, Stepper, TONE, Try, Txt, defineLab, number, pick, type DefinedLab } from "./kit.tsx";

type Quad = "UR" | "UL" | "LL" | "LR";
interface S {
  /** The angle at line m, above m and to the right of t. */
  slant: number;
  /** Degrees that line n is turned from the direction of line m. */
  tilt: number;
  /** The pair marked in the drawing. */
  pair: number;
}
const PAIRS: ReadonlyArray<{ name: string; m: Quad | null; n: Quad[]; sum?: boolean }> = [
  { name: "Corresponding", m: "UR", n: ["UR"] },
  { name: "Alternate interior", m: "LL", n: ["UR"] },
  { name: "Same-side interior", m: "LR", n: ["UR"], sum: true },
  { name: "Vertical, at line n", m: null, n: ["UR", "LL"] }
];
const sizeOf = (q: Quad, ur: number): number => (q === "UR" || q === "LL" ? ur : 180 - ur);
const rad = Math.PI / 180;
const at = (c: readonly [number, number], deg: number, r: number): [number, number] => [c[0] + r * Math.cos(deg * rad), c[1] - r * Math.sin(deg * rad)];

/** An arc and a label for one of the four angles where a line in direction `flat` crosses line t. */
function Angle(props: { c: readonly [number, number]; q: Quad; flat: number; steep: number; label: string; tone: string }) {
  const { c, q, flat, steep } = props;
  const [from, to] = q === "UR" ? [flat, steep] : q === "UL" ? [steep, flat + 180] : q === "LL" ? [flat + 180, steep + 180] : [steep + 180, flat + 360];
  const [a, b] = [at(c, from, 24), at(c, to, 24)];
  const [x, y] = at(c, (from + to) / 2, 54);
  return (
    <g>
      <path d={`M ${a[0]} ${a[1]} A 24 24 0 0 0 ${b[0]} ${b[1]}`} fill="none" stroke={props.tone} stroke-width={3} />
      <Txt x={x} y={y + 6} size={15} weight={700}>{props.label}</Txt>
    </g>
  );
}

const RULE = "The angle pairs match only when the lines are parallel.";

const U3_M1 = defineLab<S>({
  id: "U3.M1",
  skillId: "U3.S1",
  title: "Transversal Angle Explorer",
  viewBox: "0 0 450 310",
  missions: [
    {
      prompt: "Lines $m$ and $n$ are parallel. The angle above $m$ and to the right of $t$ will be 60°. Predict two angles at line $n$. Then set that angle to 60° to check.",
      init: { slant: 75, tilt: 0, pair: 0 },
      done: (s) => s.slant === 60 && s.tilt === 0,
      solve: { slant: 60 },
      show: { slant: 60 },
      predict: [
        pick("The corresponding angle at $n$ measures", ["$30^\\circ$", "Nothing here adds to 90°. Line $n$ has the same tilt as line $m$, so the angle has the same size."], ["$60^\\circ$"], ["$120^\\circ$", "That is the angle beside it. The corresponding angle is in the same position as the 60° angle."]),
        pick("The angle below $m$ and to the right of $t$ is 120°. Its same-side interior partner at $n$ measures", ["$60^\\circ$"], ["$120^\\circ$", "Same-side interior angles are supplementary, not congruent. They add to 180°."], ["$180^\\circ$", "180° is the sum of the two angles, not the size of one of them."])
      ]
    },
    {
      prompt: "Now line $n$ will tilt 10°, so the lines are not parallel. The angle at $m$ stays 60°. Predict what happens to each pair. Then tilt line $n$ by 10° to check.",
      init: { slant: 60, tilt: 0, pair: 0 },
      done: (s) => s.slant === 60 && Math.abs(s.tilt) === 10,
      solve: { tilt: 10 },
      show: { tilt: 10 },
      predict: [
        pick("The corresponding angles will be", ["still congruent", "Line $n$ turned and line $m$ did not, so the two lines now make different angles with $t$."], ["not congruent"]),
        pick("The two vertical angles at line $n$ will be", ["still congruent"], ["not congruent", "Vertical angles are made by the same two lines. They are congruent at every crossing, parallel lines or not."])
      ]
    },
    {
      prompt: "The corresponding angles measure 70° at $m$ and 85° at $n$. Predict how far line $n$ must turn to be parallel to line $m$. Then turn line $n$ to check.",
      init: { slant: 70, tilt: -15, pair: 0 },
      done: (s) => s.slant === 70 && s.tilt === 0,
      solve: { tilt: 0 },
      predict: [
        number("Degrees that line $n$ must turn", { min: 0, max: 30, start: 5, answer: 15, why: (n) => (n < 15 ? `Turning ${n}° changes the angle at $n$ from 85° to ${85 - n}°. It must reach 70°.` : `Turning ${n}° changes the angle at $n$ from 85° to ${85 - n}°. That is past 70°.`) })
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Angle at m", 110], ["Corresponding angle at n", 110]]}
      fn={(a, b) => {
        if (![a, b].every((v) => v > 0 && v < 180)) return "Each angle must be more than 0° and less than 180°.";
        return a === b ? `Both are ${a}°, so the lines are parallel.` : `${a}° and ${b}° are different, so the lines are not parallel.`;
      }}
    />
  ),
  view: ({ s, set, m, known }) => {
    const [cm, cn] = [[215 + 60 / Math.tan(s.slant * rad), 95], [215 - 60 / Math.tan(s.slant * rad), 215]] as const;
    const ur = s.slant - s.tilt;
    const parallel = s.tilt === 0;
    const pair = PAIRS[s.pair]!;
    // In mission 3 both angles are given. In the others the angle at n is what the student predicts.
    const open = known || m === 2;
    const line = (c: readonly [number, number], deg: number, r1: number, r2: number, tone: string) => {
      const [a, b] = [at(c, deg + 180, r1), at(c, deg, r2)];
      return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={tone} stroke-width={3} />;
    };
    const values = (p: (typeof PAIRS)[number]): string => {
      const [a, b] = p.m ? [sizeOf(p.m, s.slant), sizeOf(p.n[0]!, ur)] : [ur, ur];
      if (p.sum) return `${a}° + ${b}° = ${a + b}°`;
      return `${a}° ${a === b ? "=" : "≠"} ${b}°`;
    };
    const end = at(cn, s.tilt, 140);
    const top = at([215, 155], s.slant, 150);
    return {
      stage: (
        <g>
          {line(cm, 0, 140, 140, TONE.primary)}
          {line(cn, s.tilt, 140, 140, TONE.primary)}
          {line([215, 155], s.slant, 150, 150, TONE.secondary)}
          <Txt x={cm[0] + 156} y={101} size={15} italic weight={700}>m</Txt>
          <Txt x={end[0] + 16} y={end[1] + 6} size={15} italic weight={700}>n</Txt>
          <Txt x={top[0] + 16} y={top[1] + 12} size={15} italic weight={700}>t</Txt>
          {pair.m ? <Angle c={cm} q={pair.m} flat={0} steep={s.slant} label={`${sizeOf(pair.m, s.slant)}°`} tone={TONE.axis} /> : null}
          {pair.n.map((q) => <Angle key={q} c={cn} q={q} flat={s.tilt} steep={s.slant} label={open ? `${sizeOf(q, ur)}°` : "?"} tone={TONE.axis} />)}
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Stepper label="Angle at m" value={s.slant} min={45} max={135} step={5} format={(v) => `${v}°`} on={(slant) => set({ slant })} />
            <Stepper label="Tilt of n" value={s.tilt} min={-20} max={20} step={5} format={(v) => `${v < 0 ? `−${-v}` : v}°`} on={(tilt) => set({ tilt })} />
          </div>
          <div role="group" aria-label="Pair marked in the drawing" style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "8px 12px", alignItems: "center" }}>
            {PAIRS.map((p, i) => [
              <Btn key={p.name} active={i === s.pair} on={() => set({ pair: i })}>{p.name}</Btn>,
              <span key={`${p.name} value`}>{known ? values(p) : "?"}</span>
            ])}
          </div>
        </ControlRows>
      ),
      takeaway: parallel
        ? `The lines are parallel. Corresponding angles are both ${s.slant}°, and same-side interior angles add to 180°. **${RULE}**`
        : `Line $n$ is tilted, so the lines are not parallel. The corresponding angles are ${s.slant}° and ${ur}°. The vertical angles at $n$ are still congruent. **${RULE}**`
    };
  }
});

export const U3_LABS: DefinedLab[] = [U3_M1];
