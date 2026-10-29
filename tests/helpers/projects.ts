import { readdirSync, readFileSync } from "node:fs";
import { slugify } from "../../src/utils/slugify";

export interface ProjectFixture {
  order: number;
  name: string;
  company: string;
  location: string;
  category: string;
  permits: unknown[];
  path: string;
}

const projectsDir = new URL("../../src/content/projects/", import.meta.url);

export const projects: ProjectFixture[] = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => {
    const data = JSON.parse(readFileSync(new URL(file, projectsDir), "utf8"));
    return { ...data, path: `/project-details/${slugify(data.name)}` };
  })
  .sort((a, b) => a.order - b.order);

export const firstProject = projects[0];
