/**
 * Per-course sync client (v2 of `core/platform-sync.js`).
 *
 * - Local-first: every write lands in account-scoped storage immediately and marks the state dirty.
 * - `bootstrap()` = one `GET /api/learning/bootstrap` (state + overrides + concept mastery + used Test-Outs +
 *   recent attempts + mentor note), merged with local state, cached for offline gating.
 * - `syncNow()` flushes the write outbox (attempts, audits, reports) and events (batches of 25) BEFORE pushing
 *   dirty state with pending concept deltas; a 409 triggers one monotonic merge + retry.
 * - Attempts get client ids, are reflected in the gating cache at once, and are idempotent on resend.
 */
import {
  AccommodationsSchema,
  GoalsSchema,
  type Accommodations,
  type Goals,
  MAX_CONCEPT_DELTAS,
  MAX_EVENTS_BATCH,
  migrateSyncState,
  type AttemptSummary,
  type AuditPatchRequest,
  type ConceptDelta,
  type ConceptMasteryRow,
  type CreateAttemptRequest,
  type CreateReportRequest,
  type CriterionPoints,
  LearningEventSchema,
  type LearningEvent,
  type LearningEventInput,
  type MentorNote,
  type SubmitExplanationRequest,
  type SyncStateV2,
  type UnitOverride,
  type WrittenExplanationRecord,
  WrittenExplanationRecordSchema
} from "@vdm/contracts";
import type { Api, ApiResult } from "./api.ts";
import { defaultMeta, mergeMeta, mergeStates, stripSyncMeta, type CourseMeta } from "./merge.ts";
import type { Session } from "./session.ts";
import { readJson, scopedKey, v1StateKey, writeJson, type KeyValueStorage } from "./storage.ts";

export type SyncStatus = "idle" | "syncing" | "synced" | "offline" | "error";

export interface BootstrapCache {
  unitOverrides: UnitOverride[];
  conceptMastery: ConceptMasteryRow[];
  usedChallenges: string[];
  recentAttempts: AttemptSummary[];
  mentorNote: MentorNote | null;
  /** Staff-set extra time, kept for tests taken offline. */
  accommodations: Accommodations;
  /** Test date and target score, set by the student or a tutor (null until set). */
  goals: Goals | null;
  /** Written explanations ("Explain it") submitted for this course. */
  writtenExplanations: WrittenExplanationRecord[];
  fetchedAt: number;
}

interface OutboxEntry {
  id: string;
  kind: "attempt" | "audit" | "report" | "dismiss" | "goals" | "explanation" | "explanation_self_score";
  method: "POST" | "PATCH" | "PUT";
  path: string;
  body: unknown;
  tries: number;
}

export interface CourseSyncOptions {
  courseId: string;
  api: Api;
  store: KeyValueStorage;
  session: Pick<Session, "user">;
  validSkillIds?: ReadonlySet<string>;
  firstUnitId?: string;
  intervalsDays?: readonly number[];
  now?: () => number;
  /** Timer hook (tests pass a fake). Return a cancel function. */
  schedule?: (fn: () => void, ms: number) => () => void;
}

const MAX_QUEUE = 200;
const MAX_OUTBOX = 100;
const MAX_EVENT_BATCHES_PER_SYNC = 8;

export function emptyBootstrapCache(): BootstrapCache {
  return {
    unitOverrides: [],
    conceptMastery: [],
    usedChallenges: [],
    recentAttempts: [],
    mentorNote: null,
    accommodations: { timeMultiplier: 1 },
    goals: null,
    writtenExplanations: [],
    fetchedAt: 0
  };
}

export function newClientId(prefix: string): string {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  let s = "";
  for (const b of bytes) s += "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"[b & 63];
  return `${prefix}_${s}`;
}

export class CourseSync {
  readonly courseId: string;
  private writeSeq = 0;
  private inFlight: Promise<SyncResult> | null = null;
  private rerun = false;
  private retryCount = 0;
  private cancelRetry: (() => void) | null = null;
  private statusListeners = new Set<(s: SyncStatus) => void>();
  private changeListeners = new Set<() => void>();
  status: SyncStatus = "idle";
  lastSyncAt = 0;

