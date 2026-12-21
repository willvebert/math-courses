import { z } from "zod";

/**
 * Declarative visuals rendered by shared CSS-tokenized SVG components (Phase 2: `packages/core/visuals/`).
 * Colors are never part of the spec: renderers map `tone` to CSS custom properties
 * (`--svg-axis`, `--svg-grid`, `--svg-curve-primary`, `--svg-curve-secondary`, `--svg-error`).
 */
export const SvgToneSchema = z.enum(["axis", "grid", "primary", "secondary", "error"]);

const PointSchema = z.object({ x: z.number(), y: z.number(), label: z.string().optional(), open: z.boolean().optional() });

export const NumberLineSpecSchema = z.object({
  type: z.literal("number-line"),
  min: z.number(),
  max: z.number(),
  step: z.number().positive().default(1),
  labelEvery: z.number().int().positive().default(1),
  points: z.array(z.object({ x: z.number(), open: z.boolean().default(false), label: z.string().optional(), tone: SvgToneSchema.optional() })).default([]),
  /** Always `intervals[]`; the v1 legacy `rays` key is not accepted. */
  intervals: z
    .array(
      z.object({
        from: z.number().nullable(),
        to: z.number().nullable(),
        fromOpen: z.boolean().default(false),
        toOpen: z.boolean().default(false),
        tone: SvgToneSchema.optional()
      })
    )
    .default([])
}).strict();

export const CoordPlaneSpecSchema = z.object({
  type: z.literal("coord-plane"),
  xRange: z.tuple([z.number(), z.number()]),
  yRange: z.tuple([z.number(), z.number()]),
  gridStep: z.number().positive().default(1),
  points: z.array(PointSchema).default([]),
  /** Polylines in data coordinates (curves are pre-sampled deterministically by generators). */
  curves: z.array(z.object({ points: z.array(PointSchema).min(2), tone: SvgToneSchema.default("primary"), dashed: z.boolean().default(false) })).default([]),
  regions: z.array(z.object({ polygon: z.array(PointSchema).min(3), tone: SvgToneSchema.default("secondary") })).default([])
});

export const TableSpecSchema = z.object({
  type: z.literal("table"),
  caption: z.string().optional(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string()))
});

export const ImageSpecSchema = z.object({
  type: z.literal("image"),
  src: z
    .string()
    .regex(/^(\.\/|\/)[^:]*\.(webp|svg|png)$/, "Images must be local .webp/.svg/.png paths")
    .refine((v) => !v.split("/").includes(".."), "Image paths must not contain .."),
  alt: z.string().min(1),
  width: z.number().positive().optional(),
  height: z.number().positive().optional()
});

/** Course-specific renderers (e.g. `sat-circle-geo`) registered in Phase 2; payload validated by the cartridge. */
export const CustomVisualSpecSchema = z.object({
  type: z.string().regex(/^[a-z]+(-[a-z0-9]+)+$/),
  data: z.record(z.string(), z.unknown())
});

export const VisualSpecSchema = z.union([
  NumberLineSpecSchema,
  CoordPlaneSpecSchema,
  TableSpecSchema,
  ImageSpecSchema,
  CustomVisualSpecSchema
]);
export type VisualSpec = z.infer<typeof VisualSpecSchema>;
