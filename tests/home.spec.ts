import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.goto("/");
});

test("renders the complete home page", async ({ page }) => {
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Permits from 3 state agencies, all in one place",
    }),
  ).toBeVisible();

  await expect(page.locator(".feature-card")).toHaveCount(3);
  await expect(
    page.getByRole("heading", { level: 2, name: "The dashboard at work" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "Get dashboard updates" }),
  ).toBeVisible();
  await expect(page.locator(".news-card")).toHaveCount(4);
  await expect(page.getByRole("navigation", { name: "News pagination" })).toHaveCount(0);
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

test("keeps the page within the mobile viewport", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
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

test("renders the government banner without distortion or wrapping", async ({ page }) => {
  const updatesLink = page.getByRole("link", {
    name: "Get Updates (opens in new tab)",
  });
  const officialSiteLink = page.getByRole("link", {
    name: "Official Site of the State of New Jersey (opens in new tab)",
  });

  await expect(updatesLink).toHaveCSS("display", "flex");
  await expect(updatesLink).toHaveCSS("align-items", "center");

  const sealContentSize = await page
    .locator(".nj-banner .nj-banner__header-seal")
    .evaluate((seal) => {
      const styles = getComputedStyle(seal);
      const bounds = seal.getBoundingClientRect();

      return {
        width:
          bounds.width -
          Number.parseFloat(styles.paddingLeft) -
          Number.parseFloat(styles.paddingRight),
        height:
          bounds.height -
          Number.parseFloat(styles.paddingTop) -
          Number.parseFloat(styles.paddingBottom),
      };
    });
  expect(sealContentSize.width).toBe(sealContentSize.height);

  const [officialSiteBounds, updatesBounds] = await Promise.all([
    officialSiteLink.boundingBox(),
    updatesLink.boundingBox(),
  ]);
  expect(officialSiteBounds).not.toBeNull();
  expect(updatesBounds).not.toBeNull();
  const officialSiteCenter = (officialSiteBounds?.y ?? 0) + (officialSiteBounds?.height ?? 0) / 2;
  const updatesCenter = (updatesBounds?.y ?? 0) + (updatesBounds?.height ?? 0) / 2;
  expect(Math.abs(officialSiteCenter - updatesCenter)).toBeLessThan(1);
});

test("has no automated accessibility violations", async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});
