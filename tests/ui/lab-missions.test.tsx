import { render } from "preact";
import { describe, expect, it } from "vitest";
import algebra1 from "../../courses/algebra1/index.ts";
import algebra2 from "../../courses/algebra2/index.ts";
import geometry from "../../courses/geometry/index.ts";
import prealgebra from "../../courses/prealgebra/index.ts";

/* Every lab mission must be reachable with the lab's own buttons and sliders, and labs must not state false math. */

type State = Record<string, unknown>;
interface AnyLab {
  id: string;
  def: {
    missions: readonly { prompt: string; init: State; done(s: State): boolean; solve: State }[];
    view(c: { s: State; set(p: State): void; m: number }): { stage: any; controls?: any; takeaway: string };
  };
}

const UNITS = { prealgebra: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], algebra1: [1, 2, 3, 4, 5, 6, 7, 8, 9], geometry: [3], algebra2: [5] };

async function labs(course: { microlabs?: (unit: string) => Promise<unknown> }, units: number[]): Promise<AnyLab[]> {
  const out: AnyLab[] = [];
  for (const u of units) out.push(...((await course.microlabs!(`U${u}`)) as AnyLab[]));
  return out;
}

/** Draws one state of a lab. `press` tries every control and reports each state it leads to. */
function draw(lab: AnyLab, s: State, m: number) {
  const host = document.createElement("div");
  let next: State | null = null;
  let takeaway = "";
  function View() {
    const v = lab.def.view({ s, set: (p) => (next = { ...s, ...p }), m });
    takeaway = v.takeaway;
    return (
      <div>
        {v.controls}
        <svg>{v.stage}</svg>
      </div>
    );
  }
  document.body.appendChild(host);
  render(<View />, host);
  const texts = [...host.querySelectorAll("text")].map((el) => el.textContent ?? "");
  return {
    texts,
    takeaway,
    host,
    press(each: (s: State) => void) {
      const fire = (el: Element, type: string) => {
        next = null;
        el.dispatchEvent(new Event(type));
        if (next) each(next);
      };
      for (const el of host.querySelectorAll("*")) {
        if ((el as HTMLButtonElement).disabled) continue;
        if (el instanceof HTMLInputElement) {
          const step = Number(el.step) || 1;
          for (let v = Number(el.min); v <= Number(el.max) + 1e-9; v += step) {
            el.value = String(v);
            fire(el, "input");
          }
        } else fire(el, "click");
      }
    },
    close() {
      render(null, host);
      host.remove();
    }
  };
}

/** How far a state is from the mission's own solution, so the search tries the closest states first. */
function distance(s: State, target: State): number {
  return Object.keys(target).reduce((sum, k) => {
    const [a, b] = [s[k], target[k]];
    if (typeof a === "number" && typeof b === "number") return sum + Math.abs(a - b);
    return sum + (JSON.stringify(a) === JSON.stringify(b) ? 0 : 1);
  }, 0);
}

/** Searches the states the controls can reach, using every control at each step. */
async function canFinish(lab: AnyLab, m: number): Promise<boolean> {
  const { init, solve, done } = lab.def.missions[m]!;
  const target = { ...init, ...solve };
  const seen = new Set([JSON.stringify(init)]);
  const queue = [{ s: init, d: distance(init, target) }];
  let found = false;
  for (let i = 1; queue.length && !found && seen.size < 6000; i++) {
    const best = queue.reduce((b, q, at) => (q.d < queue[b]!.d ? at : b), 0);
    const [next] = queue.splice(best, 1);
    const view = draw(lab, next!.s, m);
    view.press((s) => {
      const key = JSON.stringify(s);
      if (seen.has(key)) return;
      seen.add(key);
      queue.push({ s, d: distance(s, target) });
      if (done(s)) found = true;
    });
    view.close();
    // Let the renderer finish its queued clean-up, so memory stays flat over many states.
    if (i % 50 === 0) await new Promise((res) => setTimeout(res, 0));
  }
  return found;
}

/** The mission once its prediction is locked in, plus every state reached from there by changing only `field`. */
function vary(lab: AnyLab, m: number, field: string): State[] {
  const init: State = { ...lab.def.missions[m]!.init, locked: true };
  const states = [init];
  for (let i = 0; i < states.length; i++) {
    const view = draw(lab, states[i]!, m);
    view.press((s) => {
      const onlyField = Object.keys(init).every((k) => k === field || s[k] === init[k]);
      if (onlyField && !states.some((x) => x[field] === s[field])) states.push(s);
    });
    view.close();
  }
  return states;
}

describe("lab missions", () => {
  for (const [name, course] of [["prealgebra", prealgebra], ["algebra1", algebra1], ["geometry", geometry], ["algebra2", algebra2]] as const) {
    it(`${name}: every mission starts unfinished and can be finished with the lab's own controls`, async () => {
      const bad: string[] = [];
      for (const lab of await labs(course, UNITS[name])) {
        for (const [m, mission] of lab.def.missions.entries()) {
          if (mission.done(mission.init)) bad.push(`${lab.id} mission ${m + 1} is finished at the start`);
          else if (!(await canFinish(lab, m))) bad.push(`${lab.id} mission ${m + 1} cannot be finished`);
        }
      }
      expect(bad).toEqual([]);
    });
  }
});

