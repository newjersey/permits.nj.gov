// Updates DEP permits in src/content/projects from a DEP permit tracker report (CSV).
//
//   pnpm import:dep <report.csv> --date YYYY-MM-DD            Apply the report and write changed
//                                                              project files.
//   pnpm import:dep <report.csv> --date YYYY-MM-DD --dry-run  Show what would change without
//                                                              writing anything.
//
// --date is the report's date. It's written to lastSeen and can't be after today (UTC).

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { parse } from "csv-parse/sync";
import type { ProjectInput } from "../../src/schemas/project.ts";
import { importReport, REQUIRED_COLUMNS, type ReportRow, validateReportDate } from "./import.ts";
import { loadSkipList } from "./skip-list.ts";

const projectsDir = new URL("../../src/content/projects/", import.meta.url);

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "dry-run": { type: "boolean", default: false },
    date: { type: "string" },
  },
});
const [reportPath] = positionals;
if (!reportPath || !values.date) {
  console.error("Usage: pnpm import:dep <report.csv> --date YYYY-MM-DD [--dry-run]");
  process.exit(1);
}

let seenOn: string;
try {
  seenOn = validateReportDate({ value: values.date, today: new Date() });
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

const rows: ReportRow[] = parse(readFileSync(reportPath, "utf8"), {
  bom: true,
  // DEP's export starts with a blank row, so the header is on line 2.
  from_line: 2,
  trim: true,
  columns: (header: string[]) => {
    const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
    if (missing.length > 0) throw new Error(`The report is missing columns: ${missing.join(", ")}`);
    return header;
  },
});

const projects = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({
    file,
    project: JSON.parse(readFileSync(new URL(file, projectsDir), "utf8")) as ProjectInput,
  }));

const result = importReport({ rows, projects, skipList: loadSkipList(), seenOn });

const print = (title: string, lines: string[]) => {
  if (lines.length > 0) console.log(`\n${title} (${lines.length})\n  ${lines.join("\n  ")}`);
};
console.log(`DEP import: ${reportPath}`);
print("✅ Changed permits", result.changes);
print("➕ Added permits", result.added);
print("⚠️ Not matched to a site permit", result.unmatched);
print("👀 Needs review", result.review);
print("⏩ Skipped", result.skipped);
print("🕵️ Not in this report", result.notSeen);
print(`📅 Seen in this report on ${result.seenOn}`, result.seen);

if (values["dry-run"]) {
  console.log(`\nDry run: ${result.updated.length} project files would change.`);
} else if (result.updated.length > 0) {
  const paths = result.updated.map(({ file }) => fileURLToPath(new URL(file, projectsDir)));
  result.updated.forEach(({ project }, index) => {
    writeFileSync(paths[index], `${JSON.stringify(project, null, 2)}\n`);
  });
  execFileSync("pnpm", ["exec", "biome", "format", "--write", ...paths], { stdio: "ignore" });
  console.log(`\nUpdated ${paths.length} project files.`);
} else {
  console.log("\nNo changes.");
}
