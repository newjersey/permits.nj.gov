// Keeps the same day in every time zone, e.g. 2026-11-18 → "Nov 18, 2026".
const displayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (date: Date) => displayFormat.format(date);

// For <time datetime>, e.g. "2026-11-18".
export const toIsoDate = (date: Date) => date.toISOString().slice(0, 10);
