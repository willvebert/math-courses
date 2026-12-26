/** Unit 3 proof questions: 3.3 Writing Proofs About Lines & Angles. */
import type { Stimulus, VisualSpec } from "@vdm/contracts";
import type { Rng } from "@vdm/math-kernel";
import type { Cand, QuestionType, Step } from "./kit.ts";
import { CONVERSE, REASON, TEMPLATES, backing, because, key, makeFamily, mismatch, reasonPool, reorder, say, statementPool, supports, toProof, type Fact, type Family, type Line } from "./proofs.ts";

type Made = ReturnType<typeof makeFamily>;
const facts = (list: readonly Line[]): Fact[] => list.map((x) => x.fact);
const givenProve = (f: Family): string => `*Given:* ${f.givens.map(say).join("; ")}\n\n*Prove:* ${say(f.prove)}`;
const stimulus = (f: Made): Omit<Stimulus, "lineNumbers"> => ({ id: `proof-${f.id}`, type: "figure", title: "", body: givenProve(f), visual: f.figure });
const table = (rows: string[][]): VisualSpec => ({ type: "table", headers: ["Line", "Statement", "Reason"], rows });
const proofTable = (list: readonly Line[], hide?: { line: number; part: "statement" | "reason" }): VisualSpec =>
  table(list.map((x, i) => [String(i + 1), hide?.line === i && hide.part === "statement" ? "?" : say(x.fact), hide?.line === i && hide.part === "reason" ? "?" : REASON[x.reason]]));
