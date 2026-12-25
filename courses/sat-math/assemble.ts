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
import { ALWAYS_SHOWN, FIGURE_LEVELS, SOMETIMES_SHOWN } from "./figure-levels.ts";
import { GRAPH_PREFIX } from "./generators/graphs.ts";
import { HARD_PREFIX } from "./generators/hard.ts";
import { CAPSTONE_SKILL, FULL_VARIANT, HARD_VARIANT, STRATEGY_VARIANT, TEST_VARIANT, fullSeed, generateSkill, hardSeed, isStrategySkill, ownUnitSeed, plainSeed, testSeed } from "./generators/index.ts";
import { MOCK_TOP_TYPES, TOP_TYPES, typeKey, type TopType } from "./top-types.ts";

const ROW = new Map(SAT_SKILLS.map((s) => [s.id, s] as const));
/** The figure counts only when the question needs it: the same words with and without a drawing are one question. */
const needed = (p: ProblemObject): unknown => (p.visual && p.visual.type !== "table" && !p.variant?.startsWith(GRAPH_PREFIX) ? null : p.visual);
export const signature = (p: ProblemObject): string => `${p.promptText}||${p.promptLatex ?? ""}||${JSON.stringify(needed(p))}`;

interface Slot {
  skillId?: string;
  domain?: string;
  spr?: boolean;
  window?: readonly [number, number];
  section?: string;
  /** A place reserved for one exact level 6–7 question type. */
  type?: TopType;
  /** In a mock module: whether this place must hold a question with a figure, graph or table. */
  figure?: boolean;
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
/** The Unit 9 check asks one strategy question and one full problem from the capstone. */
const drawCapstone = (kind: string): Draw => (skillId, seed, surface) => (kind === FULL_VARIANT ? generateSkill(skillId, fullSeed(seed), { surface, variant: FULL_VARIANT }) : generateSkill(skillId, ownUnitSeed(seed), { surface, variant: STRATEGY_VARIANT }));
type Draw = (skillId: string, seed: number, surface: Surface) => ProblemObject;

/** The kind of a strategy skill's math question or of a graph question, so one test does not ask the same kind twice while others are unused. */
const mathKind = (p: ProblemObject): string | null => (p.variant?.startsWith("math-") || p.variant?.startsWith(GRAPH_PREFIX) ? `${p.skillId} ${p.variant}` : null);

const bd = (p: ProblemObject): number => p.band ?? 4;
const inWindow = (band: number, w?: readonly [number, number]): boolean => !w || (band >= w[0] && band <= w[1]);

/** True when some question of the skill has a figure at a level inside the window. */
const canShow = (id: string, w: readonly [number, number]): boolean => (FIGURE_LEVELS[id] ?? []).some((level) => inWindow(level, w));
/** A place that needs a figure never settles for less; a place that does not avoids one while other questions remain. */
const figureFits = (p: ProblemObject, slot: Slot, attempt: number): boolean => slot.figure === undefined || slot.figure === (p.visual !== null) || (!slot.figure && attempt >= 60);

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
  if (slot.figure) return base.filter((id) => canShow(id, slot.window!));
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
    if (!figureFits(p, slot, attempt) && (attempt < 99 || best)) continue;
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

/** One question of the exact level 6–7 type planned for the slot. */
function realizeType(slot: Slot, seed: number, surface: Surface, { used, kinds, seen }: State): ProblemObject {
  const type = slot.type as TopType;
  const hard = type.variant.startsWith(HARD_PREFIX);
  let repeat: ProblemObject | null = null;
  for (let i = 0; i < 400; i++) {
    const s = deriveSeed(seed, type.skillId, "top", i);
    const p = hard ? generateSkill(type.skillId, hardSeed(s), { surface, variant: HARD_VARIANT }) : draw(type.skillId, s, surface);
    if (p.variant !== type.variant || p.band !== type.level || (i < 200 && !figureFits(p, slot, i))) continue;
    if (seen.has(signature(p))) {
      repeat ??= p;
      continue;
    }
    used.set(p.skillId, (used.get(p.skillId) ?? 0) + 1);
    const kind = mathKind(p);
    if (kind) kinds.add(kind);
    seen.add(signature(p));
    return p;
  }
  if (!repeat) throw new Error(`No question of type ${typeKey(type)}`);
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
const MOCK_M1 = { ALG: 8, ADV: 7, PSDA: 4, GEO: 3, spr: 6 } as const;
const MOCK_M2 = { ALG: 7, ADV: 8, PSDA: 3, GEO: 4, spr: 5 } as const;
/** The Module 1 sprint: this many of its 22 questions are typed. */
const MOD1A_TYPED = 6;
/** Module 1: 10 places at levels 1–3, 8 at levels 4–5, and 4 at level 6 (one per area). */
const M1_LOW = 10;
/** Hard module: 12 of 22 places hold level 6–7, at least 3 of them level 7; the other 10 stay at level 5. */
const M2H_RESERVED = { ALG: 4, ADV: 4, PSDA: 2, GEO: 2 } as const;
const M2H_LEVEL7 = 3;
/** Of those 12, at least this many must be hard to shortcut with a calculator. */
const M2H_RESISTANT = 4;
/** And at least this many must be able to carry a figure, because few level 5 questions can. */
const M2H_SHOWN = 2;
const DIAG_STAGE1 = { ALG: 4, ADV: 4, PSDA: 2, GEO: 2, spr: 3 } as const;
/** Two more data and two more geometry questions, so both areas have 6 across the test: enough to open units on. */
const DIAG_STAGE2 = { ALG: 4, ADV: 4, PSDA: 4, GEO: 4, spr: 4 } as const;
/** Hard Module 2 Gauntlet: all 22 at levels 6–7. Typed places per area; algebra has only two typed types. */
const MOD2H_MIX = { ALG: 7, ADV: 8, PSDA: 3, GEO: 4 } as const;
const MOD2H_TYPED = [
  { ALG: 2, ADV: 2, PSDA: 1, GEO: 1 },
  { ALG: 2, ADV: 2, PSDA: 2, GEO: 0 },
  { ALG: 2, ADV: 3, PSDA: 1, GEO: 0 }
] as const;
const MOD2H_LEVEL7 = 4;
const AREAS = ["ALG", "ADV", "PSDA", "GEO"] as const;

type Mix = { ALG: number; ADV: number; PSDA: number; GEO: number; spr: number };

function pooledSlots(mix: Mix, window: readonly [number, number], section: string, rng: Rng): Slot[] {
  const slots: Slot[] = [];
  for (const d of AREAS) for (let i = 0; i < mix[d]; i++) slots.push({ domain: d, window, section });
  const order = rng.shuffle(slots.map((_, i) => i));
  order.slice(0, mix.spr).forEach((i) => ((slots[i] as Slot).spr = true));
  slots.forEach((s) => {
    if (s.spr === undefined) s.spr = false;
  });
  return slots;
}

/**
 * Harder half of placement, all at levels 5–7. Geometry and data have one multiple-choice type each up there, so random
 * places would ask it again and again. Their places name the skill: four geometry skills, and four different data types.
 */
function placementHardSlots(rng: Rng): Slot[] {
  const window = [5, 7] as const;
  const named = (skillId: string, domain: string, spr: boolean, rest: Partial<Slot> = {}): Slot => ({ skillId, domain, spr, window, section: "S2H", ...rest });
  const areas = rng.shuffle([...Array.from({ length: DIAG_STAGE2.ALG }, (_, i) => ["ALG", i === 0] as const), ...Array.from({ length: DIAG_STAGE2.ADV }, (_, i) => ["ADV", i === 0] as const)]);
  return [
    ...areas.map(([domain, spr]): Slot => ({ domain, spr, window, section: "S2H" })),
    named("U6.S4", "PSDA", true, { window: [5, 5] }),
    named("U6.S4", "PSDA", true, { type: rng.pick(TOP_TYPES.filter((t) => t.skillId === "U6.S4" && t.level === 6 && !typeKey(t).includes(HARD_PREFIX))) }),
    named("U6.S5", "PSDA", true),
    named("U7.S2", "PSDA", false),
    ...["U8.S2", "U9.S1", "U9.S3"].map((id) => named(id, "GEO", true)),
    named("U8.S5", "GEO", false)
  ];
}

interface Need {
  count: number;
  test: (t: TopType) => boolean;
}

/** Gives every slot its own level 6–7 type and meets each need, or returns false when the draw gets stuck. */
function assignTypes(slots: readonly Slot[], types: readonly TopType[], needs: readonly Need[], rng: Rng): boolean {
  const left = new Set(types);
  const open = new Set(slots);
  const chosen: TopType[] = [];
  const fits = (t: TopType, s: Slot): boolean => t.domain === s.domain && t.spr === s.spr;
  const take = (options: TopType[]): boolean => {
    if (options.length === 0) return false;
    const type = rng.pick(options);
    const slot = [...open].find((s) => fits(type, s)) as Slot;
    slot.type = type;
    slot.window = [type.level, type.level];
    left.delete(type);
    open.delete(slot);
    chosen.push(type);
    return true;
  };
  for (const { count, test } of needs) while (chosen.filter(test).length < count) if (!take([...left].filter((t) => test(t) && [...open].some((s) => fits(t, s))))) return false;
  while (open.size > 0) {
    const slot = [...open][0] as Slot;
    if (!take([...left].filter((t) => fits(t, slot)))) return false;
  }
  return true;
}

/** Bounded retries of a random plan until it is feasible. */
function plan(build: (attempt: number) => Slot[] | null): Slot[] {
  for (let attempt = 0; attempt < 100; attempt++) {
    const slots = build(attempt);
    // Reserved places choose first, so their skills count as used when the rest spread out.
    if (slots) return [...slots.filter((s) => s.type), ...slots.filter((s) => !s.type)];
  }
  throw new Error("No feasible SAT test plan in 100 tries");
}

/** Module 1: one level 6 question per area, none from the five calculator-resistant skills kept for the hard module. */
const planM1 = (rng: Rng): Slot[] =>
  plan(() => {
    const slots = rng.shuffle(pooledSlots(MOCK_M1, [1, 5], "M1", rng));
    const top = AREAS.map((d) => slots.find((s) => s.domain === d) as Slot);
    if (!assignTypes(top, MOCK_TOP_TYPES.filter((t) => t.level === 6 && !t.resistant), [], rng)) return null;
    slots.filter((s) => !s.type).forEach((s, i) => (s.window = i < M1_LOW ? [1, 3] : [4, 5]));
    return slots;
  });

/** Hard module: 12 different level 6–7 types, avoiding the types Module 1 used; the rest at level 5. */
const planM2H = (rng: Rng, m1: ReadonlySet<TopType>): Slot[] =>
  plan((attempt) => {
    const slots = rng.shuffle(pooledSlots(MOCK_M2, [5, 5], "M2H", rng));
    // Geometry has few level 5 types per format, so it gets two typed places and reserves one place in each format.
    const geo = slots.filter((s) => s.domain === "GEO");
    if (geo.filter((s) => s.spr).length !== 2) return null;
    // Advanced Math reserves its typed places first; otherwise nearly every hard module would lean on the same few types.
    const typedFirst = (d: string): Slot[] => slots.filter((s) => s.domain === d).sort((x, y) => (d === "ADV" ? Number(y.spr) - Number(x.spr) : 0));
    const top = AREAS.flatMap((d) => (d === "GEO" ? [geo.find((s) => s.spr) as Slot, geo.find((s) => !s.spr) as Slot] : typedFirst(d).slice(0, M2H_RESERVED[d])));
    const types = attempt < 80 ? MOCK_TOP_TYPES.filter((t) => !m1.has(t)) : MOCK_TOP_TYPES;
    const needs = [{ count: M2H_RESISTANT, test: (t: TopType) => t.resistant }, { count: M2H_LEVEL7, test: (t: TopType) => t.level === 7 }, { count: M2H_SHOWN, test: (t: TopType) => ALWAYS_SHOWN.has(typeKey(t)) || SOMETIMES_SHOWN.has(typeKey(t)) }];
    return assignTypes(top, types, needs, rng) ? slots : null;
  });

/** Hard Module 2 Gauntlet: 22 different level 6–7 types, always with a `U3.S7` and a `U4.S8` question. */
const planMod2H = (rng: Rng): Slot[] =>
  plan(() => {
    const typed = rng.pick([...MOD2H_TYPED]);
    const slots: Slot[] = rng.shuffle(AREAS.flatMap((d) => Array.from({ length: MOD2H_MIX[d] }, (_, i) => ({ domain: d, spr: i < typed[d] }))));
    const needs = [...["U3.S7", "U4.S8"].map((id) => ({ count: 1, test: (t: TopType) => t.skillId === id })), { count: MOD2H_LEVEL7, test: (t: TopType) => t.level === 7 }];
    return assignTypes(slots, TOP_TYPES, needs, rng) ? slots : null;
  });

/** Figures, graphs and tables per 22-question mock module: 4 or 5, which is about 1 in 5. */
const FIGURES_PER_MODULE = [4, 4, 5] as const;
/**
 * Chooses which places of a mock module hold a figure. A planned type that always has one counts first. After that every
 * skill with figures has the same chance, and none is chosen twice, so a module mixes graphs, tables and drawings.
 */
function planFigures(slots: Slot[], rng: Rng): Slot[] {
  slots.forEach((s) => (s.figure = s.type !== undefined && ALWAYS_SHOWN.has(typeKey(s.type))));
  const need = rng.pick([...FIGURES_PER_MODULE]);
  const typed = slots.filter((s) => s.type && SOMETIMES_SHOWN.has(typeKey(s.type)));
  for (const source of rng.shuffle<Slot | string>([...typed, ...Object.keys(FIGURE_LEVELS)])) {
    if (slots.filter((s) => s.figure).length >= need) break;
    if (typeof source !== "string") source.figure = true;
    else {
      const open = slots.filter((s) => !s.figure && !s.type && candidates({ ...s, figure: true }, [source]).length > 0);
      if (open.length > 0) Object.assign(rng.pick(open), { figure: true, skillId: source });
    }
  }
  return slots;
}

/** Items for one section: realize every slot, order easy→hard. `earlier` holds the math kinds of the module before it. */
function buildSection(slots: Slot[], pool: readonly string[], rng: Rng, seed: number, surface: Surface, orderByBand: boolean, seen: Set<string>, earlier: ReadonlySet<string> = new Set()): ProblemObject[] {
  const state: State = { used: new Map(), kinds: new Set(), earlier, seen };
  const items = slots.map((slot, i) => ({ slot, problem: slot.type ? realizeType(slot, deriveSeed(seed, "slot", i), surface, state) : realize(slot, pool, rng, deriveSeed(seed, "slot", i), surface, state) }));
  return arrange(items, rng, seed, surface, orderByBand);
}

const kindsOf = (ps: readonly ProblemObject[]): Set<string> => new Set(ps.map(mathKind).filter((k): k is string => k !== null));

export function assemble(assessment: AssessmentConfig, form: string, seed: number, surface: Surface): GeneratedAssessmentItem[] {
  const rng = createRng(deriveSeed(seed, form, assessment.id, "plan"));
  const pool = assessment.skillIds;
  const seen = new Set<string>();
  const tag = (ps: ProblemObject[], sectionId: string, start: number): GeneratedAssessmentItem[] => ps.map((problem, i) => ({ index: start + i + 1, problem, sectionId }));

  if (assessment.id === "MOCK1" || assessment.id === "MOCK2") {
    const all = SAT_SKILLS.filter((s) => s.domain !== "META").map((s) => s.id);
    const figures = (section: string): Rng => createRng(deriveSeed(seed, form, section, "figures"));
    const m1Slots = planM1(rng);
    const m1 = buildSection(planFigures(m1Slots, figures("M1")), all, rng, deriveSeed(seed, form, "M1"), surface, true, seen);
    const e = buildSection(planFigures(pooledSlots(MOCK_M2, [2, 5], "M2E", rng), figures("M2E")), all, rng, deriveSeed(seed, form, "M2E"), surface, true, seen, kindsOf(m1));
    const h = buildSection(planFigures(planM2H(rng, new Set(m1Slots.flatMap((s) => s.type ?? []))), figures("M2H")), all, rng, deriveSeed(seed, form, "M2H"), surface, true, seen, kindsOf(m1));
    return [...tag(m1, "M1", 0), ...tag(e, "M2E", 22), ...tag(h, "M2H", 44)];
  }
  if (assessment.id === "DIAG") {
    const all = pool.filter((id) => ROW.get(id)?.domain !== "META");
    const s1 = buildSection(pooledSlots(DIAG_STAGE1, [1, 5], "S1", rng), all, rng, deriveSeed(seed, form, "S1"), surface, true, seen);
    const e = buildSection(pooledSlots(DIAG_STAGE2, [2, 5], "S2E", rng), all, rng, deriveSeed(seed, form, "S2E"), surface, true, seen, kindsOf(s1));
    const h = buildSection(placementHardSlots(rng), all, rng, deriveSeed(seed, form, "S2H"), surface, true, seen, kindsOf(s1));
    return [...tag(s1, "S1", 0), ...tag(e, "S2E", 12), ...tag(h, "S2H", 28)];
  }
  if (assessment.id === "MOD2H") return buildSection(planMod2H(rng), pool, rng, deriveSeed(seed, form, "MOD2H"), surface, true, seen).map((problem, i) => ({ index: i + 1, problem }));

  const dist = assessment.type === "unit" ? UNIT_CHECK_DIST[assessment.id] : undefined;
  let plan: string[] = [];
  const typed = (id: string): boolean => ROW.get(id)?.drill === "sat_spr";
  if (dist) for (const [skill, n] of dist) for (let i = 0; i < n; i++) plan.push(skill);
  else if (assessment.id === "MOD1A") {
    // Like a real module: 16 multiple choice and 6 typed answers, each skill once before any repeats.
    const cycle = (ids: readonly string[], n: number): string[] => {
      const out: string[] = [];
      while (out.length < n) out.push(...rng.shuffle([...ids]));
      return out.slice(0, n);
    };
    plan = rng.shuffle([...cycle(pool.filter((id) => !typed(id)), assessment.itemCount - MOD1A_TYPED), ...cycle(pool.filter(typed), MOD1A_TYPED)]);
  } else {
    // Cumulative sprints: every skill at least once before any repeats, in a seeded order.
    while (plan.length < assessment.itemCount) plan = [...plan, ...rng.shuffle([...pool])];
    plan = plan.slice(0, assessment.itemCount);
  }
  const window: readonly [number, number] | undefined = assessment.id === "MOD1A" ? [1, 3] : undefined;
  const slots: Slot[] = interleave(plan).map((skillId) => ({ skillId, ...(window ? { window, spr: typed(skillId) } : {}) }));
  const drawWith: Draw = assessment.type === "unit" ? drawOwnUnit : draw;
  const kinds = new Set<string>();
  let capstones = 0;
  const drawFor = (slot: Slot): Draw => (assessment.type === "unit" && slot.skillId === CAPSTONE_SKILL ? drawCapstone(capstones++ === 0 ? STRATEGY_VARIANT : FULL_VARIANT) : drawWith);
  const items = slots.map((slot, i) => ({ slot, problem: realizeFixed(slot, rng, deriveSeed(seed, form, assessment.id, i), surface, kinds, seen, pool, drawFor(slot)) }));
  return items.length > 0 ? arrange(items, rng, seed, surface, false, drawWith).map((problem, i) => ({ index: i + 1, problem })) : [];
}

/** A fixed-skill slot; with a band window it may swap to a sibling skill that reaches the window. */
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
    const p = drawWith(i < 60 ? (slot.skillId as string) : (rng.pick(candidates({ window: w, spr: slot.spr }, pool)) as string), deriveSeed(seed, i), surface);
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
