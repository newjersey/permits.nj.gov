import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generatePermit, generateProject } from "../../src/test/factories";
import { findSkip, loadSkipList, skipListSchema } from "./skip-list";

const projectsDir = new URL("../../src/content/projects/", import.meta.url);
const depProjectIds = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".json"))
  .map(
    (file) =>
      (JSON.parse(readFileSync(new URL(file, projectsDir), "utf8")) as { depProjectId?: string })
        .depProjectId,
  )
  .filter(Boolean);

const project = generateProject();
const permit = project.permits[0];
const entry = {
  projectId: project.depProjectId,
  activityNumber: permit.depActivityNumber as string,
  reason: "Not the active record.",
};

describe("skip-list.json", () => {
  const skipList = loadSkipList();

  it("matches the skip list schema", () => {
    expect(skipList.length).toBeGreaterThan(0);
  });

  it("only names projects that exist on the site", () => {
    const unknown = skipList.filter((skip) => !depProjectIds.includes(skip.projectId));
    expect(unknown).toEqual([]);
  });

  // Pins the current skips, so adding or removing one means updating these tests on purpose.
  it("has one skip", () => {
    expect(skipList).toHaveLength(1);
  });

  it("skips McDowell's inactive 2022 Land Use Authorization record", () => {
    expect(
      findSkip({ skipList, projectId: "38032683", activityNumber: "LUP220002" }),
    ).toBeDefined();
  });
});

describe("skipListSchema", () => {
  it("requires a reason", () => {
    expect(skipListSchema.safeParse([{ ...entry, reason: " " }]).success).toBe(false);
    const { reason: _reason, ...withoutReason } = entry;
    expect(skipListSchema.safeParse([withoutReason]).success).toBe(false);
  });

  it("rejects malformed IDs", () => {
    expect(skipListSchema.safeParse([{ ...entry, activityNumber: "LUP-220002" }]).success).toBe(
      false,
    );
    expect(skipListSchema.safeParse([{ ...entry, projectId: "PRJ38032683" }]).success).toBe(false);
  });

  it("rejects keys it doesn't know, which catches misspelled field names", () => {
    expect(skipListSchema.safeParse([{ ...entry, note: "Not active." }]).success).toBe(false);
  });

  it("rejects duplicate entries", () => {
    expect(skipListSchema.safeParse([entry, entry]).success).toBe(false);
  });
});

describe("findSkip", () => {
  const skipList = [entry];

  it("matches on project ID and activity number together", () => {
    const projectId = project.depProjectId;
    const activityNumber = project.permits[0].depActivityNumber as string;
    expect(
      findSkip({
        skipList,
        projectId,
        activityNumber,
      }),
    ).toBe(entry);
  });

  it("does not skip when only project ID matches", () => {
    const otherProject = generateProject();
    const projectId = otherProject.depProjectId;
    expect(
      findSkip({
        skipList,
        projectId,
        activityNumber: entry.activityNumber,
      }),
    ).toBeUndefined();
  });

  it("does not skip when only activity number matches", () => {
    const otherPermit = generatePermit();
    const activityNumber = otherPermit.depActivityNumber;
    expect(
      findSkip({
        skipList,
        projectId: entry.projectId,
        activityNumber,
      }),
    ).toBeUndefined();
  });
});
