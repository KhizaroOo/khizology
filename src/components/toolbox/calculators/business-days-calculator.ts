import { field, type Calculator, type Values } from "./measurement.ts";
const date = (
  key: string,
  label: string,
  n: number,
  visible?: (v: Values) => boolean,
) =>
  field(key, label, n, "", {
    kind: "date",
    integer: true,
    min: -25567,
    max: 2932896,
    visible,
  });
const day = (year: number, month: number, date: number) =>
  Date.UTC(year, month - 1, date) / 86400000;
const weekday = (n: number) => (((n + 4) % 7) + 7) % 7;
const first = day(2026, 1, 1);
const lastSupported = day(2027, 12, 31);
const calendars = ["None", "US federal", "England and Wales", "Scotland"];

function publicHolidays(region: number) {
  const dates = new Set<number>();
  if (!region) return dates;
  for (const year of [2026, 2027]) {
    const at = (month: number, date: number) => day(year, month, date);
    const nth = (month: number, dow: number, n: number) =>
      at(month, 1) + (7 + dow - weekday(at(month, 1))) % 7 + 7 * (n - 1);
    const lastMonday = (month: number) =>
      at(month + 1, 0) - (weekday(at(month + 1, 0)) + 6) % 7;
    if (region === 1) {
      // Include next New Year when its observed Friday falls in December.
      for (const n of [at(1,1), at(6,19), at(7,4), at(11,11), at(12,25), at(13,1)]) {
        const observed = n + (weekday(n) === 6 ? -1 : weekday(n) === 0 ? 1 : 0);
        if (observed <= lastSupported) dates.add(observed);
      }
      for (const n of [nth(1,1,3), nth(2,1,3), lastMonday(5), nth(9,1,1), nth(10,1,2), nth(11,4,4)]) dates.add(n);
    } else {
      const substitute = (n: number) => {
        while (weekday(n) === 0 || weekday(n) === 6 || dates.has(n)) n++;
        dates.add(n);
      };
      substitute(at(1,1));
      const goodFriday = year === 2026 ? at(4,3) : at(3,26);
      dates.add(goodFriday);
      dates.add(nth(5,1,1));
      dates.add(lastMonday(5));
      if (region === 3) {
        substitute(at(1,2));
        dates.add(nth(8,1,1));
        substitute(at(11,30));
        if (year === 2026) dates.add(at(6,15)); // Scottish World Cup bank holiday
      } else {
        dates.add(goodFriday + 3);
        dates.add(lastMonday(8));
      }
      substitute(at(12,25));
      substitute(at(12,26));
    }
  }
  return dates;
}

const week = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export default {
  hint: "Choose a 2026–2027 calendar or leave it off. Set working weekdays under assumptions. Deadlines skip the start date.",
  prompt: "How many working days are available, or when is the deadline?",
  core: 39,
  fields: [
    field("mode", "Task", 1, "", {
      choices: [
        [1, "Count between dates"],
        [2, "Add working days"],
        [3, "Subtract working days"],
      ],
    }),
    date("start", "Start date", 20454),
    date("end", "End date", 20460, (v) => v.mode === 1),
    field("edges", "Include dates", 1, "", {
      choices: [
        [1, "Both dates"],
        [2, "Start only"],
        [3, "End only"],
        [4, "Neither date"],
      ],
      visible: (v) => v.mode === 1,
    }),
    field("days", "Working days after or before start", 5, "days", {
      integer: true,
      max: 5000,
      visible: (v) => v.mode !== 1,
    }),
    field("calendar", "Public holidays (2026–2027)", 0, "", {
      zero: true,
      choices: calendars.map((label, i) => [i, label] as const),
    }),
    field("count", "Custom holidays to add", 0, "", {
      integer: true,
      zero: true,
      max: 32,
    }),
    ...Array.from({ length: 32 }, (_, i) =>
      date("holiday" + i, "Holiday " + (i + 1), NaN, (v) => v.count > i),
    ),
    ...week.map((day, i) =>
      field("work" + i, day, i === 0 || i === 6 ? 0 : 1, "", {
        zero: true,
        choices: [
          [1, "Working"],
          [0, "Off"],
        ],
      }),
    ),
  ],
  formula:
    "Count selected weekdays within the chosen boundaries. Combine the selected calendar with your own closures. Remove each holiday once, only on a working day. For a deadline, move from the next or previous date until the requested count is reached.",
  limit:
    "Presets cover 2026–2027 only. US federal dates follow the standard Monday to Friday schedule. UK bank holidays include substitute days and the Scottish holiday on 15 June 2026. Custom weeks use these same observed dates. Add up to 32 other closures. Without a preset use years 1900–9999. Count up to 36,600 calendar days or shift by up to 5,000 working days. No legal deadline rules.",
  source: [
    "Microsoft · working days and holidays",
    "https://support.microsoft.com/en-us/excel/functions/networkdays-function",
  ],
  references: [
    ["US Office of Personnel Management · federal schedules", "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/"],
    ["GOV.UK · bank holidays by nation", "https://www.gov.uk/bank-holidays"],
  ],
  calculate(v) {
    function checkCoverage(n: number) {
      if (v.calendar && (n < first || n > lastSupported))
        throw Error("Public holiday presets cover 2026–2027 only. Select None and enter closures manually for other years.");
    }
    checkCoverage(v.start);
    if (v.mode === 1) checkCoverage(v.end);
    if (!week.some((_, i) => v["work" + i]))
      throw Error("Select at least one working weekday.");
    const holidays = publicHolidays(v.calendar);
    for (let i = 0; i < v.count; i++) holidays.add(v["holiday" + i]);
    let worked = 0,
      off = 0,
      closed = 0,
      last = v.start;
    const visit = (n: number) => {
      checkCoverage(n);
      if (n < -25567 || n > 2932896)
        throw Error("Deadline outside supported years.");
      if (!v["work" + weekday(n)]) off++;
      else if (holidays.has(n)) closed++;
      else worked++;
    };
    if (v.mode === 1) {
      if (v.end < v.start || v.end - v.start >= 36600)
        throw Error(
          "Use an end date on or after the start, within 36,600 days.",
        );
      for (
        let n = v.start + (v.edges >= 3 ? 1 : 0);
        n <= v.end - (v.edges === 2 || v.edges === 4 ? 1 : 0);
        n++
      )
        visit(n);
    } else
      while (worked < v.days) {
        last += v.mode === 2 ? 1 : -1;
        visit(last);
      }
    return {
      headline:
        v.mode === 1
          ? ["Working days", worked, "days"]
          : ["Deadline", last, "date"],
      rows: [
        ["Calendar days considered", worked + off + closed, "days"],
        ["Working days counted", worked, "days"],
        ["Scheduled days off", off, "days"],
        ["Additional holidays", closed, "days"],
      ],
      split: {
        label: "Calendar breakdown",
        parts: [
          ["Working", worked, "days"],
          ["Off", off, "days"],
          ["Holidays", closed, "days"],
        ],
      },
      action:
        v.calendar ? calendars[v.calendar] + " observed dates applied. Check your workplace schedule for extra closures." : "No public calendar selected. Only your weekly schedule and custom closures apply.",
    };
  },
} satisfies Calculator;
