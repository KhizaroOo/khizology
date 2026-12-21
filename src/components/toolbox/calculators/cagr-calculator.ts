import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "How much did your starting value grow each year?",
  core: 5,
  hint: "Use two values in the same unit. Enter years as a decimal for a partial year.",
  fields: [
    f("mode", "Find", 1, "", {
      choices: [
        [1, "Annual growth and ROI"],
        [2, "Ending value"],
      ],
    }),
    f("start", "Starting value", 10000, ""),
    f("end", "Ending value", 15000, "", {
      zero: true,
      visible: (v) => v.mode === 1,
    }),
    f("rate", "Annual growth", 8, "%", {
      min: -100,
      visible: (v) => v.mode === 2,
    }),
    f("years", "Years", 5, "years", { max: 1000 }),
  ],
  formula:
    "Total change is the ending value divided by the start minus one. For compound annual growth take the period root of the ratio before subtracting one. Reverse this by compounding the starting value.",
  limit:
    "One positive starting amount with no intermediate cash flows. Include distributions in the ending value if appropriate. Historical growth does not guarantee future results. No tax or inflation adjustment.",
  source: [
    "FINRA · return and annualized return",
    "https://syndication.finra.org/content/key-concepts-return-and-rate-return",
  ],
  calculate(v) {
    const end = v.mode === 1 ? v.end : v.start * (1 + v.rate / 100) ** v.years,
      roi = (end - v.start) / v.start,
      rate =
        v.mode === 2
          ? v.rate
          : 100 * Math.expm1(Math.log(end / v.start) / v.years);
    const rows: Row[] = [
      ["Compound annual growth", rate, "%"],
      ["Ending value", end, ""],
      ["Total change / ROI", 100 * roi, "%"],
      ["Amount gained or lost", end - v.start, ""],
      ["Total change divided by years", (100 * roi) / v.years, "%"],
    ];
    const [headline] = rows.splice(v.mode - 1, 1);
    return {
      headline,
      rows,
      action:
        "Use total change for the entire period and CAGR to compare unequal time spans. Dividing total change by years ignores compounding.",
    };
  },
} satisfies Calculator;
