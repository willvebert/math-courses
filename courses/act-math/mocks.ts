/**
 * Phase E: cumulative tests, the linear mock builder (`06` §6) and mock scoring (`04` §1, `06` §8).
 * Mocks are 45 items: 41 scored and 4 unscored field-test items that look like the rest. Unscored items never count.
 */
import type { GeneratedAssessmentItem, ProblemObject, Surface } from "@vdm/contracts";
import { createRng, deriveSeed, type Rng } from "@vdm/math-kernel";
import { ACT_SKILLS, ACT_UNITS } from "./curriculum.ts";
import { config } from "./config.ts";
import { HARD } from "./generators/hard.ts";
import { generateSkill } from "./generators/index.ts";
import { figureTypesFor, isFigure } from "./generators/figures.ts";
import { isLong, longTypesFor } from "./generators/long.ts";
import { metaOf } from "./generators/kit.ts";

export { estimateRange, rawForScale, rawToScale } from "./scoring.ts";

/** Seeds tried for the preferred kind of question before settling for the next best. */
const TRIES = 12;

export const signature = (p: ProblemObject): string => `${p.promptText}||${p.promptLatex ?? ""}||${JSON.stringify(p.visual)}`;

/** Item that is not in `taken`, the signatures already used (bounded retries, deterministic salt). */
export function distinctItem(skillId: string, base: number, surface: Surface, taken: ReadonlySet<string>): ProblemObject {
  let item = generateSkill(skillId, base, { surface });
  for (let i = 1; i <= 100 && taken.has(signature(item)); i++) item = generateSkill(skillId, deriveSeed(base, "dedupe", i), { surface });
  return item;
}

/** Which question template an item came from. */
const templateOf = (p: ProblemObject): string => `${p.skillId}|${metaOf(p).variant}`;

/**
 * First item from `seedAt(0)`, `seedAt(1)`, … that is not already on the test. In order of preference: passes `ok` and uses a
 * template not yet on the test, passes `ok`, then any new question. A question that `skip` names is never used.
 */
function freshItem(skillId: string, seedAt: (t: number) => number, surface: Surface, on: readonly ProblemObject[], ok: (p: ProblemObject) => boolean = () => true, tries = TRIES, skip: (p: ProblemObject) => boolean = () => false): ProblemObject {
  const seen = new Set(on.map(signature));
  const templates = new Set(on.map(templateOf));
  let second: ProblemObject | null = null;
  let third: ProblemObject | null = null;
  let first: ProblemObject | null = null;
  for (let t = 0; t < 100; t++) {
    if (t >= tries && (second ?? third)) break;
    const p = generateSkill(skillId, seedAt(t), { surface });
    if (skip(p)) continue;
    first ??= p;
    if (seen.has(signature(p))) continue;
    if (!ok(p)) { third ??= p; continue; }
    if (!templates.has(templateOf(p))) return p;
    second ??= p;
  }
  return second ?? third ?? (first as ProblemObject);
}

/* ---------- cumulative tests ---------- */

/** Strategy skills (how to take the test) stay in lessons, practice and their own unit checks, never on cumulative tests. */
export const STRATEGY_SKILLS: ReadonlySet<string> = new Set(ACT_SKILLS.filter((s) => s.cat === "META").map((s) => s.id));

/** Most questions one skill may supply to a cumulative test (matters for Unit 8, which has one math skill). */
const CUMULATIVE_SKILL_CAP = 3;

/** Questions per unit: shared as evenly as the cap allows, with the extras going to the units that have the most math skills. */
function cumulativeQuota(units: ReadonlyArray<{ id: string; skills: string[] }>, itemCount: number): Map<string, number> {
  const quota = new Map(units.map((u) => [u.id, 0]));
  const bySize = [...units].sort((a, b) => b.skills.length - a.skills.length);
  let left = itemCount;
  while (left > 0) {
    let placed = false;
    for (const u of bySize) {
      const n = quota.get(u.id) as number;
      if (left === 0 || n >= u.skills.length * CUMULATIVE_SKILL_CAP) continue;
      quota.set(u.id, n + 1);
      left--;
      placed = true;
    }
    if (!placed) throw new Error(`Too few math skills for a ${itemCount}-question cumulative test`);
  }
  return quota;
}

