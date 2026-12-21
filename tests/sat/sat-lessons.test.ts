import { existsSync } from "node:fs";
import katex from "katex";
import "katex/contrib/mhchem";
import { describe, expect, it } from "vitest";
import { LessonSchema, type Lesson } from "@vdm/contracts";
import { SAT_SKILLS } from "../../courses/sat-math/curriculum.ts";
import { HACK_STAGES, teachesHacks } from "../../courses/sat-math/hacks.ts";
import { HACK_CARDS, HackCardSchema, missingCards, unverifiedCards } from "../../courses/sat-math/cards.ts";
import { WATCHOUT_LABELS } from "../../courses/sat-math/watchouts.ts";

const ROOT = new URL("../../courses/sat-math/lessons/", import.meta.url);
const UNITS = Array.from({ length: 10 }, (_, i) => `U${i}`).filter((u) => existsSync(new URL(`${u.toLowerCase()}.ts`, ROOT)));

async function loadAll(): Promise<Record<string, Lesson>> {
  const out: Record<string, Lesson> = {};
  for (const u of UNITS) Object.assign(out, ((await import(`../../courses/sat-math/lessons/${u.toLowerCase()}.ts`)) as Record<string, Record<string, Lesson>>)[`${u}_LESSONS`]);
  return out;
}

const words = (s: string) => (s.match(/[A-Za-z]+/g) ?? []).length;
const BANNED = /remediation|teacher mode|class readiness|period 1|classroom|homework|your teacher/i;
const MODELING = ["U0.S5", "U1.S1", "U1.S3", "U2.S2", "U2.S4", "U5.S3", "U5.S6", "U6.S1", "U6.S2", "U6.S3", "U6.S4", "U6.S5", "U7.S1", "U7.S3", "U7.S4", "U9.S3"];
const ERROR_DEBUGGER = ["U0.S2", "U0.S5", "U1.S1", "U1.S2", "U1.S4", "U1.S6", "U2.S1", "U2.S3", "U3.S1", "U3.S3", "U3.S4", "U3.S7", "U4.S2", "U4.S3", "U4.S4", "U4.S8", "U5.S2", "U5.S4", "U6.S2", "U6.S3", "U6.S4", "U7.S4", "U8.S4", "U9.S1"];

function everyText(l: Lesson): string {
  return JSON.stringify(l);
}

describe("Hack Cards", () => {
  it("has a valid card for all 20 stages, each owned by the stage's first skill", () => {
    expect(missingCards()).toEqual([]);
    expect(Object.keys(HACK_CARDS).sort()).toEqual(HACK_STAGES.map((s) => s.id).sort());
    expect(HACK_STAGES).toHaveLength(20);
    for (const c of Object.values(HACK_CARDS)) {
      expect(HackCardSchema.safeParse(c).success, c.id).toBe(true);
      expect(c.keys.length, c.id).toBeGreaterThanOrEqual(3);
      expect(c.keys.length, c.id).toBeLessThanOrEqual(5);
      expect(c.guardRail in WATCHOUT_LABELS, c.id).toBe(true);
      expect(new Set(c.checks.map((k) => k.prompt)).size).toBe(2);
    }
  });

  it("never claims a verification date it has not earned", () => {
    for (const c of Object.values(HACK_CARDS)) expect((c.verifiedOn === null) === (c.verifiedBuild === null), c.id).toBe(true);
    expect(unverifiedCards().length).toBeLessThanOrEqual(20);
  });

  it("keystrokes use the exact Bluebook syntax the playbook teaches", () => {
    const keys = JSON.stringify(Object.values(HACK_CARDS).map((c) => c.keys));
    for (const s of ["x1=[1...10]", "repeat(V,F)", "[2a+b,3a-b]~[11,4]", "{0<=x<=8}", "midpoint(A,B)", "y1~m*x1+b", "wrench"]) expect(keys, s).toContain(s);
  });
});

