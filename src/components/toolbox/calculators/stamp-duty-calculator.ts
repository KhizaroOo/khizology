import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  hint: "For SDLT, an individual who spent fewer than 183 days in the UK in the 12 months before buying is usually non-resident. Check HMRC exceptions for joint buyers.",
  prompt:
    "How much Stamp Duty Land Tax would I pay in England or Northern Ireland?",
  core: 2,
  fields: [
    f("price", "Residential freehold price", 350000, "money", {
      integer: true,
    }),
    f("buyer", "Purchase type", 1, "", {
      choices: [
        [1, "Standard purchase"],
        [2, "Eligible first-time buyer"],
        [3, "Additional home subject to higher rates"],
      ],
    }),
    f("foreign", "Non-UK resident for SDLT", 1, "", {
      choices: [
        [1, "No"],
        [2, "Yes"],
      ],
    }),
  ],
  formula:
    "From 1 April 2025, apply marginal rates of 0%, 2%, 5%, 10% and 12% above £0, £125k, £250k, £925k and £1.5m. Eligible first homes up to £500k get a £300k zero band then 5%.",
  limit:
    "Individual single dwelling estimate only. Higher rates add five points and non-residence adds two from £40,000 where applicable. Excludes leases, refunds, linked purchases, Wales and Scotland. Confirm eligibility with HMRC.",
  source: [
    "HMRC residential SDLT",
    "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates",
  ],
  references: [
    ["HMRC residence condition for first-time relief", "https://www.gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm29831"],
    [
      "Non-resident rules",
      "https://www.gov.uk/guidance/rates-of-stamp-duty-land-tax-for-non-uk-residents",
    ],
  ],
  calculate({ price, buyer, foreign }) {
    function bands(type: number): Row[] {
      const add =
        price < 40000 ? 0 : (type === 3 ? 5 : 0) + (foreign === 2 ? 2 : 0);
      const tiers =
        type === 2 && price <= 500000
          ? [
              [0, 0],
              [300000, 5],
            ]
          : [
              [0, 0],
              [125000, 2],
              [250000, 5],
              [925000, 10],
              [1500000, 12],
            ];
      return tiers
        .filter(([start]) => price > start)
        .map(([start, r], i) => [
          "Above £" + start.toLocaleString("en-GB") + " at " + (r + add) + "%",
          ((Math.min(price, tiers[i + 1]?.[0] ?? price) - start) * (r + add)) /
            100,
          "money",
        ]);
    }
    const totals = [1, 2, 3].map((t) =>
        Math.floor(bands(t).reduce((s, r) => s + r[1], 0) + 1e-7),
      ),
      tax = totals[buyer - 1];
    return {
      headline: ["Estimated SDLT", tax, "money"],
      rows: [
        ["Effective rate", (100 * tax) / price, "%"],
        ["Price plus SDLT", price + tax, "money"],
        ...bands(buyer),
        ["Standard", totals[0], "money"],
        ["First home if eligible", totals[1], "money"],
        ["Additional home", totals[2], "money"],
      ],
      action:
        price > 500000
          ? "First-time buyer relief ends above £500,000. Budget for the full standard bands."
          : "Compare the buyer types, then verify your status before reserving the tax amount.",
    };
  },
} satisfies Calculator;
