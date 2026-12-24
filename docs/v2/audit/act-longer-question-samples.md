# Longer late ACT questions: samples

**Status:** all ten approved by the owner on 2026-12-23. Eight are built into the course, in `courses/act-math/generators/long.ts`. The two for 3.5 are built and tested but switched off until placement can skip them (see As built).
**Date:** 2026-12-23. **Covers:** fix plan item 7. Ten new question types, with five samples of each.

## As built

Questions 29 to 45, measured on real mocks (three forms, 120 mocks each):

| | Before | Now, eight types | With all ten |
|---|---|---|---|
| Typical (median) length | 33 words | 36 to 38 words | 38 words |
| Under 25 words | 24% | 19% to 20% | 15% to 16% |
| 40 words or more | 20% | 42% to 43% | 45% to 47% |
| Longer questions per mock | 0 | 3.7 to 3.9 | 4.3 to 4.5 |
| Real-life questions per mock | 12.5 | 13.8 | 14.3 |

- Skills and topic mix are the same as before, and levels are nearly the same. No mock has more than 15 real-life questions.
- On mocks, the longer types appear only after question 28, each at most once.
- In practice and on unit and cumulative tests, about 1 question in 6 of these skills is a longer one. Phone drills never use them.
- **Still to do, file size:** the ACT question file is 385 KB and the limit is 380 KB. Splitting it in two in `vite.config.ts` fixes this.
- **Still to do, 3.5:** placement asks skill 3.5. One line in `courses/act-math/engine.ts` must make placement skip the two 3.5 types before they are switched on.

The rest of this page is the approved proposal, with the simulated numbers from before the build.

## What would change

Questions 29 to 45 on the mocks, measured over 120 mocks:

| | Now | With the new types |
|---|---|---|
| Typical (median) length | 33 words | 38 words |
| Under 25 words | 24% | about 15% |
| 40 words or more | 20% | about 46% |
| New longer questions per mock | 0 | about 4 or 5 |

- **This is a simulation.** A new type replaced a late question of the same skill and the same level about 85% of the time, and each type appeared at most once per mock. I will measure the real mocks again after the types are added.
- **38 is the low end of the 38 to 42 goal.** Two other sets of mocks also came out at 38. Making every possible swap did not raise it, because the limit on real-life questions blocks some swaps. Going higher would take more types that are not real-life problems.
- **Every short type stays** in lessons, practice and unit tests, and still appears on mocks.
- **Real-life questions go up** from about 12 to about 15 on a typical mock. The course's own limit is 15, and the simulation stayed within it.

## Choices I made

- **Ten types instead of about eight.** With eight, the median reached 38 only if every possible swap was made. The two extra types are 3.3 and 3.4.
- **The horizon question is not here.** Seeing farther from a greater height is a very common textbook problem, so I used waves, a leaking tank, a falling stone and a cart on a ramp.
- **The carpet and bacteria ideas you saw are here** as two of the settings.

## How they were checked

- 1,500 questions of each type were made. Every answer was found by two different methods, and the two agreed.
- Every numeric step in the worked solutions was recalculated, and none was false.
- Each type has at least 118 different questions, and no answer letter is correct more than 47% of the time within a type.
- No question is over 70 words, and each has at least three kinds of mistake among its wrong choices.
- The levels are my judgment. I wrote the questions from scratch, but I had no official questions to compare them with here.

The correct answer is in bold.


## 3.5 · Change in a square-root model

**Level 5** (same as the current type). **Typical length:** 54 words, now 17.

**What makes it hard:** The student must work the model twice and then subtract. Rushing gives the new value, not the increase.

**Current questions**

- What is the value of x that satisfies the equation √(x + 8) = x − 4?<br>A) 4 · **B) 8** · C) 9 · D) 16
- What is the value of x that satisfies the equation √(x + 17) = x − 3?<br>A) −8 · B) 7 · **C) 8** · D) 25
- What is the value of x that satisfies the equation √(x + 19) = x − 1?<br>A) −3 · B) 1 · C) 3 · **D) 6**

**New questions**

1. The time t, in seconds, that a dropped stone takes to fall d feet is modeled by t = √(d/16). A stone is dropped from a height of 144 feet. How many feet higher must the stone be dropped for its fall to take exactly 1 second longer?<br>A) 4 · B) 48 · **C) 112** · D) 256
   - A) 4: Stopped at the new time.
   - B) 48: Assumed that d and the time grow at the same rate, as if there were no square root.
   - D) 256: Found the new value of d, not how much it goes up.
2. The time t, in seconds, that a cart takes to roll d feet down a certain ramp from rest is modeled by t = √(d/5). The cart now rolls 80 feet to the bottom of the ramp. How many feet farther must the cart roll for the trip to take exactly 1 second longer?<br>A) 5 · B) 9 · C) 20 · **D) 45**
   - A) 5: Squared only the change in the time, not the whole new time.
   - B) 9: Subtracted the squares and forgot the 5 under the root.
   - C) 20: Assumed that d and the time grow at the same rate, as if there were no square root.
3. The speed s, in feet per second, of a wave in shallow water h feet deep is modeled by s = √(32h). A certain wave is moving through water that is 32 feet deep. How many feet deeper must the water be for a wave to move exactly 16 feet per second faster?<br>A) 8 · B) 16 · **C) 40** · D) 72
   - A) 8: Squared only the change in the speed, not the whole new speed.
   - B) 16: Assumed that h and the speed grow at the same rate, as if there were no square root.
   - D) 72: Found the new value of h, not how much it goes up.
