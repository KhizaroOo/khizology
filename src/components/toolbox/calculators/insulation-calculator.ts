import { field, type Row, type Calculator, wholePacks } from "./measurement.ts";
export default {
  prompt: "Which insulation pack costs less for the full area?",
  core: 6,
  fields: [
    field("area", "Gross surface area", 800, "area"),
    field("openings", "Openings to exclude", 80, "area", { zero: true }),
    field("pack", "A · coverage per pack", 40, "area"),
    field("price", "A · pack price", 36, "money", { zero: true }),
    field("other", "B · coverage per pack", 55, "area"),
    field("quote", "B · pack price", 47, "money", { zero: true }),
    field("layers", "Layers of the same material", 1, "", {
      integer: true,
      max: 10,
    }),
    field(
      "rating",
      "R-value per layer (0 skips thermal estimate)",
      0,
      "resistance",
      { zero: true },
    ),
    field("waste", "Extra for cuts", 10, "%", { zero: true, max: 100 }),
  ],
  formula:
    "Subtract openings from gross area. Add a cutting allowance and multiply by the number of layers. Divide by coverage on each label and round up separately before comparing whole-pack cost. For identical continuous layers, multiply resistance per layer by layer count. U-value is the reciprocal of that combined resistance in the selected units.",
  limit:
    "Compare equivalent products at their stated thickness. Assumes usable leftovers across layers. Material only. Excludes air films, gaps, framing and thermal bridges. Area cannot confirm thermal performance, framing fit, moisture control or code compliance.",
  source: [
    "US Department of Energy · home insulation",
    "https://www.energy.gov/sites/default/files/2021-11/ES-HomeInsulation_081721E-a.pdf",
  ],
  references: [
    [
      "NIST · thermal resistance conversion",
      "https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nbsir81-2380.pdf#page=18",
    ],
    [
      "DOE · R and U factors",
      "https://betterbuildingssolutioncenter.energy.gov/sites/default/files/HEScore%20Data%20Entry%20Guidelines%20v.2019.pdf#page=20",
    ],
  ],
  calculate(v) {
    if (v.openings >= v.area)
      throw Error("Openings must leave some area to insulate.");
    const need = (v.area - v.openings) * v.layers * (1 + v.waste / 100);
    const a = wholePacks(need / v.pack),
      b = wholePacks(need / v.other),
      A = a * v.price,
      B = b * v.quote;
    return {
      headline:
        A <= B ? ["Packs of product A", a, ""] : ["Packs of product B", b, ""],
      rows: [
        ...(v.rating
          ? ([
              ["Combined material R-value", v.layers * v.rating, "resistance"],
              ["Material U-value", 1 / (v.rating * v.layers), "transmittance"],
            ] as Row[])
          : []),
        ["Coverage needed with allowance", need, "area"],
        A <= B ? ["Packs of product B", b, ""] : ["Packs of product A", a, ""],
        ["A spare coverage", Math.max(0, a * v.pack - need), "area"],
        ["A total", A, "money"],
        ["B spare coverage", Math.max(0, b * v.other - need), "area"],
        ["B total", B, "money"],
        ["Difference", Math.abs(A - B), "money"],
      ],
      split: {
        label: "Lower cost order coverage",
        parts: [
          ["Required", need, "area"],
          [
            "Spare",
            Math.max(0, (A <= B ? a * v.pack : b * v.other) - need),
            "area",
          ],
        ],
      },
      action:
        (Math.abs(A - B) < 0.005
          ? "Both orders cost the same."
          : A < B
            ? "A costs less in whole packs."
            : "B costs less in whole packs.") +
        " Check both quotes and thermal ratings before choosing.",
    };
  },
} satisfies Calculator;
