import { field as f, type Calculator, type Values } from "./measurement.ts";
const part = (i: number, unit: string, max: number, initial: number) =>
  f(unit + i, "Duration " + i + " · " + unit, initial, "", {
    integer: true,
    zero: true,
    max,
    visible: (v) => v.mode !== 1 && i <= (v.mode === 4 ? v.count : 2),
  });
const duration = (v: Values, i: number) =>
  3600 * v["hours" + i] + 60 * v["minutes" + i] + v["seconds" + i];
export default {
  prompt:
    "How much time passes between two clocks or across several durations?",
  core: 28,
  hint: "Use your browser’s time format for clocks. An earlier end means the following day. Durations use hours, minutes and seconds.",
  fields: [
    f("mode", "Task", 1, "", {
      choices: [
        [1, "Between clock times"],
        [2, "Add durations"],
        [3, "Subtract second from first"],
        [4, "Sum a list"],
      ],
    }),
    ...["Start", "End"].map((name, i) =>
      f("clock" + i, name + " time", i ? 75 : 1350, "", {
        kind: "time",
        zero: true,
        max: 1439.999,
        visible: (v) => v.mode === 1,
      }),
    ),
    f("count", "Durations", 3, "", {
      integer: true,
      max: 8,
      visible: (v) => v.mode === 4,
    }),
    ...Array.from({ length: 8 }, (_, i) => [
      part(i + 1, "hours", 9999, i === 0 ? 2 : 1),
      part(i + 1, "minutes", 59, 15),
      part(i + 1, "seconds", 59, 0),
    ]).flat(),
  ],
  formula:
    "Convert each duration to seconds, combine them and divide by 3,600 for decimal hours. For a clock crossing midnight add one day to the end before subtracting.",
  limit:
    "Clock differences assume a 24-hour day. Equal clock times give zero. No time zones, daylight saving adjustments, breaks or payroll rules.",
  source: [
    "NIST · hours and seconds",
    "https://tf.nist.gov/sim/2017_Seminar/TyFintroduction.pdf#page=14",
  ],
  calculate(v) {
    const raw = Math.round(v.clock1 * 60) - Math.round(v.clock0 * 60),
      s =
        v.mode === 1
          ? (raw + 86400) % 86400
          : Array.from(
              { length: v.mode === 4 ? v.count : 2 },
              (_, i) => duration(v, i + 1) * (v.mode === 3 && i === 1 ? -1 : 1),
            ).reduce((a, b) => a + b, 0);
    return {
      headline: ["Duration (h:mm:ss)", s, "hms"],
      rows: [
        ["Decimal hours", s / 3600, "hours"],
        ["Total minutes", s / 60, "min"],
        ["Total seconds", s, ""],
      ],
      action:
        v.mode === 1 && raw < 0
          ? "The end is on the following day. Check that this is an overnight interval."
          : s < 0
            ? "The second duration exceeds the first. Reverse the order for a positive difference."
            : "Use decimal hours when multiplying by an hourly rate. Thirty minutes equals half an hour.",
    };
  },
} satisfies Calculator;
