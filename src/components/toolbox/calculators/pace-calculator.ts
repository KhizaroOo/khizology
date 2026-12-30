import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "What pace, finish time or distance matches your run?",
  hint: "Choose what to solve for. Use elapsed time including stops. Adjust the halfway split under assumptions.",
  core: 9,
  fields: [
    f("mode", "Find", 1, "", {
      choices: [
        [1, "Pace"],
        [2, "Finish time"],
        [3, "Distance"],
      ],
    }),
    f("race", "Distance preset", 5, "", {
      choices: [
        [0, "Custom"],
        [5, "5 km"],
        [10, "10 km"],
        [21.0975, "Half marathon"],
        [42.195, "Marathon"],
      ],
      zero: true,
      visible: (v) => v.mode !== 3,
    }),
    f("distance", "Custom distance", 5, "", {
      visible: (v) => v.mode !== 3 && !v.race,
    }),
    f("unit", "Custom distance and pace unit", 1, "", {
      choices: [
        [1, "Kilometres"],
        [2, "Miles"],
      ],
      visible: (v) => v.mode !== 1 || !v.race,
    }),
    f("h", "Elapsed hours", 0, "hours", {
      integer: true,
      zero: true,
      max: 999,
      visible: (v) => v.mode !== 2,
    }),
    f("m", "Elapsed minutes", 25, "min", {
      integer: true,
      zero: true,
      max: 59,
      visible: (v) => v.mode !== 2,
    }),
    f("s", "Elapsed seconds", 0, "", {
      integer: true,
      zero: true,
      max: 59,
      visible: (v) => v.mode !== 2,
    }),
    f("pm", "Pace · minutes per selected unit", 5, "min", {
      integer: true,
      zero: true,
      visible: (v) => v.mode !== 1,
    }),
    f("ps", "Pace · seconds per selected unit", 0, "", {
      integer: true,
      zero: true,
      max: 59,
      visible: (v) => v.mode !== 1,
    }),
    f("split", "First half share of total time", 52, "%", { min: 50, max: 75 }),
  ],
  formula:
    "Divide elapsed seconds by kilometres for pace. A mile is 1.609344 km. The split comparison divides distance equally and assigns the selected time share to the first half.",
  limit:
    "Assumes continuous motion. Split times round to whole seconds. A share above 50% means a faster second half. These are pacing scenarios, not fitness guidance.",
  source: [
    "World Athletics · half marathon",
    "https://www.worldathletics.org/en/disciplines/road-running/half-marathon",
  ],
  calculate(v) {
    const k = v.unit === 2 ? 1.609344 : 1,
      t = v.h * 3600 + v.m * 60 + v.s,
      p = (v.pm * 60 + v.ps) / k;
    if ((v.mode !== 2 && !t) || (v.mode !== 1 && !p))
      throw Error("Use a positive duration and pace.");
    const km = v.mode === 3 ? t / p : v.race || v.distance * k,
      seconds = v.mode === 2 ? km * p : t,
      pace = seconds / km;
    if (pace < 0.5 || seconds < 0.5)
      throw Error(
        "Use at least one second per kilometre and one second total.",
      );
    const half = Math.round(seconds / 2),
      first = Math.round((seconds * v.split) / 100);
    const rows: Row[] = [
      ["Pace per km", pace, "hms"],
      ["Pace per mile", pace * 1.609344, "hms"],
      ["Finish time", seconds, "hms"],
      ["Kilometres", km, "km"],
      ["Miles", km / 1.609344, ""],
      ["Speed in km/h", 3600 / pace, ""],
      ["Speed in mph", 3600 / pace / 1.609344, ""],
      ["Even · first half", half, "hms"],
      ["Even · second half", Math.round(seconds) - half, "hms"],
      ["Planned · first half", first, "hms"],
      ["Planned · second half", Math.round(seconds) - first, "hms"],
    ];
    const [headline] = rows.splice(
      v.mode === 1 ? 0 : v.mode === 2 ? 2 : v.unit === 2 ? 4 : 3,
      1,
    );
    return {
      headline,
      rows,
      action:
        "Compare the halfway times. The planned split keeps the finish time fixed while changing how fast you cover each half.",
    };
  },
} satisfies Calculator;
