# Skill 4.5 Proof Bank Draft: Using Congruent Triangles (CPCTC) & Overlapping Triangles

**Skill:** 4.5 Using Congruent Triangles (CPCTC) & Overlapping Triangles (`geo.proof.cpctc`, G-SRT.B.5)  
**Status:** Draft for review (14 proof families)  
**Scope:** Uses only facts from Units 1–3 and 4.1–4.5 plus basic properties of equality and congruence. Every proof first proves two triangles congruent, then uses Corresponding Parts of Congruent Triangles Are Congruent (CPCTC). No isosceles triangle theorem (5.1), no midsegments (5.2), and no parallelogram theorems (Unit 6).

## Overview

| # | Title | Criterion | Difficulty | Lines | Overlapping | Post-CPCTC Step |
| ---: | --- | :---: | --- | ---: | :---: | --- |
| 1 | Shared Angle in Overlapping Triangles | AAS | Standard (Level 1–2) | 5 | Yes | None (ends with CPCTC) |
| 2 | Shared Base with Crossed Diagonals | SSS | Standard (Level 1–2) | 5 | Yes | None (ends with CPCTC) |
| 3 | Parallel Segments and Vertical Angles to Prove a Midpoint | ASA | Standard (Level 1–2) | 7 | No | Midpoint (Definition of Midpoint) |
| 4 | Shared Leg with Right Angles to Prove an Angle Bisector | SAS | Standard (Level 1–2) | 7 | No | Angle bisector (Definition of Angle Bisector) |
| 5 | Bisecting Diagonals to Prove Opposite Sides Parallel | SAS | Medium (Level 2) | 8 | No | Parallel lines (Converse of the Alternate Interior Angles Theorem) |
| 6 | Perpendiculars to a Diagonal for HL and Parallel Sides | HL | Medium (Level 2) | 8 | No | Parallel lines (Converse of the Alternate Interior Angles Theorem) |
| 7 | Corresponding Angles and Right Angles to Prove a Midpoint | AAS | Medium (Level 2) | 8 | No | Midpoint (Definition of Midpoint) |
| 8 | Two-Stage Kite Congruence with an Interior Point on the Diagonal | SSS + SAS | Hard (Level 3) | 8 | No | None (two-stage CPCTC) |
| 9 | Two-Stage Overlapping ASA into Altitude HL | ASA + HL | Hard (Level 3) | 10 | Yes | None (two-stage CPCTC) |
| 10 | Right Angles and ASA to Place a Point on a Perpendicular Bisector | ASA | Hard (Level 3) | 9 | No | Perpendicular bisector (Converse of the Perpendicular Bisector Theorem) |
| 11 | Two Points on a Perpendicular Bisector to Prove an Angle Bisector | SSS | Hard (Level 3) | 10 | No | Angle bisector (Definition of Angle Bisector) |
| 12 | Overlapping Triangles with Complementary Angles and a Shared Base | ASA | Hard (Level 3) | 8 | Yes | None (ends with CPCTC) |
| 13 | Congruent Altitudes in Overlapping Triangles | AAS | Hard (Level 3) | 7 | Yes | None (ends with CPCTC) |
| 14 | Midpoint Hypotenuses and Equal Distances to Two Sides | HL | Hard (Level 3) | 8 | No | None (ends with CPCTC) |

**Criteria distribution:** SSS (3), SAS (3), ASA (4), AAS (3), HL (3) (16 criterion uses across 14 proofs; Proofs 8 and 9 are two-stage proofs using two criteria each).  
**Length mix:** 5 lines (2), 7 lines (3), 8 lines (6), 9 lines (1), 10 lines (2).  
**Hard proofs:** 7 (Proofs 8–14).  
**Overlapping-triangle proofs:** 5 (Proofs 1, 2, 9, 12, 13).  
**Post-CPCTC proofs:** 7 (Proofs 3, 4, 5, 6, 7, 10, 11).

## Proof 1: Shared Angle in Overlapping Triangles

- **Criterion:** AAS · **Difficulty:** Standard (Level 1–2) · **Lines:** 5 · **Overlapping:** Yes
- **How this argument differs:** Separates two overlapping triangles that share $\angle A$ and pairs a given angle and non-included side for AAS before using CPCTC to prove $\overline{BE} \cong \overline{CD}$.

### Figure
- **Coordinates:** $A(0, 0)$, $B(8, 2)$, $C(2, 8)$, $D(4, 1)$, $E(1, 4)$
- **Segments drawn:** $\overline{AB}$, $\overline{AC}$, $\overline{BE}$, $\overline{CD}$
- **Marks shown (matching the givens):**
  - 1 arc on $\angle B$ and $\angle C$
  - 1 tick mark on $\overline{AE}$ and $\overline{AD}$

### Givens and Prove
- **Given:** $\angle B \cong \angle C$ (`s1`); $\overline{AE} \cong \overline{AD}$ (`s2`)
- **Prove:** $\overline{BE} \cong \overline{CD}$ (`s5`)

### Statement Choices (8)
- `s1`: $\angle B \cong \angle C$
- `s2`: $\overline{AE} \cong \overline{AD}$
- `s3`: $\angle A \cong \angle A$
- `s4`: $\triangle ABE \cong \triangle ACD$
- `s5`: $\overline{BE} \cong \overline{CD}$
- `s6`: $\overline{AB} \cong \overline{AC}$
- `s7`: $\angle AEB \cong \angle ADC$
- `s8`: $\triangle ABE \cong \triangle ADC$

### Reason Choices (7)
- `r1`: Given
- `r2`: Reflexive Property of Congruence
- `r3`: Angle-Angle-Side (AAS) Congruence Theorem
- `r4`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r5`: Angle-Side-Angle (ASA) Congruence Theorem
- `r6`: Side-Angle-Side (SAS) Congruence Theorem
- `r7`: Vertical Angles Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\angle B \cong \angle C$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{AE} \cong \overline{AD}$ (`s2`) | Given (`r1`) | — |
| 3 | $\angle A \cong \angle A$ (`s3`) | Reflexive Property of Congruence (`r2`) | — |
| 4 | $\triangle ABE \cong \triangle ACD$ (`s4`) | Angle-Angle-Side (AAS) Congruence Theorem (`r3`) | Line 1, Line 2, Line 3 |
| 5 | $\overline{BE} \cong \overline{CD}$ (`s5`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r4`) | Line 4 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s3` ($\angle A \cong \angle A$) | Figure-supported fact |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{BE} \cong \overline{CD}$) | Used in sample proof |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s1` ($\angle B \cong \angle C$) | Circular (derives congruence part from congruence) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\overline{AE} \cong \overline{AD}$) | Circular (derives congruence part from congruence) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s6` ($\overline{AB} \cong \overline{AC}$) | Alternative / reverse route |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s7` ($\angle AEB \cong \angle ADC$) | Alternative / reverse route |
| `s2`, `s3`, `s6` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s1`, `s5`, `s6` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s2`, `s5`, `s7` | `r6` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s1`, `s3`, `s6` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s1`, `s2`, `s3` | `r3` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Used in sample proof |
| `s1`, `s3`, `s5` | `r3` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s3`, `s6`, `s7` | `r3` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s2`, `s3`, `s7` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s3`, `s5`, `s7` | `r3` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s1`, `s6`, `s7` | `r3` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s1`, `s2`, `s7` | `r3` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |
| `s1`, `s5`, `s7` | `r5` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABE \cong \triangle ACD$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s5` ($\overline{BE} \cong \overline{CD}$) with `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** CPCTC can only be used after two triangles have been proved congruent. State $\triangle ABE \cong \triangle ACD$ first.
- **Wrong line:** `s4` ($\triangle ABE \cong \triangle ACD$) with `r5` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** In $\triangle ABE$, the side $\overline{AE}$ lies opposite $\angle B$ rather than between $\angle A$ and $\angle B$, so ASA does not match these parts.
- **Wrong line:** `s3` ($\angle A \cong \angle A$) with `r7` (Vertical Angles Theorem) — **Tag:** `overlap_not_separated`  
  **Feedback:** $\angle A$ is one single angle shared by both overlapping triangles, not a pair of vertical angles formed by crossing lines.

### Hints
1. **Plan:** Pull $\triangle ABE$ and $\triangle ACD$ apart mentally, note that they share $\angle A$, prove them congruent by Angle-Angle-Side (AAS), and finish with CPCTC.
2. **First supported step:** State the two givens and add $\angle A \cong \angle A$ by the Reflexive Property of Congruence.

## Proof 2: Shared Base with Crossed Diagonals

- **Criterion:** SSS · **Difficulty:** Standard (Level 1–2) · **Lines:** 5 · **Overlapping:** Yes
- **How this argument differs:** Uses two overlapping triangles sharing a common base $\overline{BC}$ with crossed sides $\overline{AC}$ and $\overline{BD}$ to prove SSS and conclude $\angle A \cong \angle D$ by CPCTC.

### Figure
- **Coordinates:** $B(0, 0)$, $C(10, 5)$, $A(0, 5)$, $D(6, 8)$
- **Segments drawn:** $\overline{BC}$, $\overline{AB}$, $\overline{AC}$, $\overline{DC}$, $\overline{DB}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AB}$ and $\overline{DC}$
  - 2 tick marks on $\overline{AC}$ and $\overline{DB}$

### Givens and Prove
- **Given:** $\overline{AB} \cong \overline{DC}$ (`s1`); $\overline{AC} \cong \overline{DB}$ (`s2`)
- **Prove:** $\angle A \cong \angle D$ (`s5`)

### Statement Choices (8)
- `s1`: $\overline{AB} \cong \overline{DC}$
- `s2`: $\overline{AC} \cong \overline{DB}$
- `s3`: $\overline{BC} \cong \overline{CB}$
- `s4`: $\triangle ABC \cong \triangle DCB$
- `s5`: $\angle A \cong \angle D$
- `s6`: $\angle ABC \cong \angle DCB$
- `s7`: $\angle ACB \cong \angle DBC$
- `s8`: $\triangle ABC \cong \triangle DBC$

### Reason Choices (7)
- `r1`: Given
- `r2`: Reflexive Property of Congruence
- `r3`: Side-Side-Side (SSS) Congruence Theorem
- `r4`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r5`: Side-Angle-Side (SAS) Congruence Theorem
- `r6`: Angle-Side-Angle (ASA) Congruence Theorem
- `r7`: Symmetric Property of Congruence

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AB} \cong \overline{DC}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{AC} \cong \overline{DB}$ (`s2`) | Given (`r1`) | — |
| 3 | $\overline{BC} \cong \overline{CB}$ (`s3`) | Reflexive Property of Congruence (`r2`) | — |
| 4 | $\triangle ABC \cong \triangle DCB$ (`s4`) | Side-Side-Side (SSS) Congruence Theorem (`r3`) | Line 1, Line 2, Line 3 |
| 5 | $\angle A \cong \angle D$ (`s5`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r4`) | Line 4 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s3` ($\overline{BC} \cong \overline{CB}$) | Figure-supported fact |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\angle A \cong \angle D$) | Used in sample proof |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s1` ($\overline{AB} \cong \overline{DC}$) | Circular (derives congruence part from congruence) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\overline{AC} \cong \overline{DB}$) | Circular (derives congruence part from congruence) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s6` ($\angle ABC \cong \angle DCB$) | Alternative / reverse route |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s7` ($\angle ACB \cong \angle DBC$) | Alternative / reverse route |
| `s1`, `s2`, `s3` | `r3` (Side-Side-Side (SSS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DCB$) | Used in sample proof |
| `s1`, `s2`, `s5` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s1`, `s3`, `s6` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s2`, `s3`, `s7` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s1`, `s5`, `s6` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s2`, `s5`, `s7` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s3`, `s6`, `s7` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s5` ($\angle A \cong \angle D$) with `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** You cannot conclude $\angle A \cong \angle D$ by CPCTC before proving $\triangle ABC \cong \triangle DCB$.
- **Wrong line:** `s8` ($\triangle ABC \cong \triangle DBC$) with `r3` (Side-Side-Side (SSS) Congruence Theorem) — **Tag:** `overlap_not_separated`  
  **Feedback:** Check the vertex order when separating the two overlapping triangles: $B$ in $\triangle ABC$ matches $C$ in $\triangle DCB$, not $B$.
- **Wrong line:** `s4` ($\triangle ABC \cong \triangle DCB$) with `r5` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** No angle congruence is given between the sides, so Side-Angle-Side cannot be used here.