  constructor(private o: CourseSyncOptions) {
    this.courseId = o.courseId;
  }

  private get uid(): string | null {
    return this.o.session.user?.id ?? null;
  }
  private now(): number {
    return (this.o.now ?? Date.now)();
  }
  private key(kind: Parameters<typeof scopedKey>[0]): string {
    return scopedKey(kind, this.courseId, this.uid);
  }
  private migrate(raw: unknown): SyncStateV2 {
    return migrateSyncState(raw, {
      ...(this.o.validSkillIds ? { validSkillIds: this.o.validSkillIds } : {}),
      ...(this.o.intervalsDays ? { intervalsDays: this.o.intervalsDays } : {})
    });
  }

  // ---------------------------------------------------------------- listeners
  onStatus(fn: (s: SyncStatus) => void): () => void {
    this.statusListeners.add(fn);
    return () => this.statusListeners.delete(fn);
  }
  /** Fires after any local or remote change to state, meta or the bootstrap cache. */
  onChange(fn: () => void): () => void {
    this.changeListeners.add(fn);
    return () => this.changeListeners.delete(fn);
  }
  private emit(s: SyncStatus): void {
    this.status = s;
    for (const fn of this.statusListeners) fn(s);
  }
  private changed(): void {
    for (const fn of this.changeListeners) fn();
  }

  // ---------------------------------------------------------------- local state
  /** Local v2 state; on first use migrates a v1 snapshot found under the old key. */
  state(): SyncStateV2 {
    const raw = this.o.store.getItem(this.key("state"));
    if (raw) {
      try {
        return this.migrate(JSON.parse(raw));
      } catch {
        // fall through to v1 / empty
      }
    }
    const v1 = this.o.store.getItem(v1StateKey(this.courseId, this.uid));
    if (v1) {
      try {
        const migrated = this.migrate(JSON.parse(v1));
        migrated._sync = { revision: 0, updatedAt: this.now(), dirty: true };
        writeJson(this.o.store, this.key("state"), migrated);
        return migrated;
      } catch {
        // ignore unreadable v1 data
      }
    }
    return this.migrate(null);
  }

  private writeState(s: SyncStateV2): void {
    writeJson(this.o.store, this.key("state"), s);
  }

  /** Applies a local change and marks the state dirty. The mutator may edit in place or return a new state. */
  update(mutator: (draft: SyncStateV2) => SyncStateV2 | void): SyncStateV2 {
    const draft = this.state();
    const next = mutator(draft) ?? draft;
    next._sync = { ...next._sync, dirty: true, updatedAt: this.now() };
    this.writeSeq += 1;
    this.writeState(next);
    this.changed();
    return next;
  }

  meta(): CourseMeta {
    return mergeMeta(readJson<Record<string, unknown>>(this.o.store, this.key("meta"), {}), defaultMeta(this.o.firstUnitId), this.o.firstUnitId);
  }

  updateMeta(patch: Partial<CourseMeta>): CourseMeta {
    const next = { ...this.meta(), ...patch } as CourseMeta;
    writeJson(this.o.store, this.key("meta"), next);
    this.update(() => undefined);
    return next;
  }

  boot(): BootstrapCache {
    return { ...emptyBootstrapCache(), ...readJson<Partial<BootstrapCache>>(this.o.store, this.key("boot"), {}) };
  }
  private writeBoot(b: BootstrapCache): void {
    writeJson(this.o.store, this.key("boot"), b);
  }

  pendingEvents(): LearningEvent[] {
    return readJson<LearningEvent[]>(this.o.store, this.key("queue"), []);
  }
  private writeEvents(evs: LearningEvent[]): void {
    writeJson(this.o.store, this.key("queue"), evs.slice(-MAX_QUEUE));
  }
  outbox(): OutboxEntry[] {
    return readJson<OutboxEntry[]>(this.o.store, this.key("outbox"), []);
  }
  private writeOutbox(o: OutboxEntry[]): void {
    writeJson(this.o.store, this.key("outbox"), o.slice(-MAX_OUTBOX));
  }
  pendingConcepts(): ConceptDelta[] {
    return readJson<ConceptDelta[]>(this.o.store, this.key("concepts"), []);
  }

