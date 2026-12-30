import { field as f, type Calculator, type Row } from "./measurement.ts";
const z = { zero: true };
export default {
  hint: "Choose a region before entering annual totals. Re-enter gas use if switching between kWh and therms.",
  prompt: "Which annual activities contribute most to this estimate?",
  core: 10,
  fields: [
    f("set", "Factor set", 1, "", {
      choices: [
        [1, "United Kingdom · DESNZ 2026"],
        [2, "United States · EPA 2025"],
      ],
    }),
    f("power", "Home electricity excluding EV", 2500, "kWh", z),
    f("gas", "Gas in gross kWh (UK) or therms (US)", 0, "", z),
    f("car", "UK car type", 1, "", {
      visible: (v) => v.set === 1,
      choices: [
        [1, "Petrol"],
        [2, "Electric car"],
        [3, "Diesel"],
      ],
    }),
    f("usCar", "US car type", 1, "", {
      visible: (v) => v.set === 2,
      choices: [[1, "Average passenger car"], [2, "Electric car"]],
    }),
    f("drive", "Annual driving", 5000, "distance", z),
    f("intensity", "EV grid kWh per 100 km", 20, "", {
      visible: (v) => (v.set === 1 ? v.car : v.usCar) === 2,
    }),
    f(
      "flight",
      "Annual passenger distance in one flight category",
      0,
      "distance",
      z,
    ),
    f("haul", "UK flight category", 2, "", {
      visible: (v) => v.set === 1,
      choices: [
        [1, "Domestic average"],
        [2, "Short economy"],
        [3, "Long economy"],
        [4, "Short business"],
        [5, "Long business"],
        [6, "Long premium economy"],
        [7, "Long first"],
      ],
    }),
    f("us", "US flight category per leg", 1, "", {
      visible: (v) => v.set === 2,
      choices: [
        [1, "Under 300 miles"],
        [2, "300 to under 2,300 miles"],
        [3, "2,300 miles or more"],
      ],
    }),
  ],
  formula:
    "Multiply annual activity by published factors and sum kg CO₂e. Divide shared home use before entry. US factors include methane and nitrous oxide at 28 and 265 times CO₂.",
  limit:
    "Electricity for homes and cars uses generation factors and excludes grid transmission and distribution losses in both regions. UK flights include radiative forcing, US flights use cabin averages without that uplift. Excludes goods, food and upstream supply chains. Compare within one region.",
  source: [
    "UK 2026 conversion factors",
    "https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026",
  ],
  references: [
    [
      "US EPA 2025 hub",
      "https://www.epa.gov/climateleadership/ghg-emission-factors-hub",
    ],
  ],
  calculate(v) {
    const uk = v.set === 1,
      grid = uk
        ? 0.13096
        : ((771.523 + 0.057 * 28 + 0.008 * 265) * 0.45359237) / 1000,
      gas = uk ? 0.18231 : (53.06 + 0.001 * 28 + 0.0001 * 265) / 10,
      car =
        (uk ? v.car : v.usCar) === 2
          ? (grid * v.intensity * 1.609344) / 100
          : uk
            ? (v.car === 3 ? 0.17265 : 0.16152) * 1.609344
            : 0.297 + 0.0000059 * 28 + 0.0000053 * 265,
      air = uk
        ? 1.609344 *
          [0.22928, 0.12576, 0.11704, 0.18863, 0.3394, 0.18726, 0.46814][
            v.haul - 1
          ]
        : [
            0.207 + 0.0000064 * 28 + 0.0000066 * 265,
            0.129 + 0.0000006 * 28 + 0.0000041 * 265,
            0.163 + 0.0000006 * 28 + 0.0000052 * 265,
          ][v.us - 1];
    const parts: Row[] = [
      ["Electricity", grid * v.power, ""],
      ["Gas", gas * v.gas, ""],
      ["Driving", car * v.drive, ""],
      ["Flights", air * v.flight, ""],
    ];
    const total = parts.reduce((s, p) => s + p[1], 0),
      big = parts.reduce((a, b) => (a[1] >= b[1] ? a : b));
    return {
      headline: ["Annual kg CO₂e", total, ""],
      rows: [
        ...parts,
        ["Tonnes CO₂e", total / 1000, ""],
        ["kg reduction at 10% less of largest source", big[1] / 10, ""],
      ],
      split: total ? { label: "Annual kg CO₂e", parts } : undefined,
      action: total
        ? big[0] +
          " has the highest estimated emissions here. Compare a lower activity level using the same factors."
        : "Enter annual use to compare sources.",
    };
  },
} satisfies Calculator;
