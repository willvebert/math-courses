/** Offline scientific calculator built on the kernel's CSP-safe parser (no eval). */
import { useState } from "preact/hooks";
import { evaluate, parseExpression, type AngleMode } from "@vdm/math-kernel";

const KEYS = [
  "sin(", "cos(", "tan(", "ln(", "log(",
  "sqrt(", "^", "(", ")", "abs(",
  "7", "8", "9", "/", "pi",
  "4", "5", "6", "*", "e",
  "1", "2", "3", "-", "±",
  "0", ".", "⌫", "+", "="
] as const;
const OPS = new Set(["+", "-", "*", "/", "^"]);
const INVERSE: Record<string, string> = { "sin(": "arcsin(", "cos(": "arccos(", "tan(": "arctan(", "ln(": "exp(", "log(": "10^(" };

export function evaluateScientific(expr: string, angleMode: AngleMode): number {
  const src = expr.replace(/π/g, "pi").trim();
  if (!src) return NaN;
  return evaluate(parseExpression(src), {}, { angleMode });
}

export function formatResult(v: number): string {
  return String(Number(v.toPrecision(10)));
}

export function ScientificCalc(props: { defaultAngle?: AngleMode; banner?: string }) {
  const [angle, setAngle] = useState<AngleMode>(props.defaultAngle ?? "deg");
  const [inv, setInv] = useState(false);
  const [expr, setExpr] = useState("");
  const [display, setDisplay] = useState("0");

  function press(k: (typeof KEYS)[number]) {
    let next = expr;
    if (k === "⌫") next = expr.slice(0, -1);
    else if (k === "±") next = expr.startsWith("-") ? expr.slice(1) : `-${expr}`;
    else if (k === "=") {
      let out: string;
      try {
        const v = evaluateScientific(expr, angle);
        out = Number.isFinite(v) ? formatResult(v) : "Error";
      } catch {
        out = "Error";
      }
      setDisplay(out);
      setExpr(out === "Error" ? "" : out);
      return;
    } else next = expr + (inv && INVERSE[k] ? INVERSE[k] : k);
    setExpr(next);
    setDisplay(next || "0");
  }

  return (
    <div class="sci-calc-wrap" data-testid="sci-calc">
      {props.banner ? <div class="alert alert-warn">{props.banner}</div> : null}
      <div class="row-between">
        <button type="button" class={`btn btn-sm ${angle === "rad" ? "btn-amber" : "btn-ghost"}`} onClick={() => setAngle(angle === "deg" ? "rad" : "deg")} aria-label="Toggle angle mode">
          {angle.toUpperCase()}
        </button>
        <button type="button" class={`btn btn-sm ${inv ? "btn-secondary" : "btn-ghost"}`} aria-pressed={inv} onClick={() => setInv(!inv)}>
          2nd / Inv
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          onClick={() => {
            setExpr("");
            setDisplay("0");
          }}
        >
          Clear
        </button>
      </div>
      <div class="sci-display" aria-live="polite" data-testid="sci-display">
        {display}
      </div>
      <div class="sci-grid">
        {KEYS.map((k) => (
          <button key={k} type="button" class={`sci-key${k === "=" ? " eq" : OPS.has(k) ? " op" : ""}`} onClick={() => press(k)}>
            {inv && INVERSE[k] ? INVERSE[k].replace("(", "") : k}
          </button>
        ))}
      </div>
    </div>
  );
}
