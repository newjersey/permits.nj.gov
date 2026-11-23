import { z } from "astro/zod";

export const depProjectIdSchema = z.string().regex(/^\d+$/, "DEP Project IDs are digits only");

export const depActivityNumberSchema = z
  .string()
  .regex(/^[A-Z]{3}\d{6}$/, "Expected an activity number like LUP260001");
