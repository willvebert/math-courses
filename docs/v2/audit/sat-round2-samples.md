# SAT round 2: samples

## Step 1: false statements, broken text, giveaways and labs

**Status:** approved by the owner and built on 2026-12-23, on branch `claude/sat-round2-22e448`.

**How it was checked:**

- I made the same 300 questions per skill before and after, for all 56 skills. No level changed.
- For every question type below whose wording changed, I solved the question again from its printed text alone, on 2,000 new questions per skill (14,944 of those types in all). All answers matched.
- New tests in `tests/sat/sat-clean-text.test.ts` catch doubled signs, "1x", "+ 0", unfilled placeholders, formulas that don't display, giveaways in the help, and missing lab lines.
- I ran labs 0.4, 2.3 and 3.4 at computer size and at 390 px. Every line draws.

### Lessons, card and tips

| Where | Before | After |
| --- | --- | --- |
| Lesson 8.3 | A hypotenuse of 14 would exceed the sum of the two legs, which a triangle never allows. | A hypotenuse of 14 would equal the sum of the two legs, 6 + 8. In a triangle, the longest side must be less than the sum of the other two. |
| Lesson 6.2, speed example | 60 · 1.4667 = 88 feet per second. The number is larger than 60 because feet and seconds are smaller than miles and hours. | 60 · 5280 / 3600 = 88 feet per second. Changing miles to feet multiplies by 5,280. Changing "per hour" to "per second" divides by 3,600. Together that multiplies by about 1.47, so 60 becomes 88. |
| Lesson 6.2, step 4 | Smaller units give bigger numbers. | For an amount, a smaller unit gives a bigger number. In a rate, a smaller unit on the bottom gives a smaller number. |
| Card H14A | If sin(37°) = 3/5, what is cos(53°)? | The two acute angles of a right triangle are A and B. If sin A = 3/5, what is cos B? |
| Desmos tips (two places) | Desmos resets to Degrees on every reload. | Desmos can open in Degrees or Radians, so check the wrench every time. |

### Also fixed along the way

- **3.7:** some questions had a choice that listed the same answer twice, such as "x = 6 or x = 6". Those numbers are no longer used. In the "all the solutions" questions, both values in a choice now run from smaller to larger, so the right answer doesn't stand out.
- **5.3 help:** a label showed raw code, "factor per ${stepSize} periods". It now shows the number.
- **5.3 solution:** "2th root" and "3th root" now read "square root" and "cube root".
- **7.1 help:** with an even number of values, it now names both middle positions.

### Questions whose wording changed

The answer is in bold. Numbers changed only where the old question showed "+ 0" or "0x".

**1.2 Slope**

| Before | After |
| --- | --- |
| In the xy-plane, a line has the equation -9x + 1y = -17. What is the slope of the line? **9** | In the xy-plane, a line has the equation -9x + y = -17. What is the slope of the line? **9** |
| In the xy-plane, a line has the equation 8x + 1y = -13. What is the slope of the line? **-8** | In the xy-plane, a line has the equation 8x + y = -13. What is the slope of the line? **-8** |
| In the xy-plane, a line has the equation -4x + 1y = 0. What is the slope of the line? **4** | In the xy-plane, a line has the equation -4x + y = 0. What is the slope of the line? **4** |
| In the xy-plane, a line has the equation 2x + 1y = 17. What is the slope of the line? **-2** | In the xy-plane, a line has the equation 2x + y = 17. What is the slope of the line? **-2** |
| In the xy-plane, a line has the equation 8x + 1y = -19. What is the slope of the line? **-8** | In the xy-plane, a line has the equation 8x + y = -19. What is the slope of the line? **-8** |

**1.4 Constants**

| Before | After |
| --- | --- |
| In the equation a x + 1 = 9x + 0, a is a constant. The equation has no solution. What is the value of a? **9** | In the equation a x + 1 = 9x - 1, a is a constant. The equation has no solution. What is the value of a? **9** |
| In the equation a x + 7 = 7x + 0, a is a constant. The equation has no solution. What is the value of a? **7** | In the equation a x + 7 = 7x + 10, a is a constant. The equation has no solution. What is the value of a? **7** |
| In the equation a x + 9 = 2x + 0, a is a constant. The equation has no solution. What is the value of a? **2** | In the equation a x + 9 = 2x - 7, a is a constant. The equation has no solution. What is the value of a? **2** |
| In the equation a x + 1 = 9x + 0, a is a constant. The equation has no solution. What is the value of a? **9** | In the equation a x + 1 = 9x - 3, a is a constant. The equation has no solution. What is the value of a? **9** |
| In the equation a x + 8 = 9x + 0, a is a constant. The equation has no solution. What is the value of a? **9** | In the equation a x + 8 = 9x - 3, a is a constant. The equation has no solution. What is the value of a? **9** |

