/**
 * Optional Cloudflare Turnstile on the sign-in card (only when `/api/auth/me` returns a site key).
 * The script is the single allowed third-party script (CSP: challenges.cloudflare.com).
 */
interface TurnstileApi {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

function loadScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile unavailable")));
    s.onerror = () => {
      loading = null;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export function mountTurnstile(el: HTMLElement, siteKey: string, onToken: (t: string) => void): { reset(): void; dispose(): void } {
  let id: string | null = null;
  let disposed = false;
  loadScript()
    .then((ts) => {
      if (disposed) return;
      id = ts.render(el, { sitekey: siteKey, callback: (t: string) => onToken(t || ""), "expired-callback": () => onToken("") });
    })
    .catch(() => onToken(""));
  return {
    reset() {
      onToken("");
      if (id !== null) window.turnstile?.reset(id);
    },
    dispose() {
      disposed = true;
      if (id !== null) window.turnstile?.remove(id);
    }
  };
}
