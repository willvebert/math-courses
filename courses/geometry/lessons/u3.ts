/** Geometry Unit 3 lessons: Parallel Lines, Angles & First Proofs. */
import type { Lesson } from "@vdm/contracts";
import { EXAMPLE_PICTURES, PICTURES } from "./pictures.ts";

const r = String.raw;

export const U3_LESSONS: Record<string, Lesson> = {
  "U3.S1": {
    id: "U3.S1",
    unit: "U3",
    title: "Parallel Lines & Transversals",
    estimatedMinutes: 18,
    prereqs: [],
    whyItMatters:
      "Shelves, parking spaces and window frames all have parallel lines with another line crossing them. When you know one angle at a crossing like that, you can find the other seven without measuring. The proofs later in this unit start from the same angle pairs.",
    intuition:
      "All the lines in this lesson lie in one plane, a flat surface. In the picture, line $t$ crosses parallel lines $m$ and $n$. A line that crosses two or more lines at different points is called a **transversal**. One angle at line $m$ measures 65°. The angle beside it measures 115°, because the two angles form a straight line.\n\nImagine sliding that crossing along $t$ until it reaches line $n$. The lines are parallel, so they have the same tilt. Each angle lands on an angle of the same size, and the four angles at $n$ are also 65° or 115°.\n\nSo the eight angles have only two sizes. Any two of them are **congruent** (equal in measure) or **supplementary** (their measures add to 180°).\n\nSome pairs have names. In every one of these pairs, the two angles are at different crossings. **Interior** angles are between lines $m$ and $n$, and **exterior** angles are outside them.\n\n**Corresponding angles** are in the same position at each crossing. The angle above $m$ and to the right of $t$ is 65°, and so is the angle above $n$ and to the right of $t$.\n\n**Alternate interior angles** are both interior, on opposite sides of $t$. The one below $m$ and to the left of $t$ is 65°, and the one above $n$ and to the right of $t$ is 65°.\n\n**Alternate exterior angles** are both exterior, on opposite sides of $t$. The one above $m$ and to the left of $t$ is 115°, and the one below $n$ and to the right of $t$ is 115°.\n\n**Same-side interior angles** are both interior, on the same side of $t$. The one below $m$ and to the right of $t$ is 115°, and the one above $n$ and to the right of $t$ is 65°. They add to 180°.",
    keyRule: {
      label: "Parallel Lines Cut by a Transversal",
      latex: r`m \parallel n \;\Rightarrow\; \begin{cases} \text{corresponding: } \cong \\ \text{alternate: } \cong \\ \text{same-side interior: sum } 180^\circ \end{cases}`,
      summary: "When parallel lines are cut by a transversal, corresponding, alternate interior and alternate exterior angles are congruent. Same-side interior angles are supplementary."
    },
    steps: [
      { title: "Check that the lines are parallel", body: "Look for matching arrows on the lines, or for words that say so. Lines that only look parallel do not count." },
      { title: "Name the pair", body: "First check that the angles are at different crossings. Then ask whether each one is interior or exterior, and whether they are on the same side of the transversal or on opposite sides." },
      { title: "Choose congruent or supplementary", body: "Corresponding, alternate interior and alternate exterior angles are congruent. Same-side interior angles are supplementary." },
      { title: "Write an equation and answer the question", body: "Set the measures equal, or make them add to 180°. Then check whether the question asks for $x$ or for an angle." }
    ],
    microLabId: "U3.M1",
    contrastCard: null,
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Naming Pairs in a Figure",
        prompt: "Line $t$ crosses lines $m$ and $n$. Which pair names alternate interior angles: $\\angle 3$ and $\\angle 4$, $\\angle 3$ and $\\angle 5$, or $\\angle 3$ and $\\angle 6$?",
        visual: EXAMPLE_PICTURES["U3.S1 name"],
        steps: [
          { annotation: "Interior angles are between $m$ and $n$. They are angles 3, 4, 5 and 6, so all three pairs pass that test." },
          { annotation: "Angles 3 and 4 are at the same crossing. They are a linear pair (side by side on a line), so they are not alternate interior angles." },
          { annotation: "Angles 3 and 5 are at different crossings, but both are to the left of $t$. They are same-side interior angles." },
          { annotation: "Angles 3 and 6 are at different crossings, on opposite sides of $t$. They are the alternate interior angles. The names describe position only, so they work even though $m$ and $n$ are not marked parallel." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: A Congruent Pair",
        prompt: "Lines $m$ and $n$ are parallel. The labeled angles measure $(3x + 10)^\\circ$ and $(5x - 20)^\\circ$. Find $x$ and the angles.",
        visual: EXAMPLE_PICTURES["U3.S1 equal"],
        steps: [
          { annotation: "Name the pair. The angles are at different crossings, between $m$ and $n$, on opposite sides of $t$. They are alternate interior angles." },
          { latex: r`5x - 20 = 3x + 10`, annotation: "Alternate interior angles are congruent when the lines are parallel." },
          { latex: r`2x - 20 = 10`, annotation: "Subtract $3x$ from both sides." },
          { latex: r`2x = 30, \quad x = 15`, annotation: "Add 20 to both sides. Then divide both sides by 2." },
          { latex: r`3(15) + 10 = 55, \quad 5(15) - 20 = 55`, annotation: "Both angles measure 55°, so the answer checks." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 3: A Supplementary Pair",
        prompt: "Lines $m$ and $n$ are parallel. The labeled angles measure $(2x + 15)^\\circ$ and $(4x + 45)^\\circ$. Find the measure of the larger angle.",
        visual: EXAMPLE_PICTURES["U3.S1 sum"],
        steps: [
          { annotation: "Name the pair. The angles are at different crossings, between $m$ and $n$, and both are to the right of $t$. They are same-side interior angles." },
          { latex: r`(2x + 15) + (4x + 45) = 180`, annotation: "Same-side interior angles are supplementary when the lines are parallel." },
          { latex: r`6x + 60 = 180`, annotation: "Combine like terms." },
          { latex: r`6x = 120, \quad x = 20`, annotation: "Subtract 60 from both sides. Then divide both sides by 6." },
          { latex: r`4(20) + 45 = 125`, annotation: "The question asks for an angle, not for $x$. The other angle is $2(20) + 15 = 55$, and $125 + 55 = 180$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 4: Two Pairs of Parallel Lines",
        prompt: "In the figure, $m \\parallel n$ and $p \\parallel q$. $m\\angle 2 = (4x + 10)^\\circ$ and $m\\angle 3 = (6x - 20)^\\circ$. Find the measure of angle 1.",
        visual: EXAMPLE_PICTURES["U3.S1 two"],
        steps: [
          { annotation: "Start with angles 2 and 3, because their measures are given. Both are on line $p$, between $m$ and $n$, on opposite sides of $p$. They are alternate interior angles." },
          { latex: r`6x - 20 = 4x + 10`, annotation: "They are congruent, because $m \\parallel n$." },
          { latex: r`2x = 30, \quad x = 15`, annotation: "Subtract $4x$ from both sides and add 20 to both sides. Then divide both sides by 2." },
          { latex: r`m\angle 3 = 6(15) - 20 = 70^\circ`, annotation: "Now move along line $n$ from $p$ to $q$. The angle above $n$ and to the right of $q$ corresponds to angle 3. It measures 70°, because $p \\parallel q$." },
          { latex: r`m\angle 1 = 180^\circ - 70^\circ = 110^\circ`, annotation: "That angle and angle 1 are side by side on line $q$. They are a linear pair, so they are supplementary." }
        ]
      }
    ],
    traps: [
      { title: "Setting same-side interior angles equal", text: "Same-side interior angles are supplementary. They are equal only when both are right angles.", wrongLatex: r`2x + 15 = 4x + 45`, rightLatex: r`(2x + 15) + (4x + 45) = 180` },
      { title: "Using these facts when the lines are not parallel", text: "Without parallel lines, only vertical angles (opposite each other at one crossing) and linear pairs can be used. Check for arrows or the word parallel first." }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Lines $a$ and $b$ are parallel. Two same-side interior angles measure $(3x + 5)^\\circ$ and $(2x + 25)^\\circ$. A student found $x$. Find the first line that contains a mistake.",
      lines: [
        { text: "The two angles are at different crossings, between the lines, on the same side of the transversal." },
        { latex: r`3x + 5 = 2x + 25` },
        { latex: r`x + 5 = 25` },
        { latex: r`x = 20` }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "This pair of angles adds to 180° when lines are parallel.", correct: true },
        { label: "Same-side interior angles add to 90° when lines are parallel.", correct: false },
        { label: "The two expressions should be multiplied before they are compared.", correct: false }
      ],
      counterexample: "When $x = 20$, both angles measure 65°, and $65 + 65 = 130$, not 180. The equation $(3x + 5) + (2x + 25) = 180$ gives $x = 30$, and the angles are 95° and 85°.",
      fixedLatex: r`(3x + 5) + (2x + 25) = 180 \;\Rightarrow\; x = 30`
    },
    widgets: [],
    visual: PICTURES["U3.S1"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U3.S2": {
    id: "U3.S2",
    unit: "U3",
    title: "Proving Lines Parallel",
    estimatedMinutes: 17,
    prereqs: ["U3.S1"],
    whyItMatters:
      "A builder cannot follow two rails forever to see whether they ever meet. Measuring one pair of angles settles the question. In this lesson you turn the last lesson around: the angles come first, and parallel lines are what you prove.",
    intuition:
      "Again, all the lines lie in one plane. In the picture, line $t$ crosses lines $a$, $b$ and $c$. The marked angles are in the same position at each crossing, so they are corresponding angles. They measure 70°, 70° and 75°.\n\nLines $a$ and $b$ make the same angle with $t$. They have the same tilt, so they never meet, and $a \\parallel b$. Line $c$ makes a different angle, so it has a different tilt and will meet the other two.\n\nThe last lesson started with parallel lines and ended with angles. This one starts with angles and ends with parallel lines. A statement with its two parts switched is called the **converse**. A converse is not always true. \"If two angles are vertical, then they are congruent\" is true. Its converse is false: the 70° angles at $a$ and $b$ are congruent, but they are not vertical angles.\n\nThe converses in this lesson are all true, because each of the other pairs leads back to corresponding angles. Suppose two alternate interior angles are both 70°. The angle vertical to the first one is also 70°, and it corresponds to the second. Now a corresponding pair is congruent, so the lines are parallel. Alternate exterior angles work the same way.\n\nSuppose two same-side interior angles are 110° and 70°. The angle beside the 110° angle is $180 - 110 = 70$ degrees, and it corresponds to the other 70° angle. Again a corresponding pair is congruent.",
    keyRule: {
      label: "Converses That Prove Lines Parallel",
      latex: r`\begin{cases} \text{corresponding pair } \cong \text{, or} \\ \text{alternate pair } \cong \text{, or} \\ \text{same-side sum } 180^\circ \end{cases} \Rightarrow\; m \parallel n`,
      summary: "Two lines cut by a transversal are parallel if one corresponding, alternate interior or alternate exterior pair is congruent, or if one same-side interior pair is supplementary."
    },
    steps: [
      { title: "Pick the two lines to test", body: "Find a transversal that crosses both. The angles you compare must be at two different crossings." },
      { title: "Name the pair", body: "Decide whether the angles are corresponding, alternate interior, alternate exterior or same-side interior angles." },
      { title: "Test the pair", body: "Corresponding and alternate pairs must be congruent. A same-side interior pair must add to 180°." },
      { title: "Name the converse", body: "You started with angles and ended with parallel lines, so the reason is a converse, such as the Converse of the Corresponding Angles Theorem." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Theorem or Converse?",
      left: { title: "Theorem", latex: r`m \parallel n \;\Rightarrow\; \angle 1 \cong \angle 2`, summary: "You know the lines are parallel. You learn something about the angles." },
      right: { title: "Converse", latex: r`\angle 1 \cong \angle 2 \;\Rightarrow\; m \parallel n`, summary: "You know about the angles. You learn that the lines are parallel." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Testing One Pair",
        prompt: "Line $t$ crosses lines $j$ and $k$. Two same-side interior angles measure 112° and 68°. Are the lines parallel?",
        steps: [
          { annotation: "Same-side interior angles must be supplementary to prove that lines are parallel." },
          { latex: r`112 + 68 = 180`, annotation: "Add the measures. They are supplementary." },
          { latex: r`j \parallel k`, annotation: "The reason is the Converse of the Same-Side Interior Angles Theorem." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Finding x That Makes Lines Parallel",
        prompt: "Two corresponding angles at lines $m$ and $n$ measure $(4x + 6)^\\circ$ and $(6x - 18)^\\circ$. For what value of $x$ must the lines be parallel?",
        steps: [
          { latex: r`6x - 18 = 4x + 6`, annotation: "The lines must be parallel when corresponding angles are congruent." },
          { latex: r`2x - 18 = 6`, annotation: "Subtract $4x$ from both sides." },
          { latex: r`2x = 24, \quad x = 12`, annotation: "Add 18 to both sides. Then divide both sides by 2." },
          { latex: r`4(12) + 6 = 54, \quad 6(12) - 18 = 54`, annotation: "Both angles measure 54°, so the lines are parallel when $x = 12$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 3: Which Facts Are Enough?",
        prompt: "In the figure, $m\\angle 3 = 68^\\circ$. Which of these facts would prove that $m \\parallel n$: $m\\angle 2 = 68^\\circ$, $m\\angle 6 = 68^\\circ$, or $m\\angle 5 = 112^\\circ$?",
        visual: EXAMPLE_PICTURES["U3.S2 facts"],
        steps: [
          { annotation: "$m\\angle 2 = 68^\\circ$ is not enough. Angles 2 and 3 are vertical angles at line $m$. They are always congruent, so this says nothing about line $n$." },
          { annotation: "$m\\angle 6 = 68^\\circ$ is enough. Angles 3 and 6 are alternate interior angles, and they are congruent. Reason: Converse of the Alternate Interior Angles Theorem." },
          { latex: r`68 + 112 = 180`, annotation: "$m\\angle 5 = 112^\\circ$ is enough. Angles 3 and 5 are same-side interior angles, and they are supplementary. Reason: Converse of the Same-Side Interior Angles Theorem." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 4: Three Lines, Two Kinds of Pairs",
        prompt: "In the figure, $m\\angle 1 = 118^\\circ$, $m\\angle 2 = 62^\\circ$ and $m\\angle 3 = 70^\\circ$. Which lines must be parallel?",
        visual: EXAMPLE_PICTURES["U3.S2 three"],
        steps: [
          { latex: r`118 + 62 = 180`, annotation: "Test $j$ and $k$. Angles 1 and 2 are same-side interior angles, and they are supplementary. So $j \\parallel k$." },
          { latex: r`62 \ne 70`, annotation: "Test $k$ and $n$. Angles 2 and 3 are alternate exterior angles, and they are not congruent. So $k$ and $n$ are not parallel." },
          { annotation: "Test $j$ and $n$. Line $j$ has the same tilt as $k$, and $n$ does not. So $j$ and $n$ are not parallel." },
          { latex: r`j \parallel k \text{ only}`, annotation: "Test every pair before you answer. If no pair had passed its test, the answer would be that none of the lines must be parallel." }
        ]
      }
    ],
    traps: [
      { title: "Using vertical angles as evidence", text: "Vertical angles are congruent at every crossing, parallel or not. They compare two angles at one line, so they say nothing about a second line." },
      { title: "Naming the theorem when you need its converse", text: "Ask what you knew first. If you knew the angles and ended with parallel lines, the reason is the converse." }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Line $t$ crosses lines $a$, $b$ and $c$. Three corresponding angles measure 70° at $a$, 75° at $b$ and 70° at $c$. A student decided which lines are parallel. Find the first line that contains a mistake.",
      lines: [
        { text: "Congruent corresponding angles prove that two lines are parallel." },
        { text: "The angles at $a$ and $c$ both measure 70°." },
        { text: "So lines $a$ and $b$ are parallel." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "The equal angles are at other lines: $a$ and $c$.", correct: true },
        { label: "Corresponding angles must add to 180° to prove lines parallel.", correct: false },
        { label: "Three lines cut by one transversal can never include a parallel pair.", correct: false }
      ],
      counterexample: "At $a$ and $b$ the angles measure 70° and 75°. They are not congruent, so $a$ and $b$ are not parallel. At $a$ and $c$ both measure 70°, so $a \\parallel c$.",
      fixedLatex: r`a \parallel c`
    },
    widgets: [],
    visual: PICTURES["U3.S2"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U3.S3": {
    id: "U3.S3",
    unit: "U3",
    title: "Writing Proofs About Lines & Angles",
    estimatedMinutes: 22,
    prereqs: ["U3.S2", "U3.S1"],
    whyItMatters:
      "Measuring shows that something is true in one drawing. A proof shows that it is true in every drawing that fits the given facts. The rest of geometry is built this way, and each theorem you prove becomes a reason you can use in the next proof.",
    intuition:
      "Start with numbers. Suppose angle 1 measures 110° and $m \\parallel n$. Angle 2 corresponds to angle 1, so it is 110°. Angle 3 is vertical to angle 2 (opposite it where the same two lines cross), so it is 110° too. Nothing in that chain depended on the number 110. Any other size would travel along it in the same way.\n\nA **proof** writes the chain without the numbers. Each statement has a reason: a given fact, a definition, a property or a theorem already proved. A reason can use only the figure and the lines above it.\n\nThe picture shows one proof in two forms. A flow chart uses arrows to show which facts lead to which. A two-column proof lists the same facts in order. The order can change, as long as every line comes after the facts it needs.",
    keyRule: {
      label: "What Every Line of a Proof Needs",
      latex: r`\text{facts already shown} \;+\; \text{a reason} \;\Rightarrow\; \text{a new statement}`,
      summary: "Each statement must follow from the figure or from lines above it, by a reason that fits. The statement you are proving can never be used as a reason for itself."
    },
    steps: [
      { title: "Mark what is given and what to prove", body: "Put the given facts on the figure. Keep the statement to prove apart, because you do not know it yet." },
      { title: "Work backward from the end", body: "Ask which reasons could end with that statement, and what each one would need. That tells you which fact to aim for." },
      { title: "Work forward from the givens", body: "List what the givens and the figure show right away: vertical angles, linear pairs, and pairs made by parallel lines." },
      { title: "Write the lines in order", body: "Put each statement after the facts it needs, and write one reason beside it." },
      { title: "Check each reason", body: "Read each line and ask whether that reason ends with that kind of statement. A theorem that starts with parallel lines ends with angles. Its converse goes the other way." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Transitive Property or Substitution?",
      left: { title: "Transitive Property of Congruence", latex: r`\angle 1 \cong \angle 2,\; \angle 2 \cong \angle 3 \;\Rightarrow\; \angle 1 \cong \angle 3`, summary: "Links two congruences that share an angle. It ends with a congruence." },
      right: { title: "Substitution Property", latex: r`\begin{gathered} m\angle 1 + m\angle 2 = 180^\circ \\ m\angle 2 = m\angle 3 \\ \Rightarrow\; m\angle 1 + m\angle 3 = 180^\circ \end{gathered}`, summary: "Replaces a measure with an equal one inside a sum or an equation." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Proving the Vertical Angles Theorem",
        prompt: "Two lines cross. Angles 1 and 2 are a linear pair, and angles 2 and 3 are a linear pair, so angles 1 and 3 are vertical angles. Prove that $\\angle 1 \\cong \\angle 3$.",
        visual: EXAMPLE_PICTURES["U3.S3 vertical"],
        steps: [
          { latex: r`m\angle 1 + m\angle 2 = 180^\circ`, annotation: "Angles 1 and 2 are a linear pair. Reason: Linear Pair Theorem." },
          { latex: r`m\angle 2 + m\angle 3 = 180^\circ`, annotation: "Angles 2 and 3 are a linear pair. Reason: Linear Pair Theorem." },
          { latex: r`m\angle 1 + m\angle 2 = m\angle 2 + m\angle 3`, annotation: "Both sums equal 180°, so one can replace the other. Reason: Substitution Property." },
          { latex: r`m\angle 1 = m\angle 3`, annotation: "Subtract $m\\angle 2$ from both sides. Reason: Subtraction Property of Equality." },
          { latex: r`\angle 1 \cong \angle 3`, annotation: "Angles with equal measures are congruent. Reason: Definition of Congruent Angles." },
          { latex: r`130 + 50 = 180, \quad 50 + 130 = 180`, annotation: "Try it with numbers. If angle 1 is 130°, then angle 2 is 50°, and angle 3 is 130°. The proof shows that this works for every size, so now you can use the theorem as a reason." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Working Backward",
        prompt: "Line $t$ crosses lines $m$ and $n$. Angle 1 is above $m$ and to the left of $t$. Angle 3 is below $n$ and to the right of $t$. Given $\\angle 1 \\cong \\angle 3$, prove that $m \\parallel n$ without using a fact about alternate exterior angles.",
        visual: EXAMPLE_PICTURES["U3.S3 backward"],
        steps: [
          { latex: r`m \parallel n`, annotation: "Start at the end. A converse could give this. The Converse of the Corresponding Angles Theorem would need a congruent corresponding pair." },
          { latex: r`\angle 1 \cong \angle 2`, annotation: "Call the angle above $n$ and to the left of $t$ angle 2. It corresponds to angle 1, so this is the fact to aim for." },
          { latex: r`\angle 2 \cong \angle 3`, annotation: "Now work forward. Angles 2 and 3 are opposite each other at line $n$. Reason: Vertical Angles Theorem." },
          { latex: r`\angle 1 \cong \angle 3,\; \angle 2 \cong \angle 3 \;\Rightarrow\; \angle 1 \cong \angle 2`, annotation: "The first congruence is given. Reason for the last one: Transitive Property of Congruence." },
          { latex: r`\angle 1 \cong \angle 2 \;\Rightarrow\; m \parallel n`, annotation: "Reason: Converse of the Corresponding Angles Theorem. In order, the proof is: the given, vertical angles, transitive property, converse." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 3: Two Pairs of Parallel Lines",
        prompt: "Given $m \\parallel n$ and $p \\parallel q$, prove that $\\angle 1 \\cong \\angle 3$.",
        visual: EXAMPLE_PICTURES["U3.S3 two"],
        steps: [
          { latex: r`\angle 1 \cong \angle 3`, annotation: "Start at the end. Angles 1 and 3 share no line, so no single angle-pair theorem reaches from one to the other. Angle 2 shares line $p$ with angle 1 and line $n$ with angle 3, so go through it." },
          { latex: r`m \parallel n, \quad p \parallel q`, annotation: "Lines 1 and 2 of the proof. Reason: Given." },
          { latex: r`\angle 1 \cong \angle 2`, annotation: "Line 3. Lines $m$ and $n$ are parallel, and $p$ is the transversal. Reason: Corresponding Angles Theorem." },
          { latex: r`\angle 2 \cong \angle 3`, annotation: "Line 4. Lines $p$ and $q$ are parallel, and now $n$ is the transversal. Reason: Corresponding Angles Theorem." },
          { latex: r`\angle 1 \cong \angle 3`, annotation: "Line 5. Reason: Transitive Property of Congruence." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 4: Other Reasons in This Unit",
        prompt: "What do the Congruent Supplements Theorem and the theorems about parallel and perpendicular lines say?",
        steps: [
          { latex: r`180 - 65 = 115`, annotation: "Suppose angles 1 and 3 are each supplementary to a 65° angle. Both must measure 115°. The Congruent Supplements Theorem says that angles supplementary to the same angle are congruent." },
          { latex: r`m \parallel n,\; n \parallel k \;\Rightarrow\; m \parallel k`, annotation: "Two lines parallel to the same line are parallel to each other. Draw a transversal across all three: its corresponding angles at $m$ and $n$ are congruent, and so are the ones at $n$ and $k$. So the ones at $m$ and $k$ are congruent too, and by the converse, $m \\parallel k$. This is the Transitive Property of Parallel Lines." },
          { latex: r`t \perp m,\; t \perp n \;\Rightarrow\; m \parallel n`, annotation: "In a plane, two lines perpendicular to the same line are parallel, because their corresponding angles all measure 90°. This is the Lines Perpendicular to the Same Line Theorem." },
          { latex: r`t \perp m,\; m \parallel n \;\Rightarrow\; t \perp n`, annotation: "In a plane, a line perpendicular to one of two parallel lines is perpendicular to the other. The angle at $m$ is 90°, and the corresponding angle at $n$ is congruent to it. This is the Perpendicular Transversal Theorem." }
        ]
      }
    ],
    traps: [
      { title: "Using what you are trying to prove", text: "This is called circular reasoning. If the goal is $m \\parallel n$, you cannot use a reason that needs $m \\parallel n$ to be known already." },
      { title: "Giving a true fact that does not fit", text: "The Vertical Angles Theorem is true, but it is a reason only for a statement about vertical angles. Match each reason to its own line." }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "Line $t$ crosses $m$ and $n$. Angles 1 and 2 are corresponding angles, and angles 2 and 3 are vertical angles. Given $\\angle 1 \\cong \\angle 3$, a student tried to prove that $m \\parallel n$. Find the first line that contains a mistake.",
      lines: [
        { text: "$\\angle 1 \\cong \\angle 3$. Given." },
        { text: "$\\angle 1 \\cong \\angle 2$. Corresponding Angles Theorem." },
        { text: "$m \\parallel n$. Converse of the Corresponding Angles Theorem." }
      ],
      errorLineIndex: 1,
      reasons: [
        { label: "That theorem needs $m \\parallel n$, which is not known yet.", correct: true },
        { label: "Corresponding angles are supplementary, so they cannot be congruent here.", correct: false },
        { label: "Angles 1 and 2 are at two different crossings, so they cannot be compared.", correct: false }
      ],
      counterexample: "The theorem works only for parallel lines. When two lines are not parallel, a pair of corresponding angles can measure 70° and 80°. Here $\\angle 1 \\cong \\angle 2$ is true, but for a different reason: $\\angle 1 \\cong \\angle 3$ is given, $\\angle 2 \\cong \\angle 3$ because they are vertical angles, and the Transitive Property connects them.",
      fixedLatex: r`\angle 1 \cong \angle 3,\; \angle 2 \cong \angle 3 \;\Rightarrow\; \angle 1 \cong \angle 2`
    },
    widgets: [],
    visual: PICTURES["U3.S3"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U3.S4": {
    id: "U3.S4",
    unit: "U3",
    title: "Perpendicular Bisectors & Distance to a Line",
    estimatedMinutes: 17,
    prereqs: ["U3.S3"],
    whyItMatters:
      "Suppose two towns want to share a new clinic that is the same distance from both. Every fair spot lies on one line, the perpendicular bisector of the segment between the towns. The same idea later locates the center of a circle through three points.",
    intuition:
      "All of this lesson happens in one plane. In the picture, $M$ is the midpoint of $\\overline{AB}$ (the point halfway between $A$ and $B$), so $AM = MB = 5$. Line $PM$ meets $\\overline{AB}$ at a right angle. A line that cuts a segment in half at a right angle is its **perpendicular bisector**.\n\nTriangles $PMA$ and $PMB$ are both right triangles with legs 5 and 12. By the Pythagorean Theorem, $PA$ and $PB$ are both $\\sqrt{5^2 + 12^2} = 13$.\n\nNothing here depended on the numbers. The two triangles share leg $PM$, and $AM = MB$, so their hypotenuses $PA$ and $PB$ are equal wherever $P$ is on the line. If $P$ is at $M$ there are no triangles, but $PA$ and $PB$ are then the two equal halves, $AM$ and $MB$.\n\nIt works in reverse too. Suppose $PA = PB$ and $P$ is not on line $AB$. The perpendicular from $P$ to line $AB$ makes two right triangles with equal hypotenuses and a shared leg. By the Pythagorean Theorem their other legs are equal, so the perpendicular meets $\\overline{AB}$ at its midpoint.\n\nIf $P$ is on line $AB$, the only point with $PA = PB$ is the midpoint itself, because every other point on the line is closer to one end than to the other. Either way, $P$ is on the perpendicular bisector.\n\nNow compare $PM$ with $PA$ when $P$ is not on line $AB$. The perpendicular segment has length 12, and the slanted one has length 13. A slanted segment is the hypotenuse of a right triangle, and the hypotenuse is always the longest side. So the shortest path from a point not on a line to that line is the perpendicular one, and its length is called the **distance from the point to the line**. A point on the line is at distance 0.",
    keyRule: {
      label: "Perpendicular Bisector Theorem and Its Converse",
      latex: r`P \text{ is on the perpendicular bisector of } \overline{AB} \;\Longleftrightarrow\; PA = PB`,
      summary: "In a plane, a point on the perpendicular bisector of a segment is equidistant (the same distance) from its endpoints. Conversely, a point equidistant from the endpoints is on the perpendicular bisector."
    },
    steps: [
      { title: "Look for both marks", body: "A perpendicular bisector needs a right angle and two equal halves. One mark alone is not enough." },
      { title: "Join the point to both endpoints", body: "If $P$ is on the perpendicular bisector of $\\overline{AB}$, then $PA = PB$. Write that as an equation." },
      { title: "Use the converse to place a point", body: "If you know that $PA = PB$, then $P$ is on the perpendicular bisector. You do not need to see a right angle." },
      { title: "For distance to a line, find the right angle", body: "The distance from a point to a line is measured along the segment that is perpendicular to the line." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "Bisector or Perpendicular Bisector?",
      left: { title: "Bisector only", latex: r`AM = MB`, summary: "The line passes through the midpoint at any angle. $PA$ and $PB$ can be different." },
      right: { title: "Perpendicular bisector", latex: r`AM = MB,\; \overline{PM} \perp \overline{AB}`, summary: "The line passes through the midpoint at a right angle. $PA = PB$ for every point $P$ on it." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Using Equal Distances",
        prompt: "$P$ is on the perpendicular bisector of $\\overline{AB}$. $PA = 4x + 3$ and $PB = 6x - 9$. Find $PA$.",
        steps: [
          { latex: r`6x - 9 = 4x + 3`, annotation: "A point on the perpendicular bisector is equidistant from the endpoints, so $PB = PA$." },
          { latex: r`2x - 9 = 3`, annotation: "Subtract $4x$ from both sides." },
          { latex: r`2x = 12, \quad x = 6`, annotation: "Add 9 to both sides. Then divide both sides by 2." },
          { latex: r`PA = 4(6) + 3 = 27`, annotation: "The question asks for the length. Check: $6(6) - 9 = 27$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Which Added Fact Is Enough?",
        prompt: "$M$ is the midpoint of $\\overline{AB}$, and $m\\angle PMA = (3x + 30)^\\circ$. Which added fact would prove that $P$ is on the perpendicular bisector of $\\overline{AB}$: $AB = 2 \\cdot AM$, $x = 15$, or $x = 20$?",
        visual: EXAMPLE_PICTURES["U3.S4 added"],
        steps: [
          { annotation: "$M$ is already the midpoint. What is missing is a right angle at $M$, or a reason that $PA = PB$." },
          { annotation: "$AB = 2 \\cdot AM$ is not enough. It only says again that $M$ is the midpoint, and a line through the midpoint can be slanted." },
          { latex: r`3x + 30 = 90`, annotation: "A right angle measures 90°, so set the expression equal to 90." },
          { latex: r`3x = 60, \quad x = 20`, annotation: "Subtract 30 from both sides. Then divide both sides by 3. So $x = 20$ is enough. When $x = 15$, the angle is $3(15) + 30 = 75$ degrees, which is not a right angle." },
          { latex: r`2x + 7 = 5x - 8 \;\Rightarrow\; x = 5`, annotation: "The other way is equal distances. If a question gives $PA = 2x + 7$ and $PB = 5x - 8$ instead, $x = 5$ makes both 17. That is enough by the converse, with no right angle given." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 3: Working Backward to Place a Point",
        prompt: "$QA = 17$, $QB = 17$, and $M$ is the midpoint of $\\overline{AB}$. Prove that line $QM$ is the perpendicular bisector of $\\overline{AB}$.",
        steps: [
          { annotation: "Start at the end. Two points determine a line, so it is enough to show that $Q$ and $M$ are both on the perpendicular bisector." },
          { latex: r`QA = QB = 17`, annotation: "$Q$ is equidistant from $A$ and $B$. By the converse, $Q$ is on the perpendicular bisector." },
          { latex: r`MA = MB`, annotation: "$M$ is the midpoint, so it is also equidistant from $A$ and $B$. By the converse, $M$ is on the perpendicular bisector." },
          { annotation: "There is exactly one line through $Q$ and $M$, so line $QM$ is the perpendicular bisector. This works when $Q$ and $M$ are two different points." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 4: Finding the Distance to a Line",
        prompt: "Points $W$, $X$ and $Y$ are on line $n$. Which segment gives the distance from $Q$ to line $n$, and what is that distance?",
        visual: EXAMPLE_PICTURES["U3.S4 distance"],
        steps: [
          { annotation: "Look for the segment that is perpendicular to the line. The figure is turned, so do not look for the one that goes straight up." },
          { latex: r`\overline{QX} \perp n`, annotation: "The right-angle mark is at $X$, so $\\overline{QX}$ gives the distance." },
          { latex: r`12 < 13, \quad 12 < 15`, annotation: "The distance is 12. The slanted segments, 13 and 15, are both longer." }
        ]
      }
    ],
    traps: [
      { title: "Measuring along a slanted segment", text: "A slanted segment from a point to a line is longer than the distance. Find the right-angle mark, even when the figure is turned.", wrongLatex: r`\text{distance} = PA = 13`, rightLatex: r`\text{distance} = PM = 12` },
      { title: "Assuming that every bisector is perpendicular", text: "A bisector passes through the midpoint, but it can meet the segment at any angle. Look for a right angle or for equal distances." }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "$M$ is the midpoint of $\\overline{AB}$, and $P$ is a point that is not on $\\overline{AB}$. A student was given $PA = 10$ and tried to find $PB$. Find the first line that contains a mistake.",
      lines: [
        { text: "$M$ is the midpoint, so $AM = MB$." },
        { text: "Line $PM$ passes through $M$, so it bisects $\\overline{AB}$." },
        { text: "So line $PM$ is the perpendicular bisector of $\\overline{AB}$." },
        { text: "$P$ is on the perpendicular bisector, so $PB = 10$." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "Nothing says that the line meets the segment at a right angle.", correct: true },
        { label: "A line through the midpoint of a segment does not bisect the segment.", correct: false },
        { label: "Every point has the same distance to both endpoints of any segment.", correct: false }
      ],
      counterexample: "Let $A$ be $(-5, 0)$, $B$ be $(5, 0)$ and $P$ be $(3, 6)$. Line $PM$ bisects $\\overline{AB}$ at a slant. $PA = \\sqrt{8^2 + 6^2} = 10$, but $PB = \\sqrt{2^2 + 6^2} = \\sqrt{40}$, which is about 6.3."
    },
    widgets: [],
    visual: PICTURES["U3.S4"]!,
    hasWordScaffold: false,
    refresherId: null
  },

  "U3.S5": {
    id: "U3.S5",
    unit: "U3",
    title: "Triangle Angle Sum, Exterior Angles & Added Lines",
    estimatedMinutes: 23,
    prereqs: ["U3.S1"],
    whyItMatters:
      "You have used the fact that the angles of a triangle add to 180° since middle school. Now you can prove it. The proof adds one new line to the figure, and that same move solves problems that look impossible at first, like the zigzag in the picture.",
    intuition:
      "In the picture, $m \\parallel n$ and the path from $A$ to $P$ to $B$ bends between them. Picture it first without the dashed line. The known angles, 38° at $A$ and 47° at $B$, are not at $P$, so there seems to be no way to find $\\angle APB$. Now draw the dashed line through $P$ parallel to $m$ and $n$. It splits $\\angle APB$ into two parts. By alternate interior angles, one part is 38° and the other is 47°. So $\\angle APB$ is $38 + 47 = 85$ degrees.\n\nThe same move works in a triangle. Draw a line through one vertex, parallel to the opposite side. Alternate interior angles place copies of the other two angles beside the third. Together the three make a straight line, which is 180°.\n\nYou may add a line only when you know that it exists. Here the reason is the **Parallel Postulate**: through a point not on a line, there is exactly one line parallel to the given line. So draw the dashed line parallel to $m$. It is also parallel to $n$, because two lines parallel to the same line are parallel to each other (the Transitive Property of Parallel Lines).\n\nNow take a triangle with angles 50°, 60° and 70°, and extend one side past the 70° corner. The new angle outside the triangle is an **exterior angle** of the triangle. It forms a straight line with the 70° angle, so it measures $180 - 70 = 110$ degrees. The two angles that are not beside it are called its **remote interior angles**, and $50 + 60$ is also 110.\n\nThat happens in every triangle. The two remote angles and the third angle add to 180°. The exterior angle and that same third angle also add to 180°. So the exterior angle equals the sum of the two remote angles.",
    keyRule: {
      label: "Triangle Angle Sum and Exterior Angles",
      latex: r`m\angle A + m\angle B + m\angle C = 180^\circ, \quad m\angle_{\text{ext at } C} = m\angle A + m\angle B`,
      summary: "The angles of a triangle add to 180°. An exterior angle, made by extending one side, equals the sum of the two angles that are not beside it (the remote interior angles)."
    },
    steps: [
      { title: "Decide which fact fits", body: "Three angles inside a triangle add to 180°. An angle outside, made by extending a side, is an exterior angle." },
      { title: "For an exterior angle, find the two remote angles", body: "They are the two angles inside the triangle that are not beside the exterior angle. Add them. This works because the remote angles and the angle beside the exterior angle add to 180°, and so do the exterior angle and the angle beside it." },
      { title: "If nothing connects, add a line", body: "Between parallel lines, draw a line through the bend parallel to one of them. In a proof, the reason is the Parallel Postulate. The new line is parallel to the other one too, by the Transitive Property of Parallel Lines." },
      { title: "Check with 180°", body: "The exterior angle and the angle beside it are a linear pair, so they must add to 180°." }
    ],
    microLabId: null,
    contrastCard: {
      type: "contrast-card",
      title: "The Angle Beside It or the Two Remote Angles?",
      left: { title: "The angle beside it", latex: r`m\angle_{\text{ext}} + 70^\circ = 180^\circ`, summary: "The exterior angle and the 70° angle beside it are a linear pair. They add to 180°." },
      right: { title: "The two remote angles", latex: r`m\angle_{\text{ext}} = 50^\circ + 60^\circ`, summary: "The other two angles are 50° and 60°. Their sum is the exterior angle, 110°." }
    },
    examples: [
      {
        type: "worked-example",
        title: "Example 1: Proving the Triangle Angle Sum Theorem",
        prompt: "Prove that the angles of triangle $ABC$ add to 180°.",
        visual: EXAMPLE_PICTURES["U3.S5 sum"],
        steps: [
          { latex: r`k \parallel \overline{AB}`, annotation: "Draw line $k$ through $C$ parallel to $\\overline{AB}$. Reason: Parallel Postulate. Call the angles at $C$ on each side of the triangle angle 4 (beside $\\overline{AC}$) and angle 5 (beside $\\overline{BC}$)." },
          { latex: r`\angle 4 \cong \angle A, \quad \angle 5 \cong \angle B`, annotation: "Sides $\\overline{AC}$ and $\\overline{BC}$ are transversals. Reason: Alternate Interior Angles Theorem." },
          { latex: r`m\angle 4 + m\angle C + m\angle 5 = 180^\circ`, annotation: "The three angles at $C$ form a straight line. Here $\\angle C$ means the angle inside the triangle." },
          { latex: r`m\angle A + m\angle C + m\angle B = 180^\circ`, annotation: "Replace angles 4 and 5 with the angles they match. Reason: Substitution Property." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 2: Finding x in a Triangle",
        prompt: "The angles of triangle $RST$ measure 64°, 59° and $3x^\\circ$. Find $x$.",
        visual: EXAMPLE_PICTURES["U3.S5 find"],
        steps: [
          { latex: r`64 + 59 + 3x = 180`, annotation: "The three angles of a triangle add to 180°." },
          { latex: r`123 + 3x = 180`, annotation: "Add the known angles." },
          { latex: r`3x = 57, \quad x = 19`, annotation: "Subtract 123 from both sides. Then divide both sides by 3." },
          { latex: r`64 + 59 + 57 = 180`, annotation: "Check. The third angle is $3(19) = 57$ degrees. The question asks for $x$, so the answer is 19, not 57." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 3: An Exterior Angle With Expressions",
        prompt: "Side $\\overline{AC}$ of triangle $ABC$ is extended to $D$. $m\\angle A = (2x + 10)^\\circ$, $m\\angle B = (3x + 5)^\\circ$ and $m\\angle BCD = (7x - 25)^\\circ$. Find $m\\angle BCD$.",
        visual: EXAMPLE_PICTURES["U3.S5 exterior"],
        steps: [
          { latex: r`7x - 25 = (2x + 10) + (3x + 5)`, annotation: "The exterior angle equals the sum of the two remote angles, $\\angle A$ and $\\angle B$." },
          { latex: r`7x - 25 = 5x + 15`, annotation: "Combine like terms." },
          { latex: r`2x = 40, \quad x = 20`, annotation: "Subtract $5x$ from both sides and add 25 to both sides. Then divide both sides by 2." },
          { latex: r`7(20) - 25 = 115`, annotation: "Angle $BCD$ measures 115°. Check: $\\angle A$ is 50° and $\\angle B$ is 65°, and $50 + 65 = 115$." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 4: A Bend With an Obtuse Angle",
        prompt: "Lines $m$ and $n$ are parallel, and $P$ is between them. $m\\angle EAP = 140^\\circ$ and $m\\angle DBP = 55^\\circ$. Find $m\\angle APB$.",
        visual: EXAMPLE_PICTURES["U3.S5 bend"],
        steps: [
          { latex: r`180 - 140 = 40`, annotation: "Angle $EAP$ and the acute angle beside it at $A$ are a linear pair, so the acute angle is 40°." },
          { annotation: "Draw a line through $P$ parallel to $m$. Reason: Parallel Postulate. It is also parallel to $n$. Reason: Transitive Property of Parallel Lines." },
          { latex: r`40^\circ \text{ and } 55^\circ`, annotation: "These are the two parts of $\\angle APB$. Reason: Alternate Interior Angles Theorem." },
          { latex: r`m\angle APB = 40 + 55 = 95`, annotation: "Add the parts. Angle $APB$ measures 95°." }
        ]
      },
      {
        type: "worked-example",
        title: "Example 5: A Bend With Expressions",
        prompt: "Lines $m$ and $n$ are parallel, and $P$ is between them. $m\\angle CAP = (3x + 5)^\\circ$, $m\\angle DBP = (3x + 15)^\\circ$ and $m\\angle APB = (7x + 5)^\\circ$. Find $m\\angle APB$.",
        visual: EXAMPLE_PICTURES["U3.S5 expressions"],
        steps: [
          { annotation: "Draw a line through $P$ parallel to $m$. Reason: Parallel Postulate. It is also parallel to $n$. Reason: Transitive Property of Parallel Lines. By the Alternate Interior Angles Theorem, the two parts of $\\angle APB$ are congruent to $\\angle CAP$ and $\\angle DBP$." },
          { latex: r`7x + 5 = (3x + 5) + (3x + 15)`, annotation: "The whole angle is the sum of its two parts." },
          { latex: r`7x + 5 = 6x + 20`, annotation: "Combine like terms." },
          { latex: r`x = 15`, annotation: "Subtract $6x$ and 5 from both sides." },
          { latex: r`7(15) + 5 = 110`, annotation: "Angle $APB$ measures 110°. Check: the parts are $3(15) + 5 = 50$ and $3(15) + 15 = 60$, and $50 + 60 = 110$." }
        ]
      }
    ],
    traps: [
      { title: "Making the exterior angle equal the angle beside it", text: "Those two form a linear pair, so they add to 180°. They are equal only when both are right angles.", wrongLatex: r`m\angle_{\text{ext}} = 70^\circ`, rightLatex: r`m\angle_{\text{ext}} = 180^\circ - 70^\circ = 110^\circ` },
      { title: "Adding a line without a reason", text: "Say how you know the line exists. For a parallel line through a point not on the given line, the reason is the Parallel Postulate." }
    ],
    errorDebugger: {
      type: "error-debugger",
      title: "Spot the First Mistake",
      prompt: "In triangle $ABC$, $m\\angle A = 48^\\circ$ and $m\\angle B = 75^\\circ$. Side $\\overline{AC}$ is extended to $D$. A student found $m\\angle BCD$. Find the first line that contains a mistake.",
      lines: [
        { text: "$48 + 75 = 123$." },
        { text: "The angle inside the triangle at $C$ is $180 - 123 = 57$ degrees." },
        { text: "The exterior angle at $C$ is beside it, so $m\\angle BCD = 57^\\circ$." }
      ],
      errorLineIndex: 2,
      reasons: [
        { label: "Angles side by side on a straight line add to 180°.", correct: true },
        { label: "The angles inside a triangle add to 360°, so the angle at $C$ is wrong.", correct: false },
        { label: "The exterior angle equals the difference of the two remote angles.", correct: false }
      ],
      counterexample: "The exterior angle is $180 - 57 = 123$ degrees. That matches the sum of the remote angles, $48 + 75 = 123$.",
      fixedLatex: r`m\angle BCD = 180^\circ - 57^\circ = 123^\circ`
    },
    widgets: [],
    visual: PICTURES["U3.S5"]!,
    hasWordScaffold: false,
    refresherId: null
  }
};
