/** Unit 9 generators: circles, arcs & sectors, solids & scaling, and the Hard Module 2 triage capstone. */
import { Rational } from "@vdm/math-kernel";
import { R, choiceIntegrity, faded, fits, lin, metaOf, numeric, rs, sample, tex, type Draft, type SkillGen, type Step } from "./kit.ts";
import { fracEq, sg, st, worked, ws } from "./kit2.ts";
import { u9s4Full } from "./capstone.ts";

const sq = (v: string, h: number) => (h === 0 ? `${v}^2` : `(${v} ${sg(-h)})^2`);

/* ---------- U9.S1 · circle equations ---------- */

export const u9s1: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["radius", "center", "point", "general"] as const);
        const h = rng.int(-9, 9);
        const k = rng.int(-9, 9);
        const r = rng.int(2, 12);
        if (variant === "radius") {
          return { stem: `The equation of a circle in the $xy$-plane is $${sq("x", h)} + ${sq("y", k)} = ${r * r}$. What is the radius of the circle?`, variant, band: 2, spr: true, answer: String(r), steps: [
            st("In $(x - h)^2 + (y - k)^2 = r^2$, the right side is $r^2$.", `r^2 = ${r * r}`),
            st("Take the square root. A radius is positive.", `r = \\sqrt{${r * r}} = ${r}`)
          ], hints: ["The standard form is $(x - h)^2 + (y - k)^2 = r^2$.", `Match the right sides: $r^2 = ${r * r}$. What do you do to find $r$?`], traps: [{ tag: "circle_radius_not_squared", match: String(r * r), feedback: "The right side is $r^2$; take the square root." }], params: { variant, h, k, r2: r * r } };
        }
        if (variant === "center") {
          const hh = rng.nonZeroInt(-9, 9);
          const kk = rng.nonZeroInt(-9, 9);
          const askX = rng.next() < 0.5;
          const ans = askX ? hh : kk;
          return { stem: `The equation of a circle in the $xy$-plane is $${sq("x", hh)} + ${sq("y", kk)} = ${r * r}$. What is the ${askX ? "$x$" : "$y$"}-coordinate of the center of the circle?`, variant, band: 3, spr: true, answer: String(ans), steps: [
            st("At the center both squared parts are 0.", `x ${sg(-hh)} = 0 \\Rightarrow x = ${hh},\\quad y ${sg(-kk)} = 0 \\Rightarrow y = ${kk}`),
            st(`The center is $(${hh}, ${kk})$. The question asks for the ${askX ? "$x$" : "$y$"}-coordinate.`, `${askX ? "x" : "y"} = ${ans}`)
          ], fadedSteps: faded([
            // The worked solution finds both coordinates in one line, which would leave the student nothing to do.
            st("At the center both squared parts are 0.", `x ${sg(-hh)} = 0,\\quad y ${sg(-kk)} = 0`),
            st(`Solve. The question asks for the ${askX ? "$x$" : "$y$"}-coordinate.`, `x = ${hh},\\quad y = ${kk}`)
          ]), hints: ["The center is $(h, k)$, the numbers subtracted in the squares.", askX ? `At the center, the squared part with $x$ is 0. Solve $x ${sg(-hh)} = 0$.` : `At the center, the squared part with $y$ is 0. Solve $y ${sg(-kk)} = 0$.`], traps: [{ tag: "circle_center_sign_flip", match: String(-ans), feedback: "$(x - h)$ has center coordinate $+h$." }], params: { variant, hh, kk, askX } };
        }
        if (variant === "point") {
          const a = h + rng.int(1, 6);
          const b = k + rng.int(1, 6);
          const r2 = (a - h) ** 2 + (b - k) ** 2;
          if (!fits(String(r2))) return null;
          const steps = [
            st(`The point is on the circle, so substitute $x = ${a}$ and $y = ${b}$.`, `c = ${h === 0 ? a : `(${a} ${sg(-h)})`}^2 + ${k === 0 ? b : `(${b} ${sg(-k)})`}^2`),
            st("Work out each square, and add.", `c = ${a - h}^2 + ${b - k}^2 = ${(a - h) ** 2} + ${(b - k) ** 2} = ${r2}`)
          ];
          return { stem: `A circle in the $xy$-plane has center $(${h}, ${k})$ and passes through the point $(${a}, ${b})$. The equation of the circle is $${sq("x", h)} + ${sq("y", k)} = c$. What is the value of $c$?`, variant, band: 4, spr: true, answer: String(r2), steps, fadedSteps: faded(steps), hints: ["$c$ is $r^2$.", `The point $(${a}, ${b})$ is on the circle, so it makes the equation true. Put ${a} in for $x$ and ${b} in for $y$.`], traps: [{ tag: "circle_radius_not_squared", match: String(Math.round(Math.sqrt(r2))), feedback: "$c$ is the square of the radius." }].filter((t) => Number(t.match) !== r2 && Number(t.match) ** 2 !== r2 ? true : false), params: { variant, h, k, a, b } };
        }
        const hh = rng.int(1, 6);
        const kk = rng.int(1, 6);
        const rr = rng.int(2, 8);
        const D = -2 * hh;
        const E = -2 * kk;
        const F = hh * hh + kk * kk - rr * rr;
        const steps = [
          st("Group the terms, and move the constant to the other side.", `(x^2 ${sg(D)}x) + (y^2 ${sg(E)}y) = ${-F}`),
          st(`Half of ${D} is ${-hh}, and its square is ${hh * hh}. Half of ${E} is ${-kk}, and its square is ${kk * kk}. Add both squares to both sides.`, `(x^2 ${sg(D)}x + ${hh * hh}) + (y^2 ${sg(E)}y + ${kk * kk}) = ${-F} + ${hh * hh} + ${kk * kk}`),
          st("Write each group as a square.", `${sq("x", hh)} + ${sq("y", kk)} = ${rr * rr}`),
          st("The right side is $r^2$, so take the square root.", `r = \\sqrt{${rr * rr}} = ${rr}`)
        ];
        return { stem: `The equation $x^2 + y^2 ${sg(D)}x ${sg(E)}y${F === 0 ? "" : ` ${sg(F)}`} = 0$ defines a circle in the $xy$-plane. What is the radius of the circle?`, variant: "general", band: 6, spr: true, answer: String(rr), steps, fadedSteps: faded(steps), hints: ["Group the $x$ terms and the $y$ terms, then complete each square.", `Write $(x^2 ${sg(D)}x) + (y^2 ${sg(E)}y) = ${-F}$. Half of ${D} is ${-hh}, and $(${-hh})^2 = ${hh * hh}$. Add that to both sides, and do the same for $y$.`], traps: [{ tag: "circle_radius_not_squared", match: String(rr * rr), feedback: "After completing the square the right side is $r^2$." }], params: { variant: "general", D, E, F } };
      },
      () => ({ stem: "The equation of a circle in the $xy$-plane is $(x - 2)^2 + (y + 1)^2 = 25$. What is the radius of the circle?", variant: "radius", band: 2, spr: true, answer: "5", ...worked([st("The right side of the equation is $r^2$.", "r^2 = 25"), st("Take the square root.", "r = \\sqrt{25} = 5")]), hints: ["What does the right side of the equation stand for?", "The right side, 25, is $r^2$."], params: { variant: "radius", h: 2, k: -1, r2: 25 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const a = Number(p.answer.canonical);
    if (m.variant === "radius") return a * a === q.r2;
    if (m.variant === "center") return a === (q.askX ? q.hh : q.kk);
    if (m.variant === "point") return a === (q.a - q.h) ** 2 + (q.b - q.k) ** 2;
    // x^2 + y^2 + Dx + Ey + F = 0: r^2 = (D/2)^2 + (E/2)^2 - F
    return Rational.of(q.D * q.D + q.E * q.E, 4).sub(q.F).eq(a * a);
  }
};

/* ---------- U9.S2 · arcs, sectors, angles ---------- */

const piLatex = (r: Rational): string => (r.d === 1n ? (r.n === 1n ? "\\pi" : `${r.n}\\pi`) : `\\frac{${r.n === 1n ? "" : r.n}\\pi}{${r.d}}`);
const parsePi = (s: string): Rational | null => {
  const m = /^(?:\\frac\{(\d*)\\pi\}\{(\d+)\}|(\d*)\\pi)$/.exec(s);
  if (!m) return null;
  if (m[2] !== undefined) return Rational.of(m[1] === "" ? 1 : Number(m[1]), Number(m[2]));
  return Rational.of(m[3] === "" ? 1 : Number(m[3]));
};

export const u9s2: SkillGen = {
  make(rng) {
    const variant = rng.pick(["arc", "sector", "inscribed"] as const);
    if (variant === "inscribed") {
      const x = rng.int(15, 80);
      return { stem: `In a circle with center $O$, points $A$, $B$ and $C$ lie on the circle. Inscribed angle $\\angle ACB$ measures $${x}^\\circ$. What is the measure, in degrees, of central angle $\\angle AOB$ that intercepts the same arc?`, variant, band: 4, answer: String(2 * x), choices: numeric(R(2 * x), [[x, "inscribed_vs_central_half", "A central angle is twice the inscribed angle on the same arc."], ...(x % 2 === 0 ? [[x / 2, "+inscribed_vs_central_half", "A central angle is twice, not half, the inscribed angle."] as [number, string, string]] : []), [180 - x, "+inscribed_vs_central_half", "The two angles do not add to $180^\\circ$. The central angle equals twice the inscribed angle."], [360 - 2 * x, "+minor_major_arc_mixup", "This is the rest of the circle, outside arc $AB$."], [90 - x, "+wrong_target_quantity", "This is $\\angle OAB$, an angle in triangle $OAB$."]]), steps: [
        st("An inscribed angle is half of its arc, so double it to find arc $AB$.", `2(${x}) = ${2 * x}`),
        st("A central angle has the same measure as its arc.", `\\angle AOB = ${2 * x}^\\circ`)
      ], hints: ["Which angle has its vertex at the center?", `Both angles intercept arc $AB$. The inscribed angle, $${x}^\\circ$, is half of that arc.`], params: { variant, x } };
    }
    const r = rng.int(2, 12);
    const th = rng.pick([30, 40, 45, 60, 72, 90, 120, 135, 150, 180, 210, 240, 270]);
    const mk = (v: Rational, tag: string | null, fb: string) => ({ latex: piLatex(v), tag, fb });
    if (variant === "arc") {
      const key = Rational.of(th * r, 180);
      return { stem: `A circle has radius ${r}. A central angle of $${th}^\\circ$ intercepts an arc. What is the length of the arc?`, variant, band: 3, answer: piLatex(key), choices: { key: mk(key, null, ""), wrong: [mk(Rational.of(th * r * r, 360), "+circle_formula_mixup", "That is the sector's area formula; use $\\frac{\\theta}{360}\\cdot 2\\pi r$."), mk(Rational.of(th * r, 360), "+circle_formula_mixup", "Arc length is $\\frac{\\theta}{360}$ of the circumference $2\\pi r$."), mk(Rational.of(th * r, 90), "+diameter_used_as_radius", "This uses the diameter in place of the radius."), mk(Rational.of(2 * r, 1), "+circle_formula_mixup", "That is the whole circumference. The arc is only part of it."), mk(Rational.of(th * r * r, 90), "+diameter_used_as_radius", "This uses the area formula, with the diameter in place of the radius.")] }, steps: [
        st("Find the fraction of the circle that the angle covers.", fracEq(th, 360)),
        st("Find the whole circumference.", `2\\pi(${r}) = ${2 * r}\\pi`),
        st("Multiply the circumference by the fraction.", `${tex(Rational.of(th, 360))}\\cdot ${2 * r}\\pi = ${piLatex(key)}`)
      ], hints: ["What fraction of the circle does the angle cover?", `The angle covers $\\frac{${th}}{360}$ of the circle. The whole circumference is $2\\pi(${r})$.`], params: { variant, r, th } };
    }
    const key = Rational.of(th * r * r, 360);
    return { stem: `A circle has radius ${r}. What is the area of a sector with a central angle of $${th}^\\circ$?`, variant, band: 3, answer: piLatex(key), choices: { key: mk(key, null, ""), wrong: [mk(Rational.of(th * r, 180), "+circle_formula_mixup", "That is the arc length; use $\\frac{\\theta}{360}\\cdot\\pi r^2$."), mk(Rational.of(th * r * r, 180), "+circle_formula_mixup", "Use $\\frac{\\theta}{360}$ of the full area $\\pi r^2$."), mk(Rational.of(th * r, 360), "+circle_formula_mixup", "Square the radius for area."), mk(Rational.of(r * r, 1), "+circle_formula_mixup", "That is the area of the whole circle. The sector is only part of it."), mk(Rational.of(th * r * r, 90), "+diameter_used_as_radius", "This uses the diameter in place of the radius.")] }, steps: [
      st("Find the fraction of the circle that the sector covers.", fracEq(th, 360)),
      st("Find the area of the whole circle.", `\\pi(${r})^2 = ${r * r}\\pi`),
      st("Multiply the area by the fraction.", `${tex(Rational.of(th, 360))}\\cdot ${r * r}\\pi = ${piLatex(key)}`)
    ], hints: ["Area uses the radius squared.", `The sector is $\\frac{${th}}{360}$ of the circle. The whole area is $\\pi(${r})^2$.`], params: { variant, r, th } };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (!choiceIntegrity(p)) return false;
    if (m.variant === "inscribed") return p.choices?.find((c) => c.isCorrect)?.latex === String(2 * q.x);
    const expect = m.variant === "arc" ? Rational.of(q.th * q.r, 180) : Rational.of(q.th * q.r * q.r, 360);
    let n = 0;
    for (const c of p.choices ?? []) {
      const v = parsePi(c.latex ?? "");
      const ok = !!v && v.eq(expect);
      if (ok) n++;
      if (ok !== c.isCorrect) return false;
    }
    return n === 1;
  }
};

/* ---------- U9.S3 · area, volume & scaling (word, faded) ---------- */

export const u9s3: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["cone", "slant", "scale", "cyl"] as const);
        if (variant === "cone") {
          const r = rng.int(2, 6);
          const h = rng.int(2, 12);
          const V = (r * r * h) / 3;
          if (!Number.isInteger(V)) return null;
          const steps = [
            st("Use the cone formula from the reference sheet.", `V = \\frac{1}{3}\\pi r^2 h`),
            st("Substitute the volume and the radius.", `${V}\\pi = \\frac{1}{3}\\pi (${r})^2 h`),
            st("Divide both sides by $\\pi$, and multiply both sides by 3.", `${3 * V} = ${r * r}h`),
            st(`Divide both sides by ${r * r}.`, `h = \\frac{${3 * V}}{${r * r}} = ${h}`)
          ];
          return { stem: `A right cone has a radius of ${r} units and a volume of $${V}\\pi$ cubic units. What is the height of the cone, in units?`, variant, band: 4, spr: true, answer: String(h), steps, fadedSteps: faded(steps), hints: ["The volume formula for a cone is on the reference sheet.", `Substitute what you know into $V = \\frac{1}{3}\\pi r^2 h$: $${V}\\pi = \\frac{1}{3}\\pi(${r})^2 h$.`], traps: [{ tag: "cone_forgot_one_third", match: rs(Rational.of(V, r * r)), feedback: "A cone is one third of the cylinder with the same base and height." }].filter((t) => t.match !== String(h) && fits(t.match)), wordScaffold: ws({ target: "the height of the cone", units: "units", clues: [[`radius ${r}`, "given", String(r)], [`volume $${V}\\pi$`, "given", String(V)]], good: "$h$ = the height", bad: "$h$ = the slant height", anchorQ: "What is the formula for the volume of a cone?", anchorA: "$V = \\frac{1}{3}\\pi r^2 h$", trans: [["volume of the cone", `${V}\\pi = \\frac{1}{3}\\pi (${r})^2 h`]], canon: `3*${V}/${r}^2`, latex: `h = \\frac{3\\cdot ${V}}{${r}^2}` }), params: { variant, r, V } };
        }
        if (variant === "slant") {
          const [a, b, c] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]) as [number, number, number];
          // base side 2a, height b -> slant c
          const steps = [
            st("Half the base side is one leg of the right triangle.", `${2 * a} \\div 2 = ${a}`),
            st("The height is the other leg, and the slant height $s$ is the hypotenuse.", `s^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}`),
            st("Take the square root.", `s = \\sqrt{${c * c}} = ${c}`)
          ];
          return { stem: `A right square pyramid has a base with side length ${2 * a} and a height of ${b}. What is the slant height of the pyramid, measured from the apex to the midpoint of a base edge?`, variant, band: 5, spr: true, answer: String(c), steps, fadedSteps: faded(steps), hints: ["Draw the right triangle formed by the height, half the base and the slant height.", `One leg is half the base side, $${2 * a} \\div 2$. The other leg is the height, ${b}.`], traps: [{ tag: "pyramid_height_vs_slant", match: String(b), feedback: "That is the vertical height; the slant height is longer." }], wordScaffold: ws({ target: "the slant height", units: "units", clues: [[`base side ${2 * a}`, "given", String(2 * a)], [`height ${b}`, "given", String(b)]], good: "$s$ = the slant height", bad: "$s$ = the vertical height", anchorQ: "What is half the base side?", anchorA: String(a), trans: [["half base", String(a)], ["Pythagorean theorem", `${a}^2+${b}^2=s^2`]], canon: `sqrt(${a}^2+${b}^2)`, latex: `s = \\sqrt{${a}^2 + ${b}^2}` }), params: { variant, a, b, c } };
        }
        if (variant === "scale") {
          const k = rng.pick([2, 3, 4]);
          const V = rng.int(2, 12);
          const ans = V * k ** 3;
          if (!fits(String(ans))) return null;
          const steps = [
            st(`Length, width and height are each multiplied by ${k}, so the volume is multiplied by ${k} three times.`, `${k}^3 = ${k}\\cdot ${k}\\cdot ${k} = ${k ** 3}`),
            st("Multiply the small volume by that number.", `${V}\\cdot ${k ** 3} = ${ans}`)
          ];
          return { stem: `A small box has a volume of ${V} cubic inches. A larger box is geometrically similar, and each of its dimensions is ${k} times the corresponding dimension of the small box. What is the volume, in cubic inches, of the larger box?`, variant, band: 5, spr: true, answer: String(ans), steps, fadedSteps: faded(steps), hints: ["Volume scales with the cube of the length ratio.", `Volume is length times width times height, and each one is ${k} times as long. So multiply by ${k} three times.`], traps: [{ tag: "scale_vol_forgot_cube", match: String(V * k * k), feedback: "Volume scales by the cube of the ratio, not the square." }, { tag: "scale_vol_forgot_cube", match: String(V * k), feedback: "Volume scales by the cube of the ratio." }].filter((t) => fits(t.match)), wordScaffold: ws({ target: "the volume of the larger box", units: "cubic inches", clues: [[`${V} cubic inches`, "small volume", String(V)], [`dimensions ${k} times`, "length ratio", String(k)]], good: "$V$ = volume of the larger box", bad: "$V$ = volume of the small box", anchorQ: "By what factor do the dimensions grow?", anchorA: String(k), trans: [["length ratio", String(k)], ["volume ratio", `${k}^3`]], canon: `${V}*${k}^3`, latex: `${V}\\cdot ${k}^3` }), params: { variant, V, k } };
        }
        const d = rng.pick([4, 6, 8, 10, 12]);
        const h = rng.int(2, 9);
        const r = d / 2;
        const V = r * r * h;
        const steps = [
          st("The radius is half the diameter.", `r = ${d} \\div 2 = ${r}`),
          st("Substitute into the cylinder formula.", `V = \\pi r^2 h = \\pi(${r})^2(${h})`),
          st("Multiply. The number in front of $\\pi$ is $k$.", `k = ${r * r}\\cdot ${h} = ${V}`)
        ];
        return { stem: `A cylinder has a diameter of ${d} units and a height of ${h} units. Its volume is $k\\pi$ cubic units. What is the value of $k$?`, variant, band: 3, spr: true, answer: String(V), steps, fadedSteps: faded(steps), hints: ["The formula needs the radius.", `The radius is $${d} \\div 2$. Put it and the height, ${h}, into $V = \\pi r^2 h$.`], traps: [{ tag: "diameter_used_as_radius", match: String(d * d * h), feedback: "Use half the diameter as the radius." }].filter((t) => fits(t.match)), wordScaffold: ws({ target: "the coefficient $k$ of $\\pi$ in the volume", units: "cubic units", clues: [[`diameter ${d}`, "given", String(d)], [`height ${h}`, "given", String(h)]], good: "$r$ = half the diameter", bad: "$r$ = the diameter", anchorQ: "What is the radius?", anchorA: String(r), trans: [["radius", String(r)], ["volume", `\\pi (${r})^2(${h})`]], canon: `${r}^2*${h}`, latex: `${r}^2\\cdot ${h}` }), params: { variant, d, h } };
      },
      () => ({ stem: "A cylinder has a diameter of 6 units and a height of 4 units. Its volume is $k\\pi$ cubic units. What is the value of $k$?", variant: "cyl", band: 3, spr: true, answer: "36", ...worked([st("Find the radius.", "r = \\frac{6}{2} = 3"), st("Find the volume.", "V = \\pi(3)^2(4) = 9(4)\\pi = 36\\pi"), st("Read the number in front of $\\pi$.", "k = 36")]), hints: ["The formula uses the radius, not the diameter.", "The radius is half of 6. Put it and the height, 4, into $V = \\pi r^2 h$."], wordScaffold: ws({ target: "the coefficient k", clues: [["diameter 6", "given", "6"]], good: "$r$ = half the diameter", bad: "$r$ = the diameter", anchorQ: "Radius?", anchorA: "3", trans: [["radius", "3"]], canon: "3^2*4", latex: "3^2\\cdot 4" }), params: { variant: "cyl", d: 6, h: 4 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const a = Rational.parse(p.answer.canonical);
    if (m.variant === "cone") return Rational.of(q.r * q.r).mul(a).div(3).eq(q.V) && a.d === 1n;
    if (m.variant === "slant") return a.n * a.n === BigInt(q.a * q.a + q.b * q.b) && a.d === 1n;
    if (m.variant === "scale") return a.eq(q.V * q.k * q.k * q.k);
    return a.eq(Rational.of((q.d * q.d * q.h), 4));
  }
};

/* ---------- U9.S4 · Hard Module 2 synthesis: triage capstone (the strategy questions; `u9s4` mixes in full problems) ---------- */

const COMPLETE = "Complete the square (or graph the implicit circle in Desmos)";
const REFSHEET = "Use the reference sheet formula, then keep $\\pi$ exact";
const MODE = "Check the Desmos angle mode before any trig step";
const PROPORTION = "Set up a proportion between matching parts of similar figures";
const FLAG = "Flag it, skip it, and return with the time left";
const bestCapstone = (f: { circleGeneral: boolean; solid: boolean; trig: boolean; similar: boolean; timeSink: boolean }): string => f.timeSink ? FLAG : f.circleGeneral ? COMPLETE : f.trig ? MODE : f.solid ? REFSHEET : f.similar ? PROPORTION : FLAG;

export const u9s4Strategy: SkillGen = {
  make(rng) {
    const kind = rng.pick(["circle", "solid", "trig", "similar", "sink"] as const);
    const n = rng.int(2, 9);
    const m = rng.int(2, 9);
    const stems: Record<typeof kind, string> = {
      circle: `The equation $x^2 + y^2 ${sg(-2 * n)}x ${sg(2 * m)}y = ${n * n + m * m}$ defines a circle. What is its radius? Which approach should you start with?`,
      solid: `A cone with radius ${n} and height ${m} is filled with water. What is the volume of water, in terms of $\\pi$? Which approach should you start with?`,
      trig: `In a right triangle, $\\sin(${n * 5}^\\circ) = \\frac{${m}}{x}$. What is $x$? Which approach should you start with?`,
      similar: `Triangle $ABC$ is similar to triangle $DEF$, with $AB = ${n}$ and $DE = ${n + m}$. If $BC = ${m + 3}$, what is $EF$? Which approach should you start with?`,
      sink: `A multi-step question combines a circle, a system of two quadratics and a rational function, and you have used ${35 - n} of the 35 minutes in this module with ${n + m} questions left. What is the best next move?`
    };
    const looks: Record<typeof kind, string> = {
      circle: `The terms $-${2 * n}x$ and $${2 * m}y$ hide the center. What could you do with half of ${2 * n} and half of ${2 * m}?`,
      solid: `The radius is ${n}, the height is ${m}, and the answer stays in terms of $\\pi$. Where is the volume formula given to you on the test?`,
      trig: `You will need the value of $\\sin(${n * 5}^\\circ)$. What could make Desmos give the wrong value?`,
      similar: `$AB = ${n}$ matches $DE = ${n + m}$. Which side matches $BC = ${m + 3}$?`,
      sink: `You have ${n} minutes left for ${n + m} questions. How much time is that for each one?`
    };
    const whys: Record<typeof kind, Step[]> = {
      circle: [st(`The radius shows only when the equation is in standard form. Half of ${2 * n} is ${n}, and half of ${2 * m} is ${m}, so add $${n * n} + ${m * m}$ to both sides.`, `(x - ${n})^2 + (y + ${m})^2 = ${2 * (n * n + m * m)} \\Rightarrow r = \\sqrt{${2 * (n * n + m * m)}}`)],
      solid: [st("The cone formula is on the reference sheet, so you only substitute. The question asks for an answer in terms of $\\pi$, so don't round.", `V = \\frac{1}{3}\\pi(${n})^2(${m}) = ${piLatex(Rational.of(n * n * m, 3))}`)],
      trig: [
        st("Solving for $x$ takes one step, and then you need the sine value.", `x = \\frac{${m}}{\\sin(${n * 5}^\\circ)} \\approx ${(m / Math.sin((n * Math.PI) / 36)).toFixed(2)}`),
        st(`The angle is in degrees. In radian mode, Desmos would read ${n * 5} as ${n * 5} radians and give a wrong value, so check the mode first.`)
      ],
      similar: [st("$AB$ matches $DE$, and $BC$ matches $EF$. One proportion gives the answer.", `\\frac{${n}}{${n + m}} = \\frac{${m + 3}}{EF} \\Rightarrow EF = \\frac{${m + 3}\\cdot ${n + m}}{${n}} = ${tex(Rational.of((m + 3) * (n + m), n))}`)],
      sink: [
        st(`Find the time left: $35 - ${35 - n} = ${n}$ minutes for ${n + m} questions.`, `${n} \\div ${n + m} \\approx ${(n / (n + m)).toFixed(2)}\\text{ minutes each}`),
        st("A question with several hard parts would use the time that easier questions need. Every question is worth answering, so do the quick ones first.")
      ]
    };
    const f = { circleGeneral: kind === "circle", solid: kind === "solid", trig: kind === "trig", similar: kind === "similar", timeSink: kind === "sink" };
    const key = bestCapstone(f);
    const pool = [COMPLETE, REFSHEET, MODE, PROPORTION, FLAG].filter((s) => s !== key);
    return { stem: stems[kind], variant: kind, band: 6, answer: key, choices: { key: { label: key }, wrong: pool.map((label) => ({ label, tag: label === MODE && kind !== "trig" ? "strategy_method_mismatch" : label === COMPLETE && kind === "sink" ? "desmos_time_sink_m1" : "+strategy_method_mismatch", fb: "A faster, safer first move exists for this question." })) }, steps: [
      ...whys[kind],
      st(`Best first move: ${key}.`)
    ], hints: ["Name the content, the Desmos risk, and the time cost.", looks[kind]], params: { kind, ...f }, refresherId: "REF.DESMOS_HACKS" };
  },
  verify(p) {
    const q = metaOf(p).params;
    return p.choices?.find((c) => c.isCorrect)?.label === bestCapstone(q as { circleGeneral: boolean; solid: boolean; trig: boolean; similar: boolean; timeSink: boolean }) && choiceIntegrity(p);
  }
};

/** Practice: about two full problems for every strategy question. Phone drills keep the short strategy questions. */
export const u9s4: SkillGen = {
  make: (rng, surface) => (surface !== "drill" && rng.int(1, 3) > 1 ? u9s4Full : u9s4Strategy).make(rng, surface),
  verify: (p) => (p.variant?.startsWith("math-") ? u9s4Full : u9s4Strategy).verify(p)
};
void lin;
