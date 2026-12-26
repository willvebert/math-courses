import { readFileSync } from "node:fs";
import katex from "katex";
import { render } from "preact";
import { act } from "preact/test-utils";
import { fireEvent } from "@testing-library/preact";
import { describe, expect, it, vi } from "vitest";
import { parseRichText } from "@vdm/math-kernel";
import algebra1 from "../../courses/algebra1/index.ts";
import algebra2 from "../../courses/algebra2/index.ts";
import geometry from "../../courses/geometry/index.ts";
import prealgebra from "../../courses/prealgebra/index.ts";
import type { DefinedLab } from "../../courses/prealgebra/microlabs/kit.tsx";
import { pick, rightAnswer, type PredictQuestion } from "../../packages/core/lessons/predict.tsx";
import { defineLab } from "../../courses/prealgebra/microlabs/kit.tsx";

/* Every Prealgebra, Algebra 1 and Geometry lab mission asks for a prediction, hides the result until it is locked in, and makes the student fix a wrong one. */

const COURSES = [
  ["prealgebra", prealgebra, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 24],
  ["algebra1", algebra1, [1, 2, 3, 4, 5, 6, 7, 8, 9], 14],
  ["geometry", geometry, [3], 1],
  ["algebra2", algebra2, [5], 1]
] as const;

async function eachMission(visit: (lab: DefinedLab, m: number, where: string) => void): Promise<number> {
  let count = 0;
  for (const [name, course, units, total] of COURSES) {
    const labs: DefinedLab[] = [];
    for (const u of units) labs.push(...((await course.microlabs!(`U${u}`)) as DefinedLab[]));
    expect(labs.length).toBe(total);
    for (const lab of labs) for (const m of [0, 1, 2]) (count++, visit(lab, m, `${name} ${lab.id} mission ${m + 1}`));
  }
  return count;
}

function draw(lab: DefinedLab, s: object, m: number) {
  const host = document.createElement("div");
  let takeaway = "";
  function View() {
    const v = lab.def.view({ s: s as never, set: () => {}, m });
    takeaway = v.takeaway;
    return (
      <div>
        <svg>{v.stage}</svg>
        <div class="controls">{v.controls}</div>
      </div>
    );
  }
  render(<View />, host);
  const stage = [...host.querySelectorAll("svg text")].map((el) => el.textContent ?? "");
  const out = { stage, takeaway, questions: host.querySelectorAll("[data-predict]").length, controls: host.querySelectorAll(".controls button, .controls input").length };
  render(null, host);
  return out;
}

const wrongAnswers = (q: PredictQuestion): number[] => (q.kind === "pick" ? q.options.flatMap((o, i) => (o[1] === undefined ? [] : [i])) : Array.from({ length: q.max - q.min + 1 }, (_, i) => q.min + i).filter((n) => n !== q.answer));
const plain = (s: string) => s.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2").replace(/\\sqrt\{([^}]*)\}/g, "√$1").replace(/\\pi/g, "π").replace(/\\cdot/g, "·").replace(/[$\\{}\s]/g, "").replace(/−/g, "-");

