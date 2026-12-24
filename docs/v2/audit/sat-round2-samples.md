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

## Step 2: SAT spec gaps

**Status:** approved by the owner and built on 2026-12-23, on branch `claude/sat-round2-22e448`. It should go live together with the scoring-by-question-level fix, because Module 1 now has harder questions.

No question was rewritten. Only the choice of questions for each test changed.

| Gap | Spec | Before | Now |
| --- | --- | --- | --- |
| Module 1 levels (mocks and final) | `01` §5A: "Bands 1–3 (`10`), Bands 4–5 (`8`), Bands 6–7 (`4`)" | About 11 / 11 / 0 | 10 / 8 / 4 every time, with one level 6 question per area |
| Typed answers (mocks and final) | `01` §5A: Module 1 "`16 MCQ / 6 SPR`"; both Module 2s "`17 MCQ / 5 SPR`" | 5, then 6 | 6, then 5 |
| Calculator-resistant questions in the hard module | `01` §5A: "Bands 6–7 (`12`, including >= 4 Desmos-resistant structural items from `U3.S7`, `U4.S3`, `U4.S8`, `U7.S2`, `U9.S3`)" | At levels 6–7: fewer than 4 in 479 of 600 | At least 4 of the 12 at levels 6–7 in 900 of 900 |
| Placement areas, per 12-question stage | `03` §4: "4 ALG, 4 ADV, 2 PSDA, 2 GEO" | 3 / 4 / 3 / 2 | 4 / 4 / 2 / 2 |
| Placement typed answers | `03` §4: "24 (18 / 6)" | 8 of 24 | 6 of 24 |
| Hard Module 2 Gauntlet areas | `03` §4: "Pure Band 6–7: 7 ALG, 8 ADV (incl. `U3.S7`, `U4.S8`), 3 PSDA, 4 GEO" | About 2 / 12 / 2 / 6, counting U9.S4 as geometry | 7 / 8 / 3 / 4, always with a `U3.S7` and a `U4.S8` question |
| Gauntlet typed answers | `03` §4: "22 (16 / 6)" | About 15 of 22 | 6 of 22 |
| Gauntlet level 7 questions | No number given | About 2 | At least 4, about 6 on average |

**What stayed:** 12 of 22 hard-module questions at level 6 or 7, the other 10 at level 5, no repeats in a test, and no strategy questions.

**How it was checked:** 1,500 tests (76,800 questions). Every answer passed its second method, no test repeated a question, and every mock, final and Gauntlet had the exact mix above. New tests in `tests/sat/sat-hard-module.test.ts` hold every number in the table.

### Two choices made while building

- The hard module does not reuse a level 6 question type that Module 1 just asked.
- The Gauntlet now runs from easier to harder, like the mocks. It uses 22 different question types. There are only 7 algebra types at levels 6–7, so a retake asks the same 7 with new numbers.

### Side effects to know about

- A student who takes both mocks, the final and the Gauntlet sees the same question twice about 1.5 times in 88 questions (1.3 before). The main sources are special-angle questions in 8.5, slant height in 9.3, and three types with few versions: two in 4.8 (10 versions each) and one in 6.4 (3 versions).
- The harder placement stage now has about 3 questions from 2.5 out of 12 (about 2 before). It is the only multiple-choice algebra skill that reaches level 5 often.

### Still different from the spec, not in the approved plan

- The Module 1 Accuracy Sprint has about 12 typed answers out of 22. The spec says 6 (`03` §4). Nothing was changed.

### Samples: the four level 6 questions in Module 1 (five versions of Mock 1)

