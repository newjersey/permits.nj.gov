import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type PermitInput, projectSchema } from "../schemas/project.ts";
import { buildProject, generatePermit, generateProject } from "../test/factories.ts";
import { Permit } from "./permit.ts";
import { Project } from "./project.ts";

const projectsDir = new URL("../content/projects/", import.meta.url);
const projectFiles = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({ file, json: JSON.parse(readFileSync(new URL(file, projectsDir), "utf8")) }));

describe("Project", () => {
  it("contains a Permit object for each permit record", () => {
    const project = buildProject({ permits: [generatePermit(), generatePermit()] });
    expect(project.permits).toHaveLength(2);
    expect(project.permits.every((permit) => permit instanceof Permit)).toBe(true);
  });

  it("links to its project page, using a slug of its name", () => {
    const project = buildProject({ name: "Woods Landing Energy Storage" });
    expect(project.slug).toBe("woods-landing-energy-storage");
    expect(project.path).toBe("/projects/woods-landing-energy-storage");
  });

  describe("permits", () => {
    it("only lists permits shown on the site", () => {
      const shown = generatePermit({ status: "In Review" });
      const hidden = generatePermit({ status: "Withdrawn" });
      const later = generatePermit({ status: "Approved" });
      const project = buildProject({ permits: [shown, hidden, later] });
      expect(project.permits.map((permit) => permit.name)).toEqual([shown.name, later.name]);
    });
  });

  it("counts In Review permits with an open request as waiting on the applicant", () => {
    const steps = [{ name: "Completeness Review", startedDate: "2026-05-16" }];
    const waiting = (overrides: Partial<PermitInput> = {}) =>
      generatePermit({ steps, requests: [{ step: "Completeness Review" }], ...overrides });
    const project = buildProject({
      permits: [waiting(), waiting(), waiting({ status: "Approved" }), generatePermit({ steps })],
    });
    expect(project.waitingOnApplicantCount).toBe(2);
  });

  it("keeps hidden permits when written back", () => {
    const hidden = generatePermit({ status: "Administratively Closed" });
    const json = generateProject({ permits: [generatePermit(), hidden] });
    const project = new Project(json);
    expect(project.permits).toHaveLength(1);
    expect(project.toJSON().permits).toEqual(json.permits);
  });

  it("output from toJSON matches source JSON", () => {
    const json = generateProject({ permits: [generatePermit(), generatePermit()] });
    expect(new Project(json).toJSON()).toEqual(json);
  });

  it("supports JSON.stringify", () => {
    const json = generateProject();
    expect(JSON.parse(JSON.stringify(new Project(json)))).toEqual(json);
  });

  it.each(projectFiles)("$file - project's toJSON output matches the input", ({ json }) => {
    expect(new Project(json).toJSON()).toEqual(json);
  });
});

describe("projectSchema", () => {
  it("keeps step dates as YYYY-MM-DD strings", () => {
    const json = generateProject({
      permits: [generatePermit({ steps: [{ name: "Application", completedDate: "2026-06-19" }] })],
    });
    const parsed = projectSchema.parse(json);
    expect(parsed.permits[0].steps?.[0].completedDate).toBe("2026-06-19");
  });

  it("rejects a malformed date", () => {
    const json = generateProject({
      permits: [generatePermit({ steps: [{ name: "Application", completedDate: "6/19/2026" }] })],
    });
    expect(projectSchema.safeParse(json).success).toBe(false);
  });
  describe("permit requests", () => {
    const steps = [{ name: "Completeness Review" }, { name: "Technical Review" }];
    const parseRequests = (requests: PermitInput["requests"]) =>
      projectSchema.safeParse(generateProject({ permits: [generatePermit({ steps, requests })] }));

    it("rejects a request for a step the permit does not have", () => {
      const result = parseRequests([{ step: "Field Inspection" }]);
      expect(result.error?.issues[0].path).toEqual(["permits", 0, "requests", 0, "step"]);
    });

    it("rejects a response dated before the request, but allows the same day", () => {
      const result = parseRequests([
        { step: "Technical Review", sentDate: "2026-07-01", responseDate: "2026-06-30" },
      ]);
      expect(result.error?.issues[0].path).toEqual(["permits", 0, "requests", 0, "responseDate"]);
      const sameDay = {
        step: "Technical Review",
        sentDate: "2026-07-01",
        responseDate: "2026-07-01",
      };
      expect(parseRequests([sameDay]).success).toBe(true);
    });
  });
});
