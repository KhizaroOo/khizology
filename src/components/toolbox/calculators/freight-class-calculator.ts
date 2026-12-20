import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "Which density band fits your packed freight?",
  hint: "Use outside dimensions including wrap and pallet. Enter identical units only.",
  core: 5,
  fields: [
    f("length", "Packed length", 48, "box"),
    f("width", "Packed width", 40, "box"),
    f("height", "Packed height", 45, "box"),
    f("weight", "Goods per unit", 450, "weight"),
    f("tare", "Pallet and packing per unit", 50, "weight", { zero: true }),
    f("count", "Identical units", 1, "", { integer: true }),
    f("special", "Handling", 1, "", {
      choices: [
        [1, "Standard"],
        [2, "Non-stackable or overlength"],
      ],
    }),
  ],
  formula:
    "Divide gross pounds per unit by its cubic feet. Use the unrounded density to select the band. Identical units increase totals without changing density.",
  limit:
    "Only for US LTL items using the standard 13-band scale. Supplement 2026-2 took effect December 12, 2026 for affected items. Verify the current commodity item, packaging, liability, handling and stowability with your carrier before quoting.",
  source: [
    "NMFTA · Docket 2026-2 dispositions",
    "https://nmfta.org/wp-content/media/2026/10/Disposition-Bulletin-1374-1.pdf",
  ],
  references: [
    ["NMFTA · July 2025 changes", "https://nmfta.org/news/nmfta-announces-new-effective-date-for-major-less-than-truckload-ltl-freight-classification-changes-coming-in-july-2025/"],
    [
      "NMFTA · Supplement dates",
      "https://help.nmfta.org/hc/en-us/articles/45360764355739-Upcoming-Key-Dates-for-the-NMFC-Data-Updates",
    ],
  ],
  calculate(v) {
    const cube = (v.length * v.width * v.height) / 1728,
      g = v.weight + v.tare,
      d = g / cube;
    const breaks = [0, 1, 2, 4, 6, 8, 10, 12, 15, 22.5, 30, 35, 50],
      i = breaks.filter((x) => d >= x).length - 1;
    return {
      headline: [
        "Estimated density class",
        [400, 300, 250, 175, 125, 100, 92.5, 85, 70, 65, 60, 55, 50][i],
        "",
      ],
      rows: [
        ["Density (lb/ft³)", d, ""],
        ["Band starts at (lb/ft³)", breaks[i], ""],
        ["Total packed volume (ft³)", cube * v.count, ""],
        ["Shipment weight", g * v.count, "weight"],
        ...(i < 12
          ? [
              [
                "Height at next density break",
                (v.height * d) / breaks[i + 1],
                "box",
              ] as Row,
            ]
          : []),
      ],
      split: {
        label: "Gross weight per unit",
        parts: [
          ["Goods", v.weight, "weight"],
          ["Packing", v.tare, "weight"],
        ],
      },
      action:
        v.special === 2
          ? "Flag handling restrictions to the carrier. The density estimate may not apply."
          : "Check the item before using this class. Re-measure any genuinely smaller pack against the next break.",
    };
  },
} satisfies Calculator;