/** Fully mixed: math skills only, shared across the units covered, rotated within each unit, then shuffled with no skill twice in a row. */
export function buildCumulative(assessmentId: string, form: string, seed: number, surface: Surface): GeneratedAssessmentItem[] {
  const a = config.assessments.find((x) => x.id === assessmentId);
  if (!a) throw new Error(`Unknown assessment ${assessmentId}`);
  const units = ACT_UNITS.map((u) => ({ id: u.id, skills: u.skills.map((s) => s.id).filter((id) => a.skillIds.includes(id) && !STRATEGY_SKILLS.has(id)) })).filter((u) => u.skills.length > 0);
  const quota = cumulativeQuota(units, a.itemCount);
  const rng = createRng(deriveSeed(seed, form, assessmentId, "mix"));
  const slots: string[] = [];
  for (const u of units) {
    const order = rng.shuffle(u.skills);
    for (let i = 0; i < (quota.get(u.id) as number); i++) slots.push(order[i % order.length] as string);
  }
  const mixed = separate(rng.shuffle(slots), rng);
  const on: ProblemObject[] = [];
  return mixed.map((skill, i) => {
    const problem = freshItem(skill, (t) => (t === 0 ? deriveSeed(seed, form, assessmentId, i) : deriveSeed(seed, form, assessmentId, i, "retry", t)), surface, on);
    on.push(problem);
    return { index: i + 1, problem };
  });
}

/** Reorder so no skill sits next to itself where a swap can fix it (bounded passes). */
function separate(list: string[], rng: Rng): string[] {
  const out = [...list];
  for (let pass = 0; pass < 100; pass++) {
    let clean = true;
    for (let i = 1; i < out.length; i++) {
      if (out[i] !== out[i - 1]) continue;
      clean = false;
      const j = rng.int(0, out.length - 1);
      if (j !== i && out[j] !== out[i] && out[j] !== out[i - 1] && out[j] !== out[i + 1]) [out[i], out[j]] = [out[j] as string, out[i] as string];
    }
    if (clean) break;
  }
  return out;
}

/* ---------- mock builder ---------- */

const MOCK_SKILLS = ACT_SKILLS.filter((s) => s.perForm > 0);
const CATEGORY = new Map(ACT_SKILLS.map((s) => [s.id, s.cat]));
const MAX_PER_SKILL = 4;
/** Level 6 and 7 questions guaranteed among the last seven scored places. `07` §4 rates all seven that hard; raise this as more types are written. */
export const HARD_LATE_MIN = 4;
export const LATE_PLACES = 7;
const HARD_LEVEL = 6;

/** Mean question number of each skill on the four official forms (`02` §5). How often it appeared is `perForm * 4`. */
const MEAN_POSITION: Readonly<Record<string, number>> = {
  "U1.S1": 16, "U1.S2": 21, "U1.S3": 14, "U1.S4": 6, "U1.S5": 39, "U1.S6": 17, "U1.S7": 36,
  "U2.S1": 8, "U2.S2": 31, "U2.S3": 6, "U2.S4": 16, "U2.S5": 20,
  "U3.S1": 9, "U3.S2": 10, "U3.S3": 21, "U3.S4": 35, "U3.S5": 16, "U3.S6": 32, "U3.S7": 18,
  "U4.S1": 18, "U4.S2": 30, "U4.S3": 23, "U4.S4": 25, "U4.S5": 33,
  "U5.S1": 16, "U5.S2": 22, "U5.S3": 20, "U5.S4": 33, "U5.S5": 32, "U5.S6": 27,
  "U6.S1": 29, "U6.S2": 27, "U6.S3": 17, "U6.S4": 36,
  "U7.S1": 20, "U7.S2": 15, "U7.S3": 12, "U7.S4": 19, "U7.S5": 34,
  "U8.S1": 38
};
/** Middle of the question numbers each level belongs to (`07` §4), levels 1 to 7. */
const LEVEL_POSITION = [3.5, 10.5, 18, 25, 31.5, 36.5, 40] as const;
const PER_FORM = new Map(ACT_SKILLS.map((s) => [s.id, s.perForm]));

/** Expected place on the test: mostly the question's own level, nudged by where its skill falls on official forms. A skill seen only a few times counts for less. */
function expectedPosition(p: ProblemObject): number {
  const byLevel = LEVEL_POSITION[(p.band ?? 4) - 1] as number;
  const seenCount = (PER_FORM.get(p.skillId) ?? 0) * 4;
  const mean = MEAN_POSITION[p.skillId];
  if (mean === undefined) return byLevel;
  const w = (0.35 * seenCount) / (seenCount + 2);
  return (1 - w) * byLevel + w * mean;
}

/** Long types and figure types enter a mock only through `lengthenLate()` and `addFigures()`, so they never change its levels, skills or categories. */
const placedLater = (p: ProblemObject): boolean => isLong(p.variant) || isFigure(p.variant);
/** Long types take places after this question number, and this share of the places they could fill. The rest stay short, as on the real test. */
export const LONG_AFTER = 28;
export const LONG_SHARE = 0.85;
/** Fewest and most questions with a figure, graph, number line or table that a 45-question mock aims for. */
export const MOCK_FIGURES = [13, 16] as const;

