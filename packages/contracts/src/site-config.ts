import { z } from "zod";
import { CourseIdSchema } from "./common.ts";

export const CourseCatalogEntrySchema = z.object({
  id: CourseIdSchema,
  title: z.string().min(1),
  shortTitle: z.string().min(1).optional(),
  description: z.string().default(""),
  path: z.string().regex(/^\/courses\/[a-z0-9-]+\/$/, "Course path must look like /courses/<slug>/"),
  status: z.enum(["live", "beta", "coming-soon", "hidden"]).default("live"),
  audience: z.enum(["family", "tutoring", "all"]).default("all")
});
export type CourseCatalogEntry = z.infer<typeof CourseCatalogEntrySchema>;

export const SiteConfigSchema = z
  .object({
    siteName: z.string().min(1),
    apiBase: z.string().default("/api"),
    practiceSiteUrl: z.string().url().optional(),
    appVersion: z.string().min(1),
    courses: z.array(CourseCatalogEntrySchema).min(1)
  })
  .superRefine((cfg, ctx) => {
    const seen = new Set<string>();
    for (const [i, c] of cfg.courses.entries()) {
      if (seen.has(c.id)) {
        ctx.addIssue({ code: "custom", path: ["courses", i, "id"], message: `Duplicate course id ${c.id}` });
      }
      seen.add(c.id);
    }
  });
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
