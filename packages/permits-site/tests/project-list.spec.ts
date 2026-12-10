import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { projectDetailsPage } from "./helpers/content";
import { firstProject, projects } from "./helpers/projects";

// Project rows are the ones with a row header (the project name). This also skips the column-header
// row, which is hidden on mobile.
const projectRows = (page: Page) =>
  page
    .getByRole("table")
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader") });

// Cells after the row header, in column order: Type, County, then the decorative chevron.
const countyCell = (row: ReturnType<typeof projectRows>) => row.getByRole("cell").nth(1);

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.goto("/project-details");
});

test("renders one row per project in data order", async ({ page }) => {
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumbs" });
  await expect(breadcrumb.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(projectDetailsPage.title);
  await expect(
    page.getByRole("heading", { level: 1, name: projectDetailsPage.title }),
  ).toBeVisible();

  const rows = projectRows(page);
  await expect(rows).toHaveCount(projects.length);
  await expect(rows.getByRole("link")).toHaveText(projects.map((project) => project.name));

  const { county } = firstProject;
  const firstRow = rows.first();
  await expect(firstRow.getByRole("rowheader")).toContainText(firstProject.company);
  await expect(firstRow.getByRole("cell").first()).toContainText(firstProject.category);
  // The County column header is hidden on mobile, so each value carries the label instead.
  const showsCountySuffix = (page.viewportSize()?.width ?? 0) < 640;
  await expect(countyCell(firstRow)).toHaveText(
    showsCountySuffix ? `${county} ${projectDetailsPage.headers.county}` : county,
    {
      useInnerText: true,
    },
  );

  const list = page.getByRole("region", { name: projectDetailsPage.title });
  await expect(list).not.toContainText("Approved");
  await expect(list).not.toContainText("In Review");
  await expect(page.getByRole("link", { name: "Return to top" })).toHaveCount(0);
});

test("each project link opens its project page", async ({ page }) => {
  const links = projectRows(page).getByRole("link");
  await expect(links).toHaveCount(projects.length);

  for (const [index, project] of projects.entries()) {
    const href = await links.nth(index).getAttribute("href");
    expect(href).toBe(project.path);

    const response = await page.request.get(project.path);
    expect(response.ok(), project.path).toBe(true);
    expect(await response.text()).toContain(project.name);
  }
});

test("clicking anywhere in a row opens the project page", async ({ page }) => {
  // The project link's stretched ::after overlay covers the whole row, so it intercepts this click.
  // `force` skips Playwright's "is this element on top?" check so the click lands like a user's would.
  await countyCell(projectRows(page).first()).click({ position: { x: 5, y: 5 }, force: true });
  await expect(page).toHaveURL(new RegExp(`${firstProject.path}/?$`));
  await expect(page.getByRole("heading", { level: 1, name: firstProject.name })).toBeVisible();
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
