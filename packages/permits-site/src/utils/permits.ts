export const PERMIT_STATUSES = {
  "Pre-Application": {
    showOnDashboard: true,
    depDecisions: [],
  },
  "In Review": {
    showOnDashboard: true,
    depDecisions: [],
  },
  Approved: {
    showOnDashboard: true,
    depDecisions: ["Approved", "Issued"],
  },
  Rejected: {
    showOnDashboard: true,
    depDecisions: ["Denied"],
  },
  "On Hold": {
    showOnDashboard: true,
    depDecisions: [],
  },
  Withdrawn: {
    showOnDashboard: false,
    depDecisions: ["Withdrawn"],
  },
  "Administratively Closed": {
    showOnDashboard: false,
    depDecisions: ["Administratively Closed"],
  },
} as const satisfies Record<string, { showOnDashboard: boolean; depDecisions: readonly string[] }>;

export type PermitStatus = keyof typeof PERMIT_STATUSES;

export const PERMIT_STATUS_NAMES = Object.keys(PERMIT_STATUSES) as [
  PermitStatus,
  ...PermitStatus[],
];

export const isShown = (permit: { status: PermitStatus }) =>
  PERMIT_STATUSES[permit.status].showOnDashboard;

export const statusForDepDecision = (decision: string): PermitStatus | undefined =>
  PERMIT_STATUS_NAMES.find((status) =>
    (PERMIT_STATUSES[status].depDecisions as readonly string[]).includes(decision),
  );
