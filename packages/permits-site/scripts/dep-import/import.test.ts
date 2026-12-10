import { describe, expect, it } from "vitest";
import { generatePermit, generateProject, generateReportRow } from "../../src/test/factories.ts";
import { importReport, reportDate } from "./import.ts";

// A project with one permit at the start of review, and a report row for that permit.
const setup = (row: Record<string, string> = {}) => {
  const permit = generatePermit({
    status: "In Review",
    steps: [
      { name: "Application", completedDate: "2026-06-19" },
      { name: "Completeness Review", completedDate: "2026-07-24" },
      { name: "Technical Review" },
      { name: "Final Decision" },
    ],
  });
  const project = generateProject({ permits: [permit] });
  const reportRow = generateReportRow({
    "Project ID": project.depProjectId,
    "Project Activity Number": permit.depActivityNumber,
    "Application Received": "6/19/2026",
    ...row,
  });
  return { permit, project, row: reportRow, projects: [{ file: "project.json", project }] };
};

const run = (row: Record<string, string> = {}) => {
  const { projects, row: reportRow } = setup(row);
  const result = importReport({ rows: [reportRow], projects, skipList: [] });
  return { ...result, permit: result.updated[0]?.project.permits[0] };
};

describe("reportDate", () => {
  it("converts M/D/YYYY to YYYY-MM-DD", () => {
    expect(reportDate("11/3/2026")).toBe("2026-11-03");
  });
});

describe("importReport", () => {
  it("fills step dates from the report, in the content files' key order", () => {
    const { permit, changes } = run({
      "Start Admin Review": "6/22/2026",
      "Completeness Date": "7/27/2026",
      "Start Technical Review": "7/28/2026",
    });

    expect(permit.steps).toEqual([
      { name: "Application", completedDate: "2026-06-19" },
      { name: "Completeness Review", startedDate: "2026-06-22", completedDate: "2026-07-27" },
      { name: "Technical Review", startedDate: "2026-07-28" },
      { name: "Final Decision" },
    ]);
    expect(Object.keys(permit.steps?.[1] ?? {})).toEqual(["name", "startedDate", "completedDate"]);
    expect(changes[0]).toContain("Completeness Review completed: 2026-07-24 → 2026-07-27");
  });

  it.each([
    ["Approved", "Approved"],
    ["Issued", "Approved"],
    ["Denied", "Rejected"],
  ])("maps a %s decision to the %s status, with its date", (decision, status) => {
    const { permit } = run({
      "Final Decision Status": decision,
      "Final Decision Status Date": "10/21/2026",
    });
    expect(permit.status).toBe(status);
    expect(permit.steps?.at(-1)).toEqual({ name: "Final Decision", completedDate: "2026-10-21" });
  });

  it("flags a decision with no site status and leaves the permit alone", () => {
    const { updated, review } = run({
      "Final Decision Status": "Administratively Closed",
      "Final Decision Status Date": "8/21/2026",
    });
    expect(updated).toEqual([]);
    expect(review).toHaveLength(1);
    expect(review[0]).toContain('"Administratively Closed" has no site status');
  });

  it("never erases a site date with a blank report cell", () => {
    const { updated } = run({ "Completeness Date": "" });
    expect(updated).toEqual([]);
  });

  it("skips records on the skip list", () => {
    const { projects, row } = setup({ "Completeness Date": "7/27/2026" });
    const skipList = [
      {
        projectId: row["Project ID"],
        activityNumber: row["Project Activity Number"],
        reason: "Inactive.",
      },
    ];
    const result = importReport({ rows: [row], projects, skipList });
    expect(result.updated).toEqual([]);
    expect(result.skipped).toEqual([
      `${row["Project ID"]} ${row["Project Activity Number"]}: Inactive.`,
    ]);
  });

  it("reports rows with no matching project or permit", () => {
    const { projects, row } = setup();
    const otherProject = generateReportRow();
    const otherPermit = generateReportRow({ "Project ID": row["Project ID"] });
    const result = importReport({ rows: [otherProject, otherPermit], projects, skipList: [] });
    expect(result.unmatched).toHaveLength(2);
  });

  it("updates every permit that shares the row's activity number", () => {
    const steps = [{ name: "Application" }];
    const first = generatePermit({ steps });
    const shared = generatePermit({ depActivityNumber: first.depActivityNumber, steps });
    const other = generatePermit({ steps });
    const project = generateProject({ permits: [first, other, shared] });
    const row = generateReportRow({
      "Project ID": project.depProjectId,
      "Project Activity Number": first.depActivityNumber,
      "Application Received": "6/19/2026",
    });

    const result = importReport({
      rows: [row],
      projects: [{ file: "project.json", project }],
      skipList: [],
    });

    const applied = result.updated[0].project.permits.map((permit) => permit.steps?.[0]);
    expect(applied).toEqual([
      { name: "Application", completedDate: "2026-06-19" },
      { name: "Application" },
      { name: "Application", completedDate: "2026-06-19" },
    ]);
    expect(result.changes).toHaveLength(2);
  });

  it("doesn't change the projects it was given", () => {
    const { project, projects, row } = setup({ "Completeness Date": "7/27/2026" });
    const before = structuredClone(project);
    importReport({ rows: [row], projects, skipList: [] });
    expect(project).toEqual(before);
  });
});
