/**
 * Golden-seed harness core: loads a v1 cartridge engine (`courses/<slug>/course-config.js` + `engine.js`) into an
 * isolated `vm` context and produces one stable hash per generated problem. Used by `capture.mjs` (writes
 * `tests/golden/<course>.json`) and `tests/golden/parity.test.ts` (recomputes and compares).
 *
 * In Phase 2 the TypeScript ports are checked against these same snapshots; any intended difference must be listed
 * in `tests/golden/allowlist.json` with a reason.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

export const GOLDEN_SEEDS = 200;
export const FULL_OUTPUT_SEEDS = 5;

/** Course → how v1 `generate()` is called for each of its two surfaces. */
export const COURSES = {
  "sat-math": {
    surfaces: ["desktop", "mobile"],
    call: (Engine, skillId, seed, surface) => Engine.generate(skillId, seed, { surface })
  },
  "act-math": {
    surfaces: ["desktop", "mobile"],
    call: (Engine, skillId, seed, surface) => Engine.generate(skillId, seed, { surface })
  },
  // Prealgebra's public Engine.generate is the core-compatible wrapper (`generateCore`) that study-desk.js and
  // drill-app.js call; it maps surface → legacy mode and normalizes the problem, so snapshot that.
  prealgebra: {
    surfaces: ["desktop", "mobile"],
    call: (Engine, skillId, seed, surface) => Engine.generate(skillId, seed, { surface })
  }
};

export function loadV1Engine(rootDir, courseId) {
  const dir = path.join(rootDir, "courses", courseId);
  const sandbox = { console, Math, Date, JSON, Number, String, Array, Object, Set, Map, RegExp, Error, Uint8Array, Intl };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  for (const file of ["course-config.js", "engine.js"]) {
    const src = fs.readFileSync(path.join(dir, file), "utf8");
    vm.runInContext(src, sandbox, { filename: `${courseId}/${file}` });
  }
  if (!sandbox.Engine) throw new Error(`${courseId}: engine.js did not register root.Engine`);
  return sandbox.Engine;
}

/** Key-sorted JSON with functions/undefined dropped, -0 normalized, so hashes are stable across runtimes. */
export function canonicalize(value) {
  if (value === null) return null;
  if (typeof value === "number") return Object.is(value, -0) ? 0 : Number.isFinite(value) ? value : String(value);
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.map((v) => (v === undefined || typeof v === "function" ? null : canonicalize(v)));
  if (typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      const v = value[key];
      if (v === undefined || typeof v === "function") continue;
      out[key] = canonicalize(v);
    }
    return out;
  }
  return null;
}

export function hashProblem(problem) {
  return createHash("sha256").update(JSON.stringify(canonicalize(problem))).digest("hex").slice(0, 12);
}

export function skillIds(Engine) {
  const gens = Engine._generators || Engine.SKILLS;
  if (!gens) throw new Error("Engine exposes neither _generators nor SKILLS");
  return Object.keys(gens).sort();
}

/** Builds the snapshot for one course: `{ skills: { [skillId]: { [surface]: string[] (200 hashes) } }, full }`. */
export function buildSnapshot(rootDir, courseId) {
  const spec = COURSES[courseId];
  if (!spec) throw new Error(`Unknown golden course ${courseId}`);
  const Engine = loadV1Engine(rootDir, courseId);
  const skills = {};
  const full = {};
  for (const skillId of skillIds(Engine)) {
    skills[skillId] = {};
    for (const surface of spec.surfaces) {
      const hashes = [];
      for (let seed = 1; seed <= GOLDEN_SEEDS; seed++) {
        let problem;
        try {
          problem = spec.call(Engine, skillId, seed, surface);
        } catch (err) {
          problem = { __error: err instanceof Error ? err.message : String(err) };
        }
        hashes.push(hashProblem(problem));
        if (seed <= FULL_OUTPUT_SEEDS) {
          full[`${skillId}|${surface}|${seed}`] = canonicalize(problem);
        }
      }
      skills[skillId][surface] = hashes;
    }
  }
  return { courseId, seeds: GOLDEN_SEEDS, surfaces: spec.surfaces, skills, full };
}
