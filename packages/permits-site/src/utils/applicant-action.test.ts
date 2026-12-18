import { describe, expect, it } from "vitest";
import { alertMessage, chipText } from "./applicant-action";

const copy = {
  chip: "waiting",
  alertHeading: "heading",
  alertMessage: "{agency} asked about {step}",
};

describe("chipText", () => {
  it("uses the singular for one permit and the plural for more", () => {
    expect(chipText(copy, 1)).toBe("1 permit waiting");
    expect(chipText(copy, 3)).toBe("3 permits waiting");
  });
});

describe("alertMessage", () => {
  it("fills in the agency and step and adds the sent date", () => {
    const request = { step: "Completeness Review", sentDate: new Date("2026-09-02") };
    expect(alertMessage({ copy, agency: "DEP", request })).toBe(
      "DEP asked about Completeness Review on Sep 2, 2026.",
    );
  });

  it("leaves off the date when the request has no sent date", () => {
    const request = { step: "Technical Review" };
    expect(alertMessage({ copy, agency: "DOT", request })).toBe(
      "DOT asked about Technical Review.",
    );
  });
});
