import { field, type Calculator } from "./measurement.ts";
import { annuity } from "./fixed-payment.ts";
export default {
  prompt: "How much does the upfront fee change the annual borrowing cost?",
  core: 5,
  fields: [
    field("principal", "Loan principal", 10000, "money"),
    field("rate", "Nominal annual interest", 6, "%", { max: 100, zero: true }),
    field("term", "Monthly payments", 36, "months", {
      integer: true,
      max: 600,
    }),
    field("fee", "Included upfront fees", 200, "money", { zero: true }),
    field("method", "Annualization", 1, "", {
      choices: [
        [1, "US · nominal APR"],
        [2, "UK · effective APR"],
      ],
    }),
  ],
  formula:
    "Subtract upfront fees from principal to find net proceeds. Solve for the monthly rate that discounts all equal payments to those proceeds. Multiply by twelve for US nominal APR or compound for twelve months for UK effective APR.",
  limit:
    "Illustration for one fixed loan paid monthly in arrears, with an equal first period and no financed fees. Include only relevant upfront credit charges. Excludes odd dates, variable rates and legal fee classification. Not a regulatory disclosure or offer.",
  source: [
    "CFPB · Regulation Z Appendix J",
    "https://www.consumerfinance.gov/rules-policy/regulations/1026/j/",
  ],
  references: [
    [
      "FCA · total charge for credit",
      "https://handbook.fca.org.uk/handbook/concapp1",
    ],
  ],
  calculate(v) {
    if (v.fee >= v.principal)
      throw Error("Fees must leave positive net proceeds.");
    const net = v.principal - v.fee,
      payment = v.principal / annuity(v.rate, v.term);
    let lo = v.rate,
      hi = (1200 * payment) / net;
    if (v.fee)
      for (let i = 0; i < 100; i++) {
        const m = (lo + hi) / 2;
        if (payment * annuity(m, v.term) > net) lo = m;
        else hi = m;
      }
    const annual = (r: number) =>
      v.method === 1 ? r : 100 * Math.expm1(12 * Math.log1p(r / 1200));
    const interest = Math.max(0, payment * v.term - v.principal);
    return {
      headline: [
        v.method === 1
          ? "US nominal APR estimate"
          : "UK effective APR estimate",
        annual(lo),
        "%",
      ],
      rows: [
        ["Without fees on same basis", annual(v.rate), "%"],
        ["Fee uplift in percentage points", annual(lo) - annual(v.rate), ""],
        ["Net proceeds", net, "money"],
        ["Monthly payment", payment, "money"],
        ["Total borrowing cost", interest + v.fee, "money"],
        ["Payments plus upfront fees", payment * v.term + v.fee, "money"],
      ],
      split: {
        label: "Borrowing cost",
        parts: [
          ["Interest", interest, "money"],
          ["Upfront charges", v.fee, "money"],
        ],
      },
      action:
        "Check the net proceeds and fees against your agreement. Compare offers using the same annualization method.",
    };
  },
} satisfies Calculator;
