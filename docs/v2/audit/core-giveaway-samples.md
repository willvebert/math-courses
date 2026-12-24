# Core course giveaways: before and after

Approved by the owner on 2026-12-24. The right answer is in **bold**. No question got easier, and no right answer to a question changed.

| Lesson | What gave it away | What changed |
| --- | --- | --- |
| Algebra 1, all 52 "spot the mistake" activities | Titles named the mistake, there were only two lines to choose from, and the correct reason was the longest all 52 times | Neutral title, at least three lines of work, reasons of similar length |
| Algebra 1 9.2, "which pair" | The right answer was the longest choice every time | The same four plain pairs every time; the explanation is in the solution |
| Algebra 1 9.1 | On a phone, the last number in the list was cut off | The list and its solution wrap |
| Prealgebra 8.1, "Where does the point lie?" | An axis was offered only when it was the answer | All four quadrants and both axes, always in the same order |
| Prealgebra 3.5, 4.3, 5.4 and 8.4 on phones | Every wrong choice came from another question | Every wrong choice is a mistake on that question, with feedback |

## Saved-copy differences

The frozen v1 record in `tests/golden/` was not edited. These skills are listed as approved differences in `tests/prealgebra/prealgebra-golden.test.ts`, which also checks that every right answer is still the same.

- **3.5, 4.3, 5.4 and 8.4, phones only:** new wrong choices. 4.3 also says "No Solution" and "All Real Numbers" instead of the codes NO_SOLUTION and INFINITE.
- **8.1, phones and computers:** six choices in a fixed order, so the letter of the right answer changed. The right place did not.

## Prealgebra 3.5 on phones

| Question | Before | After |
| --- | --- | --- |
| Translate into an algebraic expression: "half the sum of a number n and 9" | $9 - 2n$; **$\frac{1}{2}(n + 9)$**; $8 - 4n$; $4n - 3$ | $2(n + 9)$; $\frac{1}{2}n + 9$; $\frac{1}{2}(n - 9)$; **$\frac{1}{2}(n + 9)$** |
| Translate into an algebraic expression: "10 less than twice a number n" | **$2n - 10$**; $5 - 4n$; $3 - 3n$; $\frac{1}{2}(n + 10)$ | $10 - 2n$; **$2n - 10$**; $2(n - 10)$; $10 < 2n$ |
| Translate into an algebraic expression: "half the sum of a number n and 10" | $\frac{1}{2}(n + 4)$; $\frac{1}{2}(n + 8)$; $3 - 2n$; **$\frac{1}{2}(n + 10)$** | $2(n + 10)$; $\frac{1}{2}(n - 10)$; **$\frac{1}{2}(n + 10)$**; $\frac{1}{2}n + 10$ |
| Translate into an algebraic expression: "12 less than twice a number n" | $\frac{1}{2}(n + 3)$; **$2n - 12$**; $\frac{1}{2}(n + 10)$; $\frac{1}{2}(n + 5)$ | $12 - 2n$; **$2n - 12$**; $12 < 2n$; $2(n - 12)$ |
| Translate into an algebraic expression: "9 less than four times a number n" | $3n - 11$; $3n - 9$; $4n - 6$; **$4n - 9$** | **$4n - 9$**; $9 - 4n$; $4(n - 9)$; $9 < 4n$ |
| Translate into an algebraic expression: "half the sum of a number n and 8" | $3n - 11$; $2n - 10$; $3n - 8$; **$\frac{1}{2}(n + 8)$** | **$\frac{1}{2}(n + 8)$**; $\frac{1}{2}(n - 8)$; $\frac{1}{2}n + 8$; $2(n + 8)$ |
| Translate into an algebraic expression: "3 decreased by twice a number n" | $\frac{1}{2}(n + 9)$; $8 - 4n$; **$3 - 2n$**; $5 - 4n$ | **$3 - 2n$**; $2n - 3$; $2(3 - n)$; $3 + 2n$ |
| Translate into an algebraic expression: "8 decreased by four times a number n" | $5 - 2n$; **$8 - 4n$**; $10 - 4n$; $10 - 3n$ | $4n - 8$; $8 + 4n$; $4(8 - n)$; **$8 - 4n$** |

## Prealgebra 4.3 on phones

| Question | Before | After |
| --- | --- | --- |
| $3x + 9 = 2x + 9$ | $x = -1$; **$x = 0$**; $x = 3$; INFINITE | $x = -18$; **$x = 0$**; No Solution; All Real Numbers |
| $3(x - 3) + 4 = 3x - 5$ | $x = -7$; $x = 5$; $x = 1$; **INFINITE** | $x = -5$; $x = 0$; No Solution; **All Real Numbers** |
| $2(x - 1) - 5 = 2x - 7$ | **INFINITE**; $x = 0$; NO_SOLUTION; $x = -6$ | $x = -7$; $x = 0$; No Solution; **All Real Numbers** |
| $3(x - 3) = 3x - 14$ | $x = 7$; $x = 0$; **NO_SOLUTION**; $x = -5$ | $x = -5$; $x = 5$; **No Solution**; All Real Numbers |
| $7x + 2 = 2x + 2$ | $x = 2$; **$x = 0$**; $x = -3$; INFINITE | $x = -5$; **$x = 0$**; No Solution; All Real Numbers |
| $-4x - 12 = 7x + 10$ | $x = 7$; $x = 0$; INFINITE; **$x = -2$** | **$x = -2$**; $x = 0$; No Solution; All Real Numbers |
| $-4x - 6 = x - 26$ | NO_SOLUTION; $x = -2$; INFINITE; **$x = 4$** | $x = 0$; **$x = 4$**; No Solution; All Real Numbers |
| $2x + 2 = -3x + 17$ | NO_SOLUTION; **$x = 3$**; $x = 0$; $x = -5$ | $x = -15$; **$x = 3$**; No Solution; All Real Numbers |

## Prealgebra 5.4 on phones

| Question | Before | After |
| --- | --- | --- |
| $2x + 6 \le -2 \text{ or } 4x + 1 > 9$ | $-6 < x \le 5$; x <= -3 or x >= 1; **x <= -4 or x > 2**; x < -5 or x > 4 | $x \le -8$ or $x > 2$; **$x \le -4$ or $x > 2$**; $x \ge -4$ or $x < 2$; $x < -4$ or $x \ge 2$ |
| $2x + 5 \le -7 \text{ or } 3x - 2 > 10$ | x < -2 or x >= 6; x < -4 or x >= 4; **x <= -6 or x > 4**; $-2 \le x < 1$ | $x < -6$ or $x \ge 4$; **$x \le -6$ or $x > 4$**; $x \le -12$ or $x > 4$; $-6 \le x < 4$ |
| $2x - 6 < -14 \text{ or } 4x - 4 \ge 12$ | **x < -4 or x >= 4**; $-3 < x \le 7$; x <= -7 or x > 2; $-5 < x \le 3$ | **$x < -4$ or $x \ge 4$**; $-4 < x \le 4$; $x > -4$ or $x \le 4$; $x \le -4$ or $x > 4$ |
| $-11 < -3x - 5 \le 10$ | $0 \le x < 5$; **$-5 \le x < 2$**; x < -7 or x >= 3; x <= -1 or x >= 7 | $x \le -5$ or $x > 2$; $-2 < x \le 5$; $-5 < x \le 2$; **$-5 \le x < 2$** |
| $-17 < -4x - 1 \le 3$ | x <= -3 or x >= 5; **$-1 \le x < 4$**; x < -4 or x > 3; $-2 < x \le 2$ | $-1 < x \le 4$; $x \le -1$ or $x > 4$; **$-1 \le x < 4$**; $-4 < x \le 1$ |
| $-3 \le 2x - 1 < 9$ | x <= -4 or x >= 2; **$-1 \le x < 5$**; x <= -3 or x > 3; $-6 < x \le 1$ | **$-1 \le x < 5$**; $-1 < x \le 5$; $-2 \le x < 5$; $-1 \le x < 10$ |
| $2 < 2x + 2 \le 14$ | $0 < x \le 2$; $-1 < x \le 6$; $-6 \le x < -3$; **$0 < x \le 6$** | $0 \le x < 6$; $x < 0$ or $x \ge 6$; $0 < x \le 12$; **$0 < x \le 6$** |
| $-1 < 4x - 1 \le 15$ | $-1 \le x < 1$; $-1 < x \le 4$; **$0 < x \le 4$**; $0 < x \le 5$ | $0 \le x < 4$; **$0 < x \le 4$**; $0 < x \le 16$; $x < 0$ or $x \ge 4$ |

## Prealgebra 8.4 on phones

| Question | Before | After |
| --- | --- | --- |
| $-5x + 2y = 12$ | **$y = \frac{5}{2}x + 6$**; $y = -\frac{2}{3}x - 4$; $y = x$; $y = 1$ | **$y = \frac{5}{2}x + 6$**; $y = 5x + 6$; $y = 6x + \frac{5}{2}$; $y = -\frac{5}{2}x + 6$ |
| $\text{Vertical line through } (-3, 0)$ | $y = \frac{1}{4}x - 3$; $y = \frac{3}{4}x - 5$; **$x = -3$**; $x = -6$ | $y = -3x$; **$x = -3$**; $y = -3$; $x = 3$ |
| $\text{Vertical line through } (-1, 0)$ | $y = \frac{4}{3}x$; $y = -6$; $y = -x + 5$; **$x = -1$** | **$x = -1$**; $y = -x$; $y = -1$; $x = 1$ |
| $\text{Vertical line through } (-4, 0)$ | $y = x + 5$; $y = -3$; **$x = -4$**; $y = \frac{1}{2}x - 3$ | $y = -4$; $x = 4$; **$x = -4$**; $y = -4x$ |
| $3x - 3y = -6$ | **$y = x + 2$**; $y = -\frac{5}{3}x + 3$; $y = -\frac{3}{4}x + 4$; $x = -6$ | $y = 2x + 1$; $y = -x + 2$; **$y = x + 2$**; $y = -3x + 2$ |
| $-5x + 2y = -8$ | $y = -\frac{5}{4}x - 4$; $y = -\frac{2}{3}x - 3$; $y = -2x - 5$; **$y = \frac{5}{2}x - 4$** | $y = -\frac{5}{2}x - 4$; $y = 5x - 4$; **$y = \frac{5}{2}x - 4$**; $y = -4x + \frac{5}{2}$ |

## Prealgebra 8.1

| Question | Before | After |
| --- | --- | --- |
| Where does the point (3, 0) lie on the coordinate plane? | Quadrant III; **x-axis**; Quadrant I; Quadrant II | Quadrant I; Quadrant II; Quadrant III; Quadrant IV; **x-axis**; y-axis |
| Where does the point (-3, 3) lie on the coordinate plane? | **Quadrant II**; Quadrant IV; Quadrant I; Quadrant III | Quadrant I; **Quadrant II**; Quadrant III; Quadrant IV; x-axis; y-axis |
| Where does the point (-2, -5) lie on the coordinate plane? | Quadrant IV; **Quadrant III**; Quadrant II; Quadrant I | Quadrant I; Quadrant II; **Quadrant III**; Quadrant IV; x-axis; y-axis |
| Where does the point (0, 4) lie on the coordinate plane? | Quadrant II; Quadrant I; **y-axis**; Quadrant III | Quadrant I; Quadrant II; Quadrant III; Quadrant IV; x-axis; **y-axis** |
| Where does the point (4, 4) lie on the coordinate plane? | Quadrant IV; Quadrant III; **Quadrant I**; Quadrant II | **Quadrant I**; Quadrant II; Quadrant III; Quadrant IV; x-axis; y-axis |
| Where does the point (1, -8) lie on the coordinate plane? | Quadrant II; **Quadrant IV**; Quadrant I; Quadrant III | Quadrant I; Quadrant II; Quadrant III; **Quadrant IV**; x-axis; y-axis |

