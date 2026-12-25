import type { VNode } from "preact";
import type { GradeResult, ItemType, ProblemObject } from "@vdm/contracts";

export interface InteractiveProps {
  problem: ProblemObject;
  /** Serialized response: choice id, comma-joined multi-select values, LaTeX/plain text. */
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  locked?: boolean;
  /** After grading: shows the key and marks the chosen option right/wrong. */
  reveal?: boolean;
  result?: GradeResult | null;
  eliminated?: ReadonlySet<string>;
  onToggleEliminate?: (choiceId: string) => void;
  showKeypad?: boolean;
  /** Faded-example rep (0-based) for `step_check`. */
  fadeRep?: number;
  /** Early practice on `proof_builder`: say how many lines the proof takes and start with that many. Never on a test. */
  showLineCount?: boolean;
  /** Test hook passed to `MathInput`. */
  mathLoader?: () => Promise<boolean>;
}

export interface PrintProps {
  problem: ProblemObject;
  number: number;
  showAnswer?: boolean;
  workSpace?: boolean;
  fadeRep?: number;
}

/** Every item type pairs an interactive and a print renderer, so print can never fall behind (spec §1). */
export interface ItemRenderer {
  type: ItemType;
  /** False when a response needs rubric/self review instead of the kernel grader (typed FRQ). */
  autoGraded: boolean;
  renderInteractive(props: InteractiveProps): VNode;
  renderPrint(props: PrintProps): VNode;
}