**1.5 Inequalities**

| Before | After |
| --- | --- |
| Which inequality is equivalent to -3x + 0 ≤ 15? **x ≥ -5** | Which inequality is equivalent to -3x - 6 ≤ 9? **x ≥ -5** |
| Which inequality is equivalent to -5x + 0 < 20? **x > -4** | Which inequality is equivalent to -5x + 2 ≤ 22? **x ≥ -4** |
| Which inequality is equivalent to -2x + 0 < 6? **x > -3** | Which inequality is equivalent to -2x + 7 < 13? **x > -3** |
| Which inequality is equivalent to -4x + 0 < 32? **x > -8** | Which inequality is equivalent to -4x + 2 < 34? **x > -8** |
| Which inequality is equivalent to -6x + 0 ≤ -24? **x ≥ 4** | Which inequality is equivalent to -6x - 2 ≤ -26? **x ≥ 4** |

**1.6 Absolute value**

| Before | After |
| --- | --- |
| What is the greater solution of the equation 4\|3x + 12\| + 0 = 24? **-2** | What is the greater solution of the equation 4\|3x + 12\| - 6 = 18? **-2** |
| What is the sum of the solutions of the equation 4\|2x - 1\| + 0 = 60? **1** | What is the sum of the solutions of the equation 4\|2x - 1\| - 2 = 58? **1** |
| How many solutions does the equation 4\|4x + 22\| + 0 = -16 have? Enter the number. **0** | How many solutions does the equation 4\|4x + 22\| + 1 = -23 have? Enter the number. **0** |
| What is the greater solution of the equation 4\|4x - 2\| + 0 = 24? **2** | What is the greater solution of the equation 4\|4x - 2\| + 7 = 31? **2** |
| What is the sum of the solutions of the equation 5\|2x + 3\| + 0 = 15? **-3** | What is the sum of the solutions of the equation 5\|2x + 3\| + 8 = 23? **-3** |

**2.2 Systems word problems**

| Before | After |
| --- | --- |
| A museum sold 39 items in all, student passes and family passes, earning $356. Each student passe cost $4 and each family passe cost $12. How many student passes were sold? **14** | A museum sold 39 items in all, student passes and family passes, earning $356. Each student pass cost $4 and each family pass cost $12. How many student passes were sold? **14** |
| A museum sold 40 items in all, student passes and family passes, earning $300. Each student passe cost $6 and each family passe cost $12. How many student passes were sold? **30** | A museum sold 40 items in all, student passes and family passes, earning $300. Each student pass cost $6 and each family pass cost $12. How many student passes were sold? **30** |
| A museum sold 59 items in all, student passes and family passes, earning $466. Each student passe cost $5 and each family passe cost $14. How many student passes were sold? **40** | A museum sold 59 items in all, student passes and family passes, earning $466. Each student pass cost $5 and each family pass cost $14. How many student passes were sold? **40** |
| A museum sold 25 items in all, student passes and family passes, earning $287. Each student passe cost $4 and each family passe cost $15. How many student passes were sold? **8** | A museum sold 25 items in all, student passes and family passes, earning $287. Each student pass cost $4 and each family pass cost $15. How many student passes were sold? **8** |
| A museum sold 46 items in all, student passes and family passes, earning $380. Each student passe cost $5 and each family passe cost $15. How many student passes were sold? **31** | A museum sold 46 items in all, student passes and family passes, earning $380. Each student pass cost $5 and each family pass cost $15. How many student passes were sold? **31** |

**2.3 Systems with a constant**

