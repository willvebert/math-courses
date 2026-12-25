/** Phase C gate for the lessons authored so far: canonical schema, coverage rules from spec 05 §1, copy hygiene and KaTeX parsing. */
import { existsSync } from "node:fs";
import katex from "katex";
import "katex/contrib/mhchem";
import { describe, expect, it } from "vitest";
import { LessonSchema, type Lesson } from "@vdm/contracts";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { CALC_CARDS } from "../../courses/act-math/calc-cards.ts";
import { CALC_FIRST_TAUGHT } from "../../courses/act-math/lessons/kit.ts";
import { WORD_SCAFFOLD } from "../../courses/act-math/config.ts";

const ROOT = new URL("../../courses/act-math/lessons/", import.meta.url);
const UNITS = Array.from({ length: 9 }, (_, i) => `U${i}`).filter((u) => existsSync(new URL(`${u.toLowerCase()}.ts`, ROOT)));

async function loadAll(): Promise<Record<string, Lesson>> {
  const out: Record<string, Lesson> = {};
  for (const u of UNITS) Object.assign(out, ((await import(`../../courses/act-math/lessons/${u.toLowerCase()}.ts`)) as Record<string, Record<string, Lesson>>)[`${u}_LESSONS`]);
  return out;
}

const words = (s: string) => (s.match(/[A-Za-z]+/g) ?? []).length;
const BANNED = /remediation|teacher mode|class readiness|classroom|homework|your teacher/i;
/** Full-tier lessons with at least 2 traps carry an error debugger (spec 05 §1C). */
const ERROR_DEBUGGER = new Set(["U0.S1", "U0.S2", "U0.S3", "U1.S1", "U1.S2", "U1.S3", "U1.S4", "U1.S6", "U2.S1", "U2.S4", "U3.S1", "U3.S2", "U4.S3", "U4.S4", "U5.S3", "U5.S5", "U5.S6", "U7.S1", "U7.S2", "U7.S4", "U8.S1", "U8.S2"]);

describe("ACT calculator cards", () => {
  it("has a card for each of the 12 moves with both a Desmos and a handheld path", () => {
    expect(Object.keys(CALC_CARDS)).toEqual(Array.from({ length: 12 }, (_, i) => `C${i + 1}`));
    for (const [id, c] of Object.entries(CALC_CARDS)) {
      expect(c.desmos.length, id).toBeGreaterThanOrEqual(1);
      expect(c.handheld.length, id).toBeGreaterThanOrEqual(1);
      expect(["official", "standard", "verified", "verify"]).toContain(c.status);
      if (c.status === "verified") expect(c.note, id).toMatch(/2026-12-20/);
    }
  });
  it("every move named in the curriculum has a card, and is first taught in one skill only", () => {
    const seen = new Map<string, string>();
    for (const s of ACT_SKILLS) for (const m of s.calcMoves) {
      expect(CALC_CARDS[m], m).toBeDefined();
      if (!seen.has(m)) seen.set(m, s.id);
    }
    expect([...seen.keys()].sort()).toEqual(Object.keys(CALC_CARDS).sort());
  });
});

