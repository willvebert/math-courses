/** Raw-to-scale conversion for the ACT cartridge (`04` §1, `06` §8). Light module: labs import it without the generators. */
import { config } from "./config.ts";

/** Scale score from a raw score: the form's own table when we hold one, otherwise the average table. */
export function rawToScale(raw: number, formId?: string): number {
  const sc = config.scoring;
  if (!sc) throw new Error("scoring missing from the ACT config");
  const r = Math.max(0, Math.min(sc.questionsScored, Math.round(raw)));
  const table = (formId && sc.rawToScaleByForm?.[formId]) || sc.rawToScaleDefault;
  return table[String(r)] as number;
}

/** `[scale - 2, scale + 2]` clamped to 1-36, labelled as an estimate by the caller. */
export function estimateRange(raw: number, formId?: string): [number, number] {
  const s = rawToScale(raw, formId);
  const h = config.scoring?.estimateHalfRange ?? 2;
  return [Math.max(1, s - h), Math.min(36, s + h)];
}

/** Smallest raw score whose scale score reaches `scale` (the raw to aim for), or 41 when no raw score does. */
export function rawForScale(scale: number, formId?: string): number {
  const max = config.scoring?.questionsScored ?? 41;
  for (let r = 0; r <= max; r++) if (rawToScale(r, formId) >= scale) return r;
  return max;
}
