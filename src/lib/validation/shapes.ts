import { z } from "zod";

export const idShape = z.string().regex(/^[A-Za-z0-9_-]{1,200}$/);
export const nothing = z.object({}).nullable().transform(() => ({}));

/** Trimmed text of a sensible length. */
export const words = (min: number, max: number) => z.string().trim().min(min).max(max);

/** Photos uploaded through the site. Unsplash is only used by sample data. */
export const photoShape = z
  .url({ protocol: /^https$/, hostname: /^(res\.cloudinary\.com|images\.unsplash\.com)$/ })
  .max(600);
