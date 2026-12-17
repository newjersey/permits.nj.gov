// @ts-check

import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { SITE_URL } from "./src/utils/constants.ts";
import { hastExternalLinks } from "./src/utils/hast-external-links.ts";

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  markdown: {
    processor: satteri({
      hastPlugins: [hastExternalLinks],
    }),
  },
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
