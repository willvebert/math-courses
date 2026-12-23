import katex from "katex";
import { render } from "preact";
import { describe, expect, it, vi } from "vitest";
import { fireEvent } from "@testing-library/preact";
import { parseRichText } from "@vdm/math-kernel";
import course from "../../courses/algebra1/index.ts";
import type { DefinedLab, LabView } from "../../courses/algebra1/microlabs/kit.tsx";

const EXPECTED_LAB_IDS = [
  "U1.M1", "U1.M2",
  "U2.M1", "U2.M2",
  "U3.M1", "U3.M2",
  "U4.M1", "U4.M2",
  "U5.M1",
  "U6.M1",
  "U7.M1", "U7.M2",
  "U8.M1",
  "U9.M1"
];

const PLANE_LAB_IDS = new Set([
  "U1.M1", "U2.M1", "U2.M2", "U3.M1", "U3.M2", "U4.M1", "U4.M2", "U6.M1", "U7.M2", "U9.M1"
]);

const EXACT_FRACTION_LAB_IDS = new Set(["U1.M1", "U2.M1", "U4.M1"]);
const FORBIDDEN_COPY = /\b(remediation|teacher mode|class readiness|classroom|homework|your teacher)\b/i;
const AMBIGUOUS_FRAC_VAR = /(?:^|[^\\a-zA-Z0-9])\d+\/\d+[a-zA-Z]\b/;

