/**
 * Course-level tool host: one persistent `#calc` drawer (Desmos iframe kept alive across tab switches and
 * problems), the Reference Sheet drawer, and the per-item tool bar. Desmos loads only when its tab first opens.
 */
import type { ComponentChildren } from "preact";
import { createContext } from "preact";
import { useContext, useEffect, useRef, useState } from "preact/hooks";
import type { DesmosGuide, ReferenceSheet, Tool } from "@vdm/contracts";
import { RichText } from "../render/RichMath.tsx";
import { Visual } from "../visuals/Visual.tsx";
import { ScientificCalc } from "./ScientificCalc.tsx";
import { StatsCalc } from "./StatsCalc.tsx";
import { isCalculator, type ResolvedTools } from "./resolve.ts";

/** College Board's testing build of the Desmos scientific calculator: arithmetic and functions, no graphing. */
export const DESMOS_SCIENTIFIC_URL = "https://www.desmos.com/testing/collegeboard/scientific";
export const DEFAULT_DESMOS_URL = "https://www.desmos.com/testing/collegeboard/graphing";
type Pane = "desmos" | "tips" | "sci" | "stats";

interface ToolsApi {
  current: ResolvedTools;
  setCurrent(t: ResolvedTools): void;
  openCalc(pane: Pane): void;
  toggleReference(): void;
  hasReference: boolean;
}

const Ctx = createContext<ToolsApi | null>(null);
export const useTools = () => useContext(Ctx);

export interface ToolsProviderProps {
  desmosUrl?: string | undefined;
  guides?: readonly DesmosGuide[];
  referenceSheet?: ReferenceSheet | undefined;
  defaultAngle?: "deg" | "rad";
  children?: ComponentChildren;
  /** Test hook for the online check. */
  isOnline?: () => boolean;
}

export function ToolsProvider(props: ToolsProviderProps) {
  const [current, setCurrent] = useState<ResolvedTools>({ tools: [], showTips: false, isAssessment: false });
  const [calc, setCalc] = useState<{ open: boolean; pane: Pane; inTest: boolean }>({ open: false, pane: "sci", inTest: false });
  // A drawer opened in practice (Tips, the built-in calculator, a graph) never carries over into a test, or back.
  const open = calc.open && calc.inTest === current.isAssessment;
  const [refOpen, setRefOpen] = useState(false);

  // Closing rule: when the item allows no calculator, the drawer closes; Tips never stays open in assessments.
  useEffect(() => {
    const t = current.tools;
    if (!t.some(isCalculator)) setCalc((c) => ({ ...c, open: false }));
    else if (calc.pane === "tips" && !current.showTips) setCalc((c) => ({ ...c, pane: "desmos" }));
    if (!t.includes("reference-sheet")) setRefOpen(false);
  }, [current]);

  const api: ToolsApi = {
    current,
    setCurrent,
    openCalc: (pane) => setCalc({ open: true, pane, inTest: current.isAssessment }),
    toggleReference: () => setRefOpen((o) => !o),
    hasReference: !!props.referenceSheet
  };

  return (
    <Ctx.Provider value={api}>
      {props.children}
      <CalcDrawer
        key={current.isAssessment ? "test" : "practice"}
        open={open}
        pane={calc.pane}
        onPane={(pane) => setCalc((c) => ({ ...c, open: true, pane }))}
        onClose={() => setCalc((c) => ({ ...c, open: false }))}
        tools={current.tools}
        showTips={current.showTips}
        isAssessment={current.isAssessment}
        desmosUrl={props.desmosUrl ?? DEFAULT_DESMOS_URL}
        guides={props.guides ?? []}
        defaultAngle={props.defaultAngle ?? "deg"}
        isOnline={props.isOnline ?? (() => (typeof navigator === "undefined" ? true : navigator.onLine !== false))}
      />
      {refOpen && props.referenceSheet ? <ReferenceDrawer sheet={props.referenceSheet} onClose={() => setRefOpen(false)} /> : null}
    </Ctx.Provider>
  );
}

/** Registers the tools for the item on screen; renders its tool buttons. */
export function ToolBar(props: { resolved: ResolvedTools }) {
  const api = useTools();
  const key = `${props.resolved.tools.join(",")}|${props.resolved.showTips}|${props.resolved.isAssessment}`;
  useEffect(() => {
    api?.setCurrent(props.resolved);
  }, [key]);
  if (!api) return null;
  const t = props.resolved.tools;
  return (
    <div class="row-wrap tool-bar no-print" data-testid="tool-bar">
      {t.includes("desmos") ? (
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => api.openCalc("desmos")}>
          Desmos Calculator
        </button>
      ) : null}
      {t.includes("desmos-scientific") ? (
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => api.openCalc("desmos")}>
          Desmos Scientific Calculator
        </button>
      ) : null}
      {t.includes("scientific") ? (
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => api.openCalc("sci")}>
          Scientific Calc
        </button>
      ) : null}
      {t.includes("stats") ? (
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => api.openCalc("stats")}>
          Stats Dist
        </button>
      ) : null}
      {t.includes("reference-sheet") && api.hasReference ? (
        <button type="button" class="btn btn-ghost btn-sm" onClick={api.toggleReference}>
          Reference Sheet
        </button>
      ) : null}
    </div>
  );
}

