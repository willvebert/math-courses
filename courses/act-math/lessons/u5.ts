/** Unit 5 lessons: angles & polygons, similarity & scale, right-triangle trig, circles, composite area, coordinate geometry. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U5_LESSONS: Record<string, Lesson> = {
  "U5.S1": lesson({
    id: "U5.S1",
    minutes: 6,
    why: r`Questions on angles, parallel lines cut by a transversal, triangle relationships and the interior angles of polygons appear about once per Enhanced ACT form. ACT figures are not necessarily drawn to scale, so use the geometry rules and not how the drawing looks.`,
    intuition: r`A **transversal** is a line that crosses two others. When it crosses two parallel lines at a slant, the eight angles have only two sizes: four equal acute angles and four equal obtuse angles. Any acute angle plus any obtuse angle is $180^\circ$. If it crosses at a right angle, all eight are $90^\circ$.

Inside any triangle, the angles total $180^\circ$. An exterior angle equals the sum of the two remote interior angles, the two that are not next to it. Longer sides are always opposite larger angles.

Any convex polygon with $n$ sides splits from one corner into $n - 2$ triangles, so its interior angles sum to $180(n - 2)^\circ$.`,
    rule: {
      label: "Transversals, triangles and polygons",
      latex: r`\text{Interior sum} = 180(n - 2)^\circ;\qquad \text{regular exterior / rotation angle} = \frac{360^\circ}{n}`,
      summary: "Use labeled angle facts, never visual appearance. Parallel lines create equal or supplementary angle pairs, and an n-gon's interior angles sum to 180(n - 2) degrees."
    },
    steps: [
      ["Ignore whether a figure looks to scale", "Use only the marked parallel arrows, right-angle boxes, tick marks and given expressions."],
      ["Label equal and supplementary pairs on transversals", "Vertical, corresponding and alternate interior angles are equal; linear pairs and same-side interior angles sum to 180 degrees."],
      ["Apply triangle and polygon sums", "Use 180(n - 2) for interior sums, and 360/n for each exterior angle (and smallest rotation symmetry) of a regular n-gon."]
    ],
    ex: [
      [
        "Transversal angle chase with algebra",
        r`Two parallel lines are cut by a transversal. A pair of same-side interior angles measure $(3x + 15)^\circ$ and $(2x + 25)^\circ$. What is the value of $x$?`,
        [
          [r`Same-side interior angles between parallel lines are supplementary (sum to $180^\circ$).`, r`(3x + 15) + (2x + 25) = 180`],
          ["Combine like terms and solve.", r`5x + 40 = 180 \Rightarrow 5x = 140 \Rightarrow x = 28`],
          [r`Check: $3(28) + 15 = 99^\circ$ and $2(28) + 25 = 81^\circ$, and $99 + 81 = 180^\circ$.`]
        ]
      ],
      [
        "Regular octagon interior and exterior angles",
        r`Find the sum of the interior angles, one interior angle, and the smallest rotation-symmetry angle of a regular octagon ($n = 8$).`,
        [
          ["Compute the interior sum using $180(n - 2)$.", r`180(8 - 2) = 180(6) = 1080^\circ`],
          [r`Divide by 8 for one interior angle, and divide $360^\circ$ by 8 for exterior / rotation angle.`, r`\text{interior} = \frac{1080^\circ}{8} = 135^\circ,\qquad \text{exterior / rotation} = \frac{360^\circ}{8} = 45^\circ`]
        ]
      ]
    ],
    traps: [
      ["Using 180n instead of 180(n - 2)", r`An octagon ($n = 8$) has interior sum $180(6) = 1080^\circ$, not $180(8) = 1440^\circ$.`, r`180(8) = 1440^\circ`, r`180(8 - 2) = 1080^\circ`],
      ["Setting supplementary angles equal because they look similar", r`Same-side interior angles add to $180^\circ$ unless both are $90^\circ$; never assume equal by sight.`, r`3x + 15 = 2x + 25`, r`(3x + 15) + (2x + 25) = 180`]
    ],
    dbg: {
      prompt: "Find the sum of the interior angles of a hexagon (6 sides). Find the first line that goes wrong.",
      lines: [r`n = 6`, r`\text{Sum} = 180n = 180(6)`, r`\text{Sum} = 1080^\circ`],
      err: 1,
      reasons: ["A polygon splits into n - 2 triangles, not n triangles, so the formula is 180(n - 2) = 180(4) = 720°.", "A hexagon has 7 sides, not 6.", "The interior angle sum of every polygon is 360°."],
      counter: "Even for a triangle (n = 3), 180n gives 540° instead of 180°; for a hexagon, 180(6 - 2) = 720°.",
      fixed: r`\text{Sum} = 180(6 - 2) = 720^\circ`
    },
    prereqs: []
  }),

  "U5.S2": lesson({
    id: "U5.S2",
    minutes: 10,
    why: r`Similarity proportions and scale-factor scaling average 1.25 questions per Enhanced ACT form. Students comfortably multiply side lengths by the scale factor $k$, then forget to square $k$ for areas and cube $k$ for volumes — a trap that appears on nearly every form.`,
    intuition: r`Similar figures have identical angle measures and proportional corresponding sides, all stretched by the same linear scale factor $k$. When every edge of a 2D shape is multiplied by $k$, BOTH its base and its height multiply by $k$, so its area multiplies by $k \cdot k = k^2$. In 3D, length, width and height each multiply by $k$, so volume multiplies by $k \cdot k \cdot k = k^3$. Keeping track of dimensions (1D → $k$, 2D → $k^2$, 3D → $k^3$) makes every scaling item immediate.`,
    rule: {
      label: "Scale factor powers: k, k², k³",
      latex: r`\text{lengths} \times k,\qquad \text{areas} \times k^2,\qquad \text{volumes} \times k^3`,
      summary: "Match corresponding angles to build similar-triangle proportions, and raise the linear scale factor k to the 2nd power for area and the 3rd power for volume."
    },
    steps: [
      ["Confirm similarity and match corresponding sides", "Look for AA (two equal angles, often from parallel lines or shared angles) and pair sides opposite equal angles."],
      ["Find the linear scale factor k", "Divide a known length on the new figure by the matching length on the original figure."],
      ["Apply the right power of k", "Multiply lengths or perimeters by k, areas or surface areas by k², and volumes by k³."],
      ["Check dimension units", "Square units (cm²) require k²; cubic units (cm³) require k³."]
    ],
    ex: [
      [
        "Area scaling of similar triangles",
        r`Two triangles are similar. A side of the smaller triangle measures $6\text{ cm}$ and the corresponding side of the larger triangle measures $15\text{ cm}$. If the area of the smaller triangle is $20\text{ cm}^2$, what is the area of the larger triangle, in square centimeters?`,
        [
          ["Find the linear scale factor $k$.", r`k = \frac{15}{6} = \frac{5}{2} = 2.5`],
          ["Square $k$ for the area ratio.", r`k^2 = \left(\frac{5}{2}\right)^2 = \frac{25}{4} = 6.25`],
          ["Multiply the smaller area by $k^2$.", r`\text{Area}_{\text{large}} = 20 \cdot \frac{25}{4} = 125\text{ cm}^2`]
        ]
      ],
      [
        "Indirect measurement with similar triangles",
        r`At the same time of day, a $6\text{-foot}$ pole casts a $4\text{-foot}$ shadow and a nearby tree casts a $24\text{-foot}$ shadow. How tall is the tree, in feet?`,
        [
          ["Match height-to-shadow ratios across the two similar right triangles.", r`\frac{h}{24} = \frac{6}{4}`],
          ["Solve for $h$.", r`h = 24 \cdot \frac{6}{4} = 36\text{ feet}`]
        ]
      ]
    ],
    traps: [
      ["Multiplying area by k instead of k²", r`Scaling sides by $2.5$ multiplies area by $2.5^2 = 6.25$ ($125\text{ cm}^2$), not by $2.5$ ($50\text{ cm}^2$).`, r`20 \cdot 2.5 = 50`, r`20 \cdot 2.5^2 = 125`],
      ["Mismatching non-corresponding sides", r`Always pair sides across from equal angles, not simply left side with left side in a rotated drawing.`, r`\frac{\text{leg}}{\text{hyp}} = \frac{\text{hyp}}{\text{leg}}`, r`\frac{\text{opposite } \angle A}{\text{opposite } \angle A'} = k`]
    ],
    dbg: {
      prompt: "Every edge of a cube is tripled (k = 3). By what factor does its volume increase? Find the first line that goes wrong.",
      lines: [r`\text{Scale factor } k = 3`, r`\text{Volume scales by } k^2 = 3^2`, r`\text{Volume becomes } 9 \text{ times as large}`],
      err: 1,
      reasons: ["Volume is 3-dimensional, so it scales by k³ = 3³ = 27, not k² = 9 (which is for surface area).", "Volume scales linearly by k = 3.", "A cube has 6 faces so volume scales by 6 × 3 = 18."],
      counter: "A 1×1×1 cube has volume 1; tripling every edge makes a 3×3×3 cube with volume 27, which is 27 times as large.",
      fixed: r`\text{Volume scales by } k^3 = 3^3 = 27`
    },
    prereqs: ["U1.S4"]
  }),

  "U5.S3": lesson({
    id: "U5.S3",
    minutes: 10,
    why: r`Right triangles — Pythagorean triples, 30-60-90 and 45-45-90 special triangles, and SOHCAHTOA setups — average 1.25 questions per Enhanced ACT form. Many ACT items ask only for the trig expression (set-up-only), so labeling opposite, adjacent and hypotenuse accurately from the given angle wins fast points.`,
    intuition: r`In a right triangle, the hypotenuse is always across from the $90^\circ$ box, while "opposite" and "adjacent" depend completely on WHICH acute angle $\theta$ you stand at. Stand at $\theta$: look across the triangle for Opposite, look next to you (not the hypotenuse) for Adjacent. Then SOH-CAH-TOA connects the pair you know and the side you want. Memorizing the triples (3-4-5, 5-12-13, 8-15-17) and special-triangle side ratios ($x:x:x\sqrt{2}$ and $x:x\sqrt{3}:2x$) lets you skip arithmetic altogether.`,
    rule: {
      label: "Pythagorean, special triangles and SOHCAHTOA",
      latex: r`\sin\theta = \frac{\text{opp}}{\text{hyp}},\quad \cos\theta = \frac{\text{adj}}{\text{hyp}},\quad \tan\theta = \frac{\text{opp}}{\text{adj}};\qquad 30\text{-}60\text{-}90:\ x,\ x\sqrt{3},\ 2x`,
      summary: "Label opposite and adjacent from the named acute angle first, check calculator degree mode (C10), and use 3-4-5 / 5-12-13 and 30-60-90 / 45-45-90 ratios whenever available."
    },
    steps: [
      ["Check for a Pythagorean triple or special angle first", "Spot multiples of 3-4-5, 5-12-13, 8-15-17, or 30°/45°/60° before running the full formula."],
      ["Label Hyp, Opp and Adj from the given acute angle", "Mark the hypotenuse opposite 90°, then label Opposite across from θ and Adjacent touching θ."],
      ["Pick the single SOHCAHTOA ratio linking known and unknown", "Write sin, cos or tan = ratio, then solve for the unknown side (or stop if the choices are set-up expressions)."],
      ["Confirm degrees mode before touching trig keys", "Check sin(30) = 0.5 and use 1/sin, 1/cos, 1/tan for csc, sec, cot (C10)."]
    ],
    ex: [
      [
        "30-60-90 special right triangle",
        r`In a $30^\circ\text{-}60^\circ\text{-}90^\circ$ triangle, the hypotenuse has length $12$. What are the lengths of the two legs?`,
        [
          [r`The hypotenuse is $2x$, so the short leg (opposite $30^\circ$) is half the hypotenuse.`, r`2x = 12 \Rightarrow x = 6`],
          [r`The long leg (opposite $60^\circ$) is $x\sqrt{3}$.`, r`x\sqrt{3} = 6\sqrt{3}`],
          [r`Check with Pythagorean theorem: $6^2 + (6\sqrt{3})^2 = 36 + 108 = 144 = 12^2$.`]
        ]
      ],
      [
        "Angle-of-elevation set-up and triple ratios",
        r`Standing $80\text{ ft}$ from the base of a building, the angle of elevation to the top is $35^\circ$. Which expression gives the height $h$? Also, in a $5\text{-}12\text{-}13$ right triangle, find $\sin\theta$ opposite the leg of length $5$.`,
        [
          [r`From $35^\circ$, $h$ is Opposite and $80$ is Adjacent, so use tangent.`, r`\tan 35^\circ = \frac{h}{80} \Rightarrow h = 80\tan 35^\circ`],
          [r`In the $5\text{-}12\text{-}13$ triangle, Opposite $= 5$ and Hypotenuse $= 13$.`, r`\sin\theta = \frac{5}{13}`]
        ]
      ]
    ],
    traps: [
      ["Swapping opposite and adjacent from the wrong angle", r`Opposite and adjacent swap places if you look from the OTHER acute angle.`, r`\sin\theta = \frac{\text{adj}}{\text{hyp}}`, r`\sin\theta = \frac{\text{opp}}{\text{hyp}}`],
      ["Putting √3 on the hypotenuse of a 30-60-90 triangle", r`The hypotenuse is $2x$ (the longest side, since $2 > \sqrt{3} \approx 1.73$); $x\sqrt{3}$ is opposite $60^\circ$.`, r`\text{hyp} = x\sqrt{3}`, r`\text{short}=x,\ \text{long}=x\sqrt{3},\ \text{hyp}=2x`],
      ["Leaving the calculator in radians", r`Computing $80\tan(35)$ in radian mode gives a completely wrong number; confirm degrees first.`, r`\tan(35\text{ rad}) \approx 0.47`, r`\tan 35^\circ \approx 0.70`]
    ],
    dbg: {
      prompt: "In a right triangle, angle A = 30°, the leg opposite A is 5, and a student finds the hypotenuse c. Find the first line that goes wrong.",
      lines: [r`\text{Opposite } 30^\circ = 5`, r`\cos 30^\circ = \frac{5}{c}`, r`c = \frac{5}{\cos 30^\circ} \approx 5.77`],
      err: 1,
      reasons: ["Opposite over hypotenuse is sine, not cosine: sin 30° = 5/c gives c = 5 / 0.5 = 10.", "The side opposite 30° is always the hypotenuse.", "sin 30° equals √3 / 2, not 1/2."],
      counter: "In a 30-60-90 triangle with short leg 5, the hypotenuse is 2(5) = 10, whereas 5 / cos 30° gives 5.77.",
      fixed: r`\sin 30^\circ = \frac{5}{c} \Rightarrow c = \frac{5}{0.5} = 10`
    },
    prereqs: ["U5.S1", "U1.S3"]
  }),

  "U5.S4": lesson({
    id: "U5.S4",
    minutes: 6,
    why: r`Circle geometry — arcs, sectors, inscribed angles, tangents and circles inscribed in squares — appears on most Enhanced ACT forms. Because every arc and sector is simply the fraction $\theta/360^\circ$ of the full circle, the main traps are using diameter instead of radius and confusing inscribed with central angles.`,
    intuition: r`Think of an arc or sector as a slice of pie: a central angle of $\theta^\circ$ out of $360^\circ$ takes the exact fraction $\theta/360$ of the full circumference $2\pi r$ (for arc length) and the same fraction $\theta/360$ of the full area $\pi r^2$ (for sector area). An inscribed angle whose vertex sits on the circle sees half the central angle of the same arc. And whenever a line is tangent to a circle, the radius drawn to the touch point meets that tangent at a crisp $90^\circ$ right angle.`,
    rule: {
      label: "Arcs, sectors, inscribed angles and tangents",
      latex: r`\text{arc} = \frac{\theta}{360^\circ}\cdot 2\pi r,\qquad \text{sector} = \frac{\theta}{360^\circ}\cdot \pi r^2,\qquad \angle_{\text{inscribed}} = \frac{1}{2}\angle_{\text{central}}`,
      summary: "Halve the diameter to get r first, use θ/360 of circumference or area, take half the central angle for an inscribed angle, and mark radius ⟂ tangent as 90°."
    },
    steps: [
      ["Convert diameter to radius immediately", "Circle formulas use r. If the stem gives diameter d, write r = d/2 before computing anything."],
      ["Use the fraction θ/360 for arcs and sectors", "Multiply θ/360 by 2πr for arc length or by πr² for sector area."],
      ["Use inscribed-angle and tangent-radius facts", "Inscribed angle = half central angle on the same arc; radius to a tangent point forms a 90° angle."]
    ],
    ex: [
      [
        "Arc length, sector area and inscribed angle",
        r`A circle has diameter $12$. For a central angle of $60^\circ$, find the arc length, the sector area, and the measure of an inscribed angle that intercepts the same arc.`,
        [
          ["Halve the diameter first: $r = 12/2 = 6$.", r`r = 6,\qquad \frac{60^\circ}{360^\circ} = \frac{1}{6}`],
          ["Take $1/6$ of circumference and $1/6$ of area.", r`\text{arc} = \frac{1}{6}(2\pi \cdot 6) = 2\pi,\qquad \text{sector} = \frac{1}{6}(\pi \cdot 6^2) = 6\pi`],
          ["Take half the central angle for the inscribed angle.", r`\angle_{\text{inscribed}} = \frac{60^\circ}{2} = 30^\circ`]
        ]
      ],
      [
        "Circle inscribed in a square",
        r`A circle is inscribed inside a square of side length $10$. What is the area of the shaded region inside the square but outside the circle?`,
        [
          ["The circle's diameter equals the square's side length 10, so $r = 5$."],
          ["Subtract the circle's area from the square's area.", r`10^2 - \pi(5)^2 = 100 - 25\pi`]
        ]
      ]
    ],
    traps: [
      ["Plugging diameter into πr²", r`With diameter 12, using $r = 12$ makes the area 4 times too big ($144\pi$ instead of $36\pi$).`, r`\pi(12)^2 = 144\pi`, r`\pi(6)^2 = 36\pi`],
      ["Setting an inscribed angle equal to its central angle", r`An inscribed angle is HALF of the central angle cutting off the same arc ($30^\circ$, not $60^\circ$).`, r`\angle_{\text{inscribed}} = 60^\circ`, r`\angle_{\text{inscribed}} = \frac{60^\circ}{2} = 30^\circ`]
    ],
    dbg: {
      prompt: "Find the area of a circle whose diameter is 10 cm. Find the first line that goes wrong.",
      lines: [r`A = \pi r^2`, r`A = \pi (10)^2`, r`A = 100\pi \text{ cm}^2`],
      err: 1,
      reasons: ["10 is the diameter, so the radius is r = 10/2 = 5, giving A = π(5)² = 25π cm².", "Circle area uses 2πr instead of πr².", "You must divide 100π by 2 to get 50π."],
      counter: "A circle of diameter 10 fits inside a 10×10 square of area 100, so its area must be less than 100 (25π ≈ 78.5), never 100π ≈ 314.",
      fixed: r`r = \frac{10}{2} = 5 \implies A = \pi(5)^2 = 25\pi \text{ cm}^2`
    },
    contrast: [
      "Central angle vs. inscribed angle",
      "Central angle (vertex at center)",
      r`\angle_{\text{central}} = \text{arc measure} = 60^\circ`,
      "Vertex sits at the circle's center; angle equals the degree measure of the intercepted arc.",
      "Inscribed angle (vertex on circle)",
      r`\angle_{\text{inscribed}} = \frac{1}{2}(\text{arc}) = 30^\circ`,
      "Vertex sits on the circle's edge; angle is half the intercepted arc."
    ],
    prereqs: ["U5.S1"]
  }),

  "U5.S5": lesson({
    id: "U5.S5",
    minutes: 10,
    why: r`Composite areas, borders around rectangles and practical coverage or cost items average 1.25 questions per Enhanced ACT form. They blend geometry with the Ask · Pull · Build · Check routine, and two avoidable errors — forgetting to add a border to BOTH sides and forgetting to square unit conversions — cause almost every miss.`,
    intuition: r`Whenever a shaded region looks awkward, rewrite it as Whole minus Cutout (or split it into non-overlapping rectangles and triangles). When a path of uniform width $w$ surrounds a rectangle, it extends past BOTH the left and right edges (adding $2w$ to length) AND both the top and bottom edges (adding $2w$ to width). And whenever a cost is given per square yard while dimensions are in feet, remember that $1\text{ yd}^2 = 3\text{ ft} \times 3\text{ ft} = 9\text{ ft}^2$, never $3\text{ ft}^2$.`,
    rule: {
      label: "Whole minus cutout, double-sided borders and square units",
      latex: r`\text{border outer dims} = (L + 2w) \times (W + 2w);\qquad 1\text{ yd}^2 = 9\text{ ft}^2`,
      summary: "Find shaded regions as whole minus cutout, add 2w (not w) for a uniform border around a rectangle, and square linear conversion factors when converting areas."
    },
    steps: [
      ["Ask for the exact region and target unit", "Underline whether the question wants area, perimeter, or cost in dollars, and check for square feet vs. square yards."],
      ["Pull dimensions and sketch the border or cutout", "Write outer dimensions as L + 2w and W + 2w for a uniform border; convert linear units BEFORE multiplying whenever possible."],
      ["Build Whole minus Cutout (or clean non-overlapping pieces)", "Subtract the inner cutout from the outer shape so corner overlaps are never counted twice."],
      ["Check units and reasonableness", "Verify area units are squared and that the shaded area is strictly smaller than the enclosing rectangle."]
    ],
    ex: [
      [
        "Uniform walkway around a rectangular garden",
        r`A rectangular garden measures $12\text{ ft}$ by $8\text{ ft}$ and is surrounded on all four sides by a uniform walkway $2\text{ ft}$ wide. What is the area of the walkway alone, in square feet?`,
        [
          ["Ask: area of the walkway alone, in square feet."],
          [r`Pull: inner garden $12 \times 8$; uniform border $w = 2$ adds $2(2) = 4\text{ ft}$ to each dimension.`],
          ["Build outer minus inner.", r`\text{Outer} = (12 + 4)(8 + 4) = 16 \cdot 12 = 192;\qquad \text{Walkway} = 192 - (12 \cdot 8) = 192 - 96 = 96\text{ ft}^2`],
          [r`Check: four $2\times 2$ corners ($16$) plus two $12\times 2$ strips ($48$) plus two $8\times 2$ strips ($32$) $= 16 + 48 + 32 = 96\text{ ft}^2$.`]
        ]
      ],
      [
        "Carpet cost with square-unit conversion",
        r`A room is $18\text{ ft}$ long and $12\text{ ft}$ wide. Carpet costs 15 dollars per square yard. What is the total cost of the carpet, in dollars? (Note: $1\text{ yard} = 3\text{ feet}$.)`,
        [
          ["Ask: total carpet cost in dollars."],
          [r`Pull: convert linear feet to yards first: $18\text{ ft} = 6\text{ yd}$ and $12\text{ ft} = 4\text{ yd}$.`],
          ["Build area in square yards, then multiply by 15 dollars.", r`\text{Area} = 6 \cdot 4 = 24\text{ yd}^2,\qquad \text{Cost} = 24 \cdot 15 = 360\text{ dollars}`],
          [r`Check via square feet: $18 \cdot 12 = 216\text{ ft}^2$, divided by $9\text{ ft}^2/\text{yd}^2$ gives $24\text{ yd}^2$ and 360 dollars.`]
        ]
      ]
    ],
    traps: [
      ["Adding w instead of 2w for a surrounding border", r`A 2-ft walkway on all four sides makes a $12\times 8$ garden $16\times 12$, not $14\times 10$.`, r`(12+2)(8+2) - 96 = 44`, r`(12+4)(8+4) - 96 = 96`],
      ["Dividing square feet by 3 instead of 9 for square yards", r`Because $1\text{ yd} = 3\text{ ft}$, $1\text{ yd}^2 = 3^2 = 9\text{ ft}^2$.`, r`\frac{216\text{ ft}^2}{3} = 72\text{ yd}^2`, r`\frac{216\text{ ft}^2}{9} = 24\text{ yd}^2`]
    ],
    dbg: {
      prompt: "A 10 ft by 6 ft pool has a 1 ft wide deck around all four sides. Find the area of the deck. Find the first line that goes wrong.",
      lines: ["~Add 1 ft to length and width for the outer rectangle", r`\text{Outer} = (10 + 1)(6 + 1) = 77\text{ ft}^2`, r`\text{Deck} = 77 - 60 = 17\text{ ft}^2`],
      err: 0,
      reasons: ["A deck on all four sides adds 1 ft on EACH side (2 ft total) to both length and width: 12 × 8 = 96, deck = 36 ft².", "You should add 60 instead of subtracting 60.", "The area of the pool is 10 + 6 = 16 ft²."],
      counter: "Even just the two long 10×1 edges and two 6×1 edges total 32 ft² before the four 1×1 corners (36 ft² total), so 17 ft² is way too small.",
      fixed: r`\text{Outer} = (10 + 2)(6 + 2) = 96 \implies \text{Deck} = 96 - 60 = 36\text{ ft}^2`
    },
    contrast: [
      "Converting area units safely",
      "Wrong: divide area by 3",
      r`\frac{216\text{ ft}^2}{3} = 72\text{ yd}^2`,
      "Treats square yards as 3 square feet, tripling the true cost.",
      "Right: convert sides first (or ÷ 9)",
      r`\frac{18}{3}\cdot\frac{12}{3} = 6\cdot 4 = 24\text{ yd}^2`,
      "Both length and width divide by 3, so area divides by 3² = 9."
    ],
    prereqs: ["U5.S1"]
  }),

  "U5.S6": lesson({
    id: "U5.S6",
    minutes: 10,
    why: r`Coordinate geometry averages 1.75 items per Enhanced ACT form, more than most geometry skills. It covers distance, midpoint, fractional points along a segment, the area of a triangle on a grid, and circle equations. Most mistakes come from signs or from starting at the wrong endpoint.`,
    intuition: r`**Distance** uses the Pythagorean theorem on the coordinate grid. Find the horizontal run $\Delta x$ and the vertical rise $\Delta y$. Square both, add, and take the square root.

The **midpoint** averages the two x-values and averages the two y-values.

For a point $1/4$ of the way from $R$ to $T$, start at $R$ and add $1/4$ of the directed step $(T - R)$.

A **circle** with center $(h, k)$ and radius $r$ is every point $(x, y)$ at distance $r$ from $(h, k)$: $(x - h)^2 + (y - k)^2 = r^2$.`,
    rule: {
      label: "Distance, midpoint, section point and circle equation",
      latex: r`d = \sqrt{(x_2-x_1)^2+(y_2-y_1)^2},\quad M = \left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right),\quad (x-h)^2+(y-k)^2=r^2`,
      summary: "For distance, square Δx and Δy. For a midpoint, average the coordinates. For a fraction of a segment, step from the starting endpoint that is named. For a circle's radius, take the square root of the right side."
    },
    steps: [
      ["Compute Δx and Δy carefully with signs", "Subtract coordinates to find run and rise (or count grid steps), then apply d = √(Δx² + Δy²)."],
      ["Step from the named starting point for fractional sections", "A point f of the way from R to T is R + f(T - R); double-check which endpoint is named first."],
      ["Read center and radius from circle equations", "In (x - h)² + (y - k)² = r², flip the signs inside for center (h, k) and take √(r²) for radius r."],
      ["Verify with Desmos geometry functions (C11)", "Implicit circles, distance() and midpoint() all work on the ACT Desmos build."]
    ],
    ex: [
      [
        "Fractional point along a segment and distance",
        r`Find the point $\frac{1}{4}$ of the way from $R(2, 5)$ to $T(10, -3)$, and find the distance between $(-2, 1)$ and $(4, 9)$.`,
        [
          [r`Start at $R(2, 5)$ and add $\frac{1}{4}$ of $(T - R) = (8, -8)$.`, r`x = 2 + \frac{1}{4}(10 - 2) = 4,\qquad y = 5 + \frac{1}{4}(-3 - 5) = 3 \implies (4,\ 3)`],
          [r`For distance between $(-2, 1)$ and $(4, 9)$, compute $\Delta x = 6$ and $\Delta y = 8$.`, r`d = \sqrt{6^2 + 8^2} = \sqrt{36 + 64} = \sqrt{100} = 10`]
        ]
      ],
      [
        "Reading center and radius of a circle",
        r`What are the center and radius of the circle $(x - 3)^2 + (y + 2)^2 = 25$?`,
        [
          ["Flip the signs inside the squares for the center.", r`\text{Center} = (3,\ -2)`],
          ["Take the square root of the right-hand side for the radius.", r`r = \sqrt{25} = 5`]
        ]
      ]
    ],
    traps: [
      ["Starting a section fraction from the wrong endpoint", r`$\frac{1}{4}$ of the way from $R(2, 5)$ to $T(10, -3)$ is $(4, 3)$ (near $R$), not $(8, -1)$ (which is $\frac{1}{4}$ from $T$ to $R$).`, r`(8, -1)`, r`(2,5) + \frac{1}{4}(8,-8) = (4, 3)`],
      ["Subtracting inside the distance formula or forgetting to square signs", r`$(-2 - 4)^2 = (-6)^2 = +36$, never $-36$, and distance adds the two squares.`, r`\sqrt{8^2 - 6^2}`, r`\sqrt{6^2 + 8^2} = 10`]
    ],
    dbg: {
      prompt: "Find the point 1/4 of the way from R(2, 5) to T(10, -3). Find the first line that goes wrong.",
      lines: [r`\Delta x = 10 - 2 = 8,\quad \Delta y = -3 - 5 = -8`, r`x = 10 - \frac{1}{4}(8) = 8`, r`y = -3 - \frac{1}{4}(-8) = -1`],
      err: 1,
      reasons: ["Stepping 1/4 from T backward lands 3/4 of the way from R to T; start at R(2, 5) and add (1/4)(8, -8) to get (4, 3).", "Δy should be 5 - 3 = 2.", "You must multiply by 4 instead of 1/4."],
      counter: "The midpoint of R(2, 5) and T(10, -3) is (6, 1), so 1/4 of the way from R must be closer to R (x = 4), not past the midpoint at x = 8.",
      fixed: r`x = 2 + \frac{1}{4}(8) = 4,\quad y = 5 + \frac{1}{4}(-8) = 3 \implies (4,\ 3)`
    },
    contrast: [
      "Midpoint vs. distance formula",
      "Midpoint averages coordinates (+)",
      r`M = \left(\frac{-2 + 4}{2},\ \frac{1 + 9}{2}\right) = (1,\ 5)`,
      "Adds coordinates and divides by 2 to locate the halfway point.",
      "Distance subtracts coordinates (-)",
      r`d = \sqrt{(4 - (-2))^2 + (9 - 1)^2} = 10`,
      "Subtracts coordinates to measure run and rise, then squares and sums."
    ],
    prereqs: ["U2.S2", "U5.S3"]
  })
};