  hasPendingWork(): boolean {
    return this.state()._sync.dirty || this.pendingEvents().length > 0 || this.outbox().length > 0 || this.pendingConcepts().length > 0;
  }

  // ---------------------------------------------------------------- writes
  enqueueEvent(input: Omit<LearningEventInput, "courseId">): LearningEvent {
    const ev = LearningEventSchema.parse({ ...input, eventId: input.eventId ?? newClientId("ev"), courseId: this.courseId, createdAt: input.createdAt ?? this.now() });
    if (this.uid) this.writeEvents([...this.pendingEvents(), ev]);
    return ev;
  }

  /** Records the newest memory state for a concept (deduplicated by concept; newest review wins). */
  recordConceptDelta(delta: ConceptDelta): void {
    if (!this.uid) return;
    const list = this.pendingConcepts().filter((d) => d.conceptId !== delta.conceptId || (d.lastReviewAt ?? 0) > (delta.lastReviewAt ?? 0));
    if (!list.some((d) => d.conceptId === delta.conceptId)) list.push(delta);
    writeJson(this.o.store, this.key("concepts"), list);
  }

  /** Records an assessment attempt locally (so gating updates offline) and queues it for the server. */
  submitAttempt(req: Omit<CreateAttemptRequest, "id" | "courseId"> & { id?: string }): AttemptSummary {
    const id = req.id ?? newClientId("att");
    const body: CreateAttemptRequest = { ...req, id, courseId: this.courseId };
    // A device clock that runs behind must not date the attempt before the tutor's opening it uses up.
    const openedAt = this.boot().unitOverrides.find((o) => o.unitId === req.assessmentId)?.updatedAt ?? 0;
    const summary: AttemptSummary = {
      id,
      assessmentId: req.assessmentId,
      form: req.form,
      mode: req.mode,
      pct: Math.round((req.score / req.total) * 10000) / 10000,
      passedGate: !!req.passedGate,
      createdAt: Math.max(this.now(), openedAt)
    };
    const b = this.boot();
    b.recentAttempts = [summary, ...b.recentAttempts.filter((a) => a.id !== id)].slice(0, 200);
    if (req.mode === "challenge" && !b.usedChallenges.includes(req.assessmentId)) b.usedChallenges = [...b.usedChallenges, req.assessmentId];
    this.writeBoot(b);
    if (this.uid) this.pushOutbox({ id, kind: "attempt", method: "POST", path: "/api/learning/attempts", body, tries: 0 });
    this.changed();
    return summary;
  }

  patchAudit(attemptId: string, audits: AuditPatchRequest["audits"]): void {
    if (!this.uid) return;
    this.pushOutbox({ id: newClientId("aud"), kind: "audit", method: "PATCH", path: `/api/learning/attempts/${encodeURIComponent(attemptId)}/audit`, body: { audits }, tries: 0 });
  }

  reportProblem(req: Omit<CreateReportRequest, "courseId">): void {
    if (!this.uid) return;
    this.pushOutbox({ id: newClientId("rep"), kind: "report", method: "POST", path: "/api/learning/reports", body: { ...req, courseId: this.courseId }, tries: 0 });
  }

  /** Hides the tutor note now (offline too) and queues `POST /api/learning/notes/:id/dismiss`. */
  dismissMentorNote(noteId: string): void {
    const b = this.boot();
    if (b.mentorNote?.id === noteId) {
      b.mentorNote = null;
      this.writeBoot(b);
    }
    if (this.uid) this.pushOutbox({ id: `dismiss_${noteId}`.slice(0, 128), kind: "dismiss", method: "POST", path: `/api/learning/notes/${encodeURIComponent(noteId)}/dismiss`, body: {}, tries: 0 });
    this.changed();
  }

