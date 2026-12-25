/** Unit 1 Micro-Labs: axis-scale trap & perpendicular flip, inequality boundary sandbox, tilde-solve (offline sim). */
import { Try, Btn, Dot, Sim, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

/* ------------------------------ U1.M1 Axis-Scale Trap & Perpendicular Flip ------------------------------ */
interface Axis {
  unequal: boolean;
  pick: number | null;
  flip: boolean;
  neg: boolean;
}
const axInit: Axis = { unequal: false, pick: null, flip: false, neg: false };
const SLOPES = [0.2, 0.4, 2, 5] as const;

export const u1m1 = defineLab<Axis>({
  id: "U1.M1",
  title: "Axis-Scale Trap & Perpendicular Flip",
  skillId: "U1.S2",
  custom: <Try inputs={[["x per box", 5], ["y per box", 1], ["boxes up", 4], ["boxes right", 2]]} fn={(sx, sy, up, rt) => `Slope = ${fmt((up*sy)/(rt*sx))}`} />,
  missions: [
    { prompt: "The line rises 4 boxes for every 2 boxes right. Switch the axes to unequal scales and watch the counted slope break.", init: axInit, done: (s) => s.unequal, solve: { unequal: true } },
    { prompt: "Read the axis labels: each $x$ box is 5 units and each $y$ box is 1 unit. Pick the true slope.", init: { ...axInit, unequal: true }, done: (s) => s.pick === 0.4, solve: { pick: 0.4 } },
    { prompt: "Build a perpendicular slope from $\\frac{2}{5}$: click Flip, then Negate.", init: { ...axInit, unequal: true, pick: 0.4 }, done: (s) => s.flip && s.neg, solve: { flip: true, neg: true } }
  ],
  view: ({ s, set }) => {
    const sx = s.unequal ? 5 : 1;
    const P = plane(0, 6, 0, 6, { w: 420, px: 40, py: 34 });
    const trueSlope = (4 * 1) / (2 * sx);
    return {
      stage: (
        <g>
          {P.el}
          {[0, 1, 2, 3, 4, 5, 6].map((b) => (
            <g key={b}>
              <Txt x={P.X(b)} y={308} size={11} tone="var(--text-muted)">{b * sx}</Txt>
              <Txt x={22} y={P.Y(b) + 4} size={11} tone="var(--text-muted)">{b}</Txt>
            </g>
          ))}
          <line x1={P.X(0)} y1={P.Y(1)} x2={P.X(2.5)} y2={P.Y(6)} stroke={TONE.primary} stroke-width={3.5} />
          <Dot x={P.X(0)} y={P.Y(1)} />
          <Dot x={P.X(2)} y={P.Y(5)} />
          <Txt x={560} y={80} size={14} weight={700}>{s.unequal ? "Unequal axes: x by 5, y by 1" : "Equal axes: x by 1, y by 1"}</Txt>
          <Txt x={560} y={112} size={13}>{`Counted boxes: 4 up / 2 right = 2`}</Txt>
          <Txt x={560} y={138} size={13} weight={700} tone={s.unequal ? TONE.error : TONE.primary}>{`Labeled slope: ${fmt(4 / (2 * sx))}`}</Txt>
          <Txt x={560} y={178} size={13}>{s.flip || s.neg ? `${s.flip ? "flip → 5/2" : ""}${s.flip && s.neg ? ", " : ""}${s.neg ? "negate → −" : ""}` : "perpendicular: not built yet"}</Txt>
          {s.flip && s.neg ? <Txt x={560} y={206} size={15} weight={700} tone={TONE.primary}>{`−5/2 = ${fmt(-1 / trueSlope)}`}</Txt> : null}
        </g>
      ),
      controls: (
        <>
          <Btn active={s.unequal} on={() => set({ unequal: !s.unequal })}>Toggle unequal scales</Btn>
          {SLOPES.map((m) => (
            <Btn key={m} active={s.pick === m} on={() => set({ pick: m })}>{`slope ${m}`}</Btn>
          ))}
          <Btn active={s.flip} on={() => set({ flip: true })}>Flip</Btn>
          <Btn active={s.neg} on={() => set({ neg: true })}>Negate</Btn>
        </>
      ),
      takeaway: s.pick !== null && s.pick !== 0.4 ? "Not that one: slope is rise ÷ run in labeled units, not boxes. Rise $4\\cdot1$, run $2\\cdot5$." : s.unequal ? "Counting boxes gives 2, but the labels say rise $4$ and run $10$: the slope is $\\frac{2}{5}$." : "With equal axes counting works. The SAT will not always give you that."
    };
  }
});

/* ------------------------------ U1.M2 Inequality Boundary & Point-Test Sandbox ------------------------------ */
type Op = "<" | "≤" | ">" | "≥";
interface Ineq {
  op: Op;
  ops: Op[];
}
const iqInit: Ineq = { op: "<", ops: ["<"] };
const IQ_POINTS = [
  { id: "A", x: 0, y: 1 },
  { id: "B", x: 2, y: 5 },
  { id: "C", x: 3, y: 0 },
  { id: "D", x: -2, y: -1 }
] as const;
const holds = (op: Op, p: { x: number; y: number }) => {
  const d = p.y - (p.x + 1);
  return op === "<" ? d < 0 : op === "≤" ? d <= 0 : op === ">" ? d > 0 : d >= 0;
};

export const u1m2 = defineLab<Ineq>({
  id: "U1.M2",
  title: "Inequality Boundary & Point-Test Sandbox",
  skillId: "U1.S5",
  custom: <Try inputs={[["x", 2], ["y", 5]]} fn={(x, y) => `y vs x+1: ${y > x+1 ? "above (> and ≥ hold)" : y === x+1 ? "on the line (only ≤ and ≥ hold)" : "below (< and ≤ hold)"}`} />,
  missions: [
    { prompt: "Cycle through all four symbols for $y \\;\\square\\; x+1$ and watch the boundary and shading change.", init: iqInit, done: (s) => (["<", "≤", ">", "≥"] as Op[]).every((o) => s.ops.includes(o)), solve: { ops: ["<", "≤", ">", "≥"] } },
    { prompt: "Point $A=(0,1)$ sits on the boundary. Choose a symbol that makes $A$ a solution.", init: iqInit, done: (s) => holds(s.op, IQ_POINTS[0]), solve: { op: "≤" } },
    { prompt: "Choose the symbol where $B=(2,5)$ is a solution but $A=(0,1)$ is not.", init: iqInit, done: (s) => holds(s.op, IQ_POINTS[1]) && !holds(s.op, IQ_POINTS[0]), solve: { op: ">" } }
  ],
  view: ({ s, set }) => {
    const P = plane(-5, 5, -5, 7, { labels: true });
    const above = s.op === ">" || s.op === "≥";
    const region: Array<[number, number]> = above ? [[-5, -4], [5, 6], [5, 7], [-5, 7]] : [[-5, -4], [5, 6], [5, -5], [-5, -5]];
    return {
      stage: (
        <g>
          {P.el}
          <defs />
          <polygon points={region.map(([x, y]) => `${P.X(x)},${P.Y(y)}`).join(" ")} fill="var(--svg-curve-secondary)" fill-opacity={0.2} stroke="none" />
          <line x1={P.X(-5)} y1={P.Y(-4)} x2={P.X(5)} y2={P.Y(6)} stroke={TONE.primary} stroke-width={3.5} {...(s.op === "<" || s.op === ">" ? { "stroke-dasharray": "9,6" } : {})} />
          {IQ_POINTS.map((p) => (
            <Dot key={p.id} x={P.X(p.x)} y={P.Y(p.y)} tone={holds(s.op, p) ? TONE.primary : TONE.error} open={!holds(s.op, p)} r={7} label={`${p.id}(${p.x}, ${p.y})`} />
          ))}
          <Txt x={560} y={40} size={15} weight={700}>{`y ${s.op} x + 1`}</Txt>
        </g>
      ),
      controls: (["<", "≤", ">", "≥"] as Op[]).map((o) => (
        <Btn key={o} active={s.op === o} on={() => set({ op: o, ops: s.ops.includes(o) ? s.ops : [...s.ops, o] })} label={`Use ${o}`}>{o}</Btn>
      )),
      takeaway: `Boundary is ${s.op === "<" || s.op === ">" ? "dashed (points on it do not count)" : "solid (points on it count)"}. Solutions: ${IQ_POINTS.filter((p) => holds(s.op, p)).map((p) => p.id).join(", ") || "none"}.`
    };
  }
});

/* ------------------------------ U1.M3 Desmos Tilde-Solve Lab (offline sim) ------------------------------ */
interface Tilde {
  mode: "idle" | "x1" | "plain";
  brace: boolean;
  seenErr: boolean;
  fixed: boolean;
  single: boolean;
}
const tdInit: Tilde = { mode: "idle", brace: false, seenErr: false, fixed: false, single: false };

export const u1m3 = defineLab<Tilde>({
  id: "U1.M3",
  title: "Desmos Tilde-Solve Lab",
  skillId: "U1.S1",
  custom: <Try inputs={[["b", 40]]} fn={(b) => `x² − ${b} = 3x → positive root x = ${fmt((3+Math.sqrt(9+4*b))/2)}`} />,
  missions: [
    { prompt: "$x^2 - 40 = 3x$ has a root far off-screen. Use the buttons below to enter the tilde regression with $x_1$ and add the positive-root filter.", init: tdInit, done: (s) => s.mode === "x1" && s.brace, solve: { mode: "x1", brace: true } },
    { prompt: "Try entering the tilde with plain $x$ to see why Desmos refuses, then fix it with $x_1$.", init: tdInit, done: (s) => s.seenErr && s.fixed, solve: { seenErr: true, fixed: true } },
    { prompt: "Solve a one-unknown equation in a single line: click the button below to run `16 ~ (p-3)*4 + (2p+4)`.", init: tdInit, done: (s) => s.single, solve: { single: true } }
  ],
  view: ({ s, set, m }) => {
    if (m === 2) {
      return {
        stage: Sim({ window: { x: [-6, 6], y: [-6, 6] }, lines: [{ text: s.single ? "16 ~ (p-3)*4 + (2p+4)" : "" }], readout: s.single ? ["p = 4", "residual: 0"] : [] }),
        controls: <Btn active={s.single} on={() => set({ single: true })}>Enter tilde line</Btn>,
        takeaway: s.single ? "The tilde solves for the unknown constant directly: $6p-8=16$, so $p=4$. Residual 0 means it is exact." : "No graph needed: a tilde with one unknown constant solves it."
      };
    }
    const plain = m === 1 && s.mode === "plain" && !s.fixed;
    const text = s.mode === "x1" || s.fixed ? `x1^2-40 ~ 3x1${s.brace || m === 1 ? " {x1>0}" : ""}` : s.mode === "plain" ? "x^2-40 ~ 3x" : "";
    return {
      stage: Sim({
        window: { x: [-6, 6], y: [-45, 20] },
        lines: [{ text, flag: plain ? "error" : undefined, hint: plain ? "Plain x won't regress — use x1" : undefined }],
        curves: s.mode === "idle" ? [] : [{ kind: "parabola", a: 1, h: 0, k: -40 }, { kind: "line", m: 3, b: 0 }],
        readout: plain ? ["x is the graph", "variable: no fit"] : s.mode === "x1" || s.fixed ? ["x1 = 8", "residual: 0"] : []
      }),
      controls:
        m === 0 ? (
          <>
            <Btn active={s.mode === "x1"} on={() => set({ mode: "x1" })}>1. Enter with x1</Btn>
            <Btn active={s.brace} disabled={s.mode !== "x1"} on={() => set({ brace: s.mode === "x1" })}>2. Add {"{x1 > 0}"}</Btn>
          </>
        ) : (
          <>
            <Btn active={s.mode === "plain"} on={() => set({ mode: "plain", seenErr: true, fixed: false })}>1. Try plain x</Btn>
            <Btn active={s.fixed} disabled={!s.seenErr} on={() => set({ fixed: s.seenErr, mode: s.seenErr ? "x1" : s.mode })}>2. Fix with x1</Btn>
          </>
        ),
      takeaway:
        m === 0
          ? s.brace && s.mode === "x1"
            ? "Root $x_1=8$ is nowhere near the window, yet the tilde finds it. The brace keeps the positive root only."
            : "Tilde solves for `x1` even when the crossing is off-screen. Add the brace to pick one root."
          : plain
            ? "Plain `x` is the graph's own variable, so no regression runs. Use a subscripted `x1`."
            : s.fixed
              ? "With `x1` the fit runs and returns $x_1=8$."
              : "Try the plain-`x` version first: this is the most common tilde mistake."
    };
  }
});

export const U1_LABS: DefinedLab[] = [u1m1, u1m2, u1m3];
