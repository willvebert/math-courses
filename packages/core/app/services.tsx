/** App-wide services, injected through context so tests can swap fetch, storage and the course registry. */
import { createContext, type ComponentChildren } from "preact";
import { useContext, useEffect, useState } from "preact/hooks";
import type { SessionUser } from "@vdm/contracts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import type { Api } from "../sync/api.ts";
import type { Session } from "../sync/session.ts";
import type { KeyValueStorage } from "../sync/storage.ts";

export interface SiteInfo {
  siteName: string;
  tagline: string;
  practiceSiteUrl: string;
  mentorLabel: string;
  footer: string;
}

export interface Services {
  api: Api;
  store: KeyValueStorage;
  session: Session;
  courses: readonly CourseEntry[];
  site: SiteInfo;
  dev: boolean;
}

export const DEFAULT_SITE: SiteInfo = {
  siteName: "Vebert Does Math",
  tagline: "High school math, built for independent study.",
  practiceSiteUrl: "https://practice.vebertdoesmath.com",
  mentorLabel: "Tutor",
  footer: "Signed-in progress syncs across devices with your Vebert Does Math account."
};

const Ctx = createContext<Services | null>(null);

export function ServicesProvider(props: { value: Services; children: ComponentChildren }) {
  return <Ctx.Provider value={props.value}>{props.children}</Ctx.Provider>;
}

export function useServices(): Services {
  const s = useContext(Ctx);
  if (!s) throw new Error("ServicesProvider missing");
  return s;
}

export function useSessionUser(): SessionUser | null {
  const { session } = useServices();
  const [user, setUser] = useState(session.user);
  useEffect(() => {
    setUser(session.user);
    return session.onChange(setUser);
  }, [session]);
  return user;
}
