# ACT Math generators: review packet (tutor gates 8B and 8D)

Generated items only: no official question text is in this file. 2 seeded items per variant, 46 skills.

**How to use it**

1. **Distractor audit (spec 07 §8D).** For each item, read each wrong choice's *Mistake*. Mark it ✔ if a real student makes that mistake, ✘ if not, and note a better one.
2. **Blind review (spec 07 §8B).** For each unit, mix 10 items from this packet with 10 official-style items from your private set, in random order, with the *Mistake* lines hidden. Judge each as real or generated and rate difficulty and distractor quality 1–5. Pass: "generated" is guessed on at most 60% of the generated items, and mean distractor quality is at least 4.
3. Send notes by item id (skill / variant / seed). Regenerate this file with `WRITE_REVIEW_PACKET=1 npx vitest run tests/act/review-packet.test.ts`.

## U0.S1 Target score, attempt plan & triage

### U0.S1 / plan / seed 7001 (level 4, 3 steps)

Priya wants a scale score of at least 20 on the ACT Math test, which has 41 scored questions. That takes 20 correct answers. She expects to answer 90% of the questions she attempts correctly and to guess on the rest, and a blind guess is right 1 time in 4. How many questions should she plan to guess on?

- A) $18$. *Mistake:* Ignored the credit a guess earns, so planned too few guesses.
- B) $21$. *Mistake:* Assumed every attempted answer is correct.
- C) **$26$** ✔ key
- D) $30$. *Mistake:* Forgot that each attempted question replaces a guess worth 1 in 4, so divided by the accuracy alone.

### U0.S1 / pace / seed 7014 (level 2, 1 steps)

The pace plan for the 50-minute ACT Math test says to reach question 30 by minute 30. Jon reaches question 30 at minute 32. By how many minutes is Jon behind the pace plan?

- A) $-11$. *Mistake:* Compared against a different checkpoint's target.
- B) $-2$. *Mistake:* Subtracted in the wrong order.
- C) **$2$** ✔ key
- D) $32$. *Mistake:* Reported the clock reading instead of the gap.

### U0.S1 / pace / seed 7027 (level 2, 1 steps)

The pace plan for the 50-minute ACT Math test says to reach question 40 by minute 43. Jon reaches question 40 at minute 45. By how many minutes is Jon behind the pace plan?

- A) **$2$** ✔ key
- B) $15$. *Mistake:* Compared against a different checkpoint's target.
- C) $45$. *Mistake:* Reported the clock reading instead of the gap.
- D) $88$. *Mistake:* Added the two times.

### U0.S1 / plan / seed 7079 (level 4, 3 steps)

Priya wants a scale score of at least 21 on the ACT Math test, which has 41 scored questions. That takes 21 correct answers. She expects to answer 85% of the questions she attempts correctly and to guess on the rest, and a blind guess is right 1 time in 4. How many questions should she plan to guess on?

- A) $16$. *Mistake:* Ignored the credit a guess earns, so planned too few guesses.
- B) $18$. *Mistake:* Reported how many to attempt, not how many to guess.
- C) $20$. *Mistake:* Assumed every attempted answer is correct.
- D) **$23$** ✔ key

## U0.S2 Back-solving & picking numbers

### U0.S2 / backsolve / seed 7001 (level 2, 2 steps)

Which of the following values of $x$ satisfies the equation $8x - 2 = 6x + 8$?

- A) $3$. *Mistake:* Added the constant on the left instead of subtracting it.
- B) $4$. *Mistake:* Ignored the constant on the left side.
- C) **$5$** ✔ key
- D) $10$. *Mistake:* Stopped before dividing by the coefficient.

### U0.S2 / backsolve / seed 7014 (level 2, 2 steps)

Which of the following values of $x$ satisfies the equation $9x + 3 = 3x + 57$?

- A) $6$. *Mistake:* Left the x term on the right side out of the equation.
- B) **$9$** ✔ key
- C) $10$. *Mistake:* Added the constant on the left instead of subtracting it.
- D) $54$. *Mistake:* Stopped before dividing by the coefficient.

### U0.S2 / pick-mixed / seed 7105 (level 3, 2 steps)

For all values of $n$, which of the following expressions is equivalent to $(n + 4)(n - 4) - (n - 4)^2$?

- A) $0$. *Mistake:* Squared each term separately, so the expansions cancel to 0.
- B) $8n + 32$. *Mistake:* Added the second expansion instead of subtracting it.
- C) $-8n$. *Mistake:* Left the subtraction undistributed.
- D) **$8n - 32$** ✔ key

### U0.S2 / pick-diff / seed 7118 (level 3, 2 steps)

For all values of $x$, which of the following expressions is equivalent to $(x + 7)^2 - (x - 7)^2$?

- A) $14x$. *Mistake:* Kept only the cross term.
- B) $98$. *Mistake:* Left the subtraction undistributed.
- C) $2x^2 + 98$. *Mistake:* Added the second expansion instead of subtracting it.
- D) **$28x$** ✔ key

### U0.S2 / pick-diff / seed 7131 (level 3, 2 steps)

For all values of $x$, which of the following expressions is equivalent to $(x + 2)^2 - (x - 2)^2$?

- A) $8$. *Mistake:* Left the subtraction undistributed.
- B) $0$. *Mistake:* Squared each term separately, so the expansions cancel to 0.
- C) **$8x$** ✔ key
- D) $2x^2 + 8$. *Mistake:* Added the second expansion instead of subtracting it.

### U0.S2 / pick-mixed / seed 7170 (level 3, 2 steps)

For all values of $p$, which of the following expressions is equivalent to $(p + 5)(p - 5) - (p - 5)^2$?

- A) **$10p - 50$** ✔ key
- B) $10p + 50$. *Mistake:* Added the second expansion instead of subtracting it.
- C) $10p$. *Mistake:* Kept only the cross term.
- D) $-10p$. *Mistake:* Left the subtraction undistributed.

## U0.S3 Ask · Pull · Build · Check for word and set-up-only problems

### U0.S3 / target / seed 7001 (level 2, 1 steps)

If $3x - 1 = 8$, what is the value of $9x - 3$?

- A) $9$. *Mistake:* Multiplied x by the factor instead of the whole expression.
- B) **$24$** ✔ key
- C) $26$. *Mistake:* Scaled only the variable term and left the constant alone.
- D) $72$. *Mistake:* Applied the factor twice.

### U0.S3 / target / seed 7014 (level 2, 1 steps)

If $2x + 6 = 12$, what is the value of $6x + 18$?

- A) $12$. *Mistake:* Reported the value given for the original expression.
- B) **$36$** ✔ key
- C) $42$. *Mistake:* Scaled the whole value, then added the constant term again.
- D) $108$. *Mistake:* Applied the factor twice.

### U0.S3 / fee / seed 7027 (level 2, 2 steps)

A tutoring center charges a one-time membership fee of \$25 plus \$9 for each session. Let $h$ be the number of sessions a member uses. Without solving anything, which of the following expressions gives the member's total cost, in dollars?

- A) **$25 + 9h$** ✔ key
- B) $25 + 9 + h$. *Mistake:* Added every number in the story.
- C) $9 + 25h$. *Mistake:* Put the one-time fee with the variable and the rate alone.
- D) $(25 + 9)h$. *Mistake:* Added the fee into the rate, so the fee repeats each time.

### U0.S3 / less / seed 7040 (level 2, 2 steps)

Jonas has 2 fewer baseball cards than 2 times the number Caleb has. Let $s$ be the number of cards Caleb has. Which of the following expressions represents the number of cards Jonas has?

- A) $2 - 2s$. *Mistake:* Wrote the numbers in the order they are read.
- B) $2(s - 2)$. *Mistake:* Applied 'fewer' before multiplying.
- C) **$2s - 2$** ✔ key
- D) $s - 4$. *Mistake:* Multiplied the amount subtracted instead of the quantity.

### U0.S3 / less / seed 7053 (level 2, 2 steps)

Caleb has 6 fewer baseball cards than 2 times the number Jonas has. Let $n$ be the number of cards Jonas has. Which of the following expressions represents the number of cards Caleb has?

- A) $6 - 2n$. *Mistake:* Wrote the numbers in the order they are read.
- B) $n - 12$. *Mistake:* Multiplied the amount subtracted instead of the quantity.
- C) $2(n - 6)$. *Mistake:* Applied 'fewer' before multiplying.
- D) **$2n - 6$** ✔ key

### U0.S3 / fee / seed 7066 (level 2, 2 steps)

A tutoring center charges a one-time membership fee of \$20 plus \$8 for each session. Let $h$ be the number of sessions a member uses. Without solving anything, which of the following expressions gives the member's total cost, in dollars?

- A) $208h$. *Mistake:* Multiplied every number in the story.
- B) $8 + 20h$. *Mistake:* Put the one-time fee with the variable and the rate alone.
- C) **$20 + 8h$** ✔ key
- D) $(20 + 8)h$. *Mistake:* Added the fee into the rate, so the fee repeats each time.

## U0.S4 Calculator set-up & decision (ACT Desmos build or handheld)

### U0.S4 / mode-rad / seed 7001 (level 3, 2 steps)

A student's calculator was left in radian mode. The student types $\cos(60)$, meaning 60 degrees. What value, rounded to three decimal places, does the calculator display?

- A) **$-0.952$** ✔ key
- B) $-0.305$. *Mistake:* Read the other trig function.
- C) $0.500$. *Mistake:* Gave the degree-mode value although the calculator is in radian mode.
- D) $0.952$. *Mistake:* Got the sign of the radian-mode value backward.

### U0.S4 / disabled / seed 7014 (level 2, 1 steps)

On the ACT calculator, the $\csc$ key is turned off. The calculator is in degree mode. Which of the following entries gives the value of $\csc 70^\circ$?

- A) **$\frac{1}{\sin 70^\circ}$** ✔ key
- B) $\sin 70^\circ$. *Mistake:* Entered the base function and left out the reciprocal.
- C) $\csc 70^\circ$. *Mistake:* Typed the switched-off function by name.
- D) $\frac{1}{\cos 70^\circ}$. *Mistake:* Took the reciprocal of the wrong function.

### U0.S4 / disabled / seed 7027 (level 2, 1 steps)

On the ACT calculator, the $\csc$ key is turned off. The calculator is in degree mode. Which of the following entries gives the value of $\csc 50^\circ$?

- A) **$\frac{1}{\sin 50^\circ}$** ✔ key
- B) $\sin 50^\circ$. *Mistake:* Entered the base function and left out the reciprocal.
- C) $\csc 50^\circ$. *Mistake:* Typed the switched-off function by name.
- D) $\frac{1}{\cos 50^\circ}$. *Mistake:* Took the reciprocal of the wrong function.

### U0.S4 / mode-rad / seed 7066 (level 3, 2 steps)

A student's calculator was left in radian mode. The student types $\cos(45)$, meaning 45 degrees. What value, rounded to three decimal places, does the calculator display?

- A) $-0.525$. *Mistake:* Got the sign of the radian-mode value backward.
- B) **$0.525$** ✔ key
- C) $0.707$. *Mistake:* Gave the degree-mode value although the calculator is in radian mode.
- D) $0.851$. *Mistake:* Read the other trig function.

### U0.S4 / mode / seed 7300 (level 3, 2 steps)

A student types $\sin\left(\frac{\pi}{6}\right)$ into an ACT calculator that is in degree mode. What value, rounded to three decimal places, does the calculator display?

- A) **$0.009$** ✔ key
- B) $0.500$. *Mistake:* Gave the radian-mode value although the calculator is in degrees.
- C) $0.524$. *Mistake:* Reported the angle's own value, π divided by n.
- D) $1.000$. *Mistake:* Read the cosine of the tiny angle instead.

### U0.S4 / mode / seed 7365 (level 3, 2 steps)

A student types $\sin\left(\frac{\pi}{4}\right)$ into an ACT calculator that is in degree mode. What value, rounded to three decimal places, does the calculator display?

- A) **$0.014$** ✔ key
- B) $0.707$. *Mistake:* Gave the radian-mode value although the calculator is in degrees.
- C) $0.785$. *Mistake:* Reported the angle's own value, π divided by n.
- D) $1.000$. *Mistake:* Read the cosine of the tiny angle instead.

## U1.S1 Fractions, decimals & repeating decimals

### U1.S1 / chain / seed 7001 (level 4, 3 steps)

Darcy spent $\frac{1}{5}$ of her savings on a jacket. She then spent $\frac{1}{5}$ of the money she had left on lunch. She had \$176 remaining. How many dollars were her savings at the start?

- A) $99$. *Mistake:* Reported the amount spent, not the starting amount.
- B) $220$. *Mistake:* Stopped after undoing only the second purchase.
- C) **$275$** ✔ key
- D) $880$. *Mistake:* Multiplied the leftover by the first denominator.

### U1.S1 / digit / seed 7014 (level 3, 3 steps)

The decimal form of $\frac{30}{37}$ is a repeating decimal. What is the 66th digit to the right of the decimal point?

- A) **$0$** ✔ key
- B) $1$. *Mistake:* Divided the position by the denominator instead of the block length.
- C) $3$. *Mistake:* Reported the length of the repeating block.
- D) $8$. *Mistake:* Used the remainder as a 0-based position, which lands one digit late.

### U1.S1 / chain / seed 7027 (level 4, 3 steps)

Darcy spent $\frac{1}{4}$ of her savings on a jacket. She then spent $\frac{1}{2}$ of the money she had left on lunch. She had \$33 remaining. How many dollars were her savings at the start?

- A) $55$. *Mistake:* Reported the amount spent, not the starting amount.
- B) $66$. *Mistake:* Stopped after undoing only the second purchase.
- C) **$88$** ✔ key
- D) $132$. *Mistake:* Treated the second fraction as a fraction of the original amount.

### U1.S1 / digit / seed 7040 (level 3, 3 steps)

The decimal form of $\frac{4}{13}$ is a repeating decimal. What is the 50th digit to the right of the decimal point?

- A) **$0$** ✔ key
- B) $2$. *Mistake:* Reported the remainder itself instead of the digit it points to.
- C) $7$. *Mistake:* Used the remainder as a 0-based position, which lands one digit late.
- D) $9$. *Mistake:* Counted the repeating block from its end instead of its start.

## U1.S2 Number types, divisibility & “must be true” reasoning

### U1.S2 / irrational / seed 7001 (level 3, 2 steps)

Let $a$ be a rational number and let $b$ be an irrational number. Which of the following must be irrational?

- A) $a(b + 1)$. *Mistake:* Missed that a = 0 makes the result 0, which is rational.
- B) $a/b$. *Mistake:* Missed that a = 0 makes the result 0, which is rational.
- C) $b^2$. *Mistake:* Missed that b = \sqrt{2} makes b^2 rational.
- D) **$b - 3a$** ✔ key

### U1.S2 / parity / seed 7014 (level 3, 2 steps)

If $y$ is an odd integer and $x$ is an integer, which of the following must be odd?

- A) $(y + 1)x$. *Mistake:* Checked a case where it works but missed x = 0, where it is even.
- B) $yx$. *Mistake:* Checked a case where it works but missed x = 0, where it is even.
- C) $y^2 + 2x + 1$. *Mistake:* Checked a case where it works but missed x = 0, where it is even.
- D) **$3y + 2x$** ✔ key

### U1.S2 / parity / seed 7027 (level 3, 2 steps)

If $q$ is an even integer and $p$ is an integer, which of the following must be even?

- A) $q + p + 1$. *Mistake:* Checked a case where it works but missed p = 0, where it is odd.
- B) **$q + 2p$** ✔ key
- C) $q + p^2$. *Mistake:* Checked a case where it works but missed p = 1, where it is odd.
- D) $q^2 + p$. *Mistake:* Checked a case where it works but missed p = 1, where it is odd.

### U1.S2 / irrational / seed 7040 (level 3, 2 steps)

Let $p$ be a rational number and let $q$ be an irrational number. Which of the following must be irrational?

- A) **$q - 3p$** ✔ key
- B) $p(q + 1)$. *Mistake:* Missed that p = 0 makes the result 0, which is rational.
- C) $q^2$. *Mistake:* Missed that q = \sqrt{2} makes q^2 rational.
- D) $pq$. *Mistake:* Missed that p = 0 makes the result 0, which is rational.

## U1.S3 Exponents, roots & radicals

### U1.S3 / negexp / seed 7001 (level 2, 2 steps)

A certain quantity is written as $18 \cdot 3^{-1}$. What is the value of the quantity?

- A) $\frac{1}{6}$. *Mistake:* Divided the power by the coefficient instead of the coefficient by the power.
- B) $\frac{1}{3}$. *Mistake:* Evaluated only the power and forgot the factor in front.
- C) **$6$** ✔ key
- D) $54$. *Mistake:* Moved the base to the wrong side of the fraction bar, multiplying instead of dividing.

### U1.S3 / radical / seed 7014 (level 2, 2 steps)

In a certain right triangle, the legs measure 5 and 12 units. What is the value of $\sqrt{5^2 + 12^2}$?

- A) $5$. *Mistake:* Reported the shorter leg.
- B) $7$. *Mistake:* Subtracted the roots of the squares.
- C) $12$. *Mistake:* Reported the longer leg.
- D) **$13$** ✔ key

### U1.S3 / negexp / seed 7027 (level 2, 2 steps)

A certain quantity is written as $56 \cdot 2^{-3}$. What is the value of the quantity?

- A) **$7$** ✔ key
- B) $\frac{28}{3}$. *Mistake:* Read the negative exponent as dividing by the base times the exponent.
- C) $28$. *Mistake:* Treated the exponent as -1.
- D) $448$. *Mistake:* Moved the base to the wrong side of the fraction bar, multiplying instead of dividing.

### U1.S3 / radical / seed 7053 (level 2, 2 steps)

In a certain right triangle, the legs measure 24 and 7 units. What is the value of $\sqrt{24^2 + 7^2}$?

- A) $7$. *Mistake:* Reported the shorter leg.
- B) $17$. *Mistake:* Subtracted the roots of the squares.
- C) $24$. *Mistake:* Reported the longer leg.
- D) **$25$** ✔ key

## U1.S4 Ratios, proportions & scale

### U1.S4 / parts / seed 7001 (level 3, 3 steps)

In a certain club, the ratio of juniors to seniors is 2 to 3. The club has 10 members in all. How many members are seniors?

- A) $2$. *Mistake:* Reported the size of one share.
- B) $4$. *Mistake:* Counted the group the question did not ask about.
- C) $5$. *Mistake:* Reported the number of parts in the whole ratio.
- D) **$6$** ✔ key

### U1.S4 / scale / seed 7014 (level 3, 2 steps)

On a scale drawing, 1 inch represents 10 feet. A hallway is 20 feet long. How many inches long is the hallway on the drawing?

- A) **$2$** ✔ key
- B) $10$. *Mistake:* Reported the scale number itself.
- C) $30$. *Mistake:* Added the scale to the measurement.
- D) $200$. *Mistake:* Multiplied where the scale says to divide (or the reverse).

### U1.S4 / parts / seed 7027 (level 3, 3 steps)

In a certain club, the ratio of juniors to seniors is 1 to 5. The club has 36 members in all. How many members are seniors?

- A) $6$. *Mistake:* Counted the group the question did not ask about.
- B) **$30$** ✔ key
- C) $31$. *Mistake:* Subtracted the second ratio number from the total.
- D) $36$. *Mistake:* Reported the total.

### U1.S4 / scale / seed 7066 (level 3, 2 steps)

On a scale drawing, 1 inch represents 8 feet. A hallway is 5 inches long on the drawing. How many feet long is the actual hallway?

- A) $8$. *Mistake:* Reported the scale number itself.
- B) $13$. *Mistake:* Added the scale to the measurement.
- C) **$40$** ✔ key
- D) $480$. *Mistake:* Mixed inches and feet.

## U1.S5 Percent & percent change

### U1.S5 / chain / seed 7001 (level 4, 3 steps)

A store raised the price of a jacket by 25%. A week later it lowered the new price by 10%. The original price was \$400. What was the final price, in dollars?

- A) $10$. *Mistake:* Multiplied the two percents of the original price together.
- B) **$450$** ✔ key
- C) $500$. *Mistake:* Stopped after the first change.
- D) $550$. *Mistake:* Treated the decrease as a second increase.

### U1.S5 / reverse / seed 7014 (level 4, 2 steps)

After a 20% discount, a backpack sold for \$192. What was the original price of the backpack, in dollars?

- A) $212$. *Mistake:* Added the percent number to the sale price.
- B) **$240$** ✔ key
- C) $300$. *Mistake:* Undid the discount a second time.
- D) $960$. *Mistake:* Divided the sale price by the discount rate instead of by one minus the rate.

