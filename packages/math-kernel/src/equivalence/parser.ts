/**
 * CSP-safe symbolic parser for student input and LaTeX answers (no `eval`, no `Function`).
 *
 * Accepts plain math (`2x^2 - 3(x+1)`, `sqrt(x)`, `|x-2|`, `ln x`) and common LaTeX
 * (`\frac{1}{2}x`, `\sqrt[3]{x}`, `\left|x\right|`, `\cdot`, `\pi`, `30^\circ`), plus relations
 * (`=`, `<`, `>`, `\le`, `\ge`, chained inequalities). Implicit multiplication follows the usual
 * conventions: `2x`, `x y`, `2(x+1)`, `(x+1)(x-1)`, and `-x^2` means `-(x^2)`.
 */

export type Node =
  | { k: "num"; v: number }
  | { k: "var"; name: string }
  | { k: "bin"; op: "+" | "-" | "*" | "/" | "^"; a: Node; b: Node }
  | { k: "neg"; a: Node }
  | { k: "fn"; name: FnName; a: Node; base?: Node }
  | { k: "deg"; a: Node };

export type FnName =
  | "sin" | "cos" | "tan" | "sec" | "csc" | "cot"
  | "arcsin" | "arccos" | "arctan"
  | "ln" | "log" | "exp" | "sqrt" | "root" | "abs";

export type RelOp = "=" | "<" | ">" | "<=" | ">=" | "!=";

export type Statement =
  | { kind: "expr"; node: Node }
  | { kind: "relation"; terms: Node[]; ops: RelOp[] };

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}

const FUNCTIONS: Record<string, FnName> = {
  sin: "sin", cos: "cos", tan: "tan", sec: "sec", csc: "csc", cot: "cot",
  arcsin: "arcsin", arccos: "arccos", arctan: "arctan", asin: "arcsin", acos: "arccos", atan: "arctan",
  ln: "ln", log: "log", exp: "exp", sqrt: "sqrt", abs: "abs"
};

const GREEK = new Set([
  "alpha", "beta", "gamma", "delta", "theta", "lambda", "mu", "sigma", "phi", "omega", "rho", "tau", "pi"
]);

type Tok =
  | { t: "num"; v: number }
  | { t: "id"; v: string }
  | { t: "fn"; v: FnName }
  | { t: "op"; v: "+" | "-" | "*" | "/" | "^" | "!" }
  | { t: "rel"; v: RelOp }
  | { t: "(" } | { t: ")" } | { t: "{" } | { t: "}" } | { t: "[" } | { t: "]" }
  | { t: "|" }
  | { t: "_" }
  | { t: "frac" }
  | { t: "deg" }
  | { t: "," };

function normalize(src: string): string {
  return String(src)
    .replace(/\u2212|\u2013|\u2014/g, "-")
    .replace(/\u00d7|\u22c5|\u00b7/g, "*")
    .replace(/\u00f7/g, "/")
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/\u2260/g, "!=")
    .replace(/\u221a/g, "sqrt")
    .replace(/\u03c0/g, "pi")
    .replace(/\u03b8/g, "theta")
    .replace(/\u00b0/g, "^\\circ")
    .replace(/\\left|\\right|\\big|\\Big|\\bigg|\\Bigg/g, "")
    .replace(/\\lvert|\\rvert|\\vert|\\mid/g, "|")
    .replace(/\\[,;:!]|\\quad|\\qquad|~/g, " ")
    .replace(/\\(?:dfrac|tfrac)/g, "\\frac")
    .replace(/\\(?:cdot|times|ast)/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\(?:leq|le|leqslant)(?![a-zA-Z])/g, "<=")
    .replace(/\\(?:geq|ge|geqslant)(?![a-zA-Z])/g, ">=")
    .replace(/\\(?:neq|ne)(?![a-zA-Z])/g, "!=")
    .replace(/\\(?:operatorname|mathrm|text)\{([a-zA-Z]+)\}/g, "$1");
}

