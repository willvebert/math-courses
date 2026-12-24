/**
 * A page opened before an update asks for files that the new version replaced, and they no longer load. When that
 * happens and a new version really is out, the page reloads itself once. Saved progress and tests in progress are kept.
 */
const TRIED_KEY = "vdm_update_reload";

/** The main program file named by a copy of the home page. */
export const mainFile = (html: string): string | null => /\/assets\/main-[\w-]+\.js/.exec(html)?.[0] ?? null;

export async function reloadIfUpdated(deps: { fetchHome: () => Promise<string>; current: string | null; storage: Pick<Storage, "getItem" | "setItem">; reload: () => void }): Promise<boolean> {
  try {
    const latest = mainFile(await deps.fetchHome());
    if (!latest || !deps.current || latest === deps.current || deps.storage.getItem(TRIED_KEY) === latest) return false;
    deps.storage.setItem(TRIED_KEY, latest);
    deps.reload();
    return true;
  } catch {
    return false; // Offline: nothing to update to.
  }
}

export function watchForUpdates(): void {
  window.addEventListener("vite:preloadError", () => {
    void reloadIfUpdated({
      fetchHome: async () => (await fetch("/", { cache: "no-store" })).text(),
      current: mainFile(document.head.innerHTML),
      storage: sessionStorage,
      reload: () => location.reload()
    });
  });
}