### U1.S5 / chain / seed 7027 (level 4, 3 steps)

A store raised the price of a jacket by 25%. A week later it lowered the new price by 10%. The original price was \$400. What was the final price, in dollars?

- A) $90$. *Mistake:* Used the percent as the multiplier instead of one plus the percent.
- B) $360$. *Mistake:* Applied only the decrease.
- C) **$450$** ✔ key
- D) $510$. *Mistake:* Subtracted the percent number itself instead of taking that percent of the new amount.

### U1.S5 / reverse / seed 7053 (level 4, 2 steps)

After a 50% discount, a backpack sold for \$20. What was the original price of the backpack, in dollars?

- A) $10$. *Mistake:* Took the discount percent of the sale price.
- B) $20$. *Mistake:* Reported the amount of the discount.
- C) $30$. *Mistake:* Multiplied the sale price by one plus the discount instead of dividing.
- D) **$40$** ✔ key

## U1.S6 Rates, unit conversion & dimensional analysis

### U1.S6 / compare / seed 7001 (level 3, 2 steps)

Car A travels 240 miles in 6 hours at a constant speed. Car B travels 172 miles in 4 hours at a constant speed. How many miles per hour faster is the faster car than the slower car?

- A) **$3$** ✔ key
- B) $4$. *Mistake:* Reported the shorter travel time.
- C) $40$. *Mistake:* Reported the slower car's speed.
- D) $68$. *Mistake:* Compared the distances instead of the speeds.

### U1.S6 / compare / seed 7014 (level 3, 2 steps)

Car A travels 324 miles in 6 hours at a constant speed. Car B travels 350 miles in 5 hours at a constant speed. How many miles per hour faster is the faster car than the slower car?

- A) **$16$** ✔ key
- B) $26$. *Mistake:* Compared the distances instead of the speeds.
- C) $54$. *Mistake:* Reported the slower car's speed.
- D) $124$. *Mistake:* Added the two speeds.

### U1.S6 / convert / seed 7027 (level 2, 2 steps)

A cyclist rides at a constant 18 miles per hour. At this rate, how many feet per minute does the cyclist ride? (Note: 1 mile = 5,280 feet.)

- A) $18$. *Mistake:* Reported the speed in the question without converting any units.
- B) **$1584$** ✔ key
- C) $95040$. *Mistake:* Converted miles to feet but left the time in hours.
- D) $95100$. *Mistake:* Added the number of minutes in an hour instead of dividing by it.

### U1.S6 / convert / seed 7066 (level 2, 2 steps)

A cyclist rides at a constant 10 miles per hour. At this rate, how many feet per minute does the cyclist ride? (Note: 1 mile = 5,280 feet.)

- A) $10$. *Mistake:* Reported the speed in the question without converting any units.
- B) $60$. *Mistake:* Reported the number of minutes in an hour.
- C) $600$. *Mistake:* Converted hours to minutes but never converted miles to feet.
- D) **$880$** ✔ key

## U1.S7 Absolute value, number line & integer-range reasoning

### U1.S7 / abs / seed 7001 (level 5, 3 steps)

What is the sum of all values of $x$ that satisfy the equation $|2x - 6| = 10$?

- A) $-16$. *Mistake:* Reported the product of the solutions instead of the sum.
- B) $3$. *Mistake:* Reported the midpoint of the solutions.
- C) **$6$** ✔ key
- D) $8$. *Mistake:* Solved only the positive case and reported that one solution.

### U1.S7 / range / seed 7014 (level 6, 3 steps)

If $m$ is an integer such that $-2 \le m \le 5$ and $n$ is an integer such that $-6 \le n \le 3$, what is the greatest possible value of $|m - n|$?

- A) $4$. *Mistake:* Paired the low end with the low end and the high end with the high end.
- B) $7$. *Mistake:* Reported the width of the range for m.
- C) **$11$** ✔ key
- D) $16$. *Mistake:* Added the widths of the two ranges.

### U1.S7 / range / seed 7027 (level 6, 3 steps)

If $m$ is an integer such that $0 \le m \le 7$ and $n$ is an integer such that $-9 \le n \le -4$, what is the greatest possible value of $|m - n|$?

- A) $4$. *Mistake:* Chose the smaller of the two opposite-end differences.
- B) $7$. *Mistake:* Reported the width of the range for m.
- C) $11$. *Mistake:* Paired the low end with the low end and the high end with the high end.
- D) **$16$** ✔ key

### U1.S7 / abs / seed 7040 (level 5, 3 steps)

What is the sum of all values of $x$ that satisfy the equation $|3x - 9| = 12$?

- A) $-7$. *Mistake:* Reported the product of the solutions instead of the sum.
- B) $3$. *Mistake:* Reported the midpoint of the solutions.
- C) $4$. *Mistake:* Reported the distance from the center to each solution.
- D) **$6$** ✔ key

## U2.S1 Linear equations & inequalities, literal equations & expression targets

### U2.S1 / target / seed 7001 (level 3, 2 steps)

If $2x + 3 = 4$, what is the value of $(8x + 12)^3$?

- A) $16$. *Mistake:* Found the value inside the parentheses and never applied the exponent.
- B) $64$. *Mistake:* Raised the given value to the power and skipped the factor.
- C) **$4096$** ✔ key
- D) $65536$. *Mistake:* Used a power one higher than the question asks for.

### U2.S1 / target / seed 7014 (level 3, 2 steps)

If $3x = -2$, what is the value of $(9x)^2$?

- A) $-216$. *Mistake:* Used a power one higher than the question asks for.
- B) $-18$. *Mistake:* Applied the exponent to the factor only.
- C) $4$. *Mistake:* Raised the given value to the power and skipped the factor.
- D) **$36$** ✔ key

### U2.S1 / literal / seed 7027 (level 3, 2 steps)

The formula $A = \frac{x}{k} + h$ relates the quantities. Which of the following expresses $x$ in terms of $A$, $k$ and $h$?

- A) **$x = k(A - h)$** ✔ key
- B) $x = kA - h$. *Mistake:* Multiplied A by k before subtracting h.
- C) $x = A - h$. *Mistake:* Ignored the k in the denominator.
- D) $x = \frac{A - h}{k}$. *Mistake:* Divided by k where the unknown is already divided by k.

### U2.S1 / literal / seed 7066 (level 3, 2 steps)

The formula $C = p(u + e)$ relates the quantities. Which of the following expresses $u$ in terms of $C$, $p$ and $e$?

- A) **$u = \frac{C}{p} - e$** ✔ key
- B) $u = \frac{C + e}{p}$. *Mistake:* Added e to C before dividing.
- C) $u = Cp - e$. *Mistake:* Multiplied by p where the equation divides by p.
- D) $u = \frac{C}{p} + e$. *Mistake:* Moved e to the other side without changing its sign.

### U2.S1 / ineq / seed 7079 (level 3, 2 steps)

Which of the following inequalities is equivalent to $-5x + 9 \le -16$?

- A) $x \ge -25$. *Mistake:* Stopped before dividing by the coefficient.
- B) $x \ge -5$. *Mistake:* Reversed the inequality but divided with the wrong sign.
- C) **$x \ge 5$** ✔ key
- D) $x \le -5$. *Mistake:* Kept the inequality direction and changed the sign of the number.

### U2.S1 / ineq / seed 7105 (level 3, 2 steps)

Which of the following inequalities is equivalent to $-2x + 5 \le 1$?

- A) $x \le -2$. *Mistake:* Kept the inequality direction and changed the sign of the number.
- B) $x \ge -3$. *Mistake:* Added the constant instead of subtracting it.
- C) $x \ge -4$. *Mistake:* Stopped before dividing by the coefficient.
- D) **$x \ge 2$** ✔ key

## U2.S2 Lines: slope, intercepts, forms & parallel/perpendicular

### U2.S2 / perp / seed 7001 (level 5, 3 steps)

In the standard $(x, y)$ coordinate plane, line $\ell$ has the equation $y = -\frac{3}{2}x + 6$. A second line is perpendicular to $\ell$ and passes through the point $(-6, 5)$. What is the $y$-coordinate of the point where the second line crosses the $y$-axis?

- A) $-4$. *Mistake:* Used the slope of the given line instead of a perpendicular slope.
- B) $1$. *Mistake:* Flipped the slope but did not change its sign.
- C) $6$. *Mistake:* Reported the $y$-intercept of the given line.
- D) **$9$** ✔ key

### U2.S2 / slope / seed 7014 (level 2, 2 steps)

A line in the standard $(x, y)$ coordinate plane passes through the points $(0, -5)$ and $(3, -14)$. What is the slope of the line?

- A) $-9$. *Mistake:* Reported the change in $y$ and never divided by the change in $x$.
- B) $-5$. *Mistake:* Found the $y$-intercept instead of the slope.
- C) **$-3$** ✔ key
- D) $3$. *Mistake:* Subtracted the coordinates in different orders on top and bottom.

### U2.S2 / standard / seed 7027 (level 3, 2 steps)

In the standard $(x, y)$ coordinate plane, a line is given by the equation $8x + 2y = 12$. What is the slope of the line?

- A) **$-4$** ✔ key
- B) $2$. *Mistake:* Read the coefficient of $y$ as the slope.
- C) $6$. *Mistake:* Reported the $y$-intercept instead of the slope.
- D) $8$. *Mistake:* Read the coefficient of $x$ as the slope.

### U2.S2 / perp / seed 7040 (level 5, 3 steps)

In the standard $(x, y)$ coordinate plane, line $\ell$ has the equation $y = \frac{1}{4}x + 4$. A second line is perpendicular to $\ell$ and passes through the point $(-8, -4)$. What is the $y$-coordinate of the point where the second line crosses the $y$-axis?

- A) **$-36$** ✔ key
- B) $-6$. *Mistake:* Changed the sign of the slope but did not flip it.
- C) $4$. *Mistake:* Reported the $y$-intercept of the given line.
- D) $28$. *Mistake:* Flipped the slope but did not change its sign.

### U2.S2 / slope / seed 7066 (level 2, 2 steps)

A line in the standard $(x, y)$ coordinate plane passes through the points $(-4, 7)$ and $(-2, 17)$. What is the slope of the line?

- A) **$5$** ✔ key
- B) $10$. *Mistake:* Reported the change in $y$ and never divided by the change in $x$.
- C) $24$. *Mistake:* Added the $y$-values.
- D) $27$. *Mistake:* Found the $y$-intercept instead of the slope.

### U2.S2 / standard / seed 7079 (level 3, 2 steps)

In the standard $(x, y)$ coordinate plane, a line is given by the equation $8x + 2y = -6$. What is the slope of the line?

- A) $-8$. *Mistake:* Stopped after moving the $x$ term and never divided by the $y$ coefficient.
- B) **$-4$** ✔ key
- C) $-3$. *Mistake:* Reported the $y$-intercept instead of the slope.
- D) $8$. *Mistake:* Read the coefficient of $x$ as the slope.

## U2.S3 Linear models & word set-ups (fixed plus rate, tiered pay)

### U2.S3 / cost / seed 7001 (level 3, 3 steps)

A technician charges a \$60 service fee plus \$20 for each hour of work. A customer's total bill was \$100. For how many hours did the technician work?

- A) **$2$** ✔ key
- B) $8$. *Mistake:* Added the service fee to the bill instead of subtracting it.
- C) $40$. *Mistake:* Reported the dollars charged for the work, not the hours.
- D) $100$. *Mistake:* Reported the total bill.

### U2.S3 / cost / seed 7014 (level 3, 3 steps)

A technician charges a \$45 service fee plus \$45 for each hour of work. A customer's total bill was \$225. For how many hours did the technician work?

- A) **$4$** ✔ key
- B) $5$. *Mistake:* Divided the whole bill by the hourly rate and ignored the service fee.
- C) $6$. *Mistake:* Added the service fee to the bill instead of subtracting it.
- D) $225$. *Mistake:* Reported the total bill.

### U2.S3 / weeks / seed 7027 (level 3, 3 steps)

Dana has \$400 saved and adds \$60 to the savings each week. What is the least number of whole weeks after which Dana will have at least \$560?

- A) $2$. *Mistake:* Rounded the number of weeks down, which leaves the goal unmet.
- B) **$3$** ✔ key
- C) $10$. *Mistake:* Ignored the amount already saved.
- D) $160$. *Mistake:* Reported the dollars still needed, not the number of weeks.

### U2.S3 / tiered / seed 7040 (level 4, 3 steps)

A worker earns \$12 per hour for the first 40 hours worked in a week and 1.5 times that rate for each hour after 40. How much does the worker earn in a week in which the worker works 50 hours?

- A) $180$. *Mistake:* Counted only the overtime pay.
- B) $600$. *Mistake:* Paid every hour at the regular rate and ignored the overtime rate.
- C) **$660$** ✔ key
- D) $900$. *Mistake:* Paid every hour at the overtime rate.

### U2.S3 / tiered / seed 7053 (level 4, 3 steps)

A worker earns \$24 per hour for the first 40 hours worked in a week and 1.5 times that rate for each hour after 40. How much does the worker earn in a week in which the worker works 44 hours?

- A) $144$. *Mistake:* Counted only the overtime pay.
- B) $960$. *Mistake:* Counted only the first 40 hours.
- C) $1056$. *Mistake:* Paid every hour at the regular rate and ignored the overtime rate.
- D) **$1104$** ✔ key

### U2.S3 / weeks / seed 7092 (level 3, 3 steps)

Dana has \$110 saved and adds \$45 to the savings each week. What is the least number of whole weeks after which Dana will have at least \$410?

- A) $3$. *Mistake:* Counted the weeks it would take to save the amount Dana already has.
- B) $4$. *Mistake:* Swapped the starting amount and the weekly rate.
- C) **$7$** ✔ key
- D) $300$. *Mistake:* Reported the dollars still needed, not the number of weeks.

## U2.S4 Systems of equations: solving, word systems & solution counts

### U2.S4 / count / seed 7001 (level 4, 2 steps)

How many solutions $(x, y)$ does the system of equations $4x - 4y = 2$ and $-12x + 12y = -6$ have?

- A) Exactly two solutions. *Mistake:* Assumed two equations give two solutions.
- B) **Infinitely many solutions** ✔ key
- C) No solution. *Mistake:* Saw similar-looking coefficients and assumed the lines never meet.
- D) Exactly one solution. *Mistake:* Assumed two equations in two unknowns always have one solution.

### U2.S4 / tickets / seed 7014 (level 5, 3 steps)

A theater sold 109 tickets for a total of \$978. Adult tickets cost \$10 each and student tickets cost \$8 each. How many adult tickets did the theater sell?

- A) $2$. *Mistake:* Reported how much more an adult ticket costs than a student ticket.
- B) $10$. *Mistake:* Reported the price of an adult ticket.
- C) **$53$** ✔ key
- D) $978$. *Mistake:* Reported the total sales.

### U2.S4 / paramk / seed 7027 (level 5, 2 steps)

In the system $x + 4y = 5$ and $kx + -12y = -14$, $k$ is a constant. For what value of $k$ does the system have no solution?

- A) $-15$. *Mistake:* Added to the coefficient instead of multiplying, treating the change in $y$ coefficient as a difference.
- B) $-12$. *Mistake:* Reported the $y$ coefficient of the second equation.
- C) **$-3$** ✔ key
- D) $1$. *Mistake:* Copied the $x$ coefficient from the first equation.

### U2.S4 / count / seed 7040 (level 4, 3 steps)

How many solutions $(x, y)$ does the system of equations $y = x^2 - 2$ and $y = -2x + 1$ have?

- A) **Exactly two solutions** ✔ key
- B) No solution. *Mistake:* Made a sign error with the discriminant and concluded the graphs never meet.
- C) Exactly one solution. *Mistake:* Stopped after finding one intersection or assumed the line touches the parabola once.
- D) Infinitely many solutions. *Mistake:* Treated the two equations as describing the same curve.

### U2.S4 / paramk / seed 7053 (level 5, 2 steps)

In the system $x + 2y = 9$ and $kx + 4y = 20$, $k$ is a constant. For what value of $k$ does the system have no solution?

- A) $-2$. *Mistake:* Matched the ratio with the wrong sign.
- B) $1$. *Mistake:* Copied the $x$ coefficient from the first equation.
- C) **$2$** ✔ key
- D) $4$. *Mistake:* Reported the $y$ coefficient of the second equation.

### U2.S4 / tickets / seed 7066 (level 5, 3 steps)

A theater sold 109 tickets for a total of \$664. Adult tickets cost \$8 each and student tickets cost \$4 each. How many adult tickets did the theater sell?

- A) $4$. *Mistake:* Reported how much more an adult ticket costs than a student ticket.
- B) $8$. *Mistake:* Reported the price of an adult ticket.
- C) $52$. *Mistake:* Reported the number of student tickets, not adult tickets.
- D) **$57$** ✔ key

### U2.S4 / combo / seed 7105 (level 4, 2 steps)

If $2x + 1y = 9$ and $3x + 4y = 1$, what is the value of $x + y$?

- A) $-5$. *Mistake:* Solved the system for $y$ and reported it.
- B) **$2$** ✔ key
- C) $7$. *Mistake:* Solved the system for $x$ and reported it.
- D) $10$. *Mistake:* Added the equations and forgot to divide by 5.

### U2.S4 / combo / seed 7300 (level 4, 2 steps)

If $4x + 6y = 86$ and $4x + 2y = 50$, what is the value of $x + y$?

- A) $-1$. *Mistake:* Subtracted the two unknowns instead of adding them.
- B) $8$. *Mistake:* Solved the system for $x$ and reported it.
- C) **$17$** ✔ key
- D) $136$. *Mistake:* Added the equations and forgot to divide by 8.

## U2.S5 Arithmetic & geometric sequences and sums

### U2.S5 / term / seed 7001 (level 4, 3 steps)

In an arithmetic sequence, the 5th term is 37 and the 9th term is 61. What is the 12th term of the sequence?

- A) $6$. *Mistake:* Reported the common difference.
- B) $43$. *Mistake:* Counted from the later given term in the wrong direction.
- C) $73$. *Mistake:* Added the difference $n - 2$ times.
- D) **$79$** ✔ key

### U2.S5 / term / seed 7014 (level 4, 3 steps)

In an arithmetic sequence, the 5th term is -28 and the 9th term is -48. What is the 14th term of the sequence?

- A) $-78$. *Mistake:* Added the difference $n$ times instead of $n - 1$ times.
- B) **$-73$** ✔ key
- C) $-23$. *Mistake:* Counted from the later given term in the wrong direction.
- D) $-5$. *Mistake:* Reported the common difference.

### U2.S5 / sum / seed 7027 (level 5, 3 steps)

What is the sum of the first 10 terms of the arithmetic sequence 9, 12, 15, ...?

- A) **$225$** ✔ key
- B) $264$. *Mistake:* Used one more term than the question asks for.
- C) $360$. *Mistake:* Multiplied the number of terms by the last term.
- D) $450$. *Mistake:* Multiplied by the number of terms and forgot to halve.

### U2.S5 / geo / seed 7040 (level 4, 2 steps)

A geometric sequence has first term 1 and common ratio 3. What is the 4th term of the sequence?

- A) $9$. *Mistake:* Multiplied by the ratio and the position instead of using an exponent.
- B) $10$. *Mistake:* Added the ratio each time as if the sequence were arithmetic.
- C) **$27$** ✔ key
- D) $81$. *Mistake:* Raised the ratio to the $n$ instead of the $n - 1$.

### U2.S5 / geo / seed 7066 (level 4, 2 steps)

A geometric sequence has first term 3 and common ratio 2. What is the 6th term of the sequence?

- A) $13$. *Mistake:* Added the ratio each time as if the sequence were arithmetic.
- B) **$96$** ✔ key
- C) $192$. *Mistake:* Raised the ratio to the $n$ instead of the $n - 1$.
- D) $7776$. *Mistake:* Raised the first term times the ratio to the power instead of the ratio alone.

### U2.S5 / sum / seed 7092 (level 5, 3 steps)

What is the sum of the first 18 terms of the arithmetic sequence 2, 5, 8, ...?

- A) $53$. *Mistake:* Reported the 18th term, not the sum.
- B) $442$. *Mistake:* Summed one fewer term.
- C) **$495$** ✔ key
- D) $990$. *Mistake:* Multiplied by the number of terms and forgot to halve.

## U3.S1 Equivalent expressions: expand, factor & special products

### U3.S1 / square / seed 7001 (level 3, 2 steps)

Which of the following is equivalent to $(3x + 5)^2$?

