# Skill 4.4 Proof Bank Draft: Proving Triangles Congruent

**Skill:** 4.4 Proving Triangles Congruent (`geo.proof.triangle_congruence`, G-SRT.B.5)  
**Status:** Draft for review (16 proof families)  
**Scope:** Uses only facts from Units 1–3 and 4.1–4.3 plus basic properties of equality and congruence. No CPCTC (4.5), no isosceles triangle theorem (5.1), no midsegments (5.2), and no parallelogram theorems (Unit 6).

## Overview

| # | Title | Criterion | Difficulty | Lines | Key Part-Finding Methods |
| ---: | --- | :---: | --- | ---: | --- |
| 1 | Shared Side in a Tilted Kite | SSS | Standard (Level 1–2) | 4 | Shared side (Reflexive) |
| 2 | Vertical Angles Between Congruent Sides | SAS | Standard (Level 1–2) | 4 | Vertical angles |
| 3 | Midpoint and Vertical Angles | ASA | Standard (Level 1–2) | 5 | Midpoint, vertical angles |
| 4 | Angle Bisector and Shared Non-Included Side | AAS | Standard (Level 1–2) | 5 | Angle bisector, shared non-included side |
| 5 | Parallel Opposite Sides and a Shared Diagonal | SAS | Medium (Level 2) | 5 | Parallel lines (Alternate Interior), shared diagonal |
| 6 | Perpendicular Altitude and Shared Leg | HL | Medium (Level 2) | 6 | Perpendicular lines, shared leg |
| 7 | Midpoint and Transitive Side Congruence | SSS | Medium (Level 2) | 7 | Midpoint, Transitive Property of Congruence |
| 8 | Two Pairs of Parallel Sides and a Shared Diagonal | ASA | Medium (Level 2) | 6 | Two pairs of parallel lines (Alternate Interior), shared diagonal |
| 9 | Corresponding Angles Along a Base with a Midpoint | AAS | Medium (Level 2) | 6 | Parallel lines (Corresponding Angles), midpoint |
| 10 | Given Right Angles and a Shared Hypotenuse | HL | Medium (Level 2) | 5 | Given right angles, shared hypotenuse |
| 11 | Adding a Shared Segment for SAS | SAS | Hard (Level 3) | 8 | Adding a shared segment (Segment Addition + Addition Property) |
| 12 | Subtracting a Shared Segment for SSS | SSS | Hard (Level 3) | 8 | Subtracting a shared segment (Segment Addition + Subtraction Property) |
| 13 | Adding a Shared Angle at a Common Vertex | SAS | Hard (Level 3) | 8 | Adding a shared angle (Angle Addition + Addition Property) |
| 14 | Subtracting an Overlapping Angle for ASA | ASA | Hard (Level 3) | 8 | Subtracting a shared angle (Angle Addition + Subtraction Property) |
| 15 | Overlapping Triangles with Shared Angle and Linear Pairs | AAS | Hard (Level 3) | 7 | Overlapping triangles, shared angle, Linear Pair + Congruent Supplements |
| 16 | Perpendicular Bisector Theorem and Right Triangles | HL | Hard (Level 3) | 8 | Perpendicular Bisector Theorem (3.4), two perpendiculars |

**Criteria distribution:** SSS (3), SAS (4), ASA (3), AAS (3), HL (3).  
**Length mix:** 4 lines (2), 5 lines (4), 6 lines (3), 7 lines (2), 8 lines (5).  
**Hard proofs:** 6 (Proofs 11–16).

## Proof 1: Shared Side in a Tilted Kite

- **Criterion:** SSS · **Difficulty:** Standard (Level 1–2) · **Lines:** 4
- **How this argument differs:** Uses two pairs of given congruent sides together with a shared side via the Reflexive Property of Congruence to establish SSS directly.

### Figure
- **Coordinates:** $P(0, 0)$, $Q(1, 5)$, $R(7, 7)$, $S(5, 1)$
- **Segments drawn:** $\overline{PQ}$, $\overline{QR}$, $\overline{RS}$, $\overline{SP}$, $\overline{PR}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{PQ}$ and $\overline{PS}$
  - 2 tick marks on $\overline{QR}$ and $\overline{SR}$

### Givens and Prove
- **Given:** $\overline{PQ} \cong \overline{PS}$ (`s1`); $\overline{QR} \cong \overline{SR}$ (`s2`)
- **Prove:** $\triangle PQR \cong \triangle PSR$ (`s4`)

### Statement Choices (7)
- `s1`: $\overline{PQ} \cong \overline{PS}$
- `s2`: $\overline{QR} \cong \overline{SR}$
- `s3`: $\overline{PR} \cong \overline{PR}$
- `s4`: $\triangle PQR \cong \triangle PSR$
- `s5`: $\angle Q \cong \angle S$
- `s6`: $\angle QPR \cong \angle SPR$
- `s7`: $\overline{PQ} \cong \overline{QR}$

### Reason Choices (6)
- `r1`: Given
- `r2`: Reflexive Property of Congruence
- `r3`: Side-Side-Side (SSS) Congruence Theorem
- `r4`: Side-Angle-Side (SAS) Congruence Theorem
- `r5`: Definition of Congruent Triangles
- `r6`: Symmetric Property of Congruence

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{PQ} \cong \overline{PS}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{QR} \cong \overline{SR}$ (`s2`) | Given (`r1`) | — |
| 3 | $\overline{PR} \cong \overline{PR}$ (`s3`) | Reflexive Property of Congruence (`r2`) | — |
| 4 | $\triangle PQR \cong \triangle PSR$ (`s4`) | Side-Side-Side (SSS) Congruence Theorem (`r3`) | Line 1, Line 2, Line 3 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s3` ($\overline{PR} \cong \overline{PR}$) | Figure-supported fact |
| `s1`, `s2`, `s3` | `r3` (Side-Side-Side (SSS) Congruence Theorem) | `s4` ($\triangle PQR \cong \triangle PSR$) | Used in sample proof |
| `s1`, `s2`, `s5` | `r4` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle PQR \cong \triangle PSR$) | Alternative / reverse route |
| `s1`, `s3`, `s6` | `r4` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle PQR \cong \triangle PSR$) | Alternative / reverse route |
| `s4` | `r5` (Definition of Congruent Triangles) | `s1` ($\overline{PQ} \cong \overline{PS}$) | Circular (starts from conclusion) |
| `s4` | `r5` (Definition of Congruent Triangles) | `s2` ($\overline{QR} \cong \overline{SR}$) | Circular (starts from conclusion) |
| `s4` | `r5` (Definition of Congruent Triangles) | `s5` ($\angle Q \cong \angle S$) | Circular (starts from conclusion) |
| `s4` | `r5` (Definition of Congruent Triangles) | `s6` ($\angle QPR \cong \angle SPR$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s4` ($\triangle PQR \cong \triangle PSR$) with `r3` (Side-Side-Side (SSS) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** Side-Side-Side needs all three pairs of congruent sides stated on earlier lines. Check whether the shared side has been written yet.
- **Wrong line:** `s5` ($\angle Q \cong \angle S$) with `r5` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You can only use the Definition of Congruent Triangles after proving that $\triangle PQR \cong \triangle PSR$.
- **Wrong line:** `s4` ($\triangle PQR \cong \triangle PSR$) with `r4` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Side-Angle-Side requires a congruent angle included between two pairs of congruent sides, and no angle congruence is given here.

### Hints
1. **Plan:** Show all three pairs of corresponding sides are congruent so you can use Side-Side-Side (SSS).
2. **First supported step:** Start with a given pair of congruent sides, or state that the shared side $\overline{PR}$ is congruent to itself.

## Proof 2: Vertical Angles Between Congruent Sides

- **Criterion:** SAS · **Difficulty:** Standard (Level 1–2) · **Lines:** 4
- **How this argument differs:** Uses two intersecting segments to obtain vertical angles included between two given pairs of congruent sides for SAS.

### Figure
- **Coordinates:** $A(-3, 2)$, $B(-1, -3)$, $C(0, 0)$, $D(3, -2)$, $E(1, 3)$
- **Segments drawn:** $\overline{AD}$, $\overline{BE}$, $\overline{AB}$, $\overline{DE}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AC}$ and $\overline{DC}$
  - 2 tick marks on $\overline{BC}$ and $\overline{EC}$

### Givens and Prove
- **Given:** $\overline{AC} \cong \overline{DC}$ (`s1`); $\overline{BC} \cong \overline{EC}$ (`s2`)
- **Prove:** $\triangle ABC \cong \triangle DEC$ (`s4`)

### Statement Choices (8)
- `s1`: $\overline{AC} \cong \overline{DC}$
- `s2`: $\overline{BC} \cong \overline{EC}$
- `s3`: $\angle ACB \cong \angle DCE$
- `s4`: $\triangle ABC \cong \triangle DEC$
- `s5`: $\overline{AB} \cong \overline{DE}$
- `s6`: $\angle A \cong \angle D$
- `s7`: $\angle B \cong \angle E$
- `s8`: $\triangle ABC \cong \triangle EDC$

