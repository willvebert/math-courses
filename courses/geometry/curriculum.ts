/**
 * Geometry curriculum: all 11 units and 61 skills from the approved plan
 * (`docs/v2/vdm-geometry-v2-specs/01-geometry-curriculum-and-questions.md`).
 *
 * The course serves only `FINISHED_UNITS`. A unit joins that list when it passes Section 3 of the build playbook.
 */
import type { EarlierSkill } from "@vdm/contracts";

/** A Reasoning, congruence and proof · B Similarity and trigonometry · C Circles and coordinates · D Measurement and modeling */
export type GeoDomain = "A" | "B" | "C" | "D";
export type GeoDrill = "typed" | "choice";

export interface GeoSkillRow {
  id: string;
  unit: string;
  title: string;
  standard: string;
  conceptId: string;
  drill: GeoDrill;
  microLabId: string | null;
  hasFadedSteps: boolean;
  hasWordScaffold: boolean;
}
export interface GeoUnitRow {
  id: string;
  number: number;
  title: string;
  domain: GeoDomain;
  days: number;
  skills: readonly GeoSkillRow[];
}

const row = (id: string, title: string, standard: string, conceptId: string, drill: GeoDrill, microLabId: string | null, hasFadedSteps: boolean, hasWordScaffold: boolean): GeoSkillRow => ({
  id, unit: id.split(".")[0]!, title, standard, conceptId, drill, microLabId, hasFadedSteps, hasWordScaffold
});

