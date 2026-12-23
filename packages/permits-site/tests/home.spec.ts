import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { home, news, siteFooter } from "./helpers/content";

// Matches PAGE_SIZE in NewsSection.astro.
const newsPageSize = 4;

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.goto("/");
});

test("renders the complete home page", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1, name: home.hero.title })).toBeVisible();

  await expect(page.locator(".feature-card")).toHaveCount(home.features.cards.length);
  await expect(
    page.getByRole("heading", { level: 2, name: home.dashboardAtWork.title }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: home.updates.title })).toBeVisible();
  await expect(page.locator(".news-card")).toHaveCount(news.length);
  await expect(page.getByRole("navigation", { name: "News pagination" })).toHaveCount(
    news.length > newsPageSize ? 1 : 0,
  );
  await expect(page.getByRole("contentinfo")).toContainText(siteFooter.siteName);

  const constrainedFullWidthProse = await page
    .locator(".usa-prose.width-full, .usa-prose.width-full :is(p, li)")
    .evaluateAll((elements) =>
      elements
        .filter((element) => getComputedStyle(element).maxWidth !== "none")
        .map((element) => element.textContent?.trim().slice(0, 80)),
    );
  expect(constrainedFullWidthProse).toEqual([]);

  const images = page.locator("img").filter({ visible: true });
  for (let index = 0; index < (await images.count()); index += 1) {
    const image = images.nth(index);
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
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

test("has the right banner navigation links which behave as same-tab links", async ({ page }) => {
  const bannerLinks = page.locator(".nj-banner a");
  await expect(bannerLinks).toHaveCount(4);

  const bannerLinkTexts = await bannerLinks.evaluateAll((links) =>
    links.map((link) => link.textContent),
  );
  expect(bannerLinkTexts[0]).toBe("Official Site of the State of New Jersey");
  expect(bannerLinkTexts[1]).toMatch(/^Governor/);
  expect(bannerLinkTexts[2]).toMatch(/^Lt\. Governor/);
  expect(bannerLinkTexts[3]).toBe("Get Updates");

  const bannerLinksWithBlankTarget = await bannerLinks.evaluateAll((links) =>
    links
      .filter((link) => link.getAttribute("target") === "_blank")
      .map((link) => link.getAttribute("href")),
  );
  expect(bannerLinksWithBlankTarget).toHaveLength(0);

  const bannerLinksWithRel = await bannerLinks.evaluateAll((links) =>
    links.filter((link) => link.getAttribute("rel")).map((link) => link.getAttribute("href")),
  );
  expect(bannerLinksWithRel).toHaveLength(0);
});

test("expands and collapses the here's how you know banner", async ({ page }) => {
  const toggle = page.getByRole("button", { name: "Here’s how you know" });
  const content = page.locator("#gov-banner");

  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(content).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(content).toBeVisible();
  await expect(content).toContainText("Official websites use .nj.gov");

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(content).toBeHidden();
});

test("opens and closes the mobile navigation menu", async ({ page }) => {
  const menuButton = page.getByRole("button", { name: "Open navigation menu" });
  test.skip(!(await menuButton.isVisible()), "No menu button on desktop");

  const nav = page.locator("#site-nav-primary");
  const closeButton = page.getByRole("button", { name: "Close navigation" });

  await menuButton.click();
  await expect(nav).toHaveClass(/is-visible/);
  await expect(closeButton).toBeFocused();

  await closeButton.click();
  await expect(nav).not.toHaveClass(/is-visible/);
  await expect(menuButton).toBeFocused();

  await menuButton.click();
  await page.keyboard.press("Escape");
  await expect(nav).not.toHaveClass(/is-visible/);
  await expect(menuButton).toBeFocused();
});

test("has no automated accessibility violations", async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});