  /** Saves the test date and target. The server replaces the whole row, so the other fields are carried over. */
  setGoals(patch: Partial<Pick<Goals, "targetScore" | "testDate">>): void {
    const b = this.boot();
    const goals: Goals = { ...(b.goals ?? { targetScore: null, testDate: null, selfScore: null, selfScoreAt: null, selfDomainBars: {} }), ...patch };
    if (b.goals && b.goals.targetScore === goals.targetScore && b.goals.testDate === goals.testDate) return;
    this.writeBoot({ ...b, goals });
    if (this.uid) this.pushOutbox({ id: newClientId("goals"), kind: "goals", method: "PUT", path: "/api/learning/goals", body: { ...goals, courseId: this.courseId }, tries: 0 });
    this.changed();
  }

  /** Submits a unit's written explanation (or its 1 allowed revision) locally and queues it for sync. Never alters mastery or gates. */
  submitWrittenExplanation(req: Omit<SubmitExplanationRequest, "courseId">): WrittenExplanationRecord {
    const b = this.boot();
    const prev = b.writtenExplanations.find((x) => x.unitId === req.unitId);
    const now = this.now();
    const isRevision = !!req.isRevision && !!prev;
    const id = prev?.id ?? req.id ?? newClientId("exp");
    const maxPoints = req.maxPoints ?? prev?.maxPoints ?? 2;
    const record: WrittenExplanationRecord = prev
      ? {
          ...prev,
          mode: req.mode,
          versionId: isRevision ? prev.versionId : req.versionId,
          responseText: isRevision ? prev.responseText : (req.responseText ?? ""),
          revisionText: isRevision ? (req.responseText ?? "") : prev.revisionText,
          revisionCount: isRevision ? 1 : prev.revisionCount,
          maxPoints,
          tutorStatus: isRevision ? "pending" : prev.tutorStatus,
          updatedAt: now
        }
      : {
          id,
          courseId: this.courseId,
          unitId: req.unitId,
          explanationId: req.explanationId,
          versionId: req.versionId,
          mode: req.mode,
          responseText: req.responseText ?? "",
          revisionText: null,
          revisionCount: 0,
          maxPoints,
          studentPoints: null,
          studentScore: null,
          studentScoredAt: null,
          tutorPoints: null,
          tutorScore: null,
          tutorComment: "",
          seenOnPaper: false,
          tutorScoredBy: null,
          tutorScoredAt: null,
          tutorStatus: "pending",
          submittedAt: now,
          updatedAt: now
        };
    const next = [record, ...b.writtenExplanations.filter((x) => x.unitId !== req.unitId)];
    this.writeBoot({ ...b, writtenExplanations: next });
    if (this.uid) {
      const body: SubmitExplanationRequest = {
        id,
        courseId: this.courseId,
        unitId: req.unitId,
        explanationId: req.explanationId,
        versionId: record.versionId,
        mode: req.mode,
        responseText: req.responseText ?? "",
        maxPoints,
        isRevision
      };
      this.pushOutbox({ id: `exp_${id}_${isRevision ? "rev" : "init"}`, kind: "explanation", method: "PUT", path: "/api/learning/explanations", body, tries: 0 });
    }
    this.changed();
    return record;
  }

  /** Records the student's self-score for a submitted written explanation locally and queues it for sync. */
  selfScoreWrittenExplanation(explanationRowId: string, points: CriterionPoints): WrittenExplanationRecord | null {
    const b = this.boot();
    const prev = b.writtenExplanations.find((x) => x.id === explanationRowId);
    if (!prev) return null;
    const now = this.now();
    const total = Math.min(prev.maxPoints, Object.values(points).reduce((s, n) => s + n, 0));
    const record: WrittenExplanationRecord = { ...prev, studentPoints: points, studentScore: total, studentScoredAt: now, updatedAt: now };
    this.writeBoot({ ...b, writtenExplanations: [record, ...b.writtenExplanations.filter((x) => x.id !== explanationRowId)] });
    if (this.uid) {
      this.pushOutbox({
        id: `expself_${explanationRowId}`,
        kind: "explanation_self_score",
        method: "PATCH",
        path: `/api/learning/explanations/${encodeURIComponent(explanationRowId)}/self-score`,
        body: { points },
        tries: 0
      });
    }
    this.changed();
    return record;
  }