## Algebra 1 9.2

| Question | Before | After |
| --- | --- | --- |
| The scores on an easy quiz are strongly left-skewed with two very low scores as outliers. Which pair best summarizes their center and spread? | **Median and IQR (resistant to skew and extreme outliers)**; Mean and IQR; Mean and Standard Deviation; Mode and Range | Mean and standard deviation; Median and standard deviation; **Median and IQR**; Mean and IQR |
| The baking times of 60 loaves of bread are symmetric and bell-shaped with no outliers. Which pair best summarizes their center and spread? | **Mean and Standard Deviation (captures every value cleanly on a symmetric shape)**; Mode and Range; Median and Range only; Mean and IQR | **Mean and standard deviation**; Mean and IQR; Median and IQR; Median and standard deviation |
| The widths of bolts from one machine are symmetric and bell-shaped with no outliers. Which pair best summarizes their center and spread? | Mode and Range; Mean and IQR; **Mean and Standard Deviation (captures every value cleanly on a symmetric shape)**; Median and Range only | Mean and IQR; Median and standard deviation; **Mean and standard deviation**; Median and IQR |
| The weights of apples from one orchard are symmetric and bell-shaped with no outliers. Which pair best summarizes their center and spread? | Mode and Range; Median and Range only; **Mean and Standard Deviation (captures every value cleanly on a symmetric shape)**; Mean and IQR | Mean and IQR; Median and IQR; **Mean and standard deviation**; Median and standard deviation |
| The donations to a food bank are strongly right-skewed with one very large gift as an outlier. Which pair best summarizes their center and spread? | Mode and Range; Mean and Standard Deviation; **Median and IQR (resistant to skew and extreme outliers)**; Mean and IQR | Mean and IQR; **Median and IQR**; Mean and standard deviation; Median and standard deviation |
| The reaction times of 80 drivers are symmetric and bell-shaped with no outliers. Which pair best summarizes their center and spread? | Mode and Range; Median and Range only; Mean and IQR; **Mean and Standard Deviation (captures every value cleanly on a symmetric shape)** | Mean and IQR; Median and IQR; Median and standard deviation; **Mean and standard deviation** |
| The salaries at a company are strongly right-skewed with three executive salaries as outliers. Which pair best summarizes their center and spread? | Mean and IQR; **Median and IQR (resistant to skew and extreme outliers)**; Mean and Standard Deviation; Mode and Range | Median and standard deviation; Mean and standard deviation; **Median and IQR**; Mean and IQR |
| A neighborhood's home-price distribution is strongly right-skewed with two multimillion-dollar outliers. Which pair best summarizes its center and spread? | Mean and IQR; **Median and IQR (resistant to skew and extreme outliers)**; Mean and Standard Deviation; Mode and Range | Median and standard deviation; Mean and standard deviation; **Median and IQR**; Mean and IQR |

## Algebra 1 9.1

The question reads the same. Each number is now separate, so the list can move to a second line.

- Find the **upper outlier fence** ($Q_3 + 1.5 \cdot \text{IQR}$) for the dataset: $36$, $12$, $15$, $21$, $30$, $33$, $27$, $24$, $18$, $19$, $25$.
- Find the **upper outlier fence** ($Q_3 + 1.5 \cdot \text{IQR}$) for the dataset: $17$, $22$, $21$, $13$, $23$, $29$, $18$, $27$, $19$, $25$, $15$.
- Find the **interquartile range (IQR)** for the dataset: $20$, $52$, $40$, $37$, $48$, $32$, $36$, $44$, $28$, $24$, $29$.
- Find the **upper outlier fence** ($Q_3 + 1.5 \cdot \text{IQR}$) for the dataset: $35$, $40$, $42$, $38$, $44$, $34$, $46$, $32$, $30$, $36$, $39$.
- Find the **upper outlier fence** ($Q_3 + 1.5 \cdot \text{IQR}$) for the dataset: $29$, $30$, $35$, $24$, $41$, $17$, $38$, $20$, $32$, $26$, $23$.

## Two follow-up fixes

**Algebra 1 9.2, watch-outs.** Every wrong answer was recorded as the "correlation is not causation" mistake, so a student could get an unrelated watch-out. There are now two that fit:

- **Choosing a pair:** Outliers or strong skew: use the median with the IQR. Symmetric with no outliers: use the mean with the standard deviation. Never mix the pairs.
- **Comparing two dot plots:** Standard deviation measures how far values are from the mean. The set with values farther from the mean has the larger one.

**Prealgebra 4.3, worked solutions.** The last line was too wide for a small phone. It is now two steps, for $3(x - 3) + 4 = 3x - 5$:

- **Before:** $-5 = -5 \implies \text{All Real Numbers}$
- **After:** $-5 = -5$ (Subtract 3x from both sides. The variable is gone, and the statement is true.) Then: All Real Numbers (A true statement with no variable means every real number is a solution.)

# Algebra 1 "spot the mistake": all 52

The correct reason is listed first here. The app mixes the order.

## 1.1 Point-Slope Form & Writing Linear Equations

**Before:** "Spot the Sign Flip." Find the mistake in converting slope $m = -2$ through $(-3, 4)$:

- Line 1: $y - 4 = -2(x - 3)$ **(mistake)**
- Line 2: $y = -2x + 10$

- Correct reason: Subtracting $x_1 = -3$ gives $(x + 3)$, not $(x - 3)$.
- Wrong reason: The slope $-2$ should be positive $+2$.
- Wrong reason: The $y$-value $4$ should be written as $y + 4$.

**After:** "Spot the First Mistake." Write the line with slope $-2$ through $(-3, 4)$ in slope-intercept form. Find the first line that contains a mistake.

- Line 1: $m = -2,\quad (x_1, y_1) = (-3, 4)$
- Line 2: $y - 4 = -2(x - 3)$ **(mistake)**
- Line 3: $y - 4 = -2x + 6$
- Line 4: $y = -2x + 10$

- Correct reason: Subtracting $-3$ gives $x + 3$, not $x - 3$.
- Wrong reason: The left side should be $y + 4$, not $y - 4$.
- Wrong reason: $-2$ times $-3$ should be $-6$, not $+6$.

**Check:** In $y = -2x + 10$, $x = -3$ gives $y = 16$. The line should pass through $(-3, 4)$.

**Corrected:** $\begin{gathered}y - 4 = -2(x + 3) \\ y = -2x - 2\end{gathered}$

## 1.2 Standard Form & Intercepts

**Before:** "Spot the Unscaled Constant." Identify the error when rewriting $y = \frac{3}{5}x + 2$ in standard form:

- Line 1: $5y = 3x + 2$ **(mistake)**
- Line 2: $3x - 5y = -2$

- Correct reason: The constant $+2$ must also be multiplied by $5$ to become $+10$.
- Wrong reason: Standard form allows fractions on $x$.
- Wrong reason: The $5y$ term should remain positive in the final line.

**After:** "Spot the First Mistake." Rewrite the equation in standard form. Find the first line that contains a mistake. $y = \frac{3}{5}x + 2$

- Line 1: $5y = 3x + 2$ **(mistake)**
- Line 2: $-3x + 5y = 2$
- Line 3: $3x - 5y = -2$

- Correct reason: The $2$ was not multiplied by $5$. It should become $10$.
- Wrong reason: $\frac{3}{5}x$ times $5$ should be $15x$, not $3x$. The $5$s do not cancel.
- Wrong reason: Only the $y$ should be multiplied by $5$. The $\frac{3}{5}x$ should stay.

**Check:** The point $(0, 2)$ is on the original line, but $3(0) - 5(2) = -10$, not $-2$.

**Corrected:** $\begin{gathered}5y = 3x + 10 \\ 3x - 5y = -10\end{gathered}$

## 1.3 Parallel & Perpendicular Lines

**Before:** "Spot the Missing Negative Sign." Find the mistake when finding a line perpendicular to $y = 2x - 3$ through $(4, 5)$:

- Line 1: $m_{\perp} = \frac{1}{2}$ **(mistake)**
- Line 2: $y - 5 = \frac{1}{2}(x - 4) \Rightarrow y = \frac{1}{2}x + 3$

- Correct reason: Perpendicular slopes must be opposite reciprocals: $-\frac{1}{2}$, not $+\frac{1}{2}$.
- Wrong reason: The reciprocal of $2$ is $-2$.
- Wrong reason: Point-slope form should use $x + 4$.

**After:** "Spot the First Mistake." Write the line through $(4, 5)$ that is perpendicular to $y = 2x - 3$. Find the first line that contains a mistake.

- Line 1: The slope of the given line is $2$.
- Line 2: The perpendicular slope is $\frac{1}{2}$. **(mistake)**
- Line 3: $y - 5 = \frac{1}{2}(x - 4)$
- Line 4: $y = \frac{1}{2}x + 3$

- Correct reason: The sign must change too, so the slope is $-\frac{1}{2}$.
- Wrong reason: The slope should stay $2$, the same as the given line.
- Wrong reason: The slope should be $-2$. Only the sign changes.

**Check:** Perpendicular slopes multiply to $-1$, but $2 \cdot \frac{1}{2} = 1$.

**Corrected:** $\begin{gathered}y - 5 = -\frac{1}{2}(x - 4) \\ y = -\frac{1}{2}x + 7\end{gathered}$

## 1.4 Linear Modeling & Word Problems

**Before:** "Spot the Swapped Rate." A gym charges a \$40 sign-up fee and \$25 per month. Spot the error:

- Line 1: $C = 40m + 25$ **(mistake)**
- Line 2: $C(6) = 40(6) + 25 = 265$

- Correct reason: The recurring monthly rate is \$25, so it should be $C = 25m + 40$.
- Wrong reason: The sign-up fee should be subtracted.
- Wrong reason: Six months should multiply both 40 and 25.

**After:** "Spot the First Mistake." A gym charges a \$40 sign-up fee and \$25 per month. Find the total cost for 6 months. Find the first line that contains a mistake.

- Line 1: Let $m$ be the number of months and $C$ the total cost in dollars.
- Line 2: $C = 40m + 25$ **(mistake)**
- Line 3: $C = 40(6) + 25$
- Line 4: $C = 265$

- Correct reason: The monthly rate and the one-time fee are in each other's places.
- Wrong reason: The sign-up fee should be subtracted from the monthly cost.
- Wrong reason: Both amounts should be multiplied by the number of months.

**Check:** Two months cost \$40 + \$25 + \$25 = \$90, but $40(2) + 25 = 105$.

**Corrected:** $\begin{gathered}C = 25m + 40 \\ C = 25(6) + 40 = 190\end{gathered}$

## 1.5 Literal Equations & Formula Rearrangement

**Before:** "Spot the Partial Division." Find the mistake when solving $Ax + By = C$ for $y$:

- Line 1: $By = C - Ax$
- Line 2: $y = \frac{C}{B} - Ax$ **(mistake)**

- Correct reason: Dividing by $B$ must divide both $C$ and $-Ax$, giving $y = \frac{C - Ax}{B}$.
- Wrong reason: You must add $Ax$ instead of subtracting it.
- Wrong reason: You should multiply both sides by $B$.

**After:** "Spot the First Mistake." Solve for $y$. Find the first line that contains a mistake. $Ax + By = C$

- Line 1: $Ax + By = C$
- Line 2: $By = C - Ax$
- Line 3: $y = \frac{C}{B} - Ax$ **(mistake)**

- Correct reason: $Ax$ was not divided by $B$. Every term must be.
- Wrong reason: $Ax$ should be added to both sides, not subtracted.
- Wrong reason: Both sides should be multiplied by $B$, not divided.

**Check:** Try $2x + 4y = 12$ at $x = 2$. The equation gives $y = 2$, but Line 3 gives $\frac{12}{4} - 2(2) = -1$.

