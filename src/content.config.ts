import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const governmentHeader = defineCollection({
  loader: glob({ base: "./src/content/components", pattern: "government-header.json" }),
  schema: z.object({
    officialSiteLabel: z.string().min(1),
    officialSiteHref: z.url(),
    governorLine: z.string().min(1),
    updates: linkSchema,
    brand: z.string().min(1),
    governorName: z.string().min(1),
  }),
});

const siteNav = defineCollection({
  loader: glob({ base: "./src/content/components", pattern: "site-nav.json" }),
  schema: z.object({
    state: z.string().min(1),
    appName: z.string().min(1),
    nav: z.array(linkSchema).min(1),
  }),
});

const pages = defineCollection({
  loader: glob({ base: "./src/content/pages", pattern: "**/*.json" }),
  schema: ({ image }) =>
    z.object({
      metadata: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
      }),
      hero: z.object({
        title: z.string().min(1),
        paragraphs: z.array(z.string().min(1)).min(1),
        primaryCta: linkSchema,
        secondaryCta: linkSchema,
      }),
      features: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        cards: z
          .array(
            z.object({
              title: z.string().min(1),
              description: z.string().min(1),
              image: image(),
              imageAlt: z.string(),
            }),
          )
          .min(1),
        callout: z.object({
          text: z.string().min(1),
          cta: linkSchema,
        }),
      }),
      dashboardAtWork: z.object({
        title: z.string().min(1),
        paragraphs: z.array(z.string().min(1)).min(1),
        image: image(),
        backgroundImage: image(),
        imageAlt: z.string().min(1),
        caption: z.string().min(1),
        cta: linkSchema,
      }),
      updates: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        cta: linkSchema,
      }),
      news: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        learnMoreLabel: z.string().min(1),
      }),
      footer: z.object({
        siteName: z.string().min(1),
        siteDescription: z.string().min(1),
        links: z.array(linkSchema).min(1),
        moreInfo: z.string().min(1),
        visit: linkSchema,
        disclaimer: z.string().min(1),
      }),
    }),
});

const permitStatusSchema = z.enum([
  "Approved",
  "Rejected",
  "In Review",
  "On Hold",
  "Pre-Application",
]);

const permitStepSchema = z.object({
  name: z.string().min(1),
  completedDate: z.string().optional(),
  startedDate: z.string().optional(),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.json" }),
  schema: z.object({
    order: z.number().int().positive(),
    company: z.string().min(1),
    name: z.string().min(1),
    type: z.string().min(1),
    category: z.enum(["Housing", "Energy", "Commercial"]),
    location: z.string().min(1),
    agencies: z.array(z.enum(["DEP", "DOT", "DCA"])).min(1),
    permits: z
      .array(
        z.object({
          name: z.string().min(1),
          agency: z.enum(["DEP", "DOT", "DCA"]),
          division: z.string().optional(),
          status: permitStatusSchema,
          steps: z.array(permitStepSchema).optional(),
        }),
      )
      .min(1),
  }),
});

const projectDetailsPage = defineCollection({
  loader: glob({ base: "./src/content/project-details", pattern: "*.json" }),
  schema: z.object({
    metadata: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
    }),
    title: z.string().min(1),
    description: z.string().min(1),
    headers: z.object({
      project: z.string().min(1),
      type: z.string().min(1),
      county: z.string().min(1),
    }),
    proposedByLabel: z.string().min(1),
    locationLabel: z.string().min(1),
  }),
});

const news = defineCollection({
  loader: glob({ base: "./src/content/news", pattern: "**/*.json" }),
  schema: z.object({
    order: z.number().int().positive(),
    label: z.string().min(1),
    title: z.string().min(1),
    href: z.string().min(1),
  }),
});

const faqs = defineCollection({
  loader: glob({ base: "./src/content/faqs", pattern: "**/*.md" }),
  schema: z.object({
    order: z.number().int().positive(),
    question: z.string().min(1),
  }),
});

export const collections = {
  governmentHeader,
  siteNav,
  pages,
  projects,
  news,
  faqs,
  projectDetailsPage,
};
