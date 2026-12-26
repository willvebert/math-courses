/** Item 28: every lesson shows one Quick Check with two different questions, and finishing it completes the lesson. */
import { cleanup, fireEvent, render, within } from "@testing-library/preact";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CourseEngine, CourseModule, ProblemObject } from "@vdm/contracts";
import { listCourses } from "../../courses/registry.ts";
import { generateFresh, promptSignature } from "../../packages/core/lessons/InlineCheck.tsx";
import { LessonView } from "../../packages/core/lessons/LessonView.tsx";
import { LESSON, linearProblem } from "../../packages/core/dev/fixtures.ts";

afterEach(cleanup);
const noMathLive = () => Promise.resolve(false);
const GROUPS = 6;
const CHECK = '[data-widget="inline-check"]';

/** A typed-answer engine with known answers, so any real lesson can be finished without solving its own items. */
function knownEngine(): CourseEngine {
  const make = (skillId: string, seed: number): ProblemObject => ({ ...linearProblem(seed), skillId });
  return { generate: (skillId: string, seed: number) => make(skillId, seed), generateTwin: (p: ProblemObject) => make(p.skillId, p.seed + 1) } as unknown as CourseEngine;
}

function solve(card: HTMLElement) {
  const latex = card.querySelector(".problem-latex")?.getAttribute("data-latex") ?? "";
  const m = /^(-?\d+)x \+ (\d+) = (-?\d+)$/.exec(latex);
  if (!m) throw new Error(`unexpected prompt ${latex}`);
  fireEvent.input(within(card).getByTestId("answer-input"), { target: { value: String((Number(m[3]) - Number(m[2])) / Number(m[1])) } });
  fireEvent.click(within(card).getByRole("button", { name: "Check" }));
}

describe("one Quick Check per lesson", () => {
  const courses = listCourses({ dev: false });
  it("covers the four live courses", () => expect(courses.map((c) => c.id).sort()).toEqual(["act-math", "algebra1", "prealgebra", "sat-math"]));

  const geometry = listCourses({ dev: true }).find((c) => c.id === "geometry")!;
  for (const entry of [...courses, geometry]) {
    describe(entry.id, () => {
      const load = async () => {
        const mod: CourseModule = await entry.load();
        const byUnit = await Promise.all(mod.config.units.map(async (u) => ({ u, lessons: await mod.lessons(u.id) })));
        return { mod, all: byUnit.flatMap(({ u, lessons }) => u.skills.map((s) => ({ id: s.id, lesson: lessons[s.id]! }))) };
      };

      // Rendered in small groups so no single test nears the time limit on a busy computer.
      for (let group = 0; group < GROUPS; group++) {
        it(`every lesson shows one, and finishing it completes the lesson once (group ${group + 1} of ${GROUPS})`, async () => {
          const { all } = await load();
          for (const { id, lesson } of all.filter((_, i) => i % GROUPS === group)) {
            expect(lesson, id).toBeTruthy();
            const onComplete = vi.fn();
            const { container, unmount } = render(<LessonView lesson={lesson} courseId={entry.id} engine={knownEngine()} mathLoader={noMathLive} onComplete={onComplete} />);
            const cards = container.querySelectorAll<HTMLElement>(CHECK);
            expect(cards.length, id).toBe(1);
            const card = cards[0]!;
            solve(card);
            expect(onComplete, id).not.toHaveBeenCalled();
            fireEvent.click(within(card).getByRole("button", { name: "Next check →" }));
            solve(card);
            expect(within(card).getByText("Quick Check complete."), id).toBeTruthy();
            expect(onComplete, id).toHaveBeenCalledTimes(1);
            unmount();
          }
        });
      }

      it("the second question is never the first one again", async () => {
        const { mod, all } = await load();
        for (const { id } of all) {
          const first = generateFresh(mod.engine, entry.id, id, 0, []);
          const second = generateFresh(mod.engine, entry.id, id, 1, [promptSignature(first)]);
          expect(promptSignature(second), id).not.toBe(promptSignature(first));
        }
      });
    });
  }

  it("the card itself remembers its first question", () => {
    // The first try at question 2 repeats question 1; the card must skip it.
    const seeds: number[] = [];
    const base = knownEngine();
    const engine = {
      ...base,
      generate: (skillId: string, seed: number, o: never) => {
        seeds.push(seed);
        return base.generate(skillId, seeds.length <= 2 ? seeds[0]! : seed, o);
      }
    } as CourseEngine;
    const { container } = render(<LessonView lesson={LESSON} courseId="c" engine={engine} mathLoader={noMathLive} />);
    const card = container.querySelector<HTMLElement>(CHECK)!;
    const before = card.querySelector(".problem-latex")!.getAttribute("data-latex");
    solve(card);
    fireEvent.click(within(card).getByRole("button", { name: "Next check →" }));
    expect(seeds.length).toBeGreaterThanOrEqual(3);
    expect(card.querySelector(".problem-latex")!.getAttribute("data-latex")).not.toBe(before);
  });
});
