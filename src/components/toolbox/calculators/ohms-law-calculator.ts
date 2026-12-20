import { field, type Calculator, type Row } from "./measurement.ts";
const symbols = ["V", "I", "R", "P"];
const pairs = ["VI", "VR", "IR", "VP", "IP", "RP"];
export default {
  prompt: "Which two circuit values do you know?",
  core: 5,
  hint: "Use positive magnitudes in volts, amps, ohms and watts.",
  fields: [
    field("pair", "Known quantities", 1, "", {
      choices: pairs.map(
        (pair, i) =>
          [
            i + 1,
            pair
              .split("")
              .map(
                (s) =>
                  ["Voltage", "Current", "Resistance", "Power"][
                    symbols.indexOf(s)
                  ],
              )
              .join(" + "),
          ] as const,
      ),
    }),
    ...(["V", "A", "Ω", "W"] as const).map((unit, i) =>
      field(
        symbols[i],
        ["Voltage", "Current", "Resistance", "Power"][i],
        [12, 0.5, 24, 6][i],
        unit,
        { visible: (v) => pairs[v.pair - 1].includes(symbols[i]) },
      ),
    ),
  ],
  formula:
    "Voltage equals current times resistance. Power equals voltage times current. With power and resistance, take the positive square root of power divided by resistance to find current.",
  limit:
    "Ideal linear DC resistance with nonzero inputs only. No component rating, transient, reactive load or safety check.",
  source: [
    "OpenStax · Ohm law",
    "https://openstax.org/books/physics/pages/19-1-ohms-law",
  ],
  calculate(v) {
    const pair = pairs[v.pair - 1],
      I = pair.includes("I")
        ? v.I
        : pair === "VR"
          ? v.V / v.R
          : pair === "VP"
            ? v.P / v.V
            : Math.sqrt(v.P / v.R),
      V = pair.includes("V") ? v.V : pair.includes("R") ? I * v.R : v.P / I,
      R = V / I,
      P = V * I;
    const all: Row[] = [
      ["Voltage", V, "V"],
      ["Current", I, "A"],
      ["Resistance", R, "Ω"],
      ["Power", P, "W"],
    ];
    const unknown = all.filter((_, i) => !pair.includes(symbols[i])),
      known = all.filter((_, i) => pair.includes(symbols[i]));
    return {
      headline: unknown[0],
      rows: [
        unknown[1],
        ...known,
        ["Power at twice the voltage with fixed resistance", 4 * P, "W"],
      ],
      split: {
        label: "Power at twice the voltage",
        parts: [
          ["Original power", P, "W"],
          ["Additional power", 3 * P, "W"],
        ],
      },
      action:
        "At unchanged resistance, doubling voltage doubles current and quadruples power. This comparison is mathematical only.",
    };
  },
} satisfies Calculator;
