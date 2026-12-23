const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// The calendar date in India (YYYY-MM-DD) for a moment in time.
export function istDate(date) {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

// First and last millisecond of an IST calendar date.
export function istDayRange(ymd) {
  const start = new Date(`${ymd}T00:00:00.000+05:30`);
  const end = new Date(start.getTime() + DAY_MS - 1);
  return { start, end };
}
