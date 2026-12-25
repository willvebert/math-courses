/**
 * More formulas for Prealgebra 4.5 (Literal equations & formulas).
 *
 * Each family has the same kind of steps as one of the original questions. The generator picks a family with the
 * original weights, so the mix is as hard as before. Every wrong answer is a mistake made on that same formula.
 */

/** Plain text to LaTeX: `(x)/y` and `x/(yz)` become fractions, `π` becomes `\pi`. */
function tex(s) {
  return s
    .replace(/\((\d+)\/(\d+)\)/g, "\\frac{$1}{$2}")
    .replace(/\(([^()]+)\)\/\(([^()]+)\)|\(([^()]+)\)\/([\wπ]+)|([\wπ]+)\/\(([^()]+)\)|([\wπ]+)\/([\wπ]+)/g, (_, a, b, c, d, e, f, g, h) => `\\frac{${a || c || e || g}}{${b || d || f || h}}`)
    .replace(/π(?=[a-zA-Z])/g, "\\pi ")
    .replace(/π/g, "\\pi");
}

function item(id, name, promptLatex, target, answer, hints, steps, wrong) {
  const letters = promptLatex.replace(/\\[a-z]+/g, "").match(/[a-zA-Z]/g);
  return {
    id,
    promptText: `Solve the ${name} for ${target}:`,
    promptLatex,
    targetVar: target,
    variables: [...new Set(letters)],
    canonical: `${target} = ${answer}`,
    latex: `${target} = ${tex(answer)}`,
    hints: [`Hint 1 (First Move): ${hints[0]}`, `Hint 2 (Halfway Checkpoint): ${hints[1]}`],
    steps: steps.map(([latex, annotation]) => ({ latex: tex(latex), annotation })),
    distractors: wrong.map(([value, misconceptionTag, feedback]) => ({ label: `${target} = ${value}`, latex: `${target} = ${tex(value)}`, misconceptionTag, feedback }))
  };
}

/** `Y = (product)`, one move: divide by everything that multiplies the target. */
function product(id, name, Y, right, target, others) {
  const bottom = others.length > 1 ? `(${others})` : others;
  return item(
    id, name, `${Y} = ${tex(right)}`, target, `${Y}/${bottom}`,
    [`${others} is multiplied by ${target}; use the inverse operation.`, `Divide both sides by ${others}.`],
    [
      [`${Y}/${bottom} = ${right}/${bottom}`, `Divide both sides by ${others}.`],
      [`${target} = ${Y}/${bottom}`, `On the right, ${others} divided by ${others} is 1, so only ${target} is left.`]
    ],
    [
      [`${others}/${Y}`, "literal_wrong_inverse", `Divide ${Y} by ${others}, not ${others} by ${Y}.`],
      [`${Y} - ${others}`, "literal_wrong_inverse", `${others} and ${target} are multiplied, so divide rather than subtract.`],
      [`${others}${Y}`, "literal_wrong_inverse", `Divide by ${others} instead of multiplying by it.`]
    ]
  );
}

/** `Y = (1/n)(product)`: multiply by n, then divide. */
function unitFraction(id, name, Y, n, right, target, other) {
  return item(
    id, name, `${Y} = \\frac{1}{${n}}${right}`, target, `(${n}${Y})/${other}`,
    [`Multiply both sides by ${n} to clear the 1/${n}.`, `${n}${Y} = ${right}; now divide both sides by ${other}.`],
    [[`${n}${Y} = ${right}`, `Multiply both sides by ${n}.`], [`${target} = (${n}${Y})/${other}`, `Divide both sides by ${other}.`]],
    [
      [`${Y}/(${n}${other})`, "literal_wrong_inverse", `Multiply by ${n} to clear 1/${n}, rather than dividing by ${n}.`],
      [`${n}${Y} - ${other}`, "literal_wrong_inverse", `Divide by ${other} since ${other} is multiplied by ${target}.`],
      [`${other}/(${n}${Y})`, "literal_wrong_inverse", `Keep ${n}${Y} in the numerator and divide by ${other}.`]
    ]
  );
}

