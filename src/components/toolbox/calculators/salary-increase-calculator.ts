import { field as f, type Calculator } from "./measurement.ts";
export default {
  prompt: "How much will a raise change your pay and purchasing power?",
  core: 5,
  fields: [
    f("old", "Current gross pay", 50000, "money"),
    f("period", "Pay period for both amounts", 1, "", {
      choices: [
        [1, "Yearly"],
        [2, "Monthly"],
        [3, "Every two weeks"],
        [4, "Weekly"],
        [5, "Hourly"],
      ],
    }),
    f("mode", "Calculate from", 1, "", {
      choices: [
        [1, "Raise percentage"],
        [2, "New gross pay"],
      ],
    }),
    f("raise", "Raise", 5, "%", {
      min: -99,
      max: 1000,
      visible: (v) => v.mode === 1,
    }),
    f("next", "New gross pay", 52500, "money", {
      visible: (v) => v.mode === 2,
    }),
    f("inflation", "Annual inflation assumption", 3, "%", {
      min: -50,
      max: 100,
    }),
    f("weeks", "Paid weeks per year", 52, "", {
      max: 53,
      visible: (v) => v.period >= 3,
    }),
    f("hours", "Paid hours per week", 40, "", {
      max: 168,
      visible: (v) => v.period === 5,
    }),
    f("years", "Years repeating this change", 1, "years", {
      integer: true,
      max: 30,
    }),
  ],
  formula:
    "Divide new pay by current pay for the growth factor. Divide that factor by one plus inflation for real growth. Annualize both amounts on the same schedule and compound repeated changes.",
  limit:
    "Gross pay only. Uses unchanged hours and paid weeks. A repeated pay rise and inflation are hypothetical. Taxes, deductions and bonuses are excluded.",
  source: [
    "BLS · CPI inflation calculator",
    "https://www.bls.gov/data/inflation_calculator_inside.htm",
  ],
  calculate(v) {
    const ratio = v.mode === 1 ? 1 + v.raise / 100 : v.next / v.old,
      old =
        v.old * [0, 1, 12, v.weeks / 2, v.weeks, v.weeks * v.hours][v.period],
      annual = old * ratio,
      real = ratio / (1 + v.inflation / 100) - 1;
    return {
      headline: ["New pay per selected period", v.old * ratio, "money"],
      rows: [
        ["Pay rise", 100 * (ratio - 1), "%"],
        ["Annual gross pay", annual, "money"],
        ["Annual change", annual - old, "money"],
        ["Average monthly change", (annual - old) / 12, "money"],
        ["Real annual change", 100 * real, "%"],
        ["Annual pay after repeated raises", old * ratio ** v.years, "money"],
      ],
      action:
        real < 0
          ? "Pay trails the inflation assumption. Compare the offer in current purchasing power."
          : "Compare the monthly change with your budget before deductions.",
    };
  },
} satisfies Calculator;
