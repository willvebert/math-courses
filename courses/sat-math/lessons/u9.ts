/** Unit 9 lessons: circles, arcs, solids and the Desmos-traps capstone. */
import type { Lesson } from "@vdm/contracts";
import { fiveStep, lesson } from "./kit.ts";

const r = String.raw;

export const U9_LESSONS: Record<string, Lesson> = {
  "U9.S1": lesson({
    id: "U9.S1",
    minutes: 16,
    why: r`A circle equation holds the center and the radius, and questions ask for one of them, often from an equation that has not been tidied. Completing the square turns an expanded equation into standard form, and typing it into Desmos as an implicit curve lets you read the center straight off the graph.`,
    intuition: r`The standard form of a circle says that the distance from any point to the center equals the radius, so the right side is the radius squared. A minus sign inside each bracket flips the sign of the center coordinate. If the equation is expanded, group the x terms and the y terms, add the square of half the coefficient to both sides for each, and rewrite as perfect squares. Take the square root only at the end, and remember the right side is not yet the radius.`,
    rule: { label: "Standard form", latex: r`(x-h)^2+(y-k)^2=r^2`, summary: "Center (h, k), radius r. The right side is r squared. Complete the square to reach this form." },
    steps: [
      ["Group", "Put x terms together and y terms together."],
      ["Complete each square", "Add the square of half the coefficient to both sides."],
      ["Rewrite", "Express each group as a perfect square."],
      ["Read the center and radius", "Flip the signs for the center, and take the square root of the right side."]
    ],
    ex: [
      ["Completing the square", r`The equation $x^2 + y^2 - 6x + 8y = -9$ describes a circle. What are its center and radius?`, [["Add $9$ and $16$ to both sides.", r`(x^2 - 6x + 9) + (y^2 + 8y + 16) = -9 + 9 + 16`], ["Rewrite.", r`(x - 3)^2 + (y + 4)^2 = 16`], ["The center is $(3, -4)$ and the radius is $\\sqrt{16} = 4$. Desmos path: type the equation as printed and read the center from the graph (Hack Card H11)."]]],
      ["Writing the equation", r`A circle has center $(-2, 5)$ and radius 3. Which equation describes it?`, [["Flip the signs of the center."], ["Square the radius.", r`(x + 2)^2 + (y - 5)^2 = 9`]]]
    ],
    traps: [["Reading the radius as the right side", r`If the right side is 16, the radius is 4, not 16.`, r`r=16`, r`r=\sqrt{16}=4`]],
    dbg: { prompt: "Find the first wrong line.", lines: [r`x^2+y^2-6x+8y=-9`, r`(x-3)^2+(y+4)^2=-9`, r`\text{no real circle}`], err: 1, reasons: ["9 and 16 must be added on the right too", "The signs inside both parentheses are reversed", "The right side should be 9, because a radius is positive"], counter: "Expanding (x - 3)^2 + (y + 4)^2 gives x^2 + y^2 - 6x + 8y + 25, which is 25 more than the original left side.", fixed: r`(x-3)^2+(y+4)^2=16` },
    refresher: "REF.QUAD_TOOLKIT"
  }),

  "U9.S2": lesson({
    id: "U9.S2",
    minutes: 14,
    why: r`Arc length and sector area each use a fraction of the circle, and once you have the fraction the formulas are short. Questions also use central angles, inscribed angles and tangents. The angle theorems for these let you skip long calculations.`,
    intuition: r`An arc is a fraction of the circle's circumference, and a sector is the same fraction of its area. The fraction is the central angle divided by $360^\circ$.

An **inscribed angle** has its vertex on the circle. It is half of the central angle that cuts the same arc.

A **tangent line** touches the circle at one point. It is perpendicular to the radius drawn there.`,
    rule: { label: "Use the fraction of the circle", latex: r`\text{arc}=\tfrac{\theta}{360}\cdot2\pi r,\quad \text{sector}=\tfrac{\theta}{360}\cdot\pi r^2`, summary: "Fraction = angle over 360. An inscribed angle is half the central angle. A tangent is perpendicular to the radius." },
    steps: [
      ["Find the fraction", "Write the angle over 360."],
      ["Apply to the whole", "Multiply by the circumference for arc length and by the area for a sector."],
      ["Use the angle theorems", "Inscribed is half of central. Tangent meets the radius at 90 degrees."]
    ],
    ex: [
      ["Arc and sector", r`A circle has radius 6. What are the arc length and the sector area for a central angle of $60^\circ$?`, [["The fraction is $60/360 = 1/6$."], ["Arc length $= \\tfrac{1}{6}(2\\pi \\cdot 6) = 2\\pi$."], ["Sector area $= \\tfrac{1}{6}(\\pi \\cdot 36) = 6\\pi$."]]],
      ["Inscribed angle", r`A central angle measures $100^\circ$. What is an inscribed angle on the same arc?`, [["An inscribed angle is half the central angle."], ["$100/2 = 50$, so the angle is $50^\\circ$."]]],
      ["Tangent line", r`A circle has center $O$ and radius 5. Line $PT$ is tangent to the circle at $T$, and $OP = 13$. How long is segment $PT$?`, [["The radius $OT$ is perpendicular to the tangent at $T$, so triangle $OTP$ has a right angle at $T$. The hypotenuse is $OP = 13$."], ["Use the Pythagorean theorem.", r`PT^2 = 13^2 - 5^2 = 169 - 25 = 144`], ["So $PT = 12$. This is a 5-12-13 triangle."]]]
    ],
    traps: [["Using the central angle for an inscribed angle", r`An inscribed angle is half the central angle on the same arc.`, r`100^\circ`, r`50^\circ`]],
    dbg: { prompt: "Find the first wrong line for an arc of 60 degrees in a circle of radius 6.", lines: [r`\text{circumference}=2\pi\cdot6=12\pi`, r`\text{arc}=60\cdot12\pi`, r`\text{arc}=720\pi`], err: 1, reasons: ["The angle must become the fraction 60/360 first", "The radius should be squared first, giving 36", "The circumference should be 6 pi, not 12 pi"], counter: "An arc cannot be longer than the whole circumference, 12 pi, and 720 pi is far larger.", fixed: r`\tfrac{60}{360}\cdot2\pi\cdot6=2\pi` },
    contrast: ["Arc versus sector", "Arc length", r`\tfrac{\theta}{360}\cdot2\pi r`, "A piece of the circumference.", "Sector area", r`\tfrac{\theta}{360}\cdot\pi r^2`, "A piece of the area."]
  }),

  "U9.S3": lesson({
    id: "U9.S3",
    minutes: 18,
    why: r`Questions about solid figures combine formulas from the Reference Sheet with careful reading. Three details cause most mistakes: a diameter given when the formula needs the radius, a slant height given in place of a height, and a scale factor that must be cubed for volume. Sketching the figure first helps you catch all three.`,
    intuition: r`**1. Add the pieces.** A cone sits on top of a cylinder. Both have radius 3. The cylinder is 4 tall and the cone is 2 tall.

Cylinder: $\pi r^2 h = \pi(3)^2(4) = 36\pi$

Cone: $\frac{1}{3}\pi r^2 h = \frac{1}{3}\pi(3)^2(2) = 6\pi$

Total: $36\pi + 6\pi = 42\pi$

A solid made of simpler solids is called a **composite solid**. Split it into pieces and add their volumes. The Reference Sheet gives the formulas, but you choose the numbers to put in. If the question gives a **diameter** of 6, the radius is half of it, 3.

**2. Height and slant height.** A pyramid has a square base with side 10 and a height of 12. The **height** goes straight down from the top point to the center of the base. The **slant height** runs down the middle of a triangular face, from the top point to the middle of a base edge. The height, half the base side and the slant height make a right triangle:

$\sqrt{12^2 + 5^2} = \sqrt{169} = 13$

The slant height is 13. The volume formula uses the height, 12.

**3. Scale.** A cube has side 2. Its surface area is $6(2^2) = 24$ and its volume is $2^3 = 8$. Double every length, so the side is 4. The surface area is $6(4^2) = 96$, which is 4 times as large. The volume is $4^3 = 64$, which is 8 times as large.

Here the **scale factor** $k$ is 2, and $4 = 2^2$ and $8 = 2^3$. For any solid, when every length is multiplied by $k$, the surface area is multiplied by $k^2$ and the volume by $k^3$.`,
    rule: { label: "Pieces, formulas, scale", latex: r`V_{\text{cyl}}=\pi r^2h,\quad V_{\text{sphere}}=\tfrac{4}{3}\pi r^3,\quad V\propto k^3`, summary: "Split the solid into pieces. Use the radius, not the diameter. Find a slant height from a right triangle. Cube the scale factor for volume. In the rule, $V \\propto k^3$ means that the volume is multiplied by $k^3$." },
    steps: [
      ["Strip and tag", "Write what the question asks for. Sketch the figure and mark each given length."],
      ["Split the solid", "Break it into cylinders, cones, spheres, pyramids or prisms."],
      ["Choose dimensions carefully", "Use the radius, not the diameter. Use the height in a volume formula, not the slant height."],
      ["Add and check", "Add the volumes and confirm that the units are cubic units."]
    ],
    ex: [
      fiveStep("Capsule tank", r`A tank is a cylinder of radius 3 meters and height 10 meters, topped by a hemisphere of radius 3 meters. What is its volume in cubic meters, in terms of $\pi$?`, "The target is the total volume in terms of pi.", "Cylinder radius 3, height 10; hemisphere radius 3. Both are lengths in meters.", r`Try the cylinder alone: $\pi(9)(10) = 90\pi$, so the volume of each piece comes from a formula.`, [r`Add the cylinder and half a sphere. Half of $36\pi$ is $18\pi$.`, r`90\pi + \tfrac{1}{2}\cdot\tfrac{4}{3}\pi(27) = 90\pi + 18\pi = 108\pi`], r`The hemisphere adds $18\pi$ to $90\pi$, so the total is $108\pi$. The units are cubic meters, as asked.`),
      fiveStep("Scale model", r`A scale model of a building is 1/5 the height of the real building, and its volume is 200 cubic centimeters. What is the volume of the real building in cubic centimeters?`, "The target is the real building's volume.", "The scale from model to real is 5, and the model's volume is 200.", r`Try the length: the real building is 5 times as tall, and volume scales with the cube of the lengths.`, [r`Multiply by $5^3 = 125$.`, r`200 \times 125 = 25{,}000`], r`The real volume is 25,000 cubic centimeters. Multiplying by 5 would give only 1,000, which ignores that volume has three dimensions.`)
    ],
    traps: [["Using the diameter as the radius", r`A cylinder with diameter 8 has radius 4, so $r^2 = 16$, not 64.`, r`\pi(8)^2h`, r`\pi(4)^2h`]],
    dbg: { prompt: "Find the first wrong line for a square pyramid with base side 6 and height 4: the slant height.", lines: [r`\text{slant}^2=6^2+4^2`, r`\text{slant}^2=36+16=52`, r`\text{slant}=\sqrt{52}`], err: 0, reasons: ["The leg should be half of 6, which is 3", "The 6 and 4 should be added before squaring", "The slant height is the same as the height, 4"], counter: "With half the base 3 and height 4, the slant height is 5, a clean 3-4-5 triangle.", fixed: r`\sqrt{3^2+4^2}=5` }
  }),

  "U9.S4": lesson({
    id: "U9.S4",
    minutes: 24,
    why: r`This capstone gathers every Desmos habit from the course into one routine. The calculator is fastest when you point it at the right question, and every hack has a cousin that misleads, so the last skill is knowing when to type, when to trust, and when to put the calculator down and use your head.`,
    intuition: r`Before typing anything, spend two seconds asking what the calculator will show and what it will hide. A solution can be off screen, a hole can be invisible, a slider can look like an answer, and a mode setting can silently change a number. Keep the six traps in mind: the non-x variable slider, the unclicked coordinate, the nonconsecutive table step, the hidden hole, the tilde with the wrong variable, and the Degrees or Radians mismatch. When a problem has a shortcut by hand, such as Vieta, take it.`,
    rule: { label: "The 2-second pre-typing check", summary: "Ask: which variable, which window, which mode, and is there a faster way by hand? Then type, read, and sanity check." },
    steps: [
      ["Triage", "Pick the questions you can answer fast first; flag the long ones."],
      ["Pre-typing check", "Variable renamed to x, mode set, window wide enough, hand shortcut considered."],
      ["Type and read", "Click the gray dots; check residuals and holes."],
      ["Sanity check", "Does the result match the target quantity, the units and the size?"]
    ],
    ex: [
      ["Trap: the hidden hole", r`What is the value of $\dfrac{x^2-9}{x-3}$ at $x = 3$?`, [["Desmos draws a solid line for $x + 3$ and hides the hole."], ["The expression is undefined at 3, so there is no value there."], ["Answer by reading the original expression, not the graph."]]],
      ["Trap: a hand shortcut", r`What is the sum of the solutions of $4x^2 - 20x + 9 = 0$?`, [["Vieta: $-b/a = 20/4 = 5$."], ["No graph or formula is needed. Putting Desmos down is the faster choice."], ["Check the other five traps with the capstone lab."]]],
      ["Full problem: a line that touches a circle", r`In the $xy$-plane, the graph of $y = 2x + c$, where $c$ is a positive constant, is tangent to the circle with equation $(x + 1)^2 + (y + 1)^2 = 5$. What is the value of $c$?`, [
        [r`Choose the approach: "tangent" means the line and the circle share exactly one point. Substitute to get a quadratic, then set its discriminant to 0. The discriminant is $b^2 - 4ac$, and 0 means one solution.`],
        ["Put the line's expression in place of $y$.", r`(x + 1)^2 + (2x + c + 1)^2 = 5`],
        ["Expand and collect terms in $x$.", r`5x^2 + (4c + 6)x + (c^2 + 2c - 3) = 0`],
        ["Set the discriminant equal to 0.", r`(4c + 6)^2 - 4(5)(c^2 + 2c - 3) = 0`],
        ["Simplify and factor.", r`c^2 - 2c - 24 = 0 \Rightarrow (c - 6)(c + 4) = 0`],
        ["The question says $c$ is positive, so $c = 6$."],
        ["Desmos check: graph the circle and $y = 2x + 6$. They touch at one point, $(-3, 0)$."]
      ]],
      ["Full problem: a triangle inside a parabola", r`The graph of $y = x^2 - 14x + k$, where $k$ is a constant, intersects the $x$-axis at points $A$ and $B$ and has its vertex at point $V$. The area of triangle $ABV$ is 64 square units. What is the value of $k$?`, [
        ["Choose the approach: the area needs a base on the $x$-axis and a height down to the vertex. Complete the square, because vertex form shows both."],
        ["Complete the square.", r`y = (x - 7)^2 + k - 49 \Rightarrow V(7, k - 49)`],
        ["Let $w$ be the distance from the axis of symmetry to each $x$-intercept. At an intercept, $y = 0$.", r`w^2 = 49 - k`],
        ["The base is $2w$. The height is $49 - k$, which is also $w^2$.", r`\frac{1}{2}(2w)(w^2) = w^3 = 64 \Rightarrow w = 4`],
        ["Solve for $k$.", r`49 - k = 16 \Rightarrow k = 33`],
        ["Check: $x^2 - 14x + 33 = 0$ gives $x = 3$ and $x = 11$. The base is 8 and the height is 16, so the area is 64."]
      ]]
    ],
    traps: [["Trusting the first picture", r`A graph can hide a hole, an off-screen intersection, or a mode setting. Check the window, the mode and the restrictions before you answer.`, r`\text{trust the first dot}`, r`\text{check window, mode, holes}`]],
    dbg: { prompt: "Find the first wrong line for the sum of the roots of 4x^2 - 20x + 9 = 0.", lines: ["~Graph y = 4x^2 - 20x + 9 and click both zeros", "~The zeros are about 0.5 and 4.5", "~The sum is 4"], err: 2, reasons: ["0.5 + 4.5 is 5, not 4", "The sum should be 0.5 times 4.5, or 2.25", "The sum should be -5, because b is -20"], counter: "Vieta's sum is 20/4 = 5 exactly, and 0.5 + 4.5 = 5.", fixed: r`0.5+4.5=5` }
  })
};