  private pushOutbox(e: OutboxEntry): void {
    // Only the newest unsent date and target matter.
    this.writeOutbox([...this.outbox().filter((x) => x.id !== e.id && !(e.kind === "goals" && x.kind === "goals")), e]);
  }

  // ---------------------------------------------------------------- JSON backup
  exportBackup(): string {
    return JSON.stringify(
      { format: "vdm-learning-backup-v2", exportedAt: this.now(), courseId: this.courseId, state: stripSyncMeta(this.state()), meta: this.meta() },
      null,
      2
    );
  }

  /** Merges a v1 or v2 backup file into local state (never overwrites newer progress). */
  importBackup(raw: string): SyncStateV2 {
    let parsed: { format?: unknown; courseId?: unknown; state?: unknown; meta?: unknown };
    try {
      parsed = JSON.parse(raw) as typeof parsed;
    } catch {
      throw new Error("That file is not a valid backup.");
    }
    if (!parsed || typeof parsed !== "object" || !parsed.state || typeof parsed.state !== "object") throw new Error("That file is not a valid backup.");
    if (parsed.format !== "vdm-learning-backup-v1" && parsed.format !== "vdm-learning-backup-v2") throw new Error("Unrecognized backup format.");
    if (parsed.courseId && parsed.courseId !== this.courseId) throw new Error(`This backup is for "${String(parsed.courseId)}", not "${this.courseId}".`);
    const incoming = this.migrate(parsed.state);
    const merged = this.update((local) => {
      const m = mergeStates(local, incoming);
      m._sync = local._sync;
      return m;
    });
    if (parsed.meta && typeof parsed.meta === "object") {
      writeJson(this.o.store, this.key("meta"), mergeMeta(readJson(this.o.store, this.key("meta"), {}), parsed.meta as Record<string, unknown>, this.o.firstUnitId));
    }
    return merged;
  }

  // ---------------------------------------------------------------- network
  /** One-request bootstrap, merged into local state. Safe to call offline (returns ok: false). */
  async bootstrap(): Promise<SyncResult> {
    if (!this.uid) return { ok: false, unauthenticated: true };
    try {
      const startSeq = this.writeSeq;
      const res = await this.o.api<Record<string, unknown>>(`/api/learning/bootstrap?course=${encodeURIComponent(this.courseId)}`);
      if (res.status === 401) return this.fail("error", 401);
      if (!res.ok || !res.data) return this.fail(res.status >= 500 ? "offline" : "error", res.status);
      const d = res.data;
      const remoteRev = Number(d.revision) || 0;
      const remote = this.migrate(d.state);
      remote._sync = { revision: remoteRev, updatedAt: Number(d.updatedAt) || 0, dirty: false };
      const local = this.state();
      let final: SyncStateV2;
      if (local._sync.dirty || local._sync.revision > remoteRev || this.writeSeq !== startSeq) {
        final = mergeStates(local, remote);
        final._sync.revision = Math.max(local._sync.revision, remoteRev);
        final._sync.dirty = local._sync.dirty || this.writeSeq !== startSeq;
      } else if (remoteRev > 0) final = remote;
      else final = local;
      this.writeState(final);
      writeJson(this.o.store, this.key("meta"), mergeMeta(readJson(this.o.store, this.key("meta"), {}), d.meta as Record<string, unknown>, this.o.firstUnitId));

      const pendingIds = new Set(this.outbox().filter((e) => e.kind === "attempt").map((e) => e.id));
      const prevBoot = this.boot();
      const serverAttempts = (d.recentAttempts as AttemptSummary[] | undefined) ?? [];
      const keep = prevBoot.recentAttempts.filter((a) => pendingIds.has(a.id) && !serverAttempts.some((s) => s.id === a.id));
      const accommodations = AccommodationsSchema.safeParse(d.accommodations);
      const goals = GoalsSchema.nullable().safeParse(d.goals ?? null);
      const used = new Set((d.usedChallenges as string[] | undefined) ?? []);
      for (const a of keep) if (a.mode === "challenge") used.add(a.assessmentId);
      const serverExplanations = Array.isArray(d.writtenExplanations)
        ? d.writtenExplanations
            .map((x) => WrittenExplanationRecordSchema.safeParse(x))
            .filter((r) => r.success)
            .map((r) => r.data)
        : [];
      const pendingExplUnits = new Set(
        this.outbox()
          .filter((e) => e.kind === "explanation" || e.kind === "explanation_self_score")
          .map((e) => {
            const b = e.body as { unitId?: string } | undefined;
            if (b?.unitId) return b.unitId;
            return prevBoot.writtenExplanations.find((x) => e.path.includes(encodeURIComponent(x.id)))?.unitId ?? "";
          })
          .filter(Boolean)
      );
      const mergedExplanations = [
        ...prevBoot.writtenExplanations.filter((x) => pendingExplUnits.has(x.unitId)),
        ...serverExplanations.filter((x) => !pendingExplUnits.has(x.unitId))
      ];
      this.writeBoot({
        unitOverrides: (d.unitOverrides as UnitOverride[] | undefined) ?? [],
        conceptMastery: (d.conceptMastery as ConceptMasteryRow[] | undefined) ?? [],
        usedChallenges: Array.from(used),
        recentAttempts: [...keep, ...serverAttempts],
        // A dismiss still in the outbox wins over the server copy of the note.
        mentorNote: ((n: MentorNote | null) => (n && this.outbox().some((e) => e.id === `dismiss_${n.id}`.slice(0, 128)) ? null : n))(
          (d.mentorNote as MentorNote | null | undefined) ?? null
        ),
        accommodations: accommodations.success ? accommodations.data : prevBoot.accommodations,
        // A change still waiting to be sent wins over the server copy.
        goals: !goals.success || this.outbox().some((e) => e.kind === "goals") ? prevBoot.goals : goals.data,
        writtenExplanations: mergedExplanations,
        fetchedAt: this.now()
      });
      this.lastSyncAt = this.now();
      this.changed();
      if (final._sync.dirty) void this.syncNow();
      return { ok: true };
    } catch {
      return this.fail("offline");
    }
  }