- A) $9x^2 + 30x - 25$. *Mistake:* Gave the constant term the wrong sign.
- B) **$9x^2 + 30x + 25$** ✔ key
- C) $9x^2 + 15x + 25$. *Mistake:* Used one product of the terms instead of two.
- D) $3x^2 + 30x + 25$. *Mistake:* Did not square the coefficient of $x$.

### U3.S1 / ops / seed 7014 (level 4, 3 steps)

Which of the following is equivalent to $(x + 1)(x + 2) - (x - 1)(x - 2)$?

- A) **$6x$** ✔ key
- B) $0$. *Mistake:* Multiplied the first and last terms only and then subtracted.
- C) $4$. *Mistake:* Subtracted only the first term of the second product.
- D) $3x$. *Mistake:* Combined the middle terms without doubling.

### U3.S1 / factor / seed 7027 (level 3, 2 steps)

Which of the following is the completely factored form of $16x^2 + 4x$?

- A) $4x(4x - 1)$. *Mistake:* Gave the second term the wrong sign inside the parentheses.
- B) $x(16x + 4)$. *Mistake:* Factored out the variable but not the common number.
- C) **$4x(4x + 1)$** ✔ key
- D) $4(4x^2 + x)$. *Mistake:* Factored out the number but not the variable.

### U3.S1 / diffsq / seed 7040 (level 3, 2 steps)

Which of the following is equivalent to $(x + 6)(x - 6)$?

- A) $x^2 - 6$. *Mistake:* Did not square the constant.
- B) $x^2 + 12x - 36$. *Mistake:* Kept a middle term that cancels.
- C) **$x^2 - 36$** ✔ key
- D) $x^2 - 12x + 36$. *Mistake:* Treated the product as the square of a difference.

### U3.S1 / factor / seed 7053 (level 3, 2 steps)

Which of the following is the completely factored form of $20x^2 + 25x$?

- A) $5(4x^2 + 5x)$. *Mistake:* Factored out the number but not the variable.
- B) **$5x(4x + 5)$** ✔ key
- C) $5x(4x + 25)$. *Mistake:* Divided the first term by the common number but not the second.
- D) $5x(4x - 5)$. *Mistake:* Gave the second term the wrong sign inside the parentheses.

### U3.S1 / ops / seed 7066 (level 4, 3 steps)

Which of the following is equivalent to $(x - 6)(x - 1) - (x + 6)(x + 1)$?

- A) **$-14x$** ✔ key
- B) $2x^2 + 12$. *Mistake:* Added the two products instead of subtracting.
- C) $12$. *Mistake:* Subtracted only the first term of the second product.
- D) $-7x$. *Mistake:* Combined the middle terms without doubling.

### U3.S1 / square / seed 7092 (level 3, 2 steps)

Which of the following is equivalent to $(4x - 3)^2$?

- A) $4x^2 - 24x + 9$. *Mistake:* Did not square the coefficient of $x$.
- B) **$16x^2 - 24x + 9$** ✔ key
- C) $16x^2 - 24x - 9$. *Mistake:* Gave the constant term the wrong sign.
- D) $16x^2 - 24x - 3$. *Mistake:* Did not square the constant.

### U3.S1 / diffsq / seed 7118 (level 3, 2 steps)

Which of the following is equivalent to $(x + 6)(x - 6)$?

- A) $x^2 - 6$. *Mistake:* Did not square the constant.
- B) $x^2 - 12x + 36$. *Mistake:* Treated the product as the square of a difference.
- C) $x^2 + 12x - 36$. *Mistake:* Kept a middle term that cancels.
- D) **$x^2 - 36$** ✔ key

## U3.S2 Quadratic equations: solving, roots & discriminant

### U3.S2 / disc / seed 7001 (level 5, 3 steps)

In the equation $4x^2 + 40x + k = 0$, $k$ is a constant. What is the value of $k$ for which the equation has exactly one real solution?

- A) $-100$. *Mistake:* Gave the constant the opposite sign.
- B) **$100$** ✔ key
- C) $200$. *Mistake:* Used $2a$ where the discriminant has $4a$.
- D) $400$. *Mistake:* Set the discriminant equal to zero but left the 4 out.

### U3.S2 / sum / seed 7014 (level 3, 2 steps)

What is the sum of the solutions of the equation $2x^2 + 8x - 24 = 0$?

- A) $-24$. *Mistake:* Reported the constant term.
- B) **$-4$** ✔ key
- C) $4$. *Mistake:* Used the opposite sign for the sum of the solutions.
- D) $8$. *Mistake:* Reported the middle coefficient itself.

### U3.S2 / sum / seed 7027 (level 3, 2 steps)

What is the sum of the solutions of the equation $2x^2 - 2x - 4 = 0$?

- A) $-4$. *Mistake:* Reported the constant term.
- B) $-2$. *Mistake:* Reported the product of the solutions.
- C) $-1$. *Mistake:* Used the opposite sign for the sum of the solutions.
- D) **$1$** ✔ key

### U3.S2 / solve / seed 7053 (level 3, 3 steps)

What is the greatest solution of the equation $x^2 - 12x + 35 = 0$?

- A) $-7$. *Mistake:* Took the opposite of each solution from the factored form.
- B) **$7$** ✔ key
- C) $12$. *Mistake:* Reported the sum of the solutions.
- D) $35$. *Mistake:* Reported the product of the solutions.

### U3.S2 / build / seed 7066 (level 4, 2 steps)

Which of the following quadratic equations has the solutions $x = -7$ and $x = 4$?

- A) $x^2 + 3x + 28 = 0$. *Mistake:* Gave the constant term the sign of the wrong product.
- B) $x^2 - 3x - 28 = 0$. *Mistake:* Used the sum of the solutions as the middle coefficient without changing its sign.
- C) $x^2 + 11x - 28 = 0$. *Mistake:* Used the difference of the solutions for the middle coefficient.
- D) **$x^2 + 3x - 28 = 0$** ✔ key

### U3.S2 / solve / seed 7079 (level 3, 3 steps)

What is the greatest solution of the equation $x^2 + 2x - 24 = 0$?

- A) $-6$. *Mistake:* Reported the smaller solution.
- B) $-2$. *Mistake:* Reported the sum of the solutions.
- C) **$4$** ✔ key
- D) $6$. *Mistake:* Took the opposite of the smaller solution.

### U3.S2 / disc / seed 7092 (level 5, 3 steps)

In the equation $x^2 + 10x + k = 0$, $k$ is a constant. What is the value of $k$ for which the equation has exactly one real solution?

- A) $-25$. *Mistake:* Gave the constant the opposite sign.
- B) **$25$** ✔ key
- C) $50$. *Mistake:* Used $2a$ where the discriminant has $4a$.
- D) $100$. *Mistake:* Set the discriminant equal to zero but left the 4 out.

### U3.S2 / build / seed 7144 (level 4, 2 steps)

Which of the following quadratic equations has the solutions $x = 5$ and $x = 6$?

- A) $x^2 + 11x + 30 = 0$. *Mistake:* Used the sum of the solutions as the middle coefficient without changing its sign.
- B) $x^2 - 11x - 30 = 0$. *Mistake:* Gave the constant term the sign of the wrong product.
- C) **$x^2 - 11x + 30 = 0$** ✔ key
- D) $x^2 + x + 30 = 0$. *Mistake:* Used the difference of the solutions for the middle coefficient.

## U3.S3 Parabolas: vertex, axis, intercepts & quadratic models

### U3.S3 / axis / seed 7001 (level 3, 2 steps)

A parabola in the standard $(x, y)$ coordinate plane has $x$-intercepts at $(-3, 0)$ and $(5, 0)$. What is the $x$-coordinate of the vertex of the parabola?

- A) **$1$** ✔ key
- B) $2$. *Mistake:* Added the intercepts and never halved.
- C) $4$. *Mistake:* Halved the distance between the intercepts instead of finding the midpoint.
- D) $8$. *Mistake:* Reported the distance between the intercepts.

### U3.S3 / vertexX / seed 7014 (level 3, 2 steps)

In the standard $(x, y)$ coordinate plane, the graph of $y = (x + 4)^2 + 6$ is a parabola. What is the $x$-coordinate of the vertex of the parabola?

- A) **$-4$** ✔ key
- B) $1$. *Mistake:* Reported the leading coefficient.
- C) $2$. *Mistake:* Added the two numbers in the equation.
- D) $4$. *Mistake:* Read the number inside the parentheses as the coordinate without changing its sign.

### U3.S3 / vertexY / seed 7027 (level 3, 2 steps)

In the standard $(x, y)$ coordinate plane, the graph of $y = (x - 6)^2 + 9$ is a parabola. What is the $y$-coordinate of the vertex of the parabola?

- A) $-9$. *Mistake:* Took the opposite of the constant.
- B) $-6$. *Mistake:* Reported the opposite of the $x$-coordinate.
- C) $6$. *Mistake:* Reported the $x$-coordinate of the vertex.
- D) **$9$** ✔ key

### U3.S3 / model / seed 7040 (level 5, 3 steps)

The height, in feet, of a arrow $t$ seconds after it is launched is given by $h(t) = -5t^2 + 70t$. What is the maximum height, in feet, that the ball reaches?

- A) $35$. *Mistake:* Multiplied the leading coefficient by the time, not by its square.
- B) $65$. *Mistake:* Evaluated the height at 1 second.
- C) $70$. *Mistake:* Reported the coefficient of $t$.
- D) **$245$** ✔ key

### U3.S3 / axis / seed 7053 (level 3, 2 steps)

A parabola in the standard $(x, y)$ coordinate plane has $x$-intercepts at $(-4, 0)$ and $(12, 0)$. What is the $x$-coordinate of the vertex of the parabola?

- A) $-48$. *Mistake:* Multiplied the intercepts.
- B) $-4$. *Mistake:* Took the opposite of the midpoint.
- C) **$4$** ✔ key
- D) $8$. *Mistake:* Added the intercepts and never halved.

### U3.S3 / vertexY / seed 7066 (level 3, 2 steps)

In the standard $(x, y)$ coordinate plane, the graph of $y = -(x + 7)^2 + 8$ is a parabola. What is the $y$-coordinate of the vertex of the parabola?

- A) $-8$. *Mistake:* Multiplied the coefficient by the constant.
- B) $-7$. *Mistake:* Reported the $x$-coordinate of the vertex.
- C) $7$. *Mistake:* Reported the opposite of the $x$-coordinate.
- D) **$8$** ✔ key

### U3.S3 / vertexX / seed 7092 (level 3, 2 steps)

In the standard $(x, y)$ coordinate plane, the graph of $y = 3(x - 6)^2 - 6$ is a parabola. What is the $x$-coordinate of the vertex of the parabola?

- A) $-6$. *Mistake:* Read the number inside the parentheses as the coordinate without changing its sign.
- B) $0$. *Mistake:* Added the two numbers in the equation.
- C) **$6$** ✔ key
- D) $18$. *Mistake:* Multiplied the coefficient by the horizontal shift.

### U3.S3 / model / seed 7105 (level 5, 3 steps)

The height, in feet, of a arrow $t$ seconds after it is launched is given by $h(t) = -3t^2 + 12t$. What is the maximum height, in feet, that the ball reaches?

- A) $2$. *Mistake:* Reported the time of the maximum instead of the height.
- B) $9$. *Mistake:* Evaluated the height at 1 second.
- C) **$12$** ✔ key
- D) $24$. *Mistake:* Used $2a$ where the vertex formula has $4a$.

## U3.S4 Polynomials: factor theorem, zeros & graphs

### U3.S4 / missing / seed 7001 (level 5, 3 steps)

In the polynomial $x^3 + 5x^2 + kx - 20$, $k$ is a constant. If $x - 2$ is a factor of the polynomial, what is the value of $k$?

- A) $-8$. *Mistake:* Solved for the $k$ term and never divided by the number multiplying $k$.
- B) **$-4$** ✔ key
- C) $4$. *Mistake:* Moved the terms across the equals sign without changing signs.
- D) $8$. *Mistake:* Reported the sum of the known terms.

### U3.S4 / missing / seed 7014 (level 5, 3 steps)

In the polynomial $x^3 - 6x^2 + kx + 40$, $k$ is a constant. If $x - 5$ is a factor of the polynomial, what is the value of $k$?

- A) $-15$. *Mistake:* Solved for the $k$ term and never divided by the number multiplying $k$.
- B) **$-3$** ✔ key
- C) $3$. *Mistake:* Moved the terms across the equals sign without changing signs.
- D) $15$. *Mistake:* Reported the sum of the known terms.

### U3.S4 / remainder / seed 7027 (level 4, 2 steps)

What is the remainder when $x^3 + 5x^2 + 3x - 6$ is divided by $x + 2$?

- A) $-6$. *Mistake:* Reported the constant term.
- B) **$0$** ✔ key
- C) $3$. *Mistake:* Added the coefficients, which is the value at $x = 1$.
- D) $28$. *Mistake:* Substituted 2 for $x$ instead of -2.

### U3.S4 / remainder / seed 7040 (level 4, 2 steps)

What is the remainder when $x^3 - x^2 - 4x - 8$ is divided by $x + 3$?

- A) **$-32$** ✔ key
- B) $-12$. *Mistake:* Added the coefficients, which is the value at $x = 1$.
- C) $-5$. *Mistake:* Left out the cubic term when evaluating.
- D) $-2$. *Mistake:* Substituted 3 for $x$ instead of -3.

### U3.S4 / zeros / seed 7066 (level 4, 2 steps)

A cubic polynomial $p(x)$ has zeros at $x = -4$, $x = -3$ and $x = -6$. Which of the following could be $p(x)$?

- A) $(x + 4)(x + 3)$. *Mistake:* Left out one of the three zeros.
- B) $(x + 4)(x + 4)(x + 3)$. *Mistake:* Used one zero twice and left out another.
- C) **$(x + 4)(x + 3)(x + 6)$** ✔ key
- D) $(x - 4)(x - 3)(x - 6)$. *Mistake:* Used each zero as the constant in its factor, with the same sign.

### U3.S4 / zeros / seed 7118 (level 4, 2 steps)

A cubic polynomial $p(x)$ has zeros at $x = -2$, $x = -5$ and $x = -6$. Which of the following could be $p(x)$?

- A) $(x - 2)(x - 5)(x + 6)$. *Mistake:* Got the signs of two factors backward.
- B) **$(x + 2)(x + 5)(x + 6)$** ✔ key
- C) $(x + 2)(x + 2)(x + 5)$. *Mistake:* Used one zero twice and left out another.
- D) $(x + 2)(x + 5)$. *Mistake:* Left out one of the three zeros.

## U3.S5 Radical & rational equations; extraneous solutions

### U3.S5 / rational / seed 7001 (level 5, 3 steps)

What is the value of $x$ that satisfies the equation $\frac{x^2 - x}{x - 3} = \frac{6}{x - 3}$?

- A) **$-2$** ✔ key
- B) $2$. *Mistake:* Reported the opposite of the correct solution.
- C) $3$. *Mistake:* Kept 3, which makes the denominator zero.
- D) $6$. *Mistake:* Reported the common numerator instead of solving.

### U3.S5 / rational / seed 7014 (level 5, 3 steps)

What is the value of $x$ that satisfies the equation $\frac{x^2 + 6x}{x + 2} = \frac{-8}{x + 2}$?

- A) $-8$. *Mistake:* Reported the common numerator instead of solving.
- B) **$-4$** ✔ key
- C) $-2$. *Mistake:* Kept -2, which makes the denominator zero.
- D) $4$. *Mistake:* Reported the opposite of the correct solution.

### U3.S5 / radical / seed 7027 (level 5, 3 steps)

What is the value of $x$ that satisfies the equation $\sqrt{x + 40} = x - 2$?

- A) $-36$. *Mistake:* Reported the product of the two solutions.
- B) $-4$. *Mistake:* Kept the solution that fails when substituted back into the original equation.
- C) $2$. *Mistake:* Reported the number being subtracted on the right side.
- D) **$9$** ✔ key

### U3.S5 / radical / seed 7053 (level 5, 3 steps)

What is the value of $x$ that satisfies the equation $\sqrt{x + 9} = x - 3$?

- A) $1$. *Mistake:* Squared the right side as $x^2 + b^2$, leaving out the middle term.
- B) $3$. *Mistake:* Reported the number being subtracted on the right side.
- C) **$7$** ✔ key
- D) $16$. *Mistake:* Reported the value of the squared side instead of $x$.

## U3.S6 Binomial expansion & coefficient matching

### U3.S6 / const / seed 7001 (level 3, 2 steps)

For all values of $x$, $(x - 6)(x + k) = x^2 - 5x + c$, where $k$ and $c$ are constants. What is the value of $c$?

- A) $-11$. *Mistake:* Added the given constant to the middle coefficient.
- B) **$-6$** ✔ key
- C) $1$. *Mistake:* Reported the missing constant instead of the product.
- D) $7$. *Mistake:* Subtracted the constants.

### U3.S6 / const / seed 7014 (level 3, 2 steps)

For all values of $x$, $(x - 6)(x + k) = x^2 - 2x + c$, where $k$ and $c$ are constants. What is the value of $c$?

- A) **$-24$** ✔ key
- B) $4$. *Mistake:* Reported the missing constant instead of the product.
- C) $10$. *Mistake:* Subtracted the constants.
- D) $16$. *Mistake:* Squared the missing constant.

### U3.S6 / term / seed 7027 (level 4, 2 steps)

What is the coefficient of $x^2$ in the expansion of $(x - 2)^7$?

- A) **$-672$** ✔ key
- B) $84$. *Mistake:* Put the power on the wrong part of the term.
- C) $448$. *Mistake:* Used the term for $x$ to the first power.
- D) $560$. *Mistake:* Used the term for $x$ to the third power.

### U3.S6 / match / seed 7040 (level 4, 3 steps)

If $(ax + b)^2 = 4x^2 + 12x + 9$ for all values of $x$, where $a$ and $b$ are constants and $a > 0$, what is the value of $a + b$?

- A) $2$. *Mistake:* Found $a$ and stopped.
- B) **$5$** ✔ key
- C) $6$. *Mistake:* Multiplied $a$ and $b$ instead of adding.
- D) $13$. *Mistake:* Added the first and last coefficients of the expanded form.

### U3.S6 / term / seed 7066 (level 4, 2 steps)

What is the coefficient of $x^2$ in the expansion of $(x - 4)^4$?

- A) $-256$. *Mistake:* Used the term for $x$ to the first power.
- B) $-16$. *Mistake:* Used the term for $x$ to the third power.
- C) $6$. *Mistake:* Reported only the binomial coefficient.
- D) **$96$** ✔ key

### U3.S6 / match / seed 7079 (level 4, 3 steps)

If $(ax + b)^2 = 9x^2 + 6x + 1$ for all values of $x$, where $a$ and $b$ are constants and $a > 0$, what is the value of $a + b$?

- A) $3$. *Mistake:* Found $a$ and stopped.
- B) **$4$** ✔ key
- C) $6$. *Mistake:* Reported the coefficient of the middle term.
- D) $10$. *Mistake:* Added the first and last coefficients of the expanded form.

## U3.S7 Complex numbers

### U3.S7 / powers / seed 7001 (level 5, 3 steps)

What is the value of $i^{17} + i^{34} + i^{39}$, where $i = \sqrt{-1}$?

- A) $i$. *Mistake:* Used a cycle of length 3.
- B) **$-1$** ✔ key
- C) $-1 + 2i$. *Mistake:* Used $i^3 = i$.
- D) $1 + 2i$. *Mistake:* Used $i^2 = 1$.

### U3.S7 / product / seed 7014 (level 3, 2 steps)

What is the product $(-3 - 3i)(-5 - 5i)$, where $i = \sqrt{-1}$?

- A) $15 + 15i$. *Mistake:* Multiplied the real parts and the imaginary parts and skipped the cross terms.
- B) $-8 - 8i$. *Mistake:* Added the two numbers instead of multiplying.
- C) $30$. *Mistake:* Combined the real and imaginary parts into one real number.
- D) **$30i$** ✔ key

### U3.S7 / roots / seed 7027 (level 3, 2 steps)

What are the solutions of the equation $z^2 + 4 = 0$, where $z$ is a complex number?

- A) $-2i$. *Mistake:* Gave only the negative imaginary solution.
- B) $\pm 4i$. *Mistake:* Did not take the square root of the number.
- C) $2i$. *Mistake:* Gave only the positive imaginary solution.
- D) **$\pm 2i$** ✔ key

### U3.S7 / roots / seed 7040 (level 3, 2 steps)

What are the solutions of the equation $3z^2 + 48 = 0$, where $z$ is a complex number?

- A) **$\pm 4i$** ✔ key
- B) $\pm 4$. *Mistake:* Ignored that the right side is negative and gave real solutions.
- C) $-4i$. *Mistake:* Gave only the negative imaginary solution.
- D) $\pm 16i$. *Mistake:* Did not take the square root of the number.

