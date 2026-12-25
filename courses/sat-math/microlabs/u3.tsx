/** Unit 3 Micro-Labs: list-identity regression (offline sim), extraneous-root detector, rational hole & remainder visualizer. */
import { fmt, Try, Btn, Curve, Dot, Sim, Txt, TONE, defineLab, plane, type DefinedLab } from "./kit.tsx";

/* ------------------------------ U3.M1 Desmos Identity List-Regression Lab ------------------------------ */
interface Ident {
  listed: boolean;
  fit: boolean;
  fake: boolean;
}
const idInit: Ident = { listed: false, fit: false, fake: false };
const LIST = "x1=[1...10]";

export const u3m1 = defineLab<Ident>({
  id: "U3.M1",
  title: "Desmos Identity List-Regression Lab",
  skillId: "U3.S2",
  custom: <Try inputs={[["a", 3], ["b", 5]]} fn={(a, b) => `(ax+3)(2x−b) = ${2*a}x² + ${6-a*b}x + ${-3*b}`} />,
  missions: [
    { prompt: "Create 10 test points at once: click **Add x1 = [1...10]** below so Desmos checks every later line at ten values.", init: idInit, done: (s) => s.listed, solve: { listed: true } },
    { prompt: "Click **Run the tilde** to fit `(ax1+3)(2x1-b) ~ 6x1^2+cx1-15` and read $a$, $b$, $c$ along with the residuals.", init: { ...idInit, listed: true }, done: (s) => s.listed && s.fit, solve: { listed: true, fit: true } },
    { prompt: "Catch a fake fit: click **Run on the cubic version** to add an extra $x^3$ term and inspect the residuals.", init: { ...idInit, listed: true, fit: true }, done: (s) => s.fake, solve: { fake: true } }
  ],
  view: ({ s, set, m }) => {
    const fakeRun = m === 2 && s.fake;
    const residual = fakeRun ? "[−1, −8, −27, −64, −125, …]" : "[0, 0, 0, 0, 0, 0, 0, 0, 0, 0]";
    return {
      stage: Sim({
        window: { x: [-1, 11], y: [-4, 8] },
        lines: [
          { text: s.listed ? LIST : "" },
          { text: s.fit || fakeRun ? (fakeRun ? "(ax1+3)(2x1-b) ~ 6x1^2+cx1-15+x1^3" : "(ax1+3)(2x1-b) ~ 6x1^2+cx1-15") : "" },
          { text: s.fit || fakeRun ? "r1 = LHS - RHS" : "" }
        ],
        readout: fakeRun ? ["a=3 b=5 c=-9", "R² < 1", "residuals ≠ 0"] : s.fit ? ["a = 3", "b = 5", "c = −9", "R² = 1"] : []
      }),
      controls:
        m === 0 ? (
          <Btn active={s.listed} on={() => set({ listed: true })}>Add x1 = [1...10]</Btn>
        ) : m === 1 ? (
          <Btn active={s.fit} on={() => set({ fit: true })}>Run the tilde</Btn>
        ) : (
          <Btn active={s.fake} on={() => set({ fake: true })}>Run on the cubic version</Btn>
        ),
      takeaway:
        m === 0
          ? s.listed
            ? "One list, ten test values. Now any identity must hold at all ten."
            : "An identity must be true for every $x$, so test many $x$ values at once."
          : m === 1
            ? s.fit
              ? `Expanding gives $2ax^2+(6-ab)x-3b$: $a=3$, $b=5$, $c=-9$. Residuals ${residual}: every one is zero.`
              : "Run the tilde to solve for the three constants."
            : s.fake
              ? `Desmos still returns numbers, but the residuals ${residual} are not zero: no constants make this an identity. Always check them.`
              : "Run it: Desmos will give you constants either way."
    };
  }
});

/* ------------------------------ U3.M2 Extraneous Root Detector ------------------------------ */
interface Extra {
  squared: boolean;
  checked: number[];
  graph: boolean;
}
const exInit: Extra = { squared: false, checked: [], graph: false };
const sqrtPts = Array.from({ length: 61 }, (_, i): [number, number] => {
  const x = -6 + i * 0.2;
  return [x, Math.sqrt(x + 6)];
});

