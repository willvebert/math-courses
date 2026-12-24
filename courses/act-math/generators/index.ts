/** Registry of ACT skill generators: all 46 skills across Units 0–8. */
import type { GenerateOptions, ProblemObject, Surface } from "@vdm/contracts";
import { createRng, deriveSeed } from "@vdm/math-kernel";
import { finish, metaOf, type SkillGen } from "./kit.ts";
import { figureGen, figureTypesFor, withFigure } from "./figures.ts";
import { HARD, HARD_ONE_IN } from "./hard.ts";
import { LATE_ONE_IN, isLate, late } from "./late.ts";
import { LONG_ONE_IN, longTypesFor } from "./long.ts";
import { u0s1, u0s2, u0s3, u0s4 } from "./u0.ts";
import { u3s1, u3s2, u3s3, u3s4, u3s5, u3s6, u3s7 } from "./u3.ts";
import { u4s1, u4s2, u4s3, u4s4, u4s5, u4s6 } from "./u4.ts";
import { u5s1, u5s2, u5s3, u5s4, u5s5, u5s6 } from "./u5.ts";
import { u6s1, u6s2, u6s3, u6s4 } from "./u6.ts";
import { u7s1, u7s2, u7s3, u7s4, u7s5 } from "./u7.ts";
import { u8s1, u8s2 } from "./u8.ts";
import { u2s1, u2s2, u2s3, u2s4, u2s5 } from "./u2.ts";
import { u1s1, u1s2, u1s3, u1s4, u1s5, u1s6, u1s7 } from "./u1.ts";

export const GENERATORS: Readonly<Record<string, SkillGen>> = {
  "U0.S1": u0s1, "U0.S2": u0s2, "U0.S3": u0s3, "U0.S4": u0s4,
  "U1.S1": u1s1, "U1.S2": u1s2, "U1.S3": u1s3, "U1.S4": u1s4, "U1.S5": u1s5, "U1.S6": u1s6, "U1.S7": u1s7,
  "U2.S1": u2s1, "U2.S2": u2s2, "U2.S3": u2s3, "U2.S4": u2s4, "U2.S5": u2s5,
  "U3.S1": u3s1, "U3.S2": u3s2, "U3.S3": u3s3, "U3.S4": u3s4, "U3.S5": u3s5, "U3.S6": u3s6, "U3.S7": u3s7,
  "U4.S1": u4s1, "U4.S2": u4s2, "U4.S3": u4s3, "U4.S4": u4s4, "U4.S5": u4s5, "U4.S6": u4s6,
  "U5.S1": u5s1, "U5.S2": u5s2, "U5.S3": u5s3, "U5.S4": u5s4, "U5.S5": u5s5, "U5.S6": u5s6,
  "U6.S1": u6s1, "U6.S2": u6s2, "U6.S3": u6s3, "U6.S4": u6s4,
  "U7.S1": u7s1, "U7.S2": u7s2, "U7.S3": u7s3, "U7.S4": u7s4, "U7.S5": u7s5,
  "U8.S1": u8s1, "U8.S2": u8s2
};

export const IMPLEMENTED_SKILLS: ReadonlySet<string> = new Set(Object.keys(GENERATORS));

/** The long type this seed draws, or null. Its own stream again, so a skill's other seeds keep the questions they had. */
function longGen(skillId: string, seed: number, surface: Surface): SkillGen | null {
  const types = longTypesFor(skillId);
  if (surface === "drill" || types.length === 0) return null;
  const pick = createRng(deriveSeed("act-long", skillId, seed));
  return pick.int(1, LONG_ONE_IN) === 1 ? pick.pick(types).gen : null;
}

/** Deterministic item for `(skill, seed, surface)`. `sprint` and `print` share the study/exam item shape. */
export function generateSkill(skillId: string, seed: number, options: GenerateOptions): ProblemObject {
  const gen = GENERATORS[skillId];
  if (!gen) throw new Error(`ACT generator for ${skillId} is not implemented yet.`);
  const surface: Surface = options.surface;
  const rng = createRng(deriveSeed("act", skillId, seed));
  // The choice uses its own stream, so a skill's other seeds keep the questions they had. Drill stays short and mental.
  const special = skillId === "U8.S2" ? { gen: late, oneIn: LATE_ONE_IN } : HARD[skillId] ? { gen: HARD[skillId].gen, oneIn: HARD_ONE_IN } : null;
  const hard = surface !== "drill" && special && createRng(deriveSeed("act-hard", skillId, seed)).int(1, special.oneIn) === 1 ? special.gen : null;
  const draft = (hard ?? longGen(skillId, seed, surface) ?? figureGen(skillId, seed, surface) ?? gen).make(rng, surface);
  return finish(skillId, seed, surface, rng, withFigure(skillId, seed, surface, draft));
}

/** Independent answer check for a generated item. */
export function verifyItem(p: ProblemObject): boolean {
  const gen = GENERATORS[p.skillId];
  if (p.skillId === "U8.S2" && isLate(p.variant)) return late.verify(p);
  const hard = HARD[p.skillId];
  if (hard && metaOf(p).variant === hard.variant) return hard.gen.verify(p);
  const long = longTypesFor(p.skillId).find((t) => t.variant === metaOf(p).variant);
  if (long) return long.gen.verify(p);
  const drawn = figureTypesFor(p.skillId).find((t) => t.variant === metaOf(p).variant);
  if (drawn) return drawn.gen.verify(p);
  return gen ? gen.verify(p) : false;
}
