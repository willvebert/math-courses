/** Algebra 1 Unit 6 Micro-Lab: U6.M1 (Quadratic 3-Form Inspector). */
import { Btn, ControlRows, Dot, Panel, Stepper, TONE, Try, Txt, defineLab, fmt, plane, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;
type Focus = "vertex" | "yint" | "zeros";

const U6_M1 = defineLab<{ a: number; h: number; k: number; focus: Focus }>({
  id: "U6.M1",
  skillId: "U6.S2",
  title: "Quadratic 3-Form Inspector",
  missions: [
    {
      prompt: r`$f(x) = (x - 2)^2 - 4$ is in Vertex Form. Predict its vertex. Then set $a$, $h$ and $k$, and highlight the vertex to check.`,
      init: { a: 1, h: 0, k: -4, focus: "yint" },
      done: (s) => s.a === 1 && s.h === 2 && s.k === -4 && s.focus === "vertex",
      solve: { a: 1, h: 2, k: -4, focus: "vertex" },
      show: { h: 2 },
      predict: [
        pick(
          "The vertex is",
          ["$(-2, -4)$", r`The form is $x - h$, so $x - 2$ gives $h = 2$.`],
          ["$(2, 4)$", r`$k$ keeps its own sign, so $k = -4$.`],
          ["$(-4, 2)$", r`The coordinates are switched. $h$ is $x$, and $k$ is $y$.`],
          ["$(2, -4)$"]
        )
      ]
    },
    {
      prompt: r`Predict the zeros of $f(x) = (x - 2)^2 - 4$. Then highlight the zeros and read the Factored Form to check.`,
      init: { a: 1, h: 2, k: -4, focus: "vertex" },
      done: (s) => s.a === 1 && s.h === 2 && s.k === -4 && s.focus === "zeros",
      solve: { a: 1, h: 2, k: -4, focus: "zeros" },
      predict: [
        pick(
          "The zeros are",
          ["$x = 2$ only", r`$x = 2$ is the vertex, where $f(2) = -4$. A zero needs $f(x) = 0$.`],
          ["$x = 0$ and $x = 4$"],
          ["$x = -2$ and $x = 2$", r`$(x - 2)^2 = 4$ gives $x - 2 = \pm 2$. Add $2$ to finish.`],
          ["$x = -2$ and $x = 6$", r`Take the square root of $4$ first: $x - 2 = \pm 2$, not $\pm 4$.`]
        )
      ]
    },
    {
      prompt: r`Predict the $y$-intercept of $f(x) = (x - 3)^2 - 4$. Then set the parabola, highlight the $y$-intercept and read the Standard Form to check.`,
      init: { a: 1, h: 2, k: -4, focus: "zeros" },
      done: (s) => s.a === 1 && s.h === 3 && s.k === -4 && s.focus === "yint",
      solve: { a: 1, h: 3, k: -4, focus: "yint" },
      show: { h: 3 },
      predict: [
        pick(
          "It crosses the $y$-axis at",
          ["$-13$", r`$(0 - 3)^2$ is $+9$, so $f(0) = 9 - 4$.`],
          ["$-4$", r`$k = -4$ is the height of the vertex, at $x = 3$. The $y$-intercept is at $x = 0$.`],
          ["$5$"],
          ["$9$", r`$(0 - 3)^2 = 9$, and then subtract $4$.`]
        )
      ]
    }
  ],
  custom: (
    <Try
      inputs={[["Lead a", 1], ["Vertex h", 4], ["Vertex k", -1]]}
      fn={(a, h, k) => `Standard: ${a}x² ${-2 * a * h >= 0 ? "+" : "−"} ${Math.abs(2 * a * h)}x ${a * h * h + k >= 0 ? "+" : "−"} ${Math.abs(a * h * h + k)} (y-int = ${a * h * h + k})`}
    />
  ),
  view: ({ s, set, known }) => {
    const p = plane(-4, 7, -6, 8, { x: 10, w: 364, h: 304, gx: 2, gy: 2, labels: true });
    const f = (x: number) => s.a * (x - s.h) * (x - s.h) + s.k;
    const b = -2 * s.a * s.h;
    const c = s.a * s.h * s.h + s.k;
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = -4 + (11 * i) / 60;
      const y = f(x);
      pts.push(`${p.X(x)},${p.Y(Math.max(-10, Math.min(12, y)))}`);
    }
    const rad = -s.k / s.a;
    const hasZeros = rad >= 0;
    const d = hasZeros ? Math.sqrt(rad) : 0;
    const r1 = s.h - d;
    const r2 = s.h + d;
    const cleanInt = hasZeros && Math.abs(d - Math.round(d)) < 1e-9;
    const aSvg = s.a === 1 ? "" : s.a === -1 ? "−" : String(s.a);
    const vSvg = `${aSvg}(x ${s.h >= 0 ? "−" : "+"} ${Math.abs(s.h)})² ${s.k >= 0 ? "+" : "−"} ${Math.abs(s.k)}`;
    const stdSvg = `${aSvg}x² ${b === 0 ? "" : `${b > 0 ? "+" : "−"} ${Math.abs(b)}x `}${c === 0 ? "" : `${c > 0 ? "+" : "−"} ${Math.abs(c)}`}`.trim();
    const facSvg = cleanInt
      ? `${aSvg}(x ${r1 === 0 ? "" : r1 > 0 ? `− ${Math.round(r1)}` : `+ ${Math.round(-r1)}`})(x ${r2 === 0 ? "" : r2 > 0 ? `− ${Math.round(r2)}` : `+ ${Math.round(-r2)}`})`.replace("(x )", "x")
      : hasZeros
        ? `Zeros: x ≈ ${fmt(r1)}, ${fmt(r2)}`
        : "No real x-intercepts";

    return {
      stage: (
        <g>
          {p.el}
          {known ? <g clip-path={`url(#${p.clipId})`}>
            <polyline points={pts.join(" ")} fill="none" stroke={TONE.primary} stroke-width={3} />
          </g> : null}
          {known ? <Dot
            x={p.X(s.h)}
            y={p.Y(s.k)}
            tone={s.focus === "vertex" ? TONE.error : TONE.secondary}
            r={s.focus === "vertex" ? 7 : 5}
            label={s.focus === "vertex" ? `V(${s.h}, ${s.k < 0 ? `−${-s.k}` : s.k})` : undefined}
            dx={0}
            dy={s.a > 0 ? 20 : -12}
            anchor="middle"
          /> : null}
          {known && c >= -6 && c <= 8 ? (
            <Dot
              x={p.X(0)}
              y={p.Y(c)}
              tone={s.focus === "yint" ? TONE.error : TONE.axis}
              r={s.focus === "yint" ? 7 : 4.5}
              label={s.focus === "yint" ? `(0, ${c < 0 ? `−${-c}` : c})` : undefined}
              dx={-10}
              dy={4}
              anchor="end"
            />
          ) : null}
          {known && hasZeros && s.focus === "zeros" ? (
            <g>
              {r1 >= -4 && r1 <= 7 ? <Dot x={p.X(r1)} y={p.Y(0)} tone={TONE.error} r={6.5} label={`(${fmt(r1)}, 0)`} dx={-8} dy={-12} anchor="end" /> : null}
              {r2 >= -4 && r2 <= 7 && Math.abs(r2 - r1) > 0.05 ? <Dot x={p.X(r2)} y={p.Y(0)} tone={TONE.error} r={6.5} label={`(${fmt(r2)}, 0)`} dx={8} dy={-12} anchor="start" /> : null}
            </g>
          ) : null}

          <Panel x={388} y={20} w={280} h={80} active={known && s.focus === "vertex"} tone={TONE.error}>
            <Txt x={528} y={46} size={11.5} tone={s.focus === "vertex" ? TONE.error : "var(--text-muted)"}>Vertex form → vertex (h, k)</Txt>
            <Txt x={528} y={76} size={15.5} weight={700} tone={s.focus === "vertex" ? TONE.error : TONE.primary}>{vSvg}</Txt>
          </Panel>

          <Panel x={388} y={114} w={280} h={80} active={known && s.focus === "yint"} tone={TONE.error}>
            <Txt x={528} y={140} size={11.5} tone={s.focus === "yint" ? TONE.error : "var(--text-muted)"}>Standard form → y-intercept c</Txt>
            <Txt x={528} y={170} size={15.5} weight={700} tone={s.focus === "yint" ? TONE.error : TONE.primary}>{known ? stdSvg : "?"}</Txt>
          </Panel>

          <Panel x={388} y={208} w={280} h={80} active={known && s.focus === "zeros"} tone={TONE.error}>
            <Txt x={528} y={234} size={11.5} tone={s.focus === "zeros" ? TONE.error : "var(--text-muted)"}>Factored form → zeros r, s</Txt>
            <Txt x={528} y={264} size={15} weight={700} tone={s.focus === "zeros" ? TONE.error : TONE.primary}>{known ? facSvg : "?"}</Txt>
          </Panel>
        </g>
      ),
      controls: (
        <ControlRows>
          <div class="row-wrap">
            <Stepper label="a" value={s.a} min={-1} max={2} on={(a) => set({ a: a === 0 ? -Math.sign(s.a) : a })} />
            <Stepper label="h" value={s.h} min={-2} max={4} on={(h) => set({ h })} />
            <Stepper label="k" value={s.k} min={-4} max={4} on={(k) => set({ k })} />
          </div>
          <div class="row-wrap">
            <Btn active={s.focus === "vertex"} on={() => set({ focus: "vertex" })}>Highlight Vertex</Btn>
            <Btn active={s.focus === "yint"} on={() => set({ focus: "yint" })}>Highlight y-Intercept</Btn>
            <Btn active={s.focus === "zeros"} on={() => set({ focus: "zeros" })}>Highlight Zeros</Btn>
          </div>
        </ControlRows>
      ),
      takeaway:
        s.focus === "vertex"
          ? r`Vertex form directly exposes vertex $(${s.h}, ${s.k})$ without computing.`
          : s.focus === "yint"
            ? r`Standard form directly exposes the $y$-intercept $(0, ${c})$${s.k === c ? r`. It equals $k$ only because the vertex is on the $y$-axis.` : r` — notice $k = ${s.k}$ is NOT the $y$-intercept!`}`
            : hasZeros
              ? r`Factored form directly exposes the $x$-intercepts at $x ${cleanInt ? "=" : "\\approx"} ${fmt(r1)}$ and $x ${cleanInt ? "=" : "\\approx"} ${fmt(r2)}$.`
              : r`This parabola does not cross the $x$-axis (no real zeros).`
    };
  }
});

export const U6_LABS: DefinedLab[] = [U6_M1];
