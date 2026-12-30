import { field, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "Where does your take-home pay go?",
  core: 4,
  hint: "Use one month for all four amounts. Change the target split under assumptions.",
  fields: [
    field("income", "Monthly take-home income", 4000, "money"),
    field("needs", "Needs", 2100, "money", { zero: true }),
    field("wants", "Wants", 1000, "money", { zero: true }),
    field("saving", "Savings and extra debt payments", 600, "money", {
      zero: true,
    }),
    field("n", "Needs target", 50, "%", { zero: true, max: 100 }),
    field("w", "Wants target", 30, "%", { zero: true, max: 100 }),
  ],
  formula:
    "Multiply take-home income by each target share. Savings get the remaining percentage. Subtract actual allocations from income to find money left or a deficit.",
  limit:
    "The 50/30/20 split is an editable example. Count required minimum payments in needs and extra repayments under savings. Do not count a payment twice.",
  source: [
    "CFPB · analyzing budgets",
    "https://files.consumerfinance.gov/f/documents/cfpb_building_block_activities_analyzing-budgets_guide.pdf#page=3",
  ],
  calculate(v) {
    if (v.n + v.w > 100)
      throw Error("Needs and wants targets cannot exceed 100% together.");
    const free = v.income - v.needs - v.wants - v.saving,
      goal = (v.income * (100 - v.n - v.w)) / 100,
      short = Math.max(0, goal - v.saving),
      cut = Math.max(0, short - free);
    const rows: Row[] = [],
      parts: Row[] = [];
    for (const [key, label, p] of [
      ["needs", "Needs", v.n],
      ["wants", "Wants", v.w],
      ["saving", "Savings", 100 - v.n - v.w],
    ] as const) {
      const target = (v.income * p) / 100;
      parts.push([label, target, "money"]);
      rows.push(
        [label + " target", target, "money"],
        [label + " actual share", (100 * v[key]) / v.income, "%"],
        [label + " above (+) or below (−) target", v[key] - target, "money"],
      );
    }
    return {
      headline: [
        free < 0 ? "Monthly deficit" : "Unallocated this month",
        Math.abs(free),
        "money",
      ],
      rows: [
        ["Savings target share", 100 - v.n - v.w, "%"],
        ["Spending reduction to balance and meet savings target", cut, "money"],
        ...rows,
      ],
      split: { label: "Your target allocation", parts },
      action:
        cut > 0.005
          ? "Check wants first, then review essential costs. The reduction includes any deficit."
          : short > 0.005
            ? "The remaining income can cover your savings gap. Check irregular expenses before moving it."
            : "Your plan covers the savings target. Check that irregular costs are included.",
    };
  },
} satisfies Calculator;
