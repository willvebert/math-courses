/** Unit 9 Micro-Labs: Desmos circle inspector (offline sim), 2D/3D scaling & pyramid slant-height lab, pacing stopwatch. */
import { Try, Btn, Sim, Slider, Txt, TONE, defineLab, fmt, type DefinedLab } from "./kit.tsx";
import { renderSvgNodes } from "../../../packages/core/visuals/Visual.tsx";
import { visuals } from "../visuals.ts";

/* ------------------------------ U9.M1 Desmos Circle Inspector (offline sim) ------------------------------ */
interface Circ {
  typed: boolean;
  dots: boolean;
  pick: string | null;
}
const ciInit: Circ = { typed: false, dots: false, pick: null };
const CIRC_OPTS = ["center (3, −2), r = 5", "center (−3, 2), r = 5", "center (3, −2), r = 25"] as const;

export const u9m1 = defineLab<Circ>({
  id: "U9.M1",
  title: "Desmos Circle Inspector",
  skillId: "U9.S1",
  custom: <Try inputs={[["h", 3], ["k", -2], ["r", 5]]} fn={(h, k, r) => `x² + y² + (${-2*h})x + (${-2*k})y = ${r*r - h*h - k*k}`} />,
  missions: [
    { prompt: "Click **Graph the equation** below to enter $x^2 + y^2 - 6x + 4y = 12$ and see Desmos draw the circle.", init: ciInit, done: (s) => s.typed, solve: { typed: true } },
    { prompt: "Click **Find top & bottom dots** to mark the extrema, then read their midpoint and half the distance.", init: { ...ciInit, typed: true }, done: (s) => s.dots, solve: { dots: true } },
    { prompt: "Check by completing the square. Which center and radius match?", init: { ...ciInit, typed: true, dots: true }, done: (s) => s.pick === CIRC_OPTS[0], solve: { pick: CIRC_OPTS[0] } }
  ],
  view: ({ s, set, m }) => ({
    stage: Sim({
      window: { x: [-6, 10], y: [-10, 6] },
      lines: [{ text: s.typed ? "x^2+y^2-6x+4y=12" : "" }, { text: s.dots ? "midpoint(A,B)=(3,-2)" : "", tone: "secondary" }, { text: s.dots ? "distance(A,B)/2=5" : "", tone: "secondary" }],
      curves: s.typed ? [{ kind: "circle", h: 3, k: -2, r: 5 }] : [],
      points: s.dots ? [{ x: 3, y: 3, gray: true, label: "A (3, 3)" }, { x: 3, y: -7, gray: true, label: "B (3, −7)" }] : [],
      readout: s.dots ? ["center (3, −2)", "radius 5"] : []
    }),
    controls:
      m === 0 ? (
        <Btn active={s.typed} on={() => set({ typed: true })}>Graph the equation</Btn>
      ) : m === 1 ? (
        <Btn active={s.dots} on={() => set({ dots: true })}>Find top & bottom dots</Btn>
      ) : (
        CIRC_OPTS.map((o) => (
          <Btn key={o} active={s.pick === o} on={() => set({ pick: o })}>{o}</Btn>
        ))
      ),
    takeaway:
      m === 0
        ? "Desmos graphs implicit circles: no need to rearrange first."
        : m === 1
          ? "The vertical extrema are $(3,3)$ and $(3,-7)$: the midpoint is the center, and half their distance is the radius."
          : s.pick === CIRC_OPTS[0]
            ? "$(x-3)^2+(y+2)^2=25$: the signs flip inside the parentheses, and $r^2=25$ means $r=5$."
            : s.pick
              ? "Complete the square on both variables and watch the signs, then take the square root of the right side."
              : "Rewrite as $(x-h)^2+(y-k)^2=r^2$."
  })
});

/* ------------------------------ U9.M2 2D/3D Scaling & Pyramid Slant-Height Lab ------------------------------ */
interface Scale {
  k: number;
  all: boolean;
  pyr: boolean;
  pick: "h" | "l" | null;
}
const scInit: Scale = { k: 1, all: true, pyr: false, pick: null };

