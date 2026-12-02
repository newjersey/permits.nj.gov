import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const feedbackApi = /innovation\.nj\.gov/;

// The widget only renders in a build with PUBLIC_FEEDBACK_WIDGET_MODE=mock, which CI sets and checks.
test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  // Safety net: if the mock breaks, nothing reaches the real feedback API.
  await page.route(feedbackApi, (route) => route.abort());
  await page.goto("/");

  test.skip(
    (await page.locator("feedback-widget").count()) === 0,
    "Feedback widget is off. Run `PUBLIC_FEEDBACK_WIDGET_MODE=mock pnpm build` to test it.",
  );
});

test("renders the feedback widget in the footer without submitting feedback", async ({ page }) => {
  // Registered after the beforeEach route, so Playwright runs this handler first.
  const feedbackRequests: string[] = [];
  await page.route(feedbackApi, (route) => {
    feedbackRequests.push(route.request().url());
    return route.abort();
  });

  const region = page.getByRole("contentinfo").getByRole("region", { name: "Page feedback" });
  await region.scrollIntoViewIfNeeded();
  await region.getByRole("button", { name: "Yes" }).click();

  await expect(region.getByRole("textbox")).toBeVisible();
  expect(feedbackRequests).toEqual([]);
});

test("feedback widget skips the comment disclaimer and email step", async ({ page }) => {
  const region = page.getByRole("contentinfo").getByRole("region", { name: "Page feedback" });
  await region.scrollIntoViewIfNeeded();
  await region.getByRole("button", { name: "Yes" }).click();

  await expect(region.getByRole("textbox")).toBeVisible();
  await expect(region.getByRole("link", { name: "contact us" })).toHaveCount(0);

  await region.getByRole("textbox").fill("Test comment");
  await region.getByRole("button", { name: "Send feedback" }).click();

  // The widget also keeps a hidden copy of this message in its email form.
  await expect(
    region.getByText("Thanks for sharing your thoughts!").filter({ visible: true }),
  ).toBeVisible();
  await expect(region.getByRole("textbox", { name: "Email address" })).toHaveCount(0);
});

test("feedback widget has no detectable WCAG 2.1 A or AA violations", async ({ page }) => {
  await expect(page.locator("feedback-widget").getByRole("button", { name: "Yes" })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .include("feedback-widget")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});
