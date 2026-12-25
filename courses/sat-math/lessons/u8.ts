/** Unit 8 lessons: angles, similarity, right triangles, trigonometry and radians. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U8_LESSONS: Record<string, Lesson> = {
  "U8.S1": lesson({
    id: "U8.S1",
    minutes: 12,
    why: r`Angle questions use a short list of facts in the right order: angles on a line, vertical angles, parallel lines and a transversal, and the sum of the angles in a polygon. Mark each angle as you find it, so you can follow your own reasoning and catch arithmetic mistakes.`,
    intuition: r`Angles on a straight line add to $180^\circ$, and angles around a point add to $360^\circ$. Where two lines cross, opposite angles are equal. These are **vertical angles**.

A line that cuts two parallel lines is a **transversal**. Matching angles are equal. Angles between the parallel lines on the same side of the transversal add to $180^\circ$. These are **co-interior angles**.

The angles inside a triangle add to $180^\circ$. Inside a polygon with $n$ sides, they add to $180(n - 2)$ degrees.`,
    rule: { label: "Angle facts", latex: r`\text{triangle}=180^\circ,\quad \text{polygon}=180(n-2)^\circ`, summary: "A line is 180, a point is 360, vertical angles are equal, co-interior angles between parallels add to 180." },
    steps: [
      ["Mark what you know", "Write each given angle on the figure."],
      ["Find the next angle", "Use a line, vertical angles, or parallel lines to get one more."],
      ["Repeat until the target", "Each new angle should come from one fact."]
    ],
    ex: [
      ["Parallel lines", r`Two parallel lines are cut by a transversal. One angle is $65^\circ$. What is the angle on the same side between the parallels, adjacent to it on the line?`, [["Angles on a straight line add to $180^\\circ$."], ["$180 - 65 = 115$."], ["The angle is $115^\\circ$."]]],
      ["Polygon", r`What is the sum of the interior angles of a hexagon?`, [["A hexagon has $n = 6$ sides."], ["$180(6 - 2) = 720$."], ["The sum is $720^\\circ$. Each angle of a regular hexagon is $720/6 = 120^\\circ$."]]]
    ],
    traps: [["Using 360 for a triangle", r`A triangle's angles add to 180, not 360.`, r`50+60+x=360`, r`50+60+x=180`]],
    dbg: { prompt: "A triangle has angles of 50, 60 and x degrees. Find the first wrong line.", lines: ["50+60+x=360", "110+x=360", "x=250"], err: 0, reasons: ["A triangle's angles add to 180, not 360", "The angles 50 and 60 should be multiplied", "x should equal 110, the sum of the other two"], counter: "A triangle cannot have an angle of 250 degrees.", fixed: r`50+60+x=180\Rightarrow x=70` },
    contrast: ["Two angle sums", "Triangle", r`180^\circ`, "Three angles on the inside.", "Polygon with n sides", r`180(n-2)^\circ`, "Split into n - 2 triangles."]
  }),

  "U8.S2": lesson({
    id: "U8.S2",
    minutes: 14,
    why: r`Similar triangles turn a missing side into a proportion, and the area of similar figures changes by the square of the scale factor. The altitude drawn to the hypotenuse of a right triangle also creates similar triangles, and the SAT uses this in harder questions.`,
    intuition: r`Similar figures have equal angles and proportional sides. The scale factor $k$ is the ratio of matching sides, so any side in one figure is $k$ times the matching side in the other.

Areas scale by $k^2$, because both dimensions change.

Match sides by position, such as shortest to shortest, so the proportion compares like with like.`,
    rule: { label: "Scale factor", latex: r`\frac{\text{new side}}{\text{old side}}=k,\quad \frac{\text{new area}}{\text{old area}}=k^2`, summary: "Match corresponding sides. Areas scale by k squared." },
    steps: [
      ["Match the sides", "Pair shortest with shortest, longest with longest."],
      ["Find k", "Divide a known new side by its old side."],
      ["Apply k", "Multiply sides by k; multiply areas by k squared."]
    ],
    ex: [
      ["A missing side", r`Triangle $ABC$ has sides 6, 8 and 10. A similar triangle has its shortest side equal to 9. What is its longest side?`, [["The scale factor is $9/6 = 1.5$."], ["The longest side is $10 \\times 1.5 = 15$."], ["The middle side is 12."]]],
      ["Area scaling", r`A triangle has area 4. A similar triangle has sides 3 times as long. What is its area?`, [["The scale factor is $k = 3$."], ["Area scales by $k^2 = 9$."], ["The area is $4 \\times 9 = 36$."]]],
      ["Altitude to the hypotenuse", r`In right triangle $ABC$, the altitude from the right angle divides the hypotenuse into pieces of length 4 and 9. How long is the altitude?`, [["The altitude makes two smaller right triangles. Both are similar to the large one, because each shares an acute angle with it. So they are similar to each other."], ["In one small triangle, the altitude $h$ is the long leg and 4 is the short leg. In the other, 9 is the long leg and $h$ is the short leg. Match long to short.", r`\frac{h}{4} = \frac{9}{h}`], ["Cross multiply: $h^2 = 36$, so $h = 6$. Check: $6/4$ and $9/6$ both equal 1.5."]]]
    ],
    traps: [["Scaling area by k", r`If lengths triple, the area is multiplied by 9, not 3.`, r`4\times3=12`, r`4\times9=36`]],
    dbg: { prompt: "Find the first wrong line: lengths are tripled, original area 4.", lines: [r`k=3`, r`\text{new area}=4\times3`, r`=12`], err: 1, reasons: ["Area scales by 3 squared, which is 9", "Area scales by 2 times 3, which is 6", "Area stays at 4, because the shape is the same"], counter: "A triangle with tripled sides covers 9 copies of the original, which is 36.", fixed: r`4\times9=36` },
    contrast: ["Lengths versus areas", "Lengths", r`\times k`, "Every side multiplies by k.", "Areas", r`\times k^2`, "Area multiplies by k squared."]
  }),

  "U8.S3": lesson({
    id: "U8.S3",
    minutes: 14,
    why: r`Right triangles appear in many geometry questions, and a few shapes come up repeatedly: the 3-4-5 family, 5-12-13, 8-15-17, and the two special triangles. Recognizing one saves you the Pythagorean theorem. Composite figures split into rectangles and triangles.`,
    intuition: r`The Pythagorean theorem relates the legs and the hypotenuse of a right triangle. Some whole-number triples satisfy it, and so do their multiples. For example, 6-8-10 is 3-4-5 doubled.

The 45-45-90 triangle has two equal legs. Its hypotenuse is a leg times $\sqrt{2}$.

The 30-60-90 triangle has a hypotenuse twice the short leg. Its long leg is the short leg times $\sqrt{3}$.

A composite figure splits into pieces whose areas add.`,
    rule: { label: "Pythagorean and special triangles", latex: r`a^2+b^2=c^2,\quad 45\text{-}45\text{-}90:\ 1:1:\sqrt{2},\quad 30\text{-}60\text{-}90:\ 1:\sqrt{3}:2`, summary: "Know 3-4-5, 5-12-13, 8-15-17 and their multiples. Split composite figures into simple pieces." },
    steps: [
      ["Spot the triple", "Do two sides match a known triple or a multiple?"],
      ["Use the special ratios", "With equal legs, multiply a leg by $\\sqrt{2}$ to get the hypotenuse. With angles of $30^\\circ$ and $60^\\circ$, the sides are in the ratio $1 : \\sqrt{3} : 2$."],
      ["Split composites", "Draw lines to make rectangles and triangles, then add or subtract areas."]
    ],
    ex: [
      ["A special triangle", r`A 45-45-90 triangle has legs of length 7. What is its hypotenuse?`, [["The hypotenuse is the leg times $\\sqrt{2}$."], ["Hypotenuse $= 7\\sqrt{2} \\approx 9.9$."]]],
      ["Composite figure", r`A figure is made of a $10 \times 6$ rectangle with a right triangle of legs 6 and 8 attached to one 6-unit side. What is the total area?`, [["Rectangle: $10 \\times 6 = 60$."], ["Triangle: $\\tfrac{1}{2}(6)(8) = 24$."], ["Total area $= 84$."]]]
    ],
    traps: [["Calling a leg the hypotenuse", r`In 5-12-13, the hypotenuse is the longest side, 13. Using 12 as the hypotenuse breaks the theorem.`, r`5^2+13^2=12^2`, r`5^2+12^2=13^2`]],
    dbg: { prompt: "Find the first wrong line for a right triangle with legs 6 and 8.", lines: [r`a^2+b^2=c^2`, r`6+8=c`, r`c=14`], err: 1, reasons: ["The legs must be squared before adding", "The hypotenuse should be 6 times 8", "c should be 2"], counter: "A hypotenuse of 14 would equal the sum of the two legs, 6 + 8. In a triangle, the longest side must be less than the sum of the other two.", fixed: r`36+64=100,\ c=10` },
    contrast: ["Two special triangles", "45-45-90", r`1:1:\sqrt{2}`, "Two equal legs.", "30-60-90", r`1:\sqrt{3}:2`, "Hypotenuse is twice the short leg."]
  }),

  "U8.S4": lesson({
    id: "U8.S4",
    minutes: 16,
    why: r`Right-triangle trigonometry questions ask for a ratio, a missing side, or an equal pair of sine and cosine. The ratios are the same in every similar triangle, so you can often skip the angle entirely. The calculator, though, must be in Degrees mode, and that is a point to check each time.`,
    intuition: r`For an acute angle in a right triangle, sine is the opposite side over the hypotenuse, cosine is the adjacent side over the hypotenuse, and tangent is the opposite over the adjacent. The word SOHCAHTOA keeps them in order. Sine of an angle equals cosine of its complement, so sine of 37 degrees equals cosine of 53 degrees. Similar triangles share the same ratios, which means a scaled triangle gives the same sine.`,
    rule: { label: "SOHCAHTOA and cofunctions", latex: r`\sin\theta=\tfrac{\text{opp}}{\text{hyp}},\ \cos\theta=\tfrac{\text{adj}}{\text{hyp}},\ \tan\theta=\tfrac{\text{opp}}{\text{adj}},\ \sin\theta=\cos(90^\circ-\theta)`, summary: "Label the sides from the angle's point of view. Sine of an angle equals cosine of its complement. Keep the calculator in degrees." },
    steps: [
      ["Label the sides", "From the given angle, name opposite, adjacent and hypotenuse."],
      ["Pick the ratio", "SOH, CAH or TOA, based on the two sides involved."],
      ["Use similarity or cofunctions", "A scaled triangle keeps the ratio. Sine of an angle is cosine of its complement."],
      ["Check the mode", "Make sure the calculator is set to Degrees."]
    ],
    ex: [
      ["A ratio", r`In a right triangle with legs 3 and 4 and hypotenuse 5, what is $\sin A$ if angle $A$ is opposite the side of length 3?`, [["$\\sin A = \\text{opp}/\\text{hyp} = 3/5$."], ["Also $\\cos A = 4/5$ and $\\tan A = 3/4$."]]],
      ["Cofunction", r`If $\sin 37^\circ \approx 0.6018$, what is $\cos 53^\circ$?`, [["The angles are complements: $37 + 53 = 90$."], ["So $\\cos 53^\\circ = \\sin 37^\\circ \\approx 0.6018$."], ["Desmos path: set the calculator to Degrees first, then type both (Hack Card H14A)."]]]
    ],
    traps: [["Swapping opposite and adjacent", r`The opposite side depends on the angle chosen. Re-label the sides when you change angles.`, r`\sin A=\tfrac{4}{5}`, r`\sin A=\tfrac{3}{5}`]],
    dbg: { prompt: "In a 3-4-5 right triangle, angle A is opposite the side of length 3. What is sin A? Find the first wrong line.", lines: ["~Opposite A is 3, next to A is 4, and the hypotenuse is 5", r`\sin A=\tfrac{\text{adjacent}}{\text{hypotenuse}}`, r`\sin A=\tfrac{4}{5}`], err: 1, reasons: ["Sine is opposite over hypotenuse", "Sine is opposite over adjacent", "Sine is hypotenuse over opposite"], counter: "Opposite over hypotenuse gives 3/5, which matches cos of the other acute angle.", fixed: r`\sin A=\tfrac{3}{5}` }
  }),

  "U8.S5": lesson({
    id: "U8.S5",
    minutes: 14,
    why: r`Angles can be measured in degrees or in radians, and the SAT uses both. In this lesson you will change one into the other and learn the exact sine, cosine and tangent of $30^\circ$, $45^\circ$ and $60^\circ$. Knowing these values lets you catch the most common error here: a calculator left in the wrong angle mode.`,
    intuition: r`Change $60^\circ$ to radians. Multiply by $\frac{\pi}{180}$:

$60 \cdot \frac{\pi}{180} = \frac{\pi}{3}$

A **radian** is another unit for angles, the way a meter is another unit for length. An angle of 1 radian at the center of a circle cuts off an arc exactly as long as the radius. A half turn is $180^\circ$, and it is also $\pi$ radians. That is why one degree is $\frac{\pi}{180}$ of a radian.

To go back, multiply by $\frac{180}{\pi}$:

$\frac{\pi}{3} \cdot \frac{180}{\pi} = 60$ degrees

Three **special angles** have exact values to memorize.

$30^\circ$ or $\frac{\pi}{6}$: $\sin = \frac{1}{2}$, $\cos = \frac{\sqrt{3}}{2}$, $\tan = \frac{\sqrt{3}}{3}$

$45^\circ$ or $\frac{\pi}{4}$: $\sin = \frac{\sqrt{2}}{2}$, $\cos = \frac{\sqrt{2}}{2}$, $\tan = 1$

$60^\circ$ or $\frac{\pi}{3}$: $\sin = \frac{\sqrt{3}}{2}$, $\cos = \frac{1}{2}$, $\tan = \sqrt{3}$

Notice that $\sin 30^\circ = \cos 60^\circ$ and $\sin 60^\circ = \cos 30^\circ$. The two angles add to $90^\circ$, so in a right triangle the side opposite one angle is adjacent to the other.

A calculator has two **angle modes**, degrees and radians. The mode must match the unit of the angle you type. In the wrong mode the calculator still gives a number. It can look reasonable and be wrong.`,
    rule: { label: "Convert and match the mode", latex: r`180^\circ=\pi\ \text{rad},\quad \sin 30^\circ=\tfrac{1}{2}`, summary: "Multiply by $\\frac{\\pi}{180}$ to change degrees to radians. Multiply by $\\frac{180}{\\pi}$ to change radians to degrees. Match the calculator's mode to the unit you type." },
    steps: [
      ["Convert", "For degrees to radians, multiply by $\\frac{\\pi}{180}$. For radians to degrees, multiply by $\\frac{180}{\\pi}$."],
      ["Use special values", "Recall the exact sine, cosine and tangent of $30^\\circ$, $45^\\circ$ and $60^\\circ$."],
      ["Check the mode", "Degrees for degree angles, radians for radian angles."]
    ],
    ex: [
      ["Converting", r`What is $120^\circ$ in radians?`, [["Multiply by $\\pi/180$.", r`120\cdot\frac{\pi}{180}=\frac{2\pi}{3}`], ["Check: half of 180 is $\\pi/2$, and 120 is a bit more than 90, so $2\\pi/3 \\approx 2.09$ fits."]]],
      ["The mode trap", r`What is $\sin 30$ when 30 is an angle in degrees?`, [["In Degrees mode, $\\sin 30^\\circ = 0.5$."], ["In Radians mode, the calculator reads 30 as 30 radians and shows about $-0.988$."], ["Check the mode first (this is the Desmos DEG/RAD trap)."]]]
    ],
    traps: [["Leaving the calculator in the wrong mode", r`$\sin 30$ is $0.5$ in degrees but about $-0.988$ in radians.`, r`\sin 30=-0.988\ (\text{radian mode})`, r`\sin 30^\circ=0.5`]],
    dbg: { prompt: "Find the first wrong line: sin 30 degrees in a calculator.", lines: ["~Type sin(30)", "~The display shows -0.988", "~So sin 30 degrees is about -0.988"], err: 2, reasons: ["The calculator was in Radians mode", "The 30 should be typed as 0.30, a decimal", "The screen should be read as +0.988"], counter: "The sine of 30 degrees is 1/2, which is positive. In Radians mode, the calculator found the sine of 30 radians instead.", fixed: r`\text{switch to Degrees: }0.5` },
    contrast: ["Two units", "Degrees", r`30^\circ`, "Calculator in Degrees mode.", "Radians", r`\tfrac{\pi}{6}`, "Calculator in Radians mode."]
  })
};
