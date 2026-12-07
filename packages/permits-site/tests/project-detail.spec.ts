import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { isShown } from "../src/utils/permits";
import { projectDetailsPage } from "./helpers/content";
import { projects } from "./helpers/projects";

test("there is at least one project to test", () => {
  expect(projects.length).toBeGreaterThan(0);
});

for (const project of projects) {
  test.describe(project.name, () => {
    test.beforeEach(async ({ page }) => {
      await page.route(/googletagmanager\.com/, (route) => route.abort());
      await page.goto(project.path);
    });

    test("renders the project header, facts, and permits", async ({ page }) => {
      const breadcrumb = page.getByRole("navigation", { name: "Breadcrumbs" });
      await expect(breadcrumb.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
      await expect(
        breadcrumb.getByRole("link", { name: projectDetailsPage.title }),
      ).toHaveAttribute("href", "/project-details");
      await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(project.name);

      await expect(page.getByRole("heading", { level: 1, name: project.name })).toBeVisible();
      await expect(
        page.getByRole("term").filter({ hasText: projectDetailsPage.proposedByLabel }),
      ).toBeVisible();
      await expect(page.getByRole("definition").filter({ hasText: project.company })).toBeVisible();
      await expect(
        page.getByRole("term").filter({ hasText: projectDetailsPage.locationLabel }),
      ).toBeVisible();
      await expect(
        page.getByRole("definition").filter({ hasText: project.location }),
      ).toBeVisible();

      await expect(page.getByRole("region", { name: "Permits" }).getByRole("article")).toHaveCount(
        project.permits.filter(isShown).length,
      );
    });

    test("does not show permits with a hidden status", async ({ page }) => {
      const shownNames = project.permits.filter(isShown).map((permit) => permit.name);
      const cardNames = page
        .getByRole("region", { name: "Permits" })
        .getByRole("article")
        .getByRole("heading", { level: 2 });
      await expect(cardNames).toHaveText(shownNames);
    });

    test("keeps the project page within the viewport", async ({ page }) => {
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
  });
}
