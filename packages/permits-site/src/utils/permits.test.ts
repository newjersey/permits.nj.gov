import { describe, expect, it } from "vitest";
import { statusForDepDecision } from "./permits.ts";

describe("statusForDepDecision", () => {
  it("has no status for a blank or unknown decision", () => {
    expect(statusForDepDecision("")).toBeUndefined();
    expect(statusForDepDecision("Under Appeal")).toBeUndefined();
  });
});
