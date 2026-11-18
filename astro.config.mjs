// @ts-check

import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://permits.nj.gov",
  redirects: {
    "/towns": "/municipalities",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/municipalities"),
    }),
  ],
});
