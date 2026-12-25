/**
 * Permanent FSRS Formula Flashcard Deck UI (`05` §2).
 * Subject-agnostic: renders for any course with `config.features?.formulaDeck` and `module.formulaDeck()`.
 * Each formula has a Recall card (name -> formula) and an Apply card (numeric use -> worked answer).
 * Cards unlock when their matching skill starts (or when the student switches to "All Formulas"),
 * never expire, and draw due FSRS cards first.
 */
import { useMemo, useRef, useState } from "preact/hooks";
import { useKeepPlace } from "../../a11y/focus.ts";
import type { CourseConfig, FormulaDeckEntry, FSRSState, SyncStateV2, UnitAccess } from "@vdm/contracts";
import { newFsrsState, scheduleFsrs, type FsrsRating } from "@vdm/math-kernel";
import { RichText, TeX } from "../../render/RichMath.tsx";
import type { CourseSync } from "../../sync/client.ts";
import { isSkillOpen } from "../../learn/skill-lock.ts";

export type FormulaCardKind = "recall" | "apply";

export interface FormulaCardItem {
  key: string;
  entry: FormulaDeckEntry;
  kind: FormulaCardKind;
  fsrs: FSRSState;
  unlocked: boolean;
  due: boolean;
}

export interface FormulaDeckStats {
  totalCards: number;
  unlockedCards: number;
  dueCards: number;
  masteredCards: number;
}

function isSkillUnlockedForDeck(skillId: string, config: CourseConfig, state: SyncStateV2, access: readonly UnitAccess[]): boolean {
  const prog = state.skills[skillId];
  if (prog && (prog.reps > 0 || prog.lessonDone || prog.stage > 0)) return true;
  return isSkillOpen(config, access, skillId);
}

export function buildFormulaQueue(
  entries: readonly FormulaDeckEntry[],
  config: CourseConfig,
  state: SyncStateV2,
  access: readonly UnitAccess[],
  now: number,
  scope: "unlocked" | "all"
): FormulaCardItem[] {
  const items: FormulaCardItem[] = [];
  for (const entry of entries) {
    const unlocked = isSkillUnlockedForDeck(entry.unlockedBySkill, config, state, access);
    if (scope === "unlocked" && !unlocked) continue;
    for (const kind of ["recall", "apply"] as const) {
      const key = `${entry.id}:${kind}`;
      const fsrs = state.formulaDeck[key] ?? newFsrsState();
      const due = fsrs.reps === 0 || (fsrs.dueAt !== null && fsrs.dueAt <= now);
      items.push({ key, entry, kind, fsrs, unlocked, due });
    }
  }
  // Due cards first (oldest due first; never-seen new cards next), then upcoming cards by soonest dueAt.
  return items.sort((a, b) => {
    if (a.due !== b.due) return a.due ? -1 : 1;
    const da = a.fsrs.dueAt ?? 0;
    const db = b.fsrs.dueAt ?? 0;
    if (da !== db) return da - db;
    return a.key.localeCompare(b.key);
  });
}

export function formulaDeckStats(
  entries: readonly FormulaDeckEntry[],
  config: CourseConfig,
  state: SyncStateV2,
  access: readonly UnitAccess[],
  now: number
): FormulaDeckStats {
  const all = buildFormulaQueue(entries, config, state, access, now, "all");
  const unlocked = all.filter((c) => c.unlocked);
  return {
    totalCards: all.length,
    unlockedCards: unlocked.length,
    dueCards: unlocked.filter((c) => c.due).length,
    masteredCards: all.filter((c) => c.fsrs.reps >= 2 && c.fsrs.stability >= 5).length
  };
}

export interface FormulaDeckProps {
  entries: readonly FormulaDeckEntry[];
  config: CourseConfig;
  state: SyncStateV2;
  access: readonly UnitAccess[];
  sync: CourseSync;
  now?: () => number;
}

const RATINGS: ReadonlyArray<{ rating: FsrsRating; label: string; tone: string }> = [
  { rating: 1, label: "Again", tone: "btn-ghost" },
  { rating: 2, label: "Hard", tone: "btn-secondary" },
  { rating: 3, label: "Good", tone: "btn-primary" },
  { rating: 4, label: "Easy", tone: "btn-secondary" }
];

