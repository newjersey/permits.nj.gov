import { readdirSync, readFileSync } from "node:fs";
import type { ApplicantActionCopy } from "../../src/schemas/projects-page";

const contentDir = new URL("../../src/content/", import.meta.url);

// Reads a content entry from src/content so tests follow copy changes instead of duplicating them.
export const readContent = <T>(path: string): T =>
  JSON.parse(readFileSync(new URL(path, contentDir), "utf8")) as T;

// Reads every JSON entry in a content collection directory, sorted by file name.
export const readCollection = <T>(dir: string): T[] =>
  readdirSync(new URL(`${dir}/`, contentDir))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => readContent<T>(`${dir}/${file}`));

export const home = readContent<{
  hero: { title: string; primaryCta: { label: string }; secondaryCta: { label: string } };
  features: { cards: unknown[] };
  dashboardAtWork: { title: string };
  updates: { title: string };
}>("pages/home.json");

export const about = readContent<{
  hero: { title: string };
  why: { title: string; eo5Paragraph: { linkLabel: string }; goalsTitle: string; goals: unknown[] };
  howItWorks: { title: string; steps: { title: string }[] };
  howAdded: { title: string };
  comingNext: { title: string; items: unknown[] };
  updates: { title: string };
}>("about/page.json");

export const projectsPage = readContent<{
  title: string;
  proposedByLabel: string;
  locationLabel: string;
  activityNumberLabel: string;
  headers: { county: string };
  applicantAction: ApplicantActionCopy;
}>("projects-page/page.json");

export const siteFooter = readContent<{ siteName: string }>("components/site-footer.json");

export const news = readCollection<unknown>("news");
