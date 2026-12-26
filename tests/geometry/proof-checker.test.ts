/** The proof checker: any valid order passes, the first unsupported line is named, and tests give partial credit. */
import { describe, expect, it } from "vitest";
import { AttemptItemSchema, CreateAttemptRequestSchema, ProblemObjectSchema, ProofSchema, type Proof } from "@vdm/contracts";
import { MAX_PROOF_LINES, checkProof, formatProof, gradeProof, parseProof, proofInWords, stepsLeft } from "@vdm/math-kernel";
import { SAMPLE_PROOF, SAMPLE_PROOF_DATA as P } from "../../packages/core/dev/geometry-samples.ts";

// s2 m∥n (given), s1 ∠1≅∠2, s7 ∠1≅∠3 (given), s4 ∠2≅∠3, s5 p∥q (prove)
const RIGHT = "s2:r1;s1:r2;s7:r1;s4:r6;s5:r5";
const third = 1 / 3;

describe("proof checker", () => {
  it("accepts every order in which each line follows from the lines above, and no other order", () => {
    const lines = RIGHT.split(";");
    const orders = (xs: string[]): string[][] => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
    const passing = orders(lines).filter((o) => gradeProof(P, o.join(";")).status === "correct").map((o) => o.map((l) => l.slice(0, 2)).join(" "));
    expect(passing.sort()).toEqual(["s2 s1 s7 s4 s5", "s2 s7 s1 s4 s5", "s7 s2 s1 s4 s5"]);
  });

  it("allows a true extra line and blank rows, and needs a given to be written before it is used", () => {
    expect(gradeProof(P, `${RIGHT};s4:r4`).status).toBe("correct");
    expect(gradeProof(P, "s2:r1;-:-;s1:r2;s7:r1;s4:r6;s5:r5").status).toBe("correct");
    const r = gradeProof(P, "s2:r1;s1:r2;s4:r6;s5:r5");
    expect(r.status).toBe("incorrect");
    expect(r.feedback).toContain("line 3");
    expect(r.misconceptionTag).toBe("missing_line");
  });

  it("lets the figure alone support a line, such as vertical angles, when a rule needs nothing", () => {
    const vertical = P.rules.find((r) => r.shows !== P.prove)!;
    const Q: Proof = ProofSchema.parse({ ...P, rules: [...P.rules.filter((r) => r !== vertical), { ...vertical, needs: [] }] });
    const line = `${vertical.shows}:${vertical.reason}`;
    expect(checkProof(P, line).lines).toEqual(["unsupported"]);
    expect(checkProof(Q, line).lines).toEqual(["supported"]);
  });

  it("names the first unsupported line and the reason it fails", () => {
    const cases: Array<[string, number, string, string]> = [
      ["s2:r1;s1:r2;s7:r1;s4:r6;s5:r4", 5, "converse_swap", "converse"],
      ["s2:r1;s7:r1;s4:r4;s5:r5", 3, "circular_reasoning", "what you are proving"],
      ["s2:r1;s7:r1;s4:r6;s1:r2;s5:r5", 3, "line_order", "comes later"],
      ["s2:r1;s1:r1;s7:r1;s4:r6;s5:r5", 2, "reason_mismatch", "not one of the given facts"],
      ["s2:r1;s1:r7;s7:r1;s4:r6;s5:r5", 2, "reason_mismatch", "share one vertex"],
      ["s2:r1;s1:r2;s7:r1;s6:r2;s4:r6;s5:r5", 4, "reason_mismatch", "does not lead"]
    ];
    for (const [value, line, tag, words] of cases) {
      const r = gradeProof(P, value);
      expect(r.status, value).toBe("incorrect");
      expect(r.feedback, value).toContain(`line ${line}.`);
      expect(r.feedback, value).toContain(words);
      expect(r.misconceptionTag, value).toBe(tag);
    }
  });

  describe("a reason whose rule is true in the figure but cannot be used yet", () => {
    // Given J≅L and M is the midpoint. ASA works. AAS is true too, but K≅N can only be shown after the triangles are congruent.
    const NOTE = "Segment JM joins the vertices of the two angles, so it is the included side.";
    const base = {
      statements: ["J≅L", "M is the midpoint", "JM≅LM", "JMK≅LMN", "K≅N", "JKM≅LNM"].map((text, i) => ({ id: `s${i + 1}`, text })),
      reasons: ["Given", "Midpoint", "Vertical angles", "ASA", "AAS", "Matching parts", "Third angles"].map((text, i) => ({ id: `r${i + 1}`, text })),
      givens: ["s1", "s2"], givenReason: "r1", prove: "s6",
      rules: [
        { reason: "r2", needs: ["s2"], shows: "s3" }, { reason: "r3", needs: [], shows: "s4" },
        { reason: "r4", needs: ["s1", "s3", "s4"], shows: "s6" }, { reason: "r5", needs: ["s4", "s5", "s3"], shows: "s6" },
        { reason: "r6", needs: ["s6"], shows: "s5" }, { reason: "r6", needs: ["s6"], shows: "s3" }
      ],
      mistakes: [{ statement: "s6", reason: "r5", tag: "included_side", feedback: NOTE }],
      answer: [["s1", "r1"], ["s2", "r1"], ["s3", "r2"], ["s4", "r3"], ["s6", "r4"]].map(([statement, reason]) => ({ statement, reason }))
    };
    const T = ProofSchema.parse(base);
    const parts = "s1:r1;s2:r1;s3:r2;s4:r3";

    it("shows the note written for that mistake, even when the facts it needs are listed below", () => {
      for (const v of [`${parts};s6:r5`, `${parts};s6:r5;s5:r6`]) {
        const r = gradeProof(T, v);
        expect(r.feedback, v).toBe(`**Look at line 5.** ${NOTE}`);
        expect(r.misconceptionTag, v).toBe("included_side");
      }
      const bare = gradeProof(ProofSchema.parse({ ...base, mistakes: [] }), `${parts};s6:r5`);
      expect(bare.feedback).toContain("cannot be shown before this line");
      expect(bare.misconceptionTag).toBe("reason_mismatch");
    });

    it("keeps the missing-line and line-order messages when the student is on a valid route", () => {
      // With the third angles shown first, AAS is a second right answer, so the note would be false.
      const both = ProofSchema.parse({ ...base, rules: [...base.rules, { reason: "r7", needs: ["s1", "s4"], shows: "s5" }] });
      expect(gradeProof(both, `${parts};s5:r7;s6:r5`).status).toBe("correct");
      expect(gradeProof(both, `${parts};s6:r5`).misconceptionTag).toBe("missing_line");
      expect(gradeProof(both, `${parts};s6:r5;s5:r7`).misconceptionTag).toBe("line_order");
      expect(gradeProof(T, "s1:r1;s2:r1;s3:r2;s6:r4").misconceptionTag).toBe("missing_line");
      expect(gradeProof(T, "s1:r1;s2:r1;s3:r6;s4:r3;s6:r4").misconceptionTag).toBe("circular_reasoning");
    });
  });

  it("calls a line that rests on the goal circular, even when another route reaches the goal", () => {
    // Given PQ≅PS and QR≅SR. SSS proves the triangles congruent. SAS would need an angle that only the congruence shows.
    const base = {
      statements: ["PQ≅PS", "QR≅SR", "PR≅PR", "QPR≅SPR", "PQR≅PSR", "PR bisects QPS"].map((text, i) => ({ id: `s${i + 1}`, text })),
      reasons: ["Given", "Reflexive", "SSS", "SAS", "Matching parts", "Bisector"].map((text, i) => ({ id: `r${i + 1}`, text })),
      givens: ["s1", "s2"], givenReason: "r1", prove: "s5",
      rules: [
        { reason: "r2", needs: [], shows: "s3" }, { reason: "r3", needs: ["s1", "s2", "s3"], shows: "s5" }, { reason: "r4", needs: ["s1", "s3", "s4"], shows: "s5" },
        { reason: "r5", needs: ["s5"], shows: "s4" }, { reason: "r6", needs: ["s4"], shows: "s6" }
      ],
      mistakes: [],
      answer: [["s1", "r1"], ["s2", "r1"], ["s3", "r2"], ["s5", "r3"]].map(([statement, reason]) => ({ statement, reason }))
    };
    const T = ProofSchema.parse(base);
    const start = "s1:r1;s2:r1;s3:r2";
    // Directly from the goal, and through a fact that only the goal shows.
    for (const v of [`${start};s4:r5;s5:r4`, `${start};s6:r6;s5:r3`]) {
      const r = gradeProof(T, v);
      expect(r.feedback, v).toContain("line 4.");
      expect(r.feedback, v).toContain("what you are proving");
      expect(r.misconceptionTag, v).toBe("circular_reasoning");
    }
    const noted = ProofSchema.parse({ ...base, mistakes: [{ statement: "s4", reason: "r5", tag: "circular_reasoning", feedback: "NOTE" }] });
    expect(gradeProof(noted, `${start};s4:r5;s5:r4`).feedback).toContain("NOTE");
    // Once the goal is shown, facts that follow from it are true extra lines, and only their order can be wrong.
    expect(gradeProof(T, `${start};s5:r3;s4:r5;s6:r6`).status).toBe("correct");
    expect(gradeProof(T, `${start};s5:r3;s6:r6;s4:r5`).misconceptionTag).toBe("line_order");
    expect(gradeProof(T, `${start};s5:r3;s6:r6`).misconceptionTag).toBe("missing_line");
  });

  it("reminds, and does not count a miss, when a line is half filled or the proof has not reached its goal", () => {
    for (const v of ["", "-:-", "s2:r1;s1:-", "s2:r1;-:r2", "s2:r1;s1:r2", "s2:r1;s1:r7"]) expect(gradeProof(P, v).status, v).toBe("invalid");
    // The same words whether the lines so far are right or wrong, so checking early gives nothing away.
    expect(gradeProof(P, "s2:r1;s1:r2").feedback).toBe(gradeProof(P, "s2:r1;s1:r7").feedback);
  });

  it("splits a proof's credit over its reasoning steps", () => {
    const credit = (v: string) => checkProof(P, v).credit;
    expect(stepsLeft(P, new Set(P.givens))).toBe(3);
    expect(credit(RIGHT)).toBe(1);
    expect(credit("")).toBe(0);
    expect(credit("s2:r1;s7:r1")).toBe(0);
    expect(credit("s2:r1;s1:r2")).toBeCloseTo(third);
    expect(credit("s2:r1;s1:r2;s7:r1;s4:r6")).toBeCloseTo(2 * third);
    // The approved sample: line 3 has the wrong reason, so the lines that rest on it earn nothing.
    expect(credit("s2:r1;s1:r2;s4:r5;s5:r5")).toBeCloseTo(third);
    // Reaching the goal beside an unsupported line never earns full credit.
    expect(credit(`${RIGHT};s6:r2`)).toBeCloseTo(2 * third);
    expect(credit(`${RIGHT};s6:-`)).toBeCloseTo(2 * third);
    expect(credit("s5:r5")).toBe(0);
  });

  it("gives equal credit to a second valid route", () => {
    const two: Proof = ProofSchema.parse({
      statements: ["a", "b", "c", "d", "e"].map((t, i) => ({ id: `s${i + 1}`, text: t })),
      reasons: [{ id: "r1", text: "Given" }, { id: "r2", text: "One way" }, { id: "r3", text: "Other way" }],
      givens: ["s1"], givenReason: "r1", prove: "s5",
      rules: [{ reason: "r2", needs: ["s1"], shows: "s2" }, { reason: "r2", needs: ["s2"], shows: "s5" }, { reason: "r3", needs: ["s1"], shows: "s3" }, { reason: "r3", needs: ["s3"], shows: "s5" }],
      answer: [{ statement: "s1", reason: "r1" }, { statement: "s2", reason: "r2" }, { statement: "s5", reason: "r2" }]
    });
    for (const v of ["s1:r1;s2:r2", "s1:r1;s3:r3"]) expect(checkProof(two, v).credit).toBe(0.5);
    for (const v of ["s1:r1;s2:r2;s5:r2", "s1:r1;s3:r3;s5:r3"]) expect(gradeProof(two, v).status).toBe("correct");
  });

  it("stores an answer that fits a saved test, and ignores junk", () => {
    const full = Array.from({ length: MAX_PROOF_LINES }, () => ({ statement: "s14", reason: "r14" }));
    expect(AttemptItemSchema.shape.a.safeParse(formatProof(full)).success).toBe(true);
    expect(parseProof(formatProof(full))).toEqual(full);
    expect(formatProof([{ statement: null, reason: null }])).toBe("");
    expect(parseProof("zzz;s1:<b>")).toEqual([{ statement: null, reason: null }, { statement: "s1", reason: null }]);
    expect(proofInWords(P, "s2:r1")).toBe("1. $m \\parallel n$ (Given)");
  });
});

