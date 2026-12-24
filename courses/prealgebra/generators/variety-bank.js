/**
 * Extra questions for Prealgebra 1.4, 5.5, 6.5 and 9.4.
 *
 * Each of these skills still draws its original question first, from the same random numbers as before. A second,
 * separate random stream then keeps that question or swaps it for one from this file of the same kind. So the mix of
 * easier and harder kinds never moves, and every kept question is exactly the original.
 */

// ---- 5.5: the same five kinds of boundary phrase, each in new settings ----

const s = (phrase, op, v, limits, text) => ({ phrase, op, v, limits, text });

export const BOUNDARY_SETTINGS = {
  "at most": [
    s("at most", "<=", "h", [72, 78, 80, 84], (L) => `A parking garage allows vehicles that are at most ${L} inches tall. Write an inequality for vehicle height h.`),
    s("at most", "<=", "p", [12, 24, 40, 75], (L) => `A meeting room holds at most ${L} people. Write an inequality for the number of people p.`),
    s("at most", "<=", "t", [15, 30, 45, 90], (L) => `A phone call can last at most ${L} minutes. Write an inequality for call time t.`)
  ],
  "at least": [
    s("at least", ">=", "r", [150, 200, 250, 300], (L) => `A club needs to raise at least $${L} for a trip. Write an inequality for the amount raised r.`),
    s("at least", ">=", "h", [10, 12, 16, 20], (L) => `A part-time job requires at least ${L} hours of work each week. Write an inequality for weekly hours h.`),
    s("no fewer than", ">=", "p", [9, 11, 14, 18], (L) => `A team must bring no fewer than ${L} players to a match. Write an inequality for the number of players p.`)
  ],
  "no more than": [
    s("no more than", "<=", "w", [15, 18, 22, 35], (L) => `A carry-on bag may weigh no more than ${L} lbs. Write an inequality for bag weight w.`),
    s("no more than", "<=", "c", [140, 160, 200, 280], (L) => `A message may have no more than ${L} characters. Write an inequality for the number of characters c.`),
    s("no more than", "<=", "b", [5, 8, 10, 16], (L) => `A library card lets you borrow no more than ${L} books. Write an inequality for the number of books b.`)
  ],
  exceeds: [
    s("exceeds", ">", "s", [25, 35, 45, 65], (L) => `A road sign flashes when a car's speed s exceeds ${L} mph. Write an inequality for the speeds s that make it flash.`),
    s("exceeds", ">", "t", [90, 100, 120, 150], (L) => `An alarm sounds when the temperature t exceeds ${L} degrees. Write an inequality for the temperatures t that set it off.`),
    s("exceeds", ">", "c", [30, 35, 55, 70], (L) => `Shipping is free when the cost c of an order exceeds $${L}. Write an inequality for the costs c that ship free.`)
  ],
  "fewer than": [
    s("fewer than", "<", "n", [10, 14, 16, 18], (L) => `An express checkout lane is for shoppers with fewer than ${L} items. Write an inequality for the number of items n.`),
    s("fewer than", "<", "s", [22, 24, 28, 32], (L) => `Every art class has fewer than ${L} students. Write an inequality for the number of students s.`),
    s("fewer than", "<", "m", [30, 50, 60, 80], (L) => `A flight has fewer than ${L} empty seats. Write an inequality for the number of empty seats m.`)
  ]
};

// ---- 6.5: percent change, reverse percent and multipliers ----

/** [old, new, percent change, the percent you get by wrongly dividing by the new value]. */
const change = (oldVal, newVal, pct, wrongPct) => ({ oldVal, newVal, pct, wrongPct, dir: newVal > oldVal ? "increase" : "decrease" });

/** The same percents as the original questions, 20%, 25% and 60%, so the arithmetic is no easier or harder. */
export const CHANGE_PAIRS = [
  change(50, 40, 20, 25), change(100, 80, 20, 25), change(120, 96, 20, 25), change(150, 120, 20, 25), change(200, 160, 20, 25), change(75, 60, 20, 25),
  change(80, 60, 25, 33.3), change(120, 90, 25, 33.3), change(160, 120, 25, 33.3), change(200, 150, 25, 33.3), change(60, 45, 25, 33.3),
  change(40, 50, 25, 20), change(80, 100, 25, 20), change(60, 75, 25, 20), change(120, 150, 25, 20), change(160, 200, 25, 20), change(100, 125, 25, 20),
  change(50, 80, 60, 37.5), change(100, 160, 60, 37.5), change(75, 120, 60, 37.5)
];

