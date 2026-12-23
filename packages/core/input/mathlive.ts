/** Lazy MathLive loader: imported only when a structured free-response item mounts. Fonts are local; sounds off. */
export type MathfieldLike = HTMLElement & {
  value: string;
  executeCommand(cmd: unknown): boolean;
  mathVirtualKeyboardPolicy: string;
  smartFence?: boolean;
  mathModeSpace?: string;
};

let pending: Promise<boolean> | null = null;

export function loadMathLive(): Promise<boolean> {
  pending ??= import("mathlive")
    .then((ml) => {
      ml.MathfieldElement.fontsDirectory = "/vendor/mathlive/fonts";
      ml.MathfieldElement.soundsDirectory = null;
      return true;
    })
    .catch(() => {
      pending = null;
      return false;
    });
  return pending;
}
