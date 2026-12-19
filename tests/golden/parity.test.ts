/**
 * Golden-seed parity: regenerates every skill × surface × seed (1–200) and compares one hash per problem with the
 * committed snapshot. Phase 1 runs the v1 engines (guarding the snapshot itself and v1 determinism); Phase 2 points
 * the same comparison at the TypeScript course ports. Differences are allowed only via `allowlist.json`.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildSnapshot, COURSES, GOLDEN_SEEDS, type GoldenSnapshot } from "../../scripts/golden/v1-engines.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

interface AllowEntry {
  course: string;
  skill: string;
  surface: string;
  seeds: number[] | "*";
  reason: string;
}
const allow = (JSON.parse(fs.readFileSync(path.join(ROOT, "tests/golden/allowlist.json"), "utf8")) as { entries: AllowEntry[] }).entries;

function allowed(course: string, skill: string, surface: string, seed: number): boolean {
  return allow.some(
    (e) => e.course === course && e.skill === skill && (e.surface === "*" || e.surface === surface) && (e.seeds === "*" || e.seeds.includes(seed))
  );
}

describe("golden allowlist", () => {
  it("every entry names a reason", () => {
    for (const e of allow) expect(e.reason.trim().length, JSON.stringify(e)).toBeGreaterThan(10);
  });
});

describe.each(Object.keys(COURSES))("golden parity: %s", (courseId) => {
  const stored = JSON.parse(fs.readFileSync(path.join(ROOT, `tests/golden/${courseId}.json`), "utf8")) as GoldenSnapshot;
  const fresh = buildSnapshot(ROOT, courseId);

  it(`covers ${GOLDEN_SEEDS} seeds on both surfaces for every skill`, () => {
    expect(stored.seeds).toBe(GOLDEN_SEEDS);
    expect(Object.keys(fresh.skills)).toEqual(Object.keys(stored.skills));
    for (const [skill, bySurface] of Object.entries(stored.skills)) {
      expect(Object.keys(bySurface), skill).toEqual(COURSES[courseId]?.surfaces);
      for (const hashes of Object.values(bySurface)) expect(hashes).toHaveLength(GOLDEN_SEEDS);
    }
  });

  it("every problem hash matches the snapshot (or is allowlisted)", () => {
    const mismatches: string[] = [];
    for (const [skill, bySurface] of Object.entries(stored.skills)) {
      for (const [surface, hashes] of Object.entries(bySurface)) {
        hashes.forEach((h, i) => {
          const seed = i + 1;
          if (fresh.skills[skill]?.[surface]?.[i] !== h && !allowed(courseId, skill, surface, seed)) mismatches.push(`${skill}|${surface}|${seed}`);
        });
      }
    }
    expect(mismatches.slice(0, 20), `${mismatches.length} mismatches`).toEqual([]);
  });

  it("full output for seeds 1–5 matches exactly", () => {
    expect(fresh.full).toEqual(stored.full);
  });
});
