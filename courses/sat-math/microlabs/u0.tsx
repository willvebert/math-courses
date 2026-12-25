/** Unit 0 Micro-Labs: SPR box validator, Desmos core hacks (offline sim) and the word-problem X-ray. */
import { gradeGrid } from "../sat-grid-val.ts";
import { fmt, Try, Btn, Sim, Txt, TONE, defineLab, type DefinedLab } from "./kit.tsx";

/* ------------------------------ U0.M1 Bluebook SPR Box Validator ------------------------------ */
interface Spr {
  text: string;
  seen: string[];
}
const SPR_ANSWER = ["3/2", "2/3", "-49/150"] as const;
const SPR_PRESETS = [["1 1/2", "3/2", "1.5"], [".67", ".6667", ".6666", "2/3"], ["-.3266", "-.32667", "-.3267"]] as const;
const SPR_NEED = [["1 1/2"], [".67", ".6667"], ["-.3266"]] as const;
const sprInit: Spr = { text: "", seen: [] };

export const u0m1 = defineLab<Spr>({
  id: "U0.M1",
  title: "Bluebook SPR Box Validator",
  skillId: "U0.S2",
  missions: [
    { prompt: "The answer is $\\frac{3}{2}$. Click **1 1/2** below to test a mixed number and see what the answer box does.", init: sprInit, done: (s) => SPR_NEED[0].every((t) => s.seen.includes(t)), solve: { seen: ["1 1/2"] } },
    { prompt: "The answer is $\\frac{2}{3}$. Compare `.67` with `.6667`: which one fills the box?", init: sprInit, done: (s) => SPR_NEED[1].every((t) => s.seen.includes(t)), solve: { seen: [".67", ".6667"] } },
    { prompt: "The answer is $-0.32\\overline{6}$. Enter `-.3266` and check the six-character limit with a minus sign.", init: sprInit, done: (s) => SPR_NEED[2].every((t) => s.seen.includes(t)), solve: { seen: ["-.3266"] } }
  ],
  view: ({ s, set, m }) => {
    const res = gradeGrid(s.text, SPR_ANSWER[m]!);
    const limit = s.text.startsWith("-") ? 6 : 5;
    const boxes = Array.from({ length: 6 }, (_, i) => i);
    const tone = res.status === "correct" ? TONE.primary : res.status === "incorrect" ? TONE.secondary : TONE.error;
    return {
      stage: (
        <g>
          <Txt x={340} y={36} size={14} weight={700}>Answer box (5 characters, 6 with a minus sign)</Txt>
          {boxes.map((i) => (
            <g key={i}>
              <rect x={95 + i * 82} y={70} width={72} height={86} rx={8} fill="var(--bg-card)" stroke={i < limit ? "var(--svg-axis)" : "var(--svg-grid)"} stroke-width={2} stroke-dasharray={i < limit ? undefined : "5,4"} />
              <Txt x={131 + i * 82} y={126} size={38} weight={700}>{s.text[i] === " " ? "␣" : (s.text[i] ?? "")}</Txt>
            </g>
          ))}
          <Txt x={340} y={200} size={16} weight={700} tone={tone}>{res.status === "correct" ? "Accepted" : res.status === "incorrect" ? "Accepted format, wrong value" : res.status === "needs_format" ? "Rejected: fix the format" : "Not a valid entry"}</Txt>
          <Txt x={340} y={232} size={13}>{res.message.length > 90 ? `${res.message.slice(0, 89)}…` : res.message}</Txt>
          <Txt x={340} y={280} size={12} tone="var(--text-muted)">{`Entered: ${s.text === "" ? "(empty)" : `"${s.text}"`}   Target value: ${SPR_ANSWER[m]}`}</Txt>
        </g>
      ),
      controls: SPR_PRESETS[m]!.map((t) => (
        <Btn key={t} active={s.text === t} on={() => set({ text: t, seen: s.seen.includes(t) ? s.seen : [...s.seen, t] })}>{t}</Btn>
      )),
      takeaway: res.message,
      custom: (
        <label class="row-wrap">
          <span>Type an entry</span>
          <input
            class="input-sm"
            type="text"
            value={s.text}
            aria-label="Type an entry"
            onInput={(e) => {
              const v = (e.currentTarget as HTMLInputElement).value;
              set({ text: v, seen: s.seen.includes(v) ? s.seen : [...s.seen, v] });
            }}
          />
        </label>
      )
    };
  }
});

