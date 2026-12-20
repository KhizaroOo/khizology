import { field, type Calculator } from "./measurement.ts";
import { annuity, compounding, monthlyQuote } from "./fixed-payment.ts";
export default {
  prompt: "What changes if you pay more on your current mortgage?",
  core: 5,
  fields: [
    field("balance", "Current loan balance", 180000, "money"),
    field("rate", "Annual interest", 5, "%", { zero: true, max: 50 }),
    field("years", "Years remaining", 20, "years", { integer: true, max: 50 }),
    field("extra", "Extra each month", 150, "money", { zero: true }),
    field("lump", "Lump sum today", 5000, "money", { zero: true }),
    compounding,
    field("allowance", "Annual allowance on opening balance", 10, "%", {
      zero: true,
      max: 100,
    }),
  ],
  formula:
    "Calculate the original repayment, subtract the lump sum now, then charge monthly interest before each payment. Compare keeping the original payment with recalculating it once on the reduced balance. Add the same monthly extra to both and cap the final payment.",
  limit:
    "Assumes a constant rate and no fees. The annual allowance is an example based on each loan year opening balance. The lump sum counts in year one. Check lender rules for payment changes and early repayment charges.",
  source: [
    "FCAC · mortgage prepayment limits",
    "https://www.canada.ca/en/financial-consumer-agency/services/mortgages/reduce-prepayment-penalties.html",
  ],
  references: [
    ["MoneyHelper · Should you pay off your mortgage early?", "https://www.moneyhelper.org.uk/en/homes/buying-a-home/should-you-pay-off-your-mortgage-early"],
  ],
  calculate(v) {
    if (v.lump > v.balance)
      throw Error("The lump sum exceeds the current balance.");
    const months = v.years * 12,
      r = monthlyQuote(v.rate, v.convention),
      factor = annuity(r, months),
      p = v.balance / factor,
      base = Math.max(0, p * months - v.balance);
    function simulate(payment: number) {
      let b = v.balance - v.lump,
        i = 0,
        n = 0,
        paid = v.lump,
        limit = (v.balance * v.allowance) / 100,
        excess = Math.max(0, paid - limit);
      while (b > 1e-7 && n < months) {
        if (n && n % 12 === 0) {
          paid = 0;
          limit = (b * v.allowance) / 100;
        }
        const interest = (b * r) / 1200;
        i += interest;
        const due = b + interest,
          actual = Math.min(due, payment + v.extra);
        paid += Math.max(0, actual - payment);
        excess = Math.max(excess, paid - limit);
        b = due - actual;
        n++;
      }
      return { i, n, excess };
    }
    const keep = simulate(p),
      newPay = (v.balance - v.lump) / factor,
      recast = simulate(newPay);
    return {
      headline: [
        "Interest saved keeping payment",
        Math.max(0, base - keep.i),
        "money",
      ],
      rows: [
        ["Original payment", p, "money"],
        ["Original interest", base, "money"],
        ["Months saved keeping payment", months - keep.n, "months"],
        ["Recalculated payment before extras", newPay, "money"],
        ["Months saved recalculating", months - recast.n, "months"],
        ["Interest saved recalculating", Math.max(0, base - recast.i), "money"],
        ["Largest annual excess keeping payment", keep.excess, "money"],
        ["Largest annual excess recalculating", recast.excess, "money"],
      ],
      split: {
        label: "Original interest",
        parts: [
          ["Remaining", keep.i, "money"],
          ["Avoided", Math.max(0, base - keep.i), "money"],
        ],
      },
      action:
        Math.max(keep.excess, recast.excess) > 0.005
          ? "An overpayment exceeds your example allowance. Ask about charges before acting."
          : "Compare the interest saved with the lower monthly commitment. Confirm the lender will recalculate payments.",
    };
  },
} satisfies Calculator;
