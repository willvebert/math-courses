/** Unit 1 Micro-Labs: Must-Be-True Counterexample Lab, Percent Chain Bars, Unit-Conversion Chain Builder. */
import { Btn, Try, Txt, TONE, defineLab, fmt, type DefinedLab } from "./kit.tsx";

const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

/* ------------------------------ U1.M1 Must-Be-True Counterexample Lab ------------------------------ */
interface CounterState {
  picked: number[];
}
interface TestVal {
  label: string;
  v: number;
  kind: string;
}
const TESTS: readonly TestVal[] = [
  { label: "0", v: 0, kind: "zero" },
  { label: "1", v: 1, kind: "one" },
  { label: "-2", v: -2, kind: "negative" },
  { label: "1/2", v: 0.5, kind: "fraction" },
  { label: "√2", v: Math.SQRT2, kind: "irrational" }
];
interface Claim {
  text: string;
  domain: string;
  /** True if the claim holds for test index `i`. */
  holds(t: TestVal): boolean;
  /** Text showing LHS vs RHS for test `t`. */
  evalText(t: TestVal): string;
}
const CLAIMS: readonly Claim[] = [
  {
    text: "For every positive real number x, x² > x.",
    domain: "Allowed: x > 0 (1, 1/2, √2)",
    holds: (t) => t.v <= 0 || t.v * t.v > t.v + 1e-9,
    evalText: (t) => (t.v <= 0 ? `${t.label} is not positive` : `x² = ${fmt(t.v * t.v)}, x = ${t.label}`)
  },
  {
    text: "For every real number x, x · √2 is irrational.",
    domain: "Allowed: any real number",
    holds: (t) => t.v !== 0 && t.label !== "√2",
    evalText: (t) => (t.v === 0 ? "0 · √2 = 0 (rational!)" : t.label === "√2" ? "√2 · √2 = 2 (rational!)" : `${t.label} · √2 is irrational`)
  },
  {
    text: "For every nonzero real number x, 1/x < x.",
    domain: "Allowed: x ≠ 0",
    holds: (t) => t.v === 0 || 1 / t.v < t.v - 1e-9,
    evalText: (t) => (t.v === 0 ? "0 is excluded (x ≠ 0)" : `1/x = ${fmt(1 / t.v)}, x = ${t.label}`)
  }
];
const counterInit: CounterState = { picked: [] };
const foundBreak = (m: number, s: CounterState) => s.picked.some((i) => !CLAIMS[m]!.holds(TESTS[i]!));

export const u1m1 = defineLab<CounterState>({
  id: "U1.M1",
  title: "Must-Be-True Counterexample Lab",
  skillId: "U1.S2",
  custom: (
    <Try
      inputs={[["Test value x", 0.5]]}
      fn={(x) => `x² = ${fmt(x * x)}, x = ${fmt(x)}: ${x * x > x ? "x² > x holds here" : "counterexample! x² is not greater than x"}`}
    />
  ),
  missions: three((m) => ({
    prompt: `Statement ${m + 1}: "${CLAIMS[m]!.text}" Drop test numbers into the claim until you find a counterexample that breaks it.`,
    init: counterInit,
    done: (s) => foundBreak(m, s),
    solve: { picked: [m === 0 ? 3 : m === 1 ? 0 : 2] }
  })),
  view: ({ s, set, m }) => {
    const cl = CLAIMS[m]!;
    const broke = foundBreak(m, s);
    return {
      stage: (
        <g>
          <Txt x={340} y={32} size={15} weight={700}>{cl.text}</Txt>
          <Txt x={340} y={54} size={12} tone="var(--text-muted)">{cl.domain}</Txt>
          {TESTS.map((t, i) => {
            const tried = s.picked.includes(i);
            const fails = tried && !cl.holds(t);
            const x = 44 + i * 124;
            return (
              <g key={t.label}>
                <rect x={x} y={84} width={104} height={94} rx={8} fill={fails ? TONE.error : tried ? TONE.primary : "var(--bg-card)"} stroke={fails ? TONE.error : tried ? TONE.primary : TONE.axis} stroke-width={2} />
                <Txt x={x + 52} y={118} size={18} weight={700} tone={tried ? "var(--bg-card)" : "var(--text-primary)"}>{t.label}</Txt>
                <Txt x={x + 52} y={140} size={11} tone={tried ? "var(--bg-card)" : "var(--text-muted)"}>{t.kind}</Txt>
                <Txt x={x + 52} y={164} size={11} weight={700} tone={tried ? "var(--bg-card)" : "var(--text-muted)"}>{!tried ? "untested" : fails ? "✗ BREAKS" : "✓ holds"}</Txt>
              </g>
            );
          })}
          {s.picked.length > 0 ? (
            <Txt x={340} y={228} size={14} weight={700} tone={broke ? TONE.error : TONE.primary}>
              {`Last test (${TESTS[s.picked[s.picked.length - 1]!]!.label}): ${cl.evalText(TESTS[s.picked[s.picked.length - 1]!]!)}`}
            </Txt>
          ) : (
            <Txt x={340} y={228} size={13} tone="var(--text-muted)">Choose a test number below to plug into the statement.</Txt>
          )}
          <Txt x={340} y={266} size={12} tone="var(--text-muted)">One valid counterexample disproves a "must be true" claim.</Txt>
        </g>
      ),
      controls: TESTS.map((t, i) => (
        <Btn
          key={t.label}
          active={s.picked.includes(i)}
          label={`Test ${t.label} (${t.kind})`}
          on={() => set({ picked: s.picked.includes(i) ? s.picked : [...s.picked, i] })}
        >
          Test {t.label}
        </Btn>
      )),
      takeaway: broke
        ? "Counterexample found: a single allowed value broke the claim, so it cannot be 'must be true'."
        : "Keep testing edge cases: 0, 1, negatives, fractions between 0 and 1, and irrationals break most false claims."
    };
  }
});

