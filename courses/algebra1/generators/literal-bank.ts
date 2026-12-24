/**
 * Question bank for Algebra 1 1.5 (Literal Equations & Formula Rearrangement).
 *
 * Six families, one per kind of rearranging. A question picks a family first, so adding formulas never changes how
 * hard the mix is. Every formula lists wrong answers that come from a mistake on that same formula.
 */
export interface FormulaItem {
  prompt: string;
  formulaLatex: string;
  target: string;
  vars: string[];
  canon: string;
  ansLatex: string;
  distractors: Array<{ latex: string; feedback: string }>;
  steps: Array<{ latex: string; annotation: string }>;
}

const r = String.raw;
/** LaTeX to the plain form the grader reads: `\frac{a}{b}` to `(a)/(b)`, `\pi` to `pi`, products written with `*`. */
export function plainMath(latex: string): string {
  let s = latex.replace(/\\pi ?/g, "π");
  while (/\\frac/.test(s)) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  // Two factors side by side: a letter, number, π or closing bracket followed by a letter, π or opening bracket.
  return s.replace(/(?<=[a-zA-Z0-9π)])(?=[a-zA-Zπ(])/g, "*").replace(/π/g, "pi");
}

const finish = (
  what: string,
  formulaLatex: string,
  target: string,
  answer: string,
  wrong: Array<[latex: string, feedback: string]>,
  steps: Array<[latex: string, annotation: string]>,
  assume = ""
): FormulaItem => ({
  prompt: `Solve ${what ? `${what} ` : ""}$${formulaLatex}$ for $${target}$${assume ? ` (assume $${assume} \\neq 0$)` : ""}.`,
  formulaLatex,
  target,
  vars: [...new Set(formulaLatex.replace(/\\[a-z]+/g, "").match(/[a-zA-Z]/g))],
  canon: `${target} = ${plainMath(answer)}`,
  ansLatex: `${target} = ${answer}`,
  distractors: wrong.map(([latex, feedback]) => ({ latex: `${target} = ${latex}`, feedback })),
  steps: steps.map(([latex, annotation]) => ({ latex, annotation }))
});

/** `Y = (1/n)pt`: clear the fraction, then divide. */
function unitFraction(what: string, Y: string, n: number, product: string, other: string, target: string): FormulaItem {
  return finish(
    what,
    r`${Y} = \frac{1}{${n}}${product}`,
    target,
    r`\frac{${n}${Y}}{${other}}`,
    [
      [r`\frac{${Y}}{${n}${other}}`, r`Clearing $\frac{1}{${n}}$ multiplies both sides by $${n}$, rather than dividing by $${n}$.`],
      [`${n}${Y} - ${other}`, `$${other}$ multiplies $${target}$, so undo it by dividing by $${other}$, not subtracting.`],
      [r`\frac{${n}${other}}{${Y}}`, `Divide $${n}${Y}$ by $${other}$, not $${n}${other}$ by $${Y}$.`]
    ],
    [
      [`${n}${Y} = ${product}`, `Multiply both sides by $${n}$ to clear the fraction.`],
      [r`${target} = \frac{${n}${Y}}{${other}}`, `Divide both sides by $${other}$ to isolate $${target}$.`]
    ]
  );
}

/** `Y = U + kt` in either order: subtract the term without `t`, then divide the whole side by `k`. */
function twoTerms(what: string, Y: string, sum: string, U: string, k: string, target: string, assume = ""): FormulaItem {
  return finish(
    what,
    `${Y} = ${sum}`,
    target,
    r`\frac{${Y} - ${U}}{${k}}`,
    [
      [r`\frac{${Y}}{${k}} - ${U}`, `When dividing by $${k}$, divide BOTH $${Y}$ and $-${U}$ by $${k}$.`],
      [r`\frac{${Y} + ${U}}{${k}}`, `Subtract $${U}$ from both sides rather than adding it.`],
      [`${k}(${Y} - ${U})`, `$${k}$ multiplies $${target}$, so divide by $${k}$ instead of multiplying by it.`]
    ],
    [
      [`${Y} - ${U} = ${k}${target}`, `Subtract $${U}$ from both sides.`],
      [r`${target} = \frac{${Y} - ${U}}{${k}}`, `Divide the entire left side by $${k}$.`]
    ],
    assume
  );
}

/** The target is in more than one term: factor it out, then divide by the whole bracket. */
function factorOut(what: string, formula: string, target: string, Y: string, bracket: string, split: string, first?: [string, string]): FormulaItem {
  return finish(
    what,
    formula,
    target,
    r`\frac{${Y}}{${bracket}}`,
    [
      [split, `Factor $${target}$ out first: $${target}(${bracket}) = ${Y}$, then divide by the whole bracket $(${bracket})$.`],
      [`${Y} - (${bracket})`, `$(${bracket})$ multiplies $${target}$, so divide by $(${bracket})$ instead of subtracting.`],
      [r`\frac{${bracket}}{${Y}}`, `Divide $${Y}$ by $(${bracket})$, not $(${bracket})$ by $${Y}$.`]
    ],
    [
      ...(first ? [first] : []),
      [`${target}(${bracket}) = ${Y}`, `Factor out the target variable $${target}$ from every term that has it.`],
      [r`${target} = \frac{${Y}}{${bracket}}`, `Divide both sides by $(${bracket})$.`]
    ],
    bracket
  );
}

