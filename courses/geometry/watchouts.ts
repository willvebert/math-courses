/** "My Top 2 Watch-Outs" for Geometry: the approved list in spec 02 §7. Each unit adds its own when it is built. */
export const WATCHOUT_LABELS: Readonly<Record<string, string>> = {
  same_side_set_equal: "Same-side interior angles are supplementary when lines are parallel. Make them add to 180°. Do not set them equal.",
  circular_reasoning: "The statement you are proving can never be a reason in its own proof. Each reason must use only the lines above it.",
  reason_mismatch: "Match each reason to its own line. Ask what kind of statement that theorem ends with."
};
