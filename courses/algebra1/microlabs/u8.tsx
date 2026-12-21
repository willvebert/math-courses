/** Algebra 1 Unit 8 Micro-Lab: U8.M1 (Radical Square-Factor Extractor). */
import { Btn, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

interface SplitChoice {
  label: string;
  out: string;
  inside: string;
  complete: boolean;
  hint: string;
}

const PROBLEMS: readonly { rad: string; choices: readonly SplitChoice[] }[] = [
  {
    rad: "√72",
    choices: [
      { label: "4 × 18", out: "2", inside: "18", complete: false, hint: "Honest run: 2√18 is equal, but 18 still hides 9!" },
      { label: "9 × 8", out: "3", inside: "8", complete: false, hint: "Honest run: 3√8 is equal, but 8 still hides 4!" },
      { label: "36 × 2", out: "6", inside: "2", complete: true, hint: "Largest square 36 leaves 2 (square-free) → 6√2!" }
    ]
  },
  {
    rad: "√96",
    choices: [
      { label: "4 × 24", out: "2", inside: "24", complete: false, hint: "2√24 still hides 4 inside 24!" },
      { label: "16 × 6", out: "4", inside: "6", complete: true, hint: "Largest square 16 leaves 6 (square-free) → 4√6!" },
      { label: "8 × 12", out: "—", inside: "96", complete: false, hint: "Neither 8 nor 12 is a perfect square — pick a square factor." }
    ]
  },
  {
    rad: "√(48x⁵)",
    choices: [
      { label: "4x² · 12x³", out: "2x", inside: "12x³", complete: false, hint: "12 still hides 4 AND x³ still hides x²!" },
      { label: "16x² · 3x³", out: "4x", inside: "3x³", complete: false, hint: "Numeric part is done, but x³ still hides x²!" },
      { label: "16x⁴ · 3x", out: "4x²", inside: "3x", complete: true, hint: "Pulled out largest square 16 AND largest even power x⁴ → 4x²√(3x)!" }
    ]
  }
];

const U8_M1 = defineLab<{ probIdx: number; pickIdx: number }>({
  id: "U8.M1",
  skillId: "U8.S1",
  title: "Radical Square-Factor Extractor",
  missions: [
    { prompt: "Simplify $\\sqrt{72}$ completely by clicking the largest-square split (notice what happens if you pick $4 \\times 18$ first!).", init: { probIdx: 0, pickIdx: 0 }, done: (s) => s.probIdx === 0 && s.pickIdx === 2, solve: { probIdx: 0, pickIdx: 2 } },
    { prompt: "Simplify $\\sqrt{96}$ completely by finding its largest perfect square factor.", init: { probIdx: 1, pickIdx: 0 }, done: (s) => s.probIdx === 1 && s.pickIdx === 1, solve: { probIdx: 1, pickIdx: 1 } },
    { prompt: "Simplify variable radical $\\sqrt{48x^5}$ ($x \\ge 0$) by extracting BOTH the largest numeric square and largest even $x$-power.", init: { probIdx: 2, pickIdx: 0 }, done: (s) => s.probIdx === 2 && s.pickIdx === 2, solve: { probIdx: 2, pickIdx: 2 } }
  ],
  custom: (
    <Try
      inputs={[["Radicand n", 72]]}
      fn={(n) => {
        let out = 1;
        let rem = Math.max(1, Math.floor(Math.abs(n)));
        for (let d = 2; d * d <= rem; d++) {
          while (rem % (d * d) === 0) {
            out *= d;
            rem /= d * d;
          }
        }
        return rem === 1 ? `√${n} = ${out}` : `√${n} = ${out}√${rem}`;
      }}
    />
  ),
  view: ({ s, set }) => {
    const prob = PROBLEMS[s.probIdx]!;
    const pick = prob.choices[s.pickIdx]!;
    return {
      stage: (
        <g>
          <Txt x={340} y={48} size={20} weight={700} tone={TONE.primary}>{prob.rad}</Txt>
          <rect x={90} y={84} width={220} height={92} rx={10} fill={TONE.primary} fill-opacity={0.12} stroke={TONE.primary} stroke-width={2} />
          <Txt x={200} y={118} size={13} tone="var(--text-muted)">Selected Factor Split:</Txt>
          <Txt x={200} y={150} size={18} weight={700} tone={TONE.primary}>{pick.label}</Txt>

          <Txt x={340} y={136} size={22} weight={700} tone={TONE.axis}>→</Txt>

          <rect
            x={370}
            y={84}
            width={220}
            height={92}
            rx={10}
            fill={pick.complete ? TONE.secondary : TONE.error}
            fill-opacity={0.14}
            stroke={pick.complete ? TONE.secondary : TONE.error}
            stroke-width={2.5}
          />
          <Txt x={480} y={118} size={13} tone="var(--text-muted)">Resulting Expression:</Txt>
          <Txt x={480} y={150} size={19} weight={700} tone={pick.complete ? TONE.secondary : TONE.error}>
            {pick.out === "—" ? prob.rad : `${pick.out}√(${pick.inside})`}
          </Txt>

          <Txt x={340} y={232} size={14} weight={700} tone={pick.complete ? TONE.secondary : TONE.error}>
            {pick.hint}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          {prob.choices.map((c, idx) => (
            <Btn key={c.label} active={s.pickIdx === idx} on={() => set({ pickIdx: idx })}>
              {`Split ${c.label}`}
            </Btn>
          ))}
        </div>
      ),
      takeaway: pick.hint
    };
  }
});

export const U8_LABS: DefinedLab[] = [U8_M1];
