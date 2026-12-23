/** Algebra 1 Unit 8 Micro-Lab: U8.M1 (Radical Square-Factor Extractor). */
import { Btn, Panel, TONE, Try, Txt, defineLab, type DefinedLab } from "./kit.tsx";

const r = String.raw;

interface SplitChoice {
  label: string;
  out: string;
  inside: string;
  complete: boolean;
  svgHint: string;
  takeaway: string;
}

const PROBLEMS: readonly { rad: string; choices: readonly SplitChoice[] }[] = [
  {
    rad: "√72",
    choices: [
      { label: "4 × 18", out: "2", inside: "18", complete: false, svgHint: "Equivalent, but 18 still hides 9 (9 × 2)!", takeaway: r`Honest run: $\sqrt{72} = 2\sqrt{18}$ is equal, but $18$ still hides $9$ — pull out $36$ instead!` },
      { label: "9 × 8", out: "3", inside: "8", complete: false, svgHint: "Equivalent, but 8 still hides 4 (4 × 2)!", takeaway: r`Honest run: $\sqrt{72} = 3\sqrt{8}$ is equal, but $8$ still hides $4$ — pull out $36$ instead!` },
      { label: "36 × 2", out: "6", inside: "2", complete: true, svgHint: "Largest square 36 leaves 2 (square-free) → 6√2!", takeaway: r`Fully simplified: $\sqrt{72} = \sqrt{36 \cdot 2} = 6\sqrt{2}$ (2 has no square factors).` }
    ]
  },
  {
    rad: "√96",
    choices: [
      { label: "4 × 24", out: "2", inside: "24", complete: false, svgHint: "2√24 still hides 4 inside 24!", takeaway: r`Honest run: $2\sqrt{24}$ still hides $4$ inside $24$ — use the largest square $16$.` },
      { label: "16 × 6", out: "4", inside: "6", complete: true, svgHint: "Largest square 16 leaves 6 (square-free) → 4√6!", takeaway: r`Fully simplified: $\sqrt{96} = \sqrt{16 \cdot 6} = 4\sqrt{6}$.` },
      { label: "8 × 12", out: "—", inside: "96", complete: false, svgHint: "Neither 8 nor 12 is a perfect square.", takeaway: r`Pick a split where the first factor is a perfect square ($4, 9, 16, 25, 36, \dots$).` }
    ]
  },
  {
    rad: "√(48x⁵)",
    choices: [
      { label: "4x² · 12x³", out: "2x", inside: "12x³", complete: false, svgHint: "12 still hides 4 AND x³ still hides x²!", takeaway: r`Incomplete: $12$ is divisible by $4$ and $x^3$ still contains $x^2$.` },
      { label: "16x² · 3x³", out: "4x", inside: "3x³", complete: false, svgHint: "Numeric square 16 is out, but x³ still hides x²!", takeaway: r`Almost! Pull out the largest EVEN power $x^4$ so only $x$ remains inside.` },
      { label: "16x⁴ · 3x", out: "4x²", inside: "3x", complete: true, svgHint: "Pulled out largest square 16 AND largest even power x⁴ → 4x²√(3x)!", takeaway: r`Fully simplified ($x \ge 0$): $\sqrt{48x^5} = \sqrt{16x^4 \cdot 3x} = 4x^2\sqrt{3x}$.` }
    ]
  }
];

const U8_M1 = defineLab<{ probIdx: number; pickIdx: number }>({
  id: "U8.M1",
  skillId: "U8.S1",
  title: "Radical Square-Factor Extractor",
  missions: [
    { prompt: r`Simplify $\sqrt{72}$ completely by clicking the largest-square split (see why $4 \times 18$ isn't finished yet!).`, init: { probIdx: 0, pickIdx: 0 }, done: (s) => s.probIdx === 0 && s.pickIdx === 2, solve: { probIdx: 0, pickIdx: 2 } },
    { prompt: r`Simplify $\sqrt{96}$ completely by finding its largest perfect square factor.`, init: { probIdx: 1, pickIdx: 0 }, done: (s) => s.probIdx === 1 && s.pickIdx === 1, solve: { probIdx: 1, pickIdx: 1 } },
    { prompt: r`Simplify variable radical $\sqrt{48x^5}$ ($x \ge 0$) by extracting BOTH the largest numeric square and largest even $x$-power.`, init: { probIdx: 2, pickIdx: 0 }, done: (s) => s.probIdx === 2 && s.pickIdx === 2, solve: { probIdx: 2, pickIdx: 2 } }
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
          <Txt x={340} y={48} size={22} weight={700} tone={TONE.primary}>{prob.rad}</Txt>

          <Panel x={76} y={84} w={230} h={102} active={true} tone={TONE.primary}>
            <Txt x={191} y={118} size={12} weight={700} tone="var(--text-muted)">SELECTED FACTOR SPLIT</Txt>
            <Txt x={191} y={156} size={18} weight={700} tone={TONE.primary}>{pick.label}</Txt>
          </Panel>

          <Txt x={340} y={142} size={24} weight={700} tone={TONE.axis}>→</Txt>

          <Panel x={374} y={84} w={230} h={102} active={true} tone={pick.complete ? TONE.secondary : TONE.error}>
            <Txt x={489} y={118} size={12} weight={700} tone="var(--text-muted)">RESULTING EXPRESSION</Txt>
            <Txt x={489} y={156} size={19} weight={700} tone={pick.complete ? TONE.secondary : TONE.error}>
              {pick.out === "—" ? prob.rad : `${pick.out}√${pick.inside.length > 2 ? `(${pick.inside})` : pick.inside}`}
            </Txt>
          </Panel>

          <Txt x={340} y={238} size={14} weight={700} tone={pick.complete ? TONE.secondary : TONE.error}>
            {pick.svgHint}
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
      takeaway: pick.takeaway
    };
  }
});

export const U8_LABS: DefinedLab[] = [U8_M1];
