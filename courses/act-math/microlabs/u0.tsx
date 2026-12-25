/** Unit 0 Micro-Labs: the attempt-plan calculator, the back-solve walker and the word-problem dissector. */
import { attemptPlan, CUSHION, GUESS_RATE, SCORED_QUESTIONS } from "../attempt-plan.ts";
import { rawForScale } from "../scoring.ts";
import { Btn, Try, Txt, TONE, defineLab, fmt, type DefinedLab } from "./kit.tsx";

/** The three missions of a lab, one per scenario. */
const three = <T,>(f: (m: number) => T): readonly [T, T, T] => [f(0), f(1), f(2)];

/* ------------------------------ U0.M1 Attempt-Plan Calculator ------------------------------ */
interface Plan {
  /** The student's prediction of how many questions to attempt. */
  pred: number;
  revealed: boolean;
}
const SCENARIOS = [
  { scale: 24, acc: 0.85 },
  { scale: 27, acc: 0.75 },
  { scale: 20, acc: 0.6 }
] as const;
const planFor = (m: number) => {
  const sc = SCENARIOS[m]!;
  const raw = rawForScale(sc.scale);
  return { ...sc, raw, plan: attemptPlan(raw, sc.acc) };
};
/** The formula gives the smallest plan; the Study Desk adds a cushion on top of it. */
const cushionNote = (k: number): string => (k + CUSHION <= SCORED_QUESTIONS ? ` With a cushion of ${CUSHION}, attempt ${k + CUSHION}.` : "");
const planInit: Plan = { pred: 20, revealed: false };

export const u0m1 = defineLab<Plan>({
  id: "U0.M1",
  title: "Attempt-Plan Calculator",
  skillId: "U0.S1",
  custom: (
    <Try
      inputs={[["Target scale score", 24], ["Accuracy on attempted questions (percent)", 80]]}
      fn={(scale, acc) => {
        const raw = rawForScale(scale);
        const p = attemptPlan(raw, acc / 100);
        return p.kind === "build-first" ? p.message : `Raw needed ${raw}. Attempt ${p.attempt}, guess ${p.guess}, about ${p.secondsEach} seconds per attempted question.${cushionNote(p.attempt)}`;
      }}
    />
  ),
  missions: three((m) => ({
    prompt: `Scenario ${m + 1}: target scale score ${SCENARIOS[m]!.scale} with ${Math.round(SCENARIOS[m]!.acc * 100)}% accuracy on the questions you attempt. Predict how many of the 41 scored questions to attempt (within 1), then reveal the plan.`,
    init: planInit,
    done: (s: Plan) => s.revealed && Math.abs(s.pred - planFor(m).plan.attempt) <= 1,
    solve: { pred: planFor(m).plan.attempt, revealed: true }
  })),
  view: ({ s, set, m }) => {
    const sc = planFor(m);
    const total = SCORED_QUESTIONS;
    const shown = s.revealed ? sc.plan.attempt : s.pred;
    const cell = (i: number) => 17 + (i % 21) * 31;
    const rowY = (i: number) => 96 + Math.floor(i / 21) * 34;
    return {
      stage: (
        <g>
          <Txt x={340} y={30} size={14} weight={700}>{`Target scale ${sc.scale}, raw ${sc.raw} of ${total}`}</Txt>
          <Txt x={340} y={52} size={12} tone="var(--text-muted)">{s.revealed ? "Filled squares are attempted. Open squares are guessed on purpose." : "Filled squares show your prediction."}</Txt>
          {Array.from({ length: total }, (_, i) => (
            <g key={i}>
              <rect x={cell(i)} y={rowY(i) - 18} width={26} height={26} rx={4} fill={i < shown ? TONE.primary : "var(--bg-card)"} stroke={i < shown ? TONE.primary : TONE.axis} stroke-width={1.5} />
              <Txt x={cell(i) + 13} y={rowY(i)} size={10} tone={i < shown ? "var(--bg-card)" : "var(--text-muted)"}>{i + 1}</Txt>
            </g>
          ))}
          <Txt x={340} y={190} size={16} weight={700}>{s.revealed ? `Attempt ${sc.plan.attempt}, guess ${sc.plan.guess}` : `Your prediction: attempt ${s.pred}`}</Txt>
          {s.revealed ? <Txt x={340} y={218} size={13}>{`About ${sc.plan.secondsEach} seconds on each attempted question (rushing all 45 gives about 67).`}</Txt> : null}
          {s.revealed ? <Txt x={340} y={244} size={12} tone="var(--text-muted)">{`k = ceil((${sc.raw} - ${fmt(GUESS_RATE * total)}) / (${sc.acc} - ${GUESS_RATE}))`}</Txt> : null}
        </g>
      ),
      controls: (
        <>
          <Btn on={() => set({ pred: Math.max(0, s.pred - 5), revealed: false })}>-5</Btn>
          <Btn on={() => set({ pred: Math.max(0, s.pred - 1), revealed: false })}>-1</Btn>
          <Btn on={() => set({ pred: Math.min(total, s.pred + 1), revealed: false })}>+1</Btn>
          <Btn on={() => set({ pred: Math.min(total, s.pred + 5), revealed: false })}>+5</Btn>
          <Btn active={s.revealed} on={() => set({ revealed: true })}>Reveal the plan</Btn>
        </>
      ),
      takeaway: !s.revealed
        ? "Raise or lower your prediction, then reveal the plan. Guessing already earns about a quarter of a point per question."
        : Math.abs(s.pred - sc.plan.attempt) <= 1
          ? `You predicted ${s.pred}; the plan says ${sc.plan.attempt}. Your accuracy beats a blind guess by ${fmt(sc.acc - GUESS_RATE)}, and that edge is what you divide by.${cushionNote(sc.plan.attempt)}`
          : `The plan says ${sc.plan.attempt}, not ${s.pred}. Divide what you still need after guesses by your edge over a guess, ${fmt(sc.acc - GUESS_RATE)}.${cushionNote(sc.plan.attempt)}`
    };
  }
});

