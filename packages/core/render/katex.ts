/**
 * The one KaTeX entry point. `trust: false` blocks \href/\url/\includegraphics/\htmlClass, so KaTeX's HTML output
 * contains only KaTeX's own markup with every input character escaped. Output is memoized (bounded).
 * Each formula also carries hidden MathML, which screen readers read aloud (`speak.ts` has the wording used in buttons).
 */
import katex from "katex";
import "katex/contrib/mhchem";
import { speakMath } from "./speak.ts";

const HTML_OPEN = '<span class="katex-html" aria-hidden="true">';
const MATHML = /<span class="katex-mathml">.*?<\/math><\/span>/s;
const ARROW = /[\u2190-\u21ff\u27f5-\u27ff]/;

/** The `<span>` elements sitting side by side in KaTeX output, each with everything inside it. */
function topSpans(html: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (const m of html.matchAll(/<span\b|<\/span>/g)) {
    if (m[0] !== "</span>") {
      if (depth++ === 0) start = m.index;
    } else if (--depth === 0) out.push(html.slice(start, m.index + m[0].length));
  }
  return out;
}

const inside = (span: string) => span.slice(span.indexOf(">") + 1, -"</span>".length);
const classOf = (span: string) => /^<span class="([^"]*)"/.exec(span)?.[1]?.split(" ") ?? [];
const wrap = (cls: string, parts: string[]) => (parts.length > 1 ? `<span class="${cls}">${parts.join("")}</span>` : parts.join(""));

/**
 * KaTeX may break a long line after any = or +, even inside parentheses. Grouping its pieces lets phones break at the
 * best place that works: after a wide gap or an arrow, then after =, and only then after + or inside parentheses.
 * The groups are plain spans; the phone styles in `items.css` give them their effect.
 */
function groupPieces(html: string): string {
  const at = html.indexOf(HTML_OPEN);
  if (at < 0) return html;
  const [root] = topSpans(html.slice(at));
  const pieces = root ? topSpans(inside(root)) : [];
  if (!root || pieces.length < 2 || pieces.some((p) => !classOf(p).includes("base"))) return html;
  const lines: string[] = [];
  let parts: string[] = [];
  let part: string[] = [];
  let depth = 0;
  pieces.forEach((piece, i) => {
    part.push(piece);
    const atoms = topSpans(inside(piece));
    for (const a of atoms) {
      const cls = classOf(a);
      if (cls.includes("mopen")) depth++;
      else if (cls.includes("mclose")) depth = Math.max(0, depth - 1);
    }
    const lastAt = atoms.reduce((found, a, k) => (classOf(a).includes("mspace") ? found : k), -1);
    const last = atoms[lastAt];
    const relation = !!last && classOf(last).includes("mrel");
    const gap = atoms.slice(lastAt + 1).some((a) => classOf(a).includes("allowbreak")) || (relation && ARROW.test(last));
    const end = i === pieces.length - 1;
    if (end || (depth === 0 && (gap || relation))) parts.push(wrap("math-part", part.splice(0)));
    if (end || (depth === 0 && gap)) lines.push(wrap("math-line", parts.splice(0)));
  });
  return html.replace(root, () => `${HTML_OPEN}${lines.join("")}</span>`);
}

/** Lets a wide display line break after a wide gap or a listed value, but keeps a divider bar with what comes before it. */
function allowGapBreaks(latex: string): string {
  return latex.replace(/\\q?quad(?![a-zA-Z])(?!\s*(?:\||\\mid|\\q?quad))|,\\ /g, "$&\\allowbreak ");
}

/** The drawn half only: the MathML half is read, never seen. */
function spaceBreaks(html: string): string {
  const at = Math.max(0, html.indexOf(HTML_OPEN));
  return html.slice(0, at) + html.slice(at).replaceAll("\u00a0", "\u00a0\u200b");
}

/** The same math for use inside a button, where screen readers need words in place of MathML. */
export function spokenInButton(html: string): string {
  const words = speakMath(html);
  return words ? html.replace(MATHML, () => `<span class="sr-only"> ${escapeHtml(words)} </span>`) : html;
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const CACHE_MAX = 2000;
const cache = new Map<string, string>();

/** `phone` adds the places where long math may break. Without it, the output (computer screens, print) is KaTeX's own. */
export function renderLatex(latex: string, display = false, phone = false): string {
  const key = `${phone ? "P" : ""}${display ? "D" : "I"}${latex}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  let html: string;
  try {
    const drawn = katex.renderToString(phone && display ? allowGapBreaks(latex) : latex, {
      displayMode: display,
      throwOnError: false,
      trust: false,
      strict: "ignore",
      output: "htmlAndMathml",
      maxSize: 20,
      maxExpand: 1000
    });
    // The LaTeX source KaTeX adds beside the MathML would only be read out as code.
    const raw = drawn.replace(/<annotation\b.*?<\/annotation>/gs, "");
    // The zero-width space after each space is an invisible break point, so words in \text{} can wrap on phones.
    html = phone ? spaceBreaks(groupPieces(raw)) : raw;
  } catch {
    html = "";
  }
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
  cache.set(key, html);
  return html;
}
