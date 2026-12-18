import { describe, expect, it } from "vitest";
import { alertMessage, chipText } from "./applicant-action";

const copy = {
  chipOne: "one waiting",
  chipMany: "{count} waiting",
  alertHeading: "heading",
  alertMessage: "{agency} asked about {step} on {date}",
  alertMessageNoDate: "{agency} asked about {step}",
};

describe("chipText", () => {
  it("uses the singular copy for one permit and fills the count for more", () => {
    expect(chipText(copy, 1)).toBe("one waiting");
    expect(chipText(copy, 3)).toBe("3 waiting");
  });
});

describe("alertMessage", () => {
  it("fills in the agency, step, and sent date", () => {
    const request = { step: "Completeness Review", sentDate: new Date("2026-09-02") };
    expect(alertMessage({ copy, agency: "DEP", request })).toBe(
      "DEP asked about Completeness Review on Sep 2, 2026",
    );
  });

  it("uses the no-date copy when the request has no sent date", () => {
    const request = { step: "Technical Review" };
    expect(alertMessage({ copy, agency: "DOT", request })).toBe("DOT asked about Technical Review");
  });
});