### Hints
1. **Plan:** Separate the overlapping triangles $\triangle ABC$ and $\triangle DCB$, use their shared base $\overline{BC}$ for Side-Side-Side (SSS), and finish with CPCTC.
2. **First supported step:** Write the two given side congruences and state $\overline{BC} \cong \overline{CB}$ by the Reflexive Property of Congruence.

## Proof 3: Parallel Segments and Vertical Angles to Prove a Midpoint

- **Criterion:** ASA · **Difficulty:** Standard (Level 1–2) · **Lines:** 7
- **How this argument differs:** Combines alternate interior angles and vertical angles in a bowtie figure for ASA, then goes one step past CPCTC to prove $C$ is the midpoint of $\overline{BE}$.

### Figure
- **Coordinates:** $A(-4, 2)$, $B(-1, -3)$, $C(0, 0)$, $D(4, -2)$, $E(1, 3)$
- **Segments drawn:** $\overline{AD}$, $\overline{BE}$, $\overline{AB}$, $\overline{DE}$
- **Marks shown (matching the givens):**
  - 1 parallel arrow on $\overline{AB}$ and $\overline{DE}$
  - 1 tick mark on $\overline{AC}$ and $\overline{DC}$

### Givens and Prove
- **Given:** $\overline{AB} \parallel \overline{DE}$ (`s1`); $\overline{AC} \cong \overline{DC}$ (`s3`)
- **Prove:** $C$ is the midpoint of $\overline{BE}$ (`s7`)

### Statement Choices (10)
- `s1`: $\overline{AB} \parallel \overline{DE}$
- `s2`: $\angle A \cong \angle D$
- `s3`: $\overline{AC} \cong \overline{DC}$
- `s4`: $\angle ACB \cong \angle DCE$
- `s5`: $\triangle ABC \cong \triangle DEC$
- `s6`: $\overline{BC} \cong \overline{EC}$
- `s7`: $C$ is the midpoint of $\overline{BE}$
- `s8`: $\angle B \cong \angle E$
- `s9`: $\overline{AB} \cong \overline{DE}$
- `s10`: $\triangle ABC \cong \triangle EDC$

