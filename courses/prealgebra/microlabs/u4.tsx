/** Prealgebra Unit 4 Micro-Labs: U4.M1 (Balance Scale) & U4.M2 (Step-by-Step Equation Lab). */
import { Btn, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U4_M1 = defineLab<{ coeff: number; constant: number; rhs: number }>({
  id: "U4.M1",
  skillId: "U4.S1",
  title: "Balance Scale",
  missions: [
    { prompt: r`Solve $2x + 5 = 13$ by removing $5$ from both sides, then dividing both sides by $2$.`, init: { coeff: 2, constant: 5, rhs: 13 }, done: (s) => s.coeff === 1 && s.constant === 0 && s.rhs === 4, solve: { coeff: 1, constant: 0, rhs: 4 } },
    { prompt: r`Solve $3x - 4 = 11$ by adding $4$ to both sides, then dividing by $3$.`, init: { coeff: 3, constant: -4, rhs: 11 }, done: (s) => s.coeff === 1 && s.constant === 0 && s.rhs === 5, solve: { coeff: 1, constant: 0, rhs: 5 } },
    { prompt: r`Solve $-2x + 6 = 14$ cleanly to isolate $x = -4$.`, init: { coeff: -2, constant: 6, rhs: 14 }, done: (s) => s.coeff === 1 && s.constant === 0 && s.rhs === -4, solve: { coeff: 1, constant: 0, rhs: -4 } }
  ],
  custom: <Try inputs={[["Custom a", 3], ["Custom b", -6], ["Custom c", 15]]} fn={(a, b, c) => (a === 0 ? "a cannot be 0" : `${a}x + (${b}) = ${c} → x = ${(c - b) / a}`)} />,
  view: ({ s, set }) => {
    const lhs = `${s.coeff === 1 ? "" : s.coeff === -1 ? "−" : s.coeff}x${s.constant === 0 ? "" : s.constant > 0 ? ` + ${s.constant}` : ` − ${Math.abs(s.constant)}`}`;
    const solved = s.coeff === 1 && s.constant === 0;
    return {
      stage: (
        <g>
          <polygon points="315,248 365,248 340,204" fill={TONE.axis} />
          <line x1={130} y1={200} x2={550} y2={200} stroke={TONE.axis} stroke-width={4} />
          <rect x={140} y={136} width={170} height={58} rx={10} fill={TONE.primary} fill-opacity={0.14} stroke={TONE.primary} stroke-width={2} />
          <rect x={370} y={136} width={170} height={58} rx={10} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={225} y={172} size={20} weight={700} tone={TONE.primary}>{lhs}</Txt>
          <Txt x={455} y={172} size={20} weight={700} tone={TONE.secondary}>{s.rhs}</Txt>
          <Txt x={340} y={76} size={20} weight={700} tone={solved ? TONE.secondary : "var(--text-primary)"}>{`${lhs} = ${s.rhs}`}</Txt>
          <Txt x={340} y={286} size={12} tone="var(--text-muted)">Every operation hits BOTH pans equally so the beam stays level.</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          {s.constant !== 0 ? (
            <Btn on={() => set({ constant: 0, rhs: s.rhs - s.constant })}>
              {s.constant > 0 ? `Subtract ${s.constant} from both sides` : `Add ${Math.abs(s.constant)} to both sides`}
            </Btn>
          ) : null}
          {s.constant === 0 && s.coeff !== 1 ? (
            <Btn on={() => set({ coeff: 1, rhs: s.rhs / s.coeff })}>
              {`Divide both sides by ${s.coeff}`}
            </Btn>
          ) : null}
        </div>
      ),
      takeaway: solved ? r`Balanced solution: $x = ${s.rhs}$.` : r`Undo addition/subtraction first, then divide both sides by $${s.coeff}$.`
    };
  }
});

const U4_M2 = defineLab<{ step: number; kind: "fractions" | "none" | "infinite" }>({
  id: "U4.M2",
  skillId: "U4.S2",
  title: "Step-by-Step Equation Lab",
  missions: [
    { prompt: r`Clear fractions in $\frac{x}{2} + 3 = \frac{5}{4}$ by multiplying EVERY term (including $3$!) by LCD $= 4$.`, init: { step: 0, kind: "fractions" }, done: (s) => s.kind === "fractions" && s.step >= 2, solve: { kind: "fractions", step: 2 } },
    { prompt: r`Inspect a Contradiction ($3x + 2 = 3x + 7$): subtract $3x$ to see $2 = 7$ (No Solution).`, init: { step: 0, kind: "none" }, done: (s) => s.kind === "none" && s.step >= 2, solve: { kind: "none", step: 2 } },
    { prompt: r`Inspect an Identity ($2(x + 3) = 2x + 6$): simplify to see $6 = 6$ (All Real Numbers).`, init: { step: 0, kind: "infinite" }, done: (s) => s.kind === "infinite" && s.step >= 2, solve: { kind: "infinite", step: 2 } }
  ],
  custom: <Try inputs={[["Custom LCD", 6], ["Custom whole term", 4]]} fn={(lcd, w) => `Multiplying standalone ${w} by LCD ${lcd} gives ${lcd * w}`} />,
  view: ({ s, set }) => {
    const scripts = {
      fractions: [
        "Given:  (x / 2) + 3 = 5 / 4",
        "Multiply ALL three terms by LCD = 4:   2x + 12 = 5",
        "Solve:  2x = −7  →  x = −7/2"
      ],
      none: [
        "Given:  3x + 2 = 3x + 7",
        "Subtract 3x from both sides:   2 = 7",
        "False statement → NO SOLUTION"
      ],
      infinite: [
        "Given:  2(x + 3) = 2x + 6",
        "Distribute & subtract 2x:   6 = 6",
        "Always true → ALL REAL NUMBERS (INFINITE)"
      ]
    };
    const lines = scripts[s.kind];
    return {
      stage: (
        <g>
          {lines.slice(0, s.step + 1).map((ln, i) => (
            <g key={i}>
              <rect x={70} y={48 + i * 74} width={540} height={52} rx={8} fill={i === 2 ? TONE.secondary : TONE.primary} fill-opacity={0.12} stroke={i === 2 ? TONE.secondary : TONE.primary} stroke-width={1.8} />
              <Txt x={340} y={80 + i * 74} size={15} weight={700} tone={i === 2 ? TONE.secondary : "var(--text-primary)"}>{ln}</Txt>
            </g>
          ))}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn on={() => set({ step: Math.min(2, s.step + 1) })} active={s.step === 2}>
            {s.step === 0 ? "Apply Step 1" : s.step === 1 ? "Reveal Conclusion" : "Step Complete"}
          </Btn>
        </div>
      ),
      takeaway:
        s.kind === "fractions"
          ? r`When clearing fractions by the LCD, every standalone whole number gets multiplied too ($4 \cdot 3 = 12$).`
          : s.kind === "none"
            ? r`Variables cancel to a false statement ($2 = 7$) $\implies$ No Solution.`
            : r`Variables cancel to a true statement ($6 = 6$) $\implies$ All Real Numbers.`
    };
  }
});

export const U4_LABS: DefinedLab[] = [U4_M1, U4_M2];
