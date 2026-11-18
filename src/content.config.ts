import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { withMarkdownBodies } from "./utils/markdown";

const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const siteFooter = defineCollection({
  loader: glob({ base: "./src/content/components", pattern: "site-footer.json" }),
  schema: z.object({
    siteName: z.string().min(1),
    siteDescription: z.string().min(1),
    links: z.array(linkSchema).min(1),
    moreInfo: z.string().min(1),
    visit: linkSchema,
    disclaimer: z.string().min(1),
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

const aboutPage = defineCollection({
  loader: glob({ base: "./src/content/about", pattern: "page.json" }),
  schema: z.object({
    metadata: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
    }),
    hero: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
    }),
    why: z.object({
      title: z.string().min(1),
      eo5Paragraph: z.object({
        before: z.string().min(1),
        linkLabel: z.string().min(1),
        linkHref: z.string().min(1),
        after: z.string().min(1),
      }),
      paragraph: z.string().min(1),
      goalsTitle: z.string().min(1),
      goals: z.array(z.string().min(1)).min(1),
    }),
    howItWorks: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
      steps: z
        .array(
          z.object({
            title: z.string().min(1),
            body: z.string().min(1),
          }),
        )
        .min(1),
      disclaimer: z.string().min(1),
    }),
    howAdded: z.object({
      title: z.string().min(1),
      paragraphs: z.array(z.string().min(1)).min(1),
      cta: linkSchema,
    }),
    comingNext: z.object({
      title: z.string().min(1),
      intro: z.string().min(1),
      items: z
        .array(
          z.object({
            title: z.string().min(1),
            body: z.string().min(1),
            icon: z.string().min(1),
          }),
        )
        .min(1),
    }),
    updates: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
      cta: linkSchema,
    }),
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
        body: z.array(z.string().min(1)).min(1),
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
        body: z.string().min(1),
        cta: linkSchema,
      }),
      news: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        learnMoreLabel: z.string().min(1),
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

// Calendar days written as YYYY-MM-DD in content, parsed to a Date at midnight UTC.
const contentDateSchema = z.iso.date().pipe(z.coerce.date());

const permitStepSchema = z.object({
  name: z.string().min(1),
  completedDate: contentDateSchema.optional(),
  startedDate: contentDateSchema.optional(),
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

const municipalities = defineCollection({
  loader: withMarkdownBodies(glob({ base: "./src/content/municipalities", pattern: "page.json" })),
  schema: z.object({
    metadata: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
    }),
    hero: z.object({
      title: z.string().min(1),
      body: z.array(z.string().min(1)).min(1),
      primaryCta: linkSchema,
    }),
    aboutYourExperience: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
    }),
    readyToHelp: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
      cta: linkSchema,
      disclaimer: z.string().min(1),
    }),
    learnTogether: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
      cards: z
        .array(
          z.object({
            title: z.string().min(1),
            body: z.string().min(1),
          }),
        )
        .min(1),
    }),
    benefits: z.object({
      title: z.string().min(1),
      cards: z
        .array(
          z.object({
            title: z.string().min(1),
            body: z.string().min(1),
          }),
        )
        .min(1),
    }),
    whatToExpect: z.object({
      title: z.string().min(1),
      steps: z
        .array(
          z.object({
            title: z.string().min(1),
            body: z.string().min(1),
          }),
        )
        .min(1),
    }),
    signUp: z.object({
      title: z.string().min(1),
      body: z.string().min(1),
      cta: linkSchema,
      disclaimer: z.string().min(1),
    }),
  }),
});

export const collections = {
  aboutPage,
  faqs,
  municipalities,
  news,
  pages,
  projectDetailsPage,
  projects,
  siteFooter,
  siteNav,
};
