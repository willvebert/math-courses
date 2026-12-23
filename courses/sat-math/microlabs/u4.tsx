/** Unit 4 Micro-Labs: discriminant & tangency slicer, quadratic auto-regression (both offline sims). */
import { Try, Btn, Sim, Slider, defineLab, fmt, type DefinedLab } from "./kit.tsx";

/* ------------------------------ U4.M1 Discriminant & Slider Tangency Slicer ------------------------------ */
interface Disc {
  k: number;
}
const disc = (k: number) => 144 - 8 * k;
const dInit: Disc = { k: 10 };

export const u4m1 = defineLab<Disc>({
  id: "U4.M1",
  title: "Discriminant & Slider Tangency Slicer",
  skillId: "U4.S4",
  custom: <Try inputs={[["a", 2], ["b", -12], ["c", 18]]} fn={(a, b, c) => { const d = b*b - 4*a*c; return `b² − 4ac = ${d}: ${d > 0 ? "2" : d === 0 ? "1" : "0"} real solutions`; }} />,
  missions: [
    { prompt: "Sweep $k$ in $y=2x^2-12x+k$ until the graph crosses the $x$-axis twice.", init: { k: 25 }, done: (s) => disc(s.k) > 0, solve: { k: 10 } },
    { prompt: "Find the single $k$ where the parabola just touches the axis: one tangent dot.", init: dInit, done: (s) => disc(s.k) === 0, solve: { k: 18 } },
    { prompt: "Slide $k$ until there are no real solutions, and read the sign of $b^2-4ac$.", init: dInit, done: (s) => disc(s.k) < 0, solve: { k: 24 } }
  ],
  view: ({ s, set }) => {
    const d = disc(s.k);
    const r = d >= 0 ? Math.sqrt(d / 4) / 2 : 0;
    const pts = d > 0 ? [{ x: 3 - r * 1, y: 0, gray: true }, { x: 3 + r, y: 0, gray: true }] : d === 0 ? [{ x: 3, y: 0, gray: true, label: "tangent" }] : [];
    return {
      stage: Sim({
        window: { x: [-2, 8], y: [-8, 30] },
        lines: [{ text: `y=2x^2-12x+${s.k}` }, { text: "y=0", tone: "secondary" }],
        curves: [{ kind: "parabola", a: 2, h: 3, k: s.k - 18 }, { kind: "hline", y: 0, tone: "secondary" }],
        points: pts,
        readout: [`b²-4ac = ${d}`, d > 0 ? "2 solutions" : d === 0 ? "1 solution" : "0 solutions"]
      }),
      controls: <Slider label="k" min={0} max={30} value={s.k} on={(k) => set({ k })} />,
      takeaway: `$b^2-4ac=144-8(${s.k})=${d}$: ${d > 0 ? "positive, so two crossings." : d === 0 ? "zero, so one tangent point." : "negative, so the parabola floats above the axis."}`
    };
  }
});

/* ------------------------------ U4.M2 Desmos Auto-Regression & Quadratic Table Builder ------------------------------ */
interface Reg {
  n: number;
  fit: boolean;
  vertex: boolean;
  pick: number | null;
}
const rgInit: Reg = { n: 0, fit: false, vertex: false, pick: null };
const DATA: Array<[number, number]> = [[1, 0], [2, 3], [3, 10]];
const f = (x: number) => 2 * x * x - 3 * x + 1;

export const u4m2 = defineLab<Reg>({
  id: "U4.M2",
  title: "Desmos Auto-Regression & Quadratic Table Builder",
  skillId: "U4.S6",
  custom: <Try inputs={[["x", 5]]} fn={(x) => `f(${x}) = 2x² − 3x + 1 = ${2*x*x-3*x+1}`} />,
  missions: [
    { prompt: "Enter the three table points $(1,0)$, $(2,3)$, $(3,10)$ into `(x1, y1)`.", init: rgInit, done: (s) => s.n >= 3, solve: { n: 3 } },
    { prompt: "Fit it two ways: the auto-regression `y1 ~ a x1^2 + b x1 + c`, and the vertex form `y1 ~ a(x1-h)^2 + k`.", init: { ...rgInit, n: 3 }, done: (s) => s.fit && s.vertex, solve: { fit: true, vertex: true } },
    { prompt: "Using the fitted function, find $f(5)$.", init: { ...rgInit, n: 3, fit: true, vertex: true }, done: (s) => s.pick === f(5), solve: { pick: f(5) } }
  ],
  view: ({ s, set, m }) => {
    const shown = DATA.slice(0, s.n);
    return {
      stage: Sim({
        window: { x: [-1, 7], y: [-5, 45] },
        lines: [
          { text: s.n ? `(x1,y1) table: ${s.n} of 3 rows` : "" },
          { text: s.fit ? "y1 ~ a x1^2 + b x1 + c" : "", tone: "secondary" },
          { text: s.vertex ? "y1 ~ a(x1-h)^2 + k" : "", tone: "secondary" }
        ],
        curves: s.fit ? [{ kind: "parabola", a: 2, h: 0.75, k: -0.125 }] : [],
        points: shown.map(([x, y]) => ({ x, y, label: `(${x}, ${y})` })),
        readout: s.fit ? ["a = 2", "b = −3", "c = 1", "a + b + c = 0", s.vertex ? "vertex (0.75, −0.125)" : ""].filter(Boolean) : []
      }),
      controls:
        m === 0 ? (
          <Btn active={s.n >= 3} on={() => set({ n: Math.min(3, s.n + 1) })}>{s.n >= 3 ? "All 3 rows added" : `Add row ${s.n + 1} of 3`}</Btn>
        ) : m === 1 ? (
          <>
            <Btn active={s.fit} on={() => set({ fit: true })}>1. Auto-regression</Btn>
            <Btn active={s.vertex} disabled={!s.fit} on={() => set({ vertex: s.fit })}>2. Vertex form</Btn>
          </>
        ) : (
          [30, f(5), 40].map((v) => (
            <Btn key={v} active={s.pick === v} on={() => set({ pick: v })}>{`f(5) = ${v}`}</Btn>
          ))
        ),
      takeaway: m === 2 && s.pick !== null && s.pick !== f(5) ? "Check by hand: $2(25)-3(5)+1$." : s.fit ? "Three points fix a parabola exactly: $a=2$, $b=-3$, $c=1$, so $a+b+c=f(1)=0$ and $f(5)=36$." : `Rows entered: ${s.n}. Exactly three points determine a quadratic (${fmt(s.n)} so far).`
    };
  }
});

export const U4_LABS: DefinedLab[] = [u4m1, u4m2];
