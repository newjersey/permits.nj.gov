// @ts-check

import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

const unlistedPaths = ["/municipalities-league/"];

// https://astro.build/config
export default defineConfig({
  site: "https://permits.nj.gov",
  integrations: [
    sitemap({
      filter: (page) => !unlistedPaths.includes(new URL(page).pathname),
    }),
  ],
});