describe("lab statements", () => {
  const find = async (course: typeof prealgebra, unit: number, id: string) => (await labs(course, [unit])).find((l) => l.id === id)!;

  it("Algebra 1 3.5 and 6.2 can flip the graph and never reach a = 0", async () => {
    for (const [unit, id, low] of [[3, "U3.M2", -2], [6, "U6.M1", -1]] as const) {
      const a = new Set(vary(await find(algebra1, unit, id), 0, "a").map((s) => s.a));
      expect([...a].sort((x, y) => Number(x) - Number(y)), id).toEqual([-2, -1, 1, 2].filter((v) => v >= low));
    }
  });

  it("Algebra 1 6.2 denies that k is the y-intercept only when it is not", async () => {
    const lab = await find(algebra1, 6, "U6.M1");
    for (const [a, h, k] of [[1, 0, -4], [-1, 0, 4], [2, 0, 0], [1, 3, -4], [-1, 2, 4], [2, -2, 1]]) {
      const s: State = { a, h, k, focus: "yint", locked: true };
      const d = draw(lab, s, 0);
      d.close();
      const c = Number(s.a) * Number(s.h) ** 2 + Number(s.k);
      expect(d.takeaway.includes("is NOT"), JSON.stringify(s)).toBe(c !== s.k);
    }
  });

  it("Algebra 1 4.5 says the exponential overtakes at the first whole x where it leads", async () => {
    const lab = await find(algebra1, 4, "U4.M2");
    expect(lab.def.missions[1]!.solve).toMatchObject({ x: 11, pred: [11] });
    const leads = (x: number) => {
      const d = draw(lab, { x, locked: true, pred: [11] }, 1);
      d.close();
      return d.takeaway.includes("Exponential leads");
    };
    expect([leads(10), leads(11)]).toEqual([false, true]);
  });

  it("Algebra 1 4.2 names the asymptote y = 0 except when b = 1", async () => {
    const lab = await find(algebra1, 4, "U4.M1");
    for (const s of vary(lab, 0, "bIdx")) {
      const d = draw(lab, s, 0);
      const flat = d.texts.some((t) => t.includes("Constant Line"));
      expect(d.texts.some((t) => t.includes("asymptote")), JSON.stringify(s)).toBe(!flat);
      expect(d.host.querySelector("line[stroke-dasharray]") !== null, JSON.stringify(s)).toBe(!flat);
      d.close();
    }
  });

  it("Prealgebra 6.5 writes = only for exact amounts and keeps each line inside its box", async () => {
    const lab = await find(prealgebra, 6, "U6.M1");
    for (const m of [0, 1, 2])
      for (const s of ["right", "wrong"].flatMap((method) => vary(lab, m, "pctOff").map((x): State => ({ ...x, method })))) {
        const d = draw(lab, s, m);
        const lines = d.texts.slice(-3);
        const [, x, op, y, sign, z] = /^\$([\d.]+) ([÷×]) ([\d.]+) ([=≈]) \$([\d.]+)$/.exec(lines[1]!)!;
        const value = op === "÷" ? Number(x) / Number(y) : Number(x) * Number(y);
        expect(sign, lines[1]).toBe(Math.abs(value - Number(z)) < 1e-6 ? "=" : "≈");
        const [, p, q, sign2, r] = /^Check: ([\d.]+) × \$([\d.]+) ([=≈]) \$([\d.]+)/.exec(lines[2]!)!;
        expect(sign2, lines[2]).toBe(Math.abs(Number(p) * Number(q) - Number(r)) < 1e-6 ? "=" : "≈");
        // At phone size this text is about 12.4 units per character, and the box is 440 wide.
        for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(35);
        d.close();
      }
  });

  it("Prealgebra 6.3 gives the full unit when nothing cancels", async () => {
    const lab = await find(prealgebra, 6, "U6.M2");
    const d = draw(lab, { ...lab.def.missions[0]!.init, locked: true }, 0);
    d.close();
    expect(d.texts.join(" ")).toContain("mi²/(hr · ft)");
  });

  it("Algebra 2 5.4 renders every top/bottom combination cleanly and draws a dashed asymptote except at a hole", async () => {
    const lab = await find(algebra2, 5, "U5.M1");
    for (const top of [0, 1, 2]) {
      for (const botPow of [1, 2]) {
        const d = draw(lab, { top, botPow, locked: true }, 0);
        const joined = d.texts.join(" ");
        expect(joined, `top=${top}, botPow=${botPow}`).not.toContain("undefined");
        expect(joined, `top=${top}, botPow=${botPow}`).not.toContain("NaN");
        const hole = top === 1 && botPow === 1;
        expect(d.host.querySelector("line[stroke-dasharray]") !== null, `top=${top}, botPow=${botPow}`).toBe(!hole);
        expect(d.host.querySelector("circle") !== null, `top=${top}, botPow=${botPow}`).toBe(hole);
        d.close();
      }
    }
  });
});
