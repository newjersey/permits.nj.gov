import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const rows = "#project-list-table tbody tr";

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.goto("/project-details");
});

test("renders one row per pilot project in data order", async ({ page }) => {
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumbs" });
  await expect(breadcrumb.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("2026 Pilot Projects");
  await expect(page.getByRole("heading", { level: 1, name: "2026 Pilot Projects" })).toBeVisible();

  await expect(page.locator(rows)).toHaveCount(10);
  await expect(page.locator(`${rows} .project-list__link`).first()).toHaveText(
    "McDowell Sand Mine Redevelopment",
  );
  await expect(page.locator(`${rows} .project-list__link`).last()).toHaveText(
    "White Rock at Jacksonville",
  );

  const firstRow = page.locator(rows).first();
  await expect(firstRow).toContainText("Active Acquisitions");
  await expect(firstRow).toContainText("Housing");
  // The County column header is hidden on mobile, so each value carries the label instead.
  const showsCountySuffix = (page.viewportSize()?.width ?? 0) < 640;
  await expect(firstRow.locator(".project-list__county")).toHaveText(
    showsCountySuffix ? "Monmouth County" : "Monmouth",
    { useInnerText: true },
  );

  await expect(page.locator("#project-list")).not.toContainText("Approved");
  await expect(page.locator("#project-list")).not.toContainText("In Review");
  await expect(page.getByRole("link", { name: "Return to top" })).toHaveCount(0);
});

test("each project link opens its project page", async ({ page }) => {
  const links = page.locator(`${rows} .project-list__link`);
  const targets = await links.evaluateAll((elements) =>
    elements.map((element) => ({
      name: element.textContent?.trim() ?? "",
      href: element.getAttribute("href") ?? "",
    })),
  );

  for (const { name, href } of targets) {
    const response = await page.request.get(href);
    expect(response.ok(), href).toBe(true);
    expect(await response.text()).toContain(name);
  }
});

test("clicking anywhere in a row opens the project page", async ({ page }) => {
  const county = await page.locator(`${rows} .project-list__county`).nth(1).boundingBox();
  expect(county).not.toBeNull();
  await page.mouse.click((county?.x ?? 0) + 5, (county?.y ?? 0) + 5);
  await expect(page).toHaveURL(/\/project-details\/heritage-minerals\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Heritage Minerals" })).toBeVisible();
});

test("keeps the project list within the viewport", async ({ page }) => {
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
