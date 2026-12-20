/**
 * XSS-safe prose + math rendering. Prose is parsed by `parseRichText()` into an AST and rendered as text nodes;
 * the only HTML injected is KaTeX's escaped output (see `katex.ts`). Same components serve interactive and print.
 */
import { looksLikePlainProse, parseRichText } from "@vdm/math-kernel";
import { renderLatex } from "./katex.ts";

export function TeX(props: { latex: string; display?: boolean; class?: string }) {
  const html = renderLatex(props.latex, !!props.display);
  if (!html) return <code class={props.class}>{props.latex}</code>;
  const Tag = props.display ? "div" : "span";
  return <Tag class={props.class} data-latex={props.latex} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function RichText(props: { text: string | null | undefined; as?: "span" | "div" | "p"; class?: string }) {
  const nodes = parseRichText(props.text ?? "");
  const Tag = props.as ?? "span";
  return (
    <Tag class={props.class}>
      {nodes.map((n, i) => {
        switch (n.type) {
          case "text":
            return n.text;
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