const isHard = (p: ProblemObject): boolean => (p.band ?? 0) >= HARD_LEVEL;

/** Quota per skill inside a category: proportional to observed per-form frequency, remainders by seeded chance, capped at 4. */
function allocate(category: string, quota: number, rng: Rng): Record<string, number> {
  const pool = MOCK_SKILLS.filter((s) => s.cat === category);
  const total = pool.reduce((n, s) => n + s.perForm, 0);
  const counts: Record<string, number> = {};
  const frac: Array<{ id: string; f: number }> = [];
  let used = 0;
  for (const s of pool) {
    const e = (quota * s.perForm) / total;
    const base = Math.min(MAX_PER_SKILL, Math.floor(e));
    counts[s.id] = base;
    used += base;
    frac.push({ id: s.id, f: e - Math.floor(e) + rng.next() * 0.4 });
  }
  frac.sort((a, b) => b.f - a.f);
  for (let guard = 0; used < quota && guard < 1000; guard++) {
    const pick = frac[guard % frac.length] as { id: string };
    if ((counts[pick.id] as number) < MAX_PER_SKILL) { counts[pick.id] = (counts[pick.id] as number) + 1; used++; }
  }
  return counts;
}

/** Skills that have at least one modeling variant, found by sampling (cached). */
let MODELING_SKILLS: ReadonlySet<string> | null = null;
function modelingSkills(): ReadonlySet<string> {
  if (MODELING_SKILLS) return MODELING_SKILLS;
  const set = new Set<string>();
  for (const s of MOCK_SKILLS) for (let i = 0; i < 40; i++) if (metaOf(generateSkill(s.id, 9000 + i, { surface: "exam" })).modeling) { set.add(s.id); break; }
  MODELING_SKILLS = set;
  return set;
}

export interface MockSlot {
  skillId: string;
  unscored: boolean;
}

export interface MockOptions {
  targetScale?: number;
}

/** A 45-item linear mock for `(form, seed)`: scored items placed by level and official position with a little jitter,
 * at least `HARD_LATE_MIN` level 6 or 7 questions in the last seven scored places, no question twice, and four unscored items at seeded positions. */
