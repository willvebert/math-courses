/**
 * Enhanced ACT Math v2 permanent FSRS formula flashcard deck (`05` §2).
 * The ACT supplies no formula sheet. Every core formula has:
 *  - a `recall` card (name -> formula in KaTeX)
 *  - an `apply` card (small numeric use with a machine-checked answer in `tests/act/act-formula-deck.test.ts`)
 *  - `unlockedBySkill`: the ACT skill id that first needs the formula.
 * UI/FSRS runtime integration is a separate platform task; this module provides the validated data contract.
 */

import type { FormulaDeckEntry } from "@vdm/contracts";

const r = String.raw;

export type { FormulaDeckEntry };
export type FormulaRecallCard = FormulaDeckEntry["recall"];
export type FormulaApplyCard = FormulaDeckEntry["apply"];

export const ACT_FORMULA_DECK: readonly FormulaDeckEntry[] = [
  /* -------------------- Lines & Coordinate Geometry -------------------- */
  {
    id: "slope",
    name: "Slope of a line",
    unlockedBySkill: "U2.S2",
    recall: {
      prompt: "Formula for the slope of the line through $(x_1, y_1)$ and $(x_2, y_2)$.",
      formulaLatex: r`m = \frac{y_2 - y_1}{x_2 - x_1}`
    },
    apply: {
      prompt: "Find the slope of the line passing through $(2, 5)$ and $(6, 17)$.",
      answerLatex: r`m = \frac{17 - 5}{6 - 2} = 3`,
      numericAnswer: 3
    }
  },
  {
    id: "point_slope",
    name: "Point-slope form of a line",
    unlockedBySkill: "U2.S2",
    recall: {
      prompt: "Point-slope equation of a line with slope $m$ through $(x_1, y_1)$.",
      formulaLatex: r`y - y_1 = m(x - x_1)`
    },
    apply: {
      prompt: "A line with slope $4$ passes through $(2, 3)$. What is its $y$-value when $x = 5$?",
      answerLatex: r`y = 3 + 4(5 - 2) = 15`,
      numericAnswer: 15
    }
  },
  {
    id: "slope_intercept",
    name: "Slope-intercept form of a line",
    unlockedBySkill: "U2.S2",
    recall: {
      prompt: "Slope-intercept form of a line with slope $m$ and $y$-intercept $(0, b)$.",
      formulaLatex: r`y = mx + b`
    },
    apply: {
      prompt: "A line has slope $-2$ and $y$-intercept $9$. What is $y$ when $x = 3$?",
      answerLatex: r`y = -2(3) + 9 = 3`,
      numericAnswer: 3
    }
  },
  {
    id: "midpoint",
    name: "Midpoint formula",
    unlockedBySkill: "U5.S6",
    recall: {
      prompt: "Midpoint of the segment joining $(x_1, y_1)$ and $(x_2, y_2)$.",
      formulaLatex: r`M = \left(\frac{x_1 + x_2}{2},\ \frac{y_1 + y_2}{2}\right)`
    },
    apply: {
      prompt: "Find the $x$-coordinate of the midpoint between $(-4, 1)$ and $(10, 7)$.",
      answerLatex: r`x_M = \frac{-4 + 10}{2} = 3`,
      numericAnswer: 3
    }
  },
  {
    id: "distance",
    name: "Distance formula",
    unlockedBySkill: "U5.S6",
    recall: {
      prompt: "Distance between $(x_1, y_1)$ and $(x_2, y_2)$ in the coordinate plane.",
      formulaLatex: r`d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`
    },
    apply: {
      prompt: "Find the distance between $(1, 2)$ and $(7, 10)$.",
      answerLatex: r`d = \sqrt{(7 - 1)^2 + (10 - 2)^2} = 10`,
      numericAnswer: 10
    }
  },
  {
    id: "circle_equation",
    name: "Equation of a circle",
    unlockedBySkill: "U5.S6",
    recall: {
      prompt: "Standard equation of a circle with center $(h, k)$ and radius $r$.",
      formulaLatex: r`(x - h)^2 + (y - k)^2 = r^2`
    },
    apply: {
      prompt: "What is the radius of the circle $(x - 4)^2 + (y + 1)^2 = 49$?",
      answerLatex: r`r = \sqrt{49} = 7`,
      numericAnswer: 7
    }
  },

  /* -------------------- Algebra, Quadratics & Exponents -------------------- */
  {
    id: "quadratic_formula",
    name: "Quadratic formula",
    unlockedBySkill: "U3.S2",
    recall: {
      prompt: "Solutions of $ax^2 + bx + c = 0$ ($a \\neq 0$).",
      formulaLatex: r`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`
    },
    apply: {
      prompt: "Find the larger solution of $x^2 - 5x + 6 = 0$.",
      answerLatex: r`x = \frac{5 + \sqrt{25 - 24}}{2} = 3`,
      numericAnswer: 3
    }
  },
  {
    id: "discriminant",
    name: "Quadratic discriminant",
    unlockedBySkill: "U3.S2",
    recall: {
      prompt: "Discriminant of $ax^2 + bx + c = 0$ (decides 2, 1 or 0 real roots).",
      formulaLatex: r`\Delta = b^2 - 4ac`
    },
    apply: {
      prompt: "Compute the discriminant of $2x^2 - 5x + 2 = 0$.",
      answerLatex: r`\Delta = (-5)^2 - 4(2)(2) = 9`,
      numericAnswer: 9
    }
  },
  {
    id: "vieta_sum_product",
    name: "Vieta root sum and product",
    unlockedBySkill: "U3.S2",
    recall: {
      prompt: "Sum and product of the roots $r_1, r_2$ of $ax^2 + bx + c = 0$.",
      formulaLatex: r`r_1 + r_2 = -\frac{b}{a},\qquad r_1 r_2 = \frac{c}{a}`
    },
    apply: {
      prompt: "What is the sum of the two roots of $3x^2 - 15x + 4 = 0$?",
      answerLatex: r`r_1 + r_2 = -\frac{-15}{3} = 5`,
      numericAnswer: 5
    }
  },
  {
    id: "vertex_form",
    name: "Parabola vertex form and vertex",
    unlockedBySkill: "U3.S3",
    recall: {
      prompt: "Vertex form of a parabola with vertex $(h, k)$, plus $h$ from standard form.",
      formulaLatex: r`y = a(x - h)^2 + k,\qquad h = -\frac{b}{2a}`
    },
    apply: {
      prompt: "Find the $x$-coordinate of the vertex of $y = 2x^2 - 12x + 7$.",
      answerLatex: r`h = -\frac{-12}{2(2)} = 3`,
      numericAnswer: 3
    }
  },
  {
    id: "diff_of_squares",
    name: "Difference of squares",
    unlockedBySkill: "U3.S1",
    recall: {
      prompt: "Factored form of $a^2 - b^2$.",
      formulaLatex: r`a^2 - b^2 = (a - b)(a + b)`
    },
    apply: {
      prompt: "Evaluate $53^2 - 47^2$ using difference of squares.",
      answerLatex: r`(53 - 47)(53 + 47) = 6 \cdot 100 = 600`,
      numericAnswer: 600
    }
  },
  {
    id: "perfect_square_trinomial",
    name: "Perfect-square trinomial",
    unlockedBySkill: "U3.S1",
    recall: {
      prompt: "Expansion of $(a \\pm b)^2$ (never drop the middle term).",
      formulaLatex: r`(a \pm b)^2 = a^2 \pm 2ab + b^2`
    },
    apply: {
      prompt: "What is the middle-term coefficient when $(x + 7)^2$ is expanded?",
      answerLatex: r`2(7) = 14`,
      numericAnswer: 14
    }
  },
  {
    id: "exponent_laws",
    name: "Exponent laws",
    unlockedBySkill: "U1.S3",
    recall: {
      prompt: "Product, quotient, power-of-a-power and negative-exponent laws.",
      formulaLatex: r`a^m a^n = a^{m+n},\quad \frac{a^m}{a^n} = a^{m-n},\quad (a^m)^n = a^{mn},\quad a^{-n} = \frac{1}{a^n}`
    },
    apply: {
      prompt: "Evaluate $\\dfrac{2^7 \\cdot 2^{-2}}{2^2}$.",
      answerLatex: r`2^{7 - 2 - 2} = 2^3 = 8`,
      numericAnswer: 8
    }
  },

  /* -------------------- Percent, Growth & Sequences -------------------- */
  {
    id: "percent_change",
    name: "Percent change",
    unlockedBySkill: "U1.S5",
    recall: {
      prompt: "Percent change from an old value to a new value.",
      formulaLatex: r`\text{percent change} = \frac{\text{new} - \text{old}}{\text{old}} \times 100\%`
    },
    apply: {
      prompt: "A price rises from 40 dollars to 50 dollars. What is the percent increase?",
      answerLatex: r`\frac{50 - 40}{40} \times 100\% = 25\%`,
      numericAnswer: 25
    }
  },
  {
    id: "simple_interest",
    name: "Simple interest / linear growth",
    unlockedBySkill: "U1.S5",
    recall: {
      prompt: "Simple interest earned on principal $P$ at annual rate $r$ over $t$ years.",
      formulaLatex: r`I = Prt,\qquad A = P(1 + rt)`
    },
    apply: {
      prompt: "Find the simple interest earned on 500 dollars at $6\\%$ per year for 4 years.",
      answerLatex: r`I = 500(0.06)(4) = 120`,
      numericAnswer: 120
    }
  },
  {
    id: "compound_growth",
    name: "Compound / exponential growth",
    unlockedBySkill: "U4.S4",
    recall: {
      prompt: "Compound growth with principal $P$, annual rate $r$, $n$ compoundings per year, for $t$ years.",
      formulaLatex: r`A = P\left(1 + \frac{r}{n}\right)^{nt}`
    },
    apply: {
      prompt: "Find the value of 1,000 dollars compounded annually at $10\\%$ for 2 years.",
      answerLatex: r`A = 1000(1.10)^2 = 1210`,
      numericAnswer: 1210
    }
  },
  {
    id: "arith_term",
    name: "Arithmetic sequence nth term",
    unlockedBySkill: "U2.S5",
    recall: {
      prompt: "The $n$th term of an arithmetic sequence with first term $a_1$ and difference $d$.",
      formulaLatex: r`a_n = a_1 + (n - 1)d`
    },
    apply: {
      prompt: "If $a_1 = 4$ and $d = 5$, what is $a_9$?",
      answerLatex: r`a_9 = 4 + (9 - 1)(5) = 44`,
      numericAnswer: 44
    }
  },
  {
    id: "arith_sum",
    name: "Arithmetic series sum",
    unlockedBySkill: "U2.S5",
    recall: {
      prompt: "Sum of the first $n$ terms of an arithmetic sequence.",
      formulaLatex: r`S_n = \frac{n(a_1 + a_n)}{2}`
    },
    apply: {
      prompt: "Find the sum of the first 10 terms from $a_1 = 2$ to $a_{10} = 20$.",
      answerLatex: r`S_{10} = \frac{10(2 + 20)}{2} = 110`,
      numericAnswer: 110
    }
  },
  {
    id: "geo_term",
    name: "Geometric sequence nth term",
    unlockedBySkill: "U2.S5",
    recall: {
      prompt: "The $n$th term of a geometric sequence with first term $g_1$ and common ratio $r$.",
      formulaLatex: r`g_n = g_1 r^{n - 1}`
    },
    apply: {
      prompt: "If $g_1 = 3$ and $r = 2$, what is $g_5$?",
      answerLatex: r`g_5 = 3 \cdot 2^{5 - 1} = 48`,
      numericAnswer: 48
    }
  },
  {
    id: "geo_sum",
    name: "Finite geometric series sum",
    unlockedBySkill: "U2.S5",
    recall: {
      prompt: "Sum of the first $n$ terms of a geometric sequence ($r \\neq 1$).",
      formulaLatex: r`G_n = g_1 \frac{1 - r^n}{1 - r}`
    },
    apply: {
      prompt: "Find the sum of the first 4 terms with $g_1 = 2$ and $r = 3$.",
      answerLatex: r`G_4 = 2 \cdot \frac{3^4 - 1}{3 - 1} = 80`,
      numericAnswer: 80
    }
  },

  /* -------------------- Statistics, Probability & Counting -------------------- */
  {
    id: "mean",
    name: "Arithmetic mean (average)",
    unlockedBySkill: "U7.S1",
    recall: {
      prompt: "Arithmetic mean of $n$ values (and sum form).",
      formulaLatex: r`\bar{x} = \frac{\sum x_i}{n},\qquad \text{Sum} = n\bar{x}`
    },
    apply: {
      prompt: "Find the mean of $12, 18, 21$ and $29$.",
      answerLatex: r`\bar{x} = \frac{12 + 18 + 21 + 29}{4} = 20`,
      numericAnswer: 20
    }
  },
  {
    id: "expected_value",
    name: "Expected value",
    unlockedBySkill: "U7.S5",
    recall: {
      prompt: "Expected value of a discrete random variable $X$.",
      formulaLatex: r`E(X) = \sum x_i P(x_i)`
    },
    apply: {
      prompt: "A game pays 10 with probability $0.3$ and 2 with probability $0.7$. Find $E(X)$.",
      answerLatex: r`E(X) = 10(0.3) + 2(0.7) = 4.4`,
      numericAnswer: 4.4
    }
  },
  {
    id: "combinations",
    name: "Combinations (order does not matter)",
    unlockedBySkill: "U7.S5",
    recall: {
      prompt: "Number of ways to choose $r$ items from $n$ when order does NOT matter.",
      formulaLatex: r`C(n, r) = \binom{n}{r} = \frac{n!}{r!(n - r)!}`
    },
    apply: {
      prompt: "Compute $C(7, 2)$.",
      answerLatex: r`\frac{7 \cdot 6}{2 \cdot 1} = 21`,
      numericAnswer: 21
    }
  },
  {
    id: "permutations",
    name: "Permutations (order matters)",
    unlockedBySkill: "U7.S5",
    recall: {
      prompt: "Number of ways to arrange $r$ items chosen from $n$ when order MATTERS.",
      formulaLatex: r`P(n, r) = \frac{n!}{(n - r)!}`
    },
    apply: {
      prompt: "Compute $P(6, 3)$.",
      answerLatex: r`6 \cdot 5 \cdot 4 = 120`,
      numericAnswer: 120
    }
  },
  {
    id: "conditional_prob",
    name: "Conditional probability",
    unlockedBySkill: "U7.S4",
    recall: {
      prompt: "Probability of event $A$ given event $B$.",
      formulaLatex: r`P(A \mid B) = \frac{P(A \cap B)}{P(B)} = \frac{n(A \cap B)}{n(B)}`
    },
    apply: {
      prompt: "Out of 25 students in band, 15 also play sports. Find $P(\\text{Sports} \\mid \\text{Band})$.",
      answerLatex: r`\frac{15}{25} = 0.6`,
      numericAnswer: 0.6
    }
  },

  /* -------------------- Triangles, Polygons & Trigonometry -------------------- */
  {
    id: "pythagorean_theorem",
    name: "Pythagorean theorem and common triples",
    unlockedBySkill: "U5.S3",
    recall: {
      prompt: "Side relation in a right triangle with legs $a, b$ and hypotenuse $c$, plus common triples.",
      formulaLatex: r`a^2 + b^2 = c^2;\qquad (3,4,5),\ (5,12,13),\ (8,15,17)`
    },
    apply: {
      prompt: "A right triangle has legs $5$ and $12$. Find the hypotenuse.",
      answerLatex: r`c = \sqrt{5^2 + 12^2} = 13`,
      numericAnswer: 13
    }
  },
  {
    id: "special_right_triangles",
    name: "Special right triangles (30-60-90 and 45-45-90)",
    unlockedBySkill: "U5.S3",
    recall: {
      prompt: "Side ratios of $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ and $45^\\circ\\text{-}45^\\circ\\text{-}90^\\circ$ right triangles.",
      formulaLatex: r`30\text{-}60\text{-}90:\ x,\ x\sqrt{3},\ 2x;\qquad 45\text{-}45\text{-}90:\ x,\ x,\ x\sqrt{2}`
    },
    apply: {
      prompt: "In a $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ triangle, the hypotenuse is $14$. Find the short leg opposite $30^\\circ$.",
      answerLatex: r`x = \frac{14}{2} = 7`,
      numericAnswer: 7
    }
  },
  {
    id: "sohcahtoa",
    name: "SOHCAHTOA right-triangle trig ratios",
    unlockedBySkill: "U5.S3",
    recall: {
      prompt: "Sine, cosine and tangent of acute angle $\\theta$ in a right triangle.",
      formulaLatex: r`\sin\theta = \frac{\text{opp}}{\text{hyp}},\qquad \cos\theta = \frac{\text{adj}}{\text{hyp}},\qquad \tan\theta = \frac{\text{opp}}{\text{adj}}`
    },
    apply: {
      prompt: "In a right triangle with opposite leg $6$ and hypotenuse $10$, find $\\sin\\theta$.",
      answerLatex: r`\sin\theta = \frac{6}{10} = 0.6`,
      numericAnswer: 0.6
    }
  },
  {
    id: "law_of_sines",
    name: "Law of Sines",
    unlockedBySkill: "U6.S2",
    recall: {
      prompt: "Law of Sines for any triangle with sides $a, b, c$ opposite angles $A, B, C$.",
      formulaLatex: r`\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}`
    },
    apply: {
      prompt: "In a triangle, $a = 10$, $\\sin A = 0.5$, and $\\sin B = 0.8$. Find side $b$.",
      answerLatex: r`b = \frac{10 \cdot 0.8}{0.5} = 16`,
      numericAnswer: 16
    }
  },
  {
    id: "law_of_cosines",
    name: "Law of Cosines",
    unlockedBySkill: "U6.S2",
    recall: {
      prompt: "Law of Cosines relating sides $a, b, c$ and included angle $C$.",
      formulaLatex: r`c^2 = a^2 + b^2 - 2ab\cos C`
    },
    apply: {
      prompt: "If $a = 5$, $b = 8$ and $C = 60^\\circ$ ($\\cos 60^\\circ = 0.5$), find $c$.",
      answerLatex: r`c = \sqrt{25 + 64 - 2(5)(8)(0.5)} = \sqrt{49} = 7`,
      numericAnswer: 7
    }
  },
  {
    id: "polygon_angle_sum",
    name: "Polygon interior angle sum",
    unlockedBySkill: "U5.S1",
    recall: {
      prompt: "Sum of the interior angles of an $n$-sided polygon.",
      formulaLatex: r`\text{Sum} = 180(n - 2)^\circ`
    },
    apply: {
      prompt: "Find the sum of the interior angles of a pentagon ($n = 5$), in degrees.",
      answerLatex: r`180(5 - 2) = 540^\circ`,
      numericAnswer: 540
    }
  },
  {
    id: "unit_circle_special",
    name: "Unit-circle values for 30°, 45°, 60°",
    unlockedBySkill: "U6.S2",
    recall: {
      prompt: "Exact $\\sin$ and $\\cos$ values at $30^\\circ, 45^\\circ, 60^\\circ$.",
      formulaLatex: r`\sin 30^\circ = \cos 60^\circ = \frac{1}{2},\quad \sin 45^\circ = \cos 45^\circ = \frac{\sqrt{2}}{2},\quad \sin 60^\circ = \cos 30^\circ = \frac{\sqrt{3}}{2}`
    },
    apply: {
      prompt: "Evaluate $4\\sin 30^\\circ + 2\\cos 60^\\circ$.",
      answerLatex: r`4\left(\frac{1}{2}\right) + 2\left(\frac{1}{2}\right) = 3`,
      numericAnswer: 3
    }
  },
  {
    id: "pythagorean_identity",
    name: "Pythagorean trig identity",
    unlockedBySkill: "U6.S2",
    recall: {
      prompt: "Fundamental identity linking $\\sin\\theta$ and $\\cos\\theta$.",
      formulaLatex: r`\sin^2\theta + \cos^2\theta = 1`
    },
    apply: {
      prompt: "If $\\sin\\theta = 0.6$ and $\\theta$ is in Quadrant I, find $\\cos\\theta$.",
      answerLatex: r`\cos\theta = \sqrt{1 - 0.6^2} = \sqrt{0.64} = 0.8`,
      numericAnswer: 0.8
    }
  },
  {
    id: "trig_amp_period",
    name: "Amplitude and period of sine/cosine",
    unlockedBySkill: "U6.S3",
    recall: {
      prompt: "Amplitude and period of $y = A\\sin(Bx) + D$ (in degrees and radians).",
      formulaLatex: r`\text{amplitude} = |A|,\qquad \text{period} = \frac{360^\circ}{|B|} = \frac{2\pi}{|B|}`
    },
    apply: {
      prompt: "Find the period, in degrees, of $y = 5\\sin(4x) - 1$.",
      answerLatex: r`\text{period} = \frac{360^\circ}{4} = 90^\circ`,
      numericAnswer: 90
    }
  },

  /* -------------------- 2D Area, Circles & 3D Solids -------------------- */
  {
    id: "area_triangle",
    name: "Area of a triangle",
    unlockedBySkill: "U5.S5",
    recall: {
      prompt: "Area of a triangle with base $b$ and height $h$.",
      formulaLatex: r`A = \frac{1}{2}bh`
    },
    apply: {
      prompt: "Find the area of a triangle with base $10$ and height $7$.",
      answerLatex: r`A = \frac{1}{2}(10)(7) = 35`,
      numericAnswer: 35
    }
  },
  {
    id: "area_trapezoid",
    name: "Area of a trapezoid",
    unlockedBySkill: "U5.S5",
    recall: {
      prompt: "Area of a trapezoid with parallel bases $b_1, b_2$ and height $h$.",
      formulaLatex: r`A = \frac{1}{2}(b_1 + b_2)h`
    },
    apply: {
      prompt: "Find the area of a trapezoid with bases $6$ and $10$ and height $5$.",
      answerLatex: r`A = \frac{1}{2}(6 + 10)(5) = 40`,
      numericAnswer: 40
    }
  },
  {
    id: "area_circle",
    name: "Area of a circle",
    unlockedBySkill: "U5.S4",
    recall: {
      prompt: "Area of a circle with radius $r$.",
      formulaLatex: r`A = \pi r^2`
    },
    apply: {
      prompt: "A circle has diameter $8$. Find the coefficient of $\\pi$ in its area.",
      answerLatex: r`r = 4 \implies A = 16\pi\ (\text{coeff } 16)`,
      numericAnswer: 16
    }
  },
  {
    id: "circumference",
    name: "Circumference of a circle",
    unlockedBySkill: "U5.S4",
    recall: {
      prompt: "Circumference of a circle with radius $r$ (or diameter $d$).",
      formulaLatex: r`C = 2\pi r = \pi d`
    },
    apply: {
      prompt: "A circle has radius $9$. Find the coefficient of $\\pi$ in its circumference.",
      answerLatex: r`C = 2\pi(9) = 18\pi\ (\text{coeff } 18)`,
      numericAnswer: 18
    }
  },
  {
    id: "arc_length",
    name: "Arc length of a circle",
    unlockedBySkill: "U5.S4",
    recall: {
      prompt: "Length of an arc cut by central angle $\\theta^\\circ$ on a circle of radius $r$.",
      formulaLatex: r`s = \frac{\theta}{360^\circ}\cdot 2\pi r`
    },
    apply: {
      prompt: "A circle has radius $12$ and central angle $90^\\circ$. Find the coefficient of $\\pi$ in the arc length.",
      answerLatex: r`s = \frac{90}{360}(2\pi \cdot 12) = 6\pi\ (\text{coeff } 6)`,
      numericAnswer: 6
    }
  },
  {
    id: "area_sector",
    name: "Area of a sector",
    unlockedBySkill: "U5.S4",
    recall: {
      prompt: "Area of a sector with central angle $\\theta^\\circ$ and radius $r$.",
      formulaLatex: r`A_{\text{sector}} = \frac{\theta}{360^\circ}\cdot \pi r^2`
    },
    apply: {
      prompt: "A circle has radius $6$ and central angle $120^\\circ$. Find the coefficient of $\\pi$ in the sector area.",
      answerLatex: r`A = \frac{120}{360}(\pi \cdot 6^2) = 12\pi\ (\text{coeff } 12)`,
      numericAnswer: 12
    }
  },
  {
    id: "vol_prism",
    name: "Volume of a prism",
    unlockedBySkill: "U6.S1",
    recall: {
      prompt: "Volume of a prism with base area $B$ and height $h$ (box: $lwh$).",
      formulaLatex: r`V = Bh = lwh`
    },
    apply: {
      prompt: "Find the volume of a rectangular prism measuring $3$ by $4$ by $5$.",
      answerLatex: r`V = 3 \cdot 4 \cdot 5 = 60`,
      numericAnswer: 60
    }
  },
  {
    id: "vol_cylinder",
    name: "Volume of a cylinder",
    unlockedBySkill: "U6.S1",
    recall: {
      prompt: "Volume of a right circular cylinder with radius $r$ and height $h$.",
      formulaLatex: r`V = \pi r^2 h`
    },
    apply: {
      prompt: "A cylinder has radius $3$ and height $5$. Find the coefficient of $\\pi$ in its volume.",
      answerLatex: r`V = \pi(3)^2(5) = 45\pi\ (\text{coeff } 45)`,
      numericAnswer: 45
    }
  },
  {
    id: "vol_cone",
    name: "Volume of a cone",
    unlockedBySkill: "U6.S1",
    recall: {
      prompt: "Volume of a right circular cone with radius $r$ and height $h$.",
      formulaLatex: r`V = \frac{1}{3}\pi r^2 h`
    },
    apply: {
      prompt: "A cone has radius $3$ and height $10$. Find the coefficient of $\\pi$ in its volume.",
      answerLatex: r`V = \frac{1}{3}\pi(3)^2(10) = 30\pi\ (\text{coeff } 30)`,
      numericAnswer: 30
    }
  },
  {
    id: "vol_sphere",
    name: "Volume of a sphere",
    unlockedBySkill: "U6.S1",
    recall: {
      prompt: "Volume of a sphere with radius $r$.",
      formulaLatex: r`V = \frac{4}{3}\pi r^3`
    },
    apply: {
      prompt: "A sphere has radius $3$. Find the coefficient of $\\pi$ in its volume.",
      answerLatex: r`V = \frac{4}{3}\pi(3)^3 = 36\pi\ (\text{coeff } 36)`,
      numericAnswer: 36
    }
  },
  {
    id: "vol_pyramid",
    name: "Volume of a pyramid",
    unlockedBySkill: "U6.S1",
    recall: {
      prompt: "Volume of a pyramid with base area $B$ and height $h$.",
      formulaLatex: r`V = \frac{1}{3}Bh`
    },
    apply: {
      prompt: "A square pyramid has base edge $6$ and height $7$. Find its volume.",
      answerLatex: r`V = \frac{1}{3}(6^2)(7) = 84`,
      numericAnswer: 84
    }
  },
  {
    id: "sa_cylinder",
    name: "Surface area of a cylinder",
    unlockedBySkill: "U6.S1",
    recall: {
      prompt: "Total surface area of a closed right circular cylinder with radius $r$ and height $h$.",
      formulaLatex: r`SA = 2\pi r^2 + 2\pi rh`
    },
    apply: {
      prompt: "A closed cylinder has radius $2$ and height $5$. Find the coefficient of $\\pi$ in its total surface area.",
      answerLatex: r`SA = 2\pi(4) + 2\pi(10) = 28\pi\ (\text{coeff } 28)`,
      numericAnswer: 28
    }
  },
  {
    id: "sa_sphere",
    name: "Surface area of a sphere",
    unlockedBySkill: "U6.S1",
    recall: {
      prompt: "Surface area of a sphere with radius $r$.",
      formulaLatex: r`SA = 4\pi r^2`
    },
    apply: {
      prompt: "A sphere has radius $4$. Find the coefficient of $\\pi$ in its surface area.",
      answerLatex: r`SA = 4\pi(4)^2 = 64\pi\ (\text{coeff } 64)`,
      numericAnswer: 64
    }
  }
];
