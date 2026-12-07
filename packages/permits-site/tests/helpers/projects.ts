import type { PermitStatus } from "../../src/utils/permits";
import { slugify } from "../../src/utils/slugify";
import { readCollection } from "./content";

export interface ProjectFixture {
  order: number;
  name: string;
  company: string;
  location: string;
  category: string;
  permits: { name: string; status: PermitStatus }[];
  path: string;
}

// TODO: Create actual test data
export const projects: ProjectFixture[] = readCollection<Omit<ProjectFixture, "path">>("projects")
  .map((data) => ({ ...data, path: `/project-details/${slugify(data.name)}` }))
  .sort((a, b) => a.order - b.order);

export const firstProject = projects[0];