  /** Flush outbox → events → dirty state (with concept deltas). Concurrent calls coalesce into one rerun. */
  syncNow(): Promise<SyncResult> {
    if (!this.uid) return Promise.resolve({ ok: false, unauthenticated: true });
    if (this.inFlight) {
      this.rerun = true;
      return this.inFlight;
    }
    const before = this.status;
    this.emit("syncing");
    this.inFlight = this.run(before).finally(() => {
      this.inFlight = null;
      if (this.rerun) {
        this.rerun = false;
        void this.syncNow();
      }
    });
    return this.inFlight;
  }

  /** Every network request goes through here, so a run can tell whether it reached the server at all. */
  private requests = 0;
  private call<T = Record<string, unknown>>(path: string, init?: { method?: string; body?: unknown }): Promise<ApiResult<T>> {
    this.requests += 1;
    return this.o.api<T>(path, init);
  }

  private async run(before: SyncStatus): Promise<SyncResult> {
    const startRequests = this.requests;
    try {
      const outbox = await this.flushOutbox();
      if (!outbox.ok) return outbox;
      const events = await this.flushEvents();
      if (!events.ok) return events;
      const pushed = await this.pushState();
      if (!pushed.ok) return pushed;
      // Nothing was queued, so nothing was sent: an offline / failing client must not claim "synced".
      if (this.requests === startRequests && (before === "offline" || before === "error")) {
        this.emit(before);
        return { ok: true };
      }
      this.retryCount = 0;
      this.lastSyncAt = this.now();
      this.emit("synced");
      return { ok: true };
    } catch {
      return this.fail("offline");
    }
  }

  private async flushOutbox(): Promise<SyncResult> {
    for (const entry of this.outbox()) {
      const res = await this.call(entry.path, { method: entry.method, body: entry.body });
      if (res.status === 401) return this.fail("error", 401);
      if (res.status >= 500 || res.status === 429 || res.status === 408) return this.fail("error", res.status);
      // 2xx, or a permanent 4xx (bad payload / not found / 409 id clash): drop so one bad write never blocks the rest.
      this.writeOutbox(this.outbox().filter((e) => e.id !== entry.id));
    }
    return { ok: true };
  }

