import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "What does the property earn before and after financing?",
  core: 4,
  fields: [
    f("value", "Property price", 250000, "money"),
    f("rent", "Monthly rent", 1800, "money"),
    f("cost", "Annual operating expenses excluding management", 4500, "money", {
      zero: true,
    }),
    f("payment", "Monthly mortgage payment", 900, "money", { zero: true }),
    f("vacancy", "Vacancy", 5, "%", { zero: true, max: 100 }),
    f("fee", "Management on collected rent", 8, "%", { zero: true, max: 100 }),
    f("cash", "Cash invested including costs", 60000, "money"),
  ],
  formula:
    "Annual scheduled rent divided by price gives gross yield. Subtract vacancy, management and operating costs to find net operating income. Divide that by price for cap rate and deduct debt service before calculating cash on cash.",
  limit:
    "Uses purchase price as value. Enter expenses once. Excludes income tax, appreciation and unentered repairs. Forecast rent and occupancy can change.",
  source: [
    "OCC · income capitalization",
    "https://www.occ.gov/static/ots/transmittal-letters/ots-tl-28.pdf",
  ],
  references: [
    ["MoneyHelper · buy-to-let mortgages explained", "https://www.moneyhelper.org.uk/en/blog/buy-or-rent-a-home/buy-to-let-mortgages-explained"],
  ],
  calculate(v) {
    const gross = v.rent * 12,
      collected = gross * (1 - v.vacancy / 100),
      net = collected * (1 - v.fee / 100) - v.cost,
      flow = net - v.payment * 12;
    return {
      headline: ["Net rental yield / cap rate", (100 * net) / v.value, "%"],
      rows: [
        ["Gross yield", (100 * gross) / v.value, "%"],
        ["Annual net operating income", net, "money"],
        ["Monthly cash flow", flow / 12, "money"],
        ["Cash on cash per year", (100 * flow) / v.cash, "%"],
        ...(v.fee < 100 && v.vacancy < 100
          ? [
              [
                "Monthly rent to cover costs and debt",
                (v.cost / 12 + v.payment) /
                  (1 - v.fee / 100) /
                  (1 - v.vacancy / 100),
                "money",
              ] as Row,
            ]
          : []),
      ],
      action:
        flow < 0
          ? "Scheduled rent leaves a cash shortfall. Check vacancy and financing separately."
          : "Stress-test a longer vacancy before relying on the monthly surplus.",
    };
  },
} satisfies Calculator;
