const pad = (value: number) => String(value).padStart(2, "0");

// Local calendar date as YYYY-MM-DD.
export function toDateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Parses YYYY-MM-DD as a local date. Returns null if it is not a real date.
export function fromDateValue(value?: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toDateValue(date) === value ? date : null;
}

// A due date is 280 days (40 weeks) after the first day of the last period.
export function calculateDueDate(lastPeriod: string) {
  const date = fromDateValue(lastPeriod);
  if (!date) return "";
  date.setDate(date.getDate() + 280);
  return toDateValue(date);
}