### U3.S7 / product / seed 7053 (level 3, 2 steps)

What is the product $(-5 - 2i)(2 + 4i)$, where $i = \sqrt{-1}$?

- A) $-26$. *Mistake:* Combined the real and imaginary parts into one real number.
- B) **$-2 - 24i$** ✔ key
- C) $-2 - 16i$. *Mistake:* Subtracted the cross terms.
- D) $-18 - 24i$. *Mistake:* Used $i^2 = 1$ instead of $-1$.

### U3.S7 / powers / seed 7066 (level 5, 3 steps)

What is the value of $i^{47} + i^{9} + i^{54}$, where $i = \sqrt{-1}$?

- A) $1 + 2i$. *Mistake:* Used $i^2 = 1$.
- B) **$-1$** ✔ key
- C) $-1 + 2i$. *Mistake:* Used $i^3 = i$.
- D) $1$. *Mistake:* Used a cycle of length 3.

## U4.S1 Function notation, tables, composition & domain/range

### U4.S1 / domain / seed 7001 (level 4, 2 steps)

What value of $x$ is not in the domain of the function $f(x) = \frac{x - 4}{x - 5}$?

- A) $-4$. *Mistake:* Reported the constant in the numerator.
- B) $0$. *Mistake:* Assumed zero is the only excluded value.
- C) $4$. *Mistake:* Gave the value that makes the numerator zero.
- D) **$5$** ✔ key

### U4.S1 / table / seed 7014 (level 2, 2 steps)

Some values of the functions $f$ and $g$ are $f(1) = 4,\ f(2) = 2,\ f(3) = 2,\ f(4) = 3$ and $g(1) = 20,\ g(2) = 23,\ g(3) = 16,\ g(4) = 19$. What is the value of $g(f(1))$?

- A) $4$. *Mistake:* Stopped after reading $f$ and never applied $g$.
- B) **$19$** ✔ key
- C) $24$. *Mistake:* Added $f$ and $g$ at the input instead of composing.
- D) $80$. *Mistake:* Multiplied $f$ and $g$ at the input.

### U4.S1 / negInput / seed 7027 (level 3, 2 steps)

The function $f$ is defined by $f(x) = 2x^2 - 4x - 1$. What is the value of $f(-2)$?

- A) $-1$. *Mistake:* Evaluated $f$ at the positive input.
- B) $1$. *Mistake:* Evaluated at the positive input and negated the result.
- C) **$15$** ✔ key
- D) $17$. *Mistake:* Subtracted the constant term.

### U4.S1 / compose / seed 7040 (level 3, 2 steps)

The functions $f$ and $g$ are defined by $f(x) = -4x + 6$ and $g(x) = x^2 - 3$. What is the value of $g(f(3))$?

- A) $-36$. *Mistake:* Multiplied $f$ and $g$ instead of composing them.
- B) $-18$. *Mistake:* Applied $g$ first and then $f$.
- C) **$33$** ✔ key
- D) $81$. *Mistake:* Squared the sum of $f$ of the input and the constant.

### U4.S1 / table / seed 7053 (level 2, 2 steps)

Some values of the functions $f$ and $g$ are $f(1) = 3,\ f(2) = 2,\ f(3) = 1,\ f(4) = 3$ and $g(1) = 18,\ g(2) = 19,\ g(3) = 20,\ g(4) = 10$. What is the value of $g(f(1))$?

- A) $3$. *Mistake:* Stopped after reading $f$ and never applied $g$.
- B) $18$. *Mistake:* Read $g$ at the original input and skipped $f$.
- C) **$20$** ✔ key
- D) $21$. *Mistake:* Added $f$ and $g$ at the input instead of composing.

### U4.S1 / compose / seed 7066 (level 3, 2 steps)

The functions $f$ and $g$ are defined by $f(x) = -2x - 6$ and $g(x) = x^2 + 5$. What is the value of $g(f(4))$?

- A) $-48$. *Mistake:* Applied $g$ first and then $f$.
- B) $-9$. *Mistake:* Added the constant of $g$ without squaring $f$ of the input.
- C) $81$. *Mistake:* Squared the sum of $f$ of the input and the constant.
- D) **$201$** ✔ key

### U4.S1 / domain / seed 7105 (level 4, 2 steps)

What value of $x$ is not in the domain of the function $f(x) = \frac{x + 6}{x + 5}$?

- A) **$-5$** ✔ key
- B) $0$. *Mistake:* Assumed zero is the only excluded value.
- C) $5$. *Mistake:* Used the opposite of the value that makes the denominator zero.
- D) $6$. *Mistake:* Reported the constant in the numerator.

### U4.S1 / negInput / seed 7131 (level 3, 2 steps)

The function $f$ is defined by $f(x) = 3x^2 - 3x + 2$. What is the value of $f(-4)$?

- A) $-38$. *Mistake:* Evaluated at the positive input and negated the result.
- B) $38$. *Mistake:* Evaluated $f$ at the positive input.
- C) $58$. *Mistake:* Subtracted the constant term.
- D) **$62$** ✔ key

## U4.S2 Inverse functions & verification

### U4.S2 / form / seed 7001 (level 4, 2 steps)

Which of the following is the inverse function of $f(x) = 4x - 7$?

- A) **$\frac{x + 7}{4}$** ✔ key
- B) $\frac{x}{4} + 7$. *Mistake:* Divided only the $x$ and subtracted the constant afterward, the wrong order.
- C) $4x + 7$. *Mistake:* Used the inverse operation on the constant but kept multiplying by $a$.
- D) $\frac{x - 7}{4}$. *Mistake:* Used the wrong sign on the constant when undoing it.

### U4.S2 / eval / seed 7014 (level 3, 2 steps)

The function $f$ is defined by $f(x) = 5x + 5$. What is the value of $f^{-1}(40)$?

- A) $3$. *Mistake:* Divided first and subtracted second, the wrong order for undoing $ax + b$.
- B) **$7$** ✔ key
- C) $35$. *Mistake:* Subtracted $b$ and forgot to divide by $a$.
- D) $205$. *Mistake:* Evaluated $f$ at the number instead of finding the input that gives it.

### U4.S2 / form / seed 7027 (level 4, 2 steps)

Which of the following is the inverse function of $f(x) = 3x - 7$?

- A) $\frac{x - 7}{3}$. *Mistake:* Used the wrong sign on the constant when undoing it.
- B) **$\frac{x + 7}{3}$** ✔ key
- C) $\frac{x}{3} + 7$. *Mistake:* Divided only the $x$ and subtracted the constant afterward, the wrong order.
- D) $\frac{1}{3x - 7}$. *Mistake:* Took the reciprocal of $f(x)$.

### U4.S2 / table / seed 7040 (level 2, 1 steps)

The function $f$ has an inverse. Its values are $f(1) = 3,\ f(2) = 5,\ f(3) = 4,\ f(4) = 1,\ f(5) = 2$. What is the value of $f^{-1}(1)$?

- A) $1$. *Mistake:* Reported the number given in the question.
- B) $3$. *Mistake:* Applied $f$ to the given number instead of finding which input gives it.
- C) **$4$** ✔ key
- D) $5$. *Mistake:* Read the input one row below the correct one.

### U4.S2 / table / seed 7079 (level 2, 1 steps)

The function $f$ has an inverse. Its values are $f(1) = 5,\ f(2) = 4,\ f(3) = 1,\ f(4) = 2,\ f(5) = 3$. What is the value of $f^{-1}(4)$?

- A) $1$. *Mistake:* Read the input one row above the correct one.
- B) **$2$** ✔ key
- C) $3$. *Mistake:* Read the input one row below the correct one.
- D) $4$. *Mistake:* Reported the number given in the question.

### U4.S2 / eval / seed 7105 (level 3, 2 steps)

The function $f$ is defined by $f(x) = 2x - 6$. What is the value of $f^{-1}(2)$?

- A) $-2$. *Mistake:* Evaluated $f$ at the number instead of finding the input that gives it.
- B) **$4$** ✔ key
- C) $7$. *Mistake:* Divided first and subtracted second, the wrong order for undoing $ax + b$.
- D) $8$. *Mistake:* Subtracted $b$ and forgot to divide by $a$.

## U4.S3 Reading graphs: rate of change, symmetry, intervals & transformations

### U4.S3 / both / seed 7001 (level 4, 2 steps)

The function $f$ is even and the function $g$ is odd. If $f(-8) = -3$ and $g(-8) = -5$, what is the value of $f(8) + g(8)$?

- A) $-3$. *Mistake:* Found only the even function's value.
- B) $-2$. *Mistake:* Flipped the even function's value instead of the odd one's.
- C) **$2$** ✔ key
- D) $5$. *Mistake:* Found only the odd function's value.

### U4.S3 / parity / seed 7014 (level 2, 1 steps)

The function $f$ is odd. If $f(2) = -5$, what is the value of $f(-2)$?

- A) $-5$. *Mistake:* Used the rule for an even function.
- B) $0$. *Mistake:* Assumed the two values cancel.
- C) $2$. *Mistake:* Reported the input instead of the output.
- D) **$5$** ✔ key

### U4.S3 / formula / seed 7027 (level 4, 3 steps)

The function $f$ is defined by $f(x) = 2x^2 + 6x + 2$. What is the average rate of change of $f$ over the interval from $x = 2$ to $x = 7$?

- A) $-24$. *Mistake:* Subtracted the endpoints in the wrong order for one of the two changes.
- B) **$24$** ✔ key
- C) $82$. *Mistake:* Averaged the two function values instead of finding a rate.
- D) $120$. *Mistake:* Found the change in $f$ and never divided by the change in $x$.

### U4.S3 / both / seed 7040 (level 4, 2 steps)

The function $f$ is even and the function $g$ is odd. If $f(-3) = 3$ and $g(-3) = 4$, what is the value of $f(3) + g(3)$?

- A) **$-1$** ✔ key
- B) $0$. *Mistake:* Assumed the symmetric values cancel.
- C) $1$. *Mistake:* Flipped the even function's value instead of the odd one's.
- D) $7$. *Mistake:* Used the odd function's value at $-a$ without flipping its sign.

### U4.S3 / shift / seed 7053 (level 3, 2 steps)

The point $(-5, -6)$ is on the graph of $y = f(x)$. The function $g$ is defined by $g(x) = f(x + 3) + 2$. What is the sum of the coordinates of the corresponding point on the graph of $y = g(x)$?

- A) $-16$. *Mistake:* Moved the point the wrong way vertically.
- B) **$-12$** ✔ key
- C) $-9$. *Mistake:* Applied the vertical shift and skipped the horizontal one.
- D) $-6$. *Mistake:* Moved the point the wrong way horizontally.

### U4.S3 / formula / seed 7092 (level 4, 3 steps)

The function $f$ is defined by $f(x) = 2x^2 + 2x - 6$. What is the average rate of change of $f$ over the interval from $x = -2$ to $x = 0$?

- A) $-4$. *Mistake:* Found the change in $f$ and never divided by the change in $x$.
- B) **$-2$** ✔ key
- C) $2$. *Mistake:* Subtracted the endpoints in the wrong order for one of the two changes.
- D) $6$. *Mistake:* Used the difference of the endpoints where the sum belongs after simplifying.

### U4.S3 / shift / seed 7105 (level 3, 2 steps)

The point $(5, 2)$ is on the graph of $y = f(x)$. The function $g$ is defined by $g(x) = f(x + 4) - 2$. What is the sum of the coordinates of the corresponding point on the graph of $y = g(x)$?

- A) **$1$** ✔ key
- B) $7$. *Mistake:* Gave the coordinate sum of the original point.
- C) $9$. *Mistake:* Moved the point the wrong way horizontally.
- D) $13$. *Mistake:* Moved the point the wrong way in both directions.

### U4.S3 / parity / seed 7170 (level 2, 1 steps)

The function $f$ is odd. If $f(6) = -5$, what is the value of $f(-6)$?

- A) $-10$. *Mistake:* Added the two matching values.
- B) $-5$. *Mistake:* Used the rule for an even function.
- C) $0$. *Mistake:* Assumed the two values cancel.
- D) **$5$** ✔ key

## U4.S4 Exponential growth, decay & models

### U4.S4 / double / seed 7001 (level 4, 3 steps)

A culture contains 20 bacteria at the start of an experiment, and the number of bacteria triples every 3 hours. How many bacteria are in the culture after 6 hours?

- A) $60$. *Mistake:* Counted one fewer growth period.
- B) $120$. *Mistake:* Multiplied by the number of periods instead of raising to that power.
- C) $160$. *Mistake:* Reported only the amount of growth, not the total.
- D) **$180$** ✔ key

### U4.S4 / solve / seed 7014 (level 5, 3 steps)

The function $f$ is defined by $f(x) = a \cdot b^x$, where $a$ and $b$ are positive constants. If $f(1) = 3$ and $f(3) = 27$, what is the value of $b$?

- A) $1$. *Mistake:* Reported the starting value $a$.
- B) $2$. *Mistake:* Reported the growth rate $b - 1$ instead of the factor.
- C) **$3$** ✔ key
- D) $9$. *Mistake:* Divided the two values and stopped, giving $b^2$.

### U4.S4 / rate / seed 7027 (level 5, 3 steps)

The value of a piece of equipment is \$375 today. Each year its value decreases by 20% of its value the year before. What is the value of the equipment, in dollars, after 3 years?

- A) $150$. *Mistake:* Took 20% of the starting value for each year instead of compounding.
- B) **$192$** ✔ key
- C) $300$. *Mistake:* Applied the yearly change only once.
- D) $648$. *Mistake:* Used the factor for a increase instead.

### U4.S4 / solve / seed 7040 (level 5, 3 steps)

The function $f$ is defined by $f(x) = a \cdot b^x$, where $a$ and $b$ are positive constants. If $f(1) = 12$ and $f(3) = 192$, what is the value of $b$?

- A) $3$. *Mistake:* Reported the starting value $a$.
- B) **$4$** ✔ key
- C) $8$. *Mistake:* Divided the exponent difference into the ratio instead of taking a root.
- D) $12$. *Mistake:* Reported the first table value.

### U4.S4 / rate / seed 7053 (level 5, 3 steps)

The value of a piece of equipment is \$50 today. Each year its value decreases by 40% of its value the year before. What is the value of the equipment, in dollars, after 2 years?

- A) **$18$** ✔ key
- B) $30$. *Mistake:* Applied the yearly change only once.
- C) $60$. *Mistake:* Multiplied by the number of years instead of raising to that power.
- D) $98$. *Mistake:* Used the factor for a increase instead.

### U4.S4 / double / seed 7196 (level 4, 3 steps)

A culture contains 10 bacteria at the start of an experiment, and the number of bacteria doubles every 3 hours. How many bacteria are in the culture after 6 hours?

- A) $20$. *Mistake:* Counted one fewer growth period.
- B) $30$. *Mistake:* Reported only the amount of growth, not the total.
- C) **$40$** ✔ key
- D) $80$. *Mistake:* Counted one extra growth period.

## U4.S5 Asymptotes, piecewise & step functions

### U4.S5 / horizontal / seed 7001 (level 4, 2 steps)

The graph of $f(x) = \frac{-16x + 8}{4x + 20}$ has the horizontal asymptote $y = c$. What is the value of $c$?

- A) $-16$. *Mistake:* Reported the numerator's coefficient without dividing.
- B) $-5$. *Mistake:* Gave the vertical asymptote's $x$-value.
- C) **$-4$** ✔ key
- D) $4$. *Mistake:* Used the opposite sign for the ratio of leading coefficients.

### U4.S5 / piece / seed 7014 (level 4, 3 steps)

The function $f$ is defined by $f(x) = -3x^2 - 2$ for $x < 4$ and $f(x) = -5x - 4$ for $x \ge 4$. What is the value of $f(3) + f(4)$?

- A) $-79$. *Mistake:* Used the other rule at the boundary value.
- B) $-69$. *Mistake:* Used each rule for the wrong input.
- C) **$-53$** ✔ key
- D) $-24$. *Mistake:* Found only the value at the larger input.

### U4.S5 / step / seed 7027 (level 4, 2 steps)

A parking garage charges \$5 for the first hour or any part of the first hour, and \$1 for each additional hour or any part of an additional hour. How many dollars does it cost to park for 4 hours and 50 minutes?

- A) $5$. *Mistake:* Charged every hour at the additional-hour rate.
- B) **$9$** ✔ key
- C) $10$. *Mistake:* Charged the first hour at the additional-hour rate as well.
- D) $25$. *Mistake:* Charged every hour at the first-hour rate.

### U4.S5 / piece / seed 7040 (level 4, 3 steps)

The function $f$ is defined by $f(x) = 2x^2 - 5$ for $x < 2$ and $f(x) = 4x + 3$ for $x \ge 2$. What is the value of $f(1) + f(2)$?

- A) **$8$** ✔ key
- B) $10$. *Mistake:* Used each rule for the wrong input.
- C) $11$. *Mistake:* Found only the value at the larger input.
- D) $18$. *Mistake:* Used one rule for both inputs, the one that does not apply to the boundary.

### U4.S5 / vertical / seed 7079 (level 4, 2 steps)

Which of the following is the equation of the vertical asymptote of the graph of $f(x) = \frac{(x + 6)(x - 6)}{(x + 6)(x + 4)}$?

- A) $x = 6$. *Mistake:* Gave a zero of the function instead of an asymptote.
- B) $x = 4$. *Mistake:* Used the opposite of the value that makes the factor zero.
- C) **$x = -4$** ✔ key
- D) $x = -6$. *Mistake:* Chose the factor that cancels, which gives a hole rather than an asymptote.

### U4.S5 / step / seed 7092 (level 4, 2 steps)

A parking garage charges \$5 for the first hour or any part of the first hour, and \$4 for each additional hour or any part of an additional hour. How many dollars does it cost to park for 4 hours and 20 minutes?

- A) $17$. *Mistake:* Counted only the full hours.
- B) $20$. *Mistake:* Charged every hour at the additional-hour rate.
- C) **$21$** ✔ key
- D) $25$. *Mistake:* Charged every hour at the first-hour rate.

### U4.S5 / vertical / seed 7105 (level 4, 2 steps)

Which of the following is the equation of the vertical asymptote of the graph of $f(x) = \frac{(x + 5)(x + 6)}{(x + 5)(x + 3)}$?

- A) $y = 1$. *Mistake:* Gave the horizontal asymptote.
- B) **$x = -3$** ✔ key
- C) $x = 3$. *Mistake:* Used the opposite of the value that makes the factor zero.
- D) $x = -5$. *Mistake:* Chose the factor that cancels, which gives a hole rather than an asymptote.

### U4.S5 / horizontal / seed 7144 (level 4, 2 steps)

The graph of $f(x) = \frac{4x - 1}{2x - 2}$ has the horizontal asymptote $y = c$. What is the value of $c$?

- A) $-2$. *Mistake:* Used the opposite sign for the ratio of leading coefficients.
- B) $1$. *Mistake:* Gave the vertical asymptote's $x$-value.
- C) **$2$** ✔ key
- D) $4$. *Mistake:* Reported the numerator's coefficient without dividing.

## U4.S6 Logarithms

### U4.S6 / solve / seed 7001 (level 4, 2 steps)

What is the value of $x$ that satisfies $\log_{3} (x + 3) = 3$?

- A) $0$. *Mistake:* Subtracted the constant from the right side without using the base.
- B) **$24$** ✔ key
- C) $27$. *Mistake:* Stopped after finding the argument and never removed the constant.
- D) $30$. *Mistake:* Added the constant instead of subtracting it.

### U4.S6 / convert / seed 7014 (level 3, 1 steps)

If $\log_{5} x = 2$, what is the value of $x$?

- A) $10$. *Mistake:* Multiplied the base and the logarithm.
- B) **$25$** ✔ key
- C) $32$. *Mistake:* Swapped the base and the exponent.
- D) $125$. *Mistake:* Raised the base to one power too many.

### U4.S6 / laws / seed 7027 (level 4, 2 steps)

What is the value of $\log_{2} 4 + \log_{2} 2$?

- A) $1$. *Mistake:* Subtracted the logarithms.
- B) $2$. *Mistake:* Multiplied the two logarithms instead of adding them.
- C) **$3$** ✔ key
- D) $8$. *Mistake:* Reported the product of the two numbers rather than its logarithm.

### U4.S6 / laws / seed 7040 (level 4, 2 steps)

What is the value of $\log_{3} 81 + \log_{3} 3$?

