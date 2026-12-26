/**
 * Reads what students really type. The math box sends LaTeX shorthand (`\frac52`, `\lor`, `undef\in ed`) and
 * students write the same answer in different ways (`X = 12`, `x = 1, x = 4`, `3.2x10^3`). Each rule rewrites the
 * input into the notation the grader already understands; none changes its value.
 */
import { freeVariables, tryParseStatement } from "./parser.ts";

const SUPERSCRIPT: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

/** Notation only: safe for every typed answer, whatever the question asks. */
export function cleanNotation(raw: string): string {
  return (
    raw
      .replace(/\\operatorname\{\\mathrm\{([^{}]*)\}\}/g, "\\text{$1}")
      .replace(/\\(?:text|mathrm|operatorname)\{\s*(or|and)\s*\}/gi, " $1 ")
      .replace(/\\lor(?![a-zA-Z])|∨/g, " or ")
      .replace(/\\land(?![a-zA-Z])|∧/g, " and ")
      // The math box turns the letters "in" into the "element of" sign inside words such as "undefined".
      .replace(/\\in(?![a-zA-Z])\s*/g, "in")
      .replace(/\\nu(?![a-zA-Z])\s*(?=all)/g, "")
      .replace(/\\lbrack(?![a-zA-Z])/g, "[")
      .replace(/\\rbrack(?![a-zA-Z])/g, "]")
      .replace(/\\lbrace(?![a-zA-Z])/g, "\\{")
      .replace(/\\rbrace(?![a-zA-Z])/g, "\\}")
      .replace(/\\([$%])/g, "$1")
      .replace(/\\[:,;! ]/g, " ")
      // `\frac52`, `\frac5{12}`, `\frac{12}5` → braces on both parts.
      .replace(/\\[dt]?frac\s*(\d|[a-zA-Z]|\{[^{}]*\})\s*(\d|[a-zA-Z]|\{[^{}]*\})/g, (_, a: string, b: string) => `\\frac${brace(a)}${brace(b)}`)
      .replace(/[⁻⁰¹²³⁴-⁹]+/g, (m) => `^(${[...m].map((c) => SUPERSCRIPT[c]).join("")})`)
      .replace(/(\d)\.\s*$/, "$1")
      .replace(/ {2,}/g, " ")
      .trim()
  );
}

const brace = (x: string) => (x.startsWith("{") ? x : `{${x}}`);

/** Letters the key uses, with their case. */
function keyLetters(canonical: string): Set<string> {
  const out = new Set<string>();
  for (const part of canonical.split(/\s+or\s+|\s+and\s+|,/i)) {
    const st = tryParseStatement(part.trim());
    if (!st) continue;
    for (const node of st.kind === "expr" ? [st.node] : st.terms) for (const v of freeVariables(node)) if (v.length === 1) out.add(v);
  }
  return out;
}

/** `X = 12` → `x = 12`, unless the key itself tells the two cases apart (as in `A = a + b`). */
function matchCase(s: string, canonical: string): string {
  const letters = keyLetters(canonical);
  if (letters.size === 0) return s;
  return s.replace(/\\[a-zA-Z]+|sqrt|pi|\bor\b|\band\b|[a-zA-Z]/gi, (m) => {
    if (m.length > 1 || letters.has(m)) return m;
    const other = m === m.toLowerCase() ? m.toUpperCase() : m.toLowerCase();
    return letters.has(other) ? other : m;
  });
}

