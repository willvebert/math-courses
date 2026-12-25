/** A server answer that lands after the first drawing, but before the page is listening, still reaches the screen. */
import { cleanup, render, screen } from "@testing-library/preact";
import { useLayoutEffect } from "preact/hooks";
import { afterEach, expect, it } from "vitest";
import type { SessionUser } from "@vdm/contracts";
import mock from "../fixtures/fixture-algebra/index.ts";
import { useCourseData } from "../../packages/core/app/course-data.ts";
import { createApi } from "../../packages/core/sync/api.ts";
import { CourseSync } from "../../packages/core/sync/client.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";

afterEach(cleanup);

it("shows a change made between the first drawing and the moment the page starts listening", async () => {
  const user = { id: "u1", role: "student" } as SessionUser;
  const sync = new CourseSync({ courseId: mock.config.id, api: createApi(async () => new Response("{}")), store: createMemoryStorage(), session: { user }, schedule: () => () => undefined });
  const Page = () => {
    const data = useCourseData(mock, sync, user);
    // Layout effects run before ordinary effects, so nothing is listening yet.
    useLayoutEffect(() => void sync.updateMeta({ weeklyGoal: "Finish Unit 1" }), []);
    return <p>{data.meta.weeklyGoal}</p>;
  };
  render(<Page />);
  expect(await screen.findByText("Finish Unit 1")).toBeTruthy();
});
