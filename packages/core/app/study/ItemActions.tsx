/**
 * Quiet per-item actions shared by Practice, Drill and (2D) Post-Test Review:
 * "Pin for Check-In" (local pin + Pin event with a `?review=SKILL:SEED` link) and
 * "Flag an issue with this problem" (§4I, `POST /api/learning/reports` through the outbox).
 * Notes are plain text fields, rendered back only as text.
 */
import { useState } from "preact/hooks";
import type { ProblemObject, Surface } from "@vdm/contracts";
import { addPin, reviewLink } from "../../learn/progress.ts";
import { newClientId, type CourseSync } from "../../sync/client.ts";

export const APP_VERSION = "2.0.0-dev";

type Panel = null | "pin" | "flag";

export interface ItemActionsProps {
  sync: CourseSync;
  problem: ProblemObject;
  surface: Surface;
  device: "Desktop" | "Phone";
  /** What the student has entered so far (sent with a report). */
  studentInput: string;
  expectedAnswer: string;
  now?: () => number;
}

export function ItemActions(props: ItemActionsProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const [note, setNote] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const now = props.now ?? Date.now;
  const p = props.problem;

  function pin() {
    const text = note.trim().slice(0, 200);
    const link = reviewLink(p.skillId, p.seed);
    props.sync.update((s) =>
      addPin(s, { id: newClientId("pin"), skillId: p.skillId, seed: p.seed, note: text, reason: "student", resolved: false, resolvedAt: null, createdAt: now() })
    );
    props.sync.enqueueEvent({ eventType: "Pin", device: props.device, subSkill: p.skillId, reviewLink: link, meta: { note: text, surface: props.surface } });
    setDone("Pinned for your next check-in.");
    setPanel(null);
    setNote("");
  }

  function flag() {
    props.sync.reportProblem({
      skillId: p.skillId,
      seed: p.seed,
      surface: props.surface,
      studentInput: props.studentInput.slice(0, 500),
      expectedAnswer: props.expectedAnswer.slice(0, 500),
      note: note.trim().slice(0, 1000),
      appVersion: APP_VERSION
    });
    setDone("Thanks — this problem was flagged for review.");
    setPanel(null);
    setNote("");
  }

  return (
    <div class="stack-xs item-actions">
      <div class="row-wrap">
        <button type="button" class="btn btn-amber btn-sm" aria-expanded={panel === "pin"} onClick={() => setPanel(panel === "pin" ? null : "pin")}>
          Pin for Check-In
        </button>
        <button type="button" class="btn btn-ghost btn-sm muted" aria-expanded={panel === "flag"} onClick={() => setPanel(panel === "flag" ? null : "flag")}>
          Flag an issue with this problem
        </button>
      </div>
      {panel ? (
        <div class="card-subtle stack-xs">
          <label class="field-label" for="item-action-note">
            {panel === "pin" ? "Optional 1-line note for your check-in" : "What looks wrong? (optional)"}
          </label>
          <input
            id="item-action-note"
            type="text"
            maxLength={panel === "pin" ? 200 : 1000}
            value={note}
            onInput={(e) => setNote((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (panel === "pin") pin();
                else flag();
              }
            }}
          />
          <div class="row-wrap">
            <button type="button" class="btn btn-primary btn-sm" onClick={panel === "pin" ? pin : flag}>
              {panel === "pin" ? "Save Pin" : "Send Report"}
            </button>
            <button type="button" class="btn btn-ghost btn-sm" onClick={() => setPanel(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
      {done ? (
        <div class="alert alert-info" role="status">
          {done}
        </div>
      ) : null}
    </div>
  );
}
