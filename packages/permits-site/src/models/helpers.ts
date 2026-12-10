import { getCollection } from "astro:content";
import { Project } from "./project.ts";

export const getProjects = async () =>
  (await getCollection("projects"))
    .map((entry) => new Project(entry.data))
    .sort((a, b) => a.order - b.order);