**Corrected:** $y = \frac{C - Ax}{B}$

## 1.6 Absolute-Value Equations

**Before:** "Spot the Single-Branch Miss." Find what is missing in this solution of $|x + 4| - 3 = 6$:

- Line 1: $|x + 4| = 9$
- Line 2: $x + 4 = 9 \Rightarrow x = 5 \text{ (only solution)}$ **(mistake)**

- Correct reason: The negative branch $x + 4 = -9$ (giving $x = -13$) was omitted.
- Wrong reason: Adding $3$ to $6$ gives $3$, not $9$.
- Wrong reason: Absolute-value equations always have No Solution.

**After:** "Spot the First Mistake." Solve the equation. Find the first line that contains a mistake. $|x + 4| - 3 = 6$

- Line 1: $|x + 4| = 9$
- Line 2: $x + 4 = 9$ **(mistake)**
- Line 3: $x = 5$
- Line 4: The only solution is $x = 5$.

- Correct reason: $x + 4$ can also equal $-9$, so a second equation is missing.
- Wrong reason: $3$ should be subtracted from $6$, so the right side is $3$, not $9$.
- Wrong reason: The $4$ should be subtracted from $9$ before the bars are removed.

**Check:** Check $x = -13$: $|-13 + 4| - 3 = 9 - 3 = 6$. It works, but the work never finds it.

**Corrected:** $\begin{gathered}x + 4 = 9 \text{ or } x + 4 = -9 \\ x = 5 \text{ or } x = -13\end{gathered}$

## 1.7 Compound & Absolute-Value Inequalities

**Before:** "Spot the AND/OR Mix-Up." Find the mistake in solving $|x - 2| > 3$:

- Line 1: $-3 < x - 2 < 3$ **(mistake)**
- Line 2: $-1 < x < 5$

- Correct reason: $|x - 2| > 3$ means distance is GREATER than 3, which is an OR inequality ($x < -1$ or $x > 5$).
- Wrong reason: You must subtract $2$ instead of adding $2$.
- Wrong reason: The inequality symbols should be $\le$.

**After:** "Spot the First Mistake." Solve the inequality. Find the first line that contains a mistake. $|x - 2| > 3$

- Line 1: $-3 < x - 2 < 3$ **(mistake)**
- Line 2: $-3 + 2 < x < 3 + 2$
- Line 3: $-1 < x < 5$

- Correct reason: More than $3$ units away means two outside pieces, not one piece in between.
- Wrong reason: $x - 2 > 3$ is the only case, because a distance can never be negative.
- Wrong reason: The symbols should be $\le$, because a distance of exactly $3$ is allowed here.

**Check:** $x = 2$ is in $-1 < x < 5$, but $|2 - 2| = 0$, which is not greater than $3$.

**Corrected:** $\begin{gathered}x - 2 < -3 \text{ or } x - 2 > 3 \\ x < -1 \text{ or } x > 5\end{gathered}$

## 2.1 Solving Systems by Graphing

**Before:** "Spot the Unchecked Intersection." A student read the intersection of $y = x + 1$ and $y = -2x + 7$ as $(3, 4)$. Check the work:

- Line 1: $y = 3 + 1 = 4 \text{ (checks in Eq 1)}$
- Line 2: $\text{Therefore } (3, 4) \text{ solves the system.}$ **(mistake)**

- Correct reason: A solution must satisfy BOTH equations; $(3, 4)$ fails Eq 2 because $-2(3) + 7 = 1 \neq 4$.
- Wrong reason: $3 + 1$ is not $4$.
- Wrong reason: The lines are parallel and have no solution.

**After:** "Spot the First Mistake." From a graph, a student read $(3, 4)$ as the solution of $y = x + 1$ and $y = -2x + 7$. Then the student checked it. Find the first line that contains a mistake.

- Line 1: In $y = x + 1$, $x = 3$ gives $y = 4$.
- Line 2: So $(3, 4)$ is on the first line.
- Line 3: So $(3, 4)$ is the solution of the system. **(mistake)**

- Correct reason: The point must work in both equations, and it fails in the second.
- Wrong reason: $3 + 1$ is not $4$, so the point is not on the first line either.
- Wrong reason: The two lines have the same slope, so the system has no solution.

**Check:** In $y = -2x + 7$, $x = 3$ gives $y = 1$, not $4$. The point $(2, 3)$ works in both equations.

**Corrected:** $(2, 3)$

## 2.2 Solving Systems by Substitution

**Before:** "Spot the Dropped Negative." Find the mistake when solving $y = 4 - x$ and $2x - 3y = 8$:

- Line 1: $2x - 3(4 - x) = 8$
- Line 2: $2x - 12 - 3x = 8 \Rightarrow -x = 20$ **(mistake)**

- Correct reason: Multiplying $-3$ by $-x$ gives $+3x$, not $-3x$.
- Wrong reason: You must add $12$ to $2x$ first.
- Wrong reason: $-3 \cdot 4$ should be $+12$.

**After:** "Spot the First Mistake." Solve the system $y = 4 - x$ and $2x - 3y = 8$. Find the first line that contains a mistake.

- Line 1: $2x - 3(4 - x) = 8$
- Line 2: $2x - 12 - 3x = 8$ **(mistake)**
- Line 3: $-x - 12 = 8$
- Line 4: $x = -20$

- Correct reason: $-3$ times $-x$ is $+3x$, not $-3x$.
- Wrong reason: $-3$ times $4$ is $+12$, not $-12$.
- Wrong reason: $2x - 3x$ is $5x$, not $-x$.

**Check:** If $x = -20$, then $y = 24$, and $2(-20) - 3(24) = -112$, not $8$. The point $(4, 0)$ works in both equations.

**Corrected:** $\begin{gathered}2x - 12 + 3x = 8 \\ 5x = 20 \\ (4, 0)\end{gathered}$

## 2.3 Solving Systems by Elimination & Special Cases

**Before:** "Spot the Unscaled Constant." Identify the mistake when scaling $2x - y = 4$ by $3$:

- Line 1: $6x - 3y = 4$ **(mistake)**
- Line 2: $(6x - 3y) + (x + 3y) = 4 + 10 \Rightarrow 7x = 14$

- Correct reason: The right-hand constant $4$ must also be multiplied by $3$ to become $12$.
- Wrong reason: $-y$ times $3$ should be $+3y$.
- Wrong reason: Adding $6x + x$ gives $6x$.

**After:** "Spot the First Mistake." Solve the system $2x - y = 4$ and $x + 3y = 16$ for $x$. Find the first line that contains a mistake.

- Line 1: Multiply the first equation by $3$, so the $y$-terms are opposites.
- Line 2: $6x - 3y = 4$ **(mistake)**
- Line 3: $7x = 20$
- Line 4: $x = \frac{20}{7}$

- Correct reason: The $4$ was not multiplied by $3$. It should become $12$.
- Wrong reason: $-y$ times $3$ should be $+3y$, so the $y$-terms match.
- Wrong reason: Only the $y$-term should be multiplied. $2x$ should stay $2x$.

**Check:** The point $(4, 4)$ works in both original equations, but $6(4) - 3(4) = 12$, not $4$.

**Corrected:** $\begin{gathered}6x - 3y = 12 \\ 7x = 28 \\ x = 4\end{gathered}$

## 2.4 Choosing the Smartest System Strategy

**Before:** "Spot the Inefficient Choice." For $3x + 5y = 11$ and $2x - 5y = 4$, a student chose to isolate $y$ in equation 1:

- Line 1: $y = \frac{11 - 3x}{5}$
- Line 2: $\text{Substitution is the fastest method here.}$ **(mistake)**

- Correct reason: Adding the two equations directly cancels $+5y$ and $-5y$ immediately without fractions.
- Wrong reason: You cannot isolate $y$ in a linear equation.
- Wrong reason: The two lines are parallel.

**After:** "Spot the First Mistake." A student is choosing a method for the system $3x + 5y = 11$ and $2x - 5y = 4$. Find the first line that contains a mistake.

- Line 1: The $y$-terms are $5y$ and $-5y$.
- Line 2: Adding the equations leaves both variables. **(mistake)**
- Line 3: So the fastest first step is to solve the first equation for $y$.
- Line 4: $y = \frac{11 - 3x}{5}$

- Correct reason: $5y$ and $-5y$ are opposites, so adding removes $y$.
- Wrong reason: The equations cannot be added, because the $x$-terms differ.
- Wrong reason: The $y$-terms are both $5y$, so the equations should be subtracted.

**Check:** Adding gives $5x = 15$, so $x = 3$ in one step, with no fractions.

**Corrected:** $\begin{gathered}(3x + 5y) + (2x - 5y) = 15 \\ 5x = 15 \\ x = 3\end{gathered}$

## 2.5 Two-Variable Linear Inequalities & Feasible Regions

**Before:** "Spot the Unflipped Shading." Find the mistake in solving $3x - 2y \ge 6$ for $y$:

- Line 1: $-2y \ge -3x + 6$
- Line 2: $y \ge \frac{3}{2}x - 3 \text{ (shade above)}$ **(mistake)**

- Correct reason: Dividing by $-2$ must flip $\ge$ to $\le$, so the solution shades BELOW the solid line.
- Wrong reason: The boundary line should be dashed.
- Wrong reason: Dividing $+6$ by $-2$ gives $+3$.

**After:** "Spot the First Mistake." Solve for $y$, then describe the shading. Find the first line that contains a mistake. $3x - 2y \ge 6$

- Line 1: $-2y \ge -3x + 6$
- Line 2: $y \ge \frac{3}{2}x - 3$ **(mistake)**
- Line 3: Draw a solid line and shade above it.

- Correct reason: Dividing by $-2$ must flip the symbol to $\le$.
- Wrong reason: $6$ divided by $-2$ should be $3$, not $-3$.
- Wrong reason: $-3x$ divided by $-2$ should be negative, $-\frac{3}{2}x$.

**Check:** $(0, 0)$ is above the line, but $3(0) - 2(0) \ge 6$ is false.

**Corrected:** $y \le \frac{3}{2}x - 3 \text{, shade below}$

## 2.6 Systems Modeling & Constraint Word Problems

**Before:** "Spot the Wrong Target Variable." Using $x + y = 15$ and $12x + 7y = 140$ ($x =$ adult, $y =$ student), a student was asked for ADULT tickets:

- Line 1: $x = 7,\quad y = 8$
- Line 2: $\text{Final answer: } 8 \text{ adult tickets}$ **(mistake)**

- Correct reason: Adult tickets were defined as $x = 7$; $8$ is the number of student tickets.
- Wrong reason: $7 + 8$ does not equal $15$.
- Wrong reason: You must add $7 + 8$ to report $15$.

**After:** "Spot the First Mistake." Adult tickets cost \$12 and student tickets cost \$7. A group bought 15 tickets for \$140. How many were adult tickets? Let $x$ be adult tickets and $y$ be student tickets. Find the first line that contains a mistake.

- Line 1: $x + y = 15,\quad 12x + 7y = 140$
- Line 2: $12x + 7(15 - x) = 140$
- Line 3: $5x = 35$
- Line 4: $x = 7,\quad y = 8$
- Line 5: There were $8$ adult tickets. **(mistake)**

- Correct reason: $x$ counts adult tickets, so the answer is $7$, not $8$.
- Wrong reason: $12x - 7x$ should be $19x$, because the prices are added.
- Wrong reason: The answer should be $15$, because both kinds were bought.

**Check:** $8$ adult and $7$ student tickets cost $12(8) + 7(7) = 145$ dollars, not $140$.

**Corrected:** $x = 7 \text{ adult tickets}$

## 3.1 Functions, Relations & Function Notation $f(x)$

**Before:** "Spot the Bare Negative Square." Find the mistake when evaluating $f(-3)$ for $f(x) = x^2 + 2x$:

