# Sample level 6 and 7 ACT questions

**Status:** approved by the owner and built into the course on 2026-12-23, in `courses/act-math/generators/hard.ts`. The samples below are the approved drafts.
**Date:** 2026-12-23. **Covers:** 11 new question types: 7 at level 6 and 4 at level 7, with five samples of each.

Every answer was worked out two ways by a script, and the two agreed. The levels are my judgment, like the ratings.

**As built:** each type has 60 or more different questions, with the correct answer spread across A to D. All are text only; no figures were added.

## Level 6 · U3.S4 · two known factors

**Why it's hard:** Must find the hidden third factor before anything can be matched.

1. The polynomial x³ + ax² + bx + 20, where a and b are constants, has x - 4 and x - 5 as factors. What is the value of a + b?
   - Choices: 3 · 8 · 11 · 19
   - **Answer: 3**
2. The polynomial x³ + ax² + bx + 24, where a and b are constants, has x + 3 and x + 4 as factors. What is the value of a + b?
   - Choices: 9 · 17 · 26 · 35
   - **Answer: 35**
3. The polynomial x³ + ax² + bx - 6, where a and b are constants, has x + 2 and x - 1 as factors. What is the value of a + b?
   - Choices: 1 · 3 · 4 · 5
   - **Answer: 5**
4. The polynomial x³ + ax² + bx - 15, where a and b are constants, has x - 3 and x - 1 as factors. What is the value of a + b?
   - Choices: 9 · 14 · 23 · 32
   - **Answer: 14**
5. The polynomial x³ + ax² + bx - 40, where a and b are constants, has x - 5 and x - 2 as factors. What is the value of a + b?
   - Choices: 11 · 27 · 38 · 49
   - **Answer: 27**

**Worked solution for question 1**

- The three zeros multiply to -20, so the third zero is -20 ÷ (4 · 5) = -1.
- Expand (x - 4)(x - 5)(x + 1): a = -8 and b = 11.
- Add: -8 + (11) = 3.

**Mistake behind each wrong choice in question 1**

- 8: Stopped at a
- 11: Stopped at b
- 19: Subtracted b from a, or a from b

## Level 6 · U6.S1 · partly filled cone

**Why it's hard:** Must see a similar cone inside, then cube the ratio.

1. A water tank has the shape of a right circular cone with its point at the bottom. The tank holds 250 cubic feet of water when it is full. Water is poured in until the depth of the water is 2/5 of the height of the tank. How many cubic feet of water are in the tank?
   - Choices: 16 · 40 · 100 · 234
   - **Answer: 16**
2. A water tank has the shape of a right circular cone with its point at the bottom. The tank holds 125 cubic feet of water when it is full. Water is poured in until the depth of the water is 2/5 of the height of the tank. How many cubic feet of water are in the tank?
   - Choices: 8 · 20 · 50 · 117
   - **Answer: 8**
3. A water tank has the shape of a right circular cone with its point at the bottom. The tank holds 375 cubic feet of water when it is full. Water is poured in until the depth of the water is 3/5 of the height of the tank. How many cubic feet of water are in the tank?
   - Choices: 81 · 135 · 225 · 294
   - **Answer: 81**
4. A water tank has the shape of a right circular cone with its point at the bottom. The tank holds 500 cubic feet of water when it is full. Water is poured in until the depth of the water is 3/5 of the height of the tank. How many cubic feet of water are in the tank?
   - Choices: 108 · 180 · 300 · 392
   - **Answer: 108**
5. A water tank has the shape of a right circular cone with its point at the bottom. The tank holds 270 cubic feet of water when it is full. Water is poured in until the depth of the water is 2/3 of the height of the tank. How many cubic feet of water are in the tank?
   - Choices: 80 · 120 · 180 · 190
   - **Answer: 80**

**Worked solution for question 1**

- The water forms a smaller cone similar to the tank.
- Volumes of similar solids scale by the cube of the ratio: (2/5)³ = 8/125.
- 250 · 8/125 = 16.

