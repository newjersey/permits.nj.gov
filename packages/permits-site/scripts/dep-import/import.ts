import {
  contentDateSchema,
  type PermitInput,
  type ProjectInput,
} from "../../src/schemas/project.ts";
import { toIsoDate } from "../../src/utils/date.ts";
import { type PermitStatus, statusForDepDecision } from "../../src/utils/permits.ts";
import { findSkip, type SkipEntry } from "./skip-list.ts";

export type ReportRow = Record<string, string>;
export interface ProjectFile {
  file: string;
  project: ProjectInput;
}

export interface ImportResult {
  /** Project files with any edit, including lastSeen-only edits, to write back to disk. */
  readonly updated: ProjectFile[];
  /** Report rows the skip list told the importer to ignore, with the skip reason. */
  readonly skipped: string[];
  /** Existing permits whose step dates or status changed, one entry per permit listing each edit. */
  readonly changes: string[];
  /** Permits created from report rows, noting any DEP placeholder they replaced. */
  readonly added: string[];
  /** Report rows whose DEP Project ID matches no site project. */
  readonly unmatched: string[];
  /** Rows with a final decision the site has no status for; their status and date are unchanged. */
  readonly review: string[];
  /** DEP permits this report included, with their lastSeen date. */
  readonly seen: string[];
  /** The report date from `--date`, written to lastSeen on every permit the report included. */
  readonly seenOn: string;
  /** DEP permits this report didn't include, with their earlier lastSeen date or "never". */
  readonly notSeen: string[];
}

type Step = NonNullable<PermitInput["steps"]>[number];
type StepDate = "startedDate" | "completedDate";

const ACTIVITY_TYPE = "Project Activity Type";
const FINAL_DECISION = "Final Decision Status";
const FINAL_DECISION_DATE = "Final Decision Status Date";
const STEP_COLUMNS: Record<string, Partial<Record<StepDate, string>>> = {
  Application: { completedDate: "Application Received" },
  "Completeness Review": { startedDate: "Start Admin Review", completedDate: "Completeness Date" },
  "Technical Review": { startedDate: "Start Technical Review", completedDate: "Tech Review Date" },
  "Public Comment": { startedDate: "Public Comments Start", completedDate: "Public Comments End" },
  "Final Decision": { completedDate: FINAL_DECISION_DATE },
  "Authorization Issued": { completedDate: FINAL_DECISION_DATE },
};

export const REQUIRED_COLUMNS = [
  "Project ID",
  "Project Activity Number",
  ACTIVITY_TYPE,
  FINAL_DECISION,
  ...new Set(Object.values(STEP_COLUMNS).flatMap((columns) => Object.values(columns))),
];

// e.g. 11/3/2026 → 2026-11-03
export const reportDate = (value: string) => {
  const [month, day, year] = value.split("/").map(Number);
  return toIsoDate(new Date(Date.UTC(year, month - 1, day)));
};

export const validateReportDate = ({ value, today }: { value: string; today: Date }) => {
  if (!contentDateSchema.safeParse(value).success) {
    throw new Error(`--date must be a real date in YYYY-MM-DD format, but got "${value}"`);
  }
  const todayIso = toIsoDate(today);
  if (value > todayIso) {
    throw new Error(`--date ${value} is in the future; today is ${todayIso}`);
  }
  return value;
};

const orderStep = ({ name, startedDate, completedDate }: Step): Step => ({
  name,
  ...(startedDate && { startedDate }),
  ...(completedDate && { completedDate }),
});

const applyRow = (props: {
  permit: PermitInput;
  row: ReportRow;
  status: PermitStatus | undefined;
}) => {
  const changes: string[] = [];
  props.permit.steps = props.permit.steps?.map((step) => {
    const columns = Object.entries(STEP_COLUMNS[step.name] ?? {}) as [StepDate, string][];
    let updated = step;
    for (const [field, column] of columns) {
      if (column === FINAL_DECISION_DATE && !props.status) continue;
      if (!props.row[column]) continue;
      const date = reportDate(props.row[column]);
      if (date === step[field]) continue;
      const verb = field === "startedDate" ? "started" : "completed";
      changes.push(`${step.name} ${verb}: ${step[field] ?? "(none)"} → ${date}`);
      updated = orderStep({ ...updated, [field]: date });
    }
    return updated;
  });

  if (props.status && props.status !== props.permit.status) {
    changes.push(`Status: ${props.permit.status} → ${props.status}`);
    props.permit.status = props.status;
  }
  return changes;
};

