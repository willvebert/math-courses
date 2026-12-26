/** The tutor page works out failed and stuck checks on the server, which has no course configs: every course must match its rule. */
import { describe, expect, it } from "vitest";
import { config as act } from "../../courses/act-math/config.ts";
import { config as algebra1 } from "../../courses/algebra1/config.ts";
import { config as algebra2 } from "../../courses/algebra2/config.ts";
import { config as geometry } from "../../courses/geometry/config.ts";
import { config as prealgebra } from "../../courses/prealgebra/config.ts";
import { config as sat } from "../../courses/sat-math/config.ts";
import { STUCK_FAILED_TRIES, V2_SQL } from "../../server/sql.ts";

describe.each([act, algebra1, algebra2, geometry, prealgebra, sat].map((c) => [c.id, c] as const))("%s", (_id, config) => {
  it("uses the pass mark and retake count the server assumes", () => {
    expect(V2_SQL.unitCheckStatus).toContain(`a.pct < ${config.unitGating.defaultPassPct} `);
    expect(config.unitGating.tutorAlertAfterFailedRetakes + 1).toBe(STUCK_FAILED_TRIES);
  });

  it("only unit checks have ids the server reads as unit checks", () => {
    const gates = config.units.map((u) => u.gateAssessmentId ?? u.id).sort();
    const matched = config.assessments.map((a) => a.id).filter((id) => /^U[0-9]/.test(id)).sort();
    expect(matched).toEqual(gates);
  });
});
