/** Prealgebra Unit 9 Micro-Labs: U9.M1 (Hypotenuse Finder), U9.M2 (Radius vs. Diameter Check), U9.M3 (Mean vs. Median Seesaw). */
import { Btn, Slider, TONE, Try, Txt, defineLab, fmt, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U9_M1 = defineLab<{ a: number; b: number; solveFor: "c" | "b" }>({
  id: "U9.M1",
  skillId: "U9.S4",
  title: "Hypotenuse Finder",
  missions: [
    { prompt: r`Verify the $3$-$4$-$5$ triple: set legs $a = 3$, $b = 4$, solving for hypotenuse $c$.`, init: { a: 3, b: 3, solveFor: "c" }, done: (s) => s.a === 3 && s.b === 4 && s.solveFor === "c", solve: { a: 3, b: 4, solveFor: "c" } },
    { prompt: r`Build the $5$-$12$-$13$ triple by setting $a = 5$ and $b = 12$.`, init: { a: 5, b: 8, solveFor: "c" }, done: (s) => s.a === 5 && s.b === 12 && s.solveFor === "c", solve: { a: 5, b: 12, solveFor: "c" } },
    { prompt: r`Switch to Missing Leg mode to see why having $c$ requires SUBTRACTING ($c^2 - a^2$).`, init: { a: 5, b: 12, solveFor: "c" }, done: (s) => s.solveFor === "b", solve: { solveFor: "b" } }
  ],
  custom: <Try inputs={[["Custom leg a", 6], ["Custom leg b", 8]]} fn={(a, b) => `c = √(${a * a + b * b}) = ${fmt(Math.hypot(a, b))}`} />,
  view: ({ s, set }) => {
    const cSq = s.a * s.a + s.b * s.b;
    const c = Math.sqrt(cSq);
    const isInt = Number.isInteger(c);
    return {
      stage: (
        <g>
          <polygon points="150,240 430,240 150,90" fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.axis} stroke-width={2.5} />
          <rect x={150} y={220} width={20} height={20} fill="none" stroke={TONE.error} stroke-width={2} />
          <Txt x={132} y={170} anchor="end" size={16} weight={700}>{`a = ${s.a}`}</Txt>
          <Txt x={290} y={266} size={16} weight={700} tone={s.solveFor === "b" ? TONE.primary : "var(--text-primary)"}>{s.solveFor === "b" ? `b = ? (${s.b})` : `b = ${s.b}`}</Txt>
          <Txt x={312} y={148} anchor="start" size={16} weight={700} tone={TONE.error}>{`c = ${isInt ? c : `√${cSq}`}`}</Txt>
          <Txt x={340} y={44} size={16} weight={700} tone={TONE.primary}>
            {s.solveFor === "c"
              ? `Finding hypotenuse c → ADD:  c² = ${s.a}² + ${s.b}² = ${cSq}  →  c = ${isInt ? c : `√${cSq}`}`
              : `Finding leg b → SUBTRACT:  b² = ${cSq} − ${s.a}² = ${s.b * s.b}  →  b = ${s.b}`}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Leg a" min={3} max={9} value={s.a} on={(a) => set({ a })} />
          <Slider label="Leg b" min={4} max={12} value={s.b} on={(b) => set({ b })} />
          <Btn active={s.solveFor === "c"} on={() => set({ solveFor: "c" })}>Find Hypotenuse c (Add)</Btn>
          <Btn active={s.solveFor === "b"} on={() => set({ solveFor: "b" })}>Find Missing Leg b (Subtract)</Btn>
        </div>
      ),
      takeaway:
        s.solveFor === "c"
          ? r`Across from $90^\circ$ is hypotenuse $c$: $c = \sqrt{${s.a}^2 + ${s.b}^2} = ${isInt ? c : `\\sqrt{${cSq}}`}$.`
          : r`When $c$ is already known, subtract: $b = \sqrt{c^2 - a^2} = \sqrt{${cSq} - ${s.a * s.a}} = ${s.b}$.`
    };
  }
});

