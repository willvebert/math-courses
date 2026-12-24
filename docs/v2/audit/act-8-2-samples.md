# ACT 8.2: sample full problems

**Status:** approved by the owner and built into lesson 8.2 on 2026-12-23, in `courses/act-math/generators/late.ts`. About half of 8.2 practice, and about half of its questions on the Unit 8 check, are these problems.  
**Date:** 2026-12-23

Each type was generated 1,500 times. Every answer passed a second, separate calculation, and every worked step it can read was recalculated.

| Type | Level | Different questions | Answer is A / B / C / D |
| --- | --- | --- | --- |
| Set up, solve, then answer what was asked | 5 | 926 | 23% / 25% / 26% / 26% |
| Push to the limit | 6 and 7 | 258 | 23% / 29% / 30% / 18% |
| Combined work with a change | 6 | 343 | 30% / 30% / 30% / 11% |
| Hidden structure | 6 | 276 | 18% / 21% / 32% / 29% |

## Set up, solve, then answer what was asked

The student writes the equation, solves a quadratic, then still has to find what was asked.

1. **Level 5.** The length of a rectangular banner is 2 feet less than twice its width. The area of the banner is 420 square feet. What is the perimeter, in feet, of the banner?
   - A) $15$ · **B) $86$** · C) $94$ · D) $112$
2. **Level 5.** The length of a rectangular field is 3 yards less than 3 times its width. The area of the field is 630 square yards. What is the perimeter, in yards, of the field?
   - A) $15$ · B) $42$ · C) $99$ · **D) $114$**
3. **Level 5.** The length of a rectangular field is 5 yards more than twice its width. The area of the field is 207 square yards. What is the perimeter, in yards, of the field?
   - **A) $64$** · B) $74$ · C) $92$ · D) $207$
4. **Level 5.** The length of a rectangular field is 1 yard more than 3 times its width. The area of the field is 310 square yards. What is the perimeter, in yards, of the field?
   - A) $78$ · **B) $82$** · C) $86$ · D) $124$
5. **Level 5.** The length of a rectangular parking lot is 5 meters less than twice its width. The area of the parking lot is 375 square meters. What is the perimeter, in meters, of the parking lot?
   - A) $15$ · B) $70$ · **C) $80$** · D) $375$
6. **Level 5.** The length of a rectangular window is 1 inch less than 3 times its width. The area of the window is 102 square inches. What is the perimeter, in inches, of the window?
   - A) $6$ · B) $17$ · C) $40$ · **D) $46$**

**Wrong choices in question 1**

- A: Solved for the width and stopped.
- C: Used the 2 with the wrong sign when finding the length.
- D: Used the length for all four sides.

**Worked solution for question 1**

1. Let $w$ be the width. Write the length in terms of $w$, then use the area. $w(2w - 2) = 420$
2. A width must be positive, so $w = 15$. $2w^2 - 2w - 420 = (w - 15)(2w + 28) = 0$
3. Find the length. $2(15) - 2 = 28$
4. The question asks for the perimeter, so add both lengths and both widths. $2(28) + 2(15) = 86$

**Hints:** Write the length in terms of the width, then use the area. Once you have the width, reread the question. What does it ask for?

## Push to the limit

Nothing in the question says how to start. The student must see that the other integers should be as small as possible. A median makes it level 7.

1. **Level 6.** The mean of 6 different positive integers is 9. What is the greatest possible value of the largest of the 6 integers?
   - A) $15$ · **B) $39$** · C) $49$ · D) $54$
2. **Level 6.** The mean of 7 different positive integers is 10. What is the greatest possible value of the largest of the 7 integers?
   - A) $13$ · B) $21$ · **C) $49$** · D) $64$
3. **Level 6.** The mean of 7 different positive integers is 22. What is the greatest possible value of the largest of the 7 integers?
   - A) $25$ · B) $127$ · **C) $133$** · D) $148$
4. **Level 7.** The mean of 5 different positive integers is 14, and the median is 8. What is the greatest possible value of the largest of the 5 integers?
   - A) $20$ · B) $48$ · **C) $50$** · D) $52$
5. **Level 7.** The mean of 5 different positive integers is 14, and the median is 5. What is the greatest possible value of the largest of the 5 integers?
   - A) $14$ · B) $16$ · **C) $56$** · D) $60$
6. **Level 7.** The mean of 5 different positive integers is 13, and the median is 6. What is the greatest possible value of the largest of the 5 integers?
   - **A) $49$** · B) $50$ · C) $55$ · D) $65$

**Wrong choices in question 1**

- A: Reported the sum of the other integers.
- C: Repeated an integer, but the integers must all be different.
- D: Found the sum of all the integers and stopped.

**Worked solution for question 6**

1. The sum is the number of integers times the mean. $5(13) = 65$
2. The median, 6, is the third integer. Two different integers are below it, and two are above it.
3. To make the largest integer as great as possible, make each of the others as small as possible. $1 + 2 + 6 + 7 = 16$
4. The largest integer is what remains. $65 - 16 = 49$