4. Water leaves a small hole in the side of a tank at a speed of s feet per second, where s = √(64h) and h is the height, in feet, of the top of the water above the hole. The top of the water is now 1 foot above the hole. How many feet must the water rise for the speed to be exactly 8 feet per second greater?<br>**A) 3** · B) 4 · C) 5 · D) 16
   - B) 4: Found the new value of h, not how much it goes up.
   - C) 5: Added the old and new values of h instead of subtracting.
   - D) 16: Stopped at the new speed.
5. The speed s, in feet per second, of a wave in shallow water h feet deep is modeled by s = √(32h). A certain wave is moving through water that is 8 feet deep. How many feet deeper must the water be for a wave to move exactly 8 feet per second faster?<br>A) 4 · **B) 10** · C) 18 · D) 26
   - A) 4: Assumed that h and the speed grow at the same rate, as if there were no square root.
   - C) 18: Found the new value of h, not how much it goes up.
   - D) 26: Added the old and new values of h instead of subtracting.

**Worked solution for new question 1**

1. Find the time now. √(144/16) = 3
2. Find the time that is needed. 3 + 1 = 4
3. Square both sides, then solve. √(d/16) = 4 → d = 16(4²) = 256
4. The question asks for the increase, so subtract the starting value. 256 − 144 = 112

**Hints for new question 1**

1. What is the time now, before anything changes?
2. Add 1 to that time and solve the model for the new value of d. Then reread what the question asks for.

## 3.5 · A faster rate saves time

**Level 5** (same as the current type). **Typical length:** 45 words, now 19.

**What makes it hard:** The student must build the equation with fractions, solve a quadratic and reject the negative solution.

**Current questions**

- What is the value of x that satisfies the equation (x² − 5x)/(x + 5) = 50/(x + 5)?<br>A) −10 · B) −5 · **C) 10** · D) 50
- What is the value of x that satisfies the equation (x² − 4x)/(x − 6) = 12/(x − 6)?<br>A) −6 · **B) −2** · C) 2 · D) 12
- What is the value of x that satisfies the equation (x² + 5x)/(x − 1) = 6/(x − 1)?<br>**A) −6** · B) −1 · C) 1 · D) 6

**New questions**

1. A pump moves water at a constant rate to fill an empty 84-gallon tank. A newer pump moves 2 more gallons per minute and fills the same tank in 1 minute less. What is the rate of the older pump, in gallons per minute?<br>A) 7 · **B) 12** · C) 13 · D) 14
   - A) 7: Found the number of minutes it takes now, not the rate.
   - C) 13: Gave the rate halfway between the two rates.
   - D) 14: Dropped the sign of the negative solution, −14. That number is the faster rate, not the one asked for.
2. A pump moves water at a constant rate to fill an empty 360-gallon tank. A newer pump moves 6 more gallons per minute and fills the same tank in 2 minutes less. What is the rate of the older pump, in gallons per minute?<br>A) 10 · B) 12 · C) 24 · **D) 30**
   - A) 10: Found the number of minutes it takes at the faster rate.
   - B) 12: Found the number of minutes it takes now, not the rate.
   - C) 24: Subtracted 6 from the rate one extra time.
3. At its usual rate, a printing press takes a certain number of minutes to print 120 posters. If the press printed 20 more posters per minute, it would finish the job 1 minute sooner. What is the usual rate of the press, in posters per minute?<br>**A) 40** · B) 50 · C) 60 · D) 120
   - B) 50: Gave the rate halfway between the two rates.
   - C) 60: Dropped the sign of the negative solution, −60. That number is the faster rate, not the one asked for.
   - D) 120: Divided by the 1 minute saved, as if that were the whole time.
4. At its usual rate, a printing press takes a certain number of minutes to print 840 posters. If the press printed 5 more posters per minute, it would finish the job 4 minutes sooner. What is the usual rate of the press, in posters per minute?<br>A) 24 · B) 25 · **C) 30** · D) 35
   - A) 24: Found the number of minutes it takes at the faster rate.
   - B) 25: Subtracted 5 from the rate one extra time.
   - D) 35: Dropped the sign of the negative solution, −35. That number is the faster rate, not the one asked for.
5. A machine fills an order of 1500 bottles, working at a constant rate. If the machine filled 10 more bottles each minute, the order would take 5 fewer minutes to fill. What is the rate at which the machine fills the bottles, in bottles per minute?<br>A) 25 · B) 40 · **C) 50** · D) 55
   - A) 25: Found the number of minutes it takes at the faster rate.
   - B) 40: Subtracted 10 from the rate one extra time.
   - D) 55: Gave the rate halfway between the two rates.

**Worked solution for new question 1**

1. Let r be the rate asked for. Time is amount divided by rate, and the two times differ by 1. 84/r − 84/(r + 2) = 1
2. Multiply every term by both denominators. 84(r + 2) − 84r = r(r + 2)
3. Simplify and move everything to one side. r² + 2r − 168 = 0
4. Factor. A rate cannot be negative, so the solution −14 is rejected and r = 12. (r − 12)(r + 14) = 0

**Hints for new question 1**

1. Write the time at each rate as a fraction with 84 on top.
2. The two times differ by 1. Write that as an equation, then multiply to clear the denominators.

