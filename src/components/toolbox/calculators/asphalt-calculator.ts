import { field as f, type Calculator } from "./measurement.ts";
export default {
  prompt: "How much compacted asphalt does this area need?",
  core: 4,
  fields: [
    f("length", "Length", 60, "length"),
    f("width", "Width", 12, "length"),
    f("depth", "Compacted surface thickness", 2, "smallLength"),
    f("price", "Surface price", 110, "tonPrice", { zero: true }),
    f("density", "Compacted mix density", 145, "pcf"),
    f("waste", "Extra allowance", 5, "%", { zero: true, max: 100 }),
    f("base", "Additional asphalt base thickness", 0, "smallLength", {
      zero: true,
    }),
    f("basePrice", "Base mix price", 90, "tonPrice", {
      zero: true,
      visible: (v) => v.base > 0,
    }),
  ],
  formula:
    "Multiply area by each compacted depth and the same mix density. Add allowance once. Convert pounds to US short tons or metric tonnes before applying each layer price.",
  limit:
    "Rectangular quantity estimate only. Confirm compacted density and layer design with your supplier. Excludes subgrade, installation, delivery and compaction design.",
  source: [
    "FHWA · compacted asphalt weight and volume",
    "https://www.fhwa.dot.gov/pavement/pubs/014724.pdf#page=260",
  ],
  calculate(v) {
    const area = v.length * v.width,
      factor = (((area / 12) * v.density) / 2000) * (1 + v.waste / 100),
      surface = v.depth * factor,
      base = v.base * factor,
      total = surface + base;
    return {
      headline: ["Order mass including allowance", total, "ton"],
      rows: [
        ["Area", area, "area"],
        ["Compacted volume", (area * (v.depth + v.base)) / 324, "volume"],
        ["US short tons", total, ""],
        ["Metric tonnes", total * 0.90718474, ""],
        ["Mix cost", surface * v.price + base * v.basePrice, "money"],
      ],
      split: {
        label: "Order by layer",
        parts: [
          ["Surface", surface, "ton"],
          ["Base", base, "ton"],
        ],
      },
      action:
        "Match the quote unit to the supplier ticket and confirm the mix density before ordering.",
    };
  },
} satisfies Calculator;