/* ------------------------------ U0.M2 Desmos Core Hacks (offline sim) ------------------------------ */
interface Core {
  swapped: boolean;
  lhs: boolean;
  rhs: boolean;
  gray: boolean;
  frac: boolean;
  table: boolean;
  pick: number | null;
}
const coreInit: Core = { swapped: false, lhs: false, rhs: false, gray: false, frac: false, table: false, pick: null };
const f2 = (x: number) => 2 * x * x - 3;

export const u0m2 = defineLab<Core>({
  id: "U0.M2",
  title: "Desmos Core Hacks Lab",
  skillId: "U0.S4",
  custom: <Try inputs={[["x", 6]]} fn={(x) => `f(x) = 2x² − 3 = ${2*x*x-3}${2*x*x-3 > 50 ? " (over 50)" : " (not over 50)"}`} />,
  missions: [
    { prompt: "Solve $3p + 7 = 19$ in Desmos. Because Desmos only graphs $x$ and $y$, click **Swap p → x** below to fix the error.", init: coreInit, done: (s) => s.swapped, solve: { swapped: true } },
    { prompt: "Solve $3x + 7 = 18$ by graphing both sides: follow steps 1–4 below to graph $y = 3x + 7$ and $y = 18$, click their gray intersection dot, and switch to an exact fraction.", init: coreInit, done: (s) => s.lhs && s.rhs && s.gray && s.frac, solve: { lhs: true, rhs: true, gray: true, frac: true } },
    { prompt: "For $f(x) = 2x^2 - 3$, click **Gear → Table**, then pick the first whole number $x$ where $f(x) > 50$.", init: coreInit, done: (s) => s.table && s.pick === 6, solve: { table: true, pick: 6 } }
  ],
  view: ({ s, set, m }) => {
    if (m === 0) {
      return {
        stage: Sim({
          window: { x: [-6, 8], y: [-4, 6] },
          lines: [
            {
              text: s.swapped ? "3x + 7 = 19" : "3p + 7 = 19",
              flag: s.swapped ? undefined : "error",
              hint: s.swapped ? "Graphed! Vertical line at x = 4" : "Can't graph 'p' — rename to x"
            }
          ],
          curves: s.swapped ? [{ kind: "vline", x: 4 }] : [],
          points: s.swapped ? [{ x: 4, y: 0, gray: true, label: "(4, 0)" }] : []
        }),
        controls: <Btn active={s.swapped} on={() => set({ swapped: true })}>Swap p → x</Btn>,
        takeaway: s.swapped ? "Desmos draws a vertical line at the solution: $x = 4$. Click the gray dot to read it." : "Desmos shows a red `!` because it only graphs $x$ and $y$. Click **Swap p → x** to fix it."
      };
    }
    if (m === 1) {
      const lines = [
        ...(s.lhs ? [{ text: "y = 3x + 7" }] : []),
        ...(s.rhs ? [{ text: "y = 18", tone: "secondary" }] : [])
      ];
      return {
        stage: Sim({
          window: { x: [-2, 8], y: [-2, 30] },
          lines,
          curves: [...(s.lhs ? [{ kind: "line", m: 3, b: 7 }] : []), ...(s.rhs ? [{ kind: "hline", y: 18, tone: "secondary" }] : [])],
          points: s.lhs && s.rhs ? [{ x: 11 / 3, y: 18, gray: !s.gray, label: s.gray ? undefined : "" }] : [],
          readout: s.gray ? [s.frac ? "(11/3, 18)" : "(3.667, 18)"] : [],
          fractionToggle: s.gray
        }),
        controls: (
          <>
            <Btn active={s.lhs} on={() => set({ lhs: true })}>1. Add y = 3x + 7</Btn>
            <Btn active={s.rhs} on={() => set({ rhs: true })}>2. Add y = 18</Btn>
            <Btn active={s.gray} disabled={!(s.lhs && s.rhs)} on={() => set({ gray: s.lhs && s.rhs })}>3. Click gray dot</Btn>
            <Btn active={s.frac} disabled={!s.gray} on={() => set({ frac: s.gray })}>4. Fraction icon</Btn>
          </>
        ),
        takeaway: s.frac ? "The $x$-coordinate of the intersection is the solution: $x = \\frac{11}{3}$. Use the fraction icon instead of rounding." : "Graph both sides, then click the gray intersection dot to read the $x$-value."
      };
    }
    const rows = [3, 4, 5, 6, 7, 8].map((x) => `${x}   ${f2(x)}`);
    return {
      stage: Sim({
        window: { x: [-3, 9], y: [-10, 130] },
        lines: [{ text: "f(x) = 2x^2 - 3" }],
        curves: [{ kind: "parabola", a: 2, h: 0, k: -3 }],
        readout: s.table ? ["x   f(x)", ...rows] : []
      }),
      controls: (
        <>
          <Btn active={s.table} on={() => set({ table: true })}>1. Gear → Table</Btn>
          {[5, 6, 7].map((x) => (
            <Btn key={x} active={s.pick === x} disabled={!s.table} on={() => set({ pick: s.table ? x : null })}>{`x = ${x}`}</Btn>
          ))}
        </>
      ),
      takeaway: !s.table ? "Click **Gear → Table** first to see the table of values for $f(x)$." : s.pick === null ? "Read down the table until $f(x)$ first goes over $50$, then click that $x$." : s.pick === 6 ? "$f(5) = 47$ is still under $50$, and $f(6) = 69$ is the first value over $50$." : `$f(${s.pick}) = ${f2(s.pick)}$: that is not the first integer past $50$. Check the row before it.`
    };
  }
});