export function tokenize(src: string): Tok[] {
  const s = normalize(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i] as string;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+(?![a-zA-Z]))?/.exec(s.slice(i));
      if (!m) throw new ParseError(`Bad number at ${i}`);
      out.push({ t: "num", v: Number(m[0]) });
      i += m[0].length;
      continue;
    }
    if (c === "\\") {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (!m) {
        // `\{` / `\}` are literal braces in LaTeX sets; treat as grouping.
        const next = s[i + 1];
        if (next === "{" || next === "}") {
          out.push({ t: next } as Tok);
          i += 2;
          continue;
        }
        throw new ParseError(`Bad escape at ${i}`);
      }
      const name = m[1] as string;
      i += m[0].length;
      if (name === "frac") out.push({ t: "frac" });
      else if (name === "circ") out.push({ t: "deg" });
      else if (name === "infty") throw new ParseError("Infinity is not a value");
      else if (FUNCTIONS[name]) out.push({ t: "fn", v: FUNCTIONS[name] as FnName });
      else if (GREEK.has(name)) out.push({ t: "id", v: name });
      else throw new ParseError(`Unsupported command \\${name}`);
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      const m = /^[a-zA-Z]+/.exec(s.slice(i)) as RegExpExecArray;
      let word = m[0];
      i += word.length;
      // Split a run of letters into known function/constant names and single-letter variables.
      while (word.length > 0) {
        const fn = Object.keys(FUNCTIONS)
          .sort((a, b) => b.length - a.length)
          .find((f) => word.toLowerCase().startsWith(f));
        if (fn) {
          out.push({ t: "fn", v: FUNCTIONS[fn] as FnName });
          word = word.slice(fn.length);
          continue;
        }
        const greek = [...GREEK].sort((a, b) => b.length - a.length).find((g) => word.startsWith(g));
        if (greek) {
          out.push({ t: "id", v: greek });
          word = word.slice(greek.length);
          continue;
        }
        out.push({ t: "id", v: word[0] as string });
        word = word.slice(1);
      }
      continue;
    }
    const two = s.slice(i, i + 2);
    if (two === "<=" || two === ">=" || two === "!=" || two === "==") {
      out.push({ t: "rel", v: two === "==" ? "=" : (two as RelOp) });
      i += 2;
      continue;
    }
    if (two === "**") {
      out.push({ t: "op", v: "^" });
      i += 2;
      continue;
    }
    if (c === "=" || c === "<" || c === ">") {
      out.push({ t: "rel", v: c });
      i++;
      continue;
    }
    if (c === "+" || c === "-" || c === "*" || c === "/" || c === "^" || c === "!") {
      out.push({ t: "op", v: c });
      i++;
      continue;
    }
    if ("(){}[]|_,".includes(c)) {
      out.push({ t: c } as Tok);
      i++;
      continue;
    }
    throw new ParseError(`Unexpected character "${c}"`);
  }
  return out;
}

class Parser {
  private pos = 0;
  constructor(private readonly toks: Tok[]) {}

  private peek(offset = 0): Tok | undefined {
    return this.toks[this.pos + offset];
  }
  private take(): Tok {
    const t = this.toks[this.pos++];
    if (!t) throw new ParseError("Unexpected end of input");
    return t;
  }
  private expect(type: Tok["t"]): Tok {
    const t = this.take();
    if (t.t !== type) throw new ParseError(`Expected ${type} but found ${t.t}`);
    return t;
  }
  atEnd(): boolean {
    return this.pos >= this.toks.length;
  }

  statement(): Statement {
    const first = this.expr();
    if (this.atEnd()) return { kind: "expr", node: first };
    const terms = [first];
    const ops: RelOp[] = [];
    while (!this.atEnd()) {
      const t = this.take();
      if (t.t !== "rel") throw new ParseError(`Unexpected ${t.t}`);
      ops.push(t.v);
      terms.push(this.expr());
    }
    return { kind: "relation", terms, ops };
  }

  expr(): Node {
    let left = this.term();
    for (;;) {
      const t = this.peek();
      if (t && t.t === "op" && (t.v === "+" || t.v === "-")) {
        this.take();
        left = { k: "bin", op: t.v, a: left, b: this.term() };
      } else return left;
    }
  }

  private startsFactor(t: Tok | undefined): boolean {
    if (!t) return false;
    return t.t === "num" || t.t === "id" || t.t === "fn" || t.t === "(" || t.t === "{" || t.t === "frac" || (t.t === "|" && !this.inAbs);
  }

  private inAbs = false;

  term(): Node {
    let left = this.unary();
    for (;;) {
      const t = this.peek();
      if (t && t.t === "op" && (t.v === "*" || t.v === "/")) {
        this.take();
        left = { k: "bin", op: t.v, a: left, b: this.unary() };
      } else if (this.startsFactor(t)) {
        // Implicit multiplication binds like explicit `*`.
        left = { k: "bin", op: "*", a: left, b: this.power() };
      } else return left;
    }
  }

  unary(): Node {
    const t = this.peek();
    if (t && t.t === "op" && (t.v === "-" || t.v === "+")) {
      this.take();
      const inner = this.unary();
      return t.v === "-" ? { k: "neg", a: inner } : inner;
    }
    return this.power();
  }

  power(): Node {
    let base = this.postfix(this.primary());
    const t = this.peek();
    if (t && t.t === "op" && t.v === "^") {
      this.take();
      if (this.peek()?.t === "{" && this.peek(1)?.t === "deg") {
        this.take();
        this.take();
        this.expect("}");
        return this.postfix({ k: "deg", a: base });
      }
      if (this.peek()?.t === "deg") {
        this.take();
        return this.postfix({ k: "deg", a: base });
      }
      const exponent = this.unaryExponent();
      base = { k: "bin", op: "^", a: base, b: exponent };
    }
    return base;
  }

