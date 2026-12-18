import type { PermitInput } from "../schemas/project.ts";
import { toIsoDate } from "../utils/date.ts";
import { PERMIT_STATUSES, type PermitStatus } from "../utils/permits.ts";

type PermitStepInput = NonNullable<PermitInput["steps"]>[number];
type PermitRequestInput = NonNullable<PermitInput["requests"]>[number];

export interface PermitStep {
  name: string;
  startedDate?: Date;
  completedDate?: Date;
}

export interface PermitRequest {
  step: string;
  sentDate?: Date;
  responseDate?: Date;
}

export type StepState = "completed" | "active" | "pending";

const parseDate = (value: string | undefined) => (value ? new Date(value) : undefined);

const parseStep = ({ name, startedDate, completedDate }: PermitStepInput): PermitStep => ({
  name,
  startedDate: parseDate(startedDate),
  completedDate: parseDate(completedDate),
});

const writeStep = ({ name, startedDate, completedDate }: PermitStep): PermitStepInput => ({
  name,
  ...(startedDate && { startedDate: toIsoDate(startedDate) }),
  ...(completedDate && { completedDate: toIsoDate(completedDate) }),
});

const parseRequest = ({ step, sentDate, responseDate }: PermitRequestInput): PermitRequest => ({
  step,
  sentDate: parseDate(sentDate),
  responseDate: parseDate(responseDate),
});

const writeRequest = ({ step, sentDate, responseDate }: PermitRequest): PermitRequestInput => ({
  step,
  ...(sentDate && { sentDate: toIsoDate(sentDate) }),
  ...(responseDate && { responseDate: toIsoDate(responseDate) }),
});

const newestRequest = (requests: PermitRequest[]) =>
  requests.reduce<PermitRequest | undefined>((newest, request) => {
    if (!newest) return request;
    if (!request.sentDate) return newest.sentDate ? newest : request;
    if (!newest.sentDate) return request;
    return request.sentDate >= newest.sentDate ? request : newest;
  }, undefined);

export class Permit {
  name: string;
  agency: PermitInput["agency"];
  division?: string;
  depActivityNumber?: string;
  status: PermitStatus;
  steps?: PermitStep[];
  requests?: PermitRequest[];

  constructor(data: PermitInput) {
    this.name = data.name;
    this.agency = data.agency;
    this.division = data.division;
    this.depActivityNumber = data.depActivityNumber;
    this.status = data.status;
    this.steps = data.steps?.map(parseStep);
    this.requests = data.requests?.map(parseRequest);
  }

  get isVisible() {
    return PERMIT_STATUSES[this.status].showOnDashboard;
  }

  get openRequest(): PermitRequest | undefined {
    if (this.status !== "In Review") return undefined;
    return newestRequest(this.requests?.filter((request) => !request.responseDate) ?? []);
  }

  stepState(step: PermitStep): { state: StepState; date: Date | undefined } {
    if (step.completedDate) return { state: "completed", date: step.completedDate };
    if (step.startedDate) return { state: "active", date: step.startedDate };
    return { state: "pending", date: undefined };
  }

  toJSON(): PermitInput {
    return {
      name: this.name,
      agency: this.agency,
      ...(this.division !== undefined && { division: this.division }),
      ...(this.depActivityNumber !== undefined && { depActivityNumber: this.depActivityNumber }),
      status: this.status,
      ...(this.steps && { steps: this.steps.map(writeStep) }),
      ...(this.requests && { requests: this.requests.map(writeRequest) }),
    };
  }
}
