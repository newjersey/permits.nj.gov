// @ts-check

import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import { hastExternalLinks } from "./src/utils/hast-external-links.ts";

// https://astro.build/config
export default defineConfig({
  site: "https://permits.nj.gov",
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