  private async flushEvents(): Promise<SyncResult> {
    for (let i = 0; i < MAX_EVENT_BATCHES_PER_SYNC; i++) {
      const queue = this.pendingEvents();
      if (queue.length === 0) break;
      const batch = queue.slice(0, MAX_EVENTS_BATCH);
      const res = await this.call("/api/learning/events", { method: "POST", body: { events: batch } });
      if (res.status === 401) return this.fail("error", 401);
      if (!res.ok && (res.status >= 500 || res.status === 429)) return this.fail("error", res.status);
      const sent = new Set(batch.map((e) => e.eventId));
      this.writeEvents(this.pendingEvents().filter((e) => !sent.has(e.eventId)));
    }
    return { ok: true };
  }

  private async pushState(): Promise<SyncResult> {
    const deltas = this.pendingConcepts().slice(0, MAX_CONCEPT_DELTAS);
    let state = this.state();
    if (!state._sync.dirty && deltas.length === 0) return { ok: true };
    const startSeq = this.writeSeq;
    let meta = this.meta();
    const send = (s: SyncStateV2, m: CourseMeta, rev: number) =>
      this.call<Record<string, unknown>>("/api/learning/state", {
        method: "PUT",
        body: { courseId: this.courseId, baseRevision: rev, state: stripSyncMeta(s), meta: m, ...(deltas.length ? { conceptDeltas: deltas } : {}) }
      });

    let res = await send(state, meta, state._sync.revision);
    if (res.status === 409 && res.data) {
      const serverRev = Number(res.data.revision) || 0;
      const remote = this.migrate(res.data.state);
      state = mergeStates(this.state(), remote);
      state._sync = { revision: serverRev, updatedAt: this.now(), dirty: true };
      meta = mergeMeta(this.meta(), res.data.meta as Record<string, unknown>, this.o.firstUnitId);
      this.writeState(state);
      writeJson(this.o.store, this.key("meta"), meta);
      res = await send(state, meta, serverRev);
    }
    if (res.status === 401) return this.fail("error", 401);
    if (!res.ok || !res.data) return this.fail("error", res.status);

    const concurrent = this.writeSeq !== startSeq;
    const latest = concurrent ? mergeStates(this.state(), state) : state;
    latest._sync = { revision: Number(res.data.revision) || state._sync.revision, updatedAt: Number(res.data.updatedAt) || this.now(), dirty: concurrent };
    this.writeState(latest);
    const sent = new Map(deltas.map((d) => [d.conceptId, d.lastReviewAt ?? 0]));
    writeJson(
      this.o.store,
      this.key("concepts"),
      this.pendingConcepts().filter((d) => !sent.has(d.conceptId) || (d.lastReviewAt ?? 0) > (sent.get(d.conceptId) ?? 0))
    );
    if (concurrent || this.pendingConcepts().length > 0) this.rerun = true;
    this.changed();
    return { ok: true };
  }

  private fail(status: SyncStatus, httpStatus?: number): SyncResult {
    this.emit(status);
    if (httpStatus !== 401 && httpStatus !== 413) this.scheduleRetry();
    return { ok: false, ...(httpStatus !== undefined ? { status: httpStatus } : {}), ...(status === "offline" ? { offline: true } : {}) };
  }

  private scheduleRetry(): void {
    if (!this.o.schedule) return;
    this.cancelRetry?.();
    this.retryCount = Math.min(5, this.retryCount + 1);
    const delay = Math.min(60_000, 2000 * 2 ** (this.retryCount - 1));
    this.cancelRetry = this.o.schedule(() => {
      this.cancelRetry = null;
      void this.syncNow();
    }, delay);
  }

  dispose(): void {
    this.cancelRetry?.();
    this.statusListeners.clear();
    this.changeListeners.clear();
  }
}

export interface SyncResult {
  ok: boolean;
  status?: number;
  offline?: boolean;
  unauthenticated?: boolean;
}
