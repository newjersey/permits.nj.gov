import { z } from "astro/zod";

export const applicantActionCopySchema = z.object({
  chipOne: z.string().min(1),
  chipMany: z.string().min(1),
  alertHeading: z.string().min(1),
  alertMessage: z.string().min(1),
  alertMessageNoDate: z.string().min(1),
});

export type ApplicantActionCopy = z.infer<typeof applicantActionCopySchema>;
