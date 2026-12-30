import { field, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "How much current or input power does the load draw?",
  core: 9,
  hint: "Presets set voltage and supply together. L–N means line to neutral. L–L means line to line. Use RMS voltage for AC and line current for balanced three-phase.",
  fields: [
    field("preset", "AC voltage preset", 230, "", {
      zero: true,
      choices: [
        [0, "Custom"],
        [120, "120 V · single-phase L–N"],
        [208, "208 V · three-phase L–L"],
        [230, "230 V · single-phase L–N"],
        [240, "240 V · split-phase L–L"],
        [400, "400 V · three-phase L–L"],
        [480, "480 V · three-phase L–L"],
      ],
    }),
    field("volts", "Voltage", 230, "V"),
    field("model", "Supply", 2, "", {
      choices: [
        [1, "DC"],
        [2, "Single-phase AC"],
        [3, "Balanced three-phase"],
      ],
    }),
    field("mode", "Known value", 1, "", {
      choices: [
        [1, "Watts"],
        [2, "Kilowatts"],
        [3, "Amps"],
        [4, "Apparent kVA"],
      ],
    }),
    field("watts", "Input power", 1840, "W", { visible: (v) => v.mode === 1 }),
    field("kw", "Input power", 1.84, "kW", { visible: (v) => v.mode === 2 }),
    field("amps", "Current", 10, "A", { visible: (v) => v.mode === 3 }),
    field("kva", "Apparent power", 2.3, "kVA", {
      visible: (v) => v.mode === 4 && v.model !== 1,
    }),
    field("pf", "Power factor (0 to 1, above zero)", 0.8, "", {
      max: 1,
      visible: (v) => v.model !== 1,
    }),
  ],
  formula:
    "Multiply voltage by current for DC. For AC use RMS quantities and multiply by power factor. Balanced three-phase also multiplies by the square root of three. Divide power by those same factors to solve current.",
  limit:
    "Steady electrical input only. No mechanical efficiency, starting surge, circuit protection, cable rating or installation approval.",
  source: [
    "Schneider Electric · current and power",
    "https://www.electrical-installation.org/enwiki/Induction_motors",
  ],
  references: [
    ["Schneider Electric · standard supply voltages", "https://www.electrical-installation.org/enwiki/Definition_of_voltage_ranges"],
  ],
  calculate(v) {
    if (v.model === 1 && v.mode === 4)
      throw Error(
        "Choose watts, kW or amps for DC. Apparent power is an AC input.",
      );
    const factor = v.volts * (v.model === 3 ? Math.sqrt(3) : 1),
      pf = v.model === 1 ? 1 : v.pf,
      p =
        v.mode === 4
          ? v.kva * 1000 * pf
          : v.mode === 3
            ? v.amps * factor * pf
            : v.mode === 2
              ? v.kw * 1000
              : v.watts,
      i = p / factor / pf;
    const ac: Row[] =
      v.model === 1
        ? []
        : [
            ["Apparent power", p / pf / 1000, "kVA"],
            ["Current at unity factor for same watts", p / factor, "A"],
          ];
    return {
      headline:
        v.mode === 3 ? ["Real input power", p, "W"] : ["Load current", i, "A"],
      rows: [
        v.mode === 3 ? ["Load current", i, "A"] : ["Real input power", p, "W"],
        ["Real power in kW", p / 1000, "kW"],
        ...ac,
      ],
      split:
        v.model === 1
          ? undefined
          : {
              label: "Current for the same real power",
              parts: [
                ["Unity factor", p / factor, "A"],
                [
                  "Additional current at entered factor",
                  Math.max(0, i - p / factor),
                  "A",
                ],
              ],
            },
      action:
        v.model === 1
          ? "Use input watts and runtime to estimate energy cost."
          : "A lower power factor requires more current for the same real power. Check the equipment input rating.",
    };
  },
} satisfies Calculator;
