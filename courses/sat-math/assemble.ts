/**
 * Deterministic assessment assembly for the SAT cartridge: unit checks (matrix distribution), cumulative sprints,
 * the Module 1 / Hard Module 2 drills, the two-stage DIAG and the 3-pool adaptive mocks (`M1`, `M2E`, `M2H`).
 * Everything draws from a seeded rng (never `Math.random`); every retry loop is bounded to 100.
 * The platform adds the state-aware Unit 2+ spiral tail itself, so this module never emits spiral items.
 */
import type { AssessmentConfig, GeneratedAssessmentItem, ProblemObject, Surface } from "@vdm/contracts";
import { createRng, deriveSeed, type Rng } from "@vdm/math-kernel";
import { UNIT_CHECK_DIST } from "./config.ts";
import { SAT_SKILLS } from "./curriculum.ts";
import { HARD, HARD_PREFIX } from "./generators/hard.ts";
import { HARD_VARIANT, TEST_VARIANT, generateSkill, hardSeed, isStrategySkill, ownUnitSeed, plainSeed, testSeed } from "./generators/index.ts";

const ROW = new Map(SAT_SKILLS.map((s) => [s.id, s] as const));
export const signature = (p: ProblemObject): string => `${p.promptText}||${p.promptLatex ?? ""}||${JSON.stringify(p.visual)}`;

interface Slot {
  skillId?: string;
  domain?: string;
  spr?: boolean;
  window?: readonly [number, number];
  section?: string;
  /** A place reserved for level 6–7 (hard module). */
  hard?: boolean;
}

/** What one test has used so far. `seen` spans the whole test; the rest is per module. */
interface State {
  used: Map<string, number>;
  kinds: Set<string>;
  earlier: ReadonlySet<string>;
  seen: Set<string>;
}

/** Every test except a unit check: strategy skills ask for the math answer. */
const draw = (skillId: string, seed: number, surface: Surface): ProblemObject => generateSkill(skillId, testSeed(seed), { surface, variant: TEST_VARIANT });
/** A unit check: strategy skills keep their strategy question. */
const drawOwnUnit = (skillId: string, seed: number, surface: Surface): ProblemObject => generateSkill(skillId, isStrategySkill(skillId) ? ownUnitSeed(seed) : plainSeed(seed), { surface });
type Draw = typeof draw;

/** The kind of a strategy skill's math question, so one test does not ask the same kind twice while others are unused. */
const mathKind = (p: ProblemObject): string | null => (p.variant?.startsWith("math-") ? `${p.skillId} ${p.variant}` : null);

const bd = (p: ProblemObject): number => p.band ?? 4;
const inWindow = (band: number, w?: readonly [number, number]): boolean => !w || (band >= w[0] && band <= w[1]);

/** Candidate skills for a slot, restricted to those whose band range can reach the window. */
function candidates(slot: Slot, pool: readonly string[]): string[] {
  const base = pool.filter((id) => {
    const r = ROW.get(id);
    if (!r) return false;
    if (slot.domain && r.domain !== slot.domain) return false;
    if (slot.spr !== undefined && (r.drill === "sat_spr") !== slot.spr) return false;
    return true;
  });
  if (!slot.window) return base;
  const reach = base.filter((id) => {
    const r = ROW.get(id)!;
    return r.band[1] >= slot.window![0] && r.band[0] <= slot.window![1];
  });
  return reach.length > 0 ? reach : base;
}

/** One item for a slot: bounded retries over skills and seeds until the band lands in the window. */
function realize(slot: Slot, pool: readonly string[], rng: Rng, seed: number, surface: Surface, { used, kinds, earlier, seen }: State): ProblemObject {
  const cands = slot.skillId ? [slot.skillId] : candidates(slot, pool);
  if (cands.length === 0) throw new Error(`No SAT skill matches slot ${JSON.stringify(slot)}`);
  let best: ProblemObject | null = null;
  let bestGap = Infinity;
  for (let attempt = 0; attempt < 100; attempt++) {
    // Prefer the least-used skill on the first tries so a pool spreads over many skills.
    const least = Math.min(...cands.map((c) => used.get(c) ?? 0));
    const fresh = cands.filter((c) => (used.get(c) ?? 0) === least);
    const skillId = (attempt < 20 ? rng.pick(fresh) : rng.pick(cands)) as string;
    let p = draw(skillId, deriveSeed(seed, skillId, attempt), surface);
    let kind = mathKind(p);
    const taken = (k: string): boolean => kinds.has(k) || (attempt < 40 && earlier.has(k));
    for (let i = 0; i < 40 && kind && taken(kind); i++) {
      p = draw(skillId, deriveSeed(seed, skillId, attempt, "kind", i), surface);
      kind = mathKind(p);
    }
    if (kind && attempt < 80 && taken(kind)) continue;
    if (attempt < 95 && seen.has(signature(p))) continue;
    const w = slot.window;
    const gap = !w ? 0 : bd(p) < w[0] ? w[0] - bd(p) : bd(p) > w[1] ? bd(p) - w[1] : 0;
    if (gap === 0) {
      used.set(skillId, (used.get(skillId) ?? 0) + 1);
      if (kind) kinds.add(kind);
      seen.add(signature(p));
      return p;
    }
    if (gap < bestGap) {
      best = p;
      bestGap = gap;
    }
  }
  const out = best as ProblemObject;
  used.set(out.skillId, (used.get(out.skillId) ?? 0) + 1);
  seen.add(signature(out));
  return out;
}

