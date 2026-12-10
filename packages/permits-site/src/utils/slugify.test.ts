import { describe, expect, it } from "vitest";
import { slugify } from "./slugify";

describe("slugify", () => {
  it("lowercases and joins words with hyphens", () => {
    expect(slugify("Liberty Village")).toBe("liberty-village");
  });

  it("collapses punctuation and spaces into one hyphen", () => {
    expect(slugify("What we’ll learn together")).toBe("what-we-ll-learn-together");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("Ready to help improve permitting in New Jersey?")).toBe(
      "ready-to-help-improve-permitting-in-new-jersey",
    );
  });
});
