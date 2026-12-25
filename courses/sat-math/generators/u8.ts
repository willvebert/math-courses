/** Unit 8 generators: angles, similarity, right triangles, trigonometry and radians. */
import { Rational } from "@vdm/math-kernel";
import { co, R, choiceIntegrity, faded, fits, gcd, metaOf, numeric, rs, sample, type Draft, type SkillGen } from "./kit.ts";
import { div, sg, st, undo, worked } from "./kit2.ts";

/* ---------- U8.S1 · angles ---------- */

export const u8s1: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["triangle", "alt", "supp", "polygon"] as const);
        if (variant === "triangle") {
          const [a, b] = [rng.int(20, 90), rng.int(20, 90)];
          const ans = 180 - a - b;
          if (ans < 15) return null;
          return { stem: `In triangle $ABC$, the measure of angle $A$ is $${a}^\\circ$ and the measure of angle $B$ is $${b}^\\circ$. What is the measure, in degrees, of angle $C$?`, variant, band: 1, spr: true, answer: String(ans), steps: [
            st("Add the two known angles.", `${a} + ${b} = ${a + b}`),
            st("The angles of a triangle add to $180^\\circ$, so subtract.", `180 - ${a + b} = ${ans}`)
          ], hints: ["A triangle's angles add to 180.", `Add the two angles you know: $${a} + ${b}$. How many degrees are left out of 180?`], traps: [], params: { variant, a, b } };
        }
        if (variant === "polygon") {
          const n = rng.int(5, 12);
          const ans = (180 * (n - 2)) / n;
          if (!Number.isInteger(ans)) return null;
          return { stem: `Each interior angle of a regular polygon with ${n} sides has the same measure. What is the measure, in degrees, of one interior angle?`, variant, band: 3, spr: true, answer: String(ans), steps: [
            st(`Diagonals from one corner split the polygon into $${n} - 2 = ${n - 2}$ triangles. Multiply to find the total of the angles.`, `180(${n} - 2) = 180(${n - 2}) = ${180 * (n - 2)}`),
            st(`The ${n} angles are equal, so divide.`, `${180 * (n - 2)} \\div ${n} = ${ans}`)
          ], hints: ["First find the total of the interior angles.", `Diagonals from one corner split this polygon into $${n} - 2$ triangles, and each triangle has $180^\\circ$.`], traps: [{ tag: "wrong_target_quantity", match: String(180 * (n - 2)), feedback: "That is the sum of all interior angles; divide by $n$." }], params: { variant, n } };
        }
        const ca = rng.int(2, 5);
        const cb = rng.int(1, 4);
        const x = rng.int(8, 30);
        const da = ca * x + rng.int(-20, 20);
        if (variant === "alt") {
          // alternate interior: ca x + k1 = cb' x + k2
          const cc = rng.int(1, 4);
          if (cc === ca) return null;
          const k1 = rng.nonZeroInt(-15, 15);
          const k2 = ca * x + k1 - cc * x;
          const ang = ca * x + k1;
          if (ang < 10 || ang > 170 || k2 === 0) return null;
          return {
            stem: `Lines $\\ell$ and $m$ are parallel and are cut by a transversal. Two alternate interior angles measure $(${ca}x ${sg(k1)})^\\circ$ and $(${co(cc)} ${sg(k2)})^\\circ$. What is the measure, in degrees, of each angle?`,
            variant,
            band: 3,
            spr: true,
            answer: String(ang),
            steps: [
              st("Alternate interior angles are equal.", `${ca}x ${sg(k1)} = ${co(cc)} ${sg(k2)}`),
              st("Collect the $x$ terms on one side and the numbers on the other.", `${co(ca - cc)} = ${k2 - k1}`),
              ...div(ca - cc, k2 - k1),
              st("Substitute into one expression to find the angle. The other one checks.", `${ca}(${x}) ${sg(k1)} = ${ang},\\quad ${cc === 1 ? x : `${cc}(${x})`} ${sg(k2)} = ${ang}`)
            ],
            hints: ["Set the two expressions equal, then substitute back.", `Alternate interior angles are equal, so write $${ca}x ${sg(k1)} = ${co(cc)} ${sg(k2)}$ and solve for $x$.`],
            traps: [{ tag: "wrong_target_quantity", match: String(x), feedback: "That is $x$; the question asks for the angle measure." }].filter((t) => fits(t.match) && Number(t.match) !== ang),
            params: { variant, ca, k1, cc, k2 }
          };
        }
        void cb;
        const cc = rng.int(1, 4);
        const k1 = rng.nonZeroInt(-10, 10);
        const k2 = 180 - (ca + cc) * x - k1;
        const ang = ca * x + k1;
        if (ang < 10 || ang > 170 || cc * x + k2 < 10 || k2 === 0) return null;
        return {
          stem: `Two angles form a linear pair and measure $(${ca}x ${sg(k1)})^\\circ$ and $(${co(cc)} ${sg(k2)})^\\circ$. What is the measure, in degrees, of the first angle?`,
          variant,
          band: 3,
          spr: true,
          answer: String(ang),
          steps: [
            st("The angles in a linear pair add to $180^\\circ$.", `(${ca}x ${sg(k1)}) + (${co(cc)} ${sg(k2)}) = 180`),
            st("Combine like terms.", `${ca + cc}x${k1 + k2 === 0 ? "" : ` ${sg(k1 + k2)}`} = 180`),
            ...(k1 + k2 === 0 ? [] : [st(`${undo(k1 + k2)}.`, `${ca + cc}x = ${180 - k1 - k2}`)]),
            ...div(ca + cc, 180 - k1 - k2),
            st("Substitute to find the first angle.", `${ca}(${x}) ${sg(k1)} = ${ang}`)
          ],
          hints: ["Supplementary angles add to 180.", `Write $(${ca}x ${sg(k1)}) + (${co(cc)} ${sg(k2)}) = 180$. Then combine like terms.`],
          traps: [{ tag: "wrong_target_quantity", match: String(x), feedback: "That is $x$; the question asks for the angle." }].filter((t) => fits(t.match) && Number(t.match) !== ang),
          params: { variant, ca, k1, cc, k2 }
        };
      },
      () => ({ stem: "In triangle $ABC$, the measure of angle $A$ is $50^\\circ$ and the measure of angle $B$ is $60^\\circ$. What is the measure, in degrees, of angle $C$?", variant: "triangle", band: 1, spr: true, answer: "70", steps: [st("Add the known angles.", "50 + 60 = 110"), st("Subtract from 180.", "180 - 110 = 70")], hints: ["What do the angles of a triangle add to?", "Add the two angles you know: $50 + 60$. Then subtract from 180."], params: { variant: "triangle", a: 50, b: 60 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const a = Number(p.answer.canonical);
    if (m.variant === "triangle") return q.a + q.b + a === 180;
    if (m.variant === "polygon") return a * q.n === 180 * (q.n - 2);
    for (let x = 1; x <= 90; x++) {
      const A = q.ca * x + q.k1;
      const B = q.cc * x + q.k2;
      if (m.variant === "alt" ? A === B : A + B === 180) return A === a;
    }
    return false;
  }
};

/* ---------- U8.S2 · similarity & area scaling ---------- */

export const u8s2: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["side", "area", "altitude"] as const);
        if (variant === "side") {
          const [p, q] = [rng.int(2, 6), rng.int(2, 6)];
          if (p === q) return null;
          const k = rng.int(2, 6);
          const ans = (rng.int(2, 9) * k * q) / p;
          const known = (ans * p) / q;
          if (!Number.isInteger(ans) || !Number.isInteger(known)) return null;
          const steps = [
            st("Corresponding sides of similar triangles are proportional.", `\\frac{AB}{DE} = \\frac{AC}{DF} \\Rightarrow \\frac{${p}}{${q}} = \\frac{${known}}{x}`),
            st("Cross-multiply.", `${p}x = ${q}\\cdot ${known} = ${q * known}`),
            ...div(p, q * known)
          ];
          return { stem: `Triangle $ABC$ is similar to triangle $DEF$, where $AB$ corresponds to $DE$ and $AC$ corresponds to $DF$. $AB = ${p}$, $DE = ${q}$ and $AC = ${known}$. What is the length of $DF$?`, variant, band: 3, spr: true, answer: String(ans), steps, fadedSteps: faded(steps), hints: ["Match corresponding sides in the same order.", `$AB$ matches $DE$, and $AC$ matches $DF$, so write $\\frac{${p}}{${q}} = \\frac{${known}}{x}$.`], traps: [{ tag: "scale_area_forgot_square", match: String(known + (q - p)), feedback: "Similar figures scale by a ratio, not by adding a constant." }].filter((t) => fits(t.match) && Number(t.match) !== ans), params: { variant, p, q, known } };
        }
        if (variant === "area") {
          const a1 = rng.pick([2, 3, 4, 5]);
          const k = rng.pick([2, 3, 4]);
          const A = rng.int(2, 15);
          const ans = A * k * k;
          if (!fits(String(ans))) return null;
          const steps = [
            st("Divide the matching sides to find the side ratio.", `${a1 * k} \\div ${a1} = ${k}`),
            st("Areas scale by the square of that ratio.", `${k}^2 = ${k * k}`),
            st("Multiply the smaller area by it.", `${A}\\cdot ${k * k} = ${ans}`)
          ];
          return { stem: `Two similar triangles have corresponding sides of lengths ${a1} and ${a1 * k}. The smaller triangle has an area of ${A} square units. What is the area, in square units, of the larger triangle?`, variant, band: 4, spr: true, answer: String(ans), steps, fadedSteps: faded(steps), hints: ["Areas scale by the square of the side ratio.", `First find the side ratio: $${a1 * k} \\div ${a1}$. Then square it.`], traps: [{ tag: "scale_area_forgot_square", match: String(A * k), feedback: "Area scales by the square of the side ratio." }], params: { variant, A, k } };
        }
        const [s, t] = pickPair(rng);
        const h = Math.round(Math.sqrt(s * t));
        if (h * h !== s * t) return null;
        const steps = [
          st("Triangles $ACD$ and $CBD$ are similar, so matching sides are proportional.", `\\frac{AD}{CD} = \\frac{CD}{DB} \\Rightarrow \\frac{${s}}{h} = \\frac{h}{${t}}`),
          st("Cross-multiply.", `h^2 = ${s}\\cdot ${t} = ${s * t}`),
          st("Take the square root.", `h = \\sqrt{${s * t}} = ${h}`)
        ];
        return { stem: `In right triangle $ABC$, with the right angle at $C$, the altitude from $C$ meets hypotenuse $AB$ at $D$. $AD = ${s}$ and $DB = ${t}$. What is the length of $CD$?`, variant, band: 6, spr: true, answer: String(h), steps, fadedSteps: faded(steps), hints: ["Triangles $ACD$ and $CBD$ are similar.", `Matching sides give $\\frac{AD}{CD} = \\frac{CD}{DB}$. With $CD = h$, that is $\\frac{${s}}{h} = \\frac{h}{${t}}$.`], traps: [{ tag: "scale_area_forgot_square", match: String(s * t), feedback: "That is $CD^2$; take the square root." }].filter((x) => fits(x.match)), params: { variant, s, t } };
      },
      () => ({ stem: "Two similar triangles have corresponding sides of lengths 3 and 6. The smaller triangle has an area of 5 square units. What is the area, in square units, of the larger triangle?", variant: "area", band: 4, spr: true, answer: "20", ...worked([st("Find the scale factor of the sides.", "\\frac{6}{3} = 2"), st("Square it for the areas.", "2^2 = 4"), st("Multiply the smaller area.", "5(4) = 20")]), hints: ["Areas do not scale by the same factor as lengths.", "The side lengths have a scale factor of $\\frac{6}{3}$. Square it for the areas."], params: { variant: "area", A: 5, k: 2 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const a = Number(p.answer.canonical);
    if (m.variant === "side") return q.p * a === q.q * q.known;
    if (m.variant === "area") return a === q.A * (q.k * q.k);
    return a * a === q.s * q.t;
  }
};
function pickPair(rng: { pick<T>(a: readonly T[]): T }): [number, number] {
  return rng.pick([[2, 8], [4, 9], [1, 16], [3, 12], [4, 25], [9, 16], [2, 18], [5, 20], [8, 18]] as Array<[number, number]>);
}

/* ---------- U8.S3 · Pythagorean triples & special right triangles ---------- */

export const u8s3: SkillGen = {
  make(rng) {
    const variant = rng.pick(["triple", "special45", "special30", "diag"] as const);
    if (variant === "triple") {
      const [a, b, c] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]) as [number, number, number];
      const k = rng.int(1, 4);
      const hyp = c * k;
      return { stem: `A right triangle has legs of length ${a * k} and ${b * k}. What is the length of its hypotenuse?`, variant, band: 2, answer: String(hyp), choices: numeric(R(hyp), [[a * k + b * k, "+pythagorean_setup_slip", "The hypotenuse is not the sum of the legs."], [(a + b + c) * k, "+wrong_target_quantity", "This is the perimeter of the triangle."], [(b - a) * k, "+pythagorean_setup_slip", "Square the legs and add. This subtracts one leg from the other."], [b * k, "+pythagorean_setup_slip", "This is the longer leg. The hypotenuse is the longest side."], ...(hyp <= 30 ? [[hyp * hyp, "+pythagorean_setup_slip", "This is the square of the hypotenuse. Take the square root."] as [number, string, string]] : [])]), steps: [
        st("Substitute the legs into $a^2 + b^2 = c^2$.", `c^2 = ${a * k}^2 + ${b * k}^2`),
        st("Square and add.", `c^2 = ${a * a * k * k} + ${b * b * k * k} = ${hyp * hyp}`),
        st("Take the square root.", `c = \\sqrt{${hyp * hyp}} = ${hyp}`),
        st(k === 1 ? "This is a Pythagorean triple worth remembering." : `Or notice that the sides are ${k} times a Pythagorean triple.`, k === 1 ? `${a},\\ ${b},\\ ${c}` : `${k}\\cdot ${a} = ${a * k},\\quad ${k}\\cdot ${b} = ${b * k},\\quad ${k}\\cdot ${c} = ${hyp}`)
      ], hints: ["Look for a Pythagorean triple scaled by a constant.", `The legs are ${a * k} and ${b * k}, so start with $c^2 = ${a * k}^2 + ${b * k}^2$.`], params: { variant, a: a * k, b: b * k } };
    }
    if (variant === "diag") {
      const [a, b, c] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]) as [number, number, number];
      const k = rng.int(1, 5);
      return { stem: `A rectangle has a length of ${b * k} and a width of ${a * k}. What is the length of a diagonal of the rectangle?`, variant, band: 3, answer: String(c * k), choices: numeric(R(c * k), [[a * k + b * k, "+pythagorean_setup_slip", "This adds the length and the width. A diagonal is the hypotenuse of a right triangle."], [2 * (a + b) * k, "+wrong_target_quantity", "This is the perimeter of the rectangle."], [(b - a) * k, "+pythagorean_setup_slip", "Square the sides and add. This subtracts one side from the other."], [b * k, "+pythagorean_setup_slip", "This is the length of the rectangle. The diagonal is longer than either side."], ...(c * k <= 30 ? [[c * c * k * k, "+pythagorean_setup_slip", "This is the square of the diagonal. Take the square root."] as [number, string, string]] : [])]), steps: [
        st("The diagonal is the hypotenuse of a right triangle, and the sides of the rectangle are the legs.", `d^2 = ${b * k}^2 + ${a * k}^2`),
        st("Square and add.", `d^2 = ${b * b * k * k} + ${a * a * k * k} = ${c * c * k * k}`),
        st("Take the square root.", `d = \\sqrt{${c * c * k * k}} = ${c * k}`)
      ], hints: ["Draw the diagonal to make a right triangle.", `The legs are ${b * k} and ${a * k}, so start with $d^2 = ${b * k}^2 + ${a * k}^2$.`], params: { variant, a: a * k, b: b * k } };
    }
    const s = rng.int(2, 12);
    if (variant === "special45") {
      const key = `${s}\\sqrt{2}`;
      return { stem: `A right triangle has two angles that each measure $45^\\circ$ and legs of length ${s}. What is the length of its hypotenuse?`, variant, band: 3, answer: key, choices: { key: { latex: key }, wrong: [{ latex: `${s}\\sqrt{3}`, tag: "+special_triangle_ratio_swap", fb: "$\\sqrt{3}$ appears in a $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle." }, { latex: `${2 * s}`, tag: "+special_triangle_ratio_swap", fb: "The hypotenuse is $\\sqrt{2}$ times a leg." }, { latex: `${s}`, tag: "+special_triangle_ratio_swap", fb: "The hypotenuse is longer than a leg." }, { latex: `${2 * s}\\sqrt{2}`, tag: "+special_triangle_ratio_swap", fb: "Multiply a leg by $\\sqrt{2}$ once." }, { latex: `\\frac{${s}\\sqrt{2}}{2}`, tag: "+special_triangle_ratio_swap", fb: "That divides instead of multiplying." }] }, steps: [
        st("The legs are equal. Substitute them into $a^2 + b^2 = c^2$.", `c^2 = ${s}^2 + ${s}^2 = 2\\cdot ${s}^2`),
        st("Take the square root.", `c = \\sqrt{2\\cdot ${s}^2} = ${key}`),
        st("The reference sheet gives the same result: the hypotenuse is a leg times $\\sqrt{2}$.")
      ], hints: ["The reference sheet gives the side ratios.", `Two equal angles mean two equal legs. Both are ${s}, so you can also start with $c^2 = ${s}^2 + ${s}^2$.`], params: { variant, s, factor: 2 } };
    }
    const key = `${2 * s}`;
    return { stem: `A $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle has a shortest side of length ${s}. What is the length of its hypotenuse?`, variant, band: 3, answer: key, choices: { key: { latex: key }, wrong: [{ latex: `${s}\\sqrt{3}`, tag: "+special_triangle_ratio_swap", fb: "This is the longer leg, opposite the $60^\\circ$ angle." }, { latex: `${s}\\sqrt{2}`, tag: "+special_triangle_ratio_swap", fb: "$\\sqrt{2}$ appears in a $45^\\circ$-$45^\\circ$-$90^\\circ$ triangle." }, { latex: `${2 * s}\\sqrt{3}`, tag: "+special_triangle_ratio_swap", fb: "This multiplies by both 2 and $\\sqrt{3}$. The hypotenuse is twice the shortest side." }, { latex: `${s}`, tag: "+special_triangle_ratio_swap", fb: "The hypotenuse is longer than the shortest side." }] }, steps: [
      st("On the reference sheet, the sides of a $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle are $x$, $x\\sqrt{3}$ and $2x$. The shortest side is $x$.", `x = ${s}`),
      st("The hypotenuse is the longest side, $2x$.", `2x = 2(${s}) = ${2 * s}`)
    ], hints: ["The shortest side is opposite the $30^\\circ$ angle.", `The sides are $x$, $x\\sqrt{3}$ and $2x$. The shortest side is $x = ${s}$. Which of the three is the hypotenuse?`], params: { variant, s } };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    const key = p.choices?.find((c) => c.isCorrect)?.latex;
    if (!choiceIntegrity(p)) return false;
    if (m.variant === "triple" || m.variant === "diag") {
      let c = -1;
      for (let t = 1; t <= 120; t++) if (t * t === q.a * q.a + q.b * q.b) c = t;
      return key === String(c);
    }
    if (m.variant === "special45") {
      // Hypotenuse^2 = 2 s^2; the key's numeric value must match and no other choice may.
      let same = 0;
      for (const ch of p.choices ?? []) {
        const mm = /^(\d+)\\sqrt\{(\d)\}$/.exec(ch.latex ?? "");
        const val = mm ? Number(mm[1]) ** 2 * Number(mm[2]) : null;
        const ok = val === 2 * q.s * q.s;
        if (ok) same++;
        if (ok !== ch.isCorrect) return false;
      }
      return same === 1;
    }
    return key === String(2 * q.s);
  }
};

