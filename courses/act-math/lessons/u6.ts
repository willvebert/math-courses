/** Unit 6 lessons: solids, general trig, trig graphs, vectors and matrices. */
import type { Lesson } from "@vdm/contracts";
import { lesson } from "./kit.ts";

const r = String.raw;

export const U6_LESSONS: Record<string, Lesson> = {
  "U6.S1": lesson({
    id: "U6.S1",
    minutes: 6,
    why: r`Three-dimensional solids average one item per Enhanced ACT form: cones, spheres, cylinders, inscribed solids and volume scaling. The ACT sometimes gives an unfamiliar surface-area formula in a note, but it expects you to halve diameters, keep the 1/3 factor on cones and pyramids, and cube scale factors for volume.`,
    intuition: r`Every prism or cylinder is a stack of identical flat slices, so its volume is base area times height, $Bh$.

Pointed solids, cones and pyramids, hold exactly one-third of the cylinder or prism with the same base and height: $\frac{1}{3}Bh$.

When a sphere fits exactly inside a cube, touching every face, the cube's side equals the sphere's diameter, so $r = s/2$.

When every length of a solid is multiplied by $k$, its surface area multiplies by $k^2$ and its volume by $k^3$.`,
    rule: {
      label: "Solids volume and surface area",
      latex: r`V_{\text{cyl}} = \pi r^2 h,\quad V_{\text{cone}} = \frac{1}{3}\pi r^2 h,\quad V_{\text{sphere}} = \frac{4}{3}\pi r^3,\quad SA_{\text{sphere}} = 4\pi r^2`,
      summary: "Halve any given diameter to get r first, keep the 1/3 on cones and pyramids, and scale volumes by k³."
    },
    steps: [
      ["Convert diameter to radius and match units", "Write r = d/2 whenever a diameter is given. Check that the radius and height use the same unit."],
      ["Choose the right base-area and factor", "Prisms/cylinders use Bh; cones/pyramids use (1/3)Bh; spheres use (4/3)πr³ (volume) and 4πr² (surface area)."],
      ["Cube the scale factor for volume ratios", "If every linear dimension multiplies by k, multiply volume by k³ rather than k or k²."]
    ],
    ex: [
      [
        "Volume of a cone given diameter",
        r`A cone-shaped pile of sand has a base diameter of $6\text{ ft}$ and a height of $8\text{ ft}$. What is its volume, in cubic feet?`,
        [
          ["Halve the diameter to get the radius.", r`r = \frac{6}{2} = 3\text{ ft}`],
          [r`Apply $V = \frac{1}{3}\pi r^2 h$.`, r`V = \frac{1}{3}\pi (3)^2 (8) = \frac{1}{3}\pi(72) = 24\pi\text{ ft}^3`]
        ]
      ],
      [
        "Sphere inscribed in a cube and volume scaling",
        r`A sphere fits snugly inside a cube of edge length $6\text{ cm}$. What is the volume of the sphere, and by what factor does that volume grow if every edge doubles?`,
        [
          ["The sphere's diameter equals the cube's edge $6$, so $r = 3$.", r`V = \frac{4}{3}\pi (3)^3 = \frac{4}{3}\pi(27) = 36\pi\text{ cm}^3`],
          ["Doubling every linear dimension ($k = 2$) multiplies volume by $k^3 = 2^3 = 8$."]
        ]
      ]
    ],
    traps: [
      ["Dropping the 1/3 on a cone or pyramid", r`A cone of radius 3 and height 8 has volume $24\pi$, one-third of the cylinder's $72\pi$.`, r`V = \pi(3)^2(8) = 72\pi`, r`V = \frac{1}{3}\pi(3)^2(8) = 24\pi`],
      ["Using diameter instead of radius", r`Plugging $d = 6$ into $\frac{1}{3}\pi r^2 h$ makes the cone volume 4 times too large.`, r`\frac{1}{3}\pi(6)^2(8) = 96\pi`, r`\frac{1}{3}\pi(3)^2(8) = 24\pi`]
    ],
    dbg: {
      prompt: "Find the volume of a cone with radius 4 cm and height 9 cm. Find the first line that goes wrong.",
      lines: [r`V = \pi r^2 h`, r`V = \pi (4)^2 (9)`, r`V = 144\pi\text{ cm}^3`],
      err: 0,
      reasons: ["A cone is one-third of a cylinder, so 1/3 is missing.", "The height should be squared, not the radius.", "The formula should start with 2πr, not πr²."],
      counter: "144π is the full cylinder of radius 4 and height 9; a cone inside that cylinder holds 144π / 3 = 48π cm³.",
      fixed: r`V = \frac{1}{3}\pi(4)^2(9) = 48\pi\text{ cm}^3`
    },
    contrast: [
      "Cylinder vs. cone with same base and height",
      "Cylinder (flat top)",
      r`V = \pi r^2 h = \pi(3)^2(8) = 72\pi`,
      "Full cross-section all the way up: no 1/3 factor.",
      "Cone (tapers to a point)",
      r`V = \frac{1}{3}\pi r^2 h = 24\pi`,
      "Tapers linearly to a vertex, holding exactly one-third of the cylinder."
    ],
    prereqs: ["U5.S2", "U5.S5"]
  }),

  "U6.S2": lesson({
    id: "U6.S2",
    minutes: 6,
    why: r`Each Enhanced ACT form has about one question on general trigonometry: the Law of Sines, the Law of Cosines, unit-circle coordinates or the Pythagorean identity $\sin^2\theta + \cos^2\theta = 1$. Even when the ACT prints a law in a note, you still have to choose the law that matches the parts you are given.`,
    intuition: r`**1. The Law of Cosines.** A triangle has sides 5 and 8, and the angle between them is $60^\circ$. Find the third side, $c$:

$c^2 = 5^2 + 8^2 - 2(5)(8)\cos 60^\circ$

$c^2 = 25 + 64 - 40 = 49$

So $c = 7$. The angle between two known sides is called the **included angle**. Two sides and the included angle is written **SAS**, for side-angle-side. The law works in any triangle, not only right triangles.

It also works when you know all three sides, written **SSS**. Put in 5, 8 and 7, and solve for the angle instead: $49 = 89 - 80\cos C$, so $\cos C = \frac{1}{2}$ and $C = 60^\circ$.

**2. The Law of Sines.** In another triangle, $A = 30^\circ$, the side opposite it is $a = 5$, and $B = 45^\circ$. Find $b$, the side opposite $B$:

$\frac{\sin 30^\circ}{5} = \frac{\sin 45^\circ}{b}$

$b = \frac{5\sin 45^\circ}{\sin 30^\circ} = 5\sqrt{2} \approx 7.07$

This law needs an **opposite pair**: an angle and the side across from it, both known.

So ask one question first. Do you know an angle and its opposite side? If yes, use the Law of Sines. If you know SAS or SSS instead, use the Law of Cosines.

**3. The unit circle.** The **unit circle** has radius 1 and its center at the origin. Measure an angle of $60^\circ$ from the positive x-axis. The point on the circle there is $(\frac{1}{2}, \frac{\sqrt{3}}{2})$, which is $(\cos 60^\circ, \sin 60^\circ)$. At any angle $\theta$, the point is $(\cos\theta, \sin\theta)$.

Every point on this circle fits $x^2 + y^2 = 1$. Check this one: $\frac{1}{4} + \frac{3}{4} = 1$. Put in $x = \cos\theta$ and $y = \sin\theta$, and you get the **Pythagorean identity**:

$\cos^2\theta + \sin^2\theta = 1$`,
    rule: {
      label: "Law of Sines, Law of Cosines and unit circle",
      latex: r`\frac{\sin A}{a}=\frac{\sin B}{b},\qquad c^2 = a^2 + b^2 - 2ab\cos C,\qquad \sin^2\theta + \cos^2\theta = 1`,
      summary: "Use the Law of Sines when you know an angle and its opposite side. Use the Law of Cosines for SAS or SSS. On the unit circle, the point at angle θ is (cos θ, sin θ)."
    },
    steps: [
      ["Choose the Law of Sines or the Law of Cosines", "With an opposite pair (an angle and the side across from it), use the Law of Sines. With SAS (two sides and the included angle) or SSS (three sides), use the Law of Cosines."],
      ["Use the unit circle and Pythagorean identity", "Read (x, y) = (cos θ, sin θ). Find a missing sine or cosine with sin²θ + cos²θ = 1. The quadrant tells you whether the answer is positive or negative."],
      ["Apply cofunctions for complementary angles", "Two angles are complementary when they add to 90°. For any acute angle in a right triangle, sin(θ) = cos(90° - θ). Sine and cosine are called cofunctions."]
    ],
    ex: [
      [
        "Law of Cosines set-up (SAS)",
        r`In $\triangle ABC$, side $a = 7$, side $b = 10$, and the included angle $C = 60^\circ$. What is the length of side $c$?`,
        [
          ["You know two sides and the included angle (SAS), so use the Law of Cosines.", r`c^2 = 7^2 + 10^2 - 2(7)(10)\cos 60^\circ`],
          [r`Substitute $\cos 60^\circ = \frac{1}{2}$ and simplify.`, r`c^2 = 49 + 100 - 140\left(\frac{1}{2}\right) = 149 - 70 = 79 \Rightarrow c = \sqrt{79}`]
        ]
      ],
      [
        "Unit-circle identity and cofunction",
        r`If $\sin\theta = \frac{3}{5}$ and $0^\circ < \theta < 90^\circ$, find $\cos\theta$. Also write $\sin 25^\circ$ as a cosine of an acute angle.`,
        [
          [r`Use $\sin^2\theta + \cos^2\theta = 1$ with $\cos\theta > 0$ in Quadrant I.`, r`\cos^2\theta = 1 - \left(\frac{3}{5}\right)^2 = \frac{16}{25} \Rightarrow \cos\theta = \frac{4}{5}`],
          [r`Complementary cofunction: $90^\circ - 25^\circ = 65^\circ$, so $\sin 25^\circ = \cos 65^\circ$.`]
        ]
      ]
    ],
    traps: [
      ["Using Law of Sines on an SAS triangle", r`When you know $a$, $b$ and the included angle $C$, there is no opposite pair. The Law of Sines would have two unknowns, so use the Law of Cosines.`, r`\frac{\sin 60^\circ}{7} = \frac{\sin B}{10}`, r`c^2 = 7^2 + 10^2 - 2(7)(10)\cos 60^\circ`],
      ["Evaluating Law of Cosines in radians", r`Typing $\cos(60)$ in radian mode gives $-0.952$ instead of $0.5$. Check for degree mode first.`, r`\cos(60\text{ rad}) \approx -0.95`, r`\cos 60^\circ = 0.5`]
    ],
    dbg: {
      prompt: "In triangle ABC, a = 6, b = 8 and included angle C = 60°. Find c. Find the first line that goes wrong.",
      lines: [r`c^2 = 6^2 + 8^2 - 2(6)(8)\sin 60^\circ`, r`c^2 = 100 - 96(0.866) \approx 16.9`, r`c \approx 4.1`],
      err: 0,
      reasons: ["The formula uses cos C, not sin C.", "The last term should be added, not subtracted.", "The Law of Sines is needed for any 60° angle."],
      counter: "With cos 60° = 0.5, c² = 36 + 64 - 48 = 52, so c ≈ 7.21. A length of 4.1 would make c the shortest side, so C would be the smallest angle. With sides 6, 8 and 4.1, that angle would be less than 60°, so 4.1 cannot be right.",
      fixed: r`c^2 = 6^2 + 8^2 - 2(6)(8)\cos 60^\circ = 52 \Rightarrow c = \sqrt{52}`
    },
    contrast: [
      "Law of Sines vs. Law of Cosines",
      "Known: opposite pair (A, a) and b",
      r`\frac{\sin A}{a} = \frac{\sin B}{b}`,
      "One complete angle-side pair unlocks every other angle-side pair.",
      "Known: two sides + included angle (a, C, b)",
      r`c^2 = a^2 + b^2 - 2ab\cos C`,
      "No opposite pair is complete, so Law of Cosines builds the missing third side."
    ],
    prereqs: ["U5.S3"]
  }),

  "U6.S3": lesson({
    id: "U6.S3",
    minutes: 6,
    why: r`Sine and cosine graph questions appear on roughly half of Enhanced ACT forms. They almost always ask for the amplitude, period or midline, or ask you to match an equation to a wave. The most common mistake is swapping the amplitude $|A|$ with the period, $360^\circ/|B|$ or $2\pi/|B|$.`,
    intuition: r`In $y = A\sin(Bx) + D$, or the same with cosine, each constant does one job.

$D$ gives the **midline**, the horizontal line $y = D$ halfway between the highest and lowest points.

$|A|$ is the **amplitude**, the vertical distance from the midline to a peak. It is half of the total height, never the full distance from valley to peak.

$|B|$ counts how many full cycles fit into $360^\circ$, or $2\pi$ radians. A larger $|B|$ squeezes the wave into a shorter **period**: $360^\circ/|B|$, or $2\pi/|B|$.`,
    rule: {
      label: "Amplitude, period and midline",
      latex: r`y = A\sin(Bx) + D:\quad \text{amp} = |A|,\quad \text{period} = \frac{360^\circ}{|B|} \text{ (or } \frac{2\pi}{|B|}\text{)},\quad \text{midline } y = D`,
      summary: "Amplitude is half of (max - min), midline is the average of max and min, and period is 360°/|B| in degrees or 2π/|B| in radians."
    },
    steps: [
      ["Find midline D and amplitude |A| from max and min", "Midline D = (max + min)/2 and amplitude |A| = (max - min)/2."],
      ["Compute period from B (never swap A and B)", "Period = 360°/|B| (degrees) or 2π/|B| (radians). Larger |B| means a shorter period."],
      ["Distinguish sine vs. cosine at x = 0", "Unshifted sine starts at the midline heading up (if A > 0); unshifted cosine starts at a peak (A > 0) or valley (A < 0)."]
    ],
    ex: [
      [
        "Reading amplitude, period and midline from an equation",
        r`For $y = 4\sin(3x) - 2$ (with $x$ in degrees), find the amplitude, period, midline and range.`,
        [
          ["Read $|A| = 4$ for amplitude and $D = -2$ for midline.", r`\text{amp} = 4,\qquad \text{midline } y = -2,\qquad \text{range } [-6,\ 2]`],
          [r`Divide $360^\circ$ by $|B| = 3$ for the period.`, r`\text{period} = \frac{360^\circ}{3} = 120^\circ \quad \left(\text{or } \frac{2\pi}{3}\text{ radians}\right)`]
        ]
      ],
      [
        "Building an equation from a graph",
        r`A sine wave oscillates between $y = 1$ and $y = 7$, starts at its midline going upward at $x = 0$, and completes one full cycle every $180^\circ$. Write its equation.`,
        [
          ["Find midline and amplitude from max 7 and min 1.", r`D = \frac{7 + 1}{2} = 4,\qquad A = \frac{7 - 1}{2} = 3`],
          [r`Solve for $B$ from period $180^\circ$.`, r`B = \frac{360^\circ}{180^\circ} = 2 \implies y = 3\sin(2x) + 4`]
        ]
      ]
    ],
    traps: [
      ["Swapping amplitude and period or using B as the period", r`In $y = 4\sin(3x)$, the period is $360^\circ/3 = 120^\circ$ (or $2\pi/3$), not $3$ and not $3 \times 360^\circ$.`, r`\text{period} = 3`, r`\text{period} = \frac{360^\circ}{3} = 120^\circ`]
    ],
    dbg: {
      prompt: "Find the amplitude and period (in radians) of y = 5 cos(2x). Find the first line that goes wrong.",
      lines: [r`y = A\cos(Bx),\quad A = 5,\quad B = 2`, r`\text{Amplitude} = |5| = 5`, r`\text{Period} = 2\pi \cdot 2`, r`\text{Period} = 4\pi`],
      err: 2,
      reasons: ["2π should be divided by 2, not multiplied.", "The period should start from π, giving π · 2.", "The period should use the 5, giving 2π · 5."],
      counter: "At x = π, 2x = 2π, so cos(2x) has already finished one full cycle by x = π (period = π, not 4π).",
      fixed: r`\text{Period} = \frac{2\pi}{2} = \pi`
    },
    prereqs: ["U6.S2", "U4.S3"]
  }),

  "U6.S4": lesson({
    id: "U6.S4",
    minutes: 6,
    why: r`Vectors and small matrices are Support-tier items that appear near the back of roughly half of Enhanced ACT forms. Vectors add one coordinate at a time, and the determinant of a $2\times 2$ matrix is one product minus another, so each calculation is short once you know the rule.`,
    intuition: r`A 2D **vector** $\langle v_x, v_y \rangle$ is a directed step: move $v_x$ horizontally and $v_y$ vertically. These two numbers are its **components**. Its **magnitude** is its length, found with the Pythagorean theorem: $\sqrt{v_x^2 + v_y^2}$.

To add two vectors, add the horizontal steps and add the vertical steps separately. The sum is called the **resultant**. For forces in **equilibrium**, the x-components add to 0 and the y-components add to 0.

The dimensions of a **matrix** are always rows × columns. The **determinant** of a $2\times 2$ matrix is the main diagonal product minus the other diagonal product: $ad - bc$.`,
    rule: {
      label: "Vector components, magnitude and 2×2 determinant",
      latex: r`\|\langle a, b \rangle\| = \sqrt{a^2 + b^2},\qquad \det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc`,
      summary: "Add or subtract vectors component by component, find magnitude with √(a² + b²), and compute a 2×2 determinant as ad - bc."
    },
    steps: [
      ["Compute vector components as tip minus tail", "From point P(x1, y1) to Q(x2, y2), the vector is <x2 - x1, y2 - y1>."],
      ["Add components separately for resultant or equilibrium", "Sum x-components together and y-components together; to balance forces to zero, negate the resultant."],
      ["Check matrix dimensions (rows × cols) and determinant", "For a 2×2 matrix, multiply top-left by bottom-right and subtract top-right times bottom-left: ad - bc."]
    ],
    ex: [
      [
        "Vector from two points, magnitude and equilibrium",
        r`Find the vector from $(1, -2)$ to $(7, 6)$ and its magnitude. Also find the third force needed to balance $\langle 5, -3 \rangle$ and $\langle -2, 7 \rangle$ to zero.`,
        [
          ["Subtract tail from tip to get components, then compute magnitude.", r`\vec{v} = \langle 7 - 1,\ 6 - (-2) \rangle = \langle 6,\ 8 \rangle,\qquad \|\vec{v}\| = \sqrt{6^2 + 8^2} = 10`],
          [r`Sum the two forces and negate to reach $\langle 0, 0 \rangle$.`, r`\langle 5 - 2,\ -3 + 7 \rangle = \langle 3,\ 4 \rangle \implies \text{balancing force} = \langle -3,\ -4 \rangle`]
        ]
      ],
      [
        "Determinant of a 2×2 matrix",
        r`Evaluate the determinant $\det\begin{bmatrix} 4 & 3 \\ 2 & 5 \end{bmatrix}$.`,
        [
          [r`Multiply the main diagonal, then the other diagonal.`, r`4 \cdot 5 = 20, \quad 3 \cdot 2 = 6`],
          [r`Subtract the other diagonal from the main diagonal.`, r`20 - 6 = 14`]
        ]
      ]
    ],
    traps: [
      ["Adding magnitudes instead of adding components first", r`The magnitude of $\langle 3, 0 \rangle + \langle 0, 4 \rangle$ is $\sqrt{3^2 + 4^2} = 5$, not $3 + 4 = 7$.`, r`3 + 4 = 7`, r`\|\langle 3, 4 \rangle\| = \sqrt{3^2 + 4^2} = 5`]
    ],
    dbg: {
      prompt: "Find the magnitude of the sum of u = <3, 1> and v = <-3, 4>. Find the first line that goes wrong.",
      lines: [r`\|\vec{u}\| = \sqrt{3^2 + 1^2} = \sqrt{10}`, r`\|\vec{v}\| = \sqrt{(-3)^2 + 4^2} = 5`, r`\|\vec{u} + \vec{v}\| = \sqrt{10} + 5`, r`\|\vec{u} + \vec{v}\| \approx 8.16`],
      err: 2,
      reasons: ["The vectors should be added before finding a length.", "The magnitude of v should be √(3 + 4), which is √7.", "The two magnitudes should be subtracted, not added."],
      counter: "Adding components gives u + v = <3 + (-3), 1 + 4> = <0, 5>, which has exact magnitude 5, not √10 + 5 ≈ 8.16.",
      fixed: r`\vec{u} + \vec{v} = \langle 0,\ 5 \rangle \implies \|\vec{u} + \vec{v}\| = 5`
    },
    contrast: [
      "Tail-to-tip components vs. midpoint",
      "Vector from P(1, -2) to Q(7, 6)",
      r`\vec{PQ} = \langle 7 - 1,\ 6 - (-2) \rangle = \langle 6,\ 8 \rangle`,
      "Subtracts tail from tip to measure directed displacement.",
      "Magnitude vs. component sum",
      r`\|\langle 6, 8 \rangle\| = \sqrt{6^2 + 8^2} = 10 \neq 6 + 8`,
      "Length is the hypotenuse of the component right triangle, never a + b."
    ],
    prereqs: ["U5.S3"]
  })
};
