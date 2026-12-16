import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { alertMessage, chipText } from "../src/utils/applicant-action";
import { projectsPage } from "./helpers/content";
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
      await expect(breadcrumb.getByRole("link", { name: projectsPage.title })).toHaveAttribute(
        "href",
        "/projects",
      );
      await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(project.name);

      await expect(page.getByRole("heading", { level: 1, name: project.name })).toBeVisible();
      await expect(
        page.getByRole("term").filter({ hasText: projectsPage.proposedByLabel }),
      ).toBeVisible();
      await expect(page.getByRole("definition").filter({ hasText: project.company })).toBeVisible();
      await expect(
        page.getByRole("term").filter({ hasText: projectsPage.locationLabel }),
      ).toBeVisible();
      await expect(
        page.getByRole("definition").filter({
          hasText: `${project.county} ${projectsPage.headers.county}`,
        }),
      ).toBeVisible();

      await expect(page.getByRole("region", { name: "Permits" }).getByRole("article")).toHaveCount(
        project.permits.length,
      );
    });

    test("does not show permits with a hidden status", async ({ page }) => {
      const shownNames = project.permits.map((permit) => permit.name);
      const cardNames = page
        .getByRole("region", { name: "Permits" })
        .getByRole("article")
        .getByRole("heading", { level: 2 });
      await expect(cardNames).toHaveText(shownNames);
    });

    test("shows DEP activity numbers on the agency line", async ({ page }) => {
      const cards = page.getByRole("region", { name: "Permits" }).getByRole("article");
      for (const [index, permit] of project.permits.entries()) {
        const card = cards.nth(index);
        const agencyLine = card.locator(".permit-card__agency");
        const label = agencyLine.locator(".usa-sr-only");
        const agencyText = permit.division
          ? `${permit.agency} · ${permit.division}`
          : permit.agency;
        if (permit.depActivityNumber) {
          await expect(agencyLine).toHaveText(
            `${agencyText} · ${projectsPage.activityNumberLabel} ${permit.depActivityNumber}`,
          );
          await expect(label).toHaveText(projectsPage.activityNumberLabel);
          await expect(card.getByRole("heading", { level: 2 })).not.toContainText(
            permit.depActivityNumber,
          );
        } else {
          await expect(label).toHaveCount(0);
          await expect(agencyLine).toHaveText(agencyText);
        }
      }
    });

    test("shows the applicant action chip only when permits are waiting", async ({ page }) => {
      const header = page.getByRole("region", { name: project.name });
      const chip = header.locator(".applicant-action-chip");
      const count = project.waitingOnApplicantCount;
      if (count === 0) {
        await expect(chip).toHaveCount(0);
      } else {
        await expect(chip).toHaveText(chipText(projectsPage.applicantAction, count));
      }
    });

    test("shows an applicant action alert on each waiting permit", async ({ page }) => {
      const copy = projectsPage.applicantAction;
      const cards = page.getByRole("region", { name: "Permits" }).getByRole("article");
      for (const [index, permit] of project.permits.entries()) {
        const card = cards.nth(index);
        const heading = card.getByRole("heading", { level: 3, name: copy.alertHeading });
        const request = permit.openRequest;
        if (!request) {
          await expect(heading).toHaveCount(0);
          continue;
        }
        await expect(heading).toBeVisible();
        await expect(
          card.getByText(alertMessage({ copy, agency: permit.agency, request })),
        ).toBeVisible();
        await expect(card.getByText(permit.status, { exact: true })).toBeVisible();
      }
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
