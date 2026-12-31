import { field as f, FieldError, type Calculator } from "./measurement.ts";
export default {
  prompt:
    "Find a percentage, compare two values or work backwards from the total.",
  hint: "Choose the question first. Enter 20 for 20%. To compare rates such as 20% and 25%, choose Compare two rates.",
  core: 9,
  fields: [
    f("mode", "Question", 1, "", {
      choices: [
        [1, "Percent of a value"],
        [2, "What percent is X of Y?"],
        [3, "Increase or decrease"],
        [4, "Undo an increase"],
        [5, "Undo a discount"],
        [6, "Compare two rates"],
      ],
    }),
    f("base", "Original value", 200, "", {
      zero: true,
      visible: (v) => [1, 3].includes(v.mode),
    }),
    f("rate", "Percent", 20, "%", {
      zero: true,
      visible: (v) => [1, 4, 5].includes(v.mode),
    }),
    f("part", "Part", 30, "", { zero: true, visible: (v) => v.mode === 2 }),
    f("whole", "Whole", 120, "", { visible: (v) => v.mode === 2 }),
    f("after", "New value", 250, "", {
      zero: true,
      visible: (v) => v.mode === 3,
    }),
    f("final", "Final amount", 120, "", {
      zero: true,
      visible: (v) => v.mode === 4 || v.mode === 5,
    }),
    f("a", "Previous rate", 20, "%", {
      zero: true,
      visible: (v) => v.mode === 6,
    }),
    f("b", "New rate", 25, "%", { zero: true, visible: (v) => v.mode === 6 }),
  ],
  formula:
    "Multiply by the rate divided by 100 to find a part. Divide the difference by the starting value for relative change. Undo a percentage by dividing the final total by the retained multiplier.",
  limit:
    "Nonnegative amounts. Relative change requires a nonzero starting value. Percentage points apply only to the difference between two percentage rates.",
  source: [
    "ONS · percentages and percentage points",
    "https://service-manual.ons.gov.uk/content/numbers/percentages",
  ],
  calculate(v) {
    if (v.mode === 1)
      return {
        headline: ["Percentage amount", (v.base * v.rate) / 100, ""],
        rows: [["After adding it", v.base * (1 + v.rate / 100), ""]],
        action:
          "The percentage amount is the part alone. Use After adding it for the total with the increase.",
      };
    if (v.mode === 2)
      return {
        headline: ["Share of total", (v.part / v.whole) * 100, "%"],
        rows: [["Part divided by whole", v.part / v.whole, ""]],
        action: "Divide the part by the whole before multiplying by 100.",
      };
    if (v.mode === 6)
      return {
        headline: ["Percentage points", v.b - v.a, ""],
        rows: v.a ? [["Relative change", ((v.b - v.a) / v.a) * 100, "%"]] : [],
        action: v.a
          ? "Subtract the two rates for points. Divide that difference by the first rate for relative change."
          : "The initial rate is zero. Use the point difference instead of a relative change.",
      };
    if (v.mode === 3) {
      if (!v.base)
        throw new FieldError("base", "Enter a starting value above zero. A change from zero has no percentage baseline.");
      return {
        headline: ["Relative change", ((v.after - v.base) / v.base) * 100, "%"],
        rows: [
          ["Amount gained or lost", v.after - v.base, ""],
          ...(v.after ? [["Change to return to original", (v.base - v.after) / v.after * 100, "%"] as [string, number, "%"]] : []),
        ],
        action: !v.after ? "No percentage gain can restore a zero balance. Add the original amount to recover it."
          : v.after === v.base ? "The values match. No change is needed."
          : "The forward percentage uses the original amount. The return percentage uses the new amount, so the same difference has a different base.",
      };
    }
    const factor = 1 + ((v.mode === 4 ? 1 : -1) * v.rate) / 100;
    if (factor <= 0)
      throw new FieldError("rate",
        "Use a discount below 100% to recover a unique starting amount.",
      );
    return {
      headline: ["Original amount", v.final / factor, ""],
      rows: [
        ["Multiplier", factor, "×"],
        ["Change from original", v.final - v.final / factor, ""],
      ],
      action:
        "Divide the final amount by the multiplier. Check by multiplying the original amount by that same factor.",
    };
  },
} satisfies Calculator;