| Before | After |
| --- | --- |
| kx + 1y = 9 ; 9x + 3y = 9 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **3** | kx + y = 9 ; 9x + 3y = 9 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **3** |
| kx + 1y = 1 ; 2x + 2y = 3 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **1** | kx + y = 1 ; 2x + 2y = 3 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **1** |
| kx + 1y = -7 ; 6x + 6y = -8 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **1** | kx + y = -7 ; 6x + 6y = -8 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **1** |
| kx + 1y = 13 ; 8x + 4y = 8 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **2** | kx + y = 13 ; 8x + 4y = 8 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **2** |
| kx + 1y = -4 ; 6x + 3y = -4 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **2** | kx + y = -4 ; 6x + 3y = -4 ; In the system of equations above, k is a constant. The system has no solution. What is the value of k? **2** |

**3.2 Equivalent expressions**

| Before | After |
| --- | --- |
| The equation (x - 3)(x + 2) = 1x² + kx - 6 is true for all values of x, where k is a constant. What is the value of k? **-1** | The equation (x - 3)(x + 2) = x² + kx - 6 is true for all values of x, where k is a constant. What is the value of k? **-1** |
| The equation (x - 5)(x + 4) = 1x² + kx - 20 is true for all values of x, where k is a constant. What is the value of k? **-1** | The equation (x - 5)(x + 4) = x² + kx - 20 is true for all values of x, where k is a constant. What is the value of k? **-1** |
| The equation (x - 5)(x + 4) = 1x² + kx - 20 is true for all values of x, where k is a constant. What is the value of k? **-1** | The equation (x - 5)(x + 4) = x² + kx - 20 is true for all values of x, where k is a constant. What is the value of k? **-1** |
| The equation (x - 5)(x - 5) = 1x² + kx + 25 is true for all values of x, where k is a constant. What is the value of k? **-10** | The equation (x - 5)(x - 5) = x² + kx + 25 is true for all values of x, where k is a constant. What is the value of k? **-10** |
| The equation (x + 5)(x - 1) = 1x² + kx - 5 is true for all values of x, where k is a constant. What is the value of k? **4** | The equation (x + 5)(x - 1) = x² + kx - 5 is true for all values of x, where k is a constant. What is the value of k? **4** |

**3.6 Factors and remainders**

| Before | After |
| --- | --- |
| The polynomial p(x) = x² + 0x + k, where k is a constant, has (x + 6) as a factor. What is the value of k? **-36** | The polynomial p(x) = x² + 3x + k, where k is a constant, has (x + 6) as a factor. What is the value of k? **-18** |
| The polynomial p(x) = x² + 0x + k, where k is a constant, has (x - 5) as a factor. What is the value of k? **-25** | The polynomial p(x) = x² + 4x + k, where k is a constant, has (x - 5) as a factor. What is the value of k? **-45** |
| The polynomial p(x) = x² - 1x + k, where k is a constant, has (x - 4) as a factor. What is the value of k? **-12** | The polynomial p(x) = x² - x + k, where k is a constant, has (x - 4) as a factor. What is the value of k? **-12** |
| The polynomial p(x) = x² + 1x + k, where k is a constant, has (x + 3) as a factor. What is the value of k? **-6** | The polynomial p(x) = x² + x + k, where k is a constant, has (x + 3) as a factor. What is the value of k? **-6** |
| The polynomial p(x) = x² - 1x + k, where k is a constant, has (x - 3) as a factor. What is the value of k? **-6** | The polynomial p(x) = x² - x + k, where k is a constant, has (x - 3) as a factor. What is the value of k? **-6** |

**6.1 Ratios**

| Before | After |
| --- | --- |
| The ratio of juniors to seniors members is 9:8. There are 36 juniors members. How many seniors members are there? **32** | The ratio of junior to senior members is 9:8. There are 36 junior members. How many senior members are there? **32** |
| The ratio of juniors to seniors members is 9:8. There are 108 juniors members. How many seniors members are there? **96** | The ratio of junior to senior members is 9:8. There are 108 junior members. How many senior members are there? **96** |
| The ratio of juniors to seniors members is 7:6. There are 84 juniors members. How many seniors members are there? **72** | The ratio of junior to senior members is 7:6. There are 84 junior members. How many senior members are there? **72** |
| A collection has 96 members. The ratio of juniors to seniors members is 3:5. How many seniors members are in the collection? **60** | A collection has 96 members. The ratio of junior to senior members is 3:5. How many senior members are in the collection? **60** |
| The ratio of juniors to seniors members is 2:3. There are 24 juniors members. How many seniors members are there? **36** | The ratio of junior to senior members is 2:3. There are 24 junior members. How many senior members are there? **36** |

