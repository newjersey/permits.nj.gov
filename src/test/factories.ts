import type { z } from "astro/zod";
import type { permitSchema, projectSchema } from "../schemas/project";
import { toIsoDate } from "../utils/date";

export type PermitInput = z.input<typeof permitSchema>;
export type ProjectInput = z.input<typeof projectSchema>;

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
    location: "Mercer County",
    agencies: ["DEP"],
    depProjectId: `99${id}`,
    permits: [generatePermit()],
    ...overrides,
  } satisfies ProjectInput;
};
