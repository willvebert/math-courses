/** Unit 2 Micro-Labs: slider sweep for 0 / 1 / infinitely many solutions (offline sim) and the feasible-region explorer. */
import { Try, Btn, Dot, Sim, Slider, Txt, TONE, defineLab, fmt, plane, type DefinedLab } from "./kit.tsx";

/* ------------------------------ U2.M1 Desmos Slider Sweep (offline sim) ------------------------------ */
interface Sweep {
  k: number;
  c: number;
}
const swInit: Sweep = { k: 1, c: 12 };
/** Number of solutions of kx+4y=12, 6x+8y=c. */
const sols = (s: Sweep): "one" | "none" | "inf" => (8 * s.k - 24 !== 0 ? "one" : s.c === 24 ? "inf" : "none");

export const u2m1 = defineLab<Sweep>({
  id: "U2.M1",
  title: "Slider Sweep: 1 vs. 0 vs. Infinite Solutions",
  skillId: "U2.S3",
  custom: <Try inputs={[["k", 3], ["c", 24]]} fn={(k, c) => (8*k-24 !== 0 ? "One solution" : c === 24 ? "Infinitely many solutions" : "No solution")} />,
  missions: [
    { prompt: "Slide $k$ until the two lines are parallel with no solution (keep $c\\ne 24$).", init: swInit, done: (s) => sols(s) === "none", solve: { k: 3, c: 12 } },
    { prompt: "Now slide $c$ until the lines coincide: infinitely many solutions.", init: { k: 3, c: 12 }, done: (s) => sols(s) === "inf", solve: { k: 3, c: 24 } },
    { prompt: "Set $k=5$ with $c=24$. Does $c$ still matter once the slopes differ?", init: { k: 3, c: 24 }, done: (s) => s.k !== 3 && s.c === 24, solve: { k: 5, c: 24 } }
  ],
  view: ({ s, set }) => {
    const det = 8 * s.k - 24;
    const ix = det !== 0 ? (96 - 4 * s.c) / det : 0;
    const iy = det !== 0 ? (s.k * s.c - 72) / det : 0;
    const kind = sols(s);
    return {
      stage: Sim({
        window: { x: [-4, 8], y: [-4, 8] },
        lines: [{ text: `${s.k}x+4y=12` }, { text: `6x+8y=${s.c}`, tone: "secondary" }],
        curves: [{ kind: "line", m: -s.k / 4, b: 3 }, { kind: "line", m: -0.75, b: s.c / 8, tone: "secondary", dashed: kind === "inf" }],
        points: kind === "one" ? [{ x: ix, y: iy, gray: true }] : [],
        readout: [`x: ${fmt(s.k / 6)}`, `y: ${fmt(4 / 8)}`, `const: ${fmt(12 / s.c)}`, kind === "one" ? "1 solution" : kind === "none" ? "0 solutions" : "∞ solutions"]
      }),
      controls: (
        <>
          <Slider label="k" min={1} max={6} value={s.k} on={(k) => set({ k })} />
          <Slider label="c" min={12} max={30} step={3} value={s.c} on={(c) => set({ c })} />
        </>
      ),
      takeaway:
        kind === "one"
          ? "Different slope ratios: the lines cross once, whatever $c$ is."
          : kind === "none"
            ? "Coefficient ratios match ($\\frac{k}{6}=\\frac{4}{8}$) but the constants do not: parallel, no solution."
            : "All three ratios match: the equations describe the same line, so every point is a solution."
    };
  }
});

/* ------------------------------ U2.M2 Feasible Region & Quadrant Explorer ------------------------------ */
type Pt = [number, number];
/** Sutherland–Hodgman clip of a polygon to the half-plane `ax + by <= c`. */
function clip(poly: Pt[], a: number, b: number, c: number): Pt[] {
  const out: Pt[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    const ip = a * p[0] + b * p[1] <= c + 1e-9;
    const iq = a * q[0] + b * q[1] <= c + 1e-9;
    if (ip) out.push(p);
    if (ip !== iq) {
      const t = (c - a * p[0] - b * p[1]) / (a * (q[0] - p[0]) + b * (q[1] - p[1]));
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  });
  return out;
}
interface Feas {
  a: number;
  nonneg: boolean;
}
const feInit: Feas = { a: 3, nonneg: false };
const inside = (x: number, y: number, s: Feas) => y >= x - s.a && y <= 6 - x && (!s.nonneg || (x >= 0 && y >= 0));
const intCount = (s: Feas) => {
  let n = 0;
  for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) if (inside(x, y, s)) n++;
  return n;
};
const hitsQ4 = (s: Feas) => {
  for (let x = 0.5; x <= 8; x += 0.5) for (let y = -0.5; y >= -8; y -= 0.5) if (inside(x, y, s)) return true;
  return false;
};

