/** Prealgebra Unit 5 Micro-Labs: U5.M0 (Number-Line Grapher), U5.M1 (Why the Sign Flips), U5.M2 (Overlap vs. Either AND/OR). */
import { Btn, Dot, NumberLineBase, Slider, TONE, Try, Txt, defineLab, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const GRAPH_GIVENS = ["x ≥ −2", "3 > x", "−4 ≥ x"] as const;

const U5_M0 = defineLab<{ boundary: number; open: boolean; dir: "left" | "right" }>({
  id: "U5.M0",
  skillId: "U5.S1",
  title: "Number-Line Grapher",
  missions: [
    {
      prompt: r`Predict the graph of $x \ge -2$: the dot and the shading. Then build it and compare the inequality above the line.`,
      init: { boundary: 0, open: true, dir: "left" },
      done: (s) => s.boundary === -2 && !s.open && s.dir === "right",
      solve: { boundary: -2, open: false, dir: "right" },
      predict: [
        pick("The dot at $-2$ is", ["open ○", r`$\ge$ includes $-2$ itself, so the dot is filled in.`], ["closed ●"]),
        pick("Shade to the", ["left ←", r`Greater numbers are to the right.`], ["right →"])
      ]
    },
    {
      prompt: r`The variable is on the right in $3 > x$. Predict how it reads with $x$ first, and its graph. Then build it to check.`,
      init: { boundary: 3, open: false, dir: "right" },
      done: (s) => s.boundary === 3 && s.open && s.dir === "left",
      solve: { boundary: 3, open: true, dir: "left" },
      predict: [
        pick("With $x$ first:", ["$x < 3$"], ["$x > 3$", r`Swapping the sides turns the symbol around. $3$ is the greater one, so $x$ is less.`]),
        pick("The dot at $3$ is", ["open ○"], ["closed ●", r`$3 > x$ does not include $3$ itself.`]),
        pick("Shade to the", ["left ←"], ["right →", r`$x$ is less than $3$, and smaller numbers are to the left.`])
      ]
    },
    {
      prompt: r`Predict how $-4 \ge x$ reads with $x$ first, and its graph. Then build it to check.`,
      init: { boundary: 0, open: true, dir: "right" },
      done: (s) => s.boundary === -4 && !s.open && s.dir === "left",
      solve: { boundary: -4, open: false, dir: "left" },
      predict: [
        pick("With $x$ first:", [r`$x \ge -4$`, r`Swapping the sides turns the symbol around. $-4$ is the greater one, so $x$ is less than or equal to it.`], [r`$x \le -4$`]),
        pick("The dot at $-4$ is", ["open ○", r`$\ge$ includes $-4$ itself, so the dot is filled in.`], ["closed ●"]),
        pick("Shade to the", ["left ←"], ["right →", r`$x$ is at most $-4$, and smaller numbers are to the left.`])
      ]
    }
  ],
  custom: <Try inputs={[["Custom boundary", -3]]} fn={(b) => `Variable-first: x ≤ ${b} means the same set as ${b} ≥ x`} />,
  view: ({ s, set, m, known }) => {
    const X = (v: number) => 50 + ((v + 8) / 16) * 580;
    const bx = X(s.boundary);
    const sym = s.dir === "right" ? (s.open ? ">" : "≥") : s.open ? "<" : "≤";
    return {
      stage: (
        <g>
          <Txt x={340} y={56} size={20} weight={700} tone={TONE.primary}>{known ? `Your graph: x ${sym} ${s.boundary}` : `Graph ${GRAPH_GIVENS[m]}`}</Txt>
          <NumberLineBase min={-8} max={8} step={2} y={170} />
          {known ? <line x1={bx} y1={170} x2={s.dir === "right" ? 638 : 42} y2={170} stroke={TONE.secondary} stroke-width={5} /> : null}
          {known ? <Dot x={bx} y={170} tone={TONE.secondary} open={s.open} r={7} label={String(s.boundary)} dy={-18} dx={0} /> : null}
          <Txt x={340} y={262} size={12} tone="var(--text-muted)">Rewrite variable-first before shading so the arrow direction never tricks you.</Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Boundary" min={-8} max={8} value={s.boundary} on={(boundary) => set({ boundary })} />
          <Btn active={s.open} on={() => set({ open: true })}>Open ○ (&lt; / &gt;)</Btn>
          <Btn active={!s.open} on={() => set({ open: false })}>Closed ● (≤ / ≥)</Btn>
          <Btn active={s.dir === "left"} on={() => set({ dir: "left" })}>Shade Left ←</Btn>
          <Btn active={s.dir === "right"} on={() => set({ dir: "right" })}>Shade Right →</Btn>
        </div>
      ),
      takeaway: r`Graphing $x ${sym === "≤" ? "\\le" : sym === "≥" ? "\\ge" : sym} ${s.boundary}$: ${s.open ? "open circle (excluded)" : "closed dot (included)"}, shaded ${s.dir}.`
    };
  }
});

const U5_M1 = defineLab<{ a: number; b: number; mult: number }>({
  id: "U5.M1",
  skillId: "U5.S2",
  title: "Why the Sign Flips",
  missions: [
    {
      prompt: r`Start with $2 < 5$ and multiply both sides by $-1$. Predict the symbol that makes the new statement true. Then multiply to check.`,
      init: { a: 2, b: 5, mult: 1 },
      done: (s) => s.mult === -1,
      solve: { mult: -1 },
      predict: [
        pick(
          r`$-2 \;\square\; -5$`,
          ["$<$", r`$-2$ lands to the right of $-5$ on the number line, so it is greater.`],
          ["$>$"],
          ["$=$", r`They are different points on the number line.`]
        )
      ]
    },
    {
      prompt: r`Multiply both sides of $2 < 5$ by $-2$. Predict the new statement, then multiply to check.`,
      init: { a: 2, b: 5, mult: 1 },
      done: (s) => s.mult === -2,
      solve: { mult: -2 },
      predict: [
        pick(
          "The new statement is",
          ["$-4 < -10$", r`The products are right, but $-4$ is to the right of $-10$.`],
          ["$-4 < 10$", r`Both sides get multiplied by $-2$, so both become negative.`],
          ["$-4 > -10$"],
          ["$4 < 10$", r`That multiplies by $2$, not $-2$.`]
        )
      ]
    },
    {
      prompt: r`Multiply both sides of $-3 < 1$ by $+2$. Predict the new statement, then multiply to check.`,
      init: { a: -3, b: 1, mult: -1 },
      done: (s) => s.a === -3 && s.mult === 2,
      solve: { a: -3, b: 1, mult: 2 },
      show: { mult: 1 },
      predict: [
        pick(
          "The new statement is",
          ["$-6 < 2$"],
          ["$-6 > 2$", r`The sign flips when the number you multiply by is negative. Here it is $+2$.`],
          ["$6 > 2$", r`$-3$ times $+2$ is still negative.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom left", 4], ["Custom right", 7], ["Custom factor", -3]]} fn={(a, b, k) => `${a * k} ${a * k < b * k ? "<" : a * k > b * k ? ">" : "="} ${b * k}`} />,
  view: ({ s, set, known }) => {
    const na = s.a * s.mult;
    const nb = s.b * s.mult;
    const clamp = (v: number) => Math.max(-12, Math.min(12, v));
    const X = (v: number) => 50 + ((clamp(v) + 12) / 24) * 580;
    const flipped = s.mult < 0;
    const rel = na < nb ? "<" : na > nb ? ">" : "=";
    return {
      stage: (
        <g>
          <Txt x={340} y={48} size={18} weight={700} tone={flipped ? TONE.error : TONE.secondary}>
            {!known ? `${s.a} < ${s.b}` : `Original: ${s.a} < ${s.b}    →    ×(${s.mult}):    ${na} ${rel} ${nb}${flipped ? "  (FLIPPED!)" : "  (same direction)"}`}
          </Txt>
          <NumberLineBase min={-12} max={12} step={2} y={176} />
          <Dot x={X(na)} y={176} tone={TONE.primary} label={String(na)} dy={-18} dx={0} />
          <Dot x={X(nb)} y={176} tone={TONE.error} label={String(nb)} dy={-38} dx={0} />
          <Txt x={340} y={266} size={12} tone="var(--text-muted)">
            {!known ? "Where will each point land?" : flipped ? "Multiplying by a negative reflects the entire number line across 0, reversing left and right." : "Multiplying by a positive scales distance without reflecting across 0."}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          {[-2, -1, 1, 2].map((k) => (
            <Btn key={k} active={s.mult === k} on={() => set({ mult: k })}>
              {`Multiply by ${k > 0 ? `+${k}` : k}`}
            </Btn>
          ))}
        </div>
      ),
      takeaway: flipped
        ? r`Multiplying by $${s.mult} < 0$ reflects across $0$, flipping $<$ to $>$ ($${na} > ${nb}$).`
        : r`Multiplying by $${s.mult} > 0$ keeps order unchanged ($${na} < ${nb}$).`
    };
  }
});

const COMPOUND_GIVENS = ["x ≥ −3  AND  x ≤ 4", "x ≤ −3  OR  x ≥ 4", "x ≥ −5  AND  x ≤ 1"] as const;

const U5_M2 = defineLab<{ mode: "AND" | "OR"; lo: number; hi: number }>({
  id: "U5.M2",
  skillId: "U5.S4",
  title: "Overlap vs. Either (AND / OR)",
  missions: [
    {
      prompt: r`$x \ge -3$ AND $x \le 4$. Predict which numbers satisfy both, and whether $6$ does. Then choose the mode and endpoints to check.`,
      init: { mode: "OR", lo: -2, hi: 3 },
      done: (s) => s.mode === "AND" && s.lo === -3 && s.hi === 4,
      solve: { mode: "AND", lo: -3, hi: 4 },
      predict: [
        pick(
          "The graph is",
          ["two outer tails", r`A number in a tail satisfies only one of the inequalities. AND needs both.`],
          ["the part from $-3$ to $4$"],
          ["the whole line", r`Every number satisfies at least one, but AND needs both.`]
        ),
        pick("Is $6$ a solution?", ["yes", r`$6 \ge -3$ is true, but $6 \le 4$ is false. AND needs both.`], ["no"])
      ]
    },
    {
      prompt: r`$x \le -3$ OR $x \ge 4$. Predict the graph, and whether $0$ is a solution. Then set it up to check.`,
      init: { mode: "AND", lo: -3, hi: 4 },
      done: (s) => s.mode === "OR" && s.lo === -3 && s.hi === 4,
      solve: { mode: "OR", lo: -3, hi: 4 },
      predict: [
        pick(
          "The graph is",
          ["two outer tails"],
          ["the part from $-3$ to $4$", r`Numbers between $-3$ and $4$ satisfy neither inequality.`],
          ["the whole line", r`The numbers between $-3$ and $4$ are missing. They satisfy neither inequality.`]
        ),
        pick("Is $0$ a solution?", ["yes", r`$0 \le -3$ and $0 \ge 4$ are both false. OR needs at least one.`], ["no"])
      ]
    },
    {
      prompt: r`$x \ge -5$ AND $x \le 1$. Predict how many integers satisfy both. Then graph it and count to check.`,
      init: { mode: "OR", lo: -3, hi: 4 },
      done: (s) => s.mode === "AND" && s.lo === -5 && s.hi === 1,
      solve: { mode: "AND", lo: -5, hi: 1 },
      predict: [
        pick(
          "Integers that satisfy both:",
          ["$5$", r`Both endpoints count too, because $\ge$ and $\le$ include them.`],
          ["$6$", r`$1 - (-5) = 6$ counts the steps between the ends. The numbers are one more than the steps.`],
          ["$7$"],
          ["all of them", r`A number such as $3$ satisfies only one of the inequalities. AND needs both.`]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom test x", 5], ["Custom low", -1], ["Custom high", 6]]} fn={(x, lo, hi) => `AND (${lo}≤x≤${hi}): ${x >= lo && x <= hi ? "TRUE" : "false"} | OR (x≤${lo} or x≥${hi}): ${x <= lo || x >= hi ? "TRUE" : "false"}`} />,
  view: ({ s, set, m, known }) => {
    const X = (v: number) => 50 + ((v + 8) / 16) * 580;
    return {
      stage: (
        <g>
          <Txt x={340} y={54} size={18} weight={700} tone={TONE.primary}>
            {!known ? COMPOUND_GIVENS[m] : s.mode === "AND" ? `AND (Overlap):  ${s.lo} ≤ x ≤ ${s.hi}` : `OR (Either tail):  x ≤ ${s.lo}  or  x ≥ ${s.hi}`}
          </Txt>
          <NumberLineBase min={-8} max={8} step={2} y={175} />
          {!known ? null : s.mode === "AND" ? (
            <line x1={X(s.lo)} y1={175} x2={X(s.hi)} y2={175} stroke={TONE.secondary} stroke-width={6} />
          ) : (
            <g>
              <line x1={42} y1={175} x2={X(s.lo)} y2={175} stroke={TONE.error} stroke-width={6} />
              <line x1={X(s.hi)} y1={175} x2={638} y2={175} stroke={TONE.error} stroke-width={6} />
            </g>
          )}
          {known ? <Dot x={X(s.lo)} y={175} tone={s.mode === "AND" ? TONE.secondary : TONE.error} label={String(s.lo)} dy={-18} dx={0} /> : null}
          {known ? <Dot x={X(s.hi)} y={175} tone={s.mode === "AND" ? TONE.secondary : TONE.error} label={String(s.hi)} dy={-18} dx={0} /> : null}
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.mode === "AND"} on={() => set({ mode: "AND" })}>AND (both)</Btn>
          <Btn active={s.mode === "OR"} on={() => set({ mode: "OR" })}>OR (either)</Btn>
          <Slider label="Low endpoint" min={-7} max={s.hi - 1} value={s.lo} on={(lo) => set({ lo })} />
          <Slider label="High endpoint" min={s.lo + 1} max={7} value={s.hi} on={(hi) => set({ hi })} />
        </div>
      ),
      takeaway:
        s.mode === "AND"
          ? r`AND keeps only the overlap between $${s.lo}$ and $${s.hi}$: $${s.lo} \le x \le ${s.hi}$.`
          : r`OR keeps either outer tail: $x \le ${s.lo}$ or $x \ge ${s.hi}$.`
    };
  }
});

export const U5_LABS: DefinedLab[] = [U5_M0, U5_M1, U5_M2];
