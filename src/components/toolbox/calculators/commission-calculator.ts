import { field, type Calculator, type Row } from "./measurement.ts";
import { wholePacks } from "./measurement.ts";
export default {
  prompt: "What does the next sales tier add to your pay?",
  core: 5,
  fields: [
    field("sales", "Eligible sales", 15000, "money", { zero: true }),
    field("rate", "Starting commission", 5, "%", { max: 100 }),
    field("base", "Base pay for this period", 2000, "money", { zero: true }),
    field("threshold", "Tier threshold (0 for flat)", 10000, "money", {
      zero: true,
    }),
    field("upper", "Rate above threshold", 8, "%", {
      max: 100,
      visible: (v) => v.threshold > 0,
    }),
    field("share", "Your share of commission", 100, "%", { max: 100 }),
    field("target", "Target gross pay", 3200, "money", { zero: true }),
  ],
  formula:
    "Apply the starting rate up to the threshold and the second rate only to sales above it. Multiply total commission by your share, then add base pay. Reverse each tier to find sales for the target.",
  limit:
    "One period before tax. Positive marginal rates only. No retroactive tiers, returns, caps or payroll rules. Enter eligible sales after any exclusions.",
  source: [
    "US Department of Labor · commissions",
    "https://www.dol.gov/general/topic/wages/commissions",
  ],
  calculate(v) {
    const first = (v.rate * v.share) / 10000,
      second = v.threshold ? (v.upper * v.share) / 10000 : first,
      extra = v.threshold ? Math.max(0, v.sales - v.threshold) : 0;
    const pay = (v.sales - extra) * first + extra * second,
      gap = Math.max(0, v.target - v.base),
      needed =
        gap <= first * v.threshold
          ? gap / first
          : v.threshold + (gap - v.threshold * first) / second;
    return {
      headline: ["Gross pay", pay + v.base, "money"],
      rows: [
        ["Your commission", pay, "money"],
        ["Change versus flat rate", extra * (second - first), "money"],
        ...(v.sales
          ? [["Effective personal rate", (pay / v.sales) * 100, "%"] as Row]
          : []),
        ["Sales for target", wholePacks(needed * 100) / 100, "money"],
        [
          "Further sales needed",
          wholePacks(Math.max(0, needed - v.sales) * 100) / 100,
          "money",
        ],
      ],
      split: {
        label: "Gross earnings",
        parts: [
          ["Base", v.base, "money"],
          ["Starting tier", (v.sales - extra) * first, "money"],
          ["Upper tier", extra * second, "money"],
        ],
      },
      action:
        pay + v.base >= v.target
          ? "The entered sales reach your target. Check your split and eligible sales."
          : "Check the additional sales required against the time left in your period.",
    };
  },
} satisfies Calculator;
