import {
  field,
  type Calculator,
  type Values,
  type Row,
} from "./measurement.ts";
export function shifts(v: Values) {
  return Array.from({ length: v.count }, (_, i) => {
    const start = v["start" + i],
      end = v["end" + i],
      pause = v["pause" + i],
      elapsed = (end - start + 1440) % 1440;
    if (pause >= elapsed)
      throw Error(
        "Shift " +
          (i + 1) +
          ": use different times and a break shorter than the shift.",
      );
    return { minutes: elapsed - pause, pause, overnight: end < start };
  });
}
export default {
  hint: "An earlier finish counts as overnight. Enter unpaid breaks in minutes.",
  prompt: "How many hours did you work after unpaid breaks?",
  core: 22,
  fields: [
    field("count", "Shifts in one week", 1, "", {
      choices: Array.from(
        { length: 7 },
        (_, i) => [i + 1, String(i + 1)] as const,
      ),
    }),
    ...Array.from({ length: 7 }, (_, i) => {
      const visible = (v: Values) => i < v.count,
        clock = {
          visible,
          zero: true,
          integer: true,
          max: 1439,
          kind: "time" as const,
        },
        n = "Shift " + (i + 1) + " · ";
      return [
        field("start" + i, n + "start", 540, "", clock),
        field("end" + i, n + "end", 1020, "", clock),
        field("pause" + i, n + "unpaid break", 30, "min", {
          zero: true,
          integer: true,
          max: 1439,
          visible,
        }),
      ];
    }).flat(),
  ],
  formula:
    "An earlier end time means the next day. Subtract unpaid minutes from each elapsed shift. Add all minutes before dividing by 60 for decimal hours.",
  limit:
    "Enter separate shifts under 24 hours in one workweek. Wall clock only. Check overlap, daylight saving changes, paid breaks and payroll rules separately.",
  source: [
    "US Department of Labor · hours worked",
    "https://www.dol.gov/agencies/whd/fact-sheets/22-flsa-hours-worked",
  ],
  calculate(v) {
    const list = shifts(v),
      minutes = list.reduce((a, b) => a + b.minutes, 0),
      pause = list.reduce((a, b) => a + b.pause, 0);
    return {
      headline: ["Net hours", minutes / 60, "hours"],
      rows: [
        ["Hours and minutes", minutes, "duration"],
        ["Unpaid breaks", pause, "min"],
        ...list.map(
          (s, i) =>
            [
              "Shift " + (i + 1) + (s.overnight ? " · overnight" : ""),
              s.minutes,
              "duration",
            ] as Row,
        ),
      ],
      split: {
        label: "Time on the clock",
        parts: [
          ["Working", minutes, "min"],
          ["Unpaid", pause, "min"],
        ],
      },
      action:
        "Use decimal hours for timesheets that expect fractions. Check the final shift against your weekly overtime threshold below.",
    };
  },
} satisfies Calculator;