/**
 * One reserved level 6–7 item: picks evenly among the question types that fit the slot (the hard types plus skills
 * whose own questions reach the level) and never uses a type twice in a module.
 */
function realizeHard(slot: Slot, pool: readonly string[], rng: Rng, seed: number, surface: Surface, { used, kinds, seen }: State): ProblemObject {
  const [lo, hi] = slot.window as readonly [number, number];
  const own = candidates(slot, pool).filter((id) => !isStrategySkill(id) && ROW.get(id)!.band[1] >= lo);
  const types = HARD.filter((h) => ROW.get(h.skillId)?.domain === slot.domain && (ROW.get(h.skillId)?.drill === "sat_spr") === slot.spr && h.level >= lo && h.level <= hi);
  const sources = [...types.map((h) => ({ skillId: h.skillId, variant: `${HARD_PREFIX}${h.id}` as string | null })), ...own.map((skillId) => ({ skillId, variant: null as string | null }))];
  let repeat: ProblemObject | null = null;
  for (let attempt = 0; attempt < 100; attempt++) {
    const src = rng.pick(sources);
    if (src.variant && kinds.has(`${src.skillId} ${src.variant}`)) continue;
    for (let i = 0; i < 30; i++) {
      const s = deriveSeed(seed, src.skillId, "hard", attempt, i);
      const p = src.variant ? generateSkill(src.skillId, hardSeed(s), { surface, variant: HARD_VARIANT }) : draw(src.skillId, s, surface);
      if (src.variant ? p.variant !== src.variant : !inWindow(bd(p), slot.window)) continue;
      const kind = `${p.skillId} ${p.variant}`;
      if (kinds.has(kind) || seen.has(signature(p))) {
        repeat ??= p;
        continue;
      }
      used.set(p.skillId, (used.get(p.skillId) ?? 0) + 1);
      kinds.add(kind);
      seen.add(signature(p));
      return p;
    }
  }
  if (!repeat) throw new Error(`No level ${lo}–${hi} SAT question for slot ${JSON.stringify(slot)}`);
  return repeat;
}

/** Orders items easy→hard within a section and makes sure no two neighbours share a prompt (bounded). */
function arrange(items: Array<{ problem: ProblemObject; slot: Slot }>, rng: Rng, seed: number, surface: Surface, orderByBand: boolean, drawWith: Draw = draw): ProblemObject[] {
  const list = orderByBand ? [...items].sort((a, b) => bd(a.problem) - bd(b.problem)) : items;
  const out: ProblemObject[] = [];
  for (const it of list) {
    let p = it.problem;
    const prev = out[out.length - 1];
    for (let i = 0; i < 100 && prev !== undefined && signature(p) === signature(prev); i++) {
      // Identical prompt next to its neighbour: redraw the same skill, keeping the band so the easy→hard order holds.
      const retry = drawWith(it.slot.skillId ?? p.skillId, deriveSeed(seed, "redraw", out.length, i), surface);
      p = retry;
      if (i < 60 && bd(retry) !== bd(it.problem)) p = it.problem;
    }
    out.push(p);
  }
  void rng;
  return out;
}

const bandOf = (id: string): [number, number] => (ROW.get(id)?.band ?? [1, 7]) as [number, number];
void bandOf;

/** Interleave a skill plan round-robin so equal skills are separated. */
function interleave(plan: readonly string[]): string[] {
  const buckets = new Map<string, number>();
  for (const s of plan) buckets.set(s, (buckets.get(s) ?? 0) + 1);
  const out: string[] = [];
  const keys = [...buckets.keys()];
  while (out.length < plan.length) {
    for (const k of keys) {
      const left = buckets.get(k) ?? 0;
      if (left > 0) {
        out.push(k);
        buckets.set(k, left - 1);
      }
    }
  }
  return out;
}