**8.1 Angles**

| Before | After |
| --- | --- |
| Lines ℓ and m are parallel and are cut by a transversal. Two alternate interior angles measure (2x + 0)° and (3x - 18)°. What is the measure, in degrees, of each angle? **36** | Lines ℓ and m are parallel and are cut by a transversal. Two alternate interior angles measure (2x - 5)° and (3x - 23)°. What is the measure, in degrees, of each angle? **31** |
| Lines ℓ and m are parallel and are cut by a transversal. Two alternate interior angles measure (3x + 0)° and (4x - 9)°. What is the measure, in degrees, of each angle? **27** | Lines ℓ and m are parallel and are cut by a transversal. Two alternate interior angles measure (3x - 3)° and (4x - 12)°. What is the measure, in degrees, of each angle? **24** |
| Two angles form a linear pair and measure (4x - 4)° and (1x + 144)°. What is the measure, in degrees, of the first angle? **28** | Two angles form a linear pair and measure (4x - 4)° and (x + 144)°. What is the measure, in degrees, of the first angle? **28** |
| Two angles form a linear pair and measure (2x + 9)° and (1x + 93)°. What is the measure, in degrees, of the first angle? **61** | Two angles form a linear pair and measure (2x + 9)° and (x + 93)°. What is the measure, in degrees, of the first angle? **61** |
| Two angles form a linear pair and measure (4x + 5)° and (1x + 100)°. What is the measure, in degrees, of the first angle? **65** | Two angles form a linear pair and measure (4x + 5)° and (x + 100)°. What is the measure, in degrees, of the first angle? **65** |

**3.7 Rational expressions (answer choices)**

| Question | Choices before | Choices after |
| --- | --- | --- |
| What are all the solutions of x(x - 6) = -5(x - 6)? | x = 6 or x = −−5 ·x = 6 only ·**x = -5 or x = 6** ·x = -5 only | x = 5 or x = 6 ·x = 6 only ·**x = -5 or x = 6** ·x = -5 only |
| What are all the solutions of x(x - 4) = -6(x - 4)? | x = -6 only ·**x = -6 or x = 4** ·x = 4 only ·x = 4 or x = −−6 | x = -6 only ·**x = -6 or x = 4** ·x = 4 only ·x = 4 or x = 6 |
| What are all the solutions of x(x - 4) = -5(x - 4)? | **x = -5 or x = 4** ·x = -4 or x = -5 ·x = 4 or x = −−5 ·x = -5 only | **x = -5 or x = 4** ·x = -5 or x = -4 ·x = 4 or x = 5 ·x = -5 only |
| What are all the solutions of x(x - 5) = -2(x - 5)? | x = 5 only ·x = 5 or x = −−2 ·x = -2 only ·**x = -2 or x = 5** | x = 5 only ·x = 2 or x = 5 ·x = -2 only ·**x = -2 or x = 5** |
| What are all the solutions of x(x - 5) = -6(x - 5)? | x = -5 or x = -6 ·x = 5 or x = −−6 ·x = -6 only ·**x = -6 or x = 5** | x = -6 or x = -5 ·x = 5 or x = 6 ·x = -6 only ·**x = -6 or x = 5** |

**4.2 Vertex form (answer choices)**

