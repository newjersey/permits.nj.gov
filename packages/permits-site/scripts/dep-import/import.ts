import type { PermitInput, PermitStatus, ProjectInput } from "../../src/schemas/project.ts";
import { toIsoDate } from "../../src/utils/date.ts";
import { findSkip, type SkipEntry } from "./skip-list.ts";

// A row of DEP's permit tracker report, keyed by column header.
export type ReportRow = Record<string, string>;

export interface ProjectFile {
  file: string;
  project: ProjectInput;
}

type Step = NonNullable<PermitInput["steps"]>[number];
type StepDate = "startedDate" | "completedDate";

const FINAL_DECISION = "Final Decision Status";
const FINAL_DECISION_DATE = "Final Decision Status Date";

// The report column that fills each date on a site step. Other steps aren't updated.
const STEP_COLUMNS: Record<string, Partial<Record<StepDate, string>>> = {
  Application: { completedDate: "Application Received" },
  "Completeness Review": { startedDate: "Start Admin Review", completedDate: "Completeness Date" },
  "Technical Review": { startedDate: "Start Technical Review", completedDate: "Tech Review Date" },
  "Public Comment": { startedDate: "Public Comments Start", completedDate: "Public Comments End" },
  "Final Decision": { completedDate: FINAL_DECISION_DATE },
  "Authorization Issued": { completedDate: FINAL_DECISION_DATE },
};

// Final decisions with a site status. Others are flagged for review and leave the permit alone.
const STATUS_BY_DECISION: Record<string, PermitStatus> = {
  Approved: "Approved",
  Issued: "Approved",
  Denied: "Rejected",
};

export const REQUIRED_COLUMNS = [
  "Project ID",
  "Project Activity Number",
  FINAL_DECISION,
  ...new Set(Object.values(STEP_COLUMNS).flatMap((columns) => Object.values(columns))),
];

// Report dates are M/D/YYYY, e.g. 11/3/2026 → 2026-11-03.
export const reportDate = (value: string) => {
  const [month, day, year] = value.split("/").map(Number);
  return toIsoDate(new Date(Date.UTC(year, month - 1, day)));
};

// Keeps step keys in the content files' order.
const orderStep = ({ name, startedDate, completedDate }: Step): Step => ({
  name,
  ...(startedDate && { startedDate }),
  ...(completedDate && { completedDate }),
});

export const importReport = ({
  rows,
  projects,
  skipList,
}: {
  rows: ReportRow[];
  projects: ProjectFile[];
  skipList: SkipEntry[];
}) => {
  const working = structuredClone(projects);
  const changed = new Set<ProjectFile>();
  const skipped: string[] = [];
  const changes: string[] = [];
  const unmatched: string[] = [];
  const review: string[] = [];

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
    // One DEP application can cover several permits, so update all of them.
    const permits =
      projectFile?.project.permits.filter(
        (permit) => permit.depActivityNumber === activityNumber,
      ) ?? [];
    if (!projectFile || permits.length === 0) {
      unmatched.push(`${label}: no site permit has this project ID and activity number`);
      continue;
    }

    const decision = row[FINAL_DECISION];
    const status = STATUS_BY_DECISION[decision];
    if (decision && !status) {
      review.push(
        `${label}: final decision "${decision}" has no site status, so the status and final decision date weren't changed`,
      );
    }

    for (const permit of permits) {
      const permitChanges: string[] = [];
      permit.steps = permit.steps?.map((step) => {
        const columns = Object.entries(STEP_COLUMNS[step.name] ?? {}) as [StepDate, string][];
        let updated = step;
        for (const [field, column] of columns) {
          if (column === FINAL_DECISION_DATE && !status) continue;
          // A blank report cell never erases a site date.
          if (!row[column]) continue;
          const date = reportDate(row[column]);
          if (date === step[field]) continue;
          const verb = field === "startedDate" ? "started" : "completed";
          permitChanges.push(`${step.name} ${verb}: ${step[field] ?? "(none)"} → ${date}`);
          updated = orderStep({ ...updated, [field]: date });
        }
        return updated;
      });

      if (status && status !== permit.status) {
        permitChanges.push(`Status: ${permit.status} → ${status}`);
        permit.status = status;
      }
      if (permitChanges.length > 0) {
        const heading = `${projectFile.project.name}: ${permit.name} [${activityNumber}]`;
        changes.push([heading, ...permitChanges].join("\n    "));
        changed.add(projectFile);
      }
    }
  }

  return {
    updated: working.filter((file) => changed.has(file)),
    skipped,
    changes,
    unmatched,
    review,
  };
};