| Version | Skill | Question | Choices | Answer |
| --- | --- | --- | --- | --- |
| 1 | 2.5 | Last month, 3 bags of soil and 6 bags of gravel cost a total of $240. This month, the price of each bag of soil is 40% greater and the price of each bag of gravel is 10% less than last month, and the same order costs $246. What was the price, in dollars, of one bag of soil last month? | 20; 30; 50; 60 | 20 |
| 1 | 5.4 | The mass of a substance is modeled by a function that increases by 10% every 6 months. The initial value is 700 grams. By what percent does the value increase each year? | 10; 20; 21; 31 | 21 |
| 1 | 7.4 | A school has 100 juniors and 40 seniors. Of the juniors, 60% play a sport. Of the seniors, 55% play a sport. If one of the people who play a sport is selected at random, what is the probability that this person is one of the juniors? | typed | 30/41 |
| 1 | 8.3 | An equilateral triangle is inscribed in a circle with a radius of 4 units. What is the area, in square units, of the triangle? | 4√3; 12√3; 16√3; 24√3 | 12√3 |
| 2 | 2.5 | In the xy-plane, the lines y = -4x + 29 and y = 3x - 27 and the y-axis form a triangle. What is the area, in square units, of the triangle? | 56; 84; 224; 232 | 224 |
| 2 | 3.6 | The polynomial x³ + ax² + bx + 2, where a and b are constants, has x + 2 as a factor. When the polynomial is divided by x - 1, the remainder is 12. What is the value of a + b? | typed | 9 |
| 2 | 7.1 | The mean typing speed, in words per minute, of 12 employees in group A is 73. The mean typing speed of the employees in group B is 62. The mean typing speed of all the employees in the two groups is 68. How many employees are in group B? | typed | 10 |
| 2 | 8.3 | An equilateral triangle is inscribed in a circle with a circumference of 32π units. What is the area, in square units, of the triangle? | 48√3; 192√3; 256√3; 384√3 | 192√3 |
| 3 | 2.5 | Line p is defined by y = -(1/2)x - 8. Line q is perpendicular to line p and passes through the point (-10, -8). Lines p and q intersect at the point (a, b). What is the value of a? | -8; -4; 0; 8 | -8 |
| 3 | 5.5 | The table shows values of f(x) = a·bˣ + c for constants a, b and c. What is the value of c? (with a table) | -3; 2; 3; 5 | -3 |
| 3 | 7.1 | The mean test score of 20 students in group A is 67. The mean test score of the students in group B is 56. The mean test score of all the students in the two groups is 60. How many students are in group B? | typed | 35 |
| 3 | 9.2 | Lines PA and PB are tangent to a circle at points A and B. The radius of the circle is 18 units, and the measure of angle APB is 72°. What is the length, in units, of minor arc AB? | 27π/5; 54π/5; 126π/5; 486π/5 | 54π/5 |
| 4 | 2.5 | Line p is defined by y = -3x - 3. Line q is perpendicular to line p and passes through the point (4, -5). Lines p and q intersect at the point (a, b). What is the value of a? | -6; -5; -1; 1 | 1 |
| 4 | 5.5 | The table shows values of f(x) = a·bˣ + c for constants a, b and c. What is the value of c? (with a table) | -7; -6; -2; 6 | -6 |
| 4 | 6.4 | A shop raised the price of a product by 50%. Afterward, the number of units sold increased by 20%. By what percent did the shop's revenue from this product change? | typed | 80 |
| 4 | 9.2 | The same tangent-line question with a radius of 9 units and angle APB of 50° | 5π/2; 13π/4; 13π/2; 117π/4 | 13π/2 |
| 5 | 2.4 | A garden center will buy rose bushes for $16 each and ferns for $4 each. It needs at least 38 items in all and can spend no more than $270. What is the greatest number of rose bushes it can buy? | 9; 10; 13; 16 | 9 |
| 5 | 5.4 | The mass of a substance is modeled by a function that increases by 20% every 6 months. The initial value is 850 grams. By what percent does the value increase each year? | 20; 40; 44; 64 | 44 |
| 5 | 6.4 | A shop lowered the price of a product by 20%. Afterward, the number of units sold increased by 10%. By what percent did the shop's revenue from this product change? (Enter a decrease as a negative number.) | typed | -12 |
| 5 | 9.2 | The same tangent-line question with a radius of 4 units and angle APB of 30° | 2π/3; 5π/3; 10π/3; 14π/3 | 10π/3 |