**Mistake behind each wrong choice in question 1**

- 40: Squared the ratio instead of cubing it
- 100: Used the depth ratio itself
- 234: Found the empty part

## Level 6 · U2.S2 · line and axes triangle

**Why it's hard:** Turns one point and a slope into two intercepts, then an area.

1. In the standard (x, y) coordinate plane, a line with slope -3 passes through the point (1, 9). What is the area, in square coordinate units, of the triangle enclosed by the line, the x-axis and the y-axis?
   - Choices: 9/2 · 16 · 24 · 48
   - **Answer: 24**
2. In the standard (x, y) coordinate plane, a line with slope -4/3 passes through the point (3, 8). What is the area, in square coordinate units, of the triangle enclosed by the line, the x-axis and the y-axis?
   - Choices: 12 · 21 · 54 · 108
   - **Answer: 54**
3. In the standard (x, y) coordinate plane, a line with slope -2/3 passes through the point (6, 2). What is the area, in square coordinate units, of the triangle enclosed by the line, the x-axis and the y-axis?
   - Choices: 6 · 15 · 27 · 54
   - **Answer: 27**
4. In the standard (x, y) coordinate plane, a line with slope -1/2 passes through the point (2, 4). What is the area, in square coordinate units, of the triangle enclosed by the line, the x-axis and the y-axis?
   - Choices: 4 · 15 · 25 · 50
   - **Answer: 25**
5. In the standard (x, y) coordinate plane, a line with slope -3/4 passes through the point (4, 9). What is the area, in square coordinate units, of the triangle enclosed by the line, the x-axis and the y-axis?
   - Choices: 18 · 28 · 96 · 192
   - **Answer: 96**

**Worked solution for question 1**

- Find the y-intercept: 9 + (3/1)(1) = 12.
- Find the x-intercept: 12 ÷ (3/1) = 4.
- Area = ½ · 4 · 12 = 24.

**Mistake behind each wrong choice in question 1**

- 9/2: Used the given point as the legs
- 16: Added the intercepts
- 48: Forgot the one half

## Level 6 · U1.S5 · keep the area the same

**Why it's hard:** No side is given, and the two percents are not equal.

1. The length of a rectangle is increased by 400%. The width is then decreased so that the area of the rectangle is the same as it was originally. What is the percent decrease in the width?
   - Choices: 20% · 80% · 200% · 400%
   - **Answer: 80%**
2. The length of a rectangle is increased by 300%. The width is then decreased so that the area of the rectangle is the same as it was originally. What is the percent decrease in the width?
   - Choices: 25% · 75% · 150% · 300%
   - **Answer: 75%**
3. The length of a rectangle is increased by 150%. The width is then decreased so that the area of the rectangle is the same as it was originally. What is the percent decrease in the width?
   - Choices: 40% · 60% · 75% · 150%
   - **Answer: 60%**
4. The length of a rectangle is increased by 900%. The width is then decreased so that the area of the rectangle is the same as it was originally. What is the percent decrease in the width?
   - Choices: 10% · 90% · 450% · 900%
   - **Answer: 90%**
5. The length of a rectangle is increased by 25%. The width is then decreased so that the area of the rectangle is the same as it was originally. What is the percent decrease in the width?
   - Choices: 12.5% · 20% · 25% · 80%
   - **Answer: 20%**

**Worked solution for question 1**

- The length is multiplied by 5 (as a fraction or decimal).
- To keep the area, the width must be multiplied by 100/500 = 20%.
- The decrease is 100% - 20% = 80%.

**Mistake behind each wrong choice in question 1**

- 20%: Found the percent of the width that remains
- 200%: Split the percent in half
- 400%: Assumed the two percents match

## Level 6 · U7.S4 · reverse the condition

**Why it's hard:** The needed total is never stated and must be built from two groups.

