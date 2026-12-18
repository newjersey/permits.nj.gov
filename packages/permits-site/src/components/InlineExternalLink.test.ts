import { getByRole } from "@testing-library/dom";
import { describe, expect, it } from "vitest";
import { renderAstroComponent } from "../test/astroHelpers.ts";
import InlineExternalLink from "./InlineExternalLink.astro?container";

const HREF = "https://www.example.com";

describe(InlineExternalLink, () => {
  it("creates an anchor tag with the right target, rel, and classes for external links", async () => {
    const inlineExternalLink = await renderAstroComponent(InlineExternalLink, {
      props: { href: HREF },
      slots: { default: "My Fancy Link" },
    });
    const link = getByRole(inlineExternalLink, "link", { name: "My Fancy Link" });

    expect(link.getAttribute("href")).toBe(HREF);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link.classList).toContain("usa-link");
    expect(link.classList).toContain("usa-link--external");
  });
});