/* ------------------------------ U0.M2 Back-Solve Walker ------------------------------ */
interface Walk {
  tests: number[];
}
interface Problem {
  stem: string;
  choices: [number, number, number, number];
  key: number;
  /** Value of the stem's quantity for a choice, and the value it must equal. */
  f(c: number): number;
  goal: number;
  unit: string;
}
const PROBLEMS: readonly Problem[] = [
  { stem: "The sum of three consecutive even integers is 78. What is the smallest?", choices: [22, 24, 26, 28], key: 24, f: (c) => 3 * c + 6, goal: 78, unit: "the sum" },
  { stem: "Solve 3x - 5 = 2x + 9 for x.", choices: [8, 10, 14, 16], key: 14, f: (c) => 3 * c - 5 - (2 * c + 9), goal: 0, unit: "left side minus right side" },
  { stem: "A rectangle's perimeter is 46 and its length is 5 more than its width. What is the width?", choices: [6, 9, 12, 15], key: 9, f: (c) => 2 * (2 * c + 5), goal: 46, unit: "the perimeter" }
];
const walkInit: Walk = { tests: [] };
const solved = (m: number, s: Walk) => s.tests.length > 0 && s.tests[s.tests.length - 1] === PROBLEMS[m]!.key && s.tests.length <= 2;