1. At a certain gym, 20% of the members take classes. Of the members who take classes, 80% also use the pool. Of the members who do not take classes, 20% use the pool. One member who uses the pool will be selected at random. What is the probability that the selected member takes classes?
   - Choices: 4/25 · 1/5 · 1/2 · 4/5
   - **Answer: 1/2**
2. At a certain gym, 50% of the members take classes. Of the members who take classes, 70% also use the pool. Of the members who do not take classes, 25% use the pool. One member who uses the pool will be selected at random. What is the probability that the selected member takes classes?
   - Choices: 7/20 · 1/2 · 7/10 · 14/19
   - **Answer: 14/19**
3. At a certain gym, 20% of the members take classes. Of the members who take classes, 50% also use the pool. Of the members who do not take classes, 10% use the pool. One member who uses the pool will be selected at random. What is the probability that the selected member takes classes?
   - Choices: 1/10 · 1/5 · 1/2 · 5/9
   - **Answer: 5/9**
4. At a certain gym, 40% of the members take classes. Of the members who take classes, 30% also use the pool. Of the members who do not take classes, 10% use the pool. One member who uses the pool will be selected at random. What is the probability that the selected member takes classes?
   - Choices: 3/25 · 3/10 · 2/5 · 2/3
   - **Answer: 2/3**
5. At a certain gym, 25% of the members take classes. Of the members who take classes, 60% also use the pool. Of the members who do not take classes, 30% use the pool. One member who uses the pool will be selected at random. What is the probability that the selected member takes classes?
   - Choices: 3/20 · 1/4 · 2/5 · 3/5
   - **Answer: 2/5**

**Worked solution for question 1**

- Suppose the gym has 100 members. Members who take classes and use the pool: 20 · 80% = 16.
- Members who use the pool but take no classes: 80 · 20% = 16.
- 16 ÷ (16 + 16) = 1/2.

**Mistake behind each wrong choice in question 1**

- 4/25: Used all members as the total
- 1/5: Ignored the pool information
- 4/5: Reversed the condition

## Level 6 · U5.S4 · rectangle inside a circle

**Why it's hard:** Must see that the diagonal is the diameter; nothing in the question says so.

1. A rectangle with a length of 8 inches and a width of 6 inches is inscribed in a circle. What is the area, in square inches, of the region that is inside the circle but outside the rectangle?
   - Choices: 10π - 48 · 25π - 48 · 16π - 48 · 100π - 48
   - **Answer: 25π - 48**
2. A rectangle with a length of 16 inches and a width of 12 inches is inscribed in a circle. What is the area, in square inches, of the region that is inside the circle but outside the rectangle?
   - Choices: 20π - 192 · 100π - 192 · 64π - 192 · 400π - 192
   - **Answer: 100π - 192**
3. A rectangle with a length of 24 inches and a width of 10 inches is inscribed in a circle. What is the area, in square inches, of the region that is inside the circle but outside the rectangle?
   - Choices: 26π - 240 · 169π - 240 · 144π - 240 · 676π - 240
   - **Answer: 169π - 240**
4. A rectangle with a length of 30 inches and a width of 16 inches is inscribed in a circle. What is the area, in square inches, of the region that is inside the circle but outside the rectangle?
   - Choices: 34π - 480 · 289π - 480 · 225π - 480 · 1156π - 480
   - **Answer: 289π - 480**
5. A rectangle with a length of 24 inches and a width of 18 inches is inscribed in a circle. What is the area, in square inches, of the region that is inside the circle but outside the rectangle?
   - Choices: 30π - 432 · 225π - 432 · 144π - 432 · 900π - 432
   - **Answer: 225π - 432**

**Worked solution for question 1**

- The rectangle's diagonal is a diameter of the circle: √(6² + 8²) = 10.
- The radius is 5, so the circle's area is 25π.
- Subtract the rectangle: 25π - 48.

**Mistake behind each wrong choice in question 1**

- 10π - 48: Used the circumference
- 16π - 48: Used the length as the diameter
- 100π - 48: Used the diameter as the radius

## Level 6 · U3.S3 · vertex on a line

