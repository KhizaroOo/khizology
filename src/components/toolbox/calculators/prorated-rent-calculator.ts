import { field as f, type Calculator } from "./measurement.ts";
export default {
  prompt: "What rent is due for part of a month?",
  core: 4,
  fields: [
    f("rent", "Monthly rent", 1500, "money"),
    f("when", "Occupancy date", 20468, "", {
      kind: "date",
      integer: true,
      min: -25567,
      max: 2932896,
    }),
    f("mode", "Include selected date as", 1, "", {
      choices: [
        [1, "First day · move in"],
        [2, "Last day · move out"],
      ],
    }),
    f("basis", "Lease method", 1, "", {
      choices: [
        [1, "Actual days in month"],
        [2, "Annual rent / 365"],
        [3, "Monthly rent / 30"],
      ],
    }),
  ],
  formula:
    "Count occupied calendar days including the selected day. Multiply by the unrounded daily rate. A complete month costs one monthly rent in every scenario.",
  limit:
    "One calendar month only. Fixed divisors use actual occupied days. Your agreement and local rules determine the permitted method and rounding.",
  source: [
    "Los Angeles County · first-month proration example, section 9.13.2",
    "https://file.lacounty.gov/SDSInter/bos/supdocs/112029.pdf#page=165",
  ],
  calculate(v) {
    const d = new Date(v.when * 86400000),
      days = new Date(
        Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
      ).getUTCDate(),
      n = v.mode === 1 ? days - d.getUTCDate() + 1 : d.getUTCDate(),
      rates = [v.rent / days, (v.rent * 12) / 365, v.rent / 30],
      costs = rates.map((r) => (n === days ? v.rent : r * n));
    return {
      headline: ["Rent due", costs[v.basis - 1], "money"],
      rows: [
        ["Occupied", n, "days"],
        ["Daily rate before full-month cap", rates[v.basis - 1], "money"],
        ["Actual month", costs[0], "money"],
        ["Annual / 365", costs[1], "money"],
        ["Fixed 30", costs[2], "money"],
      ],
      split: {
        label: "Calendar month",
        parts: [
          ["Occupied", n, "days"],
          ["Other", days - n, "days"],
        ],
      },
      action:
        "Confirm whether the move date is chargeable and use the method specified in your lease.",
    };
  },
} satisfies Calculator;