/* ------------------------------ U0.M3 Word-Problem X-Ray & 5-Step Workbench ------------------------------ */
const TAGS = ["Target Lock", "Fixed Anchor b", "Rate/Multiplier m", "Constraint Total", "Unit Trap"] as const;
const PHRASES = [
  { text: "How many months", tag: "Target Lock" },
  { text: "$40 sign-up fee", tag: "Fixed Anchor b" },
  { text: "monthly", tag: "Rate/Multiplier m" },
  { text: "1,500 cents", tag: "Unit Trap" },
  { text: "at most $145", tag: "Constraint Total" }
] as const;
const MODELS = ["40 + 15m ≤ 145", "40 + 1500m ≤ 145", "15 + 40m ≤ 145", "40 + 15m ≥ 145"] as const;
interface XRay {
  tags: Record<number, string>;
  sel: number;
  tested: number[];
  model: number | null;
  sane: boolean;
}
const xInit: XRay = { tags: {}, sel: 0, tested: [], model: null, sane: false };
const allTagged = (s: XRay) => PHRASES.every((p, i) => s.tags[i] === p.tag);

export const u0m3 = defineLab<XRay>({
  id: "U0.M3",
  title: "Word-Problem X-Ray & 5-Step Workbench",
  skillId: "U0.S5",
  custom: <Try inputs={[["months", 7]]} fn={(m) => `Total = 40 + 15(${m}) = ${40+15*m}${40+15*m <= 145 ? " (within $145)" : " (over $145)"}`} />,
  viewBox: "0 0 680 340",
  missions: [
    { prompt: "Click each clue phrase, then click its tag: Target Lock, Fixed Anchor b, Rate/Multiplier m, Constraint Total or Unit Trap.", init: xInit, done: allTagged, solve: { tags: { 0: "Target Lock", 1: "Fixed Anchor b", 2: "Rate/Multiplier m", 3: "Unit Trap", 4: "Constraint Total" } } },
    { prompt: "Test a concrete anchor: try $m=1$ and $m=2$ months and compare the totals before you write any algebra.", init: { ...xInit, tags: { 0: "Target Lock", 1: "Fixed Anchor b", 2: "Rate/Multiplier m", 3: "Unit Trap", 4: "Constraint Total" } }, done: (s) => s.tested.includes(1) && s.tested.includes(2), solve: { tested: [1, 2] } },
    { prompt: "Assemble the model, then run the Step 5 sanity gate on your answer.", init: { ...xInit, tested: [1, 2] }, done: (s) => s.model === 0 && s.sane, solve: { model: 0, sane: true } }
  ],
  view: ({ s, set, m }) => {
    const cur = PHRASES[s.sel]!;
    return {
      stage: (
        <g>
          <Txt x={340} y={26} size={13} tone="var(--text-muted)">A gym charges a $40 sign-up fee and a monthly fee of 1,500 cents.</Txt>
          <Txt x={340} y={46} size={13} tone="var(--text-muted)">Marcus can spend at most $145. How many months can he afford?</Txt>
          {PHRASES.map((p, i) => (
            <g key={p.text}>
              <rect x={30} y={70 + i * 34} width={620} height={28} rx={6} fill="var(--bg-card)" stroke={s.sel === i ? "var(--svg-curve-primary)" : "var(--svg-grid)"} stroke-width={s.sel === i ? 3 : 1.5} />
              <Txt x={44} y={89 + i * 34} anchor="start">{p.text}</Txt>
              <Txt x={636} y={89 + i * 34} anchor="end" weight={700} tone={s.tags[i] === undefined ? "var(--text-muted)" : s.tags[i] === p.tag ? TONE.primary : TONE.error}>{s.tags[i] ?? "untagged"}</Txt>
            </g>
          ))}
          {m === 1 ? (
            <g>
              {[1, 2].map((k, j) => (
                <Txt key={k} x={170 + j * 340} y={270} size={14} weight={s.tested.includes(k) ? 700 : 400}>{s.tested.includes(k) ? `m = ${k}: 40 + 15(${k}) = ${40 + 15 * k}` : `m = ${k}: not tested yet`}</Txt>
              ))}
            </g>
          ) : null}
          {m === 2 ? (
            <g>
              <Txt x={340} y={262} size={14} weight={700}>{s.model === null ? "Choose the model" : `Model: ${MODELS[s.model]}`}</Txt>
              <Txt x={340} y={290} size={13} tone={s.model === 0 ? (s.sane ? TONE.primary : "var(--text-primary)") : "var(--text-muted)"}>{s.model === 0 ? (s.sane ? "m = 7: 40 + 105 = 145 ≤ 145 ✓  whole months, in dollars" : "Solve: 15m ≤ 105, so m ≤ 7") : "Step 5 unlocks once the model reads: fixed + rate × months ≤ total."}</Txt>
            </g>
          ) : null}
        </g>
      ),
      controls:
        m === 0 ? (
          <>
            {PHRASES.map((p, i) => (
              <Btn key={p.text} active={s.sel === i} on={() => set({ sel: i })}>{`${i + 1}. ${p.text}`}</Btn>
            ))}
            {TAGS.map((t) => (
              <Btn key={t} active={s.tags[s.sel] === t} on={() => set({ tags: { ...s.tags, [s.sel]: t } })}>{t}</Btn>
            ))}
          </>
        ) : m === 1 ? (
          [1, 2].map((k) => (
            <Btn key={k} active={s.tested.includes(k)} on={() => set({ tested: s.tested.includes(k) ? s.tested : [...s.tested, k] })}>{`Test m = ${k}`}</Btn>
          ))
        ) : (
          <>
            {MODELS.map((t, i) => (
              <Btn key={t} active={s.model === i} on={() => set({ model: i, sane: false })}>{t}</Btn>
            ))}
            <Btn active={s.sane} disabled={s.model !== 0} on={() => set({ sane: s.model === 0 })}>Run sanity gate</Btn>
          </>
        ),
      takeaway:
        m === 0
          ? s.tags[s.sel] === undefined
            ? `Selected: "${cur.text}". Which role does it play?`
            : s.tags[s.sel] === cur.tag
              ? `"${cur.text}" is the ${cur.tag}.`
              : `Not quite: look at what "${cur.text}" does in the story.`
          : m === 1
            ? "Concrete numbers show the pattern: each month adds the same $15 to the $40 start."
            : s.model === null
              ? "Pick the model that matches the tags: anchor + rate × months, capped by the total."
              : s.model === 0
                ? "Fixed anchor 40, rate 15 per month (1,500 cents), total at most 145."
                : "That swaps a tag or the unit: re-read which clue is the anchor and which is the rate."
    };
  }
});

export const U0_LABS: DefinedLab[] = [u0m1, u0m2, u0m3];