/** Per-module domain mix and SPR count; M1 + M2 together give 15 ALG / 15 ADV / 7 PSDA / 7 GEO and 33 MCQ / 11 SPR. */
const MOCK_M1 = { ALG: 8, ADV: 7, PSDA: 4, GEO: 3, spr: 5 } as const;
const MOCK_M2 = { ALG: 7, ADV: 8, PSDA: 3, GEO: 4, spr: 6 } as const;
/** Hard module: 12 of 22 places hold level 6–7, at least 3 of them level 7; the other 10 stay at level 5. */
const M2H_RESERVED = { ALG: 4, ADV: 4, PSDA: 2, GEO: 2 } as const;
const M2H_LEVEL7 = 3;
const DIAG_STAGE = { ALG: 3, ADV: 4, PSDA: 3, GEO: 2, spr: 4 } as const;

type Mix = { ALG: number; ADV: number; PSDA: number; GEO: number; spr: number };

function pooledSlots(mix: Mix, window: readonly [number, number], section: string, rng: Rng): Slot[] {
  const slots: Slot[] = [];
  for (const d of ["ALG", "ADV", "PSDA", "GEO"] as const) for (let i = 0; i < mix[d]; i++) slots.push({ domain: d, window, section });
  const order = rng.shuffle(slots.map((_, i) => i));
  order.slice(0, mix.spr).forEach((i) => ((slots[i] as Slot).spr = true));
  slots.forEach((s) => {
    if (s.spr === undefined) s.spr = false;
  });
  return slots;
}

/** Marks the reserved places of the hard module. A format can hold only as many level 7 places as it has level 7 types. */
function reserveHard(slots: Slot[], rng: Rng): Slot[] {
  // Geometry has few level 5 types per format, so give it two typed places and reserve one place in each format.
  const geo = (spr: boolean): Slot[] => slots.filter((s) => s.domain === "GEO" && s.spr === spr);
  for (let i = 0; i < 4 && geo(true).length !== 2; i++) {
    const more = geo(true).length < 2;
    const [here, there] = [rng.pick(geo(!more)), rng.pick(slots.filter((s) => s.domain !== "GEO" && s.spr === more))];
    here.spr = more;
    there.spr = !more;
  }
  for (const d of ["ALG", "ADV", "PSDA", "GEO"] as const) {
    let mine = rng.shuffle(slots.filter((s) => s.domain === d));
    if (d === "GEO") mine = [...mine.filter((s) => s.spr).flatMap((s, i) => [s, mine.filter((m) => !m.spr)[i] as Slot])];
    // Algebra has only two typed types at level 6–7, so at most two typed places are reserved.
    if (d === "ALG") {
      const typed = mine.filter((s) => s.spr);
      mine = [...mine.filter((s) => !typed.slice(2).includes(s)), ...typed.slice(2)];
    }
    mine.forEach((s, i) => Object.assign(s, i < M2H_RESERVED[d] ? { hard: true, window: [6, 7] } : { window: [5, 5] }));
  }
  const room = new Map<string, number>();
  let left = M2H_LEVEL7;
  for (const s of rng.shuffle(slots.filter((x) => x.hard))) {
    const key = `${s.domain} ${s.spr}`;
    const cap = room.get(key) ?? HARD.filter((h) => h.level === 7 && ROW.get(h.skillId)?.domain === s.domain && (ROW.get(h.skillId)?.drill === "sat_spr") === s.spr).length;
    if (left === 0 || cap === 0) continue;
    room.set(key, cap - 1);
    s.window = [7, 7];
    left--;
  }
  // Level 7 places choose first, so a type they need is still unused.
  return [...slots].sort((a, b) => (b.window?.[0] ?? 0) - (a.window?.[0] ?? 0));
}

/** Items for one section: realize every slot, order easy→hard. `earlier` holds the math kinds of the module before it. */
function buildSection(slots: Slot[], pool: readonly string[], rng: Rng, seed: number, surface: Surface, orderByBand: boolean, seen: Set<string>, earlier: ReadonlySet<string> = new Set()): ProblemObject[] {
  const state: State = { used: new Map(), kinds: new Set(), earlier, seen };
  const items = slots.map((slot, i) => ({ slot, problem: (slot.hard ? realizeHard : realize)(slot, pool, rng, deriveSeed(seed, "slot", i), surface, state) }));
  return arrange(items, rng, seed, surface, orderByBand);
}

const kindsOf = (ps: readonly ProblemObject[]): Set<string> => new Set(ps.map(mathKind).filter((k): k is string => k !== null));

