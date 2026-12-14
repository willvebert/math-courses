/**
 * Vebert Does Math — Digital SAT Math 7-Part Lessons: Units 7–9 (14 Skills: U7.S1–U9.S4)
 * File: courses/sat-math/lessons-u7-u9.js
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

  // ==================== UNIT 7 (5 Skills) ====================

  def("U7.S1", "U7", "Mean, Median, Range & Desmos List/Frequency Stats (repeat & Missing-Value ~)", {
    microLabId: "U7.M1",
    hasWordScaffold: true,
    prereqs: ["U0.S6"],
    whyItMatters: "Mean, median, frequency tables, dot plots, and missing-value mean problems appear on virtually every SAT module in Problem-Solving & Data Analysis. Knowing Desmos's `repeat(V, F)` and `mean([..., x1]) ~ M` turns tedious manual counting into a 10-second exact answer.",
    intuition: "The mean is total sum divided by count ($\\text{Sum} = \\text{Mean} \\times n$), so whenever a prompt gives the mean of 5 numbers and hides one value $x$, multiply the mean by 5 first and subtract the 4 known values. On frequency tables, every value repeats according to its frequency—never take the median of just the 4 row labels! In Bluebook Desmos (Hack H12), `D = repeat(V, F)` builds the full data list automatically for `mean(D)` and `median(D)`, and `mean([12, 15, 19, x1]) ~ 16` solves missing values in one line.",
    keyRule: "$\\text{Sum} = \\text{Mean} \\times n$; for frequency tables include every count via Desmos `D = repeat(V, F)` -> `mean(D)`, `median(D)`; missing value -> `mean([..., x1]) ~ M`.",
    steps: [
      "For missing-value mean problems, compute Total Sum $= \\text{Mean} \\times \\text{Count}$, then subtract the known numbers.",
      "For frequency tables or dot plots, find total count $N$ and locate the middle position $(N+1)/2$ (never ignore frequencies).",
      "Desmos Hack H12: type `D = repeat([vals], [freqs])`, then `mean(D)` or `median(D)`.",
      "For a missing value in Desmos, type `mean([v1, v2, v3, v4, x1]) ~ targetMean` directly."
    ],
    examples: [
      {
        title: "Worked Example 1: Missing-Value Mean",
        mode: "annotated",
        prompt: "The mean of $14, 16, 19, 21$, and $x$ is $18$. What is $x$?",
        promptLatex: "\\text{Sum} = 5(18) = 90",
        steps: [
          { latex: "x = 90 - (14 + 16 + 19 + 21) = 90 - 70 = 20", annotation: "Desmos 1-liner: mean([14, 16, 19, 21, x1]) ~ 18 -> x1 = 20." }
        ]
      },
      {
        title: "Worked Example 2: Frequency-Table Median",
        mode: "predict",
        prompt: "Values $10, 12, 14$ have frequencies $2, 5, 2$ ($N = 9$). What is the median?",
        promptLatex: "",
        steps: [
          { latex: "D = \\text{repeat}([10, 12, 14], [2, 5, 2])", annotation: "Set up the key equation or rule first." },
          { latex: "12", annotation: "The 5th ordered value falls inside the 12-group (positions 3 through 7)." }
        ]
      }
    ],
    traps: [{ text: "Finding the median of the distinct table labels while ignoring frequencies, or forgetting to sort values before taking the median.", numericProof: "10(×5), 20(×1), 30(×1) has median 10, not 20" }],
    refresherCard: { title: "Mean, Median & Desmos Stats", bullets: ["Sum = Mean × Count (fast missing-value setup).", "Desmos Hack H12: D = repeat(V, F) -> mean(D), median(D).", "Missing value in Desmos: mean([..., x1]) ~ target."] }
  });

  def("U7.S2", "U7", "Standard Deviation Comparison, Box Plots, Histograms & Outliers", {
    microLabId: "U7.M2",
    prereqs: ["U7.S1"],
    whyItMatters: "College Board rarely asks you to compute standard deviation by hand—instead, it asks you to compare two data sets visually or after adding a constant $+k$ or an extreme outlier. Knowing two conceptual laws earns instant 10-second points.",
    intuition: "Standard deviation measures how far data points spread out from their mean: points clustered tightly near the center have a SMALLER standard deviation, while points pushed toward the outer edges have a LARGER standard deviation (even with identical means and ranges!). Two SAT favorites: (1) adding a constant $+k$ to every value shifts the mean and median by $+k$ but leaves standard deviation and range completely UNCHANGED; (2) adding one extreme outlier pulls the mean and SD strongly while the median barely moves. On **Box Plots**, read the 5-number summary (Min, $Q_1$, Median, $Q_3$, Max) and $\\text{IQR} = Q_3 - Q_1$ (each section holds $25\\%$ of the data — you CANNOT read exact mean or SD from a box plot!). On **Histograms**, sum bar heights to find total $n$, then locate the $(n+1)/2$-th value's bin for the median.",
    keyRule: "Adding $+k$ shifts mean/median by $+k$ (**SD & range unchanged**); outliers pull mean/SD while **median resists**; Box Plots show **5-number summary & IQR** (not exact mean/SD); Histogram median = bin holding the $(n+1)/2$-th item.",
    steps: [
      "Check if Data Set B is created by adding a constant $+k$ to Set A -> mean/median shift by $+k$, SD stays identical.",
      "Check if an extreme outlier is added -> mean and SD jump noticeably, while median stays resistant.",
      "For Box Plots, read Min, $Q_1$, Median, $Q_3$, Max and $\\text{IQR} = Q_3 - Q_1$ (reject choices claiming exact mean/SD from a box plot).",
      "For Histograms, add bar frequencies to find $n$, locate the middle rank $(n+1)/2$ to identify the median bin, or compare spread visually."
    ],
    examples: [
      {
        title: "Worked Example 1: Constant Shift & Box Plot IQR",
        mode: "annotated",
        prompt: "Data set A has $Q_1 = 22$, Median $= 30$, $Q_3 = 40$. Data set B adds $15$ to every value in A. Find Set B's Median, IQR, and compare SDs.",
        promptLatex: "\\text{Med}_B = 30 + 15 = 45,\\quad \\text{IQR}_B = 40 - 22 = 18,\\quad s_B = s_A",
        steps: [
          { latex: "\\text{Median} = 45,\\; \\text{IQR} = 18,\\; \\text{SD unchanged}", annotation: "Shifting every point by +15 moves center by +15 but preserves IQR, range, and SD." }
        ]
      },
      {
        title: "Worked Example 2: Adding an Outlier & Histogram Median",
        mode: "predict",
        prompt: "Adding $110$ to $[12, 14, 15, 15, 16, 18]$ changes which center measure far more: mean or median?",
        promptLatex: "",
        steps: [
          { latex: "\\text{Median stays } 15;\\; \\text{Mean jumps } 15 \\to 28.6", annotation: "Compute both centers before and after adding 110." },
          { latex: "\\text{Mean changes far more; median stays } 15", annotation: "The median depends only on middle position, not extreme values." }
        ]
      }
    ],
    traps: [{ text: "Thinking adding $+k$ increases SD, thinking an outlier moves the median as much as the mean, or claiming you can read the exact mean from a box plot.", numericProof: "SD([1,2,3]) = SD([11,12,13]) = 1" }],
    refresherCard: { title: "Spread, Box Plots & Histograms Card", bullets: ["Add +k to all values -> Mean/Median +k, SD, IQR & Range UNCHANGED.", "Box Plot: Min, Q1, Med, Q3, Max; IQR = Q3 - Q1 (cannot read exact mean/SD).", "Histogram median: sum frequencies to get n, find the (n+1)/2-th item's bin."] }
  });

  def("U7.S3", "U7", "Two-Variable Scatterplots, Best-Fit Models & Residuals", {
    contrastCard: { leftTitle: "Actual vs. Predicted", leftBody: "Actual y = the plotted DOT; Predicted ŷ = the value on the LINE OF BEST FIT at that x.", rightTitle: "Residual Sign (Actual - Predicted)", rightBody: "Dot ABOVE the line -> positive residual. Dot BELOW the line -> negative residual. Never compute Predicted - Actual!" },
    hasWordScaffold: true,
    prereqs: ["U1.S3", "U0.S5"],
    whyItMatters: "Scatterplots paired with a line of best fit appear consistently in Problem-Solving & Data Analysis on both modules, asking you to read predicted values, count dots above or below the model, or compute an exact residual without reversing the sign.",
    intuition: "A line of best fit $\\hat{y} = mx + b$ predicts what $y$ SHOULD be for a given $x$, while each plotted dot $(x, y)$ records what ACTUALLY happened. The residual is always the vertical error **Actual minus Predicted** ($y - \\hat{y}$)—positive when the dot sits above the line and negative when it sits below. If a prompt gives table points and asks for the best-fit equation, run `y1 ~ m*x1 + b` in Desmos (Hack H5).",
    keyRule: "$\\text{Residual} = \\text{Actual } y - \\text{Predicted } \\hat{y}$ (dot above line = positive; dot below line = negative).",
    steps: [
      "Plug the data point's $x$-value into the line-of-best-fit equation to find the predicted value $\\hat{y}$.",
      "Subtract strictly in order: $\\text{Residual} = y_{\\text{actual}} - \\hat{y}_{\\text{predicted}}$.",
      "Check the sign visually: dot above the line MUST give a positive residual.",
      "If asked to count points where actual > predicted, count only dots strictly above the line."
    ],
    examples: [
      {
        title: "Worked Example 1: Computing a Residual",
        mode: "annotated",
        prompt: "Line of best fit: $\\hat{y} = 3x + 5$. A data point is $(4, 14)$. What is its residual?",
        promptLatex: "\\hat{y} = 3(4) + 5 = 17",
        steps: [
          { latex: "\\text{Residual} = 14 - 17 = -3", annotation: "Actual (14) minus Predicted (17) = -3 (dot sits 3 units below the line)." }
        ]
      },
      {
        title: "Worked Example 2: Positive Residual Check",
        mode: "predict",
        prompt: "If a dot $(5, 24)$ sits above $\\hat{y} = 4x + 1$, is its residual positive or negative?",
        promptLatex: "",
        steps: [
          { latex: "24 - (4(5) + 1) = 24 - 21", annotation: "Set up the key equation or rule first." },
          { latex: "+3\\text{ (positive)}", annotation: "Actual 24 > Predicted 21 -> positive residual." }
        ]
      }
    ],
    traps: [{ text: "Computing Predicted minus Actual ($17 - 14 = +3$) instead of Actual minus Predicted ($-3$).", numericProof: "14 - 17 = -3 != +3" }],
    refresherCard: { title: "Scatterplots & Residuals Card", bullets: ["Residual = Actual y - Predicted ŷ (NEVER reversed!).", "Dot above line -> positive residual; dot below -> negative.", "Desmos Hack H5: y1 ~ m*x1 + b fits linear scatter tables."] }
  });

  def("U7.S4", "U7", "Two-Way Tables, Relative Frequency & Conditional Probability", {
    contrastCard: { leftTitle: "Unconditional ('selected at random')", leftBody: "Denominator = GRAND TOTAL of the entire table.", rightTitle: "Conditional ('from those in Group B')", rightBody: "Denominator = ONLY Group B's row or column total! Never divide by the grand total." },
    hasWordScaffold: true,
    prereqs: ["U6.S1", "U0.S7"],
    whyItMatters: "Two-way frequency tables appear on almost every SAT Math module. Ninety percent of misses come from dividing by the grand total instead of restricting the denominator to the 'given that / among / from those who' subgroup.",
    intuition: "Read the 'selected at random from...' clause like a spotlight that narrows the entire table down to one single row or column. If the prompt says 'selected at random from those in Tier A', mentally cross out Tier B and the Grand Total—only Tier A's row exists! Put the Tier A row total in the denominator and the matching cell in the numerator, then reduce or enter directly into a Bluebook SPR box.",
    keyRule: "Locate the restriction phrase ('given', 'among', 'from those who...') -> that subgroup total is your **denominator**, and the intersection cell is your **numerator**.",
    steps: [
      "Box the restriction phrase ('from those in Tier A', 'given that the item is defective').",
      "Circle that subgroup's row total or column total — this is your DENOMINATOR.",
      "Find the single cell inside that subgroup matching the asked outcome — this is your NUMERATOR.",
      "Reduce the fraction (or verify exactness with Desmos fraction toggle)."
    ],
    examples: [
      {
        title: "Worked Example 1: Conditional Row Probability",
        mode: "annotated",
        prompt: "In a survey of $100$ members, Tier A has $18$ Morning and $12$ Evening responses (total $30$). If a respondent is chosen from Tier A, what is the probability they chose Morning?",
        promptLatex: "P(\\text{Morning} \\mid \\text{Tier A}) = \\frac{18}{30}",
        steps: [
          { latex: "\\frac{3}{5} = 0.6", annotation: "Denominator is Tier A total (30), NOT the grand total (100)." }
        ]
      },
      {
        title: "Worked Example 2: Unconditional vs. Conditional",
        mode: "predict",
        prompt: "Using Example 1, what is the probability a randomly chosen member from ALL $100$ members is in Tier A and chose Morning?",
        promptLatex: "",
        steps: [
          { latex: "\\frac{18}{100}", annotation: "Set up the key equation or rule first." },
          { latex: "\\frac{9}{50} = 0.18", annotation: "No subgroup restriction -> use grand total 100." }
        ]
      }
    ],
    traps: [{ text: "Dividing by the grand total ($18/100$) when the stem restricted selection to 'from those in Tier A' ($18/30$).", numericProof: "18/30 = 0.60 != 18/100 = 0.18" }],
    errorDebugger: { prompt: "A table has $200$ total students; $80$ take Art, and $30$ of those $80$ also take Music. For 'given a student takes Art, find $P(\\text{Music})$', a student writes $30/200$. What went wrong?", wrongStep: "Used grand total $200$ in the denominator.", fix: "Restrict to the Art subgroup ($80$): $30/80 = 3/8$." },
    refresherCard: { title: "Conditional Probability Card", bullets: ["'Given / among / from those in B' -> Denominator = Group B total ONLY.", "Numerator = overlap cell (A AND B).", "No subgroup filter -> Denominator = Grand Total."] }
  });

  def("U7.S5", "U7", "Sampling Bias, Margin of Error & Scope of Statistical Claims", {
    contrastCard: { leftTitle: "Random Sampling -> Generalization", leftBody: "Results generalize ONLY to the exact population that was randomly sampled (never a larger city/state).", rightTitle: "Random Assignment -> Causation", rightBody: "Cause-and-effect requires random assignment to treatment groups in an experiment (surveys only show association)." },
    whyItMatters: "Conceptual statistics questions ('Which of the following is the largest population to which the results can be generalized?' and margin-of-error intervals) are pure Hack H15 wins: zero math, 15 seconds, and 100 percent predictable once you know the three rules.",
    intuition: "Put Desmos down on every study-design question. College Board tests exactly three rules: (1) Scope of Generalization—a random sample generalizes ONLY to the exact population it was drawn from (a sample of voters from one neighborhood cannot generalize to the whole city); (2) Causation—only an experiment with random assignment proves cause-and-effect; (3) Margin of Error—plausible population values fall inside $\\hat{p} \\pm \\text{ME}$, and larger random samples shrink the margin of error.",
    keyRule: "Random sampling -> generalize ONLY to sampled population; random assignment -> causation; plausible values lie in $\\hat{p} \\pm \\text{ME}$ (larger $n \\implies$ smaller ME).",
    steps: [
      "Identify the exact population from which the random sample was drawn.",
      "Eliminate any choice that overgeneralizes to a broader group (city/state/country) or claims certainty ('guaranteed').",
      "For margin of error, compute the interval $[\\text{estimate} - \\text{ME},\\; \\text{estimate} + \\text{ME}]$.",
      "Remember: larger sample size shrinks margin of error; observational surveys never prove causation."
    ],
    examples: [
      {
        title: "Worked Example 1: Margin of Error Plausible Interval",
        mode: "annotated",
        prompt: "A random sample estimates $54\\%$ support with a $4\\%$ margin of error. What is the plausible range?",
        promptLatex: "54\\% \\pm 4\\% = [50\\%,\\; 58\\%]",
        steps: [
          { latex: "50\\%\\text{ to }58\\%", annotation: "Any percentage inside [50%, 58%] is plausible (not guaranteed to be exactly 54%)." }
        ]
      },
      {
        title: "Worked Example 2: Scope of Generalization",
        mode: "predict",
        prompt: "A random sample of $200$ commuters at North Station is surveyed. Who can the results generalize to?",
        promptLatex: "",
        steps: [
          { latex: "\\text{All commuters at North Station}", annotation: "Set up the key equation or rule first." },
          { latex: "\\text{Commuters at North Station only}", annotation: "Cannot generalize to all city residents or other stations." }
        ]
      }
    ],
    traps: [{ text: "Generalizing a single-neighborhood sample to an entire city, or claiming a larger sample increases the margin of error.", numericProof: "Larger n -> smaller ME (proportional to 1/sqrt(n))" }],
    refresherCard: { title: "Statistical Inference Card", bullets: ["Hack H15: Put Desmos down — apply the 3 rules directly.", "Generalize ONLY to the exact randomly sampled population.", "Plausible range = estimate ± ME; larger sample = smaller ME."] }
  });

  // ==================== UNIT 8 (5 Skills) ====================

  def("U8.S1", "U8", "Intersecting Lines, Parallel Transversals & Triangle Angles", {
    contrastCard: { leftTitle: "Parallel + Transversal", leftBody: "All acute angles are equal; all obtuse angles are equal; any acute + obtuse pair sums to 180°.", rightTitle: "Triangle & Exterior Angles", rightBody: "Interior angles sum to 180°; an exterior angle equals the sum of the two remote interior angles." },
    prereqs: ["REF.GEO_TRIG"],
    whyItMatters: "Parallel lines, transversals, and triangle angle chasing open the Geometry & Trigonometry domain (~15 percent of the SAT). College Board adds 'Note: Figure not drawn to scale' so visual guessing fails—rely strictly on angle laws.",
    intuition: "Whenever two parallel lines are crossed by a transversal, only TWO angle measures appear across all eight angles: one acute measure $a$ and one obtuse measure $180^\\circ - a$. Every acute angle matches $a$, every obtuse angle matches $180^\\circ - a$, and any pair of one acute plus one obtuse sums to $180^\\circ$. Inside triangles, the exterior angle theorem (exterior $= \\text{remote}_1 + \\text{remote}_2$) saves a step compared to finding the third interior angle first.",
    keyRule: "Parallel transversal: acute $=$ acute, obtuse $=$ obtuse, $\\text{acute} + \\text{obtuse} = 180^\\circ$; triangle interior sum $= 180^\\circ$; polygon sum $= 180(n - 2)^\\circ$.",
    steps: [
      "Ignore visual proportions whenever 'Note: Figure not drawn to scale' appears.",
      "Mark vertical angles equal and linear pairs supplementary ($180^\\circ$).",
      "For parallel lines, transfer equal corresponding/alternate-interior angles across the transversal.",
      "Use $\\text{Exterior Angle} = \\text{Sum of 2 Remote Interior Angles}$ (or $180^\\circ$ triangle sum) to solve for $x$."
    ],
    examples: [
      {
        title: "Worked Example 1: Parallel Transversal Supplementary Pair",
        mode: "annotated",
        prompt: "Lines $m \\parallel n$ are cut by transversal $t$. One acute interior angle is $52^\\circ$. Find the supplementary obtuse interior angle.",
        promptLatex: "x = 180^\\circ - 52^\\circ",
        steps: [
          { latex: "128^\\circ", annotation: "Any acute + obtuse pair on parallel lines sums to 180°." }
        ]
      },
      {
        title: "Worked Example 2: Exterior Angle Shortcut",
        mode: "predict",
        prompt: "In $\\triangle ABC$, $\\angle A = 48^\\circ$ and $\\angle B = 67^\\circ$. Find the exterior angle adjacent to $\\angle C$.",
        promptLatex: "",
        steps: [
          { latex: "48^\\circ + 67^\\circ", annotation: "Set up the key equation or rule first." },
          { latex: "115^\\circ", annotation: "Exterior angle equals the sum of the two remote interior angles." }
        ]
      }
    ],
    traps: [{ text: "Setting acute and obtuse co-interior angles equal instead of summing them to $180^\\circ$, or trusting an unscaled drawing.", numericProof: "52° + 128° = 180°" }],
    refresherCard: { title: "Angles & Triangles Card", bullets: ["Parallel lines: acute + obtuse = 180°.", "Triangle sum = 180°; Exterior angle = sum of 2 remote interiors.", "Polygon interior sum = 180(n - 2)°."] }
  });

  def("U8.S2", "U8", "Triangle Congruence, Similarity & Scale Ratios (k vs. k^2)", {
    contrastCard: { leftTitle: "1D Linear Scale (k)", leftBody: "Corresponding sides, altitudes, and perimeters of similar figures scale by k.", rightTitle: "2D Area Scale (k²)", rightBody: "Areas of similar figures scale by k²! Doubling sides (k=2) quadruples area (k²=4)." },
    whyItMatters: "Similar triangles and $k$ vs. $k^2$ area scaling appear on both Medium and Hard Module 2. Remember that College Board always lists corresponding vertices in exact order ('J, K, L correspond to M, N, P').",
    intuition: "Two triangles are similar when two pairs of angles match (AA), and corresponding sides stay in a fixed scale ratio $k$. Because area is two-dimensional ($\\frac{1}{2}bh$), scaling both base and height by $k$ multiplies area by $k \\cdot k = k^2$. For congruence sufficiency ('which additional piece of information is sufficient to prove congruence?'), check SSS, SAS, ASA, or AAS—and reject SSA (ambiguous) and AAA (similarity only, not congruence!).",
    keyRule: "Similar figures with linear scale $k$: **lengths & perimeters $\\times k$**, **areas $\\times k^2$**; congruence requires SSS, SAS, ASA, or AAS (never AAA or SSA).",
    steps: [
      "Match corresponding vertices in the exact letter order stated in the stem.",
      "Find the linear scale factor $k = \\text{New Side} / \\text{Old Side}$.",
      "Multiply perimeter or side lengths by $k$, and multiply AREA by $k^2$.",
      "For congruence sufficiency, confirm the given sides/angles form SSS, SAS, ASA, or AAS."
    ],
    examples: [
      {
        title: "Worked Example 1: Similar Triangle Area Scaling",
        mode: "annotated",
        prompt: "$\\triangle JKL \\sim \\triangle MNP$ with each side of $\\triangle MNP$ equal to $3$ times the corresponding side of $\\triangle JKL$. If $\\text{Area}_{JKL} = 14$, find $\\text{Area}_{MNP}$.",
        promptLatex: "\\text{Area}_{MNP} = 14 \\times 3^2",
        steps: [
          { latex: "14 \\times 9 = 126", annotation: "Square the linear scale factor (3² = 9) for area!" }
        ]
      },
      {
        title: "Worked Example 2: Congruence Sufficiency Trap",
        mode: "predict",
        prompt: "If two triangles have all three pairs of angles equal (AAA), is that sufficient to prove they are congruent?",
        promptLatex: "",
        steps: [
          { latex: "\\text{AAA} \\implies \\text{Similar, NOT necessarily congruent}", annotation: "Set up the key equation or rule first." },
          { latex: "\\text{No — need at least one pair of equal sides}", annotation: "AAA proves similarity only; congruence requires a side match (ASA/AAS)." }
        ]
      }
    ],
    traps: [{ text: "Multiplying area by $k$ ($14 \\times 3 = 42$) instead of $k^2$ ($14 \\times 9 = 126$).", numericProof: "14 × 3 = 42 != 126" }],
    refresherCard: { title: "Similarity & Area Scale Card", bullets: ["Match vertices in the exact order given in the prompt.", "Linear scale k -> Perimeter ×k, Area ×k².", "Congruence: SSS, SAS, ASA, AAS (reject AAA and SSA)."] }
  });

  def("U8.S3", "U8", "Pythagorean Theorem, Triples & Special Right Triangles", {
    contrastCard: { leftTitle: "Pythagorean Triples", leftBody: "3-4-5, 5-12-13, 8-15-17, 7-24-25 (and all multiples like 6-8-10, 9-12-15).", rightTitle: "Special Right Triangles (Ref Sheet)", rightBody: "30-60-90: x, x√3, 2x. 45-45-90: s, s, s√2. Provided on the Bluebook Reference Sheet!" },
    prereqs: ["REF.SAT_REF_SHEET", "REF.GEO_TRIG"],
    whyItMatters: "Right triangles are the workhorse of SAT Geometry & Trigonometry, showing up in standalone figures, coordinate distance, and 3D solids. Spotting a 3-4-5 or 5-12-13 triple (or pulling 30-60-90 / 45-45-90 ratios from the Reference Sheet) saves 30 seconds per question.",
    intuition: "Before reaching for $a^2 + b^2 = c^2$, divide the given legs by their GCF to see if a classic triple ($3\\text{-}4\\text{-}5$, $5\\text{-}12\\text{-}13$, $8\\text{-}15\\text{-}17$) is hiding inside—for instance, legs $10$ and $24$ are just $2 \\times (5, 12)$, so the hypotenuse is instantly $2(13) = 26$. For $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ triangles, always anchor on the short leg $x$ (opposite $30^\\circ$): double it for the hypotenuse ($2x$) and multiply by $\\sqrt{3}$ for the long leg ($x\\sqrt{3}$).",
    keyRule: "Check triples ($3\\text{-}4\\text{-}5, 5\\text{-}12\\text{-}13, 8\\text{-}15\\text{-}17$); $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ = x : x\\sqrt{3} : 2x$; $45^\\circ\\text{-}45^\\circ\\text{-}90^\\circ = s : s : s\\sqrt{2}$.",
    steps: [
      "Check if the given sides are a multiple of $3\\text{-}4\\text{-}5$, $5\\text{-}12\\text{-}13$, or $8\\text{-}15\\text{-}17$.",
      "If $30^\\circ, 60^\\circ,$ or $45^\\circ$ appears, pull the exact ratio from the Official Reference Sheet.",
      "Find the base unit ($x$ opposite $30^\\circ$ or $s$ opposite $45^\\circ$) first, then scale to the target side.",
      "Double-check whether the hypotenuse or a leg is being asked."
    ],
    examples: [
      {
        title: "Worked Example 1: 30-60-90 Reference Ratio",
        mode: "annotated",
        prompt: "In right $\\triangle ABC$, $\\angle C = 90^\\circ$, $\\angle A = 30^\\circ$, and side $BC = 7$ (opposite $30^\\circ$). Find $AC$ (opposite $60^\\circ$).",
        promptLatex: "x = 7 \\implies AC = x\\sqrt{3}",
        steps: [
          { latex: "AC = 7\\sqrt{3}", annotation: "Short leg opposite 30° is 7, so long leg opposite 60° is 7√3." }
        ]
      },
      {
        title: "Worked Example 2: Scaled Pythagorean Triple",
        mode: "predict",
        prompt: "A right triangle has legs $9$ and $12$. What is its hypotenuse?",
        promptLatex: "",
        steps: [
          { latex: "3 \\times (3, 4, 5) = (9, 12, 15)", annotation: "Set up the key equation or rule first." },
          { latex: "15", annotation: "Recognize 3×(3-4-5) in 2 seconds." }
        ]
      }
    ],
    traps: [{ text: "Confusing $x\\sqrt{3}$ ($30\\text{-}60\\text{-}90$) with $s\\sqrt{2}$ ($45\\text{-}45\\text{-}90$), or adding legs $a + b$ directly.", numericProof: "9 + 12 = 21 != 15" }],
    refresherCard: { title: "Right Triangles Quick Card", bullets: ["Triples: 3-4-5, 5-12-13, 8-15-17, 7-24-25.", "30-60-90: x, x√3, 2x (on Reference Sheet).", "45-45-90: s, s, s√2 (on Reference Sheet)."] }
  });

  def("U8.S4", "U8", "Right-Triangle Trig (SOHCAHTOA), Similar-Triangle Trig & Cofunctions", {
    microLabId: "U8.M1",
    prereqs: ["U8.S2", "U8.S3"],
    whyItMatters: "Right-triangle trigonometry and the cofunction identity $\\sin(x^\\circ) = \\cos(90^\\circ - x^\\circ)$ are among the highest-yield Geometry & Trig skills on the Digital SAT—frequently appearing in both Module 1 and Hard Module 2 as fast 10-second wins.",
    intuition: "SOHCAHTOA defines $\\sin = \\text{Opp}/\\text{Hyp}$, $\\cos = \\text{Adj}/\\text{Hyp}$, and $\\tan = \\text{Opp}/\\text{Adj}$ strictly relative to the named acute angle. In any right triangle $RST$ with $\\angle T = 90^\\circ$, the two acute angles sum to $90^\\circ$ ($R + S = 90^\\circ$), and the side opposite $R$ IS the side adjacent to $S$—proving instantly that $\\sin R = \\cos S$! Even better, similar triangles have identical trig ratios regardless of scale factor. In Desmos (Hack H14), you can test any cofunction identity by setting `x = 17` (in Degrees) and comparing decimals.",
    keyRule: "$\\sin = \\frac{\\text{Opp}}{\\text{Hyp}}$, $\\cos = \\frac{\\text{Adj}}{\\text{Hyp}}$, $\\tan = \\frac{\\text{Opp}}{\\text{Adj}}$; **Cofunction Identity:** $\\sin(x^\\circ) = \\cos(90^\\circ - x^\\circ)$ (and similar triangles share identical trig ratios!).",
    steps: [
      "Sketch the right triangle and circle the exact acute angle named in the prompt.",
      "Check for the 3-second cofunction shortcut: if $R + S = 90^\\circ$, then $\\cos S = \\sin R$ directly!",
      "If given $\\sin A = \\text{Opp}/\\text{Hyp}$ and asked for $\\tan A$, find the missing leg via Pythagorean triple first.",
      "Desmos check (H14): verify trig identities numerically with `x = 17` in Degrees."
    ],
    examples: [
      {
        title: "Worked Example 1: 3-Second Cofunction Identity",
        mode: "annotated",
        prompt: "In right $\\triangle RST$ with $\\angle T = 90^\\circ$, $\\sin R = \\frac{5}{13}$. What is $\\cos S$?",
        promptLatex: "R + S = 90^\\circ \\implies \\cos S = \\sin R",
        steps: [
          { latex: "\\frac{5}{13}", annotation: "Put Desmos down — cos(S) equals sin(R) identically!" }
        ]
      },
      {
        title: "Worked Example 2: Finding tan A from sin A",
        mode: "predict",
        prompt: "In right $\\triangle ABC$, $\\sin A = \\frac{3}{5}$. What is $\\tan A$?",
        promptLatex: "",
        steps: [
          { latex: "\\text{Opp} = 3,\\; \\text{Hyp} = 5 \\implies \\text{Adj} = 4", annotation: "Set up the key equation or rule first." },
          { latex: "\\tan A = \\frac{3}{4}", annotation: "3-4-5 triple gives Adj = 4, so tan A = Opp/Adj = 3/4." }
        ]
      }
    ],
    traps: [{ text: "Computing $\\cos S = 12/13$ instead of $5/13$ (confusing $\\cos R$ with $\\cos S$), or flipping $\\tan$ to $\\text{Adj}/\\text{Opp}$.", numericProof: "cos(R) = 12/13 != cos(S) = 5/13" }],
    errorDebugger: { prompt: "In right $\\triangle RST$ ($\\angle T = 90^\\circ$), $\\sin R = 8/17$. A student says $\\cos S = 15/17$. What went wrong?", wrongStep: "Computed $\\cos R$ instead of $\\cos S$.", fix: "Because $R + S = 90^\\circ$, $\\cos S = \\sin R = 8/17$." },
    refresherCard: { title: "Right-Triangle Trig Card", bullets: ["SOH-CAH-TOA relative to the NAMED acute angle.", "Complementary angles (R + S = 90°) -> sin R = cos S.", "Similar triangles have 100% identical sin, cos, and tan ratios."] }
  });

  def("U8.S5", "U8", "Radians, Degree-Radian Conversion & Special-Angle Trig", {
    contrastCard: { leftTitle: "Radians -> Degrees", leftBody: "Replace π with 180° (multiply by 180°/π). Example: 5π/6 -> 5(180)/6 = 150°.", rightTitle: "Degrees -> Radians", rightBody: "Multiply by π/180° and reduce. Example: 240° -> 240π/180 = 4π/3." },
    prereqs: ["U8.S4", "REF.SAT_REF_SHEET"],
    whyItMatters: "Radian–degree conversions and special-angle trig appear regularly in Geometry & Trigonometry across both modules. Crucially, this skill trains Bluebook Desmos Hack H14: checking the Wrench icon every time because Bluebook resets to Degrees on every reload.",
    intuition: "The SAT Reference Sheet explicitly reminds you that a full circle is $360^\\circ$ AND $2\\pi$ radians, which immediately gives the universal conversion identity $\\pi\\text{ rad} = 180^\\circ$. To convert radians to degrees in two seconds, simply substitute $180^\\circ$ in place of $\\pi$. Whenever you evaluate a radian trig expression like $\\cos(5\\pi/6)$ in Bluebook Desmos, ALWAYS click the Wrench icon to switch from Degrees to Radians first (Hack H14)—then switch back if needed.",
    keyRule: "$\\pi\\text{ rad} = 180^\\circ$: Radians $\\to$ Degrees replaces $\\pi$ with $180^\\circ$; Degrees $\\to$ Radians multiplies by $\\frac{\\pi}{180^\\circ}$; check Desmos Wrench (DEG vs. RAD)!",
    steps: [
      "Radians to Degrees: replace $\\pi$ with $180^\\circ$ and simplify.",
      "Degrees to Radians: multiply by $\\frac{\\pi}{180^\\circ}$ and reduce the fraction.",
      "For exact special-angle trig, locate the quadrant (ASTC signs) and reference angle ($30^\\circ, 45^\\circ, 60^\\circ$).",
      "Desmos Hack H14: click the Wrench icon -> Radians before evaluating any radian trig expression."
    ],
    examples: [
      {
        title: "Worked Example 1: Radians to Degrees",
        mode: "annotated",
        prompt: "An angle measures $\\frac{7\\pi}{6}$ radians. What is its measure in degrees?",
        promptLatex: "\\frac{7(180^\\circ)}{6} = 7(30^\\circ)",
        steps: [
          { latex: "210^\\circ", annotation: "Replacing π with 180° converts radians to degrees in 3 seconds." }
        ]
      },
      {
        title: "Worked Example 2: Degrees to Radians",
        mode: "predict",
        prompt: "Convert $135^\\circ$ to radians in terms of $\\pi$.",
        promptLatex: "",
        steps: [
          { latex: "135 \\cdot \\frac{\\pi}{180}", annotation: "Set up the key equation or rule first." },
          { latex: "\\frac{3\\pi}{4}", annotation: "Divide numerator and denominator by 45." }
        ]
      }
    ],
    traps: [{ text: "Evaluating $\\sin(7\\pi/6)$ in Bluebook Desmos while the Wrench is still set to Degrees.", numericProof: "sin(7pi/6) in RAD = -0.5 vs DEG = +0.064" }],
    refresherCard: { title: "Radians & Wrench Gate Card", bullets: ["π rad = 180° (from SAT Reference Sheet: 2π rad = 360°).", "Radians -> Degrees: plug 180° in for π.", "Hack H14: Bluebook Desmos resets to Degrees — check Wrench before radian trig!"] }
  });

  // ==================== UNIT 9 (4 Skills) ====================

  def("U9.S1", "U9", "Circle Equations: Standard Form, Completing the Square & Desmos Implicit Circles", {
    microLabId: "U9.M1",
    prereqs: ["U4.S2", "U0.S6"],
    whyItMatters: "Expanded circle equations ($x^2 + y^2 + Dx + Ey = F$) are a guaranteed Hard Module 2 fixture. Knowing both completing the square and Desmos Hack H11 (implicit circle + `midpoint`/`distance`) eliminates every sign and radius-squaring slip.",
    intuition: "Standard circle form $(x - h)^2 + (y - k)^2 = r^2$ has center $(+h, +k)$ (flip both inside signs!) and radius $r = \\sqrt{\\text{RHS}}$ (take the square root of the right side!). To convert $x^2 + y^2 + Dx + Ey = F$ by hand, **first divide through by any leading coefficient $a \\neq 1$** (e.g., divide $2x^2 + 2y^2 - 12x + 16y = 22$ by $2$), then halve $D$ and $E$ and add $(D/2)^2 + (E/2)^2$ to the right side to get $r^2$. To test whether a point $(x_0, y_0)$ lies inside, on, or outside the circle, compare $(x_0 - h)^2 + (y_0 - k)^2$ against $r^2$ ($<$ inside, $=$ on, $>$ outside). Or use Bluebook Desmos Hack H11: type the expanded equation verbatim, click the top and bottom extrema dots $(x, y_{\\text{top}})$ and $(x, y_{\\text{bot}})$, and compute center $k = (y_{\\text{top}} + y_{\\text{bot}})/2$ and radius $r = (y_{\\text{top}} - y_{\\text{bot}})/2$.",
    keyRule: "$(x - h)^2 + (y - k)^2 = r^2$ has center $(h, k)$ and radius $r = \\sqrt{r^2}$ (divide by $a \\neq 1$ first!); in Desmos (H11), graph verbatim and read $(y_{\\text{top}} \\pm y_{\\text{bot}})/2$.",
    steps: [
      "If the equation starts with $ax^2 + ay^2$ ($a \\neq 1$), divide every term by $a$ FIRST.",
      "Group $(x^2 + Dx) + (y^2 + Ey) = F$, halve $D$ and $E$, and add $(D/2)^2 + (E/2)^2$ to BOTH sides to get $r^2$.",
      "Take $\\sqrt{r^2}$ for radius $r$ and flip signs inside parentheses for center $(h, k)$; test points with $(x-h)^2+(y-k)^2 <, =, > r^2$.",
      "Desmos Hack H11: type the expanded equation verbatim, click top/bottom extrema dots, and compute $r = (y_{\\text{top}} - y_{\\text{bot}})/2$."
    ],
    examples: [
      {
        title: "Worked Example 1: Finding Radius from Expanded Form",
        mode: "annotated",
        prompt: "What is the radius of the circle $x^2 + y^2 - 6x + 8y = 11$?",
        promptLatex: "(x - 3)^2 + (y + 4)^2 = 11 + 9 + 16 = 36",
        steps: [
          { latex: "r = \\sqrt{36} = 6", annotation: "Add (-3)² + (4)² = 25 to 11 to get r² = 36, then take √36 = 6." }
        ]
      },
      {
        title: "Worked Example 2: Reading Center Signs",
        mode: "predict",
        prompt: "What is the center of $(x + 5)^2 + (y - 2)^2 = 49$?",
        promptLatex: "",
        steps: [
          { latex: "h = -5,\\quad k = +2", annotation: "Set up the key equation or rule first." },
          { latex: "(-5, 2)", annotation: "Flip both signs inside the parentheses; radius is √49 = 7." }
        ]
      }
    ],
    traps: [{ text: "Reporting $r^2 = 36$ as the radius instead of taking $\\sqrt{36} = 6$, or forgetting to flip the center signs.", numericProof: "r² = 36 -> r = 6 != 36" }],
    errorDebugger: { prompt: "For $(x - 4)^2 + (y + 1)^2 = 25$, a student reports center $(-4, 1)$ and radius $25$. Fix both errors.", wrongStep: "Kept the printed signs for the center and forgot $\\sqrt{25}$.", fix: "Center is $(+4, -1)$ (flip signs) and radius is $\\sqrt{25} = 5$." },
    refresherCard: { title: "Circle Equations Card", bullets: ["(x - h)² + (y - k)² = r² -> center (h, k), radius r = √RHS.", "Expanded form: add (D/2)² + (E/2)² to RHS to get r².", "Desmos Hack H11: graph verbatim + midpoint(A,B) & distance(A,B)/2."] }
  });

  def("U9.S2", "U9", "Arc Length, Sector Area, Central/Inscribed Angles & Tangents", {
    contrastCard: { leftTitle: "Circle Fraction Proportion", leftBody: "θ / 360° = Arc / (2πr) = Sector / (πr²). In radians: Arc s = rθ, Sector A = (1/2)r²θ.", rightTitle: "Central vs. Inscribed Angle", rightBody: "Central angle = intercepted arc; Inscribed angle = HALF intercepted arc. Radius ⊥ tangent (90°)." },
    prereqs: ["U8.S5", "REF.SAT_REF_SHEET"],
    whyItMatters: "Circle arcs, sector areas (in both degrees and radians), central vs. inscribed angles, and tangent right angles appear across both modules of the Digital SAT Geometry & Trigonometry domain. Mastering one single circle-fraction proportion covers every arc-length and sector-area item.",
    intuition: "Every arc or sector is just a fraction $\\frac{\\theta}{360^\\circ}$ (or $\\frac{\\theta}{2\\pi}$ in radians) of the whole circle's circumference $2\\pi r$ or area $\\pi r^2$, which simplifies in radians to $s = r\\theta$ and $A = \\frac{1}{2}r^2\\theta$. For angles inside circles, remember the 2-to-1 ratio: a central angle at the center equals its intercepted arc, while an inscribed angle with its vertex on the circle measures exactly HALF its intercepted arc (and any angle inscribed in a semicircle is $90^\\circ$).",
    keyRule: "$\\frac{\\theta}{360^\\circ} = \\frac{\\text{Arc}}{2\\pi r} = \\frac{\\text{Sector}}{\\pi r^2}$; in radians $s = r\\theta$ & $A = \\frac{1}{2}r^2\\theta$; **Inscribed $= \\frac{1}{2}$ Central**; radius $\\perp$ tangent.",
    steps: [
      "Check whether the prompt gives radius $r$ or diameter $d$ (halve diameter first!).",
      "For arcs/sectors in degrees, multiply circumference $2\\pi r$ or area $\\pi r^2$ by $\\frac{\\theta}{360}$.",
      "For inscribed vs. central angles sharing the same arc, use $\\text{Inscribed} = \\frac{1}{2}\\text{Central}$.",
      "Whenever a line is tangent to a circle, draw a $90^\\circ$ right angle at the point of tangency."
    ],
    examples: [
      {
        title: "Worked Example 1: Arc Length in Terms of π",
        mode: "annotated",
        prompt: "A circle has radius $9$. Find the arc length intercepted by a $120^\\circ$ central angle.",
        promptLatex: "\\frac{120}{360} \\cdot 2\\pi(9) = \\frac{1}{3}(18\\pi)",
        steps: [
          { latex: "6\\pi", annotation: "120° is 1/3 of the full 360° circle, so arc length is 1/3 of 18π." }
        ]
      },
      {
        title: "Worked Example 2: Inscribed Angle",
        mode: "predict",
        prompt: "Central angle $AOB = 84^\\circ$. What is inscribed angle $ACB$ intercepting the same minor arc $AB$?",
        promptLatex: "",
        steps: [
          { latex: "\\frac{84^\\circ}{2}", annotation: "Set up the key equation or rule first." },
          { latex: "42^\\circ", annotation: "Inscribed angle measures half the central angle." }
        ]
      }
    ],
    traps: [{ text: "Setting an inscribed angle equal to the central angle, or using diameter instead of radius in $2\\pi r$ and $\\pi r^2$.", numericProof: "Inscribed = 84°/2 = 42° != 84°" }],
    refresherCard: { title: "Circle Geometry Card", bullets: ["θ/360 = Arc/(2πr) = Sector/(πr²); radians s = rθ.", "Inscribed angle = HALF the central angle.", "Radius drawn to a tangent point forms a 90° angle."] }
  });

  def("U9.S3", "U9", "2D Area, 3D Surface Area, Volume (Reference Solids) & k^3 Scaling", {
    microLabId: "U9.M2",
    hasWordScaffold: true,
    prereqs: ["U8.S2", "REF.SAT_REF_SHEET"],
    whyItMatters: "All five 3D volume formulas (prism, cylinder, sphere, cone, pyramid) are printed on the Bluebook Reference Sheet—while 3D **Surface Area** and 2D trapezoid/equilateral area are NOT. College Board tests these through diameter vs. radius traps, the $\\frac{1}{3}$ cone/pyramid factor, surface-area sums, and $k^2$ vs. $k^3$ scaling.",
    intuition: "Pull the 5 volume formulas directly from the Reference Sheet and watch the traps: halve any given diameter BEFORE plugging into $r$, keep the $\\frac{1}{3}$ factor on cones and pyramids, and memorize the unprinted surface-area formulas—rectangular prism $SA = 2(\\ell w + \\ell h + wh)$, cube $SA = 6s^2$, cylinder $SA = 2\\pi r^2 + 2\\pi rh$, plus trapezoid area $A = \\frac{1}{2}(b_1+b_2)h$ and equilateral triangle $A = \\frac{s^2\\sqrt{3}}{4}$. For scaling: all 3 dimensions $\\times k \\implies$ area $\\times k^2$ and volume $\\times k^3$; scaling ONLY radius $r$ in a cylinder/cone multiplies volume by $k^2$.",
    keyRule: "Pull volumes from Reference Sheet; memorize Surface Area ($2(\\ell w+\\ell h+wh)$, $6s^2$, $2\\pi r^2+2\\pi rh$) & trapezoid $\\frac{1}{2}(b_1+b_2)h$; halve diameter -> $r$; 3D scaling: Area $\\times k^2$, Volume $\\times k^3$ (radius-only $\\times k^2$).",
    steps: [
      "Pull the exact formula from the Official Reference Sheet (watch for $\\frac{1}{3}$ on cones/pyramids and $\\frac{4}{3}$ on spheres).",
      "Check if the prompt gives DIAMETER $d$ — immediately halve it to get radius $r = d/2$.",
      "For scaling problems, check which dimensions change: all 3 dims $\\implies k^3$; radius only in $\\pi r^2 h \\implies k^2$.",
      "Check whether the prompt asks for $k$ in $V = k\\pi$ (omit $\\pi$ when entering $k$!)."
    ],
    examples: [
      {
        title: "Worked Example 1: Cone Volume with Diameter Trap",
        mode: "annotated",
        prompt: "A right circular cone has base diameter $10$ cm and height $6$ cm. Its volume is $k\\pi\\text{ cm}^3$. Find $k$.",
        promptLatex: "r = 5,\\quad V = \\frac{1}{3}\\pi(5)^2(6) = 50\\pi",
        steps: [
          { latex: "k = 50", annotation: "Halve diameter (10 -> 5) AND include the 1/3 cone factor." }
        ]
      },
      {
        title: "Worked Example 2: Cylinder Radius-Only Scaling",
        mode: "predict",
        prompt: "Cylinder A has volume $20$. Cylinder B has $3$ times the radius and the SAME height. Find Cylinder B's volume.",
        promptLatex: "",
        steps: [
          { latex: "V_B = 20 \\times 3^2", annotation: "Set up the key equation or rule first." },
          { latex: "180", annotation: "Only radius r is squared in πr²h, so volume multiplies by 3² = 9." }
        ]
      }
    ],
    traps: [{ text: "Plugging diameter $10$ into $r^2$, dropping $\\frac{1}{3}$ on a cone, or scaling cylinder volume linearly by $k$ instead of $k^2$ or $k^3$.", numericProof: "(1/3)(5²)(6) = 50 != 150 or 200" }],
    refresherCard: { title: "3D Solids & Scaling Card", bullets: ["Halve diameter FIRST before plugging into r.", "Cones and pyramids carry 1/3; spheres carry 4/3 πr³.", "All 3 dims ×k -> Volume ×k³; radius-only in cylinder/cone -> ×k²."] }
  });

  def("U9.S4", "U9", "Master Desmos Hacks & Hard Module 2 Synthesis Selector", {
    contrastCard: { leftTitle: "Desmos Heavy Artillery (Band 6–7)", leftBody: "List Identity x1=[1...10] + residual check; Bracket System [L1,L2]~[R1,R2]; Implicit Circle midpoint/distance; Slider tangency.", rightTitle: "By-Hand Heavy Artillery (Band 6–7)", rightBody: "Vieta -b/a & c/a; Discriminant b²-4ac; Aligned ratios a1/a2=b1/b2; Anchor-100 percent chains; Similar k²/k³ scaling." },
    whyItMatters: "The final 6 questions of Hard Module 2 separate 680 scorers from 760–800 scorers. They combine multiple units into unfamiliar disguises—and your winning edge is selecting the single cleanest guaranteed path in the first 5 seconds.",
    intuition: "Every Band 6–7 synthesis question is built from the exact tools you have mastered across Units 0–9. Train a rapid 5-second recognition scan: 'true for all $x$' with constants $\\implies$ List Identity `x1=[1...10]` + zero-residual check; 2–3 unknown constants from function conditions $\\implies$ Bracket Regression `[L1, L2, L3] ~ [R1, R2, R3]`; expanded circle $\\implies$ implicit graph + `midpoint`/`distance`; 3-variable percent chain $\\implies$ anchor $c = 100$; sum of roots or parallel constant $\\implies$ put Desmos down for 3-second Vieta or ratio matching.",
    keyRule: "Match Hard Module 2 archetype -> optimal weapon: Identity (`x1=[1...10]`), Multi-condition (`[L1,L2]~[R1,R2]`), Circle (implicit), Percent Chain (`c=100`), Vieta/Ratio (by hand).",
    steps: [
      "Read the final question phrase FIRST to lock the exact target expression and units.",
      "Classify the prompt into its core archetype (identity, multi-condition system, tangency, circle, percent chain, or scaling).",
      "Execute the highest-reliability path (Desmos Power Hack or 5-second By-Hand Law).",
      "Run a 3-second Sanity Gate (residuals = 0, target expression vs. $x$, DEG vs. RAD, SPR box formatting)."
    ],
    examples: [
      {
        title: "Worked Example 1: 3-Condition Quadratic Bracket Regression",
        mode: "annotated",
        prompt: "A quadratic $f(x) = ax^2 + bx + c$ satisfies $f(2) = 9$, $f(5) = 24$, and vertex at $x = 1$. Write the 1-line Desmos bracket regression.",
        promptLatex: "[4a + 2b + c,\\; 25a + 5b + c,\\; 2a + b] \\sim [9,\\; 24,\\; 0]",
        steps: [
          { latex: "a = 1,\\quad b = -2,\\quad c = 9", annotation: "Vertex at x = 1 gives -b/(2a) = 1 => 2a + b = 0, giving 3 equations for 3 unknowns in one line!" },
          { latex: "a + b + c = 1 - 2 + 9 = 8", annotation: "Evaluate the target expression a + b + c on line 2." }
        ]
      },
      {
        title: "Worked Example 2: Anchor-100 Hard Percent Synthesis",
        mode: "predict",
        prompt: "$a$ is $180\\%$ greater than $b$, and $b$ is $40\\%$ less than $c$. Find $a$ as a percent of $c$.",
        promptLatex: "",
        steps: [
          { latex: "c = 100 \\implies b = 60 \\implies a = 2.80(60)", annotation: "Set up the key equation or rule first." },
          { latex: "168\\%", annotation: "180% greater than means ×(1 + 1.80) = ×2.80; 2.80 × 60 = 168." }
        ]
      }
    ],
    traps: [{ text: "Panicking on a Band 7 disguise and diving into messy 10-line algebra when a 1-line Desmos hack or Anchor-100 check solves it cleanly.", numericProof: "15 sec Desmos/Anchor vs 2+ min algebra" }],
    refresherCard: { title: "Hard Module 2 Master Card", bullets: ["Identity constants -> x1=[1...10] + check LHS-RHS=0.", "Multi-condition constants -> Bracket [L1,L2,L3] ~ [R1,R2,R3].", "Circle -> implicit + (y_top ± y_bot)/2; Percents -> anchor c = 100."] }
  });

  // Sync canonical prereqs from CourseConfig into LessonsData so all 56 lessons stay in 100% parity
  if (root.CourseConfig && root.CourseConfig.skills) {
    Object.keys(root.CourseConfig.skills).forEach((skId) => {
      const cfgSk = root.CourseConfig.skills[skId];
      const les = L[skId];
      if (les && cfgSk && Array.isArray(cfgSk.prereqs) && cfgSk.prereqs.length > 0 && (!Array.isArray(les.prereqs) || les.prereqs.length === 0)) {
        les.prereqs = cfgSk.prereqs.slice();
      }
    });
  }

})(typeof window !== "undefined" ? window : globalThis);