export const ALL_GEO_UNITS: readonly GeoUnitRow[] = [
  {
    id: "U1", number: 1, title: "Language, Measurement & Logic", domain: "A", days: 13,
    skills: [
      row("U1.S1", "Points, Lines, Planes & Precise Definitions", "G-CO.A.1", "geo.foundations.language", "choice", null, false, false),
      row("U1.S2", "Segments: Addition, Midpoints & Bisectors", "G-CO.A.1, D.12", "geo.foundations.segments", "typed", null, true, false),
      row("U1.S3", "Angles: Addition, Bisectors & Special Pairs", "G-CO.A.1, C.9", "geo.angles.pairs_triangle.algebraic", "typed", null, true, false),
      row("U1.S4", "Compass-and-Straightedge Constructions", "G-CO.D.12–13", "geo.construct.core", "choice", "U1.M1", false, false),
      row("U1.S5", "Conditional Statements & Counterexamples", "G-CO.C.9 (support)", "geo.logic.conditionals", "choice", null, false, false),
      row("U1.S6", "What the Givens Let You Conclude", "G-CO.C.9", "geo.proof.conclusions", "choice", "U1.M2", false, false)
    ]
  },
  {
    id: "U2", number: 2, title: "Transformations & Symmetry", domain: "A", days: 11,
    skills: [
      row("U2.S1", "Transformations as Functions; Rigid or Not", "G-CO.A.2", "geo.transform.functions", "typed", null, false, false),
      row("U2.S2", "Translations & Reflections", "G-CO.A.4–5", "geo.transform.translate_reflect", "typed", null, false, false),
      row("U2.S3", "Rotations", "G-CO.A.4–5", "geo.transform.rotate", "typed", "U2.M1", false, false),
      row("U2.S4", "Sequences of Motions & Congruent Figures", "G-CO.A.5, B.6", "geo.transform.compose_congruent", "choice", "U2.M2", false, false),
      row("U2.S5", "Symmetry of Figures", "G-CO.A.3", "geo.transform.symmetry", "typed", null, false, false)
    ]
  },
  {
    id: "U3", number: 3, title: "Parallel Lines, Angles & First Proofs", domain: "A", days: 11,
    skills: [
      row("U3.S1", "Parallel Lines & Transversals", "G-CO.C.9", "geo.angles.parallel_triangles.transversal", "typed", "U3.M1", true, false),
      row("U3.S2", "Proving Lines Parallel", "G-CO.C.9", "geo.proof.parallel_converse", "choice", null, false, false),
      row("U3.S3", "Writing Proofs About Lines & Angles", "G-CO.C.9", "geo.proof.lines_angles", "choice", null, false, false),
      row("U3.S4", "Perpendicular Bisectors & Distance to a Line", "G-CO.C.9", "geo.proof.perp_bisector", "typed", null, false, false),
      row("U3.S5", "Triangle Angle Sum, Exterior Angles & Added Lines", "G-CO.C.10", "geo.angles.parallel_triangles.angle_chase", "typed", null, true, false)
    ]
  },
  {
    id: "U4", number: 4, title: "Congruent Triangles & Proof", domain: "A", days: 11,
    skills: [
      row("U4.S1", "Congruent Figures & Matching Parts", "G-CO.B.6–7", "geo.congruence.correspondence", "typed", null, false, false),
      row("U4.S2", "SSS & SAS", "G-CO.B.8", "geo.congruence.sss_sas", "choice", null, false, false),
      row("U4.S3", "ASA, AAS & HL; Why SSA and AAA Fail", "G-CO.B.8", "geo.congruence.asa_aas_hl", "choice", "U4.M1", false, false),
      row("U4.S4", "Proving Triangles Congruent", "G-SRT.B.5", "geo.proof.triangle_congruence", "choice", "U4.M2", false, false),
      row("U4.S5", "Using Congruent Triangles (CPCTC) & Overlapping Triangles", "G-SRT.B.5", "geo.proof.cpctc", "choice", null, false, false)
    ]
  },
  {
    id: "U5", number: 5, title: "Relationships Inside Triangles", domain: "A", days: 11,
    skills: [
      row("U5.S1", "Isosceles & Equilateral Triangles", "G-CO.C.10", "geo.triangles.isosceles", "typed", null, true, false),
      row("U5.S2", "Triangle Midsegments", "G-CO.C.10", "geo.triangles.midsegment", "typed", null, true, false),
      row("U5.S3", "Special Points: Circumcenter, Incenter, Centroid & Orthocenter", "G-CO.C.10, G-C.A.3", "geo.triangles.centers", "typed", "U5.M1", false, false),
      row("U5.S4", "Triangle Inequality & Side–Angle Order", "G-CO.C.10", "geo.triangles.inequalities", "typed", null, false, false),
      row("U5.S5", "Two-Triangle Comparisons & Indirect Proof", "G-CO.C.10 (extension)", "geo.proof.indirect", "choice", null, false, false)
    ]
  },
  {
    id: "U6", number: 6, title: "Polygons & Quadrilaterals", domain: "A", days: 11,
    skills: [
      row("U6.S1", "Angles of Polygons", "G-SRT.B.5 (support)", "geo.angles.polygons.interior_exterior", "typed", null, true, false),
      row("U6.S2", "Properties of Parallelograms", "G-CO.C.11", "geo.quads.parallelogram_properties", "typed", null, true, false),
      row("U6.S3", "Proving a Quadrilateral Is a Parallelogram", "G-CO.C.11", "geo.proof.parallelogram", "choice", null, false, false),
      row("U6.S4", "Rectangles, Rhombi, Squares & the Quadrilateral Family", "G-CO.C.11", "geo.quads.special_family", "choice", "U6.M1", false, false),
      row("U6.S5", "Trapezoids & Kites", "G-SRT.B.5", "geo.quads.trapezoid_kite", "typed", null, true, false)
    ]
  },
  {
    id: "U7", number: 7, title: "Similarity", domain: "B", days: 13,
    skills: [
      row("U7.S1", "Dilations", "G-SRT.A.1", "geo.similarity.scale.dilations", "typed", "U7.M1", false, false),
      row("U7.S2", "Similar Polygons, Perimeter & Area Ratios", "G-SRT.A.2", "geo.triangles.similarity_area.ratios", "typed", null, true, false),
      row("U7.S3", "Proving Triangles Similar: AA, SAS & SSS", "G-SRT.A.3, B.5", "geo.similarity.scale.criteria", "choice", null, false, false),
      row("U7.S4", "Proportional Parts in Triangles & Parallel Lines", "G-SRT.B.4", "geo.similarity.scale.side_splitter", "typed", null, true, false),
      row("U7.S5", "Similarity Proofs & Indirect Measurement", "G-SRT.B.5", "geo.proof.similarity", "choice", null, false, true),
      row("U7.S6", "Similarity in Right Triangles & the Pythagorean Theorem", "G-SRT.B.4", "geo.triangles.similarity_area.altitude", "typed", "U7.M2", true, false)
    ]
  },
  {
    id: "U8", number: 8, title: "Right Triangles & Trigonometry", domain: "B", days: 13,
    skills: [
      row("U8.S1", "Pythagorean Theorem, Converse & Classification", "G-SRT.C.8", "geo.triangles.pythag_special.converse", "typed", null, false, true),
      row("U8.S2", "Special Right Triangles", "G-SRT.C.6", "geo.triangles.pythag_special.ratios", "typed", null, true, false),
      row("U8.S3", "Trig Ratios & Complementary Angles", "G-SRT.C.6–7", "trig.right.cofunction.ratios", "typed", "U8.M1", false, false),
      row("U8.S4", "Solving Right Triangles", "G-SRT.C.8", "geo.right_tri.trig_pyth.solve", "typed", null, true, false),
      row("U8.S5", "Elevation, Depression & Multi-Step Models", "G-SRT.C.8, G-MG.A.3", "geo.right_tri.trig_pyth.models", "typed", null, false, true),
      row("U8.S6", "Any Triangle: Sine Area Formula & Laws of Sines and Cosines (+)", "G-SRT.D.9–11 (+)", "trig.general.laws", "typed", null, false, false)
    ]
  },
  {
    id: "U9", number: 9, title: "Circles", domain: "C", days: 13,
    skills: [
      row("U9.S1", "Central Angles, Arcs & Chords", "G-C.A.1–2", "geo.circles.arc_sector_angles.central_chords", "typed", null, true, false),
      row("U9.S2", "Inscribed Angles & Inscribed Quadrilaterals", "G-C.A.2–3", "geo.circles.arc_sector_angles.inscribed", "typed", "U9.M1", true, false),
      row("U9.S3", "Tangent Lines", "G-C.A.2", "geo.circles.arc_sector_angles.tangents", "typed", null, true, false),
      row("U9.S4", "Angles & Lengths from Chords, Secants & Tangents", "G-C.A.2, G-SRT.B.5", "geo.circles.arc_sector_angles.secants", "typed", null, true, false),
      row("U9.S5", "Arc Length & Sector Area", "G-C.B.5", "geo.circles.arc_sector_angles.length_area", "typed", null, false, true),
      row("U9.S6", "Radian Measure", "G-C.B.5", "trig.unit_circle.radians.arc_ratio", "typed", "U9.M2", false, false)
    ]
  },
  {
    id: "U10", number: 10, title: "Coordinate Geometry", domain: "C", days: 13,
    skills: [
      row("U10.S1", "Distance, Midpoint & Dividing a Segment", "G-GPE.B.6", "geo.coord.distance_midpoint.partition", "typed", null, true, false),
      row("U10.S2", "Slopes of Parallel & Perpendicular Lines", "G-GPE.B.5", "geo.coord.slope_criteria", "typed", null, true, false),
      row("U10.S3", "Coordinate Proofs", "G-GPE.B.4", "geo.proof.coordinate", "choice", null, false, false),
      row("U10.S4", "Perimeter & Area on the Coordinate Plane", "G-GPE.B.7", "geo.coord.perimeter_area", "typed", null, true, false),
      row("U10.S5", "Equations of Circles", "G-GPE.A.1", "geo.circles.equation_general.standard", "typed", "U10.M1", true, false),
      row("U10.S6", "Parabolas from a Focus & Directrix", "G-GPE.A.2", "geo.coord.parabola_focus", "typed", null, true, false)
    ]
  },
  {
    id: "U11", number: 11, title: "Measurement, Solids & Modeling", domain: "D", days: 13,
    skills: [
      row("U11.S1", "Area of Polygons & Composite Figures", "G-MG.A.3", "geo.area.composite.polygons", "typed", null, false, true),
      row("U11.S2", "Surface Area", "G-MG.A.1", "geo.solids.volume_sa_scaling.surface", "typed", null, false, true),
      row("U11.S3", "Volume of Prisms & Cylinders; Cavalieri's Principle", "G-GMD.A.1, A.3", "geo.solids.volume_sa_scaling.prisms_cavalieri", "typed", null, false, true),
      row("U11.S4", "Volume of Pyramids, Cones & Spheres", "G-GMD.A.1, A.3", "geo.solids.volume_sa_scaling.pyramids_spheres", "typed", null, false, true),
      row("U11.S5", "Cross-Sections & Solids of Rotation", "G-GMD.B.4", "geo.solids.cross_sections", "choice", "U11.M1", false, false),
      row("U11.S6", "Scaling, Density & Design", "G-MG.A.1–3", "geo.solids.volume_sa_scaling.density_design", "typed", "U11.M2", false, true)
    ]
  }
];

