import { field, type Calculator, type Row } from "./measurement.ts";
const size = (
  prefix: string,
  label: string,
  width: number,
  aspect: number,
  rim: number,
) => [
  field(prefix + "Width", label + " width", width, "mm", { max: 1500 }),
  field(prefix + "Aspect", label + " aspect ratio", aspect, "%", { max: 150 }),
  field(prefix + "Rim", label + " rim diameter", rim, "in", { max: 60 }),
];
export default {
  hint: "For 205/55 R16, enter 205, 55 and 16. These code units stay fixed when you switch between mph and km/h.",
  prompt: "How will changing tire size affect your speed reading?",
  core: 7,
  fields: [
    ...size("a", "Current", 205, 55, 16),
    ...size("b", "New", 225, 45, 17),
    field("speed", "Indicated speed", 60, "speed"),
  ],
  formula:
    "For a size like 205/55 R16, sidewall height is width times aspect ratio divided by 100. Add two sidewalls to the rim diameter in mm. Multiply indicated speed by new diameter divided by current diameter.",
  limit:
    "Metric tire codes only. Nominal unloaded dimensions assume a speedometer calibrated for the current size. Load, wear and pressure change rolling distance. No fitment approval or safe size threshold.",
  source: [
    "NHTSA · tire sizing and safety",
    "https://www.nhtsa.gov/equipment/tires",
  ],
  calculate(v) {
    const wheels = ["a", "b"].map((k) => {
      const side = (v[k + "Width"] * v[k + "Aspect"]) / 100,
        rim = v[k + "Rim"] * 25.4;
      return { side, rim, d: rim + 2 * side };
    });
    const [a, b] = wheels,
      ratio = b.d / a.d;
    return {
      headline: ["Estimated road speed", v.speed * ratio, "speed"],
      wheels,
      rows: [
        ["Diameter change", (ratio - 1) * 100, "%"],
        ["Speed difference", v.speed * (ratio - 1), "speed"],
        ["Radius change", (b.d - a.d) / 50.8, "smallLength"],
        ...wheels.flatMap(({ side, d }, i) => {
          const l = i ? "New " : "Current ";
          return [
            [l + "sidewall", side / 25.4, "smallLength"],
            [l + "diameter", d / 25.4, "smallLength"],
            [l + "circumference", (Math.PI * d) / 25.4, "smallLength"],
            [l + "revolutions", 1609344 / (Math.PI * d), "revs"],
          ] as Row[];
        }),
      ],
      action:
        (Math.abs(ratio - 1) < 1e-12
          ? "Nominal diameters match."
          : ratio > 1
            ? "Road speed would be higher than indicated."
            : "Road speed would be lower than indicated.") +
        " Check the vehicle placard and confirm compatibility with a tire professional.",
    };
  },
} satisfies Calculator;
