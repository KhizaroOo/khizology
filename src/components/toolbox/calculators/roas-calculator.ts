import { field, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "How much of your attributed revenue must be new business?",
  core: 3,
  fields: [
    field("spend", "Ad spend", 1000, "money"),
    field("revenue", "Attributed revenue", 4000, "money", { zero: true }),
    field("margin", "Contribution margin before ads", 40, "%", { max: 100 }),
    field("share", "Sales caused by ads, assumed", 80, "%", {
      zero: true,
      max: 100,
    }),
    field("fixed", "Other campaign costs", 100, "money", { zero: true }),
  ],
  formula:
    "Reported ROAS divides attributed revenue by ad spend. Multiply revenue by the assumed incremental share and contribution margin, then subtract ad spend and other campaign costs. Break-even ROAS divides total campaign costs by ad spend times the margin fraction times the incremental fraction.",
  limit:
    "Scenario estimate only. Use revenue net of refunds and tax, and margin after variable costs but before ads. Attribution alone cannot prove incremental sales. Excludes general overhead.",
  source: [
    "Google Ads Help · revenue and costs",
    "https://support.google.com/google-ads/answer/14090",
  ],
  calculate(v) {
    const costs = v.spend + v.fixed,
      full = (v.revenue * v.margin) / 100;
    const contribution = (full * v.share) / 100,
      profit = contribution - costs;
    return {
      headline: ["Estimated campaign profit", profit, "money"],
      rows: [
        ["Reported ROAS as a percentage", (100 * v.revenue) / v.spend, "%"],
        ["Assumed incremental share", v.share, "%"],
        ["Other campaign costs", v.fixed, "money"],
        ["Reported ROAS", v.revenue / v.spend, "×"],
        ["Incremental contribution", contribution, "money"],
        ...(contribution >= v.fixed
          ? [
              [
                "Maximum ad spend at break-even",
                contribution - v.fixed,
                "money",
              ] as Row,
            ]
          : []),
        ...(full
          ? [["Incremental share needed", (costs / full) * 100, "%"] as Row]
          : []),
        ...(v.share
          ? [
              [
                "Break-even ROAS",
                (costs * 10000) / (v.spend * v.margin * v.share),
                "×",
              ] as Row,
            ]
          : []),
      ],
      split: {
        label: "Attributed revenue assumption",
        parts: [
          ["Incremental", (v.revenue * v.share) / 100, "money"],
          ["Assumed baseline", (v.revenue * (100 - v.share)) / 100, "money"],
        ],
      },
      action: !v.share
        ? "With no incremental sales there is no finite break-even ROAS. Check your lift assumption."
        : full < costs
          ? "Even fully incremental sales cannot cover this campaign. Check unit costs or ad spend."
          : profit < 0
            ? "The assumed incremental share falls short. Validate lift before increasing spend."
            : "This scenario covers campaign costs. Lower the assumed share to test how much room remains.",
    };
  },
} satisfies Calculator;
