import { markdownToHtml } from "satteri";
import { describe, expect, it } from "vitest";
import { hastExternalLinks } from "./hast-external-links";

const renderMarkdown = (markdown: string) =>
  markdownToHtml(markdown, { hastPlugins: [hastExternalLinks] }).html.trim();

describe("hastExternalLinks", () => {
  it("renders external links with the right classes, and also opens the links in a new tab", () => {
    expect(renderMarkdown("[NJ](https://nj.gov/)")).toBe(
      '<p><a href="https://nj.gov/" class="usa-link usa-link--external" target="_blank" rel="noopener noreferrer">NJ</a></p>',
    );
  });

  it("does not change the rendering of internal, anchor, and mailto links", () => {
    expect(renderMarkdown("[About](/about) [Top](#top) [Email Us](mailto:team@nj.gov)")).toBe(
      '<p><a href="/about">About</a> <a href="#top">Top</a> <a href="mailto:team@nj.gov">Email Us</a></p>',
    );
  });
});
