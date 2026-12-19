import { field, type Calculator, type Row } from "./measurement.ts";
const names = [
  "Black",
  "Brown",
  "Red",
  "Orange",
  "Yellow",
  "Green",
  "Blue",
  "Violet",
  "Grey",
  "White",
  "Gold",
  "Silver",
];
const colors = [
  "#151515",
  "#814227",
  "#d92525",
  "#f78018",
  "#ffda18",
  "#19864b",
  "#1865cf",
  "#834cbc",
  "#888",
  "#fff",
  "#cea331",
  "#bfc4cb",
];
const digits = names
  .slice(0, 10)
  .map((name, i) => [i, name + " · " + i] as const);
const tolerance: Record<number, number> = {
  1: 1,
  2: 2,
  5: 0.5,
  6: 0.25,
  7: 0.1,
  8: 0.05,
  10: 5,
  11: 10,
};
const ppm: Record<number, number> = {
  1: 100,
  2: 50,
  3: 15,
  4: 25,
  6: 10,
  7: 5,
};
const choices = (map: Record<number, number>, unit: string) =>
  Object.keys(map).map(
    (k) => [+k, names[+k] + " · " + map[+k] + unit] as const,
  );
const multiplier = names.map(
  (name, i) => [i, name + " × " + 10 ** (i < 10 ? i : 9 - i)] as const,
);
export default {
  hint: "Read from the digit end. The multiplier sets the scale. Check the labelled sequence against your component.",
  prompt: "What resistance do these bands represent?",
  core: 7,
  fields: [
    field("bands", "Band count", 4, "", {
      choices: [
        [4, "4 bands"],
        [5, "5 bands"],
        [6, "6 bands"],
      ],
    }),
    field("first", "First digit", 4, "", { choices: digits.slice(1) }),
    field("second", "Second digit", 7, "", { choices: digits, zero: true }),
    field("third", "Third digit", 0, "", {
      choices: digits,
      zero: true,
      visible: (v) => v.bands > 4,
    }),
    field("mult", "Multiplier", 2, "", { choices: multiplier, zero: true }),
    field("tol", "Tolerance", 10, "", { choices: choices(tolerance, "%") }),
    field("temp", "Temperature coefficient", 1, "", {
      choices: choices(ppm, " ppm/K"),
      visible: (v) => v.bands === 6,
    }),
  ],
  formula:
    "Read two digits for four bands or three for five and six bands. Multiply the number by the selected factor. Apply tolerance above and below the nominal resistance.",
  limit:
    "Common IEC 60062 style markings only. Read from the digit end. A sixth band here represents a temperature coefficient. Confirm unusual markings with the manufacturer.",
  source: [
    "Vishay · resistor colour codes",
    "https://www.vishay.com/en/resistors/color-code-calculator/",
  ],
  calculate(v) {
    const digits =
      v.bands === 4 ? [v.first, v.second] : [v.first, v.second, v.third];
    const ohms =
        Number(digits.join("")) * 10 ** (v.mult < 10 ? v.mult : 9 - v.mult),
      tol = tolerance[v.tol],
      spread = (ohms * tol) / 100;
    const bands = [
      ...digits,
      v.mult,
      v.tol,
      ...(v.bands === 6 ? [v.temp] : []),
    ].map((i) => ({ name: names[i], color: colors[i] }));
    return {
      headline: ["Nominal resistance", ohms, "Ω"],
      bands,
      rows: [
        ["Tolerance", tol, "%"],
        ["Minimum", ohms - spread, "Ω"],
        ["Maximum", ohms + spread, "Ω"],
        ...(v.bands === 6
          ? [["Temperature coefficient", ppm[v.temp], "ppm/K"] as Row]
          : []),
      ],
      action:
        "Read the sequence from left to right. Compare a measured resistance with the tolerance range at the specified reference temperature.",
    };
  },
} satisfies Calculator;