- Line 1: $f(-3) = -3^2 + 2(-3)$ **(mistake)**
- Line 2: $f(-3) = -9 - 6 = -15$

- Correct reason: Squaring the negative input requires parentheses: $(-3)^2 = +9$, not $-9$.
- Wrong reason: $2(-3)$ equals $+6$.
- Wrong reason: You should solve $x^2 + 2x = -3$ instead.

**After:** "Spot the First Mistake." Find $f(-3)$. Find the first line that contains a mistake. $f(x) = x^2 + 2x$

- Line 1: $f(-3) = -3^2 + 2(-3)$ **(mistake)**
- Line 2: $= -9 - 6$
- Line 3: $= -15$

- Correct reason: The input needs parentheses: $(-3)^2$ is $9$, not $-9$.
- Wrong reason: $-3$ is the output, so $x^2 + 2x = -3$ should be solved.
- Wrong reason: The $2$ should multiply $x^2$ as well as the $-3$.

**Check:** $(-3)^2$ means $(-3)(-3) = 9$, so $f(-3) = 9 - 6 = 3$.

**Corrected:** $\begin{gathered}f(-3) = (-3)^2 + 2(-3) \\ = 9 - 6 = 3\end{gathered}$

## 3.2 Domain & Range (Inequality & Interval Notation)

**Before:** "Spot the Axis Swap." A segment connects solid $(-2, 5)$ to open $(3, -1)$. A student wrote the range as $[-2, 3)$:

- Line 1: $\text{Endpoints: } (-2, 5) \text{ closed and } (3, -1) \text{ open}$
- Line 2: $\text{Range} = [-2, 3)$ **(mistake)**

- Correct reason: $[-2, 3)$ is the DOMAIN ($x$-values); the RANGE uses $y$-values from lowest to highest: $(-1, 5]$.
- Wrong reason: Both endpoints should be closed brackets.
- Wrong reason: The range should be written $[5, -1)$.

**After:** "Spot the First Mistake." A segment starts at $(-2, 5)$ with a closed dot and ends at $(3, -1)$ with an open dot. Write its range. Find the first line that contains a mistake.

- Line 1: A closed dot gets a square bracket, and an open dot gets a parenthesis.
- Line 2: The values go from $-2$ to $3$. **(mistake)**
- Line 3: $\text{Range} = [-2, 3)$

- Correct reason: $-2$ and $3$ are $x$-values. The range uses $y$-values.
- Wrong reason: Both dots are included, so the range is $[-2, 3]$.
- Wrong reason: The larger value should come first, so they go from $3$ to $-2$.

**Check:** The point $(-2, 5)$ is on the segment, but its $y$-value, $5$, is not in $[-2, 3)$.

**Corrected:** $\text{Range} = (-1, 5]$

## 3.3 Key Features of Graphs

**Before:** "Spot the y-Coordinate Interval Trap." An upward parabola has vertex $(-1, -6)$. Find the error:

- Line 1: $\text{The graph falls on the left and rises on the right.}$
- Line 2: $\text{Increasing on } (-6, \infty)$ **(mistake)**

- Correct reason: Increasing intervals use $x$-values, so the endpoint is $x = -1$, giving $(-1, \infty)$.
- Wrong reason: An upward parabola is never increasing.
- Wrong reason: It should be decreasing on $(-6, \infty)$.

**After:** "Spot the First Mistake." A parabola opens upward and has vertex $(-1, -6)$. Where is the function increasing? Find the first line that contains a mistake.

- Line 1: The graph falls, reaches its vertex, then rises.
- Line 2: The increase starts at the vertex.
- Line 3: The function is increasing on $(-6, \infty)$. **(mistake)**

- Correct reason: $-6$ is the $y$-value of the vertex. This interval uses $x$-values.
- Wrong reason: The interval should be $(-\infty, -6)$, to the left of the vertex.
- Wrong reason: The interval should be $[-6, \infty)$, because the vertex is a closed dot.

**Check:** $-4$ is in $(-6, \infty)$, but at $x = -4$ the graph is still falling toward $x = -1$.

**Corrected:** $\text{Increasing on } (-1, \infty)$

## 3.4 Average Rate of Change Over an Interval

**Before:** "Spot the Missing Run Denominator." For $f(x) = x^2$ on $[2, 5]$, spot the mistake:

- Line 1: $f(2) = 4, \quad f(5) = 25$
- Line 2: $\text{Average rate of change} = 25 - 4 = 21$ **(mistake)**

- Correct reason: You must divide $25 - 4$ by the interval width $5 - 2 = 3$, giving $7$.
- Wrong reason: $f(5)$ equals $10$, not $25$.
- Wrong reason: Average rate of change subtracts $4 - 25$.

**After:** "Spot the First Mistake." Find the average rate of change of $f(x) = x^2$ on $[2, 5]$. Find the first line that contains a mistake.

- Line 1: $f(2) = 4,\quad f(5) = 25$
- Line 2: $25 - 4 = 21$
- Line 3: The average rate of change is $21$. **(mistake)**

- Correct reason: $21$ still has to be divided by the change in $x$, which is $3$.
- Wrong reason: $21$ should be divided by $2$, the number of points that were used.
- Wrong reason: $21$ should be negative, because the first output is subtracted.

**Check:** From $x = 2$ to $x = 5$ is $3$ units. Rising $21$ over $3$ units is $7$ per unit.

**Corrected:** $\frac{25 - 4}{5 - 2} = \frac{21}{3} = 7$

## 3.5 Absolute-Value & Simple Piecewise Graphs

**Before:** "Spot the Boundary Branch Error." For $f(x) = 2x + 1$ ($x \le 3$) and $f(x) = x - 5$ ($x > 3$), a student evaluated $f(3)$:

- Line 1: $\text{Since } x = 3 \text{ is at the boundary, plug into the bottom rule.}$ **(mistake)**
- Line 2: $f(3) = 3 - 5 = -2$

- Correct reason: $3 > 3$ is false while $3 \le 3$ is true, so $f(3)$ must use the top branch ($2(3) + 1 = 7$).
- Wrong reason: You must average both branches at $x = 3$.
- Wrong reason: Piecewise functions are always undefined at the cutoff.

**After:** "Spot the First Mistake." A function uses $2x + 1$ when $x \le 3$ and $x - 5$ when $x > 3$. Find $f(3)$. Find the first line that contains a mistake.

- Line 1: The rules change at $x = 3$.
- Line 2: So $x = 3$ uses the second rule, $x - 5$. **(mistake)**
- Line 3: $f(3) = 3 - 5$
- Line 4: $f(3) = -2$

- Correct reason: $3 \le 3$ is true and $3 > 3$ is false, so the first rule applies.
- Wrong reason: Both rules apply at $x = 3$, so the two values should be averaged.
- Wrong reason: Neither rule applies at $x = 3$, so the function is undefined there.

**Check:** The first rule includes $x = 3$, so $f(3) = 2(3) + 1 = 7$.

**Corrected:** $f(3) = 2(3) + 1 = 7$

## 3.6 Arithmetic Sequences

**Before:** "Spot the Off-by-One Term Slip." Find the mistake when computing $a_{10}$ for $5, 9, 13, 17, \dots$:

- Line 1: $a_1 = 5,\quad d = 4$
- Line 2: $a_{10} = 5 + 10(4) = 45$ **(mistake)**

- Correct reason: The explicit formula uses $(n - 1) = 9$ steps from $a_1$, giving $5 + 9(4) = 41$.
- Wrong reason: The common difference is $-4$.
- Wrong reason: You must multiply $5$ by $10$ first.

**After:** "Spot the First Mistake." Find the 10th term of the sequence. Find the first line that contains a mistake. $5,\ 9,\ 13,\ 17,\ \dots$

- Line 1: $a_1 = 5,\quad d = 4$
- Line 2: $a_{10} = 5 + 10(4)$ **(mistake)**
- Line 3: $a_{10} = 5 + 40$
- Line 4: $a_{10} = 45$

- Correct reason: Term $10$ is only $9$ steps after term $1$, so use $9(4)$.
- Wrong reason: Term $10$ is $11$ steps from the start, so use $11(4)$.
- Wrong reason: The $5$ and $10$ should be added first, which gives $15(4)$.

**Check:** Use the same method for term $1$: $5 + 1(4) = 9$. But the first term is $5$.

**Corrected:** $a_{10} = 5 + (10 - 1)(4) = 41$

## 4.1 Exponent Fluency Review & Rational Exponents

**Before:** "Spot the Multiplying-Instead-of-Root Error." Find the mistake in evaluating $8^{2/3}$:

- Line 1: $8^{2/3} = 8 \cdot \frac{2}{3}$ **(mistake)**
- Line 2: $= \frac{16}{3}$

- Correct reason: An exponent is not multiplication by the base; $8^{2/3} = (\sqrt[3]{8})^2 = 2^2 = 4$.
- Wrong reason: $8 \cdot \frac{2}{3}$ equals $\frac{16}{24}$.
- Wrong reason: You must take the square root of 8 and cube it.

**After:** "Spot the First Mistake." Evaluate without a calculator. Find the first line that contains a mistake. $8^{2/3}$

- Line 1: $8^{2/3} = 8 \cdot \frac{2}{3}$ **(mistake)**
- Line 2: $= \frac{8 \cdot 2}{3}$
- Line 3: $= \frac{16}{3}$

- Correct reason: An exponent does not multiply the base. $\frac{2}{3}$ means cube root, then square.
- Wrong reason: The $2$ is the root and the $3$ is the power, so take a square root, then cube.
- Wrong reason: The fraction should be flipped first, so this should be $8$ times $\frac{3}{2}$.

**Check:** Cubing $8^{2/3}$ must give $8^2 = 64$. $4^3 = 64$ works, but $\left(\frac{16}{3}\right)^3$ is about $152$.

**Corrected:** $8^{2/3} = (\sqrt[3]{8})^2 = 2^2 = 4$

## 4.2 Exponential Functions & Graphs ($f(x)=a\cdot b^x$)

**Before:** "Spot the Non-Unit Step Ratio Trap." Given $f(0) = 3$ and $f(2) = 12$ for $f(x) = a \cdot b^x$, spot the error:

- Line 1: $a = 3$
- Line 2: $b = \frac{12}{3} = 4 \Rightarrow f(x) = 3 \cdot 4^x$ **(mistake)**

- Correct reason: Because $x$ jumped by $2$ (from $0$ to $2$), $b^2 = 4$, so $b = 2$ and $f(x) = 3 \cdot 2^x$.
- Wrong reason: $a$ should be $12$.
- Wrong reason: You should subtract $12 - 3 = 9$.

**After:** "Spot the First Mistake." Find $f(x) = a \cdot b^x$ if $f(0) = 3$ and $f(2) = 12$. Find the first line that contains a mistake.

- Line 1: $a = 3$
- Line 2: $\frac{f(2)}{f(0)} = \frac{12}{3} = 4$
- Line 3: $b = 4$ **(mistake)**
- Line 4: $f(x) = 3 \cdot 4^x$

- Correct reason: $x$ went up by $2$, so $b^2 = 4$ and $b = 2$.
- Wrong reason: $b$ should be $12 - 3 = 9$, the change in output.
- Wrong reason: $b$ should be $4 \cdot 2 = 8$, because $x$ went up by $2$.

**Check:** Check $x = 2$: $3 \cdot 4^2 = 48$, but $f(2)$ should be $12$.

**Corrected:** $\begin{gathered}b^2 = 4 \\ b = 2 \\ f(x) = 3 \cdot 2^x\end{gathered}$

## 4.3 Exponential Growth, Decay & Compound Multipliers

**Before:** "Spot the Rate-As-Base Error." A \$500 tablet loses $20\%$ of its value annually. Spot the error:

