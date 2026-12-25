/**
 * The exact questions a student saw on a test, saved in the attempt record.
 *
 * Skill + seed is not enough to rebuild a test question: tests choose a variation, and a course update can change
 * what a seed produces. Newer records keep whole questions; older ones keep a short copy (question, choices and
 * answer), and the worked solution returns only when the course still builds the identical question.
 */
import { ProblemObjectSchema, type CourseEngine, type ProblemObject, type SyncStateV2 } from "@vdm/contracts";

/** Limits for one course's saved state (the server refuses a state above 1.5 MB). */
export const MAX_FULL_BYTES = 200_000;
export const MAX_QUESTION_BYTES = 450_000;

type Short = Record<string, unknown>;

/** What the student saw plus the key, without hints, steps or empty fields. Key order is fixed, so copies compare as text. */
function shorten(p: ProblemObject | Short): Short {
  const q = p as Partial<ProblemObject>;
  const { requiredForm, angleMode, targetVar } = q.answer?.meta ?? {};
  const meta = { ...(requiredForm ? { requiredForm } : {}), ...(angleMode ? { angleMode } : {}), ...(targetVar ? { targetVar } : {}) };
  const short: Short = {
    id: q.id,
    skillId: q.skillId,
    conceptId: q.conceptId,
    unit: q.unit,
    seed: q.seed,
    surface: q.surface,
    itemType: q.itemType,
    answerType: q.answerType,
    variant: q.variant ?? undefined,
    band: q.band,
    allowedTools: q.allowedTools,
    stimulus: q.stimulus ?? undefined,
    promptText: q.promptText,
    promptLatex: q.promptLatex ?? undefined,
    visual: q.visual ?? undefined,
    answer: { type: q.answer?.type, canonical: q.answer?.canonical, latex: q.answer?.latex, variables: q.answer?.variables, ...(Object.keys(meta).length ? { meta } : {}) },
    tolerance: q.tolerance ?? undefined,
    choices: q.choices?.map((c) => ({ id: c.id, label: c.label, latex: c.latex, isCorrect: c.isCorrect, ...(c.misconceptionTag ? { misconceptionTag: c.misconceptionTag } : {}) })),
    multiSelectOptions: q.multiSelectOptions ?? undefined,
    proof: q.proof
  };
  return JSON.parse(JSON.stringify(short)) as Short;
}

function isShort(q: unknown): boolean {
  return !!q && typeof q === "object" && !("steps" in q);
}

interface WithQuestions {
  createdAt: number;
  questions?: unknown[];
}

const hasQuestions = (r: unknown): r is WithQuestions => !!r && typeof r === "object" && Array.isArray((r as WithQuestions).questions);

/** Keeps the newest tests' questions whole, shortens older ones, and drops the oldest copies past the size limit. */
export function fitQuestions(tests: SyncStateV2["tests"]): SyncStateV2["tests"] {
  const out = { ...tests };
  const newest = Object.entries(tests)
    .filter((e): e is [string, WithQuestions] => hasQuestions(e[1]))
    .sort((a, b) => b[1].createdAt - a[1].createdAt);
  let full = 0;
  let total = 0;
  for (const [id, record] of newest) {
    let questions = record.questions!;
    let size = JSON.stringify(questions).length;
    // The newest test always keeps whole questions, however long it is.
    if (full > 0 && full + size > MAX_FULL_BYTES && !questions.every(isShort)) {
      questions = questions.map((q) => (q ? shorten(q as Short) : q));
      size = JSON.stringify(questions).length;
    } else full += size;
    if (total > 0 && total + size > MAX_QUESTION_BYTES) {
      const { questions: _dropped, ...rest } = record;
      out[id] = rest;
      continue;
    }
    total += size;
    if (questions !== record.questions) out[id] = { ...record, questions };
  }
  return out;
}

export interface ReviewQuestion {
  problem: ProblemObject | null;
  /** False for a test taken before questions were saved: the rebuilt question may not be the one the student saw. */
  exact: boolean;
}

/** The question at `pos` of a saved attempt: the saved copy when there is one, else a rebuild from skill + seed. */
export function reviewQuestion(record: { items: ReadonlyArray<{ s: string; sd: number }>; questions?: unknown[] }, pos: number, engine: CourseEngine): ReviewQuestion {
  const item = record.items[pos];
  if (!item) return { problem: null, exact: false };
  const parsed = ProblemObjectSchema.safeParse(record.questions?.[pos]);
  const saved = parsed.success && parsed.data.skillId === item.s && parsed.data.seed === item.sd ? parsed.data : null;
  const rebuild = (variant: string | null): ProblemObject | null => {
    try {
      return engine.generate(item.s, item.sd, { surface: "exam", ...(variant ? { variant } : {}) });
    } catch {
      return null;
    }
  };
  if (!saved) return { problem: rebuild(null), exact: false };
  if (!isShort(record.questions![pos])) return { problem: saved, exact: true };
  const want = JSON.stringify(shorten(saved));
  const same = [saved.variant, null].map(rebuild).find((p) => p && JSON.stringify(shorten(p)) === want);
  return { problem: same ?? saved, exact: true };
}
