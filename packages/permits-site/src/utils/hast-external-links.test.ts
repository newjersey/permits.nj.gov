import { describe, expect, it } from "vitest";
import { compiledContent as basicContent } from "../test/hast-external-links.basic-fixture.md";
import { compiledContent as variantsContent } from "../test/hast-external-links.variants-fixture.md";

// Note: Because our Vitest config uses Astro's `getViteConfig`, all `*.md` imports get
// automatically run through our project's Vite Markdown pipeline, thereby allowing us to inspect
// the Markdown's `compiledContent`.

const ANY_LINK_REGEX = /<a /g;

describe("hastExternalLinks", () => {
  describe("basic links", () => {
    const EXTERNAL_LINK_REGEX = /<a href="http[^"]*"/g;
    const EXTERNAL_LINK_CAPTURE_GROUP_REGEX = /<a href="http[^"]*"([^>]*)>/;
    const EMAIL_LINK_REGEX = /<a href="mailto:[^"]*"/g;
    const EMAIL_LINK_CAPTURE_GROUP_REGEX = /<a href="mailto:[^"]*"([^>]*)>/;
    const INTERNAL_LINK_REGEX = /<a href="\/[^"]*"/g;
    const INTERNAL_LINK_CAPTURE_GROUP_REGEX = /<a href="\/[^"]*"([^>]*)>/;
    const ANCHOR_LINK_REGEX = /<a href="#[^"]*"/g;
    const ANCHOR_LINK_CAPTURE_GROUP_REGEX = /<a href="#[^"]*"([^>]*)>/;

    it("(sanity check the test fixture has the right number and types of links)", async () => {
      const markdownTestContent = await basicContent();
      expect(markdownTestContent.match(ANY_LINK_REGEX) ?? []).toHaveLength(4);
      expect(markdownTestContent.match(EXTERNAL_LINK_REGEX) ?? []).toHaveLength(1);
      expect(markdownTestContent.match(EMAIL_LINK_REGEX) ?? []).toHaveLength(1);
      expect(markdownTestContent.match(INTERNAL_LINK_REGEX) ?? []).toHaveLength(1);
      expect(markdownTestContent.match(ANCHOR_LINK_REGEX) ?? []).toHaveLength(1);
    });

    it("adds the right classes to an external link", async () => {
      const markdownTestContent = await basicContent();
      const externalLinkCaptureGroupMatch =
        markdownTestContent.match(EXTERNAL_LINK_CAPTURE_GROUP_REGEX) ?? [];
      expect(externalLinkCaptureGroupMatch[1]).toContain('class="usa-link usa-link--external"');
    });

    it("adds target and rel to an external link so that it opens in a new tab", async () => {
      const markdownTestContent = await basicContent();
      const externalLinkCaptureGroupMatch =
        markdownTestContent.match(EXTERNAL_LINK_CAPTURE_GROUP_REGEX) ?? [];
      expect(externalLinkCaptureGroupMatch[1]).toContain('target="_blank"');
      expect(externalLinkCaptureGroupMatch[1]).toContain('rel="noopener noreferrer"');
    });

    it("does not add classes, target, or rel to non-external links", async () => {
      const markdownTestContent = await basicContent();
      for (const nonExternalLinkCaptureGroupRegex of [
        EMAIL_LINK_CAPTURE_GROUP_REGEX,
        INTERNAL_LINK_CAPTURE_GROUP_REGEX,
        ANCHOR_LINK_CAPTURE_GROUP_REGEX,
      ]) {
        const captureGroupMatch = markdownTestContent.match(nonExternalLinkCaptureGroupRegex) ?? [];
        expect(captureGroupMatch[1]).not.toContain('class="');
        expect(captureGroupMatch[1]).not.toContain('target="');
        expect(captureGroupMatch[1]).not.toContain('rel="');
      }
    });
  });

  describe("link variants", () => {
    const CAPITAL_HTTP_REGEX = /<a href="HTTP:\/\/nj\.gov"[^>]*>/g;
    const CAPITAL_HTTP_CAPTURE_GROUP_REGEX = /<a href="HTTP:\/\/nj\.gov"([^>]*)>/;
    const DOUBLE_SLASH_REGEX = /<a href="\/\/example\.com"[^>]*>/g;
    const DOUBLE_SLASH_CAPTURE_GROUP_REGEX = /<a href="\/\/example\.com"([^>]*)>/;
    const NORMAL_PERMITS_REGEX = /<a href="https:\/\/permits\.nj\.gov\/about\/"[^>]*>/g;
    const NORMAL_PERMITS_CAPTURE_GROUP_REGEX =
      /<a href="https:\/\/permits\.nj\.gov\/about\/"([^>]*)>/;
    const WWW_PERMITS_REGEX = /<a href="https:\/\/www\.permits\.nj\.gov\/about\/"[^>]*>/g;
    const WWW_PERMITS_CAPTURE_GROUP_REGEX =
      /<a href="https:\/\/www\.permits\.nj\.gov\/about\/"([^>]*)>/;

    it("(sanity check the test fixture has the right number and types of links)", async () => {
      const markdownTestContent = await variantsContent();
      expect(markdownTestContent.match(ANY_LINK_REGEX) ?? []).toHaveLength(4);
      expect(markdownTestContent.match(CAPITAL_HTTP_REGEX) ?? []).toHaveLength(1);
      expect(markdownTestContent.match(DOUBLE_SLASH_REGEX) ?? []).toHaveLength(1);
      expect(markdownTestContent.match(NORMAL_PERMITS_REGEX) ?? []).toHaveLength(1);
      expect(markdownTestContent.match(WWW_PERMITS_REGEX) ?? []).toHaveLength(1);
    });

    it.each([
      ["HTTP://nj.gov", CAPITAL_HTTP_CAPTURE_GROUP_REGEX],
      ["//example.com", DOUBLE_SLASH_CAPTURE_GROUP_REGEX],
    ])("treats the '%s' link as external", async (_href, captureGroupRegex) => {
      const markdownTestContent = await variantsContent();
      const captureGroupMatch = markdownTestContent.match(captureGroupRegex) ?? [];

      expect(captureGroupMatch[1]).toContain('target="_blank"');
      expect(captureGroupMatch[1]).toContain('rel="noopener noreferrer"');
      expect(captureGroupMatch[1]).toContain('class="usa-link usa-link--external"');
    });

    it.each([
      ["https://permits.nj.gov/about/", NORMAL_PERMITS_CAPTURE_GROUP_REGEX],
      ["https://www.permits.nj.gov/about/", WWW_PERMITS_CAPTURE_GROUP_REGEX],
    ])("treats the '%s' link as internal", async (_href, captureGroupRegex) => {
      const markdownTestContent = await variantsContent();
      const captureGroupMatch = markdownTestContent.match(captureGroupRegex) ?? [];

      expect(captureGroupMatch[1]).not.toContain('class="');
      expect(captureGroupMatch[1]).not.toContain('target="');
      expect(captureGroupMatch[1]).not.toContain('rel="');
    });
  });
});
