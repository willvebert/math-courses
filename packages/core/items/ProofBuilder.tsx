/**
 * The proof builder: the student chooses a statement and a reason for each line, in any order that works. Every control
 * is a button (tap, keyboard or screen reader; no dragging). Lines stack on a phone and form two columns on a computer.
 * The checking itself is `gradeProof` / `checkProof` in the math kernel.
 */
import { Fragment } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { ProblemObject, Proof } from "@vdm/contracts";
import { MAX_PROOF_LINES, checkProof, formatProof, parseProof, type LineStatus, type ProofLine } from "@vdm/math-kernel";
import { onChoiceKeys } from "../a11y/focus.ts";
import { RichText } from "../render/RichMath.tsx";
import type { InteractiveProps, PrintProps } from "./types.ts";

type Slot = "statement" | "reason";
const BLANK: ProofLine = { statement: null, reason: null };
/** Always the same number, so a printed test never says how many lines the proof takes. */
const PRINT_LINES = 10;

const statementText = (p: Proof, id: string | null): string => p.statements.find((s) => s.id === id)?.text ?? "";
const reasonText = (p: Proof, id: string | null): string => p.reasons.find((r) => r.id === id)?.text ?? "";

function GivenProve(props: { proof: Proof; print?: boolean }) {
  const { proof } = props;
  return (
    <div class={props.print ? "print-indent" : "proof-facts"}>
      <div>
        <strong>Given:</strong>{" "}
        {proof.givens.map((id, i) => (
          <Fragment key={id}>
            {i === 0 ? "" : i < proof.givens.length - 1 ? ", " : " and "}
            <RichText text={statementText(proof, id)} />
          </Fragment>
        ))}
      </div>
      <div>
        <strong>Prove:</strong> <RichText text={statementText(proof, proof.prove)} />
      </div>
    </div>
  );
}

const MARKS: Record<LineStatus, readonly [string, string]> = {
  supported: ["is-right", "✓ Supported"],
  unsupported: ["is-wrong", "✗ No support from the lines above"],
  unfinished: ["", "Not finished"],
  blank: ["", ""]
};

