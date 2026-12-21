/** Algebra 1 Unit 6 Micro-Lab: U6.M1 (Quadratic 3-Form Inspector). */
import { Btn, Dot, Stepper, TONE, Try, Txt, defineLab, plane, type DefinedLab } from "./kit.tsx";

type Focus = "vertex" | "yint" | "zeros";

const U6_M1 = defineLab<{ a: number; h: number; k: number; focus: Focus }>({
  id: "U6.M1",
  skillId: "U6.S2",
  title: "Quadratic 3-Form Inspector",
  missions: [
    { prompt: "Set $a = 1, h = 2, k = -4$ and click **Vertex** to see Vertex Form expose $(2, -4)$ directly.", init: { a: 1, h: 0, k: -4, focus: "yint" }, done: (s) => s.a === 1 && s.h === 2 && s.k === -4 && s.focus === "vertex", solve: { a: 1, h: 2, k: -4, focus: "vertex" } },
    { prompt: "Click **Zeros** on $f(x) = (x - 2)^2 - 4$ to highlight the factored $x$-intercepts $r = 0$ and $s = 4$.", init: { a: 1, h: 2, k: -4, focus: "vertex" }, done: (s) => s.a === 1 && s.h === 2 && s.k === -4 && s.focus === "zeros", solve: { a: 1, h: 2, k: -4, focus: "zeros" } },
    { prompt: "Set $a = 1, h = 3, k = -4$ and click **y-Intercept** to watch Standard Form expose $c = 5$ (while $k = -4$ is NOT the $y$-intercept!).", init: { a: 1, h: 2, k: -4, focus: "zeros" }, done: (s) => s.a === 1 && s.h === 3 && s.k === -4 && s.focus === "yint", solve: { a: 1, h: 3, k: -4, focus: "yint" } }
  ],
  custom: (
    <Try
      inputs={[["Lead a", 1], ["Vertex h", 3], ["Vertex k", -4]]}
      fn={(a, h, k) => `Standard: ${a}x^2 ${-2 * a * h >= 0 ? "+" : "-"} ${Math.abs(2 * a * h)}x ${a * h * h + k >= 0 ? "+" : "-"} ${Math.abs(a * h * h + k)} (y-int = ${a * h * h + k})`}
    />
  ),
  view: ({ s, set }) => {
    const p = plane(-4, 7, -6, 8, { x: 20, w: 330, h: 300, gx: 2, gy: 2, labels: true });
    const f = (x: number) => s.a * (x - s.h) * (x - s.h) + s.k;
    const b = -2 * s.a * s.h;
    const c = s.a * s.h * s.h + s.k;
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const x = -4 + (11 * i) / 50;
      const y = f(x);
      if (y >= -6.2 && y <= 8.2) pts.push(`${p.X(x)},${p.Y(y)}`);
    }
    const rad = -s.k / s.a;
    const hasZeros = rad >= 0;
    const d = hasZeros ? Math.sqrt(rad) : 0;
    const r1 = s.h - d;
    const r2 = s.h + d;
    const cleanInt = hasZeros && Number.isInteger(d);
    const factoredStr = cleanInt
      ? `${s.a === 1 ? "" : s.a === -1 ? "-" : s.a}(x ${r1 >= 0 ? "−" : "+"} ${Math.abs(r1)})(x ${r2 >= 0 ? "−" : "+"} ${Math.abs(r2)})`
      : hasZeros
        ? `Zeros at x ≈ ${r1.toFixed(1)}, ${r2.toFixed(1)}`
        : "No real x-intercepts";

    return {
      stage: (
        <g>
          {p.el}
          <polyline points={pts.join(" ")} fill="none" stroke={TONE.primary} stroke-width={3} />
          <Dot x={p.X(s.h)} y={p.Y(s.k)} tone={s.focus === "vertex" ? TONE.error : TONE.secondary} label={s.focus === "vertex" ? `V(${s.h}, ${s.k})` : undefined} />
          {c >= -6 && c <= 8 ? (
            <Dot x={p.X(0)} y={p.Y(c)} tone={s.focus === "yint" ? TONE.error : TONE.axis} r={s.focus === "yint" ? 6.5 : 4} label={s.focus === "yint" ? `(0, ${c})` : undefined} />
          ) : null}
          {hasZeros && s.focus === "zeros" ? (
            <g>
              {r1 >= -4 && r1 <= 7 ? <Dot x={p.X(r1)} y={p.Y(0)} tone={TONE.error} label={`(${r1.toFixed(0)},0)`} dy={-12} dx={-14} /> : null}
              {r2 >= -4 && r2 <= 7 ? <Dot x={p.X(r2)} y={p.Y(0)} tone={TONE.error} label={`(${r2.toFixed(0)},0)`} dy={-12} dx={6} /> : null}
            </g>
          ) : null}

          <Txt x={515} y={70} size={13} weight={700} tone={s.focus === "vertex" ? TONE.error : TONE.axis}>Vertex Form → Vertex (h, k):</Txt>
          <Txt x={515} y={96} size={15} weight={700} tone={s.focus === "vertex" ? TONE.error : TONE.primary}>
            {`${s.a === 1 ? "" : s.a === -1 ? "-" : s.a}(x ${s.h >= 0 ? "−" : "+"} ${Math.abs(s.h)})² ${s.k >= 0 ? "+" : "−"} ${Math.abs(s.k)}`}
          </Txt>

          <Txt x={515} y={146} size={13} weight={700} tone={s.focus === "yint" ? TONE.error : TONE.axis}>Standard Form → y-Intercept c:</Txt>
          <Txt x={515} y={172} size={15} weight={700} tone={s.focus === "yint" ? TONE.error : TONE.primary}>
            {`${s.a === 1 ? "" : s.a === -1 ? "-" : s.a}x² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)}`}
          </Txt>

          <Txt x={515} y={222} size={13} weight={700} tone={s.focus === "zeros" ? TONE.error : TONE.axis}>Factored Form → Zeros r, s:</Txt>
          <Txt x={515} y={248} size={15} weight={700} tone={s.focus === "zeros" ? TONE.error : TONE.primary}>{factoredStr}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Stepper label="a" value={s.a} min={-1} max={2} on={(a) => set({ a: a === 0 ? 1 : a })} />
          <Stepper label="h" value={s.h} min={-2} max={4} on={(h) => set({ h })} />
          <Stepper label="k" value={s.k} min={-4} max={4} on={(k) => set({ k })} />
          <Btn active={s.focus === "vertex"} on={() => set({ focus: "vertex" })}>Highlight Vertex</Btn>
          <Btn active={s.focus === "yint"} on={() => set({ focus: "yint" })}>Highlight y-Intercept</Btn>
          <Btn active={s.focus === "zeros"} on={() => set({ focus: "zeros" })}>Highlight Zeros</Btn>
        </div>
      ),
      takeaway:
        s.focus === "vertex"
          ? `Vertex form directly displays vertex (${s.h}, ${s.k}).`
          : s.focus === "yint"
            ? `Standard form directly displays y-intercept (0, ${c}) — notice k = ${s.k} is NOT the y-intercept!`
            : `Factored form directly displays the x-intercepts where y = 0.`
    };
  }
});

export const U6_LABS: DefinedLab[] = [U6_M1];