export function buildMock(assessmentId: string, form: string, seed: number, surface: Surface, _opts: MockOptions = {}): GeneratedAssessmentItem[] {
  const bp = config.mockBlueprint;
  if (!bp) throw new Error("mockBlueprint missing from the ACT config");
  const rng = createRng(deriveSeed(seed, form, assessmentId, "mock"));
  const capable = modelingSkills();

  // 1. Skill plan by category.
  const plan: string[] = [];
  for (const [cat, quota] of Object.entries(bp.byCategory)) {
    const counts = allocate(cat, quota, rng);
    for (const [id, n] of Object.entries(counts)) for (let i = 0; i < n; i++) plan.push(id);
  }
  // Unscored items come from the same skill pool, weighted by frequency, and never push a skill past the cap.
  const used: Record<string, number> = {};
  for (const id of plan) used[id] = (used[id] ?? 0) + 1;
  const extras: string[] = [];
  for (let guard = 0; extras.length < bp.unscored && guard < 1000; guard++) {
    const s = rng.weightedPick(MOCK_SKILLS.map((r) => ({ value: r.id, weight: r.perForm })));
    if ((used[s] ?? 0) < MAX_PER_SKILL) { used[s] = (used[s] ?? 0) + 1; extras.push(s); }
  }

  // 2. Reserve the hard places: distinct skills already in the plan that have a level 6 or 7 template.
  const hardSlots = new Map<number, string>();
  const canBeHard = rng.shuffle(plan.map((id, i) => ({ id, i })).filter(({ id }) => HARD[id]));
  for (const { id, i } of canBeHard) if (hardSlots.size < HARD_LATE_MIN && ![...hardSlots.values()].includes(id)) hardSlots.set(i, id);
  // Too few in the plan: trade a skill for one from the same category, so the category counts hold.
  for (const id of rng.shuffle(Object.keys(HARD))) {
    if (hardSlots.size >= HARD_LATE_MIN) break;
    if (plan.includes(id) || (used[id] ?? 0) >= MAX_PER_SKILL) continue;
    const i = plan.findIndex((other, k) => !hardSlots.has(k) && CATEGORY.get(other) === CATEGORY.get(id));
    if (i < 0) continue;
    plan[i] = id;
    hardSlots.set(i, id);
  }

  // 3. Generate scored items, hard places first, steering the modeling count into the target range.
  const [modLo, modHi] = bp.targetModeling;
  const order = rng.shuffle(plan.map((id, i) => ({ id, i }))).sort((a, b) => Number(hardSlots.has(b.i)) - Number(hardSlots.has(a.i)));
  let modeling = 0;
  const made = new Map<number, ProblemObject>();
  const on: ProblemObject[] = [];
  /** Each hard template appears at most once on a test. */
  const newHard = (p: ProblemObject): boolean => !isHard(p) || !on.some((q) => templateOf(q) === templateOf(p));
  for (const { id, i } of order) {
    const reserved = hardSlots.has(i);
    const wantModeling = capable.has(id) && modeling < modLo;
    const avoidModeling = modeling >= modHi;
    const pick = freshItem(
      id,
      (t) => deriveSeed(seed, form, assessmentId, "item", i, t),
      surface,
      on,
      (p) => newHard(p) && (reserved ? isHard(p) : wantModeling ? metaOf(p).modeling : avoidModeling ? !metaOf(p).modeling : true),
      reserved ? 100 : TRIES,
      placedLater
    );
    if (metaOf(pick).modeling) modeling++;
    on.push(pick);
    made.set(i, pick);
  }
  // Repair pass: if always-modeling skills pushed the count over the range, swap those items for non-modeling twins where one exists.
  for (const [i, p] of made) {
    if (modeling <= modHi) break;
    if (!metaOf(p).modeling || hardSlots.has(i)) continue;
    for (let t = TRIES; t < TRIES + 60; t++) {
      const alt = generateSkill(p.skillId, deriveSeed(seed, form, assessmentId, "item", i, t), { surface });
      if (metaOf(alt).modeling || on.some((q) => signature(q) === signature(alt)) || !newHard(alt) || placedLater(alt)) continue;
      on[on.indexOf(p)] = alt;
      made.set(i, alt);
      modeling--;
      break;
    }
  }

  // 4. Order by expected position, then move the hard questions into the last seven scored places.
  const placed = [...made.entries()].map(([i, p]) => ({ p, i, key: expectedPosition(p) + (rng.next() - 0.5) * 9 })).sort((a, b) => a.key - b.key || a.i - b.i);
  const lateHard = placed.filter((x) => isHard(x.p)).slice(-LATE_PLACES);
  const rest = placed.filter((x) => !lateHard.includes(x));
  const tail = [...rest.splice(rest.length - (LATE_PLACES - lateHard.length)), ...lateHard].sort((a, b) => a.key - b.key || a.i - b.i);
  const scored = [...rest, ...tail];

  // 5. Interleave unscored items at seeded positions and fill the rest with the ordered scored items.
  const total = bp.scored + bp.unscored;
  const positions = new Set<number>();
  while (positions.size < bp.unscored) positions.add(rng.int(1, total));
  const items: GeneratedAssessmentItem[] = [];
  let si = 0;
  let xi = 0;
  for (let pos = 1; pos <= total; pos++) {
    if (!positions.has(pos)) {
      items.push({ index: pos, problem: (scored[si++] as { p: ProblemObject }).p, sectionId: "M" });
      continue;
    }
    const x = xi++;
    const problem = freshItem(extras[x] as string, (t) => (t === 0 ? deriveSeed(seed, form, assessmentId, "unscored", x) : deriveSeed(seed, form, assessmentId, "unscored", x, t)), surface, on, newHard, TRIES, placedLater);
    on.push(problem);
    items.push({ index: pos, problem, sectionId: "M", unscored: true });
  }
  const long = lengthenLate(items, (...salt) => deriveSeed(seed, form, assessmentId, "long", ...salt), surface, modHi);
  return addFigures(long, (...salt) => deriveSeed(seed, form, assessmentId, "figure", ...salt), surface, [bp.minModeling, modHi]);
}

/**
 * Swap most late questions that have a longer type of the same skill and level for that type. Each type appears at most once,
 * and the scored modeling count never goes over `modHi`.
 */