**Why it's hard:** Joins a parabola and a line; neither one gives k alone.

1. In the standard (x, y) coordinate plane, the vertex of the parabola y = x² - 14x + k lies on the line y = 2x - 4. What is the value of k?
   - Choices: 10 · 39 · 49 · 59
   - **Answer: 59**
2. In the standard (x, y) coordinate plane, the vertex of the parabola y = x² - 6x + k lies on the line y = 3x - 1. What is the value of k?
   - Choices: 1 · 8 · 9 · 17
   - **Answer: 17**
3. In the standard (x, y) coordinate plane, the vertex of the parabola y = x² - 14x + k lies on the line y = 3x - 5. What is the value of k?
   - Choices: 16 · 33 · 49 · 65
   - **Answer: 65**
4. In the standard (x, y) coordinate plane, the vertex of the parabola y = x² - 12x + k lies on the line y = x + 3. What is the value of k?
   - Choices: 9 · 27 · 36 · 45
   - **Answer: 45**
5. In the standard (x, y) coordinate plane, the vertex of the parabola y = x² - 4x + k lies on the line y = x + 9. What is the value of k?
   - Choices: 4 · 7 · 11 · 15
   - **Answer: 15**

**Worked solution for question 1**

- The vertex has x-coordinate 14 ÷ 2 = 7.
- The vertex is on the line, so its y-coordinate is 10.
- 10 = 7² - 14(7) + k, so k = 10 + 49 = 59.

**Mistake behind each wrong choice in question 1**

- 10: Stopped at the y-coordinate of the vertex
- 39: Subtracted instead of adding
- 49: Completed the square but ignored the line

## Level 7 · U1.S2 · one or the other, not both

**Why it's hard:** Constraint reasoning: the overlap must come out twice, using the least common multiple.

1. How many positive integers less than 120 are multiples of 9 or multiples of 12, but not multiples of both 9 and 12?
   - Choices: 3 · 16 · 19 · 22
   - **Answer: 16**
2. How many positive integers less than 120 are multiples of 6 or multiples of 9, but not multiples of both 6 and 9?
   - Choices: 6 · 20 · 26 · 32
   - **Answer: 20**
3. How many positive integers less than 100 are multiples of 8 or multiples of 12, but not multiples of both 8 and 12?
   - Choices: 4 · 12 · 16 · 20
   - **Answer: 12**
4. How many positive integers less than 200 are multiples of 6 or multiples of 9, but not multiples of both 6 and 9?
   - Choices: 11 · 33 · 44 · 55
   - **Answer: 33**
5. How many positive integers less than 120 are multiples of 4 or multiples of 10, but not multiples of both 4 and 10?
   - Choices: 5 · 30 · 35 · 40
   - **Answer: 30**

**Worked solution for question 1**

- Below 120 there are 13 multiples of 9 and 9 multiples of 12.
- Numbers that are multiples of both are multiples of 36: there are 3.
- Each of those was counted twice, and none belongs: 13 + 9 - 2(3) = 16.

**Mistake behind each wrong choice in question 1**

- 3: Counted only multiples of both
- 19: Removed the overlap once instead of twice
- 22: Did not remove the overlap

## Level 7 · U2.S5 · two sums

**Why it's hard:** Hidden structure: a sum of an odd number of terms gives the middle term.

1. The sum of the first 9 terms of an arithmetic sequence is 333, and the sum of the first 18 terms is 1233. What is the first term of the sequence?
   - Choices: 7 · 9 · 16 · 37
   - **Answer: 9**
2. The sum of the first 7 terms of an arithmetic sequence is 161, and the sum of the first 14 terms is 518. What is the first term of the sequence?
   - Choices: 4 · 11 · 15 · 23
   - **Answer: 11**
3. The sum of the first 5 terms of an arithmetic sequence is 100, and the sum of the first 10 terms is 325. What is the first term of the sequence?
   - Choices: 5 · 10 · 15 · 20
   - **Answer: 10**
