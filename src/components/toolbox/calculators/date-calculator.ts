import { field, type Calculator } from "./measurement.ts";
import { date, day, weekday } from "./calendar.ts";

const asDate = (n: number) => new Date(n * 86400000);
function isoWeek(n: number) {
  const thursday = n + 3 - ((weekday(n) + 6) % 7);
  const year = asDate(thursday).getUTCFullYear();
  return { year, week: 1 + Math.floor((thursday - day(year, 1, 1)) / 7) };
}

function calendarSpan(start: number, end: number) {
  const a = asDate(start),
    b = asDate(end);
  const year = a.getUTCFullYear(),
    month = a.getUTCMonth() + 1;
  let months = (b.getUTCFullYear() - year) * 12 + b.getUTCMonth() + 1 - month;
  const anniversary = (n: number) =>
    Math.min(day(year, month + n, a.getUTCDate()), day(year, month + n + 1, 0));
  if (anniversary(months) > end) months--;
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: end - anniversary(months),
  };
}

export default {
  prompt: "How many calendar days separate two dates?",
  hint: "Choose a date range or shift the start date. Weekends and holidays count.",
  core: 5,
  fields: [
    field("mode", "Task", 1, "", {
      choices: [
        [1, "Days between dates"],
        [2, "Add days"],
        [3, "Subtract days"],
      ],
    }),
    date("start", "Start date", day(2026, 1, 1)),
    date("end", "End date", day(2026, 4, 1), (v) => v.mode === 1),
    field("inclusive", "Count through", 0, "", {
      zero: true,
      choices: [
        [0, "Exclude end date"],
        [1, "Include end date"],
      ],
      visible: (v) => v.mode === 1,
    }),
    field("offset", "Days to shift", 90, "days", {
      zero: true,
      integer: true,
      visible: (v) => v.mode !== 1,
    }),
  ],
  formula:
    "Subtract whole calendar dates in UTC. Including the end adds one day. For calendar spans, count whole months from the earlier date, cap at month end and count the remaining days.",
  limit:
    "Gregorian dates from 1900 through 9999. The ISO week belongs to the selected end or shifted date. Adding days starts at zero and counts every day, regardless of local clock changes.",
  source: ["ISO · ISO 8601 dates and times", "https://www.iso.org/iso-8601-date-and-time-format.html"],
  references: [
    ["Python date reference · ISO weeks", "https://docs.python.org/3/library/datetime.html#datetime.date.isocalendar"],
  ],
  calculate(v) {
    const range = v.mode === 1;
    const end = range ? v.end : v.start + (v.mode === 2 ? v.offset : -v.offset);
    if (end < day(1900, 1, 1) || end > day(9999, 12, 31))
      throw Error("Choose a result between 1900 and 9999.");
    if (range && end < v.start)
      throw Error("Choose an end date on or after the start date.");
    const first = Math.min(v.start, end),
      last = Math.max(v.start, end) + (range ? v.inclusive : 0);
    const total = last - first,
      span = calendarSpan(first, last),
      iso = isoWeek(end);
    return {
      headline: range
        ? ["Calendar days", total, "days"]
        : ["Result date", end, "date"],
      rows: [
        range ? ["End date", end, "date"] : ["Days shifted", total, "days"],
        ["Whole weeks", Math.floor(total / 7), ""],
        ["Days beyond whole weeks", total % 7, "days"],
        ["Calendar span · years", span.years, "years"],
        ["Additional months", span.months, "months"],
        ["Remaining days", span.days, "days"],
        ["ISO week", iso.week, ""],
        ["ISO week-year", iso.year, ""],
      ],
      action: range
        ? v.inclusive
          ? "Both dates count. A single date counts as one day."
          : "The end date is excluded. Include it to count both dates."
        : "Use Business Days instead if your deadline skips weekends or holidays.",
    };
  },
} satisfies Calculator;
