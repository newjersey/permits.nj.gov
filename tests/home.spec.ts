import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.goto("/");
});

test("renders the complete pilot page", async ({ page }) => {
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Launching the 2026 New Jersey Permitting Dashboard Pilot",
    }),
  ).toBeVisible();

  await expect(page.locator("#selected-project-table tbody tr")).toHaveCount(10);
  await expect(page.getByRole("rowheader", { name: "Active Acquisitions" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "McDowell Sand Mine Redevelopment" })).toBeVisible();
  await expect(page.locator("#faqs article")).toHaveCount(6);
  await expect(page.getByRole("contentinfo")).toContainText("Permits.NJ.gov");

  const constrainedFullWidthProse = await page
    .locator(".usa-prose.width-full, .usa-prose.width-full :is(p, li)")
    .evaluateAll((elements) =>
      elements
        .filter((element) => getComputedStyle(element).maxWidth !== "none")
        .map((element) => element.textContent?.trim().slice(0, 80)),
    );
  expect(constrainedFullWidthProse).toEqual([]);

  const images = page.locator("img");
  for (let index = 0; index < (await images.count()); index += 1) {
    const image = images.nth(index);
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(async (element) => {
      if (element instanceof HTMLImageElement) {
        await element.decode();
      }
    });
  }

  const failedImages = await page
    .locator("img")
    .evaluateAll((images) =>
      images
        .filter((image) => !(image instanceof HTMLImageElement) || image.naturalWidth === 0)
        .map((image) => image.getAttribute("src")),
    );
  expect(failedImages).toEqual([]);
});

test("has valid local navigation and new-tab links", async ({ page }) => {
  const missingTargets = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute("href"))
        .filter((href): href is string =>
          Boolean(href && href !== "#" && !document.querySelector(decodeURIComponent(href))),
        ),
    );
  expect(missingTargets).toEqual([]);

  const unsafeNewTabLinks = await page
    .locator('a[target="_blank"]')
    .evaluateAll((links) =>
      links
        .filter((link) => link instanceof HTMLAnchorElement && !link.relList.contains("noopener"))
        .map((link) => link.getAttribute("href")),
    );
  expect(unsafeNewTabLinks).toEqual([]);
});

test("has no automated accessibility violations", async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});