## 5.5 · Cost when only whole units are sold

**Level 5** (same as the current type). **Typical length:** 42 words, now 34.

**What makes it hard:** Adds a decision the current question lacks: which way to round, plus a fee or a part to subtract.

**Current questions**

- A rectangular room is 9 feet long and 12 feet wide. Carpet for the room costs $8 per square yard. How many dollars will it cost to carpet the entire floor of the room?<br>A) 20 · **B) 96** · C) 112 · D) 288
- A rectangular room is 24 feet long and 6 feet wide. Carpet for the room costs $3 per square yard. How many dollars will it cost to carpet the entire floor of the room?<br>**A) 48** · B) 60 · C) 144 · D) 432
- A rectangular room is 15 feet long and 9 feet wide. Carpet for the room costs $14 per square yard. How many dollars will it cost to carpet the entire floor of the room?<br>A) 29 · **B) 210** · C) 630 · D) 1890

**New questions**

1. A rectangular lot is 90 feet long and 40 feet wide. A rectangular building that is 30 feet long and 24 feet wide stands on the lot, and the rest of the lot will be planted with grass. Each bag of seed costs $25 and covers 500 square feet. What is the least possible cost, in dollars, of the seed?<br>A) 144 · **B) 150** · C) 175 · D) 225
   - A) 144: Paid for part of a bag. Only whole bags can be bought.
   - C) 175: Bought one more bag than needed after already rounding up.
   - D) 225: Added the area of the building instead of subtracting it.
2. A rectangular wall is 40 feet long and 8 feet high. The wall has one rectangular window that is 15 feet long and 5 feet high, and the rest of the wall will be painted. Each can of paint costs $14 and covers 50 square feet. What is the least possible cost, in dollars, of the paint?<br>**A) 70** · B) 84 · C) 98 · D) 112
   - B) 84: Bought one more can than needed after already rounding up.
   - C) 98: Forgot to subtract the window.
   - D) 112: Added the area of the window instead of subtracting it.
3. A rectangular room is 26 feet long and 16 feet wide. Carpet is sold only in whole square yards, at $7 per square yard, and installation costs $25. What is the least possible total cost, in dollars, to carpet the entire floor?<br>A) 322 · B) 329 · C) 347 · **D) 354**
   - A) 322: Rounded the square yards down and left out the installation.
   - B) 329: Found the cost of the carpet and left out the installation.
   - C) 347: Rounded down to 46 square yards, which does not cover the floor.
4. A rectangular room is 24 feet long and 10 feet wide. Carpet is sold only in whole square yards, at $10 per square yard, and installation costs $25. What is the least possible total cost, in dollars, to carpet the entire floor?<br>A) 260 · B) 270 · C) 285 · **D) 295**
   - A) 260: Rounded the square yards down and left out the installation.
   - B) 270: Found the cost of the carpet and left out the installation.
   - C) 285: Rounded down to 26 square yards, which does not cover the floor.
5. A rectangular lot is 80 feet long and 50 feet wide. A rectangular building that is 35 feet long and 30 feet wide stands on the lot, and the rest of the lot will be planted with grass. Each bag of seed costs $20 and covers 400 square feet. What is the least possible cost, in dollars, of the seed?<br>A) 140 · **B) 160** · C) 200 · D) 260
   - A) 140: Rounded down to 7 bags, which is not enough.
   - C) 200: Forgot to subtract the building.
   - D) 260: Added the area of the building instead of subtracting it.

**Worked solution for new question 1**

1. Subtract the area of the building from the whole area. 90 · 40 − 30 · 24 = 2880
2. More than 5 bags are needed, so 6 must be bought. 2880 ÷ 500 > 5
3. Multiply by the price of one bag. 6 · 25 = 150

**Hints for new question 1**

1. What area does the seed have to cover? It is not the whole rectangle.
2. You cannot buy part of a bag. Which way must you round?

## 5.5 · Fence with dividers

**Level 5** (same as the current type). **Typical length:** 54 words, now 33.

**What makes it hard:** The sides are not given. The student must get them from the area, then count every piece of fence.

**Current questions**

- A rectangular garden is 7 feet long and 10 feet wide. A walking path 3 feet wide surrounds the garden on all sides. What is the area, in square feet, of the path?<br>A) 60 · B) 102 · **C) 138** · D) 208
- A rectangular garden is 6 feet long and 8 feet wide. A walking path 3 feet wide surrounds the garden on all sides. What is the area, in square feet, of the path?<br>A) 51 · B) 84 · **C) 120** · D) 240
- A rectangular garden is 10 feet long and 4 feet wide. A walking path 4 feet wide surrounds the garden on all sides. What is the area, in square feet, of the path?<br>A) 72 · **B) 176** · C) 184 · D) 352

**New questions**

1. The length of a rectangular yard is four times its width, and the area of the yard is 1600 square feet. A fence will be built around the yard. Three more fences parallel to the width will divide the yard into four equal dog runs. How many feet of fencing are needed in all?<br>**A) 260** · B) 280 · C) 320 · D) 440
   - B) 280: Counted 4 inside fences, one for each part. It takes only 3 to make 4 parts.
   - C) 320: Counted each inside fence twice, once for the part on each side of it.
   - D) 440: Made the inside fences as long as the length, not the width.
