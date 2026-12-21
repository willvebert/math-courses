/**
 * Enhanced ACT Math v2 Test-Day Playbook (`04` §10).
 * Concise 1-page card set ordered by the student's `testMode` (`digital` | `paper`).
 */
import type { TestDayCard } from "@vdm/contracts";

export const ACT_TEST_DAY_CARDS: readonly TestDayCard[] = [
  {
    id: "digital-format",
    title: "Online (Digital) Enhanced ACT",
    mode: "digital",
    bullets: [
      "45 questions in 50 minutes (41 scored + 4 hidden field-test items), 4 answer choices (A–D).",
      "Built-in ACT Desmos graphing calculator is available on every Math question — practice with it beforehand, or bring an approved handheld.",
      "Use the on-screen flag button for Mark & Return and the eliminator tool to cross off impossible choices.",
      "Keep scratch paper clean and number your work so you can jump back to marked questions fast."
    ]
  },
  {
    id: "paper-format",
    title: "Paper Enhanced ACT",
    mode: "paper",
    bullets: [
      "45 questions in 50 minutes (41 scored + 4 hidden field-test items), 4 answer choices.",
      "Bring your own ACT-approved calculator (no built-in Desmos on paper) and check batteries the night before.",
      "Circle answers in the booklet as you go and bubble in clean batches (or every question on the last 10) so you never misalign a row.",
      "Leave a big star in the margin next to marked questions so you can spot them in one page flip."
    ]
  },
  {
    id: "what-to-bring",
    title: "What to Bring & Night-Before Check",
    mode: "both",
    bullets: [
      "Admission ticket, photo ID, sharpened #2 pencils with good erasers, and an approved calculator with fresh batteries.",
      "No formula sheet is provided — spend 5 minutes the evening before reviewing due cards on your Formula Deck, then close the books.",
      "Watch or silent analog timepiece (no alarms or smartwatches) to track your 12 / 30 / 43 / 50-minute checkpoints."
    ]
  },
  {
    id: "mode-check",
    title: "5-Second Calculator Mode Check",
    mode: "both",
    bullets: [
      "Before your first trig question, type sin(30). If you see 0.5 you are in Degrees; if you see -0.988 switch MODE to Degree.",
      "Remember csc, sec, cot and mad/cov are disabled on the ACT Desmos build: type 1/sin(x), 1/cos(x), 1/tan(x) instead.",
      "Hand first, calculator to check: if you see the first step within 10 seconds, solve by hand."
    ]
  },
  {
    id: "pacing-checkpoints",
    title: "Pacing Checkpoints & Attempt Plan",
    mode: "both",
    bullets: [
      "Full-test checkpoints: Q15 by 12 min · Q30 by 30 min · Q40 by 43 min · All 45 bubbled by 50 min.",
      "Position budgets: Q1–14 ~50s · Q15–28 ~65s · Q29–45 ~80s (more time per attempted item if your attempt plan includes planned guesses).",
      "Never spend more than 2× the position budget on one stubborn question without marking it and moving on."
    ]
  },
  {
    id: "guess-and-stuck",
    title: "No Guessing Penalty & Stuck Protocol",
    mode: "both",
    bullets: [
      "There is zero penalty for a wrong answer — a blank earns 0 while a guess averages 0.25 points.",
      "In the first 10 seconds: clear path → solve; slow method → mark and move; unfamiliar late topic → eliminate by magnitude/sign and guess now.",
      "With 90 seconds left, stop working new algebra and fill in a bubble for every single blank."
    ]
  }
];