4. The sum of the first 7 terms of an arithmetic sequence is 126, and the sum of the first 14 terms is 448. What is the first term of the sequence?
   - Choices: 4 · 6 · 10 · 18
   - **Answer: 6**
5. The sum of the first 5 terms of an arithmetic sequence is 100, and the sum of the first 10 terms is 300. What is the first term of the sequence?
   - Choices: 4 · 12 · 16 · 20
   - **Answer: 12**

**Worked solution for question 1**

- The middle term of the first 9 is their average: 333 ÷ 9 = 37.
- The next 9 terms add to 1233 - 333 = 900, so their middle term is 100.
- Those middle terms are 9 places apart, so the common difference is (100 - 37) ÷ 9 = 7.
- Go back 4 terms: 37 - 4(7) = 9.

**Mistake behind each wrong choice in question 1**

- 7: Found the common difference
- 16: Found the second term
- 37: Found the middle term of the first 9

## Level 7 · U4.S1 · opposite inputs

**Why it's hard:** a and b can never be found, so the student must see the sign pattern.

1. The function f is defined by f(x) = ax³ + bx + 11, where a and b are constants. If f(3) = -6, what is the value of f(-3)?
   - Choices: 6 · 17 · 28 · 39
   - **Answer: 28**
2. The function f is defined by f(x) = ax³ + bx + 5, where a and b are constants. If f(2) = -9, what is the value of f(-2)?
   - Choices: 9 · 14 · 19 · 24
   - **Answer: 19**
3. The function f is defined by f(x) = ax³ + bx + 8, where a and b are constants. If f(2) = 7, what is the value of f(-2)?
   - Choices: 1 · 7 · 9 · 17
   - **Answer: 9**
4. The function f is defined by f(x) = ax³ + bx + 4, where a and b are constants. If f(4) = 1, what is the value of f(-4)?
   - Choices: 1 · 3 · 7 · 11
   - **Answer: 7**
5. The function f is defined by f(x) = ax³ + bx + 10, where a and b are constants. If f(5) = 12, what is the value of f(-5)?
   - Choices: 2 · 8 · 12 · 18
   - **Answer: 8**

**Worked solution for question 1**

- At x = 3, the part a(3)³ + b(3) equals -6 - 11 = -17.
- At x = -3, both of those terms change sign, so that part equals 17.
- Add the constant: 17 + 11 = 28.

**Mistake behind each wrong choice in question 1**

- 6: Treated f as an even function, or flipped the sign of the output
- 17: Stopped before adding the constant back
- 39: Added the constant twice

## Level 7 · U8.S1 · whole-number pairs

**Why it's hard:** Constraint reasoning: one equation, two unknowns, and a limit at each end.

1. How many ordered pairs (m, n) of positive integers satisfy the equation 2m + 7n = 89?
   - Choices: 5 · 6 · 7 · 9
   - **Answer: 6**
2. How many ordered pairs (m, n) of positive integers satisfy the equation 3m + 4n = 86?
   - Choices: 6 · 7 · 8 · 12
   - **Answer: 7**
3. How many ordered pairs (m, n) of positive integers satisfy the equation 5m + 6n = 76?
   - Choices: 2 · 3 · 4 · 6
   - **Answer: 3**
4. How many ordered pairs (m, n) of positive integers satisfy the equation 3m + 4n = 54?
   - Choices: 3 · 4 · 5 · 7
   - **Answer: 4**
5. How many ordered pairs (m, n) of positive integers satisfy the equation 3m + 4n = 66?
   - Choices: 4 · 5 · 6 · 9
   - **Answer: 5**

**Worked solution for question 1**

- Find one pair by testing small values: m = 6, n = 11.
- To keep the total at 89, m must go up by 7 each time n goes down by 2.
- The values of m that keep n positive are 6, 13, 20, 27, 34, 41, so there are 6 pairs.

**Mistake behind each wrong choice in question 1**

- 5: Missed one pair at the end
- 7: Counted one extra pair at the end
- 9: Assumed m and n are equal
