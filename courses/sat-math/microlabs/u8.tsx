/** Unit 8 Micro-Lab: similar right-triangle trig invariance and the cofunction swapper. */
import { fmt, Try, Btn, Slider, Txt, TONE, defineLab, type DefinedLab } from "./kit.tsx";

interface Trig {
  k: number;
  swap: boolean;
  pick: string | null;
}
const trInit: Trig = { k: 1, swap: false, pick: null };
const OPTIONS = ["cos(37°)", "cos(53°)", "sin(53°)"] as const;

export const u8m1 = defineLab<Trig>({
  id: "U8.M1",
  title: "Similar Right-Triangle Trig & Cofunction Swapper",
  skillId: "U8.S4",
  custom: <Try inputs={[["angle x°", 37]]} fn={(x) => `sin(${x}°) = ${fmt(Math.sin(x*Math.PI/180))} and cos(${90-x}°) = ${fmt(Math.cos((90-x)*Math.PI/180))}`} />,
  missions: [
    { prompt: "Scale the 3-4-5 triangle by $k$. Do $\\sin$, $\\cos$ and $\\tan$ of the marked angle change?", init: trInit, done: (s) => s.k >= 3, solve: { k: 3 } },
    { prompt: "Swap which acute angle you measure from. See that $\\sin(x^\\circ)=\\cos(90^\\circ-x^\\circ)$.", init: trInit, done: (s) => s.swap, solve: { swap: true } },
    { prompt: "If $\\sin(37^\\circ)=\\frac{3}{5}$, which of these also equals $\\frac{3}{5}$?", init: { ...trInit, swap: true }, done: (s) => s.pick === "cos(53°)", solve: { pick: "cos(53°)" } }
  ],
  view: ({ s, set, m }) => {
    const sc = 28 * (1 + (s.k - 1) * 0.35);
    const x0 = 90;
    const y0 = 280;
    const Ax: [number, number] = [x0, y0];
    const Bx: [number, number] = [x0 + 4 * sc, y0];
    const Cx: [number, number] = [x0 + 4 * sc, y0 - 3 * sc];
    const angleAtA = !s.swap;
    const opp = angleAtA ? 3 : 4;
    const adj = angleAtA ? 4 : 3;
    return {
      stage: (
        <g>
          <polygon points={`${Ax.join(",")} ${Bx.join(",")} ${Cx.join(",")}`} fill="var(--svg-curve-primary)" fill-opacity={0.1} stroke={TONE.primary} stroke-width={3} />
          <rect x={Bx[0] - 12} y={Bx[1] - 12} width={12} height={12} fill="none" stroke="var(--svg-axis)" stroke-width={2} />
          <Txt x={(Ax[0] + Bx[0]) / 2} y={y0 + 24} weight={700}>{`${4 * s.k}`}</Txt>
          <Txt x={Bx[0] + 22} y={(Bx[1] + Cx[1]) / 2} weight={700}>{`${3 * s.k}`}</Txt>
          <Txt x={(Ax[0] + Cx[0]) / 2 - 20} y={(Ax[1] + Cx[1]) / 2 - 8} weight={700}>{`${5 * s.k}`}</Txt>
          <circle cx={angleAtA ? Ax[0] + 34 : Cx[0] - 28} cy={angleAtA ? Ax[1] - 8 : Cx[1] + 26} r={4} fill={TONE.error} />
          <Txt x={angleAtA ? Ax[0] + 56 : Cx[0] - 50} y={angleAtA ? Ax[1] - 22 : Cx[1] + 46} weight={700} tone={TONE.error}>{angleAtA ? "x° ≈ 37°" : "(90−x)° ≈ 53°"}</Txt>
          <Txt x={520} y={80} size={14} weight={700}>{`sin = ${opp * s.k}/${5 * s.k} = ${opp}/5`}</Txt>
          <Txt x={520} y={108} size={14}>{`cos = ${adj * s.k}/${5 * s.k} = ${adj}/5`}</Txt>
          <Txt x={520} y={136} size={14}>{`tan = ${opp * s.k}/${adj * s.k} = ${opp}/${adj}`}</Txt>
          {m >= 1 ? <Txt x={520} y={190} size={13} tone={TONE.primary} weight={700}>{angleAtA ? "sin(37°) = 3/5" : "cos(53°) = 3/5"}</Txt> : null}
        </g>
      ),
      controls:
        m === 0 ? (
          <Slider label="Scale k" min={1} max={4} value={s.k} on={(k) => set({ k })} />
        ) : m === 1 ? (
          <Btn active={s.swap} on={() => set({ swap: !s.swap })}>Swap the angle</Btn>
        ) : (
          OPTIONS.map((o) => (
            <Btn key={o} active={s.pick === o} on={() => set({ pick: o })}>{o}</Btn>
          ))
        ),
      takeaway:
        m === 0
          ? "Every side scales by $k$, so each ratio is unchanged: trig depends on the angle, not the size."
          : m === 1
            ? "The side opposite one acute angle is adjacent to the other, so $\\sin x^\\circ=\\cos(90^\\circ-x^\\circ)$."
            : s.pick === "cos(53°)"
              ? "$37^\\circ+53^\\circ=90^\\circ$, so $\\sin 37^\\circ=\\cos 53^\\circ=\\frac{3}{5}$."
              : s.pick
                ? "Not that one: pair the angle with its complement and use the cofunction."
                : "Look for the angle that adds with $37^\\circ$ to make $90^\\circ$."
    };
  }
});

export const U8_LABS: DefinedLab[] = [u8m1];
