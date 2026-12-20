/** v2 PWA entry: wires real services, applies the saved theme, mounts the app, registers the Service Worker. */
import { render } from "preact";
import { listCourses } from "@vdm/courses/registry.ts";
import { createApi } from "../sync/api.ts";
import { Session } from "../sync/session.ts";
import { browserStorage } from "../sync/storage.ts";
import { App } from "./App.tsx";
import { DEFAULT_SITE, ServicesProvider, type Services } from "./services.tsx";
import { applyTheme, getTheme } from "./theme.ts";
import "./styles/index.css";

const dev = import.meta.env.DEV;
const store = browserStorage();
const api = createApi();
const services: Services = { api, store, session: new Session(api, store), courses: listCourses({ dev }), site: DEFAULT_SITE, dev };

applyTheme(getTheme(store));

const mount = document.getElementById("app");
if (mount) {
  render(
    <ServicesProvider value={services}>
      <App />
    </ServicesProvider>,
    mount
  );
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Offline caching is an enhancement; the app works without it.
    });
  });
}