- Line 1: $r = 20\% = 0.20$
- Line 2: $V(t) = 500(0.20)^t$ **(mistake)**

- Correct reason: Losing $20\%$ leaves $80\%$, so the base must be $1 - 0.20 = 0.80$, not $0.20$.
- Wrong reason: $20\%$ as a decimal is $2.0$.
- Wrong reason: The base should be $1.20$.

**After:** "Spot the First Mistake." A \$500 tablet loses 20% of its value each year. Write a model for its value and find the value after 1 year. Find the first line that contains a mistake.

- Line 1: $20\% = 0.20$
- Line 2: $V(t) = 500(0.20)^t$ **(mistake)**
- Line 3: $V(1) = 500(0.20)$
- Line 4: $V(1) = 100$

- Correct reason: Losing $20\%$ leaves $80\%$, so the base should be $0.80$.
- Wrong reason: The value changes by $20\%$, so the base should be $1.20$.
- Wrong reason: The $20\%$ should be negative, so the base is $-0.20$.

**Check:** $20\%$ of \$500 is \$100. After losing \$100, the tablet is worth \$400, not \$100.

**Corrected:** $\begin{gathered}V(t) = 500(0.80)^t \\ V(1) = 400\end{gathered}$

## 4.4 Geometric Sequences

**Before:** "Spot the Exponent Index Error." Find the error when computing $a_4$ for $3, 6, 12, \dots$:

- Line 1: $a_1 = 3,\quad r = 2$
- Line 2: $a_4 = 3 \cdot 2^4 = 48$ **(mistake)**

- Correct reason: Term 4 uses exponent $4 - 1 = 3$, giving $3 \cdot 2^3 = 24$ (48 is $a_5$).
- Wrong reason: You must multiply $3 \cdot 2 = 6$ before raising to the 4th power.
- Wrong reason: The common ratio is $3$.

**After:** "Spot the First Mistake." Find the 4th term of the sequence. Find the first line that contains a mistake. $3,\ 6,\ 12,\ \dots$

- Line 1: $a_1 = 3,\quad r = 2$
- Line 2: $a_4 = 3 \cdot 2^4$ **(mistake)**
- Line 3: $a_4 = 3 \cdot 16$
- Line 4: $a_4 = 48$

- Correct reason: Term $4$ is $3$ steps after term $1$, so the exponent is $3$.
- Wrong reason: The $3$ and $2$ should be multiplied first, which gives $6^4$.
- Wrong reason: The base should be $3$, because the first two terms differ by $3$.

**Check:** List the terms: $3, 6, 12, 24$. The 4th term is $24$, and $48$ is the 5th.

**Corrected:** $a_4 = 3 \cdot 2^{4 - 1} = 24$

## 4.5 Linear vs. Exponential Growth Models

**Before:** "Spot the Table Classification Error." A student classified $(0, 6), (1, 12), (2, 18), (3, 24)$ as exponential:

- Line 1: $\frac{12}{6} = 2 \text{ so the table doubles!}$ **(mistake)**
- Line 2: $\text{Model: } f(x) = 6 \cdot 2^x$

- Correct reason: Always test at least TWO consecutive pairs: $\frac{18}{12} = 1.5 \neq 2$, while differences are constant ($+6$), so it is linear $6x + 6$.
- Wrong reason: The starting value should be $12$.
- Wrong reason: The table is quadratic.

**After:** "Spot the First Mistake." A table has the points $(0, 6)$, $(1, 12)$, $(2, 18)$ and $(3, 24)$. Write a model. Find the first line that contains a mistake.

- Line 1: $\frac{12}{6} = 2$
- Line 2: The outputs double each time. **(mistake)**
- Line 3: The model is exponential.
- Line 4: $f(x) = 6 \cdot 2^x$

- Correct reason: Only one pair was tested. The next ratio is $\frac{18}{12} = 1.5$, not $2$.
- Wrong reason: The outputs are cut in half each time, because $\frac{6}{12}$ is $\frac{1}{2}$.
- Wrong reason: The outputs triple each time, because $\frac{18}{6}$ is $3$.

**Check:** $6 \cdot 2^2 = 24$, but the table shows $18$ at $x = 2$. Each output is $6$ more than the one before.

**Corrected:** $f(x) = 6x + 6$

## 5.1 Adding & Subtracting Polynomials

**Before:** "Spot the Partial Sign Flip." Find the mistake in simplifying $(5x^2 + 2x - 1) - (3x^2 - 4x - 6)$:

- Line 1: $5x^2 + 2x - 1 - 3x^2 - 4x - 6$ **(mistake)**
- Line 2: $2x^2 - 2x - 7$

- Correct reason: The minus sign was only applied to $3x^2$; $-4x$ and $-6$ must flip to $+4x$ and $+6$.
- Wrong reason: $5x^2 - 3x^2$ equals $2x^4$.
- Wrong reason: Constants cannot be combined across parentheses.

**After:** "Spot the First Mistake." Simplify. Find the first line that contains a mistake. $(5x^2 + 2x - 1) - (3x^2 - 4x - 6)$

- Line 1: $5x^2 + 2x - 1 - 3x^2 - 4x - 6$ **(mistake)**
- Line 2: $5x^2 - 3x^2 + 2x - 4x - 1 - 6$
- Line 3: $2x^2 - 2x - 7$

- Correct reason: Only the sign of $3x^2$ changed. The signs of $-4x$ and $-6$ must change too.
- Wrong reason: The minus sign belongs only to the last term, so $3x^2$ should stay positive.
- Wrong reason: The parentheses should be multiplied, because two groups are side by side.

**Check:** At $x = 1$, the original is $6 - (-7) = 13$. Line 3 gives $2 - 2 - 7 = -7$.

**Corrected:** $\begin{gathered}5x^2 + 2x - 1 \\ {} - 3x^2 + 4x + 6 \\ = 2x^2 + 6x + 5\end{gathered}$

## 5.2 Multiplying Polynomials & Special Products

**Before:** "Spot the Freshman's Dream Error." Find the mistake in expanding $(2x + 5)^2$:

- Line 1: $(2x + 5)^2 = (2x)^2 + 5^2$ **(mistake)**
- Line 2: $= 4x^2 + 25$

- Correct reason: Exponents do not distribute across sums; $(2x + 5)(2x + 5)$ includes the middle term $+20x$.
- Wrong reason: $(2x)^2$ equals $2x^2$, not $4x^2$.
- Wrong reason: The constant should be $-25$.

**After:** "Spot the First Mistake." Expand. Find the first line that contains a mistake. $(2x + 5)^2$

- Line 1: $(2x + 5)^2 = (2x)^2 + 5^2$ **(mistake)**
- Line 2: $= 2^2 x^2 + 25$
- Line 3: $= 4x^2 + 25$

- Correct reason: A sum cannot be squared term by term. The $20x$ is missing.
- Wrong reason: The $2$ should stay outside, so the first term should be $2(x)^2$.
- Wrong reason: The $5$ should be doubled, not squared, so it should become $10$.

**Check:** At $x = 1$, $(2 + 5)^2 = 49$, but $4 + 25 = 29$.

**Corrected:** $(2x + 5)^2 = 4x^2 + 20x + 25$

## 5.3 Factoring Out the GCF & Factoring by Grouping

**Before:** "Spot the Incomplete GCF." Find why this GCF factorization of $8x^2 + 12x$ is incomplete:

- Line 1: $8x^2 + 12x = 2x(4x + 6)$ **(mistake)**
- Line 2: $\text{Completely factored!}$

- Correct reason: $4x + 6$ still shares a factor of $2$; the true GCF is $4x$, giving $4x(2x + 3)$.
- Wrong reason: You should not pull out $x$.
- Wrong reason: $2x(4x + 6)$ is not equivalent to $8x^2 + 12x$.

**After:** "Spot the First Mistake." Factor completely. Find the first line that contains a mistake. $8x^2 + 12x$

- Line 1: Both terms can be divided by $2x$.
- Line 2: $8x^2 + 12x = 2x(4x + 6)$
- Line 3: This is completely factored. **(mistake)**

- Correct reason: $4x + 6$ still has a common factor of $2$.
- Wrong reason: $4x + 6$ should be $10x$, so it is not finished.
- Wrong reason: $2x$ should be split into $2$ and $x$ to finish.

**Check:** $4x + 6 = 2(2x + 3)$, so the greatest common factor is $4x$, not $2x$.

**Corrected:** $8x^2 + 12x = 4x(2x + 3)$

## 5.4 Factoring Monic Quadratics ($x^2+bx+c$)

**Before:** "Spot the Neighbor Sign Trap." Find the mistake in factoring $x^2 + 5x - 6$:

- Line 1: $2 + 3 = 5 \text{ and } 2 \cdot 3 = 6$
- Line 2: $x^2 + 5x - 6 = (x + 2)(x + 3)$ **(mistake)**

- Correct reason: $(x + 2)(x + 3)$ multiplies to $+6$, not $-6$; we need opposite signs $(+6, -1)$ giving $(x + 6)(x - 1)$.
- Wrong reason: It should be $(x - 2)(x - 3)$.
- Wrong reason: $x^2 + 5x - 6$ is prime.

**After:** "Spot the First Mistake." Factor. Find the first line that contains a mistake. $x^2 + 5x - 6$

- Line 1: Find two numbers with a sum of $5$ and a product of $-6$.
- Line 2: Use $2$ and $3$. **(mistake)**
- Line 3: $x^2 + 5x - 6 = (x + 2)(x + 3)$

- Correct reason: The product of $2$ and $3$ is $6$, not $-6$. Use $6$ and $-1$.
- Wrong reason: The numbers should be $-2$ and $-3$, to make $-6$.
- Wrong reason: The numbers should be $1$ and $-6$, to make $-6$.

**Check:** $(x + 2)(x + 3) = x^2 + 5x + 6$. The last term should be $-6$.

**Corrected:** $\begin{gathered}x^2 + 5x - 6 \\ = (x + 6)(x - 1)\end{gathered}$

## 5.5 Factoring General Quadratics ($ax^2+bx+c$)

**Before:** "Spot the Skipped Grouping Step." Find the mistake in factoring $2x^2 + 5x + 3$:

- Line 1: $ac = 6 \Rightarrow u = 2,\; v = 3 \text{ since } 2 + 3 = 5$
- Line 2: $2x^2 + 5x + 3 = (x + 2)(x + 3)$ **(mistake)**

- Correct reason: You must split $5x$ into $2x + 3x$ and group: $2x(x + 1) + 3(x + 1) = (2x + 3)(x + 1)$.
- Wrong reason: $ac$ should equal $5$.
- Wrong reason: $2x^2 + 5x + 3$ is prime.

**After:** "Spot the First Mistake." Factor. Find the first line that contains a mistake. $2x^2 + 5x + 3$

- Line 1: $ac = 2 \cdot 3 = 6$
- Line 2: $2 + 3 = 5,\quad 2 \cdot 3 = 6$
- Line 3: $2x^2 + 5x + 3 = (x + 2)(x + 3)$ **(mistake)**

- Correct reason: The $2$ in $2x^2$ was ignored. Split $5x$ into $2x + 3x$, then group.
- Wrong reason: The signs are wrong. The factors should be $(x - 2)(x - 3)$.
- Wrong reason: The $2$ was left out of the answer. It goes in front: $2(x + 2)(x + 3)$.

**Check:** $(x + 2)(x + 3) = x^2 + 5x + 6$. It does not give back $2x^2$ or $3$.

**Corrected:** $\begin{gathered}2x^2 + 2x + 3x + 3 \\ = 2x(x + 1) + 3(x + 1) \\ = (2x + 3)(x + 1)\end{gathered}$

## 5.6 Special Patterns & Complete Multi-Step Factoring

**Before:** "Spot the Sum-of-Squares Myth." Find the mistake in factoring $x^2 + 16$:

