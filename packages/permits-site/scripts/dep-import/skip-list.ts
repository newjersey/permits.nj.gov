import { readFileSync } from "node:fs";
import { z } from "astro/zod";
import { depActivityNumberSchema, depProjectIdSchema } from "../../src/schemas/dep.ts";

const skipEntrySchema = z.strictObject({
  projectId: depProjectIdSchema,
  activityNumber: depActivityNumberSchema,
  reason: z.string().trim().min(1, "Explain why the importer skips this record"),
});

export type SkipEntry = z.infer<typeof skipEntrySchema>;

export const skipListSchema = z.array(skipEntrySchema).superRefine((entries, context) => {
  const seen = new Set<string>();
  entries.forEach((entry, index) => {
    const key = `${entry.projectId}:${entry.activityNumber}`;
    if (seen.has(key)) {
      context.addIssue({ code: "custom", message: `Duplicate entry for ${key}`, path: [index] });
    }
    seen.add(key);
  });
});

const defaultSkipListUrl = new URL("./skip-list.json", import.meta.url);

export const loadSkipList = (url: URL = defaultSkipListUrl): SkipEntry[] =>
  skipListSchema.parse(JSON.parse(readFileSync(url, "utf8")));

export const findSkip = ({
  skipList,
  projectId,
  activityNumber,
}: {
  skipList: SkipEntry[];
  projectId: string;
  activityNumber: string;
}): SkipEntry | undefined =>
  skipList.find(
    (entry) => entry.projectId === projectId && entry.activityNumber === activityNumber,
  );
