import { expect, test } from "@playwright/test";

test("redirects unknown paths to the home page", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await page.waitForURL("/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Permits from 3 state agencies, all in one place",
    }),
  ).toBeVisible();
});
