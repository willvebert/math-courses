/** Every v2 SQL statement must use an index or primary key: EXPLAIN QUERY PLAN may never show a full SCAN of a v2 table. */
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { EXPLANATION_SQL, V1_SQL, V2_SQL } from "../../server/sql.ts";

const V2_TABLES = [
  "learning_concept_mastery",
  "learning_unit_overrides",
  "learning_assessment_attempts",
  "learning_problem_reports",
  "learning_user_accommodations",
  "learning_course_goals",
  "learning_written_explanations"
];

function placeholders(sql: string): unknown[] {
  return Array.from({ length: (sql.match(/\?/g) ?? []).length }, () => "x");
}

async function plan(sql: string): Promise<string[]> {
  const res = await env.DB.prepare(`EXPLAIN QUERY PLAN ${sql}`)
    .bind(...placeholders(sql))
    .all<{ detail: string }>();
  return res.results.map((r) => r.detail);
}

describe("EXPLAIN QUERY PLAN", () => {
  it.each(Object.entries({ ...V2_SQL, ...EXPLANATION_SQL }))("%s never scans a v2 table", async (_name, sql) => {
    const details = await plan(sql);
    expect(details.join("\n"), sql).not.toMatch(/^SCAN learning_events\b/m);
    // Written explanations are joined under short names.
    expect(details.join("\n"), sql).not.toMatch(/^SCAN (e|p|t|pt|u)\b/m);
    for (const d of details) {
      for (const t of V2_TABLES) {
        expect(d, `${sql}\n→ ${d}`).not.toMatch(new RegExp(`^SCAN ${t}\\b`));
      }
    }
  });

  it.each(Object.entries(V1_SQL))("v1 statement %s reused by v2 routes uses its key", async (_name, sql) => {
    const details = await plan(sql);
    expect(details.join("\n")).not.toMatch(/^SCAN learning_(course_state|mentor_notes|events)\b/m);
  });

  it("the check itself detects an unindexed full scan", async () => {
    const details = await plan("SELECT id FROM learning_problem_reports WHERE note = ? LIMIT 5");
    expect(details.some((d) => /^SCAN learning_problem_reports\b/.test(d))).toBe(true);
  });

  it("every v2 read has an explicit LIMIT", () => {
    for (const [name, sql] of Object.entries({ ...V2_SQL, ...EXPLANATION_SQL })) {
      if (/^\s*SELECT/i.test(sql)) expect(sql, name).toMatch(/\bLIMIT\s+\d+/i);
    }
  });
});
