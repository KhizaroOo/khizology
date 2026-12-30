import { field as f, type Calculator, type Detail } from "./measurement.ts";
import { date, day } from "./calendar.ts";
const zones = [
  "UTC",
  "America/New_York",
  "Europe/London",
  "Asia/Kolkata",
  "Australia/Sydney",
  "America/Los_Angeles",
  "Asia/Tokyo",
  "Asia/Karachi",
  "Europe/Paris",
  "America/Toronto",
  "Asia/Dubai",
  "Pacific/Auckland",
  "America/Chicago",
  "Europe/Berlin",
  "Asia/Singapore",
];
const choices = zones.map((z, i) => [i + 1, z.replaceAll("_", " ")] as const);
function zone(id: number) {
  const dt = new Intl.DateTimeFormat("en-GB", {
    timeZone: zones[id - 1],
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return (m: number) => {
    const [d, mo, y, h, t] = dt
      .format(m * 60000)
      .match(/\d+/g)!
      .map(Number);
    return day(y, mo, d) * 1440 + h * 60 + t;
  };
}
function stamp(m: number) {
  return new Date(m * 60000).toISOString().slice(0, 16).replace("T", " ");
}
export default {
  hint: "Use the date and time at the origin. The occurrence setting only matters when clocks turn back.",
  prompt: "When can these cities meet?",
  core: 6,
  fields: [
    date("day", "Local date", day(2026, 7, 1)),
    f("clock", "Local time", 600, "", {
      kind: "time",
      min: 0,
      max: 1439,
      integer: true,
    }),
    f("origin", "From", 2, "", { choices }),
    f("target", "To", 3, "", { choices }),
    f("extra", "Also compare", 4, "", { choices }),
    f("fold", "Repeated local time", 1, "", {
      choices: [
        [1, "Earlier occurrence"],
        [2, "Later occurrence"],
      ],
    }),
  ],
  formula:
    "Resolve a local date and time to UTC using browser time-zone offsets, then convert that instant to each city.",
  limit:
    "Checks whole hours on the source date from 09:00 to before 17:00 in each city, including weekends. Uses installed time-zone data for 2000–2099.",
  source: ["IANA time zone database", "https://www.iana.org/time-zones"],
  calculate(v) {
    if (v.day < day(2000, 1, 1) || v.day >= day(2100, 1, 1))
      throw Error("Use a date in 2000–2099.");
    const start = v.day * 1440,
      all = [v.origin, v.target, v.extra].map(zone),
      src = all[0];
    const offsets = [
      ...new Set(
        [start - 1440, start, start + 1440, start + 2880].map(
          (x) => src(x) - x,
        ),
      ),
    ];
    function resolve(m: number) {
      return offsets
        .map((o) => m - o)
        .filter((x) => src(x) === m)
        .sort((a, b) => a - b);
    }
    const times = resolve(start + v.clock);
    if (!times.length)
      throw Error(
        "This local time was skipped by a clock change. Choose another time.",
      );
    const u = times[v.fold - 1] ?? times[0],
      details: Detail[] = all.map((fn, i) => {
        const z = zones[[v.origin, v.target, v.extra][i] - 1],
          change = fn(u + 720) - fn(u - 720) !== 1440;
        return [
          ["From", "To", "Also"][i] + " · " + z,
          stamp(fn(u)) + (change ? " (offset change nearby)" : ""),
        ];
      });
    details.push(["UTC", stamp(u)]);
    const slots = Array.from({ length: 8 }, (_, i) =>
      resolve(start + (9 + i) * 60),
    )
      .flat()
      .filter((x) =>
        all.every((fn) => fn(x) % 1440 >= 540 && fn(x) % 1440 < 1020),
      );
    for (const x of slots)
      details.push([
        "Shared hour " + stamp(src(x)).slice(-5),
        all
          .slice(1)
          .map((fn) => stamp(fn(x)).slice(11))
          .join(" / "),
      ]);
    return {
      headline: ["Shared start times", slots.length, ""],
      primaryDetail: details[1][0],
      details,
      rows: [["Time difference", (all[1](u) - src(u)) / 60, "hours"]],
      action:
        times.length > 1
          ? "This time occurs twice. Check the selected occurrence against UTC."
          : slots.length
            ? "Shared rows show source time followed by both destination times."
            : "No shared whole-hour start. Check another time window with the other cities.",
    };
  },
} satisfies Calculator;
