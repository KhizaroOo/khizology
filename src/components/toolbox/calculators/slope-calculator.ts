import {
  field as f,
  type Calculator,
  type Row,
  type Unit,
} from "./measurement.ts";
const signed = { min: -1e9 };
export default {
  hint: "Select a pair of points or switch to a measured rise, grade, angle or ratio.",
  prompt: "What slope connects these points or describes a grade?",
  core: 8,
  fields: [
    f("mode", "Known values", 1, "", {
      choices: [
        [1, "Two coordinates"],
        [2, "Rise and run"],
        [3, "Percent grade"],
        [4, "Angle in degrees"],
        [5, "One in N uphill"],
      ],
    }),
    ...["x1", "y1", "x2", "y2"].map((k, i) =>
      f(k, k, [0, 0, 4, 3][i], "", { ...signed, visible: (v) => v.mode === 1 }),
    ),
    f("run", "Horizontal run", 10, "length", { visible: (v) => v.mode !== 1 }),
    f("rise", "Vertical change", 1, "length", {
      ...signed,
      visible: (v) => v.mode === 2,
    }),
    f("grade", "Grade", 10, "%", { ...signed, visible: (v) => v.mode === 3 }),
    f("angle", "Degrees from horizontal", 45, "", {
      min: -89.999,
      max: 89.999,
      visible: (v) => v.mode === 4,
    }),
    f("ratio", "Run per unit rise", 12, "", { visible: (v) => v.mode === 5 }),
  ],
  formula:
    "Slope is rise divided by horizontal run. Multiply by 100 for percent grade. The inverse tangent gives the signed angle.",
  limit:
    "Use consistent coordinate units. Site results describe geometry only and do not certify ramp or drainage compliance.",
  source: [
    "OpenStax linear functions",
    "https://openstax.org/books/college-algebra-2e/pages/4-1-linear-functions",
  ],
  calculate(v) {
    const p = v.mode === 1,
      x = p ? v.x2 - v.x1 : v.run,
      y = [
        v.y2 - v.y1,
        v.rise,
        (v.grade * x) / 100,
        x * Math.tan((v.angle * Math.PI) / 180),
        x / v.ratio,
      ][v.mode - 1],
      unit: Unit = p ? "" : "length";
    if (!x && !y) throw Error("Use two different points.");
    const rows: Row[] = [
      ["Straight distance", Math.hypot(x, y), unit],
      ["Rise", y, unit],
      ["Run", x, unit],
    ];
    if (!x)
      return {
        headline: ["Vertical angle", 90, ""],
        rows,
        action: "The line is vertical. Slope and percent grade are undefined.",
      };
    const m = y / x;
    // Fit the segment in the shared 300 × 150 plot with equal axis scales.
    const scale = Math.min(135 / Math.abs(x), 65 / Math.abs(y));
    const dx = Math.abs(x) * scale;
    const dy = Math.sign(x) * y * scale;
    rows.push(
      ["Grade", 100 * m, "%"],
      ["Angle in degrees", (Math.atan(m) * 180) / Math.PI, ""],
    );
    if (y) rows.push(["One in (absolute)", 1 / Math.abs(m), ""]);
    if (p) rows.push(["Intercept b in y = mx + b", v.y1 - m * v.x1, ""]);
    return {
      headline: ["Slope m", m, ""],
      rows,
      plots: [
        {
          label: "Rise over run",
          points: [
            [150 - dx, 75 + dy],
            [150 + dx, 75 - dy],
          ],
        },
      ],
      action:
        "Use the horizontal run for grade and the straight distance for the inclined length.",
    };
  },
} satisfies Calculator;