describe("the question format", () => {
  it("accepts the sample and refuses broken proofs", () => {
    expect(gradeProof(P, SAMPLE_PROOF.answer.canonical).status).toBe("correct");
    const bad = (change: Record<string, unknown>) => ProofSchema.safeParse({ ...P, ...change }).success;
    expect(bad({})).toBe(true);
    expect(bad({ prove: "s9" })).toBe(false);
    expect(bad({ givens: ["s5"] })).toBe(false);
    expect(bad({ givenReason: "r12" })).toBe(false);
    expect(bad({ statements: [...P.statements, { id: "s8", text: P.statements[0]!.text }] })).toBe(false);
  });

  it("keeps proofs off Drill, and `proof` off every other question", () => {
    expect(ProblemObjectSchema.safeParse({ ...SAMPLE_PROOF, surface: "drill" }).success).toBe(false);
    expect(ProblemObjectSchema.safeParse({ ...SAMPLE_PROOF, itemType: "free_response" }).success).toBe(false);
    expect(ProblemObjectSchema.safeParse({ ...SAMPLE_PROOF, proof: undefined }).success).toBe(false);
  });

  it("lets a test score be a fraction only when a proof earned part credit", () => {
    const item = { s: "F", sd: 1, a: "s2:r1", ok: false, t: "", ms: 1 };
    const attempt = (score: number, items: unknown[]) => CreateAttemptRequestSchema.safeParse({ id: "attempt-000001", courseId: "geometry", assessmentId: "U3", form: "A", mode: "standard", score, total: 15, passedGate: false, elapsedMs: 1, items });
    expect(attempt(13, [item]).success).toBe(true);
    expect(attempt(13.333, [item]).success).toBe(false);
    const part = attempt(13.333, [{ ...item, cr: 0.3333 }]);
    expect(part.error?.issues ?? []).toEqual([]);
    expect(attempt(15.5, [{ ...item, cr: 0.5 }]).success).toBe(false);
  });
});