- A) $3$. *Mistake:* Subtracted the logarithms.
- B) **$5$** ✔ key
- C) $84$. *Mistake:* Added the two numbers inside the logarithms.
- D) $243$. *Mistake:* Reported the product of the two numbers rather than its logarithm.

### U4.S6 / convert / seed 7053 (level 3, 1 steps)

If $\log_{4} x = 4$, what is the value of $x$?

- A) $4$. *Mistake:* Reported the logarithm itself.
- B) $8$. *Mistake:* Added the base and the logarithm.
- C) $16$. *Mistake:* Multiplied the base and the logarithm.
- D) **$256$** ✔ key

### U4.S6 / solve / seed 7079 (level 4, 2 steps)

What is the value of $x$ that satisfies $\log_{2} (x - 6) = 2$?

- A) $-2$. *Mistake:* Added the constant instead of subtracting it.
- B) $4$. *Mistake:* Stopped after finding the argument and never removed the constant.
- C) $8$. *Mistake:* Subtracted the constant from the right side without using the base.
- D) **$10$** ✔ key

## U5.S1 Angles, parallel lines, triangles & polygons

### U5.S1 / isosceles / seed 7001 (level 3, 2 steps)

In triangle $ABC$, side $AB$ has the same length as side $AC$, and the measure of angle $A$ is $48^\circ$. What is the measure, in degrees, of angle $B$?

- A) $48$. *Mistake:* Reported the given angle.
- B) **$66$** ✔ key
- C) $84$. *Mistake:* Treated the given angle as one of the two equal base angles.
- D) $132$. *Mistake:* Subtracted the apex angle from 180° and did not split it between two equal angles.

### U5.S1 / exterior / seed 7014 (level 3, 2 steps)

In triangle $ABC$, angle $A$ measures $29^\circ$ and angle $B$ measures $25^\circ$. Side $BC$ is extended past $C$ to a point $D$. What is the measure, in degrees, of angle $ACD$?

- A) **$54$** ✔ key
- B) $126$. *Mistake:* Found the third interior angle instead of the exterior angle.
- C) $151$. *Mistake:* Subtracted only one angle from 180°.
- D) $306$. *Mistake:* Subtracted the two angles from 360° instead of using the exterior-angle rule.

### U5.S1 / sides / seed 7027 (level 5, 3 steps)

Each interior angle of a regular polygon measures $108^\circ$. How many sides does the polygon have?

- A) $3$. *Mistake:* Reported the number of triangles, $n - 2$.
- B) **$5$** ✔ key
- C) $7$. *Mistake:* Added 2 to the number of triangles in the wrong direction.
- D) $72$. *Mistake:* Reported the exterior angle.

### U5.S1 / sides / seed 7040 (level 5, 3 steps)

Each interior angle of a regular polygon measures $150^\circ$. How many sides does the polygon have?

- A) $10$. *Mistake:* Reported the number of triangles, $n - 2$.
- B) **$12$** ✔ key
- C) $20$. *Mistake:* Doubled the number of triangles.
- D) $30$. *Mistake:* Reported the exterior angle.

### U5.S1 / transversal / seed 7053 (level 4, 3 steps)

Lines $\ell$ and $m$ are parallel and are cut by a transversal. Two of the angles formed are same-side interior angles and measure $(4x + 1)^\circ$ and $(2x + 119)^\circ$. What is the measure, in degrees, of the angle measuring $(4x + 1)^\circ$?

- A) $10$. *Mistake:* Found $x$ and stopped before finding the angle.
- B) **$41$** ✔ key
- C) $49$. *Mistake:* Reported the complement of the angle.
- D) $237$. *Mistake:* Treated the angles as equal instead.

### U5.S1 / isosceles / seed 7066 (level 3, 2 steps)

In triangle $ABC$, side $AB$ has the same length as side $AC$, and the measure of angle $A$ is $66^\circ$. What is the measure, in degrees, of angle $B$?

- A) $24$. *Mistake:* Subtracted the apex angle from 90°.
- B) $48$. *Mistake:* Treated the given angle as one of the two equal base angles.
- C) **$57$** ✔ key
- D) $114$. *Mistake:* Subtracted the apex angle from 180° and did not split it between two equal angles.

### U5.S1 / regular / seed 7079 (level 3, 2 steps)

What is the measure, in degrees, of each interior angle of a regular polygon with 10 sides?

- A) $36$. *Mistake:* Found the exterior angle instead of the interior angle.
- B) $90$. *Mistake:* Assumed every interior angle is a right angle.
- C) $126$. *Mistake:* Used $n - 3$ in place of $n - 2$ in the angle-sum formula.
- D) **$144$** ✔ key

### U5.S1 / exterior / seed 7105 (level 3, 2 steps)

In triangle $ABC$, angle $A$ measures $66^\circ$ and angle $B$ measures $62^\circ$. Side $BC$ is extended past $C$ to a point $D$. What is the measure, in degrees, of angle $ACD$?

- A) $52$. *Mistake:* Found the third interior angle instead of the exterior angle.
- B) $114$. *Mistake:* Subtracted only one angle from 180°.
- C) $118$. *Mistake:* Subtracted only the other angle from 180°.
- D) **$128$** ✔ key

### U5.S1 / transversal / seed 7118 (level 4, 3 steps)

Lines $\ell$ and $m$ are parallel and are cut by a transversal. Two of the angles formed are same-side interior angles and measure $(5x + 15)^\circ$ and $(3x - 27)^\circ$. What is the measure, in degrees, of the angle measuring $(5x + 15)^\circ$?

- A) $-90$. *Mistake:* Treated the angles as equal instead.
- B) $24$. *Mistake:* Found $x$ and stopped before finding the angle.
- C) $45$. *Mistake:* Reported the supplement of the angle.
- D) **$135$** ✔ key

### U5.S1 / regular / seed 7183 (level 3, 2 steps)

What is the measure, in degrees, of each interior angle of a regular polygon with 6 sides?

- A) $90$. *Mistake:* Assumed every interior angle is a right angle.
- B) **$120$** ✔ key
- C) $150$. *Mistake:* Used $n - 1$ in place of $n - 2$ in the angle-sum formula.
- D) $720$. *Mistake:* Reported the sum of all the interior angles.

## U5.S2 Similarity, congruence & scale factors

### U5.S2 / proportion / seed 7001 (level 3, 2 steps)

Triangle $ABC$ is similar to triangle $DEF$, with $AB$ corresponding to $DE$ and $BC$ corresponding to $EF$. The length of $AB$ is 15, the length of $BC$ is 18, and the length of $DE$ is 5. What is the length of $EF$?

- A) $5$. *Mistake:* Reported the corresponding side given in the question.
- B) **$6$** ✔ key
- C) $8$. *Mistake:* Added the difference of the known sides instead of using a ratio.
- D) $23$. *Mistake:* Added the two sides from different triangles.

### U5.S2 / area / seed 7014 (level 4, 2 steps)

Two similar triangles have corresponding sides in the ratio $1 : 3$. The area of the smaller triangle is 2 square inches. What is the area, in square inches, of the larger triangle?

- A) $6$. *Mistake:* Multiplied the area by the ratio of the sides without squaring it.
- B) **$18$** ✔ key
- C) $20$. *Mistake:* Added the areas of the two triangles.
- D) $54$. *Mistake:* Cubed the ratio of the sides.

### U5.S2 / indirect / seed 7027 (level 3, 2 steps)

At the same time of day, a 4-foot-tall person casts a shadow 2 feet long, and a tree casts a shadow 16 feet long. How many feet tall is the tree?

- A) $14$. *Mistake:* Subtracted the shadow lengths and stopped.
- B) $18$. *Mistake:* Added the difference in shadow lengths to the person's height.
- C) **$32$** ✔ key
- D) $64$. *Mistake:* Multiplied the height by the tree's shadow length.

### U5.S2 / volume / seed 7040 (level 5, 2 steps)

Two similar solids have corresponding edges in the ratio $3 : 4$. The volume of the smaller solid is 108 cubic centimeters. What is the volume, in cubic centimeters, of the larger solid?

- A) $64$. *Mistake:* Reported the area ratio times the multiplier.
- B) $144$. *Mistake:* Multiplied the volume by the ratio of the edges without cubing it.
- C) $192$. *Mistake:* Squared the ratio of the edges, the rule for area.
- D) **$256$** ✔ key

### U5.S2 / area / seed 7053 (level 4, 2 steps)

Two similar triangles have corresponding sides in the ratio $3 : 5$. The area of the smaller triangle is 27 square inches. What is the area, in square inches, of the larger triangle?

- A) $31$. *Mistake:* Added the square of the difference in sides to the area.
- B) $45$. *Mistake:* Multiplied the area by the ratio of the sides without squaring it.
- C) **$75$** ✔ key
- D) $125$. *Mistake:* Cubed the ratio of the sides.

### U5.S2 / volume / seed 7066 (level 5, 2 steps)

Two similar solids have corresponding edges in the ratio $3 : 4$. The volume of the smaller solid is 54 cubic centimeters. What is the volume, in cubic centimeters, of the larger solid?

- A) $32$. *Mistake:* Reported the area ratio times the multiplier.
- B) $72$. *Mistake:* Multiplied the volume by the ratio of the edges without cubing it.
- C) $96$. *Mistake:* Squared the ratio of the edges, the rule for area.
- D) **$128$** ✔ key

### U5.S2 / midsegment / seed 7105 (level 5, 3 steps)

In triangle $ABC$, points $D$ and $E$ are the midpoints of sides $AB$ and $AC$. The length of $DE$ is $2x - 2$ and the length of $BC$ is $7x - 13$. What is the length of $DE$?

- A) $2$. *Mistake:* Divided the third side by 4 instead of 2.
- B) $3$. *Mistake:* Found $x$ and stopped.
- C) **$4$** ✔ key
- D) $12$. *Mistake:* Added the lengths of $DE$ and $BC$.

### U5.S2 / indirect / seed 7118 (level 3, 2 steps)

At the same time of day, a 6-foot-tall person casts a shadow 3 feet long, and a tree casts a shadow 9 feet long. How many feet tall is the tree?

- A) $9$. *Mistake:* Reported the tree's shadow length.
- B) $12$. *Mistake:* Added the difference in shadow lengths to the person's height.
- C) **$18$** ✔ key
- D) $54$. *Mistake:* Multiplied the height by the tree's shadow length.

### U5.S2 / proportion / seed 7131 (level 3, 2 steps)

Triangle $ABC$ is similar to triangle $DEF$, with $AB$ corresponding to $DE$ and $BC$ corresponding to $EF$. The length of $AB$ is 10, the length of $BC$ is 25, and the length of $DE$ is 6. What is the length of $EF$?

- A) $6$. *Mistake:* Reported the corresponding side given in the question.
- B) **$15$** ✔ key
- C) $21$. *Mistake:* Added the difference of the known sides instead of using a ratio.
- D) $31$. *Mistake:* Added the two sides from different triangles.

### U5.S2 / midsegment / seed 7235 (level 5, 3 steps)

In triangle $ABC$, points $D$ and $E$ are the midpoints of sides $AB$ and $AC$. The length of $DE$ is $2x + 6$ and the length of $BC$ is $5x + 3$. What is the length of $DE$?

- A) $12$. *Mistake:* Divided the third side by 4 instead of 2.
- B) $16$. *Mistake:* Divided the third side by 3 instead of 2.
- C) **$24$** ✔ key
- D) $48$. *Mistake:* Reported the length of the third side.

## U5.S3 Right triangles: Pythagorean, special triangles & SOHCAHTOA

### U5.S3 / ratio / seed 7001 (level 4, 2 steps)

In right triangle $ABC$, the right angle is at $C$, $AB = 17$, $BC = 8$ and $AC = 15$. What is the value of $\tan A$?

- A) $\frac{8}{17}$. *Mistake:* Used the wrong trigonometric ratio for the sides.
- B) **$\frac{8}{15}$** ✔ key
- C) $\frac{15}{17}$. *Mistake:* Mixed up which leg is opposite and which is adjacent.
- D) $\frac{15}{8}$. *Mistake:* Inverted the ratio.

### U5.S3 / special / seed 7014 (level 3, 1 steps)

In a $45^\circ$-$45^\circ$-$90^\circ$ triangle, each leg has length 6. Which of the following is the length of the hypotenuse?

- A) $\frac{6\sqrt{2}}{2}$. *Mistake:* Divided the hypotenuse formula by 2.
- B) $6\sqrt{3}$. *Mistake:* Used the 30°-60°-90° ratio.
- C) **$6\sqrt{2}$** ✔ key
- D) $12$. *Mistake:* Doubled the leg.

### U5.S3 / ratio / seed 7027 (level 4, 2 steps)

In right triangle $ABC$, the right angle is at $C$, $AB = 26$, $BC = 10$ and $AC = 24$. What is the value of $\cos A$?

- A) $\frac{5}{13}$. *Mistake:* Mixed up which leg is opposite and which is adjacent.
- B) $\frac{5}{12}$. *Mistake:* Used the wrong trigonometric ratio for the sides.
- C) **$\frac{12}{13}$** ✔ key
- D) $\frac{13}{12}$. *Mistake:* Inverted the ratio.

### U5.S3 / leg / seed 7079 (level 3, 2 steps)

In right triangle $ABC$, the right angle is at $C$, $AB = 26$ and $AC = 10$. What is the length of $BC$?

- A) $10$. *Mistake:* Reported the leg given in the question.
- B) $16$. *Mistake:* Subtracted the known leg from the hypotenuse.
- C) **$24$** ✔ key
- D) $576$. *Mistake:* Found $c^2 - a^2$ and did not take the square root.

### U5.S3 / leg / seed 7092 (level 3, 2 steps)

In right triangle $ABC$, the right angle is at $C$, $AB = 17$ and $AC = 15$. What is the length of $BC$?

- A) $2$. *Mistake:* Subtracted the known leg from the hypotenuse.
- B) **$8$** ✔ key
- C) $15$. *Mistake:* Reported the leg given in the question.
- D) $17$. *Mistake:* Reported the hypotenuse.

### U5.S3 / setup / seed 7105 (level 4, 1 steps)

A ladder 26 feet long leans against a wall and makes an angle of $25^\circ$ with the ground. Which of the following expressions gives the distance, in feet, from the base of the ladder to the wall?

- A) $\frac{26}{\sin 25^\circ}$. *Mistake:* Divided by the sin instead of multiplying by the right ratio.
- B) $26\tan 25^\circ$. *Mistake:* Used tan where the sides call for cos.
- C) $26\sin 25^\circ$. *Mistake:* Used sin where the sides call for cos.
- D) **$26\cos 25^\circ$** ✔ key

### U5.S3 / special / seed 7131 (level 3, 1 steps)

In a $30^\circ$-$60^\circ$-$90^\circ$ triangle, the shorter leg has length 5. Which of the following is the length of the longer leg?

- A) $10$. *Mistake:* Gave the hypotenuse instead of the longer leg.
- B) **$5\sqrt{3}$** ✔ key
- C) $5\sqrt{2}$. *Mistake:* Used the 45°-45°-90° ratio.
- D) $\frac{5\sqrt{3}}{2}$. *Mistake:* Halved the longer leg.

### U5.S3 / hyp / seed 7144 (level 2, 2 steps)

In right triangle $ABC$, the right angle is at $C$, $AC = 45$ and $BC = 60$. What is the length of $AB$?

- A) $60$. *Mistake:* Reported the longer leg.
- B) **$75$** ✔ key
- C) $1350$. *Mistake:* Found the area of the triangle.
- D) $5625$. *Mistake:* Found $a^2 + b^2$ and did not take the square root.

### U5.S3 / hyp / seed 7222 (level 2, 2 steps)

In right triangle $ABC$, the right angle is at $C$, $AC = 3$ and $BC = 4$. What is the length of $AB$?

- A) **$5$** ✔ key
- B) $6$. *Mistake:* Found the area of the triangle.
- C) $7$. *Mistake:* Added the two legs.
- D) $25$. *Mistake:* Found $a^2 + b^2$ and did not take the square root.

### U5.S3 / setup / seed 7274 (level 4, 1 steps)

From a point on level ground 23 feet from the base of a building, the angle of elevation to the top of the building is $50^\circ$. Which of the following expressions gives the height, in feet, of the building?

- A) $23\cos 50^\circ$. *Mistake:* Used cos where the sides call for tan.
- B) $\frac{23}{\cos 50^\circ}$. *Mistake:* Divided by the cos instead of multiplying by the right ratio.
- C) $23\sin 50^\circ$. *Mistake:* Used sin where the sides call for tan.
- D) **$23\tan 50^\circ$** ✔ key

## U5.S4 Circles: arcs, sectors, inscribed shapes & tangents

### U5.S4 / angle / seed 7001 (level 4, 2 steps)

In a circle, an inscribed angle intercepts an arc that measures $110^\circ$. What is the measure, in degrees, of the inscribed angle?

- A) **$55$** ✔ key
- B) $110$. *Mistake:* Treated the inscribed angle and its arc as having the same measure.
- C) $125$. *Mistake:* Reported the supplement of the answer.
- D) $220$. *Mistake:* Doubled when the angle should be halved, or halved when it should be doubled.

### U5.S4 / angle / seed 7014 (level 4, 2 steps)

In a circle, an inscribed angle measures $40^\circ$. What is the measure, in degrees, of the arc it intercepts?

- A) $40$. *Mistake:* Treated the inscribed angle and its arc as having the same measure.
- B) $50$. *Mistake:* Subtracted the given angle from 90°.
- C) **$80$** ✔ key
- D) $100$. *Mistake:* Reported the supplement of the answer.

### U5.S4 / sector / seed 7027 (level 4, 2 steps)

In a circle with radius 6, a sector is formed by a central angle of $120^\circ$. What is the area of the sector?

- A) $4\pi$. *Mistake:* Found the arc length instead of the sector's area.
- B) $36\pi$. *Mistake:* Reported the area of the whole circle.
- C) **$12\pi$** ✔ key
- D) $6\pi$. *Mistake:* Used half of the central angle.

### U5.S4 / sector / seed 7066 (level 4, 2 steps)

In a circle with radius 10, a sector is formed by a central angle of $270^\circ$. What is the area of the sector?

- A) $300\pi$. *Mistake:* Used the diameter as the radius.
- B) $15\pi$. *Mistake:* Found the arc length instead of the sector's area.
- C) $100\pi$. *Mistake:* Reported the area of the whole circle.
- D) **$75\pi$** ✔ key

### U5.S4 / arc / seed 7079 (level 4, 2 steps)

In a circle with radius 12, a central angle of $45^\circ$ intercepts an arc. What is the length of the arc?

- A) $18\pi$. *Mistake:* Found the area of the sector instead of the arc length.
- B) $6\pi$. *Mistake:* Used the diameter as the radius.
- C) $24\pi$. *Mistake:* Reported the whole circle's circumference.
- D) **$3\pi$** ✔ key

### U5.S4 / tangent / seed 7105 (level 4, 2 steps)

Line $\ell$ is tangent to a circle with center $O$ at point $P$, and $Q$ is a point on $\ell$. The radius $OP$ is 36 and $OQ = 45$. What is the length of $PQ$?

- A) $9$. *Mistake:* Subtracted the radius from the hypotenuse.
- B) **$27$** ✔ key
- C) $36$. *Mistake:* Reported the radius.
- D) $729$. *Mistake:* Found the sum or difference of squares and did not take the square root.

### U5.S4 / arc / seed 7118 (level 4, 2 steps)

In a circle with radius 8, a central angle of $270^\circ$ intercepts an arc. What is the length of the arc?

- A) $48\pi$. *Mistake:* Found the area of the sector instead of the arc length.
- B) $6\pi$. *Mistake:* Used $\pi r$ instead of $2\pi r$ for the circumference.
- C) $16\pi$. *Mistake:* Reported the whole circle's circumference.
- D) **$12\pi$** ✔ key

### U5.S4 / inscribed / seed 7144 (level 3, 2 steps)

A circle is inscribed in a square with side length 12. What is the area of the circle?

- A) **$36\pi$** ✔ key
- B) $144$. *Mistake:* Reported the area of the square.
- C) $12\pi$. *Mistake:* Found the circumference instead of the area.
- D) $144\pi$. *Mistake:* Used the side of the square as the radius.

### U5.S4 / inscribed / seed 7209 (level 3, 2 steps)

A circle is inscribed in a square with side length 14. What is the area of the circle?

- A) **$49\pi$** ✔ key
- B) $196 - 49\pi$. *Mistake:* Reported the area between the square and the circle.
- C) $196$. *Mistake:* Reported the area of the square.
- D) $14\pi$. *Mistake:* Found the circumference instead of the area.

### U5.S4 / tangent / seed 7274 (level 4, 2 steps)