## Step 3: lesson 9.4

**Status:** approved by the owner and built on 2026-12-23, on branch `claude/sat-round2-22e448`.

| | Before | Now |
| --- | --- | --- |
| Full problems in 9.4 practice | 0 of 600 | 2,013 of 3,000 (about two in three) |
| Unit 9 check, 9.4 questions | 2 strategy | 1 strategy and 1 full problem |
| Full worked examples in the lesson | 0 | 2 |

**How it was checked:** every full problem passed a second calculation. I also solved 4,090 of the new problems from their printed text alone, and every answer matched. New tests are in `tests/sat/sat-capstone.test.ts`.

**Small additions while building:**

- The greatest-revenue type also uses museum tickets and kayak rentals, so it does not always say "campground".
- "Try a similar question" keeps the same type of problem with new numbers.
- The five geometry types gained the approach hint, so they also have two hints.
- The new types spread the right answer over at least three letters, and no letter holds more than 60%. The five older geometry types were left as you approved them. In the similar-solids type the answer is C about 3 times in 4, because the wrong answers are nearly always smaller than the right one.
- The lesson's time estimate went from 18 to 24 minutes for the two new examples.

**The problem:** lesson 9.4 is the hardest lesson in the course, but all of its practice questions asked only "Which approach should you start with?" (600 of 600 checked). The student never solved the problem.

### The approved plan

1. **Practice in 9.4 becomes about two full problems for every strategy question.** The five strategy questions stay for teaching.
2. **The full problems come from ten types.** Five are the level 6 geometry types you approved in round 1, which today appear only on tests. Five are new and mix topics (below). Three of the new ones are level 7 and two are level 6.
3. **The 9.4 part of the Unit 9 check becomes one strategy question and one full problem.** Today both are strategy questions.
4. **The lesson gains two full worked examples,** new types 1 and 2, that go from choosing the approach to the final answer.
5. **Support stays around the math.** Each full problem has two hints (the first names the approach), a full worked solution, and a reason for each wrong choice.
6. **One strategy question gets corrected timing.** It says "you have used 67 of your 70 minutes". The real test has two separate 35-minute modules, so it would say "32 of the 35 minutes in this module".

**What stays:** phone drills keep the short strategy questions. Strategy questions stay off every test except the Unit 9 check. The mocks, the final, the placement test and the Gauntlet do not change.

### Today's strategy questions (they stay)

- The equation x² + y² - 16x + 8y = 80 defines a circle. What is its radius? Which approach should you start with?<br>**Complete the square (or graph the implicit circle in Desmos)**
- A cone with radius 9 and height 8 is filled with water. What is the volume of water, in terms of π? Which approach should you start with?<br>**Use the reference sheet formula, then keep π exact**
- In a right triangle, sin(45°) = 4/x. What is x? Which approach should you start with?<br>**Check the Desmos angle mode before any trig step**
- Triangle ABC is similar to triangle DEF, with AB = 7 and DE = 12. If BC = 8, what is EF? Which approach should you start with?<br>**Set up a proportion between matching parts of similar figures**
- A multi-step question combines a circle, a system of two quadratics and a rational function, and you have used 67 of your 70 minutes with 8 questions left. What is the best next move?<br>**Flag it, skip it, and return with the time left**

### Full problems already approved in round 1 (they join practice)

- 2x² + 2y² - 8x + 12y = 136. In the xy-plane, the graph of the given equation is a circle. What is the area of the circle?<br>A) 18π · B) 68π · **C) 81π** · D) 324π
- A grain silo is made of a right circular cylinder with a hemisphere on top. The cylinder and the hemisphere have the same diameter, 6 feet, and the total height is 19 feet. What is the volume, in cubic feet, of the grain silo?<br>A) 18π · B) 144π · **C) 162π** · D) 180π
- In triangle ABC, angle C is a right angle and tan A = 15/8. The perimeter of triangle ABC is 120 units. What is the area, in square units, of triangle ABC?<br>A) 180 · **B) 540** · C) 612 · D) 1080
- Two right cones are similar. The surface area of the smaller solid is 36 square centimeters, and the surface area of the larger solid is 225 square centimeters. The volume of the smaller solid is 16 cubic centimeters. What is the volume, in cubic centimeters, of the larger solid?<br>A) 40 · B) 100 · **C) 250** · D) 625
- In the xy-plane, the equation (x - 1)² + (y - 5)² = 45 represents a circle. Line ℓ is tangent to the circle at the point (4, 11). What is the y-coordinate of the y-intercept of line ℓ?<br>A) 3 · B) 9 · C) 11 · **D) 13**