### Reason Choices (9)
- `r1`: Given
- `r2`: Alternate Interior Angles Theorem
- `r3`: Vertical Angles Theorem
- `r4`: Angle-Side-Angle (ASA) Congruence Theorem
- `r5`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r6`: Definition of Midpoint
- `r7`: Angle-Angle-Side (AAS) Congruence Theorem
- `r8`: Converse of the Alternate Interior Angles Theorem
- `r9`: Side-Angle-Side (SAS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AB} \parallel \overline{DE}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle A \cong \angle D$ (`s2`) | Alternate Interior Angles Theorem (`r2`) | Line 1 |
| 3 | $\overline{AC} \cong \overline{DC}$ (`s3`) | Given (`r1`) | — |
| 4 | $\angle ACB \cong \angle DCE$ (`s4`) | Vertical Angles Theorem (`r3`) | — |
| 5 | $\triangle ABC \cong \triangle DEC$ (`s5`) | Angle-Side-Angle (ASA) Congruence Theorem (`r4`) | Line 2, Line 3, Line 4 |
| 6 | $\overline{BC} \cong \overline{EC}$ (`s6`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r5`) | Line 5 |
| 7 | $C$ is the midpoint of $\overline{BE}$ (`s7`) | Definition of Midpoint (`r6`) | Line 6 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Alternate Interior Angles Theorem) | `s2` ($\angle A \cong \angle D$) | Used in sample proof |
| `s1` | `r2` (Alternate Interior Angles Theorem) | `s8` ($\angle B \cong \angle E$) | Alternative / reverse route |
| `s2` | `r8` (Converse of the Alternate Interior Angles Theorem) | `s1` ($\overline{AB} \parallel \overline{DE}$) | Alternative / reverse route |
| `s8` | `r8` (Converse of the Alternate Interior Angles Theorem) | `s1` ($\overline{AB} \parallel \overline{DE}$) | Alternative / reverse route |
| *(figure only)* | `r3` (Vertical Angles Theorem) | `s4` ($\angle ACB \cong \angle DCE$) | Figure-supported fact |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s6` ($\overline{BC} \cong \overline{EC}$) | Used in sample proof |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\angle A \cong \angle D$) | Circular (derives congruence part from congruence) |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s3` ($\overline{AC} \cong \overline{DC}$) | Circular (derives congruence part from congruence) |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s4` ($\angle ACB \cong \angle DCE$) | Circular (derives congruence part from congruence) |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s8` ($\angle B \cong \angle E$) | Alternative / reverse route |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\overline{AB} \cong \overline{DE}$) | Alternative / reverse route |
| `s6` | `r6` (Definition of Midpoint) | `s7` ($C$ is the midpoint of $\overline{BE}$) | Used in sample proof |
| `s7` | `r6` (Definition of Midpoint) | `s6` ($\overline{BC} \cong \overline{EC}$) | Circular (starts from conclusion) |
| `s2`, `s3`, `s9` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s6`, `s8`, `s9` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s3`, `s4`, `s6` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s2`, `s8`, `s9` | `r4` (Angle-Side-Angle (ASA) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s2`, `s3`, `s8` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s2`, `s6`, `s8` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s2`, `s4`, `s9` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s2`, `s3`, `s4` | `r4` (Angle-Side-Angle (ASA) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Used in sample proof |
| `s2`, `s4`, `s6` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s4`, `s8`, `s9` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s3`, `s4`, `s8` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |
| `s4`, `s6`, `s8` | `r4` (Angle-Side-Angle (ASA) Congruence Theorem) | `s5` ($\triangle ABC \cong \triangle DEC$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s6` ($\overline{BC} \cong \overline{EC}$) with `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** CPCTC requires proving $\triangle ABC \cong \triangle DEC$ on an earlier line before claiming $\overline{BC} \cong \overline{EC}$.
- **Wrong line:** `s6` ($\overline{BC} \cong \overline{EC}$) with `r6` (Definition of Midpoint) — **Tag:** `circular_reasoning`  
  **Feedback:** That $C$ is the midpoint of $\overline{BE}$ is what you are trying to prove, so you cannot use the Definition of Midpoint to get $\overline{BC} \cong \overline{EC}$.
- **Wrong line:** `s2` ($\angle A \cong \angle D$) with `r8` (Converse of the Alternate Interior Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The converse proves segments are parallel from congruent angles. Here $\overline{AB} \parallel \overline{DE}$ is already given.

### Hints
1. **Plan:** Prove $\triangle ABC \cong \triangle DEC$ by Angle-Side-Angle (ASA) (or AAS using $\angle B \cong \angle E$), use CPCTC to get $\overline{BC} \cong \overline{EC}$, and apply the Definition of Midpoint.
2. **First supported step:** From $\overline{AB} \parallel \overline{DE}$, conclude $\angle A \cong \angle D$ by the Alternate Interior Angles Theorem.

## Proof 4: Shared Leg with Right Angles to Prove an Angle Bisector

- **Criterion:** SAS · **Difficulty:** Standard (Level 1–2) · **Lines:** 7
- **How this argument differs:** Uses two given right angles at the base with congruent legs and a shared altitude for SAS (not HL), then goes past CPCTC to prove $\overrightarrow{QS}$ bisects $\angle PQR$.

### Figure
- **Coordinates:** $P(-3, -1)$, $S(0, 0)$, $R(3, 1)$, $Q(-2, 6)$
- **Segments drawn:** $\overline{PR}$, $\overline{PQ}$, $\overline{RQ}$, $\overline{QS}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle PSQ$ and 1 right-angle square at $\angle RSQ$
  - 1 tick mark on $\overline{PS}$ and $\overline{RS}$

### Givens and Prove
- **Given:** $\angle PSQ$ and $\angle RSQ$ are right angles (`s1`); $\overline{PS} \cong \overline{RS}$ (`s3`)
- **Prove:** $\overrightarrow{QS}$ bisects $\angle PQR$ (`s7`)

### Statement Choices (10)
- `s1`: $\angle PSQ$ and $\angle RSQ$ are right angles
- `s2`: $\angle PSQ \cong \angle RSQ$
- `s3`: $\overline{PS} \cong \overline{RS}$
- `s4`: $\overline{QS} \cong \overline{QS}$
- `s5`: $\triangle PQS \cong \triangle RQS$
- `s6`: $\angle PQS \cong \angle RQS$
- `s7`: $\overrightarrow{QS}$ bisects $\angle PQR$
- `s8`: $\overline{PQ} \cong \overline{RQ}$
- `s9`: $\triangle PQS$ and $\triangle RQS$ are right triangles
- `s10`: $\triangle PQS \cong \triangle QRS$

### Reason Choices (9)
- `r1`: Given
- `r2`: Right Angle Congruence Theorem
- `r3`: Reflexive Property of Congruence
- `r4`: Side-Angle-Side (SAS) Congruence Theorem
- `r5`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r6`: Definition of Angle Bisector
- `r7`: Hypotenuse-Leg (HL) Congruence Theorem
- `r8`: Definition of Right Triangle
- `r9`: Side-Side-Side (SSS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\angle PSQ$ and $\angle RSQ$ are right angles (`s1`) | Given (`r1`) | — |
| 2 | $\angle PSQ \cong \angle RSQ$ (`s2`) | Right Angle Congruence Theorem (`r2`) | Line 1 |
| 3 | $\overline{PS} \cong \overline{RS}$ (`s3`) | Given (`r1`) | — |
| 4 | $\overline{QS} \cong \overline{QS}$ (`s4`) | Reflexive Property of Congruence (`r3`) | — |
| 5 | $\triangle PQS \cong \triangle RQS$ (`s5`) | Side-Angle-Side (SAS) Congruence Theorem (`r4`) | Line 2, Line 3, Line 4 |
| 6 | $\angle PQS \cong \angle RQS$ (`s6`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r5`) | Line 5 |
| 7 | $\overrightarrow{QS}$ bisects $\angle PQR$ (`s7`) | Definition of Angle Bisector (`r6`) | Line 6 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Right Angle Congruence Theorem) | `s2` ($\angle PSQ \cong \angle RSQ$) | Used in sample proof |
| `s1` | `r8` (Definition of Right Triangle) | `s9` ($\triangle PQS$ and $\triangle RQS$ are right triangles) | Alternative / reverse route |
| *(figure only)* | `r3` (Reflexive Property of Congruence) | `s4` ($\overline{QS} \cong \overline{QS}$) | Figure-supported fact |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s6` ($\angle PQS \cong \angle RQS$) | Used in sample proof |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\angle PSQ \cong \angle RSQ$) | Circular (derives congruence part from congruence) |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s3` ($\overline{PS} \cong \overline{RS}$) | Circular (derives congruence part from congruence) |
| `s5` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s8` ($\overline{PQ} \cong \overline{RQ}$) | Alternative / reverse route |
| `s6` | `r6` (Definition of Angle Bisector) | `s7` ($\overrightarrow{QS}$ bisects $\angle PQR$) | Used in sample proof |
| `s7` | `r6` (Definition of Angle Bisector) | `s6` ($\angle PQS \cong \angle RQS$) | Circular (starts from conclusion) |
| `s3`, `s4`, `s8` | `r9` (Side-Side-Side (SSS) Congruence Theorem) | `s5` ($\triangle PQS \cong \triangle RQS$) | Alternative / reverse route |
| `s4`, `s6`, `s8` | `r4` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle PQS \cong \triangle RQS$) | Alternative / reverse route |
| `s2`, `s3`, `s4` | `r4` (Side-Angle-Side (SAS) Congruence Theorem) | `s5` ($\triangle PQS \cong \triangle RQS$) | Used in sample proof |
| `s3`, `s8`, `s9` | `r7` (Hypotenuse-Leg (HL) Congruence Theorem) | `s5` ($\triangle PQS \cong \triangle RQS$) | Alternative / reverse route |
| `s4`, `s8`, `s9` | `r7` (Hypotenuse-Leg (HL) Congruence Theorem) | `s5` ($\triangle PQS \cong \triangle RQS$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s5` ($\triangle PQS \cong \triangle RQS$) with `r7` (Hypotenuse-Leg (HL) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Hypotenuse-Leg requires congruent hypotenuses ($\overline{PQ} \cong \overline{RQ}$), which are not given. Here both legs around the right angle are known.
- **Wrong line:** `s6` ($\angle PQS \cong \angle RQS$) with `r6` (Definition of Angle Bisector) — **Tag:** `circular_reasoning`  
  **Feedback:** You are trying to prove that $\overrightarrow{QS}$ bisects $\angle PQR$, so you cannot use the Definition of Angle Bisector to get $\angle PQS \cong \angle RQS$ first.
- **Wrong line:** `s6` ($\angle PQS \cong \angle RQS$) with `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** Prove $\triangle PQS \cong \triangle RQS$ before using CPCTC to conclude $\angle PQS \cong \angle RQS$.

### Hints
1. **Plan:** Use the Right Angle Congruence Theorem and the shared leg $\overline{QS}$ to prove $\triangle PQS \cong \triangle RQS$ by Side-Angle-Side (SAS), then apply CPCTC and the Definition of Angle Bisector.
2. **First supported step:** From the given right angles, state $\angle PSQ \cong \angle RSQ$ by the Right Angle Congruence Theorem.

## Proof 5: Bisecting Diagonals to Prove Opposite Sides Parallel

- **Criterion:** SAS · **Difficulty:** Medium (Level 2) · **Lines:** 8
- **How this argument differs:** Starts from two bisecting segments sharing midpoint $M$ (with no angles or parallel lines given), uses SAS and CPCTC to obtain alternate interior angles, and proves $\overline{PQ} \parallel \overline{RS}$.

### Figure
- **Coordinates:** $P(-5, 1)$, $Q(-1, -4)$, $M(0, 0)$, $R(5, -1)$, $S(1, 4)$
- **Segments drawn:** $\overline{PR}$, $\overline{QS}$, $\overline{PQ}$, $\overline{RS}$, $\overline{PS}$, $\overline{QR}$
- **Marks shown (matching the givens):**
  - Note: $M$ is stated as the midpoint of $\overline{PR}$ and of $\overline{QS}$ in the givens; no tick marks are pre-drawn because segment congruence is deduced from the definition

### Givens and Prove
- **Given:** $M$ is the midpoint of $\overline{PR}$ (`s1`); $M$ is the midpoint of $\overline{QS}$ (`s3`)
- **Prove:** $\overline{PQ} \parallel \overline{RS}$ (`s8`)

### Statement Choices (11)
- `s1`: $M$ is the midpoint of $\overline{PR}$
- `s2`: $\overline{PM} \cong \overline{RM}$
- `s3`: $M$ is the midpoint of $\overline{QS}$
- `s4`: $\overline{QM} \cong \overline{SM}$
- `s5`: $\angle PMQ \cong \angle RMS$
- `s6`: $\triangle PMQ \cong \triangle RMS$
- `s7`: $\angle MPQ \cong \angle MRS$
- `s8`: $\overline{PQ} \parallel \overline{RS}$
- `s9`: $\angle MQP \cong \angle MSR$
- `s10`: $\triangle PMS \cong \triangle RMQ$
- `s11`: $\triangle PMQ \cong \triangle SMR$

### Reason Choices (9)
- `r1`: Given
- `r2`: Definition of Midpoint
- `r3`: Vertical Angles Theorem
- `r4`: Side-Angle-Side (SAS) Congruence Theorem
- `r5`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r6`: Converse of the Alternate Interior Angles Theorem
- `r7`: Alternate Interior Angles Theorem
- `r8`: Angle-Side-Angle (ASA) Congruence Theorem
- `r9`: Angle-Angle-Side (AAS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $M$ is the midpoint of $\overline{PR}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{PM} \cong \overline{RM}$ (`s2`) | Definition of Midpoint (`r2`) | Line 1 |
| 3 | $M$ is the midpoint of $\overline{QS}$ (`s3`) | Given (`r1`) | — |
| 4 | $\overline{QM} \cong \overline{SM}$ (`s4`) | Definition of Midpoint (`r2`) | Line 3 |
| 5 | $\angle PMQ \cong \angle RMS$ (`s5`) | Vertical Angles Theorem (`r3`) | — |
| 6 | $\triangle PMQ \cong \triangle RMS$ (`s6`) | Side-Angle-Side (SAS) Congruence Theorem (`r4`) | Line 2, Line 4, Line 5 |
| 7 | $\angle MPQ \cong \angle MRS$ (`s7`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r5`) | Line 6 |
| 8 | $\overline{PQ} \parallel \overline{RS}$ (`s8`) | Converse of the Alternate Interior Angles Theorem (`r6`) | Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Midpoint) | `s2` ($\overline{PM} \cong \overline{RM}$) | Used in sample proof |
| `s2` | `r2` (Definition of Midpoint) | `s1` ($M$ is the midpoint of $\overline{PR}$) | Alternative / reverse route |
| `s3` | `r2` (Definition of Midpoint) | `s4` ($\overline{QM} \cong \overline{SM}$) | Used in sample proof |
| `s4` | `r2` (Definition of Midpoint) | `s3` ($M$ is the midpoint of $\overline{QS}$) | Alternative / reverse route |
| *(figure only)* | `r3` (Vertical Angles Theorem) | `s5` ($\angle PMQ \cong \angle RMS$) | Figure-supported fact |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s7` ($\angle MPQ \cong \angle MRS$) | Used in sample proof |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\angle MQP \cong \angle MSR$) | Alternative / reverse route |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\overline{PM} \cong \overline{RM}$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s4` ($\overline{QM} \cong \overline{SM}$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\angle PMQ \cong \angle RMS$) | Circular (derives congruence part from congruence) |
| `s7` | `r6` (Converse of the Alternate Interior Angles Theorem) | `s8` ($\overline{PQ} \parallel \overline{RS}$) | Used in sample proof |
| `s9` | `r6` (Converse of the Alternate Interior Angles Theorem) | `s8` ($\overline{PQ} \parallel \overline{RS}$) | Alternative / reverse route |
| `s8` | `r7` (Alternate Interior Angles Theorem) | `s7` ($\angle MPQ \cong \angle MRS$) | Circular (starts from conclusion) |
| `s8` | `r7` (Alternate Interior Angles Theorem) | `s9` ($\angle MQP \cong \angle MSR$) | Circular (starts from conclusion) |
| `s10` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\overline{PM} \cong \overline{RM}$) | Alternative / reverse route |
| `s10` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s4` ($\overline{QM} \cong \overline{SM}$) | Alternative / reverse route |
| `s2`, `s4`, `s5` | `r4` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle PMQ \cong \triangle RMS$) | Used in sample proof |
| `s2`, `s5`, `s7` | `r8` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle PMQ \cong \triangle RMS$) | Alternative / reverse route |
| `s4`, `s5`, `s7` | `r9` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle PMQ \cong \triangle RMS$) | Alternative / reverse route |
| `s2`, `s7`, `s9` | `r9` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle PMQ \cong \triangle RMS$) | Alternative / reverse route |
| `s4`, `s7`, `s9` | `r9` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle PMQ \cong \triangle RMS$) | Alternative / reverse route |
| `s2`, `s5`, `s9` | `r9` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle PMQ \cong \triangle RMS$) | Alternative / reverse route |
| `s4`, `s5`, `s9` | `r8` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle PMQ \cong \triangle RMS$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s8` ($\overline{PQ} \parallel \overline{RS}$) with `r7` (Alternate Interior Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The Alternate Interior Angles Theorem starts with parallel lines to get congruent angles. To prove $\overline{PQ} \parallel \overline{RS}$ from congruent angles, use the converse.
- **Wrong line:** `s10` ($\triangle PMS \cong \triangle RMQ$) with `r4` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `wrong_triangles`  
  **Feedback:** $\triangle PMS$ and $\triangle RMQ$ contain sides $\overline{PS}$ and $\overline{RQ}$, not $\overline{PQ}$ and $\overline{RS}$. Choose the pair of triangles that includes $\overline{PQ}$ and $\overline{RS}$.
- **Wrong line:** `s7` ($\angle MPQ \cong \angle MRS$) with `r7` (Alternate Interior Angles Theorem) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot use the Alternate Interior Angles Theorem to claim $\angle MPQ \cong \angle MRS$ before proving $\overline{PQ} \parallel \overline{RS}$.

### Hints
1. **Plan:** Use both midpoints and vertical angles to prove $\triangle PMQ \cong \triangle RMS$ by Side-Angle-Side (SAS), use CPCTC for alternate interior angles, and finish with the Converse of the Alternate Interior Angles Theorem.
2. **First supported step:** State that $M$ is the midpoint of $\overline{PR}$, then write $\overline{PM} \cong \overline{RM}$ by the Definition of Midpoint.

## Proof 6: Perpendiculars to a Diagonal for HL and Parallel Sides

- **Criterion:** HL · **Difficulty:** Medium (Level 2) · **Lines:** 8
- **How this argument differs:** Drops two perpendiculars from opposite vertices onto diagonal $\overline{BD}$ to form separate right triangles with no shared side, proving HL and then $\overline{AB} \parallel \overline{CD}$.

### Figure
- **Coordinates:** $B(0, 0)$, $D(10, 5)$, $E(2, 1)$, $F(8, 4)$, $A(0, 5)$, $C(10, 0)$
- **Segments drawn:** $\overline{AB}$, $\overline{BC}$, $\overline{CD}$, $\overline{DA}$, $\overline{BD}$, $\overline{AE}$, $\overline{CF}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle AEB$ and 1 right-angle square at $\angle CFD$
  - 1 tick mark on $\overline{AB}$ and $\overline{CD}$
  - 2 tick marks on $\overline{AE}$ and $\overline{CF}$

### Givens and Prove
- **Given:** $\overline{AE} \perp \overline{BD}$ and $\overline{CF} \perp \overline{BD}$ (`s1`); $\overline{AB} \cong \overline{CD}$ (`s4`); $\overline{AE} \cong \overline{CF}$ (`s5`)
- **Prove:** $\overline{AB} \parallel \overline{CD}$ (`s8`)

### Statement Choices (11)
- `s1`: $\overline{AE} \perp \overline{BD}$ and $\overline{CF} \perp \overline{BD}$
- `s2`: $\angle AEB$ and $\angle CFD$ are right angles
- `s3`: $\triangle ABE$ and $\triangle CDF$ are right triangles
- `s4`: $\overline{AB} \cong \overline{CD}$
- `s5`: $\overline{AE} \cong \overline{CF}$
- `s6`: $\triangle ABE \cong \triangle CDF$
- `s7`: $\angle ABE \cong \angle CDF$
- `s8`: $\overline{AB} \parallel \overline{CD}$
- `s9`: $\angle AEB \cong \angle CFD$
- `s10`: $\overline{BE} \cong \overline{DF}$
- `s11`: $\triangle ABE \cong \triangle DCF$

### Reason Choices (10)
- `r1`: Given
- `r2`: Definition of Perpendicular Lines
- `r3`: Definition of Right Triangle
- `r4`: Hypotenuse-Leg (HL) Congruence Theorem
- `r5`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r6`: Converse of the Alternate Interior Angles Theorem
- `r7`: Alternate Interior Angles Theorem
- `r8`: Right Angle Congruence Theorem
- `r9`: Side-Angle-Side (SAS) Congruence Theorem
- `r10`: Side-Side-Side (SSS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AE} \perp \overline{BD}$ and $\overline{CF} \perp \overline{BD}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle AEB$ and $\angle CFD$ are right angles (`s2`) | Definition of Perpendicular Lines (`r2`) | Line 1 |
| 3 | $\triangle ABE$ and $\triangle CDF$ are right triangles (`s3`) | Definition of Right Triangle (`r3`) | Line 2 |
| 4 | $\overline{AB} \cong \overline{CD}$ (`s4`) | Given (`r1`) | — |
| 5 | $\overline{AE} \cong \overline{CF}$ (`s5`) | Given (`r1`) | — |
| 6 | $\triangle ABE \cong \triangle CDF$ (`s6`) | Hypotenuse-Leg (HL) Congruence Theorem (`r4`) | Line 3, Line 4, Line 5 |
| 7 | $\angle ABE \cong \angle CDF$ (`s7`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r5`) | Line 6 |
| 8 | $\overline{AB} \parallel \overline{CD}$ (`s8`) | Converse of the Alternate Interior Angles Theorem (`r6`) | Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Perpendicular Lines) | `s2` ($\angle AEB$ and $\angle CFD$ are right angles) | Used in sample proof |
| `s2` | `r3` (Definition of Right Triangle) | `s3` ($\triangle ABE$ and $\triangle CDF$ are right triangles) | Used in sample proof |
| `s2` | `r8` (Right Angle Congruence Theorem) | `s9` ($\angle AEB \cong \angle CFD$) | Alternative / reverse route |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s7` ($\angle ABE \cong \angle CDF$) | Used in sample proof |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s4` ($\overline{AB} \cong \overline{CD}$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{AE} \cong \overline{CF}$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\angle AEB \cong \angle CFD$) | Alternative / reverse route |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s10` ($\overline{BE} \cong \overline{DF}$) | Alternative / reverse route |
| `s7` | `r6` (Converse of the Alternate Interior Angles Theorem) | `s8` ($\overline{AB} \parallel \overline{CD}$) | Used in sample proof |
| `s8` | `r7` (Alternate Interior Angles Theorem) | `s7` ($\angle ABE \cong \angle CDF$) | Circular (starts from conclusion) |
| `s4`, `s5`, `s10` | `r10` (Side-Side-Side (SSS) Congruence Theorem) | `s6` ($\triangle ABE \cong \triangle CDF$) | Alternative / reverse route |
| `s4`, `s7`, `s10` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle ABE \cong \triangle CDF$) | Alternative / reverse route |
| `s5`, `s9`, `s10` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle ABE \cong \triangle CDF$) | Alternative / reverse route |
| `s3`, `s4`, `s5` | `r4` (Hypotenuse-Leg (HL) Congruence Theorem) | `s6` ($\triangle ABE \cong \triangle CDF$) | Used in sample proof |
| `s3`, `s4`, `s10` | `r4` (Hypotenuse-Leg (HL) Congruence Theorem) | `s6` ($\triangle ABE \cong \triangle CDF$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s7` ($\angle ABE \cong \angle CDF$) with `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** You must prove $\triangle ABE \cong \triangle CDF$ before using CPCTC to conclude $\angle ABE \cong \angle CDF$.
- **Wrong line:** `s6` ($\triangle ABE \cong \triangle CDF$) with `r9` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The right angle $\angle AEB$ is not included between hypotenuse $\overline{AB}$ and leg $\overline{AE}$, so Side-Angle-Side does not apply.
- **Wrong line:** `s7` ($\angle ABE \cong \angle CDF$) with `r7` (Alternate Interior Angles Theorem) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot use the Alternate Interior Angles Theorem to claim $\angle ABE \cong \angle CDF$ because $\overline{AB} \parallel \overline{CD}$ is the statement you are proving.

### Hints
1. **Plan:** Show that $\triangle ABE$ and $\triangle CDF$ are right triangles, prove them congruent by Hypotenuse-Leg (HL), use CPCTC to get $\angle ABE \cong \angle CDF$, and finish with the Converse of the Alternate Interior Angles Theorem.
2. **First supported step:** From $\overline{AE} \perp \overline{BD}$ and $\overline{CF} \perp \overline{BD}$, state that $\angle AEB$ and $\angle CFD$ are right angles by the Definition of Perpendicular Lines.

## Proof 7: Corresponding Angles and Right Angles to Prove a Midpoint

- **Criterion:** AAS · **Difficulty:** Medium (Level 2) · **Lines:** 8
- **How this argument differs:** Pairs corresponding angles along a collinear base with congruent right angles and vertical legs for AAS, then goes one step past CPCTC to prove $C$ is the midpoint of $\overline{AE}$.

### Figure
- **Coordinates:** $A(0, 0)$, $C(4, 2)$, $E(8, 4)$, $B(2, 6)$, $D(6, 8)$
- **Segments drawn:** $\overline{AE}$, $\overline{AB}$, $\overline{BC}$, $\overline{CD}$, $\overline{DE}$
- **Marks shown (matching the givens):**
  - 1 parallel arrow on $\overline{AB}$ and $\overline{CD}$
  - 1 right-angle square at $\angle BCA$ and 1 right-angle square at $\angle DEC$
  - 1 tick mark on $\overline{BC}$ and $\overline{DE}$

### Givens and Prove
- **Given:** $\overline{AB} \parallel \overline{CD}$ (`s1`); $\angle BCA$ and $\angle DEC$ are right angles (`s3`); $\overline{BC} \cong \overline{DE}$ (`s5`)
- **Prove:** $C$ is the midpoint of $\overline{AE}$ (`s8`)

### Statement Choices (11)
- `s1`: $\overline{AB} \parallel \overline{CD}$
- `s2`: $\angle BAC \cong \angle DCE$
- `s3`: $\angle BCA$ and $\angle DEC$ are right angles
- `s4`: $\angle BCA \cong \angle DEC$
- `s5`: $\overline{BC} \cong \overline{DE}$
- `s6`: $\triangle ABC \cong \triangle CDE$
- `s7`: $\overline{AC} \cong \overline{CE}$
- `s8`: $C$ is the midpoint of $\overline{AE}$
- `s9`: $\angle B \cong \angle D$
- `s10`: $\overline{AB} \cong \overline{CD}$
- `s11`: $\triangle ABC \cong \triangle EDC$

### Reason Choices (9)
- `r1`: Given
- `r2`: Corresponding Angles Theorem
- `r3`: Right Angle Congruence Theorem
- `r4`: Angle-Angle-Side (AAS) Congruence Theorem
- `r5`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r6`: Definition of Midpoint
- `r7`: Angle-Side-Angle (ASA) Congruence Theorem
- `r8`: Converse of the Corresponding Angles Theorem
- `r9`: Alternate Interior Angles Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AB} \parallel \overline{CD}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle BAC \cong \angle DCE$ (`s2`) | Corresponding Angles Theorem (`r2`) | Line 1 |
| 3 | $\angle BCA$ and $\angle DEC$ are right angles (`s3`) | Given (`r1`) | — |
| 4 | $\angle BCA \cong \angle DEC$ (`s4`) | Right Angle Congruence Theorem (`r3`) | Line 3 |
| 5 | $\overline{BC} \cong \overline{DE}$ (`s5`) | Given (`r1`) | — |
| 6 | $\triangle ABC \cong \triangle CDE$ (`s6`) | Angle-Angle-Side (AAS) Congruence Theorem (`r4`) | Line 2, Line 4, Line 5 |
| 7 | $\overline{AC} \cong \overline{CE}$ (`s7`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r5`) | Line 6 |
| 8 | $C$ is the midpoint of $\overline{AE}$ (`s8`) | Definition of Midpoint (`r6`) | Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Corresponding Angles Theorem) | `s2` ($\angle BAC \cong \angle DCE$) | Used in sample proof |
| `s2` | `r8` (Converse of the Corresponding Angles Theorem) | `s1` ($\overline{AB} \parallel \overline{CD}$) | Alternative / reverse route |
| `s3` | `r3` (Right Angle Congruence Theorem) | `s4` ($\angle BCA \cong \angle DEC$) | Used in sample proof |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s7` ($\overline{AC} \cong \overline{CE}$) | Used in sample proof |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\angle BAC \cong \angle DCE$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s4` ($\angle BCA \cong \angle DEC$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{BC} \cong \overline{DE}$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\angle B \cong \angle D$) | Alternative / reverse route |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s10` ($\overline{AB} \cong \overline{CD}$) | Alternative / reverse route |
| `s7` | `r6` (Definition of Midpoint) | `s8` ($C$ is the midpoint of $\overline{AE}$) | Used in sample proof |
| `s8` | `r6` (Definition of Midpoint) | `s7` ($\overline{AC} \cong \overline{CE}$) | Circular (starts from conclusion) |
| `s2`, `s9`, `s10` | `r7` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s2`, `s5`, `s9` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s2`, `s7`, `s9` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s2`, `s4`, `s10` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s2`, `s4`, `s5` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Used in sample proof |
| `s2`, `s4`, `s7` | `r7` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s4`, `s9`, `s10` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s4`, `s5`, `s9` | `r7` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |
| `s4`, `s7`, `s9` | `r4` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABC \cong \triangle CDE$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s6` ($\triangle ABC \cong \triangle CDE$) with `r7` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** Check where $\overline{BC}$ lies: it is opposite $\angle BAC$, not between $\angle BAC$ and $\angle BCA$, so ASA does not match these parts.
- **Wrong line:** `s7` ($\overline{AC} \cong \overline{CE}$) with `r6` (Definition of Midpoint) — **Tag:** `circular_reasoning`  
  **Feedback:** That $C$ is the midpoint of $\overline{AE}$ is the conclusion you need to prove, so you cannot use the Definition of Midpoint to claim $\overline{AC} \cong \overline{CE}$ first.
- **Wrong line:** `s2` ($\angle BAC \cong \angle DCE$) with `r9` (Alternate Interior Angles Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** $\angle BAC$ and $\angle DCE$ sit in matching positions on the same side of transversal $\overline{AE}$, so they are corresponding angles, not alternate interior angles.

### Hints
1. **Plan:** Get $\angle BAC \cong \angle DCE$ from the parallel segments and $\angle BCA \cong \angle DEC$ from the right angles, prove $\triangle ABC \cong \triangle CDE$ by AAS, then use CPCTC and the Definition of Midpoint.
2. **First supported step:** From $\overline{AB} \parallel \overline{CD}$ cut by $\overline{AE}$, state $\angle BAC \cong \angle DCE$ by the Corresponding Angles Theorem.

## Proof 8: Two-Stage Kite Congruence with an Interior Point on the Diagonal

- **Criterion:** SSS + SAS · **Difficulty:** Hard (Level 3) · **Lines:** 8
- **How this argument differs:** Uses a two-stage congruence plan on a kite with interior point $E$ on diagonal $\overline{AC}$: first proves $\triangle ABC \cong \triangle ADC$ by SSS, uses CPCTC to get $\angle BAE \cong \angle DAE$ (or $\angle BCE \cong \angle DCE$), then proves $\triangle ABE \cong \triangle ADE$ (or $\triangle CBE \cong \triangle CDE$) by SAS to conclude $\overline{BE} \cong \overline{DE}$ by CPCTC.

### Figure
- **Coordinates:** $A(0, 0)$, $B(1, 8)$, $C(14, 7)$, $D(7, -4)$, $E(12, 6)$
- **Segments drawn:** $\overline{AB}$, $\overline{AD}$, $\overline{CB}$, $\overline{CD}$, $\overline{AC}$, $\overline{BE}$, $\overline{DE}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AB}$ and $\overline{AD}$
  - 2 tick marks on $\overline{CB}$ and $\overline{CD}$
  - Note: $E$ lies on $\overline{AC}$ between $A$ and $C$ (with $\overline{BE}$ and $\overline{DE}$ not collinear)

### Givens and Prove
- **Given:** $\overline{AB} \cong \overline{AD}$ (`s1`); $\overline{CB} \cong \overline{CD}$ (`s2`)
- **Prove:** $\overline{BE} \cong \overline{DE}$ (`s8`)

### Statement Choices (14)
- `s1`: $\overline{AB} \cong \overline{AD}$
- `s2`: $\overline{CB} \cong \overline{CD}$
- `s3`: $\overline{AC} \cong \overline{AC}$
- `s4`: $\triangle ABC \cong \triangle ADC$
- `s5`: $\angle BAE \cong \angle DAE$
- `s6`: $\overline{AE} \cong \overline{AE}$
- `s7`: $\triangle ABE \cong \triangle ADE$
- `s8`: $\overline{BE} \cong \overline{DE}$
- `s9`: $\angle BCE \cong \angle DCE$
- `s10`: $\overline{CE} \cong \overline{CE}$
- `s11`: $\triangle CBE \cong \triangle CDE$
- `s12`: $\angle ABC \cong \angle ADC$
- `s13`: $\triangle ABE \cong \triangle CDE$
- `s14`: $\triangle ABC \cong \triangle ACD$

### Reason Choices (8)
- `r1`: Given
- `r2`: Reflexive Property of Congruence
- `r3`: Side-Side-Side (SSS) Congruence Theorem
- `r4`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r5`: Side-Angle-Side (SAS) Congruence Theorem
- `r6`: Angle-Side-Angle (ASA) Congruence Theorem
- `r7`: Angle-Angle-Side (AAS) Congruence Theorem
- `r8`: Vertical Angles Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AB} \cong \overline{AD}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{CB} \cong \overline{CD}$ (`s2`) | Given (`r1`) | — |
| 3 | $\overline{AC} \cong \overline{AC}$ (`s3`) | Reflexive Property of Congruence (`r2`) | — |
| 4 | $\triangle ABC \cong \triangle ADC$ (`s4`) | Side-Side-Side (SSS) Congruence Theorem (`r3`) | Line 1, Line 2, Line 3 |
| 5 | $\angle BAE \cong \angle DAE$ (`s5`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r4`) | Line 4 |
| 6 | $\overline{AE} \cong \overline{AE}$ (`s6`) | Reflexive Property of Congruence (`r2`) | — |
| 7 | $\triangle ABE \cong \triangle ADE$ (`s7`) | Side-Angle-Side (SAS) Congruence Theorem (`r5`) | Line 1, Line 5, Line 6 |
| 8 | $\overline{BE} \cong \overline{DE}$ (`s8`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r4`) | Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s3` ($\overline{AC} \cong \overline{AC}$) | Figure-supported fact |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s6` ($\overline{AE} \cong \overline{AE}$) | Figure-supported fact |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s10` ($\overline{CE} \cong \overline{CE}$) | Figure-supported fact (alternative route via $\triangle CBE \cong \triangle CDE$) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\angle BAE \cong \angle DAE$) | Used in sample proof ($E$ lies on $\overline{AC}$, so $\angle BAE$ is $\angle BAC$ and $\angle DAE$ is $\angle DAC$) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\angle BCE \cong \angle DCE$) | Alternative / reverse route ($E$ lies on $\overline{AC}$, so $\angle BCE$ is $\angle BCA$ and $\angle DCE$ is $\angle DCA$) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s12` ($\angle ABC \cong \angle ADC$) | Alternative / reverse route |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s1` ($\overline{AB} \cong \overline{AD}$) | Circular (derives congruence part from congruence) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\overline{CB} \cong \overline{CD}$) | Circular (derives congruence part from congruence) |
| `s7` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s8` ($\overline{BE} \cong \overline{DE}$) | Used in sample proof |
| `s7` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s1` ($\overline{AB} \cong \overline{AD}$) | Circular (derives congruence part from congruence) |
| `s7` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\angle BAE \cong \angle DAE$) | Circular (derives congruence part from congruence) |
| `s11` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s8` ($\overline{BE} \cong \overline{DE}$) | Alternative / reverse route (valid second-stage route via $\triangle CBE \cong \triangle CDE$) |
| `s11` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\overline{CB} \cong \overline{CD}$) | Circular (derives congruence part from congruence) |
| `s11` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\angle BCE \cong \angle DCE$) | Circular (derives congruence part from congruence) |
| `s1`, `s2`, `s3` | `r3` (Side-Side-Side (SSS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Used in sample proof |
| `s1`, `s2`, `s12` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s1`, `s3`, `s5` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s2`, `s3`, `s9` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s1`, `s5`, `s9` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s2`, `s5`, `s9` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s3`, `s5`, `s9` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s1`, `s5`, `s12` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s2`, `s5`, `s12` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s3`, `s5`, `s12` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s1`, `s9`, `s12` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s2`, `s9`, `s12` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s3`, `s9`, `s12` | `r7` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABC \cong \triangle ADC$) | Alternative / reverse route |
| `s1`, `s6`, `s8` | `r3` (Side-Side-Side (SSS) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ADE$) | Alternative / reverse route |
| `s1`, `s5`, `s6` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle ABE \cong \triangle ADE$) | Used in sample proof |
| `s2`, `s8`, `s10` | `r3` (Side-Side-Side (SSS) Congruence Theorem) | `s11` ($\triangle CBE \cong \triangle CDE$) | Alternative / reverse route |
| `s2`, `s9`, `s10` | `r5` (Side-Angle-Side (SAS) Congruence Theorem) | `s11` ($\triangle CBE \cong \triangle CDE$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s8` ($\overline{BE} \cong \overline{DE}$) with `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** $\overline{BE}$ and $\overline{DE}$ are not sides of $\triangle ABC$ and $\triangle ADC$. Prove $\triangle ABE \cong \triangle ADE$ (or $\triangle CBE \cong \triangle CDE$) before using CPCTC to conclude $\overline{BE} \cong \overline{DE}$.
- **Wrong line:** `s13` ($\triangle ABE \cong \triangle CDE$) with `r5` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `wrong_triangles`  
  **Feedback:** $\triangle ABE$ and $\triangle CDE$ do not match the given congruent sides ($\overline{AB}$ matches $\overline{AD}$, not $\overline{CD}$). Pair $\triangle ABE$ with $\triangle ADE$, or $\triangle CBE$ with $\triangle CDE$.
- **Wrong line:** `s7` ($\triangle ABE \cong \triangle ADE$) with `r3` (Side-Side-Side (SSS) Congruence Theorem) — **Tag:** `circular_reasoning`  
  **Feedback:** Using Side-Side-Side for $\triangle ABE \cong \triangle ADE$ requires $\overline{BE} \cong \overline{DE}$, which is the statement you are trying to prove.

### Hints
1. **Plan:** First prove $\triangle ABC \cong \triangle ADC$ by SSS, use CPCTC to get $\angle BAE \cong \angle DAE$ (or $\angle BCE \cong \angle DCE$), then prove $\triangle ABE \cong \triangle ADE$ (or $\triangle CBE \cong \triangle CDE$) by SAS and finish with CPCTC.
2. **First supported step:** State the two given side congruences and add $\overline{AC} \cong \overline{AC}$ by the Reflexive Property of Congruence.

## Proof 9: Two-Stage Overlapping ASA into Altitude HL

- **Criterion:** ASA + HL · **Difficulty:** Hard (Level 3) · **Lines:** 10 · **Overlapping:** Yes
- **How this argument differs:** Chains an overlapping first pair ($\triangle ABD \cong \triangle ACE$ by ASA via shared $\angle BAC$) through CPCTC ($\overline{AB} \cong \overline{AC}$) into a second pair of right triangles ($\triangle ABF \cong \triangle ACF$ by HL) sharing altitude $\overline{AF}$ to prove $\overline{BF} \cong \overline{CF}$.

### Figure
- **Coordinates:** $A(-6, 18)$, $B(-9, -3)$, $C(9, 3)$, $D(4, 8)$, $E(-8, 4)$, $F(0, 0)$
- **Segments drawn:** $\overline{AB}$, $\overline{AC}$, $\overline{BC}$, $\overline{BD}$, $\overline{CE}$, $\overline{AF}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AD}$ and $\overline{AE}$
  - 1 arc on $\angle ADB$ and $\angle AEC$
  - 1 right-angle square at $\angle AFB$ and 1 right-angle square at $\angle AFC$

### Givens and Prove
- **Given:** $\overline{AD} \cong \overline{AE}$ (`s1`); $\angle ADB \cong \angle AEC$ (`s2`); $\angle AFB$ and $\angle AFC$ are right angles (`s6`)
- **Prove:** $\overline{BF} \cong \overline{CF}$ (`s10`)

### Statement Choices (13)
- `s1`: $\overline{AD} \cong \overline{AE}$
- `s2`: $\angle ADB \cong \angle AEC$
- `s3`: $\angle BAC \cong \angle BAC$
- `s4`: $\triangle ABD \cong \triangle ACE$
- `s5`: $\overline{AB} \cong \overline{AC}$
- `s6`: $\angle AFB$ and $\angle AFC$ are right angles
- `s7`: $\triangle ABF$ and $\triangle ACF$ are right triangles
- `s8`: $\overline{AF} \cong \overline{AF}$
- `s9`: $\triangle ABF \cong \triangle ACF$
- `s10`: $\overline{BF} \cong \overline{CF}$
- `s11`: $\overline{BD} \cong \overline{CE}$
- `s12`: $\angle AFB \cong \angle AFC$
- `s13`: $\triangle ABD \cong \triangle AEC$

### Reason Choices (10)
- `r1`: Given
- `r2`: Reflexive Property of Congruence
- `r3`: Angle-Side-Angle (ASA) Congruence Theorem
- `r4`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r5`: Definition of Right Triangle
- `r6`: Hypotenuse-Leg (HL) Congruence Theorem
- `r7`: Right Angle Congruence Theorem
- `r8`: Side-Angle-Side (SAS) Congruence Theorem
- `r9`: Side-Side-Side (SSS) Congruence Theorem
- `r10`: Angle-Angle-Side (AAS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AD} \cong \overline{AE}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle ADB \cong \angle AEC$ (`s2`) | Given (`r1`) | — |
| 3 | $\angle BAC \cong \angle BAC$ (`s3`) | Reflexive Property of Congruence (`r2`) | — |
| 4 | $\triangle ABD \cong \triangle ACE$ (`s4`) | Angle-Side-Angle (ASA) Congruence Theorem (`r3`) | Line 1, Line 2, Line 3 |
| 5 | $\overline{AB} \cong \overline{AC}$ (`s5`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r4`) | Line 4 |
| 6 | $\angle AFB$ and $\angle AFC$ are right angles (`s6`) | Given (`r1`) | — |
| 7 | $\triangle ABF$ and $\triangle ACF$ are right triangles (`s7`) | Definition of Right Triangle (`r5`) | Line 6 |
| 8 | $\overline{AF} \cong \overline{AF}$ (`s8`) | Reflexive Property of Congruence (`r2`) | — |
| 9 | $\triangle ABF \cong \triangle ACF$ (`s9`) | Hypotenuse-Leg (HL) Congruence Theorem (`r6`) | Line 5, Line 7, Line 8 |
| 10 | $\overline{BF} \cong \overline{CF}$ (`s10`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r4`) | Line 9 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s3` ($\angle BAC \cong \angle BAC$) | Figure-supported fact |
| *(figure only)* | `r2` (Reflexive Property of Congruence) | `s8` ($\overline{AF} \cong \overline{AF}$) | Figure-supported fact |
| `s6` | `r5` (Definition of Right Triangle) | `s7` ($\triangle ABF$ and $\triangle ACF$ are right triangles) | Used in sample proof |
| `s6` | `r7` (Right Angle Congruence Theorem) | `s12` ($\angle AFB \cong \angle AFC$) | Alternative / reverse route |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{AB} \cong \overline{AC}$) | Used in sample proof |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s1` ($\overline{AD} \cong \overline{AE}$) | Circular (derives congruence part from congruence) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\angle ADB \cong \angle AEC$) | Circular (derives congruence part from congruence) |
| `s4` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s11` ($\overline{BD} \cong \overline{CE}$) | Alternative / reverse route |
| `s9` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s10` ($\overline{BF} \cong \overline{CF}$) | Used in sample proof |
| `s9` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{AB} \cong \overline{AC}$) | Circular (derives congruence part from congruence) |
| `s9` | `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s12` ($\angle AFB \cong \angle AFC$) | Alternative / reverse route |
| `s1`, `s5`, `s11` | `r9` (Side-Side-Side (SSS) Congruence Theorem) | `s4` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s1`, `s3`, `s5` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s1`, `s2`, `s11` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s4` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s1`, `s2`, `s3` | `r3` (Angle-Side-Angle (ASA) Congruence Theorem) | `s4` ($\triangle ABD \cong \triangle ACE$) | Used in sample proof |
| `s2`, `s3`, `s5` | `r10` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s2`, `s3`, `s11` | `r10` (Angle-Angle-Side (AAS) Congruence Theorem) | `s4` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s5`, `s8`, `s10` | `r9` (Side-Side-Side (SSS) Congruence Theorem) | `s9` ($\triangle ABF \cong \triangle ACF$) | Alternative / reverse route |
| `s8`, `s10`, `s12` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s9` ($\triangle ABF \cong \triangle ACF$) | Alternative / reverse route |
| `s5`, `s7`, `s8` | `r6` (Hypotenuse-Leg (HL) Congruence Theorem) | `s9` ($\triangle ABF \cong \triangle ACF$) | Used in sample proof |
| `s5`, `s7`, `s10` | `r6` (Hypotenuse-Leg (HL) Congruence Theorem) | `s9` ($\triangle ABF \cong \triangle ACF$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s13` ($\triangle ABD \cong \triangle AEC$) with `r3` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `overlap_not_separated`  
  **Feedback:** Separate the overlapping triangles carefully: $D$ lies on $\overline{AC}$ and matches $E$ on $\overline{AB}$, so the congruence is $\triangle ABD \cong \triangle ACE$.