Line $\ell$ is tangent to a circle with center $O$ at point $P$, and $Q$ is a point on $\ell$. The radius $OP$ is 20 and $PQ = 21$. What is the length of $OQ$?

- A) $20$. *Mistake:* Reported the radius.
- B) **$29$** ✔ key
- C) $41$. *Mistake:* Added the radius and the tangent segment.
- D) $841$. *Mistake:* Found the sum or difference of squares and did not take the square root.

## U5.S5 Area, perimeter, composite shapes & practical measurement

### U5.S5 / path / seed 7001 (level 4, 3 steps)

A rectangular garden is 10 feet long and 12 feet wide. A walking path 1 foot wide surrounds the garden on all sides. What is the area, in square feet, of the path?

- A) $23$. *Mistake:* Added the width of the path to only one side of each dimension.
- B) $44$. *Mistake:* Added four strips and left out the four corner squares.
- C) **$48$** ✔ key
- D) $50$. *Mistake:* Counted a boundary length instead of an area.

### U5.S5 / cost / seed 7014 (level 4, 3 steps)

A rectangular room is 12 feet long and 15 feet wide. Carpet for the room costs \$7 per square yard. How many dollars will it cost to carpet the entire floor of the room?

- A) $20$. *Mistake:* Found the area in square yards and forgot the price.
- B) $27$. *Mistake:* Added the price per square yard to the area.
- C) **$140$** ✔ key
- D) $1260$. *Mistake:* Priced the area in square feet as though it were square yards.

### U5.S5 / house / seed 7027 (level 4, 3 steps)

A figure is made of a rectangle that is 8 units wide and 9 units tall, with a triangle on top. The base of the triangle is the top side of the rectangle, and the triangle's height is 5 units. What is the area, in square units, of the figure?

- A) $20$. *Mistake:* Found only the triangle's area.
- B) $72$. *Mistake:* Found only the rectangle's area.
- C) **$92$** ✔ key
- D) $112$. *Mistake:* Left out the one-half in the triangle's area.

### U5.S5 / house / seed 7040 (level 4, 3 steps)

A figure is made of a rectangle that is 16 units wide and 4 units tall, with a triangle on top. The base of the triangle is the top side of the rectangle, and the triangle's height is 5 units. What is the area, in square units, of the figure?

- A) $25$. *Mistake:* Added the three lengths.
- B) **$104$** ✔ key
- C) $120$. *Mistake:* Added the shared side as an extra amount.
- D) $144$. *Mistake:* Left out the one-half in the triangle's area.

### U5.S5 / path / seed 7066 (level 4, 3 steps)

A rectangular garden is 9 feet long and 8 feet wide. A walking path 2 feet wide surrounds the garden on all sides. What is the area, in square feet, of the path?

- A) $38$. *Mistake:* Added the width of the path to only one side of each dimension.
- B) **$84$** ✔ key
- C) $88$. *Mistake:* Counted a boundary length instead of an area.
- D) $156$. *Mistake:* Reported the area of the garden and path together.

### U5.S5 / cost / seed 7079 (level 4, 3 steps)

A rectangular room is 6 feet long and 18 feet wide. Carpet for the room costs \$15 per square yard. How many dollars will it cost to carpet the entire floor of the room?

- A) $12$. *Mistake:* Found the area in square yards and forgot the price.
- B) $27$. *Mistake:* Added the price per square yard to the area.
- C) **$180$** ✔ key
- D) $1620$. *Mistake:* Priced the area in square feet as though it were square yards.

### U5.S5 / shaded / seed 7092 (level 3, 2 steps)

A rectangular sheet of metal is 16 inches long and 11 inches wide. A square with side length 5 inches is cut out of the sheet. What is the area, in square inches, of the remaining metal?

- A) **$151$** ✔ key
- B) $171$. *Mistake:* Subtracted the side of the square instead of its area.
- C) $176$. *Mistake:* Reported the area of the whole rectangle.
- D) $201$. *Mistake:* Added the area of the cutout to the rectangle's area.

### U5.S5 / shaded / seed 7131 (level 3, 2 steps)

A rectangular sheet of metal is 17 inches long and 13 inches wide. A square with side length 5 inches is cut out of the sheet. What is the area, in square inches, of the remaining metal?

- A) $25$. *Mistake:* Reported the area of the cutout.
- B) $40$. *Mistake:* Found the perimeter of the shaded region.
- C) $171$. *Mistake:* Subtracted the cutout twice.
- D) **$196$** ✔ key

## U5.S6 Coordinate geometry: distance, midpoint, sections, grid area & circle equations

### U5.S6 / midpoint / seed 7001 (level 3, 2 steps)

In the $xy$-plane, point $M(7, 7)$ is the midpoint of $\overline{AB}$, and $A$ has coordinates $(1, -2)$. What is the $x$-coordinate of $B$?

- A) $-5$. *Mistake:* Reflected the midpoint over the wrong point.
- B) $4$. *Mistake:* Averaged the endpoint and the midpoint.
- C) $6$. *Mistake:* Found the distance from the endpoint to the midpoint and stopped.
- D) **$13$** ✔ key

### U5.S6 / dilation / seed 7014 (level 5, 3 steps)

In the $xy$-plane, point $P$ has coordinates $(1, -2)$. Point $P'$ is the image of $P$ after a dilation with center $(6, 2)$ and scale factor 3. What is the $x$-coordinate of $P'$?

- A) **$-9$** ✔ key
- B) $3$. *Mistake:* Dilated from the origin instead of the given center.
- C) $4$. *Mistake:* Added the scale factor instead of multiplying.
- D) $9$. *Mistake:* Scaled the point and then added the center.

### U5.S6 / midpoint / seed 7027 (level 3, 2 steps)

In the $xy$-plane, point $M(3, 7)$ is the midpoint of $\overline{AB}$, and $A$ has coordinates $(-9, 2)$. What is the $x$-coordinate of $B$?

- A) $-21$. *Mistake:* Reflected the midpoint over the wrong point.
- B) $-6$. *Mistake:* Added the endpoint and the midpoint.
- C) $12$. *Mistake:* Found the distance from the endpoint to the midpoint and stopped.
- D) **$15$** ✔ key

### U5.S6 / dilation / seed 7040 (level 5, 3 steps)

In the $xy$-plane, point $P$ has coordinates $(-6, -6)$. Point $P'$ is the image of $P$ after a dilation with center $(-4, 5)$ and scale factor 4. What is the $x$-coordinate of $P'$?

- A) $-28$. *Mistake:* Scaled the point and then added the center.
- B) **$-12$** ✔ key
- C) $-8$. *Mistake:* Scaled the distance from the center and did not add the center back.
- D) $-2$. *Mistake:* Added the scale factor instead of multiplying.

### U5.S6 / grid / seed 7066 (level 4, 2 steps)

In the $xy$-plane, a triangle has vertices at $(-1, 2)$, $(5, 2)$ and $(2, 11)$. What is the area, in square units, of the triangle?

- A) $15$. *Mistake:* Added the base and the height.
- B) **$27$** ✔ key
- C) $33$. *Mistake:* Used the $y$-coordinate of the top vertex as the height instead of its distance from the base.
- D) $54$. *Mistake:* Left out the one-half in the triangle's area formula.

### U5.S6 / center / seed 7092 (level 3, 1 steps)

In the $xy$-plane, a circle has the equation $(x + 4)^2 + (y - 8)^2 = 81$. What is the sum of the coordinates of the center of the circle?

- A) $-12$. *Mistake:* Took the $y$-coordinate as the number in the parentheses.
- B) $-4$. *Mistake:* Used the opposite of each number inside the parentheses for the wrong sign overall.
- C) **$4$** ✔ key
- D) $9$. *Mistake:* Reported the radius.

### U5.S6 / section / seed 7105 (level 4, 3 steps)

Points $A$ and $B$ have $x$-coordinates 1 and -4, respectively, and lie on the same horizontal line. Point $P$ is on $\overline{AB}$, $\frac{3}{5}$ of the way from $A$ to $B$. What is the $x$-coordinate of $P$?

- A) $-3$. *Mistake:* Found the distance moved and forgot to add it to the starting coordinate.
- B) **$-2$** ✔ key
- C) $-1$. *Mistake:* Measured the fraction from point $B$ instead of from point $A$.
- D) $0$. *Mistake:* Moved one part of the denominator's equal pieces instead of the fraction given.

### U5.S6 / center / seed 7118 (level 3, 1 steps)

In the $xy$-plane, a circle has the equation $(x - 3)^2 + (y + 3)^2 = 81$. What is the sum of the coordinates of the center of the circle?

- A) $-6$. *Mistake:* Took the $x$-coordinate as the number in the parentheses.
- B) **$0$** ✔ key
- C) $6$. *Mistake:* Took the $y$-coordinate as the number in the parentheses.
- D) $81$. *Mistake:* Reported the right side of the equation.

### U5.S6 / section / seed 7144 (level 4, 3 steps)

Points $A$ and $B$ have $x$-coordinates -3 and 9, respectively, and lie on the same horizontal line. Point $P$ is on $\overline{AB}$, $\frac{3}{4}$ of the way from $A$ to $B$. What is the $x$-coordinate of $P$?

- A) $0$. *Mistake:* Measured the fraction from point $B$ instead of from point $A$.
- B) $3$. *Mistake:* Used the midpoint.
- C) **$6$** ✔ key
- D) $9$. *Mistake:* Found the distance moved and forgot to add it to the starting coordinate.

### U5.S6 / grid / seed 7196 (level 4, 2 steps)

In the $xy$-plane, a triangle has vertices at $(-5, -1)$, $(3, -1)$ and $(2, 4)$. What is the area, in square units, of the triangle?

- A) $13$. *Mistake:* Added the base and the height.
- B) $16$. *Mistake:* Used the $y$-coordinate of the top vertex as the height instead of its distance from the base.
- C) **$20$** ✔ key
- D) $40$. *Mistake:* Left out the one-half in the triangle's area formula.

### U5.S6 / diameter / seed 7222 (level 3, 2 steps)

In the $xy$-plane, a circle has the equation $(x - 3)^2 + (y + 2)^2 = 9$. What is the diameter of the circle?

- A) **$6$** ✔ key
- B) $9$. *Mistake:* Reported the right side of the equation.
- C) $12$. *Mistake:* Doubled the diameter.
- D) $18$. *Mistake:* Doubled the right side of the equation.

### U5.S6 / diameter / seed 7248 (level 3, 2 steps)

In the $xy$-plane, a circle has the equation $(x - 1)^2 + (y + 4)^2 = 9$. What is the diameter of the circle?

- A) **$6$** ✔ key
- B) $9$. *Mistake:* Reported the right side of the equation.
- C) $12$. *Mistake:* Doubled the diameter.
- D) $18$. *Mistake:* Doubled the right side of the equation.

### U5.S6 / distance / seed 7274 (level 3, 2 steps)

Point $A$ is at $(-5, 0)$ and point $B$ is at $(31, -15)$ in the $xy$-plane. What is the distance between $A$ and $B$?

- A) $15$. *Mistake:* Reported the shorter of the two legs.
- B) $36$. *Mistake:* Reported the longer of the two legs.
- C) **$39$** ✔ key
- D) $1521$. *Mistake:* Found the sum of the squares and did not take the square root.

### U5.S6 / distance / seed 7352 (level 3, 2 steps)

Point $A$ is at $(1, -6)$ and point $B$ is at $(-7, -21)$ in the $xy$-plane. What is the distance between $A$ and $B$?

- A) $7$. *Mistake:* Subtracted the two legs.
- B) **$17$** ✔ key
- C) $23$. *Mistake:* Added the horizontal and vertical distances.
- D) $289$. *Mistake:* Found the sum of the squares and did not take the square root.

## U6.S1 Solids: volume, surface area, inscribed & scaled

### U6.S1 / cone / seed 7001 (level 4, 2 steps)

A pile of gravel is in the shape of a cone with a base diameter of 16 feet and a height of 6 feet. What is the volume, in cubic feet, of the pile?

- A) $192\pi$. *Mistake:* Used one half instead of one third.
- B) $384\pi$. *Mistake:* Used the volume of a cylinder.
- C) **$128\pi$** ✔ key
- D) $512\pi$. *Mistake:* Used the diameter as the radius.

### U6.S1 / sphere / seed 7014 (level 4, 2 steps)

A sphere is inscribed in a cube with edge length 12. What is the volume of the sphere?

- A) $1728$. *Mistake:* Reported the volume of the cube.
- B) $864\pi$. *Mistake:* Used $4\pi r^3$, leaving out the factor of $\frac{1}{3}$.
- C) **$288\pi$** ✔ key
- D) $2304\pi$. *Mistake:* Used the edge of the cube as the radius of the sphere.

### U6.S1 / surface / seed 7027 (level 3, 2 steps)

A rectangular box has a length of 4 inches, a width of 5 inches and a height of 2 inches. What is the surface area, in square inches, of the box? (Note: The surface area of a rectangular box with length $l$, width $w$ and height $h$ is $2lw + 2lh + 2wh$.)

- A) $38$. *Mistake:* Left out the factor of 2 in the formula.
- B) $44$. *Mistake:* Added up the lengths of all the edges.
- C) **$76$** ✔ key
- D) $116$. *Mistake:* Counted the top and bottom faces twice.

### U6.S1 / ratio / seed 7040 (level 3, 1 steps)

A right circular cylinder has a volume of 78 cubic inches. A right circular cone has the same base radius and the same height as the cylinder. What is the value of the cone's volume, in cubic inches?

- A) **$26$** ✔ key
- B) $39$. *Mistake:* Divided by 2 instead of 3.
- C) $52$. *Mistake:* Took two thirds of the cylinder's volume.
- D) $234$. *Mistake:* Multiplied by 3 instead of dividing by 3.

### U6.S1 / cone / seed 7053 (level 4, 2 steps)

A pile of gravel is in the shape of a cone with a base diameter of 6 feet and a height of 4 feet. What is the volume, in cubic feet, of the pile?

- A) $36\pi$. *Mistake:* Used the volume of a cylinder.
- B) **$12\pi$** ✔ key
- C) $24\pi$. *Mistake:* Used two thirds instead of one third.
- D) $48\pi$. *Mistake:* Used the diameter as the radius.

### U6.S1 / surface / seed 7066 (level 3, 2 steps)

A rectangular box has a length of 8 inches, a width of 6 inches and a height of 7 inches. What is the surface area, in square inches, of the box? (Note: The surface area of a rectangular box with length $l$, width $w$ and height $h$ is $2lw + 2lh + 2wh$.)

- A) $146$. *Mistake:* Left out the factor of 2 in the formula.
- B) **$292$** ✔ key
- C) $336$. *Mistake:* Found the volume instead of the surface area.
- D) $388$. *Mistake:* Counted the top and bottom faces twice.

### U6.S1 / ratio / seed 7079 (level 3, 1 steps)

A right circular cylinder has a volume of 60 cubic inches. A right circular cone has the same base radius and the same height as the cylinder. What is the value of the cone's volume, in cubic inches?

- A) **$20$** ✔ key
- B) $40$. *Mistake:* Took two thirds of the cylinder's volume.
- C) $60$. *Mistake:* Used the cylinder's volume as the cone's.
- D) $180$. *Mistake:* Multiplied by 3 instead of dividing by 3.

### U6.S1 / sphere / seed 7092 (level 4, 2 steps)

A sphere is inscribed in a cube with edge length 24. What is the volume of the sphere?

- A) $18432\pi$. *Mistake:* Used the edge of the cube as the radius of the sphere.
- B) $13824$. *Mistake:* Reported the volume of the cube.
- C) **$2304\pi$** ✔ key
- D) $6912\pi$. *Mistake:* Used $4\pi r^3$, leaving out the factor of $\frac{1}{3}$.

## U6.S2 Trig beyond right triangles: laws, unit circle & identities

### U6.S2 / unitCircle / seed 7001 (level 4, 2 steps)

Angle $\theta$ is in Quadrant IV, and $\cos\theta = \frac{7}{25}$. What is the value of $\sin\theta$?

- A) **$-\frac{24}{25}$** ✔ key
- B) $-\frac{7}{25}$. *Mistake:* Used the cosine's size with the sine's sign.
- C) $\frac{7}{25}$. *Mistake:* Reported the cosine that was given.
- D) $\frac{24}{25}$. *Mistake:* Used the wrong sign for the quadrant.

### U6.S2 / sines / seed 7014 (level 4, 2 steps)

In triangle $ABC$, angle $A$ measures $49^\circ$, angle $B$ measures $72^\circ$, and side $a$, opposite angle $A$, has length 20. Which of the following expressions gives the length of side $b$? (Note: Law of sines: $\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}$. Law of cosines: $c^2 = a^2 + b^2 - 2ab\cos C$.)

- A) $\frac{20\sin 49^\circ}{\sin 72^\circ}$. *Mistake:* Put the sines in the wrong places in the proportion.
- B) $20\sin 72^\circ \sin 49^\circ$. *Mistake:* Multiplied the sines instead of forming a ratio.
- C) **$\frac{20\sin 72^\circ}{\sin 49^\circ}$** ✔ key
- D) $\frac{20\cos 72^\circ}{\cos 49^\circ}$. *Mistake:* Used cosines in the law of sines.

### U6.S2 / cosines / seed 7027 (level 4, 2 steps)

In triangle $ABC$, sides $a$ and $b$ have lengths 9 and 8, and the angle between them, angle $C$, measures $36^\circ$. Which of the following expressions gives the length of side $c$? (Note: Law of sines: $\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}$. Law of cosines: $c^2 = a^2 + b^2 - 2ab\cos C$.)

- A) $\sqrt{81 + 64}$. *Mistake:* Used the Pythagorean theorem for a triangle that is not a right triangle.
- B) **$\sqrt{81 + 64 - 2(9)(8)\cos 36^\circ}$** ✔ key
- C) $81 + 64 - 2(9)(8)\cos 36^\circ$. *Mistake:* Found $c^2$ and left out the square root.
- D) $\sqrt{81 + 64 - 2(9)(8)}$. *Mistake:* Dropped the cosine from the last term.

### U6.S2 / identity / seed 7040 (level 3, 2 steps)

For an acute angle $\theta$, $\sin\theta = \frac{12}{13}$. What is the value of $\cos^2\theta$?

- A) **$\frac{25}{169}$** ✔ key
- B) $\frac{5}{13}$. *Mistake:* Found $\cos\theta$ and did not square it.
- C) $\frac{144}{169}$. *Mistake:* Reported $\sin^2\theta$.
- D) $\frac{313}{169}$. *Mistake:* Added $\sin^2\theta$ to 1.

### U6.S2 / unitCircle / seed 7053 (level 4, 2 steps)

Angle $\theta$ is in Quadrant IV, and $\cos\theta = \frac{3}{5}$. What is the value of $\sin\theta$?

- A) **$-\frac{4}{5}$** ✔ key
- B) $-\frac{3}{5}$. *Mistake:* Used the cosine's size with the sine's sign.
- C) $\frac{3}{5}$. *Mistake:* Reported the cosine that was given.
- D) $\frac{4}{5}$. *Mistake:* Used the wrong sign for the quadrant.

### U6.S2 / sines / seed 7066 (level 4, 2 steps)

In triangle $ABC$, angle $A$ measures $48^\circ$, angle $B$ measures $80^\circ$, and side $a$, opposite angle $A$, has length 28. Which of the following expressions gives the length of side $b$? (Note: Law of sines: $\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}$. Law of cosines: $c^2 = a^2 + b^2 - 2ab\cos C$.)

- A) $28\sin 80^\circ \sin 48^\circ$. *Mistake:* Multiplied the sines instead of forming a ratio.
- B) **$\frac{28\sin 80^\circ}{\sin 48^\circ}$** ✔ key
- C) $\frac{28\sin 48^\circ}{\sin 80^\circ}$. *Mistake:* Put the sines in the wrong places in the proportion.
- D) $\frac{28\sin 80^\circ}{\sin 52^\circ}$. *Mistake:* Used the third angle instead of angle $A$.

### U6.S2 / cofunction / seed 7079 (level 3, 1 steps)

If $\sin 44^\circ = \cos x^\circ$, where $0 < x < 90$, what is the value of $x$?

- A) $44$. *Mistake:* Matched sine and cosine of the same angle.
- B) **$46$** ✔ key
- C) $134$. *Mistake:* Added 90° instead of subtracting.
- D) $136$. *Mistake:* Used 180° instead of 90°.

### U6.S2 / cofunction / seed 7092 (level 3, 1 steps)

If $\sin 38^\circ = \cos x^\circ$, where $0 < x < 90$, what is the value of $x$?