export const u9m2 = defineLab<Scale>({
  id: "U9.M2",
  title: "2D/3D Scaling & Pyramid Slant-Height Lab",
  skillId: "U9.S3",
  custom: <Try inputs={[["k", 2], ["dimensions", 3]]} fn={(k, d) => `Ratio = k^${d} = ${fmt(k ** d)}`} />,
  missions: [
    { prompt: "Scale every dimension of the cone by $k=2$. Read the area and volume ratios.", init: scInit, done: (s) => s.all && s.k === 2, solve: { k: 2 } },
    { prompt: "Now scale only the radius by $k=3$. Which ratio does the volume follow?", init: { ...scInit, k: 1, all: false }, done: (s) => !s.all && s.k === 3, solve: { k: 3 } },
    { prompt: "A square pyramid has base side 6 and height 4. Its volume formula needs $h$, not the slant height $\\ell$. Choose the right one.", init: { ...scInit, pyr: true }, done: (s) => s.pick === "h", solve: { pick: "h" } }
  ],
  view: ({ s, set, m }) => {
    if (m === 2) {
      const v = visuals["sat-solid-3d"]!({ solid: "pyramid", labels: { h: "h = 4", l: "ℓ = 5", s: "6" } });
      return {
        stage: (
          <g>
            <svg x={20} y={10} width={400} height={300} viewBox={v.viewBox} role="img" aria-label={v.ariaLabel}>{renderSvgNodes(v.nodes)}</svg>
            <Txt x={550} y={90} size={13} weight={700}>Cross-section triangle</Txt>
            <Txt x={550} y={116} size={13}>{"half base 3, height 4"}</Txt>
            <Txt x={550} y={142} size={13}>{"ℓ² = 3² + 4² → ℓ = 5"}</Txt>
            <Txt x={550} y={190} size={13} weight={700} tone={s.pick === "h" ? TONE.primary : s.pick === "l" ? TONE.error : "var(--text-primary)"}>{s.pick === "h" ? "V = ⅓(36)(4) = 48" : s.pick === "l" ? "V = ⅓(36)(5) = 60 ✗" : "V = ⅓ · base · ?"}</Txt>
          </g>
        ),
        controls: (
          <>
            <Btn active={s.pick === "h"} on={() => set({ pick: "h" })}>Use h = 4</Btn>
            <Btn active={s.pick === "l"} on={() => set({ pick: "l" })}>Use ℓ = 5</Btn>
          </>
        ),
        takeaway: "Volume uses the perpendicular height $h$. The slant height $\\ell$ is for lateral surface area."
      };
    }
    const lin = s.k;
    const area = s.k ** 2;
    const vol = s.all ? s.k ** 3 : s.k ** 2;
    const rows = [
      { name: "length", ratio: lin, note: s.all ? "all dimensions scale" : "only r scales" },
      { name: "base area", ratio: area, note: "r²" },
      { name: "volume", ratio: vol, note: s.all ? "r²h → k³" : "r²h with h fixed → k²" }
    ];
    return {
      stage: (
        <g>
          {rows.map((r, i) => {
            const w = Math.min(330, 12 + 5 * r.ratio);
            return (
              <g key={r.name}>
                <rect x={50} y={40 + i * 80} width={w} height={50} rx={8} fill="var(--svg-curve-primary)" fill-opacity={0.25} stroke={TONE.primary} stroke-width={2.5} />
                <Txt x={50 + w + 12} y={72 + i * 80} anchor="start" weight={700}>{`${r.name} × ${fmt(r.ratio)}   (${r.note})`}</Txt>
              </g>
            );
          })}
        </g>
      ),
      controls: (
        <>
          <Slider label="k" min={1} max={4} value={s.k} on={(k) => set({ k })} />
          <Btn active={s.all} on={() => set({ all: true })}>All dimensions</Btn>
          <Btn active={!s.all} on={() => set({ all: false })}>Radius only</Btn>
        </>
      ),
      takeaway: s.all ? `Scale every length by $k=${s.k}$: areas grow by $k^2=${area}$ and volumes by $k^3=${s.k ** 3}$.` : `Only the radius scales, so volume $\\pi r^2h$ grows by $k^2=${s.k ** 2}$, not $k^3$.`
    };
  }
});