- **Wrong line:** `s9` ($\triangle ABF \cong \triangle ACF$) with `r8` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The right angle $\angle AFB$ lies between legs $\overline{AF}$ and $\overline{BF}$, not between leg $\overline{AF}$ and hypotenuse $\overline{AB}$, so SAS does not apply.
- **Wrong line:** `s10` ($\overline{BF} \cong \overline{CF}$) with `r4` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** $\overline{BF}$ and $\overline{CF}$ are sides of $\triangle ABF$ and $\triangle ACF$, not of $\triangle ABD$ and $\triangle ACE$. Prove $\triangle ABF \cong \triangle ACF$ before applying CPCTC.

### Hints
1. **Plan:** First separate the overlapping triangles $\triangle ABD$ and $\triangle ACE$ to prove them congruent by ASA, use CPCTC to get $\overline{AB} \cong \overline{AC}$, then prove $\triangle ABF \cong \triangle ACF$ by HL and finish with CPCTC.
2. **First supported step:** State $\overline{AD} \cong \overline{AE}$ and $\angle ADB \cong \angle AEC$ as Givens, then add $\angle BAC \cong \angle BAC$ by the Reflexive Property of Congruence.

## Proof 10: Right Angles and ASA to Place a Point on a Perpendicular Bisector

- **Criterion:** ASA · **Difficulty:** Hard (Level 3) · **Lines:** 9
- **How this argument differs:** Proves $\triangle PAC \cong \triangle PBD$ by ASA from perpendicular legs and included sides, then goes past CPCTC and segment-length equality to apply the Converse of the Perpendicular Bisector Theorem.

