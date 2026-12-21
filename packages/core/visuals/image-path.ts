import { createContext } from "preact";

/**
 * Image paths in cartridge content: `./name.webp` is relative to the course's own folder and is rewritten at
 * runtime to `/courses/<courseId>/name.webp` (the build copies each production course's `images/` folder to
 * `dist/courses/<courseId>/images/`, so cartridges write `./images/name.webp`). Absolute `/…` paths pass through.
 */
export function courseAssetUrl(src: string, courseId: string | null): string {
  if (!src.startsWith("./") || !courseId) return src;
  return `/courses/${encodeURIComponent(courseId)}/${src.slice(2)}`;
}

/** Collects every image `src` found anywhere in a JSON-like value (lessons, items, visuals, config). */
export function collectImageSrcs(value: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > 40 || value === null || typeof value !== "object") return out;
  if (Array.isArray(value)) {
    for (const v of value) collectImageSrcs(v, out, depth + 1);
    return out;
  }
  const rec = value as Record<string, unknown>;
  if (rec.type === "image" && typeof rec.src === "string") out.push(rec.src);
  for (const v of Object.values(rec)) collectImageSrcs(v, out, depth + 1);
  return out;
}

/** Id of the course being shown; `./` image paths resolve against that course's folder. */
export const CourseAssetContext = createContext<string | null>(null);