2. The length of a rectangular yard is three times its width, and the area of the yard is 432 square feet. A fence will be built around the yard. One more fence parallel to the width will divide the yard into two equal dog runs. How many feet of fencing are needed in all?<br>A) 96 · **B) 108** · C) 120 · D) 132
   - A) 96: Found the fence around the outside and left out the inside fence.
   - C) 120: Counted 2 inside fences, one for each part. It takes only 1 to make 2 parts.
   - D) 132: Made the inside fence as long as the length, not the width.
3. The length of a rectangular parking lot is four times its width, and the area of the parking lot is 1600 square yards. A wall will be built around the parking lot. Two more walls parallel to the width will divide the parking lot into three equal sections. How many yards of wall are needed in all?<br>**A) 240** · B) 260 · C) 280 · D) 360
   - B) 260: Counted 3 inside walls, one for each part. It takes only 2 to make 3 parts.
   - C) 280: Counted each inside wall twice, once for the part on each side of it.
   - D) 360: Made the inside walls as long as the length, not the width.
4. The length of a rectangular parking lot is three times its width, and the area of the parking lot is 7500 square yards. A wall will be built around the parking lot. Three more walls parallel to the width will divide the parking lot into four equal sections. How many yards of wall are needed in all?<br>A) 350 · B) 400 · C) 450 · **D) 550**
   - A) 350: Counted each outside side once. A rectangle has two lengths and two widths.
   - B) 400: Found the wall around the outside and left out the inside walls.
   - C) 450: Left out the two outside walls along the width.
5. The length of a rectangular parking lot is twice its width, and the area of the parking lot is 3200 square yards. A wall will be built around the parking lot. One more wall parallel to the width will divide the parking lot into two equal sections. How many yards of wall are needed in all?<br>A) 160 · B) 200 · C) 240 · **D) 280**
   - A) 160: Counted each outside side once. A rectangle has two lengths and two widths.
   - B) 200: Left out the two outside walls along the width.
   - C) 240: Found the wall around the outside and left out the inside wall.

**Worked solution for new question 1**

1. Let w be the width. The length is 4w. 4w · w = 1600 → w² = 400
2. The width is 20 and the length is 80. w = 20, 4(20) = 80
3. Find the fence around the outside. 2(80) + 2(20) = 200
4. Add the 3 inside fences, each as long as the width. 200 + 3(20) = 260

**Hints for new question 1**

1. Draw the rectangle. Call the width w and write the length and the area with w.
2. Mark every fence on your drawing, inside and outside. How many of them are as long as the width?

## 4.4 · Two amounts growing at different speeds

**Level 5** (same as the current type). **Typical length:** 45 words, now 38.

**What makes it hard:** Combines two exponential models. The student must match the bases and then compare exponents.

**Current questions**

- The function f is defined by f(x) = a · b^x, where a and b are positive constants. If f(1) = 12 and f(3) = 108, what is the value of b?<br>A) 2 · **B) 3** · C) 4 · D) 12
- The function f is defined by f(x) = a · b^x, where a and b are positive constants. If f(1) = 16 and f(3) = 256, what is the value of b?<br>A) 3 · **B) 4** · C) 8 · D) 16
- The function f is defined by f(x) = a · b^x, where a and b are positive constants. If f(1) = 3 and f(3) = 27, what is the value of b?<br>A) 1 · B) 2 · **C) 3** · D) 9

**New questions**

1. Culture A starts with 40 bacteria, and its number of bacteria doubles every 3 hours. Culture B starts with 160 bacteria, and its number of bacteria doubles every 4 hours. After how many hours will the two cultures have the same number of bacteria?<br>A) 14 · **B) 24** · C) 28 · D) 48
   - A) 14: Added the two paces of 3 and 4 hours.
   - C) 28: Went one step of 4 hours too far.
   - D) 48: Used 4, how many times as large the second amount starts, in place of the exponent 2.
2. One video has 100 views today, and its number of views doubles every 4 days. A second video has 400 views today, and its number of views doubles every 6 days. In how many days will the two videos have the same number of views?<br>A) 20 · **B) 24** · C) 30 · D) 48
   - A) 20: Added the two paces of 4 and 6 days.
   - C) 30: Went one step of 6 days too far.
   - D) 48: Used 4, how many times as large the second amount starts, in place of the exponent 2.
3. One video has 100 views today, and its number of views triples every 4 days. A second video has 900 views today, and its number of views triples every 8 days. In how many days will the two videos have the same number of views?<br>A) 4 · B) 8 · **C) 16** · D) 32
   - A) 4: Found how many times the first amount triples, not the number of days.
   - B) 8: Found when the first amount reaches 900, but the second amount has grown by then.
   - D) 32: Multiplied 4 and 8 and ignored the starting amounts.
4. There are 200 fish in North Lake, and the number of fish doubles every 4 years. There are 400 fish in South Lake, and the number of fish doubles every 8 years. In how many years will the two lakes have the same number of fish?<br>**A) 8** · B) 12 · C) 16 · D) 32
   - B) 12: Added the two paces of 4 and 8 years.
   - C) 16: Used 2, how many times as large the second amount starts, in place of the exponent 1.
   - D) 32: Multiplied 4 and 8 and ignored the starting amounts.
