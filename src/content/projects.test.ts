import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const projectsDir = new URL("./projects/", import.meta.url);

const projects = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({
    file,
    data: JSON.parse(readFileSync(new URL(file, projectsDir), "utf8")) as {
      agencies: string[];
      depProjectId?: string;
      permits: { name: string; agency: string; depActivityNumber?: string }[];
    },
  }));

describe("project DEP IDs", () => {
  it("are unique, so a DEP report record matches only one project", () => {
    const ids = projects.flatMap(({ data }) => data.depProjectId ?? []);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("are set on every project that has DEP activity numbers", () => {
    // Activity numbers repeat across projects, so they only identify a record with the project ID.
    const missingProjectId = projects
      .filter(({ data }) => !data.depProjectId)
      .filter(({ data }) => data.permits.some((permit) => permit.depActivityNumber))
      .map(({ file }) => file);
    expect(missingProjectId).toEqual([]);
  });

  it("are only set on projects that work with DEP", () => {
    const withoutDep = projects
      .filter(({ data }) => data.depProjectId && !data.agencies.includes("DEP"))
      .map(({ file }) => file);
    expect(withoutDep).toEqual([]);
  });
});

describe("permit DEP activity numbers", () => {
  it("are only set on DEP permits", () => {
    const nonDep = projects.flatMap(({ file, data }) =>
      data.permits
        .filter((permit) => permit.depActivityNumber && permit.agency !== "DEP")
        .map((permit) => `${file}: ${permit.name}`),
    );
    expect(nonDep).toEqual([]);
  });
});