export const u3m2 = defineLab<Extra>({
  id: "U3.M2",
  title: "Extraneous Root Detector",
  skillId: "U3.S4",
  custom: <Try inputs={[["c", 6]]} fn={(c) => { const d = 1 + 4*c; if (d < 0) return "No real candidates"; const r = [(1+Math.sqrt(d))/2, (1-Math.sqrt(d))/2].map((x) => Math.round(x*1000)/1000); return `Candidates ${r.join(" and ")}; valid only if ≥ 0: ${r.filter((x) => x >= 0).join(", ") || "none"}`; }} />,
  missions: [
    { prompt: "Solve $\\sqrt{x+6}=x$ by squaring both sides and see how many candidates appear.", init: exInit, done: (s) => s.squared, solve: { squared: true } },
    { prompt: "Plug each candidate back into the original equation. Which one fails?", init: { ...exInit, squared: true }, done: (s) => s.checked.includes(3) && s.checked.includes(-2), solve: { checked: [3, -2] } },
    { prompt: "Graph $y=\\sqrt{x+6}$ and $y=x$: count the intersections.", init: { ...exInit, squared: true, checked: [3, -2] }, done: (s) => s.graph, solve: { graph: true } }
  ],
  view: ({ s, set, m }) => {
    if (m === 2) {
      return {
        stage: Sim({
          window: { x: [-7, 7], y: [-4, 6] },
          lines: [{ text: "y=sqrt(x+6)" }, { text: "y=x", tone: "secondary" }],
          curves: s.graph ? [{ kind: "poly", pts: sqrtPts }, { kind: "line", m: 1, b: 0, tone: "secondary" }] : [],
          points: s.graph ? [{ x: 3, y: 3, gray: true, label: "(3, 3)" }] : [],
          readout: s.graph ? ["1 intersection", "x = 3 only"] : []
        }),
        controls: <Btn active={s.graph} on={() => set({ graph: true })}>Graph both sides</Btn>,
        takeaway: s.graph ? "Only $x=3$ is a crossing. $x=-2$ was created by squaring: the radical is never negative." : "Graph both sides and count the crossings."
      };
    }
    return {
      stage: (
        <g>
          <Txt x={340} y={50} size={18} weight={700}>{"√(x + 6) = x"}</Txt>
          {s.squared ? (
            <g>
              <Txt x={340} y={92} size={16}>{"x + 6 = x²   →   x² − x − 6 = 0   →   (x − 3)(x + 2) = 0"}</Txt>
              <Txt x={340} y={124} size={15} weight={700}>Candidates: x = 3 and x = −2</Txt>
            </g>
          ) : (
            <Txt x={340} y={96} size={13} tone="var(--text-muted)">Square both sides to find the candidates.</Txt>
          )}
          {[3, -2].map((c, i) => (
            <g key={c}>
              <rect x={90 + i * 270} y={160} width={230} height={90} rx={8} fill="var(--bg-card)" stroke={s.checked.includes(c) ? (c === 3 ? TONE.primary : TONE.error) : "var(--svg-grid)"} stroke-width={2.5} />
              <Txt x={205 + i * 270} y={190} size={14} weight={700}>{`x = ${c}`}</Txt>
              <Txt x={205 + i * 270} y={220} size={14}>{s.checked.includes(c) ? (c === 3 ? "√9 = 3 ✓" : "√4 = 2, not −2 ✗") : "not checked yet"}</Txt>
            </g>
          ))}
        </g>
      ),
      controls:
        m === 0 ? (
          <Btn active={s.squared} on={() => set({ squared: true })}>Square both sides</Btn>
        ) : (
          [3, -2].map((c) => (
            <Btn key={c} active={s.checked.includes(c)} on={() => set({ checked: s.checked.includes(c) ? s.checked : [...s.checked, c] })}>{`Check x = ${c}`}</Btn>
          ))
        ),
      takeaway: m === 0 ? (s.squared ? "Squaring produced two candidates. Squaring can add solutions that the original equation rejects." : "Squaring is allowed, but it is not reversible.") : "A candidate is only a solution if it works in the original equation."
    };
  }
});

/* ------------------------------ U3.M3 Rational Hole & Polynomial Remainder Visualizer ------------------------------ */
interface Rat {
  truth: boolean;
  divisors: number[];
  methods: string[];
}
const raInit: Rat = { truth: false, divisors: [], methods: [] };
const DIV = [
  { c: -2, label: "x + 2", q: "x + 3", r: 1 },
  { c: -1, label: "x + 1", q: "x + 4", r: 3 },
  { c: 1, label: "x − 1", q: "x + 6", r: 13 }
] as const;

