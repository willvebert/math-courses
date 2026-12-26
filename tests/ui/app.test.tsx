import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineCourse, type CourseModule } from "@vdm/contracts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import { App } from "../../packages/core/app/App.tsx";
import { DEFAULT_SITE, ServicesProvider, type Services } from "../../packages/core/app/services.tsx";
import { createApi } from "../../packages/core/sync/api.ts";
import { Session } from "../../packages/core/sync/session.ts";
import { createMemoryStorage } from "../../packages/core/sync/storage.ts";
import { FakeServer } from "../sync/fake-server.ts";

const stubCourse: CourseModule = defineCourse({
  config: {
    id: "mock-a",
    title: "Mock Course A",
    subject: "math",
    syncPrefix: "MOCKA",
    version: "0.0.1",
    units: [{ id: "U0", number: 0, title: "Unit 0", skills: [{ id: "S-1", title: "Skill", conceptId: "c.one" }] }]
  } as never,
  engine: {
    generate: () => {
      throw new Error("not used");
    },
    generateTwin: (p) => p,
    generateAssessment: () => {
      throw new Error("not used");
    }
  },
  lessons: async () => ({})
});

const entry: CourseEntry = { id: "mock-a", title: "Mock Course A", category: "Mock", subtitle: "Test cartridge", status: "live", load: async () => stubCourse };

let server: FakeServer;
let services: Services;

function mount(path = "/", courses: CourseEntry[] = []) {
  history.replaceState(null, "", path);
  const store = createMemoryStorage();
  const api = createApi(server.fetch);
  services = { api, store, session: new Session(api, store), courses, site: DEFAULT_SITE, dev: false };
  return render(
    <ServicesProvider value={services}>
      <App />
    </ServicesProvider>
  );
}

beforeEach(() => {
  server = new FakeServer();
  document.documentElement.setAttribute("data-theme", "light");
});
afterEach(() => cleanup());

describe("App shell", () => {
  it("shows the sign-in card when signed out and the catalog after signing in", async () => {
    server.user = null;
    mount("/");
    const id = await screen.findByLabelText(/Email address/);
    server.user = { id: "u1", username: "stu", displayName: "Stu Dent", role: "student", mustChangePassword: false };
    fireEvent.input(id, { target: { value: "stu" } });
    fireEvent.input(screen.getByLabelText("Password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Incorrect email or password.");
    fireEvent.input(screen.getByLabelText("Password"), { target: { value: "pw" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Course Catalog")).toBeTruthy();
    expect(screen.getByTestId("hub-empty")).toBeTruthy();
    const login = server.calls.find((c) => c.path === "/api/auth/login");
    expect(login?.body).toMatchObject({ identifier: "stu", rememberMe: false });
  });

  it("renders display names as text, never HTML", async () => {
    server.user = { id: "u1", username: "x", displayName: '<img src=x onerror="alert(1)">', role: "student", mustChangePassword: false };
    const { container } = mount("/");
    await screen.findByText("Course Catalog");
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByTestId("account-menu").textContent).toBe('<img src=x onerror="alert(1)">');
  });

  it("gates staff links and routes by role", async () => {
    mount("/mentor");
    expect(await screen.findByTestId("not-found")).toBeTruthy();
    expect(screen.queryByText("Students")).toBeNull();
    cleanup();
    server.user = { id: "t1", username: "t", displayName: "Tutor T", role: "tutor", mustChangePassword: false };
    mount("/mentor");
    expect(await screen.findByRole("heading", { name: "Students" })).toBeTruthy();
    expect(screen.getByText("Students", { selector: "a" })).toBeTruthy();
    expect(screen.queryByText("Cloudflare Usage")).toBeNull();
  });

  it("toggles the theme and persists it", async () => {
    mount("/");
    await screen.findByText("Course Catalog");
    fireEvent.click(screen.getByText("Switch to Dark Mode"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(services.store.getItem("vdm_global_v2")).toContain("dark");
  });

  it("signs out and returns to the sign-in card", async () => {
    mount("/");
    await screen.findByText("Course Catalog");
    fireEvent.click(screen.getByTestId("sign-out"));
    expect(await screen.findByLabelText(/Email address/)).toBeTruthy();
    expect(server.calls.some((c) => c.path === "/api/auth/logout")).toBe(true);
  });

  it("loads a registered course, bootstraps it and shows the Sync pill; unknown courses 404", async () => {
    mount("/c/mock-a/study", [entry]);
    const shell = await screen.findByTestId("course-shell");
    expect(shell.getAttribute("data-course")).toBe("mock-a");
    await waitFor(() => expect(server.calls.some((c) => c.path === "/api/learning/bootstrap")).toBe(true));
    const pill = screen.getByTestId("sync-pill");
    fireEvent.click(pill);
    await waitFor(() => expect(pill.getAttribute("data-status")).toBe("synced"));
    expect(screen.getByText("Download Backup (.json)")).toBeTruthy();
    cleanup();
    mount("/c/other/study", [entry]);
    expect(await screen.findByTestId("not-found")).toBeTruthy();
  });

  it("boots offline from the cached identity", async () => {
    mount("/");
    await screen.findByText("Course Catalog");
    const store = services.store;
    cleanup();
    server.offline = true;
    history.replaceState(null, "", "/");
    const api = createApi(server.fetch);
    render(
      <ServicesProvider value={{ ...services, store, api, session: new Session(api, store) }}>
        <App />
      </ServicesProvider>
    );
    expect(await screen.findByText(/You are offline/)).toBeTruthy();
    expect(screen.getByText("Course Catalog")).toBeTruthy();
  });

  it("keeps focused form inputs in place instead of sharing the off-screen skip-link rule", () => {
    const css = readFileSync("packages/core/app/styles/components.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const rules = Array.from(css.matchAll(/([^{}@]+)\{([^{}]*)\}/g), (m) => ({
      selectors: m[1]!.split(",").map((s) => s.trim()).filter(Boolean),
      body: m[2]!
    }));
    for (const sel of ["input:focus", "textarea:focus", "select:focus"]) {
      const matching = rules.filter((r) => r.selectors.includes(sel));
      expect(matching.length).toBeGreaterThan(0);
      expect(matching.some((r) => r.body.includes("outline: 2px solid var(--accent-teal)"))).toBe(true);
      for (const r of matching) {
        expect(r.body).not.toMatch(/position\s*:\s*absolute/i);
        expect(r.selectors).not.toContain(".skip-link");
      }
    }
  });
});