export const u0m2 = defineLab<Walk>({
  id: "U0.M2",
  title: "Back-Solve Walker",
  skillId: "U0.S2",
  custom: <Try inputs={[["Choice to test in 3x - 5 = 2x + 9", 10]]} fn={(c) => `Left ${3 * c - 5}, right ${2 * c + 9}: ${3 * c - 5 < 2 * c + 9 ? "left is too small, try a larger choice" : 3 * c - 5 > 2 * c + 9 ? "left is too big, try a smaller choice" : "they match"}`} />,
  missions: three((m) => ({
    prompt: `Problem ${m + 1}: ${PROBLEMS[m]!.stem} Test a middle choice first, use the direction, and find the answer in at most 2 tests.`,
    init: walkInit,
    done: (s: Walk) => solved(m, s),
    solve: { tests: m === 0 ? [26, 24] : m === 1 ? [10, 14] : [12, 9] }
  })),
  view: ({ s, set, m }) => {
    const p = PROBLEMS[m]!;
    const lo = p.choices[0] - 2;
    const hi = p.choices[3] + 2;
    const X = (v: number) => 50 + ((v - lo) / (hi - lo)) * 580;
    const last = s.tests[s.tests.length - 1];
    const dir = last === undefined ? null : p.f(last) === p.goal ? "match" : p.f(last) > p.goal ? "big" : "small";
    return {
      stage: (
        <g>
          <Txt x={340} y={30} size={13} weight={700}>{p.stem.length > 78 ? `${p.stem.slice(0, 77)}…` : p.stem}</Txt>
          <line x1={50} y1={150} x2={630} y2={150} stroke={TONE.axis} stroke-width={2} />
          {p.choices.map((c, i) => {
            const t = s.tests.includes(c);
            const good = t && p.f(c) === p.goal;
            return (
              <g key={c}>
                <circle cx={X(c)} cy={150} r={14} fill={good ? TONE.primary : t ? TONE.secondary : "var(--bg-card)"} stroke={good ? TONE.primary : t ? TONE.secondary : TONE.axis} stroke-width={2.5} />
                <Txt x={X(c)} y={156} size={13} weight={700} tone={t ? "var(--bg-card)" : "var(--text-primary)"}>{c}</Txt>
                <Txt x={X(c)} y={186} size={11} tone="var(--text-muted)">{"ABCD"[i]!}</Txt>
              </g>
            );
          })}
          {last !== undefined ? (
            <Txt x={340} y={236} size={15} weight={700} tone={dir === "match" ? TONE.primary : TONE.secondary}>
              {dir === "match" ? `Choice ${last} works: ${fmt(p.f(last))} equals ${p.goal}` : dir === "big" ? `${fmt(p.f(last))} is too big (goal ${p.goal}): go to a smaller choice` : `${fmt(p.f(last))} is too small (goal ${p.goal}): go to a larger choice`}
            </Txt>
          ) : (
            <Txt x={340} y={236} size={14} tone="var(--text-muted)">Pick a choice to test it in the problem.</Txt>
          )}
          <Txt x={340} y={278} size={12} tone="var(--text-muted)">{`Tests used: ${s.tests.length} (the goal is 2 or fewer)`}</Txt>
        </g>
      ),
      controls: p.choices.map((c, i) => (
        <Btn key={c} active={s.tests.includes(c)} label={`Test choice ${"ABCD"[i]}, ${c}`} on={() => set({ tests: [...s.tests, c] })}>
          {"ABCD"[i]}: {c}
        </Btn>
      )),
      takeaway:
        s.tests.length === 0
          ? "Start with a middle choice. The result tells you which way to go."
          : solved(m, s)
            ? `Found it in ${s.tests.length} ${s.tests.length === 1 ? "test" : "tests"}. A middle choice splits the list in two.`
            : s.tests.length > 2
              ? "That took more than 2 tests. Use Undo or Reset and start from the middle."
              : `Compare ${p.unit} with ${p.goal}: ${dir === "big" ? "too big, so cross off every larger choice" : dir === "small" ? "too small, so cross off every smaller choice" : "it matches"}.`
    };
  }
});

