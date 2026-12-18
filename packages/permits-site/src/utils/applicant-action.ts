import type { PermitRequest } from "../models/permit.ts";
import type { ApplicantActionCopy } from "../schemas/projects-page.ts";
import { formatDate } from "./date.ts";

export const chipText = (copy: ApplicantActionCopy, count: number) =>
  `${count} ${count === 1 ? "permit" : "permits"} ${copy.chip}`;

export const alertMessage = ({
  copy,
  agency,
  request,
}: {
  copy: ApplicantActionCopy;
  agency: string;
  request: PermitRequest;
}) => {
  const message = copy.alertMessage.replace("{agency}", agency).replace("{step}", request.step);
  return request.sentDate ? `${message} on ${formatDate(request.sentDate)}.` : `${message}.`;
};