### New type 1: a line that touches a circle (level 7)

**Mixes:** circles, systems and the discriminant.

- In the xy-plane, the graph of y = 2x + c, where c is a positive constant, is tangent to the circle with equation (x + 1)² + (y + 1)² = 5. What is the value of c?<br>A) 2 · B) 4 · C) 5 · **D) 6**
- y = 3x + c and (x - 3)² + (y - 1)² = 10<br>**A) 2** · B) 9 · C) 10 · D) 18
- y = 3x + c and (x - 5)² + (y + 1)² = 40<br>**A) 4** · B) 20 · C) 24 · D) 36
- y = 3x + c and (x - 1)² + (y + 2)² = 40<br>**A) 15** · B) 20 · C) 25 · D) 35
- y = 2x + c and (x - 3)² + (y + 3)² = 20<br>**A) 1** · B) 10 · C) 11 · D) 19

**Worked solution for the first one**

1. Put 2x + c in place of y: (x + 1)² + (2x + c + 1)² = 5.
2. Expand: 5x² + (4c + 6)x + (c² + 2c - 3) = 0.
3. Tangent means one solution, so the discriminant is 0: (4c + 6)² - 20(c² + 2c - 3) = 0.
4. Simplify: c² - 2c - 24 = 0, so c = 6 or c = -4. Because c is positive, c = 6.

### New type 2: a triangle inside a parabola (level 7)

**Mixes:** the vertex, the x-intercepts and area.

- The graph of y = x² - 14x + k, where k is a constant, intersects the x-axis at points A and B and has its vertex at point V. The area of triangle ABV is 64 square units. What is the value of k?<br>**A) 33** · B) 45 · C) 49 · D) 65
- y = x² - 14x + k, area 8<br>**A) 45** · B) 47 · C) 49 · D) 53
- y = x² - 22x + k, area 125<br>**A) 96** · B) 116 · C) 121 · D) 146
- y = x² - 12x + k, area 64<br>**A) 20** · B) 32 · C) 36 · D) 52
- y = x² - 22x + k, area 64<br>**A) 105** · B) 117 · C) 121 · D) 137

**Worked solution for the first one**

1. Complete the square: y = (x - 7)² + k - 49, so V is (7, k - 49).
2. Let w be the distance from the axis of symmetry to each x-intercept. Then w² = 49 - k, which is also the height of the triangle.
3. The base is 2w and the height is w², so the area is (1/2)(2w)(w²) = w³ = 64. So w = 4.
4. 49 - k = 16, so k = 33.

### New type 3: the greatest revenue (level 7)

**Mixes:** building a quadratic from a story, and its maximum.

- A campground rents 78 sites per night when the price is $40 per site. For each $2 increase in the price, 3 fewer sites are rented. What is the greatest possible revenue, in dollars, from site rentals for one night?<br>A) 2,760 · B) 3,120 · C) 3,150 · **D) 3,174**
- 96 sites at $18; for each $1 increase, 3 fewer<br>A) 1,350 · B) 1,728 · C) 1,767 · **D) 1,875**
- 60 sites at $30; for each $3 increase, 2 fewer<br>A) 1,200 · B) 1,800 · C) 1,914 · **D) 2,400**
- 40 sites at $36; for each $3 increase, 2 fewer<br>A) 1,152 · B) 1,440 · C) 1,482 · **D) 1,536**
- 64 sites at $20; for each $1 increase, 2 fewer<br>A) 1,040 · B) 1,280 · C) 1,302 · **D) 1,352**