function lengthenLate(items: GeneratedAssessmentItem[], seedFor: (...salt: Array<string | number>) => number, surface: Surface, modHi: number): GeneratedAssessmentItem[] {
  const rng = createRng(seedFor("order"));
  const out = [...items];
  const used = new Set<string>();
  let modeling = items.filter((it) => !it.unscored && metaOf(it.problem).modeling).length;
  for (const i of rng.shuffle(items.map((_, k) => k).filter((k) => (items[k] as GeneratedAssessmentItem).index > LONG_AFTER))) {
    const it = items[i] as GeneratedAssessmentItem;
    const types = longTypesFor(it.problem.skillId).filter((t) => t.level === it.problem.band && !used.has(t.variant));
    if (types.length === 0 || rng.next() >= LONG_SHARE) continue;
    const variant = rng.pick(types).variant;
    for (let t = 0; t < 100; t++) {
      const p = generateSkill(it.problem.skillId, seedFor(it.index, t), { surface });
      if (metaOf(p).variant !== variant) continue;
      const after = modeling + (it.unscored ? 0 : Number(metaOf(p).modeling) - Number(metaOf(it.problem).modeling));
      if (after <= modHi) { out[i] = { ...it, problem: p }; used.add(variant); modeling = after; }
      break;
    }
  }
  return out;
}

/**
 * Swap questions for figure questions of the same skill and level until the mock has its share of figures (the real test has about a
 * third). A swap never takes fewer steps than the question it replaces, no figure type appears twice, and the scored
 * modeling count stays inside `range`.
 */
function addFigures(items: GeneratedAssessmentItem[], seedFor: (...salt: Array<string | number>) => number, surface: Surface, [low, high]: readonly [number, number]): GeneratedAssessmentItem[] {
  const rng = createRng(seedFor("order"));
  const target = rng.int(...MOCK_FIGURES);
  const out = [...items];
  const templates = new Set(items.map((it) => templateOf(it.problem)));
  const signatures = new Set(items.map((it) => signature(it.problem)));
  let shown = items.filter((it) => it.problem.visual).length;
  let modeling = items.filter((it) => !it.unscored && metaOf(it.problem).modeling).length;
  const places = rng.shuffle(items.map((_, k) => k).filter((k) => { const p = (items[k] as GeneratedAssessmentItem).problem; return !p.visual && !isLong(p.variant) && !isHard(p); }));
  const swap = (i: number, tries: number, fits: (p: ProblemObject) => boolean): void => {
    const it = out[i] as GeneratedAssessmentItem, old = metaOf(it.problem);
    for (let t = 0; t < tries; t++) {
      const p = generateSkill(it.problem.skillId, seedFor(it.index, t), { surface });
      if (!p.visual || p.band !== it.problem.band || metaOf(p).steps < old.steps || !fits(p) || signatures.has(signature(p))) continue;
      const after = modeling + (it.unscored ? 0 : Number(metaOf(p).modeling) - Number(old.modeling));
      if (after > high || (after < low && after < modeling)) continue;
      out[i] = { ...it, problem: p };
      templates.add(templateOf(p));
      signatures.add(signature(p));
      modeling = after;
      shown++;
      return;
    }
  };
  for (const i of places) {
    const { skillId, band } = (out[i] as GeneratedAssessmentItem).problem;
    if (shown < target && figureTypesFor(skillId).some((t) => t.level === band && !templates.has(`${skillId}|${t.variant}`))) swap(i, 60, (p) => isFigure(p.variant) && !templates.has(templateOf(p)));
  }
  // Still short: show the drawing on a question whose type sometimes has one.
  for (const i of places) if (shown < MOCK_FIGURES[0] && !(out[i] as GeneratedAssessmentItem).problem.visual) { const same = templateOf((out[i] as GeneratedAssessmentItem).problem); swap(i, 60, (p) => templateOf(p) === same); }
  return out;
}

/** Category counts and modeling share of the scored items on a built mock (used by tests and the Mentor View). */
export function describeMock(items: readonly GeneratedAssessmentItem[]): { byCategory: Record<string, number>; modeling: number; scored: number; unscored: number; perSkill: Record<string, number> } {
  const cat = new Map(ACT_SKILLS.map((s) => [s.id, s.cat]));
  const byCategory: Record<string, number> = {};
  const perSkill: Record<string, number> = {};
  let modeling = 0;
  let scored = 0;
  for (const it of items) {
    perSkill[it.problem.skillId] = (perSkill[it.problem.skillId] ?? 0) + 1;
    if (it.unscored) continue;
    scored++;
    const c = cat.get(it.problem.skillId) as string;
    byCategory[c] = (byCategory[c] ?? 0) + 1;
    if (metaOf(it.problem).modeling) modeling++;
  }
  return { byCategory, modeling, scored, unscored: items.length - scored, perSkill };
}

/* ---------- scoring ---------- */

/** Raw (scored items only) from chosen letters; unscored items never count. */
export function scoreMock(items: readonly GeneratedAssessmentItem[], chosen: Readonly<Record<number, string | null | undefined>>): number {
  let raw = 0;
  for (const it of items) if (!it.unscored && chosen[it.index] === it.problem.answer.canonical) raw++;
  return raw;
}
