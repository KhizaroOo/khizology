import { field as f, type Calculator, type Row } from "./measurement.ts";
const cup = 236.5882365;
const weights = [125, 120, 198, 226, 89, cup, 213, 113, 227];
export default {
  prompt: "How much does this volume of your ingredient weigh?",
  hint: "Choose a measuring set. Edit the weight for each ingredient using grams per US cup, even when converting metric cups.",
  core: 4 + weights.length,
  fields: [
    f("amount", "Quantity to convert", 1, ""),
    f("unit", "From", 1, "", {
      choices: [
        [1, "Cups"],
        [2, "Tablespoons"],
        [3, "Teaspoons"],
        [4, "Grams"],
        [5, "Ounces by weight"],
      ],
    }),
    f("food", "Ingredient", 1, "", {
      zero: true,
      choices: [
        [1, "All-purpose flour"],
        [2, "Granulated sugar"],
        [3, "Butter"],
        [4, "Old-fashioned oats"],
        [5, "Water"],
        [6, "Packed brown sugar"],
        [7, "Powdered / icing sugar (unsifted)"],
        [8, "Fresh milk"],
        [0, "Custom ingredient"],
      ],
    }),
    f("system", "Measuring set", 1, "", {
      choices: [
        [1, "US customary"],
        [2, "Metric · 15 mL tbsp"],
        [3, "Australia · 20 mL tbsp"],
      ],
    }),
    ...weights.map((grams, index) =>
      f(index ? "weight" + index : "custom", "Grams per US customary cup", grams, "", {
        visible: (v) => v.food === index,
      }),
    ),
  ],
  formula:
    "Divide the ingredient weight per US cup by 236.5882365 mL to estimate grams per mL. Scale by measured volume. Metric cups use 250 mL. One weight ounce is 28.349523125 grams.",
  limit:
    "Approximate ingredient weights. Flour assumes a spooned, level cup. Scooping can pack in more. Reset the example to restore all reference weights. Weight ounces differ from fluid ounces.",
  source: [
    "King Arthur Baking · ingredient weights",
    "https://www.kingarthurbaking.com/learn/ingredient-weight-chart",
  ],
  references: [
    [
      "NIST · US measures",
      "https://nvlpubs.nist.gov/nistpubs/hb/2026/NIST.HB.44-2026.pdf#page=547",
    ],
    [
      "NSW Health · metric measures",
      "https://www.health.nsw.gov.au/heal/schools/Documents/oosh/EatSmartPlaySmart_Manual_ThirdEdition-V7.pdf#page=81",
    ],
  ],
  calculate(v) {
    const c = v.system === 1 ? cup : 250,
      t = v.system === 1 ? cup / 16 : v.system === 2 ? 15 : 20,
      tea = v.system === 1 ? cup / 48 : 5,
      d = (v.food ? v["weight" + v.food] : v.custom) / cup,
      oz = 28.349523125,
      g = v.amount * [0, c * d, t * d, tea * d, 1, oz][v.unit],
      ml = g / d;
    const rows: Row[] = [
      ["Weight (g)", g, ""],
      ["Cups in selected set", ml / c, ""],
      ["Tablespoons", ml / t, ""],
      ["Teaspoons", ml / tea, ""],
      ["Weight (oz)", g / oz, ""],
      ["Volume (mL)", ml, ""],
      ["Grams per selected cup", d * c, ""],
      ["US cup (g)", d * cup, ""],
      ["Metric cup (g)", d * 250, ""],
    ];
    const [headline] = rows.splice(v.unit >= 4 ? 1 : 0, 1);
    return {
      headline,
      rows,
      action:
        v.system === 3
          ? "Use a 20 mL Australian tablespoon. For baking, weigh ingredients when possible."
          : "Check the measuring set in the recipe before scaling. Weigh flour for repeatable results.",
    };
  },
} satisfies Calculator;