### Figure
- **Coordinates:** $A(-4, 0)$, $B(0, 4)$, $P(2, -2)$, $C(-4, -2)$, $D(2, 4)$
- **Segments drawn:** $\overline{AB}$, $\overline{PA}$, $\overline{PB}$, $\overline{PC}$, $\overline{AC}$, $\overline{PD}$, $\overline{BD}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle PCA$ and 1 right-angle square at $\angle PDB$
  - 1 arc on $\angle APC$ and $\angle BPD$
  - 1 tick mark on $\overline{PC}$ and $\overline{PD}$

### Givens and Prove
- **Given:** $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$ (`s1`); $\angle APC \cong \angle BPD$ (`s4`); $\overline{PC} \cong \overline{PD}$ (`s5`)
- **Prove:** $P$ lies on the perpendicular bisector of $\overline{AB}$ (`s9`)

### Statement Choices (11)
- `s1`: $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$
- `s2`: $\angle PCA$ and $\angle PDB$ are right angles
- `s3`: $\angle PCA \cong \angle PDB$
- `s4`: $\angle APC \cong \angle BPD$
- `s5`: $\overline{PC} \cong \overline{PD}$
- `s6`: $\triangle PAC \cong \triangle PBD$
- `s7`: $\overline{PA} \cong \overline{PB}$
- `s8`: $PA = PB$
- `s9`: $P$ lies on the perpendicular bisector of $\overline{AB}$
- `s10`: $\overline{AC} \cong \overline{BD}$
- `s11`: $\triangle PAC \cong \triangle PDB$