/* ------------------------------ U1.M2 Percent Chain Bars ------------------------------ */
interface PctState {
  pickA: string | null;
  pickB: string | null;
}
interface PctItem {
  phrase: string;
  factor: string;
  mult: number;
  choices: readonly string[];
}
const PCT_PAIRS: readonly [readonly [PctItem, PctItem], readonly [PctItem, PctItem], readonly [PctItem, PctItem]] = [
  [
    { phrase: "20% of x", factor: "0.20x", mult: 0.2, choices: ["0.20x", "0.80x", "1.20x"] },
    { phrase: "20% more than x", factor: "1.20x", mult: 1.2, choices: ["0.20x", "0.80x", "1.20x"] }
  ],
  [
    { phrase: "15% off x", factor: "0.85x", mult: 0.85, choices: ["0.15x", "0.85x", "1.15x"] },
    { phrase: "Up 10%, then down 10%", factor: "0.99x", mult: 0.99, choices: ["0.99x", "1.00x", "1.20x"] }
  ],
  [
    { phrase: "Up 25%, then down 20%", factor: "1.00x", mult: 1.0, choices: ["0.95x", "1.00x", "1.05x"] },
    { phrase: "Original before 20% off gives y", factor: "y / 0.80", mult: 1.25, choices: ["0.80y", "1.20y", "y / 0.80"] }
  ]
];
const pctInit: PctState = { pickA: null, pickB: null };
const pctDone = (m: number, s: PctState) => s.pickA === PCT_PAIRS[m]![0].factor && s.pickB === PCT_PAIRS[m]![1].factor;