/** `Y = U + k(target)`: subtract U, then divide everything by k. */
function twoTerms(id, name, Y, right, U, k, target) {
  return item(
    id, name, `${Y} = ${right}`, target, `(${Y} - ${U})/${k}`,
    [`Subtract ${U} from both sides.`, `${Y} - ${U} = ${k}${target}; divide the entire left side by ${k}.`],
    [[`${Y} - ${U} = ${k}${target}`, `Subtract ${U} from both sides.`], [`${target} = (${Y} - ${U})/${k}`, `Divide both sides by ${k}.`]],
    [
      [`${Y}/${k} - ${U}`, "literal_partial_divide", `Divide both ${Y} and -${U} by ${k}.`],
      [`(${Y} + ${U})/${k}`, "literal_sign_flip", `Subtract ${U} from ${Y} rather than adding.`],
      [`${k}(${Y} - ${U})`, "literal_wrong_inverse", `Divide by ${k} instead of multiplying by it.`]
    ]
  );
}

/** `ax + by = c`, or with a minus sign when `sign` is "-". */
function standardForm(formula, target, k, other, C, sign) {
  const [op, wrongOp, verb, link] = sign === "-" ? ["+", "-", "Add", "to"] : ["-", "+", "Subtract", "from"];
  return item(
    "std_linear", "literal equation", formula, target, `(${C} ${op} ${other})/${k}`,
    [`${verb} ${other} ${link} both sides to isolate the ${k}${target} term.`, `${k}${target} = ${C} ${op} ${other}; divide the entire right side by ${k}.`],
    [[`${k}${target} = ${C} ${op} ${other}`, `${verb} ${other} ${link} both sides.`], [`${target} = (${C} ${op} ${other})/${k}`, `Divide both sides by ${k}.`]],
    [
      [`${C}/${k} ${op} ${other}`, "literal_partial_divide", `Divide EVERY term on the right side by ${k}, not just ${C}.`],
      [`(${C} ${wrongOp} ${other})/${k}`, "literal_sign_flip", `${verb} ${other} ${link} both sides, so it becomes ${op === "-" ? "negative" : "positive"} on the right.`],
      [`${k}(${C} ${op} ${other})`, "literal_wrong_inverse", `Undo multiplication by ${k} with division, not multiplication.`]
    ]
  );
}

/** Two inverse steps in the other order: clear the fraction first, then add or subtract. */
const reversed = [
  item(
    "temp_fc", "temperature formula", "F = \\frac{9}{5}C + 32", "C", "(5/9)(F - 32)",
    ["Subtract 32 from both sides first.", "F - 32 = (9/5)C; now multiply both sides by the reciprocal 5/9."],
    [["F - 32 = (9/5)C", "Subtract 32 from both sides."], ["C = (5/9)(F - 32)", "Multiply both sides by 5/9."]],
    [
      ["(5/9)F - 32", "literal_partial_divide", "Multiply the whole side F - 32 by 5/9, not just F."],
      ["(9/5)(F - 32)", "literal_wrong_inverse", "Multiply by the reciprocal 5/9, not 9/5."],
      ["(5/9)(F + 32)", "literal_sign_flip", "Subtract 32 to undo + 32."]
    ]
  ),
  ...[["a", "b"], ["b", "a"]].map(([target, other]) =>
    item(
      "average", "average formula", "A = \\frac{a + b}{2}", target, `2A - ${other}`,
      ["Multiply both sides by 2 to clear the fraction.", `2A = a + b; now subtract ${other} from both sides.`],
      [["2A = a + b", "Multiply both sides by 2."], [`${target} = 2A - ${other}`, `Subtract ${other} from both sides.`]],
      [
        [`A/2 - ${other}`, "literal_wrong_inverse", "Multiply by 2 to undo dividing by 2."],
        [`2A + ${other}`, "literal_sign_flip", `Subtract ${other} from both sides rather than adding it.`],
        [`2(A - ${other})`, "literal_partial_divide", `Clear the 2 before subtracting ${other}.`]
      ]
    )
  ),
  item(
    "slope_y", "slope formula", "m = \\frac{y - b}{x}", "y", "mx + b",
    ["Multiply both sides by x to clear the fraction.", "mx = y - b; now add b to both sides."],
    [["mx = y - b", "Multiply both sides by x."], ["y = mx + b", "Add b to both sides."]],
    [
      ["m/x + b", "literal_wrong_inverse", "Multiply by x to undo dividing by x."],
      ["mx - b", "literal_sign_flip", "Add b to undo - b."],
      ["m(x + b)", "literal_partial_divide", "Clear the x before adding b, so m multiplies only x."]
    ]
  ),
  item(
    "standard_score", "standard score formula", "z = \\frac{x - m}{s}", "x", "sz + m",
    ["Multiply both sides by s to clear the fraction.", "sz = x - m; now add m to both sides."],
    [["sz = x - m", "Multiply both sides by s."], ["x = sz + m", "Add m to both sides."]],
    [
      ["z/s + m", "literal_wrong_inverse", "Multiply by s to undo dividing by s."],
      ["sz - m", "literal_sign_flip", "Add m to undo - m."],
      ["s(z + m)", "literal_partial_divide", "Clear the s before adding m, so s multiplies only z."]
    ]
  )
];