export function FormulaDeckView(props: FormulaDeckProps) {
  const now = props.now ?? Date.now;
  const [scope, setScope] = useState<"unlocked" | "all">("unlocked");
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [cursor, setCursor] = useState(0);

  const stats = useMemo(
    () => formulaDeckStats(props.entries, props.config, props.state, props.access, now()),
    [props.entries, props.config, props.state, props.access]
  );

  const queue = useMemo(
    () => buildFormulaQueue(props.entries, props.config, props.state, props.access, now(), scope),
    [props.entries, props.config, props.state, props.access, scope]
  );

  const card = queue[cursor % Math.max(1, queue.length)] ?? null;

  const root = useRef<HTMLDivElement>(null);
  useKeepPlace(root, [revealed, reviewedCount, card?.key], ['[data-testid="formula-answer"]', '[data-testid="formula-card"]']);

  function grade(rating: FsrsRating) {
    if (!card) return;
    const t = now();
    const next = scheduleFsrs(card.fsrs, rating, t);
    props.sync.update((s) => {
      s.formulaDeck = { ...s.formulaDeck, [card.key]: next };
    });
    setRevealed(false);
    setReviewedCount((c) => c + 1);
    setCursor(0);
  }

  return (
    <div ref={root} class="card stack-md" data-testid="formula-deck">
      <div class="row-between">
        <div class="stack-xs">
          <h2 style={{ margin: 0 }}>Formula Flashcard Deck</h2>
          <span class="muted" style={{ fontSize: "0.9rem" }}>
            {stats.dueCards} due · {stats.unlockedCards} of {stats.totalCards} unlocked · {stats.masteredCards} solid
            {reviewedCount > 0 ? ` · ${reviewedCount} reviewed this session` : ""}
          </span>
        </div>
        <div class="row-wrap" role="group" aria-label="Formula deck filter">
          <button
            type="button"
            class={`btn btn-sm ${scope === "unlocked" ? "btn-primary" : "btn-ghost"}`}
            aria-pressed={scope === "unlocked"}
            onClick={() => {
              setScope("unlocked");
              setCursor(0);
              setRevealed(false);
            }}
          >
            Unlocked ({stats.unlockedCards})
          </button>
          <button
            type="button"
            class={`btn btn-sm ${scope === "all" ? "btn-primary" : "btn-ghost"}`}
            aria-pressed={scope === "all"}
            onClick={() => {
              setScope("all");
              setCursor(0);
              setRevealed(false);
            }}
          >
            All Formulas ({stats.totalCards})
          </button>
        </div>
      </div>

      {!card ? (
        <p class="muted">Start a unit or switch to All Formulas to begin reviewing.</p>
      ) : (
        <div class="card-subtle stack-md" data-testid="formula-card" data-card-key={card.key}>
          <div class="row-between">
            <div class="row-wrap">
              <span class={`pill ${card.kind === "recall" ? "pill-indigo" : "pill-teal"}`}>
                {card.kind === "recall" ? "Recall" : "Apply"}
              </span>
              <span class="pill pill-slate">{card.entry.unlockedBySkill}</span>
              {card.due ? <span class="pill pill-amber">Due</span> : <span class="pill pill-slate">Scheduled</span>}
            </div>
            <span class="muted" style={{ fontSize: "0.85rem" }}>
              Reps: {card.fsrs.reps}
            </span>
          </div>

          <h3 style={{ margin: 0 }}>{card.entry.name}</h3>
          <RichText as="div" text={card.kind === "recall" ? card.entry.recall.prompt : card.entry.apply.prompt} />

          {!revealed ? (
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" onClick={() => setRevealed(true)}>
                Reveal Answer
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                onClick={() => {
                  setCursor((c) => (c + 1) % queue.length);
                  setRevealed(false);
                }}
              >
                Skip →
              </button>
            </div>
          ) : (
            <div class="stack-sm" data-testid="formula-answer">
              <div class="alert alert-info">
                <TeX latex={card.kind === "recall" ? card.entry.recall.formulaLatex : card.entry.apply.answerLatex} display />
                {card.kind === "recall" && card.entry.recall.note ? <RichText as="div" text={card.entry.recall.note} /> : null}
              </div>
              <div class="row-wrap" role="group" aria-label="Rate your recall">
                {RATINGS.map((r) => (
                  <button key={r.rating} type="button" class={`btn btn-sm ${r.tone}`} onClick={() => grade(r.rating)}>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
