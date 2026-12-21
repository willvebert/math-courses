/**
 * Build the private near-copy blocklist for the ACT generators (spec 02 §7, 07 §8).
 *
 *   npm run act:blocklist -- <private-stems.txt> <blocklist.json>
 *
 * Input: official question stems, one per blank-line-separated block, kept OUTSIDE this repository.
 * Output: shingle hashes only (no question text). Keep it outside the repository too, then run
 *   ACT_BLOCKLIST=<blocklist.json> npx vitest run tests/act/act-generators.test.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { buildBlocklist } from "../../courses/act-math/generators/fidelity.ts";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("usage: npm run act:blocklist -- <private-stems.txt> <blocklist.json>");
  process.exit(1);
}
const list = buildBlocklist(readFileSync(input, "utf8"));
writeFileSync(output, JSON.stringify(list));
console.log(`${list.stems.length} stems hashed`);
