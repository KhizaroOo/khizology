import { field as f, type Calculator, type Row } from "./measurement.ts";
const concentrations = [
  [1, "mol/L"],
  [1000, "mmol/L"],
  [1000000, "µmol/L"],
] as const;
export default {
  prompt:
    "What mass, concentration or stock volume matches the final solution?",
  hint: "Choose the unknown first. Use one concentration unit throughout. For dilution, expand assumptions to split the change into equal stages.",
  core: 10,
  fields: [
    f("mode", "Solve for", 1, "", {
      choices: [
        [1, "Mass from molarity"],
        [2, "Molarity from mass"],
        [3, "Dilution · stock volume"],
        [4, "Molarity from % w/v"],
        [5, "% w/v from molarity"],
      ],
    }),
    f("mm", "Molar mass (g/mol)", 58.44, "", { visible: (v) => v.mode !== 3 }),
    f("cu", "Concentration unit", 1000, "", { choices: concentrations }),
    f("c", "Target concentration", 100, "", {
      visible: (v) => ![2, 4].includes(v.mode),
    }),
    f("vol", "Final solution volume", 250, "", { visible: (v) => v.mode <= 3 }),
    f("vu", "Volume unit", 1000, "", {
      choices: [
        [1, "L"],
        [1000, "mL"],
        [1000000, "µL"],
      ],
      visible: (v) => v.mode <= 3,
    }),
    f("mass", "Solute mass", 1.461, "", { visible: (v) => v.mode === 2 }),
    f("mu", "Mass unit", 1, "", {
      choices: [
        [1, "g"],
        [1000, "mg"],
      ],
      visible: (v) => v.mode === 2,
    }),
    f("wv", "Weight per volume (% w/v)", 1, "", {
      visible: (v) => v.mode === 4,
    }),
    f("stock", "Stock concentration in selected unit", 1000, "", {
      visible: (v) => v.mode === 3,
    }),
    f("steps", "Equal dilution stages", 1, "", {
      integer: true,
      max: 10,
      visible: (v) => v.mode === 3,
    }),
  ],
  formula:
    "Molarity is moles per litre of final solution. Multiply by volume and molar mass to find grams. One percent w/v means one gram per 100 mL. For dilution conserve solute with C₁V₁ = C₂V₂.",
  limit:
    "Ideal concentration arithmetic for one solute. Each stage assumes the same final volume. Use the correct molar mass for the material and verify against your protocol. No purity, reaction or volume contraction correction.",
  source: [
    "OpenStax · molarity and dilution",
    "https://openstax.org/books/chemistry/pages/3-3-molarity",
  ],
  calculate(v) {
    const L = v.vol / v.vu;
    if (v.mode === 3) {
      if (v.c > v.stock)
        throw Error("Dilution cannot increase the stock concentration.");
      const unit = concentrations.find((x) => x[0] === v.cu)![1],
        ratio = (v.c / v.stock) ** (1 / v.steps),
        u = v.vu === 1 ? "L" : v.vu === 1000 ? "mL" : "µL";
      return {
        headline: ["Stock per stage (" + u + ")", v.vol * ratio, ""],
        rows: [
          ["Dilution factor per stage", 1 / ratio, "×"],
          ["Direct stock equivalent (" + u + ")", (v.vol * v.c) / v.stock, ""],
          ...Array.from(
            { length: v.steps },
            (_, i) =>
              [
                "Stage " + (i + 1) + " (" + unit + ")",
                v.stock * ratio ** (i + 1),
                "",
              ] as Row,
          ),
        ],
        action:
          "Each stage starts from the preceding concentration. The entered volume is the total after dilution.",
      };
    }
    const c =
      v.mode === 2
        ? v.mass / v.mu / v.mm / L
        : v.mode === 4
          ? (v.wv * 10) / v.mm
          : v.c / v.cu;
    const rows: Row[] = [
      ["Molarity (mol/L)", c, ""],
      ["Millimolar (mM)", c * 1000, ""],
      ["Micromolar (µM)", c * 1e6, ""],
      ["Weight per volume (% w/v)", (c * v.mm) / 10, ""],
    ];
    if (v.mode < 3)
      rows.push(
        ["Moles", c * L, ""],
        ["Mass (g)", c * L * v.mm, ""],
        ["Mass (mg)", c * L * v.mm * 1000, ""],
      );
    const [headline] = rows.splice(
      v.mode === 1
        ? 5
        : v.mode === 5
          ? 3
          : concentrations.findIndex((x) => x[0] === v.cu),
      1,
    );
    return {
      headline,
      rows,
      action:
        "Check the concentration prefix and use final solution volume rather than solvent volume.",
    };
  },
} satisfies Calculator;
