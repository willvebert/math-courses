/** Prealgebra U9 canonical v2 lessons (U9.S1, U9.S2, U9.S3, U9.S4, U9.S5). */
import type { Lesson } from "@vdm/contracts";
import { PICTURES } from "./pictures.ts";

export const U9_LESSONS: Record<string, Lesson> = {
  "U9.S1": {
    "id": "U9.S1",
    "unit": "U9",
    "title": "Angle Pairs & Triangle Angle Sum",
    "estimatedMinutes": 12,
    "prereqs": [
      "U4.S2"
    ],
    "whyItMatters": "Many geometry problems become Unit 4 linear equations. First decide which angles add to a total ($90^\\circ$ or $180^\\circ$) and which angles are equal. Then write the equation and solve it. At the end, check whether the question asks for $x$ or for the angle measure.",
    "intuition": "Four relationships handle most angle diagrams.\n\n**Complementary** angles add to $90^\\circ$, a square corner. **Supplementary** angles add to $180^\\circ$. To remember which is which: C comes before S, and $90$ comes before $180$.\n\nTwo angles that sit side by side and form a straight line are a **linear pair**. They add to $180^\\circ$.\n\nThe three interior angles of any triangle also add to $180^\\circ$.\n\n**Vertical angles** are across from each other where two lines cross, like the blades and handles of open scissors. They are **equal** ($a = b$). They do not have to add to $180^\\circ$.\n\nDo not treat a linear pair as if it were vertical angles. If the problem asks for a degree measure, put $x$ back in at the end.",
    "keyRule": {
      "label": "Angle-Pair Equation Blueprints",
      "latex": "\\text{Comp: } a + b = 90^\\circ \\quad|\\quad \\text{Supp / Triangle: sum} = 180^\\circ \\quad|\\quad \\text{Vertical: } a = b",
      "summary": "Match the diagram to its relationship (add to 90°, add to 180°, or set equal), solve the Unit 4 linear equation for x, and check whether you need x or the angle's degrees."
    },
    "steps": [
      {
        "title": "Identify the geometric relationship from the diagram or keyword",
        "body": "Right corner / *complementary* $\\implies$ sum $= 90^\\circ$. Straight line / *supplementary* / *triangle sum* $\\implies$ sum $= 180^\\circ$. Across an X / *vertical* $\\implies$ set equal ($=$)."
      },
      {
        "title": "Write the equation and keep the parentheses",
        "body": "For supplementary angles $(2x + 15)^\\circ$ and $(3x - 5)^\\circ$, write $(2x + 15) + (3x - 5) = 180$."
      },
      {
        "title": "Combine same-side like terms and solve for x",
        "body": "Combine $5x + 10 = 180 \\implies 5x = 170 \\implies x = 34$."
      },
      {
        "title": "Reread the question: does it want x or the angle measure?",
        "body": "If it asks for the angle $(2x + 15)^\\circ$, put $x = 34$ back in: $2(34) + 15 = 83^\\circ$. Check: $83^\\circ + 97^\\circ = 180^\\circ\\;\\checkmark$."
      }
    ],
    "microLabId": null,
    "contrastCard": {
      "type": "contrast-card",
      "title": "Complementary (90°), Supplementary (180°) & Vertical (=)",
      "left": {
        "title": "Add to 90° or 180°",
        "latex": "\\text{Complementary: } \\angle 1 + \\angle 2 = 90^\\circ",
        "summary": "Complementary angles add to 90°. Supplementary angles and the angles of a triangle add to 180°."
      },
      "right": {
        "title": "Vertical Angles (Across X → Equal)",
        "latex": "\\text{Vertical angles across X: } \\angle 1 = \\angle 2",
        "summary": "Vertical angles are equal: $4x - 10 = 2x + 30$ gives $x = 20$, and both angles are 70°."
      },
      "steps": [
        {
          "leftLatex": "\\text{Complementary: } \\angle 1 + \\angle 2 = 90^\\circ",
          "rightLatex": "\\text{Vertical angles across X: } \\angle 1 = \\angle 2",
          "note": "C before S (90° before 180°); vertical angles face across an X."
        },
        {
          "leftLatex": "\\text{Straight line / Triangle: sum} = 180^\\circ",
          "rightLatex": "(4x - 10) = (2x + 30)",
          "note": "Adjacent angles on a straight line add to 180°. Opposite angles in an X are equal."
        },
        {
          "leftLatex": "(2x+15)+(3x-5)=180 \\implies x=34",
          "rightLatex": "2x = 40 \\implies x = 20 \\implies 70^\\circ",
          "note": "Check that your angles add to 90° or 180°, or are equal."
        }
      ]
    },
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Supplementary Angles + Plug Back In)",
        "prompt": "Two supplementary angles measure $(2x + 15)^\\circ$ and $(3x - 5)^\\circ$. Find the measure of the smaller angle:",
        "promptLatex": "(2x + 15)^\\circ \\quad \\text{and} \\quad (3x - 5)^\\circ \\text{ (supplementary)}",
        "steps": [
          {
            "latex": "(2x + 15) + (3x - 5) = 180",
            "annotation": "Supplementary angles add up to 180°."
          },
          {
            "latex": "5x + 10 = 180 \\implies 5x = 170 \\implies x = 34",
            "annotation": "Combine like terms on the left, subtract 10, and divide by 5."
          },
          {
            "latex": "2(34) + 15 = 83^\\circ \\quad \\text{vs.} \\quad 3(34) - 5 = 97^\\circ",
            "annotation": "Put x = 34 into both angles. The smaller angle is 83° (check: 83° + 97° = 180° ✓)."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Confuse Supplementary with Vertical",
        "prompt": "Two angles sit side-by-side along a straight line and measure $(2x + 10)^\\circ$ and $(3x - 20)^\\circ$. Which equation is right?",
        "promptLatex": "\\text{Linear pair: } (2x + 10)^\\circ \\text{ and } (3x - 20)^\\circ",
        "steps": [
          {
            "latex": "(2x + 10) + (3x - 20) = 180",
            "annotation": "A linear pair is supplementary, so the angles add to 180°. Only vertical angles are set equal to each other."
          },
          {
            "latex": "5x - 10 = 180 \\implies 5x = 190 \\implies x = 38",
            "annotation": "Combine like terms, add 10, then divide by 5. Check degrees: 2(38) + 10 = 86° and 3(38) − 20 = 94°, and 86° + 94° = 180° ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Setting adjacent straight-line angles equal instead of summing to 180°",
        "text": "Side-by-side angles along a straight line form $180^\\circ$ together. They do not have to be equal. If $x = 30$, the angles are $70^\\circ$ and $70^\\circ$, which add to only $140^\\circ \\neq 180^\\circ$.",
        "wrongLatex": "2x + 10 = 3x - 20 \\implies x = 30",
        "rightLatex": "(2x + 10) + (3x - 20) = 180 \\implies x = 38"
      },
      {
        "title": "Stopping at x when the question asks for the angle measure",
        "text": "$x$ is only the unknown inside the expression. Reread the question to see whether it asks for $x$ or for the angle. $34^\\circ + 97^\\circ = 131^\\circ \\neq 180^\\circ$, while $83^\\circ + 97^\\circ = 180^\\circ\\;\\checkmark$.",
        "wrongLatex": "x = 34 \\implies \\text{answer is } 34^\\circ",
        "rightLatex": "x = 34 \\implies 2(34) + 15 = 83^\\circ"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Vertical angles measure } (4x - 10)^\\circ \\text{ and } (2x + 30)^\\circ.\\;\\text{Find } x.",
      "lines": [
        {
          "latex": "(4x - 10) + (2x + 30) = 180"
        },
        {
          "latex": "6x + 20 = 180"
        },
        {
          "latex": "6x = 160 \\implies x = \\frac{80}{3}"
        }
      ],
      "errorLineIndex": 0,
      "reasons": [
        {
          "label": "Set vertical angles to sum to $180^\\circ$ instead of setting them equal ($4x - 10 = 2x + 30$)",
          "correct": true
        },
        {
          "label": "Combined $4x + 2x$ as $6x$ incorrectly",
          "correct": false
        },
        {
          "label": "Combined $-10 + 30$ as $+20$ incorrectly",
          "correct": false
        }
      ],
      "counterexample": "Vertical angles across an X must be equal. At $x = 20$, both angles equal $70^\\circ$ ($70^\\circ = 70^\\circ\\;\\checkmark$), but $x = \\frac{80}{3}$ gives $96.7^\\circ \\neq 83.3^\\circ$.",
      "fixedLatex": "4x - 10 = 2x + 30 \\implies 2x = 40 \\implies x = 20 \\;(70^\\circ \\text{ each})"
    },
    "widgets": [],
    "visual": PICTURES["U9.S1"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U9.S2": {
    "id": "U9.S2",
    "unit": "U9",
    "title": "Perimeter, Area & Circles (Exact π & Reverse Formulas)",
    "estimatedMinutes": 14,
    "prereqs": [
      "U4.S5",
      "U7.S1"
    ],
    "whyItMatters": "Geometry formulas are literal equations, like the ones in Unit 4, that describe shapes. Two habits prevent most mistakes. If you are given a diameter $d$, halve it ($r = d \\div 2$) before you use $\\pi r^2$. Leave circle answers exact in terms of $\\pi$, like $25\\pi$, instead of multiplying by $3.14$.",
    "intuition": "Keep perimeter and area separate. **Perimeter**, called **circumference** for a circle, is the distance around the outside edge, like a fence. It uses length units such as $\\text{cm}$. **Area** is the flat space inside, like a carpet. It uses square units such as $\\text{cm}^2$.\n\nFor circles, $C = 2\\pi r = \\pi d$ and $A = \\pi r^2$.\n\nIf a circle has diameter $d = 10$, halve it first to get the radius, $r = 5$. If you put $10$ into $\\pi r^2$, you get $100\\pi$, which is four times too big, because $(2r)^2 = 4r^2$.\n\nSome questions work backward, such as \"a triangle has area $24$ and base $8$; find its height $h$.\" Put the numbers into $A = \\frac{1}{2}bh$ and solve: $24 = 4h$, so $h = 6$.",
    "keyRule": {
      "label": "2D Area, Exact-π Circle Formulas & Diameter Check",
      "latex": "A_{\\triangle} = \\frac{1}{2}bh, \\qquad A_{\\circ} = \\pi r^2, \\qquad C = 2\\pi r = \\pi d \\qquad (\\text{always } r = d \\div 2)",
      "summary": "If you are given a circle's diameter d, halve it first (r = d ÷ 2). Leave circle answers exact in terms of π. Use Unit 4 inverse steps to solve backward for a missing dimension."
    },
    "steps": [
      {
        "title": "Match Perimeter (around outside) vs. Area (inside surface)",
        "body": "Add all boundary sides for perimeter; multiply base and height dimensions (with $\\frac{1}{2}$ for triangles, $\\frac{1}{2}(b_1 + b_2)h$ for trapezoids) for area."
      },
      {
        "title": "Check every circle diagram for Diameter d vs. Radius r",
        "body": "Does the segment go all the way across through the center ($d$), or only from the center to the edge ($r$)? If $d$ is given, write $r = d \\div 2$ on your paper before you use $A = \\pi r^2$."
      },
      {
        "title": "Square r first and write exact answers as kπ",
        "body": "For $r = 5$, $A = \\pi(5)^2 = 25\\pi$. Write the coefficient in front of $\\pi$ without rounding to $3.14$."
      },
      {
        "title": "Solve reverse-formula problems like Unit 4 equations",
        "body": "For a triangle with $A = 30$ and $b = 12$: $30 = \\frac{1}{2}(12)h \\implies 30 = 6h \\implies h = 5$."
      }
    ],
    "microLabId": "U9.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Circle Area from Diameter)",
        "prompt": "A circle has a **diameter** of $d = 10\\text{ cm}$. Find its exact area and circumference in terms of $\\pi$:",
        "promptLatex": "d = 10\\text{ cm} \\implies A = \\text{?},\\; C = \\text{?}",
        "steps": [
          {
            "latex": "r = \\frac{d}{2} = \\frac{10}{2} = 5\\text{ cm}",
            "annotation": "Cut the diameter in half immediately to find the radius r = 5."
          },
          {
            "latex": "A = \\pi r^2 = \\pi(5)^2 = 25\\pi\\text{ cm}^2",
            "annotation": "Square r = 5 first, leaving π exact."
          },
          {
            "latex": "C = \\pi d = 10\\pi\\text{ cm}",
            "annotation": "Circumference uses 2πr = πd, giving 10π cm."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Don't Plug Diameter Directly into πr²",
        "prompt": "A circular pizza pan has diameter $14\\text{ in}$. Find its exact area in terms of $\\pi$:",
        "promptLatex": "d = 14\\text{ in} \\implies A = \\pi r^2",
        "steps": [
          {
            "latex": "r = \\frac{14}{2} = 7\\text{ in}",
            "annotation": "Always halve d first. The formula uses the radius, not the diameter."
          },
          {
            "latex": "A = \\pi(7)^2 = 49\\pi\\text{ in}^2",
            "annotation": "Square the radius: 7² = 49. Leave π in the exact area."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Reverse Formula for Missing Triangle Height",
        "prompt": "A triangle has area $A = 36\\text{ cm}^2$ and base $b = 8\\text{ cm}$. Find its height $h$:",
        "promptLatex": "36 = \\frac{1}{2}(8)h",
        "steps": [
          {
            "latex": "36 = 4h",
            "annotation": "Multiply the numbers on the right: half of 8 is 4."
          },
          {
            "latex": "h = \\frac{36}{4} = 9\\text{ cm}",
            "annotation": "Divide both sides by 4. Check: (1/2)(8)(9) = 36 ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Plugging diameter d directly into r in A = πr²",
        "text": "Because $r$ gets squared, using $d = 2r$ makes your answer $2^2 = 4$ times too big. Compare: $100\\pi$ is $4$ times the true area, $25\\pi$.",
        "wrongLatex": "d = 10 \\implies A = \\pi(10)^2 = 100\\pi",
        "rightLatex": "d = 10 \\implies r = 5 \\implies A = \\pi(5)^2 = 25\\pi"
      },
      {
        "title": "Forgetting the 1/2 in triangle area A = (1/2)bh",
        "text": "A triangle has exactly half the area of a rectangle with the same base $b$ and height $h$. An $8 \\times 9$ rectangle has area $72$. Cutting it in half along the diagonal leaves two triangles of area $36$ each.",
        "wrongLatex": "b = 8,\\; h = 9 \\implies A = 8 \\cdot 9 = 72",
        "rightLatex": "b = 8,\\; h = 9 \\implies A = \\frac{1}{2}(8)(9) = 36"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Find the exact area of a circle with diameter } d = 10\\text{ cm}.",
      "lines": [
        {
          "latex": "A = \\pi r^2"
        },
        {
          "latex": "A = \\pi(10)^2"
        },
        {
          "latex": "A = 100\\pi\\text{ cm}^2"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "Plugged the full diameter $d = 10$ directly into $r$ instead of halving first ($r = 5$)",
          "correct": true
        },
        {
          "label": "Used the circumference formula instead of the area formula",
          "correct": false
        },
        {
          "label": "Squared $10$ incorrectly",
          "correct": false
        }
      ],
      "counterexample": "With $r = d \\div 2 = 5$, the true area is $\\pi(5)^2 = 25\\pi\\text{ cm}^2$. Using $d = 10$ gave $100\\pi\\text{ cm}^2$, which is $4$ times too large.",
      "fixedLatex": "r = \\frac{10}{2} = 5 \\implies A = \\pi(5)^2 = 25\\pi\\text{ cm}^2"
    },
    "widgets": [],
    "visual": PICTURES["U9.S2"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U9.S3": {
    "id": "U9.S3",
    "unit": "U9",
    "title": "Volume of Prisms & Cylinders (Exact π & Missing Height)",
    "estimatedMinutes": 12,
    "prereqs": [
      "U4.S5",
      "U9.S2"
    ],
    "whyItMatters": "Every prism and cylinder follows one universal idea: take the flat area of the base ($B$) and stack it up to height ($h$), so $V = B \\cdot h$. Watching for diameters ($r = d \\div 2$), keeping cylinder volumes exact in terms of $\\pi$, and solving backward for a missing height $h$ brings together Unit 4 and Unit 9 cleanly.",
    "intuition": "Picture stacking identical coins on top of a flat circular base: one coin has area $B = \\pi r^2$, and stacking them $h$ units high gives total volume $V = \\pi r^2 h$. For a rectangular box (prism), the base is a rectangle ($B = l \\cdot w$), so stacking it $h$ high gives $V = lwh$. Just like circles in `U9.S2`, watch two traps on cylinders: first, ALWAYS halve the diameter $d$ to get radius $r$ BEFORE squaring; second, remember $r^2$ means $r \\times r$, NOT $2 \\times r$! And if a question gives you the volume (like $V = 45\\pi$ with $r = 3$) and asks for the missing height $h$, plug in and cancel $\\pi$ from both sides: $45\\pi = 9\\pi h \\implies h = 5$!",
    "keyRule": {
      "label": "Universal Stacking Volume Formula",
      "latex": "V = B \\cdot h \\qquad | \\qquad V_{\\text{prism}} = lwh \\qquad | \\qquad V_{\\text{cyl}} = \\pi r^2 h \\;(\\text{exact in } \\pi)",
      "summary": "Halve diameter to get radius r FIRST for cylinders, square r carefully (r · r), multiply by height h, and leave cylinder volume exact as kπ."
    },
    "steps": [
      {
        "title": "Choose prism (lwh) vs. cylinder (πr²h)",
        "body": "Box with rectangular faces $\\implies V = lwh$. Circular base stacked straight up $\\implies V = \\pi r^2 h$."
      },
      {
        "title": "If given a cylinder's diameter d, halve it to r FIRST",
        "body": "For $d = 6\\text{ in}$ and $h = 5\\text{ in}$, write $r = 6 \\div 2 = 3\\text{ in}$ before touching the formula."
      },
      {
        "title": "Square r first (GEMS!), then multiply by h and keep π exact",
        "body": "$V = \\pi(3)^2(5) = \\pi(9)(5) = 45\\pi\\text{ in}^3$ (cubic units for 3D volume)."
      },
      {
        "title": "For missing height h, plug in and divide both sides",
        "body": "Given $V = 72\\pi$ and $r = 3$: $72\\pi = \\pi(9)h \\implies \\frac{72\\pi}{9\\pi} = h \\implies h = 8$."
      }
    ],
    "microLabId": "U9.M2",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Cylinder Given Diameter)",
        "prompt": "A cylindrical can has a **diameter** of $d = 6\\text{ cm}$ and a height of $h = 5\\text{ cm}$. Find its exact volume in terms of $\\pi$:",
        "promptLatex": "d = 6,\\; h = 5 \\implies V = \\text{?}",
        "steps": [
          {
            "latex": "r = \\frac{d}{2} = \\frac{6}{2} = 3\\text{ cm}",
            "annotation": "Always cut diameter in half to get the radius r = 3 first."
          },
          {
            "latex": "V = \\pi r^2 h = \\pi(3)^2(5) = 45\\pi\\text{ cm}^3",
            "annotation": "Square r = 3 first (9), multiply by h = 5 (45), and keep π exact."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Finding Missing Height h from Exact-π Volume",
        "prompt": "A cylinder has volume $V = 80\\pi\\text{ in}^3$ and radius $r = 4\\text{ in}$. Find its height $h$:",
        "promptLatex": "80\\pi = \\pi(4)^2 h",
        "steps": [
          {
            "latex": "80\\pi = 16\\pi h",
            "annotation": "Square the radius: 4² = 16."
          },
          {
            "latex": "h = \\frac{80\\pi}{16\\pi} = 5\\text{ in}",
            "annotation": "Divide both sides by 16π. The π cancels, and 80 ÷ 16 = 5. Check: π(4)²(5) = 80π ✓."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Using diameter d instead of radius r in cylinder volume",
        "text": "Just like circle area, plugging diameter into $r^2$ makes the volume $4\\times$ too big! $180\\pi$ is $4\\times$ larger than the true cylinder volume $45\\pi$.",
        "wrongLatex": "d = 6,\\; h = 5 \\implies V = \\pi(6)^2(5) = 180\\pi",
        "rightLatex": "d = 6 \\implies r = 3 \\implies V = \\pi(3)^2(5) = 45\\pi"
      },
      {
        "title": "Computing r² as 2r instead of r · r",
        "text": "$4^2$ means $4 \\times 4 = 16$, NOT $4 \\times 2 = 8$! Check: a $4\\text{-unit}$ square base holds $16$ unit tiles, not $8$.",
        "wrongLatex": "r = 4,\\; h = 5 \\implies \\pi(4)^2(5) = \\pi(8)(5) = 40\\pi",
        "rightLatex": "r = 4,\\; h = 5 \\implies \\pi(4)^2(5) = \\pi(16)(5) = 80\\pi"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the exact volume of a cylinder with diameter $8$ cm and height $3$ cm. Find the first line that contains a mistake.",
      "lines": [
        {
          "latex": "V = \\pi r^2 h"
        },
        {
          "latex": "V = \\pi(8)^2(3)"
        },
        {
          "latex": "V = 192\\pi\\text{ cm}^3"
        }
      ],
      "errorLineIndex": 1,
      "reasons": [
        {
          "label": "$8$ is the diameter. The radius is half of it, $4$.",
          "correct": true
        },
        {
          "label": "$8^2$ should be worked out as $8 \\cdot 2 = 16$.",
          "correct": false
        },
        {
          "label": "The formula should be $V = 2\\pi rh$, not $V = \\pi r^2 h$.",
          "correct": false
        }
      ],
      "counterexample": "With $r = 4$, the volume is $\\pi(16)(3) = 48\\pi\\text{ cm}^3$. Using the diameter made it $4$ times too large.",
      "fixedLatex": "r = \\frac{8}{2} = 4 \\implies V = \\pi(4)^2(3) = 48\\pi\\text{ cm}^3"
    },
    "widgets": [],
    "visual": PICTURES["U9.S3"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U9.S4": {
    "id": "U9.S4",
    "unit": "U9",
    "title": "Pythagorean Theorem: Triples, Missing Legs & Exact Radicals",
    "estimatedMinutes": 14,
    "prereqs": [
      "U4.S2",
      "U7.S3",
      "U7.S4"
    ],
    "whyItMatters": "In any right triangle, $a^2 + b^2 = c^2$ connects all three side lengths. You can use it for ladders, diagonal shortcuts and distances on a coordinate grid. The first step matters most: put the **hypotenuse**, the side across from the $90^\\circ$ corner, in the $c$ slot.",
    "intuition": "Do not put the two given numbers into $a$ and $b$ without checking. Find the $90^\\circ$ corner and look **straight across** from it. That side is the longest one. It is always $c$, the **hypotenuse**, and it is alone on the right side of $a^2 + b^2 = c^2$. The other two sides are the **legs**.\n\nWhen $c$ is missing, **add**. With legs $3$ and $4$: $3^2 + 4^2 = c^2$, so $25 = c^2$ and $c = 5$.\n\nWhen a leg is missing, **subtract**. With $a = 5$ and $c = 13$: $5^2 + b^2 = 13^2$, so $25 + b^2 = 169$. Then $b^2 = 144$ and $b = 12$.\n\nMemorize four common triples: $(3,4,5)$, $(5,12,13)$, $(8,15,17)$ and $(7,24,25)$. If the square root is not a whole number, simplify it as you did in `U7.S4`, for example $\\sqrt{45} = 3\\sqrt{5}$.",
    "keyRule": {
      "label": "Place c Across from 90° First",
      "latex": "a^2 + b^2 = c^2 \\qquad (c = \\text{longest side across from the } 90^\\circ \\text{ corner})",
      "summary": "Put the side opposite 90° into slot c first. Missing c → add squares and take √. Missing leg (a or b) → subtract c² − leg² and take √. Do not forget the final square root."
    },
    "steps": [
      {
        "title": "Fill slot c first (across from the 90° corner)",
        "body": "Find the square $90^\\circ$ mark. The two sides touching it are the legs ($a, b$). The side across from it is always the hypotenuse, $c$."
      },
      {
        "title": "Put the known numbers into a² + b² = c²",
        "body": "If $c$ is known (for example, $13$), put it on the right: $5^2 + b^2 = 13^2$, never $5^2 + 13^2 = b^2$."
      },
      {
        "title": "Square first (never split √ across +), then add or subtract",
        "body": "Compute squares individually, then add (when solving for $c$) or subtract $c^2 - a^2$ (when solving for a leg)."
      },
      {
        "title": "Take the final square root (and simplify if non-triple)",
        "body": "Do not stop at $c^2 = 25$. Take $\\sqrt{25} = 5$. If the sides are not a triple, simplify as in `U7.S4`: $c = \\sqrt{40} = \\sqrt{4 \\cdot 10} = 2\\sqrt{10}$."
      }
    ],
    "microLabId": "U9.M1",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Missing Leg Triple 5-?-13)",
        "prompt": "A right triangle has one leg of length $5$ and a **hypotenuse** of length $13$. Find the missing leg $b$:",
        "promptLatex": "a = 5,\\; c = 13 \\implies b = \\text{?}",
        "steps": [
          {
            "latex": "5^2 + b^2 = 13^2",
            "annotation": "Put the hypotenuse, c = 13, across from 90° on the right side."
          },
          {
            "latex": "25 + b^2 = 169 \\implies b^2 = 144",
            "annotation": "Square both numbers first, then subtract 25 from 169."
          },
          {
            "latex": "b = \\sqrt{144} = 12",
            "annotation": "Take the final square root. Notice the (5, 12, 13) triple."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Adding vs. Subtracting on a Ladder Word Problem",
        "prompt": "A $13\\text{-ft}$ ladder leans against a wall, reaching $12\\text{ ft}$ high. Which equation finds the base distance $x$?",
        "promptLatex": "\\text{Ladder (slanted)} = 13,\\; \\text{Wall height} = 12",
        "steps": [
          {
            "latex": "x^2 + 12^2 = 13^2",
            "annotation": "The slanted ladder is the hypotenuse, so 13² goes alone on one side."
          },
          {
            "latex": "x^2 + 144 = 169 \\implies x^2 = 25",
            "annotation": "Square the numbers, then subtract 144 from both sides."
          },
          {
            "latex": "x = 5\\text{ ft}",
            "annotation": "Take the square root. Notice the (5, 12, 13) triple: the leg 5 ft is shorter than the 13-ft hypotenuse ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Exact Simplified Radical Hypotenuse",
        "prompt": "A right triangle has legs $a = 3$ and $b = 6$. Find the exact length of hypotenuse $c$:",
        "promptLatex": "3^2 + 6^2 = c^2",
        "steps": [
          {
            "latex": "c^2 = 9 + 36 = 45",
            "annotation": "Square each leg, then add."
          },
          {
            "latex": "c = \\sqrt{45} = \\sqrt{9 \\cdot 5}",
            "annotation": "Take the square root. The largest perfect square that divides 45 is 9."
          },
          {
            "latex": "c = 3\\sqrt{5}",
            "annotation": "Extract √9 = 3 and leave √5 exact. The length is between 6 and 7."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Adding squares when given the hypotenuse c (missing-leg problem)",
        "text": "The hypotenuse $c$ must be the longest side, so a leg can never be longer than $c$. $\\sqrt{313} \\approx 17.7 > 13$ is impossible for a leg. But $(5, 12, 13)$ works: $25 + 144 = 169 = 13^2\\;\\checkmark$.",
        "wrongLatex": "\\text{Hypotenuse } 13,\\text{ leg } 12 \\implies x^2 = 12^2 + 13^2 = 313",
        "rightLatex": "x^2 + 12^2 = 13^2 \\implies x^2 = 169 - 144 = 25 \\implies x = 5"
      },
      {
        "title": "Stopping at c² and forgetting the final square root",
        "text": "$a^2 + b^2$ equals $c^2$, the area of the square on $c$. It is not the side length $c$. Sides $3$ and $4$ cannot form a triangle with a third side of $25$, because $3 + 4 = 7 < 25$. The third side is $5$.",
        "wrongLatex": "3^2 + 4^2 = 9 + 16 = 25 \\implies c = 25",
        "rightLatex": "c^2 = 25 \\implies c = \\sqrt{25} = 5"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Illegal Step",
      "prompt": "Find the first line where an illegal mathematical step occurs:",
      "promptLatex": "\\text{Right triangle with hypotenuse } 13 \\text{ and one leg } 12.\\text{ Find missing leg } x.",
      "lines": [
        {
          "latex": "12^2 + 13^2 = x^2"
        },
        {
          "latex": "144 + 169 = x^2"
        },
        {
          "latex": "x = \\sqrt{313}"
        }
      ],
      "errorLineIndex": 0,
      "reasons": [
        {
          "label": "Plugged hypotenuse 13 into leg slot b instead of locking c = 13 on the right side",
          "correct": true
        },
        {
          "label": "Squared 12 or 13 incorrectly",
          "correct": false
        },
        {
          "label": "Added 144 + 169 incorrectly",
          "correct": false
        }
      ],
      "counterexample": "A leg can never be longer than the hypotenuse, 13. Using c = 13 gives x² + 12² = 13² → x² = 25 → x = 5.",
      "fixedLatex": "x^2 + 12^2 = 13^2 \\implies x^2 = 25 \\implies x = 5"
    },
    "widgets": [],
    "visual": PICTURES["U9.S4"]!,
    "hasWordScaffold": false,
    "refresherId": null
  },
  "U9.S5": {
    "id": "U9.S5",
    "unit": "U9",
    "title": "Mean, Median, Mode, Range & Missing-Value Mean",
    "estimatedMinutes": 13,
    "prereqs": [
      "U4.S1"
    ],
    "whyItMatters": "A few numbers can describe a whole list, such as a set of quiz scores or lab results. This lesson covers four of them: mean, median, mode and range.\n\nTwo habits prevent most mistakes. Sort the list before you find the median. When a score is missing, count it too. That second habit answers a useful question: \"What score do I need on the next test?\"",
    "intuition": "Look at this list: 14, 5, 22, 8, 11. Put it in order first:$$5,\\ 8,\\ 11,\\ 14,\\ 22$$\n\nThe **median** is the middle value of a sorted list. Here it is 11. In the unsorted list, 22 was in the middle spot, but 22 is the largest number.\n\nThe **mean**, or average, is the total shared equally. Add the values and divide by how many there are:$$\\frac{5 + 8 + 11 + 14 + 22}{5} = \\frac{60}{5} = 12$$\n\nThe **range** is the largest value minus the smallest: $22 - 5 = 17$. It measures **spread**, or how far apart the values are. The mean and median measure the **center**.\n\nThe **mode** is the value that appears most often. In 3, 5, 5, 9 the mode is 5. In the list above, nothing repeats, so there is no mode.\n\nAn **outlier** is a value far from the rest. Change the 22 to 82. The total becomes 120, so the mean jumps from 12 to 24. The median is still 11. An outlier pulls the mean toward itself but has little or no effect on the median.\n\nNow a missing score. Three tests are 78, 84 and 90. What fourth score gives a mean of 85? Four tests with a mean of 85 must have this total:$$4 \\cdot 85 = 340$$\n\nThe three known scores add to 252, so the fourth is:$$340 - 252 = 88$$",
    "keyRule": {
      "label": "Sort First for Median & Total-Count Rule for Missing Mean",
      "latex": "\\text{Median: sort first} \\qquad | \\qquad \\frac{\\text{Sum of known} + x}{n_{\\text{total}}} = \\text{Target Mean} \\implies \\text{Total} = n_{\\text{total}} \\cdot \\text{Mean}",
      "summary": "Sort from smallest to largest before you find the median. $\\text{Range} = \\text{largest} - \\text{smallest}$. For a missing score, multiply the target mean by the total count, and include the missing score $x$ in that count. In the formula, $n$ is that total count."
    },
    "steps": [
      {
        "title": "Sort the data first",
        "body": "Write the numbers from smallest to largest. Then you can see the **median** (the middle value) and work out the **range** (largest minus smallest)."
      },
      {
        "title": "Find the median for an odd or an even count",
        "body": "With an odd number of values, the median is the one in the middle. With an even number, two values share the middle, so find the mean of those two."
      },
      {
        "title": "Find the mean, and look for the mode",
        "body": "Add all the values and divide by $n$, the number of values. Check your sum. The **mode** is the value that appears most often. A list can have no mode, one mode or more than one."
      },
      {
        "title": "For a missing score, multiply the target mean by the total count",
        "body": "Three tests plus one more makes 4. Write $\\frac{78 + 84 + 90 + x}{4} = 85$. Multiply both sides by 4: $252 + x = 340$. Subtract 252: $x = 88$."
      }
    ],
    "microLabId": "U9.M3",
    "contrastCard": null,
    "examples": [
      {
        "type": "worked-example",
        "title": "Example 1 — Clean Walk-Through (Sorting First + Outlier Effect)",
        "prompt": "Find the **Mean**, **Median**, and **Range** of $\\{14, 5, 22, 8, 11\\}$:",
        "promptLatex": "\\{14,\\; 5,\\; 22,\\; 8,\\; 11\\}",
        "steps": [
          {
            "latex": "\\text{Sorted: } \\{5,\\; 8,\\; 11,\\; 14,\\; 22\\}",
            "annotation": "Step 1: Always sort from smallest to largest before reading the median or range."
          },
          {
            "latex": "\\text{Median} = 11, \\qquad \\text{Range} = 22 - 5 = 17",
            "annotation": "11 is in the middle (not 22); Range = largest minus smallest."
          },
          {
            "latex": "\\begin{gathered}\\text{Mean} = \\frac{5 + 8 + 11 + 14 + 22}{5} \\\\ = \\frac{60}{5} = 12\\end{gathered}",
            "annotation": "Sum all 5 values (60) and divide by 5."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 2 — Missing-Score Mean Equation",
        "prompt": "Your first three quiz scores are $78, 84$, and $90$. What score $x$ on the **4th quiz** gives you a Mean of $85$?",
        "promptLatex": "\\frac{78 + 84 + 90 + x}{4} = 85",
        "steps": [
          {
            "latex": "78 + 84 + 90 + x = 4(85) = 340",
            "annotation": "Multiply both sides by 4 (the total count of quizzes)."
          },
          {
            "latex": "252 + x = 340 \\implies x = 88",
            "annotation": "Subtract 252 from 340: you need an 88. Check: (78 + 84 + 90 + 88)/4 = 340/4 = 85 ✓."
          }
        ]
      },
      {
        "type": "worked-example",
        "title": "Example 3 — Even-Count Median",
        "prompt": "Find the Median of the sorted set $\\{12, 16, 20, 24, 30, 42\\}$:",
        "promptLatex": "\\{12,\\; 16,\\; 20,\\; 24,\\; 30,\\; 42\\}",
        "steps": [
          {
            "latex": "\\{12,\\; 16,\\; \\mathbf{20},\\; \\mathbf{24},\\; 30,\\; 42\\}",
            "annotation": "Six values is an even count, so there are two middle values: 20 and 24."
          },
          {
            "latex": "\\text{Median} = \\frac{20 + 24}{2} = 22",
            "annotation": "Average the two middle values. The largest value, 42, does not affect the median."
          }
        ]
      }
    ],
    "traps": [
      {
        "title": "Taking the middle of an unsorted list as the median",
        "text": "The median is the middle value in order of size, not the one written in the middle. In 14, 5, 22, 8, 11 the middle spot holds 22, which is the largest value. No value is above it, so it cannot be the middle.",
        "wrongLatex": "\\{14, 5, 22, 8, 11\\} \\implies \\text{Median} = 22",
        "rightLatex": "\\text{Sort: } \\{5, 8, 11, 14, 22\\} \\implies \\text{Median} = 11"
      },
      {
        "title": "Dividing by the number of known scores",
        "text": "The missing score $x$ is part of the sum, so it must be part of the count: divide by 4, not 3. Dividing by 3 gives $x = 3$. Check it: $\\frac{78 + 84 + 90 + 3}{4} = 63.75$, which is far from 85.",
        "wrongLatex": "\\frac{78 + 84 + 90 + x}{3} = 85 \\implies x = 3",
        "rightLatex": "\\frac{78 + 84 + 90 + x}{4} = 85 \\implies x = 88"
      }
    ],
    "errorDebugger": {
      "type": "error-debugger",
      "title": "Spot the First Mistake",
      "prompt": "Find the first line that contains a mistake.",
      "promptLatex": "\\text{Find the median of } 9,\\, 3,\\, 14,\\, 6,\\, 10",
      "lines": [
        {
          "text": "There are $5$ numbers."
        },
        {
          "text": "With $5$ numbers, the median is the 3rd number in order."
        },
        {
          "text": "The 3rd number is $14$, so the median is $14$."
        }
      ],
      "errorLineIndex": 2,
      "reasons": [
        {
          "label": "The numbers were never put in order. $14$ is only third in the list as written.",
          "correct": true
        },
        {
          "label": "With $5$ numbers, the median is the average of the two middle numbers.",
          "correct": false
        },
        {
          "label": "The median is the total divided by $5$, so the numbers should be added first.",
          "correct": false
        }
      ],
      "counterexample": "$14$ is the largest number in the list, so it cannot be the middle. In order, $9$ has two numbers below it and two above it.",
      "fixedLatex": "\\text{In order: } 3,\\, 6,\\, 9,\\, 10,\\, 14 \\implies \\text{Median} = 9"
    },
    "widgets": [],
    "visual": PICTURES["U9.S5"]!,
    "hasWordScaffold": true,
    "refresherId": null
  }
};