/** Units students can open. Unit 3 is the pilot. */
export const FINISHED_UNITS: readonly string[] = ["U3"];
export const GEO_UNITS: readonly GeoUnitRow[] = ALL_GEO_UNITS.filter((u) => FINISHED_UNITS.includes(u.id));
export const GEO_SKILLS: readonly GeoSkillRow[] = GEO_UNITS.flatMap((u) => u.skills);
export const GEO_SKILL_BY_ID: Readonly<Record<string, GeoSkillRow>> = Object.fromEntries(GEO_SKILLS.map((s) => [s.id, s]));

/**
 * The look back after three misses. A link must lead to a lesson that exists, so the planned links to Unit 1 are
 * added when Unit 1 is built: 3.1 to 1.3, 3.2 to 1.5, 3.3 to 1.6 and 3.4 to 1.4.
 */
export const GEO_EARLIER_SKILLS: Readonly<Record<string, readonly EarlierSkill[]>> = {
  "U3.S1": [{ course: "prealgebra", skill: "U9.S1", title: "Angle pairs & triangle angle sum" }, { course: "prealgebra", skill: "U4.S3", title: "Variables on both sides & special cases" }],
  "U3.S2": [{ skill: "U3.S1" }],
  "U3.S3": [{ skill: "U3.S2" }, { skill: "U3.S1" }],
  "U3.S4": [{ skill: "U3.S3" }, { course: "prealgebra", skill: "U4.S3", title: "Variables on both sides & special cases" }],
  "U3.S5": [{ course: "prealgebra", skill: "U9.S1", title: "Angle pairs & triangle angle sum" }, { skill: "U3.S1" }]
};