- Line 1: $x^2 + 16 = (x + 4)(x + 4)$ **(mistake)**
- Line 2: $= (x + 4)^2$

- Correct reason: $(x + 4)^2 = x^2 + 8x + 16$, not $x^2 + 16$; $x^2 + 16$ is PRIME over the reals.
- Wrong reason: It should factor as $(x - 4)(x + 4)$.
- Wrong reason: You must pull out a GCF of $4$ first.

**After:** "Spot the First Mistake." Factor completely, using real numbers. Find the first line that contains a mistake. $x^2 + 16$

- Line 1: $x^2 + 16 = x^2 + 4^2$
- Line 2: $= (x + 4)(x + 4)$ **(mistake)**
- Line 3: $= (x + 4)^2$

- Correct reason: This product has a middle term, $8x$. A sum of squares is prime.
- Wrong reason: The factors should be $(x + 4)(x - 4)$, because both terms are squares.
- Wrong reason: The factors should be $(x + 8)(x + 2)$, because $8 \cdot 2 = 16$.

**Check:** At $x = 1$, $1^2 + 16 = 17$, but $(1 + 4)^2 = 25$.

**Corrected:** $x^2 + 16 \text{ is prime}$

## 5.7 Choosing the Smartest Factoring Strategy

**Before:** "Spot the Missed GCF Triage." A student factored $2x^2 + 10x + 12$ via AC method and submitted $(2x + 4)(x + 3)$:

- Line 1: $ac = 24 \Rightarrow (2x + 4)(x + 3)$
- Line 2: $\text{Completely factored!}$ **(mistake)**

- Correct reason: The factor $(2x + 4)$ still contains a GCF of $2$; pulling out GCF first yields $2(x + 2)(x + 3)$.
- Wrong reason: $(2x + 4)(x + 3)$ does not expand to $2x^2 + 10x + 12$.
- Wrong reason: It is a difference of squares.

**After:** "Spot the First Mistake." Factor completely. Find the first line that contains a mistake. $2x^2 + 10x + 12$

- Line 1: $2x^2 + 4x + 6x + 12$
- Line 2: $2x(x + 2) + 6(x + 2)$
- Line 3: $(2x + 6)(x + 2)$
- Line 4: This is completely factored. **(mistake)**

- Correct reason: $2x + 6$ still has a common factor of $2$.
- Wrong reason: $x + 2$ still has a common factor of $2$.
- Wrong reason: $2x + 6$ should be combined to make $8x$.

**Check:** $2x + 6 = 2(x + 3)$. Taking out the $2$ first also keeps the numbers smaller.

**Corrected:** $\begin{gathered}2(x^2 + 5x + 6) \\ = 2(x + 2)(x + 3)\end{gathered}$

## 6.1 Parabola Key Features & Standard Form

**Before:** "Spot the Axis Sign Slip." Find the mistake in locating the vertex of $f(x) = x^2 - 6x + 4$:

- Line 1: $h = \frac{-6}{2(1)} = -3$ **(mistake)**
- Line 2: $k = (-3)^2 - 6(-3) + 4 = 31 \Rightarrow (-3, 31)$

- Correct reason: The axis formula is $h = -\frac{b}{2a} = -\frac{-6}{2} = +3$, giving vertex $(3, -5)$.
- Wrong reason: $(-3)^2$ should be $-9$.
- Wrong reason: The $y$-intercept $4$ is always the vertex $y$-value.

**After:** "Spot the First Mistake." Find the vertex. Find the first line that contains a mistake. $f(x) = x^2 - 6x + 4$

- Line 1: $a = 1,\quad b = -6,\quad c = 4$
- Line 2: $h = \frac{-6}{2(1)} = -3$ **(mistake)**
- Line 3: $k = (-3)^2 - 6(-3) + 4 = 31$
- Line 4: $\text{Vertex: } (-3, 31)$

- Correct reason: The formula is $h = -\frac{b}{2a}$, so $h = \frac{6}{2} = 3$.
- Wrong reason: The formula is $h = \frac{b}{a}$, so $h = \frac{-6}{1} = -6$.
- Wrong reason: The formula is $h = \frac{c}{2a}$, so $h = \frac{4}{2} = 2$.

**Check:** The parabola opens upward, so its vertex is the lowest point. But $f(3) = -5$ is lower than $31$.

**Corrected:** $\begin{gathered}h = -\frac{-6}{2(1)} = 3 \\ k = -5 \\ (3, -5)\end{gathered}$

## 6.2 Vertex Form & Quadratic Transformations

**Before:** "Spot the Vertex-Form y-Intercept Trap." Find the mistake when finding the $y$-intercept of $f(x) = -(x - 2)^2 + 7$:

- Line 1: $\text{The constant at the end is } +7.$
- Line 2: $\text{So the } y\text{-intercept is } (0, 7).$ **(mistake)**

- Correct reason: $7$ is the vertex $y$-coordinate, not $f(0)$; plugging $x = 0$ gives $-( -2)^2 + 7 = -4 + 7 = 3$.
- Wrong reason: The vertex is at $(-2, 7)$.
- Wrong reason: A downward parabola has no $y$-intercept.

**After:** "Spot the First Mistake." Find the $y$-intercept. Find the first line that contains a mistake. $f(x) = -(x - 2)^2 + 7$

- Line 1: The vertex is $(2, 7)$.
- Line 2: The $y$-intercept is the number at the end, $7$. **(mistake)**
- Line 3: The graph crosses the $y$-axis at $(0, 7)$.

- Correct reason: $7$ is the $y$-value of the vertex. Substitute $x = 0$ instead.
- Wrong reason: The $y$-intercept is the number inside the parentheses, $-2$.
- Wrong reason: There is no $y$-intercept, because the parabola opens downward.

**Check:** $f(0) = -(0 - 2)^2 + 7 = -4 + 7 = 3$, not $7$.

**Corrected:** $\begin{gathered}f(0) = -(0 - 2)^2 + 7 = 3 \\ (0, 3)\end{gathered}$

## 6.3 Factored Form & Connecting Zeros to Intercepts

**Before:** "Spot the Zero-Sign Flip." Find the error when finding the axis of symmetry of $f(x) = (x + 5)(x - 1)$:

- Line 1: $\text{Zeros are } 5 \text{ and } -1$ **(mistake)**
- Line 2: $h = \frac{5 + (-1)}{2} = 2$

- Correct reason: Setting $x + 5 = 0$ and $x - 1 = 0$ gives zeros $-5$ and $+1$, whose midpoint is $h = -2$.
- Wrong reason: You must subtract the zeros instead of averaging them.
- Wrong reason: The axis of symmetry is always $x = 0$.

**After:** "Spot the First Mistake." Find the axis of symmetry. Find the first line that contains a mistake. $f(x) = (x + 5)(x - 1)$

- Line 1: The axis is halfway between the zeros.
- Line 2: The zeros are $5$ and $-1$. **(mistake)**
- Line 3: $x = \frac{5 + (-1)}{2}$
- Line 4: $x = 2$

- Correct reason: $x + 5 = 0$ gives $-5$, and $x - 1 = 0$ gives $1$.
- Wrong reason: $x + 5 = 0$ gives $5$, but $x - 1 = 0$ gives $1$.
- Wrong reason: The only zero is $-5$, from multiplying $5$ by $-1$.

**Check:** $f(5) = (10)(4) = 40$, so $5$ is not a zero. $f(-5) = 0$ and $f(1) = 0$.

**Corrected:** $x = \frac{-5 + 1}{2} = -2$

## 6.4 Comparing All Three Quadratic Forms

**Before:** "Spot the Wrong Spotlight Form." A question asked which equivalent form displays the $x$-intercepts of $f(x) = x^2 - 6x + 8$ as constants. A student picked $f(x) = (x - 3)^2 - 1$:

- Line 1: $f(x) = (x - 3)^2 - 1$
- Line 2: $\text{This form shows the } x\text{-intercepts directly.}$ **(mistake)**

- Correct reason: Vertex form shows the vertex $(3, -1)$; factored form $f(x) = (x - 2)(x - 4)$ displays the $x$-intercepts $2$ and $4$.
- Wrong reason: $(x - 3)^2 - 1$ is not equivalent to $x^2 - 6x + 8$.
- Wrong reason: Standard form always displays the $x$-intercepts.

**After:** "Spot the First Mistake." Find the $x$-intercepts of $f(x) = x^2 - 6x + 8$ by rewriting it. Find the first line that contains a mistake.

- Line 1: $f(x) = (x - 3)^2 - 1$
- Line 2: The numbers in this form are $3$ and $-1$.
- Line 3: So the $x$-intercepts are $3$ and $-1$. **(mistake)**

- Correct reason: This form shows the vertex, $(3, -1)$. Factored form shows the $x$-intercepts.
- Wrong reason: The signs are reversed. In this form, the $x$-intercepts are $-3$ and $1$.
- Wrong reason: This form shows the $y$-intercept, $-1$. Standard form shows the $x$-intercepts.

**Check:** $f(3) = -1$ and $f(-1) = 15$. Neither is $0$, so neither number is an $x$-intercept.

**Corrected:** $\begin{gathered}f(x) = (x - 2)(x - 4) \\ x = 2,\; 4\end{gathered}$

## 6.5 Projectile & Area Optimization Modeling

**Before:** "Spot the Stopped-at-Time Error." For $h(t) = -16t^2 + 64t + 5$, find the error in answering 'What is the maximum height?':

- Line 1: $t = -\frac{64}{2(-16)} = 2$
- Line 2: $\text{Maximum height} = 2 \text{ feet}$ **(mistake)**

- Correct reason: $t = 2$ is the TIME in seconds; plugging $t = 2$ into $h(t)$ gives the maximum height $69$ feet.
- Wrong reason: $t$ should be $-2$.
- Wrong reason: The maximum height is always the constant $5$.

**After:** "Spot the First Mistake." A ball's height in feet after $t$ seconds is $h(t) = -16t^2 + 64t + 5$. Find its maximum height. Find the first line that contains a mistake.

- Line 1: $t = -\frac{64}{2(-16)}$
- Line 2: $t = 2$
- Line 3: The maximum height is $2$ feet. **(mistake)**

- Correct reason: $2$ is the time in seconds. Substitute it into $h(t)$ to find the height.
- Wrong reason: $2$ is half of the height. Double it to include the way up and the way down.
- Wrong reason: The maximum height is the constant, $5$ feet, because that is where it starts.

**Check:** The ball starts $5$ feet up, so its highest point cannot be $2$ feet.

**Corrected:** $\begin{gathered}h(2) = -16(2)^2 + 64(2) + 5 \\ = 69 \text{ feet}\end{gathered}$

## 7.1 Square-Root Property & Zero-Product Property

**Before:** "Spot the Missing Zero Trap." Find the mistake in solving $x^2 - 3x = 10$:

- Line 1: $x(x - 3) = 10$
- Line 2: $x = 10 \text{ or } x - 3 = 10 \Rightarrow x = 10,\; 13$ **(mistake)**

- Correct reason: The Zero-Product Property only works when the right side is $0$; rewrite as $x^2 - 3x - 10 = 0 \Rightarrow (x - 5)(x + 2) = 0$.
- Wrong reason: $x^2 - 3x$ cannot be factored as $x(x - 3)$.
- Wrong reason: There are no real solutions.

**After:** "Spot the First Mistake." Solve. Find the first line that contains a mistake. $x^2 - 3x = 10$

- Line 1: $x(x - 3) = 10$
- Line 2: $x = 10 \text{ or } x - 3 = 10$ **(mistake)**
- Line 3: $x = 10 \text{ or } x = 13$

- Correct reason: This step works only when the product equals $0$, not $10$.
- Wrong reason: This step should divide $10$ by $2$, so each factor equals $5$.
- Wrong reason: This step should use only $x - 3 = 10$, because $x$ is alone.