| Question | Choices before | Choices after |
| --- | --- | --- |
| Which of the following is equivalent to x² + 2x + 8 and shows the vertex of its graph as a constant or squared term? | (x + 1)² + 8 ·(x + 0)² + 7 ·**(x + 1)² + 7** ·(x - 1)² + 7 | (x + 1)² + 8 ·x² + 7 ·**(x + 1)² + 7** ·(x - 1)² + 7 |
| Which of the following is equivalent to x² - 12x + 35 and shows the vertex of its graph as a constant or squared term? | (x - 6)² + 0 ·**(x - 6)² - 1** ·(x + 6)² - 1 ·(x - 6)² + 1 | (x - 6)² ·**(x - 6)² - 1** ·(x + 6)² - 1 ·(x - 6)² + 1 |
| Which of the following is equivalent to 3x² + 6x - 3 and shows the vertex of its graph as a constant or squared term? | 3(x - 1)² - 6 ·3(x + 0)² - 6 ·**3(x + 1)² - 6** ·3(x + 1)² - 3 | 3(x - 1)² - 6 ·3x² - 6 ·**3(x + 1)² - 6** ·3(x + 1)² - 3 |
| Which of the following is equivalent to x² + 2x + 7 and shows the vertex of its graph as a constant or squared term? | (x - 1)² + 6 ·(x + 1)² - 6 ·**(x + 1)² + 6** ·(x + 0)² + 6 | (x - 1)² + 6 ·(x + 1)² - 6 ·**(x + 1)² + 6** ·x² + 6 |
| Which of the following is equivalent to x² + 2x - 4 and shows the vertex of its graph as a constant or squared term? | **(x + 1)² - 5** ·(x + 0)² - 5 ·(x + 1)² + 5 ·(x - 1)² - 5 | **(x + 1)² - 5** ·x² - 5 ·(x + 1)² + 5 ·(x - 1)² - 5 |

### "Break Down This Word Problem"

| Skill | Answer | Before | After |
| --- | --- | --- | --- |
| 0.5 | 7 | What would 7 hours cost? 45 | What would 2 hours cost? 20 |
| 0.5 | 10 | What would 10 hours cost? 70 | What would 2 hours cost? 30 |
| 0.5 | 6 | What would 6 miles cost? 46 | What would 2 miles cost? 22 |
| 0.5 | 6 | What would 6 hours cost? 61 | What would 2 hours cost? 37 |
| 0.5 | 12 | What would 12 miles cost? 60 | What would 2 miles cost? 20 |
| 1.5 | 10 | What is the score after 10 quizzes? 61 | What is the score after 2 quizzes? 21 |
| 1.5 | 6 | What is the score after 6 quizzes? 52 | What is the score after 2 quizzes? 28 |
| 1.5 | 9 | What is the score after 9 quizzes? 64 | What is the score after 2 quizzes? 29 |
| 1.5 | 8 | What is the score after 8 quizzes? 73 | What is the score after 2 quizzes? 25 |
| 1.5 | 8 | What is the score after 8 quizzes? 48 | What is the score after 2 quizzes? 24 |
| 2.2 | 17 | If 21 were regular drinks, how many would be large drinks? 17 | If 5 were regular drinks, how many would be large drinks? 33 |
| 2.2 | 36 | If 36 were regular drinks, how many would be large drinks? 10 | If 5 were regular drinks, how many would be large drinks? 41 |
| 2.2 | 17 | If 36 were regular drinks, how many would be large drinks? 17 | If 5 were regular drinks, how many would be large drinks? 48 |
| 2.2 | 32 | If 12 were regular drinks, how many would be large drinks? 32 | If 5 were regular drinks, how many would be large drinks? 39 |
| 2.2 | 14 | If 14 were student passes, how many would be family passes? 25 | If 5 were student passes, how many would be family passes? 34 |
| 5.3 | 1000(0.85)^t | multiply by the factor each hour: (0.85)^t; last line: 1000(0.85)^t | multiply by the factor each hour: (factor)^t; last line: f(t) = (start)(factor)^t |
| 5.3 | 100(0.95)^t | multiply by the factor each year: (0.95)^t; last line: 100(0.95)^t | multiply by the factor each year: (factor)^t; last line: f(t) = (start)(factor)^t |
| 5.3 | 250 + 40t | plus 40 each hour: + 40t; last line: 250 + 40t | plus 40 each hour: + (change)t; last line: f(t) = start + (change)t |
| 5.3 | 1200(0.92)^t | multiply by the factor each hour: (0.92)^t; last line: 1200(0.92)^t | multiply by the factor each hour: (factor)^t; last line: f(t) = (start)(factor)^t |
| 5.3 | 500(0.8)^t | multiply by the factor each year: (0.8)^t; last line: 500(0.8)^t | multiply by the factor each year: (factor)^t; last line: f(t) = (start)(factor)^t |
| 5.6 | 12 | number of items: n = -b/(2a); last line: n = 12 | number of items: n = -b/(2a); last line: n = -24/(2(-1)) |
| 5.6 | 3 | number of items: n = -b/(2a); last line: n = 3 | number of items: n = -b/(2a); last line: n = -6/(2(-1)) |
| 5.6 | 7 | number of items: n = -b/(2a); last line: n = 7 | number of items: n = -b/(2a); last line: n = -14/(2(-1)) |
| 5.6 | 7 | keep the positive time: t = 7; last line: t = 7 | time after the throw: t > 0; last line: -5t² + 15t + 140 = 0 |
| 5.6 | 5 | number of items: n = -b/(2a); last line: n = 5 | number of items: n = -b/(2a); last line: n = -10/(2(-1)) |
| 7.1 | 10 | middle position: 7; last line: 10 | middle position: 7 and 8; last line: m = mean of values 7 and 8 in order |
| 7.1 | 26 | pick the middle: 26; last line: 26 | count in to the middle position: (9 + 1)/2 = 5; last line: m = value number 5 in the sorted list |
| 7.1 | 16 | pick the middle: 16; last line: 16 | count in to the middle position: (7 + 1)/2 = 4; last line: m = value number 4 in the sorted list |
| 7.1 | 9 | middle position: 14; last line: 9 | middle position: 14 and 15; last line: m = mean of values 14 and 15 in order |
| 7.1 | 6 | middle position: 13; last line: 6 | middle position: 13; last line: m = value number 13 in order |
| 9.3 | 3 | solve for h: h=3; last line: h = (3·25)/5² | volume of the cone: 25π = (1/3)π (5)² h; last line: h = (3·25)/5² |
| 9.3 | 7 | solve for h: h=7; last line: h = (3·21)/3² | volume of the cone: 21π = (1/3)π (3)² h; last line: h = (3·21)/3² |
| 9.3 | 7 | solve for h: h=7; last line: h = (3·84)/6² | volume of the cone: 84π = (1/3)π (6)² h; last line: h = (3·84)/6² |
| 9.3 | 6 | solve for h: h=6; last line: h = (3·32)/4² | volume of the cone: 32π = (1/3)π (4)² h; last line: h = (3·32)/4² |
| 9.3 | 9 | solve for h: h=9; last line: h = (3·108)/6² | volume of the cone: 108π = (1/3)π (6)² h; last line: h = (3·108)/6² |

