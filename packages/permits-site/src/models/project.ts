import type { ProjectInput } from "../schemas/project.ts";
import { slugify } from "../utils/slugify.ts";
import { Permit } from "./permit.ts";

export class Project {
  order: number;
  company: string;
  name: string;
  type: string;
  category: ProjectInput["category"];
  county: string;
  agencies: ProjectInput["agencies"];
  depProjectId?: string;
  // Every permit, including hidden ones. Use `permits` for what the site shows.
  #permits: Permit[];

  constructor(data: ProjectInput) {
    this.order = data.order;
    this.company = data.company;
    this.name = data.name;
    this.type = data.type;
    this.category = data.category;
    this.county = data.county;
    this.agencies = data.agencies;
    this.depProjectId = data.depProjectId;
    this.#permits = data.permits.map((permit) => new Permit(permit));
  }

  get slug() {
    return slugify(this.name);
  }

  get path() {
    return `/projects/${this.slug}`;
  }

  get permits() {
    return this.#permits.filter((permit) => permit.isVisible);
  }

  get waitingOnApplicantCount() {
    return this.permits.filter((permit) => permit.openRequest).length;
  }

  toJSON(): ProjectInput {
    return {
      order: this.order,
      company: this.company,
      name: this.name,
      type: this.type,
      category: this.category,
      county: this.county,
      agencies: this.agencies,
      ...(this.depProjectId !== undefined && { depProjectId: this.depProjectId }),
      permits: this.#permits.map((permit) => permit.toJSON()),
    };
  }
}
