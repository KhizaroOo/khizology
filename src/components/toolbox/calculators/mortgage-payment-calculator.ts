import {
  compounding,
  monthlyQuote,
  repayment,
  annuity,
} from "./fixed-payment.ts";
import { field, wholePacks, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "How much room does this home leave in your monthly budget?",
  core: 6,
  fields: [
    field("price", "Home price", 320000, "money"),
    field("down", "Deposit or down payment", 64000, "money", { zero: true }),
    field("rate", "Annual loan rate", 6, "%", { zero: true, max: 100 }),
    compounding,
    field("years", "Amortization period", 30, "years", {
      integer: true,
      max: 50,
    }),
    field("contract", "Mortgage term (0 = full period)", 5, "years", {
      zero: true,
      integer: true,
      max: 50,
    }),
    field("annual", "Annual property tax and insurance", 4200, "money", {
      zero: true,
    }),
    field("fees", "Monthly fees and mortgage insurance", 80, "money", {
      zero: true,
    }),
    field("budget", "Monthly housing budget", 2200, "money"),
    field("stress", "Rate increase in percentage points", 1, "", {
      zero: true,
      max: 50,
    }),
  ],
  formula:
    "For Canadian fixed rates, take the sixth root of one plus half the annual decimal rate and subtract one for the monthly rate. Otherwise divide the annual rate by twelve. Subtract your deposit and spread the balance over equal monthly payments. Add annual housing charges divided by twelve and monthly fees. The budget ceiling holds these costs fixed.",
  limit:
    "Unrounded monthly payments can differ by cents from lender schedules. Full amortization assumes the same rate at renewal. Currency does not set compounding. Excludes closing costs and future changes. This is not lender approval.",
  source: [
    "CFPB · mortgage principal and interest",
    "https://www.consumerfinance.gov/ask-cfpb/how-does-paying-down-a-mortgage-work-en-1943/",
  ],
  references: [
    [
      "FCAC · Canadian mortgage calculator",
      "https://itools-ioutils.fcac-acfc.gc.ca/MC-CH/MCCalc-CHCalc-eng.aspx",
    ],
  ],
  calculate(v) {
    if (v.down >= v.price)
      throw Error("Enter a deposit smaller than the home price.");
    const principal = v.price - v.down,
      term = v.years * 12;
    if (v.contract > v.years)
      throw Error(
        "Mortgage term cannot exceed amortization. Use zero for the full period.",
      );
    const rate = monthlyQuote(v.rate, v.convention);
    const { payment, interest, balance } = repayment(
      principal,
      rate,
      term,
      (v.contract || v.years) * 12,
    );
    const extra = v.annual / 12 + v.fees,
      total = payment + extra;
    const stressed =
      repayment(principal, monthlyQuote(v.rate + v.stress, v.convention), term)
        .payment + extra;
    return {
      headline: ["Monthly housing payment", total, "money"],
      rows: [
        ["Amount borrowed", principal, "money"],
        ["Monthly budget left", v.budget - total, "money"],
        ["At the higher rate from day one", stressed, "money"],
        ["Monthly principal and interest", payment, "money"],
        ["Principal paid during term", principal - balance, "money"],
        ["Interest during term", interest, "money"],
        ["Balance at term end", balance, "money"],
        [
          "Full interest if rate stays fixed",
          Math.max(0, payment * term - principal),
          "money",
        ],
        ...(v.budget > extra
          ? [
              [
                "Extra deposit to fit budget",
                wholePacks(
                  Math.max(
                    0,
                    principal - (v.budget - extra) * annuity(rate, term),
                  ) * 100,
                ) / 100,
                "money",
              ] as Row,
            ]
          : []),
      ],
      split: {
        label: "Monthly costs",
        parts: [
          ["Loan payment", payment, "money"],
          ["Other housing costs", extra, "money"],
        ],
      },
      action:
        extra >= v.budget
          ? "Non-loan charges use the entire budget. Review housing costs before borrowing."
          : total > v.budget
            ? "This payment exceeds your budget. Compare the extra deposit with a lower purchase price."
            : stressed > v.budget
              ? "The current payment fits but the higher starting rate exceeds your budget."
              : "Both payments fit the entered budget. Allow separately for repairs and purchase costs.",
    };
  },
} satisfies Calculator;