export const u1m2 = defineLab<PctState>({
  id: "U1.M2",
  title: "Percent Chain Bars",
  skillId: "U1.S5",
  custom: (
    <Try
      inputs={[["Start", 100], ["First change (%)", 20], ["Second change (%)", -20]]}
      fn={(start, p1, p2) => {
        const f = (1 + p1 / 100) * (1 + p2 / 100);
        return `Combined factor ${fmt(f)} → final ${fmt(start * f)} (${fmt((f - 1) * 100)}% net)`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: `Pair ${m + 1} of 3 (6 matches total): match both percent phrases to their exact multiplier.`,
    init: pctInit,
    done: (s) => pctDone(m, s),
    solve: { pickA: PCT_PAIRS[m]![0].factor, pickB: PCT_PAIRS[m]![1].factor }
  })),
  view: ({ s, set, m }) => {
    const [a, b] = PCT_PAIRS[m]!;
    const drawRow = (item: PctItem, pick: string | null, y: number, idx: string) => {
      const ok = pick === item.factor;
      const wrong = pick !== null && !ok;
      const baseW = 240;
      const scaledW = Math.min(340, Math.round(baseW * item.mult));
      return (
        <g key={idx}>
          <Txt x={40} y={y} size={13} weight={700} anchor="start">{`${idx}. ${item.phrase}`}</Txt>
          <rect x={40} y={y + 12} width={baseW} height={18} rx={4} fill="var(--bg-card)" stroke={TONE.axis} stroke-width={1.5} />
          <Txt x={40 + baseW + 8} y={y + 25} size={11} anchor="start" tone="var(--text-muted)">1.00x (start)</Txt>
          <rect x={40} y={y + 38} width={scaledW} height={22} rx={4} fill={ok ? TONE.primary : wrong ? TONE.error : TONE.secondary} stroke={TONE.axis} stroke-width={1.5} />
          <Txt x={40 + scaledW + 8} y={y + 54} size={12} weight={700} anchor="start" tone={ok ? TONE.primary : wrong ? TONE.error : "var(--text-primary)"}>
            {pick ? `${pick} ${ok ? "✓" : "✗"}` : "pick factor"}
          </Txt>
        </g>
      );
    };
    return {
      stage: (
        <g>
          <Txt x={340} y={28} size={14} weight={700}>Compare each bar to the 1.00x starting bar</Txt>
          {drawRow(a, s.pickA, 72, "A")}
          {drawRow(b, s.pickB, 186, "B")}
          <Txt x={340} y={292} size={12} tone="var(--text-muted)">Matched this mission: {(s.pickA === a.factor ? 1 : 0) + (s.pickB === b.factor ? 1 : 0)} / 2</Txt>
        </g>
      ),
      controls: (
        <>
          {a.choices.map((c) => (
            <Btn key={`A-${c}`} active={s.pickA === c} label={`Phrase A (${a.phrase}): ${c}`} on={() => set({ pickA: c })}>
              A: {c}
            </Btn>
          ))}
          {b.choices.map((c) => (
            <Btn key={`B-${c}`} active={s.pickB === c} label={`Phrase B (${b.phrase}): ${c}`} on={() => set({ pickB: c })}>
              B: {c}
            </Btn>
          ))}
        </>
      ),
      takeaway: pctDone(m, s)
        ? `Both matched: "${a.phrase}" is ${a.factor} and "${b.phrase}" is ${b.factor}.`
        : "Read the bar width against 1.00x: multiply factors in chains, and divide by the factor to reverse a discount."
    };
  }
});

/* ------------------------------ U1.M3 Unit-Conversion Chain Builder ------------------------------ */
interface ChainState {
  /** Orientation of each conversion factor: 0 = not placed, 1 = top/bottom, -1 = flipped. */
  slots: number[];
}
interface FactorCard {
  num: string;
  den: string;
  numVal: number;
  denVal: number;
  want: 1 | -1;
}
interface ChainMission {
  title: string;
  startVal: number;
  startNum: string;
  startDen: string;
  targetUnit: string;
  factors: readonly FactorCard[];
}
const CHAINS: readonly ChainMission[] = [
  {
    title: "Feet to inches",
    startVal: 5,
    startNum: "ft",
    startDen: "1",
    targetUnit: "in",
    factors: [{ num: "12 in", den: "1 ft", numVal: 12, denVal: 1, want: 1 }]
  },
  {
    title: "Miles per hour to miles per minute",
    startVal: 60,
    startNum: "mi",
    startDen: "hr",
    targetUnit: "mi / min",
    factors: [{ num: "60 min", den: "1 hr", numVal: 60, denVal: 1, want: -1 }]
  },
  {
    title: "Miles per hour to feet per second",
    startVal: 45,
    startNum: "mi",
    startDen: "hr",
    targetUnit: "ft / s",
    factors: [
      { num: "5280 ft", den: "1 mi", numVal: 5280, denVal: 1, want: 1 },
      { num: "3600 s", den: "1 hr", numVal: 3600, denVal: 1, want: -1 }
    ]
  }
];
const chainDone = (m: number, s: ChainState) => CHAINS[m]!.factors.every((f, i) => s.slots[i] === f.want);