const anyFamily = (rng: Rng, ok: (f: Made) => boolean = () => true): Made => {
  for (let i = 0; i < 100; i++) { const f = makeFamily(rng, rng.pick(TEMPLATES)); if (ok(f)) return f; }
  return makeFamily(rng, TEMPLATES[0]!);
};
const listFacts = (list: readonly Fact[]): string => { const t = list.map(say); return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`; };
const proves = (f: Family): string => `The proof shows that ${say(f.prove)}.`;

const missingReason: QuestionType = {
  name: "missing_reason", level: 1, weight: 3, drill: true,
  make(rng) {
    const f = anyFamily(rng);
    const list = reorder(rng, f);
    const at = rng.pick(list.flatMap((x, i) => (x.reason === "given" ? [] : [i])));
    const line = list[at]!;
    const above = facts(list.slice(0, at));
    const never = reasonPool(f).filter((r) => r !== line.reason && !backing(f.scene, r, line.fact, above));
    const beside = CONVERSE[line.reason];
    const wrong = [...(beside && never.includes(beside) ? [beside] : []), ...rng.shuffle(never.filter((r) => r !== beside))].slice(0, 3);
    return {
      prompt: `${proves(f)} Which reason completes line ${at + 1}?`,
      stimulus: stimulus(f),
      visual: proofTable(list, { line: at, part: "reason" }),
      answer: { k: "choice", choices: [{ text: REASON[line.reason], right: true }, ...wrong.map((r): Cand => { const m = mismatch(f, { fact: line.fact, reason: r }, above); return { text: REASON[r], tag: m.tag, why: m.why }; })] },
      hints: [`Read the statement on line ${at + 1}. Is it about two angles or about two lines?`, "Find the lines above it that lead to this statement. Then ask what kind of fact connects them."],
      steps: [
        { annotation: `Line ${at + 1} says that ${say(line.fact)}.` },
        { annotation: because(f.scene, line, above) }
      ]
    };
  }
};

const missingStatement: QuestionType = {
  name: "missing_statement", level: 2, weight: 3, drill: true,
  make(rng) {
    // The last line repeats what the proof shows, so it is never the missing one.
    const f = anyFamily(rng);
    const list = reorder(rng, f);
    const at = rng.pick(list.flatMap((x, i) => (x.reason === "given" || i === list.length - 1 ? [] : [i])));
    const line = list[at]!;
    const above = facts(list.slice(0, at));
    const pool = rng.shuffle(statementPool(f).filter((x) => key(x) !== key(line.fact) && !backing(f.scene, line.reason, x, above)));
    // A statement already on the lines above would be easy to rule out, so those are used last.
    const wrong = [...pool.filter((x) => !above.some((a) => key(a) === key(x))), ...pool.filter((x) => above.some((a) => key(a) === key(x)))].slice(0, 3);
    return {
      prompt: `${proves(f)} Which statement belongs on line ${at + 1}?`,
      stimulus: stimulus(f),
      visual: proofTable(list, { line: at, part: "statement" }),
      answer: { k: "choice", choices: [{ text: say(line.fact), right: true }, ...wrong.map((x): Cand => { const m = mismatch(f, { fact: x, reason: line.reason }, above); return { text: say(x), tag: m.tag, why: m.why }; })] },
      hints: [`The reason on line ${at + 1} is the ${REASON[line.reason]}. What kind of statement can it show?`, "Use only the figure and the lines above. Then check that the next lines need the statement you chose."],
      steps: [
        { annotation: `The reason on line ${at + 1} is the ${REASON[line.reason]}, so the statement must be something that reason can show.` },
        { annotation: because(f.scene, line, above) }
      ]
    };
  }
};

/** One planted mistake: the lines as shown, the line it is on, and why it is wrong. */
export interface Planted { list: Line[]; at: number; why: string; fix: string; tag: string }
export function plantError(rng: Rng, f: Family): Planted {
  const list = reorder(rng, f);
  const derived = list.flatMap((x, i) => (x.reason === "given" ? [] : [i]));
  const kind = rng.int(0, 9);
  if (kind < 4) {
    // Circular: the reason would need the statement that is being proved.
    const spots = derived.flatMap((i) => (i === list.length - 1 ? [] : reasonPool(f).flatMap((r) => { const s = supports(f.scene, r, list[i]!.fact); return s.length > 0 && s.every((n) => n.some((y) => key(y) === key(f.prove))) ? [{ i, r }] : []; })));
    if (spots.length > 0) {
      const { i, r } = rng.pick(spots);
      return { list: list.map((x, k) => (k === i ? { ...x, reason: r } : x)), at: i, tag: "circular_reasoning", why: `Line ${i + 1} uses the ${REASON[r]}. That reason would need ${say(f.prove)}, which is what the proof is trying to show.`, fix: because(f.scene, list[i]!, facts(list.slice(0, i))) };
    }
  }
  if (kind >= 5) {
    // Too early: a line comes before a fact that it needs.
    const spots = derived.flatMap((i) => { const n = i === list.length - 1 ? [] : (backing(f.scene, list[i]!.reason, list[i]!.fact, facts(list.slice(0, i))) ?? []); const last = Math.max(-1, ...n.map((y) => list.findIndex((x) => key(x.fact) === key(y)))); return last >= 0 && list[last]!.reason === "given" ? [{ i, last }] : []; });
    if (spots.length > 0) {
      const { i, last } = rng.pick(spots);
      const moved = [...list.slice(0, last), list[i]!, ...list.slice(last, i), ...list.slice(i + 1)];
      return { list: moved, at: last, tag: "used_before_shown", why: `Line ${last + 1} uses the ${REASON[list[i]!.reason]}, which needs ${say(list[last]!.fact)}. No line above says that yet.`, fix: `Write ${say(list[last]!.fact)} first. ${because(f.scene, list[i]!, facts(list.slice(0, i)))}` };
    }
  }
  const i = rng.pick(derived);
  const line = list[i]!;
  const never = reasonPool(f).filter((r) => supports(f.scene, r, line.fact).length === 0);
  const beside = CONVERSE[line.reason];
  const r = beside && never.includes(beside) && rng.int(0, 1) ? beside : rng.pick(never);
  const m = mismatch(f, { fact: line.fact, reason: r }, facts(list.slice(0, i)));
  return { list: list.map((x, k) => (k === i ? { ...x, reason: r } : x)), at: i, tag: m.tag, why: `Line ${i + 1} gives the ${REASON[r]}. ${m.why}`, fix: because(f.scene, line, facts(list.slice(0, i))) };
}

const errorLine: QuestionType = {
  name: "error_line", level: 2, weight: 3, drill: true,
  make(rng) {
    const f = anyFamily(rng);
    const p = plantError(rng, f);
    const spare = rng.shuffle(p.list.map((_, i) => i).filter((i) => i !== p.at)).slice(0, 3);
    const shown = [p.at, ...spare].sort((a, b) => a - b);
    return {
      prompt: `From ${listFacts(f.givens)}, this proof should show that ${say(f.prove)}. Which line has the error?`,
      stimulus: stimulus(f),
      visual: proofTable(p.list),
      answer: { k: "choice", ordered: true, choices: shown.map((i): Cand => (i === p.at ? { text: `Line ${i + 1}`, right: true } : { text: `Line ${i + 1}`, tag: "wrong_line_chosen", why: `Line ${i + 1} is right. ${because(f.scene, p.list[i]!, facts(p.list.slice(0, i)))}` })) },
      hints: ["Take one line at a time. Ask: does this reason fit this statement, and are the facts it needs on the lines above?", "Watch for three things: a reason that does not fit, a fact used too early, and a reason that needs the statement being proved."],
      steps: [{ annotation: p.why }, { annotation: `The right version: ${p.fix}` }]
    };
  }
};

const buildProof: QuestionType = {
  name: "build_proof", level: 3, weight: 2, drill: false,
  make(rng) {
    const f = anyFamily(rng);
    const steps: Step[] = f.path.map((x, i) => ({ annotation: `Line ${i + 1}. ${because(f.scene, x, facts(f.path.slice(0, i)))}` }));
    return {
      prompt: `Build the proof that ${say(f.prove)}. Choose each statement and its reason.`,
      visual: f.figure,
      answer: { k: "proof", proof: toProof(rng, f) },
      hints: [f.plan, `The last line is ${say(f.prove)}. Ask which reason could end that way, and what it would need on the lines above.`],
      steps
    };
  }
};

export const S33: readonly QuestionType[] = [missingReason, missingStatement, errorLine, buildProof];