const newPermit = (row: ReportRow, activityNumber: string): PermitInput => {
  const hasPublicComment = row["Public Comments Start"] || row["Public Comments End"];
  return {
    name: row[ACTIVITY_TYPE] || activityNumber,
    agency: "DEP",
    depActivityNumber: activityNumber,
    status: "In Review",
    steps: [
      { name: "Application" },
      { name: "Completeness Review" },
      { name: "Technical Review" },
      ...(hasPublicComment ? [{ name: "Public Comment" }] : []),
      { name: "Final Decision" },
    ],
    lastSeen: null,
  };
};

const permitLabel = (project: ProjectInput, permit: PermitInput) => {
  return `${project.name} - ${permit.name}: [${project.depProjectId}] [${permit.depActivityNumber}]`;
};

const isPlaceholder = (permit: PermitInput) =>
  permit.agency === "DEP" && permit.status === "Pre-Application" && !permit.depActivityNumber;

export const importReport = ({
  rows,
  projects,
  skipList,
  seenOn,
}: {
  rows: ReportRow[];
  projects: ProjectFile[];
  skipList: SkipEntry[];
  /** The report's date (YYYY-MM-DD), already checked with validateReportDate. */
  seenOn: string;
}): ImportResult => {
  const working = structuredClone(projects);
  const changed = new Set<ProjectFile>();
  const skipped: string[] = [];
  const changes: string[] = [];
  const added: string[] = [];
  const unmatched: string[] = [];
  const review: string[] = [];
  const seenPermits = new Set<PermitInput>();

  const markSeen = (projectFile: ProjectFile, permit: PermitInput) => {
    seenPermits.add(permit);
    if (permit.lastSeen === seenOn) return;
    permit.lastSeen = seenOn;
    changed.add(projectFile);
  };

  for (const row of rows) {
    const projectId = row["Project ID"];
    const activityNumber = row["Project Activity Number"];
    if (!projectId) continue; // TODO: log projects without an ID in console output
    const label = `${projectId} ${activityNumber}`;

    const skip = findSkip({ skipList, projectId, activityNumber });
    if (skip) {
      skipped.push(`${label}: ${skip.reason}`);
      continue;
    }

    const projectFile = working.find(({ project }) => project.depProjectId === projectId);
    if (!projectFile) {
      unmatched.push(`${label}: no site project has this DEP Project ID`); // NOTE: Intentionally keeping project creation manual
      continue;
    }
    const { project } = projectFile;
    const decision = row[FINAL_DECISION];
    const status = statusForDepDecision(decision);
    if (decision && !status) {
      review.push(
        `${label}: final decision "${decision}" has no site status, so the status and final decision date weren't changed`,
      );
    }

    const permits = project.permits.filter((permit) => permit.depActivityNumber === activityNumber);

    if (permits.length === 0) {
      const permit = newPermit(row, activityNumber);
      applyRow({ permit, row, status });
      markSeen(projectFile, permit);
      const placeholders = project.permits.filter(isPlaceholder);
      project.permits = [...project.permits.filter((other) => !isPlaceholder(other)), permit];
      const replaced = placeholders.length > 0 ? `, replacing "${placeholders[0].name}"` : "";
      added.push(`${permitLabel(project, permit)} (${permit.status}${replaced})`);
      changed.add(projectFile);
      continue;
    }

    for (const permit of permits) {
      const permitChanges = applyRow({ permit, row, status });
      markSeen(projectFile, permit);
      if (permitChanges.length > 0) {
        changes.push([permitLabel(project, permit), ...permitChanges].join("\n    "));
        changed.add(projectFile);
      }
    }
  }

  const seen: string[] = [];
  const notSeen: string[] = [];
  for (const { project } of working) {
    for (const permit of project.permits) {
      if (permit.agency !== "DEP") continue;
      const label = `${permitLabel(project, permit)} — ${permit.lastSeen ?? "never"}`;
      (seenPermits.has(permit) ? seen : notSeen).push(label);
    }
  }

  return {
    updated: working.filter((file) => changed.has(file)),
    skipped,
    changes,
    added,
    unmatched,
    review,
    seen,
    seenOn,
    notSeen,
  };
};
