/**
 * XSS-safe prose + math rendering. Prose is parsed by `parseRichText()` into an AST and rendered as text nodes;
 * the only HTML injected is KaTeX's escaped output (see `katex.ts`). Same components serve interactive and print.
 */
import { Fragment } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { looksLikePlainProse, parseRichText, type RichNode } from "@vdm/math-kernel";
import { renderLatex, spokenInButton } from "./katex.ts";
import { isNarrow, onNarrowChange, watchMath } from "./wide-math.ts";

export function TeX(props: { latex: string; display?: boolean; class?: string }) {
  const [phone, setPhone] = useState(isNarrow);
  const [inButton, setInButton] = useState(false);
  const drawn = renderLatex(props.latex, !!props.display, phone);
  const html = inButton ? spokenInButton(drawn) : drawn;
  const ref = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => setInButton(!!ref.current?.closest("button, summary, label, [role=button], [role=radio]")), []);
  useEffect(() => onNarrowChange(setPhone), []);
  useEffect(() => (phone && ref.current ? watchMath(ref.current) : undefined), [html, phone]);
  if (!html) return <code class={props.class}>{props.latex}</code>;
  const Tag = props.display ? "div" : "span";
  return <Tag ref={(el: HTMLElement | null) => void (ref.current = el)} class={props.class} data-latex={props.latex} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** True where a paragraph gap would be doubled: the ends of the text, and beside display math (already a block). */
function blockEdge(n: RichNode | undefined): boolean {
  return !n || (n.type === "math" && n.display);
}

/** A blank line in authored text (`\n\n`) starts a new paragraph. `<br>` works in every container, print included. */
function withParagraphs(text: string, trimStart: boolean, trimEnd: boolean) {
  const parts = text.split(/[ \t]*\n[ \t]*\n\s*/);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    const gap = i > 0 && !(i === 1 && trimStart && !parts[0]) && !(i === parts.length - 1 && trimEnd && !part);
    return (
      <Fragment key={i}>
        {gap ? <br /> : null}
        {gap ? <br /> : null}
        {part}
      </Fragment>
    );
  });
}

export function RichText(props: { text: string | null | undefined; as?: "span" | "div" | "p"; class?: string }) {
  const nodes = parseRichText(props.text ?? "");
  const Tag = props.as ?? "span";
  return (
    <Tag class={props.class}>
      {nodes.map((n, i) => {
        switch (n.type) {
          case "text":
            return withParagraphs(n.text, blockEdge(nodes[i - 1]), blockEdge(nodes[i + 1]));
          case "strong":
            return <strong key={i}>{n.text}</strong>;
          case "em":
            return <em key={i}>{n.text}</em>;
          case "code":
            return (
              <code key={i} class="inline-code">
                {n.text}
              </code>
            );
          case "math":
            return <TeX key={i} latex={n.latex} display={n.display} />;
        }
      })}
    </Tag>
  );
}

/** Pure math choices render as KaTeX; prose or mixed choices (`latex: null`) render as rich text (v1 rule). */
export function ChoiceContent(props: { label: string; latex?: string | null | undefined }) {
  const latex = (props.latex ?? "").trim();
  if (latex && !looksLikePlainProse(latex)) return <TeX latex={latex} />;
  return <RichText text={props.label || latex} />;
}
