import { describe, expect, it } from "vitest";
import { generatePermit } from "../test/factories.ts";
import { isShown, statusForDepDecision } from "./permits.ts";

describe("isShown", () => {
  it.each(["Withdrawn", "Administratively Closed"] as const)("hides %s permits", (status) => {
    expect(isShown(generatePermit({ status }))).toBe(false);
  });

  it.each(["Approved", "Rejected", "In Review", "On Hold", "Pre-Application"] as const)(
    "shows %s permits",
    (status) => {
      expect(isShown(generatePermit({ status }))).toBe(true);
    },
  );
});

describe("statusForDepDecision", () => {
  it("has no status for a blank or unknown decision", () => {
    expect(statusForDepDecision("")).toBeUndefined();
    expect(statusForDepDecision("Under Appeal")).toBeUndefined();
  });
});
