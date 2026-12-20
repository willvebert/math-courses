/** Offline distribution calculator (kernel `evalDist`), with labelled fields instead of v1's JSON box. */
import { useState } from "preact/hooks";
import { evalDist, type DistName } from "@vdm/math-kernel";

const FIELDS: Record<DistName, Array<{ key: string; label: string; placeholder?: string }>> = {
  normalCdf: [{ key: "lower", label: "Lower", placeholder: "-inf" }, { key: "upper", label: "Upper", placeholder: "inf" }, { key: "mean", label: "Mean", placeholder: "0" }, { key: "sd", label: "SD", placeholder: "1" }],
  invNormal: [{ key: "area", label: "Area (left)" }, { key: "mean", label: "Mean", placeholder: "0" }, { key: "sd", label: "SD", placeholder: "1" }],
  binomPmf: [{ key: "n", label: "Trials n" }, { key: "p", label: "Probability p" }, { key: "k", label: "Successes k" }],
  binomCdf: [{ key: "n", label: "Trials n" }, { key: "p", label: "Probability p" }, { key: "k", label: "At most k" }],
  tCdf: [{ key: "lower", label: "Lower", placeholder: "-inf" }, { key: "upper", label: "Upper", placeholder: "inf" }, { key: "df", label: "df" }],
  invT: [{ key: "area", label: "Area (left)" }, { key: "df", label: "df" }],
  chiSqUpperCdf: [{ key: "x", label: "χ² value" }, { key: "df", label: "df" }]
};

export function StatsCalc() {
  const [fn, setFn] = useState<DistName>("normalCdf");
  const [vals, setVals] = useState<Record<string, string>>({});
  const [out, setOut] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div class="sci-calc-wrap stack-sm" data-testid="stats-calc">
      <strong>Offline Statistics Distributions</strong>
      <label class="field">
        <span class="field-label">Function</span>
        <select
          value={fn}
          onChange={(e) => {
            setFn((e.currentTarget as HTMLSelectElement).value as DistName);
            setVals({});
            setOut(null);
          }}
        >
          {Object.keys(FIELDS).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>
      {FIELDS[fn].map((f) => (
        <label key={f.key} class="field">
          <span class="field-label">{f.label}</span>
          <input
            type="text"
            inputMode="decimal"
            placeholder={f.placeholder ?? ""}
            value={vals[f.key] ?? ""}
            onInput={(e) => setVals({ ...vals, [f.key]: (e.currentTarget as HTMLInputElement).value })}
          />
        </label>
      ))}
      <button
        type="button"
        class="btn btn-primary btn-sm"
        onClick={() => {
          const r = evalDist(fn, vals);
          setOut(r.ok ? { ok: true, text: `Result: ${r.formatted}` } : { ok: false, text: r.error });
        }}
      >
        Evaluate
      </button>
      {out ? <div class={`alert ${out.ok ? "alert-info" : "alert-error"}`}>{out.text}</div> : null}
    </div>
  );
}