/* ---------- U8.S4 · right-triangle trigonometry ---------- */

export const u8s4: SkillGen = {
  make(rng) {
    return sample<Draft>(
      () => {
        const variant = rng.pick(["ratio", "side", "cofunction"] as const);
        const [a, b, c] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]) as [number, number, number];
        if (variant === "ratio") {
          const fn = rng.pick(["sin", "cos", "tan"] as const);
          const num = fn === "cos" ? b : a;
          const den = fn === "tan" ? b : c;
          const wrongNum = fn === "cos" ? a : b;
          const ans = Rational.of(num, den);
          const swapped = Rational.of(fn === "tan" ? b : c, num);
          return { stem: `In right triangle $ABC$, the right angle is at $C$, $AC = ${b}$, $BC = ${a}$ and $AB = ${c}$. What is the value of $\\${fn} A$? (Enter a fraction in lowest terms.)`, variant, band: 3, spr: true, answer: rs(ans), steps: [
            st(`$\\${fn} A$ is ${fn === "sin" ? "opposite over hypotenuse" : fn === "cos" ? "adjacent over hypotenuse" : "opposite over adjacent"}. Side $BC$ is opposite $A$, and side $AC$ is adjacent.`, `\\${fn} A = \\frac{${fn === "cos" ? "AC" : "BC"}}{${fn === "tan" ? "AC" : "AB"}}`),
            st("Substitute the lengths.", `\\${fn} A = \\frac{${num}}{${den}}`)
          ], hints: ["Which side is opposite angle $A$, and which is adjacent?", `$BC = ${a}$ is across from angle $A$, $AC = ${b}$ is next to it, and $AB = ${c}$ is the hypotenuse. Which two does $\\${fn}$ use?`], traps: [{ tag: "trig_opp_adj_swap", match: rs(Rational.of(wrongNum, den)), feedback: "Opposite and adjacent are measured from angle $A$." }, ...(fits(rs(swapped)) ? [{ tag: "trig_opp_adj_swap", match: rs(swapped), feedback: "That is the reciprocal; check which side goes on top." }] : [])].filter((t) => t.match !== rs(ans) && fits(t.match)), params: { variant, fn, a, b, c } };
        }
        if (variant === "side") {
          const k = rng.int(2, 9);
          const hyp = c * k;
          const opp = a * k;
          return { stem: `In right triangle $ABC$, the right angle is at $C$, $\\sin A = \\frac{${a}}{${c}}$ and $AB = ${hyp}$. What is the length of $BC$?`, variant, band: 4, spr: true, answer: String(opp), steps: [
            st("$\\sin A$ is the side opposite $A$ over the hypotenuse.", `\\frac{BC}{${hyp}} = \\frac{${a}}{${c}}`),
            st(`Multiply both sides by ${hyp}.`, `BC = \\frac{${a}\\cdot ${hyp}}{${c}} = \\frac{${a * hyp}}{${c}} = ${opp}`)
          ], hints: ["Side $BC$ is opposite angle $A$.", `Write $\\sin A$ with the sides of this triangle: $\\frac{BC}{${hyp}} = \\frac{${a}}{${c}}$.`], traps: [{ tag: "trig_opp_adj_swap", match: String(b * k), feedback: "Opposite $A$ is $BC$; do not use the adjacent side." }].filter((t) => fits(t.match)), params: { variant, a, c, hyp } };
        }
        const x = rng.int(5, 80);
        const ans = 90 - x;
        return { stem: `In the $xy$-plane, $\\sin(${x}^\\circ) = \\cos(y^\\circ)$ for an acute angle $y$. What is the value of $y$?`, variant, band: 4, spr: true, answer: String(ans), steps: [
          st("If the sine of one acute angle equals the cosine of another, the two angles add to $90^\\circ$.", `${x} + y = 90`),
          st(`Subtract ${x} from both sides.`, `y = 90 - ${x} = ${ans}`)
        ], hints: ["Cofunctions: $\\sin\\theta = \\cos(90^\\circ - \\theta)$.", `The sine of one angle equals the cosine of the other, so the angles add to $90^\\circ$. Write $${x} + y = 90$.`], traps: [{ tag: "trig_opp_adj_swap", match: String(x), feedback: "$\\sin x = \\cos x$ only at $45^\\circ$; the complement is $90 - x$." }].filter((t) => Number(t.match) !== ans), params: { variant, x } };
      },
      () => ({ stem: "In right triangle $ABC$, the right angle is at $C$, $\\sin A = \\frac{3}{5}$ and $AB = 10$. What is the length of $BC$?", variant: "side", band: 4, spr: true, answer: "6", steps: [st("Sine is opposite over hypotenuse.", "\\frac{BC}{10} = \\frac{3}{5}"), st("Multiply both sides by 10.", "BC = 10\\cdot\\frac{3}{5} = 6")], hints: ["Which side is opposite angle $A$?", "Sine is opposite over hypotenuse: $\\frac{BC}{10} = \\frac{3}{5}$."], params: { variant: "side", a: 3, c: 5, hyp: 10 } })
    );
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (m.variant === "ratio") {
      if (q.a * q.a + q.b * q.b !== q.c * q.c) return false;
      const e = q.fn === "sin" ? Rational.of(q.a, q.c) : q.fn === "cos" ? Rational.of(q.b, q.c) : Rational.of(q.a, q.b);
      return Rational.parse(p.answer.canonical).eq(e);
    }
    if (m.variant === "side") return Rational.of(Number(p.answer.canonical), q.hyp).eq(Rational.of(q.a, q.c));
    return Math.abs(Math.sin((q.x * Math.PI) / 180) - Math.cos((Number(p.answer.canonical) * Math.PI) / 180)) < 1e-9;
  }
};