### Reason Choices (10)
- `r1`: Given
- `r2`: Definition of Perpendicular Lines
- `r3`: Right Angle Congruence Theorem
- `r4`: Angle-Side-Angle (ASA) Congruence Theorem
- `r5`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r6`: Definition of Congruent Segments
- `r7`: Converse of the Perpendicular Bisector Theorem
- `r8`: Perpendicular Bisector Theorem
- `r9`: Angle-Angle-Side (AAS) Congruence Theorem
- `r10`: Side-Angle-Side (SAS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle PCA$ and $\angle PDB$ are right angles (`s2`) | Definition of Perpendicular Lines (`r2`) | Line 1 |
| 3 | $\angle PCA \cong \angle PDB$ (`s3`) | Right Angle Congruence Theorem (`r3`) | Line 2 |
| 4 | $\angle APC \cong \angle BPD$ (`s4`) | Given (`r1`) | — |
| 5 | $\overline{PC} \cong \overline{PD}$ (`s5`) | Given (`r1`) | — |
| 6 | $\triangle PAC \cong \triangle PBD$ (`s6`) | Angle-Side-Angle (ASA) Congruence Theorem (`r4`) | Line 3, Line 4, Line 5 |
| 7 | $\overline{PA} \cong \overline{PB}$ (`s7`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r5`) | Line 6 |
| 8 | $PA = PB$ (`s8`) | Definition of Congruent Segments (`r6`) | Line 7 |
| 9 | $P$ lies on the perpendicular bisector of $\overline{AB}$ (`s9`) | Converse of the Perpendicular Bisector Theorem (`r7`) | Line 8 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Perpendicular Lines) | `s2` ($\angle PCA$ and $\angle PDB$ are right angles) | Used in sample proof |
| `s2` | `r3` (Right Angle Congruence Theorem) | `s3` ($\angle PCA \cong \angle PDB$) | Used in sample proof |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s7` ($\overline{PA} \cong \overline{PB}$) | Used in sample proof |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s3` ($\angle PCA \cong \angle PDB$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s4` ($\angle APC \cong \angle BPD$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{PC} \cong \overline{PD}$) | Circular (derives congruence part from congruence) |
| `s6` | `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s10` ($\overline{AC} \cong \overline{BD}$) | Alternative / reverse route |
| `s7` | `r6` (Definition of Congruent Segments) | `s8` ($PA = PB$) | Used in sample proof |
| `s8` | `r6` (Definition of Congruent Segments) | `s7` ($\overline{PA} \cong \overline{PB}$) | Alternative / reverse route |
| `s8` | `r7` (Converse of the Perpendicular Bisector Theorem) | `s9` ($P$ lies on the perpendicular bisector of $\overline{AB}$) | Used in sample proof |
| `s9` | `r8` (Perpendicular Bisector Theorem) | `s8` ($PA = PB$) | Circular (starts from conclusion) |
| `s4`, `s5`, `s7` | `r10` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle PAC \cong \triangle PBD$) | Alternative / reverse route |
| `s3`, `s5`, `s10` | `r10` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle PAC \cong \triangle PBD$) | Alternative / reverse route |
| `s3`, `s4`, `s7` | `r9` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle PAC \cong \triangle PBD$) | Alternative / reverse route |
| `s3`, `s4`, `s5` | `r4` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle PAC \cong \triangle PBD$) | Used in sample proof |
| `s3`, `s4`, `s10` | `r9` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle PAC \cong \triangle PBD$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s9` ($P$ lies on the perpendicular bisector of $\overline{AB}$) with `r8` (Perpendicular Bisector Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The Perpendicular Bisector Theorem starts from a point on the perpendicular bisector to conclude equal distances. Here you have $PA = PB$ and are proving where $P$ lies, which uses the converse.
- **Wrong line:** `s8` ($PA = PB$) with `r8` (Perpendicular Bisector Theorem) — **Tag:** `circular_reasoning`  
  **Feedback:** You cannot use the Perpendicular Bisector Theorem to get $PA = PB$ before proving that $P$ lies on the perpendicular bisector of $\overline{AB}$.
- **Wrong line:** `s7` ($\overline{PA} \cong \overline{PB}$) with `r5` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** State and prove $\triangle PAC \cong \triangle PBD$ before applying CPCTC to conclude $\overline{PA} \cong \overline{PB}$.

### Hints
1. **Plan:** Use the perpendicular givens to get congruent right angles, prove $\triangle PAC \cong \triangle PBD$ by ASA, get $PA = PB$ via CPCTC, and finish with the Converse of the Perpendicular Bisector Theorem.
2. **First supported step:** From $\overline{AC} \perp \overline{PC}$ and $\overline{BD} \perp \overline{PD}$, state that $\angle PCA$ and $\angle PDB$ are right angles.

## Proof 11: Two Points on a Perpendicular Bisector to Prove an Angle Bisector

- **Criterion:** SSS · **Difficulty:** Hard (Level 3) · **Lines:** 10
- **How this argument differs:** Applies the Perpendicular Bisector Theorem to two distinct points $P$ and $Q$ on the perpendicular bisector of $\overline{AB}$ to build SSS with no side congruences given directly, then goes past CPCTC to prove $\overrightarrow{PQ}$ bisects $\angle APB$.

### Figure
- **Coordinates:** $A(-3, 1)$, $B(3, -1)$, $M(0, 0)$, $P(2, 6)$, $Q(-1, -3)$
- **Segments drawn:** $\overline{AB}$, $\overline{PQ}$, $\overline{PA}$, $\overline{PB}$, $\overline{QA}$, $\overline{QB}$
- **Marks shown (matching the givens):**
  - 1 tick mark on $\overline{AM}$ and $\overline{BM}$, and 1 right-angle square at $\angle AMP$ (indicating $\overline{PQ}$ is the perpendicular bisector of $\overline{AB}$)

### Givens and Prove
- **Given:** $P$ lies on the perpendicular bisector of $\overline{AB}$ (`s1`); $Q$ lies on the perpendicular bisector of $\overline{AB}$ (`s4`)
- **Prove:** $\overrightarrow{PQ}$ bisects $\angle APB$ (`s10`)

### Statement Choices (12)
- `s1`: $P$ lies on the perpendicular bisector of $\overline{AB}$
- `s2`: $PA = PB$
- `s3`: $\overline{PA} \cong \overline{PB}$
- `s4`: $Q$ lies on the perpendicular bisector of $\overline{AB}$
- `s5`: $QA = QB$
- `s6`: $\overline{QA} \cong \overline{QB}$
- `s7`: $\overline{PQ} \cong \overline{PQ}$
- `s8`: $\triangle PAQ \cong \triangle PBQ$
- `s9`: $\angle APQ \cong \angle BPQ$
- `s10`: $\overrightarrow{PQ}$ bisects $\angle APB$
- `s11`: $\angle PAQ \cong \angle PBQ$
- `s12`: $\overline{PA} \cong \overline{QA}$

### Reason Choices (9)
- `r1`: Given
- `r2`: Perpendicular Bisector Theorem
- `r3`: Definition of Congruent Segments
- `r4`: Reflexive Property of Congruence
- `r5`: Side-Side-Side (SSS) Congruence Theorem
- `r6`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r7`: Definition of Angle Bisector
- `r8`: Converse of the Perpendicular Bisector Theorem
- `r9`: Side-Angle-Side (SAS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $P$ lies on the perpendicular bisector of $\overline{AB}$ (`s1`) | Given (`r1`) | — |
| 2 | $PA = PB$ (`s2`) | Perpendicular Bisector Theorem (`r2`) | Line 1 |
| 3 | $\overline{PA} \cong \overline{PB}$ (`s3`) | Definition of Congruent Segments (`r3`) | Line 2 |
| 4 | $Q$ lies on the perpendicular bisector of $\overline{AB}$ (`s4`) | Given (`r1`) | — |
| 5 | $QA = QB$ (`s5`) | Perpendicular Bisector Theorem (`r2`) | Line 4 |
| 6 | $\overline{QA} \cong \overline{QB}$ (`s6`) | Definition of Congruent Segments (`r3`) | Line 5 |
| 7 | $\overline{PQ} \cong \overline{PQ}$ (`s7`) | Reflexive Property of Congruence (`r4`) | — |
| 8 | $\triangle PAQ \cong \triangle PBQ$ (`s8`) | Side-Side-Side (SSS) Congruence Theorem (`r5`) | Line 3, Line 6, Line 7 |
| 9 | $\angle APQ \cong \angle BPQ$ (`s9`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r6`) | Line 8 |
| 10 | $\overrightarrow{PQ}$ bisects $\angle APB$ (`s10`) | Definition of Angle Bisector (`r7`) | Line 9 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Perpendicular Bisector Theorem) | `s2` ($PA = PB$) | Used in sample proof |
| `s2` | `r8` (Converse of the Perpendicular Bisector Theorem) | `s1` ($P$ lies on the perpendicular bisector of $\overline{AB}$) | Alternative / reverse route |
| `s2` | `r3` (Definition of Congruent Segments) | `s3` ($\overline{PA} \cong \overline{PB}$) | Used in sample proof |
| `s3` | `r3` (Definition of Congruent Segments) | `s2` ($PA = PB$) | Alternative / reverse route |
| `s4` | `r2` (Perpendicular Bisector Theorem) | `s5` ($QA = QB$) | Used in sample proof |
| `s5` | `r8` (Converse of the Perpendicular Bisector Theorem) | `s4` ($Q$ lies on the perpendicular bisector of $\overline{AB}$) | Alternative / reverse route |
| `s5` | `r3` (Definition of Congruent Segments) | `s6` ($\overline{QA} \cong \overline{QB}$) | Used in sample proof |
| `s6` | `r3` (Definition of Congruent Segments) | `s5` ($QA = QB$) | Alternative / reverse route |
| *(figure only)* | `r4` (Reflexive Property of Congruence) | `s7` ($\overline{PQ} \cong \overline{PQ}$) | Figure-supported fact |
| `s8` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\angle APQ \cong \angle BPQ$) | Used in sample proof |
| `s8` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s3` ($\overline{PA} \cong \overline{PB}$) | Circular (derives congruence part from congruence) |
| `s8` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s6` ($\overline{QA} \cong \overline{QB}$) | Circular (derives congruence part from congruence) |
| `s8` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s11` ($\angle PAQ \cong \angle PBQ$) | Alternative / reverse route |
| `s9` | `r7` (Definition of Angle Bisector) | `s10` ($\overrightarrow{PQ}$ bisects $\angle APB$) | Used in sample proof |
| `s10` | `r7` (Definition of Angle Bisector) | `s9` ($\angle APQ \cong \angle BPQ$) | Circular (starts from conclusion) |
| `s3`, `s6`, `s7` | `r5` (Side-Side-Side (SSS) Congruence Theorem) | `s8` ($\triangle PAQ \cong \triangle PBQ$) | Used in sample proof |
| `s3`, `s6`, `s11` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle PAQ \cong \triangle PBQ$) | Alternative / reverse route |
| `s3`, `s7`, `s9` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s8` ($\triangle PAQ \cong \triangle PBQ$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s2` ($PA = PB$) with `r8` (Converse of the Perpendicular Bisector Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The Converse of the Perpendicular Bisector Theorem places a point on the perpendicular bisector from equal distances. Here $P$ is already on the perpendicular bisector.
- **Wrong line:** `s9` ($\angle APQ \cong \angle BPQ$) with `r7` (Definition of Angle Bisector) — **Tag:** `circular_reasoning`  
  **Feedback:** That $\overrightarrow{PQ}$ bisects $\angle APB$ is the conclusion to prove, so you cannot use the Definition of Angle Bisector to get $\angle APQ \cong \angle BPQ$ first.
- **Wrong line:** `s9` ($\angle APQ \cong \angle BPQ$) with `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** Prove $\triangle PAQ \cong \triangle PBQ$ by Side-Side-Side before applying CPCTC to get $\angle APQ \cong \angle BPQ$.

### Hints
1. **Plan:** Apply the Perpendicular Bisector Theorem to both $P$ and $Q$ to get two pairs of congruent sides, pair them with shared side $\overline{PQ}$ for SSS, then use CPCTC and the Definition of Angle Bisector.
2. **First supported step:** Since $P$ lies on the perpendicular bisector of $\overline{AB}$, conclude $PA = PB$ by the Perpendicular Bisector Theorem.

## Proof 12: Overlapping Triangles with Complementary Angles and a Shared Base

- **Criterion:** ASA · **Difficulty:** Hard (Level 3) · **Lines:** 8 · **Overlapping:** Yes
- **How this argument differs:** Uses right angles at the base of overlapping triangles $\triangle ABC$ and $\triangle DCB$ with the Complement Theorem and Congruent Complements Theorem to obtain ASA and prove the diagonals $\overline{AC} \cong \overline{DB}$.

### Figure
- **Coordinates:** $B(0, 0)$, $C(6, 2)$, $A(-1, 3)$, $D(5, 5)$
- **Segments drawn:** $\overline{AB}$, $\overline{BC}$, $\overline{CD}$, $\overline{AC}$, $\overline{BD}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle ABC$ and 1 right-angle square at $\angle DCB$
  - 1 arc on $\angle ABD$ and $\angle DCA$

### Givens and Prove
- **Given:** $\angle ABC$ and $\angle DCB$ are right angles (`s1`); $\angle ABD \cong \angle DCA$ (`s4`)
- **Prove:** $\overline{AC} \cong \overline{DB}$ (`s8`)

### Statement Choices (11)
- `s1`: $\angle ABC$ and $\angle DCB$ are right angles
- `s2`: $\angle ABC \cong \angle DCB$
- `s3`: $\angle ABD$ and $\angle DBC$ are complementary, and $\angle DCA$ and $\angle ACB$ are complementary
- `s4`: $\angle ABD \cong \angle DCA$
- `s5`: $\angle DBC \cong \angle ACB$
- `s6`: $\overline{BC} \cong \overline{CB}$
- `s7`: $\triangle ABC \cong \triangle DCB$
- `s8`: $\overline{AC} \cong \overline{DB}$
- `s9`: $\overline{AB} \cong \overline{DC}$
- `s10`: $\angle BAC \cong \angle CDB$
- `s11`: $\triangle ABC \cong \triangle DBC$

### Reason Choices (10)
- `r1`: Given
- `r2`: Right Angle Congruence Theorem
- `r3`: Complement Theorem
- `r4`: Congruent Complements Theorem
- `r5`: Reflexive Property of Congruence
- `r6`: Angle-Side-Angle (ASA) Congruence Theorem
- `r7`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r8`: Angle-Angle-Side (AAS) Congruence Theorem
- `r9`: Congruent Supplements Theorem
- `r10`: Side-Angle-Side (SAS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\angle ABC$ and $\angle DCB$ are right angles (`s1`) | Given (`r1`) | — |
| 2 | $\angle ABC \cong \angle DCB$ (`s2`) | Right Angle Congruence Theorem (`r2`) | Line 1 |
| 3 | $\angle ABD$ and $\angle DBC$ are complementary, and $\angle DCA$ and $\angle ACB$ are complementary (`s3`) | Complement Theorem (`r3`) | Line 1 |
| 4 | $\angle ABD \cong \angle DCA$ (`s4`) | Given (`r1`) | — |
| 5 | $\angle DBC \cong \angle ACB$ (`s5`) | Congruent Complements Theorem (`r4`) | Line 3, Line 4 |
| 6 | $\overline{BC} \cong \overline{CB}$ (`s6`) | Reflexive Property of Congruence (`r5`) | — |
| 7 | $\triangle ABC \cong \triangle DCB$ (`s7`) | Angle-Side-Angle (ASA) Congruence Theorem (`r6`) | Line 2, Line 5, Line 6 |
| 8 | $\overline{AC} \cong \overline{DB}$ (`s8`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r7`) | Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Right Angle Congruence Theorem) | `s2` ($\angle ABC \cong \angle DCB$) | Used in sample proof |
| `s1` | `r3` (Complement Theorem) | `s3` ($\angle ABD$ and $\angle DBC$ are complementary, and $\angle DCA$ and $\angle ACB$ are complementary) | Used in sample proof |
| `s3`, `s4` | `r4` (Congruent Complements Theorem) | `s5` ($\angle DBC \cong \angle ACB$) | Used in sample proof |
| `s3`, `s5` | `r4` (Congruent Complements Theorem) | `s4` ($\angle ABD \cong \angle DCA$) | Alternative / reverse route |
| *(figure only)* | `r5` (Reflexive Property of Congruence) | `s6` ($\overline{BC} \cong \overline{CB}$) | Figure-supported fact |
| `s7` | `r7` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s8` ($\overline{AC} \cong \overline{DB}$) | Used in sample proof |
| `s7` | `r7` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\angle ABC \cong \angle DCB$) | Circular (derives congruence part from congruence) |
| `s7` | `r7` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\angle DBC \cong \angle ACB$) | Circular (derives congruence part from congruence) |
| `s7` | `r7` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\overline{AB} \cong \overline{DC}$) | Alternative / reverse route |
| `s7` | `r7` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s10` ($\angle BAC \cong \angle CDB$) | Alternative / reverse route |
| `s2`, `s6`, `s9` | `r10` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s8`, `s9`, `s10` | `r10` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s5`, `s6`, `s8` | `r10` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s2`, `s9`, `s10` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s2`, `s6`, `s10` | `r8` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s2`, `s8`, `s10` | `r8` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s5`, `s9`, `s10` | `r8` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s5`, `s6`, `s10` | `r8` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s5`, `s8`, `s10` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s2`, `s5`, `s9` | `r8` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |
| `s2`, `s5`, `s6` | `r6` (Angle-Side-Angle (ASA) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Used in sample proof |
| `s2`, `s5`, `s8` | `r8` (Angle-Angle-Side (AAS) Congruence Theorem) | `s7` ($\triangle ABC \cong \triangle DCB$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s5` ($\angle DBC \cong \angle ACB$) with `r9` (Congruent Supplements Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The two pairs of adjacent angles form right angles ($90^\circ$), not straight angles ($180^\circ$), so they are complementary rather than supplementary.
- **Wrong line:** `s11` ($\triangle ABC \cong \triangle DBC$) with `r6` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `overlap_not_separated`  
  **Feedback:** Check the vertex correspondence of the two overlapping triangles: right angle $B$ in $\triangle ABC$ matches right angle $C$ in $\triangle DCB$.
- **Wrong line:** `s8` ($\overline{AC} \cong \overline{DB}$) with `r7` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** You must prove $\triangle ABC \cong \triangle DCB$ before using CPCTC to conclude $\overline{AC} \cong \overline{DB}$.

### Hints
1. **Plan:** Use the right angles to show $\angle DBC \cong \angle ACB$ via the Complement Theorem and Congruent Complements Theorem, prove $\triangle ABC \cong \triangle DCB$ by ASA using shared side $\overline{BC}$, and finish with CPCTC.
2. **First supported step:** From $\angle ABC$ and $\angle DCB$ being right angles, state $\angle ABC \cong \angle DCB$ by the Right Angle Congruence Theorem and identify the complementary angle pairs.

## Proof 13: Congruent Altitudes in Overlapping Triangles

- **Criterion:** AAS · **Difficulty:** Hard (Level 3) · **Lines:** 7 · **Overlapping:** Yes
- **How this argument differs:** Selects the overlapping triangles $\triangle ABD$ and $\triangle ACE$ (rather than $\triangle BEC$ and $\triangle CDB$) sharing $\angle A$ with two congruent perpendicular altitudes to prove $\overline{AB} \cong \overline{AC}$ by AAS and CPCTC.

### Figure
- **Coordinates:** $A(0, 0)$, $B(5, 15)$, $C(15, 5)$, $D(9, 3)$, $E(3, 9)$
- **Segments drawn:** $\overline{AB}$, $\overline{AC}$, $\overline{BC}$, $\overline{BD}$, $\overline{CE}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle ADB$ and 1 right-angle square at $\angle AEC$
  - 1 tick mark on $\overline{BD}$ and $\overline{CE}$

### Givens and Prove
- **Given:** $\overline{BD} \perp \overline{AC}$ and $\overline{CE} \perp \overline{AB}$ (`s1`); $\overline{BD} \cong \overline{CE}$ (`s5`)
- **Prove:** $\overline{AB} \cong \overline{AC}$ (`s7`)

### Statement Choices (11)
- `s1`: $\overline{BD} \perp \overline{AC}$ and $\overline{CE} \perp \overline{AB}$
- `s2`: $\angle ADB$ and $\angle AEC$ are right angles
- `s3`: $\angle ADB \cong \angle AEC$
- `s4`: $\angle A \cong \angle A$
- `s5`: $\overline{BD} \cong \overline{CE}$
- `s6`: $\triangle ABD \cong \triangle ACE$
- `s7`: $\overline{AB} \cong \overline{AC}$
- `s8`: $\overline{AD} \cong \overline{AE}$
- `s9`: $\angle ABD \cong \angle ACE$
- `s10`: $\triangle BEC \cong \triangle CDB$
- `s11`: $\triangle ABD \cong \triangle AEC$

### Reason Choices (9)
- `r1`: Given
- `r2`: Definition of Perpendicular Lines
- `r3`: Right Angle Congruence Theorem
- `r4`: Reflexive Property of Congruence
- `r5`: Angle-Angle-Side (AAS) Congruence Theorem
- `r6`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r7`: Angle-Side-Angle (ASA) Congruence Theorem
- `r8`: Hypotenuse-Leg (HL) Congruence Theorem
- `r9`: Side-Angle-Side (SAS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $\overline{BD} \perp \overline{AC}$ and $\overline{CE} \perp \overline{AB}$ (`s1`) | Given (`r1`) | — |
| 2 | $\angle ADB$ and $\angle AEC$ are right angles (`s2`) | Definition of Perpendicular Lines (`r2`) | Line 1 |
| 3 | $\angle ADB \cong \angle AEC$ (`s3`) | Right Angle Congruence Theorem (`r3`) | Line 2 |
| 4 | $\angle A \cong \angle A$ (`s4`) | Reflexive Property of Congruence (`r4`) | — |
| 5 | $\overline{BD} \cong \overline{CE}$ (`s5`) | Given (`r1`) | — |
| 6 | $\triangle ABD \cong \triangle ACE$ (`s6`) | Angle-Angle-Side (AAS) Congruence Theorem (`r5`) | Line 3, Line 4, Line 5 |
| 7 | $\overline{AB} \cong \overline{AC}$ (`s7`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r6`) | Line 6 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Perpendicular Lines) | `s2` ($\angle ADB$ and $\angle AEC$ are right angles) | Used in sample proof |
| `s2` | `r3` (Right Angle Congruence Theorem) | `s3` ($\angle ADB \cong \angle AEC$) | Used in sample proof |
| *(figure only)* | `r4` (Reflexive Property of Congruence) | `s4` ($\angle A \cong \angle A$) | Figure-supported fact |
| `s6` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s7` ($\overline{AB} \cong \overline{AC}$) | Used in sample proof |
| `s6` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s3` ($\angle ADB \cong \angle AEC$) | Circular (derives congruence part from congruence) |
| `s6` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{BD} \cong \overline{CE}$) | Circular (derives congruence part from congruence) |
| `s6` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s8` ($\overline{AD} \cong \overline{AE}$) | Alternative / reverse route |
| `s6` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\angle ABD \cong \angle ACE$) | Alternative / reverse route |
| `s10` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s5` ($\overline{BD} \cong \overline{CE}$) | Alternative / reverse route |
| `s4`, `s7`, `s8` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s5`, `s7`, `s9` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s3`, `s5`, `s8` | `r9` (Side-Angle-Side (SAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s4`, `s7`, `s9` | `r7` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s4`, `s8`, `s9` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s4`, `s5`, `s9` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s3`, `s4`, `s7` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s3`, `s4`, `s8` | `r7` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s3`, `s4`, `s5` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Used in sample proof |
| `s3`, `s7`, `s9` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s3`, `s8`, `s9` | `r5` (Angle-Angle-Side (AAS) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |
| `s3`, `s5`, `s9` | `r7` (Angle-Side-Angle (ASA) Congruence Theorem) | `s6` ($\triangle ABD \cong \triangle ACE$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s10` ($\triangle BEC \cong \triangle CDB$) with `r8` (Hypotenuse-Leg (HL) Congruence Theorem) — **Tag:** `wrong_triangles`  
  **Feedback:** $\triangle BEC$ and $\triangle CDB$ do not have $\overline{AB}$ and $\overline{AC}$ as sides. Choose the overlapping triangles that contain both target sides and share $\angle A$.
- **Wrong line:** `s6` ($\triangle ABD \cong \triangle ACE$) with `r7` (Angle-Side-Angle (ASA) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** In $\triangle ABD$, side $\overline{BD}$ lies opposite $\angle A$ rather than between $\angle A$ and $\angle ADB$, so ASA does not match these parts.
- **Wrong line:** `s11` ($\triangle ABD \cong \triangle AEC$) with `r5` (Angle-Angle-Side (AAS) Congruence Theorem) — **Tag:** `overlap_not_separated`  
  **Feedback:** Match the right-angle vertices when separating the overlapping triangles: $D$ in $\triangle ABD$ corresponds to $E$ in $\triangle ACE$, so write $\triangle ABD \cong \triangle ACE$.

### Hints
1. **Plan:** Separate the overlapping triangles $\triangle ABD$ and $\triangle ACE$ that share $\angle A$, prove them congruent by Angle-Angle-Side (AAS), and conclude $\overline{AB} \cong \overline{AC}$ by CPCTC.
2. **First supported step:** From $\overline{BD} \perp \overline{AC}$ and $\overline{CE} \perp \overline{AB}$, state that $\angle ADB$ and $\angle AEC$ are right angles.

## Proof 14: Midpoint Hypotenuses and Equal Distances to Two Sides

- **Criterion:** HL · **Difficulty:** Hard (Level 3) · **Lines:** 8
- **How this argument differs:** Contains four right triangles inside $\triangle PQR$ and requires choosing $\triangle QMX$ and $\triangle RMY$ (rather than $\triangle PMX$ and $\triangle PMY$), using a midpoint to get congruent hypotenuses for HL and concluding $\angle Q \cong \angle R$ by CPCTC.

### Figure
- **Coordinates:** $P(-2, 1)$, $Q(8, 21)$, $R(18, 11)$, $M(13, 16)$, $X(7, 19)$, $Y(16, 10)$
- **Segments drawn:** $\overline{PQ}$, $\overline{PR}$, $\overline{QR}$, $\overline{MX}$, $\overline{MY}$, $\overline{PM}$
- **Marks shown (matching the givens):**
  - 1 right-angle square at $\angle QXM$ and 1 right-angle square at $\angle RYM$
  - 1 tick mark on $\overline{MX}$ and $\overline{MY}$
  - Note: $M$ is stated as the midpoint of $\overline{QR}$ in the givens; no tick marks are pre-drawn on $\overline{QM}$ and $\overline{RM}$

### Givens and Prove
- **Given:** $M$ is the midpoint of $\overline{QR}$ (`s1`); $\overline{MX} \perp \overline{PQ}$ and $\overline{MY} \perp \overline{PR}$ (`s3`); $\overline{MX} \cong \overline{MY}$ (`s6`)
- **Prove:** $\angle Q \cong \angle R$ (`s8`)

### Statement Choices (12)
- `s1`: $M$ is the midpoint of $\overline{QR}$
- `s2`: $\overline{QM} \cong \overline{RM}$
- `s3`: $\overline{MX} \perp \overline{PQ}$ and $\overline{MY} \perp \overline{PR}$
- `s4`: $\angle QXM$ and $\angle RYM$ are right angles
- `s5`: $\triangle QMX$ and $\triangle RMY$ are right triangles
- `s6`: $\overline{MX} \cong \overline{MY}$
- `s7`: $\triangle QMX \cong \triangle RMY$
- `s8`: $\angle Q \cong \angle R$
- `s9`: $\overline{QX} \cong \overline{RY}$
- `s10`: $\angle QXM \cong \angle RYM$
- `s11`: $\triangle PMX \cong \triangle PMY$
- `s12`: $\triangle QMX \cong \triangle MRY$

### Reason Choices (9)
- `r1`: Given
- `r2`: Definition of Midpoint
- `r3`: Definition of Perpendicular Lines
- `r4`: Definition of Right Triangle
- `r5`: Hypotenuse-Leg (HL) Congruence Theorem
- `r6`: Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)
- `r7`: Right Angle Congruence Theorem
- `r8`: Side-Angle-Side (SAS) Congruence Theorem
- `r9`: Side-Side-Side (SSS) Congruence Theorem

### Complete Proof

| Line | Statement | Reason | Uses |
| ---: | --- | --- | --- |
| 1 | $M$ is the midpoint of $\overline{QR}$ (`s1`) | Given (`r1`) | — |
| 2 | $\overline{QM} \cong \overline{RM}$ (`s2`) | Definition of Midpoint (`r2`) | Line 1 |
| 3 | $\overline{MX} \perp \overline{PQ}$ and $\overline{MY} \perp \overline{PR}$ (`s3`) | Given (`r1`) | — |
| 4 | $\angle QXM$ and $\angle RYM$ are right angles (`s4`) | Definition of Perpendicular Lines (`r3`) | Line 3 |
| 5 | $\triangle QMX$ and $\triangle RMY$ are right triangles (`s5`) | Definition of Right Triangle (`r4`) | Line 4 |
| 6 | $\overline{MX} \cong \overline{MY}$ (`s6`) | Given (`r1`) | — |
| 7 | $\triangle QMX \cong \triangle RMY$ (`s7`) | Hypotenuse-Leg (HL) Congruence Theorem (`r5`) | Line 2, Line 5, Line 6 |
| 8 | $\angle Q \cong \angle R$ (`s8`) | Corresponding Parts of Congruent Triangles Are Congruent (CPCTC) (`r6`) | Line 7 |

### All True Rules

| Needs | Reason | Shows | Notes |
| --- | --- | --- | --- |
| `s1` | `r2` (Definition of Midpoint) | `s2` ($\overline{QM} \cong \overline{RM}$) | Used in sample proof |
| `s2` | `r2` (Definition of Midpoint) | `s1` ($M$ is the midpoint of $\overline{QR}$) | Alternative / reverse route |
| `s3` | `r3` (Definition of Perpendicular Lines) | `s4` ($\angle QXM$ and $\angle RYM$ are right angles) | Used in sample proof |
| `s4` | `r4` (Definition of Right Triangle) | `s5` ($\triangle QMX$ and $\triangle RMY$ are right triangles) | Used in sample proof |
| `s4` | `r7` (Right Angle Congruence Theorem) | `s10` ($\angle QXM \cong \angle RYM$) | Alternative / reverse route |
| `s7` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s8` ($\angle Q \cong \angle R$) | Used in sample proof |
| `s7` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s2` ($\overline{QM} \cong \overline{RM}$) | Circular (derives congruence part from congruence) |
| `s7` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s6` ($\overline{MX} \cong \overline{MY}$) | Circular (derives congruence part from congruence) |
| `s7` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s9` ($\overline{QX} \cong \overline{RY}$) | Alternative / reverse route |
| `s7` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s10` ($\angle QXM \cong \angle RYM$) | Alternative / reverse route |
| `s11` | `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) | `s6` ($\overline{MX} \cong \overline{MY}$) | Alternative / reverse route |
| `s2`, `s6`, `s9` | `r9` (Side-Side-Side (SSS) Congruence Theorem) | `s7` ($\triangle QMX \cong \triangle RMY$) | Alternative / reverse route |
| `s2`, `s8`, `s9` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle QMX \cong \triangle RMY$) | Alternative / reverse route |
| `s6`, `s9`, `s10` | `r8` (Side-Angle-Side (SAS) Congruence Theorem) | `s7` ($\triangle QMX \cong \triangle RMY$) | Alternative / reverse route |
| `s2`, `s5`, `s6` | `r5` (Hypotenuse-Leg (HL) Congruence Theorem) | `s7` ($\triangle QMX \cong \triangle RMY$) | Used in sample proof |
| `s2`, `s5`, `s9` | `r5` (Hypotenuse-Leg (HL) Congruence Theorem) | `s7` ($\triangle QMX \cong \triangle RMY$) | Alternative / reverse route |