function parseSyntaxLines(syntax: string): Array<{ label?: string; code: string }> {
  return syntax
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(": ");
      if (idx > 0 && idx <= 32 && !/[=~<>()[\]^]/.test(line.slice(0, idx))) {
        return { label: line.slice(0, idx).trim(), code: line.slice(idx + 2).trim() };
      }
      return { code: line };
    });
}

function TipsPane(props: { guides: readonly DesmosGuide[] }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const matched = props.guides.filter((g) => !term || [g.category, g.title, g.trigger, g.syntax, g.verify, g.trap].some((f) => f.toLowerCase().includes(term)));
  return (
    <div class="desmos-tips-pane" data-testid="tips-pane">
      <input type="text" placeholder="Search Desmos tips (e.g. table, slider, circle)…" aria-label="Filter tips" value={q} onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)} />
      <div class="stack-sm">
        {matched.length === 0 ? <p class="muted">No matching Desmos guides.</p> : null}
        {matched.map((g) => {
          const rows = parseSyntaxLines(g.syntax);
          return (
            <article key={g.id} class="desmos-tip-card">
              <header class="desmos-tip-head">
                <span class="pill pill-indigo">{g.category}</span>
                <h4 class="desmos-tip-title">{g.title}</h4>
              </header>
              <div class="desmos-tip-section">
                <span class="desmos-tip-label">Use this when</span>
                <RichText as="div" text={g.trigger} />
              </div>
              <div class="desmos-tip-section">
                <span class="desmos-tip-label">What to type in Desmos</span>
                <ul class="desmos-recipe-list">
                  {rows.map((r, i) => (
                    <li key={i} class="desmos-recipe-row">
                      {r.label ? <span class="desmos-recipe-name">{r.label}</span> : null}
                      <code class="desmos-recipe-code">{r.code}</code>
                    </li>
                  ))}
                </ul>
              </div>
              {g.verify ? (
                <div class="desmos-tip-check">
                  <span class="desmos-tip-label">Check your answer</span>
                  <RichText as="div" text={g.verify} />
                </div>
              ) : null}
              {g.trap ? (
                <div class="alert alert-warn desmos-tip-warn">
                  <strong>Watch out:</strong> <RichText text={g.trap} />
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}

interface DrawerProps {
  open: boolean;
  pane: Pane;
  onPane: (p: Pane) => void;
  onClose: () => void;
  tools: readonly Tool[];
  showTips: boolean;
  isAssessment: boolean;
  desmosUrl: string;
  guides: readonly DesmosGuide[];
  defaultAngle: "deg" | "rad";
  isOnline: () => boolean;
}

function CalcDrawer(p: DrawerProps) {
  const aside = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [desmosMounted, setDesmosMounted] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [, setNetTick] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const returnFocus = useRef<Element | null>(null);

  const offline = !p.isOnline();
  // Tests are Desmos only: no built-in calculator, so offline shows a reconnect note unless Desmos is already loaded.
  const pane: Pane = p.isAssessment ? "desmos" : p.pane === "desmos" && offline ? "sci" : p.pane;
  const waiting = p.isAssessment && offline && !desmosMounted;
  // Questions without a calculator keep the last address, so a loaded Desmos survives moving between questions.
  const lastUrl = useRef(p.desmosUrl);
  if (p.tools.includes("desmos")) lastUrl.current = p.desmosUrl;
  else if (p.tools.includes("desmos-scientific")) lastUrl.current = DESMOS_SCIENTIFIC_URL;
  const scientific = lastUrl.current === DESMOS_SCIENTIFIC_URL;
  const calcName = scientific ? "Desmos Scientific Calculator" : "Desmos Graphing Calculator";

  useEffect(() => {
    if (p.open && pane === "desmos" && !offline) setDesmosMounted(true);
  }, [p.open, pane, offline]);
  useEffect(() => {
    if (!p.isAssessment) return;
    const refresh = () => setNetTick((n) => n + 1);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, [p.isAssessment]);

  useEffect(() => {
    if (!p.open) {
      if (returnFocus.current instanceof HTMLElement) returnFocus.current.focus();
      returnFocus.current = null;
      return;
    }
    returnFocus.current = document.activeElement;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && p.onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [p.open]);

  function startResize(e: PointerEvent) {
    const el = aside.current;
    const handle = e.currentTarget as HTMLElement;
    if (!el) return;
    e.preventDefault();
    handle.setPointerCapture?.(e.pointerId);
    if (frame.current) frame.current.style.pointerEvents = "none";
    const sx = e.clientX;
    const sy = e.clientY;
    const sw = el.offsetWidth;
    const sh = el.offsetHeight;
    const move = (ev: PointerEvent) => setSize({ w: Math.max(320, sw + (sx - ev.clientX)), h: Math.max(300, sh + (sy - ev.clientY)) });
    const up = (ev: PointerEvent) => {
      handle.releasePointerCapture?.(ev.pointerId);
      if (frame.current) frame.current.style.pointerEvents = "";
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  }

  const hasDesmos = p.tools.includes("desmos");
  const tab = (id: Pane, label: string) => (
    <button key={id} type="button" class={`btn btn-sm ${pane === id ? "btn-secondary" : "btn-ghost"}`} aria-pressed={pane === id} onClick={() => p.onPane(id)}>
      {label}
    </button>
  );

  return (
    <aside
      id="calc"
      ref={aside}
      class={`no-print${p.open ? "" : " hidden"}${expanded ? " calc-expanded" : ""}`}
      role="dialog"
      aria-label={pane === "desmos" ? calcName : "Calculator"}
      style={size && !expanded ? { width: `${size.w}px`, height: `${size.h}px` } : undefined}
      data-testid="calc-drawer"
    >
      <div id="calc-resize" title="Drag to resize" onPointerDown={startResize} />
      <div id="calc-header">
        <div class="row-wrap">
          <strong>{pane === "desmos" && scientific ? "Desmos Scientific" : pane === "desmos" || pane === "tips" ? "Desmos Calculator" : pane === "stats" ? "Statistics" : "Scientific Calculator"}</strong>
          {p.defaultAngle === "rad" ? <span class="pill pill-amber">Radians</span> : null}
        </div>
        <div class="row-wrap">
          {hasDesmos && !p.isAssessment ? tab("desmos", "Graphing") : null}
          {hasDesmos && p.showTips && p.guides.length > 0 ? tab("tips", "Tips & Tricks") : null}
          {!p.isAssessment ? tab("sci", "Scientific") : null}
          {!p.isAssessment && p.tools.includes("stats") ? tab("stats", "Stats Dist") : null}
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            aria-label="Toggle expanded calculator size"
            onClick={() => {
              setSize(null);
              setExpanded(!expanded);
            }}
          >
            {expanded ? "Compact" : "Expand"}
          </button>
          <button type="button" class="btn btn-ghost btn-sm" aria-label="Close calculator" onClick={p.onClose}>
            ✕
          </button>
        </div>
      </div>
      <div id="calc-body">
        <div class={`calc-pane calc-pane-desmos${pane === "desmos" ? "" : " hidden"}`}>
          {waiting ? (
            <p class="alert alert-warn" role="status" data-testid="desmos-offline">
              You are offline, and Desmos needs the internet to open. Reconnect and it will load here. Your answers are saved.
            </p>
          ) : null}
          {desmosMounted ? (
            <>
              <div class="row-between desmos-bar" style={{ padding: "0.4rem 0.65rem", borderBottom: "1px solid var(--border-subtle)" }}>
                <button type="button" class="btn btn-ghost btn-sm" disabled={offline} onClick={() => setFrameKey(frameKey + 1)}>
                  {scientific ? "Clear Calculator" : "Reset Graph"}
                </button>
                <a class="btn btn-ghost btn-sm" href={lastUrl.current} target="_blank" rel="noopener noreferrer">
                  Open in new tab ↗
                </a>
              </div>
              <iframe key={frameKey} ref={frame} id="desmos-frame" src={lastUrl.current} title={calcName} loading="lazy" />
            </>
          ) : null}
        </div>
        <div class={`calc-pane${pane === "desmos" ? " hidden" : ""}`}>
          {pane === "tips" ? <TipsPane guides={p.guides} /> : null}
          {pane === "stats" ? <StatsCalc /> : null}
          {pane === "sci" ? (
            <ScientificCalc defaultAngle={p.defaultAngle} {...(p.pane === "desmos" && offline ? { banner: "Offline — using the built-in scientific calculator." } : {})} />
          ) : null}
        </div>
      </div>
    </aside>
  );
}

function ReferenceDrawer(props: { sheet: ReferenceSheet; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && props.onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);
  return (
    <aside class="ref-sheet-drawer card stack-sm no-print" role="dialog" aria-label={props.sheet.title} data-testid="reference-drawer">
      <div class="row-between">
        <strong>{props.sheet.title}</strong>
        <button type="button" class="btn btn-ghost btn-sm" aria-label="Close reference sheet" onClick={props.onClose}>
          ✕
        </button>
      </div>
      <Visual spec={props.sheet.visual ?? null} />
      <ul class="stack-xs">
        {props.sheet.bullets.map((b, i) => (
          <li key={i}>
            <RichText text={b} />
          </li>
        ))}
      </ul>
    </aside>
  );
}
