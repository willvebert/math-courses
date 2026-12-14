/**
 * Vebert Does Math — ACT Math 7-Part Lessons: Units 7–10 (22 Skills: U7.S1–U10.S8)
 * File: courses/act-math/lessons-u7-u10.js
 */
(function (root) {
  "use strict";
  const L = (root.LessonsData = root.LessonsData || {});

  function def(id, unit, title, cfg) {
    L[id] = Object.assign({
      id,
      unit,
      title,
      estimatedMinutes: cfg.estimatedMinutes || 10,
      prereqs: cfg.prereqs || [],
      whyItMatters: cfg.whyItMatters,
      intuition: cfg.intuition,
      keyRule: cfg.keyRule,
      steps: cfg.steps,
      microLabId: cfg.microLabId || null,
      contrastCard: cfg.contrastCard || null,
      examples: cfg.examples,
      traps: cfg.traps,
      errorDebugger: cfg.errorDebugger || null,
      hasWordScaffold: Boolean(cfg.hasWordScaffold),
      refresherCard: cfg.refresherCard
    });
  }

  // ---- UNIT 7 (5 Skills) ----

  def("U7.S1", "U7", "Distance, Midpoint & Coordinate Polygons", {
    prereqs: ["U6.S4"],
    contrastCard: {
      title: "Distance (Subtract) vs. Midpoint (Average)",
      left: { label: "Distance Formula", latex: "d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}", summary: "SUBTRACT coordinates to find horizontal/vertical legs, then use Pythagorean theorem." },
      right: { label: "Midpoint Formula", latex: "M = \\left(\\frac{x_1+x_2}{2},\\; \\frac{y_1+y_2}{2}\\right)", summary: "ADD coordinates and divide by 2 (average of x's, average of y's)." },
      takeaway: "In ACT Desmos, `distance((x1,y1),(x2,y2))` and `midpoint((x1,y1),(x2,y2))` are both confirmed active!"
    },
    whyItMatters: "Coordinate distance, midpoint (including finding a missing endpoint given a midpoint), and coordinate polygon areas appear on every Enhanced ACT exam using the official phrasing 'in the standard (x,y) coordinate plane' and 'coordinate units' throughout.",
    intuition: "Distance is simply the Pythagorean theorem dressed in coordinates: Δx is the horizontal leg and Δy is the vertical leg. Midpoint is the exact average of the two endpoints—and if you are given one endpoint and the midpoint, just step the exact same Δx and Δy a second time to land on the missing endpoint in three seconds.",
    keyRule: "$d = \\sqrt{\\Delta x^2 + \\Delta y^2}$ and $M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$ in coordinate units.",
    steps: [
      "Compute Δx = x₂ - x₁ and Δy = y₂ - y₁.",
      "For distance, check if |Δx| and |Δy| form a Pythagorean triple (3-4-5, 5-12-13, 6-8-10).",
      "For midpoint, average x's and average y's (never subtract for midpoint)."
    ],
    examples: [
      {
        title: "Worked Example 1: Coordinate Distance",
        mode: "annotated",
        prompt: "Find the distance between $(-2, 3)$ and $(4, 11)$ in coordinate units.",
        promptLatex: "\\Delta x = 6, \\; \\Delta y = 8 \\implies d = \\sqrt{6^2 + 8^2}",
        steps: [
          { latex: "d = 10\\text{ coordinate units}", annotation: "Spot the 6-8-10 triple instantly." }
        ]
      },
      {
        title: "Worked Example 2: Missing Endpoint via Step Method",
        mode: "predict",
        prompt: "Midpoint of $\\overline{AB}$ is $(3, 5)$ and $A = (1, 2)$. Find $B$.",
        promptLatex: "(1,2) \\xrightarrow{+2, +3} (3,5) \\xrightarrow{+2, +3} B",
        steps: [
          { latex: "B = (5, 8)", annotation: "Repeat the exact jump (+2, +3) from the midpoint." }
        ]
      }
    ],
    traps: [{ text: "Forgetting the square root in the distance formula. Numeric proof: between $(0,0)$ and $(3,4)$, distance is $\\sqrt{25} = 5$, not $25$.", numericProof: "√(3² + 4²) = 5 ≠ 25" }],
    refresherCard: { title: "Coordinate Geometry Card", bullets: ["Distance = √(Δx² + Δy²) (subtract!).", "Midpoint = ((x₁+x₂)/2, (y₁+y₂)/2) (average!).", "ACT Desmos supports distance() and midpoint() directly."] }
  });

  def("U7.S2", "U7", "Circles: Area, Circumference, Arcs & Inscribed Angles", {
    prereqs: ["U2.S1"],
    contrastCard: {
      title: "Radius vs. Diameter & Sector Fractions",
      left: { label: "Area & Circumference", latex: "A = \\pi r^2, \\quad C = 2\\pi r", summary: "ALWAYS halve the diameter first before plugging into πr²." },
      right: { label: "Arcs, Sectors & Inscribed Angles", latex: "\\frac{\\theta}{360^\\circ}, \\quad \\text{Inscribed} = \\frac{1}{2}\\text{Central}", summary: "Arc length scales linearly with radius (concentric circles); inscribed angle is half its central angle." },
      takeaway: "Diameter trap alert: if $d = 12$, then $r = 6$ and $A = 36\\pi$, NEVER $144\\pi$."
    },
    whyItMatters: "Circles—especially diameter-to-radius traps, sector and arc proportions, inscribed angles, and concentric circle arc scaling—appear 2 to 3 times on every Enhanced ACT Math form. Catching diameter versus radius immediately protects multiple straightforward, high-yield geometry points.",
    intuition: "Every circle measurement flows from one number: the radius r. If a prompt hands you the diameter, cut it in half before writing a single formula. Sectors and arcs are simply fraction slices θ/360 of the full area or circumference. For concentric circles sharing the same central angle, arc length s = rθ scales directly in proportion to the radius (1D), not the radius squared.",
    keyRule: "$A = \\pi r^2$, $C = 2\\pi r$, $\\text{Arc} = \\frac{\\theta}{360^\\circ}(2\\pi r)$, $\\text{Sector} = \\frac{\\theta}{360^\\circ}(\\pi r^2)$, $\\text{Inscribed} = \\frac{1}{2}(\\text{Central})$.",
    steps: [
      "Audit the stem immediately: is the given number the RADIUS or the DIAMETER?",
      "If diameter is given, write r = d / 2 first.",
      "Multiply full area/circumference by θ/360° for sectors and arcs."
    ],
    examples: [
      {
        title: "Worked Example 1: Diameter-to-Area",
        mode: "annotated",
        prompt: "Find the area of a circle with diameter $14$ inches.",
        promptLatex: "r = \\frac{14}{2} = 7 \\implies A = \\pi(7)^2",
        steps: [
          { latex: "A = 49\\pi\\text{ in}^2", annotation: "Halve diameter first; 196π is the diameter trap." }
        ]
      },
      {
        title: "Worked Example 2: Concentric Arc Scaling",
        mode: "predict",
        prompt: "Concentric circles have radii 4 and 12. If the inner arc is 5 in, find the outer arc for the same central angle.",
        promptLatex: "s_2 = 5 \\cdot \\frac{12}{4}",
        steps: [
          { latex: "15\\text{ inches}", annotation: "Arc length scales linearly by k = 3 (not k² = 9)." }
        ]
      }
    ],
    traps: [{ text: "Plugging diameter into $\\pi r^2$. Numeric proof: diameter $10$ has $r = 5$ and area $25\\pi$, not $100\\pi$.", numericProof: "π(5)² = 25π ≠ π(10)² = 100π" }],
    errorDebugger: {
      prompt: "Spot the mistake in finding the area of a circle with diameter 16 cm.",
      lines: ["Given diameter d = 16", "Area = π(16)^2", "Area = 256π sq cm"],
      errorLineIndex: 1,
      reasons: [
        { label: "Plugged the diameter (16) directly into πr² instead of r = 8.", correct: true, feedback: "Area = π(8)² = 64π sq cm." },
        { label: "Squared 16 incorrectly.", correct: false, feedback: "16² = 256 is right, but r = 8 must be used." }
      ],
      counterexample: "A circle of diameter 16 fits inside a 16×16 square (area 256), so its area MUST be less than 256 (64π ≈ 201 < 256)."
    },
    refresherCard: { title: "Circles Card", bullets: ["Cut diameter in half first: r = d/2.", "Area = πr²; Circumference = 2πr.", "Inscribed angle = ½ central angle; concentric arc scales by r₂/r₁."] }
  });

  def("U7.S3", "U7", "Circle Equations in the Coordinate Plane", {
    microLabId: "U7.M1",
    prereqs: ["U4.S3", "U7.S1"],
    whyItMatters: "Coordinate circle equations appear on nearly every Enhanced ACT Math exam in both standard and expanded form. The two built-in distractors—forgetting to flip the signs of (h, k) and reading r² directly as the radius—catch unprepared test-takers every time.",
    intuition: "The circle equation (x - h)² + (y - k)² = r² is simply the distance formula squared: every point (x, y) on the circle sits at constant distance r from the center (h, k). That immediately explains both traps—the minus signs inside the parentheses mean you flip signs to read the center, and the right-hand side is r², so you must take its square root to get the radius. On ACT Testing Desmos, you can also type the general equation directly and click the gray extrema dots.",
    keyRule: "$(x - h)^2 + (y - k)^2 = r^2$ has center $(h, k)$ (opposite signs) and radius $r = \\sqrt{\\text{RHS}}$.",
    steps: [
      "Read center (h, k) by flipping the visible signs inside (x - h)² and (y - k)².",
      "Take the square root of the right-hand side to get radius r.",
      "If given expanded form x² + y² + Dx + Ey + F = 0, complete the square (or graph directly in ACT Desmos)."
    ],
    examples: [
      {
        title: "Worked Example 1: Center and Radius",
        mode: "annotated",
        prompt: "Find the center and radius of $(x + 3)^2 + (y - 5)^2 = 49$.",
        promptLatex: "(h, k) = (-3, 5), \\quad r = \\sqrt{49}",
        steps: [
          { latex: "\\text{Center } (-3, 5), \\; r = 7", annotation: "Flip both signs inside and take √49 = 7." }
        ]
      },
      {
        title: "Worked Example 2: Writing a Circle Equation",
        mode: "predict",
        prompt: "Write the equation of a circle with center $(2, -4)$ and radius $6$.",
        promptLatex: "(x - 2)^2 + (y - (-4))^2 = 6^2",
        steps: [
          { latex: "(x - 2)^2 + (y + 4)^2 = 36", annotation: "Square the radius (36, not 6)." }
        ]
      }
    ],
    traps: [{ text: "Reading $r^2$ as the radius. Numeric proof: in $x^2 + y^2 = 25$, the point $(5, 0)$ lies on the circle, so $r = 5$, not $25$.", numericProof: "5² + 0² = 25 -> r = 5 ≠ 25" }],
    errorDebugger: {
      prompt: "Find the mistake in reading the center and radius of $(x - 4)^2 + (y + 1)^2 = 16$.",
      lines: ["Center is (4, -1)", "Right-hand side is 16", "Therefore the radius is 16"],
      errorLineIndex: 2,
      reasons: [
        { label: "Read r² = 16 directly as the radius instead of taking √16 = 4.", correct: true, feedback: "The right-hand side is r², so r = 4." },
        { label: "Center should be (-4, 1).", correct: false, feedback: "Center (4, -1) flipped the signs correctly." }
      ],
      counterexample: "Point (8, -1) is distance 4 from (4, -1) and satisfies (8 - 4)² + 0² = 16."
    },
    refresherCard: { title: "Circle Equations Card", bullets: ["(x - h)² + (y - k)² = r².", "Center (h, k) flips signs inside parentheses.", "Radius r = √RHS (never read RHS directly as r)."] }
  });

  def("U7.S4", "U7", "Conic Sections: Ellipses, Parabolas & Hyperbolas", {
    prereqs: ["U7.S3"],
    contrastCard: {
      title: "Ellipse (+) vs. Hyperbola (−)",
      left: { label: "Standard Ellipse", latex: "\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1", summary: "Plus sign between fractions; semi-axes are a = √denom₁ and b = √denom₂; Area = πab." },
      right: { label: "Standard Hyperbola", latex: "\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1", summary: "Minus sign between fractions; opens along whichever variable is positive." },
      takeaway: "Always take square roots of the denominators ($a^2, b^2$) before computing vertices or ellipse area $\\pi ab$."
    },
    whyItMatters: "Conic sections—especially standard ellipses, vertex and axis lengths, hyperbola orientation, and ellipse area πab (usually provided in a trailing Note)—appear in Q35–Q45 as reliable high-score differentiators for students aiming at 30+ on the Enhanced ACT.",
    intuition: "An ellipse is simply a circle stretched horizontally by semi-axis a and vertically by semi-axis b. Just like a circle equation stores r² on the right, an ellipse equation stores a² and b² in the denominators. Taking the square roots of both denominators gives a and b immediately, unlocking vertex distances, axis lengths (2a and 2b), and area πab.",
    keyRule: "Ellipse $\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$ has center $(h,k)$, semi-axes $a, b$, full axes $2a, 2b$, and area $\\pi ab$.",
    steps: [
      "Check the sign between squared terms: (+) is ellipse, (−) is hyperbola.",
      "Take square roots of the two denominators to find semi-axes a and b.",
      "Use a and b for semi-axes (or 2a, 2b for major/minor axis lengths) and πab for area."
    ],
    examples: [
      {
        title: "Worked Example 1: Ellipse Area",
        mode: "annotated",
        prompt: "Find the area of $\\frac{x^2}{25} + \\frac{y^2}{9} = 1$ (Note: Area $= \\pi ab$).",
        promptLatex: "a = \\sqrt{25} = 5, \\; b = \\sqrt{9} = 3",
        steps: [
          { latex: "\\text{Area} = \\pi(5)(3) = 15\\pi", annotation: "Take square roots first; 225π is the unsquared distractor." }
        ]
      },
      {
        title: "Worked Example 2: Major Axis Length",
        mode: "predict",
        prompt: "What is the length of the major axis of $\\frac{x^2}{36} + \\frac{y^2}{16} = 1$?",
        promptLatex: "a = \\sqrt{36} = 6 \\implies 2a = 12",
        steps: [
          { latex: "12\\text{ coordinate units}", annotation: "Major axis spans from -6 to +6, total length 2a = 12." }
        ]
      }
    ],
    traps: [{ text: "Plugging $a^2$ and $b^2$ directly into $\\pi ab$. Numeric proof: for $\\frac{x^2}{16} + \\frac{y^2}{4} = 1$, $a=4, b=2$ gives $8\\pi$, not $64\\pi$.", numericProof: "π(4)(2) = 8π ≠ π(16)(4) = 64π" }],
    refresherCard: { title: "Conic Sections Card", bullets: ["Ellipse (+): denominators are a² and b² (take √!).", "Major/minor axis lengths = 2a and 2b; Area = πab.", "Hyperbola (−): opens along the positive squared variable."] }
  });

  def("U7.S5", "U7", "3D Solids: Volume, Surface Area & Cross-Sections", {
    prereqs: ["U6.S3", "U7.S2"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Prisms & Cylinders vs. Cones & Spheres",
      left: { label: "Uniform Cross-Section", latex: "V = B \\cdot h \\;(\\text{Box: } lwh,\\; \\text{Cyl: } \\pi r^2 h)", summary: "Area of the base times perpendicular height." },
      right: { label: "Pointed / Curved Solids", latex: "V_{\\text{cone}} = \\frac{1}{3}\\pi r^2 h, \\; V_{\\text{sphere}} = \\frac{4}{3}\\pi r^3", summary: "Cones/pyramids take 1/3 of the matching prism/cylinder. Inscribed sphere in cube has r = edge/2." },
      takeaway: "Always check diameter vs. radius—a sphere inscribed in a cube of edge $s$ has radius $r = s/2$."
    },
    whyItMatters: "3D solid volume, surface area, planar cross-sections, and inscribed-solid modeling (such as a sphere tangent to all 6 faces of a cube) appear consistently on Enhanced ACT Math and reward careful diameter-to-radius audits before calculating.",
    intuition: "Every straight-walled 3D solid (rectangular prism, triangular prism, cylinder) has volume equal to its base area times its height. Pointed solids (pyramids and cones) hold exactly one-third of the matching straight-walled solid. When one 3D solid is inscribed inside another—such as a sphere touching all six walls of a cube—the outer edge equals the sphere's full diameter, so cut the edge in half to find r.",
    keyRule: "Prism/Cylinder: $V = Bh$; Cone/Pyramid: $V = \\frac{1}{3}Bh$; Sphere: $V = \\frac{4}{3}\\pi r^3$; Inscribed sphere in cube: $r = s/2$.",
    steps: [
      "Identify the 3D solid and whether volume or surface area is requested.",
      "Convert any given diameter or cube edge to radius r = d/2.",
      "Evaluate and run a sanity check (an inscribed solid must have smaller volume than its container)."
    ],
    examples: [
      {
        title: "Worked Example 1: Sphere Inscribed in a Cube",
        mode: "annotated",
        prompt: "A sphere is inscribed inside a cube of edge 6 in. Find the sphere's volume (Note: $V = \\frac{4}{3}\\pi r^3$).",
        promptLatex: "r = \\frac{6}{2} = 3 \\implies V = \\frac{4}{3}\\pi(3)^3",
        steps: [
          { latex: "V = 36\\pi\\text{ in}^3", annotation: "Sanity check: 36π ≈ 113 < cube volume 216." }
        ]
      },
      {
        title: "Worked Example 2: Cylinder Volume",
        mode: "predict",
        prompt: "A cylinder has radius 4 cm and height 10 cm. Find its volume.",
        promptLatex: "V = \\pi(4)^2(10)",
        steps: [
          { latex: "160\\pi\\text{ cm}^3", annotation: "Base area (16π) × height (10)." }
        ]
      }
    ],
    traps: [{ text: "Using the cube's edge as the sphere's radius. Numeric proof: edge $6$ gives $r = 3$ and $V = 36\\pi \\approx 113 < 216$, whereas $r = 6$ gives $288\\pi \\approx 905 > 216$ (impossible!).", numericProof: "36π ≈ 113 < 216 vs 288π ≈ 905 > 216" }],
    refresherCard: { title: "3D Solids Card", bullets: ["Prism/Cylinder: V = Base × h.", "Cone/Pyramid: V = (1/3) Base × h.", "Sphere inscribed in cube of edge s: r = s/2."] }
  });

  // ---- UNIT 8 (4 Skills) ----

  def("U8.S1", "U8", "Right-Triangle Trig (SOHCAHTOA & Reciprocals)", {
    microLabId: "U8.M1",
    prereqs: ["U6.S4"],
    whyItMatters: "Right-triangle trigonometry appears 2 to 3 times on every Enhanced ACT—both as exact reduced fraction ratios (sin θ = 3/5) and as setup-only side expressions (like 9 / tan 70°) where you never even compute a decimal.",
    intuition: "SOHCAHTOA ratios depend strictly on WHICH acute angle you stand at: the side across the triangle from your angle is Opposite, the leg touching your angle is Adjacent, and the longest side across from 90 degrees is always the Hypotenuse. Because the two acute angles sum to 90 degrees, sin(A) always equals cos(B). On ACT Testing Desmos (Degrees default for degree angles), remember that csc, sec, and cot are DISABLED—always enter 1/sin, 1/cos, and 1/tan instead.",
    keyRule: "$\\sin = \\frac{\\text{Opp}}{\\text{Hyp}},\\; \\cos = \\frac{\\text{Adj}}{\\text{Hyp}},\\; \\tan = \\frac{\\text{Opp}}{\\text{Adj}}$; **ACT Desmos (Degrees default):** use `1/sin`, `1/cos`, `1/tan` (never `csc`/`sec`/`cot`).",
    steps: [
      "Circle the named reference angle θ and label Opp, Adj, and Hyp relative to θ.",
      "Pick sin, cos, or tan based on the two sides involved.",
      "For setup-only side lengths, write the ratio equation first, then solve algebraically for the unknown side.",
      "In ACT Desmos, verify **Degrees** mode when angles are in degrees."
    ],
    examples: [
      {
        title: "Worked Example 1: Setup-Only Trig Side",
        mode: "annotated",
        prompt: "In right $\\triangle ABC$ ($\\angle C = 90^\\circ$), $\\angle A = 70^\\circ$ and $BC = 9$. Express $AC$.",
        promptLatex: "\\tan 70^\\circ = \\frac{9}{AC}",
        steps: [
          { latex: "AC = \\frac{9}{\\tan 70^\\circ}", annotation: "Cross-multiply carefully: unknown in denominator -> divide." }
        ]
      },
      {
        title: "Worked Example 2: Exact Ratio from Triple",
        mode: "predict",
        prompt: "Right triangle has Opp = 5, Adj = 12, Hyp = 13. Find $\\cos\\theta$.",
        promptLatex: "\\cos\\theta = \\frac{\\text{Adj}}{\\text{Hyp}}",
        steps: [
          { latex: "\\frac{12}{13}", annotation: "Adjacent over Hypotenuse." }
        ]
      }
    ],
    traps: [{ text: "Multiplying instead of dividing when the unknown is in the denominator. Numeric proof: $\\tan 70^\\circ = \\frac{9}{AC} \\implies AC = \\frac{9}{\\tan 70^\\circ} \\approx 3.28$, not $9\\tan 70^\\circ \\approx 24.7$.", numericProof: "9/tan(70°) ≈ 3.28 ≠ 9·tan(70°) ≈ 24.7" }],
    errorDebugger: {
      prompt: "Find the mistake in solving $\\sin 40^\\circ = \\frac{8}{x}$ for the hypotenuse $x$.",
      lines: ["sin 40° = 8 / x", "x = 8 · sin 40°", "x ≈ 5.14"],
      errorLineIndex: 1,
      reasons: [
        { label: "Multiplied instead of dividing: x = 8 / sin 40° ≈ 12.45 (hypotenuse must be > 8!).", correct: true, feedback: "Sanity check: hypotenuse MUST exceed leg 8!" },
        { label: "Used sine instead of cosine.", correct: false, feedback: "sin = Opp/Hyp is the right ratio." }
      ],
      counterexample: "A hypotenuse of 5.14 is shorter than the leg 8, which is geometrically impossible."
    },
    refresherCard: { title: "Right-Triangle Trig Card", bullets: ["SOH-CAH-TOA relative to the named reference angle.", "Cofunction: sin(θ) = cos(90° - θ).", "ACT Desmos (Degrees default): use 1/sin, 1/cos, 1/tan—never csc/sec/cot."] }
  });

  def("U8.S2", "U8", "Radians, Unit Circle & Quadrant Signs (ASTC)", {
    prereqs: ["U8.S1"],
    contrastCard: {
      title: "Degrees ↔ Radians & ASTC Quadrant Signs",
      left: { label: "Angle Conversion", latex: "\\text{Deg}\\to\\text{Rad}: \\times\\frac{\\pi}{180^\\circ}, \\quad \\text{Rad}\\to\\text{Deg}: \\times\\frac{180^\\circ}{\\pi}", summary: "π radians = 180° (half circle); 2π radians = 360° (full circle)." },
      right: { label: "ASTC Signs", latex: "\\text{Q1: All, Q2: Sin, Q3: Tan, Q4: Cos}", summary: "All Students Take Calculus tells which trig functions are positive in each quadrant." },
      takeaway: "In ACT Desmos, switch the wrench menu from **Degrees** to **Radians** whenever $\\pi$ appears inside a trig function."
    },
    whyItMatters: "Converting degrees to radians, evaluating special unit-circle angles, and determining the exact sign of sin, cos, or tan in Quadrants II through IV are core Unit 8 Enhanced ACT skills that separate mid-20s scores from 30+ scores.",
    intuition: "Since 180 degrees equals π radians, the conversion fraction is always π/180 or 180/π—simply pick whichever fraction cancels your starting unit. On the unit circle, cosine is the horizontal x-coordinate and sine is the vertical y-coordinate, so ASTC ('All Students Take Calculus') simply tracks where x, y, and y/x are positive across the four quadrants without memorizing a table.",
    keyRule: "$\\text{Radians} = \\text{Degrees} \\cdot \\frac{\\pi}{180^\\circ}$; Unit circle $(\\cos\\theta, \\sin\\theta)$; ASTC quadrant signs. Switch ACT Desmos to **Radians** for radian trig.",
    steps: [
      "Multiply degrees by π/180° (or replace π with 180° to go from radians to degrees).",
      "Reduce the resulting fraction to lowest terms.",
      "Use ASTC to attach the exact positive or negative sign for the target quadrant."
    ],
    examples: [
      {
        title: "Worked Example 1: Degrees to Radians",
        mode: "annotated",
        prompt: "Convert $150^\\circ$ to radians.",
        promptLatex: "150^\\circ \\cdot \\frac{\\pi}{180^\\circ}",
        steps: [
          { latex: "\\frac{5\\pi}{6}", annotation: "Divide numerator and denominator by 30." }
        ]
      },
      {
        title: "Worked Example 2: Quadrant II Cosine Sign",
        mode: "predict",
        prompt: "If $\\sin\\theta = \\frac{3}{5}$ and $\\theta$ is in Quadrant II, find $\\cos\\theta$.",
        promptLatex: "\\text{QII: } x < 0 \\implies \\cos\\theta < 0",
        steps: [
          { latex: "-\\frac{4}{5}", annotation: "3-4-5 triangle gives magnitude 4/5; QII makes cosine negative." }
        ]
      }
    ],
    traps: [{ text: "Dividing by $360^\\circ$ instead of $180^\\circ$ when converting to radians. Numeric proof: $180^\\circ = \\pi$, not $\\pi/2$.", numericProof: "180° · (π/180°) = π ≠ π/2" }],
    refresherCard: { title: "Radians & ASTC Card", bullets: ["Degrees -> Radians: × π/180°.", "Radians -> Degrees: replace π with 180°.", "ASTC: Q1 All+, Q2 Sin+, Q3 Tan+, Q4 Cos+. Switch ACT Desmos to Radians for π."] }
  });

  def("U8.S3", "U8", "Law of Sines & Law of Cosines", {
    prereqs: ["U8.S1"],
    contrastCard: {
      title: "When to Use Law of Sines vs. Law of Cosines",
      left: { label: "Law of Sines", latex: "\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}", summary: "Use when you have a complete OPPOSITE pair (an angle and the side across from it)." },
      right: { label: "Law of Cosines", latex: "c^2 = a^2 + b^2 - 2ab\\cos C", summary: "Use for SAS (two sides + included angle) or SSS (all three sides)." },
      takeaway: "ACT usually prints both formulas in a `(Note: ...)` and often asks for a **setup-only expression**—stay in **Degrees** if evaluating in ACT Desmos."
    },
    whyItMatters: "Oblique (non-right) triangles appear in Q35–Q45 of the Enhanced ACT, almost always as setup-only expressions using the Law of Sines or Law of Cosines with the formula printed in a trailing Note inside the stem.",
    intuition: "SOHCAHTOA works ONLY on right triangles. For any general triangle, first look for an opposite side-angle pair: if you know both ∠A and its opposite side a, Law of Sines sets up an instant proportion. If you know two sides and the angle squeezed between them (SAS), Law of Cosines acts like a generalized Pythagorean theorem with a -2ab cos C correction term.",
    keyRule: "Law of Sines: $\\frac{\\sin A}{a} = \\frac{\\sin B}{b}$; Law of Cosines: $c^2 = a^2 + b^2 - 2ab\\cos C$; Area $= \\frac{1}{2}ab\\sin C$. (ACT Desmos: **Degrees** mode.)",
    steps: [
      "Draw the triangle and match each side letter (a, b, c) directly opposite its angle (A, B, C).",
      "Have an opposite pair? Set up Law of Sines and cross-multiply to isolate the target side.",
      "Have SAS or SSS? Set up Law of Cosines."
    ],
    examples: [
      {
        title: "Worked Example 1: Setup-Only Law of Sines",
        mode: "annotated",
        prompt: "In $\\triangle ABC$, $a = 14$, $\\angle A = 42^\\circ$, $\\angle B = 68^\\circ$. Express $b$.",
        promptLatex: "\\frac{b}{\\sin 68^\\circ} = \\frac{14}{\\sin 42^\\circ}",
        steps: [
          { latex: "b = \\frac{14\\sin 68^\\circ}{\\sin 42^\\circ}", annotation: "Pair side b with opposite ∠B and side 14 with opposite ∠A." }
        ]
      },
      {
        title: "Worked Example 2: Oblique Triangle Area",
        mode: "predict",
        prompt: "Two sides are 8 and 10 with included angle $30^\\circ$. Find the area.",
        promptLatex: "\\text{Area} = \\frac{1}{2}(8)(10)\\sin 30^\\circ",
        steps: [
          { latex: "40(0.5) = 20", annotation: "Stay in Degrees mode: sin(30°) = 0.5." }
        ]
      }
    ],
    traps: [{ text: "Swapping the two angles in Law of Sines. Numeric proof: larger angle $68^\\circ$ must sit opposite the longer side, so $b = 14\\frac{\\sin 68^\\circ}{\\sin 42^\\circ} > 14$.", numericProof: "sin(68°)/sin(42°) > 1 confirms b > a" }],
    refresherCard: { title: "Oblique Triangles Card", bullets: ["Opposite pair known -> Law of Sines.", "SAS or SSS -> Law of Cosines.", "Area = ½ab sin C. Keep ACT Desmos in Degrees for degree angles."] }
  });

  def("U8.S4", "U8", "Trig Graphs (Amplitude, Period, Shifts) & Identities", {
    microLabId: "U8.M2",
    prereqs: ["U5.S3", "U8.S2"],
    whyItMatters: "Reading amplitude, period, and midline from y = A sin(Bx) + D (or a graph) is one of the highest-yield Q35–Q45 skills on the ACT. Multiplying 2π by B instead of dividing by B is the #1 distractor.",
    intuition: "In y = A sin(Bx) + D, A stretches the wave vertically from the midline D (so the wave oscillates between D - |A| and D + |A|). Inside the sine, B acts as frequency—making B bigger packs MORE cycles into 2π, which SHRINKS the period to 2π/|B|. Remember the Pythagorean identity sin²θ + cos²θ = 1 as well. When graphing radian trig waves in ACT Desmos, switch the wrench menu to Radians.",
    keyRule: "For $y = A\\sin(Bx) + D$: Amplitude $= |A|$, Midline $y = D$, Period $= \\frac{2\\pi}{|B|}$ (or $\\frac{360^\\circ}{|B|}$); $\\sin^2\\theta + \\cos^2\\theta = 1$.",
    steps: [
      "Read Amplitude = |A| (always positive, half of Max - Min).",
      "Read Period = 2π / |B| (divide 2π by B, never multiply!).",
      "Read Midline D = (Max + Min) / 2. Switch ACT Desmos to **Radians** if graphing with π."
    ],
    examples: [
      {
        title: "Worked Example 1: Finding the Period",
        mode: "annotated",
        prompt: "Find the period of $y = 4\\sin(3x) - 2$.",
        promptLatex: "\\text{Period} = \\frac{2\\pi}{|B|} = \\frac{2\\pi}{3}",
        steps: [
          { latex: "\\frac{2\\pi}{3}", annotation: "Amplitude is 4, midline is -2, period is 2π/3." }
        ]
      },
      {
        title: "Worked Example 2: Pythagorean Identity",
        mode: "predict",
        prompt: "Simplify $5\\sin^2\\theta + 5\\cos^2\\theta$.",
        promptLatex: "5(\\sin^2\\theta + \\cos^2\\theta)",
        steps: [
          { latex: "5(1) = 5", annotation: "Factor out 5 and apply sin²θ + cos²θ = 1." }
        ]
      }
    ],
    traps: [{ text: "Computing period as $2\\pi B$ instead of $2\\pi/B$. Numeric proof: $\\sin(2x)$ completes a full cycle at $x = \\pi$ ($2(\\pi) = 2\\pi$), not $4\\pi$.", numericProof: "2(π) = 2π -> period is π, not 4π" }],
    errorDebugger: {
      prompt: "Find the mistake in finding the period of $y = 3\\cos(4x) + 1$.",
      lines: ["Identify A = 3, B = 4, D = 1", "Period = 2π · B", "Period = 8π"],
      errorLineIndex: 1,
      reasons: [
        { label: "Multiplied 2π by B instead of dividing: Period = 2π / 4 = π/2.", correct: true, feedback: "Larger B compresses the wave horizontally." },
        { label: "Used B = 4 instead of A = 3.", correct: false, feedback: "B = 4 is the correct parameter for period." }
      ],
      counterexample: "At x = π/2, 4x = 2π completes one full cosine cycle, so period = π/2."
    },
    refresherCard: { title: "Trig Waves Card", bullets: ["Amplitude = |A|; Midline = D.", "Period = 2π / |B| (divide, never multiply!).", "sin²θ + cos²θ = 1. Switch ACT Desmos to Radians when graphing π."] }
  });

  // ---- UNIT 9 (5 Skills) ----

  def("U9.S1", "U9", "Center, Spread & Distribution Shifts (Mean/Median/SD)", {
    prereqs: ["U2.S4"],
    contrastCard: {
      title: "Shifting (+k) vs. Scaling (×k) & Normal 68%",
      left: { label: "Adding a Constant (+k)", latex: "\\text{Center} + k, \\quad \\text{SD unchanged}", summary: "Adding k to every data point shifts Mean and Median by +k, but leaves Range, IQR, and SD completely unchanged." },
      right: { label: "Normal Empirical Rule", latex: "68\\% \\in [\\mu - \\sigma,\\; \\mu + \\sigma]", summary: "68% within ±1σ, 95% within ±2σ; symmetric tails satisfy P(tail) = 1 - q." },
      takeaway: "Outliers pull the **mean** strongly while leaving the **median** resistant."
    },
    whyItMatters: "Enhanced ACT tests conceptual statistics—especially how shifting or scaling a data set affects mean, median, range, and standard deviation, plus applying the 68-95-99.7 normal curve empirical rule—without requiring tedious hand standard deviation calculations on test day.",
    intuition: "Standard deviation measures how far data points spread out from one another. If you add 10 bonus points to every score in a data set, the entire dot plot slides 10 units to the right like a rigid brick—every score stays the exact same distance from the mean, so standard deviation and range do not change at all. On a normal bell curve, 68 percent of observations always fall within one standard deviation on either side of the mean.",
    keyRule: "Adding $+k$ shifts center by $+k$ and leaves spread (Range, IQR, SD) unchanged. Normal rule: $68\\%$ within $\\mu \\pm 1\\sigma$, $95\\%$ within $\\mu \\pm 2\\sigma$.",
    steps: [
      "Distinguish center measures (mean, median) from spread measures (range, IQR, standard deviation).",
      "Rigid shifts (+k) never change spread; scaling (×k) multiplies both center and spread by |k|.",
      "For normal intervals, compute μ ± 1σ for 68% or μ ± 2σ for 95%."
    ],
    examples: [
      {
        title: "Worked Example 1: Constant Shift",
        mode: "annotated",
        prompt: "Every value in a list is increased by 8. What happens to the mean and standard deviation?",
        promptLatex: "\\mu_{\\text{new}} = \\mu + 8, \\quad \\sigma_{\\text{new}} = \\sigma",
        steps: [
          { latex: "\\text{Mean rises by 8; SD stays unchanged}", annotation: "Rigid shift preserves all distances between values." }
        ]
      },
      {
        title: "Worked Example 2: 68% Empirical Interval",
        mode: "predict",
        prompt: "Normal distribution has $\\mu = 75$ and $\\sigma = 6$. Find the central 68% interval.",
        promptLatex: "75 \\pm 6",
        steps: [
          { latex: "[69, 81]", annotation: "μ - σ = 69 and μ + σ = 81." }
        ]
      }
    ],
    traps: [{ text: "Thinking adding $+k$ increases standard deviation. Numeric proof: $\\{1, 2, 3\\}$ and $\\{11, 12, 13\\}$ both have range $2$ and identical sample SD $= 1$.", numericProof: "Range({1,2,3}) = Range({11,12,13}) = 2" }],
    calculatorFastPath: {
      desmos: "Digital ACT: Assign `L = [10, 14, 18, 22, 26]` and run `mean(L)`, `median(L)`, `stdev(L)` (sample) or `stdevp(L)` (population). Never type disabled `mad(L)` or `cov()`.",
      paper: "Paper ACT (TI-84): Enter data via `STAT → Edit` into `L1`, then run `STAT → CALC → 1-Var Stats` for mean (`x̄`), sample SD (`Sx`), population SD (`σx`), and median (`Med`)."
    },
    refresherCard: { title: "Center & Spread Card", bullets: ["Adding +k shifts mean/median by +k; range/IQR/SD stay unchanged.", "Normal rule: 68% in μ ± 1σ; 95% in μ ± 2σ.", "In ACT Desmos, use mean(), median(), stdev()—never mad()."] }
  });

  def("U9.S2", "U9", "Data Displays, Scatterplots & Linear Regression", {
    prereqs: ["U3.S4"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Linear Residual Sign & Fit Adjustments",
      left: { label: "Residual Formula", latex: "\\text{Residual} = y_{\\text{actual}} - y_{\\text{predicted}}", summary: "Point ABOVE the line -> positive residual; point BELOW the line -> negative residual." },
      right: { label: "Box Plot Five-Number Summary", latex: "\\text{Min},\\; Q_1,\\; \\text{Med},\\; Q_3,\\; \\text{Max}", summary: "Each of the 4 sections of a box plot holds 25% of the data; IQR = Q₃ - Q₁." },
      takeaway: "Remember **AP** for residuals: **A**ctual minus **P**redicted (never reversed!)."
    },
    whyItMatters: "Scatterplots, linear residuals, scatterplot fit adjustments, and box-plot five-number summary comparisons are core Modeling items on the Enhanced ACT. Reversing the subtraction order on a residual (predicted minus actual) is an instant sign-flip distractor trap.",
    intuition: "A regression line predicts the expected y-value (ŷ) for any given x-coordinate along the trend. The residual measures how far the actual observed data point sits vertically from that prediction: Actual minus Predicted. If the plotted dot sits above the line, actual beats predicted so the residual is positive; if the dot sits below the line, actual is smaller and the residual is negative.",
    keyRule: "$\\text{Residual} = y_{\\text{actual}} - \\hat{y}_{\\text{predicted}}$; box plot $\\text{IQR} = Q_3 - Q_1$.",
    steps: [
      "Plug the point's x-value into the regression equation to compute ŷ (predicted).",
      "Subtract in exact AP order: y_actual − ŷ_predicted.",
      "Verify the sign: dot above line -> positive, dot below line -> negative."
    ],
    examples: [
      {
        title: "Worked Example 1: Computing a Residual",
        mode: "annotated",
        prompt: "Line is $\\hat{y} = 3x + 12$ and observed point is $(5, 24)$. Find the residual.",
        promptLatex: "\\hat{y} = 3(5) + 12 = 27",
        steps: [
          { latex: "\\text{Residual} = 24 - 27 = -3", annotation: "Actual (24) is 3 units below predicted (27)." }
        ]
      },
      {
        title: "Worked Example 2: Positive Residual",
        mode: "predict",
        prompt: "Line is $\\hat{y} = 2x + 10$ and observed point is $(6, 26)$. Find the residual.",
        promptLatex: "\\hat{y} = 2(6) + 10 = 22",
        steps: [
          { latex: "26 - 22 = +4", annotation: "Point lies 4 units above the line." }
        ]
      }
    ],
    traps: [{ text: "Computing predicted minus actual. Numeric proof: if actual $= 24$ and predicted $= 27$, residual is $24 - 27 = -3$, not $+3$.", numericProof: "24 - 27 = -3 ≠ +3" }],
    refresherCard: { title: "Scatterplots & Residuals Card", bullets: ["Residual = Actual - Predicted (AP order!).", "Above line -> positive residual; below line -> negative.", "Box plot IQR = Q₃ - Q₁ (middle 50% of data)."] }
  });

  def("U9.S3", "U9", "Counting Principle, Permutations & Combinations", {
    microLabId: "U9.M1",
    whyItMatters: "Counting principle slots, permutations (nPr), and combinations (nCr) show up on almost every Enhanced ACT Math exam. Asking 'does order matter?' right at the start immediately separates the two formulas and avoids dividing or multiplying by r! erroneously.",
    intuition: "Draw one slot for each choice and multiply the number of available options per slot. If the roles are distinct (President, Vice President, Treasurer), swapping two people creates a different outcome—so stop there (permutation nPr). If the roles are identical (a 3-person committee), every group of 3 people was counted 3! = 6 times, so divide by r! to get combinations (nCr). Both `nPr(n,r)` and `nCr(n,r)` are confirmed active in ACT Testing Desmos.",
    keyRule: "Order matters: $_{n}P_r = \\frac{n!}{(n-r)!}$; Order does NOT matter: $_{n}C_r = \\frac{_{n}P_r}{r!}$.",
    steps: [
      "Decide whether order matters (distinct titles/rankings -> nPr; identical group/committee -> nCr).",
      "Check whether repetition is allowed (n^r) or not allowed (descending slots).",
      "Compute via slots (or `nPr(n,r)` / `nCr(n,r)` in ACT Desmos)."
    ],
    examples: [
      {
        title: "Worked Example 1: Distinct Offices (Permutation)",
        mode: "annotated",
        prompt: "Choose President and Treasurer from 6 members.",
        promptLatex: "_{6}P_{2} = 6 \\times 5 = 30",
        steps: [
          { latex: "30\\text{ ways}", annotation: "Order matters because titles are distinct." }
        ]
      },
      {
        title: "Worked Example 2: Unordered Committee (Combination)",
        mode: "predict",
        prompt: "Choose a 3-member committee from 6 members.",
        promptLatex: "_{6}C_{3} = \\frac{6 \\times 5 \\times 4}{3 \\times 2 \\times 1}",
        steps: [
          { latex: "20\\text{ committees}", annotation: "Divide out 3! = 6 duplicate orderings." }
        ]
      }
    ],
    traps: [{ text: "Using $_nP_r$ for an unordered committee. Numeric proof: choosing 2 from 5 gives $_5C_2 = 10$ committees, not $_5P_2 = 20$.", numericProof: "₅C₂ = 10 ≠ ₅P₂ = 20" }],
    refresherCard: { title: "Counting & Combinatorics Card", bullets: ["Distinct roles / rankings -> nPr (order matters).", "Committees / hands -> nCr = nPr / r! (order doesn't matter).", "ACT Desmos supports nCr(n,r), nPr(n,r), and !."] }
  });

  def("U9.S4", "U9", "Simple, Compound & Mutually Exclusive Probability", {
    prereqs: ["REF.FRAC_PCT"],
    contrastCard: {
      title: "AND (Multiply) vs. OR (Add − Overlap)",
      left: { label: "Independent AND", latex: "P(A\\text{ and }B) = P(A)\\cdot P(B)", summary: "Multiply probabilities; for without-replacement draws, shrink the denominator by 1 on the second draw." },
      right: { label: "General OR", latex: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)", summary: "Subtract any overlap so shared outcomes are never double-counted." },
      takeaway: "Every probability lies strictly in $[0, 1]$—denominator is ALWAYS the total pool."
    },
    whyItMatters: "Simple, compound, mutually exclusive, and expected-value probability questions appear 2 to 3 times on every Enhanced ACT Math exam. Distinguishing part-to-whole denominators and with- versus without-replacement draws guarantees clean, reliable points across all difficulty levels.",
    intuition: "Probability is simply Favorable Outcomes divided by Total Possible Outcomes, so every valid probability must fall between 0 and 1. Never use the ratio of favorable to unfavorable (red divided by blue)—always add all items together for the denominator (red divided by red plus blue). For expected value, multiply each numerical payout by its exact probability and sum all outcomes.",
    keyRule: "$P(E) = \\frac{\\text{Favorable}}{\\text{Total}}$; $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$; $E(X) = \\sum x_i P(x_i)$.",
    steps: [
      "Sum all categories first to lock the Total denominator.",
      "For 'AND', multiply (updating counts if without replacement).",
      "For 'OR', add and subtract any shared overlap; reduce fractions to lowest terms."
    ],
    examples: [
      {
        title: "Worked Example 1: Reduced Simple Probability",
        mode: "annotated",
        prompt: "Bag has 4 red and 6 blue marbles. Find $P(\\text{red})$.",
        promptLatex: "P(\\text{red}) = \\frac{4}{4 + 6} = \\frac{4}{10}",
        steps: [
          { latex: "\\frac{2}{5}", annotation: "Always divide by total (10), not blue (6), and reduce." }
        ]
      },
      {
        title: "Worked Example 2: Without Replacement",
        mode: "predict",
        prompt: "From 4 red and 6 blue marbles, draw 2 without replacement. Find $P(\\text{both red})$.",
        promptLatex: "\\frac{4}{10} \\cdot \\frac{3}{9}",
        steps: [
          { latex: "\\frac{12}{90} = \\frac{2}{15}", annotation: "Both numerator and denominator drop by 1 on the second draw." }
        ]
      }
    ],
    traps: [{ text: "Dividing favorable by unfavorable. Numeric proof: with $4$ red and $6$ blue, $P(\\text{red}) = \\frac{4}{10} = \\frac{2}{5}$, not $\\frac{4}{6} = \\frac{2}{3}$.", numericProof: "4/10 = 2/5 ≠ 4/6 = 2/3" }],
    refresherCard: { title: "Probability Card", bullets: ["P(E) = Favorable / Total (always sum all groups!).", "Without replacement: decrease numerator/denominator by 1.", "P(A or B) = P(A) + P(B) - P(A and B)."] }
  });

  def("U9.S5", "U9", "Conditional Probability, Two-Way Tables & Study Design", {
    prereqs: ["U9.S4"],
    hasWordScaffold: true,
    contrastCard: {
      title: "Unconditional vs. Conditional ('Given That...')",
      left: { label: "Unconditional", latex: "P(A \\cap B) = \\frac{\\text{Cell}}{\\text{Grand Total}}", summary: "When selecting from ALL participants, divide by the bottom-right grand total." },
      right: { label: "Conditional P(A | B)", latex: "P(A \\mid B) = \\frac{\\text{Cell}(A \\cap B)}{\\text{Total}(B)}", summary: "'Given that B' throws away every other row/column—lock the denominator to B's total!" },
      takeaway: "Random **sampling** supports generalizing to a population; random **assignment** supports cause-and-effect."
    },
    whyItMatters: "Two-way contingency tables with 'Given that...' conditional probability and observational versus experimental study design appear on nearly every Enhanced ACT. Dividing by the grand total instead of the restricted subgroup total is the #1 built-in distractor.",
    intuition: "The phrase 'Given that the selected student plays a sport' acts like a spotlight that erases everyone who does not play a sport from the entire table. Your new sample space is strictly the Plays Sport row, so that row's total becomes your denominator and the matching joint cell inside that exact same row becomes your numerator.",
    keyRule: "$P(A \\mid B) = \\frac{n(A \\cap B)}{n(B)}$ — lock the denominator strictly to the 'given that' subgroup total.",
    steps: [
      "Circle the 'Given that...' or 'Among those who...' phrase to identify the conditioning row or column.",
      "Lock that row/column total as your denominator (ignore the grand total!).",
      "Read the target cell inside that exact row/column as your numerator and reduce."
    ],
    examples: [
      {
        title: "Worked Example 1: Subgroup Denominator Lock",
        mode: "annotated",
        prompt: "Among 40 sport players (out of 100 total students), 15 also play an instrument. Find $P(\\text{Instrument} \\mid \\text{Sport})$.",
        promptLatex: "\\frac{15}{40} = \\frac{3}{8}",
        steps: [
          { latex: "\\frac{3}{8}", annotation: "Denominator is 40 (Sport total), NOT 100 (grand total)." }
        ]
      },
      {
        title: "Worked Example 2: Study Design Causality",
        mode: "predict",
        prompt: "Can an observational survey without random assignment prove cause-and-effect?",
        promptLatex: "\\text{Random assignment} \\iff \\text{Causality}",
        steps: [
          { latex: "\\text{No — only association}", annotation: "Cause-and-effect requires a randomized controlled experiment." }
        ]
      }
    ],
    traps: [{ text: "Dividing by the grand total on a conditional probability question. Numeric proof: $15/40 = 3/8 = 0.375$, whereas $15/100 = 0.15$.", numericProof: "15/40 = 0.375 ≠ 15/100 = 0.15" }],
    errorDebugger: {
      prompt: "Find the mistake in computing P(Likes Music | Plays Sport) when 18 play both, 30 play sport, and 80 students were surveyed.",
      lines: ["Students who play both = 18", "Total students surveyed = 80", "P(Music | Sport) = 18 / 80 = 9/40"],
      errorLineIndex: 1,
      reasons: [
        { label: "Used the grand total (80) instead of the 'Given Sport' subgroup total (30).", correct: true, feedback: "P(Music | Sport) = 18/30 = 3/5." },
        { label: "Reduced 18/80 incorrectly.", correct: false, feedback: "18/80 = 9/40 is reduced properly, but the denominator is wrong." }
      ],
      counterexample: "Of the 30 athletes, 18 (60%) like music, not 22.5%."
    },
    refresherCard: { title: "Conditional Prob & Design Card", bullets: ["'Given that B' locks denominator to Total(B), never Grand Total.", "Random sampling -> generalize to population.", "Random assignment -> establish cause-and-effect."] }
  });

  // ---- UNIT 10: DESMOS TIPS, TRICKS & HACKS (8 Skills — SY2026-2027 ACT COMPLIANT) ----

  def("U10.S1", "U10", "Tips: ACT Desmos Setup, Modes & Keyboard Speed", {
    microLabId: "U10.M1",
    prereqs: ["U0.S3"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Setup & Modes)",
      left: { label: "When Desmos Wins", latex: "1/\\cos(35),\\; \\text{Fraction toggle}", summary: "Decimal-to-fraction conversion, multi-step trig evaluations (in Degrees default), and quick graph previews." },
      right: { label: "When Paper Wins", latex: "3x + 5 = 17", summary: "Simple 2-step arithmetic and paper-test exams (where an approved non-CAS handheld replaces Desmos)." },
      takeaway: "SY2026–2027 ACT Desmos opens in **Degrees** and disables `csc`, `sec`, `cot`, `mad`, `cov`, `covp`, `tone`, folders, notes, and images."
    },
    whyItMatters: "The SY2026–2027 ACT Testing Desmos calculator behaves differently from both public desmos.com and SAT Bluebook Desmos. Knowing its Degrees default and exact disabled functions ahead of test day prevents panicked syntax errors under timed pressure.",
    intuition: "Unlike SAT Desmos (which opens in Radians), ACT Testing Desmos opens in Degrees—matching most ACT geometry and right-triangle trig stems immediately. However, ACT strictly disables reciprocal trig names (csc, sec, cot and their inverses), hyperbolic trig, mad, cov, covp, tone, folders, notes, and images. Typing 1/sin(x), 1/cos(x), 1/tan(x), and arcsin(1/k) works cleanly every single time.",
    keyRule: "ACT Desmos defaults to **Degrees** (switch to **Radians** only for $\\pi$ / radians). Use `1/sin`, `1/cos`, `1/tan`, and `arcsin(1/k)`—never disabled commands.",
    steps: [
      "Verify angle mode in the wrench menu: stay in Degrees for degree symbols; switch to Radians for π.",
      "Use keyboard shortcuts: `sqrt`, `cbrt`, `nthroot`, `^`, `_`, `~`, and click the fraction icon for exact rationals.",
      "Replace reciprocal trig with `1/sin(...)`, `1/cos(...)`, `1/tan(...)`."
    ],
    examples: [
      {
        title: "Worked Example 1: Evaluating Secant on ACT Desmos",
        mode: "annotated",
        prompt: "Evaluate $\\sec(35^\\circ)$ on ACT Testing Desmos.",
        promptLatex: "\\frac{1}{\\cos(35^\\circ)} \\approx 1.2208",
        steps: [
          { latex: "\\text{Stay in Degrees} \\to \\text{type } 1/\\cos(35)", annotation: "sec() is disabled on ACT Testing Desmos." }
        ]
      },
      {
        title: "Worked Example 2: Switching to Radians",
        mode: "predict",
        prompt: "You need to graph $y = 2\\sin(x)$ for $0 \\le x \\le 2\\pi$. What wrench step comes first?",
        promptLatex: "y = 2\\sin(x),\\quad 0 \\le x \\le 2\\pi",
        steps: [
          { latex: "\\text{Wrench Menu} \\to \\text{Switch from Degrees (default) to Radians}", annotation: "Always switch back to Degrees afterward if your next trig question uses degrees." }
        ]
      }
    ],
    traps: [{ text: "Assuming ACT Desmos opens in Radians or supports `sec()`. Numeric proof: in Degrees, `1/cos(60)` $= 2$, whereas in Radians `1/cos(60)` $\\approx -1.05$.", numericProof: "1/cos(60°) = 2 ≠ 1/cos(60 rad) ≈ -1.05" }],
    refresherCard: { title: "ACT Desmos Setup Card", bullets: ["Opens in Degrees (switch to Radians only for π/radians).", "Disabled: csc/sec/cot + inverses, mad/cov/covp, folders/notes/images.", "Workaround: 1/sin, 1/cos, 1/tan, and arcsin(1/k)."] }
  });

  def("U10.S2", "U10", "Hacks: Equation Solving (Split-Graph vs. Tilde ~)", {
    prereqs: ["U10.S1"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Equation Solving)",
      left: { label: "When Desmos Wins", latex: "y = \\text{LHS}(x),\\; y = \\text{RHS}(x)", summary: "Multi-root absolute value, radical, polynomial, or transcendental equations where split-graphing shows EVERY real root." },
      right: { label: "When Paper Wins", latex: "2x - 7 = 11", summary: "1-step or 2-step linear equations take 3 seconds mentally—typing them wastes clock." },
      takeaway: "Swap non-$x$ letters (`a, p, t, w`) to `x` so Desmos graphs instead of prompting a slider. Warning: `~` finds only ONE root!"
    },
    whyItMatters: "Split-graphing (y = LHS and y = RHS) turns messy absolute value, radical, polynomial, and nonlinear equations into clickable gray intersection dots—while avoiding the single-root tilde (~) trap that silently drops extra solutions on test day.",
    intuition: "ACT frequently uses letters like p, t, or w instead of x. If you type 2p + 5 = 11 into Desmos, it asks to create a slider instead of graphing. Swapping the variable to x and entering Line 1 as y = LHS(x) and Line 2 as y = RHS(x) reveals EVERY real intersection dot—and automatically filters out extraneous radical roots too!",
    keyRule: "Swap non-$x$ variables to $x$. Graph $y = \\text{LHS}(x)$ and $y = \\text{RHS}(x)$ to see ALL real roots (never rely on `~` for multi-root equations).",
    steps: [
      "Replace the prompt's variable (p, t, k, w) with x.",
      "Enter Line 1: y = LHS(x) and Line 2: y = RHS(x).",
      "Zoom to see all crossings and click every gray intersection dot; read the x-coordinates."
    ],
    examples: [
      {
        title: "Worked Example 1: All Real Roots of an Absolute Value Equation",
        mode: "annotated",
        prompt: "Solve $|2p - 5| = p + 4$ using ACT Desmos.",
        promptLatex: "y = |2x - 5|, \\quad y = x + 4",
        steps: [
          { latex: "\\text{Intersections at } x = \\frac{1}{3} \\text{ and } x = 9", annotation: "Split-graphing reveals both roots; ~ would miss one!" }
        ]
      },
      {
        title: "Worked Example 2: Auto-Filtering Extraneous Radical Roots",
        mode: "predict",
        prompt: "Graph $y = \\sqrt{x + 3}$ and $y = x - 3$. How many intersections appear?",
        promptLatex: "y = \\sqrt{x + 3}, \\quad y = x - 3",
        steps: [
          { latex: "1\\text{ intersection at } (6, 3)", annotation: "The extraneous root x = 1 never appears on the graph!" }
        ]
      }
    ],
    traps: [{ text: "Using `LHS ~ RHS` on a quadratic or absolute-value equation. Numeric proof: $|x - 2| = 5$ has two roots ($-3$ and $7$), but `~` reports only one.", numericProof: "|x - 2| = 5 has 2 roots (-3, 7); ~ gives 1" }],
    errorDebugger: {
      prompt: "Find the mistake in finding the SUM of all real solutions to $|x - 2| = 5$ in ACT Testing Desmos.",
      lines: ["Type |x1 - 2| ~ 5 into Line 1 of Desmos", "Read the single regression output x1 = 7", "Conclude the sum of all solutions is 7"],
      errorLineIndex: 0,
      reasons: [
        { label: "Tilde (~) regression returns only ONE numeric root and misses x = -3.", correct: true, feedback: "Exact catch! Always split-graph y = |x - 2| and y = 5 to see BOTH gray intersection dots (-3 and 7)." },
        { label: "Desmos cannot evaluate absolute value bars.", correct: false, feedback: "Desmos supports |...| and abs(...) natively." }
      ],
      counterexample: "Split-graphing shows intersections at x = -3 and x = 7, so the true sum is -3 + 7 = 4, not 7."
    },
    calculatorFastPath: {
      desmos: "Digital ACT: Replace any non-`x` letter (`p, t, w`) with `x`, then graph `y = LHS(x)` and `y = RHS(x)` on two separate lines and click EVERY gray intersection dot.",
      paper: "Paper ACT (TI-84): Enter `Y1 = LHS(X)` and `Y2 = RHS(X)`, press `GRAPH`, and run `2nd → CALC → 5:intersect` near each crossing (or solve algebraically when faster)."
    },
    refresherCard: { title: "Split-Graph vs. Tilde Card", bullets: ["Swap non-x variables to x before graphing.", "y = LHS and y = RHS shows ALL real intersections.", "Tilde (~) returns only 1 root—avoid on multi-root equations."] }
  });

  def("U10.S3", "U10", "Hacks: Systems, Half-Planes & Parameter Sliders", {
    prereqs: ["U10.S2"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Systems & Sliders)",
      left: { label: "When Desmos Wins", latex: "y > 2x - 3,\\; y \\le -x + 4", summary: "Nonlinear systems, double-shaded inequality overlap, and unknown constants (k, c) tested via sliders." },
      right: { label: "When Paper Wins", latex: "x + y = 10,\\; x - y = 2", summary: "Clean elimination systems with opposite coefficients solve in 4 seconds on paper." },
      takeaway: "Type unknown parameters (`c`, `k`) directly and click 'add slider' to watch lines become parallel or tangent live."
    },
    whyItMatters: "Graphing systems of linear or nonlinear equations, shaded systems of inequalities, and unknown-constant sliders in ACT Testing Desmos turns abstract algebraic conditions (parallel, tangent, no solution) into fast, reliable visual certainty under exam time pressure.",
    intuition: "Desmos graphs implicit equations like 3x + 4y = 12 directly without isolating y. Even better, when an ACT question includes an unknown constant k and asks when two lines have zero intersections or a line is tangent to a parabola, typing k creates an interactive slider so you can slide k right to the exact answer choice and confirm visually.",
    keyRule: "Graph both equations directly in $x, y$ to click intersections; add a slider for unknown constants (`k`, `c`) to match parallel/tangent conditions.",
    steps: [
      "Enter both system equations or inequalities directly (keep x and y; swap other variable pairs to x and y).",
      "For unknown constants (k, c), click 'Add Slider' and test the 4 answer choices.",
      "For inequalities, confirm the double-shaded region and dashed vs. solid boundary lines."
    ],
    examples: [
      {
        title: "Worked Example 1: Slider for Parallel Lines",
        mode: "annotated",
        prompt: "Find $c$ so $y = 3x + 2$ and $2y = cx - 5$ have zero intersections.",
        promptLatex: "y = 3x + 2, \\quad 2y = cx - 5",
        steps: [
          { latex: "\\text{Slide } c \\to 6 \\implies \\text{lines become parallel}", annotation: "Confirms c/2 = 3 -> c = 6 visually." }
        ]
      },
      {
        title: "Worked Example 2: Half-Plane Overlap",
        mode: "predict",
        prompt: "How do you check whether $(2, 5)$ is in the solution set of a system of inequalities in Desmos?",
        promptLatex: "(2, 5)\\text{ plotted inside double-shaded region}",
        steps: [
          { latex: "\\text{Type } (2, 5) \\text{ on Line 3 and verify it sits inside the overlap}", annotation: "Avoids any boundary-line sign mistake." }
        ]
      }
    ],
    traps: [{ text: "Forgetting to check whether a plotted point sits on a dashed boundary. Numeric proof: $(0, 3)$ on $y > 2x + 3$ is excluded because $3 > 3$ is false.", numericProof: "3 > 3 is False on dashed boundary" }],
    refresherCard: { title: "Systems & Sliders Card", bullets: ["Graph implicit Ax + By = C directly—no need to isolate y.", "Add sliders for unknown constants k, c and test the 4 choices.", "Plot candidate points (x, y) to verify inequality overlap."] }
  });

  def("U10.S4", "U10", "Tricks: Gray Dots, Function Notation & Tables", {
    prereqs: ["U10.S1"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Functions & Gray Dots)",
      left: { label: "When Desmos Wins", latex: "f(x) = \\dots;\\; f(g(3))", summary: "Nested compositions, ugly polynomial evaluations, and reading exact zeros/vertices/intercepts via gray dots." },
      right: { label: "When Paper Wins", latex: "f(x) = 2x + 1,\\; f(3)", summary: "Single linear evaluations are faster mentally than typing function definitions." },
      takeaway: "Clicking a parabola's gray peak dot displays $(x_{\\text{max}}, y_{\\text{max}})$—read $y$ for the maximum VALUE and $x$ for where it occurs."
    },
    whyItMatters: "Defining f(x) and g(x) natively in ACT Testing Desmos lets you evaluate f(g(3)), expand a full table of inputs via `+ -> Table`, and click gray key points (zeros, extrema, y-intercept) in just a few seconds.",
    intuition: "Desmos treats function notation natively: once you define f(x) = -2x² + 8x + 3 on Line 1, typing f(3) on Line 2 returns the exact output, and clicking the curve highlights every critical gray dot (x-intercepts, y-intercept, vertex). Just remember to check whether the ACT stem asks for the x-value or the y-value of that dot!",
    keyRule: "Define `f(x) = ...` and `g(x) = ...` directly to evaluate `f(g(a))`; click gray dots for exact roots, vertices, and intercepts.",
    steps: [
      "Type `f(x) = ...` on Line 1 (and `g(x) = ...` on Line 2 if composite).",
      "Evaluate `f(3)` or `f(g(2))` on the next line, or click the gear icon -> Convert to Table.",
      "Click gray dots on the curve and verify whether the question asks for x or y."
    ],
    examples: [
      {
        title: "Worked Example 1: Reading Maximum Value from Gray Dot",
        mode: "annotated",
        prompt: "Find the maximum value of $f(x) = -(x - 4)^2 + 9$.",
        promptLatex: "\\text{Gray vertex dot } = (4, 9)",
        steps: [
          { latex: "\\max f(x) = 9", annotation: "The maximum VALUE is the y-coordinate (9), occurring at x = 4." }
        ]
      },
      {
        title: "Worked Example 2: Native Composition Evaluation",
        mode: "predict",
        prompt: "With `f(x) = 3x^2 - 1` and `g(x) = x - 2`, what line evaluates $f(g(5))$?",
        promptLatex: "f(g(5)) = 26",
        steps: [
          { latex: "\\text{Type } f(g(5)) \\text{ directly on Line 3}", annotation: "Zero arithmetic slip risk." }
        ]
      }
    ],
    traps: [{ text: "Reporting the $x$-coordinate of the vertex when asked for the maximum value. Numeric proof: for $-(x - 4)^2 + 9$, vertex is $(4, 9)$, so max value is $9$, not $4$.", numericProof: "Vertex (4, 9) -> max value is y = 9 ≠ 4" }],
    refresherCard: { title: "Gray Dots & Functions Card", bullets: ["Define f(x) and g(x) natively to evaluate f(g(a)).", "Click gray dots for zeros, y-intercept, and vertex.", "Max/min VALUE = y-coordinate; 'at what x' = x-coordinate."] }
  });

  def("U10.S5", "U10", "Hacks: 3-Way Equivalence & Literal Rearranging", {
    prereqs: ["U10.S2"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Equivalence)",
      left: { label: "When Desmos Wins", latex: "y = \\text{Orig}(x),\\; y = \\text{Choice}(x)", summary: "Complex rational, radical, or trig equivalence checks where overlapping graphs or slider probes (x = 4.7) confirm the match instantly." },
      right: { label: "When Paper Wins", latex: "3(x + 2) = 3x + 6", summary: "Simple distribution or one-step factoring is faster by eye." },
      takeaway: "Never test equivalence at $x = 0$, $x = 1$, or a domain exclusion where a denominator equals $0$."
    },
    whyItMatters: "Equivalent-expression and literal-equation rearranging questions are among the easiest points to verify 100 percent in ACT Testing Desmos—even if you forget an algebraic factoring identity or get tangled in messy fractions under timed exam pressure.",
    intuition: "Two algebraic expressions in x are equivalent if and only if their graphs overlap at every point in the domain. Graphing the stem expression as y = f(x) and toggling each choice graph on and off shows an exact visual lock immediately. For multi-variable literal rearrangements (like solving for x in terms of y), assign non-trivial sliders like y = 3.7 and compare numeric outputs.",
    keyRule: "Graph $y = \\text{stem}$ and $y = \\text{choice}$ (or probe with non-trivial sliders like $x = 4.7$)—avoid $0$, $1$, and denominator zeros.",
    steps: [
      "Enter the original expression as y = ... (swapping non-x letters to x).",
      "Enter choices and look for the single curve that overlaps the original identically.",
      "For multi-variable expressions, add non-trivial decimal sliders (e.g. a = 2.7, b = 3.4) and match outputs."
    ],
    examples: [
      {
        title: "Worked Example 1: Rational Equivalence Check",
        mode: "annotated",
        prompt: "Verify $\\frac{x^2 - 9}{x^2 - 6x + 9} = \\frac{x + 3}{x - 3}$ for $x > 3$ in Desmos.",
        promptLatex: "x = 4.7 \\implies \\text{both give } 4.5294",
        steps: [
          { latex: "\\text{Curves overlap identically for } x > 3", annotation: "x = 4.7 stays inside x > 3 and avoids the hole at x = 3." }
        ]
      },
      {
        title: "Worked Example 2: Avoiding Domain Exclusions",
        mode: "predict",
        prompt: "Why must you NOT test $\\frac{x^2 - 16}{x - 4}$ at $x = 4$?",
        promptLatex: "\\frac{0}{0}\\text{ (undefined)}",
        steps: [
          { latex: "\\text{Denominator is 0 at } x = 4", annotation: "Use a safe probe like x = 5.3 instead." }
        ]
      }
    ],
    traps: [{ text: "Testing equivalence at $x = 0$ or $x = 1$. Numeric proof: $x^2 + 1$ and $x^3 + 1$ match at both $x = 0$ and $x = 1$, but split at $x = 2.7$ ($8.29$ vs. $20.68$).", numericProof: "At x=1: both 2; at x=2.7: 8.29 ≠ 20.68" }],
    refresherCard: { title: "Equivalence Hacks Card", bullets: ["Graph y = stem and y = choices to find exact overlap.", "For multi-variable prompts, use non-trivial sliders (2.7, 3.4).", "Never test 0, 1, or denominator zeros."] }
  });

  def("U10.S6", "U10", "Hacks: Table Regressions & Multi-Constant ~", {
    microLabId: "U10.M2",
    prereqs: ["U10.S4"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Regressions)",
      left: { label: "When Desmos Wins", latex: "y_1 \\sim m x_1 + b,\\; y_1 \\sim a b^{x_1}", summary: "Fitting lines, quadratics, or exponentials through 2–5 data points or solving multi-constant identities." },
      right: { label: "When Paper Wins", latex: "(0, 5),\\; (1, 8) \\implies y = 3x + 5", summary: "When the y-intercept and slope are obvious integers, writing y = mx + b mentally takes 3 seconds." },
      takeaway: "ACT-specific check: `Log Mode` is **NOT** auto-enabled on ACT Testing Desmos exponential regressions (`y1 ~ a*b^x1`)."
    },
    whyItMatters: "Table regressions (~) solve line-from-two-points, quadratic-from-three-points, exponential-from-table, and multi-constant polynomial identities in seconds on the online Enhanced ACT exam. Knowing ACT Testing Desmos's unticked Log Mode default prevents subtle coefficient surprises on noisy real-world scatterplots and data tables.",
    intuition: "Click `+ -> Table`, type your x₁ and y₁ values, and write a model with the tilde (~) operator: `y1 ~ m*x1 + b` for linear, `y1 ~ a*x1^2 + b*x1 + c` for quadratic, or `y1 ~ a*b^x1` for exponential. On exact points, R² = 1 either way; on noisy real-world scatterplots, ACT Testing Desmos does NOT auto-check `Log Mode` (unlike SAT Desmos), so tick `Log Mode` manually if matching a TI-84 ExpReg.",
    keyRule: "`+ -> Table` then `y1 ~ m*x1 + b` (linear), `y1 ~ a*x1^2 + b*x1 + c` (quad), or `y1 ~ a*b^x1` (exp; **ACT Log Mode is NOT auto-enabled**).",
    steps: [
      "Click `+ -> Table` and enter the given points into x₁ and y₁.",
      "Type the matching regression model using `~` (tilde) and subscripts `x1`, `y1`.",
      "For exponential regressions on noisy data, note the manual `Log Mode` checkbox.",
      "Check R² = 1 for exact fits and verify the curve hits every plotted dot."
    ],
    examples: [
      {
        title: "Worked Example 1: Exact Exponential Fit",
        mode: "annotated",
        prompt: "Fit an exponential model to $(0, 3), (1, 6), (2, 12)$ in ACT Desmos.",
        promptLatex: "y_1 \\sim a \\cdot b^{x_1} \\implies a = 3,\\; b = 2",
        steps: [
          { latex: "y = 3(2)^x,\\; R^2 = 1", annotation: "Exact exponential points give a = 3, b = 2 immediately." }
        ]
      },
      {
        title: "Worked Example 2: 2-Point Line Fit",
        mode: "predict",
        prompt: "Enter $(-2, 7)$ and $(4, -5)$ into a table and run `y1 ~ m*x1 + b`.",
        promptLatex: "m = -2,\\; b = 3",
        steps: [
          { latex: "y = -2x + 3", annotation: "Zero slope-sign errors." }
        ]
      }
    ],
    traps: [{ text: "Using `=` instead of `~` or forgetting subscripts `x1, y1`. Numeric proof: `y = m*x + b` creates sliders instead of fitting table columns `x1, y1`.", numericProof: "Use y1 ~ m*x1 + b (tilde + subscripts)" }],
    refresherCard: { title: "Table Regressions Card", bullets: ["Enter points via + -> Table (columns x1, y1).", "Use tilde (~): y1 ~ m*x1 + b or y1 ~ a*b^x1.", "ACT Desmos does NOT auto-enable Log Mode on exponential regressions."] }
  });

  def("U10.S7", "U10", "Tricks: Number Theory, Complex Mode, Lists & Counting", {
    prereqs: ["U10.S1"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Complex & Lists)",
      left: { label: "When Desmos Wins", latex: "\\operatorname{lcm}(24,36),\\; \\operatorname{nCr}(10,3),\\; [a,b]-[c,d]", summary: "Fast exact built-ins (`lcm`, `gcd`, `mod`, `nCr`, `nPr`, `!`), list subtraction for matrices, and Complex Mode division." },
      right: { label: "When Paper Wins", latex: "\\det\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix} = ad - bc,\\; i^{55}", summary: "2×2 determinants, matrix products (no Matrix Calculator on ACT Desmos!), and mod-4 powers of i are faster by hand." },
      takeaway: "**MANDATORY RESET:** Turning Complex Mode OFF leaves ACT Desmos stuck in **Radians**—always click **Degrees** manually afterward!"
    },
    whyItMatters: "ACT Testing Desmos packs confirmed time-savers (`lcm`, `gcd`, `mod`, `nCr`, `nPr`, `!`, lists, and Complex Mode), but also harbors two critical ACT-specific traps: zero Matrix Calculator tool and the Complex Mode -> Radians angle-mode trap.",
    intuition: "Use `lcm(a,b)`, `gcd(a,b)`, `mod(n,k)`, `nCr(n,r)`, and `nPr(n,r)` for instant exact integers. Because ACT Testing Desmos has no Matrix Calculator tool, handle matrix addition, subtraction, and scaling with row-by-row lists like `[10, -13, -8, 11] - [-9, -17, -8, 14]`, and do 2×2 determinants (ad - bc) and products by hand. Whenever you enable Complex Mode for `(a+bi)/(c+di)`, turn it OFF when done and manually click Degrees in the wrench menu.",
    keyRule: "Active: `lcm`, `gcd`, `mod`, `nCr`, `nPr`, `!`, row-by-row lists `[...]`. No Matrix Calculator on ACT. **Always reset to Degrees after Complex Mode OFF!**",
    steps: [
      "Type `lcm(a,b)`, `gcd(a,b)`, `mod(n,k)`, `nCr(n,r)`, or `nPr(n,r)` directly.",
      "For matrix add/subtract/scale, enter matching row-by-row lists `[...]`.",
      "For complex division, toggle Complex Mode ON -> evaluate -> click fraction icon -> Complex Mode OFF -> manually click **Degrees**."
    ],
    examples: [
      {
        title: "Worked Example 1: Matrix Subtraction via Lists",
        mode: "annotated",
        prompt: "Subtract $\\begin{bmatrix}10&-13\\\\-8&11\\end{bmatrix} - \\begin{bmatrix}-9&-17\\\\-8&14\\end{bmatrix}$ in ACT Desmos.",
        promptLatex: "[10, -13, -8, 11] - [-9, -17, -8, 14]",
        steps: [
          { latex: "[19, 4, 0, -3]", annotation: "Clean entrywise result without a Matrix Calculator." }
        ]
      },
      {
        title: "Worked Example 2: Complex Mode Reset Checklist",
        mode: "predict",
        prompt: "After computing $(3 + 4i)/(1 - 2i)$ in Complex Mode, what two clicks protect your next trig problem?",
        promptLatex: "\\frac{3 + 4i}{1 - 2i} \\quad \\text{(Complex Mode ON)}",
        steps: [
          { latex: "\\text{Wrench} \\to \\text{Complex Mode OFF} \\to \\text{Click Degrees}", annotation: "Turning Complex Mode OFF does NOT auto-revert to Degrees." },
          { latex: "\\text{Verify } \\sin(30) = 0.5", annotation: "Confirms Degrees is restored." }
        ]
      }
    ],
    traps: [{ text: "Leaving ACT Desmos in Radians after Complex Mode. Numeric proof: `sin(30)` gives $0.5$ in Degrees but $-0.988$ if left in Radians.", numericProof: "sin(30°) = 0.5 ≠ sin(30 rad) ≈ -0.988" }],
    errorDebugger: {
      prompt: "Find the mistake after a student evaluates (3 + 4i)/(1 - 2i) and moves to a right-triangle trig question.",
      lines: ["Open Wrench -> turn Complex Mode ON (forces Radians)", "Compute (3 + 4i)/(1 - 2i) = -1 + 2i", "Turn Complex Mode OFF and immediately type 10 * sin(30) for the next question"],
      errorLineIndex: 2,
      reasons: [
        { label: "Turning Complex Mode OFF leaves ACT Desmos stuck in Radians unless you manually click Degrees.", correct: true, feedback: "Exact catch! Always click Degrees after turning Complex Mode OFF and sanity-check sin(30) = 0.5." },
        { label: "Complex Mode cannot divide two complex numbers.", correct: false, feedback: "Complex Mode handles (a+bi)/(c+di) cleanly." }
      ],
      counterexample: "In Radians, 10 * sin(30) = -9.88 instead of 5!"
    },
    calculatorFastPath: {
      desmos: "Digital ACT: Use `lcm`, `gcd`, `mod`, `nCr`, `nPr`, and row-by-row lists `[...]` for matrix add/sub. For Complex Mode (`i`), ALWAYS click **Degrees** after turning it OFF.",
      paper: "Paper ACT (TI-84): Use `2nd → .` for `i` (never changes Degree mode!), `2nd → x⁻¹ (MATRIX)` for full matrix ops & `det(`, and `MATH → PROB` for `nPr`/`nCr`/`!`."
    },
    refresherCard: { title: "Complex, Lists & Counting Card", bullets: ["Active: lcm, gcd, mod, nCr, nPr, !, row-by-row lists.", "No Matrix Calculator on ACT Desmos—use lists for add/sub and hand for det/products.", "CRITICAL: Complex Mode OFF -> manually click Degrees!"] }
  });

  def("U10.S8", "U10", "Tricks: Circles, distance/midpoint & Stats Built-Ins", {
    prereqs: ["U10.S4"],
    contrastCard: {
      title: "When Desmos Wins vs. When Paper Wins (Geo & Stats Built-Ins)",
      left: { label: "When Desmos Wins", latex: "\\operatorname{distance}((x_1,y_1),(x_2,y_2)),\\; \\operatorname{stdev}(L)", summary: "Graphing expanded circle equations directly, computing distance/midpoint, and running active stats commands on lists." },
      right: { label: "When Paper Wins", latex: "\\text{3-4-5 triple or 3-number mean}", summary: "Spotting a Pythagorean triple or averaging 3 small integers is faster mentally." },
      takeaway: "Confirmed active stats: `mean`, `median`, `stdev`, `stdevp`, `var`, `varp`, `quartile`, `boxplot`. **Disabled on ACT:** `mad`, `cov`, `covp`, `tone`."
    },
    whyItMatters: "ACT Testing Desmos includes native `distance()`, `midpoint()`, implicit circle graphing, and confirmed statistics built-ins—letting you verify coordinate geometry and data summaries in seconds while steering clear of disabled ACT commands like `mad`, `cov`, and `covp`.",
    intuition: "Instead of completing the square by hand on a messy general circle equation like x² + y² - 6x + 4y = 12, typing it straight into ACT Desmos plots the circle immediately so you can read its center and radius off the gray extrema dots. For statistics lists like L = [12, 15, 18, 22, 28], stick strictly to confirmed SY2026–2027 ACT commands (mean, median, stdev, stdevp, var, quartile, boxplot) and never waste time typing disabled commands like mad or cov.",
    keyRule: "Active: `distance()`, `midpoint()`, implicit circles, `mean`, `median`, `stdev`, `stdevp`, `var`, `varp`, `quartile`, `boxplot`. Disabled: `mad`, `cov`, `covp`, `tone`.",
    steps: [
      "For coordinate pairs, type `distance((x1,y1),(x2,y2))` or `midpoint((x1,y1),(x2,y2))`.",
      "For general circles, type the equation directly and read extrema dots to find center and radius.",
      "For data lists, assign `L = [...]` and run confirmed commands like `mean(L)`, `median(L)`, `stdev(L)`, `boxplot(L)`."
    ],
    examples: [
      {
        title: "Worked Example 1: List Statistics Built-Ins",
        mode: "annotated",
        prompt: "For $L = [10, 14, 18, 22, 26]$, what ACT Desmos commands give mean, median, and sample SD?",
        promptLatex: "L = [10, 14, 18, 22, 26]",
        steps: [
          { latex: "\\operatorname{mean}(L) = 18,\\; \\operatorname{median}(L) = 18,\\; \\operatorname{stdev}(L) \\approx 6.32", annotation: "All three are confirmed active on SY2026–2027 ACT Desmos." }
        ]
      },
      {
        title: "Worked Example 2: Built-In Distance & Midpoint",
        mode: "predict",
        prompt: "How do you compute the midpoint of $(-4, 9)$ and $(8, -3)$ in ACT Desmos?",
        promptLatex: "A(-4, 9),\\quad B(8, -3)",
        steps: [
          { latex: "\\operatorname{midpoint}((-4, 9),\\; (8, -3))", annotation: "Type midpoint() with both coordinate pairs in parentheses." },
          { latex: "(2, 3)", annotation: "Returns the exact ordered pair directly." }
        ]
      }
    ],
    traps: [{ text: "Trying to call disabled `mad(L)` or `cov(L,M)` on ACT Desmos. Numeric proof: `mean(L)` and `stdev(L)` execute cleanly, whereas `mad(L)` throws an unsupported-function error on SY2026–2027 ACT builds.", numericProof: "Active: mean/median/stdev; Disabled: mad/cov/covp" }],
    refresherCard: { title: "Geo & Stats Desmos Card", bullets: ["distance((x1,y1),(x2,y2)) and midpoint(...) are active.", "Graph general circle equations directly to read center/radius.", "Active stats: mean, median, stdev, quartile, boxplot (NO mad/cov/covp)."] }
  });
})(typeof window !== "undefined" ? window : globalThis);
