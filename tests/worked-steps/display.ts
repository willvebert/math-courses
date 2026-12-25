import type { ProblemObject } from "@vdm/contracts";

/** Math left half-written, or wording slips, that students should never see. */
const UNFINISHED: ReadonlyArray<[name: string, pattern: RegExp]> = [
  ["a written coefficient of 1 (1x, -1x)", /(?<![\d.\w}/^{,)])-?1(?:[a-zA-Z](?![a-zA-Z])|\\sqrt)/],
  ["1 times a substituted value (1(3), -1(3))", /(?<![\d.\w}/^{)=]|[·×] |\\cdot )-?1\((?!\/)/],
  ["a term plus or minus zero (x + 0)", /[a-zA-Z)] [+\-] 0(?![\d.])(?!.*(?:Residual|\\hat))/],
  ["two signs in a row (3 - -3)", /[+\-−] ?[-−] ?(?=[\d.a-z\\])/],
  ["a positive number in parentheses after a sign (4 - (13))", /(?<=[\w)}] [+\-] )\(\d+\)(?!\^|\()/],
  ["a repeated value (3 = 3)", /= (-?[\d.]+|\\frac\{\d+\}\{\d+\}) = \1(?![\w.}/^])/],
  ["a number over 1 (4/1)", /(?<![\d.\w)])\d+\/1(?!\d)/],
  ["a numbered root or ordinal slip (3-th, 2th)", /\d\$?-th|(?<!1)[123]th\b/],
  ["the wrong article (a open, a 8)", /\ba (?:open|integer|8|11|18|8\d|even|odd|equation|expression|outlier|inequality)\b/],
  ["a fraction coefficient that reads two ways (1/3x)", /(?<!\()\b\d+\/\d+[a-zA-Z](?![a-zA-Z])/],
  ["a doubled hint label", /^Hint \d/],
  ["an unfilled value", /NaN|\bnull\b|\[object/],
  ["a stray double space", /\S {2,}\S/]
];

/** Teaching text that uses one of these forms on purpose. */
const ON_PURPOSE = /100% of p \(1p\)|\(m \\cdot|10\^\{?1\}?/;

export function unfinishedMath(p: ProblemObject): string[] {
  const texts = [
    p.promptText,
    p.promptLatex ?? "",
    ...p.hints,
    ...p.steps.flatMap((s) => [s.annotation, s.latex ?? ""]),
    ...p.misconceptions.map((m) => m.feedback),
    ...(p.choices ?? []).flatMap((c) => [c.label, c.feedback])
  ];
  return texts.flatMap((t) => (ON_PURPOSE.test(t) ? [] : UNFINISHED.filter(([, re]) => re.test(t)).map(([name]) => `${p.id} ${name}: ${t}`)));
}
