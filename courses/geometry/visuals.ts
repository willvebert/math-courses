/** Geometry pictures: one figure tool for questions, lessons and labs. */
import type { CustomVisualRenderer } from "@vdm/contracts";
import { geoFigure } from "../../packages/core/visuals/geo-figure.ts";
import { shape } from "../../packages/core/visuals/shape.ts";

export const visuals: Readonly<Record<string, CustomVisualRenderer>> = { "geo-figure": geoFigure, "lesson-shape": shape };
