import { field, wholePacks, type Row, type Calculator } from "./measurement.ts";
export default {
  prompt: "What will this lease cost per month and at return?",
  core: 15,
  fields: [
    field("months", "Lease length", 36, "months", { integer: true, max: 120 }),
    field("mode", "Monthly payment", 1, "", {
      choices: [
        [1, "Estimate from lease terms"],
        [2, "Use dealer quote"],
      ],
    }),
    field("lease", "Quoted payment including tax", 350, "money", {
      zero: true,
      visible: (v) => v.mode === 2,
    }),
    field("cap", "Negotiated price including financed fees", 30000, "money", {
      visible: (v) => v.mode === 1,
    }),
    field("reduction", "Cash down payment", 2000, "money", {
      zero: true,
      visible: (v) => v.mode === 1,
    }),
    field("residual", "Contract residual value", 18000, "money", {
      zero: true,
      visible: (v) => v.mode === 1,
    }),
    field("factor", "Money factor", 0.002, "", {
      zero: true,
      max: 1,
      visible: (v) => v.mode === 1,
    }),
    field("tax", "Tax on monthly payment", 0, "%", {
      zero: true,
      max: 100,
      visible: (v) => v.mode === 1,
    }),
    field("compare", "Purchase comparison", 1, "", {
      choices: [
        [1, "Lease only"],
        [2, "Compare buying"],
      ],
    }),
    field("buy", "Monthly purchase payment", 520, "money", {
      zero: true,
      visible: (v) => v.compare === 2,
    }),
    field("balance", "Loan payoff at return date", 10000, "money", {
      zero: true,
      visible: (v) => v.compare === 2,
    }),
    field("resale", "Expected resale value", 18000, "money", {
      zero: true,
      visible: (v) => v.compare === 2,
    }),
    field("buyUp", "Purchase down payment and fees", 3000, "money", {
      zero: true,
      visible: (v) => v.compare === 2,
    }),
    field("leaseUp", "Quote upfront excluding first payment", 2000, "money", {
      zero: true,
      visible: (v) => v.mode === 2,
    }),
    field("fees", "Other upfront lease fees", 0, "money", {
      zero: true,
      visible: (v) => v.mode === 1,
    }),
    field("returnFee", "Lease return fee", 300, "money", { zero: true }),
    field("distance", "Expected total distance", 39000, "distance", {
      zero: true,
    }),
    field("allowed", "Total lease allowance", 36000, "distance", {
      zero: true,
    }),
    field("over", "Excess distance charge", 0.2, "distancePrice", {
      zero: true,
    }),
  ],
  formula:
    "Subtract cash down from the negotiated price. Divide the loss to residual value by months, add the sum of adjusted price and residual times the money factor, then apply monthly tax. Compare nonrefundable cash and monthly payments over the same period. Add lease return fees and excess distance. For buying add the loan payoff at that date and subtract resale value.",
  limit:
    "Use the contract residual in cash (sticker price times residual fraction). Money factor times 2,400 approximates an annual percentage rate. Divide that rate by 2,400 to estimate a factor. Tax rules vary. Enter tax-inclusive payments, upfront cash excluding monthly payments and a payoff after the last compared payment. No financing offer, discounting, repairs or damage charges. Resale value is uncertain.",
  source: [
    "FTC · financing or leasing a car",
    "https://consumer.ftc.gov/articles/financing-or-leasing-car",
  ],
  references: [
    [
      "Edmunds · lease payment calculation",
      "https://www.edmunds.com/car-leasing/calculate-your-own-lease-payment.html",
    ],
    [
      "MoneyHelper · UK car finance options",
      "https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/whats-the-best-way-to-finance-buying-a-car",
    ],
  ],
  calculate(v) {
    const excess = Math.max(0, v.distance - v.allowed),
      charge = excess * v.over;
    const quoted = v.mode === 2;
    const adjusted = v.cap - v.reduction;
    if (!quoted && (adjusted <= 0 || adjusted < v.residual))
      throw Error(
        "Enter a positive price after cash down at least equal to the residual.",
      );
    const monthly = quoted
      ? v.lease
      : ((adjusted - v.residual) / v.months +
          (adjusted + v.residual) * v.factor) *
        (1 + v.tax / 100);
    const upfront = quoted ? v.leaseUp : v.reduction + v.fees;
    const lease = upfront + monthly * v.months + v.returnFee + charge;
    const out = v.buyUp + v.buy * v.months + v.balance,
      buy = out - v.resale;
    return {
      headline: ["Monthly lease payment", monthly, "money"],
      rows: [
        ["Average monthly including return costs", lease / v.months, "money"],
        ["Lease cost", lease, "money"],
        ["Excess distance", excess, "distance"],
        ["Excess charge", charge, "money"],
        ...(v.compare === 2
          ? ([
              [
                "Minimum resale to equal or beat leasing",
                wholePacks(Math.max(0, out - lease) * 100) / 100,
                "money",
              ],
              ["Equity at sale", v.resale - v.balance, "money"],
              ["Net purchase cost", buy, "money"],
              ["Buying minus leasing", buy - lease, "money"],
            ] as Row[])
          : []),
      ],
      split: {
        label: "Lease cost",
        parts: [
          ["Payments", monthly * v.months, "money"],
          ["Upfront and return", upfront + v.returnFee, "money"],
          ["Extra distance", charge, "money"],
        ],
      },
      action:
        v.compare !== 2
          ? "Review the distance allowance and return fee under assumptions. Compare the average monthly cost with your budget."
          : Math.abs(buy - lease) < 0.005
            ? "The costs tie. Recheck the payoff and return charges."
            : (buy > lease ? "Leasing" : "Buying") +
              " costs less at this resale value. Test a lower resale quote and check the total distance allowance.",
    };
  },
} satisfies Calculator;
