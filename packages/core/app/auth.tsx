/**
 * Sign-in card, top bar, account menu and Sync pill. Markup and classes match v1 (`index.html`,
 * `core/study-desk.js`) so the ported styles apply unchanged. All user-provided strings render as text.
 */
import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { SessionUser } from "@vdm/contracts";
import type { CourseSync, SyncStatus } from "../sync/client.ts";
import { isAdminUser, isStaffUser } from "../sync/session.ts";
import { onLinkClick } from "./router.ts";
import { useServices, useSessionUser } from "./services.tsx";
import { getTheme, setTheme } from "./theme.ts";
import { mountTurnstile } from "./turnstile.ts";

/** Only http(s) links from the server are ever used as hrefs. */
function safeHttpUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw, location.href);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

export function SignInCard(props: { onSignedIn?: (u: SessionUser) => void }) {
  const { session } = useServices();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; link?: string | null } | null>(null);
  const [token, setToken] = useState("");
  const slot = useRef<HTMLDivElement>(null);
  const ts = useRef<{ reset(): void; dispose(): void } | null>(null);
  const siteKey = session.turnstileSiteKey;

  useEffect(() => {
    if (!siteKey || !slot.current) return;
    ts.current = mountTurnstile(slot.current, siteKey, setToken);
    return () => ts.current?.dispose();
  }, [siteKey]);

  async function submit(e: Event) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError({ text: "Enter your email (or username) and password." });
      return;
    }
    if (siteKey && !token) {
      setError({ text: "Complete the verification check, then sign in." });
      return;
    }
    setBusy(true);
    setError(null);
    const res = await session.login({ identifier: identifier.trim(), password, rememberMe, turnstileToken: token });
    setBusy(false);
    if (res.ok && res.user) {
      setPassword("");
      props.onSignedIn?.(res.user);
      return;
    }
    setPassword("");
    ts.current?.reset();
    setError({ text: res.error ?? "Sign-in failed.", link: res.mustChangePassword ? safeHttpUrl(res.changePasswordUrl) : null });
  }

  return (
    <section class="auth-gate" aria-label="Sign in">
      <div class="card auth-card">
        <div class="eyebrow">Vebert Does Math Account</div>
        <h1 class="auth-heading">Welcome back</h1>
        <p class="muted">Sign in using your Practice Site email address and password. Existing students can keep using their legacy username.</p>
        <form class="stack-md" noValidate onSubmit={submit}>
          <label class="field">
            <span class="field-label">Email address (or existing username)</span>
            <input
              type="text"
              name="identifier"
              autoComplete="username"
              autoCapitalize="off"
              spellcheck={false}
              required
              value={identifier}
              onInput={(e) => setIdentifier((e.currentTarget as HTMLInputElement).value)}
            />
          </label>
          <label class="field">
            <span class="field-label">Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onInput={(e) => setPassword((e.currentTarget as HTMLInputElement).value)}
            />
          </label>
          <label class="checkbox-row">
            <input type="checkbox" name="rememberMe" checked={rememberMe} onChange={(e) => setRememberMe((e.currentTarget as HTMLInputElement).checked)} />
            <span>Remember me for 7 days</span>
          </label>
          <p class="muted" style={{ margin: "-0.4rem 0 0", fontSize: "0.84rem" }}>
            On shared computers, leave this unchecked. Standard sign-in lasts 24 hours.
          </p>
          {siteKey ? <div ref={slot} class="turnstile-slot" /> : null}
          {error ? (
            <div class="alert alert-error" role="alert">
              {error.text}
              {error.link ? (
                <>
                  {" "}
                  <a href={error.link} rel="noopener noreferrer">
                    Change your password
                  </a>
                </>
              ) : null}
            </div>
          ) : null}
          <button type="submit" class="btn btn-primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </section>
  );
}

const STATUS_LABEL: Record<SyncStatus, string> = {
  idle: "Sync",
  syncing: "Syncing…",
  synced: "Synced",
  offline: "Offline · saved here",
  error: "Sync issue · retry"
};
const STATUS_CLASS: Record<SyncStatus, string> = {
  idle: "pill-slate",
  syncing: "pill-indigo",
  synced: "pill-teal",
  offline: "pill-amber",
  error: "pill-error"
};

export function useSyncStatus(sync: CourseSync | null): SyncStatus {
  const [s, setS] = useState<SyncStatus>(sync?.status ?? "idle");
  useEffect(() => {
    if (!sync) return;
    setS(sync.status);
    return sync.onStatus(setS);
  }, [sync]);
  return s;
}

export function SyncPill(props: { sync: CourseSync }) {
  const status = useSyncStatus(props.sync);
  return (
    <button
      type="button"
      class={`pill ${STATUS_CLASS[status]} sync-pill`}
      data-testid="sync-pill"
      data-status={status}
      title="Sync now"
      disabled={status === "syncing"}
      onClick={() => void props.sync.syncNow()}
    >
      {STATUS_LABEL[status]}
    </button>
  );
}

