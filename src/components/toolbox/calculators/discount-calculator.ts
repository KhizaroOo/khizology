import {
  field,
  FieldError,
  type Calculator,
  type Row,
} from "./measurement.ts";
export default {
  prompt: "Which deal costs less per unit?",
  hint: "Use 0 for no further discount. To compare packs, open Adjust estimate assumptions and enter the other pack’s delivered price and unit count.",
  core: 5,
  fields: [
    field("mode", "Price entered", 1, "", {
      choices: [
        [1, "Original price"],
        [2, "Sale price after discounts"],
      ],
    }),
    field("price", "Pack price before delivery", 100, "money"),
    field("first", "First discount", 20, "%", { zero: true, max: 100 }),
    field("second", "Further discount", 10, "%", { zero: true, max: 100 }),
    field("qty", "Units in pack", 4, "", { integer: true }),
    field("delivery", "Delivery per pack", 0, "money", { zero: true }),
    field("other", "Other pack delivered (0 skips)", 0, "money", {
      zero: true,
    }),
    field("size", "Other pack units", 5, "", {
      integer: true,
      visible: (v) => v.other > 0,
    }),
  ],
  formula:
    "Multiply the fractions left after each discount. Multiply original price by this factor or divide sale price by it. Add delivery once per pack and compare the cost per unit.",
  limit:
    "Use matching units and the same tax basis. No automatic taxes, minimum orders or coupon restrictions. Values are rounded for display after both discounts.",
  source: [
    "OpenStax · discounts and sale prices",
    "https://openstax.org/books/contemporary-mathematics/pages/6-2-discounts-markups-and-sales-tax",
  ],
  calculate(v) {
    const factor = (1 - v.first / 100) * (1 - v.second / 100);
    if (v.mode === 2 && !factor)
      throw new FieldError(v.first === 100 ? "first" : "second", "Use a discount below 100%. A free item does not reveal its original price.");
    const original = v.mode === 2 ? v.price / factor : v.price,
      sale = original * factor,
      total = sale + v.delivery,
      unit = total / v.qty,
      diff = v.other / v.size - unit;
    return {
      headline:
        v.mode === 2
          ? ["Original price", original, "money"]
          : ["Delivered pack price", total, "money"],
      rows: [
        ["Effective discount", (1 - factor) * 100, "%"],
        ["Sale price", sale, "money"],
        ...(v.mode === 2 ? [["Delivered pack price", total, "money"] as Row] : []),
        ["Savings before delivery", original - sale, "money"],
        ["Delivered unit price", unit, "money"],
        ...(v.other
          ? ([
              ["Other unit price", v.other / v.size, "money"],
              ["Difference per unit", Math.abs(diff), "money"],
            ] as Row[])
          : []),
      ],
      split: {
        label: "Original price",
        parts: [
          ["Sale", sale, "money"],
          ["Saved", original - sale, "money"],
        ],
      },
      action: !v.other
        ? "The second discount applies to the reduced price. Delivery is added after both discounts."
        : Math.abs(diff) < 1e-9
          ? "Both deals cost the same per unit."
          : (diff > 0 ? "The first" : "The other") +
            " pack costs less per unit. Compare whole packs before buying. A lower unit price can still mean spending more at checkout.",
    };
  },
} satisfies Calculator;
