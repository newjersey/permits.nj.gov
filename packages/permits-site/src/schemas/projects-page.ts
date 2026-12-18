import { z } from "astro/zod";

export const applicantActionCopySchema = z.object({
  chip: z.string().min(1),
  alertHeading: z.string().min(1),
  alertMessage: z.string().min(1),
});

export type ApplicantActionCopy = z.infer<typeof applicantActionCopySchema>;
