/**
 * Math in words, for buttons. Screen readers read MathML in ordinary text, but flatten it inside a button: x² becomes
 * "x2" and a fraction loses its bar. `speakMath` turns the same MathML into words that keep the structure.
 */
type Node = { tag: string; attrs: string; kids: Node[]; text: string };

const ENTITIES: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"', "&#x27;": "'", "&nbsp;": " " };

/** KaTeX's MathML is small and well formed, so a few lines are enough to read it (print has no DOMParser). */
function parse(xml: string): Node {
  const root: Node = { tag: "root", attrs: "", kids: [], text: "" };
  const stack = [root];
  for (const m of xml.matchAll(/<(\/?)([a-z]+)([^>]*?)(\/?)>|([^<]+)/g)) {
    const top = stack[stack.length - 1]!;
    if (m[5] !== undefined) top.text += m[5].replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e] ?? e);
    else if (m[1]) stack.pop();
    else {
      const node: Node = { tag: m[2]!, attrs: m[3] ?? "", kids: [], text: "" };
      top.kids.push(node);
      if (!m[4]) stack.push(node);
    }
  }
  return root;
}

const SYMBOLS: Record<string, string> = {
  "+": "plus", "−": "minus", "-": "minus", "±": "plus or minus", "×": "times", "⋅": "times", "·": "times", "∗": "times", "÷": "divided by", "/": "over",
  "=": "equals", "≠": "is not equal to", "<": "is less than", ">": "is greater than", "≤": "is less than or equal to", "≥": "is greater than or equal to",
  "≈": "is approximately equal to", "≅": "is congruent to", "∼": "is similar to", "∝": "is proportional to", "≡": "is identical to",
  "(": "open parenthesis", ")": "close parenthesis", "[": "open bracket", "]": "close bracket", "{": "open brace", "}": "close brace",
  "∞": "infinity", "π": "pi", "θ": "theta", "α": "alpha", "β": "beta", "γ": "gamma", "δ": "delta", "Δ": "delta", "λ": "lambda", "μ": "mu", "σ": "sigma", "φ": "phi", "ϕ": "phi", "ω": "omega",
  "∘": "degrees", "°": "degrees", "%": "percent", "$": "dollars", "∠": "angle", "△": "triangle", "⊥": "is perpendicular to", "∥": "is parallel to",
  "→": "goes to", "⇒": "so", "⟹": "so", "⇔": "if and only if", "∪": "union", "∩": "intersect", "∈": "is in", "∴": "therefore", "…": "and so on", "⋯": "and so on",
  "∑": "sum", "√": "square root", "′": "prime", "″": "double prime", "!": "factorial", ":": "to", "∣": "vertical bar", "|": "vertical bar", "✓": "check mark", "✗": "cross"
};
const RELATION = /^[=≠<>≤≥≈≅∼∝≡→⇒⟹⇔∈]$/;
const OPERATOR = /^[+−\-±×⋅·∗÷/([{,:;]$/;
const BAR = /^[∣|]$/;
const HAS_INVERSE = /^(sin|cos|tan|f|g|h)$/;
const SPEAKS_LETTERS = /^[A-Z]{2,4}$/;

/** `<mrow>` and `<mstyle>` that only wrap one thing. */
function bare(n: Node): Node {
  let at = n;
  while (["root", "span", "math", "semantics", "mrow", "mstyle", "mtd", "mpadded"].includes(at.tag) && at.kids.filter((k) => k.tag !== "annotation").length === 1) at = at.kids.find((k) => k.tag !== "annotation")!;
  return at;
}
const isShort = (n: Node) => ["mn", "mi"].includes(bare(n).tag);
const flat = (n: Node): string => n.text + n.kids.map(flat).join("");

function speakAll(nodes: readonly Node[]): string {
  const out: string[] = [];
  let before = "";
  let bar = false;
  const bars = nodes.filter((k) => BAR.test(k.text.trim())).length;
  nodes.forEach((n, i) => {
    const t = n.tag === "mo" || BAR.test(n.text.trim()) ? n.text.trim() : "";
    const last = nodes[i - 1];
    if ((t === "−" || t === "-") && (before === "" || RELATION.test(before) || OPERATOR.test(before))) out.push("negative");
    else if (BAR.test(t)) {
      out.push(bars % 2 === 0 ? (bar ? "end absolute value" : "absolute value of") : "vertical bar");
      bar = !bar;
      before = bar ? "(" : ")";
      return;
    } else if (t === "{" && nodes[i + 1] && bare(nodes[i + 1]!).tag === "mtable") return;
    else if (last?.tag === "mn" && n.tag === "mfrac" && n.kids.every((k) => bare(k).tag === "mn")) out.push(`and ${speak(n)}`);
    else out.push(speak(n));
    if (n.tag !== "mspace" && flat(n).trim()) before = t || "x";
  });
  return out.filter(Boolean).join(" ");
}

function power(base: string, up: Node): string {
  const top = flat(up).trim();
  if (top === "∘") return `${base} degrees`;
  if (/^[′]+$/.test(top)) return `${base} ${top.length > 1 ? "double prime" : "prime"}`;
  if (/^[−-]1$/.test(top) && HAS_INVERSE.test(base)) return `${base} inverse`;
  if (top === "2") return `${base} squared`;
  if (top === "3") return `${base} cubed`;
  const signed = bare(up).kids.length === 2 && /^[−-]$/.test(bare(up).kids[0]!.text) && isShort(bare(up).kids[1]!);
  return isShort(up) || signed ? `${base} to the power ${speak(up)}` : `${base} to the power ${speak(up)}, end power,`;
}

function speak(n: Node): string {
  const [a, b, c] = n.kids;
  switch (n.tag) {
    case "annotation":
    case "mspace":
    case "mphantom":
      return "";
    case "mn":
      return n.text.trim();
    case "mi":
    case "mo": {
      const t = n.text.trim();
      if (t === "," || t === ";") return ",";
      if (t === "\u2061" || t === "\u2062") return "";
      return SYMBOLS[t] ?? t;
    }
    case "mtext": {
      const t = n.text.replace(/[\s\u00a0]+/g, " ").trim();
      return SYMBOLS[t] ?? t;
    }
    case "mfrac":
      if (!a || !b) return "";
      if (/linethickness="0/.test(n.attrs)) return `${speak(a)} choose ${speak(b)}`;
      return isShort(a) && isShort(b) ? `${speak(a)} over ${speak(b)}` : `start fraction, ${speak(a)}, over, ${speak(b)}, end fraction`;
    case "msqrt": {
      const inside = speakAll(n.kids);
      return n.kids.length === 1 && isShort(n) || (a && n.kids.length === 1 && isShort(a)) ? `square root of ${inside}` : `square root of ${inside}, end root,`;
    }
    case "mroot":
      if (!a || !b) return "";
      return `${flat(b).trim() === "3" ? "cube root" : `root ${speak(b)}`} of ${speak(a)}${isShort(a) ? "" : ", end root,"}`;
    case "msup":
      return a && b ? power(speak(a), b) : "";
    case "msub":
      return a && b ? (/^log/.test(flat(a)) ? `log base ${speak(b)} of` : `${speak(a)} sub ${speak(b)}`) : "";
    case "msubsup":
    case "munderover":
      if (!a || !b || !c) return "";
      return /[∑]/.test(flat(a)) ? `sum from ${speak(b)} to ${speak(c)} of` : power(`${speak(a)} sub ${speak(b)}`, c);
    case "mover": {
      if (!a || !b) return "";
      const over = flat(b).trim();
      if (/^[‾ˉ¯]$/.test(over)) {
        const inside = flat(a).trim();
        return /^\d+$/.test(inside) ? `${inside} repeating` : SPEAKS_LETTERS.test(inside) ? `segment ${[...inside].join(" ")}` : `${speak(a)} bar`;
      }
      if (over === "⃗" || over === "→") return `vector ${speak(a)}`;
      if (over === "↔") return `line ${speak(a)}`;
      return over === "^" || over === "ˆ" ? `${speak(a)} hat` : `${speak(a)} with ${speak(b)} above`;
    }
    case "munder":
      return a && b ? `${speak(a)} with ${speak(b)} below` : "";
    case "mtable":
      return n.kids.map((row, i) => `${n.kids.length > 1 ? `line ${i + 1}: ` : ""}${row.kids.map((cell) => speak(cell)).filter(Boolean).join(" ")}`).join("; ");
    default:
      return speakAll(n.kids);
  }
}

/** Reads the MathML inside KaTeX's output. Empty when there is none. */
export function speakMath(html: string): string {
  const xml = /<math\b.*<\/math>/s.exec(html)?.[0];
  if (!xml) return "";
  return speak(parse(xml)).replace(/\s+([,;])/g, "$1").replace(/,(\s*[,;])+/g, ",").replace(/\s+/g, " ").replace(/“ /g, "“").replace(/ ”/g, "”").replace(/[,;\s]+$/, "").trim();
}
