import { field, type Calculator } from "./measurement.ts";
import { annuity, monthlyQuote } from "./fixed-payment.ts";
export default {
  prompt: "Which limit sets your home price estimate?",
  core: 7,
  hint: "Use gross household income and monthly debt. Include property tax and recurring housing charges separately. Changing regions relabels amounts without converting them.",
  fields: [
    field("income", "Annual gross income", 96000, "money"),
    field("region", "Estimate for", 1, "", {
      choices: [
        [1, "US · debt ratios"],
        [2, "Canada · GDS / TDS"],
        [3, "UK · income multiple"],
      ],
    }),
    field("debt", "Monthly non-housing debt", 650, "money", { zero: true }),
    field("down", "Available deposit", 50000, "money", { zero: true }),
    field("rate", "Annual contract rate", 5, "%", { zero: true, max: 50 }),
    field("years", "Amortization", 25, "years", { integer: true, max: 50 }),
    field("charges", "Monthly housing charges", 450, "money", { zero: true }),
    field("housing", "US housing limit", 28, "%", {
      max: 100,
      visible: (v) => v.region === 1,
    }),
    field("total", "US total debt limit", 36, "%", {
      max: 100,
      visible: (v) => v.region === 1,
    }),
    field("multiple", "UK income multiple", 4.5, "×", {
      max: 12,
      visible: (v) => v.region === 3,
    }),
    field("budget", "UK monthly ceiling including debt", 3000, "money", {
      visible: (v) => v.region === 3,
    }),
  ],
  formula:
    "US and Canada use the smaller of a housing cap and a total debt cap after other debt. Subtract housing charges. Convert the remaining payment into principal over the amortization period. UK compares a monthly budget with an income multiple. Add the deposit once.",
  limit:
    "Estimate only, not a loan offer. US ratios and the UK multiple are editable examples. Canada models 39% GDS and 44% TDS with a fixed semi-annual convention at the higher of 5.25% or contract plus two points. Include tax, heat and half condo fees there. Excludes insurance premiums, closing costs and lender eligibility tests.",
  source: [
    "CFPB · debt to income",
    "https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/",
  ],
  references: [
    [
      "CMHC · GDS and TDS",
      "https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/calculating-gds-tds",
    ],
    [
      "OSFI · qualifying rate",
      "https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages",
    ],
    [
      "Bank of England · loan-to-income context",
      "https://www.bankofengland.co.uk/-/media/boe/files/financial-stability-report/2026/financial-stability-report-november-2026#page=51",
    ],
  ],
  calculate(v) {
    const ca = v.region === 2,
      uk = v.region === 3,
      r = ca ? Math.max(5.25, v.rate + 2) : v.rate,
      f = annuity(monthlyQuote(r, ca ? 2 : 1), v.years * 12);
    const one = uk
        ? v.multiple * v.income
        : ((v.income * (ca ? 39 : v.housing)) / 1200 - v.charges) * f,
      two =
        ((uk ? v.budget : (v.income * (ca ? 44 : v.total)) / 1200) -
          v.debt -
          v.charges) *
        f;
    const loan = Math.max(0, Math.min(one, two)),
      first = uk ? "Income multiple" : "Housing ratio",
      second = uk ? "Monthly budget" : "Total debt ratio";
    return {
      headline: ["Estimated price ceiling", loan + v.down, "money"],
      rows: [
        ["Maximum modeled loan", loan, "money"],
        [first + " loan cap", Math.max(0, one), "money"],
        [second + " loan cap", Math.max(0, two), "money"],
        ["Test rate", r, "%"],
        ["Monthly payment at test rate", loan / f, "money"],
        [
          "Monthly payment at contract rate",
          loan / annuity(monthlyQuote(v.rate, ca ? 2 : 1), v.years * 12),
          "money",
        ],
      ],
      split: {
        label: "Purchase funding",
        parts: [
          ["Deposit", v.down, "money"],
          ["Borrowing", loan, "money"],
        ],
      },
      action: !loan
        ? "No borrowing room under these inputs. Only the deposit is shown."
        : (Math.abs(one - two) < 0.005
            ? "Both limits bind."
            : (one < two ? first : second) + " sets the lower ceiling.") +
          " Allow for other living costs before choosing a price.",
    };
  },
} satisfies Calculator;
