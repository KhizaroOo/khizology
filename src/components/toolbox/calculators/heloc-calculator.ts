import { field as f, type Calculator } from "./measurement.ts";
import { annuity } from "./fixed-payment.ts";
export default {
  prompt: "How much equity could you draw and how would repayment change?",
  core: 5,
  fields: [
    f("value", "Home value", 400000, "money"),
    f("balance", "Other secured balances", 200000, "money", { zero: true }),
    f("draw", "Planned draw", 50000, "money"),
    f("rate", "Annual rate", 7, "%", { zero: true, max: 100 }),
    f("region", "Illustration", 1, "", {
      choices: [
        [1, "Custom combined limit"],
        [2, "Canada · combined plan"],
      ],
    }),
    f("cap", "Combined loan-to-value ceiling", 80, "%", { max: 100 }),
    f("years", "Repayment period", 15, "years", { integer: true, max: 50 }),
    f("shock", "Rate increase in percentage points", 2, "", {
      zero: true,
      max: 50,
    }),
  ],
  formula:
    "Subtract secured debt from the combined limit. For Canada cap the combined illustration at 80% and revolving credit at 65% of value. Compare monthly interest only with level payments on the unchanged draw.",
  limit:
    "Assumes no other revolving line, fees or principal payments during draw. Uses nominal rates divided by 12. Lender limits, rates and payment rules vary. This is not an offer.",
  source: [
    "CFPB · HELOC",
    "https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-line-of-credit-heloc-en-107/",
  ],
  references: [
    [
      "FCAC · home equity lines",
      "https://www.canada.ca/en/financial-consumer-agency/services/mortgages/home-equity-line-credit.html",
    ],
  ],
  calculate(v) {
    const ca = v.region === 2,
      limit = Math.max(
        0,
        Math.min(
          (v.value * Math.min(ca ? 80 : 100, v.cap)) / 100 - v.balance,
          v.value * (ca ? 0.65 : 1),
        ),
      ),
      draw = Math.min(limit, v.draw),
      interest = (draw * v.rate) / 1200,
      pay = draw / annuity(v.rate, v.years * 12);
    return {
      headline: ["Illustrative line ceiling", limit, "money"],
      rows: [
        ["Draw modelled", draw, "money"],
        ["Unfunded request", v.draw - draw, "money"],
        ["Interest only per month", interest, "money"],
        ["Repayment per month", pay, "money"],
        ["Monthly jump", pay - interest, "money"],
        [
          "Repayment at higher rate",
          draw / annuity(v.rate + v.shock, v.years * 12),
          "money",
        ],
      ],
      action:
        draw < v.draw
          ? "The request exceeds available room. Payments use only the amount within the ceiling."
          : "Budget against the higher payment and check the variable rate terms before drawing.",
    };
  },
} satisfies Calculator;
