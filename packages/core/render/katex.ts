/**
 * The one KaTeX entry point. `trust: false` blocks \href/\url/\includegraphics/\htmlClass, so KaTeX's HTML output
 * contains only KaTeX's own markup with every input character escaped. Output is memoized (bounded).
 */
import katex from "katex";
import "katex/contrib/mhchem";

const CACHE_MAX = 2000;
const cache = new Map<string, string>();

export function renderLatex(latex: string, display = false): string {
  const key = `${display ? "D" : "I"}${latex}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  let html: string;
  try {
    html = katex.renderToString(latex, {
      displayMode: display,
      throwOnError: false,
      trust: false,
      strict: "ignore",
      output: "html",
      maxSize: 20,
      maxExpand: 1000
    });
  } catch {
    html = "";
  }
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
  cache.set(key, html);
  return html;
}