**Worked solution for the first one**

1. Let n be the number of $2 increases. Revenue is (78 - 3n)(40 + 2n).
2. The revenue is 0 when n = 26 or n = -20. The maximum is halfway between: n = 3.
3. (78 - 9)(40 + 6) = 69 · 46 = 3,174.

### New type 4: matching two forms of a polynomial (level 6)

**Mixes:** expanding, matching coefficients and a second unknown.

- The equation (3x + 2)(x² + qx + 4) = 3x³ - 10x² + rx + 8 is true for all values of x, where q and r are constants. What is the value of r?<br>A) -8 · B) -4 · **C) 4** · D) 12
- (2x - 4)(x² + qx + 3) = 2x³ - 8x² + rx - 12<br>A) 6 · B) 8 · C) 11 · **D) 14**
- (3x + 2)(x² + qx + 6) = 3x³ + 20x² + rx + 12<br>A) 6 · B) 12 · C) 18 · **D) 30**
- (4x + 5)(x² + qx + 2) = 4x³ + 9x² + rx + 10<br>A) 5 · B) 7 · C) 8 · **D) 13**
- (4x + 3)(x² + qx + 3) = 4x³ + 27x² + rx + 9<br>A) 12 · B) 18 · C) 21 · **D) 30**

**Worked solution for the first one**

1. Match the x² terms: 3q + 2 = -10, so q = -4.
2. Match the x terms: r = 3 · 4 + 2q = 12 - 8 = 4.

### New type 5: squares of the solutions (level 6)

**Mixes:** the sum and product of solutions, and an identity.

- The solutions to 2x² - 16x + 15 = 0 are p and q. What is the value of p² + q²?<br>A) 34 · **B) 49** · C) 64 · D) 79
- 2x² - 14x + 5 = 0<br>A) 39 · **B) 44** · C) 49 · D) 54
- 2x² - 10x + 1 = 0<br>A) 23 · **B) 24** · C) 25 · D) 26
- 2x² - 14x + 23 = 0<br>A) 3 · **B) 26** · C) 49 · D) 72
- 2x² - 18x + 15 = 0<br>A) 51 · **B) 66** · C) 81 · D) 96

**Worked solution for the first one**

1. The sum is 16/2 = 8 and the product is 15/2.
2. p² + q² = (p + q)² - 2pq = 64 - 15 = 49.

The sample answers were each checked by a second calculation.

## Step 4: SAT figures and graphs (built)

**Status:** approved and built. The samples in `docs/v2/audit/sat-figure-samples.html` now come from the finished course: five for each new question type, beside a question the skill already had, and one for each of the 19 kinds of geometry figure.

### Results

| Questions with a figure, graph or table | Before | After |
| --- | --- | --- |
| Practice, all skills | 6% (all tables) | 15% (9% drawn, 6% tables) |
| Geometry skills 8.1 to 8.4, 9.2 and 9.3 | 0% | 43% |
| Mock 1, Module 1 | 0.8 of 22 | 4.3 of 22 |
| Mock 1, easier Module 2 | 1.2 of 22 | 4.3 of 22 |
| Mock 1, harder Module 2 | 2.1 of 22 | 4.1 of 22 |
| Gauntlet | 1.7 of 22 | 2.8 of 22 |
| Placement test, each 12-question stage | 0.6 to 0.8 | 1.7 to 1.9 |

Across 2,700 mock and final modules, 2,699 had 4 or 5 and one had 3. The target was about 1 in 5, and never fewer than 3.

