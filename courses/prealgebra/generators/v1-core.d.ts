export interface RawChoice {
  id: string;
  label: string;
  latex: string | null;
  isCorrect: boolean;
  misconceptionTag: string | null;
  feedback?: string;
}

export interface RawWordScaffold {
  cluePhrases: Array<{ text: string; role: string }>;
  varPrompt: string;
  varOptions: Array<{ label: string; correct: boolean }> | string[];
  modelCanonical: string;
  modelLatex: string;
  unitLabel?: string;
  exampleQuestion: string;
  exampleAnswer: string;
  sanityQuestion: string;
  sanityAnswer: string;
}

export interface RawProblem {
  id: string;
  skill: string;
  skillId: string;
  unit: string | number;
  seed: number;
  mode: string;
  variant: string;
  allowCalculator: boolean;
  allowedTools?: string[];
  hasPiKey?: boolean;
  embedGrid?: boolean;
  inputType: string;
  promptText: string;
  promptLatex: string | null;
  svgData: { type: string; [key: string]: unknown } | null;
  answer: {
    type: string;
    canonical: string;
    latex?: string;
    variables?: string[];
    meta?: Record<string, unknown>;
  };
  hints: string[];
  steps: Array<{ latex?: string; annotation: string }>;
  misconceptions: Array<{ tag: string; match: string; feedback: string }>;
  choices: RawChoice[] | null;
  multiSelectOptions?: string[];
  wordScaffold: RawWordScaffold | null;
  _mobileGeneratedChoices?: boolean;
}

export interface RawAssessmentSlot {
  skill: string;
  variant?: string;
  embedGrid?: boolean;
  domain?: string;
}

export interface RawAssessmentBlueprint {
  title: string;
  forms: string[];
  slots: RawAssessmentSlot[];
}

export const VERSION: string;
export const SKILL_ORDER: string[];
export const ASSESSMENT_BLUEPRINTS: Record<string, RawAssessmentBlueprint>;

export function hashSeed(input: string | number): number;
export function createRng(seed: number): {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: readonly T[]): T[];
};
export function generateCore(
  skillId: string,
  seed: number,
  options?: { surface?: "desktop" | "mobile" | "print"; variant?: string; mode?: string }
): RawProblem;
export function generateTwinCore(problem: RawProblem): RawProblem;
export function generateAssessmentCore(
  assessmentId: string,
  form?: string
): {
  id: string;
  form: string;
  title: string;
  items: Array<{ itemNumber: number; skillId: string; seed: number; problem: RawProblem }>;
};