### Solution steps

| Skill | Before | After |
| --- | --- | --- |
| 1.2 | m = (2 - 0)/(-4 - -5) = 2 | m = (2 - 0)/(-4 - (-5)) = 2 |
| 1.2 | m = (-6 - -4)/(7 - 2) = -2/5 | m = (-6 - (-4))/(7 - 2) = -2/5 |
| 1.2 | y = (5/4)x + 1 | y = (5/4)x + 1 |
| 1.2 | y = (1/2)x + -9/2 | y = (1/2)x - 9/2 |
| 1.2 | (8 - -4)/(2 - 0) = 6 | (8 - (-4))/(2 - 0) = 6 |
| 3.2 | Expand: the x-coefficient is 1·4 + -4·3 = -8. | Expand: the x-coefficient is 1·4 + (-4)·3 = -8. |
| 3.2 | Expand: the x-coefficient is 4·-2 + 6·4 = 16. | Expand: the x-coefficient is 4·(-2) + 6·4 = 16. |
| 3.2 | Expand: the x-coefficient is 1·-1 + 6·4 = 23. | Expand: the x-coefficient is 1·(-1) + 6·4 = 23. |
| 3.2 | Expand: the x-coefficient is 1·-6 + -1·3 = -9. | Expand: the x-coefficient is 1·(-6) + (-1)·3 = -9. |
| 3.2 | Expand: the x-coefficient is 2·-3 + 2·1 = -4. | Expand: the x-coefficient is 2·(-3) + 2·1 = -4. |
| 3.6 | p(4) = 16 + -3·4 + k = 0 | p(4) = 16 + (-3)·4 + k = 0 |
| 3.6 | p(-1) = 1 + 2·-1 + k = 0 | p(-1) = 1 + 2·(-1) + k = 0 |
| 3.6 | p(-5) = 25 + -6·-5 + k = 0 | p(-5) = 25 + (-6)·(-5) + k = 0 |
| 3.6 | p(-4) = 16 + -2·-4 + k = 0 | p(-4) = 16 + (-2)·(-4) + k = 0 |
| 3.6 | p(6) = 36 + -4·6 + k = 0 | p(6) = 36 + (-4)·6 + k = 0 |
| 3.7 | x² + 6x + -6 = (x + 2)(x + 4) + -14 | x² + 6x - 6 = (x + 2)(x + 4) - 14 |
| 3.7 | x² + 7x + 8 = (x + 4)(x + 3) + -4 | x² + 7x + 8 = (x + 4)(x + 3) - 4 |
| 3.7 | x² + -6x + -3 = (x + 6)(x - 12) + 69 | x² - 6x - 3 = (x + 6)(x - 12) + 69 |
| 3.7 | x² + 4x + -3 = (x + 6)(x - 2) + 9 | x² + 4x - 3 = (x + 6)(x - 2) + 9 |
| 3.7 | x(x - 6) - -5(x - 6) = 0 | x(x - 6) + 5(x - 6) = 0 |
| 4.2 | Rewrite as (x - -2)² + 7: vertex (-2, 7). | Rewrite as (x + 2)² + 7: vertex (-2, 7). |
| 4.2 | Rewrite as (x - -6)² + 2: vertex (-6, 2). | Rewrite as (x + 6)² + 2: vertex (-6, 2). |
| 4.2 | Rewrite as (x - -4)² - 7: vertex (-4, -7). | Rewrite as (x + 4)² - 7: vertex (-4, -7). |
| 4.2 | Rewrite as (x - -3)² - 4: vertex (-3, -4). | Rewrite as (x + 3)² - 4: vertex (-3, -4). |
| 4.2 | Rewrite as (x - -4)² - 9: vertex (-4, -9). | Rewrite as (x + 4)² - 9: vertex (-4, -9). |
| 4.5 | x² + -6x + -2 - n = 0 | x² - 6x - 2 - n = 0 |
| 4.5 | x² + 1x - 20 = 0 | x² + x - 20 = 0 |
| 4.5 | x² + 6x + 0 = 0 | x² + 6x = 0 |
| 4.5 | x² + -6x + -3 - n = 0 | x² - 6x - 3 - n = 0 |
| 4.5 | x² + -8x + -3 - n = 0 | x² - 8x - 3 - n = 0 |