/** `Y = N/(denominator)` with the target in the denominator. */
function inDenominator(what: string, Y: string, N: string, target: string, other: string, kind: "u + t" | "u - t" | "t - u", denominator: string): FormulaItem {
  const q = r`\frac{${N}}{${Y}}`;
  const [answer, wrong, last]: [string, Array<[string, string]>, string] =
    kind === "u + t"
      ? [
          `${q} - ${other}`,
          [
            [`${other} - ${q}`, `Subtract $${other}$ from $${q}$, not $${q}$ from $${other}$.`],
            [`${N}${Y} - ${other}`, `Divide $${N}$ by $${Y}$, do not multiply.`],
            [`${q} + ${other}`, `Undo $+ ${other}$ by subtracting $${other}$.`]
          ],
          `Subtract $${other}$ from both sides.`
        ]
      : kind === "u - t"
        ? [
            `${other} - ${q}`,
            [
              [`${q} - ${other}`, `Check the minus sign on $${target}$: from $${denominator} = ${q}$, $${target}$ is $${other} - ${q}$.`],
              [`${other} - ${N}${Y}`, `Divide $${N}$ by $${Y}$, do not multiply.`],
              [`${other} + ${q}`, `Subtract $${q}$ from $${other}$, not add.`]
            ],
            `Add $${target}$ and subtract $${q}$ to isolate $${target}$.`
          ]
        : [
            `${other} + ${q}`,
            [
              [`${q} - ${other}`, `Undo $- ${other}$ by adding $${other}$.`],
              [`${other} + ${N}${Y}`, `Divide $${N}$ by $${Y}$, do not multiply.`],
              [`${other} - ${q}`, `From $${denominator} = ${q}$, add $${other}$ to both sides. The fraction keeps its positive sign.`]
            ],
            `Add $${other}$ to both sides.`
          ];
  return finish(
    what,
    r`${Y} = \frac{${N}}{${denominator}}`,
    target,
    answer,
    wrong,
    [
      [`${Y}(${denominator}) = ${N}`, `Multiply both sides by $(${denominator})$.`],
      [`${denominator} = ${q}`, `Divide both sides by $${Y}$.`],
      [`${target} = ${answer}`, last]
    ],
    Y
  );
}

/** `ax + by = c` and its sign variations: move the other term, then divide. `moved` is the right side after moving. */
function standardForm(formula: string, target: string, k: string, c: string, other: string, sign: "+" | "-"): FormulaItem {
  // sign is how `other` appears in the formula; it changes sign when it moves.
  const moved = sign === "+" ? `${c} - ${other}` : `${c} + ${other}`;
  const unmoved = sign === "+" ? `${c} + ${other}` : `${c} - ${other}`;
  const verb = sign === "+" ? "Subtract" : "Add";
  const partial = sign === "+" ? "-" : "+";
  const flipped = sign === "+" ? `${other} - ${c}` : `-${c} - ${other}`;
  return finish(
    "",
    formula,
    target,
    r`\frac{${moved}}{${k}}`,
    [
      [r`\frac{${unmoved}}{${k}}`, `${verb} $${other}$ ${sign === "+" ? "from" : "to"} both sides when moving it across the equals sign.`],
      [r`\frac{${c}}{${k}} ${partial} ${other}`, `Divide BOTH $${c}$ and $${partial === "-" ? "-" : ""}${other}$ by $${k}$.`],
      [r`\frac{${flipped}}{${k}}`, `Keep $${c}$ positive on the right side.`]
    ],
    [
      [`${k}${target} = ${moved}`, `${verb} $${other}$ ${sign === "+" ? "from" : "to"} both sides.`],
      [r`${target} = \frac{${moved}}{${k}}`, `Divide the entire right side by $${k}$.`]
    ],
    k
  );
}