### Reason Choices (7)
- `r1`: Given
- `r2`: Vertical Angles Theorem
- `r3`: Side-Angle-Side (SAS) Congruence Theorem
- `r4`: Side-Side-Side (SSS) Congruence Theorem
- `r5`: Angle-Side-Angle (ASA) Congruence Theorem
- `r6`: Definition of Congruent Triangles
- `r7`: Reflexive Property of Congruence

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AC} \cong \overline{DC}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{BC} \cong \overline{EC}$ (`s2`) | Given (`r1`) | — |
| 3 | $\angle ACB \cong \angle DCE$ (`s3`) | Vertical Angles Theorem (`r2`) | — |
| 4 | $\triangle ABC \cong \triangle DEC$ (`s4`) | Side-Angle-Side (SAS) Congruence Theorem (`r3`) | Line 1, Line 2, Line 3 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Vertical Angles Theorem) | `s3` ($\angle ACB \cong \angle DCE$) | Figure-supported fact |
| `s1`, `s2`, `s3` | `r3` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DEC$) | Used in sample proof |
| `s1`, `s5`, `s6` | `r3` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s2`, `s5`, `s7` | `r3` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s1`, `s2`, `s5` | `r4` (Side-Side-Side (SSS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s1`, `s3`, `s6` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s2`, `s3`, `s7` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s5`, `s6`, `s7` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s4` | `r6` (Definition of Congruent Triangles) | `s1` ($\overline{AC} \cong \overline{DC}$) | Circular (starts from conclusion) |
| `s4` | `r6` (Definition of Congruent Triangles) | `s2` ($\overline{BC} \cong \overline{EC}$) | Circular (starts from conclusion) |
| `s4` | `r6` (Definition of Congruent Triangles) | `s3` ($\angle ACB \cong \angle DCE$) | Circular (starts from conclusion) |
| `s4` | `r6` (Definition of Congruent Triangles) | `s5` ($\overline{AB} \cong \overline{DE}$) | Circular (starts from conclusion) |
| `s4` | `r6` (Definition of Congruent Triangles) | `s6` ($\angle A \cong \angle D$) | Circular (starts from conclusion) |
| `s4` | `r6` (Definition of Congruent Triangles) | `s7` ($\angle B \cong \angle E$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s4` ($\triangle ABC \cong \triangle DEC$) with `r3` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** Side-Angle-Side requires both pairs of congruent sides and the included congruent angle to be stated before concluding congruence.
- **Wrong line:** `s5` ($\overline{AB} \cong \overline{DE}$) with `r6` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** Matching sides follow from the Definition of Congruent Triangles only after you prove $\triangle ABC \cong \triangle DEC$.
- **Wrong line:** `s3` ($\angle ACB \cong \angle DCE$) with `r7` (Reflexive Property of Congruence) — **Tag:** `reason_mismatch`  
  **Feedback:** The Reflexive Property of Congruence applies to a single angle or segment shared by both triangles, not two opposite angles formed by crossing segments.

### Hints
1. **Plan:** Pair the two given congruent sides with the included angles formed where the segments cross to apply Side-Angle-Side (SAS).
2. **First supported step:** Segments $\overline{AD}$ and $\overline{BE}$ intersect at $C$, so $\angle ACB \cong \angle DCE$ by the Vertical Angles Theorem.

## Proof 3: Midpoint and Vertical Angles

- **Criterion:** ASA · **Difficulty:** Standard (Level 1–2) · **Lines:** 5
- **How this argument differs:** Combines a midpoint (to get the included side) with vertical angles and a given angle pair to prove congruence by ASA.

### Figure
- **Coordinates:** $J(-4, 1)$, $K(-2, 5)$, $M(0, 0)$, $L(4, -1)$, $N(2, -5)$
- **Segments drawn:** $\overline{JL}$, $\overline{KN}$, $\overline{JK}$, $\overline{LN}$
- **Marks shown (matching the givens):**
  - 1 arc on $\angle J$ and $\angle L$
  - Note: $M$ is stated as the midpoint of $\overline{JL}$ in the givens; no tick marks are pre-drawn on $\overline{JM}$ and $\overline{LM}$ because congruence is deduced from the midpoint definition

### Givens and Prove
- **Given:** $\angle J \cong \angle L$ (`s1`); $M$ is the midpoint of $\overline{JL}$ (`s2`)
- **Prove:** $\triangle JKM \cong \triangle LNM$ (`s5`)

### Statement Choices (8)
- `s1`: $\angle J \cong \angle L$
- `s2`: $M$ is the midpoint of $\overline{JL}$
- `s3`: $\overline{JM} \cong \overline{LM}$
- `s4`: $\angle JMK \cong \angle LMN$
- `s5`: $\triangle JKM \cong \triangle LNM$
- `s6`: $\overline{KM} \cong \overline{NM}$
- `s7`: $\angle K \cong \angle N$
- `s8`: $\triangle JKM \cong \triangle NLM$

### Reason Choices (7)
- `r1`: Given
- `r2`: Definition of Midpoint
- `r3`: Vertical Angles Theorem
- `r4`: Angle-Side-Angle (ASA) Congruence Theorem
- `r5`: Angle-Angle-Side (AAS) Congruence Theorem
- `r6`: Side-Angle-Side (SAS) Congruence Theorem
- `r7`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\angle J \cong \angle L$ (`s1`) | Given (`r1`) | — |
| 2 | $M$ is the midpoint of $\overline{JL}$ (`s2`) | Given (`r1`) | — |
| 3 | $\overline{JM} \cong \overline{LM}$ (`s3`) | Definition of Midpoint (`r2`) | Line 2 |
| 4 | $\angle JMK \cong \angle LMN$ (`s4`) | Vertical Angles Theorem (`r3`) | — |
| 5 | $\triangle JKM \cong \triangle LNM$ (`s5`) | Angle-Side-Angle (ASA) Congruence Theorem (`r4`) | Line 1, Line 3, Line 4 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s2` | `r2` (Definition of Midpoint) | `s3` ($\overline{JM} \cong \overline{LM}$) | Used in sample proof |
| *(figure only)* | `r3` (Vertical Angles Theorem) | `s4` ($\angle JMK \cong \angle LMN$) | Figure-supported fact |
| `s1`, `s3`, `s4` | `r4` (Angle-Side-Angle (ASA) Congruence Theorem) | `s5` ($\triangle JKM \cong \triangle LNM$) | Used in sample proof |
| `s1`, `s4`, `s6` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle JKM \cong \triangle LNM$) | Alternative / reverse route |
| `s1`, `s7`, `s3` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle JKM \cong \triangle LNM$) | Alternative / reverse route |
| `s4`, `s7`, `s3` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle JKM \cong \triangle LNM$) | Alternative / reverse route |
| `s1`, `s7`, `s6` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle JKM \cong \triangle LNM$) | Alternative / reverse route |
| `s4`, `s6`, `s7` | `r4` (Angle-Side-Angle (ASA) Congruence Theorem) | `s5` ($\triangle JKM \cong \triangle LNM$) | Alternative / reverse route |
| `s3`, `s4`, `s6` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle JKM \cong \triangle LNM$) | Alternative / reverse route |
| `s5` | `r7` (Definition of Congruent Triangles) | `s1` ($\angle J \cong \angle L$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s3` ($\overline{JM} \cong \overline{LM}$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s4` ($\angle JMK \cong \angle LMN$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s6` ($\overline{KM} \cong \overline{NM}$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s7` ($\angle K \cong \angle N$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s3` ($\overline{JM} \cong \overline{LM}$) with `r2` (Definition of Midpoint) — **Tag:** `given_not_used`  
  **Feedback:** State the given fact that $M$ is the midpoint of $\overline{JL}$ before using the Definition of Midpoint.
- **Wrong line:** `s5` ($\triangle JKM \cong \triangle LNM$) with `r5` (Angle-Angle-Side (AAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Check where $\overline{JM}$ sits relative to $\angle J$ and $\angle JMK$: it connects their vertices, so it is the included side.
- **Wrong line:** `s6` ($\overline{KM} \cong \overline{NM}$) with `r7` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot claim $\overline{KM} \cong \overline{NM}$ from congruent triangles until $\triangle JKM \cong \triangle LNM$ has been proved.

### Hints
1. **Plan:** Use the midpoint to get a pair of congruent sides and the crossing segments to get vertical angles, setting up Angle-Side-Angle (ASA).
2. **First supported step:** Write that $M$ is the midpoint of $\overline{JL}$, then conclude $\overline{JM} \cong \overline{LM}$ by the Definition of Midpoint.

## Proof 4: Angle Bisector and Shared Non-Included Side

- **Criterion:** AAS · **Difficulty:** Standard (Level 1–2) · **Lines:** 5
- **How this argument differs:** Uses an angle bisector to create a second pair of congruent angles alongside a shared non-included side for AAS.

### Figure
- **Coordinates:** $U(0, 0)$, $V(0, 5)$, $W(6, 3)$, $Z(4, -3)$
- **Segments drawn:** $\overline{UV}$, $\overline{VW}$, $\overline{WZ}$, $\overline{ZU}$, $\overline{UW}$
- **Marks shown (matching the givens):**
  - 1 arc on $\angle V$ and $\angle Z$
  - Note: $\overrightarrow{UW}$ bisecting $\angle VUZ$ is stated in the givens; arcs at $U$ are not pre-drawn because congruence is deduced from the definition

### Givens and Prove
- **Given:** $\angle V \cong \angle Z$ (`s1`); $\overrightarrow{UW}$ bisects $\angle VUZ$ (`s2`)
- **Prove:** $\triangle UVW \cong \triangle UZW$ (`s5`)

### Statement Choices (8)
- `s1`: $\angle V \cong \angle Z$
- `s2`: $\overrightarrow{UW}$ bisects $\angle VUZ$
- `s3`: $\angle VUW \cong \angle ZUW$
- `s4`: $\overline{UW} \cong \overline{UW}$
- `s5`: $\triangle UVW \cong \triangle UZW$
- `s6`: $\angle UWV \cong \angle UWZ$
- `s7`: $\overline{UV} \cong \overline{UZ}$
- `s8`: $\triangle UVW \cong \triangle WZU$

### Reason Choices (7)
- `r1`: Given
- `r2`: Definition of Angle Bisector
- `r3`: Reflexive Property of Congruence
- `r4`: Angle-Angle-Side (AAS) Congruence Theorem
- `r5`: Angle-Side-Angle (ASA) Congruence Theorem
- `r6`: Side-Angle-Side (SAS) Congruence Theorem
- `r7`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\angle V \cong \angle Z$ (`s1`) | Given (`r1`) | — |
| 2 | $\overrightarrow{UW}$ bisects $\angle VUZ$ (`s2`) | Given (`r1`) | — |
| 3 | $\angle VUW \cong \angle ZUW$ (`s3`) | Definition of Angle Bisector (`r2`) | Line 2 |
| 4 | $\overline{UW} \cong \overline{UW}$ (`s4`) | Reflexive Property of Congruence (`r3`) | — |
| 5 | $\triangle UVW \cong \triangle UZW$ (`s5`) | Angle-Angle-Side (AAS) Congruence Theorem (`r4`) | Line 1, Line 3, Line 4 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s2` | `r2` (Definition of Angle Bisector) | `s3` ($\angle VUW \cong \angle ZUW$) | Used in sample proof |
| *(figure only)* | `r3` (Reflexive Property of Congruence) | `s4` ($\overline{UW} \cong \overline{UW}$) | Figure-supported fact |
| `s1`, `s3`, `s4` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle UVW \cong \triangle UZW$) | Used in sample proof |
| `s1`, `s3`, `s7` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s5` ($\triangle UVW \cong \triangle UZW$) | Alternative / reverse route |
| `s3`, `s4`, `s6` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s5` ($\triangle UVW \cong \triangle UZW$) | Alternative / reverse route |
| `s1`, `s6`, `s4` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle UVW \cong \triangle UZW$) | Alternative / reverse route |
| `s1`, `s6`, `s7` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle UVW \cong \triangle UZW$) | Alternative / reverse route |
| `s3`, `s6`, `s7` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle UVW \cong \triangle UZW$) | Alternative / reverse route |
| `s3`, `s4`, `s7` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle UVW \cong \triangle UZW$) | Alternative / reverse route |
| `s5` | `r7` (Definition of Congruent Triangles) | `s1` ($\angle V \cong \angle Z$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s3` ($\angle VUW \cong \angle ZUW$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s6` ($\angle UWV \cong \angle UWZ$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s7` ($\overline{UV} \cong \overline{UZ}$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s3` ($\angle VUW \cong \angle ZUW$) with `r2` (Definition of Angle Bisector) — **Tag:** `given_not_used`  
  **Feedback:** State that $\overrightarrow{UW}$ bisects $\angle VUZ$ before using the Definition of Angle Bisector.
- **Wrong line:** `s5` ($\triangle UVW \cong \triangle UZW$) with `r5` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The shared side $\overline{UW}$ lies opposite $\angle V$ and $\angle Z$, not between $\angle V$ and $\angle VUW$, so ASA does not match these parts.
- **Wrong line:** `s7` ($\overline{UV} \cong \overline{UZ}$) with `r7` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot state $\overline{UV} \cong \overline{UZ}$ using the Definition of Congruent Triangles before proving $\triangle UVW \cong \triangle UZW$.

### Hints
1. **Plan:** Use the angle bisector to get a second congruent angle pair and pair it with the shared non-included side $\overline{UW}$ for Angle-Angle-Side (AAS).
2. **First supported step:** State the given that $\overrightarrow{UW}$ bisects $\angle VUZ$, then conclude $\angle VUW \cong \angle ZUW$ by the Definition of Angle Bisector.

## Proof 5: Parallel Opposite Sides and a Shared Diagonal

- **Criterion:** SAS · **Difficulty:** Medium (Level 2) · **Lines:** 5
- **How this argument differs:** Derives the included angle from one pair of parallel segments cut by a shared diagonal via the Alternate Interior Angles Theorem.

### Figure
- **Coordinates:** $F(0, 1)$, $G(5, 2)$, $H(6, 6)$, $J(1, 5)$
- **Segments drawn:** $\overline{FG}$, $\overline{GH}$, $\overline{HJ}$, $\overline{JF}$, $\overline{FH}$
- **Marks shown (matching the givens):**
  - 1 parallel arrow on $\overline{FG}$ and $\overline{JH}$
  - 1 tick mark on $\overline{FG}$ and $\overline{JH}$

### Givens and Prove
- **Given:** $\overline{FG} \cong \overline{JH}$ (`s1`); $\overline{FG} \parallel \overline{JH}$ (`s2`)
- **Prove:** $\triangle FGH \cong \triangle HJF$ (`s5`)

### Statement Choices (8)
- `s1`: $\overline{FG} \cong \overline{JH}$
- `s2`: $\overline{FG} \parallel \overline{JH}$
- `s3`: $\angle GFH \cong \angle JHF$
- `s4`: $\overline{FH} \cong \overline{HF}$
- `s5`: $\triangle FGH \cong \triangle HJF$
- `s6`: $\angle GHF \cong \angle JFH$
- `s7`: $\overline{GH} \cong \overline{JF}$
- `s8`: $\triangle FGH \cong \triangle FJH$

### Reason Choices (8)
- `r1`: Given
- `r2`: Alternate Interior Angles Theorem
- `r3`: Converse of the Alternate Interior Angles Theorem
- `r4`: Reflexive Property of Congruence
- `r5`: Side-Angle-Side (SAS) Congruence Theorem
- `r6`: Side-Side-Side (SSS) Congruence Theorem
- `r7`: Definition of Congruent Triangles
- `r8`: Corresponding Angles Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{FG} \cong \overline{JH}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{FG} \parallel \overline{JH}$ (`s2`) | Given (`r1`) | — |
| 3 | $\angle GFH \cong \angle JHF$ (`s3`) | Alternate Interior Angles Theorem (`r2`) | Line 2 |
| 4 | $\overline{FH} \cong \overline{HF}$ (`s4`) | Reflexive Property of Congruence (`r4`) | — |
| 5 | $\triangle FGH \cong \triangle HJF$ (`s5`) | Side-Angle-Side (SAS) Congruence Theorem (`r5`) | Line 1, Line 3, Line 4 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s2` | `r2` (Alternate Interior Angles Theorem) | `s3` ($\angle GFH \cong \angle JHF$) | Used in sample proof |
| `s3` | `r3` (Converse of the Alternate Interior Angles Theorem) | `s2` ($\overline{FG} \parallel \overline{JH}$) | Alternative / reverse route |
| *(figure only)* | `r4` (Reflexive Property of Congruence) | `s4` ($\overline{FH} \cong \overline{HF}$) | Figure-supported fact |
| `s1`, `s3`, `s4` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle FGH \cong \triangle HJF$) | Used in sample proof |
| `s4`, `s6`, `s7` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle FGH \cong \triangle HJF$) | Alternative / reverse route |
| `s1`, `s4`, `s7` | `r6` (Side-Side-Side (SSS) Congruence Theorem) | `s5` ($\triangle FGH \cong \triangle HJF$) | Alternative / reverse route |
| `s5` | `r7` (Definition of Congruent Triangles) | `s1` ($\overline{FG} \cong \overline{JH}$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s3` ($\angle GFH \cong \angle JHF$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s6` ($\angle GHF \cong \angle JFH$) | Circular (starts from conclusion) |
| `s5` | `r7` (Definition of Congruent Triangles) | `s7` ($\overline{GH} \cong \overline{JF}$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s3` ($\angle GFH \cong \angle JHF$) with `r3` (Converse of the Alternate Interior Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The converse proves lines are parallel from congruent angles. Here the segments are already parallel, and you are concluding congruent angles.
- **Wrong line:** `s3` ($\angle GFH \cong \angle JHF$) with `r8` (Corresponding Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Check the positions of $\angle GFH$ and $\angle JHF$: they lie between the parallel segments on opposite sides of transversal $\overline{FH}$.
- **Wrong line:** `s7` ($\overline{GH} \cong \overline{JF}$) with `r7` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot claim $\overline{GH} \cong \overline{JF}$ from congruent triangles until $\triangle FGH \cong \triangle HJF$ is proved.

### Hints
1. **Plan:** Use the parallel segments and the shared diagonal $\overline{FH}$ to get an included pair of alternate interior angles for Side-Angle-Side (SAS).
2. **First supported step:** Since $\overline{FG} \parallel \overline{JH}$ is given and $\overline{FH}$ crosses both, conclude $\angle GFH \cong \angle JHF$ by the Alternate Interior Angles Theorem.

## Proof 6: Perpendicular Altitude and Shared Leg

- **Criterion:** HL · **Difficulty:** Medium (Level 2) · **Lines:** 6
- **How this argument differs:** Uses perpendicular segments to establish right angles and right triangles, combining a shared leg with given congruent hypotenuses for HL.

### Figure
- **Coordinates:** $A(-3, 1)$, $B(2, 6)$, $C(3, -1)$, $D(0, 0)$
- **Segments drawn:** $\overline{AC}$, $\overline{AB}$, $\overline{CB}$, $\overline{BD}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle ADB$ (indicating $\overline{BD} \perp \overline{AC}$)
  - 1 tick mark on $\overline{AB}$ and $\overline{CB}$

### Givens and Prove
- **Given:** $\overline{BD} \perp \overline{AC}$ (`s1`); $\overline{AB} \cong \overline{CB}$ (`s4`)
- **Prove:** $\triangle ABD \cong \triangle CBD$ (`s6`)

### Statement Choices (9)
- `s1`: $\overline{BD} \perp \overline{AC}$
- `s2`: $\angle ADB$ and $\angle CDB$ are right angles
- `s3`: $\triangle ABD$ and $\triangle CBD$ are right triangles
- `s4`: $\overline{AB} \cong \overline{CB}$
- `s5`: $\overline{BD} \cong \overline{BD}$
- `s6`: $\triangle ABD \cong \triangle CBD$
- `s7`: $\angle ADB \cong \angle CDB$
- `s8`: $\overline{AD} \cong \overline{CD}$
- `s9`: $\triangle ABD \cong \triangle BCD$

### Reason Choices (10)
- `r1`: Given
- `r2`: Definition of Perpendicular Lines
- `r3`: Definition of Right Triangle
- `r4`: Reflexive Property of Congruence
- `r5`: Hypotenuse-Leg (HL) Congruence Theorem
- `r6`: Side-Side-Angle (SSA)
- `r7`: Right Angle Congruence Theorem
- `r8`: Side-Angle-Side (SAS) Congruence Theorem
- `r9`: Side-Side-Side (SSS) Congruence Theorem
- `r10`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{BD} \perp \overline{AC}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle ADB$ and $\angle CDB$ are right angles (`s2`) | Definition of Perpendicular Lines (`r2`) | Line 1 |
| 3 | $\triangle ABD$ and $\triangle CBD$ are right triangles (`s3`) | Definition of Right Triangle (`r3`) | Line 2 |
| 4 | $\overline{AB} \cong \overline{CB}$ (`s4`) | Given (`r1`) | — |
| 5 | $\overline{BD} \cong \overline{BD}$ (`s5`) | Reflexive Property of Congruence (`r4`) | — |
| 6 | $\triangle ABD \cong \triangle CBD$ (`s6`) | Hypotenuse-Leg (HL) Congruence Theorem (`r5`) | Line 3, Line 4, Line 5 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Perpendicular Lines) | `s2` ($\angle ADB$ and $\angle CDB$ are right angles) | Used in sample proof |
| `s2` | `r3` (Definition of Right Triangle) | `s3` ($\triangle ABD$ and $\triangle CBD$ are right triangles) | Used in sample proof |
| `s2` | `r7` (Right Angle Congruence Theorem) | `s7` ($\angle ADB \cong \angle CDB$) | Alternative / reverse route |
| *(figure only)* | `r4` (Reflexive Property of Congruence) | `s5` ($\overline{BD} \cong \overline{BD}$) | Figure-supported fact |
| `s3`, `s4`, `s5` | `r5` (Hypotenuse-Leg (HL) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle CBD$) | Used in sample proof |
| `s3`, `s4`, `s8` | `r5` (Hypotenuse-Leg (HL) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle CBD$) | Alternative / reverse route |
| `s5`, `s7`, `s8` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle CBD$) | Alternative / reverse route |
| `s4`, `s5`, `s8` | `r9` (Side-Side-Side (SSS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle CBD$) | Alternative / reverse route |
| `s6` | `r10` (Definition of Congruent Triangles) | `s4` ($\overline{AB} \cong \overline{CB}$) | Circular (starts from conclusion) |
| `s6` | `r10` (Definition of Congruent Triangles) | `s7` ($\angle ADB \cong \angle CDB$) | Circular (starts from conclusion) |
| `s6` | `r10` (Definition of Congruent Triangles) | `s8` ($\overline{AD} \cong \overline{CD}$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s6` ($\triangle ABD \cong \triangle CBD$) with `r5` (Hypotenuse-Leg (HL) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** Hypotenuse-Leg requires showing that both triangles are right triangles, along with congruent hypotenuses and congruent legs, before concluding congruence.
- **Wrong line:** `s6` ($\triangle ABD \cong \triangle CBD$) with `r6` (Side-Side-Angle (SSA)) — **Tag:** `reason_mismatch`  
  **Feedback:** Side-Side-Angle (SSA) is not a valid triangle congruence theorem. For right triangles with congruent hypotenuses and legs, use the theorem specific to right triangles.
- **Wrong line:** `s6` ($\triangle ABD \cong \triangle CBD$) with `r8` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The right angles $\angle ADB$ and $\angle CDB$ are not included between $\overline{AB}$ and $\overline{BD}$, so SAS does not apply to those two sides.

### Hints
1. **Plan:** Show that both triangles are right triangles, then pair the given congruent hypotenuses with the shared leg $\overline{BD}$ for Hypotenuse-Leg (HL).
2. **First supported step:** Use the given $\overline{BD} \perp \overline{AC}$ to state that $\angle ADB$ and $\angle CDB$ are right angles.

## Proof 7: Midpoint and Transitive Side Congruence

- **Criterion:** SSS · **Difficulty:** Medium (Level 2) · **Lines:** 7
- **How this argument differs:** Combines a midpoint with the Transitive Property of Congruence across an auxiliary segment $\overline{AD}$ to establish all three side pairs for SSS without vertical angles.

### Figure
- **Coordinates:** $A(-4, -2)$, $B(0, 5)$, $C(4, 2)$, $D(-4, 3)$, $M(0, 0)$
- **Segments drawn:** $\overline{AC}$, $\overline{AB}$, $\overline{BM}$, $\overline{CD}$, $\overline{DM}$, $\overline{AD}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AB}$ and $\overline{CD}$
  - 2 tick marks on $\overline{BM}$, $\overline{DM}$, and $\overline{AD}$
  - Note: $M$ is stated as the midpoint of $\overline{AC}$ in the givens; $B$, $M$, and $D$ are not collinear

### Givens and Prove
- **Given:** $M$ is the midpoint of $\overline{AC}$ (`s1`); $\overline{BM} \cong \overline{AD}$ (`s3`); $\overline{DM} \cong \overline{AD}$ (`s4`); $\overline{AB} \cong \overline{CD}$ (`s6`)
- **Prove:** $\triangle ABM \cong \triangle CDM$ (`s7`)

### Statement Choices (10)
- `s1`: $M$ is the midpoint of $\overline{AC}$
- `s2`: $\overline{AM} \cong \overline{CM}$
- `s3`: $\overline{BM} \cong \overline{AD}$
- `s4`: $\overline{DM} \cong \overline{AD}$
- `s5`: $\overline{BM} \cong \overline{DM}$
- `s6`: $\overline{AB} \cong \overline{CD}$
- `s7`: $\triangle ABM \cong \triangle CDM$
- `s8`: $\angle AMB \cong \angle CMD$
- `s9`: $\angle ABM \cong \angle CDM$
- `s10`: $\triangle ABM \cong \triangle DCM$

### Reason Choices (8)
- `r1`: Given
- `r2`: Definition of Midpoint
- `r3`: Transitive Property of Congruence
- `r4`: Side-Side-Side (SSS) Congruence Theorem
- `r5`: Side-Angle-Side (SAS) Congruence Theorem
- `r6`: Vertical Angles Theorem
- `r7`: Definition of Congruent Triangles
- `r8`: Reflexive Property of Congruence

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $M$ is the midpoint of $\overline{AC}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{AM} \cong \overline{CM}$ (`s2`) | Definition of Midpoint (`r2`) | Line 1 |
| 3 | $\overline{BM} \cong \overline{AD}$ (`s3`) | Given (`r1`) | — |
| 4 | $\overline{DM} \cong \overline{AD}$ (`s4`) | Given (`r1`) | — |
| 5 | $\overline{BM} \cong \overline{DM}$ (`s5`) | Transitive Property of Congruence (`r3`) | Line 3, Line 4 |
| 6 | $\overline{AB} \cong \overline{CD}$ (`s6`) | Given (`r1`) | — |
| 7 | $\triangle ABM \cong \triangle CDM$ (`s7`) | Side-Side-Side (SSS) Congruence Theorem (`r4`) | Line 2, Line 5, Line 6 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Midpoint) | `s2` ($\overline{AM} \cong \overline{CM}$) | Used in sample proof |
| `s3`, `s4` | `r3` (Transitive Property of Congruence) | `s5` ($\overline{BM} \cong \overline{DM}$) | Used in sample proof |
| `s3`, `s5` | `r3` (Transitive Property of Congruence) | `s4` ($\overline{DM} \cong \overline{AD}$) | Alternative / reverse route |
| `s4`, `s5` | `r3` (Transitive Property of Congruence) | `s3` ($\overline{BM} \cong \overline{AD}$) | Alternative / reverse route |
| `s2`, `s5`, `s6` | `r4` (Side-Side-Side (SSS) Congruence Theorem) | `s7` ($\triangle ABM \cong \triangle CDM$) | Used in sample proof |
| `s2`, `s5`, `s8` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle ABM \cong \triangle CDM$) | Alternative / reverse route |
| `s5`, `s6`, `s9` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle ABM \cong \triangle CDM$) | Alternative / reverse route |
| `s7` | `r7` (Definition of Congruent Triangles) | `s2` ($\overline{AM} \cong \overline{CM}$) | Circular (starts from conclusion) |
| `s7` | `r7` (Definition of Congruent Triangles) | `s5` ($\overline{BM} \cong \overline{DM}$) | Circular (starts from conclusion) |
| `s7` | `r7` (Definition of Congruent Triangles) | `s6` ($\overline{AB} \cong \overline{CD}$) | Circular (starts from conclusion) |
| `s7` | `r7` (Definition of Congruent Triangles) | `s8` ($\angle AMB \cong \angle CMD$) | Circular (starts from conclusion) |
| `s7` | `r7` (Definition of Congruent Triangles) | `s9` ($\angle ABM \cong \angle CDM$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s8` ($\angle AMB \cong \angle CMD$) with `r6` (Vertical Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Vertical angles are formed by two straight intersecting lines. Here $B$, $M$, and $D$ do not lie on a single straight line.
- **Wrong line:** `s5` ($\overline{BM} \cong \overline{DM}$) with `r8` (Reflexive Property of Congruence) — **Tag:** `reason_mismatch`  
  **Feedback:** The Reflexive Property of Congruence states that one segment is congruent to itself. Linking two different segments through $\overline{AD}$ uses a different property.
- **Wrong line:** `s7` ($\triangle ABM \cong \triangle CDM$) with `r4` (Side-Side-Side (SSS) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** Before using Side-Side-Side, every pair of corresponding sides—including $\overline{AM} \cong \overline{CM}$ and $\overline{BM} \cong \overline{DM}$—must appear on its own earlier line.

### Hints
1. **Plan:** Use the midpoint to get one pair of sides and link $\overline{BM}$ and $\overline{DM}$ through $\overline{AD}$ to complete Side-Side-Side (SSS).
2. **First supported step:** State that $M$ is the midpoint of $\overline{AC}$, then write $\overline{AM} \cong \overline{CM}$ by the Definition of Midpoint.

## Proof 8: Two Pairs of Parallel Sides and a Shared Diagonal

- **Criterion:** ASA · **Difficulty:** Medium (Level 2) · **Lines:** 6
- **How this argument differs:** Applies the Alternate Interior Angles Theorem twice to two distinct pairs of parallel sides cut by a shared diagonal to obtain ASA.

### Figure
- **Coordinates:** $W(1, 0)$, $X(0, 4)$, $Y(5, 6)$, $Z(6, 2)$
- **Segments drawn:** $\overline{WX}$, $\overline{XY}$, $\overline{YZ}$, $\overline{ZW}$, $\overline{WY}$
- **Marks shown (matching the givens):**
  - 1 parallel arrow on $\overline{WX}$ and $\overline{ZY}$
  - 2 parallel arrows on $\overline{XY}$ and $\overline{WZ}$

### Givens and Prove
- **Given:** $\overline{WX} \parallel \overline{ZY}$ (`s1`); $\overline{XY} \parallel \overline{WZ}$ (`s3`)
- **Prove:** $\triangle WXY \cong \triangle YZW$ (`s6`)

### Statement Choices (9)
- `s1`: $\overline{WX} \parallel \overline{ZY}$
- `s2`: $\angle XWY \cong \angle ZYW$
- `s3`: $\overline{XY} \parallel \overline{WZ}$
- `s4`: $\angle XYW \cong \angle ZWY$
- `s5`: $\overline{WY} \cong \overline{YW}$
- `s6`: $\triangle WXY \cong \triangle YZW$
- `s7`: $\angle X \cong \angle Z$
- `s8`: $\overline{WX} \cong \overline{ZY}$
- `s9`: $\triangle WXY \cong \triangle WZY$

### Reason Choices (8)
- `r1`: Given
- `r2`: Alternate Interior Angles Theorem
- `r3`: Converse of the Alternate Interior Angles Theorem
- `r4`: Reflexive Property of Congruence
- `r5`: Angle-Side-Angle (ASA) Congruence Theorem
- `r6`: Angle-Angle-Side (AAS) Congruence Theorem
- `r7`: Angle-Angle-Angle (AAA)
- `r8`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{WX} \parallel \overline{ZY}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle XWY \cong \angle ZYW$ (`s2`) | Alternate Interior Angles Theorem (`r2`) | Line 1 |
| 3 | $\overline{XY} \parallel \overline{WZ}$ (`s3`) | Given (`r1`) | — |
| 4 | $\angle XYW \cong \angle ZWY$ (`s4`) | Alternate Interior Angles Theorem (`r2`) | Line 3 |
| 5 | $\overline{WY} \cong \overline{YW}$ (`s5`) | Reflexive Property of Congruence (`r4`) | — |
| 6 | $\triangle WXY \cong \triangle YZW$ (`s6`) | Angle-Side-Angle (ASA) Congruence Theorem (`r5`) | Line 2, Line 4, Line 5 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Alternate Interior Angles Theorem) | `s2` ($\angle XWY \cong \angle ZYW$) | Used in sample proof |
| `s2` | `r3` (Converse of the Alternate Interior Angles Theorem) | `s1` ($\overline{WX} \parallel \overline{ZY}$) | Alternative / reverse route |
| `s3` | `r2` (Alternate Interior Angles Theorem) | `s4` ($\angle XYW \cong \angle ZWY$) | Used in sample proof |
| `s4` | `r3` (Converse of the Alternate Interior Angles Theorem) | `s3` ($\overline{XY} \parallel \overline{WZ}$) | Alternative / reverse route |
| *(figure only)* | `r4` (Reflexive Property of Congruence) | `s5` ($\overline{WY} \cong \overline{YW}$) | Figure-supported fact |
| `s2`, `s4`, `s5` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle WXY \cong \triangle YZW$) | Used in sample proof |
| `s2`, `s7`, `s5` | `r6` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle WXY \cong \triangle YZW$) | Alternative / reverse route |
| `s4`, `s7`, `s5` | `r6` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle WXY \cong \triangle YZW$) | Alternative / reverse route |
| `s2`, `s4`, `s8` | `r6` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle WXY \cong \triangle YZW$) | Alternative / reverse route |
| `s2`, `s7`, `s8` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle WXY \cong \triangle YZW$) | Alternative / reverse route |
| `s4`, `s7`, `s8` | `r6` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle WXY \cong \triangle YZW$) | Alternative / reverse route |
| `s6` | `r8` (Definition of Congruent Triangles) | `s2` ($\angle XWY \cong \angle ZYW$) | Circular (starts from conclusion) |
| `s6` | `r8` (Definition of Congruent Triangles) | `s4` ($\angle XYW \cong \angle ZWY$) | Circular (starts from conclusion) |
| `s6` | `r8` (Definition of Congruent Triangles) | `s7` ($\angle X \cong \angle Z$) | Circular (starts from conclusion) |
| `s6` | `r8` (Definition of Congruent Triangles) | `s8` ($\overline{WX} \cong \overline{ZY}$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s2` ($\angle XWY \cong \angle ZYW$) with `r2` (Alternate Interior Angles Theorem) — **Tag:** `given_not_used`  
  **Feedback:** State that $\overline{WX} \parallel \overline{ZY}$ before applying the Alternate Interior Angles Theorem.
- **Wrong line:** `s6` ($\triangle WXY \cong \triangle YZW$) with `r7` (Angle-Angle-Angle (AAA)) — **Tag:** `reason_mismatch`  
  **Feedback:** Angle-Angle-Angle (AAA) does not prove triangles congruent because triangles with the same angles can have different sizes.
- **Wrong line:** `s8` ($\overline{WX} \cong \overline{ZY}$) with `r8` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** Opposite sides cannot be declared congruent before proving $\triangle WXY \cong \triangle YZW$.

### Hints
1. **Plan:** Use each pair of parallel segments with diagonal $\overline{WY}$ to find alternate interior angles on both ends of the shared side, then use Angle-Side-Angle (ASA).
2. **First supported step:** Start with $\overline{WX} \parallel \overline{ZY}$ and conclude $\angle XWY \cong \angle ZYW$ by the Alternate Interior Angles Theorem.

## Proof 9: Corresponding Angles Along a Base with a Midpoint

- **Criterion:** AAS · **Difficulty:** Medium (Level 2) · **Lines:** 6
- **How this argument differs:** Uses the Corresponding Angles Theorem along a collinear base together with a midpoint and a given angle pair for AAS.

### Figure
- **Coordinates:** $A(0, 0)$, $B(1, 4)$, $C(3, 1)$, $D(4, 5)$, $E(6, 2)$
- **Segments drawn:** $\overline{AE}$, $\overline{AB}$, $\overline{BC}$, $\overline{CD}$, $\overline{DE}$
- **Marks shown (matching the givens):**
  - 1 parallel arrow on $\overline{AB}$ and $\overline{CD}$
  - 1 arc on $\angle B$ and $\angle D$
  - Note: $C$ is stated as the midpoint of $\overline{AE}$ in the givens

### Givens and Prove
- **Given:** $\overline{AB} \parallel \overline{CD}$ (`s1`); $C$ is the midpoint of $\overline{AE}$ (`s3`); $\angle B \cong \angle D$ (`s5`)
- **Prove:** $\triangle ABC \cong \triangle CDE$ (`s6`)

### Statement Choices (9)
- `s1`: $\overline{AB} \parallel \overline{CD}$
- `s2`: $\angle BAC \cong \angle DCE$
- `s3`: $C$ is the midpoint of $\overline{AE}$
- `s4`: $\overline{AC} \cong \overline{CE}$
- `s5`: $\angle B \cong \angle D$
- `s6`: $\triangle ABC \cong \triangle CDE$
- `s7`: $\angle BCA \cong \angle DEC$
- `s8`: $\overline{AB} \cong \overline{CD}$
- `s9`: $\triangle ABC \cong \triangle EDC$

### Reason Choices (8)
- `r1`: Given
- `r2`: Corresponding Angles Theorem
- `r3`: Alternate Interior Angles Theorem
- `r4`: Definition of Midpoint
- `r5`: Angle-Angle-Side (AAS) Congruence Theorem
- `r6`: Angle-Side-Angle (ASA) Congruence Theorem
- `r7`: Converse of the Corresponding Angles Theorem
- `r8`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AB} \parallel \overline{CD}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle BAC \cong \angle DCE$ (`s2`) | Corresponding Angles Theorem (`r2`) | Line 1 |
| 3 | $C$ is the midpoint of $\overline{AE}$ (`s3`) | Given (`r1`) | — |
| 4 | $\overline{AC} \cong \overline{CE}$ (`s4`) | Definition of Midpoint (`r4`) | Line 3 |
| 5 | $\angle B \cong \angle D$ (`s5`) | Given (`r1`) | — |
| 6 | $\triangle ABC \cong \triangle CDE$ (`s6`) | Angle-Angle-Side (AAS) Congruence Theorem (`r5`) | Line 2, Line 4, Line 5 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Corresponding Angles Theorem) | `s2` ($\angle BAC \cong \angle DCE$) | Used in sample proof |
| `s2` | `r7` (Converse of the Corresponding Angles Theorem) | `s1` ($\overline{AB} \parallel \overline{CD}$) | Alternative / reverse route |
| `s3` | `r4` (Definition of Midpoint) | `s4` ($\overline{AC} \cong \overline{CE}$) | Used in sample proof |
| `s2`, `s4`, `s5` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Used in sample proof |
| `s2`, `s4`, `s7` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s2`, `s5`, `s8` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s4`, `s5`, `s7` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s2`, `s7`, `s8` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s5`, `s7`, `s8` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s6` | `r8` (Definition of Congruent Triangles) | `s2` ($\angle BAC \cong \angle DCE$) | Circular (starts from conclusion) |
| `s6` | `r8` (Definition of Congruent Triangles) | `s4` ($\overline{AC} \cong \overline{CE}$) | Circular (starts from conclusion) |
| `s6` | `r8` (Definition of Congruent Triangles) | `s5` ($\angle B \cong \angle D$) | Circular (starts from conclusion) |
| `s6` | `r8` (Definition of Congruent Triangles) | `s7` ($\angle BCA \cong \angle DEC$) | Circular (starts from conclusion) |
| `s6` | `r8` (Definition of Congruent Triangles) | `s8` ($\overline{AB} \cong \overline{CD}$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s2` ($\angle BAC \cong \angle DCE$) with `r3` (Alternate Interior Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** $\angle BAC$ and $\angle DCE$ sit in matching positions on the same side of transversal $\overline{AE}$, not on opposite sides between the parallel segments.
- **Wrong line:** `s6` ($\triangle ABC \cong \triangle CDE$) with `r6` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Check whether $\overline{AC}$ connects the vertices of $\angle BAC$ and $\angle B$. Because it lies opposite $\angle B$, the side is not included.
- **Wrong line:** `s7` ($\angle BCA \cong \angle DEC$) with `r8` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot conclude $\angle BCA \cong \angle DEC$ from the Definition of Congruent Triangles before proving $\triangle ABC \cong \triangle CDE$.

### Hints
1. **Plan:** Use the parallel segments for corresponding angles and the midpoint for a congruent non-included side, then apply Angle-Angle-Side (AAS).
2. **First supported step:** From $\overline{AB} \parallel \overline{CD}$ cut by $\overline{AE}$, state $\angle BAC \cong \angle DCE$ by the Corresponding Angles Theorem.

## Proof 10: Given Right Angles and a Shared Hypotenuse

- **Criterion:** HL · **Difficulty:** Medium (Level 2) · **Lines:** 5
- **How this argument differs:** Starts from marked right angles at opposite vertices and uses a shared diagonal as the hypotenuse (rather than a leg) to prove HL.

### Figure
- **Coordinates:** $E(0, 3)$, $F(6, 0)$, $G(8, 4)$, $H(2, 7)$
- **Segments drawn:** $\overline{EF}$, $\overline{FG}$, $\overline{GH}$, $\overline{HE}$, $\overline{EG}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle F$ and 1 right-angle square at $\angle H$
  - 1 tick mark on $\overline{EF}$ and $\overline{GH}$

### Givens and Prove
- **Given:** $\angle F$ and $\angle H$ are right angles (`s1`); $\overline{EF} \cong \overline{GH}$ (`s4`)
- **Prove:** $\triangle EFG \cong \triangle GHE$ (`s5`)

### Statement Choices (8)
- `s1`: $\angle F$ and $\angle H$ are right angles
- `s2`: $\triangle EFG$ and $\triangle GHE$ are right triangles
- `s3`: $\overline{EG} \cong \overline{GE}$
- `s4`: $\overline{EF} \cong \overline{GH}$
- `s5`: $\triangle EFG \cong \triangle GHE$
- `s6`: $\angle F \cong \angle H$
- `s7`: $\overline{FG} \cong \overline{HE}$
- `s8`: $\triangle EFG \cong \triangle EHG$

### Reason Choices (9)
- `r1`: Given
- `r2`: Definition of Right Triangle
- `r3`: Reflexive Property of Congruence
- `r4`: Hypotenuse-Leg (HL) Congruence Theorem
- `r5`: Right Angle Congruence Theorem
- `r6`: Side-Angle-Side (SAS) Congruence Theorem
- `r7`: Side-Side-Side (SSS) Congruence Theorem
- `r8`: Side-Side-Angle (SSA)
- `r9`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\angle F$ and $\angle H$ are right angles (`s1`) | Given (`r1`) | — |
| 2 | $\triangle EFG$ and $\triangle GHE$ are right triangles (`s2`) | Definition of Right Triangle (`r2`) | Line 1 |
| 3 | $\overline{EG} \cong \overline{GE}$ (`s3`) | Reflexive Property of Congruence (`r3`) | — |
| 4 | $\overline{EF} \cong \overline{GH}$ (`s4`) | Given (`r1`) | — |
| 5 | $\triangle EFG \cong \triangle GHE$ (`s5`) | Hypotenuse-Leg (HL) Congruence Theorem (`r4`) | Line 2, Line 3, Line 4 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Right Triangle) | `s2` ($\triangle EFG$ and $\triangle GHE$ are right triangles) | Used in sample proof |
| `s1` | `r5` (Right Angle Congruence Theorem) | `s6` ($\angle F \cong \angle H$) | Alternative / reverse route |
| *(figure only)* | `r3` (Reflexive Property of Congruence) | `s3` ($\overline{EG} \cong \overline{GE}$) | Figure-supported fact |
| `s2`, `s3`, `s4` | `r4` (Hypotenuse-Leg (HL) Congruence Theorem) | `s5` ($\triangle EFG \cong \triangle GHE$) | Used in sample proof |
| `s2`, `s3`, `s7` | `r4` (Hypotenuse-Leg (HL) Congruence Theorem) | `s5` ($\triangle EFG \cong \triangle GHE$) | Alternative / reverse route |
| `s4`, `s6`, `s7` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle EFG \cong \triangle GHE$) | Alternative / reverse route |
| `s3`, `s4`, `s7` | `r7` (Side-Side-Side (SSS) Congruence Theorem) | `s5` ($\triangle EFG \cong \triangle GHE$) | Alternative / reverse route |
| `s5` | `r9` (Definition of Congruent Triangles) | `s4` ($\overline{EF} \cong \overline{GH}$) | Circular (starts from conclusion) |
| `s5` | `r9` (Definition of Congruent Triangles) | `s6` ($\angle F \cong \angle H$) | Circular (starts from conclusion) |
| `s5` | `r9` (Definition of Congruent Triangles) | `s7` ($\overline{FG} \cong \overline{HE}$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s5` ($\triangle EFG \cong \triangle GHE$) with `r4` (Hypotenuse-Leg (HL) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** Hypotenuse-Leg requires stating that both triangles are right triangles, that their hypotenuses are congruent, and that a pair of legs is congruent.
- **Wrong line:** `s5` ($\triangle EFG \cong \triangle GHE$) with `r6` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Side-Angle-Side requires the congruent angle to lie between the two congruent sides. Here $\angle F$ is opposite the shared diagonal $\overline{EG}$.
- **Wrong line:** `s5` ($\triangle EFG \cong \triangle GHE$) with `r8` (Side-Side-Angle (SSA)) — **Tag:** `reason_mismatch`  
  **Feedback:** Side-Side-Angle (SSA) does not guarantee triangle congruence in general. Use the congruence theorem that applies specifically to right triangles.

### Hints
1. **Plan:** Identify both triangles as right triangles, then use the shared hypotenuse $\overline{EG}$ and the given congruent legs for Hypotenuse-Leg (HL).
2. **First supported step:** State the given that $\angle F$ and $\angle H$ are right angles, then conclude that $\triangle EFG$ and $\triangle GHE$ are right triangles.

## Proof 11: Adding a Shared Segment for SAS

- **Criterion:** SAS · **Difficulty:** Hard (Level 3) · **Lines:** 8
- **How this argument differs:** Uses the Addition Property of Equality and Segment Addition Postulate to add a shared middle segment $\overline{BC}$ to two equal outer segments before applying SAS.

### Figure
- **Coordinates:** $A(0, 0)$, $B(2, 1)$, $C(6, 3)$, $D(8, 4)$, $E(1, 5)$, $F(7, -1)$
- **Segments drawn:** $\overline{AD}$, $\overline{AE}$, $\overline{CE}$, $\overline{DF}$, $\overline{BF}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AB}$ and $\overline{CD}$
  - 2 tick marks on $\overline{AE}$ and $\overline{DF}$
  - 1 arc on $\angle A$ and $\angle D$

### Givens and Prove
- **Given:** $AB = CD$ (`s1`); $\overline{AE} \cong \overline{DF}$ (`s6`); $\angle A \cong \angle D$ (`s7`)
- **Prove:** $\triangle ACE \cong \triangle DBF$ (`s8`)

### Statement Choices (11)
- `s1`: $AB = CD$
- `s2`: $AB + BC = CD + BC$
- `s3`: $AB + BC = AC$ and $CD + BC = BD$
- `s4`: $AC = BD$
- `s5`: $\overline{AC} \cong \overline{BD}$
- `s6`: $\overline{AE} \cong \overline{DF}$
- `s7`: $\angle A \cong \angle D$
- `s8`: $\triangle ACE \cong \triangle DBF$
- `s9`: $\overline{CE} \cong \overline{BF}$
- `s10`: $\angle E \cong \angle F$
- `s11`: $\triangle ACE \cong \triangle BDF$

### Reason Choices (9)
- `r1`: Given
- `r2`: Addition Property of Equality
- `r3`: Segment Addition Postulate
- `r4`: Substitution Property of Equality
- `r5`: Definition of Congruent Segments
- `r6`: Side-Angle-Side (SAS) Congruence Theorem
- `r7`: Side-Side-Side (SSS) Congruence Theorem
- `r8`: Subtraction Property of Equality
- `r9`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $AB = CD$ (`s1`) | Given (`r1`) | — |
| 2 | $AB + BC = CD + BC$ (`s2`) | Addition Property of Equality (`r2`) | Line 1 |
| 3 | $AB + BC = AC$ and $CD + BC = BD$ (`s3`) | Segment Addition Postulate (`r3`) | — |
| 4 | $AC = BD$ (`s4`) | Substitution Property of Equality (`r4`) | Line 2, Line 3 |
| 5 | $\overline{AC} \cong \overline{BD}$ (`s5`) | Definition of Congruent Segments (`r5`) | Line 4 |
| 6 | $\overline{AE} \cong \overline{DF}$ (`s6`) | Given (`r1`) | — |
| 7 | $\angle A \cong \angle D$ (`s7`) | Given (`r1`) | — |
| 8 | $\triangle ACE \cong \triangle DBF$ (`s8`) | Side-Angle-Side (SAS) Congruence Theorem (`r6`) | Line 5, Line 6, Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Addition Property of Equality) | `s2` ($AB + BC = CD + BC$) | Used in sample proof |
| `s2` | `r8` (Subtraction Property of Equality) | `s1` ($AB = CD$) | Alternative / reverse route |
| *(figure only)* | `r3` (Segment Addition Postulate) | `s3` ($AB + BC = AC$ and $CD + BC = BD$) | Figure-supported fact |
| `s2`, `s3` | `r4` (Substitution Property of Equality) | `s4` ($AC = BD$) | Used in sample proof |
| `s1`, `s3` | `r4` (Substitution Property of Equality) | `s4` ($AC = BD$) | Alternative / reverse route |
| `s3`, `s4` | `r4` (Substitution Property of Equality) | `s2` ($AB + BC = CD + BC$) | Alternative / reverse route |
| `s4` | `r5` (Definition of Congruent Segments) | `s5` ($\overline{AC} \cong \overline{BD}$) | Used in sample proof |
| `s5` | `r5` (Definition of Congruent Segments) | `s4` ($AC = BD$) | Alternative / reverse route |
| `s5`, `s6`, `s7` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle ACE \cong \triangle DBF$) | Used in sample proof |
| `s6`, `s9`, `s10` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle ACE \cong \triangle DBF$) | Alternative / reverse route |
| `s5`, `s6`, `s9` | `r7` (Side-Side-Side (SSS) Congruence Theorem) | `s8` ($\triangle ACE \cong \triangle DBF$) | Alternative / reverse route |
| `s8` | `r9` (Definition of Congruent Triangles) | `s5` ($\overline{AC} \cong \overline{BD}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s6` ($\overline{AE} \cong \overline{DF}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s7` ($\angle A \cong \angle D$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s9` ($\overline{CE} \cong \overline{BF}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s10` ($\angle E \cong \angle F$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s8` ($\triangle ACE \cong \triangle DBF$) with `r6` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** $\overline{AB}$ and $\overline{CD}$ are only parts of the triangle sides. You must first prove $\overline{AC} \cong \overline{BD}$ before applying Side-Angle-Side.
- **Wrong line:** `s4` ($AC = BD$) with `r2` (Addition Property of Equality) — **Tag:** `reason_mismatch`  
  **Feedback:** The Addition Property of Equality gives $AB + BC = CD + BC$. Replacing those sums with $AC$ and $BD$ uses the Segment Addition Postulate and Substitution.
- **Wrong line:** `s9` ($\overline{CE} \cong \overline{BF}$) with `r9` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot claim $\overline{CE} \cong \overline{BF}$ from the Definition of Congruent Triangles before proving $\triangle ACE \cong \triangle DBF$.

### Hints
1. **Plan:** Add the shared length $BC$ to both sides of $AB = CD$ to build $\overline{AC} \cong \overline{BD}$, then apply Side-Angle-Side (SAS).
2. **First supported step:** Start with $AB = CD$ (Given), then add $BC$ to both sides using the Addition Property of Equality.

## Proof 12: Subtracting a Shared Segment for SSS

- **Criterion:** SSS · **Difficulty:** Hard (Level 3) · **Lines:** 8
- **How this argument differs:** Uses the Segment Addition Postulate and Subtraction Property of Equality to remove a shared middle segment $\overline{QR}$ from two equal overlapping segments for SSS.

### Figure
- **Coordinates:** $P(0, 4)$, $Q(3, 3)$, $R(9, 1)$, $S(12, 0)$, $T(2, 7)$, $U(10, -3)$
- **Segments drawn:** $\overline{PS}$, $\overline{PT}$, $\overline{QT}$, $\overline{SU}$, $\overline{RU}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{PT}$ and $\overline{SU}$
  - 2 tick marks on $\overline{QT}$ and $\overline{RU}$
  - Note: $PR = SQ$ is stated in the givens; overlapping segments $\overline{PR}$ and $\overline{SQ}$ are not marked with ticks to avoid ambiguity along $\overline{PS}$

### Givens and Prove
- **Given:** $PR = SQ$ (`s1`); $\overline{PT} \cong \overline{SU}$ (`s6`); $\overline{QT} \cong \overline{RU}$ (`s7`)
- **Prove:** $\triangle PQT \cong \triangle SRU$ (`s8`)

### Statement Choices (11)
- `s1`: $PR = SQ$
- `s2`: $PQ + QR = PR$ and $SR + QR = SQ$
- `s3`: $PQ + QR = SR + QR$
- `s4`: $PQ = SR$
- `s5`: $\overline{PQ} \cong \overline{SR}$
- `s6`: $\overline{PT} \cong \overline{SU}$
- `s7`: $\overline{QT} \cong \overline{RU}$
- `s8`: $\triangle PQT \cong \triangle SRU$
- `s9`: $\angle P \cong \angle S$
- `s10`: $\angle T \cong \angle U$
- `s11`: $\triangle PQT \cong \triangle RSU$

### Reason Choices (9)
- `r1`: Given
- `r2`: Segment Addition Postulate
- `r3`: Substitution Property of Equality
- `r4`: Subtraction Property of Equality
- `r5`: Definition of Congruent Segments
- `r6`: Side-Side-Side (SSS) Congruence Theorem
- `r7`: Addition Property of Equality
- `r8`: Side-Angle-Side (SAS) Congruence Theorem
- `r9`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $PR = SQ$ (`s1`) | Given (`r1`) | — |
| 2 | $PQ + QR = PR$ and $SR + QR = SQ$ (`s2`) | Segment Addition Postulate (`r2`) | — |
| 3 | $PQ + QR = SR + QR$ (`s3`) | Substitution Property of Equality (`r3`) | Line 1, Line 2 |
| 4 | $PQ = SR$ (`s4`) | Subtraction Property of Equality (`r4`) | Line 3 |
| 5 | $\overline{PQ} \cong \overline{SR}$ (`s5`) | Definition of Congruent Segments (`r5`) | Line 4 |
| 6 | $\overline{PT} \cong \overline{SU}$ (`s6`) | Given (`r1`) | — |
| 7 | $\overline{QT} \cong \overline{RU}$ (`s7`) | Given (`r1`) | — |
| 8 | $\triangle PQT \cong \triangle SRU$ (`s8`) | Side-Side-Side (SSS) Congruence Theorem (`r6`) | Line 5, Line 6, Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Segment Addition Postulate) | `s2` ($PQ + QR = PR$ and $SR + QR = SQ$) | Figure-supported fact |
| `s1`, `s2` | `r3` (Substitution Property of Equality) | `s3` ($PQ + QR = SR + QR$) | Used in sample proof |
| `s2`, `s3` | `r3` (Substitution Property of Equality) | `s1` ($PR = SQ$) | Alternative / reverse route |
| `s3` | `r4` (Subtraction Property of Equality) | `s4` ($PQ = SR$) | Used in sample proof |
| `s4` | `r7` (Addition Property of Equality) | `s3` ($PQ + QR = SR + QR$) | Alternative / reverse route |
| `s4` | `r5` (Definition of Congruent Segments) | `s5` ($\overline{PQ} \cong \overline{SR}$) | Used in sample proof |
| `s5` | `r5` (Definition of Congruent Segments) | `s4` ($PQ = SR$) | Alternative / reverse route |
| `s5`, `s6`, `s7` | `r6` (Side-Side-Side (SSS) Congruence Theorem) | `s8` ($\triangle PQT \cong \triangle SRU$) | Used in sample proof |
| `s5`, `s6`, `s9` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle PQT \cong \triangle SRU$) | Alternative / reverse route |
| `s6`, `s7`, `s10` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle PQT \cong \triangle SRU$) | Alternative / reverse route |
| `s8` | `r9` (Definition of Congruent Triangles) | `s5` ($\overline{PQ} \cong \overline{SR}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s6` ($\overline{PT} \cong \overline{SU}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s7` ($\overline{QT} \cong \overline{RU}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s9` ($\angle P \cong \angle S$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s10` ($\angle T \cong \angle U$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s4` ($PQ = SR$) with `r7` (Addition Property of Equality) — **Tag:** `reason_mismatch`  
  **Feedback:** You are removing the shared length $QR$ from both sides of $PQ + QR = SR + QR$, not adding it.
- **Wrong line:** `s8` ($\triangle PQT \cong \triangle SRU$) with `r6` (Side-Side-Side (SSS) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** $PR$ and $SQ$ are longer than the triangle sides $\overline{PQ}$ and $\overline{SR}$. Prove $\overline{PQ} \cong \overline{SR}$ before using Side-Side-Side.
- **Wrong line:** `s10` ($\angle T \cong \angle U$) with `r9` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot state $\angle T \cong \angle U$ by the Definition of Congruent Triangles before proving $\triangle PQT \cong \triangle SRU$.

### Hints
1. **Plan:** Express $PR$ and $SQ$ using $QR$, subtract $QR$ from both sides to get $\overline{PQ} \cong \overline{SR}$, and finish with Side-Side-Side (SSS).
2. **First supported step:** Write $PR = SQ$ (Given) and use the Segment Addition Postulate to write $PQ + QR = PR$ and $SR + QR = SQ$.

## Proof 13: Adding a Shared Angle at a Common Vertex

- **Criterion:** SAS · **Difficulty:** Hard (Level 3) · **Lines:** 8
- **How this argument differs:** Uses the Addition Property of Equality and Angle Addition Postulate to combine two given outer angles with a shared interior angle $\angle BOC$ for SAS.

### Figure
- **Coordinates:** $O(0, 0)$, $A(5, 1)$, $B(4, 2)$, $C(2, 4)$, $D(1, 5)$
- **Segments drawn:** $\overline{OA}$, $\overline{OB}$, $\overline{OC}$, $\overline{OD}$, $\overline{AC}$, $\overline{BD}$
- **Marks shown (matching the givens):**
  - 1 arc on $\angle AOB$ and $\angle DOC$
  - 1 tick mark on $\overline{OA}$ and $\overline{OD}$
  - 2 tick marks on $\overline{OC}$ and $\overline{OB}$

### Givens and Prove
- **Given:** $m\angle AOB = m\angle DOC$ (`s1`); $\overline{OA} \cong \overline{OD}$ (`s6`); $\overline{OC} \cong \overline{OB}$ (`s7`)
- **Prove:** $\triangle AOC \cong \triangle DOB$ (`s8`)

### Statement Choices (11)
- `s1`: $m\angle AOB = m\angle DOC$
- `s2`: $m\angle AOB + m\angle BOC = m\angle DOC + m\angle BOC$
- `s3`: $m\angle AOB + m\angle BOC = m\angle AOC$ and $m\angle DOC + m\angle BOC = m\angle DOB$
- `s4`: $m\angle AOC = m\angle DOB$
- `s5`: $\angle AOC \cong \angle DOB$
- `s6`: $\overline{OA} \cong \overline{OD}$
- `s7`: $\overline{OC} \cong \overline{OB}$
- `s8`: $\triangle AOC \cong \triangle DOB$
- `s9`: $\overline{AC} \cong \overline{DB}$
- `s10`: $\angle OAC \cong \angle ODB$
- `s11`: $\triangle AOC \cong \triangle BOD$

### Reason Choices (9)
- `r1`: Given
- `r2`: Addition Property of Equality
- `r3`: Angle Addition Postulate
- `r4`: Substitution Property of Equality
- `r5`: Definition of Congruent Angles
- `r6`: Side-Angle-Side (SAS) Congruence Theorem
- `r7`: Side-Side-Side (SSS) Congruence Theorem
- `r8`: Subtraction Property of Equality
- `r9`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $m\angle AOB = m\angle DOC$ (`s1`) | Given (`r1`) | — |
| 2 | $m\angle AOB + m\angle BOC = m\angle DOC + m\angle BOC$ (`s2`) | Addition Property of Equality (`r2`) | Line 1 |
| 3 | $m\angle AOB + m\angle BOC = m\angle AOC$ and $m\angle DOC + m\angle BOC = m\angle DOB$ (`s3`) | Angle Addition Postulate (`r3`) | — |
| 4 | $m\angle AOC = m\angle DOB$ (`s4`) | Substitution Property of Equality (`r4`) | Line 2, Line 3 |
| 5 | $\angle AOC \cong \angle DOB$ (`s5`) | Definition of Congruent Angles (`r5`) | Line 4 |
| 6 | $\overline{OA} \cong \overline{OD}$ (`s6`) | Given (`r1`) | — |
| 7 | $\overline{OC} \cong \overline{OB}$ (`s7`) | Given (`r1`) | — |
| 8 | $\triangle AOC \cong \triangle DOB$ (`s8`) | Side-Angle-Side (SAS) Congruence Theorem (`r6`) | Line 5, Line 6, Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Addition Property of Equality) | `s2` ($m\angle AOB + m\angle BOC = m\angle DOC + m\angle BOC$) | Used in sample proof |
| `s2` | `r8` (Subtraction Property of Equality) | `s1` ($m\angle AOB = m\angle DOC$) | Alternative / reverse route |
| *(figure only)* | `r3` (Angle Addition Postulate) | `s3` ($m\angle AOB + m\angle BOC = m\angle AOC$ and $m\angle DOC + m\angle BOC = m\angle DOB$) | Figure-supported fact |
| `s2`, `s3` | `r4` (Substitution Property of Equality) | `s4` ($m\angle AOC = m\angle DOB$) | Used in sample proof |
| `s1`, `s3` | `r4` (Substitution Property of Equality) | `s4` ($m\angle AOC = m\angle DOB$) | Alternative / reverse route |
| `s3`, `s4` | `r4` (Substitution Property of Equality) | `s2` ($m\angle AOB + m\angle BOC = m\angle DOC + m\angle BOC$) | Alternative / reverse route |
| `s4` | `r5` (Definition of Congruent Angles) | `s5` ($\angle AOC \cong \angle DOB$) | Used in sample proof |
| `s5` | `r5` (Definition of Congruent Angles) | `s4` ($m\angle AOC = m\angle DOB$) | Alternative / reverse route |
| `s5`, `s6`, `s7` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle AOC \cong \triangle DOB$) | Used in sample proof |
| `s6`, `s9`, `s10` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle AOC \cong \triangle DOB$) | Alternative / reverse route |
| `s6`, `s7`, `s9` | `r7` (Side-Side-Side (SSS) Congruence Theorem) | `s8` ($\triangle AOC \cong \triangle DOB$) | Alternative / reverse route |
| `s8` | `r9` (Definition of Congruent Triangles) | `s5` ($\angle AOC \cong \angle DOB$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s6` ($\overline{OA} \cong \overline{OD}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s7` ($\overline{OC} \cong \overline{OB}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s9` ($\overline{AC} \cong \overline{DB}$) | Circular (starts from conclusion) |
| `s8` | `r9` (Definition of Congruent Triangles) | `s10` ($\angle OAC \cong \angle ODB$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s8` ($\triangle AOC \cong \triangle DOB$) with `r6` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `criterion_before_parts`  
  **Feedback:** $\angle AOB$ and $\angle DOC$ are not the full included angles of $\triangle AOC$ and $\triangle DOB$. Prove $\angle AOC \cong \angle DOB$ first.
- **Wrong line:** `s4` ($m\angle AOC = m\angle DOB$) with `r3` (Angle Addition Postulate) — **Tag:** `reason_mismatch`  
  **Feedback:** The Angle Addition Postulate writes each whole angle as the sum of two adjacent parts. Combining that with the addition equation requires Substitution.
- **Wrong line:** `s9` ($\overline{AC} \cong \overline{DB}$) with `r9` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot claim $\overline{AC} \cong \overline{DB}$ from the Definition of Congruent Triangles before proving $\triangle AOC \cong \triangle DOB$.

### Hints
1. **Plan:** Add $m\angle BOC$ to both sides of $m\angle AOB = m\angle DOC$ to prove $\angle AOC \cong \angle DOB$, then use Side-Angle-Side (SAS).
2. **First supported step:** Start with $m\angle AOB = m\angle DOC$ (Given) and add $m\angle BOC$ to both sides by the Addition Property of Equality.

## Proof 14: Subtracting an Overlapping Angle for ASA

- **Criterion:** ASA · **Difficulty:** Hard (Level 3) · **Lines:** 8
- **How this argument differs:** Uses the Angle Addition Postulate and Subtraction Property of Equality to remove a shared overlapping angle $\angle CAD$ from two equal larger angles for ASA.

### Figure
- **Coordinates:** $A(0, 0)$, $B(5, -1)$, $C(9, 3)$, $D(3.8, 3.4)$, $E(3.0, 9.0)$
- **Segments drawn:** $\overline{AB}$, $\overline{BC}$, $\overline{AC}$, $\overline{AD}$, $\overline{DE}$, $\overline{AE}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AB}$ and $\overline{AD}$
  - 1 arc on $\angle B$ and $\angle D$
  - Note: $m\angle BAD = m\angle CAE$ is stated in the givens; overlapping angle arcs at $A$ are omitted to keep the vertex readable

### Givens and Prove
- **Given:** $m\angle BAD = m\angle CAE$ (`s1`); $\overline{AB} \cong \overline{AD}$ (`s6`); $\angle B \cong \angle D$ (`s7`)
- **Prove:** $\triangle ABC \cong \triangle ADE$ (`s8`)

### Statement Choices (11)
- `s1`: $m\angle BAD = m\angle CAE$
- `s2`: $m\angle BAC + m\angle CAD = m\angle BAD$ and $m\angle DAE + m\angle CAD = m\angle CAE$
- `s3`: $m\angle BAC + m\angle CAD = m\angle DAE + m\angle CAD$
- `s4`: $m\angle BAC = m\angle DAE$
- `s5`: $\angle BAC \cong \angle DAE$
- `s6`: $\overline{AB} \cong \overline{AD}$
- `s7`: $\angle B \cong \angle D$
- `s8`: $\triangle ABC \cong \triangle ADE$
- `s9`: $\overline{AC} \cong \overline{AE}$
- `s10`: $\angle C \cong \angle E$
- `s11`: $\triangle ABC \cong \triangle AED$

### Reason Choices (10)
- `r1`: Given
- `r2`: Angle Addition Postulate
- `r3`: Substitution Property of Equality
- `r4`: Subtraction Property of Equality
- `r5`: Definition of Congruent Angles
- `r6`: Angle-Side-Angle (ASA) Congruence Theorem
- `r7`: Angle-Angle-Side (AAS) Congruence Theorem
- `r8`: Addition Property of Equality
- `r9`: Side-Angle-Side (SAS) Congruence Theorem
- `r10`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $m\angle BAD = m\angle CAE$ (`s1`) | Given (`r1`) | — |
| 2 | $m\angle BAC + m\angle CAD = m\angle BAD$ and $m\angle DAE + m\angle CAD = m\angle CAE$ (`s2`) | Angle Addition Postulate (`r2`) | — |
| 3 | $m\angle BAC + m\angle CAD = m\angle DAE + m\angle CAD$ (`s3`) | Substitution Property of Equality (`r3`) | Line 1, Line 2 |
| 4 | $m\angle BAC = m\angle DAE$ (`s4`) | Subtraction Property of Equality (`r4`) | Line 3 |
| 5 | $\angle BAC \cong \angle DAE$ (`s5`) | Definition of Congruent Angles (`r5`) | Line 4 |
| 6 | $\overline{AB} \cong \overline{AD}$ (`s6`) | Given (`r1`) | — |
| 7 | $\angle B \cong \angle D$ (`s7`) | Given (`r1`) | — |
| 8 | $\triangle ABC \cong \triangle ADE$ (`s8`) | Angle-Side-Angle (ASA) Congruence Theorem (`r6`) | Line 5, Line 6, Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Angle Addition Postulate) | `s2` ($m\angle BAC + m\angle CAD = m\angle BAD$ and $m\angle DAE + m\angle CAD = m\angle CAE$) | Figure-supported fact |
| `s1`, `s2` | `r3` (Substitution Property of Equality) | `s3` ($m\angle BAC + m\angle CAD = m\angle DAE + m\angle CAD$) | Used in sample proof |
| `s2`, `s3` | `r3` (Substitution Property of Equality) | `s1` ($m\angle BAD = m\angle CAE$) | Alternative / reverse route |
| `s3` | `r4` (Subtraction Property of Equality) | `s4` ($m\angle BAC = m\angle DAE$) | Used in sample proof |
| `s4` | `r8` (Addition Property of Equality) | `s3` ($m\angle BAC + m\angle CAD = m\angle DAE + m\angle CAD$) | Alternative / reverse route |
| `s4` | `r5` (Definition of Congruent Angles) | `s5` ($\angle BAC \cong \angle DAE$) | Used in sample proof |
| `s5` | `r5` (Definition of Congruent Angles) | `s4` ($m\angle BAC = m\angle DAE$) | Alternative / reverse route |
| `s5`, `s6`, `s7` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s8` ($\triangle ABC \cong \triangle ADE$) | Used in sample proof |
| `s5`, `s6`, `s10` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s8` ($\triangle ABC \cong \triangle ADE$) | Alternative / reverse route |
| `s6`, `s7`, `s10` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s8` ($\triangle ABC \cong \triangle ADE$) | Alternative / reverse route |
| `s5`, `s7`, `s9` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s8` ($\triangle ABC \cong \triangle ADE$) | Alternative / reverse route |
| `s5`, `s9`, `s10` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s8` ($\triangle ABC \cong \triangle ADE$) | Alternative / reverse route |
| `s7`, `s9`, `s10` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s8` ($\triangle ABC \cong \triangle ADE$) | Alternative / reverse route |
| `s5`, `s6`, `s9` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle ABC \cong \triangle ADE$) | Alternative / reverse route |
| `s8` | `r10` (Definition of Congruent Triangles) | `s5` ($\angle BAC \cong \angle DAE$) | Circular (starts from conclusion) |
| `s8` | `r10` (Definition of Congruent Triangles) | `s6` ($\overline{AB} \cong \overline{AD}$) | Circular (starts from conclusion) |
| `s8` | `r10` (Definition of Congruent Triangles) | `s7` ($\angle B \cong \angle D$) | Circular (starts from conclusion) |
| `s8` | `r10` (Definition of Congruent Triangles) | `s9` ($\overline{AC} \cong \overline{AE}$) | Circular (starts from conclusion) |
| `s8` | `r10` (Definition of Congruent Triangles) | `s10` ($\angle C \cong \angle E$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s4` ($m\angle BAC = m\angle DAE$) with `r8` (Addition Property of Equality) — **Tag:** `reason_mismatch`  
  **Feedback:** Removing $m\angle CAD$ from both sides of the equation uses subtraction, not addition.
- **Wrong line:** `s8` ($\triangle ABC \cong \triangle ADE$) with `r7` (Angle-Angle-Side (AAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Look at where $\overline{AB}$ sits relative to $\angle BAC$ and $\angle B$: it connects their vertices, so the side is included between the two angles.
- **Wrong line:** `s9` ($\overline{AC} \cong \overline{AE}$) with `r10` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot use the Definition of Congruent Triangles to claim $\overline{AC} \cong \overline{AE}$ before proving $\triangle ABC \cong \triangle ADE$.

### Hints
1. **Plan:** Subtract the overlapping angle measure $m\angle CAD$ from $m\angle BAD = m\angle CAE$ to show $\angle BAC \cong \angle DAE$, then use Angle-Side-Angle (ASA).
2. **First supported step:** State $m\angle BAD = m\angle CAE$ (Given) and split both angles using the Angle Addition Postulate.

## Proof 15: Overlapping Triangles with Shared Angle and Linear Pairs

- **Criterion:** AAS · **Difficulty:** Hard (Level 3) · **Lines:** 7
- **How this argument differs:** Separates overlapping triangles sharing $\angle A$ and uses the Linear Pair Theorem and Congruent Supplements Theorem to turn given exterior angle congruences into interior angles for AAS.

### Figure
- **Coordinates:** $A(0, 0)$, $B(9, 3)$, $C(3, 9)$, $D(6, 2)$, $E(2, 6)$
- **Segments drawn:** $\overline{AB}$, $\overline{AC}$, $\overline{BE}$, $\overline{CD}$
- **Marks shown (matching the givens):**
  - 1 arc on $\angle CEB$ and $\angle BDC$
  - 1 tick mark on $\overline{BE}$ and $\overline{CD}$

### Givens and Prove
- **Given:** $\angle CEB \cong \angle BDC$ (`s3`); $\overline{BE} \cong \overline{CD}$ (`s6`)
- **Prove:** $\triangle ABE \cong \triangle ACD$ (`s7`)

### Statement Choices (10)
- `s1`: $\angle AEB$ and $\angle CEB$ are supplementary
- `s2`: $\angle ADC$ and $\angle BDC$ are supplementary
- `s3`: $\angle CEB \cong \angle BDC$
- `s4`: $\angle AEB \cong \angle ADC$
- `s5`: $\angle A \cong \angle A$
- `s6`: $\overline{BE} \cong \overline{CD}$
- `s7`: $\triangle ABE \cong \triangle ACD$
- `s8`: $\overline{AE} \cong \overline{AD}$
- `s9`: $\angle ABE \cong \angle ACD$
- `s10`: $\triangle ABE \cong \triangle ADC$

### Reason Choices (8)
- `r1`: Given
- `r2`: Linear Pair Theorem
- `r3`: Congruent Supplements Theorem
- `r4`: Reflexive Property of Congruence
- `r5`: Angle-Angle-Side (AAS) Congruence Theorem
- `r6`: Angle-Side-Angle (ASA) Congruence Theorem
- `r7`: Vertical Angles Theorem
- `r8`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\angle AEB$ and $\angle CEB$ are supplementary (`s1`) | Linear Pair Theorem (`r2`) | — |
| 2 | $\angle ADC$ and $\angle BDC$ are supplementary (`s2`) | Linear Pair Theorem (`r2`) | — |
| 3 | $\angle CEB \cong \angle BDC$ (`s3`) | Given (`r1`) | — |
| 4 | $\angle AEB \cong \angle ADC$ (`s4`) | Congruent Supplements Theorem (`r3`) | Line 1, Line 2, Line 3 |
| 5 | $\angle A \cong \angle A$ (`s5`) | Reflexive Property of Congruence (`r4`) | — |
| 6 | $\overline{BE} \cong \overline{CD}$ (`s6`) | Given (`r1`) | — |
| 7 | $\triangle ABE \cong \triangle ACD$ (`s7`) | Angle-Angle-Side (AAS) Congruence Theorem (`r5`) | Line 4, Line 5, Line 6 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Linear Pair Theorem) | `s1` ($\angle AEB$ and $\angle CEB$ are supplementary) | Figure-supported fact |
| *(figure only)* | `r2` (Linear Pair Theorem) | `s2` ($\angle ADC$ and $\angle BDC$ are supplementary) | Figure-supported fact |
| `s1`, `s2`, `s3` | `r3` (Congruent Supplements Theorem) | `s4` ($\angle AEB \cong \angle ADC$) | Used in sample proof |
| `s1`, `s2`, `s4` | `r3` (Congruent Supplements Theorem) | `s3` ($\angle CEB \cong \angle BDC$) | Alternative / reverse route |
| *(figure only)* | `r4` (Reflexive Property of Congruence) | `s5` ($\angle A \cong \angle A$) | Figure-supported fact |
| `s4`, `s5`, `s6` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ACD$) | Used in sample proof |
| `s4`, `s5`, `s8` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s5`, `s6`, `s9` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s4`, `s6`, `s9` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s4`, `s8`, `s9` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s5`, `s8`, `s9` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s7` | `r8` (Definition of Congruent Triangles) | `s4` ($\angle AEB \cong \angle ADC$) | Circular (starts from conclusion) |
| `s7` | `r8` (Definition of Congruent Triangles) | `s6` ($\overline{BE} \cong \overline{CD}$) | Circular (starts from conclusion) |
| `s7` | `r8` (Definition of Congruent Triangles) | `s8` ($\overline{AE} \cong \overline{AD}$) | Circular (starts from conclusion) |
| `s7` | `r8` (Definition of Congruent Triangles) | `s9` ($\angle ABE \cong \angle ACD$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s4` ($\angle AEB \cong \angle ADC$) with `r3` (Congruent Supplements Theorem) — **Tag:** `given_not_used`  
  **Feedback:** The Congruent Supplements Theorem needs both linear-pair supplementary statements and the given $\angle CEB \cong \angle BDC$ on earlier lines.
- **Wrong line:** `s4` ($\angle AEB \cong \angle ADC$) with `r7` (Vertical Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** $\angle AEB$ and $\angle ADC$ are at two different vertices, so they are not vertical angles.
- **Wrong line:** `s7` ($\triangle ABE \cong \triangle ACD$) with `r6` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** In $\triangle ABE$, $\overline{BE}$ is opposite $\angle A$, not included between $\angle A$ and $\angle AEB$.

### Hints
1. **Plan:** Use the linear pairs at $E$ and $D$ with the Congruent Supplements Theorem to get $\angle AEB \cong \angle ADC$, then pair that with shared $\angle A$ and $\overline{BE} \cong \overline{CD}$ for AAS.
2. **First supported step:** Note that $\angle AEB$ and $\angle CEB$ form a linear pair along $\overline{AC}$, so they are supplementary by the Linear Pair Theorem.

## Proof 16: Perpendicular Bisector Theorem and Right Triangles

- **Criterion:** HL · **Difficulty:** Hard (Level 3) · **Lines:** 8
- **How this argument differs:** Applies the Perpendicular Bisector Theorem (skill 3.4) to obtain congruent hypotenuses from a point on a perpendicular bisector, then combines them with two perpendicular pairs for HL.

### Figure
- **Coordinates:** $A(-1, -1)$, $B(1, 1)$, $M(0, 0)$, $N(-2, 2)$, $P(4, -4)$, $C(-1, -4)$, $D(4, 1)$
- **Segments drawn:** $\overline{AB}$, $\overline{NP}$, $\overline{PA}$, $\overline{PB}$, $\overline{PC}$, $\overline{CA}$, $\overline{PD}$, $\overline{DB}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AM}$ and $\overline{BM}$, and 1 right-angle square at $\angle AMP$ (indicating $\overline{NP}$ is the perpendicular bisector of $\overline{AB}$)
  - 1 right-angle square at $\angle PCA$ and 1 right-angle square at $\angle PDB$ (indicating $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$)
  - 2 tick marks on $\overline{PC}$ and $\overline{PD}$

### Givens and Prove
- **Given:** $P$ lies on the perpendicular bisector of $\overline{AB}$ (`s1`); $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$ (`s4`); $\overline{PC} \cong \overline{PD}$ (`s7`)
- **Prove:** $\triangle PAC \cong \triangle PBD$ (`s8`)

### Statement Choices (11)
- `s1`: $P$ lies on the perpendicular bisector of $\overline{AB}$
- `s2`: $PA = PB$
- `s3`: $\overline{PA} \cong \overline{PB}$
- `s4`: $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$
- `s5`: $\angle PCA$ and $\angle PDB$ are right angles
- `s6`: $\triangle PAC$ and $\triangle PBD$ are right triangles
- `s7`: $\overline{PC} \cong \overline{PD}$
- `s8`: $\triangle PAC \cong \triangle PBD$
- `s9`: $\angle PCA \cong \angle PDB$
- `s10`: $\overline{AC} \cong \overline{BD}$
- `s11`: $\triangle PAC \cong \triangle PDB$

### Reason Choices (11)
- `r1`: Given
- `r2`: Perpendicular Bisector Theorem
- `r3`: Definition of Congruent Segments
- `r4`: Definition of Perpendicular Lines
- `r5`: Definition of Right Triangle
- `r6`: Hypotenuse-Leg (HL) Congruence Theorem
- `r7`: Converse of the Perpendicular Bisector Theorem
- `r8`: Right Angle Congruence Theorem
- `r9`: Side-Angle-Side (SAS) Congruence Theorem
- `r10`: Side-Side-Side (SSS) Congruence Theorem
- `r11`: Definition of Congruent Triangles

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $P$ lies on the perpendicular bisector of $\overline{AB}$ (`s1`) | Given (`r1`) | — |
| 2 | $PA = PB$ (`s2`) | Perpendicular Bisector Theorem (`r2`) | Line 1 |
| 3 | $\overline{PA} \cong \overline{PB}$ (`s3`) | Definition of Congruent Segments (`r3`) | Line 2 |
| 4 | $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$ (`s4`) | Given (`r1`) | — |
| 5 | $\angle PCA$ and $\angle PDB$ are right angles (`s5`) | Definition of Perpendicular Lines (`r4`) | Line 4 |
| 6 | $\triangle PAC$ and $\triangle PBD$ are right triangles (`s6`) | Definition of Right Triangle (`r5`) | Line 5 |
| 7 | $\overline{PC} \cong \overline{PD}$ (`s7`) | Given (`r1`) | — |
| 8 | $\triangle PAC \cong \triangle PBD$ (`s8`) | Hypotenuse-Leg (HL) Congruence Theorem (`r6`) | Line 3, Line 6, Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Perpendicular Bisector Theorem) | `s2` ($PA = PB$) | Used in sample proof |
| `s2` | `r7` (Converse of the Perpendicular Bisector Theorem) | `s1` ($P$ lies on the perpendicular bisector of $\overline{AB}$) | Alternative / reverse route |
| `s2` | `r3` (Definition of Congruent Segments) | `s3` ($\overline{PA} \cong \overline{PB}$) | Used in sample proof |
| `s3` | `r3` (Definition of Congruent Segments) | `s2` ($PA = PB$) | Alternative / reverse route |
| `s4` | `r4` (Definition of Perpendicular Lines) | `s5` ($\angle PCA$ and $\angle PDB$ are right angles) | Used in sample proof |
| `s5` | `r5` (Definition of Right Triangle) | `s6` ($\triangle PAC$ and $\triangle PBD$ are right triangles) | Used in sample proof |
| `s5` | `r8` (Right Angle Congruence Theorem) | `s9` ($\angle PCA \cong \angle PDB$) | Alternative / reverse route |
| `s3`, `s6`, `s7` | `r6` (Hypotenuse-Leg (HL) Congruence Theorem) | `s8` ($\triangle PAC \cong \triangle PBD$) | Used in sample proof |
| `s3`, `s6`, `s10` | `r6` (Hypotenuse-Leg (HL) Congruence Theorem) | `s8` ($\triangle PAC \cong \triangle PBD$) | Alternative / reverse route |
| `s7`, `s9`, `s10` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle PAC \cong \triangle PBD$) | Alternative / reverse route |
| `s3`, `s7`, `s10` | `r10` (Side-Side-Side (SSS) Congruence Theorem) | `s8` ($\triangle PAC \cong \triangle PBD$) | Alternative / reverse route |
| `s8` | `r11` (Definition of Congruent Triangles) | `s3` ($\overline{PA} \cong \overline{PB}$) | Circular (starts from conclusion) |
| `s8` | `r11` (Definition of Congruent Triangles) | `s7` ($\overline{PC} \cong \overline{PD}$) | Circular (starts from conclusion) |
| `s8` | `r11` (Definition of Congruent Triangles) | `s9` ($\angle PCA \cong \angle PDB$) | Circular (starts from conclusion) |
| `s8` | `r11` (Definition of Congruent Triangles) | `s10` ($\overline{AC} \cong \overline{BD}$) | Circular (starts from conclusion) |

### Likely Mistakes
- **Wrong line:** `s2` ($PA = PB$) with `r7` (Converse of the Perpendicular Bisector Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The Converse of the Perpendicular Bisector Theorem places a point on the perpendicular bisector from equal distances. Here $P$ is already on the perpendicular bisector, and you are concluding equal distances.
- **Wrong line:** `s8` ($\triangle PAC \cong \triangle PBD$) with `r9` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The right angles $\angle PCA$ and $\angle PDB$ lie between the two legs, not between the hypotenuse $\overline{PA}$ and the leg $\overline{PC}$.
- **Wrong line:** `s10` ($\overline{AC} \cong \overline{BD}$) with `r11` (Definition of Congruent Triangles) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot claim $\overline{AC} \cong \overline{BD}$ by the Definition of Congruent Triangles before proving $\triangle PAC \cong \triangle PBD$.

### Hints
1. **Plan:** Use the Perpendicular Bisector Theorem to get congruent hypotenuses $\overline{PA} \cong \overline{PB}$, show both triangles are right triangles, and finish with Hypotenuse-Leg (HL).
2. **First supported step:** Since $P$ lies on the perpendicular bisector of $\overline{AB}$, conclude $PA = PB$ by the Perpendicular Bisector Theorem.

## Items to Review / Uncertainties

All six prior review items were confirmed (separate `Definition of Right Triangle` line for HL, unmarked word-based givens, equal-measure givens in Proofs 11–14, combined paired lines, `Definition of Congruent Triangles` for circular rules, and complete congruence rule tables).

1. **Proof 16 perpendicular bisector marks:** The figure marks $\overline{AM} \cong \overline{BM}$ (1 tick) and a right-angle square at $\angle AMP$ to illustrate that $\overline{NP}$ is the perpendicular bisector of $\overline{AB}$ without pre-marking $\overline{PA}$ or $\overline{PB}$. Confirm if you prefer leaving $\overline{NP}$ unmarked and relying solely on the text given.
