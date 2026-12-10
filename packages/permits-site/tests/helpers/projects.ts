import { Project } from "../../src/models/project";
import type { ProjectInput } from "../../src/schemas/project";
import { readCollection } from "./content";

// TODO: Create actual test data
export const projects: Project[] = readCollection<ProjectInput>("projects")
  .map((data) => new Project(data))
  .sort((a, b) => a.order - b.order);

export const firstProject = projects[0];