/* ---------- U8.S5 · radians & special angles ---------- */

const piLatex = (r: Rational): string => (r.n === 0n ? "0" : r.d === 1n ? (r.n === 1n ? "\\pi" : `${r.n}\\pi`) : `\\frac{${r.n === 1n ? "" : r.n}\\pi}{${r.d}}`);
const parsePi = (s: string): Rational | null => {
  const m = /^(?:\\frac\{(\d*)\\pi\}\{(\d+)\}|(\d*)\\pi)$/.exec(s);
  if (!m) return null;
  if (m[2] !== undefined) return Rational.of(m[1] === "" ? 1 : Number(m[1]), Number(m[2]));
  return Rational.of(m[3] === "" ? 1 : Number(m[3]));
};
const SPECIAL: Array<{ fn: "sin" | "cos"; rad: [number, number]; val: string; num: number }> = [
  { fn: "sin", rad: [1, 6], val: "\\frac{1}{2}", num: 0.5 },
  { fn: "cos", rad: [1, 3], val: "\\frac{1}{2}", num: 0.5 },
  { fn: "sin", rad: [1, 4], val: "\\frac{\\sqrt{2}}{2}", num: Math.SQRT1_2 },
  { fn: "cos", rad: [1, 4], val: "\\frac{\\sqrt{2}}{2}", num: Math.SQRT1_2 },
  { fn: "sin", rad: [1, 3], val: "\\frac{\\sqrt{3}}{2}", num: Math.sqrt(3) / 2 },
  { fn: "cos", rad: [1, 6], val: "\\frac{\\sqrt{3}}{2}", num: Math.sqrt(3) / 2 },
  { fn: "sin", rad: [1, 2], val: "1", num: 1 },
  { fn: "cos", rad: [1, 2], val: "0", num: 0 }
];
const VALS: Array<[string, number]> = [["0", 0], ["\\frac{1}{2}", 0.5], ["\\frac{\\sqrt{2}}{2}", Math.SQRT1_2], ["\\frac{\\sqrt{3}}{2}", Math.sqrt(3) / 2], ["1", 1]];