5. There are 200 fish in North Lake, and the number of fish doubles every 2 years. There are 800 fish in South Lake, and the number of fish doubles every 6 years. In how many years will the two lakes have the same number of fish?<br>A) 3 · B) 4 · **C) 6** · D) 16
   - A) 3: Found how many times the first amount doubles, not the number of years.
   - B) 4: Found when the first amount reaches 800, but the second amount has grown by then.
   - D) 16: Added the two paces of 2 and 6 years.

**Worked solution for new question 1**

1. Write both amounts after t hours. The exponent counts how many times each one doubles. 40 · 2^(t/3) = 160 · 2^(t/4)
2. Write the larger start with the smaller one, so everything has base 2. 160 = 40 · 2²
3. The bases match, so the exponents must be equal. t/3 = 2 + t/4
4. Solve for t. Check: the first amount doubles 8 times and the second 6 times, and both reach 10240. t = 24

**Hints for new question 1**

1. How many times would 40 have to double to reach 160?
2. Make a table for both amounts, or write each one with the exponent t/pace and compare exponents.

## 3.6 · Match a volume or an area to a polynomial

**Level 5** (same as the current type). **Typical length:** 66 words, now 13 and 33.

**What makes it hard:** The student must write the product from a description before expanding and matching coefficients.

**Current questions**

- What is the coefficient of x³ in the expansion of (x − 4)⁵?<br>A) −640 · B) −20 · C) 10 · **D) 160**
- What is the coefficient of x³ in the expansion of (x + 2)⁷?<br>A) 35 · B) 280 · **C) 560** · D) 672
- If (ax + b)² = x² + 10x + 25 for all values of x, where a and b are constants and a > 0, what is the value of a + b?<br>A) 5 · **B) 6** · C) 10 · D) 26
- If (ax + b)² = 25x² + 40x + 16 for all values of x, where a and b are constants and a > 0, what is the value of a + b?<br>**A) 9** · B) 20 · C) 40 · D) 41

**New questions**

1. A rectangular sheet of cardboard is 16 inches long and 11 inches wide. A square with sides x inches long is cut from each corner, and the sides are folded up to make a box with no top. The volume of the box, in cubic inches, is ax³ + bx² + cx, where a, b and c are constants. What is the value of a + b + c?<br>A) 122 · **B) 126** · C) 150 · D) 180
   - A) 122: Left out a, the coefficient of x³.
   - C) 150: Took x off each side once. A square is cut from both ends, so each side loses 2x.
   - D) 180: Multiplied only the first terms and the last terms, so the x² term is missing.
2. A rectangular sheet of cardboard is 24 inches long and 13 inches wide. A square with sides x inches long is cut from each corner, and the sides are folded up to make a box with no top. The volume of the box, in cubic inches, is ax³ + bx² + cx, where a, b and c are constants. What is the value of a + b + c?<br>A) 238 · **B) 242** · C) 264 · D) 316
   - A) 238: Left out a, the coefficient of x³.
   - C) 264: Took 2x off the length but only x off the width.
   - D) 316: Multiplied only the first terms and the last terms, so the x² term is missing.
3. A rectangular photograph is 19 inches long and 10 inches wide. A frame that is x inches wide surrounds the photograph on all four sides. For all positive values of x, the area of the frame alone, in square inches, is ax² + bx, where a and b are constants. What is the value of a + b?<br>A) 33 · B) 50 · C) 58 · **D) 62**
   - A) 33: Counted the frame along only one length and one width.
   - B) 50: Added 2x to the length but only x to the width.
   - C) 58: Left out a, which comes from the four corners.
4. A rectangular photograph is 23 inches long and 18 inches wide. A frame that is x inches wide surrounds the photograph on all four sides. For all positive values of x, the area of the frame alone, in square inches, is ax² + bx, where a and b are constants. What is the value of a + b?<br>A) 45 · B) 66 · C) 82 · **D) 86**
   - A) 45: Counted the frame along only one length and one width.
   - B) 66: Added 2x to the length but only x to the width.
   - C) 82: Left out a, which comes from the four corners.
5. A rectangular sheet of metal is 17 inches long and 9 inches wide. A square with sides x inches long is cut from each corner, and the sides are folded up to make a tray. The volume of the tray, in cubic inches, is ax³ + bx² + cx, where a, b and c are constants. What is the value of a + b + c?<br>**A) 105** · B) 120 · C) 128 · D) 209
   - B) 120: Took 2x off the length but only x off the width.
   - C) 128: Took x off each side once. A square is cut from both ends, so each side loses 2x.
   - D) 209: Lost the negative sign on the x² term.

**Worked solution for new question 1**

1. The height is x. The length and the width each lose x at both ends. V = x(16 − 2x)(11 − 2x)
2. Expand and match the coefficients. V = 4x³ − 54x² + 176x
3. Add the coefficients. Shortcut: put x = 1 into the first line to get (14)(9). 4 + (−54) + 176 = 126

**Hints for new question 1**

1. Sketch the sheet with a square missing from each corner. How long is the bottom of the box after the cuts?
2. Write the volume as height times length times width, then expand. Or ask what value of x turns ax³ + bx² + cx into a + b + c.

## 3.3 · Parabola from two equal heights

**Level 6** (same as the current type). **Typical length:** 58 words, now 34.

**What makes it hard:** The vertex is not given. The student must see that equal heights put it halfway between, then find a.

**Current questions**