### Likely Mistakes
- **Wrong line:** `s11` ($\triangle PMX \cong \triangle PMY$) with `r5` (Hypotenuse-Leg (HL) Congruence Theorem) — **Tag:** `wrong_triangles`  
  **Feedback:** $\triangle PMX$ and $\triangle PMY$ do not contain $\angle Q$ or $\angle R$. Use the pair of right triangles that includes $\angle Q$ and $\angle R$.
- **Wrong line:** `s8` ($\angle Q \cong \angle R$) with `r6` (Corresponding Parts of Congruent Triangles Are Congruent (CPCTC)) — **Tag:** `cpctc_too_early`  
  **Feedback:** You must prove $\triangle QMX \cong \triangle RMY$ before applying CPCTC to conclude $\angle Q \cong \angle R$.
- **Wrong line:** `s7` ($\triangle QMX \cong \triangle RMY$) with `r8` (Side-Angle-Side (SAS) Congruence Theorem) — **Tag:** `reason_mismatch`  
  **Feedback:** The right angle $\angle QXM$ is not between hypotenuse $\overline{QM}$ and leg $\overline{MX}$, so Side-Angle-Side does not apply.

### Hints
1. **Plan:** Focus on $\triangle QMX$ and $\triangle RMY$, use the midpoint to get congruent hypotenuses, show both are right triangles for Hypotenuse-Leg (HL), and finish with CPCTC.
2. **First supported step:** State that $M$ is the midpoint of $\overline{QR}$, then conclude $\overline{QM} \cong \overline{RM}$ by the Definition of Midpoint.

## Items to Review / Uncertainties

1. **Same-ray angle naming in Proof 8 (`s5` and `s9`):** Because $E$ lies on $\overline{AC}$ between $A$ and $C$, $\angle BAE$ is the same angle as $\angle BAC$ (and $\angle BCE$ is the same angle as $\angle BCA$). Line 5 concludes `$\angle BAE \cong \angle DAE$` directly from `$\triangle ABC \cong \triangle ADC$` by CPCTC without an extra renaming step; the alternative route via `$\angle BCE \cong \angle DCE$` and `$\triangle CBE \cong \triangle CDE$` is also fully supported in `All True Rules`.
2. **Three-letter shared angle in Proof 9 (`s3`):** Because altitude $\overline{AF}$ also meets vertex $A$, the shared angle of $\triangle ABD$ and $\triangle ACE$ is written `$\angle BAC \cong \angle BAC$` rather than `$\angle A \cong \angle A$` so every angle name remains unambiguous.
