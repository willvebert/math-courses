/** Keyboard use: the place is kept, arrow keys move between choices, and shortcuts work only outside tests and typing. */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { useState } from "preact/hooks";
import { emptySyncStateV2 } from "@vdm/contracts";
import mock from "../fixtures/fixture-algebra/index.ts";
import { useCatchLostFocus } from "../../packages/core/a11y/focus.ts";
import { ExamApp } from "../../packages/core/app/exam/ExamApp.tsx";
import { DrillApp } from "../../packages/core/app/drill/DrillApp.tsx";
import { DEFAULT_SITE, ServicesProvider } from "../../packages/core/app/services.tsx";
import { StudyDesk } from "../../packages/core/app/study/StudyDesk.tsx";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage, GLOBAL_KEY } from "../../packages/core/sync/storage.ts";
import { ToolsProvider } from "../../packages/core/tools/Tools.tsx";
import { FakeServer } from "../sync/fake-server.ts";

const noMathLive = () => Promise.resolve(false);
const store = createMemoryStorage();

/** Practice normally picks what it likes; here every question has choices, so the keys can be tested. */
const choiceSeed = (skill: string) => Array.from({ length: 200 }, (_, i) => i).find((i) => mock.engine.generate(skill, i, { surface: "study" }).choices);
const choiceSkill = mock.config.units.flatMap((u) => u.skills.map((s) => s.id)).find((id) => choiceSeed(id) !== undefined)!;
const course = {
  ...mock,
  engine: {
    ...mock.engine,
    generate: (_id: string, seed: number, o: never) => ({ ...mock.engine.generate(choiceSkill, choiceSeed(choiceSkill)!, o), id: `q${seed}`, seed, promptText: `Question ${seed}` })
  }
} as unknown as typeof mock;

async function setup() {
  const server = new FakeServer();
  server.state = emptySyncStateV2() as unknown as Record<string, unknown>;
  const api = createApi(server.fetch);
  const session = new Session(api, store);
  await session.init();
  const sync = new CourseSync({
    courseId: mock.config.id, api, store, session, firstUnitId: "U1",
    validSkillIds: new Set(mock.config.units.flatMap((u) => u.skills.map((s) => s.id))),
    schedule: () => () => undefined
  });
  await sync.bootstrap();
  return (child: (s: CourseSync) => preact.ComponentChildren) =>
    render(
      <ServicesProvider value={{ api, store, session, courses: [], site: DEFAULT_SITE, dev: false }}>
        <ToolsProvider desmosUrl={mock.config.desmosUrl} guides={mock.config.desmosGuides} referenceSheet={mock.tools?.referenceSheet} defaultAngle="deg">{child(sync)}</ToolsProvider>
      </ServicesProvider>
    );
}
const key = (k: string, el: Element = document.activeElement ?? document.body) => fireEvent.keyDown(el, { key: k });
const radios = () => screen.getAllByRole("radio") as HTMLButtonElement[];
const prompt = () => document.querySelector(".item")!.textContent;

afterEach(() => {
  cleanup();
  store.removeItem(GLOBAL_KEY);
});

