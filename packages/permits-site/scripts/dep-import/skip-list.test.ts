import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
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

describe("loadSkipList", () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "skip-list-"));
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  const writeSkipList = (name: string, contents: string) => {
    const path = join(dir, name);
    writeFileSync(path, contents);
    return pathToFileURL(path);
  };

  it("loads a valid skip list", () => {
    const url = writeSkipList("valid.json", JSON.stringify([entry]));
    expect(loadSkipList(url)).toEqual([entry]);
  });

  it("loads an empty skip list", () => {
    const url = writeSkipList("empty.json", "[]");
    expect(loadSkipList(url)).toEqual([]);
  });

  it("throws on entries that fail the schema", () => {
    const url = writeSkipList("invalid.json", JSON.stringify([{ ...entry, reason: "" }]));
    expect(() => loadSkipList(url)).toThrow();
  });

  it("throws on malformed JSON", () => {
    const url = writeSkipList("malformed.json", "[{");
    expect(() => loadSkipList(url)).toThrow();
  });
});

// Guards the committed file
describe("skip-list.json", () => {
  it("is valid and only names projects that exist on the site", () => {
    const unknown = loadSkipList().filter((skip) => !depProjectIds.includes(skip.projectId));
    expect(unknown).toEqual([]);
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

  it("does not skip anything when the list is empty", () => {
    expect(
      findSkip({ skipList: [], projectId: entry.projectId, activityNumber: entry.activityNumber }),
    ).toBeUndefined();
  });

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
