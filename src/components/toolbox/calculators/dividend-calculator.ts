import { field as f, type Calculator } from "./measurement.ts";
export default {
  prompt: "How does taking dividend income compare with reinvesting?",
  core: 5,
  fields: [
    f("price", "Share price", 50, "money"),
    f("shares", "Shares held", 100, ""),
    f("mode", "Dividend input", 1, "", {
      choices: [
        [1, "Annual dividend per share"],
        [2, "Annual yield"],
      ],
    }),
    f("div", "Annual dividend per share", 2, "money", {
      visible: (v) => v.mode === 1,
      zero: true,
    }),
    f("yield", "Annual yield", 4, "%", {
      visible: (v) => v.mode === 2,
      zero: true,
    }),
    f("freq", "Payouts per year", 4, "", {
      choices: [
        [1, "Annual"],
        [2, "Semiannual"],
        [4, "Quarterly"],
        [12, "Monthly"],
      ],
    }),
    f("tax", "Withholding", 0, "%", { zero: true, max: 100 }),
    f("years", "Years held", 5, "years", { integer: true, max: 50 }),
  ],
  formula:
    "Divide annual dividends per share by price for gross yield. Apply withholding before splitting annual income into equal payments. Reinvest each net payment at the same price for the DRIP scenario.",
  limit:
    "Illustration only. Dividends can fall or stop. Assumes fractional shares, fixed price, no fees, no growth and no further taxes. Withholding is user supplied.",
  source: [
    "Investor.gov · dividends",
    "https://www.investor.gov/introduction-investing/investing-basics/glossary/dividend",
  ],
  calculate(v) {
    const y = v.mode === 1 ? v.div / v.price : v.yield / 100,
      p = v.price * v.shares,
      net = y * (1 - v.tax / 100),
      end = p * (1 + net / v.freq) ** (v.years * v.freq),
      cash = p * net * v.years;
    return {
      headline: ["Annual net cash income", net * p, "money"],
      rows: [
        ["Gross yield", 100 * y, "%"],
        ["Net per payout", (p * net) / v.freq, "money"],
        ["Cash collected over term", cash, "money"],
        ["Shares plus retained cash", p + cash, "money"],
        ["Reinvested portfolio", end, "money"],
        ["Reinvestment difference", end - p - cash, "money"],
      ],
      split: {
        label: "First year without reinvestment",
        parts: [
          ["Net income", p * net, "money"],
          ["Withheld", (p * y * v.tax) / 100, "money"],
        ],
      },
      action:
        "Compare spendable cash with the projected portfolio. Reinvested payments are unavailable for spending.",
    };
  },
} satisfies Calculator;
