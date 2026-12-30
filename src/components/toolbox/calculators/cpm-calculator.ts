import {
  field,
  type Calculator,
  type Row,
  type Values,
} from "./measurement.ts";
export function media(v: Values) {
  const spend = v.mode === 2 ? (v.views * v.cpm) / 1000 : v.spend;
  const views = v.mode === 3 ? (spend * 1000) / v.cpm : v.views;
  return { spend, views, cpm: (spend * 1000) / views };
}
export default {
  prompt: "What does a thousand ad impressions cost?",
  core: 4,
  fields: [
    field("mode", "Find", 1, "", {
      choices: [
        [1, "CPM"],
        [2, "Campaign cost"],
        [3, "Impressions"],
      ],
    }),
    field("spend", "Campaign spend", 600, "money", {
      visible: (v) => v.mode !== 2,
    }),
    field("views", "Impressions", 75000, "", {
      integer: true,
      visible: (v) => v.mode !== 3,
    }),
    field("cpm", "Cost per thousand", 8, "money", {
      visible: (v) => v.mode !== 1,
    }),
    field("ctr", "Assumed click-through rate", 1.5, "%", {
      max: 100,
      zero: true,
    }),
  ],
  formula:
    "CPM equals spend multiplied by 1,000 divided by impressions. Reverse the equation for cost or impressions. Multiply impressions by the click-through fraction to estimate clicks.",
  limit:
    "Average prices and estimated delivery only. Clicks can be fractional expectations. Impressions may include repeat viewers. Neither sales nor reach are guaranteed.",
  source: [
    "Google Ads · CPM definition",
    "https://support.google.com/google-ads/answer/6310?hl=en",
  ],
  calculate(v) {
    const { spend, views, cpm } = media(v),
      clicks = (views * v.ctr) / 100;
    const metrics: Row[] = [
      ["CPM", cpm, "money"],
      ["Campaign cost", spend, "money"],
      ["Expected impressions", views, ""],
    ];
    return {
      headline: metrics.splice(v.mode - 1, 1)[0],
      rows: [
        ...metrics,
        ["Expected clicks", clicks, ""],
        ...(clicks
          ? [["Estimated cost per click", spend / clicks, "money"] as Row]
          : []),
      ],
      split: {
        label: "Expected response",
        parts: [
          ["Clicks", clicks, ""],
          ["Without clicks", Math.max(0, views - clicks), ""],
        ],
      },
      action: clicks
        ? "Test a lower click rate before budgeting. Use campaign cost in ROAS to check the revenue needed."
        : "At zero clicks, cost per click is undefined. Check the click-rate assumption.",
    };
  },
} satisfies Calculator;
