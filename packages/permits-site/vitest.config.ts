/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

// Uses Astro's Vite config, so tests resolve imports the same way the site does.
export default getViteConfig({
  test: {
    // Unit tests sit next to the code they cover. tests/ holds the Playwright suite.
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
  },
});