function downloadText(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AccountMenu(props: { sync?: CourseSync | null; onNotice?: (text: string) => void }) {
  const { session, store, site } = useServices();
  const user = useSessionUser();
  const menu = useRef<HTMLDetailsElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [theme, setThemeState] = useState(() => getTheme(store));

  useEffect(() => {
    const close = (e: Event) => {
      const m = menu.current;
      if (m?.open && !m.contains(e.target as Node)) m.open = false;
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.current?.open) menu.current.open = false;
    };
    document.addEventListener("pointerdown", close, true);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("pointerdown", close, true);
      document.removeEventListener("keydown", esc, true);
    };
  }, []);

  const shut = () => {
    if (menu.current) menu.current.open = false;
  };
  const sync = props.sync ?? null;
  const practice = safeHttpUrl(site.practiceSiteUrl);

  return (
    <details class="workspace-account-menu" ref={menu}>
      <summary data-testid="account-menu">{user ? user.displayName || user.username || "Account" : "Menu"}</summary>
      <div class="workspace-account-panel">
        {user ? (
          <div class="workspace-account-header">
            <strong>{user.displayName || user.username}</strong>
            {isStaffUser(user) ? <span class="pill pill-indigo">{user.role === "admin" ? "Admin" : site.mentorLabel}</span> : null}
          </div>
        ) : null}
        {isStaffUser(user) ? (
          <a class="account-panel-item" href="/mentor" onClick={(e) => (shut(), onLinkClick(e))}>
            Students
          </a>
        ) : null}
        {isAdminUser(user) ? (
          <a class="account-panel-item" href="/admin" onClick={(e) => (shut(), onLinkClick(e))}>
            Cloudflare Usage
          </a>
        ) : null}
        {sync && user ? (
          <>
            <div class="account-panel-divider" />
            <button type="button" class="account-panel-item" onClick={() => (shut(), void sync.syncNow())}>
              Sync Now
            </button>
            <button
              type="button"
              class="account-panel-item"
              onClick={() => {
                shut();
                downloadText(`vdm-${sync.courseId}-backup-${new Date().toISOString().slice(0, 10)}.json`, sync.exportBackup());
              }}
            >
              Download Backup (.json)
            </button>
            <button type="button" class="account-panel-item" onClick={() => (shut(), fileInput.current?.click())}>
              Restore from Backup
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              class="hidden"
              data-testid="backup-input"
              onChange={async (e) => {
                const input = e.currentTarget as HTMLInputElement;
                const file = input.files?.[0];
                input.value = "";
                if (!file) return;
                try {
                  sync.importBackup(await file.text());
                  props.onNotice?.("Backup merged into your progress.");
                  void sync.syncNow();
                } catch (err) {
                  props.onNotice?.(err instanceof Error ? err.message : "Could not read that backup.");
                }
              }}
            />
          </>
        ) : null}
        <div class="account-panel-divider" />
        <button
          type="button"
          class="account-panel-item"
          onClick={() => {
            setThemeState(setTheme(store, theme === "dark" ? "light" : "dark"));
            shut();
          }}
        >
          {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        </button>
        {user && practice ? (
          <a class="account-panel-item" href={practice} target="_blank" rel="noopener noreferrer">
            Practice Site ↗
          </a>
        ) : null}
        {user ? (
          <button type="button" class="account-panel-item" data-testid="sign-out" onClick={() => (shut(), void session.logout())}>
            Sign Out
          </button>
        ) : null}
      </div>
    </details>
  );
}

export function TopBar(props: { title?: string; subtitle?: string; sync?: CourseSync | null; nav?: ComponentChildren; onNotice?: (t: string) => void }) {
  const { site } = useServices();
  return (
    <header class="topbar no-print">
      <div class="topbar-inner">
        <a class="brand-cluster" href="/" onClick={onLinkClick} style={{ color: "inherit", textDecoration: "none" }}>
          <span class="brand-mark" aria-hidden="true" />
          <div>
            <div class="brand-title">{props.title ?? site.siteName}</div>
            <div class="brand-sub">{props.subtitle ?? site.tagline}</div>
          </div>
        </a>
        <div class="account-cluster">
          {props.sync ? <SyncPill sync={props.sync} /> : null}
          <div class="account-menu-slot">
            <AccountMenu sync={props.sync ?? null} {...(props.onNotice ? { onNotice: props.onNotice } : {})} />
          </div>
        </div>
      </div>
      {props.nav ? (
        <nav class="topbar-nav" aria-label="Course">
          <div class="topbar-nav-inner">{props.nav}</div>
        </nav>
      ) : null}
    </header>
  );
}
