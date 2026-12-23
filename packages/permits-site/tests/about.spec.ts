import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { about, siteFooter } from "./helpers/content";

const { steps } = about.howItWorks;

const tabs = (page: Page) =>
  page.getByRole("tablist", { name: about.howItWorks.title }).getByRole("tab");

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.goto("/about");
});

test("renders every section of the about page", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1, name: about.hero.title })).toBeVisible();

  const why = page.getByRole("region", { name: about.why.title });
  await expect(why.getByRole("link", { name: about.why.eo5Paragraph.linkLabel })).toBeVisible();
  await expect(
    why.getByRole("list", { name: about.why.goalsTitle }).getByRole("listitem"),
  ).toHaveCount(about.why.goals.length);

  await expect(page.getByRole("region", { name: about.howItWorks.title })).toBeVisible();
  await expect(tabs(page)).toHaveCount(steps.length);

  const howAdded = page.getByRole("region", { name: about.howAdded.title });
  await expect(howAdded.getByRole("link")).toHaveCount(1);

  const comingNext = page.getByRole("region", { name: about.comingNext.title });
  await expect(comingNext.getByRole("listitem")).toHaveCount(about.comingNext.items.length);

  await expect(page.getByRole("region", { name: about.updates.title })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toContainText(siteFooter.siteName);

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
  const failedImages = await images.evaluateAll((elements) =>
    elements
      .filter((image) => !(image instanceof HTMLImageElement) || image.naturalWidth === 0)
      .map((image) => image.getAttribute("src")),
  );
  expect(failedImages).toEqual([]);
});

test("timeline tabs switch the visible step", async ({ page }) => {
  const stepTabs = tabs(page);
  const panels = page.getByRole("tabpanel");

  await expect(stepTabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(panels).toHaveCount(1);
  await expect(panels).toContainText(steps[0].title);

  await stepTabs.nth(2).click();
  await expect(stepTabs.nth(2)).toHaveAttribute("aria-selected", "true");
  await expect(stepTabs.first()).toHaveAttribute("aria-selected", "false");
  await expect(panels).toHaveCount(1);
  await expect(panels).toContainText(steps[2].title);

  await page.keyboard.press("ArrowRight");
  await expect(stepTabs.nth(3)).toBeFocused();
  await expect(stepTabs.nth(3)).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("ArrowLeft");
  await expect(stepTabs.nth(2)).toBeFocused();
  await expect(stepTabs.nth(2)).toHaveAttribute("aria-selected", "true");
});

test("previous and next buttons move between steps and stop at the ends", async ({ page }) => {
  const stepTabs = tabs(page);
  const previous = page.getByRole("button", { name: "Previous step" });
  const next = page.getByRole("button", { name: "Next step" });

  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();

  await next.click();
  await expect(stepTabs.nth(1)).toHaveAttribute("aria-selected", "true");

  await previous.click();
  await expect(stepTabs.first()).toHaveAttribute("aria-selected", "true");

  await stepTabs.last().click();
  await expect(page.getByRole("button", { name: "Next step" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Previous step" })).toBeEnabled();
});

test("timeline stacks vertically on small screens", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 1024, "Horizontal timeline on desktop");

  const positions = await tabs(page).evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect()),
  );
  const lefts = new Set(positions.map((rect) => Math.round(rect.left)));
  expect(lefts.size).toBe(1);
  for (let index = 1; index < positions.length; index += 1) {
    expect(positions[index].top).toBeGreaterThan(positions[index - 1].top);
  }
});

test("keeps the about page within the viewport", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("has no automated accessibility violations", async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});
