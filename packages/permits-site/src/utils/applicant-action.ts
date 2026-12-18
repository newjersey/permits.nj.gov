import type { PermitRequest } from "../models/permit.ts";
import type { ApplicantActionCopy } from "../schemas/projects-page.ts";
import { formatDate } from "./date.ts";

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) => values[name] ?? placeholder);

export const chipText = (copy: ApplicantActionCopy, count: number) =>
  count === 1 ? copy.chipOne : fill(copy.chipMany, { count: String(count) });

export const alertMessage = ({
  copy,
  agency,
  request,
}: {
  copy: ApplicantActionCopy;
  agency: string;
  request: PermitRequest;
}) =>
  request.sentDate
    ? fill(copy.alertMessage, { agency, step: request.step, date: formatDate(request.sentDate) })
    : fill(copy.alertMessageNoDate, { agency, step: request.step });