  /** Right-associative exponent: `2^-1`, `x^{n+1}`, `2^3^2 = 2^(3^2)`. */
  private unaryExponent(): Node {
    const t = this.peek();
    if (t && t.t === "op" && (t.v === "-" || t.v === "+")) {
      this.take();
      const inner = this.unaryExponent();
      return t.v === "-" ? { k: "neg", a: inner } : inner;
    }
    return this.power();
  }

  private postfix(node: Node): Node {
    let n = node;
    for (;;) {
      const t = this.peek();
      if (t && t.t === "op" && t.v === "!") {
        throw new ParseError("Factorials are not supported in answers");
      }
      if (t && t.t === "deg") {
        this.take();
        n = { k: "deg", a: n };
        continue;
      }
      return n;
    }
  }

  private group(open: "(" | "{" | "[", close: ")" | "}" | "]"): Node {
    this.expect(open);
    const saved = this.inAbs;
    this.inAbs = false;
    const inner = this.expr();
    this.inAbs = saved;
    this.expect(close);
    return inner;
  }

  primary(): Node {
    const t = this.peek();
    if (!t) throw new ParseError("Unexpected end of input");
    switch (t.t) {
      case "num":
        this.take();
        return { k: "num", v: t.v };
      case "id":
        this.take();
        return { k: "var", name: t.v };
      case "(":
        return this.group("(", ")");
      case "{":
        return this.group("{", "}");
      case "[":
        return this.group("[", "]");
      case "|": {
        if (this.inAbs) throw new ParseError("Unexpected |");
        this.take();
        const saved = this.inAbs;
        this.inAbs = true;
        const inner = this.expr();
        this.inAbs = saved;
        this.expect("|");
        return { k: "fn", name: "abs", a: inner };
      }
      case "frac": {
        this.take();
        const num = this.group("{", "}");
        const den = this.group("{", "}");
        return { k: "bin", op: "/", a: num, b: den };
      }
      case "fn":
        return this.func();
      default:
        throw new ParseError(`Unexpected ${t.t}`);
    }
  }

  private func(): Node {
    const t = this.take() as { t: "fn"; v: FnName };
    let name: FnName = t.v;
    let base: Node | undefined;
    let outerPower: Node | undefined;

    if (name === "sqrt" && this.peek()?.t === "[") {
      base = this.group("[", "]");
      name = "root";
    }
    if (name === "log" && this.peek()?.t === "_") {
      this.take();
      base = this.peek()?.t === "{" ? this.group("{", "}") : this.primary();
    }
    // `\sin^2 x` means `(\sin x)^2`; `\sin^{-1}` means arcsin.
    if (this.peek()?.t === "op" && (this.peek() as { v: string }).v === "^" && name !== "sqrt" && name !== "root") {
      this.take();
      const p = this.peek()?.t === "{" ? this.group("{", "}") : this.primary();
      if (p.k === "neg" && p.a.k === "num" && p.a.v === 1 && (name === "sin" || name === "cos" || name === "tan")) {
        name = name === "sin" ? "arcsin" : name === "cos" ? "arccos" : "arctan";
      } else {
        outerPower = p;
      }
    }

    let arg: Node;
    const next = this.peek();
    if (next && (next.t === "(" || next.t === "{")) {
      arg = next.t === "(" ? this.group("(", ")") : this.group("{", "}");
    } else if (name === "sqrt" || name === "root") {
      arg = this.power();
    } else {
      // `\sin 2x` → sin(2x): the argument is an implicit product of power-level factors (no +/-).
      arg = this.power();
      while (this.startsFactor(this.peek()) && this.peek()?.t !== "fn") {
        arg = { k: "bin", op: "*", a: arg, b: this.power() };
      }
    }
    const call: Node = base ? { k: "fn", name, a: arg, base } : { k: "fn", name, a: arg };
    return outerPower ? { k: "bin", op: "^", a: call, b: outerPower } : call;
  }
}

export function parseStatement(src: string): Statement {
  const toks = tokenize(src);
  if (toks.length === 0) throw new ParseError("Empty input");
  const p = new Parser(toks);
  const st = p.statement();
  if (!p.atEnd()) throw new ParseError("Unexpected trailing input");
  return st;
}

export function parseExpression(src: string): Node {
  const st = parseStatement(src);
  if (st.kind !== "expr") throw new ParseError("Expected an expression, not an equation or inequality");
  return st.node;
}

export function tryParseStatement(src: string): Statement | null {
  try {
    return parseStatement(src);
  } catch {
    return null;
  }
}

export type AngleMode = "rad" | "deg";

export interface EvalOptions {
  angleMode?: AngleMode;
}