export function ProofBuilder(props: InteractiveProps) {
  const proof = props.problem.proof!;
  const saved = parseProof(props.value);
  const [rows, setRows] = useState(props.showLineCount ? proof.answer.length : 1);
  const [open, setOpen] = useState<{ line: number; slot: Slot } | null>(null);
  /** The line whose Move and Remove buttons show: the last one the student used. */
  const [active, setActive] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string[] | null>(null);
  const locked = !!props.locked;
  const count = locked ? Math.max(1, saved.length) : Math.min(MAX_PROOF_LINES, Math.max(rows, saved.length));
  const lines = Array.from({ length: count }, (_, i): ProofLine => saved[i] ?? BLANK);

  // After a tap redraws the lines, the focus goes to the control the student needs next.
  useLayoutEffect(() => {
    const targets = focusNext.current;
    focusNext.current = null;
    const el = targets?.map((t) => root.current?.querySelector<HTMLElement>(t)).find((x) => x && !x.hasAttribute("disabled"));
    el?.focus();
  });
  const slotSel = (line: number, slot: Slot) => `[data-slot="${line}-${slot}"]`;
  const listSel = (line: number, slot: Slot) => [`[data-list="${line}-${slot}"] [aria-checked="true"]`, `[data-list="${line}-${slot}"] [role="radio"]`];

  const graded = props.result?.status === "correct" || props.result?.status === "incorrect";
  const check = (graded || props.reveal) && saved.length > 0 ? checkProof(proof, props.value) : null;
  const mark = (i: number): readonly [string, string] => {
    if (!check) return ["", ""];
    const first = check.firstUnsupported;
    // While the student can still fix the proof, only the first problem shows: later lines may depend on it.
    if (!props.reveal && first >= 0 && i > first) return ["", "Not checked yet"];
    if (i === first) return ["is-wrong", "✗ First line without support"];
    return MARKS[check.lines[i] ?? "blank"];
  };

  function show(line: number, slot: Slot) {
    const same = open?.line === line && open.slot === slot;
    setActive(line);
    setOpen(same ? null : { line, slot });
    if (!same) focusNext.current = listSel(line, slot);
  }

  function pick(line: number, slot: Slot, id: string) {
    const next = lines.map((l, i) => (i === line ? { ...l, [slot]: id } : l));
    setRows(count);
    props.onChange(formatProof(next));
    // A new statement goes straight on to its reason.
    const toReason = slot === "statement" && !lines[line]!.reason;
    setOpen(toReason ? { line, slot: "reason" } : null);
    focusNext.current = toReason ? listSel(line, "reason") : [slotSel(line, slot)];
    setSaid("");
  }

  function move(line: number, by: 1 | -1) {
    const to = line + by;
    const next = [...lines];
    [next[line], next[to]] = [next[to]!, next[line]!];
    setRows(count);
    props.onChange(formatProof(next));
    setOpen(null);
    setActive(to);
    focusNext.current = by < 0 ? ['[data-act="up"]', '[data-act="down"]'] : ['[data-act="down"]', '[data-act="up"]'];
    setSaid(`Line ${line + 1} is now line ${to + 1}.`);
  }

  function remove(line: number) {
    const next = lines.filter((_, i) => i !== line);
    setRows(Math.max(1, count - 1));
    props.onChange(formatProof(next));
    setOpen(null);
    setActive(null);
    focusNext.current = [slotSel(Math.min(line, Math.max(0, count - 2)), "statement")];
    setSaid(`Line ${line + 1} was removed.`);
  }

  function add() {
    setRows(count + 1);
    setActive(count);
    setOpen({ line: count, slot: "statement" });
    focusNext.current = listSel(count, "statement");
    setSaid("");
  }

  const slot = (i: number, kind: Slot) => {
    const id = lines[i]![kind];
    const isOpen = !locked && open?.line === i && open.slot === kind;
    const options = kind === "statement" ? proof.statements : proof.reasons;
    return (
      <div class="proof-cell">
        <button type="button" class={`proof-slot${id ? "" : " is-empty"}${isOpen ? " is-open" : ""}`} data-slot={`${i}-${kind}`} aria-expanded={isOpen} disabled={locked} onClick={() => show(i, kind)}>
          <span class="sr-only">{`Line ${i + 1} ${kind}: `}</span>
          {id ? <RichText text={kind === "statement" ? statementText(proof, id) : reasonText(proof, id)} /> : <span>{`Choose a ${kind}`}</span>}
        </button>
        {isOpen ? (
          <div
            class="proof-options"
            role="radiogroup"
            aria-label={`Line ${i + 1} ${kind}`}
            data-list={`${i}-${kind}`}
            onKeyDown={(e) => {
              const choice = (e.target as Element).closest<HTMLElement>("[data-option]");
              if (e.key === "Escape") {
                e.preventDefault();
                focusNext.current = [slotSel(i, kind)];
                setOpen(null);
              } else if (e.key === "Enter" && choice) {
                // Enter chooses here. Elsewhere on the page it checks the answer.
                e.preventDefault();
                pick(i, kind, choice.dataset.option!);
              } else onChoiceKeys(e);
            }}
          >
            {options.map((o, k) => {
              const used = kind === "statement" ? lines.flatMap((l, n) => (l.statement === o.id && n !== i ? [n + 1] : [])) : [];
              return (
                <button key={o.id} type="button" role="radio" aria-checked={id === o.id} tabIndex={id === o.id || (!id && k === 0) ? 0 : -1} class={`proof-option${id === o.id ? " selected" : ""}`} data-option={o.id} onClick={() => pick(i, kind, o.id)}>
                  <RichText text={o.text} />
                  {used.length > 0 ? <span class="proof-used">on line {used.join(", ")}</span> : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div ref={root} class="proof stack-sm" data-testid="proof-builder">
      <GivenProve proof={proof} />
      {props.showLineCount ? <strong data-testid="proof-line-count">This proof can be done in {proof.answer.length} lines.</strong> : null}
      <div class="proof-heads" aria-hidden="true">
        <span>Statements</span>
        <span>Reasons</span>
      </div>
      <ol class="proof-lines">
        {lines.map((_, i) => {
          const [cls, words] = mark(i);
          return (
            <li key={i} class={`proof-line ${cls}`} data-line={i + 1}>
              <span class="proof-number" aria-hidden="true">
                {i + 1}
              </span>
              <div class="proof-body">
                {slot(i, "statement")}
                {slot(i, "reason")}
                {words ? <div class={`proof-mark ${cls}`}>{words}</div> : null}
                {active === i && !locked && (count > 1 || lines[i]!.statement || lines[i]!.reason) ? (
                  <div class="proof-tools row-wrap">
                    <button type="button" class="btn btn-sm btn-ghost" data-act="up" disabled={i === 0} onClick={() => move(i, -1)}>
                      Move up<span class="sr-only">: line {i + 1}</span>
                    </button>
                    <button type="button" class="btn btn-sm btn-ghost" data-act="down" disabled={i === count - 1} onClick={() => move(i, 1)}>
                      Move down<span class="sr-only">: line {i + 1}</span>
                    </button>
                    <button type="button" class="btn btn-sm btn-ghost" data-act="remove" onClick={() => remove(i)}>
                      Remove<span class="sr-only"> line {i + 1}</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      {locked ? null : (
        <div>
          <button type="button" class="btn btn-secondary proof-add" data-act="add" disabled={count >= MAX_PROOF_LINES} onClick={add}>
            + Add a line
          </button>
        </div>
      )}
      <div class="sr-only" aria-live="polite">
        {said}
      </div>
    </div>
  );
}

/** One complete proof, as statements beside reasons. */
export function ProofAnswer(props: { problem: ProblemObject }) {
  const proof = props.problem.proof!;
  return (
    <table class="visual-table proof-answer">
      <caption>One complete proof</caption>
      <thead>
        <tr>
          <th scope="col">Statement</th>
          <th scope="col">Reason</th>
        </tr>
      </thead>
      <tbody>
        {proof.answer.map((l, i) => (
          <tr key={i}>
            <td>
              {i + 1}. <RichText text={statementText(proof, l.statement)} />
            </td>
            <td>
              <RichText text={reasonText(proof, l.reason)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A blank proof on paper: the facts, numbered lines to fill in, and both lists to choose from. */
export function ProofPrint(props: PrintProps) {
  const proof = props.problem.proof!;
  return (
    <>
      <GivenProve proof={proof} print />
      <table class="visual-table print-proof">
        <thead>
          <tr>
            <th scope="col">Statements</th>
            <th scope="col">Reasons</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: PRINT_LINES }, (_, i) => (
            <tr key={i}>
              <td>{i + 1}.</td>
              <td>{i + 1}.</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div class="print-proof-lists">
        {([["Statements to choose from", proof.statements], ["Reasons to choose from", proof.reasons]] as const).map(([title, list]) => (
          <div key={title}>
            <strong>{title}</strong>
            <ul>
              {list.map((x) => (
                <li key={x.id}>
                  <RichText text={x.text} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p class="print-instructions">You may not need every statement or every line.</p>
    </>
  );
}
