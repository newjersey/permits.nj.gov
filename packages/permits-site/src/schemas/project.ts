import { z } from "astro/zod";
import { PERMIT_STATUS_NAMES } from "../utils/permits.ts";
import { depActivityNumberSchema, depProjectIdSchema } from "./dep.ts";

export const permitStatusSchema = z.enum(PERMIT_STATUS_NAMES);

export const contentDateSchema = z.iso.date();

export const permitStepSchema = z.object({
  name: z.string().min(1),
  completedDate: contentDateSchema.optional(),
  startedDate: contentDateSchema.optional(),
});

const permitRequestSchema = z
  .object({
    step: z.string().min(1),
    sentDate: contentDateSchema.optional(),
    responseDate: contentDateSchema.optional(),
  })
  .refine(({ sentDate, responseDate }) => !sentDate || !responseDate || responseDate >= sentDate, {
    message: "A request's responseDate cannot be before its sentDate",
    path: ["responseDate"],
  });

export const permitSchema = z
  .object({
    name: z.string().min(1),
    agency: z.enum(["DEP", "DOT", "DCA"]),
    division: z.string().optional(),
    depActivityNumber: depActivityNumberSchema.optional(),
    status: permitStatusSchema,
    steps: z.array(permitStepSchema).optional(),
    requests: z.array(permitRequestSchema).optional(),
    lastSeen: contentDateSchema.nullable(),
  })
  .superRefine((permit, context) => {
    const stepNames = new Set(permit.steps?.map((step) => step.name));
    permit.requests?.forEach((request, index) => {
      if (stepNames.has(request.step)) return;
      context.addIssue({
        code: "custom",
        message: `Request step "${request.step}" must match one of the permit's step names`,
        path: ["requests", index, "step"],
      });
    });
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
  county: z.string().min(1),
  agencies: z.array(z.enum(["DEP", "DOT", "DCA"])).min(1),
  depProjectId: depProjectIdSchema.optional(),
  permits: z.array(permitSchema).min(1),
});

// Content as written in src/content/projects/*.json.
export type PermitInput = z.input<typeof permitSchema>;
export type ProjectInput = z.input<typeof projectSchema>;
