/**
 * Phase E: cumulative tests, the linear mock builder (`06` §6) and mock scoring (`04` §1, `06` §8).
 * Mocks are 45 items: 41 scored and 4 unscored field-test items that look like the rest. Unscored items never count.
 */
import type { GeneratedAssessmentItem, ProblemObject, Surface } from "@vdm/contracts";
import { createRng, deriveSeed, type Rng } from "@vdm/math-kernel";
import { ACT_SKILLS, ACT_UNITS } from "./curriculum.ts";
import { config } from "./config.ts";
import { generateSkill } from "./generators/index.ts";
import { metaOf } from "./generators/kit.ts";

export { estimateRange, rawForScale, rawToScale } from "./scoring.ts";

const signature = (p: ProblemObject): string => `${p.promptText}||${p.promptLatex ?? ""}||${JSON.stringify(p.visual)}`;

/** Item with a prompt different from `prev` (bounded retries, deterministic salt). */
export function distinctItem(skillId: string, base: number, surface: Surface, prev: string | null): ProblemObject {
  let item = generateSkill(skillId, base, { surface });
  for (let i = 1; i <= 100 && prev !== null && signature(item) === prev; i++) item = generateSkill(skillId, deriveSeed(base, "dedupe", i), { surface });
  return item;
}

/* ---------- cumulative tests ---------- */

/** Fully mixed: 5 items per unit up to `upToUnit`, skills rotated within each unit, then shuffled with no skill twice in a row. */
export function buildCumulative(assessmentId: string, form: string, seed: number, surface: Surface): GeneratedAssessmentItem[] {
  const a = config.assessments.find((x) => x.id === assessmentId);
  if (!a) throw new Error(`Unknown assessment ${assessmentId}`);
  const units = ACT_UNITS.filter((u) => a.skillIds.some((id) => id.startsWith(`${u.id}.`)));
  const rng = createRng(deriveSeed(seed, form, assessmentId, "mix"));
  const slots: string[] = [];
  for (const u of units) {
    const order = rng.shuffle(u.skills.map((s) => s.id));
    for (let i = 0; i < 5; i++) slots.push(order[i % order.length] as string);
  }
  const mixed = separate(rng.shuffle(slots), rng);
  const items: GeneratedAssessmentItem[] = [];
  let prev: string | null = null;
  mixed.forEach((skill, i) => {
    const problem = distinctItem(skill, deriveSeed(seed, form, assessmentId, i), surface, prev);
    prev = signature(problem);
    items.push({ index: i + 1, problem });
  });
  return items;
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
const MAX_PER_SKILL = 4;
const TRIES = 12;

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

/** A 45-item linear mock for `(form, seed)`: scored items sorted easy to hard with a little jitter, four unscored items at seeded positions. */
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

  // 2. Generate scored items, steering the modeling count into the target range.
  const [modLo, modHi] = bp.targetModeling;
  const order = rng.shuffle(plan.map((id, i) => ({ id, i })));
  let modeling = 0;
  const made = new Map<number, ProblemObject>();
  for (const { id, i } of order) {
    const wantModeling = capable.has(id) && modeling < modLo;
    const avoidModeling = modeling >= modHi;
    let pick: ProblemObject | null = null;
    for (let t = 0; t < TRIES && !pick; t++) {
      const p = generateSkill(id, deriveSeed(seed, form, assessmentId, "item", i, t), { surface });
      const m = metaOf(p).modeling;
      if (wantModeling ? m : avoidModeling ? !m : true) pick = p;
    }
    pick ??= generateSkill(id, deriveSeed(seed, form, assessmentId, "item", i, 0), { surface });
    if (metaOf(pick).modeling) modeling++;
    made.set(i, pick);
  }
  // Repair pass: if always-modeling skills pushed the count over the range, swap those items for non-modeling twins where one exists.
  for (const [i, p] of made) {
    if (modeling <= modHi) break;
    if (!metaOf(p).modeling) continue;
    for (let t = TRIES; t < TRIES + 60; t++) {
      const alt = generateSkill(p.skillId, deriveSeed(seed, form, assessmentId, "item", i, t), { surface });
      if (!metaOf(alt).modeling) { made.set(i, alt); modeling--; break; }
    }
  }
  const scored = [...made.entries()].map(([i, p]) => ({ p, key: (p.band ?? 4) + rng.next() * 1.6, i }));
  scored.sort((a, b) => a.key - b.key || a.i - b.i);

  // 3. Interleave unscored items at seeded positions and fill the rest with the sorted scored items.
  const total = bp.scored + bp.unscored;
  const positions = new Set<number>();
  while (positions.size < bp.unscored) positions.add(rng.int(1, total));
  const items: GeneratedAssessmentItem[] = [];
  let si = 0;
  let xi = 0;
  let prev: string | null = null;
  for (let pos = 1; pos <= total; pos++) {
    const isUn = positions.has(pos);
    let problem: ProblemObject;
    if (isUn) problem = generateSkill(extras[xi] as string, deriveSeed(seed, form, assessmentId, "unscored", xi++), { surface });
    else problem = (scored[si++] as { p: ProblemObject }).p;
    if (prev !== null && signature(problem) === prev) problem = distinctItem(problem.skillId, deriveSeed(seed, form, assessmentId, "redo", pos), surface, prev);
    prev = signature(problem);
    items.push({ index: pos, problem, sectionId: "M", ...(isUn ? { unscored: true } : {}) });
  }
  return items;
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
