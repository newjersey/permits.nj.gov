import { describe, expect, it } from "vitest";
import { compiledContent } from "../test/hast-external-links.fixture.md";

// Note: Because our Vitest config uses Astro's `getViteConfig`, all `*.md` imports get
// automatically run through our project's Vite Markdown pipeline, thereby allowing us to inspect
// the Markdown's `compiledContent`.

const ANY_LINK_REGEX = /<a /g;
const EXTERNAL_LINK_REGEX = /<a href="http[^"]*"/g;
const EXTERNAL_LINK_CAPTURE_GROUP_REGEX = /<a href="http[^"]*"([^>]*)>/;
const EMAIL_LINK_REGEX = /<a href="mailto:[^"]*"/g;
const EMAIL_LINK_CAPTURE_GROUP_REGEX = /<a href="mailto:[^"]*"([^>]*)>/;
const INTERNAL_LINK_REGEX = /<a href="\/[^"]*"/g;
const INTERNAL_LINK_CAPTURE_GROUP_REGEX = /<a href="\/[^"]*"([^>]*)>/;
const ANCHOR_LINK_REGEX = /<a href="#[^"]*"/g;
const ANCHOR_LINK_CAPTURE_GROUP_REGEX = /<a href="#[^"]*"([^>]*)>/;

describe("hastExternalLinks", () => {
  it("(sanity check the test fixture has the right number and types of links)", async () => {
    const markdownTestContent = await compiledContent();
    expect(markdownTestContent.match(ANY_LINK_REGEX) ?? []).toHaveLength(4);
    expect(markdownTestContent.match(EXTERNAL_LINK_REGEX) ?? []).toHaveLength(1);
    expect(markdownTestContent.match(EMAIL_LINK_REGEX) ?? []).toHaveLength(1);
    expect(markdownTestContent.match(INTERNAL_LINK_REGEX) ?? []).toHaveLength(1);
    expect(markdownTestContent.match(ANCHOR_LINK_REGEX) ?? []).toHaveLength(1);
  });

  it("adds the right classes to an external link", async () => {
    const markdownTestContent = await compiledContent();
    const externalLinkCaptureGroupMatch =
      markdownTestContent.match(EXTERNAL_LINK_CAPTURE_GROUP_REGEX) ?? [];
    expect(externalLinkCaptureGroupMatch[1]).toContain('class="usa-link usa-link--external"');
  });

  it("adds target and rel to an external link so that it opens in a new tab", async () => {
    const markdownTestContent = await compiledContent();
    const externalLinkCaptureGroupMatch =
      markdownTestContent.match(EXTERNAL_LINK_CAPTURE_GROUP_REGEX) ?? [];
    expect(externalLinkCaptureGroupMatch[1]).toContain('target="_blank"');
    expect(externalLinkCaptureGroupMatch[1]).toContain('rel="noopener noreferrer"');
  });

  it("does not add classes, target, or rel to non-external links", async () => {
    const markdownTestContent = await compiledContent();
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
