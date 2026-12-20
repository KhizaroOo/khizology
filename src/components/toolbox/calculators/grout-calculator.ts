import { field as f, type Calculator, wholePacks } from "./measurement.ts";
export default {
  prompt: "How many bags of grout cover your tile joints?",
  core: 5,
  fields: [
    f("area", "Tiled surface", 100, "area"),
    f("length", "Tile length", 12, "smallLength"),
    f("width", "Tile width", 12, "smallLength"),
    f("joint", "Joint width", 0.125, "smallLength"),
    f("depth", "Filled joint depth", 0.375, "smallLength"),
    f("density", "Product consumption factor (kg/L)", 1.6, ""),
    f("waste", "Extra allowance", 10, "%", { zero: true, max: 100 }),
    f("bag", "Bag weight", 10, "weight"),
    f("price", "Price per bag", 20, "money", { zero: true }),
  ],
  formula:
    "Multiply area in square metres by the sum of reciprocal tile dimensions in mm, joint width and filled depth in mm and product factor in kg/L. Add allowance before rounding bags up.",
  limit:
    "Approximate rectangular tile grid. Wide joints, bevels and actual fill depth affect consumption. Check the product coverage chart. The example factor is editable.",
  source: [
    "Mapei · product coverage",
    "https://www.mapei.com/it/en/tools-and-downloads/tools/product-calculator",
  ],
  calculate(v) {
    if (v.joint >= Math.min(v.length, v.width))
      throw Error("Joint width must be smaller than both tile sides.");
    const base =
        (v.area *
          0.3048 ** 2 *
          (1 / v.length + 1 / v.width) *
          v.joint *
          v.depth *
          25.4 *
          v.density) /
        0.45359237,
      need = base * (1 + v.waste / 100),
      bags = wholePacks(need / v.bag);
    return {
      headline: ["Whole bags", bags, ""],
      rows: [
        ["Before allowance", base, "weight"],
        ["Required including allowance", need, "weight"],
        ["Purchased", bags * v.bag, "weight"],
        ["Estimated cost", bags * v.price, "money"],
      ],
      split: {
        label: "Purchased grout",
        parts: [
          ["Required", need, "weight"],
          ["Spare", Math.max(0, bags * v.bag - need), "weight"],
        ],
      },
      action:
        "Compare the spare amount against a different pack size before ordering.",
    };
  },
} satisfies Calculator;
