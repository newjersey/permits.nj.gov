import { expect, test } from "@playwright/test";
import { projects } from "./helpers/projects";

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
});

test("redirects the old projects list URL to /projects", async ({ page }) => {
  await page.goto("/project-details");
  await page.waitForURL("/projects");
});

for (const project of projects) {
  test(`redirects the old ${project.name} URL to ${project.path}`, async ({ page }) => {
    await page.goto(project.path.replace(/^\/projects\//, "/project-details/"));
    await page.waitForURL(project.path);
    await expect(page.getByRole("heading", { level: 1, name: project.name })).toBeVisible();
  });
}