export const u8s5: SkillGen = {
  make(rng) {
    const variant = rng.pick(["deg2rad", "rad2deg", "special", "mode"] as const);
    if (variant === "deg2rad") {
      const deg = rng.pick([15, 20, 30, 36, 40, 45, 60, 72, 75, 90, 105, 108, 120, 135, 144, 150, 165, 210, 225, 240, 270, 300, 315, 330]);
      const key = Rational.of(deg, 180);
      const mk = (r: Rational, tag: string | null, fb: string) => ({ latex: piLatex(r), tag, fb });
      return { stem: `What is the radian measure of an angle of $${deg}^\\circ$?`, variant, band: 4, answer: piLatex(key), choices: { key: mk(key, null, ""), wrong: [mk(Rational.of(180, deg), "deg_rad_conversion_slip", "Multiply degrees by $\\pi/180$, not the reciprocal."), mk(Rational.of(deg, 360), "+deg_rad_conversion_slip", "A full turn is $2\\pi$, so use $\\pi/180$."), mk(Rational.of(deg, 90), "+deg_rad_conversion_slip", "This divides by 90. There are $\\pi$ radians in $180^\\circ$, so divide by 180."), mk(Rational.of(360 - deg, 180), "+minor_major_arc_mixup", `This is the rest of the full turn, $360^\\circ - ${deg}^\\circ$.`)] }, steps: [
        st("There are $\\pi$ radians in $180^\\circ$, so multiply by $\\frac{\\pi}{180}$.", `${deg}\\cdot\\frac{\\pi}{180} = \\frac{${deg}\\pi}{180}`),
        st(`Divide the top and bottom by ${gcd(deg, 180)}.`, `\\frac{${deg}\\pi}{180} = ${piLatex(key)}`)
      ], hints: ["$180^\\circ = \\pi$ radians.", `Multiply by $\\frac{\\pi}{180}$: $${deg}\\cdot\\frac{\\pi}{180}$. Then reduce $\\frac{${deg}}{180}$.`], params: { variant, deg } };
    }
    if (variant === "rad2deg") {
      const [n, d] = rng.pick([[1, 12], [1, 6], [1, 5], [1, 4], [1, 3], [2, 5], [5, 12], [1, 2], [7, 12], [3, 5], [2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [3, 2], [5, 3], [7, 4], [11, 6]]) as [number, number];
      const deg = (180 * n) / d;
      return { stem: `What is the degree measure of an angle of $${piLatex(Rational.of(n, d))}$ radians?`, variant, band: 4, answer: String(deg), choices: numeric(R(deg), [[deg * 2, "+deg_rad_conversion_slip", "This uses 360 in place of $\\pi$. $\\pi$ radians is $180^\\circ$."], ...(deg % 2 === 0 ? [[deg / 2, "+deg_rad_conversion_slip", "This uses 90 in place of $\\pi$. $\\pi$ radians is $180^\\circ$."] as [number, string, string]] : []), ...(n > 1 ? [[180 / d, "+deg_rad_conversion_slip", `This leaves out the ${n} in the numerator.`] as [number, string, string]] : []), ...(n > 1 && (180 * d) % n === 0 ? [[(180 * d) / n, "+deg_rad_conversion_slip", `This turns $\\frac{${n}}{${d}}$ upside down. Multiply 180 by $\\frac{${n}}{${d}}$.`] as [number, string, string]] : []), [360 - deg, "+minor_major_arc_mixup", "This is the rest of the full turn."], ...(deg === 90 ? [] : [[Math.abs(180 - deg), "+wrong_target_quantity", "This is the difference between the angle and $180^\\circ$."] as [number, string, string]])]), steps: [
        st("$\\pi$ radians is $180^\\circ$, so replace $\\pi$ with 180.", `${piLatex(Rational.of(n, d))} \\to ${n === 1 ? `\\frac{180}{${d}}` : `\\frac{${n}\\cdot 180}{${d}}`}`),
        st("Work it out.", n === 1 ? `\\frac{180}{${d}} = ${deg}` : `\\frac{${n * 180}}{${d}} = ${deg}`)
      ], hints: ["$\\pi$ radians $= 180^\\circ$.", `Put 180 in place of $\\pi$ in $${piLatex(Rational.of(n, d))}$.`], params: { variant, n, d } };
    }
    if (variant === "special") {
      const it = rng.pick(SPECIAL);
      const key = it.val;
      const turn = 180 / it.rad[1];
      const other = it.fn === "sin" ? "cos" : "sin";
      const wrong = VALS.map(([v], i) => ({ v, at: it.fn === "sin" ? [0, 30, 45, 60, 90][i] : [90, 60, 45, 30, 0][i] })).filter(({ v }) => v !== key).map(({ v, at }) =>
        at === 90 - turn && turn !== 90
          ? { latex: v, tag: "+trig_opp_adj_swap", fb: `That is $\\${other} ${turn}^\\circ$. The question asks for $\\${it.fn} ${turn}^\\circ$.` }
          : { latex: v, tag: "+special_angle_value_mixup", fb: `That is $\\${it.fn} ${at}^\\circ$, not $\\${it.fn} ${turn}^\\circ$.` });
      return { stem: `What is the value of $\\${it.fn}\\left(${piLatex(Rational.of(it.rad[0], it.rad[1]))}\\right)$, with the angle in radians?`, variant, band: 5, answer: key, choices: { key: { latex: key }, wrong }, steps: [
        st("Change the angle to degrees.", `\\frac{\\pi}{${it.rad[1]}} \\to \\frac{180}{${it.rad[1]}} = ${turn}`),
        ...(turn === 90
        ? [st("At $90^\\circ$ the point on the unit circle is $(0, 1)$. Cosine is its $x$-coordinate, and sine is its $y$-coordinate.", `\\${it.fn} 90^\\circ = ${key}`)]
        : turn === 45
        ? [st("A $45^\\circ$-$45^\\circ$-$90^\\circ$ triangle has sides 1, 1 and $\\sqrt{2}$. Both legs are 1, so sine and cosine are the same.", `\\${it.fn} 45^\\circ = \\frac{1}{\\sqrt{2}} = ${key}`)]
        : [st(`A $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle has sides 1, $\\sqrt{3}$ and 2. The side 1 is opposite $30^\\circ$, and 2 is the hypotenuse. ${it.fn === "sin" ? "Sine is opposite over hypotenuse." : "Cosine is adjacent over hypotenuse."}`, `\\${it.fn} ${turn}^\\circ = ${key}`)])
      ], hints: ["The angle is in radians; make sure your calculator is too.", `Put 180 in place of $\\pi$: $180 \\div ${it.rad[1]}$ gives the angle in degrees. ${it.rad[1] === 2 ? "Which point on the unit circle is at that angle?" : "Which special right triangle has that angle?"}`], params: { variant, fn: it.fn, rad: it.rad } };
    }
    const useRad = rng.next() < 0.5;
    const key = useRad ? "Radian mode" : "Degree mode";
    const size = useRad ? rng.pick([6, 4, 3]) : rng.pick([30, 45, 60, 120]);
    const stem = useRad ? `A student needs to evaluate $\\sin\\left(\\frac{\\pi}{${size}}\\right)$ in Desmos. Which angle mode should the calculator be set to?` : `A student needs to evaluate $\\cos(${size}^\\circ)$ in Desmos. Which angle mode should the calculator be set to?`;
    return { stem, variant, band: 4, answer: key, choices: { key: { label: key }, wrong: [{ label: useRad ? "Degree mode" : "Radian mode", tag: "desmos_deg_rad_mismatch", fb: "The mode must match the unit of the angle." }, { label: "Either mode gives the same result", tag: "desmos_deg_rad_mismatch", fb: "The same number means a very different angle in each mode." }, { label: "Gradian mode", tag: "+desmos_deg_rad_mismatch", fb: "Use the unit that matches the angle." }] }, steps: [
      ...(useRad
      ? [st("The angle has $\\pi$ in it and no degree sign, so it is in radians.", `\\frac{\\pi}{${size}}\\text{ radians} = ${180 / size}^\\circ`), st(`In degree mode, Desmos would read $\\frac{\\pi}{${size}}$ as about ${(Math.PI / size).toFixed(2)} degrees. That is a much smaller angle, so the value would be wrong. Use radian mode.`)]
      : [st(`The degree sign means the angle is in degrees. It is ${size} out of the 360 degrees in a full turn.`, `${size}^\\circ`), st(`In radian mode, Desmos would read ${size} as ${size} radians. That is several full turns, so the value would be wrong. Use degree mode.`)])
    ], hints: ["Is the angle written with a degree sign or with $\\pi$?", useRad ? `The angle is $\\frac{\\pi}{${size}}$, and it has no degree sign. What unit is it in?` : `The angle is $${size}^\\circ$. What does the small circle tell you?`], params: { variant, useRad }, refresherId: "REF.DESMOS_HACKS" };
  },
  verify(p) {
    const m = metaOf(p);
    const q = m.params;
    if (!choiceIntegrity(p)) return false;
    if (m.variant === "deg2rad") {
      let n = 0;
      for (const c of p.choices ?? []) {
        const r = parsePi(c.latex ?? "");
        const ok = !!r && r.eq(Rational.of(q.deg, 180));
        if (ok) n++;
        if (ok !== c.isCorrect) return false;
      }
      return n === 1;
    }
    if (m.variant === "rad2deg") return p.choices?.find((c) => c.isCorrect)?.latex === String((180 * q.n) / q.d);
    if (m.variant === "special") {
      const angle = (q.rad[0] / q.rad[1]) * Math.PI;
      const truth = q.fn === "sin" ? Math.sin(angle) : Math.cos(angle);
      let n = 0;
      for (const c of p.choices ?? []) {
        const v = VALS.find(([l]) => l === c.latex)?.[1];
        const ok = v !== undefined && Math.abs(v - truth) < 1e-9;
        if (ok) n++;
        if (ok !== c.isCorrect) return false;
      }
      return n === 1;
    }
    return p.choices?.find((c) => c.isCorrect)?.label === (q.useRad ? "Radian mode" : "Degree mode");
  }
};
void gcd;