export const u3m3 = defineLab<Rat>({
  id: "U3.M3",
  title: "Rational Hole & Polynomial Remainder Visualizer",
  skillId: "U3.S7",
  custom: <Try inputs={[["n", 3]]} fn={(n) => `(x² − ${n*n}) / (x − ${n}) = x + ${n}, with a hole at (${n}, ${2*n})`} />,
  missions: [
    { prompt: "Compare Desmos's solid line for $\\frac{x^2-9}{x-3}$ with the true graph, which has an open hole at $(3, 6)$.", init: raInit, done: (s) => s.truth, solve: { truth: true } },
    { prompt: "Divide $x^2+5x+7$ by each divisor and read the quotient and remainder: $\\frac{p(x)}{d}=q+\\frac{r}{d}$.", init: raInit, done: (s) => DIV.every((d) => s.divisors.includes(d.c)), solve: { divisors: [-2, -1, 1] } },
    { prompt: "Solve $x(x-4)=5(x-4)$ twice: by dividing both sides by $(x-4)$, and by factoring.", init: raInit, done: (s) => s.methods.includes("divide") && s.methods.includes("factor"), solve: { methods: ["divide", "factor"] } }
  ],
  view: ({ s, set, m }) => {
    if (m === 0) {
      const P = plane(-4, 8, -2, 10, { labels: true });
      return {
        stage: (
          <g>
            {P.el}
            <Curve f={(x) => x + 3} x0={-4} x1={8} y0={-2} y1={10} P={P} tone={TONE.primary} />
            {s.truth ? <Dot x={P.X(3)} y={P.Y(6)} tone={TONE.error} open r={7} label="hole (3, 6)" /> : null}
            <Txt x={560} y={34} size={13} weight={700}>{s.truth ? "True graph: open hole at x = 3" : "Desmos: unbroken line"}</Txt>
          </g>
        ),
        controls: (
          <>
            <Btn active={!s.truth} on={() => set({ truth: false })}>Desmos view</Btn>
            <Btn active={s.truth} on={() => set({ truth: true })}>True graph</Btn>
          </>
        ),
        takeaway: s.truth ? "Cancel $(x-3)$ and you get $x+3$, but $x=3$ is still not allowed in the original: that is the hole." : "Desmos draws $y=x+3$ with no gap, so a point at $x=3$ would look defined. It is not."
      };
    }
    if (m === 1) {
      const cur = DIV.filter((d) => s.divisors.includes(d.c));
      return {
        stage: (
          <g>
            <Txt x={340} y={44} size={17} weight={700}>{"p(x) = x² + 5x + 7"}</Txt>
            {DIV.map((d, i) => (
              <g key={d.label}>
                <rect x={40 + i * 205} y={90} width={190} height={130} rx={8} fill="var(--bg-card)" stroke={s.divisors.includes(d.c) ? TONE.primary : "var(--svg-grid)"} stroke-width={2.5} />
                <Txt x={135 + i * 205} y={118} weight={700}>{`÷ (${d.label})`}</Txt>
                <Txt x={135 + i * 205} y={150}>{s.divisors.includes(d.c) ? `quotient ${d.q}` : "…"}</Txt>
                <Txt x={135 + i * 205} y={178}>{s.divisors.includes(d.c) ? `remainder ${d.r}` : ""}</Txt>
                <Txt x={135 + i * 205} y={204} size={11} tone="var(--text-muted)">{s.divisors.includes(d.c) ? `p(${d.c}) = ${d.r}` : ""}</Txt>
              </g>
            ))}
            <Txt x={340} y={270} size={13} tone="var(--text-muted)">{cur.length ? `${cur.length} of 3 divisors tried` : "Pick a divisor"}</Txt>
          </g>
        ),
        controls: DIV.map((d) => (
          <Btn key={d.label} active={s.divisors.includes(d.c)} on={() => set({ divisors: s.divisors.includes(d.c) ? s.divisors : [...s.divisors, d.c] })}>{`÷ (${d.label})`}</Btn>
        )),
        takeaway: "The remainder is just $p$ evaluated at the divisor's root: $p(-2)=4-10+7=1$."
      };
    }
    return {
      stage: (
        <g>
          <Txt x={340} y={44} size={17} weight={700}>{"x(x − 4) = 5(x − 4)"}</Txt>
          <rect x={40} y={80} width={290} height={150} rx={8} fill="var(--bg-card)" stroke={s.methods.includes("divide") ? TONE.error : "var(--svg-grid)"} stroke-width={2.5} />
          <Txt x={185} y={108} weight={700}>Divide both sides by (x − 4)</Txt>
          <Txt x={185} y={150}>{s.methods.includes("divide") ? "x = 5" : "…"}</Txt>
          <Txt x={185} y={190} tone={TONE.error} weight={700}>{s.methods.includes("divide") ? "x = 4 is lost!" : ""}</Txt>
          <rect x={350} y={80} width={290} height={150} rx={8} fill="var(--bg-card)" stroke={s.methods.includes("factor") ? TONE.primary : "var(--svg-grid)"} stroke-width={2.5} />
          <Txt x={495} y={108} weight={700}>Move terms and factor</Txt>
          <Txt x={495} y={150}>{s.methods.includes("factor") ? "(x − 4)(x − 5) = 0" : "…"}</Txt>
          <Txt x={495} y={190} tone={TONE.primary} weight={700}>{s.methods.includes("factor") ? "x = 4 or x = 5" : ""}</Txt>
        </g>
      ),
      controls: (
        <>
          <Btn active={s.methods.includes("divide")} on={() => set({ methods: s.methods.includes("divide") ? s.methods : [...s.methods, "divide"] })}>Divide by (x − 4)</Btn>
          <Btn active={s.methods.includes("factor")} on={() => set({ methods: s.methods.includes("factor") ? s.methods : [...s.methods, "factor"] })}>Factor</Btn>
        </>
      ),
      takeaway: "Dividing by a variable factor silently drops the root where that factor is zero. Factor instead."
    };
  }
});

export const U3_LABS: DefinedLab[] = [u3m1, u3m2, u3m3];
