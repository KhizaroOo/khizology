import { field, type Calculator } from "./measurement.ts";
export default {
  hint: "Enter one-way distance only. For balanced three-phase, enter line-to-line voltage and line current.",
  prompt: "How much voltage is lost over this one-way run?",
  core: 8,
  fields: [
    field("volts", "Supply voltage", 120, "V"),
    field("amps", "Load current", 10, "A"),
    field("run", "One-way distance", 50, "length"),
    field("model", "Circuit model", 1, "", {
      choices: [
        [1, "DC or single-phase"],
        [2, "Balanced three-phase"],
      ],
    }),
    field("metal", "Conductor at 75 °C", 1, "", {
      choices: [
        [1, "Copper"],
        [2, "Aluminium"],
      ],
    }),
    field("format", "Wire size notation", 1, "", {
      choices: [
        [1, "AWG"],
        [2, "Cross-section in mm²"],
      ],
    }),
    field("gauge", "American wire gauge", 12, "", {
      integer: true,
      max: 40,
      zero: true,
      visible: (v) => v.format === 1,
    }),
    field("area", "Conductor area", 2.5, "mm²", {
      visible: (v) => v.format === 2,
    }),
    field("target", "Your comparison drop", 2, "%", { max: 99.99 }),
  ],
  formula:
    "Multiply one-way feet by current, the 75 °C resistance constant (12.9 copper or 21.2 aluminium) and the circuit factor. Divide by area in circular mils. Use two for a return path or the square root of three for balanced line-to-line drop.",
  limit:
    "Resistive estimate only. AC assumes unity power factor and negligible reactance. Equal conductors, no parallel paths or connection losses. The comparison is not wire sizing advice, installation approval or a code or ampacity check.",
  source: [
    "IAEI · voltage drop formulas",
    "https://iaeimagazine.org/2017/march2017/voltage-drop-formulas/",
  ],
  references: [
    [
      "NIST · copper wire tables",
      "https://nvlpubs.nist.gov/nistpubs/Legacy/circ/nbscircular31e4.pdf",
    ],
  ],
  calculate(v) {
    const mm = Math.PI * (0.0254 / 2) ** 2,
      cm =
        v.format === 1 ? (5 * 92 ** ((36 - v.gauge) / 39)) ** 2 : v.area / mm;
    const drop =
        ((v.model === 1 ? 2 : Math.sqrt(3)) *
          (v.metal === 1 ? 12.9 : 21.2) *
          v.run *
          v.amps) /
        cm,
      pct = (drop / v.volts) * 100;
    if (pct >= 100)
      throw Error(
        "Drop reaches or exceeds supply. Recheck units and the assumed load current.",
      );
    return {
      headline: ["Estimated voltage drop", pct, "%"],
      rows: [
        ["Lost voltage", drop, "V"],
        ["Load voltage", v.volts - drop, "V"],
        ["Your comparison drop", v.target, "%"],
        ["Conductor area", cm * mm, "mm²"],
        ["Run at your comparison drop", (v.run * v.target) / pct, "length"],
        ["Theoretical area at that drop", (cm * mm * pct) / v.target, "mm²"],
      ],
      split: {
        label: "Supply voltage",
        parts: [
          ["Remaining", v.volts - drop, "V"],
          ["Lost", drop, "V"],
        ],
      },
      action:
        (pct > v.target ? "Above" : "At or below") +
        " your comparison value. Confirm real conductor and load data with a qualified electrician.",
    };
  },
} satisfies Calculator;