/** The new formulas, grouped by kind of rearranging. The original question of each kind is added in `u1-u2.ts`. */
export const LITERAL_FAMILIES = {
  unitFraction: [
    unitFraction("the triangle area formula", "A", 2, "bh", "h", "b"),
    unitFraction("the pyramid volume formula", "V", 3, "Bh", "B", "h"),
    unitFraction("the pyramid volume formula", "V", 3, "Bh", "h", "B"),
    unitFraction("the motion energy formula", "K", 2, "mv^2", "v^2", "m"),
    unitFraction("the kite area formula", "A", 2, "pq", "p", "q"),
    unitFraction("the regular polygon area formula", "A", 2, "ap", "p", "a"),
    unitFraction("the falling distance formula", "d", 2, "gt^2", "t^2", "g")
  ],
  twoTerms: [
    twoTerms("the perimeter formula", "P", "2l + 2w", "2w", "2", "l"),
    twoTerms("the kite perimeter formula", "P", "2a + 2b", "2a", "2", "b"),
    twoTerms("the isosceles triangle perimeter formula", "P", "2a + b", "b", "2", "a"),
    twoTerms("the prism surface area formula", "S", "2B + Ph", "2B", "P", "h"),
    twoTerms("the prism surface area formula", "S", "2B + Ph", "Ph", "2", "B"),
    twoTerms("the cone surface area formula", "S", r`\pi r^2 + \pi rl`, r`\pi r^2`, r`\pi r`, "l"),
    twoTerms("the cylinder surface area formula", "S", r`2\pi r^2 + 2\pi rh`, r`2\pi r^2`, r`2\pi r`, "h")
  ],
  linear: [
    finish(
      "the temperature formula",
      r`C = \frac{5}{9}(F - 32)`,
      "F",
      r`\frac{9}{5}C + 32`,
      [
        [r`\frac{5}{9}C + 32`, r`Multiply by the reciprocal $\frac{9}{5}$, not $\frac{5}{9}$.`],
        [r`\frac{9}{5}(C + 32)`, r`Clear $\frac{5}{9}$ BEFORE adding $32$, so only $C$ is multiplied by $\frac{9}{5}$.`],
        [r`\frac{9}{5}C - 32`, r`Undo $- 32$ by adding $32$.`]
      ],
      [
        [r`\frac{9}{5}C = F - 32`, r`Multiply both sides by the reciprocal $\frac{9}{5}$.`],
        [r`F = \frac{9}{5}C + 32`, "Add $32$ to both sides."]
      ]
    ),
    twoTerms("the slope-intercept equation", "y", "mx + b", "b", "m", "x", "m"),
    twoTerms("the slope-intercept equation", "y", "mx + b", "b", "x", "m", "x"),
    twoTerms("the speed formula", "v", "u + at", "u", "a", "t"),
    twoTerms("the speed formula", "v", "u + at", "u", "t", "a"),
    twoTerms("the account balance formula", "A", "P + Prt", "P", "Pr", "t"),
    twoTerms("the account balance formula", "A", "P + Prt", "P", "Pt", "r")
  ],
  factorOut: [
    factorOut("the literal equation", "px - qx = r", "x", "r", "p - q", r`\frac{r}{p} - \frac{r}{q}`),
    factorOut("the literal equation", "ax = bx + c", "x", "c", "a - b", r`\frac{c}{a} - \frac{c}{b}`, ["ax - bx = c", "Subtract $bx$ from both sides so every $x$-term is on one side."]),
    factorOut("the literal equation", "mx + nx = k", "x", "k", "m + n", r`\frac{k}{m} + \frac{k}{n}`),
    factorOut("the literal equation", "ax + bx + cx = d", "x", "d", "a + b + c", r`\frac{d}{a} + \frac{d}{b} + \frac{d}{c}`),
    factorOut("the literal equation", "ax - x = b", "x", "b", "a - 1", r`\frac{b}{a} - b`),
    factorOut("the sales tax formula", "T = p + pr", "p", "T", "1 + r", r`T + \frac{T}{r}`),
    factorOut("the account balance formula", "A = P + Prt", "P", "A", "1 + rt", r`A + \frac{A}{rt}`)
  ],
  inDenominator: [
    inDenominator("the selling price formula", "P", "c", "m", "1", "u - t", "1 - m"),
    inDenominator("", "y", "a", "x", "b", "u + t", "b + x"),
    inDenominator("", "y", "a", "x", "b", "u - t", "b - x"),
    inDenominator("", "y", "k", "x", "h", "t - u", "x - h"),
    inDenominator("the circuit formula", "I", "V", "r", "R", "u + t", "R + r"),
    inDenominator("the circuit formula", "I", "V", "R", "r", "u + t", "R + r"),
    inDenominator("", "w", "m", "n", "p", "t - u", "n - p")
  ],
  standardForm: [
    standardForm("Ax + By = C", "x", "A", "C", "By", "+"),
    standardForm("Ax - By = C", "x", "A", "C", "By", "-"),
    standardForm("px + qy = r", "y", "q", "r", "px", "+"),
    standardForm("mx + ny = k", "x", "m", "k", "ny", "+"),
    standardForm("by - ax = c", "y", "b", "c", "ax", "-"),
    standardForm("px - qy = r", "x", "p", "r", "qy", "-"),
    standardForm("ay + bz = d", "z", "b", "d", "ay", "+")
  ]
} satisfies Record<string, FormulaItem[]>;