## Step 2: SAT spec gaps (plan, not built)

**Status:** waiting for the owner's approval. Nothing below has changed yet.

Measured on 2026-12-23: 80 versions of each test, and 600 hard modules for the calculator-resistant count.

| Gap | Spec | Today | Plan |
| --- | --- | --- | --- |
| Module 1 levels (mocks and final) | `01` §5A: "Bands 1–3 (`10`), Bands 4–5 (`8`), Bands 6–7 (`4`)" | About 11 / 11 / 0 | 10 / 8 / 4, with one level 6 question per area |
| Typed answers (mocks and final) | `01` §5A: Module 1 "`16 MCQ / 6 SPR`"; both Module 2s "`17 MCQ / 5 SPR`" | 5, then 6 | 6, then 5 |
| Calculator-resistant questions in the hard module | `01` §5A: "Bands 6–7 (`12`, including >= 4 Desmos-resistant structural items from `U3.S7`, `U4.S3`, `U4.S8`, `U7.S2`, `U9.S3`)" | At levels 6–7: fewer than 4 in 479 of 600. At any level: fewer than 4 in 39 of 600. | At least 4 of the 12 at levels 6–7, every time |
| Placement areas, per 12-question stage | `03` §4: "4 ALG, 4 ADV, 2 PSDA, 2 GEO" | 3 / 4 / 3 / 2 | 4 / 4 / 2 / 2 |
| Placement typed answers | `03` §4: "24 (18 / 6)" | 8 of 24 | 6 of 24 |
| Hard Module 2 Gauntlet areas | `03` §4: "Pure Band 6–7: 7 ALG, 8 ADV (incl. `U3.S7`, `U4.S8`), 3 PSDA, 4 GEO" | About 2 / 12 / 2 / 6, counting U9.S4 as geometry | 7 / 8 / 3 / 4 |
| Gauntlet typed answers | `03` §4: "22 (16 / 6)" | About 15 of 22 | 6 of 22 |

**What stays:** 12 of 22 hard-module questions at level 6 or 7, the other 10 at level 5, no repeats in a test, and no strategy questions.
