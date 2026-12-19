#!/usr/bin/env node
/**
 * Captures golden-seed snapshots from the v1 engines: `npm run golden:capture [course...]`.
 * Run ONLY to (re)baseline from v1 behavior; never to make a failing parity test pass.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSnapshot, COURSES } from "./v1-engines.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "tests", "golden");
const requested = process.argv.slice(2);
const courses = requested.length ? requested : Object.keys(COURSES);

fs.mkdirSync(OUT, { recursive: true });
for (const courseId of courses) {
  const started = Date.now();
  const snap = buildSnapshot(ROOT, courseId);
  const file = path.join(OUT, `${courseId}.json`);
  fs.writeFileSync(file, JSON.stringify(snap) + "\n");
  const n = Object.keys(snap.skills).length;
  console.log(`${courseId}: ${n} skills × ${snap.surfaces.length} surfaces × ${snap.seeds} seeds → ${path.relative(ROOT, file)} (${Date.now() - started} ms)`);
}
