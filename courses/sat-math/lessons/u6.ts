/** Unit 6 lessons: ratios, units, percents, percent chains, density and average speed. */
import type { Lesson } from "@vdm/contracts";
import { fiveStep, lesson } from "./kit.ts";

const r = String.raw;

export const U6_LESSONS: Record<string, Lesson> = {
  "U6.S1": lesson({
    id: "U6.S1",
    minutes: 14,
    why: r`Ratio questions look easy and still cost points, because the same numbers can describe a part to a part or a part to the whole. Setting up a proportion with matching labels, and noting which one you are asked for, removes the guesswork.`,
    intuition: r`A ratio of 3 to 5 compares two parts, so the whole has 3 plus 5 equal pieces. Each piece is worth the total divided by 8. To find one part, multiply its number of pieces by the piece size. For a proportion between two situations, put the same labels in the same positions on both sides before cross-multiplying, so the units match.`,
    rule: { label: "Part to part versus part to whole", latex: r`a:b\ \Rightarrow\ \text{whole}=a+b\ \text{pieces}`, summary: "Add the parts to get the whole. Match labels on both sides of a proportion." },
    steps: [
      ["Strip", "Find which quantity is asked for: a part, the other part, or the whole."],
      ["Tag the ratio", "Decide if the ratio is part to part or part to whole."],
      ["Find the piece size", "Divide the known amount by its number of pieces."],
      ["Check", "The parts must add up to the whole."]
    ],
    ex: [
      fiveStep("Splitting a total", r`Paint is mixed in the ratio 3 parts blue to 5 parts white. If the mixture totals 40 liters, how many liters of white are used?`, "The target is liters of white.", "3 and 5 are part-to-part pieces, and 40 liters is the whole.", r`Try 8 pieces: $3 + 5 = 8$, so each piece is $40/8 = 5$ liters.`, [r`White is 5 pieces of 5 liters.`, r`5 \times 5 = 25`], r`White is 25 liters and blue is 15. Together they make 40, as required.`),
      fiveStep("A proportion", r`A recipe uses 2 cups of flour for every 3 cups of milk. How many cups of flour go with 12 cups of milk?`, "The target is cups of flour.", "2 flour per 3 milk is the rate, and 12 milk is the known amount.", r`Try 6 milk: it is double 3, so the flour is double 2, which is 4.`, [r`Flour over milk is the same on both sides.`, r`\frac{2}{3}=\frac{f}{12}`], r`$f = 8$. Check: $8/12 = 2/3$.`)
    ],
    traps: [["Using a part as the whole", r`In a 3 to 5 ratio, blue is 3 of 8 pieces, not 3 of 5.`, r`\tfrac{3}{5}\text{ of the total}`, r`\tfrac{3}{8}\text{ of the total}`]],
    dbg: { prompt: "Blue and white paint are mixed 3:5 to make 40 liters. How many liters are blue? Find the first wrong line.", lines: ["~Blue is 3 parts and white is 5 parts", r`\text{blue}=\tfrac{3}{5}(40)`, r`\text{blue}=24`], err: 1, reasons: ["Blue is 3 parts out of 8, not 3 out of 5", "Blue is 5 parts, so the fraction should be 5/3", "40 should be divided by 3, the number of blue parts"], counter: "24 liters of blue would leave only 16 for white, which breaks the 3 to 5 ratio.", fixed: r`\tfrac{3}{8}(40)=15` },
    contrast: ["Two kinds of ratio", "Part to part", r`3:5`, "Compares two pieces. The whole is 8 pieces.", "Part to whole", r`3:8`, "Compares one piece to the whole."]
  }),

  "U6.S2": lesson({
    id: "U6.S2",
    minutes: 14,
    why: r`Unit conversions chain several rates, and squared or cubed units are a common trap. Multiply by conversion fractions so that the unwanted units cancel. If they cancel, the setup is right. Area and volume need one extra step.`,
    intuition: r`A conversion factor is a fraction equal to one. Multiplying by 12 inches over 1 foot changes the unit and not the amount.

Write the starting quantity. Then multiply by fractions arranged so that the old unit appears once on top and once on the bottom, and cancels.

For area, square the factor, because both dimensions change: 1 yard is 3 feet, but 1 square yard is 9 square feet. For volume, cube it.`,
    rule: { label: "Cancel the units", latex: r`1\ \text{yd}^2=9\ \text{ft}^2,\quad 1\ \text{yd}^3=27\ \text{ft}^3`, summary: "Arrange each factor so the old unit cancels. Square the factor for area and cube it for volume." },
    steps: [
      ["Strip and tag", "Name the starting and target units."],
      ["Chain the factors", "Each factor cancels the unit before it."],
      ["Square or cube", "For area and volume, square or cube the length factor."],
      ["Check the size", "For an amount, a smaller unit gives a bigger number. In a rate, a smaller unit on the bottom gives a smaller number."]
    ],
    ex: [
      fiveStep("Speed", r`A car travels at 60 miles per hour. How many feet per second is that? (1 mile = 5,280 feet)`, "The target is feet per second.", "60 miles per hour is the rate, 5,280 feet per mile and 3,600 seconds per hour are the factors.", r`Try one hour: 60 miles is 316,800 feet in 3,600 seconds, so the factors chain together.`, [r`Cancel miles and hours.`, r`60\cdot\frac{5280}{3600}`], r`$\frac{60 \cdot 5280}{3600} = 88$ feet per second. Changing miles to feet multiplies by 5,280. Changing "per hour" to "per second" divides by 3,600. Together that multiplies by about 1.47, so 60 becomes 88.`),
      fiveStep("Area", r`A rug has an area of 18 square feet. What is its area in square yards?`, "The target is square yards.", "18 square feet is the amount, and 3 feet per yard is the length factor.", r`Try 1 square yard: it is a 3 by 3 square, so it holds 9 square feet.`, [r`Divide by 9, not by 3.`, r`\frac{18}{9}`], r`The area is 2 square yards. Dividing by 3 would give 6, which is too large.`)
    ],
    traps: [["Using the length factor for area", r`Square the factor for area: 3 feet per yard becomes 9 square feet per square yard.`, r`18\div3=6`, r`18\div9=2`]],
    dbg: { prompt: "Find the first wrong line converting 18 square feet to square yards.", lines: [r`1\ \text{yd}=3\ \text{ft}`, "~18 square feet is 18 ÷ 3 square yards", r`=6\ \text{yd}^2`], err: 1, reasons: ["One square yard is 9 square feet, not 3", "18 should be multiplied by 3, because yards are larger", "Square feet cannot be changed to square yards"], counter: "A rug 6 square yards in size would hold 54 square feet, not 18.", fixed: r`18\div9=2` },
    contrast: ["Length versus area factors", "Length", r`1\ \text{yd}=3\ \text{ft}`, "Multiply or divide by 3.", "Area", r`1\ \text{yd}^2=9\ \text{ft}^2`, "Multiply or divide by 9."]
  }),

  "U6.S3": lesson({
    id: "U6.S3",
    minutes: 16,
    why: r`Percent questions turn on two things: what the percent is a percent of, and whether you are moving forward or backward. The SAT reverses the direction on purpose, asking for the original price after a discount, and a 200 percent trap catches careless readers.`,
    intuition: r`Percent of a number multiplies by the percent divided by 100. A percent greater than multiplies by one plus the percent, so 200 percent greater than a number is three times it. A percent less than multiplies by one minus the percent. To undo a change, divide by the factor, never multiply by the opposite factor. Percent change always compares the difference to the original amount.`,
    rule: { label: "Percent factors", latex: r`\text{new}=\text{old}(1\pm r),\quad \%\text{ change}=\frac{\text{new}-\text{old}}{\text{old}}\times100`, summary: "Multiply by 1 + r or 1 - r. To go back, divide by the same factor. Percent change divides by the old amount." },
    steps: [
      ["Strip and tag", "Name the old amount, the new amount and the percent."],
      ["Find the factor", "1 + r for an increase, 1 - r for a decrease."],
      ["Move forward or back", "Multiply to find the new amount; divide to find the original."],
      ["Check", "A discount must lower the price; an increase must raise it."]
    ],
    ex: [
      fiveStep("Reverse percent", r`After a 20% discount, a jacket costs $48. What was the original price?`, "The target is the original price.", "20% is the discount and $48 is the sale price.", r`Try an original of $60: $60(0.80) = 48$, so the sale price is 80% of the original.`, [r`Sale price equals 0.80 times the original.`, r`0.80p = 48`], r`$p = 60$. Adding 20% to 48 would give 57.60, which is wrong because the discount applied to the original.`),
      fiveStep("Percent change", r`The price of a ticket rose from $80 to $100. What is the percent increase?`, "The target is the percent increase.", "$80 is the old amount and $100 is the new amount.", r`Try the difference: $100 - 80 = 20$, so the change is 20 dollars.`, [r`Divide by the old amount.`, r`\frac{20}{80}\times100`], r`The increase is 25%. Dividing by 100 would give 20%, which is wrong.`)
    ],
    traps: [["Adding the percent back", r`To undo a 20% discount, divide by 0.80. Adding 20% gives the wrong amount.`, r`48(1.20)=57.60`, r`48\div0.80=60`]],
    dbg: { prompt: "Find the first wrong line for the original price after a 20 percent discount to $48.", lines: [r`\text{sale}=48`, r`\text{original}=48(1.20)`, r`=57.60`], err: 1, reasons: ["The 20% was taken from the original, not from 48", "48 should be multiplied by 0.20, the discount rate", "48 should be multiplied by 0.80, the part that is left"], counter: "A 20% discount on 57.60 is 46.08, not 48.", fixed: r`48\div0.80=60` },
    contrast: ["Of versus greater than", "p% of x", r`\tfrac{p}{100}x`, "200% of x is 2x.", "p% greater than x", r`\left(1+\tfrac{p}{100}\right)x`, "200% greater than x is 3x."]
  }),

  "U6.S4": lesson({
    id: "U6.S4",
    minutes: 16,
    why: r`Successive percent changes do not add. A 20 percent increase followed by a 20 percent decrease does not return you to the start, and the SAT asks for the net effect. To find it, multiply the factors or start from 100.`,
    intuition: r`Each percent change multiplies the current amount by its factor, so two changes multiply together. The second change applies to the already changed amount, not to the original.

Starting at 100 makes the arithmetic easy to follow. The final number is the percent of the original.

For chains with several variables, apply the factors one at a time and keep track of what each percent is a percent of.`,
    rule: { label: "Multiply the factors", latex: r`1.20\times0.80=0.96`, summary: "Net factor is the product of the individual factors. Anchor the start at 100 to read the net percent directly." },
    steps: [
      ["Strip and tag", "List each change in order and its direction."],
      ["Write each factor", "1 + r for up, 1 - r for down."],
      ["Anchor at 100", "Apply each factor to 100 in turn."],
      ["Read the net result", "Compare the final number with 100."]
    ],
    ex: [
      fiveStep("Up then down", r`A price rises 20% and then falls 20%. What is the net percent change?`, "The target is the net percent change.", "+20% first, then -20% of the new price.", r`Start at 100: after +20% it is 120, then -20% of 120 is 24, giving 96.`, [r`Multiply the factors.`, r`1.20\times0.80=0.96`], r`The result is 96% of the start, a 4% decrease. The two 20% changes do not cancel.`),
      fiveStep("Three steps", r`A population of 1,000 grows 10%, then 10%, then falls 10%. What is the final population, to the nearest whole number?`, "The target is the final population.", "Three changes in order: +10%, +10%, -10%.", r`Start at 1000: 1100 after the first, 1210 after the second, then 1089 after the decrease.`, [r`Multiply the factors.`, r`1000(1.1)(1.1)(0.9)`], r`The product is 1,089. It is above the start because the two increases outweigh the one decrease.`)
    ],
    traps: [["Adding percents", r`$+20\%$ and $-20\%$ do not add to zero because the second change applies to a new base.`, r`+20\%-20\%=0\%`, r`1.20(0.80)=0.96:\ -4\%`]],
    dbg: { prompt: "Find the first wrong line for +20 percent then -20 percent.", lines: [r`100\to120`, r`120-20=100`, "~There is no net change"], err: 1, reasons: ["The 20% decrease applies to 120, not 100", "The 20% increase should give 100 + 10 = 110", "The decrease should be 20% of 20, which is 4"], counter: "20% of 120 is 24, so the price falls to 96, not 100.", fixed: r`120-24=96` }
  }),

  "U6.S5": lesson({
    id: "U6.S5",
    minutes: 16,
    why: r`This lesson covers three ideas, each with a trap. Density divides mass by volume. An average speed over two equal distances is not the mean of the speeds. A figure scaled up by k has k squared times the area and k cubed times the volume.`,
    intuition: r`**Density** tells how much mass sits in each unit of volume, so mass equals density times volume.

**Average speed** is total distance divided by total time. Over equal distances, the slow stretch takes longer, so it pulls the average down more than the fast stretch pulls it up.

**Scaling** a shape by $k$ multiplies lengths by $k$, areas by $k^2$ and volumes by $k^3$. Doubling every side makes the volume eight times as large.`,
    rule: { label: "Three relationships", latex: r`D=\frac{m}{V},\quad \bar v=\frac{\text{total distance}}{\text{total time}},\quad \text{volume}\propto k^3`, summary: "Density is mass over volume. Average speed is total distance over total time. Scale lengths by k, areas by k squared, volumes by k cubed." },
    steps: [
      ["Strip and tag", "Mass, volume, distance, time, or scale factor."],
      ["Pick the relationship", "Density formula, total distance over total time, or the k rules."],
      ["Compute", "Keep units attached."],
      ["Check", "Does the answer sit between the two speeds, or scale by the right power?"]
    ],
    ex: [
      fiveStep("Density", r`A metal block has mass 540 grams and volume 200 cubic centimeters. What is its density in grams per cubic centimeter?`, "The target is density in g/cm^3.", "540 grams is the mass and 200 cubic centimeters is the volume.", r`Try 1 cubic centimeter: it holds about 2.7 grams, so density is mass per volume.`, [r`Divide mass by volume.`, r`\frac{540}{200}`], r`The density is 2.7 grams per cubic centimeter. Units: grams over cubic centimeters, as asked.`),
      fiveStep("Average speed", r`A driver goes 40 mph on the way to a city and 60 mph back along the same road. What is the average speed for the round trip?`, "The target is the average speed for the whole trip.", "40 mph and 60 mph over equal distances. The distance is not given.", r`Try 120 miles each way: 3 hours out and 2 hours back, so 240 miles in 5 hours.`, [r`Total distance over total time.`, r`\frac{240}{5}`], r`The average is 48 mph, not 50. It is closer to 40 because more time is spent at the slower speed.`)
    ],
    traps: [["Averaging the two speeds", r`Equal distances at different speeds take different times, so the plain mean overstates the average.`, r`\tfrac{40+60}{2}=50`, r`\tfrac{240}{5}=48`]],
    dbg: { prompt: "A car goes 120 miles at 40 mph and returns the same 120 miles at 60 mph. What is its average speed for the whole trip? Find the first wrong line.", lines: ["~Going takes 120 ÷ 40 = 3 hours", "~Returning takes 120 ÷ 60 = 2 hours", r`\text{average speed}=\tfrac{40+60}{2}`, r`=50\ \text{mph}`], err: 2, reasons: ["Average speed is total distance over total time", "The two speeds should be added, which gives 100 mph", "The slower speed took longer, so the average is 40 mph"], counter: "The whole trip is 240 miles in 5 hours, which is 48 mph, not 50.", fixed: r`\tfrac{240}{5}=48` },
    contrast: ["Two ways to average", "Mean of speeds", r`\tfrac{40+60}{2}=50`, "Correct only when the times are equal.", "Total over total", r`\tfrac{240}{5}=48`, "Correct when the distances are equal."]
  })
};