describe("SAT lessons", () => {
  it("covers all 56 skills exactly once", async () => {
    const all = await loadAll();
    expect(Object.keys(all).sort()).toEqual(SAT_SKILLS.map((s) => s.id).sort());
    expect(SAT_SKILLS).toHaveLength(56);
    expect(MODELING.every((m) => m in all)).toBe(true);
    expect(ERROR_DEBUGGER).toHaveLength(24);
  });

  it("every authored lesson parses against the canonical schema and its curriculum entry", async () => {
    const all = await loadAll();
    const byId = new Map(SAT_SKILLS.map((s) => [s.id, s]));
    for (const [id, l] of Object.entries(all)) {
      const sk = byId.get(id);
      expect(sk, id).toBeDefined();
      expect(LessonSchema.safeParse(l).success, id).toBe(true);
      expect(l.id).toBe(id);
      expect(l.unit).toBe(id.split(".")[0]);
      expect(l.hasWordScaffold, id).toBe(sk!.word);
      expect(l.microLabId ?? null, id).toBe(sk!.labs[0] ?? null);
    }
  });

  it("meets the Full-tier minimums on every lesson and uses no banned jargon", async () => {
    for (const [id, l] of Object.entries(await loadAll())) {
      expect(words(l.whyItMatters), id).toBeGreaterThanOrEqual(35);
      expect(words(l.intuition), id).toBeGreaterThanOrEqual(55);
      expect(l.steps.length, id).toBeGreaterThanOrEqual(3);
      expect(l.steps.length, id).toBeLessThanOrEqual(5);
      expect(l.examples.length, id).toBeGreaterThanOrEqual(2);
      expect(l.traps.length, id).toBeGreaterThanOrEqual(1);
      expect(l.keyRule.summary.length, id).toBeGreaterThan(15);
      expect(everyText(l), id).not.toMatch(BANNED);
      for (const ex of l.examples) expect(ex.steps.length, `${id} ${ex.title}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("every skill has a Micro-Lab or a contrast card, never neither", async () => {
    for (const [id, l] of Object.entries(await loadAll())) expect(Boolean(l.microLabId) || l.contrastCard !== null, id).toBe(true);
  });

  it("modeling lessons teach the 5-step protocol with word-scaffold practice", async () => {
    const all = await loadAll();
    for (const id of MODELING.filter((m) => m in all)) {
      const text = JSON.stringify(all[id]!.examples);
      for (const step of ["Step 1, Strip", "Step 2, Tag", "Step 3, Anchor", "Step 4, Translate", "Step 5, Check"]) expect(text, `${id} ${step}`).toContain(step);
      expect(all[id]!.widgets.some((w) => w.type === "word-scaffold"), id).toBe(true);
    }
  });

  it("the error-debugger skills each carry a one-reason-correct debugger with a counterexample", async () => {
    const all = await loadAll();
    for (const id of ERROR_DEBUGGER.filter((m) => m in all)) {
      const d = all[id]!.errorDebugger;
      expect(d.reasons.filter((r) => r.correct)).toHaveLength(1);
      expect(d.counterexample.length, id).toBeGreaterThan(20);
    }
  });

  it("embeds the Hack Card of every stage a lesson first teaches, and no stage twice", async () => {
    const all = await loadAll();
    const seen = new Map<string, string>();
    for (const [id, l] of Object.entries(all)) {
      for (const stage of teachesHacks(id)) {
        const w = l.widgets.find((x) => x.type === "worked-example" && x.title.startsWith(`Hack Card ${stage.toUpperCase()}:`));
        expect(w, `${id} embeds ${stage}`).toBeDefined();
        expect(seen.has(stage), `${stage} embedded twice`).toBe(false);
        seen.set(stage, id);
      }
      for (const w of l.widgets) if (w.type === "worked-example" && w.title.startsWith("Hack Card")) expect(teachesHacks(id), id).toContain(w.title.split(" ")[2]!.replace(":", "").toLowerCase());
    }
  });

  it("every lesson has an inline practice check on its own skill", async () => {
    for (const [id, l] of Object.entries(await loadAll())) expect(l.widgets.some((w) => w.type === "inline-check" && w.skillId === id), id).toBe(true);
  });

  it("every LaTeX fragment parses in KaTeX (HTML output only, no MathML) and no prose has a doubled backslash command", async () => {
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
    for (const c of Object.values(HACK_CARDS)) walk(c, c.id);
    expect(fragments.length).toBeGreaterThan(300);
    for (const [path, f] of fragments) {
      const html = katex.renderToString(f, { throwOnError: true, trust: false, strict: "error", output: "html", displayMode: false });
      expect(html.includes("<math"), path).toBe(false);
    }
    for (const [path, p] of prose) expect(/\\\\[a-zA-Z]/.test(p), `${path}: ${p.slice(0, 60)}`).toBe(false);
  });
});