- In the standard (x, y) coordinate plane, the vertex of the parabola y = x² − 8x + k lies on the line y = -x + 7. What is the value of k?<br>A) −13 · **B) 19** · C) 35 · D) 63
- In the standard (x, y) coordinate plane, the vertex of the parabola y = x² − 8x + k lies on the line y = -x + 2. What is the value of k?<br>**A) 14** · B) 18 · C) 30 · D) 58
- In the standard (x, y) coordinate plane, the vertex of the parabola y = x² + 4x + k lies on the line y = −2x − 3. What is the value of k?<br>A) −3 · **B) 5** · C) 9 · D) 21

**New questions**

1. A cable between two towers hangs in the shape of a parabola. The cable is 35 feet above the road at the points that are 30 feet and 70 feet, measured horizontally, from the left tower. The least height of the cable is 19 feet. What is the height, in feet, of the cable at the left tower?<br>A) 59 · **B) 119** · C) 135 · D) 215
   - A) 59: Used a straight line from the vertex. A parabola does not change at a constant rate.
   - C) 135: Added to 35, the height at the given points, instead of the height at the vertex.
   - D) 215: Used 70 feet, the farther point, as the distance to the vertex.
2. A cable between two towers hangs in the shape of a parabola. The cable is 13 feet above the road at the points that are 25 feet and 35 feet, measured horizontally, from the left tower. The least height of the cable is 12 feet. What is the height, in feet, of the cable at the left tower?<br>A) 13 · B) 14 · C) 36 · **D) 48**
   - A) 13: Gave the height at the two matching points, not the height at the start.
   - B) 14: Took the same change in height a second time, as if the curve were a line.
   - C) 36: Found how far the height is from the least height and stopped.
3. A ball is thrown, and its path is a parabola. The ball is 19 feet above the ground when it is 2 feet and again when it is 18 feet, measured horizontally, from the thrower. The greatest height of the ball is 35 feet. What is the height, in feet, from which the ball is thrown?<br>A) 3 · **B) 10** · C) 15 · D) 18
   - A) 3: Took the same change in height a second time, as if the curve were a line.
   - C) 15: Used a straight line from the vertex. A parabola does not change at a constant rate.
   - D) 18: Measured from the point 2 feet out instead of from the vertex.
4. A ball is thrown, and its path is a parabola. The ball is 33 feet above the ground when it is 8 feet and again when it is 12 feet, measured horizontally, from the thrower. The greatest height of the ball is 34 feet. What is the height, in feet, from which the ball is thrown?<br>**A) 9** · B) 17 · C) 32 · D) 33
   - B) 17: Measured from the point 8 feet out instead of from the vertex.
   - C) 32: Took the same change in height a second time, as if the curve were a line.
   - D) 33: Gave the height at the two matching points, not the height at the start.
5. A cable between two towers hangs in the shape of a parabola. The cable is 7 feet above the road at the points that are 15 feet and 25 feet, measured horizontally, from the left tower. The least height of the cable is 6 feet. What is the height, in feet, of the cable at the left tower?<br>A) 7 · B) 8 · **C) 22** · D) 23
   - A) 7: Gave the height at the two matching points, not the height at the start.
   - B) 8: Took the same change in height a second time, as if the curve were a line.
   - D) 23: Added to 7, the height at the given points, instead of the height at the vertex.

**Worked solution for new question 1**

1. The heights match, so the vertex is halfway between, 50 feet from the start. Its height is 19. (30 + 70)/2 = 50
2. Use vertex form with one of the given points. 35 = a(30 − 50)² + 19
3. Solve for a. a = (35 − 19)/400 = 1/25
4. At the start, the height is 100 feet above the vertex. (1/25)(0 − 50)² = 100
5. Add this to the height of the vertex. 19 + 100 = 119

**Hints for new question 1**

1. The two given points are at the same height. Where must the vertex be?
2. Write y = a(x − 50)² + 19 and use one given point to find a. What is x at the start?

## 3.4 · Graph that touches the axis once and crosses it once

**Level 6** (same as the current type). **Typical length:** 51 words, now 33.

**What makes it hard:** The student must turn “touches” into a squared factor, then use the y-intercept to find the number in front.

**Current questions**

- The polynomial x³ + ax² + bx + 18, where a and b are constants, has x + 3 and x − 2 as factors. What is the value of a + b?<br>**A) −11** · B) −9 · C) 1 · D) 7
- The polynomial x³ + ax² + bx + 60, where a and b are constants, has x − 4 and x + 3 as factors. What is the value of a + b?<br>**A) −13** · B) −7 · C) 1 · D) 47
- The polynomial x³ + ax² + bx − 24, where a and b are constants, has x + 4 and x − 2 as factors. What is the value of a + b?<br>A) −15 · **B) 3** · C) 5 · D) 7

**New questions**

1. The function f is a polynomial function of degree 3. In the standard (x, y) coordinate plane, the graph of y = f(x) touches the x-axis at (−4, 0) without crossing it, crosses the x-axis at (−1, 0), and crosses the y-axis at (0, −48). What is the value of f(−2)?<br>A) −24 · B) −4 · **C) 12** · D) 24
   - A) −24: Squared x + 1, the factor where the graph crosses, instead of x + 4.
   - B) −4: Left out the constant in front and never used the y-intercept.
   - D) 24: Used the factor x + 4 only once. A graph that touches the axis without crossing it needs a squared factor.