- **Share in practice:** a skill with a graph type uses it for about 3 questions in 10. Phone drills have no figures.
- **Answers:** a second method reads each graph answer back from the drawing's own data. In 84,000 practice questions, 3,519 of them graph questions, there were no wrong answers.
- **Figures and words:** a test confirms that every number printed in a geometry figure is also in the question.
- **Readability:** a test at phone text size confirms that no label covers another, leaves the drawing, or has a shape's line through it. Numbers on graph axes sit on a pale patch, so a curve can pass behind them. A sample of the figures was also checked by eye at 390 px, in light and dark colors. Print uses the same drawings with the print colors and was not viewed.
- **Changes from the plan:** the zeros type (3.6) never puts the answer on a grid line, so it cannot be read straight off the graph. The regular-polygon, similar-area, rectangle-diagonal and similar-box questions get no figure, and neither does the pyramid. In the harder Module 2, at least 2 of the 12 hardest places now go to question types that can have a figure, because few level 5 questions can.
- **Open: file-size limit.** The SAT course file is 112.3 KB compressed, and the limit is 110 KB, so one build test fails. The fix is one more entry in the `groups` list in `vite.config.ts`, the same split the ACT course uses: `{ name: "sat-math-questions", test: /[\\/]courses[\\/]sat-math[\\/]generators[\\/]/ }`. In a trial build it gave files of 15 KB and 82 KB, both loaded and saved with the course. That file is outside this track, so the change waits for approval.
- **Not possible here:** the spec wants the figure above the question. The app draws it below the words for every course, and that code belongs to `packages/core/items/parts.tsx`.

### Before

Measured on 60 versions of each test and 300 practice questions per skill. Every one is a table. No question has a drawn figure or graph.

| | Questions with a figure, graph or table |
| --- | --- |
| Practice, all skills | 6% |
| Mock 1, Module 1 | 0.8 of 22 |
| Mock 1, easier Module 2 | 1.2 of 22 |
| Mock 1, harder Module 2 | 2.1 of 22 |
| Gauntlet | 1.7 of 22 |

### What the spec asks for

The SAT spec gives no percentage. It names where figures belong: graphs with two different scales (1.2), shaded regions (2.4), matching a polynomial to its graph (3.6), dot plots (7.1), box plots and histograms (7.2), scatterplots (7.3), angle figures with "Note: Figure not drawn to scale." (8.1), circles (9.2) and solids (9.3).

**Suggested target:** about 1 in 5 questions in each mock module, and never fewer than 3 of 22. This number is my suggestion, not the spec's.

### The plan

1. **Add eight question types that need the figure.** They join the current types and replace none.

| Skill | New type | Level | Format |
| --- | --- | --- | --- |
| 1.2 | Slope from a graph with two different scales | 3 | Typed |
| 2.4 | Solution of a system from its shaded region | 5 | Multiple choice |
| 3.6 | Zeros from the graph of a polynomial | 4 | Typed |
| 4.2 | Equation of a graphed parabola | 4 | Multiple choice |
| 5.2 | Value of a shifted function from a graph | 4 | Multiple choice in the app, because all 5.2 questions are (the drafts show only the answer) |
| 7.1 | Mean and median from a dot plot | 4 | Typed |
| 7.2 | Comparing two box plots | 4 | Multiple choice |
| 7.3 | Residual from a scatterplot | 3 | Multiple choice |

2. **Draw figures for about half of the geometry questions** in 8.1 to 8.4, 9.2 and 9.3, including the level 6 and 7 types that suit one. The wording and numbers stay the same. The other half stay words only, because the student must also be able to draw the figure.
3. **Keep every figure honest.** It shows only what the question says and never the answer or an extra step. For example, the pyramid question in 9.3 gets no figure, because the drawing would show the triangle the student has to find.
4. **Repair the drawing tools first.** The samples show three faults: some labels sit on top of lines (8.1), the right-angle mark is drawn as a small triangle, and some points and lines have no letter (D in 8.2; O, A, B and C in 9.2).
5. **Add one plain graph tool.** The built one looks like the Desmos screen and is too wide to read on a phone. The new one has numbered axes and passed a check at 390 px.
6. **Describe each figure for screen readers** without giving the answer.

**What stays:** the level, area and typed-answer mixes from step 2, no repeats, and no strategy questions on tests. Phone drills get no new graph types.

### Checks planned

- Read every answer back from the drawing's own data by a second method.
- Test that no label covers another and that text stays readable at 390 px, in light, dark and print.
- Measure the share again on the same tests.
