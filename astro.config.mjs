// @ts-check

import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://permits.nj.gov",
  redirects: {
    "/towns": "/municipalities",
    "/project-details": "/projects",
    "/project-details/[slug]": "/projects/[slug]",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/municipalities"),
    }),
  ],
});