const RAW_LATEX_IN_PROSE = /(?:\^\{|_\{|\\(?:frac|sqrt|cdot|times|le|ge|ne|infty|pm|quad|text|left|right|hat)\b)/;

function checkRichTextStrict(text: string, where: string, errors: string[]): void {
  if (/\bNaN\b|\bundefined\b|\[object/.test(text)) {
    errors.push(`${where}: broken interpolation in ${JSON.stringify(text)}`);
  }
  if (FORBIDDEN_COPY.test(text)) {
    errors.push(`${where}: forbidden classroom jargon in ${JSON.stringify(text)}`);
  }
  if (AMBIGUOUS_FRAC_VAR.test(text)) {
    errors.push(`${where}: ambiguous fraction-variable string in ${JSON.stringify(text)}`);
  }
  for (const tok of parseRichText(text)) {
    if (tok.type === "math") {
      try {
        katex.renderToString(tok.latex, { throwOnError: true, strict: "error" });
      } catch (err) {
        errors.push(`${where}: KaTeX error (${err instanceof Error ? err.message : String(err)}) -> ${JSON.stringify(tok.latex)}`);
      }
    } else if (tok.type === "text" && RAW_LATEX_IN_PROSE.test(tok.text)) {
      errors.push(`${where}: unwrapped raw LaTeX in prose -> ${JSON.stringify(tok.text)}`);
    }
  }
}

describe("Algebra 1 v2 Micro-Labs (all 14 click-first labs)", () => {
  it("loads all 14 Micro-Labs lazily across U1–U9, renders CSS-tokenized SVGs with clipPath & strict KaTeX, and completes all 3 missions", async () => {
    const all: DefinedLab[] = [];
    for (let u = 1; u <= 9; u++) {
      const labs = (await course.microlabs!(`U${u}`)) as DefinedLab[];
      all.push(...labs);
    }
    expect(all.map((l) => l.id)).toEqual(EXPECTED_LAB_IDS);

    const qualityErrors: string[] = [];

    for (const lab of all) {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const onComplete = vi.fn();
      const unmount = lab.mount(host as unknown as { nodeType: number }, { seed: 1, onComplete });

      // Stage mounts cleanly with no hardcoded hex colors and no NaN/[object leaks
      const html = host.innerHTML;
      expect(html, `${lab.id} hex color`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(html, `${lab.id} NaN or [object`).not.toMatch(/\bNaN\b|\[object/);
      for (const el of host.querySelectorAll("text, button, .lab-takeaway, .lab-mission")) {
        expect(el.textContent ?? "", `${lab.id} ambiguous fraction-var in <${el.tagName}>`).not.toMatch(AMBIGUOUS_FRAC_VAR);
      }

      // Every coordinate-plane lab clips plotted curves cleanly with SVG <clipPath>
      if (PLANE_LAB_IDS.has(lab.id)) {
        expect(host.querySelector("clipPath"), `${lab.id} missing SVG <clipPath>`).not.toBeNull();
      }

      // Check exact-fraction labs never emit rounded .33 / .67 decimal approximations
      if (EXACT_FRACTION_LAB_IDS.has(lab.id)) {
        expect(host.textContent ?? "", `${lab.id} rounded decimal`).not.toMatch(/\b\d+\.(33|67)\b/);
      }

      // Check all 3 missions' prompts, initial takeaways, and solved takeaways under strict KaTeX
      expect(lab.def.missions, `${lab.id} 3 missions`).toHaveLength(3);
      const probeState = (state: object, missionIdx: number): { view: LabView; html: string; svgTexts: string[] } => {
        let captured: LabView | null = null;
        const box = document.createElement("div");
        function Probe() {
          captured = lab.def.view({ s: state, set: () => {}, m: missionIdx });
          return <svg>{captured.stage}</svg>;
        }
        render(<Probe />, box);
        const svgTexts = [...box.querySelectorAll("text")].map((el) => el.textContent ?? "");
        const out = { view: captured!, html: box.innerHTML, svgTexts };
        render(null, box);
        return out;
      };

      for (const [mi, m] of lab.def.missions.entries()) {
        checkRichTextStrict(m.prompt, `${lab.id}.m${mi + 1}.prompt`, qualityErrors);
        const initProbe = probeState(m.init, mi);
        checkRichTextStrict(initProbe.view.takeaway, `${lab.id}.m${mi + 1}.init.takeaway`, qualityErrors);
        for (const t of initProbe.svgTexts) {
          if (AMBIGUOUS_FRAC_VAR.test(t)) {
            qualityErrors.push(`${lab.id}.m${mi + 1}.init.svg: ambiguous fraction-variable in ${JSON.stringify(t)}`);
          }
        }

        const solvedState = { ...m.init, ...m.solve };
        expect(m.done(solvedState), `${lab.id} mission ${mi + 1} solve satisfies done`).toBe(true);
        const solvedProbe = probeState(solvedState, mi);
        checkRichTextStrict(solvedProbe.view.takeaway, `${lab.id}.m${mi + 1}.solved.takeaway`, qualityErrors);
        for (const t of solvedProbe.svgTexts) {
          if (AMBIGUOUS_FRAC_VAR.test(t)) {
            qualityErrors.push(`${lab.id}.m${mi + 1}.solved.svg: ambiguous fraction-variable in ${JSON.stringify(t)}`);
          }
        }

        if (EXACT_FRACTION_LAB_IDS.has(lab.id)) {
          for (const [phase, p] of [["init", initProbe], ["solved", solvedProbe]] as const) {
            if (/\b\d+\.(33|67)\b/.test(p.view.takeaway) || p.svgTexts.some((t) => /\b\d+\.(33|67)\b/.test(t))) {
              qualityErrors.push(`${lab.id}.m${mi + 1}.${phase}: rounded decimal approximation`);
            }
          }
        }
      }

      // Verify the "Try Your Own Numbers" drawer starts closed and has unique aria-labels across inputs
      const drawer = host.querySelector("details");
      expect(drawer, `${lab.id} Try Your Own Numbers drawer`).not.toBeNull();
      expect(drawer?.hasAttribute("open"), `${lab.id} drawer starts closed`).toBe(false);
      const summary = drawer?.querySelector("summary");
      if (summary) fireEvent.click(summary);
      const inputs = [...host.querySelectorAll("input[aria-label]")];
      const labels = inputs.map((el) => el.getAttribute("aria-label"));
      expect(labels.length, `${lab.id} custom inputs present`).toBeGreaterThan(0);
      expect(new Set(labels).size, `${lab.id} duplicate input aria-labels: ${labels.join(", ")}`).toBe(labels.length);

      unmount();
      host.remove();
    }

    expect(qualityErrors.slice(0, 25), `${qualityErrors.length} lab quality errors`).toEqual([]);
  });
});