**Check:** Check $x = 10$: $10^2 - 3(10) = 70$, not $10$.

**Corrected:** $\begin{gathered}x^2 - 3x - 10 = 0 \\ (x - 5)(x + 2) = 0 \\ x = 5,\; -2\end{gathered}$

## 7.2 Completing the Square

**Before:** "Spot the Unbalanced Right Side." Find the mistake in completing the square for $x^2 + 6x = 7$:

- Line 1: $x^2 + 6x + 9 = 7$ **(mistake)**
- Line 2: $(x + 3)^2 = 7 \Rightarrow x = -3 \pm \sqrt{7}$

- Correct reason: Adding $9$ to the left side requires adding $9$ to the right side too, giving $(x + 3)^2 = 16$ and $x = 1, -7$.
- Wrong reason: Half of $6$ squared is $36$.
- Wrong reason: The left side factors as $(x - 3)^2$.

**After:** "Spot the First Mistake." Solve by completing the square. Find the first line that contains a mistake. $x^2 + 6x = 7$

- Line 1: $\left(\frac{6}{2}\right)^2 = 9$
- Line 2: $x^2 + 6x + 9 = 7$ **(mistake)**
- Line 3: $(x + 3)^2 = 7$
- Line 4: $x = -3 \pm \sqrt{7}$

- Correct reason: $9$ was added to only one side. The right side should be $16$.
- Wrong reason: $9$ should be subtracted on the right. That side should be $-2$.
- Wrong reason: $9$ should replace the $6x$. The left side should be $x^2 + 9$.

**Check:** $x = 1$ is a solution, because $1^2 + 6(1) = 7$. But $-3 \pm \sqrt{7}$ is never $1$.

**Corrected:** $(x + 3)^2 = 16 \Rightarrow x = 1,\; -7$

## 7.3 The Quadratic Formula & Exact Radical Roots

**Before:** "Spot the Discriminant Sign Error." Find the mistake in solving $x^2 - 4x - 5 = 0$:

- Line 1: $a = 1,\; b = -4,\; c = -5$
- Line 2: $\Delta = -4^2 - 4(1)(-5) = -16 + 20 = 4$ **(mistake)**

- Correct reason: $b^2 = (-4)^2 = +16$, not $-16$; the true discriminant is $16 + 20 = 36$, giving roots $5$ and $-1$.
- Wrong reason: $-4(1)(-5)$ equals $-20$.
- Wrong reason: $a$ should equal $0$.

**After:** "Spot the First Mistake." Solve with the Quadratic Formula. Find the first line that contains a mistake. $x^2 - 4x - 5 = 0$

- Line 1: $a = 1,\quad b = -4,\quad c = -5$
- Line 2: $b^2 - 4ac = -4^2 - 4(1)(-5)$ **(mistake)**
- Line 3: $= -16 + 20 = 4$
- Line 4: $x = \frac{4 \pm 2}{2} = 3,\; 1$

- Correct reason: $b$ needs parentheses: $(-4)^2$ is $16$, not $-16$.
- Wrong reason: $c$ should be $5$, because $4ac$ cannot be negative.
- Wrong reason: $b^2$ should be $4 \cdot 2 = 8$, because $b$ is doubled.

**Check:** $x = 5$ is a solution, because $25 - 20 - 5 = 0$. The work gives only $3$ and $1$.

**Corrected:** $\begin{gathered}(-4)^2 - 4(1)(-5) = 36 \\ x = 5,\; -1\end{gathered}$

## 7.4 The Discriminant & Number of Real Solutions

**Before:** "Spot the Delta = 0 Misreading." Find the mistake in classifying $x^2 - 6x + 9 = 0$:

- Line 1: $\Delta = (-6)^2 - 4(1)(9) = 36 - 36 = 0$
- Line 2: $\text{Since } \Delta = 0, \text{ there are } 0 \text{ real solutions.}$ **(mistake)**

- Correct reason: $\Delta = 0$ means 1 repeated real solution ($x = 3$), NOT 0 solutions; 0 real solutions happens only when $\Delta < 0$.
- Wrong reason: $(-6)^2$ equals $-36$.
- Wrong reason: There are 2 distinct real solutions.

**After:** "Spot the First Mistake." How many real solutions does the equation have? Find the first line that contains a mistake. $x^2 - 6x + 9 = 0$

- Line 1: $\Delta = (-6)^2 - 4(1)(9)$
- Line 2: $\Delta = 36 - 36 = 0$
- Line 3: There are $0$ real solutions. **(mistake)**

- Correct reason: $\Delta = 0$ means one repeated real solution. A negative $\Delta$ means none.
- Wrong reason: $\Delta = 0$ means two different real solutions, one for each sign in $\pm$.
- Wrong reason: $\Delta = 0$ means infinitely many real solutions, because $0 = 0$ is always true.

**Check:** Check $x = 3$: $3^2 - 6(3) + 9 = 0$. So there is a real solution.

**Corrected:** $\begin{gathered}\Delta = 0 \\ x = 3 \\ \text{(one repeated solution)}\end{gathered}$

## 7.5 Choosing the Smartest Quadratic Strategy

**Before:** "Spot the Unnecessary Expansion." For $4(x - 1)^2 = 36$, a student expanded the entire equation first:

- Line 1: $4(x^2 - 2x + 1) = 36 \Rightarrow 4x^2 - 8x - 32 = 0$
- Line 2: $\text{The Quadratic Formula is the smartest first move here.}$ **(mistake)**

- Correct reason: Dividing by $4$ gives $(x - 1)^2 = 9$, so the Square-Root Property finishes immediately with $x = 4, -2$.
- Wrong reason: $(x - 1)^2$ expands to $x^2 - 1$.
- Wrong reason: The equation has no real solutions.

**After:** "Spot the First Mistake." A student is choosing a method to solve this equation. Find the first line that contains a mistake. $4(x - 1)^2 = 36$

- Line 1: $(x - 1)^2 = 9$
- Line 2: Taking square roots works only when one side is $0$. **(mistake)**
- Line 3: So expand and move the $9$: $x^2 - 2x - 8 = 0$.
- Line 4: Then use the Quadratic Formula.

- Correct reason: Only the Zero-Product Property needs $0$. This is ready for square roots.
- Wrong reason: Taking square roots works only when both sides are negative numbers.
- Wrong reason: Square roots never work here, because $x - 1$ has two terms, not one.

**Check:** $x - 1 = 3$ or $x - 1 = -3$, so $x = 4$ or $x = -2$. Check: $4(4 - 1)^2 = 36$ and $4(-2 - 1)^2 = 36$.

**Corrected:** $\begin{gathered}(x - 1)^2 = 9 \\ x - 1 = \pm 3 \\ x = 4,\; -2\end{gathered}$

## 7.6 Linear–Quadratic Systems

**Before:** "Spot the Sign Error Moving Terms." Find the mistake when solving $y = x^2 + x - 2$ and $y = 3x + 1$:

- Line 1: $x^2 + x - 2 = 3x + 1$
- Line 2: $x^2 - 2x - 1 = 0$ **(mistake)**

- Correct reason: Subtracting $+1$ from $-2$ gives $-3$, not $-1$, yielding $x^2 - 2x - 3 = 0$ and $x = 3, -1$.
- Wrong reason: $x - 3x$ equals $+2x$.
- Wrong reason: The parabola and line never intersect.

**After:** "Spot the First Mistake." Find the $x$-values where $y = x^2 + x - 2$ meets $y = 3x + 1$. Find the first line that contains a mistake.

- Line 1: $x^2 + x - 2 = 3x + 1$
- Line 2: $x^2 - 2x - 1 = 0$ **(mistake)**
- Line 3: $x = \frac{2 \pm \sqrt{8}}{2}$
- Line 4: $x = 1 \pm \sqrt{2}$

- Correct reason: $-2 - 1$ is $-3$, so the constant should be $-3$.
- Wrong reason: $x - 3x$ is $4x$, so the middle term should be $4x$.
- Wrong reason: $-2 + 1$ is $1$, so the constant should be positive.

**Check:** Check $x = 3$: $3^2 + 3 - 2 = 10$ and $3(3) + 1 = 10$. The graphs meet there, but the work misses it.

**Corrected:** $\begin{gathered}x^2 - 2x - 3 = 0 \\ (x - 3)(x + 1) = 0 \\ x = 3,\; -1\end{gathered}$

## 8.1 Simplifying Square Roots & Variable Radicals

**Before:** "Spot the Leftover Square Inside." Identify why this simplification of $\sqrt{48x^5}$ ($x \ge 0$) is incomplete:

- Line 1: $\sqrt{48x^5} = \sqrt{4 \cdot 12 \cdot x^2 \cdot x^3}$
- Line 2: $= 2x\sqrt{12x^3}$ **(mistake)**

- Correct reason: Both $12$ (divisible by $4$) and $x^3$ (contains $x^2$) still hide squares; the fully simplified form is $4x^2\sqrt{3x}$.
- Wrong reason: $2x\sqrt{12x^3}$ is not equivalent to $\sqrt{48x^5}$.
- Wrong reason: Odd powers of $x$ cannot be simplified under a square root.

**After:** "Spot the First Mistake." Simplify completely. Assume $x \ge 0$. Find the first line that contains a mistake. $\sqrt{48x^5}$

- Line 1: $\sqrt{4x^2 \cdot 12x^3}$
- Line 2: $= 2x\sqrt{12x^3}$
- Line 3: This is completely simplified. **(mistake)**

- Correct reason: $12$ and $x^3$ still have square factors: $4$ and $x^2$.
- Wrong reason: $2x$ should be multiplied by $12x^3$ to finish simplifying.
- Wrong reason: $12x^3$ should be divided by $2$, because this is a square root.

**Check:** $12 = 4 \cdot 3$ and $x^3 = x^2 \cdot x$, so another $2x$ comes out.

**Corrected:** $2x \cdot 2x\sqrt{3x} = 4x^2\sqrt{3x}$

## 8.2 Adding & Subtracting Radical Expressions

**Before:** "Spot the Radicand Addition Trap." Find the mistake in simplifying $\sqrt{12} + \sqrt{27}$:

- Line 1: $\sqrt{12} + \sqrt{27} = \sqrt{12 + 27}$ **(mistake)**
- Line 2: $= \sqrt{39}$

- Correct reason: Radicals cannot be added under one root; simplify first to $2\sqrt{3} + 3\sqrt{3} = 5\sqrt{3}$.
- Wrong reason: $12 + 27$ equals $49$.
- Wrong reason: $\sqrt{39}$ simplifies to $3\sqrt{13}$.

**After:** "Spot the First Mistake." Simplify. Find the first line that contains a mistake. $\sqrt{12} + \sqrt{27}$

- Line 1: $\sqrt{12} + \sqrt{27} = \sqrt{12 + 27}$ **(mistake)**
- Line 2: $= \sqrt{39}$
- Line 3: $39$ has no square factors, so this is the answer.

- Correct reason: The two roots cannot be added under one radical. Simplify each one first.
- Wrong reason: The two roots should be multiplied, because both have a radical sign in front.
- Wrong reason: The numbers should be subtracted under the radical, which gives $\sqrt{15}$.

**Check:** $\sqrt{12} + \sqrt{27}$ is about $3.46 + 5.20 = 8.66$, but $\sqrt{39}$ is about $6.24$.

**Corrected:** $2\sqrt{3} + 3\sqrt{3} = 5\sqrt{3}$

## 8.3 Multiplying Radicals & Rationalizing Denominators

**Before:** "Spot the Inside-Outside Cancellation Trap." Find the mistake in rationalizing $\frac{6}{\sqrt{3}}$:

- Line 1: $\frac{6}{\sqrt{3}} \cdot \frac{\sqrt{3}}{\sqrt{3}} = \frac{6\sqrt{3}}{3}$
- Line 2: $= 6\sqrt{1} = 6$ **(mistake)**