describe("lab predictions", () => {
  it("the courses share one copy of the prediction step", () => {
    for (const c of ["prealgebra", "algebra1", "geometry", "algebra2"]) expect(readFileSync(`courses/${c}/microlabs/kit.tsx`, "utf8"), c).toContain('from "../../../packages/core/lessons/predict.tsx"');
  });

  it("every mission has a well-formed prediction with a reason for each wrong answer", async () => {
    const bad: string[] = [];
    const slots = new Map<string, number>();
    const text = (t: string, where: string) => {
      if (/\bNaN\b|undefined \$|\[object|\bclassroom\b|\bhomework\b/.test(t)) bad.push(`${where}: ${t}`);
      for (const n of parseRichText(t)) {
        if (n.type === "text" && /[$^]|\\[a-z]/.test(n.text)) bad.push(`${where}: raw math in ${t}`);
        if (n.type !== "math") continue;
        try {
          katex.renderToString(n.latex, { throwOnError: true, strict: "error" });
        } catch {
          bad.push(`${where}: cannot draw ${n.latex}`);
        }
      }
    };
    const total = await eachMission((lab, m, where) => {
      const mission = lab.def.missions[m]!;
      if (!/predict/i.test(mission.prompt)) bad.push(`${where}: the instructions never ask for a prediction`);
      text(mission.prompt, where);
      if (mission.predict.length === 0) bad.push(`${where}: no prediction`);
      for (const q of mission.predict) {
        text(q.label, where);
        for (const w of wrongAnswers(q)) {
          const reason = q.kind === "pick" ? q.options[w]![1]! : q.why(w);
          if (reason.length < 12) bad.push(`${where}: no reason for ${w}`);
          text(reason, where);
        }
        if (q.kind === "number") {
          if (q.start === q.answer || q.start < q.min || q.answer > q.max) bad.push(`${where}: bad number range`);
          continue;
        }
        q.options.forEach((o) => text(o[0], where));
        if (q.options.filter((o) => o[1] === undefined).length !== 1) bad.push(`${where}: needs exactly one right answer`);
        if (new Set(q.options.map((o) => o[0])).size !== q.options.length) bad.push(`${where}: repeated choice`);
        if (q.options.length < 2 || q.options.length > 4) bad.push(`${where}: ${q.options.length} choices`);
        const slot = `${q.options.length}:${rightAnswer(q)}`;
        slots.set(slot, (slots.get(slot) ?? 0) + 1);
      }
    });
    expect(total).toBe(120);
    expect(bad).toEqual([]);
    // The right answer is not in one favorite place.
    for (const n of [2, 3, 4]) {
      const counts = Array.from({ length: n }, (_, i) => slots.get(`${n}:${i}`) ?? 0);
      const all = counts.reduce((a, b) => a + b, 0);
      for (const c of counts) expect(c / all, `${n} choices: ${counts}`).toBeLessThanOrEqual(n === 2 ? 0.7 : 0.45);
    }
  });

  it("the lab hides the result and its own controls until the prediction is locked in", async () => {
    const bad: string[] = [];
    await eachMission((lab, m, where) => {
      const mission = lab.def.missions[m]!;
      const before = draw(lab, mission.init, m);
      if (before.questions !== mission.predict.length) bad.push(`${where}: prediction is not shown`);
      const buttons = mission.predict.reduce((n: number, q: PredictQuestion) => n + (q.kind === "pick" ? q.options.length : q.max - q.min > 12 ? 4 : 2), 1);
      if (before.controls !== buttons) bad.push(`${where}: lab controls are open before the prediction`);
      for (const q of mission.predict) {
        // Prealgebra 1.1 mission 2 marks the given point x = −6. The answer happens to be −6 too.
        if (where === "prealgebra U1.M1 mission 2") continue;
        const answer = plain(q.kind === "pick" ? q.options[rightAnswer(q)]![0] : String(q.answer));
        for (const line of [...before.stage, before.takeaway].map(plain)) if (line.endsWith(`=${answer}`) || (answer.length > 5 && /\d/.test(answer) && line.includes(answer))) bad.push(`${where}: shows ${answer} in "${line}"`);
      }
    });
    expect(bad).toEqual([]);
  });

  it("a wrong prediction cannot finish a mission: the lab explains it and asks for a new one", async () => {
    const bad: string[] = [];
    await eachMission((lab, m, where) => {
      const mission = lab.def.missions[m]!;
      const solved = { ...mission.init, ...mission.solve } as { pred: number[] };
      if (!mission.done(solved)) bad.push(`${where}: the right prediction does not finish`);
      if (mission.done({ ...solved, locked: false })) bad.push(`${where}: finishes without testing`);
      if (draw(lab, solved, m).questions !== 0) bad.push(`${where}: still asks after a right answer`);
      mission.predict.forEach((q: PredictQuestion, i: number) => {
        for (const w of wrongAnswers(q)) {
          const s = { ...solved, pred: solved.pred.map((p, j) => (j === i ? w : p)) };
          if (mission.done(s)) bad.push(`${where}: finishes with wrong answer ${w}`);
          const d = draw(lab, s, m);
          if (d.questions !== mission.predict.length) bad.push(`${where}: no way to fix ${w}`);
          if (!d.takeaway.includes(q.kind === "pick" ? q.options[w]![1]! : q.why(w))) bad.push(`${where}: does not explain ${w}`);
        }
      });
    });
    expect(bad).toEqual([]);
  });

  it("walks one lab with the buttons: predict wrong, test, correct, finish", () => {
    const mission = (n: number) => ({
      prompt: "Predict it.",
      init: { x: 0 },
      done: (s: { x: number }) => s.x === n,
      solve: { x: n },
      predict: [pick("It is", ["low", "It is higher than that."], ["high"])]
    });
    const lab = defineLab<{ x: number }>({
      id: "T.M1",
      skillId: "T.S1",
      title: "Test",
      missions: [mission(1), mission(2), mission(3)],
      view: ({ s, set, known }) => ({ stage: <text>{known ? `x is ${s.x}` : "x is ?"}</text>, controls: <button onClick={() => set({ x: s.x + 1 })}>Up</button>, takeaway: "Seen." })
    });
    const host = document.body.appendChild(document.createElement("div"));
    const onComplete = vi.fn();
    let unmount = () => {};
    act(() => void (unmount = lab.mount(host as never, { seed: 1, onComplete }) as () => void));
    const button = (name: string) => [...host.querySelectorAll("button")].find((b) => b.textContent!.includes(name));
    const press = (name: string) => fireEvent.click(button(name)!);
    const says = () => host.querySelector("[aria-live]")!.textContent;
    expect(button("Test my prediction")!.disabled).toBe(true);
    press("low");
    expect(button("low")!.getAttribute("aria-pressed")).toBe("true");
    expect(host.textContent).toContain("x is ?");
    expect(button("Up")).toBeUndefined();
    press("Test my prediction");
    expect(host.textContent).toContain("Your prediction: low");
    press("Up");
    expect(says()).toContain("You predicted low. It is higher than that.");
    expect(button("Next Example")).toBeUndefined();
    press("high");
    expect(says()).toContain("Mission done");
    for (const n of [2, 3]) {
      press("Next Example");
      expect(host.textContent).not.toContain("Your prediction");
      press("high");
      press("Test my prediction");
      for (let i = 0; i < n; i++) press("Up");
    }
    expect(onComplete).not.toHaveBeenCalled();
    press("Next Example");
    expect(onComplete).toHaveBeenCalledTimes(1);
    act(() => unmount());
    host.remove();
  });
});
