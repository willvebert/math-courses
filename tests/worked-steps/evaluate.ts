/**
 * Small evaluator for the LaTeX and inline math students see in hints and worked steps.
 * It shares no code with the course generators, so it can catch their mistakes. It throws on anything it cannot read.
 */
export type Env = Record<string, number>;
export type Fns = Record<string, (x: number) => number>;

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹⁻";

const normalized = new Map<string, string>();
/** The same text is read at many values of x, so each rewrite is kept. */
function normalize(src: string): string {
  let s = normalized.get(src);
  if (s === undefined) normalized.set(src, (s = rewrite(src)));
  return s;
}

function rewrite(src: string): string {
  return src
    .replace(/\\left|\\right|\\[,;:!]/g, "")
    .replace(/\\ /g, " ")
    .replace(/\\\$|\$/g, "")
    .replace(/\^\{?\\circ\}?|°/g, "")
    .replace(/\\text\{ ?(?:sec|min|ft\/sec|ft\/min|ft|mi|hr|m|in|yd|cm|lb|g|kg|oz|km|mm|day|L|mL)\}/g, "")
    .replace(/\\pi|π/g, "@")
    .replace(/\\%|%/g, "#")
    .replace(/\\cdot|\\times|[·×]/g, "*")
    .replace(/\\div|÷/g, ":")
    .replace(/[−–]/g, "-")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^{${[...m].map((c) => (c === "⁻" ? "-" : SUPERSCRIPTS.indexOf(c))).join("")}}`)
    .replace(/\\dfrac|\\tfrac/g, "\\frac")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/\s+/g, "");
}

export function evalMath(src: string, env: Env = {}, fns: Fns = {}): number {
  const s = normalize(src);
  if (/\\(?!frac|sqrt)/.test(s)) throw new Error(`command in ${s}`);
  let i = 0;
  let absDepth = 0;
  const peek = () => s[i];
  const eat = (c: string) => {
    if (s[i] !== c) throw new Error(`expected ${c} in ${s}`);
    i++;
  };
  const look = (c: string): number => {
    if (c === "@") return Math.PI;
    if (!(c in env)) throw new Error(`unknown ${c} in ${s}`);
    return env[c]!;
  };
  const isLetter = (c: string | undefined) => c !== undefined && /[a-zA-Z@\uE000-\uF8FF]/.test(c);
  /** Runs `f` with the absolute-value nesting reset, so a closing bar is matched to the right opening bar. */
  const nested = <T>(f: () => T): T => {
    const saved = absDepth;
    absDepth = 0;
    const v = f();
    absDepth = saved;
    return v;
  };

  function sum(): number {
    let v = 0;
    let first = true;
    while (first || peek() === "+" || peek() === "-") {
      let sign = 1;
      if (peek() === "+") i++;
      while (peek() === "-") {
        i++;
        sign = -sign;
      }
      v += sign * product();
      first = false;
    }
    return v;
  }
  function product(): number {
    let v = power();
    for (;;) {
      const c = peek();
      if (c === "*") {
        i++;
        v *= signed();
      } else if (c === ":" || c === "/") {
        i++;
        v /= signed();
      } else if (c !== undefined && (/[\d.(\\√]/.test(c) || isLetter(c) || (c === "|" && absDepth === 0))) v *= power();
      else return v;
    }
  }
  function signed(): number {
    if (peek() !== "-") return power();
    i++;
    return -power();
  }
  function power(): number {
    let v = atom();
    while (peek() === "#") {
      i++;
      v /= 100;
    }
    if (peek() === "^") {
      i++;
      const neg = peek() === "-" ? (i++, -1) : 1;
      v = Math.pow(v, neg * nested(exponent));
    }
    return v;
  }
  function exponent(): number {
    if (peek() === "(") return paren();
    const digits = /^\d+/.exec(s.slice(i));
    if (!digits) return group();
    i += digits[0].length;
    return Number(digits[0]);
  }
  function paren(): number {
    eat("(");
    const v = nested(sum);
    eat(")");
    return v;
  }
  function group(): number {
    if (peek() === "{") {
      i++;
      const v = nested(sum);
      eat("}");
      return v;
    }
    const c = s[i++];
    if (c !== undefined && /\d/.test(c)) return Number(c);
    if (isLetter(c)) return look(c!);
    throw new Error(`group in ${s}`);
  }
  function atom(): number {
    const c = peek();
    if (c === undefined) throw new Error(`unfinished ${s}`);
    if (/[\d.]/.test(c)) {
      const t = /^[\d.]+/.exec(s.slice(i))![0];
      i += t.length;
      const n = Number(t);
      if (!Number.isFinite(n)) throw new Error(`number ${t}`);
      // A whole number touching a plain numeric fraction is a mixed number.
      return Number.isInteger(n) && /^\\frac\{\d+\}\{\d+\}/.test(s.slice(i)) ? n + power() : n;
    }
    if (c === "(") return paren();
    if (c === "{") return group();
    if (c === "|") {
      i++;
      absDepth++;
      const v = sum();
      absDepth--;
      eat("|");
      return Math.abs(v);
    }
    if (c === "√") {
      i++;
      return Math.sqrt(atom());
    }
    if (s.startsWith("\\frac", i)) {
      i += 5;
      const top = group();
      return top / group();
    }
    if (s.startsWith("\\sqrt", i)) {
      i += 5;
      const index = /^\[(\d+)\]/.exec(s.slice(i));
      if (index) i += index[0].length;
      const n = index ? Number(index[1]) : 2;
      const v = group();
      return n % 2 ? Math.sign(v) * Math.pow(Math.abs(v), 1 / n) : Math.pow(v, 1 / n);
    }
    if (isLetter(c)) {
      i++;
      if (c in fns && peek() === "(") return fns[c]!(paren());
      return look(c);
    }
    throw new Error(`cannot read ${s.slice(i)}`);
  }

  const v = sum();
  if (i !== s.length) throw new Error(`leftover ${s.slice(i)} in ${s}`);
  return v;
}

const RELATION = /(\\leq?(?![a-z])|\\geq?(?![a-z])|\\neq?(?![a-z])|\\approx|[=<>≤≥≈≠])/;

export const hasRelation = (s: string) => RELATION.test(s);

/** Sides and relation signs of a chain such as `a = b < c`, alternating. */
export const chain = (s: string) => s.split(RELATION);

export function close(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
}

export function holds(statement: string, env: Env = {}, fns: Fns = {}): boolean {
  const parts = chain(statement);
  if (parts.length < 3) throw new Error(`no relation in ${statement}`);
  let ok = true;
  for (let k = 1; k < parts.length; k += 2) {
    const a = evalMath(parts[k - 1]!, env, fns);
    const b = evalMath(parts[k + 1]!, env, fns);
    const rel = parts[k]!;
    if (rel === "=") ok &&= close(a, b);
    // Rounded to at least the nearest tenth, the coarsest rounding any skill asks for.
    else if (/approx|≈/.test(rel)) ok &&= Math.abs(a - b) <= 0.0501;
    else if (/ne|≠/.test(rel)) ok &&= !close(a, b);
    else if (/le|≤/.test(rel)) ok &&= a <= b + 1e-9;
    else if (/ge|≥/.test(rel)) ok &&= a >= b - 1e-9;
    else if (rel === "<") ok &&= a < b - 1e-9;
    else ok &&= a > b + 1e-9;
  }
  return ok;
}

/** Letters used as variables, including the private-use stand-ins for names such as `a_1`. */
export const variables = (s: string) =>
  new Set(s.replace(/\\text\{[^{}]*\}|\\[a-zA-Z]+/g, " ").match(/[a-zA-Z\uE000-\uF8FF]/g) ?? []);
