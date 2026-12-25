/** Prealgebra Unit 9 Micro-Labs: U9.M1 (Hypotenuse Finder), U9.M2 (Radius vs. Diameter Check), U9.M3 (Mean vs. Median Seesaw). */
import { Btn, Slider, TONE, Try, Txt, defineLab, fmt, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U9_M1 = defineLab<{ a: number; b: number; solveFor: "c" | "b" }>({
  id: "U9.M1",
  skillId: "U9.S4",
  title: "Hypotenuse Finder",
  missions: [
    {
      prompt: r`A right triangle has legs $3$ and $4$. Predict the hypotenuse $c$. Then set the legs to check this triple.`,
      init: { a: 3, b: 3, solveFor: "c" },
      done: (s) => s.a === 3 && s.b === 4 && s.solveFor === "c",
      solve: { a: 3, b: 4, solveFor: "c" },
      show: { b: 4 },
      predict: [
        pick(
          "$c =$",
          ["$5$"],
          ["$7$", r`That adds the legs. Add their squares, then take the square root.`],
          ["$12$", r`That multiplies the legs. Add their squares, then take the square root.`],
          ["$25$", r`That is $c^2$. Take the square root to get $c$.`]
        )
      ]
    },
    {
      prompt: r`A right triangle has legs $5$ and $12$. Predict the hypotenuse $c$. Then set the legs to check this triple.`,
      init: { a: 5, b: 8, solveFor: "c" },
      done: (s) => s.a === 5 && s.b === 12 && s.solveFor === "c",
      solve: { a: 5, b: 12, solveFor: "c" },
      show: { b: 12 },
      predict: [
        pick(
          "$c =$",
          [r`$\sqrt{119}$`, r`That subtracts the squares. The hypotenuse is the longest side, so add them.`],
          ["$13$"],
          ["$17$", r`That adds the legs. Add their squares, then take the square root.`],
          ["$169$", r`That is $c^2$. Take the square root to get $c$.`]
        )
      ]
    },
    {
      prompt: r`Now the hypotenuse is known: $c = 13$ and one leg is $a = 5$. Predict the missing leg $b$. Then switch to Find Missing Leg to check.`,
      init: { a: 5, b: 12, solveFor: "c" },
      done: (s) => s.solveFor === "b" && s.a === 5 && s.b === 12,
      solve: { solveFor: "b" },
      show: { solveFor: "b" },
      predict: [
        pick(
          "$b =$",
          ["$8$", r`That subtracts the sides. Subtract their squares, then take the square root.`],
          ["$12$"],
          [r`$\sqrt{194}$`, r`That adds the squares. $c$ is already the longest side, so subtract.`],
          ["$144$", r`That is $b^2$. Take the square root to get $b$.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom leg a", 6], ["Custom leg b", 8]]} fn={(a, b) => `c = √(${a * a + b * b}) = ${fmt(Math.hypot(a, b))}`} />,
  view: ({ s, set, known }) => {
    const cSq = s.a * s.a + s.b * s.b;
    const c = Math.sqrt(cSq);
    const isInt = Number.isInteger(c);
    return {
      stage: (
        <g>
          <polygon points="150,240 430,240 150,90" fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.axis} stroke-width={2.5} />
          <rect x={150} y={220} width={20} height={20} fill="none" stroke={TONE.error} stroke-width={2} />
          <Txt x={132} y={170} anchor="end" size={16} weight={700}>{`a = ${s.a}`}</Txt>
          <Txt x={290} y={266} size={16} weight={700} tone={s.solveFor === "b" ? TONE.primary : "var(--text-primary)"}>{s.solveFor === "b" ? (known ? `b = ? (${s.b})` : "b = ?") : `b = ${s.b}`}</Txt>
          <Txt x={312} y={148} anchor="start" size={16} weight={700} tone={TONE.error}>{`c = ${!known && s.solveFor === "c" ? "?" : isInt ? c : `√${cSq}`}`}</Txt>
          <Txt x={340} y={44} size={16} weight={700} tone={TONE.primary}>
            {!known
              ? s.solveFor === "c"
                ? "How long is the hypotenuse?"
                : "How long is the missing leg?"
              : s.solveFor === "c"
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
    {
      prompt: r`A circle has diameter $d = 12$. Predict its exact area. Then switch to the radius to check.`,
      init: { diameter: 12, halved: false },
      done: (s) => s.diameter === 12 && s.halved,
      solve: { diameter: 12, halved: true },
      predict: [
        pick(
          "$A =$",
          [r`$12\pi$`, r`That is the circumference, $\pi d$. Area is $\pi r^2$.`],
          [r`$24\pi$`, r`Squaring means $r \cdot r$, not $2$ times a length.`],
          [r`$36\pi$`],
          [r`$144\pi$`, r`That squares the diameter. The formula uses the radius, half of $12$.`]
        )
      ]
    },
    {
      prompt: r`A circle has diameter $d = 10$. Predict its exact area and circumference. Then switch to the radius to check.`,
      init: { diameter: 10, halved: false },
      done: (s) => s.diameter === 10 && s.halved,
      solve: { diameter: 10, halved: true },
      predict: [
        pick(
          "$A =$",
          [r`$10\pi$`, r`That is the circumference. Area is $\pi r^2$.`],
          [r`$25\pi$`],
          [r`$100\pi$`, r`That squares the diameter. The formula uses the radius, half of $10$.`]
        ),
        pick(
          "$C =$",
          [r`$5\pi$`, r`Circumference is $2\pi r$. This leaves out the $2$.`],
          [r`$10\pi$`],
          [r`$20\pi$`, r`Circumference is $\pi d$ or $2\pi r$. This doubles the diameter.`]
        )
      ]
    },
    {
      prompt: r`A circle has diameter $d = 16$. Predict its exact area. Also predict how many times too large the area is if you square the diameter by mistake. Then switch to the radius to check.`,
      init: { diameter: 16, halved: false },
      done: (s) => s.diameter === 16 && s.halved,
      solve: { diameter: 16, halved: true },
      predict: [
        pick(
          "$A =$",
          [r`$16\pi$`, r`That is the circumference. Area is $\pi r^2$.`],
          [r`$256\pi$`, r`That squares the diameter. The formula uses the radius, half of $16$.`],
          [r`$64\pi$`]
        ),
        pick(
          "Squaring the diameter makes the area",
          [r`$2$ times too large`, r`The diameter is $2$ times the radius, and squaring makes that $2^2$.`],
          [r`$4$ times too large`],
          [r`$8$ times too large`, r`Compare the areas: $256\pi \div 64\pi$.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom diameter d", 14]]} fn={(d) => `r = ${d / 2} → A = ${(d / 2) ** 2}π, C = ${d}π`} />,
  view: ({ s, set, known }) => {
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
            {!known ? `Diameter d = ${s.diameter}` : s.halved ? `Using r = ${rVal}:` : `Trap — d = ${s.diameter} used in πr²:`}
          </Txt>
          <Txt x={488} y={156} size={18} weight={700} tone={s.halved ? TONE.secondary : TONE.error}>
            {!known ? "A = ?" : s.halved ? `A = π(${rVal})² = ${areaRight}π` : `π(${s.diameter})² = ${areaWrong}π (4× too big!)`}
          </Txt>
          <Txt x={488} y={196} size={13} tone="var(--text-muted)">{known ? `Circumference C = πd = ${s.diameter}π` : "C = ?"}</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Diameter d" min={4} max={20} step={2} value={s.diameter} on={(diameter) => set({ diameter, halved: false })} />
          <Btn active={s.halved} on={() => set({ halved: !s.halved })}>
            {s.halved ? `Using Radius r = ${rVal} ✓` : "Cut Diameter in Half"}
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
    {
      prompt: r`In $2, 4, 6, 8, 10$, the $10$ becomes $25$. Predict what happens to the mean and to the median. Then move the 5th value to $25$ to check.`,
      init: { outlier: 10, targetMean: 10 },
      done: (s) => s.outlier === 25,
      solve: { outlier: 25 },
      predict: [
        pick(
          "The mean",
          ["goes down", r`The sum grows by $15$, and it is still divided by $5$.`],
          ["stays the same", r`The mean uses every value, and the sum grows by $15$.`],
          ["goes up"]
        ),
        pick(
          "The median",
          ["goes down", r`The median is the middle value in order, and the third value is still $6$.`],
          ["stays the same"],
          ["goes up", r`The median is the middle value in order. Making the largest value larger does not move it.`]
        )
      ]
    },
    {
      prompt: r`The data are $2, 4, 6, 8$ and an unknown $x$. Predict the $x$ that makes the mean $8$. Then move the 5th value to check.`,
      init: { outlier: 10, targetMean: 8 },
      done: (s) => s.outlier === 20 && s.targetMean === 8,
      solve: { outlier: 20, targetMean: 8 },
      predict: [
        pick(
          "$x =$",
          ["$8$", r`One value of $8$ does not make the average $8$. The five values must add to $5 \cdot 8 = 40$.`],
          ["$12$", r`That makes the sum $32 = 4 \cdot 8$. There are five values, so the sum must be $40$.`],
          ["$20$"],
          ["$40$", r`$40$ is the sum of all five values. The first four already add to $20$.`]
        )
      ]
    },
    {
      prompt: r`The 5th value drops to $5$, so the data are $2, 4, 6, 8, 5$. Predict the median and the mean. Then move the 5th value to check.`,
      init: { outlier: 20, targetMean: 5 },
      done: (s) => s.outlier === 5,
      solve: { outlier: 5 },
      predict: [
        pick(
          "The median is",
          ["$4$", r`In order the data are $2, 4, 5, 6, 8$. The third value is the middle.`],
          ["$5$"],
          ["$6$", r`$6$ is in the middle of the list as written. Put the values in order first.`]
        ),
        pick(
          "The mean is",
          ["$4$", r`The sum is $25$. Divide it by $5$ values.`],
          ["$5$"],
          ["$6.25$", r`That divides the sum, $25$, by $4$. There are five values.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom sum of 3", 252], ["Custom target mean", 85]]} fn={(sum3, target) => `4th score needed = 4×${target} − ${sum3} = ${4 * target - sum3}`} />,
  view: ({ s, set, known }) => {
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
          {known ? <Txt x={340} y={272} size={12} tone="var(--text-muted)">Outliers pull the Mean (balance point), while the sorted Median resists extreme tails.</Txt> : null}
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
