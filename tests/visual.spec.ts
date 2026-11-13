import { expect, type Page, test } from "@playwright/test";
import { about, home } from "./helpers/content";
import { firstProject } from "./helpers/projects";

// Local-only refactor guard: screenshots render differently on macOS and the Linux CI runner.
const pages = [
  { name: "home", path: "/" },
  { name: "about", path: "/about" },
  { name: "project-list", path: "/project-details" },
  { name: "project-detail", path: firstProject.path },
];

const desktopMinWidth = 1024;

const open = async (page: Page, path: string) => {
  await page.route(/googletagmanager\.com/, (route) => route.abort());
  await page.goto(path);
};

// Wait for every visual asset before a screenshot: <img> elements, CSS background images, and fonts.
// Lazy images are loaded without scrolling: scrollIntoView also scrolls overflow-hidden frames
// (e.g. the cropped dashboard screenshot), which shifts their content between runs.
const settleAssets = async (page: Page) => {
  await page.evaluate(async () => {
    const images = Array.from(document.images);
    for (const image of images) {
      image.loading = "eager";
    }

    const backgroundURLs = new Set<string>();
    for (const element of Array.from(document.querySelectorAll("*"))) {
      for (const [, url] of getComputedStyle(element).backgroundImage.matchAll(
        /url\(["']?(.*?)["']?\)/g,
      )) {
        backgroundURLs.add(url);
      }
    }
    const backgrounds = Array.from(backgroundURLs, (url) => {
      const image = new Image();
      image.src = url;
      return image;
    });

    await Promise.all(
      [...images, ...backgrounds].map((image) => image.decode().catch(() => undefined)),
    );
    await document.fonts.ready;
  });
};

// Programmatic focus only shows :focus-visible after a keyboard interaction.
const keyboardFocus = async (page: Page, target: ReturnType<Page["locator"]>) => {
  await page.keyboard.press("Shift");
  await target.focus();
};

for (const { name, path } of pages) {
  test(`${name} matches the visual baseline`, { tag: "@visual" }, async ({ page }) => {
    await open(page, path);
    await settleAssets(page);

    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}

test("mobile nav menu open", { tag: "@visual" }, async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= desktopMinWidth, "No menu button on desktop");
  await open(page, "/");

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();

  await expect(page).toHaveScreenshot("nav-open.png");
});

test("about timeline on its last step", { tag: "@visual" }, async ({ page }) => {
  await open(page, "/about");
  const section = page.getByRole("region", { name: about.howItWorks.title });
  await settleAssets(page);

  await section.getByRole("tab").last().click();
  await expect(section.getByRole("button", { name: "Next step" })).toBeDisabled();

  await expect(section).toHaveScreenshot("timeline-last-step.png");
});

test("keyboard focus rings", { tag: "@visual" }, async ({ page }) => {
  await open(page, "/");
  const hero = page.getByRole("region", { name: home.hero.title });
  await settleAssets(page);

  await keyboardFocus(page, hero.getByRole("link", { name: home.hero.primaryCta.label }));
  await expect(hero).toHaveScreenshot("focus-hero-primary.png");

  await keyboardFocus(page, hero.getByRole("link", { name: home.hero.secondaryCta.label }));
  await expect(hero).toHaveScreenshot("focus-hero-secondary.png");

  await open(page, "/about");
  const timeline = page.getByRole("region", { name: about.howItWorks.title });
  await settleAssets(page);

  await keyboardFocus(page, timeline.getByRole("tab").first());
  await expect(timeline).toHaveScreenshot("focus-timeline-tab.png");

  await keyboardFocus(page, timeline.getByRole("button", { name: "Next step" }));
  await expect(timeline).toHaveScreenshot("focus-step-next.png");
});
