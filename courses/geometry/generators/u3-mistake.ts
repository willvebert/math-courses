/** Unit 3 check: spot the mistake in a student's work. Three kinds of mistake, with new numbers each time. */
import { clearFigure, degTex, lin, type QuestionType } from "./kit.ts";
import { linesFigure, smallTurn, spot, twoLines, type Quad } from "./lines.ts";
import { pairing, solvePair } from "./u3-angles.ts";

export const SPOT_U3: QuestionType = {
  name: "spot_mistake", level: 2, weight: 0, drill: false,
  make(rng) {
    const l = twoLines(rng);
    const [m, n] = l.hs as [string, string];
    const right = rng.int(0, 1) === 1;
    const sameSide = rng.int(0, 1) === 1;
    const [qa, qb]: [Quad, Quad] = sameSide ? (right ? ["LR", "UR"] : ["LL", "UL"]) : right ? ["LR", "UL"] : ["LL", "UR"];
    const p = pairing(rng, sameSide ? "sum" : "equal");
    const [one, two] = [lin(p.one.a, p.one.b), lin(p.two.a, p.two.b)];
    const steep = qa === "LL";
    const good = sameSide ? "The angles are supplementary, so their measures should add to 180°." : "The angles are congruent, so their measures should be set equal.";
    const work = sameSide ? `${one} = ${two}` : `(${one}) + (${two}) = 180`;
    const slip = sameSide ? (p.two.b - p.one.b) / (p.one.a - p.two.a) : (180 - p.one.b - p.two.b) / (p.one.a + p.two.a);
    const name = sameSide ? "same-side interior angles" : "alternate interior angles";
    return {
      prompt: `Lines $${m}$ and $${n}$ are parallel. A student wrote $${work}$ and got $x = ${slip}$. What is the student's mistake?`,
      visual: clearFigure(() => linesFigure({ ...l, slant: steep ? p.m1 : 180 - p.m1, marked: [0, 1], angles: [{ ...spot(0, 0, qa), label: `(${one.replace(/-/g, "−")})°` }, { ...spot(1, 0, qb), label: `(${two.replace(/-/g, "−")})°` }], ...smallTurn(rng) })),
      answer: { k: "choice", choices: [
        { text: good, right: true },
        { text: "The angles are supplementary, so their measures should add to 90°.", tag: "supplementary_vs_complementary", why: "Supplementary angles add to 180°. Complementary angles add to 90°." },
        { text: "The equation is right, but the student solved it incorrectly.", tag: "solving_blamed", why: `The student's $x$ does solve the equation that was written. The mistake is in the equation itself.` },
        { text: "The lines are parallel, so no equation can be written.", tag: "parallel_not_checked", why: "Parallel lines are the reason you can compare these angles, so you can write an equation." }
      ] },
      hints: ["Name the pair of labeled angles first.", `These are ${name}. For parallel lines, are they congruent or supplementary?`],
      steps: solvePair(p, `The angles $${degTex(p.one.a, p.one.b)}$ and $${degTex(p.two.a, p.two.b)}$ are ${name}. ${good}`)
    };
  }
};