export const u2m2 = defineLab<Feas>({
  id: "U2.M2",
  title: "Feasible Region & Quadrant-Exclusion Explorer",
  skillId: "U2.S4",
  custom: <Try inputs={[["a", 3], ["x", 2], ["y", 1]]} fn={(a, x, y) => (y >= x-a && y <= 6-x ? `(${x}, ${y}) is in the overlap` : `(${x}, ${y}) is outside the overlap`)} />,
  missions: [
    { prompt: "The overlap of $y\\ge x-a$ and $y\\le 6-x$ reaches Quadrant IV. Slide $a$ so it no longer does.", init: feInit, done: (s) => !hitsQ4(s), solve: { a: 0 } },
    { prompt: "Real quantities cannot be negative. Turn on $x\\ge0$ and $y\\ge0$: Quadrant IV vanishes for every $a$.", init: feInit, done: (s) => s.nonneg && !hitsQ4(s), solve: { nonneg: true } },
    { prompt: "With the nonnegative constraints on, set $a$ so the region holds exactly 19 whole-number points.", init: { a: 3, nonneg: true }, done: (s) => s.nonneg && intCount(s) === 19, solve: { a: 1, nonneg: true } }
  ],
  view: ({ s, set }) => {
    const P = plane(-3, 8, -4, 8, { labels: true });
    let region: Pt[] = [[-3, -4], [8, -4], [8, 8], [-3, 8]];
    region = clip(region, 1, -1, s.a); // x - y <= a
    region = clip(region, 1, 1, 6); // x + y <= 6
    if (s.nonneg) {
      region = clip(region, -1, 0, 0);
      region = clip(region, 0, -1, 0);
    }
    const pts: Pt[] = [];
    for (let x = -3; x <= 8; x++) for (let y = -4; y <= 8; y++) if (inside(x, y, s)) pts.push([x, y]);
    return {
      stage: (
        <g>
          {P.el}
          {region.length >= 3 ? <polygon points={region.map(([x, y]) => `${P.X(x)},${P.Y(y)}`).join(" ")} fill="var(--svg-curve-secondary)" fill-opacity={0.25} stroke="none" /> : null}
          <line x1={P.X(-3)} y1={P.Y(-3 - s.a)} x2={P.X(8)} y2={P.Y(8 - s.a)} stroke={TONE.primary} stroke-width={3} />
          <line x1={P.X(-2)} y1={P.Y(8)} x2={P.X(8)} y2={P.Y(-2)} stroke={TONE.secondary} stroke-width={3} />
          {pts.map(([x, y]) => (
            <Dot key={`${x},${y}`} x={P.X(x)} y={P.Y(y)} r={3.2} tone={TONE.axis} />
          ))}
          <Txt x={P.X(5.2)} y={P.Y(-2.4)} size={12} weight={700} tone={hitsQ4(s) ? TONE.error : TONE.primary}>{hitsQ4(s) ? "Quadrant IV: reached" : "Quadrant IV: empty"}</Txt>
          {s.nonneg ? <Txt x={560} y={34} size={13} weight={700}>{`Whole-number points: ${pts.length}`}</Txt> : null}
        </g>
      ),
      controls: (
        <>
          <Slider label="a" min={0} max={6} value={s.a} on={(a) => set({ a })} />
          <Btn active={s.nonneg} on={() => set({ nonneg: !s.nonneg })}>x ≥ 0 and y ≥ 0</Btn>
        </>
      ),
      takeaway: `${hitsQ4(s) ? "The shaded overlap dips below the $x$-axis into Quadrant IV." : "No shaded point has $x>0$ and $y<0$."} ${s.nonneg ? `Whole-number points inside: ${intCount(s)}.` : "Without the nonnegative constraints the region keeps going left forever."}`
    };
  }
});

export const U2_LABS: DefinedLab[] = [u2m1, u2m2];
