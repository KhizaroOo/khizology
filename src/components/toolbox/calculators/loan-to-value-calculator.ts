import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "How far is your loan from the next LTV band?",
  core: 3,
  fields: [
    f("value", "Property value", 300000, "money"),
    f("mode", "Starting figure", 1, "", {
      choices: [
        [1, "Loan balance"],
        [2, "Purchase deposit"],
      ],
    }),
    f("amount", "Balance or deposit as selected", 255000, "money", {
      zero: true,
    }),
    f("cash", "Additional borrowing", 0, "money", { zero: true }),
    f("target", "Target LTV", 80, "%", { max: 100 }),
  ],
  formula:
    "Divide balance plus new borrowing by property value. In purchase mode subtract the deposit from price first. Compare the debt with the target and the next lower example band.",
  limit:
    "Uses one property valuation and one loan. Example tiers are not lender rules, a remortgage quote or an insurance cancellation test.",
  source: [
    "CFPB · loan-to-value",
    "https://www.consumerfinance.gov/ask-cfpb/what-is-a-loan-to-value-ratio-and-how-does-it-relate-to-my-costs-en-121/",
  ],
  calculate(v) {
    if (v.mode === 2 && v.amount > v.value)
      throw Error("Deposit exceeds purchase price.");
    const debt = (v.mode === 1 ? v.amount : v.value - v.amount) + v.cash,
      ltv = (100 * debt) / v.value,
      gap = debt - (v.value * v.target) / 100,
      band = [95, 90, 85, 80, 75, 60].find((x) => x < ltv);
    return {
      headline: ["Loan to value", ltv, "%"],
      rows: [
        ["Debt after borrowing", debt, "money"],
        ["Equity", v.value - debt, "money"],
        ["Paydown to target", Math.max(0, gap), "money"],
        ["Room below target", Math.max(0, -gap), "money"],
        ...(band
          ? [
              [
                "Paydown to " + band + "% LTV",
                debt - (v.value * band) / 100,
                "money",
              ] as Row,
            ]
          : []),
      ],
      action:
        ltv > 100
          ? "Debt exceeds value. Check the outstanding balance and valuation."
          : gap > 0
            ? "Compare the target paydown with available cash before requesting a quote."
            : "Your balance meets this example target. Check the valuation your lender uses.",
    };
  },
} satisfies Calculator;