describe("ACT lessons authored so far", () => {
  it("all 9 units (U0–U8) cover every one of the 46 skills, 25 non-lab contrast cards, 21 labs and 10 Foundation refreshers", async () => {
    const all = await loadAll();
    expect(UNITS).toEqual(["U0", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8"]);
    expect(Object.keys(all).sort()).toEqual(ACT_SKILLS.map((s) => s.id).sort());
    const withLab = Object.values(all).filter((l) => l.microLabId !== null);
    const nonLabWithContrast = Object.values(all).filter((l) => l.microLabId === null && l.contrastCard !== null);
    expect(withLab).toHaveLength(21);
    expect(nonLabWithContrast).toHaveLength(25);
    const foundationSkills = ACT_SKILLS.filter((s) => s.foundation);
    expect(foundationSkills).toHaveLength(10);
    for (const sk of foundationSkills) {
      const l = all[sk.id]!;
      expect(l.refresherId, sk.id).toBeNull();
      const ref = l.widgets.find((w) => w.type === "worked-example" && w.title === "Foundation refresher");
      expect(ref, `${sk.id} Foundation refresher`).toBeDefined();
      if (ref && ref.type === "worked-example") expect(ref.steps.length, sk.id).toBeGreaterThanOrEqual(3);
    }
  });
  it("every authored lesson parses against the canonical schema and its curriculum entry", async () => {
    const byId = new Map(ACT_SKILLS.map((s) => [s.id, s]));
    for (const [id, l] of Object.entries(await loadAll())) {
      const sk = byId.get(id);
      expect(sk, id).toBeDefined();
      expect(LessonSchema.safeParse(l).success, id).toBe(true);
      expect(l.id).toBe(id);
      expect(l.unit).toBe(id.split(".")[0]);
      expect(l.hasWordScaffold, id).toBe(WORD_SCAFFOLD.has(id));
      expect(l.microLabId ?? null, id).toBe(sk!.lab);
    }
  });
  it("meets the minimums, uses no classroom jargon and every skill has a lab or a populated contrast card", async () => {
    for (const [id, l] of Object.entries(await loadAll())) {
      expect(words(l.whyItMatters), id).toBeGreaterThanOrEqual(35);
      expect(words(l.intuition), id).toBeGreaterThanOrEqual(55);
      expect(l.steps.length, id).toBeGreaterThanOrEqual(3);
      expect(l.examples.length, id).toBeGreaterThanOrEqual(2);
      expect(l.traps.length, id).toBeGreaterThanOrEqual(1);
      expect(JSON.stringify(l), id).not.toMatch(BANNED);
      for (const ex of l.examples) expect(ex.steps.length, `${id} ${ex.title}`).toBeGreaterThanOrEqual(1);
      expect(Boolean(l.microLabId) || l.contrastCard !== null, id).toBe(true);
      if (l.contrastCard) {
        expect(l.contrastCard.left.summary.length, id).toBeGreaterThan(15);
        expect(l.contrastCard.right.summary.length, id).toBeGreaterThan(15);
      }
    }
  });
  it("Full-tier lessons with two or more traps carry a one-reason debugger with a numeric counterexample", async () => {
    const all = await loadAll();
    for (const id of ERROR_DEBUGGER) {
      if (!(id in all)) continue;
      const l = all[id]!;
      expect(l.traps.length, id).toBeGreaterThanOrEqual(2);
      expect(l.errorDebugger.reasons.filter((r) => r.correct), id).toHaveLength(1);
      expect(l.errorDebugger.counterexample, id).toMatch(/\d/);
    }
  });
  it("word-scaffold lessons embed the scaffold widget and no lesson embeds a Quick Check, because LessonView adds the only one", async () => {
    for (const [id, l] of Object.entries(await loadAll())) {
      expect(l.widgets.some((w) => w.type === "inline-check"), id).toBe(false);
      expect(l.widgets.some((w) => w.type === "word-scaffold"), id).toBe(WORD_SCAFFOLD.has(id));
    }
  });
  it("embeds the full calculator card only where first taught, and a one-line reference step elsewhere", async () => {
    const all = await loadAll();
    for (const [id, l] of Object.entries(all)) {
      const moves = ACT_SKILLS.find((s) => s.id === id)!.calcMoves;
      for (const m of moves) {
        const w = l.widgets.find((x) => x.type === "worked-example" && x.title.startsWith(`Calculator card ${m}:`));
        if (CALC_FIRST_TAUGHT.get(m) === id) {
          expect(w, `${id} embeds full ${m}`).toBeDefined();
          const text = JSON.stringify(w);
          expect(text).toContain("Desmos 1.");
          expect(text).toContain("Handheld 1.");
          if (CALC_CARDS[m]!.status === "verify") expect(text).toMatch(/check on practice test/i);
        } else {
          expect(w, `${id} should reference ${m}, not duplicate card`).toBeUndefined();
          const ref = l.steps.find((st) => st.title === `Calculator shortcut (${m})`);
          expect(ref, `${id} references ${m}`).toBeDefined();
          expect(ref!.body).toContain(`skill ${CALC_FIRST_TAUGHT.get(m)!.replace(/^U(\d+)\.S/, "$1.")}`);
        }
      }
    }
  });
  it("teaches the attempt-plan formula with the spec's worked numbers", async () => {
    const l = (await loadAll())["U0.S1"]!;
    const text = JSON.stringify(l);
    for (const n of ["k=\\\\left\\\\lceil", "10.25", "109", "25", "16"]) expect(text).toContain(n);
  });
  it("every LaTeX fragment parses in KaTeX (HTML output only) and no prose has a doubled backslash command", async () => {
    const latexKeys = new Set(["latex", "promptLatex", "wrongLatex", "rightLatex", "fixedLatex"]);
    const fragments: Array<[string, string]> = [];
    const prose: Array<[string, string]> = [];
    const walk = (v: unknown, path: string, key = ""): void => {
      if (typeof v === "string") {
        if (latexKeys.has(key)) fragments.push([path, v]);
        else {
          prose.push([path, v]);
          for (const m of v.matchAll(/\$([^$]+)\$/g)) fragments.push([path, m[1]!]);
        }
      } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, key));
      else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, k);
    };
    for (const [id, l] of Object.entries(await loadAll())) walk(l, id);
    expect(fragments.length).toBeGreaterThan(40);
    for (const [path, f] of fragments) {
      const html = katex.renderToString(f, { throwOnError: true, trust: false, strict: "error", output: "html", displayMode: false });
      expect(html.includes("<math"), path).toBe(false);
    }
    for (const [path, p] of prose) expect(/\\\\[a-zA-Z]/.test(p), `${path}: ${p.slice(0, 60)}`).toBe(false);
  });
});