- Correct reason: Only outside numbers cancel with outside numbers: $\frac{6}{3} = 2$, leaving $2\sqrt{3}$.
- Wrong reason: $\sqrt{3} \cdot \sqrt{3}$ equals $9$.
- Wrong reason: You cannot rationalize $\frac{6}{\sqrt{3}}$.

**After:** "Spot the First Mistake." Rationalize the denominator. Find the first line that contains a mistake. $\frac{6}{\sqrt{3}}$

- Line 1: $\frac{6}{\sqrt{3}} \cdot \frac{\sqrt{3}}{\sqrt{3}} = \frac{6\sqrt{3}}{3}$
- Line 2: $= 6\sqrt{1}$ **(mistake)**
- Line 3: $= 6$

- Correct reason: The bottom $3$ is outside the root, so it divides the $6$.
- Wrong reason: The bottom $3$ should also be under a root before dividing.
- Wrong reason: The bottom $3$ divides both numbers, so this is $2\sqrt{1}$.

**Check:** $\frac{6}{\sqrt{3}}$ is about $3.46$, not $6$. $2\sqrt{3}$ is also about $3.46$.

**Corrected:** $\frac{6\sqrt{3}}{3} = 2\sqrt{3}$

## 8.4 Solving Radical Equations & Extraneous Solutions

**Before:** "Spot the Unchecked Extraneous Root." Find the mistake in solving $\sqrt{x + 7} = x + 1$:

- Line 1: $x + 7 = x^2 + 2x + 1 \Rightarrow x^2 + x - 6 = 0$
- Line 2: $(x + 3)(x - 2) = 0 \Rightarrow \text{Solutions: } x = -3 \text{ and } x = 2$ **(mistake)**

- Correct reason: Plugging $x = -3$ into the original equation gives $\sqrt{4} = -2$ (false), so $x = -3$ is extraneous and only $x = 2$ is valid.
- Wrong reason: $(x + 1)^2$ equals $x^2 + 1$.
- Wrong reason: Both roots are extraneous.

**After:** "Spot the First Mistake." Solve. Find the first line that contains a mistake. $\sqrt{x + 7} = x + 1$

- Line 1: $x + 7 = x^2 + 2x + 1$
- Line 2: $0 = x^2 + x - 6$
- Line 3: $0 = (x + 3)(x - 2)$
- Line 4: The solutions are $x = -3$ and $x = 2$. **(mistake)**

- Correct reason: $-3$ was not checked. It fails in the original equation.
- Wrong reason: The signs are not reversed. The solutions are $3$ and $-2$.
- Wrong reason: $2$ was not checked. It fails in the original equation.

**Check:** Check $x = -3$: the left side is $\sqrt{4} = 2$, but the right side is $-3 + 1 = -2$.

**Corrected:** $x = 2$

## 8.5 Distance, Midpoint & Radical Modeling

**Before:** "Spot the Unsimplified Square-Root Distribution." Find the mistake when computing distance from $(0, 0)$ to $(3, 4)$:

- Line 1: $d = \sqrt{3^2 + 4^2}$
- Line 2: $= \sqrt{3^2} + \sqrt{4^2} = 3 + 4 = 7$ **(mistake)**

- Correct reason: You cannot split a square root across addition; add inside first: $\sqrt{9 + 16} = \sqrt{25} = 5$.
- Wrong reason: $3^2$ equals $6$.
- Wrong reason: Distance should subtract $4^2 - 3^2$.

**After:** "Spot the First Mistake." Find the distance from $(0, 0)$ to $(3, 4)$. Find the first line that contains a mistake.

- Line 1: $d = \sqrt{3^2 + 4^2}$
- Line 2: $d = \sqrt{3^2} + \sqrt{4^2}$ **(mistake)**
- Line 3: $d = 3 + 4$
- Line 4: $d = 7$

- Correct reason: A root cannot be split across addition. Add $9 + 16$ first.
- Wrong reason: The two roots should be multiplied, which gives $3 \cdot 4 = 12$.
- Wrong reason: The squares should be subtracted, which gives $\sqrt{16 - 9}$.

**Check:** Going $3$ across and then $4$ up is a path of $7$. The straight distance must be shorter.

**Corrected:** $d = \sqrt{9 + 16} = \sqrt{25} = 5$

## 9.1 Dot Plots, Box Plots, IQR & Outliers

**Before:** "Spot the Missing IQR Error." Given $Q_1 = 14$ and $Q_3 = 22$, a student computed the upper outlier fence as $22 + 1.5(22) = 55$:

- Line 1: $\text{IQR} = 22 - 14 = 8$
- Line 2: $\text{Upper Fence} = Q_3 + 1.5 \cdot Q_3 = 55$ **(mistake)**

- Correct reason: Multiply $1.5$ by the IQR ($8$), not by $Q_3$: $22 + 1.5(8) = 34$.
- Wrong reason: The IQR is $22 + 14 = 36$.
- Wrong reason: Outlier fences subtract $1.5 \cdot \text{IQR}$ from $Q_3$.

**After:** "Spot the First Mistake." A data set has $Q_1 = 14$ and $Q_3 = 22$. Find the upper outlier fence. Find the first line that contains a mistake.

- Line 1: $\text{IQR} = 22 - 14 = 8$
- Line 2: $\text{Upper fence} = 22 + 1.5(22)$ **(mistake)**
- Line 3: $= 22 + 33$
- Line 4: $= 55$

- Correct reason: $1.5$ should multiply the IQR, which is $8$, not $Q_3$.
- Wrong reason: $1.5$ should multiply $Q_1$, which is $14$, not $Q_3$.
- Wrong reason: $1.5(22)$ should be subtracted from $Q_3$, not added.

**Check:** The fence should be $1.5$ box widths above $Q_3$. The box is $8$ wide, so that is $12$ above, at $34$.

**Corrected:** $\begin{gathered}\text{Upper fence} \\ = 22 + 1.5(8) = 34\end{gathered}$

## 9.2 Center, Spread & Standard Deviation

**Before:** "Spot the Outlier Metric Mistake." A company's salaries have 49 workers earning \$50k–\$70k and 1 CEO earning \$900k. A student chose Mean and SD:

- Line 1: $\text{Use Mean and Standard Deviation because they use every salary.}$ **(mistake)**
- Line 2: $\text{That gives the most typical worker salary.}$

- Correct reason: The \$900k outlier strongly skews the data right, so Median and IQR give the accurate typical center and spread.
- Wrong reason: Outliers increase the median more than the mean.
- Wrong reason: Standard deviation is unaffected by outliers.

**After:** "Spot the First Mistake." At a company, 49 workers earn between \$50,000 and \$70,000, and the owner earns \$900,000. Describe a typical salary and the spread. Find the first line that contains a mistake.

- Line 1: One salary is far above the others.
- Line 2: The mean uses every salary, so it best shows a typical one. **(mistake)**
- Line 3: Report the mean and the standard deviation.

- Correct reason: The outlier pulls the mean up. The median stays near a typical salary.
- Wrong reason: The mean leaves out the outlier. It uses only the middle salaries.
- Wrong reason: The mean is always lower than the median when one value is very high.

**Check:** Suppose the 49 workers average \$60,000. With the owner, the mean is \$76,800, which is more than any of the 49 workers earn.

**Corrected:** $\text{Use the median and IQR.}$

## 9.3 Two-Way Frequency Tables & Conditional Frequencies

**Before:** "Spot the Wrong Denominator." In a survey of 120 people, 50 drink coffee and 30 of those coffee drinkers also prefer mornings. Find $P(\text{Morning} \mid \text{Coffee})$:

- Line 1: $\text{Overlap (Morning and Coffee)} = 30$
- Line 2: $P(\text{Morning} \mid \text{Coffee}) = \frac{30}{120} = \frac{1}{4}$ **(mistake)**

- Correct reason: Because the condition is Coffee, the denominator must be the 50 coffee drinkers, giving $\frac{30}{50} = \frac{3}{5}$.
- Wrong reason: The numerator should be $50$.
- Wrong reason: You must add $30 + 50$ in the denominator.

**After:** "Spot the First Mistake." Of 120 people surveyed, 50 drink coffee, and 30 of those 50 also prefer mornings. Find $P(\text{Morning} \mid \text{Coffee})$. Find the first line that contains a mistake.

- Line 1: $30$ people are in both groups.
- Line 2: Divide by everyone surveyed, $120$. **(mistake)**
- Line 3: $P(\text{Morning} \mid \text{Coffee}) = \frac{30}{120}$
- Line 4: $= \frac{1}{4}$

- Correct reason: Only coffee drinkers count here, so divide by $50$.
- Wrong reason: Everyone else counts here, so divide by $120 - 50 = 70$.
- Wrong reason: Both groups count here, so divide by $30 + 50 = 80$.

**Check:** $30$ of the $50$ coffee drinkers prefer mornings. That is more than half, so $\frac{1}{4}$ is too small.

**Corrected:** $\begin{gathered}P(\text{Morning} \mid \text{Coffee}) \\ = \frac{30}{50} = \frac{3}{5}\end{gathered}$

## 9.4 Scatter Plots, Line of Best Fit & Residuals

**Before:** "Spot the Reversed Residual." For $\hat{y} = 2x + 10$ and actual point $(5, 16)$, find the error:

- Line 1: $\hat{y} = 2(5) + 10 = 20$
- Line 2: $e = 20 - 16 = +4$ **(mistake)**

- Correct reason: Residual is Actual minus Predicted ($16 - 20 = -4$), not Predicted minus Actual.
- Wrong reason: $2(5) + 10$ equals $17$.
- Wrong reason: Residuals are always positive.

**After:** "Spot the First Mistake." The line of best fit is $\hat{y} = 2x + 10$. Find the residual for the data point $(5, 16)$. Find the first line that contains a mistake.

- Line 1: $\hat{y} = 2(5) + 10 = 20$
- Line 2: $e = 20 - 16$ **(mistake)**
- Line 3: $e = 4$

- Correct reason: A residual is actual minus predicted: $16 - 20$.
- Wrong reason: A residual uses the $x$-value, so use $20 - 5$.
- Wrong reason: A residual adds the two values, so use $20 + 16$.

**Check:** The point $(5, 16)$ is below the line, which is at $20$ there. So the residual must be negative.

**Corrected:** $e = y - \hat{y} = 16 - 20 = -4$

## 9.5 Residual Plots & Correlation vs. Causation

**Before:** "Spot the Causation Fallacy." A study found $r = 0.88$ between children's shoe size and reading speed. Spot the invalid conclusion:

- Line 1: $\text{There is a strong positive linear correlation } (r = 0.88).$
- Line 2: $\text{Therefore, buying larger shoes will cause children to read faster.}$ **(mistake)**

- Correct reason: Correlation does not imply causation — the lurking variable is AGE (older children both have larger feet and read faster).
- Wrong reason: $r = 0.88$ means a weak negative correlation.
- Wrong reason: Correlation coefficients cannot exceed $0.5$.

**After:** "Spot the First Mistake." For a group of children, the correlation between shoe size and reading speed is $r = 0.88$. Find the first line that contains a mistake.

- Line 1: $0.88$ is positive and close to $1$.
- Line 2: So there is a strong positive linear association.
- Line 3: So having larger feet makes children read faster. **(mistake)**

- Correct reason: Association does not prove cause. Age affects both shoe size and reading.
- Wrong reason: The direction is reversed. Reading faster makes children's feet grow larger.
- Wrong reason: The association is too weak to use, because $r$ must equal exactly $1$.

**Check:** Older children tend to have larger feet and to read faster. Giving a child larger shoes would not change their reading speed.

**Corrected:** $\begin{gathered}\text{Strong association,} \\ \text{but not proof of cause}\end{gathered}$
