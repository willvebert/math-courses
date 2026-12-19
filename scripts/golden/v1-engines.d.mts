export const GOLDEN_SEEDS: number;
export const FULL_OUTPUT_SEEDS: number;
export const COURSES: Record<string, { surfaces: string[]; call: (engine: unknown, skillId: string, seed: number, surface: string) => unknown }>;
export interface GoldenSnapshot {
  courseId: string;
  seeds: number;
  surfaces: string[];
  skills: Record<string, Record<string, string[]>>;
  full: Record<string, unknown>;
}
export function loadV1Engine(rootDir: string, courseId: string): unknown;
export function canonicalize(value: unknown): unknown;
export function hashProblem(problem: unknown): string;
export function skillIds(engine: unknown): string[];
export function buildSnapshot(rootDir: string, courseId: string): GoldenSnapshot;
