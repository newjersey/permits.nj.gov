import type { ReportRow } from "../../scripts/dep-import/import.ts";
import { Permit } from "../models/permit.ts";
import { Project } from "../models/project.ts";
import type { PermitInput, ProjectInput } from "../schemas/project.ts";
import { toIsoDate } from "../utils/date.ts";

const randomInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

const randomDigits = (length: number) =>
  String(randomInt(0, 10 ** length - 1)).padStart(length, "0");

// Longest gap between a permit's application and the start of its technical review.
const MAX_REVIEW_DELAY_DAYS = 120;
const DAY_MS = 24 * 60 * 60 * 1000;

// A day from today up to about 10 years out.
const randomFutureTime = () => Date.now() + randomInt(0, 3650) * DAY_MS;

export const generatePermit = (overrides: Partial<PermitInput> = {}) => {
  const applied = randomFutureTime();
  const reviewStarted = applied + randomInt(0, MAX_REVIEW_DELAY_DAYS) * DAY_MS;
  return {
    name: `Test Permit ${randomDigits(4)}`,
    agency: "DEP",
    division: "Watershed & Land Management",
    depActivityNumber: `TST${randomDigits(6)}`,
    status: "In Review",
    steps: [
      { name: "Application", completedDate: toIsoDate(new Date(applied)) },
      { name: "Technical Review", startedDate: toIsoDate(new Date(reviewStarted)) },
      { name: "Final Decision" },
    ],
    lastSeen: null,
    ...overrides,
  } satisfies PermitInput;
};

export const generateProject = (overrides: Partial<ProjectInput> = {}) => {
  const id = randomDigits(6);
  return {
    order: randomInt(1, 1000),
    company: `Test Company ${id}`,
    name: `Test Project ${id}`,
    type: "Mixed Use Residential Redevelopment",
    category: "Housing",
    county: "Mercer",
    agencies: ["DEP"],
    depProjectId: `99${id}`,
    permits: [generatePermit()],
    ...overrides,
  } satisfies ProjectInput;
};

export const buildPermit = (overrides: Partial<PermitInput> = {}) =>
  new Permit(generatePermit(overrides));

export const buildProject = (overrides: Partial<ProjectInput> = {}) =>
  new Project(generateProject(overrides));

// A row of DEP's permit tracker report, keyed by column header, with M/D/YYYY dates like the
// export. No final decision by default.
export const generateReportRow = (overrides: ReportRow = {}): ReportRow => {
  const applied = new Date(randomFutureTime());
  return {
    "Project ID": `99${randomDigits(6)}`,
    "Project Activity Number": `TST${randomDigits(6)}`,
    "Project Activity Type": "Land Use Authorization",
    "Final Decision Status": "",
    "Application Received": `${applied.getUTCMonth() + 1}/${applied.getUTCDate()}/${applied.getUTCFullYear()}`,
    ...overrides,
  };
};
