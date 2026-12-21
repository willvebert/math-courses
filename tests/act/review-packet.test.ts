/**
 * Regenerates the tutor review packet (spec 07 §8B and §8D) when WRITE_REVIEW_PACKET=1; otherwise only checks that a
 * packet can be built from the current generators. Generated items only: no official question text.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ACT_SKILLS } from "../../courses/act-math/curriculum.ts";
import { IMPLEMENTED_SKILLS, generateSkill } from "../../courses/act-math/engine.ts";
import { metaOf } from "../../courses/act-math/generators/kit.ts";

const PER_VARIANT = 2;

function packet(): string {
  const out: string[] = [
    "# ACT Math generators: review packet (tutor gates 8B and 8D)", "",
    `Generated items only: no official question text is in this file. ${PER_VARIANT} seeded items per variant, ${IMPLEMENTED_SKILLS.size} skills.`, "",
    "**How to use it**", "",
    "1. **Distractor audit (spec 07 §8D).** For each item, read each wrong choice's *Mistake*. Mark it ✔ if a real student makes that mistake, ✘ if not, and note a better one.",
    "2. **Blind review (spec 07 §8B).** For each unit, mix 10 items from this packet with 10 official-style items from your private set, in random order, with the *Mistake* lines hidden. Judge each as real or generated and rate difficulty and distractor quality 1–5. Pass: \"generated\" is guessed on at most 60% of the generated items, and mean distractor quality is at least 4.",
    "3. Send notes by item id (skill / variant / seed). Regenerate this file with `WRITE_REVIEW_PACKET=1 npx vitest run tests/act/review-packet.test.ts`.", ""
  ];
  for (const s of ACT_SKILLS.filter((x) => IMPLEMENTED_SKILLS.has(x.id))) {
    out.push(`## ${s.id} ${s.title}`, "");
    const seen: Record<string, number> = {};
    for (let seed = 7001; seed < 7001 + 13 * 60; seed += 13) {
      const p = generateSkill(s.id, seed, { surface: "study" });
      const m = metaOf(p);
      const v = m.variant ?? "";
      if ((seen[v] ?? 0) >= PER_VARIANT) continue;
      seen[v] = (seen[v] ?? 0) + 1;
      out.push(`### ${s.id} / ${v} / seed ${seed} (level ${m.level}, ${m.steps} steps)`, "", p.promptText, "");
      for (const c of p.choices ?? []) {
        const text = c.latex ? `$${c.latex}$` : c.label;
        out.push(c.isCorrect ? `- ${c.id}) **${text}** ✔ key` : `- ${c.id}) ${text}. *Mistake:* ${m.traces[c.id]}`);
      }
      out.push("");
    }
  }
  return out.join("\n");
}

describe("review packet", () => {
  it("builds a packet with every variant, and writes it on request", () => {
    const text = packet();
    expect(text).toContain("### U0.S1 / pace");
    expect(text).toContain("### U3.S7 / roots");
    expect(text.split("\n### ").length - 1).toBeGreaterThanOrEqual(IMPLEMENTED_SKILLS.size * 2);
    if (process.env.WRITE_REVIEW_PACKET === "1") {
      const dir = fileURLToPath(new URL("../../docs/v2/vdm-act-math-v2-specs/review/", import.meta.url));
      mkdirSync(dir, { recursive: true });
      writeFileSync(`${dir}act-review-packet.md`, text);
    }
  });
});