export const LITERAL_FAMILIES = {
  std_linear: [
    standardForm("Ax + By = C", "x", "A", "By", "C"),
    standardForm("px + qy = r", "y", "q", "px", "r"),
    standardForm("px + qy = r", "x", "p", "qy", "r"),
    standardForm("mx + ny = k", "y", "n", "mx", "k"),
    standardForm("mx + ny = k", "x", "m", "ny", "k"),
    standardForm("ax - by = c", "x", "a", "by", "c", "-"),
    standardForm("px - qy = r", "x", "p", "qy", "r", "-"),
    standardForm("ny - mx = k", "y", "n", "mx", "k", "-")
  ],
  dist_rate: [
    product("dist_rate", "distance formula", "d", "rt", "r", "t"),
    product("force", "force formula", "F", "ma", "a", "m"),
    product("force", "force formula", "F", "ma", "m", "a"),
    product("work", "work formula", "W", "Fd", "d", "F"),
    product("work", "work formula", "W", "Fd", "F", "d"),
    product("circuit", "voltage formula", "V", "IR", "R", "I"),
    product("circuit", "voltage formula", "V", "IR", "I", "R"),
    product("rect_area", "rectangle area formula", "A", "lw", "w", "l"),
    product("circumference", "circumference formula", "C", "πd", "d", "π")
  ],
  interest: [
    product("interest", "simple interest formula", "I", "Prt", "t", "Pr"),
    product("interest", "simple interest formula", "I", "Prt", "P", "rt"),
    product("box_volume", "box volume formula", "V", "lwh", "h", "lw"),
    product("box_volume", "box volume formula", "V", "lwh", "w", "lh"),
    product("circumference", "circumference formula", "C", "2πr", "r", "2π")
  ],
  tri_area: [
    unitFraction("tri_area", "triangle area formula", "A", 2, "bh", "b", "h"),
    unitFraction("pyramid", "pyramid volume formula", "V", 3, "Bh", "h", "B"),
    unitFraction("pyramid", "pyramid volume formula", "V", 3, "Bh", "B", "h"),
    unitFraction("kite_area", "kite area formula", "A", 2, "pq", "q", "p"),
    unitFraction("kite_area", "kite area formula", "A", 2, "pq", "p", "q")
  ],
  rect_perim: [
    twoTerms("rect_perim", "perimeter formula", "P", "2l + 2w", "2w", "2", "l"),
    twoTerms("kite_perim", "kite perimeter formula", "P", "2a + 2b", "2a", "2", "b"),
    twoTerms("isosceles", "isosceles triangle perimeter formula", "P", "2a + b", "b", "2", "a"),
    twoTerms("prism_area", "prism surface area formula", "S", "2B + Ph", "2B", "P", "h"),
    twoTerms("slope_int", "slope-intercept equation", "y", "mx + b", "b", "m", "x"),
    twoTerms("speed", "speed formula", "v", "u + at", "u", "a", "t")
  ],
  temp_cf: reversed
};
