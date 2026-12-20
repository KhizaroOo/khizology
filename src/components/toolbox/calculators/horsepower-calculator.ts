import { field, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "What power does this rating or torque reading represent?",
  core: 3,
  fields: [
    field("mode", "Input unit", 1, "", {
      choices: [
        [1, "Mechanical hp"],
        [2, "Metric PS / CV"],
        [3, "Kilowatts"],
        [4, "Electrical hp"],
        [5, "Torque in N·m"],
        [6, "Torque in lb-ft"],
      ],
    }),
    field("amount", "Rating or torque in selected unit", 150),
    field("rpm", "Engine speed", 4000, "rpm", { visible: (v) => v.mode >= 5 }),
    field("loss", "Assumed drivetrain loss (0 skips)", 0, "%", {
      zero: true,
      max: 99,
    }),
  ],
  formula:
    "Multiply torque in newton metres by revolutions per minute and two pi divided by sixty for watts. A pound-foot is about 1.35582 newton metres. Divide watts by the watts per rated horsepower.",
  limit:
    "Use torque and speed at the same operating point. Mechanical hp, metric PS and electrical hp are different units. Optional wheel output assumes crank input and a constant loss. No measured efficiency or vehicle performance claim.",
  source: [
    "NIST · power and torque units",
    "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9",
  ],
  calculate(v) {
    const w =
      v.amount *
      (v.mode >= 5
        ? ((v.mode === 6 ? 1.3558179483314 : 1) * v.rpm * 2 * Math.PI) / 60
        : [0, 745.69987158227, 735.49875, 1000, 746][v.mode]);
    const rows: Row[] = [
      ["Mechanical hp", w / 745.69987158227, "hp"],
      ["Metric horsepower", w / 735.49875, "PS"],
      ["Electrical horsepower", w / 746, "hp"],
      ["Kilowatts", w / 1000, "kW"],
    ];
    const lost = (w * v.loss) / 100000;
    return {
      headline: rows.splice(v.mode === 3 ? 0 : 3, 1)[0],
      rows: [
        ...rows,
        ...(v.loss
          ? [["Estimated wheel power", w / 1000 - lost, "kW"] as Row]
          : []),
      ],
      split: v.loss
        ? {
            label: "Assumed crank output",
            parts: [
              ["Wheels", w / 1000 - lost, "kW"],
              ["Loss", lost, "kW"],
            ],
          }
        : undefined,
      action:
        "Check whether the source rating uses PS or mechanical hp before comparing vehicles. Use the same measurement point.",
    };
  },
} satisfies Calculator;
