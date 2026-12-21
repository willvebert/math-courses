/**
 * Fidelity helpers (spec 07 §8): the near-copy check against a private blocklist and the style fingerprint.
 * The blocklist lives outside the repo (spec 02 §7); only normalized-stem hashes are ever compared.
 */
import type { ProblemObject } from "@vdm/contracts";
import { hashSeed } from "@vdm/math-kernel";
import { CLOSERS, metaOf } from "./kit.ts";

/** Lowercase, math spans and digits masked, punctuation collapsed: "change the numbers" still collides. */
export const normalizeStem = (stem: string): string =>
  stem.toLowerCase().replace(/\$[^$]*\$/g, "#").replace(/[0-9]+/g, "#").replace(/[^a-z#]+/g, " ").trim();
export const stemHash = (stem: string): number => hashSeed(normalizeStem(stem));

const SHINGLE = 4;
/** Hashes of every 4-word window of the normalized stem (the whole stem when it is shorter). Math spans and digits are masked. */
export function stemShingles(stem: string): number[] {
  const w = normalizeStem(stem).split(" ").filter(Boolean);
  if (w.length <= SHINGLE) return [hashSeed(w.join(" "))];
  const out = new Set<number>();
  for (let i = 0; i + SHINGLE <= w.length; i++) out.add(hashSeed(w.slice(i, i + SHINGLE).join(" ")));
  return [...out];
}

/** Private blocklist file: shingle hashes per official stem, never the stems themselves. */
export interface Blocklist { version: 1; stems: number[][] }

/** Build the blocklist from private text: one official stem per blank-line-separated block. Run outside the repo. */
export function buildBlocklist(privateText: string): Blocklist {
  const stems = privateText.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map(stemShingles);
  return { version: 1, stems };
}

/** Overlap needed to call a stem a near copy: this share of the shorter stem's shingles appear in the other. */
export const NEAR_COPY_OVERLAP = 0.6;

/**
 * Items that equal, or heavily overlap, a blocked stem. A `Set<number>` is the exact-stem form (whole-stem hashes);
 * a `Blocklist` also catches reworded copies through shared 4-word shingles.
 */
export function nearCopyHits(items: readonly ProblemObject[], blocklist: ReadonlySet<number> | Blocklist): ProblemObject[] {
  if (blocklist instanceof Set) return items.filter((p) => blocklist.has(stemHash(p.promptText)));
  const blocked = (blocklist as Blocklist).stems.map((h) => new Set(h));
  return items.filter((p) => {
    const mine = new Set(stemShingles(p.promptText));
    return blocked.some((b) => {
      let shared = 0;
      for (const h of mine) if (b.has(h)) shared++;
      return shared / Math.min(mine.size, b.size) >= NEAR_COPY_OVERLAP;
    });
  });
}

/** True when the stem's last sentence (ignoring a trailing "(Note: ...)") is a question carrying its declared stock closer. */
export function endsWithCloser(p: ProblemObject): boolean {
  const m = metaOf(p);
  const body = p.promptText.replace(/\s*\(Note:[^)]*\)\s*$/, "").trim();
  const sentences = body.split(/(?<=[.?!])\s+/).filter(Boolean);
  const last = sentences[sentences.length - 1] ?? "";
  return /\?$/.test(last) && CLOSERS[m.closer].test(last);
}

export const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  if (s.length === 0) return 0;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? (s[mid] as number) : ((s[mid - 1] as number) + (s[mid] as number)) / 2;
};
export const percentile = (xs: readonly number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? 0 : (s[Math.min(s.length - 1, Math.floor(p * s.length))] as number);
};
