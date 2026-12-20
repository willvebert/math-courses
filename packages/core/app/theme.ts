/** Light is the default; dark only by explicit choice (v1 parity). Reads the v1 preference once. */
import { GLOBAL_KEY, readJson, writeJson, type KeyValueStorage } from "../sync/storage.ts";

export type Theme = "light" | "dark";
const V1_GLOBAL_KEY = "vdm_global_v1";

export function getTheme(store: KeyValueStorage): Theme {
  const g = readJson<{ theme?: string } | null>(store, GLOBAL_KEY, null) ?? readJson<{ theme?: string }>(store, V1_GLOBAL_KEY, {});
  return g.theme === "dark" ? "dark" : "light";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
}

export function setTheme(store: KeyValueStorage, theme: Theme): Theme {
  const g = readJson<Record<string, unknown>>(store, GLOBAL_KEY, {});
  writeJson(store, GLOBAL_KEY, { ...g, theme });
  applyTheme(theme);
  return theme;
}
