/**
 * XSS-safe rich-text AST (no HTML strings): `$...$` inline KaTeX, `$$...$$` display math, `**bold**`, `*italic*`,
 * `` `code` ``, and `\$` literal dollars. Port of v1 `Widgets.renderRichText()` (core/widgets-core.js), split into a
 * pure parser so Preact (`<RichMath />`) and print both render from the same tree via text nodes only.
 */
export type RichNode =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "em"; text: string }
  | { type: "code"; text: string }
  | { type: "math"; latex: string; display: boolean };

/**
 * True when a `$...$` span is really prose between two currency amounts (`$45 and a shirt costs $20`).
 * LaTeX commands are stripped before counting words, so `$\frac{1}{2} \implies x \neq 3 \checkmark$` stays math.
 */
export function looksLikeCurrencySpan(inner: string): boolean {
  if (/^\d[\d,]*(?:\.\d+)?\s+[a-z]{2,}/i.test(inner)) return true;
  const stripped = inner.replace(/\\[a-zA-Z]+/g, " ");
  const words = stripped.match(/\b[a-z]{3,}\b/gi);
  if (words && words.length >= 3 && !/\\text\{|\\mathrm\{|\\operatorname\{/.test(inner)) return true;
  return false;
}

function pushText(out: RichNode[], text: string): void {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.type === "text") last.text += text;
  else out.push({ type: "text", text });
}

function parseProse(raw: string, out: RichNode[]): void {
  if (!raw) return;
  const text = raw.replace(/\\\$/g, "$");
  const tokenRe = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > last) pushText(out, text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**") && tok.length > 4) out.push({ type: "strong", text: tok.slice(2, -2) });
    else if (tok.startsWith("*") && tok.length > 2) out.push({ type: "em", text: tok.slice(1, -1) });
    else if (tok.startsWith("`") && tok.length > 2) out.push({ type: "code", text: tok.slice(1, -1) });
    else pushText(out, tok);
    last = m.index + tok.length;
  }
  if (last < text.length) pushText(out, text.slice(last));
}

export function parseRichText(input: unknown): RichNode[] {
  const out: RichNode[] = [];
  if (input === null || input === undefined) return out;
  const str = String(input);
  const len = str.length;
  let i = 0;
  let buf = "";
  const flush = () => {
    parseProse(buf, out);
    buf = "";
  };
  while (i < len) {
    if (str[i] === "\\" && str[i + 1] === "$") {
      buf += "\\$";
      i += 2;
      continue;
    }
    if (str[i] === "$" && str[i + 1] === "$") {
      const close = str.indexOf("$$", i + 2);
      if (close !== -1 && close > i + 2) {
        flush();
        out.push({ type: "math", latex: str.slice(i + 2, close), display: true });
        i = close + 2;
        continue;
      }
    }
    if (str[i] === "$") {
      let j = i + 1;
      let close = -1;
      while (j < len) {
        if (str[j] === "\\" && str[j + 1] === "$") {
          j += 2;
          continue;
        }
        if (str[j] === "\n") break;
        if (str[j] === "$") {
          close = j;
          break;
        }
        j++;
      }
      if (close > i + 1) {
        const inner = str.slice(i + 1, close);
        if (!/^\s/.test(inner) && !/\s$/.test(inner) && !looksLikeCurrencySpan(inner)) {
          flush();
          out.push({ type: "math", latex: inner, display: false });
          i = close + 1;
          continue;
        }
      }
    }
    buf += str[i];
    i++;
  }
  flush();
  return out;
}

/** v1 `looksLikePlainProse`: a choice `latex` field that is really an English sentence. */
export function looksLikePlainProse(raw: unknown): boolean {
  const s = String(raw ?? "").trim();
  if (!s) return false;
  if (/\\[a-zA-Z]+|[_^{}]/.test(s)) return false;
  const words = s.match(/[a-zA-Z]{2,}/g);
  return Boolean(words && words.length >= 3 && /\s/.test(s));
}
