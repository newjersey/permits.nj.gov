import { getByRole } from "@testing-library/dom";
import { describe, expect, it } from "vitest";
import { renderAstroComponent } from "../test/astroHelpers.ts";
import ExternalLink from "./ExternalLink.astro?container";

const HREF = "https://www.example.com";

describe(ExternalLink, () => {
  it("opens in the same tab by default", async () => {
    const externalLink = await renderAstroComponent(ExternalLink, {
      props: { href: HREF },
      slots: { default: "My Fancy Link" },
    });
    const link = getByRole(externalLink, "link");

    expect(link.getAttribute("href")).toBe(HREF);
    expect(link.hasAttribute("target")).toBe(false);
    expect(link.hasAttribute("rel")).toBe(false);
  });

  it("opens in a new tab when configured to do so and provides a screen reader announcement", async () => {
    const externalLink = await renderAstroComponent(ExternalLink, {
      props: { href: HREF, newTab: true },
      slots: { default: "Another Fancy Link" },
    });
    const link = getByRole(externalLink, "link");

    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link.querySelector(".usa-sr-only")?.textContent).toBe(" (opens in new tab)");
  });
});