- A) $14$. *Mistake:* Subtracted twice the angle from 90°.
- B) $38$. *Mistake:* Matched sine and cosine of the same angle.
- C) **$52$** ✔ key
- D) $128$. *Mistake:* Added 90° instead of subtracting.

### U6.S2 / identity / seed 7105 (level 3, 2 steps)

For an acute angle $\theta$, $\sin\theta = \frac{4}{5}$. What is the value of $\cos^2\theta$?

- A) $\frac{1}{5}$. *Mistake:* Subtracted $\sin\theta$ from 1 instead of $\sin^2\theta$.
- B) **$\frac{9}{25}$** ✔ key
- C) $\frac{3}{5}$. *Mistake:* Found $\cos\theta$ and did not square it.
- D) $\frac{41}{25}$. *Mistake:* Added $\sin^2\theta$ to 1.

### U6.S2 / cosines / seed 7131 (level 4, 2 steps)

In triangle $ABC$, sides $a$ and $b$ have lengths 13 and 14, and the angle between them, angle $C$, measures $30^\circ$. Which of the following expressions gives the length of side $c$? (Note: Law of sines: $\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}$. Law of cosines: $c^2 = a^2 + b^2 - 2ab\cos C$.)

- A) **$\sqrt{169 + 196 - 2(13)(14)\cos 30^\circ}$** ✔ key
- B) $\sqrt{169 + 196 - 2(13)(14)}$. *Mistake:* Dropped the cosine from the last term.
- C) $169 + 196 - 2(13)(14)\cos 30^\circ$. *Mistake:* Found $c^2$ and left out the square root.
- D) $\sqrt{169 + 196}$. *Mistake:* Used the Pythagorean theorem for a triangle that is not a right triangle.

## U6.S3 Trig graphs: amplitude, period & midline

### U6.S3 / max / seed 7001 (level 4, 2 steps)

What is the maximum value of the function $f(x) = 6\cos(2x) + 4$?

- A) $2$. *Mistake:* Subtracted the vertical shift from the amplitude.
- B) $4$. *Mistake:* Reported the vertical shift.
- C) $8$. *Mistake:* Added the amplitude and the frequency.
- D) **$10$** ✔ key

### U6.S3 / period / seed 7014 (level 3, 1 steps)

What is the period, in radians, of the function $y = 2\sin(6x) + 1$?

- A) $\frac{6}{2\pi}$. *Mistake:* Divided $B$ by $2\pi$.
- B) **$\frac{\pi}{3}$** ✔ key
- C) $6\pi$. *Mistake:* Multiplied $B$ by $\pi$.
- D) $12\pi$. *Mistake:* Multiplied $2\pi$ by $B$ instead of dividing.

### U6.S3 / max / seed 7027 (level 4, 2 steps)

What is the maximum value of the function $f(x) = 3\cos(5x) - 4$?

- A) $-12$. *Mistake:* Multiplied the amplitude by the vertical shift.
- B) $-4$. *Mistake:* Reported the vertical shift.
- C) **$-1$** ✔ key
- D) $7$. *Mistake:* Subtracted the vertical shift from the amplitude.

### U6.S3 / period / seed 7040 (level 3, 1 steps)

What is the period, in radians, of the function $y = -\sin(2x) - 3$?

- A) $4\pi$. *Mistake:* Multiplied $2\pi$ by $B$ instead of dividing.
- B) **$\pi$** ✔ key
- C) $\frac{\pi}{2}$. *Mistake:* Used $\pi$ instead of $2\pi$ in the numerator.
- D) $\frac{2}{2\pi}$. *Mistake:* Divided $B$ by $2\pi$.

### U6.S3 / midline / seed 7053 (level 3, 1 steps)

The graph of $y = \cos x$ is transformed to a new graph whose maximum value is 8 and whose minimum value is -8. The midline of the new graph is the line $y = k$. What is the value of $k$?

- A) $-8$. *Mistake:* Reported the minimum value.
- B) **$0$** ✔ key
- C) $8$. *Mistake:* Reported the amplitude instead of the midline.
- D) $16$. *Mistake:* Reported the full distance from minimum to maximum.

### U6.S3 / midline / seed 7066 (level 3, 1 steps)

The graph of $y = \cos x$ is transformed to a new graph whose maximum value is 9 and whose minimum value is 1. The midline of the new graph is the line $y = k$. What is the value of $k$?

- A) $1$. *Mistake:* Reported the minimum value.
- B) $4$. *Mistake:* Reported the amplitude instead of the midline.
- C) **$5$** ✔ key
- D) $9$. *Mistake:* Reported the maximum value.

### U6.S3 / amplitude / seed 7170 (level 3, 1 steps)

The function $f(x) = a\sin(bx) + d$, where $a$ is positive, has a maximum value of 5 and a minimum value of -1. What is the amplitude of the function?

- A) $-1$. *Mistake:* Reported the minimum value.
- B) $2$. *Mistake:* Reported the midline instead of the amplitude.
- C) **$3$** ✔ key
- D) $4$. *Mistake:* Added the maximum and minimum.

### U6.S3 / amplitude / seed 7222 (level 3, 1 steps)

The function $f(x) = a\sin(bx) + d$, where $a$ is positive, has a maximum value of 12 and a minimum value of -8. What is the amplitude of the function?

- A) $-8$. *Mistake:* Reported the minimum value.
- B) $2$. *Mistake:* Reported the midline instead of the amplitude.
- C) $4$. *Mistake:* Added the maximum and minimum.
- D) **$10$** ✔ key

## U6.S4 Vectors & matrices

### U6.S4 / dimension / seed 7001 (level 2, 1 steps)

Matrix $A$ has 5 rows and 3 columns, and matrix $B$ has 3 rows and 4 columns. Which of the following is the dimension, in rows $\times$ columns, of the product $AB$?

- A) $3 \times 3$. *Mistake:* Used the matching inner dimension twice.
- B) $3 \times 4$. *Mistake:* Kept the dimensions of the second matrix.
- C) $4 \times 5$. *Mistake:* Reversed the rows and columns.
- D) **$5 \times 4$** ✔ key

### U6.S4 / equilibrium / seed 7014 (level 4, 2 steps)

Three forces act on an object, and the object is in equilibrium. The first two forces are $\langle 6, -8 \rangle$ and $\langle -5, 5 \rangle$, and the third force is $\langle x, y \rangle$. What is the value of $x + y$?

- A) $-4$. *Mistake:* Subtracted the vertical components when combining.
- B) $-1$. *Mistake:* Found only the missing horizontal component.
- C) **$2$** ✔ key
- D) $3$. *Mistake:* Found only the missing vertical component.

### U6.S4 / determinant / seed 7027 (level 3, 2 steps)

What is the value of the determinant of the matrix $\begin{bmatrix} 6 & -6 \\ -1 & -3 \end{bmatrix}$?

- A) **$-24$** ✔ key
- B) $-18$. *Mistake:* Found only the main diagonal's product.
- C) $-12$. *Mistake:* Added the two products instead of subtracting.
- D) $24$. *Mistake:* Subtracted the products in the wrong order.

### U6.S4 / determinant / seed 7040 (level 3, 2 steps)

What is the value of the determinant of the matrix $\begin{bmatrix} -4 & 2 \\ 3 & 2 \end{bmatrix}$?

- A) **$-14$** ✔ key
- B) $-8$. *Mistake:* Found only the main diagonal's product.
- C) $-2$. *Mistake:* Added the two products instead of subtracting.
- D) $14$. *Mistake:* Subtracted the products in the wrong order.

### U6.S4 / dimension / seed 7053 (level 2, 1 steps)

Matrix $A$ has 3 rows and 2 columns, and matrix $B$ has 2 rows and 5 columns. Which of the following is the dimension, in rows $\times$ columns, of the product $AB$?

- A) $5 \times 3$. *Mistake:* Reversed the rows and columns.
- B) $2 \times 5$. *Mistake:* Kept the dimensions of the second matrix.
- C) **$3 \times 5$** ✔ key
- D) $2 \times 2$. *Mistake:* Used the matching inner dimension twice.

### U6.S4 / magnitude / seed 7066 (level 3, 2 steps)

What is the magnitude of the vector from point $P(4, -2)$ to point $Q(-20, 16)$?

- A) $18$. *Mistake:* Reported the smaller component.
- B) $24$. *Mistake:* Reported the larger component.
- C) **$30$** ✔ key
- D) $84$. *Mistake:* Doubled the sum of the components.

### U6.S4 / magnitude / seed 7079 (level 3, 2 steps)

What is the magnitude of the vector from point $P(0, -5)$ to point $Q(-12, -21)$?

- A) $12$. *Mistake:* Reported the smaller component.
- B) **$20$** ✔ key
- C) $28$. *Mistake:* Added the absolute values of the components.
- D) $400$. *Mistake:* Found the sum of the squares of the components and did not take the square root.

### U6.S4 / equilibrium / seed 7118 (level 4, 2 steps)

Three forces act on an object, and the object is in equilibrium. The first two forces are $\langle 2, 7 \rangle$ and $\langle 8, -6 \rangle$, and the third force is $\langle x, y \rangle$. What is the value of $x + y$?

- A) **$-11$** ✔ key
- B) $-10$. *Mistake:* Found only the missing horizontal component.
- C) $-9$. *Mistake:* Subtracted the vertical components when combining.
- D) $-1$. *Mistake:* Found only the missing vertical component.

## U7.S1 Averages, center, spread & the normal curve

### U7.S1 / replace / seed 7001 (level 4, 2 steps)

A data set has the five values 5, 14, 26, 39, 41. The greatest value is increased by 25, and the other four values stay the same. What is the mean of the new data set?

- A) $26$. *Mistake:* Reported the median, which does not change.
- B) **$30$** ✔ key
- C) $50$. *Mistake:* Added the whole increase to the mean instead of sharing it among the values.
- D) $66$. *Mistake:* Reported the new greatest value.

### U7.S1 / replace / seed 7014 (level 4, 2 steps)

A data set has the five values 3, 16, 22, 39, 45. The greatest value is increased by 25, and the other four values stay the same. What is the mean of the new data set?

- A) $22$. *Mistake:* Reported the median, which does not change.
- B) $25$. *Mistake:* Assumed the mean stays the same.
- C) **$30$** ✔ key
- D) $50$. *Mistake:* Added the whole increase to the mean instead of sharing it among the values.

### U7.S1 / transformMean / seed 7027 (level 4, 2 steps)

Each value in a data set is multiplied by 4 and then increased by 5 to make a new data set. The original data set has a mean of 37 and a standard deviation of 4. What is the mean of the new data set?

- A) $148$. *Mistake:* Multiplied the mean and forgot to add the constant.
- B) **$153$** ✔ key
- C) $158$. *Mistake:* Added the constant twice.
- D) $168$. *Mistake:* Added the constant before multiplying.

### U7.S1 / transformMean / seed 7053 (level 4, 2 steps)

Each value in a data set is multiplied by 2 and then increased by 9 to make a new data set. The original data set has a mean of 31 and a standard deviation of 5. What is the mean of the new data set?

- A) $31$. *Mistake:* Assumed the mean does not change.
- B) $40$. *Mistake:* Added the constant and forgot to multiply the mean.
- C) $53$. *Mistake:* Used the opposite sign for the constant.
- D) **$71$** ✔ key

### U7.S1 / transformSd / seed 7066 (level 4, 2 steps)

Each value in a data set is multiplied by 2 and then increased by 8 to make a new data set. The original data set has a mean of 36 and a standard deviation of 4. What is the standard deviation of the new data set?

- A) $4$. *Mistake:* Ignored the multiplication when finding the standard deviation.
- B) **$8$** ✔ key
- C) $12$. *Mistake:* Added the constant to the original standard deviation.
- D) $16$. *Mistake:* Applied the added constant to the standard deviation.

### U7.S1 / target / seed 7079 (level 3, 2 steps)

Jordan's mean score on 3 tests is 71. What is the score on the next test that would give Jordan a mean of 77 on all 4 tests?

- A) $6$. *Mistake:* Reported the increase in the mean.
- B) $74$. *Mistake:* Averaged the current mean and the target mean.
- C) $77$. *Mistake:* Reported the target mean as the score needed.
- D) **$95$** ✔ key

### U7.S1 / transformSd / seed 7105 (level 4, 2 steps)

Each value in a data set is multiplied by 2 and then decreased by 3 to make a new data set. The original data set has a mean of 14 and a standard deviation of 5. What is the standard deviation of the new data set?

- A) $2$. *Mistake:* Added the constant to the original standard deviation.
- B) $5$. *Mistake:* Ignored the multiplication when finding the standard deviation.
- C) **$10$** ✔ key
- D) $20$. *Mistake:* Multiplied the standard deviation by the square of the factor.

### U7.S1 / empirical / seed 7131 (level 4, 2 steps)

The scores on a test are approximately normally distributed with a mean of 72 and a standard deviation of 7. Of the 500 students who took the test, approximately how many scored between 65 and 79?

- A) $160$. *Mistake:* Used 32% for this part of the distribution.
- B) $250$. *Mistake:* Used 50% for this part of the distribution.
- C) **$340$** ✔ key
- D) $420$. *Mistake:* Used 84% for this part of the distribution.

### U7.S1 / target / seed 7157 (level 3, 2 steps)

Jordan's mean score on 6 tests is 78. What is the score on the next test that would give Jordan a mean of 81 on all 7 tests?

- A) $3$. *Mistake:* Reported the increase in the mean.
- B) $18$. *Mistake:* Used the number of tests so far instead of counting the new test.
- C) $81$. *Mistake:* Reported the target mean as the score needed.
- D) **$99$** ✔ key

### U7.S1 / empirical / seed 7183 (level 4, 2 steps)

The scores on a test are approximately normally distributed with a mean of 59 and a standard deviation of 5. Of the 300 students who took the test, approximately how many scored above 64?

- A) **$48$** ✔ key
- B) $96$. *Mistake:* Used 32% for this part of the distribution.
- C) $204$. *Mistake:* Used 68% for this part of the distribution.
- D) $252$. *Mistake:* Used 84% for this part of the distribution.

## U7.S2 Scatterplots, linear models, residuals & correlation

### U7.S2 / predict / seed 7001 (level 3, 2 steps)

A model for a data set predicts the distance run in minutes $\hat{y}$ from the weeks of training $x$ by the equation $\hat{y} = 33 - 5x$. What is the value that the model predicts for $\hat{y}$ when $x = 3$?

- A) **$18$** ✔ key
- B) $28$. *Mistake:* Predicted for one unit of the explanatory variable.
- C) $33$. *Mistake:* Reported the intercept.
- D) $94$. *Mistake:* Multiplied the intercept and added the slope.

### U7.S2 / predict / seed 7014 (level 3, 2 steps)

A model for a data set predicts the test score $\hat{y}$ from the hours studied $x$ by the equation $\hat{y} = 28 + 4x$. What is the value that the model predicts for $\hat{y}$ when $x = 5$?

- A) $20$. *Mistake:* Left out the intercept.
- B) $28$. *Mistake:* Reported the intercept.
- C) $32$. *Mistake:* Predicted for one unit of the explanatory variable.
- D) **$48$** ✔ key

### U7.S2 / residual / seed 7027 (level 3, 2 steps)

A line of best fit for a data set is $\hat{y} = 5x + 7$. For the data point $(7, 38)$, what is the residual?

- A) **$-4$** ✔ key
- B) $3$. *Mistake:* Left the intercept out of the predicted value.
- C) $38$. *Mistake:* Reported the actual value.
- D) $42$. *Mistake:* Reported the predicted value.

### U7.S2 / change / seed 7040 (level 4, 2 steps)

A linear model predicts the number of cups of cocoa sold $\hat{y}$ from the outdoor temperature in degrees $x$ by $\hat{y} = 34 - 4x$. What is the change in the predicted number of cups of cocoa sold when $x$ increases by 4?

- A) $-64$. *Mistake:* Multiplied the slope by the square of the increase.
- B) **$-16$** ✔ key
- C) $18$. *Mistake:* Added the intercept to the change.
- D) $34$. *Mistake:* Reported the intercept.

### U7.S2 / interpret / seed 7079 (level 3, 1 steps)

For a set of data, the correlation coefficient between two variables is $r = 0.88$. Which of the following statements is best supported by this value?

- A) There is a strong negative linear association between the two variables.. *Mistake:* Read the sign of the correlation backwards.
- B) **There is a strong positive linear association between the two variables.** ✔ key
- C) An increase in the first variable causes an increase in the second variable.. *Mistake:* Treated a correlation as proof of cause and effect.
- D) There is no relationship of any kind between the two variables.. *Mistake:* Read a strong correlation as no relationship.

### U7.S2 / change / seed 7105 (level 4, 2 steps)

A linear model predicts the test score $\hat{y}$ from the hours studied $x$ by $\hat{y} = 27 + 5x$. What is the change in the predicted test score when $x$ increases by 8?

- A) $27$. *Mistake:* Reported the intercept.
- B) **$40$** ✔ key
- C) $67$. *Mistake:* Added the intercept to the change.
- D) $320$. *Mistake:* Multiplied the slope by the square of the increase.

### U7.S2 / interpret / seed 7131 (level 3, 1 steps)

For a set of data, the correlation coefficient between two variables is $r = 0.88$. Which of the following statements is best supported by this value?

- A) There is no relationship of any kind between the two variables.. *Mistake:* Read a strong correlation as no relationship.
- B) An increase in the first variable causes an increase in the second variable.. *Mistake:* Treated a correlation as proof of cause and effect.
- C) There is a strong negative linear association between the two variables.. *Mistake:* Read the sign of the correlation backwards.
- D) **There is a strong positive linear association between the two variables.** ✔ key

### U7.S2 / residual / seed 7222 (level 3, 2 steps)

A line of best fit for a data set is $\hat{y} = 8x + 2$. For the data point $(8, 62)$, what is the residual?

- A) **$-4$** ✔ key
- B) $4$. *Mistake:* Subtracted in the wrong order: predicted minus actual.
- C) $66$. *Mistake:* Reported the predicted value.
- D) $128$. *Mistake:* Added the actual and predicted values.

### U7.S2 / ssr / seed 7235 (level 4, 2 steps)

The residuals for four data points are $3,\ -4,\ 5,\ -4$. What is the sum of the squares of the residuals?

- A) $0$. *Mistake:* Added the residuals without squaring them.
- B) $16$. *Mistake:* Added the absolute values of the residuals.
- C) $25$. *Mistake:* Reported only the largest squared residual.
- D) **$66$** ✔ key

### U7.S2 / ssr / seed 7378 (level 4, 2 steps)

The residuals for four data points are $-1,\ -3,\ -1,\ -5$. What is the sum of the squares of the residuals?

- A) $-10$. *Mistake:* Added the residuals without squaring them.
- B) $9$. *Mistake:* Found the mean of the squared residuals.
- C) $10$. *Mistake:* Added the absolute values of the residuals.
- D) **$36$** ✔ key

## U7.S3 Sampling, bias & inference

### U7.S3 / conclusion / seed 7001 (level 4, 1 steps)

A polling company selects 200 registered voters in Fairview at random. Of those selected, 48% say they support a ballot measure. Which of the following conclusions is best supported by the poll?

- A) Exactly 48% of all voters in Fairview support the measure.. *Mistake:* Treated a sample percent as the exact population percent.
- B) About 48% of all voters in the country support the measure.. *Mistake:* Applied the result to a larger population than the one sampled.
- C) The measure will receive 48% of the votes in the next election.. *Mistake:* Treated a survey result as a guaranteed outcome.
- D) **The percent of all voters in Fairview who support the measure is likely close to 48%, but may differ.** ✔ key

### U7.S3 / conclusion / seed 7014 (level 4, 1 steps)

A polling company selects 200 registered voters in Lakeside at random. Of those selected, 54% say they support a ballot measure. Which of the following conclusions is best supported by the poll?

- A) About 54% of all voters in the country support the measure.. *Mistake:* Applied the result to a larger population than the one sampled.
- B) The measure will receive 54% of the votes in the next election.. *Mistake:* Treated a survey result as a guaranteed outcome.
- C) **The percent of all voters in Lakeside who support the measure is likely close to 54%, but may differ.** ✔ key
- D) Exactly 54% of all voters in Lakeside support the measure.. *Mistake:* Treated a sample percent as the exact population percent.

### U7.S3 / plan / seed 7027 (level 3, 1 steps)

A researcher wants to estimate the proportion of employees who prefer a four-day work week among the 600 employees of a company. Which of the following sampling plans is least likely to produce a biased result?

- A) Send an email survey and use the employees who reply.. *Mistake:* Chose people who volunteer, who are not typical.
- B) Survey every employee in the sales department.. *Mistake:* Chose one group that may differ from the whole population.
- C) **Select employees at random from the payroll list.** ✔ key
- D) Survey the employees who sit closest to the break room.. *Mistake:* Chose a convenient group instead of a random one.