/* ------------------------------ U0.M3 Word-Problem Dissector ------------------------------ */
interface Tags {
  /** Tag per segment: 0 none, 1 Ask, 2 Pull, 3 Build, 4 Check. */
  t: number[];
}
const TAGS = ["—", "Ask", "Pull", "Build", "Check"] as const;
const GLYPH = ["·", "A", "P", "B", "C"] as const;
interface Story {
  title: string;
  segs: ReadonlyArray<readonly [string, number]>;
}
const STORIES: readonly Story[] = [
  { title: "Fixed plus a rate", segs: [["A plant is 14 cm tall.", 2], ["It grows 3 cm each week.", 2], ["After how many weeks is it 41 cm tall?", 1], ["14 + 3w = 41", 3], ["w = 9, and 14 + 27 = 41", 4]] },
  { title: "Percent of a total", segs: [["A jacket costs $80 before tax.", 2], ["The sales tax is 7%.", 2], ["What is the total cost, in dollars?", 1], ["80 + 0.07(80) = c", 3], ["c = 85.60, a little over 80", 4]] },
  { title: "Set-up only", segs: [["A rental costs $5 plus $2 per extra day.", 2], ["Mia spent $19 in all.", 2], ["Which equation gives the extra days, d?", 1], ["5 + 2d = 19", 3], ["d = 7 matches the story: 5 + 14 = 19", 4]] }
];
const tagsInit: Tags = { t: [0, 0, 0, 0, 0] };
const tagged = (m: number, s: Tags) => STORIES[m]!.segs.every(([, want], i) => s.t[i] === want);

export const u0m3 = defineLab<Tags>({
  id: "U0.M3",
  title: "Word-Problem Dissector",
  skillId: "U0.S3",
  custom: <Try inputs={[["Fixed amount", 14], ["Rate per week", 3], ["Target", 41]]} fn={(a, b, t) => (b === 0 ? "The rate cannot be 0." : `${a} + ${b}w = ${t} gives w = ${fmt((t - a) / b)} weeks`)} />,
  missions: three((m) => ({
    prompt: `Story ${m + 1} (${STORIES[m]!.title}): tag each line as Ask (what is wanted), Pull (a given number), Build (the equation) or Check (the answer against the story).`,
    init: tagsInit,
    done: (s: Tags) => tagged(m, s),
    solve: { t: STORIES[m]!.segs.map(([, want]) => want) }
  })),
  view: ({ s, set, m }) => {
    const st = STORIES[m]!;
    return {
      stage: (
        <g>
          <Txt x={340} y={30} size={14} weight={700}>{st.title}</Txt>
          {st.segs.map(([text], i) => {
            const tag = s.t[i] as number;
            const wrong = tag !== 0 && tag !== st.segs[i]![1];
            return (
              <g key={i}>
                <circle cx={52} cy={78 + i * 44} r={14} fill={tag === 0 ? "var(--bg-card)" : wrong ? TONE.error : TONE.primary} stroke={wrong ? TONE.error : TONE.axis} stroke-width={2} />
                <Txt x={52} y={83 + i * 44} size={13} weight={700} tone={tag === 0 ? "var(--text-muted)" : "var(--bg-card)"}>{GLYPH[tag]!}</Txt>
                <Txt x={78} y={83 + i * 44} size={14} anchor="start">{text}</Txt>
                <Txt x={636} y={83 + i * 44} size={11} anchor="end" tone={wrong ? TONE.error : "var(--text-muted)"}>{TAGS[tag]!}{wrong ? " (not quite)" : ""}</Txt>
              </g>
            );
          })}
        </g>
      ),
      controls: st.segs.map(([text], i) => (
        <Btn key={i} active={(s.t[i] as number) !== 0} label={`Line ${i + 1}: ${text}. Tag: ${TAGS[s.t[i] as number]}. Press to change.`} on={() => set({ t: s.t.map((v, j) => (j === i ? (v + 1) % TAGS.length : v)) })}>
          Line {i + 1}: {TAGS[s.t[i] as number]}
        </Btn>
      )),
      takeaway: tagged(m, s) ? "Every line has its job: Ask names the target, Pull lists the givens, Build links them, Check tests the answer against the story." : "Press a line's button to cycle its tag. The Ask line is the last question of the story, and the Check line tests the answer."
    };
  }
});

export const U0_LABS: DefinedLab[] = [u0m1, u0m2, u0m3];
