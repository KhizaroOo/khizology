import { field as f, type Calculator } from "./measurement.ts";
export default {
  hint: "Choose a file unit and transfer direction. Adjust the example loss for your connection.",
  prompt: "How long will the transfer take or what speed do I need?",
  core: 5,
  fields: [
    f("size", "File size", 1),
    f("scale", "File unit", 2, "", {
      choices: [
        [1, "MB"],
        [2, "GB"],
        [3, "TB"],
        [4, "MiB"],
        [5, "GiB"],
        [6, "TiB"],
      ],
    }),
    f("mode", "Task", 1, "", {
      choices: [
        [1, "Download"],
        [2, "Upload"],
        [3, "Required line speed"],
      ],
    }),
    f("rate", "Line speed in Mbps", 100, "", { visible: (v) => v.mode !== 3 }),
    f("minutes", "Available time", 10, "min", { visible: (v) => v.mode === 3 }),
    f("loss", "Assumed capacity lost", 10, "%", { zero: true, max: 99.99 }),
  ],
  formula:
    "Multiply bytes by eight and divide by usable bits per second. Reverse the calculation for a deadline. MB uses powers of 1000 and MiB uses powers of 1024.",
  limit:
    "Constant speed estimate. Loss is illustrative. Server limits, congestion and interruptions can change actual times.",
  source: [
    "NIST binary prefixes",
    "https://physics.nist.gov/cuu/Units/binary.html",
  ],
  calculate(v) {
    const bits =
        (8 *
          v.size *
          (v.scale > 3 ? 1024 : 1000) ** (2 + ((v.scale - 1) % 3))) /
        1e6,
      eff = 1 - v.loss / 100,
      rate = v.mode === 3 ? bits / (60 * v.minutes * eff) : v.rate,
      s = bits / rate / eff;
    return {
      headline:
        v.mode === 3
          ? ["Required Mbps", rate, ""]
          : [v.mode === 1 ? "Download time" : "Upload time", s, "hms"],
      rows: [
        ["Seconds", s, ""],
        ["Ideal seconds", bits / rate, ""],
        ["Effective Mbps", rate * eff, ""],
        ["Megabytes per second", (rate * eff) / 8, ""],
        ["Seconds at double speed", s / 2, ""],
      ],
      action:
        "Compare the effective MB per second with your transfer window. Use upstream speed for backups.",
    };
  },
} satisfies Calculator;