### U7.S3 / coin / seed 7053 (level 5, 2 steps)

A coin is flipped 200 times and lands heads 107 times. For a fair coin the number of heads is typically within about 14 of 100, and results more than 14 away are unusual. Which of the following statements is the best conclusion?

- A) The result proves that the coin is unfair.. *Mistake:* Treated unlikely evidence as proof.
- B) The coin must be unfair, because it landed on heads more often than tails.. *Mistake:* Ignored natural variation by comparing heads to tails only.
- C) **A result this close to 50 heads is common for a fair coin, so it is not convincing evidence that the coin is unfair.** ✔ key
- D) A result this far from 50 heads is unlikely for a fair coin, so it is evidence that the coin may be unfair.. *Mistake:* Reversed the conclusion about how unusual the result is.

### U7.S3 / plan / seed 7092 (level 3, 1 steps)

A researcher wants to estimate the proportion of students who want a later start time among the 1,200 students at a high school. Which of the following sampling plans is least likely to produce a biased result?

- A) Post an online poll and use the students who choose to respond.. *Mistake:* Chose people who volunteer, who are not typical.
- B) **Select students at random from the school's full roster.** ✔ key
- C) Survey the first 40 students who arrive at school on a given morning.. *Mistake:* Chose a convenient group instead of a random one.
- D) Survey every student in one homeroom class.. *Mistake:* Chose one group that may differ from the whole population.

### U7.S3 / coin / seed 7105 (level 5, 2 steps)

A coin is flipped 100 times and lands heads 58 times. For a fair coin the number of heads is typically within about 10 of 50, and results more than 10 away are unusual. Which of the following statements is the best conclusion?

- A) The coin must be unfair, because it landed on heads more often than tails.. *Mistake:* Ignored natural variation by comparing heads to tails only.
- B) The result proves that the coin is unfair.. *Mistake:* Treated unlikely evidence as proof.
- C) A result this far from 50 heads is unlikely for a fair coin, so it is evidence that the coin may be unfair.. *Mistake:* Reversed the conclusion about how unusual the result is.
- D) **A result this close to 50 heads is common for a fair coin, so it is not convincing evidence that the coin is unfair.** ✔ key

## U7.S4 Probability: independent, dependent & conditional (with two-way tables)

### U7.S4 / counts / seed 7001 (level 4, 2 steps)

Of 60 students, 13 take French, 18 take Spanish, and 5 take both French and Spanish. How many of the 60 students take neither language?

- A) $5$. *Mistake:* Reported the number who take both.
- B) **$34$** ✔ key
- C) $42$. *Mistake:* Subtracted only the Spanish students.
- D) $47$. *Mistake:* Subtracted only the French students.

### U7.S4 / draws / seed 7014 (level 5, 3 steps)

A bag contains 5 red marbles and 4 blue marbles. Two marbles are drawn at random, without replacement: the first marble is not put back. What is the probability that both marbles are red?

- A) **$\frac{5}{18}$** ✔ key
- B) $\frac{25}{81}$. *Mistake:* Used the rule for drawing with replacement.
- C) $\frac{5}{9}$. *Mistake:* Found the probability of the first draw only.
- D) $\frac{19}{18}$. *Mistake:* Added the two probabilities instead of multiplying them.

### U7.S4 / twoWay / seed 7027 (level 5, 3 steps)

A school has 80 seniors and 40 juniors. Of the seniors, 15 play a sport, and of the juniors, 21 play a sport. A student who plays a sport is chosen at random. What is the probability that the student is a senior?

- A) $\frac{3}{16}$. *Mistake:* Divided by the number of seniors instead of the number of athletes.
- B) $\frac{3}{10}$. *Mistake:* Found the probability that a student plays a sport.
- C) **$\frac{5}{12}$** ✔ key
- D) $\frac{2}{3}$. *Mistake:* Found the probability that a student is a senior.

### U7.S4 / union / seed 7040 (level 5, 3 steps)

Events $A$ and $B$ are independent. The probability of $A$ is $\frac{1}{2}$ and the probability of $B$ is $\frac{1}{5}$. What is the probability that at least one of $A$ and $B$ occurs?

- A) $\frac{2}{5}$. *Mistake:* Found the probability that neither event happens.
- B) **$\frac{3}{5}$** ✔ key
- C) $\frac{7}{10}$. *Mistake:* Added the two probabilities without subtracting the overlap.
- D) $\frac{9}{10}$. *Mistake:* Subtracted the probability of both events from 1.

### U7.S4 / draws / seed 7053 (level 5, 3 steps)

A bag contains 2 red marbles and 6 blue marbles. Two marbles are drawn at random, with replacement: the first marble is put back before the second is drawn. What is the probability that both marbles are red?

- A) $\frac{1}{32}$. *Mistake:* Reduced the numerator but not the denominator.
- B) $\frac{1}{28}$. *Mistake:* Used the rule for drawing without replacement.
- C) **$\frac{1}{16}$** ✔ key
- D) $\frac{9}{16}$. *Mistake:* Found the probability that both marbles are blue.

### U7.S4 / twoWay / seed 7066 (level 5, 3 steps)

A school has 100 seniors and 60 juniors. Of the seniors, 34 play a sport, and of the juniors, 29 play a sport. A student who plays a sport is chosen at random. What is the probability that the student is a senior?

- A) $\frac{17}{50}$. *Mistake:* Divided by the number of seniors instead of the number of athletes.
- B) **$\frac{34}{63}$** ✔ key
- C) $\frac{5}{8}$. *Mistake:* Found the probability that a student is a senior.
- D) $\frac{34}{29}$. *Mistake:* Divided the seniors who play by the juniors who play.

### U7.S4 / union / seed 7079 (level 5, 3 steps)

Events $A$ and $B$ are independent. The probability of $A$ is $\frac{1}{2}$ and the probability of $B$ is $\frac{1}{5}$. What is the probability that at least one of $A$ and $B$ occurs?

- A) $\frac{1}{10}$. *Mistake:* Found the probability that both events happen.
- B) $\frac{1}{5}$. *Mistake:* Reported the probability of $B$ only.
- C) $\frac{1}{2}$. *Mistake:* Reported the probability of $A$ only.
- D) **$\frac{3}{5}$** ✔ key

### U7.S4 / counts / seed 7183 (level 4, 2 steps)

Of 60 students, 12 take French, 29 take Spanish, and 6 take both French and Spanish. How many of the 60 students take neither language?

- A) **$25$** ✔ key
- B) $31$. *Mistake:* Subtracted only the Spanish students.
- C) $35$. *Mistake:* Reported the number who take at least one language.
- D) $48$. *Mistake:* Subtracted only the French students.

## U7.S5 Counting & expected value

### U7.S5 / expected / seed 7001 (level 5, 3 steps)

In a game, a player wins \$5 with probability 0.6, wins \$2 with probability 0.1, and loses \$4 with probability 0.3. What is the expected value, in dollars, of one play of the game?

- A) $1$. *Mistake:* Averaged the three prize amounts without using the probabilities.
- B) **$2$** ✔ key
- C) $3$. *Mistake:* Added the three amounts.
- D) $5$. *Mistake:* Reported the largest prize.

### U7.S5 / expected / seed 7014 (level 5, 3 steps)

In a game, a player wins \$5 with probability 0.4, wins \$5 with probability 0.1, and loses \$1 with probability 0.5. What is the expected value, in dollars, of one play of the game?

- A) **$2$** ✔ key
- B) $3$. *Mistake:* Averaged the three prize amounts without using the probabilities.
- C) $5$. *Mistake:* Reported the largest prize.
- D) $9$. *Mistake:* Added the three amounts.

### U7.S5 / choose / seed 7027 (level 4, 2 steps)

A club has 9 members. How many different committees of 3 members can be formed from the club?

- A) $27$. *Mistake:* Multiplied the number of members by the committee size.
- B) **$84$** ✔ key
- C) $504$. *Mistake:* Counted ordered selections, so each committee was counted several times.
- D) $729$. *Mistake:* Allowed repeats and counted order.

### U7.S5 / arrange / seed 7040 (level 4, 2 steps)

A club has 10 members. In how many different ways can a president, a vice president and a treasurer be selected from the members of the club, if no member can hold more than one office?

- A) $10$. *Mistake:* Reported the number of members.
- B) $30$. *Mistake:* Multiplied the number of members by the number of offices.
- C) **$720$** ✔ key
- D) $1000$. *Mistake:* Allowed the same person to hold more than one office.

### U7.S5 / arrange / seed 7053 (level 4, 2 steps)

A club has 10 members. In how many different ways can a president, a vice president and a treasurer be selected from the members of the club, if no member can hold more than one office?

- A) $10$. *Mistake:* Reported the number of members.
- B) $30$. *Mistake:* Multiplied the number of members by the number of offices.
- C) **$720$** ✔ key
- D) $1000$. *Mistake:* Allowed the same person to hold more than one office.

### U7.S5 / multiply / seed 7066 (level 4, 2 steps)

A questionnaire has 9 yes-or-no questions. The first question must be answered "yes." How many different sets of answers to the questionnaire are possible?

- A) $16$. *Mistake:* Added instead of multiplying choices.
- B) $64$. *Mistake:* Squared the number of free questions.
- C) **$256$** ✔ key
- D) $511$. *Mistake:* Subtracted one from the unrestricted count.

### U7.S5 / multiply / seed 7079 (level 4, 2 steps)

A questionnaire has 8 yes-or-no questions. The first question must be answered "yes." How many different sets of answers to the questionnaire are possible?

- A) $14$. *Mistake:* Added instead of multiplying choices.
- B) $16$. *Mistake:* Multiplied the number of questions by 2.
- C) $49$. *Mistake:* Squared the number of free questions.
- D) **$128$** ✔ key

### U7.S5 / choose / seed 7196 (level 4, 2 steps)

A club has 12 members. How many different committees of 3 members can be formed from the club?

- A) $3$. *Mistake:* Reported the size of the committee.
- B) $9$. *Mistake:* Reported the number of members left out.
- C) **$220$** ✔ key
- D) $330$. *Mistake:* Divided by 4 instead of by the factorial of the committee size.

## U8.S1 Nonroutine reasoning: constraints, structure & multi-step chains

### U8.S1 / ratioLeave / seed 7001 (level 6, 3 steps)

In a class, the ratio of boys to girls is $9 : 6$. After 24 boys leave the class, the number of boys equals the number of girls. How many students were in the class originally?

- A) $24$. *Mistake:* Reported the number of boys who left.
- B) $72$. *Mistake:* Reported the original number of boys.
- C) $96$. *Mistake:* Reported the number of students after the boys left.
- D) **$120$** ✔ key

### U8.S1 / codes / seed 7014 (level 6, 3 steps)

A 3-letter code is formed from the first 5 letters of the alphabet, $A$ through $E$. No letter can be used more than once in a code, and the first letter of the code must be a vowel. How many different codes are possible?

- A) **$24$** ✔ key
- B) $50$. *Mistake:* Allowed letters to repeat.
- C) $60$. *Mistake:* Ignored the condition on the first letter.
- D) $125$. *Mistake:* Allowed any letter in every position, with repeats.

### U8.S1 / digits / seed 7027 (level 5, 3 steps)

How many positive two-digit integers have digits that add up to 12?

- A) **$7$** ✔ key
- B) $8$. *Mistake:* Allowed a tens digit of 0, which is not a two-digit number.
- C) $9$. *Mistake:* Assumed every tens digit from 1 to 9 works.
- D) $12$. *Mistake:* Used the digit sum itself as the count, ignoring that digits cannot exceed 9.

### U8.S1 / digits / seed 7040 (level 5, 3 steps)

How many positive two-digit integers have digits that add up to 10?

- A) $5$. *Mistake:* Counted each pair of digits only once, ignoring order.
- B) $8$. *Mistake:* Left out the case where the units digit is 0.
- C) **$9$** ✔ key
- D) $10$. *Mistake:* Allowed a tens digit of 0, which is not a two-digit number.

### U8.S1 / pair / seed 7053 (level 5, 3 steps)

The sum of two positive integers is 15, and their product is 54. What is the value of the larger of the two integers?

- A) $3$. *Mistake:* Reported the difference between the integers.
- B) $6$. *Mistake:* Reported the smaller integer.
- C) **$9$** ✔ key
- D) $15$. *Mistake:* Reported the sum of the two integers.

### U8.S1 / ratioLeave / seed 7066 (level 6, 3 steps)

In a class, the ratio of boys to girls is $5 : 3$. After 12 boys leave the class, the number of boys equals the number of girls. How many students were in the class originally?

- A) $18$. *Mistake:* Reported the number of girls.
- B) $30$. *Mistake:* Reported the original number of boys.
- C) $36$. *Mistake:* Reported the number of students after the boys left.
- D) **$48$** ✔ key

### U8.S1 / areaChain / seed 7079 (level 6, 3 steps)

The side length of a square is increased by 30%. What is the percent increase in the area of the square?

- A) $9$. *Mistake:* Squared the decimal growth and kept only the extra part.
- B) $30$. *Mistake:* Assumed the area grows by the same percent as the side.
- C) $60$. *Mistake:* Doubled the percent increase of the side.
- D) **$69$** ✔ key

### U8.S1 / codes / seed 7118 (level 6, 3 steps)

A 3-letter code is formed from the first 8 letters of the alphabet, $A$ through $H$. No letter can be used more than once in a code, and the first letter of the code must be a vowel. How many different codes are possible?

- A) $14$. *Mistake:* Counted only the first two letters.
- B) **$84$** ✔ key
- C) $128$. *Mistake:* Allowed letters to repeat.
- D) $512$. *Mistake:* Allowed any letter in every position, with repeats.

### U8.S1 / pair / seed 7131 (level 5, 3 steps)

The sum of two positive integers is 14, and their product is 33. What is the value of the larger of the two integers?

- A) $3$. *Mistake:* Reported the smaller integer.
- B) $7$. *Mistake:* Assumed the two integers are equal and split the sum.
- C) **$11$** ✔ key
- D) $14$. *Mistake:* Reported the sum of the two integers.

### U8.S1 / areaChain / seed 7170 (level 6, 3 steps)

The side length of a square is increased by 50%. What is the percent increase in the area of the square?

- A) $25$. *Mistake:* Squared the decimal growth and kept only the extra part.
- B) $100$. *Mistake:* Doubled the percent increase of the side.
- C) **$125$** ✔ key
- D) $225$. *Mistake:* Reported the new area as a percent of the old area, not the increase.

## U8.S2 Hard-question playbook: set-ups, estimation & the last ten

### U8.S2 / backsolve / seed 7001 (level 5, 1 steps)

A word problem has four numeric answer choices listed in increasing order, and you decide to backsolve by testing the choices in the equation. Which of the following is the best choice to test first?

- A) **Start with a middle choice. One test tells you whether to go higher or lower.** ✔ key
- B) Pick the choice that looks the most familiar and test only that one.. *Mistake:* Tested only the choice that looked familiar.
- C) Start with the smallest choice, since small numbers are easiest to test.. *Mistake:* Started backsolving at the smallest choice.
- D) Start with the largest choice, since it is the most likely to be wrong and rules itself out.. *Mistake:* Started backsolving at the largest choice.

### U8.S2 / estimate / seed 7014 (level 5, 1 steps)

Without a long calculation, which of the following is closest to 12% of 1800?

- A) $150$. *Mistake:* Divided by the percent instead of multiplying by it.
- B) **$216$** ✔ key
- C) $1584$. *Mistake:* Found the part left over instead of the part asked for.
- D) $2160$. *Mistake:* Moved the decimal point one place too far to the right.

### U8.S2 / triage / seed 7027 (level 6, 1 steps)

You are on question 56 of 60, and 2 minutes remain. After about 10 seconds of reading, the question looks like a long multi-step problem, and you do not see a first step. Which of the following is the best next move?

- A) Keep working on it until a method appears, since every question counts the same.. *Mistake:* Kept spending time on one stubborn question.
- B) Test each answer choice from the first one down, one at a time.. *Mistake:* Began backsolving at the first choice on a question with no clear method.
- C) **Mark it, fill in a guess, and move on to questions you can finish.** ✔ key
- D) Skip it and leave the bubble blank, because wrong answers lose points.. *Mistake:* Left the answer blank, believing wrong answers are penalized.

### U8.S2 / estimate / seed 7040 (level 5, 1 steps)

Without a long calculation, which of the following is closest to 52% of 2000?

- A) $104$. *Mistake:* Moved the decimal point one place too far to the left.
- B) $960$. *Mistake:* Found the part left over instead of the part asked for.
- C) **$1040$** ✔ key
- D) $10400$. *Mistake:* Moved the decimal point one place too far to the right.

### U8.S2 / backsolve / seed 7092 (level 5, 1 steps)

A word problem has four numeric answer choices listed in increasing order, and you decide to backsolve by testing the choices in the equation. Which of the following is the best choice to test first?

- A) **Start with a middle choice. One test tells you whether to go higher or lower.** ✔ key
- B) Start with the smallest choice, since small numbers are easiest to test.. *Mistake:* Started backsolving at the smallest choice.
- C) Pick the choice that looks the most familiar and test only that one.. *Mistake:* Tested only the choice that looked familiar.
- D) Start with the largest choice, since it is the most likely to be wrong and rules itself out.. *Mistake:* Started backsolving at the largest choice.

### U8.S2 / blank / seed 7105 (level 4, 1 steps)

There are 45 seconds left in the Math section, and 3 questions have no answer marked. Which of the following is the best use of the remaining time?

- A) Leave them blank, because wrong answers lose points.. *Mistake:* Left questions blank, believing wrong answers are penalized.
- B) **Fill in a bubble for every blank question before time runs out.** ✔ key
- C) Use the remaining time to recheck your first few answers instead.. *Mistake:* Used the last seconds to recheck instead of filling in blanks.
- D) Work one of the blank questions fully and leave the rest blank.. *Mistake:* Spent the time on a single question and left the rest blank.

### U8.S2 / blank / seed 7118 (level 4, 1 steps)

There are 60 seconds left in the Math section, and 5 questions have no answer marked. Which of the following is the best use of the remaining time?

- A) Use the remaining time to recheck your first few answers instead.. *Mistake:* Used the last seconds to recheck instead of filling in blanks.
- B) Work one of the blank questions fully and leave the rest blank.. *Mistake:* Spent the time on a single question and left the rest blank.
- C) Leave them blank, because wrong answers lose points.. *Mistake:* Left questions blank, believing wrong answers are penalized.
- D) **Fill in a bubble for every blank question before time runs out.** ✔ key

### U8.S2 / triage / seed 7274 (level 6, 1 steps)

You are on question 55 of 60, and 3 minutes remain. After about 10 seconds of reading, the question looks like a long multi-step problem, and you do not see a first step. Which of the following is the best next move?

- A) Keep working on it until a method appears, since every question counts the same.. *Mistake:* Kept spending time on one stubborn question.
- B) **Mark it, fill in a guess, and move on to questions you can finish.** ✔ key
- C) Skip it and leave the bubble blank, because wrong answers lose points.. *Mistake:* Left the answer blank, believing wrong answers are penalized.
- D) Test each answer choice from the first one down, one at a time.. *Mistake:* Began backsolving at the first choice on a question with no clear method.

### U8.S2 / fastest / seed 7365 (level 5, 1 steps)

On a late question you need to solve $6x + 7 = 55$ for $x$ in the least time. Which of the following is the fastest method?

- A) **Solve it by hand: subtract 7 from both sides, then divide by 6.** ✔ key
- B) Guess a value of $x$ and adjust it until the sides match.. *Mistake:* Chose trial and error over a direct method.
- C) Test each answer choice by substituting it into the equation.. *Mistake:* Chose testing answers when the equation is quick to solve directly.
- D) Graph $y = 6x + 7$ and $y = 55$ in the calculator and read the intersection.. *Mistake:* Chose a graph for an equation that takes two quick steps by hand.

### U8.S2 / fastest / seed 7391 (level 5, 1 steps)

On a late question you need to solve $7x + 9 = 44$ for $x$ in the least time. Which of the following is the fastest method?

- A) Guess a value of $x$ and adjust it until the sides match.. *Mistake:* Chose trial and error over a direct method.
- B) **Solve it by hand: subtract 9 from both sides, then divide by 7.** ✔ key
- C) Graph $y = 7x + 9$ and $y = 44$ in the calculator and read the intersection.. *Mistake:* Chose a graph for an equation that takes two quick steps by hand.
- D) Test each answer choice by substituting it into the equation.. *Mistake:* Chose testing answers when the equation is quick to solve directly.
