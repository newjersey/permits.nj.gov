import { describe, expect, it } from "vitest";
import type { PermitInput } from "../schemas/project.ts";
import { buildPermit, generatePermit } from "../test/factories.ts";
import type { PermitStatus } from "../utils/permits.ts";
import { Permit } from "./permit.ts";

describe("Permit", () => {
  describe("reading and writing", () => {
    it("output from toJSON matches source JSON", () => {
      const json = generatePermit();
      expect(new Permit(json).toJSON()).toEqual(json);
    });

    it("output preserves key order and omits missing fields", () => {
      const json = generatePermit({
        division: undefined,
        steps: [{ name: "Application", completedDate: "2026-06-19", startedDate: "2026-06-01" }],
      });
      const written = new Permit(json).toJSON();
      expect(Object.keys(written)).toEqual([
        "name",
        "agency",
        "depActivityNumber",
        "status",
        "steps",
        "lastSeen",
      ]);
      expect(Object.keys(written.steps?.[0] ?? {})).toEqual([
        "name",
        "startedDate",
        "completedDate",
      ]);
    });
    it("writes lastSeen as null when no report has included the permit", () => {
      const written = new Permit(generatePermit({ lastSeen: null })).toJSON();
      expect(written).toHaveProperty("lastSeen", null);
    });

    it("lastSeen date input matches output", () => {
      const json = generatePermit({ lastSeen: "2026-12-15" });
      const permit = new Permit(json);
      expect(permit.lastSeen).toEqual(new Date("2026-12-15T00:00:00Z"));
      expect(permit.toJSON()).toEqual(json);
    });

    it("parses step date strings into Dates at midnight UTC", () => {
      const permit = new Permit(
        generatePermit({
          steps: [
            { name: "Technical Review", startedDate: "2026-07-28", completedDate: "2026-10-21" },
          ],
        }),
      );
      const [step] = permit.steps ?? [];
      expect(step.startedDate).toEqual(new Date("2026-07-28T00:00:00Z"));
      expect(step.completedDate).toEqual(new Date("2026-10-21T00:00:00Z"));
    });
  });

  it("handles a permit with no steps", () => {
    const json = generatePermit({ status: "Pre-Application", steps: undefined });
    expect(new Permit(json).steps).toBeUndefined();
    expect(new Permit(json).toJSON()).toEqual(json);
  });

  it.each<[boolean, PermitStatus]>([
    [true, "Approved"],
    [true, "Rejected"],
    [true, "In Review"],
    [true, "On Hold"],
    [true, "Pre-Application"],
    [false, "Withdrawn"],
    [false, "Administratively Closed"],
  ])("isVisible returns %s when permit status is %s", (expected, status) => {
    expect(buildPermit({ status }).isVisible).toBe(expected);
  });
  describe("stepState", () => {
    const permit = buildPermit({
      steps: [
        { name: "Application", completedDate: "2026-06-19" },
        { name: "Completeness Review", startedDate: "2026-06-22", completedDate: "2026-07-27" },
        { name: "Technical Review", startedDate: "2026-07-28" },
        { name: "Final Decision" },
      ],
    });
    const [application, completeness, technical, decision] = permit.steps ?? [];

    it("is completed, with the completed date, once a step has finished", () => {
      expect(permit.stepState(application)).toEqual({
        state: "completed",
        date: new Date("2026-06-19T00:00:00Z"),
      });
      expect(permit.stepState(completeness).date).toEqual(new Date("2026-07-27T00:00:00Z"));
    });

    it("is active, with the started date, while a step is underway", () => {
      expect(permit.stepState(technical)).toEqual({
        state: "active",
        date: new Date("2026-07-28T00:00:00Z"),
      });
    });

    it("is pending, with no date, before a step starts", () => {
      expect(permit.stepState(decision)).toEqual({ state: "pending", date: undefined });
    });
  });
  describe("requests", () => {
    const steps = [
      { name: "Application", completedDate: "2026-05-02" },
      { name: "Completeness Review", startedDate: "2026-05-16" },
      { name: "Technical Review" },
    ];
    const withRequests = (requests: PermitInput["requests"], status: PermitStatus = "In Review") =>
      buildPermit({ status, steps, requests });

    it("requests data output via toJSON matches input", () => {
      const json = generatePermit({
        steps,
        requests: [
          { step: "Completeness Review", sentDate: "2026-05-16", responseDate: "2026-05-20" },
          { step: "Technical Review" },
        ],
      });
      const written = new Permit(json).toJSON();
      expect(written).toEqual(json);
      expect(Object.keys(written.requests?.[1] ?? {})).toEqual(["step"]);
    });

    it("has an open request only while unanswered and In Review", () => {
      const open = [{ step: "Completeness Review", sentDate: "2026-05-16" }];
      expect(withRequests(open).openRequest?.step).toBe("Completeness Review");
      expect(
        withRequests([{ ...open[0], responseDate: "2026-05-20" }]).openRequest,
      ).toBeUndefined();
      expect(withRequests(open, "On Hold").openRequest).toBeUndefined();
      expect(withRequests(open, "Approved").openRequest).toBeUndefined();
    });

    it("shows the last open request in the list", () => {
      const permit = withRequests([
        { step: "Completeness Review", sentDate: "2026-05-16" },
        { step: "Technical Review" },
        { step: "Completeness Review", sentDate: "2026-04-01", responseDate: "2026-04-10" },
      ]);
      expect(permit.openRequest?.step).toBe("Technical Review");
    });
  });
});