2. The function f is a polynomial function of degree 3. In the standard (x, y) coordinate plane, the graph of y = f(x) touches the x-axis at (5, 0) without crossing it, crosses the x-axis at (−1, 0), and crosses the y-axis at (0, 75). What is the value of f(4)?<br>A) −15 · B) 5 · **C) 15** · D) 75
   - A) −15: Lost a negative sign when solving for the constant in front.
   - B) 5: Left out the constant in front and never used the y-intercept.
   - D) 75: Used the factor x − 5 only once. A graph that touches the axis without crossing it needs a squared factor.
3. The function f is a polynomial function of degree 3. In the standard (x, y) coordinate plane, the graph of y = f(x) touches the x-axis at (2, 0) without crossing it, crosses the x-axis at (3, 0), and crosses the y-axis at (0, −24). What is the value of f(5)?<br>A) −24 · B) 16 · C) 18 · **D) 36**
   - A) −24: Used the factor x − 2 only once. A graph that touches the axis without crossing it needs a squared factor.
   - B) 16: Squared x − 3, the factor where the graph crosses, instead of x − 2.
   - C) 18: Left out the constant in front and never used the y-intercept.
4. The function f is a polynomial function of degree 3. In the standard (x, y) coordinate plane, the graph of y = f(x) touches the x-axis at (−2, 0) without crossing it, crosses the x-axis at (−1, 0), and crosses the y-axis at (0, 8). What is the value of f(2)?<br>A) −96 · B) 0 · C) 48 · **D) 96**
   - A) −96: Lost a negative sign when solving for the constant in front.
   - B) 0: Used the wrong sign in both factors.
   - C) 48: Left out the constant in front and never used the y-intercept.
5. The function f is a polynomial function of degree 3. In the standard (x, y) coordinate plane, the graph of y = f(x) touches the x-axis at (3, 0) without crossing it, crosses the x-axis at (−2, 0), and crosses the y-axis at (0, −36). What is the value of f(4)?<br>**A) −12** · B) 6 · C) 12 · D) 36
   - B) 6: Left out the constant in front and never used the y-intercept.
   - C) 12: Lost a negative sign when solving for the constant in front.
   - D) 36: Used the factor x − 3 only once. A graph that touches the axis without crossing it needs a squared factor.

**Worked solution for new question 1**

1. The graph touches without crossing where a factor is squared. The degree is 3, so there is one more factor. f(x) = a(x + 4)²(x + 1)
2. Use the y-intercept: put in x = 0. −48 = a(4)²(1) = 16a
3. Divide by 16. a = −3
4. Put x = −2 into f(x) = −3(x + 4)²(x + 1). The factors are 2 and −1. −3(2)²(−1) = 12

**Hints for new question 1**

1. What does a factor look like when the graph touches the x-axis but does not cross it?
2. Write f(x) = a(…)²(…) and use the point (0, −48) to find a.

## 1.2 · Leftovers with a hidden pattern

**Level 7** (same as the current type). **Typical length:** 55 words, now 23.

**What makes it hard:** Every group comes up short by the same amount. Seeing that turns three conditions into one multiple.

**Current questions**

- How many positive integers less than 150 are multiples of 10 or multiples of 15, but not multiples of both 10 and 15?<br>A) 4 · B) 10 · C) 14 · **D) 15**
- How many positive integers less than 140 are multiples of 9 or multiples of 12, but not multiples of both 9 and 12?<br>A) 3 · B) 12 · **C) 20** · D) 23
- How many positive integers less than 90 are multiples of 4 or multiples of 10, but not multiples of both 4 and 10?<br>A) 18 · **B) 22** · C) 26 · D) 30

**New questions**

1. A band room has more than 150 but fewer than 200 chairs. When the chairs are put in rows of 5, 2 are left over; in rows of 6, 3 are left over; and in rows of 9, 6 are left over. How many chairs are left over when they are put in rows of 13?<br>A) 1 · B) 5 · **C) 8** · D) 9
   - A) 1: Added 3 to the common multiple instead of subtracting.
   - B) 5: Found how many more chairs would complete the last group.
   - D) 9: Used 87, which fits the leftovers but is outside the range given.
2. A jar holds more than 250 but fewer than 300 beads. When the beads are put in groups of 4, 2 are left over; in groups of 5, 3 are left over; and in groups of 6, 4 are left over. How many beads are left over when they are put in groups of 7?<br>A) 1 · **B) 4** · C) 5 · D) 6
   - A) 1: Added 2 to the common multiple instead of subtracting.
   - C) 5: Assumed that a group of 7 would also come up 2 short.
   - D) 6: Used 300, a multiple of all three group sizes, and forgot to take away the 2 that are missing.
3. A jar holds more than 150 but fewer than 200 beads. When the beads are put in groups of 4, 2 are left over; in groups of 5, 3 are left over; and in groups of 6, 4 are left over. How many beads are left over when they are put in groups of 7?<br>**A) 3** · B) 4 · C) 5 · D) 6
   - B) 4: Found how many more beads would complete the last group.
   - C) 5: Used 180, a multiple of all three group sizes, and forgot to take away the 2 that are missing.
   - D) 6: Used 118, which fits the leftovers but is outside the range given.