const DEG = Math.PI / 180;

function evalBinary(op: "+" | "-" | "*" | "/" | "^", a: number, b: number): number {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      return b === 0 ? NaN : a / b;
    case "^": {
      if (a < 0 && !Number.isInteger(b)) {
        // Real odd roots of negatives, e.g. (-8)^(1/3) = -2.
        const inv = 1 / b;
        if (Math.abs(inv - Math.round(inv)) < 1e-12 && Math.round(inv) % 2 !== 0) return -Math.pow(-a, b);
        return NaN;
      }
      if (a === 0 && b < 0) return NaN;
      return Math.pow(a, b);
    }
  }
}

/** Numeric evaluation; returns NaN wherever the expression is undefined (domain errors, division by zero). */
export function evaluate(node: Node, vars: Readonly<Record<string, number>>, options: EvalOptions = {}): number {
  const mode = options.angleMode ?? "rad";
  const toRad = (x: number) => (mode === "deg" ? x * DEG : x);
  const fromRad = (x: number) => (mode === "deg" ? x / DEG : x);
  const ev = (n: Node): number => {
    switch (n.k) {
      case "num":
        return n.v;
      case "var": {
        const v = vars[n.name];
        if (v !== undefined) return v;
        if (n.name === "pi") return Math.PI;
        if (n.name === "e") return Math.E;
        return NaN;
      }
      case "neg":
        return -ev(n.a);
      case "deg":
        return mode === "deg" ? ev(n.a) : ev(n.a) * DEG;
      case "bin":
        return evalBinary(n.op, ev(n.a), ev(n.b));
      case "fn": {
        const x = ev(n.a);
        switch (n.name) {
          case "sin":
            return Math.sin(toRad(x));
          case "cos":
            return Math.cos(toRad(x));
          case "tan": {
            const c = Math.cos(toRad(x));
            return Math.abs(c) < 1e-12 ? NaN : Math.tan(toRad(x));
          }
          case "sec": {
            const c = Math.cos(toRad(x));
            return Math.abs(c) < 1e-12 ? NaN : 1 / c;
          }
          case "csc": {
            const s = Math.sin(toRad(x));
            return Math.abs(s) < 1e-12 ? NaN : 1 / s;
          }
          case "cot": {
            const s = Math.sin(toRad(x));
            return Math.abs(s) < 1e-12 ? NaN : Math.cos(toRad(x)) / s;
          }
          case "arcsin":
            return x < -1 || x > 1 ? NaN : fromRad(Math.asin(x));
          case "arccos":
            return x < -1 || x > 1 ? NaN : fromRad(Math.acos(x));
          case "arctan":
            return fromRad(Math.atan(x));
          case "ln":
            return x <= 0 ? NaN : Math.log(x);
          case "log": {
            if (x <= 0) return NaN;
            const base = n.base ? ev(n.base) : 10;
            if (!(base > 0) || base === 1) return NaN;
            return Math.log(x) / Math.log(base);
          }
          case "exp":
            return Math.exp(x);
          case "sqrt":
            return x < 0 ? NaN : Math.sqrt(x);
          case "root": {
            const idx = n.base ? ev(n.base) : 2;
            if (!Number.isInteger(idx) || idx < 2) return NaN;
            if (x < 0) return idx % 2 === 1 ? -Math.pow(-x, 1 / idx) : NaN;
            return Math.pow(x, 1 / idx);
          }
          case "abs":
            return Math.abs(x);
        }
      }
    }
    return NaN;
  };
  const out = ev(node);
  return Number.isFinite(out) ? out : NaN;
}

/** Free variable names (excluding `pi`, and `e` unless `treatEAsVariable`). */
export function freeVariables(node: Node, treatEAsVariable = false): string[] {
  const out = new Set<string>();
  const walk = (n: Node): void => {
    switch (n.k) {
      case "var":
        if (n.name !== "pi" && (treatEAsVariable || n.name !== "e")) out.add(n.name);
        return;
      case "num":
        return;
      case "neg":
      case "deg":
        walk(n.a);
        return;
      case "bin":
        walk(n.a);
        walk(n.b);
        return;
      case "fn":
        walk(n.a);
        if (n.base) walk(n.base);
        return;
    }
  };
  walk(node);
  return [...out].sort();
}

/** True when the expression contains any trig or inverse-trig function (used for degree/radian trap checks). */
export function containsTrig(node: Node): boolean {
  switch (node.k) {
    case "fn":
      return ["sin", "cos", "tan", "sec", "csc", "cot", "arcsin", "arccos", "arctan"].includes(node.name) || containsTrig(node.a);
    case "bin":
      return containsTrig(node.a) || containsTrig(node.b);
    case "neg":
    case "deg":
      return containsTrig(node.a);
    default:
      return false;
  }
}