export const u1m3 = defineLab<ChainState>({
  id: "U1.M3",
  title: "Unit-Conversion Chain Builder",
  skillId: "U1.S6",
  custom: (
    <Try
      inputs={[["Speed (mph)", 45]]}
      fn={(mph) => `${fmt(mph)} mph × (5280 ft / 1 mi) × (1 hr / 3600 s) = ${fmt((mph * 5280) / 3600)} ft/s`}
    />
  ),
  missions: three((m) => ({
    prompt: `Chain ${m + 1} (${CHAINS[m]!.title}): place and flip each unit fraction so every unwanted unit cancels and only ${CHAINS[m]!.targetUnit} remains.`,
    init: { slots: CHAINS[m]!.factors.map(() => 0) },
    done: (s) => chainDone(m, s),
    solve: { slots: CHAINS[m]!.factors.map((f) => f.want) }
  })),
  view: ({ s, set, m }) => {
    const ch = CHAINS[m]!;
    const ok = chainDone(m, s);
    let val = ch.startVal;
    ch.factors.forEach((f, i) => {
      const st = s.slots[i] ?? 0;
      if (st === 1) val = (val * f.numVal) / f.denVal;
      else if (st === -1) val = (val * f.denVal) / f.numVal;
    });
    const cycle = (i: number) => {
      const cur = s.slots[i] ?? 0;
      const next = cur === 0 ? 1 : cur === 1 ? -1 : 0;
      set({ slots: s.slots.map((v, j) => (j === i ? next : v)) });
    };
    return {
      stage: (
        <g>
          <Txt x={340} y={30} size={14} weight={700}>{`${ch.title}: target ${ch.targetUnit}`}</Txt>
          <rect x={40} y={84} width={140} height={84} rx={8} fill="var(--bg-card)" stroke={TONE.axis} stroke-width={2} />
          <Txt x={110} y={116} size={15} weight={700}>{`${ch.startVal} ${ch.startNum}`}</Txt>
          <line x1={58} y1={128} x2={162} y2={128} stroke={TONE.axis} stroke-width={1.5} />
          <Txt x={110} y={150} size={14}>{ch.startDen}</Txt>
          {ch.factors.map((f, i) => {
            const st = s.slots[i] ?? 0;
            const x = 220 + i * 210;
            const good = st === f.want;
            const top = st === -1 ? f.den : f.num;
            const bot = st === -1 ? f.num : f.den;
            return (
              <g key={i}>
                <Txt x={x - 18} y={132} size={18} weight={700}>×</Txt>
                <rect x={x} y={84} width={170} height={84} rx={8} fill={st === 0 ? "var(--bg-card)" : good ? TONE.primary : TONE.error} stroke={st === 0 ? TONE.axis : good ? TONE.primary : TONE.error} stroke-width={2} />
                {st === 0 ? (
                  <Txt x={x + 85} y={132} size={13} tone="var(--text-muted)">click button to place</Txt>
                ) : (
                  <>
                    <Txt x={x + 85} y={116} size={14} weight={700} tone="var(--bg-card)">{top}</Txt>
                    <line x1={x + 18} y1={128} x2={x + 152} y2={128} stroke="var(--bg-card)" stroke-width={1.5} />
                    <Txt x={x + 85} y={150} size={14} tone="var(--bg-card)">{bot}</Txt>
                  </>
                )}
                <Txt x={x + 85} y={190} size={11} tone={st === 0 ? "var(--text-muted)" : good ? TONE.primary : TONE.error}>
                  {st === 0 ? "empty slot" : good ? "✓ unit cancels" : "✗ flip to cancel"}
                </Txt>
              </g>
            );
          })}
          <Txt x={340} y={248} size={16} weight={700} tone={ok ? TONE.primary : "var(--text-primary)"}>
            {ok ? `All unwanted units canceled: ${fmt(val)} ${ch.targetUnit}` : "Place each factor so matching units sit top and bottom."}
          </Txt>
        </g>
      ),
      controls: ch.factors.map((f, i) => {
        const st = s.slots[i] ?? 0;
        const shown = st === 0 ? `Place ${f.num} / ${f.den}` : st === 1 ? `Flip (${f.num} / ${f.den})` : `Remove (${f.den} / ${f.num})`;
        return (
          <Btn key={i} active={st !== 0} label={`Factor ${i + 1}: ${shown}`} on={() => cycle(i)}>
            Factor {i + 1}: {shown}
          </Btn>
        );
      }),
      takeaway: ok
        ? `Result: ${fmt(val)} ${ch.targetUnit}. Every unwanted unit appeared once on top and once on the bottom.`
        : "Put the unit you want to cancel on the opposite side of the fraction bar. Press a factor button again to flip it."
    };
  }
});

export const U1_LABS: DefinedLab[] = [u1m1, u1m2, u1m3];
