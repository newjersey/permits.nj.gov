import { z } from "astro/zod";
import { depActivityNumberSchema, depProjectIdSchema } from "./dep.ts";

export const permitStatusSchema = z.enum([
  "Approved",
  "Rejected",
  "In Review",
  "On Hold",
  "Pre-Application",
]);

export const contentDateSchema = z.iso.date().pipe(z.coerce.date());

export const permitStepSchema = z.object({
  name: z.string().min(1),
  completedDate: contentDateSchema.optional(),
  startedDate: contentDateSchema.optional(),
});

export const permitSchema = z
  .object({
    name: z.string().min(1),
    agency: z.enum(["DEP", "DOT", "DCA"]),
    division: z.string().optional(),
    depActivityNumber: depActivityNumberSchema.optional(),
    status: permitStatusSchema,
    steps: z.array(permitStepSchema).optional(),
  })
  .refine(
    (permit) =>
      permit.agency !== "DEP" ||
      permit.status === "Pre-Application" ||
      permit.depActivityNumber !== undefined,
    {
      message: "DEP permits need a depActivityNumber unless they are Pre-Application",
      path: ["depActivityNumber"],
    },
  );

export const projectSchema = z.object({
  order: z.number().int().positive(),
  company: z.string().min(1),
  name: z.string().min(1),
  type: z.string().min(1),
  category: z.enum(["Housing", "Energy", "Commercial"]),
  location: z.string().min(1),
  agencies: z.array(z.enum(["DEP", "DOT", "DCA"])).min(1),
  depProjectId: depProjectIdSchema.optional(),
  permits: z.array(permitSchema).min(1),
});

// Content as written in src/content/projects/*.json, before dates are parsed.
export type PermitInput = z.input<typeof permitSchema>;
export type ProjectInput = z.input<typeof projectSchema>;
export type PermitStatus = z.infer<typeof permitStatusSchema>;