**Hints:** The sum of the integers is fixed. What must happen to the others for the largest one to grow? Write the integers in order with the median in the middle. What are the smallest values for the other places?

## Combined work with a change

The rate changes partway through, so one formula won't answer it.

1. **Level 6.** Working alone, Printer A can finish a print job in 18 hours, and Printer B can finish the same job in 6 hours. Both printers start the job together, but after 2 hours, Printer B stops. How many more hours does Printer A need to finish the job?
   - **A) $10$** · B) $12$ · C) $16$ · D) $22$
2. **Level 6.** Working alone, Pump A can empty a full tank in 24 hours, and Pump B can empty the same tank in 12 hours. Both pumps start emptying the full tank together, but after 2 hours, Pump B is turned off. How many more hours does Pump A need to finish emptying the tank?
   - A) $4$ · B) $12$ · C) $16$ · **D) $18$**
3. **Level 6.** Working alone, Hose A can fill an empty pool in 10 hours, and Hose B can fill the same pool in 5 hours. Both hoses start filling the empty pool together, but after 1 hour, Hose B is turned off. How many more hours does Hose A need to finish filling the pool?
   - **A) $7$** · B) $8$ · C) $9$ · D) $14$
4. **Level 6.** Working alone, Ana can paint a fence in 24 hours, and Ben can paint the same fence in 12 hours. They start painting the fence together, but after 1 hour, Ben leaves. How many more hours does Ana need to finish the fence?
   - A) $11$ · B) $12$ · C) $17$ · **D) $21$**
5. **Level 6.** Working alone, Printer A can finish a print job in 6 hours, and Printer B can finish the same job in 3 hours. Both printers start the job together, but after 1 hour, Printer B stops. How many more hours does Printer A need to finish the job?
   - A) $2$ · **B) $3$** · C) $4$ · D) $8$
6. **Level 6.** Working alone, Pump A can empty a full tank in 22 hours, and Pump B can empty the same tank in 10 hours. Both pumps start emptying the full tank together, but after 5 hours, Pump B is turned off. How many more hours does Pump A need to finish emptying the tank?
   - **A) $6$** · B) $11$ · C) $17$ · D) $27$

**Wrong choices in question 1**

- B: Left out the work that Printer A did in the first 2 hours.
- C: Subtracted the 2 hours but left out the work that Printer B did.
- D: Added the two times instead of the two rates.

**Worked solution for question 1**

1. Add the rates to find the part of the job done each hour while both work. $\frac{1}{18} + \frac{1}{6} = \frac{2}{9}$
2. Subtract the part done in the first 2 hours to find the part that is left. $1 - 2 \cdot \frac{2}{9} = \frac{5}{9}$
3. Only Printer A is working now, so divide what is left by that one rate. $\frac{5}{9} \div \frac{1}{18} = 10$

**Hints:** What part of the job does each one do in 1 hour? Find the part that is left after the first 2 hours. Only Printer A works on that part.

## Hidden structure

The two numbers are never whole, so squaring what's given is much faster than solving for them.

1. **Level 6.** If $x + \frac{1}{x} = 10$, what is the value of $x^2 + \frac{1}{x^2}$?
   - A) $18$ · B) $96$ · **C) $98$** · D) $99$
2. **Level 6.** If $x - \frac{1}{x} = 10$, what is the value of $x^2 + \frac{1}{x^2}$?
   - A) $22$ · B) $98$ · C) $100$ · **D) $102$**
3. **Level 6.** If $x + y = 4$ and $xy = 2$, what is the value of $x^2 + y^2$?
   - A) $4$ · B) $8$ · **C) $12$** · D) $16$
4. **Level 6.** If $x - y = 5$ and $xy = 20$, what is the value of $x^2 + y^2$?
   - A) $10$ · **B) $65$** · C) $105$ · D) $425$
5. **Level 6.** If $x + \frac{1}{x} = 4$, what is the value of $x^2 + \frac{1}{x^2}$?
   - **A) $14$** · B) $15$ · C) $16$ · D) $18$
6. **Level 6.** If $x - \frac{1}{x} = 12$, what is the value of $x^2 + \frac{1}{x^2}$?
   - A) $26$ · B) $142$ · C) $144$ · **D) $146$**

**Wrong choices in question 1**

- A: Doubled 10 instead of squaring it.
- B: Found the square of the difference instead of the sum of the squares.
- D: Used the product once in the middle term instead of twice.

**Worked solution for question 1**

1. Square both sides. There is no need to solve for $x$. $\left(x + \frac{1}{x}\right)^2 = 10^2 = 100$
2. The middle term is $2 \cdot x \cdot \frac{1}{x} = 2$. $x^2 + 2 + \frac{1}{x^2} = 100$
3. Subtract 2 from both sides. $x^2 + \frac{1}{x^2} = 98$

**Hints:** What do you get when you square $x + \frac{1}{x}$? Write out all three terms of the square. Which term do you already know?
