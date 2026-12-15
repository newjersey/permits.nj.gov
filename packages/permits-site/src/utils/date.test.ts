import { describe, expect, it } from "vitest";
import { formatDate, toIsoDate } from "./date";

// Content dates are parsed from YYYY-MM-DD, which JavaScript reads as midnight UTC.
const contentDate = (value: string) => new Date(value);

describe("formatDate", () => {
  it("formats a content date for display", () => {
    expect(formatDate(contentDate("2026-06-19"))).toBe("Jun 19, 2026");
  });

  it("does not pad single-digit days", () => {
    expect(formatDate(contentDate("2023-06-08"))).toBe("Jun 8, 2023");
  });

  it("keeps the calendar day at midnight UTC", () => {
    // Formatting in a zone west of UTC would turn this into Dec 31, 2025.
    expect(formatDate(contentDate("2026-01-01"))).toBe("Jan 1, 2026");
  });
});

describe("toIsoDate", () => {
  it("returns the calendar day for a <time datetime> attribute", () => {
    expect(toIsoDate(contentDate("2026-06-19"))).toBe("2026-06-19");
  });

  it("date output is in format YYYY-MM-DD", () => {
    expect(toIsoDate(contentDate("2023-10-01"))).toBe("2023-10-01");
  });
});
