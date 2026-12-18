import { compounding, monthlyQuote, repayment } from "./fixed-payment.ts";
import { field, wholePacks, type Calculator } from "./measurement.ts";
export default {
  prompt: "What sale price would make buying cheaper than renting?",
  core: 6,
  fields: [
    field("price", "Purchase price", 300000, "money"),
    field("rent", "Monthly rent", 1700, "money"),
    field("hold", "Years before moving", 5, "years", {
      integer: true,
      max: 50,
    }),
    field("down", "Down payment", 60000, "money", { zero: true }),
    field("rate", "Annual interest", 5, "%", { zero: true, max: 100 }),
    compounding,
    field("term", "Amortization period", 30, "years", {
      integer: true,
      max: 50,
    }),
    field("monthly", "Monthly owner costs beyond loan", 450, "money", {
      zero: true,
    }),
    field("closing", "Upfront closing costs", 6000, "money", { zero: true }),
    field("sell", "Selling fee", 5, "%", { zero: true, max: 99 }),
    field("resale", "Expected sale price", 330000, "money", { zero: true }),
  ],
  formula:
    "Add the deposit, purchase costs, loan payments and running costs, then subtract net sale proceeds after selling costs and remaining debt. Solve for the sale price that equals total rent.",
  limit:
    "Cash-flow projection, not an appraisal or lender offer. Flat rent and costs, unchanged rate using the selected compounding convention. No investment returns, tax relief or inflation. Enter an expected sale price rather than assuming growth.",
  source: [
    "Financial Consumer Agency of Canada · home ownership costs",
    "https://www.canada.ca/en/financial-consumer-agency/services/buying-home.html",
  ],
  calculate(v) {
    if (v.hold > v.term || v.down > v.price)
      throw Error(
        "Keep the holding period within the loan term and the deposit within the purchase price.",
      );
    const n = v.hold * 12,
      loan = repayment(
        v.price - v.down,
        monthlyQuote(v.rate, v.convention),
        v.term * 12,
        n,
      );
    const rent = n * v.rent,
      keep = 1 - v.sell / 100;
    const before =
      v.down + v.closing + n * (loan.payment + v.monthly) + loan.balance;
    const buy = before - v.resale * keep;
    return {
      headline: [
        "Minimum sale price to equal or beat renting",
        wholePacks(Math.max(0, (before - rent) / keep) * 100) / 100,
        "money",
      ],
      rows: [
        ["Rent paid", rent, "money"],
        ["Monthly owner outlay", loan.payment + v.monthly, "money"],
        ["Mortgage left at sale", loan.balance, "money"],
        [
          "Cash after sale fees and debt",
          v.resale * keep - loan.balance,
          "money",
        ],
        ["Net cost of buying", buy, "money"],
        ["Buying minus renting", buy - rent, "money"],
      ],
      split: {
        label: "Ownership costs before price changes",
        parts: [
          ["Interest", loan.interest, "money"],
          ["Running costs", n * v.monthly, "money"],
          [
            "Closing and sale costs",
            v.closing + (v.resale * v.sell) / 100,
            "money",
          ],
        ],
      },
      action:
        Math.abs(buy - rent) < 0.005
          ? "The two cash costs tie. Compare flexibility and the return on your deposit elsewhere."
          : (buy > rent ? "Renting" : "Buying") +
            " costs less at this exit price. Try a shorter stay or lower resale estimate.",
    };
  },
} satisfies Calculator;