export function assemble(assessment: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessmentItem[] {
  const rng = createRng(deriveSeed(seed, form, assessment.id, "plan"));
  const pool = assessment.skillIds;
  const seen = new Set<string>();
  const tag = (ps: ProblemObject[], sectionId: string, start: number): GeneratedAssessmentItem[] => ps.map((problem, i) => ({ index: start + i + 1, problem, sectionId }));

  if (assessment.id === "MOCK1" || assessment.id === "MOCK2" || assessment.id === "FINAL") {
    const all = SAT_SKILLS.filter((s) => s.domain !== "META").map((s) => s.id);
    const m1 = buildSection(pooledSlots(MOCK_M1, [1, 5], "M1", rng), all, rng, deriveSeed(seed, form, "M1"), surface, true, seen);
    const e = buildSection(pooledSlots(MOCK_M2, [2, 5], "M2E", rng), all, rng, deriveSeed(seed, form, "M2E"), surface, true, seen, kindsOf(m1));
    const h = buildSection(reserveHard(pooledSlots(MOCK_M2, [5, 7], "M2H", rng), rng), all, rng, deriveSeed(seed, form, "M2H"), surface, true, seen, kindsOf(m1));
    return [...tag(m1, "M1", 0), ...tag(e, "M2E", 22), ...tag(h, "M2H", 44)];
  }
  if (assessment.id === "DIAG") {
    const all = pool.filter((id) => ROW.get(id)?.domain !== "META");
    const s1 = buildSection(pooledSlots(DIAG_STAGE, [1, 5], "S1", rng), all, rng, deriveSeed(seed, form, "S1"), surface, true, seen);
    const e = buildSection(pooledSlots(DIAG_STAGE, [2, 5], "S2E", rng), all, rng, deriveSeed(seed, form, "S2E"), surface, true, seen, kindsOf(s1));
    const h = buildSection(pooledSlots(DIAG_STAGE, [5, 7], "S2H", rng), all, rng, deriveSeed(seed, form, "S2H"), surface, true, seen, kindsOf(s1));
    return [...tag(s1, "S1", 0), ...tag(e, "S2E", 12), ...tag(h, "S2H", 24)];
  }

  const dist = assessment.type === "unit" ? UNIT_CHECK_DIST[assessment.id] : undefined;
  let plan: string[] = [];
  if (dist) for (const [skill, n] of dist) for (let i = 0; i < n; i++) plan.push(skill);
  else {
    // Cumulative sprints: every skill at least once before any repeats, in a seeded order.
    while (plan.length < assessment.itemCount) plan = [...plan, ...rng.shuffle([...pool])];
    plan = plan.slice(0, assessment.itemCount);
  }
  const window: readonly [number, number] | undefined = assessment.id === "MOD1A" ? [1, 3] : assessment.id === "MOD2H" ? [6, 7] : undefined;
  const slots: Slot[] = interleave(plan).map((skillId) => ({ skillId, ...(window ? { window } : {}) }));
  const drawWith: Draw = assessment.type === "unit" ? drawOwnUnit : draw;
  const kinds = new Set<string>();
  const items = slots.map((slot, i) => ({ slot, problem: realizeFixed(slot, rng, deriveSeed(seed, form, assessment.id, i), surface, kinds, seen, pool, drawWith) }));
  return items.length > 0 ? arrange(items, rng, seed, surface, false, drawWith).map((problem, i) => ({ index: i + 1, problem })) : [];
}

/** A fixed-skill slot; with a band window it may swap to a sibling skill that reaches the window (MOD2H). */
function realizeFixed(slot: Slot, rng: Rng, seed: number, surface: Surface, kinds: Set<string>, seen: Set<string>, pool: readonly string[], drawWith: Draw): ProblemObject {
  const keep = (p: ProblemObject): ProblemObject => {
    const kind = mathKind(p);
    if (kind) kinds.add(kind);
    seen.add(signature(p));
    return p;
  };
  const repeats = (p: ProblemObject): boolean => kinds.has(mathKind(p) ?? "") || seen.has(signature(p));
  if (!slot.window) {
    let p = drawWith(slot.skillId as string, seed, surface);
    for (let i = 0; i < 100 && repeats(p); i++) p = drawWith(slot.skillId as string, deriveSeed(seed, "kind", i), surface);
    return keep(p);
  }
  let best: ProblemObject | null = null;
  let gapBest = Infinity;
  const w = slot.window;
  for (let i = 0; i < 100; i++) {
    const p = drawWith(i < 60 ? (slot.skillId as string) : (rng.pick(candidates({ window: w }, pool)) as string), deriveSeed(seed, i), surface);
    if (i < 98 && repeats(p)) continue;
    const gap = bd(p) < w[0] ? w[0] - bd(p) : bd(p) > w[1] ? bd(p) - w[1] : 0;
    if (gap === 0) return keep(p);
    if (gap < gapBest) {
      best = p;
      gapBest = gap;
    }
  }
  return keep(best as ProblemObject);
}

export { inWindow };
