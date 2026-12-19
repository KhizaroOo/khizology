import { field, type Calculator } from "./measurement.ts";
export default {
  hint: "Withdrawals come before each year of returns. Set spending growth to zero for level spending. Rates are examples only.",
  prompt: "How long could your savings cover planned withdrawals?",
  core: 5,
  fields: [
    field("balance", "Starting savings", 300000, "money"),
    field("need", "First year spending", 24000, "money"),
    field("rate", "Assumed annual return after fees", 4, "%", {
      min: -100,
      max: 50,
      zero: true,
    }),
    field("inflation", "Yearly spending increase", 2, "%", {
      zero: true,
      max: 30,
    }),
    field("years", "Projection length", 30, "years", {
      integer: true,
      max: 80,
    }),
    field("income", "Fixed annual income", 6000, "money", { zero: true }),
    field("lower", "Return reduction in percentage points", 2, "", {
      zero: true,
      max: 50,
    }),
  ],
  formula:
    "At the start of each year, subtract spending less fixed income, up to the available balance. Apply the annual return to remaining savings. Increase spending for the next year. Repeat with a lower return.",
  limit:
    "Illustrative annual projection only. Returns vary. Income above expenses is not reinvested. No taxes, pension rules, market sequences or guaranteed returns. This is not financial advice or a recommended withdrawal rate.",
  source: [
    "Investor.gov · managing lifetime income",
    "https://www.investor.gov/additional-resources/retirement-toolkit/managing-lifetime-income",
  ],
  calculate(v) {
    if (v.rate - v.lower < -100)
      throw Error("The lower return cannot be below minus 100%.");
    function project(rate: number) {
      let balance = v.balance,
        need = v.need,
        total = 0,
        short = 0,
        gap = 0;
      const cash: number[] = [];
      for (let i = 1; i <= v.years; i++) {
        const draw = Math.max(0, need - v.income),
          taken = Math.min(balance, draw);
        if (draw - taken > 1e-8 && !short) short = i;
        gap += draw - taken;
        total += taken;
        balance = (balance - taken) * (1 + rate / 100);
        cash.push(balance);
        need *= 1 + v.inflation / 100;
      }
      return { cash, short, total, balance, gap };
    }
    const base = project(v.rate),
      stress = project(v.rate - v.lower);
    return {
      headline: [
        "Fully funded years in projection",
        base.short ? base.short - 1 : v.years,
        "years",
      ],
      cash: base.cash,
      rows: [
        [
          "First withdrawal",
          Math.min(v.balance, Math.max(0, v.need - v.income)),
          "money",
        ],
        ["Total withdrawn", base.total, "money"],
        ["Unfunded spending", base.gap, "money"],
        ["Ending balance", base.balance, "money"],
        ["Lower return", v.rate - v.lower, "%"],
        [
          "Funded years at lower return",
          stress.short ? stress.short - 1 : v.years,
          "years",
        ],
        ["Lower return ending balance", stress.balance, "money"],
        ["Unfunded spending at lower return", stress.gap, "money"],
      ],
      action:
        (base.short
          ? "First shortfall in year " + base.short + "."
          : "Spending is covered through year " + v.years + ". Later years are outside this projection.") +
        " Compare the lower return and test changes to spending.",
    };
  },
} satisfies Calculator;