const LABEL = /^\s*([a-zA-Z])\s*=(?![=<>])\s*/;
const EXCLUDED_LABEL = /^\s*([a-zA-Z])\s*(?:!=|≠|\\neq?(?![a-zA-Z]))\s*/;
const WORD_JOIN = /(?<=[\d)}\]\s])(or|and)(?=[\s\da-z(\\-])/g;
const MIXED = /(?<![\d.^/*)}])(\d+)\s*\\frac\{(\d+)\}\{(\d+)\}|(?<![\d.^/*)}])(\d+)\s+(\d+)\/(\d+)(?!\d)/g;

export interface ReadInput {
  text: string;
  /** The student wrote a mixed number such as 1 1/2. */
  mixed: boolean;
}

export interface ReadHints {
  /** The question is about dollars, percents or degrees, so `$12`, `12%` or `83°` repeats its unit. */
  dollars?: boolean;
  percent?: boolean;
  degrees?: boolean;
  /** "Solve for x": the value alone answers it. Not set for "write the equation". */
  bareValue?: boolean;
  /** "Excluded values": `x ≠ 3` or `x != -2, 3` names the excluded value(s). */
  excluded?: boolean;
}

function readMixed(s: string, asFraction: boolean): ReadInput {
  let mixed = false;
  const text = s.replace(MIXED, (all, w1, n1, d1, w2, n2, d2) => {
    const [w, n, d] = [w1 ?? w2, n1 ?? n2, d1 ?? d2].map(Number) as [number, number, number];
    if (d === 0 || n >= d) return all;
    mixed = true;
    return asFraction ? `(${w * d + n}/${d})` : `${w} ${n}/${d}`;
  });
  return { text, mixed };
}

/** `2 \pm 3` → both values. */
function bothSigns(part: string): string[] {
  return /\\pm|±/.test(part) ? [part.replace(/\\pm|±/, "+"), part.replace(/\\pm|±/, "-")].map((x) => x.replace(/^\s*\+\s*/, "").trim()) : [part];
}

/** Rewrites one answer for its answer type. */
export function readInput(raw: string, answer: { type: string; canonical: string }, hints: ReadHints = {}): ReadInput {
  const plain = { text: raw, mixed: false };
  let s = cleanNotation(raw);
  switch (answer.type) {
    case "integer":
    case "decimal":
    case "fraction": {
      s = s.replace(LABEL, "");
      if (hints.excluded) s = s.replace(EXCLUDED_LABEL, "");
      if (hints.dollars) s = s.replace(/^(-?)\s*\$\s*/, "$1");
      if (hints.percent) s = s.replace(/\s*%$/, "");
      if (hints.degrees) s = s.replace(/\s*(°|\^\{?\\circ\}?)$/, "");
      if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
      return readMixed(s, false);
    }
    case "expression":
    case "radical":
      if (!keyLetters(answer.canonical).has("x")) s = s.replace(/(\d)\s*[xX]\s*(?=10\s*\^)/g, "$1 * ");
      return { text: matchCase(s, answer.canonical), mixed: false };
    case "equation":
    case "linear_eq_2var": {
      s = matchCase(s, answer.canonical);
      const solved = /^\s*([a-zA-Z])\s*=\s*[^a-zA-Z]+$/.exec(answer.canonical);
      if (!solved) return { text: s, mixed: false };
      const read = readMixed(s, true);
      const bare = tryParseStatement(read.text);
      if (hints.bareValue && bare?.kind === "expr" && freeVariables(bare.node).length === 0) read.text = `${solved[1]} = ${read.text}`;
      return read;
    }
    case "inequality":
      s = s.replace(WORD_JOIN, " $1 ").replace(/=>|\\Rightarrow(?![a-zA-Z])/g, ">=").replace(/=<|\\Leftarrow(?![a-zA-Z])/g, "<=");
      return readMixed(matchCase(s, answer.canonical).replace(/ {2,}/g, " "), true);
    case "list": {
      s = (/^(?:\\left)?\\?\{(.*?)(?:\\right)?\\?\}$/.exec(s)?.[1] ?? s).replace(WORD_JOIN, " $1 ");
      const parts = s.split(/\s+(?:or|and)\s+|;/i).join(",");
      const stripLabel = (p: string) => {
        const cleaned = p.replace(LABEL, "");
        return hints.excluded ? cleaned.replace(EXCLUDED_LABEL, "") : cleaned;
      };
      return readMixed(
        splitTop(parts)
          .flatMap((p) => bothSigns(stripLabel(p)))
          .join(", "),
        true
      );
    }
    case "ordered_pair": {
      const labelled = splitTop(s.replace(/^\s*(?:\\left)?\(|(?:\\right)?\)\s*$/g, "").replace(/\s+and\s+/i, ",")).map((p) => ({ name: LABEL.exec(p)?.[1]?.toLowerCase(), value: p.replace(LABEL, "") }));
      if (labelled.length === 2 && labelled.every((p) => p.name)) {
        const names = labelled.map((p) => p.name).sort().join("");
        if (names !== "xy" && names !== "hk") return { text: s, mixed: false };
        s = `(${labelled.sort((a, b) => a.name!.localeCompare(b.name!)).map((p) => p.value.trim()).join(", ")})`;
      }
      return readMixed(s, true);
    }
    case "interval":
      return { text: s, mixed: false };
    default:
      return plain;
  }
}

function splitTop(s: string): string[] {
  const out = [""];
  let depth = 0;
  for (const ch of s) {
    if ("([{".includes(ch)) depth++;
    if (")]}".includes(ch)) depth--;
    if (ch === "," && depth === 0) out.push("");
    else out[out.length - 1] += ch;
  }
  return out.map((p) => p.trim()).filter(Boolean);
}
