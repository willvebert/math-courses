/** Prealgebra Unit 3 Micro-Labs: U3.M1 (Group Matching Terms) & U3.M2 (Box Multiplier). */
import { Btn, Slider, TONE, Try, Txt, defineLab, pick, type DefinedLab } from "./kit.tsx";

const r = String.raw;

const U3_M1 = defineLab<{ grouped: boolean; combined: boolean; xTerms: [number, number]; cTerms: [number, number] }>({
  id: "U3.M1",
  skillId: "U3.S2",
  title: "Group Matching Terms",
  missions: [
    {
      prompt: r`Predict the simplified form of $3x - 5 + 2x + 9$. Then sort the like terms, keeping every sign attached, and combine to check.`,
      init: { grouped: false, combined: false, xTerms: [3, 2], cTerms: [-5, 9] },
      done: (s) => s.grouped && s.combined,
      solve: { grouped: true, combined: true },
      predict: [
        pick(
          "It simplifies to",
          ["$5x + 14$", r`The $5$ is subtracted, so the constants are $-5 + 9$.`],
          ["$9x$", r`$5x$ and $4$ are unlike terms, so they cannot merge.`],
          ["$5x + 4$"],
          ["$5x - 4$", r`$-5 + 9$ is positive.`]
        )
      ]
    },
    {
      prompt: r`Predict the simplified form of $-4x + 7 - 3x - 2$. Then sort and combine to check.`,
      init: { grouped: false, combined: false, xTerms: [-4, -3], cTerms: [7, -2] },
      done: (s) => s.grouped && s.combined,
      solve: { grouped: true, combined: true },
      predict: [
        pick(
          "It simplifies to",
          ["$-7x + 5$"],
          ["$-x + 5$", r`The $3x$ is subtracted, so the $x$-terms are $-4x - 3x$.`],
          ["$-7x + 9$", r`The $2$ is subtracted, so the constants are $7 - 2$.`],
          ["$-2x$", r`$-7x$ and $5$ are unlike terms, so they cannot merge.`]
        )
      ]
    },
    {
      prompt: r`Predict the simplified form of $6x - 8 - 6x + 5$. Then sort and combine to check.`,
      init: { grouped: false, combined: false, xTerms: [6, -6], cTerms: [-8, 5] },
      done: (s) => s.grouped && s.combined,
      solve: { grouped: true, combined: true },
      predict: [
        pick(
          "It simplifies to",
          ["$12x - 3$", r`The second $6x$ is subtracted, so the $x$-terms are $6x - 6x$.`],
          ["$x - 3$", r`$6x - 6x$ is $0$, not $x$.`],
          ["$-13$", r`The $5$ is added, so the constants are $-8 + 5$.`],
          ["$-3$"]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom x1", 5], ["Custom x2", -8]]} fn={(a, b) => `${a}x + (${b}x) = ${a + b}x`} />,
  view: ({ s, set }) => {
    const xSum = s.xTerms[0] + s.xTerms[1];
    const cSum = s.cTerms[0] + s.cTerms[1];
    const fmtT = (n: number, suffix: string, first = false) => `${n >= 0 ? (first ? "" : "+ ") : "− "}${Math.abs(n)}${suffix}`;
    const raw = `${fmtT(s.xTerms[0], "x", true)} ${fmtT(s.cTerms[0], "")} ${fmtT(s.xTerms[1], "x")} ${fmtT(s.cTerms[1], "")}`;
    const res = xSum === 0 ? String(cSum) : cSum === 0 ? `${xSum}x` : `${xSum}x ${cSum > 0 ? `+ ${cSum}` : `− ${Math.abs(cSum)}`}`;
    return {
      stage: (
        <g>
          <Txt x={340} y={42} size={17} weight={700}>{raw}</Txt>
          {!s.grouped ? (
            <g>
              {[
                { label: `${s.xTerms[0]}x`, tone: TONE.primary, x: 155 },
                { label: `${s.cTerms[0] >= 0 ? `+${s.cTerms[0]}` : s.cTerms[0]}`, tone: TONE.secondary, x: 278 },
                { label: `${s.xTerms[1] >= 0 ? `+${s.xTerms[1]}` : s.xTerms[1]}x`, tone: TONE.primary, x: 401 },
                { label: `${s.cTerms[1] >= 0 ? `+${s.cTerms[1]}` : s.cTerms[1]}`, tone: TONE.secondary, x: 524 }
              ].map((t, i) => (
                <g key={i}>
                  <rect x={t.x - 48} y={115} width={96} height={46} rx={8} fill={t.tone} fill-opacity={0.14} stroke={t.tone} stroke-width={2} />
                  <Txt x={t.x} y={144} size={16} weight={700} tone={t.tone}>{t.label}</Txt>
                </g>
              ))}
            </g>
          ) : (
            <g>
              <rect x={110} y={96} width={205} height={110} rx={10} fill={TONE.primary} fill-opacity={0.1} stroke={TONE.primary} stroke-width={2} />
              <Txt x={212} y={120} size={12} weight={700} tone={TONE.primary}>x-terms bin</Txt>
              <Txt x={212} y={156} size={17} weight={700} tone={TONE.primary}>
                {s.combined ? `${xSum}x` : `${s.xTerms[0]}x  and  ${s.xTerms[1] >= 0 ? `+${s.xTerms[1]}` : s.xTerms[1]}x`}
              </Txt>
              <rect x={365} y={96} width={205} height={110} rx={10} fill={TONE.secondary} fill-opacity={0.1} stroke={TONE.secondary} stroke-width={2} />
              <Txt x={467} y={120} size={12} weight={700} tone={TONE.secondary}>Constants bin</Txt>
              <Txt x={467} y={156} size={17} weight={700} tone={TONE.secondary}>
                {s.combined ? String(cSum) : `${s.cTerms[0]}  and  ${s.cTerms[1] >= 0 ? `+${s.cTerms[1]}` : s.cTerms[1]}`}
              </Txt>
            </g>
          )}
          <Txt x={340} y={266} size={16} weight={700} tone={s.combined ? TONE.secondary : "var(--text-muted)"}>
            {s.combined ? `Simplified: ${res} (stop here — unlike terms cannot merge!)` : "Keep the sign directly in front of each term glued to it."}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Btn active={s.grouped} on={() => set({ grouped: true })}>1. Sort Like Terms</Btn>
          <Btn active={s.combined} on={() => set({ grouped: true, combined: true })}>2. Combine Bins</Btn>
        </div>
      ),
      takeaway: s.combined ? r`Combined matching bins: $${res}$. Stop — $x$-terms and constants never merge.` : r`Every sign travels with the term directly to its right.`
    };
  }
});

const U3_M2 = defineLab<{ front: number; k: number; a: number; b: number; distributed: boolean }>({
  id: "U3.M2",
  skillId: "U3.S3",
  title: "Box Multiplier",
  missions: [
    {
      prompt: r`Predict $-3(2x - 5)$ after distributing. Then distribute into both boxes to check.`,
      init: { front: 0, k: -3, a: 2, b: -5, distributed: false },
      done: (s) => s.k === -3 && s.distributed,
      solve: { k: -3, distributed: true },
      predict: [
        pick(
          "$-3(2x - 5) =$",
          ["$-6x - 15$", r`$-3$ times $-5$ is positive.`],
          ["$-6x - 5$", r`The $-3$ multiplies both inside terms, including the $-5$.`],
          ["$-6x + 15$"],
          ["$6x - 15$", r`$-3$ times $2x$ is negative, and $-3$ times $-5$ is positive.`]
        )
      ]
    },
    {
      prompt: r`Predict the simplified form of $7 - 2(x - 4)$. Then distribute to check.`,
      init: { front: 7, k: -2, a: 1, b: -4, distributed: false },
      done: (s) => s.front === 7 && s.k === -2 && s.distributed,
      solve: { front: 7, k: -2, distributed: true },
      predict: [
        pick(
          "$7 - 2(x - 4) =$",
          ["$5x - 20$", r`That does $7 - 2$ first. The $2$ is multiplying, so distribute $-2$ before combining with $7$.`],
          ["$-2x + 15$"],
          ["$-2x - 1$", r`$-2$ times $-4$ is $+8$, so the constants are $7 + 8$.`],
          ["$-2x + 3$", r`The $-2$ also multiplies the $-4$.`]
        )
      ]
    },
    {
      prompt: r`$4(2x - 3) = 8x - 12$. Predict what happens when the outside number changes to $-4$. Then set $k = -4$ and distribute to check.`,
      init: { front: 0, k: 4, a: 2, b: -3, distributed: false },
      done: (s) => s.k === -4 && s.distributed,
      solve: { k: -4, distributed: true },
      show: { k: -4 },
      predict: [
        pick(
          "$-4(2x - 3) =$",
          ["$-8x - 12$", r`Both signs change, not only the first. $-4$ times $-3$ is positive.`],
          ["$-8x - 3$", r`The $-4$ multiplies both inside terms, including the $-3$.`],
          ["$8x + 12$", r`$-4$ times $2x$ is negative.`],
          ["$-8x + 12$"]
        )
      ]
    }
  ],
  custom: <Try inputs={[["Custom outside k", -5], ["Custom inside b", -6]]} fn={(k, b) => `${k}(x ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`}) = ${k}x ${k * b >= 0 ? `+ ${k * b}` : `− ${Math.abs(k * b)}`}`} />,
  view: ({ s, set, known }) => {
    const p1 = s.k * s.a;
    const p2 = s.k * s.b;
    const finalConst = s.front + p2;
    return {
      stage: (
        <g>
          <Txt x={340} y={36} size={17} weight={700}>
            {`${s.front ? `${s.front} ` : ""}${s.k < 0 ? `− ${Math.abs(s.k)}` : s.front ? `+ ${s.k}` : s.k}(${s.a === 1 ? "" : s.a}x ${s.b >= 0 ? `+ ${s.b}` : `− ${Math.abs(s.b)}`})`}
          </Txt>
          <rect x={190} y={95} width={160} height={82} fill={TONE.primary} fill-opacity={0.14} stroke={TONE.primary} stroke-width={2} />
          <rect x={350} y={95} width={160} height={82} fill={TONE.secondary} fill-opacity={0.14} stroke={TONE.secondary} stroke-width={2} />
          <Txt x={150} y={142} size={18} weight={700} tone={TONE.error}>{s.k}</Txt>
          <Txt x={270} y={82} size={15} weight={700}>{`${s.a === 1 ? "" : s.a}x`}</Txt>
          <Txt x={430} y={82} size={15} weight={700}>{s.b >= 0 ? `+${s.b}` : String(s.b)}</Txt>
          <Txt x={270} y={142} size={18} weight={700} tone={TONE.primary}>{s.distributed ? `${p1}x` : known ? `${s.k} · ${s.a}x` : "?"}</Txt>
          <Txt x={430} y={142} size={18} weight={700} tone={TONE.secondary}>{s.distributed ? (p2 >= 0 ? `+${p2}` : String(p2)) : known ? `${s.k} · (${s.b})` : "?"}</Txt>
          <Txt x={340} y={240} size={15} weight={700} tone={s.distributed ? TONE.secondary : "var(--text-muted)"}>
            {s.distributed
              ? `Result: ${p1}x ${finalConst >= 0 ? `+ ${finalConst}` : `− ${Math.abs(finalConst)}`}${s.front ? `  (after adding front ${s.front})` : ""}`
              : known
                ? "Click Distribute to multiply the signed outside number into BOTH boxes."
                : "What goes in each box?"}
          </Txt>
        </g>
      ),
      controls: (
        <div class="row-wrap">
          <Slider label="Outside multiplier k" min={-5} max={5} value={s.k} on={(k) => set({ k: k === 0 ? -1 : k, distributed: false })} />
          <Btn active={s.distributed} on={() => set({ distributed: true })}>Distribute Into Both Boxes</Btn>
        </div>
      ),
      takeaway: r`Multiply $${s.k}$ into BOTH terms: $${s.k}(${s.a}x) = ${p1}x$ and $${s.k}(${s.b}) = ${p2}$.`
    };
  }
});

export const U3_LABS: DefinedLab[] = [U3_M1, U3_M2];
