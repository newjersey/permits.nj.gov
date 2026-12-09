import { expect, test } from "@playwright/test";
import { home } from "./helpers/content";

test("redirects unknown paths to the home page", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await page.waitForURL("/");
  await expect(page.getByRole("heading", { level: 1, name: home.hero.title })).toBeVisible();
});