export const CHANGE_SETTINGS = [
  { text: (a, b) => `The price of a ticket changes from $${a} to $${b}.`, latex: (a, b) => `\\$${a} \\to \\$${b}` },
  { text: (a, b) => `The number of members in a club changes from ${a} to ${b}.`, latex: (a, b) => `${a} \\to ${b}` },
  { text: (a, b) => `The water level in a tank changes from ${a} cm to ${b} cm.`, latex: (a, b) => `${a}\\text{ cm} \\to ${b}\\text{ cm}` },
  { text: (a, b) => `The number of cars in a parking lot changes from ${a} to ${b}.`, latex: (a, b) => `${a} \\to ${b}` },
  { text: (a, b) => `The number of visitors to a museum each hour changes from ${a} to ${b}.`, latex: (a, b) => `${a} \\to ${b}` },
  { text: (a, b) => `The mass of a crate changes from ${a} kg to ${b} kg.`, latex: (a, b) => `${a}\\text{ kg} \\to ${b}\\text{ kg}` }
];

/** Sale and original prices for each discount. `trap` is the sale price with the percent wrongly added back. */
const sale = (disc, price, orig) => ({ disc, sale: price, orig, trap: (price * (100 + disc)) / 100 });
export const SALE_CASES = [
  sale(20, 40, 50), sale(20, 80, 100), sale(20, 120, 150), sale(20, 60, 75), sale(20, 160, 200), sale(20, 200, 250),
  sale(25, 60, 80), sale(25, 90, 120), sale(25, 120, 160), sale(25, 150, 200), sale(25, 180, 240),
  sale(40, 60, 100), sale(40, 30, 50), sale(40, 90, 150), sale(40, 120, 200), sale(40, 150, 250)
];
export const SALE_ITEMS = ["a keyboard", "a skateboard", "a suitcase", "an office chair", "a pair of boots", "a set of drums", "a camping tent"];

export const MULTIPLIER_RATES = [10, 15, 20, 25, 30, 35, 40, 45];
export const DISCOUNT_SETTINGS = [
  (r) => `A bike that costs p dollars is on sale for ${r}% off. Which expression gives the sale price?`,
  (r) => `A gym membership that costs p dollars is reduced by ${r}%. Which expression gives the new cost?`,
  (r) => `Students get ${r}% off a train ticket that costs p dollars. Which expression gives the student price?`,
  (r) => `The value of a laptop bought for p dollars falls by ${r}%. Which expression gives its new value?`
];
export const MARKUP_SETTINGS = [
  (r) => `A store pays p dollars for a lamp and marks it up by ${r}%. Which expression gives the selling price?`,
  (r) => `The monthly rent for an office is p dollars, and it goes up by ${r}%. Which expression gives the new rent?`,
  (r) => `A painting bought for p dollars rises in value by ${r}%. Which expression gives its new value?`,
  (r) => `A phone plan that costs p dollars is raised by ${r}%. Which expression gives the new cost?`
];

// ---- 9.4: right triangles ----

/** [leg, other leg, hypotenuse]. */
export const MORE_TRIPLES_HYP = [[15, 20, 25], [18, 24, 30], [30, 40, 50], [21, 28, 35], [24, 32, 40]];
export const MORE_TRIPLES_LEG = [
  [4, 3, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25], [8, 6, 10], [12, 9, 15], [24, 10, 26], [16, 12, 20],
  [15, 20, 25], [20, 15, 25], [18, 24, 30], [24, 18, 30], [30, 40, 50], [40, 30, 50]
];
export const MORE_RADICALS_HYP = [
  { a: 2, b: 4 }, { a: 2, b: 6 }, { a: 3, b: 9 }, { a: 4, b: 4 }, { a: 5, b: 5 }, { a: 4, b: 6 },
  { a: 5, b: 10 }, { a: 6, b: 12 }, { a: 4, b: 12 }, { a: 3, b: 3 }
];
export const MORE_RADICALS_LEG = [
  { a: 2, c: 4 }, { a: 5, c: 10 }, { a: 3, c: 6 }, { a: 2, c: 6 }, { a: 3, c: 9 }, { a: 5, c: 9 },
  { a: 4, c: 6 }, { a: 6, c: 9 }, { a: 8, c: 12 }, { a: 4, c: 12 }, { a: 6, c: 8 }, { a: 7, c: 9 }
].map((t) => ({ ...t, missingLeg: true }));