const U9_M2 = defineLab<{ diameter: number; halved: boolean }>({
  id: "U9.M2",
  skillId: "U9.S2",
  title: "Radius vs. Diameter Check",
  missions: [
    { prompt: r`A circle gives diameter $d = 12$. Click Cut Diameter in Half ($r = 6$) to get exact area $36\pi$ (not $144\pi$!).`, init: { diameter: 12, halved: false }, done: (s) => s.diameter === 12 && s.halved, solve: { diameter: 12, halved: true } },
    { prompt: r`Set diameter $d = 10$ and cut to $r = 5$ to verify $A = 25\pi$ and $C = 10\pi$.`, init: { diameter: 10, halved: false }, done: (s) => s.diameter === 10 && s.halved, solve: { diameter: 10, halved: true } },
    { prompt: r`Set diameter $d = 16$ and verify $r = 8 \implies A = 64\pi$.`, init: { diameter: 16, halved: false }, done: (s) => s.diameter === 16 && s.halved, solve: { diameter: 16, halved: true } }
  ],
  custom: <Try inputs={[["Custom diameter d", 14]]} fn={(d) => `r = ${d / 2} → A = ${(d / 2) ** 2}π, C = ${d}π`} />,
  view: ({ s, set }) => {
    const rVal = s.diameter / 2;
    const areaRight = rVal * rVal;
    const areaWrong = s.diameter * s.diameter;
    return {
      stage: (
        <g>
          <circle cx={210} cy={160} r={84} fill={TONE.primary} fill-opacity={0.12} stroke={TONE.primary} stroke-width={2.5} />
          <line x1={s.halved ? 210 : 126} y1={160} x2={294} y2={160} stroke={s.halved ? TONE.secondary : TONE.error} stroke-width={3} />
          <circle cx={210} cy={160} r={4} fill={TONE.axis} />
          <Txt x={s.halved ? 252 : 210} y={148} size={14} weight={700} tone={s.halved ? TONE.secondary : TONE.error}>
            {s.halved ? `r = ${rVal}` : `d = ${s.diameter}`}
          </Txt>
          <rect x={335} y={84} width={305} height={150} rx={10} fill="var(--bg-card)" stroke={s.halved ? TONE.secondary : TONE.error} stroke-width={2} />
          <Txt x={488} y={120} size={15} weight={700} tone={s.halved ? TONE.secondary : TONE.error}>
            {s.halved ? `Using r = ${rVal}:` : `Trap — plugging d = ${s.diameter} into πr²:`}
          </Txt>
          <Txt x={488} y={156} size={18} weight={700} tone={s.halved ? TONE.secondary : TONE.error}>
            {s.halved ? `A = π(${rVal})² = ${areaRight}π` : `π(${s.diameter})² = ${areaWrong}π (4× too big!)`}
          </Txt>
          <Txt x={488} y={196} size={13} tone="var(--text-muted)">{`Circumference C = πd = ${s.diameter}π`}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Diameter d" min={4} max={20} step={2} value={s.diameter} on={(diameter) => set({ diameter, halved: false })} />
          <Btn active={s.halved} on={() => set({ halved: !s.halved })}>
            {s.halved ? `Using Radius r = ${rVal} ✓` : `Cut Diameter in Half (r = ${rVal})`}
          </Btn>
        </div>
      ),
      takeaway: s.halved
        ? r`Exact circle formulas with $r = ${rVal}$: $A = ${areaRight}\pi$ and $C = ${s.diameter}\pi$.`
        : r`Plugging diameter $d$ directly into $\pi r^2$ makes the area $4\times$ too large — halve $d$ first!`
    };
  }
});

const U9_M3 = defineLab<{ outlier: number; targetMean: number }>({
  id: "U9.M3",
  skillId: "U9.S5",
  title: "Mean vs. Median Seesaw",
  missions: [
    { prompt: r`Move the 5th value slider up to $25$ to watch the MEAN jump while the MEDIAN stays locked at $6$!`, init: { outlier: 10, targetMean: 10 }, done: (s) => s.outlier === 25, solve: { outlier: 25 } },
    { prompt: r`Balance the 5-value dataset $[2, 4, 6, 8, x]$ to hit a target mean of $8$ (requires $x = 20$).`, init: { outlier: 10, targetMean: 8 }, done: (s) => s.outlier === 20 && s.targetMean === 8, solve: { outlier: 20, targetMean: 8 } },
    { prompt: r`Pull the 5th value down to $5$ so the dataset $[2, 4, 5, 6, 8]$ has mean $= 5$ and median $= 5$.`, init: { outlier: 20, targetMean: 5 }, done: (s) => s.outlier === 5, solve: { outlier: 5 } }
  ],
  custom: <Try inputs={[["Custom sum of 3", 252], ["Custom target mean", 85]]} fn={(sum3, target) => `4th score needed = 4×${target} − ${sum3} = ${4 * target - sum3}`} />,
  view: ({ s, set }) => {
    const data = [2, 4, 6, 8, s.outlier].sort((a, b) => a - b);
    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const median = data[2]!;
    const X = (v: number) => 60 + ((v - 0) / 30) * 560;
    return {
      stage: (
        <g>
          <Txt x={340} y={40} size={15} weight={700}>{`Sorted data: [${data.join(", ")}]   |   Sum = ${data.reduce((a, b) => a + b, 0)}`}</Txt>
          <line x1={60} y1={180} x2={620} y2={180} stroke={TONE.axis} stroke-width={2.5} />
          {[0, 5, 10, 15, 20, 25, 30].map((t) => (
            <g key={t}>
              <line x1={X(t)} y1={174} x2={X(t)} y2={186} stroke={TONE.grid} />
              <Txt x={X(t)} y={204} size={11} tone="var(--text-muted)">{t}</Txt>
            </g>
          ))}
          {data.map((v, i) => (
            <circle key={`${i}-${v}`} cx={X(v)} cy={164} r={7} fill={v === s.outlier ? TONE.error : TONE.primary} />
          ))}
          <polygon points={`${X(mean)},182 ${X(mean) - 9},200 ${X(mean) + 9},200`} fill={TONE.error} />
          <Txt x={X(mean)} y={224} size={12} weight={700} tone={TONE.error}>{`Mean ${fmt(mean)}`}</Txt>
          <line x1={X(median)} y1={120} x2={X(median)} y2={180} stroke={TONE.secondary} stroke-width={2.5} stroke-dasharray="4 3" />
          <Txt x={X(median)} y={110} size={12} weight={700} tone={TONE.secondary}>{`Median ${median}`}</Txt>
          <Txt x={340} y={272} size={12} tone="var(--text-muted)">Outliers pull the Mean (balance point), while the sorted Median resists extreme tails.</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="5th value x" min={1} max={30} value={s.outlier} on={(outlier) => set({ outlier })} />
        </div>
      ),
      takeaway: r`Sorted $[${data.join(", ")}]$: Mean $= ${fmt(mean)}$, Median $= ${median}$.`
    };
  }
});

export const U9_LABS: DefinedLab[] = [U9_M1, U9_M2, U9_M3];