/* ------------------------------ U9.M3 Desmos vs. By-Hand Pacing Stopwatch Lab ------------------------------ */
const ARCH = [
  { id: "Vieta", desmos: 45, hand: 3, note: "Sum of roots is −b/a: nothing to type." },
  { id: "Parallel Ratio", desmos: 50, hand: 4, note: "Compare coefficient ratios in your head." },
  { id: "Rational Hole", desmos: 30, hand: 6, note: "Cancel the factor; the hole is the zero you cancelled." },
  { id: "Integer Factor Count", desmos: 70, hand: 8, note: "Count factor pairs of the constant." },
  { id: "Bracket Regression", desmos: 35, hand: 90, note: "Desmos wins: two unknowns from a table." },
  { id: "List Identity", desmos: 25, hand: 120, note: "Desmos wins: test ten values at once." }
] as const;
const PAIRS = [["Vieta", "Parallel Ratio"], ["Rational Hole", "Integer Factor Count"], ["Bracket Regression", "List Identity"]] as const;
interface Pace {
  run: string[];
}

export const u9m3 = defineLab<Pace>({
  id: "U9.M3",
  title: "Desmos vs. By-Hand Pacing Stopwatch",
  skillId: "U9.S4",
  custom: <Try inputs={[["Desmos s", 45], ["By hand s", 3]]} fn={(d, h) => (h < d ? `By hand is ${fmt(d/h)}× faster` : `Desmos is ${fmt(h/d)}× faster`)} />,
  viewBox: "0 0 680 340",
  missions: [
    { prompt: "Race Vieta and Parallel Ratio: which finishes first, typing or thinking?", init: { run: [] }, done: (s) => PAIRS[0].every((a) => s.run.includes(a)), solve: { run: [...PAIRS[0]] } },
    { prompt: "Race Rational Hole and Integer Factor Count the same way.", init: { run: [] }, done: (s) => PAIRS[1].every((a) => s.run.includes(a)), solve: { run: [...PAIRS[1]] } },
    { prompt: "Now Bracket Regression and List Identity: where does Desmos win?", init: { run: [] }, done: (s) => PAIRS[2].every((a) => s.run.includes(a)), solve: { run: [...PAIRS[2]] } }
  ],
  view: ({ s, set, m }) => {
    const rows = ARCH.filter((a) => PAIRS[m]!.some((p) => p === a.id));
    return {
      stage: (
        <g>
          {rows.map((a, i) => {
            const ran = s.run.includes(a.id);
            const y = 40 + i * 120;
            return (
              <g key={a.id}>
                <Txt x={30} y={y} anchor="start" size={14} weight={700}>{a.id}</Txt>
                <rect x={30} y={y + 14} width={ran ? (a.desmos / 130) * 600 : 4} height={26} rx={5} fill="var(--svg-curve-secondary)" fill-opacity={0.3} stroke={TONE.secondary} stroke-width={2} />
                <Txt x={36} y={y + 32} anchor="start" size={12}>{ran ? `Desmos ${a.desmos}s` : "Desmos: not run"}</Txt>
                <rect x={30} y={y + 48} width={ran ? Math.max(4, (a.hand / 130) * 600) : 4} height={26} rx={5} fill="var(--svg-curve-primary)" fill-opacity={0.3} stroke={TONE.primary} stroke-width={2} />
                <Txt x={36} y={y + 66} anchor="start" size={12}>{ran ? `By hand ${a.hand}s` : "By hand: not run"}</Txt>
              </g>
            );
          })}
        </g>
      ),
      controls: rows.map((a) => (
        <Btn key={a.id} active={s.run.includes(a.id)} on={() => set({ run: s.run.includes(a.id) ? s.run : [...s.run, a.id] })}>{`Race ${a.id}`}</Btn>
      )),
      takeaway: rows.every((a) => s.run.includes(a.id)) ? rows.map((a) => `${a.id}: ${a.note}`).join(" ") : "Run both races. Before typing anything, give yourself 2 seconds to look for the structure."
    };
  }
});

export const U9_LABS: DefinedLab[] = [u9m1, u9m2, u9m3];