describe("a page that has just loaded", () => {
  it("does not take the focus, so the first Tab reaches the skip link", async () => {
    (await setup())((sync) => <StudyDesk module={course} sync={sync} initialTab="practice" mathLoader={noMathLive} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(document.activeElement).toBe(document.body);
  });
});

describe("practice", () => {
  const open = async () => (await setup())((sync) => <StudyDesk module={course} sync={sync} initialTab="practice" mathLoader={noMathLive} />);

  it("A picks a choice, Enter checks it, and Enter again opens the next question with the focus on it", async () => {
    await open();
    const before = prompt();
    const right = radios().findIndex((_, i) => course.engine.generate("", 1, { surface: "study" } as never).choices![i]!.isCorrect);
    key("abcd"[right]!);
    expect(radios()[right]!.getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(radios()[right]);
    key("Enter");
    const next = await screen.findByRole("button", { name: /Next Problem/ });
    await waitFor(() => expect(document.activeElement).toBe(next));
    fireEvent.click(next);
    await waitFor(() => expect(prompt()).not.toBe(before));
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector(".item")));
  });

  it("arrow keys move without changing the answer, and the choices are one Tab stop", async () => {
    await open();
    radios()[0]!.focus();
    key("ArrowDown");
    expect(document.activeElement).toBe(radios()[1]);
    key("ArrowUp");
    key("ArrowUp");
    expect(document.activeElement).toBe(radios()[radios().length - 1]);
    expect(radios().every((r) => r.getAttribute("aria-checked") === "false")).toBe(true);
    expect(radios().filter((r) => r.tabIndex === 0)).toHaveLength(1);
  });

  it("H shows the first hint inside a part of the page that is read aloud", async () => {
    await open();
    key("h", document.body);
    expect(document.querySelector('[aria-live="polite"] [data-hint="new"]')?.textContent).toContain("Hint 1");
  });

  it("? lists the shortcuts, and switching the letters off is remembered on this device", async () => {
    await open();
    key("?", document.body);
    expect(await screen.findByTestId("shortcut-list")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: /letter/ }));
    key("a", document.body);
    expect(radios().every((r) => r.getAttribute("aria-checked") === "false")).toBe(true);
    cleanup();
    await open();
    key("a", document.body);
    expect(radios()[0]!.getAttribute("aria-checked")).toBe("false");
  });

  it("letters do nothing while the student is typing or holding Ctrl or Command", async () => {
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Pin for Check-In" }));
    key("a", screen.getByLabelText(/1-line note/));
    fireEvent.keyDown(document.body, { key: "a", metaKey: true });
    fireEvent.keyDown(document.body, { key: "a", ctrlKey: true });
    expect(radios().every((r) => r.getAttribute("aria-checked") === "false")).toBe(true);
  });
});

describe("drills", () => {
  it("take the same keys", async () => {
    (await setup())((sync) => <DrillApp module={course} sync={sync} mathLoader={noMathLive} />);
    const wrong = course.engine.generate("", 1, { surface: "study" } as never).choices!.findIndex((c) => !c.isCorrect);
    key("abcd"[wrong]!, document.body);
    key("Enter");
    const next = await screen.findByRole("button", { name: /Next Problem/ });
    await waitFor(() => expect(document.activeElement).toBe(next));
  });
});

describe("tests", () => {
  it("ignore the letter keys, and put the focus on the question, the check-your-work panel and the result", async () => {
    const id = mock.config.units.find((u) => u.id === "U1")!.gateAssessmentId ?? "U1";
    (await setup())((sync) => <ExamApp module={mock} sync={sync} assessmentId={id} mathLoader={noMathLive} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector(".item")));
    key("a", document.body);
    expect(document.querySelectorAll('[role="radio"][aria-checked="true"]')).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: /^Next/ }));
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector(".item")));
    fireEvent.click(screen.getByRole("button", { name: /Review & / }));
    const panel = await screen.findByRole("dialog", { name: "Check your work" });
    await waitFor(() => expect(document.activeElement).toBe(panel));
    key("Escape");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Check your work" })).toBeNull());
    expect(screen.queryByText("Keyboard shortcuts")).toBeNull();
  });
});

describe("any other button that removes itself", () => {
  it("leaves the focus in the nearest box that is still there", async () => {
    function Page() {
      useCatchLostFocus();
      const [gone, setGone] = useState(false);
      return <main><section data-testid="box">{gone ? <p>Shown</p> : <div><button type="button" onClick={() => setGone(true)}>Reveal</button></div>}</section></main>;
    }
    render(<Page />);
    screen.getByText("Reveal").focus();
    fireEvent.click(screen.getByText("Reveal"));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByTestId("box")));
  });
});