4. A bakery has more than 250 but fewer than 300 rolls. When the rolls are packed in bags of 5, 4 are left over; in bags of 6, 5 are left over; and in bags of 9, 8 are left over. How many rolls are left over when they are packed in bags of 11?<br>A) 3 · **B) 5** · C) 6 · D) 10
   - A) 3: Used 179, which fits the leftovers but is outside the range given.
   - C) 6: Used 270, a multiple of all three group sizes, and forgot to take away the 1 that is missing.
   - D) 10: Assumed that a group of 11 would also come up 1 short.
5. A bakery has more than 200 but fewer than 250 rolls. When the rolls are packed in bags of 4, 2 are left over; in bags of 5, 3 are left over; and in bags of 6, 4 are left over. How many rolls are left over when they are packed in bags of 11?<br>A) 2 · B) 4 · **C) 7** · D) 9
   - A) 2: Used 178, which fits the leftovers but is outside the range given.
   - B) 4: Found how many more rolls would complete the last group.
   - D) 9: Used 240, a multiple of all three group sizes, and forgot to take away the 2 that are missing.

**Worked solution for new question 1**

1. Each time, the last group is 3 short. So 3 more would make a multiple of all three sizes. 5 − 2 = 3, 6 − 3 = 3, 9 − 6 = 3
2. Find the least common multiple of the three sizes. lcm(5, 6, 9) = 90
3. This is the only number of this kind between 150 and 200. 2(90) − 3 = 177
4. Divide by 13. The remainder is the number left over. 177 = 13(13) + 8

**Hints for new question 1**

1. Compare each leftover with the size of its group. How many more would fill the last group each time?
2. Add that number and you have a multiple of 5, 6 and 9. Which one fits the range?

## 2.5 · Two totals meet, one rising and one falling

**Level 7** (same as the current type). **Typical length:** 55 words, now 31.

**What makes it hard:** The totals match when first plus last is equal, not on the day the daily amounts match.

**Current questions**

- The sum of the first 5 terms of an arithmetic sequence is 125, and the sum of the first 10 terms is 400. What is the first term of the sequence?<br>A) −5 · B) 1 · C) 7 · **D) 13**
- The sum of the first 3 terms of an arithmetic sequence is 15, and the sum of the first 6 terms is 84. What is the first term of the sequence?<br>A) −13 · B) −7 · **C) −1** · D) 23
- The sum of the first 3 terms of an arithmetic sequence is 9, and the sum of the first 6 terms is 54. What is the first term of the sequence?<br>**A) −1** · B) 3 · C) 9 · D) 15

**New questions**

1. Two friends start the same long book. Carla reads 18 pages the first day and 2 more pages each day than the day before. Omar reads 34 pages the first day and 6 fewer pages each day than the day before. After how many days will they have read the same total number of pages?<br>**A) 5** · B) 6 · C) 9 · D) 17
   - B) 6: Counted one day too many.
   - C) 9: Subtracted the two changes. One amount rises and the other falls, so the gap closes by their sum.
   - D) 17: Used the increase and ignored the decrease.
2. Ana saves $22 the first week and $3 more each week than the week before. Ben saves $34 the first week and $3 less each week than the week before. After how many weeks will Ana and Ben have saved the same total amount?<br>A) 2 · B) 3 · C) 4 · **D) 5**
   - A) 2: Divided the gap on the first week by how fast it closes and stopped.
   - B) 3: Found the week when the two weekly amounts match, not when the totals match.
   - C) 4: Counted the changes between the first week and the last, which is one fewer than the number of weeks.
3. Two friends start the same long book. Carla reads 23 pages the first day and 3 more pages each day than the day before. Omar reads 44 pages the first day and 3 fewer pages each day than the day before. After how many days will they have read the same total number of pages?<br>A) 7 · **B) 8** · C) 9 · D) 15
   - A) 7: Counted the changes between the first day and the last, which is one fewer than the number of days.
   - C) 9: Counted one day too many.
   - D) 15: Used the increase and ignored the decrease.
4. Ana saves $12 the first week and $3 more each week than the week before. Ben saves $48 the first week and $3 less each week than the week before. After how many weeks will Ana and Ben have saved the same total amount?<br>A) 12 · **B) 13** · C) 14 · D) 25
   - A) 12: Counted the changes between the first week and the last, which is one fewer than the number of weeks.
   - C) 14: Counted one week too many.
   - D) 25: Used the increase and ignored the decrease.
5. Two crews are laying bricks. The first crew lays 260 bricks on day 1 and 40 more bricks each day than the day before. The second crew lays 750 bricks on day 1 and 30 fewer bricks each day than the day before. After how many days will the crews have laid the same total number of bricks?<br>A) 7 · B) 8 · **C) 15** · D) 16
   - A) 7: Divided the gap on the first day by how fast it closes and stopped.
   - B) 8: Found the day when the two daily amounts match, not when the totals match.
   - D) 16: Counted one day too many.

**Worked solution for new question 1**

1. Both totals cover the same number of days, n. So they are equal when first plus last is the same for both. total = n · (first + last)/2
2. Write first plus last for each. There are n − 1 changes in n days. 18 + [18 + 2(n − 1)] = 34 + [34 − 6(n − 1)]
3. Collect the terms with n − 1 on one side. 8(n − 1) = 32
4. Divide, then add 1. Check: both totals are 110. n = 5

**Hints for new question 1**

1. When the totals match, one side is ahead at the end and the other was ahead at the start. Will the amounts for that last day be equal?
2. The total for n days is n times the average of the first and last amounts. What must be true if the totals and n are the same?
